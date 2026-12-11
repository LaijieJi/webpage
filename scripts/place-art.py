"""Builds PlaceArt.vue: each place he has lived, drawn so that everything stands
on its ground: one sun per scene, far things paler (the air between), water
reflecting the sky, buildings and trees sitting on the terrain line they share."""
# Usage: python3 scripts/place-art.py src/components/phone/PlaceArt.vue

import math, random, sys

W, H = 300, 650


def mix(a, b, t):
    pa = [int(a[i:i + 2], 16) for i in (1, 3, 5)]
    pb = [int(b[i:i + 2], 16) for i in (1, 3, 5)]
    return '#%02x%02x%02x' % tuple(round(x + (y - x) * t) for x, y in zip(pa, pb))


def ridge(seed, y0, amp, rough=0.55, n=7, x0=-10, x1=310):
    """A natural skyline: midpoint displacement, the same every build."""
    rnd = random.Random(seed)
    pts = [y0 + rnd.uniform(-amp, amp), y0 + rnd.uniform(-amp, amp)]
    a = amp
    for _ in range(n):
        nxt = []
        for i in range(len(pts) - 1):
            nxt += [pts[i], (pts[i] + pts[i + 1]) / 2 + rnd.uniform(-a, a)]
        nxt.append(pts[-1])
        pts, a = nxt, a * rough
    step = (x1 - x0) / (len(pts) - 1)
    return [(x0 + i * step, y) for i, y in enumerate(pts)]


def at(line, x):
    for (xa, ya), (xb, yb) in zip(line, line[1:]):
        if xa <= x <= xb:
            return ya + (yb - ya) * (x - xa) / (xb - xa)
    return line[-1][1]


def d(pts, close=True):
    return 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts) + (' Z' if close else '')


def land(line, fill, bottom=H):
    return f'<path d="{d(line + [(line[-1][0], bottom), (line[0][0], bottom)])}" fill="{fill}"/>'


def hill(cx, top, half, base_y, seed, rough=6, power=1.4):
    """A single hill: a smooth dome with a little roughness, foot on base_y."""
    rnd = random.Random(seed)
    pts = []
    for i in range(41):
        t = i / 40
        x = cx - half + 2 * half * t
        y = base_y - (base_y - top) * math.sin(math.pi * t) ** power + rnd.uniform(-1, 1) * rough * math.sin(math.pi * t)
        pts.append((x, y))
    return pts


def house(x, ground, w, h, wall, shade, roof, sun_left=True, roof_h=None):
    """A box seen nearly front-on: lit face, a sliver of shaded side, its roof, its foot on the ground."""
    s = []
    sw = w * 0.28
    rh = roof_h if roof_h is not None else w * 0.35
    side_x = x + w if sun_left else x - sw
    s.append(f'<path d="{d([(side_x, ground), (side_x + sw, ground - 1.5), (side_x + sw, ground - h - 1.5), (side_x, ground - h)])}" fill="{shade}"/>')
    s.append(f'<rect x="{x:.1f}" y="{ground - h:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{wall}"/>')
    if rh:
        s.append(f'<path d="{d([(x - 1, ground - h), (x + w / 2, ground - h - rh), (x + w + 1, ground - h)])}" fill="{roof}"/>')
    s.append(f'<rect x="{x - 0.5:.1f}" y="{ground - 1:.1f}" width="{w + sw + 1:.1f}" height="2" fill="#000" opacity="0.18"/>')
    return ''.join(s)


