/* Navigation only: preserve source records, authored order and saved visits. */
(()=>{
 const drawer=document.querySelector('#leftMenu'),main=drawer.querySelector('.left-menu-main');
 const brand=document.querySelector('.brand-title strong');
 const homeLink=()=>{const a=document.createElement('a');a.href='./';a.className='map-home-link';a.textContent='도시화석 지도';a.setAttribute('aria-label','도시화석 지도 첫 화면');return a};
 brand.replaceChildren(homeLink());drawer.querySelector('.left-menu-top b').replaceChildren(homeLink());
 const current=document.createElement('div');current.className='menu-current';current.setAttribute('aria-live','polite');drawer.querySelector('.left-menu-top').after(current);
 const initial=[...main.children];
 const groups=[['지도에서 찾기','원하는 코스나 지역을 골라보세요.'],['내 기록과 다른 사람의 발견','저장한 사진·메모·방문 기록을 확인하세요.'],['이용 방법','지도 사용법을 확인하세요.']].map(([title,hint],i)=>{const section=document.createElement('section');section.className='menu-group menu-group-'+i;section.innerHTML='<h2>'+title+'</h2><p>'+hint+'</p>';main.append(section);return section});
 const definitions=[['전체 코스','코스 둘러보기','사진을 보고 걷고 싶은 코스 선택',0,'courses'],['지역별','지역으로 찾기','시·구·동을 골라 장소 찾기',0,'region'],['코스 목록','코스 이름으로 찾기','목록에서 원하는 코스 선택',0,'course'],['내 탐험 기록','저장한 사진과 메모','내 기록 확인·백업·복원',1,'records'],['함께 발견','다른 사람의 발견','공유된 사진과 이야기 보기',1,'community'],['스탬프북','내 방문 스탬프','내가 남긴 방문 기록 보기',1,'stamps'],['사용법','지도 사용법','장소 찾기부터 기록 남기기까지',2,'help']];
 for(const b of initial){const d=definitions.find(d=>b.textContent.includes(d[0]));if(!d){groups[2].append(b);continue}b.dataset.menuView=d[4];b.innerHTML='<span class="menu-label">'+d[1]+'</span><small>'+d[2]+'</small>';groups[d[3]].append(b)}
 let utility=null;
 drawer.addEventListener('click',e=>{const b=e.target.closest('[data-menu-view]');if(b){utility=b.dataset.menuView;queueMicrotask(update)}});
 function update(){
  let label='전체 지도 · 코스 선택',view='courses';
  if(dialog.open){label=document.querySelector('#detailBody h1,#detailBody h2')?.textContent||'장소 정보';view=utility||'course'}
  else if(selectedCourse){label=(document.querySelector('#compareCourses')?.textContent||selectedCourse).replace(/[▾⌄]/g,'').trim();view='course';utility=null}
  else if(selectedCategories?.size){label=[...selectedCategories].map(categoryName).join(' · ');view='category';utility=null}
  else{utility=null;if(new URLSearchParams(location.search).has('region'))view='region'}
  current.replaceChildren();const small=document.createElement('small');small.textContent='지금 보고 있는 화면';const strong=document.createElement('strong');strong.textContent=label;current.append(small,strong);
  main.querySelectorAll('[data-menu-view]').forEach(b=>{const active=b.dataset.menuView===view;b.classList.toggle('menu-selected',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  drawer.querySelectorAll('[data-category]').forEach(d=>{const active=selectedCategories?.has(d.dataset.category);d.classList.toggle('menu-selected',!!active);if(active)d.querySelector('summary').setAttribute('aria-current','true');else d.querySelector('summary').removeAttribute('aria-current')});
 }
 const priorRender=renderSource;renderSource=function(...args){const result=priorRender(...args);update();return result};
 const priorShow=show;show=function(...args){const result=priorShow(...args);queueMicrotask(update);return result};
 const priorOpen=openSource;openSource=function(...args){utility=null;const result=priorOpen(...args);update();return result};
 window.addEventListener('source-updated',update);window.addEventListener('popstate',()=>queueMicrotask(update));dialog.addEventListener('close',()=>queueMicrotask(update));
 const categories={맨홀:'맨홀 · 발밑의 옛 흔적',폰트:'옛 간판과 건물 글씨',건물:'오래된 건물',장소:'골목·공원·동네',맛집:'음식점과 카페',개발:'재개발·주택·도시 변화'};
 function categoryLabels(){drawer.querySelectorAll('[data-category]').forEach(d=>{const label=d.querySelector('summary>span:nth-child(2)');if(label&&categories[d.dataset.category])label.textContent=categories[d.dataset.category]});const heading=drawer.querySelector('.fossil-contents h2');if(heading)heading.textContent='장소 종류로 찾기'}
 window.addEventListener('source-updated',categoryLabels);categoryLabels();
 const names=['용산어린이정원','용산어린이정원 잔디광장','용산미군부대 장교숙소 개방지'];
 function related(){
  document.querySelector('#yongsanPlaces')?.remove();if(!selectedCourse?.includes('용산역'))return;
  const section=document.createElement('section');section.id='yongsanPlaces';section.className='yongsan-places';section.innerHTML='<h3>용산 공원·장교숙소 정보</h3><p>장소를 누르면 등록된 설명과 사진을 볼 수 있습니다. 아래 장소는 현재 번호 코스와 별도로 확인하세요.</p>';
  for(const name of names){const p=sourcePoints.find(p=>p.name===name);if(!p)continue;const b=document.createElement('button');b.textContent=name==='용산미군부대 장교숙소 개방지'?'장교숙소 개방지 · 설명과 사진':name+' · 설명과 사진';b.onclick=()=>openSource(p);section.append(b)}
  if(!section.querySelector('button')){const p=document.createElement('p');p.textContent='최신 원본 장소를 불러오는 중입니다.';section.append(p)}
  const card=document.querySelector('#courseSummary');const intro=card?.querySelector('[aria-label="방문 시작 안내"]');if(intro)intro.after(section);else card?.append(section);
 }
 const priorSummary=courseSummary;courseSummary=function(...args){const result=priorSummary(...args);related();return result};
 related();update();
})();
