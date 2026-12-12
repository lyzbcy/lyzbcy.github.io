(() => {
  const $ = (id) => document.getElementById(id);
  const box = $('ocean'),
    canvas = $('pond'),
    video = $('lens'),
    c = canvas.getContext('2d', { alpha: false });
  const PI = Math.PI,
    tau = PI * 2,
    { cos, sin, abs, hypot } = Math;
  const palettes = {
    sea: ['#035874', '#032e4b', '#051631', '#72f8df', '#fff1b7'],
    pink: ['#8d426e', '#482961', '#160f38', '#ffc4db', '#fff2ba'],
    night: ['#294475', '#181f58', '#090b2a', '#84bcff', '#ede2ff'],
  };
  let look = 'sea',
    w,
    h,
    unit,
    dpr,
    t = 0,
    last = 0,
    fish = [],
    score = 0,
    win = 0,
    stars = [],
    bubbles = [],
    rings = [],
    pointer = null,
    stream,
    front = true,
    token = 0,
    oldFrame,
    scanAt = 0,
    timer;
  const sample = document.createElement('canvas');
  sample.width = 64;
  sample.height = 44;
  const vision = sample.getContext('2d', { willReadFrequently: true });
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function say(text) {
    $('notice').textContent = text;
    $('notice').hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => ($('notice').hidden = true), 3200);
  }
  function ellipse(x, y, a, b, color, angle = 0) {
    c.beginPath();
    c.ellipse(x, y, a, b, angle, 0, tau);
    c.fillStyle = color;
    c.fill();
  }
  function halo(x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + '00');
    ellipse(x, y, r, r, g);
  }
  function resize() {
    w = box.clientWidth;
    h = box.clientHeight;
    unit = Math.min(w / 780, h / 540) * 0.65 + 0.35;
    dpr = Math.min(devicePixelRatio, 2, Math.sqrt(3100000 / (w * h)));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    bubbles = Array.from({ length: Math.round((w * h) / 2300) }, () => [
      Math.random(),
      Math.random(),
      Math.random(),
    ]);
    fish = Array.from({ length: w < 620 ? 7 : 12 }, (_, i) => {
      const a = (tau * i) / (w < 620 ? 7 : 12) + 0.18;
      return {
        x: w * (0.5 + 0.3 * cos(a)),
        y: h * (0.51 + 0.26 * sin(a)),
        a: a + (i % 3 === 1 ? -1.7 : 1.25),
        len: unit * [125, 87, 104, 74, 112][i % 5],
        phase: i * 11.7,
      };
    });
  }
  new ResizeObserver(resize).observe(box);
  function reset() {
    score = win = 0;
    $('count').textContent = '✦ 0 / 7';
    $('again').hidden = true;
    $('tip').textContent = '点亮水中的七颗星，唤醒星鲸';
    stars = [
      [0.17, 0.39],
      [0.34, 0.26],
      [0.59, 0.31],
      [0.83, 0.39],
      [0.74, 0.67],
      [0.47, 0.59],
      [0.24, 0.71],
    ].map(([x, y]) => ({ x, y }));
  }
  function at(s) {
    return [s.x * w + 7 * cos(t + s.y * 23), s.y * h + 7 * sin(t * 1.1 + s.x * 28)];
  }
  function invite(x, y, active = true) {
    pointer = { x, y, until: t + 2.1 };
    if (active && (!rings.length || t - rings.at(-1).start > 0.12)) rings.push({ x, y, start: t });
    if (!active) return;
    for (const s of stars) {
      if (s.got) continue;
      const [u, v] = at(s);
      if (hypot(u - x, v - y) < Math.max(30, 39 * unit)) {
        s.got = true;
        score++;
        $('count').textContent = '✦ ' + score + ' / 7';
        rings.push({ x: u, y: v, start: t, spark: true });
        if (score === 7) {
          win = t;
          $('again').hidden = false;
          $('tip').textContent = '星鲸来啦！点右上角相机保存合照';
        }
      }
    }
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    invite(e.offsetX, e.offsetY);
  };
  canvas.onpointermove = (e) => invite(e.offsetX, e.offsetY, !!e.buttons || e.pointerType === 'touch');
  function sparkle(x, y, r, color) {
    c.save();
    c.translate(x, y);
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4,
        rad = i % 2 ? r * 0.28 : r;
      c.lineTo(cos(a) * rad, sin(a) * rad);
    }
    c.closePath();
    c.fillStyle = color;
    c.fill();
    c.restore();
  }
  function water(p) {
    const g = c.createLinearGradient(0, 0, w * 0.32, h);
    p.slice(0, 3).forEach((v, i) => g.addColorStop(i / 2, v));
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    if (stream && video.readyState >= 2) {
      frame(c, w, h);
      c.fillStyle = p[2] + '50';
      c.fillRect(0, 0, w, h);
    } else {
      halo(0.57 * w, 0.46 * h, h * 0.65, p[3] + '44');
      c.save();
      c.globalCompositeOperation = 'screen';
      for (let i = 0; i < 18; i++) {
        const x = w * (i * 0.084 - 0.32) + sin(i + t * 0.28) * 18;
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x + 35 + (i % 7) * 13, 0);
        c.lineTo(x + h * 0.65, h);
        c.lineTo(x + h * 0.3, h);
        const b = c.createLinearGradient(x, 0, x, h * 0.76);
        b.addColorStop(0, p[3] + '10');
        b.addColorStop(1, p[3] + '00');
        c.fillStyle = b;
        c.fill();
      }
      c.restore();
    }
    for (const [x, y, z] of bubbles) {
      const a = x * w + 8 * sin(12 * z + t * 0.44),
        b = ((((y + 10 - t * (0.012 + 0.029 * z)) % 1) + 1) % 1) * h;
      if (look === 'pink' && z > 0.55) ellipse(a, h - b, 5 * z, 2 * z, '#ffc5deaa', a + t);
      else if (look === 'night' && z > 0.84) sparkle(a, b, 3 * z, '#fbfcffab');
      else if (z > 0.94) {
        c.beginPath();
        c.arc(a, b, 4 + 2 * sin(x * 24), 0, tau);
        c.lineWidth = 1;
        c.strokeStyle = '#caffff55';
        c.stroke();
        ellipse(a - 2, b - 2, 1, 1, '#edffffcc');
      } else ellipse(a, b, z * 1.9, z * 1.9, p[3] + '78');
    }
  }
  function lotus(x, y, r, p) {
    c.save();
    c.translate(x, y);
    c.rotate(0.17 * sin(t * 0.7 + x));
    halo(0, 0, r * 1.8, p[3] + '40');
    for (let j = 0; j < 3; j++) {
      c.save();
      c.rotate(j * 2.44 + x);
      c.translate(r * 0.92, 0);
      c.beginPath();
      c.moveTo(0, 0);
      c.arc(0, 0, r * 0.79, 0.18, tau - 0.23);
      c.closePath();
      c.fillStyle = look === 'sea' ? '#15988899' : '#756bca88';
      c.fill();
      for (let k = 1; k < 14; k++) {
        c.rotate(0.44);
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(r * 0.68, 0);
        c.strokeStyle = '#c3ffff26';
        c.lineWidth = 1;
        c.stroke();
      }
      c.restore();
    }
    for (let i = 0; i < 22; i++) {
      const s = r * (i < 11 ? 1 : 0.63);
      c.rotate(2.856);
      const grad = c.createLinearGradient(0, 0, s, 0);
      grad.addColorStop(0, '#e6538d');
      grad.addColorStop(0.73, i < 11 ? '#ffaccf' : '#ffdfeb');
      grad.addColorStop(1, '#fffde9');
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(s * 0.55, -s * 0.47, s, 0);
      c.quadraticCurveTo(s * 0.55, s * 0.47, 0, 0);
      c.fillStyle = grad;
      c.fill();
    }
    ellipse(0, 0, r * 0.18, r * 0.18, '#ffe46e');
    c.restore();
  }
  // Tapered spine, paired pectoral fins and a flexible forked tail.
  function koi(f, i, whale = false) {
    const len = f.len,
      phase = t * (whale ? 2.5 : 4) + f.phase;
    const skin = whale ? '#58afff' : ['#ff814b', '#ffe8b6', '#f8423a', '#65ddee', '#ffbd47'][i % 5];
    c.save();
    c.translate(f.x, f.y);
    c.rotate(f.a);
    c.scale(len, len);
    const bend = (u) => sin(phase - 5 * u) * u * u * (whale ? 0.1 : 0.17);
    const tip = bend(0.8);
    const gradient = c.createLinearGradient(0, -0.16, 0, 0.15);
    gradient.addColorStop(0, whale ? '#bafaff' : '#fff7df');
    gradient.addColorStop(0.45, skin);
    gradient.addColorStop(1, whale ? '#3975d3' : skin);
    for (const side of [-1, 1]) {
      c.save();
      c.translate(-0.73, tip);
      c.scale(1, side);
      c.beginPath();
      c.moveTo(0, -0.025);
      c.quadraticCurveTo(-0.12, 0.015, -0.33, 0.21 + 0.04 * sin(phase));
      c.quadraticCurveTo(-0.32, 0.03, -0.14, -0.024);
      c.closePath();
      c.fillStyle = whale ? '#74c9ff' : skin + 'ee';
      c.fill();
      c.strokeStyle = '#fffbcdcc';
      c.lineWidth = 0.008;
      c.stroke();
      c.restore();
      c.save();
      c.translate(-0.22, 0);
      c.scale(1, side);
      c.beginPath();
      c.moveTo(0.03, 0);
      c.quadraticCurveTo(-0.03, 0.22, -0.24, whale ? 0.36 : 0.25 + 0.03 * cos(phase));
      c.quadraticCurveTo(-0.2, 0.12, -0.1, 0);
      c.fillStyle = whale ? '#66bcff' : '#fff2bdbb';
      c.fill();
      c.restore();
    }
    const width = (u) =>
      (whale ? 0.232 : 0.14) * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)) * (1.54 - 1.35 * u) + 0.011;
    c.beginPath();
    for (const side of [-1, 1])
      for (let j = 0; j <= 36; j++) {
        const u = side > 0 ? 1 - j / 36 : j / 36;
        c.lineTo(-u * 0.84, bend(u) + side * width(u));
      }
    c.closePath();
    c.fillStyle = gradient;
    c.fill();
    c.save();
    c.clip();
    if (!whale) {
      for (let j = 0; j < 6; j++) {
        const u = 0.1 + j * 0.124;
        ellipse(
          -u,
          bend(u) + 0.079 * cos(j * 8 + i),
          0.058 + 0.025 * sin(j + i),
          0.1,
          j === 3 && i % 2 ? '#31365c' : i % 5 === 1 ? '#ec5135' : '#fff8df',
          0.5,
        );
      }
      for (let j = 0; j < 20; j++)
        ellipse(-0.29 - 0.016 * j, 0.06 * sin(j * 4) + bend(0.3 + 0.016 * j), 0.009, 0.009, '#ffefabcc');
    } else {
      for (let j = 0; j < 22; j++)
        sparkle(-0.24 - 0.019 * j, 0.12 * cos(j * 4), 0.009 + (j % 4) * 0.004, '#fff7aa');
      c.beginPath();
      c.arc(-0.125, 0, 0.076, -0.9, 0.9);
      c.strokeStyle = '#153775';
      c.lineWidth = 0.008;
      c.stroke();
    }
    c.restore();
    for (const s of [-1, 1]) {
      const y = s * (whale ? 0.154 : 0.077);
      ellipse(-0.082, y, whale ? 0.025 : 0.016, whale ? 0.025 : 0.016, '#102546');
      ellipse(-0.076, y - 0.005, 0.006, 0.006, 'white');
      if (whale) ellipse(-0.123, y, 0.021, 0.011, '#fac0b7');
    }
    c.restore();
  }
  function swim(f, i, dt) {
    const a = t * 0.21 + i * 2.4,
      follow = pointer && t < pointer.until;
    const tx = follow ? pointer.x + cos(a) * 28 : w * (0.5 + 0.39 * cos(a)),
      ty = follow ? pointer.y + sin(a) * 28 : h * (0.5 + 0.32 * sin(a * 1.44 + i));
    let dx = tx - f.x,
      dy = ty - f.y;
    for (const other of fish) {
      if (f === other) continue;
      const a = f.x - other.x,
        b = f.y - other.y,
        dist = hypot(a, b) || 0.01;
      const force = (Math.max(0, unit * 85 - dist) * (follow ? 1.4 : 5)) / dist;
      dx += a * force;
      dy += b * force;
    }
    const desired = Math.atan2(dy, dx),
      delta = desired - f.a;
    f.a += Math.atan2(sin(delta), cos(delta)) * Math.min(1, dt * (follow ? 3.6 : 1.35));
    const v = (follow ? 2.34 : 0.75) * f.len * dt;
    f.x += v * cos(f.a);
    f.y += v * sin(f.a);
    koi(f, i);
  }
  function draw(now) {
    requestAnimationFrame(draw);
    if (!w || document.hidden || now - last < (calm ? 48 : 16)) return;
    const dt = Math.min((now - last) / 1000, 0.064);
    last = now;
    t += dt * (calm ? 0.54 : 1);
    const p = palettes[look];
    if (stream && video.readyState >= 2 && now - scanAt > 76) {
      scanAt = now;
      motion();
    }
    water(p);
    if (!stream) {
      lotus(w * 0.93, h * 0.76, 47 * unit, p);
      lotus(w * 0.072, h * 0.54, 33 * unit, p);
      lotus(w * 0.76, h * 0.04, 30 * unit, p);
    }
    fish.forEach((f, i) => swim(f, i, dt));
    for (const s of stars) {
      if (s.got) continue;
      const [x, y] = at(s),
        r = 12 + sin(t * 2 + s.x * 6) * 2;
      halo(x, y, 48, '#ffd56899');
      sparkle(x, y, r, '#fff6b2');
      sparkle(x, y, r * 0.51, '#fff');
      c.beginPath();
      c.arc(x, y, r + 7, 0, tau);
      c.strokeStyle = '#fff8b19e';
      c.lineWidth = 1.3;
      c.stroke();
    }
    rings = rings.filter((o) => t - o.start < 1);
    for (const { x, y, start, spark } of rings) {
      const age = t - start;
      c.globalAlpha = 1 - age;
      c.strokeStyle = p[3];
      c.lineWidth = 2;
      c.beginPath();
      c.arc(x, y, age * 90, 0, tau);
      c.stroke();
      if (spark)
        for (let i = 0; i < 12; i++)
          sparkle(x + cos(i * 2.4) * age * 110, y + sin(i * 2.4) * age * 110, 7 * (1 - age), p[4]);
      c.globalAlpha = 1;
    }
    if (win) {
      const a = (t - win) * 0.65,
        x = w * (0.5 + 0.3 * sin(a)),
        y = h * (0.48 + 0.16 * cos(a * 2));
      halo(x, y, 180, p[3] + '99');
      koi(
        {
          x,
          y,
          a: Math.atan2(-0.32 * h * sin(a * 2), w * 0.3 * cos(a)),
          phase: 0,
          len: Math.min(w * 0.5, 264 * unit),
        },
        0,
        true,
      );
    }
  }
  function frame(ctx, width, height) {
    const ratio = Math.max(width / video.videoWidth, height / video.videoHeight);
    const dw = video.videoWidth * ratio,
      dh = video.videoHeight * ratio;
    ctx.save();
    if (front) {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, (width - dw) / 2, (height - dh) / 2, dw, dh);
    ctx.restore();
  }
  function motion() {
    vision.save();
    vision.scale(64 / w, 44 / h);
    frame(vision, w, h);
    vision.restore();
    const next = vision.getImageData(0, 0, 64, 44).data;
    let sx = 0,
      sy = 0,
      n = 0;
    if (oldFrame)
      for (let i = 0; i < next.length; i += 4) {
        if (abs(next[i + 1] - oldFrame[i + 1]) < 29) continue;
        sx += (i / 4) % 64;
        sy += Math.floor(i / 256);
        n++;
      }
    oldFrame = next;
    if (n > 10 && n < 800) invite(((sx / n + 0.5) * w) / 64, ((sy / n + 0.5) * h) / 44);
  }
  function stop() {
    token++;
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
    video.srcObject = null;
    oldFrame = null;
    $('cam').textContent = '开启 AR 相机';
    $('flip').hidden = true;
  }
  async function camera() {
    stop();
    const request = token;
    $('cam').textContent = '取消开启';
    try {
      const next = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: front ? 'user' : 'environment', width: { ideal: 1280 } },
        audio: false,
      });
      if (token !== request || document.hidden) {
        next.getTracks().forEach((track) => track.stop());
        return;
      }
      stream = next;
      video.srcObject = next;
      await video.play();
      if (token !== request) return;
      $('cam').textContent = '关闭相机';
      $('flip').hidden = false;
      stream.getVideoTracks()[0].onended = stop;
      say('挥挥手，引鱼群游过来吧');
    } catch {
      if (token === request) {
        stop();
        say('相机未开启，仍可点击或拖动水面游玩');
      }
    }
  }
  $('cam').onclick = () => ($('cam').textContent === '开启 AR 相机' ? camera() : stop());
  $('flip').onclick = () => {
    front = !front;
    camera();
  };
  window.addEventListener('pagehide', stop);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
  $('again').onclick = reset;
  $('snap').onclick = () =>
    canvas.toBlob((blob) => {
      if (!blob) return say('当前浏览器无法保存图片');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = '捞鱼星海-' + Date.now() + '.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      say('已生成星海照片');
    });
  $('expand').onclick = async () => {
    if (box.classList.contains('large')) {
      box.classList.remove('large');
      return;
    }
    if (document.fullscreenElement) return document.exitFullscreen();
    try {
      await box.requestFullscreen();
    } catch {
      box.classList.add('large');
    }
  };
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') box.classList.remove('large');
  });
  document.querySelectorAll('[data-look]').forEach(
    (btn) =>
      (btn.onclick = () => {
        look = btn.dataset.look;
        for (const item of $('styles').children) item.setAttribute('aria-pressed', String(item === btn));
      }),
  );
  resize();
  reset();
  requestAnimationFrame(draw);
})();
