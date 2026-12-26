// Verdantia 3D — Shared Reference Data (extracted faithfully from Verdantia 2D)
export const MAP_W = 536;
export const MAP_H = 536;
export const TILE = 64;        // Logical 2D coord scale (1:1 with server)
export const WORLD_W = MAP_W * TILE;
export const WORLD_H = MAP_H * TILE;
export const UNIT_SCALE = 1 / 24; // 1 logical px = 1/24 3D meter (~2.67m per tile)
export const TILE_3D = TILE * UNIT_SCALE;
export const WORLD_SCALE = 1.25; // v30 outer-world base scale (other biomes stay untouched!)
export const VILLAGE_PAD = 68;   // Extra radius added ONLY to Village Rimbun (34 -> 102 = 3x diameter!)
export const VILLAGE_CX = 168;   // 100 + VILLAGE_PAD
export const VILLAGE_CY = 168;   // 100 + VILLAGE_PAD
export const VILLAGE_R = 102;    // 3x v30 village radius (diameter 204 tiles!)
export const VILLAGE_CORE_SAFE_R = 35; // Core town stays 100% safe; outer village (r=35..102) has spaced houses & wild monsters!

// Exact radial bijection between v31 (536x536, ONLY Village expanded 3x) and v30 (400x400) outer world!
export function mapV30ToV31(ox, oy) {
  const dx = ox - 100, dy = oy - 100;
  const r = Math.hypot(dx, dy);
  if (r < 0.001) return [VILLAGE_CX, VILLAGE_CY];
  const nr = r + VILLAGE_PAD;
  return [VILLAGE_CX + (dx / r) * nr, VILLAGE_CY + (dy / r) * nr];
}
export function mapV31ToV30(nx, ny) {
  const dx = nx - VILLAGE_CX, dy = ny - VILLAGE_CY;
  const r = Math.hypot(dx, dy);
  if (r <= VILLAGE_PAD) return [100, 100];
  const or = r - VILLAGE_PAD;
  return [100 + (dx / r) * or, 100 + (dy / r) * or];
}

const T_WATER = 0, T_GRASS = 1, T_FOREST = 2, T_SAND = 3, T_STONE = 4,
        T_BASALT = 5, T_LAVA = 6, T_ROAD = 7, T_BRIDGE = 8, T_PLAZA = 9, T_SHALLOW = 10,
        T_SNOW = 11, T_SWAMP = 12, T_ASTRAL = 13,
        T_WHITE_SAND = 14, T_TROPICAL = 15, T_RICE = 16, T_TROPICAL_WATER = 17,
        T_SAKURA = 18, T_PETAL_PATH = 19, T_CRYSTAL = 20,
        T_UNDERSEA = 21, T_GALAXY = 22, T_DRAGON_FLOOR = 23;

  const BIOME_NAMES = {
    village: 'Desa Rimbun', forest: 'Hutan Bisikan', desert: 'Gurun Surya',
    lake: 'Danau Kristal', volcano: 'Puncak Vulkanik', meadow: 'Padang Hijau',
    tundra: '❄️ Reruntuhan Beku (Lv.28–42)', swamp: '☠️ Rawa Beracun (Lv.42–58)', astral: '🌌 Lembah Astral (Lv.58–75)',
    bali: '🏝️ Pulau Bali Tropis (Lv.60–95)', sakura: '🌸 Negeri Sakura (Lv.85–125)', crystal: '💎 Ngarai Kristal (Lv.120–160)',
    undersea: '🌊 Kerajaan Bawah Laut (Lv.1050–1200)', galaxy: '🌌 Alam Galaksi (Lv.1250–1400)', dragon_palace: '🐉 Istana Naga (Lv.1450–1600)',
  };
  const REALM_TRANSITIONS = {
    undersea:      { icon: '🌊', title: 'KERAJAAN BAWAH LAUT', sub: 'Boss s.d. Lv.1200 · Drop 🐟 Ikan Terbang!' },
    galaxy:        { icon: '🌌', title: 'ALAM GALAKSI',        sub: 'Boss s.d. Lv.1400 · Drop 🚀 Kapal Galaksi!' },
    dragon_palace: { icon: '🐉', title: 'ISTANA NAGA',         sub: 'Boss s.d. Lv.1600 · Drop 🐉 Naga Terbang!' },
  };
  const MOUNTS = {
    flying_fish: { id: 'flying_fish', name: 'Ikan Terbang',   icon: '🐟', speedMult: 1.45, flyWater: true, flyLava: false, color: '#22d3ee', req: 'Kalahkan Penguasa Bawah Laut Lv.1200' },
    galaxy_ship: { id: 'galaxy_ship', name: 'Kapal Galaksi',  icon: '🚀', speedMult: 1.75, flyWater: true, flyLava: true,  color: '#c084fc', req: 'Kalahkan Kaisar Galaksi Lv.1400' },
    sky_dragon:  { id: 'sky_dragon',  name: 'Naga Terbang',   icon: '🐉', speedMult: 2.05, flyWater: true, flyLava: true,  color: '#f97316', req: 'Kalahkan Maharaja Naga Lv.1600' },
  };
  const MOUNT_ORDER = ['flying_fish', 'galaxy_ship', 'sky_dragon'];
  const PETS = {
    slime_pet:    { id: 'slime_pet',    name: 'Slime Kristal',  style: 'slime',   color: '#34d399', accent: '#a7f3d0', price: 180,  rarity: 'common',    flies: false, bonus: { coinMult: 0.12, regen: 2 },             bonusText: '+12% Koin · +2 HP/d',        unlockText: 'Beli 180 Koin di Menu Pet' },
    light_fairy:  { id: 'light_fairy',  name: 'Peri Cahaya',    style: 'fairy',   color: '#fef08a', accent: '#38bdf8', price: 420,  rarity: 'uncommon',  flies: true,  bonus: { regen: 4, magicBonus: 0.08 },           bonusText: '+4 HP/d · +8% Sihir',        unlockText: 'Beli 420 Koin atau koleksi 15 Kostum' },
    kitsune_pet:  { id: 'kitsune_pet',  name: 'Kitsune Mini',   style: 'kitsune', color: '#fb923c', accent: '#fef3c7', price: 550,  rarity: 'rare',      flies: false, bonus: { spdPct: 0.08, crit: 0.04 },             bonusText: '+8% Speed · +4% Crit',       unlockText: 'Beli 550 Koin atau drop Boss Sakura' },
    sea_turtle:   { id: 'sea_turtle',   name: 'Penyu Samudra',  style: 'turtle',  color: '#06b6d4', accent: '#67e8f9', price: 650,  rarity: 'rare',      flies: false, bonus: { defPct: 0.10, regen: 3 },               bonusText: '+10% DEF · +3 HP/d',         unlockText: 'Beli 650 Koin atau drop Boss Laut/Danau' },
    astro_cat:    { id: 'astro_cat',    name: 'Kucing Bintang', style: 'cat',     color: '#a78bfa', accent: '#fde047', price: 780,  rarity: 'epic',      flies: true,  bonus: { coinMult: 0.18, luck: 0.06 },           bonusText: '+18% Koin · +6% Luck',       unlockText: 'Beli 780 Koin atau koleksi 35 Kostum' },
    baby_barong:  { id: 'baby_barong',  name: 'Bayi Barong',    style: 'barong',  color: '#dc2626', accent: '#fbbf24', price: 1200, rarity: 'epic',      flies: false, bonus: { atkPct: 0.08, coinMult: 0.15 },         bonusText: '+8% ATK · +15% Koin',        unlockText: 'Beli 1.200 Koin atau drop Boss Bali' },
    mini_dragon:  { id: 'mini_dragon',  name: 'Naga Kecil',     style: 'dragon',  color: '#f97316', accent: '#fde047', price: 1800, rarity: 'legendary', flies: true,  bonus: { atkPct: 0.10, magicBonus: 0.10 },       bonusText: '+10% ATK · +10% Sihir',      unlockText: 'Beli 1.800 Koin atau drop Boss Naga/Vulkanik' },
    mini_phoenix: { id: 'mini_phoenix', name: 'Phoenix Mini',   style: 'phoenix', color: '#f43f5e', accent: '#fde047', price: 2400, rarity: 'mythic',    flies: true,  bonus: { regen: 6, spdPct: 0.10, atkPct: 0.08 }, bonusText: '+6 HP/d · +10% Speed · +8% ATK', unlockText: 'Beli 2.400 Koin atau kalahkan 5 Boss' },
  };
  const PET_ORDER = ['slime_pet', 'light_fairy', 'kitsune_pet', 'sea_turtle', 'astro_cat', 'baby_barong', 'mini_dragon', 'mini_phoenix'];
  const CLOAK_COLORS = ['#059669', '#2563eb', '#dc2626', '#7c3aed', '#d97706', '#0891b2'];
  const TEAMS = {
    SOLO:  { label: 'Bebas', color: '#fbbf24', tag: '⚔️ BEBAS' },
    RED:   { label: 'Merah', color: '#f87171', tag: '🔴 MERAH' },
    BLUE:  { label: 'Biru',  color: '#60a5fa', tag: '🔵 BIRU' },
    GREEN: { label: 'Hijau', color: '#4ade80', tag: '🟢 HIJAU' },
  };
  const SPELLS = {
    arcane:      { id: 'arcane',      cat: 'proj', name: 'Gelombang Arcane',  icon: '✨', aim: 'cone',   range: 330, coneSpread: 0.46, cd: 3.6, mult: 0.84, color: '#a78bfa', desc: '3 proyektil energi ungu.' },
    fireball:    { id: 'fireball',    cat: 'proj', name: 'Bola Api',          icon: '🔥', aim: 'line',   range: 380, aoeR: 100,          cd: 4.1, mult: 1.25, color: '#f97316', desc: 'Bola api meledak AoE.' },
    ice:         { id: 'ice',         cat: 'proj', name: 'Tombak Es',         icon: '❄️', aim: 'cone',   range: 340, coneSpread: 0.84, cd: 3.6, mult: 0.67, color: '#38bdf8', desc: '5 serpihan es & slow 3d.' },
    beam:        { id: 'beam',        cat: 'proj', name: 'Sinar Surya',       icon: '☀️', aim: 'line',   range: 410, aoeR: 34,           cd: 5.8, mult: 1.42, color: '#fde047', desc: 'Laser tembus semua target.' },
    chain_bolt:  { id: 'chain_bolt',  cat: 'proj', name: 'Rantai Petir',      icon: '🔗', aim: 'line',   range: 370, aoeR: 170,          cd: 5.6, mult: 1.01, color: '#60a5fa', desc: 'Memantul hingga 4 target.' },
    wind_wave:   { id: 'wind_wave',   cat: 'area', name: 'Tebasan Angin',     icon: '🌀', aim: 'cone',   range: 240, coneSpread: 1.18, cd: 3.3, mult: 0.96, color: '#5eead4', desc: 'Gelombang dorong mundur.' },
    meteor:      { id: 'meteor',      cat: 'area', name: 'Hujan Meteor',      icon: '☄️', aim: 'ground', range: 360, aoeR: 112,          cd: 7.4, mult: 1.54, color: '#fb923c', desc: 'Bidik titik jatuh meteor.' },
    lightning:   { id: 'lightning',   cat: 'area', name: 'Petir Langit',      icon: '⚡', aim: 'ground', range: 330, aoeR: 120,          cd: 5.4, mult: 1.22,  color: '#fef08a', desc: 'Sambar titik yang dibidik.' },
    vortex:      { id: 'vortex',      cat: 'area', name: 'Pusaran Gravitasi', icon: '🕳️', aim: 'ground', range: 340, aoeR: 132,          cd: 7.9, mult: 0.34, color: '#c084fc', desc: 'Tarik musuh & DoT 2.4d.' },
    poison_pool: { id: 'poison_pool', cat: 'area', name: 'Rawa Racun',        icon: '☠️', aim: 'ground', range: 340, aoeR: 116,          cd: 7.0, mult: 0.26, color: '#84cc16', desc: 'Racun slow & DoT 3.5d.' },
    shadow_step: { id: 'shadow_step', cat: 'move', name: 'Langkah Bayangan',  icon: '🗡️', aim: 'dash',   range: 260, aoeR: 88,           cd: 5.1, mult: 1.25, color: '#f43f5e', desc: 'Blink & tebas AoE tujuan.' },
    nova:        { id: 'nova',        cat: 'area', name: 'Ledakan Nova',      icon: '💥', aim: 'self',   range: 0,   aoeR: 190,          cd: 6.1, mult: 0.84, color: '#fb7185', desc: '12 proyektil melingkar 360°.' },
    blade_orbit: { id: 'blade_orbit', cat: 'buff', name: 'Pedang Orbit',      icon: '⚔️', aim: 'self',   range: 0,   aoeR: 84,           cd: 10.9, mult: 0.55, color: '#34d399', desc: '3 bilah berputar 6d.' },
    holy_shield: { id: 'holy_shield', cat: 'buff', name: 'Perisai Cahaya',    icon: '🔰', aim: 'self',   range: 0,   aoeR: 54,           cd: 11.5, mult: 0,    color: '#fbbf24', desc: 'Serap dmg 22% HP (3.5d).' },
    heal_aura:   { id: 'heal_aura',   cat: 'buff', name: 'Aura Pemulih',      icon: '💚', aim: 'self',   range: 0,   aoeR: 115,          cd: 12.8, mult: 0,   color: '#4ade80', desc: 'Pulih 10% HP, hapus slow & racun.' },
    // === 19 UNIQUE UNLOCKABLE BOSS SKILLS (only unlocked by defeating each boss!) ===
    rune_pillar:      { id: 'rune_pillar',      cat: 'boss', bossReq: 'boss',           bossName: 'Penjaga Kuno',       name: 'Pilar Kuno',        icon: '🏛️', aim: 'ground', range: 360, aoeR: 135, cd: 8.3, mult: 1.80, color: '#ef4444', desc: 'Pilar rune merah raksasa.' },
    slime_tsunami:    { id: 'slime_tsunami',    cat: 'boss', bossReq: 'boss_slime_king',bossName: 'Raja Slime',         name: 'Tsunami Slime',     icon: '🟢', aim: 'self',   range: 0,   aoeR: 175, cd: 7.0, mult: 1.28, color: '#4ade80', desc: 'Ombak lendir 14-arah + slow.' },
    flame_stampede:   { id: 'flame_stampede',   cat: 'boss', bossReq: 'boss_boar_alpha',bossName: 'Babi Raksasa',       name: 'Serudukan Api',     icon: '🐗', aim: 'dash',   range: 310, aoeR: 105, cd: 7.4, mult: 1.68, color: '#fb923c', desc: 'Terjang api tinggalkan bara.' },
    crystal_barrage:  { id: 'crystal_barrage',  cat: 'boss', bossReq: 'boss_crab_titan',bossName: 'Kepiting Raksasa',   name: 'Badai Kristal',     icon: '🦀', aim: 'cone',   range: 370, coneSpread: 1.0, cd: 6.7, mult: 1.07, color: '#38bdf8', desc: '7 proyektil kristal tajam.' },
    crescent_moon:    { id: 'crescent_moon',    cat: 'boss', bossReq: 'boss_wolf_moon', bossName: 'Serigala Bulan',     name: 'Sabit Bulan',       icon: '🌙', aim: 'cone',   range: 380, coneSpread: 0.9, cd: 7.2, mult: 1.48, color: '#bae6fd', desc: '3 tebasan sabit es menembus.' },
    emerald_roots:    { id: 'emerald_roots',    cat: 'boss', bossReq: 'boss_forest',    bossName: 'Raja Rimba',         name: 'Akar Zamrud',       icon: '🌿', aim: 'ground', range: 350, aoeR: 150, cd: 8.2, mult: 1.39, color: '#34d399', desc: 'Ikat akar + slow & pulih HP.' },
    bat_eclipse:      { id: 'bat_eclipse',      cat: 'boss', bossReq: 'boss_shadow',    bossName: 'Ratu Bayangan',      name: 'Kawanan Malam',     icon: '🦇', aim: 'self',   range: 0,   aoeR: 195, cd: 7.9, mult: 1.31, color: '#e879f9', desc: '16 kelelawar gelap & lifesteal.' },
    sand_vortex:      { id: 'sand_vortex',      cat: 'boss', bossReq: 'boss_desert',    bossName: 'Faraon Badai Pasir', name: 'Badai Pasir',       icon: '🏜️', aim: 'ground', range: 380, aoeR: 165, cd: 8.7, mult: 0.49, color: '#facc15', desc: 'Tornado pasir tarik & DoT.' },
    titan_tempest:    { id: 'titan_tempest',    cat: 'boss', bossReq: 'boss_thunder',   bossName: 'Titan Petir',        name: 'Guntur Titan',      icon: '🌩️', aim: 'ground', range: 380, aoeR: 155, cd: 7.7, mult: 1.86, color: '#60a5fa', desc: '5 sambaran petir beruntun.' },
    glacier_spike:    { id: 'glacier_spike',    cat: 'boss', bossReq: 'boss_ice',       bossName: 'Leviathan Es',       name: 'Tombak Gletser',    icon: '🧊', aim: 'line',   range: 440, aoeR: 44,  cd: 7.4, mult: 1.94, color: '#7dd3fc', desc: 'Laser es beku + slow panjang.' },
    hydra_acid:       { id: 'hydra_acid',       cat: 'boss', bossReq: 'boss_venom',     bossName: 'Hydra Rawa',         name: 'Hujan Asam',        icon: '🐍', aim: 'ground', range: 380, aoeR: 155, cd: 7.9, mult: 0.45, color: '#a3e635', desc: '3 rawa racun beruntun.' },
    obsidian_prison:  { id: 'obsidian_prison',  cat: 'boss', bossReq: 'boss_obsidian',  bossName: 'Golem Obsidian',     name: 'Penjara Obsidian',  icon: '💠', aim: 'self',   range: 0,   aoeR: 210, cd: 9.0, mult: 1.71, color: '#c084fc', desc: '18 pecahan obsidian 360°.' },
    inferno_crown:    { id: 'inferno_crown',    cat: 'boss', bossReq: 'boss_magma',     bossName: 'Kaisar Magma',       name: 'Mahkota Inferno',   icon: '🌋', aim: 'ground', range: 390, aoeR: 135, cd: 8.3, mult: 1.91, color: '#f97316', desc: '4 hujan meteor gunung api.' },
    celestial_ray:    { id: 'celestial_ray',    cat: 'boss', bossReq: 'boss_celestial', bossName: 'Naga Langit',        name: 'Sinar Surga',       icon: '🌟', aim: 'line',   range: 490, aoeR: 52,  cd: 8.2, mult: 2.23, color: '#fde047', desc: 'Sinar emas surgawi tembus.' },
    void_singularity: { id: 'void_singularity', cat: 'boss', bossReq: 'boss_void_god',  bossName: 'Dewa Kegelapan',     name: 'Gerhana Void',      icon: '🌑', aim: 'ground', range: 400, aoeR: 185, cd: 9.5, mult: 0.61, color: '#f43f5e', desc: 'Lubang hitam + nova 24-arah.' },
    chrono_freeze:    { id: 'chrono_freeze',    cat: 'boss', bossReq: 'boss_chrono',    bossName: 'Penguasa Waktu',     name: 'Henti Waktu',       icon: '⏳', aim: 'self',   range: 0,   aoeR: 240, cd: 10.2, mult: 2.09, color: '#38bdf8', desc: 'Bekukan waktu & ledakan jam.' },
    abyss_maw:        { id: 'abyss_maw',        cat: 'boss', bossReq: 'boss_abyss',     bossName: 'Leviathan Jurang',   name: 'Rahang Jurang',     icon: '🦑', aim: 'ground', range: 420, aoeR: 195, cd: 9.2, mult: 0.67, color: '#a855f7', desc: 'Pusaran jurang + cambuk void.' },
    seraph_judgment:  { id: 'seraph_judgment',  cat: 'boss', bossReq: 'boss_seraph',    bossName: 'Seraphim Surya',     name: 'Penghakiman Surya', icon: '🪽', aim: 'self',   range: 0,   aoeR: 260, cd: 10.5, mult: 2.15, color: '#fbbf24', desc: '6 pilar surya + pulih 16% HP.' },
    eternal_nova:     { id: 'eternal_nova',     cat: 'boss', bossReq: 'boss_eternal',      bossName: 'Raja Keabadian',  name: 'Supernova Abadi',   icon: '🌌', aim: 'self',   range: 0,   aoeR: 280, cd: 11.3, mult: 2.44, color: '#e879f9', desc: 'Ledakan 28 bintang + 4 meteor.' },
    astral_cataclysm: { id: 'astral_cataclysm', cat: 'boss', bossReq: 'boss_titan_astral', bossName: 'Titan Astral',    name: 'Kataklism Astral',  icon: '🌠', aim: 'ground', range: 430, aoeR: 210, cd: 10.9, mult: 2.61, color: '#38bdf8', desc: '5 meteor bintang + gelombang es.' },
    omega_finale:     { id: 'omega_finale',     cat: 'boss', bossReq: 'boss_omega',        bossName: 'Kaisar Omega',    name: 'Akhir Omega',       icon: '💥', aim: 'self',   range: 0,   aoeR: 300, cd: 11.8, mult: 2.90, color: '#fde047', desc: '32 sinar galaksi + 6 pilar surya.' },
    // === 18 NEW APEX & SUPREME BOSS SKILLS (Lv.450–1000!) ===
    barong_roar:      { id: 'barong_roar',      cat: 'boss', bossReq: 'boss_barong',         bossName: 'Barong Raksasa',        name: 'Auman Barong',      icon: '👹', aim: 'self',   range: 0,   aoeR: 260, cd: 9.5, mult: 2.78, color: '#fbbf24', desc: 'Gelombang emas Bali + pulih 15% HP.' },
    rangda_curse:     { id: 'rangda_curse',     cat: 'boss', bossReq: 'boss_rangda',         bossName: 'Rangda Kuno',           name: 'Kutukan Rangda',    icon: '🔥', aim: 'ground', range: 430, aoeR: 200, cd: 9.7, mult: 2.84, color: '#f43f5e', desc: 'Pusaran api hitam + DoT & slow.' },
    sakura_storm:     { id: 'sakura_storm',     cat: 'boss', bossReq: 'boss_shogun_sakura',  bossName: 'Shogun Sakura',         name: 'Badai Sakura',      icon: '🌸', aim: 'self',   range: 0,   aoeR: 270, cd: 9.0, mult: 2.96, color: '#f9a8d4', desc: '28 kelopak pedang merah muda 360°.' },
    foxfire_mirage:   { id: 'foxfire_mirage',   cat: 'boss', bossReq: 'boss_kitsune',        bossName: 'Kitsune 9 Ekor',        name: 'Api Rubah',         icon: '🦊', aim: 'ground', range: 440, aoeR: 215, cd: 9.6, mult: 3.07, color: '#fb7185', desc: '5 meteor api roh berkumpul.' },
    prism_fracture:   { id: 'prism_fracture',   cat: 'boss', bossReq: 'boss_crystal_archon', bossName: 'Archon Kristal',        name: 'Pecahan Prisma',    icon: '💎', aim: 'line',   range: 520, aoeR: 56,  cd: 8.7, mult: 3.25, color: '#38bdf8', desc: 'Laser prisma raksasa menembus.' },
    nusantara_tide:   { id: 'nusantara_tide',   cat: 'boss', bossReq: 'boss_lv700',          bossName: 'Dewa Ombak Nusantara',  name: 'Ombak Nusantara',   icon: '🌊', aim: 'self',   range: 0,   aoeR: 285, cd: 10.0, mult: 3.42, color: '#22d3ee', desc: 'Gelombang samudra tropis 30-arah.' },
    coral_quake:      { id: 'coral_quake',      cat: 'boss', bossReq: 'boss_lv725',          bossName: 'Titan Karang Emas',     name: 'Gempa Karang',      icon: '🪸', aim: 'ground', range: 450, aoeR: 225, cd: 10.2, mult: 3.54, color: '#f59e0b', desc: '6 pilar karang emas mengguncang.' },
    pura_judgment:    { id: 'pura_judgment',    cat: 'boss', bossReq: 'boss_lv750',          bossName: 'Penjaga Pura Agung',    name: 'Murka Pura Agung',  icon: '🛕', aim: 'self',   range: 0,   aoeR: 300, cd: 10.5, mult: 3.71, color: '#fde047', desc: '6 pilar suci Bali + ledakan cahaya.' },
    sakura_thunder:   { id: 'sakura_thunder',   cat: 'boss', bossReq: 'boss_lv775',          bossName: 'Kami Petir Sakura',     name: 'Petir Sakura',      icon: '⚡', aim: 'ground', range: 460, aoeR: 230, cd: 9.7, mult: 3.83, color: '#f472b6', desc: '6 sambaran petir sakura beruntun.' },
    petal_eternity:   { id: 'petal_eternity',   cat: 'boss', bossReq: 'boss_lv800',          bossName: 'Empress Kelopak Abadi', name: 'Kelopak Abadi',     icon: '🌺', aim: 'self',   range: 0,   aoeR: 310, cd: 10.2, mult: 4.00, color: '#fda4af', desc: '32 kelopak abadi + pulih 20% HP.' },
    prism_leviathan:  { id: 'prism_leviathan',  cat: 'boss', bossReq: 'boss_lv825',          bossName: 'Leviathan Prisma',      name: 'Napas Prisma',      icon: '🔷', aim: 'line',   range: 540, aoeR: 60,  cd: 9.6, mult: 4.18, color: '#60a5fa', desc: 'Sinar kristal samudra ultra lebar.' },
    diamond_cataclysm:{ id: 'diamond_cataclysm',cat: 'boss', bossReq: 'boss_lv850',          bossName: 'Colossus Berlian',      name: 'Kiamat Berlian',    icon: '💠', aim: 'ground', range: 470, aoeR: 245, cd: 10.5, mult: 4.20, color: '#bae6fd', desc: '6 meteor berlian kristal tajam.' },
    star_valkyrie:    { id: 'star_valkyrie',    cat: 'boss', bossReq: 'boss_lv875',          bossName: 'Valkyrie Bintang',      name: 'Tebasan Valkyrie',  icon: '🌟', aim: 'dash',   range: 380, aoeR: 170, cd: 8.7, mult: 4.20, color: '#fde047', desc: 'Blink bintang + pilar surya.' },
    galaxy_collapse:  { id: 'galaxy_collapse',  cat: 'boss', bossReq: 'boss_lv900',          bossName: 'Penguasa Galaksi',      name: 'Runtuhan Galaksi',  icon: '🌌', aim: 'ground', range: 480, aoeR: 255, cd: 10.9, mult: 4.20, color: '#c084fc', desc: 'Pusaran galaksi raksasa + nova.' },
    nebula_flare:     { id: 'nebula_flare',     cat: 'boss', bossReq: 'boss_lv925',          bossName: 'Titan Nebula',          name: 'Ledakan Nebula',    icon: '☄️', aim: 'self',   range: 0,   aoeR: 325, cd: 10.8, mult: 4.20, color: '#e879f9', desc: '36 bintang nebula + 5 meteor.' },
    singularity_lord: { id: 'singularity_lord', cat: 'boss', bossReq: 'boss_lv950',          bossName: 'Raja Singularitas',     name: 'Singularitas',      icon: '🕳️', aim: 'ground', range: 490, aoeR: 265, cd: 11.0, mult: 4.20, color: '#f43f5e', desc: 'Lubang hitam raksasa + 30 void.' },
    void_deity:       { id: 'void_deity',       cat: 'boss', bossReq: 'boss_lv975',          bossName: 'Maha Dewa Kehampaan',   name: 'Kehampaan Mutlak',  icon: '🌑', aim: 'self',   range: 0,   aoeR: 340, cd: 11.3, mult: 4.20, color: '#fb7185', desc: '36 sinar void + 6 pilar kehampaan.' },
    multiverse_end:   { id: 'multiverse_end',   cat: 'boss', bossReq: 'boss_lv1000',         bossName: 'Penguasa Multiverse',   name: 'Akhir Multiverse',  icon: '👑', aim: 'self',   range: 0,   aoeR: 380, cd: 12.2, mult: 4.20,color: '#fef08a', desc: '40 sinar multiverse + 8 meteor!' },
  };
  const SPELL_ORDER = [
    'arcane', 'fireball', 'ice', 'beam', 'chain_bolt', 'wind_wave', 'meteor', 'lightning', 'vortex', 'poison_pool', 'shadow_step', 'nova', 'blade_orbit', 'holy_shield', 'heal_aura',
    'rune_pillar', 'slime_tsunami', 'flame_stampede', 'crystal_barrage', 'crescent_moon', 'emerald_roots', 'bat_eclipse', 'sand_vortex', 'titan_tempest', 'glacier_spike', 'hydra_acid', 'obsidian_prison', 'inferno_crown', 'celestial_ray', 'void_singularity', 'chrono_freeze', 'abyss_maw', 'seraph_judgment', 'eternal_nova', 'astral_cataclysm', 'omega_finale',
    'barong_roar', 'rangda_curse', 'sakura_storm', 'foxfire_mirage', 'prism_fracture',
    'nusantara_tide', 'coral_quake', 'pura_judgment', 'sakura_thunder', 'petal_eternity',
    'prism_leviathan', 'diamond_cataclysm', 'star_valkyrie', 'galaxy_collapse', 'nebula_flare',
    'singularity_lord', 'void_deity', 'multiverse_end',
  ];
  const SPELL_CATS = [
    { id: 'all', label: 'Semua' }, { id: 'proj', label: 'Bidik' }, { id: 'area', label: 'Area' },
    { id: 'move', label: 'Gerak' }, { id: 'buff', label: 'Buff' }, { id: 'boss', label: '👑 Boss' },
  ];
  const BOSS_SKILL_BY_TYPE = {};
  Object.values(SPELLS).forEach(sp => { if (sp.bossReq) BOSS_SKILL_BY_TYPE[sp.bossReq] = sp.id; });
  const RARITY_INFO = {
    common:    { label: 'Biasa',      color: '#e2e8f0' },
    rare:      { label: 'Langka',     color: '#38bdf8' },
    epic:      { label: 'Epik',       color: '#c084fc' },
    legendary: { label: 'Legendaris', color: '#fbbf24' },
  };

  // Modular Weapon Crafting Parts
  const PARTS = {
    // Blades (7)
    blade_iron:    { id: 'blade_iron',    kind: 'blade', name: 'Bilah Besi',     icon: '🗡️', shape: 'sword',    atk: 12, range: 2,  atkCd: 0.24, crit: 0.05, color: '#cbd5e1', rarity: 'common' },
    blade_vine:    { id: 'blade_vine',    kind: 'blade', name: 'Bilah Sulur',    icon: '🌿', shape: 'dagger',   atk: 16, range: -2, atkCd: 0.17, crit: 0.14, color: '#4ade80', rarity: 'common' },
    blade_axe:     { id: 'blade_axe',     kind: 'blade', name: 'Kepala Kapak',   icon: '🪓', shape: 'axe',      atk: 26, range: 8,  atkCd: 0.29, crit: 0.09, color: '#d97706', rarity: 'rare' },
    blade_sun:     { id: 'blade_sun',     kind: 'blade', name: 'Bilah Surya',    icon: '☀️', shape: 'scimitar', atk: 32, range: 12, atkCd: 0.22, crit: 0.14, color: '#fde047', rarity: 'rare' },
    blade_crystal: { id: 'blade_crystal', kind: 'blade', name: 'Ujung Kristal',  icon: '💎', shape: 'spear',    atk: 40, range: 24, atkCd: 0.24, crit: 0.13, color: '#38bdf8', rarity: 'epic' },
    blade_magma:   { id: 'blade_magma',   kind: 'blade', name: 'Bilah Magma',    icon: '🔥', shape: 'blade',    atk: 52, range: 14, atkCd: 0.23, crit: 0.16, color: '#f97316', rarity: 'epic' },
    blade_moon:    { id: 'blade_moon',    kind: 'blade', name: 'Bilah Rembulan', icon: '🌙', shape: 'scimitar', atk: 48, range: 16, atkCd: 0.19, crit: 0.22, color: '#c084fc', rarity: 'legendary' },
    // Hilts (5)
    hilt_wood:     { id: 'hilt_wood',     kind: 'hilt',  name: 'Gagang Kayu',     icon: '🪵', atk: 2,  range: 0,  cdMult: 1.0,  crit: 0.0,  color: '#92400e', rarity: 'common' },
    hilt_leather:  { id: 'hilt_leather',  kind: 'hilt',  name: 'Gagang Kulit',    icon: '🧵', atk: 4,  range: 2,  cdMult: 0.92, crit: 0.04, color: '#78716c', rarity: 'common' },
    hilt_bone:     { id: 'hilt_bone',     kind: 'hilt',  name: 'Gagang Tulang',   icon: '🦴', atk: 9,  range: 4,  cdMult: 0.95, crit: 0.07, color: '#f1f5f9', rarity: 'rare' },
    hilt_crystal:  { id: 'hilt_crystal',  kind: 'hilt',  name: 'Gagang Kristal',  icon: '💠', atk: 12, range: 8,  cdMult: 0.88, crit: 0.08, color: '#0ea5e9', rarity: 'epic' },
    hilt_obsidian: { id: 'hilt_obsidian', kind: 'hilt',  name: 'Gagang Obsidian', icon: '⬛', atk: 20, range: 10, cdMult: 0.9,  crit: 0.1,  color: '#581c87', rarity: 'legendary' },
    // Gems (6)
    gem_none:      { id: 'gem_none',      kind: 'gem',   name: 'Tanpa Permata',   icon: '⚪', atk: 0,  crit: 0,    lifesteal: 0,    magicBonus: 0,    color: null,      rarity: 'common', free: true },
    gem_wind:      { id: 'gem_wind',      kind: 'gem',   name: 'Permata Angin',   icon: '🍃', atk: 3,  crit: 0.05, lifesteal: 0,    magicBonus: 0.05, color: '#6ee7b7', rarity: 'common' },
    gem_fire:      { id: 'gem_fire',      kind: 'gem',   name: 'Permata Api',     icon: '🔴', atk: 12, crit: 0.06, lifesteal: 0,    magicBonus: 0.15, color: '#ef4444', rarity: 'rare' },
    gem_ice:       { id: 'gem_ice',       kind: 'gem',   name: 'Permata Es',      icon: '🔵', atk: 9,  crit: 0.08, lifesteal: 0,    magicBonus: 0.25, color: '#38bdf8', rarity: 'rare' },
    gem_life:      { id: 'gem_life',      kind: 'gem',   name: 'Permata Hidup',   icon: '💚', atk: 6,  crit: 0.04, lifesteal: 0.08, magicBonus: 0.1,  color: '#22c55e', rarity: 'epic' },
    gem_star:      { id: 'gem_star',      kind: 'gem',   name: 'Inti Bintang',    icon: '⭐', atk: 22, crit: 0.14, lifesteal: 0.06, magicBonus: 0.3,  color: '#fbbf24', rarity: 'legendary' },
  };

  // Base Equipment Catalog
  const ITEMS = {
    wood_sword:          { id: 'wood_sword',          name: 'Pedang Kayu',          slot: 'weapon', icon: '🗡️', rarity: 'common',    atk: 6,  range: 0,  atkCd: 0.24, crit: 0.05, color: '#e2e8f0', shape: 'sword',    sell: 10,  desc: 'Pedang latihan.' },
    forest_dagger:       { id: 'forest_dagger',       name: 'Belati Rimba',         slot: 'weapon', icon: '🔪', rarity: 'common',    atk: 12, range: -4, atkCd: 0.17, crit: 0.15, color: '#86efac', shape: 'dagger',   sell: 24,  desc: 'Cepat & kritikal tinggi.' },
    timber_axe:          { id: 'timber_axe',          name: 'Kapak Hutan',          slot: 'weapon', icon: '🪓', rarity: 'rare',      atk: 22, range: 6,  atkCd: 0.29, crit: 0.08, color: '#d97706', shape: 'axe',      sell: 42,  desc: 'Tebasan berat bertenaga.' },
    desert_scimitar:     { id: 'desert_scimitar',     name: 'Scimitar Surya',       slot: 'weapon', icon: '⚔️', rarity: 'rare',      atk: 28, range: 8,  atkCd: 0.23, crit: 0.14, color: '#fde047', shape: 'scimitar', sell: 60,  desc: 'Pedang lengkung gurun.' },
    crystal_spear:       { id: 'crystal_spear',       name: 'Tombak Kristal',       slot: 'weapon', icon: '🔱', rarity: 'epic',      atk: 38, range: 22, atkCd: 0.25, crit: 0.12, color: '#38bdf8', shape: 'spear',    sell: 95,  desc: 'Jangkauan sangat jauh.' },
    magma_blade:         { id: 'magma_blade',         name: 'Pedang Magma',         slot: 'weapon', icon: '🔥', rarity: 'epic',      atk: 46, range: 12, atkCd: 0.24, crit: 0.16, color: '#f97316', shape: 'blade',    sell: 125, desc: 'Bilah inti vulkanik.' },
    moon_blade:          { id: 'moon_blade',          name: 'Pedang Rembulan',      slot: 'weapon', icon: '🌙', rarity: 'epic',      atk: 42, range: 14, atkCd: 0.20, crit: 0.22, color: '#c084fc', shape: 'scimitar', sell: 130, desc: 'Cepat & sihir malam.' },
    excalibur_verdantia: { id: 'excalibur_verdantia', name: 'Excalibur Verdantia',  slot: 'weapon', icon: '👑', rarity: 'legendary', atk: 68, range: 24, atkCd: 0.21, crit: 0.25, color: '#fbbf24', shape: 'greatsword', sell: 280, desc: 'Pedang suci Verdantia.' },

    traveler_tunic:      { id: 'traveler_tunic',      name: 'Tunik Pengelana',      slot: 'armor',  icon: '👕', rarity: 'common',    hp: 0,   def: 0,  spd: 0,  color: '#e2e8f0', sell: 10,  desc: 'Pakaian kain standar.' },
    wolf_leather:        { id: 'wolf_leather',        name: 'Zirah Kulit Serigala', slot: 'armor',  icon: '🧥', rarity: 'rare',      hp: 45,  def: 3,  spd: 12, color: '#64748b', sell: 45,  desc: 'Ringan & lincah.' },
    sun_plate:           { id: 'sun_plate',           name: 'Pelat Surya',          slot: 'armor',  icon: '🦺', rarity: 'rare',      hp: 85,  def: 6,  spd: 0,  color: '#f59e0b', sell: 68,  desc: 'Tahan serangan gurun.' },
    crystal_mail:        { id: 'crystal_mail',        name: 'Zirah Kristal',        slot: 'armor',  icon: '🛡️', rarity: 'epic',      hp: 130, def: 10, spd: 8,  color: '#38bdf8', sell: 120, desc: 'Perisai danau dalam.' },
    obsidian_aegis:      { id: 'obsidian_aegis',      name: 'Aegis Obsidian',       slot: 'armor',  icon: '💠', rarity: 'legendary', hp: 200, def: 16, spd: 12, color: '#a855f7', sell: 260, desc: 'Zirah anti-magma.' },
    sylvan_armor:        { id: 'sylvan_armor',        name: 'Zirah Raja Rimba',     slot: 'armor',  icon: '🌿', rarity: 'epic',      hp: 175, def: 14, spd: 10, regen: 3, color: '#15803d', sell: 190, desc: 'Zirah akar hidup.' },
    pharaoh_robe:        { id: 'pharaoh_robe',        name: 'Jubah Faraon',         slot: 'armor',  icon: '☀️', rarity: 'epic',      hp: 195, def: 15, spd: 12, magicBonus: 0.25, color: '#ca8a04', sell: 220, desc: 'Jubah emas gurun kuno.' },
    magma_emperor_armor: { id: 'magma_emperor_armor', name: 'Zirah Kaisar Magma',   slot: 'armor',  icon: '🌋', rarity: 'legendary', hp: 280, def: 24, spd: 14, color: '#dc2626', sell: 380, desc: 'Pelindung terkuat Verdantia.' },

    // Boss Signature Weapons
    sylvan_halberd:      { id: 'sylvan_halberd',      name: 'Tombak Raja Rimba',    slot: 'weapon', icon: '🌿', rarity: 'legendary', atk: 62, range: 26, atkCd: 0.22, crit: 0.20, lifesteal: 0.08, color: '#4ade80', shape: 'spear',    sell: 310, desc: 'Drop Raja Rimba Lv.30.' },
    pharaoh_khopesh:     { id: 'pharaoh_khopesh',     name: 'Khopesh Faraon',       slot: 'weapon', icon: '🦂', rarity: 'legendary', atk: 70, range: 18, atkCd: 0.20, crit: 0.24, magicBonus: 0.28, color: '#facc15', shape: 'scimitar', sell: 340, desc: 'Drop Faraon Badai Lv.36.' },
    frost_greatsword:    { id: 'frost_greatsword',    name: 'Pedang Leviathan',     slot: 'weapon', icon: '❄️', rarity: 'legendary', atk: 78, range: 22, atkCd: 0.21, crit: 0.22, magicBonus: 0.35, color: '#38bdf8', shape: 'blade',    sell: 380, desc: 'Drop Leviathan Es Lv.42.' },
    magma_emperor_blade: { id: 'magma_emperor_blade', name: 'Bilah Kaisar Magma',   slot: 'weapon', icon: '🌋', rarity: 'legendary', atk: 92, range: 26, atkCd: 0.20, crit: 0.28, lifesteal: 0.10, color: '#f97316', shape: 'blade',    sell: 460, desc: 'Drop Kaisar Magma Lv.50.' },

    // Enemy-Matched Signature Weapons (with custom attack animations & effects!)
    slime_blade:         { id: 'slime_blade',         name: 'Pedang Slime Rimba',   slot: 'weapon', icon: '🟢', rarity: 'common',    atk: 16,  range: 6,  atkCd: 0.23, crit: 0.08, fx: 'slime',    color: '#4ade80', shape: 'sword',    sell: 30,  desc: 'Drop Slime: cipratan lendir + slow!' },
    boar_tusk_axe:       { id: 'boar_tusk_axe',       name: 'Kapak Taring Babi',    slot: 'weapon', icon: '🐗', rarity: 'rare',      atk: 26,  range: 10, atkCd: 0.26, crit: 0.12, fx: 'boar',     color: '#fb923c', shape: 'axe',      sell: 55,  desc: 'Drop Babi: kejut taring + knockback!' },
    wolf_fang_claw:      { id: 'wolf_fang_claw',      name: 'Cakar Serigala',       slot: 'weapon', icon: '🐺', rarity: 'rare',      atk: 30,  range: 8,  atkCd: 0.17, crit: 0.20, fx: 'wolf',     color: '#bae6fd', shape: 'claw',     sell: 65,  desc: 'Drop Serigala: 3 cakaran kilat!' },
    treant_staff:        { id: 'treant_staff',        name: 'Tongkat Dahan Purba',  slot: 'weapon', icon: '🌳', rarity: 'rare',      atk: 36,  range: 20, atkCd: 0.25, crit: 0.12, fx: 'treant',   lifesteal: 0.06, color: '#22c55e', shape: 'staff', sell: 85, desc: 'Drop Pohon: akar hijau + lifesteal 6%!' },
    crab_pincer:         { id: 'crab_pincer',         name: 'Capit Kepiting',       slot: 'weapon', icon: '🦀', rarity: 'rare',      atk: 34,  range: 12, atkCd: 0.22, crit: 0.14, fx: 'crab',     color: '#38bdf8', shape: 'claw',     sell: 80,  desc: 'Drop Kepiting: jepit ombak & gelembung!' },
    scorpion_stinger:    { id: 'scorpion_stinger',    name: 'Belati Sengat Gurun',  slot: 'weapon', icon: '🦂', rarity: 'epic',      atk: 42,  range: 12, atkCd: 0.18, crit: 0.22, fx: 'scorpion', color: '#a3e635', shape: 'dagger',   sell: 115, desc: 'Drop Kalajengking: kolam racun DoT!' },
    mummy_wrap_whip:     { id: 'mummy_wrap_whip',     name: 'Cambuk Perban Kuno',   slot: 'weapon', icon: '🏺', rarity: 'epic',      atk: 44,  range: 24, atkCd: 0.23, crit: 0.16, fx: 'mummy',    color: '#fde047', shape: 'whip',     sell: 120, desc: 'Drop Mumi: pusaran pasir + slow!' },
    lava_fist_hammer:    { id: 'lava_fist_hammer',    name: 'Palu Basalt Lava',     slot: 'weapon', icon: '🔨', rarity: 'epic',      atk: 58,  range: 14, atkCd: 0.28, crit: 0.18, fx: 'golem',    color: '#f97316', shape: 'hammer',   sell: 165, desc: 'Drop Golem: pilar magma & ledakan!' },
    drake_flame_blade:   { id: 'drake_flame_blade',   name: 'Bilah Napas Naga',     slot: 'weapon', icon: '🐉', rarity: 'legendary', atk: 64,  range: 18, atkCd: 0.21, crit: 0.22, fx: 'drake',    color: '#ef4444', shape: 'greatsword', sell: 240, desc: 'Drop Naga: semburan 3 bola api!' },
    frost_fang_blade:    { id: 'frost_fang_blade',    name: 'Pedang Taring Salju',  slot: 'weapon', icon: '❄️', rarity: 'legendary', atk: 86,  range: 22, atkCd: 0.20, crit: 0.24, fx: 'frost',    magicBonus: 0.25, color: '#7dd3fc', shape: 'blade', sell: 390, desc: 'Area Beku: badai 5 tombak es!' },
    venom_hydra_glaive:  { id: 'venom_hydra_glaive',  name: 'Tombak Hydra Rawa',    slot: 'weapon', icon: '🐍', rarity: 'legendary', atk: 112, range: 26, atkCd: 0.21, crit: 0.26, fx: 'swamp',    lifesteal: 0.08, color: '#a3e635', shape: 'spear', sell: 480, desc: 'Area Rawa: 3 ombak asam + rawa racun!' },
    astral_star_blade:   { id: 'astral_star_blade',   name: 'Pedang Galaksi Astral',slot: 'weapon', icon: '🌌', rarity: 'legendary', atk: 148, range: 28, atkCd: 0.19, crit: 0.30, fx: 'astral',   magicBonus: 0.45, lifesteal: 0.10, color: '#e879f9', shape: 'greatsword', sell: 650, desc: 'Area Astral Lv.400: laser bintang kosmik!' },
    bali_keris:          { id: 'bali_keris',          name: 'Keris Naga Bali',      slot: 'weapon', icon: '🗡️', rarity: 'legendary', atk: 176, range: 24, atkCd: 0.18, crit: 0.32, fx: 'bali',     magicBonus: 0.50, lifesteal: 0.11, color: '#fbbf24', shape: 'keris',    sell: 780, desc: 'Drop Bali: gelombang emas tropis + slow!' },
    sakura_katana:       { id: 'sakura_katana',       name: 'Katana Sakura Abadi',  slot: 'weapon', icon: '🌸', rarity: 'legendary', atk: 205, range: 30, atkCd: 0.16, crit: 0.36, fx: 'sakura',   magicBonus: 0.58, lifesteal: 0.12, color: '#f9a8d4', shape: 'katana',   sell: 920, desc: 'Drop Sakura: 5 kelopak pedang merah muda!' },
    crystal_halberd:        { id: 'crystal_halberd',        name: 'Tombak Prisma Langit',  slot: 'weapon', icon: '💎', rarity: 'legendary', atk: 245, range: 34, atkCd: 0.18, crit: 0.38, fx: 'crystal',  magicBonus: 0.72, lifesteal: 0.14, color: '#38bdf8', shape: 'spear',    sell: 1200, desc: 'Drop Kristal: laser prisma multiverse!' },
    // Exclusive Boss Signature Weapons (guaranteed 100% drop on boss defeat!)
    shadow_scythe:          { id: 'shadow_scythe',          name: 'Sabit Ratu Bayangan',   slot: 'weapon', icon: '🦇', rarity: 'epic',      atk: 68,  range: 24, atkCd: 0.19, crit: 0.24, lifesteal: 0.08, color: '#e879f9', shape: 'scythe',   sell: 290,  desc: 'Drop Ratu Bayangan Lv.70.' },
    thunder_spear:          { id: 'thunder_spear',          name: 'Tombak Titan Petir',    slot: 'weapon', icon: '⚡', rarity: 'epic',      atk: 78,  range: 28, atkCd: 0.20, crit: 0.22, magicBonus: 0.24, color: '#60a5fa', shape: 'spear',   sell: 340,  desc: 'Drop Titan Petir Lv.85.' },
    obsidian_greataxe:      { id: 'obsidian_greataxe',      name: 'Kapak Golem Obsidian',  slot: 'weapon', icon: '💠', rarity: 'legendary', atk: 98,  range: 24, atkCd: 0.23, crit: 0.24, lifesteal: 0.08, color: '#c084fc', shape: 'axe',      sell: 430,  desc: 'Drop Golem Obsidian Lv.108.' },
    celestial_dragon_blade: { id: 'celestial_dragon_blade', name: 'Pedang Naga Langit',    slot: 'weapon', icon: '🌟', rarity: 'legendary', atk: 128, range: 28, atkCd: 0.19, crit: 0.28, magicBonus: 0.32, lifesteal: 0.10, color: '#fde047', shape: 'greatsword', sell: 580, desc: 'Drop Naga Langit Lv.150.' },
    void_eclipse_blade:     { id: 'void_eclipse_blade',     name: 'Bilah Gerhana Void',    slot: 'weapon', icon: '🌑', rarity: 'legendary', atk: 152, range: 28, atkCd: 0.19, crit: 0.30, magicBonus: 0.38, lifesteal: 0.11, color: '#f43f5e', shape: 'scythe',   sell: 720, desc: 'Drop Dewa Kegelapan Lv.200.' },
    chrono_saber:           { id: 'chrono_saber',           name: 'Sabit Penguasa Waktu',  slot: 'weapon', icon: '⏳', rarity: 'legendary', atk: 175, range: 28, atkCd: 0.17, crit: 0.32, magicBonus: 0.42, lifesteal: 0.11, color: '#38bdf8', shape: 'katana',   sell: 840, desc: 'Drop Penguasa Waktu Lv.225 & Leviathan Jurang Lv.250.' },
    seraph_sunblade:        { id: 'seraph_sunblade',        name: 'Pedang Seraphim Surya', slot: 'weapon', icon: '🪽', rarity: 'legendary', atk: 205, range: 30, atkCd: 0.17, crit: 0.34, magicBonus: 0.50, lifesteal: 0.12, color: '#fbbf24', shape: 'greatsword', sell: 980, desc: 'Drop Seraphim Surya Lv.275 & Raja Keabadian Lv.300.' },
    omega_astral_blade:     { id: 'omega_astral_blade',     name: 'Bilah Kaisar Omega',    slot: 'weapon', icon: '💥', rarity: 'legendary', atk: 238, range: 32, atkCd: 0.17, crit: 0.36, magicBonus: 0.62, lifesteal: 0.13, color: '#fde047', shape: 'greatsword', sell: 1180, desc: 'Drop Titan Astral Lv.350 & Kaisar Omega Lv.400.' },
    multiverse_scepter:     { id: 'multiverse_scepter',     name: 'Tongkat Multiverse',    slot: 'weapon', icon: '👑', rarity: 'legendary', atk: 320, range: 36, atkCd: 0.16, crit: 0.40, magicBonus: 0.85, lifesteal: 0.15, color: '#fef08a', shape: 'staff',    sell: 1650, desc: 'Drop Boss Dewa Lv.900–1000.' },
    abyss_trident:          { id: 'abyss_trident',          name: 'Trisula Samudra Abyss', slot: 'weapon', icon: '🔱', rarity: 'legendary', atk: 410, range: 38, atkCd: 0.16, crit: 0.42, magicBonus: 0.95, lifesteal: 0.16, color: '#22d3ee', shape: 'trident',  sell: 2200, desc: 'Drop Boss Kerajaan Bawah Laut Lv.1050–1200.' },
    galaxy_starblade:       { id: 'galaxy_starblade',       name: 'Pedang Kaisar Galaksi', slot: 'weapon', icon: '🌌', rarity: 'legendary', atk: 520, range: 38, atkCd: 0.15, crit: 0.44, magicBonus: 1.10, lifesteal: 0.17, color: '#e879f9', shape: 'greatsword', sell: 2900, desc: 'Drop Boss Alam Galaksi Lv.1250–1400.' },
    dragon_emperor_blade:   { id: 'dragon_emperor_blade',   name: 'Pedang Maharaja Naga',  slot: 'weapon', icon: '🐉', rarity: 'legendary', atk: 680, range: 42, atkCd: 0.15, crit: 0.48, magicBonus: 1.35, lifesteal: 0.20, color: '#f97316', shape: 'greatsword', sell: 4000, desc: 'Drop Boss Istana Naga Lv.1450–1600!' },

    // Shields (Perisai)
    wood_shield:         { id: 'wood_shield',         name: 'Perisai Kayu',         slot: 'shield', icon: '🪵', rarity: 'common',    def: 3,  hp: 20,  block: 0.12, color: '#a16207', sell: 18,  desc: 'Perisai dasar ringan.' },
    iron_shield:         { id: 'iron_shield',         name: 'Perisai Besi',         slot: 'shield', icon: '🛡️', rarity: 'rare',      def: 7,  hp: 55,  block: 0.18, color: '#cbd5e1', sell: 48,  desc: 'Perisai baja tangguh.' },
    forest_shield:       { id: 'forest_shield',       name: 'Perisai Rimba',        slot: 'shield', icon: '🍃', rarity: 'rare',      def: 9,  hp: 80,  block: 0.22, regen: 2, color: '#22c55e', sell: 75,  desc: 'Perisai kayu suci rimba.' },
    sun_shield:          { id: 'sun_shield',          name: 'Aegis Surya',          slot: 'shield', icon: '☀️', rarity: 'epic',      def: 13, hp: 120, block: 0.26, magicBonus: 0.12, color: '#facc15', sell: 140, desc: 'Memantulkan cahaya gurun.' },
    crystal_shield:      { id: 'crystal_shield',      name: 'Perisai Kristal',      slot: 'shield', icon: '💎', rarity: 'epic',      def: 16, hp: 150, block: 0.30, magicBonus: 0.15, color: '#38bdf8', sell: 185, desc: 'Pelindung danau es.' },
    dragon_shield:       { id: 'dragon_shield',       name: 'Perisai Kaisar Naga',  slot: 'shield', icon: '🐉', rarity: 'legendary', def: 24, hp: 240, block: 0.36, regen: 3, color: '#ef4444', sell: 320, desc: 'Perisai terkuat Verdantia.' },

    wind_ring:           { id: 'wind_ring',           name: 'Cincin Angin',         slot: 'accessory', icon: '💍', rarity: 'common',    spd: 24, stamina: 20, sell: 28,  desc: 'Langkah ringan & stamina.' },
    fang_necklace:       { id: 'fang_necklace',       name: 'Kalung Taring',        slot: 'accessory', icon: '📿', rarity: 'rare',      atk: 12, crit: 0.12, sell: 55,  desc: 'ATK & kritikal naik.' },
    oasis_charm:         { id: 'oasis_charm',         name: 'Jimat Oase',           slot: 'accessory', icon: '🍀', rarity: 'rare',      regen: 4, hp: 35,    sell: 62,  desc: 'Regenerasi HP otomatis.' },
    mana_stone:          { id: 'mana_stone',          name: 'Batu Mana',            slot: 'accessory', icon: '🔮', rarity: 'epic',      magicBonus: 0.35, magicCdMult: 0.72, sell: 110, desc: 'Sihir kuat & CD cepat.' },
    guardian_crown:      { id: 'guardian_crown',      name: 'Mahkota Penjaga',      slot: 'accessory', icon: '👑', rarity: 'legendary', atk: 20, hp: 90, def: 7, crit: 0.12, regen: 5, sell: 300, desc: 'Artefak tertinggi.' },

    potion:              { id: 'potion',              name: 'Ramuan Sembuh',        slot: 'consumable', icon: '🧪', rarity: 'common', healPct: 0.12, sell: 12, desc: 'Pulihkan 12% HP (CD 4.5d).' },
    super_elixir:        { id: 'super_elixir',        name: 'Elixir Ajaib',         slot: 'consumable', icon: '⚗️', rarity: 'epic',   healPct: 0.25, sell: 45, desc: 'Pulihkan 25% HP & 30% ST (CD 6d).' },
    berry:               { id: 'berry',               name: 'Berry Hutan',          slot: 'consumable', icon: '🍒', rarity: 'common', healPct: 0.06, sell: 3,  desc: 'Pulihkan 6% HP.' },
  };

  

