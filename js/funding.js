/* The Funding tab (9 Dec 2026). Everything on it is drawn from assets/funding/funding.json, which
   tools/funding/update.py re-checks against every official page each week. The visitor's picks are
   kept on their browser (bm.fund) so the page opens on their own ranking when they come back. */
(function () {
  var page = document.getElementById('pg-funding'); if (!page) return;
  var TYPES = [
    { id: 'saas', label: 'Tech or SaaS', say: 'tech and SaaS companies', tags: ['saas', 'tech-startup', 'edtech'] },
    { id: 'app', label: 'App or platform', say: 'apps and platforms', tags: ['app-platform', 'tech-startup', 'logistics'] },
    { id: 'service', label: 'Service business or agency', say: 'service businesses', tags: ['service-business', 'agency', 'sme'] },
    { id: 'retail', label: 'Retail or F&B', say: 'retail and F&B', tags: ['retail', 'fnb', 'micro', 'sme'] },
    { id: 'make', label: 'Manufacturing', say: 'manufacturers', tags: ['manufacturing', 'sme'] },
    { id: 'export', label: 'Exporter', say: 'exporters', tags: ['exporter'] },
    { id: 'bumi', label: 'Bumiputera owned', say: 'Bumiputera owned companies', tags: ['bumiputera'] },
    { id: 'women', label: 'Women owned', say: 'women owned companies', tags: ['women'] },
    { id: 'green', label: 'Green', say: 'green companies', tags: ['green'] },
    { id: 'edu', label: 'Education or training', say: 'education and training companies', tags: ['edtech', 'service-business', 'sme'] },
    { id: 'health', label: 'Health or wellness', say: 'health and wellness companies', tags: ['service-business', 'sme'] },
    { id: 'creative', label: 'Creative, media or events', say: 'creative and media companies', tags: ['agency', 'service-business', 'sme'] },
    { id: 'property', label: 'Property or construction', say: 'property and construction companies', tags: ['service-business', 'sme'] },
    { id: 'logistics', label: 'Logistics or transport', say: 'logistics companies', tags: ['logistics', 'sme'] },
    { id: 'micro', label: 'Micro or home business', say: 'micro businesses', tags: ['micro', 'sme'] },
    { id: 'other', label: 'Other', say: 'companies like yours', tags: ['sme', 'micro'] }
  ];
  var STAGES = [
    { id: 'idea', label: 'Idea' }, { id: 'prototype', label: 'Prototype' }, { id: 'early-revenue', label: 'Early revenue' },
    { id: 'growth', label: 'Growth' }, { id: 'expansion', label: 'Expansion' }
  ];
  var GROUP = { 'grant': 'grants', 'matching-grant': 'grants', 'tax-incentive': 'grants', 'programme': 'grants',
    'loan': 'loans', 'guarantee': 'loans', 'vc': 'investors', 'angel': 'investors', 'accelerator': 'investors', 'equity': 'investors',
    'ecf': 'crowd', 'p2p': 'crowd', 'consultancy': 'advisors' };
  var GLABEL = { grants: 'Grants and incentives', loans: 'Loans and guarantees', investors: 'Investors', crowd: 'Crowdfunding and P2P', advisors: 'Funding advisors' };
  var GCOL = { grants: '#5b6bff', loans: '#14b8a6', investors: '#a78bfa', crowd: '#f59e0b', advisors: '#94a3b8' };
  var KIND = { 'grant': 'Grant', 'matching-grant': 'Matching grant', 'tax-incentive': 'Tax incentive', 'programme': 'Programme', 'loan': 'Financing',
    'guarantee': 'Guarantee', 'vc': 'Venture capital', 'angel': 'Angel network', 'accelerator': 'Accelerator', 'equity': 'Equity', 'ecf': 'Equity crowdfunding',
    'p2p': 'P2P financing', 'consultancy': 'Funding advisor' };
  var STATUS = { open: 'Open now', rolling: 'Open all year', 'by-call': 'Opens by call', closed: 'Closed', unknown: 'Status not confirmed' };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var st = { type: null, stage: null, group: 'all', when: 'all', open: false, all: false };
  var D = null, items = [], ranked = [];
  try { var keep = JSON.parse(localStorage.getItem('bm.fund') || '{}'); st.type = keep.type || null; st.stage = keep.stage || null; } catch (e) {}

  function $(s, r) { return (r || page).querySelector(s); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function day(iso) { if (!iso) return ''; var d = new Date(iso + (iso.length === 10 ? 'T00:00:00' : '')); return isNaN(d) ? '' : d.getDate() + ' ' + MON[d.getMonth()]; }
  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function daysTo(iso) { var d = new Date(iso + 'T00:00:00'); return Math.round((d - today()) / 864e5); }
  var LIMIT = ['women', 'bumiputera', 'exporter', 'green'];
  function typeOf(id) { for (var i = 0; i < TYPES.length; i++) if (TYPES[i].id === id) return TYPES[i]; return null; }
  function si(id) { for (var i = 0; i < STAGES.length; i++) if (STAGES[i].id === id) return i; return -1; }
  function save() { try { localStorage.setItem('bm.fund', JSON.stringify({ type: st.type, stage: st.stage })); } catch (e) {} }
  function money(n) { return n >= 1e6 ? 'RM' + (n / 1e6).toFixed(n % 1e6 ? 1 : 0) + 'm' : n >= 1e3 ? 'RM' + Math.round(n / 1e3) + 'k' : 'RM' + n; }

  /* ---- the ranking: fit to the company type first, then stage, then how open and how sure we are ---- */
  function score(r) {
    var s = 0, why = [], t = typeOf(st.type), g = GROUP[r.kind] || 'grants', fit = r.fit || [], stg = r.stage || [];
    if (t) {
      var hit = t.tags.filter(function (x) { return fit.indexOf(x) > -1; });
      if (hit.length) { s += (hit[0] === t.tags[0] ? 42 : 30) - Math.max(0, fit.length - 4) * 2.5; why.push(t.say); }   /* a scheme built for this kind of company beats one open to every kind */
      else if (!fit.length) s += 6;
      else s -= 34;
      /* schemes only for women, Bumiputera, exporters or green companies drop unless that is the company picked */
      if (fit.some(function (x) { return LIMIT.indexOf(x) > -1 && t.tags.indexOf(x) < 0; })) s -= 14;
    }
    if (st.stage) {
      var k = si(st.stage);
      if (stg.indexOf(st.stage) > -1) { s += 26; why.push('at ' + STAGES[k].label.toLowerCase()); }
      else if (stg.some(function (x) { return Math.abs(si(x) - k) === 1; })) s += 8;
      else s -= 22;
      var early = k < 2;
      if (k <= 2 && g === 'grants') s += 8;   /* grants are the cheapest money up to early revenue */
      if (!early && (g === 'investors' || g === 'loans' || g === 'crowd')) s += 6;
    }
    s += { open: 16, rolling: 13, 'by-call': 6, unknown: 0, closed: -50 }[r.status] || 0;
    s += { high: 6, medium: 2, low: -8 }[r.confidence] || 0;
    if (g === 'advisors') s -= 7;
    if (/credits/i.test(r.amount_text || '')) s -= 24;   /* 10 Dec: cloud credits help, but cash leads the row */
    if (r.amount_max) s += Math.max(0, Math.min(5, Math.log(r.amount_max) / Math.LN10 - 3.5));
    return { s: s, why: why };
  }
  function rank() {
    ranked = items.map(function (r) { var x = score(r); return { r: r, s: x.s, why: x.why }; })
      .sort(function (a, b) { return b.s - a.s || (b.r.amount_max || 0) - (a.r.amount_max || 0); });
  }

  function logo(r, cls) {
    if (r.logo) return '<span class="bmf-logo ' + (cls || '') + '"><img src="' + esc(r.logo) + '" alt="' + esc(r.provider) + '" loading="lazy" decoding="async"></span>';
    var m = (r.name || r.provider).replace(/\(.*?\)/g, '').trim().split(/\s+/);
    var ini = m[0].length <= 5 && /^[A-Z0-9]+$/.test(m[0]) ? m[0] : (m.length > 1 ? m[0][0] + m[1][0] : m[0].slice(0, 2));
    return '<span class="bmf-logo ' + (cls || '') + '"><span class="bmf-mono">' + esc(ini.toUpperCase()) + '</span></span>';
  }
  function status(r) { return '<span class="bmf-st" data-s="' + esc(r.status) + '"><i></i>' + esc(STATUS[r.status] || STATUS.unknown) + '</span>'; }
  function isNew(r) { return D.meta.first_run && r.added && r.added > D.meta.first_run && daysTo(r.added) > -15; }

  /* ---- 9 Dec, later: the pathway, picture cards and icons (Bazil: "too much to read", "no icon, custom visuals",
     "pathway", "call to action", "banner appropriate"). One two tone icon per kind of money and per stage. ---- */
  var TN = ' fill="currentColor" fill-opacity=".16" stroke="none"';
  var ICON = {
    grants: '<path d="M5 3h10l4 4v14H5z"' + TN + '/><path d="M5 3h10l4 4v14H5z"/><path d="M15 3v4h4M8 9.5h6M8 12.5h4"/><circle cx="14" cy="16.6" r="2.3"/>',
    loans: '<ellipse cx="10" cy="6.5" rx="6" ry="2.5"' + TN + '/><ellipse cx="10" cy="6.5" rx="6" ry="2.5"/><path d="M4 6.5v4.5c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V6.5"/><path d="M4 11v4.5c0 1.4 2.7 2.5 6 2.5"/><path d="M15.2 18.2a3.4 3.4 0 1 0 3.3-4.2"/><path d="M15.2 15.6v2.6h2.6"/>',
    investors: '<path d="M10.5 5.2a8 8 0 1 0 8 8h-8z"' + TN + '/><path d="M10.5 5.2a8 8 0 1 0 8 8h-8z"/><path d="M13.5 2.5a8 8 0 0 1 8 8h-8z"/>',
    crowd: '<circle cx="12" cy="7.5" r="2.8"' + TN + '/><circle cx="12" cy="7.5" r="2.8"/><path d="M7 19.5c.5-3.3 2.4-5.2 5-5.2s4.5 1.9 5 5.2"/><circle cx="5" cy="10" r="2"/><path d="M2 18c.3-2.3 1.4-3.6 3.2-3.7"/><circle cx="19" cy="10" r="2"/><path d="M22 18c-.3-2.3-1.4-3.6-3.2-3.7"/>',
    advisors: '<circle cx="12" cy="12" r="9"' + TN + '/><circle cx="12" cy="12" r="9"/><path d="M15.8 8.2l-2.2 5.4-5.4 2.2 2.2-5.4z"/>',
    idea: '<path d="M12 3a6 6 0 0 0-3.6 10.8c.5.4.8.9.8 1.5V17h5.6v-1.7c0-.6.3-1.1.8-1.5A6 6 0 0 0 12 3z"' + TN + '/><path d="M12 3a6 6 0 0 0-3.6 10.8c.5.4.8.9.8 1.5V17h5.6v-1.7c0-.6.3-1.1.8-1.5A6 6 0 0 0 12 3z"/><path d="M9.5 20.2h5M12 7.2v3.6"/>',
    prototype: '<path d="M7 2.5h10v19H7z"' + TN + '/><path d="M7 2.5h10v19H7z"/><path d="M9.5 6h5v4h-5zM9.5 13h5M9.5 15.5h3M11 19h2"/>',
    'early-revenue': '<path d="M3.5 12V4.5H11l9.5 9.5-7.5 7.5z"' + TN + '/><path d="M3.5 12V4.5H11l9.5 9.5-7.5 7.5z"/><circle cx="7.8" cy="8.8" r="1.4"/>',
    growth: '<path d="M4 15h3.5v5.5H4zM10.25 11h3.5v9.5h-3.5zM16.5 7.5H20v13h-3.5z"' + TN + '/><path d="M4 15h3.5v5.5H4zM10.25 11h3.5v9.5h-3.5zM16.5 7.5H20v13h-3.5z"/><path d="M3.5 10.5l5-5 3 2.5 3.5-4M12.5 3.5H15V6"/>',
    expansion: '<circle cx="12" cy="12" r="9"' + TN + '/><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.4 2.5 3.6 5.5 3.6 9s-1.2 6.5-3.6 9c-2.4-2.5-3.6-5.5-3.6-9S9.6 5.5 12 3z"/>'
  };
  function ic(k, n) { n = n || 22; return '<svg viewBox="0 0 24 24" width="' + n + '" height="' + n + '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON[k] || '') + '</svg>'; }
  var ARROW = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var CLUB = 'href="#funding" data-page="funding" data-bmf-go="bmfClub"';
  var GORDER = ['grants', 'loans', 'investors', 'crowd', 'advisors'];
  var GSAY = { grants: 'grants and incentives', loans: 'loans and guarantees', investors: 'investors', crowd: 'crowdfunding and P2P', advisors: 'funding advisors' };
  function fitsType(r) {
    var t = typeOf(st.type); if (!t) return true;
    var fit = r.fit || [];
    if (fit.some(function (x) { return LIMIT.indexOf(x) > -1 && t.tags.indexOf(x) < 0; })) return false;
    return !fit.length || t.tags.some(function (x) { return fit.indexOf(x) > -1; });
  }
  function short(n) { var x = String(n || '').replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim(); return x || n; }
  /* how big the cheque is, on one scale for every card: RM10k at the left, RM100m at the right */
  function meter(r) {
    if (!r.amount_max) return '';
    var v = Math.max(.05, Math.min(1, (Math.log(r.amount_max) / Math.LN10 - 4) / 4));
    return '<span class="bmf-m" title="On one scale from RM10k to RM100m"><i style="transform:scaleX(' + v.toFixed(3) + ')"></i></span>';
  }
  function stIdx(r) { var a = (r.stage || []).map(si).filter(function (v) { return v > -1; }); a.sort(function (x, y) { return x - y; }); return a; }
  function stSpan(r) { var a = stIdx(r); if (!a.length) return ''; var x = STAGES[a[0]].label, y = STAGES[a[a.length - 1]].label; return a.length === 1 ? x : x + ' to ' + y.toLowerCase(); }
  function syncChips() { [].forEach.call(page.querySelectorAll('[data-bmf] .bmf-chip'), function (x) { x.setAttribute('aria-pressed', String(st[x.parentNode.getAttribute('data-bmf')] === x.dataset.v)); }); }

  /* the banner on a top card: a small moving picture of how that kind of money works (transform and opacity only) */
  function banner(g, alt) {
    var c = GCOL[g] || GCOL.grants, a = '', i;
    if (alt && g === 'investors') {   /* an angel network: one company, funders joining it */
      var P = [[206, 36], [222, 100], [318, 28], [334, 96], [270, 112]];
      a = P.map(function (p) { return '<path d="M270 66 L' + p[0] + ' ' + p[1] + '" stroke="rgba(200,210,255,.3)" stroke-width="1.5"/>'; }).join('') +
        P.map(function (p, k) { return '<circle class="b-node" style="--d:' + (k * .5) + 's" cx="' + p[0] + '" cy="' + p[1] + '" r="9" fill="' + c + '"/>'; }).join('') +
        '<rect x="252" y="48" width="36" height="36" fill="#fff"/><path d="M262 74v-8M270 74v-14M278 74v-19" stroke="#0b1020" stroke-width="3"/>';
    } else if (alt && g === 'loans') {   /* a repayment calendar: the months tick off */
      for (i = 0; i < 18; i++) a += '<rect x="' + (186 + (i % 6) * 26) + '" y="' + (22 + Math.floor(i / 6) * 32) + '" width="20" height="24" fill="rgba(255,255,255,.07)" stroke="rgba(200,210,255,.25)"/>' +
        '<path class="b-tick" style="--d:' + (i * .2).toFixed(1) + 's" d="M' + (190 + (i % 6) * 26) + ' ' + (34 + Math.floor(i / 6) * 32) + 'l4 4 7-8" stroke="' + c + '" stroke-width="2.5" fill="none"/>';
    } else if (alt && g === 'grants') {   /* the grant paid in parts, each milestone a taller stack */
      [0, 1, 2].forEach(function (k) {
        for (var j = 0; j <= k * 2 + 1; j++) a += '<ellipse class="b-coin" style="--d:' + ((k * 3 + j) * .18).toFixed(2) + 's" cx="' + (196 + k * 56) + '" cy="' + (112 - j * 9) + '" rx="18" ry="6" fill="' + c + '" stroke="#0b1020" stroke-width="1.5"/>';
      });
      a += '<path d="M180 70 C 230 60, 270 40, 330 22" stroke="rgba(200,210,255,.45)" stroke-width="2" fill="none" stroke-dasharray="4 6"/>';
    } else if (alt && g === 'crowd') {   /* backers join round the target */
      for (i = 0; i < 24; i++) { var an = i / 24 * Math.PI * 2 - Math.PI / 2; a += '<circle class="b-p" style="--d:' + (i * .15).toFixed(2) + 's" cx="' + (268 + Math.cos(an) * 46).toFixed(1) + '" cy="' + (66 + Math.sin(an) * 46).toFixed(1) + '" r="5" fill="' + c + '"/>'; }
      a += '<circle cx="268" cy="66" r="22" fill="#fff"/><path d="M259 67l6 6 12-13" stroke="#0b1020" stroke-width="3" fill="none"/>';
    } else if (g === 'grants') {
      a = '<rect x="214" y="18" width="88" height="104" fill="rgba(255,255,255,.07)" stroke="rgba(200,210,255,.32)"/>' +
        [58, 50, 58, 38, 26].map(function (w, i) { return '<rect class="b-ln" style="--d:' + (i * .22) + 's" x="228" y="' + (36 + i * 14) + '" width="' + w + '" height="4" fill="rgba(220,226,255,.6)"/>'; }).join('') +
        '<g class="b-seal"><circle cx="292" cy="106" r="17" fill="' + c + '"/><path d="M284 106l6 6 10-11" stroke="#fff" stroke-width="3" fill="none"/></g>' +
        [0, 1, 2, 3].map(function (i) { return '<ellipse class="b-coin" style="--d:' + (i * .35) + 's" cx="170" cy="' + (112 - i * 9) + '" rx="16" ry="5.5" fill="' + c + '" stroke="#0b1020" stroke-width="1.5"/>'; }).join('');
    } else if (g === 'loans') {
      a = '<path d="M160 30 C 220 36, 270 66, 340 98" stroke="rgba(200,210,255,.45)" stroke-width="2" fill="none" stroke-dasharray="4 6"/>' +
        [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<rect class="b-bar" style="--d:' + (i * .36) + 's" x="' + (160 + i * 23) + '" y="104" width="15" height="16" fill="' + c + '"/>'; }).join('') +
        '<circle r="6" fill="#fff"><animateMotion dur="4.2s" repeatCount="indefinite" path="M160 30 C 220 36, 270 66, 340 98"/></circle>';
    } else if (g === 'investors') {
      a = '<g class="b-orbit"><circle cx="268" cy="68" r="56" fill="none" stroke="rgba(200,210,255,.25)" stroke-dasharray="3 7"/><circle cx="324" cy="68" r="5" fill="#fff"/><circle cx="212" cy="68" r="4" fill="' + c + '"/></g>' +
        '<path d="M262 34 a34 34 0 1 0 34 34 h-34z" fill="' + c + '" fill-opacity=".85"/>' +
        '<path class="b-slice" d="M270 26 a34 34 0 0 1 34 34 h-34z" fill="#fff"/>';
    } else if (g === 'crowd') {
      for (var i = 0; i < 32; i++) a += '<rect class="b-p" style="--d:' + (i * .1).toFixed(1) + 's" x="' + (176 + (i % 8) * 20) + '" y="' + (20 + Math.floor(i / 8) * 20) + '" width="12" height="12" fill="' + c + '"/>';
      a += '<rect x="176" y="106" width="152" height="6" fill="rgba(200,210,255,.2)"/><rect class="b-prog" x="176" y="106" width="152" height="6" fill="#fff"/>';
    } else {
      a = '<circle cx="268" cy="66" r="44" fill="rgba(255,255,255,.06)" stroke="rgba(200,210,255,.35)"/>' +
        [0, 90, 180, 270].map(function (d) { return '<rect x="266.5" y="26" width="3" height="9" fill="rgba(220,226,255,.6)" transform="rotate(' + d + ' 268 66)"/>'; }).join('') +
        '<g class="b-needle"><path d="M268 30l7 36h-14z" fill="' + c + '"/><path d="M268 102l7-36h-14z" fill="rgba(255,255,255,.75)"/></g><circle cx="268" cy="66" r="4" fill="#0b1020"/>';
    }
    return '<svg viewBox="0 0 360 132" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="bmfB-' + g + '" cx="78%" cy="18%" r="90%">' +
      '<stop offset="0" stop-color="' + c + '" stop-opacity=".42"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="360" height="132" fill="#0b1020"/><rect width="360" height="132" fill="url(#bmfB-' + g + ')"/>' + a + '</svg>';
  }

  /* the pathway: the 5 stages as stops on one road. Each stop shows how many sources fit there, of which kinds, and the
     top pick; the company's own stop is lit and carries the call to action. A stop is also the stage picker. */
  function path() {
    var box = $('#bmfPath'); if (!box) return;
    var cur = si(st.stage);
    var html = STAGES.map(function (s, i) {
      var n = items.filter(function (r) { return r.status !== 'closed' && (r.stage || []).indexOf(s.id) > -1 && fitsType(r); }).length;
      var cls = cur < 0 ? '' : i < cur ? ' is-past' : i === cur ? ' is-here' : ' is-next';
      return '<div class="bmf-stop' + cls + '">' + (i === cur ? '<span class="bmf-here">You are here</span>' : '') +
        '<button type="button" class="bmf-stop-b" data-s="' + s.id + '" aria-pressed="' + (i === cur) + '">' +
        '<span class="bmf-dot">' + ic(s.id, 28) + '</span><span class="bmf-stop-l">' + esc(s.label) + '</span>' +
        '<span class="bmf-stop-n"><b>' + n + '</b> sources</span></button>' +
        (i === cur ? '<a class="bmf-stop-cta" ' + CLUB + '>Get funded now ' + ARROW + '</a>' : '') + '</div>';
    }).join('');
    var k = cur < 0 ? 0 : cur / (STAGES.length - 1);
    /* on a phone the 5 stops sit across the screen and the button runs full width under them */
    box.innerHTML = '<div class="bmf-path-in"><span class="bmf-road" aria-hidden="true"><b style="transform:scaleX(' + k.toFixed(3) + ')"></b><i></i></span>' + html + '</div>' +
      (cur > -1 ? '<a class="bmf-stop-cta bmf-path-cta" ' + CLUB + '>Get funded now ' + ARROW + '</a>' : '');
    [].forEach.call(box.querySelectorAll('.bmf-stop-b'), function (b) {
      b.addEventListener('click', function () { st.stage = b.dataset.s; syncChips(); save(); st.all = false; draw(); });
    });
  }
  /* ---- hero: the 2 questions ---- */
  function chips() {
    var tsel = $('#bmfType');
    if (tsel) {   /* 10 Dec night: one compact picker beside the title instead of a row of chips */
      tsel.innerHTML = '<option value="">All companies</option>' + TYPES.map(function (t) { return '<option value="' + t.id + '">' + esc(t.label) + '</option>'; }).join('');
      tsel.value = st.type || '';
      tsel.addEventListener('change', function () {
        st.type = tsel.value || null;
        var fs = $('#bmfForm select[name=company_type]'); if (fs && st.type) fs.value = st.type;
        save(); st.all = false; draw();
      });
    }
    var tc = $('[data-bmf="type"]'); if (tc) tc.innerHTML = TYPES.map(function (t) { return '<button type="button" class="bmf-chip" data-v="' + t.id + '" aria-pressed="' + (st.type === t.id) + '">' + esc(t.label) + '</button>'; }).join('');
    var sg = $('[data-bmf="stage"]'); if (sg) sg.innerHTML = STAGES.map(function (t) { return '<button type="button" class="bmf-chip" data-v="' + t.id + '" aria-pressed="' + (st.stage === t.id) + '">' + esc(t.label) + '</button>'; }).join('');
    [].forEach.call(page.querySelectorAll('[data-bmf] .bmf-chip'), function (b) {
      b.addEventListener('click', function () {
        var key = b.parentNode.getAttribute('data-bmf'); st[key] = st[key] === b.dataset.v ? null : b.dataset.v;
        syncChips();
        save(); st.all = false; draw();
      });
    });
  }

  /* ---- best for you ---- */
  function head() {
    var t = typeOf(st.type), k = si(st.stage), h = $('#bmfBestSub'), at = k > -1 ? STAGES[k].label.toLowerCase() : '';
    if (!h) return;
    h.textContent = t && k > -1 ? 'For ' + t.say + ' at ' + at + '. Tap a stop to look ahead.'
      : k > -1 ? 'At ' + at + '. Pick your kind of company above to sharpen it.'
      : t ? 'For ' + t.say + '. Tap the stop your company is at.'
      : 'Pick your kind of company, then the stop it is at.';
  }
  /* ---- 10 Dec, later (Bazil: "make it like cards", "left to right flow", "a lot more", "whatever that was and still is and
     will be", "simple and modern", "don't put unimportant information", "don't give them a link to go"): one row of cards
     that scrolls sideways, best fit first; filters for the kind of money and for open, coming up and past rounds; nothing
     links out, every card leads to our own help ---- */
  var WHEN = [['all', 'All'], ['open', 'Open now'], ['soon', 'Coming up'], ['past', 'Past rounds']];
  function whenOf(r) { return r.status === 'open' || r.status === 'rolling' ? 'open' : r.status === 'closed' ? 'past' : 'soon'; }
  var WSAY = { open: 'Open now', soon: 'Coming up', past: 'Past round' };
  function top3() { return []; }
  function groups() {
    if (!$('#bmfGroups') || !$('#bmfWhen')) { st.group = 'all'; st.when = 'all'; return; }   /* 10 Dec: the filter rows left the page */
    var pool = ranked.filter(function (x) { return st.when === 'all' || whenOf(x.r) === st.when; });
    var n = { all: pool.length }; pool.forEach(function (x) { var g = GROUP[x.r.kind] || 'grants'; n[g] = (n[g] || 0) + 1; });
    var html = '<button type="button" class="bmf-g" data-g="all" aria-pressed="' + (st.group === 'all') + '">All <span>' + n.all + '</span></button>';
    GORDER.forEach(function (g) { if (n[g]) html += '<button type="button" class="bmf-g" data-g="' + g + '" aria-pressed="' + (st.group === g) + '"><span class="gi" style="--c:var(--g-' + g + ')">' + ic(g, 18) + '</span>' + GLABEL[g] + ' <span>' + n[g] + '</span></button>'; });
    $('#bmfGroups').innerHTML = html;
    var wn = { all: ranked.length }; ranked.forEach(function (x) { var w = whenOf(x.r); wn[w] = (wn[w] || 0) + 1; });
    $('#bmfWhen').innerHTML = WHEN.map(function (w) { return '<button type="button" class="bmf-w" data-w="' + w[0] + '" aria-pressed="' + (st.when === w[0]) + '">' + w[1] + (w[0] === 'all' ? '' : ' <span>' + (wn[w[0]] || 0) + '</span>') + '</button>'; }).join('');
    [].forEach.call(page.querySelectorAll('.bmf-g'), function (b) { b.addEventListener('click', function () { st.group = b.dataset.g; groups(); list(); }); });
    [].forEach.call(page.querySelectorAll('.bmf-w'), function (b) { b.addEventListener('click', function () { st.when = b.dataset.w; if (st.group !== 'all') st.group = 'all'; groups(); list(); }); });
  }
  var top = [];
  function list() {
    var rows = ranked.filter(function (x) {
      var g = GROUP[x.r.kind] || 'grants';
      return (st.group === 'all' || st.group === g) && (st.when === 'all' || whenOf(x.r) === st.when);
    });
    var rail = $('#bmfRail');
    rail.innerHTML = rows.length ? rows.map(function (x, i) {
      var r = x.r, g = GROUP[r.kind] || 'grants', w = whenOf(r), best = false;   /* 11 Dec, Bazil: "no need to say best fit" */
      /* 10 Dec night (Bazil: "card better looking", "no need put the button"): the whole card is the link; a tinted band in the
         colour of its kind of money carries the funder's logo and a big icon; an arrow shows on hover */
      return '<a class="bmf-fc' + (best ? ' is-best' : '') + '" data-g="' + g + '" style="--c:var(--g-' + g + ')" ' + CLUB + '>' +
        '<span class="bmf-fc-art" aria-hidden="true"><span class="bmf-fc-big">' + ic(g, 132) + '</span></span>' +
        '<span class="bmf-fc-top">' + logo(r) + (best ? '<span class="bmf-fc-tag">Best fit</span>' : isNew(r) ? '<span class="bmf-fc-tag is-new">New</span>' : '') + '</span>' +
        '<span class="bmf-fc-bd"><h3 title="' + esc(r.name + ', ' + r.provider) + '">' + esc(short(r.name)) + '</h3>' +
        (r.amount_max || r.amount_min ? '<span class="bmf-fc-amt">' + esc(r.amount) + '</span>' : '') +
        '<span class="bmf-fc-meta"><span class="bmf-fc-k"><span class="gi">' + ic(g, 16) + '</span>' + esc(KIND[r.kind] || r.kind) + '</span>' +
        (r.status !== 'unknown' ? '<span class="bmf-fc-w" data-w="' + w + '"><i></i>' + WSAY[w] + '</span>' : '') + '</span>' +
        '<span class="bmf-fc-go" aria-hidden="true">' + ARROW + '</span></span></a>';
    }).join('') : '<p class="bmf-empty">Nothing here yet. Pick another filter.</p>';
    railLoop();
  }
  /* 10 Dec night (Bazil: "better moving", "auto scroll", "button down at the cards"): the row drifts on its own, slowly, and
     loops (a few cards are copied after the last so it never jumps back); it stops while a hand is on it (hover, touch, wheel,
     focus, the arrows) and starts again 3 s later. The arrows and a pause button sit under the cards (moving content must be
     pausable, WCAG 2.2.2). Reduced motion: no drift. Off screen or on another page: no drift. */
  var DR = { on: true, hover: false, hold: 0, pos: 0, loopW: 0, seen: false, t: 0, still: !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) };
  function railLoop() {
    var rail = $('#bmfRail'); if (!rail) return;
    [].forEach.call(rail.querySelectorAll('.is-clone'), function (n) { n.parentNode.removeChild(n); });
    rail.scrollLeft = 0; DR.pos = 0; DR.loopW = 0; DR.pad = parseFloat(getComputedStyle(rail).paddingLeft) || 0;   /* 11 Dec: the row runs edge to edge, the loop starts past the left gutter */
    var cards = rail.querySelectorAll('.bmf-fc');
    if (cards.length > 1 && rail.scrollWidth > rail.clientWidth + 40) {
      var frag = document.createDocumentFragment(), w = 0, k = 0;
      while (k < cards.length && w < rail.clientWidth + cards[0].offsetWidth * 2) {
        var c = cards[k].cloneNode(true); c.classList.add('is-clone'); c.classList.remove('is-best');
        c.setAttribute('aria-hidden', 'true'); c.setAttribute('tabindex', '-1');
        frag.appendChild(c); w += cards[k].offsetWidth + 16; k++;
      }
      rail.appendChild(frag);
      DR.loopW = rail.querySelector('.is-clone').offsetLeft - cards[0].offsetLeft;
    }
    rail.classList.toggle('is-drift', DR.loopW > 0 && !DR.still);
    railNav();
  }
  function railNav() {
    var rail = $('#bmfRail'); if (!rail) return;
    var max = rail.scrollWidth - rail.clientWidth - 2, loop = DR.loopW > 0;
    var pv = $('.bmf-rn.prev'), nx = $('.bmf-rn.next'), pp = $('.bmf-rp'), ctl = $('.bmf-rctl');
    if (pv) pv.disabled = !loop && rail.scrollLeft <= 2; if (nx) nx.disabled = !loop && rail.scrollLeft >= max;
    if (ctl) ctl.hidden = max <= 2;
    if (pp) pp.hidden = !loop || DR.still;
  }
  function railHold(ms) { DR.hold = performance.now() + (ms || 3000); }
  function railTick(ts) {
    requestAnimationFrame(railTick);
    var rail = $('#bmfRail'); if (!rail) return;
    var dt = DR.t ? Math.min(50, ts - DR.t) : 16; DR.t = ts;
    if (!DR.loopW || !DR.on || DR.still || DR.hover || !DR.seen || document.hidden || ts < DR.hold) { DR.pos = rail.scrollLeft; return; }
    if (Math.abs(rail.scrollLeft - DR.pos) > 3) DR.pos = rail.scrollLeft;   /* a hand moved it: carry on from there */
    DR.pos += dt * 0.034;                                                     /* 34 px a second */
    if (DR.pos >= DR.loopW + (DR.pad || 0)) DR.pos -= DR.loopW;
    rail.scrollLeft = DR.pos;
  }
  function railInit() {
    var rail = $('#bmfRail'); if (!rail) return;
    rail.addEventListener('scroll', function () { requestAnimationFrame(railNav); }, { passive: true });
    /* 11 Dec (Bazil: "auto move", "dont have pause button"): the row keeps moving under the mouse; only a hand on it (drag, touch, wheel, the arrows) holds it for 3 s */
    ['pointerdown', 'touchstart', 'wheel', 'focusin', 'keydown'].forEach(function (ev) { rail.addEventListener(ev, function () { railHold(3000); }, { passive: true }); });
    [].forEach.call(page.querySelectorAll('.bmf-rn'), function (b) {
      b.addEventListener('click', function () {
        var card = rail.querySelector('.bmf-fc'), step = card ? card.offsetWidth + 16 : rail.clientWidth * .9, back = b.classList.contains('prev');
        railHold(3500);
        if (back && DR.loopW && rail.scrollLeft < step + (DR.pad || 0)) rail.scrollLeft += DR.loopW;
        if (!back && DR.loopW && rail.scrollLeft >= DR.loopW + (DR.pad || 0)) rail.scrollLeft -= DR.loopW;
        rail.scrollBy({ left: (back ? -1 : 1) * step, behavior: 'smooth' });
      });
    });
    var pp = $('.bmf-rp');
    if (pp) pp.addEventListener('click', function () {
      DR.on = !DR.on;
      pp.setAttribute('aria-pressed', String(!DR.on));
      pp.setAttribute('aria-label', DR.on ? 'Pause the moving cards' : 'Play the moving cards');
      pp.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + (DR.on ? 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z' : 'M8 5l11 7-11 7z') + '"/></svg>';
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { DR.seen = es[0].isIntersecting; }, { threshold: 0.2 }).observe(rail);
    else DR.seen = true;
    var rs; addEventListener('resize', function () { clearTimeout(rs); rs = setTimeout(railLoop, 250); });
    requestAnimationFrame(railTick);
  }

  /* ---- the funding map: every source by stage (across) and size (up), your route drawn through it ---- */
  /* the chart: a log scale for stated amounts on top, a packed lane for "not stated" under it, the stages along the foot */
  var W = 1000, L = 124, R = 20, T = 30, PH = 330, ROW = 9;
  function y(v) { var a = Math.log(Math.max(1e4, Math.min(1e8, v))) / Math.LN10; return T + (8 - a) / 4 * PH; }
  function map() {
    if (!$('#bmfMap')) return;
    var box = $('#bmfMap'), cw = (W - L - R) / STAGES.length, svg = '', t = typeOf(st.type), pick = !!(t || st.stage);
    var used = {}, pos = {}, fitIds = {}, lanes = [], spans = {};
    ranked.slice(0, 14).forEach(function (x) { if (x.s > 30) fitIds[x.r.id] = 1; });
    ranked.forEach(function (x) {
      var idx = (x.r.stage || []).map(si).filter(function (v) { return v > -1; }); if (!idx.length) idx = [2];
      spans[x.r.id] = [Math.min.apply(null, idx), Math.max.apply(null, idx)];
      if (x.r.amount_max) return;
      var sp = spans[x.r.id], row = 0;   /* first row where this span overlaps nothing */
      while ((lanes[row] || []).some(function (o) { return !(sp[1] < o[0] || sp[0] > o[1]); })) row++;
      (lanes[row] = lanes[row] || []).push(sp); pos[x.r.id] = { row: row };
    });
    var nsTop = T + PH + 40, nsH = Math.max(1, lanes.length) * ROW, axis = nsTop + nsH + 30, H = axis + 12;
    svg += '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Funding sources by company stage and ticket size">';
    STAGES.forEach(function (s, i) {
      if (i % 2 === 0) svg += '<rect class="lane" x="' + (L + i * cw) + '" y="' + (T - 14) + '" width="' + cw + '" height="' + (axis - T - 4) + '"/>';
      svg += '<text class="ax" x="' + (L + i * cw + cw / 2) + '" y="' + axis + '" text-anchor="middle">' + s.label + '</text>';
    });
    [1e4, 1e5, 1e6, 1e7, 1e8].forEach(function (v) {
      svg += '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text class="ax" x="' + (L - 12) + '" y="' + (y(v) + 5) + '" text-anchor="end">' + money(v) + '</text>';
    });
    svg += '<text class="ax" x="' + (L - 12) + '" y="' + (nsTop + nsH / 2 + 5) + '" text-anchor="end">Not stated</text>';
    ranked.forEach(function (x, n) {
      var r = x.r, g = GROUP[r.kind] || 'grants', a = spans[r.id][0], b = spans[r.id][1];
      var x1 = L + a * cw + cw * .2, x2 = L + b * cw + cw * .8, yy;
      if (r.amount_max) {
        yy = y(r.amount_max);
        var key = Math.round(yy / ROW) + ':' + a; while (used[key]) { yy += ROW; key = Math.round(yy / ROW) + ':' + a; } used[key] = 1;
        pos[r.id] = { y: yy };
      } else { yy = nsTop + pos[r.id].row * ROW + ROW / 2; pos[r.id].y = yy; }
      svg += '<g class="src' + (fitIds[r.id] ? ' is-fit' : '') + '" data-id="' + esc(r.id) + '" style="--i:' + n + '">' +
        '<line x1="' + x1 + '" x2="' + x2 + '" y1="' + yy + '" y2="' + yy + '" stroke="' + GCOL[g] + '"' + (r.status === 'closed' ? ' stroke-dasharray="3 5"' : '') + '/>' +
        '<rect x="' + (x2 - 4) + '" y="' + (yy - 4) + '" width="8" height="8" fill="' + GCOL[g] + '"/>' +
        '<line x1="' + x1 + '" x2="' + x2 + '" y1="' + yy + '" y2="' + yy + '" stroke="transparent" stroke-width="' + ROW + '"/></g>';
    });
    /* the route: for each stage from where the company is now, the best open source that covers it */
    var note = $('#bmfRoute'), route = [];
    if (t) {
      var from = Math.max(0, si(st.stage)), seen = {};
      for (var k = from; k < STAGES.length; k++) {
        for (var j = 0; j < ranked.length; j++) {
          var c = ranked[j], cg = GROUP[c.r.kind];
          if (c.s < 20 || c.r.status === 'closed' || cg === 'advisors' || seen[c.r.id] || !c.r.amount_max) continue;
          if ((c.r.stage || []).indexOf(STAGES[k].id) < 0) continue;
          seen[c.r.id] = 1; route.push({ k: k, r: c.r }); break;
        }
      }
    }
    if (route.length > 1) {
      var pts = route.map(function (p) { return [L + p.k * cw + cw / 2, pos[p.r.id] ? pos[p.r.id].y : y(p.r.amount_max)]; });
      var d = 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L');
      svg += '<path class="route" d="' + d + '"/>';
      pts.forEach(function (p) { svg += '<rect class="route-dot" x="' + (p[0] - 3) + '" y="' + (p[1] - 3) + '" width="6" height="6"/>'; });
      svg += '<circle r="5" fill="#fff"><animateMotion dur="' + (2.2 * pts.length) + 's" repeatCount="indefinite" path="' + d + '"/></circle>';
      svg += '<text class="route-lbl" x="' + (pts[0][0] + 10) + '" y="' + (pts[0][1] - 12) + '">Your route</text>';
      note.innerHTML = 'Your route: ' + route.map(function (p) { return '<b>' + esc(p.r.name) + '</b>'; }).join(', then ') + '.';
    } else note.textContent = t ? 'Pick an earlier stage to see a full route.' : 'Pick your company above and your route lights up across the map.';
    svg += '</svg>';
    box.innerHTML = svg + '<div class="bmf-tip" id="bmfTip"></div>';
    /* the chart scales with its box: labels grow as it shrinks, so they never read under 14 px on screen */
    var sv = box.querySelector('svg'), k = sv.getBoundingClientRect().width / W;
    if (k > 0) sv.style.setProperty('--ax', Math.min(20, Math.max(14, 14 / k)).toFixed(1) + 'px');
    var mapEl = box.parentNode;
    mapEl.classList.toggle('has-pick', pick);
    tips(box);
    if ('IntersectionObserver' in window && !mapEl.classList.contains('is-in')) {
      new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { mapEl.classList.add('is-in'); o.disconnect(); } }, { threshold: .2 }).observe(mapEl);
    } else mapEl.classList.add('is-in');
  }
  function tips(box) {
    var tip = $('#bmfTip'), byId = {}; items.forEach(function (r) { byId[r.id] = r; });
    [].forEach.call(box.querySelectorAll('.src'), function (g) {
      function show() {
        var r = byId[g.dataset.id], bb = g.getBoundingClientRect(), mb = box.getBoundingClientRect();
        tip.innerHTML = '<b>' + esc(r.name) + '</b><span>' + esc(r.provider) + ', ' + esc((KIND[r.kind] || '').toLowerCase()) + '</span><em>' + esc(r.amount || 'Amount not stated') + '</em><span>' + (r.amount_text && r.amount_text !== r.amount ? esc(r.amount_text) + '</span><span>' : '') + esc(STATUS[r.status] || '') + ', checked ' + day(r.checked) + '</span>';
        var x = bb.right - mb.left + 12, yy = bb.top - mb.top - 20;
        if (x + 280 > box.clientWidth) x = bb.left - mb.left - 282;
        tip.style.left = Math.max(6, x) + 'px'; tip.style.top = Math.max(6, yy) + 'px'; tip.classList.add('on'); g.classList.add('is-hot');
      }
      function hide() { tip.classList.remove('on'); g.classList.remove('is-hot'); }
      g.addEventListener('mouseenter', show); g.addEventListener('mouseleave', hide);
      g.addEventListener('click', function () { var r = byId[g.dataset.id]; if (r) { var c = document.getElementById('bmfClub'); if (c) c.scrollIntoView({ behavior: 'smooth' }); } });
    });
  }

  /* ---- this week ---- */
  function week() {
    if (!$('#bmfSoon')) return;   /* 10 Dec evening: This week left the page */
    var m = D.meta, soon = items.filter(function (r) { return r.deadline && daysTo(r.deadline) >= 0; })
      .sort(function (a, b) { return a.deadline < b.deadline ? -1 : 1; }).slice(0, 5);
    /* 10 Dec night (Bazil: "why this look so lame without icons and visual"): each row carries the funder's logo; Closing soon
       has a bar that fills as the date gets closer (60 days out is empty) */
    function byName(n) { for (var i = 0; i < items.length; i++) if (items[i].name === n) return items[i]; return null; }
    function lg(r) { return r ? logo(r, 'bmf-wr-lg') : '<span class="bmf-logo bmf-wr-lg"><span class="bmf-wr-ic">' + ic('grants', 22) + '</span></span>'; }
    $('#bmfSoon').innerHTML = soon.length ? soon.map(function (r) {
      var n = daysTo(r.deadline), k = Math.max(.06, 1 - Math.min(n, 60) / 60);
      return '<li><a class="bmf-wr" ' + CLUB + '>' + lg(r) + '<span class="bmf-wr-t"><b>' + esc(short(r.name)) + '</b>' +
        '<span class="bmf-wr-bar" aria-hidden="true"><i style="--k:' + k.toFixed(2) + '"></i></span></span>' +
        '<em class="bmf-days">' + (n === 0 ? 'Today' : n + (n === 1 ? ' day' : ' days')) + '</em></a></li>';
    }).join('') : '<li class="bmf-wr-none">No dates announced right now. Rolling schemes are open all year.</li>';
    var pct = m.total ? m.reached / m.total : 0, c = 2 * Math.PI * 30;
    $('#bmfRing').innerHTML = '<circle class="bg" cx="37" cy="37" r="30"/><circle class="fg" cx="37" cy="37" r="30" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + c.toFixed(1) + '"/>';
    setTimeout(function () { var f = $('#bmfRing .fg'); if (f) f.style.strokeDashoffset = (c * (1 - pct)).toFixed(1); }, 300);
    $('#bmfChecked').innerHTML = '<b>' + m.reached + ' of ' + m.total + '</b> official pages re-read on ' + day(m.last_run) + '.<br><span>Next check ' + nextRun(m) + '.</span>';
    var ch = (m.changes || []).slice(0, 4);
    $('#bmfChanges').innerHTML = ch.length ? ch.map(function (c) {
      var cut = c.text.indexOf(': '), nm = cut > 0 ? c.text.slice(0, cut) : c.text, what = cut > 0 ? c.text.slice(cut + 2) : '';
      return '<li><span class="bmf-wr">' + lg(byName(nm)) + '<span class="bmf-wr-t"><b>' + esc(short(nm)) + '</b>' + (what ? '<span>' + esc(what.charAt(0).toUpperCase() + what.slice(1)) + '</span>' : '') +
        '</span><em>' + day(c.date) + '</em></span></li>';
    }).join('') : '<li class="bmf-wr-none">No changes found on the official pages this week.</li>';
    var fresh = items.filter(isNew);
    if (!fresh.length) {   /* nothing added this week: the latest additions, best fit first */
      var last = items.reduce(function (a, r) { return r.added > a ? r.added : a; }, '');
      fresh = ranked.map(function (x) { return x.r; }).filter(function (r) { return r.added === last && r.status !== 'closed'; });
    }
    $('#bmfNew').innerHTML = fresh.slice(0, 5).map(function (r) {
      return '<li><a class="bmf-wr" ' + CLUB + '>' + lg(r) + '<span class="bmf-wr-t"><b>' + esc(short(r.name)) + '</b><span>' +
        esc(KIND[r.kind] || '') + (r.amount_max ? ', ' + esc(r.amount) : '') + '</span></span><em>' + day(r.added) + '</em></a></li>';
    }).join('');
    var rv = $('#bmfReview'), q = m.review || [];
    rv.classList.toggle('has', q.length > 0);
    $('#bmfReviewList').innerHTML = q.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
  }
  function nextRun(m) {
    if (!m.next_run) return 'next Monday';
    var d = new Date(m.next_run + 'T00:00:00'), n = daysTo(m.next_run);
    return DAY[d.getDay()] + ' ' + day(m.next_run) + (n > 0 ? ', in ' + n + (n === 1 ? ' day' : ' days') : '');
  }

  /* ---- who funds: every provider with a logo, twice over so the row loops ---- */
  function who() {
    var seen = {}, list = [];
    items.forEach(function (r) { if (r.logo && !seen[r.logo]) { seen[r.logo] = 1; list.push(r); } });
    if (!list.length) { $('.bmf-who').hidden = true; return; }
    var half = Math.ceil(list.length / 2), rows = [list.slice(0, half), list.slice(half)];
    /* 15 Dec: no loading="lazy" on these logos. Their width is auto, so before loading they are 0px wide; the browser
       never counts a 0px image as on screen and the wall stayed empty. This runs only once the Funding page opens. */
    $('#bmfWho').innerHTML = rows.filter(function (r) { return r.length; }).map(function (row, k) {
      var cells = row.map(function (r) { return '<span class="bmf-wl" title="' + esc(r.provider) + '"><img src="' + esc(r.logo) + '" alt="' + esc(r.provider) + '" style="--h:' + (r.logo_h || 34) + 'px" decoding="async"></span>'; }).join('');
      return '<div class="bmf-marq' + (k ? ' rev' : '') + '" style="--dur:' + (row.length * 4.5) + 's"><div class="bmf-track">' + cells + cells + '</div></div>';
    }).join('');
    /* 10 Dec night (Bazil: "also put below international companies"): international investors that backed Malaysian
       companies, one more row; sources in assets/funding/logos-intl/manifest.json, made by tools/funding/logos_intl.py */
    fetch('js/funding-intl.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (ix) {
      var have = {}; list.forEach(function (r) { var m = /\/([a-z0-9]+)\.png/.exec(r.logo || ''); if (m) have[m[1]] = 1; });
      var ks = Object.keys(ix || {}).filter(function (k) { return !have[k]; }); if (!ks.length) return;   // a funder already in the rows above is not repeated
      var cells = ks.map(function (k) { var v = ix[k]; return '<span class="bmf-wl" title="' + esc(v.name) + '"><img src="' + esc(v.src) + '" alt="' + esc(v.name) + '" style="--h:' + (v.h || 34) + 'px" decoding="async"></span>'; }).join('');
      $('#bmfWho').insertAdjacentHTML('beforeend', '<div class="bmf-marq bmf-intl" style="--dur:' + (ks.length * 4.5) + 's"><div class="bmf-track">' + cells + cells + '</div></div>');
    }).catch(function () {});
  }

  /* ---- counts in the hero ---- */
  function counts() {
    var open = items.filter(function (r) { return r.status === 'open' || r.status === 'rolling'; }).length;
    [['total', items.length], ['open', open]].forEach(function (p) {
      var el = $('[data-bmf-count="' + p[0] + '"]'); if (!el) return;
      var t0 = null, n = p[1];
      function step(ts) { if (!t0) t0 = ts; var k = Math.min(1, (ts - t0) / 1100); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); }
      requestAnimationFrame(step); setTimeout(function () { el.textContent = n; }, 1400);
    });
    var d = $('[data-bmf-date]'); if (d) d.textContent = day(D.meta.last_run);
    var nx = $('[data-bmf-next]'); if (nx) nx.textContent = 'Next check ' + nextRun(D.meta);
  }

  /* ---- how it stays current: the 4 steps take turns ---- */
  function steps() {
    var li = page.querySelectorAll('.bmf-steps li'), i = 0, seen = false;
    if (!li.length) return;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(li[0].parentNode);
    setInterval(function () { if (!seen || document.hidden) return; [].forEach.call(li, function (x, k) { x.classList.toggle('on', k === i); }); i = (i + 1) % li.length; }, 1800);
  }

  /* ---- the weekly update sign up, on the same lead endpoint as the package pages ---- */
  function form() {
    var f = $('#bmfForm'); if (!f) return;
    var sel = f.querySelector('select[name=company_type]');
    sel.innerHTML = '<option value="">Your kind of company</option>' + TYPES.map(function (t) { return '<option value="' + t.id + '">' + esc(t.label) + '</option>'; }).join('');
    if (st.type) sel.value = st.type;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = f.querySelector('.bmf-msg'), btn = f.querySelector('button'), v = {};
      [].forEach.call(f.elements, function (el) { if (el.name) v[el.name] = el.type === 'checkbox' ? el.checked : el.value.trim(); });
      if (!v.name || !v.company || !v.email || !v.whatsapp) { msg.className = 'bmf-msg err'; msg.textContent = 'Fill in your name, company, email and WhatsApp.'; return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) { msg.className = 'bmf-msg err'; msg.textContent = 'That email does not look right.'; return; }
      var club = f.getAttribute('data-kind') === 'club';
      if (!v.consent_contact) { msg.className = 'bmf-msg err'; msg.textContent = club ? 'Tick the box so we can contact you.' : 'Tick the box so we can send you the update.'; return; }
      v.stage = st.stage || ''; v.source = 'funding_page';
      btn.disabled = true; msg.className = 'bmf-msg'; msg.textContent = 'Sending';
      fetch('/api/sales/lead.php?kind=' + (club ? 'club' : 'funding'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v) })
        .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
        .then(function (j) {
          btn.disabled = false;
          if (j && j.ok) { f.reset(); msg.className = 'bmf-msg ok'; msg.textContent = club ? 'Thank you. We will message you on WhatsApp to set a short call.' : 'You are on the list. The update comes on Mondays, only when something changes for your kind of company.'; }
          else { msg.className = 'bmf-msg err'; msg.textContent = 'That did not go through. Message us on WhatsApp instead.'; }
        })
        .catch(function () { btn.disabled = false; msg.className = 'bmf-msg err'; msg.textContent = 'That did not go through. Message us on WhatsApp instead.'; });
    });
  }

  function draw() { rank(); head(); path(); top = top3(); groups(); list(); map(); }

  var started = false;
  function start() {
    if (started) return; started = true;
    fetch('js/funding.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) {
      D = j; items = (j.items || []).filter(function (r) { return r && r.id && r.name; });
      if (!$('#bmfPath')) st.stage = null;   /* 10 Dec night: the stage road left the page (Bazil: "we already have the steps") */
      chips(); draw(); week(); who(); counts(); steps(); form();
      railInit(); railNav();
      var reflow; addEventListener('resize', function () { clearTimeout(reflow); reflow = setTimeout(map, 200); });
    }).catch(function () {
      $('#bmfRail').innerHTML = '<p class="bmf-empty">The funding list did not load. Refresh the page, or message us on WhatsApp for the latest list.</p>';
    });
  }
  /* the list loads when the Funding page is first opened, not with the home page */
  function check() { if (page.classList.contains('on') || page.offsetParent !== null) start(); }
  new MutationObserver(check).observe(page, { attributes: true, attributeFilter: ['class', 'style'] });
  addEventListener('hashchange', function () { setTimeout(check, 60); });
  check(); setTimeout(check, 400);
})();

