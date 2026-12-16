/* Site-wide 11 Dec 2026. Written by hand; tools/site-1211.py links it into index.html.

   1. Same size on every screen (Bazil: "remember the whole website need to have the same size", "1k, 2k, 4k, 8k").
      The head script bm-fit-1211 zooms the whole page with the width above 1600 px (the same base as the sales pages, so
      the shared nav is the same size everywhere). Zoom also multiplies vw and vh, so anything sized by the window would
      grow twice. This script rewrites every vw and vh in the site's styles to divide the zoom back out
      (4vw becomes calc(4 * var(--bvw)), and --bvw is 1vw / zoom), and moves the width breakpoints with the zoom so a
      2560 screen gets exactly the 1600 layout, larger. Nothing runs below 1601 px.
   2. Search and the members sign-in can be opened from other pages: ?find=1 and ?ss=1 (the nav on the sales pages).
   3. html.bm-attop while the page is at the top (the Culture page keeps its blue under the nav there). */
(function () {
  var d = document.documentElement;

  /* ---------- 1. the fit ---------- */
  var RE = /(-?(?:\d+\.?\d*|\.\d+))(dvw|svw|lvw|vw|dvh|svh|lvh|vh|vmin|vmax)(?![\w-])/g;
  var HAS = /\d(?:dvw|svw|lvw|vw|dvh|svh|lvh|vh|vmin|vmax)(?![\w-])/;
  function unit(u) { return u === 'vmin' ? '--bvmin' : u === 'vmax' ? '--bvmax' : (u.charAt(u.length - 1) === 'w' ? '--bvw' : '--bvh'); }
  function conv(v) { return v.replace(RE, function (m, n, u) { return 'calc(' + n + ' * var(' + unit(u) + '))'; }); }
  function fixStyle(st) {
    if (!st) return;
    for (var i = 0; i < st.length; i++) {
      var p = st[i], v = st.getPropertyValue(p);
      if (p.lastIndexOf('--bv', 0) === 0) continue;   /* the units themselves: converting them would make them point at themselves */
      if (v && HAS.test(v) && v.indexOf('var(--bv') < 0 && v.indexOf('--bm-fit') < 0) { try { st.setProperty(p, conv(v), st.getPropertyPriority(p)); } catch (e) {} }
    }
  }
  var MQ = [], seen = typeof WeakSet === 'function' ? new WeakSet() : null;
  function walk(rules) {
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      if (r.type === 1) { fixStyle(r.style); if (r.cssRules && r.cssRules.length) walk(r.cssRules); }
      else if (r.type === 4) { if (/width|height/.test(r.media.mediaText)) MQ.push([r, r.media.mediaText]); walk(r.cssRules); }
      else if (r.type === 7) { for (var k = 0; k < r.cssRules.length; k++) fixStyle(r.cssRules[k].style); }
      else if (r.cssRules) walk(r.cssRules);
    }
  }
  function doSheet(sh) {
    if (!sh || (seen && seen.has(sh))) return;
    var rules; try { rules = sh.cssRules; } catch (e) { return; }   /* fonts from other sites: nothing to fix */
    if (seen) seen.add(sh);
    walk(rules);
  }
  function scaleMQ(t, z) {
    return t.replace(/\(([^()]*(?:width|height)[^()]*)\)/g, function (m, inner) {
      if (/aspect|device|resolution/.test(inner)) return m;
      return '(' + inner.replace(/(\d*\.?\d+)(px|em|rem)/g, function (mm, n, u) { return (parseFloat(n) * (u === 'px' ? 1 : 16) * z).toFixed(2) + 'px'; }) + ')';
    });
  }
  var lastZ = 1, converted = false;
  function mq(z) {
    if (z === lastZ) return;
    for (var i = 0; i < MQ.length; i++) { try { MQ[i][0].media.mediaText = z > 1 ? scaleMQ(MQ[i][1], z) : MQ[i][1]; } catch (e) {} }
    lastZ = z;
  }
  function inline(rootEl) {
    var list = (rootEl || d).querySelectorAll('[style]');
    for (var i = 0; i < list.length; i++) if (HAS.test(list[i].getAttribute('style') || '')) fixStyle(list[i].style);
  }
  function convertAll() {
    if (converted) return; converted = true;
    var t0 = performance.now();
    for (var i = 0; i < document.styleSheets.length; i++) doSheet(document.styleSheets[i]);
    inline();
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        [].forEach.call(m.addedNodes, function (n) {
          if (n.nodeType !== 1) return;
          if (n.tagName === 'STYLE') doSheet(n.sheet);
          else if (n.tagName === 'LINK' && n.rel === 'stylesheet') n.addEventListener('load', function () { doSheet(n.sheet); mqAgain(); });
          if (n.hasAttribute && n.hasAttribute('style') && HAS.test(n.getAttribute('style'))) fixStyle(n.style);
          if (n.querySelectorAll) inline(n);
        });
      });
      mqAgain();
    }).observe(d, { childList: true, subtree: true });
    window.__bmFitMs = Math.round(performance.now() - t0);
  }
  function mqAgain() { var z = window.__bmZ || 1; lastZ = -1; mq(z); }
  window.__bmFitMQ = function (z) {
    if (z > 1) convertAll();
    if (converted) mq(z);
  };
  if ((window.__bmZ || 1) > 1) { convertAll(); mq(window.__bmZ); }
  d.classList.remove('bm-fitting');

  /* ---------- 2. search and members from other pages ---------- */
  var q = location.search;
  if (/[?&](find|ss)=1/.test(q)) {
    var which = /[?&]find=1/.test(q) ? '#bmxSearchBtn' : '[data-ss-open]';
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
    setTimeout(function () { var b = document.querySelector(which); if (b) b.click(); }, 600);
  }

  /* ---------- 3. at the top ---------- */
  function top() { d.classList.toggle('bm-attop', (window.scrollY || 0) < 8); }
  addEventListener('scroll', top, { passive: true });
  addEventListener('hashchange', function () { setTimeout(top, 60); });
  top();

  /* ---------- 7. sales pages: "E-Commerce" never breaks at its hyphen (the main site gets the same span from
     tools/site-1211.py; the sales pages are generated elsewhere, so it is done here) ---------- */
  (function () {
    function wrap() {
      var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, hit = [];
      while ((n = tw.nextNode())) {
        if (n.data.indexOf('E-Commerce') < 0) continue;
        var pe = n.parentElement;
        if (!pe || pe.closest('script,style,textarea,.bm-nw')) continue;
        hit.push(n);
      }
      hit.forEach(function (t) {
        var parts = t.data.split('E-Commerce'), f = document.createDocumentFragment();
        parts.forEach(function (s, i) {
          if (s) f.appendChild(document.createTextNode(s));
          if (i < parts.length - 1) { var sp = document.createElement('span'); sp.className = 'bm-nw'; sp.textContent = 'E-Commerce'; f.appendChild(sp); }
        });
        t.parentNode.replaceChild(f, t);
      });
    }
    if (document.body && document.body.classList.contains('bml')) {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wrap); else wrap();
    }
  })();

  /* ---------- 8. the 14 px floor at run time (house rule: no text under 14 px, sentences 15 px). The FLOOR block that
     tools/font-floor-1211.py writes into site-1211.css raises nearly all small text; this catches the rest (fluid
     sizes, text added later). It only ever raises text, never lowers it, and starts again on resize. ---------- */
  (function () {
    var SKIP = 'script,style,svg,noscript,textarea,[aria-hidden=true],.nav-tag,.bmws,[class^=bmws],.bm-keep-size';
    var SENT = /^(P|LI|DD|BLOCKQUOTE|FIGCAPTION)$/;
    function roots() { var r = [document], sn = document.getElementById('bmSiteNav'); if (sn && sn.shadowRoot) r.push(sn.shadowRoot); return r; }
    function hasText(e) { for (var n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.data.trim()) return true; return false; }
    function lift(list) {
      for (var i = 0; i < list.length; i++) {
        var e = list[i];
        if (!hasText(e) || e.closest(SKIP)) continue;
        var f = SENT.test(e.tagName) ? 15 : 14;
        if (parseFloat(getComputedStyle(e).fontSize) < f - 0.01) { e.style.setProperty('font-size', f + 'px', 'important'); e.setAttribute('data-bmf', ''); }
      }
    }
    function all() {
      if (!document.body || document.body.classList.contains('bm-nofloor')) return;
      roots().forEach(function (R) {
        [].forEach.call(R.querySelectorAll('[data-bmf]'), function (e) { e.style.removeProperty('font-size'); e.removeAttribute('data-bmf'); });
        lift(R.querySelectorAll('body *, .bm-body *'));
      });
    }
    var tid = 0, queued = [];
    function soon() { clearTimeout(tid); tid = setTimeout(all, 250); }
    function start() {
      all();
      addEventListener('resize', soon);
      new MutationObserver(function (ms) {
        ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) queued.push(n); }); });
        if (queued.length === 1) requestAnimationFrame(function () {
          var q = queued; queued = [];
          if (document.body.classList.contains('bm-nofloor')) return;
          q.forEach(function (n) { if (n.isConnected) { lift([n]); lift(n.querySelectorAll('*')); } });
        });
      }).observe(document.body, { childList: true, subtree: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  })();

  /* ---------- 4. case pages: "About the project" sits on the Back to work line and scrolls with the page ---------- */
  function about() {
    document.querySelectorAll('.wk6-case > .wk6-about').forEach(function (a) {
      var h = a.parentElement.querySelector('.wk6-chead .section-inner');
      if (h) { h.insertBefore(a, h.firstChild); a.style.setProperty('--wk6-ab-r', getComputedStyle(h).paddingRight); }
    });
  }
  about();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', about);

  /* ---------- 6. the floating chat and WhatsApp buttons step aside when they would cover a small control
     (the Work search, filter chips, a button or a link in the text); large card links do not count ---------- */
  (function () {
    var CTRL = 'a,button,input,select,textarea,label,[role=button],[role=tab]', OWN = '.bmc,#floatActions,#nav,#navMobile', q = false;
    function check() {
      q = false;
      var hit = false, fabs = document.querySelectorAll('.bmc:not(.is-open) .bmc-launch, #floatActions .fab');
      for (var k = 0; k < fabs.length && !hit; k++) {
        var r = fabs[k].getBoundingClientRect(); if (!r.width) continue;
        var pts = [[r.left + r.width / 2, r.top + r.height / 2], [r.left + 6, r.top + 6], [r.right - 6, r.top + 6], [r.left + 6, r.bottom - 6], [r.right - 6, r.bottom - 6]];
        for (var i = 0; i < pts.length && !hit; i++) {
          var st = document.elementsFromPoint(pts[i][0], pts[i][1]);
          for (var j = 0; j < st.length; j++) {
            if (st[j].closest(OWN)) continue;
            var c = st[j].closest(CTRL);
            if (c && !c.closest(OWN)) { var b = c.getBoundingClientRect(); if (b.width < 420 && b.height < 120) hit = true; }
            break;
          }
        }
      }
      document.documentElement.classList.toggle('bm-fab-aside', hit);
    }
    function later() { if (!q) { q = true; requestAnimationFrame(check); } }
    addEventListener('scroll', later, { passive: true }); addEventListener('resize', later);
    addEventListener('hashchange', function () { setTimeout(check, 400); });
    setTimeout(check, 800); setTimeout(check, 2500);
  })();

  /* ---------- 5. Pricing: one scroll. The pricing frame is pinned under the site nav and the page's own scroll
     drives the frame's scroll, so there is one scrollbar, the site footer still follows, and the frame's own
     scripts (which listen to their own window scrolling) keep working. ---------- */
  (function () {
    var pg = document.getElementById('pg-pricing'); if (!pg) return;
    var f = pg.querySelector('.bmx-pf-frame'), box = f && f.parentElement; if (!f || !box) return;
    var H = 0, hooked = null, upAt = 0, I = 'instant', CSS = 'html{overflow-y:hidden!important;scrollbar-width:none}html::-webkit-scrollbar{display:none}' +
      '#bm-tabs,#svcnav{position:relative!important;top:auto!important;transform:none!important}' +
      /* 14 Dec 2026 (owner, on Services & Price: "whers the searc bar"): the frame's own search was hidden here on
         11 Dec. It is back, as a white pill with its word at the end of the services row. */
      '#svcnav .bm-all-menu-btn{display:none!important}' +
      '#svcnav .bm-search-btn{display:inline-flex!important;align-items:center!important;gap:8px!important;height:38px!important;padding:0 16px 0 13px!important;margin:0 0 0 10px!important;border:0!important;border-radius:999px!important;background:#fff!important;color:#0B0D1A!important;font:600 14px/1 Inter,system-ui,sans-serif!important;box-shadow:0 1px 2px rgba(15,18,40,.08),0 8px 18px -12px rgba(15,18,40,.35)!important}' +
      '#svcnav .bm-search-btn .bsb-txt{display:inline!important;font:inherit!important;color:inherit!important}' +
      '#svcnav .bm-search-btn svg{width:16px!important;height:16px!important;flex:none!important;color:#2536F5!important}' +
      '#svcnav .bm-search-btn:hover{box-shadow:0 1px 2px rgba(15,18,40,.1),0 12px 22px -12px rgba(37,54,245,.45)!important}' +
      '.bm-kind-h .bm-kh{color:rgba(255,255,255,.86)!important}';
    function fw() { try { var w = f.contentWindow; return w && /services\.html/.test(w.location.href) && w.document.body ? w : null; } catch (e) { return null; } }
    function on() { return pg.classList.contains('on'); }
    function T() { return parseFloat(getComputedStyle(f).top) || 0; }
    function start() { var r = box.getBoundingClientRect(), c = getComputedStyle(box); return r.top + window.scrollY + parseFloat(c.paddingTop) + parseFloat(c.borderTopWidth); }
    function want() { return Math.max(0, Math.min(H - f.offsetHeight, window.scrollY - (start() - T()))); }
    function size() {
      /* the frame starts right under the nav (a phone rule pads every first section by 92 px) */
      var nav = document.getElementById('nav'), nb = nav ? nav.getBoundingClientRect().bottom : 0;
      box.style.setProperty('--pf-pad', Math.max(0, Math.round(nb - (box.getBoundingClientRect().top + window.scrollY))) + 'px');
      var w = fw(); if (!w) return;
      var h = w.document.documentElement.scrollHeight;
      if (Math.abs(h - H) > 1) { H = h; box.style.boxSizing = 'content-box'; box.style.height = H + 'px'; }
    }
    /* page scrolled: move the frame there at once (both pages use smooth scrolling in CSS, which would make the 2 chase) */
    function down() { var w = fw(); if (!w || !on() || performance.now() - upAt < 120) return; var s = want(); if (Math.abs(w.scrollY - s) > 1) w.scrollTo({ top: s, behavior: I }); }
    /* the frame scrolled itself (its own links, tabs and smooth scrolls): the page follows, and its echo is ignored */
    function up() { var w = fw(); if (!w || !on()) return; if (Math.abs(w.scrollY - want()) > 2) { upAt = performance.now(); window.scrollTo({ top: start() - T() + w.scrollY, behavior: I }); } }
    function hook() {
      var w = fw(); if (!w || hooked === w) return; hooked = w;
      var d = w.document, st = d.getElementById('bm-pf-one');
      if (!st) { st = d.createElement('style'); st.id = 'bm-pf-one'; st.textContent = CSS; d.head.appendChild(st); }
      /* the frame's own sticky fit writes an inline top of about -39 px with !important; here the menu is not sticky,
         so that offset pulled it over the 4 tabs above it: keep it at 0 */
      var sn = d.getElementById('svcnav');
      if (sn) { var z = function () { if (sn.style.getPropertyValue('top')) sn.style.removeProperty('top'); }; z(); new w.MutationObserver(z).observe(sn, { attributes: true, attributeFilter: ['style'] }); }
      w.addEventListener('scroll', up, { passive: true });
      if (w.ResizeObserver) new w.ResizeObserver(function () { size(); down(); }).observe(d.body);
      size(); down();
    }
    window.__bmPfGo = function (y) { var w = fw(); if (!w) return; size(); y = Math.max(0, Math.min(H - f.offsetHeight, y)); upAt = performance.now(); window.scrollTo({ top: start() - T() + y, behavior: I }); w.scrollTo({ top: y, behavior: I }); };
    f.addEventListener('load', function () { hook(); setTimeout(function () { size(); down(); }, 400); });
    addEventListener('scroll', down, { passive: true });
    addEventListener('resize', function () { setTimeout(function () { size(); down(); }, 80); });
    new MutationObserver(function () { if (on()) { hook(); size(); } }).observe(pg, { attributes: true, attributeFilter: ['class'] });
    hook();
  })();
  addEventListener('resize', function () {
    document.querySelectorAll('.wk6-chead .wk6-about').forEach(function (a) { a.style.setProperty('--wk6-ab-r', getComputedStyle(a.parentElement).paddingRight); });
  });
})();

/* 12 Dec, owner: "when I click SS 6 times I can login". Six quick clicks on the SS button or on the SS badge in the
   members panel (gaps under 1.5 s) sign this browser in, the same as a right key: Special Promo shows in the menu */
(function () {
  var n = 0, t = 0, root = document.documentElement;
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest && e.target.closest('#ssBtn, #ssModal .ss-badge');
    if (!el) return;
    var now = Date.now(); n = (now - t < 1500) ? n + 1 : 1; t = now;
    if (n < 6) return;
    n = 0;
    try { localStorage.setItem('bm.ss', 'ae585e12760826ee'); } catch (x) {}
    root.classList.add('ss-in');
    var m = document.getElementById('ssMsg');
    if (m) { m.classList.remove('err'); m.textContent = 'Signed in. Special Promo is now in the menu.'; m.classList.add('show', 'ok'); }
    setTimeout(function () { var md = document.getElementById('ssModal'); if (md && md.classList.contains('open')) { md.classList.remove('open'); root.style.overflow = ''; } }, 1100);
  }, true);
})();
