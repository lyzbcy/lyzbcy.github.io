import * as T from 'three';
import {
  group,
  V,
  TAU,
  PI,
  ball,
  bar,
  tor,
  glow,
  star,
  batch,
  range,
  rand,
  lit,
  cream,
  gold,
  up,
} from './kit.js';

// Shoals follow spherical arcs just above the waves.
export function shoals(scene, update) {
  const fish = [];
  for (let i = 0; i < 18; i++) {
    const root = group(scene),
      g = group(root);
    const sign = i < 10 ? 1 : -1;
    const c = i % 3 === 0 ? '!#ffd758' : i % 3 === 1 ? '!#ff9451' : '!#a5fff9';
    const s = range(0.6, 1.12);
    ball(g, c, 0, 0, 0, 0.138, 0.041, 0.054, true);
    for (const d of [-1, 1]) ball(g, c, -0.151, 0, d * 0.03, 0.061, 0.024, 0.023, true).rotation.y = d * 0.52;
    ball(g, '!#fff8dc', 0.044, 0.034, 0, 0.02, 0.012, 0.03, true);
    batch(g);
    g.scale.setScalar(s);
    fish.push({
      root,
      g,
      sign,
      phase: (i % 10) * 0.076 + range(-0.037, 0.033),
      latitude: range(-0.16, 0.09) - (i < 10 ? 0 : 0.37),
    });
  }
  update.push((t) => {
    fish.forEach(({ root, g, sign, phase, latitude }, i) => {
      const a = sign * (t * 0.122 + phase) - 0.53 * sign;
      const h = latitude + 0.081 * Math.sin(a * 4 + t * 0.55) + 0.064 * Math.sin(i + 0.94 * t);
      root.position
        .set(Math.sin(a) * Math.cos(h), Math.sin(h), Math.cos(a) * Math.cos(h))
        .multiplyScalar(5.045);
      root.rotation.order = 'YXZ';
      root.rotation.set(-h, a, 0);
      g.rotation.y = (sign < 0 ? PI : 0) + 0.22 * Math.sin(t * 6 + i);
      g.position.y = Math.max(0, Math.sin(t * 1.54 + i) - 0.86) * 1.56;
    });
  });
}

export function trail(scene) {
  const count = 32,
    vertices = new Float32Array(count * 3),
    geom = new T.BufferGeometry();
  const positions = new T.BufferAttribute(vertices, 3);
  geom.setAttribute('position', positions);
  const points = new T.Points(
    geom,
    new T.PointsMaterial({
      color: 0xffed9e,
      size: 0.071,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    }),
  );
  points.frustumCulled = false;
  scene.add(points);
  return (t, whale) => {
    for (let i = 0; i < count; i++) {
      const u = (i / count + t * 0.58) % 1;
      const p = V(-1.56 - u * 2.16, 0.23 + Math.sin(11 * i + t) * u * 0.38, u * Math.sin(i * 7) * 0.36);
      p.multiplyScalar(whale.scale.x).applyQuaternion(whale.quaternion).add(whale.position);
      positions.setXYZ(i, p.x, p.y, p.z);
    }
    positions.needsUpdate = true;
    points.visible = whale.visible;
  };
}

export function flight(scene, whale, onPick) {
  const track = group(scene);
  track.visible = false;
  const heights = [3.3, 5.25, 2.5, 4.7, 1.75, 3.9, 5.5],
    radius = 8.8;
  const coins = heights.map((h, i) => {
    const node = group(track),
      a = 0.67 + (TAU * i) / heights.length;
    node.position.set(Math.sin(a) * radius, h, Math.cos(a) * radius);
    const gem = star(node, 0, 0, 0, 0.42, '!#ffe370');
    tor(node, '!#ffbb44', 0, 0, 0, 0.56, 0.028);
    glow(node, 0, 0, 0.02, 2.31, '#ff9636', 0.85);
    return { node, gem, a, hit: false };
  });
  const burst = new T.BufferGeometry();
  const dots = new T.BufferAttribute(new Float32Array(3 * 54), 3);
  burst.setAttribute('position', dots);
  const sparks = new T.Points(
    burst,
    new T.PointsMaterial({ color: 0xffe585, size: 0.115, transparent: true, depthWrite: false }),
  );
  sparks.frustumCulled = false;
  track.add(sparks);
  let route,
    base,
    alt,
    desired,
    score,
    age = 2,
    flash = V(),
    last;
  const keys = new Set();
  function start(yaw) {
    track.visible = true;
    route = 0;
    base = yaw - 0.62;
    alt = desired = 3.3;
    score = 0;
    age = 2;
    last = null;
    keys.clear();
    coins.forEach(({ node }, i) => {
      node.visible = true;
      coins[i].hit = false;
    });
    track.rotation.y = base;
  }
  function tick(dt, time, cam, target, aspect) {
    const speed = aspect < 0.78 ? 0.206 : 0.276;
    route += speed * dt;
    const a = route + base;
    const press = (keys.has('up') ? 1 : 0) - (keys.has('down') ? 1 : 0);
    desired = T.MathUtils.clamp(desired + dt * 3.88 * press, 1.3, 6.2);
    alt = T.MathUtils.damp(alt, desired, 6, dt);
    const x = Math.sin(a),
      z = Math.cos(a);
    whale.position.set(x * radius, alt + 0.078 * Math.sin(time * 3), z * radius);
    whale.rotation.order = 'YXZ';
    whale.rotation.set(0, a - 0.08, T.MathUtils.clamp((desired - alt) * 0.51, -0.48, 0.48));
    whale.scale.setScalar(aspect < 0.78 ? 0.54 : 0.77);
    const delta = aspect < 0.78 ? 0.123 : 0.29,
      d = Math.max(22, 8.8 + 6.6 / aspect);
    cam.set(Math.sin(a + delta) * d, 4.65, Math.cos(a + delta) * d);
    target.set(Math.sin(a + delta) * radius, 3.72, Math.cos(a + delta) * radius);
    for (const coin of coins) {
      if (coin.hit) continue;
      const diff = Math.atan2(Math.sin(coin.a - route), Math.cos(coin.a - route));
      coin.node.rotation.y = route + delta;
      coin.gem.rotation.y = 0.65 * Math.sin(time * 3);
      coin.node.visible = Math.abs(diff) < 1.73;
      if (Math.abs(diff) < 0.128 && Math.abs(alt - coin.node.position.y) < 0.91) {
        coin.hit = true;
        coin.node.visible = false;
        score++;
        flash.copy(whale.position).applyAxisAngle(up, -base);
        age = 0;
        onPick(score);
      }
    }
    sparks.visible = age < 1;
    if (sparks.visible) {
      for (let i = 0; i < dots.count; i++) {
        const f = i * 2.4,
          r = age * (1.25 + (i % 5) * 0.41);
        dots.setXYZ(
          i,
          flash.x + Math.cos(f) * r,
          flash.y + Math.sin(f) * r - 1.9 * age * age,
          flash.z + Math.sin(i) * r,
        );
      }
      sparks.material.opacity = 1 - age;
      dots.needsUpdate = true;
      age += dt;
    }
  }
  return {
    start,
    tick,
    keys,
    stop() {
      track.visible = false;
      keys.clear();
    },
    point(y, begin) {
      if (begin) last = y;
      if (last !== null) desired = T.MathUtils.clamp(desired + ((last - y) * 10) / innerHeight, 1.3, 6.2);
      last = y;
    },
  };
}