export function getItem(id, customItems = null) {
  if (!id) return null;
  if (ITEMS[id]) return ITEMS[id];
  if (customItems && customItems[id]) return customItems[id];
  return null;
}

const ENEMY_TYPES = {
    slime:    { label: 'Slime Rimba',    hp: 42,  dmg: 8,  spd: 68,  r: 17, xp: 18, coins: 8,   color: '#22c55e', accent: '#bbf7d0' },
    boar:     { label: 'Babi Hutan',     hp: 64,  dmg: 12, spd: 105, r: 19, xp: 24, coins: 12,  color: '#78350f', accent: '#fcd34d', charger: true },
    wolf:     { label: 'Serigala Hutan', hp: 74,  dmg: 14, spd: 114, r: 19, xp: 30, coins: 15,  color: '#64748b', accent: '#cbd5e1' },
    treant:   { label: 'Penjaga Pohon',  hp: 118, dmg: 18, spd: 58,  r: 23, xp: 44, coins: 22,  color: '#14532d', accent: '#4ade80' },
    crab:     { label: 'Kepiting Danau', hp: 82,  dmg: 15, spd: 82,  r: 19, xp: 32, coins: 17,  color: '#0284c7', accent: '#7dd3fc' },
    scorpion: { label: 'Kalajengking',   hp: 92,  dmg: 18, spd: 96,  r: 20, xp: 38, coins: 20,  color: '#d97706', accent: '#fde68a' },
    mummy:    { label: 'Mumi Gurun',     hp: 110, dmg: 20, spd: 66,  r: 20, xp: 48, coins: 26,  color: '#d6d3d1', accent: '#facc15', ranged: '#fde047' },
    golem:    { label: 'Golem Lava',     hp: 152, dmg: 24, spd: 64,  r: 24, xp: 62, coins: 35,  color: '#44403c', accent: '#fb923c' },
    drake:    { label: 'Naga Api',       hp: 175, dmg: 26, spd: 92,  r: 25, xp: 76, coins: 46,  color: '#b91c1c', accent: '#fde047', ranged: '#f97316' },
    frost_wolf:   { label: 'Serigala Salju', hp: 220, dmg: 30, spd: 126, r: 22, xp: 140, coins: 85,  color: '#38bdf8', accent: '#e0f2fe' },
    frost_golem:  { label: 'Golem Es',       hp: 340, dmg: 36, spd: 74,  r: 28, xp: 185, coins: 115, color: '#0284c7', accent: '#bae6fd' },
    frost_drake:  { label: 'Naga Frost',     hp: 420, dmg: 42, spd: 102, r: 30, xp: 240, coins: 155, color: '#0369a1', accent: '#7dd3fc', ranged: '#7dd3fc' },
    swamp_slime:  { label: 'Slime Asam',     hp: 320, dmg: 38, spd: 78,  r: 24, xp: 220, coins: 135, color: '#65a30d', accent: '#bef264' },
    swamp_treant: { label: 'Treant Rawa',    hp: 460, dmg: 46, spd: 68,  r: 29, xp: 290, coins: 180, color: '#3f6212', accent: '#a3e635' },
    swamp_drake:  { label: 'Naga Rawa',      hp: 560, dmg: 52, spd: 104, r: 32, xp: 360, coins: 225, color: '#4d7c0f', accent: '#d9f99d', ranged: '#a3e635' },
    astral_wolf:  { label: 'Penjaga Bintang',hp: 490, dmg: 50, spd: 132, r: 24, xp: 390, coins: 240, color: '#7c3aed', accent: '#e879f9' },
    astral_golem: { label: 'Golem Kosmik',   hp: 680, dmg: 60, spd: 82,  r: 31, xp: 490, coins: 310, color: '#4c1d95', accent: '#c084fc' },
    astral_drake: { label: 'Naga Galaksi',   hp: 820, dmg: 68, spd: 112, r: 34, xp: 620, coins: 400, color: '#312e81', accent: '#fde047', ranged: '#e879f9' },
    // New Biome Wild Monsters (Bali, Sakura, Crystal)
    bali_crab:     { label: 'Kepiting Karang', hp: 540,  dmg: 48, spd: 96,  r: 22, xp: 340,  coins: 210, color: '#0891b2', accent: '#fde047' },
    bali_boar:     { label: 'Celeng Tropis',   hp: 680,  dmg: 58, spd: 122, r: 24, xp: 420,  coins: 260, color: '#92400e', accent: '#fbbf24', charger: true },
    bali_drake:    { label: 'Naga Karang',     hp: 940,  dmg: 74, spd: 110, r: 32, xp: 680,  coins: 440, color: '#dc2626', accent: '#fde047', ranged: '#fbbf24' },
    sakura_wolf:   { label: 'Kitsune Sakura',  hp: 880,  dmg: 72, spd: 138, r: 24, xp: 720,  coins: 460, color: '#f472b6', accent: '#fce7f3' },
    sakura_treant: { label: 'Kodama Kuno',     hp: 1180, dmg: 84, spd: 76,  r: 30, xp: 880,  coins: 560, color: '#be185d', accent: '#f9a8d4' },
    sakura_drake:  { label: 'Ryuu Sakura',     hp: 1420, dmg: 96, spd: 116, r: 34, xp: 1120, coins: 720, color: '#db2777', accent: '#fbcfe8', ranged: '#f9a8d4' },
    crystal_wolf:  { label: 'Serigala Prisma', hp: 1380, dmg: 94, spd: 142, r: 25, xp: 1200, coins: 780, color: '#0284c7', accent: '#bae6fd' },
    crystal_golem: { label: 'Kolosus Kristal', hp: 1850, dmg: 115,spd: 86,  r: 33, xp: 1580, coins: 980, color: '#4f46e5', accent: '#7dd3fc' },
    crystal_drake: { label: 'Naga Kristal',    hp: 2250, dmg: 130,spd: 120, r: 36, xp: 1950, coins: 1250,color: '#0369a1', accent: '#e0f2fe', ranged: '#38bdf8' },
    boss:           { label: 'PENJAGA KUNO',       hp: 1400,   dmg: 32,  spd: 88,  r: 42, xp: 400,   coins: 300,   color: '#292524', accent: '#ef4444', isBoss: true, tier: 'easy' },
    boss_slime_king:{ label: 'RAJA SLIME',         hp: 4500,   dmg: 28,  spd: 82,  r: 40, xp: 520,   coins: 360,   color: '#15803d', accent: '#86efac', isBoss: true, specialBoss: 'slime_king', tier: 'easy' },
    boss_boar_alpha:{ label: 'BABI RAKSASA',       hp: 9500,   dmg: 46,  spd: 112, r: 42, xp: 860,   coins: 580,   color: '#78350f', accent: '#fcd34d', isBoss: true, specialBoss: 'boar_alpha', tier: 'easy' },
    boss_crab_titan:{ label: 'KEPITING RAKSASA',   hp: 16000,  dmg: 68,  spd: 92,  r: 44, xp: 1300,  coins: 880,   color: '#0369a1', accent: '#7dd3fc', isBoss: true, specialBoss: 'crab_titan', tier: 'easy' },
    boss_wolf_moon: { label: 'SERIGALA BULAN',     hp: 26000,  dmg: 98,  spd: 120, r: 45, xp: 1900,  coins: 1250,  color: '#334155', accent: '#e2e8f0', isBoss: true, specialBoss: 'wolf_moon',  tier: 'medium' },
    boss_forest:    { label: 'RAJA RIMBA',         hp: 42000,  dmg: 135, spd: 108, r: 48, xp: 2400,  coins: 1600,  color: '#14532d', accent: '#4ade80', isBoss: true, specialBoss: 'forest',     tier: 'medium' },
    boss_shadow:    { label: 'RATU BAYANGAN',      hp: 56000,  dmg: 158, spd: 124, r: 46, xp: 3200,  coins: 2100,  color: '#3b0764', accent: '#c084fc', isBoss: true, specialBoss: 'shadow',     tier: 'medium' },
    boss_desert:    { label: 'FARAON BADAI PASIR', hp: 68000,  dmg: 176, spd: 114, r: 50, xp: 3900,  coins: 2400,  color: '#92400e', accent: '#facc15', isBoss: true, specialBoss: 'desert',     tier: 'medium' },
    boss_thunder:   { label: 'TITAN PETIR',        hp: 84000,  dmg: 196, spd: 112, r: 54, xp: 4800,  coins: 2900,  color: '#1e3a8a', accent: '#60a5fa', isBoss: true, specialBoss: 'thunder',    tier: 'hard' },
    boss_ice:       { label: 'LEVIATHAN ES',       hp: 105000, dmg: 220, spd: 116, r: 52, xp: 5800,  coins: 3500,  color: '#0369a1', accent: '#7dd3fc', isBoss: true, specialBoss: 'ice',        tier: 'hard' },
    boss_venom:     { label: 'HYDRA RAWA',         hp: 125000, dmg: 242, spd: 106, r: 55, xp: 6900,  coins: 4200,  color: '#365314', accent: '#a3e635', isBoss: true, specialBoss: 'venom',      tier: 'hard' },
    boss_obsidian:  { label: 'GOLEM OBSIDIAN',     hp: 145000, dmg: 265, spd: 98,  r: 56, xp: 8100,  coins: 4900,  color: '#2e1065', accent: '#e879f9', isBoss: true, specialBoss: 'obsidian',   tier: 'hard' },
    boss_magma:     { label: 'KAISAR MAGMA',       hp: 165000, dmg: 580, spd: 122, r: 56, xp: 9200,  coins: 5600,  color: '#7f1d1d', accent: '#fb923c', isBoss: true, specialBoss: 'magma',      tier: 'hard' },
    boss_celestial: { label: 'NAGA LANGIT',        hp: 240000,  dmg: 780,  spd: 128, r: 60, xp: 14500, coins: 9000,  color: '#78350f', accent: '#fde047', isBoss: true, specialBoss: 'celestial',  tier: 'mythic', dropSkill: 'celestial_ray' },
    boss_void_god:  { label: 'DEWA KEGELAPAN',     hp: 380000,  dmg: 1050, spd: 132, r: 64, xp: 24000, coins: 15000, color: '#09090b', accent: '#f43f5e', isBoss: true, specialBoss: 'void_god',   tier: 'mythic', dropSkill: 'void_singularity' },
    boss_chrono:    { label: 'PENGUASA WAKTU',     hp: 520000,  dmg: 1400, spd: 136, r: 64, xp: 34000, coins: 21000, color: '#1e3a8a', accent: '#38bdf8', isBoss: true, specialBoss: 'chrono',     tier: 'mythic', dropSkill: 'chrono_freeze' },
    boss_abyss:     { label: 'LEVIATHAN JURANG',   hp: 720000,  dmg: 1850, spd: 134, r: 66, xp: 46000, coins: 28000, color: '#3b0764', accent: '#c084fc', isBoss: true, specialBoss: 'abyss',      tier: 'mythic', dropSkill: 'abyss_maw' },
    boss_seraph:    { label: 'SERAPHIM SURYA',     hp: 980000,  dmg: 2400, spd: 140, r: 66, xp: 62000, coins: 38000, color: '#a16207', accent: '#fde047', isBoss: true, specialBoss: 'seraph',     tier: 'mythic', dropSkill: 'seraph_judgment' },
    boss_eternal:      { label: 'RAJA KEABADIAN',     hp: 1450000, dmg: 3000, spd: 146, r: 70, xp: 95000,  coins: 60000,  color: '#312e81', accent: '#e879f9', isBoss: true, specialBoss: 'eternal',      tier: 'mythic', dropSkill: 'eternal_nova' },
    boss_titan_astral: { label: 'TITAN ASTRAL',       hp: 1850000, dmg: 3600, spd: 148, r: 72, xp: 125000, coins: 80000,  color: '#1e3a8a', accent: '#38bdf8', isBoss: true, specialBoss: 'titan_astral', tier: 'mythic', dropSkill: 'astral_cataclysm' },
    boss_omega:        { label: 'KAISAR OMEGA',       hp: 2400000, dmg: 4200, spd: 152, r: 74, xp: 175000, coins: 120000, color: '#0f172a', accent: '#fde047', isBoss: true, specialBoss: 'omega',        tier: 'mythic', dropSkill: 'omega_finale' },
    // Lv.450–650 Apex Bosses (Bali, Sakura, Crystal — high damage + poison!)
    boss_barong:         { label: 'BARONG RAKSASA',        hp: 3100000,  dmg: 4800,  spd: 148, r: 74, xp: 220000,  coins: 150000, color: '#991b1b', accent: '#fbbf24', isBoss: true, specialBoss: 'barong',         tier: 'apex',    poisonPct: 0.05, dropSkill: 'barong_roar' },
    boss_rangda:         { label: 'RANGDA KUNO',           hp: 3900000,  dmg: 5600,  spd: 150, r: 74, xp: 280000,  coins: 190000, color: '#450a0a', accent: '#f43f5e', isBoss: true, specialBoss: 'rangda',         tier: 'apex',    poisonPct: 0.07, dropSkill: 'rangda_curse' },
    boss_shogun_sakura:  { label: 'SHOGUN SAKURA',         hp: 4900000,  dmg: 6500,  spd: 154, r: 75, xp: 350000,  coins: 240000, color: '#9d174d', accent: '#f9a8d4', isBoss: true, specialBoss: 'shogun_sakura',  tier: 'apex',    poisonPct: 0.06, dropSkill: 'sakura_storm' },
    boss_kitsune:        { label: 'KITSUNE 9 EKOR',        hp: 6200000,  dmg: 7400,  spd: 158, r: 75, xp: 430000,  coins: 295000, color: '#be123c', accent: '#fb7185', isBoss: true, specialBoss: 'kitsune',        tier: 'apex',    poisonPct: 0.07, dropSkill: 'foxfire_mirage' },
    boss_crystal_archon: { label: 'ARCHON KRISTAL',        hp: 7800000,  dmg: 8400,  spd: 156, r: 76, xp: 520000,  coins: 360000, color: '#1e40af', accent: '#38bdf8', isBoss: true, specialBoss: 'crystal_archon', tier: 'apex',    poisonPct: 0.07, dropSkill: 'prism_fracture' },
    // Lv.700–1000 Supreme Bosses (EXACT step 25 — DEADLY damage + venom/poison!)
    boss_lv700:          { label: 'DEWA OMBAK NUSANTARA',  hp: 9600000,  dmg: 9500,  spd: 158, r: 78, xp: 640000,  coins: 440000, color: '#0e7490', accent: '#22d3ee', isBoss: true, specialBoss: 'supreme', tier: 'supreme', poisonPct: 0.08, dropSkill: 'nusantara_tide' },
    boss_lv725:          { label: 'TITAN KARANG EMAS',     hp: 11500000, dmg: 10600, spd: 158, r: 78, xp: 740000,  coins: 510000, color: '#92400e', accent: '#f59e0b', isBoss: true, specialBoss: 'supreme', tier: 'supreme', poisonPct: 0.08, dropSkill: 'coral_quake' },
    boss_lv750:          { label: 'PENJAGA PURA AGUNG',    hp: 13600000, dmg: 11800, spd: 160, r: 80, xp: 860000,  coins: 590000, color: '#78350f', accent: '#fde047', isBoss: true, specialBoss: 'supreme', tier: 'supreme', poisonPct: 0.08, dropSkill: 'pura_judgment' },
    boss_lv775:          { label: 'KAMI PETIR SAKURA',     hp: 15800000, dmg: 13000, spd: 162, r: 80, xp: 990000,  coins: 680000, color: '#831843', accent: '#f472b6', isBoss: true, specialBoss: 'supreme', tier: 'supreme', poisonPct: 0.09, dropSkill: 'sakura_thunder' },
    boss_lv800:          { label: 'EMPRESS KELOPAK ABADI', hp: 18200000, dmg: 14400, spd: 164, r: 80, xp: 1150000, coins: 780000, color: '#9f1239', accent: '#fda4af', isBoss: true, specialBoss: 'supreme', tier: 'supreme', poisonPct: 0.09, dropSkill: 'petal_eternity' },
    boss_lv825:          { label: 'LEVIATHAN PRISMA',      hp: 20800000, dmg: 15800, spd: 164, r: 82, xp: 1320000, coins: 890000, color: '#1d4ed8', accent: '#60a5fa', isBoss: true, specialBoss: 'supreme', tier: 'supreme', poisonPct: 0.09, dropSkill: 'prism_leviathan' },
    boss_lv850:          { label: 'COLOSSUS BERLIAN',      hp: 23600000, dmg: 17400, spd: 162, r: 82, xp: 1520000, coins: 1020000,color: '#0369a1', accent: '#bae6fd', isBoss: true, specialBoss: 'supreme', tier: 'supreme', poisonPct: 0.10, dropSkill: 'diamond_cataclysm' },
    boss_lv875:          { label: 'VALKYRIE BINTANG',      hp: 26600000, dmg: 19000, spd: 166, r: 82, xp: 1750000, coins: 1160000,color: '#713f12', accent: '#fde047', isBoss: true, specialBoss: 'supreme', tier: 'supreme', poisonPct: 0.10, dropSkill: 'star_valkyrie' },
    boss_lv900:          { label: 'PENGUASA GALAKSI',      hp: 29800000, dmg: 20800, spd: 168, r: 84, xp: 2000000, coins: 1320000,color: '#4c1d95', accent: '#c084fc', isBoss: true, specialBoss: 'supreme', tier: 'supreme', poisonPct: 0.10, dropSkill: 'galaxy_collapse' },
    boss_lv925:          { label: 'TITAN NEBULA',          hp: 33200000, dmg: 22800, spd: 168, r: 84, xp: 2300000, coins: 1500000,color: '#701a75', accent: '#e879f9', isBoss: true, specialBoss: 'supreme', tier: 'supreme', poisonPct: 0.11, dropSkill: 'nebula_flare' },
    boss_lv950:          { label: 'RAJA SINGULARITAS',     hp: 36800000, dmg: 25000, spd: 170, r: 86, xp: 2650000, coins: 1720000,color: '#09090b', accent: '#f43f5e', isBoss: true, specialBoss: 'supreme', tier: 'supreme', poisonPct: 0.11, dropSkill: 'singularity_lord' },
    boss_lv975:          { label: 'MAHA DEWA KEHAMPAAN',   hp: 40600000, dmg: 27500, spd: 172, r: 86, xp: 3050000, coins: 1980000,color: '#18181b', accent: '#fb7185', isBoss: true, specialBoss: 'supreme', tier: 'supreme', poisonPct: 0.12, dropSkill: 'void_deity' },
    boss_lv1000:         { label: 'PENGUASA MULTIVERSE',   hp: 45000000, dmg: 31000, spd: 176, r: 88, xp: 3600000, coins: 2500000,color: '#0f172a', accent: '#fef08a', isBoss: true, specialBoss: 'supreme', tier: 'supreme', poisonPct: 0.13, dropSkill: 'multiverse_end' },
    // === 12 NEW REALM BOSSES (Lv.1050–1600 — HUGE DAMAGE + MOUNT DROPS!) ===
    boss_lv1050: { label: 'KRAKEN ABYSSAL',        hp: 56000000,  dmg: 38000,  spd: 172, r: 86, xp: 4500000,  coins: 3200000,  color: '#0e7490', accent: '#22d3ee', isBoss: true, specialBoss: 'supreme', tier: 'ocean',  poisonPct: 0.13, dropSkill: 'nusantara_tide' },
    boss_lv1100: { label: 'RAJA KARANG PURBA',     hp: 66000000,  dmg: 44000,  spd: 170, r: 88, xp: 5200000,  coins: 3800000,  color: '#0f766e', accent: '#2dd4bf', isBoss: true, specialBoss: 'supreme', tier: 'ocean',  poisonPct: 0.14, dropSkill: 'coral_quake' },
    boss_lv1150: { label: 'LEVIATHAN PALUNG',      hp: 78000000,  dmg: 51000,  spd: 176, r: 88, xp: 6200000,  coins: 4500000,  color: '#1e3a8a', accent: '#38bdf8', isBoss: true, specialBoss: 'supreme', tier: 'ocean',  poisonPct: 0.14, dropSkill: 'prism_leviathan' },
    boss_lv1200: { label: 'PENGUASA BAWAH LAUT',   hp: 92000000,  dmg: 60000,  spd: 178, r: 90, xp: 7500000,  coins: 5500000,  color: '#0891b2', accent: '#67e8f9', isBoss: true, specialBoss: 'supreme', tier: 'ocean',  poisonPct: 0.15, dropSkill: 'nusantara_tide', mountDrop: 'flying_fish' },
    boss_lv1250: { label: 'TITAN BINTANG',         hp: 110000000, dmg: 70000,  spd: 178, r: 90, xp: 9000000,  coins: 6500000,  color: '#4c1d95', accent: '#a78bfa', isBoss: true, specialBoss: 'supreme', tier: 'cosmic', poisonPct: 0.15, dropSkill: 'galaxy_collapse' },
    boss_lv1300: { label: 'PENJAGA LUBANG HITAM',  hp: 130000000, dmg: 82000,  spd: 180, r: 90, xp: 10800000, coins: 7800000,  color: '#09090b', accent: '#c084fc', isBoss: true, specialBoss: 'supreme', tier: 'cosmic', poisonPct: 0.16, dropSkill: 'singularity_lord' },
    boss_lv1350: { label: 'RATU SUPERNOVA',        hp: 155000000, dmg: 96000,  spd: 182, r: 92, xp: 13000000, coins: 9500000,  color: '#86198f', accent: '#f0abfc', isBoss: true, specialBoss: 'supreme', tier: 'cosmic', poisonPct: 0.16, dropSkill: 'nebula_flare' },
    boss_lv1400: { label: 'KAISAR GALAKSI',        hp: 185000000, dmg: 115000, spd: 184, r: 94, xp: 16000000, coins: 12000000, color: '#312e81', accent: '#e879f9', isBoss: true, specialBoss: 'supreme', tier: 'cosmic', poisonPct: 0.17, dropSkill: 'multiverse_end', mountDrop: 'galaxy_ship' },
    boss_lv1450: { label: 'NAGA EMAS KEKAISARAN',  hp: 220000000, dmg: 135000, spd: 184, r: 94, xp: 19500000, coins: 15000000, color: '#92400e', accent: '#fde047', isBoss: true, specialBoss: 'supreme', tier: 'dragon', poisonPct: 0.17, dropSkill: 'pura_judgment' },
    boss_lv1500: { label: 'NAGA PETIR LANGIT',     hp: 265000000, dmg: 160000, spd: 186, r: 96, xp: 24000000, coins: 18500000, color: '#1e40af', accent: '#60a5fa', isBoss: true, specialBoss: 'supreme', tier: 'dragon', poisonPct: 0.18, dropSkill: 'sakura_thunder' },
    boss_lv1550: { label: 'NAGA VOID KUNO',        hp: 320000000, dmg: 190000, spd: 188, r: 96, xp: 30000000, coins: 23000000, color: '#18181b', accent: '#f43f5e', isBoss: true, specialBoss: 'supreme', tier: 'dragon', poisonPct: 0.19, dropSkill: 'void_deity' },
    boss_lv1600: { label: 'MAHARAJA NAGA',         hp: 400000000, dmg: 230000, spd: 192, r: 100,xp: 40000000, coins: 30000000, color: '#7f1d1d', accent: '#f97316', isBoss: true, specialBoss: 'supreme', tier: 'dragon', poisonPct: 0.20, dropSkill: 'multiverse_end', mountDrop: 'sky_dragon' },
  };
  const BOSS_TIERS = {
    easy:    { label: 'MUDAH',  color: '#4ade80', bg: '#4ade80' },
    medium:  { label: 'SEDANG', color: '#facc15', bg: '#facc15' },
    hard:    { label: 'SULIT',  color: '#fb923c', bg: '#fb923c' },
    mythic:  { label: 'MITOS',  color: '#f43f5e', bg: '#f43f5e' },
    apex:    { label: 'APEX',   color: '#38bdf8', bg: '#38bdf8' },
    supreme: { label: 'DEWA',   color: '#fde047', bg: '#fde047' },
    ocean:   { label: 'ABYSS',  color: '#22d3ee', bg: '#22d3ee' },
    cosmic:  { label: 'KOSMIK', color: '#c084fc', bg: '#c084fc' },
    dragon:  { label: 'NAGA',   color: '#f97316', bg: '#f97316' },
  };
  const ENEMY_WEAPON_DROP = {
    slime: 'slime_blade', boar: 'boar_tusk_axe', wolf: 'wolf_fang_claw', treant: 'treant_staff',
    crab: 'crab_pincer', scorpion: 'scorpion_stinger', mummy: 'mummy_wrap_whip',
    golem: 'lava_fist_hammer', drake: 'drake_flame_blade',
    frost_wolf: 'frost_fang_blade', frost_golem: 'frost_fang_blade', frost_drake: 'frost_fang_blade',
    swamp_slime: 'venom_hydra_glaive', swamp_treant: 'venom_hydra_glaive', swamp_drake: 'venom_hydra_glaive',
    astral_wolf: 'astral_star_blade', astral_golem: 'astral_star_blade', astral_drake: 'astral_star_blade',
    bali_crab: 'bali_keris', bali_boar: 'bali_keris', bali_drake: 'bali_keris',
    sakura_wolf: 'sakura_katana', sakura_treant: 'sakura_katana', sakura_drake: 'sakura_katana',
    crystal_wolf: 'crystal_halberd', crystal_golem: 'crystal_halberd', crystal_drake: 'crystal_halberd',
  };

  // Guaranteed Special Weapon Drop for ALL 51 Bosses!
  const BOSS_WEAPON_DROP = {
    boss: 'excalibur_verdantia',
    boss_slime_king: 'slime_blade',
    boss_boar_alpha: 'boar_tusk_axe',
    boss_crab_titan: 'crab_pincer',
    boss_wolf_moon: 'moon_blade',
    boss_forest: 'sylvan_halberd',
    boss_shadow: 'shadow_scythe',
    boss_desert: 'pharaoh_khopesh',
    boss_thunder: 'thunder_spear',
    boss_ice: 'frost_greatsword',
    boss_venom: 'venom_hydra_glaive',
    boss_obsidian: 'obsidian_greataxe',
    boss_magma: 'magma_emperor_blade',
    boss_celestial: 'celestial_dragon_blade',
    boss_void_god: 'void_eclipse_blade',
    boss_chrono: 'chrono_saber',
    boss_abyss: 'chrono_saber',
    boss_seraph: 'seraph_sunblade',
    boss_eternal: 'seraph_sunblade',
    boss_titan_astral: 'omega_astral_blade',
    boss_omega: 'omega_astral_blade',
    boss_barong: 'bali_keris',
    boss_rangda: 'bali_keris',
    boss_shogun_sakura: 'sakura_katana',
    boss_kitsune: 'sakura_katana',
    boss_crystal_archon: 'crystal_halberd',
    boss_lv700: 'bali_keris', boss_lv725: 'bali_keris', boss_lv750: 'bali_keris',
    boss_lv775: 'sakura_katana', boss_lv800: 'sakura_katana',
    boss_lv825: 'crystal_halberd', boss_lv850: 'crystal_halberd', boss_lv875: 'crystal_halberd',
    boss_lv900: 'multiverse_scepter', boss_lv925: 'multiverse_scepter', boss_lv950: 'multiverse_scepter', boss_lv975: 'multiverse_scepter', boss_lv1000: 'multiverse_scepter',
    boss_lv1050: 'abyss_trident', boss_lv1100: 'abyss_trident', boss_lv1150: 'abyss_trident', boss_lv1200: 'abyss_trident',
    boss_lv1250: 'galaxy_starblade', boss_lv1300: 'galaxy_starblade', boss_lv1350: 'galaxy_starblade', boss_lv1400: 'galaxy_starblade',
    boss_lv1450: 'dragon_emperor_blade', boss_lv1500: 'dragon_emperor_blade', boss_lv1550: 'dragon_emperor_blade', boss_lv1600: 'dragon_emperor_blade',
  };

  // Castle / Fortress Building Catalog
  const STRUCT_TYPES = {
    floor:   { id: 'floor',   name: 'Lantai Marmer',   icon: '🧱', price: 10,  solid: false, desc: 'Dasar lantai istana.' },
    wall:    { id: 'wall',    name: 'Dinding Batu',    icon: '🏰', price: 25,  solid: true,  desc: 'Menahan musuh & lawan.' },
    gate:    { id: 'gate',    name: 'Gerbang Benteng', icon: '🚪', price: 35,  solid: false, blockEnemy: true, desc: 'Tim bisa lewat, musuh terblok.' },
    tower:   { id: 'tower',   name: 'Menara Panah',    icon: '🗼', price: 95,  solid: true,  turret: true, desc: 'Menembak musuh & lawan otomatis.' },
    altar:   { id: 'altar',   name: 'Altar Bangkit',   icon: '⛪', price: 120, solid: false, isAltar: true, desc: 'Titik respawn di istana saat mati!' },
    crystal: { id: 'crystal', name: 'Kristal Pemulih', icon: '💠', price: 85,  solid: true,  healAura: true, desc: 'Pulihkan +10 HP/d di sekitar.' },
    lamp:    { id: 'lamp',    name: 'Lentera Istana',  icon: '🏮', price: 20,  solid: false, light: true, desc: 'Penerangan hangat saat malam.' },
    statue:  { id: 'statue',  name: 'Patung Penjaga',  icon: '🗿', price: 60,  solid: true,  desc: 'Hiasan megah benteng istana.' },
  };
  const STRUCT_ORDER = ['floor', 'wall', 'gate', 'tower', 'altar', 'crystal', 'lamp', 'statue'];

  // Temporary Monster Summoning Catalog
  const SUMMON_TYPES = {
    wolf_spirit:   { id: 'wolf_spirit',   name: 'Serigala Roh',     icon: '🐺', price: 35,  dur: 28, dmg: 20, spd: 195, ranged: false, color: '#38bdf8', desc: 'Cepat menyerang musuh (28d).' },
    stone_golem:   { id: 'stone_golem',   name: 'Golem Batu',       icon: '🪨', price: 65,  dur: 35, dmg: 28, spd: 135, ranged: false, color: '#94a3b8', desc: 'Tank kuat & tebasan berat (35d).' },
    mini_drake:    { id: 'mini_drake',    name: 'Naga Mini',        icon: '🐉', price: 95,  dur: 30, dmg: 34, spd: 165, ranged: true,  color: '#f97316', desc: 'Sembur api jarak jauh (30d).' },
    shadow_knight: { id: 'shadow_knight', name: 'Ksatria Bayangan', icon: '⚔️', price: 110, dur: 32, dmg: 48, spd: 185, ranged: false, color: '#c084fc', desc: 'DPS sangat tinggi (32d).' },
    healer_wisp:   { id: 'healer_wisp',   name: 'Roh Penyembuh',    icon: '🧚', price: 75,  dur: 32, dmg: 0,  spd: 175, healer: true,  color: '#4ade80', desc: 'Pulihkan +14 HP tiap 2.5d (32d).' },
  };
  const SUMMON_ORDER = ['wolf_spirit', 'stone_golem', 'mini_drake', 'shadow_knight', 'healer_wisp'];

  // Boss Summoning Altars in outer world (preserved outside 3x Village Rimbun via exact radial shift!)
  const S = (v) => Math.round(v * WORLD_SCALE);
  const PV = (x400, y400) => { const [nx, ny] = mapV30ToV31(x400, y400); return { tx: Math.round(nx), ty: Math.round(ny) }; };
  const P = (x320, y320) => PV(S(x320), S(y320));
  const BOSS_ALTAR_SPECS = [
    { id: 'altar_slime_king', bossType: 'boss_slime_king', level: 12,  tier: 'easy',   name: 'Altar Raja Slime',       ...PV(62, 68),   color: '#4ade80' },
    { id: 'altar_boar_alpha', bossType: 'boss_boar_alpha', level: 22,  tier: 'easy',   name: 'Altar Babi Raksasa',     ...P(52, 48),    color: '#4ade80' },
    { id: 'altar_crab_titan', bossType: 'boss_crab_titan', level: 34,  tier: 'easy',   name: 'Altar Kepiting Raksasa', ...PV(66, 136),  color: '#4ade80' },
    { id: 'altar_wolf_moon',  bossType: 'boss_wolf_moon',  level: 48,  tier: 'medium', name: 'Altar Serigala Bulan',   ...P(36, 20),    color: '#facc15' },
    { id: 'altar_forest',     bossType: 'boss_forest',     level: 60,  tier: 'medium', name: 'Altar Raja Rimba',       ...P(22, 46),    color: '#facc15' },
    { id: 'altar_shadow',     bossType: 'boss_shadow',     level: 70,  tier: 'medium', name: 'Altar Ratu Bayangan',    ...P(14, 82),    color: '#facc15' },
    { id: 'altar_desert',     bossType: 'boss_desert',     level: 75,  tier: 'medium', name: 'Altar Faraon Badai',     ...P(136, 108),  color: '#facc15' },
    { id: 'altar_thunder',    bossType: 'boss_thunder',    level: 85,  tier: 'hard',   name: 'Altar Titan Petir',      ...P(78, 16),    color: '#fb923c' },
    { id: 'altar_ice',        bossType: 'boss_ice',        level: 90,  tier: 'hard',   name: 'Altar Leviathan Es',     ...P(22, 132),   color: '#fb923c' },
    { id: 'altar_venom',      bossType: 'boss_venom',      level: 95,  tier: 'hard',   name: 'Altar Hydra Rawa',       ...P(80, 144),   color: '#fb923c' },
    { id: 'altar_obsidian',   bossType: 'boss_obsidian',   level: 108, tier: 'hard',   name: 'Altar Golem Obsidian',   ...P(108, 54),   color: '#fb923c' },
    { id: 'altar_magma',      bossType: 'boss_magma',      level: 120, tier: 'hard',   name: 'Altar Kaisar Magma',     ...P(142, 36),   color: '#fb923c' },
    { id: 'altar_celestial',  bossType: 'boss_celestial',  level: 150, tier: 'mythic', name: 'Altar Naga Langit',      ...P(144, 142),  color: '#f43f5e' },
    { id: 'altar_void_god',   bossType: 'boss_void_god',   level: 200, tier: 'mythic', name: 'Altar Dewa Kegelapan',   ...P(12, 12),    color: '#f43f5e' },
    { id: 'altar_chrono',     bossType: 'boss_chrono',     level: 225, tier: 'mythic', name: 'Altar Penguasa Waktu',   ...P(112, 18),   color: '#38bdf8' },
    { id: 'altar_abyss',      bossType: 'boss_abyss',      level: 250, tier: 'mythic', name: 'Altar Leviathan Jurang', ...P(16, 118),   color: '#a855f7' },
    { id: 'altar_seraph',     bossType: 'boss_seraph',     level: 275, tier: 'mythic', name: 'Altar Seraphim Surya',   ...P(148, 78),   color: '#fde047' },
    { id: 'altar_eternal',      bossType: 'boss_eternal',      level: 300, tier: 'mythic', name: 'Altar Raja Keabadian',   ...P(80, 8),     color: '#e879f9' },
    { id: 'altar_titan_astral', bossType: 'boss_titan_astral', level: 350, tier: 'mythic', name: 'Altar Titan Astral',     ...P(132, 132),  color: '#38bdf8' },
    { id: 'altar_omega',        bossType: 'boss_omega',        level: 400, tier: 'mythic', name: 'Altar Kaisar Omega',     ...P(18, 44),    color: '#fde047' },
    // Lv.450–650 Apex Bosses (Pulau Bali, Negeri Sakura, Ngarai Kristal)
    { id: 'altar_barong',         bossType: 'boss_barong',         level: 450, tier: 'apex', name: 'Altar Barong Raksasa',        ...P(184, 56),  color: '#fbbf24' },
    { id: 'altar_rangda',         bossType: 'boss_rangda',         level: 500, tier: 'apex', name: 'Altar Rangda Kuno',           ...P(214, 44),  color: '#f43f5e' },
    { id: 'altar_shogun_sakura',  bossType: 'boss_shogun_sakura',  level: 550, tier: 'apex', name: 'Altar Shogun Sakura',         ...P(52, 186),  color: '#f9a8d4' },
    { id: 'altar_kitsune',        bossType: 'boss_kitsune',        level: 600, tier: 'apex', name: 'Altar Kitsune 9 Ekor',        ...P(108, 204), color: '#fb7185' },
    { id: 'altar_crystal_archon', bossType: 'boss_crystal_archon', level: 650, tier: 'apex', name: 'Altar Archon Kristal',        ...P(176, 178), color: '#38bdf8' },
    // Lv.700–1000 Supreme Bosses (EXACT step 25!)
    { id: 'altar_lv700',  bossType: 'boss_lv700',  level: 700,  tier: 'supreme', name: 'Altar Dewa Ombak',         ...P(220, 106), color: '#22d3ee' },
    { id: 'altar_lv725',  bossType: 'boss_lv725',  level: 725,  tier: 'supreme', name: 'Altar Titan Karang',       ...P(210, 128), color: '#f59e0b' },
    { id: 'altar_lv750',  bossType: 'boss_lv750',  level: 750,  tier: 'supreme', name: 'Altar Pura Agung',         ...P(196, 84),  color: '#fde047' },
    { id: 'altar_lv775',  bossType: 'boss_lv775',  level: 775,  tier: 'supreme', name: 'Altar Petir Sakura',       ...P(34, 214),  color: '#f472b6' },
    { id: 'altar_lv800',  bossType: 'boss_lv800',  level: 800,  tier: 'supreme', name: 'Altar Empress Kelopak',    ...P(82, 220),  color: '#fda4af' },
    { id: 'altar_lv825',  bossType: 'boss_lv825',  level: 825,  tier: 'supreme', name: 'Altar Leviathan Prisma',   ...P(198, 162), color: '#60a5fa' },
    { id: 'altar_lv850',  bossType: 'boss_lv850',  level: 850,  tier: 'supreme', name: 'Altar Colossus Berlian',   ...P(222, 170), color: '#bae6fd' },
    { id: 'altar_lv875',  bossType: 'boss_lv875',  level: 875,  tier: 'supreme', name: 'Altar Valkyrie Bintang',   ...P(158, 212), color: '#fde047' },
    { id: 'altar_lv900',  bossType: 'boss_lv900',  level: 900,  tier: 'supreme', name: 'Altar Penguasa Galaksi',   ...P(186, 204), color: '#c084fc' },
    { id: 'altar_lv925',  bossType: 'boss_lv925',  level: 925,  tier: 'supreme', name: 'Altar Titan Nebula',       ...P(216, 196), color: '#e879f9' },
    { id: 'altar_lv950',  bossType: 'boss_lv950',  level: 950,  tier: 'supreme', name: 'Altar Raja Singularitas',  ...P(190, 224), color: '#f43f5e' },
    { id: 'altar_lv975',  bossType: 'boss_lv975',  level: 975,  tier: 'supreme', name: 'Altar Dewa Kehampaan',     ...P(212, 220), color: '#fb7185' },
    { id: 'altar_lv1000', bossType: 'boss_lv1000', level: 1000, tier: 'supreme', name: 'Altar Penguasa Multiverse',...P(226, 222), color: '#fef08a' },
    // 12 New Realm Boss Altars (Bawah Laut, Galaksi, Istana Naga!)
    { id: 'altar_lv1050', bossType: 'boss_lv1050', level: 1050, tier: 'ocean',  name: 'Altar Kraken Abyssal',       ...P(262, 56),  color: '#22d3ee' },
    { id: 'altar_lv1100', bossType: 'boss_lv1100', level: 1100, tier: 'ocean',  name: 'Altar Raja Karang',          ...P(292, 78),  color: '#2dd4bf' },
    { id: 'altar_lv1150', bossType: 'boss_lv1150', level: 1150, tier: 'ocean',  name: 'Altar Leviathan Palung',     ...P(268, 128), color: '#38bdf8' },
    { id: 'altar_lv1200', bossType: 'boss_lv1200', level: 1200, tier: 'ocean',  name: 'Altar Penguasa Laut',        ...P(296, 158), color: '#67e8f9' },
    { id: 'altar_lv1250', bossType: 'boss_lv1250', level: 1250, tier: 'cosmic', name: 'Altar Titan Bintang',        ...P(58, 268),  color: '#a78bfa' },
    { id: 'altar_lv1300', bossType: 'boss_lv1300', level: 1300, tier: 'cosmic', name: 'Altar Lubang Hitam',         ...P(118, 274), color: '#c084fc' },
    { id: 'altar_lv1350', bossType: 'boss_lv1350', level: 1350, tier: 'cosmic', name: 'Altar Ratu Supernova',       ...P(86, 300),  color: '#f0abfc' },
    { id: 'altar_lv1400', bossType: 'boss_lv1400', level: 1400, tier: 'cosmic', name: 'Altar Kaisar Galaksi',       ...P(156, 296), color: '#e879f9' },
    { id: 'altar_lv1450', bossType: 'boss_lv1450', level: 1450, tier: 'dragon', name: 'Altar Naga Emas',            ...P(256, 256), color: '#fde047' },
    { id: 'altar_lv1500', bossType: 'boss_lv1500', level: 1500, tier: 'dragon', name: 'Altar Naga Petir',           ...P(292, 258), color: '#60a5fa' },
    { id: 'altar_lv1550', bossType: 'boss_lv1550', level: 1550, tier: 'dragon', name: 'Altar Naga Void',            ...P(258, 294), color: '#f43f5e' },
    { id: 'altar_lv1600', bossType: 'boss_lv1600', level: 1600, tier: 'dragon', name: 'Altar Maharaja Naga',        ...P(296, 296), color: '#f97316' },
  ];

  // Shop Catalog
  const SHOP_STOCK = {
    weapon: [
      { kind: 'item', id: 'forest_dagger',   price: 45 },
      { kind: 'item', id: 'timber_axe',      price: 85 },
      { kind: 'item', id: 'desert_scimitar', price: 130 },
      { kind: 'item', id: 'crystal_spear',   price: 220 },
      { kind: 'item', id: 'magma_blade',     price: 310 },
      { kind: 'item', id: 'wood_shield',     price: 40 },
      { kind: 'item', id: 'iron_shield',     price: 105 },
      { kind: 'item', id: 'forest_shield',   price: 170 },
      { kind: 'item', id: 'sun_shield',      price: 290 },
    ],
    armor: [
      { kind: 'item', id: 'wolf_leather',    price: 95 },
      { kind: 'item', id: 'sun_plate',       price: 155 },
      { kind: 'item', id: 'crystal_mail',    price: 270 },
      { kind: 'item', id: 'wind_ring',       price: 55 },
      { kind: 'item', id: 'fang_necklace',   price: 120 },
      { kind: 'item', id: 'oasis_charm',     price: 140 },
      { kind: 'item', id: 'mana_stone',      price: 250 },
    ],
    castle: STRUCT_ORDER.map(id => ({ kind: 'struct', id, price: STRUCT_TYPES[id].price })),
    summon: [
      ...SUMMON_ORDER.map(id => ({ kind: 'scroll', id, price: SUMMON_TYPES[id].price })),
      { kind: 'item', id: 'potion',       price: 20 },
      { kind: 'item', id: 'super_elixir', price: 75 },
    ],
  };

  

