/* The sales nav (10 Dec 2026). Master copy: tools/sales-nav/salesnav.js, copied into each sales folder's assets/.
   The menu opens on phones; the bar turns dark while it sits over a film banner; Get started shows once the
   banner's own button has scrolled away, so the same button is never on screen twice. */
(function () {
  var nav = document.getElementById('bsn');
  if (!nav) return;
  var btn = nav.querySelector('.bsn-menu'), panel = document.getElementById('bsnPanel'), cta = nav.querySelector('.bsn-cta');
  var film = document.querySelector('.bml-hero--film');
  var heroBtn = document.querySelector('#hero .bml-btn--primary, .bml-hero .bml-btn--primary');
  function setOpen(o) { nav.classList.toggle('is-open', o); if (btn) btn.setAttribute('aria-expanded', o ? 'true' : 'false'); }
  if (btn) btn.addEventListener('click', function () { setOpen(!nav.classList.contains('is-open')); });
  if (panel) panel.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  document.addEventListener('click', function (e) { if (!nav.contains(e.target)) setOpen(false); });
  function update() {
    var h = nav.getBoundingClientRect().bottom;   // the bar's lower edge, wherever it sticks
    nav.classList.toggle('is-dark', !!film && film.getBoundingClientRect().bottom > h);
    nav.classList.toggle('is-scrolled', (window.scrollY || 0) > 4);
    if (cta) nav.classList.toggle('cta-on', !heroBtn || heroBtn.getBoundingClientRect().bottom < h);
  }
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
})();
