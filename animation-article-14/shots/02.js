// Scene 2 (12.65 to 23.75 s): the constitution rises, opens, and Article 14 writes itself in.
const S2 = {};
const PW = 560, PH = 720;

function paintPage(g, R, tint = '#FBF3E2') {
  wash(g, rect(4, 4, PW - 8, PH - 8), tint, R, { layers: 4, amt: 4, alpha: 0.5 });
  g.fillStyle = tint; g.fillRect(10, 10, PW - 20, PH - 20);
  const gr = g.createLinearGradient(0, 0, PW, 0); gr.addColorStop(0, 'rgba(120,85,50,0.10)'); gr.addColorStop(0.15, 'rgba(120,85,50,0)');
  gr.addColorStop(0.85, 'rgba(120,85,50,0)'); gr.addColorStop(1, 'rgba(120,85,50,0.14)'); g.fillStyle = gr; g.fillRect(0, 0, PW, PH);
  grainOver(g, PW, PH, 77, 2500);
}

function buildS2() {
  const R = rng(202); let g;
  S2.wall = mkCanvas(W + 300, H + 200); g = S2.wall.getContext('2d');
  vgrad(g, 0, 0, W + 300, H + 200, [[0, '#F1DCBA'], [0.7, '#EBD2AA'], [1, '#E2C397']]);
  for (let i = 0; i < 18; i++) wash(g, circlePts(R() * (W + 300), R() * 700, 120 + R() * 200, 20, R, 0.3), '#f7e9d0', R, { layers: 2, amt: 20, alpha: 0.12 });
  paintLibrary(g, R);
  // desk
  wash(g, rect(-20, 860, W + 340, 360), '#8B6248', R, { layers: 6, amt: 10, alpha: 0.28 });
  wash(g, rect(-20, 860, W + 340, 20), '#6d4a36', R, { layers: 3, amt: 4, alpha: 0.35 });
  for (let k = 0; k < 90; k++) { const y = 890 + R() * 300, x = R() * (W + 300); line(g, x, y, x + 120 + R() * 300, y + (R() - 0.5) * 6, '#5a3a28', R, 1.2, 0.2); }
  grainOver(g, W + 300, H + 200, 9);
  // cover
  S2.cover = mkCanvas(PW, PH); g = S2.cover.getContext('2d');
  wash(g, rect(0, 0, PW, PH), '#2F5D46', R, { layers: 7, amt: 5, alpha: 0.32 });
  g.fillStyle = 'rgba(47,93,70,0.55)'; g.fillRect(6, 6, PW - 12, PH - 12);
  pencil(g, rect(28, 28, PW - 56, PH - 56), '#D8AE55', R, 3, true, 0.8);
  pencil(g, rect(40, 40, PW - 80, PH - 80), '#D8AE55', R, 1.5, true, 0.6);
  // crescent and star
  g.save(); g.fillStyle = '#E2B85E'; g.beginPath(); g.arc(PW / 2, 250, 70, 0, 6.283); g.fill();
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(PW / 2 + 26, 236, 60, 0, 6.283); g.fill(); g.restore();
  g.save(); g.fillStyle = '#E2B85E'; g.translate(PW / 2 + 40, 222); g.rotate(-0.3); g.beginPath();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 9 : 22, a = (i / 10) * 6.283 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore();
  g.save(); g.font = '700 64px Nastaliq'; g.textAlign = 'center'; g.direction = 'rtl'; g.fillStyle = '#E8C46C';
  g.fillText('آئینِ پاکستان', PW / 2, 470); g.font = '400 34px Nastaliq'; g.fillText('اسلامی جمہوریہ پاکستان', PW / 2, 560); g.restore();
  grainOver(g, PW, PH, 33, 3000);
  // inside pages
  S2.pageL = mkCanvas(PW, PH); g = S2.pageL.getContext('2d'); paintPage(g, R);
  // scales of justice sketch
  const cx = PW / 2;
  pencil(g, [[cx, 170], [cx, 560]], INK, R, 3, false, 0.7);
  pencil(g, [[cx - 170, 230], [cx + 170, 230]], INK, R, 3, false, 0.7);
  wash(g, [[cx - 70, 560], [cx + 70, 560], [cx + 95, 600], [cx - 95, 600]], '#C99A3B', R, { layers: 4, amt: 3, alpha: 0.35 });
  for (const sx of [-170, 170]) {
    pencil(g, [[cx + sx, 230], [cx + sx - 60, 380]], INK, R, 1.5, false, 0.6); pencil(g, [[cx + sx, 230], [cx + sx + 60, 380]], INK, R, 1.5, false, 0.6);
    const bowl = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12; bowl.push([cx + sx - 75 * Math.cos(a), 380 + 34 * Math.sin(a)]); }
    wash(g, bowl, '#C99A3B', R, { layers: 4, amt: 3, alpha: 0.35 }); pencil(g, bowl, INK, R, 2, true, 0.6);
  }
  wash(g, circlePts(cx, 160, 16), '#C99A3B', R, { layers: 3, amt: 2, alpha: 0.5 });
  for (let i = 0; i < 4; i++) foliage(g, [70, PW - 70, 70, PW - 70][i], [70, 70, PH - 70, PH - 70][i], 26, R, ['#7E9A5B', '#b5577a']);
  S2.pageR = mkCanvas(PW, PH); g = S2.pageR.getContext('2d'); paintPage(g, R);
  pencil(g, rect(36, 36, PW - 72, PH - 72), '#C99A3B', R, 1.5, true, 0.45);
}

