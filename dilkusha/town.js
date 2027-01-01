{
// 가격과 판매 주소가 정해지면 여기에만 넣으세요. 비어 있으면 구매 단추는 나오지 않습니다.
const SHOP={price:'',url:''};
const {Z,GI,TI,B,I,L:LEG,P:RP,G,T,F,S0}=JSON.parse(document.getElementById('data').textContent),$=i=>document.getElementById(i);
const PR=(u,v,z=0)=>[Z.OX+(u-v)*Z.C,Z.OY+(u+v)*Z.S-z],KO=['경교장','국립기상박물관','어니스트 베델 집터','세븐일레븐 종로사직점','딜쿠샤','독립문'],H=[['9:00','18:00'],['10:00','18:00'],0,0,['9:00','18:00'],0];
const A=[PR(11,10.3,52),PR(10.4,5.5,72),PR(6.8,5.66,64),PR(6,2.3,56),PR(3.8,6,80),PR(-.45,5.6,84)],MID=[PR(11,10.3,20),PR(11,5.9,30),PR(6.9,6.2,22),PR(6,2.5,22),PR(3.5,6,40),PR(-.45,5.7,34)],ST=[PR(9.6,12.9,26),PR(.65,8.7,26)];
// 그림 속 길: 점과 이어진 길
const ND={s:[9.6,12],h1:[10.95,11.2],a:[10.95,12],b:[8.3,12],c:[8.3,8],d:[10.8,8],h2:[10.8,7.35],e:[7,8],h3:[7,7.35],f:[8.3,3.9],g:[6,3.9],h4:[6,3.3],i:[5.3,3.9],j:[5.3,7.25],h5:[3.95,7.25],k:[3.95,8],l:[-.45,8],h6:[-.45,6.4]},ED='s-a,a-h1,s-b,b-c,c-d,d-h2,c-e,e-h3,c-f,f-g,g-h4,g-i,i-j,j-h5,h5-k,k-e,k-l,l-h6'.split(',').map(x=>x.split('-'));
const way=(a,b)=>{const D={[a]:0},V={},q=[a];while(q.length){q.sort((x,y)=>D[x]-D[y]);const u=q.shift();for(const e of ED){const v=e[0]===u?e[1]:e[1]===u?e[0]:0;if(!v)continue;const d=D[u]+Math.hypot(ND[u][0]-ND[v][0],ND[u][1]-ND[v][1]);if(d<(D[v]??1e9)){D[v]=d;V[v]=u;q.push(v)}}}const o=[b];while(o[0]!==a)o.unshift(V[o[0]]);return o};
const KEY='dilkusha-iso';let S={l:'',m:'all',p:[0,1,2,3,4,5],been:[],i:-1};try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&Array.isArray(o.been)){const ok=a=>a.filter(x=>Number.isInteger(x)&&x>=0&&x<6);S.l=o.l||'';S.been=ok(o.been);if(Array.isArray(o.p)&&ok(o.p).length){S.p=ok(o.p).sort();S.m=['all','in','out','pick'].includes(o.m)?o.m:'pick'}}}catch{}
if(!T[S.l]){const n=(navigator.language||'en').toLowerCase();S.l=/^zh-(tw|hk|mo|hant)/.test(n)?'tw':T[n.slice(0,2)]?n.slice(0,2):'en'}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({l:S.l,m:S.m,p:S.p,been:S.been}))}catch{}};
const t=(k,o={})=>String(T[S.l].ui[k]).replace(/\{(\w)\}/g,(_,x)=>o[x]),nm=i=>T[S.l].ui.names[i],min=m=>Math.max(1,Math.round(m/50));
const from=i=>{const k=S.p.indexOf(i),a=k>0?S.p[k-1]+1:0;return LEG.slice(a,i+1).reduce((s,l)=>s+l.m,0)};
const shut=()=>/^Mon|January 1$/.test(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Seoul',weekday:'long',month:'long',day:'numeric'}).format(new Date()));
const gm=i=>`https://www.google.com/maps/search/?api=1&query=${G[i]}`;
// 구글 '내 지도'의 공유 주소를 여기에 넣으면 '구글 지도로 보기' 단추가 나타납니다.
const GMAP='';
/* 보기 이동 */
let V={x:0,y:0,z:1},raf=0;const map=$('map');
const box=()=>{const wide=innerWidth>=900,d=S.i>=0&&wide?0:$('dock').offsetHeight,l=S.i>=0&&wide?446:0;return{x:l,y:innerWidth<900?64:20,w:innerWidth-l,h:innerHeight-d-(innerWidth<900?64:20)}};
const fitZ=()=>{const b=box();return Math.min(b.w/(innerWidth<900?572:668),b.h/690)};
function target(){const b=box();let z=fitZ(),c=[383,425];if(S.i>=0){z=Math.min(Math.max(z*2.1,1.15),2.4);c=MID[S.i]}return{z,x:b.x+b.w/2-c[0]*z,y:b.y+b.h/2-c[1]*z}}
function paint(){$('sc').style.transform=`translate(${V.x}px,${V.y}px) scale(${V.z})`;labels()}
function fly(now){cancelAnimationFrame(raf);const a={...V},b=target(),t0=performance.now();if(now||matchMedia('(prefers-reduced-motion:reduce)').matches){V=b;return paint()}(function f(n){const k=Math.min(1,Math.max(0,(n-t0)/650)),e=1-(1-k)**3;V={x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e,z:a.z*(b.z/a.z)**e};paint();if(k<1)raf=requestAnimationFrame(f)})(t0)}
function labels(){const els=[...$('lb').querySelectorAll('.l')];if(!els.length)return;const q=els.map(e=>{const a=e.dataset.s!==undefined?ST[e.dataset.s]:A[e.dataset.i],x=V.x+a[0]*V.z,y=V.y+a[1]*V.z;return{e,x,y,w:e._w,h:e._h,cx:x,cy:y-e._h/2-(e.dataset.s!==undefined?8:16),s:e.dataset.s!==undefined}});
 const W=innerWidth,b=box();for(let n=0;n<60;n++){for(let i=0;i<q.length;i++)for(let j=0;j<i;j++){const a=q[i],c=q[j],ox=(a.w+c.w)/2+6-Math.abs(a.cx-c.cx),oy=(a.h+c.h)/2+5-Math.abs(a.cy-c.cy);if(ox>0&&oy>0){const s=a.cy<c.cy?-1:1;a.cy+=s*oy/2;c.cy-=s*oy/2}}
  for(const a of q)if(a.x>b.x-10&&a.x<W+10&&a.y>0&&a.y<innerHeight)a.cx=Math.min(W-a.w/2-8,Math.max(b.x+a.w/2+8,a.cx))}
 let s='';for(const a of q){a.e.style.transform=`translate(${a.cx-a.w/2}px,${a.cy-a.h/2}px)`;if(!a.s)s+=`<path d="M${a.cx+(a.x-a.cx)*.55} ${a.cy}L${a.x} ${a.y}" stroke="#1c2f5c" stroke-width="2.5"/><circle cx="${a.x}" cy="${a.y}" r="4" fill="#1c2f5c"/>`}$('lb').querySelector('svg').innerHTML=s}
function route(anim){const all=[];let a='s';for(const i of S.p){const w=way(a,'h'+(i+1));all.push(...(all.length?w.slice(1):w));a='h'+(i+1)}const d='M'+all.map(k=>PR(...ND[k]).map(v=>v.toFixed(1)).join(' ')).join('L');
 $('rt').innerHTML=`<path d="${d}" stroke="#fff" stroke-width="13"/><path class="${anim?'ln':''}" pathLength="1" d="${d}" stroke="#e8432a" stroke-width="8"/>`}
function info(i){return H[i]?`<p class="sm">${t('free')} · ${H[i].join('–')} · ${t('mon')}${shut()?`<br><b style="color:#b93a17">${t('closed')}</b>`:''}</p>`:`<p class="sm">${t('always')}</p>`}
function draw(anim){document.documentElement.lang={zh:'zh-Hans',tw:'zh-Hant'}[S.l]||S.l;$('lang').value=S.l;const open=S.i>=0;
 $('back').hidden=!open;$('back').textContent=t('back');$('whole').textContent=t('whole');$('ttl').hidden=open&&innerWidth<900;$('ttl').innerHTML=S.l==='en'?'Dilkusha Walk':`Dilkusha Walk<span>${t('title')}</span>`;
 $('lb').innerHTML='<svg></svg>'+(open&&innerWidth<900?[S.i]:[...A.keys()]).map(i=>{const k=S.p.indexOf(i);return`<button class="c l ${k<0?'off':''} ${S.been.includes(i)?'been':''}" data-i="${i}"><span class="n">${S.been.includes(i)?'✓':k<0?'·':k+1}</span>${nm(i)}</button>`}).join('')+(open?'':[0,1].map(i=>`<span class="l sta" data-s="${i}">${T[S.l].ui.st[i]}</span>`).join(''));
 for(const e of $('lb').querySelectorAll('.l')){e._w=e.offsetWidth;e._h=e.offsetHeight}
 $('cards').hidden=$('chips').hidden=open;$('sheet').hidden=!open;
 const pk=S.m==='pick';$('cards').innerHTML=(pk?[...A.keys()]:S.p).map(i=>{const k=S.p.indexOf(i);return`<button class="c k ${k<0?'off':'on'}" data-${pk?'tog':'i'}="${i}" ${pk?`aria-pressed="${k>=0}"`:''}><i>${k<0?'&nbsp;':t('nth',{n:k+1})+' · '+t('from',{m:min(from(i))})}</i><b>${nm(i)}</b><span>${T[S.l].s[i][0]}</span>${pk?`<span class="ck" aria-hidden="true">${k<0?'':'✓'}</span>`:''}</button>`}).join('');
 $('chips').innerHTML=['all','in','out','pick'].map(m=>`<button class="c b ${S.m===m?'on':''}" data-m="${m}">${t(m)}</button>`).join('')+(GMAP?`<a class="c b" id="gall" style="text-decoration:none;display:flex;align-items:center" href="${GMAP}">${t('gall')}</a>`:'')+`<button class="c b hot" data-copy>${t('copy')}</button>`+(SHOP.url&&SHOP.price?`<a class="c b hot" href="${SHOP.url}">${t('buy')} · ${SHOP.price}</a>`:'');
 if(open){const i=S.i,s=T[S.l].s[i],k=S.p.indexOf(i),nx=S.p[k+1];$('sheet').innerHTML=`${F[i].length?`<div id="gal">${F[i].map((x,n)=>`<button data-ph="${n}" aria-label="${nm(i)} ${n+1}/${F[i].length}"><img src="${x}" alt=""></button>`).join('')}</div>`:''}<div class="hd"><div><p class="m">${k<0?'':t('nth',{n:k+1})+' · '+t('from',{m:min(from(i))})}</p><h2>${nm(i)}</h2>${S.l==='ko'?'':`<div class="sm" lang="ko">${KO[i]}</div>`}</div></div><p>${s[1]}</p><p class="fd"><svg viewBox="0 0 24 24" fill="none" stroke="#cf431f" stroke-width="2.6" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="7"/><path d="M16 16l5 5"/></svg>${s[2]}</p><div class="r"><a class="hot" href="${gm(i)}">Google Maps</a><a href="https://map.naver.com/p/search/${encodeURIComponent(KO[i])}">Naver Map</a><button data-real>${t('real')}</button></div><details><summary>${t('more')}</summary><p>${s[3]}</p></details>${info(i)}<div class="r"><button class="${S.been.includes(i)?'ok':''}" data-been>${S.been.includes(i)?'✓ '+t('undo'):t('visited')}</button>${nx!==undefined&&k>=0?`<button data-i="${nx}">${nm(nx)} →</button>`:''}</div>`;$('sheet').scrollTop=0}
 route(anim)}
function go(i){S.i=i;const h=i<0?'#map':'#place-'+(i+1);if(location.hash!==h)history.pushState(null,'',h);draw();fly()}
let tt;const toast=x=>{$('toast').textContent=x;clearTimeout(tt);tt=setTimeout(()=>$('toast').textContent='',2200)};
const setp=(m,p)=>{S.m=m;S.p=p;save();const x=$('cards').scrollLeft,c=$('chips').scrollLeft;draw(true);$('cards').scrollLeft=m==='pick'?x:0;$('chips').scrollLeft=c;labels()};
async function copy(){const x=t('title')+'\n\n'+S.p.map((i,k)=>`${k+1}. ${nm(i)}${S.l==='ko'?'':' ('+KO[i]+')'} · ${t('from',{m:min(from(i))})}\n${gm(i)}`).join('\n');try{await navigator.clipboard.writeText(x);toast(t('copied'))}catch{$('dlg').innerHTML=`<p style="margin:0 0 8px;font-weight:700">${t('sel')}</p><textarea readonly></textarea><div class="r"><button data-close>${t('close')}</button></div>`;const a=$('dlg').querySelector('textarea');a.value=x;$('dlg').showModal();a.select()}}
function real(){const i=S.i,k=S.p.indexOf(i),a=k>0?S.p[k-1]+1:0,ls=LEG.slice(a,i+1);$('dlg').innerHTML=`<div id="real"><img alt=""><svg></svg></div><p class="sm" style="margin:10px 0 0">${T[S.l].s[i][4]} (${ls.reduce((s,l)=>s+l.m,0)} m)</p><p id="at">© OpenStreetMap contributors, Overture Maps</p><div class="r"><button data-close>${t('close')}</button></div>`;$('dlg').showModal();
 const el=$('real'),W=el.clientWidth,h=el.clientHeight,pt=ls.flatMap(l=>l.p),xs=pt.map(p=>p[0]),ys=pt.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),z=Math.max(Math.min((W-90)/Math.max(x1-x0,140),(h-90)/Math.max(y1-y0,140)),W/B[2],h/B[3]),cl=(v,a,b)=>a>b?(a+b)/2:Math.min(b,Math.max(a,v)),X=cl((x0+x1)/2,B[0]+W/2/z,B[0]+B[2]-W/2/z),Y=cl((y0+y1)/2,B[1]+h/2/z,B[1]+B[3]-h/2/z),Q=p=>[W/2+(p[0]-X)*z,h/2+(p[1]-Y)*z],o=Q(B),im=el.querySelector('img');im.src=I;im.style.cssText=`left:${o[0]}px;top:${o[1]}px;width:${B[2]*z}px;height:${B[3]*z}px`;
 const d='M'+pt.map(p=>Q(p).join(' ')).join('L'),e=Q(RP[i]),s=Q(pt[0]);const sv=el.querySelector('svg');sv.setAttribute('viewBox',`0 0 ${W} ${h}`);sv.innerHTML=`<path d="${d}" fill="none" stroke="#fff" stroke-width="12" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#e8432a" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${s[0]}" cy="${s[1]}" r="8" fill="#1c2f5c" stroke="#fff" stroke-width="3"/><circle cx="${e[0]}" cy="${e[1]}" r="15" fill="#dc4a24" stroke="#fff" stroke-width="3"/><text x="${e[0]}" y="${e[1]+6}" text-anchor="middle" fill="#fff" font-size="16" font-weight="700">${k<0?'':k+1}</text>`}
