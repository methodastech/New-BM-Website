/* Premium website banner (key web): "Day 1 to live". No dependencies.
   A 20 s loop, 10 s per real build: 0.3 s still on the Day 1 blueprint, a 1.5 s build line that turns it into the
   real page while the day counts 1 to 10, a 0.36 s go live beat, a calm hold, then a 0.6 s crossfade to the next
   build's blueprint (never to blank). The price ticket strikes the original price and settles once, on the first pass.
   The scene is a function of time: render(t) rebuilds any frame, so a missed trigger cannot leave it half drawn.
   It writes transform, opacity and stroke-dashoffset only, and only when a value changes.
   It stops off screen, on a hidden tab and by its pause control. Reduced motion: the finished frame, still.
   The only global is window.__bmb_web = {seek(t), play(), pause(), duration} (seconds; t and running are read only extras). */
(function () {
  'use strict';
  var w = window, d = document;

  function init() {
    var root = d.querySelector('.bmb-web');
    if (!root || root.getAttribute('data-bmb-on')) return;
    root.setAttribute('data-bmb-on', '1');
    /* 14 Dec: the wall (build.py WALL). The film is loaded and played by the page's bml.js; here its pause control,
       and the film rests while the banner is off screen. */
    if (root.hasAttribute('data-wall')) {
      var wv = root.querySelector('.bml-film video'), wb = root.querySelector('.bmb-pause'), wPaused = false;
      var WI = { pause: '<svg viewBox="0 0 14 14" aria-hidden="true"><rect x="2.2" y="1.5" width="3.2" height="11" fill="currentColor"/><rect x="8.6" y="1.5" width="3.2" height="11" fill="currentColor"/></svg>',
                 play: '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3.2 1.5v11l9-5.5z" fill="currentColor"/></svg>' };
      var wPlay = function () { if (wv && wv.src && !wPaused) { var q = wv.play(); if (q && q.catch) q.catch(function () {}); } };
      if (wb && wv) wb.addEventListener('click', function () {
        wPaused = !wPaused;
        wb.setAttribute('aria-label', wPaused ? 'Play the film' : 'Pause the film');
        wb.innerHTML = wPaused ? WI.play : WI.pause;
        if (wPaused) wv.pause(); else wPlay();
      });
      if (wv && 'IntersectionObserver' in w) new IntersectionObserver(function (es) {
        if (es[es.length - 1].isIntersecting) wPlay(); else wv.pause();
      }, { threshold: 0.05 }).observe(root);
      if (w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches && wb) wb.hidden = true;
      return;
    }
    function one(s, r) { return (r || root).querySelector(s); }
    function all(s, r) { return Array.prototype.slice.call((r || root).querySelectorAll(s)); }

    var CYCLE = 10, T0 = 0.3, SWEEP = 1.5, POP = 0.36, XF = 0.6;
    var DAY9 = T0 + 0.6838 * SWEEP;             /* the moment the eased count reaches Day 9 (ease(x) = 0.8) */
    var STAGE = [0, 0, 1, 1, 2, 2, 2, 2, 3, 4]; /* portal plan: days 1 to 2 brief, 3 to 4 copywriting, 5 to 8 design and build, 9 review, 10 go live */

    var scene = one('.bmb-scene');
    var slides = all('.bmb-slide').map(function (el) {
      return { el: el, rv: one('.bmb-reveal', el), img: one('img', el), scan: one('.bmb-scan', el), pin: one('.bmb-pin', el) };
    });
    var N = slides.length, DUR = CYCLE * N;
    var tabs = all('.bmb-tab span');
    var tilt = one('.bmb-tilt'), flo = one('.bmb-float');
    var urlSt = one('.bmb-url-st'), urlLv = one('.bmb-url-lv');
    var load = one('.bmb-load i');
    var chip = one('.bmb-day'), arc = one('.bmb-ring .arc');
    var numBox = one('.bmb-num > span'), nums = all('.bmb-num b');
    var stgBox = one('.bmb-stg'), stgs = all('.bmb-stg b'), ck = one('.bmb-ck path');
    var strike = one('.bmb-tk-was s i'), now = one('.bmb-tk-now');
    var btn = one('.bmb-pause');
    if (!scene || !N || !tilt || !flo || !arc || !load || !chip || !strike || !now || nums.length !== 10 || stgs.length !== 5) return;

    var mqRM = w.matchMedia ? w.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    var mqWide = w.matchMedia ? w.matchMedia('(min-width: 980px)') : { matches: true };
    var mqFine = w.matchMedia ? w.matchMedia('(pointer: fine)') : { matches: false };

    /* write a style only when it changes */
    function put(el, prop, val) { var k = '__' + prop; if (el[k] !== val) { el[k] = val; el.style[prop] = val; } }
    function num(x) { return (Math.round(x * 1000) / 1000).toString(); }
    function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
    function easeIO(x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }   /* gentle, so each day can be read */
    function easeOut(x) { return 1 - Math.pow(1 - x, 3); }
    function back(x) { var c = 1.9; x = clamp(x); return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }

    /* the builds after the first load once the first is in, so the first frame costs 1 picture */
    var restAsked = false;
    function loadRest() {
      if (restAsked) return; restAsked = true;
      slides.forEach(function (s) {
        var im = s.img, src = im.getAttribute('data-src');
        if (!src || im.getAttribute('src')) return;
        var set = im.getAttribute('data-srcset'); if (set) im.setAttribute('srcset', set);
        im.setAttribute('src', src);
      });
    }
    var first = slides[0].img;
    if (first.complete) w.setTimeout(loadRest, 300); else { first.addEventListener('load', loadRest); first.addEventListener('error', loadRest); }
    w.setTimeout(loadRest, 3000);

    /* one slide: p = how much of the real page the build line has revealed, zoom = the slow push in, pin = the review pin */
    function setSlide(s, op, p, zoom, pinS, pinO) {
      put(s.el, 'opacity', num(op));
      var off = num((1 - p) * 100);
      put(s.rv, 'transform', 'translateX(-' + off + '%)');
      put(s.img, 'transform', 'translateX(' + off + '%) scale(' + (1 + 0.028 * zoom).toFixed(4) + ')');
      put(s.scan, 'transform', 'translateX(-' + off + '%)');
      put(s.scan, 'opacity', num(clamp(p * 20) * clamp((1 - p) * 20)));
      if (s.pin) { put(s.pin, 'transform', 'scale(' + num(pinS) + ')'); put(s.pin, 'opacity', num(pinO)); }
    }

    var curDay = 1, curStage = 0;
    /* p sets the day and its stage name, fill the ring and the 10 day line (never under 1 day) */
    function setCount(p, fill, textO, check, bump) {
      var day = Math.max(1, Math.min(10, Math.ceil(p * 10 - 1e-6))), st = STAGE[day - 1];
      if (day !== curDay) { put(nums[curDay - 1], 'opacity', '0'); put(nums[day - 1], 'opacity', '1'); curDay = day; }
      if (st !== curStage) { put(stgs[curStage], 'opacity', '0'); put(stgs[st], 'opacity', '1'); curStage = st; }
      fill = Math.max(0.1, fill);
      put(arc, 'strokeDashoffset', num(1 - fill));
      put(load, 'transform', 'scaleX(' + num(fill) + ')');
      put(numBox, 'opacity', num(textO)); put(stgBox, 'opacity', num(textO));
      put(ck, 'strokeDashoffset', num(1 - check));
      put(chip, 'transform', 'scale(' + num(bump) + ')');
    }
    function setUrl(liveO) { put(urlLv, 'opacity', num(liveO)); put(urlSt, 'opacity', num(1 - liveO)); }
    function setTabs(a, ao, b, bo) {
      for (var i = 0; i < tabs.length; i++) put(tabs[i], 'opacity', num(i === a ? ao : i === b ? bo : 0));
    }
    /* the ticket moves once: the line crosses the original price, then the 50% price settles */
    function setTicket(tt) {
      var s = easeOut(clamp((tt - 1.2) / 0.4)), k = easeOut(clamp((tt - T0 - SWEEP) / 0.45));
      put(strike, 'transform', 'scaleX(' + num(s) + ')');
      put(now, 'opacity', num(0.45 + 0.55 * k));
      put(now, 'transform', 'translateY(' + num((1 - k) * 6) + 'px) scale(' + num(0.96 + 0.04 * k) + ')');
    }

    /* the finished frame: the first build live on Day 10, the ticket settled */
    function finished() {
      for (var i = 0; i < N; i++) setSlide(slides[i], i === 0 ? 1 : 0, 1, 0, 0, 0);
      setCount(1, 1, 1, 1, 1); setUrl(1); setTabs(0, 1, -1, 0); setTicket(99);
      put(flo, 'transform', 'translateY(0px)');
    }

    /* the scene at t seconds into the loop; tt = seconds since the scene first played (the ticket runs on it) */
    function render(t, tt) {
      if (t >= DUR) { finished(); return; }
      if (t < 0) t = 0;
      var ci = Math.min(N - 1, Math.floor(t / CYCLE)), lt = t - ci * CYCLE, nx = (ci + 1) % N;
      var p = easeIO(clamp((lt - T0) / SWEEP));
      var live = clamp((lt - T0 - SWEEP) / POP);
      var zoom = clamp((lt - T0 - SWEEP) / (CYCLE - T0 - SWEEP - XF));
      var x = clamp((lt - (CYCLE - XF)) / XF);
      var pinS = back((lt - DAY9) / 0.3), pinO = clamp((lt - DAY9) / 0.12) * (1 - clamp((lt - 3.5) / 0.6));
      for (var i = 0; i < N; i++) {
        var s = slides[i];
        if (i === ci) setSlide(s, x > 0 && nx < ci ? 1 - x : 1, p, zoom, pinS, pinO);
        else if (i === nx && x > 0) setSlide(s, nx > ci ? x : 1, 0, 0, 0, 0);   /* the next blueprint comes in over the page, never over blank */
        else setSlide(s, 0, 0, 0, 0, 0);
      }
      if (x > 0) {
        var back1 = 1 - easeIO(x);                                             /* the count eases back to Day 1 */
        if (x < 0.5) setCount(1, back1, 1 - x * 2, 1, 1); else setCount(0, back1, x * 2 - 1, 0, 1);   /* "10" fades out, "1" fades in */
        setUrl(1 - x); setTabs(ci, Math.max(0, 1 - 2 * x), nx, Math.max(0, 2 * x - 1));
      } else {
        setCount(p, p, 1, clamp(live * 1.6 - 0.3), live > 0 && live < 1 ? 1 + 0.06 * Math.sin(Math.PI * live) : 1);
        setUrl(clamp(live * 1.5)); setTabs(ci, 1, -1, 0);
      }
      setTicket(tt);
      put(flo, 'transform', 'translateY(' + (mqWide.matches ? Math.sin(t / 5 * Math.PI * 2) * 4 : 0).toFixed(2) + 'px)');
    }

    /* on a wide screen with a mouse the browser leans a little toward the pointer */
    var px = 0, py = 0, tx = 0, ty = 0;
    if (!mqRM.matches) w.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      tx = e.clientX / (w.innerWidth || 1) - 0.5; ty = e.clientY / (w.innerHeight || 1) - 0.5;
    }, { passive: true });
    function lean() {
      if (!mqWide.matches || !mqFine.matches) { if (tilt.__transform) put(tilt, 'transform', ''); return; }
      px += (tx - px) * 0.06; py += (ty - py) * 0.06;
      put(tilt, 'transform', 'rotateY(' + (-11 + px * 4).toFixed(2) + 'deg) rotateX(' + (4 - py * 3).toFixed(2) + 'deg)');
    }

    /* the clock */
    var total = 0, last = 0, raf = 0, onScreen = true, hidden = d.hidden, userPaused = false, held = false;
    function ready(s) { return s.img.complete && s.img.naturalWidth > 0; }
    function frame(ts) {
      raf = 0;
      var dt = last ? Math.min(0.064, (ts - last) / 1000) : 0;
      last = ts;
      /* a picture that is not in yet (slow line): wait on the blueprint before the build line starts, and hold a live
         build before the fade to the next one, instead of revealing an empty page */
      var lt = total % CYCLE, ci = Math.floor(total / CYCLE) % N, edge = CYCLE - XF;
      if (lt < T0 && lt + dt >= T0 && !ready(slides[ci])) dt = 0;
      else if (lt < edge && lt + dt >= edge && !ready(slides[(ci + 1) % N])) dt = 0;
      total += dt;
      render(total % DUR, total); lean();
      go();
    }
    function go() { if (!raf && onScreen && !hidden && !userPaused && !held && !mqRM.matches) raf = w.requestAnimationFrame(frame); }
    function stop() { if (raf) w.cancelAnimationFrame(raf); raf = 0; last = 0; }

    var ICON = {
      pause: '<svg viewBox="0 0 14 14" aria-hidden="true"><rect x="2.2" y="1.5" width="3.2" height="11" fill="currentColor"/><rect x="8.6" y="1.5" width="3.2" height="11" fill="currentColor"/></svg>',
      play: '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3.2 1.5v11l9-5.5z" fill="currentColor"/></svg>'
    };
    function setPaused(v) {
      userPaused = v;
      if (btn) { btn.setAttribute('aria-label', v ? 'Play animation' : 'Pause animation'); btn.innerHTML = v ? ICON.play : ICON.pause; }
      if (v) stop(); else go();
    }
    if (btn) btn.addEventListener('click', function () { held = false; setPaused(!userPaused); });

    if ('IntersectionObserver' in w) {
      new IntersectionObserver(function (es) {
        onScreen = es[es.length - 1].isIntersecting;
        if (onScreen) go(); else stop();
      }, { threshold: 0.12 }).observe(scene);
    }
    d.addEventListener('visibilitychange', function () { hidden = d.hidden; if (hidden) stop(); else go(); });

    /* frame 1 is the markup itself; reduced motion gets the finished frame and no clock */
    if (mqRM.matches) { finished(); if (btn) btn.hidden = true; }
    else { render(0, 0); go(); }

    /* tests: seek(t) holds the frame at t seconds (t >= duration is the finished frame); play() runs on from there */
    var api = {
      duration: DUR,
      seek: function (t) {
        t = +t || 0; if (t > 600) t /= 1000;                                    /* a value in milliseconds is read as such */
        loadRest(); held = true; stop();
        total = Math.max(0, Math.min(t, DUR));
        if (t >= DUR) finished(); else render(total, total);
      },
      play: function () { held = false; if (total >= DUR) total = 0; setPaused(false); },
      pause: function () { setPaused(true); }
    };
    try {
      Object.defineProperty(api, 't', { get: function () { return total; } });
      Object.defineProperty(api, 'running', { get: function () { return !!raf; } });
    } catch (e) {}
    w.__bmb_web = api;
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();
