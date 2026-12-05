// Scene-specific backdrops: college campus, law library, gali home, police station, morning mohalla.
function bricks(g, x, y, w, h, R, a = 0.16) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.strokeStyle = '#6e3324'; g.lineWidth = 1.1; g.globalAlpha = a;
  for (let yy = y + 8, r = 0; yy < y + h; yy += 15, r++) {
    g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy + (R() - 0.5) * 2); g.stroke();
    for (let xx = x + (r % 2) * 17; xx < x + w; xx += 34) if (R() < 0.75) { g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx, yy + 15); g.stroke(); }
  }
  g.restore();
}
function sign(g, text, x, y, w, h, R, bg = '#F4EBD8', fg = '#2F5D46', size = 44) {
  wash(g, rect(x, y, w, h), bg, R, { layers: 4, amt: 3, alpha: 0.6 }); g.fillStyle = bg; g.fillRect(x + 4, y + 4, w - 8, h - 8);
  pencil(g, rect(x, y, w, h), INK, R, 2, true, 0.6);
  g.save(); g.font = `700 ${size}px Nastaliq`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = fg; g.fillText(text, x + w / 2, y + h / 2 + 4); g.restore();
}

// ---------- scene 1: college ----------
function collegeWing(g, R, x, base, w, h) {
  const top = base - h;
  wash(g, rect(x, top, w, h), '#B8664B', R, { layers: 6, amt: 8, alpha: 0.26 }); bricks(g, x, top, w, h, R);
  wash(g, rect(x - 10, top - 26, w + 20, 30), '#F1E6D2', R, { layers: 4, amt: 4, alpha: 0.5 });
  for (let px = x; px < x + w; px += 60) wash(g, rect(px, top - 46, 16, 22), '#F1E6D2', R, { layers: 3, amt: 2, alpha: 0.5 });
  wash(g, rect(x, base - h * 0.5 - 12, w, 16), '#F1E6D2', R, { layers: 3, amt: 3, alpha: 0.5 });
  const n = Math.floor(w / 130);
  for (let i = 0; i < n; i++) {
    const ax = x + 20 + i * (w - 40) / n, aw = (w - 40) / n - 26;
    wash(g, arch(ax, base - h * 0.5 + 26, aw, h * 0.5 - 26), '#4d3029', R, { layers: 4, amt: 4, alpha: 0.33 }); // ground arcade
    pencil(g, arch(ax - 6, base - h * 0.5 + 20, aw + 12, h * 0.5 - 20), '#F1E6D2', R, 5, false, 0.8);
    const wx = ax + aw * 0.22, ww = aw * 0.56, wy = top + 40;
    wash(g, arch(wx, wy, ww, ww * 1.5), '#5d5a68', R, { layers: 3, amt: 3, alpha: 0.35 }); pencil(g, arch(wx - 5, wy - 5, ww + 10, ww * 1.5 + 5), '#F1E6D2', R, 4, false, 0.8);
  }
  pencil(g, rect(x, top, w, h), INK, R, 2, true, 0.45);
}
function paintCampus(g, R, base) {
  collegeWing(g, R, 0, base, 1250, 440);
  // clock tower
  const tx = 1270, tw = 230, th = 760, tt = base - th;
  wash(g, rect(tx, tt, tw, th), '#B05E45', R, { layers: 6, amt: 6, alpha: 0.28 }); bricks(g, tx, tt, tw, th, R);
  wash(g, rect(tx - 12, tt - 20, tw + 24, 24), '#F1E6D2', R, { layers: 4, amt: 3, alpha: 0.6 });
  const dome = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; dome.push([tx + tw / 2 - Math.cos(a) * 95, tt - 20 - Math.sin(a) * 120 - (i === 8 ? 60 : 0)]); }
  wash(g, dome, '#EFE3CC', R, { layers: 5, amt: 4, alpha: 0.5 }); pencil(g, dome, INK, R, 2, true, 0.5);
  wash(g, circlePts(tx + tw / 2, tt + 120, 78, 40), '#FBF5E6', R, { layers: 4, amt: 2, alpha: 0.85 }); pencil(g, circlePts(tx + tw / 2, tt + 120, 78, 40), INK, R, 3, true, 0.7);
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; line(g, tx + tw / 2 + Math.cos(a) * 62, tt + 120 + Math.sin(a) * 62, tx + tw / 2 + Math.cos(a) * 72, tt + 120 + Math.sin(a) * 72, INK, R, 2, 0.6); }
  line(g, tx + tw / 2, tt + 120, tx + tw / 2 - 36, tt + 104, INK, R, 4, 0.8); line(g, tx + tw / 2, tt + 120, tx + tw / 2 + 8, tt + 62, INK, R, 3, 0.8);
  wash(g, arch(tx + 70, base - 260, 90, 260), '#4d3029', R, { layers: 4, amt: 3, alpha: 0.4 }); pencil(g, arch(tx + 64, base - 266, 102, 266), '#F1E6D2', R, 5, false, 0.8);
  pencil(g, rect(tx, tt, tw, th), INK, R, 2, true, 0.5);
  collegeWing(g, R, 1520, base, 500, 400);
  // gate with sign
  const gx = 2060;
  for (const px of [gx, gx + 420]) { wash(g, rect(px, base - 420, 80, 420), '#B05E45', R, { layers: 5, amt: 4, alpha: 0.32 }); bricks(g, px, base - 420, 80, 420, R); wash(g, rect(px - 10, base - 440, 100, 26), '#F1E6D2', R, { layers: 3, amt: 2, alpha: 0.6 }); pencil(g, rect(px, base - 420, 80, 420), INK, R, 2, true, 0.5); }
  sign(g, 'سٹی کالج', gx + 60, base - 400, 380, 90, R, '#F4EBD8', '#2F5D46', 50);
  for (let k = 0; k < 9; k++) line(g, gx + 100 + k * 36, base - 300, gx + 100 + k * 36, base, '#2e2e33', R, 3, 0.55);
  line(g, gx + 90, base - 300, gx + 410, base - 300, '#2e2e33', R, 3, 0.55);
  wash(g, rect(-20, base - 30, 3240, 40), '#8FA864', R, { layers: 4, amt: 8, alpha: 0.3 }); // lawn strip
}
function paintCampusFront(g, R, base) {
  for (let x = 0; x < 3200; x += 70) if (x < 2040 || x > 2580) foliage(g, x + 30, base - 10, 34, R, ['#5E7B45', '#6d8a4f', '#7E9A5B']);
  // notice board
  const nx = 300; wash(g, rect(nx, base - 230, 220, 140), '#A9784F', R, { layers: 4, amt: 3, alpha: 0.5 });
  for (let k = 0; k < 6; k++) wash(g, rect(nx + 16 + (k % 3) * 66, base - 216 + Math.floor(k / 3) * 62, 52, 50), '#F7F1E4', R, { layers: 2, amt: 3, alpha: 0.75 });
  pencil(g, rect(nx, base - 230, 220, 140), INK, R, 2, true, 0.55); line(g, nx + 30, base - 90, nx + 30, base + 20, INK, R, 4, 0.6); line(g, nx + 190, base - 90, nx + 190, base + 20, INK, R, 4, 0.6);
  // bench
  const bx = 1700; wash(g, rect(bx, base + 10, 220, 16), '#7A5640', R, { layers: 3, amt: 2, alpha: 0.5 }); wash(g, rect(bx, base - 40, 220, 14), '#7A5640', R, { layers: 3, amt: 2, alpha: 0.5 });
  for (const lx of [bx + 14, bx + 196]) line(g, lx, base - 40, lx, base + 60, '#3e3a3a', R, 4, 0.6);
}

