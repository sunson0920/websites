/* MSS Trending Kit — kit.js  (vanilla, no dependencies, ~8 KB)
   Hooks (data attributes):
   data-tilt="8"                       3D tilt on pointer
   .rv (+ .from-l/.from-r/.zoom)       scroll reveal
   data-count / data-to                count-up
   data-par="0.06"                     parallax on .bgimg
   data-mss-action="push-letters"      actor walks in and pushes the letters of [data-mss-letters] into place
   data-mss-action="door"              actor opens a door, walks in, page zooms into the next section
   data-mss-action="hscroll"           vertical scroll drives a horizontal slide track
   data-mss-action="peek"              actor peeks from an edge (data-edge=left|right|bottom), waves on hover
   data-mss-action="drag-ca"           actor runs in dragging the CA pill
   data-mss-action="react"             hop + confetti on hover/click/tap
   data-mss-action="frames"            swap pose images as frames (data-frames="a.webp,b.webp" data-fps="6")
   data-mss-action="carousel"          snap carousel + dots/arrows + autoplay
   data-mss-clip="assets/NAME"        transparent animated clip from char_anim.py (NAME.webm|.webp|.poster.webp|.json) on any .mss-actor/.mss-clip host
   data-mss-action="dance|eat|wave|jump|run|sit"  looping clip slot; plays only while visible; hop+confetti on click
   data-mss-action="drive"             clip host drives across its section as you scroll (car clip)
   push-letters / door                 also accept a clip on their .mss-actor: the video is the actor and the page reacts to its frames
   data-mss-mode="load"                (scenes) play once on page load instead of scroll-scrubbing
   Reduced motion / no-JS: every scene collapses to its end state (class mss-rm on <html>). */
(function(){'use strict';
var D=document,W=window,RM=W.matchMedia('(prefers-reduced-motion: reduce)').matches;
function $(s,r){return (r||D).querySelector(s)}function $$(s,r){return [].slice.call((r||D).querySelectorAll(s))}
function clamp(x,a,b){return Math.min(b,Math.max(a,x))}function lerp(a,b,t){return a+(b-a)*t}
function sm(a,b,x){x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}
var Kit=W.MSSKit={clamp:clamp,lerp:lerp,sm:sm};
if(RM)D.documentElement.classList.add('mss-rm');
var CA=(W.CA||(($('.ca-text')||{}).textContent)||'TBA');

/* ---------- toast + confetti/particles (single rAF canvas #fx) ---------- */
var toastEl=$('#toast');function toast(m){if(!toastEl)return;toastEl.textContent=m;toastEl.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(function(){toastEl.classList.remove('show')},2200)}
var cv=$('#fx'),cx=cv&&cv.getContext('2d'),parts=[],amb=[],cw=0,ch=0,dpr=Math.min(W.devicePixelRatio||1,2);
function cssVar(n,f){return (getComputedStyle(D.documentElement).getPropertyValue(n)||f).trim()||f}
var cols=[cssVar('--a2','#f8d12f'),cssVar('--a','#f0b90b'),'#fff3b0','#ffffff'];
function rs(){if(!cv)return;cw=W.innerWidth;ch=W.innerHeight;cv.width=cw*dpr;cv.height=ch*dpr;cx.setTransform(dpr,0,0,dpr,0,0)}
if(cv){rs();W.addEventListener('resize',rs);if(!RM)for(var i=0;i<(W.innerWidth<700?12:30);i++)amb.push({x:Math.random()*cw,y:Math.random()*ch,r:Math.random()*2+.6,v:Math.random()*.4+.15,p:Math.random()*6})}
Kit.burst=function(x,y,n){if(RM||!cv)return;n=n||40;for(var i=0;i<n;i++){var a=Math.random()*6.28,s=Math.random()*7+3;parts.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-5,r:Math.random()*5+3,l:1,c:cols[i%4]})}};
function loop(t){cx.clearRect(0,0,cw,ch);cx.fillStyle=cols[0];
 amb.forEach(function(a){a.y-=a.v;if(a.y<-5){a.y=ch+5;a.x=Math.random()*cw}cx.globalAlpha=.2+.25*Math.sin(t/700+a.p);cx.beginPath();cx.arc(a.x+Math.sin(t/1500+a.p)*10,a.y,a.r,0,6.3);cx.fill()});
 parts=parts.filter(function(p){p.x+=p.vx;p.y+=p.vy;p.vy+=.28;p.l-=.014;if(p.l<=0)return false;cx.globalAlpha=p.l;cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,p.r,0,6.3);cx.fill();return true});
 cx.globalAlpha=1;requestAnimationFrame(loop)}