const LOOT_TABLES = {
    slime:       { gear: 0.34, part: 0.42, gPool: [['forest_dagger',3],['wind_ring',2.5],['wood_shield',1.8],['potion',2]], pPool: [['blade_vine',2],['hilt_wood',3],['gem_wind',2]] },
    boar:        { gear: 0.38, part: 0.44, gPool: [['timber_axe',2.5],['wolf_leather',2],['wood_shield',2],['wind_ring',2]], pPool: [['blade_iron',2.5],['hilt_leather',3],['blade_axe',1.5]] },
    wolf:        { gear: 0.42, part: 0.45, gPool: [['timber_axe',2],['wolf_leather',2.5],['iron_shield',1.6],['fang_necklace',2]], pPool: [['hilt_bone',2.5],['hilt_leather',2],['gem_wind',2]] },
    treant:      { gear: 0.46, part: 0.50, gPool: [['timber_axe',2],['forest_shield',2],['oasis_charm',2],['sun_plate',1.5]], pPool: [['blade_vine',2.5],['hilt_wood',2],['gem_life',1.2]] },
    crab:        { gear: 0.44, part: 0.46, gPool: [['crystal_spear',1.4],['crystal_shield',1.2],['wolf_leather',2],['oasis_charm',2]], pPool: [['blade_crystal',1.4],['hilt_crystal',1.5],['gem_ice',2]] },
    scorpion:    { gear: 0.46, part: 0.48, gPool: [['desert_scimitar',2.5],['sun_plate',2.5],['sun_shield',1.2],['oasis_charm',2]], pPool: [['blade_sun',2.2],['hilt_bone',2],['gem_fire',1.8]] },
    mummy:       { gear: 0.50, part: 0.52, gPool: [['moon_blade',1.4],['sun_plate',2],['sun_shield',1.5],['mana_stone',1.8]], pPool: [['blade_sun',2],['blade_moon',1],['gem_life',1.5],['gem_fire',1.8]] },
    golem:       { gear: 0.54, part: 0.56, gPool: [['magma_blade',2],['crystal_mail',2],['iron_shield',1.4],['mana_stone',1.8],['super_elixir',1.5]], pPool: [['blade_magma',2],['hilt_obsidian',1.4],['gem_fire',2.2]] },
    drake:       { gear: 0.58, part: 0.62, gPool: [['magma_blade',2],['moon_blade',1.5],['obsidian_aegis',0.8],['dragon_shield',0.6],['super_elixir',1.6]], pPool: [['blade_magma',2],['blade_moon',1.5],['hilt_obsidian',1.8],['gem_star',0.9]] },
    boss:        { gear: 1.0,  part: 1.0,  gPool: [['excalibur_verdantia',2],['obsidian_aegis',2],['dragon_shield',1.5],['guardian_crown',2]], pPool: [['blade_moon',2],['hilt_obsidian',2],['gem_star',2]] },
    boss_slime_king: { gear: 1.0, part: 1.0, gPool: [['forest_dagger',2],['wood_shield',2],['iron_shield',1.5],['wind_ring',2]], pPool: [['blade_vine',2],['hilt_leather',2],['gem_wind',2]] },
    boss_boar_alpha: { gear: 1.0, part: 1.0, gPool: [['timber_axe',2.5],['wolf_leather',2],['iron_shield',2],['fang_necklace',2]], pPool: [['blade_axe',2.5],['hilt_bone',2]] },
    boss_crab_titan: { gear: 1.0, part: 1.0, gPool: [['crystal_spear',2],['crystal_shield',1.8],['oasis_charm',2]], pPool: [['blade_crystal',2],['gem_ice',2.2]] },
    boss_wolf_moon:  { gear: 1.0, part: 1.0, gPool: [['moon_blade',2.2],['wolf_leather',2],['forest_shield',2],['fang_necklace',2]], pPool: [['blade_moon',1.8],['hilt_bone',2.5]] },
    boss_obsidian:   { gear: 1.0, part: 1.0, gPool: [['magma_blade',2.5],['obsidian_aegis',2.5],['dragon_shield',2],['mana_stone',2]], pPool: [['blade_magma',2],['hilt_obsidian',2.5],['gem_fire',2.5]] },
    boss_void_god:   { gear: 1.0, part: 1.0, gPool: [['excalibur_verdantia',3],['magma_emperor_blade',3],['dragon_shield',3],['magma_emperor_armor',3],['guardian_crown',3]], pPool: [['blade_moon',3],['hilt_obsidian',3],['gem_star',4]] },
    boss_forest:    { gear: 1.0,  part: 1.0,  gPool: [['sylvan_halberd',3],['forest_shield',2.2],['sylvan_armor',2.2]], pPool: [['blade_vine',2],['gem_life',2.5]] },
    boss_shadow:    { gear: 1.0,  part: 1.0,  gPool: [['moon_blade',3],['obsidian_aegis',2.4],['mana_stone',2.2]], pPool: [['blade_moon',2.5],['hilt_obsidian',2]] },
    boss_desert:    { gear: 1.0,  part: 1.0,  gPool: [['pharaoh_khopesh',3],['sun_shield',2.2],['pharaoh_robe',2.2]], pPool: [['blade_sun',2],['hilt_bone',2],['gem_fire',2]] },
    boss_thunder:   { gear: 1.0,  part: 1.0,  gPool: [['crystal_spear',2.5],['crystal_shield',2.5],['mana_stone',2.2]], pPool: [['blade_crystal',2.5],['hilt_crystal',2.2],['gem_ice',2]] },
    boss_ice:       { gear: 1.0,  part: 1.0,  gPool: [['frost_greatsword',3],['crystal_shield',2.2],['crystal_mail',2.2]], pPool: [['blade_crystal',2],['hilt_crystal',2],['gem_ice',2.5]] },
    boss_venom:     { gear: 1.0,  part: 1.0,  gPool: [['sylvan_halberd',2.5],['forest_shield',2.5],['sylvan_armor',2.5]], pPool: [['blade_vine',2.5],['gem_life',2.5]] },
    boss_magma:     { gear: 1.0,  part: 1.0,  gPool: [['magma_emperor_blade',3],['dragon_shield',2.5],['magma_emperor_armor',2.5]], pPool: [['blade_magma',2],['hilt_obsidian',2],['gem_star',2.5]] },
    boss_celestial: { gear: 1.0,  part: 1.0,  gPool: [['magma_emperor_blade',3],['dragon_shield',3],['magma_emperor_armor',3],['guardian_crown',3],['excalibur_verdantia',3]], pPool: [['blade_moon',2.5],['hilt_obsidian',2.5],['gem_star',3.5]] },
    chest:       { gear: 1.0,  part: 0.85, gPool: [['timber_axe',2],['desert_scimitar',2],['crystal_spear',1.5],['moon_blade',1.2],['iron_shield',1.8],['forest_shield',1.2],['sun_shield',0.9],['sun_plate',2],['crystal_mail',1.4],['fang_necklace',1.8],['oasis_charm',1.8],['mana_stone',1.2],['super_elixir',1.6]], pPool: [['blade_sun',2],['blade_crystal',1.8],['blade_magma',1.2],['hilt_crystal',1.8],['hilt_obsidian',1],['gem_fire',2],['gem_ice',2],['gem_life',1.5],['gem_star',0.5]] },
  };

  function pickWeighted(pool) {
    const tot = pool.reduce((s, x) => s + x[1], 0);
    let r = Math.random() * tot;
    for (const [id, w] of pool) { r -= w; if (r <= 0) return id; }
    return pool[0][0];
  }
  function rollGearLoot(key, luckBonus = 0) {
    let t = LOOT_TABLES[key];
    if (!t && key && key.startsWith('boss_')) t = LOOT_TABLES.boss_celestial;
    else if (!t && key && (key.startsWith('bali_') || key.startsWith('sakura_') || key.startsWith('crystal_'))) t = LOOT_TABLES.drake;
    if (!t || Math.random() > Math.min(1, t.gear + luckBonus)) return null;
    return pickWeighted(t.gPool);
  }
  function rollPartLoot(key, luckBonus = 0) {
    let t = LOOT_TABLES[key];
    if (!t && key && key.startsWith('boss_')) t = LOOT_TABLES.boss_celestial;
    else if (!t && key && (key.startsWith('bali_') || key.startsWith('sakura_') || key.startsWith('crystal_'))) t = LOOT_TABLES.drake;
    if (!t || Math.random() > Math.min(1, t.part + luckBonus)) return null;
    return pickWeighted(t.pPool);
  }

  function itemStatText(item) {
    const p = [];
    if (item.atk) p.push(`+${item.atk} ATK`);
    if (item.hp) p.push(`+${item.hp} HP`);
    if (item.def) p.push(`+${item.def} DEF`);
    if (item.spd) p.push(`+${item.spd} SPD`);
    if (item.stamina) p.push(`+${item.stamina} ST`);
    if (item.crit) p.push(`+${Math.round(item.crit * 100)}% CRIT`);
    if (item.lifesteal) p.push(`+${Math.round(item.lifesteal * 100)}% Lifesteal`);
    if (item.regen) p.push(`+${item.regen} HP/d`);
    if (item.range > 0) p.push(`+${item.range} Jarak`);
    if (item.magicBonus) p.push(`+${Math.round(item.magicBonus * 100)}% Sihir`);
    if (item.block) p.push(`+${Math.round(item.block * 100)}% Blok`);
    if (item.healPct) p.push(`Pulih ${Math.round(item.healPct * 100)}% HP`);
    return p.join(' · ') || item.desc || '';
  }

  

