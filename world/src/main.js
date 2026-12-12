import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const ClockClass = THREE.Clock;
import { createTerrain, SPHERE_RADIUS } from './world/terrain.js';
import { createWater } from './world/water.js';
import { createSky, createFireflies, SUN_DIRECTION } from './world/sky.js';
import { createDecorations } from './world/decorations.js';
import { createTower } from './building/tower.js';
import { createLandmarks } from './building/landmarks.js';
import { createAllNPCs } from './npc/npc-factory.js';
import { createNPCScenery } from './npc/npc-scenery.js';
import { NPCLife } from './npc/npc-life.js';
import { NPCDialog } from './npc/npc-dialog.js';
import { ArticleViewer } from './article-viewer.js';
import { PlayerControls } from './player/controls.js';
import { InteractionManager } from './player/camera.js';
import { CollectibleSystem } from './world/collectibles.js';
import { Minimap } from './ui/minimap.js';
import posts from './data/posts.json';
import catalog from '../../_data/software.json';
const tools = catalog.products.map(p => ({
  title:p.name, url:p.siteUrl, category:p.category, description:p.summary, platform:p.platform, external:true
}));
const lite = matchMedia('(pointer: coarse), (max-width: 760px)').matches;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const maxDPR = Math.min(window.devicePixelRatio, lite ? 1.25 : 1.75);

// --- Setup ---
const canvas = document.getElementById('canvas');
const loadBar = document.getElementById('load-bar');

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: !lite,
  powerPreference: 'high-performance'
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(maxDPR);
renderer.shadowMap.enabled = !lite;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
// Soft warm daylight haze that fades into the bright sky horizon
scene.fog = new THREE.FogExp2(0xc8dde4, 0.0042);

const camera = new THREE.PerspectiveCamera(
  70, window.innerWidth / window.innerHeight, 0.1, 500
);

