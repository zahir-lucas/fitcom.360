/* ==========================================================
   FITCOM 360 — comportamento e motion
   Sem dependências. Respeita prefers-reduced-motion.
   ========================================================== */
(function () {
  "use strict";
  var doc = document.documentElement;
  var cfg = window.FITCOM || { contact: {}, plans: [], testimonials: [] };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  doc.classList.add("js");

  /* ---------- helpers ---------- */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function esc(t) { var d = document.createElement("div"); d.textContent = t; return d.innerHTML; }

  /* ---------- CTA: WhatsApp se configurado, senão Instagram ---------- */
  var c = cfg.contact || {};
  var hasWa = !!c.whatsapp;
  var messages = {
    agendar: "Olá! Quero agendar uma aula com a FITCOM.",
    comecar: "Olá! Quero começar meu treino com a FITCOM.",
    "agendar-final": c.whatsappMessage || "Olá! Quero agendar uma aula com a FITCOM."
  };
  function waLink(msg) { return "https://wa.me/" + c.whatsapp + "?text=" + encodeURIComponent(msg); }
  var ctaHref = hasWa ? waLink(messages["agendar-final"]) : (c.instagram || "https://www.instagram.com/fitcom.360");
  var external = /^https?:/.test(ctaHref);
  function openOutside(a) { a.target = "_blank"; a.rel = "noopener"; }
  $$("[data-cta]").forEach(function (a) {
    if (hasWa) { a.href = waLink(messages[a.dataset.cta] || messages["agendar-final"]); openOutside(a); }
    else if (a.dataset.cta === "agendar-final") { a.href = ctaHref; if (external) openOutside(a); }
  });
  var wa = $("#footer-wa"); if (wa) { if (!hasWa) wa.hidden = true; else if (c.whatsappDisplay) wa.textContent = "WhatsApp " + c.whatsappDisplay; }
  if (c.info) $("#footer-info").textContent = c.info;
  if (c.registration) $("#footer-reg").textContent = c.registration;
  $("#year").textContent = new Date().getFullYear();

  /* ---------- planos (dados em config.js) ---------- */
  var grid = $("#planos-grid");
  if (grid) {
    grid.innerHTML = (cfg.plans || []).map(function (p) {
      var price = p.price
        ? '<p class="plan__price">' + esc(p.price) + (p.period ? " <small>" + esc(p.period) + "</small>" : "") + "</p>"
        : '<p class="plan__ask">Valores sob consulta</p>';
      var cond = p.conditions ? '<p class="plan__cond">' + esc(p.conditions) + "</p>" : "";
      return '<article class="plan' + (p.featured ? " plan--featured" : "") + '" data-reveal>' +
        (p.featured ? '<span class="plan__badge">Mais completo</span>' : "") +
        '<h3 class="plan__name">' + esc(p.name) + "</h3>" +
        '<p class="plan__summary">' + esc(p.summary) + "</p>" + price + cond +
        '<ul class="plan__features">' + p.features.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>" +
        '<a class="btn btn--primary" data-cta="plano" href="' + esc(hasWa ? waLink("Olá! Tenho interesse no plano " + p.name + " da FITCOM.") : ctaHref) + '"' + (external ? ' target="_blank" rel="noopener"' : "") + ">Quero este plano</a></article>";
    }).join("");
  }

  /* ---------- hero: entrada cinematográfica ---------- */
  var hero = $(".hero");
  function startHero() { requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add("is-ready"); }); }); }
  var heroImg = $(".hero__media img");
  if (reduce || (heroImg && heroImg.complete)) startHero();
  else { heroImg.addEventListener("load", startHero); heroImg.addEventListener("error", startHero); setTimeout(startHero, 1500); }

  /* ---------- reveal ao rolar ---------- */
  var revealEls = $$("[data-reveal]");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else { revealEls.forEach(function (el) { el.classList.add("is-in"); }); }

  /* ---------- header adaptativo + parallax + seção ativa (um único rAF) ---------- */
  var header = $("#header");
  var par = $$("[data-parallax]");
  var lastY = window.scrollY, ticking = false;
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle("is-solid", y > 40);
    var goingDown = y > lastY + 4, goingUp = y < lastY - 4;
    if (y > 500 && goingDown && !document.body.classList.contains("menu-open")) header.classList.add("is-hidden");
    else if (goingUp || y <= 500) header.classList.remove("is-hidden");
    if (goingDown || goingUp) lastY = y;
    if (!reduce) {
      var vh = window.innerHeight;
      par.forEach(function (el) {
        var host = el.closest("section,figure") || el;
        var r = host.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        var amt = parseFloat(el.dataset.parallax) || 0.1;
        var shift = (r.top + r.height / 2 - vh / 2) * -amt;
        el.style.transform = "translate3d(0," + shift.toFixed(1) + "px,0)";
      });
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  // item de navegação ativo
  var navLinks = $$(".header__nav a");
  if ("IntersectionObserver" in window) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) navLinks.forEach(function (a) { a.setAttribute("aria-current", a.getAttribute("href") === "#" + e.target.id ? "true" : "false"); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["depoimentos", "planos", "resultados"].forEach(function (id) { var s = document.getElementById(id); if (s) so.observe(s); });
  }

  /* ---------- menu mobile (foco preso, Esc fecha) ---------- */
  var burger = $("#burger"), menu = $("#menu");
  function setMenu(open) {
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    document.body.classList.toggle("menu-open", open);
    if (open) { menu.hidden = false; requestAnimationFrame(function () { menu.classList.add("is-open"); }); header.classList.remove("is-hidden"); $("a", menu).focus(); }
    else { menu.classList.remove("is-open"); setTimeout(function () { if (!menu.classList.contains("is-open")) menu.hidden = true; }, reduce ? 0 : 200); burger.focus(); }
  }
  burger.addEventListener("click", function () { setMenu(burger.getAttribute("aria-expanded") !== "true"); });
  $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("is-open"); document.body.classList.remove("menu-open"); burger.setAttribute("aria-expanded", "false"); setTimeout(function () { menu.hidden = true; }, reduce ? 0 : 200); }); });
  document.addEventListener("keydown", function (e) {
    if (menu.hidden) return;
    if (e.key === "Escape") setMenu(false);
    if (e.key === "Tab") {
      var f = $$("a,button", menu).concat([burger]).filter(function (n) { return !n.hidden; });
      var first = burger, last = f[f.length - 2];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  window.addEventListener("resize", function () { if (window.innerWidth > 860 && !menu.hidden) { menu.hidden = true; menu.classList.remove("is-open"); document.body.classList.remove("menu-open"); burger.setAttribute("aria-expanded", "false"); } });

  /* ---------- depoimentos: carrossel com passagem automática ---------- */
  var track = $("#dep-track");
  if (track) {
    var slides = $$(".dep__slide", track);
    var countEl = $("#dep-count"), barEl = $("#dep-bar");
    var btnPrev = $("#dep-prev"), btnNext = $("#dep-next"), btnPlay = $("#dep-play");
    var viewport = $("#dep-viewport");
    var DELAY = 4500;           // tempo que cada depoimento fica na tela
    var timer = null, userPaused = reduce, hovering = false, visible = false, dragging = false;

    function pad(n) { return (n < 10 ? "0" : "") + n; }
    function currentIndex() {
      var left = track.scrollLeft, best = 0, min = Infinity;
      slides.forEach(function (s, i) { var d = Math.abs(s.offsetLeft - track.offsetLeft - left - parseFloat(getComputedStyle(track).paddingLeft)); if (d < min) { min = d; best = i; } });
      return best;
    }
    function atEnd() { return track.scrollLeft + track.clientWidth >= track.scrollWidth - 4; }
    function goTo(i) {
      var s = slides[Math.max(0, Math.min(slides.length - 1, i))];
      track.scrollTo({ left: s.offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft), behavior: reduce ? "auto" : "smooth" });
    }
    function next() { if (atEnd()) goTo(0); else goTo(currentIndex() + 1); }
    function prev() { if (track.scrollLeft <= 4) goTo(slides.length - 1); else goTo(currentIndex() - 1); }
    function update() {
      var max = track.scrollWidth - track.clientWidth;
      countEl.textContent = pad(atEnd() ? slides.length : currentIndex() + 1) + " / " + pad(slides.length);
      barEl.style.transform = "scaleX(" + (max > 0 ? Math.min(1, track.scrollLeft / max) : 1).toFixed(3) + ")";
    }
    function stop() { clearInterval(timer); timer = null; }
    function start() { stop(); if (!userPaused && !hovering && visible && !dragging && !document.hidden) timer = setInterval(next, DELAY); }

    btnNext.addEventListener("click", function () { next(); start(); });
    btnPrev.addEventListener("click", function () { prev(); start(); });
    btnPlay.addEventListener("click", function () {
      userPaused = !userPaused;
      btnPlay.setAttribute("aria-pressed", String(userPaused));
      btnPlay.setAttribute("aria-label", userPaused ? "Retomar a passagem automática" : "Pausar a passagem automática");
      start();
    });
    viewport.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); next(); start(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); prev(); start(); }
    });
    // pausa enquanto o mouse/foco estão no carrossel
    [viewport].forEach(function (el) {
      el.addEventListener("mouseenter", function () { hovering = true; start(); });
      el.addEventListener("mouseleave", function () { hovering = false; start(); });
      el.addEventListener("focusin", function () { hovering = true; start(); });
      el.addEventListener("focusout", function () { hovering = false; start(); });
      el.addEventListener("touchstart", function () { dragging = true; start(); }, { passive: true });
      el.addEventListener("touchend", function () { dragging = false; setTimeout(start, 1200); }, { passive: true });
    });
    // arrastar com o mouse
    var dx0 = 0, sl0 = 0, mdown = false;
    track.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; mdown = true; dragging = true; dx0 = e.clientX; sl0 = track.scrollLeft; track.style.scrollSnapType = "none"; track.style.scrollBehavior = "auto"; start(); });
    window.addEventListener("pointermove", function (e) { if (mdown) track.scrollLeft = sl0 - (e.clientX - dx0); });
    window.addEventListener("pointerup", function () { if (!mdown) return; mdown = false; dragging = false; track.style.scrollSnapType = ""; track.style.scrollBehavior = ""; var i = currentIndex(); goTo(i); start(); });
    // só passa sozinho quando a seção está visível
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; start(); }, { threshold: 0.35 }).observe(viewport);
    } else { visible = true; }
    document.addEventListener("visibilitychange", start);
    var raf = false;
    track.addEventListener("scroll", function () { if (!raf) { raf = true; requestAnimationFrame(function () { update(); raf = false; }); } }, { passive: true });
    window.addEventListener("resize", update);
    if (reduce) { btnPlay.setAttribute("aria-pressed", "true"); }
    update();
  }

  /* ---------- galeria: arrastar com mouse ---------- */
  var rail = $("#rail");
  if (rail) {
    var down = false, sx = 0, sl = 0, moved = false;
    rail.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft; rail.style.scrollSnapType = "none"; });
    window.addEventListener("pointermove", function (e) { if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 3) moved = true; rail.scrollLeft = sl - dx; });
    window.addEventListener("pointerup", function () { if (!down) return; down = false; rail.style.scrollSnapType = ""; });
    rail.addEventListener("dragstart", function (e) { e.preventDefault(); });
  }
})();
