"""Draw the README's LED dot-matrix art: the banners, the skillsfile card, and the social preview.

Usage: python3 .assets/led/led.py [--png]
Writes .assets/banner.svg, .assets/recommended/banner.svg and .assets/skillsfile/demo.svg. With --png it also draws the social preview
and screenshots it to .assets/social-preview.png with headless Chrome (set CHROME to its path if
it is not found).

Every image is a board of dots. An animation is a list of (frame, ticks) pairs; a frame maps
cells to a brightness (dim, on, hot). Frames switch on instantly and fade out over DECAY seconds,
like phosphor, so moving dots leave a short trail. Under prefers-reduced-motion each animation
shows one finished "poster" frame and stays still.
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
PALETTES = {  # unlit dot, dim, on, hot, background
    "amber": ("#2a251f", "#7a501a", "#ffaa33", "#fff0c4", "#13100d"),  # this repository
    "cyan": ("#1b2729", "#16596a", "#3fd4f2", "#dcfaff", "#0b1113"),  # RECOMMENDED.md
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


def board(cols, rows, layers=(), static=None, *, S, rad, rx=30, scale=2, blur=4.5, label=None, palette="amber"):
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


# ---------- shapes ----------

def rect(c0, r0, c1, r1):
    return [(c, r) for c in range(c0, c1 + 1) for r in range(r0, r1 + 1) if c in (c0, c1) or r in (r0, r1)]


def fill(c0, r0, c1, r1):
    return [(c, r) for c in range(c0, c1 + 1) for r in range(r0, r1 + 1)]


def hl(r, c0, c1):
    return [(c, r) for c in range(c0, c1 + 1)]


def vl(c, r0, r1):
    return [(c, r) for r in range(min(r0, r1), max(r0, r1) + 1)]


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


# ---------- motifs shared by the banner and social preview ----------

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

# ---------- motifs from recommended skills, used by the RECOMMENDED.md banner ----------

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
    skillsfile()
    banner()
    recommended_banner()
    if "--png" in sys.argv:
        social_preview()
