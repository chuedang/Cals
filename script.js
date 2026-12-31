const $ = id => document.getElementById(id);
const show = id => { document.querySelectorAll('section').forEach(s => s.classList.toggle('on', s.id === id)); scrollTo(0, 0); };

// สติกเกอร์ลอย
[5,7,18,20,23,25,26,49,56,61,44,53].forEach((n, i) => {
  const e = new Image(); e.src = `assets/s${n}.png`; e.alt = '';
  e.style.left = (i * 8.3 + 2) + '%';
  e.style.animationDuration = 10 + Math.random() * 10 + 's';
  e.style.animationDelay = -Math.random() * 15 + 's';
  $('deco').append(e);
});

// พลุ
const cv = $('sky'), ctx = cv.getContext('2d');
let parts = [], running = false;
const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
size(); addEventListener('resize', size);
function burst() {
  const x = cv.width * (.15 + Math.random() * .7), y = cv.height * (.1 + Math.random() * .45);
  const c = `hsl(${Math.random() * 360} 100% 70%)`;
  for (let i = 0; i < 70; i++) {
    const a = i / 70 * 6.283, v = 1 + Math.random() * 4;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 80, c });
  }
  if (!running) { running = true; tick(); }
}
function tick() {
  ctx.clearRect(0, 0, cv.width, cv.height);
  parts = parts.filter(p => p.life-- > 0);
  for (const p of parts) {
    p.x += p.vx; p.y += p.vy; p.vy += .04; p.vx *= .98;
    ctx.globalAlpha = p.life / 80; ctx.fillStyle = p.c;
    ctx.beginPath(); ctx.arc(p.x, p.y, 2.8, 0, 7); ctx.fill();
  }
  if (parts.length) requestAnimationFrame(tick); else running = false;
}
const fireworks = n => { for (let i = 0; i < n; i++) setTimeout(burst, i * 350); };

// ไม้ขีดไฟ
const match = $('match'), stage = $('stage');
let drag = null, rub = 0, lit = false, done = false;
match.onpointerdown = e => {
  match.setPointerCapture(e.pointerId);
  const r = match.getBoundingClientRect();
  drag = { dx: e.clientX - r.left, dy: e.clientY - r.top, x: e.clientX };
};
match.onpointerup = match.onpointercancel = () => drag = null;
match.onpointermove = e => {
  if (!drag || done) return;
  const s = stage.getBoundingClientRect();
  match.style.left = e.clientX - s.left - drag.dx + 'px';
  match.style.top = e.clientY - s.top - drag.dy + 'px';
  const head = match.getBoundingClientRect(), hx = head.left + 20, hy = head.top + 25;
  const hit = (id, pad) => { const r = $(id).getBoundingClientRect(); return hx > r.left - pad && hx < r.right + pad && hy > r.top - pad && hy < r.bottom + pad; };
  if (!lit && hit('box', 10)) {
    rub += Math.abs(e.clientX - drag.x);
    if (rub > 220) { lit = true; match.classList.add('lit'); $('hint').textContent = 'ติดแล้ว! ลากไฟไปจุดที่วงกลมสีเหลืองเลย'; }
  }
  drag.x = e.clientX;
  if (lit && hit('fuse', 22)) {
    done = true; $('hint').textContent = 'สวัสดีปีใหม่นะอ้วน';
    fireworks(10);
    setTimeout(() => { show('s-memory'); startMemory(); }, 4500);
  }
};

// ความทรงจำ
const isVideo = f => /\.(mp4|webm|mov|m4v)$/i.test(f);
function exists(src) {
  return new Promise(ok => {
    const v = isVideo(src), el = document.createElement(v ? 'video' : 'img');
    el[v ? 'onloadedmetadata' : 'onload'] = () => ok(src);
    el.onerror = () => ok(null);
    el.src = src;
  });
}
async function findMedia() {
  if (window.MEDIA && MEDIA.length) return MEDIA.map(f => 'image/' + encodeURIComponent(f));
  const ext = ['jpg','jpeg','png','JPG','JPEG','PNG','webp','gif','mp4','MP4','mov','MOV','webm'];
  const found = [];
  for (let i = 1, miss = 0; i <= 500 && miss < 5; i++) {
    const hit = (await Promise.all(ext.map(x => exists(`image/${i}.${x}`)))).find(Boolean);
    if (hit) { found.push(hit); miss = 0; } else miss++;
  }
  return found;
}
const mediaReady = findMedia();
let timer, stopped = false;
async function startMemory() {
  const list = await mediaReady;
  if (stopped) return;
  if (!list.length) { $('frame').innerHTML = '<p class="msg">ยังไม่เจอรูปในโฟลเดอร์ image</p>'; return; }
  let i = 0;
  const play = () => {
    clearTimeout(timer);
    const src = list[i], el = document.createElement(isVideo(src) ? 'video' : 'img');
    el.src = src; el.className = 'in'; el.alt = 'ความทรงจำของเรา';
    $('frame').replaceChildren(el);
    $('count').textContent = `${i + 1} / ${list.length} (แตะรูปเพื่อไปรูปถัดไป)`;
    const next = () => { if (stopped) return; i = (i + 1) % list.length; if (!i) $('toQuiz').textContent = 'ดูครบแล้ว ไปต่อกัน'; play(); };
    if (isVideo(src)) {
      el.autoplay = el.muted = el.playsInline = true;
      el.onended = next; el.onerror = next;
      $('count').textContent = `${i + 1} / ${list.length} (แตะวิดีโอเพื่อเปิดเสียง แตะอีกทีเพื่อข้าม)`;
      el.onclick = () => el.muted ? el.muted = false : next();
    } else { el.onclick = next; timer = setTimeout(next, 4000); }
  };
  play();
}

// คำถาม
const Q = [
  ['อ้วนรักเค้าแค่ไหน', ['รักเท่าโลก', 'รักแค่อ้วน'], 13],
  ['อ้วนอยากมีเค้าอยู่ข้าง ๆ ไหม', ['อยากมีสิ', 'อยากมีมากๆตลอดไปเลย'], 15]
];
let q = 0;
function ask() {
  const [text, options, pic] = Q[q];
  $('qpic').src = `assets/s${pic}.png`;
  $('qno').textContent = `คำถามข้อที่ ${q + 1}/100`;
  $('qtext').textContent = text;
  $('choices').replaceChildren(...options.map(o => {
    const b = document.createElement('button'); b.textContent = o;
    b.onclick = () => { burst(); ++q < Q.length ? ask() : finish(); };
    return b;
  }));
}
function finish() {
  fireworks(6);
  $('qpic').src = 'assets/s14.png';
  $('qno').textContent = '';
  $('qtext').textContent = 'ตอบถูกทั้งสองข้อเลย!';
  const p = document.createElement('p');
  p.textContent = 'จริงๆมีแค่สองข้อ อีก 98 ข้อ ไว้อยู่ตอบเค้าอีกทุกปีต่อจากนี้เลยนะ';
  const b = document.createElement('button'); b.textContent = 'ได้เลย';
  b.onclick = () => show('s-env');
  $('choices').replaceChildren(p, b);
}
$('toQuiz').onclick = () => {
  stopped = true; clearTimeout(timer); $('frame').replaceChildren();
  show('s-quiz'); ask();
};
$('env').onclick = () => {
  $('env').disabled = true;
  $('env').firstElementChild.src = 'assets/s4.png';
  setTimeout(() => { show('s-letter'); fireworks(8); }, 900);
};
