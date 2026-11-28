/*
 * إطار العرض: شريط العرض العلوي، والملاحظات المرقمة، وأدوات «جرّب بنفسك».
 * هذا الإطار ليس جزءًا من الموقع التجريبي، لذلك هو متاح في النسختين.
 *
 * كل صفحة تحدد في <body>:
 *   data-page:    home | news | tickets | survey | template | overview | report | quiz
 *   data-version: before | after   (لصفحات الموقع التجريبي)
 *   data-root:    المسار إلى جذر العرض ("" أو "../")
 */
(function () {
  "use strict";

  var body = document.body;
  var page = body.getAttribute("data-page");
  var root = body.getAttribute("data-root");
  if (root === null) root = "../";
  var params = new URLSearchParams(location.search);
  var version = body.getAttribute("data-version") || params.get("v") || "before";
  if (version !== "after") version = "before";
  var isDemo = /^(home|news|tickets|survey|template)$/.test(page);
  var isReport = page === "report";
  var reportPage = params.get("p") || "home";
  if (!/^(home|news|tickets|survey|template)$/.test(reportPage)) reportPage = "home";
  var curPage = isReport ? reportPage : page;
  var annotated = isDemo && params.get("ann") === "1";
  var site = document.getElementById("site");
  var W = window.BAD_WCAG || {};
  var NOTES = window.BAD_NOTES || {};

  var TABS = [["home", "الرئيسية"], ["news", "الأخبار"], ["tickets", "التذاكر"], ["survey", "الاستبيان"], ["template", "القالب"]];
  var PAGE_NAME = { home: "الصفحة الرئيسية", news: "صفحة الأخبار", tickets: "صفحة التذاكر", survey: "صفحة الاستبيان", template: "صفحة القالب" };
  var VNAME = { before: "غير المتاحة", after: "المتاحة" };

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function two(n) { return n < 10 ? "0" + n : String(n); }
  function pageUrl(v, p, ann, hash) { return root + v + "/" + p + ".html" + (ann ? "?ann=1" : "") + (hash || ""); }
  function reportUrl(v, p) { return root + "report.html?v=" + v + "&p=" + p; }

  /* ---------------- 1) شريط العرض ---------------- */
  var where;
  if (isDemo) where = PAGE_NAME[page] + " " + VNAME[version] + (annotated ? " مع الملاحظات" : "");
  else if (isReport) where = "تقرير " + PAGE_NAME[reportPage] + " " + VNAME[version];
  else if (page === "quiz") where = "اختبر نفسك";
  else if (page === "teacher") where = "دليل المعلم";
  else if (page === "offsite") where = "رابط خارجي";
  else where = "نظرة عامة";

  function subnav() {
    function row(v) {
      var curP = isDemo && v === version;
      var curR = isReport && v === version;
      var pLink = curP
        ? '<a class="bad-sub__page is-current" aria-current="page"><span aria-hidden="true">◀ </span>' + PAGE_NAME[curPage] + '<span aria-hidden="true"> ▶</span></a>'
        : '<a class="bad-sub__page" href="' + pageUrl(v, curPage, annotated) + '">' + PAGE_NAME[curPage] + '<span class="vh"> ' + VNAME[v] + "</span></a>";
      var rLink = curR
        ? '<a class="bad-sub__report is-current" aria-current="page"><span aria-hidden="true">◀ </span>التقرير<span aria-hidden="true"> ▶</span></a>'
        : '<a class="bad-sub__report" href="' + reportUrl(v, curPage) + '">التقرير<span class="vh"> — ' + PAGE_NAME[curPage] + " " + VNAME[v] + "</span></a>";
      return '<li class="bad-sub__row bad-sub__row--' + v + '"><strong>' + (v === "before" ? "✗ غير متاحة:" : "✓ متاحة:") + "</strong>" + pLink + rLink + "</li>";
    }
    var toggle = isDemo
      ? '<a class="bad-sub__ann" href="' + pageUrl(version, page, !annotated) + '"><span aria-hidden="true">📝 </span>' + (annotated ? "إخفاء الملاحظات" : "إظهار الملاحظات") + "</a>"
      : "";
    return '<div class="bad-sub"><ul>' + row("before") + row("after") + "</ul>" + toggle + "</div>";
  }

  var tabs = '<li><a href="' + root + 'index.html"' + (page === "overview" ? ' aria-current="page"' : "") + ">نظرة عامة</a></li>";
  TABS.forEach(function (t) {
    if ((isDemo || isReport) && t[0] === curPage) {
      tabs += '<li class="is-current"><span class="bad-tab-cur"><span class="vh">الموقع الحالي: </span>' + t[1] + "</span>" + subnav() + "</li>";
    } else {
      var href = isReport ? reportUrl(version, t[0]) : pageUrl(isDemo ? version : "before", t[0], annotated);
      tabs += '<li><a href="' + href + '">' + t[1] + "</a></li>";
    }
  });
  tabs += '<li class="bad-tab-quiz"><a href="' + root + 'quiz.html"' + (page === "quiz" ? ' aria-current="page"' : "") + "><span aria-hidden=\"true\">🎯 </span>اختبر نفسك</a></li>";

  var tools = !isDemo ? "" :
    '<div class="bad-tools" role="group" aria-labelledby="bad-tools-l">' +
      '<p class="bad-tools__label" id="bad-tools-l"><span aria-hidden="true">🧪 </span>جرّب بنفسك:</p>' +
      '<button type="button" data-tool="alt" aria-pressed="false"><span aria-hidden="true">🖼️ </span>النص البديل للصور</button>' +
      '<button type="button" data-tool="sr" aria-pressed="false"><span aria-hidden="true">🔊 </span>ماذا يسمع قارئ الشاشة؟</button>' +
      '<button type="button" data-tool="gray" aria-pressed="false"><span aria-hidden="true">⚫ </span>بلا ألوان</button>' +
      '<button type="button" data-tool="big" aria-pressed="false"><span aria-hidden="true">🔠 </span>كبّر الخط</button>' +
      '<button type="button" data-tool="focus" aria-pressed="false"><span aria-hidden="true">⌨️ </span>تتبّع لوحة المفاتيح</button>' +
    "</div>";

  var skip = isDemo
    ? '<a href="#site">تخطَّ إلى الصفحة التجريبية</a>' + (annotated ? '<a href="#bad-notes">تخطَّ إلى الملاحظات</a>' : "")
    : '<a href="#main">تخطَّ إلى المحتوى</a>';

  var frame = document.createElement("div");
  frame.className = "bad-frame bad-top bad-top--" + ((isDemo || isReport) ? version : "neutral");
  frame.setAttribute("lang", "ar");
  frame.setAttribute("dir", "rtl");
  frame.innerHTML =
    '<div class="bad-skip">' + skip + "</div>" +
    '<div class="bad-head">' +
      '<div class="bad-head__text">' +
        '<p class="bad-where">' + where + "</p>" +
        '<p class="bad-title">عرض قبل وبعد</p>' +
        '<p class="bad-subtitle">تحسين موقع ويب باستخدام إرشادات تيسير الوصول إلى محتوى الويب (WCAG) 2.0</p>' +
      "</div>" + tools +
    "</div>" +
    '<nav class="bad-tabs" aria-label="صفحات العرض"><ul>' + tabs + "</ul></nav>";
  body.insertBefore(frame, body.firstChild);
  if (isDemo || isReport) body.classList.add("bad-has-sub");

  if (document.title.indexOf("[") === -1) document.title = document.title + " [" + where + "]";
  if (site && !site.hasAttribute("tabindex")) site.setAttribute("tabindex", "-1");

  if (!isDemo || !site) return;

  /* ---------------- 2) الملاحظات ---------------- */
  var notes = NOTES[version + "/" + page] || [];
  var codes = {};

  function snippet(el) {
    var c = el.cloneNode(true);
    c.removeAttribute("data-ann");
    c.removeAttribute("data-bg-image");
    Array.prototype.forEach.call(c.querySelectorAll("[data-ann]"), function (x) { x.removeAttribute("data-ann"); });
    var html = c.outerHTML.replace(/\s+/g, " ").trim();
    if (html.length <= 240) return html;
    var open = (html.match(/^<[^>]+>/) || [""])[0];
    var close = (html.match(/<\/[a-zA-Z0-9]+>$/) || [""])[0];
    var inner = html.slice(open.length, html.length - close.length);
    return open + " " + inner.slice(0, 150).trim() + " … " + close;
  }

  if (annotated) {
    notes.forEach(function (n) {
      var el = site.querySelector('[data-ann="' + n.n + '"]');
      if (el) codes[n.n] = snippet(el);
    });
    // الحفاظ على وضع الملاحظات عند التنقل داخل الموقع
    Array.prototype.forEach.call(site.querySelectorAll("a[href]"), function (a) {
      var h = a.getAttribute("href");
      if (/^[a-z-]+\.html(#.*)?$/.test(h)) {
        var parts = h.split("#");
        a.setAttribute("href", parts[0] + "?ann=1" + (parts[1] ? "#" + parts[1] : ""));
      } else if (/^javascript:/.test(h)) {
        a.setAttribute("href", h.replace(/'([a-z-]+\.html)'/, "'$1?ann=1'"));
      }
    });
    Array.prototype.forEach.call(site.querySelectorAll('option[value$=".html"]'), function (o) { o.value = o.value + "?ann=1"; });
  }

  var layer = document.createElement("div");
  layer.className = "bad-frame bad-layer";
  layer.setAttribute("lang", "ar");
  frame.parentNode.insertBefore(layer, frame.nextSibling);

  var markers = [];
  if (annotated) {
    notes.forEach(function (n) {
      var el = site.querySelector('[data-ann="' + n.n + '"]');
      if (!el) return;
      var m = document.createElement("a");
      m.className = "bad-marker bad-marker--" + version;
      m.id = "bad-marker-" + n.n;
      m.href = "#bad-note-" + n.n;
      m.textContent = two(n.n);
      m.title = two(n.n) + ": " + n.t;
      m.setAttribute("aria-label", "الملاحظة " + two(n.n) + ": " + n.t);
      var line = document.createElement("div");
      line.className = "bad-line";
      line.setAttribute("aria-hidden", "true");
      layer.appendChild(line);
      layer.appendChild(m);
      markers.push({ el: el, m: m, line: line });
    });
  }

  function placeMarkers() {
    if (!markers.length) return;
    var pg = site.querySelector(".page") || site;
    var pr = pg.getBoundingClientRect();
    var sx = window.pageXOffset, sy = window.pageYOffset;
    var docW = document.documentElement.clientWidth;
    var gx = pr.right + 12;
    if (gx + 40 > docW) gx = Math.max(2, docW - 40);
    var list = markers.map(function (k) { return { k: k, r: k.el.getBoundingClientRect() }; });
    list.sort(function (a, b) { return a.r.top - b.r.top; });
    var last = -1e9;
    list.forEach(function (o) {
      var r = o.r, k = o.k;
      if (!r.width && !r.height) { k.m.style.display = "none"; k.line.style.display = "none"; return; }
      k.m.style.display = ""; k.line.style.display = "";
      var top = r.top + sy;
      if (top < last + 24) top = last + 24;
      last = top;
      k.m.style.top = top + "px";
      k.m.style.left = (gx + sx) + "px";
      var x1 = Math.min(r.right, pr.right) + sx, x2 = gx + sx;
      k.line.style.top = (top + 11) + "px";
      k.line.style.left = x1 + "px";
      k.line.style.width = Math.max(0, x2 - x1) + "px";
    });
  }

  if (annotated) {
    var conc = W.concepts || {}, users = W.users || {}, techs = W.tech || {};
    var scMap = {}, gMap = {};
    (W.sc || []).forEach(function (s) { scMap[s[0]] = s; });
    (W.guidelines || []).forEach(function (g) { gMap[g.n] = g; });

    var refHtml = function (r) {
      var dt;
      if (r.sc) {
        var s = scMap[r.sc];
        dt = '<a href="https://www.w3.org/WAI/WCAG22/Understanding/' + s[3] + '">معيار النجاح <bdi>' + r.sc + "</bdi> — " + s[2] + '</a> <span class="bad-lvl">(<bdi>' + s[1] + "</bdi>)</span>";
      } else {
        var g = gMap[r.g];
        dt = '<a href="https://www.w3.org/WAI/WCAG22/Understanding/' + g.slug + '">الإرشاد <bdi>' + r.g + "</bdi> — " + g.ar + "</a>";
      }
      var tech = "";
      if (r.t && techs[r.t]) {
        tech = '<span class="bad-tech"><a href="https://www.w3.org/WAI/WCAG22/Techniques/' + techs[r.t][0] + "/" + r.t + '" lang="en" dir="ltr">' + r.t + "</a>: " + techs[r.t][1] + "</span>";
      }
      return '<li><span class="bad-sc">' + dt + "</span>" + tech + "</li>";
    };

    var cards = notes.map(function (n) {
      var h = '<div class="bad-note bad-note--' + version + '" id="bad-note-' + n.n + '" tabindex="-1">';
      h += "<h3>الملاحظة " + two(n.n) + ": " + esc(n.t) + "</h3>";
      if (n.c && n.c.length) {
        h += '<p class="bad-chips"><span class="vh">مفاهيم الوحدة: </span>' + n.c.map(function (c) { return '<span class="bad-chip"><span aria-hidden="true">📘 </span>' + conc[c] + "</span>"; }).join("") + "</p>";
      }
      h += "<p>" + esc(n.p) + "</p>";
      if (n.u && n.u.length) {
        h += '<p class="bad-who"><strong>من يتأثر؟</strong> ' + n.u.map(function (u) { return '<span class="bad-user"><span aria-hidden="true">' + users[u][0] + " </span>" + users[u][1] + "</span>"; }).join("") + "</p>";
      }
      if (n.fix) h += '<p class="bad-fixline"><strong>✓ الحل:</strong> ' + esc(n.fix) + "</p>";
      if (n.tpl) h += '<p class="bad-tpl">ملاحظة: هذا الخطأ مصدره <a href="template.html?ann=1">صفحة القالب</a>، لذلك يتكرر في الموقع كله.</p>';
      var code = n.code || codes[n.n];
      if (code) h += '<p class="bad-label">الشيفرة:</p><pre class="bad-code" dir="ltr" lang="en" tabindex="0"><code>' + esc(code) + "</code></pre>";
      if (n.refs && n.refs.length) h += '<p class="bad-label">معايير WCAG ذات الصلة:</p><ul class="bad-refs">' + n.refs.map(refHtml).join("") + "</ul>";
      if (site.querySelector('[data-ann="' + n.n + '"]')) h += '<p class="bad-back"><a href="#bad-marker-' + n.n + '">العودة إلى العرض <span aria-hidden="true">↑</span></a></p>';
      return h + "</div>";
    }).join("");

    var sec = document.createElement("section");
    sec.id = "bad-notes";
    sec.className = "bad-frame bad-notes bad-notes--" + version;
    sec.setAttribute("lang", "ar");
    sec.setAttribute("dir", "rtl");
    sec.setAttribute("aria-labelledby", "bad-notes-h");
    sec.innerHTML = '<h2 id="bad-notes-h">الملاحظات</h2>' +
      '<p class="bad-notes__intro">' + (version === "before"
        ? "كل رقم بجانب الصفحة يشير إلى مشكلة. اضغط على الرقم لقراءة شرحها، ثم افتح النسخة المتاحة من الشريط العلوي لترى كيف حُلّت."
        : "كل رقم بجانب الصفحة يشير إلى طريقة صحيحة لتيسير الوصول طُبّقت في هذه الصفحة.") + "</p>" + cards;
    site.parentNode.insertBefore(sec, site.nextSibling);
  }

  /* ---------------- 3) أدوات «جرّب بنفسك» ---------------- */
  var toolState = {};
  var altLayer = document.createElement("div");
  altLayer.className = "bad-altlayer";
  altLayer.setAttribute("aria-hidden", "true");
  layer.appendChild(altLayer);

  function drawAlt() {
    altLayer.innerHTML = "";
    if (!toolState.alt) return;
    var sx = window.pageXOffset, sy = window.pageYOffset;
    Array.prototype.forEach.call(site.querySelectorAll("img, [data-bg-image]"), function (el) {
      var r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var b = document.createElement("div");
      var cls, txt;
      if (el.tagName !== "IMG") { cls = "bad-alt--bad"; txt = "⚠️ صورة خلفية من CSS، لا يراها قارئ الشاشة. التلميح: «" + (el.getAttribute("title") || "") + "»"; }
      else if (!el.hasAttribute("alt")) { cls = "bad-alt--bad"; txt = "⚠️ لا يوجد نص بديل!"; }
      else if (el.getAttribute("alt") === "") { cls = "bad-alt--empty"; txt = "alt فارغ: صورة زخرفية"; }
      else { cls = "bad-alt--ok"; txt = "alt: «" + el.getAttribute("alt") + "»"; }
      b.className = "bad-alt " + cls;
      b.textContent = txt;
      b.style.top = (r.top + sy) + "px";
      b.style.left = (r.left + sx) + "px";
      b.style.width = Math.min(Math.max(140, r.width), 340) + "px";
      altLayer.appendChild(b);
    });
  }

  /* --- محاكاة قارئ الشاشة --- */
  function isHidden(el) {
    if (el.hidden || el.getAttribute("aria-hidden") === "true") return true;
    var cs = getComputedStyle(el);
    return cs.display === "none" || cs.visibility === "hidden";
  }
  function fileName(src) { return (src || "").split("/").pop().split("?")[0]; }
  function clean(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
  function nameOf(el) {
    if (el.getAttribute("aria-label")) return clean(el.getAttribute("aria-label"));
    var lb = el.getAttribute("aria-labelledby");
    if (lb) return clean(lb.split(/\s+/).map(function (id) { var x = document.getElementById(id); return x ? x.textContent : ""; }).join(" "));
    if (el.id) {
      var l = site.querySelector('label[for="' + el.id + '"]');
      if (l) return clean(l.textContent);
    }
    var wrap = el.closest("label");
    if (wrap) return clean(wrap.textContent);
    if (el.getAttribute("title")) return clean(el.getAttribute("title"));
    return "";
  }
  function linkName(a) {
    if (a.getAttribute("aria-label")) return clean(a.getAttribute("aria-label"));
    var t = "";
    (function walk(n) {
      Array.prototype.forEach.call(n.childNodes, function (c) {
        if (c.nodeType === 3) t += c.nodeValue;
        else if (c.nodeType === 1 && !isHidden(c)) {
          if (c.tagName === "IMG") t += " " + (c.getAttribute("alt") || "") + " ";
          else walk(c);
        }
      });
    })(a);
    return clean(t);
  }
  var LANDMARK = { NAV: "منطقة التنقل", MAIN: "المحتوى الرئيسي", HEADER: "رأس الصفحة", FOOTER: "تذييل الصفحة", ASIDE: "محتوى جانبي" };

  function linearize() {
    var out = [];
    var buf = "";
    function flush() { var t = clean(buf); if (t) out.push({ k: "text", s: t }); buf = ""; }
    function add(k, s, warn) { flush(); out.push({ k: k, s: s, warn: !!warn }); }
    out.push({ k: "page", s: "عنوان الصفحة: «" + document.title.replace(/\s*\[.*\]\s*$/, "") + "»" });
    var lang = document.documentElement.getAttribute("lang");
    if (!lang) out.push({ k: "page", s: "⚠️ لغة الصفحة غير محددة! قد يقرأ قارئ الشاشة النص العربي بنطق لغة أخرى.", warn: true });
    else out.push({ k: "page", s: "لغة الصفحة: " + (lang.indexOf("ar") === 0 ? "العربية" : lang) });

    function walk(node) {
      Array.prototype.forEach.call(node.childNodes, function (n) {
        if (n.nodeType === 3) { buf += n.nodeValue; return; }
        if (n.nodeType !== 1) return;
        var tag = n.tagName;
        if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|LEGEND)$/.test(tag) || isHidden(n)) return;
        if (/^H[1-6]$/.test(tag)) { add("h", "عنوان مستوى " + tag.charAt(1) + ": «" + clean(n.textContent) + "»"); return; }
        if (tag === "IMG") {
          if (!n.hasAttribute("alt")) add("img", "⚠️ صورة بلا نص بديل — سيسمع المستخدم اسم الملف: «" + fileName(n.getAttribute("src")) + "»", true);
          else if (n.getAttribute("alt") !== "") add("img", "صورة: «" + n.getAttribute("alt") + "»");
          return;
        }
        if (n.hasAttribute("data-bg-image")) { add("img", "⚠️ صورة خلفية لا يراها قارئ الشاشة. تلميحها: «" + (n.getAttribute("title") || "") + "»", true); return; }
        if (tag === "A" && n.hasAttribute("href")) {
          var ln = linkName(n);
          if (!ln) add("link", "⚠️ رابط بلا اسم! قد يُقرأ عنوانه: «" + fileName(n.getAttribute("href")) + "»", true);
          else add("link", "رابط: «" + ln + "»");
          return;
        }
        if (/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(tag)) {
          var type = (n.getAttribute("type") || "").toLowerCase();
          if (type === "hidden") return;
          if (tag === "BUTTON" || type === "submit" || type === "button") {
            var bn = clean(tag === "BUTTON" ? n.textContent : n.value);
            add("form", bn ? "زر: «" + bn + "»" : "⚠️ زر بلا اسم", !bn);
            return;
          }
          var nm = nameOf(n);
          var role = tag === "SELECT" ? "قائمة منسدلة" : type === "radio" ? "زر اختيار" : type === "checkbox" ? "مربع اختيار" : "حقل نص";
          add("form", nm ? role + ": «" + nm + "»" : "⚠️ " + role + " بلا تسمية!", !nm);
          return;
        }
        if (tag === "LABEL" && (n.getAttribute("for") || n.querySelector("input,select,textarea"))) {
          var inner = n.querySelector("input,select,textarea");
          if (inner) walk({ childNodes: [inner] });
          return; // نص التسمية يُقرأ مع الحقل نفسه
        }
        if (tag === "FIELDSET") {
          var lg = n.querySelector("legend");
          add("group", "مجموعة: «" + (lg ? clean(lg.textContent) : "بلا اسم") + "»");
          walk(n); flush(); return;
        }
        if (tag === "UL" || tag === "OL") {
          var cnt = Array.prototype.filter.call(n.children, function (c) { return c.tagName === "LI" && !isHidden(c); }).length;
          add("list", "قائمة من " + cnt + " عناصر");
          walk(n); flush(); return;
        }
        if (tag === "TABLE") {
          var cap = n.querySelector("caption");
          var rows = n.rows.length, cols = 0;
          Array.prototype.forEach.call(n.rows, function (r) { cols = Math.max(cols, r.cells.length); });
          var hasTh = !!n.querySelector("th");
          add("table", "جدول" + (cap ? ": «" + clean(cap.textContent) + "»" : "") + " (" + rows + " صفوف، " + cols + " أعمدة)" + (hasTh ? "" : " — بلا خلايا رؤوس"));
          Array.prototype.forEach.call(n.rows, function (r) {
            Array.prototype.forEach.call(r.cells, function (c) { walk(c); buf += " "; flush(); });
          });
          flush(); return;
        }
        if (LANDMARK[tag]) { add("region", "منطقة: " + LANDMARK[tag] + (n.getAttribute("aria-label") ? " «" + n.getAttribute("aria-label") + "»" : "")); walk(n); flush(); return; }
        var block = /^(P|DIV|LI|TD|TH|DD|DT|FIGCAPTION|CAPTION|SECTION|ARTICLE|FORM|BR|TR|BLOCKQUOTE|FIGURE)$/.test(tag);
        if (block) flush();
        walk(n);
        if (block) flush();
      });
    }
    walk(site);
    flush();
    return out;
  }

  var srPanel = null, srItems = [], speaking = false;
  var KIND = { h: "📑", link: "🔗", img: "🖼️", form: "📝", table: "▦", list: "☰", group: "🗂️", region: "📍", text: "💬", page: "📄" };
  function buildPanel() {
    srPanel = document.createElement("aside");
    srPanel.className = "bad-frame bad-sr";
    srPanel.setAttribute("lang", "ar");
    srPanel.setAttribute("dir", "rtl");
    srPanel.setAttribute("aria-labelledby", "bad-sr-h");
    srPanel.innerHTML =
      '<div class="bad-sr__head"><h2 id="bad-sr-h"><span aria-hidden="true">🔊 </span>ماذا يسمع قارئ الشاشة؟</h2>' +
      '<button type="button" class="bad-sr__close" aria-label="إغلاق اللوحة">✕</button></div>' +
      '<p class="bad-sr__hint">قارئ الشاشة برنامج يحوّل النص إلى كلام. هذا تقريب لما يسمعه المستخدم بالترتيب. السطور الحمراء مشكلات.</p>' +
      '<p class="bad-sr__counts"></p>' +
      '<div class="bad-sr__filters" role="group" aria-label="اعرض"><button type="button" data-f="all" aria-pressed="true">الكل</button><button type="button" data-f="h" aria-pressed="false">العناوين</button><button type="button" data-f="link" aria-pressed="false">الروابط</button><button type="button" data-f="img" aria-pressed="false">الصور</button><button type="button" data-f="form" aria-pressed="false">النماذج</button></div>' +
      '<div class="bad-sr__play"><button type="button" class="bad-sr__speak"><span aria-hidden="true">▶️ </span>استمع</button><button type="button" class="bad-sr__stop"><span aria-hidden="true">⏹️ </span>إيقاف</button><span class="bad-sr__msg" role="status"></span></div>' +
      '<ol class="bad-sr__list"></ol>';
    document.body.appendChild(srPanel);
    srPanel.querySelector(".bad-sr__close").addEventListener("click", function () {
      setTool("sr", false);
      frame.querySelector('[data-tool="sr"]').focus();
    });
    Array.prototype.forEach.call(srPanel.querySelectorAll("[data-f]"), function (b) {
      b.addEventListener("click", function () {
        Array.prototype.forEach.call(srPanel.querySelectorAll("[data-f]"), function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        renderSr(b.getAttribute("data-f"));
      });
    });
    srPanel.querySelector(".bad-sr__speak").addEventListener("click", speakAll);
    srPanel.querySelector(".bad-sr__stop").addEventListener("click", stopSpeak);
  }
  function renderSr(filter) {
    srItems = linearize();
    var c = { h: 0, link: 0, warn: 0 };
    srItems.forEach(function (i) { if (i.k === "h") c.h++; if (i.k === "link") c.link++; if (i.warn) c.warn++; });
    srPanel.querySelector(".bad-sr__counts").innerHTML = "📑 العناوين: <b>" + c.h + "</b> · 🔗 الروابط: <b>" + c.link + "</b> · ⚠️ المشكلات: <b>" + c.warn + "</b>";
    var html = srItems.map(function (i, idx) {
      if (filter && filter !== "all" && i.k !== filter) return "";
      return '<li data-i="' + idx + '"' + (i.warn ? ' class="is-warn"' : "") + '><span aria-hidden="true">' + (KIND[i.k] || "") + "</span> " + esc(i.s) + "</li>";
    }).join("");
    srPanel.querySelector(".bad-sr__list").innerHTML = html || "<li>لا يوجد شيء من هذا النوع في الصفحة.</li>";
  }
  function arVoice() {
    if (!("speechSynthesis" in window)) return null;
    var v = speechSynthesis.getVoices();
    for (var i = 0; i < v.length; i++) if (/^ar/i.test(v[i].lang)) return v[i];
    return null;
  }
  function stopSpeak() {
    speaking = false;
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    if (srPanel) Array.prototype.forEach.call(srPanel.querySelectorAll(".is-speaking"), function (x) { x.classList.remove("is-speaking"); });
  }
  function speakAll() {
    var msg = srPanel.querySelector(".bad-sr__msg");
    if (!("speechSynthesis" in window)) { msg.textContent = "المتصفح لا يدعم تحويل النص إلى كلام."; return; }
    var voice = arVoice();
    if (!voice) { msg.textContent = "لا يوجد صوت عربي في هذا المتصفح. جرّب متصفح Microsoft Edge."; return; }
    stopSpeak();
    speaking = true;
    msg.textContent = "";
    var items = srPanel.querySelectorAll(".bad-sr__list li[data-i]");
    var idx = 0;
    (function next() {
      if (!speaking || idx >= items.length) { stopSpeak(); return; }
      var li = items[idx++];
      Array.prototype.forEach.call(items, function (x) { x.classList.remove("is-speaking"); });
      li.classList.add("is-speaking");
      li.scrollIntoView({ block: "nearest" });
      var u = new SpeechSynthesisUtterance(srItems[+li.getAttribute("data-i")].s.replace(/[⚠️«»]/g, ""));
      u.voice = voice; u.lang = voice.lang;
      u.onend = next; u.onerror = next;
      speechSynthesis.speak(u);
    })();
  }
  if ("speechSynthesis" in window) speechSynthesis.getVoices();

  /* --- تتبّع لوحة المفاتيح --- */
  var focusBox = null, lostTimer = null;
  function describe(el) {
    if (!el || el === document.body) return "";
    if (el.tagName === "A") return "رابط: «" + (linkName(el) || "بلا اسم!") + "»";
    if (/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(el.tagName)) {
      var t = (el.getAttribute("type") || "").toLowerCase();
      if (el.tagName === "BUTTON" || t === "submit" || t === "button") return "زر: «" + clean(el.textContent || el.value) + "»";
      return (el.tagName === "SELECT" ? "قائمة منسدلة" : t === "radio" ? "زر اختيار" : "حقل") + ": «" + (nameOf(el) || "بلا تسمية!") + "»";
    }
    return el.getAttribute("aria-label") || el.tagName.toLowerCase();
  }
  function onFocusIn(e) {
    if (!focusBox) return;
    clearTimeout(lostTimer);
    focusBox.querySelector(".bad-focus__now").textContent = (site.contains(e.target) ? "" : "(شريط العرض) ") + describe(e.target);
    focusBox.classList.remove("is-lost");
  }
  function onFocusOut(e) {
    if (!focusBox || !site.contains(e.target)) return;
    lostTimer = setTimeout(function () {
      if (!document.activeElement || document.activeElement === document.body) {
        focusBox.querySelector(".bad-focus__now").textContent = "⚠️ ضاع التركيز! سكربت في الصفحة أزال التركيز عن الرابط.";
        focusBox.classList.add("is-lost");
      }
    }, 30);
  }

  function setTool(name, on) {
    toolState[name] = on;
    var btn = frame.querySelector('[data-tool="' + name + '"]');
    if (btn) btn.setAttribute("aria-pressed", on ? "true" : "false");
    if (name === "gray") site.classList.toggle("bad-gray", on);
    if (name === "big") site.classList.toggle("bad-bigtext", on);
    if (name === "alt") body.classList.toggle("bad-alt-on", on);
    if (name === "sr") {
      if (on) { if (!srPanel) buildPanel(); srPanel.hidden = false; renderSr("all"); body.classList.add("bad-sr-on"); }
      else if (srPanel) { stopSpeak(); srPanel.hidden = true; body.classList.remove("bad-sr-on"); }
    }
    if (name === "focus") {
      if (on && !focusBox) {
        focusBox = document.createElement("div");
        focusBox.className = "bad-frame bad-focus";
        focusBox.setAttribute("lang", "ar");
        focusBox.setAttribute("dir", "rtl");
        focusBox.setAttribute("role", "status");
        focusBox.innerHTML = '<p><strong><span aria-hidden="true">⌨️ </span>اضغط مفتاح Tab للتنقل، وShift+Tab للرجوع.</strong></p><p>التركيز الآن على: <span class="bad-focus__now">—</span></p>';
        document.body.appendChild(focusBox);
        document.addEventListener("focusin", onFocusIn);
        document.addEventListener("focusout", onFocusOut);
      } else if (!on && focusBox) {
        document.removeEventListener("focusin", onFocusIn);
        document.removeEventListener("focusout", onFocusOut);
        focusBox.parentNode.removeChild(focusBox);
        focusBox = null;
      }
    }
    var saved = Object.keys(toolState).filter(function (k) { return toolState[k] && k !== "sr"; });
    try { sessionStorage.setItem("bad-tools", saved.join(",")); } catch (e) { /* تجاهل */ }
    setTimeout(refresh, 0);
  }
  Array.prototype.forEach.call(frame.querySelectorAll("[data-tool]"), function (b) {
    b.addEventListener("click", function () { setTool(b.getAttribute("data-tool"), b.getAttribute("aria-pressed") !== "true"); });
  });

  function refresh() { placeMarkers(); drawAlt(); }
  window.addEventListener("resize", refresh);
  window.addEventListener("load", refresh);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  if ("ResizeObserver" in window) new ResizeObserver(refresh).observe(site);
  refresh();

  try {
    (sessionStorage.getItem("bad-tools") || "").split(",").forEach(function (k) { if (k) setTool(k, true); });
  } catch (e) { /* تجاهل */ }

  if (location.hash && location.hash.indexOf("#bad-") === 0) {
    setTimeout(function () {
      var t = document.getElementById(location.hash.slice(1));
      if (t) { t.scrollIntoView(); t.focus({ preventScroll: true }); }
    }, 60);
  }
})();
