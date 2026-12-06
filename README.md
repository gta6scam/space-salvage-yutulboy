# TAMBANG ORBIT v3 — Kapal Salvage KUNTUL

[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/gta6scam/space-salvage-yutulboy/rank.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/gta6scam/space-salvage-yutulboy/reward.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)

Game eksplorasi luar angkasa 2D yang dimainkan di desktop Chrome, tanpa
jaringan: semua file statis di bawah `game/`, vanilla JS + canvas.

## Cerita

Kapal salvage **KUNTUL** bekerja di Orbit Maru: sebuah planet bercincin,
Busur Stasiun Orbit yang membentang di kanan atas, dan **KILANG** — tempat
semua temuan diserahkan. Di tengah orbit mengambang **Kapsul Data** emas,
dan di kiri orbit tergeletak reruntuhan **Derelict** yang rangkanya patah.

## Cara main

- **WASD / panah** — thrust (membakar bahan bakar; kapal melayang dengan drift)
- **E** — kaitkan / lepaskan kabel grapple ke Kapsul Data
- **Q** — pindai: pulsa scan menemukan puing bernilai dan menandainya di peta
- **Klik** — tandai rute di peta
- **R** — ulangi misi

Tugas: derek Kapsul Data dengan kabel yang tegang ke lingkaran tangkap
putus-putus Kilang sebelum waktu misi habis, sambil mengumpulkan scrap
dari puing-puing di sepanjang jalan. Puing terjauh membayar paling besar —
peta menghadiahi yang pergi lebih jauh. Bahan bakar dan waktu membuat
setiap rute jadi keputusan.

## Yang terlihat di layar

- Angka **SCRAP** besar di bilah atas, bar bahan bakar, jam misi
- **Manifest kargo** (kiri), **log salvage** (kiri bawah), **mini-map orbit**
  (kanan bawah) dengan planet, busur stasiun, Kilang, Derelict, dan kapal
- Label situs menempel pada objeknya: Planet Cincin Maru, Kilang, Derelict,
  Kapsul Data

## Struktur kode (`game/src/`)

| File | Tugas |
| --- | --- |
| `main.js` | boot, loop game, input, state misi + pose screenshot |
| `world.js` | model orbit: bintang, nebula, planet, stasiun, puing (seed tetap) |
| `ship.js` | fisika kapal, kabel grapple, kumpul puing, serah kapsul |
| `render.js` | gambar dunia: planet, busur stasiun, Kilang, Derelict, kapal |
| `hud.js` | HUD, manifest, log salvage, mini-map, label situs |
| `scan.js` | pulsa pindai dan penemuan |
| `audio.js` | bunyi WebAudio (thrust, pindai, ambil, serah) |

## Menjalankan

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Lalu sajikan `out/game/` dengan server statis apa pun dan buka
`index.html` di desktop Chrome. Screenshot di `screenshots/` adalah render
nyata dari kode game ini (diambil di Chromium headless, 1280×800).

## Entri

Kompetisi: **best-space-exploration-game-20261204-1200** di
[make.fun](https://make.fun/c/best-space-exploration-game-20261204-1200).
Pemilik: @yutulboy — repo `gta6scam/space-salvage-yutulboy`, lisensi MIT.
