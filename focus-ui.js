/* Focused navigation: preserve existing handlers, source records and history. */
(()=>{
 document.body.classList.add('focus-ui');
 const header=document.querySelector('#appShell header'),nav=document.querySelector('#appShell nav'),menu=document.createElement('div'),menuButton=document.createElement('button');
 menu.id='siteMenu';menu.setAttribute('popover','auto');menu.setAttribute('aria-label','안내와 내 기록');menuButton.id='siteMenuButton';menuButton.type='button';menuButton.textContent='더보기';menuButton.setAttribute('aria-controls',menu.id);menuButton.setAttribute('aria-expanded','false');header.append(menuButton);document.body.append(menu);
 const title=document.createElement('p');title.className='menu-title';title.textContent='도시화석 지도';menu.append(title);
 const actions=document.querySelector('.header-actions');menu.append(actions);
 const products=header.querySelector('a[href="/jongno-products.html"]');if(products){products.removeAttribute('style');products.textContent='무료 코스 · 동행 답사 안내';actions.prepend(products);}
 const searchBar=header.querySelector('.global-search'),searchToggle=document.createElement('button');searchBar.id='mapSearchBar';searchToggle.id='mapSearchToggle';searchToggle.type='button';searchToggle.textContent='검색';searchToggle.setAttribute('aria-controls',searchBar.id);header.append(searchToggle);
 function searchOpen(open,focus=false){header.classList.toggle('search-open',open);searchToggle.setAttribute('aria-expanded',String(open));searchToggle.textContent=open?'닫기':'검색';if(focus)(open?search:searchToggle).focus();}
 searchToggle.onclick=()=>searchOpen(!header.classList.contains('search-open'),true);searchBar.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();searchOpen(false,true);}});searchOpen(!!search.value);
 const personal=document.createElement('div');personal.className='menu-personal';menu.append(personal);for(const id of ['savedPlaces','recentPlaces','original'])personal.append(document.getElementById(id));document.getElementById('original').textContent='전체 지도';
 const isOpen=()=>menu.matches(':popover-open');function position(){if(!isOpen())return;const r=menuButton.getBoundingClientRect(),w=Math.min(340,innerWidth-24);Object.assign(menu.style,{left:Math.max(12,r.right-w)+'px',top:r.bottom+8+'px',width:w+'px',maxHeight:Math.max(100,innerHeight-r.bottom-24)+'px'})}
 menuButton.onclick=()=>{if(isOpen())menu.hidePopover();else{categoryPicker.open=false;const c=document.querySelector('#courseChoices');if(c.matches(':popover-open'))c.hidePopover();menu.showPopover();position()}};
 menu.addEventListener('toggle',()=>menuButton.setAttribute('aria-expanded',String(isOpen())));
 menu.addEventListener('click',e=>{if(e.target.closest('button,a')&&isOpen())menu.hidePopover()});window.addEventListener('resize',position);
 const hint=document.createElement('p');hint.id='mapStartHint';hint.textContent='윤주식의 사진과 기록을 따라, 동네를 보는 시선을 만나보세요. 코스에서 장소 하나를 골라 시작합니다.';menu.insertBefore(hint,actions);
 const resume=document.createElement('button');resume.id='resumePlace';resume.type='button';resume.hidden=true;nav.append(resume);let lastPlace=null;
 function updateResume(){const p=lastPlace&&sourcePoints.find(x=>x.key===lastPlace.key);resume.hidden=!p||lastPlace.course!==selectedCourse;hint.hidden=false;if(p){resume.textContent='보던 장소 · '+displayPlace(p).title+' →';resume.setAttribute('aria-label',displayPlace(p).title+' · 읽던 위치에서 다시 보기')}}
 resume.onclick=()=>{const p=sourcePoints.find(x=>x.key===lastPlace?.key);if(p){const scroll=lastPlace.scroll;openSource(p);CityReader.restoreScroll(scroll)}};
 body.addEventListener('scroll',()=>{if(lastPlace&&body.querySelector('.detail-heading')&&activePlace?.key===lastPlace.key)lastPlace.scroll=body.scrollTop},{passive:true});
 document.querySelector('#sourceSearch').placeholder='동네나 장소 검색';
 document.querySelector('.mapwrap').setAttribute('aria-label','도시화석 장소 지도');
 const originalRender=renderSource;renderSource=function(){originalRender();updateResume();};
 // A place, photo or saved-list document is a real modal, independent of map controls.
 const detail=document.querySelector('#detail');
 CityLayout.openReader=function(){const expanded=document.body.classList.contains('reader-expanded');if(detail.open&&detail.matches(':modal')!==expanded)detail.close();if(!detail.open)expanded?detail.showModal():detail.show();detail.setAttribute('aria-modal',String(expanded));};
 const oldOpen=openSource;openSource=function(p){document.body.classList.toggle('reader-expanded',document.documentElement.dataset.layout==='phone');oldOpen(p);lastPlace={key:p.key,course:selectedCourse,scroll:body.scrollTop};updateResume()};
 // The mobile course panel already has history, Escape and focus trapping. Use that mode by default.
 const drawer=document.querySelector('#courseDrawer');let lastHidden=drawer.hidden;
 function courseMode(){if(!drawer.hidden&&document.documentElement.dataset.layout==='phone'){/* 휴대폰: 코스는 지도 위 반 화면으로 열고, '크게 보기'를 누를 때만 전체 화면 */if(lastHidden){document.body.classList.remove('course-expanded');drawer.removeAttribute('aria-modal');document.querySelector('#appShell').inert=false;window.dispatchEvent(new Event('city-panel-size'));drawer.querySelector('.course-drawer-bar button[aria-label]')?.focus({preventScroll:true});}}else if(drawer.hidden&&lastHidden!==drawer.hidden&&!detail.open){document.querySelector('#compareCourses').focus({preventScroll:true})}lastHidden=drawer.hidden;}
 new MutationObserver(courseMode).observe(drawer,{attributes:true,attributeFilter:['hidden']});window.addEventListener('city-layout',courseMode);
 // Lift an explicit original perspective, without writing an interpretation for missing records.
 function perspective(p){if(window.CityPlaceAudit?.[p.name]?.unverified)return '';return publicText(String(p.text||'')).match(/\[다른 시야로 보기\]\s*([^]*?)(?=\[[^\]]+\]|$)/)?.[1].trim()||'';}
 function placePerspective(){const heading=body.querySelector('.detail-heading');if(!heading)return;const section=[...body.querySelectorAll('.story-block')].find(s=>s.querySelector('h3')?.textContent==='다른 시야로 보기');if(!section||section.classList.contains('perspective-first'))return;
 section.classList.add('perspective-first');section.querySelector('h3').textContent='이 장소를 보는 시선';const source=document.createElement('small');source.className='perspective-source';source.textContent='원문 · 다른 시야로 보기';section.append(source);heading.after(section);
 }
 // Put the places before optional record-management tools, without deleting them.
 const previousSummary=courseSummary;courseSummary=function(){previousSummary();const card=document.querySelector('#courseSummary'),stops=card.querySelector('[data-course-section="stops"]');if(!stops)return;
 stops.open=true;const main=card.querySelector('.journey-main');if(main)main.after(stops);
 let more=card.querySelector('.focus-course-more');if(!more){more=document.createElement('details');more.className='focus-course-more';more.innerHTML='<summary>저장·공유·기록과 자료</summary>';card.append(more)}
 for(const node of [...card.children]){if(node===more||node===stops||node.dataset.courseSection==='description')continue;if(node.matches('.start-ready,.journey-secondary,.course-choose,.course-start-note,.course-section,.course-reading-links,.course-email,.course-offer'))more.append(node)}
 card.querySelector('.course-perspective')?.remove();const point=numberedStops().find(p=>perspective(p));if(point){const why=document.createElement('section');why.className='course-perspective';const title=document.createElement('h4');title.textContent='코스에서 만날 시선';const quote=document.createElement('p');quote.textContent=perspective(point);const source=document.createElement('button');source.type='button';source.textContent=displayPlace(point).title+' · 원문과 사진 보기 →';source.onclick=()=>openSource(sourcePoints.find(p=>p.key===point.key)||point);why.append(title,quote,source);const theme=card.querySelector('.trail-theme');(theme||card.querySelector('h3'))?.after(why);}
 const primary=main?.querySelector('[data-j-begin]');if(primary)primary.textContent='첫 장소 살펴보기';
 };
 // Photograph-specific chrome, updated on both open and browser Back.
 function readerMode(){placePerspective();const photo=!!body.querySelector('.photo-view');detail.classList.toggle('photo-reader',photo);if(photo){body.querySelector('.photo-stage')?.setAttribute('aria-label','사진 · 아래 확대 버튼으로 크게 보고 스크롤하여 이동');const h=body.querySelector('.photo-view h2');if(h)document.querySelector('#readerLabel').textContent=h.textContent;}}
 new MutationObserver(readerMode).observe(body,{childList:true});readerMode();courseSummary();courseMode();updateResume();
})();
