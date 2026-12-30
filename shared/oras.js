import { H, CARTIERE, PAS, TIPURI } from './config.js';

export function rng(seed) { // mulberry32: pentru harta (publica)
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function rng128([a, b, c, d]) { // sfc32: pentru noroc (secret pe server; 128 de biti, nu se poate ghici din harta)
  const f = () => { a |= 0; b |= 0; c |= 0; d |= 0; const t = (((a + b) | 0) + d) | 0; d = (d + 1) | 0; a = b ^ (b >>> 9); b = (c + (c << 3)) | 0; c = (c << 21) | (c >>> 11); c = (c + t) | 0; return (t >>> 0) / 4294967296; };
  for (let i = 0; i < 20; i++) f(); return f;
}
export const CENTRE = Array.from({ length: CARTIERE }, (_, i) => (i - (CARTIERE - 1) / 2) * PAS);
export const DRUMURI = Array.from({ length: CARTIERE + 1 }, (_, i) => (i - CARTIERE / 2) * PAS);

/* C case, B blocuri, P parc, T piata, S parcare, F teren de fotbal, D depozit, A biserica, L plaja */
export const TEME = {
  oras:    { nume: 'Oraș',    c: { C: 5, B: 6, P: 3, T: 3, S: 3, F: 1.5, D: 1.5, A: .7 } },
  sat:     { nume: 'Sat',     c: { C: 10, P: 3, T: 2, F: 2, D: .7, A: 1.4, S: .5 } },
  litoral: { nume: 'Litoral', c: { L: 7, B: 4, T: 3, S: 2.5, P: 2, C: 2, F: .7 } },
  iarna:   { nume: 'Iarnă',   c: { C: 6, B: 4, P: 4, T: 3, S: 2, F: 1, A: 1 } },
  port:    { nume: 'Port',    c: { D: 8, S: 3, B: 3, T: 2, C: 2, P: 1.5 } },
};
const Q = Math.PI / 2;

/** Acelasi seed => acelasi oras, pe server si pe client. Obiect: {t,x,z,u,v} */
export function genereazaOras(seed) {
  const r = rng(seed), o = [], j = n => (r() - .5) * 2 * n;
  const tema = Object.keys(TEME)[Math.floor(r() * 5)], g = Object.entries(TEME[tema].c), tot = g.reduce((s, [, v]) => s + v, 0);
  const alege = () => { let k = r() * tot; for (const [t, v] of g) if ((k -= v) <= 0) return t; return g[0][0]; };
  const plan = CENTRE.map(() => CENTRE.map(() => ({ t: alege(), q: Math.floor(r() * 4) })));
  const tram = tema === 'sat' ? null : DRUMURI[1 + Math.floor(r() * (CARTIERE - 1))];
  const pune = (t, x, z, u = 0) => { if (Math.abs(x) < H && Math.abs(z) < H) o.push({ t, x, z, u, v: Math.floor(r() * 1000) }); };
  const plin = tema === 'sat' ? .22 : .36; // cat de dese sunt masinile parcate

  plan.forEach((rand, iz) => rand.forEach(({ t: tip, q }, ix) => {
    const cx = CENTRE[ix], cz = CENTRE[iz], c = Math.round(Math.cos(q * Q)), s = Math.round(Math.sin(q * Q));
    const loc = (t, x, z, u = 0) => pune(t, cx + x * c + z * s, cz - x * s + z * c, u + q * Q); // cartierul e rotit la intamplare
    const lume = (n, d) => { for (let i = 0; i < n; i++) loc('om', j(d), j(d), r() * 6); };
    if (tip === 'B') {
      const unul = r() < .25; loc('bloc', 0, -6, 0); if (!unul) loc('bloc', 0, 6, Math.PI); else { for (let i = -2; i <= 2; i++) loc(r() < .5 ? 'masina' : 'copac', i * 4, 6.5); lume(4, 3); }
      for (let i = -2; i <= 2; i++) { loc('tufa', i * 4 + j(.6), j(.4)); if (r() < .6) loc('om', i * 4 + 2 + j(1), j(1), r() * 6); }
      loc('banca', -10.2, 0, Q); loc('banca', 10.2, 0, Q); loc('cos', -10.2, 2.3); loc('cos', 10.2, -2.3);
    } else if (tip === 'C') {
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        if (r() < .82) loc('casa', sx * 6, sz * 6, sz > 0 ? 0 : Math.PI); else { for (let i = 0; i < 3; i++) loc('copac', sx * (4 + i * 2.2), sz * 6 + j(2)); for (let i = 0; i < 4; i++) loc('lada', sx * 6 + j(3), sz * 4 + j(.6), r() * 3); }
        loc('copac', sx * 1.2 + j(.3), sz * 8 + j(1)); loc('tufa', sx * 10.2, sz * 2 + j(.5)); loc('tufa', sx * 10.2, sz * 4 + j(.4)); loc('lada', sx * 3 + j(1), sz + j(.4), r() * 3);
      }
      if (r() < .7) loc('masina', -6, 0, Q); lume(3, 2.5); if (tema === 'iarna') for (let i = 0; i < 3; i++) loc('omzapada', j(9), j(1.2), j(1));
    } else if (tip === 'P') {
      const n = 9 + Math.floor(r() * 9);
      for (let i = 0; i < n; i++) { const a = r() * 6.283, d = 6 + r() * 6; loc('copac', Math.max(-10, Math.min(10, Math.cos(a) * d * 1.2)), Math.max(-10, Math.min(10, Math.sin(a) * d * 1.2))); }
      for (let i = 0; i < 4; i++) { loc('banca', Math.cos(i * Q) * 3.6, Math.sin(i * Q) * 3.6, i * Q + Q); loc('cos', Math.cos(i * Q + .5) * 4, Math.sin(i * Q + .5) * 4); }
      lume(6 + Math.floor(r() * 9), 9); for (let i = 0; i < 9; i++) loc(tema === 'iarna' && r() < .6 ? 'omzapada' : 'tufa', j(10), j(10), j(1));
    } else if (tip === 'T') {
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 2; b++) {
        if (r() < .85) loc('taraba', b * 5.4 - 2.7, a * 7, 0);
        for (let k = 0; k < 3; k++) loc('lada', b * 5.4 - 2.7 + j(2), a * 7 + 2 + r(), r() * 3); loc('om', b * 5.4 - 2.7 + j(2), a * 7 + 3.2 + j(.4), r() * 6);
      }
      loc('chiosc', 10, -3.5, Q); loc('duba', 10, 3.8, 0);
    } else if (tip === 'S') {
      const d = .5 + r() * .45; for (let i = -3; i <= 3; i++) for (const z of [-7.5, 0, 7.5]) if (r() < d) loc(r() < .1 ? 'duba' : 'masina', i * 3.1, z, r() < .5 ? 0 : Math.PI);
      for (let i = 0; i < 7; i++) loc('con', j(10), (r() < .5 ? -3.7 : 3.7) + j(.4)); lume(3, 9); loc('chiosc', -9.5, 10, 0);
    } else if (tip === 'F') {
      loc('poarta', 0, -8.6, 0); loc('poarta', 0, 8.6, Math.PI); lume(14, 7); for (const s of [-1, 1]) for (const z of [-6, -2, 2, 6]) { loc('banca', s * 9.6, z, s > 0 ? -Q : Q); if (r() < .7) loc('om', s * 8.4, z + j(1), r() * 6); }
      for (let i = 0; i < 8; i++) loc('con', j(6), j(7));
    } else if (tip === 'D') {
      for (const x of [-8, -4.6, 4.6, 8]) for (const z of [-6.6, 6.6]) if (r() < .8) loc('container', x, z, 0); for (let i = 0; i < 12; i++) loc('lada', j(2.2), j(9), r() * 3);
      if (r() < .8) loc('duba', 0, j(6), r() < .5 ? 0 : Math.PI); lume(4, 2.4); for (let i = 0; i < 6; i++) loc('con', j(10), j(1));
    } else if (tip === 'A') {
      loc('biserica', 0, -2.5, 0); for (const s of [-1, 1]) for (const z of [-8, -4, 0, 4, 8]) loc(r() < .75 ? 'copac' : 'tufa', s * 8.4, z + j(.8)); for (let i = 0; i < 9; i++) loc('om', j(4), 8 + j(2), r() * 6); loc('banca', -5, 8.5, 0); loc('banca', 5, 8.5, 0);
    } else if (tip === 'L') {
      for (let a = -2; a <= 2; a++) for (let b = -1; b <= 1; b++) { if (r() < .8) loc('umbrela', a * 4.2 + j(.5), b * 6 + j(.6), r() * 3); if (r() < .7) loc('om', a * 4.2 + 1.5, b * 6 + 1.5 + j(.6), r() * 6); if (r() < .35) loc('lada', a * 4.2 - 1.4, b * 6 + j(1), r() * 3); }
      loc('chiosc', 9.5, -9.5, 0); for (let i = 0; i < 4; i++) loc('copac', -10, -8 + i * 5.3);
    }
    for (const s of [-1, 1]) for (const d of [-8, 0, 8]) { // trotuarul din jur
      if (d) { loc('stalp', s * 11.5, d, s > 0 ? 0 : Math.PI); loc('stalp', d, s * 11.5, s > 0 ? -Q : Q); }
      if (r() < .7) loc('om', s * 11.3, d + 3 + j(1.5), r() * 6); if (r() < .7) loc('om', d + 3 + j(1.5), s * 11.3, r() * 6);
      if (r() < .3) loc('cos', s * 11.4, d - 2); if (r() < .3) loc('cos', d - 2, s * 11.4);
    }
  }));
  for (const d of DRUMURI) for (const c of CENTRE) {
    for (const s of [-1, 1]) for (const k of [-7, 0, 7]) {
      if (d !== tram && r() < plin) pune(r() < .12 ? 'duba' : 'masina', d + s * 2.9, c + k + j(.8), s > 0 ? 0 : Math.PI);
      if (r() < plin) pune(r() < .12 ? 'duba' : 'masina', c + k + j(.8), d + s * 2.9, s > 0 ? Q : -Q);
    }
    if (r() < .4) for (let i = 0; i < 6; i++) pune('con', c + i * 1.1 - 3, d + j(.15));
    if (r() < .4 && d !== tram) for (let i = 0; i < 6; i++) pune('con', d + j(.15), c + i * 1.1 - 3);
    if (d !== tram && r() < .1) pune('autobuz', d + .4, c + j(3)); 
  }
  if (tram != null) for (const c of CENTRE) if (r() < .5) pune('tramvai', tram + (r() < .5 ? 1.7 : -1.7), c + j(4));
  return { tema, plan, tram, obiecte: o };
}

/** Locuri de start la intamplare, dar cu cantitati apropiate de mancare mica in jur. */
export function locuriDeStart(oras, n, r) {
  const mici = oras.obiecte.filter(o => TIPURI[o.t].raza <= 1.25), L = H - 8, cand = [];
  for (let i = 0; i < 360; i++) { const x = (r() - .5) * 2 * L, z = (r() - .5) * 2 * L; let v = 0; for (const o of mici) if ((o.x - x) ** 2 + (o.z - z) ** 2 < 196) v += TIPURI[o.t].p; cand.push({ x, z, v }); }
  const m = [...cand].sort((a, b) => a.v - b.v)[Math.floor(cand.length * .6)].v; // tinta: ceva mai bine decat media
  cand.sort((a, b) => Math.abs(a.v - m) - Math.abs(b.v - m));
  for (let dist = 58; ; dist *= .9) { const al = []; for (const c of cand.slice(0, 100)) if (al.every(a => Math.hypot(a.x - c.x, a.z - c.z) >= dist)) { al.push(c); if (al.length === n) { for (let i = n - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [al[i], al[k]] = [al[k], al[i]]; } return al; } } }
}