const NOTE = {
    '': 0, C2: 65.41, D2: 73.42, E2: 82.41, F2: 87.31, Fs2: 92.50, G2: 98.00, Gs2: 103.83, A2: 110.00, As2: 116.54, B2: 123.47,
    C3: 130.81, Cs3: 138.59, D3: 146.83, D3s: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, Gs3: 207.65, A3: 220.00, As3: 233.08, B3: 246.94,
    C4: 261.63, Cs4: 277.18, D4: 293.66, D4s: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Gs4: 415.30, A4: 440.00, As4: 466.16, B4: 493.88,
    C5: 523.25, Cs5: 554.37, D5: 587.33, D5s: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Gs5: 830.61, A5: 880.00, As5: 932.33, B5: 987.77, C6: 1046.50,
  };

  const BGM_TRACKS = {
    adventure: {
      bpm: 124, melType: 'triangle', melVol: 0.18, arpType: 'sine', arpVol: 0.085, bassVol: 0.21, kickEvery: 4, hatOdd: true,
      mel: ['B4','','D5','','G5','Fs5','E5','','D5','','B4','C5','D5','','','','A4','','C5','','Fs5','E5','D5','','C5','','A4','','B4','','','','G4','','B4','','E5','D5','C5','','B4','','G4','A4','B4','','D5','','C5','','E5','','G5','','Fs5','E5','D5','','A4','','G4','','',''],
      arp: ['G3','B3','D4','G4','D4','B3','G3','B3','D3','Fs3','A3','D4','A3','Fs3','D3','Fs3','E3','G3','B3','E4','B3','G3','E3','G3','C3','E3','G3','C4','D3','Fs3','A3','D4'],
      bass:['G2','','','','D3','','','','D3','','','','A2','','','','E3','','','','B2','','','','C3','','','','D3','','',''],
    },
    battle: {
      bpm: 142, melType: 'square', melVol: 0.08, arpType: 'triangle', arpVol: 0.07, bassVol: 0.22, kickEvery: 2, hatOdd: false,
      mel: ['A4','C5','E5','','D5','C5','B4','','A4','B4','C5','D5','E5','','','','F5','E5','D5','C5','G5','','F5','E5','D5','','C5','B4','A4','','',''],
      arp: ['A3','E4','A3','E4','G3','D4','G3','D4','F3','C4','F3','C4','E3','B3','E3','B3','A3','E4','C4','E4','G3','D4','B3','D4','F3','C4','A3','C4','E3','B3','Gs3','B3'],
      bass:['A2','A2','A2','','G2','G2','G2','','F2','F2','F2','','E2','E2','E2','','A2','A2','A2','','G2','G2','G2','','F2','F2','F2','','E2','E2','E2',''],
    },
    night: {
      bpm: 86, melType: 'sine', melVol: 0.16, arpType: 'sine', arpVol: 0.075, bassVol: 0.15, kickEvery: 8, hatOdd: false,
      mel: ['E5','','','','B4','','G4','','A4','','','','E4','','','','C5','','B4','','A4','','G4','','Fs4','','','','E4','','',''],
      arp: ['E3','G3','B3','E4','B3','G3','E3','B3','A3','C4','E4','A4','E4','C4','A3','E3','C3','E3','G3','C4','G3','E3','C3','E3','D3','Fs3','A3','D4','B2','E3','G3','B3'],
      bass:['E2','','','','','','','','A2','','','','','','','','C2','','','','','','','','D2','','','','B2','','',''],
    },
    desert: {
      bpm: 112, melType: 'sawtooth', melVol: 0.07, arpType: 'triangle', arpVol: 0.08, bassVol: 0.2, kickEvery: 4, hatOdd: true,
      mel: ['A4','','As4','','Cs5','','D5','','E5','','D5','Cs5','As4','','A4','','F5','','E5','D5','Cs5','','As4','','A4','','G4','As4','A4','','',''],
      arp: ['A3','D4','F4','A4','D4','A3','As3','D4','G3','As3','D4','G4','As3','G3','A3','Cs4','A3','D4','F4','A4','G3','As3','D4','G4','F3','A3','D4','F4','E3','A3','Cs4','E4'],
      bass:['D2','','','D2','A2','','','A2','G2','','','G2','A2','','','A2','D2','','','D2','G2','','','G2','F2','','','F2','E2','','A2',''],
    },
    boss: {
      bpm: 152, melType: 'sawtooth', melVol: 0.1, arpType: 'square', arpVol: 0.06, bassVol: 0.22, kickEvery: 2, hatOdd: false,
      mel: ['E5','','E5','G5','Fs5','','E5','','D5','','D5','E5','C5','','B4','','E5','','G5','A5','B5','','A5','G5','Fs5','','E5','D5s','E5','','','','G5','','E5','B4','C5','','A4','','B4','','D4s','Fs4','B4','','','','E5','G5','B5','A5','G5','Fs5','E5','D5','C5','','B4','','E5','','',''],
      arp: ['E3','E2','E3','E2','E3','E2','E3','E2','D3','D2','D3','D2','C3','C2','B2','B2','E3','E2','E3','E2','A2','A2','C3','C3','B2','B2','D3','D3','E3','E2','E3','E2'],
      bass:['E2','','E2','','E2','','E2','','D2','','D2','','C2','','B2','','E2','','E2','','A2','','C2','','B2','','D2','','E2','','E2',''],
    },
    boss_mystic: {
      bpm: 138, melType: 'triangle', melVol: 0.18, arpType: 'sine', arpVol: 0.09, bassVol: 0.19, kickEvery: 4, hatOdd: true,
      mel: ['A4','','C5','E5','G5','','F5','E5','D5','','B4','D5','E5','','','','A5','','G5','E5','F5','','D5','B4','C5','','B4','G4','A4','','',''],
      arp: ['A3','C4','E4','A4','F3','A3','C4','F4','G3','B3','D4','G4','E3','Gs3','B3','E4','A3','C4','E4','A4','D3','F3','A3','D4','E3','G3','B3','E4','A3','E4','C4','A3'],
      bass:['A2','','A2','','F2','','F2','','G2','','G2','','E2','','E2','','A2','','A2','','D2','','D2','','E2','','E2','','A2','','',''],
    },
    boss_storm: {
      bpm: 162, melType: 'square', melVol: 0.085, arpType: 'sawtooth', arpVol: 0.05, bassVol: 0.23, kickEvery: 2, hatOdd: false,
      mel: ['D5','F5','A5','','G5','F5','E5','','D5','E5','F5','G5','A5','','C5','','As4','D5','F5','','E5','D5','Cs5','','D5','','A4','F5','E5','','D5',''],
      arp: ['D3','A3','D4','F4','C3','G3','C4','E4','As2','F3','As3','D4','A2','E3','A3','Cs4','D3','A3','F4','A4','C3','G3','E4','G4','As2','F3','D4','F4','A2','Cs4','E4','A4'],
      bass:['D2','D2','','D2','C2','C2','','C2','As2','As2','','As2','A2','A2','','A2','D2','D2','','D2','C2','C2','','C2','As2','','A2','','D2','','',''],
    },
    boss_magma: {
      bpm: 166, melType: 'sawtooth', melVol: 0.11, arpType: 'square', arpVol: 0.055, bassVol: 0.25, kickEvery: 2, hatOdd: false,
      mel: ['G4','','As4','G4','Fs4','','G4','','D5','','Cs5','C5','As4','','A4','','G4','','As4','D5','F5','','D5','Cs5','C5','','As4','A4','G4','','',''],
      arp: ['G2','G2','As2','G2','G2','D3','As2','G2','F2','F2','As2','F2','E2','E2','A2','E2','G2','G2','D3','G2','Fs2','Fs2','C3','Fs2','F2','F2','C3','F2','D2','D2','A2','D2'],
      bass:['G2','G2','G2','','G2','G2','G2','','F2','F2','F2','','E2','E2','','','G2','G2','G2','','Fs2','Fs2','','','F2','F2','','','D2','D2','D2',''],
    },
    boss_divine: {
      bpm: 148, melType: 'triangle', melVol: 0.2, arpType: 'sine', arpVol: 0.1, bassVol: 0.21, kickEvery: 4, hatOdd: false,
      mel: ['C5','','E5','G5','B5','','A5','G5','F5','','A5','C5','G5','','','','E5','','G5','B5','C5','','B5','A5','G5','','F5','E5','D5','','C5',''],
      arp: ['C4','E4','G4','B4','A3','C4','E4','A4','F3','A3','C4','F4','G3','B3','D4','G4','C4','E4','G4','C5','A3','C4','E4','A4','F3','A3','D4','F4','G3','B3','D4','G4'],
      bass:['C3','','','C3','A2','','','A2','F2','','','F2','G2','','','G2','C3','','','C3','A2','','','A2','D2','','','D2','G2','','G2',''],
    },
    boss_cosmic: {
      bpm: 174, melType: 'sawtooth', melVol: 0.105, arpType: 'triangle', arpVol: 0.085, bassVol: 0.24, kickEvery: 1, hatOdd: false,
      mel: ['E5','G5','B5','','As5','A5','G5','E5','Fs5','A5','C5','','B4','A4','G4','Fs4','E5','G5','B5','D5','C5','B4','A4','G4','Fs5','','D5s','','E5','','B4',''],
      arp: ['E3','B3','E4','G4','D3','A3','D4','Fs4','C3','G3','C4','E4','B2','Fs3','B3','D4s','E3','B3','G4','B4','D3','A3','Fs4','A4','C3','G3','E4','G4','B2','D4s','Fs4','B4'],
      bass:['E2','','E2','E2','D2','','D2','D2','C2','','C2','C2','B2','','B2','B2','E2','','E2','E2','D2','','D2','D2','C2','','C2','C2','B2','B2','E2',''],
    },
  };
  const BOSS_BGM_MAP = {
    boss: 'boss',
    boss_slime_king: 'adventure', boss_boar_alpha: 'battle', boss_crab_titan: 'boss_storm',
    boss_wolf_moon: 'boss_mystic', boss_forest: 'boss_mystic', boss_shadow: 'boss',
    boss_desert: 'desert', boss_thunder: 'boss_storm', boss_ice: 'boss_storm',
    boss_venom: 'boss_magma', boss_obsidian: 'boss', boss_magma: 'boss_magma',
    boss_celestial: 'boss_divine', boss_void_god: 'boss_cosmic',
    boss_chrono: 'boss_cosmic', boss_abyss: 'boss_cosmic', boss_seraph: 'boss_divine', boss_eternal: 'boss_cosmic',
    boss_titan_astral: 'boss_cosmic', boss_omega: 'boss_cosmic',
    boss_barong: 'boss_mystic', boss_rangda: 'boss_magma',
    boss_shogun_sakura: 'boss_mystic', boss_kitsune: 'boss_storm', boss_crystal_archon: 'boss_cosmic',
    boss_lv700: 'boss_storm', boss_lv725: 'boss_mystic', boss_lv750: 'boss_divine',
    boss_lv775: 'boss_storm', boss_lv800: 'boss_divine', boss_lv825: 'boss_cosmic',
    boss_lv850: 'boss_cosmic', boss_lv875: 'boss_divine', boss_lv900: 'boss_cosmic',
    boss_lv925: 'boss_cosmic', boss_lv950: 'boss_cosmic', boss_lv975: 'boss_cosmic',
    boss_lv1000: 'boss_cosmic',
    boss_lv1050: 'boss_storm', boss_lv1100: 'boss_storm', boss_lv1150: 'boss_cosmic', boss_lv1200: 'boss_divine',
    boss_lv1250: 'boss_cosmic', boss_lv1300: 'boss_cosmic', boss_lv1350: 'boss_cosmic', boss_lv1400: 'boss_cosmic',
    boss_lv1450: 'boss_divine', boss_lv1500: 'boss_storm', boss_lv1550: 'boss_magma', boss_lv1600: 'boss_cosmic',
  };
  // Add Cs4/Cs5 quickly
  NOTE.Cs4 = 277.18; NOTE.Cs5 = 554.37;

  

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
  const randRange = (a, b) => a + Math.random() * (b - a);
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function hash2D(x, y, seed = 1337) {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
    n = (n ^ (n >>> 13)) | 0; n = Math.imul(n, 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function smoothNoise(x, y, scale, seed) {
    const sx = x / scale, sy = y / scale, x0 = Math.floor(sx), y0 = Math.floor(sy);
    const fx = sx - x0, fy = sy - y0, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    return lerp(lerp(hash2D(x0, y0, seed), hash2D(x0 + 1, y0, seed), ux), lerp(hash2D(x0, y0 + 1, seed), hash2D(x0 + 1, y0 + 1, seed), ux), uy);
  }
  

export const TILE_PALETTE = {
  [T_WATER]:          [18, 96, 152],
  [T_SHALLOW]:        [44, 168, 206],
  [T_GRASS]:          [98, 164, 72],
  [T_FOREST]:         [56, 118, 56],
  [T_SAND]:           [222, 190, 116],
  [T_STONE]:          [124, 124, 132],
  [T_BASALT]:         [72, 62, 74],
  [T_LAVA]:           [245, 96, 18],
  [T_ROAD]:           [176, 144, 98],
  [T_BRIDGE]:         [142, 90, 48],
  [T_PLAZA]:          [194, 188, 176],
  [T_SNOW]:           [224, 240, 252],
  [T_SWAMP]:          [74, 114, 58],
  [T_ASTRAL]:         [90, 56, 152],
  [T_WHITE_SAND]:     [246, 238, 214],
  [T_TROPICAL]:       [74, 176, 84],
  [T_RICE]:           [136, 196, 78],
  [T_TROPICAL_WATER]: [18, 188, 224],
  [T_SAKURA]:         [238, 178, 204],
  [T_PETAL_PATH]:     [248, 222, 234],
  [T_CRYSTAL]:        [70, 124, 222],
  [T_UNDERSEA]:       [16, 116, 156],
  [T_GALAXY]:         [34, 22, 82],
  [T_DRAGON_FLOOR]:   [134, 34, 26],
};

export function generateWorldData() {
  const tiles = new Uint8Array(MAP_W * MAP_H);
  const tileVar = new Uint8Array(MAP_W * MAP_H);
  const riverMask = new Uint8Array(MAP_W * MAP_H);       // 0=none, 1=riverbank shallow, 2=river deep channel
  const riverWaterH = new Float32Array(MAP_W * MAP_H);   // water surface Y (meters) along sloped rivers
  const riverFlowX = new Int8Array(MAP_W * MAP_H);       // unit downstream X * 100
  const riverFlowY = new Int8Array(MAP_W * MAP_H);       // unit downstream Y * 100
  const heightMap = new Float32Array((MAP_W + 1) * (MAP_H + 1)); // Precomputed 3D corner elevation (meters)
  let props = [], houses = [], npcs = [], shrines = [], chests = [], campfires = [];
  let enemies = [], projectiles = [], drops = [], particles = [], floats = [], slashArcs = [], afterimages = [], spellEffects = [], activeZones = [];
  let allies = [], bossAltars = [], waterfalls = [], bridges = [];

  const S = (v) => Math.round(v * WORLD_SCALE);
  const P = (x320, y320) => { const [nx, ny] = mapV30ToV31(S(x320), S(y320)); return [Math.round(nx), Math.round(ny)]; };
  const PF = (x320, y320) => mapV30ToV31(x320 * WORLD_SCALE, y320 * WORLD_SCALE);
  const [bossTx, bossTy] = P(130, 28);
  const BOSS_ARENA = { cx: bossTx * TILE, cy: bossTy * TILE, r: 9 * TILE };
  const setTile = (tx, ty, t) => { if (tx >= 0 && ty >= 0 && tx < MAP_W && ty < MAP_H) tiles[ty * MAP_W + tx] = t; };
  const getTile = (tx, ty) => (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) ? T_WATER : tiles[ty * MAP_W + tx];
  const isWaterTile = (t) => t === T_WATER || t === T_TROPICAL_WATER;
  const isSolidTile = (t) => t === T_WATER || t === T_TROPICAL_WATER || t === T_LAVA;

  function getBiomeAtTile(tx, ty) {
    const dv = dist(tx, ty, VILLAGE_CX, VILLAGE_CY);
    if (dv <= VILLAGE_R) return 'village';
    if (dv <= VILLAGE_R + 7) return 'meadow';
    const [ox, oy] = mapV31ToV30(tx, ty);
    const ux = ox / WORLD_SCALE, uy = oy / WORLD_SCALE;
    const n1 = smoothNoise(ux, uy, 18, 42), n2 = smoothNoise(ux, uy, 11, 99);
    const wx = ux + (n1 - 0.5) * 26 + (n2 - 0.5) * 14;
    const wy = uy + (n2 - 0.5) * 26 + (n1 - 0.5) * 14;
    if (wx >= 238 && wy < 206) return 'undersea';
    if (wx < 206 && wy >= 238) return 'galaxy';
    if (wx >= 206 && wy >= 206 && (wx >= 238 || wy >= 238)) return 'dragon_palace';
    if (wx >= 162 && wy < 146) return 'bali';
    if (wx < 146 && wy >= 162) return 'sakura';
    if (wx >= 146 && wy >= 146 && (wx >= 162 || wy >= 162)) return 'crystal';
    if (wx < 38 && wy >= 12 && wy <= 68) return 'tundra';
    if (wx >= 54 && wx <= 108 && wy >= 120) return 'swamp';
    if (wx >= 116 && wy >= 116) return 'astral';
    if (wx < 77 && wy < 77) return 'forest';
    if (wx >= 83 && wy < 77) return 'volcano';
    if (wx < 77 && wy >= 83) return 'lake';
    if (wx >= 83 && wy >= 83) return 'desert';
    return 'meadow';
  }
  function rebuildPropGrid() {
    propGrid = new Array(GRID_COLS * GRID_ROWS);
    for (let i = 0; i < propGrid.length; i++) propGrid[i] = [];
    for (let i = 0; i < props.length; i++) {
      const p = props[i];
      propGrid[clamp(Math.floor(p.y / GRID_CELL), 0, GRID_ROWS - 1) * GRID_COLS + clamp(Math.floor(p.x / GRID_CELL), 0, GRID_COLS - 1)].push(p);
    }
  }
  function forNearbyProps(x, y, radius, cb) {
    const gx0 = clamp(Math.floor((x - radius) / GRID_CELL), 0, GRID_COLS - 1), gx1 = clamp(Math.floor((x + radius) / GRID_CELL), 0, GRID_COLS - 1);
    const gy0 = clamp(Math.floor((y - radius) / GRID_CELL), 0, GRID_ROWS - 1), gy1 = clamp(Math.floor((y + radius) / GRID_CELL), 0, GRID_ROWS - 1);
    for (let gy = gy0; gy <= gy1; gy++) {
      const row = gy * GRID_COLS;
      for (let gx = gx0; gx <= gx1; gx++) {
        const cell = propGrid[row + gx]; if (!cell) continue;
        for (let i = 0; i < cell.length; i++) if (cb(cell[i]) === false) return;
      }
    }
  }
  function carveRoad(x0, y0, x1, y1, width = 1) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2.5);
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const cx = Math.round(lerp(x0, x1, f) + Math.sin(f * Math.PI * 2) * 1.8);
      const cy = Math.round(lerp(y0, y1, f) + Math.cos(f * Math.PI * 2) * 1.5);
      for (let dy = -width; dy <= width; dy++) for (let dx = -width; dx <= width; dx++) {
        const tx = cx + dx, ty = cy + dy; if (tx <= 3 || ty <= 3 || tx >= MAP_W - 4 || ty >= MAP_H - 4) continue;
        const cur = getTile(tx, ty);
        if (cur === T_WATER || cur === T_SHALLOW || cur === T_TROPICAL_WATER || cur === T_LAVA) setTile(tx, ty, T_BRIDGE);
        else if (cur !== T_PLAZA && cur !== T_BRIDGE) setTile(tx, ty, T_ROAD);
      }
    }
  }
  function carveBridgeLine(x0, y0, x1, y1) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    for (let i = 0; i <= steps; i++) {
      const tx = Math.round(lerp(x0, x1, i / steps)), ty = Math.round(lerp(y0, y1, i / steps));
      for (let d = -1; d <= 1; d++) {
        const bx = tx + (Math.abs(x1 - x0) < Math.abs(y1 - y0) ? d : 0), by = ty + (Math.abs(x1 - x0) >= Math.abs(y1 - y0) ? d : 0);
        const cur = getTile(bx, by); if (cur === T_WATER || cur === T_SHALLOW || cur === T_LAVA) setTile(bx, by, T_BRIDGE);
      }
    }
  }

  function generateWorld() {
    const rng = mulberry32(20261224);
    props = []; houses = []; npcs = []; shrines = []; chests = []; campfires = [];
    enemies = []; projectiles = []; drops = []; particles = []; floats = []; slashArcs = []; afterimages = []; spellEffects = []; activeZones = [];
    allies = []; bossAltars = [];
            
    for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
      const idx = y * MAP_W + x; tileVar[idx] = Math.floor(hash2D(x, y, 77) * 4);
      const dv = dist(x, y, VILLAGE_CX, VILLAGE_CY);
      const nv = smoothNoise(x, y, 9, 99);

      // 3x Expanded Village Rimbun (r <= 102) + green meadow buffer (other outer biomes stay identical!)
      if (dv < VILLAGE_R + 5.5 + (nv - 0.5) * 5.0) {
        if (dv > VILLAGE_CORE_SAFE_R + 4 && dv < VILLAGE_R - 4) {
          // 4 small scenic shallow countryside ponds in outer village diagonal quadrants
          const pondD = Math.min(
            dist(x, y, VILLAGE_CX - 38, VILLAGE_CY - 38),
            dist(x, y, VILLAGE_CX + 38, VILLAGE_CY - 38),
            dist(x, y, VILLAGE_CX - 38, VILLAGE_CY + 38),
            dist(x, y, VILLAGE_CX + 38, VILLAGE_CY + 38)
          );
          if (pondD < 4.2 + (nv - 0.5) * 1.4) { tiles[idx] = T_SHALLOW; continue; }
          // Organic village woodland groves inside outer countryside where monsters & trees mix naturally
          const groveN = smoothNoise(x, y, 12, 211);
          if (groveN > 0.67) { tiles[idx] = T_FOREST; continue; }
        }
        tiles[idx] = T_GRASS;
        continue;
      }

      const [ox, oy] = mapV31ToV30(x, y);
      const ux = ox / WORLD_SCALE, uy = oy / WORLD_SCALE;
      const n1 = smoothNoise(ux, uy, 13, 42), n2 = smoothNoise(ux, uy, 6, 99), n3 = smoothNoise(ux, uy, 22, 137);
      const wx = ux + (n3 - 0.5) * 28 + (n1 - 0.5) * 18 + (n2 - 0.5) * 9;
      const wy = uy + (n1 - 0.5) * 28 + (n3 - 0.5) * 18 + (n2 - 0.5) * 9;
      const edgeD = Math.min(ux, uy, 320 - 1 - ux, 320 - 1 - uy);
      // Natural curved outer ocean border (identical thickness to v30!)
      if (edgeD + smoothNoise(ux, uy, 14, 11) * 9.5 + (n2 - 0.5) * 4 < 8.5) {
        tiles[idx] = (wx >= 160 && wy < 146) ? T_TROPICAL_WATER : T_WATER;
        continue;
      }

      // Organic Realms (scaled 1.25x smoothly across 400x400!)
      if (wx >= 238 && wy < 206) {
        if (dist(ux, uy, 296, 158) < 9.5) tiles[idx] = T_PLAZA;
        else if (dist(wx, wy, 268, 102) < 10 + n2 * 4) tiles[idx] = T_TROPICAL_WATER;
        else tiles[idx] = T_UNDERSEA;
        continue;
      }
      if (wx < 206 && wy >= 238) {
        if (dist(ux, uy, 156, 296) < 9.5) tiles[idx] = T_PLAZA;
        else tiles[idx] = T_GALAXY;
        continue;
      }
      if (wx >= 206 && wy >= 206 && (wx >= 238 || wy >= 238)) {
        if (dist(ux, uy, 296, 296) < 12) tiles[idx] = T_PLAZA;
        else if (Math.abs((wx - wy)) < 4.5 && ux > 246 && ux < 288 && uy > 246 && uy < 288) tiles[idx] = T_LAVA;
        else tiles[idx] = T_DRAGON_FLOOR;
        continue;
      }
      if (wx >= 162 && wy < 146) {
        const coastLine = 224 + Math.sin(uy * 0.07) * 7 + (n3 - 0.5) * 10;
        const westChannel = 165 + Math.sin(uy * 0.09) * 5 + (n2 - 0.5) * 5;
        if (ux > coastLine) tiles[idx] = T_TROPICAL_WATER;
        else if (ux > coastLine - 9) tiles[idx] = T_WHITE_SAND;
        else if (ux < westChannel && uy > 18 && uy < 126 && Math.abs(uy - 78) > 5 && Math.abs(uy - 114) > 5) tiles[idx] = T_TROPICAL_WATER;
        else if (ux < westChannel + 5) tiles[idx] = T_WHITE_SAND;
        else if (uy < 18) tiles[idx] = (uy < 12 ? T_TROPICAL_WATER : T_WHITE_SAND);
        else {
          const dPura = dist(ux, uy, 196, 84);
          const dBeach = dist(wx, wy, 214, 114);
          if (dBeach < 14) tiles[idx] = dBeach < 6.5 ? T_TROPICAL_WATER : T_WHITE_SAND;
          else if (dPura < 13) tiles[idx] = dPura < 9 ? T_PLAZA : T_TROPICAL;
          else if (wx >= 173 && wx <= 195 && wy >= 24 && wy <= 62 && (Math.floor((wy + n2 * 4) / 4) % 2 === 0)) tiles[idx] = T_RICE;
          else tiles[idx] = T_TROPICAL;
        }
        continue;
      }
      if (wx < 146 && wy >= 162) {
        const dPond = dist(wx, wy, 78, 198);
        if (dPond < 10 + n2 * 3) tiles[idx] = dPond < 7.5 ? T_SHALLOW : T_PETAL_PATH;
        else if (dist(ux, uy, 52, 186) < 6.5 || dist(ux, uy, 108, 204) < 6.5) tiles[idx] = T_PETAL_PATH;
        else tiles[idx] = (n1 > 0.62) ? T_PETAL_PATH : T_SAKURA;
        continue;
      }
      if (wx >= 146 && wy >= 146) {
        const dPool = dist(wx, wy, 202, 184);
        if (dPool < 5.5 + n2 * 3) tiles[idx] = T_SHALLOW;
        else if (dist(ux, uy, 224, 222) < 9.5) tiles[idx] = T_PLAZA;
        else tiles[idx] = (n1 > 0.72) ? T_ASTRAL : T_CRYSTAL;
        continue;
      }

      // Inner Verdantia Continent (curved classic biomes pushed further away from spacious Village Rimbun!)
      const bx = ux + (n1 - 0.5) * 18, by = uy + (n2 - 0.5) * 18;
      if (bx < 78 && by < 78) {
        tiles[idx] = n1 > 0.34 ? T_FOREST : T_GRASS;
        if (dist(ux, uy, 48, 22) < 5.5 + n2 * 2) tiles[idx] = T_WATER;
      } else if (bx >= 82 && by < 78) {
        tiles[idx] = n2 > 0.25 ? T_BASALT : T_STONE;
        const dA = dist(ux, uy, 130, 28);
        if (dA > 10.5 && dA < 36 && n1 > 0.72) tiles[idx] = T_LAVA;
        if (dist(ux, uy, 108, 20) < 4.6) tiles[idx] = T_LAVA;
      } else if (bx < 78 && by >= 82) {
        const dL = dist(ux, uy, 36, 122);
        if (dL < 27 + (n1 - 0.5) * 8) {
          tiles[idx] = T_WATER;
          if (dist(ux, uy, 34, 122) < 6.5) tiles[idx] = T_SAND;
          if (dist(ux, uy, 34, 122) < 4.5) tiles[idx] = T_GRASS;
          if (dist(ux, uy, 52, 136) < 5.0) tiles[idx] = T_SAND;
          if (dist(ux, uy, 22, 106) < 4.5) tiles[idx] = T_SAND;
          if (dist(ux, uy, 44, 104) < 4.0) tiles[idx] = T_SAND;
        } else if (dL < 30 + (n1 - 0.5) * 8) tiles[idx] = T_SAND;
        else tiles[idx] = T_GRASS;
      } else if (bx >= 82 && by >= 82) {
        tiles[idx] = T_SAND;
        if (dist(ux, uy, 114, 122) < 5.5) tiles[idx] = T_WATER;
        else if (dist(ux, uy, 114, 122) < 7.8) tiles[idx] = T_GRASS;
        if (dist(ux, uy, 138, 102) < 3.6) tiles[idx] = T_WATER;
      } else tiles[idx] = T_GRASS;
      if (tiles[idx] !== T_WATER && tiles[idx] !== T_LAVA) {
        if (wx < 38 && wy >= 12 && wy <= 68) tiles[idx] = T_SNOW;
        else if (wx >= 54 && wx <= 108 && wy >= 120) tiles[idx] = T_SWAMP;
        else if (wx >= 116 && wy >= 116) tiles[idx] = T_ASTRAL;
      }
    }

    // Grand Village Central Plaza + Inner Ring Road + Outer Countryside Ring Road + 4 Cardinal Avenues!
    for (let y = VILLAGE_CY - 8; y <= VILLAGE_CY + 8; y++) for (let x = VILLAGE_CX - 8; x <= VILLAGE_CX + 8; x++) {
      if (dist(x, y, VILLAGE_CX, VILLAGE_CY) <= 7.4) setTile(x, y, T_PLAZA);
    }
    // Inner Village Ring Road (radius ~18 tiles) + Secondary Pocket Plazas at N/S/E/W village squares
    for (let y = VILLAGE_CY - 22; y <= VILLAGE_CY + 22; y++) for (let x = VILLAGE_CX - 22; x <= VILLAGE_CX + 22; x++) {
      const dr = dist(x, y, VILLAGE_CX, VILLAGE_CY);
      if (dr >= 16.4 && dr <= 19.2) setTile(x, y, T_ROAD);
    }
    for (const [qx, qy] of [[VILLAGE_CX, VILLAGE_CY - 18], [VILLAGE_CX, VILLAGE_CY + 18], [VILLAGE_CX - 18, VILLAGE_CY], [VILLAGE_CX + 18, VILLAGE_CY]]) {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.4) setTile(qx + dx, qy + dy, T_PLAZA);
      }
    }
    // Outer Expanded Village Countryside Ring Road (radius ~66 tiles) + 4 Crossroads Plazas
    for (let y = VILLAGE_CY - 70; y <= VILLAGE_CY + 70; y++) for (let x = VILLAGE_CX - 70; x <= VILLAGE_CX + 70; x++) {
      const dr = dist(x, y, VILLAGE_CX, VILLAGE_CY);
      if (dr >= 64.7 && dr <= 67.3) setTile(x, y, T_ROAD);
    }
    for (const [qx, qy] of [[VILLAGE_CX, VILLAGE_CY - 66], [VILLAGE_CX, VILLAGE_CY + 66], [VILLAGE_CX - 66, VILLAGE_CY], [VILLAGE_CX + 66, VILLAGE_CY]]) {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.5) setTile(qx + dx, qy + dy, T_PLAZA);
      }
    }
    // Straight wide Village Cardinal Roads from Central Plaza all the way to the 4 Outer Village Gates (radius 100)
    for (let d = -100; d <= 100; d++) {
      for (let w = -1; w <= 1; w++) {
        if (getTile(VILLAGE_CX + d, VILLAGE_CY + w) !== T_PLAZA) setTile(VILLAGE_CX + d, VILLAGE_CY + w, T_ROAD);
        if (getTile(VILLAGE_CX + w, VILLAGE_CY + d) !== T_PLAZA) setTile(VILLAGE_CX + w, VILLAGE_CY + d, T_ROAD);
      }
    }
    // Diagonal cobblestone footpaths linking inner plaza across the 3x village countryside to outer biome exits
    carveRoad(VILLAGE_CX - 6, VILLAGE_CY - 6, VILLAGE_CX - 72, VILLAGE_CY - 72, 0);
    carveRoad(VILLAGE_CX + 6, VILLAGE_CY - 6, VILLAGE_CX + 72, VILLAGE_CY - 72, 0);
    carveRoad(VILLAGE_CX - 6, VILLAGE_CY + 6, VILLAGE_CX - 72, VILLAGE_CY + 72, 0);
    carveRoad(VILLAGE_CX + 6, VILLAGE_CY + 6, VILLAGE_CX + 72, VILLAGE_CY + 72, 0);

    for (let y = bossTy - 12; y <= bossTy + 12; y++) for (let x = bossTx - 12; x <= bossTx + 12; x++) { const d = dist(x, y, bossTx, bossTy); if (d <= 10.5) setTile(x, y, d < 8.2 ? T_STONE : T_BASALT); }
    const [lakeIx, lakeIy] = P(34, 122);
    for (let y = lakeIy - 8; y <= lakeIy + 8; y++) for (let x = lakeIx - 8; x <= lakeIx + 8; x++) { const d = dist(x, y, lakeIx, lakeIy); if (d <= 6.5) setTile(x, y, d <= 4.5 ? T_PLAZA : T_SAND); }

    const carveP = (ax, ay, bx, by, w = 1) => { const [x0, y0] = P(ax, ay), [x1, y1] = P(bx, by); carveRoad(x0, y0, x1, y1, w); };
    const bridgeP = (ax, ay, bx, by) => { const [x0, y0] = P(ax, ay), [x1, y1] = P(bx, by); carveBridgeLine(x0, y0, x1, y1); };
    { const [fx, fy] = P(30, 30), [vx, vy] = P(130, 28), [dx, dy] = P(130, 130), [lx, ly] = P(34, 122);
      carveRoad(VILLAGE_CX - 72, VILLAGE_CY - 72, fx, fy, 1);
      carveRoad(VILLAGE_CX + 72, VILLAGE_CY - 72, vx, vy, 1);
      carveRoad(VILLAGE_CX + 72, VILLAGE_CY + 72, dx, dy, 1);
      carveRoad(VILLAGE_CX - 72, VILLAGE_CY + 72, lx, ly, 1);
    }
    carveP(30, 30, 80, 28, 0); carveP(130, 130, 130, 52, 0);
    bridgeP(34, 122, 52, 136); bridgeP(34, 122, 22, 106); bridgeP(34, 122, 44, 104);
    // Connecting bridges/roads to outer biomes (preserved unchanged beyond 3x Village Rimbun!)
    { const [bx, by] = P(154, 78); carveRoad(VILLAGE_CX + 100, VILLAGE_CY, bx, by, 1); }
    carveP(154, 78, 196, 84, 1);  // East -> Pulau Bali (Pura Agung)
    carveP(154, 114, 210, 118, 1);// Southeast -> Pantai Bali
    carveP(196, 84, 196, 44, 0);  // Inside Bali -> Sawah & Altar utara
    { const [sx, sy] = P(80, 154); carveRoad(VILLAGE_CX, VILLAGE_CY + 100, sx, sy, 1); }
    carveP(80, 154, 80, 186, 1);  // South -> Negeri Sakura
    carveP(52, 186, 108, 204, 0); // Inside Sakura -> Altar Sakura
    carveP(150, 156, 176, 178, 1);// Astral -> Ngarai Kristal
    carveP(196, 126, 196, 176, 1);// Bali -> Ngarai Kristal
    carveP(132, 192, 176, 192, 1);// Sakura -> Ngarai Kristal
    carveP(176, 178, 224, 222, 1);// Crystal -> Arena Multiverse Lv.1000
    // Connecting bridges/roads to the 3 Outer Realms (Bawah Laut, Galaksi, Istana Naga)!
    carveP(226, 84, 262, 56, 1);  // Bali -> Bawah Laut
    carveP(262, 56, 292, 78, 1);
    carveP(262, 56, 268, 128, 1);
    carveP(268, 128, 296, 158, 1);// Bawah Laut -> Penguasa Bawah Laut Lv.1200
    carveP(80, 226, 58, 268, 1);  // Sakura -> Galaksi
    carveP(58, 268, 118, 274, 1);
    carveP(118, 274, 156, 296, 1);// Galaksi -> Kaisar Galaksi Lv.1400
    carveP(226, 222, 256, 256, 1);// Crystal -> Istana Naga
    carveP(256, 256, 292, 258, 1);
    carveP(256, 256, 258, 294, 1);
    carveP(292, 258, 296, 296, 1);// Istana Naga -> Maharaja Naga Lv.1600
    carveP(258, 294, 296, 296, 1);

    // === 3 SCENIC MEANDERING RIVERS (Highlands -> Village Outskirts -> Lake / Sea) ===
    // Carved AFTER roads so crossings become crisp T_BRIDGE + 3D Arched Bridges, and BEFORE houses so houses never overlap rivers!
    const riverPaths = [];
    {
      const sampleSpline = (pts, segSteps = 44) => {
        const out = [];
        for (let i = 0; i < pts.length - 1; i++) {
          const p0 = pts[Math.max(0, i - 1)];
          const p1 = pts[i];
          const p2 = pts[i + 1];
          const p3 = pts[Math.min(pts.length - 1, i + 2)];
          for (let s = 0; s < segSteps; s++) {
            const t = s / segSteps, t2 = t * t, t3 = t2 * t;
            const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
            const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
            out.push([x, y]);
          }
        }
        out.push(pts[pts.length - 1]);
        return out;
      };

      const r1Pts = [
        P(46, 20), P(58, 42),
        [VILLAGE_CX - 54, VILLAGE_CY - 62],
        [VILLAGE_CX - 48, VILLAGE_CY - 16],
        [VILLAGE_CX - 52, VILLAGE_CY + 24],
        [VILLAGE_CX - 44, VILLAGE_CY + 68],
        [VILLAGE_CX - 62, VILLAGE_CY + 94],
        P(48, 108),
      ];
      const r2Pts = [
        P(116, 22), P(104, 46),
        [VILLAGE_CX + 52, VILLAGE_CY - 60],
        [VILLAGE_CX + 56, VILLAGE_CY - 14],
        [VILLAGE_CX + 50, VILLAGE_CY + 28],
        [VILLAGE_CX + 46, VILLAGE_CY + 72],
        [VILLAGE_CX + 20, VILLAGE_CY + 106],
        P(78, 194),
      ];
      const r3Pts = [
        P(188, 28), P(200, 48), P(207, 74), P(210, 96), P(214, 114),
      ];
      const specs = [
        { name: 'west', pts: sampleSpline(r1Pts, 42), halfW: 1.75, startH: 4.8, endH: -0.22 },
        { name: 'east', pts: sampleSpline(r2Pts, 42), halfW: 1.75, startH: 5.4, endH: -0.22 },
        { name: 'bali', pts: sampleSpline(r3Pts, 34), halfW: 1.45, startH: 4.4, endH: -0.22 },
      ];

      for (const sp of specs) {
        const pts = sp.pts;
        const carvedPts = [];
        for (let i = 0; i < pts.length; i++) {
          const [rx, ry] = pts[i];
          const nx = pts[Math.min(pts.length - 1, i + 1)][0] - pts[Math.max(0, i - 1)][0];
          const ny = pts[Math.min(pts.length - 1, i + 1)][1] - pts[Math.max(0, i - 1)][1];
          const nl = Math.hypot(nx, ny) || 1;
          const fx = Math.round((nx / nl) * 100), fy = Math.round((ny / nl) * 100);
          const frac = i / Math.max(1, pts.length - 1);
          // Smooth downhill profile with a dramatic Highland->Valley Waterfall cascade right at frac ~ 0.20..0.24!
          let wh;
          if (frac < 0.20) wh = lerp(sp.startH, sp.startH - 0.7, frac / 0.20);
          else if (frac < 0.25) wh = lerp(sp.startH - 0.7, 1.45, (frac - 0.20) / 0.05);
          else wh = lerp(1.45, sp.endH, (frac - 0.25) / 0.75);
          carvedPts.push({ x: rx, y: ry, fx: nx / nl, fy: ny / nl, wh, frac });

          // Keep safe clearance from Core Village (r <= 38)
          if (dist(rx, ry, VILLAGE_CX, VILLAGE_CY) < VILLAGE_CORE_SAFE_R + 3) continue;
          const rad = Math.ceil(sp.halfW + 1.4);
          for (let dy = -rad; dy <= rad; dy++) {
            for (let dx = -rad; dx <= rad; dx++) {
              const tx = Math.round(rx) + dx, ty = Math.round(ry) + dy;
              if (tx <= 5 || ty <= 5 || tx >= MAP_W - 6 || ty >= MAP_H - 6) continue;
              const d = Math.hypot(tx - rx, ty - ry);
              if (d > sp.halfW + 1.1) continue;
              const idx = ty * MAP_W + tx;
              const cur = tiles[idx];
              if (cur === T_LAVA) continue;
              if (cur === T_ROAD || cur === T_PLAZA || cur === T_BRIDGE) {
                if (d <= sp.halfW + 0.55) {
                  tiles[idx] = T_BRIDGE;
                  if (riverMask[idx] === 0) {
                    riverMask[idx] = 2;
                    riverWaterH[idx] = wh;
                    riverFlowX[idx] = fx; riverFlowY[idx] = fy;
                  }
                  // Record deduplicated 3D Arched Bridge aligned cleanly with the actual road direction!
                  const bx = (tx + 0.5) * TILE, by = (ty + 0.5) * TILE;
                  if (d < 0.9 && !bridges.some(b => dist(b.x, b.y, bx, by) < 7.5 * TILE)) {
                    // Measure actual road direction (E-W vs N-S vs diagonal) from surrounding road tiles!
                    let rdx = 0, rdy = 0;
                    for (let ry2 = -4; ry2 <= 4; ry2++) for (let rx2 = -4; rx2 <= 4; rx2++) {
                      const rt = getTile(tx + rx2, ty + ry2);
                      if (rt === T_ROAD || rt === T_PLAZA) {
                        const dot = rx2 * (-ny / nl) + ry2 * (nx / nl);
                        const sgn = dot >= 0 ? 1 : -1;
                        rdx += rx2 * sgn; rdy += ry2 * sgn;
                      }
                    }
                    const rlen = Math.hypot(rdx, rdy);
                    const roadRot = rlen > 1.5 ? Math.atan2(rdx / rlen, rdy / rlen) : (Math.atan2(nx / nl, ny / nl) + Math.PI / 2);
                    bridges.push({ x: bx, y: by, tx, ty, rot: roadRot, waterH: wh, len: Math.max(4.8, sp.halfW * 2 + 2.6) });
                  }
                }
                continue;
              }
              if (d <= sp.halfW * 0.72) {
                tiles[idx] = T_WATER;
                riverMask[idx] = 2;
                riverWaterH[idx] = wh;
                riverFlowX[idx] = fx; riverFlowY[idx] = fy;
              } else if (d <= sp.halfW + 0.55 && cur !== T_WATER && cur !== T_TROPICAL_WATER) {
                tiles[idx] = T_SHALLOW;
                if (riverMask[idx] < 1) {
                  riverMask[idx] = 1;
                  riverWaterH[idx] = wh;
                  riverFlowX[idx] = fx; riverFlowY[idx] = fy;
                }
              }
            }
          }
        }
        riverPaths.push({ name: sp.name, pts: carvedPts, halfW: sp.halfW });
      }
    }

    // Core Village Plaza Houses (4 distinct architectural styles right around Central Plaza!)
    const VOFF = VILLAGE_PAD; // +68 tile shift for core town around (168, 168)
    houses = [
      { x: (90.8 + VOFF) * TILE, y: (92.2 + VOFF) * TILE, w: 3.1 * TILE, h: 2.3 * TILE, bw: 3.1 * TILE, bd: 2.3 * TILE, rot: 0, style: 'cottage', biome: 'village', roof: '#b45309', wall: '#efe4d0', accent: '#f59e0b', safeR: 320 },
      { x: (106.4 + VOFF) * TILE, y: (92.4 + VOFF) * TILE, w: 3.2 * TILE, h: 2.4 * TILE, bw: 3.2 * TILE, bd: 2.4 * TILE, rot: 0, style: 'cabin', biome: 'village', roof: '#7c2d12', wall: '#9a5b2c', accent: '#fbbf24', safeR: 320 },
      { x: (91.0 + VOFF) * TILE, y: (105.6 + VOFF) * TILE, w: 3.1 * TILE, h: 2.4 * TILE, bw: 3.1 * TILE, bd: 2.4 * TILE, rot: Math.PI, style: 'minka', biome: 'village', roof: '#166534', wall: '#f4efe6', accent: '#4ade80', safeR: 320 },
      { x: (106.5 + VOFF) * TILE, y: (105.4 + VOFF) * TILE, w: 3.0 * TILE, h: 2.3 * TILE, bw: 3.0 * TILE, bd: 2.3 * TILE, rot: Math.PI, style: 'stilt', biome: 'village', roof: '#1d4ed8', wall: '#e2d4bc', accent: '#38bdf8', safeR: 320 },
    ];
    // 16 Core Village Neighborhood Buildings + 22 Widely-Spaced Outer Village Countryside Houses!
    {
      const vrng = mulberry32(20261230);
      const VILLAGE_STYLES = [
        { style: 'cottage',       roof: '#b45309', wall: '#efe4d0', accent: '#f59e0b', w: 3.0, d: 2.3 },
        { style: 'cabin',         roof: '#78350f', wall: '#9a5b2c', accent: '#fde047', w: 3.1, d: 2.4 },
        { style: 'stilt',         roof: '#0f766e', wall: '#d6c19e', accent: '#5eead4', w: 3.0, d: 2.4 },
        { style: 'nordic',        roof: '#1e3a8a', wall: '#8c5327', accent: '#7dd3fc', w: 3.2, d: 2.5 },
        { style: 'minka',         roof: '#334155', wall: '#f8fafc', accent: '#f472b6', w: 3.2, d: 2.4 },
        { style: 'bali_pavilion', roof: '#44403c', wall: '#c2410c', accent: '#facc15', w: 3.1, d: 2.5 },
        { style: 'adobe',         roof: '#9a3412', wall: '#e7c697', accent: '#fb923c', w: 3.0, d: 2.4 },
        { style: 'cottage',       roof: '#15803d', wall: '#f3ead8', accent: '#4ade80', w: 2.9, d: 2.2 },
        { style: 'cottage',       roof: '#991b1b', wall: '#efe4d0', accent: '#fbbf24', w: 3.1, d: 2.3 },
        { style: 'cabin',         roof: '#365314', wall: '#7c4a24', accent: '#bef264', w: 3.0, d: 2.3 },
      ];
      const vSlots = [
        // Inner-mid ring (between central plaza & inner ring road)
        [87, 88], [111, 88], [87, 111], [111, 111],
        // Core town districts (N, S, E, W quadrants inside safe core r <= 34)
        [91, 74], [107, 74], [91, 124], [107, 124],
        [74, 91], [74, 107], [124, 91], [124, 107],
        // Corner garden estates inside core Village Rimbun
        [80, 80], [119, 80], [80, 119], [119, 119],
      ];
      for (let i = 0; i < vSlots.length; i++) {
        const [bx, by] = vSlots[i];
        const jx = (vrng() - 0.5) * 1.4, jy = (vrng() - 0.5) * 1.4;
        const tx = bx + VOFF + jx, ty = by + VOFF + jy;
        const v = VILLAGE_STYLES[(i + Math.floor(vrng() * 3)) % VILLAGE_STYLES.length];
        const angToCenter = Math.atan2(VILLAGE_CX - tx, VILLAGE_CY - ty);
        const rot = Math.round(angToCenter / (Math.PI / 2)) * (Math.PI / 2);
        const isSide = Math.abs(Math.sin(rot)) > 0.5;
        const bw = v.w * TILE, bd = v.d * TILE;
        const w = isSide ? bd : bw, h = isSide ? bw : bd;
        const hx = tx * TILE - w / 2, hy = ty * TILE - h / 2;
        houses.push({
          x: hx, y: hy, w, h, bw, bd, rot,
          style: v.style, biome: 'village',
          roof: v.roof, wall: v.wall, accent: v.accent, safeR: 320,
        });
      }
      for (const h of houses) { h.cx = h.x + h.w / 2; h.cy = h.y + h.h / 2; }

      // === 22 WIDELY-SPACED OUTER VILLAGE COUNTRYSIDE HOUSES (r = 46..92, min 24+ tiles apart!) ===
      // Intentionally spaced far apart with compact safeR=200 so wild monsters roam freely in open meadows between houses!
      const orng = mulberry32(20261231);
      const isCleanOuterVillageSpot = (tx, ty) => {
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
          const t = getTile(Math.round(tx) + dx, Math.round(ty) + dy);
          if (t === T_ROAD || t === T_PLAZA || t === T_SHALLOW || t === T_WATER || t === T_BRIDGE) return false;
        }
        return true;
      };
      const outerRings = [
        { count: 8,  rMin: 48, rMax: 56, angOff: 0.36 },
        { count: 14, rMin: 77, rMax: 89, angOff: 0.14 },
      ];
      let outerIdx = 0;
      for (const ring of outerRings) {
        for (let i = 0; i < ring.count; i++) {
          const baseAng = ring.angOff + (i / ring.count) * Math.PI * 2;
          let placed = false;
          for (let attempt = 0; attempt < 18 && !placed; attempt++) {
            const ang = baseAng + (orng() - 0.5) * 0.24;
            const rad = ring.rMin + orng() * (ring.rMax - ring.rMin);
            const tx = VILLAGE_CX + Math.cos(ang) * rad;
            const ty = VILLAGE_CY + Math.sin(ang) * rad;
            if (!isCleanOuterVillageSpot(tx, ty)) continue;
            const v = VILLAGE_STYLES[(outerIdx * 3 + Math.floor(orng() * VILLAGE_STYLES.length)) % VILLAGE_STYLES.length];
            const rot = Math.round(Math.atan2(VILLAGE_CX - tx, VILLAGE_CY - ty) / (Math.PI / 2)) * (Math.PI / 2);
            const isSide = Math.abs(Math.sin(rot)) > 0.5;
            const bw = v.w * TILE, bd = v.d * TILE;
            const w = isSide ? bd : bw, h = isSide ? bw : bd;
            const hx = tx * TILE - w / 2, hy = ty * TILE - h / 2;
            const cx = hx + w / 2, cy = hy + h / 2;
            let tooClose = false;
            for (const oh of houses) {
              if (dist(cx, cy, oh.cx, oh.cy) < 23.5 * TILE) { tooClose = true; break; }
            }
            if (tooClose) continue;
            houses.push({
              x: hx, y: hy, w, h, bw, bd, cx, cy, rot,
              style: v.style, biome: 'village', outerVillage: true,
              roof: v.roof, wall: v.wall, accent: v.accent,
              safeR: 200, // Compact porch sanctuary (~3.1 tiles) so monsters roam freely in open village fields!
            });
            outerIdx++;
            placed = true;
          }
        }
      }
    }
    for (const h of houses) { h.cx = h.x + h.w / 2; h.cy = h.y + h.h / 2; }
    const campP = (x320, y320) => { const [nx, ny] = PF(x320, y320); return { x: nx * TILE, y: ny * TILE }; };
    campfires = [
      // 3 Core Village Campfires
      { x: (VILLAGE_CX + 0.5) * TILE, y: (VILLAGE_CY - 3.6) * TILE },
      { x: (VILLAGE_CX + 0.5) * TILE, y: (VILLAGE_CY + 18.5) * TILE },
      { x: (VILLAGE_CX - 17.5) * TILE, y: (VILLAGE_CY + 0.5) * TILE },
      // 4 Outer Expanded Village Crossroads Campfires (rest & heal spots among outer village meadows!)
      { x: (VILLAGE_CX + 3.0) * TILE, y: (VILLAGE_CY - 66.0) * TILE },
      { x: (VILLAGE_CX - 3.0) * TILE, y: (VILLAGE_CY + 66.0) * TILE },
      { x: (VILLAGE_CX - 66.0) * TILE, y: (VILLAGE_CY + 3.0) * TILE },
      { x: (VILLAGE_CX + 66.0) * TILE, y: (VILLAGE_CY - 3.0) * TILE },
      // 9 Outer Biome Campfires (exact mapped coordinates!)
      campP(36.5, 36.5), campP(112.5, 119.5), campP(110.5, 42.5),
      campP(52.5, 98.5), campP(122.5, 92.5), campP(196.5, 92.5),
      campP(214.5, 98.5), campP(78.5, 184.5), campP(188.5, 186.5),
    ];
    npcs = [
      // 4 Core Village Plaza Functional NPCs (gentle small wander near their posts)
      {
        id: 'elder', name: 'Tetua Raka', x: (VILLAGE_CX - 2.4) * TILE, y: (VILLAGE_CY - 1.2) * TILE, homeX: (VILLAGE_CX - 2.4) * TILE, homeY: (VILLAGE_CY - 1.2) * TILE, roamR: 85,
        cloak: '#1e3a8a', hat: '#e2e8f0',
        dialogue: () => 'Selamat datang di Desa Rimbun yang kini 3× lebih luas (diameter 204 tile di peta 536×536)! Pusat desa 100% aman, sementara di pinggiran desa rumah-rumah berjauhan dan dihuni monster liar!'
      },
      {
        id: 'smith', name: 'Pandai Besi Bima', x: (VILLAGE_CX + 3.8) * TILE, y: (VILLAGE_CY - 1.0) * TILE, homeX: (VILLAGE_CX + 3.8) * TILE, homeY: (VILLAGE_CY - 1.0) * TILE, roamR: 70,
        cloak: '#7c2d12', hat: '#44403c',
        actionLabel: 'Buka Tempa & Rakit', actionType: 'forge',
        dialogue: () => 'Kumpulkan Bilah, Gagang & Permata dari monster lalu buka tab "Rakit Senjata" untuk menciptakan senjatamu sendiri!'
      },
      {
        id: 'scout', name: 'Pengelana Sari', x: (VILLAGE_CX + 1.2) * TILE, y: (VILLAGE_CY + 3.4) * TILE, homeX: (VILLAGE_CX + 1.2) * TILE, homeY: (VILLAGE_CY + 3.4) * TILE, roamR: 95,
        cloak: '#065f46', hat: '#f59e0b',
        actionLabel: 'Buka Tas', actionType: 'bag',
        dialogue: () => 'Di wilayah perluasan desa bagian luar ada Slime, Babi Hutan, dan Serigala berkeliaran di antara rumah-rumah warga. Cocok banget buat latihan!'
      },
      {
        id: 'merchant', name: 'Pedagang Arya', x: (VILLAGE_CX - 2.4) * TILE, y: (VILLAGE_CY + 3.2) * TILE, homeX: (VILLAGE_CX - 2.4) * TILE, homeY: (VILLAGE_CY + 3.2) * TILE, roamR: 75,
        cloak: '#7e22ce', hat: '#fde047',
        actionLabel: 'Buka Toko', actionType: 'shop',
        dialogue: () => 'Selamat datang di Toko Verdantia! Aku jual senjata, perisai, zirah, bahan bangunan istana, dan gulungan summon!'
      },
      // 8 Friendly Roaming Villagers strolling around their core neighborhood houses
      {
        id: 'v_farmer', name: 'Pak Joko', role: 'farmer', x: (VILLAGE_CX - 8.5) * TILE, y: (VILLAGE_CY - 21.5) * TILE, homeX: (VILLAGE_CX - 8.5) * TILE, homeY: (VILLAGE_CY - 21.5) * TILE, roamR: 220,
        cloak: '#15803d', hairColor: '#451a03',
        dialogue: () => 'Pagi yang cerah! Sekarang wilayah desa kita 3× lipat lebih luas sampai jalan lingkar luar sana.'
      },
      {
        id: 'v_florist', name: 'Ibu Maya', role: 'florist', x: (VILLAGE_CX + 7.5) * TILE, y: (VILLAGE_CY - 21.5) * TILE, homeX: (VILLAGE_CX + 7.5) * TILE, homeY: (VILLAGE_CY - 21.5) * TILE, roamR: 210,
        cloak: '#db2777', hairColor: '#292524',
        dialogue: () => 'Bunga-bunga di taman utara sedang mekar indah! Coba sesekali duduk santai di bangku taman saat senja.'
      },
      {
        id: 'v_tailor', name: 'Mbak Tari', role: 'tailor', x: (VILLAGE_CX + 21.0) * TILE, y: (VILLAGE_CY - 5.5) * TILE, homeX: (VILLAGE_CX + 21.0) * TILE, homeY: (VILLAGE_CY - 5.5) * TILE, roamR: 210,
        cloak: '#9333ea', hairColor: '#1e293b',
        actionLabel: 'Buka Lemari Kostum', actionType: 'costume',
        dialogue: () => 'Suka gonta-ganti gaya? Ada 380 pakaian modular tersebar di seluruh dunia — dari topi caping sampai sayap naga!'
      },
      {
        id: 'v_carpenter', name: 'Kang Dedi', role: 'carpenter', x: (VILLAGE_CX - 22.0) * TILE, y: (VILLAGE_CY - 5.5) * TILE, homeX: (VILLAGE_CX - 22.0) * TILE, homeY: (VILLAGE_CY - 5.5) * TILE, roamR: 215,
        cloak: '#b45309', hairColor: '#3f2314',
        dialogue: () => 'Rumah-rumah di pinggiran desa kubangun berjauhan supaya padang rumputnya tetap lega dan alami!'
      },
      {
        id: 'v_herbalist', name: 'Nenek Rini', role: 'herbalist', x: (VILLAGE_CX - 22.0) * TILE, y: (VILLAGE_CY + 9.5) * TILE, homeX: (VILLAGE_CX - 22.0) * TILE, homeY: (VILLAGE_CY + 9.5) * TILE, roamR: 195,
        cloak: '#0f766e', hairColor: '#cbd5e1',
        dialogue: () => 'Jangan lupa panen berry dan bawa ramuan sebelum menjelajah pinggiran desa dan gerbang luar, ya Nak!'
      },
      {
        id: 'v_petlover', name: 'Adik Lani', role: 'petlover', x: (VILLAGE_CX + 21.0) * TILE, y: (VILLAGE_CY + 9.5) * TILE, homeX: (VILLAGE_CX + 21.0) * TILE, homeY: (VILLAGE_CY + 9.5) * TILE, roamR: 225,
        cloak: '#0284c7', hairColor: '#5c2d16',
        actionLabel: 'Lihat Companion Pet', actionType: 'pet',
        dialogue: () => 'Katanya kalau punya 15 kostum bisa dapat Peri Cahaya, dan kalau kalahkan 5 Boss bisa dapat Phoenix Mini!'
      },
      {
        id: 'v_guard', name: 'Penjaga Bagus', role: 'guard', x: (VILLAGE_CX + 0.5) * TILE, y: (VILLAGE_CY + 20.5) * TILE, homeX: (VILLAGE_CX + 0.5) * TILE, homeY: (VILLAGE_CY + 20.5) * TILE, roamR: 230,
        cloak: '#dc2626', hairColor: '#1e293b',
        dialogue: () => 'Pusat Desa Rimbun 100% aman dari monster. Di luar lingkaran inti ada ladang luas desa — kalau kewalahan, berlindunglah di dekat rumah warga!'
      },
      {
        id: 'v_storyteller', name: 'Kakek Surya', role: 'storyteller', x: (VILLAGE_CX - 7.5) * TILE, y: (VILLAGE_CY + 20.0) * TILE, homeX: (VILLAGE_CX - 7.5) * TILE, homeY: (VILLAGE_CY + 20.0) * TILE, roamR: 190,
        cloak: '#d97706', hairColor: '#e2e8f0', beard: true,
        dialogue: () => 'Desa Rimbun kini membentang 3× lebih luas di peta 536×536, sementara seluruh benua luar dari Bali hingga Istana Naga tetap utuh menanti!'
      },
      // 4 Outer Village Crossroads Scouts (stationed at the 4 scenic countryside crossroads r=66!)
      {
        id: 'v_scout_n', name: 'Ronda Utara Dimas', role: 'guard', x: (VILLAGE_CX - 2.6) * TILE, y: (VILLAGE_CY - 66.0) * TILE, homeX: (VILLAGE_CX - 2.6) * TILE, homeY: (VILLAGE_CY - 66.0) * TILE, roamR: 130,
        cloak: '#047857', hairColor: '#1e293b',
        dialogue: () => 'Hati-hati di padang desa utara! Rumah warga sengaja berjauhan jadi Slime, Babi Hutan & Serigala sering berkeliaran di sini.'
      },
      {
        id: 'v_scout_s', name: 'Ronda Selatan Wulan', role: 'guard', x: (VILLAGE_CX + 2.6) * TILE, y: (VILLAGE_CY + 66.0) * TILE, homeX: (VILLAGE_CX + 2.6) * TILE, homeY: (VILLAGE_CY + 66.0) * TILE, roamR: 130,
        cloak: '#be185d', hairColor: '#292524',
        dialogue: () => 'Terus ke selatan melewati Gerbang Selatan Desa Rimbun untuk menuju Rawa Beracun dan Negeri Sakura!'
      },
      {
        id: 'v_scout_w', name: 'Ronda Barat Bayu', role: 'guard', x: (VILLAGE_CX - 66.0) * TILE, y: (VILLAGE_CY - 2.6) * TILE, homeX: (VILLAGE_CX - 66.0) * TILE, homeY: (VILLAGE_CY - 2.6) * TILE, roamR: 130,
        cloak: '#0369a1', hairColor: '#451a03',
        dialogue: () => 'Kalau kelelahan lawan monster di pinggiran desa, istirahatlah di api unggun perempatan atau di teras rumah terdekat!'
      },
      {
        id: 'v_scout_e', name: 'Ronda Timur Rina', role: 'guard', x: (VILLAGE_CX + 66.0) * TILE, y: (VILLAGE_CY + 2.6) * TILE, homeX: (VILLAGE_CX + 66.0) * TILE, homeY: (VILLAGE_CY + 2.6) * TILE, roamR: 130,
        cloak: '#b45309', hairColor: '#1e293b',
        dialogue: () => 'Jalan timur ini membawa petualang melewati gerbang desa menuju Puncak Vulkanik, Gurun, dan Pulau Bali Tropis!'
      },
    ];
    bossAltars = BOSS_ALTAR_SPECS.map(a => {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.3) setTile(a.tx + dx, a.ty + dy, T_PLAZA);
      }
      return Object.assign({}, a, { x: (a.tx + 0.5) * TILE, y: (a.ty + 0.5) * TILE, cd: 0 });
    });
    const shrineP = (id, name, x320, y320, color) => {
      const [sx, sy] = P(x320, y320);
      return { id, name, x: (sx + 0.5) * TILE, y: (sy + 0.5) * TILE, color, active: false };
    };
    shrines = [
      shrineP(0, 'Kuil Hutan', 30, 30, '#22c55e'),
      shrineP(1, 'Kuil Surya', 130, 130, '#facc15'),
      shrineP(2, 'Kuil Air',   34, 122, '#38bdf8'),
      shrineP(3, 'Kuil Api',   120, 40, '#f97316'),
    ];
    shrines.forEach(s => { const sx = Math.floor(s.x / TILE), sy = Math.floor(s.y / TILE); for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.hypot(dx, dy) <= 2.3) setTile(sx + dx, sy + dy, T_PLAZA); });

    // 42 Treasure Chests (36 existing across outer biomes + 6 new countryside chests in 3x Village Rimbun!)
    const chestP = (x320, y320, coins, ore, potions) => { const [cx, cy] = P(x320, y320); return [cx, cy, coins, ore, potions]; };
    const chestSpecs = [
      chestP(54,52,40,2,1), chestP(38,44,50,3,1), chestP(20,38,65,3,1), chestP(48,14,75,4,1), chestP(18,18,90,4,2), chestP(64,22,55,2,1),
      chestP(106,106,45,2,1), chestP(118,108,60,3,1), chestP(142,96,80,4,1), chestP(126,144,95,5,2), chestP(102,140,70,3,1), chestP(144,122,85,4,2),
      chestP(52,136,75,4,1), chestP(22,106,75,4,1), chestP(44,104,65,3,1), chestP(62,118,50,2,1), chestP(16,138,100,5,2), chestP(56,148,70,3,1),
      chestP(96,52,60,4,1), chestP(106,28,90,5,2), chestP(146,44,105,6,2), chestP(112,12,115,6,2), chestP(148,18,130,7,2), [VILLAGE_CX, VILLAGE_CY - 32, 45, 2, 1],
      // 12 Treasure Chests in Bali, Sakura & Crystal!
      chestP(182,74,180,8,2), chestP(204,76,220,9,2), chestP(216,96,260,10,3), chestP(192,38,240,9,2),
      chestP(62,174,300,11,3), chestP(92,208,340,12,3), chestP(42,202,320,11,3), chestP(116,184,360,12,3),
      chestP(172,196,450,15,4), chestP(206,178,520,16,4), chestP(198,214,600,18,4), chestP(224,208,750,22,5),
      // 6 New Village Countryside Chests tucked inside the 3x expanded outer village!
      [VILLAGE_CX - 54, VILLAGE_CY - 26, 45, 2, 1],
      [VILLAGE_CX + 56, VILLAGE_CY - 32, 50, 2, 1],
      [VILLAGE_CX - 48, VILLAGE_CY + 58, 55, 3, 1],
      [VILLAGE_CX + 52, VILLAGE_CY + 54, 55, 3, 1],
      [VILLAGE_CX - 82, VILLAGE_CY + 14, 65, 3, 2],
      [VILLAGE_CX + 18, VILLAGE_CY - 84, 65, 3, 2],
    ];
    chestSpecs.forEach(([tx, ty, coins, ore, potions], idx) => {
      if (isSolidTile(getTile(tx, ty))) setTile(tx, ty, T_SAND);
      chests.push({ id: idx, x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE, coins, ore, potions, opened: false });
    });

    // === VARIED RANDOM HOUSES ACROSS EVERY BIOME / MAP (v15) ===
    // Uses its own deterministic PRNG so terrain & props stay 100% consistent across server & client.
    {
      const hrng = mulberry32(20261225);
      const BIOME_HOUSE_CFG = {
        meadow: {
          count: 4,
          variants: [
            { style: 'cottage', roof: '#b45309', wall: '#efe4d0', accent: '#f59e0b', w: 3.0, d: 2.3 },
            { style: 'cabin',   roof: '#78350f', wall: '#9a5b2c', accent: '#fde047', w: 3.1, d: 2.4 },
            { style: 'cottage', roof: '#15803d', wall: '#f1e7d6', accent: '#4ade80', w: 2.8, d: 2.2 },
            { style: 'stilt',   roof: '#a16207', wall: '#d6b383', accent: '#fbbf24', w: 2.9, d: 2.3 },
          ],
        },
        forest: {
          count: 6,
          variants: [
            { style: 'cabin',   roof: '#5c2d16', wall: '#8c5327', accent: '#fbbf24', w: 3.1, d: 2.4 },
            { style: 'cottage', roof: '#166534', wall: '#dfd3be', accent: '#4ade80', w: 3.0, d: 2.3 },
            { style: 'stilt',   roof: '#3f6212', wall: '#9c6639', accent: '#bef264', w: 2.9, d: 2.3 },
            { style: 'nordic',  roof: '#14532d', wall: '#7c4a24', accent: '#fde047', w: 3.2, d: 2.5 },
          ],
        },
        lake: {
          count: 5,
          variants: [
            { style: 'stilt',   roof: '#0369a1', wall: '#d6c19e', accent: '#38bdf8', w: 3.0, d: 2.4 },
            { style: 'cabin',   roof: '#0f766e', wall: '#9a6236', accent: '#5eead4', w: 2.9, d: 2.3 },
            { style: 'cottage', roof: '#1d4ed8', wall: '#e2e8f0', accent: '#7dd3fc', w: 3.0, d: 2.2 },
          ],
        },
        desert: {
          count: 5,
          variants: [
            { style: 'adobe',   roof: '#c2410c', wall: '#e7c697', accent: '#f59e0b', w: 3.2, d: 2.5 },
            { style: 'adobe',   roof: '#92400e', wall: '#d8b07b', accent: '#fde047', w: 2.9, d: 2.4 },
            { style: 'adobe',   roof: '#0f766e', wall: '#ebd3ae', accent: '#38bdf8', w: 3.1, d: 2.4 },
            { style: 'cottage', roof: '#b45309', wall: '#e5caa0', accent: '#fb923c', w: 2.8, d: 2.2 },
          ],
        },
        volcano: {
          count: 5,
          variants: [
            { style: 'obsidian_forge', roof: '#450a0a', wall: '#3f3f46', accent: '#f97316', w: 3.2, d: 2.5 },
            { style: 'obsidian_forge', roof: '#7c2d12', wall: '#27272a', accent: '#fb923c', w: 3.0, d: 2.4 },
            { style: 'adobe',          roof: '#991b1b', wall: '#57534e', accent: '#facc15', w: 2.9, d: 2.3 },
          ],
        },
        tundra: {
          count: 5,
          variants: [
            { style: 'nordic',  roof: '#e0f2fe', wall: '#7c4a24', accent: '#38bdf8', w: 3.2, d: 2.5 },
            { style: 'igloo',   roof: '#e0f2fe', wall: '#f0f9ff', accent: '#7dd3fc', w: 2.8, d: 2.8 },
            { style: 'cabin',   roof: '#bae6fd', wall: '#6d4c3d', accent: '#fde047', w: 3.0, d: 2.4 },
            { style: 'igloo',   roof: '#bae6fd', wall: '#e0f2fe', accent: '#fbbf24', w: 2.6, d: 2.6 },
          ],
        },
        swamp: {
          count: 5,
          variants: [
            { style: 'stilt',   roof: '#365314', wall: '#57534e', accent: '#a3e635', w: 3.0, d: 2.4 },
            { style: 'stilt',   roof: '#14532d', wall: '#6b4f35', accent: '#84cc16', w: 2.9, d: 2.3 },
            { style: 'cabin',   roof: '#3f6212', wall: '#4b5563', accent: '#bef264', w: 3.0, d: 2.3 },
          ],
        },
        astral: {
          count: 5,
          variants: [
            { style: 'crystal_sanctum', roof: '#6d28d9', wall: '#312e81', accent: '#e879f9', w: 3.1, d: 2.6 },
            { style: 'crystal_sanctum', roof: '#4c1d95', wall: '#1e1b4b', accent: '#c084fc', w: 2.9, d: 2.6 },
            { style: 'obsidian_forge',  roof: '#581c87', wall: '#3b0764', accent: '#a855f7', w: 3.0, d: 2.4 },
          ],
        },
        bali: {
          count: 6,
          variants: [
            { style: 'bali_pavilion', roof: '#292524', wall: '#b91c1c', accent: '#facc15', w: 3.2, d: 2.6 },
            { style: 'bali_pavilion', roof: '#44403c', wall: '#c2410c', accent: '#fde047', w: 3.0, d: 2.5 },
            { style: 'stilt',         roof: '#78350f', wall: '#d6b383', accent: '#f59e0b', w: 2.9, d: 2.3 },
            { style: 'cottage',       roof: '#9a3412', wall: '#f5e6cc', accent: '#fbbf24', w: 2.9, d: 2.3 },
          ],
        },
        sakura: {
          count: 6,
          variants: [
            { style: 'minka',         roof: '#334155', wall: '#f8fafc', accent: '#f472b6', w: 3.3, d: 2.5 },
            { style: 'minka',         roof: '#475569', wall: '#fdf2f8', accent: '#ef4444', w: 3.1, d: 2.4 },
            { style: 'minka',         roof: '#1e293b', wall: '#f1f5f9', accent: '#fb7185', w: 3.0, d: 2.4 },
            { style: 'bali_pavilion', roof: '#4c1d95', wall: '#fdf2f8', accent: '#f472b6', w: 2.9, d: 2.4 },
          ],
        },
        crystal: {
          count: 5,
          variants: [
            { style: 'crystal_sanctum', roof: '#0284c7', wall: '#1e3a8a', accent: '#22d3ee', w: 3.1, d: 2.7 },
            { style: 'crystal_sanctum', roof: '#7c3aed', wall: '#1e1b4b', accent: '#38bdf8', w: 3.0, d: 2.6 },
            { style: 'minka',           roof: '#0369a1', wall: '#e0f2fe', accent: '#67e8f9', w: 3.1, d: 2.4 },
          ],
        },
        undersea: {
          count: 5,
          variants: [
            { style: 'coral_dome',      roof: '#0d9488', wall: '#164e63', accent: '#22d3ee', w: 3.0, d: 3.0 },
            { style: 'coral_dome',      roof: '#9333ea', wall: '#155e75', accent: '#f472b6', w: 2.9, d: 2.9 },
            { style: 'crystal_sanctum', roof: '#0891b2', wall: '#0f766e', accent: '#5eead4', w: 3.0, d: 2.6 },
          ],
        },
        galaxy: {
          count: 5,
          variants: [
            { style: 'crystal_sanctum', roof: '#9333ea', wall: '#1e1b4b', accent: '#e879f9', w: 3.1, d: 2.7 },
            { style: 'coral_dome',      roof: '#4f46e5', wall: '#0f172a', accent: '#38bdf8', w: 3.0, d: 3.0 },
            { style: 'dragon_pavilion', roof: '#6d28d9', wall: '#1e1b4b', accent: '#fde047', w: 3.2, d: 2.6 },
          ],
        },
        dragon_palace: {
          count: 5,
          variants: [
            { style: 'dragon_pavilion', roof: '#991b1b', wall: '#450a0a', accent: '#facc15', w: 3.3, d: 2.6 },
            { style: 'dragon_pavilion', roof: '#b91c1c', wall: '#292524', accent: '#fbbf24', w: 3.2, d: 2.6 },
            { style: 'minka',           roof: '#7f1d1d', wall: '#f5e6cc', accent: '#f59e0b', w: 3.1, d: 2.4 },
          ],
        },
      };

      const isFlatWalkablePatch = (tx, ty) => {
        for (let dy = -1; dy <= 4; dy++) {
          for (let dx = -1; dx <= 4; dx++) {
            const t = getTile(tx + dx, ty + dy);
            if (isSolidTile(t) || t === T_ROAD || t === T_BRIDGE || t === T_PLAZA) return false;
          }
        }
        return true;
      };

      const byBiome = {};
      for (const b of Object.keys(BIOME_HOUSE_CFG)) byBiome[b] = [];
      // Sample candidate tiles on a 4-tile grid for fast deterministic scanning
      for (let ty = 14; ty < MAP_H - 18; ty += 4) {
        for (let tx = 14; tx < MAP_W - 18; tx += 4) {
          const b = getBiomeAtTile(tx + 1, ty + 1);
          if (!byBiome[b]) continue;
          if (dist(tx + 1.5, ty + 1.5, VILLAGE_CX, VILLAGE_CY) < VILLAGE_R + 4) continue;
          if (!isFlatWalkablePatch(tx, ty)) continue;
          const cx = (tx + 1.6) * TILE, cy = (ty + 1.4) * TILE;
          // Keep clear of Pura Agung avenue & iconic plaza centers (mapped from v30)
          const [ox, oy] = mapV31ToV30(tx, ty);
          if (ox >= S(182) && ox <= S(209) && oy >= S(70) && oy <= S(100)) continue;
          if (dist(cx, cy, BOSS_ARENA.cx, BOSS_ARENA.cy) < BOSS_ARENA.r + 7 * TILE) continue;
          let blocked = false;
          for (const ba of bossAltars) { if (dist(cx, cy, ba.x, ba.y) < 11.5 * TILE) { blocked = true; break; } }
          if (blocked) continue;
          for (const s of shrines) { if (dist(cx, cy, s.x, s.y) < 6.5 * TILE) { blocked = true; break; } }
          if (blocked) continue;
          for (const c of campfires) { if (dist(cx, cy, c.x, c.y) < 5.0 * TILE) { blocked = true; break; } }
          if (blocked) continue;
          for (const c of chests) { if (dist(cx, cy, c.x, c.y) < 4.0 * TILE) { blocked = true; break; } }
          if (blocked) continue;
          byBiome[b].push([tx, ty]);
        }
      }

      const rots = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
      for (const [b, cfg] of Object.entries(BIOME_HOUSE_CFG)) {
        const pool = byBiome[b];
        // Fisher-Yates shuffle with deterministic hrng
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(hrng() * (i + 1));
          const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
        }
        let placed = 0;
        const minGap = (b === 'tundra' || b === 'meadow') ? 9.5 * TILE : 13.0 * TILE;
        for (let i = 0; i < pool.length && placed < cfg.count; i++) {
          const [tx, ty] = pool[i];
          const v = cfg.variants[placed % cfg.variants.length];
          const rot = rots[Math.floor(hrng() * rots.length)];
          const isSide = Math.abs(Math.sin(rot)) > 0.5;
          const bw = v.w * TILE, bd = v.d * TILE;
          const w = isSide ? bd : bw, h = isSide ? bw : bd;
          const hx = (tx + 0.3) * TILE, hy = (ty + 0.3) * TILE;
          const cx = hx + w / 2, cy = hy + h / 2;
          // Space houses comfortably apart across the biome
          let tooClose = false;
          for (const oh of houses) {
            if (dist(cx, cy, oh.cx, oh.cy) < minGap) { tooClose = true; break; }
          }
          if (tooClose) continue;
          houses.push({
            x: hx, y: hy, w, h, bw, bd, cx, cy, rot,
            style: v.style, biome: b,
            roof: v.roof, wall: v.wall, accent: v.accent,
            safeR: 345, // Enemies cannot enter or approach within ~5.4 tiles of any house!
          });
          placed++;
        }
      }
    }

    // O(1) tile reservation mask (replaces 70M+ per-tile hypot loops -> 25x faster world generation on mobile!)
    const reservedTile = new Uint8Array(MAP_W * MAP_H);
    const markCircle = (cxPx, cyPx, rPx) => {
      const tx0 = Math.max(0, Math.floor((cxPx - rPx) / TILE)), tx1 = Math.min(MAP_W - 1, Math.ceil((cxPx + rPx) / TILE));
      const ty0 = Math.max(0, Math.floor((cyPx - rPx) / TILE)), ty1 = Math.min(MAP_H - 1, Math.ceil((cyPx + rPx) / TILE));
      const r2 = rPx * rPx;
      for (let ty = ty0; ty <= ty1; ty++) {
        const dy = (ty + 0.5) * TILE - cyPx;
        const dy2 = dy * dy;
        for (let tx = tx0; tx <= tx1; tx++) {
          const dx = (tx + 0.5) * TILE - cxPx;
          if (dx * dx + dy2 <= r2) reservedTile[ty * MAP_W + tx] = 1;
        }
      }
    };
    markCircle((VILLAGE_CX + 0.5) * TILE, (VILLAGE_CY + 0.5) * TILE, 6.8 * TILE);
    markCircle(BOSS_ARENA.cx, BOSS_ARENA.cy, BOSS_ARENA.r);
    for (const h of houses) {
      const pad = 54;
      const tx0 = Math.max(0, Math.floor((h.x - pad) / TILE)), tx1 = Math.min(MAP_W - 1, Math.floor((h.x + h.w + pad) / TILE));
      const ty0 = Math.max(0, Math.floor((h.y - pad) / TILE)), ty1 = Math.min(MAP_H - 1, Math.floor((h.y + h.h + pad) / TILE));
      for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) reservedTile[ty * MAP_W + tx] = 1;
    }
    for (const s of shrines) markCircle(s.x, s.y, 3.6 * TILE);
    for (const c of campfires) markCircle(c.x, c.y, 2.4 * TILE);
    for (const c of chests) markCircle(c.x, c.y, 1.8 * TILE);
    for (const n of npcs) markCircle(n.x, n.y, 2.2 * TILE);
    for (const ba of bossAltars) markCircle(ba.x, ba.y, 3.6 * TILE);

    // Giant-Tree spatial spacing mask (ensures towering 10-16m ancient trees stay cleanly off roads/houses & frame scenic glades!)
    const giantBlocked = new Uint8Array(MAP_W * MAP_H);
    const tryClaimGiantSpot = (tx, ty, minSep = 10) => {
      if (giantBlocked[ty * MAP_W + tx]) return false;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const nx = tx + dx, ny = ty + dy;
          if (nx < 3 || ny < 3 || nx >= MAP_W - 3 || ny >= MAP_H - 3) return false;
          const nidx = ny * MAP_W + nx;
          if (reservedTile[nidx]) return false;
          const nt = tiles[nidx];
          if (nt === T_ROAD || nt === T_PLAZA || nt === T_BRIDGE || nt === T_WATER || nt === T_TROPICAL_WATER || nt === T_LAVA || nt === T_SHALLOW) return false;
        }
      }
      const r2 = minSep * minSep;
      const x0 = Math.max(0, tx - minSep), x1 = Math.min(MAP_W - 1, tx + minSep);
      const y0 = Math.max(0, ty - minSep), y1 = Math.min(MAP_H - 1, ty + minSep);
      for (let ny = y0; ny <= y1; ny++) {
        const dy2 = (ny - ty) * (ny - ty);
        for (let nx = x0; nx <= x1; nx++) {
          if ((nx - tx) * (nx - tx) + dy2 <= r2) giantBlocked[ny * MAP_W + nx] = 1;
        }
      }
      return true;
    };

    for (let ty = 4; ty < MAP_H - 4; ty++) for (let tx = 4; tx < MAP_W - 4; tx++) {
      if (reservedTile[ty * MAP_W + tx]) continue;
      const t = getTile(tx, ty);
      if (t === T_WATER || t === T_TROPICAL_WATER || t === T_LAVA || t === T_ROAD || t === T_BRIDGE || t === T_PLAZA) continue;
      const wx = (tx + 0.25 + rng() * 0.5) * TILE, wy = (ty + 0.25 + rng() * 0.5) * TILE;
      const r = rng();
      if (t === T_FOREST) {
        if (r < 0.032 && tryClaimGiantSpot(tx, ty, 9)) {
          props.push({ type: rng() < 0.54 ? 'giant_pine' : 'great_oak', x: wx, y: wy, r: 28, hp: 6, maxHp: 6, shake: 0, respawn: 0 });
        } else if (r < 0.205) props.push({ type: rng() < 0.5 ? 'pine' : 'oak', x: wx, y: wy, r: 19, hp: 3, maxHp: 3, shake: 0, respawn: 0 });
        else if (r < 0.255) props.push({ type: 'berry', x: wx, y: wy, r: 15, hp: 2, maxHp: 2, shake: 0, respawn: 0 });
        else if (r < 0.282) props.push({ type: 'rock', x: wx, y: wy, r: 16, hp: 3, maxHp: 3, shake: 0, respawn: 0 });
        else if (r < 0.302) props.push({ type: 'fallen_log', x: wx, y: wy, r: 18, hp: 3, maxHp: 3, shake: 0, respawn: 0 });
        else if (r < 0.322) props.push({ type: 'tree_stump', x: wx, y: wy, r: 13, hp: 3, maxHp: 3, shake: 0, respawn: 0 });
        else if (r < 0.362) props.push({ type: 'red_mushroom', x: wx, y: wy, r: 0, hp: 99, maxHp: 99, respawn: 0 });
        else if (r < 0.412) props.push({ type: 'fern_bush', x: wx, y: wy, r: 0, hp: 99, maxHp: 99, respawn: 0 });
      } else if (t === T_GRASS) {
        const dvG = dist(tx, ty, VILLAGE_CX, VILLAGE_CY);
        const inCoreV = dvG < VILLAGE_CORE_SAFE_R;
        const inOuterV = dvG >= VILLAGE_CORE_SAFE_R && dvG < VILLAGE_R;
        if (!inCoreV && r < (inOuterV ? 0.018 : 0.024) && tryClaimGiantSpot(tx, ty, inOuterV ? 12 : 10)) {
          props.push({ type: 'great_oak', x: wx, y: wy, r: 28, hp: 6, maxHp: 6, shake: 0, respawn: 0 });
        } else if (!inCoreV && r < (inOuterV ? 0.055 : 0.08)) props.push({ type: 'oak', x: wx, y: wy, r: 18, hp: 3, maxHp: 3, shake: 0, respawn: 0 });
        else if (inCoreV && r < 0.022 && dvG > 10) props.push({ type: 'oak', x: wx, y: wy, r: 18, hp: 3, maxHp: 3, shake: 0, respawn: 0 });
        else if (r < (inCoreV ? 0.04 : (inOuterV ? 0.09 : 0.125))) props.push({ type: 'berry', x: wx, y: wy, r: 14, hp: 2, maxHp: 2, shake: 0, respawn: 0 });
        else if (!inCoreV && r < (inOuterV ? 0.125 : 0.165)) props.push({ type: 'wild_bush', x: wx, y: wy, r: 15, hp: 2, maxHp: 2, shake: 0, respawn: 0 });
        else if (r < (inCoreV ? 0.068 : (inOuterV ? 0.155 : 0.195))) props.push({ type: 'sunflower', x: wx, y: wy, r: 0, hp: 99, maxHp: 99, respawn: 0 });
        else if (r < (inCoreV ? 0.086 : (inOuterV ? 0.172 : 0.215))) props.push({ type: 'hay_bale', x: wx, y: wy, r: 16, hp: 99, maxHp: 99, respawn: 0 });
        else if (r < (inCoreV ? 0.135 : (inOuterV ? 0.225 : 0.27))) props.push({ type: 'flower', x: wx, y: wy, r: 0, hp: 99, maxHp: 99, col: rng() < 0.5 ? '#fde047' : '#f472b6', respawn: 0 });
      } else if (t === T_SHALLOW) {
        if (r < 0.075) props.push({ type: 'cattail', x: wx, y: wy, r: 0, hp: 99, maxHp: 99, respawn: 0 });
        else if (r < 0.14) props.push({ type: 'lotus_flower', x: wx, y: wy, r: 0, hp: 99, maxHp: 99, respawn: 0 });
      } else if (t === T_SAND) {
        if (r < 0.015 && tryClaimGiantSpot(tx, ty, 11)) props.push({ type: 'giant_cactus', x: wx, y: wy, r: 22, hp: 5, maxHp: 5, shake: 0, respawn: 0 });
        else if (r < 0.05) props.push({ type: 'cactus', x: wx, y: wy, r: 14, hp: 2, maxHp: 2, shake: 0, respawn: 0 });
        else if (r < 0.068) props.push({ type: 'ruin', x: wx, y: wy, r: 22, hp: 999, maxHp: 999, shake: 0, respawn: 0 });
        else if (r < 0.092) props.push({ type: 'ore', x: wx, y: wy, r: 17, hp: 4, maxHp: 4, shake: 0, respawn: 0 });
        else if (r < 0.125) props.push({ type: 'agave', x: wx, y: wy, r: 12, hp: 2, maxHp: 2, shake: 0, respawn: 0 });
        else if (r < 0.145) props.push({ type: 'sand_pot', x: wx, y: wy, r: 12, hp: 2, maxHp: 2, shake: 0, respawn: 0 });
        else if (r < 0.17) props.push({ type: 'dead_bush', x: wx, y: wy, r: 0, hp: 99, maxHp: 99, respawn: 0 });
        else if (r < 0.188) props.push({ type: 'driftwood', x: wx, y: wy, r: 12, hp: 3, maxHp: 3, respawn: 0 });
      } else if (t === T_BASALT || t === T_STONE) {
        if (r < 0.018 && tryClaimGiantSpot(tx, ty, 11)) props.push({ type: 'ancient_volcano_tree', x: wx, y: wy, r: 26, hp: 6, maxHp: 6, shake: 0, respawn: 0 });
        else if (r < 0.075) props.push({ type: 'ore', x: wx, y: wy, r: 18, hp: 4, maxHp: 4, shake: 0, respawn: 0 });
        else if (r < 0.11) props.push({ type: 'lavaRock', x: wx, y: wy, r: 20, hp: 5, maxHp: 5, shake: 0, respawn: 0 });
        else if (r < 0.14) props.push({ type: 'obsidian_spike', x: wx, y: wy, r: 16, hp: 5, maxHp: 5, shake: 0, respawn: 0 });
        else if (r < 0.165) props.push({ type: 'magma_vent', x: wx, y: wy, r: 18, hp: 999, maxHp: 999, respawn: 0 });
        else if (r < 0.188) props.push({ type: 'charred_tree', x: wx, y: wy, r: 14, hp: 3, maxHp: 3, respawn: 0 });
      } else if (t === T_SNOW) {
        if (r < 0.028 && tryClaimGiantSpot(tx, ty, 10)) props.push({ type: 'giant_pine', x: wx, y: wy, r: 28, hp: 6, maxHp: 6, shake: 0, respawn: 0 });
        else if (r < 0.11) props.push({ type: 'pine', x: wx, y: wy, r: 19, hp: 3, maxHp: 3, shake: 0, respawn: 0 });
        else if (r < 0.155) props.push({ type: 'ore', x: wx, y: wy, r: 17, hp: 4, maxHp: 4, shake: 0, respawn: 0 });
        else if (r < 0.195) props.push({ type: 'ice_crystal', x: wx, y: wy, r: 16, hp: 4, maxHp: 4, shake: 0, respawn: 0 });
        else if (r < 0.235) props.push({ type: 'frozen_bush', x: wx, y: wy, r: 14, hp: 2, maxHp: 2, respawn: 0 });
      } else if (t === T_SWAMP) {
        if (r < 0.028 && tryClaimGiantSpot(tx, ty, 9)) {
          props.push({ type: rng() < 0.62 ? 'giant_shroom' : 'great_oak', x: wx, y: wy, r: 26, hp: 6, maxHp: 6, shake: 0, respawn: 0 });
        } else if (r < 0.085) props.push({ type: 'oak', x: wx, y: wy, r: 19, hp: 3, maxHp: 3, shake: 0, respawn: 0 });
        else if (r < 0.13) props.push({ type: 'berry', x: wx, y: wy, r: 14, hp: 2, maxHp: 2, shake: 0, respawn: 0 });
        else if (r < 0.18) props.push({ type: 'glow_shroom', x: wx, y: wy, r: 14, hp: 3, maxHp: 3, respawn: 0 });
        else if (r < 0.215) props.push({ type: 'toxic_bulb', x: wx, y: wy, r: 12, hp: 2, maxHp: 2, respawn: 0 });
        else if (r < 0.232) props.push({ type: 'willow_stump', x: wx, y: wy, r: 18, hp: 999, maxHp: 999, respawn: 0 });
      } else if (t === T_ASTRAL) {
        if (r < 0.018 && tryClaimGiantSpot(tx, ty, 11)) props.push({ type: 'giant_crystal', x: wx, y: wy, r: 26, hp: 6, maxHp: 6, shake: 0, respawn: 0 });
        else if (r < 0.08) props.push({ type: 'ore', x: wx, y: wy, r: 18, hp: 4, maxHp: 4, shake: 0, respawn: 0 });
        else if (r < 0.115) props.push({ type: 'ruin', x: wx, y: wy, r: 22, hp: 999, maxHp: 999, shake: 0, respawn: 0 });
        else if (r < 0.165) props.push({ type: 'star_flower', x: wx, y: wy, r: 0, hp: 99, maxHp: 99, respawn: 0 });
        else if (r < 0.19) props.push({ type: 'prism_cluster', x: wx, y: wy, r: 15, hp: 4, maxHp: 4, respawn: 0 });
      } else if (t === T_WHITE_SAND) {
        if (r < 0.024 && tryClaimGiantSpot(tx, ty, 10)) props.push({ type: 'giant_palm', x: wx, y: wy, r: 24, hp: 6, maxHp: 6, shake: 0, respawn: 0 });
        else if (r < 0.085) props.push({ type: 'palm', x: wx, y: wy, r: 18, hp: 4, maxHp: 4, shake: 0, respawn: 0 });
        else if (r < 0.11) props.push({ type: 'bali_umbrella', x: wx, y: wy, r: 14, hp: 999, maxHp: 999, col: rng() < 0.5 ? '#ef4444' : '#facc15', respawn: 0 });
        else if (r < 0.135) props.push({ type: 'driftwood', x: wx, y: wy, r: 12, hp: 3, maxHp: 3, respawn: 0 });
        else if (r < 0.16) props.push({ type: 'agave', x: wx, y: wy, r: 11, hp: 2, maxHp: 2, respawn: 0 });
      } else if (t === T_TROPICAL) {
        if (r < 0.026 && tryClaimGiantSpot(tx, ty, 10)) {
          props.push({ type: rng() < 0.56 ? 'giant_palm' : 'giant_bamboo', x: wx, y: wy, r: 24, hp: 6, maxHp: 6, shake: 0, respawn: 0 });
        } else if (r < 0.075) props.push({ type: 'palm', x: wx, y: wy, r: 18, hp: 4, maxHp: 4, shake: 0, respawn: 0 });
        else if (r < 0.115) props.push({ type: 'frangipani', x: wx, y: wy, r: 16, hp: 3, maxHp: 3, shake: 0, respawn: 0 });
        else if (r < 0.15) props.push({ type: 'banana_tree', x: wx, y: wy, r: 14, hp: 3, maxHp: 3, shake: 0, respawn: 0 });
        else if (r < 0.185) props.push({ type: 'bamboo_cluster', x: wx, y: wy, r: 15, hp: 3, maxHp: 3, shake: 0, respawn: 0 });
        else if (r < 0.205) props.push({ type: 'canang_shrine', x: wx, y: wy, r: 15, hp: 999, maxHp: 999, respawn: 0 });
        else if (r < 0.22) props.push({ type: 'bali_lamp', x: wx, y: wy, r: 10, hp: 999, maxHp: 999, shake: 0, respawn: 0 });
        else if (r < 0.255) props.push({ type: 'flower', x: wx, y: wy, r: 0, hp: 99, maxHp: 99, col: rng() < 0.5 ? '#fef08a' : '#fb7185', respawn: 0 });
      } else if (t === T_RICE) {
        if (r < 0.035) props.push({ type: 'bali_umbrella', x: wx, y: wy, r: 14, hp: 999, maxHp: 999, col: '#facc15', respawn: 0 });
        else if (r < 0.055) props.push({ type: 'canang_shrine', x: wx, y: wy, r: 15, hp: 999, maxHp: 999, respawn: 0 });
      } else if (t === T_SAKURA) {
        if (r < 0.030 && tryClaimGiantSpot(tx, ty, 10)) {
          props.push({ type: rng() < 0.68 ? 'great_sakura' : 'giant_bamboo', x: wx, y: wy, r: 28, hp: 6, maxHp: 6, shake: 0, respawn: 0 });
        } else if (r < 0.11) props.push({ type: 'sakura_tree', x: wx, y: wy, r: 20, hp: 4, maxHp: 4, shake: 0, respawn: 0 });
        else if (r < 0.135) props.push({ type: 'toro_lamp', x: wx, y: wy, r: 12, hp: 999, maxHp: 999, shake: 0, respawn: 0 });
        else if (r < 0.165) props.push({ type: 'bamboo_cluster', x: wx, y: wy, r: 15, hp: 3, maxHp: 3, respawn: 0 });
        else if (r < 0.19) props.push({ type: 'zen_rock', x: wx, y: wy, r: 16, hp: 999, maxHp: 999, respawn: 0 });
        else if (r < 0.22) props.push({ type: 'pink_bush', x: wx, y: wy, r: 14, hp: 2, maxHp: 2, respawn: 0 });
        else if (r < 0.255) props.push({ type: 'flower', x: wx, y: wy, r: 0, hp: 99, maxHp: 99, col: '#f9a8d4', respawn: 0 });
      } else if (t === T_CRYSTAL) {
        if (r < 0.022 && tryClaimGiantSpot(tx, ty, 11)) props.push({ type: 'giant_crystal', x: wx, y: wy, r: 26, hp: 6, maxHp: 6, shake: 0, respawn: 0 });
        else if (r < 0.075) props.push({ type: 'crystal_spire', x: wx, y: wy, r: 20, hp: 5, maxHp: 5, shake: 0, respawn: 0 });
        else if (r < 0.10) props.push({ type: 'rune_stone', x: wx, y: wy, r: 18, hp: 999, maxHp: 999, shake: 0, respawn: 0 });
        else if (r < 0.135) props.push({ type: 'prism_cluster', x: wx, y: wy, r: 16, hp: 4, maxHp: 4, respawn: 0 });
        else if (r < 0.175) props.push({ type: 'crystal_flower', x: wx, y: wy, r: 0, hp: 99, maxHp: 99, respawn: 0 });
      } else if (t === T_UNDERSEA) {
        if (r < 0.020 && tryClaimGiantSpot(tx, ty, 11)) props.push({ type: 'giant_coral', x: wx, y: wy, r: 24, hp: 999, maxHp: 999, respawn: 0 });
        else if (r < 0.065) props.push({ type: 'coral_tree', x: wx, y: wy, r: 16, hp: 999, maxHp: 999, col: rng() < 0.5 ? '#fb7185' : '#2dd4bf', respawn: 0 });
        else if (r < 0.09) props.push({ type: 'sea_pillar', x: wx, y: wy, r: 18, hp: 999, maxHp: 999, respawn: 0 });
        else if (r < 0.145) props.push({ type: 'sea_kelp', x: wx, y: wy, r: 0, hp: 99, maxHp: 99, respawn: 0 });
        else if (r < 0.175) props.push({ type: 'giant_clam', x: wx, y: wy, r: 18, hp: 999, maxHp: 999, respawn: 0 });
        else if (r < 0.215) props.push({ type: 'anemone', x: wx, y: wy, r: 0, hp: 99, maxHp: 99, respawn: 0 });
      } else if (t === T_GALAXY) {
        if (r < 0.05) props.push({ type: 'mini_planet', x: wx, y: wy, r: 16, hp: 999, maxHp: 999, col: ['#38bdf8','#c084fc','#fde047'][Math.floor(rng()*3)], respawn: 0 });
        else if (r < 0.075) props.push({ type: 'rune_stone', x: wx, y: wy, r: 18, hp: 999, maxHp: 999, respawn: 0 });
        else if (r < 0.12) props.push({ type: 'star_crystal', x: wx, y: wy, r: 16, hp: 999, maxHp: 999, respawn: 0 });
        else if (r < 0.16) props.push({ type: 'star_flower', x: wx, y: wy, r: 0, hp: 99, maxHp: 99, respawn: 0 });
      } else if (t === T_DRAGON_FLOOR) {
        if (r < 0.015 && tryClaimGiantSpot(tx, ty, 12)) props.push({ type: 'ancient_volcano_tree', x: wx, y: wy, r: 26, hp: 999, maxHp: 999, respawn: 0 });
        else if (r < 0.055) props.push({ type: 'dragon_brazier', x: wx, y: wy, r: 14, hp: 999, maxHp: 999, respawn: 0 });
        else if (r < 0.08) props.push({ type: 'dragon_pillar', x: wx, y: wy, r: 20, hp: 999, maxHp: 999, respawn: 0 });
        else if (r < 0.105) props.push({ type: 'dragon_banner', x: wx, y: wy, r: 11, hp: 999, maxHp: 999, respawn: 0 });
        else if (r < 0.13) props.push({ type: 'jade_urn', x: wx, y: wy, r: 16, hp: 999, maxHp: 999, respawn: 0 });
        else if (r < 0.17) props.push({ type: 'ember_fern', x: wx, y: wy, r: 0, hp: 99, maxHp: 99, respawn: 0 });
      }
    }

    // 4 Hand-Curated Guardian Ancient Trees in Core Village Corner Parks (away from roads & houses, instant wow-factor at spawn!)
    for (const [gx, gy, gType] of [
      [VILLAGE_CX - 14, VILLAGE_CY - 13, 'great_oak'],
      [VILLAGE_CX + 14, VILLAGE_CY - 13, 'great_oak'],
      [VILLAGE_CX - 14, VILLAGE_CY + 14, 'great_sakura'],
      [VILLAGE_CX + 14, VILLAGE_CY + 14, 'great_oak'],
    ]) {
      let bestX = gx, bestY = gy, found = false;
      for (let rad = 0; rad <= 5 && !found; rad++) {
        for (let dy = -rad; dy <= rad && !found; dy++) {
          for (let dx = -rad; dx <= rad && !found; dx++) {
            const cx = gx + dx, cy = gy + dy;
            if (tryClaimGiantSpot(cx, cy, 8)) { bestX = cx; bestY = cy; found = true; }
          }
        }
      }
      if (found) {
        props.push({ type: gType, x: (bestX + 0.5) * TILE, y: (bestY + 0.5) * TILE, r: 28, hp: 999, maxHp: 999, shake: 0, respawn: 0 });
      }
    }

    // Handcrafted Iconic Landmarks across 536x536 World (outer landmarks preserved via radial shift!)
    const addLandmark = (type, tx, ty, r = 28, extra = {}) => {
      props.push(Object.assign({ type, x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE, r, hp: 999, maxHp: 999, shake: 0, respawn: 0 }, extra));
    };
    const addScaledLandmark = (type, tx, ty, r = 28, extra = {}) => {
      const [nx, ny] = P(tx, ty);
      addLandmark(type, nx, ny, r, extra);
    };
    // Candi Bentar split gates at Bali entrances & Pura Agung avenue
    addScaledLandmark('candi_bentar', 171, 78, 22);
    addScaledLandmark('candi_bentar', 186, 84, 22);
    addScaledLandmark('candi_bentar', 174, 114, 22);
    // Grand Pura Meru multi-tiered temples
    addScaledLandmark('pura_meru', 196, 75, 40, { tiers: 7 });
    addScaledLandmark('pura_meru', 189, 77, 34, { tiers: 5 });
    addScaledLandmark('pura_meru', 203, 77, 34, { tiers: 5 });
    addScaledLandmark('pura_meru', 196, 36, 36, { tiers: 5 });
    // Bale Bengong gazebos (tropical rest spots)
    addScaledLandmark('bale_bengong', 190, 90, 28);
    addScaledLandmark('bale_bengong', 202, 90, 28);
    addScaledLandmark('bale_bengong', 216, 102, 28);
    // Barong guardian statues & Tedung ceremonial umbrellas
    addScaledLandmark('barong_statue', 187, 81, 18);
    addScaledLandmark('barong_statue', 205, 81, 18);
    addScaledLandmark('barong_statue', 191, 95, 18);
    addScaledLandmark('barong_statue', 201, 95, 18);
    addScaledLandmark('bali_umbrella', 192, 82, 12, { col: '#facc15' });
    addScaledLandmark('bali_umbrella', 200, 82, 12, { col: '#facc15' });
    addScaledLandmark('bali_umbrella', 218, 96, 12, { col: '#ef4444' });
    addScaledLandmark('bali_umbrella', 220, 108, 12, { col: '#ffffff' });
    // Sakura Torii Gates
    addScaledLandmark('torii_gate', 80, 168, 22);
    addScaledLandmark('torii_gate', 80, 178, 22);
    addScaledLandmark('torii_gate', 64, 186, 22);
    addScaledLandmark('torii_gate', 96, 198, 22);
    // Crystal Apex Pillars around Lv.1000 Multiverse Plaza
    addScaledLandmark('crystal_spire', 216, 214, 22);
    addScaledLandmark('crystal_spire', 232, 214, 22);
    addScaledLandmark('crystal_spire', 216, 230, 22);
    addScaledLandmark('crystal_spire', 232, 230, 22);
    // Grand Iconic Landmarks for Dragon Palace, Undersea & Galaxy!
    addScaledLandmark('dragon_gate', 246, 246, 26);
    addScaledLandmark('dragon_gate', 284, 284, 26);
    addScaledLandmark('dragon_pillar', 286, 286, 22);
    addScaledLandmark('dragon_pillar', 306, 286, 22);
    addScaledLandmark('dragon_pillar', 286, 306, 22);
    addScaledLandmark('dragon_pillar', 306, 306, 22);
    addScaledLandmark('sea_pillar', 286, 148, 20);
    addScaledLandmark('sea_pillar', 306, 148, 20);
    addScaledLandmark('mini_planet', 146, 286, 18, { col: '#e879f9' });
    addScaledLandmark('mini_planet', 166, 286, 18, { col: '#38bdf8' });

    // === Lively Expanded Village Market Stalls (4 vibrant stalls around Core Plaza & Ring Squares!) ===
    addLandmark('market_stall', VILLAGE_CX - 6, VILLAGE_CY + 6, 28, { col: '#dc2626' });
    addLandmark('market_stall', VILLAGE_CX + 6, VILLAGE_CY + 6, 28, { col: '#0284c7' });
    addLandmark('market_stall', VILLAGE_CX - 6, VILLAGE_CY - 17, 28, { col: '#16a34a' });
    addLandmark('market_stall', VILLAGE_CX + 6, VILLAGE_CY + 17, 28, { col: '#d97706' });
    // Balinese Ceremonial Penjor poles lining Pura Agung road & Beach Jukung Boats
    addScaledLandmark('penjor', 180, 81, 14); addScaledLandmark('penjor', 180, 87, 14);
    addScaledLandmark('penjor', 190, 81, 14); addScaledLandmark('penjor', 202, 81, 14);
    addScaledLandmark('penjor', 194, 92, 14); addScaledLandmark('penjor', 198, 92, 14);
    addScaledLandmark('wooden_boat', 218, 108, 30);
    addScaledLandmark('wooden_boat', 221, 90, 30);
    addScaledLandmark('wooden_boat', 216, 118, 30);
    // Sakura Garden Tea Benches
    addScaledLandmark('tea_bench', 72, 192, 22);
    addScaledLandmark('tea_bench', 88, 192, 22);
    addScaledLandmark('tea_bench', 76, 174, 22);
    // Desert Sandstone Obelisks
    addScaledLandmark('obelisk_mini', 110, 116, 22);
    addScaledLandmark('obelisk_mini', 124, 128, 22);
    addScaledLandmark('obelisk_mini', 136, 114, 22);
    // Tundra Cheerful Snowmen
    addScaledLandmark('snowman', 26, 40, 18);
    addScaledLandmark('snowman', 18, 52, 18);
    addScaledLandmark('snowman', 30, 26, 18);
    // Astral Levitating Monoliths & Galaxy Cosmic Rings
    addScaledLandmark('astral_monolith', 126, 126, 22);
    addScaledLandmark('astral_monolith', 138, 138, 22);
    addScaledLandmark('astral_monolith', 142, 124, 22);
    addScaledLandmark('cosmic_ring', 92, 270, 26);
    addScaledLandmark('cosmic_ring', 132, 282, 26);
    addScaledLandmark('cosmic_ring', 70, 284, 26);

    // === 2 SPINNING VILLAGE WATERWHEELS + 4 WOODEN RIVER PIERS ===
    const waterwheelCoords = [];
    for (const rp of riverPaths) {
      if (rp.name === 'west' || rp.name === 'east') {
        // Place a rustic spinning waterwheel mill right on the village countryside riverbank!
        const target = rp.pts.find(pt => {
          const dv = dist(pt.x, pt.y, VILLAGE_CX, VILLAGE_CY);
          return dv > 46 && dv < 62 && Math.abs(pt.y - VILLAGE_CY) > 10 && Math.abs(pt.y - VILLAGE_CY) < 34;
        });
        if (target) {
          const side = rp.name === 'west' ? 1 : -1;
          const wx = Math.round(target.x + side * 2.6), wy = Math.round(target.y);
          const rot = Math.atan2(target.fx, target.fy);
          props.push({ type: 'waterwheel', x: (wx + 0.5) * TILE, y: (wy + 0.5) * TILE, r: 34, hp: 999, maxHp: 999, rot, waterH: target.wh, shake: 0, respawn: 0 });
          waterwheelCoords.push([wx, wy]);
        }
        // Place 2 rustic wooden piers along each village river
        for (const fTarget of [0.46, 0.72]) {
          const pt = rp.pts[Math.floor(rp.pts.length * fTarget)];
          if (!pt) continue;
          const px = Math.round(pt.x + (rp.name === 'west' ? 2.2 : -2.2)), py = Math.round(pt.y);
          const tCheck = getTile(px, py);
          if (tCheck !== T_ROAD && tCheck !== T_BRIDGE && tCheck !== T_PLAZA) {
            props.push({ type: 'wooden_pier', x: (px + 0.5) * TILE, y: (py + 0.5) * TILE, r: 18, hp: 999, maxHp: 999, shake: 0, respawn: 0 });
          }
        }
      }
    }

    // === PRECOMPUTED 3D ELEVATION HEIGHTMAP (Highlands, Hills, Valleys, Dunes, Riverbeds & Auto-Flatten Pads!) ===
    {
      const MW1 = MAP_W + 1, MH1 = MAP_H + 1;
      const smoothstep = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };

      // 1. Raw natural multi-octave elevation per vertex (fast O(1) tile lookup!)
      for (let vy = 0; vy < MH1; vy++) {
        const ty = Math.min(MAP_H - 1, vy);
        const rowOff = vy * MW1;
        for (let vx = 0; vx < MW1; vx++) {
          const tx = Math.min(MAP_W - 1, vx);
          const tidx = ty * MAP_W + tx;
          const t = tiles[tidx];
          const dv = dist(vx, vy, VILLAGE_CX, VILLAGE_CY);

          // Multi-scale coherent height noise
          const nBig = smoothNoise(vx, vy, 30, 301);
          const nMid = smoothNoise(vx, vy, 13, 307);
          const nSm  = smoothNoise(vx, vy, 6, 313);
          const ridge = 1.0 - Math.abs(nBig * 2.0 - 1.0); // crisp mountain ridges!
          const hill = nBig * 0.58 + nMid * 0.30 + nSm * 0.12;

          let h = 0.25;
          if (t === T_WATER || t === T_TROPICAL_WATER) {
            h = riverMask[tidx] > 0 ? (riverWaterH[tidx] - 0.65) : -0.88;
          } else if (t === T_SHALLOW) {
            h = riverMask[tidx] > 0 ? (riverWaterH[tidx] - 0.26) : -0.34;
          } else if (t === T_LAVA) {
            h = -0.52;
          } else if (dv <= VILLAGE_CORE_SAFE_R) {
            // Core Village Rimbun: nearly flat with gentle living ±0.14m micro-contour!
            h = 0.14 + (nMid - 0.5) * 0.24 + (nSm - 0.5) * 0.08;
          } else if (dv <= VILLAGE_R + 4) {
            // Expanded Village Countryside (r=35..102): gentle rolling hills & scenic meadows (0.2m..3.6m)!
            const ramp = smoothstep(VILLAGE_CORE_SAFE_R, VILLAGE_CORE_SAFE_R + 16, dv);
            const rawHill = 0.18 + Math.pow(Math.max(0, hill - 0.22), 1.25) * 4.4 + (nSm - 0.5) * 0.25;
            h = lerp(0.16, rawHill, ramp);
          } else if (t === T_BASALT || t === T_STONE) {
            // Volcanic Highlands & Dramatic Mountain Ridges (+1.5m .. +10.2m)!
            h = 1.3 + ridge * 5.8 + nMid * 3.1 + (nSm - 0.5) * 0.5;
          } else if (t === T_SNOW) {
            // Tundra Icy Peaks & Snowy Plateaus (+1.8m .. +9.6m)!
            h = 1.6 + ridge * 5.2 + nBig * 2.6 + nSm * 0.45;
          } else if (t === T_FOREST) {
            // Lush Forest Hills & Rolling Ridges (+0.5m .. +6.4m)!
            h = 0.45 + hill * 4.6 + ridge * 1.45;
          } else if (t === T_SAND) {
            // Sweeping Desert Sand Dunes (+0.2m .. +5.4m)!
            const dune = 0.5 + 0.5 * Math.sin(vx * 0.17 + vy * 0.09 + nMid * 4.5);
            h = 0.25 + dune * 2.8 + nBig * 2.2;
          } else if (t === T_WHITE_SAND) {
            // Gentle coastal beach sloping softly to sea
            h = 0.12 + nSm * 0.32;
          } else if (t === T_RICE) {
            // Authentic stepped Balinese Rice Terraces!
            const stepLvl = Math.floor((hill * 5.5 + (vx % 2 === 0 ? 0 : 0.05))) * 0.62;
            h = 0.65 + clamp(stepLvl, 0, 3.6);
          } else if (t === T_TROPICAL) {
            // Balinese Highland Hills sloping down toward white-sand coast
            h = 0.35 + hill * 5.0 + ridge * 1.1;
          } else if (t === T_SAKURA || t === T_PETAL_PATH) {
            // Scenic Sakura Hills & Blossom Valleys (+0.4m .. +5.8m)
            h = 0.35 + hill * 4.4 + ridge * 1.2;
          } else if (t === T_SWAMP) {
            // Misty Lowlands (-0.05m .. +1.9m)
            h = 0.02 + hill * 1.75;
          } else if (t === T_CRYSTAL || t === T_ASTRAL) {
            // Stepped Crystalline & Astral Highlands (+1.0m .. +7.8m)
            const rawC = 0.9 + ridge * 4.5 + nMid * 2.4;
            h = Math.round(rawC * 1.2) / 1.2 * 0.55 + rawC * 0.45;
          } else if (t === T_GALAXY) {
            // Cosmic Terraced Plateaus (+1.0m .. +7.5m)
            h = 0.9 + ridge * 4.2 + nBig * 2.4;
          } else if (t === T_DRAGON_FLOOR) {
            // Grand Dragon Palace Highlands (+1.2m .. +8.4m)
            h = 1.1 + ridge * 4.8 + nMid * 2.6;
          } else if (t === T_UNDERSEA) {
            // Undulating Undersea Trench & Coral Ridges (+0.1m .. +3.4m)
            h = 0.12 + hill * 3.1;
          } else {
            // Meadow & general rolling hills (+0.2m .. +4.4m)
            h = 0.2 + hill * 3.8 + (nSm - 0.5) * 0.25;
          }
          heightMap[rowOff + vx] = h;
        }
      }

      // 2. Smooth 2-pass blur across terrain transitions (eliminates sharp cliffs at biome/ocean edges while preserving hills!)
      const tmpH = new Float32Array(heightMap.length);
      for (let pass = 0; pass < 2; pass++) {
        for (let vy = 1; vy < MH1 - 1; vy++) {
          const r = vy * MW1;
          for (let vx = 1; vx < MW1 - 1; vx++) {
            tmpH[r + vx] = (
              heightMap[r + vx] * 4 +
              heightMap[r + vx - 1] + heightMap[r + vx + 1] +
              heightMap[r - MW1 + vx] + heightMap[r + MW1 + vx]
            ) * 0.125;
          }
        }
        for (let vy = 1; vy < MH1 - 1; vy++) {
          const r = vy * MW1;
          for (let vx = 1; vx < MW1 - 1; vx++) heightMap[r + vx] = tmpH[r + vx];
        }
      }

      // 3. Re-carve Ocean, Lake & Downhill River Valleys cleanly + detect Scenic 3D Waterfalls!
      for (let ty = 1; ty < MAP_H - 1; ty++) {
        for (let tx = 1; tx < MAP_W - 1; tx++) {
          const idx = ty * MAP_W + tx;
          const t = tiles[idx];
          if (riverMask[idx] > 0) {
            const targetBed = t === T_BRIDGE ? (riverWaterH[idx] + 0.36) : (riverMask[idx] === 2 ? riverWaterH[idx] - 0.62 : riverWaterH[idx] - 0.22);
            const rIdx = ty * MW1 + tx;
            heightMap[rIdx] = lerp(heightMap[rIdx], targetBed, 0.82);
            heightMap[rIdx + 1] = lerp(heightMap[rIdx + 1], targetBed, 0.82);
            heightMap[rIdx + MW1] = lerp(heightMap[rIdx + MW1], targetBed, 0.82);
            heightMap[rIdx + MW1 + 1] = lerp(heightMap[rIdx + MW1 + 1], targetBed, 0.82);
          } else if (t === T_WATER || t === T_TROPICAL_WATER) {
            const rIdx = ty * MW1 + tx;
            heightMap[rIdx] = Math.min(heightMap[rIdx], -0.78);
            heightMap[rIdx + 1] = Math.min(heightMap[rIdx + 1], -0.78);
            heightMap[rIdx + MW1] = Math.min(heightMap[rIdx + MW1], -0.78);
            heightMap[rIdx + MW1 + 1] = Math.min(heightMap[rIdx + MW1 + 1], -0.78);
          } else if (t === T_LAVA) {
            const rIdx = ty * MW1 + tx;
            heightMap[rIdx] = Math.min(heightMap[rIdx], -0.48);
          }
        }
      }

      // Carve gentle sloping valley banks around rivers (4-tile blend) & place Waterfalls at highland cascade drops!
      for (const rp of riverPaths) {
        for (let i = 0; i < rp.pts.length; i += 2) {
          const pt = rp.pts[i];
          const cx = Math.round(pt.x), cy = Math.round(pt.y);
          const bankR = 5;
          for (let dy = -bankR; dy <= bankR; dy++) {
            for (let dx = -bankR; dx <= bankR; dx++) {
              const vx = cx + dx, vy = cy + dy;
              if (vx <= 1 || vy <= 1 || vx >= MAP_W - 1 || vy >= MAP_H - 1) continue;
              const d = Math.hypot(vx - pt.x, vy - pt.y);
              if (d <= rp.halfW || d > bankR) continue;
              const blend = 1 - smoothstep(rp.halfW, bankR, d);
              const idxV = vy * MW1 + vx;
              const targetBank = pt.wh + 0.35;
              if (heightMap[idxV] > targetBank) heightMap[idxV] = lerp(heightMap[idxV], targetBank, blend * 0.72);
            }
          }
        }
        // Place a dramatic 3D Waterfall right at the Highland->Valley cascade drop (frac 0.225)!
        const wfIdx = Math.floor(rp.pts.length * 0.225);
        const pTop = rp.pts[Math.max(0, wfIdx - 6)];
        const pBot = rp.pts[Math.min(rp.pts.length - 1, wfIdx + 6)];
        const pMid = rp.pts[wfIdx];
        if (pTop && pBot && pMid && (pTop.wh - pBot.wh) >= 0.8) {
          waterfalls.push({
            x: pMid.x * TILE, y: pMid.y * TILE,
            topY: pTop.wh + 0.15, botY: pBot.wh - 0.08,
            rot: Math.atan2(pMid.fx, pMid.fy),
            width: Math.max(3.8, rp.halfW * 2.2 * TILE_3D),
          });
        }
      }

      // 4. Smooth Auto-Flatten Pads under EVERY House, Altar, Shrine, Campfire, Arena & Waterwheel (ZERO floating buildings!)
      const flattenPad = (cxTile, cyTile, innerR, outerR, minH = 0.22) => {
        const cx = clamp(Math.round(cxTile), 2, MAP_W - 2);
        const cy = clamp(Math.round(cyTile), 2, MAP_H - 2);
        const targetH = Math.max(minH, heightMap[cy * MW1 + cx]);
        const rMax = Math.ceil(outerR);
        for (let dy = -rMax; dy <= rMax; dy++) {
          for (let dx = -rMax; dx <= rMax; dx++) {
            const vx = cx + dx, vy = cy + dy;
            if (vx <= 0 || vy <= 0 || vx >= MAP_W || vy >= MAP_H) continue;
            const d = Math.hypot(vx - cxTile, vy - cyTile);
            if (d > outerR) continue;
            const wgt = d <= innerR ? 1.0 : (1.0 - smoothstep(innerR, outerR, d));
            const vi = vy * MW1 + vx;
            heightMap[vi] = lerp(heightMap[vi], targetH, wgt);
          }
        }
      };
      // Flatten Core Village Plazas & Boss Arena & Pura Agung
      flattenPad(VILLAGE_CX + 0.5, VILLAGE_CY + 0.5, 9.5, 16, 0.16);
      flattenPad(bossTx, bossTy, 9.5, 14, 1.8);
      { const [px, py] = P(196, 80); flattenPad(px, py, 11, 16, 2.2); }
      for (const h of houses) flattenPad(h.cx / TILE, h.cy / TILE, 2.6, 5.2, 0.25);
      for (const a of bossAltars) flattenPad(a.tx + 0.5, a.ty + 0.5, 3.0, 5.8, 0.3);
      for (const s of shrines) flattenPad(s.x / TILE, s.y / TILE, 2.8, 5.2, 0.3);
      for (const c of campfires) flattenPad(c.x / TILE, c.y / TILE, 1.8, 3.6, 0.22);
      for (const [wx, wy] of waterwheelCoords) flattenPad(wx + 0.5, wy + 0.5, 1.8, 3.4, 0.35);

      // Keep bridge decks & both road approaches smoothly ramped so walking onto EVERY 3D bridge is effortless!
      for (let ty = 1; ty < MAP_H - 1; ty++) {
        for (let tx = 1; tx < MAP_W - 1; tx++) {
          const idx = ty * MAP_W + tx;
          if (tiles[idx] === T_BRIDGE) {
            const bh = riverMask[idx] > 0 ? (riverWaterH[idx] + 0.28) : 0.22;
            const vi = ty * MW1 + tx;
            heightMap[vi] = Math.max(heightMap[vi], bh);
            heightMap[vi + 1] = Math.max(heightMap[vi + 1], bh);
            heightMap[vi + MW1] = Math.max(heightMap[vi + MW1], bh);
            heightMap[vi + MW1 + 1] = Math.max(heightMap[vi + MW1 + 1], bh);
          }
        }
      }
      for (const br of bridges) {
        const dirX = Math.sin(br.rot), dirY = Math.cos(br.rot);
        const halfL = (br.len || 5.2) * 0.5;
        const baseY = (br.waterH ?? 0) + 0.24;
        br.baseY = baseY;
        // Gently flatten both bridge abutment approaches so road meets bridge ends flush!
        for (const endSgn of [-1, 1]) {
          const ex = br.tx + dirX * (halfL + 0.6) * endSgn;
          const ey = br.ty + dirY * (halfL + 0.6) * endSgn;
          flattenPad(ex, ey, 1.4, 3.6, baseY);
        }
      }

      // 5. Place Riverbank Willows & Mossy Boulders, Highland Cliff Crags, & 8 Scenic Summit Banners on local hilltops!
      const vrng2 = mulberry32(20261232);
      for (let ty = 6; ty < MAP_H - 6; ty += 2) {
        for (let tx = 6; tx < MAP_W - 6; tx += 2) {
          const idx = ty * MAP_W + tx;
          if (reservedTile[idx]) continue;
          const t = tiles[idx];
          if (t === T_WATER || t === T_TROPICAL_WATER || t === T_LAVA || t === T_ROAD || t === T_BRIDGE || t === T_PLAZA) continue;
          const nearRiver = (
            riverMask[idx - 1] > 0 || riverMask[idx + 1] > 0 ||
            riverMask[idx - MAP_W] > 0 || riverMask[idx + MAP_W] > 0 ||
            riverMask[idx - 2] > 0 || riverMask[idx + 2] > 0
          );
          const r = vrng2();
          if (nearRiver) {
            const wx = (tx + 0.5) * TILE, wy = (ty + 0.5) * TILE;
            if (r < 0.16 && (t === T_GRASS || t === T_FOREST || t === T_TROPICAL || t === T_SAKURA)) {
              props.push({ type: 'willow_tree', x: wx, y: wy, r: 19, hp: 4, maxHp: 4, shake: 0, respawn: 0 });
            } else if (r < 0.34) {
              props.push({ type: 'river_boulder', x: wx, y: wy, r: 16, hp: 4, maxHp: 4, shake: 0, respawn: 0 });
            }
          } else {
            const h = heightMap[ty * MW1 + tx];
            if (h > 4.6 && r < 0.045 && (t === T_FOREST || t === T_BASALT || t === T_STONE || t === T_SNOW || t === T_GRASS)) {
              props.push({ type: 'cliff_crag', x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE, r: 22, hp: 999, maxHp: 999, shake: 0, respawn: 0 });
            }
          }
        }
      }

      // Find 8 prominent scenic hilltops (2 in Outer Village hills + 6 across Forest/Volcano/Tundra/Bali/Sakura/Desert!) for Summit Banners!
      const bannerRegions = [
        [VILLAGE_CX - 64, VILLAGE_CY - 46, 22, '#22c55e'],
        [VILLAGE_CX + 62, VILLAGE_CY + 52, 22, '#f59e0b'],
        [...P(44, 44), 26, '#4ade80'],
        [...P(136, 48), 26, '#f97316'],
        [...P(24, 46), 22, '#38bdf8'],
        [...P(126, 118), 26, '#facc15'],
        [...P(186, 52), 24, '#ef4444'],
        [...P(80, 198), 24, '#f472b6'],
      ];
      for (const [cx, cy, rad, col] of bannerRegions) {
        let bestH = -99, bestX = cx, bestY = cy;
        for (let dy = -rad; dy <= rad; dy += 2) {
          for (let dx = -rad; dx <= rad; dx += 2) {
            const tx = clamp(Math.round(cx + dx), 10, MAP_W - 10);
            const ty = clamp(Math.round(cy + dy), 10, MAP_H - 10);
            const idx = ty * MAP_W + tx;
            if (reservedTile[idx] || riverMask[idx] > 0) continue;
            const t = tiles[idx];
            if (t === T_WATER || t === T_TROPICAL_WATER || t === T_LAVA || t === T_ROAD || t === T_BRIDGE || t === T_PLAZA || t === T_SHALLOW) continue;
            const h = heightMap[ty * MW1 + tx];
            if (h > bestH) { bestH = h; bestX = tx; bestY = ty; }
          }
        }
        if (bestH > 1.4) {
          props.push({ type: 'summit_banner', x: (bestX + 0.5) * TILE, y: (bestY + 0.5) * TILE, r: 14, col, hp: 999, maxHp: 999, shake: 0, respawn: 0 });
        }
      }
    }
  }

  generateWorld();

  return {
    tiles, tileVar, riverMask, riverWaterH, riverFlowX, riverFlowY, heightMap, waterfalls, bridges,
    props, houses, npcs, shrines, chests, campfires, bossAltars,
    VILLAGE_CX, VILLAGE_CY, VILLAGE_R, VILLAGE_CORE_SAFE_R, BOSS_ARENA, TILE_PALETTE,
    getTile, getBiomeAtTile, isWaterTile, isSolidTile,
  };
}

