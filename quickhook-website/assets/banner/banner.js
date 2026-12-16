/* Launch banner (key launch), 11 Dec 2026, revision 1: the 3D ring of real studio builds.
   One clock drives everything, so any frame can be shown with window.__bmb_launch.seek(t).
   The ring holds 8 cards, 45 degrees apart. The even cards are built at the front, one every 6 s. The odd cards are
   finished sites that stand left and right of the front card, always in colour. Each 6 s the ring turns 2 cards
   (90 degrees): the front site leaves to the right, the site on the left crosses to the right, a plan comes round
   from the back and is built at the front (its real page paints over its plan, left to right), "Built by our studio"
   lands on it, and the ring keeps creeping until the next turn. A built card goes back to its plan only at the far
   back, where its plan side is the one that shows. 4 turns, so the whole picture repeats every 24 s.
   Transform and opacity only. It stops off screen, on a hidden tab, with the pause button, and shows the finished
   frame, still, for reduced motion. No dependencies. */
(function () {
  'use strict';
  var root = document.querySelector('.bmb-launch');
  if (!root || root.__bmb) return;
  root.__bmb = 1;

  var ring = root.querySelector('.bmbl-ring'), tilt = root.querySelector('.bmbl-tilt'), stage = root.querySelector('.bmbl-stage');
  var btn = root.querySelector('.bmbl-pause');
  var cards = [].slice.call(root.querySelectorAll('.bmbl-card')), N = cards.length;
  if (!ring || !N) return;

  var P = 6,          /* seconds a card holds the front */
      K = 2,          /* cards the ring turns each time: the even cards are built at the front, the odd ones stand beside it */
      T0 = 0.35,      /* the first turn starts this long after load: frame 1 is the finished picture */
      TURN = 2.2,     /* the turn (90 degrees) */
      B0 = 1.55,      /* the build starts this long into the turn, as the plan settles at the front */
      BD = 0.75,      /* and takes this long: the page is in 2.65 s after load */
      CREEP = 0.05,   /* share of each turn spent creeping during the hold */
      LIFT = 44,      /* px the front card stands forward */
      STEP = 360 / N, LOOP = (N / K) * P;

  var parts = cards.map(function (c) {
    return { el: c, plan: c.querySelector('.bmbl-plan'), art: c.querySelector('.bmbl-plan-in'), seam: c.querySelector('.bmbl-seam'),
             pill: c.querySelector('.bmbl-pill'), img: c.querySelector('.bmbl-f img'), cap: c.querySelector('figcaption'),
             shade: c.querySelector('.bmbl-shade'), p: -1, pill_o: -1, lift: -1, sh: -1, ok: false };
  });
  parts.forEach(function (q) {
    var im = q.img;
    function ok() { q.ok = true; }
    if (!im) { q.ok = true; return; }
    if (im.complete && im.naturalWidth) q.ok = true; else im.addEventListener('load', ok);
  });

  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ease(x) { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function smooth(x) { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); }
  function back(x) { x = clamp(x); var c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }

  var strict = false;        /* seek(): a frame is a pure function of t (never waits for a picture) */
  var par = { x: 0, y: 0, tx: 0, ty: 0, on: false }, lastRing = '', lastTilt = '';

  function draw(t) {
    var tau = t - T0, n, tp;
    if (tau < 0) { n = -1; tp = P; } else { n = Math.floor(tau / P); tp = tau - n * P; }
    var a = K * (n + (1 - CREEP) * smooth(tp / TURN) + CREEP * (tp / P));   /* in cards: the turn, then a slow creep that ends square on */
    var s = 'translateZ(calc(var(--R) * -1)) rotateY(' + (a * STEP).toFixed(3) + 'deg)';
    if (s !== lastRing) { ring.style.transform = s; lastRing = s; }

    for (var j = 0; j < N; j++) {
      var q = parts[j], m = (((j - K * (n + 1)) % N) + N) % N, p, po;
      if (j % K) {                                             /* a finished site beside the front card */
        p = (q.ok || strict) ? 1 : 0; po = 0;
      } else if (m === 0) {
        p = n < 0 ? 1 : ease((tp - B0) / BD);
        po = n < 0 ? 1 : clamp((tp - (B0 + BD - 0.12)) / 0.34);
        if (p > 0 && !q.ok && !strict) { p = 0; po = 0; }      /* its picture is still on the way: the plan waits */
      } else if (m === N - K) {                                /* the one that was at the front: it leaves to the right, finished */
        p = 1; po = 1 - clamp(tp / 0.3);
      } else { p = 0; po = 0; }                                /* edge on at the left, or at the far back: a plan again */

      if (p !== q.p) {
        q.p = p;
        if (p >= 1) { q.plan.style.visibility = 'hidden'; q.plan.style.transform = 'translateX(100%)'; q.art.style.transform = 'translateX(-100%)'; }
        else {
          q.plan.style.visibility = 'visible';
          q.plan.style.transform = 'translateX(' + (p * 100).toFixed(2) + '%)';
          q.art.style.transform = 'translateX(' + (-p * 100).toFixed(2) + '%)';
        }
        q.seam.style.transform = 'translateX(' + (p * 100).toFixed(2) + '%)';
        q.seam.style.opacity = (p <= 0 || p >= 1) ? '0' : Math.sin(Math.PI * p).toFixed(3);
        q.el.classList.toggle('is-building', p > 0 && p < 1);
        if (q.cap) q.cap.style.visibility = p > 0.5 ? 'visible' : 'hidden';
      }
      if (po !== q.pill_o) {
        q.pill_o = po;
        q.pill.style.opacity = po.toFixed(3);
        q.pill.style.transform = 'scale(' + (0.86 + 0.14 * back(po)).toFixed(4) + ')';
      }
      /* the card at the front stands a little forward of the ring */
      var d = j - a; d = d - N * Math.round(d / N); d = Math.abs(d);
      var lift = (j % K === 0 && d < K) ? Math.round(Math.pow(1 - d / K, 2) * LIFT * 10) / 10 : 0;
      if (lift !== q.lift) {
        q.lift = lift;
        q.el.style.transform = 'rotateY(calc(var(--j) * -45deg)) translateZ(calc(var(--R) + ' + lift + 'px))';
      }
      /* and a card turned from the light is a little darker */
      var sh = d < 2.1 ? Math.round(Math.min(0.16, 0.17 * (1 - Math.cos(d * STEP * Math.PI / 180))) * 200) / 200 : 0;
      if (sh !== q.sh && q.shade) { q.sh = sh; q.shade.style.opacity = sh; }
    }

    var ts = 'rotateX(' + (-par.y * 2.2).toFixed(3) + 'deg) rotateY(' + (par.x * 4).toFixed(3) + 'deg)';
    if (ts !== lastTilt) { tilt.style.transform = ts; lastTilt = ts; }
  }

  /* ---- the clock ---- */
  var reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var clock = 0, raf = 0, last = 0, seen = true, shown = !document.hidden, held = false;

  function tick(now) {
    raf = 0;
    var dt = last ? (now - last) / 1000 : 0; last = now;
    if (dt > 0.1) dt = 0.1;                       /* a stalled tab never jumps the picture */
    clock += dt; if (clock > T0 + LOOP) clock -= LOOP;
    par.x += (par.tx - par.x) * 0.07; par.y += (par.ty - par.y) * 0.07;
    draw(clock);
    raf = requestAnimationFrame(tick);
  }
  function sync() {
    var run = seen && shown && !held && !reduced && !strict;
    if (run && !raf) { last = 0; raf = requestAnimationFrame(tick); }
    else if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
    root.classList.toggle('is-running', !!run);
  }

  draw(0);
  if (!reduced) root.classList.add('is-live');

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; sync(); }, { threshold: 0.12 }).observe(root);
  }
  document.addEventListener('visibilitychange', function () { shown = !document.hidden; sync(); });

  if (btn) btn.addEventListener('click', function () {
    held = !held; strict = false;
    btn.setAttribute('aria-pressed', held ? 'true' : 'false');
    btn.setAttribute('aria-label', held ? 'Play the animation' : 'Pause the animation');
    sync();
  });

  /* the ring leans a little toward the pointer (mouse only) */
  if (!reduced && window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    root.addEventListener('pointermove', function (e) {
      var r = root.getBoundingClientRect();
      if (!r.width || !r.height) return;
      par.tx = clamp((e.clientX - r.left) / r.width) - 0.5;
      par.ty = clamp((e.clientY - r.top) / r.height) - 0.5;
    }, { passive: true });
    root.addEventListener('pointerleave', function () { par.tx = 0; par.ty = 0; });
  }

  /* the pictures the first frame does not need come in after the page has loaded, in the order the ring shows them */
  function rest() {
    parts.forEach(function (q) {
      var im = q.img, u = im && im.getAttribute('data-src');
      if (u) { im.removeAttribute('data-src'); im.src = u; }
    });
  }
  if (document.readyState === 'complete') setTimeout(rest, 200);
  else window.addEventListener('load', function () { setTimeout(rest, 200); });

  sync();

  /* for tests: seek(t) shows the frame at t seconds and holds it; play() runs on from there */
  window.__bmb_launch = {
    duration: LOOP,
    seek: function (t) { strict = true; rest(); clock = +t || 0; par.x = par.y = par.tx = par.ty = 0; sync(); draw(clock); },
    play: function () { strict = false; held = false; if (btn) btn.setAttribute('aria-pressed', 'false'); sync(); },
    pause: function () { held = true; sync(); }
  };
})();
