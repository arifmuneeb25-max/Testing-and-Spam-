// Scene 3 (23.75 to 36.95 s): the home is private. A gold line wraps the house; the police stop at its edge.
const S3 = {};
const WIN = { x: 640, y: 470, w: 240, h: 290 }, DOOR = { x: 870, w: 190, h: 400 }, BASE3 = 905;

function buildS3() {
  const R = rng(303); let g;
  S3.sky = mkCanvas(W + 300, H); g = S3.sky.getContext('2d');
  vgrad(g, 0, 0, W + 300, H, [[0, '#A996BA'], [0.38, '#D9A9A0'], [0.62, '#EDBB8F'], [1, '#F4D3A6']]);
  for (let i = 0; i < 9; i++) { const cx = R() * (W + 300), cy = 60 + R() * 280; for (let k = 0; k < 5; k++) wash(g, circlePts(cx + k * 50, cy + (R() - 0.5) * 20, 40 + R() * 40, 14, R, 0.4), '#f2c3b0', R, { layers: 2, amt: 10, alpha: 0.2 }); }
  S3.far = mkCanvas(W + 500, 700); g = S3.far.getContext('2d');
  for (let x = 0; x < W + 500; x += 140 + R() * 120) { const h = 160 + R() * 180, w = 120 + R() * 150; wash(g, rect(x, 680 - h, w, h + 30), '#a8879a', R, { layers: 3, amt: 8, alpha: 0.2 }); }
  S3.mid = mkCanvas(W + 400, H); g = S3.mid.getContext('2d');
  const ox = 200; // canvas x = world x + ox
  paintBuilding(g, ox - 260, BASE3, 520, 470, '#C9A48E', R, { doorCol: '#4f6f6a' });
  paintBuilding(g, ox + 1420, BASE3, 560, 500, '#C89A82', R, { balcony: true });
  // the home
  const hx = ox + 540, hw = 840, hh = 580, top = BASE3 - hh;
  wash(g, rect(hx, top, hw, hh), '#EBD9B8', R, { layers: 7, amt: 9, alpha: 0.26 });
  wash(g, rect(hx + hw * 0.82, top, hw * 0.18, hh), '#9c7d6a', R, { layers: 3, amt: 6, alpha: 0.12 });
  wash(g, rect(hx - 14, top - 26, hw + 28, 30), '#B5694F', R, { layers: 4, amt: 5, alpha: 0.32 });
  pencil(g, rect(hx, top, hw, hh), INK, R, 2.2, true, 0.5);
  // right window with curtain glow
  const rw = { x: ox + 1100, y: 470, w: 220, h: 270 };
  wash(g, arch(rw.x, rw.y, rw.w, rw.h), '#F3C27A', R, { layers: 4, amt: 4, alpha: 0.5 });
  wash(g, [[rw.x, rw.y + 60], [rw.x + 80, rw.y + 60], [rw.x + 50, rw.y + rw.h], [rw.x, rw.y + rw.h]], '#B5577A', R, { layers: 3, amt: 4, alpha: 0.35 });
  pencil(g, arch(rw.x, rw.y, rw.w, rw.h), INK, R, 2.5, true, 0.6);
  // left window frame (Amma sits inside it, drawn live)
  pencil(g, arch(WIN.x + ox - 12, WIN.y - 12, WIN.w + 24, WIN.h + 24), INK, R, 3, true, 0.6);
  wash(g, rect(WIN.x + ox - 24, WIN.y + WIN.h + 8, WIN.w + 48, 18), '#B5694F', R, { layers: 3, amt: 3, alpha: 0.4 });
  // door surround
  wash(g, arch(DOOR.x + ox - 20, BASE3 - DOOR.h - 20, DOOR.w + 40, DOOR.h + 20), '#B5694F', R, { layers: 3, amt: 5, alpha: 0.25 });
  // bougainvillea and pots
  foliage(g, hx + 60, top + 60, 90, R, ['#b5577a', '#c46e8c', '#7e9a5b', '#a14a6b']);
  foliage(g, hx + hw - 40, top + 110, 70, R, ['#b5577a', '#c46e8c', '#7e9a5b']);
  for (const px of [hx + 250, hx + 560]) { wash(g, [[px - 34, BASE3 - 70], [px + 34, BASE3 - 70], [px + 24, BASE3], [px - 24, BASE3]], '#B5694F', R, { layers: 4, amt: 3, alpha: 0.4 }); foliage(g, px, BASE3 - 110, 55, R, ['#7E9A5B', '#5E7B45']); }
  paintGali(g, R, ox, hx, hw, top);
  wash(g, rect(-20, BASE3 - 6, W + 440, 200), '#D3B795', R, { layers: 6, amt: 12, alpha: 0.26 });
  for (let k = 0; k < 160; k++) { const px = R() * (W + 400), py = BASE3 + 30 + R() * 160; line(g, px, py, px + 14 + R() * 26, py, INK, R, 1, 0.16); }
  grainOver(g, W + 400, H, 13);
  S3.ox = ox;
  // window interior
  S3.room = mkCanvas(WIN.w, WIN.h); g = S3.room.getContext('2d');
  vgrad(g, 0, 0, WIN.w, WIN.h, [[0, '#F7CF8A'], [1, '#D99A5E']]);
  wash(g, rect(0, WIN.h * 0.62, WIN.w, WIN.h * 0.38), '#c0814f', R, { layers: 3, amt: 6, alpha: 0.3 });
  // door leaves
  S3.door = mkCanvas(DOOR.w, DOOR.h); g = S3.door.getContext('2d');
  wash(g, arch(0, 0, DOOR.w, DOOR.h), '#7A5038', R, { layers: 6, amt: 4, alpha: 0.35 });
  pencil(g, arch(0, 0, DOOR.w, DOOR.h), INK, R, 2.5, true, 0.6); line(g, DOOR.w / 2, DOOR.w / 2, DOOR.w / 2, DOOR.h, INK, R, 2, 0.5);
  for (const yy of [0.45, 0.7]) for (const xx of [0.22, 0.72]) pencil(g, rect(DOOR.w * xx - 22, DOOR.h * yy, 44, 70), INK, R, 1.4, true, 0.4);
}

