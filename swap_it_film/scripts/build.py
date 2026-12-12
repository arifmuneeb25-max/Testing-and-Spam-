"""Swap It reel: timeline, EDL, audio, check stills, render.
usage: python3 -I scripts/build.py [edl|audio|stills|render]
run from the scratchpad dir (src/ work/ scripts/), outputs to OUT."""
import sys, os, subprocess, json
import numpy as np, soundfile as sf
sys.path.insert(0, 'scripts')
import grade as G

OUT = '/home/user/Testing-and-Spam-/swap_it_reel'
os.makedirs(OUT, exist_ok=True)
FPS = 24
P = 60 / 126.0                      # measured tempo 126.0 BPM
BEAT0_MUSIC = 1.935                 # groove downbeat onset (broadband attack) in the music file
SR = 48000

# ---------------- timeline ----------------
# (shot, label, clip, src_first, src_last, type, trim note)
SHOTS = [
    (1, 'Outfit wrong: winter coat, hot street', 'A', 0, 78, 'snap-out', 'full'),
    (2, 'Outfit right: floral sundress', 'A', 79, 112, 'right', 'tail -4 (A113-116)'),
    (3, 'Rain crosswalk', 'A', 117, 151, 'location', 'full'),
    (4, 'Seaside promenade', 'A', 152, 185, 'location', 'tail -4 (A186-189)'),
    (5, 'Cafe, tiny black coffee', 'A', 209, 242, 'snap-out', 'head -19 (A190-208)'),
    (6, 'Iced caramel latte', 'A', 243, 297, 'right', 'full +2 interpolated frames (speed 96.5%)'),
    (7, 'Park, plastic water bottle', 'B', 278, 312, 'snap-out', 'head -1 (B277)'),
    (8, 'Frosted glass bottle', 'B', 313, 346, 'right', 'tail -13 (B347-359)'),
    (9, 'Dented old car (clip A)', 'A', 367, 398, 'snap-out', 'full +2 interpolated frames (speed 94%)'),
    (10, 'Cream vintage convertible (clip A)', 'A', 399, 429, 'right', 'full +3 interpolated frames (speed 91%)'),
    (11, 'Grey office', 'B', 445, 479, 'snap-out', 'head -1 (B444)'),
    (12, 'Rooftop party, curly hair, her smile', 'A', 474, 518, 'end', 'tail -10 (A519-528)'),
]
INTERP = {6: [265, 281], 9: [385, 393], 10: [402, 405, 408]}   # midpoint frame inserted after these source frames
CUT_BEATS = [0, 3, 6, 9, 12, 17, 20, 23, 26, 29, 32]   # cut k (shot k -> k+1), beats from groove downbeat
END_BEAT = 36
SNAP_CUTS = {1, 5, 7, 9, 11}


def frames_of(shot):
    n, _, clip, a, b, *_ = shot
    fr = []
    for f in range(a, b + 1):
        fr.append((clip, f))
        if f in INTERP.get(n, []):
            fr.append((clip, f + 0.5))
    return fr


TL = []            # timeline: list of (shot, clip, srcframe)
SHOT_START = {}
for s in SHOTS:
    SHOT_START[s[0]] = len(TL)
    TL += [(s[0], c, f) for c, f in frames_of(s)]
NFR = len(TL)
DUR = NFR / FPS
T1 = SHOT_START[2] / FPS                          # first snap cut, timeline seconds
MUSIC_DELAY = T1 - BEAT0_MUSIC                    # music file t=0 sits here on the timeline


def beat_tl(b):
    return MUSIC_DELAY + BEAT0_MUSIC + b * P


def tc(fr):
    s, f = divmod(fr, FPS)
    return f'00:00:{s:02d}:{f:02d}'


def src_tc(f):
    s, ff = divmod(int(f), FPS)
    return f'{s:02d}:{ff:02d}'


