(()=>{
document.querySelectorAll('video').forEach(v=>{v.muted=true;const p=v.play();if(p&&p.catch)p.catch(()=>{});});

document.querySelectorAll('.track').forEach(t=>{t.innerHTML+=t.innerHTML+t.innerHTML+t.innerHTML});
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const CA=document.getElementById('ca').textContent.trim();
document.querySelectorAll('.ca-mirror').forEach(e=>e.textContent=CA);
const toast=document.getElementById('toast');
function copy(){const done=()=>{toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),1500)};
  if(navigator.clipboard&&isSecureContext)navigator.clipboard.writeText(CA).then(done,fallback);else fallback();
  function fallback(){const t=document.createElement('textarea');t.value=CA;document.body.appendChild(t);t.select();try{document.execCommand('copy')}catch(e){}t.remove();done()}}
document.getElementById('copy').addEventListener('click',copy);
document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',copy));
// confetti
const cols=['#e9c46a','#fff3c4','#ffffff','#b8862b'];
function confetti(x,y){if(RM)return;for(let i=0;i<40;i++){const c=document.createElement('i');c.className='confetti';c.style.left=x+'px';c.style.top=y+'px';c.style.background=cols[i%4];document.body.appendChild(c);
  const a=Math.random()*Math.PI*2,v=6+Math.random()*9,dx=Math.cos(a)*v*22,dy=Math.sin(a)*v*16-160;
  c.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:`translate(${dx}px,${dy+320}px) rotate(${Math.random()*720}deg)`,opacity:0}],{duration:1300+Math.random()*700,easing:'cubic-bezier(.16,1,.3,1)'}).onfinish=()=>c.remove()}}
document.querySelectorAll('[data-confetti]').forEach(b=>b.addEventListener('click',e=>confetti(e.clientX,e.clientY)));
// reveals
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const t=e.target;t.classList.add('in');
  if(t.classList.contains('stagger'))[...t.children].forEach((c,i)=>c.style.transitionDelay=(i*110)+'ms');
  t.querySelectorAll('[data-count]').forEach(count);io.unobserve(t)}}),{threshold:.15});
document.querySelectorAll('.reveal,.stagger').forEach(e=>io.observe(e));
function fmt(n,s){if(s==='short'){return n>=1e9?(n/1e9).toFixed(n%1e9?1:0)+'B':n>=1e6?(n/1e6).toFixed(0)+'M':Math.round(n).toLocaleString()}return Math.round(n).toLocaleString()}
function count(el){if(el.dataset.done)return;el.dataset.done=1;const end=+el.dataset.count,s=el.dataset.fmt;if(RM){el.textContent=fmt(end,s);return}
  const t0=performance.now(),d=1600;(function f(t){const p=Math.min(1,(t-t0)/d),e=1-Math.pow(1-p,3);el.textContent=fmt(end*e,s);if(p<1)requestAnimationFrame(f)})(t0)}
// scroll + parallax
const prog=document.getElementById('progress'),nav=document.getElementById('nav');
const par=[...document.querySelectorAll('[data-parallax]')],bands=[...document.querySelectorAll('.band-bg')];
let mx=0,my=0,sy=0,tick=false;
function frame(){tick=false;const h=document.documentElement.scrollHeight-innerHeight;prog.style.transform=`scaleX(${h>0?sy/h:0})`;nav.classList.toggle('solid',sy>40);
  if(RM)return;
  par.forEach(e=>{const k=+e.dataset.parallax;const m=+(e.dataset.mouse||0);e.style.transform=`translate3d(${mx*m}px,${sy*k+my*m}px,0)`});
  document.querySelectorAll('.coin3d').forEach(e=>e.style.transform=`translate3d(${mx*-30}px,${my*-30}px,0)`);
  bands.forEach(b=>{const r=b.parentElement.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)b.style.transform=`translate3d(0,${(r.top+r.height/2-innerHeight/2)*-.12}px,0)`})}
function req(){if(!tick){tick=true;requestAnimationFrame(frame)}}
addEventListener('scroll',()=>{sy=scrollY;req()},{passive:true});
addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;req()},{passive:true});
frame();
// tilt
if(!RM&&matchMedia('(hover:hover)').matches)document.querySelectorAll('.tilt').forEach(el=>{
  el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.transform=`perspective(900px) rotateY(${x*14}deg) rotateX(${-y*14}deg) translateZ(10px)`});
  el.addEventListener('pointerleave',()=>el.style.transform='')});
// gold dust
const cv=document.getElementById('dust');if(!RM&&cv){const ctx=cv.getContext('2d');let W,H,P=[];const N=innerWidth<700?28:70;
  function rs(){W=cv.width=innerWidth;H=cv.height=innerHeight}rs();addEventListener('resize',rs);
  for(let i=0;i<N;i++)P.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.8+.4,v:Math.random()*.4+.1,o:Math.random()*.6+.2,p:Math.random()*6});
  const pc=getComputedStyle(document.documentElement).getPropertyValue('--part').trim();
  (function loop(t){ctx.clearRect(0,0,W,H);P.forEach(p=>{p.y-=p.v;p.x+=Math.sin(t/1500+p.p)*.25;if(p.y<-5){p.y=H+5;p.x=Math.random()*W}
    ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fillStyle=`rgba(${pc},${p.o*(.6+.4*Math.sin(t/700+p.p))})`;ctx.shadowBlur=8;ctx.shadowColor=`rgba(${pc},.8)`;ctx.fill()});requestAnimationFrame(loop)})(0)}
})();
