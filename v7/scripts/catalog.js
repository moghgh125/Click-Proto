/* Products, announcements and news: one source for the home shelf, the three list pages and every detail page.
   Works in the browser (window.CM4.cat) and in tools/build.mjs (makeCatalog), so the static pages and the
   pages drawn in the browser use the same links and the same card markup.
   R is the path back to the site root: '' on root pages, '../' inside products/, announcements/, news/, contact/. */
(function (g) {
  const KEY = 'cm4-items';
  const T = { product: 'منتج', notice: 'إعلان', news: 'خبر' };
  const PL = { product: 'المنتجات', notice: 'الإعلانات', news: 'الأخبار' };
  const DIR = { product: 'products', notice: 'announcements', news: 'news' };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const when = (d, year) => { const t = new Date(d + 'T00:00:00'); return isNaN(t) ? '' : new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', year ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'long' }).format(t); };
  g.makeCatalog = (R = '', items = [], store = null) => {
    const kind = it => T[it.type] ? it.type : 'product';
    // Items published in the trial panel live in this browser only, so they open the browser-drawn page item.html
    const read = () => { if (!store) return []; try { const l = JSON.parse(store.getItem(KEY) || '[]'); return Array.isArray(l) ? l.map(i => ({ ...i, trial: true })) : []; } catch { return []; } };
    const all = () => [...read(), ...items].sort((a, b) => (b.stamp || 0) - (a.stamp || 0) || b.date.localeCompare(a.date));
    const find = id => all().find(i => i.id === id);
    const list = k => `${R}${DIR[k]}/index.html`;
    const url = it => it.trial ? `${R}item.html?id=${encodeURIComponent(it.id)}` : `${R}${DIR[kind(it)]}/${encodeURIComponent(it.id)}.html`;
    const safe = i => /^data:image\/jpeg;base64,/.test(i || '') ? esc(i) : esc(R + (/^assets\//.test(i || '') ? i : 'assets/render/ring-green.webp'));
    const card = (it, tag = 'li') => {
      const k = kind(it), u = esc(url(it)), name = `<span class="sr">: ${esc(it.title)}</span>`;
      const acts = k === 'product'
        ? `<a class="btn" href="#request" data-item="${esc(it.title)}">اطلب الآن</a><a class="link" href="${u}">التفاصيل${name}</a>`
        : `<a class="btn${k === 'news' ? ' white' : ''}" href="${u}">${k === 'news' ? 'اقرأ الخبر' : 'اقرأ الإعلان'}${name}</a>`;
      return `<${tag} data-k="${k}" data-id="${esc(it.id)}"${it.category ? ` data-c="${esc(it.category)}"` : ''} class="cd ${k}${it.fresh ? ' fresh' : ''}"><a class="cd-pic" href="${u}" tabindex="-1" aria-hidden="true"><img src="${safe(it.image)}" loading="lazy" alt=""></a><div class="cd-t"><p class="cd-k"><b>${esc(it.category || T[k])}</b><time datetime="${esc(it.date)}">${when(it.date)}</time></p><h3><a href="${u}">${esc(it.title)}</a></h3><p>${esc(it.summary)}</p><div class="acts">${acts}</div></div></${tag}>`;
    };
    return { KEY, T, PL, DIR, R, esc, when, safe, read, all, find, list, url, kind, card };
  };
  if (typeof document === 'undefined' || !g.CM4) return;
  let store = null; try { store = g.localStorage; } catch { }
  g.CM4.cat = g.makeCatalog(document.documentElement.dataset.root || '', g.CM_ITEMS || [], store);
  /* The picture of the card that was opened travels to the detail page (cross-page View Transitions, where supported) */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href$=".html"],a[href*=".html?"]'), from = a && (a.closest('.cd,.nf-t,.nl-feat,.an-row,.nz-lead') || a.closest('.sv-in')); if (!from) return;
    document.querySelectorAll('[style*="view-transition-name"]').forEach(x => { x.style.viewTransitionName = ''; });
    const own = document.querySelector('.it-pic img'); if (own) own.style.viewTransitionName = 'none';
    const pic = from.querySelector('.cd-pic img,.nf-pic img,.an-pic img,.nz-pic img') || from.closest('.nl-feat,.nz-lead')?.querySelector('img') || from.querySelector('.ly.on img'); if (pic) pic.style.viewTransitionName = 'item-pic';
  });
})(typeof window !== 'undefined' ? window : globalThis);
