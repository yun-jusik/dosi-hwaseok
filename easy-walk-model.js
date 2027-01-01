/* Observation practice is separate from visits, stamps and the original course. */
(function(root){
 const status={found:'현장에서 찾음',screen:'화면으로 살펴봄',missing:'찾지 못함',skip:'이번에는 건너뜀'};
 function task(p){
  const n=p.name||'';
  if(n.includes('간판'))return {look:'사진 속 간판과 닮은 글씨를 찾아보세요.',question:'어떤 글씨나 가게 이름이 눈에 들어왔나요?',example:'예: 글씨가 둥글다 / 전기라는 글자가 보인다',learn:'간판에는 가게 이름과 하는 일이 적혀 있습니다. 글씨 하나도 동네를 읽는 단서가 됩니다.'};
  if(n.includes('경성전기'))return {look:'보도에서 사진과 맨홀의 무늬를 비교하세요. 차도로 내려가지 마세요.',question:'사진이나 맨홀에서 어떤 모양이 보이나요?',example:'예: 가운데 글자 / 꽃처럼 보이는 테두리',learn:'원문은 맨홀 가운데의 글자와 테두리를 옛 전기회사 흔적으로 설명합니다. 먼저 모양을 보고, 아래 원문과 맞춰보세요.'};
  if(n==='세운상가')return {look:'건물 밖에서 읽을 수 있는 간판 하나를 고르세요.',question:'그 가게는 무엇을 팔거나 고치나요?',example:'예: 부품을 판다 / 간판만으로는 모르겠다',learn:'물건을 사는 곳, 고치는 곳, 만드는 곳을 나눠 보면 같은 상가도 다르게 보입니다.'};
  if(/재개발|세운4|세운지구|수표구역/.test(n))return {look:'보도에 서서 보이는 건물과 가림막을 살펴보세요. 공사장 안에는 들어가지 마세요.',question:'사진과 지금 모습에서 다른 점 하나는?',example:'예: 간판이 바뀌었다 / 같은 곳인지 모르겠다',learn:'사진과 지금 모습이 다를 수 있습니다. 직접 본 차이와 아직 모르는 이유를 나눠 적으면 좋은 관찰 기록이 됩니다.'};
  if(/타코|골뱅이|노가리|힙지로/.test(n))return {look:'가게 밖에서 간판과 길을 살펴보세요. 물건을 살 필요는 없습니다.',question:'이 길에서 눈에 들어온 것 하나는?',example:'예: 작은 가게 / 많은 간판 / 쉬는 사람',learn:'가게 이름과 길의 모습은 사람들이 이곳을 어떻게 쓰는지 생각하게 하는 단서입니다.'};
  return {look:'사진과 주변 모습을 천천히 비교하세요.',question:'사진과 같은 점 또는 다른 점 하나는?',example:'예: 같은 글씨 / 달라진 건물 / 잘 모르겠다',learn:'정답을 맞히는 활동이 아닙니다. 보이는 것 하나를 자기 말로 남기면 됩니다.'};
 }
 const id=p=>`${p.lat},${p.lng}`;
 function fresh(stops){return {version:1,ids:stops.map(id),index:0,phase:0,answers:{},finished:false};}
 function restore(raw,stops){
  const f=fresh(stops);if(!raw||raw.version!==1||!Array.isArray(raw.ids))return f;
  const same=JSON.stringify(raw.ids)===JSON.stringify(f.ids),oldIndex=Math.max(0,Number.isInteger(raw.index)?raw.index:0),current=raw.ids[oldIndex];
  for(const k of [...new Set([...raw.ids,...f.ids])].filter(x=>typeof x==='string').slice(0,200)){const a=raw.answers?.[k];if(a)f.answers[k]={status:status[a.status]?a.status:'',note:typeof a.note==='string'?a.note.slice(0,300):'',guess:typeof a.guess==='string'?a.guess.slice(0,300):'',question:typeof a.question==='string'?a.question.slice(0,300):''};}
  const matched=f.ids.indexOf(current);f.index=matched>=0?matched:same?Math.min(oldIndex,Math.max(0,stops.length-1)):Math.max(0,f.ids.findIndex(k=>!f.answers[k]?.status));
  f.phase=matched>=0&&Number.isInteger(raw.phase)?Math.max(0,Math.min(2,raw.phase)):0;f.finished=raw.finished===true&&same;return f;
 }

 function report(state,stops){return ['내가 찾은 도시의 흔적','도시 해설가 윤주식 · 세운 골목의 간판과 전기 맨홀','내가 고른 상태와 직접 쓴 기록입니다. 방문 인증이 아닙니다.','',...stops.flatMap((p,i)=>{const a=state.answers[id(p)]||{};return [`${i+1}. ${p.name}`,status[a.status]||'아직 살펴보지 않음','내가 본 것: '+(a.note||'남긴 글 없음'),...(a.guess?['내 생각 · 아직 미확인: '+a.guess]:[]),...(a.question?['더 알아볼 질문: '+a.question]:[]),''];})].join('\n');}
 function skip(state,stops){const next=restore(state,stops),p=stops[next.index];if(!p)return next;const key=id(p);next.answers[key]={...next.answers[key],status:'skip'};if(next.index===stops.length-1)next.finished=true;else next.index++;next.phase=0;return next;}
 root.CityEasyModel={status,task,id,fresh,restore,report,skip};
})(typeof window==='undefined'?globalThis:window);
