// === CUSTOM CURSOR ===
const dot = document.getElementById('cursorDot');
const ring = document.getElementById('cursorRing');
let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX; mouseY = e.clientY;
  dot.style.left = mouseX + 'px'; dot.style.top = mouseY + 'px';
});
function animateRing() {
  ringX += (mouseX - ringX) * 0.12;
  ringY += (mouseY - ringY) * 0.12;
  ring.style.left = ringX + 'px'; ring.style.top = ringY + 'px';
  requestAnimationFrame(animateRing);
}
animateRing();

// === NEBULA CANVAS (slow, blended cloud blobs) ===
const nebula = document.getElementById('nebulaCanvas');
const nctx = nebula.getContext('2d');
let nW, nH;
function resizeNebula() { nebula.width = nW = window.innerWidth; nebula.height = nH = window.innerHeight; drawNebula(); }

const nebulaBlobs = [
  { x: .15, y: .2, r: .32, color: 'rgba(88,28,220,0.045)' },
  { x: .75, y: .35, r: .28, color: 'rgba(29,78,180,0.04)' },
  { x: .5,  y: .7, r: .25, color: 'rgba(168,30,100,0.035)' },
  { x: .85, y: .8, r: .22, color: 'rgba(88,28,220,0.03)' },
  { x: .1,  y: .65, r: .2, color: 'rgba(29,78,180,0.03)' },
];

function drawNebula() {
  nctx.clearRect(0, 0, nW, nH);
  nebulaBlobs.forEach(b => {
    const g = nctx.createRadialGradient(b.x*nW, b.y*nH, 0, b.x*nW, b.y*nH, b.r * Math.min(nW,nH));
    g.addColorStop(0, b.color);
    g.addColorStop(1, 'transparent');
    nctx.beginPath();
    nctx.arc(b.x*nW, b.y*nH, b.r * Math.min(nW,nH), 0, Math.PI*2);
    nctx.fillStyle = g;
    nctx.fill();
  });
}
resizeNebula();

// Animate nebula blobs slowly
let nt = 0;
function animateNebula() {
  nt += 0.0005;
  nebulaBlobs.forEach((b, i) => {
    b.x += Math.sin(nt * 0.8 + i * 1.3) * 0.0002;
    b.y += Math.cos(nt * 0.6 + i * 0.9) * 0.0002;
  });
  drawNebula();
  requestAnimationFrame(animateNebula);
}
animateNebula();

// === STAR CANVAS (2-layer: dim bg + bright fg) ===
const starCanvas = document.getElementById('starCanvas');
const sctx = starCanvas.getContext('2d');
let stars = [];

function resizeStars() { starCanvas.width = window.innerWidth; starCanvas.height = window.innerHeight; }
resizeStars();

function createStars() {
  stars = [];
  const count = Math.floor((starCanvas.width * starCanvas.height) / 5000);
  for (let i = 0; i < count; i++) {
    const bright = Math.random() < 0.15;
    stars.push({
      x: Math.random() * starCanvas.width,
      y: Math.random() * starCanvas.height,
      r: bright ? (Math.random() * 1.4 + 0.6) : (Math.random() * 0.7 + 0.1),
      o: Math.random(),
      speed: Math.random() * 0.3 + 0.05,
      dir: Math.random() > 0.5 ? 1 : -1,
      bright,
      hue: Math.random() < 0.3 ? (Math.random() < 0.5 ? '200,180,255' : '180,220,255') : '200,190,255',
    });
  }
}
createStars();

function drawStars() {
  sctx.clearRect(0, 0, starCanvas.width, starCanvas.height);
  stars.forEach(s => {
    s.o += s.speed * 0.008 * s.dir;
    if (s.o >= 1 || s.o <= 0.05) s.dir *= -1;
    sctx.beginPath();
    sctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    sctx.fillStyle = `rgba(${s.hue}, ${s.o})`;
    sctx.fill();
    // Cross sparkle on bright stars
    if (s.bright && s.o > 0.7) {
      sctx.strokeStyle = `rgba(${s.hue}, ${(s.o - 0.7) * 0.4})`;
      sctx.lineWidth = 0.4;
      sctx.beginPath(); sctx.moveTo(s.x - s.r*3, s.y); sctx.lineTo(s.x + s.r*3, s.y); sctx.stroke();
      sctx.beginPath(); sctx.moveTo(s.x, s.y - s.r*3); sctx.lineTo(s.x, s.y + s.r*3); sctx.stroke();
    }
  });
  requestAnimationFrame(drawStars);
}
drawStars();

// === SHOOTING STARS ===
const ssCanvas = document.getElementById('shootingStarCanvas');
const ssctx = ssCanvas.getContext('2d');
let shooters = [];

function resizeSS() { ssCanvas.width = window.innerWidth; ssCanvas.height = window.innerHeight; }
resizeSS();

