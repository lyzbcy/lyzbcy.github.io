import * as T from 'three';
import {
  V,
  PI,
  TAU,
  group,
  mesh,
  box,
  cyl,
  tor,
  ball,
  bar,
  tube,
  poly,
  glow,
  moving,
  batch,
  range,
  pick,
  rand,
  wood,
  dark,
  cream,
  teal,
  scarlet,
  gold,
  lit,
  white,
  star,
} from './kit.js';
import { ground, landAt, place } from './sea.js';

const brass = '#e99538',
  mint = '#50dfcb',
  slate = '#324878';
const windowPane = (g, x, y, z, w, h) => {
  box(g, dark, x, y, z, w + 0.09, h + 0.09, 0.07, 0.025);
  box(g, lit, x, y, z + 0.041, w, h, 0.05);
  box(g, wood, x, y, z + 0.08, 0.028, h, 0.03);
  box(g, wood, x, y + 0.06, z + 0.08, w, 0.035, 0.03);
  box(g, cream, x, y - h / 2 - 0.07, z + 0.055, w + 0.17, 0.07, 0.15);
};
function lamp(g, x, y, z) {
  cyl(g, wood, x, y + 0.4, z, 0.03, 0.055, 0.83, 8);
  cyl(g, dark, x, y + 0.84, z, 0.13, 0.09, 0.08, 8);
  ball(g, lit, x, y + 1, z, 0.102, 0.16, 0.102);
  cyl(g, teal, x, y + 1.22, z, 0.025, 0.18, 0.16, 8);
  glow(g, x, y + 1, z, 0.84);
}
function pennant(g, x, y, z, size, col) {
  bar(g, wood, [x, y, z], [x, y + size, z], 0.025);
  const f = poly(g, col, [
    [0, 0],
    [size * 0.61, -size * 0.18],
    [0, -size * 0.36],
  ]);
  f.position.set(x, y + size, z);
  ball(g, lit, x, y + size + 0.035, z, 0.046);
}
function lighthouse(g, update) {
  cyl(g, '#685369', 0, -0.12, 0, 0.91, 1.07, 0.46, 12);
  cyl(g, cream, 0, 0.17, 0, 0.78, 0.9, 0.32, 16);
  for (let i = 0; i < 5; i++) {
    const r = 0.705 - 0.055 * i;
    cyl(g, i % 2 ? scarlet : cream, 0, 0.64 + i * 0.59, 0, r - 0.055, r, 0.595, 24);
    const panel = group(g, 0, 0.64 + i * 0.59, 0);
    panel.rotation.y = i % 2 ? -0.62 : 0.25;
    if (i === 0) {
      box(panel, teal, 0, -0.03, 0.68, 0.39, 0.66, 0.09, 0.04);
      ball(panel, teal, 0, 0.265, 0.68, 0.197, 0.175, 0.044);
      ball(panel, lit, 0, 0.15, 0.73, 0.1, 0.1, 0.018);
      ball(panel, gold, 0.12, -0.1, 0.74, 0.026);
    } else {
      ball(panel, dark, 0, 0, r, 0.11, 0.15, 0.036);
      ball(panel, lit, 0, 0, r + 0.025, 0.08, 0.12, 0.026);
    }
  }
  cyl(g, slate, 0, 3.36, 0, 0.85, 0.54, 0.24, 24);
  cyl(g, cream, 0, 3.53, 0, 0.85, 0.85, 0.11, 24);
  tor(g, brass, 0, 3.84, 0, 0.785, 0.028, true);
  for (let i = 0; i < 16; i++) {
    const a = (TAU * i) / 16;
    cyl(g, dark, 0.78 * Math.cos(a), 3.705, 0.78 * Math.sin(a), 0.019, 0.019, 0.27, 6);
  }
  cyl(g, teal, 0, 3.68, 0, 0.49, 0.51, 0.22, 16);
  cyl(g, white, 0, 4.11, 0, 0.437, 0.437, 0.68, 16);
  for (let i = 0; i < 8; i++) {
    const a = (TAU * i) / 8;
    cyl(g, '#933f31', 0.448 * Math.cos(a), 4.12, 0.448 * Math.sin(a), 0.037, 0.037, 0.71, 6);
  }
  tor(g, brass, 0, 4.44, 0, 0.47, 0.045, true);
  cyl(g, '#8f2932', 0, 4.51, 0, 0.66, 0.67, 0.095, 24);
  cyl(g, scarlet, 0, 4.81, 0, 0.095, 0.71, 0.53, 20);
  ball(g, gold, 0, 5.12, 0, 0.109);
  pennant(g, 0, 5.15, 0, 0.72, '#ff5b3b');
  const lantern = glow(g, 0, 4.14, 0.14, 3.15, '#ffa13a', 0.92);
  const pivot = moving(group(g, 0, 4.12, 0));
  const geo = new T.CylinderGeometry(0.19, 1.15, 6.9, 32, 1, true);
  const beam = mesh(
    pivot,
    geo,
    new T.ShaderMaterial({
      vertexShader:
        'varying vec2 uvv;void main(){uvv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 uvv;void main(){gl_FragColor=vec4(1.,.72,.32,.19*pow(uvv.y,1.7));}',
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
    }),
    3.45,
    0,
    0,
  );
  beam.castShadow = false;
  beam.rotation.z = PI / 2;
  update.push((t) => {
    pivot.rotation.y = 0.62 * t + 0.24;
    lantern.material.opacity = 0.85 + 0.12 * Math.sin(3 * t);
  });
  lamp(g, -0.8, 0.13, 0.67);
  for (let i = 0; i < 4; i++) box(g, wood, 0.15, 0.15 - i * 0.12, 0.82 + i * 0.15, 0.74, 0.12, 0.21);
}
function roof(g, w, d, h, y, c) {
  poly(
    g,
    cream,
    [
      [-w / 2, 0],
      [w / 2, 0],
      [0, h],
    ],
    -d / 2,
    d,
  ).position.y = y;
  const len = Math.hypot(w / 2, h);
  for (const side of [-1, 1]) {
    const panel = group(g, (side * w) / 4, y + h / 2, 0);
    panel.rotation.z = -side * Math.atan2(h, w / 2);
    box(panel, c, 0, 0, 0, len + 0.35, 0.15, d + 0.32, 0.055);
    for (let i = 0; i < 4; i++)
      box(panel, c, side * (len + 0.18) * (i / 4 - 0.33), 0.079, 0, 0.059, 0.06, d + 0.29);
    for (const e of [-1, 1]) box(panel, cream, 0, 0, e * (d / 2 + 0.165), len + 0.32, 0.125, 0.035);
  }
  bar(g, wood, [0, y + h + 0.04, -d * 0.61], [0, y + h + 0.04, d * 0.61], 0.071);
}
function cottage(g, c = scarlet) {
  box(g, wood, 0, -0.06, 0, 1.96, 0.36, 1.52);
  box(g, cream, 0, 0.61, 0, 1.8, 1.27, 1.42, 0.045);
  for (const i of [-1, 1]) {
    box(g, wood, i * 0.86, 0.59, 0.696, 0.089, 1.22, 0.089);
    windowPane(g, i * 0.56, 0.66, 0.72, 0.32, 0.39);
    const side = group(g, i * 0.91, 0.63, 0);
    side.rotation.y = (i * PI) / 2;
    windowPane(side, 0, 0, 0, 0.47, 0.42);
  }
  box(g, teal, 0, 0.43, 0.75, 0.47, 0.9, 0.08, 0.03);
  windowPane(g, 0, 0.62, 0.8, 0.24, 0.23);
  box(g, wood, 0, 0.07, 0.89, 0.7, 0.11, 0.25);
  roof(g, 1.84, 1.49, 0.88, 1.21, c);
  ball(g, lit, 0, 1.505, 0.769, 0.162, 0.162, 0.028);
  tor(g, wood, 0, 1.505, 0.79, 0.158, 0.037);
  box(g, '#bb5343', -0.57, 1.81, -0.25, 0.29, 0.81, 0.28);
  box(g, cream, -0.57, 2.2, -0.25, 0.36, 0.12, 0.35);
  glow(g, 0.52, 0.66, 0.92, 0.95, '#ffac4f', 0.43);
}
function post(g, update) {
  cottage(g, '#e4494e');
  const sign = group(g, 0, 1.28, 1.02);
  box(sign, scarlet, 0, 0, 0, 0.63, 0.4, 0.16, 0.04);
  tube(
    sign,
    cream,
    [
      [-0.25, 0.12, 0.09],
      [0, -0.04, 0.09],
      [0.25, 0.12, 0.09],
    ],
    0.018,
  );
  box(g, wood, 1.18, 0.3, 0.91, 0.08, 0.78, 0.08);
  box(g, scarlet, 1.18, 0.79, 0.91, 0.38, 0.42, 0.36, 0.05);
  box(g, dark, 1.18, 0.88, 1.11, 0.23, 0.045, 0.02);
  const smoke = moving(group(g, -0.57, 2.24, -0.25));
  for (let i = 0; i < 4; i++) {
    const o = ball(smoke, '#ffded6', 0, 0, 0, 0.116, 0.11, 0.12, true);
    update.push((t) => {
      const a = (t * 0.37 + i / 4) % 1;
      o.position.set(-a * a * 0.59, a * 1.12, 0.02);
      o.scale.setScalar(0.17 * Math.sin(PI * a));
    });
  }
}
function workshop(g, update) {
  cyl(g, wood, 0, 0.02, 0, 1.04, 1.13, 0.27, 12);
  cyl(g, cream, 0, 0.69, 0, 0.94, 0.99, 1.17, 16);
  for (let i = 0; i < 10; i++) {
    const f = group(g);
    f.rotation.y = (i * TAU) / 10;
    windowPane(f, 0, 0.73, 0.973, 0.27, 0.42);
    box(f, brass, 0.277, 0.73, 0.93, 0.058, 1.2, 0.098);
  }
  cyl(g, teal, 0, 1.31, 0, 1.085, 1.01, 0.23, 20);
  tor(g, gold, 0, 1.43, 0, 1.025, 0.054, true);
  const dome = moving(group(g, 0, 1.43, 0));
  mesh(dome, new T.SphereGeometry(0.99, 24, 10, 0, TAU, 0, PI / 2), slate);
  for (let i = 0; i < 10; i++) {
    const a = group(dome);
    a.rotation.y = (i * TAU) / 10;
    const arc = Array.from({ length: 9 }, (_, k) => [0, Math.sin((k * PI) / 16), Math.cos((k * PI) / 16)]);
    tube(a, brass, arc, 0.022);
  }
  const scope = group(dome, 0, 0.2, 0);
  scope.rotation.x = 1.08;
  cyl(scope, teal, 0, 1.05, 0, 0.27, 0.23, 1.74, 16);
  for (const i of [0.91, 1.45, 1.89]) cyl(scope, gold, 0, i, 0, 0.31, 0.31, 0.11);
  cyl(scope, '!#79fbfd', 0, 1.954, 0, 0.237, 0.237, 0.028);
  glow(scope, 0, 2, 0, 1.1, '#4dffed', 0.5);
  batch(dome);
  update.push((t) => (dome.rotation.y = 0.53 + 0.39 * Math.sin(t * 0.38)));
  const base = group(g, -0.75, 0.2, 0.7);
  base.rotation.y = -0.67;
  box(base, teal, 0, 0.23, 0, 0.48, 0.87, 0.11);
  star(base, 0, 0.78, 0.085, 0.21);
}
function noodles(g, update) {
  box(g, wood, 0, 0.02, 0, 2.02, 0.29, 1.48);
  box(g, '#ba4b32', 0, 0.75, 0, 1.92, 1.36, 1.3, 0.06);
  box(g, '!#ffbc54', 0, 0.88, 0.66, 1.65, 0.79, 0.04);
  box(g, dark, 0, 0.51, 0.78, 2.06, 0.105, 0.45);
  for (const i of [-1, 1]) {
    box(g, wood, i * 0.93, 0.72, 0.73, 0.11, 1.46, 0.12);
    ball(g, '!#ff6233', i * 0.92, 1.05, 0.97, 0.139, 0.213, 0.14);
    glow(g, i * 0.92, 1.05, 1.015, 0.84, '#ff712c');
    cyl(g, wood, i * 0.92, 0.825, 0.97, 0.09, 0.09, 0.046);
  }
  for (let i = -2; i <= 2; i++) {
    box(g, teal, i * 0.302, 1.13, 0.85, 0.29, 0.4, 0.04);
    ball(g, cream, i * 0.302, 1.07, 0.88, 0.066, 0.068, 0.014);
  }
  for (let i = -1; i <= 1; i++) {
    cyl(g, wood, 0.5 * i, 0.2, 1.12, 0.066, 0.093, 0.52, 8);
    cyl(g, scarlet, 0.5 * i, 0.44, 1.12, 0.18, 0.18, 0.095);
  }
  box(g, slate, 0, 1.51, 0, 2.4, 0.22, 1.92, 0.09);
  for (let i = -7; i <= 7; i++) bar(g, teal, [i * 0.16, 1.62, -0.97], [i * 0.16, 1.62, 0.97], 0.071);
  cyl(g, cream, 0, 1.99, 0, 0.62, 0.3, 0.59, 24);
  tor(g, scarlet, 0, 2.25, 0, 0.607, 0.054, true);
  cyl(g, '#f69926', 0, 2.29, 0, 0.575, 0.575, 0.031);
  ball(g, cream, -0.11, 2.33, 0.18, 0.21, 0.05, 0.19);
  ball(g, gold, -0.11, 2.38, 0.18, 0.1, 0.03, 0.1);
  for (let i = 0; i < 2; i++) bar(g, wood, [0.1 + i * 0.14, 2.22, 0], [0.6 + i * 0.25, 3.02, -0.14], 0.025);
  for (let i = 0; i < 2; i++) {
    const steam = moving(
      tube(
        g,
        '!#ffebca',
        [
          [0, 0, 0],
          [0.07, 0.15, 0],
          [0, 0.3, 0],
          [0.06, 0.42, 0],
        ],
        0.023,
      ),
    );
    update.push((t) => steam.position.set(-0.32 + i * 0.25, 2.44 + 0.06 * Math.sin(3 * t + i), 0));
  }
}
function mill(g, update) {
  cyl(g, cream, 0, 0.85, 0, 0.52, 0.87, 2.1, 12);
  cyl(g, scarlet, 0, 2.21, 0, 0.026, 0.81, 0.79, 12);
  box(g, wood, 0, 0.44, 0.78, 0.42, 0.9, 0.12);
  windowPane(g, 0, 1.08, 0.71, 0.24, 0.21);
  const blades = moving(group(g, 0, 1.97, 0.84));
  for (let i = 0; i < 4; i++) {
    const wing = group(blades);
    wing.rotation.z = (i * PI) / 2;
    box(wing, wood, 0, 0.92, 0, 0.074, 1.96, 0.064);
    box(wing, cream, 0.19, 1.26, 0, 0.29, 1.25, 0.046);
    for (let j = 0; j < 5; j++) box(wing, wood, 0.19, 0.64 + j * 0.291, 0.03, 0.32, 0.026, 0.049);
  }
  ball(blades, brass, 0, 0, 0.04, 0.178);
  batch(blades);
  update.push((t) => (blades.rotation.z = t * 0.57));
}
function tree(g, h, blossom = false) {
  g.scale.setScalar(h);
  cyl(g, wood, 0, 0.3, 0, 0.046, 0.086, 0.75, 6);
  if (blossom) {
    const tint = pick(['#ff9992', '#ff7899', '#ffb494']);
    for (let i = 0; i < 6; i++) {
      const a = (TAU * i) / 5;
      ball(
        g,
        i % 2 ? tint : '#ffb3ae',
        i === 5 ? 0 : 0.29 * Math.cos(a),
        i === 5 ? 0.95 : 0.7,
        i === 5 ? 0 : 0.25 * Math.sin(a),
        0.36,
        0.32,
        0.35,
        true,
      );
    }
  } else {
    const c = pick([
      ['#095771', '#0a908c', '#2db69b'],
      ['#184566', '#2e7484', '#54c49a'],
      ['#164069', '#147a79', '#15977c'],
    ]);
    for (let i = 0; i < 3; i++) cyl(g, c[i], 0, 0.46 + i * 0.252, 0, 0.012, 0.369 - i * 0.055, 0.61, 8);
  }
}
function boat(g, update) {
  const boat = moving(group(g));
  boat.rotation.x = -0.84;
  ball(boat, scarlet, 0, 0.07, 0, 0.83, 0.23, 0.36);
  ball(boat, cream, 0, 0.19, 0, 0.788, 0.1, 0.326);
  box(boat, wood, 0, 0.29, 0, 1.15, 0.07, 0.45);
  bar(boat, wood, [0, 0.25, 0], [0, 1.8, 0], 0.032);
  poly(
    boat,
    cream,
    [
      [0.05, 0.44],
      [0.05, 1.63],
      [0.69, 0.44],
    ],
    0,
  );
  poly(
    boat,
    '#ff6944',
    [
      [-0.05, 0.43],
      [-0.12, 1.49],
      [-0.67, 0.43],
    ],
    0,
  );
  poly(
    boat,
    scarlet,
    [
      [0.05, 0.7],
      [0.05, 0.87],
      [0.465, 0.87],
      [0.557, 0.7],
    ],
    0.033,
  );
  pennant(boat, 0, 1.61, 0, 0.47, gold);
  for (const x of [-0.4, 0, 0.4]) ball(boat, dark, x, 0.108, 0.338, 0.054, 0.052, 0.021);
  batch(boat);
  for (let i = 0; i < 3; i++) {
    const r = tor(g, '!#a8f6ec', 0, 0.034, 0, 0.93 + i * 0.17, 0.012, true);
    r.scale.y = 0.58;
  }
  update.push((t) => {
    boat.rotation.z = 0.075 * Math.sin(t * 1.6);
    boat.position.y = 0.042 * Math.cos(t * 1.6);
  });
}
export const sites = [
  { id: 'books', title: '灯塔书屋', u: -0.4, v: -0.68, y: 4.17, s: 0.876, turn: 0, build: lighthouse },
  { id: 'tools', title: '软件工坊', u: 2.67, v: 0.75, y: 1.6, s: 0.97, turn: 0.14, build: workshop },
  { id: 'mail', title: '星星邮局', u: -2.65, v: 1.5, y: 1.53, s: 1, turn: 0.29, build: post },
  { id: 'food', title: '深夜面馆', u: 1.58, v: 3.32, y: 1.03, s: 0.78, turn: -0.23, build: noodles },
  { id: 'camp', title: '风车营地', u: -0.85, v: -5.22, y: 1.91, s: 1.06, turn: PI, build: mill },
];
export function village(scene, update) {
  const land = group(scene);
  sites.forEach((site) => {
    const base = ground(land, site.u, site.v);
    const house = group(base);
    house.scale.setScalar(site.s);
    house.rotation.y = site.turn;
    site.build(house, update);
    site.pin = base.localToWorld(V(0, site.y * site.s, 0));
    site.aim = base.localToWorld(V(0, site.id === 'books' ? 2.25 : site.id === 'camp' ? 1.82 : 1, 0));
  });
  for (const [u, v, turn, scale, c] of [
    [-2.32, -2.11, -1, 0.7, teal],
    [2.31, -2.24, 1.6, 0.7, scarlet],
    [4.78, -2.24, 1.9, 0.7, scarlet],
    [-5.38, -1.73, -1.75, 0.75, slate],
  ]) {
    const base = ground(land, u, v);
    const cabin = group(base);
    cabin.rotation.y = turn;
    cabin.scale.setScalar(scale);
    cottage(cabin, c);
  }
  for (const [u, v] of [
    [-1.37, 2.25],
    [-0.52, 3.1],
    [1.49, 1.46],
    [3.53, 1.89],
    [-3.11, 2.62],
    [-1.72, -4.67],
    [0.9, -4.74],
  ]) {
    lamp(ground(land, u, v), 0, 0, 0);
  }
  const path = (a, b, c, d, n) => {
    for (let i = 0; i < n; i++) {
      const f = i / n,
        base = ground(land, a + (c - a) * f, b + (d - b) * f);
      ball(base, pick(['#ffdfa7', '#e4b374', '#ffcd8b']), 0, 0.014, 0, 0.24, 0.052, 0.17, true);
    }
  };
  path(-0.33, 0.57, -0.46, 4.32, 19);
  path(-1.94, 2.14, 2.26, 1.73, 21);
  for (const [a, b] of [
    [
      [-3.14, 2.49],
      [-0.57, 3.2],
    ],
    [
      [-0.57, 3.2],
      [1.49, 1.49],
    ],
    [
      [1.5, 1.47],
      [3.55, 1.85],
    ],
  ]) {
    const A = V(...place(land, ...a, 1.22)),
      B = V(...place(land, ...b, 1.22));
    const points = [];
    for (let i = 0; i <= 10; i++) {
      const f = i / 10,
        p = A.clone().lerp(B, f);
      p.y -= 0.28 * Math.sin(f * PI);
      points.push(p.toArray());
      if (i % 2) ball(land, i === 5 ? '!#ff9161' : lit, p.x, p.y - 0.04, p.z, 0.051, 0.073, 0.051);
    }
    tube(land, dark, points, 0.014);
  }
  const jetty = ground(land, -0.57, 4.27, 0.1, true);
  for (let i = 0; i < 11; i++)
    box(jetty, i % 2 ? wood : '#c97842', 0, 0.045, i * 0.16 - 0.39, 0.73, 0.087, 0.148);
  for (const z of [-0.31, 0.4, 1.17])
    for (const x of [-0.32, 0.32]) cyl(jetty, wood, x, -0.06, z, 0.047, 0.058, 0.64, 8);
  lamp(jetty, -0.33, 0.11, 1.21);
  for (const [u, v, f] of [
    [-1.68, 5.89, 1.05],
    [4.86, 4.05, 0.56],
    [2.71, -5.9, 0.68],
    [-4.41, 6.28, 0.42],
  ]) {
    const skiff = ground(land, u, v, 0.01, true);
    skiff.scale.setScalar(f);
    boat(skiff, update);
  }
  for (const [u, v, h] of [
    [-4.1, 0.28, 1.86],
    [-3.22, -0.34, 1.53],
    [-1.9, 0.93, 1.32],
    [3.72, -0.42, 1.92],
    [1.29, -1.08, 1.6],
    [-1.53, 3.51, 1.06],
    [-3.1, 3.35, 1.31],
    [3.54, 3.23, 1.17],
    [-0.26, -5.98, 1.35],
    [2.4, -8.4, 1.42],
  ])
    tree(ground(land, u, v), h, rand() < 0.35);
  for (let i = 0; i < 600; i++) {
    const u = range(-6.8, 6.8),
      v = range(-6.95, 5.39),
      s = landAt(u, v);
    if (
      s < -0.095 ||
      sites.some((p) => Math.hypot(p.u - u, p.v - v) < 1.36) ||
      (v > 0 && (Math.abs(u + 0.44) < 0.61 || Math.abs(v - 2) < 0.39))
    )
      continue;
    if (s > 0.1 && rand() < 0.38 && (v < -0.34 || Math.abs(u) > 3.5)) {
      tree(ground(land, u, v), range(0.54, 1.43), rand() < 0.12);
    } else {
      const r = range(0.09, 0.3),
        g = ground(land, u, v);
      ball(
        g,
        s < 0.09
          ? pick(['#847896', '#b4b4bd', '#7c88a4'])
          : pick(['#4ba461', '#bcdb48', '#eb9251', '#5cb64e', '#6fb944']),
        0,
        0,
        0,
        r,
        r * range(0.55, 1.3),
        r * 0.84,
        true,
      );
      if (s > 0.16 && i % 3 === 0) ball(g, pick([lit, cream, '#ff526a']), 0, r, 0, 0.057, 0.065, 0.057, true);
    }
  }
  batch(land);
}
