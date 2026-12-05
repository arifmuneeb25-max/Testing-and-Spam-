// Scene 1 (0 to 12.65 s): what dignity means. Ali walks in, Bilal laughs at him, Sana steps in and says stop.
const S1 = {};
const INK = '#5A3E2E';

function paintBuilding(g, x, base, w, h, col, R, o = {}) {
  const top = base - h;
  wash(g, rect(x, top, w, h), col, R, { layers: 6, amt: 10, alpha: 0.24 });
  wash(g, rect(x + w * 0.78, top + 6, w * 0.22, h - 6), '#8a6a55', R, { layers: 3, amt: 6, alpha: 0.12 }); // shadow side
  wash(g, rect(x - 8, top - 18, w + 16, 22), o.trim || '#b07a5c', R, { layers: 3, amt: 5, alpha: 0.3 }); // parapet
  pencil(g, rect(x, top, w, h), INK, R, 2, true, 0.45);
  const cols = Math.max(2, Math.round(w / 120)), rows = Math.max(1, Math.round(h / 190));
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const ww = w / cols * 0.42, wh = ww * 1.5, wx = x + (c + 0.5) * (w / cols) - ww / 2, wy = top + 40 + r * (h - 120) / rows;
    if (r === rows - 1 && c === Math.floor(cols / 2) && o.door !== false) continue;
    wash(g, arch(wx, wy, ww, wh), o.glass || '#5d5a68', R, { layers: 3, amt: 4, alpha: 0.32 });
    wash(g, rect(wx - 6, wy + wh, ww + 12, 8), '#fff3dc', R, { layers: 2, amt: 3, alpha: 0.5 });
    pencil(g, arch(wx, wy, ww, wh), INK, R, 1.6, true, 0.5);
    if (R() < 0.5) { line(g, wx + ww / 2, wy + 4, wx + ww / 2, wy + wh, INK, R, 1.2, 0.35); }
  }
  if (o.door !== false) { // wooden arched door
    const dw = Math.min(110, w * 0.3), dh = dw * 1.85, dx = x + w / 2 - dw / 2;
    wash(g, arch(dx, base - dh, dw, dh), o.doorCol || '#7a5038', R, { layers: 5, amt: 5, alpha: 0.32 });
    pencil(g, arch(dx, base - dh, dw, dh), INK, R, 2, true, 0.55);
    line(g, dx + dw / 2, base - dh + dw * 0.5, dx + dw / 2, base, INK, R, 1.4, 0.4);
  }
  if (o.balcony) {
    const by = top + h * 0.42; wash(g, rect(x + w * 0.15, by, w * 0.7, 12), '#6b4a36', R, { layers: 3, amt: 3, alpha: 0.35 });
    for (let i = 0; i <= 10; i++) line(g, x + w * 0.15 + i * w * 0.07, by - 34, x + w * 0.15 + i * w * 0.07, by, INK, R, 1.2, 0.4);
    line(g, x + w * 0.15, by - 34, x + w * 0.85, by - 34, INK, R, 1.6, 0.5);
  }
}