// ---------- scene 2: law library ----------
function shelf(g, R, x, y, w, h) {
  wash(g, rect(x, y, w, h), '#6b4a36', R, { layers: 5, amt: 4, alpha: 0.4 });
  const cols = ['#7E2E3C', '#2F5D46', '#2B3350', '#8B6248', '#5c3a2a', '#9a7b4a', '#3f5f6f'];
  for (let sy = y + 20; sy < y + h - 40; sy += 150) {
    wash(g, rect(x + 10, sy + 120, w - 20, 14), '#4e3326', R, { layers: 3, amt: 2, alpha: 0.5 });
    for (let bx = x + 16; bx < x + w - 40;) {
      const bw = 18 + R() * 18, bh = 85 + R() * 30, c = cols[Math.floor(R() * cols.length)];
      wash(g, rect(bx, sy + 120 - bh, bw, bh), c, R, { layers: 3, amt: 2, alpha: 0.5 });
      line(g, bx + 3, sy + 120 - bh + 16, bx + bw - 3, sy + 120 - bh + 16, '#D8AE55', R, 1.5, 0.6); line(g, bx + 3, sy + 112, bx + bw - 3, sy + 112, '#D8AE55', R, 1.5, 0.6);
      bx += bw + 2;
    }
  }
  pencil(g, rect(x, y, w, h), INK, R, 3, true, 0.5);
}
function paintLibrary(g, R) { shelf(g, R, 0, 60, 520, 860); shelf(g, R, 1700, 60, 560, 860); }
let FLAG = null;
function buildFlag() {
  FLAG = mkCanvas(300, 200); const g = FLAG.getContext('2d');
  g.fillStyle = '#F7F3E8'; g.fillRect(0, 0, 75, 200); g.fillStyle = '#115C36'; g.fillRect(75, 0, 225, 200);
  g.fillStyle = '#F7F3E8'; g.beginPath(); g.arc(190, 100, 58, 0, 6.283); g.fill();
  g.fillStyle = '#115C36'; g.beginPath(); g.arc(206, 86, 52, 0, 6.283); g.fill();
  g.save(); g.fillStyle = '#F7F3E8'; g.translate(222, 74); g.rotate(-0.5); g.beginPath();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 8 : 19, a = (i / 10) * 6.283 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore();
  grainOver(g, 300, 200, 3, 600);
}
function waveFlag(ctx, x, y, w, h, t, pole = 260) { // x,y = top of pole; flag hangs to the right
  ctx.save(); ctx.strokeStyle = '#4a3a30'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.lineTo(x, y + pole); ctx.stroke();
  const n = 30, sw = FLAG.width / n;
  for (let i = 0; i < n; i++) {
    const k = i / n, dy = Math.sin(t * 4 - i * 0.45) * 9 * k, sh = 1 - 0.12 * k * (0.5 + 0.5 * Math.sin(t * 4 - i * 0.45));
    ctx.drawImage(FLAG, i * sw, 0, sw + 1, FLAG.height, x + k * w, y + dy + (1 - sh) * h / 2, w / n + 1, h * sh);
    ctx.fillStyle = `rgba(0,0,0,${0.08 * (0.5 + 0.5 * Math.cos(t * 4 - i * 0.45))})`; ctx.fillRect(x + k * w, y + dy, w / n + 1, h * sh);
  }
  ctx.restore();
}

