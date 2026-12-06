"""Draw the README's LED dot-matrix art: one still icon per skill, the animated banners and
skillsfile card, and the social preview.

Usage: python3 .assets/led/led.py [--png]
Writes .assets/<skill>/icon.svg and .assets/banner.svg. With --png it also draws the social preview
and screenshots it to .assets/social-preview.png with headless Chrome (set CHROME to its path if
it is not found).

Every image is a board of dots. An animation is a list of (frame, ticks) pairs; a frame maps
cells to a brightness (dim, on, hot). Frames switch on instantly and fade out over DECAY seconds,
like phosphor, so moving dots leave a short trail. Under prefers-reduced-motion each animation
shows one finished "poster" frame and stays still. Skill icons always show only their poster frame.
"""

import math
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
RANK = {"dim": 0, "on": 1, "hot": 2}
DECAY = 0.26  # seconds of afterglow after a frame ends
GLOW = "cubic-bezier(0.23,1,0.32,1)"  # strong ease-out: fast drop, long tail
ICON, ICON_S, ICON_R = 25, 24, 7.6  # icons: 25 x 25 board, cell size, dot radius
PALETTES = {  # unlit dot, dim, on, hot, background
    "amber": ("#2a251f", "#7a501a", "#ffaa33", "#fff0c4", "#13100d"),  # your own skills
    "cyan": ("#1b2729", "#16596a", "#3fd4f2", "#dcfaff", "#0b1113"),  # skills recommended from others
}


class F(dict):
    """One frame: cell -> brightness. Adding never dims a cell that is already brighter."""

    def add(self, cells, cl="on"):
        for c in cells:
            c = (int(c[0]), int(c[1]))
            if c not in self or RANK[cl] >= RANK[self[c]]:
                self[c] = cl
        return self

    def copy(self):
        return F(self)


# ---------- rendering ----------

def dots(cells, S, rad):
    return "".join(f'<circle class="{cl}" cx="{c*S+S/2:g}" cy="{r*S+S/2:g}" r="{rad:g}"/>'
                   for (c, r), cl in sorted(cells.items()))


def layer(prefix, frames, step, S, rad):
    """CSS keyframes and one <g> per frame for an animation looping on its own clock."""
    T = sum(h for _, h in frames) * step
    P = lambda sec: sec / T * 100
    t, css, groups = 0, "", ""
    for k, (f, h) in enumerate(frames):
        a, b = t * step, (t + h) * step
        t += h
        e = b + DECAY
        if e > T:  # the afterglow wraps into the start of the next loop
            left = 1 - (T - b) / DECAY
            kf = [f"0%{{opacity:{left:.3f};animation-timing-function:{GLOW}}}", f"{P(e-T):.3f}%{{opacity:0}}"]
        else:
            kf = ["0%{opacity:0}"]
        if a > 0:
            kf += [f"{P(a):.3f}%{{opacity:0}}", f"{P(a)+.001:.3f}%{{opacity:1}}"]
        else:
            kf = [x for x in kf if not x.startswith("0%")] + ["0%{opacity:1}"]
        kf += [f"{P(b):.3f}%{{opacity:1;animation-timing-function:{GLOW}}}"]
        kf += [f"{P(e):.3f}%{{opacity:0}}" if e <= T else f"100%{{opacity:{1-(T-b)/DECAY:.3f}}}"]
        if e < T:
            kf += ["100%{opacity:0}"]
        n = f"{prefix}{k}"
        css += f"@keyframes {n}{{{''.join(kf)}}}.{n}{{opacity:0;animation:{n} {T:.2f}s linear infinite}}"
        groups += f'<g class="{n}">{dots(f, S, rad)}</g>'
    return css, groups


