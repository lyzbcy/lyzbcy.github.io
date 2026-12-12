import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const up = V(0, 1, 0),
  PI = Math.PI,
  TAU = PI * 2;
let seed = 28473;
export const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
export const range = (a, b) => a + rand() * (b - a);
export const pick = (arr) => arr[Math.floor(rand() * arr.length)];
export function add(g, o, x = 0, y = 0, z = 0) {
  g.add(o);
  o.position.set(x, y, z);
  return o;
}
export const group = (g, ...p) => add(g, new T.Group(), ...p);
const palette = new Map();
function mat(color) {
  if (color.isMaterial) return color;
  if (!palette.has(color)) {
    const lit = typeof color === 'string' && color.startsWith('!');
    palette.set(
      color,
      lit
        ? new T.MeshBasicMaterial({ color: color.slice(1) })
        : new T.MeshStandardMaterial({ color, roughness: 0.82 }),
    );
  }
  return palette.get(color);
}
export function mesh(g, geo, c, ...p) {
  const m = add(g, new T.Mesh(geo, mat(c)), ...p);
  m.castShadow = m.receiveShadow = !m.material.isMeshBasicMaterial;
  return m;
}
const cube = new T.BoxGeometry(),
  stone = new T.DodecahedronGeometry(1, 0),
  soft = new T.SphereGeometry(1, 16, 10);
export function box(g, c, x, y, z, w, h, d, r = 0) {
  const m = mesh(g, r ? new RoundedBoxGeometry(w, h, d, 1, r) : cube, c, x, y, z);
  if (!r) m.scale.set(w, h, d);
  return m;
}
export function ball(g, c, x, y, z, w, h = w, d = w, rough = false) {
  const m = mesh(g, rough ? stone : soft, c, x, y, z);
  m.scale.set(w, h, d);
  return m;
}
export function cyl(g, c, x, y, z, top, bottom, h, n = 16) {
  return mesh(g, new T.CylinderGeometry(top, bottom, h, n), c, x, y, z);
}
export function tor(g, c, x, y, z, r, w, flat = false, n = 32) {
  const a = mesh(g, new T.TorusGeometry(r, w, 6, n), c, x, y, z);
  if (flat) a.rotation.x = PI / 2;
  return a;
}
export function bar(g, c, a, b, r = 0.03, rEnd = r, n = 8) {
  const p = V(...a),
    q = V(...b),
    v = q.clone().sub(p);
  const m = cyl(g, c, ...p.lerp(q, 0.5).toArray(), rEnd, r, v.length(), n);
  m.quaternion.setFromUnitVectors(up, v.normalize());
  return m;
}
export function tube(g, c, points, r = 0.025, n = 14) {
  return mesh(g, new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => V(...p))), n, r, 6), c);
}
export function poly(g, c, xy, z = 0, depth = 0.03) {
  const shape = new T.Shape(xy.map((p) => new T.Vector2(...p)));
  shape.closePath();
  return mesh(g, new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false }), c, 0, 0, z);
}
const solids = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 });
const lights = new T.MeshBasicMaterial({ vertexColors: true });
// Batch rigid pieces in their parent's coordinates. Animated pivots stay independent.
export function batch(g) {
  g.updateWorldMatrix(true, true);
  const inverse = g.matrixWorld.clone().invert();
  const chunks = [[], []],
    remove = [];
  g.traverse((o) => {
    if (
      !o.isMesh ||
      o.material.vertexColors ||
      o.material.map ||
      o.material.transparent ||
      o.material.isShaderMaterial
    )
      return;
    for (let a = o; a !== g; a = a.parent) if (a.userData.moving) return;
    const geom = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    geom.deleteAttribute('uv');
    geom.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, o.matrixWorld));
    const count = geom.attributes.position.count;
    const color = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) o.material.color.toArray(color, i * 3);
    geom.setAttribute('color', new T.BufferAttribute(color, 3));
    chunks[o.material.isMeshBasicMaterial ? 1 : 0].push(geom);
    remove.push(o);
  });
  for (const o of remove) o.removeFromParent();
  chunks.forEach((arr, i) => {
    if (!arr.length) return;
    const m = mesh(g, mergeGeometries(arr), i ? lights : solids);
    m.castShadow = m.receiveShadow = !i;
    arr.forEach((geo) => geo.dispose());
  });
  return g;
}
export function moving(o) {
  o.userData.moving = true;
  return o;
}
const canvas = document.createElement('canvas');
canvas.width = canvas.height = 128;
const ctx = canvas.getContext('2d'),
  grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
for (const [t, a] of [
  [0, 1],
  [0.14, 0.76],
  [0.36, 0.35],
  [0.64, 0.09],
  [1, 0],
])
  grad.addColorStop(t, 'rgba(255,255,255,' + a + ')');
ctx.fillStyle = grad;
ctx.fillRect(0, 0, 128, 128);
const halo = new T.CanvasTexture(canvas);
export function glow(g, x, y, z, w, c = '#ffac56', opacity = 0.6) {
  const sprite = add(
    g,
    new T.Sprite(
      new T.SpriteMaterial({
        map: halo,
        color: c,
        transparent: true,
        opacity,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    ),
    x,
    y,
    z,
  );
  sprite.scale.set(w, w, 1);
  return sprite;
}
export const wood = '#914636',
  dark = '#462940',
  cream = '#fff0c8',
  scarlet = '#f44d39',
  teal = '#196982',
  gold = '#ffac35',
  lit = '!#ffdf81',
  white = '!#fff9d8';
export function star(g, x, y, z, r, c = lit) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * PI) / 5,
      d = r * (i % 2 ? 0.49 : 1);
    pts.push([d * Math.sin(a), d * Math.cos(a)]);
  }
  const m = poly(g, c, pts, -r * 0.1, 0.2 * r);
  m.position.set(x, y, z);
  return m;
}
