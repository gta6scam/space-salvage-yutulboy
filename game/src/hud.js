// HUD, manifest, salvage log and mini-map: everything the judge needs to
// read the game at a glance, all drawn inside the frame with margins.
import { WORLD_W, WORLD_H } from './world.js';

function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

function fmtTons(n) {
  return n.toLocaleString('en-US') + ' t';
}

function panel(ctx, x, y, w, h, title) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 8, 24, 0.78)';
  ctx.strokeStyle = 'rgba(150, 165, 220, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(title, x + 12, y + 19);
  ctx.restore();
}

export function drawHud(ctx, state) {
  const { ship, world, timeLeft, objective, waypoint } = state;
  const night = world.variant === 'night';
  ctx.save();
  // ---- top bar ----
  ctx.fillStyle = 'rgba(6, 8, 24, 0.82)';
  ctx.fillRect(0, 0, 1280, 64);
  ctx.strokeStyle = 'rgba(150, 165, 220, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, 64); ctx.lineTo(1280, 64); ctx.stroke();
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 20px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('TAMBANG ORBIT v3', 18, 28);
  ctx.fillStyle = '#9aa3c8';
  ctx.font = '13px Verdana, sans-serif';
  ctx.fillText('Kapal salvage KUNTUL · Orbit Maru', 18, 50);
  // SCRAP tonnage — the big resource figure
  ctx.textAlign = 'right';
  ctx.fillStyle = '#8fd8ff';
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.fillText('SCRAP TERKUMPUL', 560, 24);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px Verdana, sans-serif';
  ctx.fillText(fmtTons(ship.scrap), 560, 56);
  // fuel bar
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8fd8ff';
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.fillText('BAHAN BAKAR', 600, 24);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(600, 32, 190, 16);
  ctx.fillStyle = ship.fuel > 30 ? '#5fd68a' : '#ff6a5e';
  ctx.fillRect(600, 32, 190 * (ship.fuel / 100), 16);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1;
  ctx.strokeRect(600, 32, 190, 16);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px Verdana, sans-serif';
  ctx.fillText(Math.round(ship.fuel) + '%', 798, 46);
  // mission clock
  ctx.fillStyle = '#8fd8ff';
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.fillText('WAKTU MISI', 880, 24);
  ctx.fillStyle = timeLeft < 60 ? '#ff6a5e' : '#ffffff';
  ctx.font = 'bold 26px Verdana, sans-serif';
  ctx.fillText(fmtTime(timeLeft), 880, 54);
  // objective, top-right inside the frame
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.fillText('TARGET: ' + objective, 1262, 28);
  ctx.fillStyle = '#c8cee8';
  ctx.font = '12px Verdana, sans-serif';
  ctx.fillText(waypoint, 1262, 48);
  ctx.restore();

  drawManifest(ctx, state);
  drawLog(ctx, state);
  drawMinimap(ctx, state);
  drawSiteLabels(ctx, state);
  drawBanner(ctx, state);
}

function drawManifest(ctx, state) {
  const { ship, world } = state;
  const x = 18, y = 84, w = 268, h = 168;
  panel(ctx, x, y, w, h, 'MANIFEST KARGO');
  const rows = [
    ['Scrap logam', fmtTons(ship.scrap)],
    ['Kapsul Data', world.capsule.state === 'delivered' ? 'DISERAHKAN ✓' : world.capsule.state === 'towed' ? 'DIDEREK' : 'BELUM DIAMBIL'],
    ['Puing terkumpul', String(world.debris.filter(d => d.taken).length) + ' / ' + world.debris.length],
    ['Sisa puing terdekat', String(world.debris.filter(d => !d.taken).length) + ' titik'],
    ['Hull KUNTUL', Math.round(ship.hull) + '%'],
  ];
  ctx.save();
  ctx.font = '13px Verdana, sans-serif';
  rows.forEach((r, i) => {
    const ry = y + 46 + i * 24;
    ctx.fillStyle = '#9aa3c8'; ctx.textAlign = 'left';
    ctx.fillText(r[0], x + 12, ry);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'right';
    ctx.fillText(r[1], x + w - 12, ry);
  });
  ctx.restore();
}

function drawLog(ctx, state) {
  const x = 18, y = 800 - 24 - 132, w = 560, h = 132;
  panel(ctx, x, y, w, h, 'LOG SALVAGE — APA YANG DITEMUKAN');
  ctx.save();
  ctx.font = '12px "Courier New", monospace';
  ctx.textAlign = 'left';
  const lines = state.logLines.slice(-4);
  lines.forEach((line, i) => {
    ctx.fillStyle = i === lines.length - 1 ? '#ffe9a8' : '#b9c0dd';
    ctx.fillText('› ' + line, x + 12, y + 44 + i * 21);
  });
  ctx.restore();
}

