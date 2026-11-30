(() => {
'use strict';
const KEY_STORAGE='mezello-apish-key-v1';
const CACHE_STORAGE='mezello-price-cache-v1';
const CACHE_TTL=24*60*60*1000;
const RETAILERS=['coles','woolworths'];
const LABELS={coles:'Coles',woolworths:'Woolworths'};
function getKey(){try{return localStorage.getItem(KEY_STORAGE)||'';}catch(error){return '';}}
function setKey(value){const key=String(value||'').trim();if(key.length<8||key.length>300)throw new Error('Enter a valid API key.');try{localStorage.setItem(KEY_STORAGE,key);}catch(error){throw new Error('This device could not save the key.');}return true;}
function clearKey(){try{localStorage.removeItem(KEY_STORAGE);}catch(error){}}
function hasKey(){return !!getKey();}
function getPostcode(value){const p=String(value||'').trim();return /^\d{4}$/.test(p)?p:'';}
function normalizeQuery(value){return String(value||'').toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu,' ').replace(/\s+/g,' ').trim();}
function cacheId(retailer,query,postcode){return retailer+'|'+getPostcode(postcode)+'|'+normalizeQuery(query);}
function readCache(){try{const raw=localStorage.getItem(CACHE_STORAGE),value=raw?JSON.parse(raw):{};return value&&typeof value==='object'&&!Array.isArray(value)?value:{};}catch(error){return {};}}
function writeCache(cache){const keys=Object.keys(cache);if(keys.length>260)keys.sort((a,b)=>(cache[b].fetchedAt||'').localeCompare(cache[a].fetchedAt||'')).slice(260).forEach(k=>delete cache[k]);try{localStorage.setItem(CACHE_STORAGE,JSON.stringify(cache));}catch(error){try{localStorage.setItem(CACHE_STORAGE,JSON.stringify(Object.fromEntries(Object.entries(cache).slice(-80))));}catch(ignore){}}}
function normalizeProduct(raw,retailer,fetchedAt,location,providerCached){
 const price=Number(raw.price??raw.sale_price??raw.displayed_price);if(!Number.isFinite(price)||price<=0)return null;
 const wasRaw=raw.was_price??raw.wasPrice??raw.regular_price;
 return {retailer,retailerName:LABELS[retailer],id:String(raw.id??raw.stockcode??raw.sku??raw.product_id??''),name:String(raw.name??raw.title??raw.description??'').trim(),brand:String(raw.brand??'').trim(),description:String(raw.description??raw.name??'').trim(),size:String(raw.size??raw.packageSize??raw.package_size??'').trim(),price,wasPrice:wasRaw==null?null:(Number.isFinite(Number(wasRaw))?Number(wasRaw):null),unitPrice:raw.unit_price==null&&raw.cupPrice==null?null:(Number.isFinite(Number(raw.unit_price??raw.cupPrice))?Number(raw.unit_price??raw.cupPrice):null),unitMeasure:String(raw.unit_measure??raw.unitPriceSize??raw.cupMeasure??raw.unit_price_per??raw.unit_price_text??raw.cupString??'').trim(),url:String(raw.url??raw.productUrl??raw.product_url??'').trim(),available:raw.available!==false&&raw.isAvailable!==false&&raw.isInStock!==false&&raw.in_stock!==false,sponsored:!!(raw.sponsored??raw.featured),special:!!(raw.online_special??raw.isOnSpecial??raw.special_type??raw.is_special),offer:String(raw.offer??raw.multibuy??raw.promotion_text??'').trim(),fetchedAt,location:String(location||''),providerCached:!!providerCached};
}
function endpoint(retailer){if(!RETAILERS.includes(retailer))throw new Error('Only Coles and Woolworths are supported.');return 'https://api.api.sh/'+retailer+'/v1/search';}
async function searchOne(retailer,query,postcode,force){
 const key=getKey();if(!key)throw new Error('Add your API.SH key in Settings first.');
 const url=new URL(endpoint(retailer));url.searchParams.set('q',query);const zip=getPostcode(postcode);if(zip)url.searchParams.set('postcode',zip);if(force)url.searchParams.set('fresh','1');
 let response;try{response=await fetch(url.toString(),{method:'GET',headers:{'x-api-key':key,'Accept':'application/json'},cache:'no-store'});}catch(error){throw new Error('Could not reach the pricing service. Check your connection. If the browser blocks this request, a secure server connection will be needed.');}
 let body={};try{body=await response.json();}catch(error){}
 if(!response.ok||body.success===false){const status=response.status;if(status===401||status===403)throw new Error('API key rejected. Check the key in Settings.');if(status===402)throw new Error('API.SH credits are exhausted or the key has reached its spending limit.');if(status===429)throw new Error('The pricing provider has temporarily limited this request. Try again later.');throw new Error(String(body.error||('Pricing request failed ('+status+').')));}
 const fetchedAt=body.fetched_at&&Number.isFinite(Date.parse(body.fetched_at))?new Date(body.fetched_at).toISOString():new Date().toISOString();
 const location=typeof body.location==='string'?body.location:(body.location&&typeof body.location==='object'?(body.location.name||body.location.label||''):'');
 const products=(Array.isArray(body.products)?body.products:Array.isArray(body.items)?body.items:[]).map(raw=>normalizeProduct(raw,retailer,fetchedAt,location,body.cached)).filter(Boolean).slice(0,48);
 const entry={retailer,query:normalizeQuery(query),postcode:zip,fetchedAt,location,providerCached:!!body.cached,creditsUsed:Number(body.credits_used)||1,products};
 const cache=readCache();cache[cacheId(retailer,query,postcode)]=entry;writeCache(cache);return entry;
}
function cachedEntry(retailer,query,postcode){const entry=readCache()[cacheId(retailer,query,postcode)];if(!entry||!Array.isArray(entry.products))return null;const age=Date.now()-Date.parse(entry.fetchedAt||'');return Number.isFinite(age)&&age>=0&&age<CACHE_TTL?entry:null;}
function uniqueQueries(items){return [...new Set((items||[]).map(item=>normalizeQuery(item.name)).filter(Boolean))];}
function estimateRefreshCalls(items,postcode,retailers=RETAILERS,force=false){let count=0;uniqueQueries(items).forEach(query=>retailers.forEach(retailer=>{if(force||!cachedEntry(retailer,query,postcode))count++;}));return count;}
async function refresh(items,postcode,retailers=RETAILERS,force=false,onProgress){
 const queries=uniqueQueries(items),targets=[];queries.forEach(query=>retailers.forEach(retailer=>{if(force||!cachedEntry(retailer,query,postcode))targets.push({query,retailer});}));
 let next=0,success=0,failed=0,totalCredits=0;const errors=[];const concurrency=Math.min(4,Math.max(1,targets.length));
 async function worker(){while(next<targets.length){const target=targets[next++];try{const entry=await searchOne(target.retailer,target.query,postcode,force);success++;totalCredits+=entry.creditsUsed;}catch(error){failed++;errors.push({retailer:target.retailer,query:target.query,message:error.message});}if(typeof onProgress==='function')onProgress({done:success+failed,total:targets.length,success,failed,query:target.query,retailer:target.retailer});}}
 await Promise.all(Array.from({length:concurrency},worker));return {requested:targets.length,success,failed,creditsUsed:totalCredits,errors,queries:queries.length};
}
const STOPWORDS=new Set(['and','or','the','of','for','with','fresh','baby','lean','large','small','chopped','diced','minced','fillets','fillet']);
function tokens(value){return normalizeQuery(value).split(/[\s-]+/).filter(t=>t&&!STOPWORDS.has(t));}
function matchScore(ingredient,product){const wanted=tokens(ingredient),hay=new Set(tokens([product.name,product.brand,product.description,product.size].join(' ')));if(!wanted.length)return 0;const hits=wanted.filter(token=>hay.has(token));const coverage=hits.length/wanted.length;const phrase=normalizeQuery(product.name).includes(normalizeQuery(ingredient))?0.18:0;return Math.min(1,coverage+phrase);}
function parseMeasure(text){
 const value=String(text||'').toLowerCase().replace(/,/g,'');
 const mult=value.match(/(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)\s*(kg|g|ml|l)\b/);
 if(mult){const quantity=Number(mult[1])*Number(mult[2]),unit=mult[3];if(unit==='kg')return {quantity:quantity*1000,dimension:'mass',unit:'g'};if(unit==='g')return {quantity,dimension:'mass',unit:'g'};if(unit==='l')return {quantity:quantity*1000,dimension:'volume',unit:'ml'};if(unit==='ml')return {quantity,dimension:'volume',unit:'ml'};}
 const match=value.match(/(\d+(?:\.\d+)?)\s*(kg|g|ml|l|litre|liter|litres|liters|each|ea|unit|units|pack|pk|count|ct)\b/);
 if(match){const quantity=Number(match[1]),unit=match[2];if(unit==='kg')return {quantity:quantity*1000,dimension:'mass',unit:'g'};if(unit==='g')return {quantity,dimension:'mass',unit:'g'};if(['l','litre','liter','litres','liters'].includes(unit))return {quantity:quantity*1000,dimension:'volume',unit:'ml'};if(unit==='ml')return {quantity,dimension:'volume',unit:'ml'};return {quantity,dimension:'count',unit:'each'};}
 if(/\b(each|ea|unit)\b/.test(value))return {quantity:1,dimension:'count',unit:'each'};
 return null;
}
function dimensionFor(unit){const u=String(unit||'').toLowerCase();if(['g','gram','grams','kg','kilogram','kilograms'].includes(u))return {dimension:'mass',factor:['kg','kilogram','kilograms'].includes(u)?1000:1};if(['ml','millilitre','millilitres','milliliter','milliliters','l','litre','litres','liter','liters'].includes(u))return {dimension:'volume',factor:['l','litre','litres','liter','liters'].includes(u)?1000:1};if(['each','ea','unit','units'].includes(u))return {dimension:'count',factor:1};return null;}
function productPack(product){
 const parsed=parseMeasure(product.size)||parseMeasure(product.name)||parseMeasure(product.description);if(parsed)return parsed;
 const unitMeasure=parseMeasure(product.unitMeasure);
 if(unitMeasure&&product.unitPrice&&product.price){const pack=product.price/product.unitPrice*unitMeasure.quantity;if(Number.isFinite(pack)&&pack>0)return {...unitMeasure,quantity:pack};}
 if(/\b(each|ea)\b/i.test(product.size||'')||!product.size&&product.available)return {quantity:1,dimension:'count',unit:'each'};
 return null;
}
function chooseProduct(item,retailer,postcode){
 const entry=cachedEntry(retailer,normalizeQuery(item.name),postcode);if(!entry)return null;
 const candidates=entry.products.filter(p=>p.available&&p.price>0&&p.url);
 const rated=candidates.map(product=>({product,score:matchScore(item.name,product),pack:productPack(product)})).filter(x=>x.score>=0.66);
 if(!rated.length)return null;
 const itemUnit=dimensionFor(item.unit),compatible=rated.filter(x=>x.pack&&itemUnit&&x.pack.dimension===itemUnit.dimension);
 if(!compatible.length)return null;
 compatible.sort((a,b)=>{if(b.score!==a.score)return b.score-a.score;return (a.product.price/a.pack.quantity)-(b.product.price/b.pack.quantity);});
 return {...compatible[0],entry};
}
function estimateItem(item,retailer,postcode){
 const match=chooseProduct(item,retailer,postcode);if(!match)return {status:'unmatched',name:item.name,reason:'No confident product and pack-size match'};
 const factor=dimensionFor(item.unit),needed=Number(item.remaining??item.qty),required=needed*factor.factor,packs=Math.max(1,Math.ceil((required-1e-8)/match.pack.quantity)),total=packs*match.product.price;
 return {status:'matched',name:item.name,retailer,productName:match.product.name,brand:match.product.brand,productSize:match.product.size||match.pack.quantity+' '+match.pack.unit,price:match.product.price,packs,lineTotal:Math.round(total*100)/100,url:match.product.url,confidence:match.score,unitPrice:match.product.unitPrice,unitMeasure:match.product.unitMeasure,special:match.product.special,wasPrice:match.product.wasPrice,fetchedAt:match.entry.fetchedAt,location:match.entry.location,providerCached:match.entry.providerCached};
}
function estimate(items,retailer,postcode){
 const lines=(items||[]).map(item=>({...estimateItem(item,retailer,postcode),requiredName:item.name,required:item.remaining??item.qty,unit:item.unit,category:item.category}));
 const matched=lines.filter(line=>line.status==='matched'),unpriced=lines.filter(line=>line.status!=='matched'),total=Math.round(matched.reduce((sum,line)=>sum+line.lineTotal,0)*100)/100,dates=matched.map(line=>line.fetchedAt).filter(Boolean).sort();
 return {retailer,retailerName:LABELS[retailer],total,matchedCount:matched.length,unpricedCount:unpriced.length,lineCount:lines.length,complete:lines.length>0&&unpriced.length===0,lines,latestFetchedAt:dates[dates.length-1]||'',postcode:getPostcode(postcode)};
}
function isBetterEstimate(candidate,current){
 if(!candidate||!current||candidate.unpricedCount>current.unpricedCount)return false;
 if(candidate.unpricedCount<current.unpricedCount)return candidate.total<=current.total+0.005;
 return candidate.total<current.total-0.005;
}
function optimisePlan(plan,slots,candidatesByType,lockedKeys,evaluate,maxPasses=2){
 const next={...plan},locked=new Set(lockedKeys||[]),baseline=evaluate(next);
 let current=baseline;
 for(let pass=0;pass<Math.max(1,Math.min(4,Number(maxPasses)||2));pass++){
  let changed=false;
  for(const slot of slots||[]){
   if(!slot||!slot.key||!slot.type||locked.has(slot.key))continue;
   const currentId=next[slot.key];
   if(!currentId)continue;
   let bestId=currentId,bestEstimate=current;
   for(const candidate of candidatesByType[slot.type]||[]){
    if(!candidate||!candidate.id||candidate.id===currentId)continue;
    const alreadyUsed=Object.entries(next).some(([key,id])=>key!==slot.key&&key.endsWith('|'+slot.type)&&id===candidate.id);
    if(alreadyUsed)continue;
    const trial={...next,[slot.key]:candidate.id};
    const trialEstimate=evaluate(trial);
    if(isBetterEstimate(trialEstimate,bestEstimate)){bestId=candidate.id;bestEstimate=trialEstimate;}
   }
   if(bestId!==currentId){next[slot.key]=bestId;current=bestEstimate;changed=true;}
  }
  if(!changed)break;
 }
 const changes=(slots||[]).filter(slot=>slot&&plan[slot.key]!==next[slot.key]).map(slot=>({key:slot.key,type:slot.type,from:plan[slot.key],to:next[slot.key]}));
 const after=evaluate(next);
 return {plan:next,before:baseline,after,changes,complete:after.complete};
}
function status(postcode){return {connected:hasKey(),postcode:getPostcode(postcode),cacheEntries:Object.keys(readCache()).length,retailers:LABELS,cacheTtlHours:24};}
async function testConnection(postcode){if(!hasKey())throw new Error('Save an API.SH key first.');return await Promise.all(RETAILERS.map(async retailer=>{const entry=await searchOne(retailer,'milk',postcode,false);if(!entry.products.length)throw new Error(LABELS[retailer]+' returned no products for the test search.');return {retailer,count:entry.products.length,fetchedAt:entry.fetchedAt,location:entry.location,creditsUsed:entry.creditsUsed};}));}
function clearPriceCache(){try{localStorage.removeItem(CACHE_STORAGE);}catch(error){}}
window.MEZELLO_PRICING={retailers:RETAILERS.map(id=>({id,name:LABELS[id]})),hasKey,getKey,setKey,clearKey,getPostcode,status,uniqueQueries,estimateRefreshCalls,refresh,testConnection,estimate,estimateItem,optimisePlan,clearPriceCache,cacheTtlHours:24};
})();