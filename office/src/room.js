import * as THREE from '../vendor/three.module.js';
import * as T from './textures.js';

export const ROOM = { w: 8.6, d: 9.6, h: 3.62 };

export const DESKS = [
  { id: 'coordinator', x: 1.42, z: -2.3, row: 1, side: 1 },
  { id: 'prompt', x: -1.42, z: -2.3, row: 1, side: -1 },
  { id: 'writer', x: -0.85, z: 0.55, row: 0, side: -1 },
  { id: 'artist', x: 0.85, z: 0.55, row: 0, side: 1 },
];

const V = (x, y, z) => new THREE.Vector3(x, y, z);

function mesh(geo, mat, x = 0, y = 0, z = 0, ry = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.y = ry;
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function makeMaterials(env) {
  const floorTex = T.woodFloorTexture([2.6, 2.9]);
  const deskTex = T.deskWoodTexture([1, 1]);
  const wallTex = T.wallTexture([3, 1.6]);
  const slatTex = T.slatTexture([1, 1]);
  const rugTex = T.rugTexture();

  const std = (o) => new THREE.MeshStandardMaterial({ envMapIntensity: 0.6, ...o });

  return {
    floor: std({ map: floorTex, roughness: 0.46, metalness: 0.06, envMapIntensity: 0.9 }),
    desk: std({ map: deskTex, roughness: 0.4, metalness: 0.04, envMapIntensity: 0.7 }),
    wall: std({ map: wallTex, roughness: 0.9, metalness: 0.0, color: 0xd8cfc4 }),
    slat: std({ map: slatTex, roughness: 0.6, metalness: 0.02 }),
    rug: std({ map: rugTex, roughness: 0.95, metalness: 0.0 }),
    metal: std({ color: 0x24211e, roughness: 0.34, metalness: 0.86, envMapIntensity: 1.1 }),
    gold: std({ color: 0xc9a227, roughness: 0.26, metalness: 0.95, envMapIntensity: 1.4 }),
    goldSoft: std({ color: 0x8c6f34, roughness: 0.42, metalness: 0.7 }),
    dark: std({ color: 0x15130f, roughness: 0.72, metalness: 0.1 }),
    darker: std({ color: 0x0c0b09, roughness: 0.85, metalness: 0.05 }),
    plastic: std({ color: 0x1b1a18, roughness: 0.5, metalness: 0.2 }),
    leaf: std({ color: 0x2f5d3a, roughness: 0.78, metalness: 0.0 }),
    leaf2: std({ color: 0x3d7449, roughness: 0.75, metalness: 0.0 }),
    pot: std({ color: 0x2b2722, roughness: 0.8, metalness: 0.05 }),
    ceramic: std({ color: 0xe8ddc9, roughness: 0.55, metalness: 0.0 }),
    fabric: std({ color: 0x2a2724, roughness: 0.95, metalness: 0.0 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x223038, roughness: 0.08, metalness: 0.0, transmission: 0.0,
      transparent: true, opacity: 0.24, envMapIntensity: 1.2,
    }),
  };
}

/* ---------------- small props ---------------- */
function plant(mat, scale = 1) {
  const g = new THREE.Group();
  const pot = mesh(new THREE.CylinderGeometry(0.075, 0.058, 0.11, 10), mat.pot, 0, 0.055, 0);
  g.add(pot);
  const soil = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.012, 10), mat.darker, 0, 0.112, 0);
  g.add(soil);
  const leafGeo = new THREE.SphereGeometry(0.055, 6, 5);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.4;
    const l = mesh(leafGeo, i % 2 ? mat.leaf : mat.leaf2,
      Math.cos(a) * 0.045, 0.15 + (i % 3) * 0.035, Math.sin(a) * 0.045);
    l.scale.set(1.0, 0.55, 0.42);
    l.rotation.set(0.5, a, 0.35);
    g.add(l);
  }
  g.scale.setScalar(scale);
  return g;
}

