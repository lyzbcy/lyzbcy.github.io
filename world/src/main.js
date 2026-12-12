import * as T from 'three';
import { V, PI, group, up } from './kit.js';
import { globe } from './sea.js';
import { village, sites } from './village.js';
import { backdrop, whale, balloon, skyLife } from './sky.js';
import { $, icon, decorate, label } from './icons.js';
import { shoals, trail, flight } from './tide.js';
import { toggle, bell } from './music.js';
import { panels, award } from './explore.js';
import { postcard } from './postcard.js';

const coarse = matchMedia('(pointer:coarse)').matches;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let day = false;
const canvas = $('sea');
decorate();
backdrop($('sky'), day);
function fallback() {
  $('loading').style.cssText = 'opacity:1;pointer-events:auto;text-align:center;padding:18px';
  $('loading').hidden = false;
  $('loading').innerHTML =
    '暂时无法显示 3D 星球，请启用硬件加速后刷新。<a href="/archives/">阅读笔记 ↗</a><a href="/software/">捞鱼软件中心 ↗</a><a href="/">返回首页</a>';
}
if (!canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' })) {
  fallback();
  throw new Error('WebGL 2 unavailable');
}
canvas.addEventListener('webglcontextlost', fallback);
canvas.addEventListener('webglcontextrestored', () => location.reload());
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(36, 1, 0.1, 95);
const renderer = new T.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance',
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
const skyLight = new T.HemisphereLight(0xe3e3ff, 0x8074ee, 0.94);
const key = new T.DirectionalLight(0xffbf82, 2.15);
key.position.set(-7, 16, 6);
key.castShadow = true;
key.shadow.mapSize.setScalar(coarse ? 1024 : 2048);
Object.assign(key.shadow.camera, { top: 9, bottom: -9, left: -9, right: 9, near: 1, far: 35 });
key.shadow.bias = -0.00045;
key.shadow.normalBias = 0.022;
const fill = new T.DirectionalLight(0x7d96ff, 0.94);
fill.position.set(6, 2, 5);
const rim = new T.DirectionalLight(0xff729c, 2.52);
rim.position.set(1, 6, -7);
scene.add(skyLight, key, fill, rim);
const water = globe(scene),
  update = [];
village(scene, update);
const atmosphere = group(scene);
skyLife(atmosphere, update);
const captain = whale(scene, update),
  air = group(scene);
balloon(air, update);
const colors = ['#ffdf82', '#79f4ef', '#ff97bc', '#ffac68', '#b7ff98'];
sites.forEach((site, i) => {
  const pin = document.createElement('button');
  pin.className = 'marker';
  pin.style.setProperty('--c', colors[i]);
  pin.innerHTML = '<span>' + icon(site.id) + site.title + '</span>';
  $('markers').append(pin);
  site.el = pin;
});
function positionPins() {
  const occupied = [];
  const phone = innerWidth < 760 || innerHeight < 550;
  for (const site of sites) {
    const p = site.pin.clone().project(camera);
    const angle = site.pin.clone().normalize().dot(camera.position.clone().normalize());
    const hidden = angle < (site.id === 'books' ? -0.1 : 0.17);
    const x = (1 + p.x) * innerWidth * 0.5,
      y = (1 - p.y) * innerHeight * 0.5;
    const el = site.el;
    el.hidden = hidden || x < 8 || x > innerWidth - 8 || y < 62 || y > innerHeight - 58;
    if (el.hidden) continue;
    const sign = x < innerWidth / 2 ? -1 : 1;
    const width = phone ? 88 : 114;
    const offset = site.id === 'books' ? (phone ? 64 : 120) : sign * (phone ? 48 : 108);
    const dx = T.MathUtils.clamp(x + offset, width * 0.5 + 9, innerWidth - width * 0.5 - 9);
    let dy = y - (phone ? 44 : 64);
    if (site.id === 'books') dy = y - (phone ? 6 : 15);
    if (innerHeight < 550 && site.id === 'tools') dy = y + 9;
    if (site.id === 'food') dy = y + (phone ? 35 : 48);
    dy = T.MathUtils.clamp(
      dy,
      innerHeight < 550 ? 73 : phone ? 95 : 110,
      innerHeight - (innerHeight < 550 ? 67 : 106),
    );
    if (occupied.some(([a, b]) => Math.abs(dx - a) < width && Math.abs(dy - b) < 46)) {
      el.hidden = true;
      continue;
    }
    occupied.push([dx, dy]);
    const ux = x - dx,
      uy = y - dy;
    el.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0) translate(-50%,-50%)';
    el.style.setProperty('--x', ux + 'px');
    el.style.setProperty('--y', uy + 'px');
    el.style.setProperty('--length', Math.hypot(ux, uy) + 'px');
    el.style.setProperty('--angle', Math.atan2(uy, ux) + 'rad');
  }
}

