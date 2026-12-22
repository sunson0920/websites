/* Binance Bal — transparent action clips: lazy load, pause offscreen, max 2 playing */
(function(){
  var vids = Array.prototype.slice.call(document.querySelectorAll("video.act-vid"));
  if(!vids.length) return;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var probe = document.createElement("video");
  var canWebm = !!(probe.canPlayType && probe.canPlayType('video/webm; codecs="vp9"'));
  var visible = new Map();
  function fallbackImg(v){
    var prev = v.previousElementSibling;
    if(prev && prev.classList.contains("act-fallback")) prev.style.display = "";
    v.style.display = "none";
  }
  function load(v){
    if(v._loaded) return;
    v._loaded = true;
    if(canWebm){
      v.src = v.getAttribute("data-src");
    } else {
      var img = document.createElement("img");
      img.className = v.className.replace("act-vid","act-anim");
      img.alt = v.getAttribute("aria-label") || "";
      img.loading = "lazy";
      img.src = v.getAttribute("data-webp");
      v.parentNode.replaceChild(img, v);
      var prev = v.previousElementSibling;
      if(prev && prev.classList.contains("act-fallback")) prev.style.display = "none";
      v._img = img;
      return;
    }
    v.addEventListener("error", function(){ fallbackImg(v); });
    v.addEventListener("playing", function(){
      var prev = v.previousElementSibling;
      if(prev && prev.classList.contains("act-fallback")) prev.style.display = "none";
    });
  }
  function schedule(){
    var vis = vids.filter(function(v){ return visible.get(v); });
    vids.forEach(function(v){
      if(!visible.get(v) && v._loaded && !v._img && !v.paused) v.pause();
    });
    vis.slice(0, 2).forEach(function(v){
      load(v);
      if(!v._img && v.paused){ var p = v.play(); if(p && p.catch) p.catch(function(){}); }
    });
    vis.slice(2).forEach(function(v){ if(v._loaded && !v._img && !v.paused) v.pause(); });
  }
  vids.forEach(function(v){
    v.style.display = "";
    visible.set(v, false);
    if(reduced){ v.style.display = "none"; }
  });
  if(reduced) return;
  if("IntersectionObserver" in window){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){
        var v = e.target;
        if(v._img) return;
        visible.set(v, e.isIntersecting);
      });
      schedule();
    }, { rootMargin: "120px 0px", threshold: 0.05 });
    vids.forEach(function(v){ io.observe(v); });
  } else {
    vids.forEach(function(v){ visible.set(v, true); });
    schedule();
  }
  document.addEventListener("visibilitychange", function(){
    if(document.hidden) vids.forEach(function(v){ if(v._loaded && !v._img) v.pause(); });
    else schedule();
  });
})();