function mug(mat) {
  const g = new THREE.Group();
  const cup = mesh(new THREE.CylinderGeometry(0.038, 0.034, 0.09, 12), mat.ceramic, 0, 0.045, 0);
  g.add(cup);
  const handle = mesh(new THREE.TorusGeometry(0.026, 0.007, 5, 10), mat.ceramic, 0.04, 0.05, 0);
  handle.rotation.y = Math.PI / 2;
  g.add(handle);
  return g;
}

function keyboard(mat) {
  const g = new THREE.Group();
  const base = mesh(new THREE.BoxGeometry(0.4, 0.018, 0.13), mat.plastic, 0, 0.009, 0);
  g.add(base);
  const keyMat = new THREE.MeshStandardMaterial({ color: 0x2c2a27, roughness: 0.6, metalness: 0.1 });
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 13; c++) {
      const k = mesh(new THREE.BoxGeometry(0.024, 0.006, 0.022), keyMat,
        -0.183 + c * 0.0305, 0.021, -0.044 + r * 0.029);
      k.castShadow = false;
      g.add(k);
    }
  }
  return g;
}

function mouseProp(mat) {
  const g = new THREE.Group();
  const m = mesh(new THREE.SphereGeometry(0.036, 10, 8), mat.plastic, 0, 0.022, 0);
  m.scale.set(1, 0.6, 1.35);
  g.add(m);
  return g;
}

function monitor(mat, screenTex, wide = false) {
  const g = new THREE.Group();
  const w = wide ? 0.78 : 0.62, h = wide ? 0.42 : 0.36;
  const frame = mesh(new THREE.BoxGeometry(w + 0.03, h + 0.03, 0.026), mat.dark, 0, h / 2 + 0.16, 0);
  g.add(frame);
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTex, emissive: 0xffffff, emissiveMap: screenTex,
    emissiveIntensity: 0.85, roughness: 0.32, metalness: 0.0,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), screenMat);
  screen.position.set(0, h / 2 + 0.16, 0.0145);
  g.add(screen);
  const stand = mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.16, 8), mat.metal, 0, 0.08, -0.03);
  g.add(stand);
  const foot = mesh(new THREE.BoxGeometry(0.22, 0.014, 0.14), mat.metal, 0, 0.008, -0.03);
  g.add(foot);
  g.rotation.x = -0.06;
  g.userData.screen = screen;
  return g;
}

function deskLamp(mat) {
  const g = new THREE.Group();
  const base = mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.016, 12), mat.metal, 0, 0.008, 0);
  g.add(base);
  const arm = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 6), mat.metal, 0, 0.18, 0.0);
  g.add(arm);
  const head = mesh(new THREE.ConeGeometry(0.055, 0.09, 12, 1, true), mat.metal, 0, 0.37, 0.04);
  head.rotation.x = 1.9;
  g.add(head);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6),
    new THREE.MeshStandardMaterial({ color: 0xfff0d0, emissive: 0xffc077, emissiveIntensity: 2.4 }));
  bulb.position.set(0, 0.355, 0.05);
  g.add(bulb);
  const lp = new THREE.PointLight(0xffb877, 2.2, 2.2, 2);
  lp.position.set(0, 0.33, 0.07);
  g.add(lp);
  return g;
}

function chair(mat) {
  const g = new THREE.Group();
  const seat = mesh(new THREE.BoxGeometry(0.48, 0.075, 0.46), mat.fabric, 0, 0.40, 0);
  seat.geometry.translate(0, 0, 0);
  g.add(seat);
  const back = mesh(new THREE.BoxGeometry(0.42, 0.26, 0.055), mat.fabric, 0, 0.55, 0.33);
  back.rotation.x = 0.12;
  g.add(back);
  const spine = mesh(new THREE.BoxGeometry(0.05, 0.2, 0.045), mat.metal, 0, 0.44, 0.33);
  g.add(spine);
  const post = mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.32, 10), mat.metal, 0, 0.22, 0);
  g.add(post);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const arm = mesh(new THREE.BoxGeometry(0.045, 0.03, 0.26), mat.metal,
      Math.cos(a) * 0.13, 0.07, Math.sin(a) * 0.13);
    arm.rotation.y = -a;
    g.add(arm);
    const wheel = mesh(new THREE.SphereGeometry(0.028, 6, 5), mat.plastic,
      Math.cos(a) * 0.25, 0.035, Math.sin(a) * 0.25);
    g.add(wheel);
  }
  return g;
}

