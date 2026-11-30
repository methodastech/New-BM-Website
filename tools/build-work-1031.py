"""Port the 30 Oct design of the Work section into the site: the Work hub and Branding grid,
the Archive, the 24 case pages and the Mascot Gallery.

The design export ("brandmethod-website" in Downloads, 4 Nov) is the single-page app every
page here was first built from (tools/build-home-0918.py). Rebuilding these pages from it
would undo the hand fixes made since, so this script keeps each page's current file as the
shell (head, nav, footer, router) and swaps in only the page's own <section class="pg">:

    work.html            <- #pg-work (our Tech portfolio pane is kept: the user's 16 builds)
    logo-gallery.html    <- #pg-logo-gallery
    mascot-gallery.html  <- #pg-mascot-gallery
    archive.html         <- #pg-archive              (shell: mascot-gallery.html)
    work/work-<slug>.html <- #pg-case-<slug>, 24 pages (shell: mascot-gallery.html)

The design's rules and scripts for these pages that css/home.css and js/home.js do not have
yet go to css/work6.css and js/work6.js, linked after home.css so they win as in the design.
Every picture is pointed at the repo's copy (MAP); files the repo does not have are copied in.

    python tools/build-work-1031.py           # report only
    python tools/build-work-1031.py --write
"""
import filecmp
import html as htmllib
import json
import os
import re
import shutil
import sys
from urllib.parse import unquote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_DIR = os.path.join(os.path.expanduser('~'), 'Downloads', 'brandmethod-website')
WRITE = '--write' in sys.argv

# export asset folder -> repo folder (same file names below them)
MAP = [
    ('assets/live/work6/', 'Image/work6/'),
    ('assets/live/Image/', 'Image/'),
    ('assets/live/logo-gallery-images/', 'Image/logo-gallery-images/'),
    ('assets/live/work-images/', 'work-images/'),
    ('assets/home/mascot/', 'Image/mascot/'),
    ('assets/home/tech/', 'work-images/'),
]
# the case folders the first port named <x>-images under Image/work6/
IMAGES_DIR = re.compile(r'^assets/live/([a-z0-9-]+-images)/')
# an existing repo file that differs from the design's is replaced only in these folders (the case work);
# anywhere else the repo's copy is kept, since other pages use it too
REPLACE_IN = ('Image/work6/', 'Image/mascot/')

PAGES = {
    'home': '/', 'about': 'about.html', 'work': 'work.html', 'services': 'services.html', 'pricing': 'pricing.html',
    'resources': 'resources.html', 'contact': 'contact.html', 'culture': 'culture.html',
    'logo-gallery': 'logo-gallery.html', 'mascot-gallery': 'mascot-gallery.html', 'tech-portfolio': 'portfolio.html',
    'archive': 'archive.html',
}
BUILDS_LIVE = '26 live builds'  # the Tech portfolio count (31 Oct edit; Trinidad Hospitality and FAR Capital added 11 Nov, PeopleX 14 Nov, Simple Matcha 16 Nov)


def die(msg):
    sys.exit('build-work-1031: ' + msg)


def read(p):
    return open(p, encoding='utf-8').read()


def element_end(s, start, tag):
    depth = 0
    for m in re.compile(r'<(/?)%s\b' % tag).finditer(s, start):
        depth += -1 if m.group(1) else 1
        if depth == 0:
            return s.index('>', m.start()) + 1
    die('unbalanced <%s> from %d' % (tag, start))


MG_BAR = '<div class="searchbar rv"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input id="mgSearch" type="text" placeholder="Search by mascot, industry, or keyword..." aria-label="Search mascot gallery"></div>'
MG_AFTER = '<p class="bmx-empty" id="mgEmpty" hidden>No mascot matches that search.</p><script>(function(){var q=document.getElementById(\'mgSearch\'),e=document.getElementById(\'mgEmpty\');if(!q)return;q.addEventListener(\'input\',function(){var v=q.value.trim().toLowerCase(),n=0;document.querySelectorAll(\'#pg-mascot-gallery .wk6m-grid .wk6m-card\').forEach(function(c){var ok=!v||(c.getAttribute(\'data-q\')||\'\').indexOf(v)>-1;c.classList.toggle(\'hide\',!ok);if(ok)n++});if(e)e.hidden=n>0;});})();</script>'


