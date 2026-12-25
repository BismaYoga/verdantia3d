# verdantia3d

**Verdantia 3D** — Versi 3D HTML5 (WebGL / Three.js) dari Open-World Multiplayer RPG Verdantia (`400×400` world), terpisah sepenuhnya dari versi 2D.

## Fitur Utama
- **Dunia 3D `400×400` (15 Bioma & Realm + Desa Rimbun Luas):** Desa Rimbun berdiameter `68` tile (20 bangunan acak 7 gaya arsitektur, jalan lingkar + 4 jalan raya + 4 gerbang kayu, bangku/pot bunga/gerobak/papan pengumuman/pagar/lampu jalan, & 12 NPC termasuk 8 warga yang berjalan santai di sekitar rumahnya), Hutan Bisikan, Danau Kristal, Gurun Surya, Puncak Vulkanik, Reruntuhan Beku, Rawa Beracun, Lembah Astral, **Pulau Bali Tropis** (Candi Bentar, Pura Meru, Bale Bengong, Patung Barong), **Negeri Sakura** (Torii Gate), **Ngarai Kristal**, **Kerajaan Bawah Laut**, **Alam Galaksi**, & **Istana Naga**.
- **Model 3D Sculpted + 380 Kostum Modular + 8 Companion Pet + Papan Peringkat + 21 BGM Dinamis + 5 Sheet Referensi (`refs/`):** Hero dengan **380 item pakaian modular** (76 tema × 5 slot terpisah: Topi/Baju/Celana/Sepatu/Jubah-Sayap — 17 gaya topi & 9 gaya sayap/punggung 3D beranimasi), **8 Companion Pet permanen** beranimasi 3D dengan bonus pasif & sinkronisasi multiplayer, **Papan Peringkat Global & Online (`GET /api/leaderboard`)**, **21 lagu BGM CC0** yang berganti otomatis menyesuaikan 15 bioma & boss per daerah, **15 siluet senjata 3D khas**, **6 bentuk perisai 3D**, 4 NPC Desa, 3 Flying Mounts, 78 tipe monster/boss (`50` Altar Boss + `Penjaga Kuno Lv.25`), 54 skill, rakit senjata modular, & 8 blok istana 3D.
- **Performa 60 FPS & Hemat RAM:** `THREE.InstancedMesh` batching, *budgeted chunk streaming* (maks 1 chunk/frame), *per-player AOI* (interest management di `server.js` & culling jarak pandang per pemain), zero-leak 2D overlay pool, & preset grafis (`Hemat / Seimbang / Tinggi`).
- **Kontrol, Kolisi & PWA:** Floating analog joystick + susunan tombol ergonomis 2D + Editor Tata Letak (`🎛️ Atur Tombol`), live Minimap & Peta Dunia `320×320` dengan Kompas `🎯`, terrain kontinu anti-tembus, kolisi solid (pohon, batu, rumah, landmark, struktur istana), serta tombol **Download App (PWA)** di Lobby & Menu.

## Menjalankan Lokal
```bash
node server.js
# Default: http://127.0.0.1:8094
```

## Catatan
- Data akun (`data/users.json`) dan kunci rahasia (`data/secret.key`) di-ignore via `.gitignore`.
- Cache PWA saat ini: `verdantia3d-pwa-v30`.
