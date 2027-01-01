/* One layout policy uses the visible viewport, including zoomed in-app browsers. */
(()=>{
 const html=document.documentElement,shell=document.querySelector('#appShell'),list=document.querySelector('aside'),detail=document.querySelector('#detail'),drawer=document.querySelector('#courseDrawer'),mapArea=document.querySelector('.mapwrap');
 const mode=()=>html.dataset.layout||'phone';
 const toggle=document.createElement('button');toggle.id='listToggle';toggle.setAttribute('aria-controls','sourcePanel');mapArea.append(toggle);
 function sync(){const visible=list.classList.contains('open');document.body.classList.toggle('list-visible',visible);toggle.textContent=visible?'목록 접기':'☷ 목록 보기';toggle.setAttribute('aria-expanded',String(visible));document.querySelector('#readerExpand').textContent=document.body.classList.contains('reader-expanded')?'지도와 함께':'크게 읽기';document.querySelector('#courseExpand').textContent=document.body.classList.contains('course-expanded')?'지도와 함께':'크게 보기';shell.inert=document.body.classList.contains('reader-expanded')||document.body.classList.contains('course-expanded');}
 function openReader(){const expanded=document.body.classList.contains('reader-expanded');if(detail.open&&detail.matches(':modal')!==expanded){const scroll=body.scrollTop;detail.close();expanded?detail.showModal():detail.show();body.scrollTop=scroll}else if(!detail.open)expanded?detail.showModal():detail.show();}
 function mapPadding(){const box=document.querySelector('#map').getBoundingClientRect();let right=24,bottom=55,left=24;for(const el of [drawer,detail,list]){if(!el||!el.getClientRects().length||el.hidden)continue;const r=el.getBoundingClientRect();if(r.right<=box.left||r.left>=box.right||r.bottom<=box.top||r.top>=box.bottom)continue;if(mode()==='phone'){bottom=Math.max(bottom,box.bottom-r.top+12)}else if(el===list){left=Math.max(left,r.right-box.left+12)}else{right=Math.max(right,box.right-r.left+12)}}return {top:35,bottom:Math.min(bottom,Math.max(55,box.height-140)),left:Math.min(left,Math.max(24,box.width-220)),right:Math.min(right,Math.max(24,box.width-220))};}
 window.CityLayout={openReader,mapPadding};
 function expansion(button,id,panelClass){button.id=id;button.type='button';button.onclick=()=>{document.body.classList.toggle(panelClass);if(id==='readerExpand')openReader();window.dispatchEvent(new Event('city-panel-size'));sync();};}
 const readerExpand=document.createElement('button');expansion(readerExpand,'readerExpand','reader-expanded');document.querySelector('.reader-toolbar').insertBefore(readerExpand,document.querySelector('#readerHelp'));
 const courseExpand=document.createElement('button');expansion(courseExpand,'courseExpand','course-expanded');drawer.querySelector('.course-drawer-bar').insertBefore(courseExpand,drawer.querySelector('.course-drawer-bar button'));
 // Keep desktop list visibility when opening a point; narrow layouts use one panel.
 const previousOpen=openSource;openSource=function(p){const keep=mode()==='desktop'&&list.classList.contains('open');previousOpen(p);if(keep)list.classList.add('open');sync();if(map&&!p.infoOnly){const padding=mapPadding();map.setCenter({lat:p.lat,lng:p.lng});map.panBy((padding.right-padding.left)/2,(padding.bottom-padding.top)/2);}};
 toggle.onclick=()=>{const next=!list.classList.contains('open');if(next&&mode()!=='desktop'){if(detail.open)CityReader.dismissForFilter();CityCourseDrawer.hide();if(history.state?.cityView==='course')history.replaceState({cityView:'map'},'',location.href);}list.classList.toggle('open',next);sync();if(next)list.querySelector('.list-close').focus({preventScroll:true});};
 list.querySelector('.list-close').onclick=()=>{list.classList.remove('open');sync();toggle.focus({preventScroll:true});};
 const oldMapButton=document.querySelector('#mobileList');oldMapButton.onclick=toggle.onclick;
 let previousMode;
 function layout(){if(previousMode!==mode()){list.classList.toggle('open',mode()==='desktop');previousMode=mode();}sync();if(detail.open)openReader();}
 window.addEventListener('city-layout',layout);
 new MutationObserver(()=>{sync();}).observe(list,{attributes:true,attributeFilter:['class']});
 new MutationObserver(()=>{if(!detail.open){document.body.classList.remove('reader-expanded');sync();}}).observe(detail,{attributes:true,attributeFilter:['open']});
 layout();
})();