function makeDesk(mat, screenTex, opts = {}) {
  const g = new THREE.Group();
  const W = 1.46, Dp = 0.74, H = 0.74;

  const top = mesh(new THREE.BoxGeometry(W, 0.048, Dp), mat.desk, 0, H, 0);
  g.add(top);
  const edge = mesh(new THREE.BoxGeometry(W, 0.012, Dp + 0.01), mat.darker, 0, H - 0.03, 0);
  g.add(edge);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = mesh(new THREE.BoxGeometry(0.045, H - 0.05, 0.045), mat.metal,
        sx * (W / 2 - 0.07), (H - 0.05) / 2, sz * (Dp / 2 - 0.06));
      g.add(leg);
    }
    const bar = mesh(new THREE.BoxGeometry(0.03, 0.03, Dp - 0.14), mat.metal,
      sx * (W / 2 - 0.07), 0.12, 0);
    g.add(bar);
  }

  const m1 = monitor(mat, screenTex, opts.wide);
  m1.position.set(opts.dual ? -0.22 : 0, H + 0.02, -0.1);
  g.add(m1);

  if (opts.dual) {
    const m2 = monitor(mat, screenTex, false);
    m2.position.set(0.42, H + 0.02, -0.04);
    m2.rotation.y = -0.55;
    m2.scale.setScalar(0.82);
    g.add(m2);
  }

  const kb = keyboard(mat);
  kb.position.set(0, H + 0.03, 0.17);
  g.add(kb);

  const ms = mouseProp(mat);
  ms.position.set(0.3, H + 0.03, 0.16);
  g.add(ms);

  const mg = mug(mat);
  mg.position.set(-0.42, H + 0.025, 0.2);
  g.add(mg);

  const pl = plant(mat, 0.85);
  pl.position.set(0.58, H + 0.025, 0.06);
  g.add(pl);

  if (opts.lamp) {
    const lp = deskLamp(mat);
    lp.position.set(-0.6, H + 0.025, -0.1);
    g.add(lp);
  }

  // notebook + pen
  const book = mesh(new THREE.BoxGeometry(0.22, 0.018, 0.16), mat.ceramic, -0.3, H + 0.035, 0.12);
  book.rotation.y = 0.3;
  g.add(book);
  const pen = mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.14, 6), mat.gold, -0.28, H + 0.05, 0.12);
  pen.rotation.set(0, 0.3, Math.PI / 2);
  g.add(pen);

  return g;
}

