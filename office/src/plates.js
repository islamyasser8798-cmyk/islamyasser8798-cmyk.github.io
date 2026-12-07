import * as THREE from '../vendor/three.module.js';

/* لوحة اسم ثلاثية الأبعاد فوق الراس — Sprite بيلف مع الكاميرا */

const R = (r) => r;

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export function makePlateTexture({ ar, en, state = 'working', accent = '#d9b26a' }) {
  const W = 640, H = 200;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');

  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, 'rgba(30,24,19,0.96)');
  grad.addColorStop(1, 'rgba(11,9,8,0.97)');
  g.fillStyle = grad;
  roundRect(g, 6, 6, W - 12, H - 12, 26);
  g.fill();
  g.strokeStyle = 'rgba(217,178,106,0.55)';
  g.lineWidth = 3;
  g.stroke();
  g.strokeStyle = 'rgba(255,240,210,0.12)';
  g.lineWidth = 1.5;
  roundRect(g, 14, 14, W - 28, H - 28, 20);
  g.stroke();

  // status lamp
  const lamp = state === 'working' ? '#4ad98a' : state === 'waiting' ? '#f0b24b' : '#7d7770';
  g.beginPath();
  g.arc(56, H / 2, 15, 0, Math.PI * 2);
  g.fillStyle = lamp;
  g.shadowColor = lamp;
  g.shadowBlur = 26;
  g.fill();
  g.shadowBlur = 0;

  // role (arabic, right aligned)
  g.direction = 'rtl';
  g.textAlign = 'right';
  g.textBaseline = 'middle';
  g.fillStyle = '#f8f2e7';
  g.font = '800 62px Cairo, sans-serif';
  g.fillText(ar, W - 34, H * 0.42);

  g.fillStyle = 'rgba(196,164,110,0.95)';
  g.font = '600 26px Cairo, sans-serif';
  g.fillText(en, W - 34, H * 0.74);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function makePlateSprite(opts) {
  const tex = makePlateTexture(opts);
  const mat = new THREE.SpriteMaterial({
    map: tex, transparent: true, depthTest: true, depthWrite: false,
    sizeAttenuation: true, toneMapped: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.86, 0.269, 1);
  sprite.renderOrder = 10;
  sprite.center.set(0.5, 0);
  return sprite;
}
