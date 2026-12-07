/* The Brand Identity kit in 3D (7 Dec 2026). Scene only: the page glue is in index.html.
   Same room, plinth and light as the Brand Strategy book. Each package adds its own pieces to the plinth.
   BMKit(THREE, {canvas:fn(w,h), aniso:n}) returns {scene, camera, envScene, state, resize, step, tier, name}. */
function BMKit(THREE, env) {
  var TEAL = '#0f766e', MINT = '#c9efe8', INK = '#0c2230', PAPER = '#fbfcfd', SUN = '#f5b84b', MUTE = '#5b6b78';
  var SERIF = '300 {s}px Fraunces, Georgia, serif', SANS = '600 {s}px Inter, Arial, sans-serif', BODY = '500 {s}px Inter, Arial, sans-serif';
  var scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 1, 80), P = .2, items = [], brand = 'Your brand';

  /* ---------- drawing ---------- */
  function cv(w, h, bg) { var c = env.canvas(w, h), x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, w, h); return { c: c, x: x, w: w, h: h }; }
  function tex(d, srgb) { var t = new THREE.CanvasTexture(d.c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = env.aniso || 8; return t; }
  function txt(d, s, f, size, x, y, col, al) { d.x.font = f.replace('{s}', size); d.x.fillStyle = col; d.x.textAlign = al || 'left'; d.x.textBaseline = 'alphabetic'; d.x.fillText(s, x, y); }
  function fit(d, s, f, size, max) { d.x.font = f.replace('{s}', size); var w = d.x.measureText(s).width; return w > max ? Math.floor(size * max / w) : size; }
  function box(d, x, y, w, h, col) { d.x.fillStyle = col; d.x.fillRect(x, y, w, h); }
  /* the sample mark: 2 leaves growing from 1 point. k = its width */
  function mark(d, cx, cy, k, a, b) {
    function leaf(x, y, s, dir, col) { d.x.beginPath(); d.x.moveTo(x, y); d.x.lineTo(x + dir * s * .5, y); d.x.arc(x + dir * s * .5, y - s * .5, s * .5, Math.PI / 2, dir > 0 ? 0 : Math.PI, dir > 0); d.x.lineTo(x + dir * s, y - s); d.x.lineTo(x + dir * s * .5, y - s); d.x.arc(x + dir * s * .5, y - s * .5, s * .5, -Math.PI / 2, dir > 0 ? Math.PI : 0, dir > 0); d.x.closePath(); d.x.fillStyle = col; d.x.fill(); }
    leaf(cx - k * .015, cy + k * .28, k * .56, -1, a); leaf(cx + k * .015, cy + k * .28, k * .42, 1, b);
  }
  function tick(d, x, y, s, col) { d.x.strokeStyle = col; d.x.lineWidth = s * .2; d.x.lineCap = d.x.lineJoin = 'round'; d.x.beginPath(); d.x.moveTo(x, y); d.x.lineTo(x + s * .36, y + s * .36); d.x.lineTo(x + s, y - s * .4); d.x.stroke(); }

  /* ---------- geometry ---------- */
  function mesh(g, m, p) { var o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; (p || scene).add(o); return o; }
  function slab(w, h, t, r, b) {
    var s = new THREE.Shape(); s.moveTo(b + r, b); s.lineTo(w - b - r, b); s.quadraticCurveTo(w - b, b, w - b, b + r); s.lineTo(w - b, h - b - r); s.quadraticCurveTo(w - b, h - b, w - b - r, h - b); s.lineTo(b + r, h - b); s.quadraticCurveTo(b, h - b, b, h - b - r); s.lineTo(b, b + r); s.quadraticCurveTo(b, b, b + r, b);
    var g = new THREE.ExtrudeGeometry(s, { depth: t - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 8 }); g.translate(-w / 2, 0, b); return g;
  }
  /* a standing piece. o: w, h, t(hick), r(adius), bg, px (texture pixels per unit), draw(d), lean, turn, from (first package that has it), at: [[x,z] for each package] */
  function piece(o) {
    var g = new THREE.Group(), tilt = new THREE.Group(), r = o.r || .012, t = o.t || .03, m = Math.max(.012, r * .32), px = o.px || 560; g.add(tilt);
    mesh(slab(o.w, o.h, t, r, Math.min(.008, t / 4)), new THREE.MeshStandardMaterial({ color: o.side || o.bg, roughness: .62, envMapIntensity: .9 }), tilt);
    var it = { g: g, o: o, s: o.from ? 0 : 1, x: o.at[0][0], z: o.at[0][1] };
    if (o.draw) {
      var d = cv(Math.round((o.w - 2 * m) * px), Math.round((o.h - 2 * m) * px), o.bg), T = tex(d, true), pl = new THREE.PlaneGeometry(o.w - 2 * m, o.h - 2 * m); pl.translate(0, o.h / 2, t + .0012);
      var f = mesh(pl, new THREE.MeshStandardMaterial({ map: T, roughness: .7, envMapIntensity: .9 }), tilt); f.castShadow = false;
      it.paint = function () { box(d, 0, 0, d.w, d.h, o.bg); o.draw(d); T.needsUpdate = true; }; it.paint();
    }
    tilt.rotation.x = o.lean === undefined ? -.1 : o.lean; g.rotation.y = o.turn || 0; scene.add(g); items.push(it); return it;
  }

  /* ---------- room, as on the Brand Strategy page ---------- */
  var i, R = 3, cy = [[16, 0], [-5 + R, 0]]; for (i = 1; i <= 20; i++) cy.push([-5 + R - R * Math.sin(Math.PI / 2 * i / 20), R - R * Math.cos(Math.PI / 2 * i / 20)]); cy.push([-5, 24]);
  (function () { var v = [], ix = []; cy.forEach(function (p) { v.push(-40, p[1], p[0], 40, p[1], p[0]); }); for (var k = 0; k < cy.length - 1; k++) ix.push(2 * k, 2 * k + 1, 2 * k + 3, 2 * k, 2 * k + 3, 2 * k + 2); var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); var w = mesh(g, new THREE.MeshStandardMaterial({ color: '#d9dff1', roughness: 1, dithering: true, envMapIntensity: .95 })); w.castShadow = w.receiveShadow = false; })();
  var pl = mesh(slab(5.0, 2.5, P, .01, .012), new THREE.MeshStandardMaterial({ color: '#e3e7f5', roughness: .85 })); pl.rotation.x = -Math.PI / 2; pl.position.set(0, 0, 1.35);
  function soft(d, x, y, w, h, blur, col) { d.x.save(); d.x.shadowColor = col; d.x.shadowBlur = blur; d.x.shadowOffsetX = 4000; d.x.fillStyle = col; d.x.fillRect(x - 4000, y, w, h); d.x.restore(); }
  var gs = cv(512, 256, '#fff'); soft(gs, 96, 72, 330, 112, 70, '#8d98bd'); soft(gs, 104, 78, 312, 100, 22, '#8d98bd');
  var gsm = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), new THREE.MeshBasicMaterial({ map: tex(gs, true), blending: THREE.MultiplyBlending, transparent: true, depthWrite: false })); gsm.rotation.x = -Math.PI / 2; gsm.position.set(-.08, .004, .1); scene.add(gsm);

  /* ---------- Mark: the logo, the 1 page logo sheet, the colours and typeface ---------- */
  piece({ w: 1.86, h: 2.3, t: .07, bg: TEAL, turn: .16, lean: -.06, at: [[-1.2, -.5], [-1.38, -.55], [-1.38, -.55]], draw: function (d) {
    mark(d, d.w * .5, d.h * .4, d.w * .56, '#ffffff', '#8fe0d3');
    var s = fit(d, brand, SANS, 150, d.w * .8); txt(d, brand, SANS, s, d.w / 2, d.h * .78, '#ffffff', 'center');
  } });
  function head(d, a, b) { txt(d, a, SERIF, 100, 56, 138, INK); txt(d, b, SERIF, 100, 56, 236, TEAL); }
  piece({ w: 1.16, h: 1.62, bg: PAPER, turn: -.05, at: [[.52, -.3], [.2, -.36], [.2, -.36]], draw: function (d) {
    head(d, 'Logo', 'sheet'); var w = d.w - 112, c = d.w / 2; box(d, 56, 284, w, 300, '#eef6f5');
    d.x.strokeStyle = '#7fbdb5'; d.x.lineWidth = 3; d.x.strokeRect(c - 118, 324, 236, 220); box(d, c - 118, 303, 236, 3, '#7fbdb5'); box(d, c - 118, 294, 3, 20, '#7fbdb5'); box(d, c + 115, 294, 3, 20, '#7fbdb5');
    mark(d, c, 432, 190, TEAL, '#5cc2b3');
    txt(d, 'Spacing', SANS, 38, 56, 656, INK); txt(d, 'Room around the logo.', BODY, 31, 56, 702, MUTE);
    box(d, 56, 736, w, 3, '#d5dee3'); txt(d, 'Smallest size', SANS, 38, 56, 796, INK); mark(d, d.w - 92, 786, 54, TEAL, '#5cc2b3'); txt(d, 'Still clear when tiny.', BODY, 31, 56, 842, MUTE);
  } });
  piece({ w: .86, h: 1.12, bg: PAPER, turn: -.16, at: [[1.68, .12], [1.26, .1], [1.26, .1]], draw: function (d) {
    txt(d, 'Colours', SANS, 58, 44, 94, INK); var w = (d.w - 88 - 24) / 3;
    [TEAL, SUN, INK].forEach(function (c, i) { box(d, 44 + i * (w + 12), 130, w, 150, c); box(d, 44 + i * (w + 12), 296, w * .62, 10, '#cbd5dc'); });
    box(d, 44, 342, d.w - 88, 3, '#d5dee3'); txt(d, 'Typeface', SANS, 58, 44, 424, INK); txt(d, 'Aa Bb Cc', SERIF, 96, 42, 540, TEAL);
  } });

  /* ---------- System adds: the files, the icon, colours, type, the social kit ---------- */
  piece({ from: 1, w: 1.16, h: 1.62, bg: '#eef6f5', turn: -.1, lean: -.06, at: [[.66, -.74], [.66, -.74], [.66, -.74]], draw: function (d) {
    head(d, 'Your', 'files'); [['Logo and icon', 'PNG, SVG and PDF.'], ['Master files', 'Editable, and yours.']].forEach(function (r, i) { var y = 372 + i * 168; box(d, 56, y - 58, d.w - 112, 3, '#d5dee3'); txt(d, r[0], SANS, 42, 56, y, INK); txt(d, r[1], BODY, 33, 56, y + 54, MUTE); });
  } });
  piece({ from: 1, w: .84, h: 1.72, t: .07, r: .1, bg: '#ffffff', side: '#101b26', turn: -.2, lean: -.07, at: [[2.06, -.5], [2.06, -.5], [2.06, -.5]], draw: function (d) {
    d.x.fillStyle = '#101b26'; d.x.fillRect(0, 0, d.w, d.h); box(d, 16, 46, d.w - 32, d.h - 92, '#fff');
    d.x.save(); d.x.beginPath(); d.x.arc(78, 118, 38, 0, 7); d.x.fillStyle = TEAL; d.x.fill(); d.x.restore(); mark(d, 78, 118, 46, '#fff', '#8fe0d3');
    txt(d, brand, SANS, fit(d, brand, SANS, 38, d.w - 170), 132, 130, INK);
    box(d, 16, 182, d.w - 32, 330, TEAL); mark(d, d.w / 2, 340, 210, '#fff', '#8fe0d3');
    box(d, 16, 524, (d.w - 44) / 2, 210, SUN); box(d, 28 + (d.w - 44) / 2, 524, (d.w - 44) / 2, 210, MINT); mark(d, 16 + (d.w - 44) / 4, 630, 100, INK, INK); mark(d, 28 + (d.w - 44) * .75, 630, 100, TEAL, TEAL);
    box(d, 40, 768, d.w * .6, 16, '#cbd5dc'); box(d, 40, 802, d.w * .42, 16, '#e1e7ec');
  } });
  piece({ from: 1, w: .56, h: .56, t: .17, r: .12, bg: TEAL, turn: .3, lean: 0, at: [[-.42, .3], [-.42, .3], [.03, .42]], draw: function (d) { mark(d, d.w / 2, d.h / 2 + 4, d.w * .74, '#fff', '#8fe0d3'); } });
  piece({ from: 1, w: .66, h: .78, bg: INK, turn: .06, at: [[.42, .42], [.42, .42], [.68, .46]], draw: function (d) { txt(d, 'Aa', SERIF, 210, 30, 232, '#fff'); txt(d, 'Your type', SANS, 42, 34, d.h - 42, '#8fe0d3'); } });
  [TEAL, SUN, MINT, INK].forEach(function (c, k) { piece({ from: 1, w: .27, h: .7 - k * .07, t: .035, bg: c, turn: -.3, lean: -.08, at: [[1.78 + k * .19, .5 + k * .1], [1.78 + k * .19, .5 + k * .1], [1.78 + k * .19, .42 + k * .1]] }); });

  /* ---------- Kit adds: the business card, the brand guide, the post templates ---------- */
  [[0, '', TEAL, '#fff', '#8fe0d3'], ['8 pages', 'Brand guide', PAPER, INK, TEAL], ['3 designs', 'Post templates', SUN, INK, INK]].forEach(function (m, k) {
    var p = [-2.0 + k * .72, .86]; piece({ from: 2, w: .68, h: .42, bg: m[2], turn: .1 - k * .07, lean: -.16, at: [p, p, p], px: 900, draw: function (d) {
      if (m[0]) { txt(d, m[0], SANS, 54, 40, 92, m[4]); txt(d, m[1], SERIF, fit(d, m[1], SERIF, 86, d.w - 72), 36, d.h - 62, m[3]); return; }
      mark(d, 108, 128, 130, '#fff', '#8fe0d3'); txt(d, brand, SANS, fit(d, brand, SANS, 62, d.w - 236), 196, 138, '#fff'); box(d, 46, d.h - 112, 230, 12, '#8fe0d3'); box(d, 46, d.h - 78, 168, 12, '#5ea79f');
    } });
  });

  /* ---------- light ---------- */
  var es = new THREE.Scene(); es.background = new THREE.Color('#b9c3dd').multiplyScalar(.74);
  [[-6, 5, 4, 5, 6, 2.3, '#ffffff'], [7, 4, 3, 3, 7, 1.5, '#dfe6ff'], [0, 9, 0, 9, 9, 1.35, '#ffffff'], [0, -6, 0, 20, 20, .5, '#dfe4f4']].forEach(function (l) { var m = new THREE.Mesh(new THREE.PlaneGeometry(l[3], l[4]), new THREE.MeshBasicMaterial({ color: new THREE.Color(l[6]).multiplyScalar(l[5]), side: THREE.DoubleSide })); m.position.set(l[0], l[1], l[2]); m.lookAt(0, 0, 0); es.add(m); });
  var wn = cv(512, 512, '#000'); soft(wn, 60, 92, 128, 330, 34, '#fff'); soft(wn, 212, 92, 222, 330, 34, '#fff');
  var sun = new THREE.SpotLight('#fff4e6', 1.5, 0, .36, .25, 0); sun.position.set(7.4, 7.6, 10.5); sun.target.position.set(-.25, 1.35, 0); sun.map = tex(wn, true); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.near = 6; sun.shadow.camera.far = 30; sun.shadow.bias = -.0006; sun.shadow.normalBias = .012; sun.shadow.radius = 9; sun.shadow.blurSamples = 20; scene.add(sun, sun.target);
  var fill = new THREE.DirectionalLight('#eef2ff', .62); fill.position.set(-5, 6, 8); fill.castShadow = true; fill.shadow.mapSize.set(1024, 1024); ['left', 'bottom'].forEach(function (k) { fill.shadow.camera[k] = -4.5; }); ['right', 'top'].forEach(function (k) { fill.shadow.camera[k] = 4.5; }); fill.shadow.radius = 12; fill.shadow.blurSamples = 20; fill.shadow.bias = -.0008; fill.shadow.normalBias = .02; scene.add(fill);

  /* ---------- state and motion ---------- */
  var S = { tier: 0, px: 0, py: 0, tx: 0, ty: 0 };
  function go(v, t, dt, k) { var d = t - v; return Math.abs(d) < .0005 ? t : v + d * (1 - Math.exp(-dt * k)); }
  function place(it) { var e = it.s; it.g.visible = e > .01; it.g.scale.setScalar(Math.max(.01, .6 + .4 * e) * (e > .01 ? 1 : .01)); it.g.position.set(it.x, P + (1 - e) * (1 - e) * 1.1, it.z); }
  function step(dt) {
    var moved = false, n = 0;
    items.forEach(function (it) {
      var on = S.tier >= (it.o.from || 0) ? 1 : 0, at = it.o.at[S.tier], a = it.s, b = it.x, c = it.z;
      if (dt < 9 && on && it.s < 1 && it.o.from) { it.wait = it.wait === undefined ? n * .07 : it.wait - dt; n++; } else it.wait = undefined;
      if (!(it.wait > 0)) it.s = dt > 9 ? on : go(it.s, on, dt, on ? 6.5 : 11); else moved = true;
      it.x = dt > 9 ? at[0] : go(it.x, at[0], dt, 5); it.z = dt > 9 ? at[1] : go(it.z, at[1], dt, 5);
      if (a !== it.s || b !== it.x || c !== it.z) moved = true; place(it);
    });
    var p = S.px, q = S.py; S.px = go(S.px, S.tx, dt, 4); S.py = go(S.py, S.ty, dt, 4);
    cam.position.x = cam.userData.x + S.px * .6; cam.position.y = cam.userData.y - S.py * .3; cam.lookAt(.06, 1.2, 0);
    return moved || p !== S.px || q !== S.py;
  }
  function resize(w, h, wide) { /* the kit sits in the right half on desktop, and fills the frame on a phone */
    var aw = wide ? .5 * w : .94 * w, ah = h * (wide ? .8 : .94), f = Math.tan(cam.fov * Math.PI / 360), dist = Math.max(3.3 / 2 / f * h / ah, 5.15 / 2 / f * h / aw);
    cam.aspect = w / h; cam.userData.x = .1; cam.userData.y = 2.5; cam.position.set(.1, 2.5, dist); cam.setViewOffset(w, h, wide ? -w * .235 : 0, wide ? -h * .01 : 0, w, h); cam.updateProjectionMatrix();
  }
  items.forEach(place);
  return { scene: scene, camera: cam, envScene: es, state: S, items: items, step: step, resize: resize,
    tier: function (n, now) { S.tier = n; if (now) step(10); },
    name: function (s) { brand = s || 'Your brand'; items.forEach(function (it) { if (it.paint) it.paint(); }); } };
}
