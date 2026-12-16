/* App page, 11 Dec 2026. Copied to app-package/assets/ap.js by tools/app-package/build.py (edit this copy, then run it).
   1. The banner ring of real app screens: it turns on its own in CSS; here it slows under the pointer, tilts toward it
      and can be spun by hand (mouse or a sideways swipe).
   2. How it runs: a flat phone plays the real NakGas app recorded in use, while the 4 steps fill in turn on the
      timeline (14 Dec, last: it was a 3D phone at a 3/4 angle with drawn screens).
   Both loops run only while their part of the page is on screen, and not at all for prefers-reduced-motion. */
(function () {
  'use strict';
  var d = document, w = window;
  var still = !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function seen(el, cb) {
    if (!('IntersectionObserver' in w)) { cb(true); return; }
    new IntersectionObserver(function (es) { cb(es[es.length - 1].isIntersecting); }, { rootMargin: '60px 0px' }).observe(el);
  }
  function damp(k, dt) { return 1 - Math.exp(-k * dt); }

  /* ---------- 1. the ring ---------- */
  var ring = d.querySelector('[data-ring]');
  if (ring && !still) (function () {
    var tilt = ring.querySelector('.ap-ring-tilt'), inner = ring.querySelector('.ap-ring-in');
    var anim = inner && inner.getAnimations ? inner.getAnimations()[0] : null;
    var px = 0, py = 0, cx = 0, cy = 0, spin = 0, vel = 0, hover = false, drag = null, vis = false, raf = 0, last = 0;
    function rate(r) { if (anim && anim.updatePlaybackRate) anim.updatePlaybackRate(r); }
    function apply() { tilt.style.transform = 'rotateX(' + cy.toFixed(3) + 'deg) rotateY(' + (cx + spin).toFixed(3) + 'deg)'; }
    function frame(now) {
      raf = 0;
      var dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
      var tx = hover ? px * 10 : 0, ty = hover ? py * -2.2 : 0;
      cx += (tx - cx) * damp(5, dt); cy += (ty - cy) * damp(5, dt);
      if (!drag) { spin += vel * dt; vel *= Math.exp(-2.6 * dt); if (Math.abs(vel) < .05) vel = 0; }
      apply();
      var busy = drag || vel || Math.abs(tx - cx) > .01 || Math.abs(ty - cy) > .01;
      if (vis && busy) raf = requestAnimationFrame(frame); else last = 0;
    }
    function kick() { if (!raf && vis) raf = requestAnimationFrame(frame); }
    ring.addEventListener('pointermove', function (e) {
      var r = ring.getBoundingClientRect();
      px = (e.clientX - r.left) / r.width - .5; py = (e.clientY - r.top) / r.height - .5;
      if (e.pointerType === 'mouse') hover = true;
      if (drag) {
        var dx = e.clientX - drag.x, t = performance.now();
        if (!drag.on && Math.abs(dx) > 6) { drag.on = true; ring.classList.add('is-drag'); }
        if (drag.on) {
          var deg = dx * .11; spin += deg;
          vel = deg / Math.max(.008, (t - drag.t) / 1000) * .6;
          drag.x = e.clientX; drag.t = t;
        }
      }
      kick();
    });
    ring.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hover = true; rate(.3); kick(); } });
    ring.addEventListener('pointerleave', function () { hover = false; rate(1); kick(); });
    ring.addEventListener('pointerdown', function (e) {
      drag = { x: e.clientX, t: performance.now(), on: false, id: e.pointerId }; vel = 0;
      if (e.pointerType === 'mouse' && ring.setPointerCapture) ring.setPointerCapture(e.pointerId);
    });
    function up() { if (!drag) return; drag = null; ring.classList.remove('is-drag'); if (Math.abs(vel) > 60) vel = vel > 0 ? 60 : -60; kick(); }
    ring.addEventListener('pointerup', up); ring.addEventListener('pointercancel', up);
    seen(ring, function (v) { vis = v; if (v) kick(); });
  })();

  /* ---------- 2. the phone that turns to each step ---------- */
  var pr = d.querySelector('[data-proc]');
  if (pr) (function () {
    var steps = [].slice.call(pr.querySelectorAll('[data-step]')), scrs = [].slice.call(pr.querySelectorAll('[data-scr]'));
    var stage = pr.querySelector('.ap-stage'), sway = pr.querySelector('.ap-sway'), spinEl = pr.querySelector('.ap-spin');
    var at = 0, turns = 0, swapT = 0, vis = false, TURN = 1500;
    /* the orbit: number k sits at angle oa + k * 90 degrees; 0 is the front. A new step turns the ring forward only. */
    var nodes = [].slice.call(pr.querySelectorAll('[data-node]')), arc = pr.querySelector('.ap-orb'), oa = 0, oTarget = 0;
    function place() {
      if (!arc) return;
      var rxp = arc.getBoundingClientRect().width / 2, ryp = arc.getBoundingClientRect().height / 2;
      nodes.forEach(function (n, k) {
        var a = (oa + k * 90) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
        n.style.transform = 'translate(' + (rxp * s).toFixed(1) + 'px,' + (ryp * c).toFixed(1) + 'px) scale(' + (.78 + .22 * (c + 1) / 2).toFixed(3) + ')';
        n.style.zIndex = c > -.05 ? 4 : 1;
      });
    }
    function aim(k) { var step = ((k - at) % 4 + 4) % 4; oTarget -= step * 90; nodes.forEach(function (n, i) { n.classList.toggle('is-on', i === k); }); }
    function mark(k) {
      steps.forEach(function (li, i) {
        var on = i === k, b = li.querySelector('button');
        li.classList.toggle('is-on', on); li.classList.toggle('is-done', i < k); if (b) b.setAttribute('aria-pressed', on ? 'true' : 'false');
        var run = li.querySelector('.ap-run');
        if (on && run) { run.style.animation = 'none'; void run.offsetWidth; run.style.animation = ''; }
      });
    }
    function screen(k) { scrs.forEach(function (s, i) { s.classList.toggle('is-on', i === k); s.setAttribute('aria-hidden', i === k ? 'false' : 'true'); }); }
    function go(k) {
      k = (k + steps.length) % steps.length;
      if (k === at) { mark(k); return; }
      aim(k); at = k; mark(k);
      if (still) { oa = oTarget; place(); screen(k); return; }
      /* 14 Dec (owner: "twisting", "do it properly premium"): the phone no longer turns a circle to each step. It stays
         at its 3/4 angle and the screen changes with a soft fade. */
      screen(at);
    }
    steps.forEach(function (li, i) {
      var b = li.querySelector('button');
      if (b) b.addEventListener('click', function () { go(i); });
      var run = li.querySelector('.ap-run');
      if (run) run.addEventListener('animationend', function () { if (li.classList.contains('is-on') && vis) go(at + 1); });
    });
    mark(0); screen(0); place();
    w.addEventListener('resize', place);
    /* 14 Dec, last: the phone is flat and plays the real app recording (owner: "no need that angle and notch", "show
       case real things like a video"). The film is fetched whole the first time the section is seen (a plain file
       server cannot seek, so a served film would not loop), plays only on screen, and stays a still picture for
       prefers-reduced-motion. */
    var film = pr.querySelector('.ap-fp-v'), got = null;
    if (film) seen(stage, function (v) {
      if (still) return;
      if (!v) { film.pause(); return; }
      if (!got) got = w.fetch(film.getAttribute('data-src')).then(function (r) { return r.ok ? r.blob() : Promise.reject(r.status); })
        .then(function (b) { film.src = w.URL.createObjectURL(b); }, function () { film.src = film.getAttribute('data-src'); });
      got.then(function () { var q = film.play(); if (q && q.catch) q.catch(function () {}); });
    });
    if (still) return;
    pr.classList.add('is-auto');
    if (!sway) { seen(stage.parentNode, function (v) { vis = v; }); return; }      /* a flat phone: nothing leans or turns */

    var rx = -4, ry = -14, tx = 0, ty = 0, hov = false, raf = 0, t0 = performance.now(), last = 0, floor = pr.querySelector('.ap-floor'), gl = pr.querySelector('.ap-gl');
    function apply() {
      sway.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
      if (floor) floor.style.transform = 'translateX(' + (ry * -1.3).toFixed(1) + 'px)';
      if (gl) gl.style.setProperty('--gx', (ry * 2.4).toFixed(1) + 'px');
    }
    function loop(now) {
      raf = 0; if (!vis) return;
      var t = (now - t0) / 1000, gy = hov ? tx * 12 - 13 : Math.sin(t * .3) * 2.4 - 13, gx = hov ? -ty * 5 - 3.5 : Math.sin(t * .23) * 1.1 - 3.5;   /* a calm breath, a few degrees */
      rx += (gx - rx) * .07; ry += (gy - ry) * .07; apply();
      var dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
      oa += (oTarget - oa) * damp(3.2, dt); place();
      raf = requestAnimationFrame(loop);
    }
    stage.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = stage.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5; hov = true;
    });
    stage.addEventListener('pointerleave', function () { hov = false; });
    stage.addEventListener('click', function () { go(at + 1); });
    seen(stage.parentNode, function (v) {
      vis = v;
      if (v && !raf) raf = requestAnimationFrame(loop);
      if (!v && raf) { cancelAnimationFrame(raf); raf = 0; }
    });
  })();

  // 3. the package pictures (14 Dec, night): their loops rest while the card is off screen
  [].forEach.call(d.querySelectorAll('.apx'), function (el) { seen(el, function (on) { el.classList.toggle('is-rest', !on); }); });
})();
