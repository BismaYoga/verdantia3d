import * as THREE from './vendor/three.module.min.js';
import * as D from './game-data.js';
import {
  stdMat, basicMat, getGeo, freezeStatic, getWaterTex, getTerrainTex, getGlowTex, createGlowSprite,
  createHeroModel, disposeHeroModel, createNpcModel, createMountModel, createEnemyModel, createPetModel,
  createLandmarkModel, getInstancedPropDefs, getGroundFoliageDefs, foliageWindUniform,
  createHouseModel, createVillageCenterModel, createVillageSupportProp, getVillageSupportInstancedDefs,
  createArchedBridgeModel, createWaterfallModel,
  createShrineModel, createChestModel, createAltarModel, createCampfireModel,
  createStructModel, createWeaponMesh, createShieldMesh,
} from './models-3d.js';

const {
  MAP_W, MAP_H, TILE, WORLD_W, WORLD_H, UNIT_SCALE, TILE_3D,
  VILLAGE_CX, VILLAGE_CY, VILLAGE_R, VILLAGE_CORE_SAFE_R, mapV30ToV31,
  T_WATER, T_GRASS, T_FOREST, T_SAND, T_STONE, T_BASALT, T_LAVA, T_ROAD, T_BRIDGE, T_PLAZA, T_SHALLOW,
  T_SNOW, T_SWAMP, T_ASTRAL, T_WHITE_SAND, T_TROPICAL, T_RICE, T_TROPICAL_WATER,
  T_SAKURA, T_PETAL_PATH, T_CRYSTAL, T_UNDERSEA, T_GALAXY, T_DRAGON_FLOOR,
  BIOME_NAMES, REALM_TRANSITIONS, MOUNTS, MOUNT_ORDER, PETS, PET_ORDER, CLOAK_COLORS,
  SPELLS, SPELL_ORDER, BOSS_SKILL_BY_TYPE,
  PARTS, ITEMS, ENEMY_TYPES, ENEMY_WEAPON_DROP, BOSS_WEAPON_DROP,
  COSTUMES, COSTUME_SLOTS, COSTUME_ORDER, rollCostumeDrop,
  STRUCT_TYPES, SUMMON_TYPES, BOSS_ALTAR_SPECS,
  rollGearLoot, rollPartLoot, getItem,
  NOTE, BGM_TRACKS, BOSS_BGM_MAP,
  clamp, lerp, dist, randRange, hash2D, smoothNoise,
} = D;

const CHUNK_TILES = 16;
const SAVE_KEY = 'verdantia3d_save_v1';
const TOKEN_KEY = 'verdantia3d_token_v1';
const BGM_KEY = 'verdantia3d_bgm_v1';
const DEFAULT_BGM_KEY = 'verdantia3d_defbgm_v1';
const BGM_VOL_KEY = 'verdantia3d_bgmvol_v1';
const ZOOM_KEY = 'verdantia3d_zoom_v1';
const CAM_FOLLOW_KEY = 'verdantia3d_camfollow_v1';
const MOTION_DRS_KEY = 'verdantia3d_mdrs_v1';
const GFX_KEY = 'verdantia3d_gfx_v1';
const TOD_KEY = 'verdantia3d_tod_v1';
const LAYOUT_KEY = 'verdantia3d_layout_v1';
const BUILD_GRID = 48;

const GFX_PRESETS = {
  ultra: { label: '⚡ Turbo 60', chunkR: 1, chunkR2: 1, shadows: false, shadowSize: 256,  maxDpr: 0.72, folDensity: 0.0,  ambCount: 0,  cullDist: 1050, maxPeers: 8,  far: 128, autoScale: true },
  low:   { label: 'Hemat',      chunkR: 1, chunkR2: 2, shadows: false, shadowSize: 256,  maxDpr: 0.90, folDensity: 0.20, ambCount: 8,  cullDist: 1380, maxPeers: 10, far: 165, autoScale: true },
  med:   { label: 'Seimbang',   chunkR: 2, chunkR2: 4, shadows: true,  shadowSize: 512,  maxDpr: 1.00, folDensity: 0.40, ambCount: 14, cullDist: 1780, maxPeers: 14, far: 210, autoScale: true },
  high:  { label: 'Tinggi',     chunkR: 2, chunkR2: 5, shadows: true,  shadowSize: 1024, maxDpr: 1.35, folDensity: 0.85, ambCount: 24, cullDist: 2350, maxPeers: 16, far: 270, autoScale: false },
};

const toX3 = (wx) => (wx - WORLD_W / 2) * UNIT_SCALE;
const toZ3 = (wy) => (wy - WORLD_H / 2) * UNIT_SCALE;
const fromX3 = (x3) => x3 / UNIT_SCALE + WORLD_W / 2;
const fromZ3 = (z3) => z3 / UNIT_SCALE + WORLD_H / 2;

const BIOME_SKY = {
  village:       { sky: 0x7ec8f2, fog: 0x9cd8f5, sun: 0xfff7dc, hemi: 0xbde0ff, ground: 0x4d7c3f, density: 0.0068 },
  meadow:        { sky: 0x7ac7f0, fog: 0x9fd8f5, sun: 0xfff7dc, hemi: 0xc2e6ff, ground: 0x4d7c3f, density: 0.0068 },
  forest:        { sky: 0x5ca48c, fog: 0x6ea88e, sun: 0xe6f8d8, hemi: 0x8cc9a8, ground: 0x264c2b, density: 0.0086 },
  lake:          { sky: 0x6ec5eb, fog: 0x8ed6f2, sun: 0xffffff, hemi: 0xb5e6ff, ground: 0x2f6a7d, density: 0.0068 },
  desert:        { sky: 0xf4c88c, fog: 0xf0c994, sun: 0xffe4ad, hemi: 0xffdfad, ground: 0x9c7a42, density: 0.0072 },
  volcano:       { sky: 0x3b1f22, fog: 0x54241e, sun: 0xff8a4c, hemi: 0x99422b, ground: 0x2d1818, density: 0.0092 },
  tundra:        { sky: 0xb9dff4, fog: 0xcde9f7, sun: 0xeaf6ff, hemi: 0xd9f1ff, ground: 0x7ea5bd, density: 0.0075 },
  swamp:         { sky: 0x41593c, fog: 0x4c6844, sun: 0xc4e09e, hemi: 0x6d8f5d, ground: 0x253822, density: 0.0102 },
  astral:        { sky: 0x1e1342, fog: 0x2a1b59, sun: 0xd8b4fe, hemi: 0x6d4aff, ground: 0x1d1338, density: 0.0082 },
  bali:          { sky: 0x56c8f5, fog: 0x8de0fb, sun: 0xfff3cc, hemi: 0x9ae6ff, ground: 0x3ca35e, density: 0.0060 },
  sakura:        { sky: 0xf9b8d4, fog: 0xfcd0e4, sun: 0xffeef6, hemi: 0xffcde3, ground: 0x995d7a, density: 0.0066 },
  crystal:       { sky: 0x2b4e9e, fog: 0x3d6bc4, sun: 0xcffafe, hemi: 0x7dd3fc, ground: 0x1e3a78, density: 0.0074 },
  undersea:      { sky: 0x0b4b6b, fog: 0x0e638a, sun: 0x67e8f9, hemi: 0x22d3ee, ground: 0x09354d, density: 0.0098 },
  galaxy:        { sky: 0x0a0720, fog: 0x170d40, sun: 0xe879f9, hemi: 0x7c3aed, ground: 0x120a30, density: 0.0080 },
  dragon_palace: { sky: 0x3a0d0e, fog: 0x5c1414, sun: 0xfb923c, hemi: 0xb91c1c, ground: 0x2f0b0c, density: 0.0084 },
};

const MAP_BIOME_LABELS = [
  ['Desa Rimbun', VILLAGE_CX, VILLAGE_CY, '#fef08a'],
  ...[
    ['Hutan', 50, 50, '#86efac'], ['Danau', 45, 152, '#7dd3fc'],
    ['Gurun', 152, 152, '#fde68a'], ['Vulkanik', 158, 45, '#fb923c'], ['Tundra', 28, 55, '#e0f2fe'],
    ['Rawa', 100, 174, '#a3e635'], ['Astral', 166, 168, '#d8b4fe'], ['Bali', 245, 105, '#5eead4'],
    ['Sakura', 100, 240, '#fbcfe8'], ['Kristal', 240, 240, '#7dd3fc'],
    ['Laut', 348, 135, '#22d3ee'], ['Galaksi', 128, 348, '#c084fc'], ['Naga', 348, 348, '#fb923c'],
  ].map(([lbl, ox, oy, col]) => { const [nx, ny] = mapV30ToV31(ox, oy); return [lbl, Math.round(nx), Math.round(ny), col]; }),
];

const IS_NATIVE_APP = !!(typeof window !== 'undefined' && ((window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) || (location.protocol === 'https:' && location.hostname === 'localhost')));
const CLOUD_HTTP_BASE = 'https://bisma1821.tail5d542c.ts.net/game3d';
const CLOUD_WS_URL = 'wss://bisma1821.tail5d542c.ts.net/game3d/ws';
const apiBase = () => (IS_NATIVE_APP ? `${CLOUD_HTTP_BASE}/api` : (location.pathname.startsWith('/game3d') ? '/game3d/api' : '/api'));
const sfxBase = () => (IS_NATIVE_APP ? './sfx/' : (location.pathname.startsWith('/game3d') ? '/game3d/sfx/' : '/sfx/'));
const bgmBase = () => (IS_NATIVE_APP ? './bgm/' : (location.pathname.startsWith('/game3d') ? '/game3d/bgm/' : '/bgm/'));

/* =========================================================
   REAL RECORDED CC0 AUDIO ENGINE + EPIC ORCHESTRAL MP3 BGM
   ========================================================= */
const BGM_CATALOG = [
  // Regional Biome & Boss Tracks (used automatically in Auto mode!)
  { id: 'heroic_quest',   file: 'heroic_quest.mp3',   name: '⚔️ Petualangan Semangat',   vibe: 'Padang & Jelajah Upbeat Heroik',        group: 'biome' },
  { id: 'festival_dance', file: 'festival_dance.mp3', name: '🎪 Festival Desa Ceria',    vibe: 'Desa Rimbun — Rancak & Meriah',         group: 'biome' },
  { id: 'overworld_jrpg', file: 'overworld_jrpg.mp3', name: '🌲 Hutan Overworld JRPG',   vibe: 'Hutan Bisikan — Megah & Semangat',      group: 'biome' },
  { id: 'choco_run',      file: 'choco_run.mp3',      name: '💧 Danau Ceria Upbeat',     vibe: 'Danau Kristal — Ringan & Cepat',        group: 'biome' },
  { id: 'desert',         file: 'desert.mp3',         name: '🏜️ Gurun Eksotis',         vibe: 'Gurun Surya — Nuansa Padang Pasir',     group: 'biome' },
  { id: 'battle',         file: 'battle.mp3',         name: '🌋 Puncak Vulkanik',        vibe: 'Vulkanik — Orkestra Dramatis',          group: 'biome' },
  { id: 'tundra_snow',    file: 'tundra_snow.mp3',    name: '❄️ Salju Tundra',           vibe: 'Reruntuhan Beku — Sejuk & Magis',       group: 'biome' },
  { id: 'swamp_mystery',  file: 'swamp_mystery.mp3',  name: '☠️ Misteri Rawa Gelap',     vibe: 'Rawa Beracun — Misterius & Seru',       group: 'biome' },
  { id: 'bali_tropical',  file: 'bali_tropical.ogg',  name: '🏝️ Pulau Bali Tropis',      vibe: 'Bali Tropis — Pantai & Ceria',          group: 'biome', fallback: 'choco_run' },
  { id: 'sakura_theme',   file: 'sakura_theme.mp3',   name: '🌸 Negeri Sakura',          vibe: 'Negeri Sakura — Nuansa Jepang',         group: 'biome' },
  { id: 'crystal_realm',  file: 'crystal_realm.mp3',  name: '💎 Ngarai Kristal',         vibe: 'Ngarai Kristal — Berkilau & Fantasi',   group: 'biome' },
  { id: 'undersea_realm', file: 'undersea_realm.mp3', name: '🌊 Kerajaan Bawah Laut',    vibe: 'Samudra — Dalam & Mengalir',            group: 'biome' },
  { id: 'night',          file: 'night.mp3',          name: '🌌 Astral & Alam Galaksi',  vibe: 'Astral & Galaksi — Kosmik Megah',       group: 'biome' },
  { id: 'fast_quest',     file: 'fast_quest.mp3',     name: '🏯 Istana Naga (Jelajah)',  vibe: 'Istana Naga — Tempo Cepat & Penuh Aksi',group: 'biome' },
  // Boss & High-Energy Battle Tracks
  { id: 'boss',           file: 'boss.mp3',           name: '👑 Boss Epik Orkestra',     vibe: 'Boss Klasik — Orkestra Megah',          group: 'boss' },
  { id: 'hero_battle',    file: 'hero_battle.mp3',    name: '🔥 Boss Semangat Tempur',   vibe: 'Boss Padang/Hutan/Gurun — JRPG Cepat',  group: 'boss' },
  { id: 'sakura_boss',    file: 'sakura_boss.mp3',    name: '🌸 Boss Bali & Sakura',     vibe: 'Boss Barong/Shogun/Kitsune — Anime',    group: 'boss' },
  { id: 'epic_rock',      file: 'epic_rock.mp3',      name: '🎸 Boss Rock Epik',         vibe: 'Boss Es/Rawa/Kristal/Laut — Rock',      group: 'boss' },
  { id: 'dragon_boss',    file: 'dragon_boss.mp3',    name: '🐉 Boss Naga & Vulkanik',   vibe: 'Boss Naga & Lava — Epik Berapi-api',    group: 'boss' },
  { id: 'boss_epic2',     file: 'boss_epic2.mp3',     name: '🌌 Boss Dewa & Galaksi',    vibe: 'Boss Astral/Galaksi/Lv.700+ — Final',   group: 'boss' },
  { id: 'adventure',      file: 'adventure.mp3',      name: '🍃 Santai / Melow',         vibe: 'Tenang & Santai (Opsional)',            group: 'boss' },
];
const BGM_FILE_MAP = Object.fromEntries(BGM_CATALOG.map(t => [t.id, t.file]));
const BGM_META_MAP = Object.fromEntries(BGM_CATALOG.map(t => [t.id, t]));
const BIOME_BGM_MAP = {
  village:       'festival_dance',
  meadow:        'heroic_quest',
  forest:        'overworld_jrpg',
  lake:          'choco_run',
  desert:        'desert',
  volcano:       'battle',
  tundra:        'tundra_snow',
  swamp:         'swamp_mystery',
  astral:        'night',
  bali:          'bali_tropical',
  sakura:        'sakura_theme',
  crystal:       'crystal_realm',
  undersea:      'undersea_realm',
  galaxy:        'night',
  dragon_palace: 'fast_quest',
};
function pickBossBgmForPlace(boss, biome) {
  const bt = String(boss?.type || '').toLowerCase();
  const lvl = boss?.level || boss?.spec?.level || 1;
  if (biome === 'dragon_palace' || biome === 'volcano' || bt.includes('dragon') || bt.includes('drake') || bt.includes('magma') || bt.includes('inferno') || bt.includes('volcan')) return 'dragon_boss';
  if (biome === 'bali' || biome === 'sakura' || bt.includes('barong') || bt.includes('rangda') || bt.includes('sakura') || bt.includes('kitsune') || bt.includes('shogun')) return 'sakura_boss';
  if (biome === 'astral' || biome === 'galaxy' || lvl >= 700 || bt.includes('void') || bt.includes('galaxy') || bt.includes('cosmos') || bt.includes('multiverse') || bt.includes('omega')) return 'boss_epic2';
  if (biome === 'tundra' || biome === 'swamp' || biome === 'crystal' || biome === 'undersea' || bt.includes('frost') || bt.includes('hydra') || bt.includes('crystal') || bt.includes('ocean') || bt.includes('leviathan')) return 'epic_rock';
  if (bt === 'boss' || lvl >= 25) return 'boss';
  return 'hero_battle';
}
const SFX_MANIFEST = {
  sword1:    ['sword1.wav'],
  sword2:    ['sword2.wav'],
  sword3:    ['sword3.wav'],
  equip:     ['sword_draw.wav'],
  hit:       ['hit.ogg', 'hit.wav'],
  hit2:      ['hit2.ogg', 'hit.wav'],
  crit:      ['crit.ogg', 'sword_draw.wav'],
  dash:      ['dash.wav'],
  magic:     ['magic.wav'],
  spell:     ['spell.ogg', 'spell.wav'],
  fire:      ['fire.ogg', 'magic.wav'],
  boom:      ['boom.ogg', 'boom.wav'],
  chop:      ['chop.ogg', 'wood.wav'],
  chop2:     ['chop2.ogg', 'wood.wav'],
  mine:      ['mine.ogg', 'mine.wav'],
  mine2:     ['mine2.ogg', 'mine.wav'],
  heal:      ['heal.wav'],
  coin:      ['coin.wav'],
  levelup:   ['levelup.ogg', 'levelup.wav'],
  victory:   ['victory.ogg', 'levelup.wav'],
  boss_roar: ['boss_roar.ogg', 'boss_roar.wav'],
  boss_cast: ['boss_cast.ogg', 'boss_cast.wav'],
  mob_die:   ['mob_die.ogg', 'mob_die.wav'],
  hurt:      ['hurt.ogg', 'hurt.wav'],
};

class AudioEngine {
  constructor() {
    this.ctx = null; this.sfxGain = null;
    this.track = 'heroic_quest'; this.muted = false; this.unlocked = false;
    this.buffers = new Map();
    this.loading = new Set();
    this.lastPlayed = new Map();
    this.preloaded = false;
    this.bgmAudios = new Map();
    this.activeBgm = null;
    this.bgmTargetVol = clamp(parseFloat(localStorage.getItem(BGM_VOL_KEY) || '0.38') || 0.38, 0, 1);
    this.canOgg = (() => {
      try { return !!document.createElement('audio').canPlayType('audio/ogg; codecs="vorbis"'); } catch (_) { return false; }
    })();
  }
  resolveBgmKey(name) {
    if (BGM_FILE_MAP[name]) {
      const meta = BGM_META_MAP[name];
      if (meta && meta.file.endsWith('.ogg') && !this.canOgg && meta.fallback) return meta.fallback;
      return name;
    }
    if (!name) return 'heroic_quest';
    const s = String(name).toLowerCase();
    if (s.includes('boss') || s.includes('dragon') || s.includes('omega') || s.includes('coloss')) return 'boss';
    if (s.includes('battle') || s.includes('combat')) return 'battle';
    if (s.includes('desert') || s.includes('volcan') || s.includes('sun')) return 'desert';
    if (s.includes('night') || s.includes('void') || s.includes('astral') || s.includes('galaxy') || s.includes('shadow')) return 'night';
    return 'heroic_quest';
  }
  getOrCreateBgm(key) {
    let a = this.bgmAudios.get(key);
    if (!a) {
      a = new Audio(bgmBase() + (BGM_FILE_MAP[key] || 'heroic_quest.mp3'));
      a.loop = true;
      a.preload = 'auto';
      a.volume = this.muted ? 0 : this.bgmTargetVol;
      this.bgmAudios.set(key, a);
    }
    return a;
  }
  setBgmVolume(v) {
    this.bgmTargetVol = clamp(Number(v) || 0, 0, 1);
    localStorage.setItem(BGM_VOL_KEY, String(this.bgmTargetVol));
    if (this.activeBgm && !this.muted) this.activeBgm.volume = this.bgmTargetVol;
  }
  startActiveBgm() {
    if (!this.unlocked || this.muted) return;
    const key = this.resolveBgmKey(this.track);
    const next = this.getOrCreateBgm(key);
    if (this.activeBgm && this.activeBgm !== next) {
      const prev = this.activeBgm;
      try { prev.pause(); } catch (_) {}
      next.volume = 0.04;
    }
    this.activeBgm = next;
    if (next.paused) next.play().catch(() => {});
  }
  tickFade(dt) {
    if (!this.activeBgm || this.muted) return;
    const tgt = this.bgmTargetVol;
    if (Math.abs(this.activeBgm.volume - tgt) > 0.01) {
      this.activeBgm.volume = clamp(this.activeBgm.volume + (tgt - this.activeBgm.volume) * Math.min(1, dt * 3.5), 0, 1);
    } else {
      this.activeBgm.volume = tgt;
    }
  }
  unlock() {
    this.unlocked = true;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.muted ? 0 : 0.72;
        this.sfxGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    if (!this.preloaded && this.ctx) {
      this.preloaded = true;
      for (const key of Object.keys(SFX_MANIFEST)) this.loadSfx(key);
    }
    this.startActiveBgm();
  }
  loadSfx(key) {
    if (!this.ctx || this.buffers.has(key) || this.loading.has(key)) return;
    const files = SFX_MANIFEST[key];
    if (!files || !files.length) return;
    this.loading.add(key);
    const chosen = (this.canOgg || files.length === 1) ? files[0] : files[files.length - 1];
    fetch(sfxBase() + chosen)
      .then((r) => r.ok ? r.arrayBuffer() : null)
      .then((ab) => (ab && this.ctx ? this.ctx.decodeAudioData(ab) : null))
      .then((buf) => { if (buf) this.buffers.set(key, buf); })
      .catch(() => {
        if (files.length > 1 && chosen !== files[files.length - 1]) {
          fetch(sfxBase() + files[files.length - 1])
            .then((r) => r.ok ? r.arrayBuffer() : null)
            .then((ab) => (ab && this.ctx ? this.ctx.decodeAudioData(ab) : null))
            .then((buf) => { if (buf) this.buffers.set(key, buf); })
            .catch(() => {});
        }
      });
  }
  playSfx(key, vol = 0.52, pitchJitter = 0.07) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running' || !this.sfxGain) return;
    const now = performance.now();
    if (now - (this.lastPlayed.get(key) || 0) < 42) return;
    this.lastPlayed.set(key, now);
    const buf = this.buffers.get(key);
    if (!buf) { this.loadSfx(key); return; }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    if (pitchJitter > 0) src.playbackRate.value = 1 + (Math.random() * 2 - 1) * pitchJitter;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(g);
    g.connect(this.sfxGain);
    src.start(0);
  }
  setMuted(m) {
    this.muted = m;
    if (this.sfxGain && this.ctx) this.sfxGain.gain.setTargetAtTime(m ? 0 : 0.72, this.ctx.currentTime, 0.05);
    if (this.activeBgm) {
      if (m) { try { this.activeBgm.pause(); } catch (_) {} }
      else if (this.unlocked) { this.activeBgm.volume = this.bgmTargetVol; this.activeBgm.play().catch(() => {}); }
    }
  }
  setTrack(name) {
    const k = this.resolveBgmKey(name);
    if (this.track !== k) {
      this.track = k;
      this.startActiveBgm();
    } else if (this.unlocked && !this.muted && this.activeBgm && this.activeBgm.paused) {
      this.activeBgm.play().catch(() => {});
    }
  }
  sfxTone(freq, dur = 0.08, type = 'triangle', vol = 0.13, endFreq = null) {
    this.playSfx(freq > 450 ? 'levelup' : freq < 180 ? 'boom' : 'magic', Math.min(0.6, vol * 2.5));
  }
}

/* =========================================================
   VERDANTIA 3D ENGINE (Instanced + Budgeted Chunks + AOI + Zero-GC)
   ========================================================= */
export function startVerdantia3D(ui) {
  const audio = new AudioEngine();
  const world = D.generateWorldData();
  const instDefs = getInstancedPropDefs();
  const foliageDefs = getGroundFoliageDefs();

  let started = false, paused = false;
  let authToken = localStorage.getItem(TOKEN_KEY) || '';
  let authUser = null;
  let bgmMode = localStorage.getItem(BGM_KEY) || 'auto';
  let defaultBgm = BGM_FILE_MAP[localStorage.getItem(DEFAULT_BGM_KEY)] ? localStorage.getItem(DEFAULT_BGM_KEY) : 'heroic_quest';
  let viewZoom = clamp(parseFloat(localStorage.getItem(ZOOM_KEY) || '1') || 1, 0.65, 1.55);
  let gfxKey = GFX_PRESETS[localStorage.getItem(GFX_KEY)] ? localStorage.getItem(GFX_KEY) : (IS_NATIVE_APP ? 'low' : 'med');
  let gfx = GFX_PRESETS[gfxKey];
  let todMode = ['auto', 'day', 'sunset', 'night'].includes(localStorage.getItem(TOD_KEY)) ? localStorage.getItem(TOD_KEY) : 'auto';
  let dayPhase = 0.24; // 0=midnight, 0.25=morning/day, 0.5=noon, 0.75=golden sunset
  let lastRealm = 'village', currentBiome = 'village';
  let compassTarget = null; // { x, y, label, color }

  // Persistent Game State
  function defaultSave() {
    return {
      name: 'Pengelana', cloak: CLOAK_COLORS[0], team: 'SOLO',
      level: 1, xp: 0, coins: 120, ore: 8, wood: 8, potions: 5, elixirs: 1, berries: 5,
      hp: 160, stamina: 100,
      weaponId: 'wood_sword', armorId: 'traveler_tunic', shieldId: 'wood_shield', accessoryId: null,
      bag: { wood_sword: 1, traveler_tunic: 1, wood_shield: 1 },
      parts: { blade_iron: 1, hilt_wood: 1, gem_wind: 1 },
      customItems: {},
      upgrades: { sword: 1, armor: 1, boots: 1, magic: 1, crit: 1, luck: 1 },
      shrines: [false, false, false, false],
      bossDefeated: false,
      bossKills: 0,
      unlockedSpells: [], unlockedMounts: [], activeMount: null,
      ownedPets: [], activePet: null,
      ownedCostumes: [],
      outfit: { hat: null, top: null, pants: null, shoes: null, cape: null },
      spellSlots: ['arcane', 'fireball', 'heal_aura'],
      openedChests: [], structures: [],
      scrolls: { wolf_spirit: 1, healer_wisp: 1 },
      mapVer: 31,
      x: (VILLAGE_CX + 0.5) * TILE, y: (VILLAGE_CY + 2.8) * TILE,
    };
  }
  function normalizeSave(raw) {
    const merged = Object.assign(defaultSave(), raw && typeof raw === 'object' ? raw : {});
    // Gracefully remap pre-v31 coordinates onto the 536x536 3x-Village map so returning players stay in their biome!
    if (raw && typeof raw === 'object' && raw.mapVer !== 31) {
      const remapPx = (px, py) => {
        const tx = px / TILE, ty = py / TILE;
        const dOld = dist(tx, ty, 100, 100);
        if (dOld <= 35) return [(tx + (VILLAGE_CX - 100)) * TILE, (ty + (VILLAGE_CY - 100)) * TILE];
        const [nx, ny] = mapV30ToV31(tx, ty);
        return [nx * TILE, ny * TILE];
      };
      if (Number.isFinite(raw.x) && Number.isFinite(raw.y)) {
        const [nx, ny] = remapPx(raw.x, raw.y);
        merged.x = nx; merged.y = ny;
      }
      if (Array.isArray(merged.structures)) {
        merged.structures = merged.structures.map(s => {
          if (!s || !Number.isFinite(s.x) || !Number.isFinite(s.y)) return s;
          const [nx, ny] = remapPx(s.x, s.y);
          return Object.assign({}, s, { x: Math.round(nx), y: Math.round(ny) });
        });
      }
      merged.mapVer = 31;
    }
    if (!Array.isArray(merged.ownedCostumes)) merged.ownedCostumes = [];
    if (!Array.isArray(merged.ownedPets)) merged.ownedPets = [];
    merged.ownedPets = merged.ownedPets.filter(id => !!PETS[id]);
    merged.activePet = (merged.activePet && PETS[merged.activePet]) ? merged.activePet : null;
    const minKills = (Array.isArray(merged.unlockedSpells) ? merged.unlockedSpells.length : 0) + (merged.bossDefeated ? 1 : 0);
    merged.bossKills = Math.max(Math.round(Number(merged.bossKills) || 0), minKills);
    const baseOut = { hat: null, top: null, pants: null, shoes: null, cape: null };
    if (merged.outfit && typeof merged.outfit === 'object') {
      for (const k of ['hat', 'top', 'pants', 'shoes', 'cape']) {
        baseOut[k] = (merged.outfit[k] && COSTUMES[merged.outfit[k]]) ? merged.outfit[k] : null;
      }
    }
    merged.outfit = baseOut;
    return merged;
  }
  let gs = defaultSave();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) { const p = JSON.parse(raw); if (p && typeof p === 'object') gs = normalizeSave(p); }
  } catch (_) {}

  function resolveOutfitObjects(outfitIds) {
    const out = { hat: null, top: null, pants: null, shoes: null, cape: null };
    if (!outfitIds || typeof outfitIds !== 'object') return out;
    for (const k of ['hat', 'top', 'pants', 'shoes', 'cape']) {
      const id = outfitIds[k];
      out[k] = (id && COSTUMES[id]) ? COSTUMES[id] : null;
    }
    return out;
  }
  function outfitKey(outfitIds) {
    if (!outfitIds || typeof outfitIds !== 'object') return '||||';
    return `${outfitIds.hat || ''}|${outfitIds.top || ''}|${outfitIds.pants || ''}|${outfitIds.shoes || ''}|${outfitIds.cape || ''}`;
  }
  function grantPetUnlock(petId, reason = '') {
    const spec = PETS[petId];
    if (!spec) return false;
    gs.ownedPets = Array.isArray(gs.ownedPets) ? gs.ownedPets : [];
    if (gs.ownedPets.includes(petId)) return false;
    gs.ownedPets.push(petId);
    if (!gs.activePet) { gs.activePet = petId; syncHeroPetVisual(); }
    ui.toast(`Pet Baru Terbuka: ${spec.name}!${reason ? ' (' + reason + ')' : ''}`);
    spawnFloatText(player.x, player.y, `Pet: ${spec.name}!`, spec.accent || '#fde047');
    audio.playSfx('victory', 0.55, 0.05);
    return true;
  }

  function grantCostumeDrop(source, biome, chance = 1.0) {
    if (chance < 1 && Math.random() > chance) return null;
    gs.ownedCostumes = Array.isArray(gs.ownedCostumes) ? gs.ownedCostumes : [];
    const id = rollCostumeDrop(source, biome || currentBiome, gs.ownedCostumes);
    const item = COSTUMES[id];
    if (!item) return null;
    const isNew = !gs.ownedCostumes.includes(id);
    if (isNew) {
      gs.ownedCostumes.push(id);
      if (gs.ownedCostumes.length >= 15) grantPetUnlock('light_fairy', '15 Kostum');
      if (gs.ownedCostumes.length >= 35) grantPetUnlock('astro_cat', '35 Kostum');
    } else gs.coins = (gs.coins || 0) + 15;
    return { item, isNew };
  }

  const dev = { god: false, noCd: false, speedMult: 1, dmgMult: 1, scale: 1 };
  const isDevAccount = () => !!(authUser && authUser.username === 'bisma');

  const player = {
    x: gs.x || (VILLAGE_CX + 0.5) * TILE, y: gs.y || (VILLAGE_CY + 2.8) * TILE, yaw: Math.PI,
    z: 0, vz: 0, coyoteTimer: 0, jumpBufTimer: 0, jumpHeld: false, gliding: false, plunging: false,
    takeoffTimer: 0, landSquashTimer: 0, wadeRippleT: 0, slopePitch: 0, glideFxT: 0,
    hp: gs.hp || 160, maxHp: 160, stamina: 100, maxStamina: 100, oxygen: 100,
    atkCd: 0, dashCd: 0, dashTimer: 0, healCd: 0, skillCds: [0, 0, 0],
    swingTimer: 0, skillAnimTimer: 0, combo: 0, comboReset: 0, celebrateTimer: 0,
    hurtTimer: 0, poisonTimer: 0, slowTimer: 0,
    shieldHp: 0, shieldTimer: 0, orbitTimer: 0, orbitTick: 0, walkPhase: 0, walking: false,
  };

  const WING_CAPE_STYLES = new Set(['angel_wings', 'dragon_wings', 'phoenix_wings', 'fairy_wings', 'crystal_wings', 'jetpack']);
  function hasGlideWings() {
    const capeId = gs.outfit && gs.outfit.cape;
    const cape = capeId && COSTUMES[capeId];
    return !!(cape && WING_CAPE_STYLES.has(cape.style));
  }
  function jumpPress() {
    if (!started || paused) return;
    audio.unlock();
    player.jumpHeld = true;
    player.jumpBufTimer = 0.16;
  }
  function jumpRelease() {
    player.jumpHeld = false;
    player.gliding = false;
  }

  let _statsFrameId = -1, _statsCache = null, _frameCounter = 0;
  function calcStats() {
    if (_statsFrameId === _frameCounter && _statsCache) return _statsCache;
    const w = getItem(gs.weaponId, gs.customItems) || ITEMS.wood_sword;
    const a = getItem(gs.armorId, gs.customItems) || ITEMS.traveler_tunic;
    const s = gs.shieldId ? getItem(gs.shieldId, gs.customItems) : null;
    const ac = gs.accessoryId ? getItem(gs.accessoryId, gs.customItems) : null;
    const pet = (gs.activePet && PETS[gs.activePet]) ? PETS[gs.activePet] : null;
    const pb = pet?.bonus || {};
    const u = gs.upgrades || {};
    const maxHp = Math.round(140 + (gs.level - 1) * 42 + ((u.armor || 1) - 1) * 35 + (a.hp || 0) + (s?.hp || 0) + (ac?.hp || 0));
    const atk = Math.round((14 + (gs.level - 1) * 8 + ((u.sword || 1) - 1) * 9 + (w.atk || 0) + (ac?.atk || 0)) * (1 + (pb.atkPct || 0)) * (isDevAccount() ? dev.dmgMult : 1));
    const def = Math.round(((gs.level - 1) * 1.6 + ((u.armor || 1) - 1) * 3 + (a.def || 0) + (s?.def || 0) + (ac?.def || 0)) * (1 + (pb.defPct || 0)));
    const spdBase = (235 + ((u.boots || 1) - 1) * 14 + (a.spd || 0) + (ac?.spd || 0)) * (1 + (pb.spdPct || 0));
    const mount = gs.activeMount ? MOUNTS[gs.activeMount] : null;
    const spd = spdBase * (mount ? mount.speedMult : 1) * (player.slowTimer > 0 ? 0.62 : 1) * (isDevAccount() ? dev.speedMult : 1);
    const crit = clamp(0.08 + ((u.crit || 1) - 1) * 0.03 + (w.crit || 0) + (ac?.crit || 0) + (pb.crit || 0), 0, 0.85);
    const lifesteal = (w.lifesteal || 0) + (ac?.lifesteal || 0);
    const regen = (a.regen || 0) + (s?.regen || 0) + (ac?.regen || 0) + (pb.regen || 0);
    const magicMult = 1 + ((u.magic || 1) - 1) * 0.10 + (w.magicBonus || 0) + (a.magicBonus || 0) + (s?.magicBonus || 0) + (ac?.magicBonus || 0) + (pb.magicBonus || 0);
    const coinMult = 1 + (pb.coinMult || 0);
    const petLuck = pb.luck || 0;
    const block = s?.block || 0;
    const range = 115 + (w.range || 0) * 1.8;
    const atkCd = Math.max(0.14, (w.atkCd || 0.24) * 0.95);
    const xpNeed = Math.round(90 * Math.pow(1.16, Math.min(80, gs.level - 1)) + gs.level * 120);
    _statsCache = { maxHp, atk, def, spd, crit, lifesteal, regen, magicMult, coinMult, petLuck, block, range, atkCd, xpNeed, weapon: w, armor: a, shield: s, pet };
    _statsFrameId = _frameCounter;
    return _statsCache;
  }

  /* =========================================================
     THREE.JS RENDERER + ZERO-GC SCRATCH OBJECTS
     ========================================================= */
  const canvas = document.getElementById('game-canvas');
  const fxOverlay = document.getElementById('fx-overlay');
  const fxCtx = fxOverlay.getContext('2d');
  const minimapCanvas = document.getElementById('minimap-canvas');
  const mmCtx = minimapCanvas ? minimapCanvas.getContext('2d') : null;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: gfxKey === 'high', stencil: false, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BIOME_SKY.village.sky);
  scene.fog = new THREE.FogExp2(BIOME_SKY.village.fog, BIOME_SKY.village.density);

  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.5, gfx.far);
  let camAutoFollow = localStorage.getItem(CAM_FOLLOW_KEY) !== 'off';
  let motionDrsEnabled = localStorage.getItem(MOTION_DRS_KEY) !== 'off';
  let camYaw = 0, camPitch = 0.70, camShake = 0;
  let camManualHold = 0;
  let prevFrameCamYaw = 0, prevFrameCamPitch = 0.70, camTurningTimer = 0, camDeferAccum = 0, deferHeavyWork = false;
  let motionDprMult = 1.0, motionDrsHold = 0, lastAppliedDpr = 0;
  let _shadersWarmedKey = '', worldVisualsReady = false, startingUp = false;
  const wrapAngle = (a) => {
    a = (a + Math.PI) % (Math.PI * 2);
    return a < 0 ? a + Math.PI : a - Math.PI;
  };

  const hemiLight = new THREE.HemisphereLight(0xcbe8ff, 0x4b7444, 0.82);
  scene.add(hemiLight);
  const sunLight = new THREE.DirectionalLight(0xfff7dc, 1.42);
  sunLight.position.set(30, 42, 22);
  sunLight.shadow.camera.near = 6;
  sunLight.shadow.camera.far = 140;
  const sCam = 36;
  sunLight.shadow.camera.left = -sCam; sunLight.shadow.camera.right = sCam;
  sunLight.shadow.camera.top = sCam; sunLight.shadow.camera.bottom = -sCam;
  sunLight.shadow.bias = -0.0008;
  sunLight.shadow.normalBias = 0.11;
  scene.add(sunLight, sunLight.target);
  // Soft opposite-horizon sky bounce light (shadowless = 0 GPU cost!) so shaded backs of hills stay rich & readable!
  const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.36);
  fillLight.position.set(-24, 18, -20);
  scene.add(fillLight);
  // Real Dynamic 3D PointLight Pool — 3 world lights + 1 hero light (4 total, permanently visible -> zero shader recompile!)
  const MAX_WORLD_LIGHTS = 3;
  const worldLights = []; // { x, y, h, color, baseInt, dist, flicker }
  const lampGlowSprites = []; // { sprite, baseScale, baseOp }
  let lampGlowMat = null; // Single-draw-call Points material for all ~102 village lamp & torch halos!
  const lightPool = Array.from({ length: MAX_WORLD_LIGHTS }, () => {
    const pl = new THREE.PointLight(0xfbbf24, 0, 28, 1.45);
    pl.visible = true; // Never toggle .visible! Prevents 200ms shader-recompile freezes while walking!
    scene.add(pl);
    return pl;
  });
  // Soft personal hero night lantern (also permanently visible -> zero shader recompile!)
  const heroNightLight = new THREE.PointLight(0xfde68a, 0, 16, 1.65);
  heroNightLight.visible = true;
  scene.add(heroNightLight);
  let lastLightScanT = -99, lastGlowPower = -1;
  const cachedBestLights = [];
  let sunDirX = 0.54, sunDirY = 0.76, sunDirZ = 0.36;

  let lastChunkKey = '';
  let dynDprScale = 1.0;
  let ambGeo = null, ambPoints = null, skyDome = null, cloudMesh = null, faunaMesh = null;
  const loadedChunks = new Map(); // "cx,cy" -> { group, animatedProps, terrainGeo, riverGeo, chunkPropIds, propRecs }
  const chunkCache = new Map();   // LRU cache of up to 10 recently evicted chunks -> 0ms instant restore!
  const CHUNK_CACHE_MAX = 10;
  const chunkQueue = [];
  const queuedKeys = new Set();
  function disposeChunkObj(ch) {
    if (ch.terrainGeo) ch.terrainGeo.dispose();
    if (ch.riverGeo) ch.riverGeo.dispose();
  }
  function applyRendererDpr(force = false) {
    const baseDpr = Math.min(window.devicePixelRatio || 1, gfx.maxDpr);
    const effDpr = Math.max(0.55, baseDpr * dynDprScale * motionDprMult);
    if (!force && Math.abs(effDpr - lastAppliedDpr) < 0.02) return;
    lastAppliedDpr = effDpr;
    renderer.setPixelRatio(effDpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  }
  function applyGfxPreset(key) {
    const prevKey = gfxKey;
    gfxKey = GFX_PRESETS[key] ? key : 'med';
    gfx = GFX_PRESETS[gfxKey];
    localStorage.setItem(GFX_KEY, gfxKey);
    dynDprScale = 1.0;
    motionDprMult = 1.0;
    motionDrsHold = 0;
    applyRendererDpr(true);
    // Ultra PC cinematic tone mapping & soft shadows ONLY on 'high'; zero overhead on Turbo/Hemat/Seimbang!
    renderer.toneMapping = gfxKey === 'high' ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping;
    renderer.toneMappingExposure = gfxKey === 'high' ? 1.04 : 1.0;
    renderer.shadowMap.enabled = gfx.shadows;
    renderer.shadowMap.autoUpdate = false; // Manual half-rate shadow updates on Seimbang -> cuts GPU shadow cost 50%!
    renderer.shadowMap.type = gfxKey === 'high' ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
    sunLight.castShadow = gfx.shadows;
    const scBound = gfxKey === 'high' ? 36 : 26;
    sunLight.shadow.camera.left = -scBound; sunLight.shadow.camera.right = scBound;
    sunLight.shadow.camera.top = scBound; sunLight.shadow.camera.bottom = -scBound;
    sunLight.shadow.camera.updateProjectionMatrix();
    if (sunLight.shadow.mapSize.width !== gfx.shadowSize) {
      sunLight.shadow.mapSize.set(gfx.shadowSize, gfx.shadowSize);
      if (sunLight.shadow.map) { sunLight.shadow.map.dispose(); sunLight.shadow.map = null; }
    }
    if (gfx.shadows) renderer.shadowMap.needsUpdate = true;
    camera.far = gfx.far;
    camera.updateProjectionMatrix();
    if (skyDome) skyDome.scale.setScalar(gfx.far * 0.88);
    if (cloudMesh) cloudMesh.visible = gfxKey !== 'ultra';
    if (faunaMesh) faunaMesh.visible = gfxKey !== 'ultra';
    fxOverlay.width = window.innerWidth;
    fxOverlay.height = window.innerHeight;
    if (ambGeo && ambPoints) {
      ambGeo.setDrawRange(0, gfx.ambCount || 0);
      ambPoints.visible = (gfx.ambCount || 0) > 0;
    }
    if (worldVisualsReady) applyHouseShadowFlags();
    if (prevKey !== gfxKey && (loadedChunks.size > 0 || chunkCache.size > 0)) {
      for (const [k, ch] of loadedChunks) {
        chunkGroup.remove(ch.group);
        disposeChunkObj(ch);
        if (ch.chunkPropIds) for (const pid of ch.chunkPropIds) propInstanceMap.delete(pid);
        loadedChunks.delete(k);
      }
      for (const ch of chunkCache.values()) disposeChunkObj(ch);
      chunkCache.clear();
      chunkQueue.length = 0;
      queuedKeys.clear();
    }
    lastChunkKey = '';
  }
  applyGfxPreset(gfxKey);

  // Pre-allocated scratch objects (Zero-GC render loop!)
  const _v3 = new THREE.Vector3();
  const _v3b = new THREE.Vector3();
  const _cSky = new THREE.Color();
  const _cFog = new THREE.Color();
  const _cSun = new THREE.Color();
  const _cHemi = new THREE.Color();
  const _cGnd = new THREE.Color();
  const _ray = new THREE.Raycaster();
  const _ndc = new THREE.Vector2();
  const _gPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const _hit3 = new THREE.Vector3();
  const _dummy = new THREE.Object3D();

  const chunkGroup = new THREE.Group();
  const staticGroup = new THREE.Group();
  const structGroup = new THREE.Group();
  const entityGroup = new THREE.Group();
  const peerGroup = new THREE.Group();
  const fxGroup = new THREE.Group();
  scene.add(chunkGroup, staticGroup, structGroup, entityGroup, peerGroup, fxGroup);

  // Lightweight starfield (visible at Night + Galaxy & Astral)
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(320 * 3);
  for (let i = 0; i < 320; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 240;
    starPos[i * 3 + 1] = 26 + Math.random() * 68;
    starPos[i * 3 + 2] = (Math.random() - 0.5) * 240;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starField = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xe2e8f0, size: 1.0, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  starField.visible = false;
  scene.add(starField);

  // 1-Draw-Call Gradient Sky Dome (Zenith -> Mid -> Horizon, shifts with Biome & Day/Sunset/Night!)
  const skyGeo = new THREE.SphereGeometry(1, 16, 12);
  const skyVCount = skyGeo.attributes.position.count;
  const skyCols = new Float32Array(skyVCount * 3);
  skyGeo.setAttribute('color', new THREE.BufferAttribute(skyCols, 3));
  const skyMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false });
  skyDome = new THREE.Mesh(skyGeo, skyMat);
  skyDome.scale.setScalar(gfx.far * 0.88);
  skyDome.renderOrder = -2;
  scene.add(skyDome);
  const _cSkyTop = new THREE.Color(0x38bdf8), _cSkyMid = new THREE.Color(0x7ec8f2), _cSkyHor = new THREE.Color(0xe0f2fe), _cTmp = new THREE.Color();
  let skyUpdateTimer = 0;
  function updateSkyDomeGradient(topCol, midCol, horCol) {
    const pos = skyGeo.attributes.position.array;
    const col = skyGeo.attributes.color.array;
    for (let i = 0; i < skyVCount; i++) {
      const ny = clamp(pos[i * 3 + 1], -0.2, 1.0);
      if (ny >= 0.25) {
        const t = (ny - 0.25) / 0.75;
        _cTmp.copy(midCol).lerp(topCol, t);
      } else {
        const t = clamp((ny + 0.2) / 0.45, 0, 1);
        _cTmp.copy(horCol).lerp(midCol, t);
      }
      col[i * 3] = _cTmp.r; col[i * 3 + 1] = _cTmp.g; col[i * 3 + 2] = _cTmp.b;
    }
    skyGeo.attributes.color.needsUpdate = true;
  }
  updateSkyDomeGradient(_cSkyTop, _cSkyMid, _cSkyHor);

  // Orbiting Glowing Sun & Moon Discs with Additive Fake-Bloom Halo!
  const celestialGroup = new THREE.Group();
  const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(3.8, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfff7cc, fog: false }));
  const sunHalo = createGlowSprite('#fde047', 22, 0.78);
  sunHalo.material.fog = false;
  sunDisc.add(sunHalo);
  const moonDisc = new THREE.Mesh(new THREE.SphereGeometry(2.8, 12, 10), new THREE.MeshBasicMaterial({ color: 0xe2e8f0, fog: false }));
  const moonHalo = createGlowSprite('#93c5fd', 15, 0.56);
  moonHalo.material.fog = false;
  moonDisc.add(moonHalo);
  celestialGroup.add(sunDisc, moonDisc);
  scene.add(celestialGroup);

  // 1-Draw-Call Drifting Low-Poly Fluffy Clouds!
  const CLOUD_COUNT = 20;
  const cloudGeo = new THREE.DodecahedronGeometry(3.2, 1);
  const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.76, fog: true, depthWrite: false });
  cloudMesh = new THREE.InstancedMesh(cloudGeo, cloudMat, CLOUD_COUNT);
  cloudMesh.frustumCulled = false;
  const cloudSeeds = Array.from({ length: CLOUD_COUNT }, (_, i) => ({
    ox: (Math.random() - 0.5) * 180,
    oz: (Math.random() - 0.5) * 180,
    y: 26 + (i % 5) * 2.8,
    sx: 1.5 + Math.random() * 1.9,
    sy: 0.36 + Math.random() * 0.24,
    sz: 0.95 + Math.random() * 1.1,
    spd: 1.2 + Math.random() * 1.3,
  }));
  cloudMesh.visible = gfxKey !== 'ultra';
  scene.add(cloudMesh);

  // 1-Draw-Call World-Space Ambient Living Fauna (subtle, sparse Butterflies / Fireflies — zero visual clutter!)
  const FAUNA_COUNT = 5;
  const faunaGeo = new THREE.OctahedronGeometry(0.13, 0);
  const faunaMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.72 });
  faunaMesh = new THREE.InstancedMesh(faunaGeo, faunaMat, FAUNA_COUNT);
  faunaMesh.frustumCulled = false;
  const initPx3 = toX3(player.x), initPz3 = toZ3(player.y);
  const faunaSeeds = Array.from({ length: FAUNA_COUNT }, (_, i) => {
    const a = (i / FAUNA_COUNT) * Math.PI * 2 + Math.random() * 0.4;
    const r = 10 + Math.random() * 18;
    return {
      wx: initPx3 + Math.cos(a) * r,
      wz: initPz3 + Math.sin(a) * r,
      yOff: 1.1 + (i % 3) * 0.75 + Math.random() * 0.4,
      heading: Math.random() * Math.PI * 2,
      turnRate: (Math.random() - 0.5) * 1.4,
      turnTimer: 1 + Math.random() * 2.5,
      spd: 1.1 + (i % 3) * 0.32,
      ph: Math.random() * Math.PI * 2,
    };
  });
  faunaMesh.visible = gfxKey !== 'ultra';
  scene.add(faunaMesh);

  // 1-Draw-Call True World-Space Ambient Weather Particles (delicate, sparse fireflies/petals/snow/rain!)
  const AMB_COUNT = 24;
  ambGeo = new THREE.BufferGeometry();
  const ambPos = new Float32Array(AMB_COUNT * 3);
  const ambSeed = new Float32Array(AMB_COUNT);
  const ambVelX = new Float32Array(AMB_COUNT);
  const ambVelZ = new Float32Array(AMB_COUNT);
  for (let i = 0; i < AMB_COUNT; i++) {
    ambPos[i * 3] = initPx3 + (Math.random() - 0.5) * 56;
    ambPos[i * 3 + 1] = 0.7 + Math.random() * 11.5;
    ambPos[i * 3 + 2] = initPz3 + (Math.random() - 0.5) * 56;
    ambSeed[i] = Math.random() * Math.PI * 2;
    ambVelX[i] = (Math.random() - 0.5) * 1.2;
    ambVelZ[i] = (Math.random() - 0.5) * 1.2;
  }
  ambGeo.setAttribute('position', new THREE.BufferAttribute(ambPos, 3));
  const ambMat = new THREE.PointsMaterial({
    color: 0xfef08a,
    map: getGlowTex(),
    size: 0.40,
    transparent: true,
    opacity: 0.52,
    alphaTest: 0.02,
    depthWrite: false,
  });
  ambPoints = new THREE.Points(ambGeo, ambMat);
  ambPoints.frustumCulled = false;
  ambGeo.setDrawRange(0, gfx.ambCount || 0);
  ambPoints.visible = (gfx.ambCount || 0) > 0;
  scene.add(ambPoints);

  /* =========================================================
     HERO, MOUNT & PERMANENT COMPANION PET VISUALS
     ========================================================= */
  let heroModel = null, activeMountVisual = null, activeMountId = null, orbitBladesMesh = null;
  let heroPetVisual = null, activeHeroPetId = null;
  const heroPetPos = { x: player.x - 42, y: player.y + 32, yaw: 0, phase: 0 };

  function syncHeroPetVisual() {
    const pid = (gs.activePet && PETS[gs.activePet]) ? gs.activePet : null;
    if (activeHeroPetId === pid) return;
    if (heroPetVisual) { scene.remove(heroPetVisual.root); heroPetVisual = null; }
    activeHeroPetId = pid;
    if (pid) {
      heroPetVisual = createPetModel(pid, PETS[pid]);
      heroPetPos.x = player.x - Math.sin(player.yaw) * 46 + Math.cos(player.yaw) * 32;
      heroPetPos.y = player.y - Math.cos(player.yaw) * 46 - Math.sin(player.yaw) * 32;
      heroPetPos.yaw = player.yaw;
      heroPetVisual.root.position.set(toX3(heroPetPos.x), getSurfaceY(heroPetPos.x, heroPetPos.y, true), toZ3(heroPetPos.y));
      scene.add(heroPetVisual.root);
    }
  }

  function rebuildHeroVisual() {
    if (heroModel) { scene.remove(heroModel.root); disposeHeroModel(heroModel); }
    const w = getItem(gs.weaponId, gs.customItems) || ITEMS.wood_sword;
    const s = gs.shieldId ? getItem(gs.shieldId, gs.customItems) : null;
    heroModel = createHeroModel(gs.cloak || '#059669', w, s, { outfit: resolveOutfitObjects(gs.outfit) });
    scene.add(heroModel.root);
    orbitBladesMesh = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const bm = createWeaponMesh({ shape: 'blade', bladeColor: '#34d399', hiltColor: '#065f46', gemColor: '#6ee7b7', rarity: 'legendary' });
      const ang = (i / 3) * Math.PI * 2;
      bm.position.set(Math.cos(ang) * 2.4, 0.9, Math.sin(ang) * 2.4);
      bm.rotation.set(Math.PI / 2, ang, 0);
      orbitBladesMesh.add(bm);
    }
    orbitBladesMesh.visible = false;
    heroModel.root.add(orbitBladesMesh);
    activeMountId = null;
    syncMountVisual();
    syncHeroPetVisual();
  }
  function syncMountVisual() {
    if (!heroModel || activeMountId === gs.activeMount) return;
    activeMountId = gs.activeMount;
    while (heroModel.mountSlot.children.length) heroModel.mountSlot.remove(heroModel.mountSlot.children[0]);
    activeMountVisual = null;
    if (activeMountId && MOUNTS[activeMountId]) {
      activeMountVisual = createMountModel(activeMountId);
      heroModel.mountSlot.add(activeMountVisual.group);
    }
  }
  rebuildHeroVisual();

  /* =========================================================
     INSTANCED + BUDGETED CHUNK STREAMING (1 chunk / frame!)
     + CONTINUOUS WATERTIGHT TERRAIN HEIGHTFIELD
     ========================================================= */

  // O(1) Precomputed 3D Heightfield corner lookup (Highlands, Hills, Valleys, Dunes, Rivers & Flatten Pads!)
  function cornerHeight(vx, vy) {
    const cx = clamp(vx, 0, MAP_W), cy = clamp(vy, 0, MAP_H);
    return world.heightMap[cy * (MAP_W + 1) + cx];
  }

  // Exact curved 3D Arched Wooden Bridge deck height (allows walking smoothly UP & OVER every river bridge!)
  function getBridgeDeckY(wx, wy) {
    const brs = world.bridges;
    if (!brs || !brs.length) return null;
    for (let i = 0; i < brs.length; i++) {
      const br = brs[i];
      const dxPx = wx - br.x, dyPx = wy - br.y;
      if (Math.abs(dxPx) > 420 || Math.abs(dyPx) > 420) continue;
      const dx3 = dxPx * UNIT_SCALE, dz3 = dyPx * UNIT_SCALE;
      const cr = Math.cos(br.rot || 0), sr = Math.sin(br.rot || 0);
      const lx = dx3 * cr - dz3 * sr;
      const lz = dx3 * sr + dz3 * cr;
      const lenM = Math.max(8.5, (br.len || 5.4) * 2.67);
      if (Math.abs(lx) <= 2.45 && Math.abs(lz) <= lenM * 0.5 + 0.55) {
        const f = clamp(lz / lenM + 0.5, 0, 1);
        const baseY = br.baseY ?? ((br.waterH ?? 0) + 0.24);
        return baseY + Math.sin(f * Math.PI) * 0.56 + 0.14;
      }
    }
    return null;
  }

  // Exact barycentric terrain height matching buildChunk's triangle split (+ walkable 3D Arched Bridges!)
  function getRawTerrainHeight(wx, wy) {
    const gx = clamp(wx / TILE, 0, MAP_W - 0.001);
    const gy = clamp(wy / TILE, 0, MAP_H - 0.001);
    const tx = Math.floor(gx), ty = Math.floor(gy);
    const fx = gx - tx, fz = gy - ty;
    const h00 = cornerHeight(tx, ty);
    const h10 = cornerHeight(tx + 1, ty);
    const h01 = cornerHeight(tx, ty + 1);
    const h11 = cornerHeight(tx + 1, ty + 1);
    if (fx + fz <= 1) return h00 + fx * (h10 - h00) + fz * (h01 - h00);
    return h11 + (1 - fx) * (h01 - h11) + (1 - fz) * (h10 - h11);
  }
  function getTerrainHeight(wx, wy) {
    const rawH = getRawTerrainHeight(wx, wy);
    const brY = getBridgeDeckY(wx, wy);
    return brY !== null ? Math.max(rawH, brY) : rawH;
  }

  function getWaterLevelAt(wx, wy) {
    const tx = clamp(Math.floor(wx / TILE), 0, MAP_W - 1);
    const ty = clamp(Math.floor(wy / TILE), 0, MAP_H - 1);
    const idx = ty * MAP_W + tx;
    if (world.riverMask[idx] > 0) return world.riverWaterH[idx];
    return -0.22;
  }

  function getSurfaceY(wx, wy, flying = false) {
    const brY = getBridgeDeckY(wx, wy);
    const th = getRawTerrainHeight(wx, wy);
    if (brY !== null) return Math.max(th, brY);
    const tx = clamp(Math.floor(wx / TILE), 0, MAP_W - 1);
    const ty = clamp(Math.floor(wy / TILE), 0, MAP_H - 1);
    const idx = ty * MAP_W + tx;
    const t = world.tiles[idx];
    if (world.isWaterTile(t)) {
      const wl = world.riverMask[idx] > 0 ? world.riverWaterH[idx] : -0.22;
      return flying ? Math.max(wl + 0.14, th) : Math.max(wl - 0.30, th);
    }
    if (t === T_LAVA) return flying ? Math.max(-0.12, th) : Math.max(-0.36, th);
    return th;
  }

  const propsByChunk = new Map();
  for (let idx = 0; idx < world.props.length; idx++) {
    const p = world.props[idx];
    p._idx = idx;
    const cx = Math.floor(p.x / TILE / CHUNK_TILES), cy = Math.floor(p.y / TILE / CHUNK_TILES);
    const k = `${cx},${cy}`;
    if (!propsByChunk.has(k)) propsByChunk.set(k, []);
    propsByChunk.get(k).push(p);
  }
  const propInstanceMap = new Map(); // prop._idx -> { ims, idx, parts, px, baseY, pz, rotY, sc }
  const shakingProps = new Set();
  const respawningProps = new Set();

  // Unified prop type & natural organic scale helper (100% shared between InstancedMesh rendering & trunk-base collision!)
  const STD_TREE_TYPES = new Set([
    'oak', 'pine', 'snow_pine', 'palm', 'frangipani', 'sakura_tree', 'willow_tree',
    'bamboo_cluster', 'banana_tree', 'cactus', 'charred_tree', 'glow_shroom',
    'crystal_spire', 'coral_tree', 'sea_kelp',
  ]);
  const GIANT_FLORA_TYPES = new Set([
    'great_oak', 'giant_pine', 'giant_snow_pine', 'great_sakura', 'giant_palm',
    'giant_bamboo', 'giant_shroom', 'ancient_volcano_tree', 'giant_cactus',
    'giant_crystal', 'giant_coral',
  ]);
  function getEffectivePropType(p, tileT) {
    if (tileT === T_SNOW) {
      if (p.type === 'pine') return 'snow_pine';
      if (p.type === 'giant_pine') return 'giant_snow_pine';
    }
    return p.type;
  }
  function getPropScale(effType, tx, ty) {
    const h = hash2D(tx, ty, 67);
    if (GIANT_FLORA_TYPES.has(effType)) return 0.94 + h * 0.34; // 0.94x..1.28x -> towering 10m..17m monuments!
    if (STD_TREE_TYPES.has(effType)) return 0.90 + h * 0.42;    // 0.90x..1.32x -> lush natural height variety!
    return 0.88 + h * 0.26;
  }

  function getPropGrowthScale(p) {
    if (p.hp > 0) return 1;
    const rem = p.respawn || 0;
    if (rem > 21) return 0; // Felled for first 4 seconds, then visibly sprouts & grows back!
    return clamp(0.18 + ((21 - rem) / 21) * 0.76, 0.18, 0.94);
  }

  function updatePropInstanceMatrix(p, shakeAmt = 0) {
    const rec = propInstanceMap.get(p._idx);
    if (!rec) return;
    const growth = getPropGrowthScale(p);
    const tiltX = shakeAmt > 0 ? Math.sin(globalTime * 55 + p._idx) * shakeAmt * 0.24 : 0;
    const tiltZ = shakeAmt > 0 ? Math.cos(globalTime * 48 + p._idx) * shakeAmt * 0.24 : 0;
    const effSc = rec.sc * growth;
    for (let j = 0; j < rec.parts.length; j++) {
      const part = rec.parts[j];
      const ox = part.x || 0, oz = part.z || 0;
      const rx = ox * Math.cos(rec.rotY) - oz * Math.sin(rec.rotY);
      const rz = ox * Math.sin(rec.rotY) + oz * Math.cos(rec.rotY);
      _dummy.position.set(rec.px + rx * effSc, rec.baseY + (part.y || 0) * effSc, rec.pz + rz * effSc);
      _dummy.rotation.set((part.rx || 0) + tiltX, rec.rotY + (part.ry || 0), (part.rz || 0) + tiltZ);
      _dummy.scale.setScalar(effSc);
      _dummy.updateMatrix();
      rec.ims[j].setMatrixAt(rec.idx, _dummy.matrix);
      rec.ims[j].instanceMatrix.needsUpdate = true;
    }
  }

  const terrainTex = getTerrainTex();
  const waterTex = getWaterTex();
  const riverTex = waterTex.clone();
  riverTex.needsUpdate = true;
  riverTex.wrapS = riverTex.wrapT = THREE.RepeatWrapping;
  riverTex.repeat.set(1, 1);
  // Smooth shaded terrain with analytical heightfield corner normals -> ZERO straight black lines on grass!
  const terrainMat = new THREE.MeshLambertMaterial({ vertexColors: true, map: terrainTex, flatShading: false });
  const chunkWaterGeo = getGeo('chunk_water_shared', () => new THREE.PlaneGeometry(CHUNK_TILES * TILE_3D, CHUNK_TILES * TILE_3D));
  const chunkWaterMat = stdMat('#38bdf8', { map: waterTex, texKey: 'water_caustic', trans: true, op: 0.64 });
  const riverWaterMat = new THREE.MeshLambertMaterial({ vertexColors: true, map: riverTex, transparent: true, opacity: 0.72, side: THREE.DoubleSide });

  function cornerNormal(vx, vy) {
    const hL = cornerHeight(vx - 1, vy), hR = cornerHeight(vx + 1, vy);
    const hU = cornerHeight(vx, vy - 1), hD = cornerHeight(vx, vy + 1);
    const nx = hL - hR, ny = TILE_3D * 2.0, nz = hU - hD;
    const inv = 1 / Math.hypot(nx, ny, nz);
    return [nx * inv, ny * inv, nz * inv];
  }

  // Smooth corner-blended vertex color: eliminates harsh blocky tile edges between Road/Grass & ALL Biomes!
  function cornerColor(vx, vy, h, ny) {
    const x0 = clamp(vx - 1, 0, MAP_W - 1), x1 = clamp(vx, 0, MAP_W - 1);
    const y0 = clamp(vy - 1, 0, MAP_H - 1), y1 = clamp(vy, 0, MAP_H - 1);
    const t00 = world.tiles[y0 * MAP_W + x0], t10 = world.tiles[y0 * MAP_W + x1];
    const t01 = world.tiles[y1 * MAP_W + x0], t11 = world.tiles[y1 * MAP_W + x1];
    const hasPath = (
      t00 === T_ROAD || t10 === T_ROAD || t01 === T_ROAD || t11 === T_ROAD ||
      t00 === T_PLAZA || t10 === T_PLAZA || t01 === T_PLAZA || t11 === T_PLAZA ||
      t00 === T_BRIDGE || t10 === T_BRIDGE || t01 === T_BRIDGE || t11 === T_BRIDGE
    );
    const hasWaterOrLava = (
      t00 === T_WATER || t10 === T_WATER || t01 === T_WATER || t11 === T_WATER ||
      t00 === T_TROPICAL_WATER || t10 === T_TROPICAL_WATER || t01 === T_TROPICAL_WATER || t11 === T_TROPICAL_WATER ||
      t00 === T_LAVA || t10 === T_LAVA || t01 === T_LAVA || t11 === T_LAVA
    );
    let rSum = 0, gSum = 0, bSum = 0, wSum = 0;
    let nearRiv = false, grassW = 0;

    if (hasPath || hasWaterOrLava) {
      // Crisp yet smoothly feathered 2x2 corner blend along roads, plazas & shorelines (zero jagged steps!)
      const touches = [[x0, y0, t00], [x1, y0, t10], [x0, y1, t01], [x1, y1, t11]];
      for (let i = 0; i < 4; i++) {
        const [qx, qy, qt] = touches[i];
        const pal = world.TILE_PALETTE[qt] || [98, 164, 72];
        const w = (qt === T_ROAD || qt === T_PLAZA || qt === T_BRIDGE) ? 1.35 : 1.0;
        rSum += pal[0] * w; gSum += pal[1] * w; bSum += pal[2] * w; wSum += w;
        if (qt === T_GRASS || qt === T_FOREST || qt === T_TROPICAL) grassW += w;
        if (world.riverMask[qy * MAP_W + qx] > 0) nearRiv = true;
      }
    } else if (
      t00 === t10 && t00 === t01 && t00 === t11 &&
      vx >= 2 && vy >= 2 && vx < MAP_W - 2 && vy < MAP_H - 2 &&
      world.tiles[y0 * MAP_W + (vx - 2)] === t00 && world.tiles[y0 * MAP_W + (vx + 1)] === t00 &&
      world.tiles[(vy - 2) * MAP_W + x0] === t00 && world.tiles[(vy + 1) * MAP_W + x0] === t00 &&
      world.riverMask[y0 * MAP_W + x0] === 0 && world.riverMask[y1 * MAP_W + x1] === 0
    ) {
      // Fast-path (~75% of all terrain corners!): uniform interior biome skips 16-tile Gaussian loop!
      const pal = world.TILE_PALETTE[t00] || [98, 164, 72];
      rSum = pal[0]; gSum = pal[1]; bSum = pal[2]; wSum = 1;
      if (t00 === T_GRASS || t00 === T_FOREST || t00 === T_TROPICAL) grassW = 1;
    } else {
      // Wide silky-smooth Gaussian 4x4 blend across natural biome transitions (Grass <-> Forest <-> Sand <-> Snow <-> Sakura!)
      for (let dy = -2; dy <= 1; dy++) {
        const qy = clamp(vy + dy, 0, MAP_H - 1);
        const rowOff = qy * MAP_W;
        for (let dx = -2; dx <= 1; dx++) {
          const qx = clamp(vx + dx, 0, MAP_W - 1);
          const qi = rowOff + qx;
          const qt = world.tiles[qi];
          if (world.riverMask[qi] > 0) nearRiv = true;
          const isInner = (dx === -1 || dx === 0) && (dy === -1 || dy === 0);
          // Don't bleed distant roads/water/lava onto clean hillsides
          if (!isInner && (qt === T_ROAD || qt === T_PLAZA || qt === T_BRIDGE || qt === T_WATER || qt === T_TROPICAL_WATER || qt === T_LAVA)) continue;
          const pal = world.TILE_PALETTE[qt] || [98, 164, 72];
          const w = isInner ? 2.4 : 0.55;
          rSum += pal[0] * w; gSum += pal[1] * w; bSum += pal[2] * w; wSum += w;
          if (qt === T_GRASS || qt === T_FOREST || qt === T_TROPICAL) grassW += w;
        }
      }
    }

    const invW = 1 / Math.max(0.001, wSum * 255);
    let r = rSum * invW, g = gSum * invW, b = bSum * invW;

    // Smooth organic sunlit/emerald meadow hue sweeps (replaces noisy per-tile checkerboard!)
    if (!hasPath && !hasWaterOrLava) {
      const mBig = smoothNoise(vx, vy, 13, 411) - 0.5;
      const mSm = smoothNoise(vx, vy, 5.5, 419) - 0.5;
      if (grassW > wSum * 0.4) {
        // Lush natural meadow tint: warm sunlit olive-gold highlights + rich cool emerald shadows
        r = clamp(r + mBig * 0.095 + mSm * 0.035, 0, 1);
        g = clamp(g + mBig * 0.055 + mSm * 0.030, 0, 1);
        b = clamp(b - mBig * 0.035 + mSm * 0.015, 0, 1);
      } else {
        const tint = mBig * 0.055 + mSm * 0.025;
        r = clamp(r + tint, 0, 1); g = clamp(g + tint, 0, 1); b = clamp(b + tint, 0, 1);
      }

      // Subtle altitude & crevice micro-AO shading
      const avgN = (cornerHeight(vx - 1, vy) + cornerHeight(vx + 1, vy) + cornerHeight(vx, vy - 1) + cornerHeight(vx, vy + 1)) * 0.25;
      const ao = clamp(1.0 + (h - avgN) * 0.085, 0.90, 1.08);
      const altShift = clamp((h - 1.2) * 0.015, -0.05, 0.09);
      r = clamp(r * ao + altShift, 0, 1);
      g = clamp(g * ao + altShift * 1.04, 0, 1);
      b = clamp(b * ao + altShift * 0.85, 0, 1);

      // Mountain frost on tall peaks (>6.8m)
      if (h > 6.8 && (t00 === T_SNOW || t00 === T_STONE || t00 === T_FOREST)) {
        const sn = clamp((h - 6.8) / 2.8, 0, 0.65);
        r = lerp(r, 0.91, sn); g = lerp(g, 0.95, sn); b = lerp(b, 0.99, sn);
      }
      // Wet riverbank pebble/moss transition next to rivers
      if (nearRiv && h < 1.8) {
        r = lerp(r, 0.45, 0.22); g = lerp(g, 0.48, 0.18); b = lerp(b, 0.36, 0.20);
      }
      // Automatic Cliff Rock Coloring on steep slopes (ny < 0.86)
      if (ny < 0.86) {
        const cliffMix = clamp((0.86 - ny) / 0.24, 0, 0.88);
        let cr = 0.48, cg = 0.46, cb = 0.43;
        if (t00 === T_BASALT || t00 === T_DRAGON_FLOOR) { cr = 0.24; cg = 0.21; cb = 0.23; }
        else if (t00 === T_SNOW) { cr = 0.56; cg = 0.66; cb = 0.76; }
        else if (t00 === T_SAND) { cr = 0.68; cg = 0.53; cb = 0.35; }
        else if (t00 === T_CRYSTAL || t00 === T_ASTRAL || t00 === T_GALAXY) { cr = 0.32; cg = 0.30; cb = 0.54; }
        r = lerp(r, cr, cliffMix); g = lerp(g, cg, cliffMix); b = lerp(b, cb, cliffMix);
      }
    }
    return [r, g, b];
  }

  function buildChunk(cx, cy) {
    const key = `${cx},${cy}`;
    const group = new THREE.Group();
    const x0 = cx * CHUNK_TILES, y0 = cy * CHUNK_TILES;
    const positions = [], normals = [], colors = [], uvs = [], indices = [];
    const rPos = [], rNorm = [], rCol = [], rUv = [], rIdx = [];
    let vi = 0, rvi = 0, hasFlatWater = false;

    // Precompute shared (CHUNK_TILES+1)^2 vertex grid for silky seamless color & normal gradients across every tile!
    const G = CHUNK_TILES + 1;
    const vH = new Float32Array(G * G);
    const vN = new Float32Array(G * G * 3);
    const vC = new Float32Array(G * G * 3);
    for (let ly = 0; ly < G; ly++) {
      const vy = clamp(y0 + ly, 0, MAP_H);
      for (let lx = 0; lx < G; lx++) {
        const vx = clamp(x0 + lx, 0, MAP_W);
        const gi = ly * G + lx;
        const h = cornerHeight(vx, vy);
        const n = cornerNormal(vx, vy);
        const c = cornerColor(vx, vy, h, n[1]);
        vH[gi] = h;
        vN[gi * 3] = n[0]; vN[gi * 3 + 1] = n[1]; vN[gi * 3 + 2] = n[2];
        vC[gi * 3] = c[0]; vC[gi * 3 + 1] = c[1]; vC[gi * 3 + 2] = c[2];
      }
    }

    for (let ly = 0; ly < CHUNK_TILES; ly++) {
      const ty = y0 + ly; if (ty < 0 || ty >= MAP_H) continue;
      for (let lx = 0; lx < CHUNK_TILES; lx++) {
        const tx = x0 + lx; if (tx < 0 || tx >= MAP_W) continue;
        const idx = ty * MAP_W + tx, t = world.tiles[idx];
        const rm = world.riverMask[idx];
        if (rm === 0 && (t === T_WATER || t === T_TROPICAL_WATER || t === T_SHALLOW)) hasFlatWater = true;
        const g00 = ly * G + lx, g10 = g00 + 1, g01 = g00 + G, g11 = g01 + 1;
        const wx0 = toX3(tx * TILE), wx1 = wx0 + TILE_3D, wz0 = toZ3(ty * TILE), wz1 = wz0 + TILE_3D;
        const u0 = tx * 0.25, u1 = (tx + 1) * 0.25, v0 = ty * 0.25, v1 = (ty + 1) * 0.25;
        positions.push(wx0, vH[g00], wz0, wx1, vH[g10], wz0, wx1, vH[g11], wz1, wx0, vH[g01], wz1);
        normals.push(
          vN[g00 * 3], vN[g00 * 3 + 1], vN[g00 * 3 + 2],
          vN[g10 * 3], vN[g10 * 3 + 1], vN[g10 * 3 + 2],
          vN[g11 * 3], vN[g11 * 3 + 1], vN[g11 * 3 + 2],
          vN[g01 * 3], vN[g01 * 3 + 1], vN[g01 * 3 + 2]
        );
        colors.push(
          vC[g00 * 3], vC[g00 * 3 + 1], vC[g00 * 3 + 2],
          vC[g10 * 3], vC[g10 * 3 + 1], vC[g10 * 3 + 2],
          vC[g11 * 3], vC[g11 * 3 + 1], vC[g11 * 3 + 2],
          vC[g01 * 3], vC[g01 * 3 + 1], vC[g01 * 3 + 2]
        );
        uvs.push(u0, v0, u1, v0, u1, v1, u0, v1);
        indices.push(vi, vi + 3, vi + 1, vi + 1, vi + 3, vi + 2);
        vi += 4;

        // Sloped Flowing River Water Quad (follows elevation downhill + bank foam tint!)
        if (rm > 0) {
          const rwY = (cTx, cTy) => {
            const xA = clamp(cTx - 1, 0, MAP_W - 1), xB = clamp(cTx, 0, MAP_W - 1);
            const yA = clamp(cTy - 1, 0, MAP_H - 1), yB = clamp(cTy, 0, MAP_H - 1);
            let sum = 0, cnt = 0;
            for (const qy of [yA, yB]) for (const qx of [xA, xB]) {
              const qi = qy * MAP_W + qx;
              if (world.riverMask[qi] > 0) { sum += world.riverWaterH[qi]; cnt++; }
            }
            return cnt > 0 ? sum / cnt : world.riverWaterH[idx];
          };
          const w00 = rwY(tx, ty), w10 = rwY(tx + 1, ty), w11 = rwY(tx + 1, ty + 1), w01 = rwY(tx, ty + 1);
          // Align river UV along flow direction so scrolling riverTex visibly moves downstream!
          const fx = (world.riverFlowX[idx] || 0) / 100, fy = (world.riverFlowY[idx] || 100) / 100;
          const proj = (px, py) => [(px * (-fy) + py * fx) * 0.35, (px * fx + py * fy) * 0.35];
          const [ru00, rv00] = proj(tx, ty), [ru10, rv10] = proj(tx + 1, ty);
          const [ru11, rv11] = proj(tx + 1, ty + 1), [ru01, rv01] = proj(tx, ty + 1);
          // Shallow riverbanks get airy white-cyan foam tint; center channel is rich turquoise-blue
          const foam = rm === 1 ? 0.42 : 0.0;
          const wr = lerp(0.18, 0.88, foam), wg = lerp(0.72, 0.96, foam), wb = lerp(0.95, 1.0, foam);
          rPos.push(wx0, w00, wz0, wx1, w10, wz0, wx1, w11, wz1, wx0, w01, wz1);
          rNorm.push(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0);
          rCol.push(wr, wg, wb, wr, wg, wb, wr, wg, wb, wr, wg, wb);
          rUv.push(ru00, rv00, ru10, rv10, ru11, rv11, ru01, rv01);
          rIdx.push(rvi, rvi + 3, rvi + 1, rvi + 1, rvi + 3, rvi + 2);
          rvi += 4;
        }
      }
    }

    let terrainGeo = null, riverGeo = null;
    if (indices.length > 0) {
      terrainGeo = new THREE.BufferGeometry();
      terrainGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      terrainGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
      terrainGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      terrainGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      terrainGeo.setIndex(indices);
      const mesh = new THREE.Mesh(terrainGeo, terrainMat);
      mesh.castShadow = gfxKey === 'high'; // Hills cast shadows on High; Med/Low rely on analytical normals + crevice AO for 60 FPS!
      mesh.receiveShadow = gfx.shadows;
      group.add(mesh);
    }

    if (hasFlatWater) {
      const wp = new THREE.Mesh(chunkWaterGeo, chunkWaterMat);
      wp.rotation.x = -Math.PI / 2;
      wp.position.set(toX3((x0 + CHUNK_TILES / 2) * TILE), -0.22, toZ3((y0 + CHUNK_TILES / 2) * TILE));
      group.add(wp);
    }
    if (rIdx.length > 0) {
      riverGeo = new THREE.BufferGeometry();
      riverGeo.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
      riverGeo.setAttribute('normal', new THREE.Float32BufferAttribute(rNorm, 3));
      riverGeo.setAttribute('color', new THREE.Float32BufferAttribute(rCol, 3));
      riverGeo.setAttribute('uv', new THREE.Float32BufferAttribute(rUv, 2));
      riverGeo.setIndex(rIdx);
      const rMesh = new THREE.Mesh(riverGeo, riverWaterMat);
      group.add(rMesh);
    }

    // Batch repeated props into InstancedMesh (massive draw call reduction!)
    const animatedProps = [];
    const swayMeshes = [];
    const byType = new Map();
    const list = propsByChunk.get(key) || [];
    for (const p of list) {
      const tx = Math.floor(p.x / TILE), ty = Math.floor(p.y / TILE);
      const tileT = world.getTile(tx, ty);
      const effType = getEffectivePropType(p, tileT);
      if (instDefs[effType]) {
        if (!byType.has(effType)) byType.set(effType, []);
        byType.get(effType).push(p);
      } else {
        const m = createLandmarkModel(p);
        m.position.set(toX3(p.x), getTerrainHeight(p.x, p.y) - 0.04, toZ3(p.y));
        m.rotation.y = Number.isFinite(p.rot) ? p.rot : hash2D(tx, ty, 55) * Math.PI * 2;
        group.add(m);
        if (m.userData.ring || m.userData.float || m.userData.wheel || m.userData.bannerCloth) animatedProps.push(m);
      }
    }

    const chunkPropIds = [];
    const chunkPropRecs = [];
    const NO_SHADOW_TYPES = new Set(['flower', 'sunflower', 'lotus_flower', 'star_flower', 'crystal_flower', 'anemone', 'ember_fern', 'cattail', 'red_mushroom', 'fern_bush', 'dead_bush', 'sea_kelp']);
    for (const [type, arr] of byType) {
      const parts = instDefs[type];
      const count = arr.length;
      const ims = [];
      for (const part of parts) {
        const im = new THREE.InstancedMesh(part.geo, part.mat, count);
        // Cast tree/rock shadows on High preset for dramatic depth; keep Med/Low/Ultra fast!
        im.castShadow = gfxKey === 'high' && !NO_SHADOW_TYPES.has(type);
        im.receiveShadow = gfxKey === 'high';
        ims.push(im);
        group.add(im);
      }
      for (let i = 0; i < count; i++) {
        const p = arr[i];
        const tx = Math.floor(p.x / TILE), ty = Math.floor(p.y / TILE);
        const px3 = toX3(p.x), pz3 = toZ3(p.y);
        const baseY = getTerrainHeight(p.x, p.y) - 0.05;
        const rotY = hash2D(tx, ty, 31) * Math.PI * 2;
        const sc = getPropScale(type, tx, ty);
        const effSc = sc * getPropGrowthScale(p);
        const rec = { ims, idx: i, parts, px: px3, baseY, pz: pz3, rotY, sc };
        propInstanceMap.set(p._idx, rec);
        chunkPropIds.push(p._idx);
        chunkPropRecs.push([p._idx, rec]);
        for (let j = 0; j < parts.length; j++) {
          const part = parts[j];
          const ox = part.x || 0, oz = part.z || 0;
          const rx = ox * Math.cos(rotY) - oz * Math.sin(rotY);
          const rz = ox * Math.sin(rotY) + oz * Math.cos(rotY);
          _dummy.position.set(px3 + rx * effSc, baseY + (part.y || 0) * effSc, pz3 + rz * effSc);
          _dummy.rotation.set(part.rx || 0, rotY + (part.ry || 0), part.rz || 0);
          _dummy.scale.setScalar(effSc);
          _dummy.updateMatrix();
          ims[j].setMatrixAt(i, _dummy.matrix);
        }
      }
      for (const im of ims) {
        im.instanceMatrix.needsUpdate = true;
        im.computeBoundingSphere();
      }
    }

    // Instanced Ground Micro-Foliage (scaled cleanly by graphics preset; 0 in Turbo 60!)
    const folDensity = gfx.folDensity ?? 0.45;
    const folBuckets = new Map();
    const pushFol = (fk, wx, wy, baseY, sc, rot) => {
      if (!folBuckets.has(fk)) folBuckets.set(fk, []);
      folBuckets.get(fk).push([wx, baseY, wy, sc, rot]);
    };
    if (folDensity > 0.01) for (let ly = 0; ly < CHUNK_TILES; ly++) {
      const ty = y0 + ly; if (ty < 2 || ty >= MAP_H - 2) continue;
      for (let lx = 0; lx < CHUNK_TILES; lx++) {
        const tx = x0 + lx; if (tx < 2 || tx >= MAP_W - 2) continue;
        const r1 = hash2D(tx, ty, 191);
        if (r1 > 0.42 * folDensity) continue;
        const t = world.tiles[ty * MAP_W + tx];
        const lwx = (tx + 0.18 + hash2D(tx, ty, 193) * 0.64) * TILE;
        const lwy = (ty + 0.18 + hash2D(tx, ty, 197) * 0.64) * TILE;
        const baseY = getTerrainHeight(lwx, lwy);
        const wx = toX3(lwx);
        const wz = toZ3(lwy);
        const sc = 0.72 + hash2D(tx, ty, 199) * 0.55;
        const rot = hash2D(tx, ty, 211) * Math.PI * 2;
        if (t === T_GRASS || t === T_FOREST || t === T_TROPICAL) pushFol(r1 < 0.12 ? 'fern' : 'grass_tuft', wx, wz, baseY - 0.02, sc, rot);
        else if (t === T_RICE) pushFol('rice_stalk', wx, wz, baseY - 0.02, sc, rot);
        else if (t === T_SAKURA || t === T_PETAL_PATH) pushFol('petal_pile', wx, wz, baseY + 0.02, sc, rot);
        else if (t === T_WHITE_SAND) pushFol(r1 < 0.14 ? 'shell' : 'pebble', wx, wz, baseY - 0.02, sc, rot);
        else if (t === T_SAND || t === T_STONE || t === T_BASALT) pushFol('pebble', wx, wz, baseY - 0.02, sc, rot);
        else if (t === T_SHALLOW && r1 < 0.16) pushFol('lily_pad', wx, wz, getWaterLevelAt(lwx, lwy), sc, rot);
        else if ((t === T_ASTRAL || t === T_SWAMP) && r1 < 0.18) pushFol('astral_shroom', wx, wz, baseY - 0.02, sc, rot);
      }
    }
    for (const [fk, arr] of folBuckets) {
      const def = foliageDefs[fk]; if (!def || !arr.length) continue;
      const im = new THREE.InstancedMesh(def.geo, def.mat, arr.length);
      im.castShadow = false;
      im.receiveShadow = false;
      for (let i = 0; i < arr.length; i++) {
        const [wx, baseY, wz, sc, rot] = arr[i];
        _dummy.position.set(wx, baseY + (def.y || 0) * sc, wz);
        _dummy.rotation.set(def.rx || 0, rot, 0);
        _dummy.scale.setScalar(sc);
        _dummy.updateMatrix();
        im.setMatrixAt(i, _dummy.matrix);
      }
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      group.add(im);
    }

    chunkGroup.add(group);
    // Freeze matrices on static chunk geometry & InstancedMeshes (grass wind sway runs on GPU via foliageWindUniform!)
    group.updateMatrixWorld(true);
    group.matrixAutoUpdate = false;
    for (let i = 0; i < group.children.length; i++) {
      const ch = group.children[i];
      const ud = ch.userData;
      if (!ud || (!ud.ring && !ud.float && !ud.wheel && !ud.bannerCloth)) freezeStatic(ch);
    }
    return { group, animatedProps, terrainGeo, riverGeo, chunkPropIds, chunkPropRecs };
  }

  function restoreCachedChunk(key) {
    const ch = chunkCache.get(key);
    if (!ch) return null;
    chunkCache.delete(key);
    chunkGroup.add(ch.group);
    if (ch.chunkPropRecs) {
      for (let i = 0; i < ch.chunkPropRecs.length; i++) {
        const [pid, rec] = ch.chunkPropRecs[i];
        propInstanceMap.set(pid, rec);
        const pObj = world.props[pid];
        if (pObj && pObj.hp <= 0) updatePropInstanceMatrix(pObj, 0);
      }
    }
    return ch;
  }

  function scheduleChunks(immediateCenter = false) {
    const ccx = Math.floor(player.x / TILE / CHUNK_TILES);
    const ccy = Math.floor(player.y / TILE / CHUNK_TILES);
    const ck = `${ccx},${ccy},${gfx.chunkR}`;
    if (ck === lastChunkKey) return;
    lastChunkKey = ck;

    const needed = new Set();
    const toBuild = [];
    const r = gfx.chunkR;
    const maxD2 = gfx.chunkR2 ?? (r * r);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > maxD2) continue; // Circular chunk radius skips fog-hidden corner chunks (~48% fewer draw calls!)
        const cx = ccx + dx, cy = ccy + dy;
        if (cx < 0 || cy < 0 || cx >= Math.ceil(MAP_W / CHUNK_TILES) || cy >= Math.ceil(MAP_H / CHUNK_TILES)) continue;
        const key = `${cx},${cy}`;
        needed.add(key);
        if (!loadedChunks.has(key)) {
          const restored = restoreCachedChunk(key);
          if (restored) {
            loadedChunks.set(key, restored);
          } else if (!queuedKeys.has(key)) {
            toBuild.push({ cx, cy, key, d2 });
          }
        }
      }
    }
    toBuild.sort((a, b) => a.d2 - b.d2);
    for (const item of toBuild) {
      if (immediateCenter && item.d2 === 0) {
        loadedChunks.set(item.key, buildChunk(item.cx, item.cy));
      } else {
        queuedKeys.add(item.key);
        chunkQueue.push(item);
      }
    }
    // Park evicted chunks in LRU cache (instant 0ms restore when backtracking, strictly capped at CHUNK_CACHE_MAX!)
    for (const [key, ch] of loadedChunks) {
      if (!needed.has(key)) {
        chunkGroup.remove(ch.group);
        if (ch.chunkPropIds) for (const pid of ch.chunkPropIds) propInstanceMap.delete(pid);
        loadedChunks.delete(key);
        if (chunkCache.has(key)) chunkCache.delete(key);
        chunkCache.set(key, ch);
        while (chunkCache.size > CHUNK_CACHE_MAX) {
          const oldestKey = chunkCache.keys().next().value;
          const oldCh = chunkCache.get(oldestKey);
          chunkCache.delete(oldestKey);
          disposeChunkObj(oldCh);
        }
      }
    }
  }

  function processChunkBudget() {
    while (chunkQueue.length > 0) {
      const item = chunkQueue.shift();
      queuedKeys.delete(item.key);
      if (loadedChunks.has(item.key)) continue;
      // Skip if player already walked far from this queued chunk
      const ccx = Math.floor(player.x / TILE / CHUNK_TILES), ccy = Math.floor(player.y / TILE / CHUNK_TILES);
      if (Math.abs(item.cx - ccx) > gfx.chunkR || Math.abs(item.cy - ccy) > gfx.chunkR) continue;
      loadedChunks.set(item.key, buildChunk(item.cx, item.cy));
      break; // Strictly 1 chunk per frame -> ZERO stutter!
    }
  }

  /* =========================================================
     STATIC LANDMARKS WITH STRICT PER-CLIENT DISTANCE CULLING
     + SPATIAL HASH COLLISION SYSTEM (Trees, Props, Houses, Landmarks, Structures)
     ========================================================= */
  const PLAYER_R = 14;
  const COLL_CELL = 128;
  const staticColliders = new Map();
  const addStaticCollider = (col) => {
    let x0, y0, x1, y1;
    if (col.kind === 'b') { x0 = col.x0; y0 = col.y0; x1 = col.x1; y1 = col.y1; }
    else { x0 = col.x - col.r; y0 = col.y - col.r; x1 = col.x + col.r; y1 = col.y + col.r; }
    const cx0 = Math.floor(x0 / COLL_CELL), cx1 = Math.floor(x1 / COLL_CELL);
    const cy0 = Math.floor(y0 / COLL_CELL), cy1 = Math.floor(y1 / COLL_CELL);
    for (let cy = cy0; cy <= cy1; cy++) {
      for (let cx = cx0; cx <= cx1; cx++) {
        const k = `${cx},${cy}`;
        let arr = staticColliders.get(k);
        if (!arr) { arr = []; staticColliders.set(k, arr); }
        arr.push(col);
      }
    }
  };

  // Register solid world props (trees, bushes, rocks, ores, landmarks, gate pillars)
  // Giant tree radii match their TRUNK BASE only so players can walk freely underneath towering canopies!
  const PROP_COLL_R = {
    oak: 17, pine: 19, snow_pine: 19, palm: 14, frangipani: 15, sakura_tree: 17,
    great_oak: 28, giant_pine: 27, giant_snow_pine: 27, great_sakura: 27,
    giant_palm: 22, giant_bamboo: 24, giant_shroom: 24, ancient_volcano_tree: 27,
    giant_cactus: 20, giant_crystal: 28, giant_coral: 24,
    berry: 17, cactus: 13, rock: 20, ore: 20, lavaRock: 21,
    crystal_spire: 23, coral_tree: 19,
    pura_meru: 54, bale_bengong: 38, barong_statue: 20,
    bali_umbrella: 10, bali_lamp: 13, toro_lamp: 13,
    ruin: 20, rune_stone: 20, sea_pillar: 20,
    mini_planet: 18, dragon_pillar: 18, dragon_brazier: 17,
    // New v6 biome props & landmarks
    hay_bale: 16, wild_bush: 15, fallen_log: 18, tree_stump: 13, driftwood: 13,
    agave: 12, sand_pot: 12, obsidian_spike: 16, magma_vent: 19, charred_tree: 14,
    ice_crystal: 16, frozen_bush: 14, glow_shroom: 14, toxic_bulb: 12,
    bamboo_cluster: 15, banana_tree: 14, canang_shrine: 15,
    zen_rock: 16, pink_bush: 14, prism_cluster: 16, giant_clam: 18,
    star_crystal: 16, dragon_banner: 11, jade_urn: 16,
    market_stall: 32, penjor: 12, wooden_boat: 30, snowman: 18,
    astral_monolith: 22, obelisk_mini: 22, cosmic_ring: 24, willow_stump: 18, tea_bench: 22,
    willow_tree: 16, river_boulder: 17, cliff_crag: 22, waterwheel: 34, summit_banner: 13, wooden_pier: 18,
  };
  const GATE_PILLARS = {
    candi_bentar: { off: 1.62 / UNIT_SCALE, r: 18 },
    torii_gate:   { off: 1.48 / UNIT_SCALE, r: 9 },
    dragon_gate:  { off: 2.05 / UNIT_SCALE, r: 13 },
  };
  for (const p of world.props) {
    if (!p.r || p.r <= 0 || p.type === 'flower') continue;
    const tx = Math.floor(p.x / TILE), ty = Math.floor(p.y / TILE);
    const gate = GATE_PILLARS[p.type];
    if (gate) {
      // Two solid side pillars -> player can walk cleanly through the center archway!
      const rotY = hash2D(tx, ty, 55) * Math.PI * 2;
      const cosR = Math.cos(rotY), sinR = Math.sin(rotY);
      for (const s of [-1, 1]) {
        const dx = s * gate.off * cosR;
        const dy = -s * gate.off * sinR;
        addStaticCollider({ kind: 'c', x: p.x + dx, y: p.y + dy, r: gate.r });
      }
      continue;
    }
    const tileT = world.getTile(tx, ty);
    const effType = getEffectivePropType(p, tileT);
    const sc = instDefs[effType] ? getPropScale(effType, tx, ty) : 1;
    const baseR = PROP_COLL_R[effType] ?? Math.max(10, p.r * 0.9);
    addStaticCollider({ kind: 'c', x: p.x, y: p.y, r: baseR * sc, prop: p });
  }

  const npcVisuals = [], shrineVisuals = [], chestVisuals = [], campVisuals = [], altarVisuals = [], houseVisuals = [], waterfallVisuals = [];
  for (const h of world.houses) {
    const cx = h.cx ?? (h.x + h.w / 2), cy = h.cy ?? (h.y + h.h / 2);
    const m = createHouseModel(h, UNIT_SCALE);
    m.position.set(toX3(cx), getTerrainHeight(cx, cy) - 0.04, toZ3(cy));
    if (h.rot) m.rotation.y = h.rot;
    freezeStatic(m);
    staticGroup.add(m);
    houseVisuals.push({ x: cx, y: cy, obj: m });
    addStaticCollider({ kind: 'b', x0: h.x - 4, y0: h.y - 4, x1: h.x + h.w + 4, y1: h.y + h.h + 4 });
  }
  // 3D Arched Wooden River Bridges (walkable deck + warm glowing corner lanterns!)
  for (const br of (world.bridges || [])) {
    const baseY = br.baseY ?? ((br.waterH ?? 0) + 0.24);
    br.baseY = baseY;
    const bm = createArchedBridgeModel(br.len || 5.4);
    bm.position.set(toX3(br.x), baseY, toZ3(br.y));
    bm.rotation.y = br.rot || 0;
    freezeStatic(bm);
    staticGroup.add(bm);
    houseVisuals.push({ x: br.x, y: br.y, obj: bm });
    worldLights.push({ x: br.x, y: br.y, h: baseY + 2.4, color: 0xfbbf24, baseInt: 4.4, dist: 24, flicker: false });
  }
  // 3D Animated Waterfalls cascading down Highland Rivers!
  for (const wf of (world.waterfalls || [])) {
    const drop = Math.max(1.8, (wf.topY || 3.2) - (wf.botY || 1.2));
    const wfm = createWaterfallModel(drop, wf.width || 4.8);
    wfm.position.set(toX3(wf.x), wf.botY ?? 1.0, toZ3(wf.y));
    wfm.rotation.y = wf.rot || 0;
    staticGroup.add(wfm);
    houseVisuals.push({ x: wf.x, y: wf.y, obj: wfm });
    waterfallVisuals.push({ x: wf.x, y: wf.y, obj: wfm, wf: wfm.userData.waterfall });
  }
  // Lively 3x Expanded Village Supporting Assets (Wishing Well, 4 Outer Welcome Gates at r=99, Crossroads Lampposts/Benches/Carts/Signposts!)
  {
    const vcx = VILLAGE_CX + 0.5, vcy = VILLAGE_CY + 0.5;
    const wx = vcx * TILE, wy = vcy * TILE;
    const well = createVillageCenterModel();
    well.position.set(toX3(wx), getRawTerrainHeight(wx, wy) - 0.03, toZ3(wy));
    freezeStatic(well);
    staticGroup.add(well);
    houseVisuals.push({ x: wx, y: wy, obj: well });
    addStaticCollider({ kind: 'c', x: wx, y: wy, r: 40 });
    worldLights.push({ x: wx, y: wy, h: getRawTerrainHeight(wx, wy) + 2.6, color: 0xfbbf24, baseInt: 5.0, dist: 26, flicker: false });
    if (well.userData.lampGlow) { well.userData.lampGlow.matrixAutoUpdate = true; lampGlowSprites.push({ sprite: well.userData.lampGlow, baseScale: 3.4, baseOp: 0.72 }); }

    // 4 Grand Wooden Welcome Gates at the true outer N / S / W / E entrances of 3x Village Rimbun (r=99, wide pass-through!)
    const gateSpecs = [
      [vcx, vcy - 99, 0],
      [vcx, vcy + 99, Math.PI],
      [vcx - 99, vcy, Math.PI / 2],
      [vcx + 99, vcy, -Math.PI / 2],
    ];
    for (const [gx, gy, grot] of gateSpecs) {
      const sx = gx * TILE, sy = gy * TILE;
      const m = createVillageSupportProp('village_gate');
      m.position.set(toX3(sx), getTerrainHeight(sx, sy) - 0.03, toZ3(sy));
      m.rotation.y = grot;
      freezeStatic(m);
      staticGroup.add(m);
      houseVisuals.push({ x: sx, y: sy, obj: m });
      // Collide only with the two outer wooden pillars (~58px offset each side), leaving middle road wide open!
      const pxOff = Math.cos(grot) * 58, pyOff = -Math.sin(grot) * 58;
      addStaticCollider({ kind: 'c', x: sx + pxOff, y: sy + pyOff, r: 12 });
      addStaticCollider({ kind: 'c', x: sx - pxOff, y: sy - pyOff, r: 12 });
    }

    const supportSpecs = [
      // Central Plaza Warm Lampposts (4 corners)
      ['lamppost', vcx - 5.2, vcy - 5.2, 0.8, 8], ['lamppost', vcx + 5.2, vcy - 5.2, -0.8, 8],
      ['lamppost', vcx - 5.2, vcy + 5.2, 2.3, 8], ['lamppost', vcx + 5.2, vcy + 5.2, -2.3, 8],
      // Ring Road & Pocket Square Lampposts (cozy warm night glow across the expanded village!)
      ['lamppost', vcx - 2.6, vcy - 18.0, 0, 8], ['lamppost', vcx + 2.6, vcy - 18.0, Math.PI, 8],
      ['lamppost', vcx - 2.6, vcy + 18.0, 0, 8], ['lamppost', vcx + 2.6, vcy + 18.0, Math.PI, 8],
      ['lamppost', vcx - 18.0, vcy - 2.6, 1.57, 8], ['lamppost', vcx - 18.0, vcy + 2.6, -1.57, 8],
      ['lamppost', vcx + 18.0, vcy - 2.6, 1.57, 8], ['lamppost', vcx + 18.0, vcy + 2.6, -1.57, 8],
      ['lamppost', vcx - 13.0, vcy - 13.0, 0.8, 8], ['lamppost', vcx + 13.0, vcy - 13.0, -0.8, 8],
      ['lamppost', vcx - 13.0, vcy + 13.0, 2.3, 8], ['lamppost', vcx + 13.0, vcy + 13.0, -2.3, 8],
      // Cozy Park Benches around Plaza & Ring Squares
      ['bench', vcx - 4.4, vcy, Math.PI / 2, 16], ['bench', vcx + 4.4, vcy, -Math.PI / 2, 16],
      ['bench', vcx, vcy - 15.2, 0, 16], ['bench', vcx, vcy + 15.2, Math.PI, 16],
      ['bench', vcx - 15.2, vcy, Math.PI / 2, 16], ['bench', vcx + 15.2, vcy, -Math.PI / 2, 16],
      // Colorful Flower Planter Boxes along plaza & avenues
      ['flower_box', vcx - 3.6, vcy - 6.6, 0, 12], ['flower_box', vcx + 3.6, vcy - 6.6, 0, 12],
      ['flower_box', vcx - 3.6, vcy + 6.6, 0, 12], ['flower_box', vcx + 3.6, vcy + 6.6, 0, 12],
      ['flower_box', vcx - 6.6, vcy - 3.6, Math.PI / 2, 12], ['flower_box', vcx + 6.6, vcy - 3.6, Math.PI / 2, 12],
      ['flower_box', vcx - 6.6, vcy + 3.6, Math.PI / 2, 12], ['flower_box', vcx + 6.6, vcy + 3.6, Math.PI / 2, 12],
      // Village Notice Board at Plaza entrance
      ['notice_board', vcx + 4.6, vcy - 3.2, -0.45, 16],
      // Supply Carts & Merchant Crates near market stalls & districts
      ['cart', vcx - 8.2, vcy + 5.8, 0.35, 24], ['cart', vcx + 8.5, vcy - 14.5, -0.6, 24],
      ['cart', vcx - 14.5, vcy - 7.5, 1.1, 24], ['cart', vcx + 14.2, vcy + 11.8, -1.4, 24],
      ['crate_cluster', vcx - 3.6, vcy + 2.8, 0.4, 20], ['crate_cluster', vcx + 4.6, vcy - 1.6, -0.5, 20],
      ['crate_cluster', vcx - 7.0, vcy - 6.0, 1.2, 20], ['crate_cluster', vcx + 18.8, vcy + 4.2, 0.6, 20],
      // Rustic Picket Fence accents framing village garden corners
      ['fence_seg', vcx - 11.5, vcy - 21.5, 0, 18], ['fence_seg', vcx + 11.5, vcy - 21.5, 0, 18],
      ['fence_seg', vcx - 11.5, vcy + 21.5, 0, 18], ['fence_seg', vcx + 11.5, vcy + 21.5, 0, 18],
      ['fence_seg', vcx - 21.5, vcy - 11.5, Math.PI / 2, 18], ['fence_seg', vcx + 21.5, vcy - 11.5, Math.PI / 2, 18],
      ['fence_seg', vcx - 21.5, vcy + 11.5, Math.PI / 2, 18], ['fence_seg', vcx + 21.5, vcy + 11.5, Math.PI / 2, 18],
      // Road Direction Signposts at Plaza exits, Core Edge, Outer Crossroads (r=66) & Outer Gates (r=95)
      ['signpost', vcx + 2.4, vcy - 8.5, 0, 8], ['signpost', vcx - 2.4, vcy + 8.5, Math.PI, 8],
      ['signpost', vcx - 8.5, vcy - 2.4, 1.57, 8], ['signpost', vcx + 8.5, vcy + 2.4, -1.57, 8],
      ['signpost', vcx + 2.5, vcy - 33.0, 0, 8], ['signpost', vcx - 2.5, vcy + 33.0, Math.PI, 8],
      ['signpost', vcx - 33.0, vcy - 2.5, 1.57, 8], ['signpost', vcx + 33.0, vcy + 2.5, -1.57, 8],
      // Outer Village Countryside Crossroads (r=66) Warm Lampposts, Benches & Signposts!
      ['lamppost', vcx - 2.8, vcy - 66.0, 0, 8], ['lamppost', vcx + 2.8, vcy - 66.0, Math.PI, 8],
      ['lamppost', vcx - 2.8, vcy + 66.0, 0, 8], ['lamppost', vcx + 2.8, vcy + 66.0, Math.PI, 8],
      ['lamppost', vcx - 66.0, vcy - 2.8, 1.57, 8], ['lamppost', vcx - 66.0, vcy + 2.8, -1.57, 8],
      ['lamppost', vcx + 66.0, vcy - 2.8, 1.57, 8], ['lamppost', vcx + 66.0, vcy + 2.8, -1.57, 8],
      ['bench', vcx + 3.2, vcy - 63.0, 0, 16], ['bench', vcx - 3.2, vcy + 63.0, Math.PI, 16],
      ['bench', vcx - 63.0, vcy + 3.2, Math.PI / 2, 16], ['bench', vcx + 63.0, vcy - 3.2, -Math.PI / 2, 16],
      ['signpost', vcx + 2.6, vcy - 69.5, 0, 8], ['signpost', vcx - 2.6, vcy + 69.5, Math.PI, 8],
      ['signpost', vcx - 69.5, vcy - 2.6, 1.57, 8], ['signpost', vcx + 69.5, vcy + 2.6, -1.57, 8],
      // Outer Village Gatekeeper Lanterns & Signposts (r=95)
      ['lamppost', vcx - 2.6, vcy - 96.0, 0, 8], ['lamppost', vcx + 2.6, vcy - 96.0, Math.PI, 8],
      ['lamppost', vcx - 2.6, vcy + 96.0, 0, 8], ['lamppost', vcx + 2.6, vcy + 96.0, Math.PI, 8],
      ['lamppost', vcx - 96.0, vcy - 2.6, 1.57, 8], ['lamppost', vcx - 96.0, vcy + 2.6, -1.57, 8],
      ['lamppost', vcx + 96.0, vcy - 2.6, 1.57, 8], ['lamppost', vcx + 96.0, vcy + 2.6, -1.57, 8],
      ['signpost', vcx + 2.5, vcy - 94.0, 0, 8], ['signpost', vcx - 2.5, vcy + 94.0, Math.PI, 8],
      ['signpost', vcx - 94.0, vcy - 2.5, 1.57, 8], ['signpost', vcx + 94.0, vcy + 2.5, -1.57, 8],
      // Extra Core Village Warm Torch Posts around Inner Ring & Plazas!
      ['torch_post', vcx - 9.0, vcy - 2.6, 0, 8], ['torch_post', vcx + 9.0, vcy + 2.6, 0, 8],
      ['torch_post', vcx - 2.6, vcy - 9.0, 0, 8], ['torch_post', vcx + 2.6, vcy + 9.0, 0, 8],
      ['torch_post', vcx - 24.0, vcy - 2.6, 0, 8], ['torch_post', vcx + 24.0, vcy + 2.6, 0, 8],
      ['torch_post', vcx - 2.6, vcy - 24.0, 0, 8], ['torch_post', vcx + 2.6, vcy + 24.0, 0, 8],
    ];
    // Roadside Warm Lampposts & Torches along all 4 Main Village Avenues (every 12 tiles from r=32 to r=90!)
    for (const rRoad of [32, 44, 56, 78, 88]) {
      const k = (rRoad % 24 === 8) ? 'torch_post' : 'lamppost';
      supportSpecs.push([k, vcx - 2.7, vcy - rRoad, 0, 8], [k, vcx + 2.7, vcy + rRoad, Math.PI, 8]);
      supportSpecs.push([k, vcx - rRoad, vcy + 2.7, -1.57, 8], [k, vcx + rRoad, vcy - 2.7, 1.57, 8]);
    }
    // 16 Scenic Warm Lampposts circling the entire Outer Countryside Ring Road (r=66)!
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + Math.PI / 16;
      const lx = vcx + Math.cos(ang) * 63.6, ly = vcy + Math.sin(ang) * 63.6;
      const lt = world.getTile(Math.floor(lx), Math.floor(ly));
      if (!world.isSolidTile(lt) && lt !== T_SHALLOW) supportSpecs.push(['lamppost', lx, ly, -ang + Math.PI / 2, 8]);
    }
    // Cozy Porch Lamppost beside EVERY ONE of the 22 Widely-Spaced Outer Village Houses (twinkling lights across dark village hills!)
    for (const h of world.houses) {
      if (!h.outerVillage) continue;
      const rot = h.rot || 0;
      const px = h.cx / TILE + Math.sin(rot) * 2.5 + Math.cos(rot) * 1.4;
      const py = h.cy / TILE + Math.cos(rot) * 2.5 - Math.sin(rot) * 1.4;
      const lt = world.getTile(Math.floor(px), Math.floor(py));
      if (!world.isSolidTile(lt) && lt !== T_SHALLOW) supportSpecs.push(['lamppost', px, py, rot, 8]);
    }
    // Batch ALL ~153 Village Support Props into InstancedMeshes + 1 single THREE.Points glow layer (cuts ~450 draw calls -> ~15!)
    const vsDefs = getVillageSupportInstancedDefs();
    const vsBuckets = new Map();
    const lampHaloPos = [];
    const lampHaloCol = [];
    for (const [kind, tx, ty, rot, rad] of supportSpecs) {
      const sx = tx * TILE, sy = ty * TILE;
      const gh = getRawTerrainHeight(sx, sy);
      addStaticCollider({ kind: 'c', x: sx, y: sy, r: rad });
      if (vsDefs[kind]) {
        if (!vsBuckets.has(kind)) vsBuckets.set(kind, []);
        vsBuckets.get(kind).push({ sx, sy, gh, rot });
      } else {
        const m = createVillageSupportProp(kind);
        m.position.set(toX3(sx), gh - 0.03, toZ3(sy));
        m.rotation.y = rot;
        freezeStatic(m);
        staticGroup.add(m);
        houseVisuals.push({ x: sx, y: sy, obj: m });
      }
      if (kind === 'lamppost' || kind === 'torch_post') {
        const isTorch = kind === 'torch_post';
        worldLights.push({
          x: sx, y: sy, h: gh + 2.65,
          color: isTorch ? 0xfb923c : 0xfbbf24,
          baseInt: isTorch ? 4.8 : 4.5,
          dist: isTorch ? 22 : 25,
          flicker: isTorch,
        });
        const gxOff = isTorch ? 0 : Math.cos(rot) * 0.52;
        const gzOff = isTorch ? 0 : -Math.sin(rot) * 0.52;
        lampHaloPos.push(toX3(sx) + gxOff, gh + 2.58, toZ3(sy) + gzOff);
        if (isTorch) lampHaloCol.push(1.0, 0.57, 0.24);
        else lampHaloCol.push(1.0, 0.80, 0.25);
      }
    }
    for (const [kind, items] of vsBuckets) {
      const parts = vsDefs[kind];
      for (let j = 0; j < parts.length; j++) {
        const part = parts[j];
        const im = new THREE.InstancedMesh(part.geo, part.mat, items.length);
        im.castShadow = gfxKey === 'high';
        im.receiveShadow = gfxKey === 'high';
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          const ox = part.x || 0, oz = part.z || 0;
          const rx = ox * Math.cos(it.rot) + oz * Math.sin(it.rot);
          const rz = -ox * Math.sin(it.rot) + oz * Math.cos(it.rot);
          _dummy.position.set(toX3(it.sx) + rx, it.gh - 0.03 + (part.y || 0), toZ3(it.sy) + rz);
          _dummy.rotation.set(part.rx || 0, it.rot + (part.ry || 0), part.rz || 0);
          _dummy.scale.setScalar(1);
          _dummy.updateMatrix();
          im.setMatrixAt(i, _dummy.matrix);
        }
        im.instanceMatrix.needsUpdate = true;
        im.computeBoundingSphere();
        freezeStatic(im);
        staticGroup.add(im);
      }
    }
    if (lampHaloPos.length > 0) {
      const lgGeo = new THREE.BufferGeometry();
      lgGeo.setAttribute('position', new THREE.Float32BufferAttribute(lampHaloPos, 3));
      lgGeo.setAttribute('color', new THREE.Float32BufferAttribute(lampHaloCol, 3));
      lampGlowMat = new THREE.PointsMaterial({
        size: 3.6,
        map: getGlowTex(),
        transparent: true,
        opacity: 0.78,
        vertexColors: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
      });
      const lgPts = new THREE.Points(lgGeo, lampGlowMat);
      lgPts.frustumCulled = false;
      freezeStatic(lgPts);
      staticGroup.add(lgPts);
    }
  }
  for (const n of world.npcs) {
    const m = createNpcModel(n); m.root.position.set(toX3(n.x), getTerrainHeight(n.x, n.y), toZ3(n.y));
    staticGroup.add(m.root);
    npcVisuals.push({
      data: n,
      visual: m,
      homeX: n.homeX ?? n.x,
      homeY: n.homeY ?? n.y,
      roamR: n.roamR ?? 0,
      targetX: n.x,
      targetY: n.y,
      waitTimer: 1.5 + Math.random() * 3.5,
      yaw: Math.random() * Math.PI * 2,
      walkPhase: Math.random() * Math.PI * 2,
      moving: false,
    });
  }
  for (const s of world.shrines) {
    const m = createShrineModel(s); const gh = getRawTerrainHeight(s.x, s.y);
    m.group.position.set(toX3(s.x), gh - 0.03, toZ3(s.y));
    staticGroup.add(m.group); shrineVisuals.push({ data: s, visual: m });
    addStaticCollider({ kind: 'c', x: s.x, y: s.y, r: 46 });
    worldLights.push({ x: s.x, y: s.y, h: gh + 2.4, color: new THREE.Color(s.color || '#38bdf8').getHex(), baseInt: 4.2, dist: 24, flicker: false });
  }
  for (const c of world.chests) {
    const m = createChestModel(); m.group.position.set(toX3(c.x), getRawTerrainHeight(c.x, c.y) - 0.02, toZ3(c.y));
    c.opened = (gs.openedChests || []).includes(c.id);
    if (c.opened) m.lid.rotation.x = -1.2;
    staticGroup.add(m.group); chestVisuals.push({ data: c, visual: m });
    addStaticCollider({ kind: 'c', x: c.x, y: c.y, r: 15 });
  }
  for (const cf of world.campfires) {
    const m = createCampfireModel(); const gh = getRawTerrainHeight(cf.x, cf.y);
    m.group.position.set(toX3(cf.x), gh - 0.02, toZ3(cf.y));
    staticGroup.add(m.group); campVisuals.push({ data: cf, visual: m });
    addStaticCollider({ kind: 'c', x: cf.x, y: cf.y, r: 18 });
    worldLights.push({ x: cf.x, y: cf.y, h: gh + 1.4, color: 0xf97316, baseInt: 5.4, dist: 26, flicker: true });
    if (m.glow) lampGlowSprites.push({ sprite: m.glow, baseScale: 3.4, baseOp: 0.65 });
  }
  for (const al of world.bossAltars) {
    const m = createAltarModel(al); const gh = getRawTerrainHeight(al.x, al.y);
    m.group.position.set(toX3(al.x), gh - 0.03, toZ3(al.y));
    staticGroup.add(m.group); altarVisuals.push({ data: al, visual: m });
    addStaticCollider({ kind: 'c', x: al.x, y: al.y, r: 50 });
    worldLights.push({ x: al.x, y: al.y, h: gh + 2.2, color: new THREE.Color(al.color || '#facc15').getHex(), baseInt: 4.0, dist: 24, flicker: false });
  }

  function pushOutCircle(ent, cx, cy, cr, entR) {
    const dx = ent.x - cx, dy = ent.y - cy;
    const minD = cr + entR;
    const d2 = dx * dx + dy * dy;
    if (d2 >= minD * minD) return;
    if (d2 < 0.0001) { ent.y += minD; return; }
    const d = Math.sqrt(d2);
    const push = minD - d;
    ent.x += (dx / d) * push;
    ent.y += (dy / d) * push;
  }

  function pushOutBox(ent, x0, y0, x1, y1, entR) {
    const clx = clamp(ent.x, x0, x1), cly = clamp(ent.y, y0, y1);
    const dx = ent.x - clx, dy = ent.y - cly;
    const d2 = dx * dx + dy * dy;
    if (d2 >= entR * entR) return;
    if (d2 < 0.0001) {
      const dL = ent.x - x0, dR = x1 - ent.x, dT = ent.y - y0, dB = y1 - ent.y;
      const m = Math.min(dL, dR, dT, dB);
      if (m === dL) ent.x = x0 - entR;
      else if (m === dR) ent.x = x1 + entR;
      else if (m === dT) ent.y = y0 - entR;
      else ent.y = y1 + entR;
      return;
    }
    const d = Math.sqrt(d2);
    const push = entR - d;
    ent.x += (dx / d) * push;
    ent.y += (dy / d) * push;
  }

  const VILLAGE_CX_PX = (VILLAGE_CX + 0.5) * TILE, VILLAGE_CY_PX = (VILLAGE_CY + 0.5) * TILE, VILLAGE_SAFE_R = VILLAGE_CORE_SAFE_R * TILE;
  function isNearAnyHouse(x, y, extraPad = 0) {
    for (let i = 0; i < world.houses.length; i++) {
      const h = world.houses[i];
      const sr = (h.safeR || 340) + extraPad;
      const dx = x - (h.cx ?? (h.x + h.w / 2)), dy = y - (h.cy ?? (h.y + h.h / 2));
      if (dx * dx + dy * dy < sr * sr) return true;
    }
    return false;
  }
  const STRUCT_HALF = { wall: 24, gate: 24, tower: 20, altar: 19, crystal: 15, statue: 15, lamp: 7 };
  function resolveCollisions(ent, entR, isEnemy = false) {
    for (let pass = 0; pass < 2; pass++) {
      ent.x = clamp(ent.x, 128, WORLD_W - 128);
      ent.y = clamp(ent.y, 128, WORLD_H - 128);
      if (isEnemy) {
        const dvx = ent.x - VILLAGE_CX_PX, dvy = ent.y - VILLAGE_CY_PX;
        const dv2 = dvx * dvx + dvy * dvy;
        const minVR = VILLAGE_SAFE_R + entR;
        if (dv2 < minVR * minVR) {
          const dv = Math.sqrt(dv2) || 0.001;
          ent.x = VILLAGE_CX_PX + (dvx / dv) * minVR;
          ent.y = VILLAGE_CY_PX + (dvy / dv) * minVR;
        }
        // Keep enemies clear of EVERY house's safe sanctuary perimeter!
        for (let i = 0; i < world.houses.length; i++) {
          const h = world.houses[i];
          const hcx = h.cx ?? (h.x + h.w / 2), hcy = h.cy ?? (h.y + h.h / 2);
          const minHR = (h.safeR || 340) + entR;
          const dhx = ent.x - hcx;
          if (dhx > minHR || dhx < -minHR) continue;
          const dhy = ent.y - hcy;
          if (dhy > minHR || dhy < -minHR) continue;
          const dh2 = dhx * dhx + dhy * dhy;
          if (dh2 < minHR * minHR) {
            const dh = Math.sqrt(dh2) || 0.001;
            ent.x = hcx + (dhx / dh) * minHR;
            ent.y = hcy + (dhy / dh) * minHR;
          }
        }
      }
      const cx0 = Math.floor((ent.x - entR - 60) / COLL_CELL);
      const cx1 = Math.floor((ent.x + entR + 60) / COLL_CELL);
      const cy0 = Math.floor((ent.y - entR - 60) / COLL_CELL);
      const cy1 = Math.floor((ent.y + entR + 60) / COLL_CELL);
      for (let cy = cy0; cy <= cy1; cy++) {
        for (let cx = cx0; cx <= cx1; cx++) {
          const arr = staticColliders.get(`${cx},${cy}`);
          if (!arr) continue;
          for (let i = 0; i < arr.length; i++) {
            const c = arr[i];
            if (c.prop && c.prop.hp <= 0) continue; // Chopped / mined prop is passable until it regrows!
            if (c.kind === 'c') pushOutCircle(ent, c.x, c.y, c.r, entR);
            else pushOutBox(ent, c.x0, c.y0, c.x1, c.y1, entR);
          }
        }
      }
      // Dynamic castle structures
      if (structMeshes.size > 0) {
        for (const entry of structMeshes.values()) {
          const s = entry.data;
          if (s.type === 'floor') continue;
          if (s.type === 'gate' && !isEnemy) continue;
          if (Math.abs(s.x - ent.x) > 84 + entR || Math.abs(s.y - ent.y) > 84 + entR) continue;
          const hw = STRUCT_HALF[s.type] || 16;
          if (s.type === 'wall' || s.type === 'gate' || s.type === 'tower' || s.type === 'altar') {
            pushOutBox(ent, s.x - hw, s.y - hw, s.x + hw, s.y + hw, entR);
          } else {
            pushOutCircle(ent, s.x, s.y, hw, entR);
          }
        }
      }
    }
  }

  function moveWithCollisions(ent, dx, dy, entR, isEnemy = false) {
    const total = Math.hypot(dx, dy);
    if (total < 0.0001) return;
    const steps = Math.max(1, Math.min(20, Math.ceil(total / 16)));
    const sx = dx / steps, sy = dy / steps;
    const checkSlope = (ent === player && !activeMountVisual && (ent.z || 0) < 0.28);
    for (let i = 0; i < steps; i++) {
      const ox = ent.x, oy = ent.y;
      const hPrev = checkSlope ? getTerrainHeight(ox, oy) : 0;
      ent.x += sx; ent.y += sy;
      if (checkSlope) {
        // Never block walking onto/across 3D Arched Bridges or Roads!
        const tCur = world.getTile(Math.floor(ent.x / TILE), Math.floor(ent.y / TILE));
        const tOld = world.getTile(Math.floor(ox / TILE), Math.floor(oy / TILE));
        const onRoadOrBridge = (
          tCur === T_BRIDGE || tOld === T_BRIDGE || tCur === T_ROAD || tOld === T_ROAD ||
          getBridgeDeckY(ent.x, ent.y) !== null || getBridgeDeckY(ox, oy) !== null
        );
        if (!onRoadOrBridge) {
          const hNext = getTerrainHeight(ent.x, ent.y);
          const step3 = Math.max(0.06, Math.hypot(sx, sy) * UNIT_SCALE);
          // Steep Cliff Slope Limit (~36 deg): walk around or Jump / use Flying Mount!
          if ((hNext - hPrev) / step3 > 0.72) {
            const hX = getTerrainHeight(ox + sx, oy), hY = getTerrainHeight(ox, oy + sy);
            const xOk = (hX - hPrev) / Math.max(0.06, Math.abs(sx) * UNIT_SCALE) <= 0.72;
            const yOk = (hY - hPrev) / Math.max(0.06, Math.abs(sy) * UNIT_SCALE) <= 0.72;
            ent.x = xOk ? ox + sx : ox;
            ent.y = yOk ? oy + sy : oy;
          }
        }
      }
      if (isEnemy && world.isSolidTile(world.getTile(Math.floor(ent.x / TILE), Math.floor(ent.y / TILE)))) {
        const txOk = !world.isSolidTile(world.getTile(Math.floor((ox + sx) / TILE), Math.floor(oy / TILE)));
        const tyOk = !world.isSolidTile(world.getTile(Math.floor(ox / TILE), Math.floor((oy + sy) / TILE)));
        ent.x = txOk ? ox + sx : ox;
        ent.y = tyOk ? oy + sy : oy;
      }
      resolveCollisions(ent, entR, isEnemy);
    }
  }

  let cullTimer = 0;
  function applyHouseShadowFlags() {
    const recv = gfxKey === 'high';
    const cast = gfx.shadows;
    for (let i = 0; i < houseVisuals.length; i++) {
      houseVisuals[i].obj.traverse((o) => {
        if (o.isMesh) {
          if (o.userData._origCast === undefined) o.userData._origCast = o.castShadow;
          o.castShadow = cast && o.userData._origCast;
          o.receiveShadow = recv && o.userData._origCast;
        }
      });
    }
  }
  function prewarmSceneShaders(force = false) {
    const wKey = `${gfxKey}|${gfx.shadows ? 1 : 0}`;
    if (!force && _shadersWarmedKey === wKey) return;
    _shadersWarmedKey = wKey;
    // Build immediate surrounding ring chunks (d2 <= 1) & temporarily unhide static props so WebGL compiles every shader up front!
    const ccx = Math.floor(player.x / TILE / CHUNK_TILES);
    const ccy = Math.floor(player.y / TILE / CHUNK_TILES);
    for (let i = chunkQueue.length - 1; i >= 0; i--) {
      const it = chunkQueue[i];
      const d2 = (it.cx - ccx) * (it.cx - ccx) + (it.cy - ccy) * (it.cy - ccy);
      if (d2 <= 1 && !loadedChunks.has(it.key)) {
        chunkQueue.splice(i, 1);
        queuedKeys.delete(it.key);
        loadedChunks.set(it.key, buildChunk(it.cx, it.cy));
      }
    }
    for (let i = 0; i < houseVisuals.length; i++) houseVisuals[i].obj.visible = true;
    for (let i = 0; i < npcVisuals.length; i++) npcVisuals[i].visual.root.visible = true;
    for (let i = 0; i < shrineVisuals.length; i++) shrineVisuals[i].visual.group.visible = true;
    for (let i = 0; i < chestVisuals.length; i++) chestVisuals[i].visual.group.visible = true;
    for (let i = 0; i < campVisuals.length; i++) campVisuals[i].visual.group.visible = true;
    for (let i = 0; i < altarVisuals.length; i++) altarVisuals[i].visual.group.visible = true;
    try { renderer.compile(scene, camera); } catch (_) {}
    updateVisibilityCulling();
  }
  function updateVisibilityCulling() {
    const maxD = gfx.cullDist;
    const px = player.x, py = player.y;
    for (const h of houseVisuals) h.obj.visible = Math.abs(h.x - px) < maxD && Math.abs(h.y - py) < maxD;
    for (const n of npcVisuals) n.visual.root.visible = Math.abs(n.data.x - px) < maxD && Math.abs(n.data.y - py) < maxD;
    for (const s of shrineVisuals) s.visual.group.visible = Math.abs(s.data.x - px) < maxD && Math.abs(s.data.y - py) < maxD;
    for (const c of chestVisuals) c.visual.group.visible = Math.abs(c.data.x - px) < maxD && Math.abs(c.data.y - py) < maxD;
    for (const cf of campVisuals) cf.visual.group.visible = Math.abs(cf.data.x - px) < maxD && Math.abs(cf.data.y - py) < maxD;
    for (const al of altarVisuals) al.visual.group.visible = Math.abs(al.data.x - px) < maxD && Math.abs(al.data.y - py) < maxD;
    for (const entry of structMeshes.values()) entry.mesh.visible = Math.abs(entry.data.x - px) < maxD && Math.abs(entry.data.y - py) < maxD;
  }

  /* =========================================================
     CASTLE STRUCTURES
     ========================================================= */
  const structMeshes = new Map();
  let buildMode = false, buildType = 'wall';
  const buildGhost = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.5, 2.0), basicMat('#38bdf8', { trans: true, op: 0.42 }));
  buildGhost.visible = false;
  scene.add(buildGhost);

  function addStructureLocal(st) {
    const id = st.id || `${st.type}_${Math.round(st.x)}_${Math.round(st.y)}`;
    if (structMeshes.has(id)) return;
    const mesh = createStructModel(st.type);
    mesh.position.set(toX3(st.x), getTerrainHeight(st.x, st.y) - 0.02, toZ3(st.y));
    structGroup.add(mesh);
    structMeshes.set(id, { data: { ...st, id }, mesh });
  }
  function removeStructureLocal(id) {
    const entry = structMeshes.get(id); if (!entry) return;
    structGroup.remove(entry.mesh); structMeshes.delete(id);
  }
  (gs.structures || []).forEach(addStructureLocal);

  /* =========================================================
     ZERO-LEAK 2D OVERLAY POOL (Damage numbers, HP bars, Labels, Compass)
     ========================================================= */
  const floatPool = Array.from({ length: 48 }, () => ({ active: false, x: 0, y: 0, h: 2.4, text: '', color: '#fff', life: 0, maxLife: 0.8 }));
  let floatCursor = 0;
  function spawnFloatText(x, y, text, color = '#fde047') {
    const f = floatPool[floatCursor];
    floatCursor = (floatCursor + 1) % floatPool.length;
    f.active = true; f.x = x; f.y = y; f.h = getSurfaceY(x, y) + 2.4; f.text = text; f.color = color; f.life = 0.85; f.maxLife = 0.85;
  }

  let overlayDirty = true;
  function renderOverlay2D(dt) {
    // Advance float lifetimes smoothly even on skipped frames
    let activeFloats = 0;
    for (let i = 0; i < floatPool.length; i++) {
      const f = floatPool[i];
      if (!f.active) continue;
      f.life -= dt;
      f.h += dt * 1.9;
      if (f.life <= 0) f.active = false;
      else activeFloats++;
    }
    const hasContent = started && (activeFloats > 0 || enemies.length > 0 || peers.size > 0 || !!compassTarget);
    if (!hasContent) {
      if (overlayDirty) { fxCtx.clearRect(0, 0, fxOverlay.width, fxOverlay.height); overlayDirty = false; }
      return;
    }
    overlayDirty = true;
    const w = fxOverlay.width, h = fxOverlay.height;
    fxCtx.clearRect(0, 0, w, h);

    // Enemy overhead HP bars & names (zero WebGL texture leaks!)
    fxCtx.textAlign = 'center';
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e.visual.group.visible) continue;
      _v3.set(toX3(e.x), e.visual.group.position.y + e.visual.baseScale * 2.25 + 0.55, toZ3(e.y)).project(camera);
      if (_v3.z > 1 || _v3.z < -1) continue;
      const sx = (_v3.x * 0.5 + 0.5) * w, sy = (-_v3.y * 0.5 + 0.5) * h;
      if (sx < -80 || sx > w + 80 || sy < -40 || sy > h + 40) continue;
      const bw = e.spec.isBoss ? 86 : 52, bh = e.spec.isBoss ? 7 : 5;
      fxCtx.fillStyle = 'rgba(10,16,24,0.75)';
      fxCtx.fillRect(sx - bw / 2 - 1, sy - 1, bw + 2, bh + 2);
      fxCtx.fillStyle = e.spec.isBoss ? '#f43f5e' : '#ef4444';
      fxCtx.fillRect(sx - bw / 2, sy, bw * clamp(e.hp / Math.max(1, e.maxHp), 0, 1), bh);
      fxCtx.font = e.spec.isBoss ? '800 12px system-ui' : '700 10px system-ui';
      fxCtx.fillStyle = e.spec.isBoss ? '#fde047' : '#f1f5f9';
      fxCtx.fillText(`${e.spec.isBoss ? '👑 ' : ''}${e.spec.label} Lv.${e.level}`, sx, sy - 5);
    }

    // Peer nameplates + Live 3D Overhead HP Bars
    for (const pr of peers.values()) {
      if (!pr.model.root.visible) continue;
      _v3.set(pr.model.root.position.x, pr.model.root.position.y + 2.68, pr.model.root.position.z).project(camera);
      if (_v3.z > 1 || _v3.z < -1) continue;
      const sx = (_v3.x * 0.5 + 0.5) * w, sy = (-_v3.y * 0.5 + 0.5) * h;
      if (sx < -90 || sx > w + 90 || sy < -50 || sy > h + 50) continue;
      const pHp = Math.max(0, Math.round(pr.data.hp ?? 100));
      const pMax = Math.max(1, Math.round(pr.data.maxHp ?? 100));
      const pct = clamp(pHp / pMax, 0, 1);
      const hpCol = pct > 0.5 ? '#22c55e' : pct > 0.25 ? '#facc15' : '#ef4444';
      const label = `${pr.data.name || 'Pemain'} Lv.${pr.data.lvl || 1}`;
      fxCtx.font = '700 11px system-ui';
      const boxW = Math.max(82, fxCtx.measureText(label).width + 16);
      fxCtx.fillStyle = 'rgba(10,16,24,0.78)';
      fxCtx.fillRect(sx - boxW / 2, sy - 23, boxW, 15);
      fxCtx.fillStyle = '#93c5fd';
      fxCtx.fillText(label, sx, sy - 12);
      const bw = 72, bh = 6;
      fxCtx.fillStyle = 'rgba(10,16,24,0.86)';
      fxCtx.fillRect(sx - bw / 2 - 1, sy - 6, bw + 2, bh + 2);
      fxCtx.fillStyle = hpCol;
      fxCtx.fillRect(sx - bw / 2, sy - 5, bw * pct, bh);
      fxCtx.font = '700 9px system-ui';
      fxCtx.fillStyle = '#e2e8f0';
      fxCtx.fillText(`${pHp}/${pMax}`, sx, sy + 9);
    }

    // Floating damage texts (pooled; skips expensive strokeText on ultra/low!)
    if (activeFloats > 0) {
      fxCtx.font = '900 15px system-ui';
      const doStroke = gfxKey !== 'ultra' && gfxKey !== 'low';
      for (let i = 0; i < floatPool.length; i++) {
        const f = floatPool[i];
        if (!f.active) continue;
        _v3.set(toX3(f.x), f.h, toZ3(f.y)).project(camera);
        if (_v3.z > 1 || _v3.z < -1) continue;
        const sx = (_v3.x * 0.5 + 0.5) * w, sy = (-_v3.y * 0.5 + 0.5) * h;
        fxCtx.globalAlpha = clamp(f.life / f.maxLife, 0, 1);
        if (doStroke) { fxCtx.strokeStyle = 'rgba(0,0,0,0.8)'; fxCtx.lineWidth = 3; fxCtx.strokeText(f.text, sx, sy); }
        fxCtx.fillStyle = f.color;
        fxCtx.fillText(f.text, sx, sy);
      }
      fxCtx.globalAlpha = 1;
    }

    // Active compass pointer banner
    if (compassTarget) {
      const dTiles = Math.round(dist(player.x, player.y, compassTarget.x, compassTarget.y) / TILE);
      if (dTiles <= 3) compassTarget = null;
      else {
        const worldAng = Math.atan2(compassTarget.x - player.x, compassTarget.y - player.y);
        const relAng = worldAng - camYaw;
        const cx = w / 2, cy = 84;
        fxCtx.save();
        fxCtx.fillStyle = 'rgba(9,17,26,0.82)';
        fxCtx.beginPath(); fxCtx.roundRect(cx - 110, cy - 15, 220, 30, 15); fxCtx.fill();
        fxCtx.strokeStyle = compassTarget.color || '#fde047'; fxCtx.lineWidth = 1.5; fxCtx.stroke();
        fxCtx.fillStyle = compassTarget.color || '#fde047';
        fxCtx.font = '800 12px system-ui';
        fxCtx.fillText(`${compassTarget.label} · ${dTiles}m`, cx + 8, cy + 4);
        fxCtx.translate(cx - 88, cy);
        fxCtx.rotate(-relAng + Math.PI);
        fxCtx.beginPath(); fxCtx.moveTo(0, -7); fxCtx.lineTo(5, 6); fxCtx.lineTo(0, 3); fxCtx.lineTo(-5, 6); fxCtx.closePath(); fxCtx.fill();
        fxCtx.restore();
      }
    }
  }

  /* =========================================================
     ENEMIES, BOSS SPECIAL SKILLS, ALLIES & 3D FX POOL
     ========================================================= */
  const enemies = [], allies = [], fxList = [], projectiles = [];
  const enemyProjectiles = [], bossTelegraphs = [], bossZones = [];
  const playerMeteors = [], playerZones = [], dyingEnemies = [];
  const enemiesById = new Map();
  let nextEid = 1;

  function damageLocalPlayer(rawDmg, isBossHit = false, applyPoison = false) {
    if (isDevAccount() && dev.god) return;
    const st = calcStats();
    let dmg = Math.max(1, Math.round(rawDmg * (100 / (100 + st.def * 2.2))));
    if (Math.random() < st.block) dmg = Math.round(dmg * 0.45);
    if (player.shieldHp > 0) { const abs = Math.min(player.shieldHp, dmg); player.shieldHp -= abs; dmg -= abs; }
    if (dmg > 0) {
      player.hp -= dmg;
      player.hurtTimer = 0.25;
      camShake = Math.max(camShake, isBossHit ? 0.34 : 0.14);
      spawnFloatText(player.x, player.y, `-${dmg}`, '#f87171');
      audio.playSfx('hurt', isBossHit ? 0.56 : 0.4, 0.08);
    }
    if (applyPoison) {
      player.poisonTimer = Math.max(player.poisonTimer, 4.0);
      player.poisonTick = 0.65;
    }
  }

  // Zero-GC FX Material Pool (reuses pre-compiled MeshBasicMaterial -> ZERO GC & shader churn in combat!)
  const fxMatPoolDbl = [], fxMatPoolSingle = [];
  function borrowFxMat(color, opacity = 0.8, doubleSide = true) {
    const pool = doubleSide ? fxMatPoolDbl : fxMatPoolSingle;
    let m = pool.pop();
    if (!m) {
      m = new THREE.MeshBasicMaterial({
        color, transparent: true, opacity,
        side: doubleSide ? THREE.DoubleSide : THREE.FrontSide,
        depthWrite: false,
      });
      m.userData._dbl = doubleSide;
    } else {
      m.color.set(color);
      m.opacity = opacity;
    }
    return m;
  }
  function releaseFxMat(m) {
    if (!m) return;
    const pool = m.userData && m.userData._dbl ? fxMatPoolDbl : fxMatPoolSingle;
    if (pool.length < 140) pool.push(m);
    else m.dispose();
  }

  function spawnBossTelegraph(x, y, radiusPx, color, delay, dmg, poison = false, kind = 'pillar') {
    const r3 = Math.max(1.4, radiusPx * UNIT_SCALE);
    const mesh = new THREE.Mesh(
      getGeo('b_tel_ring', () => new THREE.RingGeometry(0.18, 1.0, 24)),
      borrowFxMat(color, 0.45, true)
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(toX3(x), getSurfaceY(x, y) + 0.14, toZ3(y));
    mesh.scale.setScalar(r3);
    fxGroup.add(mesh);
    bossTelegraphs.push({ mesh, x, y, radiusPx, r3, color, life: delay, maxLife: delay, dmg, poison, kind });
  }

  function spawnBossZone(x, y, radiusPx, color, dur, tickDmg, poison = true) {
    const r3 = Math.max(1.6, radiusPx * UNIT_SCALE);
    const mesh = new THREE.Mesh(
      getGeo('b_zone_ring', () => new THREE.RingGeometry(0.1, 1.0, 24)),
      borrowFxMat(color, 0.34, true)
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(toX3(x), getSurfaceY(x, y) + 0.12, toZ3(y));
    mesh.scale.setScalar(r3);
    fxGroup.add(mesh);
    bossZones.push({ mesh, x, y, radiusPx, color, life: dur, maxLife: dur, tick: 0.35, dmg: tickDmg, poison });
  }

  function spawnEnemyProjectile(x, y, vx, vy, color, dmg, poison = false, life = 1.8) {
    if (enemyProjectiles.length > 72) return;
    const mesh = new THREE.Mesh(getGeo('e_proj_orb', () => new THREE.SphereGeometry(0.42, 8, 6)), basicMat(color));
    mesh.position.set(toX3(x), getSurfaceY(x, y) + 1.15, toZ3(y));
    fxGroup.add(mesh);
    enemyProjectiles.push({ mesh, x, y, vx, vy, color, dmg, poison, life });
  }

  function executeBossCast(cast) {
    const e = enemiesById.get(cast.id) || enemies.find(en => en.spec.isBoss && en.type === cast.bossType);
    if (e) {
      e.castLabel = cast.skillName || 'Jurus Boss';
      e.castLabelTimer = 2.6;
      e.castAnimTimer = 0.9;
      e.castPattern = cast.pattern || 'pillar_barrage';
      if (Number.isFinite(cast.angle)) e.targetYaw = cast.angle;
      if (cast.enraged) e.enraged = true;
    }
    const bx = Number.isFinite(cast.x) ? cast.x : (e ? e.x : player.x);
    const by = Number.isFinite(cast.y) ? cast.y : (e ? e.y : player.y);
    const col = cast.color || '#f97316';
    const dmg = Math.max(1, cast.dmg || (e ? e.dmg : 40));
    spawnFloatText(bx, by, `⚡ ${cast.skillName || 'JURUS BOSS'}!`, col);
    audio.playSfx('boss_cast', 0.56, 0.08);

    if (cast.pattern === 'pillar_barrage') {
      const pts = Array.isArray(cast.targets) && cast.targets.length ? cast.targets : [{ x: cast.tx || player.x, y: cast.ty || player.y }];
      for (const pt of pts) spawnBossTelegraph(pt.x, pt.y, cast.radius || 130, col, 0.85, Math.round(dmg * 1.35), !!cast.poison, 'pillar');
    } else if (cast.pattern === 'shockwave_slam') {
      spawnBossTelegraph(bx, by, cast.radius || 230, col, 0.88, Math.round(dmg * 1.45), !!cast.poison, 'slam');
    } else if (cast.pattern === 'nova_burst') {
      const cnt = cast.count || 10;
      spawnFxRing(bx, by, 3.8, col, 0.45);
      for (let i = 0; i < cnt; i++) {
        const a = (i / cnt) * Math.PI * 2 + (cast.angle || 0);
        spawnEnemyProjectile(bx, by, Math.sin(a) * 340, Math.cos(a) * 340, col, Math.round(dmg * 1.05), !!cast.poison, 1.9);
      }
    } else if (cast.pattern === 'cone_volley') {
      const cnt = cast.count || 5;
      const baseA = Number.isFinite(cast.angle) ? cast.angle : Math.atan2((cast.tx || player.x) - bx, (cast.ty || player.y) - by);
      spawnFxRing(bx, by, 2.8, col, 0.35);
      for (let i = 0; i < cnt; i++) {
        const off = cnt === 1 ? 0 : ((i / (cnt - 1)) - 0.5) * 0.95;
        const a = baseA + off;
        spawnEnemyProjectile(bx, by, Math.sin(a) * 390, Math.cos(a) * 390, col, Math.round(dmg * 1.1), !!cast.poison, 1.75);
      }
    } else if (cast.pattern === 'vortex_poison') {
      const tx = Number.isFinite(cast.tx) ? cast.tx : player.x;
      const ty = Number.isFinite(cast.ty) ? cast.ty : player.y;
      spawnFxPillar(tx, ty, 2.4, col, 0.7);
      spawnBossZone(tx, ty, cast.radius || 150, col, 4.2, Math.round(dmg * 0.45), true);
    } else if (cast.pattern === 'charge_rush') {
      const end = (Array.isArray(cast.targets) && cast.targets[0]) || { x: cast.tx || player.x, y: cast.ty || player.y };
      spawnFxBurst(bx, by, col, 8);
      spawnBossTelegraph(end.x, end.y, 145, col, 0.55, Math.round(dmg * 1.35), !!cast.poison, 'slam');
    }
  }

  function spawnEnemy(type, x, y, level, altarId = null, netSpec = null) {
    const spec = ENEMY_TYPES[type] || ENEMY_TYPES.slime;
    const mult = spec.isBoss ? 1 : (1 + (level - 1) * 0.22);
    const maxHp = netSpec ? netSpec.maxHp : Math.round(spec.hp * mult);
    const hp = netSpec ? netSpec.hp : maxHp;
    const dmg = Math.round(spec.dmg * (spec.isBoss ? 1 : (1 + (level - 1) * 0.12)));
    const visual = createEnemyModel(type, spec);
    const id = netSpec ? netSpec.id : ('loc_' + (nextEid++));
    const e = {
      id, net: !!netSpec, type, spec, level, x, y, prevX: x, prevY: y, targetX: x, targetY: y, targetYaw: netSpec?.yaw || 0,
      hp, maxHp, dmg, spd: spec.spd || 80, atkCd: randRange(0.4, 1.0), slowTimer: 0, hitTimer: 0,
      atkAnimTimer: 0, castAnimTimer: 0, walkPhase: Math.random() * Math.PI * 2,
      enraged: !!(netSpec && netSpec.enraged), castLabel: '', castLabelTimer: 0, localCastCd: 2.8, localCastIdx: 0,
      altarId, visual, yaw: netSpec?.yaw || 0, phase: Math.random() * Math.PI * 2,
    };
    if (!spec.isBoss) resolveCollisions(e, Math.min(24, (spec.r || 18) * 0.75), true);
    visual.group.position.set(toX3(e.x), getSurfaceY(e.x, e.y), toZ3(e.y));
    entityGroup.add(visual.group);
    enemies.push(e);
    enemiesById.set(id, e);
    return e;
  }
  function removeEnemy(e, withDeathAnim = false) {
    enemiesById.delete(e.id);
    const i = enemies.indexOf(e);
    if (i >= 0) enemies.splice(i, 1);
    if (withDeathAnim && e.visual && e.visual.group && dyingEnemies.length < 18) {
      dyingEnemies.push({ group: e.visual.group, life: e.spec.isBoss ? 1.0 : 0.62, maxLife: e.spec.isBoss ? 1.0 : 0.62, baseY: e.visual.group.position.y, baseS: e.visual.group.scale.x || 1 });
    } else {
      entityGroup.remove(e.visual.group);
    }
  }
  function upsertNetEnemy(se) {
    if (!se || !se.id) return null;
    let e = enemiesById.get(se.id);
    if (!e) {
      e = spawnEnemy(se.type, se.x, se.y, se.lvl || 1, se.altarId || null, se);
    } else {
      e.targetX = se.x; e.targetY = se.y;
      if (Number.isFinite(se.yaw)) e.targetYaw = se.yaw;
      if (Number.isFinite(se.hp)) e.hp = se.hp;
      if (Number.isFinite(se.maxHp)) e.maxHp = se.maxHp;
      if (se.enraged) e.enraged = true;
    }
    return e;
  }
  function syncRoomEnemies(list) {
    if (!Array.isArray(list)) return;
    const activeIds = new Set();
    for (const se of list) {
      if (!se || !se.id) continue;
      activeIds.add(se.id);
      upsertNetEnemy(se);
    }
    for (const e of [...enemies]) {
      if (!activeIds.has(e.id)) removeEnemy(e);
    }
  }

  function spawnEnemiesAroundPlayer() {
    const isOuterVillage = currentBiome === 'village';
    const localCap = isOuterVillage ? 5 : 9;
    if (enemies.filter(e => !e.spec.isBoss).length >= localCap) return;
    if (dist(player.x, player.y, VILLAGE_CX_PX, VILLAGE_CY_PX) < (VILLAGE_CORE_SAFE_R - 2) * TILE) return;
    const pools = {
      village: [['slime',1,4],['boar',2,5],['wolf',3,7]], meadow: [['slime',1,4],['boar',2,5]],
      forest: [['slime',2,7],['boar',3,8],['wolf',5,11],['treant',8,14]],
      lake: [['crab',6,14],['slime',4,9]], desert: [['scorpion',10,18],['mummy',13,22]],
      volcano: [['golem',16,24],['drake',18,26]],
      tundra: [['frost_wolf',28,36],['frost_golem',32,40],['frost_drake',36,42]],
      swamp: [['swamp_slime',42,50],['swamp_treant',46,54],['swamp_drake',50,58]],
      astral: [['astral_wolf',58,66],['astral_golem',62,72],['astral_drake',66,75]],
      bali: [['bali_crab',60,74],['bali_boar',68,84],['bali_drake',78,95]],
      sakura: [['sakura_wolf',85,102],['sakura_treant',96,115],['sakura_drake',108,125]],
      crystal: [['crystal_wolf',120,136],['crystal_golem',132,148],['crystal_drake',144,160]],
      undersea: [['crystal_drake',155,180]], galaxy: [['astral_drake',165,195]], dragon_palace: [['drake',170,210]],
    };
    const pool = pools[currentBiome] || [];
    if (!pool.length) return;
    const minSep = isOuterVillage ? 360 : 280;
    const safePad = isOuterVillage ? 90 : 140;
    for (let i = 0; i < 2; i++) {
      const [type, lo, hi] = pool[Math.floor(Math.random() * pool.length)];
      for (let attempt = 0; attempt < 6; attempt++) {
        const ang = Math.random() * Math.PI * 2, d = randRange(480, 1220);
        const ex = clamp(player.x + Math.cos(ang) * d, 300, WORLD_W - 300);
        const ey = clamp(player.y + Math.sin(ang) * d, 300, WORLD_H - 300);
        if (world.isSolidTile(world.getTile(Math.floor(ex / TILE), Math.floor(ey / TILE)))) continue;
        if (dist(ex, ey, VILLAGE_CX_PX, VILLAGE_CY_PX) < (VILLAGE_CORE_SAFE_R + 2) * TILE) continue;
        if (isNearAnyHouse(ex, ey, safePad)) continue;
        if (enemies.some(o => dist(o.x, o.y, ex, ey) < minSep)) continue;
        spawnEnemy(type, ex, ey, Math.floor(randRange(lo, hi + 1)));
        break;
      }
    }
  }

  const ringGeo = getGeo('fx_ring_u', () => new THREE.RingGeometry(0.35, 1.0, 20));
  const slashGeo = getGeo('fx_slash_u', () => new THREE.RingGeometry(0.58, 1.0, 14, 1, -1.05, 2.1));
  const coneGeo = getGeo('fx_cone_u', () => new THREE.CircleGeometry(1.0, 14, -0.55, 1.1));
  const pillarGeo = getGeo('fx_pil_u', () => new THREE.CylinderGeometry(0.65, 1.0, 9.5, 12, 1, true));
  const beamGeo = getGeo('fx_beam_u', () => { const g = new THREE.CylinderGeometry(0.5, 0.5, 1.0, 8, 1, true); g.rotateX(Math.PI / 2); return g; });
  const boltGeo = getGeo('fx_bolt_u', () => new THREE.CylinderGeometry(0.14, 0.28, 12.0, 6));
  const ghostGeo = getGeo('fx_ghost_u', () => new THREE.CapsuleGeometry(0.34, 0.85, 4, 8));
  const meteorGeo = getGeo('fx_met_u', () => new THREE.DodecahedronGeometry(0.68, 0));
  const ptGeo = getGeo('fx_pt_u', () => new THREE.OctahedronGeometry(0.18, 0));

  function pointToSegDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy;
    if (l2 < 0.0001) return dist(px, py, x1, y1);
    const t = clamp(((px - x1) * dx + (py - y1) * dy) / l2, 0, 1);
    return dist(px, py, x1 + t * dx, y1 + t * dy);
  }

  function spawnFxRing(x, y, radius3d, color, dur = 0.45) {
    if (fxList.length > 96) return;
    const mesh = new THREE.Mesh(ringGeo, borrowFxMat(color, 0.78, true));
    mesh.rotation.x = -Math.PI / 2; mesh.position.set(toX3(x), getSurfaceY(x, y) + 0.16, toZ3(y)); mesh.scale.setScalar(radius3d * 0.4);
    fxGroup.add(mesh); fxList.push({ mesh, life: dur, maxLife: dur, kind: 'ring', baseS: radius3d });
  }
  function spawnFxSlash(x, y, yaw, radius3d, color, dir = 1, dur = 0.2) {
    if (fxList.length > 96) return;
    const mesh = new THREE.Mesh(slashGeo, borrowFxMat(color, 0.88, true));
    mesh.rotation.order = 'YXZ';
    mesh.rotation.set(-Math.PI / 2, yaw - Math.PI / 2 - dir * 0.65, 0);
    mesh.position.set(toX3(x), getSurfaceY(x, y) + 1.05, toZ3(y));
    mesh.scale.setScalar(Math.max(1.2, radius3d));
    fxGroup.add(mesh);
    fxList.push({ mesh, life: dur, maxLife: dur, kind: 'slash', baseYaw: yaw - Math.PI / 2, dir, baseS: Math.max(1.2, radius3d) });
  }
  function spawnFxCone(x, y, yaw, radius3d, color, dur = 0.28) {
    if (fxList.length > 96) return;
    const mesh = new THREE.Mesh(coneGeo, borrowFxMat(color, 0.56, true));
    mesh.rotation.order = 'YXZ';
    mesh.rotation.set(-Math.PI / 2, yaw - Math.PI / 2, 0);
    mesh.position.set(toX3(x), getSurfaceY(x, y) + 0.45, toZ3(y));
    mesh.scale.setScalar(radius3d * 0.35);
    fxGroup.add(mesh);
    fxList.push({ mesh, life: dur, maxLife: dur, kind: 'ring', baseS: radius3d });
  }
  function spawnFxBeam(x1, y1, x2, y2, widthPx, color, dur = 0.36) {
    if (fxList.length > 96) return;
    const x1_3 = toX3(x1), z1_3 = toZ3(y1), x2_3 = toX3(x2), z2_3 = toZ3(y2);
    const len = Math.max(0.5, Math.hypot(x2_3 - x1_3, z2_3 - z1_3));
    const midY = getSurfaceY((x1 + x2) * 0.5, (y1 + y2) * 0.5) + 1.15;
    const w3 = Math.max(0.45, widthPx * UNIT_SCALE * 0.72);
    const mat = borrowFxMat(color, 0.85, true);
    const mesh = new THREE.Mesh(beamGeo, mat);
    mesh.position.set((x1_3 + x2_3) * 0.5, midY, (z1_3 + z2_3) * 0.5);
    mesh.rotation.y = Math.atan2(x2_3 - x1_3, z2_3 - z1_3);
    mesh.scale.set(w3, w3, len);
    fxGroup.add(mesh);
    fxList.push({ mesh, life: dur, maxLife: dur, kind: 'beam', baseW: w3, len });
  }
  function spawnFxBolt(x, y, color = '#fef08a', dur = 0.32) {
    if (fxList.length > 96) return;
    const mesh = new THREE.Mesh(boltGeo, borrowFxMat(color, 0.92, false));
    mesh.position.set(toX3(x), getSurfaceY(x, y) + 6.0, toZ3(y));
    mesh.rotation.set(randRange(-0.12, 0.12), Math.random() * Math.PI, randRange(-0.12, 0.12));
    fxGroup.add(mesh);
    fxList.push({ mesh, life: dur, maxLife: dur, kind: 'pillar', baseS: 1.0 });
    spawnFxRing(x, y, 2.2, color, 0.3);
  }
  function spawnAfterimage(x, y, yaw, color = '#38bdf8', dur = 0.28) {
    if (fxList.length > 96) return;
    const mesh = new THREE.Mesh(ghostGeo, borrowFxMat(color, 0.52, false));
    mesh.position.set(toX3(x), getSurfaceY(x, y) + 0.85, toZ3(y));
    mesh.rotation.y = yaw;
    fxGroup.add(mesh);
    fxList.push({ mesh, life: dur, maxLife: dur, kind: 'fade' });
  }
  function spawnFxPillar(x, y, radius3d, color, dur = 0.65) {
    if (fxList.length > 96) return;
    const mesh = new THREE.Mesh(pillarGeo, borrowFxMat(color, 0.58, true));
    mesh.position.set(toX3(x), getSurfaceY(x, y) + 4.75, toZ3(y)); mesh.scale.set(radius3d, 1, radius3d);
    fxGroup.add(mesh); fxList.push({ mesh, life: dur, maxLife: dur, kind: 'pillar', baseS: radius3d });
  }
  function spawnFxBurst(x, y, color, count = 6) {
    const cap = Math.min(count, Math.max(0, 96 - fxList.length));
    const mat = basicMat(color);
    const baseY = getSurfaceY(x, y) + 1.0;
    for (let i = 0; i < cap; i++) {
      const m = new THREE.Mesh(ptGeo, mat);
      m.position.set(toX3(x), baseY, toZ3(y));
      fxGroup.add(m);
      const ang = Math.random() * Math.PI * 2, sp = randRange(3, 8);
      fxList.push({ mesh: m, life: 0.42, maxLife: 0.42, kind: 'pt', vx: Math.cos(ang) * sp, vy: randRange(3, 6.5), vz: Math.sin(ang) * sp, sharedMat: true });
    }
  }
  function spawnPlayerProjectile(x, y, vx, vy, color, dmg, opts = null) {
    if (projectiles.length > 88) return;
    const pGeo = getGeo('proj_s2', () => new THREE.SphereGeometry(0.36, 8, 6));
    const mesh = new THREE.Mesh(pGeo, basicMat(color));
    mesh.scale.setScalar((opts && opts.size) || 1);
    mesh.position.set(toX3(x), getSurfaceY(x, y) + 1.15, toZ3(y));
    fxGroup.add(mesh);
    projectiles.push({
      mesh, x, y, vx, vy, dmg, color,
      life: (opts && opts.life) || 0.85,
      aoe: (opts && opts.aoe) || 0,
      slow: !!(opts && opts.slow),
      visualOnly: !!(opts && opts.visualOnly),
    });
  }
  function spawnPlayerMeteor(x, y, radiusPx, color, dmg, delay = 0.5, visualOnly = false) {
    const r3 = Math.max(1.5, radiusPx * UNIT_SCALE);
    const groundY = getSurfaceY(x, y);
    const ring = new THREE.Mesh(ringGeo, borrowFxMat(color, 0.55, true));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(toX3(x), groundY + 0.14, toZ3(y));
    ring.scale.setScalar(r3);
    const rock = new THREE.Mesh(meteorGeo, basicMat(color));
    rock.position.set(toX3(x) + 3.5, groundY + 13.5, toZ3(y) - 2.5);
    fxGroup.add(ring, rock);
    playerMeteors.push({ ring, rock, x, y, groundY, radiusPx, r3, color, dmg, life: delay, maxLife: delay, visualOnly: !!visualOnly });
  }
  function spawnPlayerZone(kind, x, y, radiusPx, color, dmg, dur = 3.0, tick = 0.35, visualOnly = false) {
    const r3 = Math.max(1.8, radiusPx * UNIT_SCALE);
    const mesh = new THREE.Mesh(ringGeo, borrowFxMat(color, 0.44, true));
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(toX3(x), getSurfaceY(x, y) + 0.14, toZ3(y));
    mesh.scale.setScalar(r3);
    fxGroup.add(mesh);
    playerZones.push({ kind, mesh, x, y, radiusPx, color, dmg, life: dur, maxLife: dur, tick: 0.15, tickRate: tick, visualOnly: !!visualOnly });
  }
  function hitAreaEnemies(cx, cy, rPx, dmg, opts = null) {
    const st = calcStats();
    for (const e of [...enemies]) {
      if (dist(cx, cy, e.x, e.y) <= rPx + (e.spec.r || 20)) {
        const isCrit = (opts && opts.crit) ? true : Math.random() < st.crit;
        let kb = null;
        if (opts && opts.knock && !e.spec.isBoss) {
          const a = Math.atan2(e.x - cx, e.y - cy);
          kb = { kbX: Math.sin(a) * opts.knock, kbY: Math.cos(a) * opts.knock };
        }
        damageEnemy(e, dmg, isCrit, 'player', Object.assign({}, opts?.slow ? { slow: true } : {}, kb || {}));
        if (opts && opts.slow) e.slowTimer = Math.max(e.slowTimer, 3.5);
      }
    }
  }

  function damageEnemy(e, rawDmg, isCrit = false, source = 'player', opts = null) {
    const dmg = Math.max(1, Math.round(rawDmg));
    e.hitTimer = 0.16;
    spawnFloatText(e.x, e.y, `${isCrit ? 'CRIT ' : ''}${dmg}`, isCrit ? '#fde047' : '#ffffff');
    // Crisp White Impact Flash + Micro Hit-Stop on Crit / Heavy Combo!
    if (source === 'player') {
      spawnFxBurst(e.x, e.y, isCrit ? '#fef08a' : '#ffffff', isCrit ? 6 : 3);
      spawnFxRing(e.x, e.y, Math.max(1.2, (e.spec.r || 20) * UNIT_SCALE * 1.15), '#ffffff', 0.14);
      if (isCrit || player.combo === 2) hitStopTimer = Math.max(hitStopTimer, isCrit ? 0.042 : 0.032);
      audio.playSfx(isCrit ? 'crit' : (Math.random() < 0.5 ? 'hit' : 'hit2'), isCrit ? 0.56 : 0.44, 0.09);
    }
    if (e.net && wsReady()) {
      // Optimistic HP display + authoritative server hit
      e.hp = Math.max(0, e.hp - dmg);
      wsSend({
        type: 'enemy_hit',
        id: e.id,
        dmg,
        isCrit: !!isCrit,
        slow: !!(opts && opts.slow),
        kbX: opts && Number.isFinite(opts.kbX) ? Math.round(opts.kbX) : undefined,
        kbY: opts && Number.isFinite(opts.kbY) ? Math.round(opts.kbY) : undefined,
      });
      return;
    }
    e.hp -= dmg;
    if (e.hp <= 0) handleEnemyDeath(e, source);
  }

  function grantEnemyKillRewards(type, spec, x, y, altarId, participated = true, killerName = null) {
    spawnFxBurst(x, y, spec.accent || '#fde047', spec.isBoss ? 14 : 6);
    if (altarId) { const al = world.bossAltars.find(a => a.id === altarId); if (al) al.cd = 6; }
    if (!participated) return;

    gs.bag = gs.bag || {};
    gs.parts = gs.parts || {};
    gs.unlockedSpells = Array.isArray(gs.unlockedSpells) ? gs.unlockedSpells : [];
    gs.unlockedMounts = Array.isArray(gs.unlockedMounts) ? gs.unlockedMounts : [];

    const stNow = calcStats();
    gs.xp += spec.xp || 20; gs.coins += Math.round((spec.coins || 10) * (stNow.coinMult || 1));
    if (type.includes('golem') || type.includes('crab')) gs.ore += 2;
    if (type.includes('treant') || type.includes('boar')) gs.wood += 2;

    if (spec.isBoss) {
      if (type === 'boss') gs.bossDefeated = true;
      gs.bossKills = (gs.bossKills || 0) + 1;
      const rewardParts = [];

      // 1. 100% Guaranteed Boss Special Skill Unlock!
      const sk = BOSS_SKILL_BY_TYPE[type] || spec.dropSkill;
      if (sk && SPELLS[sk]) {
        const isNewSkill = !gs.unlockedSpells.includes(sk);
        if (isNewSkill) gs.unlockedSpells.push(sk);
        rewardParts.push(`${isNewSkill ? '👑 Jurus Baru' : '👑 Jurus'}: ${SPELLS[sk].icon} ${SPELLS[sk].name}`);
      }

      // 2. 100% Guaranteed Boss Special Signature Weapon Drop!
      const bossW = BOSS_WEAPON_DROP[type];
      if (bossW && ITEMS[bossW]) {
        gs.bag[bossW] = (gs.bag[bossW] || 0) + 1;
        rewardParts.push(`⚔️ Senjata: ${ITEMS[bossW].icon} ${ITEMS[bossW].name}`);
      }

      // 3. Bonus Gear & Forge Parts from Boss Loot Table
      const luck = ((gs.upgrades?.luck || 1) - 1) * 0.04 + (stNow.petLuck || 0);
      const gId = rollGearLoot(type, luck);
      if (gId && ITEMS[gId] && gId !== bossW) gs.bag[gId] = (gs.bag[gId] || 0) + 1;
      const pId = rollPartLoot(type, luck);
      if (pId && PARTS[pId]) gs.parts[pId] = (gs.parts[pId] || 0) + 1;

      // 4. Mount Drop (Lv.1200 / Lv.1400 / Lv.1600)
      if (spec.mountDrop && MOUNTS[spec.mountDrop]) {
        if (!gs.unlockedMounts.includes(spec.mountDrop)) gs.unlockedMounts.push(spec.mountDrop);
        rewardParts.push(`🐉 Mount: ${MOUNTS[spec.mountDrop].icon} ${MOUNTS[spec.mountDrop].name}`);
      }

      // 5. 100% Guaranteed Boss Modular Costume Drop!
      const bossBiome = world.getBiomeAtTile(clamp(Math.floor(x / TILE), 0, MAP_W - 1), clamp(Math.floor(y / TILE), 0, MAP_H - 1));
      const cosDrop = grantCostumeDrop('boss', bossBiome, 1.0);
      if (cosDrop) {
        rewardParts.push(`👗 ${cosDrop.isNew ? 'Kostum Baru' : 'Kostum'}: ${cosDrop.item.icon} ${cosDrop.item.name}`);
      }

      // 6. Companion Pet Milestone & Biome Boss Drops!
      if (gs.bossKills >= 5 && grantPetUnlock('mini_phoenix', '5 Boss Dikalahkan')) {
        rewardParts.push('Pet Baru: Phoenix Mini');
      }
      const biomePetMap = { sakura: 'kitsune_pet', lake: 'sea_turtle', undersea: 'sea_turtle', bali: 'baby_barong', volcano: 'mini_dragon', dragon_palace: 'mini_dragon' };
      const bpId = biomePetMap[bossBiome];
      if (bpId && Math.random() < 0.42 && grantPetUnlock(bpId, 'Drop Boss')) {
        rewardParts.push(`Pet Baru: ${PETS[bpId].name}`);
      }

      const subMsg = rewardParts.length ? rewardParts.join(' · ') : `Dikalahkan${killerName ? ' oleh ' + killerName : ''}!`;
      ui.showRealmBanner('🏆', `${spec.label} DIKALAHKAN!`, subMsg);
      ui.toast(`🎁 ${subMsg}`);
      audio.playSfx('victory', 0.68, 0.03);
    } else {
      audio.playSfx('mob_die', 0.42, 0.1);
      const sigW = ENEMY_WEAPON_DROP[type];
      if (sigW && ITEMS[sigW]) {
        if (!gs.bag[sigW] || Math.random() < 0.35) { gs.bag[sigW] = (gs.bag[sigW] || 0) + 1; ui.toast(`🎁 Drop: ${ITEMS[sigW].icon} ${ITEMS[sigW].name}!`); }
      } else {
        const luck = ((gs.upgrades?.luck || 1) - 1) * 0.04;
        const gId = rollGearLoot(type, luck);
        if (gId && ITEMS[gId]) { gs.bag[gId] = (gs.bag[gId] || 0) + 1; ui.toast(`🎒 Loot: ${ITEMS[gId].icon} ${ITEMS[gId].name}`); }
        const pId = rollPartLoot(type, luck);
        if (pId && PARTS[pId]) gs.parts[pId] = (gs.parts[pId] || 0) + 1;
      }
      // 25% Modular Costume Drop from wild enemies matching biome!
      const mobBiome = world.getBiomeAtTile(clamp(Math.floor(x / TILE), 0, MAP_W - 1), clamp(Math.floor(y / TILE), 0, MAP_H - 1));
      const cosDrop = grantCostumeDrop('enemy', mobBiome, 0.25);
      if (cosDrop && cosDrop.isNew) {
        ui.toast(`👗 Kostum Baru: ${cosDrop.item.icon} ${cosDrop.item.name}!`);
        spawnFloatText(x, y, `👗 ${cosDrop.item.name}`, '#f472b6');
      }
    }

    let needed = calcStats().xpNeed;
    while (gs.xp >= needed && gs.level < 9999) {
      gs.xp -= needed; gs.level++; player.hp = calcStats().maxHp; player.celebrateTimer = 0.85;
      ui.toast(`⬆️ NAIK LEVEL ${gs.level}!`); spawnFxPillar(player.x, player.y, 2.2, '#fde047', 0.8);
      audio.playSfx('levelup', 0.62, 0.03); needed = calcStats().xpNeed;
    }
    saveProgress(!!spec.isBoss);
  }

  function handleEnemyDeath(e, source) {
    grantEnemyKillRewards(e.type, e.spec, e.x, e.y, e.altarId, source === 'player', null);
    removeEnemy(e, true);
  }

  /* =========================================================
     ACTIONS
     ========================================================= */
  function findNearestEnemy(maxDist = 600) {
    let best = null, bd = maxDist;
    for (const e of enemies) { const d = dist(player.x, player.y, e.x, e.y); if (d < bd) { bd = d; best = e; } }
    return best;
  }

  const WOOD_PROPS = new Set([
    'pine', 'oak', 'palm', 'frangipani', 'sakura_tree', 'willow_tree',
    'banana_tree', 'bamboo_cluster', 'fallen_log', 'tree_stump', 'driftwood', 'charred_tree',
    'great_oak', 'giant_pine', 'giant_snow_pine', 'great_sakura', 'giant_palm', 'giant_bamboo', 'ancient_volcano_tree',
  ]);
  const BERRY_PROPS = new Set(['berry', 'wild_bush', 'frozen_bush', 'pink_bush', 'glow_shroom', 'toxic_bulb', 'giant_shroom']);
  const ORE_PROPS = new Set(['ore', 'crystal_spire', 'ice_crystal', 'prism_cluster', 'obsidian_spike', 'giant_crystal']);

  function markPropChopped(p, respawnSec = 25, grantLocal = false) {
    if (!p) return;
    p.hp = 0;
    p.shake = 0;
    p.respawn = respawnSec;
    p._growTick = 0;
    shakingProps.delete(p);
    respawningProps.add(p);
    updatePropInstanceMatrix(p, 0);
    if (!grantLocal) return;
    const isGiant = GIANT_FLORA_TYPES.has(p.type);
    if (WOOD_PROPS.has(p.type)) {
      const wGain = isGiant ? 5 : 2, cGain = isGiant ? 12 : 4, xGain = isGiant ? 16 : 6;
      gs.wood = (gs.wood || 0) + wGain; gs.coins += cGain; gs.xp += xGain;
      spawnFloatText(p.x, p.y, `+${wGain} 🪵 Kayu${isGiant ? ' Agung!' : ''}`, '#fcd34d');
    } else if (BERRY_PROPS.has(p.type)) {
      const bGain = isGiant ? 4 : 2, cGain = isGiant ? 10 : 3;
      gs.berries = (gs.berries || 0) + bGain; gs.coins += cGain;
      spawnFloatText(p.x, p.y, `+${bGain} 🍒 Berry`, '#fda4af');
    } else if (ORE_PROPS.has(p.type)) {
      const oGain = isGiant ? 5 : 2, cGain = isGiant ? 18 : 8, xGain = isGiant ? 20 : 8;
      gs.ore = (gs.ore || 0) + oGain; gs.coins += cGain; gs.xp += xGain;
      spawnFloatText(p.x, p.y, `+${oGain} ⛏️ Bijih${isGiant ? ' Kristal!' : ''}`, '#93c5fd');
    } else if (p.type === 'cactus' || p.type === 'agave' || p.type === 'giant_cactus') {
      const bGain = isGiant ? 3 : 1, cGain = isGiant ? 12 : 5;
      gs.berries = (gs.berries || 0) + bGain; gs.coins += cGain;
      spawnFloatText(p.x, p.y, `+${bGain} 🍒 +${cGain} 🪙`, '#4ade80');
    } else {
      gs.ore = (gs.ore || 0) + 1; gs.coins += 6;
      spawnFloatText(p.x, p.y, '+1 ⛏️ +6 🪙', '#cbd5e1');
    }
    // 24% Modular Costume Drop from chopping trees, mining rocks/ores, and harvesting berries!
    const propBiome = world.getBiomeAtTile(clamp(Math.floor(p.x / TILE), 0, MAP_W - 1), clamp(Math.floor(p.y / TILE), 0, MAP_H - 1));
    const propSrc = WOOD_PROPS.has(p.type) ? 'wood' : BERRY_PROPS.has(p.type) ? 'berry' : ORE_PROPS.has(p.type) ? 'ore' : 'gather';
    const cosDrop = grantCostumeDrop(propSrc, propBiome, 0.24);
    if (cosDrop && cosDrop.isNew) {
      ui.toast(`👗 Kostum Baru dari Alam: ${cosDrop.item.icon} ${cosDrop.item.name}!`);
      spawnFloatText(p.x, p.y, `👗 ${cosDrop.item.name}`, '#f472b6');
    }
    saveProgress();
  }

  function harvestNearbyProps(range) {
    const seen = new Set();
    const cx0 = Math.floor((player.x - range - 48) / COLL_CELL);
    const cx1 = Math.floor((player.x + range + 48) / COLL_CELL);
    const cy0 = Math.floor((player.y - range - 48) / COLL_CELL);
    const cy1 = Math.floor((player.y + range + 48) / COLL_CELL);
    let hitProp = false;
    for (let cy = cy0; cy <= cy1; cy++) {
      for (let cx = cx0; cx <= cx1; cx++) {
        const arr = staticColliders.get(`${cx},${cy}`);
        if (!arr) continue;
        for (let i = 0; i < arr.length; i++) {
          const p = arr[i].prop;
          if (!p || seen.has(p._idx)) continue;
          seen.add(p._idx);
          if (p.hp <= 0 || p.hp > 90) continue;
          const d = dist(player.x, player.y, p.x, p.y);
          if (d > range + (p.r || 16) * 0.9) continue;
          let diff = Math.abs(Math.atan2(p.x - player.x, p.y - player.y) - player.yaw);
          if (diff > Math.PI) diff = Math.PI * 2 - diff;
          if (diff < 1.35 || d < (p.r || 16) + 34) {
            p.hp--;
            p.shake = 0.24;
            shakingProps.add(p);
            hitProp = true;
            const col = ORE_PROPS.has(p.type) || p.type === 'lavaRock' ? '#93c5fd'
              : BERRY_PROPS.has(p.type) ? '#fb7185'
              : (p.type === 'cactus' || p.type === 'agave' || p.type === 'giant_cactus') ? '#4ade80' : '#d97706';
            spawnFxBurst(p.x, p.y, col, p.hp <= 0 ? 10 : 5);
            const isMineral = ORE_PROPS.has(p.type) || p.type === 'rock' || p.type === 'lavaRock';
            audio.playSfx(isMineral ? (Math.random() < 0.5 ? 'mine' : 'mine2') : (Math.random() < 0.5 ? 'chop' : 'chop2'), 0.5, 0.1);
            if (p.hp <= 0) {
              markPropChopped(p, 25, true);
              if (wsReady()) wsSend({ type: 'prop_chop', idx: p._idx });
            }
          }
        }
      }
    }
    return hitProp;
  }

  function executePlungeImpact() {
    const st = calcStats();
    const dmg = Math.round(st.atk * 1.62 * (isDevAccount() ? dev.dmgMult : 1));
    const col = st.weapon.color || '#facc15';
    spawnFxRing(player.x, player.y, 4.4, col, 0.44);
    spawnFxRing(player.x, player.y, 2.6, '#ffffff', 0.30);
    spawnFxBurst(player.x, player.y, col, 14);
    camShake = Math.max(camShake, 0.28);
    audio.playSfx('boom', 0.65, 0.08);
    hitAreaEnemies(player.x, player.y, 128, dmg, { slow: false });
    harvestNearbyProps(105);
    if (wsReady()) wsSend({ type: 'action', kind: 'plunge', color: col });
  }

  function doAttack() {
    if (!started || paused || player.atkCd > 0) return;
    audio.unlock();
    // Airborne Plunge Attack! Slam down from hills/jumps for AoE shockwave!
    if (player.z > 0.62 && !activeMountVisual && !player.plunging) {
      player.plunging = true;
      player.gliding = false;
      player.vz = -23.0;
      player.atkCd = 0.34;
      player.swingTimer = 0.32;
      audio.playSfx('dash', 0.62, 0.14);
      spawnFxBurst(player.x, player.y, '#fef08a', 6);
      return;
    }
    const st = calcStats();
    const w = st.weapon;
    // 2D-matched 3-Hit Combo System!
    player.combo = player.comboReset > 0 ? (player.combo + 1) % 3 : 0;
    player.comboReset = 0.72;
    const comboMult = player.combo === 2 ? 1.42 : 1.0;
    const baseCd = dev.noCd && isDevAccount() ? 0.08 : st.atkCd;
    player.atkCd = player.combo === 2 ? baseCd * 1.25 : baseCd;
    player.swingTimer = 0.24;
    audio.playSfx(player.combo === 2 ? 'sword3' : player.combo === 1 ? 'sword2' : 'sword1', player.combo === 2 ? 0.62 : 0.48, 0.08);

    const target = findNearestEnemy(st.range + 115);
    if (target) player.yaw = Math.atan2(target.x - player.x, target.y - player.y);
    const range = st.range + (player.combo === 2 ? 18 : 0);
    const arcCol = player.combo === 2 ? '#fef08a' : (w ? (w.gemColor || w.bladeColor || w.color || '#f8fafc') : '#f8fafc');
    const slashDir = player.combo === 1 ? -1 : 1;

    // 2D-faithful sweeping 3D slash arc + slight forward lunge
    spawnFxSlash(player.x, player.y, player.yaw, Math.max(2.1, range * UNIT_SCALE * 0.58), arcCol, slashDir, 0.2);
    moveWithCollisions(player, Math.sin(player.yaw) * 10, Math.cos(player.yaw) * 10, PLAYER_R, false);
    if (wsReady()) wsSend({ type: 'action', kind: 'slash', angle: Number(player.yaw.toFixed(2)), x: Math.round(player.x), y: Math.round(player.y), color: arcCol });

    // All 15 Signature Weapon Animations & Effects (matching Verdantia 2D!)
    const wFx = w && w.fx;
    const fxDmg = Math.round(st.atk * comboMult);
    const fxX = player.x + Math.sin(player.yaw) * 56, fxY = player.y + Math.cos(player.yaw) * 56;
    if (wFx === 'slime') {
      spawnFxRing(fxX, fxY, 2.6, '#4ade80', 0.28); spawnFxBurst(fxX, fxY, '#4ade80', 7);
      for (const e of enemies) if (dist(player.x, player.y, e.x, e.y) <= range + (e.spec.r || 20)) e.slowTimer = Math.max(e.slowTimer, 2.5);
    } else if (wFx === 'boar') {
      spawnFxCone(player.x, player.y, player.yaw, 4.4, '#fb923c', 0.25); camShake = Math.max(camShake, 0.22);
    } else if (wFx === 'wolf') {
      [-0.32, 0, 0.32].forEach(off => spawnFxSlash(player.x, player.y, player.yaw + off, 3.0, '#bae6fd', off === 0 ? -1 : 1, 0.2));
    } else if (wFx === 'treant') {
      spawnFxRing(fxX, fxY, 3.2, '#22c55e', 0.32);
    } else if (wFx === 'crab') {
      spawnFxSlash(player.x, player.y, player.yaw - 0.35, 3.1, '#38bdf8', 1, 0.22);
      spawnFxSlash(player.x, player.y, player.yaw + 0.35, 3.1, '#7dd3fc', -1, 0.22);
    } else if (wFx === 'scorpion') {
      spawnPlayerZone('poison', fxX, fxY, 68, '#a3e635', Math.max(4, Math.round(fxDmg * 0.28)), 2.0, 0.45);
    } else if (wFx === 'mummy') {
      spawnFxRing(fxX, fxY, 3.4, '#fde047', 0.34);
    } else if (wFx === 'golem') {
      spawnFxPillar(fxX, fxY, 2.0, '#f97316', 0.34); camShake = Math.max(camShake, 0.26);
    } else if (wFx === 'drake') {
      [-0.22, 0, 0.22].forEach(off => { const a = player.yaw + off; spawnPlayerProjectile(player.x + Math.sin(a) * 20, player.y + Math.cos(a) * 20, Math.sin(a) * 440, Math.cos(a) * 440, '#f97316', Math.round(fxDmg * 0.52), { life: 0.6, aoe: 60 }); });
    } else if (wFx === 'frost') {
      [-0.4, -0.2, 0, 0.2, 0.4].forEach(off => { const a = player.yaw + off; spawnPlayerProjectile(player.x + Math.sin(a) * 18, player.y + Math.cos(a) * 18, Math.sin(a) * 500, Math.cos(a) * 500, '#7dd3fc', Math.round(fxDmg * 0.42), { life: 0.65, slow: true, size: 0.85 }); });
    } else if (wFx === 'swamp') {
      [-0.24, 0, 0.24].forEach(off => { const a = player.yaw + off; spawnPlayerProjectile(player.x + Math.sin(a) * 20, player.y + Math.cos(a) * 20, Math.sin(a) * 420, Math.cos(a) * 420, '#a3e635', Math.round(fxDmg * 0.5), { life: 0.68, slow: true }); });
    } else if (wFx === 'astral') {
      const ex = player.x + Math.sin(player.yaw) * 280, ey = player.y + Math.cos(player.yaw) * 280;
      spawnFxBeam(player.x, player.y, ex, ey, 28, '#e879f9', 0.28); spawnFxBurst(ex, ey, '#38bdf8', 8);
      for (const e of [...enemies]) if (pointToSegDist(e.x, e.y, player.x, player.y, ex, ey) <= 34 + (e.spec.r || 20) * 0.5) damageEnemy(e, Math.round(fxDmg * 0.65), true, 'player');
    } else if (wFx === 'bali') {
      spawnFxRing(fxX, fxY, 4.0, '#fbbf24', 0.34);
      [-0.3, 0, 0.3].forEach(off => { const a = player.yaw + off; spawnPlayerProjectile(player.x + Math.sin(a) * 22, player.y + Math.cos(a) * 22, Math.sin(a) * 460, Math.cos(a) * 460, '#fbbf24', Math.round(fxDmg * 0.55), { life: 0.68, slow: true }); });
    } else if (wFx === 'sakura') {
      [-0.45, -0.22, 0, 0.22, 0.45].forEach(off => { const a = player.yaw + off; spawnPlayerProjectile(player.x + Math.sin(a) * 20, player.y + Math.cos(a) * 20, Math.sin(a) * 520, Math.cos(a) * 520, '#f9a8d4', Math.round(fxDmg * 0.48), { life: 0.7 }); });
      spawnFxBurst(fxX, fxY, '#fbcfe8', 8);
    } else if (wFx === 'crystal') {
      const ex = player.x + Math.sin(player.yaw) * 330, ey = player.y + Math.cos(player.yaw) * 330;
      spawnFxBeam(player.x, player.y, ex, ey, 34, '#38bdf8', 0.3); spawnFxRing(ex, ey, 3.4, '#e879f9', 0.32);
      for (const e of [...enemies]) if (pointToSegDist(e.x, e.y, player.x, player.y, ex, ey) <= 38 + (e.spec.r || 20) * 0.5) damageEnemy(e, Math.round(fxDmg * 0.8), true, 'player');
    }

    let hitAny = false;
    for (const e of [...enemies]) {
      if (dist(player.x, player.y, e.x, e.y) <= range + (e.spec.r || 20)) {
        const isCrit = Math.random() < st.crit;
        const dmg = st.atk * comboMult * (isCrit ? 1.85 : 1) * randRange(0.92, 1.08);
        const ang = Math.atan2(e.x - player.x, e.y - player.y);
        const kb = !e.spec.isBoss ? { kbX: Math.sin(ang) * (player.combo === 2 ? 34 : 24), kbY: Math.cos(ang) * (player.combo === 2 ? 34 : 24) } : null;
        damageEnemy(e, dmg, isCrit, 'player', kb);
        hitAny = true;
        if (st.lifesteal > 0) player.hp = Math.min(st.maxHp, player.hp + Math.round(dmg * st.lifesteal));
        if (!e.spec.isBoss && !e.net) moveWithCollisions(e, Math.sin(ang) * 24, Math.cos(ang) * 24, Math.min(24, (e.spec.r || 18) * 0.75), true);
      }
    }
    if (harvestNearbyProps(range + 16)) hitAny = true;
    if (hitAny) camShake = Math.max(camShake, player.combo === 2 ? 0.24 : 0.16);
  }

  function doDash() {
    if (!started || paused || player.dashCd > 0 || player.stamina < 18) return;
    audio.unlock(); player.stamina -= 18;
    player.dashCd = dev.noCd && isDevAccount() ? 0.15 : 1.0;
    player.dashTimer = 0.22;
    spawnAfterimage(player.x, player.y, player.yaw, gs.cloak || '#38bdf8', 0.3);
    spawnFxBurst(player.x, player.y, '#e2e8f0', 5);
    if (wsReady()) wsSend({ type: 'action', kind: 'dash', angle: Number(player.yaw.toFixed(2)), x: Math.round(player.x), y: Math.round(player.y) });
    audio.playSfx('dash', 0.5, 0.08);
  }

  function doPotion() {
    if (!started || paused || player.healCd > 0) return;
    const st = calcStats();
    if (gs.potions > 0) { gs.potions--; player.hp = Math.min(st.maxHp, player.hp + Math.round(st.maxHp * 0.12)); player.healCd = 4.5; ui.toast('🧪 +12% HP'); }
    else if (gs.elixirs > 0) { gs.elixirs--; player.hp = Math.min(st.maxHp, player.hp + Math.round(st.maxHp * 0.25)); player.stamina = Math.min(player.maxStamina, player.stamina + 30); player.healCd = 6.0; ui.toast('⚗️ +25% HP'); }
    else if (gs.berries > 0) { gs.berries--; player.hp = Math.min(st.maxHp, player.hp + Math.round(st.maxHp * 0.06)); player.healCd = 2.5; ui.toast('🍒 +6% HP'); }
    else { ui.toast('Ramuan habis!'); return; }
    spawnFxPillar(player.x, player.y, 1.8, '#4ade80', 0.5);
    audio.playSfx('heal', 0.58, 0.05);
  }

  function getSkillPose(id) {
    if (!id) return 'burst';
    if (/^(shadow_step|flame_stampede|star_valkyrie)$/.test(id)) return 'dash';
    if (/^(beam|arcane|fireball|ice|wind_wave|chain_bolt|glacier_spike|celestial_ray|prism_fracture|prism_leviathan|crystal_barrage|crescent_moon)$/.test(id)) return 'thrust';
    if (/^(meteor|lightning|vortex|poison_pool|emerald_roots|hydra_acid|inferno_crown|astral_cataclysm|foxfire_mirage|coral_quake|sakura_thunder|diamond_cataclysm|titan_tempest|sand_vortex|abyss_maw|void_singularity|rangda_curse|galaxy_collapse|singularity_lord|rune_pillar|seraph_judgment)$/.test(id)) return 'sky';
    return 'burst';
  }

  // Live 3D Ground Skill Aim Indicator (matching Verdantia 2D manual aim!)
  const aimGroup = new THREE.Group();
  aimGroup.visible = false;
  const aimRangeMat = new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false });
  const aimMainMat = new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.56, side: THREE.DoubleSide, depthWrite: false });
  const aimRangeRing = new THREE.Mesh(ringGeo, aimRangeMat);
  aimRangeRing.rotation.x = -Math.PI / 2;
  const aimTargetRing = new THREE.Mesh(ringGeo, aimMainMat);
  aimTargetRing.rotation.x = -Math.PI / 2;
  const aimLine = new THREE.Mesh(getGeo('aim_ln_g', () => { const g = new THREE.PlaneGeometry(0.9, 1.0); g.rotateX(-Math.PI / 2); g.translate(0, 0, 0.5); return g; }), aimMainMat);
  const aimCone = new THREE.Mesh(coneGeo, aimMainMat);
  aimCone.rotation.order = 'YXZ';
  aimGroup.add(aimRangeRing, aimTargetRing, aimLine, aimCone);
  fxGroup.add(aimGroup);

  const skillAimState = { active: false, slot: 0, angle: 0, tx: 0, ty: 0, hasDir: false, cancelled: false, sp: null };

  function computeManualAimFromPad(slotIdx, dx, dy) {
    const sp = SPELLS[gs.spellSlots[slotIdx] || 'arcane'] || SPELLS.arcane;
    const range = sp.range || 260;
    const mag = Math.hypot(dx, dy);
    const fwdX = -Math.sin(camYaw), fwdZ = -Math.cos(camYaw);
    const rgtX = Math.cos(camYaw), rgtZ = -Math.sin(camYaw);
    let angle = player.yaw;
    let distFrac = 0.65;
    if (mag > 0.12) {
      const wx = fwdX * (-dy) + rgtX * dx;
      const wz = fwdZ * (-dy) + rgtZ * dx;
      angle = Math.atan2(wx, wz);
      distFrac = clamp(mag, 0.22, 1.0);
    } else {
      const near = findNearestEnemy(Math.max(460, range));
      if (near) {
        angle = Math.atan2(near.x - player.x, near.y - player.y);
        distFrac = clamp(dist(player.x, player.y, near.x, near.y) / Math.max(1, range), 0.15, 1.0);
      }
    }
    const tx = player.x + Math.sin(angle) * (range * distFrac);
    const ty = player.y + Math.cos(angle) * (range * distFrac);
    return { sp, angle, tx, ty, range };
  }

  function updateAimIndicatorMesh() {
    if (!skillAimState.active || !skillAimState.sp) { aimGroup.visible = false; return; }
    const sp = skillAimState.sp;
    const col = skillAimState.cancelled ? '#ef4444' : (sp.color || '#38bdf8');
    aimRangeMat.color.set(col);
    aimMainMat.color.set(col);
    const py = getSurfaceY(player.x, player.y) + 0.18;
    const px3 = toX3(player.x), pz3 = toZ3(player.y);
    const range3 = Math.max(2.4, (sp.range || 260) * UNIT_SCALE);
    const aoe3 = Math.max(1.8, (sp.aoeR || 110) * UNIT_SCALE);
    const aimType = sp.aim || 'line';

    aimGroup.visible = true;
    aimRangeRing.position.set(px3, py, pz3);
    aimRangeRing.scale.setScalar(aimType === 'self' ? aoe3 : range3);

    if (aimType === 'self') {
      aimTargetRing.visible = true;
      aimTargetRing.position.set(px3, py + 0.04, pz3);
      aimTargetRing.scale.setScalar(aoe3 * (0.85 + Math.sin(globalTime * 8) * 0.08));
      aimLine.visible = false;
      aimCone.visible = false;
    } else if (aimType === 'cone') {
      aimCone.visible = true;
      aimCone.position.set(px3, py + 0.04, pz3);
      aimCone.rotation.set(-Math.PI / 2, skillAimState.angle - Math.PI / 2, 0);
      aimCone.scale.setScalar(range3);
      aimTargetRing.visible = false;
      aimLine.visible = false;
    } else if (aimType === 'ground') {
      const ty3 = getSurfaceY(skillAimState.tx, skillAimState.ty) + 0.2;
      const tx3 = toX3(skillAimState.tx), tz3 = toZ3(skillAimState.ty);
      aimTargetRing.visible = true;
      aimTargetRing.position.set(tx3, ty3, tz3);
      aimTargetRing.scale.setScalar(aoe3);
      const len = Math.max(0.5, Math.hypot(tx3 - px3, tz3 - pz3));
      aimLine.visible = true;
      aimLine.position.set(px3, py + 0.03, pz3);
      aimLine.rotation.y = Math.atan2(tx3 - px3, tz3 - pz3);
      aimLine.scale.set(0.35, 1, len);
      aimCone.visible = false;
    } else {
      // 'line' or 'dash'
      aimLine.visible = true;
      aimLine.position.set(px3, py + 0.04, pz3);
      aimLine.rotation.y = skillAimState.angle;
      aimLine.scale.set(Math.max(0.7, ((sp.aoeR || 38) * UNIT_SCALE) * 0.7), 1, range3);
      const ex = player.x + Math.sin(skillAimState.angle) * (sp.range || 260);
      const ey = player.y + Math.cos(skillAimState.angle) * (sp.range || 260);
      aimTargetRing.visible = true;
      aimTargetRing.position.set(toX3(ex), getSurfaceY(ex, ey) + 0.2, toZ3(ey));
      aimTargetRing.scale.setScalar(Math.max(1.2, aoe3 * 0.55));
      aimCone.visible = false;
    }
  }

  function setSkillAim(slotIdx, dx, dy, dragged, cancelled = false) {
    if (!started || paused) return;
    const res = computeManualAimFromPad(slotIdx, dx, dy);
    skillAimState.active = true;
    skillAimState.slot = slotIdx;
    skillAimState.sp = res.sp;
    skillAimState.angle = res.angle;
    skillAimState.tx = res.tx;
    skillAimState.ty = res.ty;
    skillAimState.hasDir = dragged;
    skillAimState.cancelled = !!cancelled;
    if (dragged) player.yaw = res.angle;
    updateAimIndicatorMesh();
  }
  function clearSkillAim() {
    skillAimState.active = false;
    aimGroup.visible = false;
  }
  function releaseSkillAim(slotIdx, dx, dy, dragged) {
    const manual = dragged && Math.hypot(dx, dy) > 0.14 ? computeManualAimFromPad(slotIdx, dx, dy) : null;
    clearSkillAim();
    castSkillSlot(slotIdx, manual ? { angle: manual.angle, tx: manual.tx, ty: manual.ty } : null);
  }

  function castSkillSlot(slotIdx, manualAim = null) {
    if (!started || paused || player.skillCds[slotIdx] > 0) return;
    const sp = SPELLS[gs.spellSlots[slotIdx] || 'arcane']; if (!sp) return;
    audio.unlock();
    const st = calcStats();
    player.skillCds[slotIdx] = dev.noCd && isDevAccount() ? 0.25 : sp.cd;
    player.skillAnimTimer = 0.48;
    player.skillColor = sp.color || '#38bdf8';
    player.skillPose = getSkillPose(sp.id);
    let tx, ty, angle;
    if (manualAim && Number.isFinite(manualAim.angle)) {
      angle = manualAim.angle;
      player.yaw = angle;
      tx = Number.isFinite(manualAim.tx) ? manualAim.tx : player.x + Math.sin(angle) * Math.min(300, sp.range || 240);
      ty = Number.isFinite(manualAim.ty) ? manualAim.ty : player.y + Math.cos(angle) * Math.min(300, sp.range || 240);
    } else {
      const target = findNearestEnemy(Math.max(460, sp.range || 380));
      tx = target ? target.x : player.x + Math.sin(player.yaw) * Math.min(300, sp.range || 240);
      ty = target ? target.y : player.y + Math.cos(player.yaw) * Math.min(300, sp.range || 240);
      if (target) player.yaw = Math.atan2(target.x - player.x, target.y - player.y);
      angle = player.yaw;
    }
    const dmg = Math.round(st.atk * st.magicMult * (sp.mult || 1.2));
    const id = sp.id;
    const isFireSp = /fire|meteor|magma|flame|solar|dragon|inferno|ember|lava|sun/.test(id);
    const isArcSp = /beam|bolt|lightning|prism|crystal|astral|galaxy|void|chrono|star|thunder/.test(id);
    audio.playSfx(id === 'heal_aura' ? 'heal' : isFireSp ? 'fire' : isArcSp ? 'spell' : 'magic', 0.56, 0.07);
    if (wsReady()) wsSend({ type: 'action', kind: 'magic', spellId: id, angle: Number(angle.toFixed(2)), x: Math.round(player.x), y: Math.round(player.y), tx: Math.round(tx), ty: Math.round(ty), color: sp.color });

    // === 2D-FAITHFUL ANIMATIONS FOR ALL 54 BASE & BOSS SKILLS ===
    if (id === 'heal_aura') {
      player.hp = Math.min(st.maxHp, player.hp + Math.round(st.maxHp * 0.10));
      player.slowTimer = 0; player.poisonTimer = 0;
      spawnFxPillar(player.x, player.y, 2.8, '#4ade80', 0.75); spawnFxRing(player.x, player.y, 4.2, '#4ade80', 0.6);
      ui.toast('💚 HP Pulih, Slow & Racun hilang!'); return;
    }
    if (id === 'holy_shield') {
      player.shieldHp = Math.round(st.maxHp * 0.22); player.shieldTimer = 3.5;
      if (heroModel) heroModel.shieldDome.visible = true;
      spawnFxRing(player.x, player.y, 2.8, '#fbbf24', 0.45); return;
    }
    if (id === 'blade_orbit') { player.orbitTimer = 6.0; if (orbitBladesMesh) orbitBladesMesh.visible = true; return; }

    if (id === 'arcane') {
      [-0.23, 0, 0.23].forEach(off => { const a = angle + off; spawnPlayerProjectile(player.x + Math.sin(a) * 20, player.y + Math.cos(a) * 20, Math.sin(a) * 520, Math.cos(a) * 520, sp.color, dmg, { life: 0.85 }); });
      return;
    }
    if (id === 'fireball') {
      spawnPlayerProjectile(player.x + Math.sin(angle) * 22, player.y + Math.cos(angle) * 22, Math.sin(angle) * 430, Math.cos(angle) * 430, sp.color, dmg, { life: 1.05, aoe: sp.aoeR || 105, size: 1.45 });
      return;
    }
    if (id === 'ice') {
      [-0.42, -0.21, 0, 0.21, 0.42].forEach(off => { const a = angle + off; spawnPlayerProjectile(player.x + Math.sin(a) * 18, player.y + Math.cos(a) * 18, Math.sin(a) * 520, Math.cos(a) * 520, sp.color, dmg, { life: 0.78, slow: true, size: 0.85 }); });
      return;
    }
    if (id === 'beam' || id === 'glacier_spike' || id === 'celestial_ray' || id === 'prism_fracture' || id === 'prism_leviathan') {
      const ex = player.x + Math.sin(angle) * (sp.range || 440), ey = player.y + Math.cos(angle) * (sp.range || 440);
      const wPx = sp.aoeR || 44;
      spawnFxBeam(player.x, player.y, ex, ey, wPx, sp.color, 0.45);
      spawnFxBeam(player.x, player.y, ex, ey, wPx * 0.42, '#ffffff', 0.34);
      if (id === 'celestial_ray') spawnFxPillar(ex, ey, 2.8, '#fde047', 0.5);
      spawnFxBurst(ex, ey, sp.color, 10);
      for (const e of [...enemies]) {
        if (pointToSegDist(e.x, e.y, player.x, player.y, ex, ey) <= wPx + (e.spec.r || 20) * 0.65) {
          damageEnemy(e, dmg, true, 'player', id === 'glacier_spike' ? { slow: true } : null);
          if (id === 'glacier_spike') e.slowTimer = 5.0;
        }
      }
      camShake = 0.26; return;
    }
    if (id === 'chain_bolt') {
      const hitIds = new Set();
      let cx = player.x, cy = player.y, cur = findNearestEnemy(sp.range || 370);
      if (!cur) { spawnFxBeam(cx, cy, cx + Math.sin(angle) * 260, cy + Math.cos(angle) * 260, 14, sp.color, 0.26); return; }
      for (let hop = 0; hop < 4 && cur; hop++) {
        hitIds.add(cur.id);
        spawnFxBeam(cx, cy, cur.x, cur.y, 16, sp.color, 0.34);
        spawnFxBolt(cur.x, cur.y, '#e0f2fe', 0.22);
        damageEnemy(cur, Math.round(dmg * Math.pow(0.86, hop)), hop === 0, 'player');
        cx = cur.x; cy = cur.y;
        let nxt = null, nd = sp.aoeR || 180;
        for (const e of enemies) { if (!hitIds.has(e.id)) { const d = dist(cx, cy, e.x, e.y); if (d < nd) { nd = d; nxt = e; } } }
        cur = nxt;
      }
      camShake = 0.22; return;
    }
    if (id === 'wind_wave') {
      spawnFxCone(player.x, player.y, angle, (sp.range || 240) * UNIT_SCALE, sp.color, 0.3);
      spawnFxSlash(player.x, player.y, angle, (sp.range || 240) * UNIT_SCALE * 0.72, sp.color, 1, 0.26);
      for (const e of [...enemies]) {
        const d = dist(player.x, player.y, e.x, e.y);
        if (d <= (sp.range || 240) + (e.spec.r || 20)) {
          const a = Math.atan2(e.x - player.x, e.y - player.y);
          let diff = Math.abs(a - angle); if (diff > Math.PI) diff = Math.PI * 2 - diff;
          if (diff <= 0.9 || d < 80) damageEnemy(e, dmg, false, 'player', !e.spec.isBoss ? { kbX: Math.sin(a) * 40, kbY: Math.cos(a) * 40 } : null);
        }
      }
      return;
    }
    if (id === 'meteor' || id === 'inferno_crown' || id === 'astral_cataclysm' || id === 'foxfire_mirage' || id === 'coral_quake' || id === 'sakura_thunder' || id === 'diamond_cataclysm') {
      const cnt = id === 'meteor' ? 1 : id === 'inferno_crown' ? 4 : id === 'astral_cataclysm' || id === 'foxfire_mirage' ? 5 : 6;
      for (let i = 0; i < cnt; i++) {
        const mx = cnt === 1 ? tx : tx + Math.cos(i * 1.15) * (i === 0 ? 0 : 95);
        const my = cnt === 1 ? ty : ty + Math.sin(i * 1.15) * (i === 0 ? 0 : 85);
        spawnPlayerMeteor(mx, my, sp.aoeR || 115, sp.color, dmg, 0.25 + i * 0.12);
        if (id === 'sakura_thunder') spawnFxBolt(mx, my, sp.color, 0.4);
      }
      camShake = 0.28; return;
    }
    if (id === 'lightning' || id === 'titan_tempest') {
      const cnt = id === 'titan_tempest' ? 5 : 1;
      for (let i = 0; i < cnt; i++) {
        const bx = cnt === 1 ? tx : tx + Math.cos(i * 1.25) * (i === 0 ? 0 : 78);
        const by = cnt === 1 ? ty : ty + Math.sin(i * 1.25) * (i === 0 ? 0 : 65);
        spawnFxBolt(bx, by, sp.color, 0.36);
        hitAreaEnemies(bx, by, cnt === 1 ? (sp.aoeR || 125) : 95, Math.round(dmg * (cnt === 1 ? 1 : 0.7)), { crit: true });
      }
      camShake = 0.26; return;
    }
    if (id === 'vortex' || id === 'sand_vortex' || id === 'abyss_maw' || id === 'void_singularity' || id === 'rangda_curse' || id === 'galaxy_collapse' || id === 'singularity_lord') {
      spawnPlayerZone('vortex', tx, ty, sp.aoeR || 145, sp.color, Math.round(dmg * 0.65), 3.2, 0.28);
      spawnFxRing(tx, ty, (sp.aoeR || 145) * UNIT_SCALE, sp.color, 0.45);
      if (id === 'void_singularity' || id === 'rangda_curse' || id === 'galaxy_collapse' || id === 'singularity_lord') {
        const pCnt = id === 'singularity_lord' ? 24 : 18;
        for (let i = 0; i < pCnt; i++) { const a = (Math.PI * 2 * i) / pCnt; spawnPlayerProjectile(tx, ty, Math.sin(a) * 360, Math.cos(a) * 360, sp.color, Math.round(dmg * 0.65), { life: 0.72, slow: true }); }
      }
      camShake = 0.24; return;
    }
    if (id === 'poison_pool' || id === 'emerald_roots' || id === 'hydra_acid') {
      const cnt = id === 'hydra_acid' ? 3 : 1;
      for (let i = 0; i < cnt; i++) {
        const px = tx + (cnt === 1 ? 0 : (i - 1) * 70), py = ty + (cnt === 1 ? 0 : (i === 1 ? -25 : 22));
        spawnPlayerZone('poison', px, py, sp.aoeR || 120, sp.color, Math.round(dmg * 0.45), 3.4, 0.35);
      }
      if (id === 'emerald_roots') {
        const heal = Math.round(st.maxHp * 0.10); player.hp = Math.min(st.maxHp, player.hp + heal);
        spawnFloatText(player.x, player.y, `+${heal} HP`, '#86efac');
        hitAreaEnemies(tx, ty, sp.aoeR || 150, dmg, { slow: true });
      }
      return;
    }
    if (id === 'shadow_step' || id === 'flame_stampede' || id === 'star_valkyrie') {
      const stepD = Math.min(sp.range || 260, 320);
      const steps = 6;
      for (let s = 1; s <= steps; s++) {
        spawnAfterimage(player.x, player.y, angle, sp.color, 0.32);
        moveWithCollisions(player, Math.sin(angle) * (stepD / steps), Math.cos(angle) * (stepD / steps), PLAYER_R, false);
        if (id === 'flame_stampede') spawnPlayerMeteor(player.x, player.y, 70, '#f97316', Math.round(dmg * 0.5), 0.12 + s * 0.06);
      }
      spawnFxRing(player.x, player.y, (sp.aoeR || 95) * UNIT_SCALE, sp.color, 0.36);
      spawnFxSlash(player.x, player.y, angle, (sp.aoeR || 95) * UNIT_SCALE * 0.85, sp.color, 1, 0.28);
      if (id === 'star_valkyrie') spawnFxPillar(player.x, player.y, 2.8, '#fde047', 0.55);
      hitAreaEnemies(player.x, player.y, (sp.aoeR || 95) + 32, dmg, { crit: true, knock: id === 'star_valkyrie' ? 40 : 0 });
      camShake = 0.26; return;
    }
    if (id === 'crystal_barrage' || id === 'crescent_moon') {
      if (id === 'crescent_moon') {
        [-0.36, 0, 0.36].forEach(off => {
          const a = angle + off, ex = player.x + Math.sin(a) * (sp.range || 380), ey = player.y + Math.cos(a) * (sp.range || 380);
          spawnFxBeam(player.x, player.y, ex, ey, 24, '#bae6fd', 0.34);
          spawnPlayerProjectile(player.x + Math.sin(a) * 20, player.y + Math.cos(a) * 20, Math.sin(a) * 520, Math.cos(a) * 520, '#e0f2fe', dmg, { life: 0.8, slow: true, size: 1.2 });
        });
      } else {
        spawnFxCone(player.x, player.y, angle, 5.5, '#7dd3fc', 0.28);
        for (let k = -3; k <= 3; k++) { const a = angle + k * 0.16; spawnPlayerProjectile(player.x + Math.sin(a) * 18, player.y + Math.cos(a) * 18, Math.sin(a) * 490, Math.cos(a) * 490, '#38bdf8', dmg, { life: 0.85, slow: true }); }
      }
      return;
    }
    if (id === 'rune_pillar' || id === 'chrono_freeze' || id === 'seraph_judgment') {
      if (id === 'seraph_judgment') {
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI * 2 * i) / 6;
          const px = player.x + Math.sin(a) * 145, py = player.y + Math.cos(a) * 145;
          spawnFxPillar(px, py, 2.2, '#fde047', 0.55);
          hitAreaEnemies(px, py, 100, Math.round(dmg * 0.65), { crit: true });
        }
        const heal = Math.round(st.maxHp * 0.16); player.hp = Math.min(st.maxHp, player.hp + heal);
        spawnFloatText(player.x, player.y, `+${heal} HP`, '#fef08a');
      } else if (id === 'chrono_freeze') {
        spawnFxRing(player.x, player.y, (sp.aoeR || 240) * UNIT_SCALE, '#38bdf8', 0.55);
        spawnFxRing(player.x, player.y, (sp.aoeR || 240) * UNIT_SCALE * 0.65, '#fde047', 0.48);
        hitAreaEnemies(player.x, player.y, sp.aoeR || 240, dmg, { crit: true, slow: true });
      } else {
        spawnFxPillar(tx, ty, 3.0, '#ef4444', 0.6);
        spawnFxRing(tx, ty, (sp.aoeR || 135) * UNIT_SCALE, '#fde047', 0.45);
        hitAreaEnemies(tx, ty, sp.aoeR || 135, dmg, { crit: true });
      }
      camShake = 0.28; return;
    }
    // 360° Nova / Supernova / Boss Ultimate Skills (nova, slime_tsunami, bat_eclipse, obsidian_prison, eternal_nova, omega_finale, barong_roar, sakura_storm, nusantara_tide, pura_judgment, petal_eternity, nebula_flare, void_deity, multiverse_end)
    const novaCnt = id === 'nova' ? 12 : id === 'slime_tsunami' ? 14 : id === 'bat_eclipse' ? 16 : id === 'obsidian_prison' ? 18 : id === 'multiverse_end' ? 32 : 24;
    const rainbow = id === 'omega_finale' || id === 'eternal_nova' || id === 'multiverse_end';
    const pal = ['#fde047', '#e879f9', '#38bdf8', '#f43f5e'];
    for (let i = 0; i < novaCnt; i++) {
      const a = (Math.PI * 2 * i) / novaCnt;
      spawnPlayerProjectile(player.x + Math.sin(a) * 18, player.y + Math.cos(a) * 18, Math.sin(a) * 420, Math.cos(a) * 420, rainbow ? pal[i % 4] : sp.color, Math.round(dmg * 0.8), { life: 0.82, slow: id === 'slime_tsunami' || id === 'nusantara_tide', size: 1.15 });
    }
    spawnFxRing(player.x, player.y, Math.max(4.0, (sp.aoeR || 190) * UNIT_SCALE), sp.color, 0.55);
    if (id === 'barong_roar' || id === 'pura_judgment' || id === 'petal_eternity' || id === 'omega_finale' || id === 'void_deity') {
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI * 2 * i) / 6;
        const px = player.x + Math.sin(a) * 155, py = player.y + Math.cos(a) * 155;
        spawnFxPillar(px, py, 2.2, sp.color, 0.56);
        hitAreaEnemies(px, py, 105, Math.round(dmg * 0.65), { crit: true });
      }
    }
    if (id === 'eternal_nova' || id === 'nebula_flare' || id === 'multiverse_end') {
      for (let i = 0; i < 4; i++) {
        const a = i * (Math.PI / 2) + 0.4;
        spawnPlayerMeteor(player.x + Math.sin(a) * 150, player.y + Math.cos(a) * 150, 120, sp.color, dmg, 0.25 + i * 0.12);
      }
    }
    if (id === 'bat_eclipse' || id === 'barong_roar' || id === 'petal_eternity') {
      const pct = id === 'petal_eternity' ? 0.20 : id === 'barong_roar' ? 0.15 : 0.08;
      const heal = Math.round(st.maxHp * pct); player.hp = Math.min(st.maxHp, player.hp + heal);
      spawnFloatText(player.x, player.y, `+${heal} HP`, '#86efac');
    }
    camShake = 0.3;
  }

  function doInteract() {
    if (!started || paused) return;
    for (const nv of npcVisuals) if (dist(player.x, player.y, nv.data.x, nv.data.y) < 165) {
      if (nv.data.actionType === 'shop') ui.openModal('shop');
      else if (nv.data.actionType === 'forge') ui.openModal('forge');
      else if (nv.data.actionType === 'bag') ui.openModal('bag');
      else if (nv.data.actionType === 'costume') ui.openModal('costume');
      else if (nv.data.actionType === 'pet') ui.openModal('pet');
      else ui.toast(`${nv.data.name}: ${nv.data.dialogue()}`);
      return;
    }
    for (const cv of chestVisuals) if (!cv.data.opened && dist(player.x, player.y, cv.data.x, cv.data.y) < 145) {
      cv.data.opened = true; cv.visual.lid.rotation.x = -1.2;
      gs.openedChests = gs.openedChests || []; if (!gs.openedChests.includes(cv.data.id)) gs.openedChests.push(cv.data.id);
      gs.coins += cv.data.coins; gs.ore += cv.data.ore; gs.potions += cv.data.potions;
      spawnFxBurst(cv.data.x, cv.data.y, '#fde047', 10);
      const chestBiome = world.getBiomeAtTile(clamp(Math.floor(cv.data.x / TILE), 0, MAP_W - 1), clamp(Math.floor(cv.data.y / TILE), 0, MAP_H - 1));
      const cosDrop = grantCostumeDrop('chest', chestBiome, 1.0);
      const cosTxt = cosDrop ? ` · 👗 ${cosDrop.item.icon} ${cosDrop.item.name}${cosDrop.isNew ? ' (BARU!)' : ' (+15🪙)'}` : '';
      ui.toast(`🧰 Peti! +${cv.data.coins} Koin, +${cv.data.ore} Bijih, +${cv.data.potions} Ramuan${cosTxt}`);
      audio.playSfx('coin', 0.58, 0.05); saveProgress(); return;
    }
    for (const sv of shrineVisuals) if (!gs.shrines[sv.data.id] && dist(player.x, player.y, sv.data.x, sv.data.y) < 185) {
      gs.shrines[sv.data.id] = true; spawnFxPillar(sv.data.x, sv.data.y, 2.8, sv.data.color, 1.0);
      ui.toast(`⛩️ ${sv.data.name} Aktif! (${gs.shrines.filter(Boolean).length}/4)`);
      if (wsReady()) wsSend({ type: 'shrine', id: sv.data.id });
      else if (gs.shrines.filter(Boolean).length === 4 && !gs.bossDefeated) { spawnEnemy('boss', world.BOSS_ARENA.cx, world.BOSS_ARENA.cy, 25); ui.toast('🔥 PENJAGA KUNO Lv.25 bangkit!'); }
      saveProgress(); return;
    }
    for (const av of altarVisuals) if (dist(player.x, player.y, av.data.x, av.data.y) < 195) {
      if (av.data.cd > 0) { ui.toast(`⏳ Cooldown altar ${Math.ceil(av.data.cd)}d`); return; }
      if (enemies.find(e => e.altarId === av.data.id)) { ui.toast('Boss ini sudah aktif!'); return; }
      if (wsReady()) {
        wsSend({ type: 'altar_summon', altarId: av.data.id, bossType: av.data.bossType, level: av.data.level, x: av.data.x, y: av.data.y });
      } else {
        spawnEnemy(av.data.bossType, av.data.x, av.data.y, av.data.level, av.data.id);
        spawnFxPillar(av.data.x, av.data.y, 3.6, av.data.color, 1.2);
        ui.toast(`💀 ${av.data.name} (Lv.${av.data.level}) Disummon!`);
      }
      return;
    }
  }

  function summonAlly(typeId) {
    const spec = SUMMON_TYPES[typeId]; if (!spec) return false;
    if ((gs.scrolls?.[typeId] || 0) <= 0) { ui.toast('Gulungan habis! Beli di Toko.'); return false; }
    if (allies.length >= 3) { ui.toast('Maks 3 sekutu aktif!'); return false; }
    gs.scrolls[typeId]--;
    const m = createHeroModel(spec.color, spec.healer ? null : { shape: 'sword', bladeColor: spec.color, hiltColor: '#334155', rarity: 'rare' }, null);
    m.root.scale.setScalar(0.8);
    entityGroup.add(m.root);
    allies.push({ spec, x: player.x + 80, y: player.y + 80, life: spec.dur, cd: 0, model: m });
    ui.toast(`✨ Summon ${spec.icon} ${spec.name}!`);
    return true;
  }

  function placeStructureAt(wx, wy) {
    const spec = STRUCT_TYPES[buildType]; if (!spec) return;
    if (gs.coins < spec.price) { ui.toast(`Koin kurang (${spec.price})!`); return; }
    const gx = Math.round(wx / BUILD_GRID) * BUILD_GRID, gy = Math.round(wy / BUILD_GRID) * BUILD_GRID;
    const id = `${buildType}_${gx}_${gy}`;
    if (structMeshes.has(id)) { ui.toast('Sudah ada bangunan di situ.'); return; }
    gs.coins -= spec.price;
    const st = { id, type: buildType, x: gx, y: gy };
    addStructureLocal(st);
    resolveCollisions(player, PLAYER_R, false);
    gs.structures = gs.structures || []; gs.structures.push(st);
    if (wsReady()) wsSend({ type: 'build_place', structure: st });
    spawnFxBurst(gx, gy, '#fde047', 6);
    saveProgress();
  }

  /* =========================================================
     MULTIPLAYER AOI + WORLD MAP PEERS
     ========================================================= */
  let ws = null, myId = null, onlineCount = 1, activeRoomCode = 'PUBLIK', wsReconnectTimer = null;
  const peers = new Map();       // nearby 3D peers (capped at gfx.maxPeers!)
  const mapPeersById = new Map(); // all online players in room (for Full Map, Minimap & Party HP!)
  const wsReady = () => ws && ws.readyState === WebSocket.OPEN;
  const wsSend = (o) => { if (wsReady()) ws.send(JSON.stringify(o)); };

  function getAllPeersList() {
    const out = new Map();
    for (const [id, mp] of mapPeersById) if (id !== myId) out.set(id, { ...mp });
    for (const [id, pr] of peers) if (id !== myId) out.set(id, Object.assign(out.get(id) || {}, pr.data));
    return [...out.values()];
  }

  function scheduleWsReconnect() {
    if (!started || wsReconnectTimer) return;
    wsReconnectTimer = setTimeout(() => {
      wsReconnectTimer = null;
      if (started && !wsReady()) connectWs(activeRoomCode);
    }, 1800);
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && started && !wsReady()) connectWs(activeRoomCode);
  });

  function getActiveWeaponVisual() {
    const cw = gs.customItems && gs.customItems[gs.weaponId];
    if (!cw) return null;
    return {
      shape: cw.shape || 'sword',
      bladeColor: cw.bladeColor || cw.color || '#e2e8f0',
      hiltColor: cw.hiltColor || '#f59e0b',
      gemColor: cw.gemColor || null,
    };
  }

  function connectWs(roomCode = 'PUBLIK') {
    activeRoomCode = roomCode || activeRoomCode || 'PUBLIK';
    if (wsReconnectTimer) { clearTimeout(wsReconnectTimer); wsReconnectTimer = null; }
    if (ws) { try { ws.onclose = null; ws.onerror = null; ws.close(); } catch (_) {} }
    const proto = location.protocol === 'https:' ? 'wss' : 'ws';
    const base = location.pathname.startsWith('/game3d') ? '/game3d/ws' : '/ws';
    const wsUrl = IS_NATIVE_APP ? CLOUD_WS_URL : `${proto}://${location.host}${base}`;
    try {
      ws = new WebSocket(wsUrl);
      ws.onopen = () => {
        const st = calcStats();
        wsSend({
          type: 'join', room: activeRoomCode, name: gs.name, color: gs.cloak, team: gs.team || 'SOLO',
          lvl: gs.level, hp: Math.round(player.hp), maxHp: st.maxHp,
          x: player.x, y: player.y, angle: Number(player.yaw.toFixed(2)),
          weaponId: gs.weaponId, armorId: gs.armorId, shieldId: gs.shieldId,
          weaponVisual: getActiveWeaponVisual(),
          outfit: gs.outfit, mountId: gs.activeMount, petId: gs.activePet,
          costumeCount: (gs.ownedCostumes || []).length, bossKills: gs.bossKills || 0,
        });
        if (Array.isArray(gs.structures) && gs.structures.length > 0) {
          wsSend({ type: 'structures_sync', structures: gs.structures });
        }
      };
      ws.onclose = () => scheduleWsReconnect();
      ws.onerror = () => scheduleWsReconnect();
      ws.onmessage = (ev) => {
        let m; try { m = JSON.parse(ev.data); } catch (_) { return; }
        if (m.count) onlineCount = m.count;
        if (m.type === 'welcome') {
          myId = m.id;
          mapPeersById.clear();
          if (Array.isArray(m.shrines)) for (let i = 0; i < 4; i++) if (m.shrines[i]) gs.shrines[i] = true;
          if (Array.isArray(m.structures)) m.structures.forEach(addStructureLocal);
          if (Array.isArray(m.players)) {
            for (const p of m.players) if (p && p.id && p.id !== myId) mapPeersById.set(p.id, { ...p });
            syncNearbyPeers(m.players);
          }
          if (Array.isArray(m.enemies)) syncRoomEnemies(m.enemies);
          if (Array.isArray(m.harvestedProps)) {
            for (const hp of m.harvestedProps) {
              const p = world.props[hp.idx];
              if (p) markPropChopped(p, Math.max(2, hp.remSec || 30), false);
            }
          }
        } else if (m.type === 'prop_chopped' && Number.isInteger(m.idx)) {
          const p = world.props[m.idx];
          if (p && p.hp > 0) {
            markPropChopped(p, 25, false);
            if (dist(player.x, player.y, p.x, p.y) < 1200) spawnFxBurst(p.x, p.y, '#d97706', 8);
          }
        } else if (m.type === 'room_state' && Array.isArray(m.players)) {
          for (const p of m.players) if (p && p.id && p.id !== myId) mapPeersById.set(p.id, Object.assign(mapPeersById.get(p.id) || {}, p));
          syncNearbyPeers(m.players);
        } else if (m.type === 'room_enemies' && Array.isArray(m.enemies)) {
          syncRoomEnemies(m.enemies);
        } else if (m.type === 'enemy_spawn' && m.enemy) {
          const e = upsertNetEnemy(m.enemy);
          if (e && e.spec.isBoss) {
            spawnFxPillar(e.x, e.y, 3.6, e.spec.accent || '#fde047', 1.2);
            audio.playSfx('boss_roar', 0.65, 0.05);
            ui.toast(`💀 ${e.spec.label} (Lv.${e.level}) disummon${m.by ? ' oleh ' + m.by : ''}!`);
          }
        } else if (m.type === 'boss_cast') {
          executeBossCast(m);
        } else if (m.type === 'boss_enrage' && m.id) {
          const e = enemiesById.get(m.id);
          if (e) {
            e.enraged = true;
            spawnFxPillar(e.x, e.y, 3.8, '#f43f5e', 0.9);
            audio.playSfx('boss_roar', 0.7, 0.05);
            ui.toast(`🔥 ${e.spec.label} MEMASUKI FASE AMUK (+35% DMG)!`);
          }
        } else if (m.type === 'enemy_damaged' && m.id) {
          const e = enemiesById.get(m.id);
          if (e) {
            e.hp = Math.max(0, m.hp);
            e.hitTimer = 0.16;
            if (m.byId !== myId) spawnFloatText(e.x, e.y, `${m.isCrit ? '⚡' : ''}${m.dmg}`, m.isCrit ? '#fde047' : '#93c5fd');
          }
        } else if (m.type === 'enemy_killed' && m.id) {
          const e = enemiesById.get(m.id);
          const spec = ENEMY_TYPES[m.enemyType] || (e ? e.spec : ENEMY_TYPES.slime);
          const kx = Number.isFinite(m.x) ? m.x : (e ? e.x : player.x);
          const ky = Number.isFinite(m.y) ? m.y : (e ? e.y : player.y);
          if (e) removeEnemy(e, true);
          const attackers = Array.isArray(m.attackers) ? m.attackers : [];
          const participated = m.killerId === myId || attackers.includes(myId) || (!!m.isBoss && dist(player.x, player.y, kx, ky) < 950);
          grantEnemyKillRewards(m.enemyType || 'slime', spec, kx, ky, m.altarId || null, participated, m.killerName || null);
        } else if (m.type === 'world_sync' && Array.isArray(m.shrines)) {
          for (let i = 0; i < 4; i++) if (m.shrines[i]) gs.shrines[i] = true;
          if (m.event === 'shrine' && m.by) ui.toast(`⛩️ ${m.by} mengaktifkan Kuil!`);
        } else if (m.type === 'toast' && m.message) {
          ui.toast(m.message);
        } else if (m.type === 'error' && m.message) {
          ui.toast(`⚠️ ${m.message}`);
        } else if (m.type === 'team_changed' && m.id) {
          const mp = mapPeersById.get(m.id); if (mp) mp.team = m.team;
          const pr = peers.get(m.id); if (pr) pr.data.team = m.team;
        } else if (m.type === 'pvp_fx' && Number.isFinite(m.x) && Number.isFinite(m.y)) {
          spawnFloatText(m.x, m.y, `-${m.dmg || 1}`, '#fb7185');
        } else if (m.type === 'map_peers' && Array.isArray(m.players)) {
          const freshIds = new Set();
          for (const p of m.players) {
            if (!p || !p.id || p.id === myId) continue;
            freshIds.add(p.id);
            mapPeersById.set(p.id, Object.assign(mapPeersById.get(p.id) || {}, p));
          }
          for (const id of [...mapPeersById.keys()]) if (!freshIds.has(id)) mapPeersById.delete(id);
        } else if (m.type === 'peer_join' && m.player && m.player.id !== myId) {
          mapPeersById.set(m.player.id, { ...m.player });
          upsertPeer(m.player);
        } else if (m.type === 'peer_leave' && m.id) {
          mapPeersById.delete(m.id);
          removePeer(m.id);
        } else if (m.type === 'peer_action' && m.id && m.id !== myId) {
          const pr = peers.get(m.id);
          const ax = Number.isFinite(m.x) ? m.x : (pr ? (pr.data.x || 0) : 0);
          const ay = Number.isFinite(m.y) ? m.y : (pr ? (pr.data.y || 0) : 0);
          const ang = Number.isFinite(m.angle) ? m.angle : (pr ? (pr.data.angle || 0) : 0);
          const dPeer = dist(player.x, player.y, ax, ay);
          if (pr) pr.data.angle = ang;
          if (dPeer < gfx.cullDist + 300) {
            if (m.kind === 'slash') {
              if (pr) pr.swingTimer = 0.28;
              spawnFxSlash(ax, ay, ang, 2.8, m.color || '#fde047', 1, 0.22);
              if (dPeer < 750) audio.playSfx('sword1', 0.22, 0.1);
            } else if (m.kind === 'dash') {
              spawnAfterimage(ax, ay, ang, (pr && pr.data.color) || '#38bdf8', 0.3);
              spawnFxBurst(ax, ay, '#e2e8f0', 5);
              if (dPeer < 750) audio.playSfx('dash', 0.22, 0.1);
            } else if (m.kind === 'plunge') {
              const pCol = m.color || '#facc15';
              spawnFxRing(ax, ay, 4.2, pCol, 0.42);
              spawnFxRing(ax, ay, 2.4, '#ffffff', 0.28);
              spawnFxBurst(ax, ay, pCol, 12);
              if (dPeer < 850) audio.playSfx('boom', 0.32, 0.08);
            } else if (m.kind === 'magic') {
              const tx = Number.isFinite(m.tx) ? m.tx : (ax + Math.sin(ang) * 240);
              const ty = Number.isFinite(m.ty) ? m.ty : (ay + Math.cos(ang) * 240);
              const sp = SPELLS[m.spellId] || null;
              const id = sp ? sp.id : (m.spellId || '');
              const col = m.color || (sp && sp.color) || '#a78bfa';
              if (pr) {
                pr.skillAnimTimer = 0.48;
                pr.skillColor = col;
                pr.skillPose = getSkillPose(id);
                if (id === 'holy_shield') pr.shieldTimer = 3.5;
              }
              if (dPeer < 950) {
                const isFireSp = /fire|meteor|magma|flame|solar|dragon|inferno|ember|lava|sun/.test(id);
                const isArcSp = /beam|bolt|lightning|prism|crystal|astral|galaxy|void|chrono|star|thunder/.test(id);
                audio.playSfx(id === 'heal_aura' ? 'heal' : isFireSp ? 'fire' : isArcSp ? 'spell' : 'magic', 0.26, 0.08);
              }
              // Render FULL 3D visual animation matching ALL 54 base & boss skills!
              if (id === 'heal_aura') {
                spawnFxPillar(ax, ay, 2.8, '#4ade80', 0.75); spawnFxRing(ax, ay, 4.2, '#4ade80', 0.6);
              } else if (id === 'holy_shield' || id === 'blade_orbit') {
                spawnFxRing(ax, ay, 3.0, col, 0.55); spawnFxBurst(ax, ay, col, 7);
              } else if (id === 'arcane') {
                [-0.23, 0, 0.23].forEach(off => { const a = ang + off; spawnPlayerProjectile(ax + Math.sin(a) * 20, ay + Math.cos(a) * 20, Math.sin(a) * 520, Math.cos(a) * 520, col, 0, { life: 0.85, visualOnly: true }); });
              } else if (id === 'fireball') {
                spawnPlayerProjectile(ax + Math.sin(ang) * 22, ay + Math.cos(ang) * 22, Math.sin(ang) * 430, Math.cos(ang) * 430, col, 0, { life: 1.05, aoe: (sp && sp.aoeR) || 105, size: 1.45, visualOnly: true });
              } else if (id === 'ice') {
                [-0.42, -0.21, 0, 0.21, 0.42].forEach(off => { const a = ang + off; spawnPlayerProjectile(ax + Math.sin(a) * 18, ay + Math.cos(a) * 18, Math.sin(a) * 520, Math.cos(a) * 520, col, 0, { life: 0.78, size: 0.85, visualOnly: true }); });
              } else if (id === 'beam' || id === 'glacier_spike' || id === 'celestial_ray' || id === 'prism_fracture' || id === 'prism_leviathan') {
                const ex = ax + Math.sin(ang) * ((sp && sp.range) || 440), ey = ay + Math.cos(ang) * ((sp && sp.range) || 440);
                const wPx = (sp && sp.aoeR) || 44;
                spawnFxBeam(ax, ay, ex, ey, wPx, col, 0.45);
                spawnFxBeam(ax, ay, ex, ey, wPx * 0.42, '#ffffff', 0.34);
                if (id === 'celestial_ray') spawnFxPillar(ex, ey, 2.8, '#fde047', 0.5);
                spawnFxBurst(ex, ey, col, 8);
              } else if (id === 'chain_bolt') {
                spawnFxBeam(ax, ay, tx, ty, 16, col, 0.34);
                spawnFxBolt(tx, ty, '#e0f2fe', 0.26);
              } else if (id === 'wind_wave') {
                const r3 = ((sp && sp.range) || 240) * UNIT_SCALE;
                spawnFxCone(ax, ay, ang, r3, col, 0.3);
                spawnFxSlash(ax, ay, ang, r3 * 0.72, col, 1, 0.26);
              } else if (id === 'meteor' || id === 'inferno_crown' || id === 'astral_cataclysm' || id === 'foxfire_mirage' || id === 'coral_quake' || id === 'sakura_thunder' || id === 'diamond_cataclysm') {
                const cnt = id === 'meteor' ? 1 : id === 'inferno_crown' ? 4 : 5;
                for (let i = 0; i < cnt; i++) {
                  const mx = cnt === 1 ? tx : tx + Math.cos(i * 1.15) * (i === 0 ? 0 : 95);
                  const my = cnt === 1 ? ty : ty + Math.sin(i * 1.15) * (i === 0 ? 0 : 85);
                  spawnPlayerMeteor(mx, my, (sp && sp.aoeR) || 115, col, 0, 0.25 + i * 0.12, true);
                  if (id === 'sakura_thunder') spawnFxBolt(mx, my, col, 0.4);
                }
              } else if (id === 'lightning' || id === 'titan_tempest') {
                const cnt = id === 'titan_tempest' ? 5 : 1;
                for (let i = 0; i < cnt; i++) {
                  const bx = cnt === 1 ? tx : tx + Math.cos(i * 1.25) * (i === 0 ? 0 : 78);
                  const by = cnt === 1 ? ty : ty + Math.sin(i * 1.25) * (i === 0 ? 0 : 65);
                  spawnFxBolt(bx, by, col, 0.36);
                }
              } else if (id === 'vortex' || id === 'sand_vortex' || id === 'abyss_maw' || id === 'void_singularity' || id === 'rangda_curse' || id === 'galaxy_collapse' || id === 'singularity_lord') {
                spawnPlayerZone('vortex', tx, ty, (sp && sp.aoeR) || 145, col, 0, 3.0, 0.4, true);
                spawnFxRing(tx, ty, ((sp && sp.aoeR) || 145) * UNIT_SCALE, col, 0.45);
                if (id === 'void_singularity' || id === 'rangda_curse' || id === 'galaxy_collapse' || id === 'singularity_lord') {
                  for (let i = 0; i < 14; i++) { const a = (Math.PI * 2 * i) / 14; spawnPlayerProjectile(tx, ty, Math.sin(a) * 360, Math.cos(a) * 360, col, 0, { life: 0.72, visualOnly: true }); }
                }
              } else if (id === 'poison_pool' || id === 'emerald_roots' || id === 'hydra_acid') {
                const cnt = id === 'hydra_acid' ? 3 : 1;
                for (let i = 0; i < cnt; i++) {
                  spawnPlayerZone('poison', tx + (cnt === 1 ? 0 : (i - 1) * 70), ty + (cnt === 1 ? 0 : (i === 1 ? -25 : 22)), (sp && sp.aoeR) || 120, col, 0, 3.2, 0.5, true);
                }
              } else if (id === 'shadow_step' || id === 'flame_stampede' || id === 'star_valkyrie') {
                for (let s = 0; s < 4; s++) spawnAfterimage(ax + Math.sin(ang) * s * 55, ay + Math.cos(ang) * s * 55, ang, col, 0.32);
                spawnFxRing(tx, ty, 3.6, col, 0.38);
                spawnFxSlash(tx, ty, ang, 3.2, col, 1, 0.28);
                if (id === 'star_valkyrie') spawnFxPillar(tx, ty, 2.8, '#fde047', 0.55);
              } else if (id === 'crystal_barrage' || id === 'crescent_moon') {
                if (id === 'crescent_moon') {
                  [-0.36, 0, 0.36].forEach(off => {
                    const a = ang + off;
                    spawnFxBeam(ax, ay, ax + Math.sin(a) * 360, ay + Math.cos(a) * 360, 24, '#bae6fd', 0.34);
                    spawnPlayerProjectile(ax + Math.sin(a) * 20, ay + Math.cos(a) * 20, Math.sin(a) * 520, Math.cos(a) * 520, '#e0f2fe', 0, { life: 0.8, size: 1.2, visualOnly: true });
                  });
                } else {
                  spawnFxCone(ax, ay, ang, 5.5, '#7dd3fc', 0.28);
                  for (let k = -3; k <= 3; k++) { const a = ang + k * 0.16; spawnPlayerProjectile(ax + Math.sin(a) * 18, ay + Math.cos(a) * 18, Math.sin(a) * 490, Math.cos(a) * 490, '#38bdf8', 0, { life: 0.85, visualOnly: true }); }
                }
              } else if (id === 'rune_pillar' || id === 'chrono_freeze' || id === 'seraph_judgment') {
                if (id === 'seraph_judgment') {
                  for (let i = 0; i < 6; i++) { const a = (Math.PI * 2 * i) / 6; spawnFxPillar(ax + Math.sin(a) * 145, ay + Math.cos(a) * 145, 2.2, '#fde047', 0.55); }
                } else if (id === 'chrono_freeze') {
                  spawnFxRing(ax, ay, 8.5, '#38bdf8', 0.55); spawnFxRing(ax, ay, 5.5, '#fde047', 0.48);
                } else {
                  spawnFxPillar(tx, ty, 3.0, '#ef4444', 0.6); spawnFxRing(tx, ty, 5.0, '#fde047', 0.45);
                }
              } else {
                // 360° Nova / Supernova / Boss Ultimate Skills cast by other players!
                const novaCnt = id === 'nova' ? 10 : id === 'multiverse_end' ? 20 : 14;
                const rainbow = id === 'omega_finale' || id === 'eternal_nova' || id === 'multiverse_end';
                const pal = ['#fde047', '#e879f9', '#38bdf8', '#f43f5e'];
                for (let i = 0; i < novaCnt; i++) {
                  const a = (Math.PI * 2 * i) / novaCnt;
                  spawnPlayerProjectile(ax + Math.sin(a) * 18, ay + Math.cos(a) * 18, Math.sin(a) * 420, Math.cos(a) * 420, rainbow ? pal[i % 4] : col, 0, { life: 0.8, size: 1.1, visualOnly: true });
                }
                spawnFxRing(ax, ay, Math.max(4.0, ((sp && sp.aoeR) || 190) * UNIT_SCALE), col, 0.55);
                spawnFxPillar(ax, ay, 2.4, col, 0.55);
                if (id === 'barong_roar' || id === 'pura_judgment' || id === 'petal_eternity' || id === 'omega_finale' || id === 'void_deity') {
                  for (let i = 0; i < 6; i++) { const a = (Math.PI * 2 * i) / 6; spawnFxPillar(ax + Math.sin(a) * 155, ay + Math.cos(a) * 155, 2.2, col, 0.56); }
                }
              }
            }
          }
        } else if (m.type === 'build_place' && m.struct) {
          addStructureLocal(m.struct);
        } else if (m.type === 'structure_placed' && m.structure) {
          addStructureLocal(m.structure);
        } else if (m.type === 'build_remove' && m.id) {
          removeStructureLocal(m.id);
        } else if (m.type === 'structure_removed' && m.id) {
          removeStructureLocal(m.id);
        } else if (m.type === 'structures_bulk' && Array.isArray(m.structures)) {
          m.structures.forEach(addStructureLocal);
        }
      };
    } catch (_) {}
  }

  function removePeer(id) {
    const pr = peers.get(id);
    if (pr) {
      peerGroup.remove(pr.model.root);
      if (pr.petVisual) peerGroup.remove(pr.petVisual.root);
      disposeHeroModel(pr.model);
      peers.delete(id);
    }
  }

  function syncNearbyPeers(list) {
    // Only render closest peers within gfx.cullDist (per-client bounded RAM/GPU!)
    const activeIds = new Set();
    let rendered = 0;
    for (const p of list) {
      if (!p || !p.id || p.id === myId) continue;
      if (dist(player.x, player.y, p.x || 0, p.y || 0) > gfx.cullDist) continue;
      if (rendered >= gfx.maxPeers) break;
      activeIds.add(p.id);
      upsertPeer(p);
      rendered++;
    }
    for (const id of [...peers.keys()]) if (!activeIds.has(id)) removePeer(id);
  }

  function resolvePeerWeaponSpec(p) {
    return getItem(p.weaponId) || (p.weaponVisual ? { ...p.weaponVisual, color: p.weaponVisual.bladeColor } : null) || ITEMS.wood_sword;
  }
  function peerWeaponSig(p) {
    const v = p.weaponVisual;
    return `${p.weaponId || 'wood_sword'}|${v ? `${v.shape}|${v.bladeColor}|${v.hiltColor}|${v.gemColor || ''}` : ''}`;
  }

  function upsertPeer(p) {
    let entry = peers.get(p.id);
    const pOutfitSig = outfitKey(p.outfit);
    const pWeapSig = peerWeaponSig(p);
    if (!entry) {
      const m = createHeroModel(p.color || '#2563eb', resolvePeerWeaponSpec(p), p.shieldId ? getItem(p.shieldId) : null, { outfit: resolveOutfitObjects(p.outfit) });
      const px = p.x || 0, py = p.y || 0;
      const pBaseH = getSurfaceY(px, py, !!p.mountId);
      m.root.position.set(toX3(px), pBaseH + (p.mountId ? 0.42 : 0), toZ3(py));
      if (Number.isFinite(p.angle)) m.root.rotation.y = p.angle;
      peerGroup.add(m.root);
      entry = {
        data: { ...p }, model: m, mountId: null, mountVisual: null,
        petId: null, petVisual: null, petX: px - 36, petY: py + 24, petYaw: 0,
        weaponId: p.weaponId || 'wood_sword', weaponSig: pWeapSig, shieldId: p.shieldId || null,
        outfitSig: pOutfitSig,
        curX: px, curY: py, curYaw: Number.isFinite(p.angle) ? p.angle : 0,
        walkPhase: Math.random() * Math.PI * 2, swingTimer: 0, skillAnimTimer: 0, skillColor: null, shieldTimer: 0,
      };
      peers.set(p.id, entry);
    }
    const prevX = entry.data.x ?? p.x ?? 0, prevY = entry.data.y ?? p.y ?? 0;
    Object.assign(entry.data, p);
    // If peer teleported far away (> 320px), snap cleanly instead of sliding across the world
    if (dist(prevX, prevY, entry.data.x || 0, entry.data.y || 0) > 320) {
      entry.curX = entry.data.x || 0;
      entry.curY = entry.data.y || 0;
    }
    // Live-sync peer modular outfit (hat / top / pants / shoes / cape)
    if (entry.outfitSig !== pOutfitSig) {
      entry.outfitSig = pOutfitSig;
      const oldPos = entry.model.root.position.clone();
      const oldRotY = entry.model.root.rotation.y;
      peerGroup.remove(entry.model.root);
      disposeHeroModel(entry.model);
      entry.model = createHeroModel(entry.data.color || '#2563eb', resolvePeerWeaponSpec(entry.data), entry.data.shieldId ? getItem(entry.data.shieldId) : null, { outfit: resolveOutfitObjects(p.outfit) });
      entry.model.root.position.copy(oldPos);
      entry.model.root.rotation.y = oldRotY;
      peerGroup.add(entry.model.root);
      entry.weaponId = entry.data.weaponId || 'wood_sword';
      entry.weaponSig = pWeapSig;
      entry.shieldId = entry.data.shieldId || null;
      entry.mountId = null;
      entry.mountVisual = null;
    }
    // Live-sync peer mount visual (with animated wings/tail/ring!)
    if (entry.mountId !== (p.mountId || null)) {
      entry.mountId = p.mountId || null;
      while (entry.model.mountSlot.children.length) entry.model.mountSlot.remove(entry.model.mountSlot.children[0]);
      entry.mountVisual = null;
      if (entry.mountId && MOUNTS[entry.mountId]) {
        entry.mountVisual = createMountModel(entry.mountId);
        entry.model.mountSlot.add(entry.mountVisual.group);
      }
    }
    // Live-sync peer weapon (including custom forged weapons!) & shield visuals
    if (entry.weaponSig !== pWeapSig) {
      entry.weaponId = p.weaponId || 'wood_sword';
      entry.weaponSig = pWeapSig;
      while (entry.model.weaponSlot.children.length) entry.model.weaponSlot.remove(entry.model.weaponSlot.children[0]);
      const wSpec = resolvePeerWeaponSpec(p);
      if (wSpec) entry.model.weaponSlot.add(createWeaponMesh(wSpec));
    }
    const newS = p.shieldId || null;
    if (entry.shieldId !== newS) {
      entry.shieldId = newS;
      while (entry.model.shieldSlot.children.length) entry.model.shieldSlot.remove(entry.model.shieldSlot.children[0]);
      const sSpec = newS ? getItem(newS) : null;
      if (sSpec) entry.model.shieldSlot.add(createShieldMesh(sSpec.color || sSpec, sSpec.id || ''));
    }
    // Live-sync peer permanent companion pet!
    const newPet = (p.petId && PETS[p.petId]) ? p.petId : null;
    if (entry.petId !== newPet) {
      if (entry.petVisual) { peerGroup.remove(entry.petVisual.root); entry.petVisual = null; }
      entry.petId = newPet;
      if (newPet) {
        entry.petVisual = createPetModel(newPet, PETS[newPet]);
        entry.petX = (entry.curX || 0) - 36;
        entry.petY = (entry.curY || 0) + 24;
        entry.petVisual.root.position.set(toX3(entry.petX), getSurfaceY(entry.petX, entry.petY, true), toZ3(entry.petY));
        peerGroup.add(entry.petVisual.root);
      }
    }
  }

  let saveTimer = 0;
  function saveProgress(cloud = false) {
    gs.x = player.x; gs.y = player.y; gs.hp = Math.round(player.hp);
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(gs)); } catch (_) {}
    if (cloud && authToken) {
      let layout = null;
      try { layout = JSON.parse(localStorage.getItem(LAYOUT_KEY) || 'null'); } catch (_) {}
      fetch(`${apiBase()}/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ displayName: gs.name, cloak: gs.cloak, save: gs, layout, bgm: bgmMode, defaultBgm, zoom: viewZoom }),
      }).catch(() => {});
    }
  }

  function applyCloudUserData(u, fallbackName = null, fallbackCloak = null) {
    if (u.save) {
      gs = normalizeSave(u.save);
      player.x = gs.x || (VILLAGE_CX + 0.5) * TILE;
      player.y = gs.y || (VILLAGE_CY + 2.8) * TILE;
      player.hp = gs.hp || calcStats().maxHp;
      resolveCollisions(player, PLAYER_R, false);
    } else {
      if (u.displayName || fallbackName) gs.name = u.displayName || fallbackName;
      if (u.cloak || fallbackCloak) gs.cloak = u.cloak || fallbackCloak;
    }
    if (u.layout) { try { localStorage.setItem(LAYOUT_KEY, JSON.stringify(u.layout)); } catch (_) {} }
    if (u.bgm) { bgmMode = u.bgm; localStorage.setItem(BGM_KEY, bgmMode); }
    if (u.defaultBgm && BGM_FILE_MAP[u.defaultBgm]) { defaultBgm = u.defaultBgm; localStorage.setItem(DEFAULT_BGM_KEY, defaultBgm); }
    if (Number.isFinite(u.zoom)) { viewZoom = clamp(u.zoom, 0.65, 1.55); localStorage.setItem(ZOOM_KEY, String(viewZoom)); }
    // Sync chest lids & saved castle structures with the restored save!
    const openedSet = new Set(gs.openedChests || []);
    for (const cv of chestVisuals) {
      cv.data.opened = openedSet.has(cv.data.id);
      cv.visual.lid.rotation.x = cv.data.opened ? -1.2 : 0;
    }
    if (Array.isArray(gs.structures)) gs.structures.forEach(addStructureLocal);
    rebuildHeroVisual();
  }

  async function tryRestoreAuth() {
    if (!authToken) return null;
    try {
      const r = await fetch(`${apiBase()}/me`, { headers: { Authorization: `Bearer ${authToken}` } });
      if (!r.ok) { authToken = ''; localStorage.removeItem(TOKEN_KEY); return null; }
      const d = await r.json();
      if (d.ok && d.user) {
        authUser = d.user;
        applyCloudUserData(d.user);
        return authUser;
      }
    } catch (_) {}
    return null;
  }

  async function loginOrRegister(mode, username, password, displayName, cloak) {
    const r = await fetch(`${apiBase()}/auth/${mode}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, displayName, cloak }),
    });
    const d = await r.json();
    if (!r.ok || !d.ok) throw new Error(d.error || 'Gagal autentikasi');
    authToken = d.token; authUser = d.user;
    localStorage.setItem(TOKEN_KEY, authToken);
    applyCloudUserData(d.user, username, cloak);
    return d.user;
  }

  /* =========================================================
     BAKED MAP, LIVE MINIMAP & FULL WORLD MAP
     ========================================================= */
  const worldMapCanvas = document.createElement('canvas');
  worldMapCanvas.width = MAP_W; worldMapCanvas.height = MAP_H;
  {
    const ctx = worldMapCanvas.getContext('2d');
    const img = ctx.createImageData(MAP_W, MAP_H);
    for (let i = 0; i < MAP_W * MAP_H; i++) {
      const p = world.TILE_PALETTE[world.tiles[i]] || [0, 0, 0];
      img.data[i * 4] = p[0]; img.data[i * 4 + 1] = p[1]; img.data[i * 4 + 2] = p[2]; img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function renderMinimap() {
    if (!mmCtx || !started) return;
    const w = minimapCanvas.width, h = minimapCanvas.height;
    const cropTiles = 46; // 46x46 tiles visible across minimap
    const pxPerTile = w / cropTiles;
    const ptx = player.x / TILE, pty = player.y / TILE;
    const cx = w / 2, cy = h / 2;

    mmCtx.clearRect(0, 0, w, h);
    mmCtx.fillStyle = '#0e4f7a';
    mmCtx.fillRect(0, 0, w, h);

    // Rotate minimap smoothly with camera yaw so TOP of minimap = camera forward!
    mmCtx.save();
    mmCtx.translate(cx, cy);
    mmCtx.rotate(camYaw);
    mmCtx.imageSmoothingEnabled = false;
    mmCtx.drawImage(worldMapCanvas, -ptx * pxPerTile, -pty * pxPerTile, MAP_W * pxPerTile, MAP_H * pxPerTile);

    const toRel = (wx, wy) => [(wx / TILE - ptx) * pxPerTile, (wy / TILE - pty) * pxPerTile];
    const maxR = w * 0.78;

    // Random & Village Houses (warm amber shelter icons)
    for (const hs of world.houses) {
      const [rx, ry] = toRel(hs.cx ?? (hs.x + hs.w / 2), hs.cy ?? (hs.y + hs.h / 2));
      if (Math.abs(rx) < maxR && Math.abs(ry) < maxR) {
        mmCtx.fillStyle = '#0f172a'; mmCtx.fillRect(rx - 3, ry - 3, 6, 6);
        mmCtx.fillStyle = hs.accent || '#fbbf24'; mmCtx.fillRect(rx - 2, ry - 2, 4, 4);
      }
    }
    // Shrines
    for (const s of world.shrines) {
      const [rx, ry] = toRel(s.x, s.y);
      if (Math.abs(rx) < maxR && Math.abs(ry) < maxR) { mmCtx.fillStyle = s.color; mmCtx.fillRect(rx - 2.5, ry - 2.5, 5, 5); }
    }
    // Altars
    for (const a of world.bossAltars) {
      const [rx, ry] = toRel(a.x, a.y);
      if (Math.abs(rx) < maxR && Math.abs(ry) < maxR) { mmCtx.fillStyle = a.color; mmCtx.beginPath(); mmCtx.arc(rx, ry, 3, 0, Math.PI * 2); mmCtx.fill(); }
    }
    // Enemies
    mmCtx.fillStyle = '#f87171';
    for (const e of enemies) {
      const [rx, ry] = toRel(e.x, e.y);
      if (Math.abs(rx) < maxR && Math.abs(ry) < maxR) {
        const sz = e.spec.isBoss ? 5 : 3;
        mmCtx.fillRect(rx - sz / 2, ry - sz / 2, sz, sz);
      }
    }
    // Compass line
    if (compassTarget) {
      const [tx, ty] = toRel(compassTarget.x, compassTarget.y);
      mmCtx.strokeStyle = compassTarget.color || '#fde047'; mmCtx.lineWidth = 1.6;
      mmCtx.beginPath(); mmCtx.moveTo(0, 0); mmCtx.lineTo(tx, ty); mmCtx.stroke();
    }
    mmCtx.restore();

    // All online players in screen-aligned rotated space (in-view dot + accurate edge beacon!)
    const cosY = Math.cos(camYaw), sinY = Math.sin(camYaw);
    const allPeers = getAllPeersList();
    for (const p of allPeers) {
      const dx = (p.x / TILE - ptx) * pxPerTile;
      const dy = (p.y / TILE - pty) * pxPerTile;
      const mx = cx + dx * cosY - dy * sinY;
      const my = cy + dx * sinY + dy * cosY;
      if (mx >= 4 && mx <= w - 4 && my >= 4 && my <= h - 4) {
        mmCtx.fillStyle = '#38bdf8'; mmCtx.strokeStyle = '#ffffff'; mmCtx.lineWidth = 1.4;
        mmCtx.beginPath(); mmCtx.arc(mx, my, 3.8, 0, Math.PI * 2); mmCtx.fill(); mmCtx.stroke();
      } else {
        const bx = clamp(mx, 4, w - 4), by = clamp(my, 4, h - 4);
        mmCtx.fillStyle = 'rgba(56,189,248,0.95)';
        mmCtx.beginPath(); mmCtx.arc(bx, by, 2.8, 0, Math.PI * 2); mmCtx.fill();
      }
    }

    // Subtle camera forward view cone (always points UP)
    mmCtx.save();
    mmCtx.translate(cx, cy);
    mmCtx.fillStyle = 'rgba(254,240,138,0.16)';
    mmCtx.beginPath(); mmCtx.moveTo(0, 0); mmCtx.arc(0, 0, 22, -Math.PI * 0.72, -Math.PI * 0.28); mmCtx.closePath(); mmCtx.fill();
    // Player arrow (rotated relative to camera forward!)
    mmCtx.rotate(camYaw + Math.PI - player.yaw);
    mmCtx.fillStyle = '#fde047'; mmCtx.strokeStyle = '#0f172a'; mmCtx.lineWidth = 1.5;
    mmCtx.beginPath(); mmCtx.moveTo(0, -6); mmCtx.lineTo(4.5, 4.5); mmCtx.lineTo(0, 2); mmCtx.lineTo(-4.5, 4.5); mmCtx.closePath();
    mmCtx.fill(); mmCtx.stroke();
    mmCtx.restore();

    // Rotating North ("N") indicator on minimap perimeter
    const nx = cx + Math.sin(camYaw) * (w / 2 - 9);
    const ny = cy - Math.cos(camYaw) * (h / 2 - 9);
    mmCtx.fillStyle = 'rgba(15,23,42,0.8)';
    mmCtx.beginPath(); mmCtx.arc(nx, ny, 7, 0, Math.PI * 2); mmCtx.fill();
    mmCtx.fillStyle = '#f87171';
    mmCtx.font = 'bold 9px system-ui'; mmCtx.textAlign = 'center'; mmCtx.textBaseline = 'middle';
    mmCtx.fillText('N', nx, ny + 0.5);
  }

  function renderFullMap(canvasEl) {
    const ctx = canvasEl.getContext('2d');
    const w = canvasEl.width, h = canvasEl.height;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(worldMapCanvas, 0, 0, w, h);
    const sx = w / MAP_W, sy = h / MAP_H;

    // Biome & realm labels
    ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center';
    for (const [lbl, tx, ty, col] of MAP_BIOME_LABELS) {
      ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillText(lbl, tx * sx + 1, ty * sy + 1);
      ctx.fillStyle = col; ctx.fillText(lbl, tx * sx, ty * sy);
    }
    // Random & Village Houses across all biomes
    for (const hs of world.houses) {
      const hx = ((hs.cx ?? (hs.x + hs.w / 2)) / TILE) * sx;
      const hy = ((hs.cy ?? (hs.y + hs.h / 2)) / TILE) * sy;
      ctx.fillStyle = 'rgba(15,23,42,0.85)'; ctx.fillRect(hx - 2.5, hy - 2.5, 5, 5);
      ctx.fillStyle = '#fde68a'; ctx.fillRect(hx - 1.5, hy - 1.5, 3, 3);
    }
    // Boss altars
    for (const a of BOSS_ALTAR_SPECS) {
      ctx.fillStyle = a.color; ctx.beginPath(); ctx.arc(a.tx * sx, a.ty * sy, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    // Castle structures
    ctx.fillStyle = '#5eead4';
    for (const s of structMeshes.values()) ctx.fillRect((s.data.x / TILE) * sx - 1.5, (s.data.y / TILE) * sy - 1.5, 3, 3);
    // Online players (all players in room with glowing marker, name, level & live HP bar!)
    const shownPeers = getAllPeersList();
    for (const p of shownPeers) {
      const mx = (p.x / TILE) * sx, my = (p.y / TILE) * sy;
      // Glowing halo + bright cyan dot with white border
      ctx.fillStyle = 'rgba(56,189,248,0.32)';
      ctx.beginPath(); ctx.arc(mx, my, 7.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(mx, my, 4.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Name + Level tag
      const tag = `${p.name || 'Pemain'} Lv.${p.lvl || 1}`;
      ctx.font = 'bold 9.5px system-ui'; ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(7,16,24,0.82)';
      const tw = ctx.measureText(tag).width + 6;
      ctx.fillRect(mx - tw / 2, my - 17, tw, 11);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillText(tag, mx, my - 8.5);
      // Mini live HP bar below marker
      const pct = clamp((p.hp ?? 100) / Math.max(1, p.maxHp ?? 100), 0, 1);
      const bw = 24, bh = 3;
      ctx.fillStyle = 'rgba(0,0,0,0.82)';
      ctx.fillRect(mx - bw / 2 - 1, my + 6, bw + 2, bh + 2);
      ctx.fillStyle = pct > 0.5 ? '#22c55e' : pct > 0.25 ? '#facc15' : '#ef4444';
      ctx.fillRect(mx - bw / 2, my + 7, bw * pct, bh);
    }
    // Compass target ring
    if (compassTarget) {
      const mx = (compassTarget.x / TILE) * sx, my = (compassTarget.y / TILE) * sy;
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(mx, my, 7, 0, Math.PI * 2); ctx.stroke();
    }
    // Local player directional arrow + camera view cone
    const pmx = (player.x / TILE) * sx, pmy = (player.y / TILE) * sy;
    ctx.save();
    ctx.translate(pmx, pmy);
    ctx.rotate(-camYaw);
    ctx.fillStyle = 'rgba(254,240,138,0.24)';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 20, -Math.PI * 0.72, -Math.PI * 0.28); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(pmx, pmy);
    ctx.rotate(Math.PI - player.yaw);
    ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(5, 5); ctx.lineTo(0, 2.5); ctx.lineTo(-5, 5); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  /* =========================================================
     INPUT (Desktop + Mobile Floating Joystick + Smooth Camera Drag)
     ========================================================= */
  const keys = new Set();
  const joy = { active: false, dx: 0, dy: 0 };
  let camDragPid = null, lastDragX = 0, lastDragY = 0;
  let showcaseMode = false, showcaseYaw = 0;
  let keyAimSlot = -1, keyAimStartT = 0, lastMouseX = window.innerWidth / 2, lastMouseY = window.innerHeight / 2;

  function updateDesktopKeyAim() {
    if (keyAimSlot < 0) return;
    const sp = SPELLS[gs.spellSlots[keyAimSlot] || 'arcane'] || SPELLS.arcane;
    _gPlane.constant = -getTerrainHeight(player.x, player.y);
    _ndc.set((lastMouseX / window.innerWidth) * 2 - 1, -(lastMouseY / window.innerHeight) * 2 + 1);
    _ray.setFromCamera(_ndc, camera);
    if (_ray.ray.intersectPlane(_gPlane, _hit3)) {
      const mx = fromX3(_hit3.x), my = fromZ3(_hit3.z);
      const ang = Math.atan2(mx - player.x, my - player.y);
      const range = sp.range || 260;
      const d = Math.min(range, dist(player.x, player.y, mx, my));
      skillAimState.active = true;
      skillAimState.slot = keyAimSlot;
      skillAimState.sp = sp;
      skillAimState.angle = ang;
      skillAimState.tx = player.x + Math.sin(ang) * d;
      skillAimState.ty = player.y + Math.cos(ang) * d;
      skillAimState.hasDir = true;
      skillAimState.cancelled = false;
      player.yaw = ang;
      updateAimIndicatorMesh();
    }
  }

  window.addEventListener('keydown', (e) => {
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    const isRepeat = keys.has(k);
    keys.add(k);
    if (!started || paused) return;
    if (k === ' ') { e.preventDefault(); if (!isRepeat) jumpPress(); }
    else if (k === 'j' || k === 'enter') doAttack();
    else if (k === 'shift') doDash();
    else if (!isRepeat && (k === '1' || k === '2' || k === 'z' || k === '3' || k === 'x')) {
      keyAimSlot = k === '1' ? 0 : (k === '2' || k === 'z') ? 1 : 2;
      keyAimStartT = performance.now();
      updateDesktopKeyAim();
    }
    else if (k === 'r') doPotion();
    else if (k === 'f') doInteract();
    else if (k === 'u') ui.openModal('mount');
    else if (k === 'm') ui.openModal('map');
    else if (k === 'b' || k === 'i') ui.openModal('bag');
    else if (k === 't') ui.openModal('shop');
    else if (k === 'v') ui.openModal('summon');
    else if (k === 'g') ui.openModal('guide');
    else if (k === 'c') toggleBuildMode();
    else if (k === 'escape') {
      if (keyAimSlot >= 0) { keyAimSlot = -1; clearSkillAim(); }
      else if (buildMode) toggleBuildMode(false);
      else ui.closeAllModals();
    }
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    keys.delete(k);
    if (k === ' ') jumpRelease();
    if (keyAimSlot >= 0 && ((k === '1' && keyAimSlot === 0) || ((k === '2' || k === 'z') && keyAimSlot === 1) || ((k === '3' || k === 'x') && keyAimSlot === 2))) {
      const slot = keyAimSlot;
      const heldMs = performance.now() - keyAimStartT;
      const manual = heldMs > 150 && skillAimState.active ? { angle: skillAimState.angle, tx: skillAimState.tx, ty: skillAimState.ty } : null;
      keyAimSlot = -1;
      clearSkillAim();
      castSkillSlot(slot, manual);
    }
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (!started || paused) return;
    audio.unlock();
    if (buildMode && e.button === 0) {
      _gPlane.constant = -getTerrainHeight(player.x, player.y);
      _ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      _ray.setFromCamera(_ndc, camera);
      if (_ray.ray.intersectPlane(_gPlane, _hit3)) placeStructureAt(fromX3(_hit3.x), fromZ3(_hit3.z));
      return;
    }
    camDragPid = e.pointerId; lastDragX = e.clientX; lastDragY = e.clientY;
  });
  window.addEventListener('pointermove', (e) => {
    lastMouseX = e.clientX; lastMouseY = e.clientY;
    if (keyAimSlot >= 0) updateDesktopKeyAim();
    if (buildMode) {
      _gPlane.constant = -getTerrainHeight(player.x, player.y);
      _ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      _ray.setFromCamera(_ndc, camera);
      if (_ray.ray.intersectPlane(_gPlane, _hit3)) {
        const gx = Math.round(fromX3(_hit3.x) / BUILD_GRID) * BUILD_GRID;
        const gy = Math.round(fromZ3(_hit3.z) / BUILD_GRID) * BUILD_GRID;
        buildGhost.position.set(toX3(gx), getTerrainHeight(gx, gy) + 0.75, toZ3(gy));
      }
    }
    if (camDragPid !== e.pointerId) return;
    if (showcaseMode) {
      showcaseYaw -= (e.clientX - lastDragX) * 0.009;
    } else {
      camYaw -= (e.clientX - lastDragX) * 0.0062;
      camPitch = clamp(camPitch + (e.clientY - lastDragY) * 0.0042, 0.3, 1.2);
      camManualHold = 1.2;
    }
    lastDragX = e.clientX; lastDragY = e.clientY;
  });
  const endCamDrag = (e) => { if (camDragPid === e.pointerId) camDragPid = null; };
  window.addEventListener('pointerup', endCamDrag);
  window.addEventListener('pointercancel', endCamDrag);
  canvas.addEventListener('wheel', (e) => {
    viewZoom = clamp(viewZoom + (e.deltaY > 0 ? -0.08 : 0.08), 0.65, 1.55);
    localStorage.setItem(ZOOM_KEY, String(viewZoom));
  }, { passive: true });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  function toggleBuildMode(force) {
    buildMode = typeof force === 'boolean' ? force : !buildMode;
    buildGhost.visible = buildMode;
    ui.onBuildToggle(buildMode);
  }

  /* =========================================================
     MAIN LOOP (Zero-GC, Budgeted Streaming, Smooth 60 FPS)
     ========================================================= */
  let lastT = performance.now(), globalTime = 0, syncNetTimer = 0, spawnTimer = 0, minimapTimer = 0, hudTimer = 0, autoFpsTimer = 0, overlayTimer = 0, hitStopTimer = 0, stepDustTimer = 0, dynCamMult = 1.0;
  let fpsFrames = 0, fpsAccum = 0, fpsVal = 60;

  function frame(now) {
    requestAnimationFrame(frame);
    const rawDt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    // Crisp micro Hit-Stop freeze on heavy/crit impacts for AAA combat feel!
    if (hitStopTimer > 0) {
      hitStopTimer = Math.max(0, hitStopTimer - rawDt);
      renderer.render(scene, camera);
      return;
    }
    const dt = rawDt;
    globalTime += dt;
    fpsFrames++; fpsAccum += dt;
    if (fpsAccum >= 0.5) {
      fpsVal = Math.round(fpsFrames / fpsAccum);
      fpsFrames = 0; fpsAccum = 0;
      // Responsive Adaptive Auto-FPS Resolution Scaler (keeps WebGL near 55-60 FPS while HUD stays razor sharp!)
      if (started && gfx.autoScale) {
        autoFpsTimer += 0.5;
        if (autoFpsTimer >= 0.75) {
          autoFpsTimer = 0;
          if (fpsVal < 46 && dynDprScale > 0.55) {
            dynDprScale = Math.max(0.55, dynDprScale - 0.14);
            applyRendererDpr();
          } else if (fpsVal >= 56 && dynDprScale < 1.0) {
            dynDprScale = Math.min(1.0, dynDprScale + 0.05);
            applyRendererDpr();
          }
        }
      }
    }

    _frameCounter++;
    if (startingUp) return;
    if (started && !paused) updateSimulation(dt);
    else if (!started) { camYaw += dt * 0.12; scheduleChunks(true); }

    // Turn-Time Deferral: pause heavy background work (chunk builds, shadow re-render, minimap redraw) while camera is turning!
    const camTurnSpeed = (Math.abs(wrapAngle(camYaw - prevFrameCamYaw)) + Math.abs(camPitch - prevFrameCamPitch)) / Math.max(0.008, dt);
    prevFrameCamYaw = camYaw;
    prevFrameCamPitch = camPitch;
    if (started && camTurnSpeed > 0.16) camTurningTimer = 0.14;
    else if (camTurningTimer > 0) camTurningTimer = Math.max(0, camTurningTimer - dt);
    if (started && camTurningTimer > 0) {
      camDeferAccum += dt;
      if (camDeferAccum >= 0.38) { camDeferAccum = 0; deferHeavyWork = false; }
      else deferHeavyWork = true;
    } else {
      camDeferAccum = 0;
      deferHeavyWork = false;
    }

    // Motion DRS: lower WebGL resolution slightly (~78%) while actively turning camera (39% fewer GPU pixels!),
    // with 0.45s hysteresis hold so backbuffer never thrashes or flickers!
    if (started && motionDrsEnabled && gfxKey !== 'ultra') {
      const targetMult = (camTurnSpeed > 0.22) ? (gfxKey === 'low' ? 0.85 : 0.78) : 1.0;
      if (targetMult < 1.0) {
        motionDrsHold = 0.45;
        if (motionDprMult !== targetMult) {
          motionDprMult = targetMult;
          applyRendererDpr();
        }
      } else if (motionDrsHold > 0) {
        motionDrsHold = Math.max(0, motionDrsHold - dt);
      } else if (motionDprMult !== 1.0) {
        motionDprMult = 1.0;
        applyRendererDpr();
      }
    } else if (motionDprMult !== 1.0) {
      motionDprMult = 1.0;
      applyRendererDpr();
    }

    if (!deferHeavyWork) processChunkBudget();
    updateVisuals(dt);
    // Half-rate 30 Hz shadow updates on Seimbang, and hold previous shadow map while actively turning camera!
    if (gfx.shadows && !deferHeavyWork && (gfxKey === 'high' || (_frameCounter & 1) === 0)) {
      renderer.shadowMap.needsUpdate = true;
    }
    renderer.render(scene, camera);

    overlayTimer += dt;
    if (overlayTimer >= 0.040) { renderOverlay2D(overlayTimer); overlayTimer = 0; }
    minimapTimer += dt;
    if (!deferHeavyWork && minimapTimer >= 0.085) { minimapTimer = 0; renderMinimap(); }
    hudTimer += dt;
    if (started && hudTimer >= 0.1) { hudTimer = 0; ui.updateHud(getHudSnapshot()); }
  }

  function updateSimulation(dt) {
    const st = calcStats();
    player.atkCd = Math.max(0, player.atkCd - dt);
    player.dashCd = Math.max(0, player.dashCd - dt);
    player.dashTimer = Math.max(0, player.dashTimer - dt);
    player.healCd = Math.max(0, player.healCd - dt);
    player.swingTimer = Math.max(0, player.swingTimer - dt);
    player.skillAnimTimer = Math.max(0, player.skillAnimTimer - dt);
    player.comboReset = Math.max(0, player.comboReset - dt);
    player.hurtTimer = Math.max(0, player.hurtTimer - dt);
    player.slowTimer = Math.max(0, player.slowTimer - dt);
    if (player.poisonTimer > 0) {
      player.poisonTimer = Math.max(0, player.poisonTimer - dt);
      player.poisonTick = (player.poisonTick || 0.65) - dt;
      if (player.poisonTick <= 0) {
        player.poisonTick = 0.65;
        if (!(isDevAccount() && dev.god)) {
          const pd = Math.max(2, Math.round(st.maxHp * 0.035));
          player.hp -= pd;
          spawnFloatText(player.x, player.y, `☠️ -${pd}`, '#a3e635');
        }
      }
    }
    for (let i = 0; i < 3; i++) player.skillCds[i] = Math.max(0, player.skillCds[i] - dt);
    player.stamina = Math.min(player.maxStamina, player.stamina + 20 * dt);
    if (st.regen > 0) player.hp = Math.min(st.maxHp, player.hp + st.regen * dt);
    if (player.shieldTimer > 0) { player.shieldTimer -= dt; if (player.shieldTimer <= 0) { player.shieldHp = 0; if (heroModel) heroModel.shieldDome.visible = false; } }
    if (player.orbitTimer > 0) {
      player.orbitTimer -= dt; player.orbitTick -= dt;
      if (player.orbitTick <= 0) { player.orbitTick = 0.45; for (const e of [...enemies]) if (dist(player.x, player.y, e.x, e.y) < 115) damageEnemy(e, st.atk * 0.55, false, 'player'); }
      if (player.orbitTimer <= 0 && orbitBladesMesh) orbitBladesMesh.visible = false;
    }

    if (keys.has('e')) { camYaw -= 2.1 * dt; camManualHold = 1.2; }
    if (keys.has('q')) { camYaw += 2.1 * dt; camManualHold = 1.2; }

    let ix = 0, iy = 0;
    if (keys.has('w') || keys.has('arrowup')) iy -= 1;
    if (keys.has('s') || keys.has('arrowdown')) iy += 1;
    if (keys.has('a') || keys.has('arrowleft')) ix -= 1;
    if (keys.has('d') || keys.has('arrowright')) ix += 1;
    if (joy.active) { ix += joy.dx; iy += joy.dy; }

    const mag = Math.hypot(ix, iy);
    player.walking = mag > 0.04;
    const prevGroundY = getSurfaceY(player.x, player.y, !!activeMountVisual);
    if (player.walking) {
      ix /= Math.max(1, mag); iy /= Math.max(1, mag);
      const fwdX = -Math.sin(camYaw), fwdZ = -Math.cos(camYaw);
      const rgtX = Math.cos(camYaw), rgtZ = -Math.sin(camYaw);
      const mx = fwdX * (-iy) + rgtX * ix, mz = fwdZ * (-iy) + rgtZ * ix;
      const glideSpdMult = player.gliding ? 1.24 : 1.0;
      const spd = st.spd * (player.dashTimer > 0 ? 2.6 : 1) * glideSpdMult;
      moveWithCollisions(player, mx * spd * dt, mz * spd * dt, PLAYER_R, false);
      // Frame-rate independent smooth yaw interpolation
      const targetYaw = Math.atan2(mx, mz);
      const diff = wrapAngle(targetYaw - player.yaw);
      player.yaw = wrapAngle(player.yaw + diff * (1 - Math.exp(-13 * dt)));
      player.walkPhase += dt * (player.dashTimer > 0 ? 18 : 10.5);
    }

    // Frame-rate independent smooth follow camera (responsive to analog & character, zero judder, zero 180° idle whip)
    if (camAutoFollow && camDragPid === null && !showcaseMode && !skillAimState.active) {
      if (camManualHold > 0) {
        camManualHold = Math.max(0, camManualHold - dt);
      } else {
        const camDiff = wrapAngle((player.yaw + Math.PI) - camYaw);
        if (player.walking) {
          if (iy <= 0.40) {
            const maxStep = 1.55 * dt;
            const step = clamp(camDiff * (1 - Math.exp(-2.4 * dt)), -maxStep, maxStep);
            camYaw = wrapAngle(camYaw + step);
          } else if (Math.abs(ix) > 0.25) {
            // Smooth gentle U-turn when pulling analog down-left or down-right
            camYaw = wrapAngle(camYaw - ix * 1.15 * dt);
          }
        } else if (Math.abs(camDiff) > 0.005 && Math.abs(camDiff) < 1.1) {
          // Softly finish settling after a turn without ever whipping 180° when stopping or attacking
          const settleMax = 1.45 * dt;
          camYaw = wrapAngle(camYaw + clamp(camDiff * (1 - Math.exp(-2.8 * dt)), -settleMax, settleMax));
        }
      }
    }

    // Gentle downstream River Current & Shallow River Wading Splashes!
    const curTx = clamp(Math.floor(player.x / TILE), 0, MAP_W - 1);
    const curTy = clamp(Math.floor(player.y / TILE), 0, MAP_H - 1);
    const curIdx = curTy * MAP_W + curTx;
    const curTile = world.tiles[curIdx];
    const curRm = world.riverMask[curIdx];
    if (curRm > 0 && curTile !== T_BRIDGE && player.z <= 0.1 && !activeMountVisual) {
      const fx = (world.riverFlowX[curIdx] || 0) / 100;
      const fy = (world.riverFlowY[curIdx] || 0) / 100;
      const pushSpd = curRm === 2 ? 44 : 22;
      moveWithCollisions(player, fx * pushSpd * dt, fy * pushSpd * dt, PLAYER_R, false);
      player.wadeRippleT = (player.wadeRippleT || 0) - dt;
      if (player.walking && player.wadeRippleT <= 0) {
        player.wadeRippleT = 0.24;
        spawnFxRing(player.x, player.y, 1.15, '#bae6fd', 0.36);
        spawnFxBurst(player.x, player.y, '#e0f2fe', 3);
      }
    }

    // === TRUE 3D VERTICAL JUMP, WING GLIDE, PLUNGE ATTACK & LANDING PHYSICS! ===
    const newGroundY = getSurfaceY(player.x, player.y, !!activeMountVisual);
    // Walking off a ledge smoothly puts player airborne so they can glide or fall naturally!
    if (player.z <= 0.01 && prevGroundY - newGroundY > 0.35 && !activeMountVisual && !world.isWaterTile(curTile)) {
      player.z = prevGroundY - newGroundY;
    }
    if (player.z <= 0.01) player.coyoteTimer = 0.14;
    else player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
    if (player.jumpBufTimer > 0) player.jumpBufTimer = Math.max(0, player.jumpBufTimer - dt);
    if (player.takeoffTimer > 0) player.takeoffTimer = Math.max(0, player.takeoffTimer - dt);
    if (player.landSquashTimer > 0) player.landSquashTimer = Math.max(0, player.landSquashTimer - dt);

    // Execute buffered Jump!
    if (player.jumpBufTimer > 0 && (player.coyoteTimer > 0 || player.swimming || !!activeMountVisual)) {
      player.vz = activeMountVisual ? 7.8 : 9.6;
      player.z = Math.max(player.z, 0.08);
      player.coyoteTimer = 0;
      player.jumpBufTimer = 0;
      player.takeoffTimer = 0.16;
      player.plunging = false;
      player.gliding = false;
      audio.playSfx('dash', 0.38, 0.22);
      const isWat = world.isWaterTile(curTile) || curTile === T_SHALLOW;
      spawnFxRing(player.x, player.y, isWat ? 1.65 : 1.15, isWat ? '#bae6fd' : '#e2e8f0', 0.34);
      spawnFxBurst(player.x, player.y, isWat ? '#e0f2fe' : '#d6d3d1', 4);
    }

    // Integrate vertical velocity, Wing Glide & Landing!
    if (player.z > 0 || player.vz > 0) {
      const canGlide = player.jumpHeld && player.z > 0.42 && player.vz < -0.5 && !activeMountVisual && !player.plunging && hasGlideWings();
      player.gliding = canGlide;
      const grav = canGlide ? 5.2 : 25.5;
      player.vz -= grav * dt;
      if (canGlide && player.vz < -2.35) player.vz = -2.35;
      player.z += player.vz * dt;
      if (canGlide) {
        player.glideFxT = (player.glideFxT || 0) - dt;
        if (player.glideFxT <= 0) {
          player.glideFxT = 0.14;
          const cape = COSTUMES[gs.outfit.cape];
          spawnFxBurst(player.x, player.y, (cape && cape.accent) || '#fef08a', 2);
        }
      }
      if (player.z <= 0) {
        const impactSpd = -player.vz;
        const wasPlunge = player.plunging;
        player.z = 0; player.vz = 0; player.gliding = false; player.plunging = false;
        player.landSquashTimer = 0.22;
        if (wasPlunge) {
          executePlungeImpact();
        } else if (impactSpd > 3.5) {
          const isWat = world.isWaterTile(curTile) || curTile === T_SHALLOW;
          if (isWat) {
            spawnFxRing(player.x, player.y, 2.35, '#bae6fd', 0.52);
            spawnFxBurst(player.x, player.y, '#e0f2fe', 10);
          } else {
            const dCol = curTile === T_SNOW ? '#f0f9ff' : curTile === T_SAND || curTile === T_WHITE_SAND ? '#fde68a' : curTile === T_SAKURA ? '#fbcfe8' : '#d6d3d1';
            spawnFxRing(player.x, player.y, 1.35, dCol, 0.30);
            spawnFxBurst(player.x, player.y, dCol, 6);
          }
        }
      }
    } else {
      player.z = 0; player.vz = 0; player.gliding = false; player.plunging = false;
    }

    // Subtle terrain slope pitch along facing direction for natural hill climbing posture!
    {
      const aheadH = getTerrainHeight(player.x + Math.sin(player.yaw) * 32, player.y + Math.cos(player.yaw) * 32);
      const behindH = getTerrainHeight(player.x - Math.sin(player.yaw) * 32, player.y - Math.cos(player.yaw) * 32);
      const targetSlope = player.z > 0.15 ? 0 : clamp((behindH - aheadH) * 0.22, -0.34, 0.34);
      player.slopePitch = lerp(player.slopePitch || 0, targetSlope, Math.min(1, dt * 10));
    }
    const mount = gs.activeMount ? MOUNTS[gs.activeMount] : null;
    player.swimming = world.isWaterTile(curTile) && !(mount && mount.flyWater);
    // Biome-matched Footstep Dust / Snow / Petal / Splash puffs while running or dashing!
    if (player.walking && !player.swimming && !mount && gfxKey !== 'ultra') {
      stepDustTimer -= dt;
      if (stepDustTimer <= 0) {
        stepDustTimer = player.dashTimer > 0 ? 0.09 : 0.24;
        const dustCol = curTile === T_SNOW ? '#f0f9ff'
          : (curTile === T_SAKURA || curTile === T_PETAL_PATH) ? '#fbcfe8'
          : (curTile === T_SAND || curTile === T_WHITE_SAND) ? '#fde68a'
          : curTile === T_SHALLOW ? '#bae6fd'
          : (curTile === T_BASALT || curTile === T_STONE) ? '#94a3b8'
          : curTile === T_SWAMP ? '#a3e635' : '#d6d3d1';
        spawnFxBurst(player.x, player.y, dustCol, player.dashTimer > 0 ? 4 : 2);
      }
    }
    if (player.swimming) {
      player.oxygen = Math.max(0, player.oxygen - 12 * dt);
      if (player.oxygen <= 0 && !(isDevAccount() && dev.god)) player.hp -= st.maxHp * 0.05 * dt;
      player.swimRippleT = (player.swimRippleT || 0) - dt;
      if (player.swimRippleT <= 0) {
        player.swimRippleT = player.walking ? 0.32 : 0.72;
        spawnFxRing(player.x, player.y, player.walking ? 1.55 : 1.25, '#bae6fd', 0.48);
        if (player.walking) spawnFxBurst(player.x, player.y, '#e0f2fe', 3);
      }
    } else player.oxygen = Math.min(100, player.oxygen + 30 * dt);
    if (curTile === T_LAVA && !(mount && mount.flyLava) && !(isDevAccount() && dev.god)) player.hp -= st.maxHp * 0.08 * dt;

    if (player.hp <= 0) {
      player.hp = st.maxHp; player.x = (VILLAGE_CX + 0.5) * TILE; player.y = (VILLAGE_CY + 2.8) * TILE;
      resolveCollisions(player, PLAYER_R, false);
      player.poisonTimer = 0; player.slowTimer = 0;
      ui.toast('💫 Bangkit di Desa Rimbun!');
    }

    for (const al of world.bossAltars) if (al.cd > 0) al.cd = Math.max(0, al.cd - dt);

    // Regrow chopped trees, bushes & mined ores visibly from sapling -> full tree!
    if (respawningProps.size > 0) {
      for (const p of [...respawningProps]) {
        p.respawn -= dt;
        p._growTick = (p._growTick || 0) + dt;
        if (p.respawn <= 0) {
          p.hp = p.maxHp || 3;
          p.respawn = 0;
          respawningProps.delete(p);
          updatePropInstanceMatrix(p, 0);
          if (dist(player.x, player.y, p.x, p.y) < 1200) spawnFxBurst(p.x, p.y, '#4ade80', 8);
        } else if (p.respawn <= 21 && p._growTick >= 0.4) {
          p._growTick = 0;
          updatePropInstanceMatrix(p, 0);
        }
      }
    }

    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnTimer = 3.2;
      if (!wsReady()) spawnEnemiesAroundPlayer(); // Online rooms use server-authoritative shared enemies!
    }

    for (const e of [...enemies]) {
      if (e.slowTimer > 0) e.slowTimer -= dt;
      if (e.atkCd > 0) e.atkCd -= dt;
      if (e.castLabelTimer > 0) e.castLabelTimer = Math.max(0, e.castLabelTimer - dt);
      const d = dist(e.x, e.y, player.x, player.y);
      e.visual.group.visible = d < gfx.cullDist;
      const stopR = e.spec.isBoss ? Math.max(58, (e.spec.r || 42) + 22) : ((e.spec.r || 20) + 42);
      const eRad = e.spec.isBoss ? Math.min(36, (e.spec.r || 36) * 0.75) : Math.min(22, (e.spec.r || 18) * 0.75);

      if (e.net) {
        // Smoothly follow authoritative server coordinates + keep clear of local 3D obstacles
        const lf = Math.min(1, dt * 10.5);
        e.x = lerp(e.x, e.targetX, lf);
        e.y = lerp(e.y, e.targetY, lf);
        if (!e.spec.isBoss) resolveCollisions(e, eRad, true);
        let dyaw = e.targetYaw - e.yaw;
        while (dyaw > Math.PI) dyaw -= Math.PI * 2;
        while (dyaw < -Math.PI) dyaw += Math.PI * 2;
        e.yaw += dyaw * Math.min(1, dt * 12);
      } else {
        if (!e.spec.isBoss && d > 1750) { removeEnemy(e); continue; }
        const aggro = e.spec.isBoss ? 960 : 330;
        const playerInSafe = dist(player.x, player.y, VILLAGE_CX_PX, VILLAGE_CY_PX) < VILLAGE_SAFE_R || isNearAnyHouse(player.x, player.y, -24);
        const closerWild = e.spec.isBoss ? 0 : enemies.filter(o => !o.spec.isBoss && o !== e && dist(o.x, o.y, player.x, player.y) < d).length;
        if (!playerInSafe && closerWild < 2 && d < aggro) {
          const ang = Math.atan2(player.x - e.x, player.y - e.y);
          e.yaw = ang;
          const spd = e.spd * (e.spec.isBoss && e.enraged ? 1.28 : 1) * (e.slowTimer > 0 ? 0.55 : 1);
          if (d > stopR) {
            moveWithCollisions(e, Math.sin(ang) * spd * dt, Math.cos(ang) * spd * dt, eRad, true);
          } else if (e.spec.isBoss) {
            const strafeSign = Math.sin(globalTime * 1.4 + e.phase) >= 0 ? 1 : -1;
            const perp = ang + strafeSign * (Math.PI / 2);
            moveWithCollisions(e, Math.sin(perp) * spd * 0.56 * dt, Math.cos(perp) * spd * 0.56 * dt, eRad, true);
          }
        }
        // Offline Boss Enrage & Special Skills fallback
        if (e.spec.isBoss && !playerInSafe && d < aggro) {
          if (!e.enraged && e.hp <= e.maxHp * 0.5) {
            e.enraged = true;
            spawnFxPillar(e.x, e.y, 3.8, '#f43f5e', 0.9);
            ui.toast(`🔥 ${e.spec.label} MEMASUKI FASE AMUK (+35% DMG)!`);
          }
          e.localCastCd -= dt;
          if (e.localCastCd <= 0) {
            e.localCastCd = e.enraged ? randRange(2.4, 3.3) : randRange(3.4, 4.4);
            const skId = BOSS_SKILL_BY_TYPE[e.type] || e.spec.dropSkill;
            const sp = skId ? SPELLS[skId] : null;
            const pats = ['pillar_barrage', 'charge_rush', 'nova_burst', 'cone_volley', 'shockwave_slam', 'vortex_poison'];
            const pat = pats[e.localCastIdx++ % pats.length];
            const ang = Math.atan2(player.x - e.x, player.y - e.y);
            if (pat === 'charge_rush') {
              const dashD = Math.min(260, Math.max(120, d + 45));
              moveWithCollisions(e, Math.sin(ang) * dashD, Math.cos(ang) * dashD, eRad, true);
            }
            const targets = pat === 'pillar_barrage'
              ? Array.from({ length: e.enraged ? 4 : 3 }, (_, idx) => {
                  const a2 = Math.random() * Math.PI * 2, rr = idx === 0 ? 0 : randRange(75, 145);
                  return { x: player.x + Math.cos(a2) * rr, y: player.y + Math.sin(a2) * rr };
                })
              : pat === 'charge_rush' ? [{ x: e.x, y: e.y }] : [];
            executeBossCast({
              id: e.id, bossType: e.type, skillName: sp ? sp.name : 'Jurus Boss', pattern: pat,
              color: (sp && sp.color) || e.spec.accent || '#f97316', x: e.x, y: e.y, tx: player.x, ty: player.y,
              angle: ang, radius: pat === 'shockwave_slam' ? 235 : 135, count: e.enraged ? 12 : 8,
              dmg: Math.round(e.dmg * (e.enraged ? 1.35 : 1)), enraged: e.enraged,
              poison: !!(e.spec.poisonPct || e.type === 'boss_venom'), targets,
            });
          }
        }
        // Keep wild enemies gently separated offline too
        if (!e.spec.isBoss) {
          for (const o of enemies) {
            if (o === e || o.spec.isBoss) continue;
            const od = dist(e.x, e.y, o.x, o.y);
            if (od > 0.1 && od < 110) {
              const push = (110 - od) * dt * 2.2;
              moveWithCollisions(e, ((e.x - o.x) / od) * push, ((e.y - o.y) / od) * push, eRad, true);
            }
          }
        }
      }
      if (d <= stopR + 28 && e.atkCd <= 0) {
        e.atkCd = e.spec.isBoss ? (e.enraged ? 0.9 : 1.15) : 1.3;
        e.atkAnimTimer = e.spec.isBoss ? 0.38 : 0.28;
        const atkAng = Math.atan2(player.x - e.x, player.y - e.y);
        e.yaw = atkAng;
        spawnFxSlash(e.x, e.y, atkAng, e.spec.isBoss ? 4.2 : 2.1, e.spec.accent || (e.spec.isBoss ? '#f43f5e' : '#f87171'), Math.random() < 0.5 ? 1 : -1, 0.24);
        if (e.spec.isBoss) camShake = Math.max(camShake, 0.18);
        const hitDmg = e.spec.isBoss && e.enraged ? Math.round(e.dmg * 1.35) : e.dmg;
        damageLocalPlayer(hitDmg, !!e.spec.isBoss, !!(e.spec.poisonPct || e.type === 'scorpion' || e.type.startsWith('swamp_') || e.type === 'boss_venom'));
      }
    }

    // Tick Boss Telegraphs (delayed ground AoE eruptions!)
    for (let i = bossTelegraphs.length - 1; i >= 0; i--) {
      const tg = bossTelegraphs[i];
      tg.life -= dt;
      const prog = 1 - Math.max(0, tg.life / tg.maxLife);
      tg.mesh.scale.setScalar(tg.r3 * (0.45 + prog * 0.55));
      tg.mesh.material.opacity = 0.28 + Math.sin(prog * Math.PI * 6) * 0.2 + prog * 0.35;
      if (tg.life <= 0) {
        fxGroup.remove(tg.mesh);
        releaseFxMat(tg.mesh.material);
        bossTelegraphs.splice(i, 1);
        if (tg.kind === 'pillar') spawnFxPillar(tg.x, tg.y, Math.max(1.8, tg.r3 * 0.72), tg.color, 0.7);
        spawnFxRing(tg.x, tg.y, tg.r3, tg.color, 0.5);
        spawnFxBurst(tg.x, tg.y, tg.color, 9);
        audio.playSfx('boom', 0.56, 0.08);
        if (dist(player.x, player.y, tg.x, tg.y) <= tg.radiusPx + PLAYER_R) {
          damageLocalPlayer(tg.dmg, true, tg.poison);
        }
      }
    }

    // Tick Boss Projectiles (dodgeable 3D orbs!)
    for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
      const ep = enemyProjectiles[i];
      ep.life -= dt;
      ep.x += ep.vx * dt; ep.y += ep.vy * dt;
      ep.mesh.position.set(toX3(ep.x), getSurfaceY(ep.x, ep.y) + 1.15, toZ3(ep.y));
      const hitP = dist(ep.x, ep.y, player.x, player.y) <= PLAYER_R + 24;
      if (hitP) {
        damageLocalPlayer(ep.dmg, true, ep.poison);
        spawnFxBurst(ep.x, ep.y, ep.color, 5);
      }
      if (hitP || ep.life <= 0) {
        fxGroup.remove(ep.mesh);
        enemyProjectiles.splice(i, 1);
      }
    }

    // Tick Persistent Boss Hazard Zones (Poison / Void pools)
    for (let i = bossZones.length - 1; i >= 0; i--) {
      const zn = bossZones[i];
      zn.life -= dt; zn.tick -= dt;
      zn.mesh.rotation.z += dt * 1.4;
      zn.mesh.material.opacity = clamp(zn.life / zn.maxLife, 0, 1) * 0.42;
      if (zn.tick <= 0) {
        zn.tick = 0.65;
        if (dist(player.x, player.y, zn.x, zn.y) <= zn.radiusPx) {
          player.slowTimer = Math.max(player.slowTimer, 1.2);
          damageLocalPlayer(zn.dmg, false, zn.poison);
        }
      }
      if (zn.life <= 0) {
        fxGroup.remove(zn.mesh);
        releaseFxMat(zn.mesh.material);
        bossZones.splice(i, 1);
      }
    }

    for (let i = allies.length - 1; i >= 0; i--) {
      const al = allies[i]; al.life -= dt; al.cd -= dt;
      if (al.life <= 0) { entityGroup.remove(al.model.root); disposeHeroModel(al.model); allies.splice(i, 1); continue; }
      const target = al.spec.healer ? null : findNearestEnemy(480);
      const gx = target ? target.x : player.x + Math.cos(globalTime + i * 2) * 85;
      const gy = target ? target.y : player.y + Math.sin(globalTime + i * 2) * 85;
      const d = dist(al.x, al.y, gx, gy);
      if (d > 58) { const ang = Math.atan2(gx - al.x, gy - al.y); moveWithCollisions(al, Math.sin(ang) * al.spec.spd * dt, Math.cos(ang) * al.spec.spd * dt, 12, false); al.model.root.rotation.y = ang; }
      al.model.root.position.set(toX3(al.x), getSurfaceY(al.x, al.y), toZ3(al.y));
      if (al.cd <= 0) {
        if (al.spec.healer) { player.hp = Math.min(st.maxHp, player.hp + 14); spawnFxRing(player.x, player.y, 1.8, '#4ade80', 0.4); al.cd = 2.5; }
        else if (target && d < 120) { damageEnemy(target, al.spec.dmg, false, 'player'); al.cd = 0.9; }
      }
    }

    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i]; pr.life -= dt;
      pr.x += pr.vx * dt; pr.y += pr.vy * dt;
      pr.mesh.position.set(toX3(pr.x), getSurfaceY(pr.x, pr.y) + 1.15, toZ3(pr.y));
      let hit = false;
      for (const e of [...enemies]) {
        if (dist(pr.x, pr.y, e.x, e.y) < (e.spec.r || 20) + 34) {
          if (pr.aoe > 0) {
            spawnFxRing(pr.x, pr.y, pr.aoe * UNIT_SCALE, pr.color, 0.36);
            if (!pr.visualOnly) hitAreaEnemies(pr.x, pr.y, pr.aoe, pr.dmg, { slow: pr.slow });
          } else if (!pr.visualOnly) {
            damageEnemy(e, pr.dmg, false, 'player', pr.slow ? { slow: true } : null);
            if (pr.slow) e.slowTimer = Math.max(e.slowTimer, 3.0);
          }
          spawnFxBurst(pr.x, pr.y, pr.color, 5);
          hit = true; break;
        }
      }
      if (hit || pr.life <= 0) { fxGroup.remove(pr.mesh); projectiles.splice(i, 1); }
    }

    // Tick Falling 3D Player Meteors!
    for (let i = playerMeteors.length - 1; i >= 0; i--) {
      const mt = playerMeteors[i];
      mt.life -= dt;
      const t = 1 - Math.max(0, mt.life / mt.maxLife);
      mt.rock.position.set(toX3(mt.x) + (1 - t) * 3.5, mt.groundY + (1 - t) * 13.5 + 0.5, toZ3(mt.y) - (1 - t) * 2.5);
      mt.rock.rotation.x += dt * 8; mt.rock.rotation.z += dt * 6;
      mt.ring.material.opacity = 0.35 + t * 0.5;
      if (mt.life <= 0) {
        fxGroup.remove(mt.ring, mt.rock);
        releaseFxMat(mt.ring.material);
        playerMeteors.splice(i, 1);
        spawnFxPillar(mt.x, mt.y, Math.max(1.8, mt.r3 * 0.65), mt.color, 0.55);
        spawnFxRing(mt.x, mt.y, mt.r3, mt.color, 0.45);
        spawnFxBurst(mt.x, mt.y, mt.color, 10);
        if (!mt.visualOnly) {
          audio.playSfx('boom', 0.58, 0.08);
          hitAreaEnemies(mt.x, mt.y, mt.radiusPx, mt.dmg, { crit: true });
        } else if (dist(player.x, player.y, mt.x, mt.y) < 950) {
          audio.playSfx('boom', 0.28, 0.1);
        }
      }
    }

    // Tick Persistent Player Zones (Vortex pull + Poison/Root DoT!)
    for (let i = playerZones.length - 1; i >= 0; i--) {
      const zn = playerZones[i];
      zn.life -= dt; zn.tick -= dt;
      zn.mesh.rotation.z += dt * (zn.kind === 'vortex' ? 4.2 : 1.1);
      zn.mesh.material.opacity = clamp(zn.life / zn.maxLife, 0, 1) * 0.48;
      if (!zn.visualOnly && zn.kind === 'vortex') {
        for (const e of enemies) {
          if (!e.spec.isBoss && !e.net && dist(e.x, e.y, zn.x, zn.y) < zn.radiusPx) {
            const a = Math.atan2(zn.x - e.x, zn.y - e.y);
            moveWithCollisions(e, Math.sin(a) * 140 * dt, Math.cos(a) * 140 * dt, 16, true);
          }
        }
      }
      if (zn.tick <= 0) {
        zn.tick = zn.tickRate;
        if (!zn.visualOnly) hitAreaEnemies(zn.x, zn.y, zn.radiusPx, zn.dmg, { slow: zn.kind === 'poison' });
      }
      if (zn.life <= 0) {
        fxGroup.remove(zn.mesh);
        releaseFxMat(zn.mesh.material);
        playerZones.splice(i, 1);
      }
    }

    scheduleChunks(false);
    cullTimer -= dt;
    if (cullTimer <= 0 && !deferHeavyWork) { cullTimer = 0.22; updateVisibilityCulling(); }
    updateEnvironment(dt);

    saveTimer += dt;
    if (saveTimer > 8) { saveTimer = 0; saveProgress(!!authToken); }
    syncNetTimer += dt;
    const netInterval = (player.walking || player.swingTimer > 0 || player.dashTimer > 0) ? 0.05 : 0.18;
    if (syncNetTimer >= netInterval && wsReady()) {
      syncNetTimer = 0;
      wsSend({
        type: 'state', x: Math.round(player.x), y: Math.round(player.y), angle: Number(player.yaw.toFixed(2)),
        hp: Math.round(player.hp), maxHp: st.maxHp, lvl: gs.level,
        weaponId: gs.weaponId, armorId: gs.armorId, shieldId: gs.shieldId,
        weaponVisual: getActiveWeaponVisual(),
        outfit: gs.outfit, walking: player.walking, mountId: gs.activeMount, petId: gs.activePet,
        z: Number((player.z || 0).toFixed(2)),
        air: player.plunging ? 3 : player.gliding ? 2 : (player.z > 0.15 ? 1 : 0),
        costumeCount: (gs.ownedCostumes || []).length, bossKills: gs.bossKills || 0,
        scale: isDevAccount() ? dev.scale : 1,
      });
    }
  }

  function updateEnvironment(dt) {
    const tx = clamp(Math.floor(player.x / TILE), 0, MAP_W - 1), ty = clamp(Math.floor(player.y / TILE), 0, MAP_H - 1);
    const b = world.getBiomeAtTile(tx, ty);
    if (b !== currentBiome) {
      currentBiome = b;
      const rt = REALM_TRANSITIONS[b];
      if (rt && lastRealm !== b) { lastRealm = b; ui.showRealmBanner(rt.icon, rt.title, rt.sub); }
    }
    // Smooth Day -> Golden Sunset -> Starry Night -> Dawn cycle (6 min full cycle!)
    if (todMode === 'auto') dayPhase = (dayPhase + dt / 360) % 1;
    else if (todMode === 'day') dayPhase = 0.42;
    else if (todMode === 'sunset') dayPhase = 0.74;
    else if (todMode === 'night') dayPhase = 0.02;

    const isFixedDarkRealm = currentBiome === 'galaxy' || currentBiome === 'astral' || currentBiome === 'undersea' || currentBiome === 'dragon_palace' || currentBiome === 'volcano';
    const sunElev = Math.sin((dayPhase - 0.25) * Math.PI * 2); // -1 midnight .. +1 noon
    const nightMix = isFixedDarkRealm ? 0 : clamp(-sunElev * 1.45 + 0.15, 0, 1);
    const sunsetMix = isFixedDarkRealm ? 0 : clamp(1 - Math.abs(sunElev) * 3.2, 0, 1);

    const env = BIOME_SKY[currentBiome] || BIOME_SKY.meadow;
    const f = Math.min(1, dt * 1.8);
    // Compute Time-of-Day tinted Sky, Fog, Sun & Hemisphere lights!
    _cSky.setHex(env.sky);
    _cFog.setHex(env.fog);
    _cSun.setHex(env.sun);
    _cHemi.setHex(env.hemi);
    _cGnd.setHex(env.ground);
    if (!isFixedDarkRealm) {
      if (sunsetMix > 0.01) {
        _cSky.lerp(_cTmp.setHex(0xe87b56), sunsetMix * 0.58);
        _cFog.lerp(_cTmp.setHex(0xf59e6c), sunsetMix * 0.62);
        _cSun.lerp(_cTmp.setHex(0xff9248), sunsetMix * 0.75);
        _cHemi.lerp(_cTmp.setHex(0xfdba74), sunsetMix * 0.5);
      }
      if (nightMix > 0.01) {
        // Rich, genuinely dark atmospheric midnight so village lanterns, torches & campfires GLOW vividly!
        _cSky.lerp(_cTmp.setHex(0x040916), nightMix * 0.94);
        _cFog.lerp(_cTmp.setHex(0x081126), nightMix * 0.92);
        _cSun.lerp(_cTmp.setHex(0x6b93d6), nightMix * 0.88);
        _cHemi.lerp(_cTmp.setHex(0x162447), nightMix * 0.90);
        _cGnd.lerp(_cTmp.setHex(0x091022), nightMix * 0.88);
      }
    }
    scene.background.lerp(_cSky, f);
    scene.fog.color.lerp(_cFog, f);
    scene.fog.density = lerp(scene.fog.density, env.density * (1 + nightMix * 0.22), f);
    sunLight.color.lerp(_cSun, f);
    // Crisp sunlit hills by day -> genuinely dark moody night where real 3D village PointLights shine!
    const sunIntTarget = isFixedDarkRealm ? 1.15 : (1.42 - nightMix * 1.12 + sunsetMix * 0.06);
    const hemiIntTarget = isFixedDarkRealm ? 0.58 : (0.84 - nightMix * 0.66 - sunsetMix * 0.14);
    sunLight.intensity = lerp(sunLight.intensity, sunIntTarget, f);
    hemiLight.color.lerp(_cHemi, f);
    // Keep ground bounce slightly lifted by day, deep midnight at night
    _cTmp.copy(_cGnd).lerp(_cHemi, 0.22 * (1 - nightMix));
    hemiLight.groundColor.lerp(_cTmp, f);
    hemiLight.intensity = lerp(hemiLight.intensity, hemiIntTarget, f);
    // Opposite-horizon sky bounce light for sculptural 3D hill silhouettes (dims cleanly at night!)
    fillLight.color.lerp(_cTmp.setHex(nightMix > 0.45 ? 0x3b4d82 : sunsetMix > 0.35 ? 0xf59e0b : 0x93c5fd), f);
    fillLight.intensity = lerp(fillLight.intensity, isFixedDarkRealm ? 0.24 : (0.36 * (1 - nightMix * 0.84)), f);
    fillLight.position.set(-sunDirX * 32, 18, -sunDirZ * 32);

    // === REAL POOLED 3D POINT LIGHTS (Zero-recompile: never toggle .visible, throttle nearest scan to 5Hz!) ===
    const lampPower = isFixedDarkRealm ? 0.72 : clamp(nightMix * 1.05 + sunsetMix * 0.52, 0.08, 1.15);
    const activeLightSlots = gfxKey === 'ultra' ? 0 : gfxKey === 'low' ? 2 : MAX_WORLD_LIGHTS;
    if (activeLightSlots > 0 && lampPower > 0.12) {
      if (globalTime - lastLightScanT >= 0.20) {
        lastLightScanT = globalTime;
        cachedBestLights.length = 0;
        const bestD2 = [];
        const maxD2 = 1350 * 1350;
        for (let i = 0; i < worldLights.length; i++) {
          const wl = worldLights[i];
          const dx = wl.x - player.x, dy = wl.y - player.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > maxD2) continue;
          if (cachedBestLights.length < activeLightSlots) {
            cachedBestLights.push(i); bestD2.push(d2);
          } else {
            let worst = 0;
            for (let j = 1; j < activeLightSlots; j++) if (bestD2[j] > bestD2[worst]) worst = j;
            if (d2 < bestD2[worst]) { cachedBestLights[worst] = i; bestD2[worst] = d2; }
          }
        }
      }
      for (let slot = 0; slot < MAX_WORLD_LIGHTS; slot++) {
        const pl = lightPool[slot];
        if (slot < cachedBestLights.length) {
          const idxL = cachedBestLights[slot];
          const wl = worldLights[idxL];
          const flick = wl.flicker ? (0.90 + Math.sin(globalTime * 11.5 + idxL * 2.1) * 0.12) : 1.0;
          pl.color.setHex(wl.color);
          pl.distance = wl.dist * 1.18;
          pl.intensity = wl.baseInt * 1.22 * lampPower * flick;
          pl.position.set(toX3(wl.x), wl.h, toZ3(wl.y));
        } else {
          pl.intensity = 0;
        }
      }
    } else {
      for (let slot = 0; slot < MAX_WORLD_LIGHTS; slot++) lightPool[slot].intensity = 0;
    }
    // Soft personal Hero night lantern (intensity=0 by day -> zero shader recompilation!)
    if (gfxKey !== 'ultra' && (nightMix > 0.12 || isFixedDarkRealm)) {
      heroNightLight.intensity = isFixedDarkRealm ? 0.68 : (nightMix * 1.52);
      heroNightLight.position.set(toX3(player.x), getSurfaceY(player.x, player.y) + (player.z || 0) + 2.2, toZ3(player.y));
    } else {
      heroNightLight.intensity = 0;
    }
    // Brighten lamp/torch/campfire glow halos ONLY when time-of-day brightness meaningfully changes (O(1) Points + remaining sprites!)
    if (Math.abs(lampPower - lastGlowPower) > 0.025) {
      lastGlowPower = lampPower;
      const glowBoost = 0.72 + lampPower * 0.88;
      const opBoost = clamp(0.55 + lampPower * 0.55, 0.45, 1.0);
      if (lampGlowMat) {
        lampGlowMat.size = 3.55 * glowBoost;
        lampGlowMat.opacity = Math.min(1, 0.78 * opBoost);
      }
      for (let gi = 0; gi < lampGlowSprites.length; gi++) {
        const gsItem = lampGlowSprites[gi];
        gsItem.sprite.scale.setScalar(gsItem.baseScale * glowBoost);
        gsItem.sprite.material.opacity = Math.min(1, gsItem.baseOp * opBoost);
      }
    }

    // Animate rippling water UV scroll!
    waterTex.offset.x = (waterTex.offset.x + dt * 0.085) % 1;
    waterTex.offset.y = (waterTex.offset.y + dt * 0.048) % 1;

    // Position Gradient Sky Dome + Orbiting Sun/Moon around player
    const px3 = toX3(player.x), pz3 = toZ3(player.y);
    skyDome.position.set(px3, 0, pz3);
    skyUpdateTimer -= dt;
    if (skyUpdateTimer <= 0) {
      skyUpdateTimer = 0.12;
      _cSkyTop.copy(scene.background).multiplyScalar(isFixedDarkRealm ? 0.72 : (0.68 - nightMix * 0.25));
      _cSkyMid.copy(scene.background);
      _cSkyHor.copy(scene.fog.color).lerp(_cTmp.setHex(sunsetMix > 0.3 ? 0xfcd34d : 0xffffff), isFixedDarkRealm ? 0.08 : (0.28 - nightMix * 0.18));
      updateSkyDomeGradient(_cSkyTop, _cSkyMid, _cSkyHor);
    }

    const celR = gfx.far * 0.72;
    const celAng = (dayPhase - 0.25) * Math.PI * 2;
    celestialGroup.position.set(px3, 0, pz3);
    celestialGroup.visible = !isFixedDarkRealm;
    if (celestialGroup.visible) {
      sunDisc.position.set(Math.cos(celAng) * celR, Math.sin(celAng) * celR, -celR * 0.35);
      sunDisc.visible = sunDisc.position.y > -12;
      moonDisc.position.set(-Math.cos(celAng) * celR, -Math.sin(celAng) * celR, celR * 0.35);
      moonDisc.visible = moonDisc.position.y > -12;
      // Align directional shadow vector with active Sun (day/sunset) or Moon (night) for dramatic angled shadows!
      const useMoon = sunElev < -0.05;
      const sx = useMoon ? -Math.cos(celAng) : Math.cos(celAng);
      const sy = Math.max(0.48, Math.abs(Math.sin(celAng)) * 0.84 + 0.22);
      const sz = useMoon ? 0.42 : -0.42;
      const inv = 1 / Math.hypot(sx, sy, sz);
      sunDirX = lerp(sunDirX, sx * inv, f);
      sunDirY = lerp(sunDirY, sy * inv, f);
      sunDirZ = lerp(sunDirZ, sz * inv, f);
    } else {
      sunDirX = lerp(sunDirX, 0.52, f);
      sunDirY = lerp(sunDirY, 0.74, f);
      sunDirZ = lerp(sunDirZ, 0.42, f);
    }

    // Drifting low-poly clouds (hidden in ultra/undersea/galaxy/dragon realms)
    if (cloudMesh) {
      const showClouds = gfxKey !== 'ultra' && currentBiome !== 'undersea' && currentBiome !== 'galaxy' && currentBiome !== 'dragon_palace';
      cloudMesh.visible = showClouds;
      if (showClouds) {
        cloudMat.color.copy(_cTmp.setHex(0xffffff)).lerp(scene.fog.color, sunsetMix * 0.5 + nightMix * 0.65);
        cloudMat.opacity = 0.76 - nightMix * 0.35;
        for (let i = 0; i < CLOUD_COUNT; i++) {
          const cs = cloudSeeds[i];
          const wx = (((cs.ox + globalTime * cs.spd) + 90) % 180 + 180) % 180 - 90;
          _dummy.position.set(px3 + wx, cs.y, pz3 + cs.oz);
          _dummy.rotation.set(0, i * 0.7, 0);
          _dummy.scale.set(cs.sx, cs.sy, cs.sz);
          _dummy.updateMatrix();
          cloudMesh.setMatrixAt(i, _dummy.matrix);
        }
        cloudMesh.instanceMatrix.needsUpdate = true;
      }
    }

    // World-Space Ambient Living Fauna (wanders organically in 3D world — player naturally walks past them!)
    if (faunaMesh && faunaMesh.visible) {
      const fCol = currentBiome === 'undersea' ? 0x67e8f9
        : currentBiome === 'sakura' ? 0xf9a8d4
        : (currentBiome === 'volcano' || currentBiome === 'dragon_palace') ? 0xfb923c
        : (currentBiome === 'galaxy' || currentBiome === 'astral') ? 0xe879f9
        : (nightMix > 0.45 || currentBiome === 'swamp') ? 0xbef264
        : currentBiome === 'crystal' ? 0x7dd3fc : 0xfef08a;
      faunaMat.color.lerp(_cTmp.setHex(fCol), f);
      for (let i = 0; i < FAUNA_COUNT; i++) {
        const fs = faunaSeeds[i];
        fs.turnTimer -= dt;
        if (fs.turnTimer <= 0) {
          fs.turnTimer = 1.1 + Math.random() * 2.4;
          fs.turnRate = (Math.random() - 0.5) * 2.1;
        }
        fs.heading += fs.turnRate * dt;
        fs.wx += Math.cos(fs.heading) * fs.spd * dt;
        fs.wz += Math.sin(fs.heading) * fs.spd * dt;
        // Silently respawn near far horizon only if far away from player (> 28m)
        const ddx = fs.wx - px3, ddz = fs.wz - pz3;
        if (ddx * ddx + ddz * ddz > 28 * 28) {
          const spawnAng = Math.random() * Math.PI * 2;
          const spawnR = 19 + Math.random() * 7;
          fs.wx = px3 + Math.cos(spawnAng) * spawnR;
          fs.wz = pz3 + Math.sin(spawnAng) * spawnR;
          fs.heading = spawnAng + Math.PI + (Math.random() - 0.5) * 1.4;
        }
        const fy = getTerrainHeight(fromX3(fs.wx), fromZ3(fs.wz)) + fs.yOff + Math.sin(globalTime * 3.2 + fs.ph) * 0.48;
        const flap = 0.6 + Math.abs(Math.sin(globalTime * 10.5 + fs.ph)) * 0.72;
        _dummy.position.set(fs.wx, fy, fs.wz);
        _dummy.rotation.set(0, -fs.heading, Math.sin(globalTime * 7 + fs.ph) * 0.35);
        _dummy.scale.set(flap, 0.42, 0.85);
        _dummy.updateMatrix();
        faunaMesh.setMatrixAt(i, _dummy.matrix);
      }
      faunaMesh.instanceMatrix.needsUpdate = true;
    }

    const showStars = currentBiome === 'galaxy' || currentBiome === 'astral' || nightMix > 0.35;
    starField.visible = showStars || starField.material.opacity > 0.02;
    if (starField.visible) {
      const starTarget = (currentBiome === 'galaxy' || currentBiome === 'astral') ? 0.92 : nightMix * 0.85;
      starField.material.opacity = lerp(starField.material.opacity, starTarget, dt * 1.5);
      starField.position.set(px3, 0, pz3);
    }

    // True 3D World-Space Ambient Weather Particles (toroidal wrap around player — never glued to camera!)
    const ambColors = {
      sakura: 0xfbcfe8, tundra: 0xf0f9ff, undersea: 0x67e8f9, volcano: 0xf97316, dragon_palace: 0xfb923c,
      galaxy: 0xe879f9, astral: 0xc084fc, crystal: 0x7dd3fc, swamp: 0xa3e635, bali: 0xfef08a, forest: 0x93c5fd,
    };
    const activeAmb = gfx.ambCount || 0;
    if (activeAmb > 0) {
      const isNightFirefly = nightMix > 0.45 && (currentBiome === 'village' || currentBiome === 'meadow' || currentBiome === 'bali');
      const weatherCol = isNightFirefly ? 0xd9f99d : (ambColors[currentBiome] || 0xfef08a);
      ambMat.color.lerp(_cTmp.setHex(weatherCol), f);
      const arr = ambGeo.attributes.position.array;
      const isRain = currentBiome === 'swamp' || currentBiome === 'forest';
      const isFalling = currentBiome === 'sakura' || currentBiome === 'tundra';
      const isRising = currentBiome === 'undersea' || currentBiome === 'volcano' || currentBiome === 'dragon_palace';
      const halfBox = 28, fullBox = 56;
      for (let i = 0; i < activeAmb; i++) {
        const i3 = i * 3;
        if (isRain) {
          arr[i3] += dt * 0.8;
          arr[i3 + 1] -= dt * 8.2;
          arr[i3 + 2] += dt * 0.35;
        } else if (isFalling) {
          arr[i3] += (ambVelX[i] * 0.75 + Math.sin(globalTime * 1.1 + ambSeed[i]) * 0.95) * dt;
          arr[i3 + 1] -= dt * (currentBiome === 'tundra' ? 1.55 : 1.15);
          arr[i3 + 2] += (ambVelZ[i] * 0.75 + Math.cos(globalTime * 0.9 + ambSeed[i]) * 0.65) * dt;
        } else if (isRising) {
          arr[i3] += (ambVelX[i] * 0.45 + Math.sin(globalTime * 1.4 + ambSeed[i]) * 0.5) * dt;
          arr[i3 + 1] += dt * 1.45;
          arr[i3 + 2] += (ambVelZ[i] * 0.45 + Math.cos(globalTime * 1.2 + ambSeed[i]) * 0.5) * dt;
        } else {
          // Gentle world-space floating fireflies / pollen / magic motes
          arr[i3] += (ambVelX[i] * 0.42 + Math.sin(globalTime * 0.8 + ambSeed[i]) * 0.42) * dt;
          arr[i3 + 1] += Math.sin(globalTime * 1.5 + ambSeed[i]) * 0.45 * dt;
          arr[i3 + 2] += (ambVelZ[i] * 0.42 + Math.cos(globalTime * 0.75 + ambSeed[i]) * 0.42) * dt;
        }
        // Seamless toroidal wrap in world space so particles stay dense without ever moving WITH the player!
        let dx = arr[i3] - px3;
        if (dx > halfBox) arr[i3] -= fullBox * Math.ceil((dx - halfBox) / fullBox);
        else if (dx < -halfBox) arr[i3] += fullBox * Math.ceil((-halfBox - dx) / fullBox);
        let dz = arr[i3 + 2] - pz3;
        if (dz > halfBox) arr[i3 + 2] -= fullBox * Math.ceil((dz - halfBox) / fullBox);
        else if (dz < -halfBox) arr[i3 + 2] += fullBox * Math.ceil((-halfBox - dz) / fullBox);

        const gH = getTerrainHeight(fromX3(arr[i3]), fromZ3(arr[i3 + 2]));
        if (arr[i3 + 1] < gH + 0.35) arr[i3 + 1] = gH + (isRising ? 0.5 : 10.5 + (ambSeed[i] % 2));
        else if (arr[i3 + 1] > gH + 12.2) arr[i3 + 1] = gH + 0.55;
      }
      ambGeo.attributes.position.needsUpdate = true;
    }
    const nearBoss = enemies.find(e => e.spec.isBoss && dist(player.x, player.y, e.x, e.y) < 920);
    let desiredTrack = defaultBgm || 'heroic_quest';
    if (bgmMode !== 'auto') {
      desiredTrack = bgmMode;
    } else if (nearBoss) {
      desiredTrack = pickBossBgmForPlace(nearBoss, currentBiome);
    } else {
      desiredTrack = BIOME_BGM_MAP[currentBiome] || defaultBgm || 'heroic_quest';
      // If user explicitly picked a non-default exploration song on meadow, honor it!
      if (currentBiome === 'meadow' && defaultBgm && defaultBgm !== 'heroic_quest') desiredTrack = defaultBgm;
    }
    const prevTrack = audio.track;
    audio.setTrack(desiredTrack);
    audio.tickFade(dt);
    if (started && prevTrack !== audio.track && bgmMode === 'auto') {
      const m = BGM_META_MAP[audio.track];
      if (m) ui.toast(`🎵 ${m.name}`);
    }
  }

  function updateHeroAura(model, dt, lvl, weapon, cloakCol, skillTimer, skillCol, phaseOff = 0) {
    if (!model || !model.aura) return;
    const au = model.aura;
    const isCasting = skillTimer > 0;
    const isMythic = lvl >= 200 || (weapon && (weapon.rarity === 'mythic' || weapon.rarity === 'legendary'));
    const isChamp = lvl >= 40 || (weapon && weapon.rarity === 'epic');
    const baseCol = isCasting && skillCol
      ? skillCol
      : (weapon && weapon.gemColor) || (isMythic ? '#e879f9' : isChamp ? '#facc15' : lvl >= 12 ? '#38bdf8' : cloakCol || '#34d399');
    au.mat.color.set(baseCol);
    au.veilMat.color.set(baseCol);
    const pulse = 0.5 + 0.5 * Math.sin(globalTime * (isCasting ? 14 : 4.2) + phaseOff);
    const spinSpd = isCasting ? 5.2 : isMythic ? 2.4 : isChamp ? 1.7 : 1.15;
    au.outer.rotation.z += dt * spinSpd;
    au.inner.rotation.z -= dt * spinSpd * 1.45;
    const sc = (isCasting ? 1.24 : isMythic ? 1.12 : isChamp ? 1.04 : 0.94) + pulse * 0.08;
    au.outer.scale.setScalar(sc);
    au.inner.scale.setScalar(sc * (0.95 + pulse * 0.1));
    au.mat.opacity = isCasting ? 0.85 : isMythic ? (0.58 + pulse * 0.22) : (0.38 + pulse * 0.18);
    au.veil.visible = isCasting || isChamp || isMythic || lvl >= 10;
    if (au.veil.visible) {
      au.veil.rotation.y += dt * (isCasting ? 3.5 : 1.2);
      au.veil.scale.set(sc * 0.95, 0.92 + pulse * 0.16, sc * 0.95);
      au.veilMat.opacity = isCasting ? 0.34 : isMythic ? (0.18 + pulse * 0.1) : (0.09 + pulse * 0.06);
    }
    const wispCount = isCasting || isMythic ? 4 : isChamp ? 3 : 2;
    for (let i = 0; i < au.wisps.length; i++) {
      const w = au.wisps[i];
      w.visible = i < wispCount;
      if (!w.visible) continue;
      const t = (globalTime * (isCasting ? 2.4 : 1.1) + i * 0.25 + phaseOff * 0.1) % 1;
      const ang = globalTime * (isCasting ? 5.5 : 2.3) + i * (Math.PI * 2 / wispCount) + phaseOff;
      const rad = (0.72 + Math.sin(t * Math.PI) * 0.28) * (isCasting ? 1.2 : 1.0);
      w.position.set(Math.cos(ang) * rad, 0.2 + t * 2.1, Math.sin(ang) * rad);
      const ws = Math.sin(t * Math.PI) * (isCasting ? 1.35 : isMythic ? 1.15 : 0.9);
      w.scale.setScalar(Math.max(0.01, ws));
      w.rotation.y += dt * 4;
    }
  }

  function applyCharacterPose(m, rideY, isMoving, isSwimming, walkPhase, swingTimer, skillAnimTimer, skillPose, dt, extra = {}) {
    const wp = isMoving ? Math.sin(walkPhase) : 0;
    const isDashing = (extra.dashTimer || 0) > 0;
    const hurtT = extra.hurtTimer || 0;
    const celebT = extra.celebrateTimer || 0;
    const combo = extra.combo || 0;
    const airZ = extra.z || 0;
    const airState = extra.air || 0; // 0=ground, 1=jump, 2=glide, 3=plunge
    const landSq = extra.landSquashTimer || 0;
    const slopePitch = extra.slopePitch || 0;
    const ph = extra.phaseOff || 0;
    const tNow = globalTime + ph;

    // Reset default tilts cleanly
    m.body.rotation.x = 0; m.body.rotation.y = 0; m.body.rotation.z = 0;
    m.body.scale.set(1, 1, 1);
    // Keep ground shadow pinned to ground and shrink smoothly with Jump/Glide altitude!
    const shScale = clamp(1 / (1 + airZ * 0.28), 0.32, 1.0);
    if (m.shadow) { m.shadow.position.y = -airZ + 0.03; m.shadow.scale.setScalar(shScale); }
    if (m.blob) { m.blob.position.y = -airZ + 0.04; m.blob.scale.setScalar(shScale); }
    m.armL.rotation.z = 0; m.armR.rotation.z = 0;
    m.armL.rotation.y = 0; m.armR.rotation.y = 0;
    if (m.head) { m.head.rotation.x = 0; m.head.rotation.y = 0; m.head.rotation.z = 0; }

    // Subtle living torso breathing animation!
    if (m.torso) {
      const br = Math.sin(tNow * (isMoving ? 6.5 : 2.6)) * (isMoving ? 0.032 : 0.022);
      m.torso.scale.set(1 + br * 0.7, 1 + br, 1 + br * 0.7);
    }

    if (skillAnimTimer > 0) {
      const p = Math.sin(clamp(skillAnimTimer / 0.48, 0, 1) * Math.PI);
      const prog = 1 - clamp(skillAnimTimer / 0.48, 0, 1);
      m.legL.rotation.x = rideY > 0 ? 0.35 : -0.25 * p;
      m.legR.rotation.x = rideY > 0 ? 0.35 : 0.25 * p;
      if (skillPose === 'sky') {
        m.body.position.y = rideY + 0.38 * p;
        m.body.rotation.x = -0.18 * p;
        m.armL.rotation.x = -2.75 * p; m.armR.rotation.x = -2.75 * p;
        m.armL.rotation.z = -0.55 * p; m.armR.rotation.z = 0.55 * p;
        if (m.head) m.head.rotation.x = -0.35 * p;
      } else if (skillPose === 'thrust') {
        m.body.position.y = rideY + 0.08 * p;
        m.body.rotation.x = 0.28 * p;
        m.armL.rotation.x = -1.45 * p; m.armR.rotation.x = -1.68 * p;
        m.armL.rotation.z = 0.22 * p; m.armR.rotation.z = -0.22 * p;
      } else if (skillPose === 'dash') {
        m.body.position.y = rideY + 0.05;
        m.body.rotation.x = 0.52 * p;
        m.armR.rotation.x = -2.1 + prog * 3.0;
        m.armL.rotation.x = 0.65 * p;
        m.armR.rotation.z = 0.45 * p;
      } else {
        m.body.position.y = rideY + 0.48 * p;
        m.body.rotation.y = prog * Math.PI * 2;
        m.armL.rotation.x = -1.45 * p; m.armR.rotation.x = -1.45 * p;
        m.armL.rotation.z = -1.15 * p; m.armR.rotation.z = 1.15 * p;
      }
      m.capePivot.rotation.x = 0.42 + p * 0.45;
    } else if (airState === 3 && rideY === 0) {
      // Heroic Spinning Plunge Attack Dive!
      m.body.position.y = rideY + 0.08;
      m.body.rotation.x = 0.62;
      m.body.rotation.y = tNow * 16.0;
      m.armR.rotation.x = -2.4; m.armR.rotation.z = 0.2;
      m.armL.rotation.x = 0.55; m.armL.rotation.z = -0.55;
      m.legL.rotation.x = -0.45; m.legR.rotation.x = 0.45;
      m.capePivot.rotation.x = 1.15;
    } else if (airState === 2 && rideY === 0) {
      // Majestic Wing Gliding Soar!
      m.body.position.y = rideY + 0.16 + Math.sin(tNow * 4.2) * 0.06;
      m.body.rotation.x = 0.42;
      m.body.rotation.z = Math.sin(tNow * 2.4) * 0.08;
      m.armL.rotation.x = -0.35; m.armR.rotation.x = -0.35;
      m.armL.rotation.z = -1.18; m.armR.rotation.z = 1.18;
      m.legL.rotation.x = 0.42; m.legR.rotation.x = 0.28;
      if (m.head) m.head.rotation.x = -0.32;
      m.capePivot.rotation.x = 0.35;
    } else if ((airState === 1 || airZ > 0.16) && rideY === 0) {
      // Athletic 3-Phase Mid-Air Jump Pose!
      m.body.position.y = rideY + 0.12;
      m.body.rotation.x = isMoving ? 0.18 : 0.06;
      m.legL.rotation.x = -0.68; m.legR.rotation.x = 0.42;
      m.armL.rotation.x = -0.95; m.armR.rotation.x = -0.75;
      m.armL.rotation.z = -0.52; m.armR.rotation.z = 0.52;
      if (m.head) m.head.rotation.x = -0.14;
      m.capePivot.rotation.x = 0.72;
    } else if (isSwimming && rideY === 0) {
      // Freestyle 3D Swimming Animation!
      const st = isMoving ? walkPhase * 1.15 : tNow * 3.2;
      m.body.position.y = -0.18 + Math.sin(tNow * 3.8) * 0.07;
      m.body.rotation.x = isMoving ? 1.12 : 0.62;
      m.body.rotation.z = isMoving ? Math.sin(st) * 0.22 : 0;
      if (m.head) m.head.rotation.x = isMoving ? -0.78 : -0.35;
      m.armL.rotation.x = isMoving ? (-1.55 + Math.sin(st) * 1.38) : (-0.95 + Math.sin(st) * 0.35);
      m.armR.rotation.x = isMoving ? (-1.55 - Math.sin(st) * 1.38) : (-0.95 - Math.sin(st) * 0.35);
      m.armL.rotation.z = isMoving ? (-0.38 - Math.cos(st) * 0.32) : -0.45;
      m.armR.rotation.z = isMoving ? (0.38 + Math.cos(st) * 0.32) : 0.45;
      const kick = Math.sin(st * 2.2) * (isMoving ? 0.58 : 0.25);
      m.legL.rotation.x = kick;
      m.legR.rotation.x = -kick;
      m.capePivot.rotation.x = 0.08 + Math.sin(st) * 0.12;
    } else if (isDashing) {
      // Aerodynamic Dash Sprint Crouch!
      m.body.position.y = rideY + 0.14;
      m.body.rotation.x = 0.46;
      m.legL.rotation.x = 0.72; m.legR.rotation.x = -0.58;
      m.armL.rotation.x = 0.95; m.armR.rotation.x = 0.95;
      m.armL.rotation.z = -0.38; m.armR.rotation.z = 0.38;
      if (m.head) m.head.rotation.x = -0.34;
      m.capePivot.rotation.x = 0.85;
    } else if (celebT > 0) {
      // Joyful Level-Up / Victory Hop!
      const hop = Math.abs(Math.sin(celebT * Math.PI * 3.5));
      m.body.position.y = rideY + hop * 0.55;
      m.armL.rotation.x = -2.45; m.armR.rotation.x = -2.45;
      m.armL.rotation.z = -0.42 - hop * 0.22; m.armR.rotation.z = 0.42 + hop * 0.22;
      m.legL.rotation.x = -hop * 0.38; m.legR.rotation.x = hop * 0.38;
      if (m.head) m.head.rotation.x = -0.2;
      m.capePivot.rotation.x = 0.32 + hop * 0.35;
    } else {
      m.body.position.y = rideY + (isMoving ? Math.abs(wp) * 0.105 : Math.sin(tNow * 2.6) * 0.035);
      // Landing knee-squash bounce & terrain slope lean!
      if (landSq > 0) {
        const sq = Math.sin(clamp(landSq / 0.22, 0, 1) * Math.PI);
        m.body.scale.set(1 + sq * 0.16, 1 - sq * 0.18, 1 + sq * 0.16);
        m.body.position.y -= sq * 0.12;
      }
      // Forward sprint lean & subtle hill slope pitch!
      m.body.rotation.x = (isMoving ? 0.11 : 0) + slopePitch * 0.55;
      m.body.rotation.z = isMoving ? wp * 0.055 : Math.sin(tNow * 1.6) * 0.018;
      m.legL.rotation.x = rideY > 0 ? 0.35 : wp * 0.68;
      m.legR.rotation.x = rideY > 0 ? 0.35 : -wp * 0.68;
      // Shield-guard subtle poise on left arm & idle gentle arm sway
      m.armL.rotation.x = isMoving ? (-wp * 0.48 - 0.12) : (-0.18 + Math.sin(tNow * 2.2) * 0.06);
      m.armL.rotation.z = isMoving ? -0.06 : -0.1;

      // 3-Hit Distinct Combo Melee Choreography!
      if (swingTimer > 0) {
        const prog = clamp(1 - swingTimer / 0.26, 0, 1);
        const arc = Math.sin(prog * Math.PI);
        if (combo === 1) {
          // Hit 2: Backhand sweeping slash + torso twist!
          m.body.rotation.y = (0.5 - prog) * 0.85;
          m.armR.rotation.x = -1.35 + prog * 2.05;
          m.armR.rotation.z = 0.72 - prog * 1.15;
          m.armL.rotation.x = -0.65 * arc;
        } else if (combo === 2) {
          // Hit 3: Heroic jump-overhead heavy cleave!
          m.body.position.y += arc * 0.26;
          m.body.rotation.x = -0.22 + prog * 0.52;
          m.armR.rotation.x = -2.75 + prog * 3.55;
          m.armR.rotation.z = 0.18;
          m.armL.rotation.x = -0.95 * arc;
        } else {
          // Hit 1: Crisp right-to-left heroic slash!
          m.body.rotation.y = (prog - 0.5) * 0.75;
          m.armR.rotation.x = -1.85 + prog * 2.65;
          m.armR.rotation.z = -0.45 + prog * 0.9;
        }
      } else {
        m.armR.rotation.x = isMoving ? (wp * 0.48 - 0.08) : (-0.12 - Math.sin(tNow * 2.2) * 0.06);
        m.armR.rotation.z = isMoving ? 0.06 : 0.1;
      }

      // Hero hit recoil flinch + shield raise!
      if (hurtT > 0) {
        const fl = Math.sin(clamp(hurtT / 0.25, 0, 1) * Math.PI);
        m.body.rotation.x -= fl * 0.34;
        m.armL.rotation.x = -1.15 * fl;
        if (m.head) m.head.rotation.x = -0.25 * fl;
      } else if (m.head && !isMoving && swingTimer <= 0) {
        // Alive idle head glance & gentle nod!
        m.head.rotation.y = Math.sin(tNow * 0.95) * 0.16;
        m.head.rotation.x = Math.sin(tNow * 1.7) * 0.04;
      }
      m.capePivot.rotation.x = 0.14 + Math.abs(wp) * 0.26 + Math.sin(tNow * 3.1) * 0.04;
    }

    // === REALISTIC WING, CAPE, SCARF, HALO, HAT, SKIRT & WINGED-SHOE ANIMATIONS! ===
    const ca = m.capeAnim;
    if (ca) {
      const intense = (skillAnimTimer > 0 || isDashing || celebT > 0) ? 1 : 0;
      const moveFactor = isDashing ? 1.85 : intense ? 1.55 : isMoving ? 1.0 : 0.38;
      if ((ca.style === 'angel_wings' || ca.style === 'phoenix_wings' || ca.style === 'crystal_wings') && ca.wingL && ca.wingR) {
        // Majestic dual-joint feathered angel / blazing phoenix / crystal prism wing flap (+ wide Wing Glide soar!)
        const isGlide = airState === 2;
        const isPhx = ca.style === 'phoenix_wings';
        const isCry = ca.style === 'crystal_wings';
        const freq = isGlide ? 2.2 : isDashing ? 11.5 : intense ? 9.5 : isMoving ? (isPhx ? 7.2 : 6.2) : (isCry ? 3.4 : 2.7);
        const amp = isGlide ? 0.10 : isDashing ? 0.56 : intense ? 0.62 : isMoving ? 0.42 : (isCry ? 0.18 : 0.22);
        const flap = Math.sin(tNow * freq) * amp;
        const tipLag = Math.sin(tNow * freq - 0.72) * (amp * 0.68);
        const sweepBack = isGlide ? -0.18 : isDashing ? 0.45 : isMoving ? 0.22 : 0.08;
        ca.wingL.rotation.y = (isGlide ? 0.06 : 0.28) + sweepBack + flap;
        ca.wingR.rotation.y = -((isGlide ? 0.06 : 0.28) + sweepBack + flap);
        ca.wingL.rotation.z = (isGlide ? 0.24 : 0) + flap * 0.36;
        ca.wingR.rotation.z = (isGlide ? -0.24 : 0) - flap * 0.36;
        if (ca.tipL && ca.tipR) {
          ca.tipL.rotation.y = tipLag * 0.85;
          ca.tipR.rotation.y = -tipLag * 0.85;
          ca.tipL.rotation.z = tipLag * 0.42;
          ca.tipR.rotation.z = -tipLag * 0.42;
        }
        m.capePivot.rotation.x = isDashing ? 0.22 : 0.04;
      } else if (ca.style === 'jetpack' && ca.jetL && ca.jetR) {
        // Pulsing Sci-Fi / Galaxy Jetpack Thruster Flames!
        const fl = (isDashing ? 1.85 : intense ? 1.65 : isMoving ? 1.2 : 0.55) + Math.sin(tNow * 28) * 0.22;
        ca.jetL.scale.set(1, fl, 1);
        ca.jetR.scale.set(1, fl * (0.94 + Math.cos(tNow * 31) * 0.08), 1);
        m.capePivot.rotation.x = isDashing ? 0.28 : 0.04;
      } else if (ca.style === 'dragon_wings' && ca.wingL && ca.wingR) {
        // Powerful leathery dragon wingbeats with wrist-claw fold/unfold follow-through!
        const freq = isDashing ? 10.5 : intense ? 8.8 : isMoving ? 5.6 : 2.4;
        const amp = isDashing ? 0.58 : intense ? 0.68 : isMoving ? 0.46 : 0.24;
        const flap = Math.sin(tNow * freq) * amp;
        const tipLag = Math.sin(tNow * freq - 0.8) * (amp * 0.72);
        const flare = (swingTimer > 0 || intense) ? 0.26 : 0;
        ca.wingL.rotation.y = 0.24 + flare + flap;
        ca.wingR.rotation.y = -(0.24 + flare + flap);
        ca.wingL.rotation.z = -0.06 + flap * 0.44;
        ca.wingR.rotation.z = 0.06 - flap * 0.44;
        if (ca.tipL && ca.tipR) {
          ca.tipL.rotation.y = tipLag * 0.9;
          ca.tipR.rotation.y = -tipLag * 0.9;
          ca.tipL.rotation.z = tipLag * 0.36;
          ca.tipR.rotation.z = -tipLag * 0.36;
        }
        m.capePivot.rotation.x = isDashing ? 0.2 : 0.04;
      } else if (ca.style === 'fairy_wings' && ca.wingL && ca.wingR) {
        // Rapid luminous butterfly/fairy flutter!
        const freq = isDashing ? 22 : intense ? 19 : isMoving ? 15 : 8.5;
        const amp = isDashing ? 0.65 : intense ? 0.72 : isMoving ? 0.52 : 0.32;
        const flutter = Math.sin(tNow * freq) * amp;
        ca.wingL.rotation.y = 0.38 + flutter;
        ca.wingR.rotation.y = -(0.38 + flutter);
        ca.wingL.rotation.z = flutter * 0.22;
        ca.wingR.rotation.z = -flutter * 0.22;
        m.capePivot.rotation.x = 0.05;
      } else if (ca.style === 'halo_ring' && ca.haloRing) {
        // Rotating divine back halo ring + counter-rotating inner rune + pulsing orbs!
        const spin = (intense ? 3.4 : isMoving ? 1.45 : 0.75) * dt;
        ca.haloRing.rotation.z += spin;
        ca.haloRing.position.y = -0.02 + Math.sin(tNow * 3.2) * 0.07;
        if (ca.haloInner) ca.haloInner.rotation.z -= spin * 1.65;
        if (ca.haloOrbs) {
          for (let i = 0; i < ca.haloOrbs.length; i++) {
            ca.haloOrbs[i].rotation.y += dt * 3.5;
            ca.haloOrbs[i].scale.setScalar(0.88 + Math.sin(tNow * 5 + i) * 0.2);
          }
        }
        m.capePivot.rotation.x = 0;
      } else if (ca.style === 'scarf' && ca.scarfL && ca.scarfR) {
        // Flowing asynchronous twin silk scarf tails!
        const wSpd = isDashing ? 16 : isMoving ? 10 : 3.6;
        const lift = isDashing ? 0.95 : isMoving ? 0.52 : 0.14;
        ca.scarfL.upper.rotation.x = lift + Math.sin(tNow * wSpd) * 0.16 * moveFactor;
        ca.scarfL.lower.rotation.x = 0.14 + Math.sin(tNow * wSpd - 0.9) * 0.26 * moveFactor;
        ca.scarfL.upper.rotation.z = -0.08 + Math.cos(tNow * wSpd * 0.7) * 0.1;
        ca.scarfR.upper.rotation.x = lift + 0.08 + Math.sin(tNow * wSpd + 1.3) * 0.16 * moveFactor;
        ca.scarfR.lower.rotation.x = 0.18 + Math.sin(tNow * wSpd + 0.4) * 0.26 * moveFactor;
        ca.scarfR.upper.rotation.z = 0.08 + Math.cos(tNow * wSpd * 0.7 + 1.1) * 0.1;
        m.capePivot.rotation.x = 0.06;
      } else if (ca.capeUpper && ca.capeLower) {
        // 2-Segment Articulated Flowing Cape Cloth Physics!
        const wSpd = isDashing ? 14 : isMoving ? 9.5 : 3.2;
        const lift = isDashing ? 0.78 : isMoving ? 0.34 : 0.08;
        ca.capeUpper.rotation.x = lift + Math.sin(tNow * wSpd) * 0.08 * moveFactor;
        ca.capeLower.rotation.x = 0.12 + Math.sin(tNow * wSpd - 0.85) * 0.18 * moveFactor;
        ca.capeLower.rotation.z = Math.cos(tNow * wSpd * 0.6) * 0.05 * moveFactor;
      }
    }

    // Animated Hats & Headwear!
    const ha = m.hatAnim;
    if (ha) {
      if (ha.halo) {
        ha.halo.position.y = 0.66 + Math.sin(tNow * 3.4) * 0.055;
        ha.halo.rotation.y += dt * (skillAnimTimer > 0 ? 4.5 : 1.4);
      }
      if (ha.earL && ha.earR) {
        const twitch = Math.sin(tNow * (isMoving ? 11 : 2.8)) * (isMoving ? 0.16 : 0.06);
        const earTwitchR = Math.pow(Math.max(0, Math.sin(tNow * 1.9)), 12) * 0.28;
        ha.earL.rotation.z = twitch;
        ha.earR.rotation.z = -twitch - earTwitchR;
        ha.earL.rotation.x = isMoving ? -0.14 : 0;
        ha.earR.rotation.x = isMoving ? -0.14 : 0;
      }
      if (ha.feather) {
        ha.feather.rotation.x = (isDashing ? -0.35 : isMoving ? -0.15 : 0) + Math.sin(tNow * (isMoving ? 10 : 3.5)) * 0.12;
      }
      if (ha.pom) {
        ha.pom.position.y = 0.54 + Math.abs(wp) * 0.06 + Math.sin(tNow * 4) * 0.015;
      }
      if (ha.gem) {
        const gp = 1 + Math.sin(tNow * 4.5) * 0.12;
        ha.gem.scale.setScalar(gp);
      }
    }
    if (m.bandTail) {
      m.bandTail.rotation.x = -1.1 - (isDashing ? 0.45 : isMoving ? 0.25 : 0) + Math.sin(tNow * (isMoving ? 12 : 4)) * 0.18;
    }
    // Animated Winged Boots mini-wings!
    if (m.shoeWingL && m.shoeWingR) {
      const sf = Math.sin(tNow * (isDashing ? 24 : isMoving ? 16 : 6)) * (isDashing ? 0.6 : isMoving ? 0.42 : 0.16);
      m.shoeWingL.rotation.y = sf;
      m.shoeWingR.rotation.y = -sf;
    }
    // Animated Sarong / Robe Skirt Cloth Sway!
    if (m.skirtPivot) {
      m.skirtPivot.rotation.z = isMoving ? wp * 0.14 : Math.sin(tNow * 2.4) * 0.03;
      m.skirtPivot.rotation.x = isDashing ? 0.28 : isMoving ? Math.abs(wp) * 0.12 : 0;
    }
  }

  function updateVisuals(dt) {
    if (skillAimState.active) updateAimIndicatorMesh();
    const heroBaseH = getSurfaceY(player.x, player.y, !!activeMountVisual);
    if (heroModel) {
      const sc = isDevAccount() ? dev.scale : 1;
      heroModel.root.scale.setScalar(sc);
      const rideY = activeMountVisual ? 1.15 : 0;
      const mountBob = activeMountVisual ? Math.sin(globalTime * 4) * 0.16 + 0.42 : 0;
      heroModel.root.position.set(toX3(player.x), heroBaseH + (player.z || 0) + mountBob, toZ3(player.y));
      heroModel.root.rotation.y = player.yaw;
      if (player.celebrateTimer > 0) player.celebrateTimer = Math.max(0, player.celebrateTimer - dt);
      const heroAir = player.plunging ? 3 : player.gliding ? 2 : (player.z > 0.15 ? 1 : 0);
      applyCharacterPose(heroModel, rideY, player.walking, !!player.swimming && player.z <= 0.1, player.walkPhase, player.swingTimer, player.skillAnimTimer, player.skillPose, dt, {
        dashTimer: player.dashTimer, hurtTimer: player.hurtTimer, combo: player.combo, celebrateTimer: player.celebrateTimer, phaseOff: 0,
        z: player.z || 0, air: heroAir, landSquashTimer: player.landSquashTimer || 0, slopePitch: player.slopePitch || 0,
      });
      updateHeroAura(heroModel, dt, gs.level || 1, getItem(gs.weaponId, gs.customItems), gs.cloak, player.skillAnimTimer, player.skillColor, 0);
      if (orbitBladesMesh && orbitBladesMesh.visible) orbitBladesMesh.rotation.y += dt * 4.5;
      if (activeMountVisual) {
        if (activeMountVisual.wingL) { const fl = Math.sin(globalTime * 7.5) * 0.52; activeMountVisual.wingL.rotation.z = fl; activeMountVisual.wingR.rotation.z = -fl; }
        if (activeMountVisual.tail) activeMountVisual.tail.rotation.y = Math.sin(globalTime * 6) * 0.3;
        if (activeMountVisual.ring) activeMountVisual.ring.rotation.z += dt * 2.4;
      }
    }

    // Animate Hero's Permanent 3D Companion Pet (smooth spring follow + hop/fly/wing flap!)
    if (heroPetVisual) {
      const txP = player.x - Math.sin(player.yaw) * 44 + Math.cos(player.yaw) * 34;
      const tyP = player.y - Math.cos(player.yaw) * 44 - Math.sin(player.yaw) * 34;
      const dPet = Math.hypot(txP - heroPetPos.x, tyP - heroPetPos.y);
      if (dPet > 420) { heroPetPos.x = txP; heroPetPos.y = tyP; }
      else {
        const pf = 1 - Math.exp(-5.6 * dt);
        heroPetPos.x = lerp(heroPetPos.x, txP, pf);
        heroPetPos.y = lerp(heroPetPos.y, tyP, pf);
      }
      const movingPet = dPet > 6;
      heroPetPos.phase += dt * (movingPet ? 11.5 : 4.2);
      const wantYaw = movingPet ? Math.atan2(txP - heroPetPos.x, tyP - heroPetPos.y) : player.yaw;
      let yd = wantYaw - heroPetPos.yaw;
      while (yd > Math.PI) yd -= Math.PI * 2;
      while (yd < -Math.PI) yd += Math.PI * 2;
      heroPetPos.yaw += yd * Math.min(1, dt * 8);
      const petBaseH = getSurfaceY(heroPetPos.x, heroPetPos.y, heroPetVisual.flies || !!activeMountVisual);
      const hoverY = heroPetVisual.flies ? (0.95 + Math.sin(globalTime * 4.4) * 0.24) : (Math.abs(Math.sin(heroPetPos.phase)) * (movingPet ? 0.32 : 0.08));
      heroPetVisual.root.position.set(toX3(heroPetPos.x), petBaseH + (activeMountVisual ? 0.7 : 0), toZ3(heroPetPos.y));
      heroPetVisual.root.rotation.y = heroPetPos.yaw;
      heroPetVisual.body.position.y = hoverY;
      if (heroPetVisual.wingL) {
        const fl = Math.sin(globalTime * 13.5) * 0.58;
        heroPetVisual.wingL.rotation.z = fl;
        heroPetVisual.wingR.rotation.z = -fl;
      }
      if (heroPetVisual.tail) heroPetVisual.tail.rotation.y = Math.sin(globalTime * 8.5) * 0.38;
    }

    for (const e of enemies) {
      const movedDist = Math.hypot(e.x - (e.prevX ?? e.x), e.y - (e.prevY ?? e.y));
      e.prevX = e.x; e.prevY = e.y;
      if (!e.visual.group.visible) continue;
      const m = e.visual;
      if (e.hitTimer > 0) e.hitTimer = Math.max(0, e.hitTimer - dt);
      if (e.atkAnimTimer > 0) e.atkAnimTimer = Math.max(0, e.atkAnimTimer - dt);
      if (e.castAnimTimer > 0) e.castAnimTimer = Math.max(0, e.castAnimTimer - dt);
      const isMoving = movedDist > 0.25;
      e.walkPhase = (e.walkPhase || 0) + dt * (isMoving ? (e.enraged ? 13.5 : 10.5) : 2.8);
      const wp = Math.sin(e.walkPhase);

      // Melee lunge & skill-specific boss cast poses!
      const atkProg = e.atkAnimTimer > 0 ? Math.sin((e.atkAnimTimer / (e.spec.isBoss ? 0.38 : 0.28)) * Math.PI) : 0;
      const castNorm = e.castAnimTimer > 0 ? (1 - clamp(e.castAnimTimer / 0.9, 0, 1)) : 0;
      const castProg = e.castAnimTimer > 0 ? Math.sin(castNorm * Math.PI) : 0;
      const pat = e.castPattern || 'pillar_barrage';
      const lungeDist = atkProg * (e.spec.isBoss ? 0.85 : 0.42) + (pat === 'charge_rush' ? castProg * 1.1 : 0);
      const eBaseH = getSurfaceY(e.x, e.y, !!e.spec.isBoss);
      const slimeHop = m.isSlime ? Math.abs(Math.sin(e.walkPhase * (isMoving ? 0.8 : 0.55))) * (isMoving ? 0.65 : 0.25) : 0;
      const bob = slimeHop || (Math.abs(wp) * (isMoving ? (e.spec.isBoss ? 0.24 : 0.14) : (e.spec.isBoss ? 0.12 : 0.05)));
      const castLift = pat === 'shockwave_slam'
        ? (castNorm < 0.55 ? Math.sin((castNorm / 0.55) * Math.PI * 0.5) * 1.45 : Math.max(0, (1 - (castNorm - 0.55) / 0.25)) * 1.45)
        : pat === 'charge_rush' ? 0.1 : castProg * (e.spec.isBoss ? 0.78 : 0.25);
      m.group.position.set(
        toX3(e.x) + Math.sin(e.yaw) * lungeDist,
        eBaseH + bob + castLift,
        toZ3(e.y) + Math.cos(e.yaw) * lungeDist
      );
      m.group.rotation.y = e.yaw;

      // Body tilt, slime bounce, hit squash/recoil & enraged pulse!
      const hitSquash = e.hitTimer > 0 ? Math.sin((e.hitTimer / 0.16) * Math.PI) * 0.22 : 0;
      const slimeSq = m.isSlime ? Math.cos(e.walkPhase * (isMoving ? 1.6 : 1.1)) * 0.12 : 0;
      const enrPulse = (e.enraged ? 1 + Math.sin(globalTime * 10) * 0.05 : 1) + castProg * 0.09;
      m.group.scale.set((1 + hitSquash + slimeSq) * enrPulse, (1 - hitSquash * 0.75 - slimeSq) * enrPulse, (1 + hitSquash + slimeSq) * enrPulse);
      if (m.body) {
        m.body.rotation.y = (castProg > 0.02 && (pat === 'nova_burst' || pat === 'vortex_poison')) ? castNorm * Math.PI * 2 : 0;
        const castPitch = pat === 'charge_rush' ? 0.55 * castProg
          : pat === 'cone_volley' ? 0.32 * castProg
          : pat === 'shockwave_slam' ? (castNorm < 0.55 ? -0.35 * castProg : 0.52 * castProg)
          : -0.22 * castProg;
        m.body.rotation.x = atkProg * 0.32 + castPitch + (isMoving ? 0.08 : 0);
        m.body.rotation.z = isMoving ? wp * 0.07 : Math.sin(globalTime * 2.2 + e.phase) * 0.03;
      }
      // Animated legs (humanoid & quadruped stride)
      const stride = isMoving ? wp * 0.72 : Math.sin(globalTime * 2 + e.phase) * 0.06;
      if (m.legL) m.legL.rotation.x = stride;
      if (m.legR) m.legR.rotation.x = -stride;
      if (m.legBL) m.legBL.rotation.x = -stride;
      if (m.legBR) m.legBR.rotation.x = stride;
      // Skill-specific boss arm poses (sky summon, leap-slam, nova spread, cone thrust, charge rush!)
      if (m.armL && m.armR) {
        if (castProg > 0.02) {
          if (pat === 'shockwave_slam') {
            const slamX = castNorm < 0.55 ? -2.85 : (-2.85 + Math.min(1, (castNorm - 0.55) / 0.25) * 3.7);
            m.armL.rotation.x = slamX; m.armR.rotation.x = slamX;
            m.armL.rotation.z = -0.2; m.armR.rotation.z = 0.2;
          } else if (pat === 'nova_burst' || pat === 'vortex_poison') {
            m.armL.rotation.x = -1.4 * castProg; m.armR.rotation.x = -1.4 * castProg;
            m.armL.rotation.z = -1.2 * castProg; m.armR.rotation.z = 1.2 * castProg;
          } else if (pat === 'cone_volley') {
            m.armL.rotation.x = -1.65 * castProg; m.armR.rotation.x = -1.65 * castProg;
            m.armL.rotation.z = 0.25 * castProg; m.armR.rotation.z = -0.25 * castProg;
          } else if (pat === 'charge_rush') {
            m.armL.rotation.x = 0.75 * castProg; m.armR.rotation.x = -1.8 * castProg;
            m.armL.rotation.z = -0.45 * castProg; m.armR.rotation.z = 0.45 * castProg;
          } else {
            m.armL.rotation.x = -2.65 * castProg; m.armR.rotation.x = -2.65 * castProg;
            m.armL.rotation.z = -0.5 * castProg; m.armR.rotation.z = 0.5 * castProg;
          }
        } else if (atkProg > 0.02) {
          const swing = -2.1 + (1 - e.atkAnimTimer / (e.spec.isBoss ? 0.38 : 0.28)) * 3.1;
          m.armR.rotation.x = swing;
          m.armL.rotation.x = -0.6 * atkProg;
          m.armL.rotation.z = 0; m.armR.rotation.z = 0;
        } else {
          m.armL.rotation.x = -stride * 0.72 - 0.12;
          m.armR.rotation.x = stride * 0.72 - 0.18;
          m.armL.rotation.z = Math.sin(globalTime * 3 + e.phase) * 0.08;
          m.armR.rotation.z = -Math.sin(globalTime * 3 + e.phase) * 0.08;
        }
      }
      if (m.head) {
        m.head.rotation.x = atkProg * 0.28 - castProg * 0.25 + Math.sin(globalTime * 3.2 + e.phase) * 0.06;
        m.head.rotation.y = Math.sin(globalTime * 1.9 + e.phase) * 0.12;
      }
      if (m.tail) {
        m.tail.rotation.y = Math.sin(globalTime * (isMoving ? 10 : 4.5) + e.phase) * 0.35;
        m.tail.rotation.x = atkProg * 0.45;
      }
      if (m.ring) m.ring.rotation.z += dt * (castProg > 0 ? 6.5 : e.enraged ? 3.5 : 1.6);
      if (m.extraSpin) m.extraSpin.rotation.y += dt * (castProg > 0 ? 7.0 : e.enraged ? 3.8 : 2.0);
      if (m.wingL) { const fl = Math.sin(globalTime * (e.enraged || castProg > 0 ? 10.5 : isMoving ? 8 : 5.5) + e.phase) * 0.54; m.wingL.rotation.z = fl; m.wingR.rotation.z = -fl; }
    }

    // Enemy death collapse animation (matches 2D die corpse fade!)
    for (let i = dyingEnemies.length - 1; i >= 0; i--) {
      const de = dyingEnemies[i];
      de.life -= dt;
      const t = 1 - Math.max(0, de.life / de.maxLife);
      de.group.rotation.x = t * (Math.PI / 2);
      de.group.position.y = de.baseY - t * 0.35;
      de.group.scale.setScalar(Math.max(0.01, de.baseS * (1 - t * 0.85)));
      if (de.life <= 0) {
        entityGroup.remove(de.group);
        dyingEnemies.splice(i, 1);
      }
    }

    const peerLerp = 1 - Math.exp(-14 * dt);
    const peerYawLerp = 1 - Math.exp(-16 * dt);
    for (const pr of peers.values()) {
      const d = pr.data, m = pr.model;
      const tx = d.x || 0, ty = d.y || 0;
      const oldX = pr.curX, oldY = pr.curY;
      pr.curX = lerp(pr.curX, tx, peerLerp);
      pr.curY = lerp(pr.curY, ty, peerLerp);
      const movedDist = Math.hypot(pr.curX - oldX, pr.curY - oldY);
      const isMoving = !!d.walking || movedDist > 0.35;

      const pBaseH = getSurfaceY(pr.curX, pr.curY, !!pr.mountVisual);
      pr.curZ = lerp(pr.curZ ?? 0, d.z || 0, peerLerp);
      const rideY = pr.mountVisual ? 1.15 : 0;
      m.root.position.set(toX3(pr.curX), pBaseH + pr.curZ + (pr.mountVisual ? Math.sin(globalTime * 4 + pr.walkPhase * 0.2) * 0.16 + 0.42 : 0), toZ3(pr.curY));

      // Smooth yaw interpolation
      let targetYaw = Number.isFinite(d.angle) ? d.angle : pr.curYaw;
      if (movedDist > 0.8 && !Number.isFinite(d.angle)) targetYaw = Math.atan2(pr.curX - oldX, pr.curY - oldY);
      let yDiff = targetYaw - pr.curYaw;
      while (yDiff > Math.PI) yDiff -= Math.PI * 2;
      while (yDiff < -Math.PI) yDiff += Math.PI * 2;
      pr.curYaw += yDiff * peerYawLerp;
      m.root.rotation.y = pr.curYaw;
      m.root.scale.setScalar(clamp(d.scale || 1, 0.5, 3));

      // Full character limb, swimming, skill-specific cast pose, aura & mount animations!
      if (isMoving) pr.walkPhase += dt * Math.min(18, 9.5 + (movedDist / Math.max(0.008, dt)) * 0.015);
      if (pr.swingTimer > 0) pr.swingTimer = Math.max(0, pr.swingTimer - dt);
      if (pr.skillAnimTimer > 0) pr.skillAnimTimer = Math.max(0, pr.skillAnimTimer - dt);
      if (pr.shieldTimer > 0) {
        pr.shieldTimer = Math.max(0, pr.shieldTimer - dt);
        if (m.shieldDome) m.shieldDome.visible = pr.shieldTimer > 0;
      }
      const pTile = world.getTile(Math.floor(pr.curX / TILE), Math.floor(pr.curY / TILE));
      const peerSwim = world.isWaterTile(pTile) && !pr.mountVisual && (pr.curZ || 0) <= 0.1;
      applyCharacterPose(m, rideY, isMoving, peerSwim, pr.walkPhase, pr.swingTimer, pr.skillAnimTimer, pr.skillPose, dt, {
        phaseOff: (pr.data.id || 1) * 1.37,
        z: pr.curZ || 0,
        air: d.air || (pr.curZ > 0.18 ? 1 : 0),
      });
      updateHeroAura(m, dt, d.lvl || 1, getItem(pr.weaponId), d.color, pr.skillAnimTimer, pr.skillColor, pr.walkPhase * 0.5);
      if (pr.mountVisual) {
        if (pr.mountVisual.wingL) { const fl = Math.sin(globalTime * 7.5) * 0.52; pr.mountVisual.wingL.rotation.z = fl; pr.mountVisual.wingR.rotation.z = -fl; }
        if (pr.mountVisual.tail) pr.mountVisual.tail.rotation.y = Math.sin(globalTime * 6) * 0.3;
        if (pr.mountVisual.ring) pr.mountVisual.ring.rotation.z += dt * 2.4;
      }
      if (pr.petVisual) {
        const txP = pr.curX - Math.sin(pr.curYaw) * 44 + Math.cos(pr.curYaw) * 34;
        const tyP = pr.curY - Math.cos(pr.curYaw) * 44 - Math.sin(pr.curYaw) * 34;
        const pf = 1 - Math.exp(-5.4 * dt);
        pr.petX = lerp(pr.petX ?? txP, txP, pf);
        pr.petY = lerp(pr.petY ?? tyP, tyP, pf);
        const pH = getSurfaceY(pr.petX, pr.petY, pr.petVisual.flies || !!pr.mountVisual);
        const hov = pr.petVisual.flies ? (0.95 + Math.sin(globalTime * 4.4 + (pr.data.id || 1)) * 0.22) : Math.abs(Math.sin(pr.walkPhase * 1.1)) * (isMoving ? 0.28 : 0.06);
        pr.petVisual.root.position.set(toX3(pr.petX), pH + (pr.mountVisual ? 0.7 : 0), toZ3(pr.petY));
        pr.petVisual.root.rotation.y = pr.curYaw;
        pr.petVisual.body.position.y = hov;
        if (pr.petVisual.wingL) { const fl = Math.sin(globalTime * 13 + (pr.data.id || 1)) * 0.55; pr.petVisual.wingL.rotation.z = fl; pr.petVisual.wingR.rotation.z = -fl; }
        if (pr.petVisual.tail) pr.petVisual.tail.rotation.y = Math.sin(globalTime * 8 + (pr.data.id || 1)) * 0.35;
      }
    }

    for (const sv of shrineVisuals) if (sv.visual.group.visible) { sv.visual.crystal.rotation.y += dt * 1.2; sv.visual.ring.rotation.z += dt * 0.8; }
    for (const av of altarVisuals) if (av.visual.group.visible) { av.visual.orb.rotation.y += dt * 1.8; }
    for (const cv of campVisuals) if (cv.visual.group.visible) { cv.visual.flame.scale.setScalar(0.9 + Math.sin(globalTime * 14 + cv.data.x) * 0.14); }
    for (const nv of npcVisuals) if (nv.visual.root.visible) {
      const v = nv.visual;
      const dToPlayer = dist(player.x, player.y, nv.data.x, nv.data.y);
      if (nv.roamR > 0) {
        if (dToPlayer < 130) {
          // Politely pause & turn to face the player when nearby!
          nv.moving = false;
          const faceP = Math.atan2(player.x - nv.data.x, player.y - nv.data.y);
          let yd = faceP - nv.yaw;
          while (yd > Math.PI) yd -= Math.PI * 2;
          while (yd < -Math.PI) yd += Math.PI * 2;
          nv.yaw += yd * Math.min(1, dt * 6);
        } else if (nv.moving) {
          const dx = nv.targetX - nv.data.x, dy = nv.targetY - nv.data.y;
          const dT = Math.hypot(dx, dy);
          if (dT < 14) {
            nv.moving = false;
            nv.waitTimer = 2.6 + Math.random() * 4.4;
          } else {
            const spd = nv.roamR > 120 ? 54 : 38;
            const prevX = nv.data.x, prevY = nv.data.y;
            moveWithCollisions(nv.data, (dx / dT) * spd * dt, (dy / dT) * spd * dt, 13, false);
            const moved = Math.hypot(nv.data.x - prevX, nv.data.y - prevY);
            if (moved < 0.25 * spd * dt) {
              // Hit a fence/house corner -> gently pause & pick another stroll spot next
              nv.moving = false;
              nv.waitTimer = 1.4 + Math.random() * 2.0;
            } else {
              const wantYaw = Math.atan2(dx, dy);
              let yd = wantYaw - nv.yaw;
              while (yd > Math.PI) yd -= Math.PI * 2;
              while (yd < -Math.PI) yd += Math.PI * 2;
              nv.yaw += yd * Math.min(1, dt * 7);
              nv.walkPhase += dt * 7.8;
            }
          }
        } else {
          nv.waitTimer -= dt;
          if (nv.waitTimer <= 0) {
            const ang = Math.random() * Math.PI * 2;
            const rr = (0.3 + Math.random() * 0.7) * nv.roamR;
            nv.targetX = clamp(nv.homeX + Math.cos(ang) * rr, 192, WORLD_W - 192);
            nv.targetY = clamp(nv.homeY + Math.sin(ang) * rr, 192, WORLD_H - 192);
            nv.moving = true;
          }
        }
        v.root.position.set(toX3(nv.data.x), getTerrainHeight(nv.data.x, nv.data.y), toZ3(nv.data.y));
        v.root.rotation.y = nv.yaw;
      }
      if (v.marker) {
        v.marker.rotation.y += dt * 2.2;
        v.marker.position.y = 2.08 + Math.sin(globalTime * 3.5 + nv.data.x) * 0.08;
      }
      const stride = nv.moving ? Math.sin(nv.walkPhase) * 0.62 : 0;
      if (v.legL) v.legL.rotation.x = stride;
      if (v.legR) v.legR.rotation.x = -stride;
      if (v.body) v.body.position.y = nv.moving ? Math.abs(Math.sin(nv.walkPhase)) * 0.08 : Math.sin(globalTime * 2.4 + nv.homeX) * 0.03;
      if (v.head) v.head.rotation.y = nv.moving ? Math.sin(nv.walkPhase * 0.5) * 0.08 : Math.sin(globalTime * 1.1 + nv.homeX) * 0.28;
      if (v.armL) v.armL.rotation.x = nv.moving ? -stride * 0.75 : 0;
      if (v.armR) {
        if (nv.moving) v.armR.rotation.x = stride * 0.75;
        else if (v.id === 'smith') v.armR.rotation.x = -0.65 + Math.abs(Math.sin(globalTime * 5.2)) * -0.95;
        else if (v.id === 'elder') v.armR.rotation.x = -0.25 + Math.sin(globalTime * 2.0) * 0.14;
        else v.armR.rotation.x = Math.sin(globalTime * 2.5 + nv.homeY) * 0.15;
      }
      if (v.capeAnim && v.capeAnim.capeLower) v.capeAnim.capeLower.rotation.x = (nv.moving ? 0.24 : 0.08) + Math.sin(globalTime * (nv.moving ? 7 : 2.8) + nv.homeX) * 0.08;
    }
    // Flowing downhill river UV animation + Root-Anchored GPU Wind Sway + Animated Landmarks!
    riverTex.offset.y -= dt * 0.52;
    foliageWindUniform.value = (gfxKey === 'med' || gfxKey === 'high') ? globalTime : 0;
    for (const ch of loadedChunks.values()) {
      for (const mp of ch.animatedProps) {
        if (mp.userData.ring) mp.userData.ring.rotation.y += dt * 0.8;
        if (mp.userData.wheel) {
          mp.userData.wheel.rotation.x += dt * 1.65;
          if (mp.userData.splash) {
            const sp = 0.85 + Math.sin(globalTime * 8.5) * 0.22;
            mp.userData.splash.scale.set(sp, sp, 1);
          }
        }
        if (mp.userData.bannerCloth) {
          mp.userData.bannerCloth.rotation.y = Math.sin(globalTime * 4.4 + mp.position.x) * 0.34;
          mp.userData.bannerCloth.rotation.z = Math.cos(globalTime * 3.1 + mp.position.z) * 0.09;
        }
      }
    }
    for (let wi = 0; wi < waterfallVisuals.length; wi++) {
      const wv = waterfallVisuals[wi];
      if (!wv.obj.visible || !wv.wf) continue;
      wv.wf.tex.offset.y += dt * 1.45;
      const fp = 0.92 + Math.sin(globalTime * 9.5 + wi) * 0.14;
      wv.wf.botFoam.scale.set(1.25 * fp, 0.65 * fp, 1);
      if (wv.wf.mist) wv.wf.mist.material.opacity = 0.38 + Math.sin(globalTime * 5.2 + wi) * 0.12;
    }

    // Animate chopping shake on hit trees/rocks
    if (shakingProps.size > 0) {
      for (const p of [...shakingProps]) {
        p.shake -= dt;
        if (p.shake <= 0) { p.shake = 0; shakingProps.delete(p); updatePropInstanceMatrix(p, 0); }
        else updatePropInstanceMatrix(p, p.shake / 0.24);
      }
    }

    for (let i = fxList.length - 1; i >= 0; i--) {
      const fx = fxList[i]; fx.life -= dt;
      const t = 1 - Math.max(0, fx.life / fx.maxLife);
      if (fx.kind === 'ring') { fx.mesh.scale.setScalar(fx.baseS * (0.35 + t * 0.85)); fx.mesh.material.opacity = (1 - t) * 0.78; }
      else if (fx.kind === 'slash') { fx.mesh.rotation.y = fx.baseYaw + fx.dir * (-0.65 + t * 1.45); fx.mesh.scale.setScalar(fx.baseS * (0.85 + t * 0.32)); fx.mesh.material.opacity = (1 - t) * 0.9; }
      else if (fx.kind === 'beam') { const w = fx.baseW * (1 - t * 0.75); fx.mesh.scale.set(w, w, fx.len); fx.mesh.material.opacity = (1 - t) * 0.88; }
      else if (fx.kind === 'fade') { fx.mesh.material.opacity = (1 - t) * 0.52; }
      else if (fx.kind === 'pillar') { fx.mesh.scale.set(fx.baseS * (1 - t * 0.3), 1 + t * 0.4, fx.baseS * (1 - t * 0.3)); fx.mesh.material.opacity = (1 - t) * 0.6; }
      else if (fx.kind === 'pt') { fx.mesh.position.x += fx.vx * dt; fx.mesh.position.y += fx.vy * dt; fx.vy -= 14 * dt; fx.mesh.position.z += fx.vz * dt; }
      if (fx.life <= 0) {
        fxGroup.remove(fx.mesh);
        if (!fx.sharedMat && fx.mesh.material) releaseFxMat(fx.mesh.material);
        fxList.splice(i, 1);
      }
    }

    const px = toX3(player.x), pz = toZ3(player.y);
    if (showcaseMode) {
      // Live 3D Showcase Camera: zooms close in front of Hero so player sees real 3D wings/costumes/weapons!
      const isMobile = window.innerWidth < 760;
      const dist3 = isMobile ? 4.8 : 4.5;
      const yaw = showcaseYaw;
      const cx = px + Math.sin(yaw) * dist3;
      const cz = pz + Math.cos(yaw) * dist3;
      const cy = heroBaseH + (isMobile ? 1.85 : 1.55);
      // Offset lookAt so Hero sits cleanly in the open half beside/above the docked Wardrobe/Bag sheet!
      const rgtX = Math.cos(yaw), rgtZ = -Math.sin(yaw);
      const sideShift = isMobile ? 0 : 1.05;
      const vertShift = isMobile ? -0.58 : 0;
      camera.position.lerp(_v3.set(cx + rgtX * sideShift, cy, cz + rgtZ * sideShift), Math.min(1, dt * 8));
      camera.lookAt(px + rgtX * sideShift, heroBaseH + 1.18 + vertShift, pz + rgtZ * sideShift);
    } else {
      // Dynamic Camera Framing: pulls back slightly for giant Boss battles & Flying Mounts, cozier in Village!
      const nearBossCam = enemies.some(e => e.spec.isBoss && dist(player.x, player.y, e.x, e.y) < 880);
      const targetMult = nearBossCam ? 1.22 : activeMountVisual ? 1.18 : currentBiome === 'village' ? 0.92 : 1.0;
      dynCamMult = lerp(dynCamMult, targetMult, Math.min(1, dt * 2.4));
      const camDist = (17.5 * dynCamMult) / viewZoom;
      const hDist = Math.cos(camPitch) * camDist, vDist = Math.sin(camPitch) * camDist;
      const sx = camShake > 0 ? (Math.random() - 0.5) * camShake * 1.4 : 0;
      const sz = camShake > 0 ? (Math.random() - 0.5) * camShake * 1.4 : 0;
      camShake = Math.max(0, camShake - dt * 1.6);
      const camX = px + Math.sin(camYaw) * hDist + sx;
      const camZ = pz + Math.cos(camYaw) * hDist + sz;
      const targetCamFocusY = heroBaseH + (player.z || 0) * 0.65;
      if (!Number.isFinite(player._camY)) player._camY = targetCamFocusY;
      player._camY = lerp(player._camY, targetCamFocusY, 1 - Math.exp(-10 * dt));
      const camGround = Math.max(
        getTerrainHeight(fromX3(camX), fromZ3(camZ)),
        getTerrainHeight(fromX3((px + camX) * 0.5), fromZ3((pz + camZ) * 0.5)),
        -0.15
      );
      const camY = Math.max(player._camY + vDist + 1.45, camGround + 1.15);
      camera.position.set(camX, camY, camZ);
      camera.lookAt(px, player._camY + 1.38, pz);
    }
    if (gfx.shadows) {
      sunLight.position.set(px + sunDirX * 56, heroBaseH + sunDirY * 56, pz + sunDirZ * 56);
      sunLight.target.position.set(px, heroBaseH, pz);
    }
  }

  function getHudSnapshot() {
    const st = calcStats();
    const nearBoss = enemies.find(e => e.spec.isBoss && dist(player.x, player.y, e.x, e.y) < 920) || null;
    const canInteract =
      npcVisuals.some(n => dist(player.x, player.y, n.data.x, n.data.y) < 165) ||
      chestVisuals.some(c => !c.data.opened && dist(player.x, player.y, c.data.x, c.data.y) < 145) ||
      shrineVisuals.some(s => !gs.shrines[s.data.id] && dist(player.x, player.y, s.data.x, s.data.y) < 185) ||
      altarVisuals.some(a => dist(player.x, player.y, a.data.x, a.data.y) < 195);
    const wsState = wsReady() ? 'online' : (ws && ws.readyState === WebSocket.CONNECTING ? 'connecting' : 'offline');
    const totalMins = Math.floor(((dayPhase % 1) + 1) % 1 * 1440);
    const hh = String(Math.floor(totalMins / 60)).padStart(2, '0');
    const mm = String(totalMins % 60).padStart(2, '0');
    const isNight = totalMins < 360 || totalMins >= 1110;
    return {
      name: gs.name, level: gs.level, xp: gs.xp, xpNeed: st.xpNeed,
      hp: Math.round(player.hp), maxHp: st.maxHp, stamina: Math.round(player.stamina), maxStamina: player.maxStamina,
      oxygen: Math.round(player.oxygen), swimming: !!player.swimming,
      poisonTimer: player.poisonTimer || 0, slowTimer: player.slowTimer || 0,
      shieldTimer: player.shieldTimer || 0, shieldHp: Math.round(player.shieldHp || 0), orbitTimer: player.orbitTimer || 0,
      coins: gs.coins, ore: gs.ore, wood: gs.wood || 0, potions: gs.potions, elixirs: gs.elixirs || 0, biome: BIOME_NAMES[currentBiome] || currentBiome,
      mount: gs.activeMount ? MOUNTS[gs.activeMount] : null,
      pet: gs.activePet ? PETS[gs.activePet] : null,
      timeStr: `${hh}:${mm}`, isNight,
      tileX: clamp(Math.floor(player.x / TILE), 0, MAP_W - 1),
      tileY: clamp(Math.floor(player.y / TILE), 0, MAP_H - 1),
      skillCds: [...player.skillCds], spellSlots: [...gs.spellSlots], healCd: player.healCd,
      online: onlineCount, wsState, muted: audio.muted, fps: fpsVal, gfxKey,
      peersList: getAllPeersList(),
      nearBoss: nearBoss ? (() => {
        const skId = BOSS_SKILL_BY_TYPE[nearBoss.type] || nearBoss.spec.dropSkill;
        const wId = BOSS_WEAPON_DROP[nearBoss.type];
        return {
          label: nearBoss.spec.label, level: nearBoss.level,
          hp: Math.max(0, nearBoss.hp), maxHp: nearBoss.maxHp,
          enraged: !!nearBoss.enraged,
          castLabel: nearBoss.castLabelTimer > 0 ? nearBoss.castLabel : '',
          dropSkill: skId && SPELLS[skId] ? SPELLS[skId].name : '',
          dropWeapon: wId && ITEMS[wId] ? ITEMS[wId].name : '',
        };
      })() : null,
      canInteract, isDev: isDevAccount(), stats: st,
    };
  }

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    applyRendererDpr(true);
    fxOverlay.width = window.innerWidth; fxOverlay.height = window.innerHeight;
  });

  resolveCollisions(player, PLAYER_R, false);
  worldVisualsReady = true;
  applyHouseShadowFlags();
  scheduleChunks(true);
  updateVisibilityCulling();
  requestAnimationFrame(frame);

  return {
    D, world, getState: () => gs, getPlayer: () => player, getDev: () => dev, isDevAccount, calcStats,
    getTerrainHeight, resolveCollisions, moveWithCollisions,
    getMapPeers: () => getAllPeersList(),
    getStructures: () => [...structMeshes.values()].map(v => v.data),
    renderFullMap, setCompass: (t) => { compassTarget = t; },
    setGfxPreset: (k) => { applyGfxPreset(k); scheduleChunks(true); prewarmSceneShaders(true); },
    getTodMode: () => todMode,
    setTodMode: (m) => { if (['auto', 'day', 'sunset', 'night'].includes(m)) { todMode = m; localStorage.setItem(TOD_KEY, m); } },
    startGame(name, cloak, room = 'PUBLIK') {
      audio.unlock(); if (name) gs.name = name; if (cloak) gs.cloak = cloak;
      resolveCollisions(player, PLAYER_R, false);
      camYaw = wrapAngle(player.yaw + Math.PI);
      prevFrameCamYaw = camYaw; prevFrameCamPitch = camPitch;
      camManualHold = 0; camTurningTimer = 0; camDeferAccum = 0; deferHeavyWork = false;
      motionDprMult = 1.0; motionDrsHold = 0; applyRendererDpr();
      started = true; paused = false; rebuildHeroVisual(); scheduleChunks(true); prewarmSceneShaders();
      connectWs(room); saveProgress(!!authToken);
    },
    async startGameAsync(name, cloak, room = 'PUBLIK', onProgress = null) {
      startingUp = true;
      const report = (pct, msg) => { if (typeof onProgress === 'function') onProgress(pct, msg); };
      const nextFrame = () => new Promise(r => requestAnimationFrame(r));
      try {
      audio.unlock();
      if (name) gs.name = name;
      if (cloak) gs.cloak = cloak;
      report(18, 'Menyiapkan karakter & perlengkapan 3D...');
      await nextFrame();
      resolveCollisions(player, PLAYER_R, false);
      rebuildHeroVisual();
      camYaw = wrapAngle(player.yaw + Math.PI);
      prevFrameCamYaw = camYaw; prevFrameCamPitch = camPitch;
      camManualHold = 0; camTurningTimer = 0; camDeferAccum = 0; deferHeavyWork = false;
      motionDprMult = 1.0; motionDrsHold = 0; applyRendererDpr(true);

      report(32, 'Membangun terrain, pohon & bangunan sekitar...');
      lastChunkKey = '';
      scheduleChunks(true);
      await nextFrame();
      const totalQ = Math.max(1, chunkQueue.length);
      let built = 0;
      while (chunkQueue.length > 0) {
        // Build up to 2 chunks per frame so loading bar animates smoothly without freezing browser
        for (let step = 0; step < 2 && chunkQueue.length > 0; step++) {
          processChunkBudget();
          built++;
        }
        const pct = Math.min(72, 32 + Math.round((built / totalQ) * 40));
        report(pct, `Membangun area sekitar (${Math.min(built, totalQ)}/${totalQ})...`);
        await nextFrame();
      }

      report(78, 'Mengompilasi shader 3D & pencahayaan...');
      await nextFrame();
      prewarmSceneShaders(true);

      // Hidden 360-degree GPU warm-up behind the loading screen so textures & pipelines in ALL 4 directions upload to VRAM now!
      const baseYaw = wrapAngle(player.yaw + Math.PI);
      const warmAngles = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];
      for (let i = 0; i < warmAngles.length; i++) {
        report(82 + i * 4, `Memanaskan kamera 360° (${(i + 1) * 90}°)...`);
        camYaw = wrapAngle(baseYaw + warmAngles[i]);
        updateVisuals(0.016);
        if (gfx.shadows && i === 0) renderer.shadowMap.needsUpdate = true;
        renderer.render(scene, camera);
        await nextFrame();
      }
      camYaw = baseYaw;
      prevFrameCamYaw = camYaw; prevFrameCamPitch = camPitch;
      updateVisuals(0.016);
      if (gfx.shadows) renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, camera);

      report(100, 'Siap berpetualang!');
      started = true; paused = false;
      connectWs(room); saveProgress(!!authToken);
      } finally {
        startingUp = false;
      }
    },
    setPaused: (v) => { paused = v; },
    setShowcaseMode: (on) => {
      showcaseMode = !!on;
      if (showcaseMode) showcaseYaw = player.yaw;
    },
    rotateShowcase: (delta) => { showcaseYaw += delta; },
    sellItem: (id) => {
      const qty = (gs.bag && gs.bag[id]) || 0;
      const it = getItem(id, gs.customItems);
      if (!it || qty <= 0) return false;
      const isEq = gs.weaponId === id || gs.armorId === id || gs.shieldId === id || gs.accessoryId === id;
      if (isEq && qty <= 1) { ui.toast('Tidak bisa menjual perlengkapan yang sedang dipakai!'); return false; }
      const price = Math.max(10, Math.round(it.sell || ((it.atk || 0) * 1.5 + (it.def || 0) * 2 + (it.hp || 0) * 0.25 + 15)));
      gs.bag[id] = qty - 1;
      if (gs.bag[id] <= 0) delete gs.bag[id];
      gs.coins = (gs.coins || 0) + price;
      audio.playSfx('coin', 0.52, 0.06);
      saveProgress(true);
      ui.toast(`Terjual ${it.name} (+${price} Koin)`);
      return price;
    },
    setJoy: (active, dx, dy) => { joy.active = active; joy.dx = dx; joy.dy = dy; },
    doAttack, doDash, doPotion, doInteract, castSkillSlot, setSkillAim, releaseSkillAim, clearSkillAim, summonAlly, toggleBuildMode,
    setBuildType: (t) => { buildType = t; },
    BGM_CATALOG,
    getBgmState: () => ({ mode: bgmMode, defaultBgm, vol: audio.bgmTargetVol, muted: audio.muted, current: audio.track }),
    setBgmMode: (m) => {
      bgmMode = m; localStorage.setItem(BGM_KEY, m);
      audio.unlock();
      if (m === 'auto') audio.setTrack(defaultBgm || 'heroic_quest');
      else audio.setTrack(m);
      saveProgress(!!authToken);
    },
    setDefaultBgm: (id) => {
      if (!BGM_FILE_MAP[id]) return;
      defaultBgm = id; localStorage.setItem(DEFAULT_BGM_KEY, id);
      audio.unlock();
      if (bgmMode === 'auto') audio.setTrack(id);
      saveProgress(!!authToken);
    },
    setBgmVolume: (v) => { audio.unlock(); audio.setBgmVolume(v); },
    previewBgm: (id) => { audio.unlock(); audio.setTrack(id); },
    setZoom: (z) => { viewZoom = clamp(z, 0.65, 1.55); localStorage.setItem(ZOOM_KEY, String(viewZoom)); },
    getCamFollow: () => camAutoFollow,
    setCamFollow: (on) => {
      camAutoFollow = !!on;
      localStorage.setItem(CAM_FOLLOW_KEY, camAutoFollow ? 'on' : 'off');
      if (camAutoFollow) camManualHold = 0;
    },
    getMotionDrs: () => motionDrsEnabled,
    setMotionDrs: (on) => {
      motionDrsEnabled = !!on;
      localStorage.setItem(MOTION_DRS_KEY, motionDrsEnabled ? 'on' : 'off');
      if (!motionDrsEnabled && motionDprMult !== 1.0) {
        motionDprMult = 1.0; motionDrsHold = 0; applyRendererDpr(true);
      }
    },
    setMuted: (m) => audio.setMuted(m),
    equipItem: (id) => {
      const it = getItem(id, gs.customItems); if (!it) return;
      if (it.slot === 'weapon') gs.weaponId = id;
      else if (it.slot === 'armor') gs.armorId = id;
      else if (it.slot === 'shield') gs.shieldId = id;
      else if (it.slot === 'accessory') gs.accessoryId = id;
      rebuildHeroVisual(); audio.playSfx('equip', 0.5, 0.06); syncNetTimer = 99; saveProgress(true);
    },
    equipCostume: (slot, id) => {
      if (!['hat', 'top', 'pants', 'shoes', 'cape'].includes(slot)) return false;
      gs.outfit = gs.outfit || { hat: null, top: null, pants: null, shoes: null, cape: null };
      if (!id) {
        gs.outfit[slot] = null;
        rebuildHeroVisual(); audio.playSfx('equip', 0.44, 0.08); syncNetTimer = 99; saveProgress(true);
        return true;
      }
      const c = COSTUMES[id];
      if (!c || c.slot !== slot) return false;
      if (!isDevAccount() && !(gs.ownedCostumes || []).includes(id)) {
        ui.toast('🔒 Kostum ini belum dimiliki!');
        return false;
      }
      gs.outfit[slot] = id;
      rebuildHeroVisual(); audio.playSfx('equip', 0.52, 0.05); syncNetTimer = 99; saveProgress(true);
      return true;
    },
    buyShopItem: (kind, id, price) => {
      if (gs.coins < price) { ui.toast('Koin kurang!'); return false; }
      gs.coins -= price;
      if (kind === 'item') { if (id === 'potion') gs.potions++; else if (id === 'super_elixir') gs.elixirs++; else gs.bag[id] = (gs.bag[id] || 0) + 1; }
      else if (kind === 'scroll') { gs.scrolls = gs.scrolls || {}; gs.scrolls[id] = (gs.scrolls[id] || 0) + 1; }
      else if (kind === 'struct') { buildType = id; toggleBuildMode(true); }
      saveProgress(true); return true;
    },
    upgradeStat: (key) => {
      const lv = gs.upgrades[key] || 1; if (lv >= 10) return false;
      const cost = 45 * lv; if (gs.coins < cost) { ui.toast(`Butuh ${cost} Koin!`); return false; }
      gs.coins -= cost; gs.upgrades[key] = lv + 1; ui.toast(`⬆️ ${key.toUpperCase()} Lv.${lv + 1}!`); saveProgress(true); return true;
    },
    forgeWeapon: (bladeId, hiltId, gemId, customName) => {
      const b = PARTS[bladeId], h = PARTS[hiltId], g = PARTS[gemId];
      if (!b || !h || !g || !gs.parts[bladeId] || !gs.parts[hiltId] || (!g.free && !gs.parts[gemId])) { ui.toast('Bahan rakit kurang!'); return false; }
      gs.parts[bladeId]--; gs.parts[hiltId]--; if (!g.free) gs.parts[gemId]--;
      const id = `craft_${Date.now()}`;
      gs.customItems[id] = {
        id, name: (customName || `${b.name} Tempa`).slice(0, 22), slot: 'weapon', icon: b.icon,
        shape: b.shape, color: b.color, bladeColor: b.color, hiltColor: h.color, gemColor: g.color,
        atk: b.atk + h.atk + g.atk, range: b.range + h.range, atkCd: Math.max(0.14, b.atkCd * (h.cdMult || 1)),
        crit: b.crit + h.crit + g.crit, lifesteal: g.lifesteal || 0, magicBonus: g.magicBonus || 0,
        rarity: g.rarity === 'legendary' || b.rarity === 'legendary' ? 'legendary' : 'epic', sell: 120,
      };
      gs.bag[id] = 1; gs.weaponId = id; rebuildHeroVisual(); saveProgress(true);
      ui.toast(`🔨 Berhasil rakit: ${gs.customItems[id].name}!`); return true;
    },
    setMount: (id) => {
      if (id && !isDevAccount() && !(gs.unlockedMounts || []).includes(id)) { ui.toast('Mount belum terbuka!'); return; }
      gs.activeMount = id || null; syncMountVisual(); saveProgress(true);
    },
    setPet: (id) => {
      if (id && !PETS[id]) return false;
      if (id && !isDevAccount() && !(gs.ownedPets || []).includes(id)) { ui.toast('Pet ini belum dimiliki!'); return false; }
      gs.activePet = id || null;
      syncHeroPetVisual();
      audio.playSfx('equip', 0.48, 0.06);
      syncNetTimer = 99;
      saveProgress(true);
      return true;
    },
    buyPet: (id) => {
      const sp = PETS[id]; if (!sp) return false;
      gs.ownedPets = Array.isArray(gs.ownedPets) ? gs.ownedPets : [];
      if (gs.ownedPets.includes(id)) { gs.activePet = id; syncHeroPetVisual(); syncNetTimer = 99; saveProgress(true); return true; }
      if ((gs.coins || 0) < sp.price) { ui.toast(`Koin kurang! Butuh ${sp.price.toLocaleString()} Koin.`); return false; }
      gs.coins -= sp.price;
      gs.ownedPets.push(id);
      gs.activePet = id;
      syncHeroPetVisual();
      audio.playSfx('victory', 0.56, 0.04);
      syncNetTimer = 99;
      saveProgress(true);
      ui.toast(`Pet baru bergabung: ${sp.name}!`);
      return true;
    },
    fetchLeaderboard: async () => {
      const r = await fetch(`${apiBase()}/leaderboard`);
      if (!r.ok) throw new Error('Gagal memuat papan peringkat');
      return r.json();
    },
    setSpellSlot: (slotIdx, spellId) => {
      const sp = SPELLS[spellId]; if (!sp) return;
      if (sp.bossReq && !isDevAccount() && !(gs.unlockedSpells || []).includes(spellId)) { ui.toast(`Kalahkan ${sp.bossName} dulu!`); return; }
      gs.spellSlots[slotIdx] = spellId; saveProgress(true);
    },
    teleport: (wx, wy) => {
      player.x = clamp(wx, 192, WORLD_W - 192); player.y = clamp(wy, 192, WORLD_H - 192);
      player.z = 0; player.vz = 0; player.gliding = false; player.plunging = false;
      resolveCollisions(player, PLAYER_R, false);
      player._camY = getSurfaceY(player.x, player.y, !!activeMountVisual);
      lastChunkKey = ''; scheduleChunks(true); updateVisibilityCulling();
      spawnFxPillar(player.x, player.y, 2.2, '#38bdf8', 0.6);
    },
    jumpPress, jumpRelease,
    devUnlockAllMounts: () => { gs.unlockedMounts = [...MOUNT_ORDER]; gs.activeMount = 'sky_dragon'; syncMountVisual(); saveProgress(true); ui.toast('🐉 Semua 3 Mount terbuka!'); },
    devUnlockAllPets: () => { gs.ownedPets = [...PET_ORDER]; gs.activePet = 'mini_dragon'; syncHeroPetVisual(); syncNetTimer = 99; saveProgress(true); ui.toast(`Semua ${PET_ORDER.length} Companion Pet terbuka!`); },
    devUnlockAllSpells: () => { gs.unlockedSpells = SPELL_ORDER.filter(id => SPELLS[id].bossReq); saveProgress(true); ui.toast('👑 Semua jurus boss terbuka!'); },
    devUnlockAllCostumes: () => { gs.ownedCostumes = [...COSTUME_ORDER]; saveProgress(true); ui.toast(`👗 Semua ${COSTUME_ORDER.length} Kostum terbuka!`); },
    tryRestoreAuth, loginOrRegister, saveProgress,
  };
}
