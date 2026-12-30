import { TIPURI, H, DURATA, RAPORT_INGHITIRE, RITM, SANSE, razaDinPuncte, viteza } from './config.js';
import { genereazaOras, locuriDeStart, rng128 } from './oras.js';

const sutimi = v => Math.round(v * 100) / 100;

/**
 * Simularea completa, fara retea si fara bani. E determinista: aceleasi {harta, noroc, jucatori} si aceleasi
 * comenzi la aceiasi pasi dau acelasi rezultat, deci orice meci poate fi rejucat si verificat (unelte/verifica-meci.mjs).
 * `harta` e publica de la start; `noroc` ramane secret pe server pana la final.
 */
export class Joc {
  constructor({ harta, noroc, jucatori, durata = DURATA }) {
    this.harta = harta; this.timp = this.durata = durata; this.gata = false; this.nrPas = 0;
    this.r = rng128(noroc);
    const oras = genereazaOras(harta); this.oras = oras;
    this.obiecte = oras.obiecte.map(o => ({ t: o.t, x: o.x, z: o.z, raza: TIPURI[o.t].raza, p: TIPURI[o.t].p, viu: true }));
    this.mancate = []; this.eliminari = []; this.cazute = []; this.ordine = []; this.comenzi = [];
    this.urmAur = SANSE.aurPas;
    const start = locuriDeStart(oras, jucatori.length, this.r);
    this.gropi = jucatori.map((j, i) => ({ i, bot: !!j.bot, x: start[i].x, z: start[i].z, dx: 0, dz: 0, p: 0, r: razaDinPuncte(0), viu: true, vieti: SANSE.vieti, scut: 0, atins: 0,
      gand: this.r() * .4, isteata: j.bot ? Math.min(1, (j.istetime ?? .4) * (.4 + this.r() * 1.1)) : .5, foame: j.bot ? (j.foame ?? .7) * (.6 + this.r() * .6) : 1, bonus: 1, inghitit: 0 }));
  }
  /** Comanda unui om. Se noteaza, ca meciul sa poata fi rejucat. */
  comanda(i, x, z) {
    const g = this.gropi[i]; if (!g?.viu || typeof x !== 'number' || typeof z !== 'number' || !Number.isFinite(x) || !Number.isFinite(z)) return;
    x = sutimi(Math.max(-1, Math.min(1, x))); z = sutimi(Math.max(-1, Math.min(1, z)));
    this.directie(i, x, z); this.comenzi.push([this.nrPas, i, x, z]);
  }
  directie(i, x, z) { const g = this.gropi[i], l = Math.hypot(x, z), k = l > 1 ? 1 / l : 1; g.dx = x * k; g.dz = z * k; }
  /** Abandon. Intoarce false daca e singurul ramas (atunci castiga). */
  abandon(i) {
    const g = this.gropi[i]; if (!g.viu || this.gata || !this.gropi.some(h => h.viu && h !== g)) return false;
    g.viu = false; this.ordine.push(i); this.comenzi.push([this.nrPas, i, null]); return true;
  }
  pas(dt) {
    if (this.gata) return;
    this.nrPas++; this.timp = Math.max(0, this.timp - dt); const trecut = this.durata - this.timp;
    const vii = this.gropi.filter(g => g.viu), pesteTot = [...vii].sort((a, b) => b.p - a.p);
    pesteTot.forEach((g, loc) => { g.bonus = (1 + SANSE.urmaritor * loc / Math.max(1, pesteTot.length - 1)) * (this.timp <= SANSE.dublu ? 2 : 1); });
    if ((this.urmAur -= dt) <= 0 && this.timp > 5) {
      this.urmAur = SANSE.aurPas;
      const L = H - 3; for (const g of vii) {
        const u = this.r() * 6.2832, d = g.r + 7 + this.r() * 7, x = sutimi(Math.max(-L, Math.min(L, g.x + Math.cos(u) * d))), z = sutimi(Math.max(-L, Math.min(L, g.z + Math.sin(u) * d)));
        this.obiecte.push({ t: 'aur', x, z, raza: TIPURI.aur.raza, p: 0, viu: true }); this.cazute.push([this.obiecte.length - 1, x, z]);
      }
    }
    for (const g of vii) {
      if (g.scut > 0) g.scut -= dt;
      if (g.bot && (g.gand -= dt) <= 0) this.gandeste(g);
      const v = viteza(g.r) * dt * (g.bot ? RITM.vitezaBoti : 1);
      g.x = Math.max(-H, Math.min(H, g.x + g.dx * v)); g.z = Math.max(-H, Math.min(H, g.z + g.dz * v));
    }
    for (let id = 0; id < this.obiecte.length; id++) {
      const o = this.obiecte[id]; if (!o.viu) continue; let cine = null, best = Infinity;
      for (const g of vii) { if (g.r < o.raza) continue; const dx = g.x - o.x, dz = g.z - o.z, d = dx * dx + dz * dz, R = g.r * .88; if (d < R * R && d < best) { best = d; cine = g; } }
      if (cine) { o.viu = false; this.puncte(cine, o.t === 'aur' ? this.valoareAur(cine) : o.p * cine.bonus); this.mancate.push([id, cine.i]); }
    }
    if (trecut >= RITM.protectie) {
      vii.sort((a, b) => b.r - a.r || a.i - b.i);
      for (const a of vii) for (const b of vii) {
        if (a === b || !a.viu || !b.viu || a.scut > 0 || b.scut > 0 || a.r < b.r * RAPORT_INGHITIRE || Math.hypot(a.x - b.x, a.z - b.z) >= a.r * .95) continue;
        a.inghitit++; this.puncte(a, 10 + b.p * .3); b.vieti--;
        if (b.vieti <= 0) { b.viu = false; this.ordine.push(b.i); this.eliminari.push([a.i, b.i, 1]); }
        else { b.p *= SANSE.pastreaza; b.r = razaDinPuncte(b.p); b.scut = 4; b.dx = b.dz = 0; [b.x, b.z] = this.locSigur(b); this.eliminari.push([a.i, b.i, 0]); }
      }
    }
    if (this.timp <= 0 || this.gropi.filter(g => g.viu).length <= 1) this.gata = true;
  }
  valoareAur(g) { let lider = 0; for (const h of this.gropi) if (h.viu && h.p > lider) lider = h.p; return SANSE.aurMinim + (lider - g.p) * SANSE.aurApropie; }
  locSigur(b) { // cel mai departat de ceilalti, din 12 locuri la intamplare
    let bun = [0, 0], best = -1;
    for (let k = 0; k < 12; k++) { const x = sutimi((this.r() - .5) * 2 * (H - 8)), z = sutimi((this.r() - .5) * 2 * (H - 8)); let d = Infinity; for (const g of this.gropi) if (g.viu && g !== b) d = Math.min(d, Math.hypot(g.x - x, g.z - z) - g.r); if (d > best) { best = d; bun = [x, z]; } }
    return bun;
  }
  puncte(g, p) { g.p += p * g.foame; g.r = razaDinPuncte(g.p); g.atins = this.timp; }
  /** Indici de la locul 1 la ultimul. La egalitate castiga cine a ajuns primul la scor. */
  clasament() {
    return [...this.gropi.filter(g => g.viu).sort((a, b) => b.p - a.p || b.atins - a.atins || a.i - b.i).map(g => g.i), ...[...this.ordine].reverse()];
  }
  gandeste(g) {
    g.gand = .25 + this.r() * (1.3 - g.isteata);
    const atent = this.r() < .25 + g.isteata * .7; let fx = 0, fz = 0;
    for (const h of this.gropi) {
      if (!atent || !h.viu || h === g || h.r < g.r * RAPORT_INGHITIRE) continue;
      const d = Math.hypot(h.x - g.x, h.z - g.z) || 1; if (d < h.r + 5 * g.isteata + 1) { fx += (g.x - h.x) / d; fz += (g.z - h.z) / d; }
    }
    if (fx || fz) {
      if (Math.abs(g.x) > H - 6) fx -= Math.sign(g.x) * .8; if (Math.abs(g.z) > H - 6) fz -= Math.sign(g.z) * .8;
      const l = Math.hypot(fx, fz) || 1; this.directie(g.i, fx / l, fz / l); return;
    }
    let bun = null, best = 0; const aur = this.valoareAur(g);
    const vezi = (t, val) => { const s = val / (Math.hypot(t.x - g.x, t.z - g.z) + 2.5) ** 1.25 * (1 - this.r() * (1 - g.isteata)); if (s > best) { best = s; bun = t; } };
    for (const o of this.obiecte) if (o.viu && o.raza <= g.r) vezi(o, o.t === 'aur' ? aur : o.p);
    for (const h of this.gropi) if (h.viu && h !== g && h.scut <= 0 && g.r >= h.r * RAPORT_INGHITIRE && Math.hypot(h.x - g.x, h.z - g.z) < g.r + 3 + 7 * g.isteata) vezi(h, (10 + h.p * .3) * .6);
    if (!bun) return;
    const x = bun.x - g.x, z = bun.z - g.z, l = Math.hypot(x, z) || 1, f = Math.min(1, l / 1.2); this.directie(g.i, x / l * f, z / l * f);
  }
}
