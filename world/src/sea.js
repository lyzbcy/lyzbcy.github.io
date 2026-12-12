import * as T from 'three';
import { createNoise2D } from 'simplex-noise';
import { rand, V, up, group, TAU, PI } from './kit.js';

export const R = 5;
const noise = createNoise2D(rand);
export function normal(u, v) {
  const l = Math.hypot(u, v) || 1e-6;
  return V((u / l) * Math.sin(l / R), Math.cos(l / R), (v / l) * Math.sin(l / R));
}
const hill = (x, y, r) => Math.exp(-(x * x + y * y) / r / r);
function relief(u, v) {
  const shore =
    Math.max(
      1 - Math.hypot((u + 0.14) / 4.6, (v - 0.38) / 3.98),
      0.78 - Math.hypot((u + 2.15) / 2.75, (v - 3.32) / 2.62),
      0.85 - Math.hypot((u - 2.88) / 2.52, (v - 2.76) / 2.7),
      0.7 - Math.hypot((u - 4.65) / 2.35, (v + 2.3) / 2.45),
      0.72 - Math.hypot((u + 5.5) / 2.36, (v + 1.6) / 2.72),
      0.9 - Math.hypot((u + 0.5) / 3.1, (v + 5.25) / 2.15),
      0.86 - Math.hypot((u - 2.4) / 2.2, (v + 8.4) / 2.2),
    ) +
    0.084 * noise(u * 1.13, v * 1.13) +
    0.035 * noise(u * 3, v * 3);
  const height =
    0.24 +
    0.78 * hill(u + 0.3, v + 0.68, 1.8) +
    0.32 * hill(u - 2.55, v - 0.4, 1.35) +
    0.07 * noise(u * 0.88, v * 0.88);
  return {
    shore,
    h: shore > 0 ? height * T.MathUtils.smoothstep(shore, 0, 0.21) + 0.05 : Math.max(-1.25, shore * 3 + 0.05),
  };
}
export function ground(g, u, v, offset = 0, sea = false) {
  const n = normal(u, v),
    obj = group(g);
  obj.quaternion.setFromUnitVectors(up, n);
  obj.position.copy(n).multiplyScalar(R + (sea ? 0 : Math.max(0.01, relief(u, v).h)) + offset);
  return obj;
}
export function place(g, u, v, o = 0) {
  return normal(u, v)
    .multiplyScalar(R + Math.max(0, relief(u, v).h) + o)
    .toArray();
}
export function landAt(u, v) {
  return relief(u, v).shore;
}
export function globe(scene) {
  const geometry = new T.SphereGeometry(R, 176, 118);
  const pos = geometry.attributes.position,
    cols = [],
    depth = [];
  for (let i = 0; i < pos.count; i++) {
    const n = V().fromBufferAttribute(pos, i).normalize();
    const d = Math.acos(n.y) * R,
      az = Math.atan2(n.z, n.x);
    const u = d * Math.cos(az),
      v = d * Math.sin(az),
      { h, shore } = relief(u, v);
    const k = noise(u * 1.5, v * 1.5);
    const c = new T.Color(
      shore < 0.028
        ? '#e6a154'
        : shore < 0.128
          ? '#ffda8b'
          : shore < 0.2
            ? '#cae56a'
            : k < -0.29
              ? '#4fbb73'
              : k > 0.5
                ? '#a6d959'
                : '#80cb62',
    );
    cols.push(c.r, c.g, c.b);
    depth.push(shore);
    pos.setXYZ(i, n.x * (R + h), n.y * (R + h), n.z * (R + h));
  }
  const ocean = new T.SphereGeometry(R, 176, 118);
  ocean.setAttribute('coast', new T.Float32BufferAttribute(depth, 1));
  geometry.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  geometry.computeVertexNormals();
  const land = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }),
  );
  land.castShadow = land.receiveShadow = true;
  scene.add(land);
  const water = new T.ShaderMaterial({
    uniforms: { time: { value: 0 }, day: { value: 0 } },
    vertexShader: `
      attribute float coast; varying float edge; varying vec3 P; varying vec3 N;
      void main(){
        edge=coast;P=position;N=normalize(normal);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform float time, day; varying float edge; varying vec3 P; varying vec3 N;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec3 n=normalize(N); vec3 v=normalize(cameraPosition-P);
        float rim=1.-max(0.,dot(n,v)), t=time*.5;
        float rough=noise(vec2(P.x+P.z,P.y)*2.+t*.1);
        float w=noise(vec2(P.x+P.z*.54,P.y*6.)*4.+vec2(t,.2*t))*.7+noise(P.zy*4.-t)*.3;
        float l=clamp(dot(n,normalize(vec3(-.46,.84,.56)))*.54+.44,0.,1.);
        vec3 c=mix(vec3(.008,.009,.081),vec3(.01,.148,.45),l*l);
        c=mix(c,vec3(.004,.56,.68),smoothstep(-.44,0.,edge+.085*rough));
        c+=vec3(.003,.024,.052)*(rough+w)+vec3(.016,.23,.32)*day;
        float tide=edge+.022*sin(t*2.+rough*7.);
        float foam=1.-smoothstep(.009,.022,abs(tide+.057));
        foam+=.48*(1.-smoothstep(.002,.012,abs(tide+.142)))*smoothstep(.25,.5,rough);
        c=mix(c,vec3(.56,1.,.93),foam);
        c+=vec3(.36,.82,1.)*smoothstep(.752,.835,w)*(.4+l);
        float spec=pow(max(0.,dot(n,normalize(v+normalize(vec3(-.8,.8,.35))))),22.);
        c+=vec3(.33,.6,.85)*spec*(.1+smoothstep(.59,.77,w));
        c+=vec3(.2,.76,1.1)*pow(rim,3.)+vec3(.02,.13,.38)*rim;
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  });
  scene.add(new T.Mesh(ocean, water));
  return water.uniforms;
}
