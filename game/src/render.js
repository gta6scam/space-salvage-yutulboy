// World renderer: paints the whole orbit — planet, station arc, refinery,
// derelict wreck, nebula, debris and the ship KUNTUL with its taut cable.
import { WORLD_W, WORLD_H } from './world.js';

function skyGradient(ctx, variant, w, h) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  if (variant === 'night') {
    g.addColorStop(0, '#02030a'); g.addColorStop(0.55, '#050718'); g.addColorStop(1, '#0a0618');
  } else {
    g.addColorStop(0, '#0a0d2e'); g.addColorStop(0.55, '#141238'); g.addColorStop(1, '#1c1030');
  }
  return g;
}

export function drawBackground(ctx, world, view, t) {
  const { variant } = world;
  ctx.fillStyle = skyGradient(ctx, variant, 1280, 800);
  ctx.fillRect(0, 0, 1280, 800);
  ctx.save();
  ctx.translate(-view.x * view.zoom, -view.y * view.zoom);
  ctx.scale(view.zoom, view.zoom);
  for (const n of world.nebulae) {
    const g = ctx.createRadialGradient(n.x, n.y, 10, n.x, n.y, n.r);
    const alpha = variant === 'night' ? n.a * 0.7 : n.a;
    g.addColorStop(0, `hsla(${n.hue}, 70%, 55%, ${alpha})`);
    g.addColorStop(1, `hsla(${n.hue}, 70%, 55%, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
  }
  for (const s of world.stars) {
    const tw = 0.55 + 0.45 * Math.sin(t * 1.4 + s.tw);
    ctx.fillStyle = s.warm ? `rgba(255, 214, 150, ${tw})` : `rgba(220, 230, 255, ${tw})`;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }
  drawPlanet(ctx, world, t);
  drawStationArc(ctx, world);
  drawRefinery(ctx, world, t);
  drawDerelict(ctx, world);
  drawDebris(ctx, world, t);
  drawCapsule(ctx, world, t);
  ctx.restore();
}

function drawPlanet(ctx, world, t) {
  const p = world.planet;
  const lit = world.variant === 'night';
  const g = ctx.createRadialGradient(p.x - p.r * 0.4, p.y - p.r * 0.45, p.r * 0.1, p.x, p.y, p.r);
  if (lit) {
    g.addColorStop(0, '#7a4a28'); g.addColorStop(0.55, '#4a2c1c'); g.addColorStop(1, '#241208');
  } else {
    g.addColorStop(0, '#e8a35c'); g.addColorStop(0.55, '#b06a34'); g.addColorStop(1, '#5e3016');
  }
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  // banded atmosphere
  ctx.save();
  ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.clip();
  ctx.strokeStyle = world.variant === 'night' ? 'rgba(255,180,110,0.16)' : 'rgba(255,200,130,0.30)';
  ctx.lineWidth = 26;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.arc(p.x, p.y + (i - 1.5) * 150, p.r * 0.92, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  // rings, tilted
  ctx.save();
  ctx.translate(p.x, p.y); ctx.rotate(-0.32);
  ctx.strokeStyle = world.variant === 'night' ? 'rgba(214, 190, 150, 0.34)' : 'rgba(240, 210, 160, 0.55)';
  ctx.lineWidth = 26; ctx.beginPath(); ctx.ellipse(0, 0, p.ringB, 150, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = world.variant === 'night' ? 'rgba(190, 165, 120, 0.22)' : 'rgba(220, 185, 130, 0.35)';
  ctx.lineWidth = 44; ctx.beginPath(); ctx.ellipse(0, 0, p.ringB - 60, 132, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  // terminator shadow on the night side
  if (lit) {
    ctx.fillStyle = 'rgba(2, 2, 10, 0.45)';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, Math.PI * 0.1, Math.PI * 0.9); ctx.fill();
  }
}

function drawStationArc(ctx, world) {
  const s = world.stationArc;
  const night = world.variant === 'night';
  ctx.save();
  ctx.lineCap = 'round';
  // spine: a huge arc sweeping the top-right of the orbit
  ctx.strokeStyle = night ? '#8d94b8' : '#aab2d8';
  ctx.lineWidth = 34;
  ctx.beginPath(); ctx.arc(s.cx, s.cy, s.r, s.a0, s.a1); ctx.stroke();
  ctx.strokeStyle = night ? '#3a4066' : '#565e8c';
  ctx.lineWidth = 20;
  ctx.beginPath(); ctx.arc(s.cx, s.cy, s.r, s.a0, s.a1); ctx.stroke();
  // modules riding the arc
  for (let i = 0; i <= 8; i++) {
    const a = s.a0 + ((s.a1 - s.a0) * i) / 8;
    const x = s.cx + Math.cos(a) * s.r;
    const y = s.cy + Math.sin(a) * s.r;
    const big = i === 2 || i === 5;
    ctx.fillStyle = night ? '#c7ccdf' : '#dfe3f5';
    ctx.strokeStyle = '#232844'; ctx.lineWidth = 3;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2);
    ctx.beginPath(); ctx.rect(-26, big ? -52 : -30, 52, big ? 104 : 60); ctx.fill(); ctx.stroke();
    ctx.fillStyle = night ? '#ffd76a' : '#ffb62e';
    ctx.fillRect(-14, big ? -38 : -18, 28, 12);
    ctx.restore();
    // solar wings on the big modules
    if (big) {
      ctx.fillStyle = night ? '#2f4d8f' : '#3f66b8';
      ctx.fillRect(x - 95, y - 8, 60, 16); ctx.fillRect(x + 35, y - 8, 60, 16);
    }
  }
  // dock lights along the spine
  ctx.fillStyle = night ? '#ffd76a' : '#ffe9a8';
  for (let i = 0; i <= 16; i++) {
    const a = s.a0 + ((s.a1 - s.a0) * i) / 16;
    ctx.beginPath(); ctx.arc(s.cx + Math.cos(a) * s.r, s.cy + Math.sin(a) * s.r, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawRefinery(ctx, world, t) {
  const r = world.refinery;
  const night = world.variant === 'night';
  ctx.save();
  ctx.translate(r.x, r.y);
  // dashed catch circle around the refinery
  ctx.setLineDash([14, 12]);
  ctx.strokeStyle = night ? 'rgba(255, 215, 106, 0.75)' : 'rgba(255, 190, 60, 0.8)';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, r.catchR + 60, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  // main building block
  ctx.fillStyle = night ? '#5c6288' : '#7d84ab';
  ctx.strokeStyle = '#1d2140'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.rect(-r.w / 2, -r.h / 2, r.w, r.h); ctx.fill(); ctx.stroke();
  ctx.fillStyle = night ? '#7980ab' : '#98a0c8';
  ctx.fillRect(-r.w / 2 + 18, -r.h / 2 + 18, r.w - 36, 34);
  // chimney stack with blinking beacon
  ctx.fillStyle = night ? '#4a5070' : '#666d94';
  ctx.fillRect(r.w / 2 - 78, -r.h / 2 - 96, 44, 100);
  const blink = 0.5 + 0.5 * Math.sin(t * 3);
  ctx.fillStyle = `rgba(255, 70, 70, ${0.4 + 0.6 * blink})`;
  ctx.beginPath(); ctx.arc(r.w / 2 - 56, -r.h / 2 - 104, 9, 0, Math.PI * 2); ctx.fill();
  // smokestack glow / furnace window
  ctx.fillStyle = night ? '#ffb62e' : '#ffcf5e';
  ctx.fillRect(-r.w / 2 + 26, -r.h / 2 + 66, 62, 40);
  ctx.fillStyle = '#232844';
  ctx.fillRect(-r.w / 2 + 26, r.h / 2 - 42, 110, 22);
  // landing pad ring
  ctx.strokeStyle = night ? '#ffd76a' : '#ffe9a8';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, r.h / 2 + 46, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawDerelict(ctx, world) {
  const d = world.derelict;
  const night = world.variant === 'night';
  ctx.save();
  ctx.translate(d.x, d.y); ctx.rotate(d.rot);
  ctx.fillStyle = night ? '#3d3a44' : '#5b5664';
  ctx.strokeStyle = '#191622'; ctx.lineWidth = 4;
  // broken hull: two torn halves with a gap
  ctx.beginPath();
  ctx.moveTo(-170, -34); ctx.lineTo(-30, -58); ctx.lineTo(-18, -10); ctx.lineTo(-40, 30);
  ctx.lineTo(-160, 46); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(30, -52); ctx.lineTo(170, -30); ctx.lineTo(150, 44); ctx.lineTo(20, 34);
  ctx.lineTo(6, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
  // torn ribs in the gap
  ctx.strokeStyle = night ? '#8a8494' : '#a39db0'; ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(-14 + i * 10, -34); ctx.lineTo(-4 + i * 12, 30); ctx.stroke();
  }
  // dead windows, one flickering amber
  ctx.fillStyle = 'rgba(255, 170, 60, 0.85)';
  ctx.fillRect(88, -18, 16, 10); ctx.fillRect(118, -12, 12, 8);
  ctx.fillStyle = 'rgba(20, 22, 40, 0.9)';
  ctx.fillRect(-140, -20, 18, 10); ctx.fillRect(-104, -26, 14, 9);
  ctx.restore();
}

function drawDebris(ctx, world, t) {
  const night = world.variant === 'night';
  for (const d of world.debris) {
    if (d.taken) continue;
    ctx.save();
    ctx.translate(d.x, d.y); ctx.rotate(d.rot + t * d.spin * 0.2);
    const g = ctx.createLinearGradient(-d.r, -d.r, d.r, d.r);
    if (night) { g.addColorStop(0, '#7d7f92'); g.addColorStop(1, '#33344a'); }
    else { g.addColorStop(0, '#b9bdd4'); g.addColorStop(1, '#555a78'); }
    ctx.fillStyle = g; ctx.strokeStyle = '#1a1c30'; ctx.lineWidth = 2.5;
    if (d.kind === 'plate') {
      ctx.beginPath();
      ctx.moveTo(-d.r, -d.r * 0.5); ctx.lineTo(d.r * 0.7, -d.r); ctx.lineTo(d.r, d.r * 0.6);
      ctx.lineTo(-d.r * 0.4, d.r); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(0, 0, d.r * 0.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-d.r * 0.3, -d.r * 0.3, d.r * 0.35, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
}

function drawCapsule(ctx, world, t) {
  const c = world.capsule;
  if (c.state === 'delivered') return;
  const night = world.variant === 'night';
  ctx.save();
  ctx.translate(c.x, c.y);
  if (night || c.glow > 0.2) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 90);
    g.addColorStop(0, `rgba(255, 200, 80, ${0.55 * pulse})`);
    g.addColorStop(1, 'rgba(255, 200, 80, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 90, 0, Math.PI * 2); ctx.fill();
  }
  const g2 = ctx.createLinearGradient(-c.r, -c.r, c.r, c.r);
  g2.addColorStop(0, '#ffe9a8'); g2.addColorStop(0.5, '#f5b81e'); g2.addColorStop(1, '#8a5a08');
  ctx.fillStyle = g2; ctx.strokeStyle = '#4a2f04'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, c.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3a2402';
  ctx.beginPath(); ctx.arc(-8, -8, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(9, 8, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, c.r - 7, -0.6, 0.9); ctx.stroke();
  ctx.restore();
}

// The ship KUNTUL, drawn large so its silhouette reads at a glance.
export function drawShip(ctx, ship, world, t) {
  ctx.save();
  ctx.translate(ship.x, ship.y); ctx.rotate(ship.angle);
  const night = world.variant === 'night';
  if (night) {
    const cone = ctx.createLinearGradient(0, 0, 420, 0);
    cone.addColorStop(0, 'rgba(255, 240, 190, 0.20)');
    cone.addColorStop(1, 'rgba(255, 240, 190, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath(); ctx.moveTo(60, -14); ctx.lineTo(420, -150); ctx.lineTo(420, 150); ctx.lineTo(60, 14); ctx.closePath(); ctx.fill();
  }
  // thrust flame (flicker driven by clock, so the render stays deterministic)
  if (ship.thrust > 0.15) {
    const fl = 34 + Math.sin(t * 23) * 8 + ship.thrust * 26;
    const fg = ctx.createLinearGradient(-78, 0, -78 - fl, 0);
    fg.addColorStop(0, 'rgba(255, 220, 120, 0.95)');
    fg.addColorStop(1, 'rgba(255, 90, 30, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.moveTo(-76, -12); ctx.lineTo(-78 - fl, 0); ctx.lineTo(-76, 12); ctx.closePath(); ctx.fill();
  }
  // hull: long salvage tug with a nose boom and cargo spine
  const hg = ctx.createLinearGradient(0, -34, 0, 34);
  if (night) { hg.addColorStop(0, '#c9cede'); hg.addColorStop(0.5, '#8a90b2'); hg.addColorStop(1, '#4c5274'); }
  else { hg.addColorStop(0, '#f2f4ff'); hg.addColorStop(0.5, '#aab1d4'); hg.addColorStop(1, '#5f6588'); }
  ctx.fillStyle = hg; ctx.strokeStyle = '#20243c'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(86, 0); ctx.lineTo(52, -20); ctx.lineTo(-18, -30); ctx.lineTo(-64, -22);
  ctx.lineTo(-78, -10); ctx.lineTo(-78, 10); ctx.lineTo(-64, 22); ctx.lineTo(-18, 30);
  ctx.lineTo(52, 20); ctx.closePath(); ctx.fill(); ctx.stroke();
  // cockpit canopy
  ctx.fillStyle = night ? '#9fd8ff' : '#7cc4f5';
  ctx.beginPath(); ctx.ellipse(48, 0, 20, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#20243c'; ctx.lineWidth = 2; ctx.stroke();
  // solar wings
  ctx.fillStyle = night ? '#2f4d8f' : '#3f66b8';
  ctx.fillRect(-34, -52, 44, 18); ctx.fillRect(-34, 34, 44, 18);
  ctx.strokeStyle = '#dfe3f5'; ctx.lineWidth = 1.5;
  ctx.strokeRect(-34, -52, 44, 18); ctx.strokeRect(-34, 34, 44, 18);
  // hazard stripes on the spine
  ctx.fillStyle = '#f5b81e';
  for (let i = 0; i < 3; i++) ctx.fillRect(-58 + i * 16, -6, 8, 12);
  // grapple arm on the nose
  ctx.strokeStyle = '#20243c'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(70, 0); ctx.lineTo(96, -14); ctx.moveTo(70, 0); ctx.lineTo(96, 14); ctx.stroke();
  // hull name
  ctx.fillStyle = '#20243c';
  ctx.font = 'bold 15px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KUNTUL', -6, 5);
  ctx.restore();
}

// Taut grapple cable from the ship's nose to the capsule.
export function drawCable(ctx, ship, capsule) {
  if (!ship.grapple || capsule.state !== 'towed') return;
  ctx.save();
  const nx = ship.x + Math.cos(ship.angle) * 92;
  const ny = ship.y + Math.sin(ship.angle) * 92;
  ctx.strokeStyle = '#e8ecff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(nx, ny); ctx.lineTo(capsule.x, capsule.y); ctx.stroke();
  ctx.strokeStyle = 'rgba(232, 236, 255, 0.35)'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(nx, ny); ctx.lineTo(capsule.x, capsule.y); ctx.stroke();
  ctx.restore();
}

// Scan pulse rings expanding from the ship.
export function drawScan(ctx, scan, ship) {
  if (!scan.active) return;
  ctx.save();
  ctx.strokeStyle = `rgba(120, 220, 255, ${Math.max(0, 1 - scan.age / scan.life)})`;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(ship.x, ship.y, scan.age * 620, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(120, 220, 255, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(ship.x, ship.y, scan.age * 620 * 0.6, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