function buildS1() {
  let R = rng(101);
  // sky (screen sized, slight margin)
  S1.sky = mkCanvas(W + 200, H); let g = S1.sky.getContext('2d');
  vgrad(g, 0, 0, W + 200, H, [[0, '#F3D9B8'], [0.45, '#F8E8D0'], [1, '#FBF0DF']]);
  S1.clouds = mkCanvas(2600, 420); g = S1.clouds.getContext('2d');
  for (let i = 0; i < 7; i++) { const cx = 150 + i * 360 + R() * 80, cy = 120 + R() * 160; for (let k = 0; k < 6; k++) wash(g, circlePts(cx + k * 38 - 90, cy + (R() - 0.5) * 30, 50 + R() * 40, 16, R, 0.3), '#fffaf1', R, { layers: 3, amt: 10, alpha: 0.25 }); }
  // far skyline
  S1.far = mkCanvas(3200, 760); g = S1.far.getContext('2d');
  for (let x = 0; x < 3200; x += 150 + R() * 120) {
    const h = 140 + R() * 200, w = 110 + R() * 140;
    wash(g, rect(x, 720 - h, w, h + 40), '#cdb5a1', R, { layers: 3, amt: 8, alpha: 0.18 });
    if (R() < 0.35) wash(g, circlePts(x + w / 2, 720 - h, w * 0.35, 20), '#c4ab97', R, { layers: 3, amt: 6, alpha: 0.2 });
    if (R() < 0.18) wash(g, rect(x + w * 0.4, 720 - h - 180, 22, 190), '#c4ab97', R, { layers: 3, amt: 5, alpha: 0.2 });
  }
  // mid street: buildings and road, world x from -400
  S1.mid = mkCanvas(3200, H); g = S1.mid.getContext('2d');
  const base = 880, pal = ['#E6C79A', '#D9A487', '#ECDDBF', '#E3C08D', '#D7B49B', '#E9D2AE'];
  let x = 0, i = 0;
  while (x < 3200) {
    const w = 260 + R() * 170, h = 380 + R() * 190;
    paintBuilding(g, x, base, w, h, pal[i % pal.length], R, { balcony: R() < 0.5, doorCol: R() < 0.5 ? '#7a5038' : '#4f6f6a' });
    if (R() < 0.45) { foliage(g, x + w * (0.2 + R() * 0.6), base - h * 0.55, 60, R, ['#b5577a', '#c46e8c', '#7e9a5b']); } // bougainvillea
    x += w + 6; i++;
  }
  wash(g, rect(-20, base - 6, 3240, 230), '#D8C3A2', R, { layers: 6, amt: 14, alpha: 0.25 });
  wash(g, rect(-20, base - 6, 3240, 26), '#a88f70', R, { layers: 3, amt: 6, alpha: 0.18 });
  for (let k = 0; k < 260; k++) { const px = R() * 3200, py = base + 30 + R() * 190; line(g, px, py, px + 14 + R() * 26, py + (R() - 0.5) * 3, INK, R, 1, 0.18); }
  grainOver(g, 3200, H, 5);
  // tree
  S1.tree = mkCanvas(800, 900); g = S1.tree.getContext('2d');
  wash(g, [[380, 900], [420, 900], [432, 430], [470, 330], [440, 320], [405, 400], [360, 300], [340, 318], [372, 430]], '#7A5640', R, { layers: 6, amt: 6, alpha: 0.3 });
  pencil(g, [[380, 900], [372, 430], [340, 318]], INK, R, 2, false, 0.5); pencil(g, [[420, 900], [432, 430], [470, 330]], INK, R, 2, false, 0.5);
  foliage(g, 400, 250, 300, R, ['#7E9A5B', '#5E7B45', '#A3B46E', '#6d8a4f']);
  foliage(g, 400, 220, 200, R, ['#94ab66', '#5E7B45']);
  // foreground tufts + lamp post
  S1.fg = mkCanvas(3600, 200); g = S1.fg.getContext('2d');
  for (let k = 0; k < 90; k++) { const px = R() * 3600; for (let b = 0; b < 7; b++) line(g, px + b * 3, 200, px + b * 3 + (R() - 0.5) * 30, 150 - R() * 50, b % 2 ? '#6d8a4f' : '#8aa262', R, 2.4, 0.5); }
  S1.lamp = mkCanvas(120, 900); g = S1.lamp.getContext('2d');
  wash(g, rect(52, 120, 16, 780), '#3e3a3a', R, { layers: 4, amt: 3, alpha: 0.4 });
  wash(g, [[30, 60], [90, 60], [80, 125], [40, 125]], '#3e3a3a', R, { layers: 4, amt: 3, alpha: 0.4 });
  wash(g, rect(42, 72, 36, 46), '#ffd98a', R, { layers: 3, amt: 2, alpha: 0.6 });
  pencil(g, rect(52, 120, 16, 780), INK, R, 1.6, true, 0.5);
}

