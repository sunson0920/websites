(() => {
  var CA = "TBA";
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const btns = [...document.querySelectorAll(".bay-btn")];
  const panels = [...document.querySelectorAll(".bay-panel")];
  let chartLoaded = false;

  function syncVideos(activeBayId) {
    if (reduced) return;
    document.querySelectorAll("video.mss-bgvid").forEach(v => {
      const parentBay = v.closest(".bay-panel");
      const shouldPlay = parentBay && parentBay.id === activeBayId && !document.hidden;
      if (shouldPlay) {
        if (!v.src && v.dataset.src) { v.src = v.dataset.src; v.load(); }
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    });
  }

  function openBay(id) {
    btns.forEach(b => b.setAttribute("aria-selected", String(b.dataset.bay === id)));
    panels.forEach(p => p.classList.toggle("active", p.id === id));
    syncVideos(id);
    if (id === "bay-telemetry" && !chartLoaded) {
      const slot = document.getElementById("dex-embed-slot");
      if (slot && slot.dataset.src) {
        const ifr = document.createElement("iframe");
        ifr.src = slot.dataset.src;
        ifr.title = "Pepe++ Ethereum DexScreener Chart";
        ifr.loading = "lazy";
        slot.innerHTML = "";
        slot.appendChild(ifr);
        chartLoaded = true;
      }
    }
    if (id === "bay-overclock") drawTuner(performance.now());
  }

  btns.forEach(b => b.addEventListener("click", () => openBay(b.dataset.bay)));
  document.querySelectorAll("[data-jump]").forEach(el =>
    el.addEventListener("click", () => openBay(el.dataset.jump))
  );
  window.addEventListener("keydown", e => {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (["1","2","3","4"].includes(e.key)) {
      openBay(["bay-run","bay-overclock","bay-samples","bay-telemetry"][Number(e.key) - 1]);
    }
    const samplesActive = document.getElementById("bay-samples")?.classList.contains("active");
    if (samplesActive && e.key === "ArrowRight") selectSample(curSample + 1);
    if (samplesActive && e.key === "ArrowLeft") selectSample(curSample - 1);
  });
  document.addEventListener("visibilitychange", () => {
    const active = panels.find(p => p.classList.contains("active"));
    if (active) syncVideos(active.id);
  });

  // Hero Compile Action Clip Toggle (lazy-loaded on click or after paint)
  const crtCenter = document.getElementById("crt-center");
  const clipToggle = document.getElementById("clip-toggle");
  const heroClip = document.getElementById("hero-act-clip");
  function setHeroClip(on) {
    if (!crtCenter || !heroClip || reduced) return;
    if (on) {
      if (!heroClip.src && heroClip.dataset.src) { heroClip.src = heroClip.dataset.src; heroClip.load(); }
      heroClip.play().catch(() => {});
      crtCenter.classList.add("clip-live");
      clipToggle?.classList.add("on");
      if (clipToggle) clipToggle.textContent = "LIVE CLIP: ON";
    } else {
      heroClip.pause();
      crtCenter.classList.remove("clip-live");
      clipToggle?.classList.remove("on");
      if (clipToggle) clipToggle.textContent = "RUN COMPILE CLIP";
    }
  }
  clipToggle?.addEventListener("click", () => setHeroClip(!crtCenter?.classList.contains("clip-live")));

  // CA Copy
  const toast = document.getElementById("toast");
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove("show"), 1800);
  }
  document.querySelectorAll(".copy-btn").forEach(btn => {
    btn.addEventListener("click", async () => {
      const val = btn.dataset.ca || CA;
      try { await navigator.clipboard.writeText(val); } catch {}
      btn.classList.add("copied");
      btn.textContent = "COPIED";
      showToast("CA copied: " + val);
      setTimeout(() => { btn.classList.remove("copied"); btn.textContent = "COPY CA"; }, 1500);
    });
  });

  // Filmstrip Samples Deck (5 distinct memes)
  const thumbs = [...document.querySelectorAll(".thumb-btn")];
  const viewerImg = document.getElementById("film-main-img");
  const filmIdx = document.getElementById("film-idx");
  const filmTitle = document.getElementById("film-title");
  const filmCap = document.getElementById("film-cap");
  let curSample = 0;
  function selectSample(i) {
    if (!thumbs.length) return;
    curSample = (i + thumbs.length) % thumbs.length;
    thumbs.forEach((t, idx) => t.classList.toggle("active", idx === curSample));
    const t = thumbs[curSample];
    if (viewerImg) { viewerImg.src = t.dataset.src; viewerImg.alt = t.dataset.title || "Pepe++ sample"; }
    if (filmIdx) filmIdx.textContent = "EPOCH SAMPLE 0" + (curSample + 1) + " / 0" + thumbs.length;
    if (filmTitle) filmTitle.textContent = t.dataset.title || "";
    if (filmCap) filmCap.textContent = t.dataset.cap || "";
  }
  thumbs.forEach((t, i) => t.addEventListener("click", () => selectSample(i)));
  document.getElementById("sample-prev")?.addEventListener("click", () => selectSample(curSample - 1));
  document.getElementById("sample-next")?.addEventListener("click", () => selectSample(curSample + 1));

  // BAY 02: Minihard 91 kW / 67% MaxP Oscilloscope Tuner
  const kwSlider = document.getElementById("kw-slider");
  const mpSlider = document.getElementById("mp-slider");
  const kwOut = document.getElementById("kw-val");
  const mpOut = document.getElementById("mp-val");
  const lockBadge = document.getElementById("lock-badge");
  const tunerLog = document.getElementById("tuner-log");
  const tunerCanvas = document.getElementById("tuner-canvas");
  const tunerActor = document.getElementById("tuner-actor");
  const ocClip = document.getElementById("oc-act-clip");
  let lockedOnce = false;

  function drawTuner(time = 0) {
    if (!tunerCanvas) return;
    const ctx = tunerCanvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = tunerCanvas.clientWidth || 460;
    const h = tunerCanvas.clientHeight || 190;
    if (tunerCanvas.width !== Math.round(w * dpr)) {
      tunerCanvas.width = Math.round(w * dpr);
      tunerCanvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#010502";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(91,255,111,0.1)";
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

    const kw = Number(kwSlider?.value || 72);
    const mp = Number(mpSlider?.value || 50);
    if (kwOut) kwOut.textContent = kw + " kW";
    if (mpOut) mpOut.textContent = mp + "% MaxP";

    const isLocked = Math.abs(kw - 91) <= 2 && Math.abs(mp - 67) <= 2;

    ctx.strokeStyle = "rgba(255,184,77,0.45)";
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let x = 0; x < w; x++) {
      const nx = (x / w) * Math.PI * 6;
      const y = h / 2 + Math.sin(nx + time * 0.002) * (h * 0.31) * Math.cos(nx * 0.33);
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    const freqScale = kw / 91;
    const ampScale = (mp / 67) * 0.31;
    ctx.strokeStyle = isLocked ? "#5bff6f" : "#2fd453";
    ctx.lineWidth = isLocked ? 2.8 : 2;
    ctx.shadowColor = "#5bff6f";
    ctx.shadowBlur = isLocked ? 14 : 6;
    ctx.beginPath();
    for (let x = 0; x < w; x++) {
      const nx = (x / w) * Math.PI * 6 * freqScale;
      const y = h / 2 + Math.sin(nx + time * 0.002) * (h * Math.min(ampScale, 0.44)) * Math.cos(nx * 0.33);
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    if (lockBadge) {
      lockBadge.textContent = isLocked ? "LOCKED // 1p6T EPOCH ACTIVE" : "DRIFT // TARGET 91 kW · 67% MaxP";
      lockBadge.classList.toggle("locked", isLocked);
    }
    if (tunerActor && ocClip && !reduced) {
      if (isLocked) {
        if (!ocClip.src && ocClip.dataset.src) { ocClip.src = ocClip.dataset.src; ocClip.load(); }
        ocClip.play().catch(() => {});
        tunerActor.classList.add("overclocked");
      } else {
        ocClip.pause();
        tunerActor.classList.remove("overclocked");
      }
    }
    if (isLocked && !lockedOnce) {
      lockedOnce = true;
      if (tunerLog) tunerLog.textContent = "[OK] MINIHARD PHASE LOCKED AT 91 kW · 67% MaxP — PEPE++ OVERCLOCK CLIP ENGAGED.";
      showToast("PHASE LOCKED: 91 kW · 67% MaxP");
    } else if (!isLocked && tunerLog) {
      const dk = 91 - kw, dm = 67 - mp;
      tunerLog.textContent = "[TUNE] Delta kW: " + (dk >= 0 ? "+" : "") + dk + " | Delta MaxP: " + (dm >= 0 ? "+" : "") + dm + "% — Align green trace to amber target.";
    }
  }

  kwSlider?.addEventListener("input", () => drawTuner(performance.now()));
  mpSlider?.addEventListener("input", () => drawTuner(performance.now()));
  document.getElementById("auto-lock-btn")?.addEventListener("click", () => {
    if (kwSlider) kwSlider.value = "91";
    if (mpSlider) mpSlider.value = "67";
    drawTuner(performance.now());
  });

  // Deferred WebGL GLSL Phosphor Oscilloscope Shader + lazy bg video start after first paint
  function initDeferred() {
    if (reduced) return;
    syncVideos("bay-run");

    const canvas = document.getElementById("scope-canvas");
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });
    if (!gl) return;

    const vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
    const fs = `precision mediump float;
      uniform vec2 r; uniform float t;
      void main(){
        vec2 uv = (gl_FragCoord.xy - 0.5*r) / r.y;
        float w1 = sin(uv.x*7.5 + t*1.9) * 0.16 * cos(uv.x*2.4 - t*0.6);
        float w2 = sin(uv.x*13.0 - t*2.6) * 0.055;
        float d1 = abs(uv.y - (w1 + w2));
        float d2 = abs(uv.y + w1*0.65 - 0.04);
        float g1 = 0.0045 / (d1 + 0.004);
        float g2 = 0.0022 / (d2 + 0.006);
        vec3 col = vec3(0.22, 1.0, 0.36) * g1 + vec3(1.0, 0.72, 0.30) * g2 * 0.45;
        float vig = smoothstep(1.2, 0.1, length(uv));
        gl_FragColor = vec4(col * vig, clamp((g1+g2)*0.55, 0.0, 0.85));
      }`;
    function sh(type, src) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s;
    }
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uR = gl.getUniformLocation(prog, "r");
    const uT = gl.getUniformLocation(prog, "t");

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h);
      }
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });

    function frame(ms) {
      if (!document.hidden) {
        if (document.getElementById("bay-run")?.classList.contains("active")) {
          gl.uniform2f(uR, canvas.width, canvas.height);
          gl.uniform1f(uT, ms * 0.001);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        if (document.getElementById("bay-overclock")?.classList.contains("active")) {
          drawTuner(ms);
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(() => setTimeout(initDeferred, 220));
})();
