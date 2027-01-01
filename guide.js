/* Approved guide copy. Independent modal; map selection and camera are untouched. */
(()=>{
 const guide=document.createElement('dialog');guide.id='cityGuideDialog';guide.setAttribute('aria-modal','true');guide.setAttribute('aria-labelledby','cityGuideTitle');
 guide.innerHTML=`<div class="guide-modal-head"><button type="button" data-guide-close aria-label="이용 안내 닫기">닫기 ×</button></div><article class="guide-modal-body"><h2 id="cityGuideTitle">카페는 기억나는데, 그 골목은 어땠나요?</h2>
<p>처음 가는 동네에서 카페를 찾고,
밥을 먹고 사진을 찍고 돌아옵니다.
그런데 며칠 뒤 떠올려 보면,
가게 이름 말고는 잘 생각나지 않을 때가 있습니다.</p>
<p>그 동네에 볼 것이 없었던 걸까요?
어디를 보면 좋을지 몰랐던 건 아닐까요?
오래된 간판의 글씨 하나라도 알고 갔다면,
돌아오는 길에 찾아볼 대상이 생겼을 겁니다.</p>
<p>도시화석 지도는 사진과 기록을 따라
동네의 오래된 흔적을 찾아보는 지도입니다.
처음이라면 가까운 장소 하나면 충분합니다.</p>
<p>제가 드리고 싶은 것은 장소 목록만이 아닙니다.
다음 동네에서도 한 번 써볼 수 있는,
무엇을 눈여겨보면 좋을지에 대한 기준입니다.</p>
<details class="guide-expand"><summary aria-expanded="false"><span data-guide-label="지도 소개 더 읽기">지도 소개 더 읽기 ↓</span><small>더 많은 이야기와 사용 방법을 보려면 눌러주세요.</small></summary>
<h3>사진이 많아도, 다시 볼 수 있어야 합니다.</h3>
<p>저는 임장을 다니며 사진을 찍고,
기록을 모아 왔습니다.
그런데 자료를 다시 찾는 데
시간이 많이 들기도 했습니다.</p>
<p>사진을 많이 남기는 것과,
다시 꺼내 쓸 수 있게 정리하는 것은 다른 일이었습니다.
이 지도에서는 사진을 장소에 연결해,
현장에서 다시 찾아볼 수 있게 했습니다.</p>
<p>발밑 맨홀에 새겨진 이름,
예전 쓰임이 남아 있는 건물,
새 간판 옆에 남은 오래된 글씨.
여기서는 이런 흔적을 ‘도시화석’이라고 부릅니다.</p>
<h3>이야기를 알고 보면, 무엇이 달라질까요?</h3>
<p>부천자유시장을 예로 들어보겠습니다.
부천관광 안내에는 이 시장이
1947년에 문을 열었다고 나옵니다.
<a href="https://www.bucheon.go.kr/site/homepage/menu/viewMenu?menuid=172002004" target="_blank" rel="noopener noreferrer">출처: 부천관광 · 전통시장·특화거리.</a></p>
<p>장볼 곳으로만 보고 지나갈 수도 있고,
오랫동안 사람들이 모인 곳으로 볼 수도 있습니다.
그 차이가 시장 입구나 주변 길을
한 번 더 살펴볼 이유가 되는 겁니다.</p>
<p>설명을 외우고 출발할 필요는 없습니다.
사진 한 장을 보고 같은 자리에 서서,
남아 있는 것과 달라진 것을 찾아보세요.
함께 걷는 사람과 나눌 이야기도 거기서 시작할 수 있습니다.</p>

<h3>다음 외출에서는 무엇부터 볼까요?</h3>
<p>지도로 돌아가 코스나 가까운 장소를 고릅니다.
사진과 설명에서 볼 것 하나를 정하고,
현장에서 지금 모습과 비교해 보세요.</p>
<p>기록 속 사진과 현장이 다를 수 있습니다.
지도 번호가 통행이나 실제 순서를 보장하지는 않습니다.
출발 전에는 코스의 확인 상태도 살펴보세요.</p>
<details class="guide-usage"><summary aria-expanded="false"><span data-guide-label="지도 사용법과 표시 읽기">지도 사용법과 표시 읽기 ↓</span></summary><div data-guide-usage></div></details>
<section class="guide-final"><h3>바로 앞까지 갔는데, 모르고 지나쳤다면.</h3>
<p>다녀온 뒤에 그곳의 이야기를 알게 되면,
다시 가봐야겠다는 생각이 들 수도 있습니다.
다음 외출에서는 찾아볼 흔적 하나를
미리 알고 가면 어떻겠습니까?</p>
<p>새 답사 루트가 정리되면,
눈여겨볼 장소와 이야기를
이메일로 무료로 전하겠습니다.</p>
<p>그때그때 지도를 다시 찾아오지 않아도,
다음에 걸을 곳을 고를 때
이메일에서 꺼내볼 수 있습니다.</p>
<a class="newsletter-button guide-email" target="_blank" rel="noopener noreferrer">무료 가이드 받기</a>
<p class="guide-help">새 루트와 눈여겨볼 장소를 이메일로.</p>
<button type="button" data-guide-close>지금 지도 둘러보기</button>
<p>지도는 신청 없이 볼 수 있습니다.
이메일은 언제든 수신거부할 수 있습니다.</p></section></details></article>`;
 document.body.append(guide);
 // Copy only the existing operational instructions, never the old introduction or CTA.
 let returnFocus=null;
 const usage=guide.querySelector('[data-guide-usage]');
 usage.innerHTML="<h3>지도에서 고르고, 편하게 읽으세요</h3><p>① 지도나 목록의 장소를 누르면 정보가 바로 열려요.<br>② ← 지도 또는 휴대폰 뒤로 가기를 누르면 보던 지도로 돌아와요.<br>③ 영상·사진·설명·자료 버튼으로 바로 이동할 수 있어요.<br>④ 사진은 누르면 크게 볼 수 있어요.</p><h3>지도 표시 읽기</h3><p>주황 ▶는 영상이 있는 곳, “N곳”은 가까이 모인 장소입니다. 누르면 장소 목록이 열려요. 번호와 사진을 보고 원하는 곳을 고르세요.</p><p>코스를 선택하면 파란 번호가 나타나요. 원본 경로 주변 번호는 100m 안의 장소를 자동 정렬한 추천 순서입니다. 실제 답사 순서는 원본 확인이 필요해요.</p><p>영상은 재생 버튼을 눌러 보세요. 재생되지 않으면 바로 아래 “유튜브로 보기”를 이용하세요.</p>";
 const email=guide.querySelector('.guide-email');email.href=document.querySelector('.header-actions a.newsletter-button').href;
 function closeGuide(){if(guide.open)guide.close();returnFocus?.isConnected&&returnFocus.focus({preventScroll:true})}
 function openGuide(){returnFocus=document.activeElement;guide.querySelectorAll('details').forEach(d=>d.open=false);guide.showModal();guide.querySelector('.guide-modal-body').scrollTop=0;guide.querySelector('[data-guide-close]').focus({preventScroll:true})}
 document.querySelector('#about').onclick=openGuide;document.querySelector('#readerHelp').onclick=openGuide;
 guide.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>{const summary=d.querySelector(':scope>summary'),label=summary.querySelector('[data-guide-label]');summary.setAttribute('aria-expanded',String(d.open));label.textContent=label.dataset.guideLabel+(d.open?' ↑':' ↓')}));
 guide.querySelectorAll('[data-guide-close]').forEach(b=>b.onclick=closeGuide);
 guide.addEventListener('cancel',e=>{e.preventDefault();closeGuide()});guide.addEventListener('click',e=>{if(e.target===guide){const r=guide.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeGuide()}});
 email.addEventListener('click',closeGuide);guide.addEventListener('close',()=>{returnFocus?.isConnected&&returnFocus.focus({preventScroll:true})});
})();
