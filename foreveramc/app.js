(function(){
'use strict';
var C = window.CONFIG || {};
var CA = (C.ca || '').trim();
var X = (C.x || '').trim();
var TG = (C.tg || '').trim();
var $ = function(s,r){return (r||document).querySelector(s)};
var $$ = function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- toast ---------- */
var toastEl = $('#toast'), tt;
function toast(msg){ toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(function(){toastEl.classList.remove('on')}, 2400); }

/* ---------- config wiring ---------- */
var links = {
  buy:   CA ? 'https://dexscreener.com/search?q=' + CA : '',
  pump:  CA ? 'https://dexscreener.com/search?q=' + CA : '',
  chart: CA ? 'https://dexscreener.com/search?q=' + CA : '',
  x: X, tg: TG
};
var missing = { buy:'CA drops at launch 🎟️', pump:'CA drops at launch 🎟️', chart:'Chart opens once the CA drops 📈', x:'Official X drops soon', tg:'' };
$$('[data-ca]').forEach(function(el){ el.textContent = CA ? CA : 'CA drops at launch'; });
$$('[data-act="tg"]').forEach(function(el){ if(TG){ el.hidden = false; } else { el.remove(); } });
$$('.tickets').forEach(function(row){ var half = $$('.ticket', row).filter(function(t){ return !t.classList.contains('t-buy') && !t.classList.contains('t-ca'); }); if(half.length % 2) half[half.length-1].classList.add('full'); });
$$('a[data-act]').forEach(function(a){
  var k = a.getAttribute('data-act');
  if(links[k]) a.href = links[k]; else a.removeAttribute('target');
  a.addEventListener('click', function(e){
    tear(a);
    if(!links[k]){ e.preventDefault(); toast(missing[k] || 'Coming soon'); }
    else { burst(e.clientX, e.clientY, 18); }
  });
});
function copyCA(e){
  if(e) { e.preventDefault(); e.stopPropagation(); }
  if(!CA){ toast('CA drops at launch 🎟️'); return; }
  var done = function(){ toast('CA copied! Enjoy the show 🍿'); };
  if(navigator.clipboard && window.isSecureContext){ navigator.clipboard.writeText(CA).then(done, fallback); } else fallback();
  function fallback(){ var t=document.createElement('textarea'); t.value=CA; t.style.position='fixed'; t.style.opacity='0'; document.body.appendChild(t); t.select(); try{document.execCommand('copy');}catch(_){} t.remove(); done(); }
}
$$('[data-act="copy"]').forEach(function(b){ b.addEventListener('click', function(e){ copyCA(e); burst(e.clientX,e.clientY,14); }); });
$$('.t-ca').forEach(function(t){ t.addEventListener('click', function(e){ tear(t); copyCA(e); burst(e.clientX,e.clientY,14); }); });
function tear(el){ el.classList.add('tear'); setTimeout(function(){el.classList.remove('tear')}, 180); }

/* ---------- split neon headings ---------- */
$$('[data-split]').forEach(function(h){
  var txt = h.textContent; h.textContent = ''; var i = 0;
  txt.split(' ').forEach(function(word,wi){
    if(wi) h.appendChild(document.createTextNode(' '));
    var w = document.createElement('span'); w.className = 'w';
    word.split('').forEach(function(ch){
      var s = document.createElement('span'); s.className = 'ch'; s.textContent = ch;
      s.style.animationDelay = (i*0.045)+'s, '+(1+i*0.2)+'s'; i++; w.appendChild(s);
    });
    h.appendChild(w);
  });
});

/* ---------- loader ---------- */
var bar = $('.ld-bar i'), pct = 0;
var iv = setInterval(function(){ pct = Math.min(92, pct + 9); bar.style.width = pct + '%'; }, 90);
function ready(){
  clearInterval(iv); bar.style.width = '100%';
  setTimeout(function(){
    document.body.classList.add('ready');
    setTimeout(function(){ document.body.classList.add('lit'); burst(innerWidth/2, innerHeight*0.35, 40); }, 700);
    setTimeout(function(){ document.body.classList.add('gone'); }, 2300);
  }, 250);
}
if(document.readyState === 'complete') setTimeout(ready, 400); else window.addEventListener('load', function(){ setTimeout(ready, 300); });
setTimeout(function(){ if(!document.body.classList.contains('ready')) ready(); }, 4000);

/* ---------- rooms: in-view, stub punch, curtain wipe ---------- */
var rooms = $$('.room'), holes = $$('#stub .holes a'), roomName = $('#roomName'), curtain = $('#curtain');
if('IntersectionObserver' in window){
  var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting) e.target.classList.add('in'); }); }, {threshold:0.22});
  rooms.forEach(function(r){ io.observe(r); });
} else rooms.forEach(function(r){ r.classList.add('in'); });
var visited = {};
function onScroll(){
  var vh = innerHeight, mid = vh*0.5, cur = 0, close = 0;
  for(var i=0;i<rooms.length;i++){
    var r = rooms[i].getBoundingClientRect();
    if(r.top <= mid) cur = i;
    if(i>0){ // boundary = top of room i; curtain closes as it passes the middle band
      var d = Math.abs(r.top - vh*0.55) / (vh*0.22);
      close = Math.max(close, Math.max(0, 1 - d));
    }
  }
  curtain.style.setProperty('--c', reduce ? 0 : (close*close*0.62).toFixed(3));
  visited[cur] = 1;
  holes.forEach(function(h,i){ h.classList.toggle('punched', !!visited[i]); h.classList.toggle('cur', i===cur); });
  roomName.textContent = rooms[cur].getAttribute('data-room');
  // parallax bgs
  rooms.forEach(function(rm){ var b = rm.querySelector('.bg'); if(!b) return; var rr = rm.getBoundingClientRect(); if(rr.bottom < 0 || rr.top > vh) return; b.style.translate = '0 ' + (rr.top * -0.12).toFixed(1) + 'px'; });
}
var ticking = false;
addEventListener('scroll', function(){ if(!ticking){ ticking = true; requestAnimationFrame(function(){ ticking = false; onScroll(); }); } }, {passive:true});
addEventListener('resize', onScroll); onScroll();

