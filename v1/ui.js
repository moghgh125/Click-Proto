// Sample interfaces (illustrative). Replace with real project screenshots later.
const UI = (() => {
  const sk = (c = 'm') => `<div class="sk ${c}"></div>`;
  const av = c => `<span class="av" style="--c:${c}"></span>`;
  const N = '#272E4A', G = '#8FB955', M = '#9AA3B8';
  const bottle = (a, b) => `<svg viewBox="0 0 64 78"><rect x="24" y="2" width="16" height="14" rx="3" fill="${b}"/><rect x="10" y="18" width="44" height="58" rx="12" fill="${a}"/><rect x="18" y="40" width="28" height="18" rx="4" fill="#fff" opacity=".85"/></svg>`;
  const bag = (a, b) => `<svg viewBox="0 0 64 78"><path d="M20 30V20a12 12 0 0 1 24 0v10" fill="none" stroke="${b}" stroke-width="5"/><path d="M8 28h48l5 46H3z" fill="${a}"/></svg>`;
  const jar = (a, b) => `<svg viewBox="0 0 64 78"><rect x="8" y="14" width="48" height="16" rx="6" fill="${b}"/><rect x="4" y="30" width="56" height="44" rx="14" fill="${a}"/><circle cx="32" cy="52" r="11" fill="#fff" opacity=".85"/></svg>`;
  const prod = (art, bg, name) => `<div class="card"><div class="prod" style="--bg:${bg}">${art}</div><b>${name}</b>${sk('s')}<div class="cta">أضف للسلة</div></div>`;
  const side = `<div class="side"><i></i><i class="on"></i><i></i><i></i><i></i><i></i></div>`;
  const win = body => `<div class="browser"><div class="bar"><i></i><i></i><i></i></div><div style="position:absolute;inset:52px 0 0">${body}</div></div>`;

  const chart = `<svg viewBox="0 0 320 150" preserveAspectRatio="none" style="width:100%;height:100%;min-height:90px"><path d="M0 140C50 130 70 90 110 96s60 24 100-20 60-50 110-62v136H0z" fill="#E6F0D6"/><path d="M0 140C50 130 70 90 110 96s60 24 100-20 60-50 110-62" fill="none" stroke="${G}" stroke-width="5" stroke-linecap="round"/></svg>`;

  const dashboard = `<div class="u dash">${side}<div class="mainp"><div class="hd">مرحباً بك <i></i></div>
    <div class="g3">${['الطلبات', 'المواعيد', 'العملاء'].map(t => `<div class="card"><span class="ico"></span><b>${t}</b>${sk('m')}</div>`).join('')}</div>
    <div class="g2"><div class="card"><b>آخر الطلبات</b>${[N, G, M].map(c => `<div class="fl">${av(c)}<div>${sk('m')}${sk('s')}</div></div>`).join('')}</div><div class="card" style="grid-template-rows:auto 1fr"><b>النمو</b>${chart}</div></div></div></div>`;

  const shopApp = `<div class="u app"><h4>متجرك</h4><div class="prod" style="--bg:${G};height:130px">${bottle(N, '#fff')}</div><b>عطر العود</b>${sk('s')}<div class="slots"><span class="on">50 مل</span><span>100 مل</span></div><div class="cta" style="background:${N};color:#fff">أضف للسلة</div></div>`;

  const recruitment = {
    bg: '#8FB955',
    web: `<div class="u dash">${side}<div class="mainp"><div class="hd">السير الذاتية <i></i></div><div class="fl"><span class="pill">متاحة</span><span class="pill n">محجوزة</span><span class="pill n">الكل</span></div>
      <div class="g3" style="grid-auto-rows:1fr">${[N, G, M, G, M, N].map((c, i) => `<div class="card"><div class="fl">${av(c)}<div>${sk('m')}${sk('s')}</div></div><span class="pill ${i % 3 === 2 ? 'n' : ''}" style="justify-self:start">${i % 3 === 2 ? 'محجوزة' : 'متاحة'}</span><div class="cta">عرض السيرة</div></div>`).join('')}</div></div></div>`,
    app: `<div class="u app"><h4>متابعة الطلب</h4><div class="card"><div class="fl">${av(N)}<div>${sk('m')}${sk('s')}</div></div></div><div class="steps"><div class="ok"><i></i>العقد</div><div class="ok"><i></i>التفويض</div><div class="ok"><i></i>التأشيرة</div><div><i></i>التذكرة</div><div><i></i>الوصول</div></div><div class="cta">تواصل مع المكتب</div></div>`
  };
  const slots = ['', 'a', '', 'b', '', 'c', '', 'b', '', 'a', '', 'b', 'a', '', '', 'b', '', '', 'c', '', '', 'a', '', '', 'b', 'a', '', 'b', '', ''];
  const clinic = {
    bg: '#F3F8EA',
    web: `<div class="u dash">${side}<div class="mainp" style="grid-template-rows:auto auto 1fr"><div class="hd">مواعيد العيادات <i></i></div><div class="cal" style="font-weight:700;text-align:center">${['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'].map(d => `<span>${d}</span>`).join('')}</div><div class="cal" style="align-content:start;gap:12px">${slots.map(s => `<b class="${s}" style="height:58px"></b>`).join('')}</div></div></div>`,
    app: `<div class="u app"><h4>احجز موعدك</h4><div class="card"><div class="fl">${av(G)}<div><b>طبيب الأسنان</b>${sk('s')}</div></div></div><div class="days"><span>12</span><span class="on">13</span><span>14</span><span>15</span></div><div class="slots"><span>4:00</span><span class="on">4:30</span><span>5:00</span><span>5:30</span><span>6:00</span><span>6:30</span></div><div class="cta">تأكيد الموعد</div></div>`
  };
  const store = {
    bg: '#272E4A',
    web: `<div class="u" style="padding:24px 28px;gap:18px;grid-template-rows:auto auto 1fr"><div class="hd">متجرك <span class="fl" style="font-size:15px;font-weight:500"><span>الجديد</span><span>العطور</span><span>الحقائب</span></span></div><div style="border-radius:20px;background:${G};padding:24px 28px;display:flex;justify-content:space-between;align-items:center"><div style="display:grid;gap:10px;justify-items:start"><b style="font-size:30px">تشكيلة الموسم</b><span class="pill" style="background:${N};color:#fff;padding:6px 22px">تسوّق الآن</span></div><div style="display:flex;gap:18px">${[bottle(N, '#fff'), bag('#fff', N)].map(s => s.replace('<svg', '<svg width="84" height="102"')).join('')}</div></div><div class="g3" style="grid-template-columns:repeat(4,1fr)">${prod(bottle(G, N), '#F3F8EA', 'عطر العود')}${prod(bag(N, G), '#E8ECF2', 'حقيبة يومية')}${prod(jar(G, N), '#F3F8EA', 'كريم طبيعي')}${prod(bottle(N, G), '#E8ECF2', 'عطر ليلي')}</div></div>`,
    app: shopApp
  };
  const route = `<svg viewBox="0 0 560 420" preserveAspectRatio="xMidYMid slice"><g stroke="#fff" stroke-width="16"><path d="M-20 90h620M-20 260h620M120-20v460M330-20v460M470-20v460" fill="none"/></g><path d="M60 370V260h270V90h170" fill="none" stroke="${N}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><circle cx="60" cy="370" r="16" fill="${G}" stroke="${N}" stroke-width="6"/><circle cx="500" cy="90" r="16" fill="#fff" stroke="${N}" stroke-width="6"/></svg>`;
  const other = {
    bg: '#E8ECF2',
    web: `<div class="u dash">${side}<div class="mainp" style="grid-template-rows:auto 1fr"><div class="hd">متابعة الشحنات <i></i></div><div class="g2" style="grid-template-columns:1fr 1.9fr"><div class="card">${['في الطريق', 'تم التسليم', 'قيد التجهيز', 'في الطريق'].map((t, i) => `<div class="fl"><span class="ico"></span><div><b>${t}</b>${sk(i % 2 ? 's' : 'm')}</div></div>`).join('')}</div><div class="map">${route}</div></div></div></div>`,
    app: `<div class="u app"><h4>دوراتي</h4><div class="prod" style="--bg:${N};height:140px"><svg viewBox="0 0 64 64" style="width:56px;height:56px"><circle cx="32" cy="32" r="30" fill="${G}"/><path d="m26 20 20 12-20 12z" fill="${N}"/></svg></div><b>أساسيات التسويق</b>${sk('m')}<div class="steps"><div class="ok"><i></i>المقدمة</div><div class="ok"><i></i>الجمهور</div><div><i></i>الحملات</div></div><div class="cta">أكمل الدرس</div></div>`
  };
  const pane = s => `<div class="ui">${win(s.web)}<div class="phone">${s.app}</div></div>`;
  return { dashboard, shopApp, raw: { recruitment, clinic, store, other }, sectors: [recruitment, clinic, store, other].map(s => ({ bg: s.bg, html: pane(s) })) };
})();
