# Verdantia 3D — Session Log

> **Repository:** `https://github.com/BismaYoga/verdantia3d`  
> **Live Game URL:** `https://bisma1821.tail5d542c.ts.net/game3d/`  
> **3D Reference Gallery:** `https://bisma1821.tail5d542c.ts.net/game3d/refs/`  
> **Directory:** `/root/verdantia-3d/` *(100% terpisah dari `/root/openworld-game/` / `/game`)*  
> **Port:** `127.0.0.1:8094` (`verdantia-3d.service`)  
> **PWA Cache:** `verdantia3d-pwa-v44`  
> **Last Updated:** `2026-12-26` (UTC)

## Pembaruan v44 (`2026-12-26`, `5cea6df6-8160-4563-a84a-eb3b1fa6b1f9`)
- **Motion DRS Saat Menoleh + Loading Screen Awal & Pemanasan GPU 360° (`engine-3d.js`, `index.html`, `sw.js`):**
  1. **Motion DRS (`motionDrsEnabled`, default ON, toggle di Pengaturan):** saat kamera berputar aktif (`camTurnSpeed > 0.22`), otomatis menurunkan resolusi WebGL tipis (`~78%` → **39% lebih sedikit piksel GPU**, HUD/teks 2D tetap 100% tajam!) dengan *hysteresis hold* `0.45s` agar backbuffer tidak berkedip/thrashing, lalu kembali `100%` tajam begitu kamera diam.
  2. **Loading Screen Awal 2 Tahap (`#boot-loader` + `startGameAsync`):**
     - **Tahap 1 (Buka Halaman → Lobi):** langsung tampil sejak 0ms dengan ikon Verdantia 3D, *progress bar* bertahap, status progres, & tips bermain selagi membangun peta `536×536` dan mengecek akun tersimpan.
     - **Tahap 2 (Klik Mulai → Masuk Dunia 3D):** membangun seluruh chunk sekitar bertahap (2 chunk/frame), mengompilasi seluruh shader (`prewarmSceneShaders`), serta merender **4 frame pemanasan 360° (`0°/90°/180°/270°`) di balik layar loading** sehingga seluruh tekstur & pipeline GPU di keempat arah sudah masuk VRAM sebelum pemain mulai menoleh. Cache PWA: **`verdantia3d-pwa-v44`**.

## Pembaruan v43 (`2026-12-26`, `5cea6df6-8160-4563-a84a-eb3b1fa6b1f9`)
- **Paket 3 Optimasi Anti-Stutter Saat Menoleh Kamera (`engine-3d.js`, `models-3d.js`, `sw.js`):**
  1. **Turn-Time Deferral (`engine-3d.js`):** mendeteksi kecepatan putaran kamera (`camTurnSpeed > 0.16 rad/s`) dan otomatis menunda pekerjaan berat (*chunk build* `processChunkBudget()`, update `shadowMap`, redraw `renderMinimap()`, & `updateVisibilityCulling()`) selama kamera sedang menoleh aktif (dengan pengaman maks `0.38s` agar streaming tidak macet saat berputar terus-menerus).
  2. **Shader Pre-Warm Up Front (`prewarmSceneShaders` / `renderer.compile`):** membangun ring chunk terdekat (`d2 ≤ 1`) dan memanggil `renderer.compile(scene, camera)` satu kali saat mulai main (`startGame`) atau ganti preset grafis, sehingga tidak ada lagi freeze `80–300ms` *lazy shader compilation* saat pertama kali menoleh ke arah baru.
  3. **Merge Mesh Jembatan, Sumur, Gapura & Emissive Rumah (`models-3d.js`, `engine-3d.js`):** menerapkan `compactStaticGroup()` pada `createArchedBridgeModel` (**59 → 3 draw call** per jembatan × 13 jembatan!), `createVillageCenterModel`, & `village_gate`, menambahkan shared `vcolEmissiveMat` untuk menyatukan semua jendela & lentera rumah/jembatan ke 1 material ringan, serta menonaktifkan `receiveShadow` dinding/atap rumah di preset `Seimbang`/`Hemat` (`applyHouseShadowFlags`). Cache PWA: **`verdantia3d-pwa-v43`**.

## Pembaruan v42 (`2026-12-26`, `5cea6df6-8160-4563-a84a-eb3b1fa6b1f9`)
- **Fix Patah-Patah FPS & Kamera Follow Smooth Seimbang (`engine-3d.js`, `sw.js`):**
  - **Kembalikan Performa 60 FPS `v39`:** mengembalikan `camPitch = 0.70`, `camDist = 17.5`, dan `camera.lookAt(px, player._camY + 1.38, pz)` tepat pada karakter (menghapus sudut rendah `0.48–0.56` yang sebelumnya memasukkan 2–3× lebih banyak chunk/pohon raksasa ke frustum GPU serta menghapus filter berlapis `_camPosY`/`_lookOffX/Z` yang menyebabkan *judder*).
  - **Kamera Follow Eksponensial Frame-Rate Independent (`1 - Math.exp(-k * dt)`):** mengganti `camAngVel` yang lamban dengan tracking langsung satu tahap (`k = 2.4`, maks `1.55 rad/s` ≈ `89°/detik`) yang responsif mengikuti belokan analog & karakter (termasuk belok bawah-kiri/bawah-kanan `1.15 rad/s`), tanpa berputar 180° saat mundur lurus/berhenti/menyerang. Cache PWA: **`verdantia3d-pwa-v42`**.

## Pembaruan v41 (`2026-12-26`, `5cea6df6-8160-4563-a84a-eb3b1fa6b1f9`)
- **Stabilisasi Kamera Follow Anti-Pusing (`engine-3d.js`, `sw.js`):**
  - Mengganti kejar-yaw agresif dengan **damped angular velocity** (`camAngVel`, maks `0.95 rad/s` ≈ `54°/detik` + deadzone `|ix| > 0.18`) yang hanya berputar halus & tenang saat karakter benar-benar berjalan/berbelok ke depan.
  - **Nol Goyang Saat Berhenti/Menyerang/Mundur:** menghapus putaran kamera otomatis saat berhenti, mundur, atau menoleh menyerang musuh agar layar tidak mendadak berputar 180°.
  - **Smoothing Tinggi Kamera & Look-Ahead Halus:** meredam naik-turun `camY` di perbukitan (`_camPosY`), mengembalikan sudut default ke `camPitch = 0.56` (`~32°`), dan memperhalus *look-ahead* (`0.9m`, ter-lerp) agar karakter tetap stabil di layar. Cache PWA: **`verdantia3d-pwa-v41`**.

## Pembaruan v40 (`2026-12-26`, `5cea6df6-8160-4563-a84a-eb3b1fa6b1f9`)
- **Kamera 3D Menghadap Depan Mengikuti Analog & Arah Karakter (`engine-3d.js`, `index.html`, `sw.js`):**
  1. **Auto-Follow Camera Halus:** kamera kini otomatis berputar mulus di belakang punggung karakter menghadap ke depan (`desiredCamYaw = player.yaw + π`) mengikuti arah analog joystick / WASD & arah hadap karakter (termasuk saat selesai menyerang/berbelok), lengkap dengan proteksi anti-berputar saat berjalan mundur lurus (`iy > 0.55`) lalu otomatis menyejajarkan ke belakang karakter saat berhenti.
  2. **Sudut Pandang Menghadap Depan (`camPitch 0.72 → 0.48` + Look-Ahead `2.4m`):** menurunkan elevasi kamera dan mengarahkan titik pandang `lookAt` ke depan karakter (`+1.72m`) dengan 3 titik cek kontur bukit agar pandangan jalan, pepohonan raksasa, jembatan, & musuh di depan jauh lebih luas.
  3. **Start Alignment & Manual Override Pintar:** saat klik mulai (`startGame`), kamera langsung sejajar di belakang karakter menghadap alun-alun desa; geser layar manual / `Q` & `E` tetap berfungsi penuh tanpa rebutan dan otomatis kembali mengikuti karakter begitu mulai berjalan lagi.
  4. **Toggle Mode Kamera di Pengaturan:** menambahkan pilihan **Mode Kamera 3D** (`Ikuti Arah Karakter & Analog` / `Bebas`) di `Pengaturan & Grafis` (`localStorage: verdantia3d_camfollow_v1`, default aktif). Cache PWA: **`verdantia3d-pwa-v40`**.

## Pembaruan v39 (`2026-12-26`, `78e8d25e-4b87-4974-b2c0-d1f41c6dbd42`)
- **Paket 5 Optimasi Performa Ekstra 60 FPS (`models-3d.js`, `engine-3d.js`, `sw.js`):**
  1. **InstancedMesh untuk Seluruh ~153 Aset Pendukung Desa + 1 Draw Call Glow Halo (`getVillageSupportInstancedDefs`):** menggabungkan seluruh ~153 `lamppost`, `torch_post`, `bench`, `flower_box`, `fence_seg`, `signpost`, `cart`, `crate_cluster`, `notice_board` dan ~102 halo cahaya lampu/obor (`THREE.Points`) dari **~500+ draw call → hanya 18 draw call** (**96,4% lebih ringan** di Desa Rimbun!).
  2. **Half-Rate Shadow Map (30 Hz) + Frustum Lebih Rapat (`sCam = 26`) di `Seimbang`:** mematikan `renderer.shadowMap.autoUpdate` dan me-render shadow map setiap 2 frame di `Seimbang` (tetap 60 Hz di `Tinggi`) → memangkas beban GPU bayangan **50%** dengan hasil bayangan lebih tajam.
  3. **Fast-Path `cornerColor()` + LRU Chunk Cache (10 Chunk):** melewati loop Gaussian `4×4` pada ~75% sudut bioma seragam untuk mempercepat `buildChunk()`, plus menyimpan 10 chunk terakhir yang baru keluar radius agar langsung tampil instan (`0ms`) tanpa build ulang saat bolak-balik di perbatasan chunk.
  4. **Pool 3 `PointLight` + Memoisasi `calcStats()` Per Frame:** `MAX_WORLD_LIGHTS: 4 → 3` (+ 1 lampu hero = 4 total) menghemat ~20% biaya shader cahaya per-vertex, dan `calcStats()` kini di-cache per frame (`_statsFrameId`) agar tidak dihitung ulang 8–12× per frame.
  5. **Overlay 2D `25 Hz` & Adaptive Auto-FPS Scaler Lebih Responsif:** menurunkan refresh canvas `fxOverlay` (`31 → 25 Hz`) dan mempercepat reaksi `dynDprScale` (`0.75s`, ambang `< 46 FPS`) agar HP/laptop tetap terkunci mulus 55–60 FPS. Cache PWA: **`verdantia3d-pwa-v39`**.

