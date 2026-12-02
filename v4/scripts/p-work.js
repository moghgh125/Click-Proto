/* أعمالنا. The list: one filter panel (search, sector, service). Each choice shows how many projects it would give
   with the other filters applied, empty choices are switched off, and the active filters are listed with a way out.
   Everything is kept in the URL (?s=&t=&q=), so a filtered view can be shared.
   One project: share, the order form opened on its main service, and the opening (the site arrives on its screens). */
(() => {
  const { $, $$, motion } = window.CM4, OUT = 'cubic-bezier(.16,1,.3,1)', main = $('.pw'); if (!main) return;
  if (main.dataset.form) window.CM4.orderPreset = { service: main.dataset.form };
  const tap = h => { if (!h) return; h.classList.remove('tap'); void h.offsetWidth; h.classList.add('tap'); };

  /* ---------- The list ---------- */
  const grid = $('.wl-grid');
  if (grid) {
    const cards = $$('.pj', grid), tabs = $$('.nw-tabs button'), chips = $$('.wl-svc button'), bar = $('.nw-tabs'), hand = $('.hand', bar);
    const q = $('.wf-q input'), x = $('.wf-x'), num = $('.wf-count b'), word = $('.wf-count span'), on = $('.wf-on'), onTags = $('.wf-tags', on), empty = $('.wf-empty');
    // Arabic search that forgives the usual spelling differences: أ إ آ ا, ة ه, ى ي, and short vowels
    const norm = s => s.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ً-ْـ]/g, '').trim();
    const label = b => b.firstChild.textContent;
    const svcName = Object.fromEntries(chips.map(b => [b.dataset.t, label(b)]));
    const text = new Map(cards.map(c => [c, norm(c.textContent + ' ' + (c.dataset.en || '') + ' ' + c.dataset.t.split(' ').map(t => svcName[t] || '').join(' '))]));
    const P = new URLSearchParams(location.search); let sec = P.get('s') || '', svc = P.get('t') || '', raw = (P.get('q') || '').trim(), words = norm(raw); q.value = raw;
    if (!tabs.some(b => b.dataset.s === sec)) sec = ''; if (!chips.some(b => b.dataset.t === svc)) svc = '';
    const hit = (c, s, t, w) => (!s || c.dataset.s === s) && (!t || c.dataset.t.split(' ').includes(t)) && (!w || w.split(/\s+/).every(k => text.get(c).includes(k)));
    const match = c => hit(c, sec, svc, words);
    const plural = n => n === 1 ? 'مشروع' : n === 2 ? 'مشروعان' : n >= 3 && n <= 10 ? 'مشاريع' : 'مشروعًا';
    // Counts on every choice, the total, and the list of what is applied
    const tell = () => {
      const n = cards.filter(c => !c.hidden).length; num.textContent = n; word.textContent = plural(n);
      tabs.forEach(b => { const k = cards.filter(c => hit(c, b.dataset.s, svc, words)).length; $('em', b).textContent = k; b.disabled = !k && b.dataset.s !== sec; });
      chips.forEach(b => { const k = cards.filter(c => hit(c, sec, b.dataset.t, words)).length; $('em', b).textContent = k; b.disabled = !k && b.dataset.t !== svc; });
      const act = [sec && ['s', label(tabs.find(b => b.dataset.s === sec))], svc && ['t', label(chips.find(b => b.dataset.t === svc))], words && ['q', `«${raw}»`]].filter(Boolean);
      onTags.innerHTML = act.map(([k, t]) => `<button type="button" data-off="${k}">${t.replace(/&/g, '&amp;').replace(/</g, '&lt;')}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg><span class="sr">: إزالة</span></button>`).join('');
      on.hidden = !act.length; empty.hidden = n > 0; x.hidden = !q.value;
    };
    const pill = t => { const b = tabs.find(x => x.dataset.s === sec), s = bar.style; if (!b) return; s.setProperty('--px', b.offsetLeft + 'px'); s.setProperty('--py', b.offsetTop + 'px'); s.setProperty('--pw', b.offsetWidth + 'px'); s.setProperty('--ph', b.offsetHeight + 'px'); s.setProperty('--hx', b.offsetLeft + b.offsetWidth * .14 + 'px'); s.setProperty('--hy', b.offsetTop + b.offsetHeight * .72 + 'px'); if (t) tap(hand); };
    // On a phone the rows scroll sideways: bring the chosen one into view
    const show = b => { const r = b.parentElement; if (r.scrollWidth <= r.clientWidth + 1) return; r.scrollTo({ left: b.offsetLeft - (r.clientWidth - b.offsetWidth) / 2, behavior: motion ? 'smooth' : 'auto' }); };
    const keep = () => { tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.s === sec)); chips.forEach(b => b.setAttribute('aria-pressed', b.dataset.t === svc)); const u = new URL(location.href); [['s', sec], ['t', svc], ['q', words ? raw : '']].forEach(([k, v]) => v ? u.searchParams.set(k, v) : u.searchParams.delete(k)); history.replaceState(history.state, '', u); };
    const reveal = (c, i) => { c.animate([{ opacity: 0, transform: 'translate3d(0,46px,0) scale(.95)' }, { opacity: 1, transform: 'none' }], { duration: 850, delay: i * 60, easing: OUT, fill: 'backwards' }); const p = $('.pj-pic', c); p.animate([{ clipPath: 'inset(100% 16% 0 16% round 140px 140px 0 0)' }, { clipPath: 'inset(0 0 0 0 round 20px)' }], { duration: 1000, delay: 50 + i * 60, easing: OUT, fill: 'backwards' }); };
    let run = 0;
    const sift = async () => {
      keep(); const id = ++run;
      if (!motion || !grid.classList.contains('in')) { cards.forEach(c => { c.hidden = !match(c); }); tell(); pill(); return; }
      cards.forEach(c => c.getAnimations({ subtree: true }).forEach(a => a.cancel()));
      const before = new Map(cards.filter(c => !c.hidden).map(c => [c, c.getBoundingClientRect()])), leave = [...before.keys()].filter(c => !match(c));
      grid.style.minHeight = grid.offsetHeight + 'px';
      leave.forEach((c, i) => c.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(0,30px,0) scale(.9)' }], { duration: 260, delay: Math.min(i, 8) * 25, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'both' }));
      if (leave.length) await new Promise(r => setTimeout(r, 260 + Math.min(leave.length, 8) * 25));
      if (id !== run) return;
      cards.forEach(c => { c.getAnimations().forEach(a => a.cancel()); c.hidden = !match(c); }); tell(); pill(); grid.style.minHeight = '';
      let n = 0; cards.filter(c => !c.hidden).forEach((c, i) => { const b = before.get(c); if (!b) return reveal(c, n++); const a = c.getBoundingClientRect(), dx = b.left - a.left, dy = b.top - a.top; if (dx || dy) c.animate([{ transform: `translate3d(${dx}px,${dy}px,0)` }, { transform: 'none' }], { duration: 700, delay: Math.min(i, 10) * 25, easing: OUT, fill: 'backwards' }); });
    };
    const setQ = v => { q.value = v; raw = v.trim(); words = norm(raw); };
    tabs.forEach(b => b.addEventListener('click', () => { if (b.dataset.s === sec) return; sec = b.dataset.s; pill(true); show(b); sift(); }));
    chips.forEach(b => b.addEventListener('click', () => { svc = b.dataset.t === svc ? '' : b.dataset.t; show(b); sift(); }));
    let t0; q.addEventListener('input', () => { x.hidden = !q.value; clearTimeout(t0); t0 = setTimeout(() => { const w = norm(q.value); if (w === words) return; raw = q.value.trim(); words = w; sift(); }, 160); });
    q.addEventListener('keydown', e => { if (e.key === 'Escape' && q.value) { e.preventDefault(); setQ(''); sift(); } });
    x.addEventListener('click', () => { setQ(''); q.focus(); sift(); });
    on.addEventListener('click', e => { const b = e.target.closest('[data-off]'); if (!b) return; const k = b.dataset.off; if (k === 's') sec = ''; if (k === 't') svc = ''; if (k === 'q') setQ(''); pill(true); sift(); });
    $$('.wf-clear').forEach(b => b.addEventListener('click', () => { sec = ''; svc = ''; setQ(''); pill(true); show(tabs[0]); show(chips[0]); sift(); }));
    cards.forEach(c => { c.hidden = !match(c); }); keep(); tell(); pill(); addEventListener('resize', () => pill());
    document.fonts?.ready.then(() => { pill(); [tabs, chips].forEach(l => { const b = l.find(x => x.getAttribute('aria-pressed') === 'true'); if (b && b !== l[0]) show(b); }); });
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
