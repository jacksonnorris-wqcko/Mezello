(()=>{'use strict';
const K='mezello-local-price-book-v1',R='mezello-woolworths-receipt-prices-v1',COLES_CATALOGUE_IMPORTS='mezello-coles-catalogue-imports-v1';
try{localStorage.removeItem('mezello-apish-key-v1');localStorage.removeItem('mezello-price-cache-v1');}catch(e){}
const D={
'chicken breast':['kg',13.5,['chicken','breast']],'beef mince':['kg',15.5,['beef','mince']],'pork mince':['kg',14.5,['pork','mince']],'salmon':['kg',29,['salmon']],'fish':['kg',22,['fish']],'eggs':['each',.65,['egg']],'milk':['L',2.2,['milk']],'cheese':['kg',13,['cheese','cheddar','mozzarella']],'parmesan':['kg',24,['parmesan']],'butter':['kg',12,['butter']],'yoghurt':['kg',6.5,['yoghurt','yogurt']],'cream':['L',7,['cream']],'pasta':['kg',3.2,['pasta','spaghetti','penne']],'rice':['kg',3.5,['rice']],'bread':['each',3.5,['bread','loaf']],'flour':['kg',2.2,['flour']],'oats':['kg',3.8,['oats']],'potato':['kg',3.5,['potato']],'carrot':['kg',2.5,['carrot']],'onion':['kg',3.5,['onion']],'tomato':['kg',6,['tomato']],'capsicum':['kg',9,['capsicum']],'broccoli':['kg',5,['broccoli']],'spinach':['kg',15,['spinach']],'lettuce':['each',3.5,['lettuce']],'mushroom':['kg',12,['mushroom']],'zucchini':['kg',6,['zucchini']],'cucumber':['each',2,['cucumber']],'avocado':['each',2.5,['avocado']],'banana':['kg',4,['banana']],'apple':['kg',5,['apple']],'lemon':['each',.9,['lemon']],'garlic':['each',.6,['garlic']],'ginger':['kg',18,['ginger']],'olive oil':['L',12,['olive oil']],'coconut milk':['L',4.5,['coconut milk']],'beans':['kg',5,['beans','bean']],'chickpeas':['kg',5,['chickpea']],'lentils':['kg',5,['lentil']],'sugar':['kg',2.5,['sugar']],'honey':['kg',10,['honey']],'soy sauce':['L',5,['soy sauce']],'stock':['L',2.5,['stock','broth']],'herbs':['each',2.5,['parsley','basil','coriander','herb']],'spices':['each',2,['paprika','cumin','curry','oregano','chilli']],'tortillas':['each',.45,['tortilla','wrap']],'bacon':['kg',18,['bacon']],'sausages':['kg',12,['sausage']],'prawns':['kg',24,['prawn']],'peas':['kg',4.5,['peas']],'corn':['kg',4.5,['corn']],'berries':['kg',18,['berry','strawberry','blueberry']],'orange':['kg',4,['orange']],'mango':['each',2.5,['mango']]
};
let activeRetailer='Woolworths';
const norm=x=>String(x||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const read=()=>{try{return JSON.parse(localStorage.getItem(K)||'{}')||{};}catch(e){return {};}};
const readReceipts=()=>{try{const a=JSON.parse(localStorage.getItem(R)||'[]');return Array.isArray(a)?a.filter(x=>x&&typeof x==='object'):[];}catch(e){return [];}};
const writeReceipts=a=>localStorage.setItem(R,JSON.stringify(a.slice(-1000)));
function unitMeta(raw){
 let u=norm(raw).replace(/\s+/g,'');
 const plurals={grams:'g',gram:'g',kilograms:'kg',kilogram:'kg',millilitres:'ml',millilitre:'ml',milliliters:'ml',milliliter:'ml',litres:'l',litre:'l',liters:'l',liter:'l',teaspoons:'tsp',teaspoon:'tsp',tablespoons:'tbsp',tablespoon:'tbsp',cups:'cup',slices:'slice',cans:'can',pieces:'piece',bunches:'bunch',heads:'head',sprigs:'sprig',cloves:'clove',fillets:'fillet',rolls:'roll',wraps:'wrap',loaves:'loaf',packs:'pack',jars:'jar',bottles:'bottle',boxes:'box',portions:'portion',pinches:'pinch'};
 u=plurals[u]||u;
 if(u==='g')return {group:'mass',unit:'kg',factor:.001,label:'kg'};
 if(u==='kg')return {group:'mass',unit:'kg',factor:1,label:'kg'};
 if(u==='ml')return {group:'volume',unit:'L',factor:.001,label:'L'};
 if(u==='l')return {group:'volume',unit:'L',factor:1,label:'L'};
 if(u==='tsp')return {group:'volume',unit:'L',factor:.005,label:'L'};
 if(u==='tbsp')return {group:'volume',unit:'L',factor:.015,label:'L'};
 if(u==='cup')return {group:'volume',unit:'L',factor:.25,label:'L'};
 const count=['each','can','slice','piece','bunch','head','sprig','clove','fillet','roll','wrap','loaf','pack','jar','bottle','box','portion','pinch','whole','serve'];
 if(count.includes(u))return {group:'count',unit:u,factor:1,label:u};
 return null;
}
function ingredientIndex(){
 const map=new Map(),units=new Map();
 (window.MEZELLO_RECIPES||[]).forEach(r=>(r.ingredients||[]).forEach(row=>{
  const name=String(row[0]||'').trim(),key=norm(name),meta=unitMeta(row[2]);
  if(name&&!map.has(key))map.set(key,name);
  if(meta){if(!units.has(key))units.set(key,[]);if(!units.get(key).some(x=>x.group===meta.group&&x.unit===meta.unit))units.get(key).push(meta);}
 }));
 return {map,units};
}
function localDateKey(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function priceRecordFor(item){
 const ix=ingredientIndex(),key=norm(item.name),m=unitMeta(item.unit);
 if(!m||!['Coles','Woolworths'].includes(activeRetailer))return null;
 const today=localDateKey();
 const matches=readReceipts().filter(x=>(x.retailer||'Woolworths')===activeRetailer&&x.ingredientKey===key&&x.baseGroup===m.group&&x.baseUnit===m.unit&&String(x.effectiveFrom||x.purchaseDate||'0000-00-00')<=today);
 if(!matches.length)return null;
 matches.sort((a,b)=>(String(b.purchaseDate||'').localeCompare(String(a.purchaseDate||'')))||(String(b.createdAt||'').localeCompare(String(a.createdAt||''))));
 return matches[0];
}
function estimateGuideItem(i){
 const n=norm(i.name);let id=null,best=-1;
 for(const [k,v] of Object.entries(D)){const hits=v[2].filter(t=>n.includes(t)).length;const score=hits*100+k.length;if(hits&&score>best){best=score;id=k;}}
 if(!id)return {status:'unmatched',name:i.name};
 const meta=unitMeta(i.unit);if(!meta)return {status:'unmatched',name:i.name};
 const base=D[id][0]==='kg'?'mass':D[id][0]==='L'?'volume':'count';
 if(meta.group!==base)return {status:'unmatched',name:i.name};
 if(meta.group==='count'&&meta.unit!=='each')return {status:'unmatched',name:i.name};
 const custom=read()[id],price=custom===undefined?D[id][1]:Number(custom),qty=Number(i.remaining??i.qty);
 if(!Number.isFinite(qty)||qty<0)return {status:'unmatched',name:i.name};
 const lineTotal=Math.round(qty*meta.factor*price*100)/100;
 return {status:'matched',name:i.name,productName:id,productSize:meta.group==='mass'?'$/kg':meta.group==='volume'?'$/L':'$/each',packs:1,price,lineTotal,url:'',priceSource:'guide',priceSourceLabel:'Guide estimate'};
}
function estimateItem(i){
 const qty=Number(i.remaining??i.qty),meta=unitMeta(i.unit);
 if(!Number.isFinite(qty)||qty<0)return {status:'unmatched',name:i.name};
 const record=['Coles','Woolworths'].includes(activeRetailer)?priceRecordFor(i):null;
 if(record&&meta){
  const days=Math.max(0,Math.floor((Date.now()-new Date((record.purchaseDate||record.createdAt).slice(0,10)+'T12:00:00').getTime())/86400000));
  const today=localDateKey(),promoExpired=!!(record.promoEndDate&&today>record.promoEndDate),stale=days>60||promoExpired,packMeta=unitMeta(record.packUnit),requiredBase=qty*meta.factor,receiptPackBase=Number(record.packQty)*(packMeta?packMeta.factor:1);
  const sellingMode=record.sellingMode==='weight'?'weight':'pack';
  const packsRequired=sellingMode==='weight'?1:Math.max(1,Math.ceil((requiredBase-1e-9)/receiptPackBase));
  const lineTotal=Math.round((sellingMode==='weight'?requiredBase*Number(record.rate):packsRequired*Number(record.packPrice))*100)/100;
  return {status:'matched',name:i.name,productName:record.productName,productSize:'per '+record.rateUnit,price:Number(record.rate),lineTotal,url:'',priceSource:activeRetailer.toLowerCase(),priceSourceLabel:record.sourceLabel||activeRetailer+' recorded price',retailer:activeRetailer,purchaseDate:record.purchaseDate,daysOld:days,stale,promoExpired,promoEndDate:record.promoEndDate||null,effectiveFrom:record.effectiveFrom||null,sourceType:record.sourceType||'manual',catalogueTitle:record.catalogueTitle||null,catalogueUrl:record.catalogueUrl||null,cataloguePage:record.cataloguePage||null,region:record.region||null,storeScopeNote:record.storeScopeNote||null,offerType:record.offerType||null,packLabel:record.packQty+' '+record.packUnit,sellingMode,packsRequired,packPrice:Number(record.packPrice),recordId:record.id};
 }
 return estimateGuideItem(i);
}
function estimate(items){
 const lines=(items||[]).map(i=>({...estimateItem(i),requiredName:i.name,required:i.remaining??i.qty,unit:i.unit,category:i.category}));
 const storePrices=lines.filter(x=>x.status==='matched'&&x.priceSource===activeRetailer.toLowerCase()),guide=lines.filter(x=>x.status==='matched'&&x.priceSource==='guide'),unpriced=lines.filter(x=>x.status!=='matched');
 const sum=a=>Math.round(a.reduce((n,x)=>n+x.lineTotal,0)*100)/100;
 const storeTotal=sum(storePrices),guideTotal=sum(guide),staleStoreCount=storePrices.filter(x=>x.stale).length,storeComplete=!!lines.length&&storePrices.length===lines.length&&staleStoreCount===0;
 return {retailerName:activeRetailer,total:Math.round((storeTotal+guideTotal)*100)/100,storeTotal,guideTotal,matchedCount:storePrices.length+guide.length,storeCount:storePrices.length,guideCount:guide.length,unpricedCount:unpriced.length,staleStoreCount,storeComplete,storePricesCount:storePrices.length,wooliesTotal:storeTotal,wooliesCount:storePrices.length,staleWoolworthsCount:staleStoreCount,woolworthsComplete:storeComplete,guideCount:guide.length,lineCount:lines.length,complete:!!lines.length&&!unpriced.length,lines};
}
function listPriceItems(){return Object.entries(D).map(([id,v])=>({id,name:id.replace(/\b\w/g,c=>c.toUpperCase()),unitLabel:v[0]==='kg'?'$/kg':v[0]==='L'?'$/L':'$/each',price:read()[id]??null}));}
function savePriceBook(values){const x=read();Object.entries(values).forEach(([id,v])=>{if(!D[id])return;if(v==='')delete x[id];else{const n=Number(v);if(Number.isFinite(n)&&n>=0&&n<=10000)x[id]=n;}});localStorage.setItem(K,JSON.stringify(x));}
function listReceiptIngredients(){const ix=ingredientIndex();return [...ix.map.values()].sort((a,b)=>a.localeCompare(b));}
const allowedUnits=['g','kg','ml','L','each','can','slice','piece','bunch','head','sprig','clove','fillet','roll','wrap','loaf','pack','jar','bottle','box','portion','pinch','tsp','tbsp','cup','whole','serve'];
function parseReceiptRows(text,purchaseDate,retailer='Woolworths'){
 const ix=ingredientIndex(),lines=String(text||'').split(/\r?\n/).map((line,index)=>({line:line.trim(),number:index+1})).filter(x=>x.line),rows=[],errors=[];
 if(!lines.length)return {rows,errors:['Paste at least one receipt line.']};
 lines.forEach(({line,number})=>{
  const parts=line.split('|').map(x=>x.trim());
  if(parts.length!==5&&parts.length!==6){errors.push('Line '+number+': use Product | Ingredient | Pack qty | Unit | Pack price | pack/weight.');return;}
  const [productName,ingredientText,qtyText,unitText,priceText,modeText='pack']=parts,ingredientKey=norm(ingredientText),ingredientName=ix.map.get(ingredientKey),qty=Number(qtyText),price=Number(priceText.replace(/[$,\s]/g,'')),sellingMode=norm(modeText)||'pack';
  const meta=unitMeta(unitText);
  if(!productName){errors.push('Line '+number+': product name is missing.');return;}
  if(!ingredientName){errors.push('Line '+number+': “'+ingredientText+'” is not an ingredient name in Mezello.');return;}
  if(!Number.isFinite(qty)||qty<=0){errors.push('Line '+number+': pack quantity must be greater than zero.');return;}
  if(!meta){errors.push('Line '+number+': unsupported unit “'+unitText+'”. Use g, kg, ml, L, each, can, slice, etc.');return;}
  const supported=(ix.units.get(ingredientKey)||[]).some(x=>x.group===meta.group&&x.unit===meta.unit);
  if(!supported){errors.push('Line '+number+': '+unitText+' does not match the recipe units for '+ingredientName+'.');return;}
  if(!Number.isFinite(price)||price<=0||price>10000){errors.push('Line '+number+': pack price must be greater than $0 and less than $10,000.');return;}
  if(!['pack','weight'].includes(sellingMode)){errors.push('Line '+number+': choose pack or weight as the final field.');return;}
  if(sellingMode==='weight'&&!['mass','volume'].includes(meta.group)){errors.push('Line '+number+': weight mode is only for products sold by weight or volume.');return;}
  const amount=qty*meta.factor,rate=price/amount;
  rows.push({id:retailer.toLowerCase()+'-'+Date.now().toString(36)+'-'+number.toString(36)+'-'+Math.random().toString(36).slice(2,7),ingredientName,ingredientKey,productName,packQty:qty,packUnit:unitText,packPrice:price,baseGroup:meta.group,baseUnit:meta.unit,rate,rateUnit:meta.group==='mass'?'kg':meta.group==='volume'?'L':meta.unit,sellingMode,purchaseDate,createdAt:new Date(Date.now()+number).toISOString(),retailer});
 });
 return {rows,errors};
}
function importRetailerReceipt(text,purchaseDate,retailer){
 retailer=retailer==='Coles'?'Coles':'Woolworths';
 const parsed=parseReceiptRows(text,purchaseDate,retailer);
 if(parsed.errors.length)return {saved:0,errors:parsed.errors};
 const old=readReceipts(),next=old.concat(parsed.rows).slice(-1000);writeReceipts(next);
 return {saved:parsed.rows.length,errors:[],entries:parsed.rows};
}
function listRetailerPrices(retailer){
 retailer=retailer==='Coles'?'Coles':'Woolworths';
 return readReceipts().filter(x=>(x.retailer||'Woolworths')===retailer).slice().sort((a,b)=>(String(b.purchaseDate||'').localeCompare(String(a.purchaseDate||'')))||(String(b.createdAt||'').localeCompare(String(a.createdAt||''))));
}
function deleteRetailerPrice(id,retailer){
 retailer=retailer==='Coles'?'Coles':'Woolworths';
 writeReceipts(readReceipts().filter(x=>!((x.retailer||'Woolworths')===retailer&&x.id===id)));
}
function exportRetailerPriceBook(retailer){
 return listRetailerPrices(retailer);
}
function importRetailerPriceBook(value,retailer){
 retailer=retailer==='Coles'?'Coles':'Woolworths';
 if(!Array.isArray(value))return;
 const clean=value.filter(x=>{
  if(!x||typeof x!=='object'||!x.ingredientKey||!x.productName||!Number.isFinite(Number(x.packQty))||Number(x.packQty)<=0||!Number.isFinite(Number(x.rate))||Number(x.rate)<=0)return false;
  const meta=unitMeta(x.packUnit);return !!meta&&meta.group===x.baseGroup&&meta.unit===x.baseUnit;
 }).map(x=>({...x,retailer,purchaseDate:/^\d{4}-\d{2}-\d{2}$/.test(String(x.purchaseDate||''))?x.purchaseDate:new Date().toISOString().slice(0,10),createdAt:x.createdAt||new Date().toISOString()})).slice(-1000);
 const preserved=readReceipts().filter(x=>(x.retailer||'Woolworths')!==retailer);
 writeReceipts(preserved.concat(clean).slice(-1000));
}
function importWoolworthsReceipt(text,purchaseDate){return importRetailerReceipt(text,purchaseDate,'Woolworths');}
function listWoolworthsPrices(){return listRetailerPrices('Woolworths');}
function deleteWoolworthsPrice(id){deleteRetailerPrice(id,'Woolworths');}
function exportWoolworthsPriceBook(){return exportRetailerPriceBook('Woolworths');}
function importWoolworthsPriceBook(value){importRetailerPriceBook(value,'Woolworths');}
function importColesPrices(text,purchaseDate){return importRetailerReceipt(text,purchaseDate,'Coles');}
function listColesPrices(){return listRetailerPrices('Coles');}
function deleteColesPrice(id){deleteRetailerPrice(id,'Coles');}
function exportColesPriceBook(){return exportRetailerPriceBook('Coles');}
function importColesPriceBook(value){importRetailerPriceBook(value,'Coles');}
function readImportedColesCatalogues(){try{const value=JSON.parse(localStorage.getItem(COLES_CATALOGUE_IMPORTS)||'[]');return Array.isArray(value)?value:[];}catch(error){return [];}}
function importColesCatalogue(catalogue){
 if(!catalogue||!catalogue.id||!Array.isArray(catalogue.products))return {saved:0,errors:['Catalogue data is missing or invalid.']};
 const imported=readImportedColesCatalogues(),existing=readReceipts(),existingIds=new Set(existing.map(x=>x.id)),rows=[],newMarkers=[],errors=[];
 catalogue.products.forEach((product,index)=>{
  const recordId='coles-catalogue-'+catalogue.id+'-'+index;
  if(existingIds.has(recordId)){if(!imported.includes(recordId))newMarkers.push(recordId);return;}
  if(imported.includes(recordId))return;
  const ix=ingredientIndex(),ingredientKey=norm(product.ingredientName),ingredientName=ix.map.get(ingredientKey),qty=Number(product.packQty),price=Number(product.packPrice),meta=unitMeta(product.packUnit);
  if(!ingredientName||!meta||!Number.isFinite(qty)||qty<=0||!Number.isFinite(price)||price<=0){errors.push('Skipped invalid catalogue line '+(index+1));return;}
  const supported=(ix.units.get(ingredientKey)||[]).some(x=>x.group===meta.group&&x.unit===meta.unit);
  if(!supported){errors.push('Skipped unmatched ingredient '+product.ingredientName);return;}
  const now=new Date().toISOString(),amount=qty*meta.factor;
  rows.push({id:recordId,ingredientName,ingredientKey,productName:product.productName,packQty:qty,packUnit:product.packUnit,packPrice:price,baseGroup:meta.group,baseUnit:meta.unit,rate:price/amount,rateUnit:meta.group==='mass'?'kg':meta.group==='volume'?'L':meta.unit,sellingMode:product.sellingMode==='weight'?'weight':'pack',purchaseDate:catalogue.startDate,createdAt:now,retailer:'Coles',sourceType:'catalogue',sourceLabel:'Coles NSW Metro catalogue',catalogueId:catalogue.id,catalogueTitle:catalogue.title,catalogueUrl:catalogue.sourceUrl,cataloguePage:product.page||null,catalogueRef:catalogue.sourceRef,region:catalogue.region,storeLabel:catalogue.storeLabel,storeScopeNote:catalogue.storeScopeNote,effectiveFrom:catalogue.startDate,promoEndDate:product.promoEndDate||null,offerType:product.offerType||'catalogue',offerNote:product.note||''});
  newMarkers.push(recordId);
 });
 if(rows.length)writeReceipts(existing.concat(rows).slice(-1000));
 const markers=[...new Set(imported.concat(newMarkers))].slice(-1000);
 try{localStorage.setItem(COLES_CATALOGUE_IMPORTS,JSON.stringify(markers));}catch(error){}
 return {saved:rows.length,errors};
}
function colesCatalogueStatus(){
 const c=window.MEZELLO_COLES_CATALOGUE;if(!c)return null;
 const entries=listRetailerPrices('Coles').filter(x=>x.catalogueId===c.id),today=localDateKey();
 return {id:c.id,title:c.title,region:c.region,startDate:c.startDate,endDate:c.endDate,sourceUrl:c.sourceUrl,sourceRef:c.sourceRef,storeLabel:c.storeLabel,storeScopeNote:c.storeScopeNote,productCount:c.products.length,importedCount:entries.length,startsInFuture:today<c.startDate,ended:today>c.endDate};
}
if(window.MEZELLO_COLES_CATALOGUE)importColesCatalogue(window.MEZELLO_COLES_CATALOGUE);
function better(a,b){return a&&b&&a.unpricedCount<=b.unpricedCount&&(a.unpricedCount<b.unpricedCount?a.total<=b.total+.005:a.total<b.total-.005);}
function optimisePlan(plan,slots,candidates,locked,evaluate,passes=2){const next={...plan},lock=new Set(locked||[]),before=evaluate(next);let cur=before;for(let p=0;p<passes;p++){let changed=false;for(const slot of slots){if(!slot||lock.has(slot.key)||!next[slot.key])continue;let best=next[slot.key],score=cur;for(const c of candidates[slot.type]||[]){if(c.id===best||Object.entries(next).some(([k,id])=>k!==slot.key&&k.endsWith('|'+slot.type)&&id===c.id))continue;const test=evaluate({...next,[slot.key]:c.id});if(better(test,score)){best=c.id;score=test;}}if(best!==next[slot.key]){next[slot.key]=best;cur=score;changed=true;}}if(!changed)break;}const changes=slots.filter(x=>x&&plan[x.key]!==next[x.key]).map(x=>({key:x.key,type:x.type,from:plan[x.key],to:next[x.key]}));const after=evaluate(next);return {plan:next,before,after,changes,complete:after.complete};}
window.MEZELLO_PRICING={estimate,estimateItem,setRetailer:name=>{const n=String(name||'').trim().toLowerCase();activeRetailer=n==='coles'?'Coles':n==='woolworths'?'Woolworths':'Guide estimates';},optimisePlan,listPriceItems,savePriceBook,exportPriceBook:()=>read(),importPriceBook:value=>{if(!value||typeof value!=='object'||Array.isArray(value))return;const clean={};Object.entries(value).forEach(([id,v])=>{const n=Number(v);if(D[id]&&Number.isFinite(n)&&n>=0&&n<=10000)clean[id]=n;});localStorage.setItem(K,JSON.stringify(clean));},listReceiptIngredients,listRetailerPrices,importRetailerReceipt,deleteRetailerPrice,exportRetailerPriceBook,importRetailerPriceBook,listWoolworthsPrices,importWoolworthsReceipt,deleteWoolworthsPrice,exportWoolworthsPriceBook,importWoolworthsPriceBook,listColesPrices,importColesPrices,deleteColesPrice,exportColesPriceBook,importColesPriceBook,importColesCatalogue,colesCatalogueStatus,hasKey:()=>true,status:()=>({connected:true}),clearPriceCache:()=>{}};
})();