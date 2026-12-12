import * as T from 'three';
import {
  V,
  TAU,
  PI,
  group,
  moving,
  mesh,
  batch,
  ball,
  cyl,
  bar,
  tube,
  tor,
  glow,
  star,
  range,
  rand,
  cream,
  white,
  teal,
  scarlet,
  wood,
  dark,
  gold,
  lit,
  box,
} from './kit.js';
export function backdrop(canvas, day, width = innerWidth, height = innerHeight) {
  const w = (canvas.width = Math.min(width * 1.4, 2400)),
    h = (canvas.height = Math.min(height * 1.4, 1600));
  const ctx = canvas.getContext('2d');
  let seed = 246;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  const stops = day
    ? ['#2c79ce', '#61c2ef', '#ffe4af', '#857ad7']
    : ['#080e31', '#1d295e', '#573d92', '#12143b'];
  [0, 0.38, 0.76, 1].forEach((x, i) => gradient.addColorStop(x, stops[i]));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
  function aura(x, y, r, color, alpha) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'transparent');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.globalCompositeOperation = 'lighter';
  if (!day) {
    aura(w * 0.25, h * 0.42, h * 0.62, '#245cfb', 0.21);
    aura(0.83 * w, h * 0.54, 0.52 * h, '#9932ad', 0.29);
    for (let i = 0; i < 280; i++) {
      const x = random() * w;
      const y = h * (0.77 - (0.6 * x) / w + 0.11 * Math.sin((x / w) * 7) + 0.32 * (random() - 0.5));
      aura(x, y, random() * h * 0.19 + 24, random() > 0.45 ? '#8341fe' : '#16adcf', 0.025 * random());
    }
    for (let i = 0; i < 180; i++) {
      const k = i / 180;
      ctx.beginPath();
      for (let j = 0; j <= 100; j++) {
        const f = j * 0.01;
        ctx.lineTo(
          f * w,
          h * (0.38 + 0.19 * Math.sin(f * 4.5 + 0.8 * k) - 0.35 * k + 0.08 * Math.sin(f * 8 + 1.4 * k)),
        );
      }
      ctx.globalAlpha = 0.012 * Math.sin(k * PI);
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = i < 65 ? '#52f4e6' : '#824bff';
      ctx.stroke();
    }
  }
  for (let i = 0; i < (w * h) / (day ? 11000 : 1130); i++) {
    const x = random() * w,
      y = random() * h,
      r = 0.38 + random() ** 8 * 1.26;
    ctx.globalAlpha = 0.22 + random() * 0.74;
    ctx.fillStyle = i % 5 ? '#fbf7ff' : '#94d7ff';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    if (i % 39 === 0) {
      aura(x, y, 14, '#839dff', 0.46);
      ctx.globalAlpha = 0.82;
      ctx.beginPath();
      ctx.moveTo(x, y - 7);
      ctx.lineTo(x + 1, y - 1);
      ctx.lineTo(x + 5, y);
      ctx.lineTo(x + 1, y + 1);
      ctx.lineTo(x, y + 7);
      ctx.lineTo(x - 1, y + 1);
      ctx.lineTo(x - 5, y);
      ctx.lineTo(x - 1, y - 1);
      ctx.fill();
    }
  }
  const px = w * (w > h ? 0.838 : 0.846),
    py = 0.183 * h,
    r = Math.min(w * 0.041, h * 0.048);
  aura(px, py, r * 3.9, '#ffb84c', 0.23);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff1b2';
  ctx.beginPath();
  if (day) ctx.arc(px, py, r, 0, TAU);
  else {
    ctx.arc(px, py, r, -0.33, 4.22);
    ctx.bezierCurveTo(
      px - r * 0.74,
      py + 0.05 * r,
      px + 0.2 * r,
      py + 0.54 * r,
      px + 0.944 * r,
      py - 0.33 * r,
    );
  }
  ctx.fill();
}

