/* speed pass: lazy-load + pause offscreen background videos and character clips; at most 2 playing at once */
(function(){
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches, MAX=2;
var vids=[].slice.call(document.querySelectorAll('video'));
var vis=new Map();
vids.forEach(function(v){v.removeAttribute('autoplay');v.autoplay=false;v.pause();v.preload='none';
  if(v.classList.contains('mss-bgvid')){[].forEach.call(v.querySelectorAll('source'),function(s){if(s.getAttribute('src')){s.dataset.src=s.getAttribute('src');s.removeAttribute('src')}});v.removeAttribute('src')}
  else if(v.getAttribute('src')){v.dataset.src=v.getAttribute('src');v.removeAttribute('src')}
  vis.set(v,false)});
function load(v){if(v.dataset.loaded)return;v.dataset.loaded='1';
  [].forEach.call(v.querySelectorAll('source'),function(s){if(s.dataset.src)s.setAttribute('src',s.dataset.src)});
  if(v.dataset.src)v.src=v.dataset.src;v.preload='auto';v.load()}
function schedule(){if(RM||document.hidden){vids.forEach(function(v){v.pause()});return}
  var cand=vids.filter(function(v){return vis.get(v)});
  var cy=innerHeight/2;
  cand.sort(function(a,b){var ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();return Math.abs(ra.top+ra.height/2-cy)-Math.abs(rb.top+rb.height/2-cy)});
  var keep=cand.slice(0,MAX);
  vids.forEach(function(v){if(keep.indexOf(v)<0){if(!v.paused)v.pause()}else{load(v);if(v.paused){var p=v.play();if(p&&p.catch)p.catch(function(){})}}})}
var io=new IntersectionObserver(function(es){es.forEach(function(e){vis.set(e.target,e.isIntersecting)});schedule()},{rootMargin:'120px 0px',threshold:0});
vids.forEach(function(v){io.observe(v)});
var t;addEventListener('scroll',function(){clearTimeout(t);t=setTimeout(schedule,120)},{passive:true});
document.addEventListener('visibilitychange',schedule);
/* limit ambient particles canvas work: hide when reduced motion already handled; cap DPR */
})();
