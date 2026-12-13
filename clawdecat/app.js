const aboutSection = document.getElementById('about');
function measureAboutSection() {
  aboutSection.style.setProperty('--about-half-height', aboutSection.offsetHeight / 2 + 'px');
}
measureAboutSection();
new ResizeObserver(measureAboutSection).observe(aboutSection);

const sectionLinks = document.querySelectorAll('nav a[href^="#"]');
function updateCurrentSection() {
  for (const link of sectionLinks) {
    if (link.hash === location.hash) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', updateCurrentSection);
updateCurrentSection();

const contractPill = document.querySelector('.contract-pill');
const contractAddress = contractPill.querySelector('.contract-value').textContent.trim();
if (contractAddress) {
  const label = contractPill.querySelector('.contract-label');
  contractPill.disabled = false;
  contractPill.setAttribute('aria-label', 'Copy full contract address');
  let resetMessage;
  contractPill.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(contractAddress);
      label.textContent = 'Copied!';
      clearTimeout(resetMessage);
      resetMessage = setTimeout(() => { label.textContent = 'CA'; }, 1600);
    } catch {
      window.prompt('Copy the full contract address', contractAddress);
    }
  });
}

const rooftop = document.querySelector('.rooftop');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
let heroVisible = false;
let nextBlink;
let blinkFrame;
let nextGroom;
let groomFrame;
let firstGroom = true;

const upperLeg = rooftop.querySelector('.upper-leg');
const lowerLeg = rooftop.querySelector('.lower-leg');
const palm = rooftop.querySelector('.palm');
const toeDetail = rooftop.querySelector('.toe-detail');
const tongue = rooftop.querySelector('.lick-tongue');
const muzzle = rooftop.querySelector('.groom-mouth');
const nod = rooftop.querySelector('.nod-amount');
const groomingLayer = rooftop.querySelector('.groom-layers');
const catSpace = rooftop.querySelector('.cat-space');
const layeredPose = catSpace ? makeGroomPose(rooftop) : null;

// Keep the gaze in the illustration's coordinates as the responsive hero resizes.
const gazePupils = rooftop.querySelectorAll('.gaze-pupil');
if (gazePupils.length && catSpace) {
  let pointer = null;
  let gazeFrame = 0;
  let x = 0, y = 0;
  let lastPaint = 0;

  function paintGaze(now) {
    gazeFrame = 0;
    let aimX = 0, aimY = 0;
    const matrix = pointer && catSpace.getScreenCTM();
    if (matrix) {
      const point = pointer.matrixTransform(matrix.inverse());
      const dx = point.x - 454, dy = point.y - 306;
      const distance = Math.hypot(dx, dy, 240);
      aimX = 27 * dx / distance;
      aimY = 6 * dy / distance;
    }
    const dt = lastPaint ? Math.min(now - lastPaint, 80) : 16;
    const easing = 1 - Math.exp(-dt / 55);
    x += (aimX - x) * easing;
    y += (aimY - y) * easing;
    const settling = Math.abs(aimX - x) + Math.abs(aimY - y) > .035;
    if (!settling) { x = aimX; y = aimY; }
    const pose = 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')';
    for (const pupil of gazePupils) pupil.setAttribute('transform', pose);
    rooftop.classList.toggle('tracking', Math.abs(x) + Math.abs(y) > .04);
    lastPaint = settling ? now : 0;
    if (settling) gazeFrame = requestAnimationFrame(paintGaze);
  }

  function queueGaze() {
    if (!gazeFrame) gazeFrame = requestAnimationFrame(paintGaze);
  }
  function releaseGaze() {
    if (!pointer) return;
    pointer = null;
    queueGaze();
  }
  document.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || !motion.matches || !heroVisible) {
      releaseGaze();
      return;
    }
    pointer = new DOMPoint(event.clientX, event.clientY);
    queueGaze();
  }, {passive:true});
  document.documentElement.addEventListener('pointerleave', releaseGaze);
  window.addEventListener('blur', releaseGaze);
  document.addEventListener('visibilitychange', releaseGaze);
  motion.addEventListener('change', releaseGaze);
  const realign = () => { if (pointer) queueGaze(); };
  window.addEventListener('resize', realign);
  window.addEventListener('scroll', realign, {passive:true});
}

