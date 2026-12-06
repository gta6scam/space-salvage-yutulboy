// World model for TAMBANG ORBIT v3: one fixed salvage orbit, seeded so every
// run lays the same places out. The orbit holds a ringed planet, a big station
// arc, a refinery, a derelict wreck, debris fields, nebula clouds and the
// golden Data Capsule the salvage ship KUNTUL must tow home.
export const WORLD_W = 3600;
export const WORLD_H = 2400;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildWorld(variant) {
  const rand = mulberry32(20261207);
  const stars = [];
  for (let i = 0; i < 420; i++) {
    stars.push({
      x: rand() * WORLD_W, y: rand() * WORLD_H,
      r: 0.6 + rand() * 1.7, tw: rand() * Math.PI * 2,
      warm: rand() < 0.22,
    });
  }
  const nebulae = [
    { x: 1250, y: 650, r: 380, hue: 268, a: 0.20 },
    { x: 2000, y: 1500, r: 360, hue: 210, a: 0.18 },
    { x: 2400, y: 700, r: 300, hue: 330, a: 0.13 },
    { x: 700, y: 1400, r: 300, hue: 190, a: 0.14 },
    { x: 1800, y: 400, r: 260, hue: 300, a: 0.12 },
    { x: 2800, y: 1700, r: 380, hue: 250, a: 0.15 },
  ];
  const debris = [];
  const fields = [
    { cx: 1500, cy: 1050, n: 9, r: 260 },
    { cx: 2200, cy: 900, n: 7, r: 220 },
    { cx: 1000, cy: 1500, n: 8, r: 240 },
  ];
  for (const f of fields) {
    for (let i = 0; i < f.n; i++) {
      const ang = rand() * Math.PI * 2;
      const d = rand() * f.r;
      debris.push({
        x: f.cx + Math.cos(ang) * d, y: f.cy + Math.sin(ang) * d,
        r: 7 + rand() * 13, rot: rand() * Math.PI * 2,
        spin: (rand() - 0.5) * 0.4, tons: 40 + Math.floor(rand() * 160),
        kind: rand() < 0.5 ? 'plate' : 'tank', taken: false,
      });
    }
  }
  return {
    variant,
    stars, nebulae, debris,
    planet: { x: 1050, y: 1950, r: 520, ringA: 640, ringB: 980, hue: 24 },
    stationArc: { cx: 2700, cy: 300, r: 850, a0: Math.PI * 0.62, a1: Math.PI * 1.38 },
    refinery: { x: 2350, y: 1200, w: 300, h: 190, catchR: 150 },
    derelict: { x: 1150, y: 1150, w: 340, h: 120, rot: -0.35 },
    capsule: { x: 1500, y: 800, r: 26, state: 'free', glow: 0 },
    sites: [
      { id: 'planet', name: 'PLANET CINCIN MARU', x: 1050, y: 1950, kind: 'planet' },
      { id: 'station', name: 'BUSUR STASIUN ORBIT', x: 2700, y: 300, kind: 'station' },
      { id: 'refinery', name: 'KILANG', x: 2350, y: 1200, kind: 'refinery' },
      { id: 'derelict', name: 'RERUNTUHAN DERELICT', x: 1150, y: 1150, kind: 'derelict' },
      { id: 'capsule', name: 'KAPSUL DATA', x: 1500, y: 800, kind: 'capsule' },
    ],
  };
}

// Route waypoints the manifest suggests: derelict -> capsule -> refinery.
export function suggestedRoute(world) {
  return [
    { x: world.derelict.x, y: world.derelict.y, label: 'DERELICT' },
    { x: world.capsule.x, y: world.capsule.y, label: 'KAPSUL DATA' },
    { x: world.refinery.x, y: world.refinery.y, label: 'KILANG' },
  ];
}
