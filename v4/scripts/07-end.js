/* 07 Order form. Front end only: nothing is sent anywhere */
(() => {
  const { $, $$, go, topOf, motion } = window.CM4, f = $('.rq'); if (!f) return;
  const el = f.elements, ok = $('.rq-ok');
  const items = () => { let l = []; try { l = JSON.parse(localStorage.getItem('cm4-items') || '[]'); } catch { } return [...(Array.isArray(l) ? l : []), ...(window.CM_ITEMS || [])].filter(i => i.type === 'product').map(i => i.title); };
  const fill = v => { const l = items(); if (v && !l.includes(v)) l.unshift(v); el.product.replaceChildren(...l.map(t => new Option(t, t))); if (v) el.product.value = v; };
  const sync = () => $$('[data-for]', f).forEach(x => { x.hidden = x.dataset.for !== el.kind.value; });
  const open = () => { f.hidden = false; ok.hidden = true; sync(); };
  f.addEventListener('change', sync); fill(); sync();
  // An item page can open the form on its own product
  const pre = window.CM4.orderPreset; if (pre && pre.item) { el.kind.value = 'منتج'; fill(pre.item); sync(); }
  if (pre && pre.service) { el.kind.value = 'مشروع'; el.service.value = pre.service; sync(); }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href="#request"]'); if (!a) return; e.preventDefault();
    if (a.dataset.item) { el.kind.value = 'منتج'; fill(a.dataset.item); } else { el.kind.value = 'مشروع'; if (a.dataset.ask) el.service.value = a.dataset.ask; }
    open(); $$('dialog[open]').forEach(d => d.close()); go(topOf($('#request')) - innerHeight * .16); setTimeout(() => el.name.focus({ preventScroll: true }), motion ? 1100 : 0);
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
