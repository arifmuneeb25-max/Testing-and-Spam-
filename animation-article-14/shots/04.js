// Scene 4 (36.95 to 50.35 s): custody. A dim room, a swinging bulb, the stamp: no torture. Faces soften.
const S4 = {};
function buildS4() {
  const R = rng(404); let g;
  S4.room = mkCanvas(W + 300, H + 200); g = S4.room.getContext('2d');
  vgrad(g, 0, 0, W + 300, H + 200, [[0, '#7F8796'], [0.7, '#959AA4'], [1, '#8a8c92']]);
  for (let i = 0; i < 26; i++) wash(g, circlePts(R() * (W + 300), R() * 850, 90 + R() * 220, 18, R, 0.4), i % 2 ? '#a3a8b2' : '#737b8a', R, { layers: 2, amt: 20, alpha: 0.12 });
  wash(g, rect(-20, 640, W + 340, 18), '#5d6270', R, { layers: 3, amt: 4, alpha: 0.3 }); // dado line
  wash(g, rect(-20, 660, W + 340, 260), '#7a7f8b', R, { layers: 4, amt: 8, alpha: 0.18 });
  wash(g, rect(-20, 900, W + 340, 400), '#6F6A66', R, { layers: 6, amt: 12, alpha: 0.3 });
  for (let k = 0; k < 14; k++) line(g, -20, 920 + k * 22, W + 320, 920 + k * 22 + (R() - 0.5) * 8, '#4d4845', R, 1.2, 0.2);
  // barred window
  const wx = 260, wy = 170, ww = 300, wh = 230;
  wash(g, rect(wx, wy, ww, wh), '#E9E4D6', R, { layers: 4, amt: 4, alpha: 0.6 });
  wash(g, rect(wx - 16, wy + wh, ww + 32, 18), '#5d6270', R, { layers: 3, amt: 3, alpha: 0.4 });
  for (let i = 1; i < 6; i++) wash(g, rect(wx + i * ww / 6 - 5, wy, 10, wh), '#3c3f48', R, { layers: 3, amt: 2, alpha: 0.5 });
  pencil(g, rect(wx, wy, ww, wh), '#2f3138', R, 3, true, 0.6);
  // table with papers and a cup
  const tx = 1330, ty = 760;
  wash(g, rect(tx, ty, 470, 28), '#6b4a36', R, { layers: 5, amt: 3, alpha: 0.45 });
  wash(g, rect(tx + 30, ty + 28, 22, 210), '#5a3c2b', R, { layers: 4, amt: 2, alpha: 0.45 }); wash(g, rect(tx + 418, ty + 28, 22, 210), '#5a3c2b', R, { layers: 4, amt: 2, alpha: 0.45 });
  wash(g, [[tx + 90, ty - 6], [tx + 230, ty - 12], [tx + 240, ty], [tx + 96, ty + 4]], '#f3eee0', R, { layers: 3, amt: 2, alpha: 0.7 });
  wash(g, rect(tx + 330, ty - 50, 44, 50), '#d9d2c2', R, { layers: 3, amt: 2, alpha: 0.6 });
  pencil(g, rect(tx, ty, 470, 28), INK, R, 2, true, 0.5);
  paintStation(g, R);
  grainOver(g, W + 300, H + 200, 17);
}

