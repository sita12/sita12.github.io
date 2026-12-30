(function () {
  "use strict";

  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var animate = hasGsap && !reduce;

  if (animate) root.classList.add("anim");
  else if (!reduce) root.classList.add("io");
  if (!animate) root.classList.add("no-anim");

  var isLight = function () {
    return root.dataset.theme ? root.dataset.theme === "light" : window.matchMedia("(prefers-color-scheme: light)").matches;
  };

  /* ── Theme ─────────────────────────────────────────────────────────── */
  var toggle = $("#theme-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      root.dataset.theme = isLight() ? "dark" : "light";
      try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
    });
  }

  /* ── Split headings into words (for the rise-in) ───────────────────── */
  $$(".split").forEach(function (el) {
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var w = document.createElement("span"); w.className = "word";
            var i = document.createElement("span"); i.textContent = part;
            w.appendChild(i); frag.appendChild(w);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    };
    walk(el);
  });

  /* ── Statement: one span per word, lit as you scroll ───────────────── */
  var lit = $("#lit");
  var litWords = [];
  if (lit) {
    var words = lit.textContent.trim().split(/\s+/);
    lit.textContent = "";
    words.forEach(function (w, i) {
      var s = document.createElement("span"); s.className = "w"; s.textContent = w;
      lit.appendChild(s);
      if (i < words.length - 1) lit.appendChild(document.createTextNode(" "));
      litWords.push(s);
    });
  }

  /* ── Smooth scroll ─────────────────────────────────────────────────── */
  var lenis = null;
  if (animate && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on("scroll", window.ScrollTrigger.update);
    window.gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    window.gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: id === "#top" ? 0 : -80, duration: 1.4 });
      else target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      history.replaceState(null, "", id);
      if (id !== "#top") target.setAttribute("tabindex", "-1"), target.focus({ preventScroll: true });
    });
  });

  /* ── Intro ─────────────────────────────────────────────────────────── */
  var heroStarted = false;
  function startHero() {
    if (heroStarted) return;
    heroStarted = true;
    if (!animate) return;
    var g = window.gsap;
    g.to(".hero-title .line > span", { y: 0, duration: 1.4, ease: "expo.out", stagger: 0.12, delay: 0.15 });
    g.to(".hero-in", { opacity: 1, y: 0, duration: 1.1, ease: "power3.out", stagger: 0.1, delay: 0.45 });
  }

  function runLoader() {
    var num = $("#loader-num");
    var rise = $(".loader-rise");
    if (reduce || !num) { root.classList.add("loaded"); startHero(); return; }
    var start = performance.now();
    var duration = 1500;
    var tick = function (now) {
      var p = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      num.textContent = Math.round(eased * 100);
      if (rise) rise.style.transform = "translateY(" + (150 - eased * 190) + "px)";
      if (p < 1) requestAnimationFrame(tick);
      else setTimeout(function () { root.classList.add("loaded"); startHero(); }, 220);
    };
    requestAnimationFrame(tick);
  }
  runLoader();
  // The inline 3 s safety net in <head> can lift the loader first; start the hero then too.
  new MutationObserver(function () { if (root.classList.contains("loaded")) startHero(); })
    .observe(root, { attributes: true, attributeFilter: ["class"] });

  /* ── Water surface (hero) ──────────────────────────────────────────── */
  (function water() {
    var canvas = $("#water");
    if (!canvas || reduce) return;
    var ctx = canvas.getContext("2d");
    var scale, w, h, cur, prev, img, visible = true, last = null;

    function size() {
      var r = canvas.getBoundingClientRect();
      scale = r.width < 700 ? 5 : 4;
      w = Math.max(2, Math.ceil(r.width / scale));
      h = Math.max(2, Math.ceil(r.height / scale));
      canvas.width = w; canvas.height = h;
      cur = new Float32Array(w * h); prev = new Float32Array(w * h);
      img = ctx.createImageData(w, h);
    }

    function drop(px, py, radius, strength) {
      var cx = Math.round(px / scale), cy = Math.round(py / scale);
      for (var y = -radius; y <= radius; y++) {
        for (var x = -radius; x <= radius; x++) {
          var d = Math.sqrt(x * x + y * y);
          if (d > radius) continue;
          var tx = cx + x, ty = cy + y;
          if (tx < 1 || ty < 1 || tx >= w - 1 || ty >= h - 1) continue;
          prev[ty * w + tx] += strength * Math.cos((d / radius) * Math.PI * 0.5);
        }
      }
    }

    function step() {
      for (var y = 1; y < h - 1; y++) {
        var row = y * w;
        for (var x = 1; x < w - 1; x++) {
          var i = row + x;
          var v = (cur[i - 1] + cur[i + 1] + cur[i - w] + cur[i + w]) * 0.5 - prev[i];
          prev[i] = v * 0.972;
        }
      }
      var t = cur; cur = prev; prev = t;
    }

    function render() {
      var data = img.data, light = isLight();
      var hr = light ? 255 : 214, hg = light ? 255 : 251, hb = 255;
      var sr = light ? 6 : 0, sg = light ? 70 : 18, sb = light ? 96 : 32;
      for (var y = 1; y < h - 1; y++) {
        var row = y * w;
        for (var x = 1; x < w - 1; x++) {
          var i = row + x, o = i * 4;
          var l = (cur[i - 1] - cur[i + 1]) + (cur[i - w] - cur[i + w]);
          if (l > 0) {
            data[o] = hr; data[o + 1] = hg; data[o + 2] = hb; data[o + 3] = l * 2.2 > 200 ? 200 : l * 2.2;
          } else {
            data[o] = sr; data[o + 1] = sg; data[o + 2] = sb; data[o + 3] = -l * 1.6 > 150 ? 150 : -l * 1.6;
          }
        }
      }
      ctx.putImageData(img, 0, 0);
    }

    function frame() {
      if (visible && !document.hidden) {
        if (Math.random() < 0.06) drop(Math.random() * w * scale, Math.random() * h * scale, 2 + (Math.random() * 2 | 0), 60 + Math.random() * 70);
        step(); render();
      }
      requestAnimationFrame(frame);
    }

    var hero = canvas.parentElement;
    hero.addEventListener("pointermove", function (e) {
      var r = canvas.getBoundingClientRect();
      var x = e.clientX - r.left, y = e.clientY - r.top;
      if (last) {
        var dx = x - last.x, dy = y - last.y;
        if (dx * dx + dy * dy < 64) return;
      }
      last = { x: x, y: y };
      drop(x, y, 3, 110);
    }, { passive: true });
    hero.addEventListener("pointerdown", function (e) {
      var r = canvas.getBoundingClientRect();
      drop(e.clientX - r.left, e.clientY - r.top, 6, 420);
    });

    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(hero);
    var rt;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(size, 150); });
    size();
    for (var k = 0; k < 6; k++) drop(Math.random() * w * scale, Math.random() * h * scale, 4, 220);
    requestAnimationFrame(frame);
  })();

  /* ── Bubbles across the page ───────────────────────────────────────── */
  (function bubbles() {
    var canvas = $("#bubbles");
    if (!canvas || reduce) return;
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W, H, list = [];
    function size() {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = W < 700 ? 12 : 24;
      list = [];
      for (var i = 0; i < n; i++) list.push(make(true));
    }
    function make(anywhere) {
      return {
        x: Math.random() * W, y: anywhere ? Math.random() * H : H + 20,
        r: 1.5 + Math.random() * 5.5, v: 0.25 + Math.random() * 0.7,
        a: Math.random() * Math.PI * 2, s: 0.6 + Math.random() * 1.4
      };
    }
    function frame() {
      if (!document.hidden) {
        ctx.clearRect(0, 0, W, H);
        var light = isLight();
        var stroke = light ? "rgba(10,127,138,0.32)" : "rgba(150,232,240,0.28)";
        var shine = light ? "rgba(255,255,255,0.85)" : "rgba(214,251,255,0.55)";
        for (var i = 0; i < list.length; i++) {
          var b = list[i];
          b.y -= b.v; b.a += 0.02 * b.s;
          var x = b.x + Math.sin(b.a) * 6 * b.s;
          if (b.y < -20) list[i] = make(false);
          ctx.beginPath(); ctx.arc(x, b.y, b.r, 0, Math.PI * 2);
          ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke();
          ctx.beginPath(); ctx.arc(x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.28, 0, Math.PI * 2);
          ctx.fillStyle = shine; ctx.fill();
        }
      }
      requestAnimationFrame(frame);
    }
    window.addEventListener("resize", size);
    size();
    requestAnimationFrame(frame);
  })();

  /* ── Depth gauge, nav, abyss ───────────────────────────────────────── */
  var gaugeNum = $("#gauge-num"), gaugeZone = $("#gauge-zone"), nav = $(".nav");
  var zones = $$("[data-zone]");
  var lastY = window.scrollY, ticking = false;
  function onScroll() {
    var y = window.scrollY;
    var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    var p = Math.min(1, Math.max(0, y / max));
    root.style.setProperty("--progress", p.toFixed(4));
    root.style.setProperty("--depth", Math.min(1, p * 1.25).toFixed(3));
    if (gaugeNum) gaugeNum.textContent = Math.round(p * 240);
    if (gaugeZone) {
      var name = zones[0] && zones[0].dataset.zone;
      for (var i = 0; i < zones.length; i++) if (zones[i].getBoundingClientRect().top < window.innerHeight * 0.5) name = zones[i].dataset.zone;
      if (gaugeZone.textContent !== name) gaugeZone.textContent = name;
    }
    if (nav) {
      nav.classList.toggle("scrolled", y > 40);
      if (y > lastY + 6 && y > 500) nav.classList.add("hide");
      else if (y < lastY - 6) nav.classList.remove("hide");
    }
    lastY = y;
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ── Active nav link ───────────────────────────────────────────────── */
  var links = {};
  $$(".nav-links a").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
  var spy = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      Object.keys(links).forEach(function (k) { links[k].classList.toggle("active", k === e.target.id); });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });

  /* ── Hover ripple on cards ─────────────────────────────────────────── */
  $$(".d-card, .hp-card, .skill, .node, .steps li").forEach(function (el) {
    el.classList.add("rippleable");
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty("--mx", (e.clientX - r.left) + "px");
      el.style.setProperty("--my", (e.clientY - r.top) + "px");
    }, { passive: true });
  });

  /* ── Cursor, magnetic buttons, project preview ─────────────────────── */
  if (finePointer && !reduce) {
    root.classList.add("has-cursor");
    var cursor = $(".cursor"), ring = $(".cursor-ring"), dot = $(".cursor-dot"), label = $(".cursor-label");
    var preview = $(".preview"), previewText = $("#preview-text");
    var mx = -100, my = -100, rx = -100, ry = -100, px = -100, py = -100;
    window.addEventListener("pointermove", function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = "translate(" + mx + "px," + my + "px)";
    }, { passive: true });
    (function loop() {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      px += (mx - px) * 0.1; py += (my - py) * 0.1;
      ring.style.transform = label.style.transform = "translate(" + rx + "px," + ry + "px)";
      if (preview) preview.style.left = px + "px", preview.style.top = py + "px";
      requestAnimationFrame(loop);
    })();
    document.addEventListener("pointerover", function (e) {
      var proj = e.target.closest(".project");
      var link = e.target.closest("a, button");
      cursor.classList.toggle("is-view", !!(proj && proj.querySelector("a")));
      cursor.classList.toggle("is-link", !!link && !proj);
      if (preview) {
        if (proj) { previewText.textContent = proj.dataset.preview || ""; preview.classList.add("show"); }
        else preview.classList.remove("show");
      }
    });
    document.addEventListener("pointerleave", function () { mx = my = -100; });

    $$(".magnetic").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
        el.style.transition = "transform 0.15s ease-out";
        el.style.transform = "translate(" + x * 0.22 + "px," + y * 0.32 + "px)";
      });
      el.addEventListener("pointerleave", function () {
        el.style.transition = "transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)";
        el.style.transform = "";
      });
    });
  }

  /* ── Flow steps: light each step as the drop passes ────────────────── */
  (function steps() {
    var items = $$(".steps li");
    if (!items.length || reduce) return;
    var i = 0, timer = null, drop = $(".drop");
    var run = function () {
      items.forEach(function (el, k) { el.classList.toggle("lit-step", k === i); });
      if (drop) drop.style.left = ((i + 0.5) / items.length) * 100 + "%";
      i = (i + 1) % items.length;
    };
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting && !timer) { i = 0; run(); timer = setInterval(run, 1000); }
      else if (!es[0].isIntersecting && timer) { clearInterval(timer); timer = null; }
    }).observe($(".flowline"));
  })();

  /* ── Counters ──────────────────────────────────────────────────────── */
  function countUp(el) {
    var target = Number(el.dataset.count);
    if (!animate) { el.textContent = target.toLocaleString("en-US"); return; }
    var o = { v: 0 };
    window.gsap.to(o, { v: target, duration: 1.8, ease: "power2.out", onUpdate: function () { el.textContent = Math.round(o.v).toLocaleString("en-US"); } });
  }

  /* ── Scroll animations ─────────────────────────────────────────────── */
  if (animate) {
    var g = window.gsap, ST = window.ScrollTrigger;
    g.registerPlugin(ST);

    ST.batch(".reveal", {
      start: "top 88%", once: true,
      onEnter: function (batch) { g.to(batch, { opacity: 1, y: 0, duration: 1.1, ease: "power3.out", stagger: 0.08, overwrite: true }); }
    });

    $$(".split").forEach(function (h) {
      g.from($$(".word > span", h), { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.06, scrollTrigger: { trigger: h, start: "top 88%" } });
    });

    if (litWords.length) {
      ST.create({
        trigger: lit, start: "top 82%", end: "bottom 50%", scrub: true,
        onUpdate: function (self) {
          var n = Math.round(self.progress * litWords.length);
          for (var i = 0; i < litWords.length; i++) litWords[i].classList.toggle("on", i < n);
        }
      });
    }

    $$("[data-count]").forEach(function (el) {
      el.textContent = "0";
      ST.create({ trigger: el, start: "top 90%", once: true, onEnter: function () { countUp(el); } });
    });

    var fill = $(".pipe-fill");
    if (fill) {
      g.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".timeline", start: "top 70%", end: "bottom 70%", scrub: true } });
    }

    g.to(".hero-title", { yPercent: -16, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    g.to(".hero-photo", { yPercent: -30, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

    g.from(".arch .node", { opacity: 0, y: 18, duration: 0.7, ease: "power3.out", stagger: 0.04, scrollTrigger: { trigger: ".arch", start: "top 78%" } });
    g.from(".steps li", { opacity: 0, y: 22, duration: 0.8, ease: "power3.out", stagger: 0.07, scrollTrigger: { trigger: ".flowline", start: "top 82%" } });
    g.from(".domain .d-card", { opacity: 0, y: 26, duration: 0.9, ease: "power3.out", stagger: 0.07, scrollTrigger: { trigger: ".domains", start: "top 80%" } });

    window.addEventListener("load", function () { ST.refresh(); });
  } else {
    if (!reduce && "IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
      }, { rootMargin: "0px 0px -8% 0px" });
      $$(".reveal").forEach(function (el) { io.observe(el); });
    } else {
      $$(".reveal").forEach(function (el) { el.classList.add("in"); });
    }
    litWords.forEach(function (w) { w.classList.add("on"); });
  }

  var year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
})();
