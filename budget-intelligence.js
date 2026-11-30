(()=>{'use strict';
const K='mezello-local-price-book-v1';
try{localStorage.removeItem('mezello-apish-key-v1');localStorage.removeItem('mezello-price-cache-v1');}catch(e){}
const D={
'chicken breast':['kg',13.5,['chicken','breast']],'beef mince':['kg',15.5,['beef','mince']],'pork mince':['kg',14.5,['pork','mince']],'salmon':['kg',29,['salmon']],'fish':['kg',22,['fish']],'eggs':['each',.65,['egg']],'milk':['L',2.2,['milk']],'cheese':['kg',13,['cheese','cheddar','mozzarella']],'parmesan':['kg',24,['parmesan']],'butter':['kg',12,['butter']],'yoghurt':['kg',6.5,['yoghurt','yogurt']],'cream':['L',7,['cream']],'pasta':['kg',3.2,['pasta','spaghetti','penne']],'rice':['kg',3.5,['rice']],'bread':['each',3.5,['bread','loaf']],'flour':['kg',2.2,['flour']],'oats':['kg',3.8,['oats']],'potato':['kg',3.5,['potato']],'carrot':['kg',2.5,['carrot']],'onion':['kg',3.5,['onion']],'tomato':['kg',6,['tomato']],'capsicum':['kg',9,['capsicum']],'broccoli':['kg',5,['broccoli']],'spinach':['kg',15,['spinach']],'lettuce':['each',3.5,['lettuce']],'mushroom':['kg',12,['mushroom']],'zucchini':['kg',6,['zucchini']],'cucumber':['each',2,['cucumber']],'avocado':['each',2.5,['avocado']],'banana':['kg',4,['banana']],'apple':['kg',5,['apple']],'lemon':['each',.9,['lemon']],'garlic':['each',.6,['garlic']],'ginger':['kg',18,['ginger']],'olive oil':['L',12,['olive oil']],'coconut milk':['L',4.5,['coconut milk']],'beans':['kg',5,['beans','bean']],'chickpeas':['kg',5,['chickpea']],'lentils':['kg',5,['lentil']],'sugar':['kg',2.5,['sugar']],'honey':['kg',10,['honey']],'soy sauce':['L',5,['soy sauce']],'stock':['L',2.5,['stock','broth']],'herbs':['each',2.5,['parsley','basil','coriander','herb']],'spices':['each',2,['paprika','cumin','curry','oregano','chilli']],'tortillas':['each',.45,['tortilla','wrap']],'bacon':['kg',18,['bacon']],'sausages':['kg',12,['sausage']],'prawns':['kg',24,['prawn']],'peas':['kg',4.5,['peas']],'corn':['kg',4.5,['corn']],'berries':['kg',18,['berry','strawberry','blueberry']],'orange':['kg',4,['orange']],'mango':['each',2.5,['mango']]
};
const read=()=>{try{return JSON.parse(localStorage.getItem(K)||'{}')||{};}catch(e){return {};}};const norm=x=>String(x||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function estimateItem(i){
 const n=norm(i.name);let id=null,best=-1;
 for(const [k,v] of Object.entries(D)){const hits=v[2].filter(t=>n.includes(t)).length;const score=hits*100+k.length;if(hits&&score>best){best=score;id=k;}}
 if(!id)return {status:'unmatched',name:i.name};
 const u=String(i.unit||'').toLowerCase();let group='each',factor=1;
 if(['g','gram','grams'].includes(u)){group='kg';factor=.001;}
 else if(['kg','kilogram','kilograms'].includes(u)){group='kg';}
 else if(['ml','millilitre','millilitres','milliliter','milliliters'].includes(u)){group='L';factor=.001;}
 else if(['l','litre','litres','liter','liters'].includes(u)){group='L';}
 else if(['tsp','teaspoon','teaspoons'].includes(u)){group='L';factor=.005;}
 else if(['tbsp','tablespoon','tablespoons'].includes(u)){group='L';factor=.015;}
 else if(['cup','cups'].includes(u)){group='L';factor=.25;}
 if(group!==D[id][0])return {status:'unmatched',name:i.name};
 const custom=read()[id],price=custom===undefined?D[id][1]:Number(custom),qty=Number(i.remaining??i.qty);
 if(!Number.isFinite(qty)||qty<0)return {status:'unmatched',name:i.name};
 return {status:'matched',name:i.name,productName:id,productSize:group==='kg'?'$/kg':group==='L'?'$/L':'$/each',packs:1,price,lineTotal:Math.round(qty*factor*price*100)/100,url:''};
}
function estimate(items){const lines=(items||[]).map(i=>({...estimateItem(i),requiredName:i.name,required:i.remaining??i.qty,unit:i.unit,category:i.category})),m=lines.filter(x=>x.status==='matched'),u=lines.filter(x=>x.status!=='matched');return {retailerName:'Local price book',total:Math.round(m.reduce((a,x)=>a+x.lineTotal,0)*100)/100,matchedCount:m.length,unpricedCount:u.length,lineCount:lines.length,complete:!!lines.length&&!u.length,lines};}
function listPriceItems(){return Object.entries(D).map(([id,v])=>({id,name:id.replace(/\b\w/g,c=>c.toUpperCase()),unitLabel:v[0]==='kg'?'$/kg':v[0]==='L'?'$/L':'$/each',price:read()[id]??null}));}
function savePriceBook(values){const x=read();Object.entries(values).forEach(([id,v])=>{if(!D[id])return;if(v==='')delete x[id];else{const n=Number(v);if(Number.isFinite(n)&&n>=0&&n<=10000)x[id]=n;}});localStorage.setItem(K,JSON.stringify(x));}
function better(a,b){return a&&b&&a.unpricedCount<=b.unpricedCount&&(a.unpricedCount<b.unpricedCount?a.total<=b.total+.005:a.total<b.total-.005);}
function optimisePlan(plan,slots,candidates,locked,evaluate,passes=2){const next={...plan},lock=new Set(locked||[]),before=evaluate(next);let cur=before;for(let p=0;p<passes;p++){let changed=false;for(const slot of slots){if(!slot||lock.has(slot.key)||!next[slot.key])continue;let best=next[slot.key],score=cur;for(const c of candidates[slot.type]||[]){if(c.id===best||Object.entries(next).some(([k,id])=>k!==slot.key&&k.endsWith('|'+slot.type)&&id===c.id))continue;const test=evaluate({...next,[slot.key]:c.id});if(better(test,score)){best=c.id;score=test;}}if(best!==next[slot.key]){next[slot.key]=best;cur=score;changed=true;}}if(!changed)break;}const changes=slots.filter(x=>x&&plan[x.key]!==next[x.key]).map(x=>({key:x.key,type:x.type,from:plan[x.key],to:next[x.key]}));const after=evaluate(next);return {plan:next,before,after,changes,complete:after.complete};}
window.MEZELLO_PRICING={estimate,estimateItem,optimisePlan,listPriceItems,savePriceBook,exportPriceBook:()=>read(),importPriceBook:value=>{if(!value||typeof value!=='object'||Array.isArray(value))return;const clean={};Object.entries(value).forEach(([id,v])=>{const n=Number(v);if(D[id]&&Number.isFinite(n)&&n>=0&&n<=10000)clean[id]=n;});localStorage.setItem(K,JSON.stringify(clean));},hasKey:()=>true,status:()=>({connected:true}),clearPriceCache:()=>{}};
})();