document.addEventListener('click',v=>{const b=v.target.closest('button');if(!b||moved)return;const d=b.dataset;
 if(d.i!==undefined)go(+d.i);else if(d.m){setp(d.m,d.m==='all'?[0,1,2,3,4,5]:d.m==='in'?[0,1,4]:d.m==='out'?[2,3,5]:S.p);fly()}
 else if(d.tog!==undefined){const i=+d.tog,p=S.p.includes(i)?S.p.filter(x=>x!==i):[...S.p,i].sort();p.length?setp('pick',p):toast(t('one'));$('cards').querySelector(`[data-tog="${i}"]`)?.focus({preventScroll:true})}
 else if(d.ph!==undefined){$('dlg').innerHTML=`<img id="big" alt="${nm(S.i)}" src="${F[S.i][d.ph]}"><div class="r"><button data-close>${t('close')}</button></div>`;$('dlg').showModal()}else if('copy' in d)copy();else if('real' in d)real();else if('close' in d)$('dlg').close();
 else if('been' in d){S.been=S.been.includes(S.i)?S.been.filter(x=>x!==S.i):[...S.been,S.i];save();const y=$('sheet').scrollTop;draw();$('sheet').scrollTop=y;labels()}
 else if(b.id==='back'||b.id==='whole')go(-1)});
