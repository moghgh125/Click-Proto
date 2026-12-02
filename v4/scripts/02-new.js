/* 02 Products and announcements: shop window, shelf, detail dialog, publishing trial */
(() => {
  const { $, $$, motion, go, topOf, scenes } = window.CM4, nw = $('#new'); if (!nw) return;
  const KEY = 'cm4-items', base = window.CM_ITEMS || [], T = { product: 'منتج', notice: 'تعميم', news: 'خبر' };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const when = d => { const t = new Date(d + 'T00:00:00'); return isNaN(t) ? '' : new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'long' }).format(t); };
  const read = () => { try { const l = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(l) ? l : []; } catch { return []; } };
  const safe = i => /^(assets\/|data:image\/jpeg;base64,)/.test(i) ? esc(i) : 'assets/render/ring-green.webp';
  let mine = read(), type = '';
  const all = () => [...mine, ...base].sort((a, b) => (b.stamp || 0) - (a.stamp || 0) || b.date.localeCompare(a.date));
  const card = (it, tag = 'li') => {
    const k = T[it.type] ? it.type : 'product';
    const acts = k === 'product'
      ? `<a class="btn" href="#request" data-item="${esc(it.title)}">اطلب الآن</a><button type="button" class="link" data-open="${esc(it.id)}">التفاصيل<span class="sr">: ${esc(it.title)}</span></button>`
      : `<button type="button" class="btn${k === 'news' ? ' white' : ''}" data-open="${esc(it.id)}">اقرأ المزيد<span class="sr">: ${esc(it.title)}</span></button>`;
    return `<${tag} data-k="${k}" class="cd ${k}${it.fresh ? ' fresh' : ''}"><div class="cd-pic"><img src="${safe(it.image)}" loading="lazy" alt=""></div><div class="cd-t"><p class="cd-k"><b>${T[k]}</b><time>${when(it.date)}</time></p><h3>${esc(it.title)}</h3><p>${esc(it.summary)}</p><div class="acts">${acts}</div></div></${tag}>`;
  };
  const shelf = $('.nw-shelf', nw), sn = $('.nw-sn', nw), tabs = $$('.nw-tabs button', nw), prev = $('.prev', nw), next = $('.next', nw);
  const edge = () => { const x = Math.abs(shelf.scrollLeft), m = shelf.scrollWidth - shelf.clientWidth - 4; prev.disabled = x < 4; next.disabled = x >= m; };
  let stage, shown = [];
  const TINT = ['#E9F0DD', '#F1E9DF', '#EFEDE8'];
  /* Scenes: the featured product, then the two newest entries of any kind */
  const pick = l => { const f = l.find(i => i.featured) || l.find(i => i.type === 'product') || l[0]; return [f, ...l.filter(i => i !== f).slice(0, 2)]; };
  const colours = () => shown.map((i, k) => i.type === 'notice' ? { bg: '#8FB955', green: true } : i.type === 'news' ? { bg: '#272E4A', ink: 'light' } : { bg: TINT[k % 3] });
  const window3 = l => {
    shown = pick(l);
    $('.sv-list', sn).innerHTML = shown.map((i, k) => `<article class="${k ? '' : 'on'}"><h3 class="d">${esc(i.title)}</h3><p>${esc(i.summary)}</p><ul>${(i.points || []).map(p => `<li>${esc(p)}</li>`).join('')}</ul><div class="acts">${i.type === 'product' ? `<a class="btn" href="#request" data-item="${esc(i.title)}">اطلب الآن</a><button type="button" class="link" data-open="${esc(i.id)}">التفاصيل</button>` : `<button type="button" class="btn${i.type === 'news' ? ' white' : ''}" data-open="${esc(i.id)}">اقرأ المزيد</button>`}</div></article>`).join('');
    $('.mf', sn).innerHTML = shown.map((i, k) => `<div class="ly${k ? '' : ' on'}"><img src="${safe(i.image)}" alt=""></div>`).join('');
    $('.nw-st', sn).innerHTML = shown.map((i, k) => `<div class="st${k ? '' : ' on'}"><p class="push"><img src="assets/fav.svg" width="326" height="327" alt=""><span><b>${T[i.type]} جديد</b>${when(i.date)}</span></p></div>`).join('');
    $('.sv-nav', sn).innerHTML = shown.map(i => `<li><button type="button">${esc(i.title)}</button></li>`).join('');
    if (stage) stage.refresh(); else stage = scenes(sn, colours, nw);
  };
  const match = c => !type || c.dataset.k === type;
  const draw = () => {
    const l = all(), n = l.find(i => i.type === 'notice'), strip = $('.nw-notice', nw);
    strip.hidden = !n; if (n) { $('a', strip).textContent = n.title; $('a', strip).dataset.open = n.id; $('time', strip).textContent = when(n.date); }
    shelf.innerHTML = l.map(i => card(i)).join(''); $$('.cd', shelf).forEach(c => { c.hidden = !match(c); }); shelf.style.minHeight = ''; shelf.scrollTo({ left: 0, behavior: 'instant' }); edge();
  };
  window3(all()); draw();
  shelf.addEventListener('scroll', edge, { passive: true }); addEventListener('resize', edge);
  const step = d => shelf.scrollBy({ left: -d * (($('.cd', shelf) || shelf).offsetWidth + 24), behavior: motion ? 'smooth' : 'auto' });
  prev.addEventListener('click', () => step(-1)); next.addEventListener('click', () => step(1));
  /* Filters: a pill slides to the chosen tab, the cursor taps it, and the cards rearrange instead of blinking */
  const bar = $('.nw-tabs', nw), hand = $('.hand', bar), OUT = 'cubic-bezier(.16,1,.3,1)'; let run = 0;
  const pill = tap => {
    const b = tabs.find(x => x.dataset.t === type), s = bar.style; if (!b) return;
    s.setProperty('--px', b.offsetLeft + 'px'); s.setProperty('--py', b.offsetTop + 'px'); s.setProperty('--pw', b.offsetWidth + 'px'); s.setProperty('--ph', b.offsetHeight + 'px');
    s.setProperty('--hx', b.offsetLeft + b.offsetWidth * .14 + 'px'); s.setProperty('--hy', b.offsetTop + b.offsetHeight * .72 + 'px');
    if (tap) { hand.classList.remove('tap'); void hand.offsetWidth; hand.classList.add('tap'); }
  };
  const mark = t => { type = t; tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)); };
  const reveal = (c, i) => {
    c.animate([{ opacity: 0, transform: 'translate3d(-90px,40px,0) rotate(-3deg) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 950, delay: i * 95, easing: OUT, fill: 'backwards' });
    const p = $('.cd-pic', c); p.animate([{ clipPath: 'inset(100% 18% 0 18% round 140px 140px 0 0)' }, { clipPath: 'inset(0 0 0 0 round 0)' }], { duration: 1100, delay: 80 + i * 95, easing: OUT, fill: 'backwards' });
    $('img', p).animate([{ transform: 'scale(1.3)' }, { transform: 'none' }], { duration: 1500, delay: 80 + i * 95, easing: OUT, fill: 'backwards' });
    [...$('.cd-t', c).children].forEach((x, q) => x.animate([{ opacity: 0, transform: 'translate3d(0,18px,0)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 260 + i * 95 + q * 60, easing: OUT, fill: 'backwards' }));
  };
  /* filter(t): redraw at once (after publishing). sift(t): animated change of tab */
  const filter = t => { run++; mark(t); draw(); pill(); };
  const sift = async t => {
    if (t === type) return; mark(t); pill(true); const id = ++run;
    if (!motion || !shelf.classList.contains('in')) { draw(); return; }
    const cards = $$('.cd', shelf); cards.forEach(c => { c.classList.remove('fresh'); c.getAnimations({ subtree: true }).forEach(a => a.cancel()); });
    shelf.style.minHeight = shelf.offsetHeight + 'px';
    const before = new Map(cards.filter(c => !c.hidden).map(c => [c, c.getBoundingClientRect()])), leave = [...before.keys()].filter(c => !match(c));
    leave.forEach((c, i) => c.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(0,30px,0) scale(.88)' }], { duration: 300, delay: i * 35, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'both' }));
    if (leave.length) await new Promise(r => setTimeout(r, 300 + leave.length * 35));
    if (id !== run) return;
    cards.forEach(c => { c.getAnimations().forEach(a => a.cancel()); c.hidden = !match(c); }); shelf.scrollTo({ left: 0, behavior: 'instant' }); edge();
    let q = 0; cards.filter(c => !c.hidden).forEach((c, i) => {
      const b = before.get(c); if (!b) return reveal(c, q++);
      const a = c.getBoundingClientRect(), dx = b.left - a.left, dy = b.top - a.top;
      if (dx || dy) c.animate([{ transform: `translate3d(${dx}px,${dy}px,0)` }, { transform: 'none' }], { duration: 800, delay: i * 40, easing: OUT, fill: 'backwards' });
    });
  };
  tabs.forEach(b => b.addEventListener('click', () => sift(b.dataset.t)));
  pill(); addEventListener('resize', () => pill()); document.fonts?.ready.then(() => pill());
  /* First sight of the shelf */
  new IntersectionObserver((es, o) => es.forEach(e => { if (!e.isIntersecting) return; o.disconnect(); shelf.classList.add('in'); if (!motion) return; $$('.cd', shelf).filter(c => !c.hidden).forEach(reveal); bar.animate([{ opacity: 0, transform: 'translate3d(0,24px,0)' }, { opacity: 1, transform: 'none' }], { duration: 800, easing: OUT }); setTimeout(() => pill(true), 700); }), { threshold: .12 }).observe(shelf);

  /* Dialogs */
  const dlI = $('.dl-item', nw), dlP = $('.dl-pub', nw), form = $('.pb', nw), view = $('.pb-card', nw), toast = $('.toast', nw), el = form.elements;
  $$('.dl', nw).forEach(d => { $('.x', d).addEventListener('click', () => d.close()); d.addEventListener('click', e => { if (e.target === d || e.target.closest('a[href="#request"]')) d.close(); }); });
  nw.addEventListener('click', e => {
    const b = e.target.closest('[data-open]'); if (!b) return; e.preventDefault(); const it = all().find(i => i.id === b.dataset.open); if (!it) return;
    $('.dl-body', dlI).innerHTML = `<figure><img src="${safe(it.image)}" alt=""></figure><div><p class="cd-k"><b>${T[it.type]}</b><time>${when(it.date)}</time></p><h2 class="h" id="dlT">${esc(it.title)}</h2><p>${esc(it.body || it.summary)}</p>${(it.points || []).length ? `<ul>${it.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}<a class="btn" href="#request" data-item="${esc(it.title)}">${it.type === 'product' ? 'اطلب الآن' : 'اسأل عنه'}</a></div>`;
    dlI.showModal();
  });

  /* Publishing panel: a front-end trial, stored in this browser only */
  let pic = ''; const stock = { product: 'assets/gen/counter.webp', notice: 'assets/gen/megaphone.webp', news: 'assets/photo/office.webp' };
  const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  const draft = () => ({ id: 'x', type: el.type.value, date: today(), image: pic || stock[el.type.value], title: el.title.value.trim() || 'العنوان يظهر هنا', summary: el.summary.value.trim() || 'السطر التعريفي يظهر هنا.', body: el.body.value.trim(), points: [] });
  const preview = () => { view.innerHTML = card(draft(), 'div'); view.inert = true; };
  const bad = n => { const x = el[n], b = !x.value.trim(), l = x.closest('.fd'); l.classList.toggle('bad', b); $('em', l).hidden = !b; x.setAttribute('aria-invalid', b); return b; };
  let timer; const say = t => { toast.textContent = t; toast.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => toast.classList.remove('on'), 3200); };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mine)); return true; } catch { return false; } };
  form.addEventListener('input', e => { preview(); if (e.target.getAttribute('aria-invalid') === 'true') bad(e.target.name); });
  el.image.addEventListener('change', async () => {
    pic = ''; const f = el.image.files[0]; $('.file b', form).textContent = f ? f.name : 'اختر صورة من جهازك';
    if (f) try { const b = await createImageBitmap(f), k = Math.min(1, 900 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); pic = c.toDataURL('image/jpeg', .8); } catch { el.image.value = ''; say('تعذّر فتح الصورة. جرّب صورة أخرى.'); }
    preview();
  });
  const openPub = () => { $('[data-clear]', form).hidden = !mine.length; preview(); dlP.showModal(); };
  /* The visible button was removed. For a demo, open the panel with index.html#publish */
  const viaHash = () => { if (location.hash === '#publish') { openPub(); history.replaceState(null, '', location.pathname); } };
  addEventListener('hashchange', viaHash); viaHash();
  form.addEventListener('submit', e => {
    e.preventDefault(); const a = bad('title'), b = bad('summary'); if (a || b) return (a ? el.title : el.summary).focus();
    const it = { ...draft(), id: 'm' + Date.now(), stamp: Date.now() }; mine.unshift(it); const kept = save();
    dlP.close(); form.reset(); pic = ''; $('.file b', form).textContent = 'اختر صورة من جهازك'; it.fresh = true; window3(all()); filter(''); delete it.fresh;
    go(topOf($('.nw-bar', nw)) - innerHeight * .16); say(kept ? 'نُشر، ويظهر الآن في الواجهة' : 'نُشر مؤقتًا: الصورة أكبر من مساحة التجربة');
  });
  $('[data-clear]', form).addEventListener('click', () => { mine = []; save(); dlP.close(); window3(all()); filter(''); say('حُذف المحتوى التجريبي'); });
})();
