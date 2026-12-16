/* Brand strategy banner: "The Day 10 seal" (key strategy), round 1211f, pass 2.
   One timeline, a pure function of time: render(t) writes transform and opacity only (plus the transform attribute of
   2 SVG shapes, and the stacking order of a page while it is fully faded). The markup's own state is the finished frame,
   so no script or reduced motion still shows the whole offer. Paused off screen and when the tab is hidden.
   1024 px and up: 4 real pages deal out of 1 pile while the seal counts, then the front page goes to the back in turn
   (fronts: Brand Voice, Brand Description, Brand Position, Brand Introduction).
   Under 1024 px: 2 real pages rise behind the live card, then the card turns to the next real line.
   The only global: window.__bmb_strategy = { seek(t), play(), pause(), duration } (plus time() and running() for tests). */
(function () {
  'use strict';
  var root = document.querySelector('.bmb-strategy');
  if (!root || root.__bmbOn) return;
  root.__bmbOn = true;

  var one = function (s) { return root.querySelector(s); };
  var all = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var nums = all('.bmb-nums b'), segs = all('.bmb-seg'), full = one('.bmb-full'), ripple = one('.bmb-ripple'),
      halo = one('.bmb-halo'), glow = one('.bmb-glow'), glint = one('.bmb-glint'), handed = one('.bmb-handed'), guar = one('.bmb-guar'),
      strike = one('.bmb-strike'), save = one('.bmb-save'), labs = all('.bmb-lab'), lines = all('.bmb-line'), btn = one('.bmb-pause');
  /* the fan, front to back at rest: Brand Voice, Brand Description, Brand Position, Brand Introduction */
  var pages = ['voice', 'desc', 'position', 'intro'].map(function (k) {
    var el = one('.bmb-page--' + k);
    return el ? { el: el, tab: el.querySelector('.bmb-tab'), shade: el.querySelector('.bmb-shade') } : null;
  });
  if (nums.length !== 10 || segs.length !== 10 || !full || !guar || !btn || pages.indexOf(null) >= 0 || labs.length !== 4) return;
  var pageNear = pages[0], pageBack = pages[2];   /* the 2 pages shown under 1024 px: Brand Voice, Brand Position */

  /* the storyboard, in seconds */
  var T = {
    day0: 0.30, day: 0.15, seg: 0.20,       /* Day 2 at 0.30, then 1 day every 150 ms: Day 10 at 1.50 */
    deal: [0.40, 0.78, 1.16], dealDur: 0.55, /* the pages leave the pile, the back one first */
    seal: 1.70,                             /* the ring closes */
    handed: 1.82, guar: 1.80,               /* "Handed over", then the promise */
    strike: 2.25, save: 2.42,               /* the original price is struck, the saving lands */
    end: 2.80,                              /* the finished frame */
    hold: 8.3, xf: 1.0,                     /* each page leads for 8.3 s; the last second of it is the turn to the next */
    glint: 6                                /* seconds per round of the glint */
  };
  var DURATION = T.end + 4 * T.hold;        /* 36 s, then the hold repeats */
  var SX = 11.667, SY = -17.5, PX = 0.8, PY = -1.3, SHADE = 0.045;   /* a place in the fan, a place in the pile, in % of the page */

  var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var eo = function (x) { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
  var eio = function (x) { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var eob = function (x) { x = clamp(x); var c = 1.0; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  var seg = function (t, a, d) { return clamp((t - a) / d); };

  /* write only what changed */
  function css(el, prop, v) { if (!el) return; var k = '_b' + prop; if (el[k] !== v) { el[k] = v; el.style[prop] = v; } }
  function att(el, name, v) { var k = '_a' + name; if (el[k] !== v) { el[k] = v; el.setAttribute(name, v); } }
  function op(el, v) { css(el, 'opacity', v <= 0.001 ? '0' : v >= 0.999 ? '1' : v.toFixed(3)); }
  function tr(el, x, y, r) { css(el, 'transform', 'translate3d(' + x.toFixed(3) + '%,' + y.toFixed(3) + '%,0)' + (r ? ' rotate(' + r.toFixed(3) + 'deg)' : '')); }

  /* the layout in use: the fan of 4 pages from 1024 px, the 2 pages behind the card under it (the same line as banner.css) */
  var mq = window.matchMedia ? window.matchMedia('(min-width:1024px)') : null;
  var wide = mq ? mq.matches : true;
  function clearPages() {
    pages.forEach(function (p) {
      [[p.el, ['transform', 'opacity', 'zIndex']], [p.tab, ['opacity']], [p.shade, ['opacity']]].forEach(function (a) {
        a[1].forEach(function (prop) { a[0].style[prop] = ''; delete a[0]['_b' + prop]; });
      });
    });
  }

  function render(t, still) {
    var i, p, j;
    if (t > DURATION) t = T.end + ((t - T.end) % (4 * T.hold));
    /* 1. the day count and the ring's 10 segments */
    var day = t < T.day0 ? 1 : Math.min(10, 2 + Math.floor((t - T.day0) / T.day + 1e-6));
    for (i = 0; i < 10; i++) op(nums[i], i === day - 1 ? 1 : 0);
    for (i = 0; i < 10; i++) {
      p = i === 0 ? 1 : eo(seg(t, T.day0 + (i - 1) * T.day, T.seg));
      op(segs[i], p);
      att(segs[i], 'transform', p >= 1 ? 'scale(1)' : 'scale(' + (0.93 + 0.07 * p).toFixed(4) + ')');
    }
    /* 2. the seal closes */
    var sc = eo(seg(t, T.seal, 0.30));
    op(full, sc);
    op(halo, 0.35 + 0.65 * sc * (1 - 0.35 * eo(seg(t, T.seal + 0.3, 0.8))));
    op(glow, 0.55 + 0.45 * sc);
    var rp = seg(t, T.seal, 0.65);
    op(ripple, rp > 0 && rp < 1 ? 0.55 * (1 - rp) : 0);
    att(ripple, 'transform', 'scale(' + (1 + 0.16 * eo(rp)).toFixed(4) + ')');
    var hd = eo(seg(t, T.handed, 0.35));
    op(handed, hd);
    css(handed, 'transform', 'translate3d(0,' + (6 * (1 - hd)).toFixed(2) + 'px,0)');
    var gd = eo(seg(t, T.guar, 0.45));
    op(guar, gd);
    css(guar, 'transform', 'translate3d(0,' + (6 * (1 - gd)).toFixed(2) + 'px,0)');
    /* a glint goes round the closed seal */
    var g0 = T.seal + 0.6;
    if (t > g0 && !still) {
      css(glint, 'transform', 'rotate(' + ((((t - g0) / T.glint) * 360) % 360).toFixed(2) + 'deg)');
      op(glint, 0.9 * clamp((t - g0) / 0.4));
    } else op(glint, 0);
    /* 3. the price: both prices show from frame 1; the strike draws, the saving lands */
    css(strike, 'transform', 'rotate(-4deg) scaleX(' + eo(seg(t, T.strike, 0.25)).toFixed(4) + ')');
    var sv = eo(seg(t, T.save, 0.30));
    op(save, sv);
    css(save, 'transform', 'translate3d(0,' + (6 * (1 - sv)).toFixed(2) + 'px,0)');
    /* 4. the hold: which block leads, and how far the turn to the next one has gone */
    var u = t - T.end, c = 0, x = 0;
    if (u > 0) {
      c = Math.min(3, Math.floor(u / T.hold + 1e-9));
      x = clamp((u - c * T.hold - (T.hold - T.xf)) / T.xf);
    }
    if (wide) {
      /* the 4 real pages: out of the pile into the fan, then the front page goes to the back and the rest step forward */
      for (j = 0; j < 4; j++) {
        p = pages[j];
        if (u <= 0) {
          var d = j === 0 ? 1 : eob(seg(t, T.deal[3 - j], T.dealDur));
          tr(p.el, j * (PX + (SX - PX) * d), j * (PY + (SY - PY) * d), 0);
          op(p.el, 1); op(p.tab, j === 0 ? 1 : clamp(d)); op(p.shade, SHADE * j * clamp(d));
          css(p.el, 'zIndex', String(4 - j));
          continue;
        }
        var s0 = (j - c + 4) % 4;                 /* its place while block c leads */
        op(p.tab, 1);
        if (x <= 0) {
          tr(p.el, s0 * SX, s0 * SY, 0); op(p.el, 1); op(p.shade, SHADE * s0); css(p.el, 'zIndex', String(4 - s0));
        } else if (s0 === 0) {
          if (x < 0.43) {                         /* the front page lifts away, towards the back of the fan */
            var a = eio(x / 0.4);
            tr(p.el, 6 * a, -22 * a, 1.4 * a); op(p.el, 1 - a); op(p.shade, 0); css(p.el, 'zIndex', '5');
          } else {                                /* and settles at the back */
            var b = eo((x - 0.46) / 0.54);
            tr(p.el, 3 * SX + 1.5 * (1 - b), 3 * SY - 6 * (1 - b), 0); op(p.el, b); op(p.shade, SHADE * 3); css(p.el, 'zIndex', '1');
          }
        } else {
          var e = s0 - eio((x - 0.1) / 0.9);
          tr(p.el, e * SX, e * SY, 0); op(p.el, 1); op(p.shade, SHADE * e); css(p.el, 'zIndex', String(5 - s0));
        }
      }
    } else {
      /* the 2 real pages rise behind the live card; the card turns to the next real line */
      var d0 = eob(seg(t, T.deal[0], T.dealDur)), d1 = eob(seg(t, T.deal[1], T.dealDur));
      tr(pageBack.el, 0, 22 * (1 - d0), 0);     /* Brand Position, the back strip */
      tr(pageNear.el, 0, 45 * (1 - d1), 0);     /* Brand Voice, the nearer strip */
      var to = (c + 1) % 4, out = eo(x / 0.5), inn = eo((x - 0.42) / 0.58);
      for (i = 0; i < 4; i++) {
        p = x <= 0 ? (i === c ? 1 : 0) : (i === to ? inn : i === c ? 1 - out : 0);
        op(labs[i], p); op(lines[i], p);
      }
    }
  }

  /* the clock */
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var acc = 0, t0 = 0, running = false, held = false, visible = !('IntersectionObserver' in window), ready = false, raf = 0;
  function now() { return running ? acc + (performance.now() - t0) / 1000 : acc; }
  function frame() { if (!running) return; render(now()); raf = requestAnimationFrame(frame); }
  function start() {
    if (running || held || reduce || !visible || !ready || document.hidden) return;
    running = true; t0 = performance.now(); raf = requestAnimationFrame(frame);
  }
  function stop() { if (!running) return; acc = now(); running = false; cancelAnimationFrame(raf); }
  function label() {
    btn.classList.toggle('is-paused', held);
    btn.setAttribute('aria-label', held ? 'Play motion' : 'Pause motion');
  }

  window.__bmb_strategy = {
    duration: DURATION,
    seek: function (t) { held = true; stop(); acc = Math.max(0, +t || 0); render(acc); label(); },
    play: function () { held = false; label(); start(); },
    pause: function () { held = true; stop(); label(); },
    time: now,
    running: function () { return running; }
  };

  btn.addEventListener('click', function () {
    if (held) { held = false; label(); start(); return; }
    held = true; stop();
    if (acc < T.end) { acc = T.end; render(acc); }   /* a paused banner always shows the whole offer */
    label();
  });

  /* crossing 1024 px swaps the layout: hand the pages back to the style sheet, then draw the same moment again */
  var swap = function () { wide = mq.matches; clearPages(); render(reduce ? T.end : now(), reduce); };
  if (mq) { if (mq.addEventListener) mq.addEventListener('change', swap); else if (mq.addListener) mq.addListener(swap); }

  if (reduce) { render(T.end, true); root.classList.remove('bmb-pre'); return; }

  render(0);
  root.classList.remove('bmb-pre');
  btn.hidden = false;

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      visible = es[es.length - 1].isIntersecting;
      if (visible) start(); else stop();
    }, { threshold: 0.12 }).observe(root);
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });

  /* frame 1 holds until the 2 typefaces and the pages in view are in (1.5 s at most), so nothing swaps mid count */
  var go = function () { if (ready) return; ready = true; start(); };
  var waits = [];
  if (document.fonts && document.fonts.ready) waits.push(document.fonts.ready);
  all('.bmb-page img').forEach(function (im) {
    if (!im.complete && im.offsetParent !== null) waits.push(new Promise(function (r) { im.addEventListener('load', r); im.addEventListener('error', r); }));
  });
  if (window.Promise && waits.length) Promise.all(waits).then(go, go);
  setTimeout(go, waits.length ? 1500 : 0);
})();
