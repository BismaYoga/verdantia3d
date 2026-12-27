'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const HOST = '127.0.0.1';
const PORT = 8094;
const WORLD_MAX = 34304; // 536 * 64 (only Village Rimbun expanded 3x!)
const DIR = __dirname;
const DATA_DIR = path.join(DIR, 'data');
const USERS_PATH = path.join(DATA_DIR, 'users.json');
const SECRET_PATH = path.join(DATA_DIR, 'secret.key');
const INDEX_PATH = path.join(DIR, 'index.html');
const MANIFEST_PATH = path.join(DIR, 'manifest.json');
const SW_PATH = path.join(DIR, 'sw.js');
const ICON_192_PATH = path.join(DIR, 'icon-192.png');
const ICON_512_PATH = path.join(DIR, 'icon-512.png');
const MAX_PAYLOAD = 64 * 1024;
const MAX_BODY = 96 * 1024;
const MAX_ROOM_PLAYERS = 20;
const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

/* =========================================================
   PERSISTENT USER STORE & AUTH (scrypt + HMAC-SHA256)
   ========================================================= */
fs.mkdirSync(DATA_DIR, { recursive: true });

let HMAC_SECRET;
if (fs.existsSync(SECRET_PATH)) {
  HMAC_SECRET = fs.readFileSync(SECRET_PATH, 'utf8').trim();
} else {
  HMAC_SECRET = crypto.randomBytes(32).toString('hex');
  fs.writeFileSync(SECRET_PATH, HMAC_SECRET, { mode: 0o600 });
}

let usersDb = {}; // username(lower) -> { username, displayName, cloak, salt, hash, save, layout, bgm, createdAt, updatedAt }
try {
  if (fs.existsSync(USERS_PATH)) {
    const parsed = JSON.parse(fs.readFileSync(USERS_PATH, 'utf8'));
    if (parsed && typeof parsed === 'object') usersDb = parsed;
  }
} catch (_) {
  usersDb = {};
}

function persistUsers() {
  const tmp = USERS_PATH + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(usersDb, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, USERS_PATH);
}

function hashPassword(password, salt) {
  return crypto.scryptSync(String(password), salt, 32).toString('hex');
}

