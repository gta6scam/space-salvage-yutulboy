// TAMBANG ORBIT v3 — boot, game loop, input and staged screenshot states.
// Play: thrust with WASD/arrows, E grapples the golden Data Capsule, Q scans
// for debris, tow the capsule into the refinery's dashed catch circle before
// the mission clock runs out. Fuel and time make every route a decision.
import { buildWorld, suggestedRoute, WORLD_W, WORLD_H } from './world.js';
import { createShip, stepShip, tryGrapple, stepCapsule, collectDebris, checkDelivery } from './ship.js';
import { drawBackground, drawShip, drawCable, drawScan } from './render.js';
import { drawHud } from './hud.js';
import { createScan, fireScan, stepScan } from './scan.js';
import { createAudio } from './audio.js';

const params = new URLSearchParams(location.search);
// Night is the default look: spotlight cone and glowing capsule read best.
const VARIANT = params.get('variant') === 'day' ? 'day' : 'night';
const SHOT = params.get('shot') || '';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const world = buildWorld(VARIANT);
const audio = createAudio();
const scan = createScan();

const state = {
  ship: createShip(1150, 900, -0.5),
  world, timeLeft: 360, scan,
  logLines: [
    '06:00 — Misi salvage dimulai. KUNTUL lepas dari Busur Stasiun.',
    'Rute disarankan: DERELICT → KAPSUL DATA → KILANG.',
    'Pindai (Q) untuk menemukan puing bernilai di sepanjang jalan.',
  ],
  objective: 'DEREK KAPSUL DATA KE KILANG',
  waypoint: 'Rute: DERELICT → KAPSUL → KILANG',
  banner: '',
  view: { x: 0, y: 0, zoom: 1 },
  over: false, won: false,
  route: suggestedRoute(world),
  marker: null,
};

function log(line) {
  state.logLines.push(line);
  if (state.logLines.length > 8) state.logLines.shift();
}

function setBanner(text, ms) {
  state.banner = text;
  setTimeout(() => { state.banner = ''; }, ms || 3600);
}

// ---- staged screenshot states: the game itself, posed by its own code ----
function applyShot() {
  const s = state.ship;
  if (SHOT === 'cover') {
    s.x = 1750; s.y = 1150; s.angle = -0.45; s.vx = 26; s.vy = -8; s.thrust = 1;
    s.fuel = 62; s.scrap = 1840;
    world.capsule.x = 1950; world.capsule.y = 1060;
    world.capsule.state = 'towed'; s.grapple = world.capsule;
    world.debris[0].taken = true; world.debris[3].taken = true;
    state.timeLeft = 192;
    state.logLines = [
      '03:12 — KABEL TERKAIT — KAPSUL DATA DI DEREK.',
      'Puing pelat lambung +210 t · tangki reaktor +180 t.',
      'Reruntuhan Derelict dipindai: 3 kompartemen masih utuh.',
      'KILANG di depan — antar kapsul ke lingkaran putus-putus.',
    ];
    state.objective = 'ANTAR KAPSUL KE KILANG';
    state.waypoint = 'Kapsul diderek · Kilang 700 m';
    state.view.zoom = 0.8;
    setBanner('★ KAPSUL DATA DIDEREK — BAWA KE KILANG ★', 60000);
  } else if (SHOT === 'grapple') {
    s.x = 1590; s.y = 1200; s.angle = -0.15; s.vx = 12; s.vy = 4; s.thrust = 0.6;
    s.fuel = 71; s.scrap = 960;
    world.capsule.x = 1780; world.capsule.y = 1130;
    world.capsule.state = 'towed'; s.grapple = world.capsule;
    state.timeLeft = 248;
    state.logLines = [
      '04:08 — KABEL TERKAIT — KAPSUL DATA DI DEREK.',
      'Derelict di belakang: rangka patah, 2 jendela menyala.',
      'Pindai menemukan tangki reaktor +180 t di puing sebelah.',
      'Tahan kecepatan — kabel putus bila kapal berbelok tajam.',
    ];
    state.objective = 'DEREK KAPSUL KE KILANG';
    state.waypoint = 'Kabel tegang · jangan belok tajam';
  } else if (SHOT === 'scan') {
    s.x = 1600; s.y = 1000; s.angle = 0.7; s.vx = 8; s.vy = 6; s.thrust = 0;
    s.fuel = 78; s.scrap = 1240;
    scan.active = true; scan.age = 0.55; scan.life = 1.6;
    scan.revealed = world.debris.slice(0, 3);
    state.timeLeft = 274;
    state.logLines = [
      '04:34 — PINDAI: 3 puing terdeteksi — tandai di peta.',
      'Pelat lambung +210 t · tangki reaktor +180 t · panel +95 t.',
      'Puing terjauh membayar paling besar — pergi lebih jauh.',
      'Bahan bakar 78% — rute pulang lewat Kilang masih aman.',
    ];
    state.objective = 'KUMPULKAN PUING';
    state.waypoint = '3 puing ditandai di mini-map';
  } else if (SHOT === 'map') {
    s.x = 2250; s.y = 1150; s.angle = 0.2; s.vx = 20; s.vy = 0; s.thrust = 0.8;
    s.fuel = 54; s.scrap = 2310;
    world.capsule.x = 2450; world.capsule.y = 1150;
    world.capsule.state = 'towed'; s.grapple = world.capsule;
    state.timeLeft = 141;
    state.logLines = [
      '02:21 — KAPSUL DATA DIDEREK — KILANG SUDAH DI DEPAN.',
      'Total scrap 2.310 t — target misi 2.000 t TERLAMPAUI.',
      'Busur Stasiun membentang di kanan atas orbit.',
      'Masuk lingkaran putus-putus Kilang untuk serah kapsul.',
    ];
    state.objective = 'SERAHKAN KAPSUL';
    state.waypoint = 'Kapsul di lingkaran tangkap';
    state.view.zoom = 0.55;
    setBanner('★ TARGET SCRAP TERLAMPAUI — SERAHKAN KAPSUL ★', 60000);
  }
}

