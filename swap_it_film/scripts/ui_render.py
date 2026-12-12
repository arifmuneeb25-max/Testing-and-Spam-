"""OpenArt Swap It motion graphic: 1080x1920, 24 fps, 144 frames.
usage: python3 -I scripts/render.py stills | render"""
import sys, os, json, math, subprocess
import numpy as np, cairo
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter

OUTDIR = '/home/user/Testing-and-Spam-/openart_swapit_mg'
LD = f'{OUTDIR}/layers'
W, H, FPS, NF = 1080, 1920, 24, 144
META = json.load(open(f'{LD}/layers.json'))
PINK = (250 / 255, 35 / 255, 193 / 255)
BG = np.array([14, 15, 19], np.float32) / 255           # #0E0F13
FONT = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Regular.otf', 29.5)
PROMPT = 'Replace the marked area with attached'
TXT_COL = (237, 238, 240, 255)


# ---------------- easing ----------------
def clamp01(x): return max(0.0, min(1.0, x))
def ease(x):                       # cubic ease-in-out, no overshoot
    x = clamp01(x); return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2
def ramp(f, a, b): return ease((f - a) / (b - a)) if b > a else float(f >= b)
def lerp(a, b, t): return a + (b - a) * t


# ---------------- layers ----------------
PAD = 4
class Layer:
    def __init__(self, name, img=None):
        im = img if img is not None else Image.open(f'{LD}/{name}.png').convert('RGBA')
        m = META.get(name, {'x': 0, 'y': 0})
        self.wx, self.wy = m['x'] - PAD, m['y'] - PAD
        big = Image.new('RGBA', (im.width + 2 * PAD, im.height + 2 * PAD), (0, 0, 0, 0)); big.paste(im, (PAD, PAD))
        self.img = big.convert('RGBa')
        self.w, self.h = big.size
        self.shadow = None

    def make_shadow(self, sigma=22, op=0.55):
        a = np.asarray(self.img)[..., 3].astype(np.float32) / 255
        p = int(sigma * 3)
        aa = np.pad(a, p)
        s = gaussian_filter(aa, sigma) * op
        rgba = np.zeros(s.shape + (4,), np.uint8); rgba[..., 3] = (s * 255).astype(np.uint8)
        sh = Layer.__new__(Layer)
        sh.img = Image.fromarray(rgba, 'RGBa'); sh.w, sh.h = sh.img.size
        sh.wx, sh.wy = self.wx - p, self.wy - p + 18     # soft drop, 18 source px down
        self.shadow = sh
        return self


def composite(canvas, img_RGBa, sx, sy, s, opacity=1.0):
    """draw premultiplied PIL image with top-left at screen (sx,sy) and scale s (<=1)"""
    if opacity <= 0.001: return
    w, h = img_RGBa.size
    ox0, oy0 = math.ceil(sx), math.ceil(sy)
    ox1, oy1 = math.floor(sx + w * s), math.floor(sy + h * s)
    cx0, cy0, cx1, cy1 = max(ox0, 0), max(oy0, 0), min(ox1, W), min(oy1, H)
    if cx1 <= cx0 or cy1 <= cy0: return
    box = ((cx0 - sx) / s, (cy0 - sy) / s, (cx1 - sx) / s, (cy1 - sy) / s)
    if abs(s - 1) < 1e-6 and abs(sx - round(sx)) < 1e-6 and abs(sy - round(sy)) < 1e-6:
        r = img_RGBa.crop(tuple(int(round(v)) for v in box))            # exact 1:1, untouched pixels
    else:
        r = img_RGBa.resize((cx1 - cx0, cy1 - cy0), Image.LANCZOS, box=box)
    a = np.asarray(r).astype(np.float32) / 255 * opacity
    dst = canvas[cy0:cy1, cx0:cx1]
    dst[:] = a[..., :3] + dst * (1 - a[..., 3:4])


class Cam:
    def __init__(self, s, cx, cy): self.s, self.cx, self.cy = s, cx, cy
    def to_screen(self, x, y): return (540 + (x - self.cx) * self.s, 960 + (y - self.cy) * self.s)


