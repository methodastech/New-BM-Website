/* Ported from the portal (assets/site/services-1222.js) on 24 Dec 2026 for the 5 service pages, without the portal Services menu code. */
/* services-1222.js : motion for the Services overview and the 5 service pages (assets/site/services-1222.css).
   Loaded with defer from the side pages. It only touches elements inside <div class="sv22">.

   What it does, all of it optional (the page is whole and readable with this file missing):
   1. pauses what is out of sight: the picture floats and the logo row
   2. the path diagram: draws the covered cells once when it enters the screen, and runs the walking light while in view
   3. loops: a film drawn through a <canvas> from an unseen <video>, so there is never a second real video on screen.
      The film is fetched whole and played from a Blob address, because the local server cannot seek in a file.
   Nothing here runs under prefers-reduced-motion: every part then shows its final, still state.
   Sizes are never read from innerWidth (the site zooms above 1600 px). */
(function () {
  'use strict';
  if (window.__sv22) return;
  window.__sv22 = 1;

  var reduce = false;
  try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var hasIO = 'IntersectionObserver' in window;

  function all(sel) { return [].slice.call(document.querySelectorAll(sel)); }

  function start() {
    if (reduce || !hasIO) return;

    /* 1. floats and the logo row: run only while in sight */
    var vis = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('is-out', !e.isIntersecting); });
    }, { rootMargin: '120px 0px 120px 0px' });
    all('.sv22 .sv22-float, .sv22 .sv22-logos').forEach(function (el) { vis.observe(el); });

    /* 2. the path diagram */
    all('.sv22 .sv22-path').forEach(function (path) {
      var first = true, drawn = false;
      /* each lane starts a little after the one above it */
      [].forEach.call(path.querySelectorAll('.sv22-lane'), function (lane, i) {
        [].forEach.call(lane.querySelectorAll('.sv22-cell.on'), function (c, j) {
          c.style.setProperty('--dd', (i * 0.12 + j * 0.06).toFixed(2) + 's');
        });
      });
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          var on = e.isIntersecting;
          if (first) {
            first = false;
            /* arm only when the diagram is out of sight, so a covered cell is never seen to vanish */
            if (!on) path.classList.add('is-armed');
          }
          if (on && !drawn) { drawn = true; path.classList.add('is-drawn'); }
          path.classList.toggle('is-live', on);
        });
      }, { threshold: 0.3 }).observe(path);
    });

    /* 3. loops through a canvas */
    var saveData = false;
    try { saveData = !!(navigator.connection && navigator.connection.saveData); } catch (e) {}
    if (saveData) return;
    all('.sv22 .sv22-pic-f[data-film]').forEach(function (frame) {
      var canvas = frame.querySelector('canvas');
      if (!canvas || !canvas.getContext) return;
      var ctx = null, video = null, state = 0 /* 0 idle, 1 loading, 2 ready, 3 failed */, inView = false, raf = 0, last = -1;

      function draw() {
        raf = 0;
        if (!inView || state !== 2 || document.hidden) return;
        if (video.readyState >= 2 && video.currentTime !== last) {
          last = video.currentTime;
          try { ctx.drawImage(video, 0, 0, canvas.width, canvas.height); } catch (e) { state = 3; return; }
          if (!canvas.classList.contains('is-on')) canvas.classList.add('is-on');
        }
        raf = requestAnimationFrame(draw);
      }
      function play() {
        if (state !== 2) return;
        var p = video.play();
        if (p && p.catch) p.catch(function () {});
        if (!raf) raf = requestAnimationFrame(draw);
      }
      function stop() {
        if (video) { try { video.pause(); } catch (e) {} }
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
      }
      function load() {
        if (state !== 0) return;
        state = 1;
        fetch((matchMedia('(max-width:860px)').matches && frame.getAttribute('data-film-sm')) || frame.getAttribute('data-film')).then(function (r) {
          if (!r.ok) throw new Error('film ' + r.status);
          return r.blob();
        }).then(function (blob) {
          video = document.createElement('video');   /* never added to the page */
          video.muted = true; video.defaultMuted = true; video.loop = true; video.playsInline = true;
          video.setAttribute('muted', ''); video.setAttribute('playsinline', '');
          video.preload = 'auto';
          video.addEventListener('loadeddata', function () {
            var w = video.videoWidth, h = video.videoHeight;
            if (!w || !h) { state = 3; return; }
            var k = Math.min(1, 2400 / w);
            canvas.width = Math.round(w * k); canvas.height = Math.round(h * k);
            ctx = canvas.getContext('2d');
            if (!ctx) { state = 3; return; }
            state = 2;
            if (inView) play();
          });
          video.addEventListener('error', function () { state = 3; });
          video.src = URL.createObjectURL(blob);
          video.load();
        }).catch(function () { state = 3; });
      }

      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          inView = e.isIntersecting;
          if (inView) { if (state === 0) load(); else play(); } else stop();
        });
      }, { threshold: 0.2 }).observe(frame);
      document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else if (inView) play(); });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* =====================================================================================================================
   THE STORY PAGE, 22 Dec 2026: the group picker, the 2 state scene, the letters built from dots, the guarantees.
   1 small particle engine draws both canvases. It runs only while its canvas is in sight, 1 at a time in practice.
   ===================================================================================================================== */
