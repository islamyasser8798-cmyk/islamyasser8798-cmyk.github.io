import * as THREE from '../vendor/three.module.js';
import * as T from './textures.js';
import { SPECIALTIES } from './teams.js';

/* الدور الثاني: كوريدور بسبع غرف، كل غرفة تخصص */

export const CORRIDOR = { w: 3.8, h: 3.15, zNear: 6.4, zFar: -14.2 };
export const ROOM_ORIGIN = new THREE.Vector3(80, 0, 0);

function mesh(geo, mat, x = 0, y = 0, z = 0, ry = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.y = ry;
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function doorPlateTexture(spec, number) {
  const W = 512, H = 256;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#0e0c0a';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(217,178,106,.45)';
  g.lineWidth = 4;
  g.strokeRect(10, 10, W - 20, H - 20);
  const accent = '#' + new THREE.Color(spec.accent).getHexString();
  g.fillStyle = accent;
  g.fillRect(10, 10, 8, H - 20);
  g.direction = 'rtl';
  g.textAlign = 'right';
  g.fillStyle = '#f6efe3';
  g.font = '800 74px Cairo, sans-serif';
  g.fillText(spec.ar, W - 40, 105);
  g.fillStyle = 'rgba(217,178,106,.9)';
  g.font = '600 30px Cairo, sans-serif';
  g.fillText(spec.en, W - 40, 152);
  g.fillStyle = 'rgba(246,239,227,.45)';
  g.font = '600 26px Cairo, sans-serif';
  g.textAlign = 'left';
  g.fillText(String(number).padStart(2, '0'), 34, H - 28);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function wallNameTexture(spec) {
  const W = 1024, H = 512;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#0b0a09';
  g.fillRect(0, 0, W, H);
  const accent = '#' + new THREE.Color(spec.accent).getHexString();
  const glow = g.createRadialGradient(W / 2, H / 2, 30, W / 2, H / 2, W * 0.55);
  glow.addColorStop(0, accent + '33');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, W, H);
  g.direction = 'rtl';
  g.textAlign = 'center';
  g.fillStyle = '#f6efe3';
  g.font = '900 120px Cairo, sans-serif';
  g.fillText(spec.ar, W / 2, H * 0.46);
  g.fillStyle = accent;
  g.font = '700 42px Cairo, sans-serif';
  g.fillText(spec.en, W / 2, H * 0.62);
  g.strokeStyle = 'rgba(217,178,106,.35)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(W * 0.28, H * 0.70);
  g.lineTo(W * 0.72, H * 0.70);
  g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeMaterials() {
  const std = (o) => new THREE.MeshStandardMaterial({ envMapIntensity: 0.6, ...o });
  return {
    floor: std({ color: 0x1a1714, roughness: 0.28, metalness: 0.25, envMapIntensity: 1.1 }),
    wall: std({ color: 0x2b2521, roughness: 0.85, metalness: 0.02 }),
    slat: std({ map: T.slatTexture([1, 1]), roughness: 0.62, metalness: 0.02 }),
    dark: std({ color: 0x131110, roughness: 0.7, metalness: 0.1 }),
    door: std({ color: 0x2a211a, roughness: 0.42, metalness: 0.12 }),
    frame: std({ color: 0x3a2c20, roughness: 0.5, metalness: 0.2 }),
    gold: std({ color: 0xc9a227, roughness: 0.28, metalness: 0.95, envMapIntensity: 1.4 }),
    metal: std({ color: 0x24211e, roughness: 0.35, metalness: 0.85 }),
    ceiling: std({ color: 0x171310, roughness: 0.9, metalness: 0.02 }),
  };
}

/* ---------------- room interior (built lazily) ---------------- */
export function buildRoomInterior(spec, mat) {
  const g = new THREE.Group();
  const W = 7.2, D = 8.4, H = 3.2;

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), mat.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  g.add(floor);

  const back = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat.wall);
  back.position.set(0, H / 2, -D / 2);
  back.receiveShadow = true;
  g.add(back);

  const left = new THREE.Mesh(new THREE.PlaneGeometry(D, H), mat.wall);
  left.rotation.y = Math.PI / 2;
  left.position.set(-W / 2, H / 2, 0);
  g.add(left);
  const right = new THREE.Mesh(new THREE.PlaneGeometry(D, H), mat.wall);
  right.rotation.y = -Math.PI / 2;
  right.position.set(W / 2, H / 2, 0);
  g.add(right);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), mat.ceiling);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, H, 0);
  g.add(ceil);

  const nameTex = wallNameTexture(spec);
  const nameMat = new THREE.MeshStandardMaterial({
    map: nameTex, emissive: 0xffffff, emissiveMap: nameTex, emissiveIntensity: 0.45, roughness: 0.6,
  });
  const namePanel = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.8), nameMat);
  namePanel.position.set(0, 2.15, -D / 2 + 0.03);
  g.add(namePanel);

  const cove = new THREE.Mesh(new THREE.BoxGeometry(W - 0.6, 0.05, 0.06),
    new THREE.MeshStandardMaterial({ color: spec.accent, emissive: spec.accent, emissiveIntensity: 1.6 }));
  cove.position.set(0, H - 0.16, -D / 2 + 0.1);
  g.add(cove);

  const deskSpots = [
    [-0.95, 0.2], [0, 0.2], [0.95, 0.2],
    [-1.5, -2.8], [-0.5, -2.8], [0.5, -2.8], [1.5, -2.8],
  ];
  const deskGeom = new THREE.BoxGeometry(1.1, 0.05, 0.64);
  const legGeom = new THREE.BoxGeometry(0.04, 0.7, 0.04);
  const screenGeom = new THREE.BoxGeometry(0.58, 0.34, 0.03);
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0x0d1014, emissive: spec.accent, emissiveIntensity: 0.35, roughness: 0.4,
  });
  const desks = [];
  deskSpots.forEach(([x, z], i) => {
    const d = new THREE.Group();
    d.add(mesh(deskGeom, mat.door, 0, 0.72, 0));
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        d.add(mesh(legGeom, mat.metal, sx * 0.48, 0.35, sz * 0.26));
      }
    }
    const scr = mesh(screenGeom, screenMat, 0, 1.02, -0.18);
    scr.rotation.x = -0.08;
    d.add(scr);
    d.position.set(x, 0, z);
    g.add(d);
    desks.push({ group: d, x, z, index: i });
  });

  const hemi = new THREE.HemisphereLight(0x6b563c, 0x14100c, 0.8);
  g.add(hemi);
  const key = new THREE.PointLight(0xffd9a8, 26, 9, 2);
  key.position.set(0, 2.75, 0.8);
  g.add(key);
  const accentLight = new THREE.PointLight(spec.accent, 12, 6, 2);
  accentLight.position.set(0, 2.4, -3.2);
  g.add(accentLight);
  const fill = new THREE.DirectionalLight(0xffd7a8, 0.4);
  fill.position.set(0, 2.6, 4);
  g.add(fill);

  return { group: g, desks, width: W, depth: D, height: H };
}