shoals(scene, update);
const wake = trail(scene);
const { clamp } = T.MathUtils;
const sheet = () => innerWidth < 760 && innerHeight >= innerWidth;
const panel = $('panel'),
  origin = V(0, 2.95, 0),
  center = origin.clone(),
  target = V();
let az = 0,
  el = 0.34,
  yaw = 0,
  pitch = 0.34,
  zoom = 1,
  time = 0,
  now = 0,
  riding = false,
  site = null;
let distance = calm ? 0 : Math.max(43, (27 * innerHeight) / innerWidth),
  shiftX = 0,
  shiftY = 0,
  winAt = 0;
let toastTimer;
function toast(msg) {
  $('toast').textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($('toast').textContent = ''), 2200);
}
function resize() {
  camera.clearViewOffset();
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, coarse ? 1.65 : 1.55, Math.sqrt(2900000 / innerWidth / innerHeight)),
  );
  renderer.setSize(innerWidth, innerHeight, false);
  backdrop($('sky'), day);
}
resize();
window.addEventListener('resize', resize);
const viewAngles = {
  mail: [-0.07, 0.04],
  tools: [0.13, 0.18],
  food: [0.12, -0.22],
  books: [-0.18, 0.2],
  camp: [PI + 0.39, -0.72],
};
function orient(a, e, d, center) {
  camera.position
    .set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e))
    .multiplyScalar(d)
    .add(center);
  camera.lookAt(center);
  camera.updateMatrixWorld();
}
function flyers(t, a, aspect) {
  const slim = aspect < 1.01,
    w = Math.min(10.1, slim ? Math.min(5.64, 8.54 * aspect) : Math.max(7.25, 8.02 * aspect));
  captain.visible = air.visible = true;
  captain.position
    .set(
      -w,
      (slim ? (aspect > 0.58 ? 8.0 : 8.67) : 5.65) + Math.sin(0.7 * t) * 0.31,
      1.46 + Math.sin(t * 0.42),
    )
    .applyAxisAngle(up, a);
  captain.rotation.set(0, a - 0.31 + 0.09 * Math.sin(t * 0.5), 0.13, 'YXZ');
  captain.scale.setScalar(slim ? 0.74 : aspect < 1.32 ? 0.93 : 1.19);
  air.position
    .set(w + 0.14, slim ? (aspect > 0.58 ? 8.35 : aspect > 0.52 ? 9.01 : 9.92) : 3.86, 1)
    .applyAxisAngle(up, a);
  air.scale.setScalar(slim ? 0.65 : 1);
  air.rotation.y = a;
  wake(t, captain);
}
function mapCamera(t, dt) {
  const aspect = camera.aspect,
    opened = !panel.hidden,
    bottom = sheet();
  const [a, e] = site ? viewAngles[site.id] : [yaw, pitch];
  const blend = calm ? 1 : 1 - Math.exp(-5.1 * dt);
  az += Math.atan2(Math.sin(a - az), Math.cos(a - az)) * blend;
  el += (e - el) * blend;
  center.lerp(site ? site.aim : origin, blend);
  const pw = opened ? panel.offsetWidth : 0,
    ph = opened ? panel.offsetHeight : 0;
  shiftX += ((bottom ? 0 : pw * 0.5) - shiftX) * blend;
  shiftY += ((bottom ? ph * 0.5 : 0) - shiftY) * blend;
  if (shiftX > 0.1 || shiftY > 0.1)
    camera.setViewOffset(innerWidth, innerHeight, shiftX, shiftY, innerWidth, innerHeight);
  else if (camera.view?.enabled) camera.clearViewOffset();
  const span = bottom ? 1 - ph / innerHeight : Math.min(1, aspect - pw / innerHeight);
  const far = Math.max(innerHeight < 580 ? 38 : 34.6, 21.7 / aspect) / zoom;
  const goal = site
    ? (site.id === 'books' ? 14.5 : site.id === 'camp' ? 12.4 : 9.45) / Math.max(0.32, span)
    : opened
      ? Math.max(35, (bottom ? 30 : 23) / Math.max(0.31, span))
      : far;
  distance = distance ? distance + (goal - distance) * blend : goal;
  orient(az, el, distance, center);
  atmosphere.visible = !site;
  if (!opened && distance > 28) flyers(t, az, aspect);
  else {
    air.visible = captain.visible = false;
    wake(t, captain);
  }
}
function save(caption) {
  postcard(
    (ctx) => {
      const sky = document.createElement('canvas');
      backdrop(sky, day, 1344, 964);
      ctx.drawImage(sky, 48, 48, 1344, 964);
      try {
        renderer.setPixelRatio(1);
        renderer.setSize(1344, 964, false);
        camera.clearViewOffset();
        camera.aspect = 1344 / 964;
        camera.updateProjectionMatrix();
        atmosphere.visible = true;
        orient(0, 0.34, 31, origin);
        flyers(time, 0, camera.aspect);
        renderer.render(scene, camera);
        ctx.drawImage(canvas, 48, 48, 1344, 964);
      } finally {
        resize();
        mapCamera(time, 0);
        renderer.render(scene, camera);
      }
    },
    caption,
    toast,
  );
}
function reset() {
  yaw = 0;
  pitch = 0.34;
  zoom = 1;
}
const ui = panels({
  focus: (s) => {
    site = s || null;
    pointers.clear();
  },
  fly,
  save,
});
const route = flight(scene, captain, (score) => {
  scoreBoard(score);
  bell([0, 7, 12, 14, 16, 19, 21, 24][score], 0.125, 2);
  if (score === 7) {
    award();
    winAt = time + 1;
    [16, 19, 24].forEach((v, i) => bell(v, 0.07, 2, i * 0.16));
  }
});
function scoreBoard(n) {
  $('counter').textContent = '捞到星星  ' + n + ' / 7';
  $('gems').innerHTML = Array.from(
    { length: 7 },
    (_, i) => '<span class="' + (i < n ? 'lit' : '') + '">★</span>',
  ).join('');
}
const from = V(),
  toward = V(),
  startView = V();
