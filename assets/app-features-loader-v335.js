(function () {
  "use strict";

  var classicScripts = [
    "/assets/setup-account-flow-v1.js?v=256",
    "/assets/setup-account-home-v216.js?v=252",
    "/assets/add-movement-fullscreen-v71.js?v=71",
    "/assets/notifications-current-v235.js?v=262",
    "/assets/live-balance-v136.js?v=139",
    "/assets/recovery-phone-v20.js?v=14",
    "/assets/platform-biometric-v20-v43.js",
    "/assets/biometric-autologin-v20-v43.js",
    "/assets/biometric-intro-v20-v43.js?v=45",
    "/assets/biometric-profile-v20-v44.js?v=48",
    "/assets/home-modern-header-v49.js?v=51",
    "/assets/home-search-setting-v233.js?v=262",
    "/assets/home-swipe-delete-v55.js",
    "/assets/home-more-panel-smooth-v56.js",
    "/assets/voucher-banknotes-v109.js?v=109",
    "/assets/seller-id-uppercase.js?v=1",
    "/assets/supabase-users-transfer-contact-v238.js?v=272",
    "/assets/registered-user-autocomplete-v238.js?v=238",
    "/assets/sms-token-firebase-v202.js?v=202",
    "/assets/account-profile-current-v234.js?v=249",
    "/assets/home-animations-lazy-v334.js",
    "/assets/pantallas/voucher/bancos/v10-bank-voucher-logic-v190.js?v=190",
    "/assets/recarga-historial-runtime-v86.js",
    "/assets/recarga-entry-v96.js?v=96",
    "/assets/recarga-monto-ui-v96.js?v=96",
    "/assets/transaction-limits-v106.js?v=108",
    "/assets/transfer-note-input-v143.js?v=143",
    "/assets/android-screen-theme-v274.js?v=274",
    "/assets/contacts-flat-v238.js?v=238",
    "/assets/peru-phone-inputs-v291.js?v=293",
    "/assets/voucher-home-adaptation-v239.js?v=317",
    "/assets/voucher-company-full-v240.js?v=240",
    "/assets/yapear-home-adaptation-v325.js?v=325",
    "/assets/banco-destino-yape-v187.js?v=187",
    "/assets/login-bebote-clean-v209.js?v=209",
    "/assets/login-banknote-carousel-v244.js?v=254",
    "/assets/auth-home-adaptation-v215.js?v=271",
    "/assets/auth-eye-verified-adaptation-v318.js?v=319",
    "/assets/forced-password-change-prefill-v322.js?v=322",
    "/assets/login-error-in-submit-v323.js?v=323",
    "/assets/register-error-in-submit-v324.js?v=324",
    "/assets/qr-save-iphone-scanner-v272.js?v=272",
    "/assets/email-receipts-v267.js?v=267"
  ];

  var moduleScripts = [
    "/assets/nuevo-numero-sin-espacios-v292.js?v=292",
    "/assets/yapear-default-contacts-only-v242.js?v=242",
    "/assets/yapear-sticky-scroll-v287.js?v=290",
    "/assets/company-name-format-v239.js?v=239",
    "/assets/firebase-v10-auth-loader-v334.js",
    "/assets/fcm-push-loader-v334.js"
  ];

  function append(src, type, ordered) {
    if (document.querySelector('script[data-v335-src="' + src + '"]')) return;
    var script = document.createElement("script");
    script.src = src;
    script.dataset.v335Src = src;
    if (type) script.type = type;
    if (ordered) script.async = false;
    document.body.appendChild(script);
  }

  function loadFeatures() {
    classicScripts.forEach(function (src) { append(src, "", true); });
    moduleScripts.forEach(function (src) { append(src, "module", false); });
  }

  function afterFirstScreen() {
    if ("requestIdleCallback" in window) {
      requestIdleCallback(loadFeatures, { timeout: 700 });
    } else {
      setTimeout(loadFeatures, 180);
    }
  }

  if (document.readyState !== "loading") afterFirstScreen();
  else document.addEventListener("DOMContentLoaded", afterFirstScreen, { once: true });
})();
