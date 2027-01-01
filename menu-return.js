/* Menu navigation has a real history destination; saved user records are untouched. */
(()=>{
 const menu=document.querySelector('#leftMenu'),menuButton=document.querySelector('#siteMenuButton');
 document.querySelector('#fieldWelcome')?.remove();
 const back=document.createElement('button');back.id='menuReturn';back.type='button';back.textContent='이전 메뉴';back.setAttribute('aria-label','이전 메뉴로 돌아가기');back.hidden=true;
 document.querySelector('#appShell header').append(back);
 let origin=null,originView=null,restoring=false;
 function capture(){return {url:location.href,course:selectedCourse,categories:selectedCategories===null?null:[...selectedCategories],search:search.value,library:libraryMode,video:sourceVideoOnly,center:map?.getCenter()?.toJSON(),zoom:map?.getZoom(),list:document.querySelector('aside').classList.contains('open'),listScroll:document.querySelector('aside').scrollTop,menuScroll:menu.scrollTop}}
 function closePopovers(){for(const id of ['courseChoices','regionPicker']){const p=document.getElementById(id);if(p?.matches(':popover-open'))p.hidePopover()}document.querySelector('#compareCourses')?.setAttribute('aria-expanded','false');document.querySelector('#regionEntry')?.setAttribute('aria-expanded','false')}
 function restore(saved){if(!saved)return;restoring=true;window.CityCoach?.stop();closePopovers();window.CityCourseDrawer?.hide();window.CityReader?.dismissForFilter();history.replaceState({cityView:'map',menuReturn:saved},'',saved.url);window.CityRegionNavigation?.restoreFromURL();selectedCourse=saved.course;courseControl.value=saved.course;selectedCategories=saved.categories===null?null:new Set(saved.categories);search.value=saved.search;libraryMode=saved.library;sourceVideoOnly=saved.video;updateCategoryMenu();renderSource();const aside=document.querySelector('aside');aside.classList.toggle('open',saved.list);aside.scrollTop=saved.listScroll;if(map&&saved.center){map.setCenter(saved.center);map.setZoom(saved.zoom)}if(menu.hidden)menuButton.click();menu.scrollTop=saved.menuScroll;origin=null;back.hidden=true;restoring=false;}
 function returnMenu(){if(origin){const saved=origin;restore(saved)}else if(history.state?.menuReturn)restore(history.state.menuReturn)}
 back.onclick=returnMenu;
 window.addEventListener('city-coach-ended',()=>{if(originView==='help'&&origin&&!restoring)queueMicrotask(returnMenu)});
 menu.addEventListener('click',e=>{
  const b=e.target.closest('[data-menu-view],.toc-body button,.left-menu-more button');if(!b||restoring)return;
  origin=capture();const saved=origin;history.replaceState({...history.state,menuReturn:saved},'',saved.url);
  const view=b.dataset.menuView;originView=view;
  // Utilities already push a reader history entry. Map filters and popovers do not.
  if(!['records','community','stamps'].includes(view)){
   queueMicrotask(()=>{const afterURL=location.href,afterState=history.state;if(!['utility','place','photo','course'].includes(afterState?.cityView)||afterURL===saved.url){history.replaceState({cityView:'map',menuReturn:saved},'',saved.url);history.pushState({...afterState,menuAction:true},'',afterURL)}back.hidden=false;addPopupBack()});
  }else{back.hidden=false}
 },true);
 window.addEventListener('popstate',e=>{if(e.state?.menuReturn){const saved=e.state.menuReturn;queueMicrotask(()=>restore(saved))}else back.hidden=!origin});
 // A visible return action inside popovers remains reachable above their top layer.
 function addPopupBack(){for(const id of ['courseChoices','regionPicker']){const p=document.getElementById(id);if(!p||!origin||p.querySelector('.popup-menu-return'))continue;const b=document.createElement('button');b.type='button';b.className='popup-menu-return';b.textContent='이전 메뉴';b.onclick=returnMenu;p.prepend(b)}}
 for(const id of ['courseChoices','regionPicker']){const p=document.getElementById(id);if(p)new MutationObserver(addPopupBack).observe(p,{childList:true})}
 // Reader's own Back keeps nested photos and pages one history step apart.
 const courseBack=document.createElement('button');courseBack.type='button';courseBack.className='course-menu-return';courseBack.textContent='이전 메뉴';courseBack.hidden=true;courseBack.onclick=returnMenu;document.querySelector('.course-drawer-bar')?.prepend(courseBack);
 new MutationObserver(()=>{courseBack.hidden=!origin}).observe(document.querySelector('#courseDrawer'),{attributes:true,attributeFilter:['hidden']});
 const oldShow=show;show=function(...args){const result=oldShow(...args);if(origin&&history.state?.cityView==='utility'){document.querySelector('#readerBack').textContent='이전 화면';}return result};
})();
