/* 喜羊羊 Lantern Fair v1 JS */
var CA = "TBA";
(function(){
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll progress
  const bar = document.querySelector('.fair-progress');
  function onScroll(){
    if(!bar) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
    bar.style.transform = 'scaleX(' + p + ')';
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  // Reveal observer
  const els = document.querySelectorAll('.reveal');
  if(!reduced && 'IntersectionObserver' in window){
    const io = new IntersectionObserver((entries)=>{
      entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {threshold:0.12});
    els.forEach(el=>io.observe(el));
  } else {
    els.forEach(el=>el.classList.add('in'));
  }

  // Copy CA + gold confetti burst
  function burst(x, y){
    if(reduced) return;
    const colors = ['#f9e278','#d90105','#ff9e1b','#fff5eb'];
    for(let i=0;i<18;i++){
      const d = document.createElement('span');
      const ang = (Math.PI*2*i)/18 + (Math.random()-.5)*.3;
      const dist = 42 + Math.random()*58;
      d.style.cssText = 'position:fixed;left:'+x+'px;top:'+y+'px;width:8px;height:8px;border-radius:2px;pointer-events:none;z-index:999;background:'+colors[i%colors.length]+';transition:transform .55s cubic-bezier(.16,1,.3,1),opacity .55s ease;';
      document.body.appendChild(d);
      requestAnimationFrame(()=>{
        d.style.transform = 'translate('+(Math.cos(ang)*dist)+'px,'+(Math.sin(ang)*dist)+'px) rotate('+(Math.random()*360)+'deg)';
        d.style.opacity = '0';
      });
      setTimeout(()=>d.remove(), 600);
    }
  }
  document.querySelectorAll('[data-copy-ca]').forEach(btn=>{
    btn.addEventListener('click', (ev)=>{
      const val = (document.querySelector('code.ca-text')?.textContent || CA || 'TBA').trim();
      if(navigator.clipboard) navigator.clipboard.writeText(val).catch(()=>{});
      const prev = btn.textContent;
      btn.textContent = 'Copied!';
      burst(ev.clientX || window.innerWidth/2, ev.clientY || 200);
      setTimeout(()=>{ btn.textContent = prev; }, 1600);
    });
  });

  // 3D Tilt on cards + hero mascot
  if(!reduced){
    document.querySelectorAll('[data-tilt]').forEach(card=>{
      card.addEventListener('pointermove', (e)=>{
        const r = card.getBoundingClientRect();
        const rx = ((e.clientY - r.top)/r.height - .5) * -10;
        const ry = ((e.clientX - r.left)/r.width - .5) * 10;
        card.style.transform = 'perspective(700px) rotateX('+rx.toFixed(1)+'deg) rotateY('+ry.toFixed(1)+'deg) translateY(-4px)';
      });
      card.addEventListener('pointerleave', ()=>{ card.style.transform = ''; });
    });

    // Subtle golden lantern embers (capped 28 particles)
    const cv = document.getElementById('fair-embers');
    if(cv && cv.getContext){
      const ctx = cv.getContext('2d');
      let w=0, h=0;
      const resize = ()=>{ w = cv.width = window.innerWidth; h = cv.height = window.innerHeight; };
      resize();
      window.addEventListener('resize', resize, {passive:true});
      const count = window.innerWidth < 768 ? 14 : 28;
      const pts = Array.from({length:count}, ()=>({
        x:Math.random()*w, y:Math.random()*h,
        r:1.4 + Math.random()*2.4,
        vy:-(0.25 + Math.random()*0.55),
        vx:(Math.random()-.5)*0.3,
        a:0.25 + Math.random()*0.55
      }));
      let rafId = 0;
      function tick(){
        ctx.clearRect(0,0,w,h);
        for(const p of pts){
          p.y += p.vy; p.x += p.vx;
          if(p.y < -10){ p.y = h + 10; p.x = Math.random()*w; }
          ctx.fillStyle = 'rgba(249,226,120,'+p.a+')';
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2); ctx.fill();
        }
        rafId = requestAnimationFrame(tick);
      }
      tick();
      document.addEventListener('visibilitychange', ()=>{ if(document.hidden) cancelAnimationFrame(rafId); else tick(); });
    }
  }
})();
