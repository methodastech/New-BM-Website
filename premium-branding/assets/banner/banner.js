/* Premium branding banner (11 Dec 2026, round 1211f). Source: tools/sales-banners/premium-branding/banner.js
   The scene is a pure function of time: render(t) writes transforms and opacities only (and 1 small canvas arc).
   0 to BUILD s: the brand book unfolds page by page, the Day counter runs 1, 3, 10, 14, 19, 21, the ring closes,
   the standard price is struck and the founding price settles. After BUILD the scene holds: a slow sway and a quiet
   pass over the day tabs, the steps breathing by 3%, looping every LOOP s. The count never runs again.
   The only global: window.__bmb_branding = {seek(t), play(), pause(), duration}. */
(function () {
  'use strict';
  var root = document.querySelector('section.bmb-branding');
  if (!root || root.__bmbOn) return;
  root.__bmbOn = 1;

  var BUILD = 4.0, LOOP = 10, DURATION = BUILD + LOOP;
  /* page i (1 to 4) slides out during S[i-1]; the portal's Brand Foundation milestones */
  var S = [[0.30, 0.82], [0.92, 1.44], [1.54, 2.06], [2.16, 2.68]];
  var DAYS = [1, 3, 10, 14, 19, 21];
  var LAST = [2.80, 3.22];            /* day 19 to 21 */

  function q(s) { return root.querySelector(s); }
  var stack = q('.bmb-stack');
  var pages = [], tabs = [];
  Array.prototype.forEach.call(root.querySelectorAll('.bmb-pg'), function (el) {
    var i = parseInt(el.style.getPropertyValue('--i'), 10) || 0;
    pages[i] = el; tabs[i] = el.querySelector('.bmb-tab');
  });
  var strip = q('.bmb-strip'), arc = q('.bmb-arc'), ok = q('.bmb-ok');
  var std = q('.bmb-std'), strike = q('.bmb-x'), now = q('.bmb-now'), rate = q('.bmb-rate');
  var btn = q('.bmb-pause');
  if (!stack || pages.length < 5 || !strip) return;
  var ctx = arc && arc.getContext ? arc.getContext('2d') : null;

  /* geometry, read once and again on resize: never per frame */
  var G = { dx: 46, dy: 42, dz: 22, rx: 6, ry: -11, ring: 112, k: 1 };
  function px(cs, name, d) { var v = parseFloat(cs.getPropertyValue(name)); return isFinite(v) ? v : d; }
  function measure() {
    var cs = getComputedStyle(root);
    G.dx = px(cs, '--dx', 46); G.dy = px(cs, '--dy', 42); G.dz = px(cs, '--dz', 22);
    G.rx = px(cs, '--rotx', 6); G.ry = px(cs, '--roty', -11); G.ring = px(cs, '--ring', 112);
    var fit = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bm-fit')) || 1;
    G.k = Math.min(3, (window.devicePixelRatio || 1) * fit);
    if (arc) { var n = Math.round(G.ring * G.k); if (arc.width !== n) { arc.width = n; arc.height = n; } }
    /* above 1600 px the page is zoomed: tell the browser the real drawn width so it picks the sharper file */
    if (fit > 1.05) {
      var w = Math.round(px(cs, '--pw', 368) * fit) + 'px';
      Array.prototype.forEach.call(root.querySelectorAll('.bmb-im img'), function (im) { if (im.sizes !== w) im.sizes = w; });
    }
    last = {};
  }

  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(t, a, b) { return clamp((t - a) / (b - a)); }
  function outCubic(x) { return 1 - Math.pow(1 - x, 3); }
  function inOut(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function outBack(x) { var c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
  function bump(x) { if (x <= 0 || x >= 1) return 0; var s = Math.sin(Math.PI * x); return s * s; }
  function r(v, p) { var m = Math.pow(10, p || 2); return Math.round(v * m) / m; }

  /* write a style only when its value changed */
  var last = {};
  function put(key, el, prop, val) { if (el && last[key] !== val) { last[key] = val; el.style[prop] = val; } }

  var lastArc = -1;
  function drawArc(f) {
    if (!ctx) return;
    var key = Math.round(f * 2000) + ':' + arc.width;
    if (key === lastArc) return;
    lastArc = key;
    var n = arc.width, c = n / 2, w = n * 3 / 120, rad = n * 57 / 120;
    ctx.clearRect(0, 0, n, n);
    if (f <= 0) return;
    ctx.beginPath();
    ctx.arc(c, c, rad, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, f));
    ctx.lineWidth = w; ctx.strokeStyle = '#a3adff'; ctx.lineCap = 'butt'; ctx.stroke();
  }

  function render(tt) {
    var t = tt < 0 ? 0 : tt;
    var h = t > BUILD ? (t - BUILD) % LOOP : -1;     /* seconds into the hold loop, or -1 while building */
    var e = [0, 0, 0, 0, 0], i, acc = 0;
    for (i = 1; i <= 4; i++) e[i] = outCubic(seg(t, S[i - 1][0], S[i - 1][1]));

    /* the stair: page i has walked every step up to its own; the steps breathe by 3% over the loop */
    var ph = (t / LOOP) * Math.PI * 2, f = 1 + 0.03 * Math.sin(ph + 1.3);
    for (i = 0; i <= 4; i++) {
      acc += e[i];
      put('p' + i, pages[i], 'transform', 'translate3d(' + r(acc * G.dx * f) + 'px,' + r(-acc * G.dy * f) + 'px,' + r(-i * (1 + (G.dz - 1) * (acc / (i || 1)))) + 'px)');
    }
    /* the day tabs come in as each page lands; in the hold a quiet pass walks up them */
    for (i = 1; i <= 4; i++) {
      var p = seg(t, S[i - 1][0] + 0.26, S[i - 1][1] + 0.12), o = outCubic(p);
      var b = h >= 0 ? bump((h - (1.6 + 0.55 * (i - 1))) / 1.1) : 0;
      put('to' + i, tabs[i], 'opacity', String(r(o, 3)));
      put('tt' + i, tabs[i], 'transform', 'translate3d(' + r((1 - o) * -12 + b * 5) + 'px,0,0)');
    }
    /* the whole book: a slow sway, continuous through the build and the hold */
    put('st', stack, 'transform', 'rotateX(' + r(G.rx + 0.8 * Math.sin(ph * 2 + 0.6), 3) + 'deg) rotateY(' + r(G.ry + 2 * Math.sin(ph), 3) + 'deg)');

    /* the day counter: 1, 3, 10, 14, 19, 21 */
    var d = 1;
    for (i = 0; i < 4; i++) d += (DAYS[i + 1] - DAYS[i]) * inOut(seg(t, S[i][0], S[i][1] - 0.06));
    d += (DAYS[5] - DAYS[4]) * inOut(seg(t, LAST[0], LAST[1]));
    put('n', strip, 'transform', 'translate3d(0,' + r(-(d - 1) * 1.1, 3) + 'em,0)');
    drawArc(d / 21);

    /* day 21: the check, then the price */
    var c = seg(t, LAST[1] - 0.04, LAST[1] + 0.3), cb = h >= 0 ? bump((h - 4.0) / 1.1) : 0;
    put('ko', ok, 'opacity', String(r(clamp(c * 3), 3)));
    put('kt', ok, 'transform', 'scale(' + r((c > 0 ? outBack(c) : 0) * (1 + 0.14 * cb), 3) + ')');
    var s1 = outCubic(seg(t, LAST[1] + 0.06, LAST[1] + 0.42));
    put('sk', strike, 'transform', 'scaleX(' + r(s1, 3) + ')');
    put('so', std, 'opacity', String(r(0.92 - 0.32 * s1, 3)));
    var n1 = seg(t, LAST[1] + 0.16, LAST[1] + 0.6), nb = outBack(n1);
    put('no', now, 'opacity', String(r(0.62 + 0.38 * outCubic(n1), 3)));
    put('nt', now, 'transform', 'translate3d(0,' + r((1 - outCubic(n1)) * 5) + 'px,0) scale(' + r(0.94 + 0.06 * nb, 4) + ')');
    put('ro', rate, 'opacity', String(r(outCubic(seg(t, LAST[1] + 0.4, LAST[1] + 0.76)), 3)));
  }

  /* ---- the clock ---- */
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var userPaused = false, inView = true, held = false, running = false, raf = 0, t0 = 0, accT = 0, ready = false;

  function frame(nowMs) {
    if (!running) return;
    var t = accT + (nowMs - t0) / 1000;
    render(t);
    raf = requestAnimationFrame(frame);
  }
  function sync() {
    var want = ready && !userPaused && !held && inView && !document.hidden && !reduce.matches;
    if (want && !running) {
      running = true; t0 = performance.now(); raf = requestAnimationFrame(frame);
    } else if (!want && running) {
      running = false; cancelAnimationFrame(raf); accT += (performance.now() - t0) / 1000;
    }
    root.setAttribute('data-bmb-state', running ? 'playing' : 'paused');
  }
  function setUser(p) {
    userPaused = p;
    root.setAttribute('data-bmb-user', p ? 'paused' : 'playing');
    if (btn) btn.setAttribute('aria-label', p ? 'Play the banner animation' : 'Pause the banner animation');
  }
  function still() { render(BUILD); }

  if (btn) btn.addEventListener('click', function () { held = false; setUser(!userPaused); sync(); });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { inView = en[en.length - 1].isIntersecting; sync(); }, { threshold: 0.12 }).observe(root);
  }
  var onReduce = function () { if (reduce.matches) { sync(); still(); } else { sync(); } };
  if (reduce.addEventListener) reduce.addEventListener('change', onReduce); else if (reduce.addListener) reduce.addListener(onReduce);
  var rz = 0;
  window.addEventListener('resize', function () {
    clearTimeout(rz);
    rz = setTimeout(function () { measure(); lastArc = -1; render(running ? accT + (performance.now() - t0) / 1000 : (reduce.matches ? BUILD : accT)); }, 120);
  });

  window.__bmb_branding = {
    duration: DURATION,
    seek: function (t) {
      t = +t || 0;
      if (running) { running = false; cancelAnimationFrame(raf); }
      held = true; accT = t; render(t);
      root.setAttribute('data-bmb-state', 'paused');
    },
    play: function () { held = false; setUser(false); sync(); },
    pause: function () { setUser(true); sync(); }
  };

  /* first frame, then wait for the pages to decode before the book opens */
  measure();
  render(reduce.matches ? BUILD : 0);
  root.classList.add('bmb-js', 'bmb-live');
  root.setAttribute('data-bmb-user', 'playing');
  var imgs = Array.prototype.slice.call(root.querySelectorAll('.bmb-im img'));
  var waits = imgs.map(function (im) {
    if (im.decode) return im.decode().catch(function () {});
    return new Promise(function (res) { if (im.complete) res(); else { im.addEventListener('load', res); im.addEventListener('error', res); } });
  });
  var go = function () { if (ready) return; ready = true; sync(); };
  Promise.all(waits).then(go);
  setTimeout(go, 2500);
})();
