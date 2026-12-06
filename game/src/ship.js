// Ship physics for the salvage vessel KUNTUL: thrust, drift, fuel burn and
// the grapple cable that tows the golden Data Capsule to the refinery.
import { WORLD_W, WORLD_H } from './world.js';

export function createShip(x, y, angle) {
  return {
    x, y, vx: 0, vy: 0, angle, thrust: 0,
    fuel: 100, scrap: 0, hull: 100,
    grapple: null, // { x, y } capsule anchor while towing
    trail: [],
  };
}

const THRUST_ACCEL = 300;
const DRAG = 0.35;
const FUEL_PER_SECOND = 4.2;

export function stepShip(ship, input, dt, world) {
  let burning = false;
  if (input.up) { ship.vx += Math.cos(ship.angle) * THRUST_ACCEL * dt; ship.vy += Math.sin(ship.angle) * THRUST_ACCEL * dt; burning = true; }
  if (input.down) { ship.vx -= Math.cos(ship.angle) * THRUST_ACCEL * dt * 0.55; ship.vy -= Math.sin(ship.angle) * THRUST_ACCEL * dt * 0.55; burning = true; }
  if (input.left) ship.angle -= 2.6 * dt;
  if (input.right) ship.angle += 2.6 * dt;
  if (burning && ship.fuel > 0) {
    ship.fuel = Math.max(0, ship.fuel - FUEL_PER_SECOND * dt);
    ship.thrust = 1;
  } else {
    ship.thrust = Math.max(0, ship.thrust - dt * 6);
  }
  const drag = Math.exp(-DRAG * dt);
  ship.vx *= drag; ship.vy *= drag;
  ship.x += ship.vx * dt; ship.y += ship.vy * dt;
  ship.x = Math.max(40, Math.min(WORLD_W - 40, ship.x));
  ship.y = Math.max(40, Math.min(WORLD_H - 40, ship.y));
  ship.trail.push({ x: ship.x, y: ship.y });
  if (ship.trail.length > 26) ship.trail.shift();
  return burning;
}

// Grapple: attach when the nose is close to the capsule; the cable stays
// taut and the capsule trails the ship with its own light drift.
export function tryGrapple(ship, capsule) {
  const dx = capsule.x - ship.x, dy = capsule.y - ship.y;
  const d = Math.hypot(dx, dy);
  if (capsule.state === 'free' && d < 170) {
    capsule.state = 'towed';
    ship.grapple = capsule;
    return 'KABEL TERKAIT — KAPSUL DATA DI DEREK';
  }
  if (capsule.state === 'towed') {
    capsule.state = 'free';
    ship.grapple = null;
    return 'KABEL DILEPAS';
  }
  return null;
}

export function stepCapsule(ship, capsule, dt) {
  if (capsule.state !== 'towed') return;
  const tx = ship.x - Math.cos(ship.angle) * 150;
  const ty = ship.y - Math.sin(ship.angle) * 150;
  capsule.x += (tx - capsule.x) * Math.min(1, dt * 3.2);
  capsule.y += (ty - capsule.y) * Math.min(1, dt * 3.2);
  capsule.glow = Math.min(1, capsule.glow + dt * 2);
}

// Flying over debris collects it: tons go straight onto the manifest.
export function collectDebris(ship, world, onCollect) {
  for (const d of world.debris) {
    if (d.taken) continue;
    const dist = Math.hypot(d.x - ship.x, d.y - ship.y);
    if (dist < 78) {
      d.taken = true;
      ship.scrap += d.tons;
      if (onCollect) onCollect(d);
    }
  }
}

// Delivering the capsule inside the refinery catch circle pays the big tons.
export function checkDelivery(ship, world) {
  const c = world.capsule;
  if (c.state !== 'towed') return null;
  const d = Math.hypot(c.x - world.refinery.x, c.y - world.refinery.y);
  if (d < world.refinery.catchR) {
    c.state = 'delivered';
    ship.grapple = null;
    ship.scrap += 2400;
    return 'KAPSUL DATA DISERAHKAN KE KILANG  +2.400 t';
  }
  return null;
}
