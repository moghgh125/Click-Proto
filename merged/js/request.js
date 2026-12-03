/* 09 Request form (V4 07-end.js). Front end only: nothing is sent anywhere.
   Any "#request" button on the page opens the form on its own service (data-ask) or product (data-item). */
(() => {
  const { $, $$, go, topOf, motion } = window.CM, f = $('.rq'); if (!f) return;
  const el = f.elements, ok = $('.rq-ok');
  const items = () => (window.CM_ITEMS || []).filter(i => i.type === 'product').map(i => i.title);
  const fill = v => { const l = items(); if (v && !l.includes(v)) l.unshift(v); el.product.replaceChildren(...l.map(t => new Option(t, t))); if (v) el.product.value = v; };
  const sync = () => $$('[data-for]', f).forEach(x => { x.hidden = x.dataset.for !== el.kind.value; });
  const open = () => { f.hidden = false; ok.hidden = true; sync(); };
  f.addEventListener('change', sync); fill(); sync();
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href="#request"]'); if (!a || !(a.dataset.item || a.dataset.ask)) return; e.preventDefault();
    if (a.dataset.item) { el.kind.value = 'منتج'; fill(a.dataset.item); } else { el.kind.value = 'مشروع'; el.service.value = a.dataset.ask; }
    open(); go(topOf($('.rq-box')) - innerHeight * .12); setTimeout(() => el.name.focus({ preventScroll: true }), motion ? 1100 : 0);
  });
  const good = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || /^\+?[\d\s()-]{8,18}$/.test(v.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  const bad = n => { const x = el[n], v = x.value.trim(), b = n === 'name' ? !v : !good(v), l = x.closest('.fd'); l.classList.toggle('bad', b); $('em', l).hidden = !b; x.setAttribute('aria-invalid', b); return b; };
  ['name', 'contact'].forEach(n => el[n].addEventListener('input', () => el[n].getAttribute('aria-invalid') === 'true' && bad(n)));
  f.addEventListener('submit', e => {
    e.preventDefault(); const a = bad('name'), b = bad('contact'); if (a || b) return el[a ? 'name' : 'contact'].focus();
    const rows = [['الطلب', el.kind.value], ['الخدمة', el.kind.value === 'مشروع' ? el.service.value || 'لم أحدد بعد' : ''], ['المنتج', el.kind.value === 'منتج' ? el.product.value : ''], ['الاسم', el.name.value.trim()], ['التواصل', el.contact.value.trim()], ['الاحتياج', el.note.value.trim()]].filter(r => r[1]);
    $('dl', ok).replaceChildren(...rows.map(([k, v]) => { const d = document.createElement('div'), t = document.createElement('dt'), x = document.createElement('dd'); t.textContent = k; x.textContent = v; x.dir = 'auto'; x.style.textAlign = 'right'; d.append(t, x); return d; }));
    f.hidden = true; ok.hidden = false; ok.focus({ preventScroll: true });
  });
  $('.btn', ok).addEventListener('click', () => { f.reset(); fill(); open(); el.name.focus(); });
})();