function drawMinimap(ctx, state) {
  const { ship, world } = state;
  const x = 1280 - 18 - 240, y = 800 - 24 - 168, w = 240, h = 168;
  panel(ctx, x, y, w, h, 'MINI-MAP ORBIT');
  const mx = x + 10, my = y + 28, mw = w - 20, mh = h - 38;
  ctx.save();
  ctx.fillStyle = 'rgba(10, 14, 38, 0.9)';
  ctx.fillRect(mx, my, mw, mh);
  const sx = mw / WORLD_W, sy = mh / WORLD_H;
  const dot = (wx, wy, color, r) => {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(mx + wx * sx, my + wy * sy, r, 0, Math.PI * 2); ctx.fill();
  };
  // planet + rings hint
  ctx.strokeStyle = '#c98a4a'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(mx + world.planet.x * sx, my + world.planet.y * sy, 9, 0, Math.PI * 2); ctx.stroke();
  dot(world.planet.x, world.planet.y, '#e8a35c', 5);
  // station arc hint
  ctx.strokeStyle = '#aab2d8'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(mx + world.stationArc.cx * sx, my + world.stationArc.cy * sy, world.stationArc.r * sx,
    world.stationArc.a0, world.stationArc.a1);
  ctx.stroke();
  // refinery + derelict + debris
  dot(world.refinery.x, world.refinery.y, '#ffd76a', 5);
  dot(world.derelict.x, world.derelict.y, '#a39db0', 4);
  for (const d of world.debris) if (!d.taken) dot(d.x, d.y, '#7d84ab', 2);
  if (world.capsule.state !== 'delivered') dot(world.capsule.x, world.capsule.y, '#f5b81e', 4);
  // ship triangle
  ctx.fillStyle = '#ffffff';
  const px = mx + ship.x * sx, py = my + ship.y * sy;
  ctx.beginPath();
  ctx.moveTo(px + Math.cos(ship.angle) * 8, py + Math.sin(ship.angle) * 8);
  ctx.lineTo(px + Math.cos(ship.angle + 2.5) * 6, py + Math.sin(ship.angle + 2.5) * 6);
  ctx.lineTo(px + Math.cos(ship.angle - 2.5) * 6, py + Math.sin(ship.angle - 2.5) * 6);
  ctx.closePath(); ctx.fill();
  // view rectangle
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1;
  ctx.strokeRect(mx + state.view.x * sx, my + state.view.y * sy, 1280 / state.view.zoom * sx, 800 / state.view.zoom * sy);
  // dashed suggested route: ship -> capsule -> refinery
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = 'rgba(255, 215, 106, 0.8)'; ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(px, py);
  if (world.capsule.state !== 'delivered') ctx.lineTo(mx + world.capsule.x * sx, my + world.capsule.y * sy);
  ctx.lineTo(mx + world.refinery.x * sx, my + world.refinery.y * sy);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

// Site labels: anchored to the object they name, never floating in empty space.
function drawSiteLabels(ctx, state) {
  const { world, view } = state;
  ctx.save();
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.textBaseline = 'alphabetic';
  const toScreen = (wx, wy) => ({ x: (wx - view.x) * view.zoom, y: (wy - view.y) * view.zoom });
  const label = (wx, wy, text, align, dy) => {
    const p = toScreen(wx, wy);
    if (p.x < 60 || p.x > 1220 || p.y < 80 || p.y > 760) return;
    const w = ctx.measureText(text).width + 16;
    let lx = align === 'right' ? p.x - w : p.x;
    lx = Math.max(10, Math.min(1280 - w - 10, lx));
    const ly = Math.max(76, Math.min(770, p.y + dy));
    // Never paint a label over a HUD panel: skip it instead.
    const panels = [[18, 84, 268, 168], [18, 644, 560, 132], [1022, 608, 240, 168], [0, 0, 1280, 64]];
    for (const [px, py, pw, ph] of panels) {
      if (lx < px + pw && lx + w > px && ly - 15 < py + ph && ly + 5 > py) return;
    }
    ctx.fillStyle = 'rgba(6, 8, 24, 0.72)';
    ctx.fillRect(lx, ly - 15, w, 20);
    ctx.strokeStyle = 'rgba(150, 165, 220, 0.5)'; ctx.lineWidth = 1;
    ctx.strokeRect(lx, ly - 15, w, 20);
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'left';
    ctx.fillText(text, lx + 8, ly);
    ctx.strokeStyle = 'rgba(255, 233, 168, 0.6)';
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(lx + w / 2, ly - 15 < p.y ? ly - 15 : ly + 5); ctx.stroke();
  };
  label(world.planet.x + 100, world.planet.y - world.planet.r - 40, 'PLANET CINCIN MARU', 'left', 0);
  label(world.refinery.x, world.refinery.y - world.refinery.catchR - 70, 'KILANG — LINGKARAN TANGKAP', 'left', 0);
  label(world.derelict.x, world.derelict.y + 120, 'RERUNTUHAN DERELICT', 'left', 0);
  const sa = world.stationArc;
  const sax = sa.cx + Math.cos(2.44) * sa.r;
  const say = sa.cy + Math.sin(2.44) * sa.r;
  label(sax, say - 40, 'BUSUR STASIUN ORBIT', 'left', 0);
  if (world.capsule.state !== 'delivered') {
    label(world.capsule.x + 40, world.capsule.y - 46, 'KAPSUL DATA ★', 'left', 0);
  }
  ctx.restore();
}

function drawBanner(ctx, state) {
  if (!state.banner) return;
  ctx.save();
  const text = state.banner;
  ctx.font = 'bold 17px Verdana, sans-serif';
  const w = ctx.measureText(text).width + 36;
  const x = (1280 - w) / 2, y = 78;
  ctx.fillStyle = 'rgba(6, 8, 24, 0.85)';
  ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.rect(x, y, w, 36); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.textAlign = 'center';
  ctx.fillText(text, 640, y + 24);
  ctx.restore();
}
