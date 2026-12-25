"""Builds DeskArt.vue: his desk as real 3D geometry (cm), projected through one
camera and lit by one light, so every object sits on the desk and agrees with
every other one about perspective, light and shadow."""
# Usage: python3 scripts/desk-art.py src/components/phone/DeskArt.vue

import math, sys

W, H = 1600, 1000
# a camera looking straight ahead, its picture shifted down (like a shift lens):
# the desk recedes in perspective but upright things stay upright
CAM = (2.0, 32.6, -30.0)                   # x right, y up, z towards the wall
F = 870.0
CY = 92.5                                  # where the horizon (eye height) falls
LIGHT = (0.62, -1.0, -0.28)                # direction light travels: from the left, slightly from the wall
ln = math.sqrt(sum(c * c for c in LIGHT)); TO_LIGHT = tuple(-c / ln for c in LIGHT)


def proj(p):
    x, y, z = p[0] - CAM[0], p[1] - CAM[1], p[2] - CAM[2]
    return (W / 2 + F * x / z, CY - F * y / z)


def shadow(p, h0=0.0):
    """Where p's shadow falls on the plane y = h0."""
    t = (p[1] - h0) / -LIGHT[1]
    return (p[0] + LIGHT[0] * t, h0, p[2] + LIGHT[2] * t)


def rot_y(p, a, c=(0, 0, 0)):
    s, k = math.sin(a), math.cos(a)
    x, z = p[0] - c[0], p[2] - c[2]
    return (c[0] + x * k + z * s, p[1], c[2] - x * s + z * k)


def rot_x(p, a, c=(0, 0, 0)):
    s, k = math.sin(a), math.cos(a)
    y, z = p[1] - c[1], p[2] - c[2]
    return (p[0], c[1] + y * k - z * s, c[2] + y * s + z * k)


def d(pts, close=True):
    s = 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts)
    return s + (' Z' if close else '')


