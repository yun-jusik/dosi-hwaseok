/* Fold only the place reader; the source, history and media remain intact. */
(()=>{
 const toggle=document.createElement('button');toggle.id='fieldSheetToggle';toggle.type='button';toggle.setAttribute('aria-controls','detailBody');
 document.querySelector('.reader-toolbar').insertBefore(toggle,document.querySelector('#readerClose'));
 let folded=false,scroll=0;
 const phone=()=>document.documentElement.dataset.layout==='phone';
 const isPlace=()=>!!body.querySelector('.detail-heading')&&CityField.valid(activePlace);
 function sync(){
  const visible=phone()&&dialog.open&&isPlace();toggle.hidden=!visible;
  if(!visible)folded=false;
  document.body.classList.toggle('field-sheet-folded',visible&&folded);
  toggle.textContent=folded?'설명 펼치기':'설명 접고 지도 보기';toggle.setAttribute('aria-expanded',String(!folded));
 }
 function setFolded(value){
  if(value)scroll=body.scrollTop;folded=value;
  document.body.classList.toggle('reader-expanded',!folded&&phone());
  CityLayout.openReader();document.querySelector('#appShell').inert=!folded&&phone();sync();
  if(!folded)body.scrollTop=scroll;
  window.dispatchEvent(new Event('city-panel-size'));toggle.focus({preventScroll:true});
  if(folded&&map&&CityField.valid(activePlace))requestAnimationFrame(()=>{if(!folded||!dialog.open)return;const padding=CityLayout.mapPadding();if(map.getZoom()<17)map.setZoom(17);map.panTo({lat:activePlace.lat,lng:activePlace.lng});map.panBy((padding.right-padding.left)/2,(padding.bottom-padding.top)/2)});
 }
 toggle.onclick=()=>setFolded(!folded);
 const previous=openSource;openSource=function(p){const keep=folded&&phone();previous(p);scroll=0;
  if(CityField.valid(p)&&isPlace()&&!dialog.querySelector('.field-next')){const nav=document.createElement('nav');nav.className='field-next field-solo';nav.setAttribute('aria-label','장소 이동');const a=document.createElement('a');a.className='field-walk';a.href=CityField.directions(p);a.target='_blank';a.rel='noopener';a.textContent='이 장소 길찾기 ↗';nav.append(a);dialog.append(nav)}
  if(keep&&isPlace())setFolded(true);else{folded=false;sync()}
 };
 new MutationObserver(sync).observe(body,{childList:true});
 dialog.addEventListener('close',()=>{if(!dialog.open){folded=false;sync()}});
 window.addEventListener('city-layout',()=>{if(!phone()&&folded){folded=false;document.body.classList.remove('reader-expanded');document.querySelector('#appShell').inert=false;CityLayout.openReader()}sync()});sync();
})();
