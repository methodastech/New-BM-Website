/* The interactive Brand Strategy book (7 Dec 2026). Scene only: the page glue is in index.html.
   BMBook(THREE, {canvas:fn(w,h), aniso:n}) returns {scene, camera, resize, step, tap, drag, hover, state}. */
function BMBook(THREE, env) {
  var STAR = [[864,223],[591,219],[730,69],[514,152],[542,10],[413,131],[354,23],[307,153],[193,94],[219,209],[76,204],[169,286],[13,347],[160,375],[21,505],[207,448],[143,650],[307,493],[372,724],[432,483],[658,658],[546,419],[855,455],[603,313]];
  var SX = 0, SY = 0; STAR.forEach(function (p) { SX += p[0] / 24; SY += p[1] / 24; });
  var W = 2.12, H = 2.86, T = .19, BT = .042, G = .052;
  var BLUE = '#1c28e0', NAVY = '#10163c', PAPER = '#f7f5ef', INK = '#12152a';
  var SERIF = '300 {s}px Fraunces, Georgia, serif', ITAL = 'italic 300 {s}px Fraunces, Georgia, serif', SANS = '600 {s}px Inter, Arial, sans-serif';
  var scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 1, 80);

  /* ---------- drawing ---------- */
  function cv(w, h, bg) { var c = env.canvas(w, h), x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, w, h); return { c: c, x: x, w: w, h: h }; }
  function tex(d, srgb, rep) { var t = new THREE.CanvasTexture(d.c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = env.aniso || 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); } return t; }
  function txt(d, s, f, size, x, y, col, al) { d.x.font = f.replace('{s}', size); d.x.fillStyle = col; d.x.textAlign = al || 'left'; d.x.textBaseline = 'alphabetic'; d.x.fillText(s, x, y); }
  function star(d, cx, cy, k, col) { d.x.beginPath(); STAR.forEach(function (p, i) { d.x[i ? 'lineTo' : 'moveTo'](cx + (p[0] - SX) / 425 * k, cy + (p[1] - SY) / 425 * k); }); d.x.closePath(); d.x.fillStyle = col; d.x.fill(); }
  function weave(d, p) { var x, y, v; for (y = 0; y < d.h; y += p) for (x = 0; x < d.w; x += p) { v = ((x + y) / p) % 2 ? 150 : 104; v += Math.random() * 34 - 17; d.x.fillStyle = 'rgb(' + (v | 0) + ',' + (v | 0) + ',' + (v | 0) + ')'; d.x.fillRect(x, y, p - 1, p - 1); } }

  /* ---------- materials ---------- */
  var wv = cv(512, 512, '#505050'); weave(wv, 12); var WV = tex(wv, false, 2.2);
  function cloth(col) { return new THREE.MeshStandardMaterial({ color: col, roughness: .82, metalness: 0, bumpMap: WV, bumpScale: 3.2, envMapIntensity: .8 }); }
  var blue = cloth(BLUE), navy = cloth(NAVY);
  var eg = cv(64, 256, '#e9e6dc'), i; for (i = 0; i < 256; i += 2) { eg.x.fillStyle = i % 4 ? '#d9d5c8' : '#f6f3ea'; eg.x.fillRect(0, i, 64, 1); }
  var EG = tex(eg, true); EG.wrapS = EG.wrapT = THREE.RepeatWrapping;
  var edge = new THREE.MeshStandardMaterial({ map: EG, roughness: .7 });
  function paper(d) { return new THREE.MeshStandardMaterial({ map: tex(d, true), roughness: .78, envMapIntensity: .9 }); }

  /* cover: cloth, the star pressed in pale foil and bleeding off the corner, a small title */
  var K = 720, cw = Math.round(W * K), ch = Math.round(H * K), cc = cv(cw, ch, BLUE), cb = cv(cw, ch, '#505050'), cr = cv(cw, ch, '#d4d4d4');
  weave(cb, 8);
  star(cc, 1.53 * K, (H - .9) * K, 1.36 * K, '#f3f4fa'); star(cb, 1.53 * K, (H - .9) * K, 1.36 * K, '#202020'); star(cr, 1.53 * K, (H - .9) * K, 1.36 * K, '#585858');
  txt(cc, 'Brand', SERIF, .25 * K, .2 * K, .42 * K, '#f6f7fc'); txt(cc, 'Strategy', SERIF, .25 * K, .2 * K, .68 * K, '#f6f7fc');
  var coverM = new THREE.MeshStandardMaterial({ map: tex(cc, true), bumpMap: tex(cb), bumpScale: 3.2, roughnessMap: tex(cr), roughness: 1, envMapIntensity: .85 });

  function leftPage() { var d = cv(1060, 1400, BLUE); star(d, 560, 820, 760, '#f3f1ea'); return d; }
  var CH = [
    ['02', 'Position', [['Who it is for', 'The customer you are', 'here to serve first.'], ['What you do', 'The one thing you want', 'to be known for.'], ['Why you', 'The reason to choose you', 'over anyone else.']], '21'],
    ['03', 'Voice', [['How you sound', 'Clear, warm and sure,', 'in every sentence.'], ['Words you use', 'The phrases that are', 'always yours.'], ['Words you avoid', 'Anything a competitor', 'could say too.']], '33'],
    ['05', 'Story', [['Where you began', 'The problem you could', 'not leave alone.'], ['What you believe', 'The idea behind every', 'decision you make.'], ['Where you lead', 'The change your customer', 'feels at the end.']], '47']];
  function page(c) {
    var d = cv(1060, 1400, PAPER); txt(d, c[0], SANS, 32, 110, 130, BLUE); txt(d, 'Brand Strategy', SANS, 26, 960, 130, INK, 'right');
    txt(d, 'Brand', SERIF, 186, 102, 380, INK); txt(d, c[1], ITAL, 186, 102, 556, BLUE);
    c[2].forEach(function (r, i) { var y = 770 + i * 178; txt(d, r[0], SANS, 30, 110, y, INK); txt(d, r[1], SERIF, 50, 430, y + 4, INK); txt(d, r[2], SERIF, 50, 430, y + 64, INK); });
    txt(d, c[3], SANS, 26, 960, 1310, INK, 'right'); return d;
  }

  /* ---------- geometry ---------- */
  function mesh(g, m, p, cast) { var o = new THREE.Mesh(g, m); o.castShadow = cast !== false; o.receiveShadow = true; (p || scene).add(o); return o; }
  function prism(pts, y0, y1, closed, vs) { /* pts: [x,z] outline, extruded up y */
    var v = [], u = [], ix = [], n = pts.length, m = closed ? n : n - 1, L = 0, i, a, b, k;
    for (i = 0; i < m; i++) { a = pts[i]; b = pts[(i + 1) % n]; var l = Math.hypot(b[0] - a[0], b[1] - a[1]); k = v.length / 3; v.push(a[0], y0, a[1], b[0], y0, b[1], b[0], y1, b[1], a[0], y1, a[1]); if (vs) u.push(0, a[1] * vs, 0, b[1] * vs, 1, b[1] * vs, 1, a[1] * vs); else u.push(L, y0, L + l, y0, L + l, y1, L, y1); L += l; ix.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    if (closed) { var sh = THREE.ShapeUtils.triangulateShape(pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), []); [y0, y1].forEach(function (y) { k = v.length / 3; pts.forEach(function (p) { v.push(p[0], y, p[1]); u.push(p[0], p[1] * (vs || 1)); }); sh.forEach(function (t) { ix.push(k + t[0], k + t[1], k + t[2]); }); }); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
  }
  function slab(w, h, t, r, bv) { /* board with softened edges, from x 0..w, y 0..h, z 0..t */
    var s = new THREE.Shape(), b = bv; s.moveTo(b + r, b); s.lineTo(w - b - r, b); s.quadraticCurveTo(w - b, b, w - b, b + r); s.lineTo(w - b, h - b - r); s.quadraticCurveTo(w - b, h - b, w - b - r, h - b); s.lineTo(b + r, h - b); s.quadraticCurveTo(b, h - b, b, h - b - r); s.lineTo(b, b + r); s.quadraticCurveTo(b, b, b + r, b);
    var g = new THREE.ExtrudeGeometry(s, { depth: t - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 5 }); g.translate(0, 0, b); return g;
  }
  function plane(w, h) { var g = new THREE.PlaneGeometry(w, h); g.translate(w / 2, h / 2, 0); return g; }
  function both(m) { m.side = THREE.DoubleSide; return m; }

  /* ---------- room ---------- */
  var wallM = new THREE.MeshStandardMaterial({ color: '#d9dff1', roughness: 1, dithering: true, envMapIntensity: .95 });
  var R = 3, cy = [[16, 0], [-5 + R, 0]]; for (i = 1; i <= 20; i++) cy.push([-5 + R - R * Math.sin(Math.PI / 2 * i / 20), R - R * Math.cos(Math.PI / 2 * i / 20)]); cy.push([-5, 24]);
  (function () { var v = [], ix = []; cy.forEach(function (p) { v.push(-40, p[1], p[0], 40, p[1], p[0]); }); for (var k = 0; k < cy.length - 1; k++) ix.push(2 * k, 2 * k + 1, 2 * k + 3, 2 * k, 2 * k + 3, 2 * k + 2); var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); mesh(g, wallM, scene, false).receiveShadow = false; })(); /* no cast shadow on the curved wall: it bends and lands behind the headline */
  var P = .2, pl = mesh(slab(5.0, 2.5, P, .01, .012), new THREE.MeshStandardMaterial({ color: '#e3e7f5', roughness: .85 }), scene); pl.rotation.x = -Math.PI / 2; pl.position.set(-2.5, 0, 1.35);

  /* a soft shadow under the plinth instead */
  function soft(d, x, y, w, h, blur, col) { d.x.save(); d.x.shadowColor = col; d.x.shadowBlur = blur; d.x.shadowOffsetX = 4000; d.x.fillStyle = col; d.x.fillRect(x - 4000, y, w, h); d.x.restore(); }
  var gs = cv(512, 256, '#fff'); soft(gs, 96, 72, 330, 112, 70, '#8d98bd'); soft(gs, 104, 78, 312, 100, 22, '#8d98bd');
  var gsm = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), new THREE.MeshBasicMaterial({ map: tex(gs, true), blending: THREE.MultiplyBlending, transparent: true, depthWrite: false })); gsm.rotation.x = -Math.PI / 2; gsm.position.set(-.08, .004, .1); scene.add(gsm);

  /* ---------- the book: root turns on its own centre ---------- */
  var book = new THREE.Group(), inner = new THREE.Group(); scene.add(book); book.add(inner); inner.position.set(-W / 2, 0, 0);
  var back = mesh(slab(W - .17, H, BT, .012, .008), blue, inner); back.position.set(.17, 0, -T);
  var sp = [], a; sp.push([.2, T - .003], [.165, T - .006], [.135, T - .024], [.112, T - .031], [.09, T - .024], [.066, T - .003]);
  for (i = 1; i < 18; i++) { a = Math.PI / 2 * (1 - i / 9); sp.push([.05 - .125 * Math.pow(Math.max(0, Math.cos(a)), .8), T * Math.sin(a)]); }
  for (i = 5; i >= 0; i--) sp.push([sp[i][0], -sp[i][1]]);
  var spg = new THREE.BufferGeometry(); (function () { var v = [], u = [], ix = [], L = 0; sp.forEach(function (p, k) { if (k) L += Math.hypot(p[0] - sp[k - 1][0], p[1] - sp[k - 1][1]); v.push(p[0], 0, p[1], p[0], H, p[1]); u.push(L, 0, L, H); if (k) ix.push(2 * k - 2, 2 * k - 1, 2 * k + 1, 2 * k - 2, 2 * k + 1, 2 * k); }); spg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); spg.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); spg.setIndex(ix); spg.computeVertexNormals(); })();
  mesh(spg, both(blue.clone()), inner);
  var q = T - BT, x1 = W - G, fp = [[.02, -q]]; for (i = 0; i <= 14; i++) { a = -Math.PI / 2 + Math.PI * i / 14; fp.push([x1 - .045 * Math.cos(a), q * Math.sin(a)]); } fp.push([.02, q]);
  mesh(prism(fp, G, H - G, true, 3.2), both(edge), inner);
  var PW = x1 - .06, PH = H - 2 * G, pages = CH.map(function (c) { return paper(page(c)); });
  var top = mesh(plane(PW, PH), pages[0], inner, false); top.position.set(.06, G, q + .002);
  var lid = new THREE.Group(); lid.position.set(.12, 0, q + .006); inner.add(lid);
  var fb = mesh(slab(W - .17, H, BT, .012, .008), blue, lid); fb.position.set(.05, 0, -.004);
  var face = mesh(plane(W - .186, H - .016), coverM, lid, false); face.position.set(.058, .008, BT - .0028); /* the art is drawn for the board */
  var endM = paper(leftPage()); var end = mesh(plane(PW - .05, PH), endM, lid, false); end.rotation.y = Math.PI; end.position.set(.06 + PW - .05, G, -.0055);

  /* two turning sheets, bent like paper */
  var N = 26; function sheet(front) {
    var g = new THREE.PlaneGeometry(1, 1, N, 1), m = mesh(g, front, inner), bk = mesh(g.clone(), endM, inner, false); m.castShadow = true; return {
      set: function (t, lift) {
        var pa = g.attributes.position, pb = bk.geometry.attributes.position, ub = bk.geometry.attributes.uv, x = .06, z = q + .004 + lift, k, e, an, s, pts = [], end = Math.PI * (.9 + lift * 4);
        for (k = 0; k <= N; k++) { pts.push([x, z]); s = k / N; e = Math.min(1, Math.max(0, t * 1.45 - .45 * (1 - s))); e = e * e * (3 - 2 * e); an = end * e; x += PW / N * Math.cos(an); z += PW / N * Math.sin(an); }
        for (k = 0; k <= N; k++) for (var j = 0; j < 2; j++) { var id = j * (N + 1) + k, y = j ? G : H - G, n0 = pts[Math.max(0, k - 1)], n1 = pts[Math.min(N, k + 1)], l = Math.hypot(n1[0] - n0[0], n1[1] - n0[1]) || 1; pa.setXYZ(id, pts[k][0], y, pts[k][1]); pb.setXYZ(id, pts[k][0] - (n1[1] - n0[1]) / l * -.0022, y, pts[k][1] - (n1[0] - n0[0]) / l * .0022); ub.setX(id, 1 - k / N); }
        pa.needsUpdate = pb.needsUpdate = ub.needsUpdate = true; g.computeVertexNormals(); bk.geometry.computeVertexNormals(); m.visible = bk.visible = t > .001 || lift >= 0;
      }, show: function (v) { m.visible = bk.visible = v; }, back: bk
    };
  }
  endM.side = THREE.FrontSide; var backM = endM.clone(); backM.side = THREE.BackSide;
  var sh = [sheet(pages[0]), sheet(pages[1])]; sh.forEach(function (s) { s.back.material = backM; });

  /* ---------- the two cards ---------- */
  function card(no, nm, rows, bg, ink, acc, home) {
    var f = cv(700, 980, bg), b = cv(700, 980, bg), g = new THREE.Group(), w = .9, h = 1.26;
    txt(f, no, SANS, 46, 64, 104, acc); txt(f, 'Brand', SERIF, 132, 58, 790, ink); txt(f, nm, SERIF, 132, 58, 912, ink);
    txt(b, no + '  Brand ' + nm, SANS, 34, 64, 100, acc); rows.forEach(function (r, i) { var y = 300 + i * 230; txt(b, r[0], SANS, 32, 64, y, acc); txt(b, r[1], SERIF, 54, 62, y + 70, ink); txt(b, r[2], SERIF, 54, 62, y + 132, ink); });
    var body = mesh(slab(w, h, .02, .022, .003), new THREE.MeshStandardMaterial({ color: bg, roughness: .6 }), g, false); body.position.set(-w / 2, -h / 2, -.01);
    var a0 = mesh(plane(w - .02, h - .02), paper(f), g, false), b0 = mesh(plane(w - .02, h - .02), paper(b), g, false); a0.position.set(-w / 2 + .01, -h / 2 + .01, .0108); b0.rotation.y = Math.PI; b0.position.set(w / 2 - .01, -h / 2 + .01, -.0108);
    [body, a0, b0].forEach(function (m) { m.receiveShadow = false; });
    var u = new THREE.Mesh(new THREE.PlaneGeometry(1.36, .62), gsm.material); u.rotation.x = -Math.PI / 2; scene.add(u); /* the card's own soft shadow: a cast one lands as a grey block on the cover star */
    scene.add(g); return { u: u, g: g, home: home, t: 0, v: 0, on: 0 };
  }
  var cards = [card('02', 'Position', CH[0][2], '#fbfbfe', INK, BLUE, [.60, 0, 0]), card('03', 'Voice', CH[1][2], NAVY, '#f5f6fc', '#a3adff', [1.56, 0, 0])];

  /* ---------- light: a soft room, and a sun through a window ---------- */
  var es = new THREE.Scene(); es.background = new THREE.Color('#b9c3dd').multiplyScalar(.74);
  [[-6, 5, 4, 5, 6, 2.3, '#ffffff'], [7, 4, 3, 3, 7, 1.5, '#dfe6ff'], [0, 9, 0, 9, 9, 1.35, '#ffffff'], [0, -6, 0, 20, 20, .5, '#dfe4f4']].forEach(function (l) { var m = new THREE.Mesh(new THREE.PlaneGeometry(l[3], l[4]), new THREE.MeshBasicMaterial({ color: new THREE.Color(l[6]).multiplyScalar(l[5]), side: THREE.DoubleSide })); m.position.set(l[0], l[1], l[2]); m.lookAt(0, 0, 0); es.add(m); });
  var wn = cv(512, 512, '#000'); soft(wn, 60, 92, 128, 330, 34, '#fff'); soft(wn, 212, 92, 222, 330, 34, '#fff');
  var sun = new THREE.SpotLight('#fff4e6', 1, 0, .36, .25, 0); sun.position.set(7.4, 7.6, 10.5); sun.target.position.set(-.25, 1.35, 0); sun.map = tex(wn, true); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.near = 6; sun.shadow.camera.far = 30; sun.shadow.bias = -.0006; sun.shadow.normalBias = .012; sun.shadow.radius = 11; sun.shadow.blurSamples = 20; sun.intensity = 1.5; scene.add(sun, sun.target);
  var fill = new THREE.DirectionalLight('#eef2ff', .62); fill.position.set(-5, 6, 8); fill.castShadow = true; fill.shadow.mapSize.set(1024, 1024); ['left', 'bottom'].forEach(function (k) { fill.shadow.camera[k] = -4.5; }); ['right', 'top'].forEach(function (k) { fill.shadow.camera[k] = 4.5; }); fill.shadow.radius = 14; fill.shadow.blurSamples = 20; fill.shadow.bias = -.0008; fill.shadow.normalBias = .02; scene.add(fill);

  /* ---------- state and motion ---------- */
  var S = { step: 0, spin: 0, spinT: 0, open: 0, p1: 0, p2: 0, px: 0, py: 0, tx: 0, ty: 0, idle: 9, hov: 0, hovT: 0, wide: true };
  function go(v, t, dt, k) { var d = t - v; return Math.abs(d) < .0004 ? t : v + d * (1 - Math.exp(-dt * k)); }
  function lin(v, t, dt, s) { return v < t ? Math.min(t, v + dt * s) : Math.max(t, v - dt * s); }
  function ez(t) { return t * t * t * (t * (6 * t - 15) + 10); }
  function step(dt) {
    var b4 = [S.spin, S.open, S.p1, S.p2, S.px, S.py, S.hov, cards[0].t, cards[1].t].join(); S.idle += dt;
    if (S.idle > 2.6 && S.spinT) S.spinT = 0; if (S.step) S.spinT = 0;
    S.spin = go(S.spin, S.spinT, dt, S.idle > 2.6 ? 2.6 : 12); S.px = go(S.px, S.tx, dt, 4); S.py = go(S.py, S.ty, dt, 4); S.hov = go(S.hov, S.step ? 0 : S.hovT, dt, 7);
    var settle = Math.abs(S.spin) < .5; S.p2 = lin(S.p2, S.step > 2 ? 1 : 0, dt, .85); S.p1 = lin(S.p1, S.step > 1 || S.p2 > .55 ? 1 : 0, dt, .85); S.open = lin(S.open, (S.step > 0 && settle) || S.p1 > .55 ? 1 : 0, dt, .8);
    var o = ez(S.open); book.rotation.y = .44 * (1 - o) - .02 * o + S.spin + S.px * .10; book.position.set(-.98 * (1 - o) + .98 * o, P, -.12 + .1 * o);
    lid.rotation.y = -(o * Math.PI * .915 + S.hov * .26 * (1 - o)); sh[0].set(S.p1, .003); sh[1].set(S.p2, 0); sh[0].show(S.open > 0 || S.hov > .001); sh[1].show(S.p1 > 0); top.material = S.p2 > 0 ? pages[2] : S.p1 > 0 ? pages[1] : pages[0]; if (S.p1 > 0 && S.p2 === 0) sh[1].show(true);
    cards.forEach(function (c, i) {
      c.t = lin(c.t, c.on, dt, 1.15); var e = ez(c.t), h = c.home, lean = -.13; c.g.position.set(h[0] * (1 - e) + .42 * e + o * 4.6, P + h[1] * .0 + .632 + (.98 * e) + Math.sin(e * Math.PI) * .25, (.82 + i * .12) * (1 - e) + 3.4 * e); c.g.scale.setScalar(1 + .5 * e); c.u.position.set(h[0] - .03, P + .004, .74 + i * .12); c.u.visible = e < .03 && o < .03; c.g.rotation.set(lean * (1 - e), (i ? -.1 : .12) * (1 - e) + Math.PI * e + (S.px * .12) * e, 0);
    });
    cam.position.x = cam.userData.x + S.px * .55; cam.position.y = cam.userData.y - S.py * .3; cam.lookAt(0.08, 1.52, 0);
    return b4 !== [S.spin, S.open, S.p1, S.p2, S.px, S.py, S.hov, cards[0].t, cards[1].t].join();
  }
  function resize(w, h, side) { /* the scene sits in the right half on desktop, and fills the frame on a phone */
    var wide = S.wide = side === undefined ? w / h > 1.15 : side, aw = wide ? .475 * w : .9 * w, ah = h * (wide ? .86 : .92), f = Math.tan(cam.fov * Math.PI / 360), dist = Math.max(3.7 / 2 / f * h / ah, 4.25 / 2 / f * h / aw);
    cam.aspect = w / h; cam.userData.x = .1; cam.userData.y = 2.35; cam.position.set(.1, 2.35, dist); cam.setViewOffset(w, h, wide ? -w * .245 : 0, 0, w, h); cam.updateProjectionMatrix();
  }
  var ray = new THREE.Raycaster();
  function hit(nx, ny) { cam.updateMatrixWorld(); ray.setFromCamera({ x: nx, y: ny }, cam); if (ray.intersectObject(cards[0].g, true).length && cards[0].on) return 'c0'; if (ray.intersectObject(cards[1].g, true).length && cards[1].on) return 'c1'; var l = ray.intersectObjects([book, cards[0].g, cards[1].g], true)[0]; if (!l) return ''; for (var o = l.object; o; o = o.parent) { if (o === book) return 'book'; if (o === cards[0].g) return 'c0'; if (o === cards[1].g) return 'c1'; } return ''; }
  function tap(w) { if (w === 'book') { cards[0].on = cards[1].on = 0; S.step = (S.step + 1) % 4; S.hovT = 0; } else if (w) { var i = +w[1], v = cards[i].on ? 0 : 1; cards[0].on = cards[1].on = 0; cards[i].on = v; } }
  return { scene: scene, camera: cam, envScene: es, state: S, cards: cards, step: step, resize: resize, hit: hit, tap: tap,
    drag: function (dx) { if (S.step) return; S.spinT += dx; S.idle = 0; } };
}
if (typeof module !== 'undefined') module.exports = BMBook;
