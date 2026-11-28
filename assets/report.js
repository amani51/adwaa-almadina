/*
 * تقرير التقييم: مطابقة صفحة واحدة لكل معايير WCAG 2.0، مقسمة حسب المبادئ الأربعة (مثل العرض الأصلي).
 * يُبنى من الملاحظات (annotations.js) والإخفاقات الإضافية (BAD_EXTRA).
 * الرابط: report.html?v=before|after&p=home|news|tickets|survey|template
 */
(function () {
  "use strict";
  var W = window.BAD_WCAG, NOTES = window.BAD_NOTES, EXTRA = window.BAD_EXTRA, NA = window.BAD_NA;
  var q = new URLSearchParams(location.search);
  var v = q.get("v") === "after" ? "after" : "before";
  var p = q.get("p") || "home";
  if (!/^(home|news|tickets|survey|template)$/.test(p)) p = "home";
  var PAGE_NAME = { home: "الصفحة الرئيسية", news: "صفحة الأخبار", tickets: "صفحة التذاكر", survey: "صفحة الاستبيان", template: "صفحة القالب" };
  var VNAME = { before: "غير المتاحة", after: "المتاحة" };
  var out = document.getElementById("report");

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function two(n) { return n < 10 ? "0" + n : String(n); }
  function techLink(t) {
    var x = W.tech[t];
    return x ? '<a href="https://www.w3.org/WAI/WCAG22/Techniques/' + x[0] + "/" + t + '" lang="en" dir="ltr">' + t + "</a>: " + x[1] : "";
  }

  // جمع ما يخص كل معيار من الملاحظات (الصفحة + القالب) والإخفاقات الإضافية
  var map = {};
  function addNotes(pg) {
    (NOTES[v + "/" + pg] || []).forEach(function (n) {
      (n.refs || []).forEach(function (r) {
        if (!r.sc) return;
        (map[r.sc] = map[r.sc] || []).push({ t: r.t, n: n.n, title: n.t, page: pg });
      });
    });
  }
  addNotes(p);
  if (p !== "template") addNotes("template");
  ((EXTRA[v] && EXTRA[v].all) || []).concat((EXTRA[v] && EXTRA[v][p]) || []).forEach(function (e) {
    (map[e.sc] = map[e.sc] || []).push({ t: e.t, text: e.text });
  });

  function result(sc) {
    if (v === "before" && map[sc]) return "fail";
    return NA.indexOf(sc) !== -1 ? "na" : "pass";
  }
  function resHtml(r, guideline) {
    if (r === "fail") return '<span class="res res-fail"><i aria-hidden="true">✗</i>' + (guideline ? "فشل بعض المعايير" : "فشل") + "</span>";
    if (r === "na") return '<span class="res res-na"><i aria-hidden="true">–</i>لا ينطبق</span>';
    return '<span class="res res-pass"><i aria-hidden="true">✓</i>' + (guideline ? "تحققت المعايير" : "نجاح") + "</span>";
  }
  function evidence(sc, r) {
    var items = map[sc] || [];
    if (r === "na") return '<ul class="ev"><li>لا يوجد في الصفحة محتوى يخص هذا المعيار (مثل الفيديو أو الصوت).</li></ul>';
    if (!items.length) return "";
    var seen = {};
    var lis = items.map(function (e) {
      if (e.text) return "<li>" + (e.t ? techLink(e.t) + " — " : "") + esc(e.text) + "</li>";
      var key = e.page + e.n + e.t;
      if (seen[key]) return "";
      seen[key] = 1;
      var noteLink = '<a href="' + v + "/" + e.page + ".html?ann=1#bad-note-" + e.n + '">الملاحظة ' + two(e.n) + (e.page !== p ? " في صفحة القالب" : "") + ": " + esc(e.title) + "</a>";
      return "<li>" + (e.t ? techLink(e.t) + " — " : "") + noteLink + "</li>";
    }).join("");
    return '<p class="ev-h"><strong>' + (r === "fail" ? "سبب الفشل:" : "كيف تحقق:") + '</strong></p><ul class="ev">' + lis + "</ul>";
  }

  // ملخص بسيط في أعلى التقرير
  var failed = { A: 0, AA: 0, AAA: 0 }, total = 0;
  W.sc.forEach(function (s) { if (result(s[0]) === "fail") { failed[s[1]]++; total++; } });
  var pageNotes = NOTES["before/" + p] || [];
  var conceptCount = {};
  pageNotes.forEach(function (n) { (n.c || []).forEach(function (c) { conceptCount[c] = (conceptCount[c] || 0) + 1; }); });

  var h = "<h1>تقرير تقييم " + PAGE_NAME[p] + " " + VNAME[v] + "</h1>";
  h += '<p><a class="bad-btn bad-btn--light" href="' + v + "/" + p + '.html?ann=1">افتح الصفحة مع الملاحظات</a> ' +
       '<a class="bad-btn bad-btn--light" href="report.html?v=' + (v === "before" ? "after" : "before") + "&p=" + p + '">قارن بتقرير ' + PAGE_NAME[p] + " " + VNAME[v === "before" ? "after" : "before"] + "</a></p>";
  h += '<h2>الخلاصة</h2>';
  if (v === "before") {
    h += '<p class="res res-fail" style="font-size:1.1rem"><i aria-hidden="true">✗</i>هذه الصفحة لا تحقق إرشادات WCAG: فشلت في ' + total + " معيارًا.</p>";
    h += '<ul class="bad-summary"><li>المستوى A (الأساسي): <b>' + failed.A + "</b></li><li>المستوى AA: <b>" + failed.AA + "</b></li><li>المستوى AAA (الأعلى): <b>" + failed.AAA + "</b></li></ul>";
  } else {
    h += '<p class="res res-pass" style="font-size:1.1rem"><i aria-hidden="true">✓</i>هذه الصفحة تحقق معايير WCAG التي تخص محتواها.</p>';
  }
  if (Object.keys(conceptCount).length) {
    h += "<p><strong>" + (v === "before" ? "المشكلات" : "الحلول") + " حسب مفاهيم الوحدة:</strong></p><ul class=\"bad-summary\">" +
      Object.keys(conceptCount).map(function (c) { return "<li><span aria-hidden=\"true\">📘 </span>" + W.concepts[c] + ": <b>" + conceptCount[c] + "</b></li>"; }).join("") + "</ul>";
  }
  h += '<p class="bad-note-box">اضغط على اسم أي إرشاد في الجداول لترى معاييره ونتيجة كل معيار. المستوى A هو الحد الأدنى، وAA المستوى المطلوب عادة، وAAA أعلى مستوى.</p>';

  W.principles.forEach(function (pr) {
    var gl = W.guidelines.filter(function (g) { return g.n.charAt(0) === pr.n; });
    h += '<h2 id="pr-' + pr.n + '">' + pr.n + ". " + pr.ar + "</h2>";
    h += '<p class="bad-report-actions"><button type="button" data-x="open" data-pr="' + pr.n + '">توسيع كل الصفوف</button><button type="button" data-x="close" data-pr="' + pr.n + '">طي كل الصفوف</button></p>';
    h += '<table class="bad-rt" data-pr="' + pr.n + '"><caption>مطابقة ' + PAGE_NAME[p] + " " + VNAME[v] + " لإرشادات WCAG 2.0 — " + pr.ar + "</caption>";
    h += '<thead><tr><th scope="col">#</th><th scope="col">العنوان</th><th scope="col">الوصف</th><th scope="col">النتيجة</th></tr></thead><tbody>';
    gl.forEach(function (g) {
      var scs = W.sc.filter(function (s) { return s[0].indexOf(g.n + ".") === 0; });
      var gRes = scs.some(function (s) { return result(s[0]) === "fail"; }) ? "fail" : "pass";
      var ids = scs.map(function (s) { return "sc-" + s[0].replace(/\./g, "-"); }).join(" ");
      h += '<tr class="g"><th scope="row"><bdi>' + g.n + '</bdi></th><td><button type="button" class="tg" aria-expanded="false" aria-controls="' + ids + '">' + g.ar + "</button></td><td>" + g.d + "</td><td>" + resHtml(gRes, true) + "</td></tr>";
      scs.forEach(function (s) {
        var r = result(s[0]);
        h += '<tr class="c" id="sc-' + s[0].replace(/\./g, "-") + '" hidden><td><bdi>' + s[0] + "</bdi></td>" +
          '<td><a href="https://www.w3.org/WAI/WCAG22/Understanding/' + s[3] + '">' + s[2] + '</a> <span class="bad-lvl">(<bdi>' + s[1] + "</bdi>)</span></td>" +
          "<td>" + s[4] + evidence(s[0], r) + "</td><td>" + resHtml(r) + "</td></tr>";
      });
    });
    h += "</tbody></table>";
  });
  out.innerHTML = h;

  function setRows(btn, open) {
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.getAttribute("aria-controls").split(" ").forEach(function (id) {
      var row = document.getElementById(id);
      if (row) row.hidden = !open;
    });
  }
  out.addEventListener("click", function (e) {
    var t = e.target.closest("button");
    if (!t) return;
    if (t.classList.contains("tg")) setRows(t, t.getAttribute("aria-expanded") !== "true");
    if (t.hasAttribute("data-x")) {
      var table = out.querySelector('table[data-pr="' + t.getAttribute("data-pr") + '"]');
      Array.prototype.forEach.call(table.querySelectorAll("button.tg"), function (b) { setRows(b, t.getAttribute("data-x") === "open"); });
    }
  });
})();
