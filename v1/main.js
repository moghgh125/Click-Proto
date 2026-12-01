const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const root = document.documentElement;
const moving = root.classList.contains('motion');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; // ease in-out
const out = t => 1 - Math.pow(1 - t, 3);
const back = t => t <= 0 ? 0 : 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2); // small overshoot

// Sample interfaces into the story
$('#heroBrowser .full').innerHTML = UI.dashboard;
$('#heroPhone').innerHTML = UI.shopApp;

/* ---------- Film ---------- */
// Scroll units. One unit = one screen of scrolling.
const CUT = [1.2, 2.5, 3.8, 5.1, 6.3], END = 7.6;
const film = $('#film'), hero = $('.hero'), mark = $('.mark'), face = $('.face'), copy = $('.hero-copy'), halo = $('.halo');
const art = $('.art'), rig = $('.rig'), browser = $('#heroBrowser'), phone = $('#heroPhone'), post = $('.post');
const full = $('#heroBrowser .full'), scan = $('.scan'), wires = $$('.wire b');
const rings = $$('.rings i'), ideas = $$('.ideas span'), bq = $('.bubble.q'), ba = $('.bubble.a');
const sw = $('.swatches'), ty = $('.type'), tags = $$('.tags span'), n1 = $('.n1'), n2 = $('.n2');
const L = Object.fromEntries(['L1', 'L2', 'L4a', 'L4b', 'L4c', 'L5'].map(i => [i, document.getElementById(i)]));
const chs = $$('.ch'), chips = $('.chips'), chipB = $$('.chips button'), cursor = $('.cursor'), cpath = $('.cursor path'), tap = $('.tap');
const bgs = $$('.bg');
let vw, vh, mob, A, M, T = 0, goal = 0, px = 0, py = 0, mx = 0, my = 0, lastN = 0;

function layout() {
  vw = document.documentElement.clientWidth; vh = $('.stage').clientHeight; mob = vw <= 900;
  const w = mob ? vw * 1.12 : vw * .655, h = mob ? vh * .62 : vh * 1.02;
  const s = Math.min(w / 1000, h / 900);
  A = { s, x: mob ? (vw - 945 * s) / 2 : Math.max(0, (w - 960 * s) / 2) + vw * .005, y: mob ? 70 + (vh - 420) / 2 - 450 * s : (vh - 900 * s) / 2 - vh * .01 };
  const mh = mob ? Math.min(vh * .46, vw * .94) : Math.min(vh * .74, vw * .46);
  M = { w: mh * 326 / 327, cx: mob ? vw * .44 : vw * .27, cy: (mob ? vh * .33 : vh * .53) };
  art.style.transform = `translate(${A.x}px,${A.y}px) scale(${A.s})`;
}
const P = (x, y) => [A.x + x * A.s, A.y + y * A.s]; // art units -> screen
const show = (el, o, tf = '') => { el.style.opacity = o; el.style.transform = tf; };
function dash(p, a, b) { const d = Math.max(0, b - a); p.style.strokeDasharray = `${d} 2`; p.style.strokeDashoffset = -a; p.style.visibility = d > .001 ? 'visible' : 'hidden'; }
const len = {};
function tip(id, t) { const p = L[id]; len[id] ??= p.getTotalLength(); const q = p.getPointAtLength(len[id] * t); return [q.x, q.y]; }