def tree(x, ground, r, leaf, dark, trunk='#4a3626', fruit=None, seed=0, shadow_dx=4):
    rnd = random.Random(seed)
    s = [f'<ellipse cx="{x + shadow_dx:.1f}" cy="{ground + 0.5:.1f}" rx="{r * 1.1:.1f}" ry="{r * 0.28:.1f}" fill="#000" opacity="0.22"/>',
         f'<rect x="{x - r * 0.12:.1f}" y="{ground - r * 0.9:.1f}" width="{r * 0.24:.1f}" height="{r * 0.9:.1f}" fill="{trunk}"/>',
         f'<circle cx="{x:.1f}" cy="{ground - r * 1.35:.1f}" r="{r:.1f}" fill="{dark}"/>',
         f'<circle cx="{x - r * 0.25:.1f}" cy="{ground - r * 1.55:.1f}" r="{r * 0.72:.1f}" fill="{leaf}"/>']
    if fruit:
        for _ in range(3):
            a, rr = rnd.uniform(0, 2 * math.pi), rnd.uniform(0.2, 0.8) * r
            s.append(f'<circle cx="{x + math.cos(a) * rr:.1f}" cy="{ground - r * 1.35 + math.sin(a) * rr:.1f}" r="{max(0.8, r * 0.13):.1f}" fill="{fruit}"/>')
    return ''.join(s)


def palm(x, ground, h, lean, col):
    top = (x + lean, ground - h)
    s = [f'<ellipse cx="{x + 6:.1f}" cy="{ground + 0.5:.1f}" rx="10" ry="2.5" fill="#000" opacity="0.25"/>',
         f'<path d="M{x - 2.5:.1f} {ground} Q {x + lean * 0.2:.1f} {ground - h * 0.5:.1f} {top[0] - 1.2:.1f} {top[1]:.1f} L {top[0] + 1.2:.1f} {top[1]:.1f} Q {x + lean * 0.2 + 3:.1f} {ground - h * 0.5:.1f} {x + 2.5:.1f} {ground} Z" fill="{col}"/>']
    for a, l in ((-160, 30), (-130, 34), (-95, 22), (-55, 32), (-20, 30), (15, 24), (-190, 22)):
        r = math.radians(a)
        ex, ey = top[0] + math.cos(r) * l, top[1] + math.sin(r) * l * 0.6 + l * 0.35
        mx, my = top[0] + math.cos(r) * l * 0.5, top[1] + math.sin(r) * l * 0.5 - 4
        s.append(f'<path d="M{top[0]:.1f} {top[1]:.1f} Q {mx:.1f} {my:.1f} {ex:.1f} {ey:.1f}" stroke="{col}" stroke-width="3.2" fill="none" stroke-linecap="round"/>')
    return ''.join(s)


def water(top, bottom, near, far, sun_x=None, sun_col=None, seed=1):
    rnd = random.Random(seed)
    s = [f'<rect x="-5" y="{top}" width="{W + 10}" height="{bottom - top}" fill="url(#w)"/>']
    for i in range(26):
        y = top + 3 + (bottom - top) * (i / 26) ** 1.6
        w = 6 + 30 * (y - top) / (bottom - top)
        x = rnd.uniform(-10, W)
        s.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="0.9" fill="#fff" opacity="0.18"/>')
    if sun_x is not None:
        for i in range(12):
            y = top + 2 + i * 5.5
            w = 30 - i * 1.5 + rnd.uniform(-4, 4)
            s.append(f'<rect x="{sun_x - w / 2 + rnd.uniform(-3, 3):.1f}" y="{y:.1f}" width="{w:.1f}" height="1.6" fill="{sun_col}" opacity="{0.75 - i * 0.05:.2f}"/>')
    return ''.join(s), (near, far)


SCENES = {}

# ----------------------------------------------------------------- 2004 Málaga, evening
s = []
sky = ('#e7a07a', '#f8d9a8')
s.append('<circle cx="205" cy="268" r="60" fill="url(#glow)"/>')
s.append('<circle cx="205" cy="268" r="20" fill="#fde9bf"/>')
far = ridge(4, 262, 12, n=6)
s.append(land(far, mix('#a86f62', sky[1], 0.55)))                      # the Montes de Málaga, far and pale
gib = hill(72, 206, 92, 300, 7, rough=3)
s.append(land(gib, '#7d5c48', 300))                                   # Gibralfaro
# its walls run along the ridge
wall_pts = [(x, at(gib, x) - 3) for x in range(36, 112, 4)]
s.append(f'<path d="{d(wall_pts, False)}" stroke="#a7866a" stroke-width="5" fill="none"/>')
for x in range(38, 112, 8):
    y = at(gib, x) - 6
    s.append(f'<rect x="{x - 1.5}" y="{y - 3:.1f}" width="3" height="4" fill="#a7866a"/>')