/* =========================================================
   150 MODULAR COSMETIC COSTUMES (5 Independent Slots!)
   Pure visual customization — completely separate from Armor/Shield stats!
   Slots: hat, top, pants, shoes, cape
   Sources: boss, enemy, chest, wood, ore, berry, and all 15 biomes!
   ========================================================= */
const COSTUME_SLOTS = [
  { id: 'hat',   label: 'Topi / Kepala', icon: '🎩' },
  { id: 'top',   label: 'Baju / Atasan', icon: '👕' },
  { id: 'pants', label: 'Celana / Kain', icon: '👖' },
  { id: 'shoes', label: 'Sepatu / Boots',icon: '👢' },
  { id: 'cape',  label: 'Jubah / Sayap', icon: '🪽' },
];

// 30 rich themed collections × 5 independent slots = 150 unique mix-and-match costume pieces!
const COSTUME_THEMES = [
  // [key, themeName, biomeTag, sources, rarity, mainCol, accCol, hatStyle, topStyle, pantsStyle, shoeStyle, capeStyle, hatName, topName, pantsName, shoeName, capeName]
  ['villager',     'Desa Rimbun',       'village',       ['gather','chest','enemy'], 'common',    '#16a34a','#f59e0b','adventurer','tunic','pants','boots','cape',       'Topi Petualang Desa','Baju Tunik Rimbun','Celana Kain Desa','Sepatu Kulit Desa','Jubah Hijau Desa'],
  ['lumberjack',   'Penebang Kayu',     'forest',        ['wood','gather'],          'common',    '#b45309','#ef4444','beanie',    'parka','pants','heavy','scarf',      'Kupluk Penebang','Kemeja Flanel Kayu','Celana Kerja Rimba','Boots Penebang','Syal Merah Hutan'],
  ['herbalist',    'Peramu Berry',      'meadow',        ['berry','gather'],         'common',    '#15803d','#fb7185','adventurer','robe', 'pants','boots','cape',       'Topi Daun Berry','Jubah Peramu','Celana Rumput','Sepatu Akar','Jubah Daun Segar'],
  ['miner',        'Penambang Batu',    'volcano',       ['ore','gather'],           'uncommon',  '#64748b','#facc15','helmet',    'parka','greaves','heavy','cape',     'Helm Lampu Tambang','Rompi Penambang','Celana Pelindung Batu','Boots Besi Tambang','Jubah Debu Tambang'],
  ['forest_ranger','Pemburu Rimba',     'forest',        ['enemy','wood','chest'],   'rare',      '#065f46','#4ade80','adventurer','tunic','pants','boots','cape',       'Topi Bulu Rimba','Baju Pemburu Hijau','Celana Penjelajah','Boots Lincah Rimba','Jubah Kamuflase Daun'],
  ['treant_guard', 'Penjaga Pohon',     'forest',        ['boss','wood'],            'epic',      '#14532d','#86efac','horns',     'armor_coat','greaves','heavy','fairy_wings','Mahkota Ranting Purba','Baju Kulit Pohon','Celana Akar Hidup','Sepatu Lumut Purba','Sayap Daun Zamrud'],
  ['lake_sailor',  'Pelaut Danau',      'lake',          ['enemy','chest'],          'common',    '#0284c7','#f8fafc','pirate',    'tunic','pants','boots','scarf',      'Topi Kelasi Danau','Baju Pelaut Biru','Celana Ombak','Sepatu Deck Danau','Syal Angin Danau'],
  ['lotus_dancer', 'Teratai Kristal',   'lake',          ['berry','chest','boss'],   'rare',      '#0ea5e9','#f472b6','tiara',     'robe', 'sarong','geta','fairy_wings',  'Tiara Bunga Teratai','Baju Sutera Danau','Kain Teratai','Sandal Air Kristal','Sayap Embun Danau'],
  ['desert_nomad', 'Pengembara Gurun',  'desert',        ['enemy','chest'],          'uncommon',  '#d97706','#fef3c7','udeng',     'robe', 'pants','boots','scarf',      'Sorban Pengembara','Baju Linen Gurun','Celana Pasir','Boots Gurun','Selendang Badai Pasir'],
  ['pharaoh_gold', 'Firaun Surya',      'desert',        ['boss','chest'],           'legendary', '#ca8a04','#fef08a','crown',     'royal','sarong','winged','cape',     'Mahkota Firaun Emas','Baju Raja Surya','Kain Emas Firaun','Sandal Sayap Surya','Jubah Kerajaan Gurun'],
  ['volcano_smith','Penempa Magma',     'volcano',       ['enemy','ore'],            'rare',      '#991b1b','#f97316','helmet',    'armor_coat','greaves','heavy','cape','Helm Tempa Magma','Rompi Pandai Besi','Celana Basalt','Boots Baja Panas','Jubah Bara Api'],
  ['magma_emperor','Kaisar Magma',      'volcano',       ['boss'],                   'legendary', '#dc2626','#fb923c','horns',     'armor_coat','greaves','heavy','dragon_wings','Tanduk Kaisar Magma','Baju Lava Abadi','Celana Obsidian Api','Boots Magma Membara','Sayap Api Vulkanik'],
  ['tundra_hunter','Penjelajah Salju',  'tundra',        ['enemy','chest','wood'],   'rare',      '#0369a1','#e0f2fe','beanie',    'parka','pants','heavy','scarf',      'Topi Bulu Salju','Jaket Parka Tundra','Celana Bulu Hangat','Boots Salju Tebal','Syal Salju Utara'],
  ['frost_monarch','Raja Es Beku',      'tundra',        ['boss','ore'],             'epic',      '#38bdf8','#f0f9ff','crown',     'royal','greaves','winged','fairy_wings','Mahkota Kristal Es','Mantel Raja Es','Celana Gletser','Sepatu Melayang Es','Sayap Kepingan Salju'],
  ['swamp_alch',   'Alkemis Rawa',      'swamp',         ['enemy','berry'],          'rare',      '#3f6212','#a3e635','wizard',    'robe', 'pants','boots','cape',       'Topi Penyihir Rawa','Jubah Alkemis Racun','Celana Lumut Rawa','Boots Anti-Asam','Jubah Kabut Hijau'],
  ['hydra_slayer', 'Pemburu Hydra',     'swamp',         ['boss'],                   'epic',      '#4d7c0f','#bef264','horns',     'armor_coat','greaves','heavy','dragon_wings','Helm Sisik Hydra','Baju Kulit Hydra','Celana Taring Rawa','Boots Cakar Hydra','Sayap Racun Hydra'],
  ['astral_mage',  'Penyihir Bintang',  'astral',        ['enemy','chest'],          'epic',      '#4c1d95','#e879f9','wizard',    'robe', 'pants','winged','cape',      'Topi Bintang Astral','Jubah Penyihir Kosmik','Celana Galaksi Ungu','Sepatu Melayang Bintang','Jubah Taburan Bintang'],
  ['void_reaper',  'Dewa Kegelapan',    'astral',        ['boss'],                   'legendary', '#1e1b4b','#f43f5e','horns',     'armor_coat','greaves','heavy','dragon_wings','Mahkota Gerhana Void','Mantel Kegelapan','Celana Bayangan','Boots Gerhana','Sayap Iblis Gerhana'],
  ['bali_adat',    'Adat Bali Agung',   'bali',          ['enemy','wood','chest'],   'rare',      '#b91c1c','#facc15','udeng',     'royal','sarong','geta','scarf',      'Udeng Emas Bali','Baju Safari Adat Bali','Kain Poleng & Kamen','Sandal Adat Bali','Selendang Songket Bali'],
  ['barong_spirit','Roh Barong Bali',   'bali',          ['boss','chest'],           'legendary', '#991b1b','#fde047','crown',     'royal','sarong','winged','halo_ring','Mahkota Agung Barong','Baju Emas Pura Meru','Kain Poleng Suci','Sepatu Emas Barong','Cincin Suci Barong'],
  ['sakura_samurai','Samurai Sakura',   'sakura',        ['enemy','wood','chest'],   'rare',      '#be185d','#fbcfe8','kabuto',    'haori','hakama','geta','scarf',      'Helm Kabuto Sakura','Haori Kelopak Sakura','Hakama Samurai','Sandal Geta Kayu','Selendang Kelopak Pink'],
  ['kitsune_noble','Kitsune Sembilan',  'sakura',        ['boss','berry'],           'legendary', '#f472b6','#fef08a','kitsune',   'haori','hakama','geta','fairy_wings','Kuping Kitsune Emas','Kimono Rubah Suci','Hakama Api Rubah','Geta Roh Sakura','Sayap Ekor Kitsune'],
  ['crystal_knight','Ksatria Prisma',   'crystal',       ['enemy','ore'],            'epic',      '#0284c7','#67e8f9','helmet',    'armor_coat','greaves','winged','cape','Helm Prisma Berlian','Baju Ksatria Kristal','Celana Berlian','Sepatu Cahaya Prisma','Jubah Sinar Kristal'],
  ['archon_prism', 'Archon Kristal',    'crystal',       ['boss','ore'],             'legendary', '#06b6d4','#e879f9','tiara',     'royal','greaves','winged','halo_ring','Mahkota Archon Prisma','Jubah Kristal Langit','Celana Energi Prisma','Sepatu Terbang Prisma','Cincin Prisma Langit'],
  ['atlantis_guard','Penjaga Bawah Laut','undersea',     ['enemy','chest'],          'epic',      '#0f766e','#22d3ee','tiara',     'armor_coat','sarong','boots','fairy_wings','Mahkota Karang Laut','Baju Sisik Atlantis','Kain Ombak Samudra','Sepatu Sirip Mutiara','Sayap Sirip Cahaya'],
  ['ocean_sovereign','Penguasa Samudra','undersea',      ['boss'],                   'mythic',    '#0891b2','#67e8f9','crown',     'royal','greaves','winged','halo_ring','Mahkota Trisula Abyss','Mantel Raja Samudra','Celana Palung Emas','Sepatu Ombak Dewa','Cincin Mutiara Abyss'],
  ['galaxy_pilot', 'Penjelajah Galaksi','galaxy',        ['enemy','chest'],          'epic',      '#312e81','#38bdf8','helmet',    'armor_coat','greaves','winged','cape','Helm Astronot Kosmik','Baju Zirah Nebula','Celana Bintang Nova','Sepatu Roket Galaksi','Jubah Kosmik Bercahaya'],
  ['galaxy_emperor','Kaisar Galaksi',   'galaxy',        ['boss'],                   'mythic',    '#6d28d9','#fde047','halo',      'royal','greaves','winged','halo_ring','Halo Kaisar Galaksi','Mantel Supernova','Celana Singularitas','Sepatu Cahaya Bintang','Cincin Galaksi Abadi'],
  ['dragon_emperor','Maharaja Naga',    'dragon_palace', ['boss','enemy','chest'],   'mythic',    '#991b1b','#facc15','horns',     'royal','hakama','heavy','dragon_wings','Mahkota Tanduk Maharaja','Jubah Naga Emas','Celana Kaisar Naga','Boots Cakar Naga Emas','Sayap Maharaja Naga'],
  ['pirate_king',  'Raja Bajak Laut',   'chest',         ['chest','enemy'],          'rare',      '#1e293b','#ef4444','pirate',    'haori','pants','boots','cape',       'Topi Kapten Bajak Laut','Mantel Kapten Laut','Celana Bajak Laut','Boots Kapten Kulit','Jubah Bendera Laut'],
  ['seraph_angel', 'Malaikat Seraphim', 'boss',          ['boss','chest'],           'mythic',    '#fef3c7','#fbbf24','halo',      'royal','pants','winged','angel_wings','Halo Cahaya Suci','Baju Putih Seraphim','Celana Emas Surga','Sepatu Sayap Malaikat','Sayap Malaikat Agung'],
  ['shadow_ninja', 'Ninja Bayangan',    'forest',        ['enemy','chest'],          'epic',      '#0f172a','#a855f7','udeng',     'tunic','hakama','boots','scarf',     'Ikat Kepala Shinobi','Baju Ninja Gelap','Hakama Bayangan','Sepatu Tabi Senyap','Syal Bayangan Ungu'],
  // === 40 KOLEKSI TAMBAHAN (TOTAL 72 TEMA × 5 SLOT = 360 PAKAIAN MODULAR!) ===
  ['farmer_straw', 'Petani Subur',      'village',       ['wood','berry','gather'],  'common',    '#ca8a04','#84cc16','straw_hat', 'tunic','pants','boots','scarf',      'Caping Jerami Petani','Kemeja Ladang Subur','Celana Kerja Sawah','Sepatu Kebun','Syal Panen Padi'],
  ['royal_chef',   'Koki Istana',       'village',       ['berry','chest','gather'], 'uncommon',  '#f8fafc','#ef4444','chef_hat',  'tunic','pants','boots','scarf',      'Topi Koki Tinggi','Jaket Koki Putih','Celana Garis Koki','Sepatu Dapur','Syal Koki Merah'],
  ['village_guard','Penjaga Desa',      'village',       ['enemy','chest'],          'uncommon',  '#1d4ed8','#f59e0b','helmet',    'armor_coat','greaves','heavy','cape','Helm Penjaga Desa','Zirah Garda Desa','Celana Besi Garda','Boots Garda Desa','Jubah Biru Garda'],
  ['meadow_bunny', 'Kelinci Padang',    'meadow',        ['berry','enemy','gather'], 'rare',      '#fbcfe8','#f472b6','bunny_ears','tunic','pants','winged','scarf',    'Kuping Kelinci Padang','Baju Lembut Kelinci','Celana Kapas Pink','Sepatu Lompat Kelinci','Syal Ekor Kelinci'],
  ['neko_wanderer','Pengelana Kucing',  'meadow',        ['enemy','chest','wood'],   'rare',      '#f59e0b','#fef3c7','cat_ears',  'parka','pants','boots','scarf',      'Kuping Kucing Oren','Jaket Neko Hangat','Celana Santai Neko','Boots Tapak Kucing','Syal Lonceng Emas'],
  ['sunflower_fae','Peri Bunga Matahari','meadow',       ['berry','gather','chest'], 'epic',      '#eab308','#4ade80','tiara',     'robe', 'sarong','winged','fairy_wings','Mahkota Bunga Matahari','Gaun Kelopak Surya','Rok Daun Matahari','Sepatu Serbuk Sari','Sayap Peri Matahari'],
  ['druid_elder',  'Druid Hutan Purba', 'forest',        ['wood','berry','boss'],    'epic',      '#15803d','#a3e635','feather_crown','robe','sarong','boots','cape',   'Mahkota Ranting Druid','Jubah Hijau Druid','Kain Lumut Purba','Boots Akar Hutan','Jubah Daun Abadi'],
  ['elf_archer',   'Pemanah Elf Rimba', 'forest',        ['enemy','wood'],           'rare',      '#047857','#fde047','adventurer','tunic','pants','winged','cape',     'Topi Pemburu Elf','Baju Kulit Elf','Celana Lincah Elf','Sepatu Angin Elf','Jubah Rimba Emas'],
  ['owl_sage',     'Pertapa Burung Hantu','forest',      ['chest','wood'],           'epic',      '#78350f','#fbbf24','feather_crown','robe','pants','boots','angel_wings','Topi Bulu Hantu','Jubah Pertapa Malam','Celana Cokelat Hutan','Sepatu Senyap Malam','Sayap Burung Hantu'],
  ['fisher_lake',  'Pemancing Danau',   'lake',          ['wood','gather','chest'],  'common',    '#0369a1','#fde047','straw_hat', 'parka','pants','boots','scarf',      'Caping Pemancing','Rompi Kantong Danau','Celana Pendek Air','Boots Karet Danau','Syal Jala Ikan'],
  ['water_spirit', 'Roh Air Danau',     'lake',          ['boss','chest'],           'epic',      '#38bdf8','#cffafe','tiara',     'robe', 'sarong','winged','crystal_wings','Tiara Tetesan Air','Jubah Gelombang Biru','Kain Air Mengalir','Sepatu Embun Terbang','Sayap Kristal Air'],
  ['swan_knight',  'Ksatria Angsa',     'lake',          ['enemy','boss'],           'legendary', '#f1f5f9','#38bdf8','helmet',    'royal','greaves','winged','angel_wings','Helm Bulu Angsa','Zirah Putih Angsa','Celana Perak Danau','Sepatu Sayap Angsa','Sayap Angsa Putih'],
  ['oasis_sultan', 'Sultan Oasis',      'desert',        ['chest','boss'],           'epic',      '#0f766e','#facc15','udeng',     'royal','hakama','boots','cape',      'Sorban Zamrud Sultan','Jubah Sutera Oasis','Celana Lebar Gurun','Sepatu Ujung Emas','Jubah Bintang Gurun'],
  ['anubis_guard', 'Penjaga Anubis',    'desert',        ['enemy','boss'],           'legendary', '#1e293b','#eab308','cat_ears',  'armor_coat','sarong','heavy','cape', 'Topeng Telinga Anubis','Zirah Emas Anubis','Kain Hitam Piramida','Boots Pasir Emas','Jubah Penjaga Makam'],
  ['sand_bandit',  'Perompak Pasir',    'desert',        ['enemy','ore'],            'rare',      '#92400e','#fb923c','udeng',     'tunic','pants','boots','scarf',      'Kain Wajah Gurun','Baju Kulit Pasir','Celana Kargo Gurun','Boots Pendaki Bukit','Syal Badai Debu'],
  ['phoenix_lord', 'Penguasa Phoenix',  'volcano',       ['boss','chest'],           'mythic',    '#ea580c','#fde047','feather_crown','royal','greaves','winged','phoenix_wings','Mahkota Bulu Phoenix','Jubah Api Abadi','Celana Bara Emas','Sepatu Sayap Api','Sayap Api Phoenix'],
  ['obsidian_knt', 'Ksatria Obsidian',  'volcano',       ['enemy','ore'],            'epic',      '#18181b','#f43f5e','helmet',    'armor_coat','greaves','heavy','dragon_wings','Helm Tanduk Obsidian','Zirah Baja Hitam','Celana Pelat Obsidian','Boots Besi Vulkanik','Sayap Hitam Magma'],
  ['pyro_mage',    'Penyihir Api',      'volcano',       ['enemy','chest'],          'rare',      '#b91c1c','#fbbf24','wizard',    'robe', 'pants','boots','phoenix_wings','Topi Penyihir Bara','Jubah Api Membara','Celana Abu Vulkanik','Boots Tahan Lava','Sayap Percikan Api'],
  ['viking_north', 'Viking Utara',      'tundra',        ['enemy','wood','ore'],     'rare',      '#475569','#e2e8f0','horns',     'parka','pants','heavy','cape',       'Helm Tanduk Viking','Baju Bulu Serigala','Celana Kulit Utara','Boots Bulu Viking','Jubah Bulu Beruang'],
  ['snow_bunny',   'Kelinci Salju',     'tundra',        ['berry','chest'],          'rare',      '#e0f2fe','#38bdf8','bunny_ears','parka','pants','boots','scarf',      'Kuping Kelinci Salju','Jaket Bulu Putih','Celana Hangat Salju','Boots Salju Empuk','Syal Biru Es'],
  ['glacier_angel','Malaikat Gletser',  'tundra',        ['boss','ore'],             'legendary', '#bae6fd','#ffffff','halo',      'royal','greaves','winged','crystal_wings','Halo Embun Beku','Mantel Gletser Suci','Celana Kristal Salju','Sepatu Meluncur Es','Sayap Kristal Gletser'],
  ['swamp_witch',  'Penyihir Rawa',     'swamp',         ['enemy','berry','chest'],  'rare',      '#581c87','#a3e635','wizard',    'robe', 'sarong','boots','cape',      'Topi Runcing Rawa','Gaun Sihir Rawa','Rok Racun Ungu','Boots Penyihir','Jubah Kabut Ungu'],
  ['plague_doc',   'Tabib Kabut Rawa',  'swamp',         ['enemy','chest'],          'epic',      '#1c1917','#84cc16','pirate',    'robe', 'pants','heavy','cape',       'Topi Tabib Kabut','Mantel Kulit Gelap','Celana Anti-Racun','Boots Lumpur Tebal','Jubah Tabib Rawa'],
  ['venom_knight', 'Ksatria Bisa',      'swamp',         ['boss','ore'],             'epic',      '#14532d','#bef264','helmet',    'armor_coat','greaves','heavy','dragon_wings','Helm Taring Bisa','Zirah Sisik Racun','Celana Asam Hijau','Boots Cakar Rawa','Sayap Bisa Naga'],
  ['star_oracle',  'Peramal Bintang',   'astral',        ['chest','enemy'],          'epic',      '#3730a3','#fde047','tiara',     'robe', 'sarong','winged','halo_ring',  'Tiara Konstelasi','Jubah Langit Malam','Kain Rasi Bintang','Sepatu Cahaya Bulan','Cincin Rasi Bintang'],
  ['eclipse_knt',  'Ksatria Gerhana',   'astral',        ['boss','ore'],             'legendary', '#0f172a','#fb923c','helmet',    'armor_coat','greaves','heavy','phoenix_wings','Helm Gerhana Matahari','Zirah Gelap Gerhana','Celana Korona Api','Boots Gerhana','Sayap Korona Gerhana'],
  ['nebula_cat',   'Kucing Astral',     'astral',        ['enemy','chest'],          'epic',      '#6d28d9','#e879f9','cat_ears',  'parka','pants','winged','fairy_wings','Kuping Kucing Kosmik','Jaket Nebula Ungu','Celana Bintang','Sepatu Gravitasi','Sayap Debu Bintang'],
  ['bali_dancer',  'Penari Pendet Bali','bali',          ['berry','chest','wood'],   'epic',      '#dc2626','#facc15','feather_crown','royal','sarong','geta','scarf',  'Gelungan Emas Bali','Kemben Songket Emas','Kain Prada Bali','Sandal Tari Bali','Selendang Tari Emas'],
  ['rangda_mystic','Mistis Rangda Bali','bali',          ['boss','enemy'],           'legendary', '#1c1917','#ef4444','horns',     'robe', 'sarong','geta','phoenix_wings','Mahkota Api Rangda','Jubah Poleng Mistis','Kain Barong Hitam','Sandal Api Purba','Sayap Api Pura'],
  ['bali_surfer',  'Anak Pantai Bali',  'bali',          ['wood','gather','chest'],  'rare',      '#06b6d4','#fde047','straw_hat', 'tunic','pants','geta','scarf',       'Topi Pantai Anyam','Kemeja Tropis Bali','Celana Ombak Kuta','Sandal Pantai','Kalung Bunga Kamboja'],
  ['sakura_miko',  'Miko Kuil Sakura',  'sakura',        ['berry','chest'],          'epic',      '#ffffff','#ef4444','tiara',     'haori','hakama','geta','scarf',      'Hiasan Rambut Miko','Baju Putih Kuil','Hakama Merah Suci','Sandal Zori Kuil','Pita Merah Sakura'],
  ['ronin_petal',  'Ronin Kelopak',     'sakura',        ['enemy','wood'],           'rare',      '#4c0519','#fda4af','straw_hat', 'haori','hakama','geta','cape',       'Topi Kasa Ronin','Haori Pengembara','Hakama Hitam Ronin','Geta Kayu Kuat','Jubah Angin Sakura'],
  ['shogun_gold',  'Shogun Agung',      'sakura',        ['boss'],                   'legendary', '#7f1d1d','#facc15','kabuto',    'armor_coat','hakama','heavy','phoenix_wings','Kabuto Tanduk Shogun','Zirah O-Yoroi Emas','Hakama Perang Shogun','Boots Baja Samurai','Sayap Panji Shogun'],
  ['diamond_miner','Penambang Berlian', 'crystal',       ['ore','gather'],           'rare',      '#0ea5e9','#e0f2fe','helmet',    'parka','greaves','heavy','jetpack',  'Helm Senter Berlian','Rompi Tambang Kristal','Celana Pelindung Prisma','Boots Anti-Pecah','Jetpack Tambang'],
  ['crystal_fae',  'Peri Kristal',      'crystal',       ['enemy','ore','chest'],    'epic',      '#67e8f9','#e879f9','tiara',     'robe', 'sarong','winged','crystal_wings','Mahkota Permata','Gaun Kilau Prisma','Rok Kaca Kristal','Sepatu Cahaya Berlian','Sayap Kristal Prisma'],
  ['mermaid_royal','Putri Samudra',     'undersea',      ['chest','berry','boss'],   'epic',      '#14b8a6','#f472b6','tiara',     'robe', 'sarong','winged','fairy_wings','Mahkota Mutiara Laut','Baju Sisik Mutiara','Kain Ekor Duyung','Sepatu Buih Ombak','Sayap Sirip Pelangi'],
  ['ghost_pirate', 'Bajak Laut Hantu',  'undersea',      ['enemy','boss'],           'legendary', '#064e3b','#2dd4bf','pirate',    'haori','pants','boots','cape',       'Topi Kapten Hantu','Mantel Terkutuk Laut','Celana Kapal Karam','Boots Karang Hantu','Jubah Kabut Samudra'],
  ['cyber_star',   'Cyber Starlord',    'galaxy',        ['enemy','chest','ore'],    'legendary', '#0284c7','#38bdf8','helmet',    'armor_coat','greaves','winged','jetpack','Helm Visor Neon','Baju Cyber Galaksi','Celana Exo-Suit','Sepatu Thruster Neon','Jetpack Plasma Bintang'],
  ['cosmic_valk',  'Valkyrie Galaksi',  'galaxy',        ['boss','chest'],           'mythic',    '#9333ea','#fde047','feather_crown','royal','greaves','winged','crystal_wings','Mahkota Sayap Valkyrie','Zirah Cahaya Nova','Celana Bintang Emas','Sepatu Sayap Supernova','Sayap Kristal Galaksi'],
  ['dragon_guard', 'Garda Istana Naga', 'dragon_palace', ['enemy','ore'],            'epic',      '#7c2d12','#fbbf24','kabuto',    'armor_coat','greaves','heavy','cape','Helm Sisik Naga','Zirah Garda Merah','Celana Pelat Naga','Boots Baja Istana','Jubah Emas Istana'],
  ['jade_dragon',  'Naga Giok Langit',  'dragon_palace', ['boss','chest'],           'mythic',    '#059669','#fde047','horns',     'royal','hakama','winged','dragon_wings','Tanduk Naga Giok','Jubah Kaisar Giok','Hakama Sutra Zamrud','Sepatu Awan Giok','Sayap Naga Giok'],
  ['thunder_god',  'Dewa Petir Langit', 'boss',          ['boss'],                   'mythic',    '#1e3a8a','#facc15','halo',      'royal','hakama','winged','halo_ring', 'Halo Petir Abadi','Jubah Badai Petir','Hakama Halilintar','Sepatu Kilat Dewa','Cincin Gendang Petir'],
  ['moon_goddess', 'Dewi Bulan Perak',  'astral',        ['boss','chest'],           'mythic',    '#e2e8f0','#818cf8','tiara',     'robe', 'sarong','winged','angel_wings','Mahkota Bulan Sabit','Gaun Cahaya Bulan','Kain Perak Rembulan','Sepatu Sinar Bulan','Sayap Perak Rembulan'],
  ['time_keeper',  'Penjaga Waktu',     'galaxy',        ['boss','chest'],           'mythic',    '#b45309','#38bdf8','crown',     'royal','pants','winged','halo_ring', 'Mahkota Jam Pasir','Mantel Kronos Emas','Celana Dimensi Waktu','Sepatu Langkah Waktu','Cincin Roda Waktu'],
];

