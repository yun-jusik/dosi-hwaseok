/* 원본 기록은 보존하고, 탐색 화면만 정리한다. */
let activePlace=null, CompactOverlay, sharedOpened=false, endpointMarkers=[];
function currentRoute(){return selectedCourse==='legacy'?null:sourceRoutes.find(r=>r.name===selectedCourse)||null}
function alongRoute(p,r){let best=Infinity,position=0,total=0;for(const path of r.paths)for(let i=1;i<path.length;i++){const cos=Math.cos(p.lat*Math.PI/180),a=path[i-1],b=path[i],dx=(b.lng-a.lng)*cos*111320,dy=(b.lat-a.lat)*111320,x=(p.lng-a.lng)*cos*111320,y=(p.lat-a.lat)*111320,len=Math.hypot(dx,dy),t=Math.max(0,Math.min(1,(x*dx+y*dy)/(len*len||1))),dist=Math.hypot(x-t*dx,y-t*dy);if(dist<best){best=dist;position=total+t*len}total+=len;}return {distance:best,position}}
function numberedStops(){if(selectedCourse==='legacy')return points.map(courseSource).filter(Boolean);const r=currentRoute();return r?sourcePoints.filter(p=>!p.infoOnly&&(isAdditionalCourseStop(p,r)||alongRoute(p,r).distance<=100)).sort((a,b)=>alongRoute(a,r).position-alongRoute(b,r).position):[];}
// Videos remain discoverable even when they are not numbered walking stops.
function courseVideoMatches(p,r=currentRoute()){
 if(!r||!(p.videos||[]).length)return false;
 const intro=(r.name.includes('땅굴')&&p.name==='강서구 3개 굴 코스')||(r.name.includes('남산')&&['xh557C0n7TI','6fj4GTRg4yY','UW0YS8mWrJc','bYxWc3PVBoY'].some(id=>p.videos.includes(id)));
 return intro||(!p.infoOnly&&(isAdditionalCourseStop(p,r)||alongRoute(p,r).distance<=100));
}
function stopNumber(p){return numberedStops().findIndex(x=>x.key===p.key)+1;}
function clearVideo(){sourceVideoOnly=false;const button=document.querySelector('#videos');button.classList.remove('selected');button.setAttribute('aria-pressed','false');button.textContent='▶ 영상만 보기';activePlace=null;if(dialog.open){if(window.CityReader)window.CityReader.dismissForFilter();else close();}}