function scene1(ctx, t) {
  const pan = easeInOut(ramp(t, 4.0, 5.2));
  const cx = 30 * Math.sin(t * 0.3) + lerp(0, 260, pan), cy = 5 * Math.sin(t * 0.5), z = 1.0 + 0.035 * ramp(t, 0, 12.6) + 0.008 * Math.sin(t * 0.7);
  ctx.drawImage(S1.sky, -100 - cx * 0.05, 0);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.drawImage(S1.clouds, -300 + ((t * 18 - cx * 0.1) % 600), 30); ctx.restore();
  birds(ctx, t, 3, 4, 120);
  ctx.save(); camera(ctx, cx * 0.4, cy * 0.4, 1 + (z - 1) * 0.4); ctx.drawImage(S1.far, -500, 150); ctx.restore();
  ctx.save(); camera(ctx, cx, cy, z);
  ctx.drawImage(S1.mid, -400, 0);
  // tree with sway
  ctx.save(); ctx.translate(1960, 880); ctx.rotate(0.012 * Math.sin(t * 0.9)); ctx.drawImage(S1.tree, -400, -900); ctx.restore();
  // characters (feet on y 975)
  const fy = 1000, s = 0.8;
  const sk = ramp(t, 8.3, 9.6), sx = lerp(-260, 1000, easeOut(sk));
  if (t > 8.2) body(ctx, 'sana_1', sx, fy - 4, s * 0.98, t, { walk: 1 - ramp(t, 9.3, 9.7), phase: 1.3 });
  const ak = ramp(t, 0.2, 3.6), ax = lerp(-200, 640, easeOut(ak));
  body(ctx, t < 6.4 ? 'ali_1' : 'ali_0', ax, fy, s, t, { walk: 1 - ramp(t, 3.1, 3.7), phase: 0.2 });
  const bk = ramp(t, 3.3, 4.9), bx = lerp(2400, 1380, easeOut(bk));
  if (t > 3.2) body(ctx, t < 10.9 ? 'bilal_1' : 'bilal_0', bx, fy, s, t, { flip: t < 10.9, walk: 1 - ramp(t, 4.6, 5.0), bounce: ramp(t, 5.0, 5.3) * (1 - ramp(t, 8.6, 9.0)), phase: 2.1 });
  ctx.drawImage(S1.lamp, 2260, 80);
  motes(ctx, t, 21, 40, '#fff6dd', [-200, 300, 2600, 700], 2.5);
  ctx.restore();
  ctx.save(); camera(ctx, cx * 1.3, cy, z); ctx.drawImage(S1.fg, -600 - 40 * Math.sin(t * 0.2), 900); ctx.restore();
  // title
  urdu(ctx, 'انسانی وقار کیا ہے؟', 960, 175, 104, t, 0.35, { dur: 1.5, out: 4.0 });
  // close-up cards over a soft paper dim
  dim(ctx, 0.42 * ramp(t, 5.0, 5.6));
  const hb = headOf('bilal_1', 1380, fy, s), hbs = toScreen(cx, cy, z, hb.x, hb.y);
  const ha = headOf('ali_0', 640, fy, s), has = toScreen(cx, cy, z, ha.x, ha.y);
  const hs = headOf('sana_1', 1000, fy, s), hss = toScreen(cx, cy, z, hs.x, hs.y);
  card(ctx, t, { x: 560, y: 520, seed: 31, t0: 6.4, from: { x: has.x, y: has.y, s: 0.25 }, exit: 8.9, exitDx: -1300, tint: 'rgba(120,120,125,0.35)', faces: [{ key: 'ali_6' }] });
  card(ctx, t, { x: 560, y: 520, seed: 41, t0: 9.4, from: { x: hss.x, y: hss.y, s: 0.25 }, tint: 'rgba(126,46,60,0.30)', faces: [{ key: 'sana_7' }] });
  card(ctx, t, { x: 1360, y: 520, seed: 17, t0: 5.2, from: { x: hbs.x, y: hbs.y, s: 0.25 }, tint: 'rgba(110,107,58,0.35)', faces: [{ key: 'bilal_6', to: 10.9 }, { key: 'bilal_7', from: 10.9 }] });
}