function render() {
  const t = T, scr = mob ? .86 : 1;

  // Hero: enter through the C
  const z = io(seg(t, .35, 1.2));
  const far = Math.hypot(Math.max(M.cx, vw - M.cx), Math.max(M.cy, vh - M.cy)) * 1.06, hole = M.w * 70 / 326;
  mark.style.transform = `scale(${lerp(1, far / hole, z * z)})`;
  face.style.opacity = 1 - seg(t, .5, .85);
  show(copy, 1 - seg(t, .3, .6), `translateX(${seg(t, .3, .7) * 90}px)`);
  halo.style.opacity = 1 - seg(t, .3, .6);
  hero.style.visibility = t < 1.22 ? 'visible' : 'hidden';
  $('.stage').style.background = t < 1.21 ? '#fff' : 'var(--tint)';
  hero.style.pointerEvents = t < .4 ? '' : 'none';

  // Chapter copy
  chs.forEach((c, i) => {
    const a = i ? CUT[i] : .82, b = i < 4 ? CUT[i + 1] : 99;
    const inn = out(seg(t, a + .12, a + .42)), off = seg(t, b - .18, b - .02);
    c.style.opacity = inn * (1 - off); c.style.visibility = inn * (1 - off) > .01 ? 'visible' : 'hidden';
    c.style.transform = `translateY(${(1 - inn) * 70 - off * 50}px)`;
  });

  // 1. Idea
  const x1 = seg(t, 2.3, 2.6);
  rings.forEach((r, i) => { const k = out(seg(t, .95 + i * .1, 1.45 + i * .1)); show(r, (1 - i * .25) * k * (1 - x1), `scale(${lerp(.1, 1, k) + x1 * .4})`); });
  ideas.forEach((s, i) => {
    const k = back(seg(t, 1.25 + i * .09, 1.6 + i * .09)), an = -1.9 + i * 1.57 + (t - 1.3) * .7, rr = i % 2 ? 300 : 215;
    show(s, Math.min(1, k) * (1 - x1), `translate(${Math.cos(an) * rr}px,${Math.sin(an) * rr * .82}px) translate(-50%,-50%) scale(${Math.max(0, k)})`);
  });
  show(bq, seg(t, 1.2, 1.35) * (1 - x1), `scale(${lerp(.6, 1, back(seg(t, 1.2, 1.5)))})`);
  show(ba, seg(t, 1.6, 1.75) * (1 - x1), `scale(${lerp(.6, 1, back(seg(t, 1.6, 1.9)))})`);
  const d1 = io(seg(t, 1.5, 2.45)), e1 = io(seg(t, 2.3, 2.8));
  dash(L.L1, e1, d1);

  // 2. Design
  const d2 = io(seg(t, 2.5, 3.0)), g = io(seg(t, 6.25, 6.85)), gone = seg(t, 6.2, 6.45);
  const o2 = seg(t, 2.55, 2.75);
  dash(L.L2, 0, d2 * (1 - seg(t, 4.9, 5.1)));
  browser.style.opacity = o2;
  browser.style.boxShadow = t > 3.9 ? 'var(--shadow)' : 'none';
  wires.forEach((w, i) => show(w, seg(t, 2.8 + i * .07, 2.95 + i * .07), `scale(${lerp(.8, 1, back(seg(t, 2.8 + i * .07, 3.05 + i * .07)))})`));
  const x2 = seg(t, 3.75, 3.95);
  show(sw, seg(t, 3.05, 3.2) * (1 - x2), `translateY(${(1 - back(seg(t, 3.05, 3.35))) * 70}px) rotate(-5deg)`);
  show(ty, seg(t, 3.2, 3.35) * (1 - x2), `translateY(${(1 - back(seg(t, 3.2, 3.5))) * 70}px) rotate(5deg)`);

  // 3. Product: the interface is wiped in behind the cursor
  const w3 = io(seg(t, 3.95, 4.6));
  full.style.clipPath = `inset(0 0 0 ${(1 - w3) * 100}%)`;
  scan.style.left = `${(1 - w3) * 100}%`; scan.style.opacity = w3 > 0 && w3 < 1 ? 1 : 0;
  const ph = back(seg(t, 4.45, 4.8));
  // 4. Launch: devices lift off in depth
  const u = io(seg(t, 5.1, 5.75)), ry = lerp(0, 20, u) + mx * 4, rx = lerp(0, 9, u) - my * 4;
  rig.style.transform = `perspective(1800px) translate(${lerp(0, -38, u) - 197 * g}px,${lerp(0, -30, u) + 300 * g}px) rotateX(${t > 3.9 ? rx : 0}deg) rotateY(${t > 3.9 ? ry : 0}deg) scale(${lerp(lerp(1, .9, u), .54, g)})`;
  show(phone, Math.min(1, seg(t, 4.45, 4.55)), `translate3d(${lerp(0, -40, u)}px,${(1 - ph) * 320 - u * 60}px,${u * 120}px)`);
  const po = back(seg(t, 5.3, 5.7));
  show(post, seg(t, 5.3, 5.4) * (1 - gone), `translate3d(0,${(1 - po) * 300}px,${u * 250}px) rotate(-4deg)`);
  tags.forEach((s, i) => { const k = back(seg(t, 5.5 + i * .08, 5.8 + i * .08)); show(s, Math.min(1, Math.max(0, k)) * (1 - gone), `translateY(${(1 - k) * 60}px)`); });
  ['L4a', 'L4b', 'L4c'].forEach((id, i) => { const a = seg(t, 5.15 + i * .07, 5.8 + i * .07); dash(L[id], io(seg(t, 5.7, 6.15)), io(a)); });

  // 5. Growth
  const d5 = io(seg(t, 6.45, 7.35));
  dash(L.L5, 0, d5);
  show(n1, seg(t, 6.75, 6.85), `scale(${lerp(.4, 1, back(seg(t, 6.75, 7.05)))})`);
  show(n2, seg(t, 7.0, 7.1), `scale(${lerp(.4, 1, back(seg(t, 7.0, 7.3)))})`);

  // Background ripples open each chapter from the cursor
  const spots = [[470, 180], [830, 260], [470, 700], [640, 560]];
  bgs.forEach((b, i) => {
    const [x, y] = P(...spots[i]), r = io(seg(t, CUT[i + 1] - .12, CUT[i + 1] + .3));
    b.style.clipPath = `circle(${r * Math.hypot(vw, vh)}px at ${x}px ${y}px)`;
    b.style.visibility = r > 0 ? 'visible' : 'hidden';
  });

  // Cursor
  const hs = M.w * 180 / 326;
  const hp = [M.cx - M.w * 7 / 326, M.cy - M.w * 2 / 326];
  const K = [ // t, x, y, size
    [0, ...hp, hs], [.5, ...hp, hs], [1.2, ...P(430, 430), 190 * A.s], [1.5, ...P(430, 430), 190 * A.s]
  ];
  let c;
  if (t < 1.5) c = key(K, t);
  else if (t < 2.5) { const [x, y] = tip('L1', d1); c = [...P(x, y), lerp(190, 130, d1) * A.s]; }
  else if (t < 3.02) { const [x, y] = tip('L2', d2); c = [...P(x, y), 120 * A.s]; }
  else if (t < 3.95) c = key([[3.02, ...P(470, 180), 120 * A.s], [3.3, ...P(300, 560), 120 * A.s], [3.6, ...P(760, 250), 120 * A.s], [3.95, ...P(830, 430), 140 * A.s]], t);
  else if (t < 4.65) c = [...P(110 + 720 * (1 - w3), lerp(430, 520, w3)), 140 * A.s];
  else if (t < 6.45) c = key([[4.65, ...P(110, 520), 140 * A.s], [5.0, ...P(760, 640), 150 * A.s], [5.1, ...P(760, 640), 150 * A.s], [5.8, ...P(800, 560), 150 * A.s], [6.2, ...P(640, 560), 150 * A.s], [6.45, ...P(1060, 880), 120 * A.s]], t);
  else { const [x, y] = tip('L5', d5); c = [...P(x, y), lerp(120, 190, d5) * A.s]; }
  let press = 1;
  [.45, ...CUT.slice(1)].forEach(k => { const d = Math.abs(t - k); if (d < .12) press = lerp(.82, 1, d / .12); });
  cursor.style.transform = `translate(${c[0]}px,${c[1]}px) scale(${c[2] / 100 * press})`;
  cpath.style.fill = t > 6.3 ? '#272E4A' : '#8FB955';
  cpath.style.strokeWidth = t > 2.9 && t < 6.3 ? 9 : 0;
  let pulse = 0; [.45, ...CUT.slice(1)].forEach(k => { const q = seg(t, k - .05, k + .35); if (q > 0 && q < 1) pulse = q; });
  tap.style.opacity = pulse ? 1 - pulse : 0;
  tap.style.transform = `translate(${c[0]}px,${c[1]}px) scale(${lerp(.1, mob ? 1 : 1.8, out(pulse))})`;

  // Chips
  const n = t < .95 ? 0 : CUT.filter(k => t >= k - .05).length || 1;
  chips.classList.toggle('on', n > 0);
  if (n !== lastN && mob && n) { const q = chipB[n - 1].getBoundingClientRect(); chips.scrollBy({ left: q.left + q.width / 2 - vw / 2, behavior: 'smooth' }); }
  lastN = n;
  chipB.forEach((b, i) => { b.classList.toggle('on', i === n - 1); b.toggleAttribute('aria-current', i === n - 1); });
}
function key(k, t) {
  for (let i = 0; i < k.length - 1; i++) if (t <= k[i + 1][0]) { const e = io(seg(t, k[i][0], k[i + 1][0])); return [1, 2, 3].map(j => lerp(k[i][j], k[i + 1][j], e)); }
  return k.at(-1).slice(1);
}

