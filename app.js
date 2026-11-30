(() => {
'use strict';
const VERSION='0.5.0', STORAGE_KEY='mezello-state-v001';
const app=document.getElementById('app-view'), modalRoot=document.getElementById('modal-root'), toastRoot=document.getElementById('toast-root');
const stores=['Coles','Woolworths'];
const dietOptions=['Any','Vegetarian','Vegan','Pescatarian','Gluten-free','Dairy-free','Egg-free','Nut-free','Low-carb','High-protein'];
const categories=['Produce','Meat & Seafood','Dairy & Eggs','Bakery','Pantry','Frozen','Other'];
const recipes=window.MEZELLO_RECIPES;
const today=new Date();
function dateKey(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function addDays(s,n){const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return dateKey(d);}
function mondayOf(date){const d=new Date(date.getFullYear(),date.getMonth(),date.getDate(),12);d.setDate(d.getDate()-((d.getDay()+6)%7));return dateKey(d);}
function weekDates(start){return Array.from({length:7},(_,i)=>addDays(start,i));}
function parseDate(s){return new Date(s+'T12:00:00');}
function weekday(s,short){return parseDate(s).toLocaleDateString('en-AU',{weekday:short?'short':'long'});}
function longDate(s){return parseDate(s).toLocaleDateString('en-AU',{weekday:'long',day:'numeric',month:'long'});}
function weekLabel(start){return parseDate(start).toLocaleDateString('en-AU',{day:'numeric',month:'short'})+' – '+parseDate(addDays(start,6)).toLocaleDateString('en-AU',{day:'numeric',month:'short'});}
function freshState(){
 const start=mondayOf(new Date()),plan={};
 plan[start+'|Dinner']='creamy-chicken-pasta';plan[addDays(start,1)+'|Dinner']='beef-tacos';plan[addDays(start,3)+'|Dinner']='lemon-herb-chicken';plan[addDays(start,5)+'|Dinner']='coconut-vegetable-curry';plan[addDays(start,6)+'|Dinner']='salmon-rice-bowls';
 return {version:VERSION,weekStart:start,plan:plan,household:{adults:2,children:1},supermarket:'Coles',postcode:'',budgetEnabled:false,budget:'',dinnerCount:5,mealTargets:{Breakfast:5,Lunch:5,Dinner:5},mealLocks:[],dietaryExclusions:[],planGenerationCount:0,dietaryPreference:'Any',lastGeneratedPlan:null,pantry:[{id:'p1',name:'Olive oil',qty:350,unit:'ml',category:'Pantry',expiry:''},{id:'p2',name:'Garlic',qty:2,unit:'each',category:'Produce',expiry:''},{id:'p3',name:'Rice',qty:250,unit:'g',category:'Pantry',expiry:''},{id:'p4',name:'Parmesan',qty:40,unit:'g',category:'Dairy & Eggs',expiry:''}],manualItems:[],checked:{},favorites:[]};
}
let storageState='ready',loadWarning='';
function clampCount(value,fallback){const n=Number(value);return Number.isFinite(n)?Math.max(0,Math.min(20,Math.floor(n))):fallback;}
function clampMealCount(value,fallback){return Number.isInteger(value=Number(value))&&value>=0&&value<=7?value:fallback;}
function normalizeState(candidate){
 if(!candidate||typeof candidate!=='object'||Array.isArray(candidate)||!candidate.plan||typeof candidate.plan!=='object'||Array.isArray(candidate.plan)||!Array.isArray(candidate.pantry)||!candidate.household||typeof candidate.household!=='object')throw new Error('Invalid backup structure');
 const base=freshState(),plan={};
 Object.entries(candidate.plan).forEach(([key,id])=>{if(/^\d{4}-\d{2}-\d{2}\|(Breakfast|Lunch|Dinner)$/.test(key)&&typeof id==='string'&&id)plan[key]=id;});
 const pantry=candidate.pantry.map((item,index)=>{
  if(!item||typeof item!=='object'||typeof item.name!=='string'||!item.name.trim()||!Number.isFinite(Number(item.qty))||Number(item.qty)<0||typeof item.unit!=='string')throw new Error('Invalid pantry item');
  return {id:String(item.id||('p-import-'+index)),name:item.name.trim(),qty:Number(item.qty),unit:item.unit,category:categories.includes(item.category)?item.category:'Other',expiry:typeof item.expiry==='string'?item.expiry:''};
 });
 const manualItems=(Array.isArray(candidate.manualItems)?candidate.manualItems:[]).map((item,index)=>{
  if(!item||typeof item!=='object'||typeof item.name!=='string'||!item.name.trim()||!Number.isFinite(Number(item.qty))||Number(item.qty)<=0||typeof item.unit!=='string')throw new Error('Invalid shopping item');
  const id=String(item.id||('m-import-'+index));
  return {key:String(item.key||('manual-'+id)),id,name:item.name.trim(),qty:Number(item.qty),unit:item.unit,category:categories.includes(item.category)?item.category:'Other'};
 });
 const adults=clampCount(candidate.household.adults,base.household.adults),children=clampCount(candidate.household.children,base.household.children);
 const checked=candidate.checked&&typeof candidate.checked==='object'&&!Array.isArray(candidate.checked)?Object.fromEntries(Object.entries(candidate.checked).filter(([key,value])=>typeof key==='string'&&typeof value==='boolean')):{};
 const dinnerCount=[0,3,5,7].includes(Number(candidate.dinnerCount))?Number(candidate.dinnerCount):base.dinnerCount;
 const planGenerationCount=Number.isFinite(Number(candidate.planGenerationCount))?Math.max(0,Math.floor(Number(candidate.planGenerationCount))):0;
 const dietaryPreference=dietOptions.includes(candidate.dietaryPreference)?candidate.dietaryPreference:'Any';
 const savedTargets=candidate.mealTargets&&typeof candidate.mealTargets==='object'?candidate.mealTargets:{Breakfast:base.mealTargets.Breakfast,Lunch:base.mealTargets.Lunch,Dinner:dinnerCount};
 const mealTargets={Breakfast:clampMealCount(savedTargets.Breakfast,base.mealTargets.Breakfast),Lunch:clampMealCount(savedTargets.Lunch,base.mealTargets.Lunch),Dinner:clampMealCount(savedTargets.Dinner,dinnerCount)};
 const mealLocks=Array.isArray(candidate.mealLocks)?[...new Set(candidate.mealLocks.filter(key=>typeof key==='string'&&/^\d{4}-\d{2}-\d{2}\|(Breakfast|Lunch|Dinner)$/.test(key)))]:[];
 const dietaryExclusions=Array.isArray(candidate.dietaryExclusions)?[...new Set(candidate.dietaryExclusions.filter(x=>typeof x==='string').map(x=>x.trim().toLowerCase()).filter(Boolean))].slice(0,30):[];
 const lastGeneratedPlan=candidate.lastGeneratedPlan&&typeof candidate.lastGeneratedPlan==='object'&&/^\d{4}-\d{2}-\d{2}$/.test(candidate.lastGeneratedPlan.weekStart||'')?{weekStart:candidate.lastGeneratedPlan.weekStart,builtAt:typeof candidate.lastGeneratedPlan.builtAt==='string'?candidate.lastGeneratedPlan.builtAt:'',dinnerCount:[0,3,5,7].includes(Number(candidate.lastGeneratedPlan.dinnerCount))?Number(candidate.lastGeneratedPlan.dinnerCount):dinnerCount,mealCounts:candidate.lastGeneratedPlan.mealCounts&&typeof candidate.lastGeneratedPlan.mealCounts==='object'?{Breakfast:clampMealCount(candidate.lastGeneratedPlan.mealCounts.Breakfast,0),Lunch:clampMealCount(candidate.lastGeneratedPlan.mealCounts.Lunch,0),Dinner:clampMealCount(candidate.lastGeneratedPlan.mealCounts.Dinner,dinnerCount)}:null,recipeIds:Array.isArray(candidate.lastGeneratedPlan.recipeIds)?candidate.lastGeneratedPlan.recipeIds.filter(id=>typeof id==='string'):[],budget:String(candidate.lastGeneratedPlan.budget??''),supermarket:stores.includes(candidate.lastGeneratedPlan.supermarket)?candidate.lastGeneratedPlan.supermarket:'',dietaryPreference:dietOptions.includes(candidate.lastGeneratedPlan.dietaryPreference)?candidate.lastGeneratedPlan.dietaryPreference:'Any',excludedIngredients:Array.isArray(candidate.lastGeneratedPlan.excludedIngredients)?candidate.lastGeneratedPlan.excludedIngredients.filter(x=>typeof x==='string'):[]}:null;
 return {...base,...candidate,version:VERSION,dinnerCount,mealTargets,mealLocks,dietaryExclusions,planGenerationCount,lastGeneratedPlan,weekStart:/^\d{4}-\d{2}-\d{2}$/.test(candidate.weekStart||'')?candidate.weekStart:base.weekStart,plan,household:{adults,children},supermarket:stores.includes(candidate.supermarket)?candidate.supermarket:'Coles',postcode:/^\d{4}$/.test(String(candidate.postcode||''))?String(candidate.postcode):'',budgetEnabled:!!candidate.budgetEnabled,budget:String(candidate.budget??''),dietaryPreference,pantry,manualItems,checked,favorites:Array.isArray(candidate.favorites)?candidate.favorites.filter(id=>typeof id==='string'):[]};
}
function loadState(){
 try{const raw=localStorage.getItem(STORAGE_KEY);if(!raw)return freshState();return normalizeState(JSON.parse(raw));}
 catch(error){storageState='error';loadWarning='Mezello could not read its saved data. Restore a recent backup from Settings before making changes.';return freshState();}
}
let state=loadState(),view='home',activeDate=state.weekStart,recipeFilter='All',recipeMealFilter='All',recipeDietFilter='Any',searchQuery='',toastTimer=null,returnFocus=null;
function save(){
 state.version=VERSION;
 if(loadWarning){storageState='error';showToast('Saved data needs attention. Restore a backup before changing it.');updateConnectionStatus();return;}
 try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));storageState='ready';}
 catch(error){storageState='error';showToast('This device could not save your changes. Export a backup from Settings.');}
 updateConnectionStatus();
}
function servings(){return Math.max(1,Number(state.household.adults||0)+Number(state.household.children||0));}
function recipeById(id){return recipes.find(r=>r.id===id);}
function getMeals(){const out=[];weekDates(state.weekStart).forEach(d=>['Breakfast','Lunch','Dinner'].forEach(t=>{const id=state.plan[d+'|'+t];if(id&&recipeById(id))out.push({date:d,type:t,recipe:recipeById(id)});}));return out;}
function plannedOn(date){return ['Breakfast','Lunch','Dinner'].map(t=>({type:t,recipe:recipeById(state.plan[date+'|'+t]),locked:state.mealLocks.includes(date+'|'+t)}));}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function image(src,alt,cls){return '<img class="'+(cls||'')+'" src="'+src+'" alt="'+esc(alt||'')+'" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display=\'none\'">';}
const icons={
home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 5.5v14A2.5 2.5 0 0 1 6.5 17H20"/>',
cart:'<path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 1.9-1.4L22 8H6"/><circle cx="10" cy="21" r="1"/><circle cx="18" cy="21" r="1"/>',
jar:'<path d="M8 3h8v3H8zM7 6h10l1 3v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9z"/><path d="M9 13h6"/>',
search:'<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
trash:'<path d="M3 6h18M8 6V4h8v2m3 0-1 15H6L5 6m4 4v7m6-7v7"/>',
copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h3"/>',
settings:'<circle cx="12" cy="12" r="3"/><path d="m19 13 2 1-2 4-2-1a8 8 0 0 1-2 1l-.3 2h-5L9 18a8 8 0 0 1-2-1l-2 1-2-4 2-1a8 8 0 0 1 0-2l-2-1 2-4 2 1a8 8 0 0 1 2-1l.7-2h5l.3 2a8 8 0 0 1 2 1l2-1 2 4-2 1a8 8 0 0 1 0 2Z"/>'
};
function icon(name){return '<svg class="ui-icon" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">'+(icons[name]||icons.plus)+'</svg>';}
function renderTabIcons(){
 document.querySelectorAll('.tab-icon[data-icon]').forEach(el=>{
  const name=el.dataset.icon;
  if(Object.prototype.hasOwnProperty.call(icons,name))el.innerHTML=icon(name);
 });
}
function showToast(msg){toastRoot.innerHTML='<div class="toast">'+esc(msg)+'</div>';clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastRoot.innerHTML='',2600);}
function syncTabs(){renderTabIcons();document.querySelectorAll('.tab').forEach(b=>{const active=b.dataset.view===view;b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});}
function setView(next){view=next;modalRoot.innerHTML='';render();window.scrollTo({top:0,behavior:'smooth'});}
function render(){
 syncTabs();
 if(view==='home')app.innerHTML=renderHome();
 else if(view==='plan')app.innerHTML=renderPlan();
 else if(view==='recipes')app.innerHTML=renderRecipes();
 else if(view==='shop')app.innerHTML=renderShop();
 else if(view==='pantry')app.innerHTML=renderPantry();
 else app.innerHTML=renderSettings();
 updateConnectionStatus();
}
function mealRow(m){return '<button class="meal-row" style="width:100%;border-left:0;border-right:0;border-top:0;background:transparent;text-align:left" data-recipe="'+m.recipe.id+'">'+image(m.recipe.image,m.recipe.name,'meal-thumb')+'<span><span class="meal-type">'+weekday(m.date,true)+' · '+m.type+'</span><h3>'+esc(m.recipe.name)+'</h3><span class="meal-meta">'+m.recipe.time+' min <span>·</span>'+m.recipe.level+'</span></span><span class="row-arrow">›</span></button>';}
function renderHome(){
 const meals=getMeals(),todayKey=dateKey(new Date()),dinner=recipeById(state.plan[todayKey+'|Dinner'])||((meals.find(m=>m.type==='Dinner')||{}).recipe),featured=dinner||recipes[0];
 const dateLine=new Date().toLocaleDateString('en-AU',{weekday:'long',day:'numeric',month:'long'}).toUpperCase();
 return '<p class="eyebrow">'+dateLine+'</p><section class="hero">'+image(featured.image,'A freshly cooked meal')+'<div class="hero-copy"><span class="hero-kicker"><span></span> YOUR WEEK, WELL PLANNED</span><h1>Good food.<br>Less guesswork.</h1><p>Bring your meals, recipes and grocery list together in one calm place.</p><button class="primary-btn" data-view="plan">Open meal planner '+icon('plus')+'</button></div></section>'+
 '<section class="budget-plan-card"><div><p class="eyebrow">YOUR WEEKLY FOOD BUDGET</p><h2>'+(state.budgetEnabled&&state.budget?'$'+Number(state.budget).toFixed(0)+' target':'Plan around your budget')+'</h2><p>'+(state.budgetEnabled&&state.supermarket?esc(state.supermarket)+' · '+state.dinnerCount+' dinners':'Choose your spend, supermarket and number of dinners.')+'</p></div><button class="primary-btn" data-action="configure-budget-plan">'+(state.budgetEnabled?'Adjust & build week':'Plan my week')+' '+icon('plus')+'</button><small>Build a meal plan, then review its estimated grocery spend in Shop.</small></section>'+
 '<div class="section-head"><div><p class="eyebrow">A LITTLE STRUCTURE, A LOT MORE JOY</p><h2>This week at a glance</h2><p>'+weekLabel(state.weekStart)+' · '+meals.length+' planned meals</p></div><button class="text-link" data-view="plan">View week →</button></div>'+
 '<div class="week-strip">'+weekDates(state.weekStart).map(d=>'<button class="day-chip '+(d===todayKey?'selected ':'')+(state.plan[d+'|Dinner']?'has-meal':'')+'" data-action="select-day" data-date="'+d+'"><small>'+weekday(d,true)+'</small><strong>'+parseDate(d).getDate()+'</strong></button>').join('')+'</div>'+
 '<div class="section-head"><div><p class="eyebrow">ON THE MENU</p><h2>Coming up</h2></div><button class="text-link" data-view="plan">Edit plan →</button></div>'+
 (meals.length?meals.slice(0,3).map(mealRow).join(''):'<div class="empty-state"><strong>Your week is a blank canvas.</strong>Add a recipe to start building your meal plan.</div>')+
 '<div class="section-head"><div><p class="eyebrow">MAKE THE NEXT STEP EASY</p><h2>Kitchen shortcuts</h2></div></div><div class="quick-grid"><button class="quick-tile" data-view="recipes"><span class="tile-icon">'+icon('book')+'</span><strong>Find something good</strong><small>Browse simple, family-friendly recipes</small></button><button class="quick-tile" data-view="shop"><span class="tile-icon">'+icon('cart')+'</span><strong>Build your shop</strong><small>One combined list from your plan</small></button></div><p class="settings-footnote" style="text-align:center;margin:24px 8px 0">MEZELLO · PLAN • COOK • SHOP · VERSION '+VERSION+'</p>';
}
function renderPlan(){
 const dates=weekDates(state.weekStart);if(!dates.includes(activeDate))activeDate=dates[0];const meals=plannedOn(activeDate),weekMeals=getMeals();
 const counts={Breakfast:weekMeals.filter(m=>m.type==='Breakfast').length,Lunch:weekMeals.filter(m=>m.type==='Lunch').length,Dinner:weekMeals.filter(m=>m.type==='Dinner').length};
 return '<div class="page-title-row"><div><p class="eyebrow">MAKE ROOM FOR GOOD FOOD</p><h1>Meal planner</h1><p class="subtle">Breakfast, lunch and dinner, organised around your household.</p></div><button class="icon-button" data-action="add-meal" aria-label="Add meal">'+icon('plus')+'</button></div>'+
 '<div class="week-controls"><button class="circle-btn" data-action="shift-week" data-direction="-1">‹</button><strong>'+weekLabel(state.weekStart)+'</strong><button class="circle-btn" data-action="shift-week" data-direction="1">›</button></div>'+
 '<section class="budget-plan-card compact"><div><p class="eyebrow">WEEKLY PLAN BUILDER</p><h2>'+(state.budgetEnabled&&state.budget?'$'+Number(state.budget).toFixed(0)+' budget target':'Build your week')+'</h2><p>'+(state.budgetEnabled&&state.supermarket?esc(state.supermarket)+' · '+counts.Breakfast+' breakfasts · '+counts.Lunch+' lunches · '+counts.Dinner+' dinners':'Choose meals for all three parts of the day.')+'</p></div><button class="secondary-btn" data-action="configure-budget-plan">Build / edit week</button><small>Budget estimates use the local price book and can be improved with your own prices.</small></section>'+
 '<div class="week-controls phase2-week-actions"><span class="subtle">'+weekMeals.length+' meals planned · '+state.mealLocks.filter(key=>dates.includes(key.split('|')[0])).length+' locked</span><div class="inline-actions"><button class="quiet-btn btn-small" data-action="repeat-week">Copy to next week</button><button class="secondary-btn btn-small" data-action="optimise-budget">Find lower-cost meals</button></div></div>'+
 '<div class="week-strip">'+dates.map(d=>'<button class="day-chip '+(d===activeDate?'selected ':'')+(Object.keys(state.plan).some(k=>k.indexOf(d+'|')===0)?'has-meal':'')+'" data-action="select-day" data-date="'+d+'"><small>'+weekday(d,true)+'</small><strong>'+parseDate(d).getDate()+'</strong></button>').join('')+'</div>'+
 '<div class="day-heading"><div><p class="eyebrow">'+weekday(activeDate,false).toUpperCase()+'</p><h2>'+longDate(activeDate)+'</h2></div><button class="text-link" data-action="add-meal">+ Add meal</button></div>'+
 '<div class="slot-list">'+meals.map(m=>m.recipe?'<div class="slot-card">'+image(m.recipe.image,m.recipe.name)+'<span><h3>'+esc(m.recipe.name)+'</h3><small>'+m.type+' · '+m.recipe.time+' min · '+m.recipe.level+'</small></span><div class="slot-actions"><button class="quiet-btn btn-small" data-action="swap-meal" data-date="'+activeDate+'" data-type="'+m.type+'">Swap</button><button class="quiet-btn btn-small '+(m.locked?'locked-meal':'')+'" data-action="toggle-lock" data-date="'+activeDate+'" data-type="'+m.type+'">'+(m.locked?'Locked':'Lock')+'</button><button class="icon-button" data-action="remove-meal" data-date="'+activeDate+'" data-type="'+m.type+'" aria-label="Remove '+m.type+'">'+icon('trash')+'</button></div></div>':'<button class="slot-add" data-action="add-meal" data-type="'+m.type+'"><span>＋</span> Add '+m.type.toLowerCase()+'</button>').join('')+'</div>'+
 '<div class="notice"><span>✦</span><span>Every planned breakfast, lunch and dinner feeds the Shop tab. Swapping, locking, removing or copying meals recalculates the combined ingredient list.</span></div>'+
 '<div class="plan-shop-cta"><div><strong>'+shoppingItems().length+' shopping items ready</strong><small>'+counts.Breakfast+' breakfasts · '+counts.Lunch+' lunches · '+counts.Dinner+' dinners · pantry quantities deducted</small></div><button class="primary-btn" data-view="shop">View updated list '+icon('cart')+'</button></div>';
}
function filteredRecipes(){
 return recipes.filter(r=>
  (recipeMealFilter==='All'||r.mealType===recipeMealFilter)&&
  (recipeDietFilter==='Any'||r.dietary.includes(recipeDietFilter))&&
  (recipeFilter==='All'||r.tags.includes(recipeFilter))&&
  (!searchQuery||(r.name+' '+r.desc+' '+r.ingredients.map(i=>i[0]).join(' ')).toLowerCase().includes(searchQuery.toLowerCase()))
 );
}
function renderRecipeGrid(list){
 if(!list.length)return '<div class="recipe-grid-empty">No recipes match those filters. Try another meal type or dietary need.</div>';
 return list.map(r=>'<article class="recipe-card"><button class="recipe-open" type="button" data-recipe="'+r.id+'" aria-label="Open recipe '+esc(r.name)+'"><div class="recipe-photo">'+image(r.image,r.name)+'<span class="recipe-badge">'+esc(r.mealType)+' · '+r.time+' min</span></div><h3>'+esc(r.name)+'</h3><div class="recipe-card-tags">'+r.dietary.slice(0,2).map(t=>'<span>'+esc(t)+'</span>').join('')+'</div><p>'+r.level+' · Serves '+r.serves+'</p></button><button class="recipe-fav" data-action="favorite" data-id="'+r.id+'" aria-label="'+(state.favorites.includes(r.id)?'Remove '+esc(r.name)+' from':'Save')+' favourites">'+(state.favorites.includes(r.id)?'♥':'♡')+'</button></article>').join('');
}
function renderRecipes(){
 const list=filteredRecipes();
 return '<div class="page-title-row"><div><p class="eyebrow">THE MEZELLO KITCHEN</p><h1>Recipe library</h1><p class="subtle">'+recipes.length+' recipes across breakfast, lunch and dinner.</p></div></div>'+
 '<div class="search-wrap">'+icon('search')+'<input id="recipe-search" type="search" autocomplete="off" placeholder="Search recipes or ingredients" value="'+esc(searchQuery)+'" aria-label="Search recipes"></div>'+
 '<div class="recipe-filter-label">MEAL TYPE</div><div class="meal-type-filter">'+['All','Breakfast','Lunch','Dinner'].map(f=>'<button class="filter-chip '+(recipeMealFilter===f?'active':'')+'" data-action="filter-meal-type" data-filter="'+f+'">'+f+'</button>').join('')+'</div>'+
 '<div class="recipe-filter-label">DIETARY NEEDS</div><div class="dietary-filter-row">'+dietOptions.map(f=>'<button class="filter-chip '+(recipeDietFilter===f?'active':'')+'" data-action="filter-diet" data-filter="'+f+'">'+(f==='Any'?'Any diet':f)+'</button>').join('')+'</div>'+
 '<div class="recipe-filter-label">MORE FILTERS</div><div class="filter-row">'+['All','Quick','Budget','Family','Meal prep','One pan','Comfort'].map(f=>'<button class="filter-chip '+(recipeFilter===f?'active':'')+'" data-action="filter-recipes" data-filter="'+f+'">'+f+'</button>').join('')+'</div>'+
 '<div class="section-head"><div><p class="eyebrow">THE RECIPE BOX</p><h2>'+list.length+' recipes</h2></div><button class="text-link" data-action="clear-recipe-filters">Clear filters</button></div><div id="recipe-grid" class="recipe-grid">'+renderRecipeGrid(list)+'</div>';
}
function qtyText(q,unit){let n=Math.round(q*10)/10;if(unit==='g'&&n>=1000){n=Math.round(n/100)/10;unit='kg';}if(unit==='ml'&&n>=1000){n=Math.round(n/100)/10;unit='L';}return (Number.isInteger(n)?String(n):String(n).replace(/\.0$/,''))+' '+unit;}
function shoppingItems(planOverride=state.plan){
 const need={};
 const addNeed=(name,qty,unit,category,manualKey)=>{
  const cleanName=String(name).trim(),identity=cleanName.toLowerCase()+'|'+String(unit).toLowerCase();
  if(!need[identity])need[identity]={identity,key:manualKey||identity,name:cleanName,qty:0,unit,category:categories.includes(category)?category:'Other'};
  need[identity].qty+=Number(qty)||0;
 };
 weekDates(state.weekStart).forEach(d=>['Breakfast','Lunch','Dinner'].forEach(type=>{
  const r=recipeById(planOverride[d+'|'+type]);if(!r)return;
  const scale=servings()/r.serves;
  r.ingredients.forEach(it=>addNeed(it[0],it[1]*scale,it[2],it[3]));
 }));
 // Manual grocery lines are merged into recipe ingredients when the name and unit match.
 state.manualItems.forEach(i=>addNeed(i.name,i.qty,i.unit,i.category,i.key));
 function convertQuantity(quantity,fromUnit,toUnit){
  if(fromUnit===toUnit)return Number(quantity);
  const factors={g:1,kg:1000,ml:1,L:1000};
  if(factors[fromUnit]&&factors[toUnit])return Number(quantity)*factors[fromUnit]/factors[toUnit];
  return null;
 }
 return Object.values(need).map(item=>{
  const available=state.pantry.reduce((sum,p)=>{
   if(String(p.name).trim().toLowerCase()!==item.name.toLowerCase())return sum;
   const converted=convertQuantity(p.qty,p.unit,item.unit);
   return converted===null?sum:sum+converted;
  },0);
  return {...item,available,remaining:Math.max(0,item.qty-available),covered:available>=item.qty};
 }).filter(item=>!item.covered).sort((a,b)=>categories.indexOf(a.category)-categories.indexOf(b.category)||a.name.localeCompare(b.name));
}
function currentWeekDinners(){
 return weekDates(state.weekStart).map(date=>({date,recipe:recipeById(state.plan[date+'|Dinner'])})).filter(item=>item.recipe);
}
function priceSummaryCard(estimate){
 const budget=state.budgetEnabled&&Number(state.budget)>0?Number(state.budget):0;
 const fit=estimate.complete&&budget>0;
 const budgetMarkup=fit?'<span class="price-budget-state '+(estimate.total<=budget?'within':'over')+'">'+(estimate.total<=budget?'Within budget target':'Over target by $'+(estimate.total-budget).toFixed(2))+'</span>':(budget>0?'<span class="price-budget-state incomplete">Budget not confirmed</span>':'');
 const amount=estimate.complete?'$'+estimate.total.toFixed(2):'$'+estimate.total.toFixed(2)+' partial';
 const locationNote=estimate.retailer==='coles'?(state.postcode?'Nearest Coles store for '+state.postcode:'Coles default store prices'):'Woolworths online catalogue prices';
 return '<article class="price-store-card '+(state.supermarket===estimate.retailerName?'selected':'')+'"><div class="price-store-head"><strong>'+estimate.retailerName+'</strong>'+(state.supermarket===estimate.retailerName?'<span class="price-selected-label">Selected</span>':'')+'</div><div class="price-total">'+amount+'</div><div class="price-match-meta">'+estimate.matchedCount+' / '+estimate.lineCount+' ingredients matched'+(estimate.unpricedCount?' · '+estimate.unpricedCount+' to review':'')+'</div>'+budgetMarkup+'<small>'+locationNote+'</small></article>';
}
function renderPriceBreakdown(estimate){
 return '<div class="price-breakdown-store"><strong>Local guide prices</strong>'+estimate.lines.map(line=>line.status==='matched'
  ?'<div class="price-breakdown-line"><span>'+esc(line.requiredName)+'<small>'+esc(String(line.required))+' '+esc(line.unit)+' · guide rate $'+line.price.toFixed(2)+' '+esc(line.productSize)+'</small></span><strong>$'+line.lineTotal.toFixed(2)+'</strong></div>'
  :'<div class="price-breakdown-line unmatched"><span>'+esc(line.requiredName)+'<small>No suitable local guide price yet</small></span><strong>—</strong></div>'
 ).join('')+'</div>';
}
function renderPriceIntelligence(items){
 const p=window.MEZELLO_PRICING,e=p.estimate(items),budget=state.budgetEnabled?Number(state.budget):0;
 return '<section class="price-intelligence-card"><div class="price-intelligence-title"><div><p class="eyebrow">MEZELLO PRICE BOOK</p><h2>Weekly basket estimate</h2></div><span class="price-connection-state disconnected">Planning estimate</span></div><div class="price-store-grid"><article class="price-store-card selected"><strong>Household estimate</strong><div class="price-total">$'+e.total.toFixed(2)+'</div><div class="price-match-meta">'+e.matchedCount+' / '+e.lineCount+' ingredients estimated'+(e.unpricedCount?' · '+e.unpricedCount+' need a price':'')+'</div>'+(budget?'<span class="price-budget-state incomplete">'+(e.complete?(e.total<=budget?'Within budget target':'Over target by $'+(e.total-budget).toFixed(2)):'Budget not confirmed')+'</span>':'')+'<small>Indicative prices, not live supermarket prices</small></article></div><div class="price-refresh-row"><div><strong>Stored on this device</strong><small>No API, account, subscription or paid requests.</small></div><button class="secondary-btn" data-action="edit-local-prices">Edit price book</button></div><small class="price-source-note">Guide prices are estimates only. Update them using your own receipts to improve accuracy.</small><details class="price-breakdown"><summary>View ingredient estimates</summary>'+renderPriceBreakdown(e)+'</details></section>';
}
function renderShop(){
 const items=shoppingItems(),left=items.filter(i=>!state.checked[i.key]).length,done=items.length-left;
 const groups=categories.map(c=>({name:c,items:items.filter(i=>i.category===c)})).filter(g=>g.items.length);
 const meals=getMeals(),counts={Breakfast:meals.filter(m=>m.type==='Breakfast').length,Lunch:meals.filter(m=>m.type==='Lunch').length,Dinner:meals.filter(m=>m.type==='Dinner').length};
 const generated=state.lastGeneratedPlan&&state.lastGeneratedPlan.weekStart===state.weekStart;
 const planDescription=counts.Breakfast+' breakfasts · '+counts.Lunch+' lunches · '+counts.Dinner+' dinners';
 const plannedSummary=generated
  ? '<p class="sync-meta">Built '+(state.lastGeneratedPlan.builtAt?new Date(state.lastGeneratedPlan.builtAt).toLocaleDateString('en-AU',{day:'numeric',month:'short'}):'for this week')+' · '+planDescription+' · '+items.length+' items to buy</p>'
  : '<p class="sync-meta">'+planDescription+' currently in your meal plan · '+items.length+' items to buy</p>';
 const retailerId=state.supermarket.toLowerCase(),pricing=window.MEZELLO_PRICING;
 return '<div class="page-title-row"><div><p class="eyebrow">FROM PLAN TO BASKET</p><h1>Shopping list</h1><p class="subtle">One tidy list for the week ahead.</p></div><button class="icon-button" data-action="add-shop-item" aria-label="Add item">'+icon('plus')+'</button></div>'+
 '<div class="plan-sync-card"><div><p class="eyebrow">CONNECTED TO YOUR MEAL PLAN</p><h2>'+(generated?'Your plan is on the list.':'Your list follows your plan.')+'</h2>'+plannedSummary+'<p class="sync-note">Change or swap any meal in Plan and this list recalculates automatically.</p></div><button class="secondary-btn" data-view="plan">Review plan</button></div>'+
 renderPriceIntelligence(items)+
 '<div class="shop-intro"><p class="eyebrow">YOUR WEEKLY SHOP</p><h2>'+left+' things to pick up.</h2><p>'+done+' of '+items.length+' checked off · '+servings()+' household servings per recipe</p></div>'+
 '<p class="eyebrow">SHOPPING AT</p><div class="store-row">'+stores.map(s=>'<button class="store-chip '+(state.supermarket===s?'active':'')+'" data-action="set-store" data-store="'+s+'">'+s+'</button>').join('')+'</div>'+
 '<div class="notice"><span>ⓘ</span><span>'+(state.supermarket?'Shopping preference: '+esc(state.supermarket)+'. ':'Choose Coles or Woolworths. ')+(state.budgetEnabled&&state.budget?'Your $'+Number(state.budget).toFixed(0)+' weekly target is saved. ':'')+'A complete basket total only appears when every line has a confident product and pack-size match.</span></div>'+
 '<div class="list-progress"><strong>'+done+' / '+items.length+' collected</strong><span>'+(items.length?Math.round(done/items.length*100):0)+'%</span></div><div class="progress-track"><div class="progress-fill" style="width:'+(items.length?done/items.length*100:0)+'%"></div></div>'+
 (groups.length?groups.map(g=>'<section class="list-group"><h3>'+g.name+' <span class="group-count">'+g.items.length+'</span></h3>'+g.items.map(i=>{const p=pricing.estimateItem(i);return '<div class="grocery-item '+(state.checked[i.key]?'checked':'')+'"><input type="checkbox" id="check-'+safeId(i.key)+'" data-check-key="'+esc(i.key)+'" '+(state.checked[i.key]?'checked':'')+'><label for="check-'+safeId(i.key)+'"><span>'+esc(i.name)+(i.available>0?' <small> · '+qtyText(i.available,i.unit)+' at home</small>':'')+(p.status==='matched'?'<small class="grocery-price-match">Guide rate +'</span><small>'+qtyText(i.remaining,i.unit)+(p.status==='matched'?'<strong class="grocery-line-total">$'+p.lineTotal.toFixed(2)+'</strong>':'')+'</small></label></div>';}).join('')+'</section>').join(''):'<div class="empty-state"><strong>Your list is clear.</strong>Add meals to your plan and the ingredients will appear here. Pantry items are deducted automatically.</div>')+
 '<div class="inline-actions" style="margin-top:22px"><button class="secondary-btn" data-action="copy-list" style="flex:1">'+icon('copy')+' Copy list</button><button class="quiet-btn" data-action="clear-checked">Clear checked</button></div>';
}
function safeId(s){return String(s).replace(/[^a-z0-9]/gi,'-');}
function renderPantry(){
 const items=state.pantry.slice().sort((a,b)=>a.name.localeCompare(b.name));
 return '<div class="page-title-row"><div><p class="eyebrow">MAKE THE MOST OF WHAT YOU HAVE</p><h1>Your pantry</h1><p class="subtle">'+items.length+' ingredients tracked at home.</p></div><button class="icon-button" data-action="add-pantry" aria-label="Add pantry item">'+icon('plus')+'</button></div>'+
 '<div class="shop-intro"><p class="eyebrow">A LITTLE LESS WASTE</p><h2>Use what’s already there.</h2><p>Pantry quantities are deducted from your shopping list.</p></div>'+
 '<div class="section-head"><div><p class="eyebrow">ON YOUR SHELVES</p><h2>Ingredients at home</h2></div><button class="text-link" data-action="add-pantry">+ Add item</button></div>'+
 (items.length?'<div class="pantry-list">'+items.map(i=>'<div class="pantry-item"><span class="pantry-symbol">'+(i.category==='Produce'?'✿':i.category==='Dairy & Eggs'?'◒':'◫')+'</span><span><h3>'+esc(i.name)+'</h3><small>'+qtyText(Number(i.qty),i.unit)+' · '+esc(i.category)+'</small>'+(i.expiry?'<br><span class="expiry-tag">Use by '+parseDate(i.expiry).toLocaleDateString('en-AU',{day:'numeric',month:'short'})+'</span>':'')+'</span><button class="icon-button" data-action="remove-pantry" data-id="'+i.id+'" aria-label="Remove '+esc(i.name)+'">'+icon('trash')+'</button></div>').join('')+'</div>':'<div class="empty-state"><strong>Your pantry starts here.</strong>Add ingredients you already have so Mezello can remove them from your next shopping list.</div>')+
 '<div class="notice" style="margin-top:18px"><span>✦</span><span>Update quantities after cooking or shopping to keep your list useful. Pantry tracking is saved on this device and used when building your shopping list.</span></div><button class="secondary-btn btn-full" data-view="recipes">Find recipes from your pantry</button>';
}
function renderSettings(){
 return '<div class="page-title-row"><div><p class="eyebrow">MAKE MEZELLO YOURS</p><h1>Settings</h1><p class="subtle">A few details help plan the right amount.</p></div></div>'+
 '<section class="settings-block"><p class="eyebrow">DEVICE STATUS</p><h3>'+(navigator.onLine?'You’re online':'You’re offline')+'</h3><p class="subtle">Meal plans, pantry items, preferences and grocery prices are stored on this iPhone. No cloud account or external pricing service is required.</p><p class="settings-footnote">Your latest changes are saved on this device.</p></section>'+
 '<section class="settings-block"><p class="eyebrow">YOUR HOUSEHOLD</p><h3>Who are we cooking for?</h3><div class="field-row"><label for="adults">Adults</label><input id="adults" type="number" min="0" max="20" step="1" value="'+Number(state.household.adults)+'"></div><div class="field-row"><label for="children">Children</label><input id="children" type="number" min="0" max="20" step="1" value="'+Number(state.household.children)+'"></div><p class="settings-footnote">Recipe quantities are scaled to '+servings()+' total servings.</p></section>'+
 '<section class="settings-block"><p class="eyebrow">DIETARY PREFERENCE</p><h3>What should Mezello look for?</h3><div class="field-row"><label for="diet-default">Preferred diet</label><select id="diet-default">'+dietOptions.map(d=>'<option value="'+d+'" '+((state.dietaryPreference||'Any')===d?'selected':'')+'>'+(d==='Any'?'No preference':d)+'</option>').join('')+'</select></div><p class="settings-footnote">For allergies and coeliac disease, check exact packaged-product labels and cross-contact.</p></section>'+
 '<section class="settings-block price-settings-block"><p class="eyebrow">MEZELLO PRICE BOOK</p><h3>Your prices, your device.</h3><p class="subtle">Built-in indicative grocery prices can be edited using your own receipts. No API keys, accounts, subscriptions or automatic paid requests.</p><button class="secondary-btn" data-action="edit-local-prices">Manage grocery prices</button><p class="settings-footnote">Prices are stored locally in this browser and included in your device backup. These are planning estimates, not live retailer prices.</p></section>'+
 '<section class="settings-block"><p class="eyebrow">GROCERY BUDGET</p><h3>Keep it flexible.</h3><div class="toggle-row"><label for="budget-enabled">Set an optional weekly target</label><input id="budget-enabled" type="checkbox" '+(state.budgetEnabled?'checked':'')+'></div><div class="field-row"><label for="budget-value">Weekly target (AUD)</label><input id="budget-value" type="number" min="0" step="5" placeholder="No limit" value="'+esc(state.budget||'')+'" '+(state.budgetEnabled?'':'disabled')+'></div><p class="settings-footnote">Unpriced items are never counted as free.</p></section>'+
 '<section class="settings-block"><p class="eyebrow">SHOPPING PREFERENCE</p><h3>Choose each week.</h3><div class="field-row"><label for="default-store">Preferred supermarket</label><select id="default-store"><option value="">Choose manually</option>'+stores.map(s=>'<option value="'+s+'" '+(state.supermarket===s?'selected':'')+'>'+s+'</option>').join('')+'</select></div></section>'+
 '<section class="settings-block"><p class="eyebrow">YOUR DATA</p><h3>Saved on this device</h3><p class="subtle">Meal plans, pantry data, preferences and local prices live in this browser.</p><div class="inline-actions"><button class="secondary-btn btn-small" data-action="export-data">Export backup</button><button class="quiet-btn btn-small" data-action="import-data">Import backup</button><input type="file" id="import-file" accept="application/json" hidden></div></section>'+
 '<section class="settings-block"><p class="eyebrow">ABOUT MEZELLO</p><h3>Plan · Cook · Shop</h3><p class="settings-footnote">A calmer way to organise meals and groceries. Built mobile-first for iPhone.</p><p class="settings-footnote">MEZELLO · VERSION '+VERSION+'</p></section>';
}
function modalTop(title){return '<div class="sheet-handle"></div><div class="modal-top"><h2 id="modal-title">'+title+'</h2><button class="close-btn" data-action="close-modal" aria-label="Close">×</button></div>';}
function openModal(body){
 returnFocus=document.activeElement;
 modalRoot.innerHTML='<div class="modal-backdrop" data-action="backdrop-close"><section class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="modal-title">'+body+'</section></div>';
 const first=modalRoot.querySelector('input:not([type="file"]):not([hidden]),select,button[type="submit"]');
 if(first)setTimeout(()=>first.focus({preventScroll:true}),0);
}
function openBudgetPlanModal(){
 const budget=esc(state.budget||'');
 const countSelect=(type,label)=>'<div class="form-field"><label for="planner-'+type.toLowerCase()+'">'+label+'</label><select id="planner-'+type.toLowerCase()+'" name="'+type.toLowerCase()+'Count">'+Array.from({length:8},(_,n)=>'<option value="'+n+'" '+(Number(state.mealTargets?.[type]??(type==='Dinner'?state.dinnerCount:0))===n?'selected':'')+'>'+n+(n===1?' meal':' meals')+'</option>').join('')+'</select></div>';
 openModal(modalTop('Build your week')+
 '<p class="subtle">Choose how many breakfasts, lunches and dinners you want. Mezello will spread them across the week and combine every ingredient into one shopping list.</p>'+
 '<form id="budget-plan-form">'+
 '<div class="form-field"><label for="planner-budget">Weekly grocery budget (AUD)</label><input id="planner-budget" name="budget" type="number" min="20" max="2000" step="5" value="'+budget+'" placeholder="e.g. 180" required></div>'+
 '<div class="form-field"><label for="planner-store">Where do you shop?</label><select id="planner-store" name="store" required>'+stores.map(s=>'<option value="'+s+'" '+(state.supermarket===s?'selected':'')+'>'+s+'</option>').join('')+'</select></div>'+
 '<div class="planner-count-grid">'+countSelect('Breakfast','Breakfasts per week')+countSelect('Lunch','Lunches per week')+countSelect('Dinner','Dinners per week')+'</div>'+
 '<div class="form-field"><label for="planner-diet">Dietary preference</label><select id="planner-diet" name="dietaryPreference">'+dietOptions.map(d=>'<option value="'+d+'" '+((state.dietaryPreference||'Any')===d?'selected':'')+'>'+(d==='Any'?'No preference':d)+'</option>').join('')+'</select></div>'+
 '<div class="form-field"><label for="planner-exclusions">Ingredients to leave out</label><input id="planner-exclusions" name="excludedIngredients" value="'+esc((state.dietaryExclusions||[]).join(', '))+'" placeholder="e.g. mushrooms, coriander"><small>Separate ingredients with commas. Matching recipes will be left out.</small></div>'+
 '<div class="planner-household"><span>Cooking for</span><strong>'+servings()+' people</strong><span>Recipe quantities scale to your household size.</span></div>'+
 '<div class="planner-lock-note"><strong>'+state.mealLocks.filter(key=>weekDates(state.weekStart).includes(key.split('|')[0])).length+' locked meals</strong><span>Locked meals stay in place when you rebuild the week. Unlock a meal in the planner to let Mezello replace it.</span></div>'+
 '<div class="notice"><span>ⓘ</span><span>Mezello selects recipes using your diet and excluded ingredients, then updates the Shop list. The local price book provides indicative estimates, not live supermarket prices.</span></div>'+
 '<button class="primary-btn btn-full" type="submit">Build my meal plan '+icon('plus')+'</button></form>');
}
function eligibleRecipes(type,preference=state.dietaryPreference||'Any',exclusions=state.dietaryExclusions||[]){
 const excluded=(exclusions||[]).map(x=>String(x).trim().toLowerCase()).filter(Boolean);
 return recipes.filter(r=>r.mealType===type&&(preference==='Any'||r.dietary.includes(preference))&&
  !r.ingredients.some(item=>excluded.some(term=>String(item[0]).toLowerCase().includes(term)))
 );
}
function preferredMealDates(count){
 const patterns={0:[],1:[3],2:[1,5],3:[0,2,4],4:[0,2,4,6],5:[0,1,2,3,4],6:[0,1,2,3,4,5],7:[0,1,2,3,4,5,6]};
 return (patterns[count]||[]).map(i=>weekDates(state.weekStart)[i]);
}
function chooseMealDates(count,lockedDates){
 if(lockedDates.length>count)throw new Error('There are more locked meals than the requested '+count+' slots. Increase the count or unlock a meal.');
 const selected=[...new Set(lockedDates)];
 preferredMealDates(count).forEach(date=>{if(selected.length<count&&!selected.includes(date))selected.push(date);});
 weekDates(state.weekStart).forEach(date=>{if(selected.length<count&&!selected.includes(date))selected.push(date);});
 return selected.sort((a,b)=>weekDates(state.weekStart).indexOf(a)-weekDates(state.weekStart).indexOf(b));
}
function chooseRecipesForType(type,count,preference,exclusions,lockedIds){
 const pool=eligibleRecipes(type,preference,exclusions).filter(r=>!lockedIds.has(r.id));
 if(pool.length<count)throw new Error('Only '+pool.length+' '+type.toLowerCase()+' recipes match your dietary settings and exclusions; '+count+' are needed. Remove an exclusion or choose fewer '+type.toLowerCase()+' meals.');
 if(!count)return [];
 const offset=((Number(state.planGenerationCount)||0)*3)%pool.length;
 const rotated=pool.slice(offset).concat(pool.slice(0,offset));
 return rotated.slice(0,count);
}
function submitBudgetPlan(form){
 const data=new FormData(form);
 const budget=Number(data.get('budget')),store=String(data.get('store')||'');
 const counts={Breakfast:Number(data.get('breakfastCount')),Lunch:Number(data.get('lunchCount')),Dinner:Number(data.get('dinnerCount'))};
 const dietaryPreference=String(data.get('dietaryPreference')||'Any');
 const exclusions=[...new Set(String(data.get('excludedIngredients')||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean))].slice(0,30);
 if(!Number.isFinite(budget)||budget<20||budget>2000){showToast('Enter a weekly budget between $20 and $2,000.');return;}
 if(!stores.includes(store)){showToast('Choose a supermarket first.');return;}
 if(Object.values(counts).some(n=>!Number.isInteger(n)||n<0||n>7)||Object.values(counts).reduce((a,b)=>a+b,0)===0){showToast('Choose at least one meal, with a maximum of 7 per meal type.');return;}
 if(!dietOptions.includes(dietaryPreference)){showToast('Choose a dietary preference.');return;}
 const dates=weekDates(state.weekStart),assignments=[];
 try{
  ['Breakfast','Lunch','Dinner'].forEach(type=>{
   const locked=dates.map(date=>({date,id:state.plan[date+'|'+type],key:date+'|'+type}))
    .filter(item=>state.mealLocks.includes(item.key)&&recipeById(item.id)&&recipeById(item.id).mealType===type);
   const targetDates=chooseMealDates(counts[type],locked.map(item=>item.date));
   const lockedIds=new Set(locked.map(item=>item.id));
   const picked=chooseRecipesForType(type,counts[type]-locked.length,dietaryPreference,exclusions,lockedIds);
   const newDates=targetDates.filter(date=>!locked.some(item=>item.date===date));
   picked.forEach((recipe,index)=>assignments.push({date:newDates[index],type,recipe}));
   locked.forEach(item=>assignments.push({date:item.date,type,recipe:recipeById(item.id)}));
  });
 }catch(error){showToast(error.message);return;}
 dates.forEach(date=>['Breakfast','Lunch','Dinner'].forEach(type=>{
  const key=date+'|'+type;
  if(!state.mealLocks.includes(key))delete state.plan[key];
 }));
 assignments.forEach(item=>{state.plan[item.date+'|'+item.type]=item.recipe.id;});
 state.budget=String(budget);
 state.budgetEnabled=true;
 state.supermarket=store;
 state.mealTargets=counts;
 state.dinnerCount=counts.Dinner;
 state.dietaryPreference=dietaryPreference;
 state.dietaryExclusions=exclusions;
 state.planGenerationCount=(Number(state.planGenerationCount)||0)+1;
 state.checked={};
 state.lastGeneratedPlan={weekStart:state.weekStart,builtAt:new Date().toISOString(),dinnerCount:counts.Dinner,mealCounts:counts,recipeIds:assignments.map(item=>item.recipe.id),budget:String(budget),supermarket:store,dietaryPreference,excludedIngredients:exclusions};
 const refreshedItems=shoppingItems();
 save();
 activeDate=assignments.length?assignments[0].date:dates[0];
 view='plan';
 closeModal();
 render();
 showToast(assignments.length+' meals planned. Shopping list refreshed with '+refreshedItems.length+' items.');
}
function openSwapMealModal(date,type){
 const currentId=state.plan[date+'|'+type],key=date+'|'+type;
 if(state.mealLocks.includes(key)){showToast('Unlock this meal before swapping it.');return;}
 const available=eligibleRecipes(type);
 if(!available.length){showToast('No '+type.toLowerCase()+' recipes match your current dietary settings and exclusions.');return;}
 openModal(modalTop('Swap '+type.toLowerCase())+'<p class="subtle">Choose another matching recipe. The shopping list will recalculate when you save.</p><form id="swap-meal-form" data-date="'+date+'" data-type="'+type+'"><div class="form-field"><label for="swap-recipe">Replace with</label><select id="swap-recipe" name="recipe">'+available.map(r=>'<option value="'+r.id+'" '+(r.id===currentId?'selected':'')+'>'+esc(r.name)+' · '+r.time+' min</option>').join('')+'</select></div><button class="primary-btn btn-full" type="submit">Swap meal and update list</button></form>');
}
function submitSwapMeal(form){
 const date=form.dataset.date,type=form.dataset.type,key=date+'|'+type,data=new FormData(form),id=String(data.get('recipe')||''),recipe=recipeById(id);
 if(state.mealLocks.includes(key)){showToast('Unlock this meal before swapping it.');return;}
 if(!recipe||recipe.mealType!==type||!eligibleRecipes(type).some(r=>r.id===id)){showToast('Choose a recipe matching this meal type and your preferences.');return;}
 state.plan[key]=id;
 state.checked={};
 if(state.lastGeneratedPlan&&state.lastGeneratedPlan.weekStart===state.weekStart){
  state.lastGeneratedPlan.recipeIds=getMeals().map(item=>item.recipe.id);
  state.lastGeneratedPlan.builtAt=new Date().toISOString();
 }
 const refreshedItems=shoppingItems();
 save();closeModal();render();
 showToast('Meal swapped. Shopping list refreshed to '+refreshedItems.length+' items.');
}
function openMealModal(date,type,recipeId){
 const d=date||activeDate,t=type||'Dinner',available=recipes.filter(r=>r.mealType===t);
 openModal(modalTop('Add '+t.toLowerCase())+'<p class="subtle">Choose a '+t.toLowerCase()+' recipe for this day.</p><form id="meal-form"><div class="form-field"><label for="meal-recipe">Recipe</label><select id="meal-recipe" name="recipe" required>'+available.map(r=>'<option value="'+r.id+'" '+(recipeId===r.id?'selected':'')+'>'+esc(r.name)+' · '+r.time+' min</option>').join('')+'</select></div><input type="hidden" name="type" value="'+t+'"><div class="form-field"><label for="meal-date">Day</label><select id="meal-date" name="date">'+weekDates(state.weekStart).map(day=>'<option value="'+day+'" '+(d===day?'selected':'')+'>'+longDate(day)+'</option>').join('')+'</select></div><button class="primary-btn btn-full" type="submit">Add to meal plan</button></form>');
}
function repeatCurrentWeek(){
 const sourceStart=state.weekStart,sourceMeals=getMeals();
 if(!sourceMeals.length){showToast('Add meals to this week before copying it.');return;}
 const nextStart=addDays(sourceStart,7),nextDates=weekDates(nextStart);
 const targetKeys=nextDates.flatMap(date=>['Breakfast','Lunch','Dinner'].map(type=>date+'|'+type));
 const existingTarget=targetKeys.filter(key=>state.plan[key]);
 if(existingTarget.length&&!window.confirm('Replace the meals already planned for '+weekLabel(nextStart)+' with a copy of this week?'))return;
 targetKeys.forEach(key=>{delete state.plan[key];});
 state.mealLocks=state.mealLocks.filter(key=>!targetKeys.includes(key));
 sourceMeals.forEach(item=>{
  const targetKey=addDays(item.date,7)+'|'+item.type;
  state.plan[targetKey]=item.recipe.id;
  if(state.mealLocks.includes(item.date+'|'+item.type))state.mealLocks.push(targetKey);
 });
 state.mealLocks=[...new Set(state.mealLocks)];
 state.weekStart=nextStart;
 activeDate=nextStart;
 state.checked={};
 if(state.lastGeneratedPlan&&state.lastGeneratedPlan.weekStart===sourceStart){
  state.lastGeneratedPlan.weekStart=nextStart;
  state.lastGeneratedPlan.builtAt=new Date().toISOString();
  state.lastGeneratedPlan.recipeIds=getMeals().map(item=>item.recipe.id);
 }
 save();render();
 showToast('This week copied to '+weekLabel(nextStart)+'. Shopping list updated.');
}
function openPantryModal(){
 openModal(modalTop('Add pantry item')+'<p class="subtle">Add what you already have at home.</p><form id="pantry-form"><div class="form-field"><label for="pantry-name">Ingredient</label><input id="pantry-name" name="name" placeholder="e.g. Brown rice" required></div><div class="inline-actions"><div class="form-field" style="flex:1"><label for="pantry-qty">Quantity</label><input id="pantry-qty" name="qty" type="number" min="0" step="0.1" placeholder="1" required></div><div class="form-field" style="flex:1"><label for="pantry-unit">Unit</label><select id="pantry-unit" name="unit"><option>g</option><option>kg</option><option>ml</option><option>L</option><option>each</option><option>pack</option><option>can</option></select></div></div><div class="form-field"><label for="pantry-category">Aisle</label><select id="pantry-category" name="category">'+categories.map(x=>'<option>'+x+'</option>').join('')+'</select></div><div class="form-field"><label for="pantry-expiry">Use by (optional)</label><input id="pantry-expiry" name="expiry" type="date"></div><button class="primary-btn btn-full" type="submit">Save pantry item</button></form>');
}
function openShopItemModal(){
 openModal(modalTop('Add to shopping list')+'<form id="shop-form"><div class="form-field"><label for="shop-name">Item</label><input id="shop-name" name="name" placeholder="e.g. Dishwashing liquid" required></div><div class="inline-actions"><div class="form-field" style="flex:1"><label for="shop-qty">Quantity</label><input id="shop-qty" name="qty" type="number" min="0.1" step="0.1" value="1" required></div><div class="form-field" style="flex:1"><label for="shop-unit">Unit</label><select id="shop-unit" name="unit"><option>each</option><option>pack</option><option>g</option><option>kg</option><option>ml</option><option>L</option><option>can</option></select></div></div><div class="form-field"><label for="shop-category">Aisle</label><select id="shop-category" name="category">'+categories.map(x=>'<option>'+x+'</option>').join('')+'</select></div><button class="primary-btn btn-full" type="submit">Add item</button></form>');
}
function openRecipe(id){
 const r=recipeById(id);if(!r)return;
 const factor=servings()/r.serves;
 const dietaryMarkup='<div class="recipe-detail-tags">'+r.dietary.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>';
 const allergenText=r.allergens&&r.allergens.length?'Contains: '+r.allergens.map(esc).join(', '):'No common allergens are listed in these ingredients.';
 openModal(
  modalTop('Recipe')+image(r.image,r.name,'recipe-detail-photo')+
  '<h1 class="recipe-detail-title">'+esc(r.name)+'</h1><p class="subtle">'+esc(r.desc)+'</p>'+dietaryMarkup+
  '<div class="detail-stats"><span class="detail-stat">'+esc(r.mealType)+'</span><span class="detail-stat">◷ '+r.time+' min</span><span class="detail-stat">✦ '+r.level+'</span><span class="detail-stat">♧ Serves '+servings()+'</span></div>'+
  '<section class="recipe-allergen-panel"><p class="eyebrow">INGREDIENT ALLERGENS</p><p><strong>'+allergenText+'</strong></p><small>Check exact product labels, may-contain statements and kitchen cross-contact before serving anyone with an allergy or coeliac disease. Dietary tags describe the listed ingredients and are not a medical or allergen-safety guarantee.</small></section>'+
  '<div class="section-head"><div><p class="eyebrow">WHAT YOU’LL NEED</p><h2 style="font-size:21px">Ingredients</h2></div><span class="subtle">Scaled for '+servings()+'</span></div>'+
  r.ingredients.map(i=>'<div class="ingredient-line"><span>'+esc(i[0])+'</span><span>'+qtyText(i[1]*factor,i[2])+'</span></div>').join('')+
  '<div class="section-head"><div><p class="eyebrow">LET’S GET COOKING</p><h2 style="font-size:21px">Method</h2></div></div>'+
  r.steps.map((step,i)=>'<div class="method-step"><b>'+(i+1)+'</b><span>'+esc(step)+'</span></div>').join('')+
  '<div class="inline-actions" style="margin-top:18px"><button class="primary-btn" style="flex:1" data-action="add-recipe-to-plan" data-id="'+r.id+'">Add to '+r.mealType.toLowerCase()+' plan</button><button class="secondary-btn" data-action="favorite" data-id="'+r.id+'">'+(state.favorites.includes(r.id)?'♥ Saved':'♡ Save')+'</button></div>'
 );
}
function closeModal(){
 modalRoot.innerHTML='';
 if(returnFocus&&typeof returnFocus.focus==='function')returnFocus.focus({preventScroll:true});
 returnFocus=null;
}
function submitMeal(form){const d=new FormData(form),date=d.get('date'),type=d.get('type'),recipe=recipeById(d.get('recipe')),key=date+'|'+type;if(state.mealLocks.includes(key)){showToast('Unlock this meal before replacing it.');return;}if(!recipe||recipe.mealType!==type){showToast('Choose a recipe for the selected meal slot.');return;}state.plan[key]=recipe.id;activeDate=date;state.checked={};save();closeModal();render();showToast('Added to your meal plan. Shopping list updated.');}
function submitPantry(form){const d=new FormData(form),name=String(d.get('name')).trim();if(!name)return;state.pantry.push({id:'p'+Date.now(),name:name,qty:Number(d.get('qty')),unit:d.get('unit'),category:d.get('category'),expiry:d.get('expiry')||''});save();closeModal();render();showToast('Pantry updated.');}
function submitShop(form){const d=new FormData(form),name=String(d.get('name')).trim();if(!name)return;const id='m'+Date.now();state.manualItems.push({key:'manual-'+id,id:id,name:name,qty:Number(d.get('qty')),unit:d.get('unit'),category:d.get('category')});save();closeModal();render();showToast('Added to your shopping list.');}
function copyShoppingList(){
 const list=shoppingItems(),groups={};
 list.forEach(i=>{if(!groups[i.category])groups[i.category]=[];groups[i.category].push('- '+i.name+' — '+qtyText(i.remaining,i.unit));});
 const text='MEZELLO SHOPPING LIST'+(state.supermarket?' · '+state.supermarket:'')+'\n'+categories.filter(c=>groups[c]).map(c=>c.toUpperCase()+'\n'+groups[c].join('\n')).join('\n\n');
 const fallback=()=>{
  const field=document.createElement('textarea');field.value=text;field.setAttribute('readonly','');field.style.position='fixed';field.style.opacity='0';document.body.appendChild(field);field.select();
  let copied=false;try{copied=document.execCommand('copy');}catch(error){}field.remove();showToast(copied?'Shopping list copied.':'Copy is unavailable in this browser.');
 };
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(()=>showToast('Shopping list copied.')).catch(fallback);else fallback();
}
function exportData(){
 const payload={...state,version:VERSION,priceBook:window.MEZELLO_PRICING.exportPriceBook(),exportedAt:new Date().toISOString()};
 const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='mezello-backup-'+dateKey(new Date())+'.json';
 document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1500);
 showToast('Backup exported. Check your Files app or Downloads.');
}
function importData(file){
 if(!file)return;
 const reader=new FileReader();
 reader.onload=()=>{
  try{
   const raw=JSON.parse(reader.result),next=normalizeState(raw);
   if(!window.confirm('Restore this backup? It will replace the meal plan, pantry and preferences currently saved on this iPhone.'))return;
   state=next;if(raw.priceBook)window.MEZELLO_PRICING.importPriceBook(raw.priceBook);loadWarning='';save();activeDate=state.weekStart;render();showToast(storageState==='ready'?'Backup restored.':'Backup loaded, but this device could not save it.');
  }catch(error){showToast('That backup is invalid or incomplete. Your current data has not been changed.');}
 };
 reader.onerror=()=>showToast('The backup file could not be opened.');
 reader.readAsText(file);
}
function openLocalPriceBook(){
 const items=window.MEZELLO_PRICING.listPriceItems();
 openModal(modalTop('Grocery price book')+'<p class="subtle">Enter a price per kilogram, litre or item. Guide prices can be edited and stay on this device.</p><form id="price-book-form">'+items.map(i=>'<div class="field-row"><label for="price-'+safeId(i.id)+'">'+esc(i.name)+' <small>('+esc(i.unitLabel)+')</small></label><input id="price-'+safeId(i.id)+'" name="'+esc(i.id)+'" type="number" min="0" step="0.01" value="'+(i.price==null?'':Number(i.price).toFixed(2))+'"></div>').join('')+'<div class="inline-actions"><button class="primary-btn" type="submit">Save prices</button><button class="quiet-btn" type="button" data-action="close-modal">Cancel</button></div></form>');
}
function optimiseCurrentWeekForBudget(){
 const pricing=window.MEZELLO_PRICING,budget=state.budgetEnabled?Number(state.budget):0;
 if(!Number.isFinite(budget)||budget<=0){showToast('Set a weekly grocery budget first.');openBudgetPlanModal();return;}
 const slots=getMeals().map(x=>({key:x.date+'|'+x.type,type:x.type,recipeId:x.recipe.id}));
 if(!slots.length){showToast('Build your weekly meal plan before optimising.');setView('plan');return;}
 const locked=new Set(state.mealLocks||[]),types=[...new Set(slots.map(x=>x.type))],candidates={};
 types.forEach(type=>{
  const ids=new Set(slots.filter(x=>x.type===type).map(x=>x.recipeId));
  const ranked=eligibleRecipes(type).slice().sort((a,b)=>{const ac=ids.has(a.id),bc=ids.has(b.id);if(ac!==bc)return ac?-1:1;const ab=a.tags.includes('Budget'),bb=b.tags.includes('Budget');if(ab!==bb)return ab?-1:1;return a.time-b.time;});
  candidates[type]=ranked.slice(0,10);ids.forEach(id=>{const r=recipeById(id);if(r&&!candidates[type].some(x=>x.id===id))candidates[type].push(r);});
 });
 const evaluate=plan=>pricing.estimate(shoppingItems(plan));
 const result=pricing.optimisePlan(state.plan,slots,candidates,locked,evaluate,2);
 const improved=result.changes.length>0&&(result.after.unpricedCount<result.before.unpricedCount||(result.after.unpricedCount===result.before.unpricedCount&&result.after.total<result.before.total-.005));
 if(improved){state.plan=result.plan;state.checked={};if(state.lastGeneratedPlan&&state.lastGeneratedPlan.weekStart===state.weekStart){state.lastGeneratedPlan.recipeIds=getMeals().map(x=>x.recipe.id);state.lastGeneratedPlan.builtAt=new Date().toISOString();}save();}
 render();
 showToast(improved?result.changes.length+' meal swaps reduced the estimated basket to $'+result.after.total.toFixed(2)+'.':'No lower-cost swaps found using your current local price book.');
}
function handleClick(e){
 const vb=e.target.closest('[data-view]');if(vb){setView(vb.dataset.view);return;}
 const rb=e.target.closest('[data-recipe]');if(rb&&!e.target.closest('[data-action]')){openRecipe(rb.dataset.recipe);return;}
 const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action;
 if(a==='close-modal')closeModal();
 else if(a==='backdrop-close'&&e.target===b)closeModal();
 else if(a==='select-day'){activeDate=b.dataset.date;setView('plan');}
 else if(a==='shift-week'){state.weekStart=addDays(state.weekStart,Number(b.dataset.direction)*7);activeDate=state.weekStart;save();render();}
 else if(a==='add-meal')openMealModal(b.dataset.date||activeDate,b.dataset.type||'Dinner');
 else if(a==='swap-meal')openSwapMealModal(b.dataset.date,b.dataset.type||'Dinner');
 else if(a==='configure-budget-plan')openBudgetPlanModal();
 else if(a==='remove-meal'){const key=b.dataset.date+'|'+b.dataset.type;if(state.mealLocks.includes(key)){showToast('Unlock this meal before removing it.');return;}delete state.plan[key];state.checked={};save();render();showToast('Meal removed. Shopping list updated.');}
 else if(a==='toggle-lock'){const key=b.dataset.date+'|'+b.dataset.type;if(state.mealLocks.includes(key)){state.mealLocks=state.mealLocks.filter(x=>x!==key);showToast('Meal unlocked.');}else if(state.plan[key]){state.mealLocks.push(key);showToast('Meal locked in place.');}state.mealLocks=[...new Set(state.mealLocks)];save();render();}
 else if(a==='repeat-week')repeatCurrentWeek();
 else if(a==='edit-local-prices')openLocalPriceBook();
 else if(a==='optimise-budget')optimiseCurrentWeekForBudget();
 else if(a==='filter-recipes'){recipeFilter=b.dataset.filter;render();}
 else if(a==='filter-meal-type'){recipeMealFilter=b.dataset.filter;render();}
 else if(a==='filter-diet'){recipeDietFilter=b.dataset.filter;render();}
 else if(a==='clear-recipe-filters'){recipeFilter='All';recipeMealFilter='All';recipeDietFilter='Any';searchQuery='';render();}
 else if(a==='favorite'){const id=b.dataset.id;if(!id)return;state.favorites=state.favorites.includes(id)?state.favorites.filter(x=>x!==id):state.favorites.concat(id);save();if(modalRoot.innerHTML)openRecipe(id);else{const grid=document.getElementById('recipe-grid');if(grid)grid.innerHTML=renderRecipeGrid(filteredRecipes());}}
 else if(a==='set-store'){state.supermarket=b.dataset.store;save();render();showToast('Shopping store set to '+state.supermarket+'.');}
 else if(a==='add-pantry')openPantryModal();
 else if(a==='remove-pantry'){state.pantry=state.pantry.filter(p=>p.id!==b.dataset.id);save();render();showToast('Pantry item removed.');}
 else if(a==='add-shop-item')openShopItemModal();
 else if(a==='copy-list')copyShoppingList();
 else if(a==='clear-checked'){state.checked={};save();render();showToast('Checked items cleared.');}
 else if(a==='export-data')exportData();
 else if(a==='import-data')document.getElementById('import-file').click();
 else if(a==='add-recipe-to-plan'){const id=b.dataset.id,recipe=recipeById(id);closeModal();openMealModal(activeDate,recipe?recipe.mealType:'Dinner',id);}
}
document.addEventListener('click',handleClick);
document.addEventListener('submit',e=>{
 if(e.target.id==='price-book-form'){e.preventDefault();const v={};new FormData(e.target).forEach((x,k)=>v[k]=x);window.MEZELLO_PRICING.savePriceBook(v);closeModal();render();showToast('Local grocery prices saved.');}
 if(e.target.id==='meal-form'){e.preventDefault();submitMeal(e.target);}
 if(e.target.id==='pantry-form'){e.preventDefault();submitPantry(e.target);}
 if(e.target.id==='shop-form'){e.preventDefault();submitShop(e.target);}
 if(e.target.id==='budget-plan-form'){e.preventDefault();submitBudgetPlan(e.target);}
 if(e.target.id==='swap-meal-form'){e.preventDefault();submitSwapMeal(e.target);}
});
document.addEventListener('input',e=>{if(e.target.id==='recipe-search'){searchQuery=e.target.value;const grid=document.getElementById('recipe-grid');if(grid)grid.innerHTML=renderRecipeGrid(filteredRecipes());}});
document.addEventListener('change',e=>{
 if(e.target.dataset.checkKey){state.checked[e.target.dataset.checkKey]=e.target.checked;save();render();}
 if(e.target.id==='adults'||e.target.id==='children'){state.household[e.target.id]=Math.max(0,Math.min(20,Number(e.target.value)||0));save();render();showToast('Household updated.');}
 if(e.target.id==='budget-enabled'){state.budgetEnabled=e.target.checked;save();render();}
 if(e.target.id==='budget-value'){state.budget=e.target.value;save();}
 if(e.target.id==='default-store'){state.supermarket=e.target.value;save();showToast('Shopping preference saved.');}
 if(e.target.id==='diet-default'){state.dietaryPreference=dietOptions.includes(e.target.value)?e.target.value:'Any';save();showToast('Dietary preference saved.');}
 if(e.target.id==='import-file'){importData(e.target.files[0]);e.target.value='';}
});
function updateConnectionStatus(){
 const el=document.getElementById('connection-status');if(!el)return;
 const offline=!navigator.onLine,failed=storageState==='error';
 el.classList.toggle('offline',offline);el.classList.toggle('problem',failed);
 el.textContent=failed?'Not saving':offline?'Offline':'Online';
 el.setAttribute('aria-label',failed?'Local save problem':offline?'Offline mode':'Online');
 el.title=failed?'Check Settings and make a backup.':offline?'Your saved data remains available on this device.':'Connected. Changes are saved locally.';
}
window.addEventListener('online',()=>{updateConnectionStatus();showToast('You’re back online.');});
window.addEventListener('offline',()=>{updateConnectionStatus();showToast('Offline mode. Your saved data remains on this iPhone.');});
document.addEventListener('keydown',e=>{
 const dialog=modalRoot.querySelector('[role="dialog"]');if(!dialog)return;
 if(e.key==='Escape'){e.preventDefault();closeModal();return;}
 if(e.key==='Tab'){
  const focusable=[...dialog.querySelectorAll('button:not([disabled]),input:not([disabled]):not([type="file"]),select:not([disabled]),textarea:not([disabled])')];
  if(!focusable.length)return;
  const first=focusable[0],last=focusable[focusable.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
 }
});
if('serviceWorker' in navigator){
 let updateCheckPending=false;
 const checkForAppUpdate=()=>{
  if(updateCheckPending||!navigator.onLine)return;
  updateCheckPending=true;
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
   .then(reg=>reg.update().catch(()=>{}))
   .catch(()=>{})
   .finally(()=>{updateCheckPending=false;});
 };
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(!window.__mezelloReloaded){window.__mezelloReloaded=true;window.location.reload();}
 });
 window.addEventListener('load',checkForAppUpdate,{once:true});
 window.addEventListener('online',checkForAppUpdate);
 document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='visible')checkForAppUpdate();
 });
}
render();
if(loadWarning)showToast(loadWarning);
})();+p.price.toFixed(2)+' '+esc(p.productSize)+'</small>':'')+'</span><small>'+qtyText(i.remaining,i.unit)+(p.status==='matched'?'<strong class="grocery-line-total">$'+p.lineTotal.toFixed(2)+'</strong>':'')+'</small></label></div>';}).join('')+'</section>').join(''):'<div class="empty-state"><strong>Your list is clear.</strong>Add meals to your plan and the ingredients will appear here. Pantry items are deducted automatically.</div>')+
 '<div class="inline-actions" style="margin-top:22px"><button class="secondary-btn" data-action="copy-list" style="flex:1">'+icon('copy')+' Copy list</button><button class="quiet-btn" data-action="clear-checked">Clear checked</button></div>';
}
function safeId(s){return String(s).replace(/[^a-z0-9]/gi,'-');}
function renderPantry(){
 const items=state.pantry.slice().sort((a,b)=>a.name.localeCompare(b.name));
 return '<div class="page-title-row"><div><p class="eyebrow">MAKE THE MOST OF WHAT YOU HAVE</p><h1>Your pantry</h1><p class="subtle">'+items.length+' ingredients tracked at home.</p></div><button class="icon-button" data-action="add-pantry" aria-label="Add pantry item">'+icon('plus')+'</button></div>'+
 '<div class="shop-intro"><p class="eyebrow">A LITTLE LESS WASTE</p><h2>Use what’s already there.</h2><p>Pantry quantities are deducted from your shopping list.</p></div>'+
 '<div class="section-head"><div><p class="eyebrow">ON YOUR SHELVES</p><h2>Ingredients at home</h2></div><button class="text-link" data-action="add-pantry">+ Add item</button></div>'+
 (items.length?'<div class="pantry-list">'+items.map(i=>'<div class="pantry-item"><span class="pantry-symbol">'+(i.category==='Produce'?'✿':i.category==='Dairy & Eggs'?'◒':'◫')+'</span><span><h3>'+esc(i.name)+'</h3><small>'+qtyText(Number(i.qty),i.unit)+' · '+esc(i.category)+'</small>'+(i.expiry?'<br><span class="expiry-tag">Use by '+parseDate(i.expiry).toLocaleDateString('en-AU',{day:'numeric',month:'short'})+'</span>':'')+'</span><button class="icon-button" data-action="remove-pantry" data-id="'+i.id+'" aria-label="Remove '+esc(i.name)+'">'+icon('trash')+'</button></div>').join('')+'</div>':'<div class="empty-state"><strong>Your pantry starts here.</strong>Add ingredients you already have so Mezello can remove them from your next shopping list.</div>')+
 '<div class="notice" style="margin-top:18px"><span>✦</span><span>Update quantities after cooking or shopping to keep your list useful. Pantry tracking is saved on this device and used when building your shopping list.</span></div><button class="secondary-btn btn-full" data-view="recipes">Find recipes from your pantry</button>';
}
function renderSettings(){
 return '<div class="page-title-row"><div><p class="eyebrow">MAKE MEZELLO YOURS</p><h1>Settings</h1><p class="subtle">A few details help plan the right amount.</p></div></div>'+
 '<section class="settings-block"><p class="eyebrow">DEVICE STATUS</p><h3>'+(navigator.onLine?'You’re online':'You’re offline')+'</h3><p class="subtle">Meal plans, pantry items, preferences and grocery prices are stored on this iPhone. No cloud account or external pricing service is required.</p><p class="settings-footnote">Your latest changes are saved on this device.</p></section>'+
 '<section class="settings-block"><p class="eyebrow">YOUR HOUSEHOLD</p><h3>Who are we cooking for?</h3><div class="field-row"><label for="adults">Adults</label><input id="adults" type="number" min="0" max="20" step="1" value="'+Number(state.household.adults)+'"></div><div class="field-row"><label for="children">Children</label><input id="children" type="number" min="0" max="20" step="1" value="'+Number(state.household.children)+'"></div><p class="settings-footnote">Recipe quantities are scaled to '+servings()+' total servings.</p></section>'+
 '<section class="settings-block"><p class="eyebrow">DIETARY PREFERENCE</p><h3>What should Mezello look for?</h3><div class="field-row"><label for="diet-default">Preferred diet</label><select id="diet-default">'+dietOptions.map(d=>'<option value="'+d+'" '+((state.dietaryPreference||'Any')===d?'selected':'')+'>'+(d==='Any'?'No preference':d)+'</option>').join('')+'</select></div><p class="settings-footnote">For allergies and coeliac disease, check exact packaged-product labels and cross-contact.</p></section>'+
 '<section class="settings-block price-settings-block"><p class="eyebrow">MEZELLO PRICE BOOK</p><h3>Your prices, your device.</h3><p class="subtle">Built-in indicative grocery prices can be edited using your own receipts. No API keys, accounts, subscriptions or automatic paid requests.</p><button class="secondary-btn" data-action="edit-local-prices">Manage grocery prices</button><p class="settings-footnote">Prices are stored locally in this browser and included in your device backup. These are planning estimates, not live retailer prices.</p></section>'+
 '<section class="settings-block"><p class="eyebrow">GROCERY BUDGET</p><h3>Keep it flexible.</h3><div class="toggle-row"><label for="budget-enabled">Set an optional weekly target</label><input id="budget-enabled" type="checkbox" '+(state.budgetEnabled?'checked':'')+'></div><div class="field-row"><label for="budget-value">Weekly target (AUD)</label><input id="budget-value" type="number" min="0" step="5" placeholder="No limit" value="'+esc(state.budget||'')+'" '+(state.budgetEnabled?'':'disabled')+'></div><p class="settings-footnote">Unpriced items are never counted as free.</p></section>'+
 '<section class="settings-block"><p class="eyebrow">SHOPPING PREFERENCE</p><h3>Choose each week.</h3><div class="field-row"><label for="default-store">Preferred supermarket</label><select id="default-store"><option value="">Choose manually</option>'+stores.map(s=>'<option value="'+s+'" '+(state.supermarket===s?'selected':'')+'>'+s+'</option>').join('')+'</select></div></section>'+
 '<section class="settings-block"><p class="eyebrow">YOUR DATA</p><h3>Saved on this device</h3><p class="subtle">Meal plans, pantry data, preferences and local prices live in this browser.</p><div class="inline-actions"><button class="secondary-btn btn-small" data-action="export-data">Export backup</button><button class="quiet-btn btn-small" data-action="import-data">Import backup</button><input type="file" id="import-file" accept="application/json" hidden></div></section>'+
 '<section class="settings-block"><p class="eyebrow">ABOUT MEZELLO</p><h3>Plan · Cook · Shop</h3><p class="settings-footnote">A calmer way to organise meals and groceries. Built mobile-first for iPhone.</p><p class="settings-footnote">MEZELLO · VERSION '+VERSION+'</p></section>';
}
function modalTop(title){return '<div class="sheet-handle"></div><div class="modal-top"><h2 id="modal-title">'+title+'</h2><button class="close-btn" data-action="close-modal" aria-label="Close">×</button></div>';}
function openModal(body){
 returnFocus=document.activeElement;
 modalRoot.innerHTML='<div class="modal-backdrop" data-action="backdrop-close"><section class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="modal-title">'+body+'</section></div>';
 const first=modalRoot.querySelector('input:not([type="file"]):not([hidden]),select,button[type="submit"]');
 if(first)setTimeout(()=>first.focus({preventScroll:true}),0);
}
function openBudgetPlanModal(){
 const budget=esc(state.budget||'');
 const countSelect=(type,label)=>'<div class="form-field"><label for="planner-'+type.toLowerCase()+'">'+label+'</label><select id="planner-'+type.toLowerCase()+'" name="'+type.toLowerCase()+'Count">'+Array.from({length:8},(_,n)=>'<option value="'+n+'" '+(Number(state.mealTargets?.[type]??(type==='Dinner'?state.dinnerCount:0))===n?'selected':'')+'>'+n+(n===1?' meal':' meals')+'</option>').join('')+'</select></div>';
 openModal(modalTop('Build your week')+
 '<p class="subtle">Choose how many breakfasts, lunches and dinners you want. Mezello will spread them across the week and combine every ingredient into one shopping list.</p>'+
 '<form id="budget-plan-form">'+
 '<div class="form-field"><label for="planner-budget">Weekly grocery budget (AUD)</label><input id="planner-budget" name="budget" type="number" min="20" max="2000" step="5" value="'+budget+'" placeholder="e.g. 180" required></div>'+
 '<div class="form-field"><label for="planner-store">Where do you shop?</label><select id="planner-store" name="store" required>'+stores.map(s=>'<option value="'+s+'" '+(state.supermarket===s?'selected':'')+'>'+s+'</option>').join('')+'</select></div>'+
 '<div class="planner-count-grid">'+countSelect('Breakfast','Breakfasts per week')+countSelect('Lunch','Lunches per week')+countSelect('Dinner','Dinners per week')+'</div>'+
 '<div class="form-field"><label for="planner-diet">Dietary preference</label><select id="planner-diet" name="dietaryPreference">'+dietOptions.map(d=>'<option value="'+d+'" '+((state.dietaryPreference||'Any')===d?'selected':'')+'>'+(d==='Any'?'No preference':d)+'</option>').join('')+'</select></div>'+
 '<div class="form-field"><label for="planner-exclusions">Ingredients to leave out</label><input id="planner-exclusions" name="excludedIngredients" value="'+esc((state.dietaryExclusions||[]).join(', '))+'" placeholder="e.g. mushrooms, coriander"><small>Separate ingredients with commas. Matching recipes will be left out.</small></div>'+
 '<div class="planner-household"><span>Cooking for</span><strong>'+servings()+' people</strong><span>Recipe quantities scale to your household size.</span></div>'+
 '<div class="planner-lock-note"><strong>'+state.mealLocks.filter(key=>weekDates(state.weekStart).includes(key.split('|')[0])).length+' locked meals</strong><span>Locked meals stay in place when you rebuild the week. Unlock a meal in the planner to let Mezello replace it.</span></div>'+
 '<div class="notice"><span>ⓘ</span><span>Mezello selects recipes using your diet and excluded ingredients, then updates the Shop list. The local price book provides indicative estimates, not live supermarket prices.</span></div>'+
 '<button class="primary-btn btn-full" type="submit">Build my meal plan '+icon('plus')+'</button></form>');
}
function eligibleRecipes(type,preference=state.dietaryPreference||'Any',exclusions=state.dietaryExclusions||[]){
 const excluded=(exclusions||[]).map(x=>String(x).trim().toLowerCase()).filter(Boolean);
 return recipes.filter(r=>r.mealType===type&&(preference==='Any'||r.dietary.includes(preference))&&
  !r.ingredients.some(item=>excluded.some(term=>String(item[0]).toLowerCase().includes(term)))
 );
}
function preferredMealDates(count){
 const patterns={0:[],1:[3],2:[1,5],3:[0,2,4],4:[0,2,4,6],5:[0,1,2,3,4],6:[0,1,2,3,4,5],7:[0,1,2,3,4,5,6]};
 return (patterns[count]||[]).map(i=>weekDates(state.weekStart)[i]);
}
function chooseMealDates(count,lockedDates){
 if(lockedDates.length>count)throw new Error('There are more locked meals than the requested '+count+' slots. Increase the count or unlock a meal.');
 const selected=[...new Set(lockedDates)];
 preferredMealDates(count).forEach(date=>{if(selected.length<count&&!selected.includes(date))selected.push(date);});
 weekDates(state.weekStart).forEach(date=>{if(selected.length<count&&!selected.includes(date))selected.push(date);});
 return selected.sort((a,b)=>weekDates(state.weekStart).indexOf(a)-weekDates(state.weekStart).indexOf(b));
}
function chooseRecipesForType(type,count,preference,exclusions,lockedIds){
 const pool=eligibleRecipes(type,preference,exclusions).filter(r=>!lockedIds.has(r.id));
 if(pool.length<count)throw new Error('Only '+pool.length+' '+type.toLowerCase()+' recipes match your dietary settings and exclusions; '+count+' are needed. Remove an exclusion or choose fewer '+type.toLowerCase()+' meals.');
 if(!count)return [];
 const offset=((Number(state.planGenerationCount)||0)*3)%pool.length;
 const rotated=pool.slice(offset).concat(pool.slice(0,offset));
 return rotated.slice(0,count);
}
function submitBudgetPlan(form){
 const data=new FormData(form);
 const budget=Number(data.get('budget')),store=String(data.get('store')||'');
 const counts={Breakfast:Number(data.get('breakfastCount')),Lunch:Number(data.get('lunchCount')),Dinner:Number(data.get('dinnerCount'))};
 const dietaryPreference=String(data.get('dietaryPreference')||'Any');
 const exclusions=[...new Set(String(data.get('excludedIngredients')||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean))].slice(0,30);
 if(!Number.isFinite(budget)||budget<20||budget>2000){showToast('Enter a weekly budget between $20 and $2,000.');return;}
 if(!stores.includes(store)){showToast('Choose a supermarket first.');return;}
 if(Object.values(counts).some(n=>!Number.isInteger(n)||n<0||n>7)||Object.values(counts).reduce((a,b)=>a+b,0)===0){showToast('Choose at least one meal, with a maximum of 7 per meal type.');return;}
 if(!dietOptions.includes(dietaryPreference)){showToast('Choose a dietary preference.');return;}
 const dates=weekDates(state.weekStart),assignments=[];
 try{
  ['Breakfast','Lunch','Dinner'].forEach(type=>{
   const locked=dates.map(date=>({date,id:state.plan[date+'|'+type],key:date+'|'+type}))
    .filter(item=>state.mealLocks.includes(item.key)&&recipeById(item.id)&&recipeById(item.id).mealType===type);
   const targetDates=chooseMealDates(counts[type],locked.map(item=>item.date));
   const lockedIds=new Set(locked.map(item=>item.id));
   const picked=chooseRecipesForType(type,counts[type]-locked.length,dietaryPreference,exclusions,lockedIds);
   const newDates=targetDates.filter(date=>!locked.some(item=>item.date===date));
   picked.forEach((recipe,index)=>assignments.push({date:newDates[index],type,recipe}));
   locked.forEach(item=>assignments.push({date:item.date,type,recipe:recipeById(item.id)}));
  });
 }catch(error){showToast(error.message);return;}
 dates.forEach(date=>['Breakfast','Lunch','Dinner'].forEach(type=>{
  const key=date+'|'+type;
  if(!state.mealLocks.includes(key))delete state.plan[key];
 }));
 assignments.forEach(item=>{state.plan[item.date+'|'+item.type]=item.recipe.id;});
 state.budget=String(budget);
 state.budgetEnabled=true;
 state.supermarket=store;
 state.mealTargets=counts;
 state.dinnerCount=counts.Dinner;
 state.dietaryPreference=dietaryPreference;
 state.dietaryExclusions=exclusions;
 state.planGenerationCount=(Number(state.planGenerationCount)||0)+1;
 state.checked={};
 state.lastGeneratedPlan={weekStart:state.weekStart,builtAt:new Date().toISOString(),dinnerCount:counts.Dinner,mealCounts:counts,recipeIds:assignments.map(item=>item.recipe.id),budget:String(budget),supermarket:store,dietaryPreference,excludedIngredients:exclusions};
 const refreshedItems=shoppingItems();
 save();
 activeDate=assignments.length?assignments[0].date:dates[0];
 view='plan';
 closeModal();
 render();
 showToast(assignments.length+' meals planned. Shopping list refreshed with '+refreshedItems.length+' items.');
}
function openSwapMealModal(date,type){
 const currentId=state.plan[date+'|'+type],key=date+'|'+type;
 if(state.mealLocks.includes(key)){showToast('Unlock this meal before swapping it.');return;}
 const available=eligibleRecipes(type);
 if(!available.length){showToast('No '+type.toLowerCase()+' recipes match your current dietary settings and exclusions.');return;}
 openModal(modalTop('Swap '+type.toLowerCase())+'<p class="subtle">Choose another matching recipe. The shopping list will recalculate when you save.</p><form id="swap-meal-form" data-date="'+date+'" data-type="'+type+'"><div class="form-field"><label for="swap-recipe">Replace with</label><select id="swap-recipe" name="recipe">'+available.map(r=>'<option value="'+r.id+'" '+(r.id===currentId?'selected':'')+'>'+esc(r.name)+' · '+r.time+' min</option>').join('')+'</select></div><button class="primary-btn btn-full" type="submit">Swap meal and update list</button></form>');
}
function submitSwapMeal(form){
 const date=form.dataset.date,type=form.dataset.type,key=date+'|'+type,data=new FormData(form),id=String(data.get('recipe')||''),recipe=recipeById(id);
 if(state.mealLocks.includes(key)){showToast('Unlock this meal before swapping it.');return;}
 if(!recipe||recipe.mealType!==type||!eligibleRecipes(type).some(r=>r.id===id)){showToast('Choose a recipe matching this meal type and your preferences.');return;}
 state.plan[key]=id;
 state.checked={};
 if(state.lastGeneratedPlan&&state.lastGeneratedPlan.weekStart===state.weekStart){
  state.lastGeneratedPlan.recipeIds=getMeals().map(item=>item.recipe.id);
  state.lastGeneratedPlan.builtAt=new Date().toISOString();
 }
 const refreshedItems=shoppingItems();
 save();closeModal();render();
 showToast('Meal swapped. Shopping list refreshed to '+refreshedItems.length+' items.');
}
function openMealModal(date,type,recipeId){
 const d=date||activeDate,t=type||'Dinner',available=recipes.filter(r=>r.mealType===t);
 openModal(modalTop('Add '+t.toLowerCase())+'<p class="subtle">Choose a '+t.toLowerCase()+' recipe for this day.</p><form id="meal-form"><div class="form-field"><label for="meal-recipe">Recipe</label><select id="meal-recipe" name="recipe" required>'+available.map(r=>'<option value="'+r.id+'" '+(recipeId===r.id?'selected':'')+'>'+esc(r.name)+' · '+r.time+' min</option>').join('')+'</select></div><input type="hidden" name="type" value="'+t+'"><div class="form-field"><label for="meal-date">Day</label><select id="meal-date" name="date">'+weekDates(state.weekStart).map(day=>'<option value="'+day+'" '+(d===day?'selected':'')+'>'+longDate(day)+'</option>').join('')+'</select></div><button class="primary-btn btn-full" type="submit">Add to meal plan</button></form>');
}
function repeatCurrentWeek(){
 const sourceStart=state.weekStart,sourceMeals=getMeals();
 if(!sourceMeals.length){showToast('Add meals to this week before copying it.');return;}
 const nextStart=addDays(sourceStart,7),nextDates=weekDates(nextStart);
 const targetKeys=nextDates.flatMap(date=>['Breakfast','Lunch','Dinner'].map(type=>date+'|'+type));
 const existingTarget=targetKeys.filter(key=>state.plan[key]);
 if(existingTarget.length&&!window.confirm('Replace the meals already planned for '+weekLabel(nextStart)+' with a copy of this week?'))return;
 targetKeys.forEach(key=>{delete state.plan[key];});
 state.mealLocks=state.mealLocks.filter(key=>!targetKeys.includes(key));
 sourceMeals.forEach(item=>{
  const targetKey=addDays(item.date,7)+'|'+item.type;
  state.plan[targetKey]=item.recipe.id;
  if(state.mealLocks.includes(item.date+'|'+item.type))state.mealLocks.push(targetKey);
 });
 state.mealLocks=[...new Set(state.mealLocks)];
 state.weekStart=nextStart;
 activeDate=nextStart;
 state.checked={};
 if(state.lastGeneratedPlan&&state.lastGeneratedPlan.weekStart===sourceStart){
  state.lastGeneratedPlan.weekStart=nextStart;
  state.lastGeneratedPlan.builtAt=new Date().toISOString();
  state.lastGeneratedPlan.recipeIds=getMeals().map(item=>item.recipe.id);
 }
 save();render();
 showToast('This week copied to '+weekLabel(nextStart)+'. Shopping list updated.');
}
function openPantryModal(){
 openModal(modalTop('Add pantry item')+'<p class="subtle">Add what you already have at home.</p><form id="pantry-form"><div class="form-field"><label for="pantry-name">Ingredient</label><input id="pantry-name" name="name" placeholder="e.g. Brown rice" required></div><div class="inline-actions"><div class="form-field" style="flex:1"><label for="pantry-qty">Quantity</label><input id="pantry-qty" name="qty" type="number" min="0" step="0.1" placeholder="1" required></div><div class="form-field" style="flex:1"><label for="pantry-unit">Unit</label><select id="pantry-unit" name="unit"><option>g</option><option>kg</option><option>ml</option><option>L</option><option>each</option><option>pack</option><option>can</option></select></div></div><div class="form-field"><label for="pantry-category">Aisle</label><select id="pantry-category" name="category">'+categories.map(x=>'<option>'+x+'</option>').join('')+'</select></div><div class="form-field"><label for="pantry-expiry">Use by (optional)</label><input id="pantry-expiry" name="expiry" type="date"></div><button class="primary-btn btn-full" type="submit">Save pantry item</button></form>');
}
function openShopItemModal(){
 openModal(modalTop('Add to shopping list')+'<form id="shop-form"><div class="form-field"><label for="shop-name">Item</label><input id="shop-name" name="name" placeholder="e.g. Dishwashing liquid" required></div><div class="inline-actions"><div class="form-field" style="flex:1"><label for="shop-qty">Quantity</label><input id="shop-qty" name="qty" type="number" min="0.1" step="0.1" value="1" required></div><div class="form-field" style="flex:1"><label for="shop-unit">Unit</label><select id="shop-unit" name="unit"><option>each</option><option>pack</option><option>g</option><option>kg</option><option>ml</option><option>L</option><option>can</option></select></div></div><div class="form-field"><label for="shop-category">Aisle</label><select id="shop-category" name="category">'+categories.map(x=>'<option>'+x+'</option>').join('')+'</select></div><button class="primary-btn btn-full" type="submit">Add item</button></form>');
}
function openRecipe(id){
 const r=recipeById(id);if(!r)return;
 const factor=servings()/r.serves;
 const dietaryMarkup='<div class="recipe-detail-tags">'+r.dietary.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>';
 const allergenText=r.allergens&&r.allergens.length?'Contains: '+r.allergens.map(esc).join(', '):'No common allergens are listed in these ingredients.';
 openModal(
  modalTop('Recipe')+image(r.image,r.name,'recipe-detail-photo')+
  '<h1 class="recipe-detail-title">'+esc(r.name)+'</h1><p class="subtle">'+esc(r.desc)+'</p>'+dietaryMarkup+
  '<div class="detail-stats"><span class="detail-stat">'+esc(r.mealType)+'</span><span class="detail-stat">◷ '+r.time+' min</span><span class="detail-stat">✦ '+r.level+'</span><span class="detail-stat">♧ Serves '+servings()+'</span></div>'+
  '<section class="recipe-allergen-panel"><p class="eyebrow">INGREDIENT ALLERGENS</p><p><strong>'+allergenText+'</strong></p><small>Check exact product labels, may-contain statements and kitchen cross-contact before serving anyone with an allergy or coeliac disease. Dietary tags describe the listed ingredients and are not a medical or allergen-safety guarantee.</small></section>'+
  '<div class="section-head"><div><p class="eyebrow">WHAT YOU’LL NEED</p><h2 style="font-size:21px">Ingredients</h2></div><span class="subtle">Scaled for '+servings()+'</span></div>'+
  r.ingredients.map(i=>'<div class="ingredient-line"><span>'+esc(i[0])+'</span><span>'+qtyText(i[1]*factor,i[2])+'</span></div>').join('')+
  '<div class="section-head"><div><p class="eyebrow">LET’S GET COOKING</p><h2 style="font-size:21px">Method</h2></div></div>'+
  r.steps.map((step,i)=>'<div class="method-step"><b>'+(i+1)+'</b><span>'+esc(step)+'</span></div>').join('')+
  '<div class="inline-actions" style="margin-top:18px"><button class="primary-btn" style="flex:1" data-action="add-recipe-to-plan" data-id="'+r.id+'">Add to '+r.mealType.toLowerCase()+' plan</button><button class="secondary-btn" data-action="favorite" data-id="'+r.id+'">'+(state.favorites.includes(r.id)?'♥ Saved':'♡ Save')+'</button></div>'
 );
}
function closeModal(){
 modalRoot.innerHTML='';
 if(returnFocus&&typeof returnFocus.focus==='function')returnFocus.focus({preventScroll:true});
 returnFocus=null;
}
function submitMeal(form){const d=new FormData(form),date=d.get('date'),type=d.get('type'),recipe=recipeById(d.get('recipe')),key=date+'|'+type;if(state.mealLocks.includes(key)){showToast('Unlock this meal before replacing it.');return;}if(!recipe||recipe.mealType!==type){showToast('Choose a recipe for the selected meal slot.');return;}state.plan[key]=recipe.id;activeDate=date;state.checked={};save();closeModal();render();showToast('Added to your meal plan. Shopping list updated.');}
function submitPantry(form){const d=new FormData(form),name=String(d.get('name')).trim();if(!name)return;state.pantry.push({id:'p'+Date.now(),name:name,qty:Number(d.get('qty')),unit:d.get('unit'),category:d.get('category'),expiry:d.get('expiry')||''});save();closeModal();render();showToast('Pantry updated.');}
function submitShop(form){const d=new FormData(form),name=String(d.get('name')).trim();if(!name)return;const id='m'+Date.now();state.manualItems.push({key:'manual-'+id,id:id,name:name,qty:Number(d.get('qty')),unit:d.get('unit'),category:d.get('category')});save();closeModal();render();showToast('Added to your shopping list.');}
function copyShoppingList(){
 const list=shoppingItems(),groups={};
 list.forEach(i=>{if(!groups[i.category])groups[i.category]=[];groups[i.category].push('- '+i.name+' — '+qtyText(i.remaining,i.unit));});
 const text='MEZELLO SHOPPING LIST'+(state.supermarket?' · '+state.supermarket:'')+'\n'+categories.filter(c=>groups[c]).map(c=>c.toUpperCase()+'\n'+groups[c].join('\n')).join('\n\n');
 const fallback=()=>{
  const field=document.createElement('textarea');field.value=text;field.setAttribute('readonly','');field.style.position='fixed';field.style.opacity='0';document.body.appendChild(field);field.select();
  let copied=false;try{copied=document.execCommand('copy');}catch(error){}field.remove();showToast(copied?'Shopping list copied.':'Copy is unavailable in this browser.');
 };
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(()=>showToast('Shopping list copied.')).catch(fallback);else fallback();
}
function exportData(){
 const payload={...state,version:VERSION,priceBook:window.MEZELLO_PRICING.exportPriceBook(),exportedAt:new Date().toISOString()};
 const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='mezello-backup-'+dateKey(new Date())+'.json';
 document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1500);
 showToast('Backup exported. Check your Files app or Downloads.');
}
function importData(file){
 if(!file)return;
 const reader=new FileReader();
 reader.onload=()=>{
  try{
   const raw=JSON.parse(reader.result),next=normalizeState(raw);
   if(!window.confirm('Restore this backup? It will replace the meal plan, pantry and preferences currently saved on this iPhone.'))return;
   state=next;if(raw.priceBook)window.MEZELLO_PRICING.importPriceBook(raw.priceBook);loadWarning='';save();activeDate=state.weekStart;render();showToast(storageState==='ready'?'Backup restored.':'Backup loaded, but this device could not save it.');
  }catch(error){showToast('That backup is invalid or incomplete. Your current data has not been changed.');}
 };
 reader.onerror=()=>showToast('The backup file could not be opened.');
 reader.readAsText(file);
}
function openLocalPriceBook(){
 const items=window.MEZELLO_PRICING.listPriceItems();
 openModal(modalTop('Grocery price book')+'<p class="subtle">Enter a price per kilogram, litre or item. Guide prices can be edited and stay on this device.</p><form id="price-book-form">'+items.map(i=>'<div class="field-row"><label for="price-'+safeId(i.id)+'">'+esc(i.name)+' <small>('+esc(i.unitLabel)+')</small></label><input id="price-'+safeId(i.id)+'" name="'+esc(i.id)+'" type="number" min="0" step="0.01" value="'+(i.price==null?'':Number(i.price).toFixed(2))+'"></div>').join('')+'<div class="inline-actions"><button class="primary-btn" type="submit">Save prices</button><button class="quiet-btn" type="button" data-action="close-modal">Cancel</button></div></form>');
}
function optimiseCurrentWeekForBudget(){
 const pricing=window.MEZELLO_PRICING,budget=state.budgetEnabled?Number(state.budget):0;
 if(!Number.isFinite(budget)||budget<=0){showToast('Set a weekly grocery budget first.');openBudgetPlanModal();return;}
 const slots=getMeals().map(x=>({key:x.date+'|'+x.type,type:x.type,recipeId:x.recipe.id}));
 if(!slots.length){showToast('Build your weekly meal plan before optimising.');setView('plan');return;}
 const locked=new Set(state.mealLocks||[]),types=[...new Set(slots.map(x=>x.type))],candidates={};
 types.forEach(type=>{
  const ids=new Set(slots.filter(x=>x.type===type).map(x=>x.recipeId));
  const ranked=eligibleRecipes(type).slice().sort((a,b)=>{const ac=ids.has(a.id),bc=ids.has(b.id);if(ac!==bc)return ac?-1:1;const ab=a.tags.includes('Budget'),bb=b.tags.includes('Budget');if(ab!==bb)return ab?-1:1;return a.time-b.time;});
  candidates[type]=ranked.slice(0,10);ids.forEach(id=>{const r=recipeById(id);if(r&&!candidates[type].some(x=>x.id===id))candidates[type].push(r);});
 });
 const evaluate=plan=>pricing.estimate(shoppingItems(plan));
 const result=pricing.optimisePlan(state.plan,slots,candidates,locked,evaluate,2);
 const improved=result.changes.length>0&&(result.after.unpricedCount<result.before.unpricedCount||(result.after.unpricedCount===result.before.unpricedCount&&result.after.total<result.before.total-.005));
 if(improved){state.plan=result.plan;state.checked={};if(state.lastGeneratedPlan&&state.lastGeneratedPlan.weekStart===state.weekStart){state.lastGeneratedPlan.recipeIds=getMeals().map(x=>x.recipe.id);state.lastGeneratedPlan.builtAt=new Date().toISOString();}save();}
 render();
 showToast(improved?result.changes.length+' meal swaps reduced the estimated basket to $'+result.after.total.toFixed(2)+'.':'No lower-cost swaps found using your current local price book.');
}
function handleClick(e){
 const vb=e.target.closest('[data-view]');if(vb){setView(vb.dataset.view);return;}
 const rb=e.target.closest('[data-recipe]');if(rb&&!e.target.closest('[data-action]')){openRecipe(rb.dataset.recipe);return;}
 const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action;
 if(a==='close-modal')closeModal();
 else if(a==='backdrop-close'&&e.target===b)closeModal();
 else if(a==='select-day'){activeDate=b.dataset.date;setView('plan');}
 else if(a==='shift-week'){state.weekStart=addDays(state.weekStart,Number(b.dataset.direction)*7);activeDate=state.weekStart;save();render();}
 else if(a==='add-meal')openMealModal(b.dataset.date||activeDate,b.dataset.type||'Dinner');
 else if(a==='swap-meal')openSwapMealModal(b.dataset.date,b.dataset.type||'Dinner');
 else if(a==='configure-budget-plan')openBudgetPlanModal();
 else if(a==='remove-meal'){const key=b.dataset.date+'|'+b.dataset.type;if(state.mealLocks.includes(key)){showToast('Unlock this meal before removing it.');return;}delete state.plan[key];state.checked={};save();render();showToast('Meal removed. Shopping list updated.');}
 else if(a==='toggle-lock'){const key=b.dataset.date+'|'+b.dataset.type;if(state.mealLocks.includes(key)){state.mealLocks=state.mealLocks.filter(x=>x!==key);showToast('Meal unlocked.');}else if(state.plan[key]){state.mealLocks.push(key);showToast('Meal locked in place.');}state.mealLocks=[...new Set(state.mealLocks)];save();render();}
 else if(a==='repeat-week')repeatCurrentWeek();
 else if(a==='edit-local-prices')openLocalPriceBook();
 else if(a==='optimise-budget')optimiseCurrentWeekForBudget();
 else if(a==='filter-recipes'){recipeFilter=b.dataset.filter;render();}
 else if(a==='filter-meal-type'){recipeMealFilter=b.dataset.filter;render();}
 else if(a==='filter-diet'){recipeDietFilter=b.dataset.filter;render();}
 else if(a==='clear-recipe-filters'){recipeFilter='All';recipeMealFilter='All';recipeDietFilter='Any';searchQuery='';render();}
 else if(a==='favorite'){const id=b.dataset.id;if(!id)return;state.favorites=state.favorites.includes(id)?state.favorites.filter(x=>x!==id):state.favorites.concat(id);save();if(modalRoot.innerHTML)openRecipe(id);else{const grid=document.getElementById('recipe-grid');if(grid)grid.innerHTML=renderRecipeGrid(filteredRecipes());}}
 else if(a==='set-store'){state.supermarket=b.dataset.store;save();render();showToast('Shopping store set to '+state.supermarket+'.');}
 else if(a==='add-pantry')openPantryModal();
 else if(a==='remove-pantry'){state.pantry=state.pantry.filter(p=>p.id!==b.dataset.id);save();render();showToast('Pantry item removed.');}
 else if(a==='add-shop-item')openShopItemModal();
 else if(a==='copy-list')copyShoppingList();
 else if(a==='clear-checked'){state.checked={};save();render();showToast('Checked items cleared.');}
 else if(a==='export-data')exportData();
 else if(a==='import-data')document.getElementById('import-file').click();
 else if(a==='add-recipe-to-plan'){const id=b.dataset.id,recipe=recipeById(id);closeModal();openMealModal(activeDate,recipe?recipe.mealType:'Dinner',id);}
}
document.addEventListener('click',handleClick);
document.addEventListener('submit',e=>{
 if(e.target.id==='price-book-form'){e.preventDefault();const v={};new FormData(e.target).forEach((x,k)=>v[k]=x);window.MEZELLO_PRICING.savePriceBook(v);closeModal();render();showToast('Local grocery prices saved.');}
 if(e.target.id==='meal-form'){e.preventDefault();submitMeal(e.target);}
 if(e.target.id==='pantry-form'){e.preventDefault();submitPantry(e.target);}
 if(e.target.id==='shop-form'){e.preventDefault();submitShop(e.target);}
 if(e.target.id==='budget-plan-form'){e.preventDefault();submitBudgetPlan(e.target);}
 if(e.target.id==='swap-meal-form'){e.preventDefault();submitSwapMeal(e.target);}
});
document.addEventListener('input',e=>{if(e.target.id==='recipe-search'){searchQuery=e.target.value;const grid=document.getElementById('recipe-grid');if(grid)grid.innerHTML=renderRecipeGrid(filteredRecipes());}});
document.addEventListener('change',e=>{
 if(e.target.dataset.checkKey){state.checked[e.target.dataset.checkKey]=e.target.checked;save();render();}
 if(e.target.id==='adults'||e.target.id==='children'){state.household[e.target.id]=Math.max(0,Math.min(20,Number(e.target.value)||0));save();render();showToast('Household updated.');}
 if(e.target.id==='budget-enabled'){state.budgetEnabled=e.target.checked;save();render();}
 if(e.target.id==='budget-value'){state.budget=e.target.value;save();}
 if(e.target.id==='default-store'){state.supermarket=e.target.value;save();showToast('Shopping preference saved.');}
 if(e.target.id==='diet-default'){state.dietaryPreference=dietOptions.includes(e.target.value)?e.target.value:'Any';save();showToast('Dietary preference saved.');}
 if(e.target.id==='import-file'){importData(e.target.files[0]);e.target.value='';}
});
function updateConnectionStatus(){
 const el=document.getElementById('connection-status');if(!el)return;
 const offline=!navigator.onLine,failed=storageState==='error';
 el.classList.toggle('offline',offline);el.classList.toggle('problem',failed);
 el.textContent=failed?'Not saving':offline?'Offline':'Online';
 el.setAttribute('aria-label',failed?'Local save problem':offline?'Offline mode':'Online');
 el.title=failed?'Check Settings and make a backup.':offline?'Your saved data remains available on this device.':'Connected. Changes are saved locally.';
}
window.addEventListener('online',()=>{updateConnectionStatus();showToast('You’re back online.');});
window.addEventListener('offline',()=>{updateConnectionStatus();showToast('Offline mode. Your saved data remains on this iPhone.');});
document.addEventListener('keydown',e=>{
 const dialog=modalRoot.querySelector('[role="dialog"]');if(!dialog)return;
 if(e.key==='Escape'){e.preventDefault();closeModal();return;}
 if(e.key==='Tab'){
  const focusable=[...dialog.querySelectorAll('button:not([disabled]),input:not([disabled]):not([type="file"]),select:not([disabled]),textarea:not([disabled])')];
  if(!focusable.length)return;
  const first=focusable[0],last=focusable[focusable.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
 }
});
if('serviceWorker' in navigator){
 let updateCheckPending=false;
 const checkForAppUpdate=()=>{
  if(updateCheckPending||!navigator.onLine)return;
  updateCheckPending=true;
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
   .then(reg=>reg.update().catch(()=>{}))
   .catch(()=>{})
   .finally(()=>{updateCheckPending=false;});
 };
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(!window.__mezelloReloaded){window.__mezelloReloaded=true;window.location.reload();}
 });
 window.addEventListener('load',checkForAppUpdate,{once:true});
 window.addEventListener('online',checkForAppUpdate);
 document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='visible')checkForAppUpdate();
 });
}
render();
if(loadWarning)showToast(loadWarning);
})();