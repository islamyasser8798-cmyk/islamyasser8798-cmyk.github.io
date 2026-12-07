import * as THREE from '../vendor/three.module.js';

/* ------------------------------------------------------------------ *
 *  Procedural rigged humanoid: real THREE.Skeleton + SkinnedMesh +
 *  AnimationClips driven by an AnimationMixer. No external models.
 * ------------------------------------------------------------------ */

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export const ROLES = {
  coordinator: { ar: 'المنسّق', en: 'Coordinator' },
  writer: { ar: 'كاتب المحتوى', en: 'Content Writer' },
  prompt: { ar: 'مدير البرومبتات', en: 'Prompt Manager' },
  artist: { ar: 'مصمم الصور المرجعية', en: 'Reference Artist' },
};

const SKIN = [0xd9a87f, 0xc98f6a, 0xa9714f, 0xe0b48c];
const HAIR = [0x181310, 0x241a12, 0x100e0c, 0x1d1512];
const CLOTH = [0x1e1f24, 0x26232a, 0x1c211f, 0x252220];

/* ---------------- skeleton ---------------- */
function buildSkeleton() {
  const bones = {};
  const list = [];
  const mk = (name, parent, x, y, z) => {
    const b = new THREE.Bone();
    b.name = name;
    b.position.set(x, y, z);
    if (parent) bones[parent].add(b);
    bones[name] = b;
    list.push(b);
    return b;
  };

  mk('hips', null, 0, 0.88, 0);
  mk('spine', 'hips', 0, 0.14, 0);
  mk('chest', 'spine', 0, 0.20, 0);
  mk('neck', 'chest', 0, 0.14, 0);
  mk('head', 'neck', 0, 0.10, 0);

  for (const s of [1, -1]) {
    const sfx = s > 0 ? 'L' : 'R';
    mk('shoulder' + sfx, 'chest', 0.055 * s, 0.125, 0);
    mk('upperArm' + sfx, 'shoulder' + sfx, 0.108 * s, -0.012, 0);
    mk('foreArm' + sfx, 'upperArm' + sfx, 0, -0.275, 0);
    mk('hand' + sfx, 'foreArm' + sfx, 0, -0.25, 0);
    mk('thigh' + sfx, 'hips', 0.085 * s, -0.06, 0);
    mk('shin' + sfx, 'thigh' + sfx, 0, -0.40, 0);
    mk('foot' + sfx, 'shin' + sfx, 0, -0.40, 0);
  }
  return { bones, list };
}

/* ---------------- geometry helpers ---------------- */
function skinAttr(geom, fn) {
  const pos = geom.attributes.position;
  const idx = new Uint16Array(pos.count * 4);
  const wgt = new Float32Array(pos.count * 4);
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const ws = fn(v);
    let total = 0;
    for (let k = 0; k < 4; k++) {
      const pair = ws[k];
      if (pair) { idx[i * 4 + k] = pair[0]; wgt[i * 4 + k] = pair[1]; total += pair[1]; }
      else { idx[i * 4 + k] = 0; wgt[i * 4 + k] = 0; }
    }
    if (total > 0) for (let k = 0; k < 4; k++) wgt[i * 4 + k] /= total;
  }
  geom.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(idx, 4));
  geom.setAttribute('skinWeight', new THREE.Float32BufferAttribute(wgt, 4));
  return geom;
}