if(cv&&!RM)requestAnimationFrame(loop);

/* ---------- CA copy (keeps MSS compatibility: .ca-text, var CA, [data-copy]) ---------- */
$$('.ca-text').forEach(function(e){e.textContent=CA});
function doCopy(e){var x=e&&e.clientX||cw/2,y=e&&e.clientY||ch/2;if(!CA||CA.toUpperCase()==='TBA'){toast('Contract address: TBA');Kit.burst(x,y);return}
 var done=function(){toast('Contract copied!');Kit.burst(x,y)};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(CA).then(done,done);else done()}
$$('[data-copy]').forEach(function(b){b.addEventListener('click',doCopy)});

/* ---------- reveal, counters, tilt, parallax, progress ---------- */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
$$('.rv').forEach(function(e,i){e.style.setProperty('--d',(i%5)*80+'ms');RM?e.classList.add('in'):io.observe(e)});
var cio=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;cio.unobserve(e.target);var el=e.target,to=+el.dataset.to||0,suf=el.dataset.suf||'',t0=performance.now();(function f(t){var k=Math.min(1,(t-t0)/1400);el.textContent=Math.round(to*(1-Math.pow(1-k,3)))+suf;if(k<1)requestAnimationFrame(f)})(t0)})},{threshold:.5});
$$('.count').forEach(function(e){RM?e.textContent=(e.dataset.to||0)+(e.dataset.suf||''):cio.observe(e)});
if(!RM&&matchMedia('(hover:hover)').matches){$$('[data-tilt]').forEach(function(el){var m=+el.dataset.tilt||8;
 el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;el.style.transform='perspective(800px) rotateY('+px*m*2+'deg) rotateX('+(-py*m*2)+'deg) translateZ(10px)'});
 el.addEventListener('pointerleave',function(){el.style.transform=''})});
 var wm=$('.wm');if(wm)D.addEventListener('pointermove',function(e){wm.style.setProperty('--ry',((e.clientX/W.innerWidth-.5)*-24)+'deg');wm.style.setProperty('--rx',(8+(e.clientY/W.innerHeight-.5)*-14)+'deg')})}
var prog=$('#progress'),pars=$$('[data-par]');

/* ---------- scene engine: one scroll listener, per-scene update(p) ---------- */
var A={},scenes=[],ticking=false;
function frameSwap(img,list,i){if(!list||!list.length)return;var s=list[((i%list.length)+list.length)%list.length];if(img.getAttribute('src')!==s)img.setAttribute('src',s)}
function frames(img){var l=(img.dataset.frames||'').split(',').map(function(s){return s.trim()}).filter(Boolean);l.forEach(function(s){var p=new Image();p.src=s});return l}
function bob(p,steps,amp){return -Math.abs(Math.sin(p*Math.PI*steps))*amp}

A['push-letters']=function(el){
 var h=$('[data-mss-letters]',el),actor=$('.mss-actor',el),after=$('.mss-after',el);if(!h||!actor)return;
 var txt=(h.getAttribute('data-mss-letters')||h.textContent).trim();h.setAttribute('aria-label',txt);h.textContent='';
 var ls=[];[].forEach.call(txt,function(c){var s=D.createElement('span');s.className='mss-l';s.setAttribute('aria-hidden','true');s.textContent=c===' '?'\u00a0':c;h.appendChild(s);if(c!==' ')ls.push(s)});
 var fr=frames(actor);
 return function(p){var pw=el.clientWidth,aw=actor.offsetWidth,hb=h.getBoundingClientRect(),eb=el.getBoundingClientRect(),hx0=hb.left-eb.left;
  var walk=clamp(p/.72,0,1),e=walk<.5?2*walk*walk:1-Math.pow(-2*walk+2,2)/2;
  var endX=Math.max(hx0-aw*.62,-aw*.12),x=lerp(pw+aw*.1,endX,e),fx=x+aw*.3,walking=walk>0&&walk<1;
  var celebrate=sm(.74,.9,p),jump=Math.sin(sm(.74,.95,p)*Math.PI)*-26;
  actor.style.transform='translate3d('+x+'px,'+((walking?bob(p,16,12):0)+jump)+'px,0) rotate('+(walking?Math.sin(p*Math.PI*16)*2.5:0)+'deg) scale('+(1+celebrate*.05)+')';
  if(fr.length&&walking)frameSwap(actor,fr,Math.floor(p*16));
  ls.forEach(function(s,i){var D0=pw*(.3+((i*37)%10)/38),cxl=s.offsetLeft+s.offsetWidth/2,off=clamp(fx-(hx0+cxl)-s.offsetWidth*.5,0,D0),k=off/D0;
   s.style.transform='translate3d('+off+'px,'+(-Math.sin(k*Math.PI)*34)+'px,0) rotate('+(k*(((i*53)%11)-5)*9)+'deg)';s.style.opacity=off>=D0?0:1});
  if(after){after.style.opacity=sm(.78,.95,p);after.style.transform='translateY('+(1-sm(.78,.95,p))*24+'px)'}}};

