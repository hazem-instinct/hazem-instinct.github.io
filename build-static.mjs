/* يبني الصفحات الثابتة من data.js: index.html + apps/<id>.html + sitemap.xml
   عشان محتوى المتجر يبان لمحركات البحث من غير جافاسكريبت. */
import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://hazem-instinct.github.io';
const root = path.dirname(new URL(import.meta.url).pathname);
process.chdir(root);

const win = {};
new Function('window', fs.readFileSync('data.js', 'utf8'))(win);
const apps = win.STORE.apps;

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const priceOf = (a) => (a.price ? a.price : 'مجاني');
const pageOf = (a) => a.page || ('app.html?id=' + encodeURIComponent(a.id));
const abs = (p) => (p.startsWith('http') ? p : SITE + '/' + p.replace(/^\.?\//, ''));
const OG_IMAGE = SITE + '/screenshots/deen-home.jpg';

const css = 'style.css';
const donate = win.STORE.donate || null;

/* شريط التبرع: نفس الشكل في الرئيسية وصفحة التطبيق */
const donateBar = (prefix) => donate ? `
<button type="button" class="donate" aria-haspopup="dialog" aria-controls="donate-sheet">
  <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false"><path d="M12 20.3S4.6 15.9 4.6 10.4A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.4 2.8c0 5.5-7.4 9.9-7.4 9.9z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>
  <span class="donate-label">${esc(donate.label)}</span>
  <span class="donate-more" aria-hidden="true">›</span>
</button>
<div class="donate-back" id="donate-sheet">
  <div class="donate-sheet" role="dialog" aria-modal="true" aria-label="${esc(donate.label)}">
    <p class="donate-title">${esc(donate.label)}</p>
    ${(donate.methods || []).map((m) => `<button type="button" class="donate-row" data-value="${esc(m.value)}">
      <span class="donate-name">${esc(m.name)}</span>
      <span class="donate-value" dir="ltr">${esc(m.value)}</span>
      <span class="donate-hint" aria-live="polite">${esc(donate.hint)}</span>
    </button>`).join('\n    ')}
    <p class="donate-note">${esc(donate.note)}</p>
    ${donate.creator ? `<p class="donate-credits">${esc(donate.creatorLabel || 'صاحب التطبيقات')}: <b>${esc(donate.creator)}</b></p>` : ''}
    <button type="button" class="donate-close">إغلاق</button>
  </div>
</div>` : '';

/* ---------- الصفحة الرئيسية ---------- */
const rowHtml = (a, prefix) =>
  '<article class="row">' +
    '<a class="row-body" href="' + esc(prefix + pageOf(a)) + '">' +
      '<img class="row-icon" src="' + esc(prefix + a.icon) + '" alt="أيقونة ' + esc(a.name) + '" width="56" height="56">' +
      '<span class="row-txt">' +
        '<span class="row-name">' + esc(a.name) + '</span>' +
        '<span class="row-line">' + esc(a.tagline) + '</span>' +
        '<span class="row-meta">' + esc(priceOf(a)) + (a.size ? ' · ' + esc(a.size) : '') + (a.category ? ' · ' + esc(a.category) : '') + '</span>' +
      '</span>' +
    '</a>' +
    (a.apk
      ? '<a class="install" href="' + esc(a.apk.path) + '" download>نزّل APK</a>'
      : '<a class="install" href="' + esc(a.url) + '">افتح</a>') +
  '</article>';

const homeTitle = 'متجر تطبيقاتي — نسائم للأندرويد (APK) وتطبيقات عربية مجانية';
const homeDesc = 'متجر تطبيقات عربية مجانية: نزّل تطبيق نسائم للأندرويد (APK) وثبّته على موبايلك في خطوة واحدة، أو افتحه من المتصفح. مجاني، من غير حساب ولا إعلانات ولا تتبّع.';

const homeLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': SITE + '/#website',
      url: SITE + '/',
      name: 'متجر تطبيقاتي',
      inLanguage: 'ar',
      description: homeDesc,
      publisher: { '@id': SITE + '/#org' }
    },
    {
      '@type': 'Organization',
      '@id': SITE + '/#org',
      name: 'متجر تطبيقاتي',
      url: SITE + '/',
      logo: SITE + '/icons/nasayem-192.png'
    },
    {
      '@type': 'ItemList',
      '@id': SITE + '/#apps',
      name: 'التطبيقات',
      numberOfItems: apps.length,
      itemListElement: apps.map((a, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: a.name,
        url: SITE + '/' + pageOf(a),
        item: {
          '@type': 'SoftwareApplication',
          name: a.name,
          applicationCategory: 'LifestyleApplication',
          operatingSystem: 'Android, Web',
          description: a.tagline,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'EGP' },
          url: SITE + '/' + pageOf(a)
        }
      }))
    }
  ]
};