# ---------------- EDL + beat report ----------------
def write_edl():
    L = []
    L.append('SWAP IT REEL  EDL  (24 fps, frame numbers are 0-based source frame indices)')
    L.append('CLIP A = openart-cgt-20261212221240-bwl6a_1797085097479_1dbff3c7.mp4  (HEVC 10-bit, 529 frames)')
    L.append('CLIP B = eb972eb8f9404c909bed5c68920ae03b-generated-metadata.mp4  (H.264 8-bit, 529 frames)')
    L.append('MUSIC  = Swap It.mp3  (126.0 BPM measured, starts at timeline %.3f s, music %.3f s = groove downbeat)'
             % (MUSIC_DELAY, BEAT0_MUSIC))
    L.append('')
    L.append(f"{'#':>2}  {'shot':<38}{'clip':<5}{'src in':>7}{'src out':>8}  {'src TC in-out':<13}  "
             f"{'TL in':>6}{'TL out':>7}  {'TL TC in':<12}{'TL TC out':<12}{'frames':>7}  trim")
    for s in SHOTS:
        n, lab, clip, a, b, typ, note = s
        st = SHOT_START[n]
        en = (SHOT_START[n + 1] if n < 12 else NFR) - 1
        L.append(f"{n:>2}  {lab:<38}{clip:<5}{a:>7}{b:>8}  {src_tc(a)}-{src_tc(b + 1)}    "
                 f"{st:>6}{en:>7}  {tc(st):<12}{tc(en + 1):<12}{en - st + 1:>7}  {note}")
    L.append('')
    L.append('Shot 6 timeline order: A243..A265, I(265|266), A266..A281, I(281|282), A282..A297')
    L.append('  I = motion-compensated midpoint frame (ffmpeg minterpolate mci); no source frame is repeated.')
    L.append(f'Total: {NFR} frames = {DUR:.3f} s. All cuts are hard cuts.')
    L.append('')
    L.append('Cut frames (first frame of the new shot) as found in the sources:')
    L.append('  A: 79, 117, 152, 190, 243, 298(park, not used), 474(party)   B: 277, 313, 360, 397, 444, 480(party, not used)')
    L.append('  Clip switches: A>B at cut 6>7, B>A at cut 11>12 (party taken from CLIP A, curly hair).')
    L.append('  Every boundary is a single-frame hard cut in the source; no blend or flash frames found.')
    open(f'{OUT}/EDL_swap_it_reel.txt', 'w').write('\n'.join(L) + '\n')

    R = ['CUT vs BEAT  (timeline seconds; beat = kick attack, 126.0 BPM, beat 0 = groove downbeat)', '']
    R.append(f"{'cut':<7}{'type':<10}{'TL frame':>9}{'cut time':>10}{'beat#':>7}{'bar.beat':>10}{'beat time':>11}{'offset':>10}")
    rows = []
    for k, b in enumerate(CUT_BEATS, start=1):
        fr = SHOT_START[k + 1]
        rows.append((f'{k}->{k + 1}', 'SNAP' if k in SNAP_CUTS else 'location', fr, b))
    rows.append(('END', 'end', NFR, END_BEAT))
    for name, typ, fr, b in rows:
        t = fr / FPS
        bt = beat_tl(b)
        R.append(f"{name:<7}{typ:<10}{fr:>9}{t:>10.3f}{b:>7}{f'{b // 4 + 1}.{b % 4 + 1}':>10}{bt:>11.3f}{(t - bt) * 1000:>+9.1f}ms")
    R.append('')
    R.append('24 fps quantises cuts to 41.7 ms steps, so +-20.8 ms is the tightest possible on a 126 BPM grid.')
    R.append('Bar.beat x.1 = downbeat. Cut 11->12 (party) = bar 9 downbeat = the drop.')
    open(f'{OUT}/cut_vs_beat.txt', 'w').write('\n'.join(R) + '\n')
    print('\n'.join(L)); print('\n'.join(R))


