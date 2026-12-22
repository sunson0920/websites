/* Binance Bal ($BNBBALL) — Alpine Avalanche Arcade v2 */
(function(){
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Avalanche run stages
  var track = document.getElementById("run-track");
  var ball = document.getElementById("run-ball");
  var gates = document.querySelectorAll(".gate");
  var panels = document.querySelectorAll(".stage-panel");
  function place(i){
    if(!track || !ball) return;
    var tw = track.clientWidth, th = track.clientHeight, bw = ball.offsetWidth, bh = ball.offsetHeight;
    var maxX = Math.max(0, tw - bw - tw * 0.08);
    var topY = th * 0.02;
    var botY = Math.max(topY, th - bh - (tw < 620 ? 118 : 78));
    var f = i / 3;
    ball.style.setProperty("--bx", (maxX * f).toFixed(1) + "px");
    ball.style.setProperty("--by", (topY + (botY - topY) * f).toFixed(1) + "px");
    ball.style.setProperty("--br", (f * 40 - 6).toFixed(1) + "deg");
  }
  var cur = 0;
  function setStage(i){
    cur = i;
    gates.forEach(function(g, k){ g.classList.toggle("active", k === i); g.setAttribute("aria-selected", k === i ? "true" : "false"); });
    panels.forEach(function(p, k){ p.classList.toggle("active", k === i); });
    place(i);
  }
  gates.forEach(function(g){ g.addEventListener("click", function(){ setStage(+g.getAttribute("data-stage")); }); });
  if(ball){
    if(ball.complete) place(0); else ball.addEventListener("load", function(){ place(cur); });
    window.addEventListener("resize", function(){ place(cur); }, { passive: true });
  }

  // Arcade carousel
  var at = document.getElementById("arcade-track");
  var dots = document.querySelectorAll("#arc-dots i");
  var idx = 0;
  function perView(){ var w = window.innerWidth; return w <= 600 ? 1 : (w <= 960 ? 2 : 3); }
  function slide(){
    if(!at) return;
    var cards = at.children, pv = perView();
    var max = Math.max(0, cards.length - pv);
    if(idx > max) idx = max; if(idx < 0) idx = 0;
    var step = cards[0].getBoundingClientRect().width + 22;
    at.style.transform = "translate3d(" + (-idx * step).toFixed(1) + "px,0,0)";
    dots.forEach(function(d, k){ d.classList.toggle("on", k === Math.min(idx, dots.length - 1)); });
  }
  var prev = document.getElementById("arc-prev"), next = document.getElementById("arc-next");
  if(prev) prev.addEventListener("click", function(){ idx = idx <= 0 ? 99 : idx - 1; slide(); });
  if(next) next.addEventListener("click", function(){ var max = Math.max(0, at.children.length - perView()); idx = idx >= max ? 0 : idx + 1; slide(); });
  if(at){
    var sx = null;
    at.addEventListener("pointerdown", function(e){ sx = e.clientX; }, { passive: true });
    at.addEventListener("pointerup", function(e){ if(sx === null) return; var dx = e.clientX - sx; sx = null; if(Math.abs(dx) > 40){ if(dx < 0) next.click(); else prev.click(); } }, { passive: true });
    window.addEventListener("resize", slide, { passive: true });
    slide();
  }

  // Lightbox
  var lb = document.getElementById("lightbox"), lbImg = document.getElementById("lb-img");
  function openLb(img){
    if(!lb) return;
    lbImg.src = img.getAttribute("src"); lbImg.alt = img.getAttribute("alt") || "";
    lb.hidden = false;
    requestAnimationFrame(function(){ lb.classList.add("show"); });
    document.body.style.overflow = "hidden";
  }
  function closeLb(){
    if(!lb || lb.hidden) return;
    lb.classList.remove("show");
    document.body.style.overflow = "";
    setTimeout(function(){ lb.hidden = true; }, reduced ? 0 : 300);
  }
  document.querySelectorAll(".meme-tile").forEach(function(t){
    var img = t.querySelector("img.gimg");
    t.addEventListener("click", function(){ openLb(img); });
    t.addEventListener("keydown", function(e){ if(e.key === "Enter" || e.key === " "){ e.preventDefault(); openLb(img); } });
  });
  if(lb){
    lb.addEventListener("click", function(e){ if(e.target !== lbImg) closeLb(); });
    document.addEventListener("keydown", function(e){ if(e.key === "Escape") closeLb(); });
  }

  // Hero pointer tilt (transform only)
  var stage = document.getElementById("hero-stage");
  var hc = stage && stage.querySelector(".hero-char");
  if(stage && hc && !reduced && window.matchMedia("(pointer:fine)").matches){
    stage.addEventListener("pointermove", function(e){
      var r = stage.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      hc.style.transform = "rotateY(" + (x * 14).toFixed(2) + "deg) rotateX(" + (-y * 10).toFixed(2) + "deg)";
    }, { passive: true });
    stage.addEventListener("pointerleave", function(){ hc.style.transform = ""; });
  }
})();
