/** Contact page: general enquiry form that opens WhatsApp with a pre-filled message. */
(function () {
  "use strict";
  var AOF = window.AOF;
  var form = document.getElementById("enquiry-form");
  if (!form) return;

  function setError(el, msg) {
    var wrap = el.closest(".field");
    wrap.classList.toggle("has-error", !!msg);
    el.setAttribute("aria-invalid", msg ? "true" : "false");
    wrap.querySelector(".field__error").textContent = msg || "";
    return !msg;
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var f = form.elements;
    var name = f.name.value.trim(), mobile = f.mobile.value.replace(/[\s\-().]/g, "").replace(/^\+?91(?=\d{10}$)/, "").replace(/^0(?=\d{10}$)/, "");
    var topic = f.topic.value, message = f.message.value.trim();
    var ok = [
      setError(f.name, name ? "" : "Please enter your name."),
      setError(f.mobile, /^[6-9]\d{9}$/.test(mobile) ? "" : "Enter a valid 10-digit Indian mobile number."),
      setError(f.message, message.length >= 5 ? "" : "Please tell us briefly what you need.")
    ];
    if (ok.indexOf(false) !== -1) { form.querySelector(".has-error input, .has-error textarea").focus(); return; }

    var text = [
      "*ASIAN OFFICE FURNITURE*", "*NEW ENQUIRY*", "",
      "Name: " + name,
      "Mobile: +91 " + mobile.slice(0, 5) + " " + mobile.slice(5),
      f.company.value.trim() ? "Company: " + f.company.value.trim() : "",
      "Topic: " + topic, "",
      message
    ].filter(function (l, i, a) { return l !== "" || a[i - 1] !== ""; }).join("\n");
    var win = window.open(AOF.whatsapp.enquiryUrl(text), "_blank");
    if (win) win.opener = null;
    else location.href = AOF.whatsapp.enquiryUrl(text);
    AOF.toast("WhatsApp opened with your message – press Send to deliver it.");
  });
})();
