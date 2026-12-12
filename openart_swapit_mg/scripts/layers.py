"""Cut every UI layer out of the three OpenArt screenshots (sources are read only).
Writes RGBA PNGs at 100% source pixels + layers.json (world positions) + selection data."""
import json, os
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

OUT = '/home/user/Testing-and-Spam-/openart_swapit_mg/layers'
WORK = 'work'
os.makedirs(OUT, exist_ok=True)
S = {i: np.asarray(Image.open(f'src/shot{i}.png').convert('RGB')).astype(np.float32) for i in (1, 2, 3)}
DY = 349                      # shot3 y + DY = shot2 (world) y, measured: zero residual
PAGE = np.array([9, 10, 10.])
CARD = np.array([26, 28, 30.])
META = {}


def rr_alpha(w, h, r, ss=4):
    """anti-aliased rounded-rect alpha (w x h), corner radius r (float px)"""
    im = Image.new('L', (w * ss, h * ss), 0)
    ImageDraw.Draw(im).rounded_rectangle([0, 0, w * ss - 1, h * ss - 1], radius=r * ss, fill=255)
    return np.asarray(im.resize((w, h), Image.LANCZOS)).astype(np.float32) / 255


def fit_radius(a, x0, y0, bg, tol=8, corner='tl', n=60):
    """fit corner radius from first non-background column per row"""
    best = None
    rows = []
    for dy in range(n):
        y = y0 + dy if corner in ('tl', 'tr') else y0 - dy
        line = a[y]
        if corner in ('tl', 'bl'):
            seg = line[x0:x0 + 90]; d = np.abs(seg - bg).sum(1) > tol; xs = np.where(d)[0]
            rows.append(xs.min() if len(xs) else 90)
        else:
            seg = line[x0 - 89:x0 + 1][::-1]; d = np.abs(seg - bg).sum(1) > tol; xs = np.where(d)[0]
            rows.append(xs.min() if len(xs) else 90)
    rows = np.array(rows, float)
    for r in np.arange(8, 60, 0.5):
        dyc = np.arange(n) + 0.5
        pred = np.where(dyc < r, r - np.sqrt(np.maximum(0, r * r - (r - dyc) ** 2)), 0)
        err = np.abs(pred[:int(r)] - rows[:int(r)]).mean() if r >= 1 else 1e9
        if best is None or err < best[0]:
            best = (err, r)
    return best[1]


def save(name, rgb, alpha, world_xy, scene, note=''):
    rgba = np.dstack([np.clip(rgb, 0, 255), np.clip(alpha, 0, 1) * 255]).astype(np.uint8)
    Image.fromarray(rgba, 'RGBA').save(f'{OUT}/{name}.png')
    META[name] = dict(x=int(world_xy[0]), y=int(world_xy[1]), w=rgba.shape[1], h=rgba.shape[0], scene=scene, note=note)