# ---------------- frame sources ----------------
def interp_frame(f, clip='A'):
    """midpoint between A f and f+1 via minterpolate (yuv domain), returned through the common RGB path"""
    a = int(f)
    vf = (f"select='between(n,{a - 3},{a + 4})',setpts=N/24/TB,"
          "minterpolate=fps=48:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none,select='eq(n,7)',"
          "scale=in_color_matrix=bt709:in_range=tv:out_range=pc:flags=accurate_rnd+full_chroma_int+bicubic,format=rgb48le")
    vf = G.PRE[clip] + vf
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', G.SRC[clip], '-vf', vf, '-vsync', '0', '-frames:v', '1',
                          '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint16).reshape(G.H, G.W, 3).astype(np.float32) / 65535.0


def stream(clip, a, b):
    """yield frames a..b of a clip through the common decode path"""
    vf = (G.PRE[clip] + f"select='between(n,{a},{b})',"
          "scale=in_color_matrix=bt709:in_range=tv:out_range=pc:flags=accurate_rnd+full_chroma_int+bicubic,format=rgb48le")
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', G.SRC[clip], '-vf', vf, '-vsync', '0', '-f', 'rawvideo', '-'],
                         stdout=subprocess.PIPE)
    n = G.W * G.H * 3 * 2
    for f in range(a, b + 1):
        buf = p.stdout.read(n)
        assert len(buf) == n, (clip, f)
        yield f, np.frombuffer(buf, np.uint16).reshape(G.H, G.W, 3).astype(np.float32) / 65535.0
    p.stdout.close(); p.wait()


def timeline_frames():
    """yield (tl_index, shot, clip, srcframe, rgb_float) in order"""
    i = 0
    for s in SHOTS:
        n, _, clip, a, b, *_ = s
        for f, img in stream(clip, a, b):
            yield i, n, clip, f, img; i += 1
            if f in INTERP.get(n, []):
                yield i, n, clip, f + 0.5, interp_frame(f, clip); i += 1
    assert i == NFR


# ---------------- audio ----------------
def load(path):
    y, sr = sf.read(path, dtype='float32', always_2d=True)
    assert sr == SR
    return y