def draw_world(canvas, L, cam, dx=0, dy=0, opacity=1.0, lscale=1.0, shadow=True, img=None):
    """layer at its world position (+offset), camera transform, optional scale about the layer centre"""
    s = cam.s * lscale
    im = img if img is not None else L.img
    if lscale == 1.0:
        X, Y = cam.to_screen(L.wx + dx, L.wy + dy)
    else:
        cxw, cyw = L.wx + L.w / 2 + dx, L.wy + L.h / 2 + dy
        Xc, Yc = cam.to_screen(cxw, cyw); X, Y = Xc - L.w / 2 * s, Yc - L.h / 2 * s
    if shadow and L.shadow is not None:
        sh = L.shadow
        composite(canvas, sh.img, X + (sh.wx - L.wx) * s, Y + (sh.wy - L.wy) * s, s, opacity)
    composite(canvas, im, X, Y, s, opacity)


# ---------------- vector helpers (cairo) ----------------
def cairo_layer(w, h, fn):
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h)
    ctx = cairo.Context(surf); ctx.set_antialias(cairo.ANTIALIAS_BEST)
    fn(ctx)
    buf = np.ndarray((h, w, 4), np.uint8, surf.get_data(), strides=(surf.get_stride(), 4, 1))
    bgra = buf.copy()
    return bgra[..., [2, 1, 0, 3]]                               # premultiplied RGBA


def rr_path(ctx, x, y, w, h, r):
    ctx.new_sub_path()
    ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0); ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi); ctx.arc(x + r, y + r, r, math.pi, 1.5 * math.pi)
    ctx.close_path()


def blit_premul(canvas, rgba_u8, x0, y0, opacity=1.0):
    h, w = rgba_u8.shape[:2]
    cx0, cy0, cx1, cy1 = max(x0, 0), max(y0, 0), min(x0 + w, W), min(y0 + h, H)
    if cx1 <= cx0 or cy1 <= cy0: return
    a = rgba_u8[cy0 - y0:cy1 - y0, cx0 - x0:cx1 - x0].astype(np.float32) / 255 * opacity
    dst = canvas[cy0:cy1, cx0:cx1]; dst[:] = a[..., :3] + dst * (1 - a[..., 3:4])


# highlight border (Swap It row), drawn at source scale, as a world-space layer
HL = META['_highlight']; HR = HL['radius']
SX0, SY0, SX1, SY1 = HL['swapIt']
def highlight_img(progress, bright):
    w, h = SX1 - SX0 + 1, SY1 - SY0 + 1
    pad = 6
    def fn(ctx):
        if bright > 0:
            rr_path(ctx, pad + 2, pad + 2, w - 4, h - 4, HR - 2); ctx.set_source_rgba(1, 1, 1, bright); ctx.fill()
        if progress > 0:
            ctx.set_line_width(4.0)
            rr_path(ctx, pad + 2, pad + 2, w - 4, h - 4, HR - 2)
            per = 2 * (w - 4 + h - 4) - (8 - 2 * math.pi) * (HR - 2)
            ctx.set_dash([per * progress, per * 2], 0)
            ctx.set_source_rgb(*PINK); ctx.stroke()
    arr = cairo_layer(w + 2 * pad, h + 2 * pad, fn)
    L = Layer.__new__(Layer); L.img = Image.fromarray(arr, 'RGBa'); L.w, L.h = L.img.size
    L.wx, L.wy = SX0 - pad, SY0 - pad; L.shadow = None
    return L


def rect_overlay(x0, y0, x1, y1, r, alpha):
    w, h = x1 - x0, y1 - y0
    arr = cairo_layer(w + 4, h + 4, lambda c: (rr_path(c, 2, 2, w, h, r), c.set_source_rgba(1, 1, 1, alpha), c.fill()))
    L = Layer.__new__(Layer); L.img = Image.fromarray(arr, 'RGBa'); L.w, L.h = L.img.size
    L.wx, L.wy = x0 - 2, y0 - 2; L.shadow = None
    return L


