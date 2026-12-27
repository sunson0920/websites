(() => {
  var CA = "TBA";
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Sync CA from markup (Meme Site Studio rewrites the .ca-text nodes)
  const caNode = document.querySelector(".ca-text");
  if (caNode && caNode.textContent.trim()) CA = caNode.textContent.trim();

  // Burger menu
  const burger = document.getElementById("burger");
  const nav = document.getElementById("navlinks");
  function closeMenu() { if (!nav) return; nav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); burger.setAttribute("aria-label", "Open menu"); }
  if (burger && nav) {
    burger.addEventListener("click", () => {
      const open = !nav.classList.contains("open");
      nav.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.addEventListener("click", e => { if (e.target.closest("a")) closeMenu(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeMenu(); });
  }

  // Copy CA
  const toast = document.getElementById("toast");
  let toastT;
  function showToast(msg) { if (!toast) return; toast.textContent = msg; toast.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove("show"), 1600); }
  document.querySelectorAll(".copy-btn[data-ca]").forEach(btn => {
    if (btn.id === "auto-lock") return;
    btn.addEventListener("click", async () => {
      const live = document.querySelector(".ca-text");
      const val = (live && live.textContent.trim()) || btn.dataset.ca || CA;
      try { await navigator.clipboard.writeText(val); } catch (e) {
        const ta = document.createElement("textarea"); ta.value = val; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (_) {} ta.remove();
      }
      btn.classList.add("copied"); btn.textContent = "COPIED";
      showToast("CA copied: " + val);
      setTimeout(() => { btn.classList.remove("copied"); btn.textContent = "COPY CA"; }, 1500);
    });
  });

  // Scroll progress + active nav link
  const bar = document.getElementById("progress-bar");
  const navAs = [...document.querySelectorAll(".navlinks a[data-nav]")];
  const secs = navAs.map(a => document.getElementById(a.dataset.nav)).filter(Boolean);
  let ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const h = document.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, scrollY / h) : 0) + ")";
      let cur = secs[0];
      for (const s of secs) if (s.getBoundingClientRect().top <= innerHeight * 0.35) cur = s;
      navAs.forEach(a => a.classList.toggle("active", !!cur && a.dataset.nav === cur.id));
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Reveals
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduced) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(r => io.observe(r));
  } else reveals.forEach(r => r.classList.add("in"));

  // Heavy stuff deferred until after first paint
  function afterPaint(fn) {
    const run = () => ("requestIdleCallback" in window ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 300));
    if (document.readyState === "complete") run(); else addEventListener("load", run, { once: true });
  }

  afterPaint(() => {
    // Videos: lazy src, play only when visible, max 2 at once, clips preferred over backgrounds
    const vids = [...document.querySelectorAll("video[data-src]")];
    const vis = new Set();
    function sync() {
      const order = [...vis].sort((a, b) => (a.classList.contains("bgvid") ? 1 : 0) - (b.classList.contains("bgvid") ? 1 : 0));
      const play = new Set(reduced || document.hidden ? [] : order.slice(0, 2));
      vids.forEach(v => {
        if (play.has(v)) {
          if (!v.getAttribute("src")) {
            v.src = v.dataset.src;
            v.addEventListener("playing", () => v.classList.add("on"), { once: true });
            v.load();
          }
          v.play().catch(() => {});
        } else if (!v.paused) v.pause();
      });
    }
    if ("IntersectionObserver" in window) {
      const vo = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) vis.add(e.target); else vis.delete(e.target); }); sync(); }, { threshold: 0.2 });
      vids.forEach(v => vo.observe(v));
    }
    document.addEventListener("visibilitychange", sync);

    // Waveform canvases (2D, DPR<=1.5, only drawn while visible)
    const kw = document.getElementById("kw-slider"), mp = document.getElementById("mp-slider");
    const kwOut = document.getElementById("kw-val"), mpOut = document.getElementById("mp-val");
    const badge = document.getElementById("lock-badge"), log = document.getElementById("tuner-log");
    const ocClip = document.getElementById("oc-clip");
    let locked = false;
    const isLocked = () => kw && mp && Math.abs(+kw.value - 91) <= 2 && Math.abs(+mp.value - 67) <= 2;

    const waves = [...document.querySelectorAll("canvas.wave")].map(c => ({ c, ctx: c.getContext("2d"), on: false, tuner: c.dataset.wave === "tuner" }));
    function size(w) {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      const cw = w.c.clientWidth || 300, ch = w.c.clientHeight || 200;
      if (w.c.width !== Math.round(cw * dpr) || w.c.height !== Math.round(ch * dpr)) { w.c.width = Math.round(cw * dpr); w.c.height = Math.round(ch * dpr); }
      w.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return [cw, ch];
    }
    function trace(ctx, cw, ch, t, amp, freq, color, width, glow) {
      ctx.beginPath();
      for (let x = 0; x <= cw; x += 3) {
        const p = x / cw;
        const y = ch / 2 + Math.sin(p * Math.PI * 2 * freq + t) * amp + Math.sin(p * Math.PI * 2 * freq * 2.7 - t * 1.3) * amp * 0.22;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.shadowColor = color; ctx.shadowBlur = glow; ctx.stroke(); ctx.shadowBlur = 0;
    }
    function draw(w, t) {
      const [cw, ch] = size(w);
      const ctx = w.ctx;
      ctx.fillStyle = "#010502"; ctx.fillRect(0, 0, cw, ch);
      ctx.strokeStyle = "rgba(91,255,111,0.09)"; ctx.lineWidth = 1;
      for (let x = 0; x < cw; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ch); ctx.stroke(); }
      for (let y = 0; y < ch; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw, y); ctx.stroke(); }
      if (w.tuner && kw && mp) {
        const k = +kw.value, m = +mp.value;
        trace(ctx, cw, ch, t * 0.8, ch * 0.26 * (67 / 100) * 1.1, 2.2, "rgba(255,184,77,0.75)", 1.6, 8);
        ctx.setLineDash([6, 6]); trace(ctx, cw, ch, t * 0.8, ch * 0.26 * (67 / 100) * 1.1, 2.2, "rgba(255,184,77,0.35)", 1, 0); ctx.setLineDash([]);
        const amp = ch * 0.26 * (m / 100) * 1.1;
        trace(ctx, cw, ch, t * 0.8 + (k - 91) * 0.05, amp, 2.2 * (k / 91), locked ? "#9dffab" : "#5bff6f", 2.4, locked ? 18 : 10);
      } else {
        trace(ctx, cw, ch, t, ch * 0.2, 2.4, "#5bff6f", 2.2, 12);
        trace(ctx, cw, ch, -t * 0.6, ch * 0.08, 5.1, "rgba(255,184,77,0.55)", 1.2, 6);
      }
    }
    let t0 = performance.now(), raf = 0, last = 0;
    function loop(now) {
      raf = 0;
      if (now - last > 33) {
        last = now;
        const t = (now - t0) / 700;
        waves.forEach(w => { if (w.on) draw(w, t); });
      }
      if (waves.some(w => w.on) && !document.hidden) raf = requestAnimationFrame(loop);
    }
    function kick() { if (!raf && !reduced) raf = requestAnimationFrame(loop); }
    if ("IntersectionObserver" in window) {
      const wo = new IntersectionObserver(es => { es.forEach(e => { const w = waves.find(x => x.c === e.target); if (w) { w.on = e.isIntersecting; if (w.on && reduced) draw(w, 0); } }); kick(); }, { threshold: 0.05 });
      waves.forEach(w => wo.observe(w.c));
    } else waves.forEach(w => { w.on = true; draw(w, 0); });
    document.addEventListener("visibilitychange", kick);
    addEventListener("resize", () => { waves.forEach(w => { if (w.on && reduced) draw(w, 0); }); }, { passive: true });

    // Tuner
    function updateTuner() {
      if (!kw || !mp) return;
      kwOut.textContent = kw.value + " kW";
      mpOut.textContent = mp.value + "% MaxP";
      const nowLocked = isLocked();
      if (nowLocked !== locked) {
        locked = nowLocked;
        badge.textContent = locked ? "LOCKED · 91 kW · 67% MaxP" : "DRIFT";
        badge.classList.toggle("locked", locked);
        log.textContent = locked ? "[LOCK] Trace locked on the first training run." : "[TUNE] Align green trace to amber target.";
        if (ocClip) {
          if (locked && !reduced) {
            if (!ocClip.getAttribute("src")) { ocClip.src = ocClip.dataset.src; ocClip.addEventListener("playing", () => ocClip.classList.add("on"), { once: true }); }
            ocClip.play().catch(() => {});
          } else { ocClip.pause(); ocClip.classList.remove("on"); }
        }
      }
      if (reduced) waves.forEach(w => { if (w.tuner) draw(w, 0); });
    }
    if (kw && mp) {
      kw.addEventListener("input", updateTuner); mp.addEventListener("input", updateTuner);
      const auto = document.getElementById("auto-lock");
      if (auto) auto.addEventListener("click", () => { kw.value = 91; mp.value = 67; updateTuner(); });
      updateTuner();
    }
  });
})();
