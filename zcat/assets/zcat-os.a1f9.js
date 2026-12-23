(() => {
  var CA = "TBA";
  const stage = document.getElementById("desktop-stage");
  const wins = Array.from(document.querySelectorAll(".win"));
  const dockBtns = Array.from(document.querySelectorAll(".dock-btn[data-win]"));
  const deskIcons = Array.from(document.querySelectorAll(".desk-icon[data-win]"));
  let topZ = 30;
  const isMobile = () => window.matchMedia("(max-width: 960px)").matches;

  function updateDock() {
    dockBtns.forEach(b => {
      const w = document.getElementById(b.dataset.win);
      if (!w) return;
      b.classList.toggle("is-open", !w.classList.contains("is-hidden"));
      b.classList.toggle("is-active", w.classList.contains("is-focused") && !w.classList.contains("is-hidden"));
    });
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

    // Draggable titlebar on desktop
    const bar = w.querySelector(".win-bar");
    if (bar) {
      bar.addEventListener("pointerdown", e => {
        if (isMobile() || e.target.closest(".win-btn")) return;
        focusWin(w.id);
        const startX = e.clientX, startY = e.clientY;
        const rect = w.getBoundingClientRect();
        const origL = rect.left, origT = rect.top;
        const onMove = ev => {
          const nx = Math.max(10, Math.min(window.innerWidth - 120, origL + ev.clientX - startX));
          const ny = Math.max(38, Math.min(window.innerHeight - 100, origT + ev.clientY - startY));
          w.style.left = nx + "px";
          w.style.top = ny + "px";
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

  // Live Clock
  const clockEl = document.getElementById("os-clock");
  const tickClock = () => {
    if (!clockEl) return;
    const d = new Date();
    clockEl.textContent = d.toTimeString().slice(0, 8);
  };
  tickClock();
  setInterval(tickClock, 1000);

  // Copy CA + Confetti
  function burstConfetti(x, y) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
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

  // Interactive Terminal Commands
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
      const k = chip.dataset.cmd;
      termOut.innerHTML = '<span class="t-prompt">$</span> <span class="t-cmd">' + chip.textContent + '</span><br>' + (cmdResponses[k] || "OK");
    });
  });

  // Signature Interaction: MASK_FORGE.APP (Paper Bag Customizer)
  const bagCanvas = document.getElementById("bag-canvas");
  let bagState = { finish: "kraft", eyes: "shades", stamp: "CONFIDENTIAL", id: Math.floor(1000 + Math.random() * 8999) };
  function drawBag() {
    if (!bagCanvas) return;
    const ctx = bagCanvas.getContext("2d");
    const w = bagCanvas.width, h = bagCanvas.height;
    ctx.clearRect(0, 0, w, h);
    // Backdrop
    ctx.fillStyle = "#0e0a06";
    ctx.fillRect(0, 0, w, h);
    // Bag fill
    const fills = { kraft: ["#d99b57", "#a86c32"], gold: ["#ffeaa6", "#c48a28"], stealth: ["#2b2722", "#141210"] };
    const [c1, c2] = fills[bagState.finish] || fills.kraft;
    const grad = ctx.createLinearGradient(50, 28, 190, 200);
    grad.addColorStop(0, c1); grad.addColorStop(1, c2);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(58, 36); ctx.lineTo(182, 36); ctx.lineTo(196, 196); ctx.lineTo(44, 196); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 3; ctx.stroke();
    // Fold line
    ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.beginPath(); ctx.moveTo(58, 66); ctx.lineTo(182, 66); ctx.stroke();
    // Eyes
    if (bagState.eyes === "round" || bagState.eyes === "shades") {
      ctx.fillStyle = "#16110c";
      ctx.beginPath(); ctx.arc(92, 118, 16, 0, Math.PI * 2); ctx.arc(148, 118, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffeaa6";
      ctx.beginPath(); ctx.arc(95, 116, 5, 0, Math.PI * 2); ctx.arc(145, 116, 5, 0, Math.PI * 2); ctx.fill();
    }
    if (bagState.eyes === "shades") {
      ctx.fillStyle = "#080808";
      ctx.fillRect(66, 104, 108, 10);
      ctx.fillRect(72, 114, 38, 16);
      ctx.fillRect(130, 114, 38, 16);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(78, 117, 6, 4); ctx.fillRect(86, 121, 6, 4);
      ctx.fillRect(136, 117, 6, 4); ctx.fillRect(144, 121, 6, 4);
    } else if (bagState.eyes === "laser") {
      ctx.fillStyle = "#22e58b";
      ctx.shadowColor = "#22e58b"; ctx.shadowBlur = 16;
      ctx.fillRect(68, 111, 104, 12);
      ctx.shadowBlur = 0;
    }
    // Pink nose cutout
    ctx.fillStyle = "#f2a6b3";
    ctx.beginPath(); ctx.arc(120, 146, 6, 0, Math.PI * 2); ctx.fill();
    // Stamp
    ctx.save();
    ctx.translate(120, 178); ctx.rotate(-0.06);
    ctx.strokeStyle = "#22e58b"; ctx.lineWidth = 2;
    ctx.strokeRect(-64, -12, 128, 22);
    ctx.fillStyle = "#22e58b"; ctx.font = "700 10px monospace"; ctx.textAlign = "center";
    ctx.fillText(bagState.stamp + " #" + bagState.id, 0, 3);
    ctx.restore();
    // Ticker footer
    ctx.fillStyle = "#ffeaa6"; ctx.font = "700 11px monospace"; ctx.textAlign = "center";
    ctx.fillText("ANONYMOUS CAT // $ZCAT", 120, 226);
  }
  drawBag();

  document.querySelectorAll(".opt-btn[data-forge]").forEach(btn => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.forge, v = btn.dataset.val;
      bagState[k] = v;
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

  // Bag-Cam switcher
  document.querySelectorAll("[data-cam]").forEach(btn => {
    btn.addEventListener("click", () => {
      const src = btn.dataset.cam;
      const label = btn.dataset.camLabel || "CAM-01";
      const feedImg = document.getElementById("cam-active-img");
      const feedLbl = document.getElementById("cam-active-lbl");
      if (feedImg && src) feedImg.src = src;
      if (feedLbl) feedLbl.textContent = label;
      btn.parentElement.querySelectorAll(".opt-btn").forEach(b => b.classList.toggle("active", b === btn));
    });
  });

  // Evidence Polaroid Modal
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

  // Lazy-load DexScreener iframe only when RADAR_DEX.SYS opens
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

  // Deferred lightweight Canvas 2D gold dust after first paint (DPR <= 1.5, paused when hidden)
  function startFx() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = document.getElementById("os-fx");
    if (!c) return;
    const ctx = c.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let W = 0, H = 0;
    const resize = () => {
      W = window.innerWidth; H = window.innerHeight;
      c.width = Math.floor(W * dpr); c.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });
    const count = W < 768 ? 16 : 34;
    const pts = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: 1 + Math.random() * 2.1,
      vx: (Math.random() - 0.5) * 0.28, vy: -0.15 - Math.random() * 0.35,
      em: Math.random() > 0.72
    }));
    let raf = 0;
    const loop = () => {
      if (document.hidden) { raf = requestAnimationFrame(loop); return; }
      ctx.clearRect(0, 0, W, H);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
        if (p.x < -10) p.x = W + 10;
        if (p.x > W + 10) p.x = -10;
        ctx.fillStyle = p.em ? "rgba(34,229,139,.45)" : "rgba(255,234,166,.42)";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }
  if ("requestIdleCallback" in window) requestIdleCallback(startFx, { timeout: 1200 });
  else setTimeout(startFx, 350);

  updateDock();
})();