def mascot_search(s):
    """The Mascot Gallery's search (the user's 10 Nov ask): a bar above the grid, as on the Logo Gallery, then an empty
    note and the filter. The cards' data-q holds the search text."""
    if 'id="mgSearch"' in s:
        return s
    a = s.index('<div class="wk6m-grid">')
    b = element_end(s, a, 'div')
    return s[:a] + MG_BAR + s[a:b] + MG_AFTER + s[b:]


LG_EMPTY = '<p class="bmx-empty" id="lgEmpty" hidden>No logo matches that search.</p>'
LG_PAGER = '<nav class="lg-pager" id="lgPager" aria-label="Logo gallery pages" hidden></nav><script>(function(){var g=document.getElementById(\'lgGrid\'),nav=document.getElementById(\'lgPager\'),q=document.getElementById(\'lgSearch\');if(!g||!nav)return;var PER=10,page=1,mq=matchMedia(\'(max-width:767px)\');function draw(){var all=[].slice.call(g.querySelectorAll(\'.bmx-lcard\')),on=all.filter(function(c){return !c.classList.contains(\'hide\')});all.forEach(function(c){c.classList.remove(\'lg-off\')});var n=Math.ceil(on.length/PER);if(!mq.matches||n<2){nav.hidden=true;nav.innerHTML=\'\';return}if(page>n)page=n;on.forEach(function(c,i){if(i<(page-1)*PER||i>=page*PER)c.classList.add(\'lg-off\')});var h=\'<button type="button" data-p="\'+(page-1)+\'" aria-label="Previous page"\'+(page<2?\' disabled\':\'\')+\'>&larr;</button>\';for(var i=1;i<=n;i++)h+=\'<button type="button" data-p="\'+i+\'"\'+(i===page?\' aria-current="page" class="on"\':\'\')+\'>\'+i+\'</button>\';h+=\'<button type="button" data-p="\'+(page+1)+\'" aria-label="Next page"\'+(page>=n?\' disabled\':\'\')+\'>&rarr;</button>\';nav.innerHTML=h;nav.hidden=false}nav.addEventListener(\'click\',function(e){var b=e.target.closest(\'button[data-p]\');if(!b||b.disabled)return;page=+b.getAttribute(\'data-p\');draw();var t=(q&&q.closest(\'.searchbar\'))||g;scrollTo({top:t.getBoundingClientRect().top+scrollY-90,behavior:\'smooth\'})});if(q)q.addEventListener(\'input\',function(){page=1;setTimeout(draw,0)});(mq.addEventListener?mq.addEventListener(\'change\',draw):mq.addListener(draw));draw();})();</script>'


def logo_pager(s):
    """Logo Gallery on phones (the user's 10 Nov ask): ten logos a page, with page numbers under the grid."""
    if 'id="lgPager"' in s or LG_EMPTY not in s:
        return s
    return s.replace(LG_EMPTY, LG_EMPTY + LG_PAGER, 1)


def page_section(s, pid):
    m = re.search(r'<section class="pg[^"]*" id="pg-%s"' % re.escape(pid), s)
    if not m:
        die('no #pg-%s' % pid)
    return m.start(), element_end(s, m.start(), 'section')


def page_url(pid):
    if pid in PAGES:
        return PAGES[pid]
    if pid.startswith('case-'):
        return 'work/work-%s.html' % pid[5:]
    if pid.startswith('logo-'):
        p = 'logo-page/%s.html' % pid[5:]
        return p if os.path.exists(os.path.join(ROOT, p)) else 'logo-gallery.html'
    return None


