(()=>{const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
const obs=()=>document.querySelectorAll('.rv:not(.in)').forEach(el=>io.observe(el));obs();
document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x===t));document.querySelectorAll('.dossier').forEach(d=>d.classList.toggle('on',d.id==='d-'+t.dataset.t));document.querySelectorAll('.dossier.on .rv').forEach(el=>el.classList.add('in'))}));
const secs=[...document.querySelectorAll('[data-floor]')],fl=document.getElementById('fl'),arr=document.getElementById('arr'),lis=[...document.querySelectorAll('.elev li')];
const track=document.getElementById('track'),arch=document.getElementById('archive'),bg=document.querySelector('.lobby-bg');let last=0,tick=false;
function upd(){tick=false;const y=scrollY,h=innerHeight;let cur='L';secs.forEach(s=>{if(s.getBoundingClientRect().top<h*.5)cur=s.dataset.floor});
if(fl.textContent!==cur){fl.textContent=cur;lis.forEach(l=>l.classList.toggle('on',l.dataset.f===cur))}arr.textContent=y>=last?'▲':'▼';last=y;
if(!rm){if(bg&&y<h*1.2)bg.style.transform='scale(1.08) translate3d(0,'+(y*.25)+'px,0)';
const r=arch.getBoundingClientRect(),tot=arch.offsetHeight-h;if(r.top<h&&r.bottom>0){const p=Math.min(1,Math.max(0,-r.top/tot));const max=track.scrollWidth-innerWidth+innerWidth*.12;track.style.transform='translate3d('+(-p*Math.max(0,max))+'px,0,0)'}}}
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});upd();
if(!rm&&matchMedia('(pointer:fine)').matches)document.querySelectorAll('.tilt').forEach(el=>{el.addEventListener('pointermove',e=>{const b=el.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;el.style.transform='perspective(800px) rotateY('+(x*10)+'deg) rotateX('+(-y*10)+'deg) translateZ(6px)'});el.addEventListener('pointerleave',()=>{el.style.transform=''})});
})();