let departure;
function fly() {
  riding = true;
  winAt = 0;
  departure = time;
  pointers.clear();
  from.copy(camera.position);
  startView.copy(center);
  shiftX = shiftY = 0;
  camera.clearViewOffset();
  document.body.classList.add('riding');
  $('flying').hidden = false;
  $('land').focus({ preventScroll: true });
  scoreBoard(0);
  air.visible = false;
  captain.visible = true;
  atmosphere.visible = true;
  route.start(az);
  bell(14);
  bell(21, 0.07, 2, 0.24);
}
function land() {
  riding = false;
  winAt = 0;
  route.stop();
  pointers.clear();
  document.body.classList.remove('riding');
  $('flying').hidden = true;
  $('ride').focus({ preventScroll: true });
  reset();
  az = Math.atan2(camera.position.x, camera.position.z);
  el = 0.11;
  distance = 23;
  center.copy(origin);
}
function follow(dt, t) {
  route.tick(dt, time, toward, target, camera.aspect);
  const a = calm ? 1 : T.MathUtils.smoothstep(time - departure, 0, 0.92);
  camera.position.lerpVectors(from, toward, a);
  camera.lookAt(target.lerp(startView, 1 - a));
  camera.updateMatrixWorld();
  wake(t, captain);
  if (winAt && time >= winAt) {
    land();
    ui.open('won');
  }
}
$('ride').onclick = fly;
$('land').onclick = land;
$('reset').onclick = reset;
function scale(factor) {
  zoom = clamp(zoom * factor, 0.72, 2.38);
}
$('plus').onclick = () => scale(1.24);
$('minus').onclick = () => scale(1 / 1.24);
$('day').onclick = () => {
  day = !day;
  backdrop($('sky'), day);
  document.body.classList.toggle('day', day);
  label($('day'), day ? 'moon' : 'sun', day ? '切换到夜晚' : '切换到白天');
  skyLight.intensity = day ? 1.94 : 0.94;
  key.color.set(day ? 0xffe6be : 0xffbf82);
  rim.intensity = day ? 1 : 2.52;
  water.day.value = Number(day);
  bell(day ? 19 : 7);
};
$('audio').onclick = async () => {
  try {
    const on = await toggle();
    label($('audio'), on ? 'audio' : 'mute', on ? '关闭声音' : '开启声音');
    toast(on ? '八音盒已开启' : '八音盒已关闭');
  } catch {
    toast('此浏览器无法播放声音');
  }
};
$('full').hidden = !document.fullscreenEnabled;
$('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    toast('此浏览器无法进入全屏');
  }
};
document.onfullscreenchange = () =>
  label($('full'), 'full', document.fullscreenElement ? '退出全屏' : '全屏');
