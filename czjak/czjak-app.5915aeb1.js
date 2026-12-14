(function(){
'use strict';
var D=document,W=window;
var CA='0xa00350226d21b421332401c614f9cd8ad5a67777';
var RM=W.matchMedia('(prefers-reduced-motion: reduce)').matches;
var small=W.innerWidth<700;
function $(s,r){return (r||D).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||D).querySelectorAll(s))}
var toastEl=$('#toast'),tt;
function toast(m){toastEl.textContent=m;toastEl.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){toastEl.classList.remove('show')},2200)}
var isCA=function(){return CA&&CA.toUpperCase()!=='TBA'};
$$('.ca-text').forEach(function(e){e.textContent=CA});

/* confetti / sparkle canvas (one rAF loop) */
var cv=$('#fx'),cx=cv.getContext('2d'),parts=[],dpr=Math.min(W.devicePixelRatio||1,2),cw=0,ch=0;
function rs(){cw=W.innerWidth;ch=W.innerHeight;cv.width=cw*dpr;cv.height=ch*dpr;cx.setTransform(dpr,0,0,dpr,0,0)}
rs();W.addEventListener('resize',function(){rs();small=W.innerWidth<700});
var ambient=[];
if(!RM){for(var i=0;i<(small?14:34);i++)ambient.push({x:Math.random()*cw,y:Math.random()*ch,r:Math.random()*2+.6,v:Math.random()*.4+.15,p:Math.random()*6})}
function confetti(x,y){if(RM)return;for(var i=0;i<46;i++){var a=Math.random()*Math.PI*2,s=Math.random()*7+3;parts.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-5,r:Math.random()*5+3,l:1,c:['#f8d12f','#f0b90b','#fff3b0','#b9820a'][i%4]})}}
function loop(t){cx.clearRect(0,0,cw,ch);
 ambient.forEach(function(a){a.y-=a.v;if(a.y<-5){a.y=ch+5;a.x=Math.random()*cw}var al=.25+.25*Math.sin(t/700+a.p);cx.fillStyle='rgba(248,209,47,'+al+')';cx.beginPath();cx.arc(a.x+Math.sin(t/1500+a.p)*10,a.y,a.r,0,6.3);cx.fill()});
 parts=parts.filter(function(p){p.x+=p.vx;p.y+=p.vy;p.vy+=.28;p.l-=.014;if(p.l<=0)return false;cx.globalAlpha=p.l;cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,p.r,0,6.3);cx.fill();return true});cx.globalAlpha=1;
 requestAnimationFrame(loop)}
if(!RM)requestAnimationFrame(loop);

/* copy */
function doCopy(e){
 var x=e&&e.clientX||cw/2,y=e&&e.clientY||ch/2;
 if(!isCA()){toast('Contract address: TBA. Follow @czjakbnb for launch.');confetti(x,y);return}
 var done=function(){toast('Contract copied!');confetti(x,y)};
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(CA).then(done,function(){fb()})}else fb();
 function fb(){var t=D.createElement('textarea');t.value=CA;D.body.appendChild(t);t.select();try{D.execCommand('copy')}catch(_){}t.remove();done()}
}
$$('[data-copy]').forEach(function(b){b.addEventListener('click',doCopy);b.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();doCopy(e)}})});
$$('[data-buy]').forEach(function(b){b.addEventListener('click',function(e){confetti(e.clientX,e.clientY)})});

/* reveals + stagger */
$$('.gal .gcard,.steps .step,.soc-grid .soc,.stats>div,.ticks li').forEach(function(e,i){e.style.setProperty('--d',(i%6)*90+'ms');e.classList.add('rv')});
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
$$('.rv').forEach(function(e){if(RM)e.classList.add('in');else io.observe(e)});

/* counters */
var cio=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;cio.unobserve(e.target);var el=e.target,to=+el.dataset.to,suf=el.dataset.suf||'',t0=performance.now();(function f(t){var k=Math.min(1,(t-t0)/1400),v=Math.round(to*(1-Math.pow(1-k,3)));el.textContent=v+suf;if(k<1)requestAnimationFrame(f)})(t0)})},{threshold:.6});
$$('.count').forEach(function(e){if(RM){e.textContent=e.dataset.to+(e.dataset.suf||'')}else cio.observe(e)});