function verifyPassword(password, salt, expectedHex) {
  const actual = Buffer.from(hashPassword(password, salt), 'hex');
  const expected = Buffer.from(String(expectedHex || ''), 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function b64url(input) {
  return Buffer.from(input).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function signToken(username) {
  const payload = b64url(JSON.stringify({ u: username, iat: Date.now() }));
  const sig = crypto.createHmac('sha256', HMAC_SECRET).update(payload).digest('base64')
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  return `${payload}.${sig}`;
}

function verifyToken(authHeader) {
  if (!authHeader || typeof authHeader !== 'string') return null;
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const dot = token.indexOf('.');
  if (dot <= 0) return null;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = crypto.createHmac('sha256', HMAC_SECRET).update(payload).digest('base64')
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
    if (!data || typeof data.u !== 'string') return null;
    return usersDb[data.u] ? data.u : null;
  } catch (_) {
    return null;
  }
}

function sanitizeRoom(raw) {
  const s = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
  if (!s || s === 'PUBLIC' || s === 'PUBLIK') return 'PUBLIK';
  return s.length >= 2 ? s : 'PUBLIK';
}

function sanitizeName(raw) {
  const s = String(raw || '').replace(/[<>&"'`]/g, '').trim().slice(0, 14);
  return s || 'Pengelana';
}

function sanitizeColor(raw) {
  const s = String(raw || '').trim();
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s : '#059669';
}

const VALID_TEAMS = ['SOLO', 'RED', 'BLUE', 'GREEN'];
function sanitizeTeam(raw) {
  const s = String(raw || '').toUpperCase().trim();
  if (s === 'MERAH' || s === 'RED') return 'RED';
  if (s === 'BIRU' || s === 'BLUE') return 'BLUE';
  if (s === 'HIJAU' || s === 'GREEN') return 'GREEN';
  return 'SOLO';
}

function canPvpAttack(attacker, target) {
  if (!attacker || !target || attacker.id === target.id) return false;
  if (attacker.team === 'SOLO' || target.team === 'SOLO') return true;
  return attacker.team !== target.team;
}

function sanitizeWeaponVisual(wv) {
  if (!wv || typeof wv !== 'object') return null;
  const allowedShapes = ['sword', 'dagger', 'axe', 'scimitar', 'spear', 'blade', 'keris', 'katana', 'scythe', 'trident', 'hammer', 'staff', 'claw', 'whip', 'greatsword'];
  const shape = allowedShapes.includes(wv.shape) ? wv.shape : 'sword';
  return {
    shape,
    bladeColor: sanitizeColor(wv.bladeColor || '#e2e8f0'),
    hiltColor: sanitizeColor(wv.hiltColor || '#f59e0b'),
    gemColor: typeof wv.gemColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(wv.gemColor) ? wv.gemColor : null,
  };
}

const VALID_PETS = ['slime_pet', 'light_fairy', 'kitsune_pet', 'sea_turtle', 'astro_cat', 'baby_barong', 'mini_dragon', 'mini_phoenix'];
function sanitizePetId(raw) {
  return VALID_PETS.includes(raw) ? raw : null;
}

function sanitizeOutfit(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const slots = ['hat', 'top', 'pants', 'shoes', 'cape'];
  const out = {};
  let hasAny = false;
  for (const s of slots) {
    const v = raw[s];
    if (typeof v === 'string' && /^[a-zA-Z0-9_]{1,44}$/.test(v)) {
      out[s] = v;
      hasAny = true;
    } else {
      out[s] = null;
    }
  }
  return hasAny ? out : null;
}

function publicUser(u) {
  return {
    username: u.username,
    displayName: u.displayName || u.username,
    cloak: u.cloak || '#059669',
    isDev: u.username === 'bisma',
    save: u.save || null,
    layout: u.layout || null,
    bgm: u.bgm || 'auto',
    defaultBgm: u.defaultBgm || 'heroic_quest',
    zoom: Number.isFinite(u.zoom) ? Math.max(0.7, Math.min(1.45, Number(u.zoom))) : 1,
    updatedAt: u.updatedAt || u.createdAt,
  };
}

/* =========================================================
   MULTIPLAYER ROOMS (WebSocket RFC 6455)
   ========================================================= */
const rooms = new Map();
let nextClientId = 1;

let GAME_DATA = null;
let WORLD = null;

const BIOME_ENEMY_POOLS = {
  village: [['slime', 1, 4], ['boar', 2, 5], ['wolf', 3, 7]],
  meadow: [['slime', 1, 4], ['boar', 2, 5]],
  forest: [['slime', 2, 7], ['boar', 3, 8], ['wolf', 5, 11], ['treant', 8, 14]],
  lake: [['crab', 6, 14], ['slime', 4, 9]],
  desert: [['scorpion', 10, 18], ['mummy', 13, 22]],
  volcano: [['golem', 16, 24], ['drake', 18, 26]],
  tundra: [['frost_wolf', 28, 36], ['frost_golem', 32, 40], ['frost_drake', 36, 42]],
  swamp: [['swamp_slime', 42, 50], ['swamp_treant', 46, 54], ['swamp_drake', 50, 58]],
  astral: [['astral_wolf', 58, 66], ['astral_golem', 62, 72], ['astral_drake', 66, 75]],
  bali: [['bali_crab', 60, 74], ['bali_boar', 68, 84], ['bali_drake', 78, 95]],
  sakura: [['sakura_wolf', 85, 102], ['sakura_treant', 96, 115], ['sakura_drake', 108, 125]],
  crystal: [['crystal_wolf', 120, 136], ['crystal_golem', 132, 148], ['crystal_drake', 144, 160]],
  undersea: [['crystal_drake', 155, 180]],
  galaxy: [['astral_drake', 165, 195]],
  dragon_palace: [['drake', 170, 210]],
};

function getOrCreateRoom(code) {
  const key = sanitizeRoom(code);
  let room = rooms.get(key);
  if (!room) {
    room = {
      code: key,
      players: new Map(),
      shrines: [false, false, false, false],
      boss: { alive: false, hp: 1400, maxHp: 1400, defeated: false },
      altarBosses: {},
      altarCooldowns: {},
      enemies: new Map(),
      harvestedProps: new Map(), // propIdx -> respawnAtMs
      nextEnemyId: 1,
      lastSpawnAt: 0,
      structures: [],
      dirty: false,
    };
    rooms.set(key, room);
  }
  return room;
}

function isInSafeZone(x, y, extraPad = 0) {
  if (!GAME_DATA) return false;
  const vCx = (GAME_DATA.VILLAGE_CX + 0.5) * GAME_DATA.TILE, vCy = (GAME_DATA.VILLAGE_CY + 0.5) * GAME_DATA.TILE;
  const vR = GAME_DATA.VILLAGE_CORE_SAFE_R * GAME_DATA.TILE + extraPad;
  const dvx = x - vCx, dvy = y - vCy;
  if (dvx * dvx + dvy * dvy < vR * vR) return true;
  if (WORLD && WORLD.houses) {
    for (let i = 0; i < WORLD.houses.length; i++) {
      const h = WORLD.houses[i];
      const sr = (h.safeR || 340) + extraPad;
      const dx = x - h.cx, dy = y - h.cy;
      if (dx * dx + dy * dy < sr * sr) return true;
    }
  }
  return false;
}

function pushOutSafeZones(pos, extraPad = 0) {
  if (!GAME_DATA) return;
  const vCx = (GAME_DATA.VILLAGE_CX + 0.5) * GAME_DATA.TILE, vCy = (GAME_DATA.VILLAGE_CY + 0.5) * GAME_DATA.TILE;
  const vR = GAME_DATA.VILLAGE_CORE_SAFE_R * GAME_DATA.TILE + extraPad;
  const dvx = pos.x - vCx, dvy = pos.y - vCy;
  const dv2 = dvx * dvx + dvy * dvy;
  if (dv2 < vR * vR) {
    const dv = Math.sqrt(dv2) || 0.001;
    pos.x = vCx + (dvx / dv) * (vR + 8);
    pos.y = vCy + (dvy / dv) * (vR + 8);
  }
  if (WORLD && WORLD.houses) {
    for (let i = 0; i < WORLD.houses.length; i++) {
      const h = WORLD.houses[i];
      const sr = (h.safeR || 340) + extraPad;
      const dx = pos.x - h.cx, dy = pos.y - h.cy;
      const d2 = dx * dx + dy * dy;
      if (d2 < sr * sr) {
        const d = Math.sqrt(d2) || 0.001;
        pos.x = h.cx + (dx / d) * (sr + 8);
        pos.y = h.cy + (dy / d) * (sr + 8);
      }
    }
  }
  pos.x = Math.max(160, Math.min(WORLD_MAX - 160, pos.x));
  pos.y = Math.max(160, Math.min(WORLD_MAX - 160, pos.y));
}

function createServerEnemy(room, type, x, y, level, altarId = null, forcedId = null) {
  if (!GAME_DATA) return null;
  const spec = GAME_DATA.ENEMY_TYPES[type] || GAME_DATA.ENEMY_TYPES.slime;
  const isBoss = !!spec.isBoss;
  const mult = isBoss ? 1 : (1 + (level - 1) * 0.22);
  const maxHp = Math.round(spec.hp * mult);
  const dmg = Math.round(spec.dmg * (isBoss ? 1 : (1 + (level - 1) * 0.12)));
  const id = forcedId || ('e' + (room.nextEnemyId++));
  const pos = {
    x: Math.max(160, Math.min(WORLD_MAX - 160, Math.round(x))),
    y: Math.max(160, Math.min(WORLD_MAX - 160, Math.round(y))),
  };
  pushOutSafeZones(pos, isBoss ? 0 : 24);
  const sx = Math.round(pos.x), sy = Math.round(pos.y);
  const e = {
    id,
    type,
    level,
    x: sx,
    y: sy,
    homeX: sx,
    homeY: sy,
    yaw: 0,
    hp: maxHp,
    maxHp,
    dmg,
    spd: spec.spd || 80,
    r: spec.r || 20,
    isBoss,
    altarId: altarId || null,
    slowUntil: 0,
    enraged: false,
    nextCastAt: Date.now() + 2600,
    castIndex: 0,
    lastNearPlayerAt: Date.now(),
    attackers: new Set(),
  };
  room.enemies.set(id, e);
  return e;
}

function publicEnemySummary(e) {
  return {
    id: e.id,
    type: e.type,
    lvl: e.level,
    x: Math.round(e.x),
    y: Math.round(e.y),
    yaw: Number((e.yaw || 0).toFixed(2)),
    hp: Math.max(0, Math.round(e.hp)),
    maxHp: e.maxHp,
    isBoss: e.isBoss,
    enraged: !!e.enraged,
    altarId: e.altarId || undefined,
  };
}

function getNearbyEnemiesFor(room, viewer) {
  const list = [];
  for (const e of room.enemies.values()) {
    const dx = e.x - viewer.x, dy = e.y - viewer.y;
    const d2 = dx * dx + dy * dy;
    if (d2 <= AOI_RADIUS_SQ || (e.isBoss && d2 <= AOI_RADIUS_SQ * 2.25)) {
      list.push({ d2, isBoss: e.isBoss, s: publicEnemySummary(e) });
    }
  }
  if (list.length > 42) {
    list.sort((a, b) => (b.isBoss - a.isBoss) || (a.d2 - b.d2));
    list.length = 42;
  }
  return list.map((n) => n.s);
}

function broadcastNearby(room, wx, wy, obj, excludeId = null) {
  if (!room || room.players.size === 0) return;
  const frame = encodeFrame(JSON.stringify(obj), 0x1);
  for (const [id, c] of room.players) {
    if (id === excludeId || c.closed || c.socket.destroyed) continue;
    const dx = c.x - wx, dy = c.y - wy;
    if (dx * dx + dy * dy > AOI_RADIUS_SQ * 1.5) continue;
    try { c.socket.write(frame); } catch (_) {}
  }
}

const VALID_STRUCT_TYPES = ['floor', 'wall', 'gate', 'tower', 'altar', 'crystal', 'lamp', 'statue'];
const MAX_ROOM_STRUCTURES = 450;
function sanitizeStructure(raw, client) {
  if (!raw || typeof raw !== 'object') return null;
  const type = String(raw.type || '').trim();
  if (!VALID_STRUCT_TYPES.includes(type)) return null;
  const x = Number.isFinite(raw.x) ? Math.max(48, Math.min(WORLD_MAX - 48, Math.round(raw.x))) : null;
  const y = Number.isFinite(raw.y) ? Math.max(48, Math.min(WORLD_MAX - 48, Math.round(raw.y))) : null;
  if (x === null || y === null) return null;
  const id = String(raw.id || ('st_' + Date.now().toString(36) + Math.floor(Math.random() * 9999))).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
  return {
    id, type, x, y,
    ownerId: client.id,
    ownerName: client.name,
    team: client.team || 'SOLO',
  };
}

function maybeCleanupRoom(code) {
  const room = rooms.get(code);
  if (room && room.players.size === 0 && code !== 'PUBLIK') rooms.delete(code);
}

function encodeFrame(data, opcode = 0x1) {
  const payload = Buffer.isBuffer(data) ? data : Buffer.from(data, 'utf8');
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.allocUnsafe(2);
    header[0] = 0x80 | opcode;
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.allocUnsafe(4);
    header[0] = 0x80 | opcode;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.allocUnsafe(10);
    header[0] = 0x80 | opcode;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, payload]);
}

function wsSend(client, obj) {
  if (!client || client.closed || client.socket.destroyed) return;
  try { client.socket.write(encodeFrame(JSON.stringify(obj), 0x1)); } catch (_) {}
}

function broadcastRoom(room, obj, excludeId = null) {
  if (!room || room.players.size === 0) return;
  const frame = encodeFrame(JSON.stringify(obj), 0x1);
  for (const [id, c] of room.players) {
    if (id === excludeId || c.closed || c.socket.destroyed) continue;
    try { c.socket.write(frame); } catch (_) {}
  }
}

function publicPlayerSummary(c) {
  return {
    id: c.id,
    name: c.name,
    color: c.color,
    team: c.team || 'SOLO',
    x: c.x,
    y: c.y,
    angle: c.angle,
    hp: c.hp,
    maxHp: c.maxHp,
    lvl: c.lvl,
    weaponId: c.weaponId,
    armorId: c.armorId,
    shieldId: c.shieldId || null,
    weaponVisual: c.weaponVisual,
    outfit: c.outfit || null,
    walking: c.walking,
    z: c.z || 0,
    air: c.air || 0,
    scale: c.scale || 1,
    mountId: c.mountId || null,
    petId: c.petId || null,
  };
}

function removeClient(client) {
  if (client.closed) return;
  client.closed = true;
  if (client.room) {
    const room = rooms.get(client.room);
    if (room) {
      room.players.delete(client.id);
      broadcastRoom(room, { type: 'peer_leave', id: client.id, count: room.players.size });
      maybeCleanupRoom(room.code);
    }
    client.room = null;
  }
  try { client.socket.destroy(); } catch (_) {}
}

function handleMessage(client, text) {
  let msg;
  try { msg = JSON.parse(text); } catch (_) { return; }
  if (!msg || typeof msg.type !== 'string') return;

  if (msg.type === 'join') {
    if (client.room) {
      const prev = rooms.get(client.room);
      if (prev) {
        prev.players.delete(client.id);
        broadcastRoom(prev, { type: 'peer_leave', id: client.id, count: prev.players.size });
        maybeCleanupRoom(prev.code);
      }
      client.room = null;
    }
    const code = sanitizeRoom(msg.room);
    const room = getOrCreateRoom(code);
    if (room.players.size >= MAX_ROOM_PLAYERS) {
      wsSend(client, { type: 'error', message: 'Room penuh (maks 20 pemain).' });
      return;
    }
    client.room = code;
    client.name = sanitizeName(msg.name);
    client.color = sanitizeColor(msg.color);
    client.team = sanitizeTeam(msg.team);
    client.x = Number.isFinite(msg.x) ? Math.max(0, Math.min(WORLD_MAX, Math.round(msg.x))) : 10784;
    client.y = Number.isFinite(msg.y) ? Math.max(0, Math.min(WORLD_MAX, Math.round(msg.y))) : 10931;
    client.angle = Number.isFinite(msg.angle) ? Number(msg.angle.toFixed(2)) : 1.57;
    client.hp = Number.isFinite(msg.hp) ? msg.hp : 100;
    client.maxHp = Number.isFinite(msg.maxHp) ? msg.maxHp : 100;
    client.lvl = Number.isFinite(msg.lvl) ? msg.lvl : 1;
    client.weaponId = String(msg.weaponId || 'wood_sword').slice(0, 40);
    client.armorId = String(msg.armorId || 'traveler_tunic').slice(0, 40);
    client.shieldId = msg.shieldId ? String(msg.shieldId).slice(0, 40) : null;
    client.weaponVisual = sanitizeWeaponVisual(msg.weaponVisual);
    client.outfit = sanitizeOutfit(msg.outfit);
    client.mountId = ['flying_fish', 'galaxy_ship', 'sky_dragon'].includes(msg.mountId) ? msg.mountId : null;
    client.petId = sanitizePetId(msg.petId);
    client.costumeCount = Number.isFinite(msg.costumeCount) ? Math.max(0, Math.min(500, Math.round(msg.costumeCount))) : 0;
    client.bossKills = Number.isFinite(msg.bossKills) ? Math.max(0, Math.min(99999, Math.round(msg.bossKills))) : 0;
    client.walking = false;

    const existing = [];
    for (const other of room.players.values()) existing.push(publicPlayerSummary(other));
    room.players.set(client.id, client);

    const nowMs = Date.now();
    const harvestedProps = [];
    for (const [pIdx, exp] of room.harvestedProps) {
      if (exp <= nowMs) room.harvestedProps.delete(pIdx);
      else harvestedProps.push({ idx: pIdx, remSec: Math.ceil((exp - nowMs) / 1000) });
    }

    wsSend(client, {
      type: 'welcome',
      id: client.id,
      room: code,
      count: room.players.size,
      players: existing,
      shrines: room.shrines,
      boss: room.boss,
      altarBosses: Object.values(room.altarBosses || {}),
      enemies: getNearbyEnemiesFor(room, client),
      harvestedProps,
      structures: room.structures,
    });
    broadcastRoom(room, { type: 'peer_join', player: publicPlayerSummary(client), count: room.players.size }, client.id);
    return;
  }

  if (!client.room) return;
  const room = rooms.get(client.room);
  if (!room) return;

  if (msg.type === 'state') {
    if (Number.isFinite(msg.x)) client.x = Math.max(0, Math.min(WORLD_MAX, Math.round(msg.x)));
    if (Number.isFinite(msg.y)) client.y = Math.max(0, Math.min(WORLD_MAX, Math.round(msg.y)));
    if (Number.isFinite(msg.angle)) client.angle = Number(msg.angle.toFixed(2));
    if (Number.isFinite(msg.hp)) client.hp = Math.max(0, Math.round(msg.hp));
    if (Number.isFinite(msg.maxHp)) client.maxHp = Math.max(1, Math.round(msg.maxHp));
    if (Number.isFinite(msg.lvl)) client.lvl = Math.max(1, Math.min(9999, Math.round(msg.lvl)));
    if (typeof msg.weaponId === 'string') client.weaponId = msg.weaponId.slice(0, 40);
    if (typeof msg.armorId === 'string') client.armorId = msg.armorId.slice(0, 40);
    if (msg.shieldId !== undefined) client.shieldId = msg.shieldId ? String(msg.shieldId).slice(0, 40) : null;
    if (msg.team !== undefined) client.team = sanitizeTeam(msg.team);
    if (msg.weaponVisual !== undefined) client.weaponVisual = sanitizeWeaponVisual(msg.weaponVisual);
    if (msg.outfit !== undefined) client.outfit = sanitizeOutfit(msg.outfit);
    if (Number.isFinite(msg.scale)) client.scale = Math.max(0.5, Math.min(3, Number(msg.scale)));
    if (msg.mountId !== undefined) client.mountId = ['flying_fish','galaxy_ship','sky_dragon'].includes(msg.mountId) ? msg.mountId : null;
    if (msg.petId !== undefined) client.petId = sanitizePetId(msg.petId);
    if (Number.isFinite(msg.costumeCount)) client.costumeCount = Math.max(0, Math.min(500, Math.round(msg.costumeCount)));
    if (Number.isFinite(msg.bossKills)) client.bossKills = Math.max(0, Math.min(99999, Math.round(msg.bossKills)));
    client.walking = !!msg.walking;
    if (Number.isFinite(msg.z)) client.z = Math.max(0, Math.min(25, Number(msg.z.toFixed(2))));
    if (Number.isFinite(msg.air)) client.air = Math.max(0, Math.min(3, Math.round(msg.air)));
    room.dirty = true;
    return;
  }

  if (msg.type === 'set_team') {
    client.team = sanitizeTeam(msg.team);
    room.dirty = true;
    broadcastRoom(room, {
      type: 'team_changed',
      id: client.id,
      name: client.name,
      team: client.team,
    });
    return;
  }

  if (msg.type === 'action') {
    const kind = String(msg.kind || '').slice(0, 16);
    if (!['slash', 'magic', 'dash', 'emote', 'plunge'].includes(kind)) return;
    broadcastRoom(room, {
      type: 'peer_action',
      id: client.id,
      kind,
      spellId: typeof msg.spellId === 'string' ? msg.spellId.slice(0, 36) : undefined,
      angle: Number.isFinite(msg.angle) ? Number(msg.angle.toFixed(2)) : client.angle,
      x: Number.isFinite(msg.x) ? Math.max(0, Math.min(WORLD_MAX, Math.round(msg.x))) : client.x,
      y: Number.isFinite(msg.y) ? Math.max(0, Math.min(WORLD_MAX, Math.round(msg.y))) : client.y,
      tx: Number.isFinite(msg.tx) ? Math.max(0, Math.min(WORLD_MAX, Math.round(msg.tx))) : undefined,
      ty: Number.isFinite(msg.ty) ? Math.max(0, Math.min(WORLD_MAX, Math.round(msg.ty))) : undefined,
      color: typeof msg.color === 'string' ? msg.color.slice(0, 16) : undefined,
      range: Number.isFinite(msg.range) ? Math.min(480, Math.max(40, msg.range)) : undefined,
      text: typeof msg.text === 'string' ? msg.text.slice(0, 8) : undefined,
    }, client.id);
    return;
  }

  if (msg.type === 'pvp_hit') {
    const target = room.players.get(String(msg.targetId || ''));
    if (!canPvpAttack(client, target)) return;
    const dmg = Math.max(1, Math.min(350, Math.round(Number(msg.dmg) || 0)));
    const angle = Number.isFinite(msg.angle) ? Number(msg.angle.toFixed(2)) : Math.atan2(target.y - client.y, target.x - client.x);
    wsSend(target, {
      type: 'take_pvp_dmg',
      fromId: client.id,
      fromName: client.name,
      fromTeam: client.team,
      dmg,
      angle,
      source: typeof msg.source === 'string' ? msg.source.slice(0, 20) : 'attack',
      slow: !!msg.slow,
    });
    broadcastRoom(room, {
      type: 'pvp_fx',
      targetId: target.id,
      x: target.x,
      y: target.y,
      dmg,
    }, target.id);
    return;
  }

  if (msg.type === 'pvp_died') {
    const killer = room.players.get(String(msg.killerId || ''));
    const killerName = killer ? killer.name : sanitizeName(msg.killerName || 'Lawan');
    broadcastRoom(room, {
      type: 'pvp_kill',
      killerId: killer ? killer.id : null,
      killerName,
      victimName: client.name,
    });
    if (killer && killer.id !== client.id) {
      wsSend(killer, {
        type: 'pvp_reward',
        victimName: client.name,
        xp: 45,
        coins: 30,
      });
    }
    return;
  }

  if (msg.type === 'build_place') {
    const st = sanitizeStructure(msg.structure || msg, client);
    if (!st) return;
    const sameSpot = room.structures.findIndex(s => Math.abs(s.x - st.x) < 20 && Math.abs(s.y - st.y) < 20 && s.type !== 'floor' && st.type !== 'floor');
    if (sameSpot >= 0) room.structures.splice(sameSpot, 1);
    if (room.structures.length >= MAX_ROOM_STRUCTURES) room.structures.shift();
    room.structures.push(st);
    broadcastRoom(room, { type: 'structure_placed', structure: st }, client.id);
    return;
  }

  if (msg.type === 'structures_sync' && Array.isArray(msg.structures)) {
    // Sync a player's saved castle blocks to the room so ALL players see them!
    room.structures = room.structures.filter(s => s.ownerId !== client.id && s.ownerName !== client.name);
    const synced = [];
    for (const raw of msg.structures.slice(0, 450)) {
      const st = sanitizeStructure(raw, client);
      if (!st) continue;
      if (room.structures.length >= MAX_ROOM_STRUCTURES) break;
      room.structures.push(st);
      synced.push(st);
    }
    broadcastRoom(room, { type: 'structures_bulk', ownerId: client.id, ownerName: client.name, structures: synced }, client.id);
    return;
  }

  if (msg.type === 'build_remove') {
    const id = String(msg.id || '').slice(0, 32);
    const idx = room.structures.findIndex(s => s.id === id);
    if (idx < 0) return;
    const st = room.structures[idx];
    if (st.ownerId !== client.id && st.ownerName !== client.name) return;
    room.structures.splice(idx, 1);
    broadcastRoom(room, { type: 'structure_removed', id }, client.id);
    return;
  }

  if (msg.type === 'prop_chop') {
    const idx = Number(msg.idx);
    if (!Number.isInteger(idx) || idx < 0 || idx > 30000) return;
    room.harvestedProps.set(idx, Date.now() + 25000);
    if (room.harvestedProps.size > 600) {
      const oldest = room.harvestedProps.keys().next().value;
      if (oldest !== undefined) room.harvestedProps.delete(oldest);
    }
    broadcastRoom(room, { type: 'prop_chopped', idx, byId: client.id }, client.id);
    return;
  }

  if (msg.type === 'shrine') {
    const idx = Number(msg.id);
    if (!Number.isInteger(idx) || idx < 0 || idx > 3) return;
    if (!room.shrines[idx]) {
      room.shrines[idx] = true;
      if (room.shrines.every(Boolean) && !room.boss.defeated && !room.boss.alive) {
        room.boss = { alive: true, hp: 1400, maxHp: 1400, defeated: false };
        if (WORLD && !room.enemies.has('boss_ancient')) {
          const b = createServerEnemy(room, 'boss', WORLD.BOSS_ARENA.cx, WORLD.BOSS_ARENA.cy, 25, null, 'boss_ancient');
          if (b) broadcastRoom(room, { type: 'enemy_spawn', enemy: publicEnemySummary(b), by: client.name });
        }
      }
      broadcastRoom(room, {
        type: 'world_sync',
        shrines: room.shrines,
        boss: room.boss,
        by: client.name,
        event: 'shrine',
        shrineId: idx,
      });
    }
    return;
  }

  if (msg.type === 'enemy_hit') {
    const eid = String(msg.id || '').slice(0, 40);
    const e = room.enemies.get(eid);
    if (!e || e.hp <= 0) return;
    const dmg = Math.max(1, Math.min(50000000, Math.round(Number(msg.dmg) || 0)));
    e.hp = Math.max(0, e.hp - dmg);
    e.attackers.add(client.id);
    const now = Date.now();
    if (msg.slow) e.slowUntil = Math.max(e.slowUntil, now + 3000);
    if (!e.isBoss && Number.isFinite(msg.kbX) && Number.isFinite(msg.kbY)) {
      const kbX = Math.max(-40, Math.min(40, Number(msg.kbX)));
      const kbY = Math.max(-40, Math.min(40, Number(msg.kbY)));
      const nx = Math.max(160, Math.min(WORLD_MAX - 160, e.x + kbX));
      const ny = Math.max(160, Math.min(WORLD_MAX - 160, e.y + kbY));
      if (!isInSafeZone(nx, ny, e.r || 20) && (!WORLD || !WORLD.isSolidTile(WORLD.getTile(Math.floor(nx / GAME_DATA.TILE), Math.floor(ny / GAME_DATA.TILE))))) {
        e.x = nx; e.y = ny;
      }
    }
    if (e.hp <= 0) {
      room.enemies.delete(e.id);
      if (e.altarId) {
        room.altarCooldowns[e.altarId] = now + 6000;
        if (room.altarBosses) delete room.altarBosses[e.altarId];
      }
      if (e.type === 'boss') {
        room.boss.alive = false;
        room.boss.defeated = true;
      }
      broadcastRoom(room, {
        type: 'enemy_killed',
        id: e.id,
        enemyType: e.type,
        level: e.level,
        x: Math.round(e.x),
        y: Math.round(e.y),
        altarId: e.altarId || null,
        isBoss: e.isBoss,
        killerId: client.id,
        killerName: client.name,
        attackers: Array.from(e.attackers),
      });
    } else {
      if (e.type === 'boss') room.boss.hp = e.hp;
      if (e.altarId && room.altarBosses && room.altarBosses[e.altarId]) room.altarBosses[e.altarId].hp = e.hp;
      broadcastNearby(room, e.x, e.y, {
        type: 'enemy_damaged',
        id: e.id,
        hp: e.hp,
        maxHp: e.maxHp,
        dmg,
        isCrit: !!msg.isCrit,
        byId: client.id,
        x: Math.round(e.x),
        y: Math.round(e.y),
      });
    }
    return;
  }

  if (msg.type === 'boss_hit') {
    const e = room.enemies.get('boss_ancient');
    if (e) {
      handleMessage(client, JSON.stringify({ type: 'enemy_hit', id: e.id, dmg: msg.dmg, isCrit: msg.isCrit }));
      return;
    }
    if (!room.boss.alive || room.boss.defeated) return;
    const dmg = Math.max(0, Math.min(600, Math.round(Number(msg.dmg) || 0)));
    if (dmg <= 0) return;
    room.boss.hp = Math.max(0, room.boss.hp - dmg);
    if (room.boss.hp <= 0) {
      room.boss.alive = false;
      room.boss.defeated = true;
    }
    broadcastRoom(room, {
      type: 'world_sync',
      shrines: room.shrines,
      boss: room.boss,
      by: client.name,
      killerId: room.boss.defeated ? client.id : undefined,
      event: room.boss.defeated ? 'boss_defeated' : 'boss_hit',
    });
    return;
  }

  if (msg.type === 'altar_summon') {
    const altarId = String(msg.altarId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
    const bossType = String(msg.bossType || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
    if (!altarId || !bossType.startsWith('boss_')) return;
    const now = Date.now();
    const cdUntil = room.altarCooldowns[altarId] || 0;
    if (now < cdUntil) {
      wsSend(client, { type: 'toast', message: `⏳ Cooldown altar ${Math.ceil((cdUntil - now) / 1000)}d` });
      return;
    }
    const forcedId = 'altar_' + altarId;
    if (room.enemies.has(forcedId)) {
      wsSend(client, { type: 'toast', message: 'Boss ini sudah aktif di room!' });
      return;
    }
    const altarSpec = WORLD ? WORLD.bossAltars.find((a) => a.id === altarId) : null;
    const sx = altarSpec ? altarSpec.x : (Number.isFinite(msg.x) ? msg.x : client.x);
    const sy = altarSpec ? altarSpec.y : (Number.isFinite(msg.y) ? msg.y : client.y);
    const lvl = altarSpec ? altarSpec.level : Math.max(1, Math.min(9999, Math.round(Number(msg.level) || 60)));
    const e = createServerEnemy(room, bossType, sx, sy, lvl, altarId, forcedId);
    if (!e) return;
    const b = {
      altarId,
      bossType,
      level: e.level,
      hp: e.hp,
      maxHp: e.maxHp,
      x: e.x,
      y: e.y,
      by: client.name,
    };
    if (!room.altarBosses) room.altarBosses = {};
    room.altarBosses[altarId] = b;
    broadcastRoom(room, { type: 'enemy_spawn', enemy: publicEnemySummary(e), by: client.name });
    broadcastRoom(room, { type: 'altar_boss_sync', boss: b, event: 'summon' });
    return;
  }

  if (msg.type === 'altar_boss_hit') {
    const altarId = String(msg.altarId || '').slice(0, 32);
    const forcedId = 'altar_' + altarId;
    if (room.enemies.has(forcedId)) {
      handleMessage(client, JSON.stringify({ type: 'enemy_hit', id: forcedId, dmg: msg.dmg, isCrit: msg.isCrit }));
      return;
    }
    const b = room.altarBosses && room.altarBosses[altarId];
    if (!b) return;
    const dmg = Math.max(0, Math.min(2000000, Math.round(Number(msg.dmg) || 0)));
    if (dmg <= 0) return;
    b.hp = Math.max(0, b.hp - dmg);
    if (b.hp <= 0) {
      delete room.altarBosses[altarId];
      broadcastRoom(room, { type: 'altar_boss_sync', altarId, bossType: b.bossType, event: 'defeated', by: client.name, killerId: client.id });
    } else {
      broadcastRoom(room, { type: 'altar_boss_sync', boss: b, event: 'hp' });
    }
    return;
  }

  if (msg.type === 'altar_boss_pos') {
    const altarId = String(msg.altarId || '').slice(0, 32);
    const b = room.altarBosses && room.altarBosses[altarId];
    if (!b) return;
    if (Number.isFinite(msg.x)) b.x = Math.max(0, Math.min(WORLD_MAX, Math.round(msg.x)));
    if (Number.isFinite(msg.y)) b.y = Math.max(0, Math.min(WORLD_MAX, Math.round(msg.y)));
    broadcastRoom(room, { type: 'altar_boss_pos', altarId, x: b.x, y: b.y }, client.id);
    return;
  }

  if (msg.type === 'ally_summon') {
    const type = String(msg.allyType || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 28);
    if (!type) return;
    broadcastRoom(room, {
      type: 'peer_ally_summon',
      ownerId: client.id,
      ownerName: client.name,
      allyId: String(msg.id || '').slice(0, 32),
      allyType: type,
      x: Number.isFinite(msg.x) ? Math.round(msg.x) : client.x,
      y: Number.isFinite(msg.y) ? Math.round(msg.y) : client.y,
      dur: Math.max(5, Math.min(60, Number(msg.dur) || 30)),
    }, client.id);
    return;
  }
}

function attachWebSocket(socket) {
  const client = {
    id: 'p' + (nextClientId++),
    socket, room: null, name: 'Pengelana', color: '#059669', team: 'SOLO',
    x: 10784, y: 10931, angle: 1.57, hp: 100, maxHp: 100, lvl: 1,
    weaponId: 'wood_sword', armorId: 'traveler_tunic', shieldId: null, weaponVisual: null, outfit: null, mountId: null, scale: 1,
    walking: false, alive: true, closed: false, buf: Buffer.alloc(0), fragOpcode: 0, fragChunks: [],
  };
  socket.setNoDelay(true);

  socket.on('data', (chunk) => {
    if (client.closed) return;
    client.alive = true;
    client.buf = Buffer.concat([client.buf, chunk]);
    if (client.buf.length > MAX_PAYLOAD * 2) { removeClient(client); return; }

    while (client.buf.length >= 2) {
      const b0 = client.buf[0], b1 = client.buf[1];
      const fin = (b0 & 0x80) !== 0;
      const opcode = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      let payloadLen = b1 & 0x7f;
      let offset = 2;

      if (payloadLen === 126) {
        if (client.buf.length < 4) return;
        payloadLen = client.buf.readUInt16BE(2);
        offset = 4;
      } else if (payloadLen === 127) {
        if (client.buf.length < 10) return;
        const bigLen = client.buf.readBigUInt64BE(2);
        if (bigLen > BigInt(MAX_PAYLOAD)) { removeClient(client); return; }
        payloadLen = Number(bigLen);
        offset = 10;
      }
      if (payloadLen > MAX_PAYLOAD) { removeClient(client); return; }
      const maskLen = masked ? 4 : 0;
      if (client.buf.length < offset + maskLen + payloadLen) return;

      let mask = null;
      if (masked) { mask = client.buf.subarray(offset, offset + 4); offset += 4; }
      const raw = client.buf.subarray(offset, offset + payloadLen);
      client.buf = client.buf.subarray(offset + payloadLen);

      const payload = Buffer.from(raw);
      if (masked) for (let i = 0; i < payload.length; i++) payload[i] ^= mask[i & 3];

      if (opcode === 0x8) { try { socket.write(encodeFrame(Buffer.alloc(0), 0x8)); } catch (_) {} removeClient(client); return; }
      if (opcode === 0x9) { try { socket.write(encodeFrame(payload, 0xA)); } catch (_) {} continue; }
      if (opcode === 0xA) { client.alive = true; continue; }

      if (opcode === 0x1 || opcode === 0x2) {
        if (fin) { if (opcode === 0x1) handleMessage(client, payload.toString('utf8')); }
        else { client.fragOpcode = opcode; client.fragChunks = [payload]; }
      } else if (opcode === 0x0 && client.fragOpcode) {
        client.fragChunks.push(payload);
        if (fin) {
          const full = Buffer.concat(client.fragChunks);
          const op = client.fragOpcode;
          client.fragOpcode = 0; client.fragChunks = [];
          if (op === 0x1 && full.length <= MAX_PAYLOAD) handleMessage(client, full.toString('utf8'));
        }
      }
    }
  });

  socket.on('close', () => removeClient(client));
  socket.on('end', () => removeClient(client));
  socket.on('error', () => removeClient(client));
}

const AOI_RADIUS_SQ = 2400 * 2400;
const MAX_NEARBY_PEERS = 16;

// Per-player AOI broadcast (20 Hz): silky-smooth real-time movement of nearby players!
setInterval(() => {
  for (const room of rooms.values()) {
    if (!room.dirty || room.players.size === 0) continue;
    room.dirty = false;
    const all = Array.from(room.players.values());
    const count = all.length;
    for (let i = 0; i < count; i++) {
      const viewer = all[i];
      if (viewer.closed || viewer.socket.destroyed) continue;
      const nearby = [];
      for (let j = 0; j < count; j++) {
        const other = all[j];
        if (other.id === viewer.id) continue;
        const dx = other.x - viewer.x, dy = other.y - viewer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 <= AOI_RADIUS_SQ) nearby.push({ d2, s: publicPlayerSummary(other) });
      }
      if (nearby.length > MAX_NEARBY_PEERS) {
        nearby.sort((a, b) => a.d2 - b.d2);
        nearby.length = MAX_NEARBY_PEERS;
      }
      wsSend(viewer, { type: 'room_state', players: nearby.map((n) => n.s), count });
    }
  }
}, 50);

// Authoritative Shared Room Enemy Simulation + Per-Player AOI Sync (~9 Hz for crisp boss/mob motion!)
const ENEMY_TICK_MS = 110;
setInterval(() => {
  if (!GAME_DATA || !WORLD) return;
  const now = Date.now();
  const dt = ENEMY_TICK_MS / 1000;
  const TILE = GAME_DATA.TILE;

  for (const room of rooms.values()) {
    if (room.players.size === 0) {
      if (room.enemies.size > 0) room.enemies.clear();
      continue;
    }
    const players = Array.from(room.players.values()).filter((p) => !p.closed && !p.socket.destroyed);
    if (!players.length) continue;

    // 1. Spawn wild enemies well-spaced around player clusters (every 3.2s, never clumped!)
    const MIN_SPAWN_SEP = 280;
    const LOCAL_WILD_CAP = 8;
    const ROOM_WILD_CAP = 64;
    const vCx = (GAME_DATA.VILLAGE_CX + 0.5) * TILE, vCy = (GAME_DATA.VILLAGE_CY + 0.5) * TILE;
    const villageSafeR = GAME_DATA.VILLAGE_CORE_SAFE_R * TILE;
    const villageSpawnMinR = (GAME_DATA.VILLAGE_CORE_SAFE_R + 2) * TILE;
    if (now - room.lastSpawnAt >= 3200) {
      room.lastSpawnAt = now;
      let totalWild = 0;
      for (const e of room.enemies.values()) if (!e.isBoss) totalWild++;
      if (totalWild < ROOM_WILD_CAP) {
        const checkedCenters = [];
        for (const p of players) {
          if (totalWild >= ROOM_WILD_CAP) break;
          if (checkedCenters.some((c) => Math.hypot(c.x - p.x, c.y - p.y) < 820)) continue;
          checkedCenters.push({ x: p.x, y: p.y });
          // Don't try spawning while player is deep inside the safe Core Village
          if (Math.hypot(p.x - vCx, p.y - vCy) < villageSafeR - 2 * TILE) continue;
          const btx = Math.max(0, Math.min(GAME_DATA.MAP_W - 1, Math.floor(p.x / TILE)));
          const bty = Math.max(0, Math.min(GAME_DATA.MAP_H - 1, Math.floor(p.y / TILE)));
          const biome = WORLD.getBiomeAtTile(btx, bty);
          const pool = BIOME_ENEMY_POOLS[biome];
          if (!pool || !pool.length) continue;
          const isOuterVillage = biome === 'village';
          const localCap = isOuterVillage ? 5 : LOCAL_WILD_CAP;
          const minSep = isOuterVillage ? 360 : MIN_SPAWN_SEP;
          const safePad = isOuterVillage ? 90 : 140;
          let localWild = 0;
          for (const e of room.enemies.values()) {
            if (!e.isBoss && Math.hypot(e.x - p.x, e.y - p.y) < 1350) localWild++;
          }
          if (localWild >= localCap) continue;
          const want = Math.min(2, localCap - localWild, ROOM_WILD_CAP - totalWild);
          for (let i = 0; i < want; i++) {
            const [etype, lo, hi] = pool[Math.floor(Math.random() * pool.length)];
            // Try up to 6 candidate points to guarantee wide spacing from houses & other enemies!
            for (let attempt = 0; attempt < 6; attempt++) {
              const ang = Math.random() * Math.PI * 2;
              const d = 480 + Math.random() * 760;
              const ex = Math.max(300, Math.min(WORLD_MAX - 300, p.x + Math.cos(ang) * d));
              const ey = Math.max(300, Math.min(WORLD_MAX - 300, p.y + Math.sin(ang) * d));
              if (WORLD.isSolidTile(WORLD.getTile(Math.floor(ex / TILE), Math.floor(ey / TILE)))) continue;
              if (Math.hypot(ex - vCx, ey - vCy) < villageSpawnMinR) continue;
              if (isInSafeZone(ex, ey, safePad)) continue;
              let tooClose = false;
              for (const other of room.enemies.values()) {
                if (Math.hypot(other.x - ex, other.y - ey) < minSep) { tooClose = true; break; }
              }
              if (tooClose) continue;
              const lvl = lo + Math.floor(Math.random() * (hi - lo + 1));
              createServerEnemy(room, etype, ex, ey, lvl, null);
              totalWild++;
              break;
            }
          }
        }
      }
    }

    // 2. Move enemies with anti-swarm cap (max 2 wild chasers/player), leash, core village safe zone & separation
    const MAX_WILD_CHASERS = 2;
    const WILD_AGGRO_R = 330;
    const WILD_LEASH_R = 580;

    // Pre-assign at most MAX_WILD_CHASERS closest wild monsters per player so mobs don't gang up!
    const allowedChasers = new Set();
    for (const p of players) {
      if (isInSafeZone(p.x, p.y, -24)) continue;
      const cands = [];
      for (const e of room.enemies.values()) {
        if (e.isBoss) continue;
        const d = Math.hypot(p.x - e.x, p.y - e.y);
        const aggroR = e.attackers.has(p.id) ? 460 : WILD_AGGRO_R;
        if (d < aggroR && Math.hypot(e.x - e.homeX, e.y - e.homeY) < WILD_LEASH_R) {
          cands.push({ id: e.id, d: e.attackers.has(p.id) ? d * 0.5 : d });
        }
      }
      cands.sort((a, b) => a.d - b.d);
      for (let i = 0; i < Math.min(MAX_WILD_CHASERS, cands.length); i++) allowedChasers.add(cands[i].id);
    }

    const allEnemies = Array.from(room.enemies.values());
    for (const e of allEnemies) {
      let bestP = null, bestD = Infinity, anyPlayerD = Infinity;
      for (const p of players) {
        const d = Math.hypot(p.x - e.x, p.y - e.y);
        if (d < anyPlayerD) anyPlayerD = d;
        // Wild enemies ignore players inside Desa Rimbun or sheltering near any random house;
        // Bosses still fight players near their Altar (while staying outside safe zones themselves!).
        const playerSafe = isInSafeZone(p.x, p.y, -24);
        if (playerSafe && (!e.isBoss || Math.hypot(p.x - e.homeX, p.y - e.homeY) > 460)) continue;
        if (d < bestD) { bestD = d; bestP = p; }
      }
      if (!e.isBoss) {
        if (anyPlayerD <= 1850) e.lastNearPlayerAt = now;
        else if (now - e.lastNearPlayerAt > 12000) { room.enemies.delete(e.id); continue; }
      }
      const aggro = e.isBoss ? 960 : (bestP && e.attackers.has(bestP.id) ? 460 : WILD_AGGRO_R);
      const stopR = e.isBoss ? Math.max(58, (e.r || 42) + 22) : ((e.r || 20) + 42);
      const spd = e.spd * (e.isBoss && e.enraged ? 1.28 : 1) * (now < e.slowUntil ? 0.55 : 1);

      // Push enemy out if somehow inside Village or any House Safe Zone
      pushOutSafeZones(e, e.r || 20);

      if (e.isBoss) {
        const dHome = Math.hypot(e.x - e.homeX, e.y - e.homeY);
        if (dHome > 960 || !bestP || bestD > aggro + 140) {
          if (dHome > 24) {
            const ang = Math.atan2(e.homeX - e.x, e.homeY - e.y);
            e.x += Math.sin(ang) * spd * 1.55 * dt;
            e.y += Math.cos(ang) * spd * 1.55 * dt;
            e.yaw = ang;
          }
          if (e.hp < e.maxHp) e.hp = Math.min(e.maxHp, Math.round(e.hp + e.maxHp * 0.04 * dt));
          continue;
        }
        // Always rotate toward the active target even in melee range!
        const faceAng = Math.atan2(bestP.x - e.x, bestP.y - e.y);
        e.yaw = faceAng;
        // Phase 2 Enrage (< 50% HP)
        if (!e.enraged && e.hp <= e.maxHp * 0.5) {
          e.enraged = true;
          broadcastNearby(room, e.x, e.y, { type: 'boss_enrage', id: e.id, bossType: e.type, x: Math.round(e.x), y: Math.round(e.y) });
        }
        // Authoritative Boss Special Skill Casts (6 patterns including active Charge Rush!)
        if (now >= (e.nextCastAt || 0)) {
          const spec = GAME_DATA.ENEMY_TYPES[e.type] || {};
          const skId = GAME_DATA.BOSS_SKILL_BY_TYPE[e.type] || spec.dropSkill;
          const sp = skId ? GAME_DATA.SPELLS[skId] : null;
          const aim = sp ? sp.aim : 'ground';
          const basePatterns = aim === 'self'
            ? ['nova_burst', 'charge_rush', 'shockwave_slam', 'pillar_barrage']
            : aim === 'dash'
              ? ['charge_rush', 'shockwave_slam', 'cone_volley', 'pillar_barrage']
              : aim === 'cone' || aim === 'line'
                ? ['cone_volley', 'charge_rush', 'nova_burst', 'pillar_barrage']
                : ['pillar_barrage', 'charge_rush', 'vortex_poison', 'shockwave_slam'];
          const pattern = basePatterns[e.castIndex % basePatterns.length];
          e.castIndex = (e.castIndex || 0) + 1;
          e.nextCastAt = now + (e.enraged ? 2300 + Math.random() * 800 : 3300 + Math.random() * 1000);

          const ang = faceAng;
          const color = (sp && sp.color) || spec.accent || '#f97316';
          const skillName = (sp && sp.name) || 'Jurus Boss';
          const castDmg = Math.round(e.dmg * (e.enraged ? 1.35 : 1.0));
          const targets = [];
          if (pattern === 'pillar_barrage') {
            const cnt = e.enraged ? 5 : 3;
            for (let ti = 0; ti < cnt; ti++) {
              const a2 = Math.random() * Math.PI * 2;
              const rr = ti === 0 ? 0 : (75 + Math.random() * 155);
              targets.push({ x: Math.round(bestP.x + Math.cos(a2) * rr), y: Math.round(bestP.y + Math.sin(a2) * rr) });
            }
          } else if (pattern === 'charge_rush') {
            const dashD = Math.min(280, Math.max(130, bestD + 60));
            let dx = e.x + Math.sin(ang) * dashD, dy = e.y + Math.cos(ang) * dashD;
            if (Math.hypot(dx - e.homeX, dy - e.homeY) > 840) {
              const ha = Math.atan2(dy - e.homeY, dx - e.homeX);
              dx = e.homeX + Math.cos(ha) * 820; dy = e.homeY + Math.sin(ha) * 820;
            }
            if (!isInSafeZone(dx, dy, 40)) { e.x = Math.round(dx); e.y = Math.round(dy); }
            targets.push({ x: Math.round(e.x), y: Math.round(e.y) });
          }
          broadcastNearby(room, e.x, e.y, {
            type: 'boss_cast',
            id: e.id,
            bossType: e.type,
            skillName,
            pattern,
            color,
            x: Math.round(e.x),
            y: Math.round(e.y),
            tx: Math.round(bestP.x),
            ty: Math.round(bestP.y),
            angle: Number(ang.toFixed(2)),
            radius: pattern === 'shockwave_slam' ? (e.enraged ? 265 : 225) : 135,
            count: pattern === 'nova_burst' ? (e.enraged ? 14 : 10) : (e.enraged ? 7 : 5),
            dmg: castDmg,
            enraged: e.enraged,
            poison: !!(spec.poisonPct || e.type === 'boss_venom'),
            targets,
          });
        }
      }

      const canChase = e.isBoss || allowedChasers.has(e.id);
      if (canChase && bestP && bestD < aggro) {
        const ang = Math.atan2(bestP.x - e.x, bestP.y - e.y);
        e.yaw = ang;
        let mx = 0, my = 0;
        if (bestD > stopR) {
          mx = Math.sin(ang) * spd * dt;
          my = Math.cos(ang) * spd * dt;
        } else if (e.isBoss) {
          // Active boss combat strafing & circling in melee range so bosses NEVER look frozen!
          const strafeSign = Math.sin(now * 0.0014 + (e.castIndex || 0)) >= 0 ? 1 : -1;
          const perp = ang + strafeSign * (Math.PI / 2);
          const strafeSpd = spd * 0.58;
          mx = Math.sin(perp) * strafeSpd * dt;
          my = Math.cos(perp) * strafeSpd * dt;
          if (bestD < stopR * 0.62) {
            mx -= Math.sin(ang) * spd * 0.3 * dt;
            my -= Math.cos(ang) * spd * 0.3 * dt;
          }
        }
        if (mx !== 0 || my !== 0) {
          let nx = Math.max(160, Math.min(WORLD_MAX - 160, e.x + mx));
          let ny = Math.max(160, Math.min(WORLD_MAX - 160, e.y + my));
          // Strictly block enemies from stepping into Village or any House Safe Zone
          const nextPos = { x: nx, y: ny };
          pushOutSafeZones(nextPos, e.r || 20);
          nx = nextPos.x; ny = nextPos.y;
          if (!e.isBoss && WORLD.isSolidTile(WORLD.getTile(Math.floor(nx / TILE), Math.floor(ny / TILE)))) {
            const txOk = !WORLD.isSolidTile(WORLD.getTile(Math.floor(nx / TILE), Math.floor(e.y / TILE))) && !isInSafeZone(nx, e.y, e.r || 20);
            const tyOk = !WORLD.isSolidTile(WORLD.getTile(Math.floor(e.x / TILE), Math.floor(ny / TILE))) && !isInSafeZone(e.x, ny, e.r || 20);
            if (txOk) e.x = nx;
            if (tyOk) e.y = ny;
          } else {
            e.x = nx; e.y = ny;
          }
        }
      } else if (!e.isBoss) {
        // Return toward home when leashed or not among the active chasers
        const dHome = Math.hypot(e.x - e.homeX, e.y - e.homeY);
        if (dHome > 140) {
          const ang = Math.atan2(e.homeX - e.x, e.homeY - e.y);
          const nx = e.x + Math.sin(ang) * spd * 0.75 * dt;
          const ny = e.y + Math.cos(ang) * spd * 0.75 * dt;
          if (!isInSafeZone(nx, ny, e.r || 20) && !WORLD.isSolidTile(WORLD.getTile(Math.floor(nx / TILE), Math.floor(ny / TILE)))) {
            e.x = nx; e.y = ny; e.yaw = ang;
          }
        }
      }

      // Enemy-vs-Enemy separation so wild mobs never stack on top of each other!
      if (!e.isBoss) {
        const minSep = 115;
        let sx = 0, sy = 0;
        for (const o of allEnemies) {
          if (o === e || o.isBoss) continue;
          const dx = e.x - o.x, dy = e.y - o.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > 0.01 && d2 < minSep * minSep) {
            const d = Math.sqrt(d2);
            const push = (minSep - d) * 0.35;
            sx += (dx / d) * push;
            sy += (dy / d) * push;
          }
        }
        if (sx !== 0 || sy !== 0) {
          const nx = Math.max(160, Math.min(WORLD_MAX - 160, e.x + sx));
          const ny = Math.max(160, Math.min(WORLD_MAX - 160, e.y + sy));
          if (!isInSafeZone(nx, ny, e.r || 20) && !WORLD.isSolidTile(WORLD.getTile(Math.floor(nx / TILE), Math.floor(ny / TILE)))) {
            e.x = nx; e.y = ny;
          }
        }
      }
    }

    // 3. Per-player AOI broadcast of shared enemies
    for (const viewer of players) {
      wsSend(viewer, { type: 'room_enemies', enemies: getNearbyEnemiesFor(room, viewer) });
    }
  }
}, ENEMY_TICK_MS);

// World-map peer coordinates & live HP (every 1s) so Full Map & Party HUD track all players accurately
setInterval(() => {
  for (const room of rooms.values()) {
    if (room.players.size === 0) continue;
    const list = [];
    for (const c of room.players.values()) {
      list.push({
        id: c.id, name: c.name, color: c.color, lvl: c.lvl, team: c.team || 'SOLO',
        x: c.x, y: c.y, hp: c.hp, maxHp: c.maxHp, mountId: c.mountId || null,
      });
    }
    broadcastRoom(room, { type: 'map_peers', players: list, count: room.players.size });
  }
}, 1000);

setInterval(() => {
  const ping = encodeFrame(Buffer.alloc(0), 0x9);
  for (const room of rooms.values()) {
    for (const c of room.players.values()) {
      if (!c.alive) { removeClient(c); continue; }
      c.alive = false;
      try { c.socket.write(ping); } catch (_) { removeClient(c); }
    }
  }
}, 25000);

/* =========================================================
   HTTP SERVER & REST API
   ========================================================= */
function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  });
  res.end(body);
}