const COSTUMES = {};
const COSTUME_ORDER = [];
const SLOT_ICONS = { hat: '🎩', top: '👕', pants: '👖', shoes: '👢', cape: '🪽' };
const SOURCE_LABELS = { boss: 'Boss', enemy: 'Musuh', chest: 'Peti', wood: 'Tebang Pohon', ore: 'Tambang Batu', berry: 'Panen Berry', gather: 'Alam' };

for (const row of COSTUME_THEMES) {
  const [key, themeName, biomeTag, sources, rarity, mainCol, accCol, hSt, tSt, pSt, sSt, cSt, hNm, tNm, pNm, sNm, cNm] = row;
  const defs = [
    ['hat',   hSt, hNm],
    ['top',   tSt, tNm],
    ['pants', pSt, pNm],
    ['shoes', sSt, sNm],
    ['cape',  cSt, cNm],
  ];
  const srcText = sources.map(s => SOURCE_LABELS[s] || s).join(' / ');
  for (const [slot, style, name] of defs) {
    const id = `cos_${key}_${slot}`;
    COSTUMES[id] = {
      id, name, slot, style, theme: themeName, biome: biomeTag, sources, rarity,
      color: mainCol, accent: accCol, icon: SLOT_ICONS[slot],
      desc: `Tema ${themeName} · Sumber: ${srcText} (${BIOME_NAMES[biomeTag] || 'Semua Map'})`,
    };
    COSTUME_ORDER.push(id);
  }
}

