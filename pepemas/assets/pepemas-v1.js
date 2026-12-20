/* Pepe's Christmas ($PEPEMAS) — North Pole Sleigh Express v1 */
(function () {
  var CA = "TBA";
  window.CA = CA;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Scroll progress bar
  var bar = document.querySelector(".scroll-bar");
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (bar) bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Reveals
  var els = document.querySelectorAll("[data-reveal]");
  if (!reduced && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // Hero mascot 3D pointer tilt
  var mascot = document.querySelector(".hero-mascot-wrap img.gchar");
  if (!reduced && mascot) {
    window.addEventListener("pointermove", function (e) {
      var nx = (e.clientX / window.innerWidth - 0.5) * 14;
      var ny = (e.clientY / window.innerHeight - 0.5) * -12;
      mascot.style.transform = "perspective(800px) rotateY(" + nx.toFixed(2) + "deg) rotateX(" + ny.toFixed(2) + "deg)";
    }, { passive: true });
  }

  // Holiday confetti burst
  function confetti(x, y) {
    if (reduced) return;
    var colors = ["#d95448", "#92d968", "#f5c85c", "#faeceb"];
    for (var i = 0; i < 20; i++) {
      var d = document.createElement("span");
      var ang = (Math.PI * 2 * i) / 20 + Math.random() * 0.3;
      var dist = 42 + Math.random() * 64;
      d.style.cssText =
        "position:fixed;left:" + x + "px;top:" + y + "px;width:8px;height:8px;border-radius:2px;pointer-events:none;z-index:200;" +
        "background:" + colors[i % colors.length] + ";transition:transform 620ms cubic-bezier(.16,1,.3,1),opacity 620ms ease;";
      document.body.appendChild(d);
      (function (el, dx, dy) {
        requestAnimationFrame(function () {
          el.style.transform = "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) rotate(" + (Math.random() * 360).toFixed(0) + "deg)";
          el.style.opacity = "0";
        });
        setTimeout(function () { el.remove(); }, 680);
      })(d, Math.cos(ang) * dist, Math.sin(ang) * dist - 20);
    }
  }

  // Copy CA
  document.querySelectorAll("[data-copy-ca]").forEach(function (btn) {
    btn.addEventListener("click", function (ev) {
      var val = btn.getAttribute("data-ca") || CA;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).catch(function () {});
      }
      var old = btn.textContent;
      btn.textContent = val === "TBA" ? "TBA Copied" : "Copied!";
      confetti(ev.clientX || window.innerWidth / 2, ev.clientY || 200);
      setTimeout(function () { btn.textContent = old; }, 1600);
    });
  });

  // Gentle falling snow canvas (capped at 42 flakes)
  var canvas = document.getElementById("snow-canvas");
  if (!reduced && canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var flakes = [];
    var count = window.innerWidth < 700 ? 22 : 42;
    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });
    for (var i = 0; i < count; i++) {
      flakes.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 1.2 + Math.random() * 2.4,
        vy: 0.45 + Math.random() * 0.9,
        vx: (Math.random() - 0.5) * 0.4,
        a: 0.3 + Math.random() * 0.5
      });
    }
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.vy;
        f.x += f.vx;
        if (f.y > canvas.height) { f.y = -4; f.x = Math.random() * canvas.width; }
        if (f.x > canvas.width) f.x = 0;
        if (f.x < 0) f.x = canvas.width;
        ctx.fillStyle = "rgba(250,236,235," + f.a.toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
})();