A['door']=function(el){
 var fr=$('.mss-door-frame',el),l=$('.mss-door-l',el),r=$('.mss-door-r',el),actor=$('.mss-actor',el),beh=$('.mss-door-behind',el);if(!fr||!actor)return;
 var fl=frames(actor);
 return function(p){var pw=el.clientWidth,ph=el.clientHeight,aw=actor.offsetWidth,fw=fr.offsetWidth,fh=fr.offsetHeight;
  var walk=sm(0,.3,p),open=sm(.36,.62,p),enter=sm(.62,.84,p),zoom=sm(.82,1,p);
  var acx=lerp(lerp(-aw*.5,pw*.3,walk),pw*.5,enter),sc=1-.62*enter,walking=(p>0&&p<.3)||(p>.62&&p<.84);
  actor.style.transform='translate3d('+(acx-aw/2)+'px,'+((walking?bob(p,18,10):0)-enter*ph*.07)+'px,0) scale('+sc+')';actor.style.transformOrigin='50% 100%';
  actor.style.opacity=1-sm(.78,.86,p);if(fl.length&&walking)frameSwap(actor,fl,Math.floor(p*18));
  l.style.transform='rotateY('+(-open*108)+'deg)';r.style.transform='rotateY('+(open*108)+'deg)';
  beh.style.setProperty('--light',open);beh.style.filter='brightness('+(.5+open*.5)+')';
  var k=Math.max(pw/fw,ph/fh)*1.06;fr.style.transform='scale('+(1+zoom*(k-1))+')';fr.style.borderColor=zoom>.85?'transparent':'';
  l.style.opacity=r.style.opacity=1-sm(.9,1,p)}};

A['hscroll']=function(el){var tr=$('.mss-track',el);if(!tr)return;return function(p){var max=Math.max(0,tr.scrollWidth-el.clientWidth);tr.style.transform='translate3d('+(-p*max)+'px,0,0)'}};


/* ---------- transparent character clips (char_anim.py output) ---------- */
var SAFARI=/^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent);
var WEBM=(function(){var v=D.createElement('video');return !!(v.canPlayType&&v.canPlayType('video/webm; codecs="vp9"'))&&!SAFARI})();
function mountClip(el){
 if(el._m)return el._m;var base=el.dataset.mssClip;if(!base)return null;var m={el:el,ready:false,cbs:[]};el._m=m;
 if(WEBM&&!RM){var v=D.createElement('video');v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='metadata';v.loop=el.dataset.mssLoop!=='0';v.poster=base+'.poster.webp';v.src=base+'.webm';v.setAttribute('aria-hidden','true');v.className='mss-clipmedia';m.video=v;m.media=v}
 else{var i=new Image();i.src=base+(RM?'.poster.webp':'.webp');i.alt='';i.className='mss-clipmedia';m.media=i}
 el.appendChild(m.media);
 fetch(base+'.json').then(function(r){return r.json()}).then(function(j){m.meta=j;el.style.aspectRatio=j.aspect;m.ready=true;m.cbs.forEach(function(f){f(j)})}).catch(function(){m.ready=true});
 return m}
