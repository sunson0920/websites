document.documentElement.classList.add('js');
(() => {
  const CA = '0x404e578ba367468a98cd50572d02c6be73a67777';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toast = document.getElementById('toast');
  const say = m => { toast.textContent = m; toast.classList.add('show'); clearTimeout(say.t); say.t = setTimeout(() => toast.classList.remove('show'), 1900); };
  document.querySelectorAll('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(CA); say('Contract copied'); }
    catch {
      const ta = document.createElement('textarea'); ta.value = CA; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); say('Contract copied'); } catch { say('Copy failed'); }
      ta.remove();
    }
  }));

  // staggered scroll reveals within each parent group
  const groups = new Map();
  document.querySelectorAll('.reveal').forEach(el => {
    const p = el.parentElement; const i = groups.get(p) || 0; groups.set(p, i + 1);
    el.style.setProperty('--d', (i * 0.1) + 's');
  });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // scroll progress
  const prog = document.getElementById('prog');
  const onScroll = () => { const h = document.documentElement; const max = h.scrollHeight - h.clientHeight; prog.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%'; };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // coin tilt toward pointer
  const coin = document.getElementById('coin');
  if (coin && matchMedia('(hover:hover) and (pointer:fine)').matches && !reduce) {
    const art = coin.parentElement;
    art.addEventListener('pointermove', e => {
      const r = coin.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      coin.style.setProperty('--ry', ((x - .5) * 18).toFixed(2) + 'deg');
      coin.style.setProperty('--rx', ((.5 - y) * 18).toFixed(2) + 'deg');
    });
    art.addEventListener('pointerleave', () => { coin.style.setProperty('--rx', '0deg'); coin.style.setProperty('--ry', '0deg'); });
  }

  // ambient gold and pink dust
  const cv = document.getElementById('dust');
  if (cv && !reduce) {
    const ctx = cv.getContext('2d');
    let w, h, ps = [], raf;
    const resize = () => { const dpr = Math.min(devicePixelRatio || 1, 2); w = cv.width = innerWidth * dpr; h = cv.height = innerHeight * dpr; cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px'; };
    const mk = () => ({ x: Math.random() * w, y: Math.random() * h, r: (Math.random() * 1.8 + .4), vy: -(Math.random() * .25 + .06), vx: (Math.random() - .5) * .15, a: Math.random() * .6 + .15, p: Math.random() * Math.PI * 2, pink: Math.random() < .38 });
    const init = () => { resize(); const n = Math.min(90, Math.round(innerWidth / 16)); ps = Array.from({ length: n }, mk); };
    const tick = t => {
      ctx.clearRect(0, 0, w, h);
      for (const q of ps) {
        q.y += q.vy; q.x += q.vx + Math.sin(t / 1800 + q.p) * .12;
        if (q.y < -10) { q.y = h + 10; q.x = Math.random() * w; }
        if (q.x < -10) q.x = w + 10; if (q.x > w + 10) q.x = -10;
        const tw = q.a * (.65 + .35 * Math.sin(t / 700 + q.p));
        ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (Math.min(devicePixelRatio || 1, 2)), 0, Math.PI * 2);
        ctx.fillStyle = q.pink ? 'rgba(255,120,185,' + tw + ')' : 'rgba(248,220,138,' + tw + ')';
        ctx.shadowBlur = 8; ctx.shadowColor = q.pink ? 'rgba(255,79,163,.8)' : 'rgba(233,185,73,.8)';
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    init(); raf = requestAnimationFrame(tick);
    addEventListener('resize', init);
    document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(raf); else raf = requestAnimationFrame(tick); });
  }
})();
