import * as THREE from '../vendor/three.module.js';
import { buildRoom, DESKS, ROOM } from './room.js';
import { createCharacter, ROLES } from './character.js';
import { envTexture } from './textures.js';
import { buildYouTubeFloor, buildRoomInterior, CORRIDOR } from './youtubeFloor.js';
import { buildLift, LIFT } from './lift.js';
import { makePlateSprite, makePlateTexture } from './plates.js';
import { YT_ROLES, GATES, YT_ROLE_TASKS, TIKTOK_ROLES, TIKTOK_GATES, TIKTOK_TASKS } from './teams.js';
import { loadStudio, getStudio, firstProjectFor, approvalLink } from './data.js';
import { initShell } from './ui.js';

const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);
const CAPTURE = params.get('capture') === '1';
if (CAPTURE) document.body.classList.add('no-blur');
const FAST = params.get('fast') === '1';

/* ------------------------------------------------------------------ */
/*  data                                                               */
/* ------------------------------------------------------------------ */
const EMPLOYEES = {
  coordinator: {
    status: 'working', stateAr: 'يعمل الآن',
    activity: 'بيراجع البريف وموزّع المهام على الفريق. المشهد الأول خلص ومستني رأيك في ترتيب المشاهد.',
    task: 'SASCOFFE «الماتش» — 4 مشاهد', stage: 'إعداد المرجع',
    icon: '<path d="M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7 0a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM2 19c0-3 3-5 7-5s7 2 7 5H2Zm14.5 0c-.2-1.8-1.2-3.2-2.6-4.1 3.3-.4 6.1 1.5 6.1 4.1h-3.5Z"/>',
  },
  writer: {
    status: 'working', stateAr: 'يعمل الآن',
    activity: 'بيكتب سكريبت المشهد التالت. أول مشهدين خلصوا وجاهزين للمراجعة.',
    task: 'سكريبت «الماتش» — 4 مشاهد', stage: 'تجهيز المحتوى',
    icon: '<path d="M4 17.5V21h3.5L18 10.5 14.5 7 4 17.5ZM20.2 8.3a1.4 1.4 0 0 0 0-2l-1.5-1.5a1.4 1.4 0 0 0-2 0L15.4 6.1 18.9 9.6l1.3-1.3Z"/>',
  },
  prompt: {
    status: 'waiting', stateAr: 'مستني موافقتك',
    activity: 'خلص برومبتات 3 مشاهد من 4، وورقة الثبات جاهزة. واقف مستني موافقتك قبل المشهد الرابع.',
    task: 'برومبتات الفيديو + ورقة الثبات', stage: 'إعداد المرجع',
    icon: '<path d="M12 2l1.9 5.6L19.5 9l-5.6 1.9L12 16.5l-1.9-5.6L4.5 9l5.6-1.4L12 2Zm6 12l1 2.9 2.9 1-2.9 1-1 2.9-1-2.9-2.9-1 2.9-1 1-2.9Z"/>',
  },
  artist: {
    status: 'working', stateAr: 'يعمل الآن',
    activity: 'بيجهّز الصور المرجعية للمشهد التاني واللوكيشن، وكاركتر شيت جاهز.',
    task: 'صور مرجعية — مشهد 2', stage: 'إعداد المرجع',
    icon: '<path d="M4 4h16v16H4V4Zm2 2v9l4-4 3 3 3-4 2 2V6H6Zm2.5 4.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/>',
  },
};

const PROJECT = {
  film: {
    badge: 'إعلان', name: 'SASCOFFE «الماتش»', meta: '4 مشاهد',
    progress: 65, active: 2,
    stages: ['استلام الطلب', 'تجهيز المحتوى', 'إعداد المرجع', 'التوليد', 'المراجعة', 'التسليم'],
  },
  channel: {
    badge: 'يوتيوب', name: 'قناة اليوتيوب — 7 تخصصات', meta: '49 موظف',
    progress: 45, active: 1,
    stages: [...GATES, 'النشر'],
  },
  tiktok: {
    badge: 'تيك توك', name: 'ريلز تيك توك — هوك أول ثانية', meta: '7 أدوار',
    progress: 38, active: 0,
    stages: TIKTOK_GATES,
  },
};