Kit.mountClip=mountClip;
function onMeta(m,f){m.meta?f(m.meta):m.cbs.push(f)}
function playClip(m){if(m.video){var p=m.video.play();if(p&&p.catch)p.catch(function(){})}}
function clipFrame(m){var j=m.meta;if(!j||!m.video)return 0;return clamp(Math.floor(m.video.currentTime*j.fps),0,j.frames-1)}
$$('[data-mss-action="dance"],[data-mss-action="eat"],[data-mss-action="wave"],[data-mss-action="jump"],[data-mss-action="run"],[data-mss-action="sit"]').forEach(function(el){
 var m=mountClip(el);if(!m||RM)return;el.style.cursor='pointer';
 onView(el,function(v){if(!m.video)return;if(v)playClip(m);else m.video.pause()},.15);
 el.addEventListener('click',function(e){Kit.burst(e.clientX,e.clientY,30);el.classList.remove('mss-hop');void el.offsetWidth;el.classList.add('mss-hop')})});
var drives=[];
$$('[data-mss-action="drive"]').forEach(function(el){var m=mountClip(el);if(!m||RM)return;drives.push(el);onView(el.parentElement,function(v){if(m.video){if(v)playClip(m);else m.video.pause()}},.05)});
function driveTick(){drives.forEach(function(el){var pr=el.parentElement,r=pr.getBoundingClientRect(),vh=W.innerHeight;if(r.bottom<0||r.top>vh)return;var p=clamp((vh-r.top)/(vh+r.height),0,1),pw=pr.clientWidth,w=el.offsetWidth;el.style.transform='translate3d('+lerp(-w*1.1,pw*1.05,sm(.08,.92,p))+'px,'+Math.sin(p*60)*2+'px,0)'})}

/* push-letters with a clip: the video IS the actor; letters are pushed by its real leading edge (meta.front) */
A['push-letters-clip']=function(el){
 var h=$('[data-mss-letters]',el),host=$('.mss-actor[data-mss-clip]',el),after=$('.mss-after',el);if(!h||!host)return;
 var txt=(h.getAttribute('data-mss-letters')||h.textContent).trim();h.setAttribute('aria-label',txt);h.textContent='';h.style.position='relative';
 var ls=[];[].forEach.call(txt,function(c){var s=D.createElement('span');s.className='mss-l';s.setAttribute('aria-hidden','true');s.textContent=c===' '?'\u00a0':c;h.appendChild(s);if(c!==' ')ls.push(s)});
 var m=mountClip(host),started=false;host.style.width='0px';
 function layout(){var j=m.meta;if(!j)return;var pw=el.clientWidth,ph=el.clientHeight,hb=h.getBoundingClientRect(),eb=el.getBoundingClientRect(),hx1=hb.left-eb.left+ls[ls.length-1].offsetLeft+ls[ls.length-1].offsetWidth,fe=j.front[j.frames-1];
  /* word on the LEFT, character on the RIGHT: his leading edge stops at the word's right edge, so the letters end up in front of him */
  var Wd=(pw-hx1+6)/Math.max(.05,1-fe);Wd=clamp(Wd,pw*(pw<700?1:.3),Math.min(pw*1.2,ph*.82*j.aspect));host.style.width=Wd+'px';host.style.left=(pw-Wd)+'px';host.style.right='auto';host.style.bottom=host.dataset.bottom||'4vh'}
 function frame(){var j=m.meta,pw=el.clientWidth,hb=h.getBoundingClientRect(),eb=el.getBoundingClientRect(),hx0=hb.left-eb.left;
  var t=m.video?m.video.currentTime:0,idx=clipFrame(m),settle=(j.marks&&j.marks.settle)||j.duration*.5,hb2=host.getBoundingClientRect();
  var fx=hb2.left-eb.left+j.front[idx]*hb2.width,done=sm(settle,settle+.5,t);
  ls.forEach(function(s,i){var D0=pw*(.3+((i*37)%10)/38),cxl=s.offsetLeft+s.offsetWidth/2,off=clamp(fx-(hx0+cxl)-s.offsetWidth*.5,0,D0);off=off*(1-done);var k=off/D0;
   s.style.transform='translate3d('+off+'px,'+(-Math.sin(k*Math.PI)*34)+'px,0) rotate('+(k*(((i*53)%11)-5)*9)+'deg)'});
  if(after){var a=sm(settle+.2,settle+1.1,t);after.style.opacity=a;after.style.transform='translateY('+(1-a)*24+'px)'}
  if(m.video&&!m.video.ended)requestAnimationFrame(frame);else{ls.forEach(function(s){s.style.transform=''});if(after)after.style.opacity=1}}
 function begin(){if(started)return;started=true;onMeta(m,function(){layout();W.addEventListener('resize',layout);if(m.video){m.video.loop=false;m.video.currentTime=0;playClip(m);frame()}else{ls.forEach(function(s){s.style.transform=''});if(after)after.style.opacity=1}})}
 var u=function(p){if(RM){ls.forEach(function(s){s.style.transform=''});if(after)after.style.opacity=1;return}if(p>.02)begin()};u.clip=true;u.begin=begin;return u};

