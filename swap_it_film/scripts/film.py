"""Swap It film: reel (490 fr) + clip C dialogue (80 fr) + faster UI graphic (103 fr), one encode.
usage (from scratchpad): python3 -I scripts/film.py audio | stills | render"""
import sys, os, json, math, subprocess
import numpy as np, soundfile as sf
sys.path.insert(0, 'scripts')
import build as B
import grade as G
from scipy.interpolate import PchipInterpolator
from scipy.signal import butter, sosfiltfilt, resample_poly

# UI renderer lives in mg/ and loads its data relative to that folder
_cwd = os.getcwd(); os.chdir('mg'); sys.path.insert(0, os.path.join(_cwd, 'mg/scripts'))
import render as R
os.chdir(_cwd)

OUT = '/home/user/Testing-and-Spam-/swap_it_film'
os.makedirs(OUT, exist_ok=True)
FPS, SR, P = 24, 48000, 60 / 126.0
FPB = P * FPS
T1F = 79                                          # reel snap cut 1>2 = beat 0
def beat_frame(b): return T1F + round(b * FPB)
def beat_time(b): return T1F / FPS + b * P

# ---------------- timeline ----------------
REEL_N = B.NFR                                    # 490
C_SEGS = [(17, 65), (78, 108)]                    # clip C source frames kept (dialogue only)
C_N = sum(b - a + 1 for a, b in C_SEGS)           # 80 = 7 beats
UI_START = REEL_N + C_N                           # 570 (beat 43)
END = beat_frame(52)                              # 673, bar-14 downbeat
UI_N = END - UI_START                             # 103
assert UI_START == beat_frame(43) and C_N == 80
# UI time warp: output frame u -> original UI frame; clicks / chip land on song beats
U_K = [0, beat_frame(44) - UI_START, beat_frame(46) - UI_START, beat_frame(48) - UI_START, beat_frame(51) - UI_START, UI_N - 1]
F_K = [8, R.F_CLICK1, R.F_CLICK2, R.F_CLICK3, R.F_CHIP - 0.6, R.NF - 1]
warp = PchipInterpolator(U_K, F_K)
uu = np.linspace(0, UI_N - 1, 20000); ff = warp(uu)
def unwarp(f): return float(np.interp(f, ff, uu))
CLICK_U = [U_K[1], U_K[2], U_K[3]]
NTOT = END


# ---------------- UI frame with output-frame click effects ----------------
def ui_frame(u):
    f = float(warp(u))
    cv = R.frame(f)
    x, y, kind, k, op = R.cursor_state(f)
    click = None
    for cu in CLICK_U:
        if 0 <= u - cu < 8: click = u - cu
    sc = 0.9 if (click is not None and click < 3) else 1.0
    if click is not None: R.ripple(cv, x, y, click)
    if op > 0.01:
        if kind in ('arrow', 'dot'):
            spr, o = R.cursor_sprite(kind, sc if kind == 'arrow' else 1, op); R.blit_premul(cv, spr, int(round(x - o)), int(round(y - o)))
        else:
            to_dot = kind == 'morph_to_dot'; a_op = (1 - k) if to_dot else k; d_op = k if to_dot else (1 - k)
            if a_op > .01:
                spr, o = R.cursor_sprite('arrow', R.lerp(1, .7, 1 - a_op), a_op * op); R.blit_premul(cv, spr, int(round(x - o)), int(round(y - o)))
            if d_op > .01:
                spr, o = R.cursor_sprite('dot', R.lerp(.6, 1, d_op), d_op * op); R.blit_premul(cv, spr, int(round(x - o)), int(round(y - o)))
    return np.clip(cv, 0, 1)


def c_frames():
    i = REEL_N
    for a, b in C_SEGS:
        for f, img in B.stream('C', a, b):
            yield i, f, img; i += 1


# ---------------- audio ----------------
def load(p):
    y, sr = sf.read(p, dtype='float32', always_2d=True); assert sr == SR; return y


def env_ramp(N, pts):
    """piecewise-linear gain envelope from (time_s, gain) points"""
    t = np.arange(N) / SR
    ts, gs = zip(*pts)
    return np.interp(t, ts, gs).astype(np.float32)


