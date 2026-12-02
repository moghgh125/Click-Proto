/* Products, notices and news: one source for the home shelf, the listing page and the item page.
   Items come from data/items.js plus anything published in the trial panel (kept in this browser). */
window.CM4.cat = (() => {
  const KEY = 'cm4-items', T = { product: 'منتج', notice: 'تعميم', news: 'خبر' }, PL = { product: 'المنتجات', notice: 'التعاميم', news: 'الأخبار' };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const when = (d, year) => { const t = new Date(d + 'T00:00:00'); return isNaN(t) ? '' : new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', year ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'long' }).format(t); };
  const safe = i => /^(assets\/|data:image\/jpeg;base64,)/.test(i || '') ? esc(i) : 'assets/render/ring-green.webp';
  const read = () => { try { const l = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(l) ? l : []; } catch { return []; } };
  const all = () => [...read(), ...(window.CM_ITEMS || [])].sort((a, b) => (b.stamp || 0) - (a.stamp || 0) || b.date.localeCompare(a.date));
  const find = id => all().find(i => i.id === id);
  const url = it => 'item.html?id=' + encodeURIComponent(it.id);
  const kind = it => T[it.type] ? it.type : 'product';
  const card = (it, tag = 'li') => {
    const k = kind(it), u = esc(url(it)), name = `<span class="sr">: ${esc(it.title)}</span>`;
    const acts = k === 'product'
      ? `<a class="btn" href="#request" data-item="${esc(it.title)}">اطلب الآن</a><a class="link" href="${u}">التفاصيل${name}</a>`
      : `<a class="btn${k === 'news' ? ' white' : ''}" href="${u}">اقرأ المزيد${name}</a>`;
    return `<${tag} data-k="${k}" data-id="${esc(it.id)}" class="cd ${k}${it.fresh ? ' fresh' : ''}"><a class="cd-pic" href="${u}" tabindex="-1" aria-hidden="true"><img src="${safe(it.image)}" loading="lazy" alt=""></a><div class="cd-t"><p class="cd-k"><b>${T[k]}</b><time datetime="${esc(it.date)}">${when(it.date)}</time></p><h3><a href="${u}">${esc(it.title)}</a></h3><p>${esc(it.summary)}</p><div class="acts">${acts}</div></div></${tag}>`;
  };
  /* The picture of the card that was opened travels to the item page (cross-page View Transitions, where supported) */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="item.html"]'); if (!a) return;
    document.querySelectorAll('[style*="view-transition-name"]').forEach(x => { x.style.viewTransitionName = ''; });
    const own = document.querySelector('.it-pic img'); if (own) own.style.viewTransitionName = 'none';
    const pic = a.closest('.cd')?.querySelector('.cd-pic img') || a.closest('article,.sv-in')?.querySelector('.ly.on img'); if (pic) pic.style.viewTransitionName = 'item-pic';
  });
  return { KEY, T, PL, esc, when, safe, read, all, find, url, kind, card };
})();