/* ------------------------------------------------------------------ */
/*  renderer / scene                                                   */
/* ------------------------------------------------------------------ */
const canvas = $('#scene');
const renderer = new THREE.WebGLRenderer({
  canvas, antialias: true, powerPreference: 'high-performance',
  preserveDrawingBuffer: CAPTURE,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.16;
renderer.shadowMap.enabled = !FAST;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0b0908, 0.016);

const camera = new THREE.PerspectiveCamera(68, 1, 0.1, 90);
const camTarget = new THREE.Vector3(0, 1.3, -1.35);

const pmrem = new THREE.PMREMGenerator(renderer);
pmrem.compileEquirectangularShader();
const envRT = pmrem.fromEquirectangular(envTexture());
scene.environment = envRT.texture;

/* ------------------------------------------------------------------ */
/*  film floor                                                         */
/* ------------------------------------------------------------------ */
const room = buildRoom(scene, envRT.texture);
const characters = [];
const plates = new Map();

for (const desk of DESKS) {
  const id = desk.id;
  const emp = EMPLOYEES[id];
  const ch = createCharacter({ role: id, index: DESKS.indexOf(desk), status: emp.status });
  ch.group.position.set(desk.x, -0.44, desk.z + 0.45);
  ch.group.rotation.y = Math.PI;
  ch.group.userData.employeeId = id;
  ch.group.traverse((o) => { o.userData.employeeId = id; });
  scene.add(ch.group);
  characters.push(ch);
  ch.employeeId = id;
  ch.floorId = 0;
  ch.plateLift = desk.row === 1 ? 0.5 : 0;

  const sprite = makePlateSprite({
    ar: ROLES[id]?.ar || id, en: ROLES[id]?.en || '', state: emp.status, accent: '#d9b26a',
  });
  sprite.userData.employeeId = id;
  scene.add(sprite);
  plates.set(id, sprite);
}

/* ------------------------------------------------------------------ */
/*  lobby + lift + youtube floor                                       */
/* ------------------------------------------------------------------ */
const lobbyMat = {
  floor: new THREE.MeshStandardMaterial({ color: 0x2a2320, roughness: 0.5, metalness: 0.15 }),
  wall: new THREE.MeshStandardMaterial({ color: 0x332b25, roughness: 0.85 }),
  ceil: new THREE.MeshStandardMaterial({ color: 0x17130f, roughness: 0.9 }),
  glow: new THREE.MeshStandardMaterial({ color: 0xffe0b8, emissive: 0xffb877, emissiveIntensity: 2.4 }),
};
const LOBBY = { w: 8.8, z0: 5.2, z1: 10.6, h: 3.62 };
const FLOOR_Y = [0, 4.6, 9.2];

function buildLobby(y, z0, z1, h, frontOpen) {
  const g = new THREE.Group();
  g.position.y = y;
  const len = z1 - z0, cz = (z0 + z1) / 2;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(LOBBY.w, len), lobbyMat.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, cz);
  floor.receiveShadow = true;
  g.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(LOBBY.w, len), lobbyMat.ceil);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, h, cz);
  g.add(ceil);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(LOBBY.w, h), lobbyMat.wall);
  back.rotation.y = Math.PI;
  back.position.set(0, h / 2, z1);
  g.add(back);
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(len, h), lobbyMat.wall);
    w.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2;
    w.position.set(s * LOBBY.w / 2, h / 2, cz);
    g.add(w);
  }
  if (frontOpen) {
    for (const s of [-1, 1]) {
      const seg = new THREE.Mesh(new THREE.PlaneGeometry(LOBBY.w / 2 - 1.9, h), lobbyMat.wall);
      seg.rotation.y = Math.PI;
      seg.position.set(s * (1.9 + (LOBBY.w / 2 - 1.9) / 2), h / 2, z0);
      g.add(seg);
    }
  }
  const l1 = new THREE.PointLight(0xffc98a, 20, 12, 2);
  l1.position.set(0, h - 0.5, cz + 0.6);
  g.add(l1);
  const l2 = new THREE.PointLight(0xffb877, 12, 9, 2);
  l2.position.set(LIFT.x, h - 0.5, LIFT.z + 1.2);
  g.add(l2);
  for (let i = 0; i < 2; i++) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 1.2), lobbyMat.glow);
    strip.position.set(-1.4 + i * 2.8, h - 0.04, cz);
    g.add(strip);
  }
  scene.add(g);
  return g;
}

const lobby0 = buildLobby(0, LOBBY.z0, LOBBY.z1, LOBBY.h, false);
const lobby1 = buildLobby(FLOOR_Y[1], CORRIDOR.zNear, LOBBY.z1, CORRIDOR.h, true);
const lobby2 = buildLobby(FLOOR_Y[2], CORRIDOR.zNear, LOBBY.z1, CORRIDOR.h, true);

const lift = buildLift(scene);
const yt = buildYouTubeFloor(scene, envRT.texture);
yt.root.position.y = FLOOR_Y[1];
yt.root.visible = false;
yt.doors.forEach((d) => d.group.traverse((o) => { o.userData.doorIndex = d.index; }));

