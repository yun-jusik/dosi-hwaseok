/* Live-element coaching: no copied screens, no fabricated visits, no backdrop. */
(()=>{
 let active=false,index=0,target=null,raf=0,transitioning=false;
 const layer=document.createElement('div');layer.id='mapCoach';layer.setAttribute('popover','manual');
 layer.innerHTML='<div class="coach-ring" aria-hidden="true"><span>여기</span></div><section class="coach-tip" role="region" aria-label="지도 위 사용 안내"><div class="coach-top"><b id="coachCount"></b><button data-coach="stop">설명 건너뛰기 ×</button></div><h2 id="coachTitle"></h2><p id="coachText"></p><p id="coachAction"></p><button data-coach="next" class="coach-next"></button></section>';
 document.body.append(layer);const ring=layer.querySelector('.coach-ring'),tip=layer.querySelector('.coach-tip');
 const q=s=>document.querySelector(s),visible=e=>!!e&&e.getClientRects().length>0;
 const steps=[
 {target:'#compareCourses',title:'1. 코스 또는 장소를 고릅니다',text:'코스 고르기에서 연결된 장소 수를 확인하세요. 검색에서는 동네나 장소 이름으로 찾을 수 있습니다.',next:'다음 · 사진 확인'},
 {target:'.mapwrap',title:'2. 번호나 장소를 누릅니다',text:'사진·설명을 바로 읽을 수 있습니다. 녹색 표시는 주변 기록, 파란 번호는 선택한 코스의 장소입니다. 기록은 선택 사항입니다.',next:'다음 · 찾아가기'},
 {target:'.mapwrap',title:'3. 도보 길찾기로 이동합니다',text:'장소 화면의 카카오맵 버튼에서 출발지와 도보를 선택하세요. 다음 장소 버튼은 기록 없이 사용할 수 있습니다. 원본 경로선은 참고 기록이며 통행을 보장하지 않습니다.',next:'시작하기'}
 ];
 function finish(){const wasActive=active;active=false;target=null;cancelAnimationFrame(raf);if(layer.matches(':popover-open'))layer.hidePopover();document.body.classList.remove('coach-active');window.CityEasyWalk?.markGuideDone();if(wasActive)window.dispatchEvent(new Event('city-coach-ended'));}
 function position(){if(!active||!target)return;const r=target.getBoundingClientRect(),w=innerWidth,h=innerHeight,pad=8;
 const rect={left:Math.max(4,r.left-5),top:Math.max(4,r.top-5),right:Math.min(w-4,r.right+5),bottom:Math.min(h-4,r.bottom+5)};
 Object.assign(ring.style,{left:rect.left+'px',top:rect.top+'px',width:Math.max(0,rect.right-rect.left)+'px',height:Math.max(0,rect.bottom-rect.top)+'px'});
 const tw=Math.min(320,w-24);tip.style.width=tw+'px';const th=tip.offsetHeight;
 const candidates=[{x:rect.right+14,y:rect.top},{x:rect.left-tw-14,y:rect.top},{x:rect.left,y:rect.bottom+14},{x:rect.left,y:rect.top-th-14}];
 const fits=c=>c.x>=12&&c.x+tw<=w-12&&c.y>=12&&c.y+th<=h-12;
 let pos=candidates.find(fits);
 if(!pos){const above=rect.top,below=h-rect.bottom;pos={x:Math.max(12,Math.min(w-tw-12,rect.left)),y:above>below?12:h-th-12};}
 Object.assign(tip.style,{left:Math.max(12,Math.min(w-tw-12,pos.x))+'px',top:Math.max(12,Math.min(h-th-12,pos.y))+'px'});
 }
 function draw(){if(!active)return;const step=steps[index];target=typeof step.target==='function'?step.target():q(step.target);
 if(!visible(target)){finish();toast('화면이 바뀌어 안내를 멈췄습니다. ‘지도에서 사용법 배우기’로 다시 볼 수 있습니다.');return;}
 // Re-enter the top layer after a real modal opens; the highlighted element remains clickable.
 if(layer.matches(':popover-open'))layer.hidePopover();const parent=q('#detail')?.open?q('#detail'):document.body;if(layer.parentElement!==parent)parent.append(layer);layer.showPopover();
 target.scrollIntoView({block:innerWidth<600?'start':'center',inline:'nearest',behavior:'instant'});
 q('#coachCount').textContent=`화면 안내 ${index+1} / ${steps.length}`;
 q('#coachTitle').textContent=step.title;q('#coachText').textContent=step.text;
 q('#coachAction').textContent=step.click?'☝ 테두리 안의 실제 버튼을 눌러보세요.':step.change?'☝ 테두리 안에서 하나를 선택하세요.':'테두리 친 부분을 보세요.';
 const next=layer.querySelector('[data-coach="next"]');next.hidden=!step.next||!!step.canNext&&!step.canNext();next.textContent=step.next||'';
 position();cancelAnimationFrame(raf);raf=requestAnimationFrame(position);transitioning=false;
 }
 function advance(checked=false){if(!active||transitioning)return;const step=steps[index];if(!checked&&step.guard&&!step.guard()){q('#coachAction').textContent='먼저 내 상황을 하나 선택하세요.';return}transitioning=true;
 if(index===steps.length-1){finish();return}index++;
 // The native control's own handler runs first. These are real screens, not tutorial copies.
 queueMicrotask(draw);
 }
 function start(){if(active)finish();active=true;index=0;document.body.classList.add('coach-active');window.CityEasyWalk.capture();window.CityReader.dismissForFilter();window.CityCourseDrawer.hide();requestAnimationFrame(draw);}
 layer.addEventListener('click',e=>{const b=e.target.closest('[data-coach]');if(!b)return;e.stopPropagation();if(b.dataset.coach==='stop')finish();else advance()});
 document.addEventListener('click',e=>{if(!active||transitioning||layer.contains(e.target))return;const step=steps[index];if(step.click&&e.target.closest(step.click)){if(step.guard&&!step.guard())return;setTimeout(()=>advance(true),0)}else if(e.target.closest('#readerClose,.course-drawer-bar button'))finish();},true);
 document.addEventListener('change',e=>{if(active&&steps[index].change&&e.target.matches(steps[index].change))setTimeout(()=>advance(true),0)},true);
 document.addEventListener('keydown',e=>{if(active&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();finish()}},true);
 for(const event of ['resize','scroll'])window.addEventListener(event,()=>{if(active){cancelAnimationFrame(raf);raf=requestAnimationFrame(position)}},true);
 window.addEventListener('popstate',()=>{if(active&&index!==8&&index!==9)finish()});
 window.CityCoach={start,stop:finish};
})();
