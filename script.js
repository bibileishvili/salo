/* ════════════════════════════════════════════
   CANVAS — stars, nebula, shooting stars
   ════════════════════════════════════════════ */
const canvas = document.getElementById('bg-canvas');
const ctx    = canvas.getContext('2d');
let W, H, stars = [], shooters = [];
let brightnessMul = 1;
let zoomScale     = 1;

function resize() {
  W = canvas.width  = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

function buildStars(count) {
  stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.4 + 0.2,
      base: Math.random(),
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.8 + 0.2,
      color: ['#ffffff','#e0d0ff','#ffd6f0','#c0e0ff'][Math.floor(Math.random()*4)]
    });
  }
}
buildStars(320);

function spawnShooter() {
  const edge = Math.random();
  let sx, sy;
  if (edge < 0.5) { sx = Math.random() * W; sy = -10; }
  else            { sx = -10; sy = Math.random() * H * 0.6; }
  const angle = Math.PI / 4 + (Math.random() - 0.5) * 0.5;
  const speed = 6 + Math.random() * 8;
  shooters.push({ x: sx, y: sy, vx: Math.cos(angle)*speed, vy: Math.sin(angle)*speed, life: 1, tail: [] });
}
setInterval(() => { if (Math.random() < 0.4) spawnShooter(); }, 3000);

let burstParticles = [];
let lastT = 0;

function draw(t) {
  requestAnimationFrame(draw);
  const dt = Math.min((t - lastT) / 16, 3);
  lastT = t;
  ctx.clearRect(0, 0, W, H);

  ctx.save();
  if (zoomScale !== 1) {
    ctx.translate(W/2, H/2);
    ctx.scale(zoomScale, zoomScale);
    ctx.translate(-W/2, -H/2);
  }

  drawNebula(t);

  for (const s of stars) {
    s.phase += s.speed * 0.02 * dt;
    const flicker = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(s.phase));
    const alpha   = Math.min(1, (s.base * 0.6 + flicker * 0.4) * brightnessMul);
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle   = s.color;
    ctx.globalAlpha = alpha;
    ctx.fill();
    if (s.r > 1.1) {
      const g = ctx.createRadialGradient(s.x,s.y,0,s.x,s.y,s.r*4);
      g.addColorStop(0, 'rgba(255,255,255,0.3)');
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  for (let i = shooters.length-1; i >= 0; i--) {
    const s = shooters[i];
    s.tail.push({x:s.x, y:s.y});
    if (s.tail.length > 18) s.tail.shift();
    s.x += s.vx * dt; s.y += s.vy * dt;
    s.life -= 0.012 * dt;
    if (s.x > W+20 || s.y > H+20 || s.life <= 0) { shooters.splice(i,1); continue; }
    for (let j = 0; j < s.tail.length; j++) {
      ctx.beginPath();
      ctx.arc(s.tail[j].x, s.tail[j].y, 1.2, 0, Math.PI*2);
      ctx.fillStyle = `rgba(255,230,255,${(j/s.tail.length)*s.life*0.9})`;
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(s.x, s.y, 2, 0, Math.PI*2);
    ctx.fillStyle = `rgba(255,255,255,${s.life})`;
    ctx.fill();
  }

  for (let i = burstParticles.length-1; i >= 0; i--) {
    const p = burstParticles[i];
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vy += 0.06 * dt;
    p.life -= 0.012 * dt;
    if (p.life <= 0) { burstParticles.splice(i,1); continue; }
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI*2);
    ctx.fillStyle   = p.color;
    ctx.globalAlpha = p.life * p.life;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawNebula(t) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 0.0004);
  const bm    = brightnessMul;
  const blobs = [
    { x: W*0.2,  y: H*0.25, rx: W*0.45, ry: H*0.35, c0: 'rgba(120,50,200,0.13)' },
    { x: W*0.75, y: H*0.65, rx: W*0.40, ry: H*0.32, c0: 'rgba(80,30,160,0.10)'  },
    { x: W*0.5,  y: H*0.5,  rx: W*0.55, ry: H*0.55, c0: `rgba(100,40,180,${0.06*bm})` },
    { x: W*0.8,  y: H*0.2,  rx: W*0.30, ry: H*0.28, c0: 'rgba(200,80,160,0.07)' },
    { x: W*0.15, y: H*0.75, rx: W*0.35, ry: H*0.30, c0: 'rgba(60,100,200,0.08)' },
  ];
  for (const b of blobs) {
    const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, Math.max(b.rx, b.ry));
    const intensity = bm * (0.9 + 0.1 * pulse);
    g.addColorStop(0, b.c0.replace(/[\d.]+\)$/, m => (parseFloat(m)*intensity*1.5).toFixed(3)+')'));
    g.addColorStop(1, 'transparent');
    ctx.beginPath();
    ctx.save();
    ctx.scale(b.rx / Math.max(b.rx,b.ry), b.ry / Math.max(b.rx,b.ry));
    ctx.arc(b.x * Math.max(b.rx,b.ry)/b.rx, b.y * Math.max(b.rx,b.ry)/b.ry, Math.max(b.rx,b.ry), 0, Math.PI*2);
    ctx.restore();
    ctx.fillStyle = g;
    ctx.fill();
  }
}

