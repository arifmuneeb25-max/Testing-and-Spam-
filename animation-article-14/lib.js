// Shared helpers: seeded randomness, easing, watercolour painting, cutout characters, cards, Urdu ink type.
function rng(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const easeIn = (x) => x * x * x;
const easeBack = (x) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const W = 1920, H = 1080;

function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// ---------- watercolour painting (used once, into offscreen canvases) ----------
function subdiv(pts, n) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    for (let k = 0; k < n; k++) out.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]);
  }
  return out;
}
function jit(pts, R, amt) { return pts.map(([x, y]) => [x + (R() - 0.5) * amt, y + (R() - 0.5) * amt]); }
function poly(g, pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts) g.lineTo(p[0], p[1]); g.closePath(); }
function wash(g, pts, col, R, o = {}) {
  const layers = o.layers || 6, amt = o.amt || 12, a = o.alpha || 0.2, base = subdiv(pts, o.sub || 6);
  g.save(); g.fillStyle = col;
  for (let i = 0; i < layers; i++) { g.globalAlpha = a; poly(g, jit(base, R, amt)); g.fill(); }
  g.globalAlpha = a * 1.3; g.strokeStyle = o.edge || col; g.lineWidth = 2.2;
  poly(g, jit(base, R, amt * 0.6)); g.stroke();
  g.restore();
}
function pencil(g, pts, col, R, w = 2, closed = true, a = 0.55) {
  const base = subdiv(pts, 5);
  g.save(); g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
  for (let pass = 0; pass < 2; pass++) {
    g.globalAlpha = a * (pass ? 0.55 : 1); g.lineWidth = w * (pass ? 0.7 : 1);
    const p = jit(base, R, 2.2);
    g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (const q of p) g.lineTo(q[0], q[1]);
    if (closed) g.closePath(); g.stroke();
  }
  g.restore();
}
function line(g, x1, y1, x2, y2, col, R, w = 2, a = 0.5) { pencil(g, [[x1, y1], [x2, y2]], col, R, w, false, a); }
function rect(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
function arch(x, y, w, h) { // arched window/door, y = top of arch
  const r = w / 2, pts = [];
  for (let i = 0; i <= 12; i++) { const a = Math.PI + (Math.PI * i) / 12; pts.push([x + r + Math.cos(a) * r, y + r + Math.sin(a) * r]); }
  pts.push([x + w, y + h], [x, y + h]); return pts;
}
function circlePts(cx, cy, r, n = 24, R = null, wob = 0) {
  const p = []; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, rr = r * (1 + (R ? (R() - 0.5) * wob : 0)); p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
  return p;
}
function foliage(g, cx, cy, r, R, cols) {
  for (let i = 0; i < 26; i++) {
    const a = R() * 6.283, d = Math.sqrt(R()) * r;
    wash(g, circlePts(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, r * (0.22 + R() * 0.22), 14, R, 0.4), cols[i % cols.length], R, { layers: 3, amt: 8, alpha: 0.22 });
  }
}
function vgrad(g, x, y, w, h, stops) {
  const gr = g.createLinearGradient(0, y, 0, y + h); stops.forEach(([o, c]) => gr.addColorStop(o, c));
  g.fillStyle = gr; g.fillRect(x, y, w, h);
}
function grainOver(g, w, h, seed, n = 9000) { // speckle + fibres baked into a painted layer
  const R = rng(seed); g.save();
  for (let i = 0; i < n; i++) { g.globalAlpha = 0.04 + R() * 0.06; g.fillStyle = R() < 0.5 ? '#5a3e2e' : '#fffaf0'; g.fillRect(R() * w, R() * h, 1 + R() * 2, 1 + R() * 2); }
  g.restore();
}

// ---------- paper grain over every frame ----------
let PAPER = null;
function buildPaper() {
  PAPER = mkCanvas(W, H); const g = PAPER.getContext('2d'), R = rng(99);
  for (let i = 0; i < 70; i++) { // soft blooms
    const x = R() * W, y = R() * H, r = 80 + R() * 260, gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(120,85,50,${0.025 + R() * 0.03})`); gr.addColorStop(1, 'rgba(120,85,50,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 52000; i++) { g.globalAlpha = 0.05 + R() * 0.09; g.fillStyle = R() < 0.6 ? '#6b4a33' : '#fffdf5'; g.fillRect(R() * W, R() * H, 1 + R() * 1.4, 1 + R() * 1.4); }
  g.globalAlpha = 0.07; g.strokeStyle = '#7a5a40'; g.lineWidth = 0.8;
  for (let i = 0; i < 900; i++) { const x = R() * W, y = R() * H, a = R() * 6.28, l = 6 + R() * 18; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 3, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  g.globalAlpha = 1;
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05);
  v.addColorStop(0, 'rgba(70,40,20,0)'); v.addColorStop(1, 'rgba(70,40,20,0.30)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
}

// ---------- sprites ----------
const SPR = {}; let SPRMETA = null;
const BODY_SCALE = { ali: 0.95, sana: 0.9, bilal: 1.0, amma: 0.92, abba: 1.0, police: 1.02, detainee: 0.97 };
function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('img ' + src)); i.src = src; }); }
async function loadSprites() {
  const names = ['ali', 'sana', 'bilal', 'amma', 'abba', 'police', 'detainee'];
  SPRMETA = {};
  await Promise.all(names.flatMap((n) => Array.from({ length: 8 }, async (_, k) => {
    SPR[`${n}_${k}`] = await loadImg(`assets/sprites/${n}_${k}.png`);
  })));
  // foot fractions measured when cutting (ground line / sprite height)
  const meta = window.SPRITE_FOOT || {};
  for (const k in SPR) SPRMETA[k] = meta[k] || 0.985;
}
// Body cutout: anchored at its feet, breathing, swaying; walk adds a paper-puppet bob.
function body(ctx, key, x, footY, s, t, o = {}) {
  const img = SPR[key], ph = o.phase || 0, name = key.split('_')[0];
  const sc = s * (BODY_SCALE[name] || 1) * (o.pop === undefined ? 1 : 1);
  const h = img.height * sc, w = img.width * sc, foot = SPRMETA[key];
  let bob = 0, rock = 0.006 * Math.sin(t * 1.1 + ph);
  if (o.walk) { bob = -Math.abs(Math.sin(t * Math.PI * 1.9 + ph)) * 11 * o.walk; rock += 0.022 * Math.sin(t * Math.PI * 1.9 + ph) * o.walk; }
  if (o.bounce) bob -= Math.abs(Math.sin(t * 9)) * 7 * o.bounce;
  const breathe = 1 + 0.009 * Math.sin(t * 2.1 + ph);
  ctx.save();
  // contact shadow
  ctx.globalAlpha = 0.22 * (o.alpha === undefined ? 1 : o.alpha);
  const sh = ctx.createRadialGradient(x, footY, 4, x, footY, w * 0.55);
  sh.addColorStop(0, 'rgba(70,45,30,0.9)'); sh.addColorStop(1, 'rgba(70,45,30,0)');
  ctx.fillStyle = sh; ctx.save(); ctx.translate(x, footY); ctx.scale(1, 0.16); ctx.translate(-x, -footY);
  ctx.fillRect(x - w, footY - w, w * 2, w * 2); ctx.restore();
  ctx.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
  ctx.translate(x, footY + bob); ctx.rotate(rock);
  if (o.popY !== undefined) ctx.scale(1, o.popY);
  ctx.scale(o.flip ? -1 : 1, breathe);
  if (o.dark) ctx.filter = `brightness(${1 - o.dark}) saturate(${1 - o.dark * 0.6})`;
  ctx.drawImage(img, -w / 2, -h * foot, w, h);
  ctx.filter = 'none';
  ctx.restore();
}
// Head position of a body (screen space before camera), for cards that grow from the face.
function headOf(key, x, footY, s) {
  const img = SPR[key], name = key.split('_')[0], sc = s * (BODY_SCALE[name] || 1);
  return { x, y: footY - img.height * sc * SPRMETA[key] + img.height * sc * 0.1, s: (img.height * sc * 0.2) / 300 };
}

// ---------- close-up cards ----------
const CARD_W = 470, CARD_H = 540, CARDS = {};
function cardShape(seed) {
  if (CARDS[seed]) return CARDS[seed];
  const R = rng(seed), pts = jit(subdiv(rect(-CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H), 14), R, 6);
  return (CARDS[seed] = pts);
}
// faces: [{key, from, to}] crossfaded by time; grow: {t0, from:{x,y,s}}; exit: {t0, dx}
function card(ctx, t, o) {
  const { x, y, seed, tint } = o;
  let k = 1, cx = x, cy = y, sc = 1, a = 1;
  if (o.t0 !== undefined) {
    k = ramp(t, o.t0, o.t0 + 0.75); if (k <= 0) return;
    const e = easeBack(k);
    const f = o.from || { x, y: y + 60, s: 0.3 };
    cx = lerp(f.x, x, easeOut(k)); cy = lerp(f.y, y, easeOut(k)); sc = lerp(f.s, 1, e); a = clamp(k * 3);
  }
  if (o.exit !== undefined && t > o.exit) {
    const e = easeIn(ramp(t, o.exit, o.exit + 0.55)); cx += (o.exitDx || -1400) * e; if (e >= 1) return;
  }
  cy += 6 * Math.sin(t * 1.3 + seed); const rot = (o.rot || 0.02) * Math.sin(seed) + 0.006 * Math.sin(t * 0.9 + seed);
  const pts = cardShape(seed);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(sc, sc);
  // shadow
  ctx.save(); ctx.translate(10, 14); ctx.fillStyle = 'rgba(60,35,20,0.20)'; poly(ctx, pts); ctx.fill(); ctx.restore();
  // paper
  ctx.fillStyle = '#FBF1DF'; poly(ctx, pts); ctx.fill();
  ctx.save(); poly(ctx, pts); ctx.clip();
  const gr = ctx.createRadialGradient(0, -60, 20, 0, 0, CARD_H * 0.75);
  gr.addColorStop(0, 'rgba(255,248,232,0.2)'); gr.addColorStop(1, tint || 'rgba(200,160,110,0.35)');
  ctx.fillStyle = gr; ctx.fillRect(-CARD_W, -CARD_H, CARD_W * 2, CARD_H * 2);
  // faces with crossfade
  for (const fc of o.faces) {
    const fa = fc.from === undefined ? 1 : ramp(t, fc.from, fc.from + 0.3);
    const fo = fc.to === undefined ? 1 : 1 - ramp(t, fc.to, fc.to + 0.3);
    const al = Math.min(fa, fo); if (al <= 0) continue;
    const img = SPR[fc.key], hh = 590, ww = img.width * (hh / img.height);
    ctx.globalAlpha = a * al;
    const pz = 1 + 0.025 * ramp(t, fc.from || 0, (fc.from || 0) + 6); // slow push inside the card
    ctx.save(); ctx.scale(pz, pz); ctx.drawImage(img, -ww / 2, CARD_H / 2 + 46 - hh, ww, hh); ctx.restore();
  }
  ctx.restore();
  ctx.globalAlpha = a; pencilLive(ctx, pts, '#5A3E2E', 2.2, 0.6, seed);
  ctx.restore();
}
function pencilLive(ctx, pts, col, w, a, seed) { pencil(ctx, pts, col, rng(seed + 7), w, true, a); }

// ---------- Urdu ink type, written right to left ----------
function urdu(ctx, text, x, y, size, t, t0, o = {}) {
  const dur = o.dur || 1.2, k = ramp(t, t0, t0 + dur);
  if (k <= 0) return;
  let ex = 0, ea = 1;
  if (o.out !== undefined) { const e = easeIn(ramp(t, o.out, o.out + 0.6)); ex = -90 * e; ea = 1 - e; if (ea <= 0) return; }
  ctx.save();
  ctx.font = `${o.weight || 700} ${size}px Nastaliq`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl';
  const w = ctx.measureText(text).width + 40;
  const yy = y + (1 - easeOut(clamp(k * 1.5))) * 14 + ex + 3 * Math.sin(t * 1.2 + x);
  ctx.beginPath(); ctx.rect(x + w / 2 - w * easeInOut(k), yy - size * 1.6, w * easeInOut(k) + 2, size * 3.2); ctx.clip();
  ctx.globalAlpha = ea;
  if (o.halo) { ctx.fillStyle = o.halo; ctx.shadowColor = o.halo; ctx.shadowBlur = 24; ctx.fillText(text, x, yy); ctx.shadowBlur = 0; }
  ctx.fillStyle = 'rgba(255,248,232,0.75)'; ctx.fillText(text, x + 2, yy + 3);
  ctx.fillStyle = o.color || '#4A3226'; ctx.fillText(text, x, yy);
  ctx.restore();
}

// ---------- dust motes (closed form) ----------
function motes(ctx, t, seed, n, col, box = [0, 0, W, H], sz = 3) {
  const R = rng(seed); ctx.save(); ctx.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const x0 = R() * box[2] + box[0], y0 = R() * box[3] + box[1], vx = (R() - 0.5) * 14, vy = -4 - R() * 10, p = R() * 6.28, r = (0.6 + R()) * sz;
    const x = ((x0 + vx * t + 18 * Math.sin(t * 0.6 + p) - box[0]) % box[2] + box[2]) % box[2] + box[0];
    const y = ((y0 + vy * t + 10 * Math.cos(t * 0.5 + p) - box[1]) % box[3] + box[3]) % box[3] + box[1];
    ctx.globalAlpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.7 + p));
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
  }
  ctx.restore();
}
function birds(ctx, t, seed, n, y0, col = '#5A3E2E') {
  const R = rng(seed); ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const sp = 60 + R() * 50, x = -200 + ((R() * 2200 + sp * t) % 2400), y = y0 + R() * 140 + 8 * Math.sin(t * 1.3 + i), s = 9 + R() * 7, f = Math.sin(t * 9 + i * 2) * 0.6;
    ctx.globalAlpha = 0.55; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - s, y - s * f); ctx.quadraticCurveTo(x - s * 0.4, y - s * 0.2, x, y); ctx.quadraticCurveTo(x + s * 0.4, y - s * 0.2, x + s, y - s * f); ctx.stroke();
  }
  ctx.restore();
}
// Camera: zoom about the frame centre, then offset.
function camera(ctx, cx, cy, z) { ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2 - cx, -H / 2 - cy); }
function toScreen(cx, cy, z, x, y) { return { x: (x - W / 2 - cx) * z + W / 2, y: (y - H / 2 - cy) * z + H / 2 }; }
function dim(ctx, a, col = '251,241,223') { if (a <= 0) return; ctx.save(); ctx.fillStyle = `rgba(${col},${a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