## Pembaruan v38 (`2026-12-26`, `78e8d25e-4b87-4974-b2c0-d1f41c6dbd42`)
- **Fix Tuntas Patah-Patah / Stutter FPS (`models-3d.js`, `engine-3d.js`, `sw.js`):**
  1. **Hilangkan Freeze Rekompilasi Shader `PointLight`:** menjaga seluruh `lightPool` (`MAX_WORLD_LIGHTS: 8 → 4` + `heroNightLight`) tetap `visible = true` permanen dan hanya mengatur `intensity = 0` saat mati (sebelumnya toggle `.visible` memicu Three.js merekompilasi semua shader material secara sinkron tiap kali berjalan melewati lampu!), plus menurunkan scan lampu terdekat dari 60 Hz → 5 Hz dan hanya memperbarui skala `lampGlowSprites` saat kecerahan waktu berubah (`> 0.025`).
  2. **Pangkas 45%–76% Jumlah Segitiga Pohon & Flora Tanpa Mengurangi Detail (`models-3d.js`):** mengoptimalkan `makeSculptedCanopyGeo`, `makeConiferBoughGeo` (2-ring star skirt), `makeCurvedTrunkGeo`, `makeBambooCulmGeo` (cincin ruas bambu di-bake ke vertex color tanpa 28 mesh torus terpisah → `giant_bamboo` turun `9,564 → 2,334` vert!), `oak` turun `2,112 → 996` vert (`332` tris), `pine` turun `2,561 → 970` vert (`323` tris), `giant_pine` turun `6,051 → 2,580` vert, `great_oak` turun `6,300 → 3,516` vert.
  3. **Ringankan Shadow Pass di Preset `Seimbang` (`engine-3d.js`):** `terrainMesh.castShadow` dan `InstancedMesh.receiveShadow` hanya diaktifkan di preset `Tinggi` (`high`), sehingga `Seimbang` & `Hemat` kembali mulus 60 FPS! Cache PWA: **`verdantia3d-pwa-v38`**.

## Pembaruan v37 (`2026-12-26`, `78e8d25e-4b87-4974-b2c0-d1f41c6dbd42`)
1. **11 Aset Pohon & Flora Raksasa Sculpted Berkualitas Tinggi (`10m–17.8m`) di Seluruh Bioma (`models-3d.js`):**
   - Membangun toolkit geometri organik baru: `makeSculptedCanopyGeo` (tajuk awan daun berbukit asimetris dengan *baked vertical sunlight-to-shadow vertex AO*), `makeConiferBoughGeo` (lapisan dahan cemara bergerigi menjuntai + opsi salju tebal di atas bough), `makePalmFrondGeo` (pelepah V-fold melengkung alami), `makeMushroomCapGeo` (payung jamur berlekuk bercahaya), `makeFlutedCactusGeo` (batang kaktus saguaro beralur 8 rusuk), & `buildRootButtresses` (akar banir mencengkeram tanah hingga `-0.45m` agar anti-melayang di lereng bukit!), serta mendukung *vertex color multiplication* & skala sub-part di `mergeBakedGeos`/`optimizePropParts`.
   - Menambahkan **11 tipe flora raksasa baru** yang masing-masing dipahat detail (tetap hanya **1–4 draw call** via instanced merging):
     - **`great_oak`** (`12.0–15.4m`, tajuk `12m`): 5 akar banir, batang melengkung, 5 dahan besar tinggi, 10 awan daun multi-gradasi, 5 sulur gantung, & jamur kayu di kulit batang.
     - **`giant_pine` & `giant_snow_pine`** (`13.9–17.8m`): redwood/cemara raksasa 7 tingkat bough bergerigi menjuntai + tunggul ranting bawah (+ lapisan salju tebal & kristal es gantung di Tundra).
     - **`great_sakura`** (`11.3–14.6m`, tajuk `13m`): pohon sakura seribu tahun dengan 4 dahan bonsai melengkung lebar, 9 awan bunga merah muda–putih, 5 tirai kelopak gantung, & **3 lentera kertas kuil bercahaya** di bawah dahan!
     - **`giant_palm`** (`11.3–14.4m`): rumpun palem kelapa raja batang kembar melengkung dengan 11+9 pelepah panjang bertingkat & tandan kelapa.
     - **`giant_bamboo`** (`12.5–16.0m`, 1 draw call!): katedral 7 batang bambu beruas melengkung dengan cincin buku ruas & kanopi daun hijau berlapis.
     - **`giant_shroom`** (`8.8–11.3m`): jamur rawa bioluminesens raksasa berpayung berlekuk + insang spora bercahaya + 2 jamur pendamping + sulur spora.
     - **`ancient_volcano_tree`** (`11.1–14.1m`): pohon obsidian purba bercabang petir dengan urat magma menyala di celah kulit & bara api di ujung dahan.
     - **`giant_cactus`** (`8.3–10.6m`): saguaro gurun 8 rusuk berlengan 4 bertingkat + bunga mahkota menyala.
     - **`giant_crystal`** (`11.5–14.8m`): menara kristal heksagonal raksasa bercabang cyan–ungu & pecahan kristal melayang.
     - **`giant_coral`** (`9.9–12.6m`): pohon terumbu karang raksasa bercabang dengan lempeng karang bercahaya & taman anemon toska.
   - Meng-upgrade seluruh **15 pohon & flora standar** (`oak`, `pine`, `snow_pine`, `palm`, `frangipani`, `sakura_tree`, `willow_tree`, `bamboo_cluster`, `banana_tree`, `cactus`, `charred_tree`, `glow_shroom`, `crystal_spire`, `coral_tree`, `sea_kelp`) agar jauh lebih tinggi (`4.2m–9.6m`), proporsional, & detail.
2. **Penempatan Alami Anti-Tabrak + Skala Terpadu + Bisa Berjalan di Bawah Tajuk (`game-data.js`, `engine-3d.js`):**
   - Menambahkan *spatial spacing mask* `tryClaimGiantSpot()` di `game-data.js` sehingga seluruh **765 flora raksasa** tersebar alami di semua bioma + **4 Pohon Penjaga Agung** di taman sudut Inti Desa (`0` tabrakan dengan jalan/jembatan/plaza/air/lava maupun 114 rumah!).
   - Menyatukan skala `getPropScale()` & `getEffectivePropType()` antara rendering `InstancedMesh` dan kolisi; **radius kolisi `PROP_COLL_R` disesuaikan ketat ke pangkal batang saja** sehingga pemain bebas berlari, melompat, & bertarung di bawah tajuk raksasa; plus menaikkan HP (`6`) & bonus panen (`+5 🪵 Kayu Agung` / `+5 ⛏️ Bijih Kristal` / `+4 🍒 Berry`). Cache PWA: **`verdantia3d-pwa-v37`**.

## Pembaruan v36 (`2026-12-25`, `78e8d25e-4b87-4974-b2c0-d1f41c6dbd42`)
1. **Gradasi Terrain Halus, Warna Rumput Natural & Tekstur Painterly `256×256` (`game-data.js`, `models-3d.js`, `engine-3d.js`):**
   - Menghilangkan potongan kotak kasar/berantakan di batas jalan tanah–rumput dan antar bioma dengan **shared vertex corner blending (`cornerColor`)**: transisi 2×2 lembut untuk jalan/plaza/pantai dan **Gaussian 4×4 halus** untuk semua perbatasan bioma alami (*Grass ↔ Forest ↔ Sand ↔ Snow ↔ Sakura ↔ Swamp ↔ Bali ↔ Crystal*).
   - Memperbaiki warna rumput menjadi hijau padang natural hangat (`[98, 164, 72]`) dengan sapuan warna koheren `smoothNoise` (menggantikan `tileVar` kotak acak), micro-AO lembah/punggung bukit, serta meningkatkan `getTerrainTex()` menjadi tekstur *painterly* `256×256` mulus (awan tonal lembut + butiran tanah + goresan halus helai rumput).
2. **Jembatan Kayu Lengkung 3D Kini 100% Bisa Dinaiki & Dilintasi (`game-data.js`, `models-3d.js`, `engine-3d.js`):**
   - Menyelaraskan rotasi tiap jembatan dengan arah jalan raya sebenarnya, meratakan landaian ujung jembatan (`flattenPad`), menambahkan fungsi tinggi dek lengkung **`getBridgeDeckY(wx, wy)`** ke `getTerrainHeight()` & `getSurfaceY()` sehingga kaki pemain/pet/NPC menapak tepat di atas papan lengkung jembatan, serta membebaskan `T_BRIDGE` & `T_ROAD` dari blokir batas kemiringan lereng di `moveWithCollisions()`.
3. **Lampu & Obor Desa Melimpah + Real Dynamic 3D `PointLight` Pool + Malam Jauh Lebih Gelap & Atmosferik (`models-3d.js`, `engine-3d.js`):**
   - Menambahkan aset baru **`torch_post`** (tiang obor kayu berapi hangat), menambah puluhan lampu jalan & obor di sepanjang seluruh 4 jalan utama desa (`r = 32..96`), **16 lampu di Jalan Lingkar Luar (`r = 66`)**, **8 obor Inti Desa**, lentera Sumur Desa, serta **1 lampu teras di tiap 22 rumah pinggiran desa**.
   - Memasang **pool 4–8 `THREE.PointLight` 3D nyata** yang otomatis menerangi lampu/obor/api unggun/jembatan/kuil/altar terdekat di sekitar pemain + **`heroNightLight`** lembut agar karakter tetap terbaca di hutan gelap, plus perbesaran *glow halo* otomatis saat senja/malam.
   - Menggelapkan malam secara signifikan (`sunLight 0.30`, `hemiLight 0.18`, `fillLight 0.06`, langit/kabut `#040916`/`#081126`) sehingga seluruh lampu desa, jembatan, obor, dan api unggun benar-benar terasa menyala terang di kegelapan malam! Cache PWA: **`verdantia3d-pwa-v36`**.

## Pembaruan v35 (`2026-12-25`, `78e8d25e-4b87-4974-b2c0-d1f41c6dbd42`)
- **HUD Minimalis Tanpa Frame (`index.html`):** menghapus kotak/frame `hud-box` pada bar HP, Stamina, XP, Oksigen, Koin/Kayu/Bijih/Online/FPS (`#hud-tl`) serta nama bioma (`#biome-pill`), mengecilkan & merampingkan proporsi bar + teks dengan *text-shadow* tajam agar pandangan dunia 3D makin lega.
- **Tombol Skill & Aksi Semi-Transparan (`index.html`):** menurunkan opasitas default tombol kontrol (`0.92 → 0.64`) dengan gradien `rgba(...)` tembus pandang (otomatis jelas saat ditekan `:active`, bisa diatur `25%–100%` di `Atur Tombol`).
- **Kurangi Partikel Cahaya & Kupu-Kupu Terbang (`engine-3d.js`):** memangkas drastis jumlah kupu-kupu/kunang-kunang (`FAUNA_COUNT: 18 → 5`, lebih kecil & lembut) serta partikel cahaya/cuaca (`ambCount: 30/55/110 → 8/14/24`, `size 0.68 → 0.40`, `opacity 0.85 → 0.52`, tersebar di area `56m`) agar layar bersih & alami tanpa polusi visual. Cache PWA: **`verdantia3d-pwa-v35`**.

