/* سلوكيات النسخة المتاحة */
(function () {
  "use strict";
  // التاريخ: نص موجود في الصفحة، والسكربت يحدّثه فقط (دون document.write)
  var today = document.getElementById("today");
  if (today) {
    try {
      today.textContent = new Date().toLocaleDateString("ar-JO-u-nu-latn", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    } catch (e) { /* يبقى النص المكتوب */ }
  }

  // القائمة السريعة: الانتقال فقط عند الضغط على زر «انتقال»
  var qm = document.getElementById("qm");
  if (qm) {
    qm.addEventListener("submit", function (e) {
      e.preventDefault();
      var s = qm.querySelector("select");
      if (s.value) location.href = s.value;
    });
  }

  // الاستبيان: رسالة شكر يعلنها قارئ الشاشة (role="status")
  var survey = document.getElementById("survey");
  if (survey) {
    survey.addEventListener("submit", function (e) {
      e.preventDefault();
      document.getElementById("thanks").textContent = "✔ شكرًا لك! وصلت إجاباتك (هذا إرسال تجريبي).";
    });
  }
})();