export function whale(scene, update) {
  const root = group(scene),
    g = group(root);
  const blue = '#307ccc',
    pale = '#afebff',
    ink = '#1c2045';
  const points = [
    [-1.72, 0.093, 0.21],
    [-1.38, 0.18, 0.02],
    [-1.13, 0.32, -0.045],
    [-0.71, 0.525, 0],
    [-0.27, 0.689, 0.026],
    [0.22, 0.74, 0.045],
    [0.65, 0.673, 0.06],
    [0.98, 0.51, 0.052],
    [1.15, 0.29, 0.01],
    [1.2, 0.015, -0.012],
  ];
  const geom = new T.BufferGeometry(),
    positions = [],
    colors = [],
    indices = [];
  for (let i = 0; i < points.length; i++) {
    const [x, r, h] = points[i];
    for (let j = 0; j <= 36; j++) {
      const a = (j * TAU) / 36;
      positions.push(x, h + r * Math.cos(a), r * 0.87 * Math.sin(a));
      const col = new T.Color(Math.cos(a) < -0.37 ? cream : Math.cos(a) < -0.3 ? pale : blue);
      colors.push(col.r, col.g, col.b);
      if (i && j) {
        const k = i * 37 + j;
        indices.push(k - 38, k - 37, k, k - 38, k, k - 1);
      }
    }
  }
  geom.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geom.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  mesh(g, geom, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }));
  const tail = moving(group(g, -1.57, 0.135, 0)),
    wings = [];
  for (const d of [-1, 1]) {
    const paddle = ball(tail, blue, -0.3, 0.1, d * 0.34, 0.26, 0.105, 0.51);
    paddle.rotation.y = -d * 0.73;
    paddle.rotation.z = -0.34;
    const wing = moving(group(g, -0.37, -0.105, d * 0.45));
    const fin = ball(wing, blue, -0.3, -0.14, d * 0.29, 0.51, 0.12, 0.235);
    fin.rotation.y = d * 0.65;
    fin.rotation.z = 0.34;
    wings.push(wing);
    ball(g, ink, 0.617, 0.07, d * 0.588, 0.097, 0.112, 0.061);
    ball(g, white, 0.644, 0.108, d * 0.641, 0.035);
    ball(g, '#ff839c', 0.52, -0.107, d * 0.596, 0.131, 0.052, 0.03);
    for (let i = 0; i < 3; i++)
      ball(g, pale, -0.78 - 0.13 * i, 0.12 + 0.15 * (i % 2), d * (0.43 - 0.067 * i), 0.063 - i * 0.009);
    tube(
      g,
      ink,
      [
        [0.8, -0.149, d * 0.477],
        [1.025, -0.2, d * 0.344],
        [1.156, -0.185, d * 0.134],
        [1.16, -0.181, 0],
      ],
      0.016,
      8,
    );
  }
  tor(g, scarlet, -0.535, 0.007, 0, 0.57, 0.09).rotation.y = PI / 2;
  tor(g, gold, -0.445, 0.007, 0, 0.606, 0.027).rotation.y = PI / 2;
  star(g, -0.5, -0.095, 0.607, 0.152);
  // A tiny cat navigator with a flying scarf.
  const cat = group(g, -0.04, 0.76, 0);
  ball(cat, '#ffaf52', 0, 0.128, 0, 0.29, 0.34, 0.26);
  ball(cat, cream, 0.023, 0.45, 0, 0.36, 0.305, 0.35);
  for (const d of [-1, 1]) {
    cyl(cat, '#ffb454', -0.017, 0.728, 0.206 * d, 0.019, 0.148, 0.243, 6);
    ball(cat, ink, 0.293, 0.456, d * 0.171, 0.037, 0.054, 0.046);
    ball(cat, '#ff987a', 0.24, 0.377, d * 0.218, 0.059, 0.028, 0.047);
  }
  ball(cat, dark, 0.384, 0.411, 0, 0.032);
  tor(cat, scarlet, 0, 0.22, 0, 0.272, 0.049, true);
  tube(
    cat,
    scarlet,
    [
      [-0.21, 0.25, 0.11],
      [-0.55, 0.31, 0.15],
      [-0.78, 0.18, 0.09],
      [-1.12, 0.315, 0],
    ],
    0.069,
  );
  batch(g);
  batch(tail);
  update.push((t) => {
    tail.rotation.z = 0.4 * Math.sin(t * 2.5);
    wings.forEach((o, i) => (o.rotation.x = (i ? 1 : -1) * (0.18 + 0.32 * Math.sin(t * 2.5 - 0.63))));
    g.rotation.z = 0.085 * Math.sin(t * 2.5);
    g.position.y = 0.09 * Math.sin(t * 2.5);
  });
  return root;
}
export function balloon(g, update) {
  const body = group(g);
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    const skin = mesh(
      body,
      new T.SphereGeometry(1, 5, 16, a, PI / 6, 0, PI * 0.864),
      i % 2 ? cream : '#ff633e',
    );
    skin.scale.set(0.86, 1, 0.86);
    if (i % 3 === 0)
      bar(
        body,
        wood,
        [0.5 * Math.sin(a), -0.69, 0.5 * Math.cos(a)],
        [0.2 * Math.sin(a), -1.42, 0.2 * Math.cos(a)],
        0.017,
      );
  }
  cyl(body, gold, 0, -0.89, 0, 0.4, 0.297, 0.16, 16);
  cyl(body, wood, 0, -1.51, 0, 0.28, 0.2, 0.31, 8);
  cyl(body, brassColor, 0, -1.36, 0, 0.286, 0.286, 0.09, 8);
  ball(body, lit, 0, -1.18, 0, 0.11, 0.18, 0.11);
  glow(body, 0, -1.18, 0, 0.88);
  batch(body);
  update.push((t) => {
    body.position.y = 0.22 * Math.sin(t * 0.76);
    body.rotation.z = 0.06 * Math.sin(t * 0.75);
    body.rotation.y = t * 0.12;
  });
  return body;
}
const brassColor = '#f8c26c';
export function skyLife(scene, update) {
  const flocks = [];
  for (let i = 0; i < 9; i++) {
    const g = group(scene),
      a = i * 2.4,
      r = range(7, 10.5);
    g.position.set(Math.sin(a) * r, range(-3.1, 2.37), Math.cos(a) * r);
    for (let j = 0; j < 6; j++) {
      const s = range(0.21, 0.59);
      ball(g, '#eadffd', j * 0.35, range(-0.05, 0.16), range(-0.2, 0.2), s * 1.44, s * 0.79, s);
    }
    batch(g);
    flocks.push(g);
  }
  update.push((t) =>
    flocks.forEach((g, i) => {
      g.rotation.y = 0.036 * t + i * 0.52;
      g.position.x = Math.sin(2.4 * i + t * 0.018) * (8.8 + (i % 3));
      g.position.z = Math.cos(2.4 * i + t * 0.018) * (8.8 + (i % 3));
      g.position.y = 0.72 * Math.sin(i * 17.4) + (i % 3) - 0.48;
    }),
  );
  for (let i = 0; i < 7; i++) {
    const bird = group(scene),
      wings = [];
    for (const d of [-1, 1]) {
      const wing = group(bird);
      tube(
        wing,
        white,
        [
          [0, 0, 0],
          [d * 0.136, 0.082, 0],
          [d * 0.263, 0.031, 0],
        ],
        0.023,
        5,
      );
      wings.push(wing);
    }
    update.push((t) => {
      const a = t * 0.21 + 0.35 + i * 0.093;
      bird.position.set(
        6.4 * Math.sin(a),
        4.08 + 0.39 * Math.sin(t * 1.3 + i * 0.89) + 0.18 * (i % 3),
        6.4 * Math.cos(a),
      );
      bird.rotation.y = a;
      wings[0].rotation.z = 0.34 * Math.sin(5 * t + i);
      wings[1].rotation.z = -wings[0].rotation.z;
    });
  }
}