// ---------- scene 3: gali home ----------
function paintGali(g, R, ox, hx, hw, top) {
  // water tank and dish on the roof
  const wx = hx + hw - 230; wash(g, rect(wx, top - 140, 130, 110), '#2f3034', R, { layers: 5, amt: 3, alpha: 0.4 });
  for (let k = 1; k < 4; k++) line(g, wx, top - 140 + k * 26, wx + 130, top - 140 + k * 26, '#55575d', R, 1.5, 0.5);
  wash(g, rect(wx - 10, top - 34, 150, 8), '#2f3034', R, { layers: 2, amt: 2, alpha: 0.5 });
  const dish = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * 0.2 + Math.PI * 0.8 * i / 12; dish.push([hx + 160 + Math.cos(a) * 46, top - 70 + Math.sin(a) * 30]); }
  wash(g, dish, '#d9d5cc', R, { layers: 3, amt: 2, alpha: 0.6 }); line(g, hx + 160, top - 50, hx + 160, top - 26, INK, R, 3, 0.6);
  // electric pole and sagging wires
  const px = ox + 150; wash(g, rect(px, 120, 22, 900), '#5a5550', R, { layers: 4, amt: 3, alpha: 0.45 }); wash(g, rect(px - 70, 150, 162, 12), '#5a5550', R, { layers: 3, amt: 2, alpha: 0.5 });
  g.save(); g.strokeStyle = '#2b2a2a'; g.globalAlpha = 0.55; g.lineWidth = 1.8;
  for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(px - 60 + k * 50, 156); g.quadraticCurveTo(px + 700, 300 + k * 26, W + 400, 140 + k * 20); g.stroke(); }
  g.beginPath(); g.moveTo(px + 30, 160); g.quadraticCurveTo(hx + 80, top + 40, hx + 30, top + 10); g.stroke(); g.restore();
  // nameplate by the door
  sign(g, 'مکان نمبر ۱۴', ox + 890, BASE3 - 470, 150, 52, R, '#F4EBD8', '#4A3226', 26);
  // motorbike parked by the right wall
  const mx = hx - 280, my = BASE3 + 40;
  for (const wx2 of [mx, mx + 150]) { g.save(); g.strokeStyle = '#26262a'; g.lineWidth = 8; g.globalAlpha = 0.75; g.beginPath(); g.arc(wx2, my, 34, 0, 6.283); g.stroke(); g.restore(); }
  wash(g, [[mx + 10, my - 30], [mx + 120, my - 40], [mx + 150, my - 6], [mx + 40, my - 6]], '#A3332E', R, { layers: 4, amt: 3, alpha: 0.5 });
  wash(g, rect(mx + 30, my - 52, 80, 14), '#1f1f22', R, { layers: 3, amt: 2, alpha: 0.6 }); line(g, mx + 140, my - 40, mx + 160, my - 90, '#26262a', R, 4, 0.7); line(g, mx + 146, my - 90, mx + 176, my - 92, '#26262a', R, 4, 0.7);
  // lane drain
  wash(g, rect(-20, BASE3 + 120, W + 440, 16), '#7d6a58', R, { layers: 3, amt: 3, alpha: 0.3 });
}