if (moving) {
  layout();
  const read = () => { const r = film.getBoundingClientRect(); goal = clamp(-r.top / (film.offsetHeight - vh)) * END; };
  let lastY = scrollY;
  const tick = () => {
    const d = goal - T, e = [px - mx, py - my];
    if (Math.abs(d) > .0004 || Math.abs(e[0]) + Math.abs(e[1]) > .002) {
      T = Math.abs(d) < .0006 ? goal : T + d * .13; mx += e[0] * .07; my += e[1] * .07; render();
    }
    requestAnimationFrame(tick);
  };
  addEventListener('scroll', () => { read(); if (Math.abs(scrollY - lastY) > 6) { $('.head').classList.toggle('away', scrollY > vh * .4 && scrollY > lastY); lastY = scrollY; } }, { passive: true });
  addEventListener('resize', () => { layout(); read(); render(); });
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { px = e.clientX / vw - .5; py = e.clientY / vh - .5; });
  read(); T = goal; render(); requestAnimationFrame(tick);
  window.__film = { set: v => scrollTo({ top: film.offsetTop + v / END * (film.offsetHeight - vh), behavior: 'instant' }) };

  const go = t => { const top = film.offsetTop + t / END * (film.offsetHeight - vh); scrollTo({ top, behavior: 'smooth' }); };
  chipB.forEach((b, i) => b.addEventListener('click', () => go([1.95, 3.45, 4.95, 6.0, 7.5][i])));
  mark.addEventListener('click', () => go(1.95));
  $('.js-start').addEventListener('click', e => { e.preventDefault(); go(1.95); });

  // Entrance: the cursor flies in and clicks the icon
  if (T < .05) cursor.animate([{ translate: '46vw 40vh' }, { translate: '46vw 40vh', offset: .25 }, { translate: '0 0', easing: 'ease-out' }], { duration: 1500, easing: 'cubic-bezier(.16,1,.3,1)' });
} else {
  mark.addEventListener('click', () => $('#work').scrollIntoView());
}