## Pembaruan v33–v34 (`2026-12-25`, `78e8d25e-4b87-4974-b2c0-d1f41c6dbd42`)
- **Hotfix `v33` (`engine-3d.js`):** menghilangkan error TDZ `Cannot access 'HM_W' before initialization` saat memulai dengan Companion Pet aktif.
- **Fix Rumput Terbang & Lily Pad Sungai (`v34`, `models-3d.js`, `engine-3d.js`):** menghapus rotasi `InstancedMesh.rotation.z` di titik pusat `(0,0,0)` yang membuat rumput jauh melayang ke langit; menggantinya dengan **GPU Vertex Wind Sway terjangkar di akar (`foliageWindUniform`, `position.y === 0` terkunci ke tanah)** sehingga hanya ujung rumput/pakis/padi yang melambai mengikuti gelombang angin tanpa pernah melayang, sekaligus menyesuaikan tinggi `lily_pad` ke `getWaterLevelAt()` sungai miring.
- **Upgrade Pencahayaan & Bayangan Perbukitan 3D (`v34`, `engine-3d.js`):** menerapkan **3-Point Stylized Outdoor Lighting** — menyeimbangkan intensitas matahari (`1.42` siang agar puncak bukit tidak silau/overexposed), mengangkat `hemiLight` (`0.84`) + *ground bounce*, menambahkan **lampu pantul langit lawan arah (`fillLight`, shadowless 0 cost)** agar sisi belakang bukit tetap berdimensi & tidak gelap kusam, memperluas frustum bayangan bukit (`sCam = 36`, `far = 140`, `sunDist = 56`, `normalBias = 0.11`, elevasi min `0.48`), serta mengaktifkan `castShadow` pada mesh terrain agar perbukitan benar-benar melempar bayangan lembut ke lembah. Cache PWA: **`verdantia3d-pwa-v34`**.

## Pembaruan v32 (`2026-12-25`, `78e8d25e-4b87-4974-b2c0-d1f41c6dbd42`)
1. **Terrain 3D Nyata (Dataran Tinggi, Bukit, Lembah, Gumuk Pasir & Terasering) + Auto-Flatten Pad (`game-data.js`, `engine-3d.js`):**
   - Menambahkan *precomputed 3D heightmap* `Float32Array((537×537))` (`-0.88m` s.d. `+10.06m`, generate ~`1.08s`): **Inti Desa (`r ≤ 35`)** tetap datar lembut (`0.00..0.26m`), **Pinggiran Desa (`r = 35..102`)** punya perbukitan landai (`0..3.08m`), dan seluruh 14 bioma luar punya kontur khas (pegunungan Vulkanik/Tundra hingga `10m`, perbukitan Hutan/Sakura/Bali, gumuk pasir Gurun, sawah terasering bertingkat Bali, lembah Rawa).
   - **Auto-Flatten Pad otomatis** di bawah semua **114 rumah**, **50 Altar Boss**, 4 Kuil, 16 Api Unggun, 2 Kincir Air, & Alun-Alun (deviasi maks `< 0.26m` — nol bangunan melayang/tertanam!).
   - **Pewarnaan Elevasi, Lereng Tebing Batu (*Cliff Rock*) & Tepi Sungai Basah** lewat vertex coloring (0 draw call tambahan) + goyangan angin lembut pada rumput/pakis (`Seimbang`/`Tinggi`).
2. **3 Aliran Sungai Berkelok + Jembatan Lengkung 3D + Air Terjun + Aset Baru (`game-data.js`, `models-3d.js`, `engine-3d.js`):**
   - Mengukir **3 sungai utama berkelok** (*Sungai Rimbun Barat*, *Sungai Lembah Timur*, & *Sungai Tropis Bali*) dari dataran tinggi menuruni lembah melewati pinggiran Desa Rimbun hingga Danau/Laut dengan mesh air sungai miring mengikuti elevasi + arus UV mengalir + busa tepian + dorongan arus saat berenang/wading.
   - Menambahkan aset 3D baru: **13 Jembatan Kayu Melengkung 3D (`createArchedBridgeModel`)** berlentera di tiap perpotongan jalan, **3 Air Terjun 3D Beranimasi (`createWaterfallModel`, jatuh `2.4–2.9m`)**, **2 Kincir Air Desa Berputar (`waterwheel`)**, **4 Dermaga Kayu (`wooden_pier`)**, **89 Pohon Willow (`willow_tree`)**, **237 Batu Sungai Berlumut (`river_boulder`)**, **171 Batu Tebing (`cliff_crag`)**, & **8 Bendera Puncak Bukit Berkibar (`summit_banner`)**.
3. **Mekanik Lompat (`LOMPAT` / `Space`), Wing Glide, Plunge Attack, Batas Lereng & Sync Multiplayer (`engine-3d.js`, `server.js`, `index.html`, `models-3d.js`):**
   - Menambahkan tombol **`LOMPAT`** (ikon SVG baru, mendukung *press & hold* + bisa diatur di `Atur Tombol`; desktop: **`Space`** lompat/glide, **`J`/`Enter`** serang, **`Shift`** dash) lengkap dengan *coyote time*, *jump buffer*, animasi 3 fase (*takeoff → airborne → landing* + bayangan tanah mengecil & menempel di tanah), serta **postur tubuh mengikuti kemiringan bukit** & **batas kemiringan tebing curam**.
   - **Wing Glide:** tahan `LOMPAT`/`Space` saat melayang memakai kostum bersayap (`angel/dragon/phoenix/fairy/crystal_wings` atau `jetpack`) untuk meluncur pelan dari puncak bukit dengan sayap membentang lebar & trail cahaya!
   - **Plunge Attack:** tekan `SERANG` di udara untuk menukik berputar & menghantam tanah/monster dengan ledakan kejut AoE (`1.62×` ATK)!
   - Seluruh ketinggian lompat (`z`), pose udara (`air`: jump/glide/plunge), & ledakan `plunge` tersinkron real-time di multiplayer (`server.js` + `engine-3d.js`). Cache PWA: **`verdantia3d-pwa-v32`**.

## Pembaruan v31 (`2026-12-25`, `78e8d25e-4b87-4974-b2c0-d1f41c6dbd42`)
1. **Perluasan 3× Khusus Wilayah Desa Rimbun Tanpa Memperluas Bioma Lain (`game-data.js`, `engine-3d.js`, `server.js`, `index.html`):**
   - Memperluas peta dari `400×400 → 536×536` (`WORLD_MAX = 34304`) dengan **hanya menyisipkan ruang perluasan di Wilayah Desa Rimbun** (`VILLAGE_PAD = +68` tile per sisi → pusat `(168, 168)`, **`VILLAGE_R = 102` tile / diameter `204` tile = tepat 3× diameter `68` tile di `v30`**).
   - Menggunakan fungsi bijeksi radial eksak **`mapV30ToV31` / `mapV31ToV30`** sehingga seluruh **14 bioma & realm luar** (Hutan, Danau, Gurun, Vulkanik, Tundra, Rawa, Astral, Bali, Sakura, Kristal, Bawah Laut, Galaksi, Istana Naga), **50/50 Altar Boss**, 4 Kuil, landmark ikonik, & peti tetap utuh dengan ukuran yang tidak dibesarkan. Migrasi koordinat save lama (`mapVer !== 31`) juga berjalan otomatis di `normalizeSave()`.
2. **Rumah Pinggiran Desa Berjauhan + Monster Liar di Wilayah Perluasan Desa (`game-data.js`, `server.js`, `engine-3d.js`):**
   - **Inti Desa (`r ≤ 35` tile)** tetap **100% aman bebas monster** (20 bangunan inti + 12 NPC inti/warga + Alun-Alun Utama & Jalan Lingkar Dalam).
   - **Wilayah Perluasan Desa (`r = 35..102` tile)** dilengkapi Jalan Lingkar Luar (`r = 66`), 4 jalan raya lurus sampai **4 Gerbang Kayu Utama di tepi luar desa (`r = 99`)**, 4 kolam dangkal desa, rumpun hutan desa, **22 rumah warga beragam gaya yang sengaja ditempatkan berjauhan (jarak minimal `≥ 24` tile antar rumah, `safeR = 200px` hanya di teras rumah)**, 4 pos ronda NPC & 4 api unggun perempatan, 6 peti harta baru, serta lampu jalan/bangku/papan penunjuk.
   - Mengaktifkan spawn monster liar ramah pemula (`Slime Lv.1–4`, `Babi Hutan Lv.2–5`, `Serigala Lv.3–7`, cap lokal `5` monster/klaster, jarak minimal `360px`) di **95,1% area padang terbuka** antara rumah-rumah pinggiran desa (baik multiplayer di `server.js` maupun mode lokal di `engine-3d.js`).
3. **Optimasi Kecepatan Generate Map (`game-data.js`):**
   - Mengganti loop `reserved()` O(N) per tile dengan *bitmask* `Uint8Array` O(1) (`reservedTile`), memangkas waktu `generateWorldData()` di peta `536×536` dari `3,77s → ~1,0s` (~3,7× lebih cepat). Cache PWA: **`verdantia3d-pwa-v31`**.

## Pembaruan v30 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
1. **Ekspansi Peta `320×320 → 400×400` & Perluasan Desa Rimbun (`game-data.js`, `server.js`, `engine-3d.js`, `index.html`):**
   - Memperluas ukuran peta menjadi **`400×400`** (`WORLD_MAX = 25600`, skala `1.25×`) dengan pusat Desa Rimbun di `(100, 100)` dan radius desa diperbesar dari `16.5 → 34` tile (**diameter `68` tile**, >4× lebih luas + padang hijau penyangga hingga `41` tile), sehingga seluruh 14 bioma & realm luar (Hutan, Vulkanik, Danau, Gurun, Bali, Sakura, Kristal, Bawah Laut, Galaksi, Istana Naga) bergeser jauh lebih lapang. Zona aman anti-monster Desa diperluas menjadi `36` tile (spawn musuh liar minimal `39` tile).
2. **Tata Kota Desa, 20 Bangunan Beragam Gaya, & Aset Pendukung Desa (`game-data.js`, `models-3d.js`, `engine-3d.js`):**
   - Membangun **Alun-Alun Utama**, **Jalan Lingkar Desa (radius 18 tile)** dengan 4 alun-alun kecil, **4 Jalan Raya Utama** menuju 4 pintu masuk desa, dan 4 gang diagonal.
   - Menempatkan **20 bangunan desa acak dengan 7 gaya arsitektur berbeda** (`cottage`, `cabin`, `minka`, `stilt`, `nordic`, `bali_pavilion`, `adobe`) dan palet warna alami beragam agar tidak monoton (`0` tumpang tindih).
   - Menambahkan **6 aset pendukung desa baru** di `createVillageSupportProp()` (`village_gate` gapura kayu di 4 pintu masuk desa, `bench` bangku taman, `flower_box` pot bunga warna-warni, `cart` gerobak petani bermuatan jerami, `notice_board` papan pengumuman desa beratap, & `fence_seg` pagar kayu kebun) ditambah 16 lampu jalan hangat, 4 kios pasar, 3 api unggun desa, & 8 papan petunjuk jalan.