// ---------- scene 4: police station ----------
function paintStation(g, R) {
  const ox = 150, oy = 100; // room canvas offset
  sign(g, 'پولیس اسٹیشن', ox + 1340, oy + 110, 300, 84, R, '#2B3350', '#F4EBD8', 42);
  const nx = ox + 620, ny = oy + 200; wash(g, rect(nx, ny, 270, 190), '#A9784F', R, { layers: 4, amt: 3, alpha: 0.55 });
  for (let k = 0; k < 6; k++) wash(g, rect(nx + 18 + (k % 3) * 82, ny + 16 + Math.floor(k / 3) * 86, 66, 72), k === 1 ? '#f1d7c6' : '#F7F1E4', R, { layers: 2, amt: 3, alpha: 0.8 });
  pencil(g, rect(nx, ny, 270, 190), INK, R, 2, true, 0.55);
  const ax = ox + 1790, ay = oy + 420; wash(g, rect(ax, ay, 210, 480), '#7d8590', R, { layers: 5, amt: 3, alpha: 0.5 });
  line(g, ax + 105, ay + 10, ax + 105, ay + 470, '#3c3f48', R, 2, 0.6); wash(g, rect(ax + 86, ay + 220, 8, 40), '#c9c3b5', R, { layers: 2, amt: 1, alpha: 0.7 }); wash(g, rect(ax + 116, ay + 220, 8, 40), '#c9c3b5', R, { layers: 2, amt: 1, alpha: 0.7 });
  pencil(g, rect(ax, ay, 210, 480), INK, R, 2, true, 0.5);
}
function wallClock(ctx, x, y, t) {
  ctx.save(); ctx.fillStyle = '#F7F1E4'; ctx.strokeStyle = '#3a3030'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, 52, 0, 6.283); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 2; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 40, y + Math.sin(a) * 40); ctx.lineTo(x + Math.cos(a) * 47, y + Math.sin(a) * 47); ctx.stroke(); }
  const sec = Math.floor(t) % 60, ah = -Math.PI / 2 + (2 + 10 / 60) * Math.PI / 6, am = -Math.PI / 2 + (10 + t / 60) * Math.PI / 30, as = -Math.PI / 2 + sec * Math.PI / 30;
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ah) * 24, y + Math.sin(ah) * 24); ctx.stroke();
  ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(am) * 36, y + Math.sin(am) * 36); ctx.stroke();
  ctx.strokeStyle = '#8E2B2B'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(as) * 42, y + Math.sin(as) * 42); ctx.stroke();
  ctx.restore();
}

// ---------- scene 5: morning mohalla ----------
function paintMosque(g, R, cx, base) {
  const dw = 260; wash(g, rect(cx - dw / 2, base - 170, dw, 170), '#e6c9a8', R, { layers: 4, amt: 5, alpha: 0.35 });
  const dome = []; for (let i = 0; i <= 18; i++) { const a = Math.PI * i / 18; dome.push([cx - Math.cos(a) * 110, base - 170 - Math.sin(a) * 130 - (i === 9 ? 50 : 0)]); }
  wash(g, dome, '#e9d3b3', R, { layers: 5, amt: 4, alpha: 0.4 });
  for (const mx of [cx - 200, cx + 200]) { wash(g, rect(mx - 16, base - 380, 32, 380), '#e6c9a8', R, { layers: 4, amt: 3, alpha: 0.4 }); wash(g, [[mx - 22, base - 380], [mx + 22, base - 380], [mx, base - 440]], '#e9d3b3', R, { layers: 3, amt: 2, alpha: 0.45 }); }
}
function kite(ctx, x, y, s, col, t, ph) {
  const r = 0.25 * Math.sin(t * 1.3 + ph); ctx.save(); ctx.translate(x, y); ctx.rotate(r);
  ctx.fillStyle = col; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.8, 0); ctx.lineTo(0, s); ctx.lineTo(-s * 0.8, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5A3E2E'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(0, s); ctx.moveTo(-s * 0.8, 0); ctx.quadraticCurveTo(0, -s * 0.4, s * 0.8, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, s); for (let i = 1; i <= 6; i++) ctx.lineTo(8 * Math.sin(t * 5 + i + ph), s + i * 10); ctx.stroke();
  ctx.restore();
  ctx.save(); ctx.strokeStyle = 'rgba(90,62,46,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y + s); ctx.quadraticCurveTo(x + 60, y + 400, x + 120, 900); ctx.stroke(); ctx.restore();
}