/* ---- third floor: TikTok studio ---- */
const TIKTOK_SPEC = {
  twoBank: true,
  id: 'tiktok', ar: 'تيك توك', en: 'TIKTOK', accent: 0xff5a7a,
  status: 'working', focus: 'ريلز — هوك أول ثانية', progress: 38,
};
const ttPortal = new THREE.Group();
ttPortal.position.set(0, FLOOR_Y[2], CORRIDOR.zNear);
{
  const gold = new THREE.MeshStandardMaterial({ color: 0xc9a227, roughness: 0.32, metalness: 0.92 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x100e0d, roughness: 0.8 });
  for (const sx of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.6, 0.14), gold);
    post.position.set(sx * 1.12, 1.3, 0.02);
    ttPortal.add(post);
  }
  const head = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.12, 0.14), gold);
  head.position.set(0, 2.66, 0.02);
  ttPortal.add(head);
  const leafGeo = new THREE.PlaneGeometry(2.12, 2.6);
  leafGeo.translate(1.06, 0, 0);
  const leaf = new THREE.Mesh(leafGeo, dark);
  leaf.position.set(0, 1.3, -0.02);
  leaf.rotation.y = 0.0;
  ttPortal.add(leaf);
  const inner = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.56),
    new THREE.MeshBasicMaterial({ color: 0x4a1b28 }));
  inner.position.set(0, 1.3, -0.12);
  ttPortal.add(inner);
  const innerGlow = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.1, 0.02),
    new THREE.MeshBasicMaterial({ color: 0xff7d95 }));
  innerGlow.position.set(0.62, 1.25, -0.10);
  ttPortal.add(innerGlow);
  const plateTex = makePlateTexture({ ar: 'تيك توك', en: 'TIKTOK · 7 أدوار', state: 'working', accent: '#ff5a7a' });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.59), new THREE.MeshStandardMaterial({
    map: plateTex, emissive: 0xffffff, emissiveMap: plateTex, emissiveIntensity: 0.85, transparent: true,
  }));
  plate.position.set(0, 2.15, 0.06);
  ttPortal.add(plate);
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.03, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xff5a7a, emissive: 0xff5a7a, emissiveIntensity: 2.0 }));
  lamp.position.set(0, 0.06, 0.06);
  ttPortal.add(lamp);
  const glowMat = new THREE.MeshStandardMaterial({ color: 0xff5a7a, emissive: 0xff5a7a, emissiveIntensity: 1.6, roughness: 0.5 });
  const apron = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.02, 0.07), glowMat);
  apron.position.set(0, 0.012, 1.9);
  ttPortal.add(apron);
  for (const sx of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 3.4), glowMat);
    rail.position.set(sx * 3.1, 0.012, 1.1);
    ttPortal.add(rail);
  }
  const ttLamp = new THREE.PointLight(0xff6a86, 9, 9, 2);
  ttLamp.position.set(0, 2.45, 2.6);
  ttPortal.add(ttLamp);
  ttPortal.traverse((o) => { o.userData.ttDoor = true; });
  scene.add(ttPortal);
}

/* ------------------------------------------------------------------ */
/*  data layer: everything shown comes from data/studio.json           */
/* ------------------------------------------------------------------ */
function setPlate(key, opts) {
  const old = plates.get(key);
  const ud = old ? { ...old.userData } : {};
  if (old) {
    scene.remove(old);
    if (old.material.map) old.material.map.dispose();
    old.material.dispose();
  }
  const sprite = makePlateSprite(opts);
  sprite.userData = ud;
  scene.add(sprite);
  plates.set(key, sprite);
  return sprite;
}

function applyStudio(studio, opts = {}) {
  const prevFilmName = PROJECT.film && PROJECT.film.name;
  const film = firstProjectFor('film');
  if (film) {
    PROJECT.film = {
      badge: film.kind || 'مشروع',
      name: film.name,
      meta: `${film.scenes || 0} مشاهد`,
      progress: film.progress || 0,
      active: film.stage_index || 0,
      stages: film.stages || PROJECT.film.stages,
    };
    for (const desk of DESKS) {
      const r = (film.roles || {})[desk.id] || {};
      const st = r.state === 'waiting' ? 'waiting' : r.state === 'done' ? 'idle' : 'working';
      setPlate(desk.id, {
        ar: ROLES[desk.id]?.ar || desk.id,
        en: ROLES[desk.id]?.en || '',
        state: st, accent: '#d9b26a', task: r.task || '',
      });
    }
  }
  const ytP = firstProjectFor('youtube');
  if (ytP) PROJECT.channel = {
    badge: ytP.kind || 'يوتيوب', name: ytP.name, meta: `${ytP.scenes || 0} مشاهد`,
    progress: ytP.progress || 0, active: ytP.stage_index || 0, stages: ytP.stages || PROJECT.channel.stages,
  };
  const ttP = firstProjectFor('tiktok');
  if (ttP) PROJECT.tiktok = {
    badge: ttP.kind || 'تيك توك', name: ttP.name, meta: `${ttP.scenes || 0} مشاهد`,
    progress: ttP.progress || 0, active: ttP.stage_index || 0, stages: ttP.stages || PROJECT.tiktok.stages,
  };
  if (!opts.keepSelection) setProject(PROJECT.film);
  else if (currentCfg && prevFilmName && currentCfg.name === prevFilmName) setProject(PROJECT.film);
  renderStrip(studio);
}

function renderStrip(studio) {
  const el = $('#projects');
  if (!el) return;
  const list = studio.projects || [];
  const ap = (studio.approvals || []).length;
  el.innerHTML = '';
  const badge = document.createElement(ap ? 'a' : 'button');
  badge.className = 'approve' + (ap ? ' is-on' : '');
  if (ap) {
    badge.href = approvalLink(studio.approvals[0], list.find((x) => x.id === studio.approvals[0].project_id));
    badge.target = '_blank';
    badge.rel = 'noopener';
  } else {
    badge.type = 'button';
  }
  badge.innerHTML = `<span class="adot"></span><span>${ap ? `${ap} مستني موافقتك` : 'مفيش حاجة مستنية موافقة'}</span>`;
  badge.addEventListener('click', (e) => {
    e.stopPropagation();
    const a = (studio.approvals || [])[0];
    if (!a) return;
    const p = list.find((x) => x.id === a.project_id);
    if (p) focusProject(p, true);
  });
  el.appendChild(badge);
  for (const p of list) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'pchip' + (p.status === 'waiting' ? ' is-waiting' : '');
    chip.innerHTML = `<span class="pchip-name">${p.name}</span>`
      + `<span class="pchip-stage">${p.stage}</span>`
      + `<span class="pchip-bar"><i style="width:${Math.max(4, p.progress || 0)}%"></i></span>`;
    chip.addEventListener('click', (e) => { e.stopPropagation(); focusProject(p, false); });
    el.appendChild(chip);
  }
}