// --- Post-processing ---
const composer = lite ? null : new EffectComposer(renderer);
if (composer) {
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  // Bloom for glow effects — gentle in daylight, only for sun/screens
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.32,  // strength — soft, not neon
    0.55,  // radius
    0.92   // threshold — only bright highlights bloom
  );
  composer.addPass(bloomPass);

  // Vignette shader — very subtle in daylight
  const vignetteShader = {
    uniforms: {
      tDiffuse: { value: null },
      offset: { value: 1.0 },
      darkness: { value: 0.45 }
    },
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform float offset;
      uniform float darkness;
      varying vec2 vUv;
      void main() {
        vec4 texel = texture2D(tDiffuse, vUv);
        vec2 uv = (vUv - vec2(0.5)) * vec2(offset);
        float vig = clamp(1.0 - dot(uv, uv), 0.0, 1.0);
        texel.rgb *= mix(1.0, vig, darkness);
        gl_FragColor = texel;
      }
    `
  };
  const vignettePass = new ShaderPass(vignetteShader);
  composer.addPass(vignettePass);
  composer.addPass(new OutputPass());
}

// --- Loading progress ---
let loadProgress = 0;
function updateLoadProgress(target) {
  loadProgress = target;
  loadBar.style.width = `${loadProgress}%`;
}

// --- Build scene ---
updateLoadProgress(10);

// Warm daylight hemisphere: soft cyan sky top, warm sandy ground bounce
const hemiLight = new THREE.HemisphereLight(0xbfe0e8, 0xc8b48a, 0.85);
scene.add(hemiLight);

// Main sunlight — warm white, aligned with the sky shader's sun direction
const sunLight = new THREE.DirectionalLight(0xfff2d8, 1.5);
sunLight.position.copy(SUN_DIRECTION).multiplyScalar(50);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 2048;
sunLight.shadow.mapSize.height = 2048;
sunLight.shadow.camera.near = 0.5;
sunLight.shadow.camera.far = 140;
sunLight.shadow.camera.left = -45;
sunLight.shadow.camera.right = 45;
sunLight.shadow.camera.top = 45;
sunLight.shadow.camera.bottom = -45;
sunLight.shadow.bias = -0.0004;
sunLight.shadow.normalBias = 0.02;
scene.add(sunLight);

// Cool sky fill from the opposite side (bounce light from the blue sky)
const skyFill = new THREE.DirectionalLight(0x9ec4d8, 0.35);
skyFill.position.copy(SUN_DIRECTION).multiplyScalar(-40);
scene.add(skyFill);

// Gentle warm ambient to lift shadows without flattening
const ambientFill = new THREE.AmbientLight(0xfff0e0, 0.25);
scene.add(ambientFill);

updateLoadProgress(20);

// Terrain
const { mesh: terrain, noise2D } = createTerrain();
scene.add(terrain);
updateLoadProgress(35);

// Water
const { mesh: water, material: waterMat } = createWater();
scene.add(water);
updateLoadProgress(40);

// Sky
const { mesh: sky, material: skyMat } = createSky();
scene.add(sky);

// Keep the orbit view separate from the daytime sky at ground level.
sky.visible = false;
scene.background = new THREE.Color(0x18143b);
const orbit = new THREE.Group();
scene.add(orbit);
const stars = new Float32Array(3600);
for (let i=0; i<stars.length; i+=3) {
  new THREE.Vector3().randomDirection().multiplyScalar(165).toArray(stars,i);
}
const field = new THREE.BufferGeometry();
field.setAttribute('position', new THREE.BufferAttribute(stars,3));
orbit.add(new THREE.Points(field, new THREE.PointsMaterial({
  color:0xd7d4ff, size:1.65, sizeAttenuation:false, fog:false, transparent:true, opacity:.82
})));
const belt = new THREE.Group();
belt.rotation.set(Math.PI/2 - .35,.27,-.15);
orbit.add(belt);
for (const [radius,width,color] of [[33,.6,0xa6f7ff],[34.2,.3,0xd3baff],[38,.12,0xffdeff]]) {
  const band = new THREE.RingGeometry(radius,radius+width,160);
  belt.add(new THREE.Mesh(band,new THREE.MeshBasicMaterial({
    color,transparent:true,opacity:.67,side:THREE.DoubleSide,toneMapped:false,fog:false
  })));
}
const moon = new THREE.Mesh(new THREE.IcosahedronGeometry(1.7,2), new THREE.MeshStandardMaterial({color:0xc4a6ff,emissive:0x311255}));
belt.add(moon);

// Ambient particles (fireflies → cosmic dust)
const { points: fireflies, phases: fireflyPhases } = createFireflies();
scene.add(fireflies);
updateLoadProgress(50);

// Tower
const { group: tower, screenData: towerScreens } = createTower(noise2D, posts, tools);
scene.add(tower);
updateLoadProgress(65);

// Landmarks
const landmarks = createLandmarks(noise2D);
scene.add(landmarks);
updateLoadProgress(75);

// Decorations
const decorations = createDecorations(noise2D);
scene.add(decorations);
updateLoadProgress(85);

// NPCs
const npcs = createAllNPCs(noise2D, posts);
scene.add(npcs);
updateLoadProgress(90);

// NPC homes / booths around the world
const npcScenery = createNPCScenery(npcs.userData.npcData, noise2D);
scene.add(npcScenery);

// --- Player controls ---
const controls = new PlayerControls(camera, noise2D, canvas);

// --- Article Viewer ---
ArticleViewer.injectStyles();
const articleViewer = new ArticleViewer();

// --- Dialog ---
const dialog = new NPCDialog(articleViewer);
const openGuide = mode => {
  const software = mode === 'tools';
  dialog.show({ type:'screen', label:software ? '捞鱼软件中心' : '主塔书架',
    summary:software ? '点开工具查看详情，星球会留在这个标签页。' : '选一篇笔记阅读，关闭后继续漫游。',
    posts:software ? tools : posts });
};
document.querySelectorAll('[data-guide]').forEach(button => {
  button.onclick = () => openGuide(button.dataset.guide);
});
document.addEventListener('keydown', e => {
  if (worldEntered && !worldPaused && !dialog.isOpen && !e.repeat && ['KeyB','KeyT'].includes(e.code))
    openGuide(e.code === 'KeyB' ? 'posts' : 'tools');
});
document.getElementById('world-count').textContent = posts.length+' 篇笔记 · '+tools.length+' 个工具';

// --- NPC life system (routines, mood bubbles, freeze-on-approach) ---
const npcLife = new NPCLife(npcs, camera, noise2D);

// --- Interaction ---
const allInteractables = [
  ...towerScreens,
  ...npcs.userData.interactables
];
const interaction = new InteractionManager(camera, canvas, allInteractables, dialog);

// --- Collectibles ---
const collectibles = new CollectibleSystem(scene, noise2D, camera);

// --- Minimap ---
const minimap = new Minimap(npcs, landmarks);

let worldEntered = Boolean(window.__WORLD_STATE?.entered);
let worldPaused = false;

window.addEventListener('world:enter', () => {
  worldEntered = true;
  document.body.classList.add('exploring');
  if (!lite) controls.requestLock();
  camera.clearViewOffset();
  sky.visible = true;
  orbit.visible = false;
  collectibles.showUI();
  minimap.show();
});

window.addEventListener('article-viewer:open', () => { worldPaused = true; });
window.addEventListener('article-viewer:close', () => {
  worldPaused = false;
  // Re-lock camera after the article book closes (wait out the closing animation)
  setTimeout(() => controls.requestLock(), 420);
});

// When the NPC dialog closes, snap the camera back into pointer-lock mode
// so the cursor doesn't linger and re-trigger a dialog by accident.
dialog.onClose = () => {
  setTimeout(() => controls.requestLock(), 80);
};

// --- Finish loading ---
updateLoadProgress(100);

// --- Resize ---
window.addEventListener('resize', () => {
  introDirty = true;
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer?.setSize(window.innerWidth, window.innerHeight);
});

// --- Adaptive DPR ---
let frameCount = 0;
let lastFpsCheck = performance.now();
let currentDPR = maxDPR;

function adaptDPR() {
  frameCount++;
  const now = performance.now();
  if (now - lastFpsCheck > 3000) {
    const fps = (frameCount * 1000) / (now - lastFpsCheck);
    frameCount = 0;
    lastFpsCheck = now;
    if (fps < 28 && currentDPR > 0.75) {
      currentDPR = Math.max(0.75, currentDPR - 0.25);
      renderer.setPixelRatio(currentDPR);
      composer?.setPixelRatio(currentDPR);
    } else if (fps > 50 && currentDPR < maxDPR) {
      currentDPR = Math.min(maxDPR, currentDPR + 0.25);
      renderer.setPixelRatio(currentDPR);
      composer?.setPixelRatio(currentDPR);
    }
  }
}

// --- Animations ---
let npcAnimTime = 0;

function animateNPCs(delta) {
  // Sprite motion is now driven by the NPC life system; here we only keep the
  // name label gently pulsing for visibility.
  npcAnimTime += delta;
  npcs.userData.interactables.forEach((npc, i) => {
    const label = npc.getObjectByName('npc-label');
    if (label) {
      label.material.opacity = 0.78 + Math.sin(npcAnimTime * 1.0 + i * 0.5) * 0.15;
    }
  });
}

function animateFireflies(time) {
  const positions = fireflies.geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    const z = positions.getZ(i);
    const angle = time * 0.03 + fireflyPhases[i];
    const cos = Math.cos(0.0008);
    const sin = Math.sin(0.0008);
    const nx = x * cos - z * sin;
    const nz = x * sin + z * cos;
    const bobY = y + Math.sin(time * 0.4 + fireflyPhases[i]) * 0.008;
    positions.setXYZ(i, nx, bobY, nz);
  }
  positions.needsUpdate = true;
  fireflies.material.opacity = 0.45 + Math.sin(time * 1.5) * 0.25;
}

function animateTower(time) {
  // Weather vane slowly turns with the breeze
  const vaneArm = tower.getObjectByName('vane-arm');
  const vaneHead = tower.getObjectByName('vane-head');
  const vaneTail = tower.getObjectByName('vane-tail');
  if (vaneArm && vaneHead && vaneTail) {
    const spin = time * 0.25;
    vaneArm.rotation.y = spin;
    vaneHead.rotation.y = spin;
    vaneTail.rotation.y = spin;
  }
}

function animateLandmarks(time) {
  landmarks.children.forEach((lm, i) => {
    // Subtle floating animation for glow elements
    lm.traverse(child => {
      if (child.isMesh && child.geometry.type === 'TorusGeometry') {
        child.rotation.z = Math.sin(time * 0.8 + i) * 0.1;
        child.position.y = child.userData.baseY ??
          (child.userData.baseY = child.position.y);
        child.position.y = child.userData.baseY + Math.sin(time * 1.2 + i * 0.5) * 0.08;
      }
    });
  });
}

function updateIntroCamera(elapsed) {
  moon.position.set(38*Math.cos(elapsed*.28),38*Math.sin(elapsed*.28),0);
  const orbitRadius = camera.aspect < 1 ? Math.max(90,48 / camera.aspect) : Math.max(67,92 / camera.aspect);
  const orbitHeight = 38 + Math.sin(elapsed * 0.3) * 2.5;
  const orbitAngle = elapsed * 0.06 + 1.1;
  camera.position.set(
    Math.cos(orbitAngle) * orbitRadius,
    orbitHeight,
    Math.sin(orbitAngle) * orbitRadius
  );
  camera.lookAt(0, 7, 0);
  const offset = camera.aspect < 1;
  camera.setViewOffset(innerWidth, innerHeight, offset ? 0 : -innerWidth * .19, offset ? innerHeight * .17 : 0, innerWidth, innerHeight);
}

// --- Animation loop ---
let introDirty = true;
const clock = new ClockClass();

function animate() {
  requestAnimationFrame(animate);
  if (document.hidden || dialog.isOpen || worldPaused) return;
  if (!worldEntered && reduced && clock.elapsedTime > 1 && !introDirty) return;
  introDirty = false;
  const delta = Math.min(clock.getDelta(), 0.1);
  const elapsed = clock.elapsedTime;

  waterMat.uniforms.uTime.value = elapsed;
  skyMat.uniforms.uTime.value = elapsed;

  if (worldEntered && !dialog.isOpen && !worldPaused) {
    controls.update(delta);
    interaction.update();
    collectibles.update(delta, elapsed);
    minimap.update(camera, controls);
  } else if (!worldEntered) {
    updateIntroCamera(reduced ? 0 : elapsed);
    interaction.crosshair.classList.remove('active');
  }

  // NPC daily life — runs whenever the world is active (even if dialog open,
  // so the talked-to NPC faces the player). Suppressed only during intro.
  npcLife.setDialogOpen(dialog.isOpen || worldPaused);
  if (worldEntered) {
    npcLife.update(delta, elapsed);
  }
  animateNPCs(delta);
  animateFireflies(elapsed);
  animateTower(elapsed);
  animateLandmarks(elapsed);
  adaptDPR();

  // Render with post-processing
  if (composer) composer.render();
  else renderer.render(scene, camera);
}

animate();
