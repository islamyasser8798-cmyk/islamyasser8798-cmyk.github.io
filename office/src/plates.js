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

export function makePlateTexture({ ar, en, state = 'working', accent = '#d9b26a', task = '', compact = false }) {
  const W = 640, H = task ? 262 : 200;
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
  if (compact) {
    const words = String(ar).trim().split(/\s+/);
    let name = words.join(' ');
    let size = 84;
    g.font = `800 ${size}px Cairo, sans-serif`;
    while (g.measureText(name).width > W - 116 && size > 62) {
      size -= 4;
      g.font = `800 ${size}px Cairo, sans-serif`;
    }
    while (g.measureText(name).width > W - 116 && words.length > 1) {
      words.pop();
      name = words.join(' ');
      while (g.measureText(name).width > W - 116 && size > 52) {
        size -= 4;
        g.font = `800 ${size}px Cairo, sans-serif`;
      }
    }
    g.fillText(name, W - 30, H * 0.5);
  } else {
    g.font = '800 58px Cairo, sans-serif';
    g.fillText(ar, W - 34, H * (task ? 0.30 : 0.42));

    g.fillStyle = 'rgba(196,164,110,0.95)';
    g.font = '600 24px Cairo, sans-serif';
    g.fillText(en, W - 34, H * (task ? 0.52 : 0.74));
  }

  if (task) {
    const col = state === 'waiting' ? '#f0b24b' : state === 'idle' ? '#9f978c' : '#cfe6d6';
    g.fillStyle = col;
    g.font = '700 27px Cairo, sans-serif';
    let line = task;
    while (g.measureText(line).width > W - 110 && line.length > 6) line = line.slice(0, -1);
    if (line !== task) line = line.slice(0, -1) + '…';
    g.fillText(line, W - 34, H * 0.78);
  }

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
  const ratio = opts && opts.task ? 262 / 640 : 200 / 640;
  sprite.scale.set(opts && opts.compact ? 1.28 : 0.92, (opts && opts.compact ? 1.28 : 0.92) * ratio, 1);
  sprite.renderOrder = 10;
  sprite.center.set(0.5, 0);
  return sprite;
}
