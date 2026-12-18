(function () {
  var $ = function (q, r) { return [].slice.call((r || document).querySelectorAll(q)); }, g = function (i) { return document.getElementById(i); };
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* no lone word on a last line: the last two words of every text block are joined by a no-break space, and a hyphen in the last word cannot break either */
  $('h1,h2,h3,h4,p,li,blockquote,figcaption,summary,dd,label>span,small,b,.of span,.pd,.legal span,.foot nav a').forEach(function (e) {
    var w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), t = [], n; while ((n = w.nextNode())) if (n.data.trim() && !n.parentNode.closest('svg')) t.push(n);
    for (var i = t.length - 1; i >= 0; i--) { var d = t[i].data.replace(/\s+$/, ''), k = d.search(/\s+\S+$/); if (k > 0 || (k === 0 && i < t.length - 1)) { t[i].data = d.slice(0, k) + '\u00a0' + d.slice(k).replace(/^\s+/, '').replace(/-/g, '\u2011') + t[i].data.slice(d.length); return; } if (/\s$/.test(t[i - 1] ? t[i - 1].data : '')) { t[i - 1].data = t[i - 1].data.replace(/\s+$/, '\u00a0'); return; } if (i < t.length - 1 || d.indexOf(' ') < 0) return; }
  });

  /* shop or brand: the switches move together; a button elsewhere opens the matching form */
  function side(v, only) { (only ? [only] : $('.sd')).forEach(function (s) { s.dataset.v = v; $('.sw button', s).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.side === v); }); }); }
  $('.sw button').forEach(function (b) { b.onclick = function () { side(b.dataset.side); }; });
  $('[data-go]').forEach(function (a) { a.addEventListener('click', function () { side(a.dataset.go, g('contact')); }); });

  /* calculator */
  function rm(n, d) { return 'RM' + n.toLocaleString('en-MY', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }
  function calc() {
    $('.rg input').forEach(function (i) { i.style.setProperty('--v', (i.value - i.min) / (i.max - i.min) * 100 + '%'); });
    var o = +g('c-or').value, c = +g('c-ct').value, p = +g('c-cp').value, l = +g('b-ld').value, r = +g('b-pr').value, v = +g('b-cv').value, n = Math.round(l * v / 100);
    g('c-or-o').textContent = o.toLocaleString('en-MY'); g('c-ct-o').textContent = c + '%'; g('c-cp-o').textContent = rm(p, 2); g('c-e').textContent = rm(Math.round(o * c / 100 * p));
    g('b-ld-o').textContent = l.toLocaleString('en-MY'); g('b-pr-o').textContent = rm(r); g('b-cv-o').textContent = v + '%'; g('b-e').textContent = rm(l * r);
    g('b-n').textContent = n ? 'for about ' + n + ' new customer' + (n > 1 ? 's' : '') : 'for ' + l + ' leads';
  }
  $('.rg input').forEach(function (i) { i.oninput = calc; }); calc();

  /* the preview phone shows the website as it is typed */
  var pn = g('pv-n'), pi = document.querySelector('.gf input');
  pi.addEventListener('input', function () { pn.textContent = pi.value.trim().replace(/^https?:\/\//i, '').replace(/\/.*$/, '') || 'yourshop.com.my'; });

  /* forms: a demo, so nothing is sent */
  $('.fm').forEach(function (f) { f.onsubmit = function (e) { e.preventDefault(); var p = document.createElement('p'); p.className = 'done'; p.setAttribute('role', 'status'); p.textContent = f.dataset.ok; f.replaceChildren(p); }; });

  var hd = g('hd'), mn = document.querySelector('.mn');
  mn.onclick = function () { mn.setAttribute('aria-expanded', hd.classList.toggle('open')); };
  $('#nav a').forEach(function (a) { a.addEventListener('click', function () { hd.classList.remove('open'); mn.setAttribute('aria-expanded', false); }); });

  /* parallax: everything eases towards the scroll and the mouse.
     data-s: hero layers, data-p: layers further down, data-x: the logo row */
  var S = $('[data-s]'), P = $('[data-p]'), X = document.querySelector('[data-x]'), hero = g('top'), gift = document.querySelector('.gift'), st = g('stake'), says = $('.say'), pv = document.querySelector('.pv');
  var y = scrollY, mx = 0, my = 0, tx = 0, ty = 0, M = [], vh, vw, xT, hH, run = false;
  function top(e) { var t = 0; while (e) { t += e.offsetTop; e = e.offsetParent; } return t; }
  function measure() { vh = innerHeight; vw = innerWidth; M = P.map(function (e) { var s = e.closest('section'); return top(s) + s.offsetHeight / 2; }); xT = top(X); hH = hero.offsetHeight; }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function paint() {
    var k = vw < 861 ? .5 : 1;
    if (y < hH * 1.1) {
      S.forEach(function (e) { e.style.setProperty('--y', (y * e.dataset.s + my * e.dataset.m * .6 * k).toFixed(1) + 'px'); e.style.setProperty('--x', (mx * e.dataset.m * k).toFixed(1) + 'px'); });
      /* the box opens as the loading screen lifts, then a little more with the scroll */
      var t = cl((performance.now() - 1950) / 1300), o = .9 * (1 - Math.pow(1 - t, 3)) + .22 * cl(y / (hH * .6)); gift.style.setProperty('--o', o.toFixed(3)); gift.classList.toggle('up', o > .55);
    }
    P.forEach(function (e, i) { var d = y + vh / 2 - M[i]; if (Math.abs(d) < vh * 1.8) e.style.setProperty('--y', (d * e.dataset.p * k).toFixed(1) + 'px'); });
    X.style.setProperty('--x', ((y + vh - xT) * X.dataset.x * 2).toFixed(1) + 'px');
    /* the phone scenes turn with the mouse, and near cards move more than far ones */
    [st, pv].forEach(function (e) { e.style.setProperty('--mx', mx.toFixed(3)); e.style.setProperty('--my', my.toFixed(3)); });
  }

  /* the phone scene plays by itself while it is on screen: four steps, about 9 seconds in all, then again from the start.
     The empty page is the shortest step, so the gift arrives quickly. D: how long each step lasts.
     --q sways the phone and the loop, --g carries the blurred gifts up, --f and --w bring the gift cards out */
  var D = [1600, 2300, 2700, 2600], B = [0, 1600, 3900, 6600], T = 9200, t0 = 0, last = 0, play = false, dots = $('.sd4 button');
  function ease(v) { v = cl(v); return v * v * (3 - 2 * v); }
  function scene() {
    var r = t0 / T, n = t0 < B[1] ? 0 : t0 < B[2] ? 1 : t0 < B[3] ? 2 : 3, t = (n + (t0 - B[n]) / D[n]) / 4;
    st.style.setProperty('--q', (.5 - .5 * Math.cos(r * 2 * Math.PI)).toFixed(4)); st.style.setProperty('--g', r.toFixed(4));
    st.style.setProperty('--f', (ease((t - .505) / .05) * (1 - ease((t - .725) / .03))).toFixed(3)); st.style.setProperty('--w', cl((t - .505) / .25).toFixed(3));
    dots.forEach(function (d, i) { d.style.setProperty('--d', cl(t * 4 - i).toFixed(3)); });
    if (String(n) !== st.dataset.st) { st.dataset.st = n; says.forEach(function (s, i) { s.classList.toggle('on', i === n); }); dots.forEach(function (d, i) { if (i === n) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); }); }
  }
  function step(now) { if (!play) return; t0 = (t0 + Math.min(now - last, 100)) % T; last = now; scene(); requestAnimationFrame(step); }
  dots.forEach(function (d, i) { d.onclick = function () { t0 = B[i] + 20; scene(); }; });
  if (!reduce) new IntersectionObserver(function (e) { var v = e[e.length - 1].isIntersecting; if (v && !play) { play = true; last = performance.now(); requestAnimationFrame(step); } else if (!v) play = false; }, { threshold: .35 }).observe(st);

  function tick() {
    if (Math.abs(scrollY - y) > vh * 2) y = scrollY; else y += (scrollY - y) * .14;
    mx += (tx - mx) * .07; my += (ty - my) * .07; paint();
    if (performance.now() < 3400 || Math.abs(scrollY - y) + (Math.abs(tx - mx) + Math.abs(ty - my)) * 50 > .2) requestAnimationFrame(tick); else run = false;
  }
  function go() { hd.classList.toggle('on', scrollY > 20); if (!run && !reduce) { run = true; requestAnimationFrame(tick); } }
  measure();
  if (reduce) { st.dataset.st = 1; gift.style.setProperty('--o', .9); gift.classList.add('up'); } else paint();
  addEventListener('scroll', go, { passive: true });
  if (window.ResizeObserver) new ResizeObserver(function () { measure(); go(); }).observe(document.body);
  addEventListener('resize', function () { measure(); go(); });
  if (matchMedia('(hover:hover)').matches) addEventListener('mousemove', function (e) { tx = e.clientX / vw * 2 - 1; ty = e.clientY / vh * 2 - 1; go(); }, { passive: true });
  go();
})();

/* the Brand Method ribbon */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var cv=document.getElementById('ribCv'),fb=document.querySelector('.ribbon-fb'),ctx;
  try{ctx=cv&&cv.getContext('2d');}catch(e){}
  if(!ctx){if(cv)cv.style.display='none';if(fb)fb.hidden=false;return;}
  var W=460,H=110,dpr=Math.min(devicePixelRatio||1,2),X0=40,X1=420,BH=32,BY=40,running=false,looping=false,t=0;
  cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
  var SEGS=[{t:'DEMO BY',sp:3.6,gap:8},{star:true,w:13,gap:9},{t:'BRAND',sp:3.6},{t:'METHOD.CO',sp:3.6}],G=null;
  function build(){G=[];SEGS.forEach(function(s){if(s.star){G.push({star:true,w:s.w});if(s.gap)G.push({gap:s.gap});return;}ctx.font='600 12px "Hanken Grotesk",sans-serif';for(var i=0;i<s.t.length;i++){var ch=s.t[i];if(ch===' '){G.push({gap:6.5});continue;}G.push({ch:ch,w:ctx.measureText(ch).width+s.sp});}if(s.gap)G.push({gap:s.gap});});}
  function wave(x,tt){return 4*Math.sin(x*0.0135+tt*0.0011)+2.4*Math.sin(x*0.029-tt*0.00068)+1.2*Math.sin(x*0.055+tt*0.0016);}
  function slope(x,tt){return (wave(x+2,tt)-wave(x-2,tt))/4;}
  function shade(p){var r=Math.round(18+68*p),g=Math.round(28+88*p),b=Math.round(158+97*p);return 'rgb('+r+','+g+','+b+')';}
  function tail(xe,dir,tt){var y=BY+wave(xe,tt)*0.7+9,x2=xe-dir*40;ctx.beginPath();ctx.moveTo(xe,y);ctx.lineTo(x2,y+7);ctx.lineTo(x2+dir*13,y+7+BH/2);ctx.lineTo(x2,y+7+BH);ctx.lineTo(xe,y+BH);ctx.closePath();ctx.fillStyle='#101C96';ctx.fill();ctx.fillStyle='rgba(0,0,0,.22)';ctx.fill();}
  function draw(tt){if(!G)build();ctx.clearRect(0,0,W,H);tail(X0+6,1,tt);tail(X1-6,-1,tt);
    for(var x=X0;x<=X1;x+=2){var y=BY+wave(x,tt),s=slope(x,tt),p=Math.max(0,Math.min(1,0.52+s*5.5+0.14*Math.sin(x*0.006-tt*0.00042)));ctx.fillStyle=shade(p);ctx.fillRect(x-1,y,2.4,BH);}
    ctx.textAlign='left';ctx.textBaseline='middle';var total=0;G.forEach(function(g){total+=g.w||g.gap||0;});var xs=(X0+X1)/2-total/2;
    G.forEach(function(g){if(g.gap){xs+=g.gap;return;}var cx=xs+(g.w||0)/2,y=BY+wave(cx,tt)+BH/2+0.5,a=Math.atan(slope(cx,tt));ctx.save();ctx.translate(cx,y);ctx.rotate(a);
      if(g.star){ctx.strokeStyle='rgba(255,255,255,.97)';ctx.lineWidth=1.5;ctx.lineCap='round';for(var sp=0;sp<4;sp++){var an=sp*Math.PI/4;ctx.beginPath();ctx.moveTo(-Math.cos(an)*4.6,-Math.sin(an)*4.6);ctx.lineTo(Math.cos(an)*4.6,Math.sin(an)*4.6);ctx.stroke();}}
      else{ctx.font='600 12px "Hanken Grotesk",sans-serif';ctx.fillStyle='rgba(2,8,40,.4)';ctx.fillText(g.ch,-((g.w||0)/2)+0.7,1.1);ctx.fillStyle='#fff';ctx.fillText(g.ch,-((g.w||0)/2),0);}
      ctx.restore();xs+=g.w||0;});}
  function frame(){if(!running){looping=false;return;}looping=true;t+=16;draw(t);requestAnimationFrame(frame);}
  draw(0);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){G=null;draw(t);});
  if(reduce)return;
  if(window.IntersectionObserver){new IntersectionObserver(function(es){es.forEach(function(en){running=en.isIntersecting;if(running&&!looping)requestAnimationFrame(frame);});}).observe(cv);}else{running=true;requestAnimationFrame(frame);}
})();

/* form lists open downward: when a list would run past the bottom of the window, the page first scrolls up just enough to make room under the field */
document.querySelectorAll('.fd select').forEach(function (s) {
  function room() {
    var r = s.getBoundingClientRect(), need = r.bottom + 8 + s.options.length * 48 + 24 - innerHeight;
    if (need > 0) scrollBy({ top: need, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  s.addEventListener('pointerdown', room);
  s.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown' || e.key === 'ArrowUp') room(); });
});

/* the falling confetti stops at the bottom of the navy "Your customer just paid" section */
(function () {
  var c = document.querySelector('.cfx'), st = document.getElementById('stake');
  if (!c || !st) return;
  var fit = function () { c.style.height = (st.getBoundingClientRect().bottom - c.getBoundingClientRect().top) + 'px'; };
  fit(); addEventListener('load', fit); addEventListener('resize', fit);
  if (window.ResizeObserver) new ResizeObserver(fit).observe(document.body);
})();