const indexHtml = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<title>${esc(homeTitle)}</title>
<meta name="description" content="${esc(homeDesc)}">
<meta name="theme-color" content="#0b1622">
<meta name="google-site-verification" content="NIwKt-Z806p3MApcG3HkPcDmV5jGuneKfbMUrhNUXIk" />
<link rel="canonical" href="${SITE}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="متجر تطبيقاتي">
<meta property="og:title" content="${esc(homeTitle)}">
<meta property="og:description" content="${esc(homeDesc)}">
<meta property="og:url" content="${SITE}/">
<meta property="og:image" content="${OG_IMAGE}">
<meta property="og:locale" content="ar_EG">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(homeTitle)}">
<meta name="twitter:description" content="${esc(homeDesc)}">
<meta name="twitter:image" content="${OG_IMAGE}">
<link rel="icon" href="icons/nasayem-192.png">
<link rel="apple-touch-icon" href="icons/nasayem-192.png">
<link rel="stylesheet" href="${css}">
<script type="application/ld+json">
${JSON.stringify(homeLd, null, 2)}
</script>
</head>
<body>
<div class="wrap">

<header class="top">
  <div class="brand">
    <span class="mark" aria-hidden="true">۞</span>
    <div>
      <h1>متجر تطبيقاتي</h1>
      <p class="tag">تطبيقات عربية مجانية، بتنزّل ملفها وتثبتها على موبايلك في خطوة واحدة.</p>
    </div>
  </div>
</header>

${donateBar('')}

<div class="finder">
  <div class="search">
    <svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M16.5 16.5 21 21"></path></svg>
    <input id="q" type="search" placeholder="ابحث عن تطبيق" aria-label="ابحث عن تطبيق" autocomplete="off" enterkeyhint="search">
  </div>
  <div class="chips" id="chips" role="tablist" aria-label="التصنيفات"></div>
</div>

<main>
  <div class="listhead"><h2 id="listtitle">التطبيقات</h2><span id="count" class="count"></span></div>
  <div id="list" class="list">
${apps.map((a) => rowHtml(a, '')).join('\n')}
  </div>
  <p id="empty" class="empty" hidden>مفيش تطبيق بالاسم ده.</p>
  <noscript>
    <p class="note">البحث والتصنيفات بيحتاجوا جافاسكريبت. كل التطبيقات موجودة فوق كروابط عادية وتشتغل من غيرها.</p>
  </noscript>

  <section class="about">
    <h2>عن المتجر</h2>
    <p>التطبيقات هنا من صنع إيدي، مجانية، من غير حساب ولا تسجيل، ومفيش أي تتبّع.</p>
    <p>كلها بتشتغل من المتصفح، ولو عايزها على موبايلك: نزّل ملف الـAPK من صفحة التطبيق وثبّته على طول. <a href="install.html">خطوات تثبيت الملف</a>.</p>
  </section>
</main>

<footer class="foot">
  <span>${donate && donate.creator ? esc((donate.creatorLabel || 'صاحب التطبيقات')) + ': ' + esc(donate.creator) : ''}</span>
  <span aria-hidden="true">·</span>
  <a href="install.html">إزاي تثبت ملف الـAPK</a>
  <span aria-hidden="true">·</span>
  <span>كل التطبيقات مجانية</span>
</footer>

