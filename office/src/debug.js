import * as THREE from '../vendor/three.module.js';
import { createCharacter } from './character.js';

const canvas = document.getElementById('c');
const W = 900, H = 700;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = true;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x17130f);
scene.add(new THREE.HemisphereLight(0xffd9b0, 0x241a12, 1.1));
const key = new THREE.DirectionalLight(0xffd2a0, 2.2); key.position.set(2, 4, 3); scene.add(key);
const rim = new THREE.DirectionalLight(0x9fc0e0, 1.2); rim.position.set(-3, 2, -2); scene.add(rim);

const ch = createCharacter({ role: 'coordinator', index: 0, status: 'working' });
ch.group.position.set(0, -0.47, 0);
scene.add(ch.group);

// floor + desk hint
const floor = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshStandardMaterial({ color: 0x3a2a1e, roughness: 0.7 }));
floor.rotation.x = -Math.PI / 2; scene.add(floor);
const desk = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 0.7), new THREE.MeshStandardMaterial({ color: 0x8a5e39, roughness: 0.5 }));
desk.position.set(0, 0.74, 0.5); scene.add(desk);

const views = [
  { pos: [0, 1.55, 2.1], look: [0, 1.05, 0] },      // behind (app view)
  { pos: [1.4, 1.75, 1.7], look: [0, 1.0, 0] },     // 3/4 behind
  { pos: [2.2, 1.15, 0.6], look: [0, 1.0, 0.1] },   // side
  { pos: [-0.9, 1.35, -1.6], look: [0, 1.0, 0.1] }, // front 3/4
];
const cams = views.map(v => {
  const c = new THREE.PerspectiveCamera(32, (W / 2) / (H / 2), 0.1, 30);
  c.position.set(...v.pos); c.lookAt(new THREE.Vector3(...v.look));
  return c;
});

function draw() {
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, W, H);
  renderer.clear();
  cams.forEach((cam, i) => {
    const x = (i % 2) * (W / 2), y = (1 - Math.floor(i / 2)) * (H / 2);
    renderer.setScissorTest(true);
    renderer.setViewport(x, y, W / 2, H / 2);
    renderer.setScissor(x, y, W / 2, H / 2);
    renderer.render(scene, cam);
  });
}
ch.mixer.setTime(1.2);
ch.mixer.update(0.016);
draw();
window.__ready = true;