/* ---------- Work by sector ---------- */
const box = $('.show'), tabs = $$('[role=tab]');
let cur = -1;
function fit(p) {
  const w = box.clientWidth, h = box.clientHeight, small = w < 700;
  const s = Math.min(w / 1280, h / 760);
  const u = $('.ui', p), k = small ? w / 800 : s;
  u.classList.toggle('s', small);
  u.style.transform = small ? `translate(0,${(h - 900 * k) / 2}px) scale(${k})` : `translate(${(w - 1280 * k) / 2}px,${(h - 760 * k) / 2}px) scale(${k})`;
}
function pick(i, e) {
  if (i === cur) return;
  const p = document.createElement('div');
  p.className = 'pane'; p.style.background = UI.sectors[i].bg; p.innerHTML = UI.sectors[i].html; p.inert = true;
  box.append(p); fit(p);
  const old = $$('.pane', box).slice(0, -1);
  if (moving && cur >= 0) {
    const r = box.getBoundingClientRect(), t = tabs[i].getBoundingClientRect();
    const x = t.left + t.width / 2 - r.left, y = t.top + t.height / 2 - r.top;
    const a = p.animate([{ clipPath: `circle(0 at ${x}px ${y}px)` }, { clipPath: `circle(${Math.hypot(r.width, r.height) * 1.2}px at ${x}px ${y}px)` }], { duration: 1000, easing: 'cubic-bezier(.5,0,.1,1)' });
    $('.browser', p).animate([{ transform: 'translateY(160px) rotateX(14deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1000, delay: 180, fill: 'backwards', easing: 'cubic-bezier(.16,1,.3,1)' });
    $('.phone', p).animate([{ transform: 'translateY(320px)' }, { transform: 'none' }], { duration: 1100, delay: 330, fill: 'backwards', easing: 'cubic-bezier(.16,1,.3,1)' });
    a.finished.then(() => old.forEach(o => o.remove())).catch(() => {});
  } else old.forEach(o => o.remove());
  cur = i;
  tabs.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
  box.setAttribute('aria-labelledby', 't' + i);
  const bar = $('.tabs'), q = tabs[i].getBoundingClientRect();
  if (bar.scrollWidth > bar.clientWidth) bar.scrollBy({ left: q.left + q.width / 2 - document.documentElement.clientWidth / 2, behavior: 'smooth' });
}
tabs.forEach((b, i) => {
  b.addEventListener('click', () => pick(i));
  b.addEventListener('keydown', e => {
    const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (!d) return;
    const k = (i + d + tabs.length) % tabs.length; tabs[k].focus(); pick(k); e.preventDefault();
  });
});
pick(0);
addEventListener('resize', () => $$('.pane', box).forEach(fit));

/* ---------- Services: stacked cards ---------- */
(() => {
  const S = UI.raw;
  const web = (html, s, x, y) => '<div class="browser" style="transform:translate(' + x + 'px,' + y + 'px) scale(' + s + ')"><div class="bar"><i></i><i></i><i></i></div><div style="position:absolute;inset:52px 0 0">' + html + '</div></div>';
  const app = (html, s, x, y) => '<div class="phone" style="transform:translate(' + x + 'px,' + y + 'px) scale(' + s + ')">' + html + '</div>';
  const logo = '<img src="assets/logo.png" width="200" height="105" alt="">';
  const swatch = ['#272E4A', '#8FB955', '#F3F8EA', '#E8ECF2'].map(k => '<i style="width:62px;height:84px;border-radius:14px;background:' + k + '"></i>').join('');
  const ART = {
    web: web(S.store.web, .62, 40, 20),
    app: app(S.other.app, .74, 320, 70) + app(S.clinic.app, .8, 110, 10),
    des: '<div class="sc-card" style="left:50px;top:30px;width:270px;height:270px;display:grid;place-items:center">' + logo + '</div><div class="sc-card" style="left:350px;top:50px;padding:4px 44px 14px;font-size:84px;font-weight:700;line-height:1.5;rotate:4deg">أبجد</div><div class="sc-card" style="left:300px;top:300px;padding:20px;display:flex;gap:12px;rotate:-3deg">' + swatch + '</div>',
    mkt: web(UI.dashboard, .5, 40, 40) + '<div class="post" style="left:400px;top:70px;rotate:4deg">' + $('.post').innerHTML + '</div><div class="note" style="left:80px;top:330px">' + $('.n2').innerHTML + '</div>',
    care: [0, 1, 2].map(i => '<div class="sc-sv" style="left:60px;top:' + (40 + i * 112) + 'px"></div>').join('') + '<div class="sc-st" style="left:390px;top:22px">تم التحديث</div><div class="sc-st" style="left:350px;top:172px">نسخة احتياطية</div><div class="sc-st" style="left:410px;top:322px">الموقع يعمل</div>'
  };
  const arts = $$('.sc-art');
  arts.forEach(a => { a.innerHTML = '<div class="sc-in">' + ART[a.dataset.art] + '</div>'; });
  const size = () => arts.forEach(a => {
    const k = Math.min(a.clientWidth / 680, a.clientHeight / 440);
    a.firstChild.style.transform = 'translate(' + (a.clientWidth - 660 * k) / 2 + 'px,' + Math.max(0, (a.clientHeight - 440 * k) / 2) + 'px) scale(' + k + ')';
  });
  size(); addEventListener('resize', size);
  if (!moving) return;
  const cards = $$('.sc');
  const stack = () => {
    const tops = cards.map(x => x.getBoundingClientRect().top), h = cards[0].offsetHeight;
    cards.forEach((x, i) => {
      let k = 0;
      for (let n = i + 1; n < cards.length; n++) k += clamp(1 - (tops[n] - tops[i] - 60) / h);
      x.firstChild.style.setProperty('--k', (1 - k * .018).toFixed(4));
    });
  };
  addEventListener('scroll', () => requestAnimationFrame(stack), { passive: true }); stack();
})();

/* ---------- Closing sections, menu, WhatsApp ---------- */
(() => {
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  $$('.rv').forEach(e => seen.observe(e));
  const ea = $('.end-art'), fire = () => { ea.classList.remove('go'); void ea.offsetWidth; ea.classList.add('go'); };
  new IntersectionObserver(es => es.forEach(e => e.isIntersecting && fire()), { threshold: .5 }).observe(ea);
  $('#end').addEventListener('pointerdown', fire);
  const wa = $('.wa'), workTop = () => $('#work').getBoundingClientRect().top;
  const waTick = () => wa.classList.toggle('on', !moving || workTop() < innerHeight * .5);
  addEventListener('scroll', waTick, { passive: true }); waTick();
  const menu = $('.menu'), burger = $('.burger');
  burger.addEventListener('click', () => menu.showModal());
  $('.menu-x').addEventListener('click', () => menu.close());
  menu.addEventListener('click', e => { if (e.target.closest('a')) menu.close(); });
})();

/* ---------- Prototype only: play tour ---------- */
(() => {
  if (!moving) return;
  const btn = $('.play'), label = $('.play span');
  let run = 0;
  const at = y => scrollTo({ top: y, behavior: 'instant' });
  const wait = (ms, id) => new Promise(r => setTimeout(() => r(id === run), ms));
  const glide = (y, ms, id) => new Promise(r => {
    const a = scrollY, t0 = performance.now();
    const f = t => { if (id !== run) return r(false); const p = clamp((t - t0) / ms), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; at(a + (y - a) * e); p < 1 ? requestAnimationFrame(f) : r(true); };
    requestAnimationFrame(f);
  });
  const filmY = t => film.offsetTop + t / END * (film.offsetHeight - vh);
  const topOf = s => $(s).getBoundingClientRect().top + scrollY;
  function stop() { run++; btn.classList.remove('on'); btn.setAttribute('aria-pressed', 'false'); label.textContent = 'شاهد الحركة'; }
  async function tour() {
    const id = ++run; btn.classList.add('on'); btn.setAttribute('aria-pressed', 'true'); label.textContent = 'إيقاف';
    const S = [];
    for (const [t, ms, w] of [[1.95, 4200, 700], [3.45, 4600, 600], [4.95, 4800, 700], [6.0, 3400, 900], [7.5, 4600, 1100]]) S.push(() => glide(filmY(t), ms, id), () => wait(w, id));
    S.push(() => glide(topOf('#work') + (mob ? 20 : 0), 2000, id), () => wait(1300, id));
    for (const i of [1, 2, 3]) S.push(async () => { pick(i); return wait(2300, id); });
    S.push(() => glide(topOf('#services'), 2000, id), () => wait(700, id));
    S.push(async () => {
      const ch = $('.sc').offsetHeight, pk = parseInt(getComputedStyle($('.deck')).getPropertyValue('--pk')) || 0, y0 = topOf('.deck');
      for (let k = 0; k < 5; k++) if (!await glide(y0 - 14 + k * (ch + 40 - pk), k ? 1700 : 600, id) || !await wait(1000, id)) return false;
      return true;
    });
    S.push(() => glide(topOf('#why') - 40, 1800, id), () => wait(1500, id), () => glide(topOf('#end'), 2000, id), () => wait(2400, id), () => glide(document.documentElement.scrollHeight, 1200, id), () => wait(1200, id));
    for (const s of S) if (!await s()) return;
    if (id === run) { stop(); window.__tourDone = true; }
  }
  btn.addEventListener('click', async () => {
    if (btn.classList.contains('on')) return stop();
    if (scrollY > 4) { at(0); await new Promise(r => setTimeout(r, 900)); }
    tour();
  });
  for (const ev of ['wheel', 'touchmove']) addEventListener(ev, () => btn.classList.contains('on') && stop(), { passive: true });
  addEventListener('keydown', e => { if (btn.classList.contains('on') && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Escape', 'Home', 'End'].includes(e.key) && e.target !== btn) stop(); });
  addEventListener('scroll', () => btn.classList.toggle('off', scrollY > vh * .6 && !btn.classList.contains('on')), { passive: true });
  window.__tour = tour;
})();