def relink(s, self_url):
    """#page links -> the real page; the data-page that the router would catch is dropped."""
    def a_tag(m):
        tag = m.group(0)
        pm = re.search(r'\sdata-page="([^"]+)"', tag)
        hm = re.search(r'\shref="#([a-z0-9-]+)"', tag)
        pid = pm.group(1) if pm else (hm.group(1) if hm else None)
        url = page_url(pid) if pid else None
        if not url:
            return tag
        if pm:
            tag = tag.replace(pm.group(0), '')
        if re.search(r'\shref="[^"]*"', tag):
            return re.sub(r'\shref="[^"]*"', ' href="%s"' % url, tag, count=1)
        return tag[:-1] + ' href="%s">' % url
    return re.sub(r'<a\b[^>]*>', a_tag, s)


class Assets:
    def __init__(self):
        self.copy, self.kept, self.missing = {}, set(), set()

    def repo_path(self, path):
        for pre, repl in MAP:
            if path.startswith(pre):
                return repl + path[len(pre):]
        m = IMAGES_DIR.match(path)
        if m:
            return 'Image/work6/%s/%s' % (m.group(1), path[m.end():])
        return None

    def sub(self, text, prefix=''):
        def one(m):
            raw = m.group(0)
            path = unquote(htmllib.unescape(raw)).split('?')[0]
            new = self.repo_path(path)
            if new is None:
                self.missing.add(path)
                return raw
            src = os.path.join(SRC_DIR, path)
            dst = os.path.join(ROOT, new)
            if not os.path.isfile(src):
                if os.path.isfile(dst):
                    return prefix + new.replace(' ', '%20')
                self.missing.add(path)
                return raw
            if not os.path.isfile(dst):
                self.copy[dst] = src
            elif not filecmp.cmp(src, dst, shallow=False):
                if new.startswith(REPLACE_IN):
                    self.copy[dst] = src
                else:
                    self.kept.add(new)
            return prefix + new.replace(' ', '%20')
        return re.sub(r'assets/(?:live|home)/[^"\'()\s,]+?\.(?:webp|png|jpe?g|gif|svg|mp4|webm|avif|vtt)(?:\?v=[0-9a-z]+)?', one, text)


# ---------------------------------------------------------------- CSS: rules these pages need
RELEVANT = re.compile(r'wk6|wk-chip|bmx-wkp|wkcard|wkgrid|wk-filters|bmx-pane\b|bmx-panel|bmx-detail|'
                      r'#pg-(?:work|archive|case-[a-z0-9-]+|mascot-gallery)\b')


def css_blocks(css, media=()):
    """Flatten to (media chain, head, body) in source order; @keyframes and @font-face stay whole."""
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    out, j = [], 0
    while True:
        k = css.find('{', j)
        if k < 0:
            break
        head = css[j:k].strip()
        d, e = 1, k + 1
        while d and e < len(css):
            d += {'{': 1, '}': -1}.get(css[e], 0)
            e += 1
        body = css[k + 1:e - 1]
        if re.match(r'@(media|supports|container)\b', head):
            out += css_blocks(body, media + (head,))
        else:
            out.append((media, head, body.strip()))
        j = e
    return out


def norm_sel(s):
    return re.sub(r'\s+', '', s.replace("'", '"'))


# Selectors of the design's bmx-live.css that match an element inside these sections, read from the
# design page itself (scratch tool matchsel.js; regenerate when the design changes). Catches the rules
# whose names say nothing about Work, such as "html body .bmx-wk{min-height:0}".
MATCHED = {norm_sel(x) for x in json.load(open(os.path.join(ROOT, 'tools', 'work6-selectors.json'), encoding='utf-8'))}


EXTRA_OK = re.compile(r'\.bmx-wk\b|\.bmx-p[mtcd]\b|\.bmx-work\b|\.bmx-back\b|\.bmx-lcard\b|\.wkcat\b')
EXTRA_NO = re.compile(r'section-inner|bmx-tgrid|bmx-lgrid|bmx-shot|\.pg>|\.page-hero\b|cta-band')


