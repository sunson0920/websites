(() => {
  var CA = "TBA";
  window.CA = CA;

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

  // Reveals
  var rvs = document.querySelectorAll(".rv");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add("in"); });
  }

  // Copy CA
  var copyBtn = document.getElementById("copyCaBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var codeEl = document.querySelector("code.ca-text");
      var val = (codeEl && codeEl.textContent.trim()) || CA;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).catch(function () {});
      }
      var old = copyBtn.textContent;
      copyBtn.textContent = "Copied!";
      setTimeout(function () { copyBtn.textContent = old; }, 1400);
    });
  }

  // Interactive boundary fence shoo counter
  var shooBtn = document.getElementById("shooBtn");
  var shooCount = document.getElementById("shooCount");
  var count = 0;
  if (shooBtn && shooCount) {
    shooBtn.addEventListener("click", function () {
      count += 1;
      shooCount.textContent = count + " humans kept out";
    });
  }
})();
