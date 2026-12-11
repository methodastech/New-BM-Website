"""Port the 10 Dec Branding Projects package ("brandmethod-website" in Downloads, README-BRANDING-UPLOAD.md) into the site.

The same port as the 27 Nov package (tools/build-branding-1127.py, which says what goes where), from the new folder.
Two things are this site's own:
  - the IAQ card keeps its lighter logo (load audit, 30 Nov: logo-red-2-w900.webp, 48 KB instead of 565 KB)
  - css/work6.css gets the one case-page rule the package's bmx-live.css adds (.wk6-site--solo), and a new ?v=

    python tools/build-branding-1210.py           # report only
    python tools/build-branding-1210.py --write
"""
import importlib.util
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_spec = importlib.util.spec_from_file_location('bb1127', os.path.join(ROOT, 'tools', 'build-branding-1127.py'))
bb = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(bb)
bb.SRC_DIR = os.path.join(os.path.expanduser('~'), 'Downloads', 'brandmethod-website')

_cards = bb.cards


def cards(ex, assets):
    d = _cards(ex, assets)
    for p in d['projects']:
        if p['slug'] == 'iaq':
            p['cover_html'] = p['cover_html'].replace('iaq/logo-red-2.png', 'iaq/logo-red-2-w900.webp')
    return d


bb.cards = cards

if __name__ == '__main__':
    bb.main()