def build_css(assets, report=False):
    ours = {(m, h): b for m, h, b in css_blocks(read(os.path.join(ROOT, 'css/home.css')))}
    blocks = css_blocks(read(os.path.join(SRC_DIR, 'assets/bmx-live.css')))
    picked, frames = [], set()
    for m, h, b in blocks:
        if h.startswith('@'):
            continue
        if ours.get((m, h)) == b:
            continue
        if not RELEVANT.search(h):
            # a rule found only by matching: just the Work hero, hub panels, back link and cards. The design's
            # site-wide gutters, hero and band paddings and gallery thumbnails stay as the rest of the site has them
            if norm_sel(h) not in MATCHED or not EXTRA_OK.search(h) or EXTRA_NO.search(h):
                continue
            if report:
                print('  + %s%s{%s}' % (' '.join(m) + ' ' if m else '', h[:90], b[:90]))
        picked.append((m, h, b))
        frames.update(re.findall(r'animation(?:-name)?\s*:\s*([A-Za-z0-9_-]+)', b))
        frames.update(re.findall(r'animation\s*:[^;]*?\b([A-Za-z][A-Za-z0-9_-]*(?:wk6|wkp|mem|pose|cast)[A-Za-z0-9_-]*)', b))
    keyf = [(m, h, b) for m, h, b in blocks if h.startswith('@keyframes')
            and h.split()[1] in frames and ours.get((m, h)) != b]
    out, cur = [], None
    for m, h, b in keyf + picked:
        if m != cur:
            if cur:
                out.append('}' * len(cur))
            out.append(''.join(x + '{' for x in m))
            cur = m
        out.append('%s{%s}' % (h, b))
    if cur:
        out.append('}' * len(cur))
    css = '\n'.join(x for x in out if x)
    css = assets.sub(css, prefix='../')
    head = ('/* The 30 Oct design of the Work section (hub, Branding grid, archive, case pages, mascot gallery):\n'
            '   the rules of the design export\'s assets/bmx-live.css that css/home.css does not have yet.\n'
            '   Generated by tools/build-work-1031.py; edit the design, then rebuild. */\n')
    return head + css + '\n' + LOCAL_CSS, len(picked), len(keyf)


