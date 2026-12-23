(() => {
  const CA = document.documentElement.dataset.ca || 'TBA';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const track = document.getElementById('track');
  const chapters = Array.from(document.querySelectorAll('.chapter'));
  const navBtns = Array.from(document.querySelectorAll('.rail-btn'));
  const prog = document.getElementById('railProg');
  let cur = 0;

  function manageMedia(activeIdx) {
    chapters.forEach((ch, idx) => {
      const isNear = Math.abs(idx - activeIdx) <= 1;
      ch.classList.toggle('in', idx === activeIdx);
      // Lazy DexScreener iframe on chapter 4
      if (idx === activeIdx) {
        const ifr = ch.querySelector('iframe[data-src]');
        if (ifr) {
          ifr.setAttribute('src', ifr.getAttribute('data-src'));
          ifr.removeAttribute('data-src');
        }
      }
      // Pause offscreen videos, play at most 2 active videos
      ch.querySelectorAll('video').forEach((v) => {
        if (reduced) { v.pause(); return; }
        if (idx === activeIdx) {
          const ds = v.querySelector('source[data-src]');
          if (ds) {
            ds.setAttribute('src', ds.getAttribute('data-src'));
            ds.removeAttribute('data-src');
            v.load();
          }
          v.play().catch(() => {});
        } else if (!isNear || idx !== activeIdx) {
          v.pause();
        }
      });
    });
  }

  function go(idx) {
    cur = Math.max(0, Math.min(chapters.length - 1, idx));
    chapters[cur].scrollIntoView({ behavior: 'auto', inline: 'start', block: 'nearest' });
    syncUI(cur);
  }
  function syncUI(i) {
    cur = i;
    navBtns.forEach((b, k) => b.setAttribute('aria-current', k === i ? 'true' : 'false'));
    if (prog) prog.style.transform = 'translateY(' + (i * 100) + '%)';
    manageMedia(i);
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
        track.scrollLeft += e.deltaY * 1.35;
      }
    }
  }, { passive: true });

  let scrollTimer;
  track?.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      const w = track.clientWidth || 1;
      const next = Math.round(track.scrollLeft / w);
      if (next !== cur) syncUI(next);
    }, 60);
  }, { passive: true });

  // 3D pointer tilt on CH 01 pedestal (desktop only)
  const ped = document.getElementById('stagePedestal');
  if (ped && !reduced && window.innerWidth > 960) {
    let raf = 0;
    window.addEventListener('pointermove', (e) => {
      if (cur !== 0 || raf) return;
      raf = requestAnimationFrame(() => {
        const rx = ((e.clientY / window.innerHeight) - 0.5) * -10;
        const ry = ((e.clientX / window.innerWidth) - 0.5) * 12;
        ped.style.transform = 'rotateX(' + rx.toFixed(1) + 'deg) rotateY(' + ry.toFixed(1) + 'deg)';
        raf = 0;
      });
    }, { passive: true });
  }

  // Keyboard navigation + 6/7 scale controls
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      drawer?.classList.remove('open');
      spot?.classList.remove('open');
    } else if (e.key === 'ArrowRight') go(cur + 1);
    else if (e.key === 'ArrowLeft') go(cur - 1);
    else if (e.key === '6') pump(6);
    else if (e.key === '7') pump(7);
  });

  // Ticket Drawer & Poster Spotlight
  const drawer = document.getElementById('ticketDrawer');
  document.getElementById('ticketFab')?.addEventListener('click', () => drawer?.classList.add('open'));
  document.getElementById('drawerClose')?.addEventListener('click', () => drawer?.classList.remove('open'));
  drawer?.addEventListener('click', (e) => { if (e.target === drawer) drawer.classList.remove('open'); });

  const spot = document.getElementById('spotModal');
  const spotImg = document.getElementById('spotImg');
  const spotCap = document.getElementById('spotCap');
  document.querySelectorAll('.poster-card').forEach((card) => {
    card.addEventListener('click', () => {
      const img = card.querySelector('img');
      if (img && spotImg && spotCap && spot) {
        spotImg.src = img.src;
        spotImg.alt = img.alt;
        spotCap.textContent = card.querySelector('.poster-cap')?.textContent || '';
        spot.classList.add('open');
      }
    });
  });
  document.getElementById('spotClose')?.addEventListener('click', () => spot?.classList.remove('open'));
  spot?.addEventListener('click', (e) => { if (e.target === spot) spot.classList.remove('open'); });

  // Copy CA + sparks
  function burst(x, y) {
    if (reduced) return;
    const colors = ['#fae4a2', '#d9b257', '#faf5eb', '#d97b86'];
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

  // Signature Interaction: 6-7 Balance Scale + SVG Path-Morphing Waveform
  let balance = 50;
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
      const amp = 14 + Math.abs(balance - 67) * 0.65;
      const y1 = (48 - amp).toFixed(1), y2 = (48 + amp).toFixed(1);
      wavePath.setAttribute('d', 'M0,48 Q75,' + y1 + ' 150,48 T300,48 T450,48');
    }
  }

  function pump(side, ev) {
    balance = side === 6 ? Math.max(10, balance - 7.5) : Math.min(95, balance + 8.5);
    renderScale();
    if (balance >= 64 && balance <= 70) {
      locks++;
      if (lockCount) lockCount.textContent = String(locks);
      if (statusEl) statusEl.textContent = 'LOCKED ON 67! #67to67Billion ARENA ROAR (' + locks + 'x)';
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

  // Defer video startup until after first paint for fast LCP
  if ('requestIdleCallback' in window) {
    requestIdleCallback(() => syncUI(0), { timeout: 1200 });
  } else {
    setTimeout(() => syncUI(0), 600);
  }
  chapters[0]?.classList.add('in');
})();