3. **12 NPC Desa Termasuk 8 Warga yang Berjalan Santai di Sekitar Rumahnya (`game-data.js`, `models-3d.js`, `engine-3d.js`):**
   - Mempertahankan 4 NPC inti (*Tetua Raka*, *Pandai Besi Bima*, *Pengelana Sari*, *Pedagang Arya*) + menambahkan **8 NPC warga desa** (*Pak Joko*, *Ibu Maya*, *Mbak Tari* akses Kostum, *Kang Dedi*, *Nenek Rini*, *Adik Lani* akses Pet, *Penjaga Bagus*, *Kakek Surya*) — pas, hidup, tidak ramai/lag — lengkap dengan kostum/aksesoris khas dan **AI jalan santai ringan** di sekitar rumahnya (`roamR`, ayunan kaki/tangan/jubah, hindari kolisi, otomatis berhenti & menoleh ramah saat didekati pemain). Cache PWA: **`verdantia3d-pwa-v30`**.

## Pembaruan v29 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
- **Fix Tuntas Garis Hitam Diagonal Berulang di Rumput & Air (`models-3d.js`, `engine-3d.js`, `sw.js`):**
  - Menemukan akar penyebab pasti: formula deterministik linear `(i * 37 + 13) % 128, (i * 59 + 17) % 128` di `getTerrainTex()` (dan `19/29` di `getWaterTex()`) membentuk kisi diagonal 45° matematis (`(37+59)*i mod 128`). Mengganti keduanya dengan PRNG isotropik sejati (`mulberry32`) + wrapping halus di keempat tepi sehingga 0% garis diagonal, sekaligus mengganti `BasicShadowMap` di preset `Seimbang` menjadi `PCFShadowMap`. Cache PWA: **`verdantia3d-pwa-v29`**.

## Pembaruan v28 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
1. **8 Companion Pet Permanen 3D + Bonus Pasif + Sinkronisasi Multiplayer (`game-data.js`, `models-3d.js`, `engine-3d.js`, `server.js`, `index.html`):**
   - Menambahkan **8 Companion Pet permanen (`PETS`, `PET_ORDER`)**: *Slime Kristal*, *Peri Cahaya*, *Kitsune Mini*, *Penyu Samudra*, *Kucing Bintang*, *Bayi Barong*, *Naga Kecil*, & *Phoenix Mini* — masing-masing memiliki model 3D sculpted (`createPetModel`) dengan animasi lompat/melayang/kepakan sayap/ekor, mengikuti Hero secara mulus di dunia 3D, terlihat oleh pemain lain (`petId` via WS), dan memberi bonus pasif (`+Koin`, `+HP/d`, `+Speed`, `+Crit`, `+ATK`, `+DEF`, `+Sihir`, `+Luck`).
   - Pet dapat dibuka dengan Koin di modal **`Pet`** (mendukung **3D Live Showcase 360°**), milestone koleksi kostum (`15` & `35` Kostum), milestone `5 Boss Dikalahkan`, atau drop dari Boss bioma terkait (plus tombol `Buka 8 Pet` di Dev Panel).
2. **Papan Peringkat Global & Pemain Online (`server.js`, `engine-3d.js`, `index.html`):**
   - Menambahkan API **`GET /api/leaderboard`** yang menggabungkan seluruh akun Cloud Save (`usersDb`) dan pemain yang sedang online di room, ditampilkan di modal **`Peringkat`** dengan 3 tab: **Level Tertinggi**, **Kolektor Kostum (`X/380`)**, & **Pembasmi Boss** (`gs.bossKills`), lengkap dengan mahkota top 3, titik status Online hijau, nama Pet aktif, dan sorotan baris akun pemain sendiri.
3. **Hilangkan Garis Hitam Lurus di Rumput/Terrain (`models-3d.js`, `engine-3d.js`):**
   - Mengganti `getTerrainTex()` menjadi tekstur mikro organik seamless `128×128` tanpa garis/coretan gelap & tanpa mipmap edge-bleeding, mengubah UV terrain menjadi **kontinu world-space (`tx * 0.25, ty * 0.25`)**, serta menghitung **analytical smooth vertex normals (`cornerNormal`)** dengan `flatShading: false` sehingga seluruh hamparan rumput benar-benar mulus tanpa garis lurus hitam/patahan segitiga.
4. **Efek Cahaya & Bayangan Jauh Lebih Terasa (`engine-3d.js`, `models-3d.js`):**
   - Mengaktifkan bayangan directional nyata di preset default **`Seimbang` (`512`)** & meningkatkan **`Tinggi` (`1024`, `PCFSoftShadowMap`, termasuk bayangan pohon/batu)** dengan `normalBias = 0.045, bias = -0.0004` anti shadow-acne; menaikkan kontras cahaya matahari vs ambient (`1.78 vs 0.58` siang, `1.65 vs 0.48` senja, `0.78 vs 0.34` malam); menyelaraskan arah `sunLight` mengikuti orbit Matahari/Bulan asli agar bayangan bergeser & memanjang sesuai waktu; serta mempertegas contact blob shadow (`op: 0.44`).
5. **Partikel Cuaca & Kunang-kunang 3D World-Space Alami (`engine-3d.js`):**
   - Memindahkan seluruh partikel cuaca (`ambPoints` dengan sprite radial lembut `getGlowTex()`) dan **18 fauna ambien (`faunaMesh`)** ke **koordinat dunia 3D sejati** dengan gerak angin/jelajah independen & toroidal wrap halus `±22m`, sehingga pemain benar-benar berjalan *melewati* kunang-kunang, kupu-kupu, kelopak sakura, salju, dan hujan tanpa partikel terseret kaku mengikuti layar.
6. **Jam & Koordinat Super Ringkas Tanpa Frame di HUD (`engine-3d.js`, `index.html`):**
   - Menampilkan jam dunia (`HH:MM` + ikon Matahari/Bulan SVG mungil) dan koordinat tile (`X,Y`) tepat di bawah minimap **tanpa kotak/bingkai/background** (`text-shadow` lembut) agar hemat ruang layar. Cache PWA: **`verdantia3d-pwa-v28`**.

## Pembaruan v27 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
1. **Sky Dome Gradien + Matahari/Bulan + Awan Bergerak + Siklus Siang–Senja–Malam (`engine-3d.js`, `index.html`):**
   - Menambahkan **kubah langit gradien 3-lapis** (*zenith → mid → horizon*, 1 draw call), **Matahari & Bulan bercahaya** dengan halo aditif yang mengorbit langit, **20 awan low-poly bergerak** (`InstancedMesh`, otomatis mati di `Turbo 60`), serta **siklus waktu 6 menit (Pagi → Siang → Senja Emas → Malam Berbintang)** yang otomatis menyalakan bintang & mengubah pencahayaan secara halus (tersedia juga pemilih **Waktu & Suasana Langit** di Pengaturan `⏸️`).
2. **Air Riak Beranimasi + Tekstur Detail Terrain + Fake Bloom Halo (`models-3d.js`, `engine-3d.js`):**
   - Menambahkan **tekstur kaustik air bergerak** (`getWaterTex` + UV scrolling tiap frame), **tekstur detail organik terrain** (`getTerrainTex` + UV per tile untuk memecah kesan kotak polos), dan **sprite cahaya aditif Fake Bloom (`createGlowSprite`)** pada lampu jalan desa, api unggun, kuil, altar boss, & kristal/lampu istana tanpa biaya post-processing.
3. **Cuaca Bioma Dinamis + Fauna Ambien Hidup (`engine-3d.js`):**
   - Meningkatkan partikel cuaca per bioma (hujan gerimis di Hutan/Rawa, salju di Tundra, kelopak di Sakura, bara api naik di Vulkanik/Istana Naga, gelembung di Bawah Laut, & kunang-kunang malam di Desa/Padang/Bali) ditambah **16 fauna ambien hidup** (kupu-kupu/kunang-kunang/ubur-ubur/wisp api, 1 `InstancedMesh`, mati di `Turbo 60`).
4. **Game Feel & Sinematik Tempur (`engine-3d.js`, `index.html`):**
   - **Impact Hit-Stop (`32–42ms`)** & **kilat putih benturan** saat Crit / Kombo ke-3, **kepulan debu/salju/kelopak/cipratan kaki** sesuai jenis tanah saat berlari & dash, **Dynamic Camera Framing** (otomatis sedikit zoom-out saat melawan Boss raksasa atau naik Mount terbang, lebih dekat di Desa), **Vignette Darah Kritis** (`#crit-vignette`, pinggiran layar berdenyut merah saat HP `≤ 25%`), serta **ACES Filmic Tone Mapping + `PCFSoftShadowMap`** khusus di preset `Tinggi`. Cache PWA: **`verdantia3d-pwa-v27`**.

## Pembaruan v26 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
1. **100% Ikon SVG Vektor RPG (0 Emoji Mentah di Seluruh UI) (`index.html`, `engine-3d.js`):**
   - Membangun sistem **68 ikon SVG vektor RPG kustom (`SVG_PATHS` + `svgIc`)** menggantikan seluruh emoji mentah OS di Lobby, HUD, tombol aksi (`SERANG/DASH/SIHIR 1-3/RAMUAN/AKSI`), Drawer, Minimap, Toast, Banner Bioma/Boss, serta semua Modal (`Kostum`, `Tas`, `Jurus`, `Toko`, `Tempa`, `Mount`, `Summon`, `Peta`, `Panduan`, `Musik`, `Pengaturan`, `Dev`) — terverifikasi `0` emoji mentah di `index.html`.
2. **Perombakan UI/UX Menyeluruh (5 Peningkatan Utama) (`index.html`, `engine-3d.js`):**
   - **Mode Kamera "3D Live Showcase" di `Kostum` & `Tas`:** otomatis men-dock panel ke samping (desktop) / bawah (HP) dan men-zoom kamera 3D langsung ke depan Hero sehingga pemain bisa melihat **sayap mengepak, topi, kostum, senjata & perisai 3D aslinya secara langsung** + geser layar 360° untuk memutar karakter (atau tombol `Putar` / `Penuh`).
   - **HUD Status Lengkap & Responsif HP:** angka pasti **`HP / MaxHP`** di dalam bar darah, **bar Oksigen otomatis** saat berenang (berkedip merah saat `< 30%`), **badge Buff/Debuff aktif** (`Racun`, `Slow`, `Perisai Suci`, `Orbit Blades`), titik status **Koneksi Multiplayer** (hijau/kuning/abu), tombol **Mute Cepat** di HUD atas, `@media` responsif untuk layar HP sempit, serta `#toast` anti-tabrak `#boss-bar`.
   - **`Tas` dengan Tab Kategori + Perbandingan Stat (`+ATK/-ATK`) + Tombol `Jual` (`sellItem`):** filter `Semua / Senjata / Zirah / Perisai / Aksesori`, diff warna hijau/merah dibanding perlengkapan aktif, dan tombol jual gear lama menjadi Koin.
   - **Lobby Ringkas Tanpa Scroll:** input nama + warna jubah sejajar & `Opsi Lanjutan (Room, Grafis, Musik)` dalam panel lipat `<details>` sehingga tombol **`MULAI PETUALANGAN 3D`** & **`Download App (PWA)`** langsung terlihat.
   - **`Panduan` 3 Tab:** `Kontrol & Tips`, `Daftar Item`, & `51 Boss & Drop`. Cache PWA: **`verdantia3d-pwa-v26`**.

