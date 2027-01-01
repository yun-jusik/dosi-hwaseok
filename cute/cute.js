/* 그림 산책: 코스의 모든 지점을 그림 표시로 보여 주고, 아래 카드를 넘기며 걷는 화면.
   기존 기능(이야기, 도장, 기록, 길찾기)은 그대로 두고 위에 얹습니다. 이름은 모두 ct- 로 시작합니다. */
(()=>{
 const A='cute/',ICON={"[간판] 오래된 간판 폰트 · 세운상가 코스|37.5700755|126.9941727":"0-1","[철거] 재개발_세운4구역|37.5697525|126.9971147":"0-2","세운상가|37.5697077|126.995225":"0-3","[간판] 오래된 간판 · 세운상가 코스|37.5681098|126.9958422":"0-4","[타코] 올디스타코 본점|37.565062|126.9929047":"0-5","[골목] 을지로골뱅이골목|37.5656427|126.989916":"0-6","[전기] 경성전기주식회사_종로구 관수동 62|37.5697188|126.9921269":"0-7","구 철도관사|37.5266834|126.9636098":"1-1","구 철도관사_해정|37.524592|126.9623003":"1-2","용산역사박물관|37.5257821|126.9656699":"1-3","[철도] 통감부 철도관리국_용산구 한강대로14길 51|37.5239997|126.9664805":"1-4","[철도] 사각맨홀_용산구 서빙고로 48|37.5234758|126.9695772":"1-5","[철도] 사각맨홀_용산구 서빙고로 52-2|37.5232839|126.9700413":"1-6","[베트남] 효뜨|37.5287167|126.9701067":"1-7","구 간조 경성지점_(주)광일 KWANGIL|37.5305669|126.9704991":"1-8","킷테|37.5441797|126.9671313":"2-1","성우이용원|37.5495201|126.9633208":"2-2","[간판] 오래된 간판|37.5538821|126.965654":"2-3","더하우스1932|37.5555315|126.967393":"2-4","[국민] 성수 국민주택 1962 · 조사 당시 잔존주택|37.5469|127.04311":"4-1","[교통] 부천역|37.4842977|126.7827351":"5-1","[간판] 쌀 상회|37.4847224|126.7798927":"5-2","[교통] 땡땡이 지하도|37.4844859|126.7799358":"5-3","[교통] 소신여객|37.4850581|126.7845448":"5-4","[간판] 오래된 간판|37.4851454|126.7848378":"5-5","[간판] 나무 현판|37.484715|126.7855198":"5-6","[창문] 돌출형 창문|37.4844155|126.7849695":"5-7","[폰트] 현대 부동산+여인숙|37.4844964|126.7843151":"5-8","[농업] 신원 종묘사|37.484509|126.7841978":"5-9","[간판] 네온사인 간판|37.4845426|126.7839025":"5-10","[간판] 오래된 간판|37.4839921|126.7792497":"5-11","[시장] 부천자유시장|37.4834859|126.7802689":"5-12","[재개발] 영등포 쪽방촌|37.5156684|126.9049697":"6-1","[골목] 영등포 쪽방촌|37.5152491|126.9045647":"6-2","[간판] 영등포_공장|37.5151038|126.9036944":"6-3","[공장] 대선제분|37.5156177|126.9021337":"6-4","[골목] 영등포 홍등가|37.5156688|126.9029021":"6-5","[재개발] 영등포 도심 역세권|37.5158906|126.9037295":"6-6","[공장] 구 경성방직 사무동|37.5167503|126.904371":"6-7","[시장] 영등포 전통시장|37.5194249|126.9079627":"6-8","[간판] 철문|37.5201924|126.9067361":"6-9","[개발] 남서울상가|37.5202052|126.9066959":"6-10","[개발] 동남아파트|37.5205947|126.9056446":"6-11","[재개발] 영등포 1-12 구역|37.5204597|126.9074208":"6-12","[재개발] 영등포 1-13구역_공사중|37.5215063|126.9079289":"6-13","[재개발] 영등포 1-11 구역|37.5213489|126.9055781":"6-14","허가바위|37.5684212|126.8506764":"7-1","[개발] 가양동 CJ 부지|37.5680984|126.8455465":"7-2","양천현|37.5708905|126.8401159":"7-3","양천현 객사 터 추정지 · 가양동 231-6|37.5721479|126.8402944":"7-4","양천향교|37.5729567|126.8398344":"7-5","양천현 관아 터 추정지 · 가양동 239-8|37.5716448|126.839629":"7-6","[미술관] 겸재정선미술관|37.5722129|126.8384499":"7-7","궁산땅굴역사전시관|37.5725627|126.8385935":"7-8","LG아트센터 서울|37.5650867|126.8295934":"7-9","N서울타워|37.5511694|126.9882266":"8-1","남산하늘숲길|37.5524514|126.982606":"8-2","남산도서관|37.5530394|126.9814272":"8-3","한양도성 유적전시관|37.5537842|126.9821227":"8-4","조선신궁 배전(拜殿) 터|37.5538251|126.9824179":"8-5","남산공원분수대 + 남산식물원|37.5539601|126.9819794":"8-6","서울특별시교육청 교육연구정보원|37.5544678|126.9812307":"8-7","삼순이계단|37.5544317|126.9815965":"8-8","회현시범아파트|37.555627|126.981295":"8-9","[간판] 신세계 슈퍼마켓|37.5566192|126.9802366":"8-10","계단집_적산가옥|37.5569103|126.9792335":"8-11","경기감영지 유적전시관|37.566722|126.9664962":"9-1","서울적십자병원|37.5671402|126.9670566":"9-2","4·19혁명기념도서관|37.5675067|126.9677205":"9-3","강북삼성병원|37.5683585|126.9674846":"9-4","경교장|37.5682936|126.9680453":"9-5","국립기상박물관|37.5714177|126.9663683":"9-6","어니스트 베델 집터|37.571755|126.9655745":"9-7","홍파동 홍난파 가옥|37.5716481|126.9651077":"9-8","이회영 기념관|37.5728669|126.9655165":"9-9","[재개발] 사직2|37.5725679|126.965933":"9-10","세븐일레븐종로사직점|37.5735717|126.9641233":"9-11","딜쿠샤|37.573007|126.9634778":"9-12","대성맨쇼|37.5727208|126.9625705":"9-13","독립문|37.5724017|126.9595303":"9-14","서대문형무소역사관|37.5743012|126.9561212":"9-15","[골목] 종로3가 보쌈 골목|37.5700085|126.9914666":"10-1","[냉면] 유진식당|37.571957|126.988243":"10-2","[폰트] 낙원 삘딍|37.573021|126.9878853":"10-3","[거리] 익선동|37.5737289|126.989463":"10-4","[업체] 글로우서울|37.5740646|126.9899065":"10-5","[맨홀] 2기_종로구 익선동 110-4|37.5738979|126.990336":"10-6","[골목] 돈의동갈매기살골목|37.573297|126.9908013":"10-7","[거리] 종로3가 포장마차 거리|37.5725877|126.9908866":"10-8","[거리] 서순라길|37.5724582|126.9933824":"10-9","[흔적] 단성사 터|37.571062|126.992289":"10-11","래미안 퍼스티지|37.5030356|126.996344":"11-1","래미안원베일리|37.506791|126.9978176":"11-2","반포르엘아파트|37.5072186|127.0030134":"11-3","반포센트럴자이|37.5070793|127.001582":"11-4","반포르엘2차아파트|37.5085127|127.0021965":"11-5","신반포2차아파트|37.5103475|127.0023599":"11-6","신반포4차아파트|37.508288|127.005923":"11-7","신반포자이|37.5101556|127.0082841":"11-8","뉴코아아울렛 강남점|37.5092804|127.0075003":"11-9"};
 const KIND={'맨홀':'k-manhole','폰트':'k-sign','건물':'k-building','장소':'k-place','맛집':'k-food','개발':'k-redev','아파트':'k-apt'};
 const COURSE=[['세운','0-3'],['용산역','1-4'],['청파동','2-2'],['잠실','c-3'],['성수','4-1'],['부천역','5-1'],['영등포','6-4'],['땅굴','7-8'],['남산','8-1'],['100일','9-12'],['힙과 딥','10-4'],['고터','11-1'],['여의도','c-12']];
 const pic=n=>A+n+'.webp',idOf=p=>p.key.split('|').slice(1).join('|');
 const iconOf=p=>pic(ICON[idOf(p)]||KIND[p.category]||'k-place'),courseIcon=name=>pic((COURSE.find(c=>name.includes(c[0]))||[0,'k-place'])[1]);
 const title=p=>{const d=displayPlace(p);return d.title==='재개발'&&d.address?d.address+' 재개발':d.title.replace(/\s*·\s*세운상가 코스$/,'')};const name=r=>CityCourseDisplay.name(r).replace(/_/g,' · ');
 const host=document.querySelector('#dkOpen')?.parentElement||document.querySelector('#map').parentElement;
 const el=(t,c,h)=>{const e=document.createElement(t);e.className=c;if(h)e.innerHTML=h;return e};
 const phone=()=>innerWidth<760,calm=matchMedia('(prefers-reduced-motion:reduce)');
 const dist=(a,b)=>{const c=Math.cos(a.lat*Math.PI/180);return Math.hypot((a.lng-b.lng)*c*111320,(a.lat-b.lat)*111320)};
 // 카드 한 줄 소개: 기록 원문에서 첫 문장만 가져옵니다. 없으면 만들지 않고 기록 상태만 알립니다.
 const plain=p=>String(p.text||'').replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]+>/g,'').replace(/\u00a0/g,' ');
 const lines=p=>plain(p).split('\n').map(s=>s.trim()).filter(s=>s&&!/https?:|^\[|^▶|^관련 영상|^제목\s*\||^\d{2}\.\d{1,2}|^(주소|위치|동 · 마을|조사 당시 기록)|원\)|^[\d.\s]*[^\s]{1,8}\s*[:：]?$/.test(s));
 const hook=p=>{const l=lines(p)[0];if(l){const s=l.replace(/^[-•·]\s*/,'').replace(/^\d\.\s*/,'');const m=s.match(/^.{12,70}?[.!?](?=\s|$)/);return m?m[0]:s}const n=(p.images||[]).length;return p.videos.length?'영상과 사진으로 남긴 곳이에요':n?'사진 '+n+'장으로 남긴 곳이에요':'위치만 기록한 곳이에요'};

 /* ---------- 첫 화면: 코스 고르기 ---------- */
 const home=el('section','ct-home');home.id='ctHome';home.hidden=true;home.setAttribute('aria-label','코스 고르기');
 home.innerHTML='<div class="ct-hh"><h2>어디부터 걸어볼까요?</h2><button type="button" class="ct-fold" aria-expanded="true">접기</button></div><div class="ct-row"></div>';
 const row=home.querySelector('.ct-row'),fold=home.querySelector('.ct-fold');
 fold.onclick=()=>{const c=home.classList.toggle('ct-shut');fold.textContent=c?'코스 보기':'접기';fold.setAttribute('aria-expanded',String(!c));lift()};
 let homeSig='';
 function drawHome(){const sig=sourceRoutes.map(r=>r.name).join('|')+sourcePoints.length;if(sig===homeSig)return;homeSig=sig;row.replaceChildren();
  const add=(img,t,s,go,soon)=>{const b=el('button','ct-course'+(soon?' ct-soon':''));b.type='button';const i=new Image();i.src=img;i.alt='';i.loading='lazy';const a=el('b','');a.textContent=t;const c=el('span','');c.textContent=s;b.append(i,a,c);b.onclick=go;row.append(b)};
  const list=sourceRoutes.map(r=>({r,n:CityJourney.stopsFor(r.name).length,km:(routeLength(r)/1000).toFixed(1)}));
  for(const {r,n,km} of list.filter(x=>x.n>1))add(courseIcon(r.name),name(r),n+'곳 · '+km+'km',()=>pick(r.name));
  if(window.DilkushaWalk)add(pic('9-12'),'딜쿠샤 짧은 산책','6곳 · 5개 언어',()=>DilkushaWalk.start());
  for(const {r,n,km} of list.filter(x=>x.n<2))add(courseIcon(r.name),name(r),n?n+'곳 · '+km+'km':'걷는 길만 '+km+'km',()=>pick(r.name),!n);
 }
 function pick(n){courseControl.value=n;courseControl.dispatchEvent(new Event('change',{bubbles:true}))}

 /* ---------- 걷는 화면: 지점 카드 ---------- */
 const walk=el('section','ct-walk');walk.id='ctWalk';walk.hidden=true;walk.setAttribute('aria-label','코스 지점 카드');
 walk.innerHTML='<div class="ct-wh"><img alt=""><b></b><button type="button" class="ct-all">목록</button><button type="button" class="ct-x" aria-label="코스 닫고 전체 지도 보기">×</button></div><div class="ct-bar" aria-hidden="true"><i></i></div><div class="ct-cards" tabindex="-1"></div><div class="ct-acts"><button type="button" class="ct-prev" aria-label="이전 장소">‹</button><button type="button" class="ct-story">이야기 보기</button><button type="button" class="ct-hear" aria-pressed="false">듣기</button><a class="ct-go" target="_blank" rel="noopener">길찾기</a><button type="button" class="ct-next" aria-label="다음 장소">›</button></div>';
 const $=s=>walk.querySelector(s),cards=$('.ct-cards');
 let stops=[],cur=0,sig='',layer=null,fitZ=15,allow=false,fitted='';
 const route=()=>selectedCourse&&sourceRoutes.find(r=>r.name===selectedCourse)||null;
 function build(){const r=route();if(!r)return;const s=CityJourney.stopsFor(r.name),k=r.name+'|'+s.map(p=>p.key).join();if(k===sig)return;const changed=!sig.startsWith(r.name+'|');sig=k;stops=s;hush();if(changed)cur=0;cur=Math.min(cur,Math.max(0,stops.length-1));
  $('.ct-wh img').src=courseIcon(r.name);$('.ct-wh b').textContent=name(r);cards.replaceChildren();walk.classList.toggle('ct-none',!stops.length);walk.classList.toggle('ct-one',stops.length===1);
  if(!stops.length){const c=el('div','ct-card');const i=new Image();i.src=courseIcon(r.name);i.alt='';const d=el('div','','<strong>아직 걷는 길만 있어요</strong><p>길 가까이에 기록한 장소가 없어요. 장소가 들어오면 그림 표시가 생깁니다.</p>');c.append(i,d);cards.append(c)}
  const pos=stops.map(p=>alongRoute(p,r).position);
  stops.forEach((p,i)=>{const c=el('button','ct-card');c.type='button';const im=new Image();im.src=iconOf(p);im.alt='';im.loading=i<3?'eager':'lazy';const d=el('div','');const t=el('strong','');t.textContent=title(p);const h=el('p','');h.textContent=hook(p);const n=el('small','');
   if(stops[i+1]){const m=Math.max(dist(p,stops[i+1]),CityJourney.config(r.name).custom||CityJourney.config(r.name).reverse?0:Math.abs(pos[i+1]-pos[i]));n.textContent=m<25?'다음 장소가 바로 옆이에요':'다음까지 약 '+(m>=1000?(m/1000).toFixed(1)+'km':Math.round(m/10)*10+'m')+' · '+Math.max(1,Math.round(m/67))+'분'}else n.textContent='마지막 장소예요';
   d.append(t,h,n);c.append(im,d);c.setAttribute('aria-label',(i+1)+'번 '+title(p)+' 이야기 보기');c.onclick=()=>i===cur?openSource(p):go(i);cards.append(c)});
  pins();show(cur,false);
 }
 function show(i,smooth=true){cur=i;const p=stops[i];$('.ct-bar i').style.width=stops.length?(i+1)/stops.length*100+'%':'0';if(!p)return;
  const c=cards.children[i];scrolling=performance.now();cards.scrollTo({left:c.offsetLeft-(cards.clientWidth-c.clientWidth)/2,behavior:smooth&&!calm.matches?'smooth':'instant'});
  [...cards.children].forEach((e,j)=>{e.inert=j!==i&&Math.abs(j-i)>1;e.classList.toggle('ct-now',j===i)});
  $('.ct-prev').disabled=!i;$('.ct-next').disabled=i===stops.length-1;$('.ct-go').href=CityField.directions(p)||'#';$('.ct-story').textContent=(i+1)+'번 이야기';layer?.mark();}
 function go(i){if(i<0||i>=stops.length)return;hush();show(i);center()}
 let scrolling=0,st=0;
 cards.addEventListener('scroll',()=>{clearTimeout(st);st=setTimeout(()=>{if(performance.now()-scrolling<700||!stops.length)return;const m=cards.scrollLeft+cards.clientWidth/2;let b=0,bd=1e9;[...cards.children].forEach((e,i)=>{const d=Math.abs(e.offsetLeft+e.clientWidth/2-m);if(d<bd){bd=d;b=i}});if(b!==cur){hush();show(b,false);center()}},110)},{passive:true});
 $('.ct-prev').onclick=()=>go(cur-1);$('.ct-next').onclick=()=>go(cur+1);$('.ct-story').onclick=()=>stops[cur]&&openSource(stops[cur]);
 $('.ct-x').onclick=()=>{hush();document.querySelector('#original').click()};
 $('.ct-all').onclick=()=>{allow=true;CityCourseDrawer.open();const o=document.querySelector('#courseDrawer [data-course-section="stops"]');if(o){o.open=true;requestAnimationFrame(()=>o.scrollIntoView({block:'start'}))}};
 walk.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();go(cur+1)}if(e.key==='ArrowLeft'){e.preventDefault();go(cur-1)}});
 // 읽어 주기: 기기에 있는 한국어 목소리를 씁니다. 녹음 파일이 생기면 이 자리를 바꾸면 됩니다.
 const hear=$('.ct-hear');let talking=false;
 function hush(){if(!talking)return;talking=false;try{speechSynthesis.cancel()}catch{}hear.textContent='듣기';hear.setAttribute('aria-pressed','false')}
 hear.onclick=()=>{if(talking){hush();return}const p=stops[cur];if(!p)return;const S=window.speechSynthesis;if(!S){toast('이 브라우저는 읽어 주기를 지원하지 않아요.');return}CityJourney.stopSpeech?.();S.cancel();
  const body=plain(p).split('\n').map(s=>s.trim()).filter(s=>s&&!/https?:|^▶|^\[.*\]$|latpeed|^관련 영상/.test(s)).join('\n'),parts=(title(p)+'.\n'+(body||hook(p))).split(/(?<=[.!?\n])\s*/).filter(s=>s.trim());
  talking=true;hear.textContent='멈추기';hear.setAttribute('aria-pressed','true');const me=cur;parts.forEach((t,i)=>{const u=new SpeechSynthesisUtterance(t);u.lang='ko-KR';u.rate=.95;if(i===parts.length-1)u.onend=()=>{if(talking&&me===cur)hush()};u.onerror=e=>{if(talking&&!/interrupt|cancel/.test(e.error)){hush();toast('이 기기에서는 읽어 주기를 시작하지 못했어요.')}};S.speak(u)})};

 /* ---------- 지도 위 그림 표시 ---------- */
 function area(){const m=host.getBoundingClientRect();return{top:phone()?64:60,bottom:(walk.hidden?60:m.bottom-walk.getBoundingClientRect().top)+14,left:phone()?34:60,right:phone()?34:60}}
 const base=()=>{const a=area();return Math.max(36,Math.min(phone()?60:stops.length>11?62:72,Math.sqrt(Math.max(1,(host.clientWidth-a.left-a.right+30)*(host.clientHeight-a.top-a.bottom+30))/(stops.length*3.6))))};
 function fit(){const r=route();if(!r||!map)return;const b=new google.maps.LatLngBounds();(stops.length>1?[...stops,...r.paths.flat()]:r.paths.flat()).forEach(p=>b.extend({lat:p.lat,lng:p.lng}));if(b.isEmpty())return;map.fitBounds(b,area());google.maps.event.addListenerOnce(map,'idle',()=>{fitZ=map.getZoom();layer?.draw()})}
 function center(){const p=stops[cur];if(!p||!map)return;const a=area(),h=host.clientHeight,pr=layer?.getProjection?.();map.panTo({lat:p.lat,lng:p.lng});map.panBy(0,(a.bottom-a.top)/2-20)}
 function pins(){if(layer){layer.setMap(null);layer=null}if(!map||!stops.length)return;const L=class extends google.maps.OverlayView{
  onAdd(){this.box=el('div','ct-layer');this.svg=document.createElementNS('http://www.w3.org/2000/svg','svg');this.svg.setAttribute('class','ct-lines');this.box.append(this.svg);
   this.b=stops.map((p,i)=>{const b=el('button','ct-pin');b.type='button';const im=new Image();im.src=iconOf(p);im.alt='';const n=el('b','');n.textContent=i+1;const t=el('span','');t.textContent=title(p);b.append(im,n,t);b.setAttribute('aria-label',(i+1)+'번 '+title(p));b.dataset.placeKey=p.key;b.onclick=()=>i===cur?openSource(p):go(i);google.maps.OverlayView.preventMapHitsAndGesturesFrom(b);this.box.append(b);return b});
   this.getPanes().overlayMouseTarget.append(this.box);this.mark()}
  mark(){this.b?.forEach((b,i)=>{const on=i===cur;b.classList.toggle('ct-cur',on);if(on)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')})}
  draw(){const pr=this.getProjection();if(!pr||!this.b)return;const z=map.getZoom(),W=Math.max(34,Math.min(112,base()+(z-fitZ)*13));this.box.style.setProperty('--w',W+'px');
   const o=stops.map(p=>{const q=pr.fromLatLngToDivPixel(new google.maps.LatLng(p.lat,p.lng));return[q.x,q.y]}),a=o.map(([x,y],i)=>[x+(i%2?.6:-.6),y+i*.01]),mx=W*.94,my=W*.8;
   for(let k=0;k<140;k++){if(k<100)a.forEach((p,i)=>{p[0]+=(o[i][0]-p[0])*.06;p[1]+=(o[i][1]-p[1])*.06});for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const dx=a[j][0]-a[i][0],dy=a[j][1]-a[i][1],ox=mx-Math.abs(dx),oy=my-Math.abs(dy);if(ox<=0||oy<=0)continue;if(ox<oy){const s=(dx<0?-1:1)*ox*.5;a[i][0]-=s;a[j][0]+=s}else{const s=(dy<0?-1:1)*oy*.5;a[i][1]-=s;a[j][1]+=s}}}
   let s='';a.forEach(([x,y],i)=>{const b=this.b[i];b.style.left=x+'px';b.style.top=y+'px';b.style.zIndex=10+Math.round((y-o[0][1])/8+200);const d=Math.hypot(x-o[i][0],y-o[i][1]);if(d>7)s+=`<path d="M${o[i][0]} ${o[i][1]}L${x} ${y-W*.12}"/>`;s+=`<circle cx="${o[i][0]}" cy="${o[i][1]}" r="5"/>`});this.svg.innerHTML=s}
  onRemove(){this.box?.remove();this.b=null}};layer=new L();layer.setMap(map)}

 /* ---------- 기존 화면과 잇기 ---------- */
 function lift(){const v=home.hidden?walk.hidden?0:walk.offsetHeight:home.offsetHeight;document.documentElement.style.setProperty('--ct-h',v+'px')}
 let was='',chk=0;
 function sync(){if(!map||!sourceReady)return;const c=document.body.classList;if(c.contains('course-open')&&!allow){CityCourseDrawer.hide();return}if(!c.contains('course-open'))allow=false;
  const r=route(),busy=c.contains('dk-on')||c.contains('course-open')||document.querySelector('#detail')?.open,plainMap=!selectedCourse&&!search.value.trim()&&selectedCategories===null&&!libraryMode&&!sourceVideoOnly;
  if(!r&&layer){layer.setMap(null);layer=null;sig='';fitted=''}
  if(r)build();if(plainMap)drawHome();
  walk.hidden=!r||busy;home.hidden=!plainMap||busy;if(walk.hidden&&talking)hush();
  const set=(k,v)=>{if(c.contains(k)!==v)c.toggle(k,v)};set('ct-walking',!!r&&!c.contains('dk-on'));set('ct-homing',!home.hidden);layer?.box&&(layer.box.hidden=c.contains('dk-on'));lift();
  const now=walk.hidden+'|'+sig;if(now!==was){was=now;if(!walk.hidden)show(cur,false)}
  if(r&&!walk.hidden&&fitted!==r.name){fitted=r.name;fit();clearTimeout(chk);chk=setTimeout(()=>{if(walk.hidden||!layer?.b||fitted!==r.name)return;const top=walk.getBoundingClientRect().top,h=host.getBoundingClientRect();if(layer.b.some(b=>{const q=b.getBoundingClientRect();return q.bottom>top||q.top<h.top||q.left<h.left||q.right>h.right}))fit()},1100)}
  decorate()}
 function decorate(){document.querySelectorAll('.course-outline button[data-j-open]:not(.ct-in)').forEach(b=>{const p=sourcePoints.find(x=>x.key===b.dataset.jOpen);b.classList.add('ct-in');if(!p)return;const i=new Image();i.src=iconOf(p);i.alt='';i.className='ct-li';b.firstElementChild.after(i)});
  document.querySelectorAll('.course-choice-row[data-j-course]:not(.ct-in)').forEach(b=>{b.classList.add('ct-in');const i=new Image();i.src=courseIcon(b.dataset.jCourse);i.alt='';i.className='ct-li';b.prepend(i)})}
 host.append(home,walk); {const mk=(c,t,l,d)=>{const b=el('button','ct-arr '+c);b.type='button';b.textContent=t;b.setAttribute('aria-label',l);b.onclick=()=>{const r=home.querySelector('.ct-row');r.scrollBy({left:d*r.clientWidth*.8,behavior:'smooth'})};home.append(b);return b},L=mk('l','‹','이전 코스',-1),N=mk('r','›','다음 코스',1),f=()=>{const r=home.querySelector('.ct-row');if(!r)return;L.disabled=r.scrollLeft<8;N.disabled=r.scrollLeft>r.scrollWidth-r.clientWidth-8};home.addEventListener('scroll',f,true);addEventListener('resize',f);setInterval(f,1200)}let q=0;const soon=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;sync()})};
 const oldRender=renderSource;renderSource=function(...a){const v=oldRender(...a);soon();return v};
 const oldOpen=openSource;openSource=function(p){hush();const i=stops.findIndex(s=>s.key===p.key);if(selectedCourse&&i>=0)show(i,false);const v=oldOpen(p);const h=document.querySelector('#detail .detail-heading');if(h&&ICON[idOf(p)]&&!h.querySelector('.ct-big')){const im=new Image();im.src=iconOf(p);im.alt='';im.className='ct-big';h.prepend(im)}soon();return v};
 const oldEnds=renderEndpoints;renderEndpoints=function(){oldEnds();if(selectedCourse&&route())endpointMarkers.forEach(m=>{m.setLabel(null);m.setIcon({path:google.maps.SymbolPath.CIRCLE,scale:6,fillColor:'#155b51',fillOpacity:1,strokeColor:'#fff',strokeWeight:2})})};
 const oldInit=window.initMap;window.initMap=function(){oldInit();const Base=CompactOverlay;CompactOverlay=class extends Base{onAdd(){super.onAdd();const g=this.group,e=this.el;if(!e)return;
   if(selectedCourse&&route()&&g.every(p=>stopNumber(p))){e.style.display='none';if(this.videoBadge)this.videoBadge.style.display='none';return}
   if(g.length===1&&e.classList.contains('compact-pin')&&!stopNumber(g[0])){e.classList.add('ct-mini');e.innerHTML='<img alt="" src="'+iconOf(g[0])+'">'}}};renderSource()};
 courseControl.addEventListener('change',()=>{fitted='';soon()});
 document.querySelector('#courseReopen')?.addEventListener('click',()=>{allow=true},true);
 new MutationObserver(soon).observe(document.body,{attributes:true,attributeFilter:['class']});
 const dlg=document.querySelector('#detail');if(dlg)new MutationObserver(soon).observe(dlg,{attributes:true,attributeFilter:['open']});
 const pop=document.querySelector('#courseChoices')||document.body;document.addEventListener('click',()=>requestAnimationFrame(()=>requestAnimationFrame(decorate)));
 addEventListener('source-updated',()=>{homeSig='';sig='';soon()});addEventListener('resize',()=>{soon();layer?.draw()});
 window.CuteWalk={go,fit,icon:iconOf,get state(){return{cur,n:stops.length}}};
})();