/* door with a clip: character walks up and pushes the door (clip); door swings open on the clip's settle mark; scroll zooms through */
A['door-clip']=function(el){
 var fr=$('.mss-door-frame',el),l=$('.mss-door-l',el),r=$('.mss-door-r',el),host=$('.mss-actor[data-mss-clip]',el),beh=$('.mss-door-behind',el);if(!fr||!host)return;
 var m=mountClip(host),started=false,openT=0;
 function layout(){var j=m.meta;if(!j)return;var pw=el.clientWidth,ph=el.clientHeight,fe=j.front[j.frames-1],fw=fr.offsetWidth;
  /* size the actor first, then park the door where his hand lands */
  var Wd=Math.min(pw*(pw<700?.8:.42),ph*.62*j.aspect),dr=pw-Wd*(1-fe)-4;fr.style.left=Math.max(fw/2+8,dr-fw/2)+'px';host.style.width=Wd+'px';host.style.left=(pw-Wd)+'px';host.style.right='auto';host.style.bottom=host.dataset.bottom||'6vh'}
 function sync(){var j=m.meta;if(!j||!m.video)return;var t=m.video.currentTime,settle=(j.marks&&j.marks.settle)||j.duration*.5;openT=sm(settle,settle+1.1,t);
  l.style.transform='rotateY('+(-openT*108)+'deg)';r.style.transform='rotateY('+(openT*108)+'deg)';beh.style.setProperty('--light',openT);beh.style.filter='brightness('+(.45+openT*.55)+')';
  if(started&&!m.video.ended)requestAnimationFrame(sync)}
 return function(p){
  if(RM){l.style.transform=r.style.transform='';return}
  if(p>.06&&!started){started=true;onMeta(m,function(){layout();W.addEventListener('resize',layout);if(m.video){m.video.loop=false;m.video.currentTime=0;playClip(m);sync()}else{openT=1;l.style.transform='rotateY(-108deg)';r.style.transform='rotateY(108deg)'}})}
  if(p<.02&&started){started=false;if(m.video){m.video.pause();m.video.currentTime=0}openT=0;l.style.transform=r.style.transform='';host.style.opacity=1}
  var o=m.video?openT:(p>.3?1:0),zoom=o>.95?sm(.66,.95,p):0,pw=el.clientWidth,ph=el.clientHeight,fw=fr.offsetWidth,fh=fr.offsetHeight,k=Math.max(pw/fw,ph/fh)*1.06;
  fr.style.transform='scale('+(1+zoom*(k-1))+')';fr.style.borderColor=zoom>.85?'transparent':'';host.style.opacity=1-sm(.64,.74,p);l.style.opacity=r.style.opacity=1-sm(.9,1,p)}};

function initScenes(){$$('[data-mss-action]').forEach(function(el){var a=el.dataset.mssAction;if(A[a]&&(el.classList.contains('mss-scene')||el.dataset.mssMode==='load')){var kk=(el.querySelector('.mss-actor[data-mss-clip]')&&A[a+'-clip'])?a+'-clip':a;var u=A[kk](el);if(!u)return;
  scenes.push({el:el,u:u,load:el.dataset.mssMode==='load',p:-1});}})}
function pinP(el){var r=el.getBoundingClientRect(),t=r.height-W.innerHeight;return t<=0?clamp(1-r.bottom/(W.innerHeight+r.height)+0,0,1):clamp(-r.top/t,0,1)}
function tick(){ticking=false;var sy=W.scrollY,dh=D.documentElement.scrollHeight-W.innerHeight;
 driveTick();if(prog)prog.style.transform='scaleX('+(dh>0?sy/dh:0)+')';
 pars.forEach(function(e){var s=e.parentElement.getBoundingClientRect();if(s.bottom>0&&s.top<W.innerHeight)e.style.transform='translate3d(0,'+((s.top+s.height/2-W.innerHeight/2)*-(+e.dataset.par))+'px,0)'});
 scenes.forEach(function(s){if(s.load)return;var r=s.el.getBoundingClientRect();if(r.bottom<-200||r.top>W.innerHeight+200)return;var p=pinP(s.el);if(Math.abs(p-s.p)>.0004){s.p=p;s.u(p)}})}
