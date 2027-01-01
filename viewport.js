/* Reflow into the visible area without disabling the user's magnification. */
(function(root){
 function viewportBox(layoutWidth,layoutHeight,visual){
  const finite=(n,fallback)=>Number.isFinite(n)&&n>0?n:fallback;
  const width=Math.min(finite(layoutWidth,390),finite(visual?.width,layoutWidth));
  const height=Math.min(finite(layoutHeight,844),finite(visual?.height,layoutHeight));
  return {width,height,left:Math.max(0,Number(visual?.offsetLeft)||0),top:Math.max(0,Number(visual?.offsetTop)||0),scale:finite(visual?.scale,1)};
 }
 function layoutMode(width){return width>=1200?'desktop':width>=700?'tablet':'phone'}
 if(typeof module!=='undefined')module.exports={viewportBox,layoutMode};
 if(!root.document)return;
 const doc=root.document,html=doc.documentElement;let frame=0;
 function update(){frame=0;const v=viewportBox(html.clientWidth,root.innerHeight,root.visualViewport);for(const [key,value]of Object.entries(v))html.style.setProperty('--visible-'+key,key==='scale'?String(value):value+'px');html.classList.add('visual-fit');html.dataset.visibleWidth=String(Math.round(v.width));const mode=layoutMode(v.width),changed=html.dataset.layout!==mode;html.dataset.layout=mode;root.CityViewport={...v,mode};if(changed)root.dispatchEvent(new Event('city-layout')); }
 function schedule(){if(!frame)frame=root.requestAnimationFrame(update)}
 root.visualViewport?.addEventListener('resize',schedule,{passive:true});root.visualViewport?.addEventListener('scroll',schedule,{passive:true});root.addEventListener('resize',schedule,{passive:true});root.addEventListener('pageshow',schedule);update();
 // Map gestures belong to the map; normal text outside it remains zoomable.
 doc.querySelector('#map')?.addEventListener('touchmove',e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false});
})(typeof window==='undefined'?{}:window);
