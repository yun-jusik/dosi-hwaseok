(function(root){
 const distance=(a,b)=>{const r=Math.PI/180,x=(b.lng-a.lng)*r*Math.cos((a.lat+b.lat)*r/2),y=(b.lat-a.lat)*r;return Math.hypot(x,y)*6371000};
 const length=paths=>paths.reduce((s,p)=>s+p.slice(1).reduce((n,b,i)=>n+distance(p[i],b),0),0);
 function directionPaths(paths,reverse){return reverse?paths.slice().reverse().map(p=>p.slice().reverse()):paths.map(p=>p.slice())}
 function estimate(paths){const km=length(paths)/1000;return {km,min:Math.ceil(km/4*60),max:Math.ceil(km/3*60)}}
 function verified(position,point){const a=position?.coords;if(!a||!Number.isFinite(a.accuracy)||a.accuracy>80)return false;return distance({lat:a.latitude,lng:a.longitude},point)<=120}
 function progress(stops,records){const seen=stops.filter(p=>records[p.key]?.stamp);return {done:seen.length,total:stops.length,complete:stops.length>0&&seen.length===stops.length,gps:seen.filter(p=>records[p.key].stamp==='location').length}}
 const xml=s=>String(s??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
 function gpx(route,stops,reverse){return '<?xml version="1.0" encoding="UTF-8"?><gpx version="1.1" creator="도시화석 지도" xmlns="http://www.topografix.com/GPX/1/1"><metadata><name>'+xml(route.name)+'</name><desc>원본 지도 선입니다. 도로 통행 가능 여부와 고도는 검증되지 않았습니다.</desc></metadata>'+stops.map((p,i)=>`<wpt lat="${p.lat}" lon="${p.lng}"><name>${i+1}. ${xml(p.name)}</name></wpt>`).join('')+'<trk><name>'+xml(route.name)+'</name>'+directionPaths(route.paths,reverse).map(path=>'<trkseg>'+path.map(p=>`<trkpt lat="${p.lat}" lon="${p.lng}"></trkpt>`).join('')+'</trkseg>').join('')+'</trk></gpx>'}
 root.CityTrailModel={distance,length,directionPaths,estimate,verified,progress,gpx};
})(typeof window!=='undefined'?window:globalThis);
