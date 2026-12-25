'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const HOST = '127.0.0.1';
const PORT = 8094;
const WORLD_MAX = 20480; // 320 * 64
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
  const allowedShapes = ['sword', 'dagger', 'axe', 'scimitar', 'spear', 'blade'];
  const shape = allowedShapes.includes(wv.shape) ? wv.shape : 'sword';
  return {
    shape,
    bladeColor: sanitizeColor(wv.bladeColor || '#e2e8f0'),
    hiltColor: sanitizeColor(wv.hiltColor || '#f59e0b'),
    gemColor: typeof wv.gemColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(wv.gemColor) ? wv.gemColor : null,
  };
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
    zoom: Number.isFinite(u.zoom) ? Math.max(0.7, Math.min(1.45, Number(u.zoom))) : 1,
    updatedAt: u.updatedAt || u.createdAt,
  };
}

/* =========================================================
   MULTIPLAYER ROOMS (WebSocket RFC 6455)
   ========================================================= */
const rooms = new Map();
let nextClientId = 1;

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
      structures: [],
      dirty: false,
    };
    rooms.set(key, room);
  }
  return room;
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
    walking: c.walking,
    scale: c.scale || 1,
    mountId: c.mountId || null,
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
    client.x = Number.isFinite(msg.x) ? Math.max(0, Math.min(WORLD_MAX, Math.round(msg.x))) : 5152;
    client.y = Number.isFinite(msg.y) ? Math.max(0, Math.min(WORLD_MAX, Math.round(msg.y))) : 5152;
    client.angle = Number.isFinite(msg.angle) ? Number(msg.angle.toFixed(2)) : 1.57;
    client.hp = Number.isFinite(msg.hp) ? msg.hp : 100;
    client.maxHp = Number.isFinite(msg.maxHp) ? msg.maxHp : 100;
    client.lvl = Number.isFinite(msg.lvl) ? msg.lvl : 1;
    client.weaponId = String(msg.weaponId || 'wood_sword').slice(0, 40);
    client.armorId = String(msg.armorId || 'traveler_tunic').slice(0, 40);
    client.shieldId = msg.shieldId ? String(msg.shieldId).slice(0, 40) : null;
    client.weaponVisual = sanitizeWeaponVisual(msg.weaponVisual);
    client.walking = false;

    const existing = [];
    for (const other of room.players.values()) existing.push(publicPlayerSummary(other));
    room.players.set(client.id, client);

    wsSend(client, {
      type: 'welcome',
      id: client.id,
      room: code,
      count: room.players.size,
      players: existing,
      shrines: room.shrines,
      boss: room.boss,
      altarBosses: Object.values(room.altarBosses || {}),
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
    if (Number.isFinite(msg.scale)) client.scale = Math.max(0.5, Math.min(3, Number(msg.scale)));
    if (msg.mountId !== undefined) client.mountId = ['flying_fish','galaxy_ship','sky_dragon'].includes(msg.mountId) ? msg.mountId : null;
    client.walking = !!msg.walking;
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
    if (!['slash', 'magic', 'dash', 'emote'].includes(kind)) return;
    broadcastRoom(room, {
      type: 'peer_action',
      id: client.id,
      kind,
      spellId: typeof msg.spellId === 'string' ? msg.spellId.slice(0, 24) : undefined,
      angle: Number.isFinite(msg.angle) ? Number(msg.angle.toFixed(2)) : client.angle,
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

  if (msg.type === 'shrine') {
    const idx = Number(msg.id);
    if (!Number.isInteger(idx) || idx < 0 || idx > 3) return;
    if (!room.shrines[idx]) {
      room.shrines[idx] = true;
      if (room.shrines.every(Boolean) && !room.boss.defeated && !room.boss.alive) {
        room.boss = { alive: true, hp: 1400, maxHp: 1400, defeated: false };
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

  if (msg.type === 'boss_hit') {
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
    const maxHp = Math.max(1000, Math.min(500000000, Math.round(Number(msg.maxHp) || 42000)));
    const level = Math.max(1, Math.min(9999, Math.round(Number(msg.level) || 60)));
    const b = {
      altarId,
      bossType,
      level,
      hp: maxHp,
      maxHp,
      x: Number.isFinite(msg.x) ? Math.max(0, Math.min(WORLD_MAX, Math.round(msg.x))) : 5152,
      y: Number.isFinite(msg.y) ? Math.max(0, Math.min(WORLD_MAX, Math.round(msg.y))) : 5152,
      by: client.name,
    };
    if (!room.altarBosses) room.altarBosses = {};
    room.altarBosses[altarId] = b;
    broadcastRoom(room, { type: 'altar_boss_sync', boss: b, event: 'summon' });
    return;
  }

  if (msg.type === 'altar_boss_hit') {
    const altarId = String(msg.altarId || '').slice(0, 32);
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
    x: 5152, y: 5152, angle: 1.57, hp: 100, maxHp: 100, lvl: 1,
    weaponId: 'wood_sword', armorId: 'traveler_tunic', weaponVisual: null,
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

// Per-player AOI broadcast (12.5 Hz): each client only receives full 3D state of nearby players!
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
}, 80);

// Low-frequency world-map peer coordinates (every 2s) so Full Map tracks all players cheaply
setInterval(() => {
  for (const room of rooms.values()) {
    if (room.players.size <= 1) continue;
    const list = [];
    for (const c of room.players.values()) {
      list.push({ id: c.id, name: c.name, lvl: c.lvl, team: c.team || 'SOLO', x: c.x, y: c.y });
    }
    broadcastRoom(room, { type: 'map_peers', players: list, count: room.players.size });
  }
}, 2000);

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
    if (typeof body.bgm === 'string') u.bgm = body.bgm.slice(0, 20);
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

server.listen(PORT, HOST, () => {
  console.log(`Verdantia 3D HTTP+WS+Auth server listening on http://${HOST}:${PORT}`);
});
