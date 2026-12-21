/* Binance Sheep Coin ($BSC) — Golden Bullion Vault Exchange v1 */
var CA = "TBA";
(function () {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Scroll progress bar
  const bar = document.querySelector(".vault-progress");
  if (bar) {
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        const pct = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
        bar.style.transform = "scaleX(" + pct + ")";
        ticking = false;
      });
    }, { passive: true });
  }

  // Reveals
  const reveals = document.querySelectorAll(".reveal");
  if (!reduced && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }
    }, { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }

  // 3D pointer tilt on .tilt cards and hero mascot
  if (!reduced && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".tilt").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = "perspective(900px) rotateX(" + (-y * 9).toFixed(2) + "deg) rotateY(" + (x * 11).toFixed(2) + "deg)";
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  // Confetti burst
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
      const dx = Math.cos(ang) * dist;
      const dy = Math.sin(ang) * dist - 30;
      p.animate([
        { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
        { transform: "translate(" + dx + "px," + dy + "px) rotate(" + (Math.random() * 360) + "deg)", opacity: 0 }
      ], { duration: 680, easing: "cubic-bezier(0.16,1,0.3,1)" }).onfinish = () => p.remove();
    }
  }

  // CA Copy button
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

  // Subtle gold dust particle canvas (capped for high FPS)
  const canvas = document.getElementById("gold-canvas");
  if (canvas && !reduced) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0;
    const count = window.innerWidth < 768 ? 22 : 42;
    const pts = [];
    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });
    for (let i = 0; i < count; i++) {
      pts.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1 + Math.random() * 2.1,
        vy: -0.18 - Math.random() * 0.35,
        vx: (Math.random() - 0.5) * 0.25,
        a: 0.25 + Math.random() * 0.55
      });
    }
    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        ctx.fillStyle = "rgba(255, 240, 145, " + p.a + ")";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
})();
