# Verdantia 3D — Session Log

> **Repository:** `https://github.com/BismaYoga/verdantia3d`  
> **Live Game URL:** `https://bisma1821.tail5d542c.ts.net/game3d/`  
> **3D Reference Gallery:** `https://bisma1821.tail5d542c.ts.net/game3d/refs/`  
> **Directory:** `/root/verdantia-3d/` *(100% terpisah dari `/root/openworld-game/` / `/game`)*  
> **Port:** `127.0.0.1:8094` (`verdantia-3d.service`)  
> **PWA Cache:** `verdantia3d-pwa-v2`  
> **Last Updated:** `2026-12-25` (UTC)

## Pembaruan v2 (`2026-12-25`)
1. **5 Sheet Referensi Aset 3D (`/root/verdantia-3d/refs/`):**
   - `3d-sheet-1-heroes-npcs-mounts.jpg` — Hero 6 warna jubah, 4 NPC Desa, 3 Flying Mounts.
   - `3d-sheet-2-monsters.jpg` — 12 monster liar & varian bioma.
   - `3d-sheet-3-bosses.jpg` — 10 raid boss ikonik.
   - `3d-sheet-4-biomes-landmarks.jpg` — Desa, Kuil, Peti, Altar, Pulau Bali, Sakura, Kristal, Undersea, Galaxy, Istana Naga.
   - `3d-sheet-5-weapons-shields-castle.jpg` — Senjata 3D, perisai, & 8 blok istana.
2. **Model 3D Sculpted + Tekstur Prosedural (`models-3d.js`):**
   - Wajah hero ekspresif (`CanvasTexture`), batu bata, genteng, sisik naga/ikan (cache 1× `128×128`).
   - Geometri `CapsuleGeometry`, `LatheGeometry`, `TubeGeometry`, `ExtrudeGeometry` (termasuk Keris Naga bergelombang, perisai bundar/kite, 3 mount sculpted, boss Barong/Kitsune/Crystal Archon/Dragon, Candi Bentar, Pura Meru, Bale Bengong, Torii Gate, dll.).
3. **Optimasi Smooth 60 FPS, Hemat RAM & Per-Player Culling (`engine-3d.js`, `server.js`):**
   - `THREE.InstancedMesh` batching untuk 13 tipe pohon/flora/batu/kristal/karang per chunk.
   - Budgeted chunk queue (**maks 1 chunk per frame**) agar tidak pernah macet/stutter.
   - **Per-Player Interest Management (AOI)** di `server.js` (radius `2400px`, maks `16` peer terdekat per pemain di `room_state` 12.5Hz + `map_peers` ringan tiap 2 detik untuk Peta Dunia).
   - Zero-leak **2D Overlay Projection Canvas (`#fx-overlay`)** untuk angka damage pooled, bar HP, nameplate, dan panah kompas `🎯`.
   - Preset Grafis (`Hemat` / `Seimbang` / `Tinggi`) + badge FPS live.
4. **Kontrol & Peta Persis 2D (`index.html`):**
   - Floating analog joystick (`#joy-zone`), susunan tombol ergonomis 2D (`SERANG`, `DASH`, `SIHIR 1/2/3`, `RAMUAN`, `AKSI`) dengan *conic-gradient* sweep cooldown, dan **Editor Tata Letak (`🎛️ Atur Tombol`)**.
   - **Live Minimap** di HUD (ketuk untuk buka **Peta Dunia `320×320` (`M`)** dengan label bioma/realm, 50 altar boss, daftar pemain online, bangunan istana, dan **Kompas `🎯`**).