</div>
<script src="data.js"></script>
<script src="store.js"></script>
</body>
</html>
`;

fs.writeFileSync('index.html', indexHtml);

/* ---------- صفحة ثابتة لكل تطبيق ---------- */
fs.mkdirSync('apps', { recursive: true });
for (const a of apps) {
  const title = a.name + ' للأندرويد — تحميل APK مجاني | متجر تطبيقاتي';
  const desc = a.name + ' — ' + a.tagline + ' نزّل نسخة الأندرويد (APK) مجانًا، أو افتحه من المتصفح.';
  const url = SITE + '/' + pageOf(a);
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: a.name,
    url: url,
    applicationCategory: 'LifestyleApplication',
    operatingSystem: 'Android',
    inLanguage: 'ar',
    description: a.tagline + ' ' + (a.about || []).join(' '),
    softwareVersion: a.apk ? a.apk.version : a.version,
    fileSize: a.apk ? String(a.apk.bytes) : undefined,
    datePublished: undefined,
    dateModified: undefined,
    downloadUrl: a.apk ? a.apk.path : undefined,
    installUrl: a.apk ? a.apk.path : undefined,
    screenshot: (a.screenshots || []).map((s) => SITE + '/' + s),
    image: abs(a.icon),
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EGP', availability: 'https://schema.org/InStock' },
    publisher: { '@type': 'Organization', name: 'متجر تطبيقاتي', url: SITE + '/' },
    sameAs: [a.url]
  };
  const shots = (a.screenshots || []).map((s, i) =>
    '<img src="../' + esc(s) + '" alt="صورة من ' + esc(a.name) + ' ' + (i + 1) + '" loading="lazy">').join('');
  const about = (a.about || []).map((p) => '<p>' + esc(p) + '</p>').join('');
  const features = (a.features || []).map((f) => '<li>' + esc(f) + '</li>').join('');
  const needs = (a.needs || []).map((n) => '<li>' + esc(n) + '</li>').join('');
  const metaLine = [priceOf(a), a.size, a.version ? 'النسخة ' + a.version : '', a.category, a.updated ? 'آخر تحديث ' + a.updated : '']
    .filter(Boolean).map((m) => '<span>' + esc(m) + '</span>').join('');

  const html = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#0b1622">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="متجر تطبيقاتي">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${OG_IMAGE}">
<meta property="og:locale" content="ar_EG">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${OG_IMAGE}">
<link rel="icon" href="../icons/nasayem-192.png">
<link rel="apple-touch-icon" href="../icons/nasayem-192.png">
<link rel="stylesheet" href="../${css}">
<script type="application/ld+json">
${JSON.stringify(ld, null, 2)}
</script>
</head>
<body>
<div class="wrap" id="apppage">

<a class="back" href="../"><span aria-hidden="true">›</span> كل التطبيقات</a>
${donateBar('../')}

<header class="apphead">
  <img class="icon" src="../${esc(a.icon)}" alt="أيقونة ${esc(a.name)}" width="84" height="84">
  <div class="apphead-txt">
    <h1>${esc(a.name)}</h1>
    <p class="tagline">${esc(a.tagline)}</p>
  </div>
</header>

<div class="meta">${metaLine}</div>

${a.apk ? `<a class="btn btn-apk" href="${esc(a.apk.path)}" download>نزّل نسخة APK</a>
<p class="btnnote">ملف أندرويد (${esc(a.apk.size)}، النسخة ${esc(a.apk.version)}) بيتنزّل على طول من غير أي خطوة تانية، وتفتحه وتثبته زي أي تطبيق. مش من جوجل بلاي، فمفيش تحديث تلقائي: كل نسخة جديدة بتنزّلها وتثبتها بنفسك. والتحديث بيتثبت <b>فوق</b> القديمة على طول، مش جنبها: نفس اسم الحزمة ونفس مفتاح التوقيع، ورقم النسخة بيكبر، فالتطبيق بيستبدل نفسه وبياناتك (الودجت والإعدادات والمواقيت) بتفضل زي ما هي. <b>متمسحش التطبيق القديم قبل التحديث</b> — مسحه بيمسح بياناتك، ومش محتاج تعمله أصلًا.</p>` : `<a class="btn" href="${esc(a.url)}">افتح التطبيق</a>`}

<p class="more"><a href="${esc(a.url)}">أو افتحه في المتصفح من غير تنزيل</a></p>

${a.apk ? `<section class="blk"><h2>إزاي تثبت ملف الـ APK</h2>
<ol class="steps">
<li>نزّل الملف من الزرار اللي فوق.</li>
<li>افتحه من إشعار التنزيل أو من مدير الملفات.</li>
<li>أندرويد هيقولك إن التثبيت من المصدر ده مش مسموح: دوس «الإعدادات» واسمح للمتصفح أو لمدير الملفات إنه يثبت تطبيقات، وارجع افتح الملف تاني.</li>
<li>لو ظهر تحذير من بلاي بروتكت، متكملش التثبيت: اقفل الملف وامسحه، وقولّي.</li>
</ol>
</section>` : ''}

${shots ? `<div class="shots">${shots}</div>` : ''}

${about ? `<section class="blk"><h2>عن التطبيق</h2>${about}</section>` : ''}

${features ? `<section class="blk"><h2>فيه إيه</h2><ul class="ticks">${features}</ul></section>` : ''}

${needs ? `<section class="blk"><h2>محتاج إيه</h2><ul class="plain">${needs}</ul></section>` : ''}

</div>
<script src="../data.js"></script>
<script src="../store.js"></script>
</body>
</html>
`;
  const out = pageOf(a);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
}

/* ---------- sitemap ---------- */
const today = new Date().toISOString().slice(0, 10);
const urls = [
  { loc: SITE + '/', pri: '1.0', freq: 'weekly' },
  ...apps.map((a) => ({ loc: SITE + '/' + pageOf(a), pri: '0.9', freq: 'weekly' })),
  { loc: SITE + '/nasayem/', pri: '0.9', freq: 'weekly' },
  { loc: SITE + '/nasayem/app.html', pri: '0.8', freq: 'weekly' },
  { loc: SITE + '/install.html', pri: '0.5', freq: 'monthly' }
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.freq}</changefreq>
    <priority>${u.pri}</priority>
  </url>`).join('\n')}
</urlset>
`;
fs.writeFileSync('sitemap.xml', sitemap);

console.log('built: index.html, apps/*.html (' + apps.length + '), sitemap.xml');
