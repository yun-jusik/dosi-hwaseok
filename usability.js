/* 장소 중심 탐색: 원본 기록을 바꾸지 않고 선택·복귀·저장을 연결한다. */
const entryParams=new URLSearchParams(location.hash.slice(1));
let libraryMode='', selectedPreview=null;
window.selectedPreview=null;
const memoryKey='city-personal-places-v1';
let personal={saved:[],recent:[]};
try{const p=JSON.parse(localStorage.getItem(memoryKey)||'{}');for(const k of ['saved','recent'])if(Array.isArray(p[k]))personal[k]=p[k].filter(x=>typeof x?.name==='string'&&typeof x?.key==='string').slice(0,100)}catch{}
function rememberPersonal(){try{localStorage.setItem(memoryKey,JSON.stringify(personal));return true}catch{toast('이 브라우저에 저장할 수 없습니다. 장소 링크로 보관해 주세요.');return false}}
function recordOf(p){return {key:p.key,name:p.name,lat:p.lat,lng:p.lng}}
function resolveRecord(r){return sourcePoints.find(p=>p.key===r.key)||sourcePoints.filter(p=>p.name===r.name).length===1&&sourcePoints.find(p=>p.name===r.name)||null}
function isSaved(p){return personal.saved.some(r=>resolveRecord(r)?.key===p.key)}
function toggleSaved(p){const before=personal.saved.slice();if(isSaved(p))personal.saved=personal.saved.filter(r=>resolveRecord(r)?.key!==p.key);else personal.saved.unshift(recordOf(p));if(!rememberPersonal())personal.saved=before;refreshPersonalButtons();if(selectedPreview)drawPreview();renderSource();}
const originalFiltered=filteredSource;filteredSource=function(){const data=originalFiltered();return libraryMode?data.filter(p=>personal[libraryMode].some(r=>resolveRecord(r)?.key===p.key)):data};
const oldShown=shownPlaces;shownPlaces=function(){if(libraryMode)return personal[libraryMode].map(resolveRecord).filter(Boolean).filter(p=>filteredSource().includes(p));return oldShown()};
const header=document.querySelector('header'),searchBar=document.createElement('div');searchBar.className='global-search';searchBar.innerHTML='<label for="sourceSearch" class="sr-only">장소·동네·분류 찾기</label>';search.placeholder='장소나 동네 찾기 · 맨홀, 관수동';searchBar.append(search);const searchClear=document.createElement('button');searchClear.textContent='지우기';searchClear.setAttribute('aria-label','검색어 지우기');searchBar.append(searchClear);header.append(searchBar);
function clearSearchOnly(){search.value='';search.oninput();search.focus()}
searchClear.onclick=clearSearchOnly;
const categoryHint=document.createElement('div');categoryHint.id='categoryEmptyHint';categoryHint.hidden=true;categoryHint.innerHTML='<span role="status">고른 분류가 없어요.</span><button type="button">모두 선택</button>';header.append(categoryHint);
function restoreAllCategories(){selectedCategories=null;updateCategoryMenu();renderSource();categoryPicker.querySelector('summary').focus()}
categoryHint.querySelector('button').onclick=restoreAllCategories;
const quick=document.createElement('div');quick.className='personal-tools';quick.innerHTML='<button id="savedPlaces">☆ 저장한 곳</button><button id="recentPlaces">최근 본 곳</button><button id="clearConditions" hidden>조건 지우기</button>';searchBar.append(quick);
function refreshPersonalButtons(){document.querySelector('#savedPlaces').textContent='☆ 저장 '+personal.saved.length;document.querySelector('#recentPlaces').textContent='최근 본 곳';for(const [id,mode]of [['savedPlaces','saved'],['recentPlaces','recent']])document.querySelector('#'+id).setAttribute('aria-pressed',String(libraryMode===mode));body.querySelector('#savePlace')?.replaceChildren(document.createTextNode(activePlace&&isSaved(activePlace)?'★ 저장됨 · 해제':'☆ 나중에 볼 곳 저장'))}
function setLibrary(mode){clearSelection();clearVideo();libraryMode=libraryMode===mode?'':mode;selectedCourse='';courseControl.value='';sourceVideoOnly=false;selectedCategories=null;search.value='';updateCategoryMenu();document.querySelector('aside').classList.add('open');renderSource();refreshPersonalButtons();}
document.querySelector('#savedPlaces').onclick=()=>setLibrary('saved');document.querySelector('#recentPlaces').onclick=()=>setLibrary('recent');
const mapCard=document.createElement('section');mapCard.id='placePreview';mapCard.hidden=true;mapCard.setAttribute('aria-label','선택한 장소');document.querySelector('.mapwrap').append(mapCard);
function drawPreview(){mapCard.hidden=true;document.body.classList.remove('has-preview');}
function selectPlace(p){selectedPreview=p;window.selectedPreview=p;activePlace=p;drawPreview();openSource(p);}