function scene2(ctx, t) {
  const rise = easeBack(ramp(t, 12.65, 13.6)), open = easeInOut(ramp(t, 13.9, 15.0));
  const push = easeInOut(ramp(t, 15.1, 23.75));
  const z = 1 + 0.17 * push + 0.006 * Math.sin(t * 0.8), cx = 150 * push + 8 * Math.sin(t * 0.4), cy = -10 * push + 5 * Math.sin(t * 0.6);
  ctx.save(); camera(ctx, cx * 0.5, cy * 0.5, 1 + (z - 1) * 0.5); ctx.drawImage(S2.wall, -150, -100); ctx.restore();
  // light rays from the upper left, slowly turning
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(140, -180); ctx.rotate(0.05 * Math.sin(t * 0.25));
  for (let i = 0; i < 8; i++) {
    const a = 0.35 + i * 0.13, w = 0.035 + 0.02 * ((i * 7) % 3);
    ctx.globalAlpha = 0.10 + 0.05 * Math.sin(t * 0.8 + i * 1.7);
    ctx.fillStyle = '#fff1cf'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a - w) * 2600, Math.sin(a - w) * 2600); ctx.lineTo(Math.cos(a + w) * 2600, Math.sin(a + w) * 2600); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.save(); camera(ctx, cx, cy, z);
  const by = 540 + lerp(820, 0, rise), top = by - PH / 2, spine = lerp(960 + PW / 2, 960, open);
  // shadow on the desk
  ctx.save(); ctx.globalAlpha = 0.3 * clamp(rise); const sg = ctx.createRadialGradient(spine, top + PH + 10, 20, spine, top + PH + 10, PW * 1.3);
  sg.addColorStop(0, 'rgba(60,35,20,0.8)'); sg.addColorStop(1, 'rgba(60,35,20,0)'); ctx.fillStyle = sg;
  ctx.translate(0, top + PH + 10); ctx.scale(1, 0.12); ctx.translate(0, -(top + PH + 10)); ctx.fillRect(spine - PW * 1.4, top + PH - 400, PW * 2.8, 800); ctx.restore();
  // page block under the cover (left of the spine)
  for (let k = 6; k > 0; k--) { ctx.fillStyle = k % 2 ? '#e8dcc4' : '#f3e9d6'; ctx.fillRect(spine - PW - k * 2, top + k * 2, PW, PH); }
  ctx.drawImage(S2.pageL, spine - PW, top);
  ctx.save(); ctx.globalAlpha = 0.55 * open; const gs = ctx.createLinearGradient(spine - 60, 0, spine + 60, 0);
  gs.addColorStop(0, 'rgba(90,60,40,0)'); gs.addColorStop(0.5, 'rgba(90,60,40,0.5)'); gs.addColorStop(1, 'rgba(90,60,40,0)'); ctx.fillStyle = gs; ctx.fillRect(spine - 60, top, 120, PH); ctx.restore();
  // cover: rotates about the spine from lying on the left to lying on the right
  const a = open * Math.PI, cw = PW * Math.cos(a);
  ctx.save(); ctx.translate(spine, top);
  if (a < Math.PI / 2) { ctx.scale(Math.max(0.001, Math.cos(a)), 1); ctx.drawImage(S2.cover, -PW, 0, PW, PH); }
  else { ctx.scale(Math.max(0.001, -Math.cos(a)), 1); ctx.drawImage(S2.pageR, 0, 0); }
  ctx.restore();
  if (cw > 0) { ctx.save(); ctx.globalAlpha = 0.25 * Math.sin(a); ctx.fillStyle = '#3b2418'; ctx.fillRect(spine - cw, top, cw, PH); ctx.restore(); }
  // the text on the right page, written in once the book lies open
  const px = spine + PW / 2;
  urdu(ctx, 'آرٹیکل ۱۴', px, top + 115, 84, t, 15.0, { dur: 1.0, color: '#2F5D46' });
  if (t > 15.9) { ctx.save(); ctx.strokeStyle = '#C99A3B'; ctx.lineWidth = 3; ctx.globalAlpha = 0.8; const k = easeOut(ramp(t, 15.9, 16.5)); ctx.beginPath(); ctx.moveTo(px + 150, top + 190); ctx.lineTo(px + 150 - 300 * k, top + 190); ctx.stroke(); ctx.restore(); }
  urdu(ctx, 'ہر انسان کا وقار', px, top + 280, 52, t, 16.3, { dur: 0.9 });
  urdu(ctx, 'اور عزت محفوظ ہے', px, top + 370, 52, t, 17.0, { dur: 0.9 });
  urdu(ctx, 'انسانی وقار', px, top + 500, 60, t, 18.6, { dur: 0.8, color: '#7E2E3C' });
  urdu(ctx, 'ناقابلِ پامالی ہے', px, top + 600, 60, t, 19.3, { dur: 1.0, color: '#7E2E3C' });
  if (t > 20.3) { ctx.save(); ctx.strokeStyle = '#C99A3B'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.globalAlpha = 0.85; const k = easeOut(ramp(t, 20.3, 21.0)); ctx.beginPath();
    for (let i = 0; i <= 30 * k; i++) { const x = px + 190 - i * 12.7, y = top + 655 + 4 * Math.sin(i * 0.7); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore(); }
  waveFlag(ctx, 1640, 560, 150, 100, t, 300);
  motes(ctx, t, 44, 55, '#ffe7a8', [300, 80, 1400, 820], 2.6);
  ctx.restore();
}
