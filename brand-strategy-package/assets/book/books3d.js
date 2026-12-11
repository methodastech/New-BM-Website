/* The three real brand identity books (9 Dec 2026): they lie on a table, open, and turn their own pages.
   Scene only: the page glue is in index.html. The books are landscape: every page is a full 16:9 page, so a spread is two of them. pages runs left, right, left, right.
   BMBooks(THREE, {canvas:fn(w,h), aniso:n, books:[{color, cover:Texture, pages:[Texture...]}]}) */
function BMBooks(THREE, env) {
  var W = 2.64, H = 1.5425, G = .04, B = .032, Q = .1, PW = W - G, N = 44, M = 8, SEQ = 2; /* SEQ: the spread the opening flick lands on */
  var scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(22, 1, 1, 80), i;

  function cv(w, h, bg) { var c = env.canvas(w, h), x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, w, h); return { c: c, x: x, w: w, h: h }; }
  function tex(d, srgb) { var t = new THREE.CanvasTexture(d.c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = env.aniso || 8; return t; }
  function soft(d, x, y, w, h, blur, col) { d.x.save(); d.x.shadowColor = col; d.x.shadowBlur = blur; d.x.shadowOffsetX = 4000; d.x.fillStyle = col; d.x.fillRect(x - 4000, y, w, h); d.x.restore(); }
  function mesh(g, m, p, cast) { var o = new THREE.Mesh(g, m); o.castShadow = cast !== false; o.receiveShadow = true; p.add(o); return o; }
  function slab(w, h, t, r, b) { var s = new THREE.Shape(); s.moveTo(b + r, b); s.lineTo(w - b - r, b); s.quadraticCurveTo(w - b, b, w - b, b + r); s.lineTo(w - b, h - b - r); s.quadraticCurveTo(w - b, h - b, w - b - r, h - b); s.lineTo(b + r, h - b); s.quadraticCurveTo(b, h - b, b, h - b - r); s.lineTo(b, b + r); s.quadraticCurveTo(b, b, b + r, b); var g = new THREE.ExtrudeGeometry(s, { depth: t - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 5 }); g.translate(0, 0, b); return g; }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function sm(t) { return t * t * (3 - 2 * t); }
  function ez(t) { return t * t * t * (t * (6 * t - 15) + 10); }

  /* ---------- table and light ---------- */
  var table = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: '#c9d1e8', roughness: 1, dithering: true, envMapIntensity: .8 })); table.rotation.x = -Math.PI / 2; table.receiveShadow = true; scene.add(table);
  var es = new THREE.Scene(); es.background = new THREE.Color('#c3cce4').multiplyScalar(.8);
  [[-6, 6, 3, 6, 6, 1.9, '#ffffff'], [7, 5, 2, 4, 7, 1.3, '#e6ebff'], [0, 9, -3, 9, 9, 1.3, '#ffffff']].forEach(function (l) { var m = new THREE.Mesh(new THREE.PlaneGeometry(l[3], l[4]), new THREE.MeshBasicMaterial({ color: new THREE.Color(l[6]).multiplyScalar(l[5]), side: THREE.DoubleSide })); m.position.set(l[0], l[1], l[2]); m.lookAt(0, 0, 0); es.add(m); });
  /* daylight through a window, from behind the books: it lands on the table and on the pages */
  var wn = cv(512, 512, '#000'); [[66, 60], [196, 60], [326, 60], [66, 262], [196, 262], [326, 262]].forEach(function (p) { soft(wn, p[0], p[1], 116, 188, 20, '#fff'); });
  var sun = new THREE.SpotLight('#fff3e2', .92, 0, .3, .3, 0); sun.map = tex(wn, true); sun.position.set(-6.6, 13, -7.4); sun.target.position.set(.3, 0, .1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 8; sun.shadow.camera.far = 26; sun.shadow.radius = 7; sun.shadow.blurSamples = 16; sun.shadow.bias = -.0003; sun.shadow.normalBias = .02; scene.add(sun, sun.target);
  var sky = new THREE.DirectionalLight('#f3f5ff', .55); sky.position.set(-3.5, 9, -3); sky.castShadow = true; sky.shadow.mapSize.set(1024, 1024); sky.shadow.camera.left = sky.shadow.camera.bottom = -5; sky.shadow.camera.right = sky.shadow.camera.top = 5; sky.shadow.camera.near = 2; sky.shadow.camera.far = 20; sky.shadow.radius = 14; sky.shadow.blurSamples = 16; sky.shadow.bias = -.0005; sky.shadow.normalBias = .03; scene.add(sky);
  var fill = new THREE.DirectionalLight('#eaf0ff', .3); fill.position.set(5, 7, 6); scene.add(fill);

  /* a soft patch under a resting book, so it sits on the table */
  var gs = cv(256, 256, '#fff'); soft(gs, 46, 46, 164, 164, 34, '#8f9ac0'); soft(gs, 52, 52, 152, 152, 10, '#7d89b4');
  var gsm = new THREE.MeshBasicMaterial({ map: tex(gs, true), blending: THREE.MultiplyBlending, transparent: true, depthWrite: false });

  /* ---------- paper ---------- */
  var eg = cv(8, 256, '#f3f0e8'); for (i = 0; i < 256; i += 2) { eg.x.fillStyle = i % 4 ? '#dedad0' : '#faf8f2'; eg.x.fillRect(0, i, 8, 1); }
  var EG = tex(eg, true); EG.wrapS = EG.wrapT = THREE.RepeatWrapping; EG.repeat.set(1, .5);
  var edgeM = new THREE.MeshStandardMaterial({ map: EG, roughness: .8, emissive: '#3a3833', polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2, side: THREE.DoubleSide });
  function pageM(side) { return new THREE.MeshPhysicalMaterial({ color: '#fbfaf7', roughness: .75, specularIntensity: .22, vertexColors: true, side: side, envMapIntensity: .8 }); }
  var SS = []; for (i = 0; i <= N; i++) SS.push(Math.pow(i / N, 2)); /* finer near the gutter, where paper bends most */
  function bend(s, o) { return o * (1.2 * Math.exp(-s / .02) - .022 * s); } /* slope of the resting page */
  function grid(rows, u0, u1) { /* columns run from the gutter out, rows from foot to head */
    var g = new THREE.BufferGeometry(), n = (N + 1) * (rows + 1), uv = [], ix = [], col = [], r, k, c;
    for (r = 0; r <= rows; r++) for (k = 0; k <= N; k++) { uv.push(u0 + (u1 - u0) * SS[k], r / rows); c = 1 - .5 * Math.exp(-SS[k] / .012) - .1 * Math.exp(-SS[k] / .06); col.push(c, c, c); }
    for (r = 0; r < rows; r++) for (k = 0; k < N; k++) { var a = r * (N + 1) + k; ix.push(a, a + 1, a + N + 2, a, a + N + 2, a + N + 1); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, H / 2, 0), 4); /* it moves: one fixed bound, so a tap always finds it */ return g;
  }
  function rest(o) { var x = 0, z = 0, p = [], k, a; for (k = 0; k <= N; k++) { if (k) { a = bend((SS[k] + SS[k - 1]) / 2, o); x += PW * (SS[k] - SS[k - 1]) * Math.cos(a); z += PW * (SS[k] - SS[k - 1]) * Math.sin(a); } p.push([x, z]); } return p; }
  var DIP = Math.max.apply(0, rest(1).map(function (p) { return p[1]; })); /* how deep the gutter sits below the page */

  /* ---------- one book ----------
     Book space: x across, y up the page, z up off the table. The hinge is x 0, z 0: the middle of the closed book.
     The right half never moves; the left half (front cover and half the pages) swings over it. */
  function Book(def) {
    var root = new THREE.Group(), lay = new THREE.Group(), left = new THREE.Group(), lid = new THREE.Group(), me; scene.add(root); root.add(lay); lay.rotation.x = -Math.PI / 2; lay.position.set(0, Q + B, H / 2); lay.add(left); left.add(lid); lid.rotation.y = Math.PI;
    var board = new THREE.MeshPhysicalMaterial({ color: def.color, roughness: .6, specularIntensity: .4, envMapIntensity: .8 });
    var bk = mesh(slab(W, H, B, .012, .007), board, lay); bk.position.z = -Q - B;
    var fr = mesh(slab(W, H, B, .012, .007), board, lid); fr.position.z = Q;
    var fg = new THREE.PlaneGeometry(W - .005, H - .005); fg.translate(W / 2, H / 2, 0);
    var face = mesh(fg, new THREE.MeshPhysicalMaterial({ map: def.cover, color: '#fbfbfb', roughness: .5, specularIntensity: .4, envMapIntensity: .8 }), lid, false); face.position.z = Q + B + .0012;
    /* the spine wraps the hinge, and tucks under as the book opens */
    var SN = 20, sg = new THREE.BufferGeometry(), sx = []; sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SN + 1) * 6), 3)); for (i = 0; i < SN; i++) sx.push(2 * i, 2 * i + 1, 2 * i + 3, 2 * i, 2 * i + 3, 2 * i + 2); sg.setIndex(sx); sg.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4);
    var spM = board.clone(); spM.side = THREE.DoubleSide; var spine = mesh(sg, spM, lay); spine.frustumCulled = false;
    function setSpine(th) { var p = sg.attributes.position, R = Q + B - .002, k, s, a, e, r; for (k = 0; k <= SN; k++) { s = k / SN; a = Math.PI * 1.5 - s * (Math.PI - th); e = R * .42 / Math.sqrt(Math.pow(.42 * Math.sin(a), 2) + Math.pow(Math.cos(a), 2)); r = e + (R - e) * s * s * s * Math.min(1, th * 2); p.setXYZ(2 * k, r * Math.cos(a), .004, r * Math.sin(a)); p.setXYZ(2 * k + 1, r * Math.cos(a), H - .004, r * Math.sin(a)); } p.needsUpdate = true; sg.computeVertexNormals(); }
    /* the two halves of the paper */
    function half(dir, parent) {
      var g = grid(1, dir > 0 ? 0 : 1, dir > 0 ? 1 : 0), m = mesh(g, pageM(THREE.DoubleSide), parent, false), n = N + 1, eg = new THREE.BufferGeometry(), ix = [], k, uv = [];
      m.frustumCulled = false; eg.setAttribute('position', new THREE.BufferAttribute(new Float32Array((4 * n + 4) * 3), 3));
      for (k = 0; k < N; k++) { ix.push(2 * k, 2 * k + 1, 2 * k + 3, 2 * k, 2 * k + 3, 2 * k + 2); var q = 2 * n + 2 * k; ix.push(q, q + 1, q + 3, q, q + 3, q + 2); } k = 4 * n; ix.push(k, k + 1, k + 3, k, k + 3, k + 2);
      for (k = 0; k < 4 * n + 4; k++) uv.push(0, 0); eg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); eg.setIndex(ix); eg.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4); var e = mesh(eg, edgeM, parent, true); e.frustumCulled = false;
      return { m: m, set: function (p, dip) {
        var a = g.attributes.position, b = eg.attributes.position, u = eg.attributes.uv, k, r, x, z, f = -Q + .0005;
        for (k = 0; k <= N; k++) { x = dir * p[k][0]; z = p[k][1] - dip; for (r = 0; r < 2; r++) { var y = r ? H - G : G; a.setXYZ(r * n + k, x, y, z); b.setXYZ(r * 2 * n + 2 * k, x, y, f); b.setXYZ(r * 2 * n + 2 * k + 1, x, y, Math.max(f, z)); u.setY(r * 2 * n + 2 * k, 0); u.setY(r * 2 * n + 2 * k + 1, (z - f) * 3.2); } }
        x = dir * p[N][0]; z = p[N][1] - dip; k = 4 * n; b.setXYZ(k, x, G, f); b.setXYZ(k + 1, x, G, z); b.setXYZ(k + 2, x, H - G, f); b.setXYZ(k + 3, x, H - G, z); u.setY(k + 1, (z - f) * 3.2); u.setY(k + 3, (z - f) * 3.2);
        a.needsUpdate = b.needsUpdate = u.needsUpdate = true; eg.computeVertexNormals(); g.computeVertexNormals();
      } };
    }
    var RH = half(1, lay), LH = half(-1, left); LH.m.material.side = THREE.BackSide; RH.m.material.side = THREE.FrontSide;
    /* turning sheets: the free edge leads and the foot corner goes first, the way a hand turns a page */
    function sheet() {
      var gf = grid(M, 0, 1), gb = grid(M, 1, 0); gb.setAttribute('position', gf.attributes.position); gb.setAttribute('normal', gf.attributes.normal);
      var f = mesh(gf, pageM(THREE.FrontSide), lay, true), b = mesh(gb, pageM(THREE.BackSide), lay, false); f.frustumCulled = b.frustumCulled = false; f.material.shadowSide = THREE.DoubleSide; f.visible = b.visible = false;
      return { f: f, b: b, show: function (v) { f.visible = b.visible = v; }, set: function (t, dip, up) {
        var p = gf.attributes.position, r, k, x, z, e, a, c, q, v; for (r = 0; r <= M; r++) { v = r / M; q = cl(t + .085 * Math.sin(Math.PI * t) * (1 - v)); x = 0; z = -dip; for (k = 0; k <= N; k++) { if (k) { c = (SS[k] + SS[k - 1]) / 2; e = sm(cl(q * 1.5 - .5 * (1 - Math.pow(c, .7)))); a = bend(c, 1); a = a + (Math.PI - 2 * a) * e; x += PW * (SS[k] - SS[k - 1]) * Math.cos(a); z += PW * (SS[k] - SS[k - 1]) * Math.sin(a); } p.setXYZ(r * (N + 1) + k, x, G + (H - 2 * G) * v, z + up * Math.min(1, SS[k] * 30)); } } p.needsUpdate = true; gf.computeVertexNormals(); gf.attributes.normal.needsUpdate = true;
      } };
    }
    var pool = [sheet(), sheet(), sheet(), sheet()];
    function put(m, t) { if (m.map !== t) { var first = !m.map; m.map = t || null; if (first || !t) m.needsUpdate = true; } }
    var ao = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), gsm); ao.rotation.x = -Math.PI / 2; ao.renderOrder = -1; scene.add(ao);

    me = { def: def, root: root, open: 0, want: 0, at: 0, turns: [], x: 0, z: 0, y: 0, r: 0, sc: 1,
      ready: function () { return def.pages.every(Boolean); },
      pose: function () {
        var o = ez(me.open), th = Math.PI * o, p = rest(sm(cl(o * 1.15))), dip = DIP * sm(cl(o * 1.15)), L = me.at, Rr = me.at + me.turns.length, k;
        RH.m.visible = LH.m.visible = me.open > 0; left.rotation.y = Math.PI - th; setSpine(th); RH.set(p, dip); LH.set(p, dip);
        put(RH.m.material, def.pages[2 * Rr + 1]); put(LH.m.material, def.pages[2 * L]);
        for (k = 0; k < pool.length; k++) { var t = me.turns[k]; pool[k].show(!!t); if (t) { put(pool[k].f.material, def.pages[2 * (me.at + k) + 1]); put(pool[k].b.material, def.pages[2 * (me.at + k) + 2]); var e = ez(cl(t.t)); pool[k].set(e, DIP, .004 * ((me.turns.length - k) * (1 - e) + (k + 1) * e)); } }
        root.position.set(me.x + me.slide * o, me.y, me.z); root.rotation.y = me.r; root.scale.setScalar(me.sc);
        var w = W * (1 + o) + .1, cx = W / 2 * (1 - o); ao.scale.set(w * 1.5 * me.sc, (H + .1) * 1.5 * me.sc, 1); ao.position.set(root.position.x + cx * me.sc * Math.cos(me.r), .003, root.position.z - cx * me.sc * Math.sin(me.r)); ao.rotation.z = me.r; ao.material.opacity = 1; ao.visible = me.y < .03;
      }, slide: 0 };
    return me;
  }
  var books = env.books.map(Book);

  /* ---------- where things lie: one in front, two waiting behind ---------- */
  var SL = [{ x: -W / 2, z: .92, r: 0, sc: 1 }, { x: -2.6, z: -.99, r: .025, sc: .95 }, { x: .12, z: -.95, r: -.03, sc: .95 }];
  var S = { cur: 0, slot: [0, 1, 2], mv: 1, next: -1, play: true, clock: 0, flick: false, px: 0, py: 0, tx: 0, ty: 0, wide: true, user: 0, hov: 0 };
  books.forEach(function (b, k) { b.slide = W / 2; b.from = b.to = SL[k]; });
  function place(b, e, up) { var f = b.from, t = b.to, m = function (k) { return f[k] + (t[k] - f[k]) * e; }; b.x = m('x'); b.z = m('z'); b.r = m('r'); b.sc = m('sc'); b.y = up * Math.sin(Math.PI * e); }
  function lin(v, t, dt, s) { return v < t ? Math.min(t, v + dt * s) : Math.max(t, v - dt * s); }
  function go(v, t, dt, k) { var d = t - v; return Math.abs(d) < .0006 ? t : v + d * (1 - Math.exp(-dt * k)); }
  function cur() { return books[S.cur]; }
  function end(b) { return b.at + b.turns.length; }
  function turn(b, dly, sp) { if ((b.turns[0] && b.turns[0].s < 0) || end(b) >= b.def.pages.length / 2 - 1 || b.turns.length > 3) return false; b.turns.push({ t: -(dly || 0), s: sp || .85 }); return true; }
  function swap(n) { var a = cur(), b = books[n]; a.from = a.to; b.from = b.to; var h = b.to; b.to = SL[0]; a.to = h; a.up = .05; b.up = .62; S.cur = n; S.mv = 0; S.next = -1; S.flick = false; b.at = 0; }
  function pick(n) { if (n === S.cur && S.next < 0) { } else { S.next = n; cur().want = 0; } S.clock = 0; }
  function step(dt) {
    var b = cur(), moved = false, o4 = b.open, px = S.px, py = S.py, k;
    S.px = go(S.px, S.tx, dt, 4); S.py = go(S.py, S.ty, dt, 4); if (px !== S.px || py !== S.py) moved = true;
    if (S.mv < 1) { S.mv = Math.min(1, S.mv + dt * .95); moved = true; if (S.mv === 1) S.clock = 0; books.forEach(function (q) { if (q.from !== q.to) { place(q, ez(S.mv), q.up); if (S.mv === 1) { q.from = q.to; q.at = 0; } } }); }
    for (k = 0; k < b.turns.length; k++) { b.turns[k].t += dt * b.turns[k].s; moved = true; }
    if (b.turns.length && b.turns[0].s < 0 && b.turns[0].t <= 0) { b.turns.shift(); S.clock = 0; }
    while (b.turns.length && b.turns[0].s > 0 && b.turns[0].t >= 1) { b.turns.shift(); b.at++; S.clock = 0; moved = true; }
    b.open = lin(b.open, b.turns.length && !b.want ? 1 : b.want, dt, .72); if (o4 !== b.open) { moved = true; S.clock = 0; }
    /* as the cover comes down, the first pages flick past */
    if (b.want && b.open > .9 && !S.flick) { S.flick = true; if (b.at === 0) for (k = 0; k < SEQ; k++) turn(b, .1 + k * .17, 1.05); }
    if (S.next >= 0 && b.open === 0 && S.mv === 1) { swap(S.next); moved = true; b = cur(); }
    if (S.play && S.mv === 1 && !b.turns.length && (b.open === 0 || b.open === 1)) { S.clock += dt;
      if (!b.want && b.open === 0) { if (S.clock > .7 && b.ready()) { b.want = 1; S.clock = 0; } }
      else if (b.open === 1 && b.want && S.clock > (S.user > 0 ? 5 : 1.9)) { S.clock = 0; if (!turn(b)) pick((S.cur + 1) % books.length); } }
    if (S.ask && S.mv === 1 && S.next < 0 && b.ready()) { S.ask = false; b.want = 1; } /* a book somebody picked always opens */
    if (S.user > 0) S.user -= dt;
    if (moved) books.forEach(function (q) { q.pose(); });
    var u = cam.userData; cam.position.set(S.px * .5, u.y, u.z - S.py * .25); cam.lookAt(0, 0, u.t);
    return moved;
  }
  function first() { books.forEach(function (q) { place(q, 1, 0); q.pose(); }); }
  function resize(w, h, side) { /* the books sit in the right half on desktop, and fill the frame on a phone */
    var wide = S.wide = side === undefined ? w / h > 1.15 : side, f = Math.tan(cam.fov * Math.PI / 360), aw = (wide ? .545 : .965) * w, ah = (wide ? .8 : .74) * h, el = 71 * Math.PI / 180, d = Math.max(5.6 / 2 / f * h / aw, 3.75 / 2 / f * h / ah);
    cam.aspect = w / h; cam.userData.t = -.08; cam.userData.y = d * Math.sin(el); cam.userData.z = d * Math.cos(el) - .08; cam.position.set(0, cam.userData.y, cam.userData.z); cam.far = d + 40; cam.setViewOffset(w, h, wide ? -w * .217 : 0, wide ? h * .01 : h * .045, w, h); cam.lookAt(0, 0, cam.userData.t); cam.updateProjectionMatrix();
  }
  var ray = new THREE.Raycaster();
  function hit(nx, ny) { /* which book, and which side of it */
    cam.updateMatrixWorld(); ray.setFromCamera({ x: nx, y: ny }, cam); var l = ray.intersectObjects(books.map(function (b) { return b.root; }), true)[0]; if (!l) return null; for (var o = l.object; o; o = o.parent) for (var k = 0; k < books.length; k++) if (books[k].root === o) return { book: k, side: l.point.x < 0 ? -1 : 1 }; return null; }
  function next() { var b = cur(); S.user = 12; S.clock = 0; if (S.mv < 1 || S.next >= 0 || !b.ready()) return; if (!b.want) b.want = 1; else if (b.open > .85 && !turn(b, 0, 1.1) && !b.turns.length) pick((S.cur + 1) % books.length); }
  function prev() { var b = cur(); S.user = 12; S.clock = 0; if (b.open === 1 && !b.turns.length && b.want) { if (b.at > 0) { b.at--; b.turns.unshift({ t: 1, s: -1.1 }); } else b.want = 0; } }
  first();
  return { scene: scene, camera: cam, envScene: es, state: S, books: books, step: step, resize: resize, hit: hit, next: next, prev: prev, pick: function (n) { S.user = 12; S.ask = true; pick(n); }, light: function () { sky.castShadow = false; }, pose: first };
}
if (typeof module !== 'undefined') module.exports = BMBooks;
