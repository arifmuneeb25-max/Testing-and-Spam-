// Scene 5 (50.35 to 60 s): sunrise. All seven pop up like a pop-up book; the closing line writes in.
const S5 = {};
function buildS5() {
  const R = rng(505); let g;
  S5.sky = mkCanvas(W + 300, H); g = S5.sky.getContext('2d');
  vgrad(g, 0, 0, W + 300, H, [[0, '#EDB98F'], [0.4, '#F6D3A2'], [0.75, '#FBE7C2'], [1, '#FBEBD0']]);
  for (let i = 0; i < 8; i++) { const cx = R() * (W + 300), cy = 80 + R() * 260; for (let k = 0; k < 5; k++) wash(g, circlePts(cx + k * 46, cy + (R() - 0.5) * 20, 40 + R() * 40, 14, R, 0.4), '#fff3dc', R, { layers: 2, amt: 10, alpha: 0.22 }); }
  S5.far = mkCanvas(W + 500, 700); g = S5.far.getContext('2d');
  for (let x = 0; x < W + 500; x += 120 + R() * 110) { const h = 150 + R() * 190, w = 110 + R() * 140; wash(g, rect(x, 690 - h, w, h + 30), '#d9ab8e', R, { layers: 3, amt: 8, alpha: 0.2 });
    if (R() < 0.3) wash(g, circlePts(x + w / 2, 690 - h, w * 0.34, 20), '#d29f84', R, { layers: 3, amt: 6, alpha: 0.2 }); }
  paintMosque(g, R, 560, 520);
  S5.mid = mkCanvas(W + 400, H); g = S5.mid.getContext('2d');
  let x = 0; const pal = ['#ECDDBF', '#E3C08D', '#E6C79A', '#D9A487'];
  for (let i = 0; x < W + 400; i++) { const w = 300 + R() * 160, h = 260 + R() * 130; paintBuilding(g, x, 860, w, h, pal[i % 4], R, { balcony: R() < 0.4 }); if (R() < 0.6) foliage(g, x + w * 0.5, 860 - h * 0.7, 55, R, ['#b5577a', '#c46e8c', '#7e9a5b']); x += w + 8; }
  wash(g, rect(-20, 854, W + 440, 260), '#E1CBA6', R, { layers: 6, amt: 12, alpha: 0.28 });
  grainOver(g, W + 400, H, 23);
}
const ROW = ['amma_0', 'abba_0', 'sana_0', 'ali_0', 'bilal_0', 'detainee_0', 'police_0'];
function scene5(ctx, t) {
  const z = 1.0 + 0.045 * ramp(t, 50.35, 60) + 0.004 * Math.sin(t * 0.8), cx = 12 * Math.sin(t * 0.3), cy = 8 * Math.sin(t * 0.4) - 10 * ramp(t, 50.35, 60);
  ctx.drawImage(S5.sky, -150 - cx * 0.05, 0);
  // the sun rises behind the town
  const sy = lerp(760, 610, easeOut(ramp(t, 50.0, 58)));
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  ctx.translate(960, sy); ctx.rotate(t * 0.03);
  for (let i = 0; i < 14; i++) { ctx.rotate(6.283 / 14); ctx.globalAlpha = 0.07 + 0.03 * Math.sin(t + i); ctx.fillStyle = '#fff0c8'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1400, -70); ctx.lineTo(1400, 70); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  ctx.save(); const cg = ctx.createRadialGradient(960, sy, 60, 960, sy, 520); cg.addColorStop(0, 'rgba(255,236,190,0.95)'); cg.addColorStop(0.3, 'rgba(255,214,150,0.5)'); cg.addColorStop(1, 'rgba(255,214,150,0)');
  ctx.fillStyle = cg; ctx.fillRect(400, sy - 520, 1120, 1040); ctx.fillStyle = '#FFEFC9'; ctx.beginPath(); ctx.arc(960, sy, 110 + 3 * Math.sin(t * 2), 0, 6.283); ctx.fill(); ctx.restore();
  birds(ctx, t, 9, 6, 150);
  kite(ctx, 260 + 20 * Math.sin(t * 0.4), 170 + 12 * Math.sin(t * 0.7), 34, '#B5577A', t, 0);
  kite(ctx, 1700 + 16 * Math.sin(t * 0.5 + 1), 120 + 10 * Math.sin(t * 0.8), 28, '#E2B04F', t, 2);
  ctx.save(); camera(ctx, cx * 0.4, cy * 0.4, 1 + (z - 1) * 0.4); ctx.drawImage(S5.far, -250, 250); ctx.restore();
  ctx.save(); camera(ctx, cx, cy, z); ctx.drawImage(S5.mid, -200, 0);
  waveFlag(ctx, 70, 380, 110, 74, t, 640);
  ROW.forEach((key, i) => {
    const p0 = 50.6 + i * 0.3, k = ramp(t, p0, p0 + 0.55); if (k <= 0) return;
    body(ctx, key, 250 + i * 237, 1022, 0.6, t, { popY: Math.max(0.02, easeBack(k)), phase: i * 0.9 });
  });
  motes(ctx, t, 91, 40, '#fff2cc', [0, 200, W, 700], 2.4);
  ctx.restore();
  urdu(ctx, 'انسانی وقار اور رازداری', 960, 118, 86, t, 53.6, { dur: 1.3 });
  urdu(ctx, 'ہر شخص کا بنیادی حق ہے', 960, 238, 66, t, 55.0, { dur: 1.2, color: '#7E2E3C' });
  urdu(ctx, 'آرٹیکل ۱۴، آئینِ پاکستان', 960, 362, 40, t, 56.4, { dur: 1.0, color: '#2F5D46' });
}