function focusProject(p, showPanel) {
  const f = p.floor === 'film' ? 0 : p.floor === 'youtube' ? 1 : 2;
  if (f !== floor) goToFloor(f);
  setProject({
    badge: p.kind, name: p.name, meta: `${p.scenes || 0} مشاهد`,
    progress: p.progress || 0, active: p.stage_index || 0, stages: p.stages || [],
  });
  if (showPanel) {
    const a = (getStudio().approvals || []).find((x) => x.project_id === p.id);
    const co = (p.roles || {}).coordinator || {};
    const delivered = p.status === 'delivered';
    showSheet({
      ar: p.name, en: p.kind || '',
      status: delivered ? 'done' : 'waiting',
      stateAr: delivered ? 'اتسلّم' : 'مستني موافقتك',
      activity: co.task || a && a.label || p.summary || '',
      task: p.stage || '', stage: `${p.progress || 0}%`,
      output: co.output || p.summary || '',
      icon: '<path d="M12 2l1.9 5.6L19.5 9l-5.6 1.9L12 16.5l-1.9-5.6L4.5 9l5.6-1.4L12 2Z"/>',
    });
  }
}

/* ------------------------------------------------------------------ */
/*  floors                                                             */
/* ------------------------------------------------------------------ */
let floor = 0;

function setFloorVisual(f) {
  floor = f;
  room.root.visible = f === 0;
  lobby0.visible = f === 0;
  yt.root.visible = f === 1;
  lobby1.visible = f === 1;
  lobby2.visible = f === 2;
  ttPortal.visible = f === 2;
  lift.setY(FLOOR_Y[f]);
  for (const c of characters) if (c.floorId === 0) c.group.visible = f === 0;
  for (const [, s] of plates) if (!s.userData.roomPlate) s.visible = f === 0;
  document.querySelectorAll('.floor-btn').forEach((b) => {
    b.classList.toggle('is-active', Number(b.dataset.floor) === f);
  });
}

/* ------------------------------------------------------------------ */
/*  camera poses                                                       */
/* ------------------------------------------------------------------ */
const P = {
  filmWide: () => {
    const wide = window.innerWidth / window.innerHeight > 1.15;
    return wide
      ? { pos: new THREE.Vector3(0, 1.95, 4.35), look: new THREE.Vector3(0, 1.15, -2.4), fov: 58 }
      : { pos: new THREE.Vector3(0, 2.35, 5.4), look: new THREE.Vector3(0, 1.15, -1.6), fov: 72 };
  },
  filmPush: () => ({ pos: new THREE.Vector3(-0.4, 1.85, 3.4), look: new THREE.Vector3(-0.2, 1.25, -1.4), fov: 62 }),
  filmLift: () => ({ pos: new THREE.Vector3(1.2, 1.62, 9.6), look: new THREE.Vector3(2.9, 1.45, 7.4), fov: 60 }),
  ytLift: () => ({ pos: new THREE.Vector3(1.2, FLOOR_Y[1] + 1.62, 9.6), look: new THREE.Vector3(2.9, FLOOR_Y[1] + 1.45, 7.4), fov: 60 }),
  ttLift: () => ({ pos: new THREE.Vector3(1.2, FLOOR_Y[2] + 1.62, 9.6), look: new THREE.Vector3(2.9, FLOOR_Y[2] + 1.45, 7.4), fov: 60 }),
  ttWide: () => ({ pos: new THREE.Vector3(0.0, FLOOR_Y[2] + 1.72, 10.3), look: new THREE.Vector3(0.0, FLOOR_Y[2] + 1.45, 6.4), fov: 74 }),
  ttRoom: () => ({ pos: new THREE.Vector3(80, 2.05, 6.9), look: new THREE.Vector3(80, 1.35, -0.9), fov: 74 }),
  ytWide: () => ({ pos: new THREE.Vector3(0, 6.05, 8.9), look: new THREE.Vector3(0, 5.9, -4.0), fov: 70 }),
  ytWalk: () => ({ pos: new THREE.Vector3(0, 6.0, 1.0), look: new THREE.Vector3(0, 5.9, -6.0), fov: 72 }),
  room: () => ({ pos: new THREE.Vector3(80, 1.62, 3.5), look: new THREE.Vector3(80, 0.95, -2.3), fov: 74 }),
};

const goal = { pos: P.filmWide().pos.clone(), look: P.filmWide().look.clone(), fov: 72 };
function setGoal(p) { goal.pos.copy(p.pos); goal.look.copy(p.look); goal.fov = p.fov; }

/* ------------------------------------------------------------------ */
/*  lift transition                                                    */
/* ------------------------------------------------------------------ */
const fadeEl = $('#fade');
let trans = null;

