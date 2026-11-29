/* Studio Azuo — links sociais, menu mobile e faixa "made by us" (marquee infinito). */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Links das redes (fonte única: js/config.js) */
  var L = window.AZUO_LINKS || {};
  $$("[data-link]").forEach(function (a) {
    var url = L[a.getAttribute("data-link")];
    if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; }
  });
  var y = $("#year"); if (y) y.textContent = new Date().getFullYear();

  /* Menu mobile */
  var burger = $("#burger"), panel = $("#panel"), closeBtn = $("#panelClose");
  if (burger && panel) {
    var setOpen = function (open) {
      panel.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", String(open));
      panel.setAttribute("aria-hidden", String(!open));
      if (open) panel.removeAttribute("inert"); else panel.setAttribute("inert", "");
      /* foco preso no menu: o resto da página fica inerte enquanto ele está aberto */
      $$("header.site-header, main, footer.footer, .skip").forEach(function (el) {
        if (open) el.setAttribute("inert", ""); else el.removeAttribute("inert");
      });
      document.body.style.overflow = open ? "hidden" : "";
      (open ? closeBtn : burger).focus();
    };
    panel.setAttribute("inert", "");
    burger.addEventListener("click", function () { setOpen(true); });
    closeBtn.addEventListener("click", function () { setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && panel.classList.contains("is-open")) setOpen(false); });
    $$("a", panel).forEach(function (a) { a.addEventListener("click", function () { document.body.style.overflow = ""; }); });
    window.addEventListener("resize", function () { if (window.innerWidth > 1099 && panel.classList.contains("is-open")) setOpen(false); });
  }

  /* Marquee: repete a frase até cobrir a tela, duplica o grupo e anima em velocidade constante */
  var SPEED = 90; // px por segundo, sempre constante
  function buildMarquee(track) {
    var base = $(".marquee__group", track);
    $$(".marquee__group", track).slice(1).forEach(function (g) { g.remove(); });
    var w = base.getBoundingClientRect().width;
    if (!w) return;                                                   // página oculta: refaz quando aparecer
    var guard = 0;
    while (w < window.innerWidth * 1.1 && guard++ < 30) {             // grupo largo o bastante
      Array.prototype.slice.call(base.children, 0, 2).forEach(function (n) { base.appendChild(n.cloneNode(true)); });
      w = base.getBoundingClientRect().width;
    }
    var copy = base.cloneNode(true); copy.setAttribute("aria-hidden", "true"); track.appendChild(copy);
    track.style.setProperty("--shift", w + "px");
    track.style.setProperty("--dur", (w / SPEED).toFixed(2) + "s");
  }
  var tracks = $$(".marquee__track");
  if (tracks.length) {
    var buildAll = function () { tracks.forEach(buildMarquee); };
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(buildAll);
    var t; window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(buildAll, 200); });
  }

  /* Títulos dos blocos (Serviços/Contato): mesma linha, mesmo tamanho, sem quebra que desalinhe a 1ª letra */
  function fitTitles() {
    $$(".svc-list").forEach(function (list) {
      var hs = $$(".svc__body h2", list);
      hs.forEach(function (h) { h.style.fontSize = ""; });
      var min = 0;
      hs.forEach(function (h) {
        if (h.scrollWidth > h.clientWidth + 1) {
          var s = parseFloat(getComputedStyle(h).fontSize) * (h.clientWidth / h.scrollWidth) * 0.97;
          if (!min || s < min) min = s;
        }
      });
      if (min) hs.forEach(function (h) { h.style.fontSize = Math.floor(min) + "px"; });
    });
  }
  /* Vídeos em loop: tocam só enquanto estão visíveis (economiza dados e bateria); respeita quem prefere menos movimento */
  var vids = $$("video.loopvid");
  if (vids.length) {
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      vids.forEach(function (v) { v.controls = true; });
    } else {
      var vo = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          var v = en.target;
          if (en.isIntersecting) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () { v.controls = true; }); }
          else v.pause();
        });
      }, { rootMargin: "150px 0px", threshold: 0.05 });
      vids.forEach(function (v) { vo.observe(v); });
    }
  }
  if ($(".svc-list")) {
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(fitTitles);
    var ft; window.addEventListener("resize", function () { clearTimeout(ft); ft = setTimeout(fitTitles, 120); });
  }

  /* Entrada suave das seções ao rolar (só abaixo da dobra; respeita "reduzir movimento") */
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!calm && "IntersectionObserver" in window) {
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); ro.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    $$(".proj-text, .proj-gallery > *, .nextproj, .svc-cta, .tile, .intro__text, .svc__body, .vision__row").forEach(function (el, i) {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
      var sib = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0;
      el.style.setProperty("--d", (el.classList.contains("tile") ? (sib % 3) * 0.08 : 0) + "s");
      el.classList.add("rv"); ro.observe(el);
    });
  }

  /* Galeria dos projetos: clique para ampliar (setas, Esc e deslizar no celular) */
  var shots = [], allShots = $$(".proj-gallery img");
  if (allShots.length && typeof HTMLDialogElement === "function") {
    var dlg = document.createElement("dialog");
    dlg.className = "lb"; dlg.setAttribute("aria-label", "Imagem ampliada");
    dlg.innerHTML = '<div class="lb__stage"><img class="lb__img" alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="></div><p class="lb__cap" aria-live="polite"></p>' +
      '<span class="lb__count" aria-hidden="true"></span>' +
      '<button type="button" class="lb__btn lb__close" aria-label="Fechar">✕</button>' +
      '<button type="button" class="lb__btn lb__prev" aria-label="Imagem anterior">←</button>' +
      '<button type="button" class="lb__btn lb__next" aria-label="Próxima imagem">→</button>';
    document.body.appendChild(dlg);
    var limg = dlg.querySelector(".lb__img"), lcap = dlg.querySelector(".lb__cap"), lcnt = dlg.querySelector(".lb__count"), cur = 0;
    var show = function (i) {
      cur = (i + shots.length) % shots.length;
      limg.src = shots[cur].currentSrc || shots[cur].src; limg.alt = shots[cur].alt;
      lcap.textContent = shots[cur].alt; lcnt.textContent = (cur + 1) + " / " + shots.length;
    };
    var openAt = function (i) { show(i); if (!dlg.open) dlg.showModal(); document.documentElement.style.overflow = "hidden"; };
    allShots.forEach(function (im) {
      var go = function () {
        var g = im.closest(".proj-gallery");
        shots = Array.prototype.slice.call(g.querySelectorAll("img"));
        openAt(shots.indexOf(im));
      };
      im.setAttribute("tabindex", "0"); im.setAttribute("role", "button");
      im.setAttribute("aria-label", "Ampliar imagem: " + im.alt);
      im.addEventListener("click", go);
      im.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
    dlg.querySelector(".lb__close").addEventListener("click", function () { dlg.close(); });
    dlg.querySelector(".lb__prev").addEventListener("click", function () { show(cur - 1); });
    dlg.querySelector(".lb__next").addEventListener("click", function () { show(cur + 1); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.classList.contains("lb__stage")) dlg.close(); });
    dlg.addEventListener("close", function () { document.documentElement.style.overflow = ""; if (shots[cur]) shots[cur].focus({ preventScroll: true }); });
    dlg.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(cur - 1); else if (e.key === "ArrowRight") show(cur + 1);
    });
    var x0 = null;
    dlg.addEventListener("pointerdown", function (e) { x0 = e.clientX; });
    dlg.addEventListener("pointerup", function (e) {
      if (x0 === null) return; var dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 60) show(cur + (dx < 0 ? 1 : -1));
    });
  }
})();