def hull(pts):
    pts = sorted(set((round(x, 2), round(y, 2)) for x, y in pts))
    if len(pts) < 3:
        return pts
    def cross(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo, up = [], []
    for p in pts:
        while len(lo) >= 2 and cross(lo[-2], lo[-1], p) <= 0:
            lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(up) >= 2 and cross(up[-2], up[-1], p) <= 0:
            up.pop()
        up.append(p)
    return lo[:-1] + up[:-1]


def rrect(cx, cz, w, dz, r, y, n=6):
    """A rounded rectangle lying flat at height y (in x/z)."""
    pts = []
    for (ox, oz, a0) in ((w / 2 - r, dz / 2 - r, 0), (-w / 2 + r, dz / 2 - r, 90), (-w / 2 + r, -dz / 2 + r, 180), (w / 2 - r, -dz / 2 + r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            pts.append((cx + ox + r * math.cos(a), y, cz + oz + r * math.sin(a)))
    return pts


def shade(base, n, amb=0.55, k=0.5):
    """A face colour from its normal and the one light."""
    lit = max(0.0, sum(a * b for a, b in zip(n, TO_LIGHT)))
    f = amb + k * lit
    r, g, b = (int(base[i:i + 2], 16) for i in (1, 3, 5))
    return '#%02x%02x%02x' % tuple(min(255, int(c * f)) for c in (r, g, b))


out = {i: [] for i in range(6)}
defs = []


def add(layer, s):
    out[layer].append(s)


def soft_shadow(layer, pts3, op, blur='soft'):
    """A shadow on the desk (or the mat): the outline of the object's shadow, blurred."""
    add(layer, f'<path d="{d(hull([proj(p) for p in pts3]))}" fill="#1b1209" opacity="{op}" filter="url(#{blur})"/>')


def slab(layer, outline_bottom, outline_top, side, top, stroke=None):
    """A thin flat thing: its bottom outline in the side colour, then its top over it."""
    add(layer, f'<path d="{d(hull([proj(p) for p in outline_bottom + outline_top]))}" fill="{side}"/>')
    st = f' stroke="{stroke}" stroke-width="1.5"' if stroke else ''
    add(layer, f'<path d="{d([proj(p) for p in outline_top])}" fill="{top}"{st}/>')


# ---------------------------------------------------------------- the wall
DESK_D = 85.0                              # the wall: the tower stands 25 cm off it
wall = [(-90, 0, DESK_D), (90, 0, DESK_D), (90, 80, DESK_D), (-90, 80, DESK_D)]
add(0, f'<path d="{d([proj(p) for p in wall])}" fill="url(#wall)"/>')
# daylight from a window on the left, falling across the wall
win = [(-62, 18, DESK_D), (-30, 26, DESK_D), (-14, 80, DESK_D), (-52, 80, DESK_D)]
add(0, f'<path d="{d([proj(p) for p in win])}" fill="url(#daylight)" filter="url(#wide)"/>')

# ---------------------------------------------------------------- the desk
desk = [(-90, 0, -10), (90, 0, -10), (90, 0, DESK_D), (-90, 0, DESK_D)]
add(1, f'<path d="{d([proj(p) for p in desk])}" fill="url(#desk)"/>')
add(1, f'<path d="{d([proj(p) for p in desk])}" fill="url(#deskpool)"/>')
# where desk meets wall, a little darker
add(1, f'<path d="{d([proj((x, 0, DESK_D - dz)) for x, dz in ((-90, 0), (90, 0), (90, 3), (-90, 3))])}" fill="#000" opacity="0.18" filter="url(#tight)"/>')

# ---------------------------------------------------------------- the PC tower (white, glass side towards you)
TX0, TX1, TZ0, TZ1, TY = 43.0, 64.0, 24.0, 60.0, 46.0          # off the wall: its exhaust fan blows there
soft_shadow(2, [shadow(p) for p in [(TX0, TY, TZ0), (TX1, TY, TZ0), (TX0, TY, TZ1), (TX1, TY, TZ1)]] + [(TX0, 0, TZ0), (TX1, 0, TZ0), (TX0, 0, TZ1), (TX1, 0, TZ1)], 0.14)
add(2, f'<path d="{d([proj(p) for p in [(TX0 - 1, 0, TZ0 - 1), (TX1 + 1, 0, TZ0 - 1), (TX1 + 1, 0, TZ1), (TX0 - 1, 0, TZ1)]])}" fill="#000" opacity="0.2" filter="url(#tight)"/>')
side = [(TX0, 0, TZ0), (TX0, 0, TZ1), (TX0, TY, TZ1), (TX0, TY, TZ0)]
front = [(TX0, 0, TZ0), (TX1, 0, TZ0), (TX1, TY, TZ0), (TX0, TY, TZ0)]
add(2, f'<path d="{d([proj(p) for p in side])}" fill="{shade("#eeede8", (-1, 0, 0), 0.62, 0.42)}"/>')
add(2, f'<path d="{d([proj(p) for p in front])}" fill="{shade("#f4f3ef", (0, 0, -1), 0.78, 0.3)}"/>')
# the glass panel on the side, dark, with three fans behind it
glass = [(TX0 - 0.1, 3.5, TZ0 + 2.5), (TX0 - 0.1, 3.5, TZ1 - 2.5), (TX0 - 0.1, TY - 3.5, TZ1 - 2.5), (TX0 - 0.1, TY - 3.5, TZ0 + 2.5)]
add(2, f'<path d="{d([proj(p) for p in glass])}" fill="#4a4e57"/>')
for fy, fz in ((32, TZ0 + 10), (32, TZ0 + 26), (15, TZ0 + 26)):
    R = 5.6
    ring = [proj((TX0 - 0.2, fy + R * math.sin(a), fz + R * math.cos(a))) for a in [i * math.pi / 18 for i in range(36)]]
    add(2, f'<path d="{d(ring)}" fill="#3a3e46" stroke="#cfd2d8" stroke-width="1.6" stroke-opacity="0.6"/>')
    for k in range(7):  # blades
        a0 = k * 2 * math.pi / 7
        blade = [proj((TX0 - 0.25, fy + r * math.sin(a0 + 0.9 * r / R), fz + r * math.cos(a0 + 0.9 * r / R))) for r in (1.6, 3.2, 4.9)] + \
                [proj((TX0 - 0.25, fy + r * math.sin(a0 + 0.9 * r / R + 0.45), fz + r * math.cos(a0 + 0.9 * r / R + 0.45))) for r in (4.9, 3.2, 1.6)]
        add(2, f'<path d="{d(blade)}" fill="#5c616b"/>')
    hub = [proj((TX0 - 0.3, fy + 1.5 * math.sin(a), fz + 1.5 * math.cos(a))) for a in [i * math.pi / 9 for i in range(18)]]
    add(2, f'<path d="{d(hub)}" fill="#6b707a"/>')
add(2, f'<path d="{d([proj(p) for p in glass])}" fill="url(#glass)"/>')
# front: a slim light bar
add(2, f'<path d="{d([proj(p) for p in [(TX0 + 3, TY - 4, TZ0 - 0.05), (TX0 + 9, TY - 4, TZ0 - 0.05), (TX0 + 9, TY - 3.2, TZ0 - 0.05), (TX0 + 3, TY - 3.2, TZ0 - 0.05)]])}" fill="#d7dce4"/>')

# ---------------------------------------------------------------- the mat, with the Great Wave
MX, MZ, MW, MD, MT = -6.0, 27.0, 92.0, 42.0, 0.35
mat_b = rrect(MX, MZ, MW, MD, 2.0, 0.0)
mat_t = rrect(MX, MZ, MW, MD, 2.0, MT)
add(3, f'<path d="{d([proj(p) for p in rrect(MX + 0.6, MZ - 0.4, MW + 1.4, MD + 1.2, 2.5, 0)])}" fill="#000" opacity="0.18" filter="url(#tight)"/>')
slab(3, mat_b, mat_t, '#b5aa92', '#e7dcc4')


def uv(u, v):
    """A point on the mat's print: u 0..1 left to right, v 0..1 front to back."""
    return proj((MX - MW / 2 + u * MW, MT + 0.01, MZ - MD / 2 + v * MD))


def print_shape(pts_uv, fill, op=None):
    o = f' opacity="{op}"' if op else ''
    add(3, f'<path d="{d([uv(u, v) for u, v in pts_uv])}" fill="{fill}"{o}/>')


def bez(p0, p1, p2, p3, n=16):
    return [tuple((1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * e for a, b, c, e in zip(p0, p1, p2, p3)) for t in [i / n for i in range(n + 1)]]


# the big wave rising from the left and curling over, its claws of foam
crest = bez((0.0, 0.05), (0.02, 0.55), (0.16, 0.92), (0.34, 0.9)) + bez((0.34, 0.9), (0.44, 0.88), (0.46, 0.74), (0.4, 0.68))[1:] \
    + bez((0.4, 0.68), (0.36, 0.64), (0.3, 0.7), (0.31, 0.62))[1:] + bez((0.31, 0.62), (0.32, 0.5), (0.26, 0.3), (0.3, 0.0))[1:]
print_shape(crest + [(0.0, 0.0)], '#213a6b')
inner = bez((0.06, 0.0), (0.08, 0.4), (0.16, 0.72), (0.3, 0.8)) + bez((0.3, 0.8), (0.24, 0.6), (0.2, 0.3), (0.24, 0.0))[1:]
print_shape(inner, '#3d6aa0')
print_shape(bez((0.1, 0.0), (0.12, 0.3), (0.16, 0.5), (0.22, 0.62)) + bez((0.22, 0.62), (0.18, 0.4), (0.17, 0.2), (0.19, 0.0))[1:], '#6fb1a6')
for i in range(9):  # foam claws along the lip
    t = i / 8
    u, v = 0.15 + 0.22 * t, 0.86 - 0.05 * t * t
    print_shape([(u - 0.014, v - 0.03), (u - 0.006, v + 0.004), (u + 0.01, v + 0.03), (u + 0.012, v - 0.006), (u + 0.004, v - 0.04)], '#f1ead8')
# Fuji, small, far off in the middle of the print
print_shape([(0.5, 0.42), (0.565, 0.62), (0.63, 0.42)], '#213a6b')
print_shape([(0.545, 0.56), (0.565, 0.62), (0.585, 0.56), (0.572, 0.575), (0.558, 0.555)], '#f1ead8')
# the smaller wave in front, low and to the right
print_shape(bez((0.42, 0.0), (0.5, 0.22), (0.62, 0.3), (0.72, 0.2)) + bez((0.72, 0.2), (0.66, 0.16), (0.68, 0.05), (0.74, 0.0))[1:], '#213a6b')
print_shape(bez((0.46, 0.0), (0.52, 0.14), (0.6, 0.2), (0.66, 0.16)) + [(0.6, 0.0)], '#6fb1a6')
# the stitched edge
stitch = [uv(u, v) for u, v in [(0.012, 0.03), (0.988, 0.03), (0.988, 0.97), (0.012, 0.97)]]
add(3, f'<path d="{d(stitch)}" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="1.6" stroke-dasharray="5 5"/>')
add(3, f'<path d="{d([proj(p) for p in rrect(MX, MZ, MW, MD, 2.0, MT + 0.01)])}" fill="url(#matlight)"/>')

# ---------------------------------------------------------------- the laptop (space black MacBook)
LX, LZ0, LW, LD, LT = -7.0, 13.0, 31.3, 22.1, 1.55
base_y = MT
LZ1 = LZ0 + LD
OPEN = math.radians(112)        # lid opened past upright
LH, LTK = 21.6, 0.6
hinge = (0, base_y + LT, LZ1)


def _lid(p):
    # the lid lies on the base when closed (pointing towards you); opening swings it up and back about the hinge
    return rot_x(p, OPEN, hinge)


def lid_outline(t, inset=0.0, r=1.0, n=5):
    pts = []
    w, h = LW / 2 - inset, LH - inset
    for (ox, oy, a0) in ((w - r, h - r, 0), (-w + r, h - r, 90), (-w + r, inset + r, 180), (w - r, inset + r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            pts.append(_lid((LX + ox + r * math.cos(a), base_y + LT + t, LZ1 - (oy + r * math.sin(a)))))
    return pts


# shadows: the whole laptop's, thrown right; and the dark right under it
lap_pts = [(LX + sx * LW / 2, y, z) for sx in (-1, 1) for y in (base_y, base_y + LT) for z in (LZ0, LZ1)] + lid_outline(LTK)
soft_shadow(3, [shadow(p, MT) for p in lap_pts] + [(LX + sx * LW / 2, MT, z) for sx in (-1, 1) for z in (LZ0, LZ1)], 0.16)
add(3, f'<path d="{d([proj(p) for p in rrect(LX + 0.4, (LZ0 + LZ1) / 2, LW + 0.6, LD + 0.6, 1.2, MT)])}" fill="#000" opacity="0.2" filter="url(#tight)"/>')

# the lid: its back first, then its edge, then the face with the screen
back = lid_outline(LTK)
face = lid_outline(0.0)
add(4, f'<path d="{d(hull([proj(p) for p in back + face]))}" fill="#16171a"/>')
add(4, f'<path d="{d([proj(p) for p in face])}" fill="#1d1e22"/>')
screen_from = len(out[4])  # the screen and what is on it are copied into the night's glow layer
scr = [_lid((LX + x, base_y + LT - 0.01, LZ1 - s)) for x, s in ((-LW / 2 + 1.0, 1.6), (LW / 2 - 1.0, 1.6), (LW / 2 - 1.0, LH - 0.9), (-LW / 2 + 1.0, LH - 0.9))]
add(4, f'<path class="laptop-screen" d="{d([proj(p) for p in scr])}" fill="#f1ead8"/>')


def on_screen(x, s):
    """A point on the screen: x 0..1 across, s 0..1 down from its top."""
    return proj(_lid((LX - LW / 2 + 1.0 + x * (LW - 2.0), base_y + LT - 0.02, LZ1 - (LH - 0.9) + s * (LH - 2.5))))


# what is on it: a page to read (the page you are about to land on)
def scr_rect(x0, s0, x1, s1, fill, op=None):
    o = f' opacity="{op}"' if op else ''
    add(4, f'<path d="{d([on_screen(x0, s0), on_screen(x1, s0), on_screen(x1, s1), on_screen(x0, s1)])}" fill="{fill}"{o}/>')


scr_rect(0, 0, 1, 0.07, '#e7dec7')
scr_rect(0.06, 0.025, 0.2, 0.045, '#213a6b')
scr_rect(0.22, 0.17, 0.46, 0.19, '#2a6b62')
scr_rect(0.22, 0.22, 0.7, 0.29, '#1d2333')
for i, w in enumerate((0.56, 0.54, 0.58, 0.5, 0.56, 0.4, 0.55, 0.57, 0.52)):
    s0 = 0.36 + i * 0.055 + (0.03 if i > 4 else 0)
    scr_rect(0.22, s0, 0.22 + w, s0 + 0.018, '#3a4660', 0.55)
scr_rect(0.84, 0.36, 0.94, 0.52, '#7b3b2a')
# the notch
add(4, f'<path d="{d([on_screen(0.455, -0.012), on_screen(0.545, -0.012), on_screen(0.545, 0.02), on_screen(0.455, 0.02)])}" fill="#1d1e22"/>')
# a faint reflection across the glass
add(4, f'<path d="{d([on_screen(0, 0), on_screen(0.3, 0), on_screen(0.12, 1), on_screen(0, 1)])}" fill="#fff" opacity="0.06"/>')
screen_parts = out[4][screen_from:]
# the light the screen throws on the deck and the desk at night
glow_c = on_screen(0.5, 1.25)

# the base: its sides, then the deck
bb = rrect(LX, (LZ0 + LZ1) / 2, LW, LD, 1.0, base_y)
bt = rrect(LX, (LZ0 + LZ1) / 2, LW, LD, 1.0, base_y + LT)
slab(4, bb, bt, '#121316', '#26272c')
add(4, f'<path d="{d([proj(p) for p in bt])}" fill="url(#screenglow)"/>')
# the keyboard: keys in true perspective
KZ0, KZ1, KX = LZ1 - 11.6, LZ1 - 1.2, 13.4
rows, cols = 6, 14
for r in range(rows):
    z1 = KZ1 - r * (KZ1 - KZ0) / rows - 0.12
    z0 = z1 - (KZ1 - KZ0) / rows + 0.36 if r else z1 - (KZ1 - KZ0) / rows * 0.6
    for c in range(cols):
        x0 = LX - KX + c * 2 * KX / cols + 0.14
        x1 = x0 + 2 * KX / cols - 0.36
        y = base_y + LT + 0.02
        q = [proj((x0, y, z0)), proj((x1, y, z0)), proj((x1, y, z1)), proj((x0, y, z1))]
        add(4, f'<path d="{d(q)}" fill="#141417"/>')
# trackpad
tp = [(LX - 7.6, base_y + LT + 0.01, LZ0 + 1.4), (LX + 7.6, base_y + LT + 0.01, LZ0 + 1.4), (LX + 7.6, base_y + LT + 0.01, LZ0 + 9.4), (LX - 7.6, base_y + LT + 0.01, LZ0 + 9.4)]
add(4, f'<path d="{d([proj(p) for p in tp])}" fill="#2e2f35" stroke="#3a3b42" stroke-width="1.2"/>')
# the light catching the deck's front edge
front_edge = [proj((LX + x, base_y + LT, LZ0)) for x in (-LW / 2 + 1, LW / 2 - 1)]
add(4, f'<path d="M{front_edge[0][0]:.1f} {front_edge[0][1]:.1f} L{front_edge[1][0]:.1f} {front_edge[1][1]:.1f}" stroke="#5b5c64" stroke-width="2"/>')

# ---------------------------------------------------------------- the mouse (an MX Master: low narrow front with the buttons, a hump at the back, the thumb rest on the left)
MSX, MSZ, MYAW = 23.0, 19.0, math.radians(-22)
ML = 6.3                                      # half its length


def m_world(x, y, z):
    return rot_y((MSX + x, MT + y, MSZ + z), MYAW, (MSX, 0, MSZ))


def m_half_w(z):
    zn = max(-1.0, min(1.0, z / ML))
    return 3.5 * math.sqrt(max(0.0, 1 - zn * zn)) ** 0.7 * (1 - 0.16 * zn)       # narrower towards the buttons


def m_h(x, z):
    w = m_half_w(z)
    if w <= 0:
        return 0.0
    top = 1.0 + 3.6 * math.exp(-((z + 1.4) / 4.6) ** 2)                            # the hump, a little behind the middle
    xn = max(-1.0, min(1.0, (x - 0.4) / w))
    return top * (1 - xn * xn) ** 0.55


def surface(fn_w, fn_h, xoff=0.0, nz=22, nx=12, z0=-ML, z1=ML):
    grid = []
    for i in range(nz + 1):
        z = z0 + (z1 - z0) * i / nz
        w = fn_w(z)
        grid.append([(xoff + 0.4 - w + 2 * w * j / nx, fn_h(xoff + 0.4 - w + 2 * w * j / nx, z), z) for j in range(nx + 1)])
    return grid


body = surface(m_half_w, m_h, nz=32, nx=16)
thumb_w = lambda z: 1.5 * math.sqrt(max(0.0, 1 - ((z + 0.8) / 3.6) ** 2))
thumb_h = lambda x, z: 0.95 * (1 - min(1.0, ((x + 3.2) / max(thumb_w(z), 1e-3)) ** 2)) ** 0.8 if thumb_w(z) > 0 else 0.0
shelf = surface(thumb_w, thumb_h, xoff=-3.6, nz=14, nx=8, z0=-4.4, z1=2.8)
pts_all = [m_world(*p) for row in body for p in row] + [m_world(*p) for row in shelf for p in row]
soft_shadow(3, [shadow(p, MT) for p in pts_all] + [p for p in pts_all if p[1] < MT + 0.05], 0.17)
add(3, f'<path d="{d(hull([proj(p) for p in pts_all if p[1] < MT + 0.5]))}" fill="#000" opacity="0.2" filter="url(#tight)"/>')
# drawn flat like the rest of the desk: each part one smooth outline (the
# hull of its projected surface), lit from the left by a gradient, the hump
# catching a soft highlight
def smooth(pts):
    n = len(pts)
    out = f'M{pts[0][0]:.1f} {pts[0][1]:.1f}'
    for i in range(n):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        out += f' C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}'
    return out + ' Z'


def outline(grid, keep=lambda p: True):
    return hull([proj(m_world(*p)) for row in grid for p in row if keep(p)])


top = max(p[1] for row in body for p in row)
add(5, f'<path d="{smooth(outline(shelf))}" fill="url(#mouse-thumb)"/>')
add(5, f'<path d="{smooth(outline(body))}" fill="url(#mouse)"/>')
add(5, f'<path d="{smooth(outline(body, lambda p: p[1] > top * 0.72))}" fill="#9a9ca4" opacity="0.2" filter="url(#tight)"/>')
# the split between the two buttons, the wheel between them
split = [m_world(0.4, m_h(0.4, z) + 0.03, z) for z in [ML - 0.5 - k * 0.5 for k in range(9)]]
add(5, f'<path d="{d([proj(p) for p in split], False)}" fill="none" stroke="#0c0c0e" stroke-width="1.6"/>')
wz0, wz1 = 2.0, 3.6
wheel = [m_world(0.4 + dx, m_h(0.4, z) + 0.1, z) for dx, z in ((-0.28, wz0), (0.28, wz0), (0.28, wz1), (-0.28, wz1))]
add(5, f'<path d="{smooth([proj(p) for p in wheel])}" fill="#6f727a"/>')  # sits in the mouse, not on it
# where the buttons end, a faint seam across the top
seam = [m_world(x, m_h(x, 0.6) + 0.02, 0.6) for x in [0.4 - 2.6 + k * 0.52 for k in range(11)]]
add(5, f'<path d="{d([proj(p) for p in seam], False)}" fill="none" stroke="#0c0c0e" stroke-width="1.2" opacity="0.7"/>')

# ---------------------------------------------------------------- the watch on the mat, its khaki strap lying out
WX, WZ = -31.0, 17.0
case_b = [(WX + 2.1 * math.cos(a), MT, WZ + 2.1 * math.sin(a)) for a in [k * math.pi / 16 for k in range(32)]]
case_t = [(WX + 2.0 * math.cos(a), MT + 1.1, WZ + 2.0 * math.sin(a)) for a in [k * math.pi / 16 for k in range(32)]]


def strap(ang0, bend, length):
    """One half of the strap: a band 2 cm wide lying on the mat, leaving the case along ang0
    and bending a little; it rises off the mat where it leaves the case, and ends rounded."""
    left, right = [], []
    n = 14
    for k in range(n + 1):
        t = k / n
        ang = ang0 + bend * t
        r = 1.9 + length * t
        cx, cz = WX + math.cos(ang0) * 1.9 + (r - 1.9) * math.cos(ang), WZ + math.sin(ang0) * 1.9 + (r - 1.9) * math.sin(ang)
        nx, nz = -math.sin(ang), math.cos(ang)
        y = MT + 0.2 + 0.7 * max(0.0, 1 - t * 4) ** 2
        w = 1.0 if t < 0.92 else 1.0 * math.sqrt(max(0.0, 1 - ((t - 0.92) / 0.08) ** 2)) + 0.15
        left.append((cx + nx * w, y, cz + nz * w))
        right.append((cx - nx * w, y, cz - nz * w))
    return left + right[::-1]


STRAP = math.radians(104)
straps = [strap(STRAP, 0.0, 9.5), strap(STRAP - math.pi, 0.0, 8.0)]
buckle_at = [(WX + math.cos(math.radians(-65)) * (1.9 + 7.6) , MT + 0.3, WZ + math.sin(math.radians(-65)) * (1.9 + 7.6))]
soft_shadow(5, [shadow(p, MT) for p in case_t] + case_b, 0.18, 'tight')
for st in straps:
    add(5, f'<path d="{d(hull([proj(shadow(p, MT)) for p in st]))}" fill="#1b1209" opacity="0.12" filter="url(#tight)"/>')
    add(5, f'<path d="{d([proj(p) for p in st])}" fill="#bcad7d" stroke="#9c8d60" stroke-width="1"/>')
# holes along the long half, and the buckle's frame on the short one
for k in range(5):
    a = STRAP
    r = 1.9 + 9.5 * (0.35 + k * 0.1)
    hx, hz = WX + math.cos(STRAP) * 1.9 + (r - 1.9) * math.cos(a), WZ + math.sin(STRAP) * 1.9 + (r - 1.9) * math.sin(a)
    hp = proj((hx, MT + 0.21, hz))
    add(5, f'<circle cx="{hp[0]:.1f}" cy="{hp[1]:.1f}" r="1.8" fill="#7d6f48"/>')
add(5, f'<path d="{d(hull([proj(p) for p in case_b + case_t]))}" fill="#0f0f11"/>')
add(5, f'<path d="{d([proj(p) for p in case_t])}" fill="#202125"/>')
face_c = proj((WX, MT + 1.12, WZ))
dial = [proj((WX + 1.6 * math.cos(a), MT + 1.12, WZ + 1.6 * math.sin(a))) for a in [k * math.pi / 16 for k in range(32)]]
add(5, f'<path d="{d(dial)}" fill="#2a2c31"/>')
h1 = proj((WX + 0.2, MT + 1.13, WZ + 1.0)); h2 = proj((WX + 1.2, MT + 1.13, WZ - 0.3))
add(5, f'<path d="M{h1[0]:.1f} {h1[1]:.1f} L{face_c[0]:.1f} {face_c[1]:.1f} L{h2[0]:.1f} {h2[1]:.1f}" stroke="#d8cfa8" stroke-width="2.4" fill="none" stroke-linecap="round"/>')
rim = [proj((WX + 2.0 * math.cos(a), MT + 1.1, WZ + 2.0 * math.sin(a))) for a in [math.pi * (0.55 + k / 24) for k in range(13)]]
add(5, f'<path d="{d(rim, False)}" fill="none" stroke="#6b6d74" stroke-width="2"/>')

# ---------------------------------------------------------------- write the component
wall_top = proj((0, 0, DESK_D))[1]
defs_all = f'''
        <linearGradient id="wall" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#f3e8cd"/><stop offset="1" stop-color="#dccaa6"/></linearGradient>
        <linearGradient id="daylight" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="#fff8e6" stop-opacity="0.75"/><stop offset="1" stop-color="#fff8e6" stop-opacity="0"/></linearGradient>
        <linearGradient id="desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55555b"/><stop offset="1" stop-color="#34343a"/></linearGradient>
        <radialGradient id="deskpool" cx="0.12" cy="0.3" r="0.8"><stop offset="0" stop-color="#fff3d6" stop-opacity="0.16"/><stop offset="1" stop-color="#fff3d6" stop-opacity="0"/></radialGradient>
        <radialGradient id="matlight" cx="0.1" cy="0.2" r="0.9"><stop offset="0" stop-color="#fff6df" stop-opacity="0.32"/><stop offset="0.7" stop-color="#fff6df" stop-opacity="0"/><stop offset="1" stop-color="#3a2a14" stop-opacity="0.08"/></radialGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.16"/><stop offset="0.4" stop-color="#fff" stop-opacity="0.03"/><stop offset="1" stop-color="#fff" stop-opacity="0.08"/></linearGradient>
        <radialGradient id="screenglow" cx="0.5" cy="0" r="0.9"><stop offset="0" stop-color="#fff4dc" stop-opacity="0.16"/><stop offset="1" stop-color="#fff4dc" stop-opacity="0"/></radialGradient>
        <radialGradient id="nightglow"><stop offset="0" stop-color="#ffe9c4" stop-opacity="0.55"/><stop offset="0.45" stop-color="#ffe9c4" stop-opacity="0.18"/><stop offset="1" stop-color="#ffe9c4" stop-opacity="0"/></radialGradient>
        <linearGradient id="mouse" x1="0.05" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="#55565d"/><stop offset="0.5" stop-color="#2b2c31"/><stop offset="1" stop-color="#131316"/></linearGradient>
        <linearGradient id="mouse-thumb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a4b52"/><stop offset="1" stop-color="#1d1e22"/></linearGradient>
        <linearGradient id="pen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55565c"/><stop offset="0.45" stop-color="#1f1f23"/><stop offset="1" stop-color="#101012"/></linearGradient>
        {''.join(defs)}
        <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>
        <filter id="tight" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
        <filter id="wide" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="40"/></filter>'''

layers = []
for i in range(6):
    layers.append(f'    <div class="drift" data-depth="{i}"><svg class="layer" data-depth="{i}" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">\n      ' + '\n      '.join(out[i]) + '\n    </svg></div>')
    if i == 1:
        layers.append('    <div class="haze"></div>')
# the hour's light over the whole desk, then what stays lit at night: the
# laptop's screen and the pool it throws (on the laptop's depth, so it moves with it)
layers.append('    <div class="light"></div>')
layers.append(f'    <div class="drift" data-depth="4"><svg class="layer glow" data-depth="4" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">\n      '
              + f'<ellipse cx="{glow_c[0]:.1f}" cy="{glow_c[1]:.1f}" rx="420" ry="190" fill="url(#nightglow)"/>\n      '
              + '\n      '.join(screen_parts) + '\n    </svg></div>')

vue = f'''<template>
  <!-- His desk, drawn from his photo: the cream wall with daylight from the
       left, the white tower with its glass side, the Great Wave mat, the
       space black laptop (its screen showing a page), the mouse, the watch
       on its khaki strap.
       Generated by scripts/desk-art.py from 3D geometry (one camera, one
       light), so everything sits on the desk together; each depth is its own
       <svg> so it can blur. -->
  <div class="desk" :data-light="light">
    <svg class="defs" width="0" height="0" focusable="false">
      <defs>{defs_all}
      </defs>
    </svg>
{chr(10).join(layers)}
  </div>
</template>

<script setup>
// morning | afternoon | evening | night: Valencia's hour (data/phone.js lightAt)
defineProps({{ light: {{ type: String, default: 'morning' }} }});
</script>

<style scoped>
.desk {{
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: #e6d6b5;
}}

.defs {{
  position: absolute;
}}

.layer,
.haze {{
  position: absolute;
  inset: -4%;
  width: 108%;
  height: 108%;
}}

/* what the pointer moves: a layer of its own around the blurred drawing, so the
   blur is painted once and slid about, not worked out again on every frame */
.drift {{
  position: absolute;
  inset: 0;
  will-change: translate;
}}

.haze {{
  background: #f3e6c8;
  opacity: 0.12;
}}

/* the hour's light: a tint multiplied over the desk; at dusk and at night the
   screen and its pool stay lit above it */
.light {{
  position: absolute;
  inset: 0;
  mix-blend-mode: multiply;
  pointer-events: none;
  transition: background-color 0.8s ease, opacity 0.8s ease;
  background: transparent;
}}

.glow {{
  opacity: 0;
  transition: opacity 0.8s ease;
}}

.desk[data-light='morning'] .light {{ background: linear-gradient(100deg, rgb(255 255 255 / 0), rgb(205 218 238 / 0.35)); }}
.desk[data-light='afternoon'] .light {{ background: linear-gradient(100deg, rgb(255 205 150 / 0.42), rgb(240 170 120 / 0.3)); }}
.desk[data-light='evening'] .light {{ background: linear-gradient(100deg, rgb(225 150 120 / 0.42), rgb(120 110 160 / 0.44)); }}
.desk[data-light='night'] .light {{ background: rgb(20 24 46 / 0.86); }}
.desk[data-light='evening'] .glow {{ opacity: 0.45; }}
.desk[data-light='night'] .glow {{ opacity: 1; }}
</style>
'''
open(sys.argv[1], 'w').write(vue)
print('wall line at', round(wall_top), 'paths', sum(len(v) for v in out.values()))