function goToFloor(target) {
  if (target === floor) return;
  if (openKind) closeRoomAt(true);
  const startFloor = floor;
  const y0 = FLOOR_Y[startFloor], y1 = FLOOR_Y[target];
  const liftPose = (f) => (f === 0 ? P.filmLift() : f === 1 ? P.ytLift() : P.ttLift());
  const startPose = () => liftPose(startFloor);
  const widePose = (f) => (f === 0 ? P.filmWide() : f === 1 ? P.ytWide() : P.ttWide());
  const phases = [
    { d: 0.85, pose: startPose },
    { d: 0.45, pose: startPose, enter: () => lift.setDoors(1) },
    { d: 1.55, pose: startPose, tick: (k) => lift.setY(y0 + (y1 - y0) * k) },
    { d: 0.22, pose: startPose, enter: () => fadeEl.classList.add('is-on') },
    { d: 0.24, enter: () => {
        setFloorVisual(target);
        lift.setDoors(0);
        setGoal(liftPose(target));
      } },
    { d: 0.35, enter: () => fadeEl.classList.remove('is-on') },
    { d: 0.45, enter: () => lift.setDoors(1) },
    { d: 1.15, pose: () => widePose(target) },
    { d: 0.4, enter: () => lift.setDoors(0) },
    { d: 0.01, enter: () => { if (target === 2) enterRoom('tt', 0, { wide: true }); } },
  ];
  trans = { phases, i: 0, t: 0 };
  setProject(target === 0 ? PROJECT.film : target === 1 ? PROJECT.channel : PROJECT.tiktok);
  closeRoomHeader();
}

function updateTrans(dt) {
  if (!trans) return;
  const ph = trans.phases[trans.i];
  trans.t += dt;
  const k = Math.min(1, trans.t / ph.d);
  if (ph.tick) ph.tick(k);
  if (ph.pose) setGoal(ph.pose());
  if (trans.t >= ph.d) {
    trans.i++;
    trans.t = 0;
    if (trans.i < trans.phases.length) {
      const nx = trans.phases[trans.i];
      if (nx.enter) nx.enter();
    } else trans = null;
  }
}

/* ------------------------------------------------------------------ */
/*  youtube room                                                       */
/* ------------------------------------------------------------------ */
let roomChars = [];
let openRoomIndex = -1;
let openKind = null;
let ttGroup = null;

function clearRoom() {
  for (const c of roomChars) scene.remove(c.group);
  roomChars = [];
  for (const role of [...YT_ROLES, ...TIKTOK_ROLES]) {
    const sp = plates.get('room:' + role.id);
    if (sp) { scene.remove(sp); plates.delete('room:' + role.id); }
  }
  if (openKind === 'yt') yt.closeRoom();
  if (openKind === 'tt' && ttGroup) { yt.roomHost.remove(ttGroup); ttGroup = null; yt.roomHost.visible = false; }
  openRoomIndex = -1;
  openKind = null;
  closeRoomHeader();
}

function enterRoom(kind, index, opts) {
  if (openKind === kind && openRoomIndex === index) return;
  clearRoom();
  fadeEl.classList.add('is-on');
  const run = () => {
    let built, spec, roles, tasks, gates;
    if (kind === 'yt') {
      built = yt.openRoom(index); spec = yt.currentSpec;
      roles = YT_ROLES; tasks = YT_ROLE_TASKS; gates = GATES;
    } else {
      spec = TIKTOK_SPEC;
      built = buildRoomInterior(spec, yt.mat);
      yt.roomHost.add(built.group);
      yt.roomHost.visible = true;
      ttGroup = built.group;
      roles = TIKTOK_ROLES; tasks = TIKTOK_TASKS; gates = TIKTOK_GATES;
    }
    openKind = kind; openRoomIndex = index;
    const base = yt.roomHost.position;
    const active = spec.progress < 45 ? 0 : spec.progress < 75 ? 1 : 2;
    roomChars = [];
    built.desks.forEach((d, idx) => {
      const role = roles[idx % roles.length];
      const st = idx === 2 ? 'waiting' : 'working';
      const ch = createCharacter({ role: role.id, index: idx, status: st });
      const drot = d.rot || 0;
      ch.group.position.set(base.x + d.x + Math.sin(drot) * 0.42, -0.44, base.z + d.z + Math.cos(drot) * 0.42);
      ch.group.rotation.y = Math.PI + drot;
      ch.group.traverse((o) => { o.userData.roleId = role.id; o.userData.roomRole = true; });
      ch.roleId = role.id;
      ch.roleObj = role;
      ch.roomTask = tasks[role.id] || '';
      ch.roomStage = gates[active];
      ch.roomName = spec.ar;
      ch.roomFocus = spec.focus;
      scene.add(ch.group);
      roomChars.push(ch);
      const sprite = makePlateSprite({
        ar: role.ar, en: role.en, state: st,
        accent: '#' + spec.accent.toString(16).padStart(6, '0'),
        compact: kind === 'tt',
      });
      sprite.userData.roomPlate = true;
      sprite.position.y += 0.18;
      sprite.userData.roleId = role.id;
      scene.add(sprite);
      plates.set('room:' + role.id, sprite);
    });
    if (kind === 'tt') {
      const order = roomChars.slice().sort((a, b) => a.group.position.x - b.group.position.x);
      const rows = [0.115, 0.053, -0.009];
      const cols3 = [-0.202, 0, 0.202];
      const cols2 = [-0.101, 0.101];
      const DZ = 7.2;
      order.forEach((c, i) => {
        const sp = plates.get('room:' + c.roleId);
        if (!sp) return;
        const row = i < 3 ? 0 : i < 5 ? 1 : 2;
        const u = row === 0 ? cols3[i] : cols2[i - (row === 1 ? 3 : 5)];
        sp.userData.grid = { u, v: rows[row], dz: DZ };
      });
    }
    setGoal(opts && opts.wide ? P.ttRoom() : P.room());
    showRoomHeader(spec);
    setProject({
      badge: spec.ar, name: spec.focus,
      meta: kind === 'yt' ? spec.en : 'TIKTOK · 7 أدوار',
      progress: spec.progress, active, stages: gates,
    });
    fadeEl.classList.remove('is-on');
  };
  if (CAPTURE) run(); else setTimeout(run, 200);
}