def board(cols, rows, layers=(), static=None, S=ICON_S, rad=ICON_R, rx=30, scale=2, blur=4.5, label=None,
          palette="amber"):
    """An SVG board. layers: [(prefix, frames, step, poster)]; static: cells lit throughout."""
    W, H = cols * S, rows * S
    css, groups, still = "", dots(static, S, rad) if static else "", ""
    for prefix, frames, step, poster in layers:
        c, g = layer(prefix, frames, step, S, rad)
        css += c
        groups += g
        still += f"g[class^={prefix}]{{animation:none!important;opacity:0}}g.{prefix}{poster % len(frames)}{{opacity:1}}"
    base = "".join(f'<circle cx="{c*S+S/2:g}" cy="{r*S+S/2:g}" r="{rad:g}"/>' for c in range(cols) for r in range(rows))
    aria = f' role="img" aria-label="{label}"' if label else ""
    base_c, dim_c, on_c, hot_c, bg = PALETTES[palette]
    media = f"@media (prefers-reduced-motion:reduce){{{still}}}" if still else ""
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:g} {H:g}" width="{W*scale:g}" height="{H*scale:g}"{aria}>
<defs><clipPath id="clip"><rect width="{W:g}" height="{H:g}" rx="{rx}"/></clipPath>
<filter id="g" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="{blur}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<style>.base{{fill:{base_c}}}.dim{{fill:{dim_c}}}.on{{fill:{on_c}}}.hot{{fill:{hot_c}}}{css}
{media}</style>
<g clip-path="url(#clip)"><rect width="{W:g}" height="{H:g}" fill="{bg}"/><g class="base">{base}</g><g filter="url(#g)">{groups}</g></g></svg>'''


def icon(skill, frames, step, poster=-1, palette="amber", folder=""):
    """A skill card's icon: a still of the animation's poster frame."""
    path = ROOT / folder / skill / "icon.svg"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(board(ICON, ICON, static=frames[poster][0], label=skill, palette=palette))
    print(f"wrote {path.relative_to(ROOT.parent)}")


# ---------- shapes ----------

def rect(c0, r0, c1, r1):
    return [(c, r) for c in range(c0, c1 + 1) for r in range(r0, r1 + 1) if c in (c0, c1) or r in (r0, r1)]


def fill(c0, r0, c1, r1):
    return [(c, r) for c in range(c0, c1 + 1) for r in range(r0, r1 + 1)]


def hl(r, c0, c1):
    return [(c, r) for c in range(c0, c1 + 1)]


def vl(c, r0, r1):
    return [(c, r) for r in range(min(r0, r1), max(r0, r1) + 1)]


def line(a, b):
    """Bresenham line from a to b, inclusive."""
    (x0, y0), (x1, y1) = a, b
    dx, dy = abs(x1 - x0), -abs(y1 - y0)
    sx, sy = (1 if x0 < x1 else -1), (1 if y0 < y1 else -1)
    e, out = dx + dy, []
    while True:
        out.append((x0, y0))
        if (x0, y0) == (x1, y1):
            return out
        e2 = 2 * e
        if e2 >= dy:
            e += dy
            x0 += sx
        if e2 <= dx:
            e += dx
            y0 += sy


def box(c, r):
    return rect(c - 1, r - 1, c + 1, r + 1)


def ring(cx, cy, rad):
    """Cells of a circle, ordered by angle."""
    pts = {}
    for t in range(360):
        a = math.radians(t)
        pts.setdefault((round(cx + rad * math.cos(a)), round(cy + rad * math.sin(a))), t)
    return [p for p, _ in sorted(pts.items(), key=lambda kv: kv[1])]


def bitmap(rows, c0, r0):
    """Cells marked X in rows of text, with the top-left at (c0, r0)."""
    return [(c0 + c, r0 + r) for r, row in enumerate(rows) for c, x in enumerate(row) if x == "X"]


def shift(cells, dc, dr):
    return [(c + dc, r + dr) for c, r in cells]


def sparks(base, paths, n):
    """n frames of one bright dot per path, easing in and out along it."""
    inout = lambda x: x * x * (3 - 2 * x)
    at = lambda path, frac: path[round(frac * (len(path) - 1))]
    return [(base.copy().add([at(p, inout(i / (n - 1))) for p in paths], "hot"), 1) for i in range(n)]


# ---------- motion ----------
# Shared timing, after Emil Kowalski's animation rules: one accent per beat and no blinking,
# eased reveals rather than constant-speed ones, and a glint rather than a whole-mark flash to
# say "done". The phosphor afterglow (DECAY on GLOW) is each frame's exit.

def bezier(x1, y1, x2, y2):
    """A CSS cubic-bezier(x1, y1, x2, y2) easing as a function of progress."""
    at = lambda t, p1, p2: 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t * t * p2 + t ** 3

    def ease(x):
        lo, hi = 0.0, 1.0
        for _ in range(40):
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if at(mid, x1, x2) < x else (lo, mid)
        return at((lo + hi) / 2, y1, y2)
    return ease


EASE_OUT = bezier(0.23, 1, 0.32, 1)  # entering and exiting
EASE_IN_OUT = bezier(0.77, 0, 0.175, 1)  # moving on screen
EASE_DRAWER = bezier(0.32, 0.72, 0, 1)  # iOS-like sheet


def spring(t, duration=0.5, bounce=0.2):
    """Progress 0 -> 1 of a spring set like Motion's { duration, bounce }, at t seconds."""
    zeta, w = 1 - bounce, 2 * math.pi / duration
    wd = w * math.sqrt(1 - zeta * zeta)
    return 1 - math.exp(-zeta * w * t) * (math.cos(wd * t) + zeta * w / wd * math.sin(wd * t))


PULSE = 0.24  # seconds a single accent stays hot
GLINT = 0.6  # seconds one glint takes to cross a mark
HOLD = 1.4  # seconds a finished drawing rests before the loop clears it
REST = 0.4  # seconds of the cleared board before the loop starts again


def ticks(seconds, step):
    return max(1, round(seconds / step))


def pulse(base, cells, step):
    """One accent: the cells go hot once, for PULSE seconds."""
    return [(F(base).add(cells, "hot"), ticks(PULSE, step))]


def finer(frames, k):
    """The same frames on a clock k times faster, so a glint can be added at that resolution."""
    return [(f, h * k) for f, h in frames]


def bands(cells, key):
    """Cells grouped by key, in key order."""
    out = {}
    for p in cells:
        out.setdefault(key(p), []).append(p)
    return [out[k] for k in sorted(out)]


def sweep(n, seconds, step, ease, frame):
    """One frame per tick of an eased pass through n items; frame(a, b) draws items a..b-1 as crossed."""
    out, shown, total = [], 0, ticks(seconds, step)
    for i in range(1, total + 1):
        upto = round(ease(i / total) * n)
        out.append((frame(shown, upto), 1))
        shown = upto
    return out


def glint(full, cells, step, key=lambda p: p[0] - p[1]):
    """One hot band crossing the cells on the strong ease-in-out: the way a finished mark says done."""
    bs = bands(set(cells), key)
    return sweep(len(bs), GLINT, step, EASE_IN_OUT, lambda a, b: F(full).add(sum(bs[a:b], []), "hot"))


# ---------- motifs shared by icons, banner and social preview ----------

def debate(cols, cy, d, step=0.15):
    """One -> three -> one -> three -> one, hubs on row cy and models d rows above and below."""
    rows = [cy - d, cy, cy + d]
    hubs = [(cols[0], cy), (cols[2], cy), (cols[4], cy)]
    m1, m2 = [(cols[1], r) for r in rows], [(cols[3], r) for r in rows]

    def fan(c, r):  # hub's right edge -> bus -> model on row r
        if r == cy:
            return [(c + 2, cy), (c + 3, cy)]
        return [(c + 2, cy)] + (vl(c + 3, r, cy)[::-1] if r < cy else vl(c + 3, cy, r))

    def merge(c, r):  # model's right edge -> bus -> hub
        if r == cy:
            return [(c + 2, cy), (c + 3, cy)]
        return [(c + 2, r)] + (vl(c + 3, r, cy) if r < cy else vl(c + 3, cy, r)[::-1])

    p1, q1 = [fan(cols[0], r) for r in rows], [merge(cols[1], r) for r in rows]
    p2, q2 = [fan(cols[2], r) for r in rows], [merge(cols[3], r) for r in rows]
    base = F().add(sum(p1 + q1 + p2 + q2, []), "dim").add(sum((box(*n) for n in hubs + m1 + m2), []), "on")
    fr = [(base.copy().add(box(*hubs[0]) + [hubs[0]], "hot"), 2)]
    for pin, mids, pout, hub in [(p1, m1, q1, hubs[1]), (p2, m2, q2, hubs[2])]:
        fr += sparks(base, pin, 6)
        fr += pulse(base, mids, step)
        fr += sparks(base, pout, 6)
        fr.append((base.copy().add(box(*hub) + [hub], "hot"), 2 if hub == hubs[1] else ticks(HOLD, step)))
    fr.append((base, ticks(REST, step)))
    return fr


def climb(ox, oy, step=0.1):
    """Five steps and a flag; a 2x2 square lands, steps and hops to the top."""
    stairs, pos = [], []
    for k in range(5):
        x, y = 1 + 4 * k + ox, 21 - 3 * k + oy
        stairs += hl(y, x, x + 3)
        if k < 4:
            stairs += vl(x + 4, y - 1, y - 3)
        pos += [(x, y - 2)] + ([(x + 2, y - 2)] if k < 4 else [])
    flag = shift([(21, 3), (22, 3), (21, 4), (22, 4), (23, 4), (21, 5), (22, 5)], ox, oy)
    base = F().add(stairs + vl(20 + ox, 3 + oy, 8 + oy) + flag, "on")
    sq = lambda p: fill(p[0], p[1], p[0] + 1, p[1] + 1)
    fr = []
    for i, p in enumerate(pos):
        landing = i == 0 or pos[i][1] != pos[i - 1][1]
        fr.append((base.copy().add(sq(p), "hot"), 3 if landing else 2))
    fr += pulse(base.copy().add(sq(pos[-1]), "hot"), flag, step)
    fr += [(base.copy().add(sq(pos[-1]), "hot"), ticks(HOLD, step)), (base, ticks(REST, step))]
    return fr


def orbit(cx, cy, R, inner):
    """Three threads orbit a ring around three small loops that each run their own dot."""
    outer, loops, fr = ring(cx, cy, R), [ring(x, y, 2) for x, y in inner], []
    for k in range(12):
        f = F().add(outer, "dim")
        for j, lp in enumerate(loops):
            i = (k * len(lp) // 12 + j * len(lp) // 3) % len(lp)
            f.add(lp, "dim").add([lp[i]], "hot").add([lp[i - 1]], "on")
        for j in range(3):
            a = math.radians(k * 30 + j * 120 - 90)
            c, r = round(cx + R * math.cos(a)), round(cy + R * math.sin(a))
            f.add([(c + 1, r), (c - 1, r), (c, r + 1), (c, r - 1)], "on").add([(c, r)], "hot")
        fr.append((f, 1))
    return fr


# ---------- skill icons ----------

def council():
    src, dst, mids = (3, 12), (21, 12), [(12, 4), (12, 12), (12, 20)]
    pin = [line((5, 12), (10, m[1])) for m in mids]
    pout = [line((14, m[1]), (19, 12)) for m in mids]
    base = F().add(sum(pin + pout, []), "dim").add(box(*src) + box(*dst) + sum((box(*m) for m in mids), []), "on")
    fr = [(base.copy().add(box(*src) + [src], "hot"), 2)]
    fr += sparks(base, pin, 6)
    fr += pulse(base, mids, 0.16)
    fr += sparks(base, pout, 6)
    fr += [(base.copy().add(box(*dst) + [dst], "hot"), ticks(HOLD, 0.16)), (base, ticks(REST, 0.16))]
    icon("council", fr, 0.16, poster=-2)


def ui_climb():
    chrome = rect(0, 0, 10, 13) + hl(2, 0, 10) + [(2, 1), (4, 1)]
    versions = {
        "v1": rect(2, 4, 4, 11) + hl(5, 6, 8) + hl(7, 6, 8) + hl(9, 6, 7),
        "v2": rect(2, 4, 8, 6) + hl(9, 2, 5) + hl(11, 2, 8),
        "ref": rect(2, 4, 8, 7) + hl(9, 2, 8) + hl(11, 2, 5),
    }
    win = lambda cells: shift(cells, 7, 4)
    bar = lambda n: hl(20, 7, 6 + n) if n else []
    base = F().add(hl(20, 7, 17), "dim")
    fr, prev = [], 0
    for v, score in [("v1", 3), ("v2", 7), ("ref", 11)]:
        top = [p for p in versions[v] if p[1] <= 8]
        bottom = [p for p in versions[v] if p[1] > 8]
        fr.append((base.copy().add(win(chrome), "on").add(bar(prev), "on"), 2))
        fr.append((base.copy().add(win(chrome + top), "on").add(bar(prev), "on"), 1))
        fr.append((base.copy().add(win(chrome + top + bottom), "on").add(bar(prev), "on"), 2))
        full = win(chrome + versions[v])
        fr += [(base.copy().add(full, "on").add(bar(n), "hot"), 1) for n in range(prev + 1, score + 1)]
        fr.append((base.copy().add(full, "on").add(bar(score), "on"), 8 if v != "ref" else 2))
        prev = score
    full = base.copy().add(win(chrome + versions["ref"]) + hl(20, 7, 17), "on")
    fr = finer(fr, 2) + glint(full, win(chrome + versions["ref"]) + hl(20, 7, 17), 0.05)
    fr += [(full, ticks(HOLD, 0.05)), (base.copy().add(win(chrome), "on"), ticks(REST, 0.05))]
    icon("ui-climb", fr, 0.05, poster=-2)


def ui_judge():
    """Three reviewers look at one screen, raise their scores, and the median says done."""
    step = 0.05
    screen = rect(6, 1, 18, 9) + hl(3, 6, 18) + [(8, 2), (10, 2)] + fill(8, 5, 10, 7) + hl(5, 12, 16) + hl(7, 12, 14)
    judges = [(5, 13), (12, 13), (19, 13)]
    looks = [line((12, 10), (j[0], 11)) for j in judges]
    scores = [5, 8, 6]
    bar = lambda j, n: fill(j[0], 24 - n, j[0] + 1, 23) if n else []
    bars = lambda n: sum((bar(j, min(n, s)) for j, s in zip(judges, scores)), [])
    base = F().add(screen, "on").add(sum((box(*j) for j in judges), []), "on").add(sum(looks, []), "dim")
    fr = pulse(base, screen, step)
    fr += sparks(base, looks, 10)
    fr += sweep(max(scores), 0.6, step, EASE_OUT,
                lambda a, b: F(base).add(bars(b), "on").add([c for c in bars(b) if c not in bars(a)], "hot"))
    full = F(base).add(bars(max(scores)), "on")
    median = judges[scores.index(sorted(scores)[1])]
    mark = box(*median) + [median] + bar(median, sorted(scores)[1])
    fr += [(full, ticks(0.3, step))] + pulse(full, mark, step)
    fr += glint(full, mark, step, key=lambda p: -p[1])
    fr += [(full, ticks(HOLD, step)), (base, ticks(REST, step))]
    icon("ui-judge", fr, step, poster=-2)


def screen_atlas():
    """Each screen is photographed into place, the links between them draw in, and the changed one pulses."""
    step = 0.05
    def screen(c, r):  # a 7 x 5 screen with a title bar and two lines of content
        return rect(c, r, c + 6, r + 5) + hl(r + 1, c + 1, c + 5) + hl(r + 3, c + 2, c + 4)
    corners = [(1, 2), (17, 2), (1, 16), (17, 16)]
    screens = [screen(c, r) for c, r in corners]
    links = [line((8, 4), (16, 4)), vl(4, 8, 15), line((8, 8), (16, 16)), vl(20, 8, 15), line((8, 19), (16, 19))]
    shown = F()
    fr = []
    for cells in screens:  # the flash of a photograph, then it settles
        fr += [(F(shown).add(cells, "hot"), ticks(0.12, step))]
        shown = F(shown).add(cells, "on")
        fr += [(shown, ticks(0.18, step))]
    links_all = sum(links, [])
    fr += sweep(max(len(l) for l in links), 0.6, step, EASE_OUT,
                lambda a, b: F(shown).add(sum((l[:b] for l in links), []), "dim").add(sum((l[a:b] for l in links), []), "hot"))
    full = F(shown).add(links_all, "dim")
    fr += sparks(full, links, 10)
    changed = screens[3]
    fr += [(full, ticks(0.2, step))] + pulse(full, changed, step)
    fr += glint(full, sum(screens, []), step)
    fr += [(full, ticks(HOLD, step)), (F(), ticks(REST, step))]
    icon("screen-atlas", fr, step, poster=-2)


def compound_components():
    """One solid block splits into a Trigger and a Content, a Root frames them, and its state reaches each part."""
    step = 0.05
    block = fill(8, 8, 16, 16)
    trigger = rect(4, 4, 20, 8) + hl(6, 6, 12) + [(16, 5), (17, 6), (18, 5)]
    content = rect(4, 11, 20, 20) + hl(13, 6, 17) + hl(15, 6, 15) + hl(17, 6, 13)
    root = hl(1, 1, 23) + vl(23, 2, 23) + hl(23, 1, 22)[::-1] + vl(1, 2, 22)[::-1]
    fr = [(F().add(block, "on"), ticks(0.5, step))] + pulse(F().add(block, "on"), block, step)
    fr += sweep(6, 0.5, step, EASE_OUT,  # both parts start stacked on the block and slide apart
                lambda a, b: F().add(shift(trigger, 0, 6 - b) + shift(content, 0, round((b - 6) / 2)), "on"))
    parts = F().add(trigger + content, "on")
    fr += sweep(len(root), 0.6, step, EASE_OUT, lambda a, b: F(parts).add(root[:b], "dim").add(root[a:b], "hot"))
    full = F(parts).add(root, "dim")
    fr += [(full, ticks(0.2, step))] + pulse(full, root, step)
    fr += pulse(full, trigger, step) + pulse(full, content, step)
    fr += glint(full, trigger + content, step)
    fr += [(full, ticks(HOLD, step)), (F(), ticks(REST, step))]
    icon("compound-components", fr, step, poster=-2)


def diagram_rebuild():
    def graph(A, B, C):
        nodes = [A, B, C]
        near = lambda p: any(abs(p[0] - n[0]) <= 1 and abs(p[1] - n[1]) <= 1 for n in nodes)
        edges = [p for a, b in [(A, C), (A, B), (C, B)] for p in line(a, b) if not near(p)]
        return sum((box(*n) for n in nodes), []), edges

    target = ((2, 2), (8, 7), (2, 11))
    tb, te = graph(*target)
    base = F().add(shift(tb + te, 1, 5), "dim").add([(12, r) for r in range(0, 25, 2)], "dim")
    fr = []
    for g in [((3, 3), (8, 10), (2, 9)), ((2, 2), (8, 8), (3, 11)), target]:
        b, e = graph(*g)
        fr += [(base.copy(), 1), (base.copy().add(shift(b, 13, 5), "on"), 1),
               (base.copy().add(shift(b + e, 13, 5), "on"), 4)]
    done = shift(tb + te, 13, 5)
    full = base.copy().add(done, "on")
    fr = finer(fr, 4) + glint(full, done, 0.05) + [(full, ticks(HOLD, 0.05)), (base, ticks(REST, 0.05))]
    icon("diagram-rebuild", fr, 0.05, poster=-2)


def health_records():
    doc = lambda c, r: [p for p in rect(c, r, c + 3, r + 5) if p != (c + 3, r)] + [(c + 2, r + 1)] + hl(r + 3, c + 1, c + 2)
    docs = [(1, 4), (6, 6), (2, 13), (7, 15)]
    table, rows = rect(14, 5, 23, 19), [9, 11, 13, 15]
    row = lambda y: hl(y, 16, 21)
    base = F().add(sum((doc(*d) for d in docs), []), "on").add(table, "on")
    fr, done = [(base, 2)], F()
    for i, d in enumerate(docs):
        f = base.copy().add(doc(*d), "hot")
        f.update(done)
        fr.append((f, 2))
        f = base.copy()
        f.update(done)
        fr.append((f.add(doc(*d), "dim"), 1))
        done.add(doc(*d), "dim")
        for y in rows[:i]:
            done.add(row(y), "on")
        f = base.copy()
        f.update(done)
        fr.append((f.add(row(rows[i]), "hot"), 2))
    full = base.copy()
    full.update(done)
    full.add(row(rows[3]), "on")
    fr = finer(fr, 4) + glint(full, table + sum((row(y) for y in rows), []), 0.05) + [(full, ticks(HOLD, 0.05))]
    empty = F().add(table, "on")
    fr.append((empty, ticks(REST, 0.05)))
    fr += [(F(empty).add(sum((doc(*d) for d in docs[:i]), []), "on"), 4) for i in range(1, 4)]
    icon("health-records", fr, 0.05, poster=-5)


def health_differential():
    heart = bitmap([".X.X.", "XXXXX", ".XXX.", "..X.."], 2, 10)
    roles = [4, 12, 20]
    role = lambda r: rect(10, r - 2, 14, r + 2)
    trio = lambda r: [(11, r - 1), (13, r - 1), (12, r + 1)]
    cross = hl(12, 19, 23) + vl(21, 10, 14)
    pin = [[(6, 12), (7, 12), (8, 12), (9, 12)] if r == 12 else
           [(6, 12), (7, 12), (8, 12)] + (vl(8, 12, r)[::-1] if r < 12 else vl(8, 12, r)) + [(9, r)] for r in roles]
    pout = [[(15, 12), (16, 12), (17, 12), (18, 12)] if r == 12 else
            [(15, r)] + (vl(16, r, 12) if r < 12 else vl(16, 12, r)[::-1]) + [(17, 12), (18, 12)] for r in roles]
    base = (F().add(sum(pin + pout, []), "dim").add(heart, "on").add(sum((role(r) for r in roles), []), "on")
            .add(sum((trio(r) for r in roles), []), "dim").add(cross, "on"))
    fr = pulse(base, heart, 0.17)
    fr += sparks(base, pin, 5)
    fr += pulse(base, sum((trio(r) for r in roles), []), 0.17)
    fr += sparks(base, pout, 5)
    fr += [(base.copy().add(cross, "hot"), ticks(HOLD, 0.17)), (base, ticks(REST, 0.17))]
    icon("health-differential", fr, 0.17, poster=-2)


def ios_app_cleanup():
    slots = [(9 + 3 * c, 4 + 3 * r) for r in range(6) for c in range(3)]
    remove = {1, 3, 5, 6, 8, 10, 13, 15, 16}
    keep = [i for i in range(18) if i not in remove]
    tile = lambda p: fill(p[0], p[1], p[0] + 1, p[1] + 1)
    base = F().add(rect(7, 1, 18, 23), "on")

    def apps(pos):
        f = base.copy()
        for p in pos:
            f.add(tile(p), "on")
        return f

    fr = [(apps(slots), 8)]
    fr += pulse(apps(slots), sum((tile(slots[i]) for i in remove), []), 0.08)
    pos = [slots[i] for i in keep]
    fr.append((apps(pos), 6))
    for j in range(len(keep)):  # survivors slide into place one at a time
        if pos[j] != slots[j]:
            pos[j] = slots[j]
            fr.append((apps(pos), 1))
    fr += [(apps(pos), ticks(HOLD, 0.08)), (base.copy(), ticks(REST, 0.08))]
    fr += [(apps(slots[:3 * r]), 1) for r in range(1, 6)]  # refill row by row
    icon("ios-app-cleanup", fr, 0.08, poster=-7)


SMALL = {  # 3 x 5 letters for labels
    "A": [".X.", "X.X", "XXX", "X.X", "X.X"], "D": ["XX.", "X.X", "X.X", "X.X", "XX."],
    "E": ["XXX", "X..", "XX.", "X..", "XXX"], "I": ["XXX", ".X.", ".X.", ".X.", "XXX"],
    "K": ["X.X", "X.X", "XX.", "X.X", "X.X"], "L": ["X..", "X..", "X..", "X..", "XXX"],
    "M": ["X.X", "XXX", "XXX", "X.X", "X.X"], "N": ["XX.", "X.X", "X.X", "X.X", "X.X"],
    "O": [".X.", "X.X", "X.X", "X.X", ".X."], "P": ["XX.", "X.X", "XX.", "X..", "X.."],
    "R": ["XX.", "X.X", "XX.", "X.X", "X.X"], "S": [".XX", "X..", ".X.", "..X", "XX."],
    "T": ["XXX", ".X.", ".X.", ".X.", ".X."], "Y": ["X.X", "X.X", ".X.", ".X.", ".X."],
    ".": [".", ".", ".", ".", "X"],
}


def label(text, cx, r0):
    """Small text centred on column cx."""
    width = sum(len(SMALL[ch][0]) + 1 for ch in text) - 1
    c, out = cx - width // 2, []
    for ch in text:
        out += bitmap(SMALL[ch], c, r0)
        c += len(SMALL[ch][0]) + 1
    return out


def skillsfile():
    """Repos -> skills.yaml (pinned) -> installed skills; an upstream update keeps your patch."""
    C, R, rows = 128, 28, [12, 17, 22]
    repo = lambda r: rect(6, r - 1, 16, r + 1) + hl(r, 11, 14)
    commit = lambda r: [(8, r)]
    feed = lambda r: hl(r, 17, 43)
    doc = [p for p in rect(44, 9, 72, 25) if p not in [(72, 9), (71, 9)]] + [(71, 10), (72, 11)]
    lengths = {12: 12, 17: 8, 22: 10}
    entry = lambda r: [(47, r)] + hl(r, 49, 48 + lengths[r])
    lock = lambda r: [(64, r - 1), (63, r), (64, r), (65, r), (63, r + 1), (64, r + 1), (65, r + 1)]
    out = lambda r: hl(r, 73, 101)
    skill = lambda r: rect(102, r - 1, 112, r + 1) + [(105, r), (106, r), (107, r)]
    patch = lambda r: fill(114, r - 1, 115, r)
    labels = label("REPOS", 11, 2) + label("SKILLS.YAML", 58, 2) + label("INSTALLED", 107, 2)
    base = (F().add(labels, "dim").add(sum((repo(r) for r in rows), []), "on").add(doc, "on")
            .add(sum((feed(r) + out(r) for r in rows), []), "dim").add(sum((rect(102, r - 1, 112, r + 1) for r in rows), []), "dim"))
    state = F()

    def frame(*parts, without=()):
        f = base.copy()
        f.update({c: cl for c, cl in state.items() if c not in without})
        for cells, cl in parts:
            f.add(cells, cl)
        return f

    def travel(paths, extra=()):
        return [(frame(*extra, (cells, "hot")), 1) for cells in
                [list(step[0]) for step in sparks(F(), paths, 6)]]

    fr = [(frame(), 4)]
    for r in rows:  # add: each repo's skill becomes a pinned entry
        fr.append((frame((commit(r), "hot")), 2))
        fr += travel([feed(r)])
        fr.append((frame((entry(r), "hot")), 2))
        state.add(entry(r), "on")
        fr.append((frame((lock(r), "hot")), 2))
        state.add(lock(r), "on")
    fr.append((frame(), 3))
    fr += travel([out(r) for r in rows])  # install all at once
    fr.append((frame((sum((skill(r) for r in rows), []), "hot")), 3))
    state.add(sum((skill(r) for r in rows), []), "on")
    fr.append((frame(), 4))
    fr.append((frame((patch(17), "hot")), 3))  # your own edit to one skill
    state.add(patch(17), "on")
    fr.append((frame(), 10))
    fr.append((frame((commit(17), "hot")), ticks(PULSE, 0.1)))  # upstream moves
    fr += travel([feed(17)])
    fr.append((frame((lock(17), "hot"), (entry(17), "hot")), 3))  # re-pinned to the new commit
    fr += travel([out(17)])
    fr.append((frame(without=skill(17) + patch(17)), 2))
    fr.append((frame((skill(17), "hot"), without=patch(17)), 3))
    fr.append((frame((patch(17), "hot")), 4))  # the patch survives the update
    fr.append((frame(), 16))
    fr.append((base.copy(), 4))
    path = ROOT / "skillsfile" / "demo.svg"
    path.parent.mkdir(exist_ok=True)
    path.write_text(board(C, R, [("f", fr, 0.1, -2)], S=12, rad=3.9, rx=20, scale=0.6, blur=2.6,
                          label="skillsfile: repos to a pinned skills.yaml to installed skills"))
    print(f"wrote {path.relative_to(ROOT.parent)}")

# ---------- recommended skills, drawn in cyan ----------

def rec(skill, frames, step, poster=-1):
    icon(skill, frames, step, poster, palette="cyan", folder="recommended")


def disc(cx, cy, rad):
    return [(c, r) for c in range(cx - 3, cx + 4) for r in range(cy - 3, cy + 4) if (c - cx) ** 2 + (r - cy) ** 2 <= rad * rad]


def grilling():
    """A decision tree grows one round at a time: the whole frontier is asked, then settled."""
    lv = [[(12, 3)], [(6, 11), (18, 11)], [(3, 20), (9, 20), (15, 20), (21, 20)]]
    edge = lambda a, b: line((a[0], a[1] + 2), (b[0], b[1] - 2))
    done, fr = F(), []
    for i, nodes in enumerate(lv):
        if i:
            paths = [edge(p, k) for n, p in enumerate(lv[i - 1]) for k in lv[i][2 * n:2 * n + 2]]
            done = F(done).add(sum(paths, []), "dim")
            fr += sparks(done, paths, 5)
        boxes = sum((box(*n) for n in nodes), [])
        fr += pulse(done, boxes, 0.14)
        done.add(boxes, "on").add(nodes, "hot")
        fr.append((F(done), 4))
    fr = finer(fr, 3) + glint(done, list(done), 0.14 / 3) + [(F(done), ticks(HOLD, 0.14 / 3)), (F(), ticks(REST, 0.14 / 3))]
    rec("grilling", fr, 0.14 / 3, poster=-2)


def improve():
    """Read the code top to bottom, flag what matters, then hand over a ranked plan."""
    rows = [3 + 2 * i for i in range(10)]
    lens, indent = [8, 5, 9, 6, 3, 7, 6, 4, 8, 5], [0, 1, 1, 2, 2, 1, 0, 1, 2, 1]
    code = [hl(r, 3 + d, 2 + d + n) for r, d, n in zip(rows, indent, lens)]
    flagged = [2, 4, 8]
    plan = rect(15, 3, 23, 21)
    items = [hl(r, 17, 21) + hl(r + 2, 17, 19) for r in (6, 11, 16)]
    base, fr = F().add(sum(code, []), "dim"), []
    marks = F()
    for i in range(len(rows)):
        fr.append((F(base).add(code[i], "hot").add(marks.keys(), "on"), 1))
        if i in flagged:
            marks.add(code[i] + [(1, rows[i])], "on")
            fr.append((F(base).add(marks.keys(), "on").add(code[i] + [(1, rows[i])], "hot"), 2))
    base.add(marks.keys(), "on")
    fr.append((F(base).add(plan, "on"), 3))
    shown = F(base).add(plan, "on")
    for k, i in enumerate(flagged):
        fr.append((F(shown).add(items[k] + code[i] + [(1, rows[i])], "hot"), 3))
        shown.add(items[k], "on")
    fr = finer(fr, 3) + glint(shown, list(shown), 0.04) + [(shown, ticks(HOLD, 0.04)), (F(), ticks(REST, 0.04))]
    rec("improve", fr, 0.04, poster=-2)


def thermo_frames():
    """A sprawling, tangled file meets the blast; a small, tidy file is what is left."""
    import random
    rng = random.Random(7)
    tangle = rect(2, 2, 22, 22)
    for r in range(4, 21, 2):
        c = rng.randint(4, 8)
        while c < 20:
            n = rng.randint(2, 5)
            tangle += hl(r, c, min(c + n, 20))
            c += n + rng.randint(2, 3)
    for _ in range(9):
        c, r = rng.randint(4, 20), rng.randint(4, 18)
        tangle += vl(c, r, r + rng.randint(2, 4))
    tangle = list(dict.fromkeys(tangle))
    fr = [(F().add(tangle, "on"), 8)]
    fr += pulse(F(), tangle, 0.1)
    for rad in dict.fromkeys(max(1, round(17 * EASE_OUT(i / 12))) for i in range(1, 13)):  # the blast slows as it spreads
        f = F().add([p for p in tangle if math.dist(p, (12, 12)) > rad + 0.5], "on")
        fr.append((f.add(ring(12, 12, rad - 1), "on").add(ring(12, 12, rad), "hot"), 1))
    fr.append((F(), 4))
    small = rect(8, 7, 16, 17)
    lines = [hl(10, 10, 14), hl(12, 11, 13), hl(14, 10, 12)]
    clean = F()
    fr.append((F(clean).add(small, "hot"), 2))
    clean.add(small, "on")
    for ln in lines:
        fr.append((F(clean).add(ln, "hot"), 2))
        clean.add(ln, "on")
    return finer(fr, 2) + glint(clean, small + sum(lines, []), 0.05) + [(clean, ticks(HOLD, 0.05)), (F(), ticks(REST, 0.05))]


def thermo_nuclear():
    rec("thermo-nuclear-code-quality-review", thermo_frames(), 0.05, poster=-2)


def sol_loop():
    """The diff goes to the Sol reviewer and back; each round brings fewer findings until it passes."""
    sun_c = (12, 6)
    sun = disc(*sun_c, 2.2) + [(12, 2), (12, 10), (8, 6), (16, 6), (9, 3), (15, 3), (9, 9), (15, 9)]
    diff = rect(8, 15, 16, 21) + hl(17, 10, 14) + hl(19, 10, 12)
    up = [(7, 18), (6, 18), (5, 18)] + [(5, r) for r in range(17, 5, -1)] + [(6, 6), (7, 6)]
    down = [(17, 6), (18, 6), (19, 6)] + [(19, r) for r in range(7, 19)] + [(18, 18), (17, 18)]
    pips = lambda n: [(10 + 2 * i, 23) for i in range(n)]
    base, fr = F().add(up + down, "dim").add(sun + diff, "on"), []
    count = 3
    for n in [2, 1, 0]:
        f0 = F(base).add(pips(count), "on")
        fr += [(F(f0).add(diff, "hot"), 2)]
        fr += sparks(f0, [up], 6)
        fr += pulse(f0, sun, 0.11)
        fr += sparks(f0, [down], 6)
        fr.append((F(base).add(pips(n), "hot"), 3))
        count = n
    fr = finer(fr, 2) + glint(F(base), diff + sun, 0.055) + [(F(base), ticks(HOLD + REST, 0.055))]
    rec("sol-loop", fr, 0.055)


def verify_this():
    """The same check runs before and after; the two results sit side by side, then the verdict."""
    panels = rect(2, 2, 11, 17) + rect(13, 2, 22, 17)
    bar = lambda x, h: fill(x, 17 - h, x + 3, 16)
    check = [(9, 21), (10, 22), (11, 23), (12, 22), (13, 21), (14, 20), (15, 19)]
    base, fr = F().add(panels, "on"), [(F().add(panels, "on"), 4)]
    for x, h in [(5, 12), (16, 4)]:
        fr += sweep(h, 0.07 * h, 0.1, EASE_OUT, lambda a, b: F(base).add(bar(x, b), "hot"))
        base.add(bar(x, h), "on")
        fr.append((F(base), 3))
    fr += pulse(base, hl(12, 3, 21), 0.1)
    fr += [(F(base).add(check, "hot"), ticks(HOLD, 0.1)), (F(base).add(check, "on"), 2), (F(), ticks(REST, 0.1))]
    rec("verify-this", fr, 0.1, poster=-3)


def full_send():
    """Branch, commits, checks, merge, carried through to the end without stopping to ask."""
    main = hl(17, 1, 23)
    fork = line((3, 16), (7, 10))
    commits = [(8, 8), (13, 8), (18, 8)]
    links = [hl(8, 10, 11), hl(8, 15, 16)]
    merge = line((19, 10), (21, 15))
    base, fr = F().add(main, "on").add(fork + sum(links, []) + merge, "dim"), []
    fr.append((F(base), 4))
    fr += sparks(base, [fork], 5)
    state = F(base)
    for i, c in enumerate(commits):
        if i:
            fr += sparks(state, [links[i - 1]], 3)
        fr.append((F(state).add(box(*c) + [c], "hot"), 2))
        state.add(box(*c), "on")
    fr += pulse(state, sum((box(*c) for c in commits), []), 0.1)
    state.add(commits, "hot")
    fr += sparks(state, [merge], 4)
    fr.append((F(state).add(box(22, 17) + [(22, 17)], "hot"), 3))
    fr += [(F(state).add(box(22, 17), "on").add([(c, 17)], "hot").add([(c - 1, 17)], "on"), 1) for c in dict.fromkeys(1 + round(19 * EASE_IN_OUT(i / 9)) for i in range(10))]
    fr += [(F(state).add(box(22, 17) + main, "on"), ticks(HOLD, 0.1)), (F(base), ticks(REST, 0.1))]  # the comet along main already said done
    rec("full-send", fr, 0.1, poster=-2)


def babysit_pr():
    """Checks spin while you are away; a failure gets fixed and rerun until everything passes."""
    card = rect(2, 2, 22, 22) + hl(5, 5, 15)
    rows = [10, 14, 18]
    text = [hl(10, 10, 19), hl(14, 10, 17), hl(18, 10, 20)]
    border = lambda r: [(5, r - 1), (6, r - 1), (7, r - 1), (7, r), (7, r + 1), (6, r + 1), (5, r + 1), (5, r)]
    passed = lambda r: [(5, r), (6, r + 1), (7, r), (8, r - 1)]
    failed = lambda r: [(5, r - 1), (7, r - 1), (6, r), (5, r + 1), (7, r + 1)]
    base = F().add(card + sum(text, []), "on")

    def frame(k, state):
        f = F(base)
        for r, s in zip(rows, state):
            if s == "spin":
                f.add(border(r), "dim").add([border(r)[k % 8]], "hot")
            elif s == "pass":
                f.add(passed(r), "on")
            else:
                f.add(failed(r), "hot")
        return (f, 1)

    fr = [frame(k, ["spin"] * 3) for k in range(10)]
    fr += [frame(k, ["pass", "spin", "spin"]) for k in range(6)]
    fr += [frame(k, ["pass", "spin", "pass"]) for k in range(4)]
    fr += [frame(k, ["pass", "fail", "pass"]) for k in range(6)]
    fr += [frame(k, ["pass", "spin", "pass"]) for k in range(10)]
    done = frame(0, ["pass"] * 3)[0]
    fr += [(F(done).add(sum((passed(r) for r in rows), []), "hot"), 3), (done, ticks(HOLD, 0.1)), (F(base), ticks(REST, 0.1))]
    rec("babysit-pr", fr, 0.1, poster=-2)


def writing_for_agents():
    """One short line in context points at a full document, opened only when it is needed."""
    ctx = [hl(r, 2, 2 + n) for r, n in zip([4, 7, 10, 13, 16, 19], [5, 3, 6, 4, 5, 2])]
    pointer = hl(13, 2, 6)
    arrow = hl(13, 8, 12) + [(11, 12), (11, 14)]
    doc = [p for p in rect(14, 3, 22, 21) if p != (22, 3)] + [(21, 4)]
    body = [hl(6, 16, 20)] + [hl(r, 16, 16 + n) for r, n in zip([9, 11, 13, 15, 17, 19], [4, 3, 4, 2, 4, 3])]
    base = F().add(sum(ctx, []), "on").add(arrow, "dim").add(doc, "dim")
    fr = [(F(base), 6)]
    fr += pulse(base, pointer, 0.12)
    fr += sparks(F(base).add(pointer, "hot"), [hl(13, 8, 13)], 4)
    opened = F(base).add(pointer + arrow, "on").add(doc, "on")
    fr.append((F(opened).add(doc, "hot"), 2))
    fr += sweep(len(body), 0.6, 0.12, EASE_OUT, lambda a, b: F(opened).add(sum(body[:a], []), "on").add(sum(body[a:b], []), "hot"))
    opened.add(sum(body, []), "on")
    fr += [(opened, ticks(HOLD, 0.12)), (F(base), ticks(REST, 0.12))]
    rec("writing-for-agents", fr, 0.12, poster=-2)


def unslop():
    """Wordy lines lose their filler words and close up."""
    lines = [[4, 3, "6", 4, 2], [3, "5", 4, 3, "3"], [5, "4", 3, 5], [2, 4, "5", 3, 3], [4, 3, "3", 5]]
    rows = [4, 8, 12, 16, 20]

    def words(keep_slop):
        out, slop = [], []
        for r, ws in zip(rows, lines):
            c = 2
            for w in ws:
                is_slop = isinstance(w, str)
                if is_slop and not keep_slop:
                    continue
                n = int(w)
                (slop if is_slop else out).append(hl(r, c, c + n - 1))
                c += n + 1
        return sum(out, []), sum(slop, [])

    plain, slop = words(True)
    tight, _ = words(False)
    full = F().add(plain + slop, "on")
    fr = [(full, 8)]
    fr += pulse(F().add(plain, "on"), slop, 0.11)
    fr += [(F().add(plain, "on"), 4), (F().add(tight, "hot"), 2), (F().add(tight, "on"), ticks(HOLD, 0.11)), (F(), ticks(REST, 0.11))]
    rec("unslop", fr, 0.11, poster=-2)


def bro_frames():
    """A bubble packed with jargon says the same thing again in two plain lines."""
    import random
    rng = random.Random(3)
    bubble = rect(2, 3, 22, 17) + [(6, 18), (5, 19), (4, 20)]
    inside = fill(4, 5, 20, 15)
    noise = lambda p: [c for c in inside if rng.random() < p]
    plain = hl(8, 5, 19) + hl(12, 5, 13)
    base = F().add(bubble, "on")
    fr = [(F(base).add(noise(0.5), "on").add(noise(0.08), "hot"), 1) for _ in range(12)]
    fr += [(F(base).add(noise(p), "dim"), 1) for p in (0.3, 0.15, 0.05)]
    fr += [(F(base), 2), (F(base).add(plain, "hot"), 2), (F(base).add(plain, "on"), ticks(HOLD, 0.12)), (F(base), ticks(REST, 0.12))]
    return fr


def bro():
    rec("bro", bro_frames(), 0.12, poster=-2)


def show_me():
    """A wall of explanation turns into a small picture: three boxes and the arrows between them."""
    text = [hl(r, 2, 2 + n) for r, n in zip(range(3, 23, 2), [18, 15, 20, 12, 17, 19, 14, 18, 9, 16])]
    boxes = [rect(c - 2, 10, c + 2, 14) for c in (4, 12, 20)]
    arrows = [hl(12, 7, 9) + [(8, 11), (8, 13)], hl(12, 15, 17) + [(16, 11), (16, 13)]]
    fr = [(F().add(sum(text, []), "on"), 8), (F().add(sum(text, []), "dim"), 2), (F(), 2)]
    pic = F()
    for i, b in enumerate(boxes):
        if i:
            fr += sparks(pic, [hl(12, 8 * i - 1, 8 * i + 1)], 3)
            pic.add(arrows[i - 1], "on")
        fr.append((F(pic).add(b, "hot"), 2))
        pic.add(b, "on")
    fr = finer(fr, 3) + glint(pic, sum(boxes, []) + sum(arrows, []), 0.04) + [(pic, ticks(HOLD, 0.04)), (F(), ticks(REST, 0.04))]
    rec("show-me", fr, 0.04, poster=-2)


def diagram_design():
    """One skill, many kinds of diagram: a bar chart, a ring chart and a flowchart in turn."""
    fr = []
    axes = vl(3, 3, 21) + hl(21, 3, 22)
    bars = [(6, 8), (10, 13), (14, 6), (18, 16)]
    for k in range(1, 5):
        f = F().add(axes, "on")
        for x, h in bars:
            f.add(fill(x, 21 - round(h * EASE_OUT(k / 4)), x + 1, 20), "hot" if k == 4 else "on")
        fr.append((f, 1 if k < 4 else 2))
    done = F().add(axes, "on").add(sum((fill(x, 21 - h, x + 1, 20) for x, h in bars), []), "on")
    fr += [(done, 8), (F(), 2)]
    turn = lambda p: (math.degrees(math.atan2(p[1] - 12, p[0] - 12)) + 90) % 360 / 360  # 0 at the top
    shade = lambda u: "hot" if u < 0.45 else "on" if u < 0.8 else "dim"
    donut = ring(12, 12, 8) + ring(12, 12, 7)
    for k in range(1, 7):
        f = F()
        for p in donut:
            if turn(p) < EASE_OUT(k / 6):
                f.add([p], shade(turn(p)))
        fr.append((f, 1))
    fr += [(fr[-1][0], 8), (F(), 2)]
    diamond = [(12 + dx, 12 + dy) for dx in range(-3, 4) for dy in range(-3, 4) if abs(dx) + abs(dy) == 3]
    flow = [rect(8, 2, 16, 6), vl(12, 7, 8), diamond, vl(12, 16, 17), rect(8, 18, 16, 22)]
    f = F()
    for part in flow:
        fr.append((F(f).add(part, "hot"), 2))
        f.add(part, "on")
    fr += [(f, 8), (F(), 2)]
    rec("diagram-design", fr, 0.12, poster=4)


def emil_design_eng():
    """A toggle switch: the knob slides across in 240 ms on a strong ease-in-out, and back."""
    left, right = ring(6, 12, 3), ring(18, 12, 3)
    track = [p for p in left if p[0] <= 6] + [p for p in right if p[0] >= 18] + hl(9, 6, 18) + hl(15, 6, 18)
    inside = [(c, r) for c in range(4, 21) for r in range(10, 15) if math.hypot(max(6 - c, 0, c - 18), r - 12) < 2.5]
    knob = lambda x: disc(round(x), 12, 1.6)
    state = lambda x, lit: F().add(track, "hot" if lit == 2 else "on").add(inside if lit else [], "dim").add(knob(x), "hot")
    n = 8  # 8 ticks of 30 ms
    fr = [(state(6, 0), 40)]
    fr += [(state(6 + 12 * EASE_IN_OUT(k / n), 1 if k > n // 2 else 0), 1) for k in range(1, n)]
    fr.append((state(18, 2), 50))
    fr += [(state(18 - 12 * EASE_IN_OUT(k / n), 1 if k < n // 2 else 0), 1) for k in range(1, n)]
    fr.append((state(6, 0), 10))
    rec("emil-design-eng", fr, 0.03, poster=n)


def emil_apple_design():
    """A sheet rises on a spring (0.5 s, bounce 0.2), rests, and leaves the way it came on the drawer curve."""
    phone = rect(5, 1, 19, 23) + hl(3, 10, 14)
    app = F().add(phone, "on").add(hl(6, 7, 15) + hl(8, 7, 12) + hl(10, 7, 14), "dim")

    def sheet(y):
        y = round(y)
        cells = hl(y, 6, 18) + vl(6, y, 22) + vl(18, y, 22)
        inner = [(c, r) for c, r in hl(y + 2, 11, 13) + hl(y + 5, 8, 16) + hl(y + 7, 8, 13) if r <= 22]
        return F(app).add([p for p in cells if p[1] <= 22], "on").add(hl(y, 6, 18), "hot").add(inner, "on")

    step, top, bottom = 0.03, 10, 23
    fr = [(F(app), 30)]
    fr += [(sheet(bottom - (bottom - top) * spring(k * step)), 1) for k in range(1, 20)]
    fr.append((sheet(top), 50))
    n = 10  # 300 ms out
    fr += [(sheet(top + (bottom - top) * EASE_DRAWER(k / n)), 1) for k in range(1, n)]
    fr.append((F(app), 20))
    rec("emil-apple-design", fr, step, poster=20)


def emil_animate():
    """cubic-bezier(0.23, 1, 0.32, 1) is plotted while a ball runs the same timing: a fast start, a gentle landing."""
    axes = vl(3, 8, 22) + hl(22, 3, 22)
    track = hl(3, 3, 22)
    base = F().add(axes + track, "dim")
    N, fr, trail = 16, [(F(base).add(fill(2, 2, 4, 4), "hot"), 15)], F()
    prev = (3, 22)
    for k in range(N):
        t = k / (N - 1)
        pt = (3 + round(19 * t), 22 - round(14 * EASE_OUT(t)))
        trail.add(line(prev, pt), "on")
        prev = pt
        x = 3 + round(19 * EASE_OUT(t))
        fr.append((F(base).add(trail.keys(), "on").add([pt], "hot").add(fill(x - 1, 2, x + 1, 4), "hot"), 1))
    fr += [(F(base).add(trail.keys(), "on").add(fill(21, 2, 23, 4), "hot"), 30), (F(base), 8)]
    rec("emil-animate", fr, 0.05, poster=-2)


RECOMMENDED = [grilling, improve, thermo_nuclear, sol_loop, verify_this, full_send, babysit_pr,
               writing_for_agents, unslop, bro, show_me, diagram_design, emil_design_eng,
               emil_apple_design, emil_animate]


# ---------- banner and social preview ----------

GLYPH = {
    "A": [".XXX.", "X...X", "X...X", "XXXXX", "X...X", "X...X", "X...X"],
    "G": [".XXX.", "X...X", "X....", "X.XXX", "X...X", "X...X", ".XXX."],
    "E": ["XXXXX", "X....", "X....", "XXXX.", "X....", "X....", "XXXXX"],
    "N": ["X...X", "XX..X", "X.X.X", "X..XX", "X...X", "X...X", "X...X"],
    "T": ["XXXXX", "..X..", "..X..", "..X..", "..X..", "..X..", "..X.."],
    "S": [".XXXX", "X....", "X....", ".XXX.", "....X", "....X", "XXXX."],
    "K": ["X...X", "X..X.", "X.X..", "XX...", "X.X..", "X..X.", "X...X"],
    "I": [".XXX.", "..X..", "..X..", "..X..", "..X..", "..X..", ".XXX."],
    "L": ["X....", "X....", "X....", "X....", "X....", "X....", "XXXXX"],
    "R": ["XXXX.", "X...X", "X...X", "XXXX.", "X.X..", "X..X.", "X...X"],
    "C": [".XXX.", "X...X", "X....", "X....", "X....", "X...X", ".XXX."],
    "O": [".XXX.", "X...X", "X...X", "X...X", "X...X", "X...X", ".XXX."],
    "M": ["X...X", "XX.XX", "X.X.X", "X.X.X", "X...X", "X...X", "X...X"],
    "D": ["XXXX.", "X...X", "X...X", "X...X", "X...X", "X...X", "XXXX."],
    " ": ["....."] * 7,
}
TITLE = "AGENT SKILLS"
TW = len(TITLE) * 6 - 1


def title(c0, r0, text=TITLE):
    return sum((bitmap(GLYPH[ch], c0 + i * 6, r0) for i, ch in enumerate(text)), [])


def banner():
    C, R, c0 = 126, 21, 27
    text = F().add(title(c0, 7), "on").add(hl(16, c0, c0 + TW - 1), "dim")
    comet = [(F().add([(c, 16)], "hot").add([(c - 1, 16)], "on"), 1) for c in range(c0, c0 + TW)] + [(F(), 30)]
    layers = [("d", debate([2, 7, 12, 17, 22], 10, 7), 0.15, -2),
              ("h", climb(100, -2), 0.1, -2),
              ("c", comet, 0.035, -1)]
    path = ROOT / "banner.svg"
    path.write_text(board(C, R, layers, static=text, S=12, rad=3.9, rx=20, scale=1, blur=2.6, label="Agent Skills"))
    print(f"wrote {path.relative_to(ROOT.parent)}")


def moved(frames, dc, dr):
    return [(F({(c + dc, r + dr): cl for (c, r), cl in f.items()}), h) for f, h in frames]


def recommended_banner():
    """The RECOMMENDED.md title in cyan, between thermo-nuclear review and bro."""
    C, R, text = 126, 21, "RECOMMENDED"
    w = len(text) * 6 - 1
    c0 = (C - w) // 2
    words = F().add(title(c0, 7, text), "on").add(hl(16, c0, c0 + w - 1), "dim")
    comet = [(F().add([(c, 16)], "hot").add([(c - 1, 16)], "on"), 1) for c in range(c0, c0 + w)] + [(F(), 30)]
    layers = [("t", moved(thermo_frames(), 0, -2), 0.05, -2),
              ("b", moved(bro_frames(), 101, -1), 0.12, -2),
              ("c", comet, 0.035, -1)]
    path = ROOT / "recommended" / "banner.svg"
    path.write_text(board(C, R, layers, static=words, S=12, rad=3.9, rx=20, scale=1, blur=2.6,
                          label="Recommended skills", palette="cyan"))
    print(f"wrote {path.relative_to(ROOT.parent)}")


def freeze(frames, i):
    """A still of frame i, with the previous frame's bright cells as afterglow."""
    f = F().add([p for p, cl in frames[i - 1][0].items() if cl == "hot"], "on")
    f.update({p: cl for p, cl in frames[i][0].items() if not (p in f and RANK[f[p]] > RANK[cl])})
    return f


def social_preview():
    """GitHub's social preview: 1280 x 640, square corners, no animation."""
    C, R = 96, 48
    S, c0 = 1280 / C, (C - TW) // 2
    still = (F().add(title(c0, 8), "on").add(hl(17, c0, c0 + TW - 1), "dim")
             .add([(c0 + 44, 17)], "hot").add([(c0 + 43, 17), (c0 + 42, 17)], "on"))
    still.update(freeze(debate([13, 18, 23, 28, 33], 31, 7), 25))  # sparks heading into the last merge
    still.update(freeze(climb(60, 19), 7))
    still.update(freeze(orbit(48, 31, 9, [(48, 27), (52, 33), (44, 33)]), 2))
    screenshot(board(C, R, static=still, S=S, rad=S * 0.32, rx=0, scale=1, blur=2.8), ROOT / "social-preview.png", 1280, 640)


def screenshot(svg, png, w, h):
    chrome = os.environ.get("CHROME") or next(
        (p for p in [shutil.which("google-chrome"), shutil.which("chromium"),
                     "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"] if p and os.path.exists(p)), None)
    if not chrome:
        sys.exit("no Chrome found for --png; set CHROME to its path")
    with tempfile.TemporaryDirectory() as tmp:
        (pathlib.Path(tmp) / "image.svg").write_text(svg)
        page = pathlib.Path(tmp) / "page.html"
        page.write_text(f'<!doctype html><style>html,body{{margin:0}}img{{display:block}}</style>'
                        f'<img src="image.svg" width="{w}" height="{h}">')
        subprocess.run([chrome, "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--window-size={w},{h}",
                        f"--screenshot={png}", page.as_uri()], check=True, capture_output=True)
    print(f"wrote {png.relative_to(ROOT.parent)}")


if __name__ == "__main__":
    council()
    icon("council-debate", debate([2, 7, 12, 17, 22], 12, 8), 0.15, poster=-2)
    icon("outer-loop-t3", orbit(12, 12, 10, [(12, 8), (16, 14), (8, 14)]), 0.3)
    icon("hill-climb", climb(0, 0), 0.1, poster=-2)
    ui_climb()
    ui_judge()
    screen_atlas()
    compound_components()
    diagram_rebuild()
    health_records()
    health_differential()
    ios_app_cleanup()
    for draw in RECOMMENDED:
        draw()
    skillsfile()
    banner()
    recommended_banner()
    if "--png" in sys.argv:
        social_preview()