const categoryName=c=>({'폰트':'옛 글씨와 간판','맨홀':'발밑의 흔적 · 맨홀','건물':'건물에 남은 흔적','장소':'골목과 동네','맛집':'가게와 먹거리','개발':'도시의 변화','분류 확인 필요':'기타 장소'})[c]||c;
function displayPlace(p){
 if(p.videos.includes('C9Vd4ydCIlg')&&p.name.includes('관수동'))return {title:'경성전기 맨홀',address:'종로구 관수동 62'};
 const parts=p.name.replace(/\s*·\s*▶\s*영상/g,'').split('_');
 return {title:parts[0].replace(/^\[[^\]]+\]\s*/,'')||parts[0].replace(/[\[\]]/g,''),address:parts.slice(1).join(' · ')};
}
function placeLink(p){const u=new URL(location.href);u.search='';u.hash=new URLSearchParams({...selectedCourse?{course:selectedCourse}:{},place:p.infoOnly?p.key:`${p.lat},${p.lng}`}).toString();return u.href;}
async function sharePlace(p){const url=placeLink(p);try{if(navigator.share){await navigator.share({title:displayPlace(p).title,url});return;}await navigator.clipboard.writeText(url);toast('이 장소 링크를 복사했습니다.');}catch(e){if(e.name==='AbortError')return;const input=document.createElement('input');input.value=url;input.readOnly=true;body.append(input);input.select();toast('링크를 길게 누르거나 복사해 주세요.');}}
const originalDetail=detailMarkup;
detailMarkup=function(p){const d=displayPlace(p);let html=originalDetail(p).replace(`<h2>${esc(p.name)}</h2>`,`<h2>${esc(d.title)}</h2>${d.address?`<p class="place-address">${esc(d.address)}</p>`:''}`);return html+`<div class="place-actions">${!p.infoOnly?`<a href="${esc(CityField.directions(p))}" target="_blank" rel="noopener">찾아가기 ↗</a>`:''}<button id="sharePlace">이 장소 공유</button></div>`;};
openSource=function(p){activePlace=p;document.querySelector('aside').classList.remove('open');if(dialog.open)dialog.close();body.innerHTML=detailMarkup(p);if(window.CityLayout)CityLayout.openReader();else dialog.show();body.querySelector('#sharePlace').onclick=()=>sharePlace(p);};
const sheetButton=document.createElement('button');sheetButton.className='sheet-toggle';sheetButton.textContent='내용 크게 보기';sheetButton.onclick=()=>{dialog.classList.toggle('expanded');sheetButton.textContent=dialog.classList.contains('expanded')?'지도 함께 보기':'내용 크게 보기'};dialog.prepend(sheetButton);
function shownPlaces(){const data=filteredSource();if(selectedCourse==='legacy')return points.map(courseSource).filter(p=>p&&data.includes(p));if(selectedCourse){const stops=numberedStops().filter(p=>data.includes(p));return stops.concat(data.filter(p=>courseVideoMatches(p)&&!stops.some(s=>s.key===p.key)));}if(search.value.trim()||!map?.getBounds())return data;return data.filter(p=>!p.infoOnly&&map.getBounds().contains({lat:p.lat,lng:p.lng}));}
function courseSummary(){
 const card=document.querySelector('#courseSummary');card.replaceChildren();card.hidden=!selectedCourse;if(!selectedCourse)return;
 const places=shownPlaces().filter(p=>!p.infoOnly),details=document.createElement('details');details.innerHTML=`<summary>코스 안내 · ${numberedStops().length}곳</summary><p>${selectedCourse==='legacy'?'번호는 기존 5곳 방문 순서입니다.':'원본 경로 100m 안의 장소를 경로 방향대로 자동 정렬했습니다. 실제 답사 순서는 확인 전입니다.'}</p><small>도보 거리·소요 시간은 현장 확인 전입니다.</small>`;card.append(details);
 if(places[0]){const start=document.createElement('button');start.textContent='첫 장소 보기 →';start.onclick=()=>openSource(places[0]);card.append(start);}
}