function smooth(value) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

// Project the bent leg toward the viewer as the wrist crosses the planted leg.
// Only the long axis foreshortens. The toes stay together on a rigid paw.
function placeLegSegment(segment, x, y, tipX, tipY, length) {
  const dx = tipX - x;
  const dy = tipY - y;
  const angle = Math.atan2(-dx, dy) * 180 / Math.PI;
  const depthScale = Math.hypot(dx, dy) / length;
  segment.setAttribute('transform',
    `translate(${x} ${y}) rotate(${angle}) scale(1 ${depthScale})`);
}

function poseLeg(lift) {
  const cross = smooth(lift / .32);
  const tuck = smooth((lift - .32) / .68);
  const elbowX = 365 - 17 * lift;
  const elbowY = 263 - 11 * lift;
  const wristX = 381 + 14 * cross - 29 * tuck;
  const wristY = 319 - 118 * lift;
  const pawAngle = -5 - 101 * smooth(lift / .92);
  placeLegSegment(upperLeg, 352, 222, elbowX, elbowY, 43);
  placeLegSegment(lowerLeg, elbowX, elbowY, wristX, wristY, 61);
  const pawTransform = `translate(${wristX} ${wristY}) rotate(${pawAngle})`;
  palm.setAttribute('transform', pawTransform);
  toeDetail.setAttribute('transform', pawTransform);
}

const lidOpening = rooftop.querySelector('#lid-opening');
const restingLid = lidOpening?.getAttribute('d');
let lastClosure = 0;

function setLidClosure(amount) {
  if (!lidOpening || amount === lastClosure) return;
  lastClosure = amount;
  // Upper and lower ink meet along the same arc at full closure.
  const y = (open, shut) => +(open + (shut - open) * amount).toFixed(2);
  lidOpening.setAttribute('d', amount === 0 ? restingLid :
    `M0 40 C0 ${y(17,40)} 27 ${y(0,55)} 64 ${y(0,55)}` +
    ` C101 ${y(0,55)} 128 ${y(13,38)} 128 38` +
    ` C128 ${y(61,38)} 101 ${y(77,55)} 64 ${y(77,55)}` +
    ` C27 ${y(77,55)} 0 ${y(65,40)} 0 40Z`);
}

function endGroom() {
  cancelAnimationFrame(groomFrame);
  groomFrame = undefined;
  setLidClosure(0);
  rooftop.classList.remove('grooming', 'groom-contact', 'paw-up');
}

function groom() {
  if (!heroVisible || !motion.matches || document.hidden || groomFrame !== undefined) return;
  const start = performance.now();
  function draw(now) {
    const t = (now - start) / 1000;
    if (t >= 3.65) {
      endGroom();
      return;
    }
    const lift = smooth(t / .84) * (1 - smooth((t - 2.65) / 1.0));
    const stroke = (onset, duration) => {
      const phase = (t - onset) / duration;
      return phase > 0 && phase < 1 ? Math.sin(Math.PI * phase) ** 1.3 : 0;
    };
    const reach = stroke(1.46, .37) + stroke(1.98, .40);
    const lean = smooth((t - .83) / .62) * (1 - smooth((t - 2.41) / .63));
    const dip = lean * (.88 + .12 * reach);
    if (layeredPose) {
      layeredPose(lift, dip, reach);
    } else {
      poseLeg(lift);
      nod.setAttribute('scale', 50 * dip);
      muzzle.setAttribute('transform', 'translate(' + (3 * dip) + ' ' + (23 * dip) + ')');
      tongue.setAttribute('opacity', Math.min(1, reach * 4));
      tongue.setAttribute('transform', 'translate(374 159) scale(' + reach + ') translate(-374 -159)');
      groomingLayer.style.opacity = Math.min(1, t / .08, (3.65 - t) / .1);
    }
    if (lidOpening && blinkFrame === undefined) {
      setLidClosure(smooth((t - 1.18) / .14) * (1 - smooth((t - 2.51) / .17)));
    } else if (!lidOpening) {
      rooftop.classList.toggle('groom-contact', t > 1.31 && t < 2.55);
    }
    rooftop.classList.add('grooming');
    groomFrame = requestAnimationFrame(draw);
  }
  groomFrame = requestAnimationFrame(draw);
}