function clearSelection(){selectedPreview=null;window.selectedPreview=null;activePlace=null;drawPreview()}
const allClick=document.querySelector('#original').onclick;document.querySelector('#original').onclick=()=>{libraryMode='';clearSelection();allClick();history.replaceState({cityView:'map'},'',location.pathname+location.search)};
document.querySelector('#clearConditions').onclick=()=>document.querySelector('#original').click();
const previousSearch=search.oninput;search.oninput=()=>{libraryMode='';clearSelection();previousSearch();document.querySelector('aside').classList.add('open');renderSource()};
const courseChanged=courseControl.onchange;courseControl.onchange=()=>{libraryMode='';clearSelection();courseChanged();history.replaceState({cityView:'map'},'',selectedCourse?courseLink(selectedCourse):location.pathname+location.search);renderSource()};
const videoClick=document.querySelector('#videos').onclick;document.querySelector('#videos').onclick=()=>{if(dialog.open)window.CityReader?.dismissForFilter();clearSelection();videoClick();renderSource()};
categoryPicker.addEventListener('change',()=>{clearSelection();renderSource()});
document.addEventListener('click',e=>{if(!categoryPicker.contains(e.target))categoryPicker.open=false});categoryPicker.addEventListener('keydown',e=>{if(e.key==='Escape'){categoryPicker.open=false;categoryPicker.querySelector('summary').focus()}});
function courseLink(name){const u=new URL(location.href);u.search='';u.hash=new URLSearchParams({course:name}).toString();return u.href}
async function shareLink(url,title){try{if(navigator.share){await navigator.share({title,url});return}await navigator.clipboard.writeText(url);toast('링크를 복사했습니다.')}catch(e){if(e.name==='AbortError')return;show(`<div class="detailtext"><h2>링크 복사</h2><p>아래 주소를 길게 누르거나 선택해 복사하세요.</p><textarea aria-label="공유 주소" readonly>${esc(url)}</textarea><a href="${esc(url)}" target="_blank" rel="noopener">새 창에서 열기 ↗</a></div>`)}}
function sourceField(text,label){const m=String(text||'').match(new RegExp('(?:^|\\n)\\s*\\[?'+label+'\\]?\\s*[:：]\\s*([^\\n<]+)'));return m?m[1].trim():'원본에 별도 기록 없음'}
function routeLength(r){let sum=0;for(const path of r.paths)for(let i=1;i<path.length;i++)sum+=Math.hypot((path[i].lat-path[i-1].lat)*111320,(path[i].lng-path[i-1].lng)*111320*Math.cos(path[i].lat*Math.PI/180));return sum}
const courseOriginal=courseSummary;courseSummary=function(){courseOriginal();const card=document.querySelector('#courseSummary');if(!selectedCourse)return;const r=currentRoute();if(!r)return;const heading=document.createElement('h3');heading.textContent=r.name;card.prepend(heading);const extra=document.createElement('div');extra.className='course-utilities';extra.innerHTML=`<p>원본에 그린 선: 약 ${(routeLength(r)/1000).toFixed(1)}km<br>실제 보행 거리·시간: 현장 확인 전<br>계단·언덕·쉼터: ${esc(sourceField(r.text,'걷기 안내'))}</p><button data-share-course>이 코스 공유</button>${sourceRoutes.length>1?'<button data-compare>코스 비교</button>':''}`;card.append(extra);extra.querySelector('[data-share-course]').onclick=()=>shareLink(courseLink(r.name),r.name);extra.querySelector('[data-compare]')?.addEventListener('click',()=>{show(`<div class="detailtext"><h2>코스 비교</h2><p>선 길이는 원본 지도에 그린 선의 길이입니다. 실제 보행 거리·시간과 다를 수 있습니다.</p>${sourceRoutes.map(x=>`<section class="compare-course"><h3>${esc(x.name)}</h3><dl><dt>지도 선 길이</dt><dd>약 ${(routeLength(x)/1000).toFixed(1)}km</dd><dt>걷기 안내</dt><dd>${esc(sourceField(x.text,'걷기 안내'))}</dd><dt>소요 시간·시작역</dt><dd>${esc(sourceField(x.text,'소요 시간'))} / ${esc(sourceField(x.text,'시작역'))}</dd></dl><a href="${esc(courseLink(x.name))}">이 코스 선택</a></section>`).join('')}</div>`);});};
const openBeforeUX=openSource;openSource=function(p){openBeforeUX(p);selectedPreview=p;window.selectedPreview=p;drawPreview();personal.recent=[recordOf(p),...personal.recent.filter(r=>r.key!==p.key&&r.name!==p.name)].slice(0,20);rememberPersonal();
 const save=document.createElement('button');save.id='savePlace';save.onclick=()=>toggleSaved(p);body.querySelector('.place-actions').append(save);refreshPersonalButtons();
 const sources=body.querySelector('#reader-sources'),meta=document.createElement('details');meta.className='record-provenance';meta.innerHTML=`<summary>기록 날짜·원본 제목 확인</summary><dl><dt>원본 제목</dt><dd>${esc(p.name)}</dd><dt>현장 확인일</dt><dd>${esc(sourceField(p.text,'현장 확인일'))}</dd><dt>사진 촬영일</dt><dd>${esc(sourceField(p.text,'사진 촬영일'))}</dd><dt>기록일</dt><dd>${esc(sourceField(p.text,'기록일'))}</dd><dt>자료 발행일</dt><dd>${esc(sourceField(p.text,'자료 발행일'))}</dd><dt>원본 연결 확인</dt><dd data-source-time></dd></dl><p>연결 확인 시각은 촬영일이나 현장 확인일이 아닙니다. 날짜·방향 정보는 원본에 적힌 경우만 표시합니다.</p></details>`;sources.append(meta);updateSourceTime();
 body.querySelectorAll('.story-photo figcaption').forEach((cap,i)=>{cap.textContent=`현장 사진 ${i+1} / ${p.images.length} · `+sourceField(p.text,'사진 '+(i+1)+' 설명')});
 const next=numberedStops(),i=next.findIndex(x=>x.key===p.key);if(i>=0&&next[i+1]){const target=next[i+1],a=document.createElement('a');a.className='next-directions';a.textContent='다음 장소까지 도보 길찾기 ↗';a.href=CityField.directions(target,p);a.target='_blank';a.rel='noopener';body.querySelector('.course-next')?.append(a);}
};
function updateSourceTime(){const node=body.querySelector('[data-source-time]');if(node)node.textContent=window.sourceCheckedAt?new Date(window.sourceCheckedAt).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})+' (한국시간)':'최신 연결 미확인 · 저장본일 수 있음'}
window.addEventListener('source-checked',updateSourceTime);
const renderBeforeUX=renderSource;renderSource=function(){renderBeforeUX();refreshPersonalButtons();const has=!!(selectedCourse||sourceVideoOnly||selectedCategories!==null||libraryMode);document.querySelector('#clearConditions').hidden=!has;searchClear.hidden=!search.value;categoryHint.hidden=selectedCategories===null||selectedCategories.size!==0;
 document.querySelector('#videos').textContent=sourceVideoOnly?'▶ 영상 켜짐 ×':'▶ 영상';
 document.querySelector('#original').textContent='전체';const sum=categoryPicker.querySelector('summary');sum.textContent=selectedCategories===null?'분류 · 모두':selectedCategories.size===1?categoryName([...selectedCategories][0]):'분류 · '+selectedCategories.size+'개';
 if(libraryMode)document.querySelector('#resultTitle').textContent=(libraryMode==='saved'?'저장한 곳':'최근 본 곳')+' '+shownPlaces().length+'곳';
 const empty=document.querySelector('#sourceList .empty');if(empty&&sourceReady){empty.textContent=libraryMode==='saved'?'저장한 장소가 없어요. 장소를 열고 ☆ 저장을 눌러 보세요.':libraryMode==='recent'?'아직 읽은 장소가 없어요. 지도에서 장소를 골라 보세요.':search.value?'검색 결과가 없어요. 짧은 장소명이나 동네 이름으로 찾아보세요.':'현재 화면에 맞는 장소가 없어요.';if(search.value){const resetSearch=document.createElement('button');resetSearch.textContent='검색어 지우기';resetSearch.onclick=clearSearchOnly;empty.append(document.createElement('br'),resetSearch)}const b=document.createElement('button');b.textContent=has?'모든 조건 지우고 전체 보기':'모든 장소 위치 보기';b.onclick=()=>{document.querySelector('#original').click();document.querySelector('aside').classList.add('open');renderSource()};empty.append(document.createElement('br'),b);}
};
let bootCourse=window.entryCourse||entryParams.get('course');
const beforeCourseOptions=updateCourseOptions;updateCourseOptions=function(){if(bootCourse&&sourceRoutes.some(r=>r.name===bootCourse))selectedCourse=bootCourse;beforeCourseOptions()};
function applyCourseLink(name){if(!sourceReady)return false;if(!sourceRoutes.some(r=>r.name===name)){toast('원본에서 변경되거나 삭제된 코스입니다.');return true}selectedCourse=name;courseControl.value=name;routesVisible=true;legacyVisible=false;renderSource();fitSelection();return true}
window.addEventListener('source-updated',()=>{if(bootCourse&&applyCourseLink(bootCourse))bootCourse=null;if(selectedPreview){const next=resolveRecord(recordOf(selectedPreview));selectedPreview=next;window.selectedPreview=next;drawPreview()}renderSource()});
window.addEventListener('hashchange',()=>{if(['utility','photo','experience'].includes(history.state?.cityView))return;const h=new URLSearchParams(location.hash.slice(1)),name=h.get('course');if(name&&!h.has('place')){if(dialog.open)dialog.close();document.body.classList.remove('reading');applyCourseLink(name)}});
window.addEventListener('popstate',()=>{const h=new URLSearchParams(location.hash.slice(1)),name=h.get('course');if(name&&name!==selectedCourse)applyCourseLink(name);else if(!name&&selectedCourse){selectedCourse='';courseControl.value='';renderSource()}});
panel.querySelector('footer').hidden=true;

if(bootCourse&&applyCourseLink(bootCourse))bootCourse=null;renderSource();