/* Collision bounds include video badges and focus outlines, not only the pin circle. */
function groupProjectedPoints(items,horizontal=80,vertical=72){
 const sorted=items.slice().sort((a,b)=>String(a.point.key).localeCompare(String(b.point.key),'en'));
 const parents=sorted.map((_,i)=>i),root=i=>{while(parents[i]!==i){parents[i]=parents[parents[i]];i=parents[i]}return i};
 for(let i=0;i<sorted.length;i++)for(let j=i+1;j<sorted.length;j++){
  const a=sorted[i],b=sorted[j];
  if(Number.isFinite(a.x)&&Number.isFinite(a.y)&&Number.isFinite(b.x)&&Number.isFinite(b.y)&&Math.abs(a.x-b.x)<=horizontal&&Math.abs(a.y-b.y)<=vertical){const x=root(i),y=root(j);if(x!==y)parents[y]=x;}
 }
 const groups=new Map();sorted.forEach((item,i)=>{const key=root(i);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(item.point)});
 return [...groups.values()];
}
function markerGroups(data){
 if(selectedCourse)return data.map(p=>[p]);
 const projection=map?.getProjection();if(!projection)return data.map(p=>[p]);
 const scale=2**map.getZoom();
 const groups=groupProjectedPoints(data.map(point=>{const xy=projection.fromLatLngToPoint(new google.maps.LatLng(point.lat,point.lng));return {point,x:xy?.x*scale,y:xy?.y*scale}}));
 if(selectedCourse){const order=new Map(numberedStops().map((p,i)=>[p.key,i]));groups.forEach(group=>group.sort((a,b)=>(order.get(a.key)??Infinity)-(order.get(b.key)??Infinity)));}
 return groups;
}
function mapPlaces(){
 if(!selectedCourse)return filteredSource().filter(p=>!p.infoOnly);
 const category=document.querySelector('#sourceCategory').value,term=search.value.trim().toLowerCase();
 return sourcePoints.filter(p=>!p.infoOnly&&categoryMatches(p.category)&&(!category||p.category===category)&&(!sourceVideoOnly||p.videos.length)&&(!term||(p.name+' '+p.category+' '+p.text).toLowerCase().includes(term))&&(!map?.getBounds()||map.getBounds().contains({lat:p.lat,lng:p.lng})||stopNumber(p)>0));
}
renderSource=function(){
 sourceOverlays.forEach(m=>m.setMap(null));sourceOverlays=[];renderRoutes();renderShapes();if(!originalMode)return;
 document.querySelector('#original').classList.toggle('selected',!selectedCourse&&!sourceVideoOnly&&selectedCategories===null&&!search.value.trim());
 renderEndpoints();const data=shownPlaces(),list=document.querySelector('#sourceList');const focused=document.activeElement?.closest('.source-row')?.dataset.placeKey;const listScroll=document.querySelector('aside').scrollTop;list.replaceChildren();
 if(!data.length){const empty=document.createElement('p');empty.className='empty';empty.textContent=loadingSource&&!sourceReady?'장소를 불러오고 있어요.':'이 화면에는 선택한 장소가 없어요. 지도를 옮기거나 종류를 바꿔 보세요.';list.append(empty);}
 data.forEach(p=>{const d=displayPlace(p),n=stopNumber(p);const row=document.createElement('button');row.className='row source-row'+(activePlace?.key===p.key?' is-active':'');row.dataset.placeKey=p.key;row.setAttribute('aria-label',d.title+(d.address?' · '+d.address:''));row.innerHTML=`<span class="row-photo">${sourceImg(p)}<span class="photo-fallback">${p.videos.length?'▶':''}</span></span><span><b>${n?n+'. ':''}${esc(d.title)}</b>${d.address?`<small>${esc(d.address)}</small><br>`:''}<small>${esc(categoryName(p.category))}${p.videos.length?' · ▶ 영상 있음':''}</small></span>`;row.onclick=()=>selectPlace(p);list.append(row);});
 if(map&&CompactOverlay)markerGroups(mapPlaces()).forEach(group=>sourceOverlays.push(new CompactOverlay(group)));
 document.querySelector('aside').scrollTop=listScroll;if(focused)[...list.children].find(x=>x.dataset.placeKey===focused)?.focus({preventScroll:true});updateLegacy();courseSummary();document.querySelector('#resultTitle').textContent=(selectedCourse==='legacy'?'코스의 장소':selectedCourse?'경로 주변 지점 · 자동 추천':search.value.trim()?'검색 결과':map?.getBounds()?'현재 지도 범위의 장소':'불러온 전체 장소')+' '+data.length+'곳';
 document.querySelector('#mobileList').textContent='장소 목록 · '+data.length;
 document.querySelector('.legend').textContent=(selectedCourse==='legacy'?'번호 = 방문 순서':currentRoute()?'번호 = 경로 주변 지점의 자동 순서':'N곳 = 모인 장소')+' · 주황 ▶ = 영상 · 파랑 번호 = 코스';
 if(!sharedOpened&&sourceReady){sharedOpened=true;const key=new URLSearchParams(location.hash.slice(1)).get('place');if(key){const p=sourcePoints.find(p=>p.key===key||(!p.infoOnly&&`${p.lat},${p.lng}`===key));if(p){openSource(p);}else toast('이 장소가 원본에서 변경되었거나 삭제되었습니다.');}}
};
const initExplore=window.initMap;window.initMap=function(){initExplore();
 CompactOverlay=class extends google.maps.OverlayView{
 constructor(group){super();this.group=group;this.p=group[0];this.setMap(map)}
 onAdd(){
  const p=this.p,group=this.group,selected=group.some(item=>activePlace?.key===item.key),n=stopNumber(p),isGroup=group.length>1,isVideo=!isGroup&&p.videos.length>0,showThumbnail=isVideo&&!(selectedCourse&&n);
  this.el=document.createElement('button');this.el.type='button';
  this.el.className=showThumbnail?'video-mini':'compact-pin'+(isGroup?' pin-group':'')+(n?' course-pin':'');
  if(selected)this.el.classList.add('chosen-pin');
  // Numbered stops stay above supplemental video thumbnails in the same map pane.
  if(selectedCourse)this.el.style.zIndex=n?'50':'20';
  const numbers=group.map(stopNumber).filter(Boolean),groupText=group.length===2&&numbers.length===2?numbers.join('·'):group.length+'곳';
  const label=isGroup?(numbers.length?'코스 '+numbers.map(n=>n+'번').join(' · ')+', ':'')+'모인 장소 '+group.length+'곳 고르기':(n===1?'첫 방문 · 1번 ':n?n+'번 ':'')+displayPlace(p).title+(isVideo?' · 영상':'');
  this.el.setAttribute('aria-label',label);this.el.title=label;
  this.el.dataset.placeKey=isGroup?'':p.key;this.el.dataset.groupKeys=JSON.stringify(group.map(item=>item.key));
  if(isGroup)this.el.setAttribute('aria-haspopup','dialog');
  this.el.innerHTML=showThumbnail?`<img src="${esc(imageSource(p.image)||`https://i.ytimg.com/vi/${p.videos[0]}/default.jpg`)}" alt="" onerror="this.hidden=true"><span class="mini-play">▶</span>${n?`<span class="stop-badge">${n}</span>`:''}`:isGroup?esc(groupText):n>0?String(n):p.category==='건물'?'▣':p.category==='폰트'?'글':p.category==='맛집'?'맛':'●';
  if(!isGroup&&n===1){const first=document.createElement('span');first.className='first-visit-label';first.textContent='첫 방문';this.el.append(first)}
  this.el.onclick=()=>isGroup?showGroup(group):selectPlace(p);
  google.maps.OverlayView.preventMapHitsAndGesturesFrom(this.el);this.getPanes()?.overlayMouseTarget?.append(this.el);
  if(selectedCourse&&n&&isVideo){
   // A sibling below every numbered pin: even an overlapping badge cannot cover a number.
   this.videoBadge=document.createElement('span');this.videoBadge.textContent='▶';
   this.videoBadge.setAttribute('aria-hidden','true');
   this.videoBadge.style.cssText='position:absolute;transform:translate(-50%,-50%);width:14px;height:14px;display:grid;place-items:center;border-radius:50%;background:#A63F08;color:white;font:9px/1 Arial;border:1px solid white;pointer-events:none;z-index:49';
   this.getPanes()?.overlayMouseTarget?.append(this.videoBadge);
  }
 }
 draw(){const xy=this.getProjection().fromLatLngToDivPixel(new google.maps.LatLng(this.p.lat,this.p.lng));if(this.el&&xy){this.el.style.left=xy.x+'px';this.el.style.top=xy.y+'px';if(this.videoBadge){this.videoBadge.style.left=(xy.x+25)+'px';this.videoBadge.style.top=xy.y+'px'}}}
 onRemove(){this.el?.remove();this.videoBadge?.remove()}

 };map.addListener('idle',()=>{if(!window.CitySourceContinuity?.busy())renderSource()});renderSource();};
