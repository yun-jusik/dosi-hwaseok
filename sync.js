/* 원본 My Maps KML을 읽기 전용으로 연결한다. */
const SOURCE_MAP='./';
const SOURCE_KML='map.kml';
let lastSourceXML='';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let selectedCategories=null;
function categoryMatches(category){return selectedCategories===null||selectedCategories.has(category)}
let legacyVisible=true, routesVisible=true;
let originalMode=true, sourcePoints=[], sourceShapes=[], shapeOverlays=[], sourceRoutes=[], routeLines=[], sourceOverlays=[], sourceVideoOnly=false, sourceReady=false, loadingSource=false, SourceOverlay;
const panel=document.createElement('div');panel.id='sourcePanel';panel.innerHTML=`<div class="course"><span class="eyebrow">도시 해설가 윤주식의 기록</span><h1>발밑의 맨홀부터<br>골목의 옛 글씨까지</h1><p>윤주식이 기록한 장소·사진·영상입니다.</p><button class="primary" id="refreshSource">↻ 원본 새로고침</button><p id="syncStatus" role="status">원본을 불러오는 중입니다…</p><label class="filterlabel">분류<select id="sourceCategory"><option value="">전체 장소</option></select></label><label class="filterlabel">장소 찾기<input id="sourceSearch" type="search" placeholder="맨홀, 관수동, 신아일보…"></label><p class="folder-note">사진과 이야기를 보는 지도입니다.</p></div><section id="routeSection"><h2>📁 코스</h2><details open id="originalFolder"><summary>📁 원본 코스</summary><label class="layer-toggle"><input type="checkbox" id="showRoutes" checked> 원본 코스 선 표시</label><div id="routeList"></div></details><details open id="legacyFolder"><summary>📁 기존 5곳 코스</summary><label class="layer-toggle"><input type="checkbox" id="showLegacy" checked> 5곳 사진·방문 순서 표시</label><p class="folder-note">원본 지도의 현장 기록을 불러옵니다. 세운상가는 건물 분류와 같은 장소입니다. 민트색 점선은 방문 순서입니다.</p><button class="row" id="fitLegacy">기존 5곳 전체 보기 ↗</button><div id="legacyPlaces"></div></details></section><div id="sourceList"></div><footer>원본 → 이 사이트로 읽어오는 연결입니다.<br>페이지를 열 때와 새로고침 버튼을 누를 때 갱신합니다.<br>소개 글·사진이 있는 도형은 분류 목록에 표시합니다.</footer>`;
document.querySelector('aside').prepend(panel);
/* map.local 은 이 사이트 안의 photos 폴더를 뜻하는 표시입니다 */
function safeURL(raw){try{const u=new URL(raw);if(u.host==='map.local')return new URL('.'+u.pathname,document.baseURI).href;return u.protocol==='https:'?u.href:null}catch{return null}}
function readLineStyle(doc,item){
 const ids=new Map([...doc.querySelectorAll('[id]')].map(el=>[el.getAttribute('id'),el]));
 function resolve(ref,seen=new Set()){
  if(!ref?.startsWith('#')||seen.has(ref))return null;
  seen.add(ref);const node=ids.get(ref.slice(1));if(!node)return null;
  if(node.localName==='Style')return node;
  const pair=[...node.querySelectorAll('Pair')].find(p=>p.querySelector('key')?.textContent==='normal');
  return pair?.querySelector('Style')||resolve(pair?.querySelector('styleUrl')?.textContent?.trim(),seen);
 }
 const shared=resolve(item.querySelector('styleUrl')?.textContent?.trim())?.querySelector('LineStyle');
 const inline=[...item.children].find(n=>n.localName==='Style')?.querySelector('LineStyle');
 const value=name=>inline?.querySelector(name)?.textContent?.trim()??shared?.querySelector(name)?.textContent?.trim();
 const raw=value('color'),width=Number(value('width'));
 const valid=/^[0-9a-f]{8}$/i.test(raw||'');
 return {color:valid?'#'+raw.slice(6,8)+raw.slice(4,6)+raw.slice(2,4):'#a52714',opacity:valid?parseInt(raw.slice(0,2),16)/255:1,width:Number.isFinite(width)&&width>=0?width:5};
}
function readPolygonStyle(doc,item){
 const ids=new Map([...doc.querySelectorAll('[id]')].map(el=>[el.getAttribute('id'),el]));
 function resolve(ref,seen=new Set()){if(!ref?.startsWith('#')||seen.has(ref))return null;seen.add(ref);const el=ids.get(ref.slice(1));if(el?.localName==='Style')return el;const pair=[...(el?.querySelectorAll('Pair')||[])].find(p=>p.querySelector('key')?.textContent==='normal');return pair?.querySelector('Style')||resolve(pair?.querySelector('styleUrl')?.textContent?.trim(),seen);}
 const shared=resolve(item.querySelector('styleUrl')?.textContent?.trim())?.querySelector('PolyStyle');
 const inline=[...item.children].find(n=>n.localName==='Style')?.querySelector('PolyStyle');
 const val=n=>inline?.querySelector(n)?.textContent?.trim()??shared?.querySelector(n)?.textContent?.trim();
 const c=val('color'),valid=/^[0-9a-f]{8}$/i.test(c||'');
 return {fillColor:valid?'#'+c.slice(6,8)+c.slice(4,6)+c.slice(2,4):'#000000',fillOpacity:val('fill')==='0'?0:valid?parseInt(c.slice(0,2),16)/255:0.3,outline:val('outline')!=='0'};
}
function parseSource(xml){
 const doc=new DOMParser().parseFromString(xml,'application/xml');if(doc.querySelector('parsererror')||!doc.querySelector('kml'))throw Error('지도 데이터 형식 오류');
 const places=[],routes=[],shapes=[],categories=[];let excluded=0;
 for(const folder of doc.querySelectorAll('Folder')){const category=folder.querySelector('name')?.textContent||'기타';categories.push(category);
 for(const item of folder.querySelectorAll('Placemark')){const point=item.querySelector('Point > coordinates');
 const polygonPaths=[...item.querySelectorAll('Polygon LinearRing > coordinates')].map(n=>n.textContent.trim().split(/\s+/).map(c=>{const [lng,lat]=c.split(',').map(Number);return {lat,lng}}).filter(p=>Number.isFinite(p.lat)&&Number.isFinite(p.lng))).filter(path=>path.length>=3);
 if(polygonPaths.length)shapes.push({name:item.querySelector('name')?.textContent||'',category,paths:polygonPaths,...readLineStyle(doc,item),...readPolygonStyle(doc,item)});
 let infoOnly=false;if(!point){
 const paths=[...item.querySelectorAll('LineString > coordinates')].map(node=>node.textContent.trim().split(/\s+/).map(c=>{const [lng,lat]=c.split(',').map(Number);return {lat,lng}}).filter(p=>Number.isFinite(p.lat)&&Number.isFinite(p.lng)&&Math.abs(p.lat)<=90&&Math.abs(p.lng)<=180)).filter(path=>path.length>1);
 if(paths.length){const name=item.querySelector('name')?.textContent||'이름 없는 코스';routes.push({name,category,text:item.querySelector('description')?.textContent||'',paths,...readLineStyle(doc,item)});continue;}else if(item.querySelector('Polygon')&&item.querySelector('description')?.textContent.trim()){infoOnly=true;}else{if(!polygonPaths.length)excluded++;continue;}}

 const [lng,lat]=point?point.textContent.trim().split(',').map(Number):[null,null];if(!infoOnly&&(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180))continue;
 const raw=item.querySelector('description')?.textContent||'';const media=item.querySelector('Data[name="gx_media_links"] value')?.textContent||'';
 const html=new DOMParser().parseFromString(raw,'text/html');html.querySelectorAll('script,style,iframe,object').forEach(x=>x.remove());html.querySelectorAll('br').forEach(x=>x.replaceWith('\n'));html.querySelectorAll('p,div,section,li,h1,h2,h3,blockquote').forEach(x=>x.append('\n\n'));
 const linkTitles=Object.fromEntries([...html.querySelectorAll('a[href]')].map(a=>[safeURL(a.getAttribute('href')),a.textContent.trim()]));
 const contentOrder=[];let contentBuffer='';const flushContent=()=>{if(contentBuffer.trim())contentOrder.push({text:contentBuffer.trim()});contentBuffer=''};function walkContent(node){if(node.nodeType===3){contentBuffer+=node.textContent;return}if(node.nodeName==='IMG'){flushContent();const url=safeURL(node.getAttribute('src'));if(url)contentOrder.push({image:url});return}for(const child of node.childNodes)walkContent(child)}walkContent(html.body);flushContent();
 const urls=[...html.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')).concat((html.body.textContent.match(/https:\/\/[^\s<>]+/g)||[]));
 const images=[...html.querySelectorAll('img[src]')].map(i=>safeURL(i.getAttribute('src'))).filter(Boolean).filter(u=>!/(?:ytimg|img.youtube)\.com/.test(u));
 const videoURLs=(raw+' '+media).match(/https?:[^\s<>"']+/g)||[];const youtubeID=u=>{try{const x=new URL(u.replaceAll('&amp;','&'));if(!/(^|\.)(youtube\.com|youtube-nocookie\.com|youtu\.be)$/.test(x.hostname))return null;const id=x.hostname==='youtu.be'?x.pathname.slice(1):x.searchParams.get('v')||x.pathname.split('/').filter(Boolean).at(-1);return /^[\w-]{11}$/.test(id||'')?id:null}catch{return null}};let videos=[...new Set(videoURLs.map(youtubeID).filter(Boolean))];
 const shorts=videoURLs.filter(u=>u.includes('/shorts/')).map(youtubeID).filter(Boolean);
 if(raw.includes('코스 공통 참고 영상'))videos=videos.filter(id=>id!=='C9Vd4ydCIlg');
 const name=item.querySelector('name')?.textContent||'이름 없는 장소';
 const preserved=points.find(p=>p.name===name||(p.n===5&&name==='세운상가'));if(!images.length&&preserved)images.push('assets/'+preserved.img);
 const image=images[0]||(videos.includes('C9Vd4ydCIlg')?'assets/manhole-video.jpg':null)||(videos[0]?`https://i.ytimg.com/vi/${videos[0]}/hqdefault.jpg`:null);
 places.push({name,category:(name==='[철거] 재개발_세운4구역'&&category==='맨홀')?'분류 확인 필요':category,originalCategory:category,lat,lng,infoOnly,images,originalVideos:videos,videos,shorts,linkTitles,contentOrder,image,text:html.body.textContent.trim(),links:[...new Set(urls.map(safeURL).filter(Boolean))],key:`${category}|${name}|${lat}|${lng}`});
 }}return {places,routes,shapes,excluded,categories};
}
function imageSource(url){return url?.startsWith('https://mymaps.usercontent.google.com/hostedimage/m/')?'/source-image?url='+encodeURIComponent(url):url}
function sourceImg(p,cls=''){return p.image?`<img class="${cls}" src="${esc(imageSource(p.image))}" alt="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.hidden=true;this.parentElement.classList.add('no-photo')">`:''}
function validSource(xml){const r=parseSource(xml);if(!r.places.length&&!r.routes.length)throw Error('empty source');return r}
// Hold incoming data while a reader, form or course panel is in use.
// In-flight requests are covered too; do not replace a session's places midway.
let pendingSourceXML='';
function sourceViewBusy(){return !!document.querySelector('dialog[open]')}
function showSourceUpdate(){
 let note=document.getElementById('sourceUpdateReady');
 if(!note){note=document.createElement('div');note.id='sourceUpdateReady';note.setAttribute('role','status');note.style.cssText='padding:12px;background:#e5f5f0;color:#154e43;position:sticky;top:0;z-index:10';document.querySelector('dialog').prepend(note)}
 note.replaceChildren(document.createTextNode('새로 수정된 장소 정보가 있습니다. '));
 const button=document.createElement('button');button.textContent='최신 내용 보기';button.onclick=()=>{const key=activePlace?.key;if(window.CityReader)CityReader.dismissForFilter();else document.querySelector('dialog').close();flushPendingSource();const place=sourcePoints.find(p=>p.key===key);if(place)openSource(place)};note.append(button);
}
function flushPendingSource(){if(pendingSourceXML&&!sourceViewBusy()){const xml=pendingSourceXML;pendingSourceXML='';document.getElementById('sourceUpdateReady')?.remove();applySource(xml)}}
window.CitySourceContinuity={busy:sourceViewBusy,flush:flushPendingSource};
window.addEventListener('DOMContentLoaded',()=>{
 for(const node of document.querySelectorAll('dialog,#courseDrawer'))new MutationObserver(()=>queueMicrotask(flushPendingSource)).observe(node,{attributes:true,attributeFilter:['open','hidden']});
});
window.addEventListener('popstate',()=>queueMicrotask(flushPendingSource));
function applySource(xml){
 if(xml===lastSourceXML){pendingSourceXML='';return;}
 if(sourceReady&&sourceViewBusy()){pendingSourceXML=xml;showSourceUpdate();return;}
 const result=validSource(xml);
 sourcePoints=result.places;sourceRoutes=result.routes;sourceShapes=result.shapes;sourceReady=true;lastSourceXML=xml;
 const select=document.querySelector('#sourceCategory');select.value='';
 select.innerHTML='<option value="">분류 · 모두</option>'+[...new Set(sourcePoints.map(p=>p.category).filter(c=>!['영상','도시 해설가 윤주식 | 임장연구소장'].includes(c)))].map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('');
 if(selectedCategories?.size&&![...selectedCategories].some(c=>sourcePoints.some(p=>p.category===c)))selectedCategories=null;
 updateCategoryMenu();updateCourseOptions();renderSource();window.dispatchEvent(new Event('source-updated'));
}
let sourceSavedAt='',lastSourceAttempt=0;
function sourceNotice(live){const status=document.querySelector('#syncStatus');status.dataset.live=String(live);status.textContent=live?`자동 연결 · ${sourcePoints.filter(p=>!p.infoOnly).length}개 지점 · ${sourceRoutes.length}개 코스`:`저장본 표시 · ${sourcePoints.filter(p=>!p.infoOnly).length}개 지점 · ${sourceRoutes.length}개 코스 · 저장 ${sourceSavedAt?new Date(sourceSavedAt).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'}):'시각 미확인'} (한국시간) · 최신 내용 자동 재시도 중`;let notice=document.querySelector('#sourceRecoveryNotice');if(!notice){notice=document.createElement('p');notice.id='sourceRecoveryNotice';notice.setAttribute('role','status');document.querySelector('nav').after(notice)}notice.hidden=live;notice.textContent=status.textContent;window.dispatchEvent(new Event('source-checked'));}
let sourceETag='';
async function syncSource(){
 if(loadingSource)return;loadingSource=true;lastSourceAttempt=Date.now();
 const btn=document.querySelector('#refreshSource'),status=document.querySelector('#syncStatus');btn.disabled=true;
 let stage='bootstrap';
 try{
  if(!sourceReady){let saved;try{saved=JSON.parse(localStorage.getItem('city-public-lastgood-v2')||'null');if(saved)validSource(saved.xml)}catch{saved=null}
   const bundled=window.CityPublicBootstrap;const initial=saved&&(!bundled||Date.parse(saved.at)>Date.parse(bundled.at))?saved:bundled||saved;if(initial){applySource(initial.xml);sourceSavedAt=initial.at;sourceNotice(false)}
  }
  stage='network';let response,xml;
  try{response=await fetch(SOURCE_KML+'?_='+Date.now(),{cache:'no-store',credentials:'omit',headers:sourceETag?{'If-None-Match':sourceETag}:{},signal:AbortSignal.timeout(12000)});if(response.status===304&&sourceReady){const live=response.headers.get('X-Source-Stale')!=='1';sourceSavedAt=response.headers.get('X-Source-Checked-At')||sourceSavedAt;if(live)window.sourceCheckedAt=sourceSavedAt;sourceNotice(live);return}if(!response.ok)throw Error('HTTP '+response.status);xml=await response.text();stage='parse';validSource(xml)}catch(error){console.warn('Source sync unavailable:',stage,error.name);sourceNotice(false);return}
  stage='render';applySource(xml);sourceETag=response.headers.get('ETag')||'';const live=response.headers.get('X-Source-Stale')!=='1';sourceSavedAt=new Date(response.headers.get('Last-Modified')||Date.now()).toISOString();
  try{localStorage.setItem('city-public-lastgood-v2',JSON.stringify({xml,at:sourceSavedAt}))}catch{}
  if(live)window.sourceCheckedAt=sourceSavedAt;sourceNotice(live);if(map&&document.querySelector('#mapStatus')?.textContent.startsWith('장소 정보를'))document.querySelector('#mapStatus').hidden=true;
 }catch(error){console.error('Source UI initialization failed:',stage,error.name);status.dataset.live='false';status.textContent=sourceReady?'저장된 장소를 유지합니다. 화면 갱신을 다시 시도합니다.':'장소 화면 준비가 지연되고 있습니다. 자동으로 다시 시도합니다.';}
 finally{btn.disabled=false;loadingSource=false;}
}

function filteredSource(){const category=document.querySelector('#sourceCategory').value,term=document.querySelector('#sourceSearch').value.trim().toLowerCase();return sourcePoints.filter(p=>courseMatches(p)&&categoryMatches(p.category)&&(!sourceVideoOnly||p.videos.length)&&(!term||(p.name+' '+p.category+' '+p.text).toLowerCase().includes(term)))}
function sewoonSource(){return sourcePoints.find(p=>p.category==='건물'&&p.name==='세운상가'&&!p.infoOnly)}
function courseSource(p){return p.n===5?sewoonSource():sourcePoints.find(x=>x.name===p.name&&x.category==='종로 1번 코스 · 현장 기록')}
function coursePositions(){return points.map(p=>{const shared=courseSource(p);return {lat:shared?.lat??p.lat,lng:shared?.lng??p.lng}})}
function publicText(text){return text.replace(/\[(?:답사 원기록|코스 공통 참고 영상)[^\]]*\][\s\S]*?(?=\n\s*\[|$)/g,'').split('\n').filter(t=>!/(?:ramblr\.com|rblr\.co|코스 공통 참고 영상)/i.test(t)).join('\n').trim();}
function detailMarkup(p){
 const videos=p.videos;
 const videoHTML=videos.map(id=>`<div class="videoarea"><iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0&hl=ko" title="${esc(p.name)} 영상" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`).join('');
 const clean=publicText(p.text).replace(/https:\/\/[^\s<>]+/g,u=>/(?:youtube\.com|youtu\.be)/.test(u)?'':u).replace(/\*\*/g,'');
 const chunks=clean.split(/\n\s*\n|(?=\[(?:현장 이야기|다른 시야로 보기|현장에서 묻기|현장 기록)[^\]]*\])/).map(t=>t.trim()).filter(Boolean);
 const paragraphs=[];
 for(let i=0;i<chunks.length;i++){let t=chunks[i];if(/^\[[^\]]+\]$/.test(t)&&chunks[i+1]&&!/^\[/.test(chunks[i+1]))t+='\n'+chunks[++i];paragraphs.push(t);}
 const photo=i=>`<figure class="story-photo"><img class="source-photo" src="${esc(imageSource(p.images[i]))}" alt="${esc(p.name)} 현장 사진 ${i+1}" loading="lazy" referrerpolicy="no-referrer"></figure>`;
 let story=p.images.length?photo(0):'';let nextPhoto=1;
 paragraphs.forEach((t,i)=>{const m=t.match(/^\[([^\]]+)\]\s*([\s\S]*)/);story+=`<section class="detailtext story-block ${m?.[1]==='현장에서 묻기'?'question-block':''}">${m?`<h3>${esc(m[1])}</h3><p class="source-description">${esc(m[2])}</p>`:`<p class="source-description">${esc(t)}</p>`}</section>`;
 const target=1+Math.floor((i+1)*(p.images.length-1)/Math.max(1,paragraphs.length));if(nextPhoto<p.images.length&&nextPhoto<target){story+=photo(nextPhoto++);}});
 if(nextPhoto<p.images.length)story+=`<div class="remaining-photos">${p.images.slice(nextPhoto).map((_,i)=>photo(nextPhoto+i)).join('')}</div>`;
 const links=p.links.filter(u=>!/(?:ramblr\.com|rblr\.co)/i.test(u)&&(!/(?:youtube\.com|youtu\.be)/.test(u)||videos.some(id=>u.includes(id))));
 return `<div class="detailtext detail-heading"><span class="eyebrow">${esc(p.category)}</span><h2>${esc(p.name)}</h2></div>${videoHTML}${story}<div class="detailtext"><div class="links">${links.slice(0,12).map((u,i)=>`<a href="${esc(u)}" target="_blank" rel="noopener">${u.includes('youtube')?'이 장소 영상':'관련 자료 '+(i+1)} ↗</a>`).join('')}</div></div>`;
}
function openSource(p){if(p.infoOnly)fitRoutes(sourceShapes.filter(s=>s.category===p.category));show(detailMarkup(p));}

function renderSource(){
 sourceOverlays.forEach(m=>m.setMap(null));sourceOverlays=[];renderRoutes();renderShapes();if(!originalMode)return;
 document.querySelector('#original').classList.toggle('selected',!selectedCourse&&!sourceVideoOnly&&selectedCategories===null&&!document.querySelector('#sourceSearch').value.trim());
 const filtered=filteredSource();const list=document.querySelector('#sourceList');list.replaceChildren();
 if(!filtered.length)list.innerHTML='<p class="empty">'+(document.querySelector('#sourceCategory').value==='코스'?'코스 경로는 위의 원본 코스 폴더에서 확인하세요.':'조건에 맞는 장소가 없습니다.')+'</p>';
 filtered.forEach(p=>{const row=document.createElement('button');row.className='row source-row '+(p.videos.length?'video-row':'');row.innerHTML=`<span class="row-photo">${sourceImg(p)}<span class="photo-fallback">${p.videos.length?'▶':''}</span></span><span><b>${esc(p.name)}</b><small>${esc(p.category)} · ${p.videos.length?'▶ 영상':p.infoOnly?'소개·안내':p.images.length?'현장 사진':'위치 기록'}</small></span>`;row.onclick=()=>{document.querySelector('aside').classList.remove('open');if(map&&!p.infoOnly){map.panTo({lat:p.lat,lng:p.lng});map.setZoom(18)}openSource(p)};list.append(row);if(map&&SourceOverlay&&!p.infoOnly)sourceOverlays.push(new SourceOverlay(p));});
 updateLegacy();renderCourseList();document.querySelector('#resultTitle').textContent=selectedCourse==='legacy'?'종로 골목 산책 · 5곳':selectedCourse?'선택한 길 주변 100m':'장소 '+filtered.length+'곳';
}
function updateLegacy(){
 if(map){markers.forEach((m,i)=>m.setMap(legacyVisible&&!sourceVideoOnly&&!courseSource(points[i])?map:null));if(line)line.setPath(coursePositions());line?.setMap(legacyVisible&&!sourceVideoOnly?map:null);videoMarker?.setMap(null);}
 document.querySelector('#showLegacy').checked=legacyVisible;
 document.querySelector('.legend').textContent=selectedCourse==='legacy'?'점선은 방문 순서입니다':'사진을 누르면 이야기가 열려요';
}
function setSourceMode(){originalMode=true;panel.hidden=false;document.querySelector('aside > .course').hidden=true;document.querySelector('#list').hidden=true;document.querySelector('aside > footer').hidden=true;document.querySelector('#original').classList.add('selected');renderSource();updateLegacy();}
const oldInit=window.initMap;window.initMap=function(){oldInit();
 SourceOverlay=class extends google.maps.OverlayView{constructor(p){super();this.p=p;this.setMap(map)}onAdd(){const p=this.p;this.el=document.createElement('button');this.el.className='thumb map-thumb source-thumb '+(p.videos.length?'video':'')+(!p.image?' no-photo':'');this.el.setAttribute('aria-label',p.name);this.el.innerHTML=`${sourceImg(p)}<span class="photo-fallback">${p.videos.length?'▶':''}</span><span class="shade"></span><span class="num">${esc(p.category)}</span><span class="tag">${p.videos.length?'▶ 영상':p.images.length?'사진':'위치'}</span><b>${esc(p.name)}</b>`;this.el.onclick=()=>openSource(p);google.maps.OverlayView.preventMapHitsAndGesturesFrom(this.el);this.getPanes()?.overlayMouseTarget?.append(this.el)}draw(){const xy=this.getProjection().fromLatLngToDivPixel(new google.maps.LatLng(this.p.lat,this.p.lng));if(xy&&this.el){this.el.style.left=xy.x+'px';this.el.style.top=xy.y+'px'}}onRemove(){this.el?.remove()}};
 setSourceMode(originalMode);
};
document.querySelector('#videos').onclick=()=>{sourceVideoOnly=!sourceVideoOnly;document.querySelector('#videos').classList.toggle('selected',sourceVideoOnly);renderSource()};
function allCourseBounds(){const routes=routesVisible?sourceRoutes.slice():[];if(legacyVisible)routes.push({paths:[coursePositions()]});return routes;}
document.querySelector('#original').onclick=()=>{sourceVideoOnly=false;document.querySelector('#videos').classList.remove('selected');setSourceMode();fitRoutes(allCourseBounds());};
document.querySelector('#legacyCourse').onclick=()=>{legacyVisible=true;sourceVideoOnly=false;document.querySelector('#videos').classList.remove('selected');document.querySelector('#legacyFolder').open=true;renderSource();fit();document.querySelector('#legacyFolder').scrollIntoView({block:'nearest'});};
document.querySelector('#all').onclick=()=>{sourceVideoOnly=false;document.querySelector('#videos').classList.remove('selected');setSourceMode();document.querySelector('#routeSection').scrollIntoView({block:'nearest'});fitRoutes(allCourseBounds());};
document.querySelector('#fit').textContent='표시 장소 전체';document.querySelector('#fit').onclick=()=>{if(!map)return;const bounds=new google.maps.LatLngBounds();filteredSource().filter(p=>!p.infoOnly).forEach(p=>bounds.extend({lat:p.lat,lng:p.lng}));allCourseBounds().forEach(r=>r.paths.flat().forEach(p=>bounds.extend(p)));if(!bounds.isEmpty())map.fitBounds(bounds,{top:150,bottom:100,left:85,right:85});};
document.querySelector('#showLegacy').onchange=e=>{legacyVisible=e.target.checked;renderSource();};
document.querySelector('#showRoutes').onchange=e=>{routesVisible=e.target.checked;renderRoutes();};
document.querySelector('#fitLegacy').onclick=()=>{legacyVisible=true;sourceVideoOnly=false;document.querySelector('#videos').classList.remove('selected');renderSource();fit();};
function renderCourseList(){const list=document.querySelector('#legacyPlaces');list.replaceChildren();points.forEach(p=>{const shared=courseSource(p);const row=document.createElement('button');row.className='row';row.innerHTML=`${shared?sourceImg(shared):`<img src="assets/${esc(p.img)}" alt="${esc(p.name)}">`}<span><b>${p.n}. ${esc(shared?.name||p.name)}</b><small>${shared?'원본 현장 기록':'원본 연결 대기'}</small></span>`;row.onclick=()=>{if(shared){openSource(shared);if(map)map.panTo({lat:shared.lat,lng:shared.lng});}else openPoint(p)};list.append(row);});}
document.querySelector('#refreshSource').onclick=syncSource;document.querySelector('#sourceSearch').oninput=renderSource;document.querySelector('#sourceCategory').onchange=renderSource;
document.querySelector('#mobileList').textContent='☷ 장소 목록';document.querySelector('#about').onclick=()=>show('<div class="detailtext"><h2>원본 지도와 연결했습니다</h2><p>원본 Google 내 지도의 장소·코스 선·설명·사진·영상 주소를 읽어 썸네일로 표시합니다. 원본에서 수정한 뒤 이 사이트의 ‘원본 새로고침’을 누르세요.</p><p>읽기 전용 연결입니다. 이 사이트에서 원본을 수정하지 않습니다. Google의 반영 지연이 있을 수 있으며 연결 실패 시 저장본이라는 표시와 함께 이전 자료를 보여줍니다.</p><p>사진이 없는 장소는 위치 카드로 표시합니다. 원본에 그린 코스 선도 함께 갱신합니다. ‘코스’ 폴더에서 원본 코스와 기존 5곳 코스를 함께 보고 각각 켜거나 끌 수 있습니다. 기존 5곳 코스의 글과 사진은 원본에서 관리하며 민트색 점선은 방문 순서입니다.</p></div>');
function fitRoutes(routes){if(!map)return;const bounds=new google.maps.LatLngBounds();routes.forEach(r=>r.paths.flat().forEach(p=>bounds.extend(p)));if(!bounds.isEmpty())map.fitBounds(bounds,{top:100,bottom:90,left:65,right:65});}
function visibleShapes(){const category=document.querySelector('#sourceCategory').value,term=document.querySelector('#sourceSearch').value.trim().toLowerCase();return sourceShapes.filter(s=>categoryMatches(s.category)&&!selectedCourse&&(!term||(s.category+' '+s.name).toLowerCase().includes(term))&&(!sourceVideoOnly||sourcePoints.some(p=>p.category===s.category&&p.name===s.name&&p.videos.length)));}
function renderShapes(){shapeOverlays.forEach(p=>p.setMap(null));shapeOverlays=[];if(!map||!originalMode)return;visibleShapes().forEach(s=>{const p=new google.maps.Polygon({map,paths:s.paths,strokeColor:s.color,strokeOpacity:s.outline?s.opacity:0,strokeWeight:s.width,fillColor:s.fillColor,fillOpacity:s.fillOpacity,zIndex:5});const info=sourcePoints.find(p=>p.category===s.category&&p.name===s.name)||sourcePoints.find(p=>p.category===s.category&&p.infoOnly);p.addListener('click',()=>{if(info)openSource(info)});shapeOverlays.push(p);});}
function renderRoutes(){
 routeLines.forEach(l=>l.setMap(null));routeLines=[];
 const list=document.querySelector('#routeList');list.replaceChildren();
 if(!sourceRoutes.length)list.innerHTML='<p class="empty">'+(loadingSource?'코스를 불러오는 중…':'원본에 저장된 코스가 없습니다.')+'</p>';
 sourceRoutes.forEach(r=>{
 const row=document.createElement('button');row.className='row route-row';row.innerHTML=`<span style="color:${esc(r.color)};font-size:28px">↝</span><span><b>${esc(r.name)}</b><small>${esc(r.category)} · 원본 경로 전체 보기</small></span>`;row.onclick=()=>{fitRoutes([r]);document.querySelector('aside').classList.remove('open');toast(r.name+' · 원본에 그린 경로입니다.');};list.append(row);
 if(map&&originalMode&&routesVisible&&!window.CityCourseOverview?.active()&&(!selectedCourse||selectedCourse===r.name))r.paths.forEach(path=>{const line=new google.maps.Polyline({map,path,strokeColor:r.color,strokeOpacity:r.opacity,strokeWeight:r.width,zIndex:10});line.addListener('click',()=>{fitRoutes([r]);toast(r.name)});routeLines.push(line);});
 });
}
let selectedCourse='';
const nav=document.querySelector('nav');
document.querySelector('#original').textContent='전체';
document.querySelector('#videos').textContent='▶ 영상';
document.querySelector('#videos').setAttribute('aria-pressed','false');
for(const id of ['all','legacyCourse','fit'])document.querySelector('#'+id).hidden=true;
const courseControl=document.createElement('select');courseControl.id='courseSelect';courseControl.setAttribute('aria-label','코스 선택');courseControl.className='chip';nav.insertBefore(courseControl,document.querySelector('#videos'));
const categoryControl=document.querySelector('#sourceCategory');categoryControl.hidden=true;nav.append(categoryControl);
const categoryPicker=document.createElement('details');categoryPicker.id='categoryPicker';categoryPicker.innerHTML='<summary class="chip" aria-label="분류 선택">모두</summary><div class="category-options" role="group" aria-label="분류"></div>';nav.append(categoryPicker);
function updateCategoryMenu(){
 const categories=[...new Set(sourcePoints.map(p=>p.category))].filter(c=>!['영상','도시 해설가 윤주식 | 임장연구소장'].includes(c));
 if(selectedCategories!==null){selectedCategories=new Set([...selectedCategories].filter(c=>categories.includes(c)));if(categories.length&&categories.every(c=>selectedCategories.has(c)))selectedCategories=null;}
 const all=selectedCategories===null;
 categoryPicker.querySelector('summary').textContent=all?'모두 ▾':selectedCategories.size===0?'선택 없음 ▾':selectedCategories.size===1?[...selectedCategories][0]+' ▾':'분류 '+selectedCategories.size+'개 ▾';
 const box=categoryPicker.querySelector('.category-options');box.replaceChildren();
 const add=(name,checked,change)=>{const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=checked;input.onchange=()=>{change(input.checked);updateCategoryMenu();renderSource();[...box.querySelectorAll('label')].find(l=>l.textContent===name)?.querySelector('input')?.focus({preventScroll:true});};label.append(input,document.createTextNode(name));box.append(label);return input;};
 const allBox=add('모두',all,on=>{selectedCategories=on?null:new Set()});allBox.indeterminate=!all&&selectedCategories.size>0;
 categories.forEach(c=>add(c,all||selectedCategories.has(c),on=>{if(selectedCategories===null)selectedCategories=new Set(categories);if(on)selectedCategories.add(c);else selectedCategories.delete(c);}));
}
categoryPicker.addEventListener('keydown',e=>{if(e.key==='Escape'){categoryPicker.open=false;categoryPicker.querySelector('summary').focus()}});
document.addEventListener('click',e=>{if(!categoryPicker.contains(e.target))categoryPicker.open=false});
updateCategoryMenu();
const search=document.querySelector('#sourceSearch');search.placeholder='장소·주소·설명 검색';search.setAttribute('aria-label','장소·주소·설명 검색');
panel.querySelector('.course').replaceChildren(search);
const title=document.createElement('h2');title.id='resultTitle';panel.querySelector('.course').append(title);
document.querySelector('#routeSection').hidden=true;
const foot=panel.querySelector('footer');foot.replaceChildren();
const refresh=document.createElement('button');refresh.id='refreshSource';refresh.textContent='↻ 새로고침';refresh.onclick=syncSource;foot.append(refresh);
const status=document.createElement('p');status.id='syncStatus';status.setAttribute('role','status');foot.append(status);
function updateCourseOptions(){const previous=selectedCourse;courseControl.innerHTML='<option value="">코스 선택</option>'+sourceRoutes.map(r=>`<option value="${esc(r.name)}">${esc(r.name)}</option>`).join('');courseControl.value=previous;if(courseControl.selectedIndex<0){selectedCourse='';courseControl.value='';legacyVisible=false;routesVisible=true;}}
function distanceToPath(p,path){const scale=111320,cos=Math.cos(p.lat*Math.PI/180);let best=Infinity;for(let i=1;i<path.length;i++){const a={x:(path[i-1].lng-p.lng)*cos*scale,y:(path[i-1].lat-p.lat)*scale},b={x:(path[i].lng-p.lng)*cos*scale,y:(path[i].lat-p.lat)*scale},dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,-(a.x*dx+a.y*dy)/(dx*dx+dy*dy||1)));best=Math.min(best,Math.hypot(a.x+t*dx,a.y+t*dy));}return best;}
// 2026-11-22: user-confirmed additional stops; keep original source coordinates and text.
function isAdditionalCourseStop(p,r){
 return r?.name==='땅굴 코스_허준+땅굴+서울식물원'&&['[개발] 가양동 CJ 부지','LG아트센터 서울'].includes(p.name);
}
function courseMatches(p){if(!selectedCourse)return true;if(selectedCourse==='legacy')return points.some(x=>courseSource(x)===p);const r=sourceRoutes.find(r=>r.name===selectedCourse);return !p.infoOnly&&!!r&&(isAdditionalCourseStop(p,r)||r.paths.some(path=>distanceToPath(p,path)<=100));}
function fitSelection(){if(!map)return;const b=new google.maps.LatLngBounds();if(selectedCategories!==null)visibleShapes().forEach(s=>s.paths.flat().forEach(p=>b.extend(p)));(selectedCourse?numberedStops().filter(p=>!search.value.trim()||filteredSource().includes(p)):filteredSource()).filter(p=>!p.infoOnly).forEach(p=>b.extend({lat:p.lat,lng:p.lng}));if(selectedCourse)sourceRoutes.filter(r=>r.name===selectedCourse).forEach(r=>r.paths.flat().forEach(p=>b.extend(p)));if(!b.isEmpty())map.fitBounds(b,(window.CityCourseDrawer?.mapPadding()||{top:60,bottom:70,left:55,right:70}));}
courseControl.onchange=()=>{search.value="";selectedCourse=courseControl.value;legacyVisible=selectedCourse==='legacy';routesVisible=selectedCourse!=='legacy';selectedCategories=null;updateCategoryMenu();renderSource();fitSelection();};
categoryControl.onchange=()=>{renderSource();fitSelection();};
document.querySelector('#original').onclick=()=>{selectedCourse='';courseControl.value='';selectedCategories=null;updateCategoryMenu();search.value='';sourceVideoOnly=false;legacyVisible=false;routesVisible=true;document.querySelector('#videos').classList.remove('selected');document.querySelector('#videos').setAttribute('aria-pressed','false');renderSource();if(map){fitSelection()}};
document.querySelector('#videos').onclick=()=>{sourceVideoOnly=!sourceVideoOnly;document.querySelector('#videos').classList.toggle('selected',sourceVideoOnly);document.querySelector('#videos').setAttribute('aria-pressed',String(sourceVideoOnly));renderSource();fitSelection();};
document.querySelector('#about').onclick=()=>show('<div class="detailtext"><h2>사진을 눌러 보세요</h2><p>장소의 영상과 사진, 이야기가 열려요.</p><p><b>코스 선택</b>에서는 함께 걸을 길을 고를 수 있어요.<br><b>영상</b>을 누르면 영상이 있는 장소만 보여요.<br><b>분류</b>에서 맨홀·건물·맛집을 골라 보세요.</p></div>');
document.querySelector('.maphint').textContent='궁금한 사진을 눌러 보세요';
document.querySelector('#mobileList').textContent='장소 목록';
legacyVisible=false;updateCourseOptions();setSourceMode(true);syncSource();

// Refresh only while visible; returning to this tab or reconnecting checks immediately.
const checkSource=()=>{if(document.visibilityState==='visible'&&Date.now()-lastSourceAttempt>=300000)syncSource()};
setInterval(checkSource,300000);
document.addEventListener('visibilitychange',checkSource);
window.addEventListener('focus',checkSource);
window.addEventListener('online',()=>syncSource());
