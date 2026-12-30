import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
// Toate obiectele orasului, modelate din forme simple. Fiecare tip = o singura geometrie cu culori pe varfuri.
const vopseste = (g, c) => {
  g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv');
  const k = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
};
const cub = (w, h, d, x, y, z, c, ry = 0) => vopseste(new THREE.BoxGeometry(w, h, d).rotateY(ry).translate(x, y + h / 2, z), c);
const cil = (r1, r2, h, x, y, z, c, n = 10) => vopseste(new THREE.CylinderGeometry(r1, r2, h, n).translate(x, y + h / 2, z), c);
const bila = (r, x, y, z, c, sy = 1, d = 1) => vopseste(new THREE.IcosahedronGeometry(r, d).scale(1, sy, 1).translate(x, y, z), c);
const roata = (r, x, z, w = .25) => vopseste(new THREE.CylinderGeometry(r, r, w, 12).rotateZ(Math.PI / 2).translate(x, r, z), '#1d2025');
const acoperis = (w, h, d, y, c) => { // in doua ape
  const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]);
  return vopseste(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, y, -d / 2), c);
};
const GEAM = '#33475c';

const MODELE = {
  con: () => [cub(.42, .06, .42, 0, 0, 0, '#e85d1c'), cil(.05, .17, .6, 0, .05, 0, '#f26a22', 6), cil(.1, .135, .14, 0, .28, 0, '#ffffff', 6)],
  om: () => [cub(.15, .5, .17, -.1, 0, 0, '#2c3440'), cub(.15, .5, .17, .1, 0, 0, '#2c3440'), cil(.17, .23, .6, 0, .48, 0, '#ffffff', 6), bila(.2, 0, 1.24, 0, '#e8b692', 1, 0), bila(.22, 0, 1.33, -.03, '#4a3426', .7, 0)],
  lada: () => [cub(.8, .4, .55, 0, 0, 0, '#a9743f'), ...[-.2, .2].flatMap(x => [-.13, .13].map(z => bila(.15, x, .43, z, x * z > 0 ? '#d43a2a' : '#e89b1c', 1, 0)))],
  cos: () => [cil(.27, .21, .75, 0, 0, 0, '#2f7a4d'), cil(.3, .3, .08, 0, .75, 0, '#22583a')],
  tufa: () => [bila(.55, 0, .4, 0, '#4f9a45', .85), bila(.4, .4, .3, .15, '#5fae50', .85), bila(.38, -.36, .3, -.12, '#438a3c', .85)],
  banca: () => [cub(1.8, .09, .5, 0, .42, 0, '#b97a42'), cub(1.8, .4, .08, 0, .58, -.25, '#b97a42'), cub(.1, .45, .45, -.7, 0, 0, '#3a4049'), cub(.1, .45, .45, .7, 0, 0, '#3a4049')],
  stalp: () => [cil(.07, .11, 4.6, 0, 0, 0, '#8d959e', 8), cub(1.5, .09, .09, -.7, 4.5, 0, '#8d959e'), cub(.6, .1, .25, -1.4, 4.42, 0, '#fff3c4')],
  copac: () => [cil(.16, .24, 1.5, 0, 0, 0, '#7b5434', 7), bila(1.15, 0, 2.4, 0, '#4d9a43'), bila(.85, .6, 2, .3, '#5aab4c'), bila(.8, -.5, 2.9, -.25, '#68b957')],
  copacIarna: () => [cil(.16, .24, 1.5, 0, 0, 0, '#6b4a30', 7), bila(1.15, 0, 2.4, 0, '#dfeaf1'), bila(.85, .6, 2, .3, '#cddde7'), bila(.8, -.5, 2.9, -.25, '#f7fbfd')],
  tufaIarna: () => [bila(.55, 0, .4, 0, '#dfeaf1', .85), bila(.4, .4, .3, .15, '#f4f9fc', .85), bila(.38, -.36, .3, -.12, '#cddde7', .85)],
  masina: () => [cub(1.75, .55, 3.9, 0, .32, 0, '#ffffff'), cub(1.5, .5, 1.95, 0, .87, -.2, GEAM), cub(1.44, .08, 1.7, 0, 1.36, -.2, '#ffffff'),
    cub(.35, .16, .06, -.6, .58, 1.95, '#fff6cf'), cub(.35, .16, .06, .6, .58, 1.95, '#fff6cf'), cub(.35, .16, .06, -.6, .58, -1.96, '#c22820'), cub(.35, .16, .06, .6, .58, -1.96, '#c22820'),
    ...[-.8, .8].flatMap(x => [-1.2, 1.2].map(z => roata(.35, x, z)))],
  duba: () => [cub(2, 1.75, 3.5, 0, .4, -.75, '#ffffff'), cub(1.96, .95, 1.5, 0, .4, 1.7, '#ffffff'), cub(1.8, .75, 1, 0, 1.33, 1.4, GEAM), cub(2.02, .28, 3.3, 0, 1, -.75, '#ffc400'),
    ...[-.9, .9].flatMap(x => [-1.5, 1.6].map(z => roata(.42, x, z)))],
  taraba: () => [cub(3, .8, 1.5, 0, 0, 0, '#a9743f'), ...[-1.4, 1.4].flatMap(x => [-.8, .8].map(z => cub(.08, 2.2, .08, x, 0, z, '#dfe3e6'))),
    ...Array.from({ length: 6 }, (_, i) => cub(.55, .1, 2.2, -1.375 + i * .55, 2.15, 0, i % 2 ? '#ffffff' : '#d8362a')),
    ...Array.from({ length: 10 }, (_, i) => bila(.21, -1.2 + (i % 5) * .6, .9, i < 5 ? -.35 : .3, ['#d43a2a', '#e8a11c', '#5fae50', '#7b3a86', '#e8d21c'][i % 5], 1, 0))],
  chiosc: () => [cub(3.4, 2.5, 2.4, 0, 0, 0, '#ffffff'), cub(2.6, 1, .08, 0, 1.1, 1.2, GEAM), cub(2.9, .1, .5, 0, 1, 1.4, '#c9ced3'), cub(3.8, .3, 3, 0, 2.5, 0, '#1b5fae'), cub(2.6, .5, .1, 0, 2.75, 1.45, '#ffc400')],
  casa: () => [cub(6, 3, 6, 0, 0, 0, '#ffffff'), acoperis(7, 2.3, 6.8, 3, '#b5472f'), cub(.7, 1.6, .7, 1.6, 3.8, -1.2, '#8f4a37'), cub(1.1, 2.1, .1, 0, 0, 3.02, '#6b4426'),
    ...[-1.9, 1.9].flatMap(x => [cub(1.2, 1.2, .1, x, 1.1, 3.02, GEAM), cub(1.2, 1.2, .1, x, 1.1, -3.02, GEAM), cub(.1, 1.2, 1.2, 3.02, 1.1, x, GEAM), cub(.1, 1.2, 1.2, -3.02, 1.1, x, GEAM)])],
  autobuz: () => [cub(2.5, 1.1, 9.6, 0, .4, 0, '#2468b4'), cub(2.4, 1.05, 9.4, 0, 1.5, 0, GEAM), cub(2.5, .4, 9.6, 0, 2.5, 0, '#f4f5f6'), ...[-3.2, 0, 3.2].map(z => cub(2.52, 1.05, .25, 0, 1.5, z, '#f4f5f6')),
    cub(1.6, .3, .1, 0, 2.55, 4.82, '#ffc400'), ...[-1.15, 1.15].flatMap(x => [-3, 3].map(z => roata(.5, x, z, .3)))],
  tramvai: () => [...[-3.6, 3.6].flatMap(z => [cub(2.3, 1.2, 6.8, 0, .4, z, '#c8322b'), cub(2.2, 1.05, 6.6, 0, 1.6, z, GEAM), cub(2.3, .4, 6.8, 0, 2.6, z, '#f1ead8'), cub(1.6, .35, 2, 0, 3, z, '#8d959e'), cub(2.32, .22, 6.8, 0, 1.38, z, '#f1ead8'),
    ...[-2, 0, 2].map(d => cub(2.32, 1.05, .22, 0, 1.6, z + d, '#f1ead8'))]), cub(1.9, 2, .6, 0, .5, 0, '#2a2f36')],
  umbrela: () => [cil(.05, .05, 2.1, 0, 0, 0, '#dfe3e6', 6), ...Array.from({ length: 8 }, (_, i) => { const g = new THREE.ConeGeometry(1.35, .6, 1, 1, true, i * Math.PI / 4, Math.PI / 4).translate(0, 2.2, 0); return vopseste(g, i % 2 ? '#ffffff' : '#e0483d'); }), cub(.75, .3, 1.8, 1.1, 0, .3, '#ffffff')],
  omzapada: () => [bila(.5, 0, .42, 0, '#f7fafc'), bila(.36, 0, 1.08, 0, '#f7fafc'), bila(.26, 0, 1.58, 0, '#f7fafc'), cub(.4, .3, .4, 0, 1.76, 0, '#2c3440'), cub(.07, .07, .3, 0, 1.55, .3, '#f26a22'), cub(1.3, .06, .06, 0, 1.12, 0, '#7b5434')],
  poarta: () => [cub(.14, 2, .14, -2.1, 0, 0, '#ffffff'), cub(.14, 2, .14, 2.1, 0, 0, '#ffffff'), cub(4.34, .14, .14, 0, 2, 0, '#ffffff'), cub(.08, .08, 1.2, -2.1, 0, -.6, '#c9ced3'), cub(.08, .08, 1.2, 2.1, 0, -.6, '#c9ced3'), cub(4.2, .08, .08, 0, 0, -1.2, '#c9ced3')],
  container: () => [cub(2.5, 2.5, 6.2, 0, .1, 0, '#ffffff'), ...[-1, 1].flatMap(x => Array.from({ length: 7 }, (_, i) => cub(.08, 2.1, .3, x * 1.28, .3, -2.7 + i * .9, '#d3d7da'))), cub(1.1, 2.2, .06, -.58, .25, 3.12, '#d3d7da'), cub(1.1, 2.2, .06, .58, .25, 3.12, '#d3d7da')],
  biserica: () => [cub(6.4, 4.6, 12, 0, 0, 0, '#f4efe4'), acoperis(7.2, 2.4, 12.4, 4.6, '#5f6d78'), cub(3.4, 8, 3.4, 0, 0, 4.6, '#f4efe4'), cil(0.1, 2.5, 3, 0, 8, 4.6, '#5f6d78', 8), cub(.14, 1.3, .14, 0, 11, 4.6, '#e0b23a'), cub(.75, .14, .14, 0, 11.75, 4.6, '#e0b23a'),
    cil(1.5, 1.5, 1.6, 0, 6, -2.5, '#f4efe4', 12), cil(.1, 1.8, 2, 0, 7.6, -2.5, '#5f6d78', 12), cub(1.3, 2.3, .1, 0, 0, 6.32, '#6b4426'), cub(.9, 1.4, .1, 0, 5.4, 6.32, GEAM), ...[-4, -1, 2].flatMap(z => [-3.22, 3.22].map(x => cub(.1, 2, .8, x, 1.5, z, GEAM)))],
  aur: () => [cub(1.15, .8, .85, 0, 0, 0, '#ffb300'), cub(1.22, .16, .92, 0, .72, 0, '#ffe27a'), cub(.16, .84, .9, -.35, 0, 0, '#fff3c4'), cub(.16, .84, .9, .35, 0, 0, '#fff3c4'), cub(.24, .28, .06, 0, .45, .45, '#6b4426')],
  bloc: () => {
    const g = [cub(18, 12.4, 6.4, 0, 0, 0, '#ffffff'), cub(18.4, .5, 6.8, 0, 12.4, 0, '#a9aeb3'), cub(2.4, 1.5, 2.4, 3, 12.9, 0, '#c9ccd0'), cub(1.7, 2.3, .15, 0, 0, 3.2, '#3a4049'), cub(2.6, .2, 1.3, 0, 2.4, 3.7, '#a9aeb3')];
    for (let e = 0; e < 4; e++) for (let i = 0; i < 6; i++) {
      const x = -7.5 + i * 3, y = 1 + e * 3; if (!(e === 0 && (i === 2 || i === 3))) g.push(cub(1.5, 1.4, .1, x, y, 3.21, GEAM));
      g.push(cub(1.5, 1.4, .1, x, y, -3.21, GEAM)); if (e && (i === 1 || i === 4)) g.push(cub(2.5, 1, .9, x, y - .45, 3.6, e % 2 ? '#d9b38a' : '#c7d3da'));
    }
    for (let e = 0; e < 4; e++) for (const s of [-1, 1]) g.push(cub(.1, 1.4, 1.5, s * 9.01, 1 + e * 3, 0, GEAM));
    return g;
  },
};
const NUANTE = {
  om: ['#d8433b', '#2f7de1', '#f0b429', '#3aa76d', '#8a5cc2', '#eceff1', '#e07a3a'],
  masina: ['#f1f3f4', '#c6322b', '#2c67b0', '#8b949c', '#3a4048', '#e0a92a', '#4a8f69'],
  casa: ['#f5e2bd', '#f0cbb0', '#d9e3d2', '#f4efe4', '#cfe0ea'], bloc: ['#ead9bf', '#d7dde0', '#e6c9b0', '#dcd9c8'], chiosc: ['#eef1f3'], container: ['#c8442f', '#2c67b0', '#3d8f63', '#e0a030', '#7d8790'],
};
const material = new THREE.MeshLambertMaterial({ vertexColors: true });
// Cladirile dintre camera si groapa ta devin strabatute de vedere (puncte rare), ca sa vezi mereu ce faci.
export const vedere = { value: new THREE.Vector4(0, 0, 0, 0) }; // x, z, raza, pornit
material.onBeforeCompile = sh => { sh.uniforms.uV = vedere;
  sh.vertexShader = 'varying vec3 vL;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;');
  sh.fragmentShader = 'varying vec3 vL;uniform vec4 uV;\n' + sh.fragmentShader.replace('void main() {', `void main() {
if(uV.w>0.&&vL.y>1.7){vec3 cam=cameraPosition;vec3 dir=vL-cam;float t=-cam.y/dir.y;vec2 sol=cam.xz+dir.xz*t;
float d=distance(sol,uV.xy)/uV.z;float a=smoothstep(.75,1.15,d);vec2 q=mod(floor(gl_FragCoord.xy),4.);
float b=mod(q.x*2.+q.y*3.+floor(q.y/2.)*5.+floor(q.x/2.)*7.,16.)/16.;if(max(a,.13)<=b)discard;}`); };
const cache = {};
const geo = t => cache[t] ??= mergeGeometries(MODELE[t]());

