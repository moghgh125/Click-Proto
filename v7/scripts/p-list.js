/* List pages, one per type (the <main> carries data-type):
   products: featured product, category filters and search (kept in the URL: ?c=&q=), grid that rearranges
   announcements: a dated list, newest first
   news: the newest story large, the rest as cards */
(() => {
  const { $, $$, motion, io } = window.CM4, cat = window.CM4.cat, { esc, when, safe, url, card, kind, all } = cat, OUT = 'cubic-bezier(.16,1,.3,1)';
  const main = $('.pl'); if (!main) return;
  const k = main.dataset.type, list = all().filter(i => kind(i) === k);
  const none = text => `<p class="nl-empty">${text}</p>`;
  const reveal = (c, i) => {
    c.animate([{ opacity: 0, transform: 'translate3d(0,50px,0) scale(.95)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: i * 80, easing: OUT, fill: 'backwards' });
    const p = $('.cd-pic', c); if (!p) return;
    p.animate([{ clipPath: 'inset(100% 18% 0 18% round 140px 140px 0 0)' }, { clipPath: 'inset(0 0 0 0 round 0)' }], { duration: 1050, delay: 60 + i * 80, easing: OUT, fill: 'backwards' });
    $('img', p).animate([{ transform: 'scale(1.3)' }, { transform: 'none' }], { duration: 1400, delay: 60 + i * 80, easing: OUT, fill: 'backwards' });
  };
  const onSight = (el, f) => new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); f(); } }), { threshold: .05 }).observe(el);

  /* ---------- Products ---------- */
  if (k === 'product') {
    const grid = $('.nl-grid'), tabs = $$('.nw-tabs button'), bar = $('.nw-tabs'), hand = $('.hand', bar), q = $('.nl-q input'), count = $('.nl-count'), empty = $('.nl-empty');
    const f = list.find(i => i.featured) || list[0];
    if (f) { $('.nl-feat').innerHTML = `<a class="nf-pic" href="${esc(url(f))}" tabindex="-1" aria-hidden="true"><img src="${safe(f.image)}" alt=""></a><div class="nf-t"><p class="cd-k"><b>منتج مميز</b><time>${when(f.date)}</time></p><h2 class="h"><a href="${esc(url(f))}">${esc(f.title)}</a></h2><p class="t">${esc(f.summary)}</p><ul>${(f.points || []).map(p => `<li>${esc(p)}</li>`).join('')}</ul><div class="acts"><a class="btn" href="#request" data-item="${esc(f.title)}">اطلب الآن</a><a class="link" href="${esc(url(f))}">التفاصيل</a></div></div>`; $('.nl-feat').classList.add('rise'); io.observe($('.nl-feat')); }
    grid.innerHTML = list.map(i => card(i)).join('');
    const cards = $$('.cd', grid), text = new Map(cards.map(c => [c, c.textContent.toLowerCase()]));
    const P = new URLSearchParams(location.search); let cat_ = P.get('c') || '', words = (P.get('q') || '').trim().toLowerCase();
    if (!tabs.some(b => b.dataset.c === cat_)) cat_ = ''; q.value = P.get('q') || '';
    const match = c => (!cat_ || c.dataset.c === cat_) && (!words || words.split(/\s+/).every(w => text.get(c).includes(w)));
    const tell = () => { const n = cards.filter(c => !c.hidden).length; count.textContent = `${cat_ || 'كل المنتجات'}: ${n}`; empty.hidden = n > 0; };
    const pill = tap => {
      const b = tabs.find(x => x.dataset.c === cat_), s = bar.style; if (!b) return;
      s.setProperty('--px', b.offsetLeft + 'px'); s.setProperty('--py', b.offsetTop + 'px'); s.setProperty('--pw', b.offsetWidth + 'px'); s.setProperty('--ph', b.offsetHeight + 'px');
      s.setProperty('--hx', b.offsetLeft + b.offsetWidth * .14 + 'px'); s.setProperty('--hy', b.offsetTop + b.offsetHeight * .72 + 'px');
      if (tap) { hand.classList.remove('tap'); void hand.offsetWidth; hand.classList.add('tap'); }
    };
    // The URL keeps the filter and the search, so a refresh or a shared link opens the same view
    const keep = () => { tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.c === cat_)); const u = new URL(location.href); cat_ ? u.searchParams.set('c', cat_) : u.searchParams.delete('c'); words ? u.searchParams.set('q', q.value.trim()) : u.searchParams.delete('q'); history.replaceState(history.state, '', u); };
    let run = 0;
    const sift = async () => {
      keep(); const id = ++run;
      if (!motion || !grid.classList.contains('in')) { cards.forEach(c => { c.hidden = !match(c); }); tell(); return; }
      cards.forEach(c => c.getAnimations({ subtree: true }).forEach(a => a.cancel()));
      const before = new Map(cards.filter(c => !c.hidden).map(c => [c, c.getBoundingClientRect()])), leave = [...before.keys()].filter(c => !match(c));
      grid.style.minHeight = grid.offsetHeight + 'px';
      leave.forEach((c, i) => c.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(0,30px,0) scale(.9)' }], { duration: 280, delay: i * 30, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'both' }));
      if (leave.length) await new Promise(r => setTimeout(r, 280 + leave.length * 30));
      if (id !== run) return;
      cards.forEach(c => { c.getAnimations().forEach(a => a.cancel()); c.hidden = !match(c); }); tell(); grid.style.minHeight = '';
      let n = 0; cards.filter(c => !c.hidden).forEach((c, i) => {
        const b = before.get(c); if (!b) return reveal(c, n++);
        const a = c.getBoundingClientRect(), dx = b.left - a.left, dy = b.top - a.top;
        if (dx || dy) c.animate([{ transform: `translate3d(${dx}px,${dy}px,0)` }, { transform: 'none' }], { duration: 750, delay: i * 30, easing: OUT, fill: 'backwards' });
      });
    };
    tabs.forEach(b => b.addEventListener('click', () => { if (b.dataset.c === cat_) return; cat_ = b.dataset.c; pill(true); sift(); }));
    let t0; q.addEventListener('input', () => { clearTimeout(t0); t0 = setTimeout(() => { const w = q.value.trim().toLowerCase(); if (w === words) return; words = w; sift(); }, 160); });
    cards.forEach(c => { c.hidden = !match(c); }); keep(); tell(); pill(); addEventListener('resize', () => pill()); document.fonts?.ready.then(() => pill());
    onSight(grid, () => { grid.classList.add('in'); if (motion) cards.filter(c => !c.hidden).forEach(reveal); setTimeout(() => pill(true), 500); });
    return;
  }

  /* ---------- Announcements ---------- */
  if (k === 'notice') {
    const ol = $('.an-list');
    if (!list.length) { ol.outerHTML = none('لا توجد إعلانات حاليًا.'); return; }
    const parts = d => { const t = new Date(d + 'T00:00:00'), f = o => new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', o).format(t); return isNaN(t) ? ['', ''] : [f({ day: 'numeric' }), f({ month: 'long', year: 'numeric' })]; };
    ol.innerHTML = list.map((i, n) => { const [d, m] = parts(i.date), u = esc(url(i)); return `<li class="an-row${n ? '' : ' first'}"><time class="an-date" datetime="${esc(i.date)}"><b>${d}</b><span>${m}</span></time><div class="an-t"><p class="an-k">إعلان${n ? '' : '<i>الأحدث</i>'}</p><h2 class="h"><a href="${u}">${esc(i.title)}</a></h2><p class="t">${esc(i.summary)}</p><a class="link" href="${u}">اقرأ الإعلان<span class="sr">: ${esc(i.title)}</span></a></div><a class="an-pic" href="${u}" tabindex="-1" aria-hidden="true"><img src="${safe(i.image)}" loading="lazy" alt=""></a></li>`; }).join('');
    const rows = $$('.an-row', ol);
    if (motion) { rows.forEach(r => r.classList.add('pre')); onSight(ol, () => rows.forEach((r, n) => setTimeout(() => r.classList.remove('pre'), n * 120))); }
    return;
  }

  /* ---------- News ---------- */
  const lead = $('.nz-lead'), grid = $('.nz .nl-grid');
  if (!list.length) { lead.outerHTML = none('لا توجد أخبار حاليًا.'); grid.remove(); return; }
  const [first, ...rest] = list, u = esc(url(first));
  lead.innerHTML = `<a class="nz-pic" href="${u}" tabindex="-1" aria-hidden="true"><img src="${safe(first.image)}" alt=""></a><div class="nz-t"><p class="cd-k"><b>الأحدث</b><time datetime="${esc(first.date)}">${when(first.date, true)}</time></p><h2 class="h"><a href="${u}">${esc(first.title)}</a></h2><p class="t">${esc(first.summary)}</p><a class="btn white" href="${u}">اقرأ الخبر<span class="sr">: ${esc(first.title)}</span></a></div>`;
  lead.classList.add('rise'); io.observe(lead);
  if (!rest.length) { grid.remove(); return; }
  grid.innerHTML = rest.map(i => card(i)).join('');
  if (motion) { grid.classList.add('wait'); onSight(grid, () => { grid.classList.remove('wait'); $$('.cd', grid).forEach(reveal); }); }
})();
