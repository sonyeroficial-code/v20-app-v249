(function () {
  "use strict";

  if (window.__loginBanknoteCarouselV244) return;
  window.__loginBanknoteCarouselV244 = true;

  var banknotes = [
    { name: "Bebote", src: "/assets/billete-bebote-meliodas-v247.webp" },
    { name: "José Olaya", src: "/assets/pantallas/voucher/billetes/jose-olaya.webp" },
    { name: "Andrés Avelino Cáceres", src: "/assets/pantallas/voucher/billetes/andres-avelino-caceres.webp" },
    { name: "José Quiñones", src: "/assets/pantallas/voucher/billetes/jose-quinones.webp" },
    { name: "Miguel Grau", src: "/assets/pantallas/voucher/billetes/miguel-grau.webp" },
    { name: "Alfonso Ugarte", src: "/assets/pantallas/voucher/billetes/alfonso-ugarte.webp" },
    { name: "Santa Rosa de Lima", src: "/assets/pantallas/voucher/billetes/santa-rosa-de-lima.webp" },
    { name: "María Parado de Bellido", src: "/assets/pantallas/voucher/billetes/maria-parado-de-bellido.webp" },
    { name: "Pedro Paulet", src: "/assets/pantallas/voucher/billetes/pedro-paulet.webp" },
    { name: "Francisco Bolognesi", src: "/assets/pantallas/voucher/billetes/francisco-bolognesi.webp" },
    { name: "Abraham Valdelomar", src: "/assets/pantallas/voucher/billetes/abraham-valdelomar.webp" }
  ];

  var prefersReducedMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var installFrame = 0;

  function make(tag, className) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    return node;
  }

  function realIndexForPhysical(physicalIndex) {
    if (physicalIndex === 0) return banknotes.length - 1;
    if (physicalIndex === banknotes.length + 1) return 0;
    return physicalIndex - 1;
  }

  function enhanceCarousel(host) {
    var hero = host.querySelector(".bebote-banknote-hero");
    if (!hero || hero.dataset.banknoteCarouselV244 === "1") return;

    hero.dataset.banknoteCarouselV244 = "1";
    hero.classList.add("login-banknote-carousel-ready");
    hero.setAttribute("role", "region");
    hero.setAttribute("aria-label", "Carrusel de billetes");
    hero.textContent = "";

    var carousel = make("div", "login-banknote-carousel");
    var viewport = make("div", "login-banknote-viewport");
    var track = make("div", "login-banknote-track");
    var meta = make("div", "login-banknote-meta");
    var indicators = make("div", "login-banknote-indicators");
    var caption = make("div", "login-banknote-caption");
    var rendered = [banknotes[banknotes.length - 1]].concat(banknotes, banknotes[0]);
    var slides = [];
    var dots = [];

    viewport.setAttribute("aria-label", "Desliza para cambiar de billete");
    caption.setAttribute("aria-live", "polite");
    caption.setAttribute("aria-atomic", "true");

    rendered.forEach(function (banknote, physicalIndex) {
      var slide = make("figure", "login-banknote-slide");
      var image = document.createElement("img");
      var clone = physicalIndex === 0 || physicalIndex === rendered.length - 1;
      var realIndex = realIndexForPhysical(physicalIndex);

      slide.dataset.realIndex = String(realIndex);
      slide.dataset.physicalIndex = String(physicalIndex);
      if (clone) slide.setAttribute("aria-hidden", "true");

      image.src = banknote.src;
      image.alt = clone ? "" : "Billete de " + banknote.name;
      image.decoding = "async";
      image.loading = realIndex < 2 ? "eager" : "lazy";
      image.draggable = false;
      slide.appendChild(image);
      track.appendChild(slide);
      slides.push(slide);
    });

    banknotes.forEach(function (_, index) {
      var dot = make("span", "login-banknote-dot");
      dot.dataset.index = String(index);
      dot.setAttribute("aria-hidden", "true");
      indicators.appendChild(dot);
      dots.push(dot);
    });

    meta.appendChild(indicators);
    meta.appendChild(caption);
    viewport.appendChild(track);
    carousel.appendChild(viewport);
    carousel.appendChild(meta);
    hero.appendChild(carousel);

    var state = {
      currentReal: 0,
      currentPhysical: 1,
      targetPhysical: 1,
      timer: 0,
      settleTimer: 0,
      scrollFrame: 0,
      programmatic: false,
      interacted: false
    };
    hero.__banknoteCarouselV244 = state;

    function updateActive(realIndex) {
      realIndex = (realIndex + banknotes.length) % banknotes.length;
      state.currentReal = realIndex;
      slides.forEach(function (slide) {
        slide.classList.toggle(
          "is-active",
          Number(slide.dataset.realIndex) === realIndex &&
          Number(slide.dataset.physicalIndex) === state.currentPhysical
        );
      });
      dots.forEach(function (dot, index) {
        dot.classList.toggle("is-active", index === realIndex);
      });
      caption.textContent = banknotes[realIndex].name + " · " +
        (realIndex + 1) + " de " + banknotes.length;
    }

    function targetLeft(physicalIndex) {
      var slide = slides[physicalIndex];
      if (!slide) return 0;
      return Math.max(0, slide.offsetLeft - (viewport.clientWidth - slide.offsetWidth) / 2);
    }

    function centerPhysical(physicalIndex, smooth) {
      var slide = slides[physicalIndex];
      if (!slide) return;
      state.targetPhysical = physicalIndex;
      state.currentPhysical = physicalIndex;
      state.programmatic = !!smooth;
      updateActive(realIndexForPhysical(physicalIndex));
      viewport.scrollTo({
        left: targetLeft(physicalIndex),
        behavior: smooth && !prefersReducedMotion ? "smooth" : "auto"
      });
      if (!smooth || prefersReducedMotion) settle();
    }

    function nearestPhysical() {
      var center = viewport.scrollLeft + viewport.clientWidth / 2;
      var nearest = 0;
      var distance = Infinity;
      slides.forEach(function (slide, index) {
        var slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
        var nextDistance = Math.abs(center - slideCenter);
        if (nextDistance < distance) {
          nearest = index;
          distance = nextDistance;
        }
      });
      return nearest;
    }

    function schedule(delay) {
      clearTimeout(state.timer);
      if (prefersReducedMotion || document.hidden || !hero.isConnected) return;
      state.timer = window.setTimeout(function () {
        var nextPhysical = state.currentPhysical + 1;
        if (nextPhysical > banknotes.length + 1) nextPhysical = 1;
        centerPhysical(nextPhysical, true);
      }, delay || 4700);
    }

    function settle() {
      clearTimeout(state.settleTimer);
      var physicalIndex = state.programmatic ? state.targetPhysical : nearestPhysical();
      state.programmatic = false;

      if (physicalIndex === 0) {
        state.currentPhysical = banknotes.length;
        viewport.scrollTo({ left: targetLeft(banknotes.length), behavior: "auto" });
      } else if (physicalIndex === banknotes.length + 1) {
        state.currentPhysical = 1;
        viewport.scrollTo({ left: targetLeft(1), behavior: "auto" });
      } else {
        state.currentPhysical = physicalIndex;
      }

      updateActive(realIndexForPhysical(state.currentPhysical));
      schedule();
    }

    function queueSettle() {
      clearTimeout(state.settleTimer);
      state.settleTimer = window.setTimeout(settle, 150);
    }

    function pauseForGesture() {
      state.interacted = true;
      clearTimeout(state.timer);
      state.programmatic = false;
      clearTimeout(state.settleTimer);
    }

    viewport.addEventListener("pointerdown", pauseForGesture, { passive: true });
    viewport.addEventListener("touchstart", pauseForGesture, { passive: true });
    viewport.addEventListener("pointerup", queueSettle, { passive: true });
    viewport.addEventListener("pointercancel", queueSettle, { passive: true });
    viewport.addEventListener("touchend", queueSettle, { passive: true });
    viewport.addEventListener("scroll", function () {
      if (state.scrollFrame) return;
      state.scrollFrame = requestAnimationFrame(function () {
        state.scrollFrame = 0;
        if (!state.programmatic) {
          var physicalIndex = nearestPhysical();
          state.currentPhysical = physicalIndex;
          updateActive(realIndexForPhysical(physicalIndex));
        }
        queueSettle();
      });
    }, { passive: true });

    if ("onscrollend" in viewport) {
      viewport.addEventListener("scrollend", settle, { passive: true });
    }

    document.addEventListener("visibilitychange", function () {
      if (!hero.isConnected) return;
      if (document.hidden) clearTimeout(state.timer);
      else schedule(1200);
    });

    updateActive(0);
    [0, 90, 280].forEach(function (delay) {
      window.setTimeout(function () {
        if (!hero.isConnected || state.interacted) return;
        centerPhysical(1, false);
      }, delay);
    });
    schedule(4700);
  }

  function enhanceSellerBadge(host, inputSelector) {
    var input = host.querySelector(inputSelector);
    var field = input && input.closest(".field");
    if (!input || !field || field.querySelector(".login-seller-verified")) return;

    var badge = make("img", "login-seller-verified");
    badge.src = "/assets/verified-badge-blue-v253.svg";
    badge.alt = "";
    badge.setAttribute("role", "img");
    badge.setAttribute("aria-label", "Vendedor verificado");
    field.appendChild(badge);

    function updateBadge() {
      var value = String(input.value || "").trim().toUpperCase();
      var verified = value === "SONYER";
      badge.hidden = !verified;
      if (!verified) return;

      var style = getComputedStyle(input);
      var canvas = updateBadge.canvas || (updateBadge.canvas = document.createElement("canvas"));
      var context = canvas.getContext("2d");
      context.font = style.fontWeight + " " + style.fontSize + " " + style.fontFamily;
      var textWidth = context.measureText(input.value).width;
      var paddingLeft = parseFloat(style.paddingLeft) || 58;
      var badgeWidth = badge.offsetWidth || 18;
      var maximum = Math.max(paddingLeft, input.clientWidth - badgeWidth - 18);
      badge.style.left = Math.min(maximum, paddingLeft + textWidth + 7) + "px";
    }

    input.addEventListener("input", updateBadge, { passive: true });
    window.addEventListener("resize", updateBadge, { passive: true });
    [0, 100, 360, 900].forEach(function (delay) {
      window.setTimeout(updateBadge, delay);
    });
  }

  function install() {
    installFrame = 0;
    document.querySelectorAll("app-login-user").forEach(function (host) {
      enhanceCarousel(host);
      enhanceSellerBadge(host, "#login-seller-id");
    });
    document.querySelectorAll("app-cambiarpassword").forEach(function (host) {
      enhanceSellerBadge(host, "#change-seller-id");
    });
    document.querySelectorAll("app-recuperar-password").forEach(function (host) {
      enhanceSellerBadge(host, "#recovery-seller");
    });
    document.querySelectorAll("app-registrar-user").forEach(function (host) {
      enhanceSellerBadge(host, "#register-seller-id");
    });
  }

  function scheduleInstall() {
    if (installFrame) return;
    installFrame = requestAnimationFrame(install);
  }

  new MutationObserver(scheduleInstall).observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scheduleInstall, { once: true });
  } else {
    scheduleInstall();
  }
})();