function scene4(ctx, t) {
  const warm = easeInOut(ramp(t, 46.2, 48.4));
  const z = 1.02 + 0.05 * ramp(t, 36.95, 44) + 0.005 * Math.sin(t * 0.8), cx = 15 * Math.sin(t * 0.35), cy = 6 * Math.sin(t * 0.5);
  ctx.save(); camera(ctx, cx, cy, z);
  ctx.drawImage(S4.room, -150, -100);
  wallClock(ctx, 1230, 350, t);
  // light shaft from the window, with dust in it
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const sg = ctx.createLinearGradient(400, 280, 700, 1000); sg.addColorStop(0, 'rgba(255,246,220,0.30)'); sg.addColorStop(1, 'rgba(255,246,220,0)');
  ctx.fillStyle = sg; ctx.globalAlpha = 0.8 + 0.2 * Math.sin(t * 0.7);
  ctx.beginPath(); ctx.moveTo(260, 400); ctx.lineTo(560, 400); ctx.lineTo(980, 1100); ctx.lineTo(520, 1100); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.moveTo(260, 400); ctx.lineTo(560, 400); ctx.lineTo(980, 1100); ctx.lineTo(520, 1100); ctx.closePath(); ctx.clip();
  motes(ctx, t, 71, 60, '#fff8e6', [250, 380, 760, 720], 2.2); ctx.restore();
  // swinging bulb and its pool of light
  const th = 0.075 * Math.sin(t * 1.55), bx = 900 + Math.sin(th) * 330, byy = -40 + Math.cos(th) * 330;
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const pool = ctx.createRadialGradient(bx + (bx - 900) * 1.5, 960, 20, bx + (bx - 900) * 1.5, 960, 520);
  pool.addColorStop(0, `rgba(255,214,150,${0.32 + 0.12 * warm})`); pool.addColorStop(1, 'rgba(255,214,150,0)');
  ctx.fillStyle = pool; ctx.save(); ctx.translate(0, 960); ctx.scale(1, 0.4); ctx.translate(0, -960); ctx.fillRect(0, 300, 1920, 1400); ctx.restore();
  const cone = ctx.createLinearGradient(bx, byy, bx, 1000); cone.addColorStop(0, 'rgba(255,220,160,0.28)'); cone.addColorStop(1, 'rgba(255,220,160,0)');
  ctx.fillStyle = cone; ctx.beginPath(); ctx.moveTo(bx - 20, byy + 20); ctx.lineTo(bx + 20, byy + 20); ctx.lineTo(bx + (bx - 900) * 1.5 + 420, 1000); ctx.lineTo(bx + (bx - 900) * 1.5 - 420, 1000); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.strokeStyle = '#2b2b30'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(900, -40); ctx.lineTo(bx, byy); ctx.stroke();
  ctx.fillStyle = '#3a3a40'; ctx.beginPath(); ctx.moveTo(bx - 34, byy + 24); ctx.lineTo(bx + 34, byy + 24); ctx.lineTo(bx + 14, byy); ctx.lineTo(bx - 14, byy); ctx.closePath(); ctx.fill();
  const bg = ctx.createRadialGradient(bx, byy + 34, 2, bx, byy + 34, 70); bg.addColorStop(0, 'rgba(255,236,180,1)'); bg.addColorStop(0.3, 'rgba(255,220,150,0.6)'); bg.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = bg; ctx.fillRect(bx - 70, byy - 36, 140, 140); ctx.restore();
  // people
  body(ctx, 'detainee_1', 720, 1010, 0.66, t, { phase: 0.4 });
  body(ctx, 'police_0', 1390, 1010, 0.64, t, { phase: 2.2, dark: 0.3 * (1 - warm) });
  ctx.restore();
  // warmth returns to the room
  if (warm > 0) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = `rgba(255,190,120,${0.45 * warm})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  // the stamp
  const sk = ramp(t, 38.5, 38.78);
  if (sk > 0) {
    const out = easeIn(ramp(t, 41.3, 41.9)); if (out < 1) {
      ctx.save(); ctx.translate(960, 175 - out * 320); ctx.rotate(-0.07); const sc = lerp(1.8, 1, easeOut(sk)); ctx.scale(sc, sc); ctx.globalAlpha = clamp(sk * 2) * 0.92;
      ctx.strokeStyle = '#8E2B2B'; ctx.lineWidth = 6; const Rr = rng(5); poly(ctx, jit(subdiv(rect(-300, -80, 600, 160), 10), Rr, 5)); ctx.stroke();
      ctx.lineWidth = 2.5; poly(ctx, jit(subdiv(rect(-284, -66, 568, 132), 10), Rr, 4)); ctx.stroke();
      ctx.font = '700 86px Nastaliq'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl'; ctx.fillStyle = '#8E2B2B'; ctx.fillText('تشدد ممنوع', 0, 4);
      ctx.restore();
    }
  }
  dim(ctx, 0.42 * ramp(t, 41.6, 42.2));
  const hd = headOf('detainee_1', 720, 1010, 0.66), hds = toScreen(cx, cy, z, hd.x, hd.y);
  const hp = headOf('police_0', 1390, 1010, 0.64), hps = toScreen(cx, cy, z, hp.x, hp.y);
  card(ctx, t, { x: 560, y: 520, seed: 83, t0: 41.8, from: { x: hds.x, y: hds.y, s: 0.25 }, tint: 'rgba(130,140,160,0.35)', faces: [{ key: 'detainee_5', to: 47.2 }, { key: 'detainee_7', from: 47.2 }] });
  card(ctx, t, { x: 1360, y: 520, seed: 97, t0: 42.9, from: { x: hps.x, y: hps.y, s: 0.25 }, tint: 'rgba(43,51,80,0.30)', faces: [{ key: 'police_5', to: 46.4 }, { key: 'police_4', from: 46.4 }] });
}