/* links that open the Funding page at a section (the 50% offer, the Investment Club): the router shows the page, then we
   scroll to the section once it is on screen */
(function () {
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-bmf-go]');
    if (!a) return;
    var id = a.getAttribute('data-bmf-go'), n = 0;
    setTimeout(function go() {
      var t = document.getElementById(id), pg = document.getElementById('pg-funding');
      if (t && pg && pg.classList.contains('on') && t.offsetParent !== null) {
        var y = t.getBoundingClientRect().top + window.pageYOffset - (parseFloat(getComputedStyle(t).scrollMarginTop) || 90);
        window.scrollTo({ top: y, behavior: 'smooth' });
      } else if (++n < 30) setTimeout(go, 50);
    }, 80);   /* after bmx-live.js has put the new page at the top (it does that one tick after the click) */
  });
})();

/* 10 Dec: the hero video banner plays only while it is on screen and the Funding page is showing; reduced motion keeps
   the poster (the pitch photo) still */
(function () {
  var v = document.querySelector('#pg-funding .bmf-hx-vid');
  if (!v) return;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  v.muted = true;
  if (still) { v.removeAttribute('autoplay'); v.pause(); return; }
  var seen = false;
  function sync() {
    var pg = document.getElementById('pg-funding');
    var on = seen && pg && pg.classList.contains('on') && v.offsetParent !== null && !document.hidden;
    if (on && v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    else if (!on && !v.paused) v.pause();
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { seen = es[0].isIntersecting; sync(); }, { threshold: 0.15 }).observe(v);
  } else seen = true;
  document.addEventListener('visibilitychange', sync);
  addEventListener('hashchange', function () { setTimeout(sync, 80); });
  sync();
})();
/* 10 Dec evening: the 3 step visuals (tools/funding-steps-anim-1210.py) play only while they are on screen */
(function () {
  var els = document.querySelectorAll('.bmf-sv');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) { [].forEach.call(els, function (e) { e.classList.add('is-in'); }); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (x) { x.target.classList.toggle('is-in', x.isIntersecting); }); }, { threshold: .2 });
  [].forEach.call(els, function (e) { io.observe(e); });
})();
/* ==== funding 1211 (tools/funding-1211.py) ==== */
/* 11 Dec: the 1 2 3 flow plays only while the steps are on screen, all parts on one clock */
(function () {
  var el = document.querySelector('#pg-funding .bmf-flow');
  if (!el) return;
  if (!('IntersectionObserver' in window)) { el.classList.add('is-on'); return; }
  new IntersectionObserver(function (es) { es.forEach(function (x) { el.classList.toggle('is-on', x.isIntersecting); }); }, { threshold: .25 }).observe(el);
})();
/* ==== end funding 1211 ==== */