## Pembaruan v25 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
- **Audit & Perbaikan Menyeluruh 14 Bug (`models-3d.js`, `engine-3d.js`, `index.html`, `server.js`, `sw.js`):**
  1. **Animasi Recoil / Angkat Perisai saat Kena Hit (`engine-3d.js`):** mengeset `player.hurtTimer = 0.25` di `damageLocalPlayer()` & menurunkannya tiap frame di `updateSimulation()`.
  2. **Fix Fokus Input Pencarian `🔍` di Modal `👗 Lemari Kostum` (`index.html`):** memisahkan fungsi `renderCostumeGrid()` sehingga mengetik pencarian / ganti filter bioma tidak lagi mereset seluruh modal atau memutus fokus keyboard.
  3. **Fix 4 Bentrok Cache Geometri 3D (`models-3d.js`):** memisahkan kunci `getGeo` untuk `sh_bs_wood`/`sh_bs_sun`, `sh_emb_for`/`sh_emb_big`, `dp_orb_pil`/`dp_orb_pag`, dan `vs_sb1`/`vs_sb2` (terverifikasi `0` bentrok dari 528 geometri).
  4. **Fix XSS (`index.html`):** menambahkan helper `escHtml()` pada semua render `gs.name`, `p.name`, `it.name`, & deskripsi item di `innerHTML`.
  5. **Fix Cloud Save Login Overwrite & Pemulihan Lengkap (`index.html`, `engine-3d.js`):** login Cloud tidak lagi menimpa nama/jubah dengan form guest; `applyCloudUserData()` memulihkan `bgm`, `defaultBgm`, `zoom`, `layout`, status tutup peti terbuka (`chestVisuals`), dan struktur istana (`gs.structures`).
  6. **Fix Sinkronisasi Multiplayer Senjata Tempa Kustom, Istana & Error Room (`engine-3d.js`, `server.js`):** mengirim `weaponVisual` di `join`/`state` & merender fallback `weaponVisual` di `upsertPeer()`, mengirim `structures_sync` saat join, menangani `error`/`team_changed`/`pvp_fx`, dan menginisialisasi field default client WS.
  7. **Fix Kebocoran Material GPU WebGL & Bloat Cache PWA (`models-3d.js`, `engine-3d.js`, `sw.js`):** menambahkan `disposeHeroModel()` untuk membebaskan `auraMat`/`auraVeilMat` saat ganti kostum/peer keluar/sekutu habis, mengecualikan `/bgm/` dari Cache Storage PWA di `sw.js`, & menampilkan total `potions + elixirs` di tombol `🧪 RAMUAN`. Cache PWA: **`verdantia3d-pwa-v25`**.

## Pembaruan v24 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
1. **BGM Dinamis Otomatis per Bioma/Tempat & Boss per Daerah (Total 21 Lagu CC0) (`bgm/*`, `engine-3d.js`, `index.html`):**
   - Mengunduh **9 lagu CC0 baru khusus bioma & boss** (`sakura_theme.mp3`, `sakura_boss.mp3`, `tundra_snow.mp3`, `crystal_realm.mp3`, `undersea_realm.mp3`, `dragon_boss.mp3`, `boss_epic2.mp3`, `swamp_mystery.mp3`, & `bali_tropical.ogg` dengan fallback MP3 otomatis untuk Safari iOS) sehingga total tersedia **21 lagu BGM**.
   - **Berubah Otomatis Menyesuaikan 15 Tempat (`BIOME_BGM_MAP`):** Desa (`festival_dance`), Padang (`heroic_quest` / pilihan Default), Hutan (`overworld_jrpg`), Danau (`choco_run`), Gurun (`desert`), Vulkanik (`battle`), Tundra (`tundra_snow`), Rawa (`swamp_mystery`), Astral & Galaksi (`night`), Pulau Bali (`bali_tropical`), Negeri Sakura (`sakura_theme`), Ngarai Kristal (`crystal_realm`), Bawah Laut (`undersea_realm`), & Istana Naga (`fast_quest`), lengkap dengan **fade-in halus** & notifikasi `🎵 ...`.
   - **Lagu Boss Otomatis Menyesuaikan Tempat/Realm (`pickBossBgmForPlace`):** Boss Naga & Vulkanik (`dragon_boss`), Boss Bali & Sakura (`sakura_boss`), Boss Tundra/Rawa/Kristal/Bawah Laut (`epic_rock`), Boss Astral/Galaksi/Dewa Lv.700+ (`boss_epic2`), serta Boss Klasik (`boss` / `hero_battle`).
2. **Ekspansi Lemari Kostum Menjadi 380 Item Pakaian Modular (`76` Tema × `5` Slot Terpisah) (`game-data.js`, `models-3d.js`, `index.html`):**
   - Menambahkan **44 koleksi baru** (total **76 tema = 380 pakaian modular** tersebar di semua 15 bioma + Boss/Peti/Musuh/Tebang Pohon/Tambang Batu/Panen Berry): Petani Caping, Koki Istana, Penjaga Desa, Kelinci Padang, Pengelana Kucing, Peri Matahari, Druid Purba, Elf Pemanah, Pertapa Burung Hantu, Pemancing, Roh Air, Ksatria Angsa, Sultan Oasis, Anubis, Perompak Pasir, Penguasa Phoenix, Ksatria Obsidian, Penyihir Api, Viking Utara, Kelinci Salju, Malaikat Gletser, Penyihir Rawa, Tabib Kabut, Ksatria Bisa, Peramal Bintang, Ksatria Gerhana, Kucing Astral, Penari Pendet Bali, Mistis Rangda, Anak Pantai Bali, Miko Sakura, Ronin Kelopak, Shogun Agung, Penambang Berlian, Peri Kristal, Putri Samudra, Bajak Laut Hantu, Cyber Starlord, Valkyrie Galaksi, Garda Istana Naga, Naga Giok, Dewa Petir, Dewi Bulan, & Penjaga Waktu.
   - Menambahkan **5 gaya Topi 3D baru** (`straw_hat` caping/kasa, `cat_ears` kuping kucing, `bunny_ears` kuping kelinci panjang, `chef_hat` topi koki, `feather_crown` gelungan/mahkota bulu) & **3 gaya Sayap/Punggung 3D baru** (`phoenix_wings` sayap api Phoenix, `crystal_wings` sayap kristal prisma, `jetpack` dual-thruster berapi animasi) — total **17 gaya topi & 9 gaya sayap/punggung 3D**!
   - Menambahkan **Filter Daerah/Bioma + Kotak Pencarian 🔍** di modal **`👗 Lemari Kostum (380 Pakaian)`**. Cache PWA: **`verdantia3d-pwa-v24`**.

## Pembaruan v23 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
1. **7 Lagu BGM RPG CC0 Semangat Baru + Pemutar & Pengatur Musik Default (Total 12 Lagu) (`bgm/*.mp3`, `engine-3d.js`, `index.html`, `server.js`):**
   - Mengganti musik default yang sebelumnya melow menjadi **`⚔️ Petualangan Semangat (heroic_quest.mp3)`** dan menambahkan **7 lagu CC0 baru yang upbeat, ceria, cepat, & rock epik**: `heroic_quest.mp3`, `overworld_jrpg.mp3`, `festival_dance.mp3`, `epic_rock.mp3`, `hero_battle.mp3`, `fast_quest.mp3`, & `choco_run.mp3` (total **12 lagu** bersama `battle`, `boss`, `desert`, `night`, & `adventure`).
   - Menambahkan **Pemilih Musik Default** langsung di **Lobby**, tombol **`🎵 Musik`** di **Drawer**, serta modal **`🎵 Pilihan Musik & BGM (12 Lagu)`** + **slider Volume Musik (`0–100%`)** di **Pengaturan (`⏸️`)** — pemain bisa memilih lagu apa pun sebagai **Musik Default** (otomatis tetap ganti saat Boss) atau mengunci lagu tertentu secara instan dengan live preview, tersimpan ke LocalStorage & Cloud Save (`defaultBgm`).
2. **Sculpt Ulang Sayap 3D Realistis + Animasi Penuh Semua Pakaian, Topi, & Karakter (`models-3d.js`, `engine-3d.js`):**
   - **Sayap 3D Realistis Berengsel Ganda (`createCapeMesh`):**
     - **Sayap Malaikat (`angel_wings`):** tulang sayap melengkung 2 sendi (`wingL/R` + `tipL/R`) dengan **12 helai bulu primer & sekunder** meruncing yang mengepak lembut dengan efek lag ujung sayap (*follow-through*) saat diam, berlari, dash, & jurus!
     - **Sayap Naga (`dragon_wings`):** tulang lengan sayap + cakar jempol sayap + **4 tulang jari memancar** + **3 membran berlekuk (scalloped bat/dragon wing)** yang mengepak kuat dan membentang saat menyerang/dash/skill.
     - **Sayap Peri / Kupu-Kupu (`fairy_wings`):** bentuk kupu-kupu 2 lobus atas-bawah + urat sayap bercahaya yang berkepak cepat (*rapid flutter*).
     - **Jubah 2 Segmen (`cape`) & Syal Kembar (`scarf`) & Cincin Halo (`halo_ring`):** kain berkibar bergelombang mengikuti kecepatan lari/dash; cincin suci berputar berlawanan arah dengan 6 orb berdenyut.
   - **Animasi Topi, Pakaian & Pose Tambahan (Hero, Pemain Lain, & NPC):**
     - **Topi:** Halo melayang & berputar, kuping **Kitsune berkedut (*twitch*)**, bulu/ujung topi penyihir/petualang/bajak laut/pom-pom bergoyang, permata mahkota/tiara/tanduk berdenyut, & ekor ikat kepala berkibar.
     - **Pakaian & Sepatu:** sayap mini pada **Sepatu Bersayap** ikut mengepak saat lari/dash; kain **Sarung/Jubah** melambai mengikuti langkah kaki.
     - **Animasi Karakter Tambahan:** **napas dada (*torso breathing*)**, lirikan kepala saat diam (*idle look-around*), **koreografi kombo 3-hit berbeda** (tebasan kanan-kiri, backhand putar pinggang, lompat-tebas overhead), **pose dash aerodinamis membungkuk**, **recoil/angkat perisai saat kena pukul**, **lompatan selebrasi saat Naik Level**, & **animasi NPC hidup** (Pandai Besi menempa palu, Tetua mengayun tongkat, Pedagang/Pramuka menoleh). Cache PWA: **`verdantia3d-pwa-v23`**.

