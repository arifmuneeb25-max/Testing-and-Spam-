"""Shared colour pipeline: decode -> common RGB float -> B match -> unified look -> grain."""
import subprocess, numpy as np
from scipy.ndimage import gaussian_filter

W, H = 1080, 1920
SRC = {'A': 'src/v1.mp4', 'B': 'src/v2.mp4', 'C': 'src/v3.mp4'}
KR, KG, KB = 0.2126, 0.7152, 0.0722

# CLIP B is tagged sRGB transfer; reinterpret as BT.709 (same pixel values, same matrix/range as A)
PRE = {'A': '', 'B': 'setparams=color_trc=bt709:color_primaries=bt709:colorspace=bt709:range=tv,',
       'C': 'setparams=color_trc=bt709:color_primaries=bt709:colorspace=bt709:range=tv,'}


def decode(tag, frames):
    """Return dict frame_index -> float32 RGB [0,1] (gamma-encoded BT.709), common 16-bit path."""
    frames = sorted(set(frames))
    sel = '+'.join(f'eq(n,{f})' for f in frames)
    vf = (PRE[tag] + f"select='{sel}',"
          "scale=in_color_matrix=bt709:in_range=tv:out_range=pc:flags=accurate_rnd+full_chroma_int+bicubic,"
          "format=rgb48le")
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC[tag], '-vf', vf, '-vsync', '0',
                          '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    arr = np.frombuffer(raw, np.uint16).reshape(-1, H, W, 3)
    assert len(arr) == len(frames), (tag, len(arr), len(frames))
    return {f: arr[i].astype(np.float32) / 65535.0 for i, f in enumerate(frames)}


def luma(x):
    return KR * x[..., 0] + KG * x[..., 1] + KB * x[..., 2]


# ---------------- CLIP B -> CLIP A match ----------------
B_WB = np.array([1.0, 0.988, 1.0], np.float32)   # take back part of the green cast (grass bounce kept)
B_BLACK = 0.016      # lower B's lifted floor toward A's
B_GAMMA = 1.02      # skin / upper mids down slightly
B_HI = 0.97         # highlights down slightly
B_SAT = 0.74         # -28% saturation (B measured ~38% hotter than A)


def match_B(x):
    x = x * B_WB
    Y = luma(x)[..., None]
    C = x - Y
    Yn = np.clip((Y - B_BLACK) / (1 - B_BLACK), 0, None)
    Yn = Yn ** B_GAMMA
    # highlight pull-down only above the mids: blend toward B_HI scale as Y rises
    w = np.clip((Yn - 0.55) / 0.45, 0, 1) ** 1.5
    Yn = Yn * (1 - w * (1 - B_HI))
    ratio = (Yn + 0.03) / (Y + 0.03)
    return Yn + C * B_SAT * ratio


# ---------------- unified look ----------------
KNEE = 0.80


def rolloff(v):
    """soft shoulder above KNEE, asymptote 1.0"""
    out = v.copy()
    m = v > KNEE
    r = 1 - KNEE
    out[m] = KNEE + r * np.tanh((v[m] - KNEE) / r)
    return out


def look(x):
    Y = luma(x)[..., None]
    C = x - Y
    Y2 = rolloff(Y)
    # chroma eases off into the shoulder so highlights roll to cream, not to neon
    hl = np.clip((Y - 0.70) / 0.30, 0, 1)
    C = C * (Y2 + 0.03) / (Y + 0.03) * (1 - 0.25 * hl)
    out = Y2 + C
    # any single channel still over 1 gets a per-channel soft clip
    return np.clip(rolloff(out), 0, 1)


GRAIN_SIGMA = 0.0095   # pre-blur sigma on 0..1 scale
GRAIN_BLUR = 0.65      # px: fine grain


def grain(x, seed):
    rng = np.random.default_rng(seed)
    g = rng.standard_normal((H, W)).astype(np.float32)
    g = gaussian_filter(g, GRAIN_BLUR) * (1 / 0.43)    # renormalise blur loss to unit std approx
    c = rng.standard_normal((H // 2, W // 2, 3)).astype(np.float32)  # faint chroma component
    c = np.repeat(np.repeat(gaussian_filter(c, (0.8, 0.8, 0)), 2, 0), 2, 1)
    Y = luma(x)
    wt = 0.45 + 2.2 * Y * (1 - Y)          # most in mids, less in deep shadow/highlight
    n = GRAIN_SIGMA * wt[..., None] * (g[..., None] + 0.25 * c)
    return np.clip(x + n, 0, 1)


def process(tag, img, seed, do_grain=True):
    x = match_B(img) if tag == 'B' else img
    if tag == 'C':                     # clip C: same render as A's party, 5 levels brighter -> tiny luma trim
        Y = luma(x)[..., None]; Yn = np.clip(Y, 0, 1) ** 1.035
        x = Yn + (x - Y) * (Yn + 0.03) / (Y + 0.03)
    x = look(x)
    if do_grain:
        x = grain(x, seed)
    return x


def to8(x):
    return (np.clip(x, 0, 1) * 255 + 0.5).astype(np.uint8)


def to16(x):
    return (np.clip(x, 0, 1) * 65535 + 0.5).astype(np.uint16)