const courseCard=document.createElement('section');courseCard.id='courseSummary';courseCard.hidden=true;panel.querySelector('.course').append(courseCard);
categoryPicker.addEventListener('change',()=>clearVideo(),true);
const oldCategories=updateCategoryMenu;updateCategoryMenu=function(){oldCategories();const summary=categoryPicker.querySelector('summary');summary.textContent=summary.textContent.replace(/^모두/,'종류 · 모두').replace(/^분류 /,'종류 ');for(const label of categoryPicker.querySelectorAll('label')){const node=label.lastChild;if(node.nodeType===3)node.textContent=categoryName(node.textContent);}};updateCategoryMenu();
document.querySelector('#original').textContent='전체 보기';document.querySelector('#videos').textContent='▶ 영상 있는 곳';document.querySelector('#locate').textContent='◎ 내 위치';document.querySelector('.maphint').textContent='늘 지나던 길에서 옛 서울의 흔적을 찾아보세요';
document.querySelector('#about').onclick=()=>show('<div class="detailtext"><h2>가까운 흔적부터 찾아보세요</h2><p>① 지도 표시를 누르면 영상·사진·이야기가 열려요.<br>② 모인 장소를 누르면 목록에서 하나씩 고를 수 있어요.<br>③ 종류를 골라 맨홀·건물·옛 글씨를 함께 볼 수 있어요.<br>④ 찾아가기와 공유는 장소 이야기 아래에 있어요.</p><p>코스 선택에서는 함께 걸을 길을 골라 보세요.</p><a href="references.html" target="_blank" rel="noopener">화면 구성 참고 사례 ↗</a></div>');
function renderEndpoints(){
 endpointMarkers.forEach(m=>m.setMap(null));endpointMarkers=[];if(!map)return;
 let start,end;const r=currentRoute(),cfg=window.CityJourney?.config?.()||{},personalOrder=!!(cfg.custom||cfg.reverse);
 if(personalOrder){const chosen=numberedStops();start=chosen[0];end=chosen.at(-1)}
 else if(selectedCourse==='legacy'){const ps=coursePositions();start=ps[0];end=ps.at(-1)}
 else if(r){start=r.paths[0]?.[0];end=r.paths.at(-1)?.at(-1)}
 if(!start||!end)return;
 const labels=[[start,personalOrder?'출발':selectedCourse==='legacy'?'시작':'경로 시작','#174EA6']];
 if(start.lat!==end.lat||start.lng!==end.lng)labels.push([end,personalOrder?'마지막':selectedCourse==='legacy'?'도착':'경로 끝','#922B21']);
 for(const [position,text,color] of labels)endpointMarkers.push(new google.maps.Marker({map,position:{lat:position.lat,lng:position.lng},clickable:false,label:{text,color,fontWeight:'bold',fontSize:'13px'},icon:{path:google.maps.SymbolPath.CIRCLE,scale:4,fillColor:color,fillOpacity:1,strokeColor:'#ffffff',strokeWeight:2,labelOrigin:new google.maps.Point(0,text==='출발'||text.includes('시작')?-38:38)},zIndex:1,title:text}));
}
const previousCourseChange=courseControl.onchange;courseControl.onchange=()=>{clearVideo();previousCourseChange();};
const previousAll=document.querySelector('#original').onclick;document.querySelector('#original').onclick=()=>{clearVideo();previousAll();};
document.querySelector('#videos').onclick=()=>{if(sourceVideoOnly)clearVideo();else{sourceVideoOnly=true;activePlace=null;document.querySelector('#videos').classList.add('selected');document.querySelector('#videos').setAttribute('aria-pressed','true');document.querySelector('#videos').textContent='▶ 영상만 보는 중 ×';}renderSource();};
search.oninput=()=>{clearVideo();renderSource();};
document.querySelector('#videos').textContent='▶ 영상만 보기';
renderSource();
