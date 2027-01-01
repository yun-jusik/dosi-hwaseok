/* The next action stays near the content; saved courses and places share one entry. */
(()=>{
 const J=CityJourney;
 function savedCourseMeta(r){const cfg=J.config(r.name);return cfg.custom?'내가 고른 '+J.stopsFor(r.name).length+'곳 · 이동 거리 확인 전':'원래 지도 경로 약 '+(routeLength(r)/1000).toFixed(1)+' km'}
 function savedHub(){const courses=J.savedCourses(),places=personal.saved.map(resolveRecord).filter(Boolean);J.utility(`<div class="detailtext saved-hub"><h2>저장한 코스와 장소</h2><p class="trail-note">이 브라우저에 저장됩니다. 다른 기기에서도 보려면 링크를 공유해 두세요.</p><h3>코스 ${courses.length}</h3>${courses.length?courses.map(r=>`<button data-j-course="${esc(r.name)}"><b>${esc(r.name)}</b><small>${savedCourseMeta(r)}</small></button>`).join(''):'<p>코스에서 ☆ 저장을 누르면 여기에 모입니다.</p>'}<h3>장소 ${places.length}</h3>${places.length?places.map(p=>`<button data-comfort-place="${esc(p.key)}"><b>${esc(displayPlace(p).title)}</b><small>${esc(displayPlace(p).address||categoryName(p.category))}</small></button>`).join(''):'<p>장소에서 ☆ 저장을 눌러 보세요.</p>'}</div>`)}
 document.querySelector('#savedPlaces').onclick=savedHub;
 const refresh=refreshPersonalButtons;refreshPersonalButtons=function(){refresh();const button=document.querySelector('#savedPlaces'),n=personal.saved.length+J.savedCourses().length;button.textContent='☆ 저장 '+n;button.setAttribute('aria-pressed','false')};refreshPersonalButtons();
 const originalOpen=openSource;openSource=function(p){originalOpen(p);const jumps=body.querySelector('.reader-jumps'),listen=body.querySelector('[data-j-speak]');if(listen&&jumps){listen.textContent='▷ 설명 듣기';jumps.prepend(listen)}
  const steps=numberedStops(),i=steps.findIndex(x=>x.key===p.key),next=steps[i+1],bar=body.querySelector('.walk-next'),link=body.querySelector('.next-directions');if(bar&&next&&link){link.textContent='다음 장소 찾기 ↗';bar.append(link)}
  const caution=CityJourneyModel.field(p.text,'주의사항');if(caution){const n=document.createElement('p');n.className='course-caution';n.textContent=caution;body.querySelector('.detail-heading')?.append(n)}
 };
 document.addEventListener('click',e=>{const b=e.target.closest('[data-comfort-place]');if(b){const p=sourcePoints.find(x=>x.key===b.dataset.comfortPlace);if(p)openSource(p)}});
 const fit=document.createElement('button');fit.id='courseFit';fit.textContent='전체 코스';fit.setAttribute('aria-label','전체 코스가 보이게 지도 맞추기');fit.onclick=()=>fitSelection();document.querySelector('.mapwrap').append(fit);
 const render=renderSource;renderSource=function(){render();fit.hidden=!selectedCourse;};fit.hidden=!selectedCourse;
 const originalMap=window.initMap;window.initMap=function(){originalMap();if(map)map.setOptions({zoomControlOptions:{position:google.maps.ControlPosition.LEFT_BOTTOM}})};
 const previousSummary=courseSummary;courseSummary=function(){previousSummary();refreshPersonalButtons()};
})();