s.append(house(60, at(gib, 64) - 2, 10, 12, '#b8977a', '#8e7058', None, roof_h=0))
# the city along the shore at the hill's foot
for i, (x, w, h) in enumerate([(0, 14, 16), (16, 12, 22), (30, 16, 14), (128, 14, 18), (144, 18, 12), (164, 12, 20), (250, 16, 14), (268, 20, 18)]):
    s.append(house(x, 300, w, h, '#f1e3cc', '#c9b296', '#b86f4a', True, roof_h=0))
ws, _ = water(300, 430, '#24507e', '#6f8fb0', 205, '#fde9bf', seed=3)
s.append(ws)
# the promenade, its palms rooted in it
s.append(f'<path d="M-5 418 L305 410 L305 {H} L-5 {H} Z" fill="#5d4a3c"/>')
s.append('<path d="M-5 418 L305 410" stroke="#d9b98f" stroke-width="2"/>')
s.append(palm(238, 414, 120, -18, '#2c261f'))
s.append(palm(282, 412, 96, 10, '#2c261f'))
s.append(palm(30, 418, 70, 8, '#3a3128'))
SCENES[2004] = (sky, ('#2a5a8b', '#7f9fbe'), '#14223a', s)

# ----------------------------------------------------------------- 2005 Shangkou, Qingtian, morning mist
s = []
sky = ('#c8d8d2', '#eef3ef')
mist = '#eef3ef'
for k, (y0, amp, seed, col) in enumerate([(205, 26, 11, '#5f8f7a'), (240, 24, 12, '#4f8069'), (276, 22, 13, '#3f7058'), (318, 18, 14, '#33604a')]):
    line = ridge(seed, y0, amp, n=7)
    s.append(land(line, mix(col, mist, 0.72 - k * 0.2)))
    s.append(f'<rect x="-5" y="{y0 + 4}" width="{W + 10}" height="30" fill="url(#mist)"/>')
near = ridge(15, 352, 16, n=7)
s.append(land(near, '#3d6f50'))
# terraces that follow the slope: the ridge line, stepped down
for k in range(1, 10):
    off = k * 11
    line = [(x, y + off + 2 * math.sin(x / 23 + k)) for x, y in near]
    s.append(f'<path d="{d(line, False)}" stroke="#7fb08e" stroke-width="2.2" fill="none" opacity="{0.85 - k * 0.06:.2f}"/>')
    s.append(f'<path d="{d([(x, y + 2.2) for x, y in line], False)}" stroke="#2c5a3e" stroke-width="1.4" fill="none" opacity="0.5"/>')
# a few village houses on a terrace: white walls, dark tile roofs
for x in (182, 200, 214):
    g = at(near, x) + 22 + 2 * math.sin(x / 23 + 2)
    s.append(house(x, g, 12, 9, '#efece2', '#b9b5a8', '#3c3f45', True, roof_h=5))
SCENES[2005] = (sky, None, '#1b3428', s)

# ----------------------------------------------------------------- 2007 Águilas, midday
s = []
sky = ('#79b0d6', '#d3e8f0')
far = ridge(21, 286, 6, n=5)
s.append(land(far, mix('#9c8f7a', sky[1], 0.55)))
cast = hill(140, 208, 110, 304, 22, rough=5, power=1.05)
s.append(land(cast, '#b58d5f', 304))
s.append(f'<path d="{d([(x, at(cast, x) + 10) for x in range(70, 196, 4)], False)}" stroke="#8f6c47" stroke-width="10" fill="none" opacity="0.35"/>')
for i in range(16):
    rx = 50 + i * 11 + (i * 7) % 5
    ry = at(cast, rx) + 8 + (i * 13) % 30
    if ry < 300:
        s.append(f'<ellipse cx="{rx:.1f}" cy="{ry:.1f}" rx="5" ry="2.6" fill="#8f7a4c" opacity="0.7"/>')
