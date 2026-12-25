/* المتجر: صفحة رئيسية فيها بحث وتصنيفات، وصفحة لكل تطبيق.
   كل المحتوى جاي من data.js — مفيش أي حاجة متكررة هنا. */
(function () {
  var data = window.STORE || { apps: [] };
  var apps = data.apps || [];

  var AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function toAr(n) {
    return String(n).replace(/\d/g, function (d) { return AR[+d]; });
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  /* links shared before the rename still open the app */
  var ALIASES = { 'deen-islami': 'nasayem' };

  function byId(id) {
    if (ALIASES[id]) id = ALIASES[id];
    for (var i = 0; i < apps.length; i++) if (apps[i].id === id) return apps[i];
    return null;
  }
  function priceOf(app) { return app.price ? app.price : 'مجاني'; }

  function donateHtml() {
    if (!donate) return '';
    return '<button type="button" class="donate" aria-label="' + esc(donate.label) + ' — ' + esc(donate.number) + '">' +
      '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false"><path d="M12 20.3S4.6 15.9 4.6 10.4A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.4 2.8c0 5.5-7.4 9.9-7.4 9.9z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>' +
      '<span class="donate-label">' + esc(donate.label) + '</span>' +
      '<span class="donate-number" dir="ltr">' + esc(donate.number) + '</span>' +
      '<span class="donate-copied" aria-live="polite"></span>' +
    '</button>';
  }

  /* ---------- شريط التبرع وشيت طرق التبرع ---------- */
  var donate = data.donate;
  function donateHtml() {
    if (!donate) return '';
    return '<button type="button" class="donate" aria-haspopup="dialog">' +
      '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false"><path d="M12 20.3S4.6 15.9 4.6 10.4A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.4 2.8c0 5.5-7.4 9.9-7.4 9.9z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>' +
      '<span class="donate-label">' + esc(donate.label) + '</span>' +
      '<span class="donate-more" aria-hidden="true">›</span>' +
    '</button>';
  }
  function copyText(value, cb) {
    var finish = function (ok) { cb(ok); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(function () { finish(true); }, function () { finish(false); });
      return;
    }
    var box = document.createElement('textarea');
    box.value = value;
    box.setAttribute('readonly', '');
    box.style.cssText = 'position:fixed;top:-1000px;opacity:0';
    document.body.appendChild(box);
    box.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    box.remove();
    finish(ok);
  }
  if (donate) {
    var back = document.getElementById('donate-sheet');
    var closeSheet = function () { if (back) back.classList.remove('is-open'); };
    document.addEventListener('click', function (e) {
      var target = e.target;
      var open = target.closest ? target.closest('.donate') : null;
      if (open) { e.preventDefault(); if (back) back.classList.add('is-open'); return; }
      var close = target.closest ? target.closest('.donate-close') : null;
      if (close) { e.preventDefault(); closeSheet(); return; }
      if (back && target === back) { closeSheet(); return; }
      var row = target.closest ? target.closest('.donate-row') : null;
      if (!row) return;
      e.preventDefault();
      copyText(row.getAttribute('data-value') || '', function (ok) {
        if (!ok) return;
        var hint = row.querySelector('.donate-hint');
        if (!hint) return;
        hint.textContent = donate.copied;
        setTimeout(function () { hint.textContent = donate.hint; }, 2400);
      });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
  }

  /* ---------- الصفحة الرئيسية ---------- */
  var list = document.getElementById('list');
  if (list) {
    var q = document.getElementById('q');
    var chips = document.getElementById('chips');
    var count = document.getElementById('count');
    var empty = document.getElementById('empty');
    var title = document.getElementById('listtitle');
    var active = 'الكل';

    var cats = ['الكل'];
    apps.forEach(function (a) {
      if (a.category && cats.indexOf(a.category) < 0) cats.push(a.category);
    });

    chips.innerHTML = cats.map(function (c) {
      return '<button class="chip" type="button" role="tab" aria-selected="' + (c === active) +
        '" data-cat="' + esc(c) + '">' + esc(c) + '</button>';
    }).join('');

    function rowHtml(app) {
      return '<article class="row">' +
        '<a class="row-body" href="' + esc(app.page || ('app.html?id=' + encodeURIComponent(app.id))) + '">' +
          '<img class="row-icon" src="' + esc(app.icon) + '" alt="" width="56" height="56" loading="lazy">' +
          '<span class="row-txt">' +
            '<span class="row-name">' + esc(app.name) + '</span>' +
            '<span class="row-line">' + esc(app.tagline) + '</span>' +
            '<span class="row-meta">' + esc(priceOf(app)) +
              (app.size ? ' · ' + esc(app.size) : '') +
              (app.category ? ' · ' + esc(app.category) : '') +
            '</span>' +
          '</span>' +
        '</a>' +
        (app.apk
          ? '<a class="install" href="' + esc(app.apk.path) + '" download>نزّل APK</a>'
          : '<a class="install" href="' + esc(app.url) + '">افتح</a>') +
      '</article>';
    }

    function render() {
      var term = (q.value || '').trim().toLowerCase();
      var shown = apps.filter(function (app) {
        if (active !== 'الكل' && app.category !== active) return false;
        if (!term) return true;
        var hay = [app.name, app.tagline, app.category, app.keywords]
          .concat(app.about || []).join(' ').toLowerCase();
        return hay.indexOf(term) >= 0;
      });

      list.innerHTML = shown.map(rowHtml).join('');
      empty.hidden = shown.length > 0;
      count.textContent = shown.length === apps.length
        ? (apps.length === 1 ? 'تطبيق واحد' : toAr(apps.length) + ' تطبيقات')
        : toAr(shown.length) + ' من ' + toAr(apps.length);
      title.textContent = active === 'الكل' ? 'التطبيقات' : active;
    }

    q.addEventListener('input', render);
    chips.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.chip') : null;
      if (!btn) return;
      active = btn.getAttribute('data-cat');
      Array.prototype.forEach.call(chips.children, function (c) {
        c.setAttribute('aria-selected', String(c === btn));
      });
      render();
    });
    render();
  }

  /* ---------- صفحة التطبيق ---------- */
  var host = document.getElementById('app');
  if (host) {
    var id = null;
    try { id = new URLSearchParams(location.search).get('id'); } catch (err) { id = null; }
    var app = byId(id);

    if (!app) {
      host.innerHTML = '<a class="back" href="./"><span aria-hidden="true">›</span> كل التطبيقات</a>' +
        '<p class="empty">التطبيق ده مش موجود في المتجر. <a href="./">ارجع لكل التطبيقات</a>.</p>';
    } else {
      document.title = app.name + ' للأندرويد — تحميل APK مجاني | متجر تطبيقاتي';
      var canon = app.page ? 'https://hazem-instinct.github.io/' + app.page : location.href.split('?')[0] + '?id=' + encodeURIComponent(app.id);
      var lc = document.querySelector('link[rel="canonical"]');
      if (lc) lc.setAttribute('href', canon);
      var og = document.querySelector('meta[property="og:url"]');
      if (og) og.setAttribute('content', canon);
      var desc = document.querySelector('meta[name="description"]');
      if (desc) desc.setAttribute('content', app.tagline);

      var meta = [priceOf(app)];
      if (app.size) meta.push(app.size);
      if (app.version) meta.push('النسخة ' + app.version);
      if (app.category) meta.push(app.category);
      if (app.updated) meta.push('آخر تحديث ' + app.updated);

      var shots = (app.screenshots || []).map(function (src, i) {
        return '<img src="' + esc(src) + '" alt="صورة من ' + esc(app.name) + ' ' + toAr(i + 1) + '" loading="lazy">';
      }).join('');

      var about = (app.about || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');

      var features = (app.features || []).map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('');

      var needs = (app.needs || []).map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('');

      host.innerHTML =
        '<a class="back" href="./"><span aria-hidden="true">›</span> كل التطبيقات</a>' +
        donateHtml() +
        '<header class="apphead">' +
          '<img class="icon" src="' + esc(app.icon) + '" alt="أيقونة ' + esc(app.name) + '" width="84" height="84">' +
          '<div class="apphead-txt">' +
            '<h1>' + esc(app.name) + '</h1>' +
            '<p class="tagline">' + esc(app.tagline) + '</p>' +
          '</div>' +
        '</header>' +
        '<div class="meta">' + meta.map(function (m) { return '<span>' + esc(m) + '</span>'; }).join('') + '</div>' +
        (app.apk
          ? '<a class="btn btn-apk" href="' + esc(app.apk.path) + '" download>نزّل نسخة APK</a>' +
          '<p class="btnnote">ملف أندرويد (' + esc(app.apk.size) + '، النسخة ' + esc(app.apk.version) + ') بيتنزّل على طول من غير أي خطوة تانية، وتفتحه وتثبته زي أي تطبيق. مش من جوجل بلاي، فمفيش تحديث تلقائي: كل نسخة جديدة بتنزّلها وتثبتها. ولو رقم النسخة (versionCode) اتغير، أندرويد بيثبتها جنب القديمة مش فوقها — فامسح القديمة بعد ما تتأكد إن الجديدة شغالة وبياناتك زي ما هي.</p>'
          : '<a class="btn" href="' + esc(app.url) + '">افتح التطبيق</a>') +
        '<p class="more"><a href="' + esc(app.url) + '">أو افتحه في المتصفح من غير تنزيل</a></p>' +
        (app.apk ?
          '<section class="blk"><h2>إزاي تثبت ملف الـ APK</h2>' +
            '<ol class="steps">' +
              '<li>نزّل الملف من الزرار اللي فوق.</li>' +
              '<li>افتحه من إشعار التنزيل أو من مدير الملفات.</li>' +
              '<li>أندرويد هيقولك إن التثبيت من المصدر ده مش مسموح: دوس «الإعدادات» واسمح للمتصفح أو لمدير الملفات إنه يثبت تطبيقات، وارجع افتح الملف تاني.</li>' +
              '<li>لو ظهر تحذير من بلاي بروتكت، متكملش التثبيت: اقفل الملف وامسحه، وقولّي.</li>' +
            '</ol>' +
          '</section>' : '') +
        (shots ? '<div class="shots">' + shots + '</div>' : '') +
        (about ? '<section class="blk"><h2>عن التطبيق</h2>' + about + '</section>' : '') +
        (features ? '<section class="blk"><h2>فيه إيه</h2><ul class="ticks">' + features + '</ul></section>' : '') +
        (needs ? '<section class="blk"><h2>محتاج إيه</h2><ul class="plain">' + needs + '</ul></section>' : '') +
        '';
    }
  }
})();
