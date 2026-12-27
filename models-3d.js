import * as THREE from './vendor/three.module.min.js';

const matCache = new Map();
const geoCache = new Map();
const texCache = new Map();

/* =========================================================
   PROCEDURAL PAINTED TEXTURES (cached once, ultra-low RAM)
   ========================================================= */
function makeTex(key, size, drawFn) {
  let t = texCache.get(key);
  if (t) return t;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  drawFn(ctx, size);
  t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  texCache.set(key, t);
  return t;
}

export function getHeroFaceTex(eyeColor = '#1e293b', beard = false) {
  return makeTex(`face_${eyeColor}_${beard ? 1 : 0}`, 128, (ctx, s) => {
    ctx.fillStyle = '#fcd5b5';
    ctx.fillRect(0, 0, s, s);
    // Soft cheek blush
    ctx.fillStyle = 'rgba(244,114,182,0.28)';
    ctx.beginPath(); ctx.ellipse(s * 0.27, s * 0.63, 11, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(s * 0.73, s * 0.63, 11, 6, 0, 0, Math.PI * 2); ctx.fill();
    // Expressive anime/chibi eyes (Sheet 1)
    for (const ex of [0.34, 0.66]) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(s * ex, s * 0.5, 11, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = eyeColor;
      ctx.beginPath(); ctx.ellipse(s * ex, s * 0.51, 8, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(s * ex, s * 0.52, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(s * ex - 3, s * 0.46, 3.2, 0, Math.PI * 2); ctx.fill();
      // Eyebrow
      ctx.strokeStyle = '#5c2d16'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(s * (ex - 0.09), s * 0.35); ctx.lineTo(s * (ex + 0.09), s * 0.35); ctx.stroke();
    }
    // Smile
    ctx.strokeStyle = '#9a4d34'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(s * 0.5, s * 0.67, 8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    if (beard) {
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.moveTo(s * 0.22, s * 0.7); ctx.quadraticCurveTo(s * 0.5, s * 1.05, s * 0.78, s * 0.7); ctx.fill();
    }
  });
}

function getStoneTex(base = '#78716c', line = '#44403c') {
  return makeTex(`stone_${base}_${line}`, 64, (ctx, s) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = line; ctx.lineWidth = 2;
    for (let y = 0; y < s; y += 16) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y); ctx.stroke();
      const off = (y / 16) % 2 === 0 ? 0 : 16;
      for (let x = off; x < s; x += 32) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 16); ctx.stroke();
      }
    }
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect((i * 19) % s, (i * 27) % s, 6, 4);
    }
  });
}

function getRoofTex(base = '#b45309', dark = '#7c2d12') {
  return makeTex(`roof_${base}_${dark}`, 64, (ctx, s) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = dark; ctx.lineWidth = 2;
    for (let y = 8; y <= s; y += 11) {
      for (let x = -6; x <= s + 6; x += 12) {
        const ox = ((y / 11) | 0) % 2 ? 6 : 0;
        ctx.beginPath(); ctx.arc(x + ox, y, 6, 0, Math.PI); ctx.stroke();
      }
    }
  });
}

function getScaleTex(base = '#ea580c', hi = '#fde047') {
  return makeTex(`scale_${base}_${hi}`, 64, (ctx, s) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = hi; ctx.globalAlpha = 0.32; ctx.lineWidth = 1.5;
    for (let y = 4; y <= s + 8; y += 8) {
      for (let x = 0; x <= s + 8; x += 9) {
        const ox = ((y / 8) | 0) % 2 ? 4.5 : 0;
        ctx.beginPath(); ctx.arc(x + ox, y, 4.5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
    }
  });
}

function getBarkTex(base = '#6b3a1e', dark = '#3e1f0e') {
  return makeTex(`bark_${base}_${dark}`, 64, (ctx, s) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = dark; ctx.lineWidth = 2;
    for (let x = 4; x < s; x += 7) {
      ctx.beginPath(); ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + 2, s * 0.33, x - 2, s * 0.66, x + 1, s);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let i = 0; i < 12; i++) ctx.fillRect((i * 15) % s, (i * 21) % s, 2, 10);
  });
}

function getWoodPlankTex(base = '#8c5327', dark = '#522c10') {
  return makeTex(`plank_${base}_${dark}`, 64, (ctx, s) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = dark; ctx.lineWidth = 2;
    for (let y = 0; y < s; y += 12) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    for (let i = 0; i < 10; i++) ctx.fillRect((i * 19) % s, (i * 12) % s + 2, 12, 2);
  });
}

function getRuneTex(base = '#475569', glow = '#38bdf8') {
  return makeTex(`rune_${base}_${glow}`, 64, (ctx, s) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = glow; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    ctx.strokeRect(11, 8, 42, 48);
    ctx.beginPath();
    ctx.moveTo(32, 14); ctx.lineTo(43, 28); ctx.lineTo(32, 50); ctx.lineTo(21, 28); ctx.closePath();
    ctx.moveTo(32, 14); ctx.lineTo(32, 50);
    ctx.stroke();
  });
}

function getCraterTex(base = '#a78bfa') {
  return makeTex(`crater_${base}`, 64, (ctx, s) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 8; i++) {
      const cx = (i * 21 + 9) % s, cy = (i * 17 + 9) % s, r = 3 + (i % 3) * 2;
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    }
  });
}

export function getWaterTex() {
  const t = makeTex('water_caustic_v2', 64, (ctx, s) => {
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(0, 0, s, s);
    // Soft wave bands + organically scattered caustic highlights (tileable, zero lattice!)
    ctx.strokeStyle = 'rgba(224,242,254,0.42)';
    ctx.lineWidth = 2.2;
    for (let y = 6; y < s; y += 16) {
      ctx.beginPath();
      for (let x = 0; x <= s; x += 8) {
        const wy = y + Math.sin((x / s) * Math.PI * 2 + y * 0.2) * 3.2;
        if (x === 0) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
    let seed = 0x51a7c3;
    const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let z = Math.imul(seed ^ (seed >>> 15), 1 | seed); z ^= z + Math.imul(z ^ (z >>> 7), 61 | z); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    ctx.fillStyle = 'rgba(255,255,255,0.26)';
    for (let i = 0; i < 16; i++) {
      const rx = rnd() * s, ry = rnd() * s, rw = 3 + rnd() * 3, rh = 1.4 + rnd() * 1.1;
      for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) {
        const px = rx + ox, py = ry + oy;
        if (px > -rw && px < s + rw && py > -rh && py < s + rh) {
          ctx.beginPath(); ctx.ellipse(px, py, rw, rh, 0.25, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
  });
  t.repeat.set(4, 4);
  return t;
}

export function getTerrainTex() {
  const t = makeTex('terrain_detail_v4', 256, (ctx, s) => {
    // Rich seamless 256x256 stylized painterly ground grain (soft mottled grass/soil patches + micro grass strokes, ZERO lattice!)
    ctx.fillStyle = '#f4f4f1';
    ctx.fillRect(0, 0, s, s);
    let seed = 0x9e3779b9;
    const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let z = Math.imul(seed ^ (seed >>> 15), 1 | seed); z ^= z + Math.imul(z ^ (z >>> 7), 61 | z); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    const drawWrapped = (fn, x, y, r) => {
      for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) {
        const px = x + ox, py = y + oy;
        if (px > -r - 4 && px < s + r + 4 && py > -r - 4 && py < s + r + 4) fn(px, py);
      }
    };
    // Layer 1: Soft large organic tonal clouds (breaks up flat color nicely!)
    for (let i = 0; i < 65; i++) {
      const x = rnd() * s, y = rnd() * s, r = 10 + rnd() * 18;
      const warm = rnd() > 0.5;
      ctx.fillStyle = warm ? 'rgba(255,254,244,0.14)' : 'rgba(28,52,24,0.065)';
      drawWrapped((px, py) => { ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill(); }, x, y, r);
    }
    // Layer 2: Medium organic pebble & soil speckles
    for (let i = 0; i < 280; i++) {
      const x = rnd() * s, y = rnd() * s, r = 2.0 + rnd() * 4.5;
      ctx.fillStyle = rnd() > 0.45 ? 'rgba(255,255,250,0.13)' : 'rgba(30,48,26,0.075)';
      drawWrapped((px, py) => { ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill(); }, x, y, r);
    }
    // Layer 3: Delicate stylized painterly grass-tuft & earth fiber strokes
    ctx.lineCap = 'round';
    for (let i = 0; i < 340; i++) {
      const x = rnd() * s, y = rnd() * s;
      const len = 3.5 + rnd() * 5.5;
      const ang = (rnd() - 0.5) * 1.1 - Math.PI * 0.5;
      ctx.strokeStyle = rnd() > 0.45 ? 'rgba(255,255,245,0.16)' : 'rgba(22,46,20,0.085)';
      ctx.lineWidth = 1.0 + rnd() * 0.9;
      drawWrapped((px, py) => {
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + Math.cos(ang) * len, py + Math.sin(ang) * len);
        ctx.stroke();
      }, x, y, len + 2);
    }
  });
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, 1);
  return t;
}

export function getGlowTex() {
  return makeTex('soft_glow_halo_v1', 64, (ctx, s) => {
    const half = s / 2;
    const g = ctx.createRadialGradient(half, half, 1, half, half, half);
    g.addColorStop(0, 'rgba(255,255,255,1.0)');
    g.addColorStop(0.28, 'rgba(255,255,255,0.65)');
    g.addColorStop(0.62, 'rgba(255,255,255,0.18)');
    g.addColorStop(1, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });
}

export function createGlowSprite(color = '#fde047', size = 2.6, opacity = 0.65) {
  const key = `glow|${color}|${opacity.toFixed(2)}`;
  let mat = matCache.get(key);
  if (!mat) {
    mat = new THREE.SpriteMaterial({
      map: getGlowTex(),
      color,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    matCache.set(key, mat);
  }
  const sp = new THREE.Sprite(mat);
  sp.scale.set(size, size, 1);
  return sp;
}

export function stdMat(color, opts = {}) {
  // Unified fast MeshLambertMaterial across all 3D models -> eliminates PBR cost & shader program switching!
  const key = `l|${color}|${opts.emissive ?? 0}|${opts.emInt ?? 0}|${opts.trans ? 1 : 0}|${opts.op ?? 1}|${opts.flat ? 1 : 0}|${opts.side ?? 0}|${opts.texKey ?? ''}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshLambertMaterial({
      color,
      flatShading: !!opts.flat,
      transparent: !!opts.trans,
      opacity: opts.op ?? 1,
      side: opts.side ?? THREE.FrontSide,
      map: opts.map || null,
    });
    if (opts.emissive) {
      m.emissive = new THREE.Color(opts.emissive);
      m.emissiveIntensity = opts.emInt ?? 0.55;
    }
    matCache.set(key, m);
  }
  return m;
}

export function freezeStatic(obj) {
  obj.updateMatrixWorld(true);
  obj.traverse((o) => {
    o.matrixAutoUpdate = false;
  });
  return obj;
}

function mergeBakedGeos(items, withVertexColors, withUvs) {
  let totalVerts = 0;
  const prepared = [];
  const mat4 = new THREE.Matrix4();
  const posV = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const sclV = new THREE.Vector3(1, 1, 1);

  for (const it of items) {
    let g = it.geo.index ? it.geo.toNonIndexed() : it.geo.clone();
    if (it.mat4) {
      g.applyMatrix4(it.mat4);
    } else {
      posV.set(it.x || 0, it.y || 0, it.z || 0);
      euler.set(it.rx || 0, it.ry || 0, it.rz || 0);
      quat.setFromEuler(euler);
      sclV.set(it.sx ?? 1, it.sy ?? 1, it.sz ?? 1);
      mat4.compose(posV, quat, sclV);
      g.applyMatrix4(mat4);
    }
    if (!g.attributes.normal) g.computeVertexNormals();
    const count = g.attributes.position.count;
    totalVerts += count;
    prepared.push({ g, count, col: it.col });
  }

  const posArr = new Float32Array(totalVerts * 3);
  const normArr = new Float32Array(totalVerts * 3);
  const colArr = withVertexColors ? new Float32Array(totalVerts * 3) : null;
  const uvArr = withUvs ? new Float32Array(totalVerts * 2) : null;
  let off3 = 0, off2 = 0;

  for (const p of prepared) {
    const pos = p.g.attributes.position.array;
    const norm = p.g.attributes.normal.array;
    posArr.set(pos, off3);
    normArr.set(norm, off3);
    if (colArr) {
      const r = p.col ? p.col.r : 1, g = p.col ? p.col.g : 1, b = p.col ? p.col.b : 1;
      const gCol = p.g.attributes.color;
      if (gCol) {
        const ga = gCol.array;
        for (let i = 0; i < p.count; i++) {
          colArr[off3 + i * 3] = r * ga[i * 3];
          colArr[off3 + i * 3 + 1] = g * ga[i * 3 + 1];
          colArr[off3 + i * 3 + 2] = b * ga[i * 3 + 2];
        }
      } else {
        for (let i = 0; i < p.count; i++) {
          colArr[off3 + i * 3] = r;
          colArr[off3 + i * 3 + 1] = g;
          colArr[off3 + i * 3 + 2] = b;
        }
      }
    }
    if (uvArr) {
      const uv = p.g.attributes.uv;
      if (uv) uvArr.set(uv.array, off2);
    }
    off3 += p.count * 3;
    off2 += p.count * 2;
    p.g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normArr, 3));
  if (colArr) merged.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
  if (uvArr) merged.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  merged.userData.shared = true;
  return merged;
}

const vcolOpaqueMat = new THREE.MeshLambertMaterial({ vertexColors: true });
const vcolDblMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
const vcolEmissiveMat = new THREE.MeshBasicMaterial({ vertexColors: true });

function optimizePropParts(parts) {
  if (!parts || parts.length <= 1) return parts;
  const buckets = new Map();
  for (const p of parts) {
    const m = p.mat;
    const hasEm = !!(m.emissive && m.emissive.getHex() !== 0 && (m.emissiveIntensity ?? 1) > 0);
    const canVcol = !m.map && !m.transparent && !hasEm;
    let bKey, targetMat, isVcol = false;
    if (canVcol && m.side === THREE.DoubleSide) {
      bKey = '__vcol_dbl'; targetMat = vcolDblMat; isVcol = true;
    } else if (canVcol) {
      bKey = '__vcol_opq'; targetMat = vcolOpaqueMat; isVcol = true;
    } else {
      bKey = m; targetMat = m;
    }
    let b = buckets.get(bKey);
    if (!b) { b = { mat: targetMat, isVcol, items: [] }; buckets.set(bKey, b); }
    b.items.push({ geo: p.geo, x: p.x, y: p.y, z: p.z, rx: p.rx, ry: p.ry, rz: p.rz, sx: p.sx, sy: p.sy, sz: p.sz, col: m.color });
  }
  const out = [];
  for (const b of buckets.values()) {
    const it0 = b.items[0];
    const hasScale = it0 && (it0.sx != null || it0.sy != null || it0.sz != null);
    if (b.items.length === 1 && !b.isVcol && !hasScale) {
      out.push({ geo: it0.geo, mat: b.mat, x: it0.x, y: it0.y, z: it0.z, rx: it0.rx, ry: it0.ry, rz: it0.rz });
    } else {
      const mergedGeo = mergeBakedGeos(b.items, b.isVcol, !!b.mat.map);
      out.push({ geo: mergedGeo, mat: b.mat, x: 0, y: 0, z: 0 });
    }
  }
  return out;
}

function compactStaticGroup(g) {
  // Merges static child meshes of a house/bridge/gate/well by material -> cuts 18-59 draw calls down to ~2-4!
  g.updateMatrixWorld(true);
  const buckets = new Map();
  const toRemove = [];
  g.traverse((o) => {
    if (o.isMesh && o.geometry && o.material && !Array.isArray(o.material)) {
      const m = o.material;
      const hasEm = !!(m.emissive && m.emissive.getHex() !== 0 && (m.emissiveIntensity ?? 1) > 0);
      const canVcol = !m.map && !m.transparent && !hasEm && m.side === THREE.FrontSide;
      const canEmVcol = !m.map && !m.transparent && hasEm && (m.emissiveIntensity ?? 1) >= 0.95 && m.side === THREE.FrontSide;
      const bKey = canVcol ? '__vcol_opq' : (canEmVcol ? '__vcol_em' : m);
      const targetMat = canVcol ? vcolOpaqueMat : (canEmVcol ? vcolEmissiveMat : m);
      const isVcol = canVcol || canEmVcol;
      let b = buckets.get(bKey);
      if (!b) { b = { mat: targetMat, isVcol, shadow: canEmVcol ? false : o.castShadow, items: [] }; buckets.set(bKey, b); }
      else if (!canEmVcol && o.castShadow) b.shadow = true;
      b.items.push({ geo: o.geometry, mat4: o.matrixWorld.clone(), col: canEmVcol ? (m.color || m.emissive) : m.color });
      toRemove.push(o);
    }
  });
  for (const o of toRemove) if (o.parent) o.parent.remove(o);
  for (const b of buckets.values()) {
    const mergedGeo = mergeBakedGeos(b.items, b.isVcol, !!b.mat.map);
    const mesh = new THREE.Mesh(mergedGeo, b.mat);
    mesh.castShadow = b.shadow;
    mesh.receiveShadow = b.shadow;
    mesh.matrixAutoUpdate = false;
    g.add(mesh);
  }
  return g;
}

export function basicMat(color, opts = {}) {
  const key = `b|${color}|${opts.trans ? 1 : 0}|${opts.op ?? 1}|${opts.side ?? 0}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshBasicMaterial({
      color,
      transparent: !!opts.trans,
      opacity: opts.op ?? 1,
      side: opts.side ?? THREE.FrontSide,
      depthWrite: opts.depthWrite ?? !opts.trans,
    });
    matCache.set(key, m);
  }
  return m;
}

export function getGeo(key, fn) {
  let g = geoCache.get(key);
  if (!g) {
    g = fn();
    g.userData.shared = true;
    geoCache.set(key, g);
  }
  return g;
}

function addMesh(parent, geo, mat, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = shadow;
  m.receiveShadow = shadow;
  parent.add(m);
  return m;
}

export function makeLabelSprite(text, color = '#ffffff', bg = 'rgba(10,16,24,0.75)', scale = 1) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
  const w = Math.max(110, Math.ceil(ctx.measureText(text).width) + 32);
  const h = 44;
  canvas.width = w; canvas.height = h;
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.roundRect(2, 2, w - 4, h - 4, 13); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, w / 2, h / 2 + 1);
  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sp = new THREE.Sprite(mat);
  sp.scale.set((w / 105) * scale, (h / 105) * scale, 1);
  sp.renderOrder = 10;
  return sp;
}

/* =========================================================
   SCULPTED WEAPONS & SHIELDS (Reference Sheet 5)
   ========================================================= */
function makeExtrudeBlade(key, pts, depth = 0.04) {
  return getGeo(key, () => {
    const sh = new THREE.Shape();
    sh.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]);
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1 });
    g.translate(0, 0, -depth / 2);
    return g;
  });
}

export function createWeaponMesh(spec) {
  const g = new THREE.Group();
  const id = (spec && spec.id) || '';
  const shape = (spec && spec.shape) || 'sword';
  const fx = spec && spec.fx;
  const bladeCol = (spec && (spec.bladeColor || spec.color)) || '#e2e8f0';
  const hiltCol = (spec && spec.hiltColor) || '#78350f';
  const gemCol = (spec && spec.gemColor) || (spec && (spec.rarity === 'legendary' || spec.rarity === 'epic') ? bladeCol : null);
  const isGlowing = spec && (spec.rarity === 'legendary' || spec.rarity === 'epic' || spec.rarity === 'mythic');
  const bladeMat = stdMat(bladeCol, {
    emissive: isGlowing ? bladeCol : 0,
    emInt: spec && spec.rarity === 'legendary' ? 0.55 : 0.24,
  });
  const hiltMat = stdMat(hiltCol);
  const goldMat = stdMat('#fbbf24', { emissive: '#d97706', emInt: 0.22 });
  const darkSteel = stdMat('#1e293b');
  const glowMat = stdMat(gemCol || bladeCol, { emissive: gemCol || bladeCol, emInt: 1.35 });

  // Sculpted grip + pommel
  addMesh(g, getGeo('w_grip', () => new THREE.CylinderGeometry(0.036, 0.044, 0.34, 8)), hiltMat, 0, 0.05, 0);
  addMesh(g, getGeo('w_pom', () => new THREE.SphereGeometry(0.064, 8, 6)), goldMat, 0, -0.13, 0);

  if (shape === 'keris' || fx === 'bali' || id === 'bali_keris') {
    // Iconic Wavy Golden Balinese Keris Naga with ornate asymmetrical guard
    addMesh(g, getGeo('w_kgrd', () => new THREE.BoxGeometry(0.32, 0.07, 0.09)), goldMat, 0.04, 0.23, 0);
    const kerisGeo = makeExtrudeBlade('w_keris2', [
      [-0.08, 0.25], [-0.03, 0.44], [-0.1, 0.64], [-0.02, 0.84], [-0.08, 1.04], [0, 1.38],
      [0.07, 1.04], [0.1, 0.84], [0.02, 0.64], [0.11, 0.44], [0.08, 0.25],
    ], 0.038);
    addMesh(g, kerisGeo, bladeMat, 0, 0, 0);
  } else if (shape === 'katana' || fx === 'sakura' || id === 'sakura_katana') {
    // Sleek Curved Sakura Katana with golden round Tsuba guard!
    const tsuba = addMesh(g, getGeo('w_tsuba', () => new THREE.CylinderGeometry(0.14, 0.14, 0.035, 12)), goldMat, 0, 0.23, 0);
    tsuba.position.y = 0.23;
    const katGeo = makeExtrudeBlade('w_kat', [
      [-0.035, 0.24], [-0.03, 0.65], [0.02, 1.08], [0.11, 1.48], [0.05, 1.54], [-0.05, 1.1], [-0.08, 0.65], [-0.065, 0.24],
    ], 0.028);
    addMesh(g, katGeo, bladeMat, 0, 0, 0);
  } else if (shape === 'scythe') {
    // Menacing Long-Handled Shadow/Void Grim Scythe with glowing crescent blade!
    addMesh(g, getGeo('w_sc_p', () => new THREE.CylinderGeometry(0.036, 0.042, 1.62, 8)), darkSteel, 0, 0.68, 0);
    addMesh(g, getGeo('w_sc_r', () => new THREE.TorusGeometry(0.11, 0.03, 6, 12)), goldMat, 0, 1.42, 0);
    const scyGeo = makeExtrudeBlade('w_scythe', [
      [-0.04, 1.38], [0.35, 1.48], [0.76, 1.32], [0.95, 0.96], [0.78, 1.08], [0.54, 1.24], [0.22, 1.28], [-0.04, 1.22],
    ], 0.04);
    addMesh(g, scyGeo, bladeMat, 0, 0, 0);
  } else if (shape === 'trident') {
    // Imperial Three-Pronged Ocean Abyss Trident with glowing pearl center!
    addMesh(g, getGeo('w_tr_p', () => new THREE.CylinderGeometry(0.036, 0.042, 1.45, 8)), goldMat, 0, 0.6, 0);
    addMesh(g, getGeo('w_tr_b', () => new THREE.BoxGeometry(0.56, 0.08, 0.08)), goldMat, 0, 1.32, 0);
    addMesh(g, getGeo('w_tr_c', () => new THREE.ConeGeometry(0.075, 0.62, 6)), bladeMat, 0, 1.66, 0);
    for (const sx of [-0.25, 0.25]) {
      addMesh(g, getGeo('w_tr_s', () => new THREE.ConeGeometry(0.055, 0.46, 6)), bladeMat, sx, 1.56, 0).rotation.z = sx * -0.25;
    }
    addMesh(g, getGeo('w_tr_o', () => new THREE.SphereGeometry(0.095, 8, 6)), glowMat, 0, 1.32, 0.06, false);
  } else if (shape === 'hammer') {
    // Massive Volcanic Magma War Hammer with glowing molten core!
    addMesh(g, getGeo('w_hm_p', () => new THREE.CylinderGeometry(0.045, 0.05, 1.18, 8)), hiltMat, 0, 0.48, 0);
    addMesh(g, getGeo('w_hm_h', () => new THREE.BoxGeometry(0.68, 0.36, 0.36)), darkSteel, 0, 1.12, 0);
    addMesh(g, getGeo('w_hm_e', () => new THREE.BoxGeometry(0.74, 0.2, 0.22)), glowMat, 0, 1.12, 0, false);
    addMesh(g, getGeo('w_hm_t', () => new THREE.ConeGeometry(0.14, 0.24, 5)), goldMat, 0, 1.38, 0);
  } else if (shape === 'staff') {
    // Ornate Arcane / Multiverse Scepter Staff with floating crystal & golden halo ring!
    addMesh(g, getGeo('w_st_p', () => new THREE.CylinderGeometry(0.038, 0.044, 1.48, 8)), hiltMat, 0, 0.62, 0);
    addMesh(g, getGeo('w_st_rg', () => new THREE.TorusGeometry(0.24, 0.036, 6, 16)), goldMat, 0, 1.52, 0);
    addMesh(g, getGeo('w_st_cr', () => new THREE.OctahedronGeometry(0.15, 0)), glowMat, 0, 1.52, 0, false);
    addMesh(g, getGeo('w_st_cr2', () => new THREE.OctahedronGeometry(0.08, 0)), bladeMat, 0, 1.84, 0, false);
  } else if (shape === 'claw') {
    // Triple Razor Beast Claws / Pincer Gauntlet!
    addMesh(g, getGeo('w_cl_g', () => new THREE.BoxGeometry(0.32, 0.14, 0.14)), darkSteel, 0, 0.24, 0);
    for (const sx of [-0.12, 0, 0.12]) {
      const cl = addMesh(g, getGeo('w_cl_b', () => new THREE.ConeGeometry(0.038, 0.66, 5)), bladeMat, sx, 0.58, 0.04);
      cl.rotation.x = 0.22; cl.rotation.z = sx * -0.8;
    }
  } else if (shape === 'whip') {
    // Curved Glowing Pharaoh Whip!
    addMesh(g, getGeo('w_grd', () => new THREE.CapsuleGeometry(0.038, 0.24, 4, 6)), goldMat, 0, 0.23, 0).rotation.z = Math.PI / 2;
    const whGeo = getGeo('w_whip_g', () => {
      const c = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.24, 0), new THREE.Vector3(0.16, 0.65, 0.12),
        new THREE.Vector3(-0.18, 1.05, 0.26), new THREE.Vector3(0.22, 1.42, 0.14),
      ]);
      return new THREE.TubeGeometry(c, 12, 0.035, 6, false);
    });
    addMesh(g, whGeo, bladeMat, 0, 0, 0);
  } else if (shape === 'greatsword') {
    // Massive Winged Legendary Greatsword (Excalibur / Dragon Emperor / Galaxy / Omega!)
    addMesh(g, getGeo('w_gwg', () => new THREE.BoxGeometry(0.56, 0.09, 0.1)), goldMat, 0, 0.24, 0);
    for (const sx of [-1, 1]) {
      addMesh(g, getGeo('w_gwn', () => new THREE.ConeGeometry(0.08, 0.28, 5)), goldMat, sx * 0.28, 0.34, 0).rotation.z = sx * -0.65;
    }
    const grGeo = makeExtrudeBlade('w_gswd', [
      [-0.12, 0.26], [-0.15, 0.95], [-0.12, 1.38], [0, 1.72], [0.12, 1.38], [0.15, 0.95], [0.12, 0.26],
    ], 0.052);
    addMesh(g, grGeo, bladeMat, 0, 0, 0);
    addMesh(g, getGeo('w_gfl', () => new THREE.BoxGeometry(0.05, 1.12, 0.065)), glowMat, 0, 0.88, 0, false);
  } else if (shape === 'dagger') {
    addMesh(g, getGeo('w_grd', () => new THREE.CapsuleGeometry(0.038, 0.24, 4, 6)), goldMat, 0, 0.23, 0).rotation.z = Math.PI / 2;
    const dagGeo = makeExtrudeBlade('w_dag', [[-0.08, 0.25], [-0.1, 0.5], [0, 0.88], [0.1, 0.5], [0.08, 0.25]], 0.03);
    addMesh(g, dagGeo, bladeMat, 0, 0, 0);
  } else if (shape === 'axe') {
    addMesh(g, getGeo('w_ax_p', () => new THREE.CylinderGeometry(0.038, 0.044, 1.22, 8)), hiltMat, 0, 0.5, 0);
    const axGeo = makeExtrudeBlade('w_ax_h2', [
      [-0.42, 0.68], [-0.5, 0.92], [-0.36, 1.14], [-0.08, 1.0], [0.08, 1.0], [0.36, 1.14], [0.5, 0.92], [0.42, 0.68], [0.08, 0.78], [-0.08, 0.78],
    ], 0.052);
    addMesh(g, axGeo, bladeMat, 0, 0, 0);
    addMesh(g, getGeo('w_ax_sp', () => new THREE.ConeGeometry(0.07, 0.28, 5)), goldMat, 0, 1.22, 0);
  } else if (shape === 'spear') {
    addMesh(g, getGeo('w_sp_p', () => new THREE.CylinderGeometry(0.034, 0.04, 1.48, 8)), hiltMat, 0, 0.6, 0);
    addMesh(g, getGeo('w_sp_c', () => new THREE.BoxGeometry(0.28, 0.07, 0.07)), goldMat, 0, 1.24, 0);
    const tipGeo = makeExtrudeBlade('w_sp_t', [[-0.1, 1.22], [-0.16, 1.44], [0, 1.92], [0.16, 1.44], [0.1, 1.22]], 0.045);
    addMesh(g, tipGeo, bladeMat, 0, 0, 0);
  } else if (shape === 'scimitar') {
    addMesh(g, getGeo('w_grd', () => new THREE.CapsuleGeometry(0.038, 0.24, 4, 6)), goldMat, 0, 0.23, 0).rotation.z = Math.PI / 2;
    const sciGeo = makeExtrudeBlade('w_sci', [
      [-0.05, 0.25], [-0.02, 0.62], [0.1, 0.98], [0.28, 1.28], [0.18, 1.34], [0.0, 1.04], [-0.11, 0.66], [-0.09, 0.25],
    ], 0.038);
    addMesh(g, sciGeo, bladeMat, 0, 0, 0);
  } else if (shape === 'blade') {
    addMesh(g, getGeo('w_grd', () => new THREE.CapsuleGeometry(0.038, 0.24, 4, 6)), goldMat, 0, 0.23, 0).rotation.z = Math.PI / 2;
    const grGeo = makeExtrudeBlade('w_grt', [[-0.09, 0.25], [-0.12, 1.15], [0, 1.52], [0.12, 1.15], [0.09, 0.25]], 0.045);
    addMesh(g, grGeo, bladeMat, 0, 0, 0);
  } else {
    addMesh(g, getGeo('w_grd', () => new THREE.CapsuleGeometry(0.038, 0.24, 4, 6)), goldMat, 0, 0.23, 0).rotation.z = Math.PI / 2;
    const swGeo = makeExtrudeBlade('w_swd', [[-0.065, 0.25], [-0.075, 1.02], [0, 1.28], [0.075, 1.02], [0.065, 0.25]], 0.035);
    addMesh(g, swGeo, bladeMat, 0, 0, 0);
  }

  if (gemCol) {
    addMesh(g, getGeo('w_gem', () => new THREE.OctahedronGeometry(0.08, 0)), glowMat, 0, 0.24, 0.06, false);
  }
  g.rotation.x = Math.PI * 0.16;
  return g;
}

export function createShieldMesh(color = '#a16207', id = '') {
  const g = new THREE.Group();
  const goldMat = stdMat('#facc15', { emissive: '#ca8a04', emInt: 0.25 });
  if (id === 'wood_shield' || color === '#a16207') {
    const d = addMesh(g, getGeo('sh_rnd', () => new THREE.CylinderGeometry(0.32, 0.32, 0.07, 14)), stdMat('#92400e'), 0, 0, 0);
    d.rotation.x = Math.PI / 2;
    addMesh(g, getGeo('sh_rim', () => new THREE.TorusGeometry(0.32, 0.032, 6, 16)), stdMat('#94a3b8'), 0, 0, 0.01);
    addMesh(g, getGeo('sh_bs_wood', () => new THREE.SphereGeometry(0.095, 10, 8)), stdMat('#cbd5e1'), 0, 0, 0.04);
  } else if (id === 'forest_shield') {
    // Emerald Leaf-Shaped Elven Shield
    const leaf = makeExtrudeBlade('sh_leaf', [[0, 0.4], [0.28, 0.18], [0.26, -0.14], [0, -0.4], [-0.26, -0.14], [-0.28, 0.18]], 0.06);
    addMesh(g, leaf, stdMat('#16a34a', { emissive: '#22c55e', emInt: 0.25 }), 0, 0, 0);
    addMesh(g, getGeo('sh_emb_for', () => new THREE.OctahedronGeometry(0.11, 0)), stdMat('#86efac', { emissive: '#4ade80', emInt: 1.0 }), 0, 0.02, 0.06, false);
  } else if (id === 'sun_shield') {
    // Golden Sunburst Shield with radiating sun spikes!
    const d = addMesh(g, getGeo('sh_sun', () => new THREE.CylinderGeometry(0.34, 0.34, 0.07, 14)), goldMat, 0, 0, 0);
    d.rotation.x = Math.PI / 2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const sp = addMesh(g, getGeo('sh_ray', () => new THREE.ConeGeometry(0.055, 0.2, 4)), goldMat, Math.cos(a) * 0.38, Math.sin(a) * 0.38, 0);
      sp.rotation.z = a - Math.PI / 2;
    }
    addMesh(g, getGeo('sh_bs_sun', () => new THREE.SphereGeometry(0.11, 10, 8)), stdMat('#fef08a', { emissive: '#f59e0b', emInt: 1.2 }), 0, 0, 0.05, false);
  } else if (id === 'crystal_shield') {
    // Faceted Hexagonal Translucent Prism Crystal Shield!
    const hex = addMesh(g, getGeo('sh_hex', () => new THREE.CylinderGeometry(0.38, 0.38, 0.08, 6)), stdMat('#38bdf8', { trans: true, op: 0.86, emissive: '#06b6d4', emInt: 0.55 }), 0, 0, 0);
    hex.rotation.x = Math.PI / 2;
    addMesh(g, getGeo('sh_emb_big', () => new THREE.OctahedronGeometry(0.14, 0)), stdMat('#e0f2fe', { emissive: '#38bdf8', emInt: 1.3 }), 0, 0, 0.06, false);
  } else if (id === 'dragon_shield') {
    // Grand Crimson & Gold Winged Dragon Emperor Shield with Fiery Core!
    const kite = makeExtrudeBlade('sh_drg', [[-0.36, 0.38], [0, 0.28], [0.36, 0.38], [0.34, -0.06], [0, -0.46], [-0.34, -0.06]], 0.075);
    addMesh(g, kite, stdMat('#991b1b', { emissive: '#ef4444', emInt: 0.3 }), 0, 0, 0);
    addMesh(g, getGeo('sh_dc1', () => new THREE.BoxGeometry(0.58, 0.08, 0.09)), goldMat, 0, 0.26, 0.02);
    addMesh(g, getGeo('sh_emb_big', () => new THREE.OctahedronGeometry(0.14, 0)), stdMat('#fde047', { emissive: '#f97316', emInt: 1.5 }), 0, -0.02, 0.07, false);
  } else {
    // Steel Knight Heater Shield with embossed cross
    const kite = makeExtrudeBlade('sh_kite', [[-0.28, 0.3], [0.28, 0.3], [0.3, -0.05], [0, -0.38], [-0.3, -0.05]], 0.06);
    addMesh(g, kite, stdMat(color, { emissive: color, emInt: 0.12 }), 0, 0, 0);
    addMesh(g, getGeo('sh_cr1', () => new THREE.BoxGeometry(0.08, 0.52, 0.08)), goldMat, 0, -0.02, 0.02);
    addMesh(g, getGeo('sh_cr2', () => new THREE.BoxGeometry(0.42, 0.08, 0.08)), goldMat, 0, 0.08, 0.02);
  }
  return g;
}

/* =========================================================
   MODULAR 3D COSTUME BUILDERS (Hat, Top, Pants, Shoes, Cape/Wings)
   ========================================================= */
export function createHatMesh(cos) {
  const g = new THREE.Group();
  const anim = { style: cos?.style || null, halo: null, earL: null, earR: null, feather: null, gem: null, pom: null };
  if (!cos) return { group: g, anim };
  const st = cos.style || 'adventurer';
  const m1 = stdMat(cos.color || '#16a34a');
  const m2 = stdMat(cos.accent || '#facc15', { emissive: cos.accent || '#facc15', emInt: 0.38 });
  if (st === 'crown') {
    addMesh(g, getGeo('ch_crb', () => new THREE.CylinderGeometry(0.32, 0.3, 0.16, 10)), m2, 0, 0.38, 0);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      addMesh(g, getGeo('ch_crp', () => new THREE.ConeGeometry(0.075, 0.22, 4)), m2, Math.cos(a) * 0.28, 0.54, Math.sin(a) * 0.28);
    }
    anim.gem = addMesh(g, getGeo('ch_crg', () => new THREE.OctahedronGeometry(0.08, 0)), stdMat(cos.color, { emissive: cos.color, emInt: 1.0 }), 0, 0.44, 0.32, false);
  } else if (st === 'udeng') {
    addMesh(g, getGeo('ch_udr', () => new THREE.TorusGeometry(0.37, 0.09, 6, 16)), m1, 0, 0.22, 0).rotation.x = Math.PI / 2;
    anim.feather = addMesh(g, getGeo('ch_udp', () => new THREE.ConeGeometry(0.14, 0.34, 4)), m2, 0.12, 0.44, 0.28);
    anim.feather.rotation.z = -0.35;
    addMesh(g, getGeo('ch_udk', () => new THREE.SphereGeometry(0.1, 8, 6)), m2, 0, 0.26, 0.38);
  } else if (st === 'kabuto') {
    addMesh(g, getGeo('ch_kbd', () => new THREE.SphereGeometry(0.41, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56)), m1, 0, 0.08, 0);
    addMesh(g, getGeo('ch_kbs', () => new THREE.CylinderGeometry(0.44, 0.52, 0.2, 10, 1, true, Math.PI * 0.65, Math.PI * 1.7)), m1, 0, 0.02, -0.04);
    for (const sx of [-1, 1]) addMesh(g, getGeo('ch_kbh', () => new THREE.ConeGeometry(0.06, 0.44, 4)), m2, sx * 0.16, 0.52, 0.32).rotation.z = sx * -0.55;
  } else if (st === 'wizard') {
    addMesh(g, getGeo('ch_wzb', () => new THREE.CylinderGeometry(0.62, 0.65, 0.06, 14)), m1, 0, 0.28, 0);
    const tip = new THREE.Group(); tip.position.set(0, 0.32, 0);
    addMesh(tip, getGeo('ch_wzc', () => new THREE.ConeGeometry(0.36, 0.88, 10)), m1, 0, 0.4, -0.06).rotation.x = -0.18;
    g.add(tip); anim.feather = tip;
    addMesh(g, getGeo('ch_wzr', () => new THREE.TorusGeometry(0.35, 0.045, 6, 14)), m2, 0, 0.33, 0).rotation.x = Math.PI / 2;
  } else if (st === 'horns') {
    for (const sx of [-1, 1]) {
      const h1 = addMesh(g, getGeo('ch_hrn', () => new THREE.ConeGeometry(0.095, 0.56, 7)), m2, sx * 0.26, 0.46, 0.02);
      h1.rotation.set(-0.25, 0, sx * -0.52);
    }
    anim.gem = addMesh(g, getGeo('ch_hrc', () => new THREE.OctahedronGeometry(0.11, 0)), m2, 0, 0.36, 0.34, false);
  } else if (st === 'halo') {
    const hlGrp = new THREE.Group(); hlGrp.position.set(0, 0.66, 0);
    const hl = addMesh(hlGrp, getGeo('ch_hlo', () => new THREE.TorusGeometry(0.38, 0.05, 6, 20)), stdMat(cos.accent || '#fde047', { emissive: cos.accent || '#fde047', emInt: 1.5 }), 0, 0, 0, false);
    hl.rotation.x = Math.PI / 2;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      addMesh(hlGrp, getGeo('ch_hsp', () => new THREE.OctahedronGeometry(0.055, 0)), m2, Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45, false);
    }
    g.add(hlGrp); anim.halo = hlGrp;
  } else if (st === 'pirate') {
    addMesh(g, getGeo('ch_prb', () => new THREE.CylinderGeometry(0.54, 0.58, 0.1, 3)), m1, 0, 0.32, 0);
    addMesh(g, getGeo('ch_prc', () => new THREE.CylinderGeometry(0.32, 0.36, 0.28, 10)), m1, 0, 0.44, 0);
    anim.gem = addMesh(g, getGeo('ch_pre', () => new THREE.OctahedronGeometry(0.09, 0)), m2, 0, 0.42, 0.36, false);
    anim.feather = addMesh(g, getGeo('ch_adf', () => new THREE.ConeGeometry(0.06, 0.38, 5)), m2, 0.34, 0.52, -0.06, false);
    anim.feather.rotation.z = -0.5;
  } else if (st === 'kitsune') {
    // Articulated cute twitching fox ears!
    for (const sx of [-1, 1]) {
      const eg = new THREE.Group(); eg.position.set(sx * 0.22, 0.3, 0.06);
      const e = addMesh(eg, getGeo('ch_kte', () => new THREE.ConeGeometry(0.13, 0.44, 5)), m1, 0, 0.18, 0);
      e.rotation.z = sx * -0.2;
      const ei = addMesh(eg, getGeo('ch_kti', () => new THREE.ConeGeometry(0.075, 0.3, 5)), m2, 0, 0.16, 0.06);
      ei.rotation.z = sx * -0.2;
      g.add(eg);
      if (sx < 0) anim.earL = eg; else anim.earR = eg;
    }
  } else if (st === 'helmet') {
    addMesh(g, getGeo('ch_hmd', () => new THREE.SphereGeometry(0.42, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62)), m1, 0, 0.08, 0);
    anim.gem = addMesh(g, getGeo('ch_hmv', () => new THREE.BoxGeometry(0.46, 0.13, 0.14)), m2, 0, 0.18, 0.36, false);
  } else if (st === 'beanie') {
    addMesh(g, getGeo('ch_bnb', () => new THREE.SphereGeometry(0.4, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55)), m1, 0, 0.1, 0);
    addMesh(g, getGeo('ch_bnr', () => new THREE.TorusGeometry(0.39, 0.075, 6, 16)), m2, 0, 0.14, 0).rotation.x = Math.PI / 2;
    anim.pom = addMesh(g, getGeo('ch_bnp', () => new THREE.SphereGeometry(0.125, 8, 6)), m2, 0, 0.54, -0.02);
  } else if (st === 'tiara') {
    addMesh(g, getGeo('ch_tbd', () => new THREE.TorusGeometry(0.36, 0.036, 6, 16, Math.PI)), m2, 0, 0.26, 0).rotation.set(Math.PI / 2, 0, 0);
    anim.gem = addMesh(g, getGeo('ch_tgm', () => new THREE.OctahedronGeometry(0.12, 0)), m2, 0, 0.4, 0.35, false);
  } else if (st === 'straw_hat') {
    // Wide Iconic Conical Straw Hat / Caping / Ronin Kasa!
    addMesh(g, getGeo('ch_strc', () => new THREE.ConeGeometry(0.72, 0.34, 16)), m1, 0, 0.42, 0);
    addMesh(g, getGeo('ch_strr', () => new THREE.TorusGeometry(0.36, 0.045, 6, 16)), m2, 0, 0.31, 0).rotation.x = Math.PI / 2;
  } else if (st === 'cat_ears') {
    // Cute Animated Cat / Anubis Ears!
    for (const sx of [-1, 1]) {
      const eg = new THREE.Group(); eg.position.set(sx * 0.23, 0.3, 0.04);
      const e = addMesh(eg, getGeo('ch_cte', () => new THREE.ConeGeometry(0.12, 0.32, 4)), m1, 0, 0.14, 0);
      e.rotation.z = sx * -0.26;
      const ei = addMesh(eg, getGeo('ch_cti', () => new THREE.ConeGeometry(0.068, 0.2, 4)), m2, 0, 0.12, 0.06);
      ei.rotation.z = sx * -0.26;
      g.add(eg);
      if (sx < 0) anim.earL = eg; else anim.earR = eg;
    }
  } else if (st === 'bunny_ears') {
    // Tall Playful Bouncing Bunny Ears!
    for (const sx of [-1, 1]) {
      const eg = new THREE.Group(); eg.position.set(sx * 0.17, 0.34, 0.02);
      const e = addMesh(eg, getGeo('ch_bne', () => new THREE.CapsuleGeometry(0.085, 0.42, 4, 8)), m1, 0, 0.26, 0);
      e.rotation.z = sx * -0.14;
      const ei = addMesh(eg, getGeo('ch_bni', () => new THREE.CapsuleGeometry(0.045, 0.3, 4, 6)), m2, 0, 0.24, 0.055);
      ei.rotation.z = sx * -0.14;
      g.add(eg);
      if (sx < 0) anim.earL = eg; else anim.earR = eg;
    }
  } else if (st === 'chef_hat') {
    // Puffy Tall Royal Chef Toque!
    addMesh(g, getGeo('ch_chfb', () => new THREE.CylinderGeometry(0.32, 0.34, 0.26, 12)), m1, 0, 0.38, 0);
    addMesh(g, getGeo('ch_chfr', () => new THREE.TorusGeometry(0.34, 0.04, 6, 14)), m2, 0, 0.28, 0).rotation.x = Math.PI / 2;
    const puff = new THREE.Group(); puff.position.set(0, 0.56, 0);
    addMesh(puff, getGeo('ch_chfp', () => new THREE.SphereGeometry(0.28, 10, 8)), m1, 0, 0.06, 0);
    addMesh(puff, getGeo('ch_chfp2', () => new THREE.SphereGeometry(0.2, 8, 6)), m1, -0.18, 0.02, 0.06);
    addMesh(puff, getGeo('ch_chfp2', () => new THREE.SphereGeometry(0.2, 8, 6)), m1, 0.18, 0.02, 0.06);
    g.add(puff); anim.pom = puff;
  } else if (st === 'feather_crown') {
    // Ceremonial Bali Gelungan / Phoenix / Valkyrie Feathered Crown!
    addMesh(g, getGeo('ch_fcb', () => new THREE.TorusGeometry(0.36, 0.06, 6, 16)), m2, 0, 0.26, 0).rotation.x = Math.PI / 2;
    const fan = new THREE.Group(); fan.position.set(0, 0.34, -0.02);
    for (let i = -3; i <= 3; i++) {
      const f = addMesh(fan, getGeo('ch_fcf', () => new THREE.ConeGeometry(0.068, 0.46, 5)), i % 2 === 0 ? m2 : m1, i * 0.085, 0.18 - Math.abs(i) * 0.03, -0.04, false);
      f.rotation.z = -i * 0.22;
    }
    g.add(fan); anim.feather = fan;
    anim.gem = addMesh(g, getGeo('ch_fcg', () => new THREE.OctahedronGeometry(0.095, 0)), m1, 0, 0.34, 0.36, false);
  } else {
    addMesh(g, getGeo('ch_adb', () => new THREE.CylinderGeometry(0.56, 0.58, 0.06, 14)), m1, 0, 0.28, 0);
    addMesh(g, getGeo('ch_adc', () => new THREE.CylinderGeometry(0.28, 0.35, 0.32, 12)), m1, 0, 0.44, 0);
    anim.feather = addMesh(g, getGeo('ch_adf', () => new THREE.ConeGeometry(0.06, 0.38, 5)), m2, 0.32, 0.54, 0.06, false);
    anim.feather.rotation.z = -0.45;
  }
  return { group: g, anim };
}

export function createCapeMesh(cos, fallbackCol) {
  const g = new THREE.Group();
  const st = (cos && cos.style) || 'cape';
  const col = (cos && cos.color) || fallbackCol || '#059669';
  const acc = (cos && cos.accent) || '#fde047';
  const m1 = stdMat(col, { side: THREE.DoubleSide });
  const m2 = stdMat(acc, { emissive: acc, emInt: 0.45, side: THREE.DoubleSide });
  const anim = {
    style: st,
    wingL: null, wingR: null, tipL: null, tipR: null,
    capeUpper: null, capeLower: null, scarfL: null, scarfR: null,
    haloRing: null, haloInner: null, haloOrbs: null, jetL: null, jetR: null,
  };

  if (st === 'angel_wings' || st === 'phoenix_wings') {
    // SCULPTED REALISTIC FEATHERED ANGEL / BLAZING PHOENIX WINGS!
    const isPhx = st === 'phoenix_wings';
    const fWhite = stdMat(isPhx ? '#f97316' : '#f8fafc', { emissive: isPhx ? '#ea580c' : acc, emInt: isPhx ? 0.85 : 0.22, side: THREE.DoubleSide });
    const fGold = stdMat(acc, { emissive: acc, emInt: isPhx ? 1.1 : 0.55, side: THREE.DoubleSide });
    const fBase = stdMat(isPhx ? '#dc2626' : (col === '#fef3c7' ? '#fffbeb' : col), { emissive: isPhx ? '#f97316' : acc, emInt: isPhx ? 0.7 : 0.16, side: THREE.DoubleSide });
    const featherGeo = makeExtrudeBlade('aw_fth', [[0, 0], [0.095, 0.14], [0.11, 0.58], [0.055, 0.92], [0, 1.02], [-0.055, 0.92], [-0.1, 0.54], [-0.08, 0.12]], 0.022);
    const armBoneGeo = getGeo('aw_arm', () => new THREE.CapsuleGeometry(0.055, 0.52, 4, 6));
    const coverGeo = getGeo('aw_cov', () => new THREE.SphereGeometry(0.16, 8, 6));

    const buildAngelWing = (sx) => {
      const root = new THREE.Group();
      root.position.set(sx * 0.14, 0.04, -0.06);
      // Inner shoulder-to-elbow wing bone
      const bone1 = addMesh(root, armBoneGeo, fWhite, sx * 0.24, 0.24, -0.05, false);
      bone1.rotation.z = sx * -0.78;
      // Plump shoulder covert plumage
      const cov = addMesh(root, coverGeo, fGold, sx * 0.14, 0.14, -0.03, false);
      cov.scale.set(1.25, 0.85, 0.55);
      // 5 Secondary inner feathers fanning downward & outward
      const secSpecs = [
        [0.14, 0.10, -0.18, 0.52, 0.72],
        [0.24, 0.18, -0.34, 0.62, 0.82],
        [0.34, 0.26, -0.50, 0.70, 0.90],
        [0.44, 0.32, -0.66, 0.76, 0.96],
        [0.52, 0.36, -0.82, 0.82, 1.00],
      ];
      secSpecs.forEach(([fx, fy, rz, sc, len], idx) => {
        const fm = addMesh(root, featherGeo, idx % 2 === 0 ? fWhite : fBase, sx * fx, fy, -0.06 - idx * 0.012, false);
        fm.rotation.set(0.18, sx * -0.22, sx * (Math.PI + rz));
        fm.scale.set(0.85 * sc, len, 1);
      });
      // Outer hinged wingtip (wrist-to-tip primary feathers!)
      const tip = new THREE.Group();
      tip.position.set(sx * 0.46, 0.44, -0.08);
      const bone2 = addMesh(tip, armBoneGeo, fGold, sx * 0.34, 0.10, 0, false);
      bone2.rotation.z = sx * -1.32;
      // 7 Long primary flight feathers sweeping majestically outward & back!
      const primSpecs = [
        [0.06, 0.06, -0.92, 1.05],
        [0.18, 0.12, -1.06, 1.20],
        [0.30, 0.16, -1.18, 1.34],
        [0.42, 0.18, -1.30, 1.44],
        [0.54, 0.19, -1.42, 1.48],
        [0.64, 0.17, -1.56, 1.38],
        [0.72, 0.13, -1.72, 1.22],
      ];
      primSpecs.forEach(([fx, fy, rz, len], idx) => {
        const fm = addMesh(tip, featherGeo, idx === 4 ? fGold : fWhite, sx * fx, fy, -idx * 0.014, false);
        fm.rotation.set(0.12 + idx * 0.02, sx * -0.18, sx * (Math.PI + rz));
        fm.scale.set(0.88, len, 1);
      });
      root.add(tip);
      g.add(root);
      return { root, tip };
    };
    const L = buildAngelWing(-1), R = buildAngelWing(1);
    anim.wingL = L.root; anim.tipL = L.tip;
    anim.wingR = R.root; anim.tipR = R.tip;
  } else if (st === 'dragon_wings') {
    // SCULPTED REALISTIC DRAGON / DEMON BAT WINGS (articulated arm bone, thumb claw, 4 fingers & scalloped membranes!)
    const boneMat = stdMat(acc, { emissive: acc, emInt: 0.32 });
    const memMat = stdMat(col, { trans: true, op: 0.9, emissive: col, emInt: 0.25, side: THREE.DoubleSide });
    const boneGeo = getGeo('dw_bn', () => new THREE.CylinderGeometry(0.036, 0.052, 0.62, 6));
    const fingerGeo = getGeo('dw_fg', () => new THREE.CylinderGeometry(0.016, 0.034, 1.0, 5));
    const clawGeo = getGeo('dw_clw', () => new THREE.ConeGeometry(0.048, 0.26, 5));
    // Scalloped bat-wing membrane shapes (3 webbed panels!)
    const mem1Geo = makeExtrudeBlade('dw_m1', [[0, 0], [0.52, 0.44], [0.44, -0.34], [0.22, -0.22], [0.02, -0.44]], 0.018);
    const mem2Geo = makeExtrudeBlade('dw_m2', [[0, 0], [0.92, 0.28], [0.74, -0.24], [0.46, -0.18], [0.18, -0.48], [0, -0.62]], 0.018);
    const mem3Geo = makeExtrudeBlade('dw_m3', [[0, 0], [0.76, -0.06], [0.54, -0.58], [0.28, -0.44], [0, -0.78]], 0.018);

    const buildDragonWing = (sx) => {
      const root = new THREE.Group();
      root.position.set(sx * 0.14, 0.06, -0.08);
      // Inner armored humerus bone
      const b1 = addMesh(root, boneGeo, boneMat, sx * 0.26, 0.22, -0.04, false);
      b1.rotation.z = sx * -0.84;
      // Inner webbed membrane
      const m1 = addMesh(root, mem1Geo, memMat, 0, 0, -0.04, false);
      if (sx < 0) m1.scale.x = -1;
      // Outer hinged wing wrist + claw + 4 bony ribs + scalloped membranes!
      const tip = new THREE.Group();
      tip.position.set(sx * 0.50, 0.44, -0.06);
      // Sharp wing-thumb claw pointing up
      const claw = addMesh(tip, clawGeo, boneMat, sx * 0.02, 0.16, 0.04, false);
      claw.rotation.set(0.35, 0, sx * -0.25);
      // 4 radiating wing-finger ribs
      const fingers = [
        [0.46, 0.14, -1.26, 0.98],
        [0.40, -0.10, -1.78, 0.94],
        [0.24, -0.32, -2.26, 0.84],
        [0.06, -0.42, -2.72, 0.72],
      ];
      fingers.forEach(([fx, fy, rz, sc]) => {
        const fg = addMesh(tip, fingerGeo, boneMat, sx * fx, fy, 0, false);
        fg.rotation.z = sx * rz;
        fg.scale.set(1, sc, 1);
      });
      const m2 = addMesh(tip, mem2Geo, memMat, 0, 0, -0.01, false);
      const m3 = addMesh(tip, mem3Geo, memMat, 0, 0, -0.01, false);
      if (sx < 0) { m2.scale.x = -1; m3.scale.x = -1; }
      root.add(tip);
      g.add(root);
      return { root, tip };
    };
    const L = buildDragonWing(-1), R = buildDragonWing(1);
    anim.wingL = L.root; anim.tipL = L.tip;
    anim.wingR = R.root; anim.tipR = R.tip;
  } else if (st === 'fairy_wings') {
    // SCULPTED REALISTIC BUTTERFLY / FAIRY WINGS (iridescent upper & lower lobes + glowing veins!)
    const fMat = stdMat(acc, { trans: true, op: 0.72, emissive: acc, emInt: 0.78, side: THREE.DoubleSide });
    const fCore = stdMat(col, { trans: true, op: 0.82, emissive: col, emInt: 0.45, side: THREE.DoubleSide });
    const upperGeo = makeExtrudeBlade('fw_up', [[0, 0], [0.28, 0.46], [0.76, 0.72], [1.14, 0.62], [1.18, 0.26], [0.92, -0.04], [0.46, -0.12]], 0.016);
    const lowerGeo = makeExtrudeBlade('fw_lo', [[0, -0.04], [0.48, -0.06], [0.84, -0.32], [0.76, -0.68], [0.42, -0.76], [0.16, -0.46]], 0.016);
    const veinGeo = getGeo('fw_vn', () => new THREE.CylinderGeometry(0.012, 0.018, 0.92, 4));
    const spotGeo = getGeo('fw_sp', () => new THREE.SphereGeometry(0.085, 7, 5));

    const buildFairyWing = (sx) => {
      const root = new THREE.Group();
      root.position.set(sx * 0.12, 0.06, -0.06);
      const up = addMesh(root, upperGeo, fMat, 0, 0, 0, false);
      const lo = addMesh(root, lowerGeo, fCore, 0, -0.02, -0.01, false);
      if (sx < 0) { up.scale.x = -1; lo.scale.x = -1; }
      // Glowing wing ribs & fairy shimmer spots
      const v1 = addMesh(root, veinGeo, fCore, sx * 0.48, 0.28, 0.015, false); v1.rotation.z = sx * -1.04;
      const v2 = addMesh(root, veinGeo, fMat, sx * 0.38, -0.26, 0.015, false); v2.rotation.z = sx * -2.2; v2.scale.y = 0.72;
      addMesh(root, spotGeo, m2, sx * 0.84, 0.44, 0.02, false).scale.set(1.2, 0.8, 0.25);
      addMesh(root, spotGeo, m2, sx * 0.56, -0.44, 0.02, false).scale.set(0.9, 0.9, 0.25);
      g.add(root);
      return root;
    };
    anim.wingL = buildFairyWing(-1);
    anim.wingR = buildFairyWing(1);
  } else if (st === 'crystal_wings') {
    // SCULPTED FLOATING CRYSTAL PRISM WINGS (6 faceted diamond shards per wing!)
    const cMat1 = stdMat(col, { trans: true, op: 0.82, emissive: col, emInt: 0.55, side: THREE.DoubleSide });
    const cMat2 = stdMat(acc, { trans: true, op: 0.86, emissive: acc, emInt: 0.95, side: THREE.DoubleSide });
    const shardGeo = getGeo('cw_shd', () => new THREE.OctahedronGeometry(0.18, 0));
    const buildCrystalWing = (sx) => {
      const root = new THREE.Group(); root.position.set(sx * 0.15, 0.06, -0.08);
      const innerShards = [[0.22, 0.24, -0.45, 0.65, 2.2], [0.36, 0.04, -0.95, 0.6, 2.0], [0.26, -0.22, -1.65, 0.55, 1.8]];
      innerShards.forEach(([fx, fy, rz, scx, scy], i) => {
        const s = addMesh(root, shardGeo, i === 0 ? cMat2 : cMat1, sx * fx, fy, -0.04, false);
        s.rotation.z = sx * rz; s.scale.set(scx, scy, 0.35);
      });
      const tip = new THREE.Group(); tip.position.set(sx * 0.44, 0.26, -0.06);
      const outerShards = [[0.24, 0.28, -0.82, 0.72, 2.9], [0.38, 0.02, -1.25, 0.76, 3.2], [0.28, -0.26, -1.78, 0.66, 2.6]];
      outerShards.forEach(([fx, fy, rz, scx, scy], i) => {
        const s = addMesh(tip, shardGeo, i === 1 ? cMat2 : cMat1, sx * fx, fy, 0, false);
        s.rotation.z = sx * rz; s.scale.set(scx, scy, 0.32);
      });
      root.add(tip); g.add(root);
      return { root, tip };
    };
    const L = buildCrystalWing(-1), R = buildCrystalWing(1);
    anim.wingL = L.root; anim.tipL = L.tip;
    anim.wingR = R.root; anim.tipR = R.tip;
  } else if (st === 'jetpack') {
    // SCI-FI / GALAXY DUAL-THRUSTER JETPACK with animated plasma flames!
    const packMat = stdMat(col);
    const trimMat = stdMat(acc, { emissive: acc, emInt: 0.75 });
    const flameMat = stdMat('#38bdf8', { trans: true, op: 0.85, emissive: acc, emInt: 1.5 });
    addMesh(g, getGeo('jp_core', () => new THREE.BoxGeometry(0.42, 0.5, 0.2)), packMat, 0, -0.14, -0.06);
    addMesh(g, getGeo('jp_bar', () => new THREE.BoxGeometry(0.54, 0.1, 0.14)), trimMat, 0, -0.02, -0.08, false);
    const thrGeo = getGeo('jp_thr', () => new THREE.CylinderGeometry(0.1, 0.13, 0.56, 8));
    const flGeo = getGeo('jp_flm', () => new THREE.ConeGeometry(0.095, 0.48, 7));
    for (const sx of [-1, 1]) {
      addMesh(g, thrGeo, packMat, sx * 0.2, -0.18, -0.12);
      addMesh(g, getGeo('jp_nz', () => new THREE.TorusGeometry(0.11, 0.025, 5, 10)), trimMat, sx * 0.2, -0.45, -0.12, false).rotation.x = Math.PI / 2;
      const fl = addMesh(g, flGeo, flameMat, sx * 0.2, -0.68, -0.12, false);
      fl.rotation.x = Math.PI;
      if (sx < 0) anim.jetL = fl; else anim.jetR = fl;
    }
  } else if (st === 'halo_ring') {
    // Rotating Divine Back Halo Ring + Counter-Rotating Inner Rune + 6 Floating Orbs!
    const outer = new THREE.Group(); outer.position.set(0, -0.02, -0.24);
    addMesh(outer, getGeo('cp_hrg', () => new THREE.TorusGeometry(0.72, 0.052, 6, 24)), m2, 0, 0, 0, false);
    const orbs = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const ob = addMesh(outer, getGeo('cp_hor', () => new THREE.OctahedronGeometry(0.095, 0)), m2, Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0, false);
      orbs.push(ob);
    }
    const inner = addMesh(g, getGeo('cp_hri', () => new THREE.TorusGeometry(0.46, 0.032, 6, 18)), m1, 0, -0.02, -0.22, false);
    g.add(outer);
    anim.haloRing = outer; anim.haloInner = inner; anim.haloOrbs = orbs;
  } else if (st === 'scarf') {
    // Articulated Twin Flowing Silk Scarf / Ribbon Tails!
    addMesh(g, getGeo('cp_scnk', () => new THREE.TorusGeometry(0.24, 0.065, 6, 14)), m2, 0, 0.06, 0.14).rotation.x = Math.PI / 2;
    const sL = new THREE.Group(); sL.position.set(-0.11, 0.0, -0.04);
    addMesh(sL, getGeo('cp_scf1', () => new THREE.BoxGeometry(0.22, 0.48, 0.04)), m2, 0, -0.24, 0);
    const sL2 = new THREE.Group(); sL2.position.set(0, -0.46, 0);
    addMesh(sL2, getGeo('cp_scf1b', () => new THREE.BoxGeometry(0.20, 0.44, 0.036)), m1, 0, -0.22, 0);
    sL.add(sL2); g.add(sL);
    const sR = new THREE.Group(); sR.position.set(0.11, 0.0, -0.06);
    addMesh(sR, getGeo('cp_scf2', () => new THREE.BoxGeometry(0.18, 0.42, 0.04)), m1, 0, -0.21, 0);
    const sR2 = new THREE.Group(); sR2.position.set(0, -0.40, 0);
    addMesh(sR2, getGeo('cp_scf2b', () => new THREE.BoxGeometry(0.16, 0.38, 0.036)), m2, 0, -0.19, 0);
    sR.add(sR2); g.add(sR);
    anim.scarfL = { upper: sL, lower: sL2 };
    anim.scarfR = { upper: sR, lower: sR2 };
  } else {
    // Articulated 2-Segment Flowing Hero Cape!
    const up = new THREE.Group();
    const capeUpGeo = getGeo('h_ccape_u', () => new THREE.CylinderGeometry(0.23, 0.34, 0.42, 8, 1, true, Math.PI * 0.62, Math.PI * 0.76));
    addMesh(up, capeUpGeo, m1, 0, -0.2, 0.02);
    const lo = new THREE.Group(); lo.position.set(0, -0.40, -0.10);
    const capeLoGeo = getGeo('h_ccape_l', () => new THREE.CylinderGeometry(0.34, 0.44, 0.40, 8, 1, true, Math.PI * 0.62, Math.PI * 0.76));
    addMesh(lo, capeLoGeo, m1, 0, -0.19, 0.12);
    if (cos) addMesh(lo, getGeo('cp_trm', () => new THREE.BoxGeometry(0.50, 0.08, 0.05)), m2, 0, -0.36, -0.16, false);
    up.add(lo); g.add(up);
    anim.capeUpper = up; anim.capeLower = lo;
  }
  return { group: g, anim };
}

/* =========================================================
   SCULPTED CHIBI-HEROIC CHARACTER & 4 VILLAGE NPCS (Sheet 1)
   ========================================================= */
export function createHeroModel(cloakColor = '#059669', weaponSpec = null, shieldSpec = null, opts = {}) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const outfit = opts.outfit || {};
  const topCos = outfit.top || null;
  const pantsCos = outfit.pants || null;
  const shoesCos = outfit.shoes || null;
  const hatCos = outfit.hat || null;
  const capeCos = outfit.cape || null;

  const topCol = (topCos && topCos.color) || cloakColor;
  const topAcc = (topCos && topCos.accent) || '#fbbf24';
  const pantsCol = (pantsCos && pantsCos.color) || '#334155';
  const pantsAcc = (pantsCos && pantsCos.accent) || '#94a3b8';
  const shoesCol = (shoesCos && shoesCos.color) || '#5c3a21';
  const shoesAcc = (shoesCos && shoesCos.accent) || '#facc15';

  const tunicMat = stdMat(topCol);
  const topAccMat = stdMat(topAcc, { emissive: topCos ? topAcc : 0, emInt: 0.25 });
  const pantsMat = stdMat(pantsCol);
  const pantsAccMat = stdMat(pantsAcc);
  const bootMat = stdMat(shoesCol);
  const shoeAccMat = stdMat(shoesAcc, { emissive: shoesCos ? shoesAcc : 0, emInt: 0.3 });
  const skinMat = stdMat('#fcd5b5');
  const beltMat = stdMat('#78350f');
  const goldMat = stdMat('#fbbf24', { emissive: '#d97706', emInt: 0.2 });

  // Sculpted boots & legs (independent Pants + Shoes costume customization!)
  const legGeo = getGeo('h_cleg', () => new THREE.CapsuleGeometry(0.105, 0.22, 4, 8));
  const wideLegGeo = getGeo('h_wleg', () => new THREE.CylinderGeometry(0.125, 0.17, 0.36, 8));
  const bootGeo = getGeo('h_boot', () => new THREE.SphereGeometry(0.125, 8, 6));
  const pStyle = pantsCos && pantsCos.style;
  const sStyle = shoesCos && shoesCos.style;

  let shoeWingL = null, shoeWingR = null, skirtPivot = null;
  const buildLeg = (sx) => {
    const leg = new THREE.Group(); leg.position.set(sx * 0.15, 0.44, 0);
    addMesh(leg, pStyle === 'hakama' ? wideLegGeo : legGeo, pantsMat, 0, -0.14, 0);
    if (pStyle === 'greaves') addMesh(leg, getGeo('h_grv', () => new THREE.BoxGeometry(0.15, 0.22, 0.16)), pantsAccMat, 0, -0.18, 0.03);
    if (sStyle === 'geta') {
      addMesh(leg, getGeo('h_geta', () => new THREE.BoxGeometry(0.2, 0.1, 0.32)), bootMat, 0, -0.34, 0.04);
      addMesh(leg, getGeo('h_gstr', () => new THREE.BoxGeometry(0.16, 0.05, 0.08)), shoeAccMat, 0, -0.28, 0.08);
    } else {
      addMesh(leg, bootGeo, bootMat, 0, -0.32, 0.04).scale.set(sStyle === 'heavy' ? 1.18 : 1, sStyle === 'heavy' ? 0.95 : 0.8, 1.32);
      if (sStyle === 'winged') {
        const sw = new THREE.Group(); sw.position.set(sx * 0.12, -0.28, -0.04);
        const f1 = addMesh(sw, getGeo('h_shw1', () => new THREE.ConeGeometry(0.05, 0.24, 4)), shoeAccMat, sx * 0.05, 0.04, -0.05, false);
        f1.rotation.set(-0.72, 0, sx * -0.58);
        const f2 = addMesh(sw, getGeo('h_shw2', () => new THREE.ConeGeometry(0.04, 0.18, 4)), stdMat('#ffffff', { emissive: shoesAcc, emInt: 0.4 }), sx * 0.04, -0.03, -0.06, false);
        f2.rotation.set(-0.92, 0, sx * -0.45);
        leg.add(sw);
        if (sx < 0) shoeWingL = sw; else shoeWingR = sw;
      } else if (sStyle === 'heavy') {
        addMesh(leg, getGeo('h_shc', () => new THREE.TorusGeometry(0.115, 0.03, 5, 10)), shoeAccMat, 0, -0.24, 0.02).rotation.x = Math.PI / 2;
      }
    }
    body.add(leg);
    return leg;
  };
  const legL = buildLeg(-1);
  const legR = buildLeg(1);

  // Articulated Sarong / Robe Skirt pivot for flowing cloth sway!
  if (pStyle === 'sarong' || (topCos && topCos.style === 'robe')) {
    skirtPivot = new THREE.Group(); skirtPivot.position.set(0, 0.56, 0);
    if (pStyle === 'sarong') {
      addMesh(skirtPivot, getGeo('h_srg', () => new THREE.CylinderGeometry(0.31, 0.37, 0.34, 10)), pantsMat, 0, -0.14, 0);
      addMesh(skirtPivot, getGeo('h_srgt', () => new THREE.CylinderGeometry(0.375, 0.38, 0.07, 10)), pantsAccMat, 0, -0.28, 0);
    } else {
      addMesh(skirtPivot, getGeo('h_rskt', () => new THREE.CylinderGeometry(0.32, 0.42, 0.32, 10)), tunicMat, 0, -0.10, 0);
    }
    body.add(skirtPivot);
  }

  // Tapered heroic tunic torso + independent Top costume style!
  const tStyle = topCos && topCos.style;
  const torsoGeo = getGeo('h_ctors', () => new THREE.CylinderGeometry(0.24, 0.34, 0.62, 10));
  const torso = addMesh(body, torsoGeo, tunicMat, 0, 0.76, 0);
  // Belt & buckle
  addMesh(body, getGeo('h_cbelt', () => new THREE.CylinderGeometry(0.305, 0.315, 0.11, 10)), topCos ? topAccMat : beltMat, 0, 0.62, 0);
  addMesh(body, getGeo('h_buck', () => new THREE.BoxGeometry(0.12, 0.1, 0.06)), goldMat, 0, 0.62, 0.31);
  // Top style details (fur collar, royal sash, haori lapels, armor chestplate!)
  if (tStyle === 'parka') {
    addMesh(body, getGeo('h_pcol', () => new THREE.TorusGeometry(0.26, 0.085, 6, 12)), topAccMat, 0, 1.06, 0).rotation.x = Math.PI / 2;
  } else if (tStyle === 'royal' || tStyle === 'haori') {
    addMesh(body, getGeo('h_rsash', () => new THREE.BoxGeometry(0.14, 0.56, 0.12)), topAccMat, 0, 0.8, 0.25);
  } else if (tStyle === 'armor_coat') {
    addMesh(body, getGeo('h_achst', () => new THREE.BoxGeometry(0.42, 0.34, 0.38)), topAccMat, 0, 0.86, 0.04);
  }
  // Shoulder pauldrons
  const paulMat = topCos ? topAccMat : stdMat('#92400e');
  addMesh(body, getGeo('h_paul', () => new THREE.SphereGeometry(tStyle === 'armor_coat' ? 0.17 : 0.14, 8, 6)), paulMat, -0.32, 1.0, 0);
  addMesh(body, getGeo('h_paul', () => new THREE.SphereGeometry(tStyle === 'armor_coat' ? 0.17 : 0.14, 8, 6)), paulMat, 0.32, 1.0, 0);

  // Independent Cape / Wings Slot on back (-Z) with full animation rig!
  const capePivot = new THREE.Group();
  capePivot.position.set(0, 1.02, -0.18);
  const capeBuilt = createCapeMesh(capeCos, cloakColor);
  capePivot.add(capeBuilt.group);
  body.add(capePivot);

  // Chibi-heroic rounded head with painted expressive face + Independent Hat Slot!
  const head = new THREE.Group();
  head.position.set(0, 1.42, 0);
  const headMesh = addMesh(head, getGeo('h_chead', () => new THREE.SphereGeometry(0.36, 14, 12)), skinMat, 0, 0, 0);
  headMesh.scale.set(1.04, 0.96, 1.0);
  const faceMat = stdMat('#ffffff', { map: getHeroFaceTex(opts.eyeColor || '#1e293b', !!opts.beard), texKey: `f_${opts.eyeColor}_${opts.beard}` });
  const facePlane = new THREE.Mesh(getGeo('h_facep', () => new THREE.SphereGeometry(0.364, 12, 10, -0.58, 1.16, 0.85, 1.45)), faceMat);
  facePlane.rotation.y = Math.PI / 2;
  head.add(facePlane);

  const hairCol = opts.hairColor || '#6b3a1e';
  const hairMat = stdMat(hairCol);
  const hairCap = addMesh(head, getGeo('h_hcap', () => new THREE.SphereGeometry(0.385, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56)), hairMat, 0, 0.04, -0.02);
  hairCap.rotation.x = -0.18;
  const tuftGeo = getGeo('h_tuft', () => new THREE.ConeGeometry(0.11, 0.28, 6));
  if (!hatCos || (hatCos.style !== 'helmet' && hatCos.style !== 'kabuto')) {
    [[-0.22, 0.34, 0.12, 0.55, 0.45], [0.0, 0.42, 0.14, 0.3, 0], [0.22, 0.34, 0.12, 0.55, -0.45], [-0.14, 0.38, -0.18, -0.5, 0.3], [0.16, 0.36, -0.18, -0.5, -0.3]].forEach(([x, y, z, rx, rz]) => {
      const t = addMesh(head, tuftGeo, hairMat, x, y, z, false);
      t.rotation.set(rx, 0, rz);
    });
  }
  let hatAnim = null, bandTail = null;
  if (hatCos) {
    const hatBuilt = createHatMesh(hatCos);
    head.add(hatBuilt.group);
    hatAnim = hatBuilt.anim;
  } else if (!opts.noBand) {
    addMesh(head, getGeo('h_hband', () => new THREE.TorusGeometry(0.36, 0.048, 6, 16)), tunicMat, 0, 0.14, 0, false).rotation.x = Math.PI / 2;
    const tail1 = addMesh(head, getGeo('h_htail', () => new THREE.ConeGeometry(0.05, 0.36, 4)), tunicMat, 0.18, 0.08, -0.38, false);
    tail1.rotation.set(-1.1, 0, -0.4);
    bandTail = tail1;
  }
  body.add(head);

  // Arms + hands
  const armGeo = getGeo('h_carm', () => new THREE.CapsuleGeometry(0.085, 0.26, 4, 8));
  const handGeo = getGeo('h_hand', () => new THREE.SphereGeometry(0.095, 8, 6));
  const armL = new THREE.Group(); armL.position.set(-0.35, 0.98, 0);
  addMesh(armL, armGeo, tunicMat, 0, -0.18, 0);
  addMesh(armL, handGeo, skinMat, 0, -0.36, 0.02);
  const shieldSlot = new THREE.Group(); shieldSlot.position.set(-0.12, -0.32, 0.14);
  armL.add(shieldSlot);
  body.add(armL);

  const armR = new THREE.Group(); armR.position.set(0.35, 0.98, 0);
  addMesh(armR, armGeo, tunicMat, 0, -0.18, 0);
  addMesh(armR, handGeo, skinMat, 0, -0.36, 0.02);
  const weaponSlot = new THREE.Group(); weaponSlot.position.set(0.06, -0.36, 0.16);
  armR.add(weaponSlot);
  body.add(armR);

  const mountSlot = new THREE.Group();
  root.add(mountSlot);

  // Holy shield dome
  const shieldDome = new THREE.Mesh(
    getGeo('h_dome', () => new THREE.SphereGeometry(1.18, 16, 12)),
    basicMat('#fbbf24', { trans: true, op: 0.24, side: THREE.DoubleSide })
  );
  shieldDome.position.y = 0.95;
  shieldDome.visible = false;
  root.add(shieldDome);

  // Soft ground shadow disc
  const shadow = new THREE.Mesh(getGeo('disc', () => new THREE.CircleGeometry(0.56, 16)), basicMat('#000000', { trans: true, op: 0.26 }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  if (weaponSpec) weaponSlot.add(createWeaponMesh(weaponSpec));
  if (shieldSpec) shieldSlot.add(createShieldMesh(shieldSpec.color || shieldSpec, shieldSpec.id || ''));

  const blob = new THREE.Mesh(
    getGeo('blob_sh', () => new THREE.CircleGeometry(0.62, 12)),
    basicMat('#060912', { trans: true, op: 0.44, depthWrite: false })
  );
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = 0.04;
  root.add(blob);

  // Evolving 3D Player Aura (dual counter-rotating energy rings, rising wisps & glowing aura veil!)
  const auraGroup = new THREE.Group();
  const auraMat = new THREE.MeshBasicMaterial({ color: cloakColor || '#38bdf8', transparent: true, opacity: 0.52, side: THREE.DoubleSide, depthWrite: false });
  const auraVeilMat = new THREE.MeshBasicMaterial({ color: cloakColor || '#38bdf8', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false });
  const auraOuter = new THREE.Mesh(getGeo('h_au_out', () => new THREE.TorusGeometry(0.92, 0.036, 6, 22)), auraMat);
  auraOuter.rotation.x = Math.PI / 2; auraOuter.position.y = 0.08;
  const auraInner = new THREE.Mesh(getGeo('h_au_in', () => new THREE.TorusGeometry(0.64, 0.026, 6, 18)), auraMat);
  auraInner.rotation.x = Math.PI / 2; auraInner.position.y = 0.14;
  const auraVeil = new THREE.Mesh(getGeo('h_au_vl', () => new THREE.CylinderGeometry(0.68, 0.86, 1.85, 10, 1, true)), auraVeilMat);
  auraVeil.position.y = 0.98;
  auraGroup.add(auraOuter, auraInner, auraVeil);
  const wispGeo = getGeo('h_au_wsp', () => new THREE.OctahedronGeometry(0.11, 0));
  const auraWisps = [];
  for (let i = 0; i < 4; i++) {
    const wm = new THREE.Mesh(wispGeo, auraMat);
    auraGroup.add(wm);
    auraWisps.push(wm);
  }
  root.add(auraGroup);
  const aura = { group: auraGroup, outer: auraOuter, inner: auraInner, veil: auraVeil, wisps: auraWisps, mat: auraMat, veilMat: auraVeilMat };

  return {
    root, body, head, legL, legR, armL, armR, capePivot, weaponSlot, shieldSlot, mountSlot, shieldDome, torso, aura,
    shadow, blob, capeAnim: capeBuilt.anim, hatAnim, bandTail, shoeWingL, shoeWingR, skirtPivot,
  };
}

export function disposeHeroModel(m) {
  if (!m || !m.aura) return;
  if (m.aura.mat) m.aura.mat.dispose();
  if (m.aura.veilMat) m.aura.veilMat.dispose();
}

export function createNpcModel(npc) {
  const id = npc.id;
  const role = npc.role || id;
  const opts = {
    hairColor: npc.hairColor || (id === 'elder' ? '#e2e8f0' : id === 'smith' ? '#451a03' : id === 'merchant' ? '#1e293b' : '#6b3a1e'),
    beard: !!(npc.beard || id === 'elder'),
    noBand: true,
  };
  const m = createHeroModel(npc.cloak || '#1e3a8a', null, null, opts);
  if (id === 'elder' || role === 'storyteller' || role === 'herbalist') {
    addMesh(m.armR, getGeo('npc_stf', () => new THREE.CylinderGeometry(0.04, 0.045, 1.55, 6)), stdMat('#78350f'), 0.08, -0.05, 0.14);
    if (id === 'elder') addMesh(m.armR, getGeo('npc_orb', () => new THREE.SphereGeometry(0.11, 8, 6)), stdMat('#38bdf8', { emissive: '#38bdf8', emInt: 0.9 }), 0.08, 0.76, 0.14, false);
  } else if (id === 'smith' || role === 'carpenter') {
    addMesh(m.armR, getGeo('npc_hh', () => new THREE.CylinderGeometry(0.035, 0.04, 0.55, 6)), stdMat('#78350f'), 0.05, -0.35, 0.18).rotation.x = 1.2;
    addMesh(m.armR, getGeo('npc_hm', () => new THREE.BoxGeometry(0.24, 0.18, 0.34)), stdMat('#64748b', { metal: 0.7, rough: 0.3 }), 0.05, -0.44, 0.42);
  } else if (id === 'scout' || role === 'farmer') {
    addMesh(m.head, getGeo('npc_shat', () => new THREE.ConeGeometry(0.56, 0.28, 12)), stdMat(role === 'farmer' ? '#eab308' : '#d97706', { rough: 0.7 }), 0, 0.34, 0);
  } else if (id === 'merchant') {
    addMesh(m.head, getGeo('npc_turb', () => new THREE.SphereGeometry(0.39, 12, 10)), stdMat('#eab308', { rough: 0.55 }), 0, 0.22, 0).scale.set(1.05, 0.72, 1.05);
    addMesh(m.head, getGeo('npc_tgem', () => new THREE.OctahedronGeometry(0.09, 0)), stdMat('#e879f9', { emissive: '#e879f9', emInt: 1.0 }), 0, 0.28, 0.38, false);
  } else if (role === 'guard') {
    addMesh(m.head, getGeo('npc_ghelm', () => new THREE.CylinderGeometry(0.32, 0.36, 0.28, 10)), stdMat('#94a3b8'), 0, 0.28, 0);
    addMesh(m.head, getGeo('npc_gplm', () => new THREE.BoxGeometry(0.08, 0.24, 0.36)), stdMat('#ef4444'), 0, 0.48, -0.02);
    addMesh(m.armR, getGeo('npc_gspr', () => new THREE.CylinderGeometry(0.035, 0.04, 1.9, 6)), stdMat('#78350f'), 0.08, 0.12, 0.16);
    addMesh(m.armR, getGeo('npc_gtip', () => new THREE.ConeGeometry(0.09, 0.32, 4)), stdMat('#e2e8f0'), 0.08, 1.15, 0.16);
  } else if (role === 'florist' || role === 'tailor') {
    addMesh(m.head, getGeo('npc_fhat', () => new THREE.CylinderGeometry(0.34, 0.38, 0.14, 10)), stdMat(role === 'florist' ? '#f472b6' : '#a855f7'), 0, 0.32, 0);
    addMesh(m.head, getGeo('npc_fblm', () => new THREE.SphereGeometry(0.09, 8, 6)), stdMat('#fde047'), 0.28, 0.36, 0.16, false);
  } else if (role === 'petlover') {
    for (const sx of [-0.18, 0.18]) {
      const ce = addMesh(m.head, getGeo('npc_cear', () => new THREE.ConeGeometry(0.09, 0.22, 4)), stdMat('#38bdf8'), sx, 0.42, 0.05);
      ce.rotation.z = sx < 0 ? 0.2 : -0.2;
    }
  }
  const label = makeLabelSprite(npc.name, npc.actionType ? '#fde047' : '#e2e8f0', 'rgba(15,23,42,0.82)', npc.actionType ? 0.92 : 0.8);
  label.position.set(0, 2.42, 0);
  m.root.add(label);
  let marker = null;
  if (npc.actionType || id === 'elder') {
    marker = addMesh(m.root, getGeo('npc_mk', () => new THREE.OctahedronGeometry(0.15, 0)), stdMat('#facc15', { emissive: '#facc15', emInt: 1.0 }), 0, 2.08, 0, false);
  }
  return { root: m.root, marker, body: m.body, head: m.head, armL: m.armL, armR: m.armR, legL: m.legL, legR: m.legR, torso: m.torso, capeAnim: m.capeAnim, id, role };
}

/* =========================================================
   3 SCULPTED FLYING MOUNTS (Reference Sheet 1)
   ========================================================= */
export function createMountModel(mountId) {
  const g = new THREE.Group();
  let wingL = null, wingR = null, tail = null, ring = null;

  if (mountId === 'flying_fish') {
    const bodyMat = stdMat('#06b6d4', { metal: 0.25, rough: 0.22, map: getScaleTex('#0891b2', '#a5f3fc'), texKey: 'fscale', emissive: '#0891b2', emInt: 0.28 });
    const finMat = stdMat('#67e8f9', { trans: true, op: 0.86, emissive: '#22d3ee', emInt: 0.55, side: THREE.DoubleSide, rough: 0.15 });
    // Sculpted teardrop fish body via LatheGeometry
    const fishGeo = getGeo('mf_lathe', () => {
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const r = Math.sin(Math.pow(t, 0.68) * Math.PI) * 0.64;
        pts.push(new THREE.Vector2(Math.max(0.01, r), (0.5 - t) * 2.4));
      }
      const l = new THREE.LatheGeometry(pts, 14);
      l.rotateX(Math.PI / 2);
      return l;
    });
    addMesh(g, fishGeo, bodyMat, 0, 0.68, 0);
    // Expressive gold-ringed eyes
    for (const sx of [-1, 1]) {
      addMesh(g, getGeo('mf_eyering', () => new THREE.SphereGeometry(0.14, 10, 8)), stdMat('#fde047', { emissive: '#facc15', emInt: 0.4 }), sx * 0.34, 0.78, 0.78, false);
      addMesh(g, getGeo('mf_pupil', () => new THREE.SphereGeometry(0.095, 8, 6)), basicMat('#0f172a'), sx * 0.38, 0.78, 0.85, false);
    }
    // Swept dorsal crest
    const dorsalGeo = makeExtrudeBlade('mf_dors', [[0, 0], [0.22, 0.72], [-0.45, 0.55], [-0.85, 0.15], [-0.65, 0]], 0.04);
    const dorsal = addMesh(g, dorsalGeo, finMat, 0, 1.18, 0.15, false);
    dorsal.rotation.y = Math.PI / 2;
    // Translucent soaring wing-fins (Sheet 1)
    const wingGeo = makeExtrudeBlade('mf_wfin', [[0, 0], [1.45, 0.55], [1.65, -0.05], [1.15, -0.45], [0.2, -0.32]], 0.035);
    wingL = new THREE.Group(); wingL.position.set(-0.46, 0.74, 0.25);
    const wl = addMesh(wingL, wingGeo, finMat, 0, 0, 0, false); wl.rotation.set(Math.PI / 2, Math.PI, 0);
    g.add(wingL);
    wingR = new THREE.Group(); wingR.position.set(0.46, 0.74, 0.25);
    const wr = addMesh(wingR, wingGeo, finMat, 0, 0, 0, false); wr.rotation.set(Math.PI / 2, 0, 0);
    g.add(wingR);
    // Forked tail
    tail = new THREE.Group(); tail.position.set(0, 0.68, -1.12);
    const tailGeo = makeExtrudeBlade('mf_tail2', [[0, 0], [-0.8, 0.55], [-0.55, 0], [-0.8, -0.55]], 0.035);
    const tm = addMesh(tail, tailGeo, finMat, 0, 0, 0, false); tm.rotation.y = Math.PI / 2;
    g.add(tail);
  } else if (mountId === 'galaxy_ship') {
    const hullMat = stdMat('#6d28d9', { metal: 0.7, rough: 0.24, emissive: '#4c1d95', emInt: 0.35 });
    const trimMat = stdMat('#38bdf8', { emissive: '#38bdf8', emInt: 1.25, rough: 0.1 });
    // Tapered sleek jet fuselage (LatheGeometry)
    const fuseGeo = getGeo('mg_lathe', () => {
      const pts = [new THREE.Vector2(0.01, 1.65), new THREE.Vector2(0.32, 1.1), new THREE.Vector2(0.56, 0.2), new THREE.Vector2(0.52, -0.9), new THREE.Vector2(0.36, -1.25)];
      const l = new THREE.LatheGeometry(pts, 12);
      l.rotateX(Math.PI / 2);
      l.scale(1.05, 0.68, 1);
      return l;
    });
    addMesh(g, fuseGeo, hullMat, 0, 0.58, 0.1);
    // Curved glass cockpit canopy
    const canopy = addMesh(g, getGeo('mg_can', () => new THREE.SphereGeometry(0.44, 14, 10)), stdMat('#bae6fd', { trans: true, op: 0.58, metal: 0.25, rough: 0.08 }), 0, 0.85, 0.26, false);
    canopy.scale.set(0.85, 0.72, 1.55);
    // Swept wings + nacelles (Sheet 1)
    const swGeo = makeExtrudeBlade('mg_sw', [[0, 0.4], [1.65, -0.35], [1.58, -0.75], [0, -0.55]], 0.07);
    const wR = addMesh(g, swGeo, stdMat('#4c1d95', { metal: 0.72, rough: 0.28 }), 0.3, 0.54, 0); wR.rotation.x = Math.PI / 2;
    const wL = addMesh(g, swGeo, stdMat('#4c1d95', { metal: 0.72, rough: 0.28 }), -0.3, 0.54, 0); wL.rotation.set(Math.PI / 2, Math.PI, 0);
    // Vertical tail fin
    const vfin = addMesh(g, makeExtrudeBlade('mg_vf', [[0, 0], [0.55, 0.85], [0.15, 0.88], [-0.45, 0]], 0.06), hullMat, 0, 0.85, -0.75);
    vfin.rotation.y = Math.PI / 2;
    // Engine nacelles & cyan plasma cones
    for (const sx of [-0.62, 0.62]) {
      addMesh(g, getGeo('mg_nac', () => new THREE.CylinderGeometry(0.22, 0.2, 0.95, 10)), stdMat('#312e81', { metal: 0.75, rough: 0.25 }), sx, 0.56, -0.55).rotation.x = Math.PI / 2;
      addMesh(g, getGeo('mg_glow', () => new THREE.ConeGeometry(0.18, 0.85, 8)), trimMat, sx, 0.56, -1.42, false).rotation.x = -Math.PI / 2;
    }
    // Glowing neon-magenta orbital halo ring (Sheet 1)
    ring = new THREE.Mesh(getGeo('mg_halo', () => new THREE.TorusGeometry(1.42, 0.055, 8, 32)), basicMat('#e879f9', { trans: true, op: 0.88 }));
    ring.position.set(0, 0.62, -0.1);
    ring.rotation.y = 0.22;
    g.add(ring);
  } else {
    // Sculpted Sky Dragon (Sheet 1)
    const scaleMat = stdMat('#ea580c', { rough: 0.42, metal: 0.16, map: getScaleTex('#ea580c', '#fde047'), texKey: 'dscale', emissive: '#9a3412', emInt: 0.22 });
    const bellyMat = stdMat('#fde68a', { rough: 0.5 });
    const wingMat = stdMat('#dc2626', { rough: 0.45, side: THREE.DoubleSide, emissive: '#7f1d1d', emInt: 0.2 });
    // Rounded sculpted torso + chest
    addMesh(g, getGeo('md_ct', () => new THREE.CapsuleGeometry(0.48, 1.15, 6, 12)), scaleMat, 0, 0.74, 0).rotation.x = Math.PI / 2;
    addMesh(g, getGeo('md_cb', () => new THREE.CapsuleGeometry(0.36, 1.0, 5, 10)), bellyMat, 0, 0.52, 0.05).rotation.x = Math.PI / 2;
    // Curved S-neck & sculpted head + snout + curved horns
    const neck = addMesh(g, getGeo('md_cn', () => new THREE.CapsuleGeometry(0.28, 0.68, 5, 10)), scaleMat, 0, 1.14, 0.92);
    neck.rotation.x = 0.52;
    addMesh(g, getGeo('md_chd', () => new THREE.SphereGeometry(0.42, 12, 10)), scaleMat, 0, 1.48, 1.32).scale.set(0.95, 0.85, 1.25);
    addMesh(g, getGeo('md_sn', () => new THREE.CapsuleGeometry(0.2, 0.32, 4, 8)), scaleMat, 0, 1.38, 1.78).rotation.x = Math.PI / 2;
    for (const sx of [-1, 1]) {
      addMesh(g, getGeo('md_hr', () => new THREE.ConeGeometry(0.075, 0.58, 6)), bellyMat, sx * 0.2, 1.88, 1.16).rotation.set(-0.62, 0, sx * -0.22);
      addMesh(g, getGeo('md_ey', () => new THREE.SphereGeometry(0.075, 8, 6)), basicMat('#fef08a'), sx * 0.24, 1.54, 1.62, false);
    }
    // Sculpted arched dragon wings (ExtrudeGeometry)
    const dwGeo = makeExtrudeBlade('md_dw', [[0, 0], [0.8, 0.85], [2.25, 0.95], [1.95, 0.12], [1.45, 0.28], [1.1, -0.35], [0.55, -0.1], [0, -0.45]], 0.045);
    wingL = new THREE.Group(); wingL.position.set(-0.44, 0.98, 0.2);
    const wl = addMesh(wingL, dwGeo, wingMat, 0, 0, 0); wl.rotation.set(Math.PI / 2, Math.PI, 0);
    g.add(wingL);
    wingR = new THREE.Group(); wingR.position.set(0.44, 0.98, 0.2);
    const wr = addMesh(wingR, dwGeo, wingMat, 0, 0, 0); wr.rotation.set(Math.PI / 2, 0, 0);
    g.add(wingR);
    // Curved tapering tail + flame tip
    tail = new THREE.Group(); tail.position.set(0, 0.72, -0.95);
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.1, -0.75), new THREE.Vector3(0, 0.25, -1.55)]);
    addMesh(tail, getGeo('md_tailc', () => new THREE.TubeGeometry(curve, 10, 0.16, 7, false)), scaleMat, 0, 0, 0);
    addMesh(tail, getGeo('md_flm', () => new THREE.ConeGeometry(0.24, 0.58, 6)), stdMat('#fde047', { emissive: '#f97316', emInt: 1.3 }), 0, 0.42, -1.7, false).rotation.x = -0.6;
    g.add(tail);
  }
  return { group: g, wingL, wingR, tail, ring };
}

/* =========================================================
   SCULPTED MONSTERS & ICONIC RAID BOSSES (Sheets 2 & 3)
   ========================================================= */
export function createEnemyModel(type, spec) {
  const g = new THREE.Group();
  const isBoss = !!spec.isBoss;
  const col = spec.color || '#22c55e';
  const acc = spec.accent || '#fde047';
  const baseScale = isBoss ? Math.min(2.65, 1.48 + (spec.r || 42) / 56) : Math.max(0.78, (spec.r || 19) / 22);
  const body = new THREE.Group();
  g.add(body);

  let wingL = null, wingR = null, ring = null, extraSpin = null;
  let armL = null, armR = null, legL = null, legR = null, legBL = null, legBR = null, head = null, tail = null;
  let isSlime = false;
  const matMain = stdMat(col, { rough: isBoss ? 0.42 : 0.58, metal: isBoss ? 0.28 : 0.08, emissive: isBoss ? acc : 0, emInt: isBoss ? 0.16 : 0 });
  const matAcc = stdMat(acc, { rough: 0.32, metal: 0.35, emissive: acc, emInt: 0.68 });
  const goldMat = stdMat('#fbbf24', { metal: 0.78, rough: 0.24, emissive: '#d97706', emInt: 0.25 });

  if (type.includes('slime')) {
    isSlime = true;
    const dome = addMesh(body, getGeo('e_slime2', () => new THREE.SphereGeometry(0.74, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.68)),
      stdMat(col, { trans: true, op: 0.86, rough: 0.14, metal: 0.05, emissive: col, emInt: 0.2 }), 0, 0.04, 0);
    dome.scale.set(1.12, 0.92, 1.12);
    for (const sx of [-0.22, 0.22]) {
      addMesh(body, getGeo('e_seye', () => new THREE.SphereGeometry(0.11, 8, 6)), basicMat('#0f172a'), sx, 0.42, 0.62, false);
      addMesh(body, getGeo('e_sgl', () => new THREE.SphereGeometry(0.04, 6, 4)), basicMat('#ffffff'), sx - 0.03, 0.46, 0.71, false);
    }
    if (isBoss) {
      addMesh(body, getGeo('e_kcrown', () => new THREE.CylinderGeometry(0.42, 0.34, 0.34, 8)), goldMat, 0, 0.96, 0);
    } else {
      addMesh(body, getGeo('e_leaf', () => new THREE.ConeGeometry(0.14, 0.34, 5)), stdMat('#86efac', { emissive: '#22c55e', emInt: 0.25 }), 0.1, 0.88, 0, false).rotation.z = -0.5;
    }
  } else if (type.includes('boar')) {
    addMesh(body, getGeo('e_bcap', () => new THREE.CapsuleGeometry(0.44, 0.64, 6, 10)), matMain, 0, 0.56, 0).rotation.x = Math.PI / 2;
    head = new THREE.Group(); head.position.set(0, 0.58, 0.64); body.add(head);
    addMesh(head, getGeo('e_bhd', () => new THREE.SphereGeometry(0.36, 10, 8)), matMain, 0, 0, 0);
    addMesh(head, getGeo('e_bsn', () => new THREE.CylinderGeometry(0.16, 0.2, 0.22, 8)), stdMat('#fda4af', { rough: 0.7 }), 0, -0.08, 0.32).rotation.x = Math.PI / 2;
    for (const sx of [-1, 1]) addMesh(head, getGeo('e_btusk', () => new THREE.ConeGeometry(0.075, 0.38, 6)), matAcc, sx * 0.24, -0.02, 0.3).rotation.set(0.55, 0, sx * -0.35);
    legL = addMesh(body, getGeo('e_legc', () => new THREE.CapsuleGeometry(0.1, 0.22, 4, 6)), matMain, -0.28, 0.18, 0.34);
    legR = addMesh(body, getGeo('e_legc', () => new THREE.CapsuleGeometry(0.1, 0.22, 4, 6)), matMain, 0.28, 0.18, 0.34);
    legBL = addMesh(body, getGeo('e_legc', () => new THREE.CapsuleGeometry(0.1, 0.22, 4, 6)), matMain, -0.28, 0.18, -0.34);
    legBR = addMesh(body, getGeo('e_legc', () => new THREE.CapsuleGeometry(0.1, 0.22, 4, 6)), matMain, 0.28, 0.18, -0.34);
  } else if (type.includes('wolf') || type.includes('kitsune')) {
    addMesh(body, getGeo('e_wcap', () => new THREE.CapsuleGeometry(0.34, 0.72, 6, 10)), matMain, 0, 0.68, 0).rotation.x = Math.PI / 2;
    head = new THREE.Group(); head.position.set(0, 0.92, 0.65); body.add(head);
    addMesh(head, getGeo('e_whd', () => new THREE.SphereGeometry(0.3, 10, 8)), matMain, 0, 0, 0);
    addMesh(head, getGeo('e_wsn', () => new THREE.ConeGeometry(0.15, 0.38, 6)), matMain, 0, -0.07, 0.31).rotation.x = Math.PI / 2;
    for (const sx of [-1, 1]) {
      addMesh(head, getGeo('e_wear', () => new THREE.ConeGeometry(0.1, 0.28, 5)), matAcc, sx * 0.17, 0.32, -0.05);
      addMesh(head, getGeo('e_wey', () => new THREE.SphereGeometry(0.055, 6, 6)), basicMat(acc), sx * 0.13, 0.04, 0.25, false);
    }
    legL = addMesh(body, getGeo('e_wlegc', () => new THREE.CapsuleGeometry(0.085, 0.34, 4, 6)), matMain, -0.2, 0.24, 0.38);
    legR = addMesh(body, getGeo('e_wlegc', () => new THREE.CapsuleGeometry(0.085, 0.34, 4, 6)), matMain, 0.2, 0.24, 0.38);
    legBL = addMesh(body, getGeo('e_wlegc', () => new THREE.CapsuleGeometry(0.085, 0.34, 4, 6)), matMain, -0.2, 0.24, -0.38);
    legBR = addMesh(body, getGeo('e_wlegc', () => new THREE.CapsuleGeometry(0.085, 0.34, 4, 6)), matMain, 0.2, 0.24, -0.38);
    tail = new THREE.Group(); tail.position.set(0, 0.85, -0.62); body.add(tail);
    const tailCount = type.includes('kitsune') ? 9 : 1;
    for (let i = 0; i < tailCount; i++) {
      const f = tailCount === 1 ? 0 : (i / (tailCount - 1) - 0.5) * 2;
      const t = addMesh(tail, getGeo('e_kt2', () => new THREE.ConeGeometry(0.14, 1.05, 7)), matAcc, f * 0.42, 0.1 + (1 - Math.abs(f)) * 0.28, -0.16);
      t.rotation.set(-0.68, 0, -f * 0.75);
    }
  } else if (type.includes('crab')) {
    addMesh(body, getGeo('e_crab2', () => new THREE.SphereGeometry(0.66, 12, 10)), matMain, 0, 0.48, 0).scale.set(1.25, 0.56, 0.95);
    armL = new THREE.Group(); armL.position.set(-0.72, 0.48, 0.4); body.add(armL);
    addMesh(armL, getGeo('e_claw2', () => new THREE.SphereGeometry(0.28, 8, 6)), matAcc, -0.1, 0, 0.16).scale.set(0.85, 0.7, 1.4);
    armR = new THREE.Group(); armR.position.set(0.72, 0.48, 0.4); body.add(armR);
    addMesh(armR, getGeo('e_claw2', () => new THREE.SphereGeometry(0.28, 8, 6)), matAcc, 0.1, 0, 0.16).scale.set(0.85, 0.7, 1.4);
    for (const sx of [-1, 1]) addMesh(body, getGeo('e_cey', () => new THREE.SphereGeometry(0.07, 6, 6)), basicMat('#0f172a'), sx * 0.26, 0.86, 0.45, false);
  } else if (type.includes('scorpion')) {
    addMesh(body, getGeo('e_scb2', () => new THREE.CapsuleGeometry(0.32, 0.65, 5, 8)), matMain, 0, 0.34, 0).rotation.x = Math.PI / 2;
    tail = new THREE.Group(); tail.position.set(0, 0.35, -0.45); body.add(tail);
    const scCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.5, -0.47), new THREE.Vector3(0, 0.97, -0.13), new THREE.Vector3(0, 0.89, 0.27)]);
    addMesh(tail, getGeo('e_sct2', () => new THREE.TubeGeometry(scCurve, 10, 0.12, 6, false)), matMain, 0, 0, 0);
    addMesh(tail, getGeo('e_scst', () => new THREE.SphereGeometry(0.14, 8, 6)), matAcc, 0, 0.87, 0.33, false);
  } else if (type.includes('drake') || type.includes('celestial') || type.includes('lv1450') || type.includes('lv1500') || type.includes('lv1550') || type.includes('lv1600')) {
    const dMat = stdMat(col, { rough: 0.42, metal: 0.2, map: getScaleTex(col, acc), texKey: `es_${col}` });
    addMesh(body, getGeo('e_dcap', () => new THREE.CapsuleGeometry(0.45, 0.95, 6, 10)), dMat, 0, 0.95, 0).rotation.x = Math.PI / 2;
    head = new THREE.Group(); head.position.set(0, 1.52, 0.92); body.add(head);
    addMesh(head, getGeo('e_dhd', () => new THREE.SphereGeometry(0.38, 10, 8)), dMat, 0, 0, 0).scale.set(0.92, 0.82, 1.35);
    for (const sx of [-1, 1]) {
      addMesh(head, getGeo('e_dhr', () => new THREE.ConeGeometry(0.08, 0.5, 6)), matAcc, sx * 0.2, 0.38, -0.14).rotation.x = -0.55;
    }
    const dwGeo = makeExtrudeBlade('e_dw2', [[0, 0], [0.7, 0.75], [1.9, 0.8], [1.65, 0.05], [0.95, -0.28], [0, -0.4]], 0.045);
    wingL = new THREE.Group(); wingL.position.set(-0.44, 1.18, 0.1);
    const wl = addMesh(wingL, dwGeo, matAcc, 0, 0, 0); wl.rotation.set(Math.PI / 2, Math.PI, 0); body.add(wingL);
    wingR = new THREE.Group(); wingR.position.set(0.44, 1.18, 0.1);
    const wr = addMesh(wingR, dwGeo, matAcc, 0, 0, 0); wr.rotation.set(Math.PI / 2, 0, 0); body.add(wingR);
    tail = new THREE.Group(); tail.position.set(0, 0.86, -0.65); body.add(tail);
    addMesh(tail, getGeo('e_dt2', () => new THREE.ConeGeometry(0.2, 1.25, 7)), dMat, 0, 0, -0.6).rotation.x = -Math.PI / 2;
  } else if (type.includes('treant')) {
    addMesh(body, getGeo('e_trt2', () => new THREE.CylinderGeometry(0.36, 0.56, 1.48, 8)), matMain, 0, 0.74, 0);
    addMesh(body, getGeo('e_trc2', () => new THREE.DodecahedronGeometry(0.88, 1)), stdMat(acc, { flat: true, rough: 0.78 }), 0, 1.85, 0);
    armL = new THREE.Group(); armL.position.set(-0.56, 1.42, 0); body.add(armL);
    addMesh(armL, getGeo('e_trc3', () => new THREE.DodecahedronGeometry(0.55, 1)), stdMat(acc, { flat: true, rough: 0.78 }), -0.18, 0.12, -0.1);
    armR = new THREE.Group(); armR.position.set(0.56, 1.42, 0); body.add(armR);
    addMesh(armR, getGeo('e_trc3', () => new THREE.DodecahedronGeometry(0.55, 1)), stdMat(acc, { flat: true, rough: 0.78 }), 0.18, 0.12, 0.1);
    for (const sx of [-0.18, 0.18]) addMesh(body, getGeo('e_tey', () => new THREE.SphereGeometry(0.08, 6, 6)), basicMat('#fde047'), sx, 1.05, 0.44, false);
  } else if (type === 'boss_barong') {
    addMesh(body, getGeo('bb_b', () => new THREE.CapsuleGeometry(0.58, 0.95, 6, 12)), stdMat('#7f1d1d', { rough: 0.5 }), 0, 0.82, 0).rotation.x = Math.PI / 2;
    head = new THREE.Group(); head.position.set(0, 1.22, 0.85); body.add(head);
    addMesh(head, getGeo('bb_h', () => new THREE.SphereGeometry(0.54, 12, 10)), stdMat('#991b1b', { rough: 0.45 }), 0, 0, 0);
    addMesh(head, getGeo('bb_cr1', () => new THREE.ConeGeometry(0.56, 0.92, 8)), goldMat, 0, 0.8, -0.03);
    addMesh(head, getGeo('bb_mn', () => new THREE.TorusGeometry(0.56, 0.18, 8, 14)), goldMat, 0, 0, -0.17);
    for (const sx of [-0.22, 0.22]) addMesh(head, getGeo('bb_ey', () => new THREE.SphereGeometry(0.11, 8, 6)), basicMat('#fef08a'), sx, 0.06, 0.47, false);
    legL = addMesh(body, getGeo('e_legc', () => new THREE.CapsuleGeometry(0.1, 0.22, 4, 6)), goldMat, -0.34, 0.22, 0.42);
    legR = addMesh(body, getGeo('e_legc', () => new THREE.CapsuleGeometry(0.1, 0.22, 4, 6)), goldMat, 0.34, 0.22, 0.42);
    legBL = addMesh(body, getGeo('e_legc', () => new THREE.CapsuleGeometry(0.1, 0.22, 4, 6)), goldMat, -0.34, 0.22, -0.42);
    legBR = addMesh(body, getGeo('e_legc', () => new THREE.CapsuleGeometry(0.1, 0.22, 4, 6)), goldMat, 0.34, 0.22, -0.42);
  } else if (type === 'boss_crystal_archon') {
    addMesh(body, getGeo('ca_b', () => new THREE.OctahedronGeometry(0.76, 0)), matMain, 0, 1.45, 0).scale.set(0.9, 1.45, 0.7);
    head = new THREE.Group(); head.position.set(0, 2.52, 0); body.add(head);
    addMesh(head, getGeo('ca_h', () => new THREE.OctahedronGeometry(0.42, 0)), matAcc, 0, 0, 0);
    const orbit = new THREE.Group(); orbit.position.y = 1.65;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addMesh(orbit, getGeo('ca_sh', () => new THREE.OctahedronGeometry(0.24, 0)), matAcc, Math.cos(a) * 1.45, Math.sin(i) * 0.25, Math.sin(a) * 1.45, false).scale.set(0.65, 1.5, 0.65);
    }
    body.add(orbit); extraSpin = orbit;
  } else {
    // Sculpted Armored Titan / Shogun / Sovereign / Galaxy Emperor / Golem with rigged arms & legs!
    const torsoH = isBoss ? 1.35 : 1.0;
    addMesh(body, getGeo('e_gt2', () => new THREE.CylinderGeometry(0.52, 0.38, torsoH, 10)), matMain, 0, torsoH * 0.55 + 0.42, 0);
    head = new THREE.Group(); head.position.set(0, torsoH + 0.72, 0.02); body.add(head);
    addMesh(head, getGeo('e_gh2', () => new THREE.SphereGeometry(0.36, 12, 10)), matMain, 0, 0, 0);
    for (const sx of [-1, 1]) addMesh(head, getGeo('e_gey', () => new THREE.SphereGeometry(0.065, 6, 6)), basicMat(acc), sx * 0.14, 0.02, 0.32, false);
    if (type.includes('shogun') || type.includes('rangda') || type.includes('lv1400') || type.includes('lv1200')) {
      for (const sx of [-1, 1]) addMesh(head, getGeo('e_bhrn', () => new THREE.ConeGeometry(0.1, 0.58, 6)), goldMat, sx * 0.26, 0.43, -0.02).rotation.z = sx * -0.45;
    }
    addMesh(body, getGeo('e_gc2', () => new THREE.OctahedronGeometry(0.2, 0)), matAcc, 0, torsoH * 0.62 + 0.44, 0.44, false);
    // Rigged shoulder pivots for arm swing, melee slam & raised-arm skill cast!
    armL = new THREE.Group(); armL.position.set(-0.66, torsoH + 0.34, 0); body.add(armL);
    addMesh(armL, getGeo('e_gpa', () => new THREE.SphereGeometry(0.28, 8, 6)), matAcc, 0, 0, 0);
    addMesh(armL, getGeo('e_gar', () => new THREE.CapsuleGeometry(0.15, 0.62, 4, 8)), matMain, -0.02, -0.46, 0);
    armR = new THREE.Group(); armR.position.set(0.66, torsoH + 0.34, 0); body.add(armR);
    addMesh(armR, getGeo('e_gpa', () => new THREE.SphereGeometry(0.28, 8, 6)), matAcc, 0, 0, 0);
    addMesh(armR, getGeo('e_gar', () => new THREE.CapsuleGeometry(0.15, 0.62, 4, 8)), matMain, 0.02, -0.46, 0);
    if (isBoss) {
      // Boss greatsword/halberd held in right hand for unmistakable menacing silhouette & swing!
      addMesh(armR, getGeo('e_bsw', () => new THREE.BoxGeometry(0.12, 1.45, 0.22)), matAcc, 0.04, -0.95, 0.48, false).rotation.x = Math.PI * 0.38;
    }
    // Rigged hip pivots for natural walking stride!
    legL = new THREE.Group(); legL.position.set(-0.25, 0.62, 0); body.add(legL);
    addMesh(legL, getGeo('e_gle', () => new THREE.CapsuleGeometry(0.16, 0.46, 4, 8)), matMain, 0, -0.28, 0);
    legR = new THREE.Group(); legR.position.set(0.25, 0.62, 0); body.add(legR);
    addMesh(legR, getGeo('e_gle', () => new THREE.CapsuleGeometry(0.16, 0.46, 4, 8)), matMain, 0, -0.28, 0);
  }

  if (isBoss) {
    ring = new THREE.Mesh(getGeo('boss_ring2', () => new THREE.TorusGeometry(1.58, 0.075, 8, 30)), basicMat(acc, { trans: true, op: 0.8 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.08;
    g.add(ring);
    if (!extraSpin) {
      const halo = new THREE.Mesh(getGeo('boss_halo', () => new THREE.TorusGeometry(0.62, 0.06, 6, 20)), goldMat);
      halo.rotation.x = Math.PI / 2; halo.position.y = 2.68;
      body.add(halo); extraSpin = halo;
    }
  }

  const eBlob = new THREE.Mesh(
    getGeo('blob_sh', () => new THREE.CircleGeometry(0.62, 12)),
    basicMat('#060912', { trans: true, op: 0.44, depthWrite: false })
  );
  eBlob.rotation.x = -Math.PI / 2;
  eBlob.position.y = 0.04;
  eBlob.scale.setScalar(Math.max(0.85, baseScale * 1.15));
  g.add(eBlob);

  body.scale.setScalar(baseScale);
  if (ring) ring.scale.setScalar(Math.max(1, baseScale * 0.68));
  return { group: g, body, wingL, wingR, ring, extraSpin, armL, armR, legL, legR, legBL, legBR, head, tail, isSlime, baseScale };
}

/* =========================================================
   SCULPTED ICONIC LANDMARKS (Reference Sheet 4)
   ========================================================= */
export function createLandmarkModel(p) {
  const g = new THREE.Group();
  const t = p.type;
  const stoneMat = stdMat('#8a837b', { rough: 0.85, map: getStoneTex('#8a837b', '#57534e'), texKey: 'st_g' });
  const darkStone = stdMat('#57534e', { rough: 0.88, map: getStoneTex('#57534e', '#292524'), texKey: 'st_d' });
  const goldMat = stdMat('#eab308', { metal: 0.74, rough: 0.26, emissive: '#ca8a04', emInt: 0.22 });

  if (t === 'candi_bentar') {
    // Authentic stepped Balinese Split Gate with ornate gold trim & stone steps (Sheet 4)
    addMesh(g, getGeo('cb_stp', () => new THREE.BoxGeometry(5.2, 0.24, 2.2)), darkStone, 0, 0.12, 0, false);
    for (const side of [-1, 1]) {
      addMesh(g, getGeo('cb_bs', () => new THREE.BoxGeometry(1.5, 0.75, 1.5)), stoneMat, side * 1.72, 0.52, 0);
      addMesh(g, getGeo('cb_t1', () => new THREE.BoxGeometry(1.24, 1.25, 1.24)), stoneMat, side * 1.62, 1.5, 0);
      addMesh(g, getGeo('cb_g1', () => new THREE.BoxGeometry(1.3, 0.16, 1.3)), goldMat, side * 1.62, 2.18, 0);
      addMesh(g, getGeo('cb_t2', () => new THREE.BoxGeometry(1.0, 1.15, 1.0)), stoneMat, side * 1.52, 2.82, 0);
      addMesh(g, getGeo('cb_g2', () => new THREE.BoxGeometry(1.06, 0.14, 1.06)), goldMat, side * 1.52, 3.45, 0);
      addMesh(g, getGeo('cb_t3', () => new THREE.BoxGeometry(0.72, 0.9, 0.72)), stoneMat, side * 1.44, 3.96, 0);
      addMesh(g, getGeo('cb_cap', () => new THREE.ConeGeometry(0.46, 0.92, 4)), darkStone, side * 1.38, 4.82, 0).rotation.y = Math.PI / 4;
      addMesh(g, getGeo('cb_fin', () => new THREE.OctahedronGeometry(0.14, 0)), goldMat, side * 1.38, 5.34, 0, false);
    }
  } else if (t === 'pura_meru') {
    // Multi-tiered Balinese Pura Meru pagoda with carved plinth, crimson shrine & golden mustaka (Sheet 4)
    const tiers = p.tiers || 5;
    const roofMat = stdMat('#292524', { rough: 0.9, flat: true });
    addMesh(g, getGeo('pm_b1', () => new THREE.BoxGeometry(4.5, 0.52, 4.5)), darkStone, 0, 0.26, 0);
    addMesh(g, getGeo('pm_b2', () => new THREE.BoxGeometry(3.75, 0.54, 3.75)), stoneMat, 0, 0.78, 0);
    addMesh(g, getGeo('pm_trm', () => new THREE.BoxGeometry(3.85, 0.12, 3.85)), goldMat, 0, 1.08, 0);
    addMesh(g, getGeo('pm_bd', () => new THREE.BoxGeometry(2.35, 1.25, 2.35)), stdMat('#991b1b', { rough: 0.68 }), 0, 1.72, 0);
    addMesh(g, getGeo('pm_dr', () => new THREE.BoxGeometry(0.72, 1.0, 0.14)), goldMat, 0, 1.62, 1.18);
    for (let i = 0; i < tiers; i++) {
      const s = 1 - i * 0.115;
      const y = 2.58 + i * 0.68;
      const r = addMesh(g, getGeo(`pm_rf_${i}`, () => new THREE.ConeGeometry(2.65 * s, 0.74, 4)), roofMat, 0, y, 0);
      r.rotation.y = Math.PI / 4;
      const edge = addMesh(g, getGeo(`pm_re_${i}`, () => new THREE.BoxGeometry(3.3 * s, 0.08, 3.3 * s)), goldMat, 0, y - 0.34, 0, false);
      edge.scale.setScalar(0.95);
    }
    addMesh(g, getGeo('pm_sp2', () => new THREE.ConeGeometry(0.22, 1.05, 6)), goldMat, 0, 2.75 + tiers * 0.68, 0);
  } else if (t === 'bale_bengong') {
    const wd = stdMat('#78350f', { map: getWoodPlankTex('#8c5327', '#522c10'), texKey: 'plk_b', rough: 0.8 });
    addMesh(g, getGeo('bb_st', () => new THREE.BoxGeometry(3.05, 0.45, 3.05)), stoneMat, 0, 0.22, 0);
    addMesh(g, getGeo('bb_fl2', () => new THREE.BoxGeometry(2.65, 0.22, 2.65)), wd, 0, 0.56, 0);
    // Wooden deck railing
    addMesh(g, getGeo('bb_rl1', () => new THREE.BoxGeometry(2.4, 0.12, 0.1)), wd, 0, 1.02, -1.12);
    addMesh(g, getGeo('bb_rl2', () => new THREE.BoxGeometry(0.1, 0.12, 2.4)), wd, -1.12, 1.02, 0);
    addMesh(g, getGeo('bb_rl2', () => new THREE.BoxGeometry(0.1, 0.12, 2.4)), wd, 1.12, 1.02, 0);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([x,z]) => {
      addMesh(g, getGeo('bb_p2', () => new THREE.CylinderGeometry(0.095, 0.12, 1.9, 8)), wd, x * 1.08, 1.55, z * 1.08);
      addMesh(g, getGeo('bb_pb', () => new THREE.BoxGeometry(0.28, 0.24, 0.28)), darkStone, x * 1.08, 0.72, z * 1.08);
    });
    const rf = addMesh(g, getGeo('bb_rf2', () => new THREE.ConeGeometry(2.55, 1.32, 4)), stdMat('#c2410c', { map: getRoofTex('#c2410c', '#7c2d12'), texKey: 'rf_bale', rough: 0.8 }), 0, 3.05, 0);
    rf.rotation.y = Math.PI / 4;
    addMesh(g, getGeo('bb_fn', () => new THREE.ConeGeometry(0.14, 0.45, 6)), goldMat, 0, 3.85, 0);
  } else if (t === 'barong_statue') {
    addMesh(g, getGeo('bs_p2', () => new THREE.BoxGeometry(1.45, 0.55, 1.45)), darkStone, 0, 0.28, 0);
    addMesh(g, getGeo('bs_lot', () => new THREE.CylinderGeometry(0.66, 0.78, 0.22, 8)), stoneMat, 0, 0.66, 0);
    addMesh(g, getGeo('bs_bd2', () => new THREE.CapsuleGeometry(0.42, 0.55, 5, 8)), stoneMat, 0, 1.12, -0.08).rotation.x = 0.35;
    addMesh(g, getGeo('bs_hd2', () => new THREE.SphereGeometry(0.45, 10, 8)), stoneMat, 0, 1.52, 0.24);
    addMesh(g, getGeo('bs_mn', () => new THREE.TorusGeometry(0.46, 0.14, 6, 12)), stoneMat, 0, 1.5, 0.12);
    addMesh(g, getGeo('bs_cr2', () => new THREE.ConeGeometry(0.36, 0.65, 6)), goldMat, 0, 2.15, 0.2);
  } else if (t === 'bali_umbrella') {
    addMesh(g, getGeo('bu_bs', () => new THREE.CylinderGeometry(0.24, 0.32, 0.22, 8)), stoneMat, 0, 0.11, 0);
    addMesh(g, getGeo('bu_p2', () => new THREE.CylinderGeometry(0.05, 0.065, 2.65, 6)), stdMat('#78350f'), 0, 1.42, 0);
    addMesh(g, getGeo('bu_c2', () => new THREE.ConeGeometry(1.02, 0.44, 12)), stdMat(p.col || '#fef3c7', { rough: 0.58 }), 0, 2.66, 0);
    addMesh(g, getGeo('bu_tr', () => new THREE.TorusGeometry(0.98, 0.05, 6, 16)), goldMat, 0, 2.45, 0).rotation.x = Math.PI / 2;
    addMesh(g, getGeo('bu_sp', () => new THREE.ConeGeometry(0.1, 0.32, 6)), goldMat, 0, 3.0, 0);
  } else if (t === 'bali_lamp' || t === 'toro_lamp') {
    // Mossy Japanese Toro / Balinese Stone Lantern (Sheet 4)
    addMesh(g, getGeo('lm_bs', () => new THREE.CylinderGeometry(0.44, 0.54, 0.26, 6)), darkStone, 0, 0.13, 0);
    addMesh(g, getGeo('lm_p2', () => new THREE.CylinderGeometry(0.22, 0.3, 1.05, 6)), stoneMat, 0, 0.78, 0);
    addMesh(g, getGeo('lm_md', () => new THREE.CylinderGeometry(0.46, 0.34, 0.18, 6)), stoneMat, 0, 1.35, 0);
    addMesh(g, getGeo('lm_g2', () => new THREE.CylinderGeometry(0.28, 0.28, 0.42, 6)), stdMat('#fde047', { emissive: '#f59e0b', emInt: 1.4 }), 0, 1.64, 0, false);
    addMesh(g, getGeo('lm_r2', () => new THREE.ConeGeometry(0.64, 0.42, 6)), darkStone, 0, 2.02, 0);
    addMesh(g, getGeo('lm_top', () => new THREE.SphereGeometry(0.11, 8, 6)), stoneMat, 0, 2.28, 0);
  } else if (t === 'torii_gate') {
    // Authentic Curved Japanese Torii Gate with stone bases & plaque (Sheet 4)
    const red = stdMat('#dc2626', { rough: 0.48 });
    const blk = stdMat('#1c1917', { rough: 0.78 });
    for (const sx of [-1.48, 1.48]) {
      addMesh(g, getGeo('tg_bs', () => new THREE.CylinderGeometry(0.28, 0.34, 0.52, 10)), blk, sx, 0.26, 0);
      addMesh(g, getGeo('tg_p2', () => new THREE.CylinderGeometry(0.18, 0.22, 3.6, 10)), red, sx, 2.12, 0);
    }
    addMesh(g, getGeo('tg_b12', () => new THREE.BoxGeometry(3.85, 0.26, 0.26)), red, 0, 3.12, 0);
    addMesh(g, getGeo('tg_plq', () => new THREE.BoxGeometry(0.46, 0.62, 0.16)), blk, 0, 3.45, 0);
    addMesh(g, getGeo('tg_pgl', () => new THREE.BoxGeometry(0.28, 0.42, 0.18)), goldMat, 0, 3.45, 0, false);
    // Curved upturned kasagi beam
    const kasagi = makeExtrudeBlade('tg_kas', [[-2.48, 0.18], [-1.6, -0.04], [0, -0.08], [1.6, -0.04], [2.48, 0.18], [2.36, 0.42], [1.5, 0.2], [0, 0.16], [-1.5, 0.2], [-2.36, 0.42]], 0.46);
    addMesh(g, kasagi, blk, 0, 3.82, 0);
    addMesh(g, getGeo('tg_sub', () => new THREE.BoxGeometry(4.35, 0.22, 0.36)), red, 0, 3.74, 0);
  } else if (t === 'rune_stone' || t === 'ruin' || t === 'sea_pillar') {
    const col = t === 'sea_pillar' ? '#0e7490' : '#78716c';
    const glow = t === 'sea_pillar' ? '#22d3ee' : '#38bdf8';
    const mat = t === 'ruin' ? stoneMat : stdMat(col, { map: getRuneTex(col, glow), texKey: `rn_${t}`, rough: 0.78, emissive: glow, emInt: 0.18 });
    addMesh(g, getGeo('rs_bs', () => new THREE.CylinderGeometry(0.68, 0.82, 0.3, 8)), darkStone, 0, 0.15, 0);
    addMesh(g, getGeo('rs_b2', () => new THREE.CylinderGeometry(0.4, 0.56, 2.55, 7)), mat, 0, 1.5, 0);
    if (t === 'sea_pillar') {
      addMesh(g, getGeo('sp_cap', () => new THREE.BoxGeometry(1.12, 0.34, 1.12)), stdMat('#155e75', { rough: 0.72 }), 0, 2.86, 0);
      addMesh(g, getGeo('sp_rg', () => new THREE.TorusGeometry(0.49, 0.06, 6, 14)), stdMat('#22d3ee', { emissive: '#22d3ee', emInt: 1.3 }), 0, 1.65, 0, false).rotation.x = Math.PI / 2;
    } else if (t === 'rune_stone') {
      addMesh(g, getGeo('rs_g2', () => new THREE.OctahedronGeometry(0.28, 0)), stdMat(glow, { emissive: glow, emInt: 1.35 }), 0, 2.98, 0, false);
    }
  } else if (t === 'mini_planet') {
    // Cratered floating ringed mini-planet (Sheet 4)
    const col = p.col || '#c084fc';
    const sph = addMesh(g, getGeo('mp_s2', () => new THREE.SphereGeometry(0.95, 16, 12)), stdMat(col, { map: getCraterTex(col), texKey: `cr_${col}`, emissive: col, emInt: 0.32, rough: 0.5 }), 0, 2.35, 0);
    const rg = new THREE.Mesh(getGeo('mp_r2', () => new THREE.TorusGeometry(1.56, 0.1, 6, 28)), basicMat('#fde047', { trans: true, op: 0.78 }));
    rg.position.set(0, 2.35, 0); rg.rotation.set(1.18, 0.38, 0);
    const rg2 = new THREE.Mesh(getGeo('mp_r3', () => new THREE.TorusGeometry(1.88, 0.05, 5, 24)), basicMat('#e2e8f0', { trans: true, op: 0.48 }));
    rg2.position.set(0, 2.35, 0); rg2.rotation.set(1.18, 0.38, 0);
    g.add(rg, rg2); g.userData.ring = rg; g.userData.float = sph;
  } else if (t === 'dragon_gate') {
    // Grand Crimson-Gold Dragon Palace Gate with swept curved roof (Sheet 4)
    const red = stdMat('#b91c1c', { rough: 0.48 });
    for (const sx of [-2.05, 2.05]) {
      addMesh(g, getGeo('dg_bs', () => new THREE.BoxGeometry(0.95, 0.55, 0.95)), stoneMat, sx, 0.28, 0);
      addMesh(g, getGeo('dg_p2', () => new THREE.CylinderGeometry(0.32, 0.36, 4.4, 10)), red, sx, 2.55, 0);
    }
    addMesh(g, getGeo('dg_b2', () => new THREE.BoxGeometry(5.5, 0.56, 0.95)), goldMat, 0, 4.55, 0);
    const roof = makeExtrudeBlade('dg_rf', [[-3.4, 0.25], [-2.0, -0.05], [0, 1.35], [2.0, -0.05], [3.4, 0.25], [2.7, -0.35], [-2.7, -0.35]], 1.5);
    addMesh(g, roof, red, 0, 5.1, 0);
    addMesh(g, getGeo('dg_rdg', () => new THREE.BoxGeometry(3.8, 0.22, 0.24)), goldMat, 0, 6.45, 0);
  } else if (t === 'dragon_pillar') {
    addMesh(g, getGeo('dp_bs', () => new THREE.BoxGeometry(1.25, 0.45, 1.25)), darkStone, 0, 0.22, 0);
    addMesh(g, getGeo('dp_b2', () => new THREE.CylinderGeometry(0.38, 0.5, 3.7, 10)), stdMat('#b45309', { metal: 0.62, rough: 0.3 }), 0, 2.1, 0);
    addMesh(g, getGeo('dp_g2', () => new THREE.TorusGeometry(0.48, 0.09, 6, 14)), goldMat, 0, 3.1, 0).rotation.x = Math.PI / 2;
    addMesh(g, getGeo('dp_orb_pil', () => new THREE.SphereGeometry(0.34, 10, 8)), stdMat('#f97316', { emissive: '#f97316', emInt: 1.2 }), 0, 4.25, 0, false);
  } else if (t === 'dragon_brazier') {
    addMesh(g, getGeo('db_pd', () => new THREE.BoxGeometry(1.15, 0.58, 1.15)), darkStone, 0, 0.29, 0);
    addMesh(g, getGeo('db_b2', () => new THREE.CylinderGeometry(0.68, 0.44, 0.72, 8)), goldMat, 0, 0.92, 0);
    addMesh(g, getGeo('db_f2', () => new THREE.ConeGeometry(0.42, 1.12, 7)), stdMat('#f97316', { emissive: '#f97316', emInt: 1.65 }), 0, 1.72, 0, false);
    addMesh(g, getGeo('db_f3', () => new THREE.ConeGeometry(0.24, 0.78, 6)), stdMat('#fde047', { emissive: '#fde047', emInt: 1.8 }), 0, 1.58, 0, false);
  } else if (t === 'market_stall') {
    // Cozy Village Market Stall with striped awning, wooden counter & goods
    const wd = stdMat('#8c5327', { map: getWoodPlankTex('#8c5327', '#522c10'), texKey: 'plk_ms', rough: 0.82 });
    const awning = stdMat(p.col || '#dc2626', { rough: 0.65 });
    const cream = stdMat('#fef3c7', { rough: 0.72 });
    addMesh(g, getGeo('ms_cnt', () => new THREE.BoxGeometry(2.6, 0.95, 1.1)), wd, 0, 0.48, 0);
    for (const sx of [-1.2, 1.2]) {
      addMesh(g, getGeo('ms_p1', () => new THREE.CylinderGeometry(0.08, 0.09, 2.55, 6)), wd, sx, 1.28, -0.46);
      addMesh(g, getGeo('ms_p2', () => new THREE.CylinderGeometry(0.08, 0.09, 2.25, 6)), wd, sx, 1.12, 0.46);
    }
    const roof = addMesh(g, getGeo('ms_rf', () => new THREE.BoxGeometry(2.9, 0.14, 1.65)), awning, 0, 2.42, 0);
    roof.rotation.x = 0.22;
    addMesh(g, getGeo('ms_st', () => new THREE.BoxGeometry(2.92, 0.16, 0.34)), cream, 0, 2.44, 0.02).rotation.x = 0.22;
    // Crates & fruits on counter
    addMesh(g, getGeo('ms_b1', () => new THREE.BoxGeometry(0.6, 0.36, 0.52)), wd, -0.7, 1.12, 0.06);
    addMesh(g, getGeo('ms_fr', () => new THREE.SphereGeometry(0.14, 7, 6)), stdMat('#ef4444'), -0.82, 1.36, 0.08, false);
    addMesh(g, getGeo('ms_fr', () => new THREE.SphereGeometry(0.14, 7, 6)), stdMat('#facc15'), -0.58, 1.36, 0.04, false);
    addMesh(g, getGeo('ms_pot', () => new THREE.CylinderGeometry(0.12, 0.16, 0.36, 8)), stdMat('#22c55e', { emissive: '#16a34a', emInt: 0.5 }), 0.62, 1.14, 0.08, false);
  } else if (t === 'penjor') {
    // Iconic Balinese curving ceremonial bamboo Penjor with golden janur & hanging sampian
    const bamMat = stdMat('#ca8a04', { rough: 0.65 });
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.08, 1.7, 0),
      new THREE.Vector3(0.45, 3.3, 0), new THREE.Vector3(1.25, 4.35, 0),
      new THREE.Vector3(1.85, 4.05, 0),
    ]);
    addMesh(g, getGeo('pj_pl', () => new THREE.TubeGeometry(curve, 14, 0.07, 6, false)), bamMat, 0, 0, 0);
    addMesh(g, getGeo('pj_bs', () => new THREE.BoxGeometry(0.65, 0.42, 0.65)), stoneMat, 0, 0.21, 0);
    addMesh(g, getGeo('pj_jn', () => new THREE.ConeGeometry(0.28, 1.15, 6)), stdMat('#fef08a', { emissive: '#eab308', emInt: 0.35 }), 1.85, 3.35, 0, false);
    addMesh(g, getGeo('pj_ac', () => new THREE.BoxGeometry(0.42, 0.42, 0.42)), stdMat('#dc2626'), 0.22, 1.65, 0);
  } else if (t === 'wooden_boat') {
    // Tropical Balinese Jukung Outrigger Boat resting on sandy shore
    const hull = stdMat('#92400e', { map: getWoodPlankTex('#92400e', '#522c10'), texKey: 'plk_bt', rough: 0.78 });
    const trim = stdMat('#0ea5e9', { rough: 0.5 });
    const bam = stdMat('#eab308', { rough: 0.7 });
    const body = addMesh(g, getGeo('bt_h', () => new THREE.CapsuleGeometry(0.46, 2.2, 6, 10)), hull, 0, 0.36, 0);
    body.rotation.x = Math.PI / 2; body.scale.set(1.0, 1.0, 0.62);
    addMesh(g, getGeo('bt_tr', () => new THREE.BoxGeometry(0.95, 0.14, 2.3)), trim, 0, 0.52, 0);
    // Outrigger crossbars & side floats
    for (const sz of [-0.65, 0.65]) addMesh(g, getGeo('bt_cb', () => new THREE.CylinderGeometry(0.04, 0.04, 2.75, 6)), bam, 0, 0.58, sz).rotation.z = Math.PI / 2;
    for (const sx of [-1.32, 1.32]) addMesh(g, getGeo('bt_fl', () => new THREE.CapsuleGeometry(0.08, 1.85, 4, 6)), bam, sx, 0.2, 0).rotation.x = Math.PI / 2;
    // Mast & folded sail
    addMesh(g, getGeo('bt_ms', () => new THREE.CylinderGeometry(0.045, 0.06, 2.35, 6)), hull, 0, 1.45, 0.2);
    const sail = addMesh(g, getGeo('bt_sl', () => new THREE.ConeGeometry(0.75, 1.8, 3)), stdMat('#fef3c7', { side: THREE.DoubleSide }), 0, 1.65, -0.1);
    sail.scale.set(0.25, 1, 1);
  } else if (t === 'snowman') {
    // Cheerful Tundra Snowman with scarf & carrot nose
    const snw = stdMat('#f0f9ff', { rough: 0.72 });
    const coal = stdMat('#1e293b', { rough: 0.9 });
    addMesh(g, getGeo('sn_b1', () => new THREE.SphereGeometry(0.68, 12, 10)), snw, 0, 0.55, 0);
    addMesh(g, getGeo('sn_b2', () => new THREE.SphereGeometry(0.48, 12, 10)), snw, 0, 1.38, 0);
    addMesh(g, getGeo('sn_b3', () => new THREE.SphereGeometry(0.34, 12, 10)), snw, 0, 2.02, 0);
    addMesh(g, getGeo('sn_sc', () => new THREE.TorusGeometry(0.33, 0.08, 6, 14)), stdMat('#dc2626'), 0, 1.74, 0).rotation.x = Math.PI / 2;
    addMesh(g, getGeo('sn_ns', () => new THREE.ConeGeometry(0.07, 0.34, 6)), stdMat('#f97316'), 0, 2.02, 0.42).rotation.x = Math.PI / 2;
    addMesh(g, getGeo('sn_ht', () => new THREE.CylinderGeometry(0.26, 0.28, 0.38, 10)), coal, 0, 2.44, 0);
    addMesh(g, getGeo('sn_br', () => new THREE.CylinderGeometry(0.42, 0.42, 0.06, 10)), coal, 0, 2.26, 0);
    for (const sx of [-0.12, 0.12]) addMesh(g, getGeo('sn_ey', () => new THREE.SphereGeometry(0.045, 6, 5)), coal, sx, 2.1, 0.3, false);
  } else if (t === 'astral_monolith') {
    // Levitating cracked Astral obelisk + orbiting violet shard
    const obMat = stdMat('#312e81', { map: getRuneTex('#312e81', '#c084fc'), texKey: 'rn_ast', emissive: '#7c3aed', emInt: 0.35, rough: 0.55 });
    addMesh(g, getGeo('am_bs', () => new THREE.CylinderGeometry(0.82, 1.0, 0.42, 6)), darkStone, 0, 0.21, 0);
    const body = addMesh(g, getGeo('am_ob', () => new THREE.CylinderGeometry(0.22, 0.54, 2.9, 6)), obMat, 0, 2.15, 0);
    const rg = new THREE.Mesh(getGeo('am_rg', () => new THREE.TorusGeometry(0.92, 0.055, 6, 20)), basicMat('#c084fc', { trans: true, op: 0.8 }));
    rg.position.set(0, 2.15, 0); rg.rotation.set(1.1, 0.4, 0);
    g.add(rg); g.userData.ring = rg; g.userData.float = body;
  } else if (t === 'obelisk_mini') {
    // Ancient Desert Sandstone Mini-Obelisk with golden capstone
    const sandSt = stdMat('#d6b278', { map: getStoneTex('#d6b278', '#a3804c'), texKey: 'st_snd', rough: 0.84 });
    addMesh(g, getGeo('ob_bs', () => new THREE.BoxGeometry(1.35, 0.45, 1.35)), sandSt, 0, 0.22, 0);
    addMesh(g, getGeo('ob_bd', () => new THREE.CylinderGeometry(0.32, 0.54, 2.85, 4)), sandSt, 0, 1.85, 0).rotation.y = Math.PI / 4;
    addMesh(g, getGeo('ob_tp', () => new THREE.ConeGeometry(0.32, 0.62, 4)), goldMat, 0, 3.58, 0).rotation.y = Math.PI / 4;
  } else if (t === 'cosmic_ring') {
    // Floating Galaxy Portal Energy Ring
    addMesh(g, getGeo('cr_pd', () => new THREE.CylinderGeometry(0.9, 1.1, 0.32, 8)), stdMat('#1e1b4b', { metal: 0.6, rough: 0.35 }), 0, 0.16, 0);
    const rg = new THREE.Mesh(getGeo('cr_rg1', () => new THREE.TorusGeometry(1.35, 0.1, 8, 28)), stdMat('#e879f9', { emissive: '#d946ef', emInt: 1.35 }));
    rg.position.set(0, 2.05, 0);
    const rg2 = new THREE.Mesh(getGeo('cr_rg2', () => new THREE.TorusGeometry(0.95, 0.06, 6, 24)), basicMat('#38bdf8', { trans: true, op: 0.85 }));
    rg2.position.set(0, 2.05, 0); rg2.rotation.y = 0.6;
    g.add(rg, rg2); g.userData.ring = rg2;
  } else if (t === 'willow_stump') {
    // Twisted Swamp Dead Tree / Gnarled Roots with toxic moss
    const dkWood = stdMat('#3b2f2f', { map: getBarkTex('#3b2f2f', '#1c1515'), texKey: 'bk_swp', rough: 0.9 });
    addMesh(g, getGeo('ws_tr', () => new THREE.CylinderGeometry(0.36, 0.72, 1.85, 7)), dkWood, 0, 0.92, 0);
    addMesh(g, getGeo('ws_b1', () => new THREE.CapsuleGeometry(0.14, 1.15, 4, 6)), dkWood, 0.48, 1.85, 0.18).rotation.z = -0.78;
    addMesh(g, getGeo('ws_b2', () => new THREE.CapsuleGeometry(0.12, 0.95, 4, 6)), dkWood, -0.42, 1.65, -0.16).rotation.z = 0.82;
    addMesh(g, getGeo('ws_ms', () => new THREE.DodecahedronGeometry(0.45, 0)), stdMat('#65a30d', { flat: true, emissive: '#4d7c0f', emInt: 0.3 }), 0.22, 1.45, 0.32);
  } else if (t === 'waterwheel') {
    // Rustic Village Riverside Spinning Waterwheel Mill + Foam Splash!
    const wd = stdMat('#78350f', { map: getWoodPlankTex('#8c5327', '#4e290e'), texKey: 'plk_ww', rough: 0.8 });
    const rf = stdMat('#9a3412', { map: getRoofTex('#9a3412', '#5c1d0a'), texKey: 'rf_ww', rough: 0.82 });
    addMesh(g, getGeo('ww_bs', () => new THREE.BoxGeometry(2.6, 0.72, 2.4)), darkStone, 0, 0.36, 0);
    addMesh(g, getGeo('ww_bd', () => new THREE.BoxGeometry(2.35, 2.15, 2.1)), wd, 0, 1.75, 0);
    addMesh(g, getGeo('ww_rf', () => new THREE.ConeGeometry(2.1, 1.25, 4)), rf, 0, 3.42, 0).rotation.y = Math.PI / 4;
    addMesh(g, getGeo('ww_wn', () => new THREE.BoxGeometry(0.55, 0.55, 0.12)), stdMat('#fde68a', { emissive: '#f59e0b', emInt: 1.2 }), 0, 1.85, 1.08, false);
    const gl = createGlowSprite('#fbbf24', 2.2, 0.45); gl.position.set(0, 1.85, 1.2); g.add(gl);
    // Wooden waterwheel axle + giant spoked rotating wheel
    addMesh(g, getGeo('ww_ax', () => new THREE.CylinderGeometry(0.14, 0.14, 1.2, 8)), wd, 1.38, 1.25, 0).rotation.z = Math.PI / 2;
    const wheel = new THREE.Group();
    wheel.position.set(1.62, 1.25, 0);
    const rim = addMesh(wheel, getGeo('ww_rm', () => new THREE.TorusGeometry(1.18, 0.12, 6, 16)), wd, 0, 0, 0);
    rim.rotation.y = Math.PI / 2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const sp = addMesh(wheel, getGeo('ww_sp', () => new THREE.BoxGeometry(0.1, 2.25, 0.12)), wd, 0, 0, 0);
      sp.rotation.x = a;
      const pad = addMesh(wheel, getGeo('ww_pd', () => new THREE.BoxGeometry(0.42, 0.1, 0.28)), stdMat('#a16207', { rough: 0.85 }), 0, Math.sin(a) * 1.18, Math.cos(a) * 1.18);
      pad.rotation.x = a;
    }
    g.add(wheel);
    const splash = new THREE.Mesh(
      getGeo('ww_spl', () => new THREE.TorusGeometry(0.75, 0.14, 6, 14)),
      basicMat('#e0f2fe', { trans: true, op: 0.65, depthWrite: false })
    );
    splash.rotation.x = Math.PI / 2;
    splash.position.set(1.62, 0.08, 0);
    g.add(splash);
    g.userData.wheel = wheel;
    g.userData.splash = splash;
  } else if (t === 'summit_banner') {
    // Hilltop Exploration Cairn + Fluttering Wind Banner!
    const col = p.col || '#f59e0b';
    addMesh(g, getGeo('sb_c1', () => new THREE.DodecahedronGeometry(0.68, 0)), stoneMat, 0, 0.34, 0);
    addMesh(g, getGeo('sb_c2', () => new THREE.DodecahedronGeometry(0.45, 0)), darkStone, 0.32, 0.24, 0.22);
    addMesh(g, getGeo('sb_pl', () => new THREE.CylinderGeometry(0.065, 0.085, 3.6, 7)), stdMat('#78350f', { rough: 0.85 }), 0, 2.0, 0);
    addMesh(g, getGeo('sb_fn', () => new THREE.OctahedronGeometry(0.18, 0)), goldMat, 0, 3.9, 0, false);
    const cloth = new THREE.Group();
    cloth.position.set(0.04, 3.35, 0);
    addMesh(cloth, getGeo('sb_fl', () => new THREE.BoxGeometry(1.35, 0.72, 0.06)), stdMat(col, { emissive: col, emInt: 0.28, rough: 0.55 }), 0.68, 0, 0, false);
    addMesh(cloth, getGeo('sb_tr', () => new THREE.BoxGeometry(1.36, 0.12, 0.08)), goldMat, 0.68, -0.32, 0, false);
    g.add(cloth);
    g.userData.bannerCloth = cloth;
  } else if (t === 'wooden_pier') {
    // Rustic Riverside Wooden Pier / Jetty with lantern post!
    const wd = stdMat('#8c5327', { map: getWoodPlankTex('#8c5327', '#522c10'), texKey: 'plk_pr', rough: 0.82 });
    addMesh(g, getGeo('pr_dk', () => new THREE.BoxGeometry(2.1, 0.16, 3.4)), wd, 0, 0.56, 0);
    for (const sx of [-0.88, 0.88]) for (const sz of [-1.4, 0, 1.4]) {
      addMesh(g, getGeo('pr_pl', () => new THREE.CylinderGeometry(0.1, 0.12, 1.45, 7)), stdMat('#5c2d16'), sx, 0.22, sz);
    }
    addMesh(g, getGeo('pr_lp', () => new THREE.CylinderGeometry(0.06, 0.08, 1.8, 6)), stdMat('#451a03'), 0.88, 1.38, 1.4);
    addMesh(g, getGeo('pr_lt', () => new THREE.BoxGeometry(0.24, 0.3, 0.24)), stdMat('#fde047', { emissive: '#f59e0b', emInt: 1.4 }), 0.88, 2.25, 1.4, false);
    const gl = createGlowSprite('#fde047', 1.8, 0.45); gl.position.set(0.88, 2.25, 1.4); g.add(gl);
  } else if (t === 'tea_bench') {
    // Traditional Sakura Garden Red-Lacquer Bench & Parasol
    const red = stdMat('#dc2626', { rough: 0.45 });
    const wd = stdMat('#78350f', { rough: 0.8 });
    addMesh(g, getGeo('tb_st', () => new THREE.BoxGeometry(2.1, 0.14, 0.72)), red, 0, 0.56, 0);
    for (const sx of [-0.78, 0.78]) addMesh(g, getGeo('tb_lg', () => new THREE.BoxGeometry(0.14, 0.56, 0.62)), wd, sx, 0.28, 0);
    addMesh(g, getGeo('tb_pl', () => new THREE.CylinderGeometry(0.05, 0.06, 2.55, 6)), wd, 0.82, 1.28, -0.25);
    addMesh(g, getGeo('tb_um', () => new THREE.ConeGeometry(1.18, 0.42, 12)), red, 0.82, 2.56, -0.25);
  }
  return g;
}

/* =========================================================
   SCULPTED INSTANCED TREES, GRAND ANCIENT FLORA & PLANTS (v37)
   ========================================================= */
function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

function makeCurvedTrunkGeo(key, curvePts, rBottom, rTop, segs = 8, radSegs = 6, flare = 1.0) {
  return getGeo(key, () => {
    const curve = new THREE.CatmullRomCurve3(curvePts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const g = new THREE.TubeGeometry(curve, segs, rBottom, radSegs, false);
    const pos = g.attributes.position;
    let minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const spanY = Math.max(0.001, maxY - minY);
    for (let i = 0; i < pos.count; i++) {
      const t = clamp01((pos.getY(i) - minY) / spanY);
      const center = curve.getPoint(t);
      const dx = pos.getX(i) - center.x, dz = pos.getZ(i) - center.z;
      let scale = 1 - t * (1 - rTop / rBottom);
      if (flare > 1.01 && t < 0.28) {
        const ft = 1 - t / 0.28;
        const ang = Math.atan2(dz, dx);
        // Subtle 5-lobe organic root fluting near ground!
        const flute = 1 + 0.14 * Math.cos(ang * 5) * ft * ft;
        scale *= (1 + (flare - 1) * ft * ft) * flute;
      }
      pos.setXYZ(i, center.x + dx * scale, pos.getY(i), center.z + dz * scale);
    }
    g.computeVertexNormals();
    return g;
  });
}

function makeFlaredTrunkGeo(key, h, rBase, rTop, sinkY = 0.28) {
  return getGeo(key, () => {
    const pts = [
      new THREE.Vector2(rBase * 1.62, -sinkY),
      new THREE.Vector2(rBase * 1.46, 0),
      new THREE.Vector2(rBase * 1.04, h * 0.18),
      new THREE.Vector2(rBase * 0.86, h * 0.56),
      new THREE.Vector2(rTop, h),
    ];
    return new THREE.LatheGeometry(pts, 7);
  });
}

// Sculpted organic painterly foliage cloud with multi-harmonic billowing lobes,
// flattened natural canopy underside & baked sunlight-to-shadow vertical vertex AO!
// Ultra-lean UV sphere topology (108-168 verts) keeps smooth lush silhouettes at locked 60 FPS!
function makeSculptedCanopyGeo(key, rx, ry, rz, seed = 1, aoLow = 0.64, aoHigh = 1.14, detail = 1) {
  return getGeo(key, () => {
    const g = new THREE.SphereGeometry(1, detail >= 2 ? 7 : 6, detail >= 2 ? 5 : 4);
    const pos = g.attributes.position;
    const cols = new Float32Array(pos.count * 3);
    const s1 = seed * 1.37, s2 = seed * 2.91, s3 = seed * 4.73;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
      const billow =
        1.0 +
        0.15 * Math.sin(vx * 3.1 + s1) * Math.cos(vz * 2.9 - s2) +
        0.11 * Math.cos(vy * 3.6 + vx * 2.4 + s2) +
        0.07 * Math.sin((vx - vz) * 4.8 + s3);
      // Flatten underside slightly like real wind-shaped tree crowns
      const yFlat = vy < 0 ? vy * 0.72 : vy;
      const nx = vx * rx * billow;
      const ny = yFlat * ry * billow;
      const nz = vz * rz * billow;
      pos.setXYZ(i, nx, ny, nz);
      // Warm sunlit top -> cool shaded inner underside AO!
      const hNorm = clamp01((vy + 0.85) / 1.85);
      const shade = aoLow + (aoHigh - aoLow) * Math.pow(hNorm, 0.85);
      const warmTint = 0.96 + hNorm * 0.08;
      cols[i * 3] = shade * warmTint;
      cols[i * 3 + 1] = shade * (0.98 + hNorm * 0.05);
      cols[i * 3 + 2] = shade * (1.03 - hNorm * 0.06);
    }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    g.computeVertexNormals();
    return g;
  });
}

// Sculpted jagged drooping conifer bough skirt (lean 2-ring star silhouette -> 3x fewer tris at 60 FPS!)
function makeConiferBoughGeo(key, rBottom, rTop, h, lobes = 7, droop = 0.34, seed = 1, snowMix = 0) {
  return getGeo(key, () => {
    const segs = lobes * 2;
    const rings = 2;
    const positions = [];
    const colors = [];
    const indices = [];
    const s1 = seed * 2.13;

    // Ring vertices from top (r=0) to drooping outer skirt (r=rings)
    for (let r = 0; r <= rings; r++) {
      const vt = r / rings; // 0 = apex, 1 = outer skirt rim
      const yBase = h * (1 - vt);
      const radBase = rTop + (rBottom - rTop) * Math.pow(vt, 0.88);
      for (let s = 0; s <= segs; s++) {
        const ang = (s / segs) * Math.PI * 2;
        const lobeWave = Math.cos(ang * lobes + s1); // +1 at bough tips, -1 between boughs
        const subWave = Math.sin(ang * lobes * 2 - s1 * 1.7) * 0.25;
        const tipFactor = Math.pow(vt, 1.35);
        const rad = radBase * (1 + (0.26 * lobeWave + 0.08 * subWave) * tipFactor);
        const yDrop = -droop * tipFactor * (0.55 + 0.45 * lobeWave);
        const x = Math.cos(ang) * rad;
        const z = Math.sin(ang) * rad;
        const y = yBase + yDrop;
        positions.push(x, y, z);

        // Vertex AO: sunlit outer top needles vs shaded inner underside; optional frost/snow dusting!
        const lit = 0.62 + 0.50 * (1 - vt * 0.65) + 0.12 * Math.max(0, lobeWave) * vt;
        let cr = lit * 0.96, cg = lit * 1.02, cb = lit * 0.95;
        if (snowMix > 0) {
          const sn = clamp01(snowMix * (0.45 + 0.55 * (1 - vt * 0.45) + 0.32 * lobeWave));
          cr = cr * (1 - sn) + 1.28 * sn;
          cg = cg * (1 - sn) + 1.34 * sn;
          cb = cb * (1 - sn) + 1.42 * sn;
        }
        colors.push(cr, cg, cb);
      }
    }
    const stride = segs + 1;
    for (let r = 0; r < rings; r++) {
      for (let s = 0; s < segs; s++) {
        const a = r * stride + s;
        const b = a + stride;
        indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
    // Shaded underside cap connecting skirt rim inward to trunk center (prevents hollow look when looking up!)
    const underCenterIdx = positions.length / 3;
    positions.push(0, h * 0.14, 0);
    colors.push(0.36, 0.40, 0.38);
    const rimStart = rings * stride;
    for (let s = 0; s < segs; s++) {
      indices.push(rimStart + s, underCenterIdx, rimStart + s + 1);
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  });
}

// Arching V-folded sculpted palm frond blade with sunlit-to-shaded gradient
function makePalmFrondGeo(key = 'in_pfrond_blade_v2', len = 2.65, width = 0.42, arch = 0.16) {
  return getGeo(key, () => {
    const segs = 5;
    const positions = [];
    const colors = [];
    const indices = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const z = t * len;
      // Gracefully arches upward slightly then sweeps downward
      const yMid = Math.sin(t * Math.PI * 0.72) * (len * 0.14) - t * t * len * arch;
      // Tapered leaflet silhouette (broadest around t=0.38, pointed tip)
      const w = Math.sin(Math.pow(t, 0.72) * Math.PI) * width * (1 - t * 0.18);
      const droopSide = w * 0.34;
      const shade = 0.74 + 0.38 * Math.sin(t * Math.PI * 0.85);
      // Left edge, Center midrib, Right edge
      positions.push(-w, yMid - droopSide, z);
      colors.push(shade * 0.90, shade * 0.98, shade * 0.88);
      positions.push(0, yMid + 0.04, z);
      colors.push(shade * 1.08, shade * 1.12, shade * 0.92);
      positions.push(w, yMid - droopSide, z);
      colors.push(shade * 0.90, shade * 0.98, shade * 0.88);
    }
    for (let i = 0; i < segs; i++) {
      const a = i * 3, b = a + 3;
      // Left blade half + right blade half
      indices.push(a, a + 1, b, b, a + 1, b + 1);
      indices.push(a + 1, a + 2, b + 1, b + 1, a + 2, b + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  });
}

// Sculpted scalloped bioluminescent mushroom umbrella cap
function makeMushroomCapGeo(key, radius, height, lobes = 7, seed = 1) {
  return getGeo(key, () => {
    const segs = lobes * 2;
    const rings = 3;
    const positions = [];
    const colors = [];
    const indices = [];
    for (let r = 0; r <= rings; r++) {
      const vt = r / rings;
      const theta = vt * Math.PI * 0.54;
      const radBase = Math.sin(theta) * radius;
      const yBase = Math.cos(theta) * height;
      for (let s = 0; s <= segs; s++) {
        const ang = (s / segs) * Math.PI * 2;
        const ruffle = Math.cos(ang * lobes + seed) * 0.14 * Math.pow(vt, 1.8);
        const rad = radBase * (1 + ruffle);
        const y = yBase + Math.sin(ang * lobes * 2 + seed) * 0.08 * radius * Math.pow(vt, 2.0);
        positions.push(Math.cos(ang) * rad, y, Math.sin(ang) * rad);
        const lit = 0.72 + 0.42 * (1 - vt * 0.55);
        colors.push(lit, lit * 1.04, lit * 0.94);
      }
    }
    const stride = segs + 1;
    for (let r = 0; r < rings; r++) {
      for (let s = 0; s < segs; s++) {
        const a = r * stride + s, b = a + stride;
        indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  });
}

// Authentic 8-ribbed fluted desert Saguaro cactus column with domed crown
function makeFlutedCactusGeo(key, radius, height, ribs = 6) {
  return getGeo(key, () => {
    const segs = ribs * 2;
    const rings = 5;
    const positions = [];
    const colors = [];
    const indices = [];
    for (let r = 0; r <= rings; r++) {
      const vt = r / rings;
      let y, rMul;
      if (vt < 0.85) {
        y = -0.25 + (vt / 0.85) * (height - radius * 0.7 + 0.25);
        rMul = 0.92 + 0.10 * Math.sin((vt / 0.85) * Math.PI);
      } else {
        const dt = (vt - 0.85) / 0.15;
        y = height - radius * 0.7 + Math.sin(dt * Math.PI * 0.5) * radius * 0.7;
        rMul = Math.cos(dt * Math.PI * 0.5) * 0.94;
      }
      for (let s = 0; s <= segs; s++) {
        const ang = (s / segs) * Math.PI * 2;
        const rib = 1 + 0.14 * Math.cos(ang * ribs) * (1 - Math.max(0, (vt - 0.85) / 0.15));
        const rad = radius * rMul * rib;
        positions.push(Math.cos(ang) * rad, y, Math.sin(ang) * rad);
        const shade = 0.76 + 0.26 * (0.5 + 0.5 * Math.cos(ang * ribs)) * (0.65 + 0.35 * vt);
        colors.push(shade * 0.94, shade * 1.05, shade * 0.92);
      }
    }
    const stride = segs + 1;
    for (let r = 0; r < rings; r++) {
      for (let s = 0; s < segs; s++) {
        const a = r * stride + s, b = a + stride;
        indices.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  });
}

// Helper: Generates gnarled ground-gripping buttress root spurs around any majestic tree trunk!
function buildRootButtresses(prefix, barkMat, count, reach, riseY, rStart, rEnd, angleOff = 0) {
  const arr = [];
  for (let i = 0; i < count; i++) {
    const a = angleOff + (i / count) * Math.PI * 2 + (i % 2 === 0 ? 0.12 : -0.1);
    const ca = Math.cos(a), sa = Math.sin(a);
    const rLen = reach * (0.86 + (i % 3) * 0.12);
    arr.push({
      geo: makeCurvedTrunkGeo(
        `${prefix}_rt${i}`,
        [
          [ca * rLen, -0.45, sa * rLen],
          [ca * rLen * 0.56, riseY * 0.34, sa * rLen * 0.56],
          [ca * 0.12, riseY, sa * 0.12],
        ],
        rEnd, rStart, 4, 5, 1.0
      ),
      mat: barkMat,
      y: 0,
    });
  }
  return arr;
}

// Lean curved bamboo culm with authentic dark bamboo node bands baked into vertex colors (zero extra torus meshes!)
function makeBambooCulmGeo(key, curvePts, rBottom, rTop, segs = 7, radSegs = 5) {
  return getGeo(key, () => {
    const curve = new THREE.CatmullRomCurve3(curvePts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const g = new THREE.TubeGeometry(curve, segs, rBottom, radSegs, false);
    const pos = g.attributes.position;
    const cols = new Float32Array(pos.count * 3);
    let minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const spanY = Math.max(0.001, maxY - minY);
    for (let i = 0; i < pos.count; i++) {
      const t = clamp01((pos.getY(i) - minY) / spanY);
      const center = curve.getPoint(t);
      const nodeWave = Math.abs(Math.sin(t * Math.PI * 5.0));
      const isNode = nodeWave < 0.16;
      const scale = (1 - t * (1 - rTop / rBottom)) * (isNode ? 1.14 : 1.0);
      pos.setXYZ(i, center.x + (pos.getX(i) - center.x) * scale, pos.getY(i), center.z + (pos.getZ(i) - center.z) * scale);
      const shade = isNode ? 0.56 : (0.88 + t * 0.20);
      cols[i * 3] = shade; cols[i * 3 + 1] = shade * 1.03; cols[i * 3 + 2] = shade * 0.94;
    }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    g.computeVertexNormals();
    return g;
  });
}

export function getInstancedPropDefs() {
  const barkMat = stdMat('#6b3a1e', { map: getBarkTex('#6b3a1e', '#3e1f0e'), texKey: 'bk_oak', rough: 0.88 });
  const deepBarkMat = stdMat('#4f2a15', { map: getBarkTex('#4f2a15', '#2a1409'), texKey: 'bk_deep', rough: 0.9 });
  const palmBark = stdMat('#925326', { map: getBarkTex('#925326', '#5c2d12'), texKey: 'bk_plm', rough: 0.86 });
  const sakuraBark = stdMat('#522222', { map: getBarkTex('#522222', '#2d1111'), texKey: 'bk_sak', rough: 0.88 });
  const obsidianBark = stdMat('#1c1917', { map: getBarkTex('#292524', '#0c0a09'), texKey: 'bk_volc', rough: 0.92 });
  const frondGeo = makePalmFrondGeo('in_pfrond_std', 2.45, 0.40, 0.18);
  const grandFrondGeo = makePalmFrondGeo('in_pfrond_grand', 3.75, 0.56, 0.15);
  const grandFrondUpGeo = makePalmFrondGeo('in_pfrond_grand_up', 2.95, 0.48, 0.05);
  const bananaFrondGeo = makePalmFrondGeo('in_bfrond_v2', 2.05, 0.54, 0.22);
  const palmLeafMat = stdMat('#1ea84a', { rough: 0.68, side: THREE.DoubleSide });
  const palmLeafDark = stdMat('#15803d', { rough: 0.72, side: THREE.DoubleSide });
  const palmLeafSun = stdMat('#4ade80', { rough: 0.64, side: THREE.DoubleSide });
  const cocoMat = stdMat('#6b3a1e', { rough: 0.82 });

  // === UPGRADED PALM (6.2m graceful curved coastal coconut tree) ===
  const palmParts = [
    { geo: makeCurvedTrunkGeo('in_pm_tr_v2', [[0, -0.35, 0], [-0.12, 1.5, 0.08], [-0.46, 3.35, 0.18], [-0.72, 5.15, 0.14]], 0.30, 0.14, 7, 6, 1.42), mat: palmBark, y: 0 },
    { geo: getGeo('in_coco_v2', () => new THREE.SphereGeometry(0.19, 6, 5)), mat: cocoMat, x: -0.60, y: 4.92, z: 0.32 },
    { geo: getGeo('in_coco_v2', () => new THREE.SphereGeometry(0.19, 6, 5)), mat: cocoMat, x: -0.84, y: 4.90, z: 0.04 },
    { geo: getGeo('in_coco_v2', () => new THREE.SphereGeometry(0.19, 6, 5)), mat: cocoMat, x: -0.62, y: 4.86, z: -0.06 },
  ];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    palmParts.push({ geo: frondGeo, mat: i % 2 === 0 ? palmLeafMat : palmLeafDark, x: -0.72, y: 5.15, z: 0.14, ry: a, rx: 0.06 });
  }
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.52;
    palmParts.push({ geo: frondGeo, mat: palmLeafSun, x: -0.72, y: 5.26, z: 0.14, ry: a, rx: -0.34, sx: 0.78, sy: 0.78, sz: 0.78 });
  }

  // === NEW COLOSSAL ROYAL TWIN PALM GROVE (`giant_palm`, ~11.2m tall!) ===
  const giantPalmParts = [
    // Root mound + twin sweeping S-curved trunks
    { geo: makeSculptedCanopyGeo('in_gplm_mnd', 1.25, 0.45, 1.15, 11, 0.75, 1.05), mat: stdMat('#a89060', { rough: 0.92 }), y: 0.08 },
    { geo: makeCurvedTrunkGeo('in_gplm_tr1', [[0, -0.5, 0], [0.22, 2.5, 0.14], [-0.45, 5.8, 0.28], [-1.18, 8.8, 0.22], [-1.52, 10.1, 0.16]], 0.48, 0.19, 9, 7, 1.52), mat: palmBark, y: 0 },
    { geo: makeCurvedTrunkGeo('in_gplm_tr2', [[0.35, -0.45, -0.25], [0.95, 2.0, -0.42], [1.62, 4.6, -0.58], [2.15, 6.8, -0.65]], 0.36, 0.16, 8, 6, 1.45), mat: palmBark, y: 0 },
    // Coconuts under primary & secondary crowns
    { geo: getGeo('in_coco_v2', () => new THREE.SphereGeometry(0.19, 6, 5)), mat: cocoMat, x: -1.34, y: 9.76, z: 0.38, sx: 1.25, sy: 1.25, sz: 1.25 },
    { geo: getGeo('in_coco_v2', () => new THREE.SphereGeometry(0.19, 6, 5)), mat: cocoMat, x: -1.68, y: 9.74, z: 0.04, sx: 1.25, sy: 1.25, sz: 1.25 },
    { geo: getGeo('in_coco_v2', () => new THREE.SphereGeometry(0.19, 6, 5)), mat: cocoMat, x: -1.48, y: 9.70, z: -0.10, sx: 1.25, sy: 1.25, sz: 1.25 },
    { geo: getGeo('in_coco_v2', () => new THREE.SphereGeometry(0.19, 6, 5)), mat: cocoMat, x: 2.04, y: 6.52, z: -0.45, sx: 1.15, sy: 1.15, sz: 1.15 },
    { geo: getGeo('in_coco_v2', () => new THREE.SphereGeometry(0.19, 6, 5)), mat: cocoMat, x: 2.28, y: 6.50, z: -0.78, sx: 1.15, sy: 1.15, sz: 1.15 },
  ];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    giantPalmParts.push({ geo: grandFrondGeo, mat: i % 2 === 0 ? palmLeafMat : palmLeafDark, x: -1.52, y: 10.05, z: 0.16, ry: a, rx: 0.08 });
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    giantPalmParts.push({ geo: grandFrondUpGeo, mat: palmLeafSun, x: -1.52, y: 10.22, z: 0.16, ry: a, rx: -0.32 });
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    giantPalmParts.push({ geo: frondGeo, mat: i % 2 === 0 ? palmLeafMat : palmLeafDark, x: 2.15, y: 6.80, z: -0.65, ry: a, rx: 0.06, sx: 1.15, sy: 1.15, sz: 1.15 });
  }
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.8;
    giantPalmParts.push({ geo: frondGeo, mat: palmLeafSun, x: 2.15, y: 6.92, z: -0.65, ry: a, rx: -0.34, sx: 0.88, sy: 0.88, sz: 0.88 });
  }

  // === NEW COLOSSAL ANCIENT OAK (`great_oak`, ~11.8m tall, ~9.5m canopy!) ===
  const greatOakParts = [
    ...buildRootButtresses('in_go', deepBarkMat, 5, 1.95, 1.85, 0.36, 0.14, 0.25),
    { geo: makeCurvedTrunkGeo('in_go_tr', [[0, -0.5, 0], [0.16, 1.8, 0.08], [-0.14, 4.1, -0.1], [0.08, 6.2, 0.05]], 0.84, 0.42, 9, 7, 1.55), mat: deepBarkMat, y: 0 },
    // 4 sweeping gnarled primary limbs emerging above player head height (y=4.4..6.2m -> walk freely underneath!)
    { geo: makeCurvedTrunkGeo('in_go_b1', [[-0.08, 4.6, -0.05], [1.45, 5.8, 0.65], [2.95, 6.85, 1.15]], 0.34, 0.14, 5, 5, 1.0), mat: deepBarkMat, y: 0 },
    { geo: makeCurvedTrunkGeo('in_go_b2', [[-0.1, 4.8, -0.08], [-1.55, 6.0, 0.72], [-3.05, 6.95, 1.22]], 0.32, 0.14, 5, 5, 1.0), mat: deepBarkMat, y: 0 },
    { geo: makeCurvedTrunkGeo('in_go_b3', [[0.04, 5.1, 0.04], [0.75, 6.4, -1.55], [1.35, 7.35, -2.95]], 0.30, 0.13, 5, 5, 1.0), mat: deepBarkMat, y: 0 },
    { geo: makeCurvedTrunkGeo('in_go_b4', [[-0.04, 5.2, -0.02], [-1.15, 6.5, -1.42], [-2.25, 7.55, -2.55]], 0.28, 0.12, 5, 5, 1.0), mat: deepBarkMat, y: 0 },
    { geo: makeCurvedTrunkGeo('in_go_b5', [[0.06, 5.9, 0.05], [0.18, 7.6, 0.28], [0.12, 9.1, 0.15]], 0.26, 0.12, 5, 5, 1.0), mat: deepBarkMat, y: 0 },
    // 10 layered multi-tone sculpted painterly foliage clouds!
    { geo: makeSculptedCanopyGeo('in_go_c1', 2.85, 1.85, 2.65, 1, 0.64, 1.14, 2), mat: stdMat('#15803d', { rough: 0.78 }), x: 2.95, y: 7.45, z: 1.15 },
    { geo: makeSculptedCanopyGeo('in_go_c2', 2.75, 1.82, 2.55, 2, 0.64, 1.14, 2), mat: stdMat('#166534', { rough: 0.80 }), x: -3.05, y: 7.55, z: 1.25 },
    { geo: makeSculptedCanopyGeo('in_go_c3', 2.65, 1.78, 2.55, 3, 0.64, 1.14, 2), mat: stdMat('#15803d', { rough: 0.78 }), x: 1.45, y: 7.95, z: -2.90 },
    { geo: makeSculptedCanopyGeo('in_go_c4', 2.55, 1.75, 2.45, 4), mat: stdMat('#14532d', { rough: 0.80 }), x: -2.35, y: 8.15, z: -2.55 },
    { geo: makeSculptedCanopyGeo('in_go_c5', 3.05, 2.05, 2.95, 5, 0.64, 1.14, 2), mat: stdMat('#1e9c46', { rough: 0.76 }), x: 0.15, y: 8.85, z: 0.25 },
    { geo: makeSculptedCanopyGeo('in_go_c6', 2.35, 1.65, 2.25, 6), mat: stdMat('#22c55e', { rough: 0.74 }), x: 2.05, y: 8.95, z: -0.75 },
    { geo: makeSculptedCanopyGeo('in_go_c7', 2.25, 1.62, 2.15, 7), mat: stdMat('#22c55e', { rough: 0.74 }), x: -1.95, y: 9.15, z: 0.55 },
    { geo: makeSculptedCanopyGeo('in_go_c8', 2.15, 1.55, 2.05, 8), mat: stdMat('#4ade80', { rough: 0.72 }), x: 0.25, y: 10.35, z: -0.35 },
    { geo: makeSculptedCanopyGeo('in_go_c9', 1.65, 1.25, 1.65, 9), mat: stdMat('#86efac', { rough: 0.70 }), x: -0.65, y: 10.75, z: 0.65 },
    { geo: makeSculptedCanopyGeo('in_go_c10', 1.75, 1.25, 1.75, 10), mat: stdMat('#1e9c46', { rough: 0.76 }), x: 0.35, y: 7.35, z: 2.95 },
    // Hanging forest vines descending gracefully from the high boughs!
    { geo: getGeo('in_go_vn1', () => new THREE.CylinderGeometry(0.055, 0.015, 2.85, 5)), mat: stdMat('#22c55e', { rough: 0.75 }), x: 3.65, y: 5.15, z: 1.65 },
    { geo: getGeo('in_go_vn2', () => new THREE.CylinderGeometry(0.05, 0.015, 2.45, 5)), mat: stdMat('#4ade80', { rough: 0.75 }), x: -3.55, y: 5.45, z: 1.55 },
    { geo: getGeo('in_go_vn1', () => new THREE.CylinderGeometry(0.055, 0.015, 2.85, 5)), mat: stdMat('#16a34a', { rough: 0.75 }), x: 1.95, y: 5.65, z: -3.45 },
    { geo: getGeo('in_go_vn2', () => new THREE.CylinderGeometry(0.05, 0.015, 2.45, 5)), mat: stdMat('#22c55e', { rough: 0.75 }), x: -2.65, y: 5.85, z: -2.95 },
    { geo: getGeo('in_go_vn2', () => new THREE.CylinderGeometry(0.05, 0.015, 2.45, 5)), mat: stdMat('#4ade80', { rough: 0.75 }), x: 0.55, y: 5.35, z: 3.35 },
    // Mossy bracket fungi shelves growing on the ancient bark
    { geo: getGeo('in_go_sh', () => new THREE.CylinderGeometry(0.32, 0.16, 0.1, 7)), mat: stdMat('#d97706', { rough: 0.8 }), x: 0.56, y: 1.65, z: 0.42 },
    { geo: getGeo('in_go_sh', () => new THREE.CylinderGeometry(0.32, 0.16, 0.1, 7)), mat: stdMat('#b45309', { rough: 0.8 }), x: -0.48, y: 2.35, z: -0.38, sx: 0.82, sy: 0.82, sz: 0.82 },
  ];

  // === NEW COLOSSAL REDWOOD / SEQUOIA PINE (`giant_pine` & `giant_snow_pine`, ~13.8m tall!) ===
  const buildGiantPine = (isSnow) => {
    const pre = isSnow ? 'in_gsp' : 'in_gp';
    const tierCols = isSnow
      ? ['#163b47', '#1e4e5f', '#286475', '#3b7a8c', '#5b9fb0', '#bae6fd', '#f0f9ff']
      : ['#0f3d21', '#14532d', '#166534', '#15803d', '#1e9c46', '#22c55e', '#4ade80'];
    const snowVals = isSnow ? [0.18, 0.28, 0.42, 0.58, 0.74, 0.88, 0.96] : [0, 0, 0, 0, 0, 0, 0];
    const parts = [
      ...buildRootButtresses(pre, deepBarkMat, 4, 1.82, 1.75, 0.34, 0.14, 0.4),
      { geo: makeCurvedTrunkGeo(`${pre}_tr`, [[0, -0.5, 0], [0.06, 3.8, -0.04], [-0.04, 8.0, 0.05], [0, 12.1, 0]], 0.78, 0.16, 9, 7, 1.48), mat: deepBarkMat, y: 0 },
      // Weathered lower deadwood stubs below main foliage skirt
      { geo: makeCurvedTrunkGeo(`${pre}_st1`, [[0.2, 2.4, 0.1], [0.85, 2.25, 0.45], [1.28, 2.08, 0.62]], 0.13, 0.04, 4, 4, 1.0), mat: deepBarkMat, y: 0 },
      { geo: makeCurvedTrunkGeo(`${pre}_st2`, [[-0.2, 3.1, -0.1], [-0.88, 2.95, -0.35], [-1.32, 2.82, -0.48]], 0.12, 0.04, 4, 4, 1.0), mat: deepBarkMat, y: 0 },
    ];
    const tiers = [
      { y: 3.1,  rB: 3.65, rT: 0.95, h: 2.55, lobes: 9, droop: 0.58 },
      { y: 4.85, rB: 3.22, rT: 0.82, h: 2.35, lobes: 8, droop: 0.52 },
      { y: 6.50, rB: 2.74, rT: 0.70, h: 2.15, lobes: 8, droop: 0.46 },
      { y: 8.05, rB: 2.24, rT: 0.58, h: 1.98, lobes: 7, droop: 0.40 },
      { y: 9.52, rB: 1.74, rT: 0.44, h: 1.82, lobes: 7, droop: 0.32 },
      { y: 10.9, rB: 1.22, rT: 0.28, h: 1.68, lobes: 6, droop: 0.24 },
      { y: 12.15, rB: 0.72, rT: 0.04, h: 1.75, lobes: 6, droop: 0.15 },
    ];
    for (let i = 0; i < tiers.length; i++) {
      const t = tiers[i];
      parts.push({
        geo: makeConiferBoughGeo(`${pre}_t${i}`, t.rB, t.rT, t.h, t.lobes, t.droop, i * 1.9 + 1.1, snowVals[i]),
        mat: stdMat(tierCols[i], { rough: isSnow ? 0.68 : 0.80 }),
        y: t.y,
        ry: i * 0.68,
      });
    }
    if (isSnow) {
      // Sparkling pale-cyan icicle crystals hanging from lowest boughs
      const iceM = stdMat('#bae6fd', { emissive: '#38bdf8', emInt: 0.45, rough: 0.12 });
      const icGeo = getGeo('in_gsp_ic', () => new THREE.ConeGeometry(0.10, 0.72, 5));
      for (const [ix, iz] of [[2.6, 0.8], [-2.5, 1.1], [0.9, -2.7], [-1.6, -2.2]]) {
        parts.push({ geo: icGeo, mat: iceM, x: ix, y: 2.75, z: iz, rx: Math.PI });
      }
    }
    return parts;
  };

  // === NEW COLOSSAL SACRED SAKURA TREE (`great_sakura`, ~11.2m tall!) ===
  const greatSakuraParts = [
    ...buildRootButtresses('in_gsak', sakuraBark, 5, 1.95, 1.65, 0.34, 0.13, 0.15),
    { geo: makeCurvedTrunkGeo('in_gsak_tr', [[0, -0.5, 0], [-0.36, 1.85, 0.14], [0.22, 3.95, -0.12], [0.58, 5.75, 0.12]], 0.78, 0.38, 9, 7, 1.54), mat: sakuraBark, y: 0 },
    // 4 wide sweeping bonsai limbs forming a dramatic pink cathedral arch
    { geo: makeCurvedTrunkGeo('in_gsak_b1', [[0.28, 4.35, -0.05], [1.95, 5.45, 0.85], [3.65, 6.25, 1.45]], 0.32, 0.13, 5, 5, 1.0), mat: sakuraBark, y: 0 },
    { geo: makeCurvedTrunkGeo('in_gsak_b2', [[0.18, 4.65, -0.10], [-1.65, 5.75, 0.95], [-3.45, 6.55, 1.55]], 0.30, 0.12, 5, 5, 1.0), mat: sakuraBark, y: 0 },
    { geo: makeCurvedTrunkGeo('in_gsak_b3', [[0.42, 4.95, 0.04], [1.35, 6.25, -1.75], [2.25, 7.15, -3.15]], 0.28, 0.12, 5, 5, 1.0), mat: sakuraBark, y: 0 },
    { geo: makeCurvedTrunkGeo('in_gsak_b4', [[0.32, 5.15, 0.02], [-1.25, 6.45, -1.65], [-2.55, 7.35, -2.75]], 0.26, 0.11, 5, 5, 1.0), mat: sakuraBark, y: 0 },
    // 9 billowy multi-tone sakura blossom clouds
    { geo: makeSculptedCanopyGeo('in_gsak_c1', 2.95, 1.65, 2.75, 21, 0.76, 1.12, 2), mat: stdMat('#f472b6', { rough: 0.70 }), x: 3.65, y: 6.75, z: 1.45 },
    { geo: makeSculptedCanopyGeo('in_gsak_c2', 2.85, 1.60, 2.65, 22, 0.76, 1.12, 2), mat: stdMat('#f9a8d4', { rough: 0.70 }), x: -3.35, y: 7.05, z: 1.55 },
    { geo: makeSculptedCanopyGeo('in_gsak_c3', 2.65, 1.55, 2.55, 23, 0.76, 1.12), mat: stdMat('#f9a8d4', { rough: 0.70 }), x: 2.25, y: 7.65, z: -3.05 },
    { geo: makeSculptedCanopyGeo('in_gsak_c4', 2.55, 1.55, 2.45, 24, 0.76, 1.12), mat: stdMat('#f472b6', { rough: 0.72 }), x: -2.45, y: 7.85, z: -2.65 },
    { geo: makeSculptedCanopyGeo('in_gsak_c5', 3.25, 1.85, 3.05, 25, 0.78, 1.14, 2), mat: stdMat('#fbcfe8', { rough: 0.68 }), x: 0.45, y: 8.45, z: 0.25 },
    { geo: makeSculptedCanopyGeo('in_gsak_c6', 2.45, 1.45, 2.35, 26, 0.78, 1.14), mat: stdMat('#fce7f3', { rough: 0.66 }), x: 2.25, y: 8.65, z: -0.65 },
    { geo: makeSculptedCanopyGeo('in_gsak_c7', 2.35, 1.45, 2.25, 27, 0.78, 1.14), mat: stdMat('#fbcfe8', { rough: 0.68 }), x: -1.85, y: 8.85, z: 0.55 },
    { geo: makeSculptedCanopyGeo('in_gsak_c8', 2.25, 1.40, 2.15, 28, 0.80, 1.15), mat: stdMat('#fff1f2', { rough: 0.64 }), x: 0.35, y: 9.85, z: -0.25 },
    { geo: makeSculptedCanopyGeo('in_gsak_c9', 1.85, 1.15, 1.75, 29, 0.78, 1.12), mat: stdMat('#f9a8d4', { rough: 0.70 }), x: 0.55, y: 6.85, z: 3.15 },
    // Cascading pink blossom garlands hanging beneath the spreading boughs
    { geo: getGeo('in_gsak_g1', () => new THREE.CylinderGeometry(0.11, 0.02, 2.55, 6)), mat: stdMat('#f9a8d4', { rough: 0.72 }), x: 4.25, y: 4.85, z: 1.85 },
    { geo: getGeo('in_gsak_g2', () => new THREE.CylinderGeometry(0.10, 0.02, 2.25, 6)), mat: stdMat('#fbcfe8', { rough: 0.70 }), x: -3.85, y: 5.25, z: 1.95 },
    { geo: getGeo('in_gsak_g1', () => new THREE.CylinderGeometry(0.11, 0.02, 2.55, 6)), mat: stdMat('#f472b6', { rough: 0.72 }), x: 2.75, y: 5.55, z: -3.55 },
    { geo: getGeo('in_gsak_g2', () => new THREE.CylinderGeometry(0.10, 0.02, 2.25, 6)), mat: stdMat('#fbcfe8', { rough: 0.70 }), x: -2.85, y: 5.65, z: -3.15 },
    { geo: getGeo('in_gsak_g2', () => new THREE.CylinderGeometry(0.10, 0.02, 2.25, 6)), mat: stdMat('#f9a8d4', { rough: 0.72 }), x: 0.65, y: 5.05, z: 3.55 },
    // 3 warm glowing shrine paper lanterns hanging gracefully under the sakura limbs!
    { geo: getGeo('in_gsak_lt', () => new THREE.CapsuleGeometry(0.18, 0.24, 5, 8)), mat: stdMat('#fef08a', { emissive: '#f59e0b', emInt: 1.35 }), x: 2.45, y: 5.18, z: 1.02 },
    { geo: getGeo('in_gsak_lt', () => new THREE.CapsuleGeometry(0.18, 0.24, 5, 8)), mat: stdMat('#fef08a', { emissive: '#f59e0b', emInt: 1.35 }), x: -2.18, y: 5.45, z: 1.12 },
    { geo: getGeo('in_gsak_lt', () => new THREE.CapsuleGeometry(0.18, 0.24, 5, 8)), mat: stdMat('#fef08a', { emissive: '#f59e0b', emInt: 1.35 }), x: 1.55, y: 5.88, z: -2.08 },
  ];

  // === NEW COLOSSAL BAMBOO CATHEDRAL (`giant_bamboo`, ~12.0m tall, ultra-lean 1 draw call!) ===
  const giantBambooParts = [];
  const gbCulms = [
    { x0: 0.0,  z0: 0.0,  leanX: 0.28,  leanZ: 0.14,  h: 11.8, r: 0.18, col: '#65a30d' },
    { x0: 0.62, z0: 0.34, leanX: 0.92,  leanZ: 0.55,  h: 10.6, r: 0.16, col: '#84cc16' },
    { x0: -0.58,z0: 0.42, leanX: -0.88, leanZ: 0.65,  h: 10.2, r: 0.15, col: '#4d7c0f' },
    { x0: 0.42, z0: -0.62,leanX: 0.78,  leanZ: -0.96, h: 9.6,  r: 0.15, col: '#65a30d' },
    { x0: -0.52,z0: -0.54,leanX: -0.82, leanZ: -0.86, h: 8.9,  r: 0.14, col: '#84cc16' },
    { x0: 0.12, z0: 0.78, leanX: 0.26,  leanZ: 1.18,  h: 8.1,  r: 0.13, col: '#4d7c0f' },
    { x0: -0.82,z0: -0.05,leanX: -1.18, leanZ: -0.14, h: 7.4,  r: 0.12, col: '#65a30d' },
  ];
  for (let i = 0; i < gbCulms.length; i++) {
    const c = gbCulms[i];
    giantBambooParts.push({
      geo: makeBambooCulmGeo(`in_gb_c${i}`, [
        [c.x0, -0.35, c.z0],
        [c.x0 + c.leanX * 0.25, c.h * 0.35, c.z0 + c.leanZ * 0.25],
        [c.x0 + c.leanX * 0.68, c.h * 0.72, c.z0 + c.leanZ * 0.68],
        [c.x0 + c.leanX, c.h, c.z0 + c.leanZ],
      ], c.r, c.r * 0.56, 7, 5),
      mat: stdMat(c.col, { rough: 0.52 }),
      y: 0,
    });
    // Layered feathery emerald bamboo leaf sprays crowning upper third!
    giantBambooParts.push({
      geo: makeSculptedCanopyGeo(`in_gb_lf${i}`, 1.48, 0.78, 1.38, 40 + i, 0.70, 1.14),
      mat: stdMat(i % 2 === 0 ? '#22c55e' : '#4ade80', { rough: 0.68 }),
      x: c.x0 + c.leanX * 0.94, y: c.h * 0.96, z: c.z0 + c.leanZ * 0.94,
    });
  }
  giantBambooParts.push({
    geo: makeSculptedCanopyGeo('in_gb_lftop', 2.15, 1.05, 2.05, 49, 0.74, 1.16),
    mat: stdMat('#86efac', { rough: 0.66 }),
    x: 0.18, y: 11.45, z: 0.12,
  });

  // === NEW COLOSSAL BIOLUMINESCENT SWAMP MUSHROOM (`giant_shroom`, ~9.6m tall!) ===
  const shroomCapMat = stdMat('#84cc16', { emissive: '#5a9410', emInt: 0.72, rough: 0.36 });
  const shroomSpotMat = stdMat('#ecfccb', { emissive: '#bef264', emInt: 1.40 });
  const giantShroomParts = [
    ...buildRootButtresses('in_gsh', stdMat('#3f6212', { rough: 0.8 }), 4, 1.65, 1.35, 0.30, 0.12, 0.3),
    { geo: makeCurvedTrunkGeo('in_gsh_st1', [[0, -0.45, 0], [-0.25, 2.1, 0.16], [0.22, 4.6, -0.14], [0.42, 6.95, 0.08]], 0.68, 0.42, 11, 8, 1.46), mat: stdMat('#4d7c0f', { rough: 0.74 }), y: 0 },
    { geo: makeMushroomCapGeo('in_gsh_cp1', 3.15, 2.15, 8, 5), mat: shroomCapMat, x: 0.42, y: 6.55, z: 0.08 },
    // Underside glowing spore gill ring
    { geo: getGeo('in_gsh_gl1', () => new THREE.CylinderGeometry(2.65, 0.55, 0.42, 12)), mat: shroomSpotMat, x: 0.42, y: 6.42, z: 0.08 },
    // Bioluminescent cap spots
    { geo: getGeo('in_gsh_sp', () => new THREE.SphereGeometry(0.32, 6, 5)), mat: shroomSpotMat, x: 1.65, y: 7.75, z: 1.15 },
    { geo: getGeo('in_gsh_sp', () => new THREE.SphereGeometry(0.32, 6, 5)), mat: shroomSpotMat, x: -1.15, y: 7.85, z: 0.95, sx: 0.85, sy: 0.85, sz: 0.85 },
    { geo: getGeo('in_gsh_sp', () => new THREE.SphereGeometry(0.32, 6, 5)), mat: shroomSpotMat, x: 0.52, y: 8.45, z: -1.25, sx: 1.1, sy: 1.1, sz: 1.1 },
    { geo: getGeo('in_gsh_sp', () => new THREE.SphereGeometry(0.32, 6, 5)), mat: shroomSpotMat, x: -0.75, y: 8.15, z: -1.35, sx: 0.78, sy: 0.78, sz: 0.78 },
    // Companion medium mushroom & small mushroom
    { geo: makeCurvedTrunkGeo('in_gsh_st2', [[1.15, -0.35, 0.85], [1.65, 1.85, 1.15], [2.15, 3.65, 1.38]], 0.34, 0.22, 8, 7, 1.35), mat: stdMat('#3f6212', { rough: 0.78 }), y: 0 },
    { geo: makeMushroomCapGeo('in_gsh_cp2', 1.58, 1.15, 7, 8), mat: shroomCapMat, x: 2.15, y: 3.45, z: 1.38 },
    { geo: makeCurvedTrunkGeo('in_gsh_st3', [[-1.05, -0.35, -0.78], [-1.48, 1.25, -1.05], [-1.85, 2.38, -1.22]], 0.24, 0.16, 7, 6, 1.3), mat: stdMat('#3f6212', { rough: 0.78 }), y: 0 },
    { geo: makeMushroomCapGeo('in_gsh_cp3', 1.05, 0.78, 6, 12), mat: shroomCapMat, x: -1.85, y: 2.25, z: -1.22 },
    // Hanging glowing spore tendrils
    { geo: getGeo('in_gsh_td', () => new THREE.CylinderGeometry(0.04, 0.015, 2.05, 5)), mat: shroomSpotMat, x: 2.45, y: 5.55, z: 0.75 },
    { geo: getGeo('in_gsh_td', () => new THREE.CylinderGeometry(0.04, 0.015, 2.05, 5)), mat: shroomSpotMat, x: -1.55, y: 5.45, z: 1.25 },
    { geo: getGeo('in_gsh_td', () => new THREE.CylinderGeometry(0.04, 0.015, 2.05, 5)), mat: shroomSpotMat, x: 0.65, y: 5.45, z: -2.05 },
  ];

  // === NEW COLOSSAL ANCIENT VOLCANIC MAGMA TREE (`ancient_volcano_tree`, ~10.8m tall!) ===
  const magmaEmberMat = stdMat('#f97316', { emissive: '#ea580c', emInt: 1.50 });
  const magmaGoldMat = stdMat('#fde047', { emissive: '#f59e0b', emInt: 1.48 });
  const ancientVolcParts = [
    ...buildRootButtresses('in_avt', obsidianBark, 4, 1.95, 1.95, 0.36, 0.14, 0.5),
    { geo: makeCurvedTrunkGeo('in_avt_tr', [[0, -0.5, 0], [-0.32, 2.2, 0.18], [0.24, 4.6, -0.15], [-0.12, 6.8, 0.08]], 0.80, 0.34, 12, 8, 1.52), mat: obsidianBark, y: 0 },
    // 5 jagged gnarled obsidian limbs reaching skyward
    { geo: makeCurvedTrunkGeo('in_avt_b1', [[0.14, 4.4, -0.08], [1.65, 6.2, 0.78], [2.95, 8.65, 1.45]], 0.28, 0.07, 7, 6, 1.0), mat: obsidianBark, y: 0 },
    { geo: makeCurvedTrunkGeo('in_avt_b2', [[-0.08, 4.8, -0.05], [-1.75, 6.6, 0.85], [-3.15, 9.15, 1.35]], 0.26, 0.07, 7, 6, 1.0), mat: obsidianBark, y: 0 },
    { geo: makeCurvedTrunkGeo('in_avt_b3', [[0.06, 5.4, 0.04], [0.95, 7.6, -1.55], [1.75, 9.85, -2.65]], 0.24, 0.06, 7, 6, 1.0), mat: obsidianBark, y: 0 },
    { geo: makeCurvedTrunkGeo('in_avt_b4', [[-0.08, 5.8, 0.02], [-1.25, 7.8, -1.45], [-2.15, 9.65, -2.35]], 0.22, 0.06, 7, 6, 1.0), mat: obsidianBark, y: 0 },
    { geo: makeCurvedTrunkGeo('in_avt_b5', [[-0.12, 6.5, 0.08], [0.18, 8.6, 0.24], [-0.08, 10.65, 0.12]], 0.22, 0.05, 7, 6, 1.0), mat: obsidianBark, y: 0 },
    // Glowing molten magma veins & ember cores inside bark hollows & branch tips!
    { geo: getGeo('in_avt_mv1', () => new THREE.CapsuleGeometry(0.16, 2.4, 4, 6)), mat: magmaEmberMat, x: 0.42, y: 2.65, z: 0.34, rz: -0.14 },
    { geo: getGeo('in_avt_mv2', () => new THREE.CapsuleGeometry(0.13, 1.9, 4, 6)), mat: magmaGoldMat, x: -0.34, y: 4.35, z: -0.28, rz: 0.18 },
    { geo: makeSculptedCanopyGeo('in_avt_em1', 1.15, 0.72, 1.05, 61, 0.85, 1.2), mat: magmaEmberMat, x: 2.95, y: 8.65, z: 1.45 },
    { geo: makeSculptedCanopyGeo('in_avt_em2', 1.10, 0.68, 1.00, 62, 0.85, 1.2), mat: magmaEmberMat, x: -3.15, y: 9.15, z: 1.35 },
    { geo: makeSculptedCanopyGeo('in_avt_em3', 0.95, 0.62, 0.92, 63, 0.85, 1.2), mat: magmaGoldMat, x: -0.08, y: 10.45, z: 0.12 },
    { geo: makeSculptedCanopyGeo('in_avt_em4', 0.90, 0.58, 0.88, 64, 0.85, 1.2), mat: magmaEmberMat, x: 1.75, y: 9.75, z: -2.65 },
  ];

  // === NEW COLOSSAL DESERT SAGUARO MONARCH (`giant_cactus`, ~8.4m tall!) ===
  const giantCactusParts = [
    { geo: makeFlutedCactusGeo('in_gc_mn', 0.54, 7.95, 8), mat: stdMat('#15803d', { rough: 0.78 }), y: 0 },
    // 4 curving vertical candelabra arms
    { geo: makeCurvedTrunkGeo('in_gc_a1', [[0.35, 3.05, 0], [1.35, 3.35, 0.12], [1.62, 4.65, 0.16], [1.62, 6.25, 0.16]], 0.34, 0.30, 10, 8, 1.0), mat: stdMat('#16a34a', { rough: 0.78 }), y: 0 },
    { geo: makeCurvedTrunkGeo('in_gc_a2', [[-0.35, 2.45, 0.12], [-1.38, 2.75, 0.25], [-1.68, 4.15, 0.28], [-1.68, 5.55, 0.28]], 0.33, 0.29, 10, 8, 1.0), mat: stdMat('#16a34a', { rough: 0.78 }), y: 0 },
    { geo: makeCurvedTrunkGeo('in_gc_a3', [[0.08, 3.95, -0.35], [0.18, 4.25, -1.28], [0.22, 5.45, -1.52], [0.22, 6.65, -1.52]], 0.30, 0.26, 9, 8, 1.0), mat: stdMat('#15803d', { rough: 0.78 }), y: 0 },
    { geo: makeCurvedTrunkGeo('in_gc_a4', [[-0.12, 4.65, 0.32], [-0.22, 4.92, 1.15], [-0.24, 5.85, 1.32], [-0.24, 6.75, 1.32]], 0.28, 0.24, 9, 8, 1.0), mat: stdMat('#22c55e', { rough: 0.78 }), y: 0 },
    // Rounded arm caps + vibrant desert crown blossoms
    { geo: getGeo('in_gc_cap', () => new THREE.SphereGeometry(0.28, 8, 6)), mat: stdMat('#16a34a', { rough: 0.78 }), x: 1.62, y: 6.25, z: 0.16 },
    { geo: getGeo('in_gc_cap', () => new THREE.SphereGeometry(0.28, 8, 6)), mat: stdMat('#16a34a', { rough: 0.78 }), x: -1.68, y: 5.55, z: 0.28 },
    { geo: getGeo('in_gc_cap', () => new THREE.SphereGeometry(0.28, 8, 6)), mat: stdMat('#15803d', { rough: 0.78 }), x: 0.22, y: 6.65, z: -1.52, sx: 0.9, sy: 0.9, sz: 0.9 },
    { geo: getGeo('in_gc_fl', () => new THREE.SphereGeometry(0.24, 7, 6)), mat: stdMat('#f472b6', { emissive: '#ec4899', emInt: 0.65 }), y: 8.05 },
    { geo: getGeo('in_gc_fl', () => new THREE.SphereGeometry(0.24, 7, 6)), mat: stdMat('#facc15', { emissive: '#eab308', emInt: 0.55 }), x: 1.62, y: 6.52, z: 0.16, sx: 0.85, sy: 0.85, sz: 0.85 },
    { geo: getGeo('in_gc_fl', () => new THREE.SphereGeometry(0.24, 7, 6)), mat: stdMat('#f472b6', { emissive: '#ec4899', emInt: 0.65 }), x: -1.68, y: 5.82, z: 0.28, sx: 0.85, sy: 0.85, sz: 0.85 },
  ];

  // === NEW COLOSSAL CRYSTAL MONOLITH TREE (`giant_crystal`, ~11.8m tall!) ===
  const crysCyanMat = stdMat('#38bdf8', { emissive: '#0284c7', emInt: 0.88, rough: 0.12, metal: 0.28 });
  const crysVioletMat = stdMat('#a78bfa', { emissive: '#7c3aed', emInt: 0.86, rough: 0.14 });
  const giantCrystalParts = [
    { geo: makeSculptedCanopyGeo('in_gcr_bs', 2.05, 0.95, 1.95, 71, 0.55, 0.95), mat: stdMat('#1e293b', { flat: true, rough: 0.85 }), y: 0.45 },
    { geo: getGeo('in_gcr_1', () => new THREE.ConeGeometry(1.18, 11.4, 6)), mat: crysCyanMat, y: 5.85, rz: 0.05 },
    { geo: getGeo('in_gcr_2', () => new THREE.ConeGeometry(0.84, 7.6, 6)), mat: crysCyanMat, x: 1.48, y: 3.95, z: 0.65, rz: -0.36, rx: 0.14 },
    { geo: getGeo('in_gcr_3', () => new THREE.ConeGeometry(0.78, 6.9, 6)), mat: crysVioletMat, x: -1.42, y: 3.65, z: -0.58, rz: 0.40, rx: -0.16 },
    { geo: getGeo('in_gcr_4', () => new THREE.ConeGeometry(0.68, 5.8, 6)), mat: crysCyanMat, x: -0.45, y: 3.15, z: 1.42, rx: 0.38, rz: 0.15 },
    { geo: getGeo('in_gcr_5', () => new THREE.ConeGeometry(0.64, 5.4, 6)), mat: crysVioletMat, x: 0.65, y: 2.95, z: -1.38, rx: -0.42, rz: -0.14 },
    // Elevated crystal resonance shards near upper spire
    { geo: getGeo('in_gcr_6', () => new THREE.OctahedronGeometry(0.62, 0)), mat: crysCyanMat, x: 1.25, y: 8.65, z: 0.45 },
    { geo: getGeo('in_gcr_6', () => new THREE.OctahedronGeometry(0.62, 0)), mat: crysVioletMat, x: -1.15, y: 9.25, z: -0.55, sx: 0.85, sy: 0.85, sz: 0.85 },
  ];

  // === NEW COLOSSAL REEF CATHEDRAL CORAL TREE (`giant_coral`, ~9.8m tall!) ===
  const coralTrunkMat = stdMat('#f43f5e', { emissive: '#be123c', emInt: 0.30, rough: 0.52 });
  const coralPlateMat = stdMat('#fb7185', { emissive: '#e11d48', emInt: 0.42, rough: 0.46 });
  const coralAnemMat = stdMat('#2dd4bf', { emissive: '#0d9488', emInt: 0.72 });
  const giantCoralParts = [
    { geo: makeSculptedCanopyGeo('in_gco_bs', 1.85, 0.78, 1.75, 81, 0.65, 1.0), mat: stdMat('#334155', { flat: true, rough: 0.85 }), y: 0.35 },
    { geo: makeCurvedTrunkGeo('in_gco_tr', [[0, -0.4, 0], [0.22, 2.2, 0.14], [-0.18, 4.6, -0.12], [0.12, 6.8, 0.08]], 0.58, 0.26, 11, 8, 1.48), mat: coralTrunkMat, y: 0 },
    { geo: makeCurvedTrunkGeo('in_gco_b1', [[0.06, 3.6, 0.05], [1.45, 5.2, 0.85], [2.65, 6.85, 1.35]], 0.28, 0.13, 7, 6, 1.0), mat: coralTrunkMat, y: 0 },
    { geo: makeCurvedTrunkGeo('in_gco_b2', [[-0.08, 3.9, -0.05], [-1.55, 5.5, 0.78], [-2.75, 7.15, 1.25]], 0.26, 0.12, 7, 6, 1.0), mat: coralTrunkMat, y: 0 },
    { geo: makeCurvedTrunkGeo('in_gco_b3', [[0.04, 4.4, -0.06], [0.95, 6.1, -1.45], [1.75, 7.85, -2.45]], 0.24, 0.11, 7, 6, 1.0), mat: coralTrunkMat, y: 0 },
    { geo: makeCurvedTrunkGeo('in_gco_b4', [[-0.06, 4.8, 0.04], [-1.15, 6.5, -1.35], [-1.95, 8.15, -2.15]], 0.22, 0.10, 7, 6, 1.0), mat: coralTrunkMat, y: 0 },
    // Luminous sculpted reef coral table plates crowning every bough!
    { geo: makeSculptedCanopyGeo('in_gco_p1', 2.25, 0.55, 2.15, 82, 0.78, 1.16), mat: coralPlateMat, x: 2.65, y: 7.05, z: 1.35 },
    { geo: makeSculptedCanopyGeo('in_gco_p2', 2.15, 0.52, 2.05, 83, 0.78, 1.16), mat: coralPlateMat, x: -2.75, y: 7.35, z: 1.25 },
    { geo: makeSculptedCanopyGeo('in_gco_p3', 1.95, 0.48, 1.85, 84, 0.78, 1.16), mat: coralPlateMat, x: 1.75, y: 8.05, z: -2.45 },
    { geo: makeSculptedCanopyGeo('in_gco_p4', 1.85, 0.48, 1.75, 85, 0.78, 1.16), mat: coralPlateMat, x: -1.95, y: 8.35, z: -2.15 },
    { geo: makeSculptedCanopyGeo('in_gco_p5', 2.45, 0.62, 2.35, 86, 0.80, 1.18), mat: coralPlateMat, x: 0.12, y: 9.25, z: 0.08 },
    // Glowing turquoise anemones nestled around coral roots
    { geo: makeSculptedCanopyGeo('in_gco_an1', 0.88, 0.56, 0.85, 87, 0.8, 1.15), mat: coralAnemMat, x: 1.15, y: 0.82, z: 1.05 },
    { geo: makeSculptedCanopyGeo('in_gco_an2', 0.74, 0.48, 0.72, 88, 0.8, 1.15), mat: coralAnemMat, x: -1.18, y: 0.74, z: -0.92 },
  ];

  const rawDefs = {
    // === UPGRADED STANDARD TREES (4.5m–6.8m sculpted craft, lean 60 FPS vertex budget!) ===
    oak: [
      { geo: makeCurvedTrunkGeo('in_oak_tr_v2', [[0, -0.35, 0], [0.08, 1.15, 0.04], [-0.06, 2.35, -0.05], [0.04, 3.15, 0.02]], 0.44, 0.22, 6, 6, 1.50), mat: barkMat, y: 0 },
      { geo: makeCurvedTrunkGeo('in_oak_b1_v2', [[0.0, 2.15, 0.0], [0.68, 2.75, 0.34], [1.22, 3.25, 0.56]], 0.18, 0.08, 4, 5, 1.0), mat: barkMat, y: 0 },
      { geo: makeCurvedTrunkGeo('in_oak_b2_v2', [[-0.02, 2.28, -0.02], [-0.66, 2.86, -0.32], [-1.18, 3.32, -0.52]], 0.17, 0.08, 4, 5, 1.0), mat: barkMat, y: 0 },
      { geo: makeSculptedCanopyGeo('in_oc_a_v2', 1.82, 1.28, 1.72, 101), mat: stdMat('#1e9c46', { rough: 0.76 }), x: 0.06, y: 3.92, z: 0.04 },
      { geo: makeSculptedCanopyGeo('in_oc_b_v2', 1.38, 1.02, 1.32, 102), mat: stdMat('#22c55e', { rough: 0.74 }), x: 1.22, y: 3.55, z: 0.56 },
      { geo: makeSculptedCanopyGeo('in_oc_c_v2', 1.34, 0.98, 1.28, 103), mat: stdMat('#15803d', { rough: 0.78 }), x: -1.16, y: 3.48, z: -0.52 },
      { geo: makeSculptedCanopyGeo('in_oc_d_v2', 1.22, 0.92, 1.18, 104), mat: stdMat('#16a34a', { rough: 0.76 }), x: -0.25, y: 3.68, z: 1.15 },
      { geo: makeSculptedCanopyGeo('in_oc_e_v2', 1.18, 0.88, 1.14, 105), mat: stdMat('#4ade80', { rough: 0.72 }), x: 0.14, y: 4.78, z: -0.18 },
    ],
    berry: [
      { geo: makeSculptedCanopyGeo('in_bc1_v2', 0.82, 0.65, 0.78, 111), mat: stdMat('#15803d', { rough: 0.8 }), y: 0.54 },
      { geo: makeSculptedCanopyGeo('in_bc2_v2', 0.58, 0.48, 0.56, 112), mat: stdMat('#22c55e', { rough: 0.78 }), x: 0.44, y: 0.46, z: 0.24 },
      { geo: getGeo('in_br', () => new THREE.SphereGeometry(0.11, 6, 5)), mat: stdMat('#ef4444', { emissive: '#991b1b', emInt: 0.3 }), x: 0.38, y: 0.92, z: 0.42 },
      { geo: getGeo('in_br', () => new THREE.SphereGeometry(0.11, 6, 5)), mat: stdMat('#ef4444', { emissive: '#991b1b', emInt: 0.3 }), x: -0.38, y: 0.80, z: 0.44 },
      { geo: getGeo('in_br', () => new THREE.SphereGeometry(0.11, 6, 5)), mat: stdMat('#ef4444', { emissive: '#991b1b', emInt: 0.3 }), x: 0.08, y: 1.06, z: -0.28 },
    ],
    pine: [
      { geo: makeFlaredTrunkGeo('in_pn_tr_v2', 4.95, 0.38, 0.12, 0.35), mat: deepBarkMat, y: 0 },
      { geo: makeConiferBoughGeo('in_pn_t1', 2.12, 0.56, 1.75, 7, 0.38, 1.1, 0), mat: stdMat('#14532d', { rough: 0.82 }), y: 1.48, ry: 0.0 },
      { geo: makeConiferBoughGeo('in_pn_t2', 1.76, 0.46, 1.62, 7, 0.34, 2.3, 0), mat: stdMat('#166534', { rough: 0.80 }), y: 2.55, ry: 0.65 },
      { geo: makeConiferBoughGeo('in_pn_t3', 1.38, 0.34, 1.48, 6, 0.28, 3.5, 0), mat: stdMat('#15803d', { rough: 0.78 }), y: 3.58, ry: 1.25 },
      { geo: makeConiferBoughGeo('in_pn_t4', 0.98, 0.20, 1.35, 6, 0.20, 4.7, 0), mat: stdMat('#1e9c46', { rough: 0.76 }), y: 4.52, ry: 1.95 },
      { geo: makeConiferBoughGeo('in_pn_t5', 0.58, 0.03, 1.22, 5, 0.12, 5.9, 0), mat: stdMat('#22c55e', { rough: 0.74 }), y: 5.38, ry: 2.55 },
    ],
    snow_pine: [
      { geo: makeFlaredTrunkGeo('in_pn_tr_v2', 4.95, 0.38, 0.12, 0.35), mat: deepBarkMat, y: 0 },
      { geo: makeConiferBoughGeo('in_spn_t1', 2.12, 0.56, 1.75, 7, 0.38, 1.1, 0.25), mat: stdMat('#1e4e5f', { rough: 0.78 }), y: 1.48, ry: 0.0 },
      { geo: makeConiferBoughGeo('in_spn_t2', 1.76, 0.46, 1.62, 7, 0.34, 2.3, 0.42), mat: stdMat('#2c6475', { rough: 0.74 }), y: 2.55, ry: 0.65 },
      { geo: makeConiferBoughGeo('in_spn_t3', 1.38, 0.34, 1.48, 6, 0.28, 3.5, 0.64), mat: stdMat('#5b9fb0', { rough: 0.68 }), y: 3.58, ry: 1.25 },
      { geo: makeConiferBoughGeo('in_spn_t4', 0.98, 0.20, 1.35, 6, 0.20, 4.7, 0.84), mat: stdMat('#bae6fd', { rough: 0.62 }), y: 4.52, ry: 1.95 },
      { geo: makeConiferBoughGeo('in_spn_t5', 0.58, 0.03, 1.22, 5, 0.12, 5.9, 0.95), mat: stdMat('#f0f9ff', { rough: 0.58 }), y: 5.38, ry: 2.55 },
    ],
    palm: palmParts,
    frangipani: [
      { geo: makeCurvedTrunkGeo('in_fr_tr_v2', [[0, -0.3, 0], [0.14, 1.15, 0.04], [0.36, 2.25, 0.12]], 0.30, 0.14, 10, 7, 1.45), mat: barkMat, y: 0 },
      { geo: makeCurvedTrunkGeo('in_fr_b1_v2', [[0.22, 1.65, 0.08], [-0.45, 2.25, -0.22], [-0.88, 2.75, -0.42]], 0.14, 0.07, 6, 6, 1.0), mat: barkMat, y: 0 },
      { geo: makeSculptedCanopyGeo('in_fc1_v2', 1.45, 0.95, 1.38, 121), mat: stdMat('#1ea84a', { rough: 0.74 }), x: 0.38, y: 2.85, z: 0.14 },
      { geo: makeSculptedCanopyGeo('in_fc2_v2', 1.12, 0.82, 1.08, 122), mat: stdMat('#22c55e', { rough: 0.74 }), x: -0.82, y: 2.95, z: -0.38 },
      { geo: makeSculptedCanopyGeo('in_fc3_v2', 1.02, 0.76, 0.98, 123), mat: stdMat('#4ade80', { rough: 0.72 }), x: -0.08, y: 3.55, z: 0.48 },
      { geo: getGeo('in_ff1', () => new THREE.SphereGeometry(0.18, 6, 5)), mat: stdMat('#fef08a', { emissive: '#fef08a', emInt: 0.45 }), x: 0.98, y: 3.35, z: 0.62, sx: 1.2, sy: 1.2, sz: 1.2 },
      { geo: getGeo('in_ff1', () => new THREE.SphereGeometry(0.18, 6, 5)), mat: stdMat('#ffffff', { emissive: '#fef08a', emInt: 0.35 }), x: -0.92, y: 3.45, z: 0.05, sx: 1.2, sy: 1.2, sz: 1.2 },
      { geo: getGeo('in_ff1', () => new THREE.SphereGeometry(0.18, 6, 5)), mat: stdMat('#fef08a', { emissive: '#fef08a', emInt: 0.45 }), x: 0.14, y: 4.02, z: -0.25, sx: 1.2, sy: 1.2, sz: 1.2 },
      { geo: getGeo('in_ff1', () => new THREE.SphereGeometry(0.18, 6, 5)), mat: stdMat('#ffffff', { emissive: '#fef08a', emInt: 0.35 }), x: -0.22, y: 3.92, z: 0.85, sx: 1.1, sy: 1.1, sz: 1.1 },
    ],
    sakura_tree: [
      { geo: makeCurvedTrunkGeo('in_sak_tr_v2', [[0, -0.35, 0], [-0.24, 1.25, 0.08], [0.14, 2.55, -0.06], [0.24, 3.25, 0.04]], 0.42, 0.20, 6, 6, 1.50), mat: sakuraBark, y: 0 },
      { geo: makeCurvedTrunkGeo('in_sak_b1_v2', [[0.10, 2.25, -0.02], [0.88, 2.85, 0.38], [1.48, 3.35, 0.62]], 0.17, 0.07, 4, 5, 1.0), mat: sakuraBark, y: 0 },
      { geo: makeCurvedTrunkGeo('in_sak_b2_v2', [[0.04, 2.38, -0.04], [-0.78, 2.95, -0.35], [-1.38, 3.42, -0.58]], 0.16, 0.07, 4, 5, 1.0), mat: sakuraBark, y: 0 },
      { geo: makeSculptedCanopyGeo('in_sc1_v2', 1.92, 1.18, 1.82, 131, 0.76, 1.14), mat: stdMat('#f9a8d4', { rough: 0.70 }), x: 0.22, y: 4.02, z: 0.06 },
      { geo: makeSculptedCanopyGeo('in_sc2_v2', 1.48, 0.98, 1.42, 132, 0.76, 1.14), mat: stdMat('#fbcfe8', { rough: 0.68 }), x: 1.48, y: 3.62, z: 0.62 },
      { geo: makeSculptedCanopyGeo('in_sc3_v2', 1.42, 0.94, 1.36, 133, 0.74, 1.12), mat: stdMat('#f472b6', { rough: 0.70 }), x: -1.36, y: 3.58, z: -0.56 },
      { geo: makeSculptedCanopyGeo('in_sc4_v2', 1.24, 0.84, 1.18, 134, 0.78, 1.15), mat: stdMat('#fce7f3', { rough: 0.66 }), x: 0.12, y: 4.82, z: -0.18 },
      { geo: makeSculptedCanopyGeo('in_sc5_v2', 1.15, 0.78, 1.12, 135, 0.76, 1.12), mat: stdMat('#f9a8d4', { rough: 0.70 }), x: -0.18, y: 3.72, z: 1.22 },
      { geo: getGeo('in_sc_gd', () => new THREE.CylinderGeometry(0.07, 0.015, 1.35, 5)), mat: stdMat('#fbcfe8', { rough: 0.70 }), x: 1.75, y: 2.55, z: 0.85 },
      { geo: getGeo('in_sc_gd', () => new THREE.CylinderGeometry(0.07, 0.015, 1.35, 5)), mat: stdMat('#f9a8d4', { rough: 0.70 }), x: -1.55, y: 2.52, z: -0.78 },
    ],
    cactus: [
      { geo: makeFlutedCactusGeo('in_cb_v2', 0.34, 3.25, 8), mat: stdMat('#15803d', { rough: 0.80 }), y: 0 },
      { geo: makeCurvedTrunkGeo('in_ca1_v2', [[0.22, 1.32, 0], [0.76, 1.48, 0.05], [0.92, 2.25, 0.06]], 0.21, 0.18, 7, 7, 1.0), mat: stdMat('#16a34a', { rough: 0.80 }), y: 0 },
      { geo: makeCurvedTrunkGeo('in_ca2_v2', [[-0.22, 1.08, -0.04], [-0.74, 1.24, -0.08], [-0.88, 1.98, -0.08]], 0.20, 0.17, 7, 7, 1.0), mat: stdMat('#16a34a', { rough: 0.80 }), y: 0 },
      { geo: getGeo('in_cfl', () => new THREE.SphereGeometry(0.15, 6, 5)), mat: stdMat('#f472b6', { emissive: '#ec4899', emInt: 0.45 }), y: 3.34 },
      { geo: getGeo('in_cfl', () => new THREE.SphereGeometry(0.15, 6, 5)), mat: stdMat('#facc15', { emissive: '#eab308', emInt: 0.42 }), x: 0.92, y: 2.34, z: 0.06, sx: 0.82, sy: 0.82, sz: 0.82 },
    ],
    // === NEW COLOSSAL / ANCIENT HERO-SCALE BIOME FLORA (9.5m – 16.5m TALL!) ===
    great_oak: greatOakParts,
    giant_pine: buildGiantPine(false),
    giant_snow_pine: buildGiantPine(true),
    great_sakura: greatSakuraParts,
    giant_palm: giantPalmParts,
    giant_bamboo: giantBambooParts,
    giant_shroom: giantShroomParts,
    ancient_volcano_tree: ancientVolcParts,
    giant_cactus: giantCactusParts,
    giant_crystal: giantCrystalParts,
    giant_coral: giantCoralParts,
    flower: [
      { geo: getGeo('in_flst', () => new THREE.CylinderGeometry(0.03, 0.04, 0.32, 5)), mat: stdMat('#16a34a'), y: 0.16 },
      { geo: getGeo('in_flb', () => new THREE.DodecahedronGeometry(0.18, 0)), mat: stdMat('#fde047', { emissive: '#fde047', emInt: 0.3 }), y: 0.34 },
    ],
    rock: [
      { geo: getGeo('in_rk1', () => new THREE.DodecahedronGeometry(0.72, 0)), mat: stdMat('#78716c', { flat: true, rough: 0.86 }), y: 0.42 },
      { geo: getGeo('in_rk2', () => new THREE.DodecahedronGeometry(0.42, 0)), mat: stdMat('#a8a29e', { flat: true, rough: 0.84 }), x: 0.56, y: 0.26, z: 0.25 },
      { geo: getGeo('in_rk3', () => new THREE.DodecahedronGeometry(0.32, 0)), mat: stdMat('#57534e', { flat: true, rough: 0.88 }), x: -0.48, y: 0.22, z: -0.28 },
    ],
    ore: [
      { geo: getGeo('in_or1', () => new THREE.DodecahedronGeometry(0.74, 0)), mat: stdMat('#475569', { flat: true, rough: 0.84 }), y: 0.44 },
      { geo: getGeo('in_or2', () => new THREE.OctahedronGeometry(0.34, 0)), mat: stdMat('#38bdf8', { emissive: '#0284c7', emInt: 0.85, metal: 0.5, rough: 0.18 }), x: 0.28, y: 0.82, z: 0.22, rz: -0.35 },
      { geo: getGeo('in_or3', () => new THREE.OctahedronGeometry(0.24, 0)), mat: stdMat('#fbbf24', { emissive: '#d97706', emInt: 0.6, metal: 0.65, rough: 0.22 }), x: -0.28, y: 0.72, z: -0.2, rz: 0.4 },
    ],
    lavaRock: [
      { geo: getGeo('in_lr1', () => new THREE.DodecahedronGeometry(0.78, 0)), mat: stdMat('#1c1917', { flat: true, rough: 0.86 }), y: 0.46 },
      { geo: getGeo('in_lr2', () => new THREE.OctahedronGeometry(0.32, 0)), mat: stdMat('#f97316', { emissive: '#ea580c', emInt: 1.35 }), x: 0.22, y: 0.78, z: 0.24 },
      { geo: getGeo('in_lr3', () => new THREE.OctahedronGeometry(0.22, 0)), mat: stdMat('#fde047', { emissive: '#f59e0b', emInt: 1.4 }), x: -0.26, y: 0.64, z: -0.18 },
    ],
    crystal_spire: [
      // Upgraded tall multi-crystal glowing cluster on stone plinth (~5.2m)
      { geo: makeSculptedCanopyGeo('in_csb_v2', 1.15, 0.52, 1.08, 141, 0.6, 0.95), mat: stdMat('#334155', { flat: true, rough: 0.85 }), y: 0.32 },
      { geo: getGeo('in_cs1_v2', () => new THREE.ConeGeometry(0.72, 4.95, 6)), mat: stdMat('#38bdf8', { emissive: '#0284c7', emInt: 0.85, rough: 0.14, metal: 0.25 }), y: 2.55, rz: 0.06 },
      { geo: getGeo('in_cs2_v2', () => new THREE.ConeGeometry(0.48, 3.25, 6)), mat: stdMat('#7dd3fc', { emissive: '#0ea5e9', emInt: 0.78, rough: 0.16 }), x: 0.78, y: 1.65, z: 0.34, rz: -0.38 },
      { geo: getGeo('in_cs3_v2', () => new THREE.ConeGeometry(0.42, 2.85, 6)), mat: stdMat('#818cf8', { emissive: '#6366f1', emInt: 0.75, rough: 0.18 }), x: -0.74, y: 1.48, z: -0.32, rz: 0.42 },
      { geo: getGeo('in_cs4_v2', () => new THREE.ConeGeometry(0.36, 2.35, 6)), mat: stdMat('#22d3ee', { emissive: '#06b6d4', emInt: 0.8, rough: 0.14 }), x: -0.18, y: 1.25, z: 0.72, rx: 0.36 },
    ],
    coral_tree: [
      // Upgraded lush branching luminous reef coral (~4.4m)
      { geo: makeSculptedCanopyGeo('in_crb_v2', 0.88, 0.42, 0.84, 151, 0.65, 1.0), mat: stdMat('#475569', { flat: true }), y: 0.26 },
      { geo: makeCurvedTrunkGeo('in_cr1_v2', [[0, -0.2, 0], [0.14, 1.25, 0.08], [-0.1, 2.55, -0.06], [0.06, 3.65, 0.04]], 0.28, 0.13, 9, 7, 1.4), mat: coralTrunkMat, y: 0 },
      { geo: makeCurvedTrunkGeo('in_cr2_v2', [[0.06, 1.75, 0.04], [0.68, 2.45, 0.32], [1.22, 3.15, 0.52]], 0.16, 0.08, 6, 6, 1.0), mat: coralTrunkMat, y: 0 },
      { geo: makeCurvedTrunkGeo('in_cr3_v2', [[-0.04, 1.95, -0.02], [-0.66, 2.65, -0.28], [-1.18, 3.25, -0.45]], 0.15, 0.07, 6, 6, 1.0), mat: coralTrunkMat, y: 0 },
      { geo: makeSculptedCanopyGeo('in_crp1_v2', 1.18, 0.34, 1.12, 152, 0.78, 1.15), mat: stdMat('#fb7185', { emissive: '#e11d48', emInt: 0.38, rough: 0.48 }), x: 0.08, y: 3.85, z: 0.04 },
      { geo: makeSculptedCanopyGeo('in_crp2_v2', 0.92, 0.28, 0.88, 153, 0.78, 1.15), mat: stdMat('#fda4af', { emissive: '#f43f5e', emInt: 0.35, rough: 0.48 }), x: 1.22, y: 3.25, z: 0.52 },
      { geo: makeSculptedCanopyGeo('in_crp3_v2', 0.86, 0.28, 0.82, 154, 0.78, 1.15), mat: stdMat('#f472b6', { emissive: '#db2777', emInt: 0.35, rough: 0.48 }), x: -1.18, y: 3.35, z: -0.45 },
      { geo: makeSculptedCanopyGeo('in_cr4_v2', 0.48, 0.32, 0.46, 155, 0.8, 1.15), mat: stdMat('#2dd4bf', { emissive: '#0d9488', emInt: 0.55 }), x: 0.52, y: 0.52, z: 0.48 },
    ],

    // === NEW RICH BIOME-SPECIFIC PLANTS & ENVIRONMENTAL OBJECTS (v6 + v37) ===
    // 1. Meadow & Village
    hay_bale: [
      { geo: getGeo('in_hay', () => { const g = new THREE.CylinderGeometry(0.56, 0.56, 1.1, 10); g.rotateZ(Math.PI / 2); return g; }), mat: stdMat('#eab308', { rough: 0.92 }), y: 0.54 },
      { geo: getGeo('in_hbd', () => { const g = new THREE.TorusGeometry(0.57, 0.04, 5, 14); g.rotateY(Math.PI / 2); return g; }), mat: stdMat('#92400e', { rough: 0.9 }), x: -0.26, y: 0.54 },
      { geo: getGeo('in_hbd', () => { const g = new THREE.TorusGeometry(0.57, 0.04, 5, 14); g.rotateY(Math.PI / 2); return g; }), mat: stdMat('#92400e', { rough: 0.9 }), x: 0.26, y: 0.54 },
    ],
    wild_bush: [
      { geo: makeSculptedCanopyGeo('in_wb1_v2', 0.82, 0.64, 0.78, 161), mat: stdMat('#16a34a', { rough: 0.8 }), y: 0.54 },
      { geo: makeSculptedCanopyGeo('in_wb2_v2', 0.58, 0.48, 0.56, 162), mat: stdMat('#22c55e', { rough: 0.78 }), x: 0.48, y: 0.44, z: 0.22 },
      { geo: getGeo('in_wbf', () => new THREE.SphereGeometry(0.1, 6, 5)), mat: stdMat('#fef08a', { emissive: '#facc15', emInt: 0.3 }), x: 0.32, y: 0.98, z: 0.28 },
      { geo: getGeo('in_wbf', () => new THREE.SphereGeometry(0.1, 6, 5)), mat: stdMat('#f472b6', { emissive: '#ec4899', emInt: 0.25 }), x: -0.36, y: 0.88, z: -0.22 },
    ],
    sunflower: [
      { geo: getGeo('in_sfst', () => new THREE.CylinderGeometry(0.045, 0.06, 1.35, 6)), mat: stdMat('#15803d'), y: 0.68 },
      { geo: getGeo('in_sfp', () => new THREE.CylinderGeometry(0.32, 0.32, 0.07, 10)), mat: stdMat('#facc15', { emissive: '#eab308', emInt: 0.25 }), y: 1.36, z: 0.06, rx: 1.25 },
      { geo: getGeo('in_sfc', () => new THREE.SphereGeometry(0.16, 8, 6)), mat: stdMat('#451a03', { rough: 0.9 }), y: 1.36, z: 0.12 },
    ],
    // 2. Forest
    fallen_log: [
      { geo: getGeo('in_flg', () => { const g = new THREE.CylinderGeometry(0.28, 0.34, 2.2, 8); g.rotateZ(Math.PI / 2); return g; }), mat: barkMat, y: 0.28 },
      { geo: getGeo('in_fms', () => new THREE.DodecahedronGeometry(0.26, 0)), mat: stdMat('#22c55e', { flat: true }), x: -0.35, y: 0.48, z: 0.06 },
      { geo: getGeo('in_fmt', () => new THREE.ConeGeometry(0.14, 0.16, 7)), mat: stdMat('#ef4444'), x: 0.42, y: 0.62, z: 0.04 },
    ],
    red_mushroom: [
      { geo: getGeo('in_rmst', () => new THREE.CylinderGeometry(0.09, 0.13, 0.45, 7)), mat: stdMat('#fef3c7', { rough: 0.78 }), y: 0.22 },
      { geo: getGeo('in_rmcp', () => new THREE.SphereGeometry(0.36, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58)), mat: stdMat('#dc2626', { rough: 0.45 }), y: 0.4 },
      { geo: getGeo('in_rmst2', () => new THREE.CylinderGeometry(0.06, 0.08, 0.28, 6)), mat: stdMat('#fef3c7'), x: 0.36, y: 0.14, z: 0.18 },
      { geo: getGeo('in_rmcp2', () => new THREE.SphereGeometry(0.22, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.58)), mat: stdMat('#ef4444'), x: 0.36, y: 0.25, z: 0.18 },
    ],
    tree_stump: [
      { geo: makeFlaredTrunkGeo('in_tst', 0.68, 0.42, 0.35), mat: barkMat, y: 0 },
      { geo: getGeo('in_tstp', () => new THREE.CylinderGeometry(0.34, 0.34, 0.05, 8)), mat: stdMat('#d6b278', { rough: 0.85 }), y: 0.68 },
      { geo: getGeo('in_tspr', () => new THREE.ConeGeometry(0.14, 0.36, 5)), mat: stdMat('#4ade80'), x: 0.24, y: 0.84, z: 0.1, rz: -0.3 },
    ],
    fern_bush: [
      { geo: getGeo('in_fnb', () => new THREE.ConeGeometry(0.75, 0.62, 6)), mat: stdMat('#15803d', { flat: true, rough: 0.76 }), y: 0.31 },
      { geo: getGeo('in_fnb2', () => new THREE.ConeGeometry(0.55, 0.78, 6)), mat: stdMat('#22c55e', { flat: true, rough: 0.72 }), y: 0.46, ry: 0.5 },
    ],
    // 3. Lake & Shore
    cattail: [
      { geo: getGeo('in_ct1', () => new THREE.CylinderGeometry(0.03, 0.04, 1.35, 5)), mat: stdMat('#4d7c0f'), y: 0.68 },
      { geo: getGeo('in_cth', () => new THREE.CapsuleGeometry(0.075, 0.26, 4, 6)), mat: stdMat('#78350f'), y: 1.18 },
      { geo: getGeo('in_ct1', () => new THREE.CylinderGeometry(0.03, 0.04, 1.35, 5)), mat: stdMat('#65a30d'), x: 0.22, y: 0.56, z: 0.12, rz: -0.14 },
      { geo: getGeo('in_cth', () => new THREE.CapsuleGeometry(0.075, 0.26, 4, 6)), mat: stdMat('#78350f'), x: 0.3, y: 1.04, z: 0.12, rz: -0.14 },
    ],
    lotus_flower: [
      { geo: getGeo('in_ltp', () => new THREE.CylinderGeometry(0.58, 0.58, 0.06, 10)), mat: stdMat('#16a34a', { rough: 0.6 }), y: 0.04 },
      { geo: getGeo('in_ltf', () => new THREE.ConeGeometry(0.28, 0.28, 7)), mat: stdMat('#f472b6', { emissive: '#ec4899', emInt: 0.35 }), y: 0.18, rx: Math.PI },
      { geo: getGeo('in_ltc', () => new THREE.SphereGeometry(0.1, 6, 5)), mat: stdMat('#fde047', { emissive: '#facc15', emInt: 0.5 }), y: 0.24 },
    ],
    driftwood: [
      { geo: getGeo('in_dfw', () => { const g = new THREE.CapsuleGeometry(0.15, 1.4, 4, 7); g.rotateZ(1.38); return g; }), mat: stdMat('#a8a29e', { rough: 0.92 }), y: 0.18 },
      { geo: getGeo('in_dfr', () => new THREE.DodecahedronGeometry(0.32, 0)), mat: stdMat('#78716c', { flat: true }), x: 0.52, y: 0.2, z: 0.22 },
    ],
    // 4. Desert
    agave: [
      { geo: getGeo('in_ag1', () => new THREE.ConeGeometry(0.22, 1.1, 5)), mat: stdMat('#0f766e', { flat: true, rough: 0.72 }), y: 0.52 },
      { geo: getGeo('in_ag2', () => new THREE.ConeGeometry(0.18, 0.92, 5)), mat: stdMat('#14b8a6', { flat: true, rough: 0.7 }), x: 0.34, y: 0.42, rz: -0.68 },
      { geo: getGeo('in_ag2', () => new THREE.ConeGeometry(0.18, 0.92, 5)), mat: stdMat('#14b8a6', { flat: true, rough: 0.7 }), x: -0.34, y: 0.42, rz: 0.68 },
      { geo: getGeo('in_ag2', () => new THREE.ConeGeometry(0.18, 0.92, 5)), mat: stdMat('#0d9488', { flat: true, rough: 0.7 }), z: 0.34, y: 0.42, rx: 0.68 },
      { geo: getGeo('in_ag2', () => new THREE.ConeGeometry(0.18, 0.92, 5)), mat: stdMat('#0d9488', { flat: true, rough: 0.7 }), z: -0.34, y: 0.42, rx: -0.68 },
    ],
    sand_pot: [
      { geo: getGeo('in_sp1', () => new THREE.SphereGeometry(0.36, 9, 7)), mat: stdMat('#b45309', { rough: 0.78 }), y: 0.34 },
      { geo: getGeo('in_spn', () => new THREE.CylinderGeometry(0.18, 0.14, 0.28, 8)), mat: stdMat('#92400e', { rough: 0.78 }), y: 0.72 },
      { geo: getGeo('in_sp2', () => new THREE.SphereGeometry(0.24, 8, 6)), mat: stdMat('#c2410c', { rough: 0.8 }), x: 0.46, y: 0.22, z: 0.2 },
    ],
    dead_bush: [
      { geo: getGeo('in_db1', () => new THREE.CylinderGeometry(0.04, 0.08, 0.82, 5)), mat: stdMat('#78350f'), y: 0.4, rz: 0.25 },
      { geo: getGeo('in_db1', () => new THREE.CylinderGeometry(0.04, 0.08, 0.82, 5)), mat: stdMat('#92400e'), x: 0.16, y: 0.38, z: 0.1, rz: -0.45 },
      { geo: getGeo('in_db1', () => new THREE.CylinderGeometry(0.04, 0.08, 0.82, 5)), mat: stdMat('#78350f'), x: -0.14, y: 0.35, z: -0.14, rx: -0.45 },
    ],
    // 5. Volcano
    obsidian_spike: [
      { geo: getGeo('in_obs1', () => new THREE.ConeGeometry(0.55, 3.15, 5)), mat: stdMat('#1e1b4b', { metal: 0.55, rough: 0.22, emissive: '#4c1d95', emInt: 0.25 }), y: 1.52, rz: 0.12 },
      { geo: getGeo('in_obs2', () => new THREE.ConeGeometry(0.36, 2.05, 5)), mat: stdMat('#312e81', { metal: 0.55, rough: 0.22 }), x: 0.58, y: 0.96, z: 0.24, rz: -0.38 },
    ],
    magma_vent: [
      { geo: getGeo('in_mgv', () => new THREE.CylinderGeometry(0.45, 0.92, 0.68, 8)), mat: stdMat('#292524', { flat: true, rough: 0.9 }), y: 0.34 },
      { geo: getGeo('in_mgl', () => new THREE.CylinderGeometry(0.36, 0.36, 0.12, 8)), mat: stdMat('#f97316', { emissive: '#ea580c', emInt: 1.6 }), y: 0.66 },
    ],
    charred_tree: [
      // Upgraded tall gnarled volcanic deadwood tree (~5.2m) with glowing magma embers
      { geo: makeCurvedTrunkGeo('in_cht_v2', [[0, -0.35, 0], [-0.16, 1.55, 0.08], [0.18, 3.25, -0.12], [-0.06, 4.75, 0.06]], 0.42, 0.14, 10, 7, 1.48), mat: obsidianBark, y: 0 },
      { geo: makeCurvedTrunkGeo('in_chb1_v2', [[0.06, 2.55, -0.04], [0.78, 3.35, 0.34], [1.35, 4.35, 0.58]], 0.16, 0.05, 6, 5, 1.0), mat: obsidianBark, y: 0 },
      { geo: makeCurvedTrunkGeo('in_chb2_v2', [[-0.04, 2.85, 0.04], [-0.74, 3.65, -0.32], [-1.25, 4.65, -0.52]], 0.14, 0.05, 6, 5, 1.0), mat: obsidianBark, y: 0 },
      { geo: getGeo('in_che_v2', () => new THREE.OctahedronGeometry(0.22, 0)), mat: stdMat('#f97316', { emissive: '#f97316', emInt: 1.55 }), x: 0.18, y: 1.95, z: 0.24 },
      { geo: getGeo('in_che_v2', () => new THREE.OctahedronGeometry(0.22, 0)), mat: stdMat('#fde047', { emissive: '#f59e0b', emInt: 1.55 }), x: 1.32, y: 4.32, z: 0.56, sx: 0.85, sy: 0.85, sz: 0.85 },
    ],
    // 6. Tundra
    ice_crystal: [
      { geo: getGeo('in_ic1_v2', () => new THREE.ConeGeometry(0.56, 3.05, 6)), mat: stdMat('#bae6fd', { trans: true, op: 0.86, rough: 0.1, metal: 0.2, emissive: '#38bdf8', emInt: 0.42 }), y: 1.48, rz: 0.08 },
      { geo: getGeo('in_ic2_v2', () => new THREE.ConeGeometry(0.36, 1.95, 6)), mat: stdMat('#e0f2fe', { trans: true, op: 0.86, rough: 0.1, emissive: '#7dd3fc', emInt: 0.38 }), x: 0.54, y: 0.94, z: 0.22, rz: -0.36 },
      { geo: getGeo('in_ic2_v2', () => new THREE.ConeGeometry(0.36, 1.95, 6)), mat: stdMat('#7dd3fc', { trans: true, op: 0.86, rough: 0.12 }), x: -0.48, y: 0.84, z: -0.22, rz: 0.42 },
    ],
    frozen_bush: [
      { geo: makeSculptedCanopyGeo('in_fzb1_v2', 0.74, 0.58, 0.72, 171), mat: stdMat('#93c5fd', { rough: 0.72 }), y: 0.50 },
      { geo: makeSculptedCanopyGeo('in_fzb2_v2', 0.56, 0.46, 0.54, 172), mat: stdMat('#f0f9ff', { rough: 0.68 }), x: 0.26, y: 0.74, z: 0.16 },
    ],
    // 7. Swamp
    glow_shroom: [
      // Upgraded tall luminous sculpted swamp mushroom cluster (~3.2m)
      { geo: makeCurvedTrunkGeo('in_gsst_v2', [[0, -0.2, 0], [-0.08, 0.95, 0.05], [0.06, 2.05, -0.04]], 0.28, 0.18, 8, 7, 1.38), mat: stdMat('#3f6212', { rough: 0.78 }), y: 0 },
      { geo: makeMushroomCapGeo('in_gscp_v2', 1.15, 0.78, 7, 181), mat: stdMat('#84cc16', { emissive: '#65a30d', emInt: 0.88, rough: 0.36 }), x: 0.06, y: 1.92, z: -0.04 },
      { geo: makeCurvedTrunkGeo('in_gsst2_v2', [[0.65, -0.2, 0.32], [0.85, 0.65, 0.42], [0.98, 1.25, 0.48]], 0.15, 0.10, 6, 6, 1.3), mat: stdMat('#3f6212', { rough: 0.78 }), y: 0 },
      { geo: makeMushroomCapGeo('in_gscp2_v2', 0.62, 0.44, 6, 182), mat: stdMat('#a3e635', { emissive: '#84cc16', emInt: 0.95, rough: 0.36 }), x: 0.98, y: 1.18, z: 0.48 },
      { geo: getGeo('in_gssp_v2', () => new THREE.SphereGeometry(0.14, 6, 5)), mat: stdMat('#ecfccb', { emissive: '#bef264', emInt: 1.4 }), x: 0.45, y: 2.38, z: 0.38 },
      { geo: getGeo('in_gssp_v2', () => new THREE.SphereGeometry(0.14, 6, 5)), mat: stdMat('#ecfccb', { emissive: '#bef264', emInt: 1.4 }), x: -0.35, y: 2.42, z: -0.32, sx: 0.85, sy: 0.85, sz: 0.85 },
    ],
    toxic_bulb: [
      { geo: getGeo('in_txb', () => new THREE.SphereGeometry(0.42, 9, 7)), mat: stdMat('#4d7c0f', { rough: 0.45, emissive: '#84cc16', emInt: 0.55 }), y: 0.42 },
      { geo: getGeo('in_txp', () => new THREE.SphereGeometry(0.16, 7, 5)), mat: stdMat('#bef264', { emissive: '#a3e635', emInt: 1.25 }), x: 0.22, y: 0.78, z: 0.16 },
    ],
    // 8. Astral
    star_flower: [
      { geo: getGeo('in_stfs', () => new THREE.CylinderGeometry(0.04, 0.06, 0.68, 5)), mat: stdMat('#6d28d9'), y: 0.34 },
      { geo: getGeo('in_stfb', () => new THREE.OctahedronGeometry(0.28, 0)), mat: stdMat('#e879f9', { emissive: '#c084fc', emInt: 1.3 }), y: 0.78 },
    ],
    // 9. Pulau Bali & Sakura Bamboo
    bamboo_cluster: [
      // Upgraded tall curved segmented bamboo grove (~6.4m) with baked node rings & lush feathery leaf sprays!
      { geo: makeBambooCulmGeo('in_bam1_v2', [[0, -0.3, 0], [0.12, 2.2, 0.06], [0.28, 4.4, 0.14], [0.42, 6.2, 0.18]], 0.14, 0.08, 6, 5), mat: stdMat('#65a30d', { rough: 0.54 }), y: 0 },
      { geo: makeBambooCulmGeo('in_bam2_v2', [[0.42, -0.3, 0.22], [0.58, 1.9, 0.34], [0.78, 3.9, 0.48], [0.96, 5.4, 0.58]], 0.12, 0.07, 6, 5), mat: stdMat('#84cc16', { rough: 0.54 }), y: 0 },
      { geo: makeBambooCulmGeo('in_bam3_v2', [[-0.38, -0.3, -0.24], [-0.52, 1.7, -0.34], [-0.72, 3.5, -0.46], [-0.88, 4.85, -0.56]], 0.11, 0.06, 6, 5), mat: stdMat('#4d7c0f', { rough: 0.56 }), y: 0 },
      { geo: makeBambooCulmGeo('in_bam4_v2', [[0.14, -0.3, -0.42], [0.22, 1.5, -0.58], [0.34, 3.1, -0.76], [0.44, 4.35, -0.92]], 0.10, 0.06, 5, 5), mat: stdMat('#65a30d', { rough: 0.54 }), y: 0 },
      { geo: makeSculptedCanopyGeo('in_baml1_v2', 1.32, 0.72, 1.24, 191, 0.72, 1.14), mat: stdMat('#4ade80', { rough: 0.70 }), x: 0.42, y: 6.05, z: 0.18 },
      { geo: makeSculptedCanopyGeo('in_baml2_v2', 1.08, 0.62, 1.02, 192, 0.70, 1.12), mat: stdMat('#22c55e', { rough: 0.72 }), x: 0.94, y: 5.25, z: 0.56 },
      { geo: makeSculptedCanopyGeo('in_baml3_v2', 0.98, 0.58, 0.94, 193, 0.70, 1.12), mat: stdMat('#4ade80', { rough: 0.70 }), x: -0.84, y: 4.72, z: -0.54 },
    ],
    banana_tree: [
      { geo: makeFlaredTrunkGeo('in_bnt_v2', 2.85, 0.30, 0.18, 0.3), mat: stdMat('#4d7c0f', { rough: 0.75 }), y: 0 },
      { geo: bananaFrondGeo, mat: stdMat('#22c55e', { rough: 0.62, side: THREE.DoubleSide }), y: 2.82, ry: 0, rx: 0.04 },
      { geo: bananaFrondGeo, mat: stdMat('#16a34a', { rough: 0.65, side: THREE.DoubleSide }), y: 2.82, ry: 1.05, rx: 0.08 },
      { geo: bananaFrondGeo, mat: stdMat('#22c55e', { rough: 0.62, side: THREE.DoubleSide }), y: 2.82, ry: 2.10, rx: 0.04 },
      { geo: bananaFrondGeo, mat: stdMat('#16a34a', { rough: 0.65, side: THREE.DoubleSide }), y: 2.82, ry: 3.15, rx: 0.08 },
      { geo: bananaFrondGeo, mat: stdMat('#22c55e', { rough: 0.62, side: THREE.DoubleSide }), y: 2.82, ry: 4.20, rx: 0.04 },
      { geo: bananaFrondGeo, mat: stdMat('#4ade80', { rough: 0.60, side: THREE.DoubleSide }), y: 2.94, ry: 5.25, rx: -0.26, sx: 0.82, sy: 0.82, sz: 0.82 },
      { geo: getGeo('in_bnb', () => new THREE.ConeGeometry(0.24, 0.68, 6)), mat: stdMat('#facc15', { rough: 0.5 }), x: 0.30, y: 2.42, z: 0.22, rx: Math.PI },
    ],
    canang_shrine: [
      // Traditional Balinese mini offering pedestal (Pelinggih) with colorful Canang Sari flowers
      { geo: getGeo('in_cns1', () => new THREE.BoxGeometry(0.75, 1.15, 0.75)), mat: stdMat('#78716c', { map: getStoneTex('#78716c', '#44403c'), texKey: 'st_cn', rough: 0.85 }), y: 0.58 },
      { geo: getGeo('in_cns2', () => new THREE.BoxGeometry(0.95, 0.18, 0.95)), mat: stdMat('#57534e', { rough: 0.85 }), y: 1.22 },
      { geo: getGeo('in_cnsf', () => new THREE.CylinderGeometry(0.28, 0.28, 0.12, 6)), mat: stdMat('#facc15', { emissive: '#f59e0b', emInt: 0.35 }), y: 1.38 },
      { geo: getGeo('in_cnsr', () => new THREE.ConeGeometry(0.72, 0.52, 4)), mat: stdMat('#292524', { flat: true }), y: 1.92, ry: Math.PI / 4 },
    ],
    // 10. Sakura
    zen_rock: [
      { geo: getGeo('in_zr1', () => new THREE.DodecahedronGeometry(0.68, 0)), mat: stdMat('#64748b', { flat: true, rough: 0.85 }), y: 0.36 },
      { geo: getGeo('in_zr2', () => new THREE.DodecahedronGeometry(0.42, 0)), mat: stdMat('#94a3b8', { flat: true, rough: 0.82 }), y: 0.94 },
      { geo: getGeo('in_zr3', () => new THREE.DodecahedronGeometry(0.24, 0)), mat: stdMat('#cbd5e1', { flat: true, rough: 0.8 }), y: 1.36 },
    ],
    pink_bush: [
      { geo: makeSculptedCanopyGeo('in_pkb1_v2', 0.78, 0.60, 0.74, 201, 0.76, 1.12), mat: stdMat('#f472b6', { rough: 0.74 }), y: 0.52 },
      { geo: makeSculptedCanopyGeo('in_pkb2_v2', 0.56, 0.46, 0.54, 202, 0.78, 1.14), mat: stdMat('#fbcfe8', { rough: 0.70 }), x: 0.44, y: 0.44, z: 0.22 },
    ],
    // 11. Crystal Canyon
    prism_cluster: [
      { geo: getGeo('in_prc1', () => new THREE.OctahedronGeometry(0.68, 0)), mat: stdMat('#22d3ee', { emissive: '#06b6d4', emInt: 0.95, rough: 0.12, metal: 0.3 }), y: 1.35 },
      { geo: getGeo('in_prc2', () => new THREE.OctahedronGeometry(0.42, 0)), mat: stdMat('#a855f7', { emissive: '#9333ea', emInt: 0.9, rough: 0.14 }), x: 0.68, y: 0.88, z: 0.24 },
    ],
    crystal_flower: [
      { geo: getGeo('in_crf', () => new THREE.OctahedronGeometry(0.28, 0)), mat: stdMat('#7dd3fc', { emissive: '#38bdf8', emInt: 1.1, rough: 0.1 }), y: 0.34 },
      { geo: getGeo('in_crfb', () => new THREE.CylinderGeometry(0.36, 0.42, 0.12, 6)), mat: stdMat('#1e3a8a'), y: 0.08 },
    ],
    // 12. Undersea Kingdom
    sea_kelp: [
      // Tall gracefully undulating undersea kelp ribbons (~4.8m!)
      { geo: makeCurvedTrunkGeo('in_klp1_v2', [[0, -0.2, 0], [0.24, 1.45, 0.12], [-0.20, 3.05, -0.10], [0.28, 4.65, 0.08]], 0.16, 0.06, 11, 6, 1.0), mat: stdMat('#10b981', { emissive: '#059669', emInt: 0.42, rough: 0.48 }), y: 0 },
      { geo: makeCurvedTrunkGeo('in_klp2_v2', [[0.38, -0.2, 0.20], [0.18, 1.25, 0.28], [0.52, 2.55, 0.12], [0.30, 3.85, 0.24]], 0.13, 0.05, 10, 6, 1.0), mat: stdMat('#34d399', { emissive: '#10b981', emInt: 0.42, rough: 0.48 }), y: 0 },
      { geo: makeCurvedTrunkGeo('in_klp3_v2', [[-0.32, -0.2, -0.18], [-0.14, 1.05, -0.26], [-0.46, 2.25, -0.10], [-0.24, 3.35, -0.22]], 0.12, 0.04, 9, 6, 1.0), mat: stdMat('#059669', { emissive: '#047857', emInt: 0.38, rough: 0.5 }), y: 0 },
    ],
    giant_clam: [
      { geo: getGeo('in_clm1', () => new THREE.CylinderGeometry(0.74, 0.62, 0.24, 10)), mat: stdMat('#c084fc', { rough: 0.48 }), y: 0.14 },
      { geo: getGeo('in_clm2', () => new THREE.CylinderGeometry(0.72, 0.64, 0.2, 10)), mat: stdMat('#a855f7', { rough: 0.48 }), y: 0.52, z: -0.22, rx: -0.62 },
      { geo: getGeo('in_prl', () => new THREE.SphereGeometry(0.24, 10, 8)), mat: stdMat('#f0f9ff', { emissive: '#bae6fd', emInt: 1.2, rough: 0.08, metal: 0.2 }), y: 0.38 },
    ],
    anemone: [
      { geo: getGeo('in_anb', () => new THREE.DodecahedronGeometry(0.38, 0)), mat: stdMat('#0d9488', { flat: true }), y: 0.22 },
      { geo: getGeo('in_ant', () => new THREE.ConeGeometry(0.1, 0.56, 5)), mat: stdMat('#f472b6', { emissive: '#ec4899', emInt: 0.8 }), x: 0.16, y: 0.52, rz: -0.3 },
      { geo: getGeo('in_ant', () => new THREE.ConeGeometry(0.1, 0.56, 5)), mat: stdMat('#22d3ee', { emissive: '#06b6d4', emInt: 0.8 }), x: -0.16, y: 0.52, rz: 0.3 },
      { geo: getGeo('in_ant', () => new THREE.ConeGeometry(0.1, 0.56, 5)), mat: stdMat('#f472b6', { emissive: '#ec4899', emInt: 0.8 }), z: 0.18, y: 0.52, rx: 0.3 },
    ],
    // 13. Galaxy Realm
    star_crystal: [
      { geo: getGeo('in_stc1', () => new THREE.OctahedronGeometry(0.72, 0)), mat: stdMat('#e879f9', { emissive: '#c084fc', emInt: 1.15, rough: 0.15 }), y: 1.85 },
      { geo: getGeo('in_stcr', () => new THREE.TorusGeometry(1.12, 0.07, 6, 18)), mat: basicMat('#38bdf8', { trans: true, op: 0.82 }), y: 1.85, rx: 1.2 },
    ],
    // 14. Dragon Palace
    dragon_banner: [
      { geo: getGeo('in_dgbp', () => new THREE.CylinderGeometry(0.06, 0.08, 3.3, 6)), mat: stdMat('#fbbf24', { metal: 0.75, rough: 0.25 }), y: 1.65 },
      { geo: getGeo('in_dgbc', () => new THREE.BoxGeometry(0.92, 1.55, 0.06)), mat: stdMat('#dc2626', { rough: 0.55, emissive: '#991b1b', emInt: 0.25 }), y: 2.25, z: 0.08 },
      { geo: getGeo('in_dgbt', () => new THREE.BoxGeometry(1.06, 0.12, 0.12)), mat: stdMat('#fbbf24', { metal: 0.75, rough: 0.25 }), y: 3.05 },
    ],
    jade_urn: [
      { geo: getGeo('in_jub', () => new THREE.CylinderGeometry(0.56, 0.42, 0.75, 10)), mat: stdMat('#059669', { metal: 0.4, rough: 0.28, emissive: '#047857', emInt: 0.2 }), y: 0.58 },
      { geo: getGeo('in_jur', () => new THREE.TorusGeometry(0.54, 0.08, 6, 14)), mat: stdMat('#fbbf24', { metal: 0.8, rough: 0.22 }), y: 0.94, rx: Math.PI / 2 },
      { geo: getGeo('in_juf', () => new THREE.SphereGeometry(0.32, 8, 6)), mat: stdMat('#fb923c', { emissive: '#f97316', emInt: 1.4 }), y: 1.02 },
    ],
    ember_fern: [
      { geo: getGeo('in_ebf1', () => new THREE.ConeGeometry(0.58, 0.62, 6)), mat: stdMat('#b91c1c', { flat: true, emissive: '#ea580c', emInt: 0.55 }), y: 0.31 },
      { geo: getGeo('in_ebf2', () => new THREE.ConeGeometry(0.34, 0.76, 5)), mat: stdMat('#f97316', { flat: true, emissive: '#fb923c', emInt: 0.85 }), y: 0.46 },
    ],
    // 15. Riverbank & Highland Assets (v32 + v37 Grand Sweeping Willow!)
    willow_tree: [
      ...buildRootButtresses('in_wl', barkMat, 4, 1.35, 1.15, 0.24, 0.10, 0.2),
      { geo: makeCurvedTrunkGeo('in_wltr_v2', [[0, -0.4, 0], [0.22, 1.65, 0.10], [0.68, 3.45, 0.20], [1.05, 4.95, 0.28]], 0.52, 0.22, 7, 6, 1.50), mat: barkMat, y: 0 },
      { geo: makeCurvedTrunkGeo('in_wlb1_v2', [[0.58, 3.35, 0.18], [1.55, 4.35, 0.65], [2.45, 4.95, 0.95]], 0.20, 0.09, 5, 5, 1.0), mat: barkMat, y: 0 },
      { geo: makeCurvedTrunkGeo('in_wlb2_v2', [[0.48, 3.55, 0.16], [-0.45, 4.45, -0.35], [-1.35, 5.05, -0.68]], 0.19, 0.08, 5, 5, 1.0), mat: barkMat, y: 0 },
      { geo: makeSculptedCanopyGeo('in_wlc1_v2', 2.25, 1.35, 2.15, 211), mat: stdMat('#22c55e', { rough: 0.74 }), x: 1.05, y: 5.55, z: 0.28 },
      { geo: makeSculptedCanopyGeo('in_wlc2_v2', 1.78, 1.12, 1.72, 212), mat: stdMat('#4ade80', { rough: 0.72 }), x: 2.35, y: 5.15, z: 0.95 },
      { geo: makeSculptedCanopyGeo('in_wlc3_v2', 1.68, 1.08, 1.62, 213), mat: stdMat('#16a34a', { rough: 0.76 }), x: -1.18, y: 5.25, z: -0.58 },
      { geo: makeSculptedCanopyGeo('in_wlc4_v2', 1.55, 1.02, 1.48, 214), mat: stdMat('#86efac', { rough: 0.70 }), x: 0.65, y: 6.35, z: -0.15 },
      // Graceful cascading willow curtain vines hanging toward the water!
      { geo: getGeo('in_wlv_v2', () => new THREE.CylinderGeometry(0.075, 0.018, 3.35, 5)), mat: stdMat('#4ade80', { rough: 0.74 }), x: 2.95, y: 3.15, z: 1.25 },
      { geo: getGeo('in_wlv_v2', () => new THREE.CylinderGeometry(0.075, 0.018, 3.35, 5)), mat: stdMat('#22c55e', { rough: 0.74 }), x: 2.25, y: 3.05, z: -0.78 },
      { geo: getGeo('in_wlv_v2', () => new THREE.CylinderGeometry(0.075, 0.018, 3.35, 5)), mat: stdMat('#4ade80', { rough: 0.74 }), x: -1.65, y: 3.15, z: -0.85 },
      { geo: getGeo('in_wlv_v2', () => new THREE.CylinderGeometry(0.075, 0.018, 3.35, 5)), mat: stdMat('#22c55e', { rough: 0.74 }), x: 0.65, y: 3.05, z: 2.05 },
      { geo: getGeo('in_wlv_v2', () => new THREE.CylinderGeometry(0.075, 0.018, 3.35, 5)), mat: stdMat('#86efac', { rough: 0.72 }), x: 1.45, y: 3.12, z: 1.85 },
      { geo: getGeo('in_wlv_v2', () => new THREE.CylinderGeometry(0.075, 0.018, 3.35, 5)), mat: stdMat('#22c55e', { rough: 0.74 }), x: -0.85, y: 3.08, z: 1.15 },
      { geo: getGeo('in_wlv_v2', () => new THREE.CylinderGeometry(0.075, 0.018, 3.35, 5)), mat: stdMat('#4ade80', { rough: 0.74 }), x: 0.45, y: 3.18, z: -1.65 },
    ],
    river_boulder: [
      { geo: getGeo('in_rb1', () => new THREE.DodecahedronGeometry(0.76, 1)), mat: stdMat('#64748b', { flat: true, rough: 0.78 }), y: 0.36 },
      { geo: getGeo('in_rb2', () => new THREE.DodecahedronGeometry(0.48, 1)), mat: stdMat('#94a3b8', { flat: true, rough: 0.74 }), x: 0.56, y: 0.24, z: 0.28 },
      { geo: getGeo('in_rbm', () => new THREE.SphereGeometry(0.56, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.48)), mat: stdMat('#4d7c0f', { flat: true, rough: 0.85 }), y: 0.62 },
    ],
    cliff_crag: [
      { geo: getGeo('in_cc1', () => new THREE.ConeGeometry(1.18, 3.15, 5)), mat: stdMat('#64748b', { flat: true, rough: 0.88 }), y: 1.48, rz: 0.14 },
      { geo: getGeo('in_cc2', () => new THREE.ConeGeometry(0.84, 2.25, 5)), mat: stdMat('#475569', { flat: true, rough: 0.9 }), x: 0.85, y: 1.02, z: 0.32, rz: -0.28 },
      { geo: getGeo('in_cc3', () => new THREE.DodecahedronGeometry(0.82, 0)), mat: stdMat('#78716c', { flat: true, rough: 0.88 }), x: -0.65, y: 0.52, z: -0.28 },
    ],
  };
  const optimized = {};
  for (const [k, parts] of Object.entries(rawDefs)) optimized[k] = optimizePropParts(parts);
  return optimized;
}

/* =========================================================
   INSTANCED GROUND MICRO-FOLIAGE (Root-anchored GPU Wind Sway!)
   ========================================================= */
export const foliageWindUniform = { value: 0 };

function makeWindFoliageMat(hex) {
  const m = new THREE.MeshLambertMaterial({ color: new THREE.Color(hex), flatShading: true });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = foliageWindUniform;
    shader.vertexShader = 'uniform float uWindTime;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      #ifdef USE_INSTANCING
      if (uWindTime > 0.0 && position.y > 0.01) {
        float wPh = uWindTime * 2.2 + instanceMatrix[3][0] * 0.42 + instanceMatrix[3][2] * 0.34;
        float bend = max(0.0, position.y);
        transformed.x += sin(wPh) * 0.085 * bend;
        transformed.z += cos(wPh * 0.85) * 0.055 * bend;
      }
      #endif`
    );
  };
  return m;
}

export function getGroundFoliageDefs() {
  // Base-anchored stylized grass, fern & rice geometries (y=0 at root -> NEVER floats!)
  const grassGeo = getGeo('gf_tuft', () => {
    const g = new THREE.ConeGeometry(0.28, 0.58, 5);
    g.translate(0, 0.29, 0);
    return g;
  });
  const fernGeo = getGeo('gf_fern_b', () => {
    const g = new THREE.ConeGeometry(0.52, 0.36, 6);
    g.translate(0, 0.18, 0);
    return g;
  });
  const riceGeo = getGeo('gf_rice_b', () => {
    const g = new THREE.ConeGeometry(0.24, 0.72, 5);
    g.translate(0, 0.36, 0);
    return g;
  });
  return {
    grass_tuft:   { geo: grassGeo, mat: makeWindFoliageMat('#2eb85c'), y: 0 },
    fern:         { geo: fernGeo, mat: makeWindFoliageMat('#15803d'), y: 0 },
    rice_stalk:   { geo: riceGeo, mat: makeWindFoliageMat('#a3e635'), y: 0 },
    petal_pile:   { geo: getGeo('gf_pet', () => new THREE.CircleGeometry(0.36, 6)), mat: basicMat('#fbcfe8', { trans: true, op: 0.82, side: THREE.DoubleSide }), y: 0.05, rx: -Math.PI / 2 },
    pebble:       { geo: getGeo('gf_peb', () => new THREE.DodecahedronGeometry(0.22, 0)), mat: stdMat('#94a3b8', { flat: true, rough: 0.86 }), y: 0.1 },
    shell:        { geo: getGeo('gf_shl', () => new THREE.ConeGeometry(0.18, 0.28, 6)), mat: stdMat('#fef3c7', { rough: 0.45 }), y: 0.12, rx: 1.1 },
    lily_pad:     { geo: getGeo('gf_lil', () => new THREE.CylinderGeometry(0.55, 0.55, 0.05, 10)), mat: stdMat('#16a34a', { rough: 0.65 }), y: 0.02 },
    astral_shroom:{ geo: getGeo('gf_msh', () => new THREE.ConeGeometry(0.32, 0.44, 7)), mat: stdMat('#c084fc', { emissive: '#a855f7', emInt: 0.9, rough: 0.3 }), y: 0.32 },
  };
}

/* =========================================================
   VILLAGE SUPPORTING ASSETS (Houses, Wishing Well, Crates, Lamps)
   ========================================================= */
export function createHouseModel(h, unitScale) {
  const g = new THREE.Group();
  const style = h.style || 'cottage';
  const w = (h.bw || h.w) * unitScale;
  const d = (h.bd || h.h) * unitScale;
  const wallCol = h.wall || '#efe4d0';
  const roofCol = h.roof || '#c2410c';
  const accCol = h.accent || '#f59e0b';
  const wallMat = stdMat(wallCol, { rough: 0.8 });
  const roofMat = stdMat(roofCol, { map: getRoofTex(roofCol, '#33180c'), texKey: `hr_${roofCol}`, rough: 0.76 });
  const timberMat = stdMat('#5c2d16', { map: getWoodPlankTex('#78350f', '#451a03'), texKey: 'plk_h', rough: 0.82 });
  const stoneMat = stdMat('#78716c', { map: getStoneTex('#78716c', '#44403c'), texKey: 'st_hb', rough: 0.86 });
  const glowMat = stdMat('#fef08a', { emissive: accCol, emInt: 1.05 });
  const accMat = stdMat(accCol, { emissive: accCol, emInt: 0.45, rough: 0.35, metal: 0.35 });

  // Warm sanctuary entrance lantern helper
  const addPorchLantern = (lx, ly, lz, col = accCol) => {
    addMesh(g, getGeo('hs_lpost', () => new THREE.CylinderGeometry(0.06, 0.08, 1.55, 6)), timberMat, lx, ly + 0.78, lz);
    addMesh(g, getGeo('hs_lbulb', () => new THREE.OctahedronGeometry(0.22, 0)), stdMat('#fef9c3', { emissive: col, emInt: 1.5 }), lx, ly + 1.62, lz, false);
  };

  if (style === 'cabin') {
    // Cozy Wooden Log Cabin with A-frame timber roof, wooden porch & stone chimney
    addMesh(g, new THREE.BoxGeometry(w + 0.25, 0.36, d + 0.55), stoneMat, 0, 0.18, 0.14);
    const logMat = stdMat(wallCol, { map: getWoodPlankTex(wallCol, '#451a03'), texKey: `cab_${wallCol}`, rough: 0.85 });
    addMesh(g, new THREE.BoxGeometry(w, 2.2, d), logMat, 0, 1.46, 0);
    // Horizontal corner log ends
    for (let ly = 0.6; ly <= 2.3; ly += 0.45) {
      addMesh(g, new THREE.BoxGeometry(w + 0.48, 0.22, 0.22), timberMat, 0, ly, d / 2 - 0.12);
      addMesh(g, new THREE.BoxGeometry(w + 0.48, 0.22, 0.22), timberMat, 0, ly, -d / 2 + 0.12);
    }
    const sh = new THREE.Shape();
    sh.moveTo(-w * 0.65, 0); sh.lineTo(0, 2.35); sh.lineTo(w * 0.65, 0); sh.closePath();
    const rGeo = new THREE.ExtrudeGeometry(sh, { depth: d + 1.15, bevelEnabled: false });
    rGeo.translate(0, 0, -(d + 1.15) / 2);
    addMesh(g, rGeo, roofMat, 0, 2.48, 0.12);
    // Front wooden porch posts
    for (const sx of [-w * 0.36, w * 0.36]) {
      addMesh(g, getGeo('cb_pp', () => new THREE.CylinderGeometry(0.09, 0.1, 2.25, 6)), timberMat, sx, 1.45, d / 2 + 0.42);
    }
    addMesh(g, new THREE.BoxGeometry(0.92, 1.48, 0.16), timberMat, 0, 1.1, d / 2 + 0.04);
    addMesh(g, new THREE.BoxGeometry(0.58, 0.58, 0.14), glowMat, -w * 0.28, 1.65, d / 2 + 0.05, false);
    addMesh(g, new THREE.BoxGeometry(0.58, 0.58, 0.14), glowMat, w * 0.28, 1.65, d / 2 + 0.05, false);
    addMesh(g, new THREE.BoxGeometry(0.66, 1.8, 0.66), stoneMat, -w * 0.3, 3.85, -d * 0.15);
    addPorchLantern(w * 0.44, 0.25, d / 2 + 0.55);
  } else if (style === 'stilt') {
    // Raised Stilt House (Rumah Panggung) on wooden pilings + ladder stairs + hipped thatched roof
    const deckY = 1.25;
    for (const sx of [-w * 0.44, 0, w * 0.44]) for (const sz of [-d * 0.42, d * 0.42]) {
      addMesh(g, getGeo('st_pl', () => new THREE.CylinderGeometry(0.14, 0.17, 1.38, 6)), timberMat, sx, 0.66, sz);
    }
    addMesh(g, new THREE.BoxGeometry(w + 0.55, 0.22, d + 0.72), timberMat, 0, deckY, 0.12);
    addMesh(g, new THREE.BoxGeometry(w * 0.92, 2.05, d * 0.88), wallMat, 0, deckY + 1.12, -0.08);
    // Hipped pyramid roof
    const hip = addMesh(g, new THREE.ConeGeometry(Math.max(w, d) * 0.84, 2.0, 4), roofMat, 0, deckY + 3.05, -0.05);
    hip.rotation.y = Math.PI / 4;
    // Wooden front stairs
    for (let s = 0; s < 4; s++) {
      addMesh(g, new THREE.BoxGeometry(1.05, 0.14, 0.32), timberMat, 0, 0.26 + s * 0.28, d / 2 + 0.92 - s * 0.22);
    }
    addMesh(g, new THREE.BoxGeometry(0.88, 1.4, 0.16), timberMat, 0, deckY + 0.82, d * 0.44 - 0.06);
    for (const sx of [-w * 0.27, w * 0.27]) {
      addMesh(g, new THREE.BoxGeometry(0.55, 0.55, 0.14), glowMat, sx, deckY + 1.32, d * 0.44 - 0.05, false);
    }
    addPorchLantern(w * 0.45, deckY + 0.1, d / 2 + 0.35);
  } else if (style === 'adobe') {
    // Desert Sandstone Adobe Villa with flat stepped parapet, terracotta canopy & rooftop clay pots
    const sandWall = stdMat(wallCol, { map: getStoneTex(wallCol, '#b08959'), texKey: `ad_${wallCol}`, rough: 0.88 });
    addMesh(g, new THREE.BoxGeometry(w + 0.2, 0.32, d + 0.2), sandWall, 0, 0.16, 0);
    addMesh(g, new THREE.BoxGeometry(w, 2.45, d), sandWall, 0, 1.54, 0);
    // Rooftop stepped parapet rim & accent band
    addMesh(g, new THREE.BoxGeometry(w + 0.18, 0.22, d + 0.18), roofMat, 0, 2.75, 0);
    addMesh(g, new THREE.BoxGeometry(w * 0.52, 0.95, d * 0.55), sandWall, -w * 0.18, 3.22, -d * 0.12);
    addMesh(g, new THREE.BoxGeometry(w * 0.58, 0.18, d * 0.6), roofMat, -w * 0.18, 3.74, -d * 0.12);
    // Slanted colorful desert cloth awning over door
    const awn = addMesh(g, new THREE.BoxGeometry(1.75, 0.1, 0.95), roofMat, 0, 2.15, d / 2 + 0.42);
    awn.rotation.x = 0.26;
    // Arched door & recessed windows
    addMesh(g, new THREE.BoxGeometry(0.94, 1.55, 0.18), timberMat, 0, 1.08, d / 2 + 0.04);
    for (const sx of [-w * 0.3, w * 0.3]) {
      addMesh(g, new THREE.BoxGeometry(0.54, 0.68, 0.16), glowMat, sx, 1.68, d / 2 + 0.04, false);
    }
    // Rooftop clay jars
    addMesh(g, getGeo('ad_jar', () => new THREE.SphereGeometry(0.32, 8, 6)), roofMat, w * 0.28, 3.12, d * 0.2);
    addPorchLantern(w * 0.45, 0.2, d / 2 + 0.38);
  } else if (style === 'obsidian_forge') {
    // Volcanic Basalt & Obsidian Stronghold House with magma furnace chimney
    const obsMat = stdMat(wallCol, { map: getStoneTex(wallCol, '#18181b'), texKey: `ob_${wallCol}`, rough: 0.72, metal: 0.25 });
    const lavaGlow = stdMat('#fb923c', { emissive: accCol, emInt: 1.55 });
    addMesh(g, new THREE.BoxGeometry(w + 0.35, 0.45, d + 0.35), obsMat, 0, 0.22, 0);
    addMesh(g, new THREE.BoxGeometry(w, 2.35, d), obsMat, 0, 1.6, 0);
    // Corner buttress pillars
    for (const sx of [-w * 0.5, w * 0.5]) for (const sz of [-d * 0.5, d * 0.5]) {
      addMesh(g, new THREE.BoxGeometry(0.45, 2.95, 0.45), obsMat, sx, 1.62, sz);
    }
    // Dark steep sloped roof with magma ridge
    const sh = new THREE.Shape();
    sh.moveTo(-w * 0.6, 0); sh.lineTo(0, 1.85); sh.lineTo(w * 0.6, 0); sh.closePath();
    const rGeo = new THREE.ExtrudeGeometry(sh, { depth: d + 0.5, bevelEnabled: false });
    rGeo.translate(0, 0, -(d + 0.5) / 2);
    addMesh(g, rGeo, roofMat, 0, 2.74, 0);
    // Glowing furnace chimney
    addMesh(g, new THREE.BoxGeometry(0.85, 2.0, 0.85), obsMat, w * 0.26, 3.8, -d * 0.14);
    addMesh(g, new THREE.BoxGeometry(0.62, 0.24, 0.62), lavaGlow, w * 0.26, 4.85, -d * 0.14, false);
    // Iron-banded door & ember slit windows
    addMesh(g, new THREE.BoxGeometry(1.0, 1.58, 0.22), stdMat('#27272a', { metal: 0.7, rough: 0.35 }), 0, 1.2, d / 2 + 0.05);
    for (const sx of [-w * 0.3, w * 0.3]) {
      addMesh(g, new THREE.BoxGeometry(0.48, 0.76, 0.16), lavaGlow, sx, 1.72, d / 2 + 0.05, false);
    }
    addPorchLantern(w * 0.44, 0.3, d / 2 + 0.45, '#f97316');
  } else if (style === 'nordic') {
    // Steep Snow-Capped Nordic Timber Lodge with snowy eaves & warm glowing hearth
    const snowMat = stdMat('#f0f9ff', { rough: 0.78 });
    addMesh(g, new THREE.BoxGeometry(w + 0.28, 0.42, d + 0.28), stoneMat, 0, 0.21, 0);
    addMesh(g, new THREE.BoxGeometry(w, 2.15, d), wallMat, 0, 1.48, 0);
    // Extra-steep A-frame snow-laden roof
    const sh = new THREE.Shape();
    sh.moveTo(-w * 0.68, 0); sh.lineTo(0, 2.75); sh.lineTo(w * 0.68, 0); sh.closePath();
    const rGeo = new THREE.ExtrudeGeometry(sh, { depth: d + 0.85, bevelEnabled: false });
    rGeo.translate(0, 0, -(d + 0.85) / 2);
    addMesh(g, rGeo, snowMat, 0, 2.48, 0);
    addMesh(g, new THREE.BoxGeometry(0.75, 1.8, 0.75), stoneMat, w * 0.24, 4.15, -d * 0.12);
    addMesh(g, new THREE.BoxGeometry(0.95, 1.48, 0.18), timberMat, 0, 1.15, d / 2 + 0.04);
    for (const sx of [-w * 0.29, w * 0.29]) {
      addMesh(g, new THREE.BoxGeometry(0.6, 0.62, 0.16), glowMat, sx, 1.66, d / 2 + 0.05, false);
    }
    addPorchLantern(-w * 0.42, 0.25, d / 2 + 0.42, '#fde047');
  } else if (style === 'igloo') {
    // Classic Tundra Ice-Brick Dome Igloo with arched tunnel entrance & warm interior light
    const rad = Math.min(w, d) * 0.54;
    const iceMat = stdMat(wallCol, { rough: 0.42, metal: 0.08, emissive: '#38bdf8', emInt: 0.16 });
    const ringSnow = stdMat('#bae6fd', { rough: 0.35, emissive: '#0284c7', emInt: 0.2 });
    addMesh(g, new THREE.CylinderGeometry(rad * 1.06, rad * 1.12, 0.32, 14), ringSnow, 0, 0.16, 0);
    addMesh(g, new THREE.SphereGeometry(rad, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.54), iceMat, 0, 0.25, 0);
    // Tunnel entrance
    const tun = addMesh(g, new THREE.CylinderGeometry(rad * 0.36, rad * 0.38, rad * 0.78, 10, 1, false, 0, Math.PI), iceMat, 0, 0.35, rad * 0.9);
    tun.rotation.z = Math.PI / 2; tun.rotation.y = Math.PI / 2;
    addMesh(g, new THREE.BoxGeometry(rad * 0.52, rad * 0.52, 0.16), glowMat, 0, 0.72, rad * 1.24, false);
    addPorchLantern(rad * 0.55, 0.16, rad * 1.15, '#fde047');
  } else if (style === 'bali_pavilion') {
    // Traditional Balinese House (Bale Adat Bali) with carved stone base, red-gold pillars & 2-tier ijuk roof
    const brickMat = stdMat('#9a3412', { map: getStoneTex('#9a3412', '#5c1d0c'), texKey: 'bl_brk', rough: 0.85 });
    const goldMat = stdMat('#facc15', { metal: 0.72, rough: 0.25 });
    const ijukMat = stdMat('#292524', { map: getRoofTex('#292524', '#0c0a09'), texKey: 'bl_ijk', rough: 0.92 });
    addMesh(g, new THREE.BoxGeometry(w + 0.45, 0.65, d + 0.45), brickMat, 0, 0.32, 0);
    addMesh(g, new THREE.BoxGeometry(w * 0.84, 1.9, d * 0.78), wallMat, 0, 1.55, -0.1);
    // Carved golden-capped corner pillars
    for (const sx of [-w * 0.48, w * 0.48]) for (const sz of [-d * 0.46, d * 0.46]) {
      addMesh(g, getGeo('bl_pil', () => new THREE.CylinderGeometry(0.11, 0.13, 2.05, 8)), brickMat, sx, 1.65, sz);
      addMesh(g, getGeo('bl_cap', () => new THREE.BoxGeometry(0.32, 0.18, 0.32)), goldMat, sx, 2.66, sz);
    }
    // 2-tier traditional Balinese pyramid roof + golden crown finial
    const r1 = addMesh(g, new THREE.ConeGeometry(Math.max(w, d) * 0.85, 1.45, 4), ijukMat, 0, 3.25, 0);
    r1.rotation.y = Math.PI / 4;
    const r2 = addMesh(g, new THREE.ConeGeometry(Math.max(w, d) * 0.48, 1.15, 4), ijukMat, 0, 4.3, 0);
    r2.rotation.y = Math.PI / 4;
    addMesh(g, getGeo('bl_fin', () => new THREE.OctahedronGeometry(0.24, 0)), goldMat, 0, 5.0, 0);
    addMesh(g, new THREE.BoxGeometry(0.95, 1.42, 0.18), goldMat, 0, 1.35, d * 0.39 - 0.06);
    for (const sx of [-w * 0.26, w * 0.26]) {
      addMesh(g, new THREE.BoxGeometry(0.52, 0.56, 0.15), glowMat, sx, 1.72, d * 0.39 - 0.05, false);
    }
    addPorchLantern(w * 0.48, 0.5, d / 2 + 0.35, '#facc15');
  } else if (style === 'minka') {
    // Traditional Sakura Japanese Minka House with shoji lattice glow, dark curved eaves & red lantern
    const darkWood = stdMat('#1e293b', { rough: 0.78 });
    addMesh(g, new THREE.BoxGeometry(w + 0.3, 0.38, d + 0.3), stoneMat, 0, 0.19, 0);
    addMesh(g, new THREE.BoxGeometry(w, 2.15, d), wallMat, 0, 1.45, 0);
    // Dark timber beams + glowing shoji sliding panels
    for (const sx of [-w * 0.5, 0, w * 0.5]) {
      addMesh(g, new THREE.BoxGeometry(0.18, 2.2, 0.18), darkWood, sx, 1.46, d / 2 + 0.02);
    }
    addMesh(g, new THREE.BoxGeometry(w + 0.18, 0.18, d + 0.18), darkWood, 0, 2.55, 0);
    // Layered hip-and-gable tiled roof
    const rLow = addMesh(g, new THREE.BoxGeometry(w + 1.05, 0.22, d + 1.05), roofMat, 0, 2.68, 0);
    rLow.position.y = 2.66;
    const rTop = addMesh(g, new THREE.ConeGeometry(Math.max(w, d) * 0.78, 1.75, 4), roofMat, 0, 3.62, 0);
    rTop.rotation.y = Math.PI / 4;
    addMesh(g, new THREE.BoxGeometry(w * 0.72, 0.18, 0.24), accMat, 0, 4.46, 0);
    // Glowing shoji doors & windows
    addMesh(g, new THREE.BoxGeometry(1.15, 1.5, 0.14), glowMat, 0, 1.15, d / 2 + 0.04, false);
    for (const sx of [-w * 0.32, w * 0.32]) {
      addMesh(g, new THREE.BoxGeometry(0.68, 0.72, 0.14), glowMat, sx, 1.62, d / 2 + 0.04, false);
    }
    // Hanging red Japanese chochin paper lantern
    addMesh(g, getGeo('mk_ln', () => new THREE.SphereGeometry(0.24, 8, 6)), stdMat('#ef4444', { emissive: '#ef4444', emInt: 1.4 }), w * 0.34, 2.22, d / 2 + 0.35, false);
  } else if (style === 'crystal_sanctum') {
    // Hexagonal Crystal / Astral / Galaxy Sanctum with glowing rune pillars & crystal spire roof
    const rad = Math.min(w, d) * 0.56;
    const cryMat = stdMat(wallCol, { rough: 0.28, metal: 0.35 });
    const cRoof = stdMat(roofCol, { rough: 0.18, metal: 0.3, trans: true, op: 0.9, emissive: accCol, emInt: 0.55 });
    addMesh(g, new THREE.CylinderGeometry(rad * 1.08, rad * 1.16, 0.38, 6), stoneMat, 0, 0.19, 0);
    addMesh(g, new THREE.CylinderGeometry(rad * 0.92, rad * 0.96, 2.35, 6), cryMat, 0, 1.55, 0);
    addMesh(g, new THREE.ConeGeometry(rad * 1.16, 2.55, 6), cRoof, 0, 3.98, 0);
    // Glowing crystal energy finial on spire tip
    addMesh(g, getGeo('cs_fin', () => new THREE.OctahedronGeometry(0.38, 0)), stdMat(accCol, { emissive: accCol, emInt: 1.6 }), 0, 5.5, 0, false);
    // 6 corner glowing rune ribs
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addMesh(g, getGeo('cs_rib', () => new THREE.BoxGeometry(0.14, 2.4, 0.14)), accMat, Math.cos(a) * rad * 0.96, 1.55, Math.sin(a) * rad * 0.96, false);
    }
    addMesh(g, new THREE.BoxGeometry(0.9, 1.55, 0.2), stdMat(accCol, { emissive: accCol, emInt: 1.25 }), 0, 1.18, rad * 0.9, false);
  } else if (style === 'coral_dome') {
    // Undersea Bioluminescent Pearl-Shell Dome House with ribbed coral arches & glowing portholes
    const rad = Math.min(w, d) * 0.55;
    const shellMat = stdMat(wallCol, { rough: 0.35, metal: 0.18, emissive: roofCol, emInt: 0.28 });
    const seaGlow = stdMat(accCol, { emissive: accCol, emInt: 1.45 });
    addMesh(g, new THREE.CylinderGeometry(rad * 1.08, rad * 1.14, 0.36, 12), stdMat(roofCol, { rough: 0.5 }), 0, 0.18, 0);
    addMesh(g, new THREE.SphereGeometry(rad, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), shellMat, 0, 0.32, 0);
    // Glowing pearl crown on dome top
    addMesh(g, getGeo('cd_prl', () => new THREE.SphereGeometry(0.36, 10, 8)), stdMat('#f0f9ff', { emissive: accCol, emInt: 1.4 }), 0, rad + 0.52, 0, false);
    // Glowing round porthole windows + arched entrance
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      addMesh(g, getGeo('cd_ph', () => new THREE.SphereGeometry(0.28, 8, 6)), seaGlow, Math.cos(a) * rad * 0.88, 1.15, Math.sin(a) * rad * 0.88, false);
    }
    addMesh(g, new THREE.BoxGeometry(0.88, 1.35, 0.28), seaGlow, 0, 1.0, rad * 0.95, false);
  } else if (style === 'dragon_pavilion') {
    // Imperial Vermilion & Gold Double-Tiered Dragon Pagoda House
    const redMat = stdMat(roofCol, { rough: 0.45, metal: 0.2 });
    const goldMat = stdMat('#facc15', { metal: 0.78, rough: 0.22, emissive: '#f59e0b', emInt: 0.25 });
    const darkBase = stdMat(wallCol, { rough: 0.75 });
    addMesh(g, new THREE.BoxGeometry(w + 0.45, 0.48, d + 0.45), stoneMat, 0, 0.24, 0);
    addMesh(g, new THREE.BoxGeometry(w * 0.92, 2.2, d * 0.86), darkBase, 0, 1.56, 0);
    for (const sx of [-w * 0.46, w * 0.46]) for (const sz of [-d * 0.42, d * 0.42]) {
      addMesh(g, getGeo('dp_pl', () => new THREE.CylinderGeometry(0.14, 0.16, 2.25, 8)), redMat, sx, 1.58, sz);
    }
    // Lower sweeping crimson roof + gold trim
    const r1 = addMesh(g, new THREE.ConeGeometry(Math.max(w, d) * 0.86, 1.3, 4), redMat, 0, 3.22, 0);
    r1.rotation.y = Math.PI / 4;
    addMesh(g, new THREE.BoxGeometry(w * 0.68, 1.05, d * 0.62), darkBase, 0, 3.92, 0);
    // Upper pavilion roof + golden dragon orb
    const r2 = addMesh(g, new THREE.ConeGeometry(Math.max(w, d) * 0.6, 1.35, 4), redMat, 0, 4.95, 0);
    r2.rotation.y = Math.PI / 4;
    addMesh(g, getGeo('dp_orb_pag', () => new THREE.OctahedronGeometry(0.32, 0)), goldMat, 0, 5.82, 0, false);
    addMesh(g, new THREE.BoxGeometry(1.0, 1.52, 0.18), goldMat, 0, 1.24, d * 0.43 + 0.04);
    for (const sx of [-w * 0.28, w * 0.28]) {
      addMesh(g, new THREE.BoxGeometry(0.56, 0.64, 0.15), glowMat, sx, 1.7, d * 0.43 + 0.05, false);
    }
    addPorchLantern(w * 0.46, 0.42, d / 2 + 0.35, '#facc15');
    addPorchLantern(-w * 0.46, 0.42, d / 2 + 0.35, '#facc15');
  } else {
    // Classic Cozy Cottage (default) — stone foundation, plaster walls, timber framing, pitched gable roof & chimney
    addMesh(g, new THREE.BoxGeometry(w + 0.22, 0.4, d + 0.22), stoneMat, 0, 0.2, 0);
    addMesh(g, new THREE.BoxGeometry(w, 2.25, d), wallMat, 0, 1.52, 0);
    for (const sx of [-w / 2, w / 2]) for (const sz of [-d / 2, d / 2]) {
      addMesh(g, getGeo('hs_bm', () => new THREE.BoxGeometry(0.24, 2.32, 0.24)), timberMat, sx, 1.52, sz);
    }
    addMesh(g, new THREE.BoxGeometry(w + 0.16, 0.2, d + 0.16), timberMat, 0, 2.65, 0);
    const rw = w * 0.62, rh = 1.95;
    const sh = new THREE.Shape();
    sh.moveTo(-rw, 0); sh.lineTo(0, rh); sh.lineTo(rw, 0); sh.closePath();
    const roofGeo = new THREE.ExtrudeGeometry(sh, { depth: d + 0.75, bevelEnabled: false });
    roofGeo.translate(0, 0, -(d + 0.75) / 2);
    addMesh(g, roofGeo, roofMat, 0, 2.62, 0);
    addMesh(g, new THREE.BoxGeometry(0.7, 1.65, 0.7), stoneMat, w * 0.28, 3.85, -d * 0.18);
    addMesh(g, new THREE.BoxGeometry(0.86, 0.16, 0.86), stoneMat, w * 0.28, 4.72, -d * 0.18);
    addMesh(g, new THREE.BoxGeometry(0.95, 1.48, 0.18), timberMat, 0, 1.12, d / 2 + 0.04);
    addMesh(g, new THREE.BoxGeometry(1.15, 0.2, 0.45), stoneMat, 0, 0.28, d / 2 + 0.24);
    for (const sx of [-w * 0.29, w * 0.29]) {
      addMesh(g, new THREE.BoxGeometry(0.72, 0.72, 0.12), timberMat, sx, 1.72, d / 2 + 0.04);
      addMesh(g, new THREE.BoxGeometry(0.56, 0.56, 0.16), glowMat, sx, 1.72, d / 2 + 0.05, false);
    }
  }
  return compactStaticGroup(g);
}

export function createVillageCenterModel() {
  // Cozy Stone Wishing Well / Fountain at Village Plaza center + corner lanterns
  const g = new THREE.Group();
  const st = stdMat('#8a837b', { map: getStoneTex('#8a837b', '#57534e'), texKey: 'st_well', rough: 0.84 });
  const wd = stdMat('#78350f', { rough: 0.82 });
  const rf = stdMat('#c2410c', { map: getRoofTex('#c2410c', '#7c2d12'), texKey: 'rf_well' });
  addMesh(g, getGeo('wl_bs', () => new THREE.CylinderGeometry(1.45, 1.65, 0.3, 12)), st, 0, 0.15, 0);
  addMesh(g, getGeo('wl_rm', () => new THREE.CylinderGeometry(1.1, 1.18, 0.92, 12)), st, 0, 0.72, 0);
  addMesh(g, getGeo('wl_wt', () => new THREE.CylinderGeometry(0.88, 0.88, 0.12, 12)), stdMat('#38bdf8', { emissive: '#0284c7', emInt: 0.45, rough: 0.12 }), 0, 1.14, 0, false);
  addMesh(g, getGeo('wl_p', () => new THREE.CylinderGeometry(0.08, 0.09, 1.85, 6)), wd, -0.92, 1.95, 0);
  addMesh(g, getGeo('wl_p', () => new THREE.CylinderGeometry(0.08, 0.09, 1.85, 6)), wd, 0.92, 1.95, 0);
  const roof = addMesh(g, getGeo('wl_rf', () => new THREE.ConeGeometry(1.55, 0.95, 4)), rf, 0, 3.22, 0);
  roof.rotation.y = Math.PI / 4;
  // Hanging warm plaza lantern under the Wishing Well roof!
  addMesh(g, getGeo('wl_ln', () => new THREE.BoxGeometry(0.28, 0.34, 0.28)), stdMat('#fef08a', { emissive: '#f59e0b', emInt: 1.7 }), 0, 2.52, 0, false);
  const wgl = createGlowSprite('#fbbf24', 3.4, 0.72); wgl.position.set(0, 2.52, 0); g.add(wgl);
  g.userData.lampGlow = wgl;
  return compactStaticGroup(g);
}

export function createVillageSupportProp(kind) {
  const g = new THREE.Group();
  const wd = stdMat('#8c5327', { map: getWoodPlankTex('#8c5327', '#522c10'), texKey: 'plk_sp', rough: 0.82 });
  const iron = stdMat('#334155', { metal: 0.65, rough: 0.35 });
  if (kind === 'crate_cluster') {
    addMesh(g, getGeo('vs_cr1', () => new THREE.BoxGeometry(0.82, 0.82, 0.82)), wd, 0, 0.41, 0);
    addMesh(g, getGeo('vs_cr2', () => new THREE.BoxGeometry(0.62, 0.62, 0.62)), wd, 0.78, 0.31, 0.25).rotation.y = 0.4;
    addMesh(g, getGeo('vs_brl', () => new THREE.CylinderGeometry(0.32, 0.34, 0.88, 10)), wd, -0.74, 0.44, 0.18);
    addMesh(g, getGeo('vs_bnd', () => new THREE.TorusGeometry(0.34, 0.03, 5, 12)), iron, -0.74, 0.66, 0.18).rotation.x = Math.PI / 2;
  } else if (kind === 'lamppost') {
    addMesh(g, getGeo('vs_lp', () => new THREE.CylinderGeometry(0.07, 0.12, 2.95, 8)), iron, 0, 1.48, 0);
    addMesh(g, getGeo('vs_la', () => new THREE.BoxGeometry(0.62, 0.08, 0.08)), iron, 0.28, 2.86, 0);
    addMesh(g, getGeo('vs_lg', () => new THREE.BoxGeometry(0.36, 0.46, 0.36)), stdMat('#fef08a', { emissive: '#f59e0b', emInt: 1.85 }), 0.52, 2.58, 0, false);
    const gl = createGlowSprite('#fbbf24', 3.6, 0.78); gl.position.set(0.52, 2.58, 0); g.add(gl);
    g.userData.lampGlow = gl;
  } else if (kind === 'torch_post') {
    // Cozy Rustic Roadside Torch / Brazier Post with warm glowing flame!
    addMesh(g, getGeo('vs_tp', () => new THREE.CylinderGeometry(0.08, 0.12, 2.15, 7)), wd, 0, 1.08, 0);
    addMesh(g, getGeo('vs_tb', () => new THREE.CylinderGeometry(0.28, 0.16, 0.28, 7)), iron, 0, 2.18, 0);
    addMesh(g, getGeo('vs_tf', () => new THREE.ConeGeometry(0.22, 0.58, 6)), stdMat('#fb923c', { emissive: '#f97316', emInt: 1.9 }), 0, 2.55, 0, false);
    const gl = createGlowSprite('#fb923c', 3.4, 0.76); gl.position.set(0, 2.58, 0); g.add(gl);
    g.userData.lampGlow = gl;
  } else if (kind === 'signpost') {
    addMesh(g, getGeo('vs_sp', () => new THREE.CylinderGeometry(0.08, 0.1, 2.0, 6)), wd, 0, 1.0, 0);
    addMesh(g, getGeo('vs_sb1', () => new THREE.BoxGeometry(1.15, 0.34, 0.09)), wd, 0.16, 1.72, 0).rotation.z = 0.06;
    addMesh(g, getGeo('vs_sb2', () => new THREE.BoxGeometry(1.0, 0.3, 0.09)), wd, -0.14, 1.32, 0).rotation.y = 0.7;
  } else if (kind === 'bench') {
    // Cozy wooden village park bench
    addMesh(g, getGeo('vs_bns', () => new THREE.BoxGeometry(1.75, 0.12, 0.56)), wd, 0, 0.46, 0);
    addMesh(g, getGeo('vs_bnb', () => new THREE.BoxGeometry(1.75, 0.42, 0.1)), wd, 0, 0.8, -0.24);
    for (const sx of [-0.72, 0.72]) addMesh(g, getGeo('vs_bnl', () => new THREE.BoxGeometry(0.14, 0.46, 0.52)), iron, sx, 0.23, 0);
  } else if (kind === 'flower_box') {
    // Wooden planter box with colorful village flowers
    addMesh(g, getGeo('vs_fbx', () => new THREE.BoxGeometry(1.35, 0.42, 0.62)), wd, 0, 0.21, 0);
    addMesh(g, getGeo('vs_fgr', () => new THREE.BoxGeometry(1.22, 0.18, 0.5)), stdMat('#16a34a'), 0, 0.44, 0, false);
    const fCols = ['#f43f5e', '#facc15', '#fb923c', '#c084fc'];
    for (let i = 0; i < 4; i++) {
      addMesh(g, getGeo('vs_fbl', () => new THREE.SphereGeometry(0.13, 7, 6)), stdMat(fCols[i]), -0.42 + i * 0.28, 0.62, (i % 2 ? 0.08 : -0.08), false);
    }
  } else if (kind === 'fence_seg') {
    // Rustic wooden village picket fence segment
    for (const sx of [-1.2, 0, 1.2]) addMesh(g, getGeo('vs_fnp', () => new THREE.BoxGeometry(0.15, 0.92, 0.15)), wd, sx, 0.46, 0);
    addMesh(g, getGeo('vs_fnr', () => new THREE.BoxGeometry(2.6, 0.12, 0.08)), wd, 0, 0.72, 0);
    addMesh(g, getGeo('vs_fnr', () => new THREE.BoxGeometry(2.6, 0.12, 0.08)), wd, 0, 0.34, 0);
  } else if (kind === 'cart') {
    // Farmer's wooden supply cart with hay/sacks
    addMesh(g, getGeo('vs_ctb', () => new THREE.BoxGeometry(1.65, 0.46, 1.05)), wd, 0, 0.68, 0);
    addMesh(g, getGeo('vs_cth', () => new THREE.BoxGeometry(1.38, 0.5, 0.86)), stdMat('#eab308'), 0, 1.02, 0);
    for (const sz of [-0.58, 0.58]) {
      const wh = addMesh(g, getGeo('vs_ctw', () => new THREE.CylinderGeometry(0.42, 0.42, 0.12, 10)), iron, 0, 0.42, sz);
      wh.rotation.x = Math.PI / 2;
    }
    for (const sz of [-0.34, 0.34]) addMesh(g, getGeo('vs_ctsh', () => new THREE.BoxGeometry(1.1, 0.08, 0.08)), wd, 1.25, 0.56, sz);
  } else if (kind === 'notice_board') {
    // Roofed Village Notice & Quest Bulletin Board
    for (const sx of [-0.82, 0.82]) addMesh(g, getGeo('vs_nbp', () => new THREE.CylinderGeometry(0.08, 0.09, 2.35, 6)), wd, sx, 1.18, 0);
    addMesh(g, getGeo('vs_nbb', () => new THREE.BoxGeometry(1.56, 1.08, 0.12)), stdMat('#78350f'), 0, 1.56, 0);
    addMesh(g, getGeo('vs_nbn1', () => new THREE.BoxGeometry(0.42, 0.52, 0.04)), stdMat('#fef9c3'), -0.38, 1.64, 0.08, false);
    addMesh(g, getGeo('vs_nbn2', () => new THREE.BoxGeometry(0.46, 0.44, 0.04)), stdMat('#fde68a'), 0.24, 1.5, 0.08, false);
    addMesh(g, getGeo('vs_nbrf', () => new THREE.BoxGeometry(2.05, 0.18, 0.72)), stdMat('#b45309'), 0, 2.38, 0);
  } else if (kind === 'village_gate') {
    // Warm wooden welcome arch at the 4 main Village Rimbun entrances (wide pass-through!)
    const rf = stdMat('#b45309', { map: getRoofTex('#b45309', '#7c2d12'), texKey: 'rf_vg' });
    for (const sx of [-2.4, 2.4]) {
      addMesh(g, getGeo('vs_vgp', () => new THREE.CylinderGeometry(0.22, 0.26, 3.8, 8)), wd, sx, 1.9, 0);
      addMesh(g, getGeo('vs_vgl', () => new THREE.BoxGeometry(0.36, 0.44, 0.36)), stdMat('#fef08a', { emissive: '#f59e0b', emInt: 1.5 }), sx, 3.1, 0.42, false);
      const gl = createGlowSprite('#fbbf24', 2.4, 0.58); gl.position.set(sx, 3.1, 0.42); g.add(gl);
    }
    addMesh(g, getGeo('vs_vgb', () => new THREE.BoxGeometry(5.5, 0.38, 0.44)), wd, 0, 3.65, 0);
    addMesh(g, getGeo('vs_vgr', () => new THREE.BoxGeometry(6.1, 0.46, 1.35)), rf, 0, 4.1, 0);
  }
  return compactStaticGroup(g);
}

// Batched InstancedMesh definitions for all ~145 Village Rimbun support props (cuts ~450 draw calls -> ~14!)
export function getVillageSupportInstancedDefs() {
  const wd = stdMat('#8c5327', { map: getWoodPlankTex('#8c5327', '#522c10'), texKey: 'plk_sp', rough: 0.82 });
  const iron = stdMat('#334155', { metal: 0.65, rough: 0.35 });
  const raw = {
    crate_cluster: [
      { geo: getGeo('vs_cr1', () => new THREE.BoxGeometry(0.82, 0.82, 0.82)), mat: wd, y: 0.41 },
      { geo: getGeo('vs_cr2', () => new THREE.BoxGeometry(0.62, 0.62, 0.62)), mat: wd, x: 0.78, y: 0.31, z: 0.25, ry: 0.4 },
      { geo: getGeo('vs_brl', () => new THREE.CylinderGeometry(0.32, 0.34, 0.88, 10)), mat: wd, x: -0.74, y: 0.44, z: 0.18 },
      { geo: getGeo('vs_bnd', () => new THREE.TorusGeometry(0.34, 0.03, 5, 12)), mat: iron, x: -0.74, y: 0.66, z: 0.18, rx: Math.PI / 2 },
    ],
    lamppost: [
      { geo: getGeo('vs_lp', () => new THREE.CylinderGeometry(0.07, 0.12, 2.95, 8)), mat: iron, y: 1.48 },
      { geo: getGeo('vs_la', () => new THREE.BoxGeometry(0.62, 0.08, 0.08)), mat: iron, x: 0.28, y: 2.86 },
      { geo: getGeo('vs_lg', () => new THREE.BoxGeometry(0.36, 0.46, 0.36)), mat: stdMat('#fef08a', { emissive: '#f59e0b', emInt: 1.85 }), x: 0.52, y: 2.58 },
    ],
    torch_post: [
      { geo: getGeo('vs_tp', () => new THREE.CylinderGeometry(0.08, 0.12, 2.15, 7)), mat: wd, y: 1.08 },
      { geo: getGeo('vs_tb', () => new THREE.CylinderGeometry(0.28, 0.16, 0.28, 7)), mat: iron, y: 2.18 },
      { geo: getGeo('vs_tf', () => new THREE.ConeGeometry(0.22, 0.58, 6)), mat: stdMat('#fb923c', { emissive: '#f97316', emInt: 1.9 }), y: 2.55 },
    ],
    signpost: [
      { geo: getGeo('vs_sp', () => new THREE.CylinderGeometry(0.08, 0.1, 2.0, 6)), mat: wd, y: 1.0 },
      { geo: getGeo('vs_sb1', () => new THREE.BoxGeometry(1.15, 0.34, 0.09)), mat: wd, x: 0.16, y: 1.72, rz: 0.06 },
      { geo: getGeo('vs_sb2', () => new THREE.BoxGeometry(1.0, 0.3, 0.09)), mat: wd, x: -0.14, y: 1.32, ry: 0.7 },
    ],
    bench: [
      { geo: getGeo('vs_bns', () => new THREE.BoxGeometry(1.75, 0.12, 0.56)), mat: wd, y: 0.46 },
      { geo: getGeo('vs_bnb', () => new THREE.BoxGeometry(1.75, 0.42, 0.1)), mat: wd, y: 0.8, z: -0.24 },
      { geo: getGeo('vs_bnl', () => new THREE.BoxGeometry(0.14, 0.46, 0.52)), mat: iron, x: -0.72, y: 0.23 },
      { geo: getGeo('vs_bnl', () => new THREE.BoxGeometry(0.14, 0.46, 0.52)), mat: iron, x: 0.72, y: 0.23 },
    ],
    flower_box: [
      { geo: getGeo('vs_fbx', () => new THREE.BoxGeometry(1.35, 0.42, 0.62)), mat: wd, y: 0.21 },
      { geo: getGeo('vs_fgr', () => new THREE.BoxGeometry(1.22, 0.18, 0.5)), mat: stdMat('#16a34a'), y: 0.44 },
      { geo: getGeo('vs_fbl', () => new THREE.SphereGeometry(0.13, 6, 5)), mat: stdMat('#f43f5e'), x: -0.42, y: 0.62, z: -0.08 },
      { geo: getGeo('vs_fbl', () => new THREE.SphereGeometry(0.13, 6, 5)), mat: stdMat('#facc15'), x: -0.14, y: 0.62, z: 0.08 },
      { geo: getGeo('vs_fbl', () => new THREE.SphereGeometry(0.13, 6, 5)), mat: stdMat('#fb923c'), x: 0.14, y: 0.62, z: -0.08 },
      { geo: getGeo('vs_fbl', () => new THREE.SphereGeometry(0.13, 6, 5)), mat: stdMat('#c084fc'), x: 0.42, y: 0.62, z: 0.08 },
    ],
    fence_seg: [
      { geo: getGeo('vs_fnp', () => new THREE.BoxGeometry(0.15, 0.92, 0.15)), mat: wd, x: -1.2, y: 0.46 },
      { geo: getGeo('vs_fnp', () => new THREE.BoxGeometry(0.15, 0.92, 0.15)), mat: wd, x: 0, y: 0.46 },
      { geo: getGeo('vs_fnp', () => new THREE.BoxGeometry(0.15, 0.92, 0.15)), mat: wd, x: 1.2, y: 0.46 },
      { geo: getGeo('vs_fnr', () => new THREE.BoxGeometry(2.6, 0.12, 0.08)), mat: wd, y: 0.72 },
      { geo: getGeo('vs_fnr', () => new THREE.BoxGeometry(2.6, 0.12, 0.08)), mat: wd, y: 0.34 },
    ],
    cart: [
      { geo: getGeo('vs_ctb', () => new THREE.BoxGeometry(1.65, 0.46, 1.05)), mat: wd, y: 0.68 },
      { geo: getGeo('vs_cth', () => new THREE.BoxGeometry(1.38, 0.5, 0.86)), mat: stdMat('#eab308'), y: 1.02 },
      { geo: getGeo('vs_ctw', () => new THREE.CylinderGeometry(0.42, 0.42, 0.12, 10)), mat: iron, y: 0.42, z: -0.58, rx: Math.PI / 2 },
      { geo: getGeo('vs_ctw', () => new THREE.CylinderGeometry(0.42, 0.42, 0.12, 10)), mat: iron, y: 0.42, z: 0.58, rx: Math.PI / 2 },
      { geo: getGeo('vs_ctsh', () => new THREE.BoxGeometry(1.1, 0.08, 0.08)), mat: wd, x: 1.25, y: 0.56, z: -0.34 },
      { geo: getGeo('vs_ctsh', () => new THREE.BoxGeometry(1.1, 0.08, 0.08)), mat: wd, x: 1.25, y: 0.56, z: 0.34 },
    ],
    notice_board: [
      { geo: getGeo('vs_nbp', () => new THREE.CylinderGeometry(0.08, 0.09, 2.35, 6)), mat: wd, x: -0.82, y: 1.18 },
      { geo: getGeo('vs_nbp', () => new THREE.CylinderGeometry(0.08, 0.09, 2.35, 6)), mat: wd, x: 0.82, y: 1.18 },
      { geo: getGeo('vs_nbb', () => new THREE.BoxGeometry(1.56, 1.08, 0.12)), mat: stdMat('#78350f'), y: 1.56 },
      { geo: getGeo('vs_nbn1', () => new THREE.BoxGeometry(0.42, 0.52, 0.04)), mat: stdMat('#fef9c3'), x: -0.38, y: 1.64, z: 0.08 },
      { geo: getGeo('vs_nbn2', () => new THREE.BoxGeometry(0.46, 0.44, 0.04)), mat: stdMat('#fde68a'), x: 0.24, y: 1.5, z: 0.08 },
      { geo: getGeo('vs_nbrf', () => new THREE.BoxGeometry(2.05, 0.18, 0.72)), mat: stdMat('#b45309'), y: 2.38 },
    ],
  };
  const out = {};
  for (const [k, parts] of Object.entries(raw)) out[k] = optimizePropParts(parts);
  return out;
}

export function createShrineModel(shrine) {
  const g = new THREE.Group();
  const st = stdMat('#78716c', { map: getStoneTex('#78716c', '#44403c'), texKey: 'st_sh' });
  const obMat = stdMat(shrine.color, { map: getRuneTex('#475569', shrine.color), texKey: `shob_${shrine.color}`, emissive: shrine.color, emInt: 0.7, rough: 0.25 });
  addMesh(g, getGeo('shr_b1', () => new THREE.CylinderGeometry(1.85, 2.15, 0.35, 10)), st, 0, 0.18, 0);
  addMesh(g, getGeo('shr_b2', () => new THREE.CylinderGeometry(1.35, 1.62, 0.32, 10)), st, 0, 0.5, 0);
  const crystal = addMesh(g, getGeo('shr_ob', () => new THREE.CylinderGeometry(0.28, 0.56, 2.55, 6)), obMat, 0, 2.05, 0);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    addMesh(g, getGeo('shr_cc', () => new THREE.OctahedronGeometry(0.24, 0)), stdMat(shrine.color, { emissive: shrine.color, emInt: 1.2 }), Math.cos(a) * 1.48, 0.65, Math.sin(a) * 1.48, false);
  }
  const ring = new THREE.Mesh(getGeo('shr_r2', () => new THREE.TorusGeometry(1.45, 0.06, 6, 24)), basicMat(shrine.color, { trans: true, op: 0.75 }));
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.68; g.add(ring);
  const gl = createGlowSprite(shrine.color, 3.6, 0.58); gl.position.set(0, 2.25, 0); g.add(gl);
  const label = makeLabelSprite(shrine.name, shrine.color, 'rgba(15,23,42,0.82)', 0.95);
  label.position.set(0, 3.8, 0); g.add(label);
  return { group: g, crystal, ring, glow: gl };
}

export function createChestModel() {
  const g = new THREE.Group();
  const wd = stdMat('#92400e', { map: getWoodPlankTex('#92400e', '#522c10'), texKey: 'plk_ch', rough: 0.68 });
  const gd = stdMat('#fbbf24', { metal: 0.8, rough: 0.22 });
  addMesh(g, getGeo('ch_b2', () => new THREE.BoxGeometry(1.08, 0.58, 0.76)), wd, 0, 0.29, 0);
  addMesh(g, getGeo('ch_tr', () => new THREE.BoxGeometry(1.12, 0.1, 0.8)), gd, 0, 0.55, 0);
  const lid = new THREE.Group(); lid.position.set(0, 0.58, -0.38);
  const dome = addMesh(lid, getGeo('ch_dm', () => new THREE.CylinderGeometry(0.38, 0.38, 1.08, 10, 1, false, 0, Math.PI)), wd, 0, 0, 0.38);
  dome.rotation.z = Math.PI / 2;
  addMesh(lid, getGeo('ch_lk', () => new THREE.BoxGeometry(0.24, 0.24, 0.12)), gd, 0, -0.02, 0.78);
  g.add(lid);
  return { group: g, lid };
}

export function createAltarModel(altar) {
  const g = new THREE.Group();
  const col = altar.color || '#facc15';
  const st = stdMat('#475569', { map: getStoneTex('#475569', '#1e293b'), texKey: 'st_al' });
  addMesh(g, getGeo('al_b1', () => new THREE.CylinderGeometry(2.05, 2.4, 0.36, 10)), st, 0, 0.18, 0);
  addMesh(g, getGeo('al_b2', () => new THREE.CylinderGeometry(1.48, 1.76, 0.34, 10)), st, 0, 0.52, 0);
  const beam = new THREE.Mesh(getGeo('al_bm2', () => new THREE.CylinderGeometry(0.34, 0.82, 8.2, 10, 1, true)), basicMat(col, { trans: true, op: 0.2, side: THREE.DoubleSide }));
  beam.position.y = 4.5; g.add(beam);
  const orb = addMesh(g, getGeo('al_orb2', () => new THREE.OctahedronGeometry(0.5, 0)), stdMat(col, { emissive: col, emInt: 1.35 }), 0, 1.68, 0, false);
  const gl = createGlowSprite(col, 3.8, 0.65); gl.position.set(0, 1.68, 0); g.add(gl);
  const label = makeLabelSprite(`${altar.name} (Lv.${altar.level})`, col, 'rgba(15,23,42,0.85)', 0.96);
  label.position.set(0, 3.3, 0); g.add(label);
  return { group: g, orb, beam, glow: gl };
}

export function createCampfireModel() {
  const g = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    addMesh(g, getGeo('cf_st', () => new THREE.DodecahedronGeometry(0.2, 0)), stdMat('#64748b', { flat: true }), Math.cos(a) * 0.62, 0.14, Math.sin(a) * 0.62);
  }
  for (let i = 0; i < 4; i++) {
    const log = addMesh(g, getGeo('cf_l2', () => new THREE.CylinderGeometry(0.085, 0.095, 0.96, 6)), stdMat('#5c2d16', { rough: 0.9 }), 0, 0.15, 0);
    log.rotation.z = Math.PI / 2; log.rotation.y = (i / 4) * Math.PI;
  }
  const flame = addMesh(g, getGeo('cf_f2', () => new THREE.ConeGeometry(0.38, 1.02, 7)), stdMat('#f97316', { emissive: '#f97316', emInt: 1.65 }), 0, 0.58, 0, false);
  addMesh(g, getGeo('cf_f3', () => new THREE.ConeGeometry(0.22, 0.68, 6)), stdMat('#fde047', { emissive: '#fde047', emInt: 1.8 }), 0, 0.48, 0, false);
  const gl = createGlowSprite('#fb923c', 3.4, 0.62); gl.position.set(0, 0.85, 0); g.add(gl);
  return { group: g, flame, glow: gl };
}

export function createStructModel(type) {
  const g = new THREE.Group();
  const stMat = stdMat('#94a3b8', { map: getStoneTex('#94a3b8', '#475569'), texKey: 'st_cst', rough: 0.82 });
  if (type === 'floor') {
    addMesh(g, getGeo('st_fl2', () => new THREE.BoxGeometry(2.0, 0.18, 2.0)), stdMat('#e2e8f0', { rough: 0.55 }), 0, 0.09, 0, false);
  } else if (type === 'wall') {
    addMesh(g, getGeo('st_wl2', () => new THREE.BoxGeometry(2.0, 2.2, 1.85)), stMat, 0, 1.1, 0);
    for (const cx of [-0.65, 0, 0.65]) addMesh(g, getGeo('st_crn', () => new THREE.BoxGeometry(0.45, 0.42, 0.45)), stMat, cx, 2.4, 0.68);
  } else if (type === 'gate') {
    addMesh(g, getGeo('st_gp2', () => new THREE.BoxGeometry(0.48, 2.5, 0.52)), stMat, -0.82, 1.25, 0);
    addMesh(g, getGeo('st_gp2', () => new THREE.BoxGeometry(0.48, 2.5, 0.52)), stMat, 0.82, 1.25, 0);
    addMesh(g, getGeo('st_gb2', () => new THREE.BoxGeometry(2.1, 0.56, 0.54)), stMat, 0, 2.5, 0);
    addMesh(g, getGeo('st_gd2', () => new THREE.BoxGeometry(1.12, 1.9, 0.14)), stdMat('#78350f', { map: getWoodPlankTex('#78350f', '#451a03'), texKey: 'plk_gt', rough: 0.75 }), 0, 0.95, 0);
  } else if (type === 'tower') {
    addMesh(g, getGeo('st_tw2', () => new THREE.BoxGeometry(1.65, 3.6, 1.65)), stMat, 0, 1.8, 0);
    addMesh(g, getGeo('st_tr2', () => new THREE.ConeGeometry(1.45, 1.45, 4)), stdMat('#1d4ed8', { map: getRoofTex('#1d4ed8', '#1e3a8a'), texKey: 'rf_tw' }), 0, 4.3, 0).rotation.y = Math.PI / 4;
  } else if (type === 'altar') {
    addMesh(g, getGeo('st_al2', () => new THREE.BoxGeometry(1.55, 0.95, 1.55)), stMat, 0, 0.48, 0);
    addMesh(g, getGeo('st_ac2', () => new THREE.OctahedronGeometry(0.38, 0)), stdMat('#4ade80', { emissive: '#22c55e', emInt: 1.25 }), 0, 1.45, 0, false);
  } else if (type === 'crystal') {
    addMesh(g, getGeo('st_cb2', () => new THREE.BoxGeometry(1.25, 0.42, 1.25)), stMat, 0, 0.21, 0);
    addMesh(g, getGeo('st_cr2', () => new THREE.OctahedronGeometry(0.62, 0)), stdMat('#38bdf8', { emissive: '#0284c7', emInt: 1.3 }), 0, 1.38, 0, false).scale.set(0.75, 1.35, 0.75);
    const gl = createGlowSprite('#38bdf8', 2.8, 0.55); gl.position.set(0, 1.4, 0); g.add(gl);
  } else if (type === 'lamp') {
    addMesh(g, getGeo('st_lp2', () => new THREE.CylinderGeometry(0.07, 0.12, 2.3, 8)), stdMat('#334155', { metal: 0.6 }), 0, 1.15, 0);
    addMesh(g, getGeo('st_lg2', () => new THREE.BoxGeometry(0.36, 0.44, 0.36)), stdMat('#fde047', { emissive: '#f59e0b', emInt: 1.5 }), 0, 2.25, 0.32, false);
    const gl = createGlowSprite('#fde047', 2.4, 0.6); gl.position.set(0, 2.25, 0.32); g.add(gl);
  } else {
    addMesh(g, getGeo('st_sb2', () => new THREE.BoxGeometry(1.25, 0.6, 1.25)), stMat, 0, 0.3, 0);
    addMesh(g, getGeo('st_ss2', () => new THREE.CapsuleGeometry(0.34, 0.95, 4, 8)), stdMat('#cbd5e1', { metal: 0.25, rough: 0.55 }), 0, 1.42, 0);
    addMesh(g, getGeo('st_sh2', () => new THREE.SphereGeometry(0.28, 10, 8)), stdMat('#cbd5e1', { metal: 0.25, rough: 0.55 }), 0, 2.38, 0);
  }
  return g;
}

/* =========================================================
   PERMANENT COMPANION PETS (8 sculpted animated 3D buddies!)
   ========================================================= */
export function createPetModel(petId, spec = {}) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const style = spec.style || 'slime';
  const mainCol = spec.color || '#34d399';
  const accCol = spec.accent || '#fde047';
  const mMain = stdMat(mainCol);
  const mAcc = stdMat(accCol, { emissive: accCol, emInt: 0.55 });
  const mDark = stdMat('#1e293b');
  const mWhite = stdMat('#ffffff');
  const mEye = stdMat('#0f172a');

  let wingL = null, wingR = null, tail = null;

  const addCuteEyes = (y, z, spread = 0.13) => {
    for (const sx of [-spread, spread]) {
      addMesh(body, getGeo('pet_eye', () => new THREE.SphereGeometry(0.055, 8, 6)), mEye, sx, y, z, false);
      addMesh(body, getGeo('pet_ehi', () => new THREE.SphereGeometry(0.022, 6, 5)), mWhite, sx - 0.015, y + 0.02, z + 0.04, false);
    }
  };

  if (style === 'slime') {
    const gelMat = stdMat(mainCol, { trans: true, op: 0.86, emissive: mainCol, emInt: 0.28 });
    const dome = addMesh(body, getGeo('pet_sl_b', () => new THREE.SphereGeometry(0.38, 12, 10)), gelMat, 0, 0.3, 0);
    dome.scale.set(1.12, 0.86, 1.08);
    addMesh(body, getGeo('pet_sl_c', () => new THREE.OctahedronGeometry(0.15, 0)), mAcc, 0, 0.32, 0, false);
    addMesh(body, getGeo('pet_sl_cr', () => new THREE.ConeGeometry(0.11, 0.22, 5)), mAcc, 0, 0.68, 0, false);
    addCuteEyes(0.34, 0.36, 0.14);
  } else if (style === 'fairy') {
    addMesh(body, getGeo('pet_fa_b', () => new THREE.SphereGeometry(0.24, 10, 8)), mAcc, 0, 0.45, 0, false);
    addMesh(body, getGeo('pet_fa_h', () => new THREE.TorusGeometry(0.22, 0.032, 6, 14)), stdMat('#fde047', { emissive: '#fde047', emInt: 1.2 }), 0, 0.78, 0, false).rotation.x = Math.PI / 2;
    const wGeo = getGeo('pet_fa_w', () => new THREE.ConeGeometry(0.18, 0.56, 4));
    wingL = new THREE.Group(); wingL.position.set(-0.18, 0.48, -0.08);
    const wl = addMesh(wingL, wGeo, stdMat('#bae6fd', { trans: true, op: 0.78, emissive: '#38bdf8', emInt: 0.65 }), -0.22, 0.05, 0, false);
    wl.rotation.z = Math.PI / 2.2;
    wingR = new THREE.Group(); wingR.position.set(0.18, 0.48, -0.08);
    const wr = addMesh(wingR, wGeo, stdMat('#bae6fd', { trans: true, op: 0.78, emissive: '#38bdf8', emInt: 0.65 }), 0.22, 0.05, 0, false);
    wr.rotation.z = -Math.PI / 2.2;
    body.add(wingL, wingR);
    addCuteEyes(0.47, 0.21, 0.09);
  } else if (style === 'kitsune' || style === 'cat') {
    const belly = stdMat('#fef9c3');
    addMesh(body, getGeo('pet_kc_b', () => new THREE.BoxGeometry(0.42, 0.34, 0.56)), mMain, 0, 0.34, 0);
    addMesh(body, getGeo('pet_kc_h', () => new THREE.SphereGeometry(0.27, 10, 8)), mMain, 0, 0.6, 0.22);
    addMesh(body, getGeo('pet_kc_m', () => new THREE.ConeGeometry(0.11, 0.18, 6)), belly, 0, 0.55, 0.46).rotation.x = Math.PI / 2;
    for (const sx of [-0.15, 0.15]) {
      const ear = addMesh(body, getGeo('pet_kc_e', () => new THREE.ConeGeometry(0.1, 0.28, 4)), mMain, sx, 0.86, 0.2);
      ear.rotation.z = sx < 0 ? 0.22 : -0.22;
      addMesh(body, getGeo('pet_kc_p', () => new THREE.CylinderGeometry(0.06, 0.06, 0.2, 6)), mDark, sx * 0.9, 0.1, 0.16);
      addMesh(body, getGeo('pet_kc_p', () => new THREE.CylinderGeometry(0.06, 0.06, 0.2, 6)), mDark, sx * 0.9, 0.1, -0.16);
    }
    if (style === 'cat') {
      addMesh(body, getGeo('pet_st_cr', () => new THREE.OctahedronGeometry(0.1, 0)), mAcc, 0, 0.92, 0.22, false);
    }
    tail = new THREE.Group(); tail.position.set(0, 0.38, -0.28);
    const tCnt = style === 'kitsune' ? 3 : 1;
    for (let ti = 0; ti < tCnt; ti++) {
      const a = (ti - (tCnt - 1) / 2) * 0.46;
      const tm = addMesh(tail, getGeo('pet_kc_t', () => new THREE.ConeGeometry(0.13, 0.54, 6)), ti === 1 || tCnt === 1 ? mAcc : mMain, Math.sin(a) * 0.16, 0.18, -0.2);
      tm.rotation.x = -0.85; tm.rotation.z = -a;
    }
    body.add(tail);
    addCuteEyes(0.62, 0.44, 0.11);
  } else if (style === 'turtle') {
    const sh = addMesh(body, getGeo('pet_tu_s', () => new THREE.SphereGeometry(0.42, 10, 8)), mMain, 0, 0.34, 0);
    sh.scale.set(1.08, 0.68, 1.24);
    addMesh(body, getGeo('pet_tu_r', () => new THREE.TorusGeometry(0.42, 0.07, 6, 12)), mAcc, 0, 0.26, 0).rotation.x = Math.PI / 2;
    addMesh(body, getGeo('pet_tu_h', () => new THREE.SphereGeometry(0.2, 10, 8)), stdMat('#34d399'), 0, 0.34, 0.54);
    for (const sx of [-0.36, 0.36]) for (const sz of [0.24, -0.24]) {
      const fl = addMesh(body, getGeo('pet_tu_f', () => new THREE.BoxGeometry(0.24, 0.08, 0.16)), stdMat('#2dd4bf'), sx, 0.14, sz);
      fl.rotation.y = sx < 0 ? 0.3 : -0.3;
    }
    addCuteEyes(0.39, 0.71, 0.09);
  } else if (style === 'barong') {
    const mGold = stdMat('#fbbf24', { emissive: '#d97706', emInt: 0.45 });
    addMesh(body, getGeo('pet_br_b', () => new THREE.BoxGeometry(0.48, 0.4, 0.64)), mMain, 0, 0.38, 0);
    addMesh(body, getGeo('pet_br_m', () => new THREE.SphereGeometry(0.34, 10, 8)), mGold, 0, 0.62, 0.24);
    addMesh(body, getGeo('pet_br_f', () => new THREE.BoxGeometry(0.34, 0.32, 0.24)), stdMat('#ef4444'), 0, 0.58, 0.42);
    addMesh(body, getGeo('pet_br_c', () => new THREE.ConeGeometry(0.2, 0.34, 5)), mGold, 0, 0.96, 0.24);
    for (const sx of [-0.18, 0.18]) for (const sz of [0.2, -0.2]) {
      addMesh(body, getGeo('pet_kc_p', () => new THREE.CylinderGeometry(0.06, 0.06, 0.2, 6)), mWhite, sx, 0.1, sz);
    }
    tail = new THREE.Group(); tail.position.set(0, 0.46, -0.32);
    addMesh(tail, getGeo('pet_br_t', () => new THREE.ConeGeometry(0.14, 0.48, 6)), mGold, 0, 0.22, -0.06).rotation.x = -0.35;
    body.add(tail);
    addCuteEyes(0.62, 0.54, 0.1);
  } else {
    // Mini Dragon & Mini Phoenix (winged flying companions!)
    const isPhx = style === 'phoenix';
    addMesh(body, getGeo('pet_dr_b', () => new THREE.SphereGeometry(0.28, 10, 8)), mMain, 0, 0.42, 0).scale.set(0.95, 0.9, 1.35);
    addMesh(body, getGeo('pet_dr_h', () => new THREE.SphereGeometry(0.22, 10, 8)), mMain, 0, 0.62, 0.3);
    addMesh(body, getGeo('pet_dr_s', () => new THREE.ConeGeometry(0.1, 0.22, 5)), isPhx ? mAcc : mMain, 0, 0.58, 0.52).rotation.x = Math.PI / 2;
    for (const sx of [-0.11, 0.11]) {
      const hr = addMesh(body, getGeo('pet_dr_hr', () => new THREE.ConeGeometry(0.045, 0.24, 5)), mAcc, sx, 0.82, 0.22);
      hr.rotation.x = -0.35; hr.rotation.z = sx < 0 ? 0.25 : -0.25;
    }
    const wGeo = getGeo('pet_dr_w', () => new THREE.BoxGeometry(0.62, 0.06, 0.34));
    const wMat = isPhx ? mAcc : stdMat('#9a3412', { emissive: '#f97316', emInt: 0.35 });
    wingL = new THREE.Group(); wingL.position.set(-0.22, 0.5, 0);
    addMesh(wingL, wGeo, wMat, -0.3, 0, -0.04);
    wingR = new THREE.Group(); wingR.position.set(0.22, 0.5, 0);
    addMesh(wingR, wGeo, wMat, 0.3, 0, -0.04);
    body.add(wingL, wingR);
    tail = new THREE.Group(); tail.position.set(0, 0.42, -0.34);
    addMesh(tail, getGeo('pet_dr_t', () => new THREE.ConeGeometry(0.11, 0.56, 6)), mAcc, 0, 0.04, -0.24).rotation.x = -Math.PI / 2.2;
    body.add(tail);
    addCuteEyes(0.65, 0.48, 0.095);
  }

  const glow = createGlowSprite(accCol, 1.55, 0.42);
  glow.position.set(0, 0.46, 0);
  body.add(glow);

  const blob = new THREE.Mesh(
    getGeo('pet_blob', () => new THREE.CircleGeometry(0.36, 10)),
    basicMat('#060912', { trans: true, op: 0.38, depthWrite: false })
  );
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = 0.03;
  root.add(blob);

  return { root, body, wingL, wingR, tail, glow, flies: !!spec.flies };
}

/* =========================================================
   3D ARCHED WOODEN RIVER BRIDGES & ANIMATED WATERFALLS (v32)
   ========================================================= */
export function createArchedBridgeModel(lenTiles = 5.4) {
  const g = new THREE.Group();
  const lenM = Math.max(8.5, lenTiles * 2.67);
  const wM = 4.6;
  const wdDeck = stdMat('#8c5327', { map: getWoodPlankTex('#9a5b2c', '#5c2d16'), texKey: 'plk_br', rough: 0.8 });
  const wdDark = stdMat('#5c2d16', { rough: 0.86 });
  const ropeMat = stdMat('#d6b278', { rough: 0.9 });
  const lanMat = stdMat('#fde047', { emissive: '#f59e0b', emInt: 1.45 });

  // Segmented arched plank deck (7 smooth segments curving gently over the river!)
  const segs = 7;
  const segL = lenM / segs;
  const archH = 0.56;
  for (let i = 0; i < segs; i++) {
    const f0 = i / segs, f1 = (i + 1) / segs;
    const z0 = (f0 - 0.5) * lenM, z1 = (f1 - 0.5) * lenM, zm = (z0 + z1) * 0.5;
    const y0 = Math.sin(f0 * Math.PI) * archH;
    const y1 = Math.sin(f1 * Math.PI) * archH;
    const ym = (y0 + y1) * 0.5;
    const slope = Math.atan2(y1 - y0, z1 - z0);
    const lk = Math.round(lenM);
    const plank = addMesh(g, getGeo(`br_plk_${lk}`, () => new THREE.BoxGeometry(wM, 0.20, segL + 0.18)), wdDeck, 0, ym, zm);
    plank.rotation.x = -slope;
    // Arched side handrails
    for (const sx of [-wM * 0.47, wM * 0.47]) {
      const rail = addMesh(g, getGeo(`br_rl_${lk}`, () => new THREE.BoxGeometry(0.14, 0.14, segL + 0.14)), wdDark, sx, ym + 0.94, zm);
      rail.rotation.x = -slope;
      const midR = addMesh(g, getGeo(`br_mr_${lk}`, () => new THREE.BoxGeometry(0.08, 0.08, segL + 0.14)), ropeMat, sx, ym + 0.50, zm, false);
      midR.rotation.x = -slope;
    }
  }
  // Sturdy wooden posts along both sides + glowing warm lanterns at the 4 bridge corners!
  for (let i = 0; i <= segs; i += 2) {
    const f = i / segs;
    const z = (f - 0.5) * lenM;
    const y = Math.sin(f * Math.PI) * archH;
    const isEnd = (i === 0 || i === segs);
    for (const sx of [-wM * 0.47, wM * 0.47]) {
      addMesh(g, getGeo('br_pst', () => new THREE.BoxGeometry(0.22, 1.35, 0.22)), wdDark, sx, y + 0.58, z);
      addMesh(g, getGeo('br_pil', () => new THREE.CylinderGeometry(0.16, 0.2, 2.4, 7)), wdDark, sx * 0.92, y - 1.15, z);
      if (isEnd) {
        addMesh(g, getGeo('br_lnt', () => new THREE.BoxGeometry(0.32, 0.38, 0.32)), lanMat, sx, y + 1.44, z, false);
        const gl = createGlowSprite('#fbbf24', 3.2, 0.72);
        gl.position.set(sx, y + 1.44, z);
        g.add(gl);
      }
    }
  }
  return compactStaticGroup(g);
}

export function createWaterfallModel(dropM = 2.6, widthM = 5.2) {
  const g = new THREE.Group();
  const h = Math.max(1.8, dropM);
  const w = Math.max(3.6, widthM);
  const wfTex = getWaterTex().clone();
  wfTex.needsUpdate = true;
  wfTex.wrapS = wfTex.wrapT = THREE.RepeatWrapping;
  wfTex.repeat.set(Math.max(1, Math.round(w / 2.2)), Math.max(1, Math.round(h / 1.4)));
  const wfMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#7dd3fc'),
    map: wfTex,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  // Slightly tilted waterfall curtain cascading down the cliff!
  const curtain = new THREE.Mesh(new THREE.PlaneGeometry(w, h + 0.45, 4, 4), wfMat);
  curtain.position.set(0, h * 0.5, 0.35);
  curtain.rotation.x = -0.26;
  g.add(curtain);
  // White foaming crest at top & turbulent foam pool at base!
  const foamMat = basicMat('#f0f9ff', { trans: true, op: 0.72, depthWrite: false });
  const topFoam = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, w * 0.95, 8), foamMat);
  topFoam.rotation.z = Math.PI / 2;
  topFoam.position.set(0, h + 0.04, 0.02);
  g.add(topFoam);
  const botFoam = new THREE.Mesh(new THREE.TorusGeometry(w * 0.36, 0.32, 6, 16), foamMat);
  botFoam.rotation.x = Math.PI / 2;
  botFoam.scale.set(1.25, 0.65, 1);
  botFoam.position.set(0, 0.14, 0.85);
  g.add(botFoam);
  const mist = createGlowSprite('#e0f2fe', w * 1.15, 0.48);
  mist.position.set(0, 0.65, 0.95);
  g.add(mist);
  g.userData.waterfall = { tex: wfTex, botFoam, mist };
  return g;
}
