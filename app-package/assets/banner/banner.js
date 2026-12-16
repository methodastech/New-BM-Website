/* Mobile app sales page banner (key: app), round 1211f. One IIFE, no dependencies.
   The scene is a function of time: frame(t) returns every value, paint() writes it (transform, opacity and the 3 dial arcs).
   Loop 12 s:  .35 to 1.85 the ring winds on 3 screens while weeks 1, 2, 3 fill;  1.85 to 2.25 "Sent to both stores";
   first loop only, 1.7 to 2.45: the standard rate is struck and the founding rate settles;  then a slow sway until the next loop.
   On top of the clock: the ring leans to the pointer and can be turned by hand. It runs only on screen, in a visible tab,
   and not at all for prefers-reduced-motion, which gets the finished frame.
   Tests: window.__bmb_app = { seek(t), play(), pause(), duration } (plus read only t and running). */
(function () {
  'use strict';
  var W = window, D = document, root = D.querySelector('.bmb-app');
  if (!root || root.__bmb) return;
  root.__bmb = 1;
  function q(s) { return root.querySelector(s); }
  function qa(s) { return [].slice.call(root.querySelectorAll(s)); }

  var scene = q('.bmb-scene'), tilt = q('.bmb-tilt'), ring = q('.bmb-ring'), probe = q('.bmb-probe'), phones = qa('.bmb-ph');
  var arcs = qa('.bmb-arc'), lit = q('.bmb-lit'), nums = qa('.bmb-num i'), pills = qa('.bmb-pill > span'), pill = q('.bmb-pill'), halo = q('.bmb-halo');
  var tOld = q('.bmb-tix-old'), tLine = q('.bmb-tix-old i'), tWas = q('.bmb-tix-s s'), tFrom = q('.bmb-tix-f small'), tNew = q('.bmb-tix-f strong'), tOff = q('.bmb-tix-o');
  var caps = qa('.bmb-cap-a'), btn = q('.bmb-pause'), dial = q('.bmb-dial'), tix = q('.bmb-tix'), tBg = q('.bmb-tix-bg'), tRow = q('.bmb-tix-f');
  if (!scene || !ring || !phones.length) return;

  var N = phones.length, STEP = 360 / N, LOOP = 12, NOTCH = 3, TILT = -8;
  var A0 = .35, WK = .5, A1 = A0 + 3 * WK;            /* the wind on: A0 to A1, a week every WK seconds */
  var P0 = 1.7, P1 = 2.0, P2 = 1.95, P3 = 2.45;       /* the price: strike P0 to P1, swap P2 to P3 */
  var apps = phones.map(function (p) { return p.getAttribute('data-app'); });
  var reduce = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(t, a, b) { return cl((t - a) / (b - a)); }
  function io(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }   /* ease in and out */
  function out(x) { return 1 - Math.pow(1 - x, 3); }                                     /* ease out */
  function sm(x) { return x * x * (3 - 2 * x); }
  function mod(a, n) { return ((a % n) + n) % n; }

  /* ---------- the scene at time t (seconds). done: the finished, still frame ---------- */
  function fo(p) { return 1 - sm(seg(p, 0, .45)); }   /* a label leaves in the first half of a change */
  function fi(p) { return sm(seg(p, .55, 1)); }       /* and the next one arrives in the second half */
  function frame(t, done) {
    var n = Math.floor(t / LOOP), tau = t - n * LOOP, f = {};
    if (done) { n = 0; tau = LOOP - .01; t = P3 + 1; }
    f.turn = done ? 0 : (n + io(seg(tau, A0, A1))) * NOTCH * STEP + 1.2 * Math.sin(t * 6.2832 / 9);
    f.capFrom = done ? 0 : n * NOTCH; f.capMix = done ? 0 : seg(tau, .85, 1.35);
    f.bob = done ? [0, 0] : [2.5 * Math.sin(t * 6.2832 / 7), 2.5 * Math.sin(t * 6.2832 / 8.5 + 2)];
    /* the dial */
    var reset = n > 0 && tau < .3, r = reset ? seg(tau, 0, .3) : 0;
    f.lit = reset ? 1 - sm(r) : 1;
    f.arc = [0, 1, 2].map(function (i) { return reset ? 1 : out(seg(tau, A0 + i * WK, A0 + (i + 1) * WK)); });
    var a = seg(tau, A0 + WK, A0 + WK + .26), b = seg(tau, A0 + 2 * WK, A0 + 2 * WK + .26), c = seg(tau, A1, A1 + .26);
    /* numeral k: [opacity, shift] where shift 1 is below and -1 above */
    f.num = reset ? [[fi(r), 1 - sm(r)], [0, 0], [fo(r), -sm(r)]]
      : [[fo(a), -sm(a)], [fi(a) * fo(b), a < 1 ? 1 - sm(a) : -sm(b)], [fi(b), 1 - sm(b)]];
    f.pill = reset ? [fi(r), 0, 0, fo(r)] : [fo(a), fi(a) * fo(b), fi(b) * fo(c), fi(c)];
    f.pop = reset ? 1 : .94 + .06 * out(seg(tau, A1 + .12, A1 + .42));
    var h = seg(tau, A1, A1 + .75);
    f.halo = reset || done ? 0 : Math.sin(h * Math.PI) * (1 - h * .35);
    /* the price, once */
    f.strike = out(seg(t, P0, P1));
    f.swap = io(seg(t, P2, P3));
    f.open = io(seg(t, P2 - .12, P3 - .12));          /* the card opens for the founding rate */
    f.tag = sm(seg(t, P3 - .2, P3 + .15));
    return f;
  }

  /* ---------- writing a frame ---------- */
  var Rpx = 0, T0 = 1, spin = 0, vel = 0, lean = 0, pitch = 0, last = {};
  function set(el, key, prop, v) { if (el && last[key] !== v) { last[key] = v; el.style[prop] = v; } }
  function measure() {
    Rpx = (probe && parseFloat(getComputedStyle(probe).width)) || (parseFloat(getComputedStyle(tilt).width) || tilt.offsetWidth) * 2.42;   /* --R in px */
    /* the card's first height: down to the standard rate and no further (layout numbers, so a running frame does not skew them) */
    if (tBg && tRow && tOld && tix.offsetHeight) T0 = cl((tRow.offsetTop + tOld.offsetTop + tOld.offsetHeight + (parseFloat(getComputedStyle(tix).paddingBottom) || 0)) / tix.offsetHeight);
    last = {};
  }
  function paint(f) {
    var ang = f.turn + spin + lean, i, d, o;
    set(ring, 'ring', 'transform', 'translateZ(' + (-Rpx).toFixed(1) + 'px) rotateY(' + (-ang).toFixed(3) + 'deg)');
    set(tilt, 'tilt', 'transform', 'rotateX(' + (TILT + pitch).toFixed(3) + 'deg)');
    for (i = 0; i < N; i++) {                 /* the far screens fade into the white */
      d = Math.abs(mod(i * STEP - ang + 180, 360) - 180);
      o = d >= 88 ? 0 : 1 - sm(cl((d - 40) / 46));
      set(phones[i], 'p' + i, 'opacity', o.toFixed(2));
    }
    set(lit, 'lit', 'opacity', f.lit.toFixed(3));
    for (i = 0; i < arcs.length; i++) {
      set(arcs[i], 'a' + i, 'strokeDashoffset', (1 - f.arc[i]).toFixed(4));
      set(arcs[i], 'ao' + i, 'opacity', f.arc[i] > .004 ? '1' : '0');   /* an empty arc would still show its round cap */
    }
    for (i = 0; i < nums.length; i++) {
      set(nums[i], 'no' + i, 'opacity', f.num[i][0].toFixed(3));
      set(nums[i], 'nt' + i, 'transform', 'translateY(' + (f.num[i][1] * 38).toFixed(1) + '%)');
    }
    for (i = 0; i < pills.length; i++) set(pills[i], 'pl' + i, 'opacity', f.pill[i].toFixed(3));
    set(pills[3], 'pop', 'transform', 'scale(' + f.pop.toFixed(4) + ')');
    set(halo, 'halo', 'opacity', f.halo.toFixed(3));
    /* the 2 cards float a little, and give way to the pointer */
    set(dial, 'dial', 'transform', 'translate(' + (-lean * 1.4).toFixed(2) + 'px,' + f.bob[0].toFixed(2) + 'px)');
    set(tix, 'tix', 'transform', 'translate(' + (-lean * 2).toFixed(2) + 'px,' + f.bob[1].toFixed(2) + 'px)');
    /* price */
    set(tBg, 'bg', 'transform', 'scaleY(' + (T0 + (1 - T0) * f.open).toFixed(4) + ')');
    set(tLine, 'line', 'transform', 'scaleX(' + f.strike.toFixed(4) + ')');
    set(tOld, 'oldo', 'opacity', (1 - sm(seg(f.swap, 0, .6))).toFixed(3));
    set(tOld, 'oldt', 'transform', 'translateY(calc(var(--up,22px) * ' + (-f.swap).toFixed(4) + ')) scale(' + (1 - .5 * f.swap).toFixed(4) + ')');
    set(tWas, 'was', 'opacity', sm(seg(f.swap, .5, 1)).toFixed(3));
    set(tNew, 'newo', 'opacity', sm(seg(f.swap, .42, 1)).toFixed(3));
    set(tNew, 'newt', 'transform', 'translateY(' + (12 * (1 - out(seg(f.swap, .2, 1)))).toFixed(2) + 'px)');
    set(tFrom, 'from', 'opacity', f.tag.toFixed(3));
    set(tOff, 'off', 'opacity', f.tag.toFixed(3));
    set(tOff, 'offt', 'transform', 'translateY(' + (6 * (1 - f.tag)).toFixed(2) + 'px)');
    /* the caption names the app that faces the visitor */
    var k = Math.round(spin / STEP), from = apps[mod(f.capFrom + k, N)], to = apps[mod(f.capFrom + k + NOTCH, N)];
    for (i = 0; i < caps.length; i++) {
      var app = caps[i].getAttribute('data-app');
      o = from === to ? (app === to ? 1 : 0) : app === to ? fi(f.capMix) : app === from ? fo(f.capMix) : 0;
      set(caps[i], 'c' + i, 'opacity', o.toFixed(3));
    }
  }

  /* ---------- the clock ---------- */
  var t = 0, playing = false, held = false, seen = false, raf = 0, prev = 0, hover = false, px = 0, py = 0, drag = null;
  function damp(k, dt) { return 1 - Math.exp(-k * dt); }
  function busy() { return drag || Math.abs(vel) > .01 || Math.abs((hover ? px * 7 : 0) - lean) > .01 || Math.abs((hover ? py * -2 : 0) - pitch) > .01 || Math.abs(spin - Math.round(spin / STEP) * STEP) > .01; }
  function tick(now) {
    raf = 0;
    var dt = Math.min(.05, (now - (prev || now)) / 1000); prev = now;
    if (playing) t += dt;
    lean += ((hover ? px * 7 : 0) - lean) * damp(5, dt);
    pitch += ((hover ? py * -2 : 0) - pitch) * damp(5, dt);
    if (!drag) {
      spin += vel * dt; vel *= Math.exp(-2.6 * dt);
      if (Math.abs(vel) < 6) { vel = 0; spin += (Math.round(spin / STEP) * STEP - spin) * damp(5, dt); }   /* settle on a screen */
    }
    paint(frame(t));
    if (seen && !D.hidden && (playing || busy())) raf = requestAnimationFrame(tick); else prev = 0;
  }
  function kick() { if (!raf && seen && !D.hidden && !reduce) raf = requestAnimationFrame(tick); }
  function sync() {
    playing = seen && !D.hidden && !held && !reduce;
    if (playing) kick();
  }

  /* ---------- by hand: lean to the pointer, drag or swipe sideways to turn ---------- */
  function hand() {
    root.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' && !drag) return;
      var r = scene.getBoundingClientRect();
      if (e.pointerType === 'mouse') { px = cl((e.clientX - r.left) / r.width) - .5; py = cl((e.clientY - r.top) / r.height) - .5; hover = true; }
      if (drag) {
        var dx = e.clientX - drag.x, now = performance.now();
        if (!drag.on && Math.abs(dx) > 6) { drag.on = true; scene.classList.add('is-drag'); }
        if (drag.on) {
          var deg = -dx * 57.3 / (Rpx || 500);
          spin += deg; vel = deg / Math.max(.008, (now - drag.t) / 1000) * .6;
          drag.x = e.clientX; drag.t = now;
        }
      }
      kick();
    });
    root.addEventListener('pointerleave', function () { hover = false; kick(); });
    scene.addEventListener('pointerdown', function (e) {
      drag = { x: e.clientX, t: performance.now(), on: false }; vel = 0;
      if (e.pointerType === 'mouse' && scene.setPointerCapture) { try { scene.setPointerCapture(e.pointerId); } catch (x) {} }
    });
    function up() {
      if (!drag) return;
      drag = null; scene.classList.remove('is-drag');
      if (Math.abs(vel) > 90) vel = vel > 0 ? 90 : -90;
      kick();
    }
    scene.addEventListener('pointerup', up); scene.addEventListener('pointercancel', up);
  }

  /* ---------- the screens that are not on the first frame ---------- */
  function rest() {
    var later = qa('img[data-src]');
    function load(img) { if (img.getAttribute('data-src')) { img.src = img.getAttribute('data-src'); img.removeAttribute('data-src'); } }
    later.slice(0, 4).forEach(load);                       /* the wind on brings these round first */
    var more = function () { later.forEach(load); };
    if (D.readyState === 'complete') setTimeout(more, 300); else W.addEventListener('load', function () { setTimeout(more, 300); });
  }

  /* ---------- start ---------- */
  measure();
  rest();
  if (reduce) paint(frame(0, true));
  else {
    paint(frame(0));
    hand();
    if ('IntersectionObserver' in W) new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; sync(); }, { threshold: .12 }).observe(root);
    else { seen = true; sync(); }
    D.addEventListener('visibilitychange', sync);
    if (btn) btn.addEventListener('click', function () {
      held = !held;
      btn.setAttribute('aria-pressed', held ? 'true' : 'false');
      btn.setAttribute('aria-label', held ? 'Play the animation' : 'Pause the animation');
      sync();
    });
  }
  var rt = 0;
  W.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { measure(); paint(frame(reduce ? 0 : t, reduce)); }, 120); });

  W.__bmb_app = {
    duration: LOOP,
    seek: function (s) { t = Math.max(0, +s || 0); spin = vel = lean = pitch = 0; hover = false; measure(); paint(frame(t)); },
    play: function () { held = false; if (btn) btn.setAttribute('aria-pressed', 'false'); sync(); },
    pause: function () { held = true; if (btn) btn.setAttribute('aria-pressed', 'true'); sync(); },
    get t() { return t; },
    get running() { return !!raf; }
  };
})();