/* ---------------- room ---------------- */
export function buildRoom(scene, env) {
  const mat = makeMaterials(env);
  const root = new THREE.Group();
  scene.add(root);

  /* floor */
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.w, ROOM.d), mat.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 0);
  floor.receiveShadow = true;
  root.add(floor);

  const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 3.6), mat.rug);
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.004, -1.4);
  rug.receiveShadow = true;
  root.add(rug);

  /* walls */
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.w, ROOM.h), mat.wall);
  backWall.position.set(0, ROOM.h / 2, -ROOM.d / 2 + 0.6);
  backWall.receiveShadow = true;
  root.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.d, ROOM.h), mat.wall);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-ROOM.w / 2, ROOM.h / 2, 0.3);
  leftWall.receiveShadow = true;
  root.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.d, ROOM.h), mat.wall);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(ROOM.w / 2, ROOM.h / 2, 0.3);
  rightWall.receiveShadow = true;
  root.add(rightWall);

  // front wall with a doorway through to the lift lobby
  const fz = ROOM.d / 2 + 0.4;
  for (const s of [-1, 1]) {
    const seg = new THREE.Mesh(new THREE.PlaneGeometry((ROOM.w - 1.9) / 2, ROOM.h), mat.wall);
    seg.rotation.y = Math.PI;
    seg.position.set(s * (1.9 / 2 + (ROOM.w - 1.9) / 4), ROOM.h / 2, fz);
    root.add(seg);
  }
  const lintel = new THREE.Mesh(new THREE.PlaneGeometry(1.9, ROOM.h - 2.45), mat.wall);
  lintel.rotation.y = Math.PI;
  lintel.position.set(0, 2.45 + (ROOM.h - 2.45) / 2, fz);
  root.add(lintel);
  for (const s of [-1, 1]) {
    const post = mesh(new THREE.BoxGeometry(0.08, 2.45, 0.12), mat.goldSoft, s * 0.98, 1.225, fz - 0.02);
    root.add(post);
  }
  const head = mesh(new THREE.BoxGeometry(2.04, 0.08, 0.12), mat.goldSoft, 0, 2.49, fz - 0.02);
  root.add(head);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.w, ROOM.d), mat.slat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, ROOM.h, 0.3);
  root.add(ceiling);

  /* baseboards */
  const baseMat = mat.darker;
  const bb1 = mesh(new THREE.BoxGeometry(ROOM.w, 0.1, 0.04), baseMat, 0, 0.05, -ROOM.d / 2 + 0.62);
  root.add(bb1);
  const bb2 = mesh(new THREE.BoxGeometry(0.04, 0.1, ROOM.d), baseMat, -ROOM.w / 2 + 0.02, 0.05, 0.3);
  root.add(bb2);
  const bb3 = mesh(new THREE.BoxGeometry(0.04, 0.1, ROOM.d), baseMat, ROOM.w / 2 - 0.02, 0.05, 0.3);
  root.add(bb3);

  /* back wall: slat panel + logo panel */
  const slatPanel = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.9), mat.slat);
  slatPanel.position.set(-2.95, 1.72, -ROOM.d / 2 + 0.63);
  slatPanel.receiveShadow = true;
  root.add(slatPanel);

  const slatPanel2 = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.9), mat.slat);
  slatPanel2.position.set(2.95, 1.72, -ROOM.d / 2 + 0.63);
  slatPanel2.receiveShadow = true;
  root.add(slatPanel2);

  // logo panel
  const logoTex = T.logoPanelTexture();
  const logoMat = new THREE.MeshStandardMaterial({
    map: logoTex, emissive: 0xffffff, emissiveMap: logoTex,
    emissiveIntensity: 0.5, roughness: 0.45, metalness: 0.1,
  });
  const logoPanel = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 2.55), logoMat);
  logoPanel.position.set(0, 2.02, -ROOM.d / 2 + 0.635);
  root.add(logoPanel);

  // gold frame around logo
  const frameMat = mat.goldSoft;
  const fw = 2.7, fh = 2.7;
  const frameParts = [
    [fw, 0.035, 0.05, 0, fh / 2, 0],
    [fw, 0.035, 0.05, 0, -fh / 2, 0],
    [0.035, fh, 0.05, -fw / 2, 0, 0],
    [0.035, fh, 0.05, fw / 2, 0, 0],
  ];
  for (const [w, h, d, x, y, z] of frameParts) {
    const f = mesh(new THREE.BoxGeometry(w, h, d), frameMat, x, 2.02 + y, -ROOM.d / 2 + 0.66 + z);
    root.add(f);
  }

  // glow behind logo
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0xffcf8a, transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.0), glowMat);
  glow.position.set(0, 2.0, -ROOM.d / 2 + 0.6);
  root.add(glow);

  /* poster on the left wall */
  const posterTex = T.posterTexture(['من', 'الفكرة', 'إلى', 'النتيجة']);
  const posterMat = new THREE.MeshStandardMaterial({
    map: posterTex, emissive: 0xffffff, emissiveMap: posterTex, emissiveIntensity: 0.18, roughness: 0.7,
  });
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.5), posterMat);
  poster.rotation.y = Math.PI / 2;
  poster.position.set(-ROOM.w / 2 + 0.05, 1.85, -1.1);
  root.add(poster);

  /* windows on the right wall */
  const winTex = T.windowTexture();
  const winMat = new THREE.MeshStandardMaterial({
    map: winTex, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 1.5, roughness: 0.6,
  });
  for (let i = 0; i < 3; i++) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.3), winMat);
    win.rotation.y = -Math.PI / 2;
    win.position.set(ROOM.w / 2 - 0.06, 1.85, -2.4 + i * 2.0);
    root.add(win);
    const fr = mesh(new THREE.BoxGeometry(0.06, 2.42, 1.62), mat.darker, ROOM.w / 2 - 0.03, 1.85, -2.4 + i * 2.0);
    root.add(fr);
  }
  // blinds
  for (let i = 0; i < 9; i++) {
    const bl = mesh(new THREE.BoxGeometry(0.02, 0.03, 6.0), mat.metal, ROOM.w / 2 - 0.1, 2.9 - i * 0.055, -0.4);
    root.add(bl);
  }

  // warm cove strip along the back wall
  const cove = new THREE.Mesh(new THREE.BoxGeometry(ROOM.w - 1.2, 0.05, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xffd8a0, emissive: 0xffb066, emissiveIntensity: 1.1 }));
  cove.position.set(0, ROOM.h - 0.18, -ROOM.d / 2 + 0.78);
  root.add(cove);
  const coveLight = new THREE.PointLight(0xffb066, 6, 5, 2);
  coveLight.position.set(0, ROOM.h - 0.3, -ROOM.d / 2 + 1.2);
  scene.add(coveLight);

  /* ceiling beams + pendants */
  for (let i = 0; i < 4; i++) {
    const beam = mesh(new THREE.BoxGeometry(ROOM.w, 0.1, 0.16), mat.slat, 0, ROOM.h - 0.06, -3.2 + i * 2.0);
    root.add(beam);
  }

  const pendants = [];
  const pendantSpots = [
    [-1.55, -2.4], [1.55, -2.4], [-0.86, 0.1], [0.86, 0.1],
  ];
  for (const [px, pz] of pendantSpots) {
    const shade = mesh(new THREE.CylinderGeometry(0.05, 0.19, 0.16, 16, 1, true), mat.metal, px, 2.78, pz);
    root.add(shade);
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.01, 16),
      new THREE.MeshStandardMaterial({ color: 0xffe6bf, emissive: 0xffb877, emissiveIntensity: 3.2, side: THREE.DoubleSide }));
    inner.position.set(px, 2.70, pz);
    root.add(inner);
    const cord = mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.75, 6), mat.darker, px, 3.2, pz);
    root.add(cord);
    pendants.push([px, pz]);
  }

  /* cabinet + printer under logo */
  const cab = mesh(new THREE.BoxGeometry(1.7, 0.92, 0.46), mat.dark, 0, 0.46, -3.55);
  root.add(cab);
  for (const dx of [-0.42, 0.42]) {
    const dr = mesh(new THREE.BoxGeometry(0.78, 0.78, 0.02), mat.darker, dx, 0.47, -3.32);
    root.add(dr);
    const hnd = mesh(new THREE.BoxGeometry(0.16, 0.02, 0.03), mat.gold, dx, 0.8, -3.30);
    root.add(hnd);
  }
  const printer = mesh(new THREE.BoxGeometry(0.52, 0.28, 0.4), mat.plastic, 0, 1.06, -3.55);
  root.add(printer);
  const printerTop = mesh(new THREE.BoxGeometry(0.5, 0.03, 0.3), mat.darker, 0, 1.21, -3.6);
  root.add(printerTop);
  const cabPlant = plant(mat, 1.1);
  cabPlant.position.set(0.6, 0.92, -3.5);
  root.add(cabPlant);

  /* shelves on the right */
  const shelfX = 3.55;
  for (let i = 0; i < 3; i++) {
    const sh = mesh(new THREE.BoxGeometry(0.34, 0.04, 1.5), mat.desk, shelfX, 1.5 + i * 0.42, -2.6);
    root.add(sh);
  }
  for (let i = 0; i < 2; i++) {
    const side = mesh(new THREE.BoxGeometry(0.04, 1.2, 0.04), mat.metal, shelfX - 0.14, 1.7, -3.3 + i * 1.4);
    root.add(side);
  }
  const shelfPlant = plant(mat, 0.9);
  shelfPlant.position.set(shelfX, 1.52, -2.9);
  root.add(shelfPlant);
  const books = [[0xd9b26a, 0.02], [0x6e8fa8, 0.06], [0x9c6b5a, 0.1]];
  for (const [col, dz] of books) {
    const b = mesh(new THREE.BoxGeometry(0.14, 0.2, 0.03),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.8 }), shelfX, 1.62, -2.2 + dz * 4);
    root.add(b);
  }

  /* desks */
  const screenTex = {
    coordinator: T.screenTexture('edit'),
    writer: T.screenTexture('doc'),
    prompt: T.screenTexture('prompt'),
    artist: T.screenTexture('image'),
  };
  const deskObjects = {};
  const desks = [];
  for (const d of DESKS) {
    const group = makeDesk(mat, screenTex[d.id], {
      dual: d.id === 'coordinator' || d.id === 'artist',
      lamp: d.id === 'writer' || d.id === 'prompt',
      wide: d.id === 'coordinator',
    });
    group.position.set(d.x, 0, d.z);
    // no rotation: monitor at local -z, keyboard toward +z where the employee sits
    root.add(group);
    deskObjects[d.id] = group;

    const ch = chair(mat);
    ch.position.set(d.x, 0, d.z + 0.56);
    root.add(ch);

    desks.push({ ...d, group, employeePos: V(d.x, 0, d.z + 0.45) });
  }

  /* lighting */
  const hemi = new THREE.HemisphereLight(0x6b563c, 0x14100c, 0.95);
  scene.add(hemi);

  const amb = new THREE.AmbientLight(0xffd9a8, 0.3);
  scene.add(amb);

  const keyLights = [];
  for (const [px, pz] of pendants) {
    const sp = new THREE.SpotLight(0xffb877, 46, 8.0, 0.78, 0.85, 1.5);
    sp.position.set(px, 2.72, pz);
    sp.target.position.set(px, 0.6, pz);
    scene.add(sp);
    scene.add(sp.target);
    keyLights.push(sp);
  }
  keyLights[0].castShadow = true;
  keyLights[1].castShadow = true;
  keyLights[0].shadow.mapSize.set(1024, 1024);
  keyLights[1].shadow.mapSize.set(1024, 1024);
  for (const k of keyLights.slice(0, 2)) {
    k.shadow.bias = -0.0006;
    k.shadow.camera.near = 0.4;
    k.shadow.camera.far = 8;
  }

  // gold backlight for the logo wall
  const logoLight = new THREE.PointLight(0xffc478, 15, 6.5, 2);
  logoLight.position.set(0, 2.6, -3.4);
  scene.add(logoLight);

  // cool window rim
  const winLight = new THREE.SpotLight(0x9fc0e0, 34, 12, 1.0, 0.9, 1.4);
  winLight.position.set(3.9, 2.6, -0.5);
  winLight.target.position.set(0, 0.9, -1.4);
  scene.add(winLight);
  scene.add(winLight.target);

  // soft fill from camera side
  const fill = new THREE.DirectionalLight(0xffd7a8, 0.55);
  fill.position.set(0, 3.2, 5);
  fill.target.position.set(0, 1.0, -1.5);
  scene.add(fill);
  scene.add(fill.target);

  return { root, desks, mat, lights: { keyLights, logoLight, winLight, hemi } };
}