# the castle of San Juan, standing on the hilltop
top = min(y for _, y in cast)
s.append(house(108, top + 6, 40, 14, '#d4b384', '#a8875e', None, True, roof_h=0))
s.append(house(138, top + 2, 12, 24, '#d9ba8c', '#ab8a60', None, True, roof_h=0))
for x in range(108, 148, 6):
    s.append(f'<rect x="{x}" y="{top - 11:.1f}" width="3" height="4" fill="#d4b384"/>')
# the town round its foot, down to the water
for x, w, h in [(40, 12, 12), (54, 14, 16), (70, 12, 10), (196, 14, 14), (212, 12, 18), (226, 16, 11), (244, 12, 15), (6, 14, 14), (22, 12, 10)]:
    s.append(house(x, 304, w, h, '#f6f1e6', '#cfc6b3', None, True, roof_h=0))
ws, _ = water(304, 400, '#1f6a9c', '#5fa1c8', seed=5)
s.append(ws)
# the beach, its wet edge, the foam
s.append(f'<path d="M-5 404 C 80 396 200 402 305 394 L305 {H} L-5 {H} Z" fill="#d8c29a"/>')
s.append('<path d="M-5 404 C 80 396 200 402 305 394" stroke="#f4f0e6" stroke-width="3" fill="none"/>')
s.append('<path d="M-5 409 C 80 401 200 407 305 399" stroke="#b9a37c" stroke-width="3" fill="none" opacity="0.6"/>')
SCENES[2007] = (sky, ('#1f6a9c', '#6fb0d0'), '#10283d', s)

# ----------------------------------------------------------------- 2013 Ribarroja, afternoon: the Turia through the orange groves
s = []
sky = ('#dcc9a0', '#f0e6cc')
HZ = 268
s.append(land(ridge(31, 252, 8, n=6), mix('#8c9a78', sky[1], 0.5)))
s.append(land(ridge(32, HZ, 4, n=5), '#9aae7c'))
s.append(f'<rect x="-5" y="{HZ + 4}" width="{W + 10}" height="{H}" fill="#88a266"/>')
VP = (150, HZ)


def ground_y(z):          # z: distance, 1 near .. far
    return HZ + 230 / z


# the river: wide near, narrowing into the distance, curving
left, right = [], []
for i in range(30):
    z = 1.0 + i * 0.6
    cx = 150 + 60 * math.sin(z * 0.45) / z * 2
    half = 70 / z
    y = ground_y(z)
    left.append((cx - half, y)); right.append((cx + half, y))
s.append(f'<path d="{d(left + right[::-1])}" fill="#6aa3c2"/>')
s.append(f'<path d="{d(left, False)}" stroke="#d6e6ec" stroke-width="1.5" fill="none" opacity="0.7"/>')
s.append(f'<path d="{d(right, False)}" stroke="#4c7a45" stroke-width="2" fill="none" opacity="0.6"/>')
river = {round(y): (l[0], r[0]) for l, r, y in zip(left, right, [p[1] for p in left])}


def in_river(x, y):
    ys = sorted(river)
    k = min(ys, key=lambda v: abs(v - y))
    l, r = river[k]
    return l - 8 <= x <= r + 8


# orange trees in rows, far ones small and pale, each with its shadow on the ground
trees = []
for row in range(14, 0, -1):
    z = 1.0 + row * 0.55
    y = ground_y(z)
    r = 16 / z
    for k in range(-9, 10):
        x = VP[0] + k * 60 / z
        if -10 < x < 310 and not in_river(x, y) and y < 470:
            t = min(1, (z - 1) / 7)
            trees.append(tree(x, y, r, mix('#4f7d3e', '#9fb47e', t * 0.6), mix('#2f5a2a', '#88a06a', t * 0.6), fruit='#f0a23b' if z < 5 else None, seed=row * 31 + k, shadow_dx=r * 0.4))