function sendFile(res, filePath, contentType, cacheControl = 'no-cache') {
  fs.readFile(filePath, (err, buf) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
      return;
    }
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': cacheControl,
      'Content-Length': buf.length,
    });
    res.end(buf);
  });
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) { reject(new Error('Body too large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
      catch (_) { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

function stripGamePrefix(urlPath) {
  if (urlPath === '/game3d' || urlPath === '/game3d/') return '/';
  if (urlPath.startsWith('/game3d/')) return urlPath.slice(7);
  return urlPath;
}

const server = http.createServer(async (req, res) => {
  const fullUrl = req.url || '/';
  const qIdx = fullUrl.indexOf('?');
  const rawPath = qIdx >= 0 ? fullUrl.slice(0, qIdx) : fullUrl;
  const qs = qIdx >= 0 ? fullUrl.slice(qIdx) : '';
  if (rawPath === '/game3d') {
    res.writeHead(302, { Location: '/game3d/' + qs });
    res.end();
    return;
  }
  const p = stripGamePrefix(rawPath);

  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {});
    return;
  }

  // Static PWA files
  if (p === '/' || p === '/index.html') { sendFile(res, INDEX_PATH, 'text/html; charset=utf-8', 'no-cache'); return; }
  if (p === '/manifest.json') { sendFile(res, MANIFEST_PATH, 'application/manifest+json; charset=utf-8', 'max-age=300'); return; }
  if (p === '/sw.js') { sendFile(res, SW_PATH, 'application/javascript; charset=utf-8', 'no-cache'); return; }
  if (p === '/icon-192.png') { sendFile(res, ICON_192_PATH, 'image/png', 'max-age=86400'); return; }
  if (p === '/icon-512.png') { sendFile(res, ICON_512_PATH, 'image/png', 'max-age=86400'); return; }
  if (/^\/(game-data|models-3d|engine-3d)\.js$/.test(p)) {
    sendFile(res, path.join(DIR, p.slice(1)), 'application/javascript; charset=utf-8', 'no-cache');
    return;
  }
  if (p === '/vendor/three.module.min.js') {
    sendFile(res, path.join(DIR, 'vendor', 'three.module.min.js'), 'application/javascript; charset=utf-8', 'public, max-age=86400');
    return;
  }
  if (p === '/refs' || p === '/refs/' || p === '/refs/index.html') {
    sendFile(res, path.join(DIR, 'refs', 'index.html'), 'text/html; charset=utf-8', 'no-cache');
    return;
  }
  if (/^\/refs\/3d-sheet-[1-5]-[a-z-]+\.jpg$/.test(p)) {
    sendFile(res, path.join(DIR, p.slice(1)), 'image/jpeg', 'public, max-age=86400');
    return;
  }
  if (/^\/sfx\/[a-z0-9_]+\.(wav|ogg)$/.test(p)) {
    const ct = p.endsWith('.ogg') ? 'audio/ogg' : 'audio/wav';
    sendFile(res, path.join(DIR, p.slice(1)), ct, 'public, max-age=86400');
    return;
  }
  if (p === '/verdantia3d-app.apk') {
    const apkPath = '/root/verdantia-capacitor/android/app/build/outputs/apk/debug/app-debug.apk';
    fs.stat(apkPath, (err, st) => {
      if (err || !st.isFile()) { res.writeHead(404); res.end('APK Not Found'); return; }
      res.writeHead(200, {
        'Content-Type': 'application/vnd.android.package-archive',
        'Content-Disposition': 'attachment; filename="verdantia3d-app.apk"',
        'Content-Length': st.size,
        'Cache-Control': 'no-cache',
      });
      fs.createReadStream(apkPath).pipe(res);
    });
    return;
  }
  if (p === '/verdantia-godot4.apk') {
    const apkPath = '/root/verdantia-godot4/build/verdantia-godot4.apk';
    fs.stat(apkPath, (err, st) => {
      if (err || !st.isFile()) { res.writeHead(404); res.end('APK Not Found'); return; }
      res.writeHead(200, {
        'Content-Type': 'application/vnd.android.package-archive',
        'Content-Disposition': 'attachment; filename="verdantia-godot4.apk"',
        'Content-Length': st.size,
        'Cache-Control': 'no-cache',
      });
      fs.createReadStream(apkPath).pipe(res);
    });
    return;
  }
  if (p === '/verdantia-cpp.apk') {
    const apkPath = '/root/verdantia-cpp/build/verdantia-cpp.apk';
    fs.stat(apkPath, (err, st) => {
      if (err || !st.isFile()) { res.writeHead(404); res.end('APK Not Found'); return; }
      res.writeHead(200, {
        'Content-Type': 'application/vnd.android.package-archive',
        'Content-Disposition': 'attachment; filename="verdantia-cpp.apk"',
        'Content-Length': st.size,
        'Cache-Control': 'no-cache',
      });
      fs.createReadStream(apkPath).pipe(res);
    });
    return;
  }
  if (/^\/bgm\/[a-z0-9_]+\.(mp3|ogg)$/.test(p)) {
    const filePath = path.join(DIR, p.slice(1));
    const ct = p.endsWith('.ogg') ? 'audio/ogg' : 'audio/mpeg';
    fs.stat(filePath, (err, st) => {
      if (err || !st.isFile()) { res.writeHead(404); res.end('Not Found'); return; }
      const total = st.size;
      const range = req.headers.range;
      if (range) {
        const m = /^bytes=(\d*)-(\d*)$/.exec(range);
        const start = m && m[1] ? parseInt(m[1], 10) : 0;
        const end = m && m[2] ? Math.min(total - 1, parseInt(m[2], 10)) : total - 1;
        if (start >= total || start > end) { res.writeHead(416, { 'Content-Range': `bytes */${total}` }); res.end(); return; }
        res.writeHead(206, {
          'Content-Type': ct, 'Accept-Ranges': 'bytes',
          'Content-Range': `bytes ${start}-${end}/${total}`,
          'Content-Length': end - start + 1, 'Cache-Control': 'public, max-age=86400',
        });
        fs.createReadStream(filePath, { start, end }).pipe(res);
      } else {
        res.writeHead(200, {
          'Content-Type': ct, 'Accept-Ranges': 'bytes',
          'Content-Length': total, 'Cache-Control': 'public, max-age=86400',
        });
        fs.createReadStream(filePath).pipe(res);
      }
    });
    return;
  }

  // Rooms listing
  if (req.method === 'GET' && p === '/api/rooms') {
    let totalOnline = 0, publicOnline = 0;
    const list = [];
    for (const r of rooms.values()) {
      totalOnline += r.players.size;
      if (r.code === 'PUBLIK') publicOnline = r.players.size;
      if (r.players.size > 0) list.push({ code: r.code, players: r.players.size });
    }
    list.sort((a, b) => (a.code === 'PUBLIK' ? -1 : b.code === 'PUBLIK' ? 1 : b.players - a.players));
    sendJson(res, 200, { publicOnline, totalOnline, rooms: list.slice(0, 12) });
    return;
  }

  // Global & Live Room Leaderboard (Level, Costumes, Boss Kills)
  if (req.method === 'GET' && p === '/api/leaderboard') {
    const entriesByKey = new Map();
    const onlineNames = new Set();
    let totalOnline = 0;

    // 1. Seed from persisted Cloud Save accounts
    for (const u of Object.values(usersDb)) {
      if (!u) continue;
      const sv = (u.save && typeof u.save === 'object') ? u.save : {};
      const name = sanitizeName(u.displayName || sv.name || u.username);
      const level = Math.max(1, Math.min(9999, Math.round(Number(sv.level) || 1)));
      const costumes = Array.isArray(sv.ownedCostumes) ? sv.ownedCostumes.length : 0;
      const fallbackBoss = (Array.isArray(sv.unlockedSpells) ? sv.unlockedSpells.length : 0) + (sv.bossDefeated ? 1 : 0);
      const bossKills = Math.max(Math.round(Number(sv.bossKills) || 0), fallbackBoss);
      const key = name.toLowerCase();
      entriesByKey.set(key, {
        name,
        cloak: sanitizeColor(u.cloak || sv.cloak),
        level,
        costumes,
        bossKills,
        petId: sanitizePetId(sv.activePet),
        online: false,
        isDev: u.username === 'bisma',
      });
    }

    // 2. Merge live online players (guests + fresher cloud sessions)
    for (const r of rooms.values()) {
      for (const c of r.players.values()) {
        if (c.closed || c.socket.destroyed) continue;
        totalOnline++;
        const name = sanitizeName(c.name);
        const key = name.toLowerCase();
        onlineNames.add(key);
        const prev = entriesByKey.get(key);
        if (prev) {
          prev.online = true;
          prev.level = Math.max(prev.level, Math.round(Number(c.lvl) || 1));
          prev.costumes = Math.max(prev.costumes, Number(c.costumeCount) || 0);
          prev.bossKills = Math.max(prev.bossKills, Number(c.bossKills) || 0);
          if (c.petId) prev.petId = c.petId;
          if (c.color) prev.cloak = sanitizeColor(c.color);
        } else {
          entriesByKey.set(key, {
            name,
            cloak: sanitizeColor(c.color),
            level: Math.max(1, Math.min(9999, Math.round(Number(c.lvl) || 1))),
            costumes: Number(c.costumeCount) || 0,
            bossKills: Number(c.bossKills) || 0,
            petId: c.petId || null,
            online: true,
            isDev: false,
          });
        }
      }
    }

    const all = Array.from(entriesByKey.values());
    const byLevel = [...all].sort((a, b) => b.level - a.level || b.bossKills - a.bossKills || b.costumes - a.costumes).slice(0, 25);
    const byCostumes = [...all].sort((a, b) => b.costumes - a.costumes || b.level - a.level).slice(0, 25);
    const byBossKills = [...all].sort((a, b) => b.bossKills - a.bossKills || b.level - a.level).slice(0, 25);
    sendJson(res, 200, {
      ok: true,
      totalAccounts: Object.keys(usersDb).length,
      totalOnline,
      byLevel,
      byCostumes,
      byBossKills,
    });
    return;
  }

  // Auth: Register
  if (req.method === 'POST' && p === '/api/auth/register') {
    let body;
    try { body = await readJsonBody(req); } catch (e) { sendJson(res, 400, { ok: false, error: 'Payload tidak valid.' }); return; }
    const username = String(body.username || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!/^[a-z0-9_]{3,16}$/.test(username)) {
      sendJson(res, 400, { ok: false, error: 'Username 3–16 karakter (huruf kecil, angka, _).' });
      return;
    }
    if (password.length < 4 || password.length > 64) {
      sendJson(res, 400, { ok: false, error: 'Password minimal 4 karakter.' });
      return;
    }
    if (usersDb[username]) {
      sendJson(res, 409, { ok: false, error: 'Username sudah terdaftar.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const now = Date.now();
    usersDb[username] = {
      username,
      displayName: sanitizeName(body.displayName || username),
      cloak: sanitizeColor(body.cloak),
      salt,
      hash: hashPassword(password, salt),
      save: null,
      layout: null,
      bgm: 'auto',
      createdAt: now,
      updatedAt: now,
    };
    persistUsers();
    sendJson(res, 200, { ok: true, token: signToken(username), user: publicUser(usersDb[username]) });
    return;
  }

  // Auth: Login
  if (req.method === 'POST' && p === '/api/auth/login') {
    let body;
    try { body = await readJsonBody(req); } catch (_) { sendJson(res, 400, { ok: false, error: 'Payload tidak valid.' }); return; }
    const username = String(body.username || '').trim().toLowerCase();
    const password = String(body.password || '');
    const u = usersDb[username];
    if (!u || !verifyPassword(password, u.salt, u.hash)) {
      sendJson(res, 401, { ok: false, error: 'Username atau password salah.' });
      return;
    }
    sendJson(res, 200, { ok: true, token: signToken(username), user: publicUser(u) });
    return;
  }

  // Auth: Me
  if (req.method === 'GET' && p === '/api/me') {
    const uname = verifyToken(req.headers['authorization']);
    if (!uname) { sendJson(res, 401, { ok: false, error: 'Sesi berakhir.' }); return; }
    sendJson(res, 200, { ok: true, user: publicUser(usersDb[uname]) });
    return;
  }

  // Cloud Save
  if (req.method === 'POST' && p === '/api/save') {
    const uname = verifyToken(req.headers['authorization']);
    if (!uname) { sendJson(res, 401, { ok: false, error: 'Belum login.' }); return; }
    let body;
    try { body = await readJsonBody(req); } catch (_) { sendJson(res, 400, { ok: false, error: 'Payload terlalu besar / rusak.' }); return; }
    const u = usersDb[uname];
    if (typeof body.displayName === 'string') u.displayName = sanitizeName(body.displayName);
    if (typeof body.cloak === 'string') u.cloak = sanitizeColor(body.cloak);
    if (body.save && typeof body.save === 'object') u.save = body.save;
    if (body.layout && typeof body.layout === 'object') u.layout = body.layout;
    if (typeof body.bgm === 'string') u.bgm = body.bgm.slice(0, 24);
    if (typeof body.defaultBgm === 'string') u.defaultBgm = body.defaultBgm.slice(0, 24);
    if (Number.isFinite(body.zoom)) u.zoom = Math.max(0.7, Math.min(1.45, Number(body.zoom)));
    u.updatedAt = Date.now();
    persistUsers();
    sendJson(res, 200, { ok: true, updatedAt: u.updatedAt });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found');
});

server.on('upgrade', (req, socket) => {
  const p = stripGamePrefix((req.url || '/').split('?')[0]);
  if (p !== '/ws') {
    socket.write('HTTP/1.1 404 Not Found\r\n\r\n');
    socket.destroy();
    return;
  }
  const key = req.headers['sec-websocket-key'];
  if (!key) {
    socket.write('HTTP/1.1 400 Bad Request\r\n\r\n');
    socket.destroy();
    return;
  }
  const accept = crypto.createHash('sha1').update(key + WS_GUID).digest('base64');
  socket.write(
    'HTTP/1.1 101 Switching Protocols\r\n' +
    'Upgrade: websocket\r\n' +
    'Connection: Upgrade\r\n' +
    `Sec-WebSocket-Accept: ${accept}\r\n\r\n`
  );
  attachWebSocket(socket);
});

import('./game-data.js')
  .then((mod) => {
    GAME_DATA = mod;
    WORLD = mod.generateWorldData();
    WORLD.props = []; // Server only needs tiles, biomes & boss altars (save RAM)
    server.listen(PORT, HOST, () => {
      console.log(`Verdantia 3D HTTP+WS+Auth+SharedEnemies server listening on http://${HOST}:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to load game-data.js:', err);
    process.exit(1);
  });