$('dlg').addEventListener('click',e=>{if(e.target===$('dlg'))$('dlg').close()});
$('lang').onchange=e=>{S.l=e.target.value;save();draw();fly(true)};
/* 끌기, 두 손가락, 휠 */
const pts=new Map();let moved=false,last;
const zoom=(x,y,k)=>{const f=fitZ(),z=Math.min(3.4,Math.max(f*.85,V.z*k));k=z/V.z;V={z,x:x-(x-V.x)*k,y:y-(y-V.y)*k};lim();paint()};
const lim=()=>{V.x=Math.min(innerWidth*.6-60*V.z,Math.max(innerWidth*.4-700*V.z,V.x));V.y=Math.min(innerHeight*.6-100*V.z,Math.max(innerHeight*.4-740*V.z,V.y))};
map.addEventListener('pointerdown',e=>{cancelAnimationFrame(raf);pts.set(e.pointerId,[e.clientX,e.clientY]);moved=false;last=[e.clientX,e.clientY]});
addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const o=pts.get(e.pointerId),n=[e.clientX,e.clientY];if(Math.hypot(n[0]-last[0],n[1]-last[1])>6)moved=true;if(pts.size===2){const q=[...pts].find(([k])=>k!==e.pointerId)[1],r=Math.hypot(n[0]-q[0],n[1]-q[1])/(Math.hypot(o[0]-q[0],o[1]-q[1])||1);zoom((n[0]+q[0])/2,(n[1]+q[1])/2,r)}else if(moved){V.x+=n[0]-o[0];V.y+=n[1]-o[1];lim();paint()}pts.set(e.pointerId,n)});
const up=e=>{if(!pts.delete(e.pointerId))return;if(e.type==='pointerup'&&!moved&&!pts.size&&!e.target.closest('button')){const x=(e.clientX-V.x)/V.z,y=(e.clientY-V.y)/V.z;let b=-1,m=54;MID.forEach((p,i)=>{const d=Math.hypot(p[0]-x,p[1]-y);if(d<m){m=d;b=i}});if(b>=0)go(b)}setTimeout(()=>{if(!pts.size)moved=false},0)};
addEventListener('pointerup',up);addEventListener('pointercancel',up);map.addEventListener('wheel',e=>{e.preventDefault();cancelAnimationFrame(raf);zoom(e.clientX,e.clientY,Math.exp(-e.deltaY*.0016))},{passive:false});
addEventListener('keydown',e=>{if(e.key==='Escape'&&S.i>=0&&!$('dlg').open)go(-1)});
/* 움직이는 차 */
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const CAR=[[0,-4,8.06,17,8.06,46,0],[0,16,11.72,-2,11.72,61,-20],[1,8.34,17,8.34,-4,31,-9],[2,-3,12.06,18,12.06,37,-15],[3,1.48,-4,1.48,15,27,-4],[4,15,3.62,-6,3.62,33,-22]];
$('sc').style.width=Z.W+'px';$('sc').style.height=Z.H+'px';$('mid').setAttribute('viewBox',`0 0 ${Z.W} ${Z.H}`);
$('mid').innerHTML=`<defs><clipPath id="isl"><path d="${Z.island}"/></clipPath></defs><g id="rt" fill="none" stroke-linecap="round" stroke-linejoin="round"></g><g clip-path="url(#isl)">${CAR.map(([c,u,v,a,b,d,o],i)=>{const p=PR(u,v),q=PR(a,b),z=PR(0,0),m=still?.45:0;return`<g transform="translate(${p[0]-z[0]+(q[0]-p[0])*m} ${p[1]-z[1]+(q[1]-p[1])*m})">${still?'':`<animateTransform attributeName="transform" type="translate" from="${p[0]-z[0]} ${p[1]-z[1]}" to="${q[0]-z[0]} ${q[1]-z[1]}" dur="${d}s" begin="${o}s" repeatCount="indefinite"/>`}${Z.cars[c]}</g>`}).join('')}</g>`;
$('g').src=GI;$('t').src=TI;
const rt=()=>{const m=location.hash.match(/^#place-([1-6])$/);S.i=m?m[1]-1:-1;draw(true);fly(!V.ok);V.ok=1};rt();fly(true);
addEventListener('popstate',()=>{rt();fly()});addEventListener('resize',()=>{draw();fly(true)});document.fonts?.ready.then(()=>{draw();fly(true)});document.fonts?.addEventListener?.('loadingdone',()=>{draw();paint()});
}