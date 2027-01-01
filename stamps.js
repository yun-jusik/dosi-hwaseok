/* Expose the existing local visit records; never infer a stamp from reading a page. */
(()=>{
 const S=CityStamps;
 async function book(){if(!currentRoute()){CityJourney.utility('<div class="trail-passport"><h2>내 스탬프북</h2><p>먼저 걷고 싶은 코스를 골라 주세요. 장소를 직접 본 뒤 스탬프를 하나씩 모을 수 있습니다.</p><button data-j-catalog class="trail-primary">코스 고르기</button></div>');return}await S.passport()}
 function add(parent,p){if(!parent||parent.querySelector('[data-stamp-place]')||!selectedCourse||!S.stops().some(x=>x.key===p?.key))return;const b=document.createElement('button');b.dataset.stampPlace=p.key;b.className='stamp-entry';b.textContent='◉ 이 장소 스탬프 찍기';parent.append(b)}
 const original=openSource;openSource=function(p){original(p);add(body.querySelector('.detail-heading'),p)};
 function attach(){const walk=body.querySelector('.easy-walk');if(walk){const p=CityEasyWalk.current();if(p)add(walk.querySelector('.easy-bottom')||walk,p)}}
 new MutationObserver(attach).observe(body,{childList:true,subtree:true});
 const entry=document.createElement('button');entry.id='stampBookEntry';entry.className='stamp-nav';entry.textContent='◉ 내 스탬프북';entry.onclick=book;document.querySelector('#appShell nav').append(entry);
 document.addEventListener('click',e=>{const b=e.target.closest('[data-stamp-place]');if(b){window.CityEasyWalk?.capture?.();S.editRecord(b.dataset.stampPlace).catch(err=>toast(err.message))}});
 // Back navigation restores reader markup without running openSource again.
 window.addEventListener('popstate',()=>queueMicrotask(()=>{attach();if(body.querySelector('.trail-passport'))S.passport(true)}));
})();
