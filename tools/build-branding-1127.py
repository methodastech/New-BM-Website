"""Port the 27 Nov Branding Projects package into the site: the 24 case pages, the Archive and the Branding grid's
cards (order, lines, tags and covers).

The package ("brand method portfolio 27 nov" in Downloads, README-BRANDING-UPLOAD.md) is the design export's index.html
with the approved Branding work. Unlike tools/build-work-1031.py, this script does not rebuild the Work hub, the Logo
Gallery or the Mascot Gallery: the package leaves those as they are.

    work/work-<slug>.html  <- #pg-case-<slug>   (shell: the page's own current file, so its head and nav stay)
    archive.html           <- #pg-archive       (shell: archive.html)
    portfolio/data/branding.json <- the grid's cards, in the package's order; then portfolio/build.php rebuilds the grid
                                    in work.html and the "Next project" panel of every case page from it

What the package does differently from the 30 Oct design, and how it is kept:
  - pictures and films load as they come near the screen (data-src, data-poster, data-autoplay); the package's own
    small loader goes in after each section (<script id="bm-case-lazy">), since js/work6.js does not have it
  - many films have a lighter AV1 copy listed first; no WebM is made for them (tools/case-films.py skips links with ?v=)
  - every link carries ?v=<hash>, kept here, so the server's one-year cache never serves an old picture under a new page
  - card covers and posters use the lighter 1400 px copies (assets/opt/...), stored next to the full size files
The grid's new rank badges (a number on each card) are not ported: portfolio/lib.php renders the cards and has no rank.

    python tools/build-branding-1127.py           # report only
    python tools/build-branding-1127.py --write
"""
import filecmp
import html as htmllib
import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
from urllib.parse import unquote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_DIR = os.path.join(os.path.expanduser('~'), 'Downloads', 'brand method portfolio 27 nov')
WRITE = '--write' in sys.argv

# the 31 Oct port's helpers (section cutting, link rewriting)
_spec = importlib.util.spec_from_file_location('bw1031', os.path.join(ROOT, 'tools', 'build-work-1031.py'))
bw = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(bw)

MAP = [
    ('assets/live/work6/', 'Image/work6/'),
    ('assets/opt/live/work6/', 'Image/work6/'),          # <name>-w1400.webp next to <name>.webp
    ('assets/live/work-images/', 'work-images/'),
    ('assets/opt/live/work-images/', 'work-images/'),
    ('assets/live/Image/', 'Image/'),
]
REPLACE_IN = ('Image/work6/',)

# The package's loader (the last script of its index.html), verbatim.
LOADER_MARK = 'P.play=function(){if(this.tagName==="VIDEO"'
# The package's loader fills a film's data-src only when a script calls play(); a film with its own controls (MyHero's
# explainer) is started by the browser's play button, which does not, so it had no source and never played. Such a
# film gets its source at once; its preload="none" still keeps it from downloading before play is pressed.
CONTROLS_FIX = ('(function(){[].forEach.call(document.querySelectorAll("video[controls]"),function(v){'
                'var ss=v.querySelectorAll("source[data-src]");if(!ss.length)return;'
                'for(var i=0;i<ss.length;i++){ss[i].src=ss[i].getAttribute("data-src");ss[i].removeAttribute("data-src")}'
                'v._armed=1;v.load()})})();')


def read(p):
    return open(p, encoding='utf-8').read()


class Assets:
    def __init__(self):
        self.copy, self.kept, self.missing = {}, set(), set()

    def sub(self, text):
        def one(m):
            raw, query = m.group(1), m.group(2) or ''
            path = unquote(htmllib.unescape(raw))
            new = next((repl + path[len(pre):] for pre, repl in MAP if path.startswith(pre)), None)
            src = os.path.join(SRC_DIR, path)
            dst = os.path.join(ROOT, new) if new else None
            if new is None or not (os.path.isfile(src) or os.path.isfile(dst)):
                self.missing.add(path)
                return m.group(0)
            if not os.path.isfile(src):   # not in the package (unchanged since the last upload): the repo's copy
                self.kept.add(new)
            elif not os.path.isfile(dst):
                self.copy[dst] = src
            elif not filecmp.cmp(src, dst, shallow=False):
                if new.startswith(REPLACE_IN):
                    self.copy[dst] = src
                else:
                    self.kept.add(new)
            return new.replace(' ', '%20') + query
        return re.sub(r'(assets/(?:live|opt/live)/[^"\'()\s,?]+?\.(?:webp|png|jpe?g|gif|svg|mp4|webm|avif|vtt))(\?v=[0-9a-z]+)?', one, text)