def card(shot, x0, y0, x1, y1, r, flat_top=False):
    rgb = S[shot][y0:y1 + 1, x0:x1 + 1].copy()
    h, w = rgb.shape[:2]
    a = rr_alpha(w, h, r)
    if flat_top:
        a[:h // 2] = np.maximum(a[:h // 2], rr_alpha(w, h, r)[h // 2:h // 2 + 1].max(0) * 0 + 1)
        a[:h // 2, :] = 1.0
        side = rr_alpha(w, h * 2, r)[h:, :]                       # bottom corners only
        a[h // 2:] = side[h // 2:]
    return rgb, a


# ---------------- SHOT 1 ----------------
a1 = S[1]
# logo: luminance key of the dimmed grey logo on the header (#09090A)
lx0, ly0, lx1, ly1 = 98, 328, 330, 380
reg = a1[ly0:ly1, lx0:lx1]
L = reg.mean(2)
bgL, fgL = 9.3, np.percentile(L, 99.7)
alpha = np.clip((L - bgL) / (fgL - bgL), 0, 1)
col = np.ones_like(reg) * reg[alpha > 0.95].mean(0)
save('s1_logo_openart', col, alpha, (lx0, ly0), 1, 'from SHOT 1 (dimmed by the modal overlay)')
# alternate: undimmed white logo from SHOT 2 (same position)
reg2 = S[2][ly0:ly1, lx0:lx1]; L2 = reg2.mean(2); fg2 = np.percentile(L2, 99.7)
a2l = np.clip((L2 - bgL) / (fg2 - bgL), 0, 1)
save('alt_s2_logo_openart_white', np.ones_like(reg2) * reg2[a2l > 0.95].mean(0), a2l, (lx0, ly0), 0, 'alternate, not used')

# tools panel
PX0, PY0, PX1, PY1 = 44, 561, 1036, 2140
r_panel = fit_radius(a1, PX0, PY1, np.array([12, 12, 14.]), corner='bl', tol=10)
rgb, a = card(1, PX0, PY0, PX1, PY1, r_panel)
save('s1_tools_panel_original', rgb, a, (PX0, PY0), 0, 'with the original pink highlight on Text to Video')
# paint out the pink highlight ring on Text to Video (outer 64..1015 x 768..957, 4 px + AA)
pink = np.array([250, 35, 193.])
HB = (64, 768, 1015, 957)
r_hl = fit_radius(a1, HB[0], HB[1], np.array([23, 24, 26.]), corner='tl', tol=60, n=40)
ring_o = np.zeros(a1.shape[:2], np.float32)
w_, h_ = HB[2] - HB[0] + 1, HB[3] - HB[1] + 1
outer = rr_alpha(w_ + 4, h_ + 4, r_hl + 2)
inner = np.zeros_like(outer); inn = rr_alpha(w_ - 12, h_ - 12, max(r_hl - 6, 1)); inner[8:8 + inn.shape[0], 8:8 + inn.shape[1]] = inn
ring = np.clip(outer - inner, 0, 1)
fill = np.array([23, 24, 26.])
clean = a1.copy()
sub = clean[HB[1] - 2:HB[3] + 3, HB[0] - 2:HB[2] + 3]
sub[:] = sub * (1 - ring[..., None]) + fill * ring[..., None]
rgb_c = clean[PY0:PY1 + 1, PX0:PX1 + 1]
save('s1_tools_panel_clean', rgb_c, a, (PX0, PY0), 1, 'pink highlight painted out with the row background')
resid = np.abs(clean[HB[1] - 2:HB[3] + 3, HB[0] - 2:HB[2] + 3] - pink).sum(2) < 120
META['_highlight'] = dict(pink='#FA23C1', stroke=4, radius=float(r_hl), textToVideo=HB,
                          swapIt=(HB[0], HB[1] + 400, HB[2], HB[3] + 400), residual_pink_px=int(resid.sum()))

# ---------------- SHOT 2 ----------------
a2 = S[2]
# title card, floating assets button removed by un-blending its translucent disc
TX0, TY0, TX1, TY1 = 20, 410, 1060, 565
r_title = fit_radius(a2, TX0, TY1, PAGE, corner='bl')
t = a2[TY0:TY1 + 1, TX0:TX1 + 1].copy()
h, w = t.shape[:2]
yy, xx = np.mgrid[0:h, 0:w]
# rebuild the right end (under the floating button) row by row from the clean gradient to its left
xa, xb, xs_ = 820, 900, 905              # fit band (title-local) and first rebuilt column
xsamp = np.arange(xa, xb)
t2 = t.copy()
for y_ in range(h):
    row = t[y_, xa:xb]
    sl = np.polyfit(xsamp, row, 1)                      # per-channel linear trend
    xr = np.arange(xs_, w)
    t2[y_, xs_:] = (np.outer(xr, sl[0]) + sl[1])
# feather the seam over 12 px
fw = 12
wgt = np.clip((np.arange(w) - (xs_ - fw)) / fw, 0, 1)[None, :, None]
t2 = t * (1 - wgt) + t2 * wgt
save('s2_title_card', t2, rr_alpha(w, h, r_title), (TX0, TY0), 2, 'floating assets button removed')

# player panel ("Video" card)
VX0, VY0, VX1, VY1 = 20, 605, 1060, 1561
r_video = fit_radius(a2, VX0, VY1, PAGE, corner='bl')
rgb_v, a_v = card(2, VX0, VY0, VX1, VY1, r_video)
save('s2_player_panel_original', rgb_v, a_v, (VX0, VY0), 0, 'as captured: popover open, hint text')

# popover
PO = (171, 853, 632, 963)
r_pop = fit_radius(a2, PO[0], PO[3], np.array([4, 4, 8.]), corner='bl', tol=60, n=30)
r_pop = float(np.clip(r_pop, 14, 26))
pop_rgb = a2[PO[1]:PO[3] + 1, PO[0]:PO[2] + 1]
save('s2_brush_popover', pop_rgb, rr_alpha(pop_rgb.shape[1], pop_rgb.shape[0], r_pop), (PO[0], PO[1]), 2)

# hint text "Pause, then double-click or brush an object." on flat card bg
band = a2[1440:1545, 40:1040]
m = np.abs(band - CARD).sum(2) > 10
ys, xs = np.where(m)
HX0, HY0, HX1, HY1 = xs.min() + 40 - 6, ys.min() + 1440 - 6, xs.max() + 40 + 6, ys.max() + 1440 + 6
hint = a2[HY0:HY1 + 1, HX0:HX1 + 1]
save('s2_hint_text', hint, np.ones(hint.shape[:2]), (HX0, HY0), 2, 'opaque on card colour #1A1C1E')

# ---------------- selection (SHOT 3 aligned onto SHOT 2) ----------------
a3 = S[3]
X0, X1, Y0, Y1 = 164, 1027, 814, 1362          # video frame, world
s2v = a2[Y0:Y1, X0:X1]; s3v = a3[Y0 - DY:Y1 - DY, X0:X1]
H, W = s3v.shape[:2]
D = np.abs(s3v - s2v).sum(2)
popm = np.zeros((H, W), bool); popm[PO[1] - Y0 - 2:PO[3] - Y0 + 3, PO[0] - X0 - 2:PO[2] - X0 + 3] = True
fold = np.zeros((H, W), bool); fold[:110, 940 - X0:] = True
R, G, B = s3v[..., 0], s3v[..., 1], s3v[..., 2]
dm = np.sqrt(((s3v - pink) ** 2).sum(2))
core = dm < 75
outline = ndi.binary_dilation(core, iterations=1)
lab, n = ndi.label(~outline)
tinted = np.zeros((H, W), bool)
purp = (R + B) / 2 - G
for k_ in range(1, n + 1):
    mm = lab == k_
    if mm.sum() < 30:
        continue
    vis = mm & ~popm & ~fold
    t_ = ((D[vis] > 12).mean() > 0.5) if vis.sum() > 40 else ((purp[mm] > 25).mean() > 0.5)
    if t_:
        tinted |= mm
sel = ndi.binary_closing(tinted | outline, iterations=1)
sel_a = ndi.gaussian_filter(ndi.binary_dilation(sel, iterations=1).astype(np.float32), 0.6)
sel_a[fold] = 0
# tint model fit (outside popover): s3 = a*s2 + b per channel
fitm = tinted & ~popm & ~fold & ~ndi.binary_dilation(outline, iterations=3)
coef = []
for c in range(3):
    A_ = np.vstack([s2v[fitm][:, c], np.ones(fitm.sum())]).T
    coef.append(np.linalg.lstsq(A_, s3v[fitm][:, c], rcond=None)[0])
coef = np.array(coef)
pred = s2v[fitm] * coef[:, 0] + coef[:, 1]
fit_err = float(np.abs(pred - s3v[fitm]).mean())
# clean plate under the popover: untint selected pixels, inpaint the outline, raw elsewhere
plate = s2v.copy()
zone = popm.copy()
untint = (s3v - coef[:, 1]) / coef[:, 0]
plate[zone & tinted] = untint[zone & tinted]
plate[zone & ~tinted] = s3v[zone & ~tinted]
ol_zone = zone & ndi.binary_dilation(outline, iterations=2)
plate = cv2.inpaint(np.clip(plate, 0, 255).astype(np.uint8), ol_zone.astype(np.uint8), 4, cv2.INPAINT_TELEA).astype(np.float32)
# player base: popover replaced by plate, hint painted with card colour
base = rgb_v.copy()
base[Y0 - VY0:Y1 - VY0, X0 - VX0:X1 - VX0][zone] = plate[zone]
base[HY0 - VY0:HY1 - VY0 + 1, HX0 - VX0:HX1 - VX0 + 1] = CARD
save('s2_player_panel_base', base, a_v, (VX0, VY0), 2, 'popover + hint removed; video under popover rebuilt from SHOT 3 (un-tinted)')
save('s3_selection_overlay', s3v, sel_a, (X0, Y0), 3, 'pink outline + purple tint, aligned to SHOT 2 (SHOT3 y + 349)')

# brush stroke path (world) through the body, bottom-left to head, and reveal field
P = np.array([[205, 1085], [300, 1040], [410, 985], [520, 935], [620, 890], [700, 858], [735, 850]], float)
tt = np.linspace(0, 1, len(P)); ts = np.linspace(0, 1, 400)
from scipy.interpolate import CubicSpline
spl = CubicSpline(tt, P, bc_type='natural'); path = spl(ts)
seglen = np.r_[0, np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]; arc = seglen / seglen[-1]
gy, gx = np.mgrid[Y0:Y1, X0:X1]
pts = np.stack([gx.ravel(), gy.ravel()], 1).astype(np.float32)
best = np.full(len(pts), 1e18, np.float32); Tf = np.zeros(len(pts), np.float32)
for i in range(len(path)):
    d2 = ((pts - path[i]) ** 2).sum(1)
    b = d2 < best; best[b] = d2[b]; Tf[b] = arc[i]
Tf = Tf.reshape(H, W)
np.save(f'{WORK}/reveal_T.npy', Tf)
np.save(f'{WORK}/brush_path.npy', np.c_[path, arc])

# ---------------- SHOT 3 ----------------
# player panel as captured (top is cut flat by the page header), floating button removed using SHOT 2 pixels
SX0, SY0, SX1, SY1 = 20, 410, 1060, 1212
r_s3 = fit_radius(a3, SX0, SY1, PAGE, corner='bl')
p3 = a3[SY0:SY1 + 1, SX0:SX1 + 1].copy()
fy0, fy1, fx0 = 440, 590, 930
p3[fy0 - SY0:fy1 - SY0, fx0 - SX0:] = a2[fy0 + DY:fy1 + DY, fx0:SX1 + 1]
hh, ww = p3.shape[:2]
ap3 = rr_alpha(ww, hh * 2, r_s3)[hh:, :]
save('s3_player_panel_selected', p3, ap3, (SX0, SY0 + DY), 0, 'reference layer; floating button removed')

# pill
PL = (481, 1094, 1029, 1191)
r_pill = fit_radius(a3, PL[0], PL[1], np.array([22, 24, 26.]), corner='tl', tol=10, n=50)
pill = a3[PL[1]:PL[3] + 1, PL[0]:PL[2] + 1]
save('s3_add_selection_pill', pill, rr_alpha(pill.shape[1], pill.shape[0], r_pill), (PL[0], PL[1] + DY), 3)
META['_add_button_world'] = [968, 1142 + DY]

# Swap with card
WX0, WY0, WX1, WY1 = 20, 1233, 1060, 1516
r_sw = fit_radius(a3, WX0, WY1, PAGE, corner='bl')
rgb, a = card(3, WX0, WY0, WX1, WY1, r_sw)
save('s3_swap_with_card', rgb, a, (WX0, WY0 + DY), 4)

# Prompt card + blank version + chip
QX0, QY0, QX1, QY1 = 20, 1536, 1060, 1901
r_pr = fit_radius(a3, QX0, QY1, PAGE, corner='bl')
rgb, a = card(3, QX0, QY0, QX1, QY1, r_pr)
save('s3_prompt_card_original', rgb, a, (QX0, QY0 + DY), 0)
BOXBG = a3[1790:1860, 300:700].reshape(-1, 3).mean(0)
# text + chip bbox
tb = a3[1690:1765, 40:1000]; tm = np.abs(tb - BOXBG).sum(2) > 9
ys, xs = np.where(tm)
TX_0, TY_0, TX_1, TY_1 = xs.min() + 40, ys.min() + 1690, xs.max() + 40, ys.max() + 1690
blank = rgb.copy()
blank[TY_0 - 3 - QY0:TY_1 + 4 - QY0, TX_0 - 3 - QX0:TX_1 + 4 - QX0] = BOXBG
save('s3_prompt_card_blank', blank, a, (QX0, QY0 + DY), 4, 'prompt text and chip painted out with box colour')
# chip: thumbnail + grey pill (from first chip pixel to the end)
CH = (615, 1704, 839, 1748)
chip = a3[CH[1]:CH[3] + 1, CH[0]:CH[2] + 1]
ch_h, ch_w = chip.shape[:2]
cm = np.zeros((ch_h, ch_w), np.float32)
thumb = rr_alpha(656 - 617 + 1, 1746 - 1706 + 1, 7); cm[1706 - CH[1]:1747 - CH[1], 617 - CH[0]:657 - CH[0]] = thumb
pillm = rr_alpha(838 - 650 + 1, 1746 - 1706 + 1, 10)
cm[1706 - CH[1]:1747 - CH[1], 650 - CH[0]:839 - CH[0]] = np.maximum(cm[1706 - CH[1]:1747 - CH[1], 650 - CH[0]:839 - CH[0]], pillm)
save('s3_image1_chip', chip, cm, (CH[0], CH[1] + DY), 4)
# original text metrics (for the typed text)
words = a3[1700:1752, 55:612]; wm = words.mean(2) > 120
ys, xs = np.where(wm)
META['_prompt_text'] = dict(x0=int(xs.min() + 55), x1=int(xs.max() + 55), top=int(ys.min() + 1700), bottom=int(ys.max() + 1700),
                            colour=a3[1700:1752, 55:612][wm].mean(0).round().tolist(), box_bg=BOXBG.round(1).tolist(),
                            chip_gap=int(617 - (xs.max() + 55)))
META['_radii'] = dict(panel=r_panel, title=r_title, video=r_video, popover=r_pop, s3panel=r_s3, pill=r_pill, swap=r_sw, prompt=r_pr, highlight=float(r_hl))
META['_tint_fit'] = dict(coef=coef.round(4).tolist(), mean_abs_err=round(fit_err, 2))
META['_text_bbox_painted'] = [int(TX_0), int(TY_0), int(TX_1), int(TY_1)]
json.dump(META, open(f'{OUT}/layers.json', 'w'), indent=1, default=float)
print(json.dumps({k: v for k, v in META.items() if k.startswith('_')}, indent=1, default=float))
