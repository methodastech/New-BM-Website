/* Premium branding (11 Dec 2026): the page's 3 moving pieces, beside assets/bml.js. Written by
   tools/premium-branding/build.py (copied from tools/premium-branding/pb.js: edit there, then run the build).
   0. the banner film: it plays only while the banner is on screen and the tab is visible
   1. the 2 card rows (brands, brand book pages): their speed, about 38 px a second whatever the number of cards
   2. the Brand Strategy OS: 5 tabs that play their stills in turn, a window that tilts toward the pointer
   3. the brand book: the page counts under the row of pages
   Everything runs only while on screen and with the tab visible; under reduced motion nothing plays by itself. */
(function () {
  'use strict';
  var d = document, w = window;
  var still = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = w.matchMedia && w.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function seen(el, cb, opt) {
    if (!('IntersectionObserver' in w)) { cb(true); return; }
    new IntersectionObserver(function (en) { cb(en[en.length - 1].isIntersecting); }, opt || { rootMargin: '0px', threshold: 0.15 }).observe(el);
  }

  // 0. the banner film (assets/bml.js loads and starts it): stop it when the banner leaves the screen, start it again
  //    when it comes back. Not there when the custom banner scene has replaced the film: then this does nothing.
  var film = d.querySelector('.bml-film video');
  if (film) {
    var filmOn = true;
    var filmSet = function () {
      if (filmOn && !d.hidden) { if (film.src && film.paused) { var p = film.play(); if (p && p.catch) p.catch(function () {}); } }
      else if (!film.paused) film.pause();
    };
    film.addEventListener('play', function () { if (!filmOn || d.hidden) film.pause(); });
    seen(film, function (on) { filmOn = on; filmSet(); }, { threshold: 0 });
    d.addEventListener('visibilitychange', filmSet);
  }

  // 1. the work row: half the track is 1 full set of cards, so the loop is seamless
  //    (the brands row and the brand book row share this: each track gets its own time from its own width)
  var tracks = [].slice.call(d.querySelectorAll('.pb-track'));
  if (tracks.length) {
    var speed = function () { tracks.forEach(function (tk) { tk.style.setProperty('--pb-dur', Math.max(30, Math.round(tk.scrollWidth / 2 / 38)) + 's'); }); };
    speed();
    w.addEventListener('resize', speed);
    w.addEventListener('load', speed);
  }

  // 2. the Brand Strategy OS: each tab plays a recording of the real module in use (os-record.py). Only the open tab's
  //    recording plays, and only while the window is on screen; when it ends the next tab opens. A recording is fetched
  //    whole (each is under 1 MB) and played from memory, so it restarts cleanly on any server.
  var os = d.querySelector('[data-os]');
  if (os) {
    var tabs = [].slice.call(os.querySelectorAll('.pb-os-tab'));
    var panes = tabs.map(function (t) { return d.getElementById(t.getAttribute('aria-controls')); });
    var vids = panes.map(function (p) { return p.querySelector('video'); });
    var cur = 0, live = false, hold = false, raf = 0;
    var fetched = [];
    var fetchVid = function (i, then) {
      var v = vids[i];
      if (v.src) { if (then) then(); return; }
      if (!fetched[i]) {
        fetched[i] = w.fetch(v.getAttribute('data-src')).then(function (r) { return r.ok ? r.blob() : Promise.reject(r.status); })
          .then(function (b) { v.src = w.URL.createObjectURL(b); }, function () { v.src = v.getAttribute('data-src'); });
      }
      if (then) fetched[i].then(then);
    };
    var tick = function () {
      raf = 0;
      var v = vids[cur];
      if (!live || d.hidden || v.paused) return;
      raf = w.requestAnimationFrame(tick);
    };
    var run = function () {
      var i = cur, v = vids[i];
      if (still || !live || d.hidden) { v.pause(); return; }
      fetchVid(i, function () {
        if (i !== cur || !live || d.hidden) return;
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
        if (!raf) raf = w.requestAnimationFrame(tick);
        fetchVid((i + 1) % tabs.length);          // the next tab's recording is ready before it is needed
      });
    };
    var select = function (i, focus) {
      if (i === cur) return;
      vids[cur].pause();
      tabs[cur].classList.remove('is-on'); tabs[cur].setAttribute('aria-selected', 'false'); tabs[cur].setAttribute('tabindex', '-1');
      panes[cur].classList.remove('is-on'); panes[cur].setAttribute('aria-hidden', 'true');
      cur = i;
      tabs[cur].classList.add('is-on'); tabs[cur].setAttribute('aria-selected', 'true'); tabs[cur].removeAttribute('tabindex');
      panes[cur].classList.add('is-on'); panes[cur].removeAttribute('aria-hidden');
      if (vids[cur].src) { try { vids[cur].currentTime = 0; } catch (e) {} }
      if (focus) tabs[cur].focus();
      run();
    };
    vids.forEach(function (v, i) {
      v.addEventListener('playing', function () { if (!raf) raf = w.requestAnimationFrame(tick); });
      v.addEventListener('ended', function () {
        if (i !== cur) return;
        if (hold) { try { v.currentTime = 0; } catch (e) {} run(); }      // a pointer on the window: the same recording again
        else select((cur + 1) % tabs.length);
      });
    });
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () {
        if (i === cur) {                      // the open tab again: its recording from the start
          if (vids[cur].src) { try { vids[cur].currentTime = 0; } catch (e) {} }
          run();
        } else select(i);
      });
      t.addEventListener('keydown', function (e) {
        var k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (e.key === 'Home') k = -cur; else if (e.key === 'End') k = tabs.length - 1 - cur;
        if (k === undefined) return;
        e.preventDefault();
        select((cur + k + tabs.length) % tabs.length, true);
      });
    });
    seen(os, function (on) { live = on; run(); }, { threshold: 0.2 });
    d.addEventListener('visibilitychange', run);
    var stage = os.querySelector('.pb-os-stage'), win = os.querySelector('.pb-os-win');
    stage.addEventListener('pointerenter', function () { hold = true; });
    stage.addEventListener('pointerleave', function () {
      hold = false;
      win.style.removeProperty('--rx'); win.style.removeProperty('--ry');
    });
    if (fine && !still) {
      stage.addEventListener('pointermove', function (e) {
        var r = stage.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        win.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg');
        win.style.setProperty('--rx', (-y * 5).toFixed(2) + 'deg');
      });
    }
  }

  // the page counts: count up once, when first seen
  var cnt = d.querySelector('[data-count]');
  if (cnt && !still) {
    var nums = [].slice.call(cnt.querySelectorAll('[data-to]'));
    nums.forEach(function (n) { n.textContent = '0'; });
    var done = false;
    seen(cnt, function (on) {
      if (!on || done) return;
      done = true;
      var t0 = 0;
      var step = function (t) {
        if (!t0) t0 = t;
        var k = Math.min(1, (t - t0) / 1300), e = 1 - Math.pow(1 - k, 3);
        nums.forEach(function (n) { n.textContent = String(Math.round(e * Number(n.getAttribute('data-to')))); });
        if (k < 1) w.requestAnimationFrame(step);
      };
      w.requestAnimationFrame(step);
    }, { threshold: 0.4 });
  }

  // the package pictures (14 Dec, night): their loops rest while the card is off screen
  [].forEach.call(d.querySelectorAll('.pbx'), function (el) { seen(el, function (on) { el.classList.toggle('is-rest', !on); }, { rootMargin: '80px 0px' }); });
})();
