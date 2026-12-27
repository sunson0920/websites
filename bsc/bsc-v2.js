/* Binance Sheep Coin ($BSC) — Golden Bullion Vault Exchange v2 */
var CA = "0x7c5c56113a422d971f489d20c9762377fd9a7777";
(function () {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Scroll progress bar + subtle scroll parallax for pinned vault pedestals
  const bar = document.querySelector(".vault-progress");
  const pinWrap = document.querySelector(".vault-pin-wrap");
  const pedestals = document.querySelectorAll(".char-pedestal");
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (bar && h > 0) bar.style.transform = "scaleX(" + Math.min(1, Math.max(0, window.scrollY / h)) + ")";
      if (!reduced && pinWrap && pedestals.length && window.innerWidth > 1024) {
        const r = pinWrap.getBoundingClientRect();
        const prog = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
        pedestals.forEach((el, idx) => {
          const offset = (idx - 1) * (1 - prog) * 18;
          const lift = Math.sin(prog * Math.PI) * (idx === 1 ? -14 : 8);
          el.style.transform = "translate3d(" + offset.toFixed(1) + "px," + lift.toFixed(1) + "px,0)";
        });
      }
      ticking = false;
    });
  }, { passive: true });

  // IntersectionObserver reveals
  const reveals = document.querySelectorAll(".reveal");
  if (!reduced && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }
    }, { threshold: 0.1 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }

  // Lazy play/pause background videos (max 2 playing, paused offscreen)
  const bgVideos = Array.from(document.querySelectorAll("video.mss-bgvid, video.mss-actvid"));
  if (!reduced && bgVideos.length && "IntersectionObserver" in window) {
    const active = new Set();
    const vio = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const v = e.target;
        if (e.isIntersecting) {
          if (active.size < 2) {
            active.add(v);
            v.play().catch(() => {});
          }
        } else {
          active.delete(v);
          v.pause();
        }
      }
    }, { threshold: 0.08 });
    bgVideos.forEach((v) => vio.observe(v));
  }

  // 3D pointer tilt
  if (!reduced && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".tilt").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = "perspective(900px) rotateX(" + (-y * 8).toFixed(2) + "deg) rotateY(" + (x * 10).toFixed(2) + "deg)";
      });
      card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });
  }

  // Confetti burst on copy & buy
  function burst(x, y) {
    if (reduced) return;
    const colors = ["#fff487", "#d9a63d", "#22c55e", "#faf5eb"];
    for (let i = 0; i < 24; i++) {
      const p = document.createElement("div");
      p.className = "confetti-piece";
      p.style.left = x + "px";
      p.style.top = y + "px";
      p.style.background = colors[i % colors.length];
      document.body.appendChild(p);
      const ang = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.4;
      const dist = 50 + Math.random() * 90;
      p.animate([
        { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
        { transform: "translate(" + (Math.cos(ang) * dist) + "px," + (Math.sin(ang) * dist - 30) + "px) rotate(" + (Math.random() * 360) + "deg)", opacity: 0 }
      ], { duration: 660, easing: "cubic-bezier(0.16,1,0.3,1)" }).onfinish = () => p.remove();
    }
  }
  document.querySelectorAll("[data-copy-ca]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const val = document.body.getAttribute("data-ca") || CA;
      if (navigator.clipboard) navigator.clipboard.writeText(val).catch(() => {});
      const orig = btn.textContent;
      btn.textContent = "COPIED";
      burst(e.clientX || window.innerWidth / 2, e.clientY || 200);
      setTimeout(() => { btn.textContent = orig; }, 1600);
    });
  });

  // Meme Lightbox
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  document.querySelectorAll(".meme-card img.gimg").forEach((img) => {
    img.closest(".meme-card").addEventListener("click", () => {
      if (!lb || !lbImg) return;
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lb.classList.add("open");
    });
  });
  if (lb) {
    lb.addEventListener("click", (e) => {
      if (e.target === lb || e.target.classList.contains("lightbox-close")) lb.classList.remove("open");
    });
  }

  // FAQ Accordion
  document.querySelectorAll(".faq-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const open = item.classList.contains("open");
      document.querySelectorAll(".faq-item.open").forEach((el) => el.classList.remove("open"));
      if (!open) item.classList.add("open");
    });
  });

  // Gold dust particle canvas (capped at 36 particles for 60fps)
  const canvas = document.getElementById("gold-canvas");
  if (canvas && !reduced) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0;
    const count = window.innerWidth < 768 ? 18 : 36;
    const pts = [];
    function resize() { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; }
    resize();
    window.addEventListener("resize", resize, { passive: true });
    for (let i = 0; i < count; i++) {
      pts.push({ x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2, vy: -0.18 - Math.random() * 0.32, vx: (Math.random() - 0.5) * 0.22, a: 0.22 + Math.random() * 0.5 });
    }
    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        ctx.fillStyle = "rgba(255, 240, 145, " + p.a + ")";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
})();
