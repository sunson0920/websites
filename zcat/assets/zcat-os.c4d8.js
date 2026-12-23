(() => {
  var CA = "0xcfa8bf78d6c2a00d81fdcec548101d6d13f67777";
  const wins = Array.from(document.querySelectorAll(".win"));
  const dockBtns = Array.from(document.querySelectorAll(".dock-btn[data-win]"));
  const deskIcons = Array.from(document.querySelectorAll(".desk-icon[data-win]"));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let topZ = 30;
  const isMobile = () => window.matchMedia("(max-width: 960px)").matches;

  function syncMediaPlayback() {
    if (reducedMotion) return;
    const camWin = document.getElementById("win-cam");
    const camVid = document.getElementById("cam-active-vid");
    if (camVid && camWin) {
      if (!camWin.classList.contains("is-hidden")) camVid.play().catch(() => {});
      else camVid.pause();
    }
    const evWin = document.getElementById("win-evidence");
    const evVid = document.getElementById("bgvid-board");
    if (evVid && evWin) {
      if (!evWin.classList.contains("is-hidden")) {
        if (!evVid.dataset.loaded) { evVid.load(); evVid.dataset.loaded = "1"; }
        evVid.play().catch(() => {});
      } else {
        evVid.pause();
      }
    }
  }

  function updateDock() {
    dockBtns.forEach(b => {
      const w = document.getElementById(b.dataset.win);
      if (!w) return;
      b.classList.toggle("is-open", !w.classList.contains("is-hidden"));
      b.classList.toggle("is-active", w.classList.contains("is-focused") && !w.classList.contains("is-hidden"));
    });
    syncMediaPlayback();
  }

  function focusWin(id) {
    const target = document.getElementById(id);
    if (!target) return;
    if (isMobile()) {
      wins.forEach(w => {
        const keepHome = (id === "win-dossier" && w.id === "win-term");
        w.classList.toggle("is-hidden", w.id !== id && !keepHome);
        w.classList.toggle("is-focused", w.id === id);
      });
    } else {
      target.classList.remove("is-hidden");
      wins.forEach(w => w.classList.remove("is-focused"));
      target.classList.add("is-focused");
      target.style.zIndex = ++topZ;
    }
    if (id === "win-radar") loadDexIframe();
    updateDock();
  }

  function toggleWin(id) {
    const target = document.getElementById(id);
    if (!target) return;
    if (isMobile()) { focusWin(id); return; }
    if (!target.classList.contains("is-hidden") && target.classList.contains("is-focused")) {
      target.classList.add("is-hidden");
      target.classList.remove("is-focused");
      updateDock();
    } else {
      focusWin(id);
    }
  }

  wins.forEach(w => {
    w.addEventListener("pointerdown", () => { if (!isMobile()) focusWin(w.id); });
    const closeBtn = w.querySelector(".win-btn.close");
    const minBtn = w.querySelector(".win-btn.min");
    if (closeBtn) closeBtn.addEventListener("click", e => { e.stopPropagation(); w.classList.add("is-hidden"); w.classList.remove("is-focused"); updateDock(); });
    if (minBtn) minBtn.addEventListener("click", e => { e.stopPropagation(); w.classList.add("is-hidden"); w.classList.remove("is-focused"); updateDock(); });

    const bar = w.querySelector(".win-bar");
    if (bar) {
      bar.addEventListener("pointerdown", e => {
        if (isMobile() || e.target.closest(".win-btn")) return;
        focusWin(w.id);
        const startX = e.clientX, startY = e.clientY;
        const rect = w.getBoundingClientRect();
        const origL = rect.left, origT = rect.top;
        const onMove = ev => {
          w.style.left = Math.max(10, Math.min(window.innerWidth - 120, origL + ev.clientX - startX)) + "px";
          w.style.top = Math.max(38, Math.min(window.innerHeight - 100, origT + ev.clientY - startY)) + "px";
        };
        const onUp = () => { window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });
    }
  });

  dockBtns.forEach(b => b.addEventListener("click", () => toggleWin(b.dataset.win)));
  deskIcons.forEach(b => b.addEventListener("click", () => focusWin(b.dataset.win)));
  document.querySelectorAll("[data-open-win]").forEach(el => el.addEventListener("click", () => focusWin(el.dataset.openWin)));

  // 3D pointer tilt on mascot stage
  const mStage = document.querySelector(".mascot-stage");
  if (mStage && !reducedMotion) {
    mStage.addEventListener("pointermove", e => {
      const r = mStage.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 10;
      const y = ((e.clientY - r.top) / r.height - 0.5) * -10;
      mStage.style.transform = "perspective(700px) rotateX(" + y.toFixed(1) + "deg) rotateY(" + x.toFixed(1) + "deg)";
    });
    mStage.addEventListener("pointerleave", () => { mStage.style.transform = ""; });
  }

  // Live Clock
  const clockEl = document.getElementById("os-clock");
  const tickClock = () => { if (clockEl) clockEl.textContent = new Date().toTimeString().slice(0, 8); };
  tickClock();
  setInterval(tickClock, 1000);

  // Confetti
  function burstConfetti(x, y) {
    if (reducedMotion) return;
    const colors = ["#ffeaa6", "#d99b57", "#22e58b", "#faf3eb"];
    for (let i = 0; i < 18; i++) {
      const p = document.createElement("span");
      const ang = (Math.PI * 2 * i) / 18 + Math.random() * 0.3;
      const dist = 36 + Math.random() * 64;
      p.style.cssText = "position:fixed;z-index:200;width:6px;height:6px;border-radius:1px;pointer-events:none;left:" + x + "px;top:" + y + "px;background:" + colors[i % colors.length] + ";transition:transform 620ms cubic-bezier(.16,1,.3,1),opacity 620ms ease;";
      document.body.appendChild(p);
      requestAnimationFrame(() => {
        p.style.transform = "translate(" + (Math.cos(ang) * dist) + "px," + (Math.sin(ang) * dist - 20) + "px) rotate(" + (Math.random() * 360) + "deg)";
        p.style.opacity = "0";
      });
      setTimeout(() => p.remove(), 660);
    }
  }

  document.querySelectorAll("[data-copy-ca]").forEach(btn => {
    btn.addEventListener("click", e => {
      const caVal = document.body.dataset.ca || CA;
      if (navigator.clipboard) navigator.clipboard.writeText(caVal).catch(() => {});
      const orig = btn.textContent;
      btn.textContent = "COPIED ✓";
      burstConfetti(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2);
      setTimeout(() => { btn.textContent = orig; }, 1600);
    });
  });

  // Terminal commands
  const termOut = document.getElementById("term-out");
  const cmdResponses = {
    whoami: "uid=0(anon_cat) gid=0(kraft_bag) groups=bnb_chain,no_names,same_eyes",
    bags: "kraft-classic.bag  gold-vault.bag  pixel-shades.bag  [ALL IDENTICAL]",
    lore: "We are all Anonymous Cat. Same bag, same eyes, no names. The anon army grows.",
    chain: "NETWORK: BNB Smart Chain (BSC) // DEX: PancakeSwap // STATUS: MASKED"
  };
  document.querySelectorAll(".t-chip[data-cmd]").forEach(chip => {
    chip.addEventListener("click", () => {
      if (!termOut) return;
      termOut.innerHTML = '<span class="t-prompt">$</span> <span class="t-cmd">' + chip.textContent + '</span><br>' + (cmdResponses[chip.dataset.cmd] || "OK");
    });
  });

  // Mask Forge
  const bagCanvas = document.getElementById("bag-canvas");
  let bagState = { finish: "kraft", eyes: "shades", stamp: "CONFIDENTIAL", id: Math.floor(1000 + Math.random() * 8999) };
  function drawBag() {
    if (!bagCanvas) return;
    const ctx = bagCanvas.getContext("2d");
    const w = bagCanvas.width, h = bagCanvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#0e0a06"; ctx.fillRect(0, 0, w, h);
    const fills = { kraft: ["#d99b57", "#a86c32"], gold: ["#ffeaa6", "#c48a28"], stealth: ["#2b2722", "#141210"] };
    const [c1, c2] = fills[bagState.finish] || fills.kraft;
    const grad = ctx.createLinearGradient(50, 28, 190, 200);
    grad.addColorStop(0, c1); grad.addColorStop(1, c2);
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(58, 36); ctx.lineTo(182, 36); ctx.lineTo(196, 196); ctx.lineTo(44, 196); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.beginPath(); ctx.moveTo(58, 66); ctx.lineTo(182, 66); ctx.stroke();
    if (bagState.eyes === "round" || bagState.eyes === "shades") {
      ctx.fillStyle = "#16110c"; ctx.beginPath(); ctx.arc(92, 118, 16, 0, Math.PI * 2); ctx.arc(148, 118, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffeaa6"; ctx.beginPath(); ctx.arc(95, 116, 5, 0, Math.PI * 2); ctx.arc(145, 116, 5, 0, Math.PI * 2); ctx.fill();
    }
    if (bagState.eyes === "shades") {
      ctx.fillStyle = "#080808"; ctx.fillRect(66, 104, 108, 10); ctx.fillRect(72, 114, 38, 16); ctx.fillRect(130, 114, 38, 16);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(78, 117, 6, 4); ctx.fillRect(86, 121, 6, 4); ctx.fillRect(136, 117, 6, 4); ctx.fillRect(144, 121, 6, 4);
    } else if (bagState.eyes === "laser") {
      ctx.fillStyle = "#22e58b"; ctx.shadowColor = "#22e58b"; ctx.shadowBlur = 16; ctx.fillRect(68, 111, 104, 12); ctx.shadowBlur = 0;
    }
    ctx.fillStyle = "#f2a6b3"; ctx.beginPath(); ctx.arc(120, 146, 6, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(120, 178); ctx.rotate(-0.06);
    ctx.strokeStyle = "#22e58b"; ctx.lineWidth = 2; ctx.strokeRect(-64, -12, 128, 22);
    ctx.fillStyle = "#22e58b"; ctx.font = "700 10px monospace"; ctx.textAlign = "center";
    ctx.fillText(bagState.stamp + " #" + bagState.id, 0, 3); ctx.restore();
    ctx.fillStyle = "#ffeaa6"; ctx.font = "700 11px monospace"; ctx.textAlign = "center";
    ctx.fillText("ANONYMOUS CAT // $ZCAT", 120, 226);
  }
  drawBag();

  document.querySelectorAll(".opt-btn[data-forge]").forEach(btn => {
    btn.addEventListener("click", () => {
      bagState[btn.dataset.forge] = btn.dataset.val;
      btn.parentElement.querySelectorAll(".opt-btn").forEach(b => b.classList.toggle("active", b === btn));
      drawBag();
    });
  });

  let anonCount = 1408;
  const countEl = document.getElementById("anon-count");
  const joinBtn = document.getElementById("btn-join-anon");
  if (joinBtn) {
    joinBtn.addEventListener("click", e => {
      bagState.id = Math.floor(1000 + Math.random() * 8999);
      anonCount++;
      if (countEl) countEl.textContent = anonCount.toLocaleString();
      drawBag();
      burstConfetti(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2);
      joinBtn.textContent = "MASK ISSUED: ANON #" + bagState.id + " ✓";
      setTimeout(() => { joinBtn.textContent = "PUT THE BAG ON ($ZCAT)"; }, 2200);
    });
  }
  const dlBtn = document.getElementById("btn-dl-bag");
  if (dlBtn && bagCanvas) {
    dlBtn.addEventListener("click", () => {
      const a = document.createElement("a");
      a.download = "zcat-anon-" + bagState.id + ".png";
      a.href = bagCanvas.toDataURL("image/png");
      a.click();
    });
  }

  // Bag-Cam Live Action Clip Switcher
  const camVid = document.getElementById("cam-active-vid");
  const camLbl = document.getElementById("cam-active-lbl");
  document.querySelectorAll("[data-clip]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (camVid) {
        camVid.src = btn.dataset.clip;
        camVid.poster = btn.dataset.poster || "";
        camVid.load();
        if (!reducedMotion) camVid.play().catch(() => {});
      }
      if (camLbl) camLbl.textContent = btn.dataset.camLabel || "CAM-01";
      btn.parentElement.querySelectorAll(".opt-btn").forEach(b => b.classList.toggle("active", b === btn));
    });
  });

  // Desktop Corner Live Companion (cycles through the 3 unique ZCAT action clips)
  const buddyBtn = document.getElementById("buddy-btn");
  const buddyImg = document.getElementById("buddy-clip");
  const buddyTag = document.getElementById("buddy-tag");
  const buddyClips = [
    { src: "assets/act-peek.webp", tag: "ANON: PEEKING" },
    { src: "assets/act-bagdrop.webp", tag: "ANON: BAG SECURED" },
    { src: "assets/act-shred.webp", tag: "ANON: NAME SHREDDED" }
  ];
  let buddyIdx = 0;
  if (buddyBtn && buddyImg) {
    buddyBtn.addEventListener("click", e => {
      buddyIdx = (buddyIdx + 1) % buddyClips.length;
      buddyImg.src = buddyClips[buddyIdx].src;
      if (buddyTag) buddyTag.textContent = buddyClips[buddyIdx].tag;
      burstConfetti(e.clientX, e.clientY);
    });
  }

  // Evidence Modal
  const evModal = document.getElementById("ev-modal");
  const evImg = document.getElementById("ev-modal-img");
  const evCap = document.getElementById("ev-modal-cap");
  document.querySelectorAll(".polaroid").forEach(p => {
    p.addEventListener("click", () => {
      if (!evModal || !evImg) return;
      evImg.src = p.querySelector("img").src;
      evCap.textContent = p.dataset.case || "CLASSIFIED EVIDENCE";
      evModal.classList.add("open");
    });
  });
  if (evModal) evModal.addEventListener("click", () => evModal.classList.remove("open"));

  // Lazy-load DexScreener iframe
  let dexLoaded = false;
  function loadDexIframe() {
    if (dexLoaded) return;
    const slot = document.getElementById("dex-iframe-slot");
    if (!slot) return;
    dexLoaded = true;
    const ifr = document.createElement("iframe");
    ifr.src = slot.dataset.src;
    ifr.title = "Anonymous Cat ($ZCAT) DexScreener BSC Chart";
    ifr.loading = "lazy";
    slot.innerHTML = "";
    slot.appendChild(ifr);
  }

  // Deferred background video, desktop buddy clip & lightweight Canvas 2D FX strictly after load
  function startAmbient() {
    if (reducedMotion) return;
    if (!isMobile()) {
      const bImg = document.getElementById("buddy-clip");
      if (bImg && bImg.dataset.src) bImg.src = bImg.dataset.src;
      const mainVid = document.getElementById("bgvid-main");
      if (mainVid) {
        mainVid.play().catch(() => {});
        document.addEventListener("visibilitychange", () => {
          if (document.hidden) mainVid.pause();
          else mainVid.play().catch(() => {});
        });
      }
    }
    const c = document.getElementById("os-fx");
    if (!c) return;
    const ctx = c.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    let W = 0, H = 0;
    const resize = () => {
      W = window.innerWidth; H = window.innerHeight;
      c.width = Math.floor(W * dpr); c.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });
    const count = W < 768 ? 10 : 18;
    const pts = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: 1.5 + Math.random() * 1.5,
      vx: (Math.random() - 0.5) * 0.25, vy: -0.18 - Math.random() * 0.28,
      em: Math.random() > 0.7
    }));
    let last = 0;
    const loop = (now) => {
      if (!document.hidden && now - last > 33) {
        last = now;
        ctx.clearRect(0, 0, W, H);
        for (const p of pts) {
          p.x += p.vx; p.y += p.vy;
          if (p.y < -8) { p.y = H + 8; p.x = Math.random() * W; }
          if (p.x < -8) p.x = W + 8;
          if (p.x > W + 8) p.x = -8;
          ctx.fillStyle = p.em ? "rgba(34,229,139,.45)" : "rgba(255,234,166,.42)";
          ctx.fillRect(p.x, p.y, p.r, p.r);
        }
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  window.addEventListener("load", () => setTimeout(startAmbient, 1400), { once: true });

  updateDock();
})();