# This site's own adjustments, after the design's rules.
LOCAL_CSS = '''/* --- site adjustments --- */
/* case pages: the design's nav is clear at the top of a page, so its "Back to work" may sit under it; this site's
   nav is solid white, so the case header starts under the nav (--wk6-navb is its measured bottom, js/work6.js) */
html body .pg[id^="pg-case-"] .wk6-chead{padding-top:calc(var(--wk6-navb,72px) + clamp(16px,2.4vw,34px))!important}
/* Mascot Gallery: the cast frame at the design's height (its rule is site-wide there, so it is set here for this page) */
html body #pg-mascot-gallery .bmx-bnr .bmx-field{height:clamp(220px,24vw,340px)!important}
@media (max-width:767px){html body #pg-mascot-gallery .bmx-bnr .bmx-field{height:clamp(180px,46vw,260px)!important}}
/* the cast film fills its frame in every browser: Firefox keeps a positioned video at its own 4:3 shape unless its size
   is given, which left the frame's background showing as a band on each side */
html body #pg-mascot-gallery .wk6-castv{position:absolute;inset:0;overflow:hidden}
html body #pg-mascot-gallery .wk6-castv video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 50%;display:block}
/* Logo and mascot cards that open nothing: no hover, so they do not look like links (10 Nov). A card that is a link
   (an <a>, like Santa Barbara's mascot) keeps its hover. */
html body div.bmx-lcard:hover .bmx-lthumb{transform:none!important;box-shadow:none!important}
html body div.bmx-lcard:hover .bmx-lthumb img,html body div.wk6m-card:hover .wk6m-fig img{transform:none!important}
html body div.wk6m-card:hover .wk6-name{color:#0f0f0f!important}
html body div.bmx-lcard,html body div.wk6m-card{cursor:default!important}
html body a.bmx-lcard,html body a.wk6m-card{cursor:pointer!important}
/* Phones (10 Nov): the four collection tiles on Work sit two by two, so their names and counts are not cut off. The
   four-column rule above is not inside a media query and loads after home.css, so it overrode the phone layout there. */
@media (max-width:767px){
html body .bmx-hub .bmx-panels{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:12px!important}
html body .bmx-hub .bmx-pt{padding:12px 12px 14px!important;gap:5px!important}
html body .bmx-hub .bmx-panel h3{font-size:17px!important;line-height:1.2!important}
html body .bmx-hub .bmx-panel h3 .arr,html body .bmx-hub .bmx-pd{display:none!important}
html body .bmx-hub .bmx-pc{margin:0!important;align-self:flex-start!important;font-size:9.5px!important;letter-spacing:.1em!important}
}
/* Phones (10 Nov, galleries): the page starts below the 60px nav, so "Back to work" is no longer hidden under it */
@media (max-width:767px){
html body #pg-mascot-gallery .page-hero,html body #pg-logo-gallery .page-hero{padding-top:calc(var(--wk6-navb,60px) + 20px)!important}
}
/* Logo Gallery on phones (10 Nov): ten logos a page, with page numbers under the grid (the pager script is in the page) */
html body #pg-logo-gallery .bmx-lcard.lg-off{display:none!important}
.lg-pager{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:8px 0 10px}
.lg-pager[hidden]{display:none}
.lg-pager button{min-width:44px;height:44px;padding:0 10px;border:1px solid rgba(15,15,15,.16);background:#fff;color:#0f0f0f;font-family:var(--font-body);font-size:15px;cursor:pointer;transition:background .25s,color .25s,border-color .25s}
.lg-pager button.on{background:var(--accent,#1a26de);border-color:var(--accent,#1a26de);color:#fff}
.lg-pager button:disabled{opacity:.35;cursor:default}
/* Mascot Gallery search (10 Nov): the same space under the bar as on the Logo Gallery */
html body #pg-mascot-gallery .bmx-body .searchbar{margin-bottom:clamp(32px,3.4vw,48px)!important}
/* Branding grid (27 Nov package): the studio's ranking, a small number on each card's picture corner (portfolio/lib.php bm_rank) */
#pg-work .wk6-rank{position:absolute;top:10px;right:10px;z-index:2;display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 5px;border-radius:4px;background:rgba(17,17,17,.42);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:rgba(255,255,255,.82);pointer-events:none}
#pg-work .wk6-rank-n{font-family:var(--font-body);font-weight:500;font-size:10px;line-height:1;letter-spacing:.02em;font-variant-numeric:lining-nums tabular-nums}
'''


# ---------------------------------------------------------------- JS: the case page and grid scripts
JS_MARKS = ['/* 6 Oct 2026: Work grid.', '/* 7 Oct 2026: case pages, Pentagram', '/* 26 Oct 2026: a case film with data-loop-from']


def build_js():
    js = read(os.path.join(SRC_DIR, 'assets/bmx-live.js'))
    parts = []
    for mark in JS_MARKS:
        a = js.find(mark)
        if a < 0:
            die('script block not found: ' + mark)
        b = js.index('(function', a)
        depth, end = 0, None
        for m in re.compile(r'[{}]').finditer(js, js.index('{', b)):
            depth += 1 if m.group(0) == '{' else -1
            if depth == 0:
                end = m.end()
                break
        call = re.compile(r'\s*\)\s*\(\s*\)\s*;?').match(js, end)
        if not call:
            die('script block does not end in })(): ' + mark)
        parts.append(js[a:call.end()])
    return ('/* The 30 Oct design of the Work section: the Work grid, the case pages\' "About the project" button\n'
            '   and the case films, from the design export\'s assets/bmx-live.js. Generated by tools/build-work-1031.py. */\n'
            + '\n\n'.join(parts) + '\n' + LOCAL_JS)


