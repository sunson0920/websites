(() => {
  const CA = "TBA";
  window.CA = CA;
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Scroll progress bar (single passive scroll listener)
  const bar = document.getElementById("scroll-bar");
  if (bar) {
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        bar.style.transform = `scaleX(${Math.min(1, window.scrollY / max)})`;
        ticking = false;
      });
    }, { passive: true });
  }

  // Scroll reveals
  const revs = document.querySelectorAll("[data-rev]");
  if (!reduced && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }
    }, { rootMargin: '90px 0px', threshold: 0.01 });
    revs.forEach((el) => io.observe(el));
  } else {
    revs.forEach((el) => el.classList.add("in"));
  }

  // Lazy video & action-clip manager: max 2 videos playing simultaneously, paused offscreen
  const managedVids = Array.from(document.querySelectorAll("video[data-lazy-vid]"));
  if (!reduced && managedVids.length && "IntersectionObserver" in window) {
    const visible = new Set();
    function syncPlayback() {
      let playing = 0;
      for (const v of managedVids) {
        if (visible.has(v) && playing < 2) {
          if (v.paused) v.play().catch(() => {});
          playing++;
        } else {
          if (!v.paused) v.pause();
        }
      }
    }
    const vio = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      syncPlayback();
    }, { rootMargin: "100px 0px", threshold: 0.05 });
    managedVids.forEach((v) => vio.observe(v));
  }

  // Pointer tilt on hero mascot & cast cards
  const stage = document.querySelector(".armillary-stage");
  const mascot = document.querySelector(".hero-mascot");
  if (stage && mascot && !reduced) {
    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 14;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 14;
      mascot.style.transform = `translate3d(${nx}px,${ny}px,0) rotate(${nx * 0.35}deg)`;
    }, { passive: true });
    stage.addEventListener("pointerleave", () => { mascot.style.transform = ""; });
  }

  // Confetti star burst on Copy CA & Buy click
  function starBurst(x, y) {
    if (reduced) return;
    for (let i = 0; i < 14; i++) {
      const d = document.createElement("span");
      const a = (Math.PI * 2 * i) / 14;
      const dist = 36 + Math.random() * 48;
      d.textContent = "✦";
      d.style.cssText = `position:fixed;left:${x}px;top:${y}px;color:#fff288;font-size:15px;pointer-events:none;z-index:99;transition:transform .65s cubic-bezier(.16,1,.3,1),opacity .65s ease;transform:translate(-50%,-50%)`;
      document.body.appendChild(d);
      requestAnimationFrame(() => {
        d.style.transform = `translate(${Math.cos(a) * dist}px,${Math.sin(a) * dist}px) scale(.35)`;
        d.style.opacity = "0";
      });
      setTimeout(() => d.remove(), 700);
    }
  }
  document.querySelectorAll("[data-copy-ca]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const val = (document.querySelector("code.ca-text")?.textContent || CA).trim();
      if (navigator.clipboard) navigator.clipboard.writeText(val).catch(() => {});
      const prev = btn.textContent;
      btn.textContent = "COPIED ★";
      starBurst(e.clientX || window.innerWidth / 2, e.clientY || 140);
      setTimeout(() => { btn.textContent = prev; }, 1600);
    });
  });

  // Interactive Wishing-Star Constellation Dome
  const dome = document.getElementById("wish-dome");
  const svg = document.getElementById("wish-svg");
  const countEl = document.getElementById("wish-count");
  if (dome && svg && countEl) {
    const pts = [
      { x: 18, y: 66 }, { x: 34, y: 42 }, { x: 52, y: 54 },
      { x: 68, y: 28 }, { x: 84, y: 46 }
    ];
    function renderConstellation() {
      let out = "";
      for (let i = 1; i < pts.length; i++) {
        out += `<line x1="${pts[i-1].x}%" y1="${pts[i-1].y}%" x2="${pts[i].x}%" y2="${pts[i].y}%" stroke="rgba(230,173,65,0.48)" stroke-width="1.5" stroke-dasharray="4 4"/>`;
      }
      for (const p of pts) {
        out += `<circle cx="${p.x}%" cy="${p.y}%" r="5" fill="#fff288"/><circle cx="${p.x}%" cy="${p.y}%" r="12" fill="rgba(230,173,65,0.22)"/>`;
      }
      svg.innerHTML = out;
      countEl.textContent = `${pts.length} WISHES LIT`;
    }
    renderConstellation();
    dome.addEventListener("click", (e) => {
      const r = dome.getBoundingClientRect();
      const x = Math.max(6, Math.min(94, ((e.clientX - r.left) / r.width) * 100));
      const y = Math.max(10, Math.min(86, ((e.clientY - r.top) / r.height) * 100));
      if (pts.length >= 24) pts.shift();
      pts.push({ x: +x.toFixed(1), y: +y.toFixed(1) });
      renderConstellation();
      starBurst(e.clientX, e.clientY);
    });
    const launchBtn = document.getElementById("launch-wish");
    if (launchBtn) {
      launchBtn.addEventListener("click", (e) => {
        if (pts.length >= 24) pts.shift();
        pts.push({ x: +(12 + Math.random() * 76).toFixed(1), y: +(16 + Math.random() * 64).toFixed(1) });
        renderConstellation();
        starBurst(e.clientX || window.innerWidth / 2, e.clientY || 300);
      });
    }
  }

  // Meme Carousel Arrows
  const rail = document.getElementById("meme-rail");
  document.querySelectorAll("[data-rail]").forEach((b) => {
    b.addEventListener("click", () => {
      if (!rail) return;
      const dir = b.getAttribute("data-rail") === "next" ? 1 : -1;
      rail.scrollBy({ left: dir * 320, behavior: reduced ? "auto" : "smooth" });
    });
  });

  // FAQ Accordion
  document.querySelectorAll(".faq-q").forEach((q) => {
    q.addEventListener("click", () => {
      const item = q.closest(".faq-item");
      if (item) item.classList.toggle("open");
    });
  });

  // Animated Counters
  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = Number(el.getAttribute("data-count") || 0);
    const suffix = el.getAttribute("data-suffix") || "";
    if (reduced || !target) { el.textContent = target + suffix; return; }
    const cio = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      cio.disconnect();
      const start = performance.now();
      function step(now) {
        const t = Math.min(1, (now - start) / 900);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }, { threshold: 0.4 });
    cio.observe(el);
  });

  // Lightweight capped starfield canvas
  const cv = document.getElementById("starfield");
  if (cv && !reduced) {
    const ctx = cv.getContext("2d");
    let w = 0, h = 0;
    const count = window.innerWidth < 640 ? 22 : 36;
    const stars = Array.from({ length: count }, () => ({
      x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.5,
      p: Math.random() * Math.PI * 2, s: 0.008 + Math.random() * 0.016
    }));
    function resize() { w = cv.width = window.innerWidth; h = cv.height = window.innerHeight; }
    resize();
    window.addEventListener("resize", resize, { passive: true });
    let raf = 0, last = 0, scrolling = false, scrollT = 0;
    window.addEventListener("scroll", () => { scrolling = true; clearTimeout(scrollT); scrollT = setTimeout(() => { scrolling = false; }, 160); }, { passive: true });
    function tick(now) {
      raf = requestAnimationFrame(tick);
      if (scrolling || now - last < 50) return;
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const st of stars) {
        st.p += st.s;
        const a = 0.2 + 0.62 * (0.5 + 0.5 * Math.sin(st.p));
        ctx.fillStyle = `rgba(255,242,136,${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    raf = requestAnimationFrame(tick);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else tick();
    });
  }
})();
