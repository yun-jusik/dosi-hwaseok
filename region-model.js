(function(root){
const normalize=s=>String(s||'').replace(/\s+/g,'').toLowerCase();
function ringContains(x,y,ring){let inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside}return inside}
function classify(p,areas){if(!Number.isFinite(p?.lat)||!Number.isFinite(p?.lng)||p.infoOnly)return [];const matches=areas.filter(a=>p.lng>=a.bbox[0]&&p.lat>=a.bbox[1]&&p.lng<=a.bbox[2]&&p.lat<=a.bbox[3]&&a.polygons.some(poly=>ringContains(p.lng,p.lat,poly[0])&&!poly.slice(1).some(r=>ringContains(p.lng,p.lat,r))));return matches.length===1?matches[0].path:['지역 확인 중']}
const matches=(path,choice)=>choice.every((v,i)=>path[i]===v);
function groups(rows,path=[]){const map=new Map();for(const r of rows){if(!matches(r.path,path))continue;const name=r.path[path.length];if(!name)continue;if(!map.has(name))map.set(name,{path:[...path,name],rows:[]});map.get(name).rows.push(r)}return [...map.values()].sort((a,b)=>a.path.at(-1).localeCompare(b.path.at(-1),'ko'))}
root.CityRegionModel={normalize,classify,matches,groups};
})(typeof window==='undefined'?globalThis:window);