function scene3(ctx, t) {
  const pol = easeInOut(ramp(t, 30.8, 32.8));
  const z = 1.0 + 0.05 * ramp(t, 23.75, 31) + 0.006 * Math.sin(t * 0.7), cx = 20 * Math.sin(t * 0.3) + 150 * pol, cy = 6 * Math.sin(t * 0.5);
  ctx.drawImage(S3.sky, -150 - cx * 0.05, 0);
  // first stars of the evening
  const Rs = rng(8); ctx.save(); ctx.fillStyle = '#fff4dc';
  for (let i = 0; i < 26; i++) { const x = Rs() * W, y = Rs() * 260; ctx.globalAlpha = 0.3 + 0.4 * (0.5 + 0.5 * Math.sin(t * 2 + i)); ctx.beginPath(); ctx.arc(x, y, 1.2 + Rs() * 1.6, 0, 6.283); ctx.fill(); }
  ctx.restore();
  ctx.save(); camera(ctx, cx * 0.4, cy * 0.4, 1 + (z - 1) * 0.4); ctx.drawImage(S3.far, -250, 260); ctx.restore();
  ctx.save(); camera(ctx, cx, cy, z);
  const ox = S3.ox; ctx.drawImage(S3.mid, -ox, 0);
  const flick = 0.85 + 0.08 * Math.sin(t * 7.3) + 0.05 * Math.sin(t * 13.1 + 1);
  // window: warm room and Amma reading
  ctx.save(); poly(ctx, arch(WIN.x, WIN.y, WIN.w, WIN.h)); ctx.clip();
  ctx.drawImage(S3.room, WIN.x, WIN.y); const am = SPR.amma_7, ah = 330, aw = am.width * ah / am.height;
  ctx.drawImage(am, WIN.x + WIN.w / 2 - aw / 2 + 4 * Math.sin(t * 0.6), WIN.y + WIN.h - ah + 50 + 3 * Math.sin(t * 1.1), aw, ah);
  ctx.fillStyle = `rgba(255,190,110,${0.12 * flick})`; ctx.fillRect(WIN.x, WIN.y, WIN.w, WIN.h);
  ctx.restore();
  // door ajar with light spilling out
  const dx = DOOR.x, dtop = BASE3 - DOOR.h;
  ctx.save(); ctx.fillStyle = '#F6C67E'; poly(ctx, arch(dx, dtop, DOOR.w, DOOR.h)); ctx.fill();
  ctx.translate(dx + DOOR.w, dtop); ctx.scale(0.72, 1); ctx.drawImage(S3.door, -DOOR.w, 0); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'screen'; const sp = ctx.createRadialGradient(dx + 40, BASE3, 10, dx + 40, BASE3, 360);
  sp.addColorStop(0, `rgba(255,200,120,${0.45 * flick})`); sp.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = sp; ctx.fillRect(dx - 400, BASE3 - 400, 900, 600); ctx.restore();
  // hanging lantern
  const lx = 1170, ly = 380 + 4 * Math.sin(t * 1.4);
  ctx.save(); ctx.strokeStyle = INK; ctx.globalAlpha = 0.6; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lx, 330); ctx.lineTo(lx, ly); ctx.stroke();
  const lg = ctx.createRadialGradient(lx, ly + 30, 4, lx, ly + 30, 120); lg.addColorStop(0, `rgba(255,214,140,${0.7 * flick})`); lg.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.globalAlpha = 1; ctx.fillStyle = lg; ctx.fillRect(lx - 120, ly - 90, 240, 240); ctx.fillStyle = '#5b4030'; ctx.fillRect(lx - 16, ly, 32, 54); ctx.fillStyle = '#FFD58A'; ctx.fillRect(lx - 10, ly + 8, 20, 38); ctx.restore();
  // the protective line: a gold dome drawn around the home
  const dk = easeInOut(ramp(t, 28.1, 29.8));
  if (dk > 0) {
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#E2B04F'; ctx.shadowColor = 'rgba(255,205,110,0.9)'; ctx.shadowBlur = 18 + 6 * Math.sin(t * 3);
    ctx.lineWidth = 5; ctx.globalAlpha = 0.85; ctx.beginPath();
    const N = 80; for (let i = 0; i <= N * dk; i++) { const a = Math.PI - (Math.PI * i) / N, x = 960 + Math.cos(a) * 560, y = 1035 - Math.sin(a) * 820 + 3 * Math.sin(i * 0.9 + t * 2); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke(); ctx.restore();
    motes(ctx, t, 61, 30, '#ffe3a0', [420, 230, 1080, 800], 2.4);
  }
  // Abba at his door, the police arriving from the right
  body(ctx, 'abba_0', 1060, 1012, 0.6, t, { phase: 0.7 });
  const px = lerp(2350, 1640, easeOut(ramp(t, 30.8, 32.7)));
  if (t > 30.7) body(ctx, 'police_1', px, 1012, 0.6, t, { flip: true, walk: 1 - ramp(t, 32.3, 32.8), phase: 1.9 });
  motes(ctx, t, 62, 22, '#ffdca0', [200, 300, 1700, 700], 2);
  ctx.restore();
  urdu(ctx, 'گھر کی رازداری', 960, 120, 92, t, 28.6, { dur: 1.2, out: 32.8 });
  dim(ctx, 0.42 * ramp(t, 33.0, 33.6));
  const ha = headOf('abba_0', 1060, 1012, 0.6), has = toScreen(cx, cy, z, ha.x, ha.y);
  const hp = headOf('police_1', 1640, 1012, 0.6), hps = toScreen(cx, cy, z, hp.x, hp.y);
  card(ctx, t, { x: 560, y: 500, seed: 53, t0: 33.2, from: { x: has.x, y: has.y, s: 0.25 }, tint: 'rgba(140,100,70,0.32)', faces: [{ key: 'abba_7' }] });
  card(ctx, t, { x: 1360, y: 500, seed: 67, t0: 34.3, from: { x: hps.x, y: hps.y, s: 0.25 }, tint: 'rgba(43,51,80,0.28)', faces: [{ key: 'police_6' }] });
  urdu(ctx, 'قانونی اختیار کے بغیر نہیں', 960, 900, 64, t, 34.9, { dur: 1.1, color: '#7E2E3C', halo: 'rgba(251,241,223,0.95)' });
}
