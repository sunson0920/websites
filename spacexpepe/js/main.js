(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Starfield */
  var canvas = document.getElementById("stars");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var stars = [];
    var w = 0;
    var h = 0;
    var shoot = null;
    var lastShot = 0;
    var running = true;

    function layout() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(150, Math.max(64, w / 11)));
      stars = [];
      for (var i = 0; i < count; i++) {
        var tint = "255,255,255";
        var roll = Math.random();
        if (roll > 0.9) tint = "198,164,255";
        else if (roll > 0.82) tint = "150,196,255";
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.2 + 0.25,
          p: Math.random() * Math.PI * 2,
          v: 0.45 + Math.random() * 1.15,
          tint: tint
        });
      }
      if (reduce) paint(0);
    }

    function paint(now) {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var alpha = reduce ? 0.72 : 0.28 + Math.abs(Math.sin(s.p + now * 0.001 * s.v)) * 0.72;
        ctx.fillStyle = "rgba(" + s.tint + "," + alpha.toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!shoot) return;
      var t = (now - shoot.t0) / shoot.dur;
      if (t >= 1) {
        shoot = null;
        return;
      }
      var x = shoot.x0 + shoot.dx * t;
      var y = shoot.y0 + shoot.dy * t;
      var tx = x - shoot.dx * 0.14;
      var ty = y - shoot.dy * 0.14;
      var g = ctx.createLinearGradient(x, y, tx, ty);
      g.addColorStop(0, "rgba(255,255,255,.95)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(tx, ty);
      ctx.stroke();
    }

    function frame(now) {
      if (!running) return;
      if (!shoot && now - lastShot > 5600) {
        lastShot = now;
        shoot = {
          t0: now,
          dur: 880,
          x0: w * (0.45 + Math.random() * 0.5),
          y0: Math.random() * h * 0.45,
          dx: -w * (0.18 + Math.random() * 0.12),
          dy: h * (0.1 + Math.random() * 0.1)
        };
      }
      paint(now);
      if (!reduce) requestAnimationFrame(frame);
    }

    layout();
    window.addEventListener("resize", layout);
    document.addEventListener("visibilitychange", function () {
      running = !document.hidden;
      if (running && !reduce) requestAnimationFrame(frame);
    });
    if (!reduce) requestAnimationFrame(frame);
  }

  /* Scroll progress + sticky nav state */
  var header = document.querySelector(".nav");
  var bar = document.querySelector(".progress");
  function onScroll() {
    if (header) header.classList.toggle("is-stuck", window.scrollY > 8);
    if (!bar) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Mobile nav */
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.getElementById("site-nav");
  function setOpen(open) {
    if (!menu || !toggle) return;
    menu.classList.toggle("is-open", open);
    header.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("nav-open", open);
  }
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      setOpen(!menu.classList.contains("is-open"));
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
    document.addEventListener("click", function (e) {
      if (header && !header.contains(e.target)) setOpen(false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) setOpen(false);
    });
  }

  /* Reveal */
  var revealables = document.querySelectorAll(".reveal");
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }
    );
    revealables.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealables.forEach(function (el) {
      el.classList.add("in");
    });
  }

  /* Toast + placeholder links + copy */
  var toast = document.getElementById("toast");
  var toastTimer = 0;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("show");
    }, 1600);
  }

  document.querySelectorAll("[data-external]").forEach(function (a) {
    var href = a.getAttribute("href") || "";
    if (href.charAt(0) === "#") {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        showToast("Link coming soon");
      });
    } else if (href) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
  });

  var caEl = document.getElementById("contract-address");
  var copyBtn = document.getElementById("copy-ca");
  var copyLabel = copyBtn ? copyBtn.querySelector("span") : null;
  if (caEl && copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = (caEl.textContent || "").trim();
      function done() {
        copyBtn.classList.add("copied");
        if (copyLabel) copyLabel.textContent = "Copied";
        showToast("Copied");
        window.setTimeout(function () {
          copyBtn.classList.remove("copied");
          if (copyLabel) copyLabel.textContent = "Copy";
        }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () {
          fallbackCopy(text);
          done();
        });
      } else {
        fallbackCopy(text);
        done();
      }
    });
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-999px";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
    } catch (err) {
      /* ignore */
    }
    document.body.removeChild(area);
  }
})();
