(() => {
'use strict';
const VERSION='0.0.8', STORAGE_KEY='mezello-state-v001';
const app=document.getElementById('app-view'), modalRoot=document.getElementById('modal-root'), toastRoot=document.getElementById('toast-root');
const stores=['Coles','Woolworths','Aldi','IGA','Other'];
const categories=['Produce','Meat & Seafood','Dairy & Eggs','Bakery','Pantry','Frozen','Other'];
const photos={
 pasta:'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=900&auto=format&fit=crop&q=82',
 tacos:'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=900&auto=format&fit=crop&q=82',
 chicken:'https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=900&auto=format&fit=crop&q=82',
 salmon:'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=900&auto=format&fit=crop&q=82',
 curry:'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=900&auto=format&fit=crop&q=82',
 gnocchi:'https://images.unsplash.com/photo-1576402187878-974f70c890a5?w=900&auto=format&fit=crop&q=82',
 salad:'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=900&auto=format&fit=crop&q=82',
 soup:'https://images.unsplash.com/photo-1547592180-85f173990554?w=900&auto=format&fit=crop&q=82'
};
const recipes=[
{id:'creamy-chicken-pasta',name:'Creamy chicken pasta',desc:'Tender chicken, garlic and parmesan folded through silky pasta.',time:30,level:'Easy',serves:4,tags:['Quick','Family'],image:photos.pasta,ingredients:[['Chicken breast',600,'g','Meat & Seafood'],['Penne pasta',350,'g','Pantry'],['Cream',200,'ml','Dairy & Eggs'],['Parmesan',80,'g','Dairy & Eggs'],['Garlic',3,'each','Produce'],['Olive oil',1,'tbsp','Pantry'],['Baby spinach',80,'g','Produce']],steps:['Bring a large pot of salted water to the boil and cook the pasta until just tender. Reserve a cup of pasta water.','Slice the chicken into bite-size pieces. Warm olive oil in a pan and cook the chicken until golden and cooked through.','Add garlic and cook for 30 seconds. Pour in the cream, then stir through parmesan until glossy.','Fold in spinach and drained pasta. Loosen with a splash of pasta water, season and serve.']},
{id:'beef-tacos',name:'Weeknight beef tacos',desc:'Warm tortillas, gently spiced beef and crunchy fresh toppings.',time:25,level:'Easy',serves:4,tags:['Quick','Family'],image:photos.tacos,ingredients:[['Beef mince',500,'g','Meat & Seafood'],['Tortillas',8,'each','Bakery'],['Cherry tomatoes',200,'g','Produce'],['Avocado',1,'each','Produce'],['Cheddar',100,'g','Dairy & Eggs'],['Greek yoghurt',100,'g','Dairy & Eggs'],['Taco seasoning',25,'g','Pantry']],steps:['Brown the beef mince in a hot pan, breaking it up as it cooks.','Stir through taco seasoning and a splash of water. Simmer until glossy and fragrant.','Dice the tomatoes and avocado. Grate the cheddar and place toppings in small bowls.','Warm the tortillas, fill with beef and finish with toppings and yoghurt.']},
{id:'lemon-herb-chicken',name:'Lemon herb chicken tray bake',desc:'Golden chicken with lemon, potatoes and rosemary — one pan, little fuss.',time:45,level:'Easy',serves:4,tags:['Family','One pan'],image:photos.chicken,ingredients:[['Chicken thighs',800,'g','Meat & Seafood'],['Baby potatoes',600,'g','Produce'],['Lemon',1,'each','Produce'],['Red onion',1,'each','Produce'],['Olive oil',2,'tbsp','Pantry'],['Rosemary',2,'sprigs','Produce'],['Green beans',200,'g','Produce']],steps:['Heat the oven to 210°C. Halve the potatoes and cut the onion into wedges.','Toss potatoes and onion with olive oil, salt, pepper and rosemary in a roasting tray.','Nestle in the chicken thighs, zest and juice the lemon over everything, then roast for 30 minutes.','Add green beans and roast for another 10–12 minutes, until chicken is cooked through and potatoes are tender.']},
{id:'salmon-rice-bowls',name:'Honey soy salmon bowls',desc:'Sticky salmon, fluffy rice and crisp greens with a quick honey-soy glaze.',time:25,level:'Easy',serves:4,tags:['Quick','High protein'],image:photos.salmon,ingredients:[['Salmon fillets',4,'each','Meat & Seafood'],['Jasmine rice',300,'g','Pantry'],['Broccoli',1,'head','Produce'],['Soy sauce',45,'ml','Pantry'],['Honey',30,'ml','Pantry'],['Sesame seeds',10,'g','Pantry'],['Spring onion',2,'each','Produce']],steps:['Rinse rice and cook according to packet directions.','Mix soy sauce and honey. Brush over the salmon fillets.','Roast or pan-sear salmon for 10–12 minutes, until just cooked.','Steam broccoli. Serve salmon over rice with broccoli, spring onion and sesame seeds.']},
{id:'coconut-vegetable-curry',name:'Coconut vegetable curry',desc:'A comforting bowl of vegetables in a gently spiced coconut sauce.',time:35,level:'Easy',serves:4,tags:['Vegetarian','One pot'],image:photos.curry,ingredients:[['Chickpeas',2,'cans','Pantry'],['Coconut milk',400,'ml','Pantry'],['Sweet potato',450,'g','Produce'],['Baby spinach',100,'g','Produce'],['Curry paste',50,'g','Pantry'],['Rice',300,'g','Pantry'],['Lime',1,'each','Produce']],steps:['Cook the rice according to packet directions.','Peel and cube the sweet potato. Warm curry paste in a large pot for one minute.','Add coconut milk, chickpeas and sweet potato. Simmer for 18–22 minutes until tender.','Fold through spinach, squeeze over lime and serve with rice.']},
{id:'tomato-gnocchi',name:'Crispy tomato gnocchi',desc:'Pan-crisped gnocchi with cherry tomatoes, basil and parmesan.',time:20,level:'Easy',serves:3,tags:['Quick','Vegetarian'],image:photos.gnocchi,ingredients:[['Potato gnocchi',500,'g','Pantry'],['Cherry tomatoes',250,'g','Produce'],['Garlic',2,'each','Produce'],['Baby spinach',60,'g','Produce'],['Parmesan',50,'g','Dairy & Eggs'],['Olive oil',1,'tbsp','Pantry'],['Basil',1,'bunch','Produce']],steps:['Pat the gnocchi dry. Heat olive oil in a wide pan and cook gnocchi until golden on both sides.','Add tomatoes and cook until they begin to burst. Stir through garlic.','Fold in spinach until wilted, then finish with parmesan and torn basil.','Taste, season and serve straight from the pan.']},
{id:'greek-yoghurt-bowl',name:'Greek yoghurt breakfast bowl',desc:'Creamy yoghurt with berries, toasted oats and a little honey.',time:5,level:'Easy',serves:2,tags:['Quick','Vegetarian'],image:photos.salad,ingredients:[['Greek yoghurt',300,'g','Dairy & Eggs'],['Rolled oats',60,'g','Pantry'],['Blueberries',100,'g','Produce'],['Honey',15,'ml','Pantry'],['Banana',1,'each','Produce']],steps:['Spoon yoghurt into bowls.','Top with berries, sliced banana and rolled oats.','Finish with honey and serve.']},
{id:'tomato-lentil-soup',name:'Tomato and lentil soup',desc:'A hearty pantry-friendly soup with tomatoes, lentils and herbs.',time:30,level:'Easy',serves:4,tags:['Vegetarian','Budget'],image:photos.soup,ingredients:[['Brown lentils',250,'g','Pantry'],['Crushed tomatoes',400,'g','Pantry'],['Carrot',2,'each','Produce'],['Brown onion',1,'each','Produce'],['Vegetable stock',750,'ml','Pantry'],['Olive oil',1,'tbsp','Pantry'],['Parsley',1,'bunch','Produce']],steps:['Dice onion and carrot. Soften in olive oil in a heavy pot.','Add lentils, tomatoes and vegetable stock. Bring to a simmer.','Cook for 22–25 minutes until lentils are tender, adding water if needed.','Season and finish with chopped parsley.']}
,{id:'honey-garlic-chicken',name:'Honey garlic chicken stir-fry',desc:'Sticky chicken, crisp vegetables and rice in a quick honey-garlic sauce.',time:30,level:'Easy',serves:4,tags:['Quick','Family','High protein'],image:photos.chicken,ingredients:[['Chicken breast',600,'g','Meat & Seafood'],['Broccoli',1,'head','Produce'],['Carrot',2,'each','Produce'],['Red capsicum',1,'each','Produce'],['Garlic',3,'each','Produce'],['Honey',30,'ml','Pantry'],['Soy sauce',45,'ml','Pantry'],['Jasmine rice',300,'g','Pantry']],steps:['Rinse the rice and cook according to packet directions.','Slice chicken and vegetables into bite-size pieces. Mix honey, soy sauce and crushed garlic.','Stir-fry chicken in a hot pan until cooked through, then add the vegetables and cook until just tender.','Pour in the sauce and toss until glossy. Serve over rice.']},
{id:'beef-bean-chilli',name:'Beef and bean chilli bowls',desc:'A hearty one-pot chilli with beans, tomato and warm spices.',time:35,level:'Easy',serves:4,tags:['Budget','Family','One pan'],image:photos.tacos,ingredients:[['Beef mince',500,'g','Meat & Seafood'],['Kidney beans',1,'can','Pantry'],['Crushed tomatoes',400,'g','Pantry'],['Brown onion',1,'each','Produce'],['Red capsicum',1,'each','Produce'],['Chilli powder',2,'tsp','Pantry'],['Ground cumin',1,'tsp','Pantry'],['Rice',300,'g','Pantry']],steps:['Cook the rice according to packet directions.','Dice the onion and capsicum. Brown the beef in a large pot, then add the vegetables.','Stir in chilli powder, cumin, drained kidney beans and crushed tomatoes.','Simmer for 18–20 minutes until thick. Season and serve over rice.']},
{id:'sausage-veg-tray-bake',name:'Sausage and vegetable tray bake',desc:'Golden sausages with potatoes, carrots and zucchini on one tray.',time:45,level:'Easy',serves:4,tags:['Family','One pan','Budget'],image:photos.chicken,ingredients:[['Pork sausages',8,'each','Meat & Seafood'],['Baby potatoes',600,'g','Produce'],['Carrot',2,'each','Produce'],['Zucchini',2,'each','Produce'],['Red onion',1,'each','Produce'],['Olive oil',2,'tbsp','Pantry'],['Paprika',2,'tsp','Pantry']],steps:['Heat the oven to 210°C. Halve the potatoes and cut the vegetables into chunky pieces.','Toss potatoes, carrot, zucchini and onion with olive oil, paprika, salt and pepper.','Spread on a large tray and roast for 15 minutes.','Add sausages and roast for another 25–30 minutes, turning once, until sausages are cooked through and vegetables are golden.']},
{id:'lemon-tuna-pasta',name:'Lemon and spinach tuna pasta',desc:'A bright pantry-friendly pasta with tuna, lemon and fresh greens.',time:20,level:'Easy',serves:4,tags:['Quick','Budget'],image:photos.pasta,ingredients:[['Tuna in springwater',2,'cans','Pantry'],['Spaghetti',350,'g','Pantry'],['Cherry tomatoes',200,'g','Produce'],['Baby spinach',80,'g','Produce'],['Lemon',1,'each','Produce'],['Garlic',2,'each','Produce'],['Olive oil',1,'tbsp','Pantry'],['Parmesan',40,'g','Dairy & Eggs']],steps:['Cook spaghetti in salted water until just tender. Reserve a cup of pasta water.','Warm olive oil in a pan. Add garlic and halved tomatoes and cook until softened.','Fold through drained tuna, spinach, lemon zest and juice.','Add pasta with a splash of pasta water. Toss, season and finish with parmesan.']},
{id:'chickpea-coconut-curry',name:'Chickpea and coconut curry',desc:'A comforting, affordable curry with chickpeas, tomato and spinach.',time:25,level:'Easy',serves:4,tags:['Vegetarian','Budget','One pot'],image:photos.curry,ingredients:[['Chickpeas',2,'cans','Pantry'],['Coconut milk',400,'ml','Pantry'],['Crushed tomatoes',400,'g','Pantry'],['Baby spinach',100,'g','Produce'],['Curry paste',50,'g','Pantry'],['Brown onion',1,'each','Produce'],['Rice',300,'g','Pantry']],steps:['Cook rice according to packet directions.','Dice the onion and soften in a large saucepan. Stir through curry paste for one minute.','Add drained chickpeas, coconut milk and crushed tomatoes. Simmer for 15–18 minutes.','Fold through spinach until wilted and serve with rice.']},
{id:'chicken-fajita-bowls',name:'Chicken fajita rice bowls',desc:'Smoky chicken, capsicum and beans over rice with fresh lime.',time:30,level:'Easy',serves:4,tags:['Quick','Family','High protein'],image:photos.tacos,ingredients:[['Chicken breast',600,'g','Meat & Seafood'],['Rice',300,'g','Pantry'],['Red capsicum',2,'each','Produce'],['Red onion',1,'each','Produce'],['Black beans',1,'can','Pantry'],['Fajita seasoning',25,'g','Pantry'],['Lime',1,'each','Produce'],['Greek yoghurt',100,'g','Dairy & Eggs']],steps:['Cook rice according to packet directions.','Slice chicken, capsicum and onion. Toss chicken with fajita seasoning.','Cook chicken in a hot pan until cooked through, then add capsicum and onion and cook until softened.','Warm the drained black beans. Serve over rice with lime and a spoon of yoghurt.']},
{id:'black-bean-quesadillas',name:'Black bean and cheese quesadillas',desc:'Crisp golden tortillas filled with beans, corn and melted cheese.',time:20,level:'Easy',serves:4,tags:['Vegetarian','Quick','Budget'],image:photos.gnocchi,ingredients:[['Tortillas',8,'each','Bakery'],['Black beans',1,'can','Pantry'],['Corn kernels',150,'g','Frozen'],['Cheddar',160,'g','Dairy & Eggs'],['Red capsicum',1,'each','Produce'],['Tomato salsa',100,'g','Pantry'],['Avocado',1,'each','Produce']],steps:['Drain and rinse the black beans. Dice the capsicum and grate the cheese.','Lightly mash half the beans and mix with corn, capsicum and salsa.','Spread the mixture over half of each tortilla, top with cheese and fold closed.','Toast in a dry pan for 2–3 minutes each side until crisp and the cheese melts. Serve with avocado.']},
];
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
 return {version:VERSION,weekStart:start,plan:plan,household:{adults:2,children:1},supermarket:'',budgetEnabled:false,budget:'',dinnerCount:5,planGenerationCount:0,lastGeneratedPlan:null,pantry:[{id:'p1',name:'Olive oil',qty:350,unit:'ml',category:'Pantry',expiry:''},{id:'p2',name:'Garlic',qty:2,unit:'each',category:'Produce',expiry:''},{id:'p3',name:'Rice',qty:250,unit:'g',category:'Pantry',expiry:''},{id:'p4',name:'Parmesan',qty:40,unit:'g',category:'Dairy & Eggs',expiry:''}],manualItems:[],checked:{},favorites:[]};
}
let storageState='ready',loadWarning='';
function clampCount(value,fallback){const n=Number(value);return Number.isFinite(n)?Math.max(0,Math.min(20,Math.floor(n))):fallback;}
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
 const dinnerCount=[3,5,7].includes(Number(candidate.dinnerCount))?Number(candidate.dinnerCount):base.dinnerCount;
 const planGenerationCount=Number.isFinite(Number(candidate.planGenerationCount))?Math.max(0,Math.floor(Number(candidate.planGenerationCount))):0;
 const lastGeneratedPlan=candidate.lastGeneratedPlan&&typeof candidate.lastGeneratedPlan==='object'&&/^\d{4}-\d{2}-\d{2}$/.test(candidate.lastGeneratedPlan.weekStart||'')?{weekStart:candidate.lastGeneratedPlan.weekStart,builtAt:typeof candidate.lastGeneratedPlan.builtAt==='string'?candidate.lastGeneratedPlan.builtAt:'',dinnerCount:[3,5,7].includes(Number(candidate.lastGeneratedPlan.dinnerCount))?Number(candidate.lastGeneratedPlan.dinnerCount):dinnerCount,recipeIds:Array.isArray(candidate.lastGeneratedPlan.recipeIds)?candidate.lastGeneratedPlan.recipeIds.filter(id=>typeof id==='string'):[],budget:String(candidate.lastGeneratedPlan.budget??''),supermarket:stores.includes(candidate.lastGeneratedPlan.supermarket)?candidate.lastGeneratedPlan.supermarket:''}:null;
 return {...base,...candidate,version:VERSION,dinnerCount,planGenerationCount,lastGeneratedPlan,weekStart:/^\d{4}-\d{2}-\d{2}$/.test(candidate.weekStart||'')?candidate.weekStart:base.weekStart,plan,household:{adults,children},supermarket:stores.includes(candidate.supermarket)?candidate.supermarket:'',budgetEnabled:!!candidate.budgetEnabled,budget:String(candidate.budget??''),pantry,manualItems,checked,favorites:Array.isArray(candidate.favorites)?candidate.favorites.filter(id=>typeof id==='string'):[]};
}
function loadState(){
 try{const raw=localStorage.getItem(STORAGE_KEY);if(!raw)return freshState();return normalizeState(JSON.parse(raw));}
 catch(error){storageState='error';loadWarning='Mezello could not read its saved data. Restore a recent backup from Settings before making changes.';return freshState();}
}
let state=loadState(),view='home',activeDate=state.weekStart,recipeFilter='All',searchQuery='',toastTimer=null,returnFocus=null;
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
function plannedOn(date){return ['Breakfast','Lunch','Dinner'].map(t=>({type:t,recipe:recipeById(state.plan[date+'|'+t])}));}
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
 '<section class="budget-plan-card"><div><p class="eyebrow">YOUR WEEKLY FOOD BUDGET</p><h2>'+(state.budgetEnabled&&state.budget?'$'+Number(state.budget).toFixed(0)+' target':'Plan around your budget')+'</h2><p>'+(state.budgetEnabled&&state.supermarket?esc(state.supermarket)+' · '+state.dinnerCount+' dinners':'Choose your spend, supermarket and number of dinners.')+'</p></div><button class="primary-btn" data-action="configure-budget-plan">'+(state.budgetEnabled?'Adjust & build week':'Plan my week')+' '+icon('plus')+'</button><small>Meal generation is ready. Store price matching is the next integration step.</small></section>'+
 '<div class="section-head"><div><p class="eyebrow">A LITTLE STRUCTURE, A LOT MORE JOY</p><h2>This week at a glance</h2><p>'+weekLabel(state.weekStart)+' · '+meals.length+' planned meals</p></div><button class="text-link" data-view="plan">View week →</button></div>'+
 '<div class="week-strip">'+weekDates(state.weekStart).map(d=>'<button class="day-chip '+(d===todayKey?'selected ':'')+(state.plan[d+'|Dinner']?'has-meal':'')+'" data-action="select-day" data-date="'+d+'"><small>'+weekday(d,true)+'</small><strong>'+parseDate(d).getDate()+'</strong></button>').join('')+'</div>'+
 '<div class="section-head"><div><p class="eyebrow">ON THE MENU</p><h2>Coming up</h2></div><button class="text-link" data-view="plan">Edit plan →</button></div>'+
 (meals.length?meals.slice(0,3).map(mealRow).join(''):'<div class="empty-state"><strong>Your week is a blank canvas.</strong>Add a recipe to start building your meal plan.</div>')+
 '<div class="section-head"><div><p class="eyebrow">MAKE THE NEXT STEP EASY</p><h2>Kitchen shortcuts</h2></div></div><div class="quick-grid"><button class="quick-tile" data-view="recipes"><span class="tile-icon">'+icon('book')+'</span><strong>Find something good</strong><small>Browse simple, family-friendly recipes</small></button><button class="quick-tile" data-view="shop"><span class="tile-icon">'+icon('cart')+'</span><strong>Build your shop</strong><small>One combined list from your plan</small></button></div><p class="settings-footnote" style="text-align:center;margin:24px 8px 0">MEZELLO · PLAN • COOK • SHOP · VERSION '+VERSION+'</p>';
}
function renderPlan(){
 const dates=weekDates(state.weekStart);if(!dates.includes(activeDate))activeDate=dates[0];const meals=plannedOn(activeDate);
 return '<div class="page-title-row"><div><p class="eyebrow">MAKE ROOM FOR GOOD FOOD</p><h1>Meal planner</h1><p class="subtle">A week that works around your household.</p></div><button class="icon-button" data-action="add-meal" aria-label="Add meal">'+icon('plus')+'</button></div>'+
 '<div class="week-controls"><button class="circle-btn" data-action="shift-week" data-direction="-1">‹</button><strong>'+weekLabel(state.weekStart)+'</strong><button class="circle-btn" data-action="shift-week" data-direction="1">›</button></div>'+ 
 '<section class="budget-plan-card compact"><div><p class="eyebrow">WEEKLY PLAN BUILDER</p><h2>'+(state.budgetEnabled&&state.budget?'$'+Number(state.budget).toFixed(0)+' budget target':'Set a weekly budget')+'</h2><p>'+(state.budgetEnabled&&state.supermarket?esc(state.supermarket)+' · '+state.dinnerCount+' dinners · '+servings()+' people':'Choose your budget, store and number of dinners.')+'</p></div><button class="secondary-btn" data-action="configure-budget-plan">'+(state.budgetEnabled?'Edit plan':'Set up')+'</button><small>Budget fit cannot be confirmed until supermarket prices are connected.</small></section>'+
 '<div class="week-strip">'+dates.map(d=>'<button class="day-chip '+(d===activeDate?'selected ':'')+(Object.keys(state.plan).some(k=>k.indexOf(d+'|')===0)?'has-meal':'')+'" data-action="select-day" data-date="'+d+'"><small>'+weekday(d,true)+'</small><strong>'+parseDate(d).getDate()+'</strong></button>').join('')+'</div>'+
 '<div class="day-heading"><div><p class="eyebrow">'+weekday(activeDate,false).toUpperCase()+'</p><h2>'+longDate(activeDate)+'</h2></div><button class="text-link" data-action="add-meal">+ Add meal</button></div>'+
 '<div class="slot-list">'+meals.map(m=>m.recipe?'<div class="slot-card">'+image(m.recipe.image,m.recipe.name)+'<span><h3>'+esc(m.recipe.name)+'</h3><small>'+m.type+' · '+m.recipe.time+' min · '+m.recipe.level+'</small></span><div class="slot-actions">'+(m.type==='Dinner'?'<button class="quiet-btn btn-small" data-action="swap-meal" data-date="'+activeDate+'" data-type="'+m.type+'">Swap</button>':'')+'<button class="icon-button" data-action="remove-meal" data-date="'+activeDate+'" data-type="'+m.type+'" aria-label="Remove '+m.type+'">'+icon('trash')+'</button></div></div>':'<button class="slot-add" data-action="add-meal" data-type="'+m.type+'"><span>＋</span> Add '+m.type.toLowerCase()+'</button>').join('')+'</div>'+
 '<div class="notice"><span>✦</span><span>Your shopping list is calculated from the meals in this week. Swapping or removing a dinner updates the Shop tab automatically.</span></div>'+
 '<div class="plan-shop-cta"><div><strong>'+shoppingItems().length+' shopping items ready</strong><small>'+currentWeekDinners().length+' dinners · pantry quantities deducted</small></div><button class="primary-btn" data-view="shop">View updated list '+icon('cart')+'</button></div>';
}
function filteredRecipes(){return recipes.filter(r=>(recipeFilter==='All'||r.tags.includes(recipeFilter))&&(!searchQuery||(r.name+' '+r.desc+' '+r.ingredients.map(i=>i[0]).join(' ')).toLowerCase().includes(searchQuery.toLowerCase())));}
function renderRecipeGrid(list){
 if(!list.length)return '<div class="recipe-grid-empty">No recipes match that search. Try another ingredient or filter.</div>';
 return list.map(r=>'<article class="recipe-card"><button class="recipe-open" type="button" data-recipe="'+r.id+'" aria-label="Open recipe '+esc(r.name)+'"><div class="recipe-photo">'+image(r.image,r.name)+'<span class="recipe-badge">'+r.time+' min</span></div><h3>'+esc(r.name)+'</h3><p>'+r.level+' · '+r.tags.slice(0,2).join(' · ')+'</p></button><button class="recipe-fav" data-action="favorite" data-id="'+r.id+'" aria-label="'+(state.favorites.includes(r.id)?'Remove '+esc(r.name)+' from':'Save')+' favourites">'+(state.favorites.includes(r.id)?'♥':'♡')+'</button></article>').join('');
}
function renderRecipes(){const list=filteredRecipes();return '<div class="page-title-row"><div><p class="eyebrow">A GOOD IDEA FOR TONIGHT</p><h1>Discover recipes</h1><p class="subtle">Keep the favourites. Try something new.</p></div><button class="icon-button" data-view="settings" aria-label="Preferences">'+icon('settings')+'</button></div>'+
 '<div class="search-wrap">'+icon('search')+'<input id="recipe-search" type="search" autocomplete="off" placeholder="Search meals or ingredients" value="'+esc(searchQuery)+'" aria-label="Search recipes"></div>'+
 '<div class="filter-row">'+['All','Quick','Family','Vegetarian','One pan','Budget'].map(f=>'<button class="filter-chip '+(recipeFilter===f?'active':'')+'" data-action="filter-recipes" data-filter="'+f+'">'+f+'</button>').join('')+'</div>'+
 '<div class="section-head"><div><p class="eyebrow">THE RECIPE BOX</p><h2>'+list.length+' ideas to cook</h2></div></div><div id="recipe-grid" class="recipe-grid">'+renderRecipeGrid(list)+'</div>';}
