/* أعمالنا. The list: filter by sector (tabs) and by service (chips), and search; all kept in the URL (?s=&t=&q=).
   One project: share, the order form opened on its main service, and the opening (the site arrives on its screens). */
(() => {
  const { $, $$, motion } = window.CM4, OUT = 'cubic-bezier(.16,1,.3,1)', main = $('.pw'); if (!main) return;
  if (main.dataset.form) window.CM4.orderPreset = { service: main.dataset.form };
  const tap = h => { if (!h) return; h.classList.remove('tap'); void h.offsetWidth; h.classList.add('tap'); };

  /* ---------- The list ---------- */
  const grid = $('.wl-grid');
  if (grid) {
    const cards = $$('.pj', grid), tabs = $$('.nw-tabs button'), chips = $$('.wl-svc button'), bar = $('.nw-tabs'), hand = $('.hand', bar), q = $('.nl-q input'), count = $('.nl-count'), empty = $('.nl-empty');
    const text = new Map(cards.map(c => [c, c.textContent.toLowerCase()]));
    const P = new URLSearchParams(location.search); let sec = P.get('s') || '', svc = P.get('t') || '', words = (P.get('q') || '').trim().toLowerCase(); q.value = P.get('q') || '';
    if (!tabs.some(b => b.dataset.s === sec)) sec = ''; if (!chips.some(b => b.dataset.t === svc)) svc = '';
    const match = c => (!sec || c.dataset.s === sec) && (!svc || c.dataset.t.split(' ').includes(svc)) && (!words || words.split(/\s+/).every(w => text.get(c).includes(w)));
    const tell = () => { const n = cards.filter(c => !c.hidden).length; const a = tabs.find(b => b.dataset.s === sec), b = chips.find(x => x.dataset.t === svc); count.textContent = `${[sec && a.textContent, svc && b.textContent].filter(Boolean).join(' · ') || 'كل الأعمال'}: ${n}`; empty.hidden = n > 0; };
    const pill = t => { const b = tabs.find(x => x.dataset.s === sec), s = bar.style; if (!b) return; s.setProperty('--px', b.offsetLeft + 'px'); s.setProperty('--py', b.offsetTop + 'px'); s.setProperty('--pw', b.offsetWidth + 'px'); s.setProperty('--ph', b.offsetHeight + 'px'); s.setProperty('--hx', b.offsetLeft + b.offsetWidth * .14 + 'px'); s.setProperty('--hy', b.offsetTop + b.offsetHeight * .72 + 'px'); if (t) tap(hand); };
    const keep = () => { tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.s === sec)); chips.forEach(b => b.setAttribute('aria-pressed', b.dataset.t === svc)); const u = new URL(location.href); [['s', sec], ['t', svc], ['q', words ? q.value.trim() : '']].forEach(([k, v]) => v ? u.searchParams.set(k, v) : u.searchParams.delete(k)); history.replaceState(history.state, '', u); };
    const reveal = (c, i) => { c.animate([{ opacity: 0, transform: 'translate3d(0,46px,0) scale(.95)' }, { opacity: 1, transform: 'none' }], { duration: 850, delay: i * 60, easing: OUT, fill: 'backwards' }); const p = $('.pj-pic', c); p.animate([{ clipPath: 'inset(100% 16% 0 16% round 140px 140px 0 0)' }, { clipPath: 'inset(0 0 0 0 round 20px)' }], { duration: 1000, delay: 50 + i * 60, easing: OUT, fill: 'backwards' }); };
    let run = 0;
    const sift = async () => {
      keep(); const id = ++run;
      if (!motion || !grid.classList.contains('in')) { cards.forEach(c => { c.hidden = !match(c); }); tell(); return; }
      cards.forEach(c => c.getAnimations({ subtree: true }).forEach(a => a.cancel()));
      const before = new Map(cards.filter(c => !c.hidden).map(c => [c, c.getBoundingClientRect()])), leave = [...before.keys()].filter(c => !match(c));
      grid.style.minHeight = grid.offsetHeight + 'px';
      leave.forEach((c, i) => c.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(0,30px,0) scale(.9)' }], { duration: 260, delay: Math.min(i, 8) * 25, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'both' }));
      if (leave.length) await new Promise(r => setTimeout(r, 260 + Math.min(leave.length, 8) * 25));
      if (id !== run) return;
      cards.forEach(c => { c.getAnimations().forEach(a => a.cancel()); c.hidden = !match(c); }); tell(); grid.style.minHeight = '';
      let n = 0; cards.filter(c => !c.hidden).forEach((c, i) => { const b = before.get(c); if (!b) return reveal(c, n++); const a = c.getBoundingClientRect(), dx = b.left - a.left, dy = b.top - a.top; if (dx || dy) c.animate([{ transform: `translate3d(${dx}px,${dy}px,0)` }, { transform: 'none' }], { duration: 700, delay: Math.min(i, 10) * 25, easing: OUT, fill: 'backwards' }); });
    };
    tabs.forEach(b => b.addEventListener('click', () => { if (b.dataset.s === sec) return; sec = b.dataset.s; pill(true); sift(); }));
    chips.forEach(b => b.addEventListener('click', () => { if (b.dataset.t === svc) return; svc = b.dataset.t; sift(); }));
    let t0; q.addEventListener('input', () => { clearTimeout(t0); t0 = setTimeout(() => { const w = q.value.trim().toLowerCase(); if (w === words) return; words = w; sift(); }, 160); });
    cards.forEach(c => { c.hidden = !match(c); }); keep(); tell(); pill(); addEventListener('resize', () => pill()); document.fonts?.ready.then(() => pill());
    new IntersectionObserver((es, o) => es.forEach(e => { if (!e.isIntersecting) return; o.disconnect(); grid.classList.add('in'); if (motion) cards.filter(c => !c.hidden).slice(0, 12).forEach(reveal); setTimeout(() => pill(true), 500); }), { threshold: .02 }).observe(grid);
    return;
  }

  /* ---------- One project ---------- */
  const hero = $('.wh'); if (!hero) return;
  const title = $('.wh-copy h1').textContent.trim(), page = location.href.split('#')[0], toast = $('.toast'); let tt;
  const say = s => { toast.textContent = s; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 2600); };
  $('.sh-wa').href = 'https://wa.me/?text=' + encodeURIComponent(`${title}\n${page}`);
  $('.sh-copy').addEventListener('click', async () => { if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title, url: page }); } catch { } return; } try { await navigator.clipboard.writeText(page); say('نُسخ الرابط'); } catch { say(page); } });
  if (!motion) return;
  const art = $('.wh-art'), shell = $('.wh-art > figure:first-child'), phone = $('.wh-art > .phone'), hand = $('.hand', art);
  $$('.wh-copy > :not(h1), .wh-copy h1 .mk > span').forEach((e, n) => e.animate(e.matches('.mk > span') ? [{ transform: 'translate3d(0,108%,0)' }, { transform: 'none' }] : [{ opacity: 0, transform: 'translate3d(0,22px,0)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 120 + n * 70, easing: OUT, fill: 'backwards' }));
  shell.animate([{ opacity: 0, transform: 'perspective(1600px) translate3d(-8%,6%,0) rotateY(-16deg) scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 1300, delay: 300, easing: OUT, fill: 'backwards' });
  // The site loads onto its screen from the top, as a browser would draw it
  const scr = $('.scr img', shell) || $('img', shell); scr && scr.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0)' }], { duration: 1100, delay: 800, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'backwards' });
  phone && phone.animate([{ opacity: 0, transform: 'translate3d(0,80px,0) rotate(6deg)' }, { opacity: 1, transform: 'none' }], { duration: 1100, delay: 900, easing: OUT, fill: 'backwards' });
  hand.animate([{ opacity: 0, transform: 'translate3d(-60px,60px,0) scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 100, easing: OUT, fill: 'backwards' });
  setTimeout(() => tap(hand), 1700);
})();