function closeRoomAt(silent) {
  if (openRoomIndex < 0) return;
  const wasKind = openKind;
  clearRoom();
  if (!silent) {
    setGoal(wasKind === 'tt' ? P.ttWide() : P.ytWide());
    setProject(wasKind === 'tt' ? PROJECT.tiktok : PROJECT.channel);
  }
}

function showRoomHeader(spec) {
  const head = $('#roomHead');
  head.hidden = false;
  $('#roomName').textContent = spec.ar;
  $('#roomSub').textContent = `${spec.en} · 7 أدوار · ${spec.progress}%`;
  const gates = $('#roomGates');
  gates.innerHTML = '';
  const active = spec.progress < 45 ? 0 : spec.progress < 75 ? 1 : 2;
  const list = spec.id === 'tiktok' ? TIKTOK_GATES : GATES;
  list.forEach((g, i) => {
    const el = document.createElement('span');
    el.className = 'gate' + (i < active ? ' is-done' : i === active ? ' is-active' : '');
    el.textContent = g;
    gates.appendChild(el);
  });
}
function closeRoomHeader() { $('#roomHead').hidden = true; }

/* ------------------------------------------------------------------ */
/*  bottom bar                                                         */
/* ------------------------------------------------------------------ */
let currentCfg = null;
function setProject(cfg) {
  currentCfg = cfg;
  $('#projectBadge').textContent = cfg.badge;
  $('#projectName').textContent = cfg.name;
  $('#projectLabel').textContent = cfg.meta;
  $('#projectBar').style.width = cfg.progress + '%';
  $('#projectPct').textContent = cfg.progress + '%';
  const rail = $('#rail');
  rail.innerHTML = '';
  cfg.stages.forEach((s, i) => {
    const li = document.createElement('li');
    li.className = 'stage' + (i < cfg.active ? ' is-done' : i === cfg.active ? ' is-active' : '');
    li.innerHTML = `<span class="dot"></span><span class="stage-name">${s}</span>`;
    rail.appendChild(li);
  });
}
setProject(PROJECT.film);

/* ------------------------------------------------------------------ */
/*  sheet                                                              */
/* ------------------------------------------------------------------ */
const sheet = $('#sheet');
function showSheet(o) {
  $('#sheetIcon').innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">${o.icon || ''}</svg>`;
  $('#sheetName').textContent = o.ar;
  const st = $('#sheetStatus');
  st.textContent = o.stateAr;
  st.dataset.state = o.status;
  $('#sheetActivity').textContent = o.activity || '';
  $('#sheetTask').textContent = o.task || '—';
  $('#sheetStage').textContent = o.stage || '—';
  const out = $('#sheetOutput');
  if (out) {
    out.textContent = o.output || '';
    out.hidden = !o.output;
  }
  sheet.hidden = false;
}
function closeSheet() { sheet.hidden = true; }
$('#sheetClose').addEventListener('click', (e) => { e.stopPropagation(); closeSheet(); });

function selectEmployee(id) {
  const p = firstProjectFor('film');
  const r = p && p.roles ? p.roles[id] : null;
  const st = r ? (r.state === 'waiting' ? 'waiting' : r.state === 'done' ? 'idle' : 'working') : 'working';
  showSheet({
    ar: ROLES[id]?.ar || id,
    en: ROLES[id]?.en || '',
    status: st,
    stateAr: st === 'waiting' ? 'مستني موافقتك' : st === 'idle' ? 'خلص الشغل' : 'يعمل الآن',
    activity: r ? r.task : '',
    task: p ? p.name : '—',
    stage: p ? p.stage : '—',
    output: r ? r.output : '',
    icon: EMPLOYEES[id] ? EMPLOYEES[id].icon : '',
  });
}

function selectRoomRole(roleId) {
  const ch = roomChars.find((c) => c.roleId === roleId);
  const role = ch ? ch.roleObj : ([...YT_ROLES, ...TIKTOK_ROLES].find((r) => r.id === roleId));
  if (!role) return;
  showSheet({
    ar: role.ar, en: role.en,
    status: ch && ch.status === 'waiting' ? 'waiting' : 'working',
    stateAr: ch && ch.status === 'waiting' ? 'مستني موافقتك' : 'يعمل الآن',
    activity: ch ? ch.roomTask : '',
    task: ch ? ch.roomFocus : '', stage: ch ? ch.roomStage : '',
    icon: '<path d="M4 4h16v16H4V4Zm2 2v9l4-4 3 3 3-4 2 2V6H6Z"/>',
  });
}