/* marquees: clone track */
$$('.mq').forEach(function(m){var h=m.innerHTML;m.innerHTML=h+h+h+h;m.style.setProperty('--n','1')});
/* make the translate distance exactly half after quadrupling */

/* scroll: progress, nav, parallax (single listener) */
var prog=$('#progress'),nav=$('#nav'),pars=$$('[data-par]'),ticking=false;
function onScroll(){ticking=false;var y=W.pageYOffset,h=D.documentElement.scrollHeight-W.innerHeight;prog.style.transform='scaleX('+(h>0?y/h:0)+')';nav.style.background=y>40?'rgba(7,6,10,.82)':'rgba(7,6,10,.5)';
 if(!RM)pars.forEach(function(p){var r=p.parentElement.getBoundingClientRect();if(r.bottom<-100||r.top>W.innerHeight+100)return;var k=(r.top+r.height/2-W.innerHeight/2)*parseFloat(p.dataset.par);p.style.transform='translate3d(0,'+k.toFixed(1)+'px,0)'})}
W.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();

/* pointer: hero parallax + wordmark tilt */
var wm=$('#wm'),art=$('#heroArt'),hero=$('#hero'),deps=$$('[data-depth]',hero),px=0,py=0,pt=false;
if(!RM&&W.matchMedia('(hover:hover)').matches){
 hero.addEventListener('pointermove',function(e){var r=hero.getBoundingClientRect();px=(e.clientX-r.left)/r.width-.5;py=(e.clientY-r.top)/r.height-.5;if(!pt){pt=true;requestAnimationFrame(function(){pt=false;
  wm.style.setProperty('--rx',(8-py*18).toFixed(1)+'deg');wm.style.setProperty('--ry',(-10+px*26).toFixed(1)+'deg');
  deps.forEach(function(d){var k=+d.dataset.depth;d.style.transform='translate3d('+(px*k).toFixed(1)+'px,'+(py*k).toFixed(1)+'px,0)'})})}});
 hero.addEventListener('pointerleave',function(){wm.style.setProperty('--rx','8deg');wm.style.setProperty('--ry','-10deg');deps.forEach(function(d){d.style.transform=''})});
}else if(!RM){ /* touch: gentle tilt by scroll */ }

/* card tilt */
if(!RM&&W.matchMedia('(hover:hover)').matches){
 $$('[data-tilt],.gcard').forEach(function(c){var m=+c.dataset.tilt||7;
  c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.classList.add('tilting');c.style.transform='perspective(800px) rotateX('+(-y*m).toFixed(1)+'deg) rotateY('+(x*m*1.4).toFixed(1)+'deg) translateZ(8px)'});
  c.addEventListener('pointerleave',function(){c.classList.remove('tilting');c.style.transform=''})});
}

/* chart overlay: activates when CA exists */
var fr=$('#ckFrame'),ov=$('#ckOv');
if(fr&&isCA()){fr.src=fr.dataset.src;ov.classList.add('hide')}

/* lightbox */
var lb=$('#lightbox'),lbi=$('#lbImg'),cards=$$('.gcard'),cur=0;
function openLB(i){cur=(i+cards.length)%cards.length;var im=$('img',cards[cur]);lbi.src=im.currentSrc||im.src;lbi.alt=im.alt;lb.hidden=false;D.body.style.overflow='hidden'}
function closeLB(){lb.hidden=true;D.body.style.overflow=''}
cards.forEach(function(c,i){c.addEventListener('click',function(e){e.preventDefault();openLB(i)})});
$('.lb-close').addEventListener('click',closeLB);$('.lb-nav.prev').addEventListener('click',function(){openLB(cur-1)});$('.lb-nav.next').addEventListener('click',function(){openLB(cur+1)});
lb.addEventListener('click',function(e){if(e.target===lb)closeLB()});
D.addEventListener('keydown',function(e){if(lb.hidden)return;if(e.key==='Escape')closeLB();if(e.key==='ArrowLeft')openLB(cur-1);if(e.key==='ArrowRight')openLB(cur+1)});
})();
