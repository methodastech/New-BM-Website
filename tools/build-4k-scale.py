"""Make a page look the same on 4K as it does at a reference width, only bigger.

Above the reference width (default 1920px, a 1080p screen) the generated block replays every
rule that applies at that width, in the same order, with each px value turned into vw
(px / ref * 100). The page then scales with the screen, so a 3840px screen shows the 1920px
layout at twice the size. vw and vh values are already proportional and stay as they are.

The block sits between two marker comments at the end of the stylesheet; running the script
again replaces it, so re-run it after editing the stylesheet.

    python tools/build-4k-scale.py website/anwaza/assets/site.css [--ref 1920]
"""
import re
import sys

BEGIN = '/* BEGIN 4K scale (tools/build-4k-scale.py, do not edit by hand) */'
END = '/* END 4K scale */'


def blocks(s):
    """Top-level (prelude, body) pairs of a CSS text without comments."""
    out, i = [], 0
    while i < len(s):
        j = s.find('{', i)
        if j < 0:
            break
        pre, depth, k = s[i:j].strip(), 1, j + 1
        while depth:
            if s[k] == '{':
                depth += 1
            elif s[k] == '}':
                depth -= 1
            k += 1
        out.append((pre, s[j + 1:k - 1]))
        i = k
    return out


def holds(part, ref):
    """Whether one media query (no commas) is true at the reference width on a desktop with a mouse."""
    for c in re.findall(r'\(([^)]*)\)', part):
        c = c.replace(' ', '')
        m = re.match(r'(min|max)-width:([\d.]+)px$', c)
        if m:
            w = float(m.group(2))
            if (m.group(1) == 'min' and ref < w) or (m.group(1) == 'max' and ref > w):
                return False
        elif c in ('hover:none', 'pointer:coarse'):
            return False
    return True


def width_free(part):
    """The non-width conditions of a media query, kept so motion and hover rules still apply only where they did."""
    conds = [c for c in re.findall(r'\([^)]*\)', part) if not re.match(r'\((min|max)-width', c.replace(' ', ''))]
    return ' and '.join(conds)


def to_vw(body, ref):
    def px(m):
        v = float(m.group(1)) / ref * 100
        return ('%.4f' % v).rstrip('0').rstrip('.') + 'vw' if v else '0'
    # leave url(...) and quoted strings alone
    parts = re.split(r'(url\([^)]*\)|"[^"]*"|\'[^\']*\')', body)
    return ''.join(p if i % 2 else re.sub(r'(?<![\w.#-])(-?\d*\.?\d+)px\b', px, p) for i, p in enumerate(parts))


def build(css, ref):
    clean = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    rules = []  # (extra condition, selector, body)
    for pre, body in blocks(clean):
        if pre.startswith('@media'):
            parts = [p for p in pre[6:].split(',') if holds(p, ref)]
            if not parts:
                continue
            extra = width_free(parts[0])
            for sel, b in blocks(body):
                if not sel.startswith('@'):
                    rules.append((extra, sel, b))
        elif pre.startswith('@'):
            continue  # keyframes, font-face, supports: left as they are
        else:
            rules.append(('', pre, body))
    lines, cur = [], None
    for extra, sel, body in rules:
        if extra != cur:
            if cur is not None:
                lines.append('}')
            lines.append('@media (min-width:%dpx)%s{' % (ref + 1, ' and ' + extra if extra else ''))
            cur = extra
        lines.append('%s{%s}' % (sel, to_vw(body, ref).strip()))
    if cur is not None:
        lines.append('}')
    return '\n'.join(lines)


def main():
    path = sys.argv[1]
    ref = int(sys.argv[sys.argv.index('--ref') + 1]) if '--ref' in sys.argv else 1920
    css = open(path, encoding='utf-8', newline='').read()
    if BEGIN in css:
        css = css[:css.index(BEGIN)].rstrip() + '\n'
    block = build(css, ref)
    css = css.rstrip() + '\n\n' + BEGIN + '\n/* Above %dpx the page keeps the %dpx layout and scales with the screen (4K shows it at twice the size). */\n' % (ref, ref) + block + '\n' + END + '\n'
    open(path, 'w', encoding='utf-8', newline='').write(css)
    print('wrote', path, 'with', block.count('{') - block.count('@media'), 'scaled rules')


if __name__ == '__main__':
    main()
