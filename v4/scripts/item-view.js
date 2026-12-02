/* The detail page of one product, announcement or news item, as HTML.
   Used by tools/build.mjs to write products/<id>.html, announcements/<id>.html and news/<id>.html,
   and by item.html for items published in the trial panel (which exist in one browser only). */
(function (g) {
  g.itemView = (it, cat, cur) => {
    const { T, PL, R, esc, when, safe, url, list, kind, card, all } = cat, k = kind(it), lead = it.body || it.summary;
    const steps = [['ترسل طلبك', 'من هذه الصفحة أو عبر واتساب، في دقيقة.'], ['نتواصل معك', 'نفهم احتياجك ونجيب عن أسئلتك.'], ['نرسل العرض', 'مع خطة واضحة وموعد للبدء.']];
    const other = all().filter(i => i.id !== it.id && kind(i) === k).slice(0, 3);
    const more = { product: 'منتجات أخرى', notice: 'إعلانات أخرى', news: 'أخبار أخرى' }[k], allOf = { product: 'كل المنتجات', notice: 'كل الإعلانات', news: 'كل الأخبار' }[k];
    const acts = k === 'product'
      ? `<a class="btn" href="#request" data-item="${esc(it.title)}">اطلب الآن</a><a class="link" href="#how">كيف تبدأ</a>`
      : `<a class="btn" href="#request">اسألنا عنه</a>`;
    const body = k === 'product'
      ? `<div class="ib-grid"><div class="ib-about rise"><h2 class="h">عن المنتج</h2><p class="ib-lead">${esc(lead)}</p></div>${(it.points || []).length ? `<div class="ib-inc rise"><h2 class="h">ما يشمله</h2><ul class="chk">${it.points.map(p => `<li><i aria-hidden="true"></i>${esc(p)}</li>`).join('')}</ul></div>` : ''}</div>
    <div class="ib-steps" id="how"><h2 class="h rise">كيف تبدأ</h2><ol class="steps">${steps.map(([a, b], n) => `<li><b aria-hidden="true">${n + 1}</b><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol><div class="acts rise"><a class="btn" href="#request" data-item="${esc(it.title)}">اطلب الآن</a></div></div>`
      : `<div class="ib-article rise"><p class="ib-lead">${esc(lead)}</p><p class="ib-note">لديك سؤال عن هذا ${k === 'notice' ? 'الإعلان' : 'الخبر'}؟ <a class="link" href="#request">تواصل معنا</a></p></div>`;
    return `<article class="it" data-type="${k}" data-id="${esc(it.id)}">
  <section class="it-hero">
    <div class="wrap it-in">
      <div class="it-copy">
        <nav class="crumb" aria-label="مسار الصفحة"><a href="${R}index.html">الرئيسية</a><span aria-hidden="true">/</span><a href="${list(k)}">${PL[k]}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(it.title)}</span></nav>
        <p class="it-k"><b>${esc(it.category || T[k])}</b><time datetime="${esc(it.date)}">${when(it.date, true)}</time></p>
        <h1 class="d"><span class="mk"><span class="it-title">${esc(it.title)}</span></span></h1>
        <p class="it-sum">${esc(it.summary)}</p>
        <div class="acts it-acts">${acts}</div>
        <div class="it-share"><span>شارك</span><a class="sh sh-wa" href="https://wa.me/" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.8Z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 1a4 4 0 0 1-2-2l1-1-1-2Z"/></svg>واتساب</a><button type="button" class="sh sh-copy"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/></svg><span>نسخ الرابط</span></button></div>
      </div>
      <div class="it-art" aria-hidden="true">
        <i class="it-sh"></i>
        <figure class="it-pic"><img src="${safe(it.image)}" alt=""></figure>
        <p class="push"><img src="${R}assets/fav.svg" width="326" height="327" alt=""><span><b>${T[k]} جديد</b><time>${when(it.date)}</time></span></p>
        <span class="hand"><i class="rip"></i>${cur}</span>
      </div>
    </div>
  </section>
  <section class="it-body wrap">
    ${body}
  </section>
  ${other.length ? `<section class="it-more wrap" aria-labelledby="moreT"><div class="it-more-h"><h2 id="moreT" class="h">${more}</h2><a class="link" href="${list(k)}">${allOf}</a></div><ul class="nl-grid rise">${other.map(i => card(i)).join('')}</ul></section>` : ''}
</article>`;
  };
})(typeof window !== 'undefined' ? window : globalThis);
