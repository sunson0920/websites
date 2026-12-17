(()=>{
const CA=(document.getElementById('caText')||{}).textContent.trim()||'TBA';
document.querySelectorAll('.caMirror').forEach(e=>e.textContent=CA);
const toast=document.getElementById('toast');
function say(t){toast.textContent=t;toast.classList.add('show');clearTimeout(say.t);say.t=setTimeout(()=>toast.classList.remove('show'),1800)}
function confetti(x,y){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const cols=['#F5C542','#FFE28A','#8B0E1A','#2BD9A8','#FFF7E6'];for(let i=0;i<26;i++){const c=document.createElement('i');c.className='confetti';c.style.left=x+'px';c.style.top=y+'px';c.style.background=cols[i%5];document.body.appendChild(c);const a=Math.random()*Math.PI*2,v=80+Math.random()*160;c.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:'translate('+Math.cos(a)*v+'px,'+(Math.sin(a)*v+160)+'px) rotate('+(Math.random()*720)+'deg)',opacity:0}],{duration:1000+Math.random()*500,easing:'cubic-bezier(.16,1,.3,1)'}).onfinish=()=>c.remove()}}
document.querySelectorAll('.js-copy').forEach(b=>b.addEventListener('click',e=>{confetti(e.clientX,e.clientY);if(CA==='TBA'){say('CA: TBA — coming soon 敬请期待');return}navigator.clipboard.writeText(CA).then(()=>say('已复制 CA copied!'),()=>say(CA))}));
document.querySelectorAll('a[href="#buy"]').forEach(a=>a.addEventListener('click',e=>confetti(e.clientX,e.clientY)));
document.querySelectorAll('.card3d').forEach(c=>c.addEventListener('click',()=>c.classList.toggle('flip')));
// reveals
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
document.querySelectorAll('.reveal,.stagger').forEach(el=>io.observe(el));
// counters
const co=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target,to=+el.dataset.count,t0=performance.now();co.unobserve(el);(function f(t){const p=Math.min(1,(t-t0)/1200);el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})(t0)}),{threshold:.5});
document.querySelectorAll('[data-count]').forEach(el=>co.observe(el));
// scroll: progress, parallax, radical
const prog=document.getElementById('progress'),pars=[...document.querySelectorAll('[data-par]')],pin=document.querySelector('.radical-pin'),glyphs=[...document.querySelectorAll('.glyph')];
let ticking=false;
function onScroll(){ticking=false;const y=scrollY,h=document.documentElement.scrollHeight-innerHeight;prog.style.transform='scaleX('+(h>0?y/h:0)+')';
pars.forEach(el=>{const r=el.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;el.style.transform='translate3d(0,'+(-r.top*+el.dataset.par)+'px,0)'});
if(pin){const r=pin.getBoundingClientRect(),tot=r.height-innerHeight,p=Math.max(0,Math.min(1,-r.top/tot));glyphs.forEach((g,i)=>{const q=Math.max(0,Math.min(1,p*1.6-i*.25));g.style.setProperty('--p',q.toFixed(3))})}}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();
// pointer tilt on hero + steps
const stage=document.getElementById('heroStage');const fine=matchMedia('(pointer:fine)').matches;
if(fine){addEventListener('pointermove',e=>{const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;if(scrollY<innerHeight)stage.style.transform='rotateY('+(x*10)+'deg) rotateX('+(-y*8)+'deg)'},{passive:true});
document.querySelectorAll('.tilt').forEach(c=>{c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform='rotateY('+(x*16)+'deg) rotateX('+(-y*16)+'deg) translateZ(10px)'});c.addEventListener('pointerleave',()=>c.style.transform='')})}
// gold sparks canvas (paused offscreen)
const cv=document.getElementById('sparks');if(cv&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const ctx=cv.getContext('2d');let W,H,ps=[],run=true;const N=innerWidth<600?40:90;
function rs(){W=cv.width=cv.offsetWidth;H=cv.height=cv.offsetHeight}rs();addEventListener('resize',rs);
for(let i=0;i<N;i++)ps.push({x:Math.random(),y:Math.random(),r:.6+Math.random()*2.2,v:.0006+Math.random()*.0016,o:Math.random()*6});
new IntersectionObserver(es=>{run=es[0].isIntersecting;if(run)requestAnimationFrame(draw)}).observe(cv);
function draw(t){if(!run)return;ctx.clearRect(0,0,W,H);for(const p of ps){p.y-=p.v;if(p.y<-.02)p.y=1.02;const a=.35+.35*Math.sin(t/600+p.o);ctx.fillStyle='rgba(255,226,138,'+a+')';ctx.beginPath();ctx.arc(p.x*W+Math.sin(t/1500+p.o)*12,p.y*H,p.r,0,7);ctx.fill()}requestAnimationFrame(draw)}requestAnimationFrame(draw)}
})();