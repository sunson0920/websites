(() => {
  const CA = document.documentElement.dataset.ca || 'TBA';
  const track = document.getElementById('track');
  const chapters = Array.from(document.querySelectorAll('.chapter'));
  const navBtns = Array.from(document.querySelectorAll('.rail-btn'));
  const prog = document.getElementById('railProg');
  let cur = 0;

  function go(idx) {
    cur = Math.max(0, Math.min(chapters.length - 1, idx));
    chapters[cur].scrollIntoView({ behavior: 'auto', inline: 'start', block: 'nearest' });
    syncUI(cur);
  }
  function syncUI(i) {
    cur = i;
    navBtns.forEach((b, k) => b.setAttribute('aria-current', k === i ? 'true' : 'false'));
    if (prog) prog.style.transform = 'translateY(' + (i * 100) + '%)';
  }
  navBtns.forEach((b, i) => b.addEventListener('click', () => go(i)));
  document.getElementById('prevBtn')?.addEventListener('click', () => go(cur - 1));
  document.getElementById('nextBtn')?.addEventListener('click', () => go(cur + 1));

  // Wheel horizontal assist on desktop
  track?.addEventListener('wheel', (e) => {
    if (window.innerWidth <= 960) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      const ch = chapters[cur];
      const atTop = ch.scrollTop <= 0;
      const atBot = ch.scrollTop + ch.clientHeight >= ch.scrollHeight - 2;
      if ((e.deltaY > 0 && atBot) || (e.deltaY < 0 && atTop)) {
        track.scrollLeft += e.deltaY * 1.4;
      }
    }
  }, { passive: true });

  let scrollTimer;
  track?.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      const w = track.clientWidth || 1;
      syncUI(Math.round(track.scrollLeft / w));
    }, 60);
  }, { passive: true });

  // Keyboard navigation + 6/7 scale controls
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') go(cur + 1);
    else if (e.key === 'ArrowLeft') go(cur - 1);
    else if (e.key === '6') pump(6);
    else if (e.key === '7') pump(7);
  });

  // Ticket Drawer
  const drawer = document.getElementById('ticketDrawer');
  document.getElementById('ticketFab')?.addEventListener('click', () => drawer?.classList.add('open'));
  document.getElementById('drawerClose')?.addEventListener('click', () => drawer?.classList.remove('open'));
  drawer?.addEventListener('click', (e) => { if (e.target === drawer) drawer.classList.remove('open'); });

  // Copy CA + sparks
  function burst(x, y) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#f6dd97', '#d9b257', '#faf5eb', '#d97b86'];
    for (let i = 0; i < 16; i++) {
      const s = document.createElement('i');
      s.className = 'spark';
      const a = Math.random() * Math.PI * 2;
      const d = 40 + Math.random() * 80;
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      s.style.background = colors[i % colors.length];
      s.style.setProperty('--dx', Math.cos(a) * d + 'px');
      s.style.setProperty('--dy', Math.sin(a) * d + 'px');
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 920);
    }
  }
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      navigator.clipboard?.writeText(CA).catch(() => {});
      const old = btn.textContent;
      btn.textContent = 'COPIED!';
      burst(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2);
      setTimeout(() => (btn.textContent = old), 1400);
    });
  });

  // Signature Interaction: 6-7 Balance Scale
  let balance = 50; // 0..100, target sweet spot 67
  let locks = 0;
  const beam = document.getElementById('scaleBeam');
  const readVal = document.getElementById('scaleVal');
  const lockCount = document.getElementById('scaleLocks');
  const statusEl = document.getElementById('scaleStatus');
  const wavePath = document.getElementById('wavePath');
  const gaugeVal = document.getElementById('gaugeVal');

  function renderScale() {
    const angle = (balance - 67) * 0.45;
    if (beam) beam.setAttribute('transform', 'rotate(' + angle.toFixed(1) + ' 200 95)');
    if (readVal) readVal.textContent = balance.toFixed(1) + '%';
    if (gaugeVal) gaugeVal.textContent = Math.round(balance) + ' / 67';
    if (wavePath) {
      const amp = 16 + Math.abs(balance - 67) * 0.7;
      const y1 = (65 - amp).toFixed(1), y2 = (65 + amp).toFixed(1);
      wavePath.setAttribute('d', 'M0,65 Q75,' + y1 + ' 150,65 T300,65 T450,65');
    }
  }

  function pump(side, ev) {
    balance = side === 6 ? Math.max(10, balance - 7.5) : Math.min(95, balance + 8.5);
    renderScale();
    if (balance >= 64 && balance <= 70) {
      locks++;
      if (lockCount) lockCount.textContent = String(locks);
      if (statusEl) statusEl.textContent = 'LOCKED ON 67! #67to67Billion STADIUM ROAR (' + locks + 'x)';
      burst(ev?.clientX || window.innerWidth * 0.6, ev?.clientY || window.innerHeight * 0.5);
    } else if (balance < 64) {
      if (statusEl) statusEl.textContent = 'Need more 7 — pump RIGHT pan!';
    } else {
      if (statusEl) statusEl.textContent = 'Too high — tap LEFT 6 pan to lock 67!';
    }
  }
  document.getElementById('pump6')?.addEventListener('click', (e) => pump(6, e));
  document.getElementById('pump7')?.addEventListener('click', (e) => pump(7, e));
  renderScale();
})();