if (SHOT) applyShot();

// ---- input ----
const input = { up: false, down: false, left: false, right: false };
const keys = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
addEventListener('keydown', (e) => {
  if (keys[e.code] !== undefined) { input[keys[e.code]] = true; e.preventDefault(); }
  if (e.code === 'KeyE') {
    const msg = tryGrapple(state.ship, world.capsule);
    if (msg) { log(msg); audio.grapple(); }
  }
  if (e.code === 'KeyQ') {
    if (fireScan(scan, world, log)) audio.scan();
  }
  if (e.code === 'KeyR') location.reload();
});
addEventListener('keyup', (e) => {
  if (keys[e.code] !== undefined) input[keys[e.code]] = false;
});
canvas.addEventListener('click', (e) => {
  const r = canvas.getBoundingClientRect();
  const sx = (e.clientX - r.left) * (1280 / r.width);
  const sy = (e.clientY - r.top) * (800 / r.height);
  state.marker = { x: state.view.x + sx / state.view.zoom, y: state.view.y + sy / state.view.zoom };
  log(`Rute ditandai di (${Math.round(state.marker.x)}, ${Math.round(state.marker.y)})`);
});

// ---- camera ----
function updateCamera() {
  const v = state.view;
  if (SHOT === 'map') {
    v.x = 3600 / 2 - 1280 / v.zoom / 2 + 200;
    v.y = 2400 / 2 - 800 / v.zoom / 2;
    return;
  }
  if (SHOT === 'cover') {
    // wider framing for the cover: the whole orbit reads as one place
    v.zoom = 0.8;
    const s = state.ship;
    v.x = Math.max(0, Math.min(WORLD_W - 1280 / v.zoom, s.x - 640 / v.zoom));
    v.y = Math.max(0, Math.min(WORLD_H - 800 / v.zoom, s.y - 400 / v.zoom));
    return;
  }
  const s = state.ship;
  v.zoom = 1;
  v.x = Math.max(0, Math.min(WORLD_W - 1280, s.x - 640));
  v.y = Math.max(0, Math.min(WORLD_H - 800, s.y - 400));
}

// ---- main loop ----
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  if (!state.over && !SHOT) {
    stepShip(state.ship, input, dt, world);
    stepCapsule(state.ship, world.capsule, dt);
    stepScan(scan, dt);
    collectDebris(state.ship, world, (d) => {
      log(`Puing ${d.kind === 'plate' ? 'pelat lambung' : 'tangki reaktor'} +${d.tons} t — total ${state.ship.scrap.toLocaleString('en-US')} t`);
      audio.pickup();
    });
    const delivered = checkDelivery(state.ship, world);
    if (delivered) { log(delivered); audio.deliver(); setBanner('★ KAPSUL DATA DISERAHKAN — MISI BERHASIL ★'); state.won = true; state.over = true; }
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0; state.over = true;
      log('WAKTU HABIS — misi berakhir. Tekan R untuk mengulang.');
      setBanner('WAKTU HABIS — TEKAN R UNTUK MENGULANG', 60000);
    }
    if (state.ship.fuel <= 0 && !state.fuelWarned) {
      state.fuelWarned = true;
      log('BAHAN BAKAR HABIS — kapal melayang tanpa daya. Tekan R untuk mengulang.');
    }
    if (state.ship.fuel <= 0 && Math.hypot(state.ship.vx, state.ship.vy) < 4) {
      // drifting dead in space; the player restarts with R
    }
  } else if (SHOT === 'scan') {
    stepScan(scan, dt);
    if (!scan.active) { scan.active = true; scan.age = 0; }
  }
  updateCamera();
  // world-space pass (camera transform lives inside drawBackground; ship
  // and cable need the same transform, so draw them in a matching block)
  drawBackground(ctx, world, state.view, t);
  ctx.save();
  ctx.translate(-state.view.x * state.view.zoom, -state.view.y * state.view.zoom);
  ctx.scale(state.view.zoom, state.view.zoom);
  drawCable(ctx, state.ship, world.capsule);
  drawShip(ctx, state.ship, world, t);
  drawScan(ctx, scan, state.ship);
  // route markers
  if (state.marker) {
    ctx.strokeStyle = 'rgba(255, 215, 106, 0.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(state.marker.x, state.marker.y, 18, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(state.marker.x - 26, state.marker.y); ctx.lineTo(state.marker.x + 26, state.marker.y);
    ctx.moveTo(state.marker.x, state.marker.y - 26); ctx.lineTo(state.marker.x, state.marker.y + 26); ctx.stroke();
  }
  ctx.restore();
  drawHud(ctx, state);
  requestAnimationFrame(frame);
}
updateCamera();
requestAnimationFrame(frame);