function req(){if(!ticking){ticking=true;requestAnimationFrame(tick)}}
function playLoad(s){var dur=+s.el.dataset.mssDur||3200,t0=null;s.u(0);setTimeout(function(){(function f(t){t0=t0||t;var p=clamp((t-t0)/dur,0,1);s.u(p);if(p<1)requestAnimationFrame(f)})(performance.now())},+s.el.dataset.mssDelay||500)}
function startScenes(){initScenes();
 if(RM){scenes.forEach(function(s){s.u(1)});return}
 scenes.filter(function(s){return s.load}).forEach(function(s){if(s.u.clip){s.u(0);setTimeout(s.u.begin,+s.el.dataset.mssDelay||400)}else playLoad(s)});
 W.addEventListener('scroll',req,{passive:true});W.addEventListener('resize',function(){scenes.forEach(function(s){s.p=-1});req()});req()}

/* ---------- simple actions (no scroll scrubbing) ---------- */
function onView(el,fn,th){var o=new IntersectionObserver(function(es){es.forEach(function(e){fn(e.isIntersecting,e.target)})},{threshold:th||.3});o.observe(el)}
$$('[data-mss-action="peek"]').forEach(function(el){el.classList.add('mss-peek');RM?el.classList.add('in'):onView(el.closest('.sec,section')||el,function(v){el.classList.toggle('in',v)},.25)});
$$('[data-mss-action="drag-ca"]').forEach(function(el){el.classList.add('mss-drag');RM?el.classList.add('in'):onView(el,function(v,t){if(v)t.classList.add('in')},.5)});
$$('[data-mss-action="react"]').forEach(function(el){function hop(e){el.classList.remove('mss-hop');void el.offsetWidth;el.classList.add('mss-hop');if(e&&e.type==='click'){var r=el.getBoundingClientRect();Kit.burst(r.left+r.width/2,r.top+r.height*.3,36)}}
 el.addEventListener('mouseenter',hop);el.addEventListener('click',hop);el.style.pointerEvents='auto'});
$$('[data-mss-action="frames"]').forEach(function(el){var list=frames(el),fps=+el.dataset.fps||6,i=0,t=null;if(RM||!list.length)return;
 onView(el,function(v){clearInterval(t);if(v)t=setInterval(function(){frameSwap(el,list,++i)},1000/fps)},.1)});
$$('[data-mss-action="carousel"]').forEach(function(root){var tr=$('.mss-car-track',root),kids=[].slice.call(tr.children),nav=$('.mss-car-nav',root),cur=0,auto=null;
 kids.forEach(function(_,i){var b=D.createElement('button');b.type='button';b.setAttribute('aria-label','Slide '+(i+1));b.onclick=function(){go(i)};nav&&nav.appendChild(b)});
 function go(i){cur=(i+kids.length)%kids.length;tr.scrollTo({left:kids[cur].offsetLeft-(tr.clientWidth-kids[cur].clientWidth)/2,behavior:RM?'auto':'smooth'})}
 function mark(){var c=tr.scrollLeft+tr.clientWidth/2,b=0,bd=1e9;kids.forEach(function(k,i){var d=Math.abs(k.offsetLeft+k.clientWidth/2-c);if(d<bd){bd=d;b=i}});cur=b;nav&&[].forEach.call(nav.children,function(x,i){x.classList.toggle('on',i===b)})}
 tr.addEventListener('scroll',function(){clearTimeout(mark.t);mark.t=setTimeout(mark,60)});mark();
 $$('.mss-car-arrow',root).forEach(function(a){a.onclick=function(){go(cur+(a.classList.contains('n')?1:-1))}});
 if(!RM){var run=function(){clearInterval(auto);auto=setInterval(function(){go(cur+1)},3800)};run();root.addEventListener('pointerenter',function(){clearInterval(auto)});root.addEventListener('pointerleave',run)}});

startScenes();
Kit.scenes=scenes;Kit.setP=function(i,p){var s=scenes[i];if(s){s.p=p;s.u(p)}};
})();
