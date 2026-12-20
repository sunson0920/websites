/* Pepe's Christmas ($PEPEMAS) — North Pole Sleigh Express & Advent Calendar v2 */
(function () {
  var CA = "TBA";
  window.CA = CA;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Scroll progress bar + pinned workshop parallax
  var bar = document.querySelector(".scroll-bar");
  var pinnedWrap = document.getElementById("workshop");
  var workshopChar = document.querySelector(".workshop-mascot .js-parallax");
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (bar) bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
      if (!reduced && pinnedWrap && workshopChar) {
        var r = pinnedWrap.getBoundingClientRect();
        var span = Math.max(1, pinnedWrap.offsetHeight - window.innerHeight);
        var prog = Math.min(1, Math.max(0, -r.top / span));
        var ty = (prog - 0.5) * -36;
        var rot = (prog - 0.5) * 6;
        workshopChar.style.transform = "translate3d(0," + ty.toFixed(1) + "px,0) rotate(" + rot.toFixed(2) + "deg)";
      }
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // 2. Reveals
  var els = document.querySelectorAll("[data-reveal]");
  if (!reduced && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.04, rootMargin: "120px 0px" });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // 3. rAF Counters
  var counters = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        var target = parseInt(el.getAttribute("data-count"), 10) || 0;
        var suffix = el.getAttribute("data-suffix") || "";
        if (reduced) { el.textContent = target + suffix; cio.unobserve(el); return; }
        var start = performance.now();
        function step(now) {
          var t = Math.min(1, (now - start) / 900);
          var ease = 1 - Math.pow(1 - t, 3);
          el.textContent = Math.round(target * ease) + suffix;
          if (t < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        cio.unobserve(el);
      });
    }, { threshold: 0.3 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  // 4. Hero mascot 3D pointer tilt
  var heroMascot = document.querySelector(".hero-mascot-wrap .js-tilt");
  if (!reduced && heroMascot) {
    window.addEventListener("pointermove", function (e) {
      var nx = (e.clientX / window.innerWidth - 0.5) * 14;
      var ny = (e.clientY / window.innerHeight - 0.5) * -12;
      heroMascot.style.transform = "perspective(820px) rotateY(" + nx.toFixed(2) + "deg) rotateX(" + ny.toFixed(2) + "deg)";
    }, { passive: true });
  }

  // 5. Advent Calendar / Story Slides
  var doors = Array.prototype.slice.call(document.querySelectorAll(".advent-door"));
  var panels = Array.prototype.slice.call(document.querySelectorAll(".advent-panel"));
  var counterEl = document.querySelector(".slide-counter");
  var activeIdx = 0;
  function showSlide(idx) {
    activeIdx = (idx + panels.length) % panels.length;
    doors.forEach(function (d, i) {
      d.classList.toggle("is-active", i === activeIdx);
      d.setAttribute("aria-selected", i === activeIdx ? "true" : "false");
    });
    panels.forEach(function (p, i) {
      p.classList.toggle("is-active", i === activeIdx);
    });
    if (counterEl) counterEl.textContent = "0" + (activeIdx + 1) + " / 0" + panels.length;
  }
  doors.forEach(function (d, i) { d.addEventListener("click", function () { showSlide(i); }); });
  var prevBtn = document.querySelector("[data-slide-prev]");
  var nextBtn = document.querySelector("[data-slide-next]");
  if (prevBtn) prevBtn.addEventListener("click", function () { showSlide(activeIdx - 1); });
  if (nextBtn) nextBtn.addEventListener("click", function () { showSlide(activeIdx + 1); });

  // 6. Meme Lightbox
  var lb = document.getElementById("meme-lightbox");
  var lbImg = lb ? lb.querySelector("img") : null;
  document.querySelectorAll(".meme-tile").forEach(function (tile) {
    tile.addEventListener("click", function () {
      var img = tile.querySelector("img");
      if (lb && lbImg && img) {
        lbImg.src = img.src;
        lbImg.alt = img.alt;
        lb.classList.add("is-open");
      }
    });
  });
  if (lb) {
    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target.classList.contains("lightbox-close")) {
        lb.classList.remove("is-open");
      }
    });
  }

  // 7. FAQ Accordion
  document.querySelectorAll(".faq-q").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.closest(".faq-item");
      var open = item.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  // 8. Holiday Confetti + Copy CA
  function confetti(x, y) {
    if (reduced) return;
    var colors = ["#d95448", "#92d968", "#f5c85c", "#faeceb"];
    for (var i = 0; i < 22; i++) {
      var d = document.createElement("span");
      var ang = (Math.PI * 2 * i) / 22 + Math.random() * 0.3;
      var dist = 42 + Math.random() * 68;
      d.style.cssText =
        "position:fixed;left:" + x + "px;top:" + y + "px;width:8px;height:8px;border-radius:2px;pointer-events:none;z-index:240;" +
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

  // 9. Lazy video playback (max 2 playing, paused offscreen)
  var videos = Array.prototype.slice.call(document.querySelectorAll("video[data-lazy-vid]"));
  if (!reduced && videos.length && "IntersectionObserver" in window) {
    var playing = new Set();
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (!v.getAttribute("src") && v.dataset.src) v.src = v.dataset.src;
          if (playing.size >= 2) {
            var first = playing.values().next().value;
            if (first && first !== v) { first.pause(); playing.delete(first); }
          }
          v.play().then(function () { playing.add(v); }).catch(function () {});
        } else {
          v.pause();
          playing.delete(v);
        }
      });
    }, { threshold: 0.15 });
    videos.forEach(function (v) { vio.observe(v); });
  }

  // 10. Falling snow canvas (capped 42 flakes)
  var canvas = document.getElementById("snow-canvas");
  if (!reduced && canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var flakes = [];
    var count = window.innerWidth < 700 ? 12 : 22;
    function resize() { canvas.width = Math.round(window.innerWidth * 0.5); canvas.height = Math.round(window.innerHeight * 0.5); }
    resize();
    window.addEventListener("resize", resize, { passive: true });
    for (var i = 0; i < count; i++) {
      flakes.push({
        x: Math.random() * canvas.width, y: Math.random() * canvas.height,
        r: 1.2 + Math.random() * 2.3, vy: 0.45 + Math.random() * 0.85,
        vx: (Math.random() - 0.5) * 0.35, a: 0.28 + Math.random() * 0.48
      });
    }
    var lastTick = 0;
    function tick(now) {
      if (now - lastTick < 33) { requestAnimationFrame(tick); return; }
      lastTick = now;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.vy; f.x += f.vx;
        if (f.y > canvas.height) { f.y = -4; f.x = Math.random() * canvas.width; }
        if (f.x > canvas.width) f.x = 0;
        if (f.x < 0) f.x = canvas.width;
        ctx.fillStyle = "rgba(250,236,235," + f.a.toFixed(2) + ")";
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
})();