def build_audio():
    import pyloudnorm as pyln
    from scipy.signal import butter, sosfiltfilt, resample_poly
    meter = pyln.Meter(SR)
    N = int(round(DUR * SR))
    music = load('work/music.wav')
    A = load('work/A_aud.wav'); B = load('work/B_aud.wav')

    # --- music bus
    mus = np.zeros((N, 2), np.float32)
    d = int(round(MUSIC_DELAY * SR))
    seg = music[:N - d]
    mus[d:d + len(seg)] = seg
    fade_len = int(round(P * SR))                      # tail out over the final beat into the END downbeat
    t = np.linspace(0, 1, fade_len)
    mus[N - fade_len:] *= (np.cos(t * np.pi / 2) ** 2)[:, None]

    # --- ambience bus, 3-frame (125 ms) equal-power crossfades centred on every cut
    XF = 3 / FPS
    amb = np.zeros((N, 2), np.float32)
    for s in SHOTS:
        n, _, clip, a, b, *_ = s
        src = A if clip == 'A' else B
        tl0 = SHOT_START[n] / FPS
        tl1 = (SHOT_START[n + 1] if n < 12 else NFR) / FPS
        pre = 0 if n == 1 else XF / 2
        post = 0 if n == 12 else XF / 2
        s0 = a / FPS - pre
        s1 = (b + 1) / FPS + post
        piece = src[int(round(s0 * SR)):int(round(s1 * SR))].copy()
        if n in INTERP:   # source frames played over a few more frames: stretch ambience to match (pitch kept)
            want = int(round((tl1 - tl0 + pre + post) * SR))
            tmp_in, tmp_out = 'work/_s6in.wav', 'work/_s6out.wav'
            sf.write(tmp_in, piece, SR)
            ratio = len(piece) / want
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp_in, '-af', f'atempo={ratio:.6f}', tmp_out], check=True)
            piece = load(tmp_out)
            piece = piece[:want] if len(piece) >= want else np.pad(piece, ((0, want - len(piece)), (0, 0)))
        L = len(piece)
        env = np.ones(L, np.float32)
        nx = int(round(XF * SR))
        if pre:
            env[:nx] = np.sin(np.linspace(0, np.pi / 2, nx))
        if post:
            env[L - nx:] = np.cos(np.linspace(0, np.pi / 2, nx))
        o = int(round((tl0 - pre) * SR))
        amb[o:o + L] += piece[:N - o] * env[:N - o, None]

    # --- native snaps at snap cuts that are off the beat: duck them, the sync snap goes on the beat
    hp = sosfiltfilt(butter(4, [2000, 10000], 'bp', fs=SR, output='sos'), amb.mean(1))
    ducked = []
    for k in SNAP_CUTS:
        bt = beat_tl(CUT_BEATS[k - 1])
        w0, w1 = int((bt - 0.30) * SR), int((bt + 0.30) * SR)
        bg = np.sqrt(np.mean(hp[w0 - SR // 2:w0] ** 2)) + 1e-9
        seg_hp = np.abs(hp[w0:w1])
        pk = np.argmax(seg_hp)
        if 20 * np.log10(seg_hp[pk] / bg) > 20:
            c = w0 + pk
            g = np.ones(N, np.float32)
            a0, a1 = c - int(0.020 * SR), c + int(0.160 * SR)
            r = int(0.005 * SR)
            g[a0:a1] = 10 ** (-30 / 20)
            g[a0 - r:a0] = np.linspace(1, 10 ** (-30 / 20), r)
            g[a1:a1 + r] = np.linspace(10 ** (-30 / 20), 1, r)
            amb *= g[:, None]
            ducked.append((k, round((c / SR - bt) * 1000, 1)))

    # --- sync snap: her own snap from CLIP A (3.2596 s), peak placed on the kick attack
    pk_t = 3.2596
    sn = A[int((pk_t - 0.015) * SR):int((pk_t + 0.200) * SR)].copy()
    sn = sosfiltfilt(butter(2, 350, 'hp', fs=SR, output='sos'), sn, axis=0).astype(np.float32)
    fl = len(sn); e = np.ones(fl, np.float32)
    e[:int(0.002 * SR)] = np.linspace(0, 1, int(0.002 * SR))
    tail = int(0.120 * SR); e[fl - tail:] = np.linspace(1, 0, tail) ** 2
    sn *= e[:, None]
    sn_peak_off = int(np.argmax(np.abs(sn.mean(1))))
    snaps = np.zeros((N, 2), np.float32)
    for k in sorted(SNAP_CUTS):
        bt = beat_tl(CUT_BEATS[k - 1])
        o = int(round(bt * SR)) - sn_peak_off
        snaps[o:o + fl] += sn

    # --- levels: ambience 18 dB under the music, snap clearly over the music's top end
    L_mus = meter.integrated_loudness(mus[d:])
    L_amb = meter.integrated_loudness(amb)
    amb *= 10 ** ((L_mus - 18 - L_amb) / 20)
    hpm = sosfiltfilt(butter(4, [2000, 10000], 'bp', fs=SR, output='sos'), mus.mean(1))
    hps = sosfiltfilt(butter(4, [2000, 10000], 'bp', fs=SR, output='sos'), snaps.mean(1))
    rel = []
    for k in SNAP_CUTS:
        c = int(round(beat_tl(CUT_BEATS[k - 1]) * SR))
        w = slice(c - int(0.005 * SR), c + int(0.040 * SR))
        rel.append(np.sqrt(np.mean(hps[w] ** 2)) / (np.sqrt(np.mean(hpm[w] ** 2)) + 1e-9))
    snap_gain = 10 ** (9 / 20) / np.min(rel)    # weakest snap still 9 dB over the music's 2-10 kHz band
    snaps *= snap_gain

    mix = mus + amb + snaps
    # --- master: -14 LUFS integrated, true peak <= -1 dBTP (limit to -1.5 for AAC headroom)
    def tp(x):
        return 20 * np.log10(np.abs(resample_poly(x, 4, 1, axis=0)).max() + 1e-12)

    def limit(x, ceil_db):
        c = 10 ** (ceil_db / 20)
        up = np.abs(resample_poly(x, 4, 1, axis=0)).max(1)
        need = np.minimum(1, c / np.maximum(up, 1e-12))
        need = need.reshape(-1, 4).min(1)[:len(x)]
        la = int(0.0015 * SR); rel_ = np.exp(-1 / (0.060 * SR))
        # look-ahead min then smooth release
        from scipy.ndimage import minimum_filter1d
        g = minimum_filter1d(need, size=2 * la + 1, origin=0)
        out = np.empty_like(g); cur = 1.0
        for i in range(len(g)):
            cur = g[i] if g[i] < cur else cur * rel_ + g[i] * (1 - rel_)
            out[i] = cur
        return x * out[:, None]

    for it in range(4):
        Lm = meter.integrated_loudness(mix)
        mix = mix * 10 ** ((-14.0 - Lm) / 20)
        if tp(mix) > -1.5:
            mix = limit(mix, -1.6)
    Lf, TPf = meter.integrated_loudness(mix), tp(mix)
    sf.write('work/master.wav', mix.astype(np.float32), SR, subtype='FLOAT')
    info = dict(music_LUFS_pre=round(L_mus, 2), amb_target=round(L_mus - 18, 2), snap_gain_db=round(20 * np.log10(snap_gain), 1),
                ducked_native=ducked, final_LUFS=round(Lf, 2), final_TP=round(TPf, 2))
    json.dump(info, open('work/audio_info.json', 'w'), indent=1)
    print(info)


# ---------------- stills check ----------------
def stills():
    from PIL import Image, ImageDraw
    want = []
    for k in range(1, 12):
        c = SHOT_START[k + 1]
        want += [c - 1, c]
    want = sorted(set(want))
    tiles = {}
    for i, n, clip, f, img in timeline_frames():
        if i in want:
            tiles[i] = (n, clip, f, G.to8(G.process(clip, img, seed=i)))
    os.makedirs('work/check', exist_ok=True)
    for i, (n, clip, f, a) in tiles.items():
        Image.fromarray(a).save(f'work/check/tl{i:03d}_{clip}{f}.png')
    json.dump({str(i): [n, clip, f] for i, (n, clip, f, _) in tiles.items()}, open('work/check/index.json', 'w'))
    print('stills', len(tiles))


# ---------------- render ----------------
def render():
    video_tmp = 'work/video_only.mp4'
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb48le', '-s', f'{G.W}x{G.H}',
                            '-r', str(FPS), '-i', '-',
                            '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int+bicubic,format=yuv420p',
                            '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '16', '-tune', 'grain',
                            '-x264-params', 'keyint=48:min-keyint=24',
                            '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
                            '-r', str(FPS), video_tmp], stdin=subprocess.PIPE)
    log = []
    for i, n, clip, f, img in timeline_frames():
        enc.stdin.write(G.to16(G.process(clip, img, seed=i)).tobytes())
        log.append((i, n, clip, f))
        if i % 48 == 0:
            print('frame', i, flush=True)
    enc.stdin.close(); enc.wait()
    json.dump(log, open('work/render_log.json', 'w'))
    final = f'{OUT}/SwapIt_reel_9x16_1080x1920_24fps.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video_tmp, '-i', 'work/master.wav', '-map', '0:v', '-map', '1:a',
                    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-ac', '2',
                    '-movflags', '+faststart', '-shortest', final], check=True)
    print('wrote', final)


if __name__ == '__main__':
    {'edl': write_edl, 'audio': build_audio, 'stills': stills, 'render': render}[sys.argv[1]]()
