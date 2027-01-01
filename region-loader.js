/* One shared request; failed loads can be retried by the visitor. */
(function(root){
 function createLoader(doc,getData,timeout=12000){
  let pending=null;
  return function(){
   if(getData())return Promise.resolve(getData());
   if(pending)return pending;
   pending=new Promise((resolve,reject)=>{
    const script=doc.createElement('script');let done=false;
    const finish=(error)=>{if(done)return;done=true;clearTimeout(timer);script.onload=script.onerror=null;if(error){script.remove();reject(error)}else resolve(getData())};
    const timer=setTimeout(()=>finish(new Error('region timeout')),timeout);
    script.src='region-data.js';script.onload=()=>finish(getData()?null:new Error('region data missing'));script.onerror=()=>finish(new Error('region network error'));doc.head.append(script);
   }).finally(()=>{pending=null});
   return pending;
  };
 }
 if(typeof module!=='undefined')module.exports={createLoader};
 if(root.document)root.loadCityRegions=createLoader(root.document,()=>root.CityRegionData);
})(typeof window==='undefined'?{}:window);