/* ---------- popcorn canvas ---------- */
var cv = $('#popcorn'), cx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), W, H, P = [];
function size(){ W = innerWidth; H = innerHeight; cv.width = W*dpr; cv.height = H*dpr; cx.setTransform(dpr,0,0,dpr,0,0); }
size(); addEventListener('resize', size);
function kernel(x,y,vx,vy,s,amb){ P.push({x:x,y:y,vx:vx,vy:vy,s:s,r:Math.random()*6.28,vr:(Math.random()-.5)*.3,life:amb?1e9:1,amb:amb,seed:Math.random()}); }
function burst(x,y,n){ if(reduce) return; for(var i=0;i<n;i++){ var a = Math.random()*Math.PI*2, sp = 3+Math.random()*7; kernel(x,y,Math.cos(a)*sp,Math.sin(a)*sp-5,5+Math.random()*7,false); } }
window.__burst = burst;
for(var k=0;k<(innerWidth<700?10:22);k++) kernel(Math.random()*innerWidth, Math.random()*innerHeight, (Math.random()-.5)*.4, .35+Math.random()*.6, 4+Math.random()*5, true);
function drawKernel(p){
  cx.save(); cx.translate(p.x,p.y); cx.rotate(p.r); var s=p.s;
  cx.fillStyle = '#fff4d6'; cx.strokeStyle = '#5a2a00'; cx.lineWidth = 1.2;
  cx.beginPath();
  for(var j=0;j<5;j++){ var a=j*1.2566+p.seed, rr=s*(0.55+0.25*((j*7+p.seed*10)%3)/2); cx.moveTo(Math.cos(a)*s*.5+rr,Math.sin(a)*s*.5); cx.arc(Math.cos(a)*s*.5,Math.sin(a)*s*.5,rr,0,6.283); }
  cx.fill(); cx.stroke();
  cx.fillStyle = '#f6b93b'; cx.beginPath(); cx.arc(s*.15,s*.2,s*.32,0,6.283); cx.fill();
  cx.restore();
}
function tick(){
  cx.clearRect(0,0,W,H);
  for(var i=P.length-1;i>=0;i--){
    var p = P[i];
    if(p.amb){ p.x += p.vx + Math.sin((p.y+p.seed*500)/60)*.3; p.y += p.vy; if(p.y > H+20){ p.y = -20; p.x = Math.random()*W; } }
    else { p.vy += .32; p.x += p.vx; p.y += p.vy; p.vx *= .99; if(p.y > H+40) { P.splice(i,1); continue; } }
    p.r += p.vr; cx.globalAlpha = p.amb ? .55 : 1; drawKernel(p);
  }
  cx.globalAlpha = 1;
  requestAnimationFrame(tick);
}
if(!reduce) requestAnimationFrame(tick);