function mergeGeoms(geoms) {
  let total = 0;
  const prepared = geoms.map((g) => {
    const gg = g.index ? g.toNonIndexed() : g;
    total += gg.attributes.position.count;
    return gg;
  });
  const pos = new Float32Array(total * 3);
  const nor = new Float32Array(total * 3);
  const uv = new Float32Array(total * 2);
  const si = new Uint16Array(total * 4);
  const sw = new Float32Array(total * 4);
  let o = 0;
  for (const g of prepared) {
    const n = g.attributes.position.count;
    pos.set(g.attributes.position.array, o * 3);
    nor.set(g.attributes.normal.array, o * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
    si.set(g.attributes.skinIndex.array, o * 4);
    sw.set(g.attributes.skinWeight.array, o * 4);
    o += n;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  out.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
  out.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  out.computeBoundingSphere();
  return out;
}

/* ---------------- body ---------------- */
function buildBody(bones, bi, palette) {
  const groups = { skin: [], cloth: [], pants: [], shoes: [], hair: [], gold: [], eye: [] };

  const boneMat = new THREE.Matrix4();
  const push = (geom, group, boneName) => {
    bones[boneName].updateWorldMatrix(true, false);
    boneMat.copy(bones[boneName].matrixWorld);
    geom.applyMatrix4(boneMat);
    groups[group].push(geom);
  };

  /* ---- torso ---- */
  const profile = [
    [0.138, -0.05], [0.146, 0.01], [0.136, 0.08], [0.132, 0.14],
    [0.150, 0.21], [0.168, 0.28], [0.178, 0.34], [0.176, 0.39],
    [0.155, 0.43], [0.115, 0.455], [0.080, 0.47],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const torso = new THREE.LatheGeometry(profile, 16);
  torso.scale(1, 1, 0.7);
  skinAttr(torso, (v) => {
    const y = v.y;
    const wSpine = smooth(0.02, 0.16, y);
    const wChest = smooth(0.18, 0.32, y);
    return [
      [bi.chest, wChest],
      [bi.spine, wSpine * (1 - wChest)],
      [bi.hips, (1 - wSpine) * (1 - wChest)],
    ];
  });
  push(torso, 'cloth', 'hips');

  // pelvis
  const pelvis = new THREE.CylinderGeometry(0.150, 0.138, 0.16, 14, 1, false);
  pelvis.scale(1, 1, 0.72);
  pelvis.translate(0, -0.03, 0);
  skinAttr(pelvis, () => [[bi.hips, 1]]);
  push(pelvis, 'pants', 'hips');

  // hood / collar behind neck
  const hood = new THREE.SphereGeometry(0.098, 12, 10);
  hood.scale(0.95, 0.42, 0.78);
  hood.translate(0, 0.42, -0.06);
  skinAttr(hood, () => [[bi.chest, 0.7], [bi.neck, 0.3]]);
  push(hood, 'cloth', 'hips');

  const collar = new THREE.TorusGeometry(0.072, 0.016, 6, 16);
  collar.rotateX(Math.PI / 2);
  collar.scale(1, 1, 0.85);
  collar.translate(0, 0.475, 0.005);
  skinAttr(collar, () => [[bi.chest, 1]]);
  push(collar, 'gold', 'hips');

  // neck
  const neck = new THREE.CylinderGeometry(0.045, 0.054, 0.13, 10);
  neck.translate(0, 0.50, 0);
  skinAttr(neck, (v) => {
    const w = smooth(0.44, 0.52, v.y);
    return [[bi.neck, w], [bi.chest, 1 - w]];
  });
  push(neck, 'skin', 'hips');

  /* ---- head ---- */
  const head = new THREE.SphereGeometry(0.109, 16, 14);
  head.scale(0.94, 1.05, 0.98);
  head.translate(0, 0.112, 0.005);
  skinAttr(head, () => [[bi.head, 1]]);
  push(head, 'skin', 'head');

  const jaw = new THREE.SphereGeometry(0.081, 12, 10);
  jaw.scale(0.92, 0.74, 0.92);
  jaw.translate(0, 0.064, 0.017);
  skinAttr(jaw, () => [[bi.head, 1]]);
  push(jaw, 'skin', 'head');

  const hair = new THREE.SphereGeometry(0.112, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.46);
  hair.scale(0.97, 1.0, 1.02);
  hair.translate(0, 0.117, -0.003);
  skinAttr(hair, () => [[bi.head, 1]]);
  push(hair, 'hair', 'head');

  const hairBack = new THREE.SphereGeometry(0.113, 14, 12, Math.PI * 0.95, Math.PI * 1.1, 0, Math.PI * 0.72);
  hairBack.scale(0.97, 1.0, 1.0);
  hairBack.translate(0, 0.112, 0.0);
  skinAttr(hairBack, () => [[bi.head, 1]]);
  push(hairBack, 'hair', 'head');

  for (const s of [1, -1]) {
    const ear = new THREE.SphereGeometry(0.022, 8, 6);
    ear.scale(0.55, 1, 0.9);
    ear.translate(0.099 * s, 0.108, 0.004);
    skinAttr(ear, () => [[bi.head, 1]]);
    push(ear, 'skin', 'head');

    const eye = new THREE.SphereGeometry(0.016, 8, 6);
    eye.scale(1, 0.8, 0.5);
    eye.translate(0.037 * s, 0.117, 0.089);
    skinAttr(eye, () => [[bi.head, 1]]);
    push(eye, 'eye', 'head');

    const brow = new THREE.BoxGeometry(0.033, 0.008, 0.012);
    brow.rotateZ(0.07 * s);
    brow.translate(0.038 * s, 0.144, 0.086);
    skinAttr(brow, () => [[bi.head, 1]]);
    push(brow, 'hair', 'head');
  }

  const nose = new THREE.ConeGeometry(0.017, 0.048, 6);
  nose.rotateX(Math.PI / 2);
  nose.translate(0, 0.094, 0.101);
  skinAttr(nose, () => [[bi.head, 1]]);
  push(nose, 'skin', 'head');

  /* ---- arms ---- */
  for (const s of [1, -1]) {
    const sfx = s > 0 ? 'L' : 'R';
    const sh = 'shoulder' + sfx, ua = 'upperArm' + sfx, fa = 'foreArm' + sfx, hd = 'hand' + sfx;

    const deltoid = new THREE.SphereGeometry(0.063, 12, 10);
    deltoid.scale(1.0, 1.05, 0.95);
    deltoid.translate(0.01 * s, -0.015, 0);
    skinAttr(deltoid, () => [[bi[ua], 0.72], [bi[sh], 0.28]]);
    push(deltoid, 'cloth', sh);

    const upper = new THREE.CylinderGeometry(0.055, 0.045, 0.275, 10, 1, false);
    upper.translate(0, -0.1375, 0);
    skinAttr(upper, (v) => {
      const t = Math.min(1, Math.max(0, -v.y / 0.275));
      const w = 0.55 + 0.45 * smooth(0, 0.35, t);
      return [[bi[ua], w], [bi[sh], 1 - w]];
    });
    push(upper, 'cloth', ua);

    const elbow = new THREE.SphereGeometry(0.047, 8, 6);
    elbow.translate(0, -0.275, 0);
    skinAttr(elbow, () => [[bi[ua], 0.5], [bi[fa], 0.5]]);
    push(elbow, 'cloth', ua);

    const fore = new THREE.CylinderGeometry(0.045, 0.034, 0.25, 10, 1, false);
    fore.translate(0, -0.125, 0);
    skinAttr(fore, (v) => {
      const t = Math.min(1, Math.max(0, -v.y / 0.25));
      const w = 0.5 + 0.5 * smooth(0, 0.25, t);
      return [[bi[fa], w], [bi[ua], 1 - w]];
    });
    push(fore, 'cloth', fa);

    const cuff = new THREE.CylinderGeometry(0.037, 0.035, 0.028, 10);
    cuff.translate(0, -0.245, 0);
    skinAttr(cuff, () => [[bi[fa], 1]]);
    push(cuff, 'gold', fa);

    const hand = new THREE.BoxGeometry(0.05, 0.088, 0.03);
    hand.translate(0, -0.048, 0);
    skinAttr(hand, () => [[bi[hd], 1]]);
    push(hand, 'skin', hd);
  }

  /* ---- legs ---- */
  for (const s of [1, -1]) {
    const sfx = s > 0 ? 'L' : 'R';
    const th = 'thigh' + sfx, sn = 'shin' + sfx, ft = 'foot' + sfx;

    const thigh = new THREE.CylinderGeometry(0.080, 0.062, 0.40, 10, 1, false);
    thigh.translate(0, -0.20, 0);
    skinAttr(thigh, (v) => {
      const t = Math.min(1, Math.max(0, -v.y / 0.40));
      const w = 0.6 + 0.4 * smooth(0, 0.3, t);
      return [[bi[th], w], [bi.hips, 1 - w]];
    });
    push(thigh, 'pants', th);

    const knee = new THREE.SphereGeometry(0.062, 8, 6);
    knee.translate(0, -0.40, 0);
    skinAttr(knee, () => [[bi[th], 0.5], [bi[sn], 0.5]]);
    push(knee, 'pants', th);

    const shin = new THREE.CylinderGeometry(0.058, 0.044, 0.40, 10, 1, false);
    shin.translate(0, -0.20, 0);
    skinAttr(shin, (v) => {
      const t = Math.min(1, Math.max(0, -v.y / 0.40));
      const w = 0.55 + 0.45 * smooth(0, 0.25, t);
      return [[bi[sn], w], [bi[th], 1 - w]];
    });
    push(shin, 'pants', sn);

    const shoe = new THREE.BoxGeometry(0.098, 0.065, 0.23);
    shoe.translate(0, -0.012, 0.055);
    skinAttr(shoe, () => [[bi[ft], 1]]);
    push(shoe, 'shoes', ft);

    const toe = new THREE.BoxGeometry(0.092, 0.048, 0.06);
    toe.translate(0, -0.02, 0.168);
    skinAttr(toe, () => [[bi[ft], 1]]);
    push(toe, 'shoes', ft);
  }

  const mats = {
    skin: new THREE.MeshStandardMaterial({ color: palette.skin, roughness: 0.68, metalness: 0.02 }),
    cloth: new THREE.MeshStandardMaterial({ color: palette.cloth, roughness: 0.82, metalness: 0.03 }),
    pants: new THREE.MeshStandardMaterial({ color: palette.pants, roughness: 0.88, metalness: 0.02 }),
    shoes: new THREE.MeshStandardMaterial({ color: 0x121110, roughness: 0.5, metalness: 0.08 }),
    hair: new THREE.MeshStandardMaterial({ color: palette.hair, roughness: 0.72, metalness: 0.02 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xc9a227, roughness: 0.3, metalness: 0.9 }),
    eye: new THREE.MeshStandardMaterial({ color: 0x15100e, roughness: 0.25, metalness: 0.0 }),
  };

  const meshes = [];
  for (const key of Object.keys(groups)) {
    if (!groups[key].length) continue;
    const geom = mergeGeoms(groups[key]);
    const mesh = new THREE.SkinnedMesh(geom, mats[key]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    meshes.push(mesh);
  }
  return meshes;
}

/* ---------------- seated base pose ---------------- */
const BASE = {
  hips: [0, 0, 0],
  spine: [0.05, 0, 0],
  chest: [0.04, 0, 0],
  neck: [-0.05, 0, 0],
  head: [0.04, 0, 0],
  shoulderL: [0, 0, -0.06], shoulderR: [0, 0, 0.06],
  upperArmL: [-0.55, 0.02, -0.04], upperArmR: [-0.55, -0.02, 0.04],
  foreArmL: [-1.55, 0, 0.04], foreArmR: [-1.55, 0, -0.04],
  handL: [0.28, 0, 0], handR: [0.28, 0, 0],
  thighL: [-1.50, 0, 0.05], thighR: [-1.50, 0, -0.05],
  shinL: [1.42, 0, 0], shinR: [1.42, 0, 0],
  footL: [0.08, 0, 0], footR: [0.08, 0, 0],
};

const ANIMATED = ['hips', 'spine', 'chest', 'neck', 'head',
  'shoulderL', 'shoulderR', 'upperArmL', 'upperArmR',
  'foreArmL', 'foreArmR', 'handL', 'handR'];

/* ---------------- clips ---------------- */
function makeClip(name, duration, bones, baseQ, poseFn, fps = 30) {
  const frames = Math.max(2, Math.round(duration * fps));
  const times = new Float32Array(frames + 1);
  const data = {};
  for (const b of ANIMATED) data[b] = new Float32Array((frames + 1) * 4);

  const e = new THREE.Euler();
  const dq = new THREE.Quaternion();
  const q = new THREE.Quaternion();

  for (let i = 0; i <= frames; i++) {
    const t = (i / frames) * duration;
    times[i] = t;
    const pose = poseFn(t) || {};
    for (const b of ANIMATED) {
      q.copy(baseQ[b]);
      const d = pose[b];
      if (d) {
        e.set(d[0] || 0, d[1] || 0, d[2] || 0);
        dq.setFromEuler(e);
        q.multiply(dq);
      }
      data[b][i * 4] = q.x;
      data[b][i * 4 + 1] = q.y;
      data[b][i * 4 + 2] = q.z;
      data[b][i * 4 + 3] = q.w;
    }
  }

  const tracks = [];
  for (const b of ANIMATED) {
    tracks.push(new THREE.QuaternionKeyframeTrack(bones[b].name + '.quaternion', times, data[b]));
  }
  const clip = new THREE.AnimationClip(name, duration, tracks);
  clip.optimize();
  return clip;
}

const P = (t) => 2 * Math.PI * t;

function clipsFor(bones, baseQ, seed) {
  const s = seed * 1.7;

  const typing = (rate, amp) => (t) => {
    const ph = P(t * rate) + s;
    const tap = Math.sin(ph * 2.1);
    const tap2 = Math.sin(ph * 1.7 + 1.1);
    const bob = Math.sin(P(t / 4.2) + s) * 0.5;
    return {
      foreArmL: [0.045 * tap * amp, 0.02 * tap2 * amp, 0],
      foreArmR: [0.045 * tap2 * amp, -0.02 * tap * amp, 0],
      handL: [0.22 * tap * amp, 0, 0.05 * tap2 * amp],
      handR: [0.22 * tap2 * amp, 0, -0.05 * tap * amp],
      upperArmL: [0.02 * tap * amp, 0, 0],
      upperArmR: [0.02 * tap2 * amp, 0, 0],
      chest: [0.008 * bob, 0, 0.006 * Math.sin(P(t / 5.1) + s)],
      spine: [0.006 * bob, 0.012 * Math.sin(P(t / 6.3) + s), 0],
      neck: [0.012 * Math.sin(P(t / 7.1) + s), 0.035 * Math.sin(P(t / 5.7) + s), 0],
      head: [0.025 * Math.sin(P(t / 3.9) + s), 0.07 * Math.sin(P(t / 4.6) + s), 0.02 * Math.sin(P(t / 8.2))],
      hips: [0, 0, 0.014 * Math.sin(P(t / 6.8) + s)],
    };
  };

  const mouse = (t) => {
    const ph = P(t / 1.9) + s;
    const bx = Math.sin(ph), by = Math.cos(ph * 0.8);
    return {
      foreArmR: [0.03 * by, -0.06 * bx, 0],
      handR: [0.08 + 0.04 * by, 0.05 * bx, 0],
      upperArmR: [0.025 * by, -0.02 * bx, 0],
      foreArmL: [0.02 * Math.sin(ph * 1.3), 0, 0],
      handL: [0.04 * Math.sin(ph * 1.7), 0, 0],
      chest: [0.012 * Math.sin(P(t / 4.4)), 0, 0.008 * Math.sin(P(t / 5.2))],
      neck: [0.02 * Math.sin(P(t / 3.3)), 0.06 * Math.sin(P(t / 2.9) + 1), 0],
      head: [0.03 * Math.sin(P(t / 2.7)), 0.10 * Math.sin(P(t / 3.1) + 1), 0],
      hips: [0, 0, 0.012 * Math.sin(P(t / 5.6))],
    };
  };

  const think = (t) => {
    const lean = smooth(0, 1.6, t) * (1 - smooth(3.4, 5.0, t));
    const breathe = Math.sin(P(t / 3.4) + s);
    const hand = smooth(0.6, 1.8, t) * (1 - smooth(3.0, 4.2, t));
    return {
      spine: [-0.12 * lean + 0.006 * breathe, 0, 0],
      chest: [-0.05 * lean, 0, 0.01 * breathe],
      neck: [0.05 * lean, 0.05 * Math.sin(P(t / 4.2)), 0],
      head: [0.05 * lean, 0.16 * Math.sin(P(t / 5.1) + 0.4), 0.03 * lean],
      upperArmR: [0.7 * hand, 0.1 * hand, -0.2 * hand],
      foreArmR: [-0.55 * hand, -0.3 * hand, 0],
      handR: [0.35 * hand, 0, 0],
      upperArmL: [0.06 * lean, 0, 0],
      hips: [0, 0, -0.01 * lean],
    };
  };

  const stretch = (t) => {
    const k = smooth(0.4, 2.2, t) * (1 - smooth(3.2, 4.6, t));
    return {
      spine: [-0.16 * k, 0, 0],
      chest: [-0.09 * k, 0, 0],
      neck: [-0.13 * k, 0, 0],
      head: [-0.1 * k, 0.05 * Math.sin(P(t / 3.3)), 0],
      upperArmL: [1.0 * k, 0, -0.55 * k],
      upperArmR: [1.0 * k, 0, 0.55 * k],
      foreArmL: [-0.9 * k, 0, 0],
      foreArmR: [-0.9 * k, 0, 0],
      hips: [0, 0, 0.014 * k],
    };
  };

  const glance = (t) => {
    const k = smooth(0.5, 1.4, t) * (1 - smooth(3.0, 4.0, t));
    return {
      neck: [0.02 * k, 0.32 * k, 0],
      head: [0.02 * k, 0.36 * k, 0.05 * k],
      chest: [0, 0.06 * k, 0],
      spine: [0, 0.05 * k, 0],
      upperArmL: [0.03 * k, 0, 0],
      upperArmR: [0.03 * k, 0, 0],
    };
  };

  const idle = (t) => {
    const b = Math.sin(P(t / 4.6) + s);
    return {
      spine: [0.008 * b, 0, 0.004 * Math.sin(P(t / 7.1))],
      chest: [0.014 * b, 0, 0],
      neck: [0.015 * Math.sin(P(t / 6.2) + s), 0.04 * Math.sin(P(t / 7.7)), 0],
      head: [0.02 * Math.sin(P(t / 5.3)), 0.08 * Math.sin(P(t / 6.6) + 1.2), 0],
      upperArmL: [0.02 * b, 0, 0],
      upperArmR: [0.02 * b, 0, 0],
      handL: [0.02 * b, 0, 0],
      handR: [0.02 * b, 0, 0],
      hips: [0, 0, 0.01 * Math.sin(P(t / 8.4))],
    };
  };

  return [
    makeClip('type_a', 4.2, bones, baseQ, typing(2.6, 1.0)),
    makeClip('type_b', 5.0, bones, baseQ, typing(3.1, 0.8)),
    makeClip('mouse', 3.8, bones, baseQ, mouse),
    makeClip('think', 5.2, bones, baseQ, think),
    makeClip('stretch', 4.8, bones, baseQ, stretch),
    makeClip('glance', 4.2, bones, baseQ, glance),
    makeClip('idle', 6.4, bones, baseQ, idle),
  ];
}

/* ---------------- factory ---------------- */
export function createCharacter({ role, index = 0, status = 'working' }) {
  const { bones, list } = buildSkeleton();
  const bi = {};
  list.forEach((b, i) => { bi[b.name] = i; });

  const palette = {
    skin: SKIN[index % SKIN.length],
    hair: HAIR[index % HAIR.length],
    cloth: CLOTH[index % CLOTH.length],
    pants: index % 2 === 0 ? 0x22252b : 0x1c1e22,
  };

  const group = new THREE.Group();
  const root = new THREE.Group();
  root.add(bones.hips);
  group.add(root);

  const meshes = buildBody(bones, bi, palette);
  for (const m of meshes) group.add(m);

  group.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(list);
  for (const m of meshes) m.bind(skeleton);

  const baseQ = {};
  for (const b of ANIMATED) {
    baseQ[b] = new THREE.Quaternion().setFromEuler(new THREE.Euler(...(BASE[b] || [0, 0, 0])));
    bones[b].quaternion.copy(baseQ[b]);
  }

  const mixer = new THREE.AnimationMixer(root);
  const clips = clipsFor(bones, baseQ, index * 0.37 + 0.1);
  const actions = {};
  for (const c of clips) actions[c.name] = mixer.clipAction(c);
  for (const k in actions) {
    actions[k].setLoop(THREE.LoopRepeat, Infinity);
    actions[k].enabled = true;
    actions[k].setEffectiveWeight(0);
  }

  let current = null;
  let currentName = '';
  function play(name, fade = 0.9) {
    if (!actions[name] || currentName === name) return;
    const next = actions[name];
    next.reset();
    next.setEffectiveWeight(1);
    next.play();
    if (current) current.crossFadeTo(next, fade, false);
    current = next;
    currentName = name;
  }

  group.position.y = -0.44;

  const seq = status === 'waiting'
    ? ['think', 'glance', 'idle', 'type_a', 'think', 'mouse']
    : ['type_a', 'type_b', 'mouse', 'type_a', 'glance', 'type_b', 'mouse', 'stretch'];

  let seqIdx = Math.floor(index * 2) % seq.length;
  play(seq[seqIdx], 0);
  mixer.setTime((index * 1.37) % 4);

  let nextSwitch = 5 + index * 1.4;
  const clock = { t: 0 };
  let rs = 1234 + index * 77;
  const rnd = () => { rs = (rs * 16807) % 2147483647; return rs / 2147483647; };

  function update(dt) {
    clock.t += dt;
    if (clock.t > nextSwitch) {
      seqIdx = (seqIdx + 1 + (rnd() > 0.7 ? 1 : 0)) % seq.length;
      play(seq[seqIdx], 0.85);
      nextSwitch = clock.t + 5.5 + rnd() * 5;
    }
    mixer.update(dt);
  }

  const lampMat = new THREE.MeshStandardMaterial({
    color: 0x2a2a2a, emissive: 0x000000, emissiveIntensity: 1, roughness: 0.4,
  });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), lampMat);
  lamp.position.set(0, 2.02, 0);
  group.add(lamp);
  const lampLight = new THREE.PointLight(0x000000, 0.0, 1.8, 2);
  lampLight.position.copy(lamp.position);
  group.add(lampLight);

  function setStatus(state) {
    const map = {
      working: [0x4ad98a, 0.9],
      waiting: [0xf0b24b, 0.9],
      idle: [0x6f6a63, 0.3],
    };
    const [c, i] = map[state] || map.idle;
    lampMat.color.setHex(c);
    lampMat.emissive.setHex(c);
    lampMat.emissiveIntensity = 1.3;
    lampLight.color.setHex(c);
    lampLight.intensity = i * 0.6;
  }
  setStatus(status);

  return {
    group, mixer, bones, actions, play, update, setStatus,
    role, name: ROLES[role]?.ar || role,
    headAnchor: () => {
      const v = new THREE.Vector3();
      bones.head.getWorldPosition(v);
      v.y += 0.36;
      return v;
    },
    status,
  };
}