# cursor sprites (screen space)
ARROW = [(0, 0), (0, 31), (7.4, 24.2), (12.6, 35.6), (17.6, 33.4), (12.6, 22.4), (22.4, 22.4)]
def cursor_sprite(kind, scale=1.0, op=1.0):
    k = 1.32 * scale
    S_ = 96
    o = 24                       # tip offset inside sprite
    def fn(ctx):
        if kind == 'arrow':
            ctx.move_to(o + ARROW[0][0] * k, o + ARROW[0][1] * k)
            for px, py in ARROW[1:]: ctx.line_to(o + px * k, o + py * k)
            ctx.close_path()
            ctx.set_source_rgb(1, 1, 1); ctx.fill_preserve()
            ctx.set_line_join(cairo.LINE_JOIN_ROUND); ctx.set_line_width(1.6); ctx.set_source_rgb(0.08, 0.08, 0.10); ctx.stroke()
        else:
            r = 15 * scale
            ctx.arc(o, o, r, 0, 2 * math.pi); ctx.set_source_rgba(1, 1, 1, 0.28); ctx.fill_preserve()
            ctx.set_line_width(2.6); ctx.set_source_rgba(1, 1, 1, 1); ctx.stroke_preserve()
            ctx.arc(o, o, r + 1.9, 0, 2 * math.pi); ctx.set_line_width(1.1); ctx.set_source_rgba(0.08, 0.08, 0.1, 0.9); ctx.stroke()
    arr = cairo_layer(S_, S_, fn).astype(np.float32)
    # soft shadow from alpha
    sh = gaussian_filter(arr[..., 3], 3.2) * 0.38
    sh = np.roll(np.roll(sh, 3, 0), 1, 1)
    out = np.zeros_like(arr); out[..., 3] = sh
    a = arr[..., 3:4] / 255
    out[..., :3] = arr[..., :3] + out[..., :3] * (1 - a); out[..., 3] = arr[..., 3] + sh * (1 - a[..., 0])
    return (np.clip(out * op, 0, 255)).astype(np.uint8), o


def ripple(canvas, x, y, k):          # k = frames since click, 0..7
    if not 0 <= k < 8: return
    t = (k + 1) / 8
    r = 9 + 38 * (1 - (1 - t) ** 3)
    a = 0.85 * (1 - t) ** 1.4
    S_ = 120
    arr = cairo_layer(S_, S_, lambda c: (c.arc(S_ / 2, S_ / 2, r, 0, 2 * math.pi), c.set_line_width(2.4),
                                         c.set_source_rgba(*PINK, a), c.stroke()))
    blit_premul(canvas, arr, int(round(x - S_ / 2)), int(round(y - S_ / 2)))


