/* Belal Elmorshdy — portfolio interactions
   No dependencies. Everything degrades gracefully. */
(function () {
    "use strict";

    var doc = document.documentElement;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var wide = window.matchMedia("(min-width: 720px)");

    /* ---------- language ------------------------------------------------ */
    var toggle = document.querySelector("[data-lang-toggle]");
    var STORE = "be-lang";

    function applyLang(lang) {
        doc.lang = lang;
        doc.dir = lang === "ar" ? "rtl" : "ltr";
        if (toggle) {
            toggle.textContent = lang === "ar" ? "EN" : "ع";
            toggle.setAttribute("aria-label", lang === "ar" ? "Switch to English" : "التبديل إلى العربية");
        }
        try { localStorage.setItem(STORE, lang); } catch (e) {}
    }

    var saved = null;
    try { saved = localStorage.getItem(STORE); } catch (e) {}
    if (saved === "en" || saved === "ar") applyLang(saved);

    if (toggle) {
        toggle.addEventListener("click", function () {
            applyLang(doc.lang === "ar" ? "en" : "ar");
        });
    }

    /* ---------- header, progress, parallax ------------------------------ */
    var head = document.querySelector(".site-head");
    var bar = document.querySelector(".progress");
    var lastY = window.pageYOffset;
    var ticking = false;

    var parallaxItems = [].slice.call(document.querySelectorAll("[data-parallax]")).map(function (el) {
        return { el: el, speed: parseFloat(el.getAttribute("data-parallax")) || 0.06 };
    });

    function onFrame() {
        var y = window.pageYOffset;
        var h = doc.scrollHeight - window.innerHeight;

        if (bar) {
            var p = h > 0 ? Math.min(1, Math.max(0, y / h)) : 0;
            bar.style.transform = "scaleX(" + p + ")";
        }

        if (head) {
            head.classList.toggle("is-solid", y > 40);
            if (y > 220 && y > lastY + 4) head.classList.add("is-hidden");
            else if (y < lastY - 4 || y < 120) head.classList.remove("is-hidden");
        }
        lastY = y;

        if (!reduce && wide.matches) {
            var vh = window.innerHeight;
            for (var i = 0; i < parallaxItems.length; i++) {
                var item = parallaxItems[i];
                var r = item.el.getBoundingClientRect();
                if (r.bottom < -200 || r.top > vh + 200) continue;
                var centre = r.top + r.height / 2 - vh / 2;
                var shift = -centre * item.speed;
                item.el.style.transform = "translate3d(0," + shift.toFixed(2) + "px,0)";
            }
        }

        ticking = false;
    }

    function requestFrame() {
        if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(onFrame);
        }
    }

    window.addEventListener("scroll", requestFrame, { passive: true });
    window.addEventListener("resize", requestFrame);
    onFrame();

    /* ---------- reveal on scroll ---------------------------------------- */
    var revealEls = [].slice.call(document.querySelectorAll("[data-reveal]"));
    if ("IntersectionObserver" in window && !reduce) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var el = entry.target;
                var delay = parseFloat(el.getAttribute("data-delay")) || 0;
                el.style.transitionDelay = delay + "ms";
                el.classList.add("is-in");
                io.unobserve(el);
            });
        }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
        revealEls.forEach(function (el) { io.observe(el); });
    } else {
        revealEls.forEach(function (el) { el.classList.add("is-in"); });
    }

    /* ---------- section nav --------------------------------------------- */
    var navLinks = [].slice.call(document.querySelectorAll(".head-nav a[href^='#']"));
    var navTargets = navLinks.map(function (a) {
        return document.getElementById(a.getAttribute("href").slice(1));
    });
    if ("IntersectionObserver" in window && navTargets.some(Boolean)) {
        var spy = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                navLinks.forEach(function (a, i) {
                    a.classList.toggle("is-active", navTargets[i] === entry.target);
                });
            });
        }, { rootMargin: "-45% 0px -45% 0px", threshold: 0 });
        navTargets.forEach(function (t) { if (t) spy.observe(t); });
    }

    /* ---------- phone menu ------------------------------------------------ */
    var menuBtn = document.querySelector("[data-menu-toggle]");
    if (menuBtn && head) {
        menuBtn.addEventListener("click", function () {
            var open = head.classList.toggle("is-menu");
            menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
        });
        [].slice.call(document.querySelectorAll(".head-nav a")).forEach(function (a) {
            a.addEventListener("click", function () {
                head.classList.remove("is-menu");
                menuBtn.setAttribute("aria-expanded", "false");
            });
        });
    }

    /* ---------- lightbox ------------------------------------------------- */
    var lb = document.querySelector(".lightbox");
    var tiles = [].slice.call(document.querySelectorAll(".tile"));
    if (!lb || !tiles.length) return;

    var lbImg = lb.querySelector(".lb-img");
    var lbTitle = lb.querySelector(".lb-title");
    var lbNote = lb.querySelector(".lb-note");
    var lbCount = lb.querySelector(".lb-count");
    var index = 0;
    var lastFocus = null;

    function paint() {
        var tile = tiles[index];
        var img = tile.querySelector("img");
        lbImg.src = img.getAttribute("data-full") || img.src;
        lbImg.alt = img.alt;
        lbTitle.textContent = tile.getAttribute("data-title") || "";
        lbNote.textContent = doc.lang === "ar"
            ? (tile.getAttribute("data-note-ar") || "")
            : (tile.getAttribute("data-note-en") || "");
        lbCount.textContent = (index + 1) + " / " + tiles.length;
    }

    function open(i) {
        index = i;
        lastFocus = document.activeElement;
        paint();
        lb.classList.add("is-open");
        lb.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        lb.querySelector(".lb-close").focus();
    }

    function close() {
        lb.classList.remove("is-open");
        lb.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
        if (lastFocus) lastFocus.focus();
    }

    function step(dir) {
        index = (index + dir + tiles.length) % tiles.length;
        paint();
    }

    tiles.forEach(function (tile, i) {
        tile.addEventListener("click", function () { open(i); });
    });

    lb.querySelector(".lb-close").addEventListener("click", close);
    lb.querySelector(".lb-prev").addEventListener("click", function () { step(-1); });
    lb.querySelector(".lb-next").addEventListener("click", function () { step(1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });

    document.addEventListener("keydown", function (e) {
        if (!lb.classList.contains("is-open")) return;
        if (e.key === "Escape") close();
        else if (e.key === "ArrowRight") step(doc.dir === "rtl" ? -1 : 1);
        else if (e.key === "ArrowLeft") step(doc.dir === "rtl" ? 1 : -1);
    });

    /* keep the note language in sync while the box is open */
    if (toggle) toggle.addEventListener("click", function () {
        if (lb.classList.contains("is-open")) paint();
    });
})();