## Pembaruan v22 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
1. **Sistem Kostum & Pakaian Modular 160 Item — 5 Slot Terpisah (`game-data.js`, `models-3d.js`, `engine-3d.js`, `server.js`, `index.html`):**
   - Menambahkan **160 item pakaian/kostum modular** (`32` tema × `5` slot independen: **`hat` Topi/Kepala**, **`top` Baju/Atasan**, **`pants` Celana/Kain**, **`shoes` Sepatu/Boots**, **`cape` Jubah/Sayap**) yang **100% terpisah dari statistik Zirah/Perisai** — pemain bebas mengganti celana saja, topi saja, sepatu saja, atau mix-and-match antar tema (Desa, Penebang, Peramu, Penambang, Bali Adat, Barong, Samurai Sakura, Kitsune, Firaun, Kaisar Magma, Raja Es, Alkemis Rawa, Astral, Void, Atlantis, Kaisar Galaksi, Maharaja Naga, Malaikat Seraphim, Bajak Laut, Ninja Bayangan, dll.).
   - **Tersebar di Seluruh Dunia & Aktivitas:** kostum bisa didapat dari **Boss (100% pasti + tampil di banner kemenangan)**, **Peti Harta Karun (100%)**, **Musuh Liar (25%)**, serta **Tebang Pohon, Tambang Batu/Bijih, & Panen Berry (24%)** sesuai bioma tempat pemain berada.
   - **Perubahan 3D Nyata + Sinkronisasi Multiplayer:** `createHeroModel` merender **12 bentuk topi 3D**, **6 gaya baju**, **4 gaya celana (celana/sarung/hakama/greaves)**, **4 gaya sepatu (boots/geta/bersayap/berat)**, dan **6 gaya punggung (jubah/sayap malaikat/sayap naga/sayap peri/syal/halo)** yang langsung berubah di karakter 3D lokal maupun terlihat oleh semua pemain lain (`outfit` synced via `server.js`).
2. **Bentuk 3D Senjata & Perisai Sangat Khas (`game-data.js`, `models-3d.js`):**
   - Meningkatkan `createWeaponMesh` dengan **15 siluet 3D ikonik** (`keris` berlekuk, `katana` melengkung, `scythe` sabit besar, `trident` trisula, `hammer` palu raksasa, `staff` tongkat orb bercahaya, `claw` cakar 3 bilah, `whip` cambuk energi, `greatsword`, `axe` kapak ganda, `spear`, `scimitar`, `dagger`, `blade`, `sword`) dan `createShieldMesh` dengan **6 bentuk perisai 3D unik** (`wood`, `iron`, `forest` daun, `sun` cakram surya, `crystal` berlian prisma, `dragon` heksagonal sisik naga).
3. **UI Pratinjau Karakter Live yang Ikut Berubah (`index.html`):**
   - Menambahkan tombol **`👗 Kostum`** di HUD & Drawer serta **Kartu Pratinjau Karakter SVG Live** di modal **`👗 Lemari Kostum`** maupun **`🎒 Tas`** yang langsung berubah bentuk & warna mengikuti **Topi, Baju, Celana, Sepatu, Jubah/Sayap, Senjata, dan Perisai** yang dipakai, lengkap dengan tombol lepas per slot `✖`, filter `Dimiliki / Semua (160)`, tombol `🎲 Acak Gaya`, dan tombol Dev `👗 Buka 160 Kostum`. Cache PWA: **`verdantia3d-pwa-v22`**.

## Pembaruan v21 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
1. **Animasi Khusus Tiap Jurus untuk Hero, Pemain Lain & Boss (`engine-3d.js`):**
   - Menambahkan **4 pose jurus berbeda** (`applyCharacterPose` + `getSkillPose`) untuk Hero & semua pemain lain: **`sky`** (melayang + kedua tangan terangkat tinggi ke langit untuk meteor/petir/vortex/pilar), **`thrust`** (condong ke depan + dorongan kedua tangan untuk beam/fireball/arcane/cone), **`dash`** (membungkuk menerjang + tebasan lebar untuk `shadow_step`/`flame_stampede`/`star_valkyrie`), & **`burst`** (melayang berputar + tangan terbentang lebar untuk nova/ultimate/heal/shield).
   - Boss juga memainkan **5 animasi jurus berbeda** sesuai pola jurusnya (`shockwave_slam` melompat lalu menghantam, `pillar_barrage` mengaum ke langit, `nova_burst`/`vortex_poison` berputar merentangkan lengan, `cone_volley` menerjang ke depan, `charge_rush` menyeruduk rendah).
2. **Animasi Berenang 3D (`engine-3d.js`):**
   - Saat berada di air tanpa mount terbang, Hero & pemain lain otomatis masuk **pose berenang gaya bebas** (tubuh miring horizontal, kayuhan tangan bergantian, tendangan kaki cepat, kepala mendongak bernapas, plus **riak & cipratan air 3D**).
3. **Arahkan Skill Manual seperti Versi 2D (`index.html`, `engine-3d.js`):**
   - Tahan & seret tombol **`SIHIR 1 / 2 / 3`** untuk memunculkan pad bidik (`#skill-aim-pad`), zona batal (`✖ SERET KE SINI BATAL`), serta **indikator bidik 3D di tanah** (garis panah, kipas cone, lingkaran target area, atau cincin AoE) relatif terhadap arah kamera; ketuk cepat tetap auto-aim. Di desktop, tahan tombol **`1` / `2` / `3`** untuk membidik dengan kursor mouse lalu lepas untuk menembak.
4. **Pohon & Sumber Daya Tumbuh Kembali Bertahap (`engine-3d.js`, `server.js`):**
   - Waktu tumbuh dipersingkat menjadi **25 detik** disertai **animasi bibit tumbuh bertahap** (`0.18× → 1.0×`) + kilau partikel daun hijau saat tumbuh penuh dan mengembalikan kolisi padatnya. Cache PWA: **`verdantia3d-pwa-v21`**.

## Pembaruan v20 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
1. **Efek Aura 3D Berevolusi di Hero & Pemain Lain (`models-3d.js`, `engine-3d.js`):**
   - Menambahkan **Aura 3D** pada Hero & setiap pemain lain berupa 2 cincin rune berputar berlawanan, 2–4 partikel energi melingkar naik (*aura wisps*), serta selubung cahaya vertikal (*aura veil*) yang warnanya berevolusi otomatis mengikuti **Level + Kelangkaan/Permata Senjata** dan menyala lebih besar + cepat saat merapal jurus.
2. **Ganti BGM dengan 5 Musik Orkestra RPG Epik CC0 Nyata (`bgm/*.mp3`, `server.js`, `engine-3d.js`):**
   - Menghapus synth chiptune lama dan mengunduh **5 lagu orkestra fantasi CC0 MP3** (`adventure.mp3`, `battle.mp3`, `boss.mp3`, `desert.mp3`, `night.mp3`) yang di-stream dengan dukungan `HTTP 206 Range` (lancar & loop mulus di Android, iOS Safari, & Desktop).
3. **Animasi 3D Penuh untuk Semua 54 Jurus Pemain Lain (`engine-3d.js`, `server.js`):**
   - Meningkatkan handler `peer_action` (`magic`) agar setiap jurus yang dikeluarkan pemain lain tampil persis dalam 3D: proyektil (`arcane`, `fireball`, `ice`, `crystal_barrage`, `crescent_moon`), laser/beam, petir langit & chain lightning, meteor jatuh & meledak (`visualOnly`), pusaran vortex & genangan racun, bayangan `shadow_step`, `holy_shield` dome, hingga seluruh 360° Ultimate Boss Skills + pose kedua tangan terangkat + audio spasial. Cache PWA: **`verdantia3d-pwa-v20`**.

## Pembaruan v19 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
1. **Fix Error Startup `Cannot access 'ambGeo' before initialization` (`engine-3d.js`):** memindahkan deklarasi `ambGeo`, `ambPoints`, `loadedChunks`, `chunkQueue`, & `queuedKeys` ke atas `applyGfxPreset(gfxKey)` agar tidak lagi terkena TDZ saat membuka game.
2. **Ganti Semua Sound Effect dengan 34 File Audio CC0 Nyata (`sfx/*.wav`, `sfx/*.ogg`, `server.js`, `engine-3d.js`, `sw.js`):**
   - Mengunduh dan mengkurasi **34 file audio CC0 nyata** (total hanya ~694 KB, dukungan ganda `.ogg` + `.wav` untuk kompatibilitas 100% Chrome/Android/Firefox/Safari iOS) dari OpenGameArt *RPG Sound Pack* & *80 CC0 RPG SFX*.
   - Mengganti seluruh suara *sawtooth synth* lama dengan suara asli: **ayunan pedang 3-combo (`sword1/2/3`)**, **tebasan baja kena musuh (`hit/hit2/crit`)**, **dash (`dash`)**, **rapal sihir & api (`magic/spell/fire`)**, **ledakan meteor/boss (`boom`)**, **tebang pohon (`chop/chop2`)**, **tambang batu/bijih (`mine/mine2`)**, **minum ramuan (`heal`)**, **peti/koin (`coin`)**, **naik level & menang boss (`levelup/victory`)**, **auman & jurus boss (`boss_roar/boss_cast`)**, **monster mati (`mob_die`)**, & **terkena serangan (`hurt`)** dengan variasi pitch alami.
   - Cache PWA dinaikkan ke **`verdantia3d-pwa-v19`**.

## Pembaruan v18 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
- **Optimasi FPS Maksimal Menyeluruh (`models-3d.js`, `engine-3d.js`, `index.html`, `sw.js`):**
  - **Geometry Merging Otomatis untuk 49 Tipe Prop & 12 Gaya Rumah (`optimizePropParts`, `compactStaticGroup`):** menggabungkan bagian-bagian multi-mesh bermaterial sama / vertex-colored menjadi 1–2 draw call per prop dan hanya **2–4 draw call per rumah** (turun drastis dari ~15–22 draw call!).
  - **100% Shader `MeshLambertMaterial` Terpadu + Tekstur Prosedural `64×64`:** menghilangkan seluruh pergantian shader PBR (`MeshStandardMaterial`) dan memangkas pemakaian VRAM tekstur hingga 4× lebih hemat.
  - **Zero-GC FX Material Pool (`borrowFxMat`/`releaseFxMat`):** seluruh ring/slash/beam/bolt/meteor/zona/telegraph menggunakan ulang material yang sudah terkompilasi — nol alokasi & nol GC stutter saat bertarung lawan boss.
  - **Freeze Static Matrices (`freezeStatic`) + 30 FPS Smart-Skip 2D Overlay + Mode `⚡ Turbo 60 FPS` 5-Chunk:** mengunci matriks seluruh chunk, rumah, dan properti statis; overlay 2D berjalan 30 FPS (skip saat kosong & tanpa `strokeText` berat di mode hemat); ketuk langsung indikator **`FPS` di HUD** untuk ganti preset grafis 1-tap. Cache PWA: **`verdantia3d-pwa-v18`**.

