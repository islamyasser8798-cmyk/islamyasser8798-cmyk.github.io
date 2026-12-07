import * as THREE from '../vendor/three.module.js';

/* مصعد بين الدورين */

export const LIFT = {
  x: 2.9, z: 7.0,
  w: 1.85, d: 1.7, h: 2.35,
  y: [0, 4.6, 9.2],
};

export function buildLift(scene) {
  const g = new THREE.Group();
  g.position.set(LIFT.x, 0, LIFT.z);
  scene.add(g);

  const metal = new THREE.MeshStandardMaterial({ color: 0x2a2724, roughness: 0.32, metalness: 0.9, envMapIntensity: 1.2 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xc9a227, roughness: 0.3, metalness: 0.95 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x1a2228, roughness: 0.06, metalness: 0.0, transparent: true, opacity: 0.22,
    side: THREE.DoubleSide, envMapIntensity: 1.4,
  });
  const panel = new THREE.MeshStandardMaterial({ color: 0x0f0e0d, roughness: 0.7, metalness: 0.3 });

  const W = LIFT.w, D = LIFT.d, H = LIFT.h;

  // shaft: back wall + side walls from y=-0.2 to 8.4
  const shaftH = 12.0;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.2, shaftH), panel);
  back.position.set(0, shaftH / 2, -D / 2 - 0.02);
  g.add(back);
  for (const s of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.PlaneGeometry(D + 0.2, shaftH), panel);
    side.rotation.y = s * Math.PI / 2;
    side.position.set(s * (W / 2 + 0.02), shaftH / 2, 0);
    g.add(side);
  }
  // shaft rails (thin vertical light strips)
  for (const s of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.04, shaftH, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xffd9a8, emissive: 0xffb877, emissiveIntensity: 1.4 }));
    rail.position.set(s * (W / 2 - 0.08), shaftH / 2, -D / 2 + 0.08);
    g.add(rail);
  }

  // frame around the opening on each floor
  for (const fy of LIFT.y) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(W + 0.28, 0.16, 0.16), gold);
    frame.position.set(0, fy + H + 0.08, D / 2 - 0.02);
    g.add(frame);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(W + 0.28, 0.06, 0.18), gold);
    sill.position.set(0, fy + 0.03, D / 2 - 0.02);
    g.add(sill);
    for (const s of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, H + 0.16, 0.14), metal);
      post.position.set(s * (W / 2 + 0.09), fy + H / 2, D / 2 - 0.02);
      g.add(post);
    }
    // floor indicator
    const ind = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0xffc478, emissive: 0xffb877, emissiveIntensity: 1.6 }));
    ind.position.set(W / 2 + 0.09, fy + H * 0.72, D / 2 + 0.06);
    g.add(ind);
  }

  // car
  const car = new THREE.Group();
  car.position.set(0, 0, 0);
  g.add(car);

  const floorMat = new THREE.MeshStandardMaterial({ color: 0x1c1916, roughness: 0.35, metalness: 0.4 });
  const carFloor = new THREE.Mesh(new THREE.BoxGeometry(W - 0.06, 0.06, D - 0.06), floorMat);
  carFloor.position.set(0, 0.03, 0);
  car.add(carFloor);
  const carCeil = new THREE.Mesh(new THREE.BoxGeometry(W - 0.06, 0.05, D - 0.06), panel);
  carCeil.position.set(0, H - 0.03, 0);
  car.add(carCeil);
  const carLight = new THREE.Mesh(new THREE.BoxGeometry(W - 0.4, 0.03, D - 0.5),
    new THREE.MeshStandardMaterial({ color: 0xffe6c0, emissive: 0xffc48a, emissiveIntensity: 2.4 }));
  carLight.position.set(0, H - 0.07, 0);
  car.add(carLight);
  const lp = new THREE.PointLight(0xffc48a, 6, 3.2, 2);
  lp.position.set(0, H - 0.25, 0);
  car.add(lp);

  for (const s of [-1, 1]) {
    const glassSide = new THREE.Mesh(new THREE.PlaneGeometry(D - 0.08, H - 0.12), glass);
    glassSide.rotation.y = s * Math.PI / 2;
    glassSide.position.set(s * (W / 2 - 0.05), H / 2, 0);
    car.add(glassSide);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, H, 0.05), metal);
    post.position.set(s * (W / 2 - 0.05), H / 2, D / 2 - 0.06);
    car.add(post);
  }
  const carBack = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.1, H - 0.1), glass);
  carBack.position.set(0, H / 2, -D / 2 + 0.05);
  car.add(carBack);

  // sliding doors (two panels) on the +Z side
  const doorL = new THREE.Group();
  const doorR = new THREE.Group();
  const panelGeo = new THREE.BoxGeometry((W - 0.12) / 2, H - 0.12, 0.05);
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x1d1a17, roughness: 0.25, metalness: 0.75, envMapIntensity: 1.3 });
  const l = new THREE.Mesh(panelGeo, doorMat);
  l.position.x = -(W - 0.12) / 4;
  doorL.add(l);
  const r = new THREE.Mesh(panelGeo, doorMat);
  r.position.x = (W - 0.12) / 4;
  doorR.add(r);
  const stripeL = new THREE.Mesh(new THREE.BoxGeometry(0.03, H - 0.3, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xffd9a8, emissive: 0xffb877, emissiveIntensity: 1.2 }));
  stripeL.position.set(-(W - 0.12) / 2 + 0.03, 0, 0.03);
  doorL.add(stripeL);
  const stripeR = stripeL.clone();
  stripeR.position.x = (W - 0.12) / 2 - 0.03;
  doorR.add(stripeR);
  doorL.position.set(0, H / 2, D / 2 - 0.03);
  doorR.position.set(0, H / 2, D / 2 - 0.03);
  car.add(doorL);
  car.add(doorR);

  let doorOpen = 0;
  function setDoors(v) {
    doorOpen = Math.min(1, Math.max(0, v));
    const slide = doorOpen * (W - 0.16) / 2;
    doorL.position.x = -slide;
    doorR.position.x = slide;
  }
  setDoors(0);

  function setY(y) { car.position.y = y; }

  return {
    group: g, car, setY, setDoors,
    get doorOpen() { return doorOpen; },
    frontZ: LIFT.z + LIFT.d / 2,
  };
}