function spawnShooter() {
  if (Math.random() < 0.4) {
    shooters.push({
      x: Math.random() * ssCanvas.width * 0.6,
      y: Math.random() * ssCanvas.height * 0.4,
      len: Math.random() * 120 + 60,
      speed: Math.random() * 8 + 5,
      angle: Math.PI / 5 + Math.random() * 0.3,
      alpha: 1,
      tail: []
    });
  }
}

function drawShooters() {
  ssctx.clearRect(0, 0, ssCanvas.width, ssCanvas.height);
  shooters = shooters.filter(s => s.alpha > 0.01);
  shooters.forEach(s => {
    s.x += Math.cos(s.angle) * s.speed;
    s.y += Math.sin(s.angle) * s.speed;
    s.alpha -= 0.018;
    const tx = s.x - Math.cos(s.angle) * s.len;
    const ty = s.y - Math.sin(s.angle) * s.len;
    const g = ssctx.createLinearGradient(tx, ty, s.x, s.y);
    g.addColorStop(0, 'transparent');
    g.addColorStop(0.7, `rgba(200,180,255,${s.alpha * 0.5})`);
    g.addColorStop(1, `rgba(255,255,255,${s.alpha})`);
    ssctx.beginPath();
    ssctx.moveTo(tx, ty);
    ssctx.lineTo(s.x, s.y);
    ssctx.strokeStyle = g;
    ssctx.lineWidth = 1.5;
    ssctx.stroke();
    // Head glow
    ssctx.beginPath();
    ssctx.arc(s.x, s.y, 2, 0, Math.PI * 2);
    ssctx.fillStyle = `rgba(255,255,255,${s.alpha})`;
    ssctx.fill();
  });
  requestAnimationFrame(drawShooters);
}
drawShooters();
setInterval(spawnShooter, 2800);
// Random spawn timing
setTimeout(() => setInterval(spawnShooter, 4500), 1400);

// === CONSTELLATION in hero visual ===
const cc = document.getElementById('constellationCanvas');
if (cc) {
  const cctx = cc.getContext('2d');
  const W = 400, H = 400;
  const pts = [
    {x:200,y:80},{x:290,y:140},{x:260,y:230},{x:200,y:200},
    {x:140,y:230},{x:110,y:140},{x:320,y:80},{x:80,y:80},
    {x:330,y:300},{x:70,y:300},{x:200,y:340}
  ];
  const edges = [[0,1],[0,5],[1,2],[2,3],[3,4],[4,5],[0,6],[0,7],[2,8],[4,9],[3,10]];

  let ctime = 0;
  function drawConstellation() {
    cctx.clearRect(0, 0, W, H);
    ctime += 0.008;
    edges.forEach(([a,b], i) => {
      const prog = ((ctime * 0.5 + i * 0.3) % 1);
      cctx.beginPath();
      cctx.moveTo(pts[a].x, pts[a].y);
      cctx.lineTo(pts[b].x, pts[b].y);
      cctx.strokeStyle = `rgba(167,139,250,${0.08 + 0.06 * Math.sin(ctime + i)})`;
      cctx.lineWidth = 0.8;
      cctx.stroke();

      // Animated pulse dot along edge
      const px = pts[a].x + (pts[b].x - pts[a].x) * prog;
      const py = pts[a].y + (pts[b].y - pts[a].y) * prog;
      cctx.beginPath();
      cctx.arc(px, py, 1.5, 0, Math.PI * 2);
      cctx.fillStyle = `rgba(167,139,250,${0.5 * Math.sin(prog * Math.PI)})`;
      cctx.fill();
    });
    pts.forEach((p, i) => {
      const pulse = 0.4 + 0.3 * Math.sin(ctime * 1.5 + i * 0.7);
      cctx.beginPath();
      cctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
      cctx.fillStyle = `rgba(167,139,250,${pulse})`;
      cctx.fill();
      // Outer ring
      cctx.beginPath();
      cctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
      cctx.strokeStyle = `rgba(167,139,250,${pulse * 0.3})`;
      cctx.lineWidth = 0.8;
      cctx.stroke();
    });
    requestAnimationFrame(drawConstellation);
  }
  drawConstellation();
}

// === HUD CLOCK ===
function updateHUD() {
  const now = new Date();
  const t = [now.getHours(), now.getMinutes(), now.getSeconds()]
    .map(n => String(n).padStart(2, '0')).join(':');
  const hudTime = document.getElementById('hudTime');
  if (hudTime) hudTime.textContent = t;
}
setInterval(updateHUD, 1000);
updateHUD();

// === HUD SCROLL ALTITUDE ===
window.addEventListener('scroll', () => {
  const pct = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight);
  const alt = (pct * 420).toFixed(1);
  const el = document.getElementById('hudScroll');
  if (el) el.textContent = `ALT ${alt} km`;
});

// === NAV SCROLL ===
const nav = document.getElementById('mainNav');
window.addEventListener('scroll', () => { nav.classList.toggle('scrolled', window.scrollY > 60); });