# ---------------- background ----------------
def background(f):
    t = f / FPS
    h, w = 240, 135
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    def blob(cx, cy, rad, col, amp):
        g = np.exp(-(((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * rad ** 2)))
        return g[..., None] * np.array(col, np.float32)[None, None] * amp
    g = blob(w * (0.25 + 0.06 * math.sin(t * 0.55)), h * (0.28 + 0.04 * math.cos(t * 0.4)), 46, (250, 35, 193), 0.050 / 255)
    g += blob(w * (0.78 + 0.05 * math.cos(t * 0.45)), h * (0.74 + 0.05 * math.sin(t * 0.5)), 54, (124, 58, 237), 0.060 / 255)
    up = np.asarray(Image.fromarray((g * 255 * 4).clip(0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)).astype(np.float32) / 255 / 4
    rng = np.random.default_rng(int(f * 100))
    return BG[None, None] + up + (rng.random((H, W, 1), np.float32) - 0.5) / 255


# ---------------- load ----------------
L_logo = Layer('s1_logo_openart')
L_panel = Layer('s1_tools_panel_clean').make_shadow()
L_title = Layer('s2_title_card').make_shadow()
L_player = Layer('s2_player_panel_base').make_shadow()
L_pop = Layer('s2_brush_popover').make_shadow(sigma=12, op=0.45)
L_hint = Layer('s2_hint_text')
L_pill = Layer('s3_add_selection_pill').make_shadow(sigma=10, op=0.4)
L_swap = Layer('s3_swap_with_card').make_shadow()
L_prompt_blank = Image.open(f'{LD}/s3_prompt_card_blank.png').convert('RGBA')
L_prompt = Layer('s3_prompt_card_blank').make_shadow()
L_chip = Layer('s3_image1_chip')
SEL = Image.open(f'{LD}/s3_selection_overlay.png').convert('RGBA')
SEL_np = np.asarray(SEL).astype(np.float32)
T_FIELD = np.load('work/reveal_T.npy')
PATH = np.load('work/brush_path.npy')            # x, y, arc
SELX, SELY = META['s3_selection_overlay']['x'], META['s3_selection_overlay']['y']
PT = META['_prompt_text']; BTN = (69, 870, 147, 947)
ADD = META['_add_button_world']
BB = FONT.getbbox(PROMPT)
TEXT_X, TEXT_TOP = PT['x0'], PT['top']           # same position as the original line (shot-3 coords)
QY = META['s3_prompt_card_blank']['y'] - 349      # prompt card top in shot-3 coords
CHIP_W = META['s3_image1_chip']['w']

# ---------------- timeline ----------------
F_CLICK1, F_CLICK2, F_CLICK3 = 24, 48, 84
F_PAINT0, F_PAINT1 = 62.4, 79.2
F_TYPE0, F_TYPE1 = 4.3 * FPS, 5.3 * FPS
F_CHIP = 5.4 * FPS

def cam1(f):
    s = lerp(0.925, 0.962, ease(f / 35))
    cx, cy = 540, 1238
    if f > 36:                                   # push into the Swap It row
        k = ramp(f, 36, 45)
        s = lerp(0.962, 1.0, k); cx = lerp(540, 540, k); cy = lerp(1238, 1262, k)
    return Cam(s, cx, cy)

def cam2(f):
    a = (0.87, 540, 985.5); b = (1.0, 540, 1177); c = (0.86, 540, 1428); d = (0.885, 540, 1440)
    if f < 57: p = a
    elif f < 72: k = ramp(f, 57, 72); p = tuple(lerp(x, y, k) for x, y in zip(a, b))
    elif f < 94: p = b
    elif f < 114: k = ramp(f, 94, 114); p = tuple(lerp(x, y, k) for x, y in zip(b, c))
    else: k = ramp(f, 114, 143); p = tuple(lerp(x, y, k) for x, y in zip(c, d))
    return Cam(*p)

ROW_CLICK = (430, 1262)                           # on the Swap It row (shot-1 world)
BRUSH_C = ((BTN[0] + BTN[2]) / 2, (BTN[1] + BTN[3]) / 2)

def path_at(p):
    i = np.searchsorted(PATH[:, 2], clamp01(p)); i = min(max(i, 0), len(PATH) - 1)
    return PATH[i, 0], PATH[i, 1]

def cursor_state(f):
    """returns (x, y, kind, scale, opacity)"""
    c1, c2 = cam1(f), cam2(f)
    row_s = cam1(min(f, 30)).to_screen(*ROW_CLICK)
    if f < 2: return (1180, 2080, 'arrow', 1, 1)
    if f <= 20:
        k = ramp(f, 2, 20)
        p0, p2 = np.array([1180., 2080.]), np.array(cam1(f).to_screen(*ROW_CLICK))
        p1 = np.array([980., 1480.])
        q = (1 - k) ** 2 * p0 + 2 * (1 - k) * k * p1 + k ** 2 * p2
        return (q[0], q[1], 'arrow', 1, 1)
    if f < 34: x, y = cam1(min(f, 35)).to_screen(*ROW_CLICK); return (x, y, 'arrow', 1, 1)
    if f < 46:
        k = ramp(f, 34, 46); a = cam1(34).to_screen(*ROW_CLICK); b = c2.to_screen(*BRUSH_C)
        return (lerp(a[0], b[0], k), lerp(a[1], b[1], k), 'arrow', 1, 1)
    if f < 54: x, y = c2.to_screen(*BRUSH_C); return (x, y, 'arrow', 1, 1)
    if f < F_PAINT0:
        k = ramp(f, 54, 62); a = cam2(54).to_screen(*BRUSH_C); b = c2.to_screen(*path_at(0))
        x, y = lerp(a[0], b[0], k), lerp(a[1], b[1], k)
        return (x, y, 'morph_to_dot', ramp(f, 56, 61), 1)
    if f <= F_PAINT1:
        p = ease((f - F_PAINT0) / (F_PAINT1 - F_PAINT0)); x, y = c2.to_screen(*path_at(p)); return (x, y, 'dot', 1, 1)
    if f < 82:
        k = ramp(f, F_PAINT1, 82); a = c2.to_screen(*path_at(1)); b = c2.to_screen(ADD[0] - 8, ADD[1] - 4)
        return (lerp(a[0], b[0], k), lerp(a[1], b[1], k), 'morph_to_arrow', ramp(f, 79.5, 81.5), 1)
    if f < 88: x, y = c2.to_screen(ADD[0] - 8, ADD[1] - 4); return (x, y, 'arrow', 1, 1)
    k = ramp(f, 88, 100); x, y = c2.to_screen(ADD[0] - 8, ADD[1] - 4)
    return (x + 40 * k, y + 70 * k, 'arrow', 1, 1 - k)


def draw_cursor(canvas, f):
    x, y, kind, k, op = cursor_state(f)
    if op <= 0.01: return
    click = None
    for cf in (F_CLICK1, F_CLICK2, F_CLICK3):
        if 0 <= f - cf < 8: click = f - cf
    sc = 0.9 if (click is not None and click < 3) else 1.0
    if click is not None: ripple(canvas, x, y, click)
    if kind == 'arrow':
        spr, o = cursor_sprite('arrow', sc, op); blit_premul(canvas, spr, int(round(x - o)), int(round(y - o)))
    elif kind == 'dot':
        spr, o = cursor_sprite('dot', 1, op); blit_premul(canvas, spr, int(round(x - o)), int(round(y - o)))
    else:
        to_dot = kind == 'morph_to_dot'
        a_op = (1 - k) if to_dot else k
        d_op = k if to_dot else (1 - k)
        if a_op > 0.01:
            spr, o = cursor_sprite('arrow', lerp(1, 0.7, 1 - a_op), a_op * op); blit_premul(canvas, spr, int(round(x - o)), int(round(y - o)))
        if d_op > 0.01:
            spr, o = cursor_sprite('dot', lerp(0.6, 1, d_op), d_op * op); blit_premul(canvas, spr, int(round(x - o)), int(round(y - o)))


def selection_img(f):
    if f < F_PAINT0: return None
    p = ease((f - F_PAINT0) / (F_PAINT1 - F_PAINT0))
    band = 0.07
    rv = np.clip((p * (1 + band) - T_FIELD) / band, 0, 1)
    rv = rv * rv * (3 - 2 * rv)
    a = SEL_np.copy(); a[..., 3] *= rv
    im = Image.fromarray(a.astype(np.uint8), 'RGBA')
    L = Layer.__new__(Layer); big = Image.new('RGBA', (im.width + 2 * PAD, im.height + 2 * PAD), (0, 0, 0, 0)); big.paste(im, (PAD, PAD))
    L.img = big.convert('RGBa'); L.w, L.h = L.img.size; L.wx, L.wy = SELX - PAD, SELY - PAD; L.shadow = None
    return L


def prompt_img(f):
    n = 0
    if f >= F_TYPE0: n = min(len(PROMPT), int((f - F_TYPE0) / (F_TYPE1 - F_TYPE0) * len(PROMPT)) + 1)
    im = L_prompt_blank.copy(); d = ImageDraw.Draw(im)
    lx = TEXT_X - 20; ly = TEXT_TOP - QY
    if n: d.text((lx - BB[0], ly - BB[1]), PROMPT[:n], font=FONT, fill=TXT_COL)
    end = lx + (FONT.getbbox(PROMPT[:n])[2] - BB[0] if n else 0)
    chip_on = f >= F_CHIP + 1.5
    typing = F_TYPE0 - 2 <= f <= F_TYPE1 + 3
    blink_on = typing or ((int(f - F_TYPE1) // 12) % 2 == 0)
    caret_x = end + 3
    if chip_on: caret_x = end + PT['chip_gap'] + CHIP_W + 4
    if f >= F_TYPE0 - 2 and blink_on:
        d.rectangle([caret_x, ly - 3, caret_x + 1, ly + 33], fill=TXT_COL)
    big = Image.new('RGBA', (im.width + 2 * PAD, im.height + 2 * PAD), (0, 0, 0, 0)); big.paste(im, (PAD, PAD))
    return big.convert('RGBa'), end


def frame(f):
    cv = background(f)
    c1, c2 = cam1(f), cam2(f)
    # ---------- scene 1 ----------
    s1_op = 1 - ramp(f, 36, 43)
    if s1_op > 0.001:
        draw_world(cv, L_logo, c1, opacity=s1_op, shadow=False)
        draw_world(cv, L_panel, c1, opacity=s1_op)
        if f >= F_CLICK1:
            hl = highlight_img(clamp01((f - F_CLICK1 + 1) / 6), 0.055 * ramp(f, F_CLICK1, F_CLICK1 + 6))
            draw_world(cv, hl, c1, opacity=s1_op, shadow=False)
    if f < 36: return cv
    # ---------- title card morph (row -> title) ----------
    k = ramp(f, 36, 46)
    r0x, r0y = cam1(36).to_screen(SX0, SY0); r0s = (SX1 - SX0) * cam1(36).s / L_title.w
    t_x, t_y = c2.to_screen(L_title.wx, L_title.wy); t_s = c2.s
    if f < 46:
        sx, sy, ss = lerp(r0x, t_x, k), lerp(r0y, t_y, k), lerp(r0s, t_s, k)
        op = ramp(f, 36, 41)
        sh = L_title.shadow
        composite(cv, sh.img, sx + (sh.wx - L_title.wx) * ss, sy + (sh.wy - L_title.wy) * ss, ss, op)
        composite(cv, L_title.img, sx, sy, ss, op)
    else:
        draw_world(cv, L_title, c2)
    # ---------- player panel ----------
    p_op = ramp(f, 40, 48); p_dy = 50 * (1 - ramp(f, 40, 48))
    draw_world(cv, L_player, c2, dy=p_dy, opacity=p_op)
    if f >= F_CLICK2:
        br = 0.10 * ramp(f, F_CLICK2, F_CLICK2 + 2) * (1 - ramp(f, 58, 66))
        if br > 0: draw_world(cv, rect_overlay(*BTN, 16, br), c2, dy=p_dy, shadow=False)
    sel = selection_img(f)
    if sel is not None: draw_world(cv, sel, c2, shadow=False)
    pop_op = p_op * (1 - ramp(f, 58, 61))
    draw_world(cv, L_pop, c2, dy=p_dy, opacity=pop_op)
    hint_op = ramp(f, 44, 50) * (1 - ramp(f, 74, 79))
    draw_world(cv, L_hint, c2, dy=p_dy, opacity=hint_op, shadow=False)
    if f >= 76:
        k = ramp(f, 76, 82)
        draw_world(cv, L_pill, c2, dy=60 * (1 - k), opacity=k)
    # ---------- scene 4 cards ----------
    if f >= 97:
        k = ramp(f, 97, 107); draw_world(cv, L_swap, c2, dy=110 * (1 - k), opacity=k)
    if f >= 101:
        k = ramp(f, 101, 111)
        img, end = prompt_img(f)
        draw_world(cv, L_prompt, c2, dy=110 * (1 - k), opacity=k, img=img)
        if f >= F_CHIP - 0.6:
            kk = ramp(f, F_CHIP - 0.6, F_CHIP + 6)
            chip_dx = (end + 20 + PT['chip_gap'] - 2) - META['s3_image1_chip']['x']
            draw_world(cv, L_chip, c2, dx=chip_dx, dy=110 * (1 - k), opacity=ramp(f, F_CHIP - 0.6, F_CHIP + 3), lscale=lerp(0.8, 1.0, kk), shadow=False)
    return cv


def frame_u8(f):
    cv = frame(f)
    draw_cursor(cv, f)
    return (np.clip(cv, 0, 1) * 255 + 0.5).astype(np.uint8)


if __name__ == '__main__':
    mode = sys.argv[1]
    if mode == 'stills':
        os.makedirs('work/stills', exist_ok=True)
        for t in [float(x) for x in (sys.argv[2:] or [0.5, 1.0, 1.7, 2.0, 3.0, 3.5, 4.8, 5.8])]:
            f = int(round(t * FPS))
            Image.fromarray(frame_u8(f)).save(f'work/stills/t{t:.2f}_f{f:03d}.png')
            print('still', t, f)
    elif mode == 'render':
        tmp = 'work/video_only.mp4'
        enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                                '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p',
                                '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '16', '-tune', 'animation',
                                '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', tmp],
                               stdin=subprocess.PIPE)
        for f in range(NF):
            enc.stdin.write(frame_u8(f).tobytes())
            if f % 24 == 0: print('frame', f, flush=True)
        enc.stdin.close(); enc.wait()
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-i', 'work/sfx_mix.wav', '-map', '0:v', '-map', '1:a',
                        '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', '-shortest',
                        f'{OUTDIR}/OpenArt_SwapIt_UI_motion_9x16_1080x1920_24fps.mp4'], check=True)
        print('done')