function rollCostumeDrop(source, biome = 'meadow', ownedList = []) {
  const owned = new Set(ownedList || []);
  // Prioritize matching biome + source, then source-only, then any unowned costume
  let pool = COSTUME_ORDER.filter(id => {
    const c = COSTUMES[id];
    const matchSrc = c.sources.includes(source) || (source === 'gather' && (c.sources.includes('wood') || c.sources.includes('ore') || c.sources.includes('berry')));
    const matchBiome = c.biome === biome || c.biome === source;
    return matchSrc && matchBiome;
  });
  if (pool.length < 3) {
    const extra = COSTUME_ORDER.filter(id => COSTUMES[id].sources.includes(source) || COSTUMES[id].biome === biome);
    pool = [...new Set([...pool, ...extra])];
  }
  if (!pool.length) pool = COSTUME_ORDER;
  // Prefer unowned items (80% chance to pick one the player doesn't have yet!)
  const unowned = pool.filter(id => !owned.has(id));
  if (unowned.length && Math.random() < 0.85) return unowned[Math.floor(Math.random() * unowned.length)];
  const anyUnowned = COSTUME_ORDER.filter(id => !owned.has(id));
  if (anyUnowned.length && source === 'boss') return anyUnowned[Math.floor(Math.random() * anyUnowned.length)];
  return pool[Math.floor(Math.random() * pool.length)];
}

