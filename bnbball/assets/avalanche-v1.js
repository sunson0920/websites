/* Binance Bal ($BNBBALL) — Alpine Avalanche Arcade v1 */
(function(){
  var CA = "0x4ba06fe8c986591ee94137eeef389f9b43677777";
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Scroll progress bar
  var bar = document.getElementById("scroll-bar");
  var ticking = false;
  function onScroll(){
    if(ticking) return;
    ticking = true;
    requestAnimationFrame(function(){
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
      if(bar) bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Reveals
  var rvs = document.querySelectorAll(".rv");
  if(!reduced && "IntersectionObserver" in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    rvs.forEach(function(el){ io.observe(el); });
  } else {
    rvs.forEach(function(el){ el.classList.add("in"); });
  }

  // Copy CA + lightweight confetti burst
  function toast(msg){
    var t = document.getElementById("toast");
    if(!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._tid);
    t._tid = setTimeout(function(){ t.classList.remove("show"); }, 1800);
  }
  document.querySelectorAll("[data-copy-ca]").forEach(function(btn){
    btn.addEventListener("click", function(){
      var val = btn.getAttribute("data-ca") || CA;
      if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(val).catch(function(){});
      }
      toast(val === "TBA" ? "CA is TBA — copied!" : "CA copied!");
    });
  });

  // 3D tilt on step cards
  if(!reduced){
    document.querySelectorAll("[data-tilt]").forEach(function(card){
      card.addEventListener("pointermove", function(e){
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = "perspective(700px) rotateX(" + (-y * 7).toFixed(2) + "deg) rotateY(" + (x * 7).toFixed(2) + "deg) translateY(-3px)";
      });
      card.addEventListener("pointerleave", function(){
        card.style.transform = "";
      });
    });
  }

  // Snow & gold spark canvas (capped, paused offscreen)
  var canvas = document.getElementById("hero-sparks");
  if(canvas && !reduced){
    var ctx = canvas.getContext("2d");
    var w = 0, h = 0, vis = true;
    var count = window.innerWidth < 640 ? 22 : 42;
    var pts = [];
    function resize(){
      w = canvas.width = canvas.offsetWidth || window.innerWidth;
      h = canvas.height = canvas.offsetHeight || 600;
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });
    for(var i = 0; i < count; i++){
      pts.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.2 + Math.random() * 2.4,
        vx: -0.4 - Math.random() * 0.9,
        vy: 0.6 + Math.random() * 1.4,
        gold: i % 3 === 0
      });
    }
    if("IntersectionObserver" in window){
      var cio = new IntersectionObserver(function(es){ vis = es[0].isIntersecting; });
      cio.observe(canvas);
    }
    function tick(){
      if(vis){
        ctx.clearRect(0, 0, w, h);
        for(var j = 0; j < pts.length; j++){
          var p = pts[j];
          p.x += p.vx; p.y += p.vy;
          if(p.y > h + 8){ p.y = -8; p.x = Math.random() * w; }
          if(p.x < -8){ p.x = w + 8; }
          ctx.fillStyle = p.gold ? "rgba(240,185,11,.75)" : "rgba(220,236,255,.55)";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, 6.283);
          ctx.fill();
        }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
})();
