import * as THREE from '../vendor/three.module.js';

const cvs = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
};

const rnd = (seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647)(12345);

function tex(canvas, { repeat = [1, 1], srgb = true, aniso = 4 } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = aniso;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

/* ---------------- wood floor ---------------- */
export function woodFloorTexture(repeat = [5, 6]) {
  const W = 1024, H = 1024;
  const c = cvs(W, H), g = c.getContext('2d');
  g.fillStyle = '#5a3a22';
  g.fillRect(0, 0, W, H);

  const plankH = H / 8;
  for (let row = 0; row < 8; row++) {
    const y = row * plankH;
    const shift = (row % 2) * 160;
    for (let px = -shift; px < W; px += 320) {
      const base = 0.72 + rnd() * 0.4;
      const r = Math.floor(96 * base), gg = Math.floor(62 * base), b = Math.floor(36 * base);
      g.fillStyle = `rgb(${r},${gg},${b})`;
      g.fillRect(px, y, 318, plankH - 2);
      // grain
      for (let i = 0; i < 26; i++) {
        const gy = y + rnd() * plankH;
        g.strokeStyle = `rgba(${Math.floor(40 + rnd() * 40)},${Math.floor(24 + rnd() * 20)},12,${0.05 + rnd() * 0.12})`;
        g.lineWidth = 0.6 + rnd() * 1.6;
        g.beginPath();
        g.moveTo(px, gy);
        g.bezierCurveTo(px + 100, gy + (rnd() - 0.5) * 9, px + 210, gy + (rnd() - 0.5) * 9, px + 318, gy + (rnd() - 0.5) * 5);
        g.stroke();
      }
      // sheen
      const grad = g.createLinearGradient(px, y, px, y + plankH);
      grad.addColorStop(0, 'rgba(255,215,160,.10)');
      grad.addColorStop(0.5, 'rgba(255,215,160,0)');
      grad.addColorStop(1, 'rgba(0,0,0,.18)');
      g.fillStyle = grad;
      g.fillRect(px, y, 318, plankH - 2);
    }
    g.fillStyle = 'rgba(20,12,6,.85)';
    g.fillRect(0, y + plankH - 2, W, 2);
  }
  return tex(c, { repeat });
}

/* ---------------- desk wood ---------------- */
export function deskWoodTexture(repeat = [1, 1]) {
  const W = 512, H = 512;
  const c = cvs(W, H), g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#7a5232');
  grad.addColorStop(0.45, '#8d6038');
  grad.addColorStop(1, '#5d3d24');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 160; i++) {
    g.strokeStyle = `rgba(${30 + rnd() * 50},${18 + rnd() * 30},8,${0.04 + rnd() * 0.1})`;
    g.lineWidth = 0.5 + rnd() * 2.2;
    const y = rnd() * H;
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(W * 0.3, y + (rnd() - 0.5) * 14, W * 0.7, y + (rnd() - 0.5) * 14, W, y + (rnd() - 0.5) * 8);
    g.stroke();
  }
  return tex(c, { repeat });
}

/* ---------------- dark plaster wall ---------------- */
export function wallTexture(repeat = [2, 2]) {
  const W = 512, H = 512;
  const c = cvs(W, H), g = c.getContext('2d');
  g.fillStyle = '#2a2521';
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 9000; i++) {
    const a = rnd() * 0.05;
    g.fillStyle = rnd() > 0.5 ? `rgba(255,240,220,${a})` : `rgba(0,0,0,${a * 1.6})`;
    g.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2, 1 + rnd() * 2);
  }
  return tex(c, { repeat });
}

/* ---------------- wood slats ---------------- */
export function slatTexture(repeat = [1, 1]) {
  const W = 512, H = 512;
  const c = cvs(W, H), g = c.getContext('2d');
  g.fillStyle = '#0f0d0b';
  g.fillRect(0, 0, W, H);
  const slat = W / 10;
  for (let i = 0; i < 10; i++) {
    const x = i * slat;
    const grad = g.createLinearGradient(x, 0, x + slat, 0);
    grad.addColorStop(0, '#3a2718');
    grad.addColorStop(0.35, '#7a5232');
    grad.addColorStop(0.6, '#5d3d24');
    grad.addColorStop(1, '#2a1c11');
    g.fillStyle = grad;
    g.fillRect(x + 2, 0, slat - 4, H);
    for (let k = 0; k < 40; k++) {
      g.strokeStyle = `rgba(20,12,6,${0.05 + rnd() * 0.14})`;
      g.lineWidth = 0.6;
      const gx = x + 4 + rnd() * (slat - 8);
      g.beginPath();
      g.moveTo(gx, 0);
      g.bezierCurveTo(gx + (rnd() - 0.5) * 8, H * 0.3, gx + (rnd() - 0.5) * 8, H * 0.7, gx, H);
      g.stroke();
    }
  }
  return tex(c, { repeat });
}