(function () {
  'use strict';
  if (window.__sv22s) return;
  window.__sv22s = 1;
  var reduce = false;
  try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var TAU = Math.PI * 2;
  function ease(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * x * (x * (x * 6 - 15) + 10); }
  function rnd(i, k) { var x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function hex(c) { c = c.trim().replace('#', ''); return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; }
  function seen(el, cb, th) {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { cb(e.isIntersecting); }); }, { threshold: th || 0.15 }).observe(el);
  }

  /* 23 Dec 2026: the drawn visuals (.sv-d beside the approach, .sv-l in the large card) tell their story when they come into sight and rest while out of sight */
  [].forEach.call(document.querySelectorAll('.sv-d,.sv-l'), function (el) {
    if (reduce || !('IntersectionObserver' in window)) { el.classList.add('is-in'); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { el.classList.remove('is-out'); el.classList.add('is-in'); } else if (el.classList.contains('is-in')) el.classList.add('is-out'); }); }, { threshold: 0.35 }).observe(el);
  });

  /* a canvas that draws only while it can be seen. draw(ctx, w, h, t, dt) works in css pixels */
  function board(canvas, draw) {
    var ctx = canvas.getContext('2d'), w = 0, h = 0, raf = 0, on = false, t = 0, last = 0;
    function fit() {
      var cw = canvas.clientWidth, ch = canvas.clientHeight;
      if (!cw || !ch) return false;
      var k = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(cw * k) || canvas.height !== Math.round(ch * k)) { canvas.width = Math.round(cw * k); canvas.height = Math.round(ch * k); }
      ctx.setTransform(k, 0, 0, k, 0, 0); w = cw; h = ch; return true;
    }
    function frame(now) {
      raf = 0;
      if (!on || document.hidden) { last = 0; return; }
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; t += dt;
      if (fit()) { ctx.clearRect(0, 0, w, h); draw(ctx, w, h, t, dt); }
      if (!reduce) raf = requestAnimationFrame(frame);
    }
    function go() { if (!raf) raf = requestAnimationFrame(frame); }
    seen(canvas, function (v) { on = v; if (v) go(); else last = 0; }, 0.05);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && on) go(); });
    if ('ResizeObserver' in window) new ResizeObserver(function () { if (on) go(); }).observe(canvas);
    return { go: go };
  }

  /* ---- the before and after journey: 1 bundle of threads through 5 moments, a different shape for each service.
     f(o, x, q, r, t): x 0..1 along the way, q -.5..+.5 the place of the thread in the bundle, r its own random number.
     It fills o.y (0..1 of the height) and o.a (how strong). a = without it, b = with it. end = where the good journey arrives ---- */
  function sm(a, b, x) { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  var FLOW = {
    /* brand: a flat sheet where every thread looks the same, and most of them fade; then they gather into 1 braid that climbs */
    brand: { end: .3, a: function (o, x, q, r, t) {
      o.y = .5 + q * .74 + .018 * Math.sin(x * 9 + r * 20 + t * .7); o.a = (r < .16 ? .75 : 1 - sm(.1 + r * .5, .34 + r * .62, x));
    }, b: function (o, x, q, r, t) {
      var g = sm(.02, .52, x), c = .62 - .32 * sm(.1, 1, x), tw = Math.sin(x * 10.5 - t * .8 + q * 5.2);
      o.y = c + q * .7 * (1 - g) + g * (tw * .062 + q * .03) * (1 - .8 * sm(.86, 1, x)); o.a = .42 + .58 * g;
    } },
    /* system: every job takes its own knot; then 5 clean lanes, through 1 gate, to 1 end */
    system: { end: .5, a: function (o, x, q, r, t) {
      var w1 = 6 + r * 11; o.y = .5 + (.36 * Math.sin(x * w1 + r * 40 + t * (.2 + r * .3)) * (.45 + .55 * Math.sin(x * 4.2 + r * 17 - t * .13))) * sm(-.05, .16, x) + q * .1; o.a = .82 - .5 * sm(.55, 1, x);
    }, b: function (o, x, q, r, t) {
      var l = Math.round((q + .5) * 4) - 2, f = (q + .5) * 4 - (l + 2), k = sm(0, .2, x) * (1 - sm(.44, .5, x)) + sm(.5, .56, x) * (1 - sm(.84, 1, x)), e = .8 * (1 - sm(0, .2, x));
      o.y = .5 + l * .165 * k + f * .05 * (1 - .7 * sm(.84, 1, x)) + q * e * .5 + .004 * Math.sin(x * 20 - t * 2 + l); o.a = .9;
    } },
    /* web: visitors fall through the floor, moment by moment; then a wide mouth that brings all of them to 1 place */
    web: { end: .5, a: function (o, x, q, r, t) {
      var at = .06 + r * .84, f = x > at ? x - at : 0; o.y = .3 + q * .3 + .012 * Math.sin(x * 8 + r * 9 + t) + f * f * (9 + r * 8); o.a = o.y > .72 ? Math.max(0, 1 - (o.y - .72) * 3.4) : .9;
    }, b: function (o, x, q, r, t) {
      var g = 1 - sm(0, .82, x); o.y = .5 + q * (.05 + .9 * g * g) + .016 * g * Math.sin(x * 7 - t * 1.2 + q * 9); o.a = .5 + .5 * x;
    } },
    /* content: a line that is quiet, with 2 lonely jumps; then a beat that never stops */
    content: { end: .5, a: function (o, x, q, r, t) {
      var j1 = Math.exp(-Math.pow((x - .27) / .018, 2)), j2 = Math.exp(-Math.pow((x - .71) / .014, 2)) * .6; o.y = .52 + q * (.03 + .8 * j1 + .8 * j2) + .003 * Math.sin(x * 30 + r * 9 + t); o.a = .85 - .55 * x;
    }, b: function (o, x, q, r, t) {
      var b = Math.pow(Math.abs(Math.sin(x * 13.4 - t * .7)), 1.5), env = sm(-.06, .1, x) * (1 - sm(.88, 1, x)); o.y = .5 + q * (.04 + env * (.14 + .72 * b)) + .02 * env * Math.sin(x * 6 + t * .6); o.a = .95 - Math.abs(q) * .7;
    } },
    /* marketing: the budget sprays everywhere; then it is aimed, tested and climbs */
    marketing: { end: .2, a: function (o, x, q, r, t) {
      var u = r - .5; o.y = .5 + q * .12 + u * 1.9 * Math.pow(x, 1.25) + .02 * Math.sin(x * 9 + r * 30 + t); o.a = .95 * (1 - sm(.12 + r * .3, .5 + r * .55, x));
    }, b: function (o, x, q, r, t) {
      var g = sm(0, .4, x); o.y = .84 - .64 * Math.pow(sm(-.12, 1, x), 1.7) + q * (.34 * (1 - g) + .11 * g * (1 - sm(.7, 1, x))) + .012 * Math.sin(x * 9 - t * 1.5 + q * 5); o.a = .55 + .45 * g;
    } }
  };
  var NODE = [.09, .27, .45, .63, .79], ENDX = .94;   /* the 5 moments sit over the 5 columns of words */

  function scene(stage) {
    var NOW = NODE.slice(), wide = 0, ics = kids(stage.parentNode, '.sv22-js5 .sv22-ic');
    var def = FLOW[stage.getAttribute('data-scene')], canvas = stage.querySelector('canvas');
    if (!def || !canvas || !canvas.getContext) return null;
    var col = hex(getComputedStyle(stage).getPropertyValue('--svc') || '#2536F5'), pale = col.map(function (v) { return Math.round(v * .42 + 255 * .58); });
    var N = 46, M = 84, st = 0, goal = 0, oA = {}, oB = {}, mx = 0, my = 0, tx = 0, ty = 0, mz = 0, mo = 0, Y = new Float32Array(M + 1), L = new Float32Array(M + 1), mark = null;
    stage.addEventListener('pointermove', function (e) { var r = stage.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; if (!mo) { mx = tx; my = ty; } mo = 1; });
    stage.addEventListener('pointerleave', function () { mo = 0; });
    function rgb(k) { return 'rgb(' + (mix(pale[0], col[0], k) | 0) + ',' + (mix(pale[1], col[1], k) | 0) + ',' + (mix(pale[2], col[2], k) | 0) + ')'; }
    function at(x, q, r, t, lag) {
      var k = ease((st - x * .34 - lag * .12) / .54);   /* the change runs along the threads, from the first moment to the last */
      def.a(oA, x, q, r, t); def.b(oB, x, q, r, t);
      oA.k = k; oA.y = mix(oA.y, oB.y, k); oA.a = mix(oA.a * .8, oB.a, k); return oA;
    }
    var b = board(canvas, function (g, w, h, t, dt) {
      var d = goal - st, i, j, x, o, e; st += reduce ? d : Math.max(-dt * 1.6, Math.min(dt * 1.6, d)); mx += (tx - mx) * .06; my += (ty - my) * .06; mz += (mo - mz) * .05;
      if (w !== wide) {   /* each moment stands right above its own icon; on a phone the words are a list, so the moments spread evenly */
        wide = w; NOW = NODE.slice(); var sr = stage.getBoundingClientRect(), xs = ics.map(function (e) { var r = e.getBoundingClientRect(); return (r.left + r.width / 2 - sr.left) / sr.width; });
        if (xs.length === 5 && xs[4] - xs[0] > .3) NOW = xs;
      }
      g.lineCap = g.lineJoin = 'round';
      for (i = 0; i < N; i++) {
        var q = i / (N - 1) - .5, r = rnd(i, 1), lag = rnd(i, 9), seg = 7;
        for (j = 0; j <= M; j++) {
          x = j / M; o = at(x, q, r, t, lag);
          if (mz > .01) { e = mz * Math.exp(-Math.pow((x * ENDX - mx) / .07, 2)); o.y += (o.y - my) * e * .22; }   /* the threads open round the pointer */
          Y[j] = o.y * h; L[j] = o.a;
        }
        for (j = 0; j < M; j += seg) {
          var al = L[j + (seg >> 1)] * (.34 + .5 * rnd(i, 5)); if (al < .015) continue;
          g.globalAlpha = al; g.lineWidth = .8 + 1.1 * rnd(i, 6);
          g.strokeStyle = rgb(ease((st - (j / M) * .34 - lag * .12) / .54)); g.beginPath(); g.moveTo(j / M * ENDX * w, Y[j]);
          for (e = 1; e <= seg && j + e <= M; e++) g.lineTo((j + e) / M * ENDX * w, Y[j + e]);
          g.stroke();
        }
      }
      /* the lights: people, jobs, visitors, posts, ringgit */
      for (i = 0; i < 64; i++) {
        var s = (i * 17) % N, q2 = s / (N - 1) - .5; x = (rnd(i, 2) + t * (.055 + .05 * rnd(i, 3)) * (.55 + .6 * st)) % 1; o = at(x, q2, rnd(s, 1), t, rnd(s, 9));
        e = o.a * Math.min(1, x * 12) * Math.min(1, (1 - x) * 16); if (e < .03) continue;
        g.globalAlpha = Math.min(1, e * 1.15); g.fillStyle = rgb(.35 + .65 * o.k); g.beginPath(); g.arc(x * ENDX * w, o.y * h, 2 + 2.6 * rnd(i, 4) + o.k * .8, 0, TAU); g.fill();
      }
      /* the left edge melts into the page */
      g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; e = g.createLinearGradient(0, 0, w * .09, 0); e.addColorStop(0, '#000'); e.addColorStop(1, 'transparent'); g.fillStyle = e; g.fillRect(0, 0, w * .09, h); g.globalCompositeOperation = 'source-over';
      /* the 5 moments, on the way itself */
      var R = Math.max(7, w * .0078);
      for (i = 0; i < 5; i++) {
        x = NOW[i] / ENDX; o = at(x, 0, .02, t, 0); var yy = Math.min(.9, o.y) * h, px = NOW[i] * w;
        g.globalAlpha = .16 * o.k; g.fillStyle = rgb(1); g.beginPath(); g.arc(px, yy, R * (2.1 + .25 * Math.sin(t * 2 - i)), 0, TAU); g.fill();
        g.globalAlpha = 1; g.fillStyle = '#fff'; g.beginPath(); g.arc(px, yy, R, 0, TAU); g.fill(); g.lineWidth = R * .42; g.strokeStyle = rgb(.3 + .7 * o.k); g.stroke();
      }
      /* the end: empty without it, the service's own mark with it */
      var k = ease((st - .5) / .46), E = Math.max(20, w * .034), ex = ENDX * w, ey = def.end * h;
      if (k > .01) {
        for (i = 2; i > 0; i--) { g.globalAlpha = (i === 1 ? .16 : .08) * k; g.fillStyle = rgb(1); g.beginPath(); g.arc(ex, ey, E * k * (1 + i * .27 + .05 * Math.sin(t * 2 - i)), 0, TAU); g.fill(); }
        g.globalAlpha = 1; g.beginPath(); g.arc(ex, ey, E * k, 0, TAU); g.fillStyle = rgb(1); g.fill();
        if (!mark) mark = kids(stage.closest('.sv22-s'), '.sv22-hero-text .sv22-mark svg > *').map(function (p) {
          var n = function (k) { return +p.getAttribute(k) || 0; }, m = new Path2D();
          if (p.getAttribute('stroke') === 'none') return null;
          if (p.tagName === 'path') return new Path2D(p.getAttribute('d'));
          if (p.tagName === 'circle') { m.arc(n('cx'), n('cy'), n('r'), 0, TAU); return m; }
          if (p.tagName === 'rect') { (m.roundRect || m.rect).call(m, n('x'), n('y'), n('width'), n('height'), n('rx')); return m; }
          return null;
        }).filter(Boolean);
        g.save(); g.translate(ex - E * k * .56, ey - E * k * .56); g.scale(E * k * 1.12 / 24, E * k * 1.12 / 24); g.strokeStyle = '#fff'; g.lineWidth = 1.5; mark.forEach(function (m) { g.stroke(m); }); g.restore();
      }
      g.globalAlpha = 1;
    });
    return { to: function (v) { goal = v; if (reduce) b.go(); } };
  }

  /* ---- the letters: about 900 dots that keep reshaping, turning slowly in depth ---- */
  function letters(box) {
    var canvas = box.querySelector('canvas'), set = (box.getAttribute('data-letters') || '*#').split(''), N = 900, pts = null, from = 0, to = 0, k = 1, mx = 0, my = 0, tx = 0, ty = 0;
    if (!canvas || !canvas.getContext) return null;
    var col = hex(getComputedStyle(box).getPropertyValue('--svc') || '#2536F5');
    box.addEventListener('pointermove', function (e) { var r = box.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5; });
    box.addEventListener('pointerleave', function () { tx = ty = 0; });
    function sample(ch) {
      var S = 260, c = document.createElement('canvas'), g, d, out = [], x, y, step = 3;
      c.width = c.height = S; g = c.getContext('2d', { willReadFrequently: true });
      if (ch === '*') { for (x = 0; x < N; x++) { d = rnd(x, 1) * TAU; y = Math.sqrt(rnd(x, 2)) * .34; out.push([Math.cos(d) * y, Math.sin(d) * y, (rnd(x, 3) - .5) * .5]); } return out; }
      if (ch === '#') {   /* the service's own icon: a full line and a thin fill */
        g.scale(S / 24, S / 24); g.lineWidth = 1.35; g.lineCap = g.lineJoin = 'round';
        kids(box.closest('.sv22-s'), '.sv22-hero-text .sv22-mark svg > *').forEach(function (e) {
          if (e.tagName === 'path' && window.Path2D) { g.stroke(new Path2D(e.getAttribute('d'))); return; }
          if (e.tagName === 'circle') { g.beginPath(); g.arc(+e.getAttribute('cx'), +e.getAttribute('cy'), +e.getAttribute('r'), 0, TAU); g.stroke(); return; }
          if (e.tagName === 'rect') { g.beginPath(); (g.roundRect || g.rect).call(g, +e.getAttribute('x'), +e.getAttribute('y'), +e.getAttribute('width'), +e.getAttribute('height'), +e.getAttribute('rx') || 0); g.stroke(); }
        });
      } else {
      g.font = 'italic 500 236px Fraunces, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(ch, S / 2, S * .84);
      }
      d = g.getImageData(0, 0, S, S).data;
      for (y = 0; y < S; y += step) for (x = (y / step) % 2 ? 1 : 0; x < S; x += step) if (d[(y * S + x) * 4 + 3] > 120) out.push([x / S - .5, y / S - .5]);
      if (!out.length) return null;
      var x0 = 1, x1 = -1, y0 = 1, y1 = -1;
      out.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
      var res = [], i, j, q;
      for (i = 0; i < N; i++) { j = Math.floor(i * out.length / N) % out.length; q = out[j]; res.push([q[0] - (x0 + x1) / 2 + (rnd(i, 1) - .5) * .006, q[1] - (y0 + y1) / 2 + (rnd(i, 2) - .5) * .006, (rnd(i, 3) - .5) * .13]); }
      return res;
    }
    function build() { var p = set.map(sample); if (p.every(Boolean)) pts = p; }
    if (document.fonts && document.fonts.load) document.fonts.load('italic 500 40px Fraunces', 'ABCDEZ').then(build, build); else build();
    var b = board(canvas, function (g, w, h, t, dt) {
      if (!pts) return;
      k = Math.min(1, k + dt / 1.5); mx += (tx - mx) * .07; my += (ty - my) * .07;
      var u = Math.min(w * 1.16, h * 1.3), ry = Math.sin(t * .42) * .34 + mx * .9, rx = Math.sin(t * .31) * .1 + my * .5, cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), P = pts[from], Q = pts[to], i;
      for (i = 0; i < N; i++) {
        var dl = rnd(i, 8) * .4, e = ease((k - dl) / .6), sw = Math.sin(e * Math.PI), a = rnd(i, 4) * TAU + e * 2.2;
        var x = mix(P[i][0], Q[i][0], e) + Math.cos(a) * sw * .16, y = mix(P[i][1], Q[i][1], e) + Math.sin(a) * sw * .13, z = mix(P[i][2], Q[i][2], e) + Math.sin(a * 1.3) * sw * .3;
        var X = x * cy + z * sy, Z = z * cy - x * sy, Y = y * cx - Z * sx; Z = Z * cx + y * sx;
        var f = 1.5 / (1.5 - Z), r = u * .0062 * f * (.72 + .5 * rnd(i, 6)) * (1 + .2 * Math.sin(t * 1.7 + i));
        g.globalAlpha = Math.max(.22, Math.min(1, .72 + Z * 1.9));
        g.fillStyle = 'rgb(' + col[0] + ',' + col[1] + ',' + col[2] + ')';
        g.beginPath(); g.arc(w / 2 + X * u * f, h / 2 + Y * u * f, r, 0, TAU); g.fill();
      }
      g.globalAlpha = 1;
    });
    return { to: function (n) { if (n === to) return; from = to; to = n; k = reduce ? 1 : 0; b.go(); } };
  }

  /* ---- 1 of several: the buttons and their panels ---- */
  function pick(btns, panels, cb) {
    function set(n, focus) {
      btns.forEach(function (b, i) { b.classList.toggle('on', i === n); b.setAttribute('aria-selected', i === n ? 'true' : 'false'); b.tabIndex = i === n ? 0 : -1; });
      panels.forEach(function (p, i) { p.classList.toggle('on', i === n); });
      if (focus) btns[n].focus();
      if (cb) cb(n);
    }
    btns.forEach(function (b, i) {
      b.tabIndex = i ? -1 : 0;
      b.addEventListener('click', function () { set(i); });
      b.addEventListener('keydown', function (e) {
        var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); set((i + d + btns.length) % btns.length, true); }
      });
    });
    return set;
  }
  function kids(el, sel) { return [].slice.call(el.querySelectorAll(sel)); }

  function start() {
    [].forEach.call(document.querySelectorAll('.sv22-s'), function (page) {
      page.classList.add('sv22-js');
      /* the maps: build once when in sight, and run their lights only while in sight */
      kids(page, '.sv22-map, .sv22-tie, .sv22-tube').forEach(function (m) { seen(m, function (v) { if (v) m.classList.add('go'); m.classList.toggle('is-out', !v); }, .12); });

      /* the handle: it plays by itself, there and back, until somebody takes it */
      kids(page, '[data-turn]').forEach(function (k) {
        var stage = k.querySelector('.sv22-stage'), sw = k.querySelector('.sv22-sw'), inp = sw.querySelector('input'), ends = kids(sw, 'button'), li = kids(k, '.sv22-js5 li');
        var touched = false, v = 0, raf = 0, timer = 0, made = null, live = false;
        function put(n, own) {
          v = n; k.style.setProperty('--t', n.toFixed(3)); if (!own) inp.value = Math.round(n * 100);
          li.forEach(function (e, i) { e.classList.toggle('on', n >= .2 + i * .15); });
          ends[0].classList.toggle('on', n < .5); ends[1].classList.toggle('on', n >= .5);
          if (made) made.to(n);
        }
        function glide(to, ms, then) {
          cancelAnimationFrame(raf); var a = v, t0 = 0; if (reduce) { put(to); return; }
          (function f(now) { if (!t0 && now) t0 = now; var q = now ? Math.min(1, (now - t0) / ms) : 0; put(mix(a, to, q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2)); if (q < 1) raf = requestAnimationFrame(f); else if (then) then(); })();
        }
        function next(wait) { clearTimeout(timer); if (touched || reduce || !live) return; timer = setTimeout(function () { var to = v > .5 ? 0 : 1; glide(to, to ? 3000 : 1800, function () { next(to ? 7000 : 2600); }); }, wait); }
        function mine() { touched = true; clearTimeout(timer); cancelAnimationFrame(raf); sw.classList.remove('is-free'); }
        inp.addEventListener('pointerdown', mine);
        inp.addEventListener('input', function () { mine(); put(inp.value / 100, true); });
        ends.forEach(function (e, i) { e.addEventListener('click', function () { mine(); glide(i, 1500); }); });
        sw.classList.add('is-free'); put(reduce ? 1 : 0);
        seen(stage, function (on) { live = on; if (on) { if (!made) { made = scene(stage); if (made) made.to(v); } next(v > .5 ? 5000 : 1900); } else { clearTimeout(timer); if (!touched) { cancelAnimationFrame(raf); if (!reduce) put(v > .5 ? 1 : 0); } } }, .3);
      });

      kids(page, '[data-road]').forEach(function (k) {
        var box = k.querySelector('.sv22-letter'), HOLD = 6200, touched = false, cur = 0, timer = 0, made = null, btns = kids(k, '.sv22-road-b');
        k.style.setProperty('--hold', HOLD + 'ms');
        var set = pick(btns, kids(k, '.sv22-road-p'), function (n) { cur = n; if (made) made.to(n); });
        k.querySelector('.sv22-road-nav').addEventListener('click', function () { touched = true; clearTimeout(timer); k.classList.remove('auto'); });
        function next() { clearTimeout(timer); if (!touched && !reduce) timer = setTimeout(function () { set((cur + 1) % btns.length); next(); }, HOLD); }
        seen(box, function (v) {
          k.classList.toggle('is-out', !v);
          if (v) { if (!made) { made = letters(box); if (made && cur) made.to(cur); } if (!touched && !reduce) { k.classList.remove('auto'); void k.offsetWidth; k.classList.add('auto'); } next(); } else clearTimeout(timer);
        }, .35);
      });

      kids(page, '[data-icon]').forEach(function (box) { var made = null; seen(box, function (v) { if (v) { if (!made) made = letters(box); if (made) made.to(1); } else if (made) made.to(0); }, .3); });

      kids(page, '.svc-gl').forEach(function (b) { seen(b, function (v) { if (v) b.classList.add('go'); }, .08); });
      kids(page, '.sv22-bt').forEach(function (b) { seen(b, function (v) { if (v) b.classList.add('go'); }, .4); });
    });
  }
  /* a 3D icon acts out what it stands for, 1 time, when its row is under the pointer or the keyboard */
  function turns() {
    if (reduce) return;
    kids(document, '.sv22-i3[data-turn3]').forEach(function (el) {
      var h = el.closest('a,button') || el, busy = false;
      function play() {
        if (busy) return; busy = true; var im = new Image();
        im.onload = function () { var s = document.createElement('span'); s.className = 'tn'; s.style.backgroundImage = 'url("' + im.src + '")'; s.addEventListener('animationend', function () { el.classList.remove('go'); s.remove(); busy = false; }); el.appendChild(s); el.classList.add('go'); setTimeout(function () { if (s.parentNode) { el.classList.remove('go'); s.remove(); busy = false; } }, 2200); };
        im.onerror = function () { busy = false; }; im.src = el.getAttribute('data-turn3');
      }
      h.addEventListener('pointerenter', play); h.addEventListener('focus', play);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', turns); else turns();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
