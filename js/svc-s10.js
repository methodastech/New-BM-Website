/* svcpages-1210: the body of the 5 service pages. Written by tools/svcpages-1210.py; edit the tool, not this file.
   Arms the reveals, counts the numbers up, starts each drawing when it is on screen and holds it when it leaves,
   and runs the deliverable tabs. Only classes and text change here, never an inline style. */
(function () {
  'use strict';
  var d = document;
  function all(sel, root) { return Array.prototype.slice.call((root || d).querySelectorAll(sel)); }
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  function fmt(v, dec) {
    var p = v.toFixed(dec).split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return p.join('.');
  }
  function dec(el) { return parseInt(el.getAttribute('data-dec') || '0', 10); }
  /* 11 Dec (QA): a price never counts up; the buyer sees the real figure at once */
  function money(el) { var p = el.previousElementSibling; return !!(p && p.classList.contains('cur')) || !!el.closest('[class*="price"]'); }
  function countUp(el) {
    if (el.classList.contains('is-counted') || money(el)) return;
    el.classList.add('is-counted');
    var to = parseFloat(el.getAttribute('data-to')), k0 = dec(el), t0 = 0, dur = 1500, done = false;
    function end() { done = true; el.textContent = fmt(to, k0); }
    function step(ts) {
      if (done) return;
      if (!t0) t0 = ts;
      var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      if (k >= 1) return end();
      el.textContent = fmt(to * e, k0);
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    setTimeout(function () { if (!done) end(); }, dur + 400);   /* a frozen frame clock never leaves a 0 on screen */
  }
  function tabs() {
    all('.s10-tabs').forEach(function (tl) {
      var bt = all('[role="tab"]', tl), n = bt.length;
      function pick(i, focus) {
        bt.forEach(function (b, k) {
          var on = k === i, p = d.getElementById(b.getAttribute('aria-controls'));
          b.setAttribute('aria-selected', on ? 'true' : 'false');
          b.tabIndex = on ? 0 : -1;
          b.classList.toggle('is-on', on);
          b.classList.toggle('is-past', k < i);
          if (p) {
            p.hidden = !on;
            p.classList.remove('is-show');
            if (on) { void p.offsetWidth; p.classList.add('is-show'); }
          }
        });
        for (var k = 0; k < 8; k++) tl.classList.toggle('is-k' + k, k === i);
        if (focus) bt[i].focus();
      }
      bt.forEach(function (b, i) {
        b.addEventListener('click', function () { pick(i); });
        b.addEventListener('keydown', function (e) {
          var j = -1;
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % n;
          else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + n) % n;
          else if (e.key === 'Home') j = 0;
          else if (e.key === 'End') j = n - 1;
          if (j > -1) { e.preventDefault(); pick(j, true); }
        });
      });
      pick(0);
    });
  }
  function init() {
    if (!d.querySelector('.s10-sec')) return;
    tabs();
    if (reduce || !('IntersectionObserver' in window)) return;
    function unseen(r) { return (r.width === 0 && r.height === 0) || r.top >= innerHeight; }
    function show(el) {
      if (el.classList.contains('is-in')) return;
      el.classList.add('is-in');
      if (el.classList.contains('s10-num')) countUp(el);
    }
    var waits = [];
    var rv = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { show(e.target); rv.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    all('.s10-rv, .s10-io, .s10-num').forEach(function (el) {
      if (!unseen(el.getBoundingClientRect())) return;          /* already on screen: leave it as it is */
      if (el.classList.contains('s10-num')) { if (money(el)) return; el.textContent = fmt(0, dec(el)); }
      else el.classList.add('s10-wait');
      waits.push(el);
      rv.observe(el);
    });
    /* the timed check: anything on or above the fold that is still held back comes in anyway */
    if (waits.length) {
      var chk = setInterval(function () {
        var left = 0;
        waits.forEach(function (el) {
          if (el.classList.contains('is-in')) return;
          var r = el.getBoundingClientRect();
          if (r.height > 0 && r.top < innerHeight * .96) show(el); else left++;
        });
        if (!left) clearInterval(chk);
      }, 900);
    }
    var sc = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var el = e.target;
        if (e.isIntersecting) { el.classList.add('is-run'); el.classList.remove('is-off'); }
        else if (el.classList.contains('is-run')) el.classList.add('is-off');
      });
    }, { rootMargin: '0px 0px 6% 0px' });
    all('.s10-scene').forEach(function (el) { sc.observe(el); });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();

/* From the portal's assets/bmx-live.js (15 Dec 2026): the service heroes are dark bands (.bmx-wk) too. */
/* 24 Sep (Bazil): the Work hero is a dark band, so the nav treats it like the Home hero:
   clear with white links at the top, the dark scrim once the page moves, the white bar
   only after the band has gone. The site's navUpdate only knows .hero and .case-hero and
   reads every .page-hero as light; this runs after it on the same events and corrects
   the one case. Nothing else changes. */
(function () {
  var nav = document.getElementById('nav'); if (!nav) return;
  function fix() {
    var p = document.querySelector('.pg.on'); if (!p) return;
    var h = p.querySelector('section'); if (!h || !h.classList.contains('bmx-wk')) return;
    nav.classList.toggle('scrolled', h.getBoundingClientRect().bottom < 64);
  }
  addEventListener('scroll', fix, { passive: true });
  addEventListener('hashchange', function () { setTimeout(fix, 0); requestAnimationFrame(fix); });
  document.addEventListener('click', function (e) { if (e.target.closest('[data-page]')) { setTimeout(fix, 0); requestAnimationFrame(fix); } });
  fix(); requestAnimationFrame(fix);
})();
