/* The Brand Identity hero (7 Dec 2026): a studio set rendered in Blender, with the visitor's business name stamped on it live.
   Each package has 2 renders of the same set: set-N (blank pieces) and ink-N (the same pieces fully covered in foil or ink).
   We draw the lettering as a mask and show ink-N through it, so the foil has the real light of the set.
   BMSet(canvas, {base, v, tier, ready}) returns {tier, name, light, size} or null when there is no WebGL. */
function BMSet(cv, o) {
  var FACES = [
    {k:'icon',a:1,b:2,r:[1764,900,280,280],m:[16.39666,-0.08401,-10.90628,0.70044,11.40547,-6.6134,-0.10521,-0.06674,1]},
    {k:'guide',a:2,b:2,r:[1450,900,265,330],m:[19.99283,0.15936,-14.88891,-0.22383,11.01925,-5.60798,0.03977,-0.00343,1]},
    {k:'card',a:2,b:2,r:[984,900,455,265],m:[10.74337,-0.19697,-5.54415,0.57344,12.76908,-7.28684,-0.07807,0.01054,1]},
    {k:'post0',a:2,b:2,r:[984,1320,198,198],m:[27.48127,0.37902,-22.92823,-0.73097,18.90892,-9.98564,0.07282,-0.01077,1]},
    {k:'post1',a:2,b:2,r:[1194,1320,198,198],m:[27.4654,0.39345,-24.17543,-0.7308,18.95766,-9.98378,0.07221,-0.01021,1]},
    {k:'post2',a:2,b:2,r:[1404,1320,198,198],m:[27.45333,0.40643,-25.42476,-0.73066,19.00807,-9.98284,0.07272,-0.0111,1]},
    {k:'box',a:0,b:2,r:[4,4,970,1300],m:[4.91976,-0.08861,-2.53565,0.07512,2.52886,-0.64795,-0.11402,-0.05353,1]},
    {k:'phone',a:1,b:2,r:[1626,4,378,828],m:[16.01287,0.34896,-14.15437,-0.20305,4.9787,-1.26124,0.15838,-0.03371,1]},
    {k:'sheet',a:1,b:2,r:[984,4,630,880],m:[8.74431,0.0543,-6.50296,-0.05843,4.27897,-1.14126,0.05042,-0.03244,1]},
    {k:'sheet0',a:0,b:0,r:[984,4,630,880],m:[8.74121,0.06602,-6.87236,-0.05846,4.28622,-1.1412,0.05038,-0.03239,1]}
  ], N = FACES.length, A = 2048, RATIO = 11 / 16, gl = cv.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: !!o.keep });
  if (!gl) return null;
  var SERIF = '300 {s}px Fraunces, Georgia, serif', ITAL = 'italic 300 {s}px Fraunces, Georgia, serif', SANS = '500 {s}px Inter, Arial, sans-serif';
  var brand = 'Your brand', atlas = document.createElement('canvas'), x = atlas.getContext('2d'); atlas.width = atlas.height = A;

  /* ---------- lettering. Every drawing is white on clear, in the pixels of its own piece ---------- */
  function txt(s, f, size, px, py, al, sp, op) { x.font = f.replace('{s}', size); if ('letterSpacing' in x) x.letterSpacing = (sp || 0) + 'px'; x.textAlign = al || 'left'; x.globalAlpha = op || 1; x.fillText(s, px, py); x.globalAlpha = 1; if ('letterSpacing' in x) x.letterSpacing = '0px'; }
  function fit(s, f, size, max) { x.font = f.replace('{s}', size); var w = x.measureText(s).width; return w > max ? Math.floor(size * max / w) : size; }
  function line(px, py, w, h, op) { x.globalAlpha = op || 1; x.fillRect(px, py, w, h); x.globalAlpha = 1; }
  function ring(cx, cy, r, w, op) { x.globalAlpha = op || 1; x.lineWidth = w; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); x.globalAlpha = 1; }
  /* the sample logo: the first letter of the name, in a double ring. Centred on what the letter really covers */
  function letter(cx, cy, size) { var c = Array.from(brand)[0].toUpperCase(), m; x.font = ITAL.replace('{s}', size); x.textAlign = 'left'; m = x.measureText(c); x.fillText(c, cx - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2, cy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); }
  function mark(cx, cy, r) { ring(cx, cy, r, Math.max(1.6, r * .022)); if (r > 60) ring(cx, cy, r * .925, Math.max(1.2, r * .008)); letter(cx, cy, r * 1.22); }
  var DRAW = {
    box: function (w, h) { mark(w / 2, h * .35, w * .25); txt(brand, SERIF, fit(brand, SERIF, 146, w * .8), w / 2, h * .665, 'center', -1); },
    sheet: function (w, h) {
      var c = w / 2, y = h * .40, r = w * .215; txt('Logo sheet', SERIF, 58, 52, 98, 'left');
      [-1, 1].forEach(function (k) { line(c + k * r - 1, y - r * 1.42, 2, r * 2.84, .38); line(c - r * 1.62, y + k * r - 1, r * 3.24, 2, .38); }); mark(c, y, r);
      txt(brand, SERIF, fit(brand, SERIF, 50, w * .7), c, h * .665, 'center'); line(52, h * .745, w - 104, 2, .3); txt('Aa', SERIF, 92, 50, h - 62, 'left');
    },
    phone: function (w, h) {
      mark(62, 108, 32); txt(brand, SANS, fit(brand, SANS, 34, w - 136), 110, 120); line(0, 168, w, 2, .25);
      mark(w / 2, h * .46, w * .3); txt(brand, SERIF, fit(brand, SERIF, 50, w * .8), w / 2, h * .725, 'center');
      x.globalAlpha = .9; x.lineWidth = 2.5; x.strokeRect(34, h - 132, w - 68, 70); x.globalAlpha = 1; txt('Follow', SANS, 32, w / 2, h - 86, 'center');
    },
    icon: function (w, h) { letter(w / 2, h / 2, w * .74); },
    card: function (w, h) { mark(82, h / 2, 48); txt(brand, SERIF, fit(brand, SERIF, 56, w - 190), 156, h / 2 + 17); },
    guide: function (w, h) { txt('Brand', SERIF, 70, 26, 84); txt('guide', ITAL, 70, 26, 150); line(26, h - 84, w - 52, 2, .5); txt('8 pages', SANS, 34, 26, h - 34); },
    post0: function (w, h) { mark(w / 2, h / 2, w * .3); },
    post1: function (w, h) { txt('Now', SERIF, 62, w / 2, h * .46, 'center'); txt('open', ITAL, 62, w / 2, h * .75, 'center'); },
    post2: function (w, h) { txt('Hello', ITAL, 72, w / 2, h * .6, 'center'); }
  }; DRAW.sheet0 = DRAW.sheet;

  /* ---------- WebGL: 1 rectangle, 1 shader ---------- */
  var VS = 'attribute vec2 p;varying vec2 q;uniform vec4 view;void main(){q=view.xy+vec2(p.x,1.-p.y)*view.zw;gl_Position=vec4(p*2.-1.,0,1);}';
  var FS = '#extension GL_OES_standard_derivatives:enable\nprecision highp float;varying vec2 q;uniform sampler2D s0,k0,s1,k1,ink;uniform mat3 M[' + N + '];uniform vec4 R[' + N + '];uniform vec2 T[' + N + '];uniform vec3 tier;uniform float lit,seed;' +
    'vec3 one(sampler2D s,sampler2D k,float t){vec3 a=texture2D(s,q).rgb;for(int i=0;i<' + N + ';i++){if(t<T[i].x-.5||t>T[i].y+.5)continue;vec3 h=M[i]*vec3(q,1.);vec2 u=h.xy/h.z;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)continue;' +
    'vec2 c=(R[i].xy+u*R[i].zw)/' + A + '.;float m=texture2D(ink,c).r,e=texture2D(ink,c-vec2(.0011)).r-texture2D(ink,c+vec2(.0011)).r;' +
    'vec3 b=texture2D(k,vec2((q.x-.5)/.5,(q.y-.1)/.65)).rgb;float gold=smoothstep(.04,.16,b.r-b.b);float w=exp(-pow((u.x*.8+u.y*.5-lit)*3.2,2.));float y=max(b.r,.001);b*=mix(1.,(.52+.48*y)/y,gold*.75);b*=1.+gold*(.2+.34*w);b+=gold*w*vec3(.10,.085,.06);' +
    'a*=1.-.35*gold*max(e,0.)*(1.-m);return mix(a,b,m);}return a;}' +
    'void main(){vec3 c=one(s1,k1,tier.y);if(tier.z<1.)c=mix(one(s0,k0,tier.x),c,tier.z);float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+seed)*43758.5453);gl_FragColor=vec4(c+(n-.5)*.012,1.);}';
  FS = FS.replace('#extension GL_OES_standard_derivatives:enable\n', '');
  function sh(t, s) { var h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) { if (window.console) console.warn(gl.getShaderInfoLog(h)); return null; } return h; }
  var P = gl.createProgram(), v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS); if (!v || !f) return null;
  gl.attachShader(P, v); gl.attachShader(P, f); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return null; gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(P, 'p'), 2, gl.FLOAT, false, 0, 0);
  function u(n) { return gl.getUniformLocation(P, n); }
  ['s0', 'k0', 's1', 'k1', 'ink'].forEach(function (n, i) { gl.uniform1i(u(n), i); });
  FACES.forEach(function (c, i) { var m = c.m; gl.uniformMatrix3fv(u('M[' + i + ']'), false, [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]); gl.uniform4fv(u('R[' + i + ']'), c.r); gl.uniform2f(u('T[' + i + ']'), c.a, c.b); });
  var uv = u('view'), ut = u('tier'), ul = u('lit'), af = gl.getExtension('EXT_texture_filter_anisotropic');
  function tex(src, mip) { var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) { gl.generateMipmap(gl.TEXTURE_2D); if (af) gl.texParameterf(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, 4); } return t; }
  function bind(unit, t) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); }
  var inkT;
  function paint() {
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, A, A); x.fillStyle = x.strokeStyle = '#fff'; x.textBaseline = 'alphabetic';
    FACES.forEach(function (c) { if (c.k === 'sheet0') return; x.save(); x.beginPath(); x.rect(c.r[0], c.r[1], c.r[2], c.r[3]); x.clip(); x.translate(c.r[0], c.r[1]); DRAW[c.k](c.r[2], c.r[3]); x.restore(); });
    if (inkT) gl.deleteTexture(inkT); inkT = tex(atlas, true);
  }

  /* ---------- state ---------- */
  var sets = {}, from = o.tier, to = o.tier, mix = 1, lit = -.6, want = .35, sweep = 0, dirty = false, run = false, last = 0, live = true;
  function load(n, done) {
    if (sets[n]) { if (sets[n].ok) done(); else sets[n].q.push(done); return; }
    var s = sets[n] = { q: [done] }, left = 2;
    ['set', 'ink'].forEach(function (k) { var i = new Image(); i.onload = function () { s[k] = tex(i); if (!--left) { s.ok = true; s.q.forEach(function (f) { f(); }); } }; i.src = o.base + k + '-' + n + '.webp?v=' + o.v; });
  }
  function draw() {
    var a = sets[from], b = sets[to]; if (!a || !b || !a.ok || !b.ok) return;
    bind(0, a.set); bind(1, a.ink); bind(2, b.set); bind(3, b.ink); bind(4, inkT); var e = mix * mix * (3 - 2 * mix);
    gl.uniform3f(ut, from, to, e); gl.uniform1f(ul, lit); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  function loop(t) {
    var dt = Math.min(.05, (t - last) / 1000 || 0), busy = false; last = t;
    if (mix < 1) { mix = Math.min(1, mix + dt / .95); busy = true; }
    if (Math.abs(want - lit) > .002) { lit += (want - lit) * (1 - Math.exp(-dt * 2.2)); busy = true; }
    draw(); if (busy && live) requestAnimationFrame(loop); else run = false;
  }
  function go() { if (run || !live) return; run = true; last = performance.now(); requestAnimationFrame(loop); }
  function size(w, h, wide, dpr) {
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); gl.viewport(0, 0, cv.width, cv.height);
    /* desktop: the same crop as the still picture (object-fit: cover, 100% 56%). Phone: the set fills the width */
    var W = wide ? Math.max(w, h / RATIO) : Math.max(w, Math.min(w / .53, h / (.44 * RATIO) * 1)), H = W * RATIO, l, t;
    if (wide) { l = (W - w) / W; t = (H - h) * .56 / H; } else { l = Math.min(1 - w / W, .7365 - w / W / 2); t = Math.max(0, Math.min(1 - h / H, .455 - h / H / 2)); }
    gl.uniform4f(uv, l, t, w / W, h / H); draw(); go();
  }
  paint();
  load(o.tier, function () { go(); o.ready(); });
  return {
    size: size,
    tier: function (n, now) { load(n, function () { if (n === to) return; from = mix < .5 ? from : to; to = n; mix = now ? 1 : 0; go(); }); },
    warm: function () { [0, 1, 2].forEach(function (n) { load(n, function () {}); }); },
    name: function (s) { brand = s || 'Your brand'; paint(); go(); },
    light: function (k, now) { want = k; if (now) lit = k; go(); },
    pause: function (p) { live = !p; if (live) go(); else run = false; }
  };
}
