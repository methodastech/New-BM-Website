/* Contact page, 21 Dec 2026: the see-through star that turns behind the B, the ring of client work, the words that light as
   you read, the star behind Bazil, the sheet that becomes a map, and the pause switch for everything off screen.
   No library. The content is complete without this file. */
(function () {
  var pg = document.getElementById('pg-contact'); if (!pg) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, TAU = Math.PI * 2;
  function $(s, r) { return (r || pg).querySelector(s); }
  function all(s, r) { return Array.prototype.slice.call((r || pg).querySelectorAll(s)); }
  function seen(el, fn, o) { if (!el) return; if (!window.IntersectionObserver) return fn(true); new IntersectionObserver(function (e) { fn(e[e.length - 1].isIntersecting); }, o || {}).observe(el); }
  /* runs fn(seconds, step) every frame while el is on screen; once at rest for people who ask for less motion */
  function live(el, fn, rest) {
    var on = false, raf = 0, last = 0, t = 0;
    function loop(ms) { raf = 0; if (!on) return; var d = Math.min(.05, (ms - (last || ms)) / 1000); last = ms; t += d; fn(t, d); raf = requestAnimationFrame(loop); }
    seen(el, function (v) { on = v && !still; last = 0; if (v && still) fn(rest || 0, 0); else if (on && !raf) raf = requestAnimationFrame(loop); }, { rootMargin: '80px' });
  }
  /* each word in its own span; the spaces stay outside, so lines break as before */
  function words(el) {
    var n = 0, w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), t, list = [];
    while ((t = w.nextNode())) list.push(t);
    list.forEach(function (t) {
      var f = document.createDocumentFragment();
      t.nodeValue.split(/(\s+)/).forEach(function (b) {
        if (!b) return; if (/^\s+$/.test(b)) return f.appendChild(document.createTextNode(b));
        var s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--n', n++); s.textContent = b; f.appendChild(s);
      });
      t.parentNode.replaceChild(f, t);
    });
    return all('.w', el);
  }

  /* 1. the star of the logo: 1 flat plate with a little thickness, turning on its own axis as it does in the logo.
     look 'glass' is see-through blue, look 'white' is the logo's own white. Both are drawn on a plain canvas. */
  var P = [398,20,458,147,610,3,569,167,825,69,651,236,977,241,670,341,965,496,607,450,743,722,482,522,418,798,343,532,153,716,237,483,21,554,187,400,8,379,196,308,81,222,254,228,216,99,347,169];
  var pts = [], i; for (i = 0; i < P.length; i += 2) pts.push([(P[i] - 430) / 560, (P[i + 1] - 336) / 560]);
  var LIGHT = [-.42, -.64, .64];
  function plate(g, size, o) {
    var ca = Math.cos(o.spin), sa = Math.sin(o.spin), cy = Math.cos(o.yaw), sy = Math.sin(o.yaw), cp = Math.cos(o.pitch), sp = Math.sin(o.pitch), c = size / 2, sc = c * o.fit;
    function rot(x, y, z) { var x1 = x * ca - y * sa, y1 = x * sa + y * ca, x2 = x1 * cy + z * sy, z2 = -x1 * sy + z * cy; return [x2, y1 * cp - z2 * sp, y1 * sp + z2 * cp]; }
    function pr(x, y, z) { var r = rot(x, y, z), f = 3.6 / (3.6 - r[2]); return [c + r[0] * sc * f, c + r[1] * sc * f, r[2]]; }
    var h = o.depth / 2, F = pts.map(function (p) { return pr(p[0], p[1], h); }), B = pts.map(function (p) { return pr(p[0], p[1], -h); }), n = pts.length, glass = o.look === 'glass';
    function poly(q) { g.beginPath(); for (var j = 0; j < q.length; j++) g[j ? 'lineTo' : 'moveTo'](q[j][0], q[j][1]); g.closePath(); }
    function band(q, s) {                                   /* light lies across the plate and travels as it turns */
      var a = -.9 + .5 * Math.sin(o.t * .31), dx = Math.cos(a) * sc, dy = Math.sin(a) * sc, gr = g.createLinearGradient(c - dx, c - dy, c + dx, c + dy);
      s.forEach(function (v) { gr.addColorStop(v[0], v[1]); }); poly(q); g.fillStyle = gr; g.fill();
    }
    g.clearRect(0, 0, size, size); g.lineJoin = 'round';
    var up = rot(0, 0, 1)[2] >= 0, top = up ? F : B, low = up ? B : F, k, sides = [];
    for (k = 0; k < n; k++) {
      var m = (k + 1) % n, ex = pts[m][0] - pts[k][0], ey = pts[m][1] - pts[k][1], l = Math.sqrt(ex * ex + ey * ey), N = rot(ey / l, -ex / l, 0);
      sides.push({ q: [F[k], F[m], B[m], B[k]], z: F[k][2] + F[m][2] + B[k][2] + B[m][2], see: N[2] > 0, v: Math.max(0, N[0] * LIGHT[0] + N[1] * LIGHT[1] + N[2] * LIGHT[2]) });
    }
    sides.sort(function (a, b) { return a.z - b.z; });
    if (glass) {
      band(low, [[0, 'rgba(26,38,222,.30)'], [1, 'rgba(26,38,222,.16)']]);
      sides.forEach(function (s) { if (s.see) return; poly(s.q); g.fillStyle = 'rgba(' + Math.round(26 + 90 * s.v) + ',' + Math.round(38 + 100 * s.v) + ',' + Math.round(222 + 30 * s.v) + ',.34)'; g.fill(); });
      sides.forEach(function (s) { if (!s.see) return; poly(s.q); g.fillStyle = 'rgba(' + Math.round(16 + 120 * s.v) + ',' + Math.round(26 + 130 * s.v) + ',' + Math.round(206 + 49 * s.v) + ',.62)'; g.fill(); });
      var e = .5 + .5 * Math.sin(o.t * .37), a1 = Math.max(.02, e * .7), a2 = a1 + .12, a3 = a2 + .14;
      band(top, [[0, 'rgba(37,53,245,.34)'], [a1, 'rgba(37,53,245,.40)'], [a2, 'rgba(150,166,255,.46)'], [a3, 'rgba(37,53,245,.42)'], [1, 'rgba(20,30,205,.56)']]);
      poly(top); g.strokeStyle = 'rgba(255,255,255,.78)'; g.lineWidth = Math.max(1, size / 620); g.stroke();
    } else {
      sides.forEach(function (s) { if (!s.see) return; poly(s.q); var w = Math.round(176 + 60 * s.v); g.fillStyle = g.strokeStyle = 'rgb(' + w + ',' + w + ',' + Math.min(255, w + 14) + ')'; g.lineWidth = 1; g.fill(); g.stroke(); });
      poly(top); g.fillStyle = '#fff'; g.fill();
    }
  }
  function star(cv, host, o) {                              /* o.place(canvas) puts the canvas and returns its side in css px */
    if (!cv || !cv.getContext) return; var g = cv.getContext('2d'), size = 0, px = 0, py = 0, tx = 0, ty = 0;
    function fit() { var r = o.place(cv); if (!r) return false; var d = Math.min(2, window.devicePixelRatio || 1), s = Math.round(r * d); if (cv.width !== s) cv.width = cv.height = s; size = s; return true; }
    function draw(t) {
      if (!size && !fit()) return; px += (tx - px) * .05; py += (ty - py) * .05;
      plate(g, size, { t: t, look: o.look, fit: o.fit || .86, depth: o.depth, spin: .28 + t * TAU / o.turn, yaw: o.yaw + o.sway * Math.sin(t * .46) + px * .35, pitch: o.pitch + o.sway * .7 * Math.cos(t * .39) + py * .3 });
    }
    live(host, draw, 2);
    addEventListener('resize', function () { size = 0; if (still) draw(2); });
    pg.addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(function () { size = 0; if (still) draw(2); }).observe(host);
    draw(2);
  }
  (function () {
    var img = $('.c20-ink'), X = 548, Y = 452, R = 262, PAD = 1.16;      /* where the star stood in the drawing, 2242 x 941 */
    if (img) star($('.c20-star'), $('.c20-art'), { look: 'glass', depth: .085, turn: 38, yaw: -.34, pitch: -.36, sway: .2, place: function (cv) {
      var w = img.offsetWidth, h = img.offsetHeight; if (!w || !h) return 0;
      var s = Math.max(w / 2242, h / 941), op = getComputedStyle(img).objectPosition.split(' ').map(parseFloat);
      var ox = (w - 2242 * s) * (op[0] || 0) / 100, oy = (h - 941 * s) * (isNaN(op[1]) ? 50 : op[1]) / 100, r = R * s * PAD;
      cv.style.left = img.offsetLeft + ox + X * s - r + 'px'; cv.style.top = img.offsetTop + oy + Y * s - r + 'px'; cv.style.width = cv.style.height = 2 * r + 'px'; return 2 * r;
    } });
    star($('.c21-st'), $('.c21-q'), { look: 'white', depth: .05, turn: 46, yaw: -.3, pitch: -.3, sway: .14, place: function (cv) { return cv.offsetWidth; } });
  })();

  /* 2. the ring: client work on the inside of a slow drum. It can be pushed with a finger or the mouse. */
  (function () {
    var box = $('.c21-ring'), run = $('.c21-run'); if (!box || !run) return;
    var c = all('figure', run), n = c.length, step = 360 / n, a = 0, v = 0, hold = false, x0 = 0, a0 = 0, lx = 0, vis = [];
    c.forEach(function (f, i) { f.style.setProperty('--a', i * step + 'deg'); });
    function put() {
      run.style.transform = 'translateZ(var(--s)) rotateY(' + a.toFixed(3) + 'deg)';
      for (var i = 0; i < n; i++) { var d = ((i * step + a) % 360 + 540) % 360 - 180, s = Math.abs(d) < 98; if (s !== vis[i]) { vis[i] = s; c[i].style.visibility = s ? 'visible' : 'hidden'; } }
    }
    box.classList.add('live'); put();
    live(box, function (t, d) { if (!hold) { v += (-4.2 - v) * Math.min(1, d * 1.6); a += v * d; } put(); }, 0);
    function k() { return 62 / box.offsetWidth; }
    box.addEventListener('pointerdown', function (e) { if (e.button) return; hold = true; x0 = lx = e.clientX; a0 = a; v = 0; });
    addEventListener('pointermove', function (e) { if (!hold) return; v = v * .7 + (e.clientX - lx) * k() * -18; lx = e.clientX; a = a0 - (e.clientX - x0) * k(); if (still) put(); }, { passive: true });
    function end() { hold = false; } addEventListener('pointerup', end); addEventListener('pointercancel', end);
  })();

  /* 3. the words light as they reach the reading line */
  (function () {
    var ps = all('.c21-read'); if (!ps.length || still) return;
    var sets = ps.map(function (p) { p.classList.add('c20-live'); return { p: p, w: words(p), n: -1, f: +p.getAttribute('data-f') || 0 }; });
    function run() {
      if (!pg.classList.contains('on')) return; var H = innerHeight;
      sets.forEach(function (s) {
        var r = s.p.getBoundingClientRect(), k = (H * .9 - r.top) / (r.height + H * .14) - s.f, n = Math.max(0, Math.min(s.w.length, Math.ceil(k * s.w.length)));
        if (n !== s.n) { s.w.forEach(function (w, j) { w.classList.toggle('on', j < n); }); s.n = n; }
      });
    }
    addEventListener('scroll', run, { passive: true }); addEventListener('resize', run);
    new MutationObserver(run).observe(pg, { attributes: true, attributeFilter: ['class'] }); run();
  })();

  /* 4. a simple way to start: read, clarify, map, round and round; a step can be chosen */
  (function () {
    var s = $('.c20-start'); if (!s) return; var li = all('.c20-steps li', s), T = [6200, 6000, 7200], i = 0, t = 0, vis = false;
    if (still) { s.setAttribute('data-s', '1'); li.forEach(function (l, k) { l.addEventListener('click', function () { s.setAttribute('data-s', k + 1); }); }); return; }
    all('.c20-sl p', s).forEach(words); s.classList.add('live'); s.setAttribute('data-s', '0');
    function show(k) { i = k; s.setAttribute('data-s', k + 1); li.forEach(function (l, j) { l.querySelector('button').setAttribute('aria-pressed', j === k); }); clearTimeout(t); if (vis) t = setTimeout(function () { show((i + 1) % 3); }, T[k]); }
    li.forEach(function (l, k) { l.addEventListener('click', function () { show(k); }); });
    seen($('.c20-stage', s), function (v) { if (v === vis) return; vis = v; clearTimeout(t); if (v) show(s.getAttribute('data-s') === '0' ? 0 : i); }, { threshold: .25 });
  })();

  /* 5. the academy wall moves only while it is on screen */
  var ac = $('.c20-acad'); seen(ac, function (v) { ac.classList.toggle('play', v && !still); });
})();