## Pembaruan v17 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
- **Upgrade Performa & FPS Besar-besaran (Target 50–60 FPS di HP & Laptop) (`models-3d.js`, `engine-3d.js`, `index.html`, `sw.js`):**
  - **Shader Lambert Super Ringan + Contact Blob Shadow (`models-3d.js`, `engine-3d.js`):** mengganti shader PBR berat (`MeshStandardMaterial`) pada terrain & seluruh material matte/alam (~90% objek dunia) ke `MeshLambertMaterial` (~2–3× lebih cepat di GPU mobile/integrated), menonaktifkan tone-mapping ACES & shadow map pass pada `Seimbang`/`Hemat`/`Turbo`, serta menambahkan *contact blob shadow* nol-beban di bawah Hero, Pemain Lain, Musuh, & Boss agar tetap tampak solid.
  - **Pangkas Draw Call ~50–70% (`engine-3d.js`):** radius chunk kini **melingkar** (mengurangi `5×5 = 25` chunk menjadi `13` chunk di `Seimbang` tanpa memangkas jarak pandang depan), seluruh prop instanced tidak lagi di-render ganda di shadow pass, dan `BasicShadowMap` menggantikan `PCFSoftShadowMap` di preset `Tinggi`.
  - **Throttle HUD & Minimap + Adaptive Auto-FPS Scaler (`engine-3d.js`):** `ui.updateHud()` diturunkan dari `60 Hz → 10 Hz` (`100ms`), minimap ke `12.5 Hz` (`80ms`), partikel ambien menyesuaikan preset via `setDrawRange`, serta **Adaptive Auto-FPS Scaler** otomatis menurunkan skala resolusi WebGL (`dynDprScale` hingga `0.62×`) saat FPS `< 38` dan memulihkannya saat `≥ 56` (teks HUD & overlay 2D tetap tajam!).
  - **Preset Baru `⚡ Turbo 60 FPS` (`index.html`):** tersedia di Lobby & Pengaturan (`ultra`), mematikan rumput mikro & partikel ambien serta mengoptimalkan DPR untuk perangkat spek rendah. Cache PWA: **`verdantia3d-pwa-v17`**.

## Pembaruan v16 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
- **Perbaikan Boss Tidak Lagi Diam/Kaku + AI Tempur Aktif & Animasi Penuh (`server.js`, `models-3d.js`, `engine-3d.js`, `sw.js`):**
  - **AI Boss Agresif & Dinamis (`server.js`):** tick musuh dinaikkan ke ~9 Hz (`110ms`), boss kini selalu menghadap & melacak target bahkan di jarak dekat, **aktif bergerak mengitari/strafe** di jarak melee (tidak berhenti diam di `stopR`), rotasi jurus selalu menyertakan **`charge_rush` (terjangan cepat)**, leash diperluas (`620 → 960px`, aggro `820 → 960px`), dan boss altar dekat perbatasan desa (seperti `Slime King`) tetap responsif melawan pemain di sekitar altarnya.
  - **Rigging & Animasi Penuh Boss & Monster (`models-3d.js`, `engine-3d.js`):** menambahkan sendi animasi `armL`/`armR` (+ pedang boss), `legL`/`legR`/`legBL`/`legBR`, `head`, `tail`, dan lompatan `slime` — boss kini melangkah, menebas sabit 3D (`spawnFxSlash`) + lunge ke depan saat melee, mengangkat kedua tangan & melayang saat rapal jurus (`castAnimTimer`), serta mengayun sayap/ekor lebih cepat saat `🔥 AMUK`.
  - Cache PWA dinaikkan ke **`verdantia3d-pwa-v16`**.

## Pembaruan v15 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
- **Rumah-Rumah Random Bervariasi di Setiap Bioma + Zona Aman Anti-Musuh (`game-data.js`, `models-3d.js`, `server.js`, `engine-3d.js`, `sw.js`):**
  - Menambahkan **~75 rumah random** yang tersebar deterministik di **seluruh 15 bioma/map** (Desa, Padang, Hutan, Danau, Gurun, Vulkanik, Tundra, Rawa, Astral, Pulau Bali, Negeri Sakura, Ngarai Kristal, Kerajaan Bawah Laut, Alam Galaksi, & Istana Naga) dengan rotasi arah beragam, bebas dari jalan/air/altar boss/kuil/peti, dan jarak culling 60 FPS.
  - Membuat **12 gaya arsitektur rumah 3D berbeda** di `createHouseModel`: `cottage`, `cabin` (kabin kayu + beranda), `stilt` (rumah panggung bertangga), `adobe` (vila pasir gurun + kanopi), `obsidian_forge` (benteng basalt + cerobong magma), `nordic` (pondok salju atap curam), `igloo` (iglo kubah es + terowongan), `bali_pavilion` (Bale Adat Bali atap ijuk bertingkat + pilar emas), `minka` (rumah tradisional Jepang + shoji + lentera chochin), `crystal_sanctum` (kuil heksagonal kristal), `coral_dome` (kubah mutiara bawah laut bercahaya), dan `dragon_pavilion` (pagoda naga bertingkat merah-emas).
  - **Zona Aman Anti-Musuh di Sekitar Setiap Rumah (`safeR = 345px` / ~5.4 tile):** disinkronkan di `server.js` dan `engine-3d.js` — musuh tidak pernah spawn dekat rumah, otomatis tertahan/terdorong menjauh (termasuk saat knockback & separasi), dan berhenti mengejar pemain yang berlindung di dekat rumah.
  - Menambahkan ikon rumah shelter pada **Minimap** & **Peta Dunia (`M`)**. Cache PWA: **`verdantia3d-pwa-v15`**.

## Pembaruan v14 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
- **Animasi Tempur, Senjata & Jurus Meniru Penuh Versi 2D (`engine-3d.js`, `sw.js`):**
  - **Kombo Melee 3-Hit + Sabitan Sabit 3D (`spawnFxSlash`):** serangan dasar kini meniru sistem **3-hit combo 2D** (ayunan bolak-balik, pukulan ke-3 `1.42× DMG` dengan sabit emas lebih lebar + lunge ke depan), plus **semua 15 efek signature senjata 2D** (`slime`, `boar`, `wolf`, `treant`, `crab`, `scorpion`, `mummy`, `golem`, `drake`, `frost`, `swamp`, `astral`, `bali`, `sakura`, `crystal`).
  - **VFX 3D Khusus untuk Seluruh 54 Jurus Dasar & Boss:** menambahkan efek 3D `spawnFxBeam` (laser menembus), `spawnFxBolt` (petir menyambar dari langit & chain lightning 4 loncatan), `spawnFxCone` (gelombang kipas + knockback), `spawnPlayerMeteor` (lingkaran target → meteor jatuh & meledak), `spawnPlayerZone` (pusaran penyedot & genangan racun/DoT), `spawnAfterimage` (bayangan dash/langkah bayangan), proyektil meledak AoE, serta animasi **pose rapal sihir** (kedua tangan terangkat) saat mengeluarkan jurus.
  - **Animasi Musuh & Peer Lebih Hidup:** musuh memantul/gepeng (*hit squash & recoil*) saat terkena pukul, berdenyut saat `🔥 AMUK`, serta memainkan **animasi tumbang & lenyap saat mati** (`dyingEnemies`). Aksi pemain lain (`peer_action`) juga menampilkan sabit ayunan, bayangan dash, dan laser jurus.
  - Cache PWA dinaikkan ke **`verdantia3d-pwa-v14`**.

## Pembaruan v13 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
1. **Jurus Khusus Boss 3D & Fase Amuk (`🔥 AMUK`) Tersinkron Multiplayer (`server.js`, `engine-3d.js`, `index.html`):**
   - Seluruh boss kini aktif mengeluarkan **6 pola jurus 3D** secara periodik (tersinkron `boss_cast` & `boss_enrage` ke semua pemain): `pillar_barrage` (telegraph lingkaran bahaya → pilar langit), `shockwave_slam` (gelombang kejut AoE), `nova_burst` (proyektil 360° yang bisa dihindari), `cone_volley` (rentetan proyektil kipas), `vortex_poison` (zona racun/void persisten + slow & DoT `☠️ RACUN`), dan `charge_rush` (terjangan cepat).
   - Di bawah `50%` HP, boss masuk **Fase 2 `🔥 AMUK`** (`+35% DMG`, cooldown jurus lebih cepat). Bar HP Boss menampilkan status `🔥 AMUK`, nama jurus aktif `⚡ ...`, serta pratinjau `🎁 Drop: [Jurus] · [Senjata]`.
2. **Jaminan 100% Drop Jurus Khusus & Senjata Khusus untuk Semua 51 Boss (`game-data.js`, `engine-3d.js`):**
   - Menambahkan **12 Senjata Khusus Boss baru** (s.d. `Pedang Maharaja Naga` ATK 680) dan peta `BOSS_WEAPON_DROP` untuk **51/51 boss**.
   - Mengalahkan boss kini **100% pasti** membuka **Jurus Khusus Boss** (langsung siap pasang di `✨ Sihir → 👑 Boss`), menjatuhkan **Senjata Khusus Boss** ke `🎒 Tas`, menampilkan **Banner Kemenangan Boss** lengkap berisi semua hadiah, dan langsung menyimpannya ke Cloud Save.
   - Cache PWA dinaikkan ke **`verdantia3d-pwa-v13`**.

## Pembaruan v12 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
- **Minimap Berputar Mengikuti Arah Kamera (`engine-3d.js`, `sw.js`):**
  - Minimap HUD kini berputar mulus (`25 FPS`) mengikuti rotasi kamera (`camYaw`) sehingga arah atas minimap selalu searah dengan pandangan depan kamera, lengkap dengan **indikator Utara (`N`)** yang ikut berputar, *view cone* kamera, panah arah karakter relatif terhadap kamera, serta penanda tepi pemain jauh yang akurat.
  - Peta Dunia (`M`) juga menampilkan panah arah karakter & kerucut pandangan kamera. Cache PWA: **`verdantia3d-pwa-v12`**.

## Pembaruan v11 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
- **Sinkronisasi Real-Time & Animasi Penuh Pemain Lain (`server.js`, `engine-3d.js`, `sw.js`):**
  - **20 Hz Movement Sync (`50ms`):** baik pengiriman `state` dari client saat bergerak/aksi maupun broadcast `room_state` dari server ditingkatkan ke **20 Hz** dengan *frame-rate independent exponential interpolation* (posisi & rotasi mulus, langsung snap saat spawn/teleport).
  - **Animasi Penuh Pemain Lain:** pemain lain tidak lagi kaku/diam — kaki, tangan, jubah, bob tubuh, **ayunan pedang (`slash`)**, **efek dash (`dash`)**, **efek jurus (`magic`)**, **kepakan sayap/ekor/cincin mount**, serta **pergantian senjata & perisai** kini teranimasi real-time lewat `action` → `peer_action`.
  - **Auto-Reconnect WebSocket:** otomatis menyambung ulang setelah `1.8s` atau saat kembali membuka tab/aplikasi (`visibilitychange`) agar koneksi mobile tidak pernah membeku.
  - Cache PWA dinaikkan ke **`verdantia3d-pwa-v11`**.

