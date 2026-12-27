"""Builds DeskArt.vue: his desk as real 3D geometry (cm), projected through one
camera and lit by one light, so every object sits on the desk and agrees with
every other one about perspective, light and shadow."""
# Usage: python3 scripts/desk-art.py src/components/phone/DeskArt.vue

import math, sys

W, H = 1600, 1000
# a camera looking straight ahead, its picture shifted down (like a shift lens):
# the desk recedes in perspective but upright things stay upright
CAM = (4.5, 41.0, -42.0)                   # x right, y up, z towards the wall
F = 860.0
CY = 130.0                                 # where the horizon (eye height) falls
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


def bez(p0, p1, p2, p3, n=12):
    return [tuple((1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * e for a, b, c, e in zip(p0, p1, p2, p3)) for t in [i / n for i in range(n + 1)]]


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
DESK_D = 55.0                              # realistic compact desk (~55 cm deep, just 9 cm behind pad & PC)
wall = [(-120, 0, DESK_D), (120, 0, DESK_D), (120, 90, DESK_D), (-120, 90, DESK_D)]
add(0, f'<path d="{d([proj(p) for p in wall])}" fill="url(#wall)"/>')
# daylight from a window on the left, falling across the wall
win = [(-78, 16, DESK_D), (-36, 26, DESK_D), (-16, 90, DESK_D), (-64, 90, DESK_D)]
add(0, f'<path d="{d([proj(p) for p in win])}" fill="url(#daylight)" filter="url(#wide)"/>')

# ---------------------------------------------------------------- the desk
desk = [(-120, 0, -18), (120, 0, -18), (120, 0, DESK_D), (-120, 0, DESK_D)]
add(1, f'<path d="{d([proj(p) for p in desk])}" fill="url(#desk)"/>')
add(1, f'<path d="{d([proj(p) for p in desk])}" fill="url(#deskpool)"/>')
# where desk meets wall, a little darker
add(1, f'<path d="{d([proj((x, 0, DESK_D - dz)) for x, dz in ((-120, 0), (120, 0), (120, 2.5), (-120, 2.5))])}" fill="#000" opacity="0.18" filter="url(#tight)"/>')

# shared desk pad geometry (defined up front so the PC tower sits flush right beside it at the exact same depth)
MX, MZ, MW, MD, MT = -15.0, 26.0, 80.0, 40.0, 0.35

# ---------------------------------------------------------------- the PC tower (Lian Li Lancool 216 White: upright mid-tower, same depth as desk pad, right next to it, tempered glass interior, AIO liquid cooler, dual-160mm front airflow mesh, clean no-RGB hardware)
TX0, TZ0 = MX + MW / 2 + 1.8, MZ - MD / 2      # sits flush right beside the Great Wave pad, aligned front-to-back!
TW, TD, TH = 18.6, MD, 38.0                    # exact Lancool 216 upright proportions matching the 40 cm desk pad depth
TYAW = 0.0                                     # parallel to the desk pad's right edge
PC_FEET = 1.75                                 # sturdy white case feet lifting the chassis off the desk


def pc(lx, ly, lz):
    """Point in local PC tower coords (cm): lx 0..TW left->right, ly 0..TH desk->roof, lz 0..TD front->rear."""
    return rot_y((TX0 + lx, ly, TZ0 + lz), TYAW, (TX0, 0, TZ0))


def pc_quad(pts3, fill, op=None, stroke=None, sw=0.8):
    o = f' opacity="{op}"' if op else ''
    st = f' stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"' if stroke else ''
    add(2, f'<path d="{d([proj(pc(*p)) for p in pts3])}" fill="{fill}"{o}{st}/>')


# 1. subtle shadows on the desk (all opacity <= 0.20 per scene.test.js)
pc_corners = [(lx, ly, lz) for lx in (0, TW) for ly in (0, TH) for lz in (0, TD)]
soft_shadow(2, [shadow(pc(*p)) for p in pc_corners] + [pc(lx, 0, lz) for lx in (0, TW) for lz in (0, TD)], 0.14)
add(2, f'<path d="{d([proj(pc(lx, 0, lz)) for lx, lz in ((-0.7, -0.7), (TW + 0.8, -0.7), (TW + 0.8, TD + 0.6), (-0.7, TD + 0.6))])}" fill="#000" opacity="0.2" filter="url(#tight)"/>')

# 2. sculpted white case feet (front & rear pairs lifting the chassis cleanly off the desk!)
pc_quad([(0.4, PC_FEET, 1.5), (0.4, PC_FEET, TD - 1.5), (0.4, 0.2, TD - 1.5), (0.4, 0.2, 1.5)], '#14161b', 0.68)
pc_quad([(0.5, PC_FEET, 0.5), (TW - 0.5, PC_FEET, 0.5), (TW - 0.5, 0.2, 0.5), (0.5, 0.2, 0.5)], '#101216', 0.68)
for fz0, fz1 in ((2.0, 9.0), (TD - 9.0, TD - 2.0)):
    pc_quad([(0.0, PC_FEET, fz0), (0.0, PC_FEET, fz1), (0.0, 0.0, fz1 - 0.6), (0.0, 0.0, fz0 + 0.6)], '#cac8c3')
    pc_quad([(0.0, 0.36, fz0 + 0.45), (0.0, 0.36, fz1 - 0.45), (0.0, 0.0, fz1 - 0.6), (0.0, 0.0, fz0 + 0.6)], '#25272f')
for fx0, fx1 in ((0.0, 3.8), (TW - 3.8, TW)):
    pc_quad([(fx0, PC_FEET, 0.4), (fx1, PC_FEET, 0.4), (fx1 - 0.3, 0.0, 0.6), (fx0 + 0.3, 0.0, 0.6)], '#b6b5b0')
    pc_quad([(fx0 + 0.2, 0.34, 0.52), (fx1 - 0.2, 0.34, 0.52), (fx1 - 0.3, 0.0, 0.6), (fx0 + 0.3, 0.0, 0.6)], '#22242b')

# 3. main matte-white steel chassis shell (left side, front bezel frame, matte-white roof with top AIO vent mesh!)
WIN_Z0, WIN_Z1, WIN_Y0, WIN_Y1 = 4.6, TD - 2.2, 12.0, TH - 2.2
MESH_X0, MESH_X1, MESH_Y0, MESH_Y1 = 1.9, TW - 1.9, PC_FEET + 1.0, TH - 1.2
win_poly_3 = [(0.0, WIN_Y0, WIN_Z0), (0.0, WIN_Y0, WIN_Z1), (0.0, WIN_Y1, WIN_Z1), (0.0, WIN_Y1, WIN_Z0)]
# Lancool 216 signature subtly chamfered full-height front mesh opening
mesh_poly_3 = [
    (MESH_X0 + 1.15, MESH_Y0, 0.0), (MESH_X1 - 1.15, MESH_Y0, 0.0),
    (MESH_X1, MESH_Y0 + 1.0, 0.0), (MESH_X1, MESH_Y1 - 1.0, 0.0),
    (MESH_X1 - 1.15, MESH_Y1, 0.0), (MESH_X0 + 1.15, MESH_Y1, 0.0),
    (MESH_X0, MESH_Y1 - 1.0, 0.0), (MESH_X0, MESH_Y0 + 1.0, 0.0),
]
win_clip_d = d([proj(pc(*p)) for p in win_poly_3])
mesh_clip_d = d([proj(pc(*p)) for p in mesh_poly_3])
add(2, f'<defs><clipPath id="pc-win-clip"><path d="{win_clip_d}"/></clipPath><clipPath id="pc-mesh-clip"><path d="{mesh_clip_d}"/></clipPath></defs>')

# left white steel panel, front white bezel frame & matte-white top roof panel
pc_quad([(0, PC_FEET, 0), (0, PC_FEET, TD), (0, TH, TD), (0, TH, 0)], 'url(#pc-side-white)')
pc_quad([(0, PC_FEET, 0), (TW, PC_FEET, 0), (TW, TH, 0), (0, TH, 0)], 'url(#pc-front-white)')
pc_quad([(0, TH, 0), (TW, TH, 0), (TW, TH, TD), (0, TH, TD)], 'url(#pc-top-white)')
# top recessed magnetic airflow mesh filter panel + front-left top power/reset bar (authentic Lancool 216 roof!)
pc_quad([(2.2, TH + 0.02, 5.2), (TW - 2.2, TH + 0.02, 5.2), (TW - 2.2, TH + 0.02, TD - 3.0), (2.2, TH + 0.02, TD - 3.0)], '#2a2e38', stroke='#b4b5b0', sw=0.65)
pc_quad([(1.8, TH + 0.03, 1.5), (5.0, TH + 0.03, 1.5), (5.0, TH + 0.03, 2.7), (1.8, TH + 0.03, 2.7)], '#c9cac5', stroke='#8e9198', sw=0.45)
# crisp front-left vertical corner bevel highlight + clean top-front & top-left edge catchlights
p_fl0, p_fl1 = proj(pc(0, PC_FEET, 0)), proj(pc(0, TH, 0))
add(2, f'<path d="M{p_fl0[0]:.1f} {p_fl0[1]:.1f} L{p_fl1[0]:.1f} {p_fl1[1]:.1f}" stroke="#f7f6f2" stroke-opacity="0.78" stroke-width="1.35"/>')
p_tl0, p_tl1 = proj(pc(0, TH, 0)), proj(pc(0, TH, TD))
add(2, f'<path d="M{p_tl0[0]:.1f} {p_tl0[1]:.1f} L{p_tl1[0]:.1f} {p_tl1[1]:.1f}" stroke="#faf9f5" stroke-opacity="0.72" stroke-width="1.1"/>')
p_tf0, p_tf1 = proj(pc(0, TH, 0)), proj(pc(TW, TH, 0))
add(2, f'<path d="M{p_tf0[0]:.1f} {p_tf0[1]:.1f} L{p_tf1[0]:.1f} {p_tf1[1]:.1f}" stroke="#f2f1ec" stroke-opacity="0.62" stroke-width="1.05"/>')

# sleek solid matte-white lower PSU shroud panel (matching the user's photo: clean panel seam, subtle bottom bevel!)
s_y = WIN_Y0 - 0.55
p_s0, p_s1 = proj(pc(0, s_y, 0.2)), proj(pc(0, s_y, TD - 0.2))
add(2, f'<path d="M{p_s0[0]:.1f} {p_s0[1]:.1f} L{p_s1[0]:.1f} {p_s1[1]:.1f}" stroke="#9ea1a8" stroke-opacity="0.55" stroke-width="0.95"/>')
# subtle vertical separation between front white pillar and lower shroud side cover
p_v0, p_v1 = proj(pc(0, PC_FEET + 0.1, WIN_Z0)), proj(pc(0, s_y, WIN_Z0))
add(2, f'<path d="M{p_v0[0]:.1f} {p_v0[1]:.1f} L{p_v1[0]:.1f} {p_v1[1]:.1f}" stroke="#b4b6bc" stroke-opacity="0.5" stroke-width="0.8"/>')

# side front-pillar I/O panel (lower front-left white pillar, matching the photo: audio jack + 2x USB-A + USB-C!)
pc_quad([(0.0, 4.4, 1.35), (0.0, 4.4, 2.85), (0.0, 10.6, 2.85), (0.0, 10.6, 1.35)], '#d2d3d6', stroke='#a3a6ae', sw=0.55)
for io_y, io_h in ((9.2, 0.58), (7.8, 0.94), (6.3, 0.94), (5.0, 0.58)):
    pc_quad([(0.0, io_y, 1.80), (0.0, io_y, 2.40), (0.0, io_y + io_h, 2.40), (0.0, io_y + io_h, 1.80)], '#282b33')

# 4. TEMPERED GLASS SIDE INTERIOR (clipped cleanly to win_clip_d — matches the user's photo hardware, NO RGB!)
add(2, '<g clip-path="url(#pc-win-clip)">')
pc_quad(win_poly_3, 'url(#pc-chamber)')
# recessed inner rear wall, PSU shroud top deck, and motherboard tray (positioned for full visibility at TYAW=0)
pc_quad([(0.0, WIN_Y0, WIN_Z1), (7.6, WIN_Y0, WIN_Z1), (7.6, WIN_Y1, WIN_Z1), (0.0, WIN_Y1, WIN_Z1)], '#262a34')
pc_quad([(0.0, WIN_Y0, WIN_Z0), (8.6, WIN_Y0, WIN_Z0), (8.6, WIN_Y0, WIN_Z1), (0.0, WIN_Y0, WIN_Z1)], '#3c404b')
pc_quad([(7.4, WIN_Y0, 12.0), (7.4, WIN_Y0, WIN_Z1), (7.4, WIN_Y1, WIN_Z1), (7.4, WIN_Y1, 12.0)], '#2b2f3a')

# motherboard PCB + brushed silver-white VRM heatsinks + 2 vertical graphite/silver RAM sticks
pc_quad([(7.0, WIN_Y0 + 1.0, 14.0), (7.0, WIN_Y0 + 1.0, WIN_Z1 - 2.0), (7.0, WIN_Y1 - 3.4, WIN_Z1 - 2.0), (7.0, WIN_Y1 - 3.4, 14.0)], '#1f232d', stroke='#343a48', sw=0.6)
# top & rear silver-white aluminum VRM heatsinks (cleanly visible behind the AIO tubes, matching the photo!)
pc_quad([(6.6, WIN_Y1 - 6.2, 22.0), (6.6, WIN_Y1 - 6.2, WIN_Z1 - 7.8), (6.6, WIN_Y1 - 3.6, WIN_Z1 - 7.8), (6.6, WIN_Y1 - 3.6, 22.0)], '#c7ccd5')
pc_quad([(6.6, 21.4, WIN_Z1 - 8.2), (6.6, 21.4, WIN_Z1 - 4.4), (6.6, WIN_Y1 - 4.2, WIN_Z1 - 4.4), (6.6, WIN_Y1 - 4.2, WIN_Z1 - 8.2)], '#bcc2cc')
# 2 clean vertical metallic RAM DIMM sticks right beside the CPU pump (cleanly visible in the glass window, no RGB)
for rz in (20.2, 21.4):
    pc_quad([(6.2, 21.4, rz), (6.2, 21.4, rz + 0.78), (6.2, 29.2, rz + 0.78), (6.2, 29.2, rz)], '#828a98', stroke='#bcc2ce', sw=0.55)

# rear perforated honeycomb vent grill & horizontal PCIe expansion slot covers directly under the rear fan!
pc_quad([(2.6, WIN_Y0 + 0.6, WIN_Z1 - 7.4), (2.6, WIN_Y0 + 0.6, WIN_Z1 - 0.5), (2.6, 20.2, WIN_Z1 - 0.5), (2.6, 20.2, WIN_Z1 - 7.4)], '#363b47')
# left vertical perforated honeycomb strip (matching the photo!)
honey_lines = []
for hk in range(7):
    hy = WIN_Y0 + 1.3 + hk * 1.15
    h0, h1 = proj(pc(2.8, hy, WIN_Z1 - 3.0)), proj(pc(2.8, hy, WIN_Z1 - 0.8))
    honey_lines.append(f'M{h0[0]:.1f} {h0[1]:.1f} L{h1[0]:.1f} {h1[1]:.1f}')
add(2, f'<path d="{" ".join(honey_lines)}" stroke="#b8bec8" stroke-opacity="0.55" stroke-width="1.2" stroke-dasharray="1.3 1.4"/>')
# horizontal PCIe slot brackets beside the honeycomb grille
pcie_lines = []
for pk in range(5):
    py = WIN_Y0 + 1.6 + pk * 1.38
    q0, q1 = proj(pc(2.8, py, WIN_Z1 - 7.2)), proj(pc(2.8, py, WIN_Z1 - 3.4))
    pcie_lines.append(f'M{q0[0]:.1f} {q0[1]:.1f} L{q1[0]:.1f} {q1[1]:.1f}')
add(2, f'<path d="{" ".join(pcie_lines)}" stroke="#7a8190" stroke-opacity="0.72" stroke-width="1.25"/>')

# rear white 140mm exhaust fan (upper-rear inside the glass — white housing, white blades, central logo emblem!)
RFZ, RFY, RFR = WIN_Z1 - 5.2, 26.4, 4.35
pc_quad([(2.9, RFY - RFR - 0.38, RFZ - RFR - 0.38), (2.9, RFY - RFR - 0.38, RFZ + RFR + 0.38),
         (2.9, RFY + RFR + 0.38, RFZ + RFR + 0.38), (2.9, RFY + RFR + 0.38, RFZ - RFR - 0.38)], '#d4d7dd', stroke='#a0a5b0', sw=0.6)
rf_ring = [proj(pc(2.7, RFY + RFR * math.sin(a), RFZ + RFR * math.cos(a))) for a in [i * math.pi / 14 for i in range(28)]]
add(2, f'<path d="{d(rf_ring)}" fill="#a7acb6" stroke="#e6e8ed" stroke-width="1.0"/>')
for k in range(7):
    a0 = k * 2 * math.pi / 7 + 0.2
    blade = [proj(pc(2.6, RFY + r * math.sin(a0 + 0.85 * r / RFR), RFZ + r * math.cos(a0 + 0.85 * r / RFR))) for r in (1.2, 2.55, 3.9)] + \
            [proj(pc(2.6, RFY + r * math.sin(a0 + 0.85 * r / RFR + 0.46), RFZ + r * math.cos(a0 + 0.85 * r / RFR + 0.46))) for r in (3.9, 2.55, 1.2)]
    add(2, f'<path d="{d(blade)}" fill="#dcdfe6"/>')
rf_hub = [proj(pc(2.5, RFY + 1.20 * math.sin(a), RFZ + 1.20 * math.cos(a))) for a in [i * math.pi / 8 for i in range(16)]]
add(2, f'<path d="{d(rf_hub)}" fill="#c5cad4" stroke="#6f7582" stroke-width="0.7"/>')

# top-mounted black 240/360mm AIO liquid cooler radiator + subtle top fan frame tucked solidly under the roof!
pc_quad([(2.4, WIN_Y1 - 3.8, 7.0), (2.4, WIN_Y1 - 3.8, WIN_Z1 - 2.6), (2.4, WIN_Y1, WIN_Z1 - 2.6), (2.4, WIN_Y1, 7.0)], '#191c22', stroke='#313643', sw=0.6)
pc_quad([(2.4, WIN_Y1 - 3.8, 7.0), (7.4, WIN_Y1 - 3.8, 7.0), (7.4, WIN_Y1 - 3.8, WIN_Z1 - 2.6), (2.4, WIN_Y1 - 3.8, WIN_Z1 - 2.6)], '#292d38')
# metallic front-top radiator tube fittings cleanly visible inside the upper-right of the glass
for fz in (15.0, 16.5):
    fp = proj(pc(3.2, WIN_Y1 - 4.0, fz))
    add(2, f'<circle cx="{fp[0]:.1f}" cy="{fp[1]:.1f}" r="2.2" fill="#636a78" stroke="#22252e" stroke-width="0.7"/>')

# CPU AIO pump block centered cleanly in the visible motherboard window (sleek dark block + brushed steel ring, NO RGB!)
CPZ, CPY = 24.8, 25.8
cp_box = [proj(pc(5.4, CPY + 2.55 * math.sin(a), CPZ + 2.55 * math.cos(a))) for a in [i * math.pi / 10 for i in range(20)]]
cp_in = [proj(pc(5.2, CPY + 1.68 * math.sin(a), CPZ + 1.68 * math.cos(a))) for a in [i * math.pi / 10 for i in range(20)]]
add(2, f'<path d="{d(cp_box)}" fill="#1b1e26" stroke="#606776" stroke-width="0.85"/>')
add(2, f'<path d="{d(cp_in)}" fill="#262b36" stroke="#a0a8b8" stroke-opacity="0.78" stroke-width="0.75"/>')

# horizontal discrete GeForce RTX-style GPU (brushed silver top backplate + dark gunmetal side shroud + PCIe power cables)
GPU_Z0, GPU_Z1, GPU_Y0, GPU_Y1 = 10.5, WIN_Z1 - 3.6, 16.2, 20.0
pc_quad([(3.4, GPU_Y1, GPU_Z0), (7.0, GPU_Y1, GPU_Z0), (7.0, GPU_Y1, GPU_Z1), (3.4, GPU_Y1, GPU_Z1)], '#a9b0bc', stroke='#d2d8e2', sw=0.55)
pc_quad([(3.4, GPU_Y0, GPU_Z0), (3.4, GPU_Y0, GPU_Z1), (3.4, GPU_Y1, GPU_Z1), (3.4, GPU_Y1, GPU_Z0)], '#2f333e', stroke='#4e5564', sw=0.65)
pc_quad([(3.3, GPU_Y0 + 1.35, GPU_Z0 + 2.4), (3.3, GPU_Y0 + 1.35, GPU_Z1 - 3.2), (3.3, GPU_Y0 + 2.35, GPU_Z1 - 3.2), (3.3, GPU_Y0 + 2.35, GPU_Z0 + 2.4)], '#707787', 0.72)
# neat black braided PCIe power cables curving from GPU down into the PSU shroud (cleanly visible!)
for cz_off in (0.0, 1.05):
    cab = [proj(pc(*p)) for p in bez((3.6, GPU_Y0 + 0.5, 17.8 + cz_off), (3.0, 14.0, 17.6 + cz_off), (4.4, 12.8, 19.2 + cz_off), (5.6, WIN_Y0, 20.6 + cz_off), 8)]
    add(2, f'<path d="{d(cab, False)}" fill="none" stroke="#14161c" stroke-width="2.1" stroke-linecap="round"/>')

# TWO PROMINENT, GRACEFULLY SWEEPING BRAIDED BLACK AIO COOLANT TUBES (wide clean U-arc matching the user's photo!)
for fz_top, fz_cpu, c1_y, c1_z, c2_y, c2_z in (
    (15.0, 23.8, 21.8, 16.2, 20.2, 26.8),
    (16.5, 25.2, 23.2, 17.8, 21.4, 28.2),
):
    tube_3d = bez((3.2, WIN_Y1 - 4.0, fz_top), (2.7, c1_y, c1_z), (3.1, c2_y, c2_z), (5.1, CPY - 0.3, fz_cpu), 16)
    tube_2d = [proj(pc(*p)) for p in tube_3d]
    add(2, f'<path d="{d(tube_2d, False)}" fill="none" stroke="#12141a" stroke-width="4.5" stroke-linecap="round"/>')
    add(2, f'<path d="{d(tube_2d, False)}" fill="none" stroke="#555c6d" stroke-opacity="0.62" stroke-width="1.35" stroke-dasharray="2.0 2.0" stroke-linecap="round"/>')

# subtle tempered-glass diagonal reflection + crisp dark perimeter glass ceramic bezel
add(2, f'<path d="{win_clip_d}" fill="url(#glass)"/>')
add(2, '</g>')
add(2, f'<path d="{win_clip_d}" fill="none" stroke="#22252d" stroke-width="1.5"/>')

# 5. ICONIC LIAN LI LANCOOL 216 FRONT AIRFLOW MESH PANEL + DUAL 160mm FRONT FANS (tall sleek mesh, clean monochrome hardware — NO RGB!)
add(2, '<g clip-path="url(#pc-mesh-clip)">')
pc_quad(mesh_poly_3, 'url(#pc-front-mesh)')
for f_ly in (27.6, 12.4):
    FR = 6.20
    fcx = TW / 2
    f_outer = [proj(pc(fcx + FR * math.cos(a), f_ly + FR * math.sin(a), 0.35)) for a in [i * math.pi / 16 for i in range(32)]]
    f_inner = [proj(pc(fcx + (FR - 0.58) * math.cos(a), f_ly + (FR - 0.58) * math.sin(a), 0.40)) for a in [i * math.pi / 16 for i in range(32)]]
    add(2, f'<path d="{d(f_outer)}" fill="#2c313c" stroke="#9097a6" stroke-opacity="0.52" stroke-width="1.45"/>')
    add(2, f'<path d="{d(f_inner)}" fill="#1d2028"/>')
    for k in range(7):
        a0 = k * 2 * math.pi / 7 + (0.35 if f_ly > 20 else 0.05)
        blade = [proj(pc(fcx + r * math.cos(a0 + 0.8 * r / FR), f_ly + r * math.sin(a0 + 0.8 * r / FR), 0.45)) for r in (1.55, 3.55, 5.35)] + \
                [proj(pc(fcx + r * math.cos(a0 + 0.8 * r / FR + 0.46), f_ly + r * math.sin(a0 + 0.8 * r / FR + 0.46), 0.45)) for r in (5.35, 3.55, 1.55)]
        add(2, f'<path d="{d(blade)}" fill="#414755" opacity="0.74"/>')
    f_hub = [proj(pc(fcx + 1.58 * math.cos(a), f_ly + 1.58 * math.sin(a), 0.42)) for a in [i * math.pi / 9 for i in range(18)]]
    add(2, f'<path d="{d(f_hub)}" fill="#575d6c" stroke="#8e96a6" stroke-opacity="0.45" stroke-width="0.7"/>')
mesh_lines = []
for mi in range(36):
    my = MESH_Y0 + 0.55 + mi * (MESH_Y1 - MESH_Y0 - 1.1) / 35
    p0, p1 = proj(pc(MESH_X0, my, 0.0)), proj(pc(MESH_X1, my, 0.0))
    mesh_lines.append(f'M{p0[0]:.1f} {p0[1]:.1f} L{p1[0]:.1f} {p1[1]:.1f}')
add(2, f'<path d="{" ".join(mesh_lines)}" stroke="#101218" stroke-opacity="0.46" stroke-width="1.15" stroke-dasharray="1.6 1.5"/>')
pc_quad(mesh_poly_3, 'url(#pc-mesh-sheen)')
add(2, '</g>')
add(2, f'<path d="{mesh_clip_d}" fill="none" stroke="#1b1e26" stroke-width="1.25"/>')

# ---------------------------------------------------------------- the desk pad: Hokusai's Great Wave off Kanagawa
mat_b = rrect(MX, MZ, MW, MD, 2.0, 0.0)
mat_t = rrect(MX, MZ, MW, MD, 2.0, MT)
add(3, f'<path d="{d([proj(p) for p in rrect(MX + 0.6, MZ - 0.4, MW + 1.4, MD + 1.2, 2.5, 0)])}" fill="#000" opacity="0.18" filter="url(#tight)"/>')
# dark charcoal neoprene rubber mat base + warm aged woodblock paper ground
slab(3, mat_b, mat_t, '#22242a', '#efe4c8')


def uv(u, v):
    """A point on the mat's print: u 0..1 left to right, v 0..1 front to back."""
    return proj((MX - MW / 2 + u * MW, MT + 0.01, MZ - MD / 2 + v * MD))


# clip the entire woodblock print cleanly to the rounded desk pad top face (local <defs> inside layer 3 for Safari/WebKit)
mat_clip_d = d([proj(p) for p in mat_t])
layer3_defs = [f'<clipPath id="mat-clip"><path d="{mat_clip_d}"/></clipPath>']
layer3_defs_slot = len(out[3])
add(3, '')  # populated with unified <defs> after the mat shapes are emitted
add(3, '<g clip-path="url(#mat-clip)">')


def print_shape(pts_uv, fill, op=None, stroke=None, sw=0.7):
    o = f' opacity="{op}"' if op else ''
    st = f' stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"' if stroke else ''
    add(3, f'<path d="{d([uv(u, v) for u, v in pts_uv])}" fill="{fill}"{o}{st}/>')


def foam_claw_cm(u, v, ang_deg, length_cm, width_cm, curl=0.52):
    """Aspect-corrected hooked Hokusai foam talon built in isotropic mat cm (clean tapered curved finger, no hairline pinch)."""
    a = math.radians(ang_deg)
    ca, sa = math.cos(a), math.sin(a)
    nx, ny = -sa, ca
    def pt(dx, dy):
        return (u + dx / MW, v + dy * 1.45 / MD)
    p0 = pt(-nx * width_cm * 0.52, -ny * width_cm * 0.52)
    p1 = pt(ca * length_cm * 0.45 - nx * width_cm * 0.42, sa * length_cm * 0.45 - ny * width_cm * 0.42)
    p2 = pt(ca * length_cm * 0.85 + nx * (length_cm * curl * 0.24 - width_cm * 0.14), sa * length_cm * 0.85 + ny * (length_cm * curl * 0.24 - width_cm * 0.14))
    tip_a = pt(ca * length_cm + nx * (length_cm * curl * 0.46 - width_cm * 0.08), sa * length_cm + ny * (length_cm * curl * 0.46 - width_cm * 0.08))
    tip_b = pt(ca * length_cm + nx * (length_cm * curl * 0.46 + width_cm * 0.08), sa * length_cm + ny * (length_cm * curl * 0.46 + width_cm * 0.08))
    q1 = pt(ca * length_cm * 0.56 + nx * (width_cm * 0.36 + length_cm * curl * 0.14), sa * length_cm * 0.56 + ny * (width_cm * 0.36 + length_cm * curl * 0.14))
    q0 = pt(nx * width_cm * 0.52, ny * width_cm * 0.52)
    return bez(p0, p1, p2, tip_a, 6) + [tip_b] + bez(tip_b, q1, q0, p0, 6)[1:]


def foam_billow(pts_uv, r_cm=1.35):
    """Smooth scalloped frothy foam cluster along a spine in (u, v)."""
    out_p = []
    for k, (bu, bv) in enumerate(pts_uv):
        r = r_cm * (0.80 + 0.32 * math.sin(k * 2.2 + 0.5))
        ring = [uv(bu + (r * math.cos(a)) / MW, bv + (r * 1.42 * math.sin(a)) / MD) for a in [j * math.pi / 7 for j in range(14)]]
        out_p.append(d(ring))
    return ' '.join(out_p)


foam_idx = 0


def draw_foam_group(billow_d, claw_list, sh_d=None):
    """Unified woodblock foam crest via local <defs>+<use>: outer ink silhouette first, then shadow, then stroke-free cream fill."""
    global foam_idx
    foam_idx += 1
    fid = f'foam-{foam_idx}'
    all_d = (billow_d + ' ' + ' '.join(claw_list)).strip()
    layer3_defs.append(f'<path id="{fid}" d="{all_d}"/>')
    add(3, f'<use href="#{fid}" fill="#152b54" stroke="#152b54" stroke-width="1.65" stroke-linejoin="round"/>')
    if sh_d:
        add(3, f'<path d="{sh_d}" fill="#bdd2e3"/>')
    add(3, f'<use href="#{fid}" fill="#f8f3e6"/>')


# 1. Hokusai ukiyo-e sky: aged washi paper, warm ochre-peach atmospheric wash & towering storm cumulus behind Mt. Fuji
print_shape([(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)], 'url(#wave-sky)')
sky_band = bez((0.0, 0.56), (0.30, 0.62), (0.68, 0.52), (1.0, 0.58), 10) + \
           bez((1.0, 0.34), (0.65, 0.36), (0.30, 0.38), (0.0, 0.36), 10)
print_shape(sky_band, '#dfc497', 0.44)
# iconic billowing pale cumulus cloud bank rising on the right sky behind Mount Fuji
cloud_back = bez((0.58, 0.36), (0.62, 0.52), (0.68, 0.64), (0.76, 0.64), 8) + \
             bez((0.76, 0.64), (0.81, 0.74), (0.89, 0.80), (0.96, 0.74), 8)[1:] + \
             bez((0.96, 0.74), (1.00, 0.75), (1.02, 0.60), (1.02, 0.34), 6)[1:] + [(0.58, 0.34)]
print_shape(cloud_back, '#f5eedc', stroke='#c7b493', sw=0.8)
cloud_rim = bez((0.64, 0.44), (0.70, 0.57), (0.77, 0.58), (0.82, 0.68), 8) + \
            bez((0.82, 0.68), (0.88, 0.75), (0.95, 0.71), (1.01, 0.65), 8)[1:] + [(1.01, 0.36), (0.64, 0.36)]
print_shape(cloud_rim, '#ebd9b8', 0.52)
storm_sky = bez((0.56, 1.02), (0.70, 0.88), (0.86, 0.86), (1.02, 0.90), 10) + [(1.02, 1.02)]
print_shape(storm_sky, '#bfc6cb', 0.36)

# 2. Iconic Japanese woodblock title cartouche & Hokusai signature (top-left sky, cleanly visible!)
print_shape([(0.068, 0.65), (0.098, 0.65), (0.098, 0.93), (0.068, 0.93)], '#ead7ac', stroke='#1a2740', sw=1.05)
# authentic varied vertical woodblock calligraphy brush strokes (kanji column + Hokusai signature column)
cart_strokes = []
kanji_patterns = [
    [(-0.006, 0.008), (0.006, 0.006), (0.0, 0.010), (0.0, -0.008)],
    [(-0.007, 0.004), (0.007, 0.005), (-0.004, -0.006), (0.005, -0.007)],
    [(0.0, 0.010), (-0.006, -0.004), (0.006, -0.006)],
    [(-0.006, 0.007), (0.006, 0.007), (0.004, -0.007), (-0.005, -0.007)],
]
for ki in range(8):
    cv = 0.895 - ki * 0.030
    pat = kanji_patterns[ki % len(kanji_patterns)]
    pts_k = [uv(0.083 + du, cv + dv) for du, dv in pat]
    cart_strokes.append(d(pts_k, False))
    if ki < 6:
        sv = 0.885 - ki * 0.028
        sp_k = [uv(0.052 + du * 0.7, sv + dv * 0.7) for du, dv in kanji_patterns[(ki + 1) % len(kanji_patterns)][:3]]
        cart_strokes.append(d(sp_k, False))
add(3, f'<path d="{" ".join(cart_strokes)}" fill="none" stroke="#1a2740" stroke-opacity="0.74" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round"/>')

# 3. Distant horizon ocean swell dipping gracefully to frame Mount Fuji
horizon_sea = bez((-0.02, 0.44), (0.24, 0.48), (0.50, 0.44), (0.66, 0.40), 10) + \
              bez((0.66, 0.40), (0.78, 0.37), (0.90, 0.42), (1.02, 0.40), 10)[1:] + [(1.02, 0.0), (-0.02, 0.0)]
print_shape(horizon_sea, '#5280ab')
horizon_deep = bez((-0.02, 0.37), (0.28, 0.39), (0.56, 0.36), (0.74, 0.33), 10) + \
               bez((0.74, 0.33), (0.86, 0.32), (0.94, 0.36), (1.02, 0.34), 8)[1:] + [(1.02, 0.0), (-0.02, 0.0)]
print_shape(horizon_deep, '#244b84')

# 4. Snow-capped Mount Fuji — cleanly framed in the open space between the MacBook Pro and MX Master mouse!
FU, FV0, FV1 = 0.770, 0.37, 0.695
fuji_l = bez((FU - 0.095, FV0), (FU - 0.050, FV0 + 0.07), (FU - 0.022, FV1 - 0.07), (FU - 0.005, FV1), 9)
fuji_r = bez((FU + 0.005, FV1), (FU + 0.022, FV1 - 0.07), (FU + 0.050, FV0 + 0.07), (FU + 0.095, FV0), 9)
print_shape(fuji_l + fuji_r + [(FU - 0.095, FV0)], '#12264e', stroke='#0b1834', sw=0.8)
fuji_mist = [(FU - 0.092, FV0), (FU - 0.056, FV0 + 0.08), (FU + 0.056, FV0 + 0.08), (FU + 0.092, FV0)]
print_shape(fuji_mist, '#244b84', 0.55)
# Hokusai's iconic white snow cap with scalloped vertical snow-gully fingers cascading down the cone
fuji_snow = [
    (FU - 0.005, FV1), (FU + 0.005, FV1),
    (FU + 0.023, FV1 - 0.075), (FU + 0.043, FV1 - 0.148),
    (FU + 0.027, FV1 - 0.115), (FU + 0.021, FV1 - 0.168),
    (FU + 0.010, FV1 - 0.114), (FU + 0.001, FV1 - 0.175),
    (FU - 0.009, FV1 - 0.116), (FU - 0.022, FV1 - 0.165),
    (FU - 0.028, FV1 - 0.114), (FU - 0.044, FV1 - 0.145),
    (FU - 0.023, FV1 - 0.075),
]
print_shape(fuji_snow, '#f7f2e4')


# helper for gracefully proportioned wooden oshiokuri-bune boats with crouching rowers
def draw_boat(p0, p1, p2, p3, width_v=0.026, rowers=4):
    spine = bez(p0, p1, p2, p3, 12)
    up, lo = [], []
    for k, (bu, bv) in enumerate(spine):
        t = k / (len(spine) - 1)
        w = width_v * math.sin(math.pi * t) ** 0.72
        up.append((bu, bv + w * 0.55))
        lo.append((bu, bv - w * 0.65))
    print_shape(up + lo[::-1], '#cfa76a', stroke='#132138', sw=0.85)
    mid = [(bu, bv - width_v * 0.10 * math.sin(math.pi * k / (len(spine) - 1))) for k, (bu, bv) in enumerate(spine)]
    print_shape(mid + lo[::-1], '#9a7442')
    for rk in range(rowers):
        idx = int(3 + rk * (len(spine) - 6) / max(1, rowers - 1))
        ru, rv = spine[idx]
        rp = uv(ru, rv + width_v * 0.36)
        add(3, f'<circle cx="{rp[0]:.1f}" cy="{rp[1]:.1f}" r="1.45" fill="#2b568f" stroke="#f5efe0" stroke-width="0.6"/>')


# 5. THE MASSIVE TOWERING GREAT WAVE (sweeping up from bottom-left, arching high behind the laptop,
#    AND extending its dramatic curling Prussian-blue crest & foam claws out BOTH left of the laptop AND right over Mount Fuji!)
wave_outer = bez((-0.02, 0.02), (0.02, 0.56), (0.14, 0.94), (0.36, 0.95), 14) + \
             bez((0.36, 0.95), (0.58, 0.96), (0.72, 0.91), (0.75, 0.77), 12)[1:] + \
             bez((0.75, 0.77), (0.69, 0.72), (0.61, 0.70), (0.50, 0.62), 10)[1:] + \
             bez((0.50, 0.62), (0.39, 0.50), (0.34, 0.24), (0.40, -0.02), 10)[1:] + [(-0.02, -0.02)]
print_shape(wave_outer, '#142a55')

wave_mid = bez((0.02, -0.02), (0.06, 0.48), (0.17, 0.84), (0.36, 0.88), 12) + \
           bez((0.36, 0.88), (0.54, 0.90), (0.68, 0.87), (0.72, 0.77), 8)[1:] + \
           bez((0.72, 0.77), (0.50, 0.73), (0.28, 0.44), (0.31, -0.02), 12)[1:]
print_shape(wave_mid, '#244d87')

wave_light = bez((0.07, -0.02), (0.10, 0.42), (0.18, 0.73), (0.32, 0.80), 12) + \
             bez((0.32, 0.80), (0.25, 0.58), (0.21, 0.28), (0.25, -0.02), 10)[1:]
print_shape(wave_light, '#4e7fa8')

wave_pale = bez((0.11, -0.02), (0.13, 0.34), (0.18, 0.58), (0.27, 0.69), 10) + \
            bez((0.27, 0.69), (0.21, 0.46), (0.19, 0.22), (0.21, -0.02), 10)[1:]
print_shape(wave_pale, '#8ab2cc')

# iconic Hokusai woodblock water striations (sweeping dark-indigo & pale-blue flow ribs!)
striations_dark, striations_pale = [], []
for si in range(9):
    f = si / 8.0
    p0 = (0.01 + 0.24 * f, 0.0)
    p1 = (0.03 + 0.20 * f, 0.34 + 0.10 * (1 - f))
    p2 = (0.11 + 0.16 * f, 0.68 + 0.14 * (1 - f))
    p3 = (0.22 + 0.17 * f, 0.86 - 0.14 * f)
    pts = [uv(u, v) for u, v in bez(p0, p1, p2, p3, 10)]
    (striations_dark if si % 2 == 0 else striations_pale).append(d(pts, False))
add(3, f'<path d="{" ".join(striations_dark)}" fill="none" stroke="#0c1c3d" stroke-opacity="0.72" stroke-width="1.35" stroke-linecap="round"/>')
add(3, f'<path d="{" ".join(striations_pale)}" fill="none" stroke="#dce8f0" stroke-opacity="0.48" stroke-width="1.05" stroke-linecap="round"/>')

# Boat 1: compact curved wooden boat pitching steeply into the left wave slope (cleanly clear of watch & spray!)
draw_boat((0.04, 0.58), (0.09, 0.53), (0.14, 0.49), (0.19, 0.46), width_v=0.026, rowers=4)

# surging dark left-side lower breaker rolling underneath the watch
left_swell = bez((-0.02, 0.0), (0.05, 0.22), (0.13, 0.39), (0.22, 0.37), 10) + \
             bez((0.22, 0.37), (0.16, 0.24), (0.15, 0.10), (0.19, -0.02), 8)[1:] + [(-0.02, -0.02)]
print_shape(left_swell, '#163161')
left_swell_hi = bez((0.02, 0.0), (0.07, 0.17), (0.12, 0.30), (0.18, 0.30), 8) + \
                bez((0.18, 0.30), (0.13, 0.18), (0.12, 0.08), (0.14, 0.0), 8)[1:]
print_shape(left_swell_hi, '#3c6c9c')

# 6. FIERCE ASPECT-CORRECTED HOKUSAI FOAM CLAWS, BILLOWING CRESTS & SEA-SPRAY DROPLETS (unified woodblock ink outlines!)
crest_left_spine = bez((0.08, 0.64), (0.14, 0.84), (0.24, 0.93), (0.36, 0.94), 12)
crest_right_spine = bez((0.63, 0.92), (0.70, 0.89), (0.74, 0.82), (0.74, 0.75), 8)
# keep lower-left breaking foam cleanly to the left of the watch bezel so the stainless steel bezel pops against deep blue!
left_break_spine = bez((0.02, 0.27), (0.06, 0.37), (0.11, 0.41), (0.16, 0.39), 7)

claw_specs = [
    # upper-left visible arching crest
    (0.10, 0.68, 52,  3.2, 1.35, -0.45),
    (0.12, 0.76, 42,  3.6, 1.45, -0.50),
    (0.15, 0.83, 30,  3.8, 1.50, -0.52),
    (0.19, 0.88, 18,  4.0, 1.55, -0.54),
    (0.23, 0.91, 6,   4.1, 1.55, -0.55),
    (0.27, 0.93, -8,  4.1, 1.50, -0.55),
    (0.31, 0.93, -22, 3.9, 1.50, -0.52),
    # upper-right overarching wave hook erupting out from behind the laptop right OVER Mount Fuji!
    (0.66, 0.91, -18, 4.0, 1.55, -0.52),
    (0.70, 0.88, -36, 4.2, 1.55, -0.56),
    (0.73, 0.82, -56, 4.0, 1.50, -0.56),
    (0.74, 0.76, -78, 3.4, 1.40, -0.52),
    (0.68, 0.83, -44, 3.4, 1.30, -0.50),
]
left_claw_specs = [
    (0.03, 0.30, 42,  2.9, 1.20, -0.45),
    (0.07, 0.38, 24,  3.2, 1.25, -0.48),
    (0.11, 0.41, 6,   3.3, 1.25, -0.50),
    (0.15, 0.40, -14, 3.0, 1.20, -0.48),
]
crest_sh_d = foam_billow([(u, v - 0.022) for u, v in crest_left_spine + crest_right_spine], 1.68)
draw_foam_group(
    foam_billow(crest_left_spine + crest_right_spine, 1.50),
    [d([uv(u, v) for u, v in foam_claw_cm(*sp)]) for sp in claw_specs],
    sh_d=crest_sh_d,
)
draw_foam_group(
    foam_billow(left_break_spine, 1.12),
    [d([uv(u, v) for u, v in foam_claw_cm(*sp)]) for sp in left_claw_specs],
)

# delicate Prussian-blue lacy filigree eddies inside the frothy crests (authentic Hokusai lace detail)
eddy_pts = [(0.15, 0.81), (0.21, 0.88), (0.27, 0.91), (0.65, 0.86), (0.68, 0.79), (0.11, 0.38)]
for eu, ev in eddy_pts:
    ep = uv(eu, ev)
    add(3, f'<circle cx="{ep[0]:.1f}" cy="{ep[1]:.1f}" r="1.7" fill="#183566" opacity="0.58"/>')

# dynamic scattered sea-spray droplets flung across the sky above the left crest & over Mount Fuji!
spray_pts = [
    (0.11, 0.86, 1.8), (0.15, 0.92, 2.0), (0.20, 0.96, 1.7), (0.26, 0.97, 2.1),
    (0.32, 0.97, 1.7), (0.65, 0.94, 1.9), (0.71, 0.91, 2.2), (0.75, 0.86, 1.9),
    (0.77, 0.79, 1.7), (0.74, 0.73, 2.0), (0.78, 0.72, 1.5), (0.69, 0.69, 1.8),
    (0.06, 0.45, 1.6), (0.13, 0.46, 1.5),
    (0.61, 0.35, 1.9), (0.65, 0.39, 1.7), (0.70, 0.37, 2.0), (0.74, 0.32, 1.6),
    (0.86, 0.25, 1.8), (0.91, 0.26, 1.9), (0.95, 0.21, 1.6),
]
for su, sv, sr in spray_pts:
    sp = uv(su, sv)
    add(3, f'<circle cx="{sp[0]:.1f}" cy="{sp[1]:.1f}" r="{sr}" fill="#f9f4e7" stroke="#18305a" stroke-opacity="0.48" stroke-width="0.45"/>')

# 7. FOREGROUND FUJI-ECHO WAVE + FOREGROUND BOAT (cleanly framed in the open water between laptop & mouse!)
# Boat 2: graceful wooden cargo boat riding the blue sea trough right below Mount Fuji, completely clear of the foam & mouse!
draw_boat((0.685, 0.355), (0.725, 0.330), (0.768, 0.332), (0.805, 0.360), width_v=0.022, rowers=4)

# Smoothly curved foreground Fuji-echo wave surging across the bottom edge & curling beside the mouse
fg_wave = bez((0.28, -0.02), (0.42, 0.04), (0.55, 0.14), (0.65, 0.30), 12) + \
          bez((0.65, 0.30), (0.70, 0.20), (0.78, 0.13), (0.88, 0.19), 10)[1:] + \
          bez((0.88, 0.19), (0.94, 0.22), (0.98, 0.14), (1.02, 0.10), 6)[1:] + [(1.02, -0.02)]
print_shape(fg_wave, '#132954')
fg_mid = bez((0.35, -0.02), (0.47, 0.04), (0.57, 0.13), (0.64, 0.24), 10) + \
         bez((0.64, 0.24), (0.70, 0.14), (0.77, 0.08), (0.87, 0.12), 10)[1:] + [(0.98, -0.02)]
print_shape(fg_mid, '#254f88')
fg_light = bez((0.43, -0.02), (0.52, 0.04), (0.59, 0.11), (0.64, 0.19), 8) + \
           bez((0.64, 0.19), (0.69, 0.10), (0.74, 0.04), (0.81, -0.02), 8)[1:]
print_shape(fg_light, '#5685ae')
# curved woodblock ink striations sweeping up into the foreground Fuji-echo peak
fg_str = []
for k in range(5):
    fk = k / 4.0
    pts = [uv(u, v) for u, v in bez((0.37 + 0.09 * fk, 0.0), (0.49 + 0.06 * fk, 0.05 + 0.04 * (1 - fk)), (0.58 + 0.04 * fk, 0.14 + 0.05 * (1 - fk)), (0.64 + 0.03 * fk, 0.25 - 0.05 * fk), 8)]
    fg_str.append(d(pts, False))
add(3, f'<path d="{" ".join(fg_str)}" fill="none" stroke="#0c1c3d" stroke-opacity="0.68" stroke-width="1.3" stroke-linecap="round"/>')

# unified billowing frothy white foam crown & hooked claws on the foreground Fuji-echo peak + bottom-right breaker!
fg_peak_spine = bez((0.60, 0.24), (0.63, 0.295), (0.67, 0.295), (0.695, 0.23), 7)
fg_right_spine = bez((0.83, 0.16), (0.88, 0.20), (0.93, 0.19), (0.97, 0.13), 7)
fg_claws = [
    (0.60, 0.25, 40,  3.1, 1.30, -0.48),
    (0.63, 0.29, 16,  3.5, 1.40, -0.52),
    (0.66, 0.29, -14, 3.5, 1.40, -0.52),
    (0.69, 0.25, -38, 3.1, 1.30, -0.48),
    (0.84, 0.17, 28,  3.1, 1.28, -0.46),
    (0.88, 0.20, 4,   3.4, 1.36, -0.50),
    (0.92, 0.19, -22, 3.1, 1.32, -0.48),
    (0.95, 0.14, -44, 2.3, 1.25, -0.52),
]
draw_foam_group(
    foam_billow(fg_peak_spine + fg_right_spine, 1.32),
    [d([uv(u, v) for u, v in foam_claw_cm(*sp)]) for sp in fg_claws],
)

# subtle warm directional daylight wash across the entire printed mat
add(3, f'<path d="{mat_clip_d}" fill="url(#matlight)"/>')
add(3, '</g>')
out[3][layer3_defs_slot] = '<defs>' + ''.join(layer3_defs) + '</defs>'

# true rounded overlock stitched border following the actual rounded desk pad perimeter
stitch_pts = [proj(p) for p in rrect(MX, MZ, MW - 0.85, MD - 0.85, 1.65, MT + 0.015, n=6)]
add(3, f'<path d="{d(stitch_pts)}" fill="none" stroke="#151924" stroke-opacity="0.58" stroke-width="1.6" stroke-dasharray="4.5 3.5"/>')
add(3, f'<path d="{d(stitch_pts)}" fill="none" stroke="#f5efe0" stroke-opacity="0.22" stroke-width="0.8" stroke-dasharray="4.5 3.5" stroke-dashoffset="2.2"/>')

# ---------------------------------------------------------------- the laptop (space black MacBook Pro 14")
LX, LZ0, LW, LD = -14.5, 13.0, 31.26, 22.12
base_y = MT
LZ1 = LZ0 + LD
FEET_H = 0.14                                  # low-profile rubber feet lift the underbelly slightly off the mat
LT_UNDER = 0.40                                # where the curved underbelly meets the vertical aluminum wall
LT = 1.10                                      # realistic 14" MBP base thickness (lid adds ~0.44 cm when closed)
CR = 1.35                                      # 14" MBP corner radius
OPEN = math.radians(111)                       # lid opened past upright
LH, LTK = 21.3, 0.44
hinge = (0, base_y + LT + 0.15, LZ1 - 0.18)


def _lid(p):
    # the lid lies on the base when closed (pointing towards you); opening swings it up and back about the hinge
    return rot_x(p, OPEN, hinge)


def lid_outline(t, inset=0.0, r=1.15, n=6):
    pts = []
    w, h = LW / 2 - inset, LH - inset
    r = min(r, w - 0.05, (h - inset) / 2 - 0.05)
    for (ox, oy, a0) in ((w - r, h - r, 0), (-w + r, h - r, 90), (-w + r, inset + r, 180), (w - r, inset + r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            pts.append(_lid((LX + ox + r * math.cos(a), base_y + LT + 0.15 + t, LZ1 - 0.18 - (oy + r * math.sin(a)))))
    return pts


def lid_screen_outline(bez_side=0.56, bez_top=0.54, bez_bot=1.28, r_top=0.45, r_bot=0.08, n=5):
    """Display active area with authentic rounded top corners and crisp bottom corners."""
    x0, x1 = LX - LW / 2 + bez_side, LX + LW / 2 - bez_side
    y_top, y_bot = LH - bez_top, bez_bot
    pts = []
    corners = (
        (x1 - r_top, y_top - r_top, r_top, 0),
        (x0 + r_top, y_top - r_top, r_top, 90),
        (x0 + r_bot, y_bot + r_bot, r_bot, 180),
        (x1 - r_bot, y_bot + r_bot, r_bot, 270),
    )
    for ox, oy, r, a0 in corners:
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            pts.append(_lid((ox + r * math.cos(a), base_y + LT + 0.145, LZ1 - 0.18 - (oy + r * math.sin(a)))))
    return pts


def lid_menubar_outline(s_bot=0.048, bez_side=0.56, bez_top=0.54, bez_bot=1.28, r_top=0.45, n=5):
    """macOS menu bar flush with the rounded top display corners (zero corner slivers)."""
    x0, x1 = LX - LW / 2 + bez_side, LX + LW / 2 - bez_side
    y_top = LH - bez_top
    y_mb = y_top - s_bot * (LH - bez_top - bez_bot)
    pts = []
    for ox, oy, a0 in ((x1 - r_top, y_top - r_top, 0), (x0 + r_top, y_top - r_top, 90)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            pts.append(_lid((ox + r_top * math.cos(a), base_y + LT + 0.144, LZ1 - 0.18 - (oy + r_top * math.sin(a)))))
    pts.append(_lid((x0, base_y + LT + 0.144, LZ1 - 0.18 - y_mb)))
    pts.append(_lid((x1, base_y + LT + 0.144, LZ1 - 0.18 - y_mb)))
    return pts


# shadows: the whole laptop's soft cast shadow thrown right, plus tight contact shadow beneath the underbelly
lap_pts = [(LX + sx * LW / 2, y, z) for sx in (-1, 1) for y in (base_y, base_y + LT) for z in (LZ0, LZ1)] + lid_outline(LTK)
soft_shadow(3, [shadow(p, MT) for p in lap_pts] + [(LX + sx * LW / 2, MT, z) for sx in (-1, 1) for z in (LZ0, LZ1)], 0.15)
add(3, f'<path d="{d([proj(p) for p in rrect(LX + 0.30, (LZ0 + LZ1) / 2, LW + 0.15, LD + 0.15, CR, MT)])}" fill="#000" opacity="0.2" filter="url(#tight)"/>')

# -- display lid: slim space-black aluminum shell, outer chamfer, rubber gasket, edge-to-edge glass bezel, Liquid Retina XDR screen
back = lid_outline(LTK, r=1.15)
face = lid_outline(0.0, r=1.15)
gasket = lid_outline(-0.005, inset=0.11, r=1.06)
bezel = lid_outline(-0.008, inset=0.19, r=0.98)
add(4, f'<path d="{d(hull([proj(p) for p in back + face]))}" fill="url(#mbp-lid-edge)"/>')
add(4, f'<path d="{d([proj(p) for p in face])}" fill="#23252c"/>')
add(4, f'<path d="{d([proj(p) for p in gasket])}" fill="#090a0d"/>')
add(4, f'<path d="{d([proj(p) for p in bezel])}" fill="#101115"/>')
# crisp anodized catchlight along the window-lit left and top outer lid bevel
lid_rim_pts = [proj(p) for p in face[6:20]]
add(4, f'<path d="{d(lid_rim_pts, False)}" fill="none" stroke="url(#mbp-lid-rim)" stroke-width="1.35" stroke-linecap="round"/>')

# screen geometry & helper
BEZ_SIDE, BEZ_TOP, BEZ_BOT = 0.56, 0.54, 1.28
screen_from = len(out[4])  # everything inside the display is copied into the night's glow layer
scr = lid_screen_outline(BEZ_SIDE, BEZ_TOP, BEZ_BOT, r_top=0.45, r_bot=0.08)
add(4, f'<path class="laptop-screen" d="{d([proj(p) for p in scr])}" fill="#f1ead8"/>')


def on_screen(x, s):
    """A point on the screen: x 0..1 across, s 0..1 down from its top."""
    sx = LX - LW / 2 + BEZ_SIDE + x * (LW - 2 * BEZ_SIDE)
    sy = (LH - BEZ_TOP) - s * (LH - BEZ_TOP - BEZ_BOT)
    return proj(_lid((sx, base_y + LT + 0.143, LZ1 - 0.18 - sy)))


def scr_rect(x0, s0, x1, s1, fill, op=None):
    o = f' opacity="{op}"' if op else ''
    add(4, f'<path d="{d([on_screen(x0, s0), on_screen(x1, s0), on_screen(x1, s1), on_screen(x0, s1)])}" fill="{fill}"{o}/>')


def scr_rrect(x0, s0, x1, s1, rx, rs, fill, op=None, stroke=None, sw=0.8):
    pts = []
    for ox, os_, a0 in ((x1 - rx, s0 + rs, -90), (x1 - rx, s1 - rs, 0), (x0 + rx, s1 - rs, 90), (x0 + rx, s0 + rs, 180)):
        for i in range(4):
            a = math.radians(a0 + 90 * i / 3)
            pts.append(on_screen(ox + rx * math.cos(a), os_ + rs * math.sin(a)))
    o = f' opacity="{op}"' if op else ''
    st = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ''
    add(4, f'<path d="{d(pts)}" fill="{fill}"{o}{st}/>')


# macOS menu bar flush with the rounded top corners and the camera notch bottom (s: 0..0.048)
MB_H = 0.048
mb_poly = lid_menubar_outline(MB_H, BEZ_SIDE, BEZ_TOP, BEZ_BOT, r_top=0.45)
add(4, f'<path d="{d([proj(p) for p in mb_poly])}" fill="#e5dcc5"/>')
# left menu bar items (subtle icon + menu labels)
scr_rrect(0.028, 0.015, 0.042, 0.033, 0.004, 0.006, '#1d2333', 0.72)
for mx0, mx1, mop in ((0.056, 0.095, 0.62), (0.110, 0.145, 0.40), (0.160, 0.192, 0.40), (0.207, 0.242, 0.40)):
    scr_rect(mx0, 0.019, mx1, 0.030, '#1d2333', mop)
# right menu bar status icons + clock
scr_rrect(0.842, 0.018, 0.870, 0.031, 0.003, 0.004, '#1d2333', 0.42)
scr_rect(0.884, 0.019, 0.902, 0.030, '#1d2333', 0.42)
scr_rect(0.916, 0.019, 0.968, 0.030, '#1d2333', 0.56)

# browser window bar (s: 0.048..0.108) with macOS traffic lights and centered URL pill
scr_rect(0.0, MB_H, 1.0, 0.108, '#ece4d0')
scr_rect(0.0, 0.106, 1.0, 0.109, '#213a6b', 0.14)
for tx, tcol in ((0.032, '#d8665c'), (0.052, '#dfb04b'), (0.072, '#5cb565')):
    tc = on_screen(tx, 0.078)
    add(4, f'<circle cx="{tc[0]:.1f}" cy="{tc[1]:.1f}" r="2.1" fill="{tcol}" opacity="0.88"/>')
# URL pill
scr_rrect(0.30, 0.061, 0.70, 0.095, 0.010, 0.015, '#f7f2e6', stroke='#213a6b', sw=0.4)
scr_rect(0.455, 0.074, 0.545, 0.082, '#56627a', 0.55)
# subtle browser right icons
scr_rect(0.910, 0.072, 0.928, 0.084, '#56627a', 0.35)
scr_rect(0.942, 0.072, 0.960, 0.084, '#56627a', 0.35)

# ReadingLayout page header inside the browser (matches src/components/ReadingLayout.vue)
scr_rrect(0.11, 0.134, 0.225, 0.172, 0.012, 0.018, '#e8e0ca', stroke='#213a6b', sw=0.5)
scr_rect(0.132, 0.149, 0.205, 0.157, '#213a6b', 0.75)
scr_rect(0.245, 0.149, 0.305, 0.157, '#56627a', 0.55)
av = on_screen(0.790, 0.153)
add(4, f'<circle cx="{av[0]:.1f}" cy="{av[1]:.1f}" r="3.2" fill="#213a6b" opacity="0.85"/>')
scr_rect(0.810, 0.148, 0.885, 0.158, '#213a6b', 0.82)
scr_rect(0.11, 0.188, 0.89, 0.191, '#213a6b', 0.16)

# main reading column (left) + facts & cover sidebar (right)
scr_rect(0.14, 0.228, 0.26, 0.240, '#213a6b', 0.78)        # meta category label
scr_rect(0.14, 0.260, 0.60, 0.292, '#1d2333')              # title line 1
scr_rect(0.14, 0.302, 0.44, 0.332, '#1d2333')              # title line 2
scr_rect(0.14, 0.356, 0.58, 0.370, '#3a4660', 0.72)        # lede line 1
scr_rect(0.14, 0.380, 0.52, 0.394, '#3a4660', 0.65)        # lede line 2
# body paragraphs with realistic line rhythm (batched into one compound path)
para_lines = [
    (0.429, 0.48), (0.456, 0.46), (0.483, 0.50), (0.510, 0.45), (0.537, 0.38),
    (0.586, 0.49), (0.613, 0.47), (0.640, 0.49), (0.667, 0.44), (0.694, 0.33),
    (0.743, 0.47), (0.770, 0.49), (0.797, 0.45), (0.824, 0.40),
]
para_d = ' '.join(d([on_screen(0.14, s0), on_screen(0.14 + lw_, s0), on_screen(0.14 + lw_, s0 + 0.012), on_screen(0.14, s0 + 0.012)]) for s0, lw_ in para_lines)
add(4, f'<path d="{para_d}" fill="#3a4660" opacity="0.50"/>')

# right sidebar: book cover card + gold spine accent + facts rows
scr_rect(0.706, 0.267, 0.862, 0.552, '#1d2333', 0.10)      # subtle card shadow
scr_rect(0.70, 0.260, 0.855, 0.544, '#7b3b2a')             # book cover
scr_rect(0.70, 0.260, 0.718, 0.544, '#5a281c')             # spine fold
scr_rect(0.70, 0.329, 0.855, 0.346, '#c9a85a', 0.90)       # gold band
scr_rect(0.735, 0.382, 0.828, 0.397, '#f1ead8', 0.85)      # cover title line 1
scr_rect(0.748, 0.408, 0.815, 0.419, '#f1ead8', 0.65)      # cover title line 2
fact_lbl, fact_val, fact_div = [], [], []
for fi, fs0 in enumerate((0.582, 0.624, 0.666, 0.708)):
    fact_lbl.append(d([on_screen(0.70, fs0), on_screen(0.76, fs0), on_screen(0.76, fs0 + 0.010), on_screen(0.70, fs0 + 0.010)]))
    vx1 = 0.835 - (fi % 2) * 0.025
    fact_val.append(d([on_screen(0.70, fs0 + 0.018), on_screen(vx1, fs0 + 0.018), on_screen(vx1, fs0 + 0.030), on_screen(0.70, fs0 + 0.030)]))
    if fi < 3:
        fact_div.append(d([on_screen(0.70, fs0 + 0.037), on_screen(0.855, fs0 + 0.037), on_screen(0.855, fs0 + 0.039), on_screen(0.70, fs0 + 0.039)]))
add(4, f'<path d="{" ".join(fact_lbl)}" fill="#56627a" opacity="0.55"/>')
add(4, f'<path d="{" ".join(fact_val)}" fill="#1d2333" opacity="0.72"/>')
add(4, f'<path d="{" ".join(fact_div)}" fill="#213a6b" opacity="0.14"/>')

# camera notch flush with the bottom of the macOS menu bar + tiny FaceTime HD camera lens
notch_pts = [on_screen(0.432, -0.004), on_screen(0.568, -0.004)]
for ox, os_, a0 in ((0.556, MB_H - 0.013, 0), (0.444, MB_H - 0.013, 90)):
    for i in range(5):
        a = math.radians(a0 + 90 * i / 4)
        notch_pts.append(on_screen(ox + 0.012 * math.cos(a), os_ + 0.013 * math.sin(a)))
add(4, f'<path d="{d(notch_pts)}" fill="#101115"/>')
cam_c = on_screen(0.500, MB_H * 0.46)
add(4, f'<circle cx="{cam_c[0]:.1f}" cy="{cam_c[1]:.1f}" r="1.8" fill="#1e2536"/>')
add(4, f'<circle cx="{cam_c[0] - 0.5:.1f}" cy="{cam_c[1] - 0.5:.1f}" r="0.55" fill="#6b82ab" opacity="0.72"/>')

# subtle anti-reflective edge-to-edge laminated glass sheen across the screen
add(4, f'<path d="{d([proj(p) for p in scr])}" fill="url(#screen-glare)"/>')
# fine inner bezel lip shadow on top/left of screen
inner_lip = [on_screen(0.0, 1.0), on_screen(0.0, 0.0), on_screen(1.0, 0.0)]
add(4, f'<path d="{d(inner_lip, False)}" fill="none" stroke="#000" stroke-opacity="0.14" stroke-width="1.1"/>')
screen_parts = out[4][screen_from:]
# soft skylight reflection continuing smoothly over the black edge-to-edge display glass bezel
add(4, f'<path d="{d([proj(p) for p in bezel])}" fill="url(#bezel-glare)"/>')

# -- base chassis: low-profile rubber feet, sculpted curved underbelly, machined aluminum wall, front thumb scoop, top deck
for fx in (LX - LW / 2 + 2.9, LX + LW / 2 - 2.9):
    foot_b = [(fx + 0.85 * math.cos(a), base_y, LZ0 + 2.1 + 0.85 * math.sin(a)) for a in [k * math.pi / 10 for k in range(20)]]
    foot_t = [(fx + 0.85 * math.cos(a), base_y + FEET_H + 0.08, LZ0 + 2.1 + 0.85 * math.sin(a)) for a in [k * math.pi / 10 for k in range(20)]]
    add(4, f'<path d="{d(hull([proj(p) for p in foot_b + foot_t]))}" fill="#07080a"/>')

belly_bot = rrect(LX, (LZ0 + LZ1) / 2, LW - 1.15, LD - 1.15, CR - 0.35, base_y + FEET_H)
belly_mid = rrect(LX, (LZ0 + LZ1) / 2, LW - 0.40, LD - 0.40, CR - 0.12, base_y + 0.25)
wall_bot = rrect(LX, (LZ0 + LZ1) / 2, LW, LD, CR, base_y + LT_UNDER)
bt = rrect(LX, (LZ0 + LZ1) / 2, LW, LD, CR, base_y + LT)

# smooth CNC-milled curved underbelly + vertical anodized Space Black aluminum side wall
add(4, f'<path d="{d(hull([proj(p) for p in belly_bot + belly_mid + wall_bot]))}" fill="url(#mbp-belly)"/>')
add(4, f'<path d="{d(hull([proj(p) for p in wall_bot + bt]))}" fill="url(#mbp-side)"/>')
# subtle soft lower transition reflection where vertical wall turns under (only along straight front, no harsh corner step)
crease_pts = [proj((LX + x, base_y + LT_UNDER, LZ0)) for x in (-LW / 2 + CR + 0.3, LW / 2 - CR - 0.3)]
add(4, f'<path d="M{crease_pts[0][0]:.1f} {crease_pts[0][1]:.1f} L{crease_pts[1][0]:.1f} {crease_pts[1][1]:.1f}" stroke="#0a0b0e" stroke-opacity="0.38" stroke-width="0.9"/>')

# top unibody aluminum deck + warm screen bounce glow
add(4, f'<path d="{d([proj(p) for p in bt])}" fill="url(#mbp-deck)"/>')
add(4, f'<path d="{d([proj(p) for p in bt])}" fill="url(#screenglow)"/>')

# centered front thumb opening scoop (CNC-milled into the front lip of the Space Black unibody)
SC_W, SC_D = 4.3, 0.27
scoop_deck, scoop_bot = [], []
for i in range(19):
    t = -1.0 + 2.0 * i / 18
    sx = LX + SC_W * t
    u = max(0.0, (abs(t) - 0.65) / 0.35)
    k_ease = 0.5 * (1.0 + math.cos(math.pi * u))
    dip = SC_D * k_ease
    inward = 0.14 * k_ease                      # subtle indentation into the top palm-rest edge
    scoop_deck.append(proj((sx, base_y + LT, LZ0 + inward)))
    scoop_bot.append(proj((sx, base_y + LT - dip, LZ0 - 0.01)))
add(4, f'<path d="{d(scoop_deck + scoop_bot[::-1])}" fill="url(#mbp-scoop)"/>')
add(4, f'<path d="{d(scoop_bot, False)}" fill="none" stroke="#525662" stroke-opacity="0.85" stroke-width="1.15" stroke-linecap="round"/>')
add(4, f'<path d="{d(scoop_deck, False)}" fill="none" stroke="#111216" stroke-opacity="0.85" stroke-width="0.85"/>')

# crisp chamfered perimeter highlight along the front & left edges, meeting the thumb scoop cleanly
front_pts = sorted([p for p in bt if p[2] <= LZ0 + CR + 0.15], key=lambda p: p[0])
left_front = [proj(p) for p in front_pts if p[0] <= LX - SC_W] + [proj((LX - SC_W, base_y + LT, LZ0))]
right_front = [proj((LX + SC_W, base_y + LT, LZ0))] + [proj(p) for p in front_pts if p[0] >= LX + SC_W]
add(4, f'<path d="{d(left_front, False)}" fill="none" stroke="url(#mbp-rim-l)" stroke-width="1.45" stroke-linecap="round"/>')
add(4, f'<path d="{d(right_front, False)}" fill="none" stroke="url(#mbp-rim-r)" stroke-width="1.3" stroke-linecap="round"/>')
# window-lit left deck chamfer
left_edge = [proj((LX - LW / 2, base_y + LT, z)) for z in (LZ0 + CR, LZ1 - CR)]
add(4, f'<path d="{d(left_edge, False)}" fill="none" stroke="#5e626f" stroke-opacity="0.52" stroke-width="1.25"/>')

# -- rear hinge cutout channel & matte-black clutch barrel
vent_ch = rrect(LX, LZ1 - 0.55, LW - 2.4, 0.95, 0.22, base_y + LT + 0.005, n=3)
add(4, f'<path d="{d([proj(p) for p in vent_ch])}" fill="#090a0d"/>')
for vx0, vx1 in ((LX - 13.6, LX - 11.1), (LX + 11.1, LX + 13.6)):
    vslot = [(vx0, base_y + LT + 0.01, LZ1 - 0.78), (vx1, base_y + LT + 0.01, LZ1 - 0.78),
             (vx1, base_y + LT + 0.01, LZ1 - 0.28), (vx0, base_y + LT + 0.01, LZ1 - 0.28)]
    add(4, f'<path d="{d([proj(p) for p in vslot])}" fill="#050608"/>')
clutch_b = [(LX - 10.6, base_y + LT + 0.02, LZ1 - 0.82), (LX + 10.6, base_y + LT + 0.02, LZ1 - 0.82),
            (LX + 10.6, base_y + LT + 0.02, LZ1 - 0.05), (LX - 10.6, base_y + LT + 0.02, LZ1 - 0.05)]
clutch_t = [(LX - 10.5, base_y + LT + 0.29, LZ1 - 0.62), (LX + 10.5, base_y + LT + 0.29, LZ1 - 0.62),
            (LX + 10.5, base_y + LT + 0.29, LZ1 - 0.12), (LX - 10.5, base_y + LT + 0.29, LZ1 - 0.12)]
add(4, f'<path d="{d(hull([proj(p) for p in clutch_b + clutch_t]))}" fill="url(#mbp-hinge)"/>')
add(4, f'<path d="{d([proj((LX - 10.4, base_y + LT + 0.25, LZ1 - 0.62)), proj((LX + 10.4, base_y + LT + 0.25, LZ1 - 0.62))], False)}" fill="none" stroke="#3c3f4a" stroke-opacity="0.5" stroke-width="0.9"/>')

# -- flanking acoustic speaker grilles (batched into one clean compound path for minimal SVG overhead)
KW_Z0, KW_Z1 = LZ0 + 9.50, LZ0 + 20.60         # 11.1 cm keyboard well depth
KW_HALF = 13.45                                # 26.9 cm keyboard well width
grille_bg = []
grille_dots = []
for sx0, sx1 in ((LX - 14.92, LX - 13.84), (LX + 13.84, LX + 14.92)):
    g_box = [(sx0, base_y + LT + 0.008, KW_Z0 + 0.12), (sx1, base_y + LT + 0.008, KW_Z0 + 0.12),
             (sx1, base_y + LT + 0.008, KW_Z1 - 0.12), (sx0, base_y + LT + 0.008, KW_Z1 - 0.12)]
    grille_bg.append(d([proj(p) for p in g_box]))
    for gi in range(21):
        gz = KW_Z0 + 0.34 + gi * (KW_Z1 - KW_Z0 - 0.68) / 20
        p0, p1 = proj((sx0 + 0.08, base_y + LT + 0.01, gz)), proj((sx1 - 0.08, base_y + LT + 0.01, gz))
        grille_dots.append(f'M{p0[0]:.1f} {p0[1]:.1f} L{p1[0]:.1f} {p1[1]:.1f}')
add(4, f'<path d="{" ".join(grille_bg)}" fill="#181a20" opacity="0.45"/>')
add(4, f'<path d="{" ".join(grille_dots)}" stroke="#090a0d" stroke-opacity="0.72" stroke-width="1.1" stroke-dasharray="1.2 1.6"/>')

# -- recessed anodized black keyboard well + authentic 6-row 14.5u MBP 14" key layout
well = rrect(LX, (KW_Z0 + KW_Z1) / 2, 2 * KW_HALF, KW_Z1 - KW_Z0, 0.35, base_y + LT + 0.006, n=4)
add(4, f'<path d="{d([proj(p) for p in well])}" fill="#0a0b0e"/>')
well_bot = sorted([p for p in well if p[2] <= KW_Z0 + 0.36], key=lambda p: p[0])
add(4, f'<path d="{d([proj(p) for p in well_bot], False)}" fill="none" stroke="#424550" stroke-opacity="0.52" stroke-width="1.05"/>')

# 14.5u Magic Keyboard layout (full-height function row, Touch ID, 5u spacebar, inverted-T arrows)
K_PAD_X, K_PAD_Z = 0.28, 0.24
K_W = 2 * (KW_HALF - K_PAD_X)
K_D = (KW_Z1 - KW_Z0) - 2 * K_PAD_Z
U_W = K_W / 14.5
ROW_H = K_D / 6.0
GAP_X, GAP_Z = 0.21, 0.21

kb_rows = [
    [1.5] + [1.0] * 12 + [1.0],                             # row 0: Esc, F1-F12, Touch ID
    [1.0] * 13 + [1.5],                                     # row 1: numbers + Delete
    [1.5] + [1.0] * 12 + [1.0],                             # row 2: Tab + QWERTY + backslash
    [1.75] + [1.0] * 11 + [1.75],                           # row 3: Caps + ASDF + Return
    [2.25] + [1.0] * 10 + [2.25],                           # row 4: Shift + ZXCV + Shift
    [1.0, 1.0, 1.0, 1.25, 5.0, 1.25, 1.0],                  # row 5: fn..opt (11.5u) + inverted-T arrows (3u)
]

# batch keycaps by smooth shading bands, and batch key highlights & legends into compound paths (keeps SVG super light!)
key_buckets = {}
key_lips = []
key_legends_day = []
key_legends_night = []
key_back_glow = []


def add_key(x0, x1, z0, z1, align='center', legend=True, touch_id=False, spacebar=False):
    frac_x = (0.5 * (x0 + x1) - (LX - KW_HALF)) / (2 * KW_HALF)
    frac_z = (0.5 * (z0 + z1) - KW_Z0) / (KW_Z1 - KW_Z0)
    # 5 clean tonal bands across the keyboard catching window light + screen reflection
    band = int(round(4 * (0.65 * (1.0 - frac_x) + 0.35 * frac_z)))
    v = 22 + band * 3
    top_col = f'#{v:02x}{v + 1:02x}{v + 4:02x}'
    y_top = base_y + LT + 0.055
    # gently beveled keycap polygon (chamfered corners for scissor-switch realism)
    ch = min(0.11, 0.16 * (z1 - z0))
    pts3 = [
        (x0 + ch, y_top, z0), (x1 - ch, y_top, z0),
        (x1, y_top, z0 + ch), (x1, y_top, z1 - ch),
        (x1 - ch, y_top, z1), (x0 + ch, y_top, z1),
        (x0, y_top, z1 - ch), (x0, y_top, z0 + ch),
    ]
    q = [proj(p) for p in pts3]
    key_buckets.setdefault(top_col, []).append(d(q))
    # crisp subtle front-top keycap lip highlight
    key_lips.append(f'M{q[0][0]:.1f} {q[0][1]:.1f} L{q[1][0]:.1f} {q[1][1]:.1f}')
    # subtle warm under-keycap backlight glow around key perimeter for night mode
    key_back_glow.append(f'M{q[0][0]:.1f} {q[0][1]:.1f} L{q[1][0]:.1f} {q[1][1]:.1f}')
    if touch_id:
        cx, cz = 0.5 * (x0 + x1), 0.5 * (z0 + z1)
        ring = [proj((cx + 0.48 * math.cos(a), y_top + 0.005, cz + 0.44 * math.sin(a))) for a in [k * math.pi / 8 for k in range(16)]]
        add(4, f'<path d="{d(ring)}" fill="#101115" stroke="#454954" stroke-width="0.75"/>')
    elif legend and not spacebar:
        # authentic Apple legend positioning: tiny centered mark on alphas, outer-aligned on modifiers
        cz = 0.5 * (z0 + z1)
        if align == 'left':
            cx, lw_k = x0 + 0.48, 0.24
            cz = z0 + 0.32 * (z1 - z0)
        elif align == 'right':
            cx, lw_k = x1 - 0.48, 0.24
            cz = z0 + 0.32 * (z1 - z0)
        elif align == 'arrow':
            cx, lw_k = 0.5 * (x0 + x1), 0.13
        else:
            # subtle short glyph mark (not a long horizontal dash!)
            cx, lw_k = 0.5 * (x0 + x1), 0.14
        p0, p1 = proj((cx - lw_k, y_top + 0.004, cz)), proj((cx + lw_k, y_top + 0.004, cz))
        seg = f'M{p0[0]:.1f} {p0[1]:.1f} L{p1[0]:.1f} {p1[1]:.1f}'
        key_legends_day.append(seg)
        key_legends_night.append(seg)


for r, row_units in enumerate(kb_rows):
    rz1 = (KW_Z1 - K_PAD_Z) - r * ROW_H - GAP_Z * 0.5
    rz0 = rz1 - ROW_H + GAP_Z
    cur_u = 0.0
    for c, u in enumerate(row_units):
        kx0 = (LX - KW_HALF + K_PAD_X) + cur_u * U_W + GAP_X * 0.5
        kx1 = kx0 + u * U_W - GAP_X
        is_tid = (r == 0 and c == len(row_units) - 1)
        is_sp = (r == 5 and c == 4)
        if c == 0 and u > 1.0:
            al = 'left'
        elif c == len(row_units) - 1 and u > 1.0:
            al = 'right'
        elif r == 5 and c < 4:
            al = 'left' if c == 0 else 'center'
        else:
            al = 'center'
        add_key(kx0, kx1, rz0, rz1, align=al, legend=True, touch_id=is_tid, spacebar=is_sp)
        cur_u += u
    if r == 5:
        mid_z = 0.5 * (rz0 + rz1)
        for au, az0, az1 in (
            (11.5, rz0, mid_z - 0.07),          # Left arrow
            (12.5, mid_z + 0.07, rz1),          # Up arrow
            (12.5, rz0, mid_z - 0.07),          # Down arrow
            (13.5, rz0, mid_z - 0.07),          # Right arrow
        ):
            kx0 = (LX - KW_HALF + K_PAD_X) + au * U_W + GAP_X * 0.5
            kx1 = kx0 + U_W - GAP_X
            add_key(kx0, kx1, az0, az1, align='arrow', legend=True)

# emit batched keycaps (before Touch ID ring which was already appended? Move Touch ID after buckets!)
# pop Touch ID ring from out[4] so it renders cleanly above the keycap fill
touch_id_el = out[4].pop()
for col, paths in key_buckets.items():
    add(4, f'<path d="{" ".join(paths)}" fill="{col}"/>')
add(4, f'<path d="{" ".join(key_lips)}" fill="none" stroke="#3a3d48" stroke-opacity="0.46" stroke-width="0.7"/>')
add(4, f'<path d="{" ".join(key_legends_day)}" fill="none" stroke="#c8cedc" stroke-opacity="0.13" stroke-width="1.0" stroke-linecap="round"/>')
add(4, touch_id_el)

backlight_parts = [
    f'<path d="{" ".join(key_back_glow)}" fill="none" stroke="#ffdfb2" stroke-opacity="0.11" stroke-width="1.15"/>',
    f'<path d="{" ".join(key_legends_night)}" fill="none" stroke="#fff1dc" stroke-opacity="0.34" stroke-width="1.05" stroke-linecap="round"/>',
]

# -- Force Touch glass trackpad (authentic 13.0 x 8.0 cm, rounded corners, razor-fine recessed glass seam)
TP_W, TP_D = 13.0, 8.0
TP_CZ = LZ0 + 0.72 + TP_D / 2
tp_pts = rrect(LX, TP_CZ, TP_W, TP_D, 0.45, base_y + LT + 0.008, n=4)
add(4, f'<path d="{d([proj(p) for p in tp_pts])}" fill="url(#mbp-trackpad)" stroke="#111216" stroke-width="0.8"/>')
tp_bot = sorted([p for p in tp_pts if p[2] <= TP_CZ - TP_D / 2 + 0.46], key=lambda p: p[0])
add(4, f'<path d="{d([proj(p) for p in tp_bot], False)}" fill="none" stroke="#474b57" stroke-opacity="0.52" stroke-width="0.9"/>')

# ---------------------------------------------------------------- the Logitech MX Master 3S (Graphite: sculpted arch, ribbed thumb wing, steel horizontal thumb wheel, MagSpeed top wheel)
MSX, MSZ, MYAW = 12.5, 18.8, math.radians(-26)
ML = 6.25                                      # 12.5 cm authentic MX Master 3S length


def m_world(x, y, z):
    return rot_y((MSX + x, MT + y, MSZ + z), MYAW, (MSX, 0, MSZ))


def m_bounds_x(z):
    """Asymmetric right-handed MX Master 3S body width (narrower sculpted front, smooth rounded rear)."""
    zn = max(-1.0, min(1.0, z / ML))
    env = math.sqrt(max(0.0, 1.0 - zn * zn)) ** 0.62
    w_l = 3.15 * env * (1.0 - 0.12 * zn)       # left body wall before thumb wing
    w_r = 3.55 * env * (1.0 - 0.18 * zn)       # right pinky contour
    return -w_l + 0.35, w_r + 0.35


def m_h(x, z):
    """Sculpted ergonomic right-handed MX Master 3S height (tall tilted hump, slight pronation lean)."""
    xl, xr = m_bounds_x(z)
    if xr <= xl:
        return 0.0
    u = max(-1.0, min(1.0, 2.0 * (x - 0.5 * (xl + xr)) / (xr - xl)))
    arch = 0.85 + 4.05 * math.exp(-((z + 1.15) / 4.45) ** 2)
    nose_taper = 1.0 - 0.35 * max(0.0, (z - 1.2) / (ML - 1.2)) ** 1.3
    lean = 1.0 - 0.16 * u
    cross = (1.0 - u * u) ** 0.52
    return max(0.0, arch * nose_taper * lean * cross)


def m_surface(nz=46, nx=22):
    grid = []
    for i in range(nz + 1):
        z = -ML + 2.0 * ML * i / nz
        xl, xr = m_bounds_x(z)
        grid.append([(xl + (xr - xl) * j / nx, m_h(xl + (xr - xl) * j / nx, z), z) for j in range(nx + 1)])
    return grid


# sweeping left rubberized thumb rest shelf blending smoothly back into the body at both ends
def thumb_x_outer(z):
    xl, _ = m_bounds_x(z)
    zn = (z + 0.45) / 4.15
    if abs(zn) >= 1.0:
        return xl
    flare = 1.98 * (math.cos(0.5 * math.pi * zn) ** 1.15) * (1.0 - 0.12 * zn)
    return xl - flare


def thumb_grid(nz=22, nx=8):
    grid = []
    for i in range(nz + 1):
        z = -4.55 + 8.15 * i / nz
        xo = thumb_x_outer(z)
        xi = -1.85
        zn = max(-1.0, min(1.0, (z + 0.45) / 4.15))
        env = math.cos(0.5 * math.pi * zn)
        row = []
        for j in range(nx + 1):
            f = j / nx
            x = xo + (xi - xo) * f
            y = 0.14 + 1.35 * (f ** 1.55) * env
            row.append((x, y, z))
        grid.append(row)
    return grid


body = m_surface()
shelf = thumb_grid()
pts_all = [m_world(*p) for row in body for p in row] + [m_world(*p) for row in shelf for p in row]
soft_shadow(3, [shadow(p, MT) for p in pts_all] + [p for p in pts_all if p[1] < MT + 0.08], 0.17)
add(3, f'<path d="{d(hull([proj(p) for p in pts_all if p[1] < MT + 0.45]))}" fill="#000" opacity="0.2" filter="url(#tight)"/>')


def smooth(pts):
    n = len(pts)
    s = f'M{pts[0][0]:.1f} {pts[0][1]:.1f}'
    for i in range(n):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        s += f' C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}'
    return s + ' Z'


def outline(grid, keep=lambda p: True):
    return hull([proj(m_world(*p)) for row in grid for p in row if keep(p)])


# 1. sweeping matte-black rubberized thumb rest wing + signature MX Master 3S ribbed geometric texture
add(5, f'<path d="{smooth(outline(shelf))}" fill="url(#mx-thumb)"/>')
thumb_lip = [proj(m_world(thumb_x_outer(z), 0.16, z)) for z in [-4.0 + k * 0.50 for k in range(15)]]
add(5, f'<path d="{d(thumb_lip, False)}" fill="none" stroke="#454852" stroke-opacity="0.46" stroke-width="0.95" stroke-linecap="round"/>')
# signature parallel angled geometric grip ribs across the MX Master 3S thumb pad
rib_dark, rib_hi = [], []
for ri in range(9):
    z0 = -3.45 + ri * 0.62
    pts_r = []
    for k in range(6):
        f = 0.08 + 0.72 * (k / 5.0)
        zr = z0 + 0.52 * f
        if zr > 3.15 or zr < -4.15:
            continue
        xo = thumb_x_outer(zr)
        xr = xo + (-2.15 - xo) * f
        zn = max(-1.0, min(1.0, (zr + 0.45) / 4.15))
        yr = 0.16 + 1.15 * (f ** 1.55) * math.cos(0.5 * math.pi * zn)
        pts_r.append(proj(m_world(xr, yr, zr)))
    if len(pts_r) >= 2:
        rib_dark.append(d(pts_r, False))
        rib_hi.append(d([(px, py - 0.85) for px, py in pts_r], False))
add(5, f'<path d="{" ".join(rib_dark)}" fill="none" stroke="#0a0b0e" stroke-opacity="0.60" stroke-width="1.15" stroke-linecap="round"/>')
add(5, f'<path d="{" ".join(rib_hi)}" fill="none" stroke="#4c505b" stroke-opacity="0.28" stroke-width="0.6" stroke-linecap="round"/>')

# 2. main ergonomic graphite body shell + smooth sculpted two-tone rubberized side panel (no harsh hull cuts!)
top_h = max(p[1] for row in body for p in row)
add(5, f'<path d="{smooth(outline(body))}" fill="url(#mx-shell)"/>')
# construct the exact smooth curved ergonomic brow boundary along the left flank tapering seamlessly into the rear heel
brow_top, brow_bot = [], []
for k in range(22):
    t = k / 21.0
    z = 4.65 - t * 10.3
    xl, _ = m_bounds_x(z)
    # taper smoothly down to y=0.25 near the rear heel (t -> 1) so there is zero squared notch
    heel_fade = max(0.0, 1.0 - max(0.0, (t - 0.72) / 0.28) ** 1.6)
    y_brow = 0.25 + (1.35 + 1.42 * math.exp(-((z - 1.35) / 3.4) ** 2)) * heel_fade
    xb = xl + (0.16 + 0.42 * max(0.0, 1.0 - abs(z - 1.0) / 5.0)) * heel_fade
    y_clamped = min(y_brow, m_h(xb, z) - 0.04)
    brow_top.append(proj(m_world(xb, max(0.25, y_clamped), z)))
    brow_bot.append(proj(m_world(xl + 0.03, 0.25, z)))
add(5, f'<path d="{d(brow_top + brow_bot[::-1])}" fill="url(#mx-flank)" opacity="0.86"/>')
add(5, f'<path d="{d(brow_top[:-2], False)}" fill="none" stroke="#4f5360" stroke-opacity="0.58" stroke-width="1.05" stroke-linecap="round"/>')

# subtle soft highlight along the high-arch graphite palm crest (opacity <= 0.16 per scene.test.js)
add(5, f'<path d="{smooth(outline(body, lambda p: p[1] > top_h * 0.77 and p[2] < 1.8))}" fill="#a4a8b4" opacity="0.16" filter="url(#tight)"/>')

# 3. iconic left-side recessed thumb bay: true 3D cylindrical machined steel horizontal thumb wheel + Forward/Back buttons + LED
bay_pts = [
    m_world(-2.82, 2.52, 3.22), m_world(-2.95, 2.66, 1.05), m_world(-3.04, 2.28, -1.25),
    m_world(-3.16, 1.48, -1.12), m_world(-3.06, 1.44, 1.18), m_world(-2.90, 1.68, 3.08),
]
add(5, f'<path d="{d([proj(p) for p in bay_pts])}" fill="#0b0c0f"/>')

# true 3D cylindrical machined steel horizontal THUMB SCROLL WHEEL (zero pinch!)
TW_Z0, TW_Z1, TW_X, TW_Y, TW_R = 1.32, 2.95, -2.92, 2.38, 0.30
tw_cap_f = [m_world(TW_X + TW_R * math.cos(a), TW_Y + TW_R * 0.92 * math.sin(a), TW_Z1) for a in [k * math.pi / 8 for k in range(16)]]
tw_cap_b = [m_world(TW_X + TW_R * math.cos(a), TW_Y + TW_R * 0.92 * math.sin(a), TW_Z0) for a in [k * math.pi / 8 for k in range(16)]]
add(5, f'<path d="{d(hull([proj(p) for p in tw_cap_f + tw_cap_b]))}" fill="url(#mx-steel)" stroke="#484e5a" stroke-width="0.6"/>')
# fine curved machined grip grooves wrapping cleanly around the steel cylinder
tw_grooves = []
for gk in range(7):
    tz = TW_Z0 + 0.16 + gk * (TW_Z1 - TW_Z0 - 0.32) / 6
    arc_g = [proj(m_world(TW_X - TW_R * math.cos(a), TW_Y + TW_R * 0.92 * math.sin(a), tz)) for a in [math.radians(d_) for d_ in (-55, -20, 15, 50)]]
    tw_grooves.append(d(arc_g, False))
add(5, f'<path d="{" ".join(tw_grooves)}" fill="none" stroke="#2a2f38" stroke-opacity="0.58" stroke-width="0.65"/>')
# bright chrome specular glint running along the upper-left crest of the horizontal thumb wheel
tw_hi0, tw_hi1 = proj(m_world(TW_X - TW_R * 0.55, TW_Y + TW_R * 0.72, TW_Z0 + 0.12)), proj(m_world(TW_X - TW_R * 0.55, TW_Y + TW_R * 0.72, TW_Z1 - 0.12))
add(5, f'<path d="M{tw_hi0[0]:.1f} {tw_hi0[1]:.1f} L{tw_hi1[0]:.1f} {tw_hi1[1]:.1f}" stroke="#ffffff" stroke-opacity="0.76" stroke-width="0.95" stroke-linecap="round"/>')

# stacked Forward & Back thumb buttons tucked cleanly behind/beneath the horizontal thumb wheel
for bz0, bz1 in ((0.08, 1.12), (-1.02, -0.02)):
    btn = [
        m_world(-2.96, 1.98, bz1), m_world(-3.00, 2.02, bz0),
        m_world(-3.10, 1.56, bz0), m_world(-3.04, 1.54, bz1),
    ]
    add(5, f'<path d="{d([proj(p) for p in btn])}" fill="#262830" stroke="#0c0d10" stroke-width="0.75"/>')
    b_hi = [proj(btn[0]), proj(btn[1])]
    add(5, f'<path d="M{b_hi[0][0]:.1f} {b_hi[0][1]:.1f} L{b_hi[1][0]:.1f} {b_hi[1][1]:.1f}" stroke="#5c6170" stroke-opacity="0.68" stroke-width="0.7"/>')

# discreet recessed status LED dot just behind the thumb buttons
led_p = proj(m_world(-2.95, 2.34, -1.52))
add(5, f'<circle cx="{led_p[0]:.1f}" cy="{led_p[1]:.1f}" r="1.5" fill="#0d0e11"/>')
add(5, f'<circle cx="{led_p[0]:.1f}" cy="{led_p[1]:.1f}" r="1.05" fill="#82dba6" opacity="0.78"/>')

# 4. sculpted top click paddles, recessed center channel, machined steel MagSpeed top scroll wheel & Mode-Shift button
seam = [m_world(x, m_h(x, 0.55 - 0.05 * (x - 0.35) ** 2) + 0.03, 0.55 - 0.05 * (x - 0.35) ** 2) for x in [-2.35 + k * 0.55 for k in range(11)]]
add(5, f'<path d="{d([proj(p) for p in seam], False)}" fill="none" stroke="#0c0d10" stroke-width="1.15" opacity="0.76"/>')
split = [m_world(0.35, m_h(0.35, z) + 0.04, z) for z in [ML - 0.35 - k * 0.45 for k in range(6)]]
add(5, f'<path d="{d([proj(p) for p in split], False)}" fill="none" stroke="#090a0d" stroke-width="1.5"/>')

# recessed dark center spine cradle for the MagSpeed scroll wheel and Mode-Shift toggle
ch_pts = [
    m_world(-0.18, m_h(-0.18, 4.70) + 0.02, 4.70), m_world(0.88, m_h(0.88, 4.70) + 0.02, 4.70),
    m_world(0.86, m_h(0.86, 0.50) + 0.02, 0.50), m_world(-0.16, m_h(-0.16, 0.50) + 0.02, 0.50),
]
add(5, f'<path d="{d([proj(p) for p in ch_pts])}" fill="#0c0d10" stroke="#3c404b" stroke-opacity="0.45" stroke-width="0.6"/>')

# gleaming machined stainless-steel MagSpeed electromagnetic top scroll wheel (rising cleanly above the click paddles!)
mw_pts = []
for k in range(18):
    a = k * 2.0 * math.pi / 18
    mz = 3.25 + 1.10 * math.cos(a)
    mx = 0.35 + 0.38 * math.sin(a)
    my = m_h(mx, mz) + 0.52 * max(0.0, math.sin(math.pi * (mz - 2.15) / 2.20)) ** 0.65 + 0.10
    mw_pts.append(proj(m_world(mx, my, mz)))
add(5, f'<path d="{d(mw_pts)}" fill="url(#mx-steel)" stroke="#3c414d" stroke-width="0.65"/>')
mw_grooves = []
for gk in range(6):
    mz = 2.48 + gk * 0.31
    p0 = proj(m_world(0.04, m_h(0.04, mz) + 0.48, mz))
    p1 = proj(m_world(0.66, m_h(0.66, mz) + 0.45, mz))
    mw_grooves.append(f'M{p0[0]:.1f} {p0[1]:.1f} L{p1[0]:.1f} {p1[1]:.1f}')
add(5, f'<path d="{" ".join(mw_grooves)}" stroke="#2d323b" stroke-opacity="0.56" stroke-width="0.6"/>')

# Mode-Shift button directly behind the MagSpeed scroll wheel
ms_btn = [
    m_world(0.08, m_h(0.08, 1.78) + 0.10, 1.78), m_world(0.62, m_h(0.62, 1.78) + 0.10, 1.78),
    m_world(0.62, m_h(0.62, 0.85) + 0.10, 0.85), m_world(0.08, m_h(0.08, 0.85) + 0.10, 0.85),
]
add(5, f'<path d="{d([proj(p) for p in ms_btn])}" fill="#2b2e37" stroke="#606575" stroke-opacity="0.65" stroke-width="0.65"/>')

# ---------------------------------------------------------------- the Hamilton Khaki Field Murph 38 (blue dial, black leather strap)
WX, WZ = -37.2, 19.0
ANG12 = math.radians(102)                      # 12 o'clock along the mat diagonal; 3 o'clock faces the laptop
W_VX, W_VZ = math.cos(ANG12), math.sin(ANG12)  # 12 o'clock unit vector
W_UX, W_UZ = math.sin(ANG12), -math.cos(ANG12) # 3 o'clock unit vector (clockwise from 12 when viewed from above)


def w_pt(u, v, y):
    """Point in local watch coords (cm): u toward 3 o'clock, v toward 12 o'clock, y above mat."""
    return (WX + u * W_UX + v * W_VX, MT + y, WZ + u * W_UZ + v * W_VZ)


def w_polar(r, deg_cw, y):
    """Point at radius r and angle deg_cw clockwise from 12 o'clock."""
    a = math.radians(deg_cw)
    return w_pt(r * math.sin(a), r * math.cos(a), y)


def w_matrix(y, radius):
    """SVG affine matrix mapping normalized dial coords (du, dv) in [-1, 1] to screen pixels."""
    c = proj(w_pt(0, 0, y))
    pu = proj(w_pt(radius, 0, y))
    pv = proj(w_pt(0, radius, y))
    return f'matrix({pu[0] - c[0]:.2f} {pu[1] - c[1]:.2f} {pv[0] - c[0]:.2f} {pv[1] - c[1]:.2f} {c[0]:.2f} {c[1]:.2f})'


R_CASE = 1.94                                  # 38mm stainless steel case (~38.8mm visual for crisp legibility)
R_BEZ_OUT = 1.88
R_DIAL = 1.60                                  # cosmic blue dial aperture
H_CASE = 0.72                                  # sleek 11.1mm Murph profile (brushed midcase top)
H_BEZ = 0.96                                   # polished fixed bezel top
H_DIAL = 0.90                                  # shallow rehaut depth so all 12 numerals sit cleanly visible


def leather_strap(sign_v, length, bend, w_lug=0.98, w_tip=0.88, pointed=False):
    """Half of the black calf leather strap: tapers from 20mm at lugs to 18mm, rises to the springbar."""
    # denser sampling near the tapered tongue tip for a silky-smooth curve
    ts = [k / 16 for k in range(13)] + [0.75 + 0.25 * (k / 12) for k in range(1, 13)] if pointed else [k / 16 for k in range(17)]
    top_l, top_r, bot_l, bot_r, st_l, st_r = [], [], [], [], [], []
    for t in ts:
        s = t * length
        u_mid = bend * (t ** 1.7)
        v_mid = sign_v * (1.72 + s)
        du_ds = bend * 1.7 * (t ** 0.7) / max(length, 1e-4)
        w = w_lug + (w_tip - w_lug) * t
        if pointed and t > 0.80:
            u_tip = (t - 0.80) / 0.20
            # smooth classic pointed-rounded leather tongue curve tapering cleanly to a point
            w *= max(0.0, (1.0 - u_tip ** 1.65) ** 0.65)
        y_top = 0.22 + 0.28 * max(0.0, 1.0 - t * 4.5) ** 2
        y_bot = max(0.0, y_top - 0.18 * (1.0 - 0.45 * max(0.0, (t - 0.82) / 0.18)) if pointed else y_top - 0.20)
        top_l.append(w_pt(u_mid - w, v_mid - sign_v * du_ds * w * 0.2, y_top))
        top_r.append(w_pt(u_mid + w, v_mid + sign_v * du_ds * w * 0.2, y_top))
        bot_l.append(w_pt(u_mid - w, v_mid, y_bot))
        bot_r.append(w_pt(u_mid + w, v_mid, y_bot))
        ws = max(0.0, w - 0.17)
        if ws > 0.05 and (not pointed or t <= 0.90):
            st_l.append(w_pt(u_mid - ws, v_mid, y_top + 0.014))
            st_r.append(w_pt(u_mid + ws, v_mid, y_top + 0.014))
    top_poly = top_l + top_r[::-1]
    bot_poly = bot_l + bot_r[::-1]
    return top_poly, bot_poly, st_l, st_r


def lug_geom(su, sv):
    """One smoothly integrated downturned brushed steel lug (su in {-1,1}, sv in {-1,1})."""
    # flows tangentially out of the circular midcase (v=1.34) and curves down to a clean squared-bevel tip (v=2.38)
    profile = [
        (1.34, 0.98, 1.48, H_CASE - 0.03, 0.18),
        (1.62, 0.99, 1.43, H_CASE - 0.07, 0.17),
        (1.90, 1.00, 1.36, H_CASE - 0.16, 0.15),
        (2.16, 1.01, 1.29, H_CASE - 0.28, 0.13),
        (2.38, 1.01, 1.24, H_CASE - 0.40, 0.12),
    ]
    top_in = [w_pt(su * u0, sv * v, yt) for v, u0, u1, yt, yb in profile]
    top_out = [w_pt(su * u1, sv * v, yt) for v, u0, u1, yt, yb in profile]
    bot_in = [w_pt(su * u0, sv * v, yb) for v, u0, u1, yt, yb in profile]
    bot_out = [w_pt(su * u1, sv * v, yb) for v, u0, u1, yt, yb in profile]
    top_face = top_in + top_out[::-1]
    # outer vertical flank + tip end face (clean 3D faceted side, never an awkward convex hull!)
    outer_flank = top_out + bot_out[::-1]
    tip_face = [top_in[-1], top_out[-1], bot_out[-1], bot_in[-1]]
    inner_flank = top_in + bot_in[::-1]
    all_pts = top_in + top_out + bot_in + bot_out
    return top_face, outer_flank, tip_face, inner_flank, top_out, all_pts


# compute strap & case geometry (6-o'clock strap sits cleanly with breathing room above the mat stitch line)
strap12_top, strap12_bot, st12_l, st12_r = leather_strap(+1, 7.0, bend=-0.10, pointed=False)
strap6_top, strap6_bot, st6_l, st6_r = leather_strap(-1, 8.5, bend=0.12, pointed=True)
case_b = [w_polar(R_CASE - 0.10, k * 10, 0.12) for k in range(36)]
case_m = [w_polar(R_CASE, k * 10, 0.26) for k in range(36)]
case_t = [w_polar(R_CASE, k * 10, H_CASE) for k in range(36)]
bez_out = [w_polar(R_BEZ_OUT, k * 10, H_CASE + 0.03) for k in range(36)]
bez_top = [w_polar(R_DIAL + 0.14, k * 10, H_BEZ) for k in range(36)]
crown_pts = [w_pt(R_CASE + 0.36, 0.32 * math.cos(a), 0.48 + 0.28 * math.sin(a)) for a in [k * math.pi / 8 for k in range(16)]]

# 1. subtle shadows on the mat (all opacity <= 0.18 per scene.test.js)
for sb in (strap12_bot, strap6_bot):
    add(5, f'<path d="{d(hull([proj(shadow(p, MT)) for p in sb] + [proj(p) for p in sb]))}" fill="#1b1209" opacity="0.14" filter="url(#tight)"/>')
all_lugs_pts = [p for su in (-1, 1) for sv in (-1, 1) for p in lug_geom(su, sv)[5]]
soft_shadow(5, [shadow(p, MT) for p in case_t + all_lugs_pts + crown_pts] + case_b, 0.18, 'tight')

# 2. 12-o'clock black leather strap (short half with two sleek keepers + rounded stainless steel pin buckle)
add(5, f'<path d="{d(hull([proj(p) for p in strap12_bot + strap12_top]))}" fill="#0c0d10"/>')
add(5, f'<path d="{d([proj(p) for p in strap12_top])}" fill="url(#leather-top)"/>')
for st_line in (st12_l, st12_r):
    add(5, f'<path d="{d([proj(p) for p in st_line], False)}" fill="none" stroke="#dfd6c0" stroke-opacity="0.78" stroke-width="0.95" stroke-dasharray="2.2 2.0" stroke-linecap="round"/>')
# two sleek black leather keepers (fixed near buckle, floating midway)
for kv in (5.05, 6.95):
    kt = (kv - 1.72) / 7.0
    ku = -0.10 * (max(0.0, kt) ** 1.7)
    kw = (0.98 + (0.88 - 0.98) * kt) + 0.06
    # subtle shadow on the strap just below the keeper
    k_sh = [w_pt(ku + sx * kw, kv + sv * 0.32, 0.23) for sx, sv in ((-1, -1.2), (1, -1.2), (1, 0.8), (-1, 0.8))]
    add(5, f'<path d="{d([proj(p) for p in k_sh])}" fill="#050608" opacity="0.45"/>')
    k_bot = [w_pt(ku + sx * kw, kv + sv * 0.26, 0.06) for sx, sv in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    k_top = [w_pt(ku + sx * kw, kv + sv * 0.24, 0.31) for sx, sv in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    add(5, f'<path d="{d(hull([proj(p) for p in k_bot + k_top]))}" fill="#0c0d10"/>')
    add(5, f'<path d="{d([proj(p) for p in k_top])}" fill="url(#leather-top)" stroke="#3b3e47" stroke-opacity="0.4" stroke-width="0.55"/>')

# sculpted brushed stainless steel pin buckle with rounded outer corners + tang pin
BV0, BV1 = 8.50, 9.76
BU = -0.10
BW_IN, BW_OUT = 0.88, 1.11
# smooth outer U-frame contour (rounded outer corners) and inner opening
def buckle_u(y):
    pts_out = [
        w_pt(BU - BW_OUT, BV0, y), w_pt(BU - BW_OUT, BV1 - 0.22, y),
        w_pt(BU - BW_OUT + 0.08, BV1 - 0.08, y), w_pt(BU - BW_OUT + 0.22, BV1, y),
        w_pt(BU + BW_OUT - 0.22, BV1, y), w_pt(BU + BW_OUT - 0.08, BV1 - 0.08, y),
        w_pt(BU + BW_OUT, BV1 - 0.22, y), w_pt(BU + BW_OUT, BV0, y),
        w_pt(BU + BW_IN, BV0, y), w_pt(BU + BW_IN, BV1 - 0.28, y),
        w_pt(BU + BW_IN - 0.08, BV1 - 0.24, y), w_pt(BU - BW_IN + 0.08, BV1 - 0.24, y),
        w_pt(BU - BW_IN, BV1 - 0.28, y), w_pt(BU - BW_IN, BV0, y),
    ]
    return pts_out

b_bot, b_top = buckle_u(0.08), buckle_u(0.30)
# draw buckle side thickness per segment (left arm, top bar, right arm) cleanly without filling the center hole!
for seg_idx in ((0, 1, 2, 3, 12, 13), (3, 4, 10, 11), (4, 5, 6, 7, 8, 9)):
    sb_p = [b_bot[i] for i in seg_idx] + [b_top[i] for i in seg_idx]
    add(5, f'<path d="{d(hull([proj(p) for p in sb_p]))}" fill="#585f6b"/>')
add(5, f'<path d="{d([proj(p) for p in b_top])}" fill="url(#steel-buckle)" stroke="#dde2ea" stroke-opacity="0.45" stroke-width="0.4"/>')
# central steel tang pin resting in the outer bar groove
tang = [w_pt(BU - 0.075, BV0 + 0.04, 0.31), w_pt(BU + 0.075, BV0 + 0.04, 0.31),
        w_pt(BU + 0.055, BV1 + 0.04, 0.34), w_pt(BU - 0.055, BV1 + 0.04, 0.34)]
add(5, f'<path d="{d([proj(p) for p in tang])}" fill="#e6ebf2" stroke="#626976" stroke-width="0.45"/>')

# 3. top pair of brushed steel lugs (12 o'clock, smoothly emerging behind midcase)
for su in (-1, 1):
    tf, ofl, tipf, ifl, orim, _ = lug_geom(su, +1)
    add(5, f'<path d="{d([proj(p) for p in ofl])}" fill="{"#7a828f" if su < 0 else "#454a54"}"/>')
    add(5, f'<path d="{d([proj(p) for p in tipf])}" fill="{"#626975" if su < 0 else "#3e434d"}"/>')
    add(5, f'<path d="{d([proj(p) for p in tf])}" fill="{"#d3d9e2" if su < 0 else "#a5acb8"}"/>')
    add(5, f'<path d="{d([proj(p) for p in orim], False)}" fill="none" stroke="{"#f2f5fa" if su < 0 else "#cfd5de"}" stroke-width="0.85"/>')

# 4. 6-o'clock black leather strap (long tongue half with smooth curved tip, contrast stitching + 6 sizing holes)
add(5, f'<path d="{d([proj(p) for p in strap6_bot])}" fill="#0b0c0f"/>')
# left and right leather side edges bridging bot to top cleanly (avoids faceted hull artifacts at the tip)
n_s6 = len(strap6_top) // 2
s6_side_l = strap6_top[:n_s6] + strap6_bot[:n_s6][::-1]
s6_side_r = strap6_top[n_s6:] + strap6_bot[n_s6:][::-1]
add(5, f'<path d="{d([proj(p) for p in s6_side_l])}" fill="#181a1f"/>')
add(5, f'<path d="{d([proj(p) for p in s6_side_r])}" fill="#0a0b0e"/>')
add(5, f'<path d="{d([proj(p) for p in strap6_top])}" fill="url(#leather-top)"/>')
# cream contrast stitching wrapping both sides and curving smoothly to a clean V-point at the tapered tip
st6_tip = w_pt(0.12 * (0.945 ** 1.7), -(1.72 + 8.5 * 0.945), 0.234)
st6_full = st6_l + [st6_tip] + st6_r[::-1]
add(5, f'<path d="{d([proj(p) for p in st6_full], False)}" fill="none" stroke="#dfd6c0" stroke-opacity="0.78" stroke-width="0.95" stroke-dasharray="2.2 2.0" stroke-linecap="round"/>')
# 6 neatly punched oval sizing holes along centerline
for hk in range(6):
    ht = 0.40 + hk * 0.078
    hu = 0.12 * (ht ** 1.7)
    hv = -(1.72 + 8.5 * ht)
    hole = [proj(w_pt(hu + 0.105 * math.cos(a), hv + 0.125 * math.sin(a), 0.23)) for a in [j * math.pi / 6 for j in range(12)]]
    add(5, f'<path d="{d(hole)}" fill="#07080a" stroke="#3c404a" stroke-opacity="0.52" stroke-width="0.55"/>')

# 5. brushed stainless steel midcase cylinder (sleek 38mm profile)
add(5, f'<path d="{d(hull([proj(p) for p in case_b + case_m + case_t]))}" fill="url(#murph-case)"/>')
add(5, f'<path d="{d([proj(p) for p in case_t])}" fill="url(#murph-case-top)"/>')

# 6. bottom pair of smoothly sculpted downturned steel lugs (flowing organically out of the case!)
for su in (-1, 1):
    tf, ofl, tipf, ifl, orim, _ = lug_geom(su, -1)
    # inner vertical lug face (faces the strap; visible on the right lug from our camera angle)
    if su > 0:
        add(5, f'<path d="{d([proj(p) for p in ifl])}" fill="#454b56"/>')
    # outer curved lug flank matching the steel case lighting
    add(5, f'<path d="{d([proj(p) for p in ofl])}" fill="{"#b8c0cc" if su < 0 else "#494f5a"}"/>')
    # cleanly beveled squared lug end face
    add(5, f'<path d="{d([proj(p) for p in tipf])}" fill="{"#7c8492" if su < 0 else "#565d69"}"/>')
    # brushed top surface of the downturned lug
    add(5, f'<path d="{d([proj(p) for p in tf])}" fill="{"url(#lug-top-l)" if su < 0 else "url(#lug-top-r)"}"/>')
    # crisp polished chamfer along outer lug shoulder
    add(5, f'<path d="{d([proj(p) for p in orim], False)}" fill="none" stroke="{"#f6f9fe" if su < 0 else "#cdd4df"}" stroke-width="0.85" stroke-linecap="round"/>')

# 7. oversized fluted stainless steel onion crown at 3 o'clock (signature Murph detail)
# short crown tube collar
tube = [w_pt(R_CASE - 0.04, 0.22 * math.cos(a), 0.48 + 0.20 * math.sin(a)) for a in [k * math.pi / 8 for k in range(16)]]
cr_in = [w_pt(R_CASE + 0.06, 0.29 * math.cos(a), 0.48 + 0.27 * math.sin(a)) for a in [k * math.pi / 8 for k in range(16)]]
cr_mid = [w_pt(R_CASE + 0.22, 0.34 * math.cos(a), 0.48 + 0.31 * math.sin(a)) for a in [k * math.pi / 8 for k in range(16)]]
cr_cap = [w_pt(R_CASE + 0.38, 0.28 * math.cos(a), 0.48 + 0.26 * math.sin(a)) for a in [k * math.pi / 8 for k in range(16)]]
add(5, f'<path d="{d(hull([proj(p) for p in tube + cr_in]))}" fill="#484e59"/>')
add(5, f'<path d="{d(hull([proj(p) for p in cr_in + cr_mid + cr_cap]))}" fill="url(#steel-crown)"/>')
# fine knurling/fluting grooves wrapping around the onion barrel
knurl_segs = []
for ka in (-62, -34, -6, 22, 50, 74):
    ar = math.radians(ka)
    p0 = proj(w_pt(R_CASE + 0.08, 0.31 * math.sin(ar), 0.48 + 0.28 * math.cos(ar)))
    p1 = proj(w_pt(R_CASE + 0.35, 0.29 * math.sin(ar), 0.48 + 0.26 * math.cos(ar)))
    knurl_segs.append(f'M{p0[0]:.1f} {p0[1]:.1f} L{p1[0]:.1f} {p1[1]:.1f}')
add(5, f'<path d="{" ".join(knurl_segs)}" stroke="#262b33" stroke-opacity="0.52" stroke-width="0.65"/>')
add(5, f'<path d="{d([proj(p) for p in cr_cap])}" fill="url(#steel-buckle)" stroke="#68707d" stroke-width="0.5"/>')

# 8. polished fixed stainless steel bezel (mirror sheen framing the cosmic blue dial)
add(5, f'<path d="{d(hull([proj(p) for p in bez_out + bez_top]))}" fill="url(#murph-bezel)"/>')
add(5, f'<path d="{d([proj(p) for p in bez_top])}" fill="url(#murph-bezel-lip)"/>')
# crisp mirror-polished specular arc along upper-left outer bezel rim
bezel_glint = [proj(w_polar(R_BEZ_OUT - 0.03, deg, H_BEZ - 0.02)) for deg in range(215, 350, 10)]
add(5, f'<path d="{d(bezel_glint, False)}" fill="none" stroke="#ffffff" stroke-opacity="0.72" stroke-width="1.25" stroke-linecap="round"/>')

# shallow dark steel/midnight inner rehaut ring (even margin all around so 12/11/1 never clip!)
rehaut = [proj(w_polar(R_DIAL + 0.05, k * 10, H_BEZ - 0.015)) for k in range(36)]
add(5, f'<path d="{d(rehaut)}" fill="#080e1c"/>')

# 9. cosmic blue-to-black fumé textured dial (true 3D perspective radial gradient!)
dial_pts = [proj(w_polar(R_DIAL, k * 10, H_DIAL)) for k in range(36)]
add(5, f'<path d="{d(dial_pts)}" fill="url(#murph-dial)"/>')
# subtle frosted cosmic-grain depth ring in the center
grain_ring = [proj(w_polar(R_DIAL * 0.62, k * 15, H_DIAL + 0.002)) for k in range(24)]
add(5, f'<path d="{d(grain_ring)}" fill="url(#murph-stardust)"/>')

# beige outer railway minute track (double ring + 60 crisp ticks, bolder at 5-minute marks)
rail_o = [proj(w_polar(1.52, k * 10, H_DIAL + 0.004)) for k in range(36)]
rail_i = [proj(w_polar(1.43, k * 10, H_DIAL + 0.004)) for k in range(36)]
add(5, f'<path d="{d(rail_o)}" fill="none" stroke="#dfd2ad" stroke-opacity="0.74" stroke-width="0.55"/>')
add(5, f'<path d="{d(rail_i)}" fill="none" stroke="#dfd2ad" stroke-opacity="0.62" stroke-width="0.5"/>')
rail_ticks, major_ticks = [], []
for m in range(60):
    deg = m * 6
    p0 = proj(w_polar(1.425 if m % 5 == 0 else 1.438, deg, H_DIAL + 0.005))
    p1 = proj(w_polar(1.53 if m % 5 == 0 else 1.515, deg, H_DIAL + 0.005))
    (major_ticks if m % 5 == 0 else rail_ticks).append(f'M{p0[0]:.1f} {p0[1]:.1f} L{p1[0]:.1f} {p1[1]:.1f}')
add(5, f'<path d="{" ".join(rail_ticks)}" fill="none" stroke="#dfd2ad" stroke-opacity="0.50" stroke-width="0.48"/>')
add(5, f'<path d="{" ".join(major_ticks)}" fill="none" stroke="#efe4c1" stroke-opacity="0.92" stroke-width="1.0" stroke-linecap="round"/>')

# 12 vintage beige Arabic numerals (1-12) with smooth curved strokes projected in 3D onto the dial plane
GLYPHS = {
    '1': [[(-0.18, 0.72), (0.12, 1.0), (0.12, -1.0)], [(-0.26, -1.0), (0.50, -1.0)]],
    '2': [[(-0.50, 0.62), (-0.30, 0.94), (0.05, 1.0), (0.40, 0.88), (0.52, 0.55), (0.42, 0.16), (-0.52, -1.0), (0.56, -1.0)]],
    '3': [[(-0.46, 0.72), (-0.18, 0.98), (0.20, 0.98), (0.46, 0.74), (0.44, 0.36), (0.16, 0.08), (-0.12, 0.06)],
          [(0.16, 0.08), (0.48, -0.18), (0.52, -0.60), (0.30, -0.94), (-0.08, -1.0), (-0.42, -0.90), (-0.54, -0.66)]],
    '4': [[(0.28, -1.0), (0.28, 1.0), (-0.55, -0.34), (0.58, -0.34)]],
    '5': [[(0.46, 1.0), (-0.40, 1.0), (-0.48, 0.14), (-0.08, 0.28), (0.30, 0.18), (0.52, -0.18), (0.46, -0.68), (0.18, -0.98), (-0.22, -1.0), (-0.52, -0.78)]],
    '6': [[(0.38, 0.90), (0.04, 1.0), (-0.34, 0.78), (-0.52, 0.24), (-0.52, -0.45), (-0.30, -0.90), (0.08, -1.0), (0.44, -0.82), (0.54, -0.38), (0.42, 0.02), (0.08, 0.16), (-0.32, 0.06), (-0.50, -0.20)]],
    '7': [[(-0.52, 1.0), (0.54, 1.0), (0.18, 0.10), (-0.14, -1.0)]],
    '8': [[(0.0, 0.08), (-0.36, 0.28), (-0.42, 0.66), (-0.24, 0.94), (0.0, 1.0), (0.24, 0.94), (0.42, 0.66), (0.36, 0.28), (0.0, 0.08),
           (-0.44, -0.18), (-0.52, -0.62), (-0.30, -0.94), (0.0, -1.0), (0.30, -0.94), (0.52, -0.62), (0.44, -0.18), (0.0, 0.08)]],
    '9': [[(0.50, 0.20), (0.28, -0.06), (-0.10, -0.14), (-0.44, 0.04), (-0.52, 0.44), (-0.38, 0.86), (-0.04, 1.0), (0.32, 0.86), (0.52, 0.42), (0.50, -0.26), (0.32, -0.78), (-0.04, -1.0), (-0.40, -0.88)]],
    '0': [[(0.0, 1.0), (-0.34, 0.86), (-0.50, 0.40), (-0.50, -0.40), (-0.34, -0.86), (0.0, -1.0), (0.34, -0.86), (0.50, -0.40), (0.50, 0.40), (0.34, 0.86), (0.0, 1.0)]],
}
num_paths = []
for hr in range(1, 13):
    deg = (hr % 12) * 30
    rad = math.radians(deg)
    r_num = 1.11 if hr in (10, 11, 12) else 1.14
    cu, cv = r_num * math.sin(rad), r_num * math.cos(rad)
    s_txt = str(hr)
    sx, sy = (0.082, 0.125) if len(s_txt) > 1 else (0.092, 0.132)
    spacing = 0.165
    start_u = cu - 0.5 * (len(s_txt) - 1) * spacing
    for idx, ch in enumerate(s_txt):
        gu = start_u + idx * spacing
        for stroke in GLYPHS[ch]:
            pts = [proj(w_pt(gu + px * sx, cv + py * sy, H_DIAL + 0.008)) for px, py in stroke]
            num_paths.append(d(pts, False))
add(5, f'<path d="{" ".join(num_paths)}" fill="none" stroke="#ebe0b8" stroke-opacity="0.94" stroke-width="0.98" stroke-linecap="round" stroke-linejoin="round"/>')

# subtle dial signatures: HAMILTON below 12, AUTOMATIC above 6
ham_p0, ham_p1 = proj(w_pt(-0.34, 0.60, H_DIAL + 0.008)), proj(w_pt(0.34, 0.60, H_DIAL + 0.008))
add(5, f'<path d="M{ham_p0[0]:.1f} {ham_p0[1]:.1f} L{ham_p1[0]:.1f} {ham_p1[1]:.1f}" stroke="#d8dfea" stroke-opacity="0.72" stroke-width="0.85" stroke-dasharray="1.05 0.8"/>')
aut_p0, aut_p1 = proj(w_pt(-0.25, -0.56, H_DIAL + 0.008)), proj(w_pt(0.25, -0.56, H_DIAL + 0.008))
add(5, f'<path d="M{aut_p0[0]:.1f} {aut_p0[1]:.1f} L{aut_p1[0]:.1f} {aut_p1[1]:.1f}" stroke="#c9d2e0" stroke-opacity="0.56" stroke-width="0.7" stroke-dasharray="0.85 0.75"/>')

# 10. signature nickel-plated cathedral hands (vintage beige Super-LumiNova) + clean sweep seconds hand (10:08:37)
def hand_poly(deg_cw, profile_rw, y, du_off=0.0, dv_off=0.0):
    """Symmetric hand polygon from (r_along, half_width) pairs at angle deg_cw."""
    a = math.radians(deg_cw)
    fu, fv = math.sin(a), math.cos(a)
    ru, rv = math.cos(a), -math.sin(a)
    left = [w_pt(du_off + r * fu - hw * ru, dv_off + r * fv - hw * rv, y) for r, hw in profile_rw]
    right = [w_pt(du_off + r * fu + hw * ru, dv_off + r * fv + hw * rv, y) for r, hw in reversed(profile_rw)]
    return [proj(p) for p in left + right]


# iconic Gothic cathedral hour hand silhouette (slender stem -> arched cathedral window -> sharp point)
HOUR_OUT = [(-0.18, 0.042), (0.0, 0.058), (0.30, 0.048), (0.44, 0.148), (0.62, 0.132), (0.76, 0.046), (0.94, 0.005)]
HOUR_LUME = [(0.14, 0.024), (0.31, 0.025), (0.45, 0.098), (0.60, 0.086), (0.72, 0.024), (0.83, 0.004)]
# elongated Murph cathedral/syringe minute hand reaching cleanly to the railway track
MIN_OUT = [(-0.22, 0.038), (0.0, 0.052), (0.44, 0.048), (0.72, 0.092), (1.04, 0.068), (1.22, 0.030), (1.42, 0.005)]
MIN_LUME = [(0.18, 0.022), (0.44, 0.025), (0.72, 0.055), (1.02, 0.038), (1.20, 0.014)]

# 10:08:37 — classic horological framing leaving every numeral 1-12 legible and balanced
HR_DEG, MIN_DEG, SEC_DEG = 304.0, 48.0, 224.0

# subtle hand shadows projected onto the dial surface
add(5, f'<path d="{d(hand_poly(HR_DEG, HOUR_OUT, H_DIAL + 0.009, 0.04, -0.04))}" fill="#02050d" opacity="0.34"/>')
add(5, f'<path d="{d(hand_poly(MIN_DEG, MIN_OUT, H_DIAL + 0.009, 0.05, -0.05))}" fill="#02050d" opacity="0.32"/>')

# cathedral hour hand (nickel-plated silver frame + vintage beige Super-LumiNova core + gothic cross-rib)
add(5, f'<path d="{d(hand_poly(HR_DEG, HOUR_OUT, H_DIAL + 0.030))}" fill="#e4e9f2" stroke="#78808f" stroke-width="0.45"/>')
add(5, f'<path d="{d(hand_poly(HR_DEG, HOUR_LUME, H_DIAL + 0.034))}" fill="#ede2ba"/>')
hr_r = math.radians(HR_DEG)
hb0 = proj(w_pt(0.54 * math.sin(hr_r) - 0.11 * math.cos(hr_r), 0.54 * math.cos(hr_r) + 0.11 * math.sin(hr_r), H_DIAL + 0.036))
hb1 = proj(w_pt(0.54 * math.sin(hr_r) + 0.11 * math.cos(hr_r), 0.54 * math.cos(hr_r) - 0.11 * math.sin(hr_r), H_DIAL + 0.036))
add(5, f'<path d="M{hb0[0]:.1f} {hb0[1]:.1f} L{hb1[0]:.1f} {hb1[1]:.1f}" stroke="#d5dce8" stroke-width="0.75"/>')

# cathedral minute hand
add(5, f'<path d="{d(hand_poly(MIN_DEG, MIN_OUT, H_DIAL + 0.048))}" fill="#eaf0f8" stroke="#78808f" stroke-width="0.45"/>')
add(5, f'<path d="{d(hand_poly(MIN_DEG, MIN_LUME, H_DIAL + 0.052))}" fill="#f0e6be"/>')

# slender nickel-plated central sweep seconds hand (clean — no Morse code on the blue dial Murph 38)
sec_tip = proj(w_polar(1.44, SEC_DEG, H_DIAL + 0.066))
sec_tail = proj(w_polar(-0.36, SEC_DEG, H_DIAL + 0.066))
add(5, f'<path d="M{sec_tail[0]:.1f} {sec_tail[1]:.1f} L{sec_tip[0]:.1f} {sec_tip[1]:.1f}" stroke="#edf2f8" stroke-width="0.95" stroke-linecap="round"/>')
# gleaming center pinion cap
pin_c = proj(w_pt(0, 0, H_DIAL + 0.072))
add(5, f'<circle cx="{pin_c[0]:.1f}" cy="{pin_c[1]:.1f}" r="2.1" fill="#f0f4fa" stroke="#606876" stroke-width="0.55"/>')

# 11. soft domed anti-reflective sapphire crystal sheen (narrow subtle upper-left crescent, never obscuring numerals)
crystal_arc = [proj(w_polar(R_DIAL * 0.98, deg, H_BEZ + 0.015)) for deg in range(215, 355, 10)] + \
              [proj(w_polar(R_DIAL * 0.66, deg, H_BEZ + 0.022)) for deg in range(345, 220, -12)]
add(5, f'<path d="{d(crystal_arc)}" fill="url(#murph-crystal)"/>')

# register 3D-aligned gradients for the MacBook Pro and Murph 38
murph_dial_mat = w_matrix(H_DIAL, R_DIAL)
murph_bez_mat = w_matrix(H_BEZ, R_BEZ_OUT)
defs.append(f'''
        <linearGradient id="pc-side-white" x1="0" y1="0" x2="1" y2="0.8"><stop offset="0" stop-color="#edede8"/><stop offset="0.6" stop-color="#ddddd8"/><stop offset="1" stop-color="#cbcac5"/></linearGradient>
        <linearGradient id="pc-front-white" x1="0" y1="0" x2="1" y2="0.4"><stop offset="0" stop-color="#deddd8"/><stop offset="0.55" stop-color="#cfcec9"/><stop offset="1" stop-color="#bdbdb8"/></linearGradient>
        <linearGradient id="pc-top-white" x1="0" y1="0" x2="1" y2="0.8"><stop offset="0" stop-color="#f6f5f0"/><stop offset="0.6" stop-color="#eae9e4"/><stop offset="1" stop-color="#dbdad5"/></linearGradient>
        <linearGradient id="pc-chamber" x1="0" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="#1c1f27"/><stop offset="0.55" stop-color="#282d38"/><stop offset="1" stop-color="#1e222b"/></linearGradient>
        <linearGradient id="pc-front-mesh" x1="0" y1="0" x2="1" y2="0.6"><stop offset="0" stop-color="#242832"/><stop offset="0.5" stop-color="#191c23"/><stop offset="1" stop-color="#12141a"/></linearGradient>
        <linearGradient id="pc-mesh-sheen" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="#ffffff" stop-opacity="0.09"/><stop offset="0.32" stop-color="#ffffff" stop-opacity="0.02"/><stop offset="0.7" stop-color="#000000" stop-opacity="0.08"/><stop offset="1" stop-color="#000000" stop-opacity="0.18"/></linearGradient>
        <linearGradient id="wave-sky" x1="0" y1="0" x2="0.2" y2="1"><stop offset="0" stop-color="#f2e8ce"/><stop offset="0.52" stop-color="#e8d6b2"/><stop offset="1" stop-color="#efe3c6"/></linearGradient>
        <linearGradient id="mx-shell" x1="0.08" y1="0" x2="0.88" y2="1"><stop offset="0" stop-color="#4c4f59"/><stop offset="0.35" stop-color="#2e3038"/><stop offset="0.72" stop-color="#191a1f"/><stop offset="1" stop-color="#101115"/></linearGradient>
        <linearGradient id="mx-flank" x1="0" y1="0" x2="0.9" y2="1"><stop offset="0" stop-color="#24262d"/><stop offset="0.6" stop-color="#15161b"/><stop offset="1" stop-color="#0d0e11"/></linearGradient>
        <linearGradient id="mx-thumb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#373a43"/><stop offset="0.55" stop-color="#202228"/><stop offset="1" stop-color="#121317"/></linearGradient>
        <linearGradient id="mx-steel" x1="0" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="#f0f4fa"/><stop offset="0.38" stop-color="#a8b0bd"/><stop offset="0.78" stop-color="#58606d"/><stop offset="1" stop-color="#848c9a"/></linearGradient>
        <linearGradient id="mbp-lid-edge" x1="0" y1="0" x2="1" y2="0.4"><stop offset="0" stop-color="#40434e"/><stop offset="0.24" stop-color="#22242b"/><stop offset="0.84" stop-color="#15161a"/><stop offset="1" stop-color="#111215"/></linearGradient>
        <linearGradient id="mbp-lid-rim" x1="0" y1="1" x2="0.8" y2="0"><stop offset="0" stop-color="#606472" stop-opacity="0.72"/><stop offset="0.5" stop-color="#4f535f" stop-opacity="0.55"/><stop offset="1" stop-color="#2a2c33" stop-opacity="0"/></linearGradient>
        <linearGradient id="mbp-belly" x1="0" y1="0" x2="1" y2="0.2"><stop offset="0" stop-color="#17191e"/><stop offset="0.45" stop-color="#0f1014"/><stop offset="1" stop-color="#08090c"/></linearGradient>
        <linearGradient id="mbp-side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#353841"/><stop offset="0.18" stop-color="#262830"/><stop offset="0.65" stop-color="#1a1c21"/><stop offset="1" stop-color="#121317"/></linearGradient>
        <linearGradient id="mbp-deck" x1="0.05" y1="0.15" x2="0.95" y2="0.85"><stop offset="0" stop-color="#383b44"/><stop offset="0.48" stop-color="#292b32"/><stop offset="1" stop-color="#1e2026"/></linearGradient>
        <linearGradient id="mbp-scoop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#08090c"/><stop offset="0.65" stop-color="#14151a"/><stop offset="1" stop-color="#23252d"/></linearGradient>
        <linearGradient id="mbp-rim-l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#707482"/><stop offset="1" stop-color="#4f535e"/></linearGradient>
        <linearGradient id="mbp-rim-r" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4d515c"/><stop offset="1" stop-color="#33363e"/></linearGradient>
        <linearGradient id="mbp-hinge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#282a32"/><stop offset="0.45" stop-color="#14151a"/><stop offset="1" stop-color="#0a0b0e"/></linearGradient>
        <linearGradient id="mbp-trackpad" x1="0.1" y1="0" x2="0.9" y2="1"><stop offset="0" stop-color="#30323a"/><stop offset="0.55" stop-color="#262830"/><stop offset="1" stop-color="#1f2127"/></linearGradient>
        <linearGradient id="screen-glare" x1="0" y1="0" x2="0.72" y2="0.82"><stop offset="0" stop-color="#fffdf8" stop-opacity="0.11"/><stop offset="0.34" stop-color="#fffdf8" stop-opacity="0.035"/><stop offset="0.62" stop-color="#fffdf8" stop-opacity="0"/><stop offset="1" stop-color="#0b1020" stop-opacity="0.03"/></linearGradient>
        <linearGradient id="bezel-glare" x1="0" y1="0" x2="0.65" y2="0.75"><stop offset="0" stop-color="#ffffff" stop-opacity="0.075"/><stop offset="0.32" stop-color="#ffffff" stop-opacity="0.02"/><stop offset="0.55" stop-color="#ffffff" stop-opacity="0"/></linearGradient>
        <linearGradient id="leather-top" x1="0" y1="0.2" x2="1" y2="0.8"><stop offset="0" stop-color="#2c2f36"/><stop offset="0.42" stop-color="#1a1c21"/><stop offset="1" stop-color="#101115"/></linearGradient>
        <linearGradient id="steel-buckle" x1="0" y1="0" x2="1" y2="0.8"><stop offset="0" stop-color="#edf1f7"/><stop offset="0.48" stop-color="#a5adb9"/><stop offset="1" stop-color="#646b78"/></linearGradient>
        <linearGradient id="steel-crown" x1="0" y1="0" x2="0.2" y2="1"><stop offset="0" stop-color="#e5eaf2"/><stop offset="0.42" stop-color="#9aa2ae"/><stop offset="0.82" stop-color="#4e545f"/><stop offset="1" stop-color="#7c8492"/></linearGradient>
        <linearGradient id="lug-top-l" x1="0" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="#e4e9f2"/><stop offset="0.55" stop-color="#c3cad5"/><stop offset="1" stop-color="#99a1ae"/></linearGradient>
        <linearGradient id="lug-top-r" x1="0" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="#b4bcc8"/><stop offset="0.55" stop-color="#939ba8"/><stop offset="1" stop-color="#6e7582"/></linearGradient>
        <linearGradient id="murph-case" x1="0" y1="0.15" x2="1" y2="0.65"><stop offset="0" stop-color="#e5eaf2"/><stop offset="0.24" stop-color="#aab2be"/><stop offset="0.58" stop-color="#535964"/><stop offset="0.82" stop-color="#363b44"/><stop offset="1" stop-color="#6c7380"/></linearGradient>
        <linearGradient id="murph-case-top" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dde2ea"/><stop offset="0.55" stop-color="#9aa2ae"/><stop offset="1" stop-color="#59606c"/></linearGradient>
        <linearGradient id="murph-bezel" gradientUnits="userSpaceOnUse" x1="-1" y1="0.8" x2="1" y2="-0.8" gradientTransform="{murph_bez_mat}"><stop offset="0" stop-color="#f6f9fe"/><stop offset="0.24" stop-color="#bac1cd"/><stop offset="0.52" stop-color="#5a616e"/><stop offset="0.76" stop-color="#8c94a2"/><stop offset="1" stop-color="#d5dbe5"/></linearGradient>
        <linearGradient id="murph-bezel-lip" gradientUnits="userSpaceOnUse" x1="-0.9" y1="0.9" x2="0.9" y2="-0.9" gradientTransform="{murph_bez_mat}"><stop offset="0" stop-color="#ffffff"/><stop offset="0.28" stop-color="#cfd5df"/><stop offset="0.6" stop-color="#6a717e"/><stop offset="0.85" stop-color="#b4bcc8"/><stop offset="1" stop-color="#e2e7f0"/></linearGradient>
        <radialGradient id="murph-dial" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1.02" fx="-0.15" fy="0.16" gradientTransform="{murph_dial_mat}"><stop offset="0" stop-color="#2763ba"/><stop offset="0.32" stop-color="#1a4796"/><stop offset="0.62" stop-color="#0f295e"/><stop offset="0.85" stop-color="#08142e"/><stop offset="1" stop-color="#040812"/></radialGradient>
        <radialGradient id="murph-stardust" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="0.65" fx="-0.12" fy="0.12" gradientTransform="{murph_dial_mat}"><stop offset="0" stop-color="#7eb8ff" stop-opacity="0.14"/><stop offset="0.55" stop-color="#4a86e0" stop-opacity="0.06"/><stop offset="1" stop-color="#1a4796" stop-opacity="0"/></radialGradient>
        <linearGradient id="murph-crystal" x1="0" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#eef6ff" stop-opacity="0.24"/><stop offset="0.5" stop-color="#b0ceff" stop-opacity="0.08"/><stop offset="1" stop-color="#80b0ff" stop-opacity="0"/></linearGradient>''')

# ---------------------------------------------------------------- write the component
wall_top = proj((0, 0, DESK_D))[1]
defs_all = f'''
        <linearGradient id="wall" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#f3e8cd"/><stop offset="1" stop-color="#dccaa6"/></linearGradient>
        <linearGradient id="daylight" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="#fff8e6" stop-opacity="0.75"/><stop offset="1" stop-color="#fff8e6" stop-opacity="0"/></linearGradient>
        <linearGradient id="desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55555b"/><stop offset="1" stop-color="#34343a"/></linearGradient>
        <radialGradient id="deskpool" cx="0.12" cy="0.3" r="0.8"><stop offset="0" stop-color="#fff3d6" stop-opacity="0.16"/><stop offset="1" stop-color="#fff3d6" stop-opacity="0"/></radialGradient>
        <radialGradient id="matlight" cx="0.1" cy="0.2" r="0.9"><stop offset="0" stop-color="#fff6df" stop-opacity="0.32"/><stop offset="0.7" stop-color="#fff6df" stop-opacity="0"/><stop offset="1" stop-color="#3a2a14" stop-opacity="0.08"/></radialGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.16"/><stop offset="0.4" stop-color="#fff" stop-opacity="0.03"/><stop offset="1" stop-color="#fff" stop-opacity="0.08"/></linearGradient>
        <linearGradient id="screenglow" x1="0.5" y1="0" x2="0.5" y2="1"><stop offset="0" stop-color="#fff6e3" stop-opacity="0.01"/><stop offset="0.35" stop-color="#fff5e0" stop-opacity="0.03"/><stop offset="0.72" stop-color="#fff4dc" stop-opacity="0.065"/><stop offset="1" stop-color="#fff4dc" stop-opacity="0.03"/></linearGradient>
        <linearGradient id="night-beam-outer" x1="0.5" y1="0" x2="0.5" y2="1"><stop offset="0" stop-color="#ffefd4" stop-opacity="0.06"/><stop offset="0.22" stop-color="#ffefd4" stop-opacity="0.16"/><stop offset="0.56" stop-color="#ffe7c2" stop-opacity="0.095"/><stop offset="0.86" stop-color="#ffe0b2" stop-opacity="0.038"/><stop offset="1" stop-color="#ffe0b2" stop-opacity="0.008"/></linearGradient>
        <linearGradient id="night-beam-core" x1="0.5" y1="0" x2="0.5" y2="1"><stop offset="0" stop-color="#fff4df" stop-opacity="0.03"/><stop offset="0.26" stop-color="#fff2d8" stop-opacity="0.085"/><stop offset="0.68" stop-color="#ffead0" stop-opacity="0.035"/><stop offset="1" stop-color="#ffe5be" stop-opacity="0"/></linearGradient>
        <linearGradient id="night-deck-bounce" x1="0.5" y1="0" x2="0.5" y2="1"><stop offset="0" stop-color="#fff4df" stop-opacity="0.015"/><stop offset="0.32" stop-color="#fff3dc" stop-opacity="0.038"/><stop offset="0.68" stop-color="#fff1d8" stop-opacity="0.085"/><stop offset="0.93" stop-color="#ffeed2" stop-opacity="0.072"/><stop offset="1" stop-color="#ffeed2" stop-opacity="0.04"/></linearGradient>
        <linearGradient id="night-tp-sheen" x1="0.5" y1="0" x2="0.5" y2="1"><stop offset="0" stop-color="#fff4e0" stop-opacity="0.03"/><stop offset="0.44" stop-color="#fff4e0" stop-opacity="0.095"/><stop offset="0.86" stop-color="#ffeed4" stop-opacity="0.05"/><stop offset="1" stop-color="#ffeed4" stop-opacity="0.025"/></linearGradient>
        <linearGradient id="night-rim-catch" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff2da" stop-opacity="0"/><stop offset="0.15" stop-color="#fff2da" stop-opacity="0.22"/><stop offset="0.5" stop-color="#fff6e4" stop-opacity="0.30"/><stop offset="0.85" stop-color="#fff2da" stop-opacity="0.22"/><stop offset="1" stop-color="#fff2da" stop-opacity="0"/></linearGradient>
        {''.join(defs)}
        <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>
        <filter id="tight" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
        <filter id="wide" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="40"/></filter>'''

# physically directional screen light at dusk/night, parallel to the screen normal (-z, tilted slightly +y):
# - ZERO light behind the opaque aluminum display lid and ZERO wide sideways spill onto the watch or Mount Fuji
# - On the Space Black deck: low at the hinge (shadowed by bottom chin & steep grazing angle), rising smoothly
#   across the lower keyboard, Force Touch glass trackpad & front palm rest where the bright display reflects
# - Straight ahead of the laptop along -z: a smoothly feathered forward light corridor aligned with the laptop's
#   left & right perspective vanishing lines (parallel to the screen normal), peaking softly over the Great Wave
#   mat directly ahead of the laptop and decaying naturally with distance (1/r^2) toward the front desk edge
front_clip_y = proj((LX, base_y + FEET_H, LZ0))[1]
beam_outer_poly = [
    proj((LX - LW * 0.39, MT + 0.02, LZ0 - 0.2)),
    proj((LX + LW * 0.39, MT + 0.02, LZ0 - 0.2)),
    proj((LX + LW * 0.45, 0.02, -2.0)),
    proj((LX - LW * 0.45, 0.02, -2.0)),
]
beam_core_poly = [
    proj((LX - LW * 0.36, MT + 0.02, LZ0 - 0.5)),
    proj((LX + LW * 0.36, MT + 0.02, LZ0 - 0.5)),
    proj((LX + LW * 0.40, 0.02, 2.5)),
    proj((LX - LW * 0.40, 0.02, 2.5)),
]
deck_d = d([proj(p) for p in bt])
tp_d = d([proj(p) for p in tp_pts])
scr_d = d([proj(p) for p in scr])
tp_catch = [proj((LX - TP_W * 0.46, base_y + LT + 0.02, TP_CZ - TP_D / 2)), proj((LX + TP_W * 0.46, base_y + LT + 0.02, TP_CZ - TP_D / 2))]
glow_elements = [
    f'<defs><clipPath id="glow-forward"><rect x="0" y="{front_clip_y:.1f}" width="{W}" height="{H - front_clip_y:.1f}"/></clipPath></defs>',
    # forward directional light streaming straight ahead of the laptop along the screen normal (-z), feathered naturally
    f'<g clip-path="url(#glow-forward)">',
    f'<path d="{d(beam_outer_poly)}" fill="url(#night-beam-outer)" filter="url(#wide)"/>',
    f'<path d="{d(beam_core_poly)}" fill="url(#night-beam-core)" filter="url(#soft)"/>',
    '</g>',
    # subtle forward specular sheen across the Space Black aluminum deck & satin Force Touch trackpad
    f'<path d="{deck_d}" fill="url(#night-deck-bounce)"/>',
    f'<path d="{tp_d}" fill="url(#night-tp-sheen)"/>',
    # delicate forward-edge aluminum chamfer catchlights facing up toward the tilted display
    f'<path d="{d(left_front, False)}" fill="none" stroke="url(#night-rim-catch)" stroke-opacity="0.7" stroke-width="1.05" stroke-linecap="round"/>',
    f'<path d="{d(right_front, False)}" fill="none" stroke="url(#night-rim-catch)" stroke-opacity="0.7" stroke-width="1.05" stroke-linecap="round"/>',
    f'<path d="M{tp_catch[0][0]:.1f} {tp_catch[0][1]:.1f} L{tp_catch[1][0]:.1f} {tp_catch[1][1]:.1f}" stroke="url(#night-rim-catch)" stroke-opacity="0.55" stroke-width="0.85"/>',
    # soft tight luminous bloom right around the lit display rectangle (opacity <= 0.2 per scene.test.js)
    f'<path d="{scr_d}" fill="#fff1d6" opacity="0.10" filter="url(#soft)"/>',
] + screen_parts + backlight_parts

layers = []
for i in range(6):
    layers.append(f'    <div class="drift" data-depth="{i}"><svg class="layer" data-depth="{i}" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">\n      ' + '\n      '.join(out[i]) + '\n    </svg></div>')
    if i == 1:
        layers.append('    <div class="haze"></div>')
# the hour's light over the whole desk, then what stays lit at night: the
# laptop's screen and the directional light it casts forward (on the laptop's depth, so it moves with it)
layers.append('    <div class="light"></div>')
layers.append(f'    <div class="drift" data-depth="4"><svg class="layer glow" data-depth="4" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">\n      '
              + '\n      '.join(glow_elements) + '\n    </svg></div>')

vue = f'''<template>
  <!-- His desk, drawn from his photo: the cream wall with daylight from the
       left, the white tower with its glass side, the Great Wave off Kanagawa
       desk pad, the space black MacBook Pro (its screen showing a page), the
       Logitech MX Master 3S, and the Hamilton Murph 38 blue dial on its black
       leather strap.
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
