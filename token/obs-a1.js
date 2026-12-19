(() => {
  const CA = "TBA";
  window.CA = CA;
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Reveal observer
  const revs = document.querySelectorAll("[data-rev]");
  if (!reduced && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }
    }, { threshold: 0.12 });
    revs.forEach((el) => io.observe(el));
  } else {
    revs.forEach((el) => el.classList.add("in"));
  }

  // Pointer tilt on mascot stage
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

  // Copy CA + tiny gold star burst
  function burst(x, y) {
    if (reduced) return;
    for (let i = 0; i < 14; i++) {
      const d = document.createElement("span");
      const a = (Math.PI * 2 * i) / 14;
      const dist = 36 + Math.random() * 44;
      d.textContent = "✦";
      d.style.cssText = `position:fixed;left:${x}px;top:${y}px;color:#fff288;font-size:14px;pointer-events:none;z-index:99;transition:transform .65s cubic-bezier(.16,1,.3,1),opacity .65s ease;transform:translate(-50%,-50%)`;
      document.body.appendChild(d);
      requestAnimationFrame(() => {
        d.style.transform = `translate(${Math.cos(a) * dist}px,${Math.sin(a) * dist}px) scale(.4)`;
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
      burst(e.clientX || window.innerWidth / 2, e.clientY || 120);
      setTimeout(() => { btn.textContent = prev; }, 1600);
    });
  });

  // Lightweight capped starfield canvas
  const cv = document.getElementById("starfield");
  if (cv && !reduced) {
    const ctx = cv.getContext("2d");
    let w = 0, h = 0;
    const count = window.innerWidth < 640 ? 34 : 68;
    const stars = Array.from({ length: count }, () => ({
      x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.6,
      p: Math.random() * Math.PI * 2, s: 0.008 + Math.random() * 0.018
    }));
    function resize() {
      w = cv.width = window.innerWidth;
      h = cv.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });
    let raf = 0;
    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (const st of stars) {
        st.p += st.s;
        const a = 0.2 + 0.65 * (0.5 + 0.5 * Math.sin(st.p));
        ctx.fillStyle = `rgba(255,242,136,${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    }
    tick();
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else tick();
    });
  }
})();