/* ------------------------------------------------------------------ */
/*  picking                                                            */
/* ------------------------------------------------------------------ */
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
let down = null;

function pick(cx, cy) {
  const r = canvas.getBoundingClientRect();
  ndc.x = ((cx - r.left) / r.width) * 2 - 1;
  ndc.y = -((cy - r.top) / r.height) * 2 + 1;
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(scene.children, true);
  for (const h of hits) {
    let o = h.object;
    while (o) {
      const u = o.userData || {};
      if (u.roomRole && u.roleId) return { type: 'role', id: u.roleId };
      if (u.employeeId) return { type: 'emp', id: u.employeeId };
      if (floor === 1 && u.doorIndex !== undefined && openRoomIndex < 0) return { type: 'door', id: u.doorIndex };
      if (floor === 2 && u.ttDoor) return { type: 'ttdoor', id: 0 };
      o = o.parent;
    }
  }
  return null;
}

canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
canvas.addEventListener('pointerup', (e) => {
  if (!down) return;
  const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
  const dt = performance.now() - down.t;
  down = null;
  if (moved > 14 || dt > 700) return;
  const hit = pick(e.clientX, e.clientY);
  if (!hit) { closeSheet(); return; }
  if (hit.type === 'emp') selectEmployee(hit.id);
  else if (hit.type === 'role') selectRoomRole(hit.id);
  else if (hit.type === 'door') enterRoom('yt', hit.id);
  else if (hit.type === 'ttdoor') enterRoom('tt', 0);
});

/* ------------------------------------------------------------------ */
/*  ui events                                                          */
/* ------------------------------------------------------------------ */
document.querySelectorAll('.floor-btn').forEach((b) => {
  b.addEventListener('click', () => {
    if (trans) return;
    const f = Number(b.dataset.floor);
    if (f === floor) return;
    closeSheet();
    closeRoomAt(true);
    goToFloor(f);
  });
});
$('#roomBack').addEventListener('click', (e) => { e.stopPropagation(); closeSheet(); closeRoomAt(false); });
$('#tourBtn').addEventListener('click', () => startScript());

/* ------------------------------------------------------------------ */
/*  loop                                                               */
/* ------------------------------------------------------------------ */
let lastT = 0;

function updatePlates() {
  for (const [key, sprite] of plates) {
    if (!sprite.visible) continue;
    let anchor = null;
    let ch = null;
    if (key.startsWith('room:')) {
      const roleId = key.slice(5);
      ch = roomChars.find((c) => c.group.userData.roleId === roleId);
      if (ch) anchor = ch.headAnchor();
    } else {
      ch = characters.find((c) => c.employeeId === key);
      if (ch) anchor = ch.headAnchor();
    }
    if (!anchor) continue;
    sprite.position.copy(anchor);
    if (ch && ch.plateLift) sprite.position.y += ch.plateLift;
    const d = anchor.distanceTo(camera.position);
    const k = THREE.MathUtils.clamp(d / 4.2, 1, 2.3);
    const roomPlate = key.startsWith('room:');
    if (roomPlate) {
      const g = sprite.userData.grid;
      if (g) {
        const fwd = new THREE.Vector3();
        camera.getWorldDirection(fwd);
        const right = new THREE.Vector3().crossVectors(fwd, camera.up).normalize();
        const upv = new THREE.Vector3().crossVectors(right, fwd).normalize();
        sprite.position.copy(camera.position)
          .addScaledVector(fwd, g.dz)
          .addScaledVector(right, g.u * g.dz)
          .addScaledVector(upv, g.v * g.dz);
        sprite.scale.set(0.196 * g.dz, 0.061 * g.dz, 1);
      } else {
        sprite.scale.set(sprite.userData.w || 1.08, sprite.userData.h || 0.34, 1);
      }
    } else {
      sprite.scale.set(0.82 * k, 0.256 * k, 1);
    }
  }
}

function update(dt) {
  for (const c of characters) c.update(dt);
  for (const c of roomChars) c.update(dt);
  updateTrans(dt);
  const k = 1 - Math.exp(-7 * dt);
  camera.position.lerp(goal.pos, k);
  camTarget.lerp(goal.look, k);
  camera.fov += (goal.fov - camera.fov) * Math.min(1, 8 * dt);
  camera.updateProjectionMatrix();
  camera.lookAt(camTarget);
  updatePlates();
}

function loop(now) {
  const t = now / 1000;
  const dt = Math.min(0.06, Math.max(0, t - lastT));
  lastT = t;
  runScript(dt);
  update(dt);
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);