function qtyText(q,unit){let n=Math.round(q*10)/10;if(unit==='g'&&n>=1000){n=Math.round(n/100)/10;unit='kg';}if(unit==='ml'&&n>=1000){n=Math.round(n/100)/10;unit='L';}return (Number.isInteger(n)?String(n):String(n).replace(/\.0$/,''))+' '+unit;}
function shoppingItems(){
 const need={};
 const addNeed=(name,qty,unit,category,manualKey)=>{
  const cleanName=String(name).trim(),identity=cleanName.toLowerCase()+'|'+String(unit).toLowerCase();
  if(!need[identity])need[identity]={identity,key:manualKey||identity,name:cleanName,qty:0,unit,category:categories.includes(category)?category:'Other'};
  need[identity].qty+=Number(qty)||0;
 };
 weekDates(state.weekStart).forEach(d=>['Breakfast','Lunch','Dinner'].forEach(type=>{
  const r=recipeById(state.plan[d+'|'+type]);if(!r)return;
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
function renderShop(){
 const items=shoppingItems(),left=items.filter(i=>!state.checked[i.key]).length,done=items.length-left;
 const groups=categories.map(c=>({name:c,items:items.filter(i=>i.category===c)})).filter(g=>g.items.length);
 const dinners=currentWeekDinners(),generated=state.lastGeneratedPlan&&state.lastGeneratedPlan.weekStart===state.weekStart;
 const plannedSummary=generated
  ? '<p class="sync-meta">Built '+(state.lastGeneratedPlan.builtAt?new Date(state.lastGeneratedPlan.builtAt).toLocaleDateString('en-AU',{day:'numeric',month:'short'}):'for this week')+' · '+dinners.length+' dinners · '+items.length+' items to buy</p>'
  : '<p class="sync-meta">'+dinners.length+' dinners currently in your meal plan · '+items.length+' items to buy</p>';
 return '<div class="page-title-row"><div><p class="eyebrow">FROM PLAN TO BASKET</p><h1>Shopping list</h1><p class="subtle">One tidy list for the week ahead.</p></div><button class="icon-button" data-action="add-shop-item" aria-label="Add item">'+icon('plus')+'</button></div>'+
 '<div class="plan-sync-card"><div><p class="eyebrow">CONNECTED TO YOUR MEAL PLAN</p><h2>'+(generated?'Your plan is on the list.':'Your list follows your plan.')+'</h2>'+plannedSummary+'<p class="sync-note">Change or swap a dinner in Plan and this list recalculates automatically.</p></div><button class="secondary-btn" data-view="plan">Review plan</button></div>'+
 '<div class="shop-intro"><p class="eyebrow">YOUR WEEKLY SHOP</p><h2>'+left+' things to pick up.</h2><p>'+done+' of '+items.length+' checked off · '+servings()+' household servings per recipe</p></div>'+
 '<p class="eyebrow">CHOOSE WHERE YOU SHOP</p><div class="store-row">'+stores.map(s=>'<button class="store-chip '+(state.supermarket===s?'active':'')+'" data-action="set-store" data-store="'+s+'">'+(s==='Aldi'?'ALDI':s)+'</button>').join('')+'</div>'+
 '<div class="notice"><span>ⓘ</span><span>'+(state.supermarket?'Shopping at '+esc(state.supermarket)+'. ':'Choose a supermarket above. ')+(state.budgetEnabled&&state.budget?'Your $'+Number(state.budget).toFixed(0)+' budget is saved as a target. ':'')+'Price matching is not connected yet, so this list shows ingredients and quantities but no verified basket total.</span></div>'+
 '<div class="list-progress"><strong>'+done+' / '+items.length+' collected</strong><span>'+(items.length?Math.round(done/items.length*100):0)+'%</span></div><div class="progress-track"><div class="progress-fill" style="width:'+(items.length?done/items.length*100:0)+'%"></div></div>'+
 (groups.length?groups.map(g=>'<section class="list-group"><h3>'+g.name+' <span class="group-count">'+g.items.length+'</span></h3>'+g.items.map(i=>'<div class="grocery-item '+(state.checked[i.key]?'checked':'')+'"><input type="checkbox" id="check-'+safeId(i.key)+'" data-check-key="'+esc(i.key)+'" '+(state.checked[i.key]?'checked':'')+'><label for="check-'+safeId(i.key)+'"><span>'+esc(i.name)+(i.available>0?' <small> · '+qtyText(i.available,i.unit)+' at home</small>':'')+'</span><small>'+qtyText(i.remaining,i.unit)+'</small></label></div>').join('')+'</section>').join(''):'<div class="empty-state"><strong>Your list is clear.</strong>Add dinners to your plan and the ingredients will appear here. Pantry items are deducted automatically.</div>')+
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
 '<section class="settings-block"><p class="eyebrow">DEVICE STATUS</p><h3>'+(navigator.onLine?'You’re online':'You’re offline')+'</h3><p class="subtle">Meal plans, pantry items and preferences are stored on this iPhone. You can keep using Mezello offline after the app has loaded once while connected.</p><p class="settings-footnote">'+(storageState==='error'?'Mezello cannot currently confirm that changes are being saved. Export or restore a backup before clearing browser data.':'Your latest changes are saved on this device. Cloud sync is not enabled in this release.')+'</p></section>'+
 '<section class="settings-block"><p class="eyebrow">YOUR HOUSEHOLD</p><h3>Who are we cooking for?</h3><div class="field-row"><label for="adults">Adults</label><input id="adults" type="number" min="0" max="20" step="1" value="'+Number(state.household.adults)+'"></div><div class="field-row"><label for="children">Children</label><input id="children" type="number" min="0" max="20" step="1" value="'+Number(state.household.children)+'"></div><p class="settings-footnote">Recipe quantities are scaled to '+servings()+' total servings. Adjust these numbers whenever plans change.</p></section>'+
 '<section class="settings-block"><p class="eyebrow">GROCERY BUDGET</p><h3>Keep it flexible.</h3><div class="toggle-row"><label for="budget-enabled">Set an optional weekly target</label><input id="budget-enabled" type="checkbox" '+(state.budgetEnabled?'checked':'')+'></div><div class="field-row"><label for="budget-value">Weekly target (AUD)</label><input id="budget-value" type="number" min="0" step="5" placeholder="No limit" value="'+esc(state.budget||'')+'" '+(state.budgetEnabled?'':'disabled')+'></div><p class="settings-footnote">Live supermarket prices are not connected yet, so Mezello will not invent a basket total. The weekly target is saved for your plan.</p></section>'+
 '<section class="settings-block"><p class="eyebrow">SHOPPING PREFERENCE</p><h3>Choose each week.</h3><div class="field-row"><label for="default-store">Preferred supermarket</label><select id="default-store"><option value="">Choose manually</option>'+stores.map(s=>'<option value="'+s+'" '+(state.supermarket===s?'selected':'')+'>'+s+'</option>').join('')+'</select></div><p class="settings-footnote">Change the store any time from the Shopping List screen.</p></section>'+
 '<section class="settings-block"><p class="eyebrow">YOUR DATA</p><h3>Saved on this device</h3><p class="subtle">Meal plans, pantry data and preferences live in this browser. Cloud accounts and cross-device syncing are not enabled yet.</p><div class="inline-actions"><button class="secondary-btn btn-small" data-action="export-data">Export backup</button><button class="quiet-btn btn-small" data-action="import-data">Import backup</button><input type="file" id="import-file" accept="application/json" hidden></div></section>'+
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
 openModal(modalTop('Plan my week')+
 '<p class="subtle">Set the amount you want to spend, choose your supermarket and decide how many dinners to plan.</p>'+
 '<form id="budget-plan-form">'+
 '<div class="form-field"><label for="planner-budget">Weekly grocery budget (AUD)</label><input id="planner-budget" name="budget" type="number" min="20" max="2000" step="5" value="'+budget+'" placeholder="e.g. 180" required></div>'+
 '<div class="form-field"><label for="planner-store">Where do you shop?</label><select id="planner-store" name="store" required><option value="">Choose a supermarket</option>'+stores.filter(s=>s!=='Other').map(s=>'<option value="'+s+'" '+(state.supermarket===s?'selected':'')+'>'+(s==='Aldi'?'ALDI':s)+'</option>').join('')+'<option value="Other" '+(state.supermarket==='Other'?'selected':'')+'>Other</option></select></div>'+
 '<div class="form-field"><label for="planner-count">How many dinners each week?</label><select id="planner-count" name="dinnerCount">'+[3,5,7].map(n=>'<option value="'+n+'" '+(state.dinnerCount===n?'selected':'')+'>'+n+' dinners</option>').join('')+'</select></div>'+
 '<div class="planner-household"><span>Cooking for</span><strong>'+servings()+' people</strong><span>Change household size in Settings</span></div>'+
 '<div class="notice"><span>ⓘ</span><span>Mezello can generate your dinners and combined ingredient list now. Live store prices are not connected yet, so your budget is a target — we cannot confirm the plan fits it until verified product prices are available.</span></div>'+
 '<button class="primary-btn btn-full" type="submit">Build my meal plan '+icon('plus')+'</button></form>');
}
function dinnerRecipes(){
 return recipes.filter(r=>r.id!=='greek-yoghurt-bowl');
}
function chooseDinnerRecipes(count){
 const pool=dinnerRecipes();
 const offset=(Number(state.planGenerationCount)||0)%pool.length;
 const rotated=pool.slice(offset).concat(pool.slice(0,offset));
 return rotated.slice(0,Math.min(count,pool.length));
}
function dinnerDates(count){
 const dates=weekDates(state.weekStart);
 if(count===3)return [dates[0],dates[2],dates[4]];
 if(count===5)return dates.slice(0,5);
 return dates;
}
function submitBudgetPlan(form){
 const data=new FormData(form);
 const budget=Number(data.get('budget')),store=String(data.get('store')||''),count=Number(data.get('dinnerCount'));
 if(!Number.isFinite(budget)||budget<20||budget>2000){showToast('Enter a weekly budget between $20 and $2,000.');return;}
 if(!stores.includes(store)){showToast('Choose a supermarket first.');return;}
 if(![3,5,7].includes(count)){showToast('Choose 3, 5 or 7 dinners.');return;}
 const dates=weekDates(state.weekStart),chosenDates=dinnerDates(count),chosenRecipes=chooseDinnerRecipes(count);
 dates.forEach(date=>{delete state.plan[date+'|Dinner'];});
 chosenDates.forEach((date,index)=>{const recipe=chosenRecipes[index];if(recipe)state.plan[date+'|Dinner']=recipe.id;});
 state.budget=String(budget);
 state.budgetEnabled=true;
 state.supermarket=store;
 state.dinnerCount=count;
 state.planGenerationCount=(Number(state.planGenerationCount)||0)+1;
 state.checked={};
 state.lastGeneratedPlan={weekStart:state.weekStart,builtAt:new Date().toISOString(),dinnerCount:count,recipeIds:chosenRecipes.map(r=>r.id),budget:String(budget),supermarket:store};
 const refreshedItems=shoppingItems();
 save();
 activeDate=chosenDates[0];
 view='plan';
 closeModal();
 render();
 showToast(count+' dinners added. Shopping list refreshed with '+refreshedItems.length+' items.');
}

function openSwapMealModal(date,type){
 const currentId=state.plan[date+'|'+type];
 const available=recipes.filter(r=>type!=='Dinner'||r.id!=='greek-yoghurt-bowl');
 openModal(modalTop('Swap '+type.toLowerCase())+'<p class="subtle">Choose a different recipe. Your shopping list will recalculate when you save.</p><form id="swap-meal-form" data-date="'+date+'" data-type="'+type+'"><div class="form-field"><label for="swap-recipe">Replace with</label><select id="swap-recipe" name="recipe">'+available.map(r=>'<option value="'+r.id+'" '+(r.id===currentId?'selected':'')+'>'+esc(r.name)+' · '+r.time+' min</option>').join('')+'</select></div><button class="primary-btn btn-full" type="submit">Swap meal and update list</button></form>');
}
function submitSwapMeal(form){
 const date=form.dataset.date,type=form.dataset.type,data=new FormData(form),id=String(data.get('recipe')||'');
 if(!recipeById(id)){showToast('Choose a valid recipe.');return;}
 state.plan[date+'|'+type]=id;
 state.checked={};
 if(state.lastGeneratedPlan&&state.lastGeneratedPlan.weekStart===state.weekStart){
  state.lastGeneratedPlan.recipeIds=currentWeekDinners().map(item=>item.recipe.id);
  state.lastGeneratedPlan.builtAt=new Date().toISOString();
 }
 const refreshedItems=shoppingItems();
 save();closeModal();render();
 showToast('Meal swapped. Shopping list refreshed to '+refreshedItems.length+' items.');
}

function openMealModal(date,type,recipeId){
 const d=date||activeDate,t=type||'Dinner';
 openModal(modalTop('Add a meal')+'<p class="subtle">Choose a recipe and where it belongs in your week.</p><form id="meal-form"><div class="form-field"><label for="meal-recipe">Recipe</label><select id="meal-recipe" name="recipe" required>'+recipes.map(r=>'<option value="'+r.id+'" '+(recipeId===r.id?'selected':'')+'>'+esc(r.name)+'</option>').join('')+'</select></div><div class="form-field"><label for="meal-date">Day</label><select id="meal-date" name="date">'+weekDates(state.weekStart).map(day=>'<option value="'+day+'" '+(d===day?'selected':'')+'>'+longDate(day)+'</option>').join('')+'</select></div><div class="form-field"><label for="meal-type">Meal</label><select id="meal-type" name="type">'+['Breakfast','Lunch','Dinner'].map(x=>'<option '+(t===x?'selected':'')+'>'+x+'</option>').join('')+'</select></div><button class="primary-btn btn-full" type="submit">Add to meal plan</button></form>');
}
function openPantryModal(){
 openModal(modalTop('Add pantry item')+'<p class="subtle">Add what you already have at home.</p><form id="pantry-form"><div class="form-field"><label for="pantry-name">Ingredient</label><input id="pantry-name" name="name" placeholder="e.g. Brown rice" required></div><div class="inline-actions"><div class="form-field" style="flex:1"><label for="pantry-qty">Quantity</label><input id="pantry-qty" name="qty" type="number" min="0" step="0.1" placeholder="1" required></div><div class="form-field" style="flex:1"><label for="pantry-unit">Unit</label><select id="pantry-unit" name="unit"><option>g</option><option>kg</option><option>ml</option><option>L</option><option>each</option><option>pack</option><option>can</option></select></div></div><div class="form-field"><label for="pantry-category">Aisle</label><select id="pantry-category" name="category">'+categories.map(x=>'<option>'+x+'</option>').join('')+'</select></div><div class="form-field"><label for="pantry-expiry">Use by (optional)</label><input id="pantry-expiry" name="expiry" type="date"></div><button class="primary-btn btn-full" type="submit">Save pantry item</button></form>');
}
function openShopItemModal(){
 openModal(modalTop('Add to shopping list')+'<form id="shop-form"><div class="form-field"><label for="shop-name">Item</label><input id="shop-name" name="name" placeholder="e.g. Dishwashing liquid" required></div><div class="inline-actions"><div class="form-field" style="flex:1"><label for="shop-qty">Quantity</label><input id="shop-qty" name="qty" type="number" min="0.1" step="0.1" value="1" required></div><div class="form-field" style="flex:1"><label for="shop-unit">Unit</label><select id="shop-unit" name="unit"><option>each</option><option>pack</option><option>g</option><option>kg</option><option>ml</option><option>L</option><option>can</option></select></div></div><div class="form-field"><label for="shop-category">Aisle</label><select id="shop-category" name="category">'+categories.map(x=>'<option>'+x+'</option>').join('')+'</select></div><button class="primary-btn btn-full" type="submit">Add item</button></form>');
}
function openRecipe(id){
 const r=recipeById(id);if(!r)return;const factor=servings()/r.serves;
 openModal(modalTop('Recipe')+image(r.image,r.name,'recipe-detail-photo')+'<h1 class="recipe-detail-title">'+esc(r.name)+'</h1><p class="subtle">'+esc(r.desc)+'</p><div class="detail-stats"><span class="detail-stat">◷ '+r.time+' min</span><span class="detail-stat">✦ '+r.level+'</span><span class="detail-stat">♧ Serves '+servings()+'</span></div><div class="section-head"><div><p class="eyebrow">WHAT YOU’LL NEED</p><h2 style="font-size:21px">Ingredients</h2></div><span class="subtle">Scaled for '+servings()+'</span></div>'+r.ingredients.map(i=>'<div class="ingredient-line"><span>'+esc(i[0])+'</span><span>'+qtyText(i[1]*factor,i[2])+'</span></div>').join('')+'<div class="section-head"><div><p class="eyebrow">LET’S GET COOKING</p><h2 style="font-size:21px">Method</h2></div></div>'+r.steps.map((s,i)=>'<div class="method-step"><b>'+(i+1)+'</b><span>'+esc(s)+'</span></div>').join('')+'<div class="inline-actions" style="margin-top:18px"><button class="primary-btn" style="flex:1" data-action="add-recipe-to-plan" data-id="'+r.id+'">Add to meal plan</button><button class="secondary-btn" data-action="favorite" data-id="'+r.id+'">'+(state.favorites.includes(r.id)?'♥ Saved':'♡ Save')+'</button></div>');
}
function closeModal(){
 modalRoot.innerHTML='';
 if(returnFocus&&typeof returnFocus.focus==='function')returnFocus.focus({preventScroll:true});
 returnFocus=null;
}
function submitMeal(form){const d=new FormData(form),date=d.get('date'),type=d.get('type');state.plan[date+'|'+type]=d.get('recipe');activeDate=date;save();closeModal();render();showToast('Added to your meal plan.');}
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
 const payload={...state,version:VERSION,exportedAt:new Date().toISOString()};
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
   const next=normalizeState(JSON.parse(reader.result));
   if(!window.confirm('Restore this backup? It will replace the meal plan, pantry and preferences currently saved on this iPhone.'))return;
   state=next;loadWarning='';save();activeDate=state.weekStart;render();showToast(storageState==='ready'?'Backup restored.':'Backup loaded, but this device could not save it.');
  }catch(error){showToast('That backup is invalid or incomplete. Your current data has not been changed.');}
 };
 reader.onerror=()=>showToast('The backup file could not be opened.');
 reader.readAsText(file);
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
 else if(a==='remove-meal'){delete state.plan[b.dataset.date+'|'+b.dataset.type];save();render();showToast('Meal removed.');}
 else if(a==='filter-recipes'){recipeFilter=b.dataset.filter;render();}
 else if(a==='favorite'){const id=b.dataset.id;if(!id)return;state.favorites=state.favorites.includes(id)?state.favorites.filter(x=>x!==id):state.favorites.concat(id);save();if(modalRoot.innerHTML)openRecipe(id);else{const grid=document.getElementById('recipe-grid');if(grid)grid.innerHTML=renderRecipeGrid(filteredRecipes());}}
 else if(a==='set-store'){state.supermarket=b.dataset.store;save();render();showToast('Shopping store set to '+state.supermarket+'.');}
 else if(a==='add-pantry')openPantryModal();
 else if(a==='remove-pantry'){state.pantry=state.pantry.filter(p=>p.id!==b.dataset.id);save();render();showToast('Pantry item removed.');}
 else if(a==='add-shop-item')openShopItemModal();
 else if(a==='copy-list')copyShoppingList();
 else if(a==='clear-checked'){state.checked={};save();render();showToast('Checked items cleared.');}
 else if(a==='export-data')exportData();
 else if(a==='import-data')document.getElementById('import-file').click();
 else if(a==='add-recipe-to-plan'){const id=b.dataset.id;closeModal();openMealModal(activeDate,'Dinner',id);}
}
document.addEventListener('click',handleClick);
document.addEventListener('submit',e=>{if(e.target.id==='meal-form'){e.preventDefault();submitMeal(e.target);}if(e.target.id==='pantry-form'){e.preventDefault();submitPantry(e.target);}if(e.target.id==='shop-form'){e.preventDefault();submitShop(e.target);}if(e.target.id==='budget-plan-form'){e.preventDefault();submitBudgetPlan(e.target);}if(e.target.id==='swap-meal-form'){e.preventDefault();submitSwapMeal(e.target);}});
document.addEventListener('input',e=>{if(e.target.id==='recipe-search'){searchQuery=e.target.value;const grid=document.getElementById('recipe-grid');if(grid)grid.innerHTML=renderRecipeGrid(filteredRecipes());}});
document.addEventListener('change',e=>{
 if(e.target.dataset.checkKey){state.checked[e.target.dataset.checkKey]=e.target.checked;save();render();}
 if(e.target.id==='adults'||e.target.id==='children'){state.household[e.target.id]=Math.max(0,Math.min(20,Number(e.target.value)||0));save();render();showToast('Household updated.');}
 if(e.target.id==='budget-enabled'){state.budgetEnabled=e.target.checked;save();render();}
 if(e.target.id==='budget-value'){state.budget=e.target.value;save();}
 if(e.target.id==='default-store'){state.supermarket=e.target.value;save();showToast('Shopping preference saved.');}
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