/* جديدنا page: notice strip, featured product, filters (with ?t=), search, and a grid that rearranges instead of blinking */
(() => {
  const { $, $$, motion, io } = window.CM4, { T, PL, esc, when, safe, all, url, card } = window.CM4.cat, OUT = 'cubic-bezier(.16,1,.3,1)';
  const list = all(), grid = $('.nl-grid'), tabs = $$('.nw-tabs button'), bar = $('.nw-tabs'), hand = $('.hand', bar), q = $('.nl-q input'), count = $('.nl-count'), empty = $('.nl-empty');
  let type = new URLSearchParams(location.search).get('t') || ''; if (!T[type]) type = '';
  let words = '';

  /* Notice strip: the newest notice */
  const n = list.find(i => i.type === 'notice'), strip = $('.nw-notice');
  strip.hidden = !n; if (n) { $('a', strip).textContent = n.title; $('a', strip).href = url(n); $('time', strip).textContent = when(n.date); }

  /* Featured product */
  const f = list.find(i => i.featured) || list.find(i => i.type === 'product');
  if (f) $('.nl-feat').innerHTML = `<a class="nf-pic" href="${esc(url(f))}" tabindex="-1" aria-hidden="true"><img src="${safe(f.image)}" alt=""></a><div class="nf-t"><p class="cd-k"><b>منتج مميز</b><time>${when(f.date)}</time></p><h2 class="h"><a href="${esc(url(f))}">${esc(f.title)}</a></h2><p class="t">${esc(f.summary)}</p><ul>${(f.points || []).map(p => `<li>${esc(p)}</li>`).join('')}</ul><div class="acts"><a class="btn" href="#request" data-item="${esc(f.title)}">اطلب الآن</a><a class="link" href="${esc(url(f))}">التفاصيل</a></div></div>`;
  const feat = $('.nl-feat'); feat.classList.add('rise'); io.observe(feat);

  /* Grid */
  grid.innerHTML = list.map(i => card(i)).join('');
  const cards = $$('.cd', grid), text = new Map(cards.map(c => [c, c.textContent.toLowerCase()]));
  const match = c => (!type || c.dataset.k === type) && (!words || words.split(/\s+/).every(w => text.get(c).includes(w)));
  const tell = () => { const k = cards.filter(c => !c.hidden).length; count.textContent = `${type ? PL[type] : 'كل الجديد'}: ${k}`; empty.hidden = k > 0; };
  const pill = tap => {
    const b = tabs.find(x => x.dataset.t === type), s = bar.style; if (!b) return;
    s.setProperty('--px', b.offsetLeft + 'px'); s.setProperty('--py', b.offsetTop + 'px'); s.setProperty('--pw', b.offsetWidth + 'px'); s.setProperty('--ph', b.offsetHeight + 'px');
    s.setProperty('--hx', b.offsetLeft + b.offsetWidth * .14 + 'px'); s.setProperty('--hy', b.offsetTop + b.offsetHeight * .72 + 'px');
    if (tap) { hand.classList.remove('tap'); void hand.offsetWidth; hand.classList.add('tap'); }
  };
  const mark = () => { tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.t === type)); const u = new URL(location.href); type ? u.searchParams.set('t', type) : u.searchParams.delete('t'); history.replaceState(null, '', u); };
  const reveal = (c, i) => {
    c.animate([{ opacity: 0, transform: 'translate3d(0,50px,0) scale(.95)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: i * 80, easing: OUT, fill: 'backwards' });
    const p = $('.cd-pic', c); p.animate([{ clipPath: 'inset(100% 18% 0 18% round 140px 140px 0 0)' }, { clipPath: 'inset(0 0 0 0 round 0)' }], { duration: 1050, delay: 60 + i * 80, easing: OUT, fill: 'backwards' });
    $('img', p).animate([{ transform: 'scale(1.3)' }, { transform: 'none' }], { duration: 1400, delay: 60 + i * 80, easing: OUT, fill: 'backwards' });
  };
  let run = 0;
  const sift = async () => {
    mark(); const id = ++run;
    if (!motion || !grid.classList.contains('in')) { cards.forEach(c => { c.hidden = !match(c); }); tell(); return; }
    cards.forEach(c => c.getAnimations({ subtree: true }).forEach(a => a.cancel()));
    const before = new Map(cards.filter(c => !c.hidden).map(c => [c, c.getBoundingClientRect()])), leave = [...before.keys()].filter(c => !match(c));
    grid.style.minHeight = grid.offsetHeight + 'px';
    leave.forEach((c, i) => c.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(0,30px,0) scale(.9)' }], { duration: 280, delay: i * 30, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'both' }));
    if (leave.length) await new Promise(r => setTimeout(r, 280 + leave.length * 30));
    if (id !== run) return;
    cards.forEach(c => { c.getAnimations().forEach(a => a.cancel()); c.hidden = !match(c); }); tell(); grid.style.minHeight = '';
    let k = 0; cards.filter(c => !c.hidden).forEach((c, i) => {
      const b = before.get(c); if (!b) return reveal(c, k++);
      const a = c.getBoundingClientRect(), dx = b.left - a.left, dy = b.top - a.top;
      if (dx || dy) c.animate([{ transform: `translate3d(${dx}px,${dy}px,0)` }, { transform: 'none' }], { duration: 750, delay: i * 30, easing: OUT, fill: 'backwards' });
    });
  };
  tabs.forEach(b => b.addEventListener('click', () => { if (b.dataset.t === type) return; type = b.dataset.t; pill(true); sift(); }));
  let t0; q.addEventListener('input', () => { clearTimeout(t0); t0 = setTimeout(() => { const w = q.value.trim().toLowerCase(); if (w === words) return; words = w; sift(); }, 160); });
  cards.forEach(c => { c.hidden = !match(c); }); mark(); tell(); pill(); addEventListener('resize', () => pill()); document.fonts?.ready.then(() => pill());

  /* First sight */
  new IntersectionObserver((es, o) => es.forEach(e => { if (!e.isIntersecting) return; o.disconnect(); grid.classList.add('in'); if (motion) cards.filter(c => !c.hidden).forEach(reveal); setTimeout(() => pill(true), 500); }), { threshold: .05 }).observe(grid);
})();