def loader(ex):
    for m in re.finditer(r'<script\b[^>]*>(.*?)</script>', ex, re.S):
        if LOADER_MARK in m.group(1):
            return '<script id="bm-case-lazy">' + m.group(1).strip() + CONTROLS_FIX + '</script>'
    bw.die('the package\'s picture and film loader was not found')


def plain(x):
    return re.sub(r'\s+', ' ', htmllib.unescape(re.sub(r'<[^>]+>', '', x)).replace(' ', ' ')).strip()


def lede(section):
    m = re.search(r'<p class="wk6-clede[^"]*"[^>]*>(.*?)</p>', section, re.S)
    return plain(m.group(1)) if m else ''


def name_of(section):
    return plain(re.search(r'<h1 class="wk6-ctitle[^"]*"[^>]*>(.*?)</h1>', section, re.S).group(1))


# Load audit, 30 Nov (fix 1): the stylesheets that size a case page's pictures are linked at the very end of the page,
# and the package's pictures carry their full size (width="2880"), so until those stylesheets apply a slow phone drew
# every picture 2880 px wide and the page jumped from 28,000 to 4,700 px tall (layout shift 1.29). This rule in the head
# keeps pictures and films inside the screen from the first paint; :where() gives it no weight, so every rule of the
# stylesheets still wins once they apply.
FIT_STYLE = '<style id="bm-case-fit">:where(.wk6-case) :where(img,video){max-width:100%;height:auto}</style>'


def head_fit(s):
    s = re.sub(r'<style id="bm-case-fit">.*?</style>', '', s, count=1, flags=re.S)
    if s.count('</head>') != 1:
        bw.die('no single </head>')
    return s.replace('</head>', FIT_STYLE + '</head>')


def eager_hero(section):
    """Load audit, 30 Nov (fix 2): an opening picture given as data-src waited for the page's script before it started
    downloading, so on a phone it showed 6 to 13 s in. The first picture of the case's hero loads at once, first in line;
    everything below it stays lazy. An opening film keeps its poster on approach (those showed in 3 to 5 s)."""
    a = section.find('<section class="wk6-chero"')
    if a < 0:
        return section
    b = section.index('</section>', a)
    m = re.search(r'<(img|video)\b[^>]*>', section[a:b])
    if not m or m.group(1) != 'img' or ' data-src="' not in m.group(0):
        return section
    tag = m.group(0)
    new = tag.replace(' data-src="', ' src="', 1).replace(' loading="lazy"', '')
    new = new[:-1] + ' fetchpriority="high">' if 'fetchpriority' not in new else new
    return section[:a + m.start()] + new + section[a + m.end():]


def swap(shell, pid, section, lazy):
    a, b = bw.page_section(shell, pid)
    rest = shell[b:]
    rest = re.sub(r'^<script id="bm-case-lazy">.*?</script>', '', rest, count=1, flags=re.S)
    return shell[:a] + section + lazy + rest


def new_description(old_page, old_section, new_section):
    """The case's meta description is "<Name> by Brand Method: <lede>". When the page's description is still that,
    it follows the new lede; a description written by hand stays."""
    d = re.search(r'<meta name="description" content="([^"]*)"', old_page)
    if not d:
        return None
    desc = htmllib.unescape(d.group(1))
    name, was, now = name_of(old_section), lede(old_section), lede(new_section)
    lc = lambda s: s[:1].lower() + s[1:]
    if not was or was == now or desc != '%s by Brand Method: %s' % (name, lc(was)):
        return None
    return '%s by Brand Method: %s' % (name, lc(now))


def set_description(s, desc):
    e = htmllib.escape(desc)
    for pat in (r'(<meta name="description" content=")[^"]*', r'(<meta property="og:description" content=")[^"]*',
                r'(<meta name="twitter:description" content=")[^"]*'):
        s = re.sub(pat, lambda m: m.group(1) + e, s, count=1)
    return s