s += trees
SCENES[2013] = (sky, None, '#1c2e1a', s)

# ----------------------------------------------------------------- 2025 Munich: the Alps behind on a clear day, the roofs, the Frauenkirche
s = []
sky = ('#86b2de', '#dde8f2')
alps = ridge(41, 262, 22, rough=0.62, n=7)
s.append(land(alps, '#b8c9dd'))
snow = [(x, y) for x, y in alps]
s.append(f'<path d="{d(snow + [(x, min(y + 9, 268)) for x, y in snow[::-1]])}" fill="#f2f5f8" opacity="0.9"/>')
s.append(f'<rect x="-5" y="262" width="{W + 10}" height="30" fill="url(#mist)"/>')
GROUND = 340
# the two towers first, rising out of the roofs in front of them
for tx in (112, 168):
    s.append(f'<rect x="{tx}" y="186" width="30" height="{GROUND - 186}" fill="#9a5640"/>')
    s.append(f'<rect x="{tx + 21}" y="186" width="9" height="{GROUND - 186}" fill="#7a412f"/>')
    s.append(f'<path d="M{tx} 186 C {tx} 160 {tx + 8} 146 {tx + 15} 142 C {tx + 22} 146 {tx + 30} 160 {tx + 30} 186 Z" fill="#628a7c"/>')
    s.append(f'<path d="M{tx + 15} 142 C {tx + 22} 146 {tx + 30} 160 {tx + 30} 186 L {tx + 21} 186 C {tx + 21} 164 {tx + 18} 150 {tx + 15} 142 Z" fill="#4c7064"/>')
    s.append(f'<path d="M{tx + 15} 142 L{tx + 15} 130" stroke="#4c7064" stroke-width="2"/>')
    for wy in (210, 236, 262):
        s.append(f'<rect x="{tx + 9}" y="{wy}" width="5" height="12" rx="2.5" fill="#5a2c20"/>')
s.append(f'<path d="M100 {GROUND - 40} L 210 {GROUND - 40} L 210 {GROUND} L 100 {GROUND} Z" fill="#8e4f3b"/>')
s.append(f'<path d="M96 {GROUND - 40} L 155 {GROUND - 66} L 214 {GROUND - 40} Z" fill="#6f3a2b"/>')
# the old town's roofs in front: walls lit from the left, red tiles
rnd = random.Random(5)
x = -6
while x < 306:
    w = rnd.uniform(22, 38); h = rnd.uniform(16, 34)
    s.append(house(x, GROUND + 26, w, h, rnd.choice(['#efe3cf', '#e8d6bd', '#f2e8d6']), '#c4ad8e', rnd.choice(['#b4553e', '#a24a36', '#c0634a']), True, roof_h=rnd.uniform(9, 15)))
    x += w + rnd.uniform(1, 6)
SCENES[2025] = (sky, None, '#2a1d18', s)

# ----------------------------------------------------------------- 2026 Valencia, dusk: the Micalet and the cathedral dome
s = []
sky = ('#22386a', '#8a8fc0')
s.append('<circle cx="236" cy="132" r="13" fill="#f4eedc"/>')
s.append('<circle cx="236" cy="132" r="30" fill="#f4eedc" opacity="0.1"/>')
for i in range(18):
    rnd = random.Random(i)
    s.append(f'<circle cx="{rnd.uniform(0, 300):.1f}" cy="{rnd.uniform(20, 200):.1f}" r="{rnd.uniform(0.5, 1.1):.1f}" fill="#f4eedc" opacity="{rnd.uniform(0.4, 0.9):.2f}"/>')
GROUND = 340
dark, lit = '#2b3157', '#3b4272'
# the Micalet: octagonal tower, the belfry, the little bell gable on top
s.append(f'<rect x="64" y="176" width="40" height="{GROUND - 176}" fill="{dark}"/>')
s.append(f'<rect x="64" y="176" width="13" height="{GROUND - 176}" fill="{lit}"/>')
s.append('<rect x="60" y="170" width="48" height="8" fill="#353c68"/>')
for bx in (70, 84):
    s.append(f'<rect x="{bx}" y="184" width="8" height="22" rx="4" fill="#f2c477" opacity="0.85"/>')