if (coarse) $('hint').textContent = '拖动旋转 · 双指缩放 · 轻触地标探索';
const pointers = new Map();
let moved = false;
function separation() {
  const [a, b] = pointers.values();
  return Math.hypot(a.x - b.x, a.y - b.y);
}
function hit(x, y) {
  const dist = (v) => {
    const p = v.clone().project(camera);
    return Math.hypot(x - (innerWidth * (1 + p.x)) / 2, y - (innerHeight * (1 - p.y)) / 2);
  };
  if (captain.visible && dist(captain.position) < (coarse ? 38 : 66)) return fly();
  if (air.visible && dist(air.position) < 35) return $('day').click();
  const visible = sites.filter((s) => s.aim.dot(camera.position) > 0);
  visible.sort((a, b) => dist(a.aim) - dist(b.aim));
  const nearest = visible[0];
  if (nearest && dist(nearest.aim) < Math.max(31, (innerHeight * 1.95) / distance)) ui.open(nearest.id);
}
canvas.onpointerdown = (e) => {
  if (e.button !== 0) return;
  canvas.setPointerCapture(e.pointerId);
  moved = pointers.size > 0;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, travel: 0 });
  if (riding) route.point(e.clientY, true);
};
canvas.onpointermove = (e) => {
  const p = pointers.get(e.pointerId);
  if (!p) return;
  const pinch = pointers.size === 2 ? separation() : 0;
  const dx = e.clientX - p.x,
    dy = e.clientY - p.y;
  p.x = e.clientX;
  p.y = e.clientY;
  p.travel += Math.hypot(dx, dy);
  moved ||= p.travel > 6;
  if (riding) return route.point(p.y, false);
  if (!panel.hidden) return;
  if (pinch > 1) scale(separation() / pinch);
  else {
    yaw -= (dx * 5) / Math.min(innerWidth, innerHeight);
    pitch = clamp(pitch + dy * 0.005, -0.28, 1.28);
  }
};
canvas.onpointerup = (e) => {
  if (pointers.delete(e.pointerId) && !moved && !riding) {
    if (!panel.hidden) ui.close();
    else hit(e.clientX, e.clientY);
  }
};
canvas.onlostpointercapture = (e) => pointers.delete(e.pointerId);
canvas.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    if (panel.hidden && !riding) scale(Math.exp(clamp(-e.deltaY * 0.0013, -0.24, 0.24)));
  },
  { passive: false },
);
for (const name of ['up', 'down']) {
  const b = $(name);
  b.onpointerdown = (e) => {
    b.setPointerCapture(e.pointerId);
    route.keys.add(name);
  };
  b.onlostpointercapture = b.onpointercancel = b.onpointerup = () => route.keys.delete(name);
  b.onclick = (e) => {
    if (e.detail === 0) {
      route.keys.add(name);
      setTimeout(() => route.keys.delete(name), 190);
    }
  };
}
const commands = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  w: 'up',
  s: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  a: 'left',
  d: 'right',
};
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || $('reader').open) return;
  if (e.key === 'Escape') {
    if (riding) land();
    else if (!panel.hidden) ui.close();
    return;
  }
  if (!panel.hidden) return;
  const dir = commands[e.key];
  if (dir) e.preventDefault();
  if (riding) {
    if (dir) route.keys.add(dir);
    return;
  }
  if (dir === 'left' || dir === 'right') yaw += dir === 'left' ? -0.13 : 0.13;
  if (dir === 'up' || dir === 'down') pitch = clamp(pitch + (dir === 'up' ? 0.07 : -0.07), -0.28, 1.28);
  if (e.key === 'b') ui.open('books');
  if (e.key === 't') ui.open('tools');
  if (e.key === '+' || e.key === '=') scale(1.12);
  if (e.key === '-') scale(0.89);
});
window.addEventListener('keyup', (e) => route.keys.delete(commands[e.key]));
window.addEventListener('blur', () => {
  route.keys.clear();
  pointers.clear();
});
function draw(stamp) {
  requestAnimationFrame(draw);
  if (document.hidden || renderer.getContext().isContextLost()) return;
  if (!riding && (calm || !panel.hidden) && stamp - now < 31) return;
  const dt = Math.min(0.12, (stamp - now) * 0.001);
  now = stamp;
  time += dt;
  const t = calm ? 1.3 : time;
  update.forEach((f) => f(t));
  water.time.value = t;
  if (riding) follow(dt, t);
  else {
    mapCamera(t, dt);
    if (panel.hidden) positionPins();
  }
  renderer.render(scene, camera);
}
requestAnimationFrame(draw);
$('loading').style.opacity = 0;
setTimeout(() => ($('loading').hidden = true), 540);
