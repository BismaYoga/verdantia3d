# verdantia3d

**Verdantia 3D** — Versi 3D HTML5 (WebGL / Three.js) dari Open-World Multiplayer RPG Verdantia (`536×536` world), terpisah sepenuhnya dari versi 2D.

## Fitur Utama
- **Dunia 3D `536×536` (Desa Rimbun 3× Lebih Luas + 14 Bioma & Realm Tetap Utuh):** Desa Rimbun diperluas **3× lipat** (`radius 102` tile / **diameter `204` tile** di pusat `(168, 168)`) tanpa mengubah ukuran bioma luar — terdiri dari **Inti Desa 100% aman (`r ≤ 35`)** berisi 20 bangunan 7 gaya & 12 NPC, serta **Wilayah Pinggiran Desa (`r = 35..102`)** dengan jalan lingkar luar, 4 gerbang kayu di tepi desa (`r = 99`), 4 kolam dangkal, rumpun hutan desa, **22 rumah warga yang ditempatkan berjauhan (jarak minimal `≥ 24` tile)**, 4 pos ronda NPC, 4 api unggun perempatan, 6 peti harta baru, serta **monster liar (`Slime`, `Babi Hutan`, `Serigala`) yang berkeliaran di padang terbuka antar rumah**. Seluruh 14 bioma & realm luar (Hutan, Danau, Gurun, Vulkanik, Tundra, Rawa, Astral, Pulau Bali Tropis, Negeri Sakura, Ngarai Kristal, Kerajaan Bawah Laut, Alam Galaksi, & Istana Naga) tetap utuh.
- **Model 3D Sculpted + 380 Kostum Modular + 8 Companion Pet + Papan Peringkat + 21 BGM Dinamis + 5 Sheet Referensi (`refs/`):** Hero dengan **380 item pakaian modular** (76 tema × 5 slot terpisah: Topi/Baju/Celana/Sepatu/Jubah-Sayap — 17 gaya topi & 9 gaya sayap/punggung 3D beranimasi), **8 Companion Pet permanen** beranimasi 3D dengan bonus pasif & sinkronisasi multiplayer, **Papan Peringkat Global & Online (`GET /api/leaderboard`)**, **21 lagu BGM CC0** yang berganti otomatis menyesuaikan 15 bioma & boss per daerah, **15 siluet senjata 3D khas**, **6 bentuk perisai 3D**, 4 NPC Desa, 3 Flying Mounts, 78 tipe monster/boss (`50` Altar Boss + `Penjaga Kuno Lv.25`), 54 skill, rakit senjata modular, & 8 blok istana 3D.
- **Performa 60 FPS & Hemat RAM:** `THREE.InstancedMesh` batching, *budgeted chunk streaming* (maks 1 chunk/frame), *per-player AOI* (interest management di `server.js` & culling jarak pandang per pemain), zero-leak 2D overlay pool, & preset grafis (`Hemat / Seimbang / Tinggi`).
- **Kontur 3D Nyata, Sungai Berarus, Air Terjun & Aset Alam (`v32`):** *Precomputed 3D heightmap* (`-0.88m` hingga `+10.06m`) dengan Inti Desa datar lembut (`±0.14m`), perbukitan landai Pinggiran Desa (`0..3.1m`), pegunungan/bukit/gumuk pasir/sawah terasering di bioma luar, *auto-flatten pad* di bawah seluruh 114 rumah & 50 Altar Boss, pewarnaan lereng tebing batu + tepi sungai basah otomatis, **3 sungai berkelok menuruni lembah** lengkap dengan **13 jembatan kayu lengkung 3D**, **3 air terjun 3D beranimasi**, **2 kincir air desa berputar**, **4 dermaga kayu**, pohon willow, batu sungai berlumut, tebing batu, **8 bendera puncak bukit berkibar**, & goyangan angin vegetasi.
- **Lompat, Wing Glide, Plunge Attack, Kontrol & PWA:** Tombol **`LOMPAT`** (mobile & `Space` desktop, bisa diatur di `Atur Tombol`) dengan fisika vertikal 3 fase (*takeoff → airborne → landing* + bayangan tanah mengecil), **Wing Glide** (tahan `LOMPAT` di udara dengan kostum bersayap untuk melayang turun dari puncak bukit), **Plunge Attack** (tekan `SERANG` di udara untuk serangan hujam AoE), batas lereng curam, arus sungai, & sinkronisasi multiplayer penuh (`z`, `air`, `plunge`), plus tombol **Download App (PWA)**.

## Menjalankan Lokal
```bash
node server.js
# Default: http://127.0.0.1:8094
```

## Catatan
- Data akun (`data/users.json`) dan kunci rahasia (`data/secret.key`) di-ignore via `.gitignore`.
- Cache PWA saat ini: `verdantia3d-pwa-v34`.