/* ---------- mascot speech bubbles ---------- */
var say = $('#say'), st;
$$('.cast[data-say]').forEach(function(c){
  c.addEventListener('click', function(e){
    var r = c.getBoundingClientRect();
    say.textContent = c.getAttribute('data-say');
    var x = Math.min(innerWidth-250, Math.max(10, r.left + r.width/2 - 110));
    var y = Math.max(60, r.top + 10);
    say.style.left = x+'px'; say.style.top = y+'px';
    say.classList.add('on'); clearTimeout(st); st = setTimeout(function(){ say.classList.remove('on'); }, 1800);
    burst(e.clientX, e.clientY, 12);
    if(c.id === 'cat'){ c.classList.remove('yell'); void c.offsetWidth; c.classList.add('yell'); burst(r.left + r.width*0.3, r.top + r.height*0.2, 50); }
  });
});

/* ---------- red carpet paparazzi ---------- */
var pap = $('.paparazzi'), carpet = $('#carpet');
function flash(x,y){ var i = document.createElement('i'); i.style.left = x+'px'; i.style.top = y+'px'; pap.appendChild(i); setTimeout(function(){ i.remove(); }, 500); }
carpet.addEventListener('click', function(e){ var r = carpet.getBoundingClientRect(); for(var n=0;n<5;n++) (function(n){ setTimeout(function(){ flash(e.clientX - r.left + (Math.random()-.5)*260, e.clientY - r.top + (Math.random()-.5)*200); }, n*70); })(n); });
setInterval(function(){ if(!carpet.classList.contains('in') || reduce) return; var r = carpet.getBoundingClientRect(); if(r.bottom<0||r.top>innerHeight) return; flash(Math.random()*r.width*0.45, 120 + Math.random()*r.height*0.35); }, 650);

/* ---------- trailer on the auditorium screen ---------- */
var lines = ['IN A WORLD...','where coins take themselves way too seriously...','ONE COIN dared to be...','A MEME COIN.','$MEME · NOW SHOWING ON ROBINHOOD CHAIN'];
var slides = $$('#screen .sl'), voLine = $('#voLine'), li = 0, si = 0;
setInterval(function(){
  li = (li+1) % lines.length; voLine.textContent = lines[li];
  voLine.animate && voLine.animate([{opacity:0,transform:'scale(1.3)'},{opacity:1,transform:'scale(1)'}],{duration:450,easing:'cubic-bezier(.2,1.5,.4,1)'});
  if(li % 1 === 0){ slides[si].classList.remove('on'); si = (si+1) % slides.length; slides[si].classList.add('on'); }
}, 2600);
$('#screen').addEventListener('click', function(e){ var r = this.getBoundingClientRect(); burst(r.left + r.width/2, r.bottom + 40, 30); toast('POPCORN THROWN. tradition upheld 🍿'); });

/* ---------- 3D tilt on posters + one-sheet ---------- */
if(matchMedia('(hover:hover)').matches){
  $$('.tilt').forEach(function(t){
    t.addEventListener('pointermove', function(e){ var r = t.getBoundingClientRect(); var x = (e.clientX-r.left)/r.width-.5, y = (e.clientY-r.top)/r.height-.5; t.style.transform = 'perspective(900px) rotateY('+(x*14)+'deg) rotateX('+(-y*12)+'deg) scale(1.03)'; });
    t.addEventListener('pointerleave', function(){ t.style.transform = ''; });
  });
}

/* ---------- usher flashlight in the lobby ---------- */
var lobby = $('#lobby');
lobby.addEventListener('pointermove', function(e){ var r = lobby.getBoundingClientRect(); lobby.style.setProperty('--mx', (e.clientX-r.left)+'px'); lobby.style.setProperty('--my', (e.clientY-r.top)+'px'); });
})();
