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
  return makeTex(`stone_${base}_${line}`, 128, (ctx, s) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = line; ctx.lineWidth = 3;
    for (let y = 0; y < s; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y); ctx.stroke();
      const off = (y / 32) % 2 === 0 ? 0 : 32;
      for (let x = off; x < s; x += 64) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 32); ctx.stroke();
      }
    }
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect((i * 37) % s, (i * 53) % s, 10, 6);
    }
  });
}

function getRoofTex(base = '#b45309', dark = '#7c2d12') {
  return makeTex(`roof_${base}_${dark}`, 128, (ctx, s) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = dark; ctx.lineWidth = 3;
    for (let y = 16; y <= s; y += 22) {
      for (let x = -12; x <= s + 12; x += 24) {
        const ox = ((y / 22) | 0) % 2 ? 12 : 0;
        ctx.beginPath(); ctx.arc(x + ox, y, 12, 0, Math.PI); ctx.stroke();
      }
    }
  });
}

function getScaleTex(base = '#ea580c', hi = '#fde047') {
  return makeTex(`scale_${base}_${hi}`, 128, (ctx, s) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = hi; ctx.globalAlpha = 0.32; ctx.lineWidth = 2.5;
    for (let y = 8; y <= s + 16; y += 16) {
      for (let x = 0; x <= s + 16; x += 18) {
        const ox = ((y / 16) | 0) % 2 ? 9 : 0;
        ctx.beginPath(); ctx.arc(x + ox, y, 9, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
    }
  });
}

export function stdMat(color, opts = {}) {
  const key = `s|${color}|${opts.rough ?? 0.62}|${opts.metal ?? 0.08}|${opts.emissive ?? 0}|${opts.emInt ?? 0}|${opts.trans ? 1 : 0}|${opts.op ?? 1}|${opts.flat ? 1 : 0}|${opts.side ?? 0}|${opts.texKey ?? ''}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      roughness: opts.rough ?? 0.62,
      metalness: opts.metal ?? 0.08,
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
  const shape = (spec && spec.shape) || 'sword';
  const fx = spec && spec.fx;
  const bladeCol = (spec && (spec.bladeColor || spec.color)) || '#e2e8f0';
  const hiltCol = (spec && spec.hiltColor) || '#78350f';
  const gemCol = (spec && spec.gemColor) || (spec && spec.rarity === 'legendary' ? bladeCol : null);
  const bladeMat = stdMat(bladeCol, {
    metal: 0.78, rough: 0.22,
    emissive: (spec && (spec.rarity === 'legendary' || spec.rarity === 'epic')) ? bladeCol : 0,
    emInt: spec && spec.rarity === 'legendary' ? 0.45 : 0.2,
  });
  const hiltMat = stdMat(hiltCol, { rough: 0.65, metal: 0.2 });
  const goldMat = stdMat('#fbbf24', { metal: 0.75, rough: 0.25 });

  // Sculpted grip + pommel
  addMesh(g, getGeo('w_grip', () => new THREE.CylinderGeometry(0.036, 0.044, 0.34, 8)), hiltMat, 0, 0.05, 0);
  addMesh(g, getGeo('w_pom', () => new THREE.SphereGeometry(0.062, 8, 6)), goldMat, 0, -0.13, 0);
  // Guard
  addMesh(g, getGeo('w_grd', () => new THREE.CapsuleGeometry(0.038, 0.24, 4, 6)), goldMat, 0, 0.23, 0).rotation.z = Math.PI / 2;

  if (fx === 'bali' || (spec && spec.id === 'bali_keris')) {
    // Wavy golden Balinese Keris Naga (Sheet 5)
    const kerisGeo = makeExtrudeBlade('w_keris', [
      [-0.07, 0.25], [-0.04, 0.45], [-0.08, 0.65], [-0.03, 0.85], [-0.06, 1.05], [0, 1.32],
      [0.05, 1.05], [0.08, 0.85], [0.03, 0.65], [0.09, 0.45], [0.07, 0.25],
    ], 0.035);
    addMesh(g, kerisGeo, bladeMat, 0, 0, 0);
  } else if (shape === 'dagger') {
    const dagGeo = makeExtrudeBlade('w_dag', [[-0.08, 0.25], [-0.1, 0.5], [0, 0.88], [0.1, 0.5], [0.08, 0.25]], 0.03);
    addMesh(g, dagGeo, bladeMat, 0, 0, 0);
  } else if (shape === 'axe') {
    addMesh(g, getGeo('w_ax_p', () => new THREE.CylinderGeometry(0.038, 0.044, 1.08, 8)), hiltMat, 0, 0.44, 0);
    const axGeo = makeExtrudeBlade('w_ax_h', [
      [-0.36, 0.64], [-0.42, 0.84], [-0.32, 1.02], [-0.08, 0.92], [0.08, 0.92], [0.32, 1.02], [0.42, 0.84], [0.36, 0.64], [0.08, 0.72], [-0.08, 0.72],
    ], 0.05);
    addMesh(g, axGeo, bladeMat, 0, 0, 0);
  } else if (shape === 'spear') {
    addMesh(g, getGeo('w_sp_p', () => new THREE.CylinderGeometry(0.032, 0.038, 1.38, 8)), hiltMat, 0, 0.55, 0);
    const tipGeo = makeExtrudeBlade('w_sp_t', [[-0.09, 1.18], [-0.14, 1.38], [0, 1.82], [0.14, 1.38], [0.09, 1.18]], 0.045);
    addMesh(g, tipGeo, bladeMat, 0, 0, 0);
  } else if (shape === 'scimitar') {
    const sciGeo = makeExtrudeBlade('w_sci', [
      [-0.05, 0.25], [-0.02, 0.62], [0.08, 0.96], [0.24, 1.24], [0.16, 1.28], [0.0, 1.02], [-0.1, 0.65], [-0.09, 0.25],
    ], 0.035);
    addMesh(g, sciGeo, bladeMat, 0, 0, 0);
  } else if (shape === 'blade') {
    const grGeo = makeExtrudeBlade('w_grt', [[-0.09, 0.25], [-0.11, 1.12], [0, 1.46], [0.11, 1.12], [0.09, 0.25]], 0.045);
    addMesh(g, grGeo, bladeMat, 0, 0, 0);
  } else {
    const swGeo = makeExtrudeBlade('w_swd', [[-0.065, 0.25], [-0.075, 1.02], [0, 1.28], [0.075, 1.02], [0.065, 0.25]], 0.035);
    addMesh(g, swGeo, bladeMat, 0, 0, 0);
  }

  if (gemCol) {
    addMesh(g, getGeo('w_gem', () => new THREE.OctahedronGeometry(0.075, 0)), stdMat(gemCol, { emissive: gemCol, emInt: 1.25, rough: 0.1 }), 0, 0.24, 0.055, false);
  }
  g.rotation.x = Math.PI * 0.16;
  return g;
}

export function createShieldMesh(color = '#a16207', id = '') {
  const g = new THREE.Group();
  const trimMat = stdMat('#d97706', { metal: 0.65, rough: 0.3 });
  if (id === 'wood_shield' || color === '#a16207') {
    // Round banded wooden buckler (Sheet 5)
    const d = addMesh(g, getGeo('sh_rnd', () => new THREE.CylinderGeometry(0.32, 0.32, 0.07, 14)), stdMat('#92400e', { rough: 0.72 }), 0, 0, 0);
    d.rotation.x = Math.PI / 2;
    addMesh(g, getGeo('sh_rim', () => new THREE.TorusGeometry(0.32, 0.032, 6, 16)), stdMat('#94a3b8', { metal: 0.7, rough: 0.3 }), 0, 0, 0.01);
    addMesh(g, getGeo('sh_bs', () => new THREE.SphereGeometry(0.095, 10, 8)), stdMat('#cbd5e1', { metal: 0.75, rough: 0.25 }), 0, 0, 0.04);
  } else {
    // Sculpted Kite / Aegis Shield (Sheet 5)
    const kite = makeExtrudeBlade('sh_kite', [[-0.28, 0.3], [0.28, 0.3], [0.3, -0.05], [0, -0.38], [-0.3, -0.05]], 0.06);
    addMesh(g, kite, stdMat(color, { metal: 0.55, rough: 0.3, emissive: color, emInt: 0.15 }), 0, 0, 0);
    addMesh(g, getGeo('sh_emb', () => new THREE.OctahedronGeometry(0.11, 0)), trimMat, 0, 0.02, 0.055, false);
  }
  return g;
}

/* =========================================================
   SCULPTED CHIBI-HEROIC CHARACTER & 4 VILLAGE NPCS (Sheet 1)
   ========================================================= */
export function createHeroModel(cloakColor = '#059669', weaponSpec = null, shieldSpec = null, opts = {}) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const tunicMat = stdMat(cloakColor, { rough: 0.65 });
  const skinMat = stdMat('#fcd5b5', { rough: 0.62 });
  const bootMat = stdMat('#5c3a21', { rough: 0.78 });
  const beltMat = stdMat('#78350f', { rough: 0.7 });
  const goldMat = stdMat('#fbbf24', { metal: 0.72, rough: 0.25 });

  // Sculpted boots & legs (CapsuleGeometry)
  const legGeo = getGeo('h_cleg', () => new THREE.CapsuleGeometry(0.105, 0.22, 4, 8));
  const bootGeo = getGeo('h_boot', () => new THREE.SphereGeometry(0.125, 8, 6));
  const legL = new THREE.Group(); legL.position.set(-0.15, 0.44, 0);
  addMesh(legL, legGeo, stdMat('#334155', { rough: 0.8 }), 0, -0.14, 0);
  addMesh(legL, bootGeo, bootMat, 0, -0.32, 0.04).scale.set(1, 0.8, 1.3);
  body.add(legL);

  const legR = new THREE.Group(); legR.position.set(0.15, 0.44, 0);
  addMesh(legR, legGeo, stdMat('#334155', { rough: 0.8 }), 0, -0.14, 0);
  addMesh(legR, bootGeo, bootMat, 0, -0.32, 0.04).scale.set(1, 0.8, 1.3);
  body.add(legR);

  // Tapered heroic tunic torso + flared skirt hem + belt + collar (Sheet 1)
  const torsoGeo = getGeo('h_ctors', () => new THREE.CylinderGeometry(0.24, 0.34, 0.62, 10));
  const torso = addMesh(body, torsoGeo, tunicMat, 0, 0.76, 0);
  // Leather belt & golden buckle
  addMesh(body, getGeo('h_cbelt', () => new THREE.CylinderGeometry(0.305, 0.315, 0.11, 10)), beltMat, 0, 0.62, 0);
  addMesh(body, getGeo('h_buck', () => new THREE.BoxGeometry(0.12, 0.1, 0.06)), goldMat, 0, 0.62, 0.31);
  // Shoulder pauldrons
  addMesh(body, getGeo('h_paul', () => new THREE.SphereGeometry(0.14, 8, 6)), stdMat('#92400e', { rough: 0.65 }), -0.32, 1.0, 0);
  addMesh(body, getGeo('h_paul', () => new THREE.SphereGeometry(0.14, 8, 6)), stdMat('#92400e', { rough: 0.65 }), 0.32, 1.0, 0);

  // Curved flowing cape on back (-Z)
  const capePivot = new THREE.Group();
  capePivot.position.set(0, 1.02, -0.18);
  const capeGeo = getGeo('h_ccape', () => new THREE.CylinderGeometry(0.22, 0.38, 0.74, 8, 1, true, Math.PI * 0.62, Math.PI * 0.76));
  const cape = addMesh(capePivot, capeGeo, stdMat(cloakColor, { rough: 0.72, side: THREE.DoubleSide }), 0, -0.34, 0.02);
  cape.rotation.x = 0.22;
  body.add(capePivot);

  // Chibi-heroic rounded head with painted expressive face (Sheet 1)
  const head = new THREE.Group();
  head.position.set(0, 1.42, 0);
  const headMesh = addMesh(head, getGeo('h_chead', () => new THREE.SphereGeometry(0.36, 14, 12)), skinMat, 0, 0, 0);
  headMesh.scale.set(1.04, 0.96, 1.0);
  // Front face curved patch
  const faceMat = stdMat('#ffffff', { rough: 0.55, map: getHeroFaceTex(opts.eyeColor || '#1e293b', !!opts.beard), texKey: `f_${opts.eyeColor}_${opts.beard}` });
  const facePlane = new THREE.Mesh(getGeo('h_facep', () => new THREE.SphereGeometry(0.364, 12, 10, -0.58, 1.16, 0.85, 1.45)), faceMat);
  facePlane.rotation.y = Math.PI / 2; // center patch onto +Z
  head.add(facePlane);

  // Sculpted hair cap + spiky swept hair locks (Sheet 1)
  const hairCol = opts.hairColor || '#6b3a1e';
  const hairMat = stdMat(hairCol, { rough: 0.78 });
  const hairCap = addMesh(head, getGeo('h_hcap', () => new THREE.SphereGeometry(0.385, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56)), hairMat, 0, 0.04, -0.02);
  hairCap.rotation.x = -0.18;
  // Spiky hair bangs/tufts
  const tuftGeo = getGeo('h_tuft', () => new THREE.ConeGeometry(0.11, 0.28, 6));
  [[-0.22, 0.34, 0.12, 0.55, 0.45], [0.0, 0.42, 0.14, 0.3, 0], [0.22, 0.34, 0.12, 0.55, -0.45], [-0.14, 0.38, -0.18, -0.5, 0.3], [0.16, 0.36, -0.18, -0.5, -0.3]].forEach(([x, y, z, rx, rz]) => {
    const t = addMesh(head, tuftGeo, hairMat, x, y, z, false);
    t.rotation.set(rx, 0, rz);
  });
  // Colorful headband + fluttering ribbon tails
  if (!opts.noBand) {
    addMesh(head, getGeo('h_hband', () => new THREE.TorusGeometry(0.36, 0.048, 6, 16)), tunicMat, 0, 0.14, 0, false).rotation.x = Math.PI / 2;
    const tail1 = addMesh(head, getGeo('h_htail', () => new THREE.ConeGeometry(0.05, 0.36, 4)), tunicMat, 0.18, 0.08, -0.38, false);
    tail1.rotation.set(-1.1, 0, -0.4);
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

  return { root, body, head, legL, legR, armL, armR, capePivot, weaponSlot, shieldSlot, mountSlot, shieldDome, torso };
}

export function createNpcModel(npc) {
  const id = npc.id;
  const opts = id === 'elder'
    ? { hairColor: '#e2e8f0', beard: true, noBand: true }
    : id === 'smith'
      ? { hairColor: '#451a03', noBand: true }
      : id === 'merchant'
        ? { hairColor: '#1e293b', noBand: true }
        : { hairColor: '#6b3a1e', noBand: true };
  const m = createHeroModel(npc.cloak || '#1e3a8a', null, null, opts);
  if (id === 'elder') {
    // Wooden staff with spiral top (Sheet 1)
    addMesh(m.armR, getGeo('npc_stf', () => new THREE.CylinderGeometry(0.04, 0.045, 1.55, 6)), stdMat('#78350f'), 0.08, -0.05, 0.14);
    addMesh(m.armR, getGeo('npc_orb', () => new THREE.SphereGeometry(0.11, 8, 6)), stdMat('#38bdf8', { emissive: '#38bdf8', emInt: 0.9 }), 0.08, 0.76, 0.14, false);
  } else if (id === 'smith') {
    // Blacksmith hammer (Sheet 1)
    addMesh(m.armR, getGeo('npc_hh', () => new THREE.CylinderGeometry(0.035, 0.04, 0.55, 6)), stdMat('#78350f'), 0.05, -0.35, 0.18).rotation.x = 1.2;
    addMesh(m.armR, getGeo('npc_hm', () => new THREE.BoxGeometry(0.24, 0.18, 0.34)), stdMat('#64748b', { metal: 0.7, rough: 0.3 }), 0.05, -0.44, 0.42);
  } else if (id === 'scout') {
    // Wide conical golden explorer hat (Sheet 1)
    addMesh(m.head, getGeo('npc_shat', () => new THREE.ConeGeometry(0.56, 0.28, 12)), stdMat('#d97706', { rough: 0.7 }), 0, 0.34, 0);
  } else if (id === 'merchant') {
    // Ornate golden-purple turban with gem (Sheet 1)
    addMesh(m.head, getGeo('npc_turb', () => new THREE.SphereGeometry(0.39, 12, 10)), stdMat('#eab308', { rough: 0.55 }), 0, 0.22, 0).scale.set(1.05, 0.72, 1.05);
    addMesh(m.head, getGeo('npc_tgem', () => new THREE.OctahedronGeometry(0.09, 0)), stdMat('#e879f9', { emissive: '#e879f9', emInt: 1.0 }), 0, 0.28, 0.38, false);
  }
  const label = makeLabelSprite(npc.name, '#fde047', 'rgba(15,23,42,0.82)', 0.92);
  label.position.set(0, 2.42, 0);
  m.root.add(label);
  const marker = addMesh(m.root, getGeo('npc_mk', () => new THREE.OctahedronGeometry(0.15, 0)), stdMat('#facc15', { emissive: '#facc15', emInt: 1.0 }), 0, 2.08, 0, false);
  return { root: m.root, marker, body: m.body };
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
  const matMain = stdMat(col, { rough: isBoss ? 0.42 : 0.58, metal: isBoss ? 0.28 : 0.08, emissive: isBoss ? acc : 0, emInt: isBoss ? 0.16 : 0 });
  const matAcc = stdMat(acc, { rough: 0.32, metal: 0.35, emissive: acc, emInt: 0.68 });
  const goldMat = stdMat('#fbbf24', { metal: 0.78, rough: 0.24, emissive: '#d97706', emInt: 0.25 });

  if (type.includes('slime')) {
    // Glossy translucent jelly dome + sprouting leaf (Sheet 2) + jeweled crown for Slime King (Sheet 3)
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
    addMesh(body, getGeo('e_bhd', () => new THREE.SphereGeometry(0.36, 10, 8)), matMain, 0, 0.58, 0.64);
    addMesh(body, getGeo('e_bsn', () => new THREE.CylinderGeometry(0.16, 0.2, 0.22, 8)), stdMat('#fda4af', { rough: 0.7 }), 0, 0.5, 0.96).rotation.x = Math.PI / 2;
    for (const sx of [-1, 1]) addMesh(body, getGeo('e_btusk', () => new THREE.ConeGeometry(0.075, 0.38, 6)), matAcc, sx * 0.24, 0.56, 0.94).rotation.set(0.55, 0, sx * -0.35);
    [[-0.28,0.34],[0.28,0.34],[-0.28,-0.34],[0.28,-0.34]].forEach(([x,z]) => addMesh(body, getGeo('e_legc', () => new THREE.CapsuleGeometry(0.1, 0.22, 4, 6)), matMain, x, 0.18, z));
  } else if (type.includes('wolf') || type.includes('kitsune')) {
    addMesh(body, getGeo('e_wcap', () => new THREE.CapsuleGeometry(0.34, 0.72, 6, 10)), matMain, 0, 0.68, 0).rotation.x = Math.PI / 2;
    addMesh(body, getGeo('e_whd', () => new THREE.SphereGeometry(0.3, 10, 8)), matMain, 0, 0.92, 0.65);
    addMesh(body, getGeo('e_wsn', () => new THREE.ConeGeometry(0.15, 0.38, 6)), matMain, 0, 0.85, 0.96).rotation.x = Math.PI / 2;
    for (const sx of [-1, 1]) {
      addMesh(body, getGeo('e_wear', () => new THREE.ConeGeometry(0.1, 0.28, 5)), matAcc, sx * 0.17, 1.24, 0.6);
      addMesh(body, getGeo('e_wey', () => new THREE.SphereGeometry(0.055, 6, 6)), basicMat(acc), sx * 0.13, 0.96, 0.9, false);
    }
    [[-0.2,0.38],[0.2,0.38],[-0.2,-0.38],[0.2,-0.38]].forEach(([x,z]) => addMesh(body, getGeo('e_wlegc', () => new THREE.CapsuleGeometry(0.085, 0.34, 4, 6)), matMain, x, 0.24, z));
    const tailCount = type.includes('kitsune') ? 9 : 1;
    for (let i = 0; i < tailCount; i++) {
      const f = tailCount === 1 ? 0 : (i / (tailCount - 1) - 0.5) * 2;
      const t = addMesh(body, getGeo('e_kt2', () => new THREE.ConeGeometry(0.14, 1.05, 7)), matAcc, f * 0.42, 0.95 + (1 - Math.abs(f)) * 0.28, -0.78);
      t.rotation.set(-0.68, 0, -f * 0.75);
    }
  } else if (type.includes('crab')) {
    addMesh(body, getGeo('e_crab2', () => new THREE.SphereGeometry(0.66, 12, 10)), matMain, 0, 0.48, 0).scale.set(1.25, 0.56, 0.95);
    for (const sx of [-1, 1]) {
      addMesh(body, getGeo('e_claw2', () => new THREE.SphereGeometry(0.28, 8, 6)), matAcc, sx * 0.82, 0.48, 0.56).scale.set(0.85, 0.7, 1.4);
      addMesh(body, getGeo('e_cey', () => new THREE.SphereGeometry(0.07, 6, 6)), basicMat('#0f172a'), sx * 0.26, 0.86, 0.45, false);
    }
  } else if (type.includes('scorpion')) {
    addMesh(body, getGeo('e_scb2', () => new THREE.CapsuleGeometry(0.32, 0.65, 5, 8)), matMain, 0, 0.34, 0).rotation.x = Math.PI / 2;
    const scCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.35, -0.45), new THREE.Vector3(0, 0.85, -0.92), new THREE.Vector3(0, 1.32, -0.58), new THREE.Vector3(0, 1.24, -0.18)]);
    addMesh(body, getGeo('e_sct2', () => new THREE.TubeGeometry(scCurve, 10, 0.12, 6, false)), matMain, 0, 0, 0);
    addMesh(body, getGeo('e_scst', () => new THREE.SphereGeometry(0.14, 8, 6)), matAcc, 0, 1.22, -0.12, false);
  } else if (type.includes('drake') || type.includes('celestial') || type.includes('lv1450') || type.includes('lv1500') || type.includes('lv1550') || type.includes('lv1600')) {
    // Sculpted Dragon / Wyvern (Sheets 2 & 3)
    const dMat = stdMat(col, { rough: 0.42, metal: 0.2, map: getScaleTex(col, acc), texKey: `es_${col}` });
    addMesh(body, getGeo('e_dcap', () => new THREE.CapsuleGeometry(0.45, 0.95, 6, 10)), dMat, 0, 0.95, 0).rotation.x = Math.PI / 2;
    addMesh(body, getGeo('e_dhd', () => new THREE.SphereGeometry(0.38, 10, 8)), dMat, 0, 1.52, 0.92).scale.set(0.92, 0.82, 1.35);
    for (const sx of [-1, 1]) {
      addMesh(body, getGeo('e_dhr', () => new THREE.ConeGeometry(0.08, 0.5, 6)), matAcc, sx * 0.2, 1.9, 0.78).rotation.x = -0.55;
    }
    const dwGeo = makeExtrudeBlade('e_dw2', [[0, 0], [0.7, 0.75], [1.9, 0.8], [1.65, 0.05], [0.95, -0.28], [0, -0.4]], 0.045);
    wingL = new THREE.Group(); wingL.position.set(-0.44, 1.18, 0.1);
    const wl = addMesh(wingL, dwGeo, matAcc, 0, 0, 0); wl.rotation.set(Math.PI / 2, Math.PI, 0); body.add(wingL);
    wingR = new THREE.Group(); wingR.position.set(0.44, 1.18, 0.1);
    const wr = addMesh(wingR, dwGeo, matAcc, 0, 0, 0); wr.rotation.set(Math.PI / 2, 0, 0); body.add(wingR);
    addMesh(body, getGeo('e_dt2', () => new THREE.ConeGeometry(0.2, 1.25, 7)), dMat, 0, 0.86, -1.25).rotation.x = -Math.PI / 2;
  } else if (type.includes('treant')) {
    addMesh(body, getGeo('e_trt2', () => new THREE.CylinderGeometry(0.36, 0.56, 1.48, 8)), matMain, 0, 0.74, 0);
    addMesh(body, getGeo('e_trc2', () => new THREE.DodecahedronGeometry(0.88, 1)), stdMat(acc, { flat: true, rough: 0.78 }), 0, 1.85, 0);
    addMesh(body, getGeo('e_trc3', () => new THREE.DodecahedronGeometry(0.55, 1)), stdMat(acc, { flat: true, rough: 0.78 }), 0.62, 1.68, 0.2);
    addMesh(body, getGeo('e_trc3', () => new THREE.DodecahedronGeometry(0.55, 1)), stdMat(acc, { flat: true, rough: 0.78 }), -0.62, 1.68, -0.15);
    for (const sx of [-0.18, 0.18]) addMesh(body, getGeo('e_tey', () => new THREE.SphereGeometry(0.08, 6, 6)), basicMat('#fde047'), sx, 1.05, 0.44, false);
  } else if (type === 'boss_barong') {
    // Ornate Balinese Giant Barong (Sheet 3)
    addMesh(body, getGeo('bb_b', () => new THREE.CapsuleGeometry(0.58, 0.95, 6, 12)), stdMat('#7f1d1d', { rough: 0.5 }), 0, 0.82, 0).rotation.x = Math.PI / 2;
    addMesh(body, getGeo('bb_h', () => new THREE.SphereGeometry(0.54, 12, 10)), stdMat('#991b1b', { rough: 0.45 }), 0, 1.22, 0.85);
    addMesh(body, getGeo('bb_cr1', () => new THREE.ConeGeometry(0.56, 0.92, 8)), goldMat, 0, 2.02, 0.82);
    addMesh(body, getGeo('bb_mn', () => new THREE.TorusGeometry(0.56, 0.18, 8, 14)), goldMat, 0, 1.22, 0.68);
    for (const sx of [-0.22, 0.22]) addMesh(body, getGeo('bb_ey', () => new THREE.SphereGeometry(0.11, 8, 6)), basicMat('#fef08a'), sx, 1.28, 1.32, false);
  } else if (type === 'boss_crystal_archon') {
    // Floating Crystal Archon with orbiting diamond shards (Sheet 3)
    addMesh(body, getGeo('ca_b', () => new THREE.OctahedronGeometry(0.76, 0)), matMain, 0, 1.45, 0).scale.set(0.9, 1.45, 0.7);
    addMesh(body, getGeo('ca_h', () => new THREE.OctahedronGeometry(0.42, 0)), matAcc, 0, 2.52, 0);
    const orbit = new THREE.Group(); orbit.position.y = 1.65;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addMesh(orbit, getGeo('ca_sh', () => new THREE.OctahedronGeometry(0.24, 0)), matAcc, Math.cos(a) * 1.45, Math.sin(i) * 0.25, Math.sin(a) * 1.45, false).scale.set(0.65, 1.5, 0.65);
    }
    body.add(orbit); extraSpin = orbit;
  } else {
    // Sculpted Armored Titan / Shogun / Sovereign / Galaxy Emperor / Golem (Sheets 2 & 3)
    const torsoH = isBoss ? 1.35 : 1.0;
    addMesh(body, getGeo('e_gt2', () => new THREE.CylinderGeometry(0.52, 0.38, torsoH, 10)), matMain, 0, torsoH * 0.55 + 0.42, 0);
    addMesh(body, getGeo('e_gh2', () => new THREE.SphereGeometry(0.36, 12, 10)), matMain, 0, torsoH + 0.72, 0.02);
    addMesh(body, getGeo('e_gc2', () => new THREE.OctahedronGeometry(0.2, 0)), matAcc, 0, torsoH * 0.62 + 0.44, 0.44, false);
    for (const sx of [-1, 1]) {
      addMesh(body, getGeo('e_gpa', () => new THREE.SphereGeometry(0.28, 8, 6)), matAcc, sx * 0.65, torsoH + 0.34, 0);
      addMesh(body, getGeo('e_gar', () => new THREE.CapsuleGeometry(0.15, 0.62, 4, 8)), matMain, sx * 0.68, torsoH * 0.55 + 0.3, 0);
      addMesh(body, getGeo('e_gle', () => new THREE.CapsuleGeometry(0.16, 0.46, 4, 8)), matMain, sx * 0.25, 0.34, 0);
      addMesh(body, getGeo('e_gey', () => new THREE.SphereGeometry(0.065, 6, 6)), basicMat(acc), sx * 0.14, torsoH + 0.74, 0.34, false);
    }
    if (type.includes('shogun') || type.includes('rangda') || type.includes('lv1400') || type.includes('lv1200')) {
      for (const sx of [-1, 1]) addMesh(body, getGeo('e_bhrn', () => new THREE.ConeGeometry(0.1, 0.58, 6)), goldMat, sx * 0.26, torsoH + 1.15, 0).rotation.z = sx * -0.45;
    }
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

  body.scale.setScalar(baseScale);
  if (ring) ring.scale.setScalar(Math.max(1, baseScale * 0.68));
  return { group: g, body, wingL, wingR, ring, extraSpin, baseScale };
}

/* =========================================================
   SCULPTED ICONIC LANDMARKS (Reference Sheet 4)
   ========================================================= */
export function createLandmarkModel(p) {
  const g = new THREE.Group();
  const t = p.type;
  const stoneMat = stdMat('#8a837b', { rough: 0.85, map: getStoneTex('#8a837b', '#57534e'), texKey: 'st_g' });
  const goldMat = stdMat('#eab308', { metal: 0.72, rough: 0.28, emissive: '#ca8a04', emInt: 0.2 });

  if (t === 'candi_bentar') {
    // Stepped sculpted Balinese Split Gate (Sheet 4)
    for (const side of [-1, 1]) {
      addMesh(g, getGeo('cb1', () => new THREE.BoxGeometry(1.3, 0.9, 1.3)), stoneMat, side * 1.55, 0.45, 0);
      addMesh(g, getGeo('cb2', () => new THREE.BoxGeometry(1.06, 1.35, 1.06)), stoneMat, side * 1.46, 1.55, 0);
      addMesh(g, getGeo('cb3', () => new THREE.BoxGeometry(0.82, 1.15, 0.82)), stoneMat, side * 1.38, 2.8, 0);
      addMesh(g, getGeo('cb4', () => new THREE.BoxGeometry(0.58, 0.85, 0.58)), stoneMat, side * 1.32, 3.8, 0);
      addMesh(g, getGeo('cb5', () => new THREE.ConeGeometry(0.42, 0.8, 4)), stoneMat, side * 1.28, 4.55, 0).rotation.y = Math.PI / 4;
      addMesh(g, getGeo('cbg', () => new THREE.BoxGeometry(1.1, 0.16, 1.1)), goldMat, side * 1.46, 2.25, 0);
    }
  } else if (t === 'pura_meru') {
    const tiers = p.tiers || 5;
    const roofMat = stdMat('#292524', { rough: 0.9, flat: true });
    addMesh(g, getGeo('pm_b1', () => new THREE.BoxGeometry(4.2, 0.6, 4.2)), stoneMat, 0, 0.3, 0);
    addMesh(g, getGeo('pm_b2', () => new THREE.BoxGeometry(3.4, 0.55, 3.4)), stoneMat, 0, 0.85, 0);
    addMesh(g, getGeo('pm_bd', () => new THREE.BoxGeometry(2.35, 1.15, 2.35)), stdMat('#991b1b', { rough: 0.7 }), 0, 1.65, 0);
    for (let i = 0; i < tiers; i++) {
      const s = 1 - i * 0.115;
      const r = addMesh(g, getGeo(`pm_rf_${i}`, () => new THREE.ConeGeometry(2.55 * s, 0.74, 4)), roofMat, 0, 2.5 + i * 0.68, 0);
      r.rotation.y = Math.PI / 4;
    }
    addMesh(g, getGeo('pm_sp2', () => new THREE.ConeGeometry(0.2, 0.95, 6)), goldMat, 0, 2.6 + tiers * 0.68, 0);
  } else if (t === 'bale_bengong') {
    const wd = stdMat('#78350f', { rough: 0.8 });
    addMesh(g, getGeo('bb_st', () => new THREE.BoxGeometry(2.9, 0.45, 2.9)), stoneMat, 0, 0.22, 0);
    addMesh(g, getGeo('bb_fl2', () => new THREE.BoxGeometry(2.55, 0.22, 2.55)), wd, 0, 0.55, 0);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([x,z]) => addMesh(g, getGeo('bb_p2', () => new THREE.CylinderGeometry(0.09, 0.11, 1.85, 8)), wd, x * 1.06, 1.5, z * 1.06));
    const rf = addMesh(g, getGeo('bb_rf2', () => new THREE.ConeGeometry(2.4, 1.25, 4)), stdMat('#c2410c', { map: getRoofTex('#c2410c', '#7c2d12'), texKey: 'rf_bale', rough: 0.82 }), 0, 2.95, 0);
    rf.rotation.y = Math.PI / 4;
  } else if (t === 'barong_statue') {
    addMesh(g, getGeo('bs_p2', () => new THREE.BoxGeometry(1.3, 0.65, 1.3)), stoneMat, 0, 0.32, 0);
    addMesh(g, getGeo('bs_bd', () => new THREE.SphereGeometry(0.55, 10, 8)), stoneMat, 0, 1.08, 0);
    addMesh(g, getGeo('bs_cr2', () => new THREE.ConeGeometry(0.45, 0.68, 6)), goldMat, 0, 1.82, 0);
  } else if (t === 'bali_umbrella') {
    addMesh(g, getGeo('bu_p2', () => new THREE.CylinderGeometry(0.05, 0.06, 2.5, 6)), stdMat('#78350f'), 0, 1.25, 0);
    addMesh(g, getGeo('bu_c2', () => new THREE.ConeGeometry(0.95, 0.44, 10)), stdMat(p.col || '#fef3c7', { rough: 0.6 }), 0, 2.52, 0);
    addMesh(g, getGeo('bu_tr', () => new THREE.TorusGeometry(0.92, 0.04, 6, 14)), goldMat, 0, 2.32, 0).rotation.x = Math.PI / 2;
  } else if (t === 'bali_lamp' || t === 'toro_lamp') {
    addMesh(g, getGeo('lm_p2', () => new THREE.CylinderGeometry(0.24, 0.34, 1.15, 6)), stoneMat, 0, 0.58, 0);
    addMesh(g, getGeo('lm_g2', () => new THREE.BoxGeometry(0.36, 0.32, 0.36)), stdMat('#fde047', { emissive: '#f59e0b', emInt: 1.35 }), 0, 1.3, 0, false);
    addMesh(g, getGeo('lm_r2', () => new THREE.ConeGeometry(0.52, 0.36, 6)), stoneMat, 0, 1.62, 0);
  } else if (t === 'torii_gate') {
    const red = stdMat('#dc2626', { rough: 0.5 });
    const blk = stdMat('#1c1917', { rough: 0.78 });
    addMesh(g, getGeo('tg_p2', () => new THREE.CylinderGeometry(0.18, 0.23, 3.7, 10)), red, -1.45, 1.85, 0);
    addMesh(g, getGeo('tg_p2', () => new THREE.CylinderGeometry(0.18, 0.23, 3.7, 10)), red, 1.45, 1.85, 0);
    addMesh(g, getGeo('tg_b12', () => new THREE.BoxGeometry(3.75, 0.26, 0.26)), red, 0, 2.95, 0);
    addMesh(g, getGeo('tg_b22', () => new THREE.BoxGeometry(4.45, 0.32, 0.42)), red, 0, 3.62, 0);
    addMesh(g, getGeo('tg_cap2', () => new THREE.BoxGeometry(4.75, 0.18, 0.5)), blk, 0, 3.85, 0);
  } else if (t === 'rune_stone' || t === 'ruin' || t === 'sea_pillar') {
    const col = t === 'sea_pillar' ? '#0e7490' : '#78716c';
    const glow = t === 'sea_pillar' ? '#22d3ee' : '#38bdf8';
    addMesh(g, getGeo('rs_b2', () => new THREE.CylinderGeometry(0.38, 0.52, 2.4, 7)), stdMat(col, { rough: 0.82 }), 0, 1.2, 0);
    if (t !== 'ruin') addMesh(g, getGeo('rs_g2', () => new THREE.OctahedronGeometry(0.28, 0)), stdMat(glow, { emissive: glow, emInt: 1.2 }), 0, 1.45, 0.38, false);
  } else if (t === 'mini_planet') {
    const col = p.col || '#c084fc';
    const sph = addMesh(g, getGeo('mp_s2', () => new THREE.SphereGeometry(0.92, 16, 12)), stdMat(col, { emissive: col, emInt: 0.45, rough: 0.4 }), 0, 2.25, 0);
    const rg = new THREE.Mesh(getGeo('mp_r2', () => new THREE.TorusGeometry(1.5, 0.09, 6, 28)), basicMat('#fde047', { trans: true, op: 0.82 }));
    rg.position.set(0, 2.25, 0); rg.rotation.set(1.18, 0.38, 0);
    g.add(rg); g.userData.ring = rg; g.userData.float = sph;
  } else if (t === 'dragon_gate') {
    const red = stdMat('#b91c1c', { rough: 0.5 });
    addMesh(g, getGeo('dg_p2', () => new THREE.CylinderGeometry(0.32, 0.36, 4.5, 10)), red, -1.95, 2.25, 0);
    addMesh(g, getGeo('dg_p2', () => new THREE.CylinderGeometry(0.32, 0.36, 4.5, 10)), red, 1.95, 2.25, 0);
    addMesh(g, getGeo('dg_b2', () => new THREE.BoxGeometry(5.2, 0.62, 0.92)), goldMat, 0, 4.38, 0);
    addMesh(g, getGeo('dg_r2', () => new THREE.ConeGeometry(3.6, 1.25, 4)), red, 0, 5.25, 0).rotation.y = Math.PI / 4;
  } else if (t === 'dragon_pillar') {
    addMesh(g, getGeo('dp_b2', () => new THREE.CylinderGeometry(0.4, 0.52, 3.7, 10)), stdMat('#b45309', { metal: 0.6, rough: 0.32 }), 0, 1.85, 0);
    addMesh(g, getGeo('dp_g2', () => new THREE.TorusGeometry(0.48, 0.09, 6, 14)), goldMat, 0, 2.95, 0).rotation.x = Math.PI / 2;
  } else if (t === 'dragon_brazier') {
    addMesh(g, getGeo('db_b2', () => new THREE.CylinderGeometry(0.62, 0.42, 1.05, 8)), goldMat, 0, 0.52, 0);
    addMesh(g, getGeo('db_f2', () => new THREE.ConeGeometry(0.38, 0.98, 7)), stdMat('#f97316', { emissive: '#f97316', emInt: 1.55 }), 0, 1.42, 0, false);
  }
  return g;
}

/* =========================================================
   INSTANCED NATURE PROP PROTOTYPES (Massive FPS boost!)
   ========================================================= */
export function getInstancedPropDefs() {
  return {
    oak: [
      { geo: getGeo('in_ot', () => new THREE.CylinderGeometry(0.2, 0.34, 1.65, 7)), mat: stdMat('#6b3a1e', { rough: 0.9 }), y: 0.82 },
      { geo: getGeo('in_oc1', () => new THREE.DodecahedronGeometry(1.15, 1)), mat: stdMat('#22c55e', { flat: true, rough: 0.78 }), y: 2.35 },
      { geo: getGeo('in_oc2', () => new THREE.DodecahedronGeometry(0.76, 1)), mat: stdMat('#4ade80', { flat: true, rough: 0.78 }), x: 0.58, y: 2.08, z: 0.3 },
    ],
    berry: [
      { geo: getGeo('in_bc', () => new THREE.DodecahedronGeometry(0.66, 1)), mat: stdMat('#16a34a', { flat: true, rough: 0.8 }), y: 0.55 },
      { geo: getGeo('in_br', () => new THREE.SphereGeometry(0.12, 6, 5)), mat: stdMat('#ef4444', { emissive: '#991b1b', emInt: 0.25 }), x: 0.3, y: 0.82, z: 0.32 },
    ],
    pine: [
      { geo: getGeo('in_pt', () => new THREE.CylinderGeometry(0.16, 0.28, 1.2, 6)), mat: stdMat('#5c2d16', { rough: 0.9 }), y: 0.6 },
      { geo: getGeo('in_p1', () => new THREE.ConeGeometry(1.2, 1.75, 8)), mat: stdMat('#15803d', { flat: true, rough: 0.78 }), y: 1.75 },
      { geo: getGeo('in_p2', () => new THREE.ConeGeometry(0.86, 1.5, 8)), mat: stdMat('#16a34a', { flat: true, rough: 0.78 }), y: 2.82 },
    ],
    palm: [
      { geo: getGeo('in_pmt', () => new THREE.CylinderGeometry(0.13, 0.25, 3.2, 7)), mat: stdMat('#92400e', { rough: 0.86 }), y: 1.55, rz: 0.14 },
      { geo: getGeo('in_pmc', () => new THREE.ConeGeometry(1.45, 0.65, 7)), mat: stdMat('#16a34a', { flat: true, rough: 0.72 }), x: -0.22, y: 3.15 },
    ],
    frangipani: [
      { geo: getGeo('in_ft', () => new THREE.CylinderGeometry(0.14, 0.22, 1.4, 6)), mat: stdMat('#78350f', { rough: 0.9 }), y: 0.7 },
      { geo: getGeo('in_fc', () => new THREE.DodecahedronGeometry(0.92, 1)), mat: stdMat('#22c55e', { flat: true }), y: 1.68 },
      { geo: getGeo('in_ff', () => new THREE.SphereGeometry(0.2, 6, 5)), mat: stdMat('#fef08a', { emissive: '#fef08a', emInt: 0.25 }), x: 0.42, y: 2.08, z: 0.35 },
    ],
    sakura_tree: [
      { geo: getGeo('in_st', () => new THREE.CylinderGeometry(0.18, 0.3, 1.85, 7)), mat: stdMat('#5b2121', { rough: 0.88 }), y: 0.92 },
      { geo: getGeo('in_sc1', () => new THREE.DodecahedronGeometry(1.22, 1)), mat: stdMat('#f9a8d4', { flat: true, rough: 0.74, emissive: '#f472b6', emInt: 0.1 }), y: 2.42 },
      { geo: getGeo('in_sc2', () => new THREE.DodecahedronGeometry(0.75, 1)), mat: stdMat('#fbcfe8', { flat: true, rough: 0.74 }), x: 0.68, y: 2.05, z: 0.32 },
    ],
    cactus: [
      { geo: getGeo('in_cb', () => new THREE.CapsuleGeometry(0.22, 1.2, 4, 8)), mat: stdMat('#15803d', { rough: 0.82 }), y: 0.82 },
    ],
    flower: [
      { geo: getGeo('in_fl', () => new THREE.DodecahedronGeometry(0.18, 0)), mat: stdMat('#fde047', { emissive: '#fde047', emInt: 0.25 }), y: 0.16 },
    ],
    rock: [
      { geo: getGeo('in_rk', () => new THREE.DodecahedronGeometry(0.68, 0)), mat: stdMat('#78716c', { flat: true, rough: 0.85 }), y: 0.4 },
    ],
    ore: [
      { geo: getGeo('in_or1', () => new THREE.DodecahedronGeometry(0.68, 0)), mat: stdMat('#64748b', { flat: true, rough: 0.85 }), y: 0.4 },
      { geo: getGeo('in_or2', () => new THREE.OctahedronGeometry(0.32, 0)), mat: stdMat('#38bdf8', { emissive: '#38bdf8', emInt: 0.75, metal: 0.45 }), x: 0.26, y: 0.74, z: 0.2 },
    ],
    lavaRock: [
      { geo: getGeo('in_lr1', () => new THREE.DodecahedronGeometry(0.72, 0)), mat: stdMat('#292524', { flat: true, rough: 0.85 }), y: 0.42 },
      { geo: getGeo('in_lr2', () => new THREE.OctahedronGeometry(0.28, 0)), mat: stdMat('#f97316', { emissive: '#f97316', emInt: 1.1 }), x: 0.2, y: 0.7, z: 0.2 },
    ],
    crystal_spire: [
      { geo: getGeo('in_cs1', () => new THREE.ConeGeometry(0.56, 3.1, 6)), mat: stdMat('#38bdf8', { emissive: '#0284c7', emInt: 0.75, rough: 0.15 }), y: 1.55, rz: 0.08 },
      { geo: getGeo('in_cs2', () => new THREE.ConeGeometry(0.34, 1.9, 6)), mat: stdMat('#818cf8', { emissive: '#6366f1', emInt: 0.65, rough: 0.2 }), x: 0.48, y: 0.95, z: 0.2, rz: -0.35 },
    ],
    coral_tree: [
      { geo: getGeo('in_cr1', () => new THREE.CylinderGeometry(0.12, 0.22, 1.55, 6)), mat: stdMat('#fb7185', { rough: 0.58, emissive: '#e11d48', emInt: 0.25 }), y: 0.78 },
      { geo: getGeo('in_cr2', () => new THREE.CylinderGeometry(0.08, 0.15, 1.05, 6)), mat: stdMat('#2dd4bf', { rough: 0.58, emissive: '#0d9488', emInt: 0.25 }), x: 0.35, y: 1.2, rz: -0.6 },
    ],
  };
}

export function createHouseModel(h, unitScale) {
  const g = new THREE.Group();
  const w = h.w * unitScale, d = h.h * unitScale;
  const wallMat = stdMat(h.wall || '#e7dcc8', { rough: 0.82 });
  const roofMat = stdMat(h.roof || '#c2410c', { map: getRoofTex(h.roof || '#c2410c', '#7c2d12'), texKey: `hr_${h.roof}`, rough: 0.82 });
  const woodMat = stdMat('#78350f', { rough: 0.8 });
  addMesh(g, new THREE.BoxGeometry(w, 0.32, d + 0.15), stdMat('#78716c', { map: getStoneTex('#78716c', '#44403c'), texKey: 'st_hb' }), 0, 0.16, 0);
  addMesh(g, new THREE.BoxGeometry(w, 2.25, d), wallMat, 0, 1.42, 0);
  const roof = addMesh(g, new THREE.ConeGeometry(Math.max(w, d) * 0.82, 1.95, 4), roofMat, 0, 3.5, 0);
  roof.rotation.y = Math.PI / 4;
  // Stone chimney (Sheet 4)
  addMesh(g, new THREE.BoxGeometry(0.65, 1.4, 0.65), stdMat('#78716c'), w * 0.28, 3.65, -d * 0.18);
  // Door & glowing windows
  addMesh(g, new THREE.BoxGeometry(0.88, 1.42, 0.16), woodMat, 0, 0.92, d / 2 + 0.04);
  addMesh(g, new THREE.BoxGeometry(0.58, 0.58, 0.14), stdMat('#fef08a', { emissive: '#f59e0b', emInt: 0.95 }), -w * 0.28, 1.65, d / 2 + 0.04, false);
  addMesh(g, new THREE.BoxGeometry(0.58, 0.58, 0.14), stdMat('#fef08a', { emissive: '#f59e0b', emInt: 0.95 }), w * 0.28, 1.65, d / 2 + 0.04, false);
  return g;
}

export function createShrineModel(shrine) {
  const g = new THREE.Group();
  const st = stdMat('#78716c', { map: getStoneTex('#78716c', '#44403c'), texKey: 'st_sh' });
  addMesh(g, getGeo('shr_b1', () => new THREE.CylinderGeometry(1.75, 2.05, 0.35, 10)), st, 0, 0.18, 0);
  addMesh(g, getGeo('shr_b2', () => new THREE.CylinderGeometry(1.3, 1.55, 0.3, 10)), st, 0, 0.5, 0);
  const crystal = addMesh(g, getGeo('shr_ob', () => new THREE.CylinderGeometry(0.28, 0.52, 2.35, 6)), stdMat(shrine.color, { emissive: shrine.color, emInt: 0.95, rough: 0.18 }), 0, 1.95, 0);
  const ring = new THREE.Mesh(getGeo('shr_r2', () => new THREE.TorusGeometry(1.4, 0.06, 6, 24)), basicMat(shrine.color, { trans: true, op: 0.72 }));
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.68; g.add(ring);
  const label = makeLabelSprite(`⛩️ ${shrine.name}`, shrine.color, 'rgba(15,23,42,0.82)', 0.95);
  label.position.set(0, 3.6, 0); g.add(label);
  return { group: g, crystal, ring };
}

export function createChestModel() {
  const g = new THREE.Group();
  const wd = stdMat('#92400e', { rough: 0.68 });
  const gd = stdMat('#fbbf24', { metal: 0.78, rough: 0.24 });
  addMesh(g, getGeo('ch_b2', () => new THREE.BoxGeometry(1.05, 0.58, 0.74)), wd, 0, 0.29, 0);
  addMesh(g, getGeo('ch_tr', () => new THREE.BoxGeometry(1.08, 0.1, 0.78)), gd, 0, 0.55, 0);
  const lid = new THREE.Group(); lid.position.set(0, 0.58, -0.37);
  const dome = addMesh(lid, getGeo('ch_dm', () => new THREE.CylinderGeometry(0.37, 0.37, 1.06, 10, 1, false, 0, Math.PI)), wd, 0, 0, 0.37);
  dome.rotation.z = Math.PI / 2;
  addMesh(lid, getGeo('ch_lk', () => new THREE.BoxGeometry(0.24, 0.22, 0.1)), gd, 0, -0.02, 0.76);
  g.add(lid);
  return { group: g, lid };
}

export function createAltarModel(altar) {
  const g = new THREE.Group();
  const col = altar.color || '#facc15';
  const st = stdMat('#475569', { map: getStoneTex('#475569', '#1e293b'), texKey: 'st_al' });
  addMesh(g, getGeo('al_b1', () => new THREE.CylinderGeometry(2.0, 2.35, 0.35, 10)), st, 0, 0.18, 0);
  addMesh(g, getGeo('al_b2', () => new THREE.CylinderGeometry(1.45, 1.72, 0.32, 10)), st, 0, 0.5, 0);
  const beam = new THREE.Mesh(getGeo('al_bm2', () => new THREE.CylinderGeometry(0.34, 0.82, 8.2, 10, 1, true)), basicMat(col, { trans: true, op: 0.18, side: THREE.DoubleSide }));
  beam.position.y = 4.5; g.add(beam);
  const orb = addMesh(g, getGeo('al_orb2', () => new THREE.OctahedronGeometry(0.48, 0)), stdMat(col, { emissive: col, emInt: 1.3 }), 0, 1.65, 0, false);
  const label = makeLabelSprite(`💀 ${altar.name} (Lv.${altar.level})`, col, 'rgba(15,23,42,0.85)', 0.96);
  label.position.set(0, 3.25, 0); g.add(label);
  return { group: g, orb, beam };
}

export function createCampfireModel() {
  const g = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    addMesh(g, getGeo('cf_st', () => new THREE.DodecahedronGeometry(0.18, 0)), stdMat('#64748b', { flat: true }), Math.cos(a) * 0.58, 0.12, Math.sin(a) * 0.58);
  }
  for (let i = 0; i < 4; i++) {
    const log = addMesh(g, getGeo('cf_l2', () => new THREE.CylinderGeometry(0.08, 0.09, 0.92, 6)), stdMat('#5c2d16', { rough: 0.9 }), 0, 0.14, 0);
    log.rotation.z = Math.PI / 2; log.rotation.y = (i / 4) * Math.PI;
  }
  const flame = addMesh(g, getGeo('cf_f2', () => new THREE.ConeGeometry(0.36, 0.96, 7)), stdMat('#f97316', { emissive: '#f97316', emInt: 1.65 }), 0, 0.56, 0, false);
  return { group: g, flame };
}

export function createStructModel(type) {
  const g = new THREE.Group();
  const stMat = stdMat('#94a3b8', { map: getStoneTex('#94a3b8', '#475569'), texKey: 'st_cst', rough: 0.82 });
  if (type === 'floor') {
    addMesh(g, getGeo('st_fl2', () => new THREE.BoxGeometry(2.0, 0.18, 2.0)), stdMat('#e2e8f0', { rough: 0.55 }), 0, 0.09, 0, false);
  } else if (type === 'wall') {
    // Crenellated stone wall (Sheet 5)
    addMesh(g, getGeo('st_wl2', () => new THREE.BoxGeometry(2.0, 2.2, 1.85)), stMat, 0, 1.1, 0);
    for (const cx of [-0.65, 0, 0.65]) addMesh(g, getGeo('st_crn', () => new THREE.BoxGeometry(0.45, 0.42, 0.45)), stMat, cx, 2.4, 0.68);
  } else if (type === 'gate') {
    addMesh(g, getGeo('st_gp2', () => new THREE.BoxGeometry(0.48, 2.5, 0.52)), stMat, -0.82, 1.25, 0);
    addMesh(g, getGeo('st_gp2', () => new THREE.BoxGeometry(0.48, 2.5, 0.52)), stMat, 0.82, 1.25, 0);
    addMesh(g, getGeo('st_gb2', () => new THREE.BoxGeometry(2.1, 0.56, 0.54)), stMat, 0, 2.5, 0);
    addMesh(g, getGeo('st_gd2', () => new THREE.BoxGeometry(1.12, 1.9, 0.14)), stdMat('#78350f', { rough: 0.75 }), 0, 0.95, 0);
  } else if (type === 'tower') {
    addMesh(g, getGeo('st_tw2', () => new THREE.BoxGeometry(1.65, 3.6, 1.65)), stMat, 0, 1.8, 0);
    addMesh(g, getGeo('st_tr2', () => new THREE.ConeGeometry(1.45, 1.45, 4)), stdMat('#1d4ed8', { map: getRoofTex('#1d4ed8', '#1e3a8a'), texKey: 'rf_tw' }), 0, 4.3, 0).rotation.y = Math.PI / 4;
  } else if (type === 'altar') {
    addMesh(g, getGeo('st_al2', () => new THREE.BoxGeometry(1.55, 0.95, 1.55)), stMat, 0, 0.48, 0);
    addMesh(g, getGeo('st_ac2', () => new THREE.OctahedronGeometry(0.38, 0)), stdMat('#4ade80', { emissive: '#22c55e', emInt: 1.25 }), 0, 1.45, 0, false);
  } else if (type === 'crystal') {
    addMesh(g, getGeo('st_cb2', () => new THREE.BoxGeometry(1.25, 0.42, 1.25)), stMat, 0, 0.21, 0);
    addMesh(g, getGeo('st_cr2', () => new THREE.OctahedronGeometry(0.62, 0)), stdMat('#38bdf8', { emissive: '#0284c7', emInt: 1.3 }), 0, 1.38, 0, false).scale.set(0.75, 1.35, 0.75);
  } else if (type === 'lamp') {
    addMesh(g, getGeo('st_lp2', () => new THREE.CylinderGeometry(0.07, 0.12, 2.3, 8)), stdMat('#334155', { metal: 0.6 }), 0, 1.15, 0);
    addMesh(g, getGeo('st_lg2', () => new THREE.BoxGeometry(0.36, 0.44, 0.36)), stdMat('#fde047', { emissive: '#f59e0b', emInt: 1.5 }), 0, 2.25, 0.32, false);
  } else {
    // Stone Knight Guardian Statue (Sheet 5)
    addMesh(g, getGeo('st_sb2', () => new THREE.BoxGeometry(1.25, 0.6, 1.25)), stMat, 0, 0.3, 0);
    addMesh(g, getGeo('st_ss2', () => new THREE.CapsuleGeometry(0.34, 0.95, 4, 8)), stdMat('#cbd5e1', { metal: 0.25, rough: 0.55 }), 0, 1.42, 0);
    addMesh(g, getGeo('st_sh2', () => new THREE.SphereGeometry(0.28, 10, 8)), stdMat('#cbd5e1', { metal: 0.25, rough: 0.55 }), 0, 2.38, 0);
  }
  return g;
}
