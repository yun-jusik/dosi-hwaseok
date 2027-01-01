/* One course, one dated invitation. No checkout or conversion tracking. */
(()=>{
 const END=Date.parse('2026-10-31T00:00:00+09:00'),COURSE='세운상가 + 전기맨홀 코스';
 function visible(course,now=Date.now()){return course===COURSE&&Number.isFinite(now)&&now<END}
 function watchExpiry({now=()=>Date.now(),schedule=setTimeout,cancel=clearTimeout,remove}){let timer;function check(){cancel(timer);if(now()>=END){remove();return}timer=schedule(check,Math.min(END-now(),2147483647))}check();return check}
 const html='<section class="course-offer" aria-label="이번 회차 유료 답사"><h3>이 골목, 함께 걸어볼까요?</h3><p>종로의 골목과 건물에 남은 이야기를 윤주식과 함께 살펴봅니다.</p><p>10월 31일(토) 오전 10시 · 90분 · 1인 39,000원 · 최대 7명</p><a class="newsletter-button" href="https://www.latpeed.com/products/FpuzP" target="_blank" rel="noopener noreferrer">10/31 답사 안내·신청</a><p class="offer-note">결제 전 판매 페이지의 오픈카톡에서 집결지와 참여 가능 여부를 확인해 주세요.</p></section>';
 // Expose the same pure clock logic to local unit tests, without changing OS time.
 if(typeof module!=='undefined'&&module.exports){module.exports={END,COURSE,visible,watchExpiry,html};return}
 const old=courseSummary;courseSummary=function(){old();const card=document.querySelector('#courseSummary'),r=currentRoute();card.querySelectorAll('.course-offer,.course-email').forEach(n=>n.remove());if(r?.name!==COURSE)return;if(visible(r.name))card.insertAdjacentHTML('beforeend',html);const product=document.createElement('p');product.innerHTML='<a href="./jongno-products.html">무료 관찰 카드 · 동행 답사 비교하기 →</a>';card.append(product);const email=document.createElement('section');email.className='course-email';email.innerHTML=cityNewsletterCTA();card.append(email)};
 const check=watchExpiry({remove:()=>document.querySelectorAll('.course-offer').forEach(n=>n.remove())});document.addEventListener('visibilitychange',check);window.addEventListener('pageshow',check);courseSummary();
})();
