/* 喜羊羊 Lantern Temple Fair — Full Interactive JS */
var CA = "TBA";
(function(){
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll progress bar
  const bar = document.querySelector('.fair-progress');
  function onScroll(){
    if(!bar) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0) + ')';
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  // Scroll reveals
  const reveals = document.querySelectorAll('.reveal');
  if(!reduced && 'IntersectionObserver' in window){
    const io = new IntersectionObserver((entries)=>{
      entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {threshold:0.1});
    reveals.forEach(el=>io.observe(el));
  } else {
    reveals.forEach(el=>el.classList.add('in'));
  }

  // Lazy play/pause background & action videos (max 2 playing simultaneously)
  const vids = Array.from(document.querySelectorAll('video.mss-bgvid, video.act-vid'));
  if(!reduced && vids.length && 'IntersectionObserver' in window){
    const playing = new Set();
    const vio = new IntersectionObserver((entries)=>{
      entries.forEach(e=>{
        const v = e.target;
        if(e.isIntersecting){
          if(playing.size < 2){
            if(v.preload === 'none') v.preload = 'metadata';
            v.play().then(()=>playing.add(v)).catch(()=>{});
          }
        } else {
          v.pause();
          playing.delete(v);
        }
      });
    }, {threshold:0.15});
    vids.forEach(v=>vio.observe(v));
  }

  // Confetti burst + Copy CA
  function burst(x, y){
    if(reduced) return;
    const colors = ['#f9e278','#d90105','#ff9e1b','#fff6ed'];
    for(let i=0;i<20;i++){
      const d = document.createElement('span');
      const ang = (Math.PI*2*i)/20 + (Math.random()-.5)*.3;
      const dist = 44 + Math.random()*64;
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

  // Hongbao Parade Carousel
  const track = document.querySelector('.parade-track');
  const slides = Array.from(document.querySelectorAll('.parade-slide'));
  const dots = Array.from(document.querySelectorAll('.parade-dot'));
  let idx = 0;
  function goSlide(n){
    if(!track || !slides.length) return;
    idx = (n + slides.length) % slides.length;
    track.style.transform = 'translateX(-' + (idx * 100) + '%)';
    dots.forEach((d,i)=>d.classList.toggle('active', i===idx));
  }
  document.querySelector('[data-parade-prev]')?.addEventListener('click', ()=>goSlide(idx-1));
  document.querySelector('[data-parade-next]')?.addEventListener('click', ()=>goSlide(idx+1));
  dots.forEach((d,i)=>d.addEventListener('click', ()=>goSlide(i)));

  // Meme Gallery Lightbox
  const lb = document.getElementById('fair-lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbTitle = document.getElementById('lb-title');
  const cards = Array.from(document.querySelectorAll('.meme-card'));
  let lbIdx = 0;
  function openLb(i){
    if(!lb || !lbImg || !cards.length) return;
    lbIdx = (i + cards.length) % cards.length;
    const img = cards[lbIdx].querySelector('img');
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    if(lbTitle) lbTitle.textContent = cards[lbIdx].getAttribute('data-cap') || img.alt;
    lb.classList.add('open');
  }
  cards.forEach((c,i)=>c.addEventListener('click', ()=>openLb(i)));
  document.getElementById('lb-close')?.addEventListener('click', ()=>lb?.classList.remove('open'));
  document.getElementById('lb-prev')?.addEventListener('click', ()=>openLb(lbIdx-1));
  document.getElementById('lb-next')?.addEventListener('click', ()=>openLb(lbIdx+1));
  lb?.addEventListener('click', (e)=>{ if(e.target === lb) lb.classList.remove('open'); });
  window.addEventListener('keydown', (e)=>{
    if(!lb || !lb.classList.contains('open')) return;
    if(e.key === 'Escape') lb.classList.remove('open');
    if(e.key === 'ArrowLeft') openLb(lbIdx-1);
    if(e.key === 'ArrowRight') openLb(lbIdx+1);
  });

  // 3D Tilt
  if(!reduced){
    document.querySelectorAll('[data-tilt]').forEach(el=>{
      el.addEventListener('pointermove', (e)=>{
        const r = el.getBoundingClientRect();
        const rx = ((e.clientY - r.top)/r.height - .5) * -9;
        const ry = ((e.clientX - r.left)/r.width - .5) * 9;
        el.style.transform = 'perspective(750px) rotateX('+rx.toFixed(1)+'deg) rotateY('+ry.toFixed(1)+'deg) translateY(-4px)';
      });
      el.addEventListener('pointerleave', ()=>{ el.style.transform = ''; });
    });

    // Subtle floating gold embers (capped 26)
    const cv = document.getElementById('fair-embers');
    if(cv && cv.getContext){
      const ctx = cv.getContext('2d');
      let w=0, h=0;
      const resize = ()=>{ w = cv.width = window.innerWidth; h = cv.height = window.innerHeight; };
      resize();
      window.addEventListener('resize', resize, {passive:true});
      const count = window.innerWidth < 768 ? 12 : 26;
      const pts = Array.from({length:count}, ()=>({
        x:Math.random()*w, y:Math.random()*h,
        r:1.3 + Math.random()*2.3,
        vy:-(0.22 + Math.random()*0.5),
        vx:(Math.random()-.5)*0.26,
        a:0.22 + Math.random()*0.52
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