# the site's own addition: the case films start when they come near the screen (tools/case-films.py marks them)
LOCAL_JS = r'''
/* 10 Nov: case films that tools/case-films.py marked data-bm-autoplay (preload="none") load and play only when they
   come near the screen, and pause when they leave it, so a case page no longer downloads every film when it opens. */
(function(){
  var vs=document.querySelectorAll('video[data-bm-autoplay]');
  if(!vs.length) return;
  function play(v){ v.muted=true; if(!v._bmOn){ v._bmOn=1; v.preload='auto'; } var p=v.play(); if(p&&p.catch) p.catch(function(){}); }
  if(!('IntersectionObserver' in window)){ vs.forEach(play); return; }
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){
    var v=e.target;
    if(e.isIntersecting){ if(v.paused) play(v); }
    else if(v._bmOn && !v.paused){ v.pause(); }
  }); },{rootMargin:'300px 0px'});
  vs.forEach(function(v){ io.observe(v); });
})();
'''


# ---------------------------------------------------------------- pages
def set_head(s, out, title, desc):
    url = 'https://brandmethod.co/' + out
    title, desc = htmllib.escape(title), htmllib.escape(desc)
    s = re.sub(r'<title>.*?</title>', '<title>%s</title>' % title, s, count=1, flags=re.S)
    for pat in (r'(<meta name="description" content=")[^"]*', r'(<meta property="og:description" content=")[^"]*',
                r'(<meta name="twitter:description" content=")[^"]*'):
        s = re.sub(pat, lambda m: m.group(1) + desc, s, count=1)
    for pat in (r'(<meta property="og:title" content=")[^"]*', r'(<meta name="twitter:title" content=")[^"]*'):
        s = re.sub(pat, lambda m: m.group(1) + title, s, count=1)
    for pat in (r'(<link rel="canonical" href=")[^"]*', r'(<meta property="og:url" content=")[^"]*'):
        s = re.sub(pat, lambda m: m.group(1) + url, s, count=1)
    return s


def once(s, old, new, label):
    n = s.count(old)
    if n != 1:
        die('anchor "%s" found %d times in the shell' % (label, n))
    return s.replace(old, new)


def into_shell(shell, shell_pid, section, pid, out, title=None, desc=None):
    a, b = page_section(shell, shell_pid)
    s = shell[:a] + section + shell[b:]
    # the 7 Oct mascot layout (a 16:9 cast frame, the old card grid): the design's rules replace it
    s = re.sub(r'<style id="mg-layout-1013">.*?</style>', '', s, count=1, flags=re.S)
    if pid != shell_pid:
        s = once(s, 'var _start=%s;' % json.dumps(shell_pid), 'var _start=%s;' % json.dumps(pid), 'router start')
    # the page bridge's own id (the mascot page's still said logo-gallery, from the page it was cloned from)
    s, n = re.subn(r'(var P=\{"[^}]*\}, SELF=)"[^"]*";', lambda m: m.group(1) + json.dumps(pid) + ';', s, count=1)
    if n != 1:
        die('page bridge not found')
    # the bridge's page map learns the archive, so the router sends #archive there
    # (only the bridge's own map: a later script has an unrelated var P={tl:...})
    s = s.replace('var P={"archive":"archive.html",tl:', 'var P={tl:')
    s = re.sub(r'(var P=\{)(?="about")', r'\1"archive":"archive.html",', s, count=1)
    if title:
        s = set_head(s, out, title, desc)
    # the section's own styles and scripts, after css/home.css as in the design
    css_link = '<link id="bm-work6" rel="stylesheet" href="css/work6.css?v=%s">' % VERSION
    js_tag = '<script id="bm-work6-js" src="js/work6.js?v=%s" defer></script>' % VERSION
    s = re.sub(r'<link id="bm-work6"[^>]*>|<script id="bm-work6-js"[^>]*></script>', '', s)
    m = re.search(r'<link id="bm-live-0916"[^>]*>', s)
    s = s[:m.end()] + css_link + js_tag + s[m.end():]
    depth = out.count('/')
    if depth and '<base href=' not in s:
        s = once(s, '<meta charset="utf-8"/>', '<meta charset="utf-8"/><base href="%s">' % ('../' * depth), 'base')
        s = s.replace('href="#', 'href="%s#' % out)
    return s


