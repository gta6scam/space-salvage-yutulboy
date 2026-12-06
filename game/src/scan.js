// Scan: a pulse that answers — it reveals the nearest undiscovered debris
// and derelict parts, marks them on the map and writes them into the log.
export function createScan() {
  return { active: false, age: 0, life: 1.6, cooldown: 0, revealed: [], pings: 0 };
}

export function fireScan(scan, world, log) {
  if (scan.cooldown > 0) return false;
  scan.active = true; scan.age = 0; scan.cooldown = 3; scan.pings++;
  let found = 0;
  for (const d of world.debris) {
    if (!d.taken && !scan.revealed.includes(d)) {
      scan.revealed.push(d);
      found++;
      if (found >= 3) break;
    }
  }
  if (found > 0) log(`PINDAI: ${found} puing terdeteksi — tandai di peta, dekati untuk derek`);
  else log('PINDAI: tidak ada puing baru dalam jangkauan');
  return true;
}

export function stepScan(scan, dt) {
  if (scan.active) {
    scan.age += dt;
    if (scan.age >= scan.life) scan.active = false;
  }
  if (scan.cooldown > 0) scan.cooldown -= dt;
}
