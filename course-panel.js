/* A course is its own history view, with progressively disclosed field tools. */
(()=>{
 const M=CityJourneyModel,J=CityJourney,compact={get matches(){return document.body.classList.contains('course-expanded')}},shell=document.querySelector('#appShell');
 const drawer=document.createElement('section');drawer.id='courseDrawer';drawer.hidden=true;drawer.setAttribute('aria-label','코스 상세');drawer.setAttribute('role','dialog');
 drawer.innerHTML='<div class="course-drawer-bar"><b>코스</b><button type="button" aria-label="코스 창 닫기">×</button></div><div class="course-drawer-content"></div>';
 document.body.append(drawer);const content=drawer.lastElementChild,card=document.querySelector('#courseSummary'),closeButton=drawer.querySelector('button');content.append(card);
 const reopen=document.createElement('button');reopen.id='courseReopen';reopen.textContent='코스 보기';reopen.hidden=true;panel.querySelector('.course').append(reopen);
 let lastCourse=null,opener=null,signature='',boot=window.entryCourse&&!new URLSearchParams(location.hash.slice(1)).has('place'),initialPlace=!!new URLSearchParams(location.hash.slice(1)).get('place');
 // reader retains the entry-place marker even while its data loads.
 initialPlace=initialPlace||!!window.entryPlace;
 function accessibility(){const modal=!drawer.hidden&&compact.matches;drawer.setAttribute('aria-modal',String(modal));shell.inert=modal;}
 function hide(restoreFocus=false){cancelAnimationFrame(fitFrame);drawer.hidden=true;document.body.classList.remove('course-open','course-expanded');accessibility();if(restoreFocus){const target=opener?.isConnected&&!drawer.contains(opener)?opener:reopen.hidden?courseControl:reopen;target?.focus({preventScroll:true})}}
 function open({record=true,focus=true,fit=true}={}){if(!currentRoute()||window.initialUsagePending||dialog.open)return;if(drawer.hidden)opener=document.activeElement;
  if(record&&history.state?.cityView!=='course')history.pushState({cityView:'course',course:selectedCourse},'',courseLink(selectedCourse));
  if(window.CityViewport?.mode!=='desktop')document.querySelector('aside').classList.remove('open');drawer.hidden=false;document.body.classList.add('course-open');accessibility();if(fit&&map){if(document.documentElement.dataset.layout==='phone')fitPhoneCourse();else fitSelection();}if(focus)closeButton.focus({preventScroll:true});
 }
 function closeDrawer(){if(history.state?.cityView==='course')history.back();else hide(true)}
 closeButton.onclick=closeDrawer;reopen.onclick=()=>open();
 window.addEventListener('city-layout',accessibility);window.addEventListener('city-panel-size',accessibility);
 // Fit only after an explicit course open/change or an expand/collapse action.
 // Viewport height changes must preserve the user's pan and zoom.
 let fitFrame=0,lastExpanded=compact.matches;
 function fitPhoneCourse(){
  cancelAnimationFrame(fitFrame);
  fitFrame=requestAnimationFrame(()=>{
   if(!drawer.hidden&&selectedCourse&&map&&document.documentElement.dataset.layout==='phone'&&!compact.matches&&!document.querySelector('#detail').open)fitSelection();
  });
 }
 window.addEventListener('city-panel-size',()=>{
  const expanded=compact.matches;
  if(expanded===lastExpanded)return;
  lastExpanded=expanded;
  if(expanded)cancelAnimationFrame(fitFrame);else fitPhoneCourse();
 });

 drawer.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeDrawer();return}if(e.key!=='Tab'||!compact.matches)return;const all=[...drawer.querySelectorAll('button,a[href],input,select,textarea,summary,[tabindex="0"]')].filter(x=>!x.disabled&&x.getClientRects().length);if(!all.length)return;const first=all[0],last=all.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}});
 const section=(id,title)=>{const d=document.createElement('details');d.className='course-section';d.dataset.courseSection=id;const s=document.createElement('summary');s.textContent=title;d.append(s);return d};
 function courseDescription(raw){
  const doc=new DOMParser().parseFromString(raw||'','text/html');
  doc.querySelectorAll('script,style,iframe,object,template').forEach(node=>node.remove());
  doc.querySelectorAll('br').forEach(node=>node.replaceWith('\n'));
  doc.querySelectorAll('p,div,section,li,h1,h2,h3,h4,blockquote').forEach(node=>node.append('\n\n'));
  const text=doc.body.textContent.trim();if(!text)return null;
  const description=section('description','코스 설명 전체 읽기');
  const body=document.createElement('div');body.className='course-description';
  for(const paragraph of text.split(/\n\s*\n/).filter(p=>p.trim())){const p=document.createElement('p');p.textContent=paragraph.trim();body.append(p)}
  description.append(body);return description;
 }
 function startContext(route,stops,original){const first=stops[0];if(!first)return null;const d=displayPlace(first),station=M.field(route.text,'시작역'),exit=M.field(route.text,'출구');return {first,title:d.title,address:d.address||'',finding:M.field(first.text,'찾는 법'),station:station+(station&&exit?' '+exit:''),originalStart:!!original[0]&&original[0].key===first.key};}
 const previous=courseSummary;courseSummary=function(){reopen.hidden=!selectedCourse;const r=currentRoute();
  if(!r){if(lastCourse!==null)previous();hide();lastCourse=null;signature='';return}
  const stops=numberedStops(),cfg=J.config(),sig=JSON.stringify([r,stops.map(p=>[p.key,p.name,p.image,p.text,p.images]),cfg]);
  if(sig===signature){maybeBoot();return}signature=sig;
  const expanded=new Set([...card.querySelectorAll('details[open][data-course-section]')].map(d=>d.dataset.courseSection)),scroll=content.scrollTop;
  const active=card.contains(document.activeElement)?[...document.activeElement.attributes].find(a=>a.name.startsWith('data-')):null;
  previous();card.querySelector('.trail-intro')?.remove();card.querySelector('.journey-count')?.remove();
  const theme=card.querySelector('.trail-theme'),info=card.querySelector('.trail-info'),heading=card.querySelector('h3');if(theme)heading.after(theme);if(info)theme?.after(info);
  const description=courseDescription(r.text);if(description)(theme||heading).after(description);
  const metrics=info?.querySelector('.trail-metrics'),details=section('facts','출발 전 확인'),tools=section('tools','기록 · 다운로드'),outline=section('stops','어디를 가나요? · '+stops.length+'곳');
  if(metrics){const minor=document.createElement('div');minor.className='trail-metrics';[...metrics.children].slice(2).forEach(x=>minor.append(x));details.append(minor)}
  card.querySelectorAll('.journey-kicker,.journey-facts,.trail-note,.trail-direction,[data-t-motion],.trail-updated').forEach(x=>details.append(x));
  const more=card.querySelector('.journey-more');if(more){[...more.children].filter(x=>x.tagName!=='SUMMARY').forEach(x=>(x.tagName==='BUTTON'?tools:details).append(x));more.remove()}
  card.querySelectorAll('.trail-downloads,.trail-social').forEach(x=>tools.append(x));
  const foot=document.querySelector('#trailFooter');if(foot)tools.append(foot);
  const last=M.resolve(cfg.last,stops),main=card.querySelector('.journey-main'),mainButton=main?.querySelector('button');
  if(mainButton){const progress=J.currentProgress?.(),continuing=progress&&['active','paused'].includes(progress.status);delete mainButton.dataset.jOpen;mainButton.removeAttribute('data-j-begin');mainButton.removeAttribute('data-j-continue');mainButton.setAttribute(continuing?'data-j-continue':'data-j-begin','');mainButton.textContent=continuing?'이어서 걷기 · '+(progress.index+1)+'번':progress?.status==='complete'?'처음부터 다시 보기':'걷기 시작';if(progress?.status==='complete'){const done=document.createElement('p');done.className='course-progress-state';done.setAttribute('role','status');done.textContent='둘러보기 완료 · 본 곳 '+progress.done.length+'곳'+(progress.skipped.length?' · 건너뛴 곳 '+progress.skipped.length+'곳':'');main.before(done)}}
  const start=main?.querySelector('a');if(start){start.textContent='출발점 찾아가기 ↗';start.classList.add('course-start')}
  const edit=card.querySelector('[data-j-edit]');if(edit){edit.textContent='갈 곳 고르기 · 순서 바꾸기';edit.classList.add('course-choose');card.querySelector('.journey-secondary')?.after(edit)}
  const save=card.querySelector('[data-j-save]');if(save)save.textContent=cfg.saved?'★ 저장됨':'☆ 저장';
  tools.querySelector('[data-j-export]')?.remove();
  const gpx=tools.querySelector('[data-t-gpx]');if(gpx)gpx.textContent='↓ 원래 경로 GPX';
  const carry=document.createElement('button');carry.type='button';carry.dataset.offlineOpen='';carry.onclick=()=>window.CityOfflineGuide?.open();carry.textContent='코스 챙겨가기 · 글과 사진';tools.prepend(carry);
  if(cfg.custom&&metrics){const originalMetrics=metrics.cloneNode(true);originalMetrics.classList.add('original-route-metrics');const label=document.createElement('p');label.className='trail-note';label.textContent='참고 · 원래 지도 경로';details.prepend(label,originalMetrics);metrics.innerHTML='<div><small>내가 고른 곳</small><b>'+stops.length+'곳</b></div><div><small>새 이동 거리·시간</small><b>확인 전</b></div>';const note=document.createElement('p');note.className='course-plan-note';note.textContent='장소 순서만 바뀌어요. 길찾기는 각 장소에서 열어 주세요.';details.prepend(note)}
  const count=document.createElement('p');count.className='course-stop-count';const basis=J.base();count.textContent=!stops.length?'경로 기록 · 지점 연결 준비 중':'방문 장소 '+stops.length+'곳 · 첫 장소에서 시작해 마지막 장소에서 마칩니다.';if(!cfg.custom)metrics?.after(count);
  const safety=M.field(r.text,'주의사항');if(safety){const note=document.createElement('p');note.className='course-caution';note.textContent='출발 전 · '+safety;main?.before(note)}
  const startData=startContext(r,stops,J.base().stops),startInfo=startData?section('start','출발 장소 확인'):null;
  if(startData){const note=document.createElement('p');note.className='course-start-note';note.textContent='출발 · '+startData.title;main?.after(note);const intro=document.createElement('p');intro.textContent=startData.title+(startData.address?' · '+startData.address:'');startInfo.append(intro);if(startData.finding){const finding=document.createElement('p');finding.textContent='찾는 법 · '+startData.finding;startInfo.append(finding)}if(startData.first.image){startInfo.insertAdjacentHTML('beforeend',`<div class="course-photo-strip"><button data-j-open="${esc(startData.first.key)}">${sourceImg(startData.first)}<span>현장 사진 · 장소 정보 보기</span></button></div><p class="trail-note">장소를 살펴보는 사진이에요. 정확히 서야 할 위치를 확인한 사진은 아닙니다.</p>`)}const view=document.createElement('button');view.dataset.jOpen=startData.first.key;view.textContent='첫 장소 정보 보기';startInfo.append(view);if(startData.station){const station=document.createElement('p');station.className='course-start-note';station.textContent=(startData.originalStart?'출발역 안내 · ':'원래 코스 출발 안내 · ')+startData.station;(startData.originalStart?startInfo:details).append(station)}}
  outline.insertAdjacentHTML('beforeend','<ol class="course-outline">'+stops.map((p,i)=>`<li><button data-j-open="${esc(p.key)}"><span>${i+1}</span><b>${esc(displayPlace(p).title)}</b>${p.category==='맛집'?'<small>선택 · 가게와 먹거리</small>':p.videos.length?'<small>▶ 영상</small>':''}</button></li>`).join('')+'</ol>');
  if(last&&stops[0])outline.insertAdjacentHTML('beforeend',`<button data-j-open="${esc(stops[0].key)}" class="course-restart">1번 장소 미리 보기</button>`);
  const photos=stops.filter(p=>p.image).slice(0,6);if(photos.length){const gallery=section('photos','사진으로 미리 보기');gallery.insertAdjacentHTML('beforeend','<div class="course-photo-strip">'+photos.map(p=>`<button data-j-open="${esc(p.key)}">${sourceImg(p)}<span>${esc(displayPlace(p).title)}</span></button>`).join('')+'</div>');card.append(gallery)}
  const share=card.querySelector('[data-j-share]');if(share)share.textContent='공유';
  if(startInfo)card.append(startInfo);card.append(outline,details,tools);for(const d of card.querySelectorAll('details[data-course-section]'))d.open=lastCourse===selectedCourse&&expanded.has(d.dataset.courseSection);
  if(active){const target=[...card.querySelectorAll('button')].find(b=>b.hasAttribute(active.name)&&b.getAttribute(active.name)===active.value);target?.focus({preventScroll:true})}
  content.scrollTop=lastCourse===selectedCourse?scroll:0;lastCourse=selectedCourse;maybeBoot();
 };
 function maybeBoot(){if(boot&&selectedCourse===window.entryCourse&&!initialPlace&&!window.initialUsagePending&&!dialog.open){boot=false;queueMicrotask(()=>open())}}
 const beforeOpen=openSource;openSource=function(p){hide();beforeOpen(p)};
 const beforeShow=show;show=function(html){hide();beforeShow(html)};
 courseControl.addEventListener('change',()=>{boot=false;if(selectedCourse)open();else hide()});
 window.addEventListener('popstate',e=>{if(e.state?.cityView==='course'&&e.state.course===selectedCourse)open({record:false,fit:false});else hide(e.state?.cityView==='map')});
 const oldCourse=applyCourseLink;applyCourseLink=function(name){const ok=oldCourse(name);return ok};
 window.CityCourseDrawer={open,hide,mapPadding(){return window.CityLayout?.mapPadding()||{top:50,bottom:70,left:30,right:30}}};
 courseSummary();
})();