export class Obiecte extends THREE.Group {
  /** Tine toate obiectele in memorie, dar trimite la placa video doar pe cele din jurul camerei. */
  constructor(lista, { zapada = false } = {}) {
    super(); this.lista = lista.map(o => ({ ...o })); this.cad = new Map(); this.stare = []; this.q = new THREE.Quaternion(); this.v = new THREE.Vector3(); this.uno = new THREE.Vector3(); this.m = new THREE.Matrix4(); this.Y = new THREE.Vector3(0, 1, 0);
    this.pe = {}; const c = new THREE.Color(); lista.forEach((o, i) => (this.pe[o.t] ??= []).push(i)); this.pe.aur = [];
    const nr = Object.fromEntries(Object.entries(this.pe).map(([t, l]) => [t, l.length || 200]));
    this.plase = Object.fromEntries(Object.entries(nr).map(([t, n]) => { const im = new THREE.InstancedMesh(geo(zapada && MODELE[t + 'Iarna'] ? t + 'Iarna' : t), material, n); im.castShadow = !['con', 'lada'].includes(t); im.receiveShadow = true; im.frustumCulled = false; im.setColorAt(0, c); im.count = 0; this.add(im); return [t, im]; }));
    this.lista.forEach((o, i) => { const n = NUANTE[o.t]; c.set(n ? n[o.v % n.length] : '#ffffff'); this.pregateste(i, o, [c.r, c.g, c.b]); });
  }
  pregateste(id, o, cul = [1, 1, 1]) { const m = new Float32Array(16); this.stare[id] = { m, cul, viu: true }; this.pune(id, o.x, 0, o.z, this.q.setFromAxisAngle(this.Y, o.u ?? 0), 1); }
  pune(id, x, y, z, q, s) { this.m.compose(this.v.set(x, y, z), q, this.uno.setScalar(s)).toArray(this.stare[id].m); }
  aur(id, x, z) { if (this.stare[id]) return; this.lista[id] = { t: 'aur', x, z, u: id, v: 0, sus: 16 }; this.pe.aur.push(id); this.pregateste(id, this.lista[id]); }
  ascunde(id) { if (this.stare[id]) this.stare[id].viu = false; this.cad.delete(id); }
  cade(id, groapa) { const o = this.lista[id]; if (o && this.stare[id].viu) this.cad.set(id, { g: groapa, x: o.x, z: o.z, y: 0, vy: 0, a: 0, t: 0 }); }
  pas(dt, gropi, cx, cz, raza) {
    const ax = new THREE.Vector3(), q2 = new THREE.Quaternion();
    for (const id of this.pe.aur) { const o = this.lista[id]; if (this.cad.has(id) || !this.stare[id].viu) continue; o.sus = Math.max(0, o.sus - dt * 26); o.u += dt * 1.4; this.pune(id, o.x, o.sus + (o.sus ? 0 : .12), o.z, this.q.setFromAxisAngle(this.Y, o.u), 1.15); }
    for (const [id, f] of this.cad) {
      const o = this.lista[id], g = gropi[f.g]; f.t += dt; f.vy -= 32 * dt; f.y += f.vy * dt;
      const dx = g.x - f.x, dz = g.z - f.z, d = Math.hypot(dx, dz), k = 1 - Math.exp(-7 * dt); f.x += dx * k; f.z += dz * k;
      f.a = Math.min(1.5, f.a + dt * (d > .05 ? 2.6 : 1)); if (d > .01) { f.ax = dz / d; f.az = -dx / d; }
      ax.set(f.ax ?? 1, 0, f.az ?? 0).normalize(); q2.setFromAxisAngle(ax, f.a); this.pune(id, f.x, f.y, f.z, q2.multiply(this.q.setFromAxisAngle(this.Y, o.u)), Math.max(.35, 1 - f.t * .55));
      if (f.t > 1.3) this.ascunde(id);
    }
    const R = raza * raza;
    for (const t in this.pe) { const im = this.plase[t], M = im.instanceMatrix.array, C = im.instanceColor.array; let n = 0;
      for (const id of this.pe[t]) { const s = this.stare[id]; if (!s.viu || n >= im.instanceMatrix.count) continue; const dx = s.m[12] - cx, dz = s.m[14] - cz; if (dx * dx + dz * dz > R) continue; M.set(s.m, n * 16); C.set(s.cul, n * 3); n++; }
      im.count = n; im.visible = n > 0; im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = true; }
  }
  curata() { for (const c of this.children) c.dispose(); }
}