def cards(ex, assets):
    """The grid's cards, in the package's order, as portfolio/data/branding.json projects."""
    a = ex.index('<div class="wkgrid wk6-grid" id="wkgrid">')
    grid = ex[a:bw.element_end(ex, a, 'div')]
    old = json.load(open(os.path.join(ROOT, 'portfolio/data/branding.json'), encoding='utf-8'))
    was = {p['slug']: p for p in old['projects']}
    out = []
    for c in re.findall(r'<a class="wkcard\b.*?</a>', grid, re.S):
        open_tag = c[:c.index('>') + 1]
        slug = re.search(r'data-page="case-([a-z0-9-]+)"', open_tag).group(1)
        txt = lambda cls: htmllib.unescape(re.search(r'<span class="%s">(.*?)</span>' % cls, c, re.S).group(1))
        tags = [htmllib.unescape(t) for t in re.findall(r'<span>(.*?)</span>', re.search(r'<span class="wk6-tags">(.*?</span>)</span>', c, re.S).group(1))]
        cs = c.index('<span class="wk6-cover"')
        cover = assets.sub(c[cs:bw.element_end(c, cs, 'span')])
        p = {'slug': slug, 'name': txt('wk6-name'), 'category': re.search(r'data-cat="([^"]*)"', open_tag).group(1),
             'sector': was.get(slug, {}).get('sector', ''), 'line': txt('wk6-line'), 'tags': tags,
             'accent': re.search(r'--ac:(#[0-9A-Fa-f]{6})', open_tag).group(1), 'cover_html': cover, 'case': 'custom'}
        search = htmllib.unescape(re.search(r'data-name="([^"]*)"', open_tag).group(1))
        auto = ' '.join([p['name'], p['sector'], p['line'], ' '.join(p['tags'])]).lower()
        if search != auto:
            p['search'] = search
        p = {k: p[k] for k in ('slug', 'name', 'category', 'sector', 'line', 'tags', 'accent', 'cover_html', 'search', 'case') if k in p}
        out.append(p)
    # projects the team added through the MCP (a template case page) keep their place
    for i, p in enumerate(old['projects']):
        if isinstance(p.get('case'), dict):
            out.insert(min(i, len(out)), p)
    old['projects'] = out
    return old


def main():
    ex = read(os.path.join(SRC_DIR, 'index.html'))
    assets = Assets()
    lazy = loader(ex)
    outputs, notes = {}, []

    for pid in re.findall(r'<section class="pg[^"]*" id="pg-(case-[a-z0-9-]+)"', ex):
        out = 'work/work-%s.html' % pid[5:]
        if not os.path.isfile(os.path.join(ROOT, out)):
            bw.die('%s is not in the site' % out)
        shell = read(os.path.join(ROOT, out))
        a, b = bw.page_section(ex, pid)
        x = eager_hero(assets.sub(bw.relink(ex[a:b], out)))
        oa, ob = bw.page_section(shell, pid)
        s = head_fit(swap(shell, pid, x, lazy))
        d = new_description(shell, shell[oa:ob], x)
        if d:
            s = set_description(s, d)
            notes.append('%s: description follows the new lede' % out)
        if s != shell:
            outputs[out] = s

    shell = read(os.path.join(ROOT, 'archive.html'))
    a, b = bw.page_section(ex, 'archive')
    x = assets.sub(bw.relink(ex[a:b], 'archive.html'))
    s = swap(shell, 'archive', x, lazy if 'data-src=' in x else '')
    if s != shell:
        outputs['archive.html'] = s

    branding = cards(ex, assets)
    bj = json.dumps(branding, ensure_ascii=False, indent=4) + '\n'   # as the MCP writes it (PHP pretty print)

    size = sum(os.path.getsize(v) for v in assets.copy.values())
    new = [d for d in assets.copy if not os.path.exists(d)]
    print('pages: %d' % len(outputs))
    for n in notes:
        print('  ' + n)
    print('grid order: ' + ', '.join(p['slug'] for p in branding['projects']))
    print('files to copy: %d (%d new, %d replaced), %.1f MB' % (len(assets.copy), len(new), len(assets.copy) - len(new), size / 1e6))
    if assets.kept:
        print('repo copy used (differs from the package, or not in it): %s' % sorted(assets.kept))
    if assets.missing:
        bw.die('no file for:\n  ' + '\n  '.join(sorted(assets.missing)))
    if not WRITE:
        print('report only; run with --write')
        return
    for dst, src in assets.copy.items():
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copyfile(src, dst)
    for out, s in outputs.items():
        open(os.path.join(ROOT, out), 'w', encoding='utf-8', newline='\n').write(s)
    open(os.path.join(ROOT, 'portfolio/data/branding.json'), 'w', encoding='utf-8', newline='\n').write(bj)
    print('written')
    r = subprocess.run(['php', os.path.join(ROOT, 'portfolio', 'build.php')], cwd=ROOT, capture_output=True, text=True)
    print('portfolio/build.php:', ' | '.join((r.stdout + r.stderr).strip().splitlines()))
    if r.returncode:
        bw.die('portfolio/build.php failed: run it by hand')


if __name__ == '__main__':
    main()
