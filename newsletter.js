/* External opt-in only: no email field, popup, tracking pixel or completion event. */
(()=>{
 const form=new URL('https://docurise.io/mainfood7/d/document-gg69l5ai');
 for(const [key,value] of new URLSearchParams(location.search))if(/^utm_(source|medium|campaign|term|content|id)$/.test(key)&&!form.searchParams.has(key))form.searchParams.set(key,value);
 form.searchParams.set('src','city_map');
 const link=(label)=>{const a=document.createElement('a');a.className='newsletter-button';a.href=form.href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=label;const note=document.createElement('small');note.textContent='이메일·루트 업데이트';a.append(note);return a.outerHTML};
 const explanation='앞으로 정리하는 답사 루트·도시화석 위치·관찰정보를 이메일로 무료 전달합니다. 즉시 제공되는 PDF나 완성책은 아닙니다.';
 window.cityNewsletterCTA=()=>'<section class="newsletter-card" aria-label="무료 이메일 가이드 안내"><h3>다음에 걸을 길, 무료로 받아보세요.</h3><p>새 답사 루트가 정리되면, 눈여겨볼 장소와 이야기를 이메일로 무료로 전합니다.</p><p>지도는 신청 없이 볼 수 있습니다. 언제든 수신거부할 수 있습니다.</p>'+link('무료 가이드 받기')+'</section>';
 document.addEventListener('click',e=>{const a=e.target.closest('a.newsletter-button');if(!a||a.hasAttribute('data-guide-continue')||!a.href.startsWith('https://docurise.io/mainfood7/d/document-gg69l5ai'))return;e.preventDefault();show('<div class="detailtext free-guide-info"><h2>무료 가이드 받기</h2><p>'+explanation+'</p><p>지도는 신청 없이 볼 수 있습니다. 언제든 수신거부할 수 있습니다.</p><p>이메일 입력과 개인정보·수신 동의는 기존 신청 페이지에서 직접 확인하고 선택해 주세요.</p><a class="newsletter-button" data-guide-continue href="'+form.href+'" target="_blank" rel="noopener noreferrer">이메일 가이드 신청 페이지로<small>이메일·루트 업데이트</small></a></div>')});

 const about=document.querySelector('#about'),actions=document.createElement('div');actions.className='header-actions';about.before(actions);actions.append(about);actions.insertAdjacentHTML('beforeend',link('무료 가이드 받기'));actions.querySelector('.newsletter-button').title=explanation;actions.querySelector('.newsletter-button').setAttribute('aria-description',explanation);const walk=document.createElement('a');walk.className='header-walk-button';walk.innerHTML='같이 답사하기<small>유료 해설·일정 확인</small>';walk.href='https://www.latpeed.com/products/FpuzP';walk.target='_blank';walk.rel='noopener noreferrer';actions.append(walk);
 for(const [a,short] of [[actions.querySelector('.newsletter-button'),'무료 이메일 안내'],[walk,'유료 해설·일정']]){a.setAttribute('aria-label',a.textContent);const note=a.querySelector('small'),full=note.textContent;note.setAttribute('aria-hidden','true');note.replaceChildren();for(const [cls,text] of [['cta-helper-full',full],['cta-helper-short',short]]){const span=document.createElement('span');span.className=cls;span.textContent=text;note.append(span)}}

})();