s.append('<path d="M74 170 L74 154 L94 154 L94 170 Z" fill="#2b3157"/><path d="M78 154 L84 144 L90 154 Z" fill="#2b3157"/>')
# the cathedral: its body, the drum, the dome
s.append(f'<rect x="120" y="268" width="120" height="{GROUND - 268}" fill="{dark}"/>')
s.append(f'<rect x="150" y="236" width="56" height="34" fill="{dark}"/>')
s.append('<path d="M146 238 C 146 206 164 192 178 192 C 192 192 210 206 210 238 Z" fill="#323a66"/>')
s.append('<path d="M146 238 C 146 206 164 192 178 192 C 170 200 162 214 162 238 Z" fill="#454d82"/>')
s.append('<rect x="175" y="178" width="6" height="15" fill="#323a66"/>')
for wx in (158, 172, 186, 196):
    s.append(f'<rect x="{wx}" y="246" width="4" height="12" rx="2" fill="#f2c477" opacity="0.8"/>')
# the roofs in front, a few windows lit
rnd = random.Random(9)
x = -6
while x < 306:
    w = rnd.uniform(22, 36); h = rnd.uniform(18, 36)
    s.append(house(x, GROUND + 28, w, h, '#262b4c', '#1d2140', '#20243f', True, roof_h=0))
    for _ in range(2):
        if rnd.random() < 0.6:
            s.append(f'<rect x="{x + rnd.uniform(3, w - 8):.1f}" y="{GROUND + 28 - h + rnd.uniform(5, h - 12):.1f}" width="4" height="6" fill="#f2c477" opacity="0.85"/>')
    x += w + rnd.uniform(0, 4)
SCENES[2026] = (sky, None, '#141831', s)

# ----------------------------------------------------------------- write the component
groups = []
for year, (sky, wat, low, shapes) in SCENES.items():
    wdefs = ''
    if wat:
        wdefs = f'<linearGradient id="w-{year}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{wat[1]}"/><stop offset="1" stop-color="{wat[0]}"/></linearGradient>'
    body = '\n        '.join(shapes).replace('url(#w)', f'url(#w-{year})').replace('url(#glow)', f'url(#glow-{year})').replace('url(#mist)', f'url(#mist-{year})')
    groups.append(f'''    <g v-{"if" if not groups else "else-if"}="year === {year}">
      <defs>
        <linearGradient id="sky-{year}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{sky[0]}"/><stop offset="0.5" stop-color="{sky[1]}"/></linearGradient>
        <radialGradient id="glow-{year}"><stop offset="0" stop-color="#fff2d0" stop-opacity="0.8"/><stop offset="1" stop-color="#fff2d0" stop-opacity="0"/></radialGradient>
        <linearGradient id="mist-{year}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{sky[1]}" stop-opacity="0"/><stop offset="0.5" stop-color="{sky[1]}" stop-opacity="0.55"/><stop offset="1" stop-color="{sky[1]}" stop-opacity="0"/></linearGradient>
        <linearGradient id="low-{year}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{low}" stop-opacity="0"/><stop offset="1" stop-color="{low}"/></linearGradient>
        {wdefs}
      </defs>
      <rect width="300" height="650" fill="url(#sky-{year})"/>
        {body}
      <rect y="330" width="300" height="320" fill="url(#low-{year})"/>
    </g>''')

vue = f'''<template>
  <!-- Each place he has lived, drawn plainly: only what is really there, and
       everything standing on its ground. Generated by scripts/place-art.py. -->
  <svg class="place" viewBox="0 0 300 650" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
{chr(10).join(groups)}
  </svg>
</template>

<script setup>
defineProps({{ year: {{ type: Number, required: true }} }});
</script>

<style scoped>
.place {{
  display: block;
  width: 100%;
  height: 100%;
}}
</style>
'''
open(sys.argv[1], 'w').write(vue)
print('ok', len(vue))
