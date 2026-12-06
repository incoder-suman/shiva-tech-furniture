/**
 * Thank-you / hand-off page. We cannot know whether the customer pressed "Send"
 * in WhatsApp, so the page explains the next step and offers to reopen or copy the message.
 */
(function () {
  "use strict";
  var AOF = window.AOF;
  var e = AOF.esc;
  var root = document.getElementById("thanks-root");
  if (!root) return;

  var req = null;
  try { req = JSON.parse(localStorage.getItem("aof_last_request") || "null"); } catch (err) { req = null; }
  var refParam = AOF.qs("ref");
  if (req && refParam && req.reference !== refParam) req = null;
  var blocked = AOF.qs("blocked") === "1";

  if (!req) {
    root.innerHTML = '<div class="thanks__card">' +
      "<h1>No recent quotation request found</h1>" +
      "<p class=\"lead\">Build your quotation list from the catalogue and submit it from the checkout page. You can also message us directly on WhatsApp.</p>" +
      '<div class="thanks__actions"><a class="btn btn--primary" href="products.html">Explore Our Collection</a>' +
      '<a class="btn btn--wa" href="' + AOF.whatsapp.enquiryUrl() + '" target="_blank" rel="noopener">' + AOF.icon("whatsapp", "icon--fill") + "Chat on WhatsApp</a></div></div>";
    return;
  }

  var clipboardMode = req.mode === "clipboard";
  root.innerHTML = '<div class="thanks__card">' +
    '<div class="thanks__icon">' + AOF.icon("whatsapp", "icon--fill") + "</div>" +
    "<h1>Your quotation request is ready to send</h1>" +
    '<p class="lead">' + (blocked
      ? "Your browser blocked WhatsApp from opening automatically. Use the button below to open it."
      : "We have opened WhatsApp with your request pre-filled. <strong>Your request is only sent after you press Send in WhatsApp.</strong>") + "</p>" +
    '<div class="thanks__ref">' + e(req.reference) + " <small>Quotation reference</small></div>" +
    '<ol class="thanks__steps">' +
      "<li>Check that WhatsApp opened a chat with Asian Office Furniture by Shiva Tech Furniture (" + AOF.business.phoneDisplay + ").</li>" +
      (clipboardMode
        ? "<li>Your product list is long, so we copied the full message. <strong>Paste it into the chat</strong> below the short intro.</li>"
        : "<li>Review the pre-filled message – you can add notes before sending.</li>") +
      "<li>Press <strong>Send</strong>. Our team will reply with the quotation, availability and delivery details.</li>" +
    "</ol>" +
    '<div class="thanks__actions">' +
      '<a class="btn btn--wa btn--lg" id="reopen-wa" href="' + e(req.url) + '" target="_blank" rel="noopener">' + AOF.icon("whatsapp", "icon--fill") + (blocked ? "Open WhatsApp" : "Open WhatsApp again") + "</a>" +
      '<button type="button" class="btn btn--outline btn--lg" data-copy>' + AOF.icon("copy") + "Copy message</button>" +
    "</div>" +
    '<div class="message-preview">' +
      '<div class="message-preview__head"><h2>Message preview</h2><span class="field__hint">' + req.products + " products · " + req.units + " units</span></div>" +
      '<pre tabindex="0" aria-label="WhatsApp message preview">' + e(req.message) + "</pre>" +
    "</div>" +
    '<div class="after-send">' +
      "<p>Sent the message on WhatsApp? You can clear your quotation list, or keep it for later reference.</p>" +
      '<button type="button" class="btn btn--light" data-clear-sent>' + AOF.icon("trash") + "I've sent it – clear my list</button>" +
    "</div>" +
    '<p class="note-text" style="margin-top:18px">If WhatsApp is not available on this device, email the copied message to ' +
      '<a href="mailto:' + AOF.business.email + "?subject=" + encodeURIComponent("Quotation request " + req.reference) + '">' + AOF.business.email + "</a> or call " +
      '<a href="' + AOF.business.phoneHref + '">' + AOF.business.phoneDisplay + "</a>.</p>" +
  "</div>";

  root.addEventListener("click", function (ev) {
    if (ev.target.closest("[data-copy]")) {
      AOF.whatsapp.copyText(req.message).then(function (ok) {
        AOF.toast(ok ? "Message copied. Paste it into WhatsApp or email." : "Copy failed – please select the message preview and copy it manually.", { type: ok ? "" : "error" });
      });
    }
    if (ev.target.closest("#reopen-wa") && clipboardMode) AOF.whatsapp.copyText(req.message);
    var clr = ev.target.closest("[data-clear-sent]");
    if (clr) {
      AOF.cart.clear();
      clr.disabled = true;
      clr.innerHTML = AOF.icon("check") + "List cleared";
      AOF.toast("Your quotation list has been cleared.", { link: { href: "products.html", text: "Browse products" } });
    }
  });
})();
