import * as THREE from 'three';
import { H, SKINURI } from '../shared/config.js';
import { CENTRE, DRUMURI } from '../shared/oras.js';
import { Obiecte, vedere } from './obiecte.js';

const L = H + 6; // jumatatea terenului desenat
const VERDE = { P: '#86bd62', C: '#92c46d', B: '#9cc67b', T: '#d9cdb8', S: '#646d78', F: '#6fb556', D: '#a9a59c', A: '#a3c983', L: '#ecd9a4' };
const ZAPADA = { ...VERDE, P: '#e6eef3', C: '#eaf1f5', B: '#e3ebf0', T: '#d7dcdf', F: '#dde9ef', A: '#e9f0f4' };
/** Culorile si lumina fiecarui tip de oras. */
const TEMA = {
  oras:    { sosea: '#59626d', verde: VERDE, camp: '#8fbf6b', cer: '#9fb6c4', soare: '#fff0d6', putere: 2.5, amb: 1.75 },
  sat:     { sosea: '#a58c6b', verde: { ...VERDE, C: '#8fbf5f', P: '#7fb755' }, camp: '#a9c566', cer: '#b8cfd6', soare: '#ffe9bd', putere: 2.7, amb: 1.6, pamant: true },
  litoral: { sosea: '#6b7078', verde: VERDE, camp: '#4aa9c9', cer: '#a6d5e3', soare: '#fff4dc', putere: 2.8, amb: 1.9 },
  iarna:   { sosea: '#6c7782', verde: ZAPADA, camp: '#e8f0f4', cer: '#c5d3dd', soare: '#fff3e6', putere: 1.9, amb: 1.75 },
  port:    { sosea: '#555b63', verde: VERDE, camp: '#3f7f9c', cer: '#d9a988', soare: '#ffc48a', putere: 2.7, amb: 1.45 },
};
const pz = document.createElement('canvas');
function deseneazaHarta({ plan, tram, tema }) { // carosabil, trotuare si marcaje, intr-o singura textura
  const N = Math.min(screen.width, screen.height) < 600 ? 2048 : 4096, c = pz, T = TEMA[tema]; c.width = c.height = N; const g = c.getContext('2d'), k = N / (2 * L);
  g.scale(k, k); g.translate(L, L);
  const d = (f, x, z, w, h) => { g.fillStyle = f; g.fillRect(x, z, w, h); };
  d(T.sosea, -L, -L, 2 * L, 2 * L);
  plan.forEach((r, iz) => r.forEach(({ t, q }, ix) => { g.save(); g.translate(CENTRE[ix], CENTRE[iz]);
    g.fillStyle = '#e7e9ea'; g.beginPath(); g.roundRect(-12.3, -12.3, 24.6, 24.6, 1.4); g.fill(); g.fillStyle = '#c3c7ca'; g.beginPath(); g.roundRect(-12, -12, 24, 24, 1.2); g.fill();
    g.strokeStyle = '#b4b9bd'; g.lineWidth = .07; g.beginPath(); for (let i = -11; i <= 11; i += 1) { g.moveTo(i, -12); g.lineTo(i, 12); g.moveTo(-12, i); g.lineTo(12, i); } g.stroke();
    const co = Math.round(Math.cos(q * Math.PI / 2)), si = Math.round(Math.sin(q * Math.PI / 2)); g.transform(co, -si, si, co, 0, 0); // aceeasi rotatie ca la obiecte
    d(T.verde[t], -10.8, -10.8, 21.6, 21.6);
    if (t === 'P') { g.strokeStyle = '#dccfae'; g.lineWidth = 2; g.beginPath(); g.moveTo(-10.8, -10.8); g.lineTo(10.8, 10.8); g.moveTo(10.8, -10.8); g.lineTo(-10.8, 10.8); g.stroke();
      for (const [f, r] of [['#dccfae', 5], ['#dfe5e8', 2.4], [tema === 'iarna' ? '#bfe0ee' : '#5db1d6', 2]]) { g.fillStyle = f; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); } }
    if (t === 'B') d('#c3c7ca', -10.8, -1.3, 21.6, 2.6);
    if (t === 'C') { d('#c3c7ca', -10.8, -1.2, 21.6, 2.4); d('#c3c7ca', -.5, -10.8, 1, 21.6); }
    if (t === 'S') for (const r of [-7.5, 0, 7.5]) for (let i = -4; i <= 3; i++) d('#eef0f1', i * 3.1 + 1.5, r - 2.4, .14, 4.8);
    if (t === 'F') { if (tema !== 'iarna') for (let i = 0; i < 6; i += 2) d('#7cc062', -7.6, -9 + i * 3, 15.2, 3); g.strokeStyle = '#ffffff'; g.lineWidth = .18; g.strokeRect(-7.6, -9, 15.2, 18); g.beginPath(); g.moveTo(-7.6, 0); g.lineTo(7.6, 0); g.moveTo(2.4, 0); g.arc(0, 0, 2.4, 0, 6.2832); g.stroke(); g.strokeRect(-3.6, -9, 7.2, 3); g.strokeRect(-3.6, 6, 7.2, 3); }
    if (t === 'D') { g.strokeStyle = '#8e8a81'; g.lineWidth = .1; g.beginPath(); for (let i = -7.2; i < 10; i += 3.6) { g.moveTo(i, -10.8); g.lineTo(i, 10.8); g.moveTo(-10.8, i); g.lineTo(10.8, i); } g.stroke(); d('#e6b422', -3.3, -10.8, .22, 21.6); d('#e6b422', 3.1, -10.8, .22, 21.6); }
    if (t === 'A') { d('#c3c7ca', -1.6, 3, 3.2, 7.8); d('#c3c7ca', -5.6, 6.6, 11.2, 3.4); }
    if (t === 'L') { d('#7cc7dd', -10.8, 8.9, 21.6, 1.9); d('#ffffff', -10.8, 8.7, 21.6, .3); }
    g.restore(); }));
  const alb = T.pamant ? '#c6b18f' : '#eef0f1';
  for (const D of DRUMURI) for (const C of CENTRE) {
    if (T.pamant) { for (const s of [-1.1, 1.1]) { d('#94795a', D + s - .25, C - 12, .5, 24); d('#94795a', C - 12, D + s - .25, 24, .5); } continue; }
    for (let i = -8; i < 9; i += 3) { if (D !== tram) d(alb, D - .08, C + i, .16, 1.6); d(alb, C + i, D - .08, 1.6, .16); }
    for (const s of [-1, 1]) for (let i = -3.3; i < 3.5; i += 1.1) { d('#f4f5f6', D + i, C + s * 10.6 - .9, .6, 1.8); d('#f4f5f6', C + s * 10.6 - .9, D + i, 1.8, .6); }
  }
  if (tram != null) for (const s of [-1.7, 1.7]) for (const r of [-.7, .7]) d('#363d46', tram + s + r - .08, -L, .16, 2 * L);
  return c;
}
const inel = (i, e, cul, n = 72) => { // buza gropii, pe segmente colorate dupa aspect
  const g = new THREE.RingGeometry(i, e, n, 1).toNonIndexed().rotateX(-Math.PI / 2), p = g.attributes.position.count, a = new Float32Array(p * 3), c = new THREE.Color();
  for (let v = 0; v < p; v++) { const seg = Math.floor(v / 6); c.set(cul[Math.floor(seg / (n / 24)) % cul.length]); a.set([c.r, c.g, c.b], v * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
};
const putGeo = (() => { const g = new THREE.CylinderGeometry(1, .82, 1, 48, 6, true).translate(0, -.5, 0), p = g.attributes.position, a = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const y = -p.getY(i); c.set(y < .02 ? '#8d8378' : y < .2 ? '#6b5645' : y < .4 ? '#463729' : y < .6 ? '#281f18' : '#0c0a09'); a.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; })();

export class Scena {
  constructor(canvas) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap;
    this.s = new THREE.Scene(); this.s.background = new THREE.Color('#9fb6c4'); this.s.fog = new THREE.Fog('#9fb6c4', 90, 210);
    this.cam = new THREE.PerspectiveCamera(42, 1, 1, 400);
    this.s.add(this.amb = new THREE.HemisphereLight('#eaf4ff', '#9a8f7c', 1.75));
    this.soare = new THREE.DirectionalLight('#fff0d6', 2.5); this.soare.castShadow = true; this.soare.shadow.mapSize.set(2048, 2048); this.soare.shadow.bias = -.0006; this.soare.shadow.normalBias = .05;
    this.s.add(this.soare, this.soare.target);
    this.uG = { value: Array.from({ length: 10 }, () => new THREE.Vector3(0, 0, -1)) };
    this.tex = new THREE.CanvasTexture(pz); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8; const mat = new THREE.MeshLambertMaterial({ map: this.tex });
    mat.onBeforeCompile = sh => { sh.uniforms.uG = this.uG;
      sh.vertexShader = 'varying vec2 vXZ;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvXZ=(modelMatrix*vec4(position,1.)).xz;');
      sh.fragmentShader = 'varying vec2 vXZ;uniform vec3 uG[10];\n' + sh.fragmentShader.replace('void main() {', 'void main() {\nfor(int i=0;i<10;i++){if(uG[i].z>0.&&distance(vXZ,uG[i].xy)<uG[i].z)discard;}'); };
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(2 * L, 2 * L).rotateX(-Math.PI / 2), mat); sol.receiveShadow = true; this.s.add(sol);
    const camp = this.camp = new THREE.MeshLambertMaterial({ color: '#8fbf6b' });
    for (const [x, z, w, h] of [[0, -L - 150, 700, 300], [0, L + 150, 700, 300], [-L - 150, 0, 300, 2 * L], [L + 150, 0, 300, 2 * L]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), camp); m.position.set(x, 0, z); this.s.add(m); }
    this.gropi = []; this.zona = new THREE.Vector3(); this.scala = 1.3; this.umbra = 0;
    addEventListener('resize', () => this.masoara()); this.masoara();
  }
  /** Daca aparatul nu tine pasul, scade intai rezolutia, apoi umbrele. */
  adapteaza(dt) {
    if (dt > .2 || document.hidden) { this.nc = this.sc = 0; return; }
    this.nc = (this.nc ?? 0) + 1; this.sc = (this.sc ?? 0) + dt; if (this.sc < 2.5) return; const med = this.sc / this.nc; this.nc = this.sc = 0;
    if (med > .023) { if ((this.cal ?? 1.75) > 1) { this.cal = Math.max(1, Math.min(this.cal ?? 1.75, devicePixelRatio) - .35); this.masoara(); } else if (this.soare.shadow.mapSize.x > 1024) { this.soare.shadow.mapSize.set(1024, 1024); this.soare.shadow.map?.dispose(); this.soare.shadow.map = null; } else if (med > .03) this.soare.castShadow = false; }
  }
  masoara() { this.w = innerWidth; this.h = innerHeight; this.r.setPixelRatio(Math.min(devicePixelRatio, this.cal ?? 1.75)); this.r.setSize(this.w, this.h, false); this.cam.aspect = this.w / this.h; this.cam.updateProjectionMatrix(); }
  incarca(oras, jucatori, eu = -1) {
    const T = TEMA[oras.tema]; deseneazaHarta(oras); this.tex.needsUpdate = true; this.camp.color.set(T.camp); this.s.background.set(T.cer); this.s.fog.color.set(T.cer); this.soare.color.set(T.soare); this.soare.intensity = T.putere; this.amb.intensity = T.amb;
    if (this.ob) { this.s.remove(this.ob); this.ob.curata(); }
    for (const g of this.gropi) this.s.remove(g.grup);
    this.s.add(this.ob = new Obiecte(oras.obiecte, { zapada: oras.tema === 'iarna' })); for (const v of this.uG.value) v.z = -1; this.eu = eu; this.scala = 1.3; this.sarit = true;
    this.gropi = jucatori.map((j, i) => {
      const cul = (SKINURI.find(s => s.id === j.skin) ?? SKINURI[0]).c, grup = new THREE.Group();
      const put = new THREE.Mesh(putGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }));
      const fund = new THREE.Mesh(new THREE.CircleGeometry(.84, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0c0a09' }));
      const buza = new THREE.Mesh(inel(.97, 1.1, cul), new THREE.MeshBasicMaterial({ vertexColors: true })); buza.position.y = .04;
      // conturul se vede si prin cladiri, ca sa nu-ti pierzi groapa
      const prin = new THREE.Mesh(buza.geometry, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: i === eu ? .6 : .3, depthTest: false })); prin.position.y = .04; prin.renderOrder = 5;
      grup.add(put, fund, buza, prin); this.s.add(grup);
      return { grup, put, fund, buza, prin, x: 0, z: 0, r: 1.3, viu: true, vazut: false, i };
    });
  }
  /** Muta gropile vizuale; r creste lin. */
  groapa(i, x, z, r, viu, dt, scut = false) {
    const g = this.gropi[i]; g.vazut = true; g.buza.visible = !scut || performance.now() % 400 < 260; g.x = x; g.z = z; g.viu = viu; const tinta = viu ? r : 0;
    g.r = dt ? g.r + (tinta - g.r) * (1 - Math.exp(-(viu ? 9 : 5) * dt)) : tinta;
    g.grup.visible = g.r > .08; this.uG.value[i].set(x, z, g.r > .08 ? g.r : -1);
    const ad = Math.max(3, g.r * 2.1); g.grup.position.set(x, 0, z); g.put.scale.set(g.r, ad, g.r); g.fund.scale.set(g.r, 1, g.r); g.fund.position.y = -ad + .01; g.buza.scale.set(g.r, 1, g.r); g.prin.scale.set(g.r, 1, g.r);
  }
  /** Groapa iesita din raza vizuala: serverul nu mai spune unde e. */
  ascunde(i) { const g = this.gropi[i]; g.vazut = false; g.grup.visible = false; this.uG.value[i].z = -1; }
  camera(x, z, r, dt, ofs = 0) {
    vedere.value.set(x, z, r * 1.6 + 4, 1);
    const k = this.sarit ? 1 : 1 - Math.exp(-6 * dt); this.sarit = false;
    this.zona.x += (x - this.zona.x) * k; this.zona.z += (z - this.zona.z) * k; this.scala += (r - this.scala) * Math.min(1, k * .4 + (k === 1 ? 1 : 0));
    const y = (19 + this.scala * 6.2) * (this.w < this.h ? 1.3 : 1);
    this.cam.position.set(this.zona.x, y, this.zona.z + y * .56); this.cam.lookAt(this.zona.x, 0, this.zona.z);
    if (ofs) this.cam.setViewOffset(this.w, this.h, ofs, 0, this.w, this.h); else this.cam.clearViewOffset();
    const s = y * 1.05, c = this.soare.shadow.camera; if (Math.abs(this.umbra - s) > 3) { this.umbra = s; Object.assign(c, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 260 }); c.updateProjectionMatrix(); }
    this.soare.target.position.copy(this.zona); this.soare.position.set(this.zona.x - 45, 90, this.zona.z - 30);
  }
  ecran(x, z, y = 0) { const v = new THREE.Vector3(x, y, z).project(this.cam); return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h]; }
  deseneaza(dt) { this.ob?.pas(dt, this.gropi, this.zona.x, this.zona.z - this.cam.position.y * .15, this.cam.position.y * Math.max(1.3, 1.05 * this.cam.aspect * .85) + 14); this.r.render(this.s, this.cam); }
}