// === HAMBURGER ===
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
hamburger.addEventListener('click', () => navLinks.classList.toggle('open'));
navLinks.querySelectorAll('a').forEach(l => l.addEventListener('click', () => navLinks.classList.remove('open')));

// === ACTIVE NAV ===
const sections = document.querySelectorAll('section[id]');
const navItems = document.querySelectorAll('.nav-links a');
function highlightNav() {
  const scrollY = window.scrollY + 120;
  sections.forEach(s => {
    if (scrollY >= s.offsetTop && scrollY < s.offsetTop + s.offsetHeight) {
      navItems.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + s.id));
    }
  });
}
window.addEventListener('scroll', highlightNav);

// === SMOOTH SCROLL ===
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', function(e) {
    e.preventDefault();
    const t = document.querySelector(this.getAttribute('href'));
    if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// === SCROLL REVEAL ===
const revealEls = document.querySelectorAll(
  '.section-label,.section-heading,.about-text,.stat-card,.edu-item,.edu-card,.skill-block,.project-card,.cert-card,.contact-card,.contact-sub,.about-right,.signal-row,.space-divider'
);
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const delay = entry.target.dataset.delay || 0;
      setTimeout(() => entry.target.classList.add('visible'), +delay);
      revealObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

revealEls.forEach((el, i) => {
  el.classList.add('reveal');
  if (!el.dataset.delay) el.dataset.delay = (i % 5) * 65;
  revealObs.observe(el);
});

// === EDU SCORE BARS — activate on visible ===
const eduCards = document.querySelectorAll('.edu-node');
const eduObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.3 });
eduCards.forEach(c => eduObs.observe(c));

// === PARALLAX GLOWS ===
document.addEventListener('mousemove', (e) => {
  document.querySelectorAll('.hero-bg-glow').forEach((g, i) => {
    const f = (i + 1) * 0.35;
    const mx = (e.clientX / window.innerWidth - .5) * 28 * f;
    const my = (e.clientY / window.innerHeight - .5) * 28 * f;
    g.style.transform = `translate(${mx}px, ${my}px)`;
  });
});

// === MAGNETIC BUTTONS ===
document.querySelectorAll('.btn-primary, .btn-ghost').forEach(btn => {
  btn.addEventListener('mousemove', (e) => {
    const r = btn.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width/2) * 0.2;
    const y = (e.clientY - r.top - r.height/2) * 0.3;
    btn.style.transform = `translate(${x}px, ${y}px) translateY(-3px)`;
  });
  btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
});

// === 3D TILT CARDS ===
document.querySelectorAll('.project-card, .cert-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5;
    const y = (e.clientY - r.top) / r.height - .5;
    card.style.transform = `perspective(700px) rotateY(${x*7}deg) rotateX(${-y*7}deg) translateY(-6px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transition = 'all .5s ease';
    card.style.transform = '';
    setTimeout(() => card.style.transition = '', 500);
  });
  card.addEventListener('mouseenter', () => { card.style.transition = 'border-color .4s, box-shadow .4s'; });
});

// === TYPING EFFECT ===
const tagline = document.querySelector('.hero-tagline');
if (tagline) {
  const text = tagline.textContent;
  tagline.textContent = '';
  let i = 0;
  setTimeout(() => {
    const iv = setInterval(() => {
      tagline.textContent += text[i++];
      if (i >= text.length) clearInterval(iv);
    }, 38);
  }, 850);
}

// === SCROLL PROGRESS BAR ===
const pb = document.createElement('div');
pb.style.cssText = 'position:fixed;top:0;left:0;height:2px;z-index:9999;background:linear-gradient(90deg,#a78bfa,#f472b6);transition:width .1s;width:0%;pointer-events:none;';
document.body.appendChild(pb);
window.addEventListener('scroll', () => {
  pb.style.width = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight) * 100) + '%';
});

// === PILL RIPPLE ===
document.querySelectorAll('.pill').forEach(pill => {
  pill.addEventListener('click', (e) => {
    const ripple = document.createElement('span');
    const r = pill.getBoundingClientRect();
    const sz = Math.max(r.width, r.height);
    ripple.style.cssText = `position:absolute;border-radius:50%;width:${sz}px;height:${sz}px;left:${e.clientX-r.left-sz/2}px;top:${e.clientY-r.top-sz/2}px;background:rgba(167,139,250,.25);transform:scale(0);animation:rippleA .5s ease-out forwards;pointer-events:none;`;
    pill.style.position = 'relative'; pill.style.overflow = 'hidden';
    pill.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
});
const rs = document.createElement('style');
rs.textContent = '@keyframes rippleA{to{transform:scale(2.2);opacity:0}}';
document.head.appendChild(rs);

// === RESIZE ===
window.addEventListener('resize', () => {
  resizeNebula(); resizeStars(); resizeSS();
  createStars();
});
