(() => {
  var CA = "TBA";
  window.CA = CA;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Scroll progress bar
  var bar = document.getElementById("scrollBar");
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
      if (bar) bar.style.transform = "scaleX(" + p + ")";
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Lightweight capped particles
  var partHost = document.getElementById("chalkParts");
  if (partHost && !reduced) {
    var count = window.innerWidth < 760 ? 6 : 14;
    for (var i = 0; i < count; i++) {
      var d = document.createElement("span");
      d.className = "chalk-dot";
      var sz = 3 + (i % 4) * 2;
      d.style.width = sz + "px";
      d.style.height = sz + "px";
      d.style.left = ((i * 73) % 96) + "%";
      d.style.top = ((i * 41) % 92) + "%";
      d.style.animationDelay = -(i * 0.7) + "s";
      d.style.background = i % 2 === 0 ? "var(--part)" : "var(--a)";
      partHost.appendChild(d);
    }
  }

  // Pointer parallax on hero mascot
  var heroWrap = document.getElementById("heroCharWrap");
  if (heroWrap && !reduced && window.innerWidth > 900) {
    var rafP = 0;
    window.addEventListener("pointermove", function (e) {
      if (rafP) return;
      rafP = requestAnimationFrame(function () {
        var nx = (e.clientX / window.innerWidth - 0.5) * 18;
        var ny = (e.clientY / window.innerHeight - 0.5) * 14;
        heroWrap.style.transform = "translate3d(" + nx.toFixed(1) + "px," + ny.toFixed(1) + "px,0)";
        rafP = 0;
      });
    }, { passive: true });
  }

  // Scroll reveals
  var rvs = document.querySelectorAll(".rv");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.1 });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add("in"); });
  }

  // rAF counters
  var nums = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window && !reduced) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        var target = parseInt(el.getAttribute("data-count") || "0", 10);
        var suffix = el.getAttribute("data-suffix") || "";
        var start = performance.now();
        var dur = 900;
        function step(now) {
          var t = Math.min(1, (now - start) / dur);
          var ease = 1 - Math.pow(1 - t, 3);
          el.textContent = Math.round(target * ease) + suffix;
          if (t < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        cio.unobserve(el);
      });
    }, { threshold: 0.3 });
    nums.forEach(function (el) { cio.observe(el); });
  }

  // Confetti burst helper
  function burst(x, y) {
    if (reduced) return;
    var colors = ["#da7657", "#9ef2e3", "#faf1ec", "#eb9678"];
    for (var i = 0; i < 16; i++) {
      var p = document.createElement("span");
      p.className = "cf";
      p.style.left = x + "px";
      p.style.top = y + "px";
      p.style.background = colors[i % colors.length];
      document.body.appendChild(p);
      var ang = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.4;
      var dist = 48 + Math.random() * 68;
      (function (el, dx, dy) {
        requestAnimationFrame(function () {
          el.style.transform = "translate3d(" + dx.toFixed(0) + "px," + dy.toFixed(0) + "px,0) rotate(" + (Math.random() * 320).toFixed(0) + "deg)";
          el.style.opacity = "0";
        });
        setTimeout(function () { el.remove(); }, 760);
      })(p, Math.cos(ang) * dist, Math.sin(ang) * dist);
    }
  }

  // Copy CA buttons
  document.querySelectorAll(".js-copy-ca").forEach(function (btn) {
    btn.addEventListener("click", function (ev) {
      var codeEl = document.querySelector("code.ca-text");
      var val = (codeEl && codeEl.textContent.trim()) || CA;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).catch(function () {});
      }
      burst(ev.clientX || window.innerWidth / 2, ev.clientY || 120);
      var old = btn.textContent;
      btn.textContent = "Copied!";
      setTimeout(function () { btn.textContent = old; }, 1400);
    });
  });

  // Buy buttons confetti
  document.querySelectorAll(".js-buy-btn").forEach(function (btn) {
    btn.addEventListener("click", function (ev) {
      burst(ev.clientX || window.innerWidth / 2, ev.clientY || 200);
    });
  });

  // Shoo counter
  var shooBtn = document.getElementById("shooBtn");
  var shooCount = document.getElementById("shooCount");
  var count = 0;
  if (shooBtn && shooCount) {
    shooBtn.addEventListener("click", function (ev) {
      count += 1;
      shooCount.textContent = count + " humans kept out";
      burst(ev.clientX || window.innerWidth / 2, ev.clientY || 300);
    });
  }

  // Horizontal slides controls
  var track = document.getElementById("rulesTrack");
  var prevBtn = document.getElementById("slidePrev");
  var nextBtn = document.getElementById("slideNext");
  if (track && prevBtn && nextBtn) {
    prevBtn.addEventListener("click", function () { track.scrollBy({ left: -340, behavior: "auto" }); });
    nextBtn.addEventListener("click", function () { track.scrollBy({ left: 340, behavior: "auto" }); });
  }

  // Lightbox
  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbClose = document.getElementById("lbClose");
  if (lb && lbImg && lbClose) {
    document.querySelectorAll(".meme-tile").forEach(function (tile) {
      tile.addEventListener("click", function () {
        var img = tile.querySelector("img");
        if (!img) return;
        lbImg.src = img.src;
        lbImg.alt = img.alt;
        lb.classList.add("open");
      });
    });
    lbClose.addEventListener("click", function () { lb.classList.remove("open"); });
    lb.addEventListener("click", function (e) { if (e.target === lb) lb.classList.remove("open"); });
  }

  // FAQ accordion
  document.querySelectorAll(".faq-q").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.closest(".faq-item");
      if (!item) return;
      item.classList.toggle("open");
    });
  });

  // Lazy play/pause for background videos (max 2 playing)
  var vids = Array.prototype.slice.call(document.querySelectorAll("video.mss-bgvid, video.act-vid"));
  if (vids.length && "IntersectionObserver" in window && !reduced) {
    var playing = new Set();
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (v.dataset.src && !v.src) {
            v.src = v.dataset.src;
          }
          if (playing.size < 2) {
            v.play().catch(function () {});
            playing.add(v);
          }
        } else {
          v.pause();
          playing.delete(v);
        }
      });
    }, { threshold: 0.15 });
    vids.forEach(function (v) { vio.observe(v); });
  }
})();