requestAnimationFrame(draw);

/* ════════════════════════════════════════════
   CURSOR SPARKLES
   ════════════════════════════════════════════ */
const cursorEl = document.getElementById('cursor');
let mx = -100, my = -100, lastSparkle = 0;

window.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  cursorEl.style.left = mx + 'px';
  cursorEl.style.top  = my + 'px';
  const now = Date.now();
  if (now - lastSparkle > 60) { lastSparkle = now; spawnSparkle(mx, my); }
});

function spawnSparkle(x, y) {
  const el  = document.createElement('div');
  el.className = 'sparkle';
  const size = 3 + Math.random() * 5;
  const hue  = [280,320,200,340][Math.floor(Math.random()*4)];
  el.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;background:hsl(${hue},100%,80%);animation-duration:${0.5+Math.random()*0.5}s`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 900);
}

window.addEventListener('touchmove', e => {
  const t = e.touches[0];
  mx = t.clientX; my = t.clientY;
  spawnSparkle(mx, my);
}, { passive: true });

/* ════════════════════════════════════════════
   STORY LINES
   ════════════════════════════════════════════

   👇 TO ADD YOUR PICTURES:
   Replace the img value with your image filename.
   Put your images in the same folder as index.html.

   Example:
     img: 'screenshot.png'
     img: 'cat.jpg'
     img: 'bunny.jpeg'

   Leave img as '' to show no image for that line.
   ════════════════════════════════════════════ */
const lines = [
  {
    text: '„გამარჯობა სალომე…"',
    dur:  2800,
    img:  'Screenshot_16.png'          // ← PUT YOUR 1ST IMAGE HERE  e.g. 'screenshot.png'
  },
  {
    text: '„ვიცი რომ ბევრს გაბრაზებ…"',
    dur:  2800,
    img:  'Screenshot_15.png'          // ← PUT YOUR 1ST IMAGE HERE  e.g. 'screenshot.png'
  },
  {
    text: '„შეგიძლია მცემო! მაგრამ…"',
    dur:  2800,
    img:  'Screenshot_13.png'          // ← PUT YOUR 1ST IMAGE HERE  e.g. 'screenshot.png'
  },
  {
    text: '„დიდი ხანია რაღაც მინდა გითხრა…"',
    dur:  3000,
    img:  'Screenshot_12.png'          // ← PUT YOUR 2ND IMAGE HERE
  },
  {
    text: '„შენთან საუბარი ყოველთვის ღიმილს მიტოვებს სახეზე…"',
    dur:  3000,
    img:  'Screenshot_17.png'          // ← PUT YOUR 3RD IMAGE HERE
  },
  {
    text: '„და გულწრფელად…"',
    dur:  2600,
    img:  'Screenshot_19.png'          // ← PUT YOUR 4TH IMAGE HERE
  },
  {
    text: '„შენ ჩემთვის ძალიან განსაკუთრებული ადამიანი გახდი…"',
    dur:  3000,
    img:  'Screenshot_23.png'          // ← PUT YOUR 5TH IMAGE HERE
  },
  {
    text: '„ამიტომაც ვფიქრობდი…"',
    dur:  1500,
    img:  'Screenshot_1222.png'          // ← PUT YOUR 6TH IMAGE HERE
  },
  {
    text: '„და გადავწყვიტე…"',
    dur:  1500,
    img:  'Screenshot_121112.png'          // ← PUT YOUR 7TH IMAGE HERE
  },
  {
    text: '„მოიცა ჯერ გამიღიმე…"',
    dur:  1500,
    img:  'Screenshot_21.png'          // ← PUT YOUR 8TH IMAGE HERE
  },
   {
    text: '„გამიღიმე?…"',
    dur:  1500,
    img:  'Screenshot_33.png'          // ← PUT YOUR 8TH IMAGE HERE
  },
   {
    text: '„გიხდებაააა…"',
    dur:  1500,
    img:  'Screenshot_122.png'          // ← PUT YOUR 8TH IMAGE HERE
  },
];

const mainText     = document.getElementById('main-text');
const lineImg      = document.getElementById('line-img');
const lineTxt      = document.getElementById('line-txt');
const questionWrap = document.getElementById('question-wrap');
const FADE_IN      = 1800;
const FADE_OUT     = 1600;

async function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function showLine(text, dur, img) {
  // Set image
  if (img) {
    lineImg.src   = img;
    lineImg.style.display = 'block';
  } else {
    lineImg.src   = '';
    lineImg.style.display = 'none';
  }
  lineTxt.textContent = text;

  mainText.classList.remove('hiding');
  await sleep(50);
  mainText.classList.add('visible');
  await sleep(FADE_IN + dur);
  mainText.classList.remove('visible');
  mainText.classList.add('hiding');
  await sleep(FADE_OUT);
}

async function runStory() {
  await sleep(1400);
  for (const line of lines) {
    await showLine(line.text, line.dur, line.img);
    await sleep(400);
  }
  mainText.style.display = 'none';
  await sleep(600);
  questionWrap.classList.add('visible');
  positionNoButton();
}

runStory();

/* ════════════════════════════════════════════
   NO BUTTON — shy escape
   ════════════════════════════════════════════ */
const btnNo   = document.getElementById('btn-no');
const btnYes  = document.getElementById('btn-yes');
const hintMsg = document.getElementById('hint-msg');
let noAttempts = 0;
let noSize     = 1;

function positionNoButton() {
  btnNo.style.left      = (W/2 + 140) + 'px';
  btnNo.style.top       = (H/2 + 20)  + 'px';
  btnNo.style.transform = 'translate(-50%,-50%)';
}

function randomEscape() {
  const margin = 80;
  let nx, ny;
  do {
    nx = margin + Math.random() * (W - margin*2 - btnNo.offsetWidth);
    ny = margin + Math.random() * (H - margin*2 - btnNo.offsetHeight);
  } while (Math.abs(nx - mx) < 180 && Math.abs(ny - my) < 180);
  btnNo.style.transition = 'left 0.25s cubic-bezier(0.22,1,0.36,1), top 0.25s cubic-bezier(0.22,1,0.36,1), font-size 0.5s, opacity 0.5s';
  btnNo.style.left = nx + 'px';
  btnNo.style.top  = ny + 'px';
}

const hints = [
  '„დარწმუნებული ხარ? 🥺"',
  '„ეს ღილაკი ცოტათი მორცხვია…"',
  '„არა პასუხი არ მიიღება 😄"',
  '„სცადე სხვა ღილაკი ❤️"',
  '„ჰმმ 🌸"',
];
let hintTimer;
function showHint(idx) {
  clearTimeout(hintTimer);
  hintMsg.textContent = hints[idx % hints.length];
  hintMsg.classList.add('show');
  hintTimer = setTimeout(() => hintMsg.classList.remove('show'), 2200);
}

btnNo.addEventListener('mouseenter', () => {
  randomEscape(); noAttempts++;
  showHint(noAttempts - 1);
  if (noAttempts >= 5) shrinkNo();
  if (noAttempts >= 8) transformNoToYes();
});
btnNo.addEventListener('touchstart', e => {
  e.preventDefault();
  randomEscape(); noAttempts++;
  showHint(noAttempts - 1);
  if (noAttempts >= 5) shrinkNo();
  if (noAttempts >= 8) transformNoToYes();
}, { passive: false });

function shrinkNo() {
  noSize = Math.max(0.45, noSize - 0.12);
  btnNo.style.transform = `translate(-50%,-50%) scale(${noSize})`;
  btnNo.style.opacity   = String(0.3 + noSize * 0.5);
}
function transformNoToYes() {
  btnNo.textContent      = '💖 დიახ…';
  btnNo.style.background = 'linear-gradient(135deg, rgba(255,110,180,0.5), rgba(176,111,255,0.5))';
  btnNo.style.color      = '#fff';
  setTimeout(() => {
    btnNo.style.opacity = '0';
    setTimeout(() => btnNo.style.display = 'none', 800);
  }, 1200);
}

/* ════════════════════════════════════════════
   YES — CLIMAX
   ════════════════════════════════════════════ */
const yesOverlay = document.getElementById('yes-overlay');
const finalText  = document.getElementById('final-text');
const dateCard   = document.getElementById('date-card');

btnYes.addEventListener('click', triggerYes);
btnYes.addEventListener('touchend', e => { e.preventDefault(); triggerYes(); });

async function triggerYes() {
  if (btnYes.dataset.used) return;
  btnYes.dataset.used = '1';

  questionWrap.style.transition   = 'opacity 0.8s';
  questionWrap.style.opacity      = '0';
  questionWrap.style.pointerEvents = 'none';
  hintMsg.classList.remove('show');

  brightnessMul = 2.2;
  animateZoom();

  await sleep(400);
  spawnGiantStar();

  await sleep(300);
  for (let i = 0; i < 22; i++) spawnHeart();
  spawnConfetti(120);

  await sleep(1200);
  yesOverlay.classList.add('visible');

  const msgs = [
    '❤️ მადლობა…',
    'ეს ძალიან ბევრს ნიშნავს ჩემთვის.',
    ' ✨', 
  ];
  finalText.innerHTML = msgs.map(m => `<div>${m}</div>`).join('');
  await sleep(200);
  finalText.classList.add('visible');
  await sleep(1400);
  dateCard.classList.add('visible');
  setInterval(() => spawnHeart(), 1800);
}

function animateZoom() {
  let start = null;
  function step(t) {
    if (!start) start = t;
    const p = Math.min((t - start) / 2000, 1);
    zoomScale = 1 + p * 0.06;
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function spawnGiantStar() {
  const star = document.createElement('div');
  star.style.cssText = `
    position:fixed;left:50%;top:50%;
    width:20px;height:20px;border-radius:50%;
    background:radial-gradient(circle,#fff 0%,#ffccff 40%,transparent 100%);
    box-shadow:0 0 40px 20px rgba(255,200,255,0.8),0 0 80px 40px rgba(200,100,255,0.5);
    transform:translate(-50%,-50%) scale(1);
    pointer-events:none;z-index:300;
    transition:transform 1.2s cubic-bezier(0.22,1,0.36,1),box-shadow 1.2s ease,opacity 0.6s ease 1.2s;
  `;
  document.body.appendChild(star);
  requestAnimationFrame(() => {
    star.style.transform = 'translate(-50%,-50%) scale(18)';
    star.style.boxShadow = '0 0 120px 80px rgba(255,200,255,0.6),0 0 200px 100px rgba(200,100,255,0.3)';
  });
  setTimeout(() => {
    star.style.transition = 'transform 1.8s cubic-bezier(0.4,0,1,1), opacity 1.8s ease';
    star.style.transform  = `translate(-50%, ${H}px) scale(3)`;
    star.style.opacity    = '0';
    const cx = W/2, cy = H/2;
    for (let i = 0; i < 80; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 6;
      burstParticles.push({
        x: cx, y: cy,
        vx: Math.cos(angle)*speed,
        vy: Math.sin(angle)*speed - 1,
        r: 2 + Math.random() * 3,
        life: 1,
        color: ['#ffccff','#e0aaff','#ffaacc','#ffffff','#c0d0ff'][Math.floor(Math.random()*5)]
      });
    }
  }, 1300);
  setTimeout(() => star.remove(), 3500);
}

function spawnHeart() {
  const el  = document.createElement('div');
  el.className = 'heart-float';
  const x   = 10 + Math.random() * 80;
  const rot = -20 + Math.random() * 40;
  const dur = 3 + Math.random() * 3;
  el.textContent = ['❤️','💕','💖','🌸','✨','💗'][Math.floor(Math.random()*6)];
  el.style.cssText = `left:${x}vw;bottom:5vh;--rot:${rot}deg;animation-duration:${dur}s`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), dur*1000+100);
}

function spawnConfetti(count) {
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const el    = document.createElement('div');
      el.className = 'particle';
      const size  = 4 + Math.random() * 7;
      const x     = 10 + Math.random() * 80;
      const tx    = (-50 + Math.random()*100) + 'px';
      const ty    = (80 + Math.random()*120) + 'vh';
      const dur   = 1.5 + Math.random() * 2;
      const color = ['#ff6eb4','#b06fff','#6ec6ff','#fff','#ffd6f0'][Math.floor(Math.random()*5)];
      el.style.cssText = `left:${x}vw;top:-2vh;width:${size}px;height:${size}px;background:${color};--tx:${tx};--ty:${ty};animation-duration:${dur}s;border-radius:${Math.random()>0.5?'50%':'2px'};`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), dur*1000+100);
    }, i * 25);
  }
}