/* ---------------- corridor ---------------- */
export function buildYouTubeFloor(scene, env) {
  const mat = makeMaterials();
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);

  const W = CORRIDOR.w, H = CORRIDOR.h;
  const zN = CORRIDOR.zNear, zF = CORRIDOR.zFar;
  const len = zN - zF;

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, len), mat.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, (zN + zF) / 2);
  floor.receiveShadow = true;
  root.add(floor);

  const inlay = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.008, len - 1.2),
    new THREE.MeshStandardMaterial({ color: 0xc9a227, emissive: 0x6b4f12, emissiveIntensity: 0.4, metalness: 0.9, roughness: 0.3 }));
  inlay.position.set(0, 0.005, (zN + zF) / 2);
  root.add(inlay);

  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, len), mat.ceiling);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, H, (zN + zF) / 2);
  root.add(ceil);

  for (const s of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(len, H), mat.wall);
    wall.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2;
    wall.position.set(s * W / 2, H / 2, (zN + zF) / 2);
    wall.receiveShadow = true;
    root.add(wall);
  }
  const endWall = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat.wall);
  endWall.position.set(0, H / 2, zF);
  root.add(endWall);

  for (let i = 0; i < 5; i++) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 1.6),
      new THREE.MeshStandardMaterial({ color: 0xffe0b8, emissive: 0xffb877, emissiveIntensity: 2.2 }));
    strip.position.set(0, H - 0.05, zN - 2.2 - i * 4.2);
    root.add(strip);
  }
  const corridorLight = new THREE.PointLight(0xffc58a, 18, 12, 2);
  corridorLight.position.set(0, H - 0.4, zN - 4.5);
  root.add(corridorLight);
  const corridorLight2 = new THREE.PointLight(0xffb877, 12, 10, 2);
  corridorLight2.position.set(0, H - 0.4, zN - 11);
  root.add(corridorLight2);

  const spots = [
    { spec: SPECIALTIES[0], x: -W / 2 + 0.02, z: -2.6, side: -1 },
    { spec: SPECIALTIES[1], x: W / 2 - 0.02, z: -4.3, side: 1 },
    { spec: SPECIALTIES[2], x: -W / 2 + 0.02, z: -6.2, side: -1 },
    { spec: SPECIALTIES[3], x: W / 2 - 0.02, z: -7.9, side: 1 },
    { spec: SPECIALTIES[4], x: -W / 2 + 0.02, z: -9.8, side: -1 },
    { spec: SPECIALTIES[5], x: W / 2 - 0.02, z: -11.5, side: 1 },
    { spec: SPECIALTIES[6], x: 0, z: zF + 0.02, side: 0 },
  ];

  const doors = [];
  spots.forEach((sp, i) => {
    const spec = sp.spec;
    const side = sp.side;
    const grp = new THREE.Group();
    const dw = 1.05, dh = 2.3;
    const isEnd = side === 0;
    const rotY = isEnd ? 0 : (side < 0 ? Math.PI / 2 : -Math.PI / 2);

    const frame = mesh(new THREE.BoxGeometry(dw + 0.16, dh + 0.14, 0.12), mat.frame, 0, dh / 2 + 0.07, 0);
    grp.add(frame);

    const hinge = new THREE.Group();
    hinge.position.set(-dw / 2, 0, 0.07);
    const leaf = mesh(new THREE.BoxGeometry(dw, dh, 0.06), mat.door, dw / 2, dh / 2 + 0.02, 0);
    hinge.add(leaf);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(dw * 0.42, dh * 0.5),
      new THREE.MeshStandardMaterial({
        color: 0x0d0f12, emissive: spec.accent, emissiveIntensity: 0.55,
        roughness: 0.35, metalness: 0.1, transparent: true, opacity: 0.9,
      }));
    glass.position.set(dw / 2, dh * 0.62, 0.035);
    hinge.add(glass);
    const handle = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.24, 8), mat.gold, dw - 0.14, dh * 0.46, 0.06);
    handle.rotation.z = Math.PI / 2;
    hinge.add(handle);
    grp.add(hinge);

    const plateTex = doorPlateTexture(spec, i + 1);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.575),
      new THREE.MeshStandardMaterial({ map: plateTex, emissive: 0xffffff, emissiveMap: plateTex, emissiveIntensity: 0.5, roughness: 0.6 }));
    board.position.set(0, dh + 0.42, 0.07);
    grp.add(board);

    const lampColor = spec.status === 'working' ? 0x4ad98a : spec.status === 'waiting' ? 0xf0b24b : 0x6f6a63;
    const lampMat = new THREE.MeshStandardMaterial({ color: lampColor, emissive: lampColor, emissiveIntensity: 1.5, roughness: 0.4 });
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), lampMat);
    lamp.position.set(dw / 2 + 0.16, dh + 0.42, 0.08);
    grp.add(lamp);
    const lampLight = new THREE.PointLight(lampColor, 1.6, 1.6, 2);
    lampLight.position.copy(lamp.position);
    grp.add(lampLight);

    const dl = new THREE.PointLight(0xffb877, 4, 3.2, 2);
    dl.position.set(0, dh + 0.8, 0.5);
    grp.add(dl);

    for (const s of [-1, 1]) {
      const pil = mesh(new THREE.BoxGeometry(0.18, H, 0.1), mat.slat, s * (dw / 2 + 0.26), H / 2, 0.02);
      grp.add(pil);
    }

    grp.position.set(sp.x, 0, sp.z);
    grp.rotation.y = rotY;
    root.add(grp);

    const anchor = new THREE.Vector3(0, dh + 0.78, 0.22).applyEuler(new THREE.Euler(0, rotY, 0)).add(grp.position);
    doors.push({ index: i, spec, group: grp, hinge, anchor, open: false });
  });

  const roomHost = new THREE.Group();
  roomHost.position.copy(ROOM_ORIGIN);
  roomHost.visible = false;
  scene.add(roomHost);

  let currentRoom = null;
  let currentSpec = null;

  function openRoom(index) {
    if (currentRoom) {
      roomHost.remove(currentRoom.group);
      currentRoom = null;
    }
    const spec = doors[index].spec;
    currentSpec = spec;
    const built = buildRoomInterior(spec, mat);
    roomHost.add(built.group);
    roomHost.visible = true;
    currentRoom = built;
    doors[index].hinge.rotation.y = -1.9;
    doors[index].open = true;
    return built;
  }

  function closeRoom() {
    if (currentRoom) {
      roomHost.remove(currentRoom.group);
      currentRoom = null;
    }
    roomHost.visible = false;
    for (const d of doors) { d.hinge.rotation.y = 0; d.open = false; }
  }

  return {
    root, doors, mat, roomHost, openRoom, closeRoom,
    get currentRoom() { return currentRoom; },
    get currentSpec() { return currentSpec; },
    setVisible(v) { root.visible = v; if (!v) roomHost.visible = false; },
  };
}
