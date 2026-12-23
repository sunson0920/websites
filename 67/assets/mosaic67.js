(function(){
  const CA = (typeof window.CA === "string" && window.CA) || document.documentElement.dataset.ca || "TBA";
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Scroll progress bar (single passive scroll listener)
  const prog = document.getElementById("progBar");
  let ticking = false;
  function onScroll(){
    if(ticking) return;
    ticking = true;
    requestAnimationFrame(()=>{
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
      if(prog) prog.style.transform = "scaleX(" + p.toFixed(4) + ")";
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, {passive:true});

  // 2. Scroll reveals via IntersectionObserver
  const revEls = document.querySelectorAll(".rev");
  if("IntersectionObserver" in window && !reduced){
    const io = new IntersectionObserver((entries)=>{
      entries.forEach(e=>{
        if(e.isIntersecting){
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, {threshold:0.12});
    revEls.forEach(el=>io.observe(el));
  } else {
    revEls.forEach(el=>el.classList.add("in"));
  }

  // 3. Lazy-load Hero @67officialpage Collage Video AFTER first paint + pause offscreen
  const bgVid = document.getElementById("heroBgVid");
  if(bgVid && !reduced){
    const loadVid = ()=>{
      const src = bgVid.dataset.src;
      if(!src || bgVid.src) return;
      bgVid.src = src;
      bgVid.addEventListener("canplay", ()=>{
        bgVid.classList.add("ready");
        bgVid.play().catch(()=>{});
      }, {once:true});
    };
    if("requestIdleCallback" in window){
      requestIdleCallback(loadVid, {timeout:1400});
    } else {
      setTimeout(loadVid, 900);
    }
    if("IntersectionObserver" in window){
      new IntersectionObserver((entries)=>{
        entries.forEach(e=>{
          if(!bgVid.src) return;
          if(e.isIntersecting) bgVid.play().catch(()=>{});
          else bgVid.pause();
        });
      }, {threshold:0.05}).observe(bgVid);
    }
  }

  // 4. 3D Pointer Tilt on Hero Stage Card (desktop only)
  const stageCard = document.getElementById("stageCard");
  if(stageCard && !reduced && window.matchMedia("(pointer:fine)").matches){
    stageCard.addEventListener("pointermove", (e)=>{
      const r = stageCard.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      stageCard.style.transform = "perspective(900px) rotateY(" + (nx*6).toFixed(2) + "deg) rotateX(" + (-ny*5).toFixed(2) + "deg)";
    }, {passive:true});
    stageCard.addEventListener("pointerleave", ()=>{
      stageCard.style.transform = "";
    });
  }

  // 5. Toast + Golden Confetti + Copy CA
  const toast = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg){
    if(!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(()=>toast.classList.remove("show"), 2000);
  }
  function burst(x, y){
    if(reduced) return;
    const cols = ["#fff3c4","#e6c467","#d8b256","#ffffff","#f5da84"];
    for(let i=0;i<18;i++){
      const d = document.createElement("i");
      d.className = "conf";
      d.style.left = x + "px";
      d.style.top = y + "px";
      d.style.background = cols[i % cols.length];
      document.body.appendChild(d);
      const ang = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.4;
      const dist = 46 + Math.random() * 68;
      const dx = Math.cos(ang) * dist;
      const dy = Math.sin(ang) * dist - 22;
      d.animate([
        {transform:"translate(0,0) scale(1) rotate(0deg)", opacity:1},
        {transform:"translate("+dx+"px,"+dy+"px) scale(.4) rotate(240deg)", opacity:0}
      ], {duration:680, easing:"cubic-bezier(.16,1,.3,1)"}).onfinish = ()=>d.remove();
    }
  }
  function copyCA(ev){
    const val = (document.querySelector(".ca-text")?.textContent || CA).trim();
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(val).catch(()=>{});
    }
    showToast(val === "TBA" ? "CA is TBA — Watch @67coineth for launch!" : "Copied CA: " + val.slice(0,10) + "...");
    if(ev) burst(ev.clientX || window.innerWidth/2, ev.clientY || 120);
  }
  document.querySelectorAll("[data-copy-ca]").forEach(btn=>btn.addEventListener("click", copyCA));

  // 6. Signature Interaction: "SPOT A 67" LIVE RADAR GAME
  const spots = [
    {lbl:"Order #67", msg:"Order 67 at Five Guys. The universe said lunch is on us."},
    {lbl:"PR #67", msg:"The draft is open: pull request 67. Cooking."},
    {lbl:"Score 6-7", msg:"Bar scoreboard reads 6 and 7. The 67 agenda never ends."},
    {lbl:"Coffee 67", msg:"A whole SIX SEVEN coffee shop spotted in the wild."},
    {lbl:"Dice 6+7", msg:"Rolled a 6 and a 7. Certified 67 energy."},
    {lbl:"67 Beanie", msg:"It's cold out. The 67varsity beanie stays visible."},
    {lbl:"67 Cake", msg:"67 followers calls for a SIX SEVEN cake."},
    {lbl:"0067 Agent", msg:"Double-O Six Seven, licensed to meme."},
    {lbl:"67 Park", msg:"20267 is going to be a big year. #67park"},
    {lbl:"Palms Up", msg:"Hitting the 67 with both palms up. 🫴 🫴"},
    {lbl:"Top US", msg:"Trending on the charts — one coin you just can't fade."},
    {lbl:"20267", msg:"#67to67Billion — A Meme. A Word. A Coin."}
  ];
  const grid = document.getElementById("radarGrid");
  const scoreEl = document.getElementById("spotScore");
  const navCountEl = document.getElementById("navSpotCount");
  const streakEl = document.getElementById("spotStreak");
  const pctEl = document.getElementById("spotPct");
  const meterFill = document.getElementById("meterFill");
  const logEl = document.getElementById("spotLog");
  const rankEl = document.getElementById("spotRank");

  let score = 0, streak = 0, hotIdx = 0, baseGlobal = 6700;
  const tiles = [];
  if(grid){
    spots.forEach((s, i)=>{
      const b = document.createElement("button");
      b.type = "button";
      b.className = "radar-tile";
      b.innerHTML = '<span class="tile-num">67</span><span class="tile-lbl">' + s.lbl + '</span>';
      b.addEventListener("click", (ev)=>{
        if(i === hotIdx){
          score++;
          streak++;
          baseGlobal++;
          b.classList.remove("hot");
          b.classList.add("hit");
          setTimeout(()=>b.classList.remove("hit"), 280);
          if(scoreEl) scoreEl.textContent = String(score);
          if(streakEl) streakEl.textContent = streak + "x";
          if(navCountEl) navCountEl.textContent = baseGlobal.toLocaleString();
          const pct = Math.min(100, Math.round((score / 10) * 100));
          if(pctEl) pctEl.textContent = pct + "%";
          if(meterFill) meterFill.style.width = pct + "%";
          if(logEl) logEl.textContent = "SPOTTED [" + s.lbl + "]: " + s.msg;
          if(rankEl){
            if(score >= 10) rankEl.textContent = "CERTIFIED 67 LEGEND";
            else if(score >= 6) rankEl.textContent = "67 COMMUNITY SCOUT";
            else if(score >= 3) rankEl.textContent = "PALMS-UP SPOTTER";
          }
          burst(ev.clientX, ev.clientY);
          pickNext();
        } else {
          streak = 0;
          if(streakEl) streakEl.textContent = "0x";
          if(logEl) logEl.textContent = "Wait for the gold signal! Tap the glowing 67 tile.";
        }
      });
      grid.appendChild(b);
      tiles.push(b);
    });
    function pickNext(){
      tiles.forEach(t=>t.classList.remove("hot"));
      let nxt = Math.floor(Math.random() * tiles.length);
      if(nxt === hotIdx) nxt = (nxt + 1) % tiles.length;
      hotIdx = nxt;
      tiles[hotIdx].classList.add("hot");
    }
    pickNext();
    setInterval(()=>{
      if(document.hidden) return;
      pickNext();
    }, 2400);
  }

  // 7. 67VERSE Ecosystem Deck Tabs
  const deckData = [
    {
      title: "67 COMMUNITY",
      body: "Spot one, post one. From Order #67 receipts and street signs to bar scoreboards and K-pop palms-up clips, the global 67 Community turns every sighting into fuel for #67to67Billion.",
      pills: ["SPOT ONE, POST ONE", "GLOBAL MOSAIC", "PALMS UP 🫴 🫴"],
      char: "assets/char1.webp",
      bg: "assets/x-banner.webp"
    },
    {
      title: "67 VARSITY",
      body: "Matte black knit beanies, obsidian varsity jackets, and crisp white embroidered 67 numbers. It's cold out — the 67 stays visible everywhere the movement goes.",
      pills: ["67VARSITY GEAR", "BLACK & GOLD", "STREET CULTURE"],
      char: "assets/char2.webp",
      bg: "assets/meme-varsity.webp"
    },
    {
      title: "67 PARK & 67KID",
      body: "Built in the bear market, rolling out for 20267. 67park, 67kid, and the live 67map unite meme culture, collectibles, and on-chain energy under one banner.",
      pills: ["#67PARK", "67KID", "20267 ROLLOUT"],
      char: "assets/char3.webp",
      bg: "assets/bg-park.webp"
    },
    {
      title: "#67to67BILLION ON ETH",
      body: "A Meme. A Word. A Coin. Bringing the unstoppable 67 frequency to Ethereum & Uniswap with zero noise, pure community momentum, and transparent contract launch.",
      pills: ["ETHEREUM", "UNISWAP", "CA: " + CA],
      char: "assets/char1.webp",
      bg: "assets/x-mosaic.webp"
    }
  ];
  const dTitle = document.getElementById("deckTitle");
  const dBody = document.getElementById("deckBody");
  const dPills = document.getElementById("deckPills");
  const dChar = document.getElementById("deckChar");
  const dBg = document.getElementById("deckBg");
  document.querySelectorAll(".deck-tab").forEach((tab, idx)=>{
    tab.addEventListener("click", ()=>{
      document.querySelectorAll(".deck-tab").forEach(t=>t.setAttribute("aria-selected","false"));
      tab.setAttribute("aria-selected","true");
      const d = deckData[idx];
      if(!d) return;
      if(dTitle) dTitle.textContent = d.title;
      if(dBody) dBody.textContent = d.body;
      if(dPills) dPills.innerHTML = d.pills.map(p=>"<span>"+p+"</span>").join("");
      if(dChar){
        dChar.style.opacity = "0";
        setTimeout(()=>{ dChar.src = d.char; dChar.style.opacity = "1"; }, 140);
      }
      if(dBg) dBg.src = d.bg;
    });
  });

  // 8. Mosaic Lightbox
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCap = document.getElementById("lbCap");
  const lbClose = document.getElementById("lbClose");
  document.querySelectorAll(".m-card").forEach(card=>{
    card.addEventListener("click", ()=>{
      const img = card.querySelector("img");
      const cap = card.querySelector("p");
      if(lb && lbImg && img){
        lbImg.src = img.src;
        lbImg.alt = img.alt;
        if(lbCap) lbCap.textContent = cap ? cap.textContent : "";
        lb.classList.add("open");
      }
    });
  });
  if(lb && lbClose){
    lbClose.addEventListener("click", ()=>lb.classList.remove("open"));
    lb.addEventListener("click", (e)=>{ if(e.target === lb) lb.classList.remove("open"); });
  }
})();