/* ------------------------------------------------------------------ */
/*  scripted demo                                                      */
/* ------------------------------------------------------------------ */
const SCRIPT = [
  { t: 0.0, fn: () => { setFloorVisual(0); setGoal(P.filmWide()); setProject(PROJECT.film); } },
  { t: 2.6, fn: () => setGoal(P.filmPush()) },
  { t: 4.6, fn: () => { setGoal(P.filmLift()); goToFloor(1); } },
  { t: 10.2, fn: () => setGoal(P.ytWide()) },
  { t: 11.4, fn: () => setGoal(P.ytWalk()) },
  { t: 13.0, fn: () => enterRoom('yt', 0) },
];
const SCRIPT3 = [
  { t: 0.0, fn: () => { setFloorVisual(0); setGoal(P.filmWide()); setProject(PROJECT.film); } },
  { t: 1.9, fn: () => setGoal(P.filmPush()) },
  { t: 3.2, fn: () => { setGoal(P.filmLift()); goToFloor(1); } },
  { t: 8.7, fn: () => setGoal(P.ytWide()) },
  { t: 9.6, fn: () => setGoal(P.ytWalk()) },
  { t: 10.8, fn: () => enterRoom('yt', 0) },
  { t: 13.6, fn: () => { closeRoomAt(true); setGoal(P.ytLift()); goToFloor(2); } },
  { t: 19.0, fn: () => setGoal(P.ttWide()) },
  { t: 19.8, fn: () => enterRoom('tt', 0) },
];
const SCRIPT4 = [
  { t: 0.0, fn: () => { setFloorVisual(0); setGoal(P.filmWide()); setProject(PROJECT.film); } },
  { t: 1.6, fn: () => setGoal(P.filmPush()) },
  { t: 2.8, fn: () => { setGoal(P.filmLift()); goToFloor(1); } },
  { t: 5.4, fn: () => setGoal(P.ytWide()) },
  { t: 6.4, fn: () => setGoal(P.ytWalk()) },
  { t: 7.4, fn: () => enterRoom('yt', 0) },
  { t: 8.6, fn: () => { closeRoomAt(true); setGoal(P.ytLift()); goToFloor(2); } },
  { t: 11.0, fn: () => setGoal(P.ttWide()) },
  { t: 11.6, fn: () => enterRoom('tt', 0) },
];
let activeScript = null;
let scriptT = -1;
let scriptIdx = 0;
function startScript(which) {
  activeScript = which || SCRIPT;
  scriptT = 0; scriptIdx = 0;
}
function runScript(dt) {
  if (scriptT < 0) return;
  scriptT += dt;
  const list = activeScript || SCRIPT;
  while (scriptIdx < list.length && scriptT >= list[scriptIdx].t) {
    list[scriptIdx].fn();
    scriptIdx++;
  }
}

/* ------------------------------------------------------------------ */
/*  boot                                                               */
/* ------------------------------------------------------------------ */
/* studio.json: بيتسحب كل ساعة ويتعمل re-render للكارت من غير reload */
const STUDIO_POLL_MS = 60 * 60 * 1000;
let lastStudioFetch = 0;
let studioTimer = null;

async function refreshStudio() {
  if (document.hidden) return;
  const before = lastStudioFetch;
  const studio = await loadStudio();
  lastStudioFetch = Date.now();
  if (!studio || !Array.isArray(studio.projects) || !studio.projects.length) { lastStudioFetch = before; return; }
  applyStudio(studio, { keepSelection: true });
}

function startStudioPolling() {
  if (studioTimer) clearInterval(studioTimer);
  studioTimer = setInterval(refreshStudio, STUDIO_POLL_MS);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - lastStudioFetch > STUDIO_POLL_MS) refreshStudio();
  });
}

async function boot() {
  const bar = $('#loaderBar');
  await document.fonts.load('800 40px Cairo').catch(() => {});
  await document.fonts.ready;
  const studio = await loadStudio();
  lastStudioFetch = Date.now();
  applyStudio(studio);
  initShell(studio, {
    onProject: (p, panel) => focusProject(p, panel !== false),
    onOutput: (o) => showSheet(o),
  });
  bar.style.width = '70%';
  resize();
  setFloorVisual(0);
  setGoal(P.filmWide());
  camera.position.copy(goal.pos);
  camTarget.copy(goal.look);
  camera.lookAt(camTarget);
  bar.style.width = '88%';
  renderer.compile(scene, camera);
  renderer.render(scene, camera);
  bar.style.width = '100%';
  setTimeout(() => $('#loader').classList.add('is-hidden'), 200);
  if (!CAPTURE) requestAnimationFrame((n) => { lastT = n / 1000; loop(n); });
  registerSW();
  startStudioPolling();
}

function registerSW() {
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

let deferredPrompt = null;
const installBtn = $('#installBtn');
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.hidden = false;
});
installBtn.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtn.hidden = true;
});
window.addEventListener('appinstalled', () => { installBtn.hidden = true; });

window.__app = {
  ready: false,
  step(t) {
    const dt = Math.max(0, Math.min(0.12, t - lastT));
    lastT = t;
    runScript(dt);
    update(dt);
    renderer.render(scene, camera);
  },
  goFloor(f) { goToFloor(f); },
  openRoom(i) { enterRoom('yt', i); },
  openTikTok() { enterRoom('tt', 0); },
  closeRoom() { closeRoomAt(false); },
  select: selectEmployee,
  get studio() { return getStudio(); },
  setFloorVisual,
  camera, scene, characters,
  get floor() { return floor; },
  get roomChars() { return roomChars; },
  P,
};
setFloorVisual(0);
boot().then(() => { window.__app.ready = true; });
