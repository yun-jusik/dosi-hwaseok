/* Choice-led exploration uses existing source photos and coordinates. */
(()=>{
 const COURSE='세운상가 + 전기맨홀 코스';let chosen=null;
 const supported=()=>false;
 function question(p){const n=p.name||'';if(/경성전기/.test(n))return '이 맨홀의 글자와 무늬는 무슨 단서일까요?';if(/간판|폰트/.test(n))return '이 글씨에서 어떤 가게인지 짐작할 수 있을까요?';if(/재개발|세운4|수표구역|세운지구/.test(n))return '사진과 지금, 무엇이 달라졌을까요?';if(n==='세운상가')return '이 건물에서는 무엇을 만들고 고칠까요?';if(/골뱅이|타코/.test(n))return '가게 이름을 보면 이 골목이 다르게 보일까요?';return '이 사진에서 가장 먼저 눈에 들어온 것은?';}
 const current=()=>chosen&&numberedStops().find(p=>CityEasyModel.id(p)===chosen);
 const preview=document.querySelector('#placePreview');
 function paintPreview(){const p=current();if(!supported()||!p){preview.hidden=true;return}const n=stopNumber(p);preview.hidden=false;document.body.classList.add('has-preview');preview.classList.add('discovery-preview');preview.innerHTML=`<button class="discovery-close" aria-label="선택한 사진 닫기">×</button><small>내가 고른 곳 · 지도 ${n}번</small><h3>${esc(question(p))}</h3><p>${esc(displayPlace(p).title)}</p><p class="discovery-help">여기서 할 일: <strong>${esc(CityEasyModel.task(p).look)}</strong></p><button data-discovery-start class="easy-primary">이 장소부터 보기 →</button><small>다른 사진을 골라도 됩니다. 정답 없이, 하나만 봐도 괜찮습니다.</small><span class="discovery-location" role="status"></span>`;
 preview.querySelector('.discovery-close').onclick=()=>{chosen=null;preview.hidden=true;document.body.classList.remove('has-preview');};preview.querySelector('[data-discovery-start]').onclick=()=>CityEasyWalk.startAt(p);
 }
 function select(p){chosen=CityEasyModel.id(p);selectedPreview=p;window.selectedPreview=p;activePlace=p;window.CityCourseDrawer?.hide();renderSource();paintPreview();document.querySelector('aside').classList.toggle('open',innerWidth>=768);
 if(map){try{map.panTo({lat:p.lat,lng:p.lng});map.setZoom(18);preview.querySelector('.discovery-location').textContent='지도에서 '+stopNumber(p)+'번 표시를 확인하세요.'}catch{preview.querySelector('.discovery-location').textContent='지도 연결이 되지 않아 사진과 설명으로 볼 수 있습니다.'}}
 else preview.querySelector('.discovery-location').textContent='지도 준비 중입니다. 사진과 설명은 먼저 볼 수 있습니다.';
 }
 function enrich(){const list=document.querySelector('#sourceList');if(!list)return;list.classList.toggle('discovery-list',supported());let intro=document.querySelector('#discoveryIntro');if(!supported()){intro?.remove();preview.classList.remove('discovery-preview');return}if(!intro){intro=document.createElement('section');intro.id='discoveryIntro';list.before(intro)}intro.innerHTML='<h3>어떤 사진이 궁금한가요?</h3><p>사진 하나를 누르면 지도에서 위치가 보입니다.<br>마음이 가는 곳부터 골라보세요.</p>';
 const places=numberedStops();for(const row of list.querySelectorAll('.source-row')){const p=places.find(p=>p.key===row.dataset.placeKey);if(!p)continue;row.classList.add('discovery-card');row.classList.toggle('is-discovery-chosen',CityEasyModel.id(p)===chosen);row.setAttribute('aria-pressed',String(CityEasyModel.id(p)===chosen));row.setAttribute('aria-label',stopNumber(p)+'번 · '+question(p)+' · '+displayPlace(p).title);row.innerHTML=`<span class="discovery-photo">${p.image?sourceImg(p):'<span class="discovery-missing">사진 준비 중 · 글로 살펴보기</span>'}<b>${stopNumber(p)}</b></span><span class="discovery-copy"><strong>${esc(question(p))}</strong><small>${esc(displayPlace(p).title)}</small><span>${CityEasyModel.id(p)===chosen?'선택한 곳 · 지도에서 확인':'이 사진의 위치 보기 →'}</span></span>`;row.onclick=()=>select(p);row.querySelector('img')?.addEventListener('error',e=>{e.target.hidden=true;const note=document.createElement('small');note.className='discovery-missing';note.textContent='사진이 열리지 않습니다 · 글로 살펴보기';e.target.parentElement.append(note)},{once:true});}paintPreview();}
 const oldRender=renderSource;renderSource=function(){const panel=document.querySelector('aside'),scroll=panel?.scrollTop||0;oldRender();enrich();if(panel&&supported())panel.scrollTop=scroll};
 const oldPreview=drawPreview;drawPreview=function(){oldPreview();if(supported()&&chosen)paintPreview()};
 const oldSelect=selectPlace;selectPlace=function(p){if(supported()&&numberedStops().some(x=>x.key===p.key))select(p);else oldSelect(p)};
 window.CityDiscovery={question,browse(){CityEasyWalk.capture();CityReader.dismissForFilter();CityCourseDrawer.hide();document.querySelector('aside').classList.add('open');enrich();document.querySelector('#discoveryIntro')?.scrollIntoView({block:'nearest'});},select};
 enrich();
})();
