/* The site nav on pages outside index.html (11 Dec 2026, Bazil: "just have the same navigation bar for every page").
   The markup and styles are the main site's own, copied by tools/site-nav/build_sitenav.py into the shadow root of
   #bmSiteNav; this script gives the bar the main site's behaviour:
   menus open on hover or click (the word goes to its page, the chevron opens the menu), the phone menu, the Special
   Promo menu for signed-in members, search and the members button hand over to the main site. */
(function () {
  var host = document.getElementById('bmSiteNav');
  if (!host || host.__bm) return;
  host.__bm = 1;
  var root = host.shadowRoot;
  if (!root) {   /* no declarative shadow DOM: attach it from the template */
    var tpl = host.querySelector('template');
    if (!tpl) return;
    root = host.attachShadow({ mode: 'open' });
    root.appendChild(tpl.content.cloneNode(true));
    tpl.parentNode.removeChild(tpl);
  }
  var up = host.getAttribute('data-up') || '../';
  var nav = root.getElementById('nav');
  if (!nav) return;
  nav.classList.add('scrolled');   /* the light bar, as on the main site's light pages */

  /* members: the same check as the main site's head */
  /* 12 Dec: on the owner's own workspace (localhost) Special Promo always shows; the public site keeps the SS sign-in */
  try { if (localStorage.getItem('bm.ss') === 'ae585e12760826ee' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) host.classList.add('ss-in'); } catch (e) {}

  /* the bar is fixed: the host keeps its height in the page */
  /* the bar is fixed: the host keeps its height in the page. An admin bar (.bmws), if one is on the page, sits above it */
  /* 11 Dec: a page that opens with the dark film banner runs it up behind the bar, and the bar is clear over it as on the
     main site's home page (owner: "banners should be to the top like home page"); past the banner it turns light again */
  var film = (function () {
    var m = document.querySelector('main'), f = m && m.firstElementChild;
    while (f && !f.offsetHeight) f = f.nextElementSibling;
    return f && f.classList.contains('bml-hero--film') ? f : null;
  })();
  if (film) document.documentElement.classList.add('bm-film-top');
  function size() {
    var bar = document.querySelector('.bmws'), bh = 0, fixed = false;
    if (bar && getComputedStyle(bar).display !== 'none') { bh = bar.offsetHeight; fixed = /fixed|sticky/.test(getComputedStyle(bar).position); }
    host.style.setProperty('--bmx-bar', bh + 'px');
    /* the page already pads its body for a fixed admin bar: count only what it does not (the 66 px white gap, 11 Dec) */
    var extra = fixed ? Math.max(0, bh - (parseFloat(getComputedStyle(document.body).paddingTop) || 0)) : 0;
    var h = nav.offsetHeight;
    if (film) { host.style.height = extra + 'px'; if (h) document.documentElement.style.setProperty('--bm-navh', h + 'px'); }
    else if (h) host.style.height = (h + extra) + 'px';
  }
  /* 11 Dec, later: a banner that is light at the top says so with data-bm-nav="light": the bar stays in its dark type
     and only its ground goes clear over the banner */
  var lightTop = !!film && film.getAttribute('data-bm-nav') === 'light';
  function tone() {
    if (!film) return;
    var top = film.getBoundingClientRect().bottom > nav.getBoundingClientRect().bottom + 8;
    if (lightTop) { nav.classList.add('scrolled'); nav.classList.toggle('bm-clear', top); }
    else nav.classList.toggle('scrolled', !top);
    host.classList.toggle('bm-filmtop', top);
  }
  size();
  if (film) { tone(); addEventListener('scroll', tone, { passive: true }); addEventListener('resize', tone); }
  if (window.ResizeObserver) new ResizeObserver(size).observe(nav); else addEventListener('resize', size);
  addEventListener('load', size);

  /* "INTERNATIONAL" as wide as the logo above it (the main site's tools/live-0916.js does the same) */
  var lgImg = root.querySelector('.nav-logo img'), tag = root.querySelector('.nav-tag');
  function fitTag() {
    if (!lgImg || !tag) return;
    var w = lgImg.offsetWidth; if (!w) return;
    tag.style.letterSpacing = '0px'; tag.style.marginRight = '0px';
    var t = tag.offsetWidth, n = (tag.textContent || '').trim().length; if (!t || n < 2) return;
    var ls = (w - t) / (n - 1);
    for (var k = 0; k < 2; k++) {
      tag.style.letterSpacing = ls.toFixed(3) + 'px'; tag.style.marginRight = (-ls).toFixed(3) + 'px';
      var ink = tag.offsetWidth + parseFloat(getComputedStyle(tag).marginRight);
      if (Math.abs(ink - w) < .5) break;
      ls += (w - ink) / (n - 1);
    }
  }
  fitTag(); addEventListener('resize', fitTag); addEventListener('load', fitTag);
  if (lgImg && !lgImg.complete) lgImg.addEventListener('load', fitTag);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitTag);

  /* menus */
  var dds = [].slice.call(root.querySelectorAll('.nav-dd'));
  function close(dd) {
    dd.classList.remove('open');
    var t = dd.querySelector('.nav-dd-trigger'); if (t) t.setAttribute('aria-expanded', 'false');
  }
  function open(dd) {
    dds.forEach(function (o) { if (o !== dd) close(o); });
    dd.classList.add('open');
    var t = dd.querySelector('.nav-dd-trigger'); if (t) t.setAttribute('aria-expanded', 'true');
  }
  var hover = window.matchMedia && matchMedia('(hover: hover)').matches;
  dds.forEach(function (dd) {
    var trg = dd.querySelector('.nav-dd-trigger'), timer = null;
    if (hover) {
      dd.addEventListener('mouseenter', function () { clearTimeout(timer); open(dd); });
      dd.addEventListener('mouseleave', function () { clearTimeout(timer); timer = setTimeout(function () { close(dd); }, 240); });
    }
    if (!trg) return;
    trg.addEventListener('click', function (e) {
      e.preventDefault();
      /* 14 Dec 2026 (owner: "if lick the servieces top straight away go to 6 phases"): the word Services opens 6 phases & Pricing */
      var price = dd.querySelector('.nav-dd-panel [data-go="pricing"][href]');
      if (price && !e.target.closest('.cv') && hover) { location.href = price.getAttribute('href'); return; }
      var main = dd.querySelector('.bmdd-all[href],[data-dd-main][href]');
      if (main && !e.target.closest('.cv') && hover) { location.href = main.getAttribute('href'); return; }   /* the word goes to its page */
      if (dd.classList.contains('open')) close(dd); else open(dd);
    });
    trg.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (dd.classList.contains('open')) close(dd); else open(dd); }
    });
  });
  document.addEventListener('click', function (e) { if (e.composedPath().indexOf(host) < 0) dds.forEach(close); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') dds.forEach(close); });

  /* phone menu */
  var burger = root.getElementById('burger'), mob = root.getElementById('navMobile');
  if (burger && mob) burger.addEventListener('click', function () {
    var o = mob.classList.toggle('open');
    burger.classList.toggle('open', o);
    burger.setAttribute('aria-expanded', o ? 'true' : 'false');
    host.classList.toggle('menu-open', o);   /* the page hides its floating buttons while the menu is open */
  });

  /* search and the members button live on the main site: go there and open them */
  var sb = root.getElementById('bmxSearchBtn');
  if (sb) sb.addEventListener('click', function () { location.href = up + '?find=1#home'; });
  [].forEach.call(root.querySelectorAll('[data-ss-open]'), function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); location.href = up + '?ss=1#home'; });
  });
  /* 12 Dec, owner: 6 quick clicks on SS sign this browser in (Special Promo shows); 1 or 2 clicks open the members panel */
  var ssb = root.getElementById('ssBtn');
  if (ssb) {
    var ssn = 0, sst = 0;
    ssb.addEventListener('click', function (e) {
      e.preventDefault(); ssn++; clearTimeout(sst);
      if (ssn >= 6) { ssn = 0; try { localStorage.setItem('bm.ss', 'ae585e12760826ee'); } catch (x) {} host.classList.add('ss-in'); return; }
      sst = setTimeout(function () { var k = ssn; ssn = 0; if (k < 3) location.href = up + '?ss=1#home'; }, 1500);
    });
  }
})();