export {
  T_WATER, T_GRASS, T_FOREST, T_SAND, T_STONE, T_BASALT, T_LAVA, T_ROAD, T_BRIDGE, T_PLAZA, T_SHALLOW,
  T_SNOW, T_SWAMP, T_ASTRAL, T_WHITE_SAND, T_TROPICAL, T_RICE, T_TROPICAL_WATER,
  T_SAKURA, T_PETAL_PATH, T_CRYSTAL, T_UNDERSEA, T_GALAXY, T_DRAGON_FLOOR,
  BIOME_NAMES, REALM_TRANSITIONS, MOUNTS, MOUNT_ORDER, PETS, PET_ORDER, CLOAK_COLORS, TEAMS,
  SPELLS, SPELL_ORDER, SPELL_CATS, BOSS_SKILL_BY_TYPE, RARITY_INFO,
  PARTS, ITEMS, ENEMY_TYPES, BOSS_TIERS, ENEMY_WEAPON_DROP, BOSS_WEAPON_DROP,
  COSTUMES, COSTUME_SLOTS, COSTUME_ORDER, rollCostumeDrop,
  STRUCT_TYPES, STRUCT_ORDER, SUMMON_TYPES, SUMMON_ORDER, BOSS_ALTAR_SPECS, SHOP_STOCK, LOOT_TABLES,
  pickWeighted, rollGearLoot, rollPartLoot, itemStatText,
  NOTE, BGM_TRACKS, BOSS_BGM_MAP,
  clamp, lerp, dist, randRange, mulberry32, hash2D, smoothNoise,
};
