(()=>{const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const stages=[...document.querySelectorAll('.stage')],links=[...document.querySelectorAll('.map a')];
const so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&e.intersectionRatio>.45){e.target.classList.add('inview');const n=e.target.dataset.stage;links.forEach(a=>a.classList.toggle('on',a.dataset.n===n))}}),{threshold:[0,.45,.7]});
stages.forEach(s=>so.observe(s));
document.querySelectorAll('.open-d').forEach(b=>b.addEventListener('click',()=>{const s=b.closest('.stage');s.classList.add('open');b.setAttribute('aria-expanded','true');s.querySelector('.dz').setAttribute('aria-hidden','false')}));
document.querySelectorAll('.close-d').forEach(b=>b.addEventListener('click',()=>{const s=b.closest('.stage');s.classList.remove('open');s.querySelector('.open-d').setAttribute('aria-expanded','false');s.querySelector('.dz').setAttribute('aria-hidden','true')}));
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.stage.open .close-d').forEach(b=>b.click())});
const webm=document.createElement('video').canPlayType('video/webm; codecs="vp9"');
document.querySelectorAll('video.act').forEach(v=>{if(!webm||rm){const i=new Image();i.src=rm?v.poster:v.dataset.fallback;i.alt=v.getAttribute('aria-label')||'';i.loading='lazy';v.replaceWith(i)}});
if(rm)return;const vis=new Map(),vids=[...document.querySelectorAll('video.lazyv')];
function sched(){const c=[...vis.entries()].filter(e=>e[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,2).map(e=>e[0]);vids.forEach(v=>{if(c.includes(v)){v.preload='auto';if(v.paused)v.play().catch(()=>{})}else if(!v.paused)v.pause()})}
const io=new IntersectionObserver(es=>{es.forEach(e=>vis.set(e.target,e.isIntersecting?e.intersectionRatio:0));sched()},{threshold:[0,.1,.25,.5,.75,1]});
vids.forEach(v=>io.observe(v));document.addEventListener('visibilitychange',()=>{if(document.hidden)vids.forEach(v=>v.pause());else sched()});})();