VERSION = '20261130a'


def case_meta(pid, section):
    """Title and description: the old case page's own (search engines have them), else the design's."""
    old = os.path.join(ROOT, 'work', 'work-%s.html' % pid[5:])
    if os.path.isfile(old):
        o = read(old)
        t = re.search(r'<title>(.*?)</title>', o, re.S)
        d = re.search(r'<meta name="description" content="([^"]*)"', o)
        if t and d:
            return htmllib.unescape(t.group(1).strip()), htmllib.unescape(d.group(1))
    name = re.search(r'<h1 class="wk6-ctitle[^"]*"[^>]*>(.*?)</h1>', section, re.S)
    lede = re.search(r'<p class="wk6-clede[^"]*"[^>]*>(.*?)</p>', section, re.S)
    strip = lambda x: re.sub(r'\s+', ' ', htmllib.unescape(re.sub(r'<[^>]+>', '', x))).strip()
    return '%s | Brand Method' % strip(name.group(1)), strip(lede.group(1)) if lede else ''


def main():
    ex = read(os.path.join(SRC_DIR, 'index.html'))
    assets = Assets()
    work_shell = read(os.path.join(ROOT, 'work.html'))
    mascot_shell = read(os.path.join(ROOT, 'mascot-gallery.html'))
    outputs = {}

    def section(pid, self_url):
        a, b = page_section(ex, pid)
        x = relink(ex[a:b], self_url)
        x = x.replace('href="https://brandmethod.co/website/', 'href="website/')
        x = assets.sub(x)
        # Go Bunny without its yellow coin, the head as big as Spirochi's (the user's 4 Nov edit)
        return re.sub(r'(--h:)[\d.]+("><img src=")Image/mascot/cut/gobunny\.webp',
                      r'\g<1>0.9\2Image/mascot/cut/gobunny-head.webp', x)

    # Work: the design's section with our Tech portfolio pane and count
    w = section('work', 'work.html')
    ours_a, ours_b = page_section(work_shell, 'work')
    ours = work_shell[ours_a:ours_b]
    pane_re = r'<div class="bmx-pane[^"]*" id="bmxPane-tech'
    pm_ours, pm_new = re.search(pane_re, ours), re.search(pane_re, w)
    if not pm_ours or not pm_new:
        die('Tech portfolio pane not found')
    our_pane = ours[pm_ours.start():element_end(ours, pm_ours.start(), 'div')]
    w = w[:pm_new.start()] + our_pane + w[element_end(w, pm_new.start(), 'div'):]
    # the hub panel and the grid's "More of the work" tile
    w = re.sub(r'(<span class="(?:bmx-pc|wk6-more-c)">)\d+ live builds(</span>)', r'\g<1>%s\2' % BUILDS_LIVE, w)
    # the Tech portfolio panel's strip of screenshots: the builds the user removed on 31 Oct stay out
    w = re.sub(r'<span><img src="Image/portfolio/(?:contenthub|brandstrategy)-ss\.webp"[^>]*></span>', '', w)
    outputs['work.html'] = into_shell(work_shell, 'work', w, 'work', 'work.html')

    outputs['mascot-gallery.html'] = into_shell(mascot_shell, 'mascot-gallery', mascot_search(section('mascot-gallery', 'mascot-gallery.html')),
                                                'mascot-gallery', 'mascot-gallery.html')
    logo_shell = read(os.path.join(ROOT, 'logo-gallery.html'))
    outputs['logo-gallery.html'] = into_shell(logo_shell, 'logo-gallery', logo_pager(section('logo-gallery', 'logo-gallery.html')),
                                              'logo-gallery', 'logo-gallery.html')
    outputs['archive.html'] = into_shell(mascot_shell, 'mascot-gallery', section('archive', 'archive.html'), 'archive',
                                         'archive.html', 'Project Archive | Brand Method',
                                         'Earlier Brand Method branding projects, kept on record.')
    cases = re.findall(r'<section class="pg[^"]*" id="pg-(case-[a-z0-9-]+)"', ex)
    for pid in cases:
        out = 'work/work-%s.html' % pid[5:]
        x = section(pid, out)
        title, desc = case_meta(pid, x)
        outputs[out] = into_shell(mascot_shell, 'mascot-gallery', x, pid, out, title, desc)

    css, nrules, nkf = build_css(assets)
    js = build_js()

    print('pages: %d (%d case pages)' % (len(outputs), len(cases)))
    print('css/work6.css: %d rules, %d keyframes, %d bytes' % (nrules, nkf, len(css)))
    print('js/work6.js: %d bytes' % len(js))
    size = sum(os.path.getsize(s) for s in assets.copy.values())
    new = [d for d in assets.copy if not os.path.exists(d)]
    print('files to copy: %d (%d new, %d replaced), %.1f MB' % (len(assets.copy), len(new), len(assets.copy) - len(new), size / 1e6))
    if assets.kept:
        print('repo copy kept (differs from the design): %d, e.g. %s' % (len(assets.kept), sorted(assets.kept)[:5]))
    if assets.missing:
        die('no file for:\n  ' + '\n  '.join(sorted(assets.missing)))
    if not WRITE:
        print('report only; run with --write')
        return
    for dst, src in assets.copy.items():
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copyfile(src, dst)
    for out, s in outputs.items():
        open(os.path.join(ROOT, out), 'w', encoding='utf-8', newline='\n').write(s)
    open(os.path.join(ROOT, 'css/work6.css'), 'w', encoding='utf-8', newline='\n').write(css)
    open(os.path.join(ROOT, 'js/work6.js'), 'w', encoding='utf-8', newline='\n').write(js)
    print('written')
    import subprocess
    # the case films: a WebM next to each MP4 and start-on-approach instead of autoplay (tools/case-films.py)
    r = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'case-films.py'), '--write'], cwd=ROOT, capture_output=True, text=True)
    print('tools/case-films.py:', (r.stdout + r.stderr).strip().splitlines()[-1] if (r.stdout + r.stderr).strip() else r.returncode)
    if r.returncode:
        die('tools/case-films.py failed: run it by hand')
    # The Branding cards are taken from the export into portfolio/data/branding.json (projects the team added
    # through the MCP keep their place); the Logo and Mascot lists stay as the team left them. Then every card,
    # count and "Next project" link is rebuilt from the lists.
    import subprocess
    r = subprocess.run(['php', os.path.join(ROOT, 'portfolio', 'extract.php'), '--write', '--only=branding'], cwd=ROOT, capture_output=True, text=True)
    print('portfolio/extract.php:', ' | '.join((r.stdout + r.stderr).strip().splitlines()))
    if r.returncode or 'does not come back' in r.stderr:
        die('portfolio/extract.php failed: run it by hand')
    r = subprocess.run(['php', os.path.join(ROOT, 'portfolio', 'build.php')], cwd=ROOT, capture_output=True, text=True)
    print('portfolio/build.php:', (r.stdout or r.stderr).strip().splitlines()[-1] if (r.stdout or r.stderr) else r.returncode)
    if r.returncode:
        die('portfolio/build.php failed: run it by hand')


if __name__ == '__main__':
    main()
