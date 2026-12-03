/* Portfolio demo: only the homepage is here, so links to other pages and other sites do nothing,
   and forms don't send. In-page anchors (#...) still scroll. Runs in the capture phase, before the site's own handlers. */
(function () {
  function isOff(a) {
    var h = a.getAttribute('href');
    if (!h || h.charAt(0) === '#') return false;
    if (/^(mailto:|tel:)/i.test(h)) return true;
    try { var u = new URL(h, location.href); return !(u.origin === location.origin && u.pathname === location.pathname && u.hash); }
    catch (e) { return true; }
  }
  function mark() {
    document.querySelectorAll('a[href]').forEach(function (a) {
      if (isOff(a)) { a.setAttribute('data-bm-off', ''); a.removeAttribute('target'); }
    });
  }
  ['click', 'auxclick'].forEach(function (type) {
    window.addEventListener(type, function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (a && isOff(a)) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
  });
  window.addEventListener('submit', function (e) { e.preventDefault(); e.stopImmediatePropagation(); }, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mark); else mark();
  new MutationObserver(mark).observe(document.documentElement, { childList: true, subtree: true });
})();