def build_audio():
    import pyloudnorm as pyln
    meter = pyln.Meter(SR)
    N = int(round(NTOT / FPS * SR))
    music = load('work/music.wav'); A = load('work/A_aud.wav'); Bm = load('work/B_aud.wav'); C = load('work/C_aud.wav')
    XF = 3 / FPS
    # ---- music bus (continues under the whole film)
    mus = np.zeros((N, 2), np.float32)
    d = int(round(B.MUSIC_DELAY * SR)); seg = music[:N - d]; mus[d:d + len(seg)] = seg
    L_mus_ref = meter.integrated_loudness(mus[d:int(REEL_N / FPS * SR)])
    # ---- reel ambience (as in the reel build), shot 12 now crossfades out into the dialogue
    amb = np.zeros((N, 2), np.float32)
    for s in B.SHOTS:
        n, _, clip, a, b, *_ = s
        src = A if clip == 'A' else Bm
        tl0 = B.SHOT_START[n] / FPS; tl1 = (B.SHOT_START[n + 1] if n < 12 else B.NFR) / FPS
        pre = 0 if n == 1 else XF / 2; post = XF / 2
        s0, s1 = a / FPS - pre, (b + 1) / FPS + post
        piece = src[int(round(s0 * SR)):int(round(s1 * SR))].copy()
        if n in B.INTERP:
            want = int(round((tl1 - tl0 + pre + post) * SR))
            sf.write('work/_s6in.wav', piece, SR)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'work/_s6in.wav', '-af', f'atempo={len(piece) / want:.6f}', 'work/_s6out.wav'], check=True)
            piece = load('work/_s6out.wav'); piece = piece[:want] if len(piece) >= want else np.pad(piece, ((0, want - len(piece)), (0, 0)))
        L = len(piece); e = np.ones(L, np.float32); nx = int(round(XF * SR))
        if pre: e[:nx] = np.sin(np.linspace(0, np.pi / 2, nx))
        e[L - nx:] = np.cos(np.linspace(0, np.pi / 2, nx))
        o = int(round((tl0 - pre) * SR)); amb[o:o + L] += piece * e[:, None]
    hp = sosfiltfilt(butter(4, [2000, 10000], 'bp', fs=SR, output='sos'), amb.mean(1))
    for k in B.SNAP_CUTS:                                  # duck off-beat native snaps (as in the reel)
        bt = B.beat_tl(B.CUT_BEATS[k - 1]); w0, w1 = int((bt - .3) * SR), int((bt + .3) * SR)
        bg = np.sqrt(np.mean(hp[w0 - SR // 2:w0] ** 2)) + 1e-9; sg = np.abs(hp[w0:w1]); pk = np.argmax(sg)
        if 20 * np.log10(sg[pk] / bg) > 20:
            c = w0 + pk; g = np.ones(N, np.float32); a0, a1 = c - int(.02 * SR), c + int(.16 * SR); r = int(.005 * SR)
            g[a0:a1] = 10 ** (-1.5); g[a0 - r:a0] = np.linspace(1, 10 ** (-1.5), r); g[a1:a1 + r] = np.linspace(10 ** (-1.5), 1, r)
            amb *= g[:, None]
    amb *= 10 ** ((L_mus_ref - 18 - meter.integrated_loudness(amb[:int(REEL_N / FPS * SR)])) / 20)
    # ---- sync snaps (her own snap, peak on the kick)
    pk_t = 3.2596
    sn = A[int((pk_t - .015) * SR):int((pk_t + .2) * SR)].copy()
    sn = sosfiltfilt(butter(2, 350, 'hp', fs=SR, output='sos'), sn, axis=0).astype(np.float32)
    fl = len(sn); e = np.ones(fl, np.float32); e[:96] = np.linspace(0, 1, 96); tail = int(.12 * SR); e[fl - tail:] = np.linspace(1, 0, tail) ** 2
    sn *= e[:, None]; off = int(np.argmax(np.abs(sn.mean(1))))
    snaps = np.zeros((N, 2), np.float32)
    for k in sorted(B.SNAP_CUTS):
        o = int(round(B.beat_tl(B.CUT_BEATS[k - 1]) * SR)) - off; snaps[o:o + fl] += sn
    info = json.load(open('work/audio_info.json')); snaps *= 10 ** (info['snap_gain_db'] / 20)
    # ---- dialogue bus (clip C, two segments, 3-frame fades / crossfade at the jump cut)
    dia = np.zeros((N, 2), np.float32); tl = REEL_N / FPS
    for j, (a, b) in enumerate(C_SEGS):
        pre = XF / 2; post = XF / 2 if j == 0 else 0.0
        s0, s1 = a / FPS - pre, (b + 1) / FPS + post
        piece = C[int(round(s0 * SR)):int(round(s1 * SR))].copy(); L = len(piece)
        e = np.ones(L, np.float32); nx = int(round(XF * SR))
        e[:nx] = np.sin(np.linspace(0, np.pi / 2, nx))
        if post: e[L - nx:] = np.cos(np.linspace(0, np.pi / 2, nx))
        else: e[L - int(.06 * SR):] = np.linspace(1, 0, int(.06 * SR))       # clean out under the cut to the UI
        o = int(round((tl - pre) * SR)); dia[o:o + L] += piece * e[:, None]
        tl += (b - a + 1) / FPS
    c0, c1 = REEL_N / FPS, UI_START / FPS
    L_dia = meter.integrated_loudness(dia[int(c0 * SR):int(c1 * SR)])
    dia *= 10 ** ((L_mus_ref + 1.0 - L_dia) / 20)          # her voice sits where the music sat in the reel
    # ---- UI sound effects, re-timed to the warped UI
    rng = np.random.default_rng(7)
    def bp(x, lo, hi): return sosfiltfilt(butter(2, [lo, hi], 'bp', fs=SR, output='sos'), x)
    def click():
        n = int(.045 * SR); t = np.arange(n) / SR
        s = bp(rng.standard_normal(n), 2500, 7500) * np.exp(-t / .0028) * .9 + np.sin(2 * np.pi * 2100 * t) * np.exp(-t / .006) * .55 + np.sin(2 * np.pi * 520 * t) * np.exp(-t / .01) * .35
        return s / np.abs(s).max()
    def tick():
        n = int(.018 * SR); t = np.arange(n) / SR
        s = bp(rng.standard_normal(n), 3000, 9000) * np.exp(-t / .0016) + np.sin(2 * np.pi * rng.uniform(2600, 3400) * t) * np.exp(-t / .003) * .4
        return s / np.abs(s).max()
    def pop():
        n = int(.09 * SR); t = np.arange(n) / SR; fr = 950 * np.exp(-t / .02) + 420
        s = np.sin(2 * np.pi * np.cumsum(fr) / SR) * (1 - np.exp(-t / .0015)) * np.exp(-t / .022); return s / np.abs(s).max()
    ui = np.zeros((N, 2), np.float32)
    def place(snd, t, lvl, pan=0.0):
        i = int(round(t * SR)); n = min(len(snd), N - i)
        ui[i:i + n, 0] += snd[:n] * 10 ** (lvl / 20) * np.cos((pan + 1) * np.pi / 4) * 1.414
        ui[i:i + n, 1] += snd[:n] * 10 ** (lvl / 20) * np.sin((pan + 1) * np.pi / 4) * 1.414
    uit = lambda f: (UI_START + unwarp(f)) / FPS
    for cu in CLICK_U: place(click(), (UI_START + cu) / FPS, -8)
    t0, t1 = uit(R.F_PAINT0), uit(R.F_PAINT1); n = int((t1 - t0) * SR); tt = np.arange(n) / n
    x = rng.standard_normal(n); sw = bp(x, 900, 3200) * (1 - tt) * .8 + bp(x, 3000, 9000) * (.4 + .6 * tt); sw *= np.sin(np.pi * tt) ** 1.6; sw /= np.abs(sw).max()
    pan = np.linspace(-.45, .45, n); i0 = int(t0 * SR)
    ui[i0:i0 + n, 0] += sw * 10 ** (-20 / 20) * np.cos((pan + 1) * np.pi / 4) * 1.414
    ui[i0:i0 + n, 1] += sw * 10 ** (-20 / 20) * np.sin((pan + 1) * np.pi / 4) * 1.414
    txt = R.PROMPT
    for k in range(len(txt)):
        fchar = R.F_TYPE0 + k / len(txt) * (R.F_TYPE1 - R.F_TYPE0)
        place(tick(), uit(fchar), (-25 if txt[k] == ' ' else -21) + rng.uniform(-2, 1.5), rng.uniform(-.15, .15))
    place(pop(), (UI_START + U_K[4]) / FPS, -12)
    # ---- music gain: full in the reel, ducked under her voice, behind the UI, tail out on the last downbeat
    duck = 10 ** (-16 / 20); ui_lvl = 10 ** (-7 / 20)
    end_t = NTOT / FPS
    gm = env_ramp(N, [(0, 1), (c0 - .10, 1), (c0 + .04, duck), (c1 - .08, duck), (c1 + .06, ui_lvl), (end_t - P, ui_lvl), (end_t, 0.0)])
    gm[-int(P * SR):] *= np.cos(np.linspace(0, np.pi / 2, int(P * SR))) ** 0      # linear-to-zero already in env
    mus *= gm[:, None]
    mix = mus + amb + snaps + dia + ui
    # ---- master: -14 LUFS, true peak <= -1 dBTP (limit at -1.6 for AAC headroom)
    def tp(x): return 20 * np.log10(np.abs(resample_poly(x, 4, 1, axis=0)).max() + 1e-12)
    from scipy.ndimage import minimum_filter1d
    def limit(x, cdb):
        c = 10 ** (cdb / 20); up = np.abs(resample_poly(x, 4, 1, axis=0)).max(1)
        need = np.minimum(1, c / np.maximum(up, 1e-12)).reshape(-1, 4).min(1)[:len(x)]
        g = minimum_filter1d(need, 2 * int(.0015 * SR) + 1); out = np.empty_like(g); cur = 1.0; rel = math.exp(-1 / (.06 * SR))
        for i in range(len(g)):
            cur = g[i] if g[i] < cur else cur * rel + g[i] * (1 - rel); out[i] = cur
        return x * out[:, None]
    for _ in range(4):
        mix *= 10 ** ((-14 - meter.integrated_loudness(mix)) / 20)
        if tp(mix) > -1.5: mix = limit(mix, -1.6)
    sf.write('work/film_master.wav', mix.astype(np.float32), SR, subtype='FLOAT')
    # loudness by section
    sec = lambda a, b: round(meter.integrated_loudness(mix[int(a * SR):int(b * SR)]), 1)
    rep = dict(final_LUFS=round(meter.integrated_loudness(mix), 2), final_TP=round(tp(mix), 2),
               reel_LUFS=sec(0, c0), dialogue_section_LUFS=sec(c0, c1), ui_section_LUFS=sec(c1, end_t),
               music_under_dialogue_dB=-16, music_under_ui_dB=-7)
    rep = {k: (float(v) if not isinstance(v, int) else v) for k, v in rep.items()}; json.dump(rep, open('work/film_audio.json', 'w'), indent=1); print(rep)


# ---------------- video ----------------
def all_frames():
    """yields (index, tag, thunk) - thunk() produces the finished 16-bit frame"""
    for i, n, clip, f, img in B.timeline_frames():
        yield i, ('reel', clip, f), (lambda c=clip, im=img, i=i: G.to16(G.process(c, im, seed=i)))
    for i, f, img in c_frames():
        yield i, ('C', 'C', f), (lambda im=img, i=i: G.to16(G.process('C', im, seed=i)))
    for u in range(UI_N):
        yield UI_START + u, ('UI', 'ui', float(warp(u))), (lambda u=u: (ui_frame(u) * 65535 + .5).astype(np.uint16))


def stills(which):
    from PIL import Image
    os.makedirs('work/film_stills', exist_ok=True)
    want = set(which)
    for i, tag, fr in all_frames():
        if i in want:
            fr = fr()
            Image.fromarray((fr >> 8).astype(np.uint8)).save(f'work/film_stills/tl{i:03d}_{tag[0]}_{tag[1]}{tag[2]:.1f}.png')
        if i >= max(want): break


def render():
    tmp = 'work/film_video.mp4'
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb48le', '-s', '1080x1920', '-r', '24', '-i', '-',
                            '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int+bicubic,format=yuv420p',
                            '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '16', '-tune', 'grain',
                            '-x264-params', 'keyint=48:min-keyint=24', '-color_primaries', 'bt709', '-color_trc', 'bt709',
                            '-colorspace', 'bt709', '-color_range', 'tv', tmp], stdin=subprocess.PIPE)
    n = 0
    for i, tag, fr in all_frames():
        assert i == n; enc.stdin.write(fr().tobytes()); n += 1
        if n % 96 == 0: print('frame', n, flush=True)
    enc.stdin.close(); enc.wait(); assert n == NTOT
    final = f'{OUT}/SwapIt_film_9x16_1080x1920_24fps.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-i', 'work/film_master.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
                    '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', '-shortest', final], check=True)
    print('wrote', final)


if __name__ == '__main__':
    m = sys.argv[1]
    print('timeline: reel 0-%d, clip C %d-%d, UI %d-%d, end %d (%.3f s)' % (REEL_N - 1, REEL_N, UI_START - 1, UI_START, END - 1, END, END / FPS))
    print('UI warp knots u', U_K, '-> f', [round(x, 1) for x in F_K])
    if m == 'audio': build_audio()
    elif m == 'stills': stills([int(x) for x in sys.argv[2:]])
    elif m == 'render': render()
