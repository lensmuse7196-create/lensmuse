/* Insane Lensmuse — interactions & GSAP animations */
(function () {
  "use strict";

  var root = document.documentElement;
  var year = document.querySelectorAll("[data-year]");
  year.forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // If GSAP failed to load, show everything and keep the site fully usable.
  if (!window.gsap) {
    root.classList.remove("js");
    initFaq(false);
    initFilters(false);
    initContactForm();
    initMenu(false);
    return;
  }

  var gsap = window.gsap;
  var hasST = !!window.ScrollTrigger;
  var hasSplit = !!window.SplitText;
  if (hasST) gsap.registerPlugin(window.ScrollTrigger);
  if (hasSplit) gsap.registerPlugin(window.SplitText);

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  gsap.defaults({ ease: "power3.out", duration: 1 });

  initMenu(true);
  initHeader();
  initFaq(true);
  initFilters(true);
  initContactForm();
  initServiceNav();
  initLightbox();

  if (reduce) {
    gsap.set(".curtain", { autoAlpha: 0 });
    gsap.set("[data-reveal], [data-split], .aperture, .wa-float", { clearProps: "all", autoAlpha: 1 });
    gsap.set(".hero-visual .arch", { clipPath: "none" });
    return;
  }

  initCurtain();
  initWhatsAppButton();
  initCursor();
  initMagnetic();

  // Wait for fonts so text splits on the final line breaks.
  var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  fontsReady.then(function () {
    initSplitHeadings();
    initHero();
    initReveals();
    initStatement();
    initMarquee();
    initHorizontalServices();
    initParallax();
    initAperture();
    initFooterScript();
    if (hasST) window.ScrollTrigger.refresh();
  });

  /* ---------------- Page curtain ---------------- */
  function initCurtain() {
    var curtain = document.querySelector(".curtain");
    if (!curtain) return;
    var logo = curtain.querySelector(".logo");
    var tl = gsap.timeline();
    tl.to(logo, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out" }, 0)
      .to(logo, { autoAlpha: 0, duration: 0.3 }, 0.6)
      .to(curtain, { scaleY: 0, transformOrigin: "top", duration: 0.9, ease: "expo.inOut" }, 0.7);

    // Animate out on internal navigation
    document.addEventListener("click", function (e) {
      var a = e.target.closest("a");
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      var href = a.getAttribute("href");
      if (!href || a.target === "_blank" || a.hasAttribute("download")) return;
      if (/^(mailto:|tel:|#|https?:)/i.test(href)) return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.hash) return;
      e.preventDefault();
      curtain.classList.add("is-leaving");
      gsap.set(curtain, { transformOrigin: "bottom", visibility: "visible" });
      gsap.to(curtain, {
        scaleY: 1, duration: 0.6, ease: "expo.inOut",
        onComplete: function () { location.href = a.href; }
      });
    });
    // Back/forward cache: make sure the curtain isn't left covering the page.
    window.addEventListener("pageshow", function (e) {
      if (e.persisted) { curtain.classList.remove("is-leaving"); gsap.set(curtain, { scaleY: 0 }); }
    });
  }

  /* ---------------- Floating WhatsApp button ---------------- */
  function initWhatsAppButton() {
    var wa = document.querySelector(".wa-float");
    if (!wa) return;
    gsap.fromTo(wa,
      { autoAlpha: 0, y: 30, scale: 0.6 },
      { autoAlpha: 1, y: 0, scale: 1, duration: 0.9, delay: 1.6, ease: "back.out(1.8)" });
  }

  /* ---------------- Header ---------------- */
  function initHeader() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    var last = 0;
    var hidden = false;
    function onScroll() {
      var y = window.scrollY;
      header.classList.toggle("is-scrolled", y > 40);
      if (root.classList.contains("menu-open")) return;
      var goDown = y > last && y > 300;
      if (goDown !== hidden) {
        hidden = goDown;
        gsap.to(header, { yPercent: hidden ? -100 : 0, duration: 0.5, ease: "power3.out" });
      }
      last = y;
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------------- Mobile menu ---------------- */
  function initMenu(animated) {
    var btn = document.querySelector(".menu-toggle");
    var menu = document.querySelector(".mobile-menu");
    if (!btn || !menu) return;
    var links = menu.querySelectorAll("li, .mm-foot");
    var tl = null;
    if (animated) {
      tl = gsap.timeline({ paused: true })
        .set(menu, { visibility: "visible" })
        .fromTo(menu, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "expo.inOut" })
        .from(links, { yPercent: 60, autoAlpha: 0, stagger: 0.06, duration: 0.6 }, "-=0.35");
    }
    function setOpen(open) {
      root.classList.toggle("menu-open", open);
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.style.overflow = open ? "hidden" : "";
      if (tl) { open ? tl.timeScale(1).play() : tl.timeScale(1.6).reverse(); }
      else { menu.style.visibility = open ? "visible" : "hidden"; menu.style.clipPath = open ? "none" : ""; }
    }
    btn.addEventListener("click", function () { setOpen(!root.classList.contains("menu-open")); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && root.classList.contains("menu-open")) { setOpen(false); btn.focus(); }
    });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { if (root.classList.contains("menu-open")) setOpen(false); });
    });
  }

  /* ---------------- Split headings ---------------- */
  function initSplitHeadings() {
    var heads = document.querySelectorAll("[data-split]");
    heads.forEach(function (el) {
      if (!hasSplit) { gsap.set(el, { visibility: "visible" }); return; }
      var inHero = !!el.closest(".hero, .page-hero, .notfound");
      window.SplitText.create(el, {
        type: "lines",
        mask: "lines",
        linesClass: "line",
        autoSplit: true,
        onSplit: function (self) {
          gsap.set(el, { visibility: "visible" });
          return gsap.from(self.lines, {
            yPercent: 110,
            duration: 1.2,
            stagger: 0.1,
            ease: "expo.out",
            delay: inHero ? 1.0 : 0,
            scrollTrigger: inHero || !hasST ? null : { trigger: el, start: "top 85%", once: true }
          });
        }
      });
    });
  }

  /* ---------------- Hero ---------------- */
  function initHero() {
    var hero = document.querySelector(".hero");
    if (!hero) return;
    var tl = gsap.timeline({ delay: 1.05 });
    tl.fromTo(".hero-visual .arch",
        { clipPath: "inset(100% 0% 0% 0% round 999px 999px 0px 0px)" },
        { clipPath: "inset(0% 0% 0% 0% round 999px 999px 0px 0px)", duration: 1.6, ease: "expo.inOut" }, 0)
      .from(".hero-visual .frame-fill", { scale: 1.35, duration: 2, ease: "expo.out" }, 0.3)
      .to(".aperture", { autoAlpha: 1, duration: 0.6 }, 1.1)
      .from(".aperture", { scale: 0.4, rotate: -120, duration: 1.3, ease: "back.out(1.6)" }, 1.1)
      .from(".hero .eyebrow, .hero .lead, .hero-actions, .hero-meta", { y: 24, autoAlpha: 0, stagger: 0.12, duration: 0.9 }, 0.5);
  }

  /* ---------------- Generic reveals ---------------- */
  function initReveals() {
    var items = gsap.utils.toArray("[data-reveal]");
    if (!items.length) return;
    if (!hasST) { gsap.to(items, { autoAlpha: 1, y: 0, stagger: 0.08 }); return; }
    window.ScrollTrigger.batch(items, {
      start: "top 88%",
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.12, ease: "power3.out", overwrite: true });
      }
    });
  }

  /* ---------------- Word-by-word scrubbed statement ---------------- */
  function initStatement() {
    if (!hasST) return;
    document.querySelectorAll("[data-scrub-words]").forEach(function (el) {
      var words;
      if (hasSplit) {
        words = new window.SplitText(el, { type: "words", wordsClass: "w" }).words;
      } else {
        words = [el];
      }
      gsap.fromTo(words, { opacity: 0.14 }, {
        opacity: 1, stagger: 0.1, ease: "none",
        scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true }
      });
    });
  }

  /* ---------------- Marquee ---------------- */
  function initMarquee() {
    document.querySelectorAll(".marquee-track").forEach(function (track) {
      var group = track.querySelector(".marquee-group");
      if (!group) return;
      var clone = group.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      track.appendChild(clone);
      var tween = gsap.to(track, { xPercent: -50, duration: 38, ease: "none", repeat: -1 });
      // Speed up / reverse with scroll velocity
      if (hasST) {
        window.ScrollTrigger.create({
          trigger: track, start: "top bottom", end: "bottom top",
          onUpdate: function (self) {
            var v = gsap.utils.clamp(-4, 4, self.getVelocity() / 300);
            gsap.to(tween, { timeScale: self.direction === 1 ? 1 + Math.abs(v) : -1 - Math.abs(v), duration: 0.3, overwrite: true });
          }
        });
      }
    });
  }

  /* ---------------- Pinned horizontal services (desktop) ---------------- */
  function initHorizontalServices() {
    var section = document.querySelector(".hscroll");
    var track = section && section.querySelector(".hscroll-track");
    if (!track || !hasST) return;
    var mm = gsap.matchMedia();
    mm.add("(min-width: 901px)", function () {
      var distance = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
      var tween = gsap.to(track, {
        x: function () { return -distance(); },
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: function () { return "+=" + distance(); },
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          anticipatePin: 1
        }
      });
      gsap.utils.toArray(".svc-card .glyph").forEach(function (g) {
        gsap.fromTo(g, { rotate: -40 }, {
          rotate: 40, ease: "none",
          scrollTrigger: { trigger: g.closest(".svc-card"), containerAnimation: tween, start: "left right", end: "right left", scrub: true }
        });
      });
    });
  }

  /* ---------------- Parallax ---------------- */
  function initParallax() {
    if (!hasST) return;
    gsap.utils.toArray("[data-parallax]").forEach(function (el) {
      var amt = parseFloat(el.getAttribute("data-parallax")) || 10;
      gsap.fromTo(el, { yPercent: -amt }, {
        yPercent: amt, ease: "none",
        scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true }
      });
    });
    gsap.utils.toArray(".cta-arches span").forEach(function (el, i) {
      gsap.from(el, {
        scaleY: 0.2, transformOrigin: "bottom", ease: "none",
        scrollTrigger: { trigger: el.closest(".cta"), start: "top bottom", end: "center center", scrub: 1 + i * 0.3 }
      });
    });
    gsap.utils.toArray(".ghost-arch").forEach(function (el) {
      gsap.from(el, { yPercent: 20, autoAlpha: 0, duration: 1.8, delay: 1, ease: "expo.out" });
    });
  }

  /* ---------------- Aperture rotates with scroll ---------------- */
  function initAperture() {
    if (!hasST) return;
    gsap.utils.toArray(".aperture-blades").forEach(function (blades) {
      gsap.to(blades, {
        rotate: 180, transformOrigin: "50% 50%", ease: "none",
        scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 1 }
      });
    });
  }

  /* ---------------- Big footer script ---------------- */
  function initFooterScript() {
    if (!hasST) return;
    var big = document.querySelector(".footer-big");
    if (!big) return;
    gsap.from(big, {
      yPercent: 40, autoAlpha: 0, letterSpacing: "0.08em", duration: 1.6, ease: "expo.out",
      scrollTrigger: { trigger: big, start: "top 95%", once: true }
    });
  }

  /* ---------------- Cursor ---------------- */
  function initCursor() {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    var c = document.createElement("div");
    c.className = "cursor";
    c.setAttribute("aria-hidden", "true");
    c.innerHTML = '<span class="cursor-label">View</span>';
    document.body.appendChild(c);
    var label = c.firstChild;
    gsap.set(c, { xPercent: -50, yPercent: -50 });
    var xTo = gsap.quickTo(c, "x", { duration: 0.45, ease: "power3" });
    var yTo = gsap.quickTo(c, "y", { duration: 0.45, ease: "power3" });
    var shown = false;
    window.addEventListener("pointermove", function (e) {
      if (!shown) { shown = true; gsap.set(c, { x: e.clientX, y: e.clientY }); gsap.to(c, { opacity: 1, duration: 0.3 }); }
      xTo(e.clientX); yTo(e.clientY);
    });
    document.addEventListener("mouseleave", function () { shown = false; gsap.to(c, { opacity: 0, duration: 0.3 }); });
    document.addEventListener("pointerover", function (e) {
      var view = e.target.closest("[data-cursor='view']");
      var link = e.target.closest("a, button, [data-magnetic]");
      var size = view ? 78 : link ? 36 : 14;
      c.classList.toggle("is-view", !!view);
      gsap.to(c, { width: size, height: size, duration: 0.4, ease: "power3.out", overwrite: "auto" });
      gsap.to(label, { opacity: view ? 1 : 0, duration: view ? 0.3 : 0.15, delay: view ? 0.1 : 0, overwrite: "auto" });
    });
  }

  /* ---------------- Magnetic buttons ---------------- */
  function initMagnetic() {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    document.querySelectorAll("[data-magnetic]").forEach(function (el) {
      var xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
      var yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.3);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.4);
      });
      el.addEventListener("pointerleave", function () { xTo(0); yTo(0); });
    });
  }

  /* ---------------- FAQ accordion ---------------- */
  function initFaq(animated) {
    document.querySelectorAll(".faq-q").forEach(function (q) {
      var panel = document.getElementById(q.getAttribute("aria-controls"));
      if (!panel) return;
      q.addEventListener("click", function () {
        var open = q.getAttribute("aria-expanded") === "true";
        q.setAttribute("aria-expanded", String(!open));
        if (!animated) { panel.hidden = open; return; }
        if (open) {
          gsap.to(panel, { height: 0, duration: 0.5, ease: "power3.inOut", onComplete: function () { panel.hidden = true; } });
        } else {
          panel.hidden = false;
          gsap.fromTo(panel, { height: 0 }, { height: "auto", duration: 0.6, ease: "power3.out" });
        }
      });
    });
  }

  /* ---------------- Work filters ---------------- */
  function initFilters(animated) {
    var buttons = document.querySelectorAll(".filter-btn");
    var items = document.querySelectorAll(".work-page-grid .work-item");
    if (!buttons.length || !items.length) return;
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var f = btn.getAttribute("data-filter");
        buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
        var show = [], hide = [];
        items.forEach(function (it) {
          var match = f === "all" || (it.getAttribute("data-cat") || "").split(" ").indexOf(f) > -1;
          (match ? show : hide).push(it);
        });
        if (!animated) {
          hide.forEach(function (it) { it.hidden = true; });
          show.forEach(function (it) { it.hidden = false; });
          return;
        }
        gsap.to(items, {
          autoAlpha: 0, y: 20, duration: 0.3, stagger: 0.02, overwrite: true,
          onComplete: function () {
            hide.forEach(function (it) { it.hidden = true; });
            show.forEach(function (it) { it.hidden = false; });
            gsap.fromTo(show, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.07 });
            if (hasST) window.ScrollTrigger.refresh();
          }
        });
      });
    });
  }

  /* ---------------- Services page side nav ---------------- */
  function initServiceNav() {
    var links = document.querySelectorAll(".svc-nav a");
    if (!links.length || !("IntersectionObserver" in window)) return;
    var map = {};
    links.forEach(function (l) { map[l.getAttribute("href").slice(1)] = l; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (l) { l.classList.remove("is-active"); });
          var l = map[en.target.id];
          if (l) l.classList.add("is-active");
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll(".svc-detail[id]").forEach(function (s) { io.observe(s); });
  }

  /* ---------------- Lightbox for the portfolio ---------------- */
  function initLightbox() {
    var links = Array.prototype.slice.call(document.querySelectorAll("[data-lightbox]"));
    if (!links.length) return;
    var box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Photo viewer");
    box.innerHTML = '<img alt=""><p class="lightbox-cap"></p>' +
      '<button class="lightbox-btn lightbox-close" type="button" aria-label="Close">&times;</button>' +
      '<button class="lightbox-btn lightbox-prev" type="button" aria-label="Previous photo">&larr;</button>' +
      '<button class="lightbox-btn lightbox-next" type="button" aria-label="Next photo">&rarr;</button>';
    document.body.appendChild(box);
    var im = box.querySelector("img"), cap = box.querySelector(".lightbox-cap");
    var idx = 0, opener = null, isOpen = false;
    function visible() { return links.filter(function (l) { return !l.closest(".work-item").hidden; }); }
    function show(i, dir) {
      var list = visible();
      idx = (i + list.length) % list.length;
      var a = list[idx], thumb = a.querySelector("img");
      gsap.fromTo(im, { autoAlpha: 0, x: (dir || 0) * 40 }, { autoAlpha: 1, x: 0, duration: 0.5, ease: "power3.out" });
      im.src = a.getAttribute("href");
      im.alt = thumb ? thumb.alt : "";
      cap.innerHTML = a.getAttribute("data-caption") || "";
    }
    function open(a) {
      opener = a; isOpen = true;
      show(visible().indexOf(a), 0);
      document.body.style.overflow = "hidden";
      gsap.to(box, { autoAlpha: 1, duration: 0.4 });
      box.querySelector(".lightbox-close").focus();
    }
    function close() {
      isOpen = false;
      document.body.style.overflow = "";
      gsap.to(box, { autoAlpha: 0, duration: 0.35 });
      if (opener) opener.focus();
    }
    links.forEach(function (a) {
      a.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); open(a); });
    });
    box.querySelector(".lightbox-close").addEventListener("click", close);
    box.querySelector(".lightbox-prev").addEventListener("click", function () { show(idx - 1, -1); });
    box.querySelector(".lightbox-next").addEventListener("click", function () { show(idx + 1, 1); });
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    document.addEventListener("keydown", function (e) {
      if (!isOpen) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") show(idx + 1, 1);
      if (e.key === "ArrowLeft") show(idx - 1, -1);
    });
  }

  /* ---------------- Contact form: Web3Forms (falls back to email app until a key is set) ---------------- */
  function initContactForm() {
    var form = document.querySelector("[data-contact-form]");
    if (!form) return;
    var status = form.querySelector(".form-status");
    var button = form.querySelector('button[type="submit"]');
    var buttonHtml = button ? button.innerHTML : "";
    var keyInput = form.querySelector('input[name="access_key"]');
    function hasKey() { return !!(keyInput && keyInput.value && keyInput.value.indexOf("YOUR_") !== 0); }
    var waUrl = form.getAttribute("data-whatsapp");

    function setStatus(html, isError) {
      if (!status) return;
      status.innerHTML = html;
      status.style.color = isError ? "#a33a2f" : "";
      if (window.gsap) window.gsap.fromTo(status, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.5 });
    }
    function setSending(on) {
      if (!button) return;
      button.disabled = on;
      button.style.opacity = on ? "0.6" : "";
      button.innerHTML = on ? "Sending&hellip;" : buttonHtml;
    }
    function summary(d) {
      return [
        "Name: " + (d.get("name") || ""),
        "Email: " + (d.get("email") || ""),
        "Phone: " + (d.get("phone") || ""),
        "Service: " + (d.get("service") || ""),
        "Event / shoot date: " + (d.get("date") || ""),
        "",
        d.get("message") || ""
      ].join("\n");
    }
    function openEmailApp(d) {
      var subject = "Enquiry: " + (d.get("service") || "General") + " - " + (d.get("name") || "");
      window.location.href = "mailto:" + form.getAttribute("data-email") +
        "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(summary(d));
      setStatus("Your email app should open with your message ready to send.");
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var d = new FormData(form);
      if (d.get("botcheck")) return; // spam bot filled the hidden field
      if (!hasKey() || !window.fetch) { openEmailApp(d); return; }

      // Make the email you receive easy to read and reply to
      d.set("subject", "New enquiry: " + (d.get("service") || "General") + " from " + (d.get("name") || "website visitor"));
      d.set("replyto", d.get("email") || "");
      setSending(true);
      setStatus("");
      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(Object.fromEntries(d))
      })
        .then(function (res) { return res.json().then(function (j) { return { ok: res.ok, json: j }; }); })
        .then(function (r) {
          if (!r.ok || !r.json.success) throw new Error(r.json && r.json.message);
          form.reset();
          setStatus("Thank you! Your enquiry has been sent. We'll get back to you soon.");
        })
        .catch(function () {
          setStatus('Sorry, your message could not be sent. Please try again, or ' +
            '<a href="' + waUrl + '" target="_blank" rel="noopener" style="text-decoration:underline">message us on WhatsApp</a>.', true);
        })
        .then(function () { setSending(false); });
    });
  }
})();