/* ---------------- brand wall panel ---------------- */
export function logoPanelTexture() {
  const W = 1024, H = 1024;
  const c = cvs(W, H), g = c.getContext('2d');
  g.fillStyle = '#0b0a09';
  g.fillRect(0, 0, W, H);

  // subtle inner glow
  const glow = g.createRadialGradient(W / 2, H * 0.42, 40, W / 2, H * 0.42, W * 0.62);
  glow.addColorStop(0, 'rgba(217,178,106,.16)');
  glow.addColorStop(1, 'rgba(217,178,106,0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, W, H);

  // frame
  g.strokeStyle = 'rgba(217,178,106,.55)';
  g.lineWidth = 6;
  g.strokeRect(46, 46, W - 92, H - 92);
  g.strokeStyle = 'rgba(217,178,106,.16)';
  g.lineWidth = 2;
  g.strokeRect(66, 66, W - 132, H - 132);

  // IY monogram
  const gold = g.createLinearGradient(0, H * 0.18, 0, H * 0.62);
  gold.addColorStop(0, '#f8e9c2');
  gold.addColorStop(0.5, '#d9b26a');
  gold.addColorStop(1, '#a9803c');

  g.save();
  g.translate(W / 2, H * 0.40);
  g.lineCap = 'square';
  g.lineJoin = 'miter';
  g.strokeStyle = gold;
  // I
  g.lineWidth = 34;
  g.beginPath(); g.moveTo(-190, -130); g.lineTo(-190, 130); g.stroke();
  // Y
  g.lineWidth = 34;
  g.beginPath();
  g.moveTo(-140, -130); g.lineTo(-50, -10); g.lineTo(40, -130);
  g.stroke();
  g.beginPath(); g.moveTo(-50, -10); g.lineTo(-50, 130); g.stroke();
  g.restore();

  // wordmark
  g.textAlign = 'center';
  g.fillStyle = '#f6efe3';
  g.font = '800 96px Cairo, sans-serif';
  g.fillText('ISLAM YASSER', W / 2, H * 0.70);
  g.fillStyle = 'rgba(217,178,106,.95)';
  g.font = '600 30px Cairo, sans-serif';
  g.fillText('A D V E R T I S I N G   A G E N C Y', W / 2, H * 0.755);

  // hairline
  g.strokeStyle = 'rgba(217,178,106,.4)';
  g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(W * 0.3, H * 0.79); g.lineTo(W * 0.7, H * 0.79); g.stroke();

  return tex(c, { repeat: [1, 1] });
}

/* ---------------- arabic poster ---------------- */
export function posterTexture(lines = ['من', 'الفكرة', 'إلى', 'النتيجة']) {
  const W = 512, H = 768;
  const c = cvs(W, H), g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#171310');
  bg.addColorStop(1, '#0a0908');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(217,178,106,.35)';
  g.lineWidth = 3;
  g.strokeRect(26, 26, W - 52, H - 52);

  g.textAlign = 'center';
  g.direction = 'rtl';
  const colors = ['#f6efe3', '#f6efe3', '#d9b26a', '#d9b26a'];
  lines.forEach((line, i) => {
    g.fillStyle = colors[i % colors.length];
    g.font = `800 ${i === 3 ? 62 : 70}px Cairo, sans-serif`;
    g.fillText(line, W / 2, 210 + i * 118);
  });
  g.fillStyle = 'rgba(217,178,106,.55)';
  g.font = '700 22px Cairo, sans-serif';
  g.fillText('I S L A M   Y A S S E R', W / 2, H - 80);
  return tex(c, { repeat: [1, 1] });
}

/* ---------------- monitor screens ---------------- */
export function screenTexture(kind = 'edit') {
  const W = 512, H = 320;
  const c = cvs(W, H), g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#12161c');
  bg.addColorStop(1, '#0a0d11');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  // top bar
  g.fillStyle = 'rgba(255,255,255,.06)';
  g.fillRect(0, 0, W, 22);
  g.fillStyle = 'rgba(217,178,106,.8)';
  g.fillRect(8, 7, 26, 8);
  for (let i = 0; i < 4; i++) {
    g.fillStyle = 'rgba(255,255,255,.16)';
    g.fillRect(W - 30 - i * 26, 8, 18, 6);
  }

  if (kind === 'edit') {
    // timeline
    g.fillStyle = 'rgba(255,255,255,.05)';
    g.fillRect(0, H - 96, W, 96);
    const cols = ['#d9b26a', '#6ea8d8', '#7fd39b', '#d97a6e', '#b48fd8'];
    for (let t = 0; t < 4; t++) {
      let x = 10;
      for (let i = 0; i < 4; i++) {
        const w = 40 + rnd() * 70;
        g.fillStyle = cols[(t + i) % cols.length];
        g.globalAlpha = 0.75;
        g.fillRect(x, H - 88 + t * 21, w, 15);
        g.globalAlpha = 1;
        x += w + 6;
        if (x > W - 40) break;
      }
    }
    // preview
    g.fillStyle = '#1c232b';
    g.fillRect(14, 32, W * 0.56, H - 140);
    const pv = g.createLinearGradient(14, 32, 14 + W * 0.56, H - 108);
    pv.addColorStop(0, 'rgba(217,178,106,.45)');
    pv.addColorStop(1, 'rgba(40,70,90,.25)');
    g.fillStyle = pv;
    g.fillRect(14, 32, W * 0.56, H - 140);
    g.fillStyle = 'rgba(255,255,255,.75)';
    g.beginPath();
    g.moveTo(14 + W * 0.25, 32 + (H - 140) / 2 - 14);
    g.lineTo(14 + W * 0.25 + 26, 32 + (H - 140) / 2);
    g.lineTo(14 + W * 0.25, 32 + (H - 140) / 2 + 14);
    g.closePath();
    g.fill();
    // side list
    for (let i = 0; i < 7; i++) {
      g.fillStyle = `rgba(255,255,255,${0.05 + rnd() * 0.06})`;
      g.fillRect(W * 0.62, 34 + i * 30, W * 0.34, 22);
    }
  } else if (kind === 'doc') {
    for (let i = 0; i < 14; i++) {
      const w = (0.25 + rnd() * 0.6) * (W - 60);
      g.fillStyle = i === 0 ? 'rgba(217,178,106,.85)' : `rgba(240,240,240,${0.10 + rnd() * 0.12})`;
      g.fillRect(30, 44 + i * 18, w, i === 0 ? 9 : 7);
    }
    g.fillStyle = 'rgba(110,168,216,.5)';
    g.fillRect(30, 44 + 15 * 18, 120, 7);
  } else if (kind === 'prompt') {
    for (let i = 0; i < 6; i++) {
      g.fillStyle = `rgba(255,255,255,${0.06 + rnd() * 0.05})`;
      g.fillRect(16, 36 + i * 42, W - 32, 34);
      g.fillStyle = 'rgba(217,178,106,.7)';
      g.fillRect(24, 44 + i * 42, 42, 6);
      g.fillStyle = 'rgba(255,255,255,.2)';
      g.fillRect(24, 56 + i * 42, (W - 80) * (0.4 + rnd() * 0.5), 6);
    }
  } else {
    // image grid
    for (let i = 0; i < 9; i++) {
      const x = 16 + (i % 3) * 162, y = 34 + Math.floor(i / 3) * 94;
      const gr = g.createLinearGradient(x, y, x + 150, y + 84);
      gr.addColorStop(0, `hsl(${20 + rnd() * 40}, 40%, ${18 + rnd() * 22}%)`);
      gr.addColorStop(1, `hsl(${200 + rnd() * 40}, 30%, ${12 + rnd() * 14}%)`);
      g.fillStyle = gr;
      g.fillRect(x, y, 150, 84);
      g.strokeStyle = 'rgba(255,255,255,.12)';
      g.lineWidth = 1;
      g.strokeRect(x, y, 150, 84);
    }
  }

  // scanline sheen
  const sh = g.createLinearGradient(0, 0, W, H);
  sh.addColorStop(0, 'rgba(255,255,255,.06)');
  sh.addColorStop(0.4, 'rgba(255,255,255,0)');
  g.fillStyle = sh;
  g.fillRect(0, 0, W, H);
  return tex(c, { repeat: [1, 1] });
}

/* ---------------- rug ---------------- */
export function rugTexture() {
  const W = 512, H = 512;
  const c = cvs(W, H), g = c.getContext('2d');
  g.fillStyle = '#241b14';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(217,178,106,.28)';
  g.lineWidth = 8;
  g.strokeRect(28, 28, W - 56, H - 56);
  g.strokeStyle = 'rgba(217,178,106,.14)';
  g.lineWidth = 2;
  g.strokeRect(48, 48, W - 96, H - 96);
  for (let i = 0; i < 2200; i++) {
    g.fillStyle = `rgba(255,225,180,${rnd() * 0.03})`;
    g.fillRect(rnd() * W, rnd() * H, 2, 2);
  }
  return tex(c, { repeat: [1, 1] });
}

/* ---------------- environment (equirect) ---------------- */
export function envTexture() {
  const W = 512, H = 256;
  const c = cvs(W, H), g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#241a12');
  grad.addColorStop(0.45, '#15100c');
  grad.addColorStop(0.55, '#2a2018');
  grad.addColorStop(1, '#0a0807');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  // warm light blobs
  const blobs = [
    [0.15, 0.30, 90, 'rgba(255,196,120,.85)'],
    [0.42, 0.25, 120, 'rgba(255,226,170,.75)'],
    [0.72, 0.32, 80, 'rgba(255,186,110,.6)'],
    [0.92, 0.28, 70, 'rgba(255,210,150,.5)'],
  ];
  for (const [x, y, r, col] of blobs) {
    const rg = g.createRadialGradient(x * W, y * H, 0, x * W, y * H, r);
    rg.addColorStop(0, col);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, W, H);
  }
  const t = new THREE.CanvasTexture(c);
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ---------------- window city bokeh ---------------- */
export function windowTexture() {
  const W = 512, H = 512;
  const c = cvs(W, H), g = c.getContext('2d');
  // night sky
  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#0a1420');
  sky.addColorStop(0.55, '#122231');
  sky.addColorStop(1, '#1b2a33');
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);
  // moon glow
  const mg = g.createRadialGradient(410, 60, 0, 410, 60, 130);
  mg.addColorStop(0, 'rgba(220,235,255,0.28)');
  mg.addColorStop(1, 'rgba(220,235,255,0)');
  g.fillStyle = mg;
  g.fillRect(0, 0, W, H);
  // city blocks: silhouettes with lit windows
  let x = -20;
  while (x < W + 40) {
    const bw = 26 + rnd() * 54;
    const bh = 120 + rnd() * 230;
    const top = H - bh;
    const shade = 12 + Math.floor(rnd() * 14);
    g.fillStyle = `rgb(${shade},${shade + 6},${shade + 12})`;
    g.fillRect(x, top, bw, bh);
    // windows grid
    const cols = Math.max(2, Math.floor((bw - 8) / 11));
    const rows = Math.max(3, Math.floor((bh - 12) / 13));
    for (let r = 0; r < rows; r++) {
      for (let cc = 0; cc < cols; cc++) {
        if (rnd() > 0.42) continue;
        const warm = rnd() > 0.35;
        g.fillStyle = warm
          ? `rgba(255,206,140,${0.35 + rnd() * 0.55})`
          : `rgba(178,214,255,${0.25 + rnd() * 0.45})`;
        g.fillRect(x + 5 + cc * 11, top + 9 + r * 13, 5, 6);
      }
    }
    x += bw + 4 + rnd() * 10;
  }
  // faint ground haze
  const haze = g.createLinearGradient(0, H - 90, 0, H);
  haze.addColorStop(0, 'rgba(255,170,110,0)');
  haze.addColorStop(1, 'rgba(255,170,110,0.16)');
  g.fillStyle = haze;
  g.fillRect(0, H - 90, W, 90);
  return tex(c, { repeat: [1, 1] });
}
