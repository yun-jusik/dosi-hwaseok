/* External map links and record labels never change source identities. */
(function(root){
 const valid=p=>Number.isFinite(p?.lat)&&Number.isFinite(p?.lng)&&Math.abs(p.lat)<=90&&Math.abs(p.lng)<=180;
 const place=p=>encodeURIComponent(String(p.name||'지도 위치').replace(/^\[[^\]]+\]\s*/,'').replace(/_+/g,' · ').trim())+','+p.lat+','+p.lng;
 const directions=(to,from)=>!valid(to)?null:valid(from)?'https://map.kakao.com/link/by/walk/'+place(from)+'/'+place(to):'https://map.kakao.com/link/to/'+place(to);
 function status(p){const text=String(p.text||'');if(/사라졌음|철거 완료|철거완료|소실됨/.test(text)||/^(?:소실|철거)\s*[:：]/m.test(text))return '소실 기록';if(/미검증|검증 필요/.test(p.name+' '+text))return '미검증';return '현장 상태 확인 필요';}
 function dates(p){
  const text=String(p.text||'').replace(/<br\s*\/?\s*>/gi,'\n').replace(/<[^>]+>/g,'');
  return ['사진 촬영일','촬영일','현장 확인일','자료 수정일'].flatMap(label=>{const m=text.match(new RegExp('(?:^|\\n)\\s*\\[?'+label+'\\]?\\s*[:：]\\s*([^\\n]+)'));return m?[[label,m[1].trim()]]:[]});
 }
 root.CityField={valid,directions,status,dates,location:p=>'https://map.kakao.com/link/map/'+place(p)};
})(typeof window==='undefined'?globalThis:window);
