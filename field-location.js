/* Location is requested only by an explicit visitor action; never stored or uploaded. */
(()=>{
 const button=document.querySelector('#locate');let watch=null,dot=null,accuracy=null,run=0;
 const label=()=>{button.textContent=watch===null?'◎ 위치 추적 켜기':'■ 위치 추적 끄기';button.setAttribute('aria-label',button.textContent);button.setAttribute('aria-pressed',String(watch!==null))};
 function stop(){run++;if(watch!==null)navigator.geolocation?.clearWatch(watch);watch=null;dot?.setMap(null);accuracy?.setMap(null);dot=accuracy=null;label()}
 button.onclick=()=>{if(watch!==null){stop();return}if(!map)return toast('지도를 준비하고 있습니다. 잠시 후 눌러 주세요.');if(!navigator.geolocation)return toast('위치를 사용할 수 없습니다. 장소의 카카오맵 길찾기를 이용하세요.');const token=++run;
  watch=navigator.geolocation.watchPosition(p=>{if(token!==run)return;const ll={lat:p.coords.latitude,lng:p.coords.longitude};if(!Number.isFinite(ll.lat)||!Number.isFinite(ll.lng))return;if(!dot){dot=new google.maps.Circle({map,center:ll,radius:5,strokeColor:'#fff',strokeWeight:2,fillColor:'#2876de',fillOpacity:1});accuracy=new google.maps.Circle({map,center:ll,radius:Math.max(0,p.coords.accuracy||0),strokeColor:'#2876de',strokeOpacity:.3,fillColor:'#2876de',fillOpacity:.1});map.setZoom(17)}else{dot.setCenter(ll);accuracy.setCenter(ll);accuracy.setRadius(Math.max(0,p.coords.accuracy||0))}map.panTo(ll);button.title='위치 오차 약 '+Math.round(p.coords.accuracy||0)+'m · 위치 추적 끄기';},e=>{if(token!==run)return;stop();toast(e.code===1?'위치 권한이 허용되지 않았습니다. 카카오맵 길찾기를 이용하세요.':'위치를 확인하지 못했습니다. 다시 누르거나 카카오맵 길찾기를 이용하세요.');},{enableHighAccuracy:true,maximumAge:5000,timeout:15000});label();
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});window.addEventListener('pagehide',stop);label();
})();
