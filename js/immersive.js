/* 3D, VR & AR page (immersive-3d.html). Ported from the portal on 24 Dec 2026.
   Every film is played by a <video> that is never put in the page and drawn into a <canvas>: 2 or more <video> elements on
   screen drop Chrome to 30 frames a second. A film loads when it comes near the screen and rests when it leaves. */
(function () {
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function film(src) {
    var v = document.createElement('video');
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.src = src; return v;
  }
  /* draw the film over the whole canvas, cut like object-fit: cover */
  function paint(cv, v, whole, cell) {
    var vw = v.videoWidth, vh = v.videoHeight, sx = 0, sy = 0; if (!vw || v.readyState < 2) return false;
    /* a film that holds 4 pictures, 2 across and 2 down: this canvas shows 1 of them, 2 pixels in from its neighbours */
    if (cell != null) { vw /= 2; vh /= 2; sx = cell % 2 * vw + 2; sy = (cell >> 1) * vh + 2; vw -= 4; vh -= 4; }
    var k = Math.min(2, window.devicePixelRatio || 1), w = Math.min(vw, Math.round(cv.clientWidth * k)), h = Math.round(w * cv.clientHeight / (cv.clientWidth || 1));
    if (!w || !h) return false;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    var s = Math.max(w / vw, h / vh); if (whole) s = Math.min(s, h / vh);
    var dw = vw * s, dh = vh * s, x = (w - dw) / 2, y = (h - dh) / 2, c = cv.getContext('2d', { alpha: false });
    /* the pack is never cut: on a wide field its plain backdrop is carried on to both sides */
    if (x > 0) { c.drawImage(v, 0, 0, 2, vh, 0, y, x + 1, dh); c.drawImage(v, vw - 2, 0, 2, vh, w - x - 1, y, x + 1, dh); }
    if (cell != null) c.drawImage(v, sx, sy, vw, vh, x, y, dw, dh); else c.drawImage(v, x, y, dw, dh);
    cv.classList.add('on'); return true;
  }
  function watch(el, near, far) {
    if (!('IntersectionObserver' in window)) return near();
    new IntersectionObserver(function (e) { e[e.length - 1].isIntersecting ? near() : far(); }, { rootMargin: '120px 0px' }).observe(el);
  }

  /* ---------- the loops ---------- */
  /* canvases with the same film share 1 <video>: it plays while any of them is near the screen */
  var films = {};
  if (!still) [].forEach.call(document.querySelectorAll('canvas[data-c21]'), function (cv) {
    var src = (window.innerWidth < 760 && cv.getAttribute('data-c21-sm')) || cv.getAttribute('data-c21'), c = cv.getAttribute('data-c21-cell'), cell = c == null ? null : +c, f = null, on = false, last = -1, raf = 0;
    function tick() { raf = on ? requestAnimationFrame(tick) : 0; var v = f.v; if (v.currentTime !== last && paint(cv, v, false, cell)) last = v.currentTime; }
    watch(cv, function () {
      if (on) return; on = true;
      f = films[src] || (films[src] = { v: film(src), n: 0 });
      if (!f.n++) { var p = f.v.play(); if (p && p.catch) p.catch(function () {}); }
      if (!raf) raf = requestAnimationFrame(tick);
    }, function () { if (!on) return; on = false; if (!--f.n) f.v.pause(); });
  });

  /* ---------- the pack you turn ---------- */
  [].forEach.call(document.querySelectorAll('canvas[data-c21-turn]'), function (cv) {
    var box = cv.parentNode, v = null, dur = 8, at = 0, want = 0, seeking = false, held = false, spin = 0, seen = false, raf = 0, last = -1, x0 = 0, t0 = 0, pid = null, lx = 0, lt = 0, idle = 0;
    function mod(t) { return ((t % dur) + dur) % dur; }
    function seek() { if (seeking || !v) return; var t = Math.min(mod(want), dur - 0.02); if (Math.abs(v.currentTime - t) < 0.012) return; seeking = true; v.currentTime = t; }
    function run() { if (v && seen && !held && !spin && !still && Date.now() > idle) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }
    function tick() {
      raf = seen ? requestAnimationFrame(tick) : 0; if (!v) return;
      if (!held && spin) { want += spin; spin *= 0.94; if (Math.abs(spin) < 0.004) { spin = 0; idle = Date.now() + 500; } seek(); }
      if (!held && !spin && v.paused) run();
      if (v.currentTime !== last && !seeking && paint(cv, v, true)) last = v.currentTime;
    }
    function load() {
      if (v) return;
      var src = cv.getAttribute('data-c21-turn');
      function go(u) {
        v = film(u); v.playbackRate = v.defaultPlaybackRate = 0.75;
        v.addEventListener('loadedmetadata', function () { dur = v.duration || 8; });
        v.addEventListener('seeked', function () { seeking = false; if (paint(cv, v, true)) last = v.currentTime; if (held || spin) seek(); });
        v.addEventListener('loadeddata', function () { paint(cv, v, true); run(); });
        v.load();
      }
      /* a whole file in memory seeks at once, on any server */
      fetch(src).then(function (r) { return r.blob(); }).then(function (b) { go(URL.createObjectURL(b)); }, function () { go(src); });
    }
    watch(box, function () { seen = true; load(); run(); if (!raf) raf = requestAnimationFrame(tick); }, function () { seen = false; if (v) v.pause(); });
    box.addEventListener('pointerdown', function (e) {
      if (!v || e.button || e.target.closest('a')) return;
      held = true; spin = 0; pid = e.pointerId; x0 = lx = e.clientX; lt = e.timeStamp; t0 = want = v.currentTime; v.pause(); box.classList.add('is-held');
      try { box.setPointerCapture(pid); } catch (x) {}
    });
    box.addEventListener('pointermove', function (e) {
      if (!held || e.pointerId !== pid) return;
      want = t0 + (e.clientX - x0) / box.clientWidth * dur;   /* from edge to edge is 1 full turn */
      var d = e.timeStamp - lt; if (d > 8) { spin = (e.clientX - lx) / box.clientWidth * dur * 16 / d; lx = e.clientX; lt = e.timeStamp; }
      seek();
    });
    function drop(e) {
      if (!held || e.pointerId !== pid) return;
      held = false; box.classList.remove('is-held'); if (e.timeStamp - lt > 80 || still) spin = 0; spin = Math.max(-0.35, Math.min(0.35, spin)); idle = Date.now() + 500;
    }
    box.addEventListener('pointerup', drop); box.addEventListener('pointercancel', drop);
    box.addEventListener('dragstart', function (e) { e.preventDefault(); });
    box.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d || !v) return;
      e.preventDefault(); v.pause(); idle = Date.now() + 2500; want = (seeking ? want : v.currentTime) + d * dur / 24; seek();
    });
  });

  /* ---------- show only 3D, VR or AR (the buttons exist once there are 2 kinds) ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.c21-kinds button'); if (!b) return;
    var k = b.getAttribute('data-kind');
    [].forEach.call(b.parentNode.children, function (x) { x.classList.toggle('on', x === b); });
    [].forEach.call(document.querySelectorAll('.c21-card'), function (c) { c.hidden = !!k && c.getAttribute('data-kind') !== k; });
  });

})();