## Pembaruan v10 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
- **UI HUD Lebih Bersih (`index.html`, `sw.js`):** menghapus panel `#peer-hud` permanen di layar agar tidak mengganggu pandangan; bar HP pemain lain tetap tampil jelas **di atas kepala tiap pemain di dunia 3D** dan di dalam **Peta (`M`) / Tab `👥 Pemain Online`**. Cache PWA: **`verdantia3d-pwa-v10`**.

## Pembaruan v9 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
- **Rebalance Anti-Ngumpul & Anti-Keroyokan Musuh Liar (`server.js`, `engine-3d.js`):**
  - **Jarak Spawn Tersebar:** batas musuh liar per area diturunkan (`14 → 8` lokal, `96 → 64` per room), spawn lebih tenang (`1–2` tiap `3.2d` di radius `480–1240px`), dengan **jarak minimal `280px` antar musuh** saat spawn.
  - **Anti-Keroyokan (Maks 2 Pengejar/Pemain):** radius aggro musuh liar diperkecil (`500 → 330px`) + leash `580px` dari titik spawn, dan **maksimal 2 musuh liar terdekat** yang mengejar 1 pemain secara bersamaan (sisanya tetap menjaga jarak / kembali ke titik asalnya).
  - **Separasi Antar-Musuh (`115px`):** musuh liar saling menjaga jarak agar tidak menumpuk di satu titik.
  - Cache PWA dinaikkan ke **`verdantia3d-pwa-v9`**.

## Pembaruan v8 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
1. **Zona Aman Desa Rimbun Anti-Musuh (`server.js`, `engine-3d.js`):**
   - Menetapkan radius larangan keras **`VILLAGE_SAFE_R = 18.5 tile` (`1184px`)** dan radius spawn minimal **`21 tile`** mengelilingi pusat Desa `(80.5, 80.5)`.
   - Musuh liar maupun boss tidak pernah spawn dekat desa, mengabaikan pemain di dalam zona aman desa, otomatis tertahan di luar batas desa (termasuk saat knockback), dan kembali ke titik asalnya bila tidak ada target di luar desa.
2. **Posisi Semua Pemain Lain Live di Peta & Minimap (`server.js`, `engine-3d.js`, `index.html`):**
   - Server menyiarkan `map_peers` tiap **1 detik** beserta koordinat, level, dan `hp/maxHp` seluruh pemain room; client juga menyinkronkan `mapPeersById` langsung saat `welcome`, `peer_join`, `peer_leave`, dan `room_state`.
   - **Peta Dunia (`M`)** kini auto-refresh live tiap `250ms` selama modal terbuka, menampilkan marker biru bercahaya + nama + level + **mini HP bar** tiap pemain lain.
   - **Minimap HUD** menampilkan pemain lain di sekitar + titik indikator di tepi minimap ke arah pemain yang jauh.
3. **Tampilan HP Masing-Masing Pemain (`engine-3d.js`, `index.html`):**
   - **3D Overhead HP Bar:** bar HP berwarna (hijau/kuning/merah) + angka `HP/MaxHP` tampil langsung di atas kepala tiap pemain lain di dunia 3D.
   - **Panel Party / Pemain Online HUD (`#peer-hud`):** daftar ringkas live di bawah HUD kiri atas saat ada pemain lain (tampilkan nama, level, bar HP live, angka HP, dan ketuk untuk arahkan kompas `🎯`).
   - **Tab `👥 Pemain Online` di Peta** (bisa diakses cepat dengan klik `👥` di HUD) kini menampilkan bar HP live, angka `❤️ HP / MaxHP`, koordinat, & tombol Kompas `🎯`.
   - Cache PWA dinaikkan ke **`verdantia3d-pwa-v8`**.

## Pembaruan v7 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
- **Tebang Pohon, Tambang Bijih & Panen Sumber Daya 3D (`engine-3d.js`, `server.js`, `index.html`):**
  - Menyerang (`SERANG` / `Spasi`) di dekat pohon (`oak`, `pine`, `palm`, `sakura_tree`, `frangipani`, `banana_tree`, `bamboo_cluster`, `fallen_log`, `tree_stump`, `driftwood`, `charred_tree`), semak (`berry`, `wild_bush`, `frozen_bush`, `pink_bush`, `glow_shroom`, `toxic_bulb`), batu/bijih/kristal (`rock`, `ore`, `lavaRock`, `crystal_spire`, `ice_crystal`, `prism_cluster`, `obsidian_spike`), dan flora gurun (`cactus`, `agave`, `sand_pot`) kini mengguncang model 3D (`InstancedMesh` shake), memunculkan partikel & SFX, lalu menumbangkannya saat HP habis.
  - Memberikan drop sumber daya langsung (`+2 🪵 Kayu`, `+2 ⛏️ Bijih`, `+2 🍒 Berry`, koin & XP), menampilkan indikator **`🪵` Kayu** di HUD, menghilangkan kolisi sementara agar area tebang bisa dilewati, dan **tumbuh kembali otomatis setelah 45 detik**.
  - **Sinkronisasi Multiplayer (`prop_chop` / `prop_chopped` / `welcome.harvestedProps`):** pohon/batu yang ditebang pemain langsung ikut hilang pada pemain lain dan pemain yang baru bergabung di room yang sama.
  - Cache PWA dinaikkan ke **`verdantia3d-pwa-v7`**.

## Pembaruan v6 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
1. **Sinkronisasi Musuh & Boss Multiplayer Co-op (`server.js`, `engine-3d.js`):**
   - `server.js` kini memuat `game-data.js` secara langsung dan menjalankan simulasi musuh liar + boss altar + `Penjaga Kuno` secara **server-authoritative per room** (`room.enemies`, tick `6.25 Hz`, AOI culling per pemain radius `2400px`).
   - Semua pemain di room yang sama melihat **musuh & boss yang 100% sama** (posisi, arah, HP real-time, summon altar boss, serta floating damage rekan tim).
   - Semua pemain yang ikut menyerang (`attackers`) mendapat **reward co-op bersama** (XP, koin, loot, & unlock jurus/mount boss).
   - Perbaikan sinkronisasi `build_place` (`structure: st`) & listener `structure_placed`/`structure_removed`.
2. **35+ Aset Tumbuhan, Benda & Landmark 3D Baru Sesuai Tiap Bioma (`models-3d.js`, `game-data.js`, `engine-3d.js`):**
   - **Desa & Padang:** `market_stall` (kios pasar berkanopi), `hay_bale`, `wild_bush`, `sunflower`.
   - **Hutan & Danau:** `fallen_log` (batang tumbang berjamur), `red_mushroom`, `tree_stump`, `fern_bush`, `cattail` (ilalang danau), `lotus_flower` (teratai), `driftwood`.
   - **Gurun & Vulkanik:** `obelisk_mini`, `agave`, `sand_pot` (guci tanah liat), `dead_bush`, `obsidian_spike`, `magma_vent`, `charred_tree`.
   - **Tundra, Rawa & Astral:** `snowman`, `ice_crystal`, `frozen_bush`, `glow_shroom`, `toxic_bulb`, `willow_stump`, `astral_monolith`, `star_flower`.
   - **Pulau Bali & Sakura:** `penjor` (penjor Bali melengkung), `wooden_boat` (perahu jukung pantai), `bamboo_cluster`, `banana_tree`, `canang_shrine` (pelinggih canang), `tea_bench` (bangku taman sakura + payung), `zen_rock`, `pink_bush`.
   - **Kristal, Bawah Laut, Galaksi & Istana Naga:** `prism_cluster`, `crystal_flower`, `sea_kelp`, `giant_clam` (kerang mutiara bercahaya), `anemone`, `star_crystal`, `cosmic_ring`, `dragon_banner`, `jade_urn`, `ember_fern`.
   - Semua tumbuhan/benda berulang memakai `InstancedMesh` (tetap smooth 60 FPS) dan objek padat otomatis terdaftar ke Spatial Hash Collision Grid.
   - Cache PWA dinaikkan ke **`verdantia3d-pwa-v6`**.

## Pembaruan v5 (`2026-12-25`, `fd431ff1-efda-406b-b5ac-584cbe4b3688`)
1. **Perbaikan Tembus Terrain (Continuous Watertight Heightfield & Camera Anti-Clip):**
   - Mengubah mesh terrain di `engine-3d.js` agar setiap sudut tile memakai ketinggian bersama (`cornerHeight`), menghilangkan celah/retakan antar-tile sekaligus membentuk lereng halus.
   - Menambahkan sampling ketinggian barycentric akurat (`getTerrainHeight` & `getSurfaceY`) untuk seluruh hero, musuh, peer multiplayer, sekutu summon, pohon/props, rumah, sumur desa, kuil, peti, api unggun, altar boss, struktur istana, FX, proyektil, dan ghost mode bangun.
   - Menambahkan **camera anti-terrain clipping** (sampling ketinggian tanah di posisi kamera & titik tengah) agar kamera tidak pernah masuk/tembus ke bawah permukaan terrain.
2. **Sistem Kolisi Solid (`Spatial Hash Grid` O(1) + Sub-stepping):**
   - Menambahkan deteksi & resolusi kolisi halus (*sliding*) untuk **pohon** (`oak`, `pine`, `snow_pine`, `palm`, `frangipani`, `sakura_tree`), **semak/batu/bijih/kaktus/karang/kristal**, **rumah desa**, **Sumur Desa**, **lampu/peti/papan jalan**, **NPC**, **Kuil**, **Altar Boss**, **Api Unggun**, **Peti**, **Landmark** (`pura_meru`, `bale_bengong`, `barong_statue`, dll.), serta **struktur istana** (`wall`, `tower`, `altar`, `crystal`, `lamp`, `statue`; `gate` tembus pemain & menahan musuh; `floor` & `flower` bisa dilewati).
   - Gerbang ikonik (`candi_bentar`, `torii_gate`, `dragon_gate`) menggunakan kolisi pada **2 pilar samping** sehingga bagian tengah gerbang tetap bisa dilewati dengan mulus.
   - Spawn/respawn/teleport Desa digeser ke `(80.5, 82.6)` di luar Sumur Desa + otomatis menjalankan `resolveCollisions` agar tidak pernah terjebak di dalam objek saat load/teleport/dash.
3. **Tombol Download / Install App (PWA):**
   - Menambahkan tombol **`📲 Download App (PWA)`** di **Lobby** (`#btn-install-lobby`) dan **Menu Pengaturan (`⏸️`)** (`#p-install`) lengkap dengan handler `beforeinstallprompt`, `appinstalled`, meta tag iOS Web App, serta modal panduan install otomatis (`pwa_help`) jika browser belum memunculkan prompt native.
   - Cache PWA dinaikkan ke **`verdantia3d-pwa-v5`**.

## Pembaruan v3–v4 (`2026-12-25`, `88db4b1d`)
- **`v3` (`721f7ab`):** Memperbaiki bug TDZ saat boot yang sempat menghalangi tombol mulai game.
- **`v4` (`e7dba87`):** Memperkaya vegetasi 3D, *ground micro-foliage* (rumput, pakis, padi, kelopak, kerang, teratai), properti desa (sumur, lampu, peti kayu, papan arah), detail landmark, dan partikel bioma ambien.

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