function scheduleGroom() {
  clearTimeout(nextGroom);
  nextGroom = setTimeout(() => {
    groom();
    firstGroom = false;
    scheduleGroom();
  }, firstGroom ? 2800 : 17000 + Math.random() * 6000);
}

function blink() {
  if (!motion.matches || !heroVisible || document.hidden || groomFrame !== undefined || blinkFrame !== undefined) return;
  if (!lidOpening) {
    rooftop.classList.add('blinking');
    return;
  }
  const start = performance.now();
  function draw(now) {
    const elapsed = now - start;
    setLidClosure(smooth(elapsed / 95) * (1 - smooth((elapsed - 130) / 135)));
    blinkFrame = elapsed < 265 ? requestAnimationFrame(draw) : undefined;
  }
  blinkFrame = requestAnimationFrame(draw);
}

function scheduleBlink() {
  nextBlink = setTimeout(() => {
    blink();
    scheduleBlink();
  }, 3500 + Math.random() * 3500);
}

function syncScene() {
  clearTimeout(nextBlink);
  clearTimeout(nextGroom);
  const active = motion.matches && heroVisible && !document.hidden;
  rooftop.classList.toggle('in-view', active);
  if (active) rooftop.unpauseAnimations();
  else rooftop.pauseAnimations();
  if (!active) {
    cancelAnimationFrame(blinkFrame);
    blinkFrame = undefined;
    rooftop.classList.remove('blinking');
    endGroom();
    return;
  }
  scheduleBlink();
  scheduleGroom();
}

rooftop.addEventListener('animationend', event => {
  if (event.animationName === 'lash-line') rooftop.classList.remove('blinking');
});
function playGroom() {
  if (!heroVisible || !motion.matches || document.hidden) return;
  blink();
  groom();
  firstGroom = false;
  scheduleGroom();
}
const catControl = rooftop.querySelector('.cat-control') || rooftop;
catControl.addEventListener('click', playGroom);
catControl.addEventListener('keydown', event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  if (!event.repeat) playGroom();
});
motion.addEventListener('change', syncScene);
document.addEventListener('visibilitychange', syncScene);

if ('IntersectionObserver' in window) {
  const sceneObserver = new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    syncScene();
  });
  sceneObserver.observe(rooftop);
  const sunsetObserver = new IntersectionObserver(([entry]) => {
    entry.target.classList.toggle('in-view', entry.isIntersecting);
  });
  sunsetObserver.observe(document.getElementById('community'));

  const arrivals = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('arriving');
      arrivals.unobserve(entry.target);
    }
  }, { threshold: .15 });
  document.querySelectorAll('.portraits, .pfp-intro, footer .join').forEach(el => arrivals.observe(el));
} else {
  document.getElementById('community').classList.add('in-view');
  heroVisible = true;
  syncScene();
}

for (const card of document.querySelectorAll('.feature')) {
  card.addEventListener('pointermove', event => {
    if (!motion.matches || !finePointer.matches || event.pointerType === 'touch') return;
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    card.style.setProperty('--yaw', (x * 4).toFixed(2) + 'deg');
    card.style.setProperty('--pitch', (-y * 3).toFixed(2) + 'deg');
  });
  card.addEventListener('pointerleave', () => {
    card.style.removeProperty('--yaw');
    card.style.removeProperty('--pitch');
  });
}
