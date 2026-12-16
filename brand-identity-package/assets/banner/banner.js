/* Brand identity banner (key identity). One IIFE, no dependencies.
   The scene is a pure function of time: every moving part is one Web Animations API animation that spans the
   whole timeline (transform and opacity only), and the 3 discrete choices (which client is on each face of the
   logo card, which client fills the panels) are read from the same clock. seek(t) therefore draws any frame.
   Only global: window.__bmb_identity = {seek(t), play(), pause(), duration}. */
(function () {
  'use strict';
  var root = document.querySelector('.bmb-identity');
  var scene = root && root.querySelector('.bmb-scene');
  var C = 11;                 // seconds per client
  var ORDER = [0, 1, 2, 0];   // Sem & Co, Firmus, OWND, then Sem & Co once more and stop
  var T = 3 * C + 2.5;        // 35.5 s: 3 clients in real time, then 1 last build that stays
  var DAYS = [0, 0.32, 0.5, 0.68, 0.9, 1.12, 1.5];   // when each day lands inside a cycle
  var api = { duration: T, seek: function () {}, play: function () {}, pause: function () {} };
  window.__bmb_identity = api;
  if (!scene) return;

  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (reduced) return;                                             // the CSS shows the finished frame, still
  if (!scene.animate) { root.classList.add('bmb-still'); return; } // same frame for a browser without WAAPI

  function q(s) { return scene.querySelector(s); }
  function qa(s) { return [].slice.call(scene.querySelectorAll(s)); }

  var anims = [];
  // 1 animation per element over the whole timeline. pts: [seconds, {props}, easing towards the next point]
  function track(el, pts) {
    if (!el || !pts.length) return;
    pts.sort(function (a, b) { return a[0] - b[0]; });
    if (pts[0][0] > 0) pts.unshift([0, pts[0][1]]);
    if (pts[pts.length - 1][0] < T) pts.push([T, pts[pts.length - 1][1]]);
    var kf = pts.map(function (p) {
      var k = { offset: Math.max(0, Math.min(1, p[0] / T)), easing: p[2] || 'linear' };
      for (var n in p[1]) k[n] = p[1][n];
      return k;
    });
    var a = el.animate(kf, { duration: T * 1000, fill: 'both' });
    a.pause();
    anims.push(a);
  }

  var OUT = 'cubic-bezier(.2,1.12,.3,1)', IN = 'cubic-bezier(.6,0,.85,.35)', MOVE = 'cubic-bezier(.5,0,.2,1)', SOFT = 'cubic-bezier(.2,.7,.2,1)';
  var board = [], flip = [], cc = [[], []], credit = [], disc = [], rip = [], strip = [];
  var pan = { col: [[], []], type: [[], []], files: [[], []] };
  var labs = [[], [], []], rows = [[], [], []], segs = [[], [], [], [], [], [], []];
  var FAN = ['translate3d(7px,-7px,-2px) rotate(2deg)', 'translate3d(14px,-13px,-4px) rotate(4deg)'];
  var TUCK = ['translate3d(0px,0px,-2px) rotate(0deg)', 'translate3d(0px,0px,-4px) rotate(0deg)'];
  function Y(n) { return { transform: 'translateY(' + (-(n - 1) * 100 / 7).toFixed(4) + '%)' }; }
  function hinge(set, s, last, t0, t1, fold, flat) {
    set[0].push([s + t0, { transform: fold }, OUT], [s + t0 + 0.34, { transform: flat }]);
    set[1].push([s + t0, { opacity: 0 }], [s + t0 + 0.09, { opacity: 1 }]);
    if (last) return;
    set[0].push([s + t1, { transform: flat }, IN], [s + t1 + 0.22, { transform: fold }]);
    set[1].push([s + t1 + 0.15, { opacity: 1 }], [s + t1 + 0.22, { opacity: 0 }]);
  }

  for (var k = 0; k < 4; k++) {
    var s = k * C, last = k === 3, i;
    // the 2 concept cards settle into the chosen card
    for (i = 0; i < 2; i++) {
      cc[i].push([s, { transform: FAN[i], opacity: 1 }], [s + 0.3, { transform: FAN[i], opacity: 1 }, MOVE],
        [s + 0.6, { transform: TUCK[i], opacity: 1 }], [s + 0.62, { transform: TUCK[i], opacity: 0 }]);
      if (!last) cc[i].push([s + 10.9, { transform: TUCK[i], opacity: 0 }, SOFT], [s + 10.999, { transform: FAN[i], opacity: 1 }]);
    }
    // the sheet unfolds: colours, typeface, files
    hinge(pan.col, s, last, 0.62, 10.3, 'rotateY(-90deg)', 'rotateY(0deg)');
    hinge(pan.type, s, last, 0.86, 10.24, 'rotateX(-90deg)', 'rotateX(0deg)');   // folds away from the viewer, so it never swings towards the copy
    hinge(pan.files, s, last, 1.14, 10.14, 'rotateY(-90deg)', 'rotateY(0deg)');
    for (i = 0; i < 3; i++) {
      labs[i].push([s + 0.92 + i * 0.1, { opacity: 0, transform: 'translateY(6px)' }, SOFT], [s + 1.22 + i * 0.1, { opacity: 1, transform: 'translateY(0px)' }]);
      rows[i].push([s + 1.34 + i * 0.08, { opacity: 0, transform: 'translateX(-6px)' }, SOFT], [s + 1.58 + i * 0.08, { opacity: 1, transform: 'translateX(0px)' }]);
      if (!last) {
        labs[i].push([s + 10.6, { opacity: 1, transform: 'translateY(0px)' }], [s + 10.62, { opacity: 0, transform: 'translateY(6px)' }]);
        rows[i].push([s + 10.6, { opacity: 1, transform: 'translateX(0px)' }], [s + 10.62, { opacity: 0, transform: 'translateX(-6px)' }]);
      }
    }
    // the seal: 1 segment and 1 numeral a day, a single pulse and ripple on 7
    for (i = 1; i < 7; i++) {
      segs[i].push([s + DAYS[i], { opacity: 0 }], [s + DAYS[i] + 0.12, { opacity: 1 }]);
      if (!last) segs[i].push([s + 10.3, { opacity: 1 }], [s + 10.45, { opacity: 0 }]);
      strip.push([s + DAYS[i], Y(i), 'cubic-bezier(.3,1.25,.5,1)'], [s + DAYS[i] + 0.16, Y(i + 1)]);
    }
    if (!last) strip.push([s + 10.3, Y(7), MOVE], [s + 10.5, Y(1)]);
    disc.push([s + 1.5, { transform: 'scale(1)' }, SOFT], [s + 1.62, { transform: 'scale(1.06)' }, 'ease-in-out'], [s + 1.86, { transform: 'scale(1)' }]);
    rip.push([s + 1.5, { opacity: 0, transform: 'scale(1)' }], [s + 1.52, { opacity: 0.6, transform: 'scale(1)' }, SOFT], [s + 2.3, { opacity: 0, transform: 'scale(1.4)' }]);
    if (last) break;
    // hold: a slow sway and back
    board.push([s + 1.9, { transform: 'rotateY(0deg) rotateX(0deg)' }, 'ease-in-out'], [s + 6, { transform: 'rotateY(4.5deg) rotateX(-1.6deg)' }, 'ease-in-out'], [s + 10.1, { transform: 'rotateY(0deg) rotateX(0deg)' }]);
    // the logo card flips to the next client, the credit changes with it
    flip.push([s + 10.5, { transform: 'rotateY(' + (-180 * k) + 'deg)' }, MOVE], [s + 10.98, { transform: 'rotateY(' + (-180 * (k + 1)) + 'deg)' }]);
    credit.push([s + 10.3, { opacity: 1 }], [s + 10.45, { opacity: 0 }], [s + 10.95, { opacity: 0 }], [s + 11.2, { opacity: 1 }]);
  }

  var ccEls = [q('.bmb-cc1'), q('.bmb-cc2')], labEls = qa('.bmb-lab'), rowEls = qa('.bmb-files li'), segEls = qa('.bmb-sg');
  track(q('.bmb-board'), board);   // anims[0] is the clock
  track(q('.bmb-logo'), flip);
  track(ccEls[0], cc[0]); track(ccEls[1], cc[1]);
  ['col', 'type', 'files'].forEach(function (n) { track(q('.bmb-' + n), pan[n][0]); track(q('.bmb-' + n + ' .bmb-pf'), pan[n][1]); });
  labEls.forEach(function (el, n) { if (labs[n]) track(el, labs[n]); });
  rowEls.forEach(function (el, n) { if (rows[n]) track(el, rows[n]); });
  segEls.forEach(function (el, n) { if (n > 0 && segs[n]) track(el, segs[n]); });
  track(q('.bmb-strip'), strip);
  track(q('.bmb-disc'), disc);
  track(q('.bmb-rip'), rip);
  track(q('.bmb-credit'), credit);
  if (!anims.length) return;

  // which client is where, from the clock alone
  function setAttr(n, v) { v = String(v); if (scene.getAttribute('data-' + n) !== v) scene.setAttribute('data-' + n, v); }
  function applyState(t) {
    var k = Math.min(3, Math.floor(t / C)), u = t - k * C;
    setAttr('a', t < 16.5 ? 0 : 2);                              // face A: client 1, then client 3 (swapped while face B shows)
    setAttr('b', t < 27.5 ? 1 : 0);                              // face B: client 2, then client 1 again
    setAttr('p', ORDER[k < 3 && u >= 10.56 ? k + 1 : k]);        // panels and credit: swapped while folded (10.52 on) and faded (10.45 to 10.95)
  }

  // clients 2 and 3 load after the first build; the scene waits on the finished frame if one is late
  var restAsked = false;
  function loadRest() {
    if (restAsked) return;
    restAsked = true;
    qa('img[data-src]').forEach(function (im) { im.src = im.getAttribute('data-src'); im.removeAttribute('data-src'); });
  }
  function ready(c) {
    return qa('img.bmb-k' + c + ', .bmb-k' + c + ' img').every(function (im) { return im.complete && im.naturalWidth > 0; });
  }

  var btn = q('.bmb-pp');
  var started = false, userPaused = false, inView = !('IntersectionObserver' in window), hidden = document.hidden, held = false, ended = false, timer = 0;
  function now() { return (anims[0].currentTime || 0) / 1000; }
  function setAll(ms) { for (var i = 0; i < anims.length; i++) anims[i].currentTime = ms; }
  function label() {
    if (!btn) return;
    var st = ended ? 'replay' : userPaused ? 'play' : 'pause';
    if (btn.getAttribute('data-st') === st) return;
    btn.setAttribute('data-st', st);
    btn.setAttribute('aria-label', st === 'replay' ? 'Replay the animation' : st === 'play' ? 'Play the animation' : 'Pause the animation');
  }
  function refresh() {
    var want = started && !userPaused && inView && !hidden && !ended, run = want && !held, i, ms;
    if (want && !timer) timer = setInterval(sync, 160);
    if (!want && timer) { clearInterval(timer); timer = 0; }
    if (run) {
      ms = anims[0].currentTime || 0;
      for (i = 0; i < anims.length; i++) if (anims[i].playState !== 'running') { anims[i].currentTime = ms; anims[i].play(); }
    } else {
      for (i = 0; i < anims.length; i++) if (anims[i].playState === 'running') anims[i].pause();
    }
    label();
  }
  function sync() {
    var t = now(), k = Math.floor(t / C), u = t - k * C;
    applyState(t);
    if (t > 1.9) loadRest();
    var h = k < 3 && u >= 9.7 && u < 10.14 && !ready(ORDER[k + 1]);
    if (h !== held) { held = h; refresh(); }
  }
  anims[0].onfinish = function () { ended = true; applyState(T); refresh(); };

  api.seek = function (t) {
    t = Math.max(0, Math.min(T, +t || 0));
    loadRest();
    started = true; userPaused = true; held = false; ended = t >= T;
    refresh();
    setAll(t * 1000);
    applyState(t);
  };
  api.play = function () {
    if (ended || now() >= T) { ended = false; held = false; setAll(0); applyState(0); }
    started = true; userPaused = false;
    refresh();
  };
  api.pause = function () { userPaused = true; refresh(); };

  if (btn) btn.addEventListener('click', function () { if (ended || userPaused) api.play(); else api.pause(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { inView = es[es.length - 1].isIntersecting; refresh(); }, { threshold: 0.12 }).observe(scene);
  }
  document.addEventListener('visibilitychange', function () { hidden = document.hidden; refresh(); });

  // start once the first logo has drawn (or after 1.5 s, whichever comes first)
  function go() { if (started) return; started = true; refresh(); }
  var first = q('.bmb-fa img.bmb-k0');
  if (first && !(first.complete && first.naturalWidth > 0)) {
    first.addEventListener('load', go); first.addEventListener('error', go); setTimeout(go, 1500);
  } else go();
})();
