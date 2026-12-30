import { randomInt, randomUUID } from './noroc.js';
import { MIZE, LOCURI, COMISION, ASTEPTARE_OAMENI, TICK, SKINURI, RAZA_VEDERE } from '../shared/config.js';
import { Joc } from '../shared/joc.js';
import { secretNou, amprenta, seminte } from './noroc.js';

const NUME = ['Costel', 'Mirela', 'Gigi', 'Dorina', 'Nelu', 'Ancuța', 'Sorin', 'Vali', 'Oana', 'Titi', 'Lavinia', 'Bebe', 'Relu', 'Corina', 'Marcel', 'Geta', 'Fane', 'Luminița'];
const LITERE = 'ABCDEFGHJKLMNPRSTUVXZ';
const rot = n => Math.round(n * 100) / 100;
/** Cat de buni sunt botii la o masa de un anumit nivel: 1000 = incepator, 1500+ = foarte buni. */
export const putereBoti = nivel => { const k = Math.max(0, Math.min(1, (nivel - 900) / 600)); return { istetime: .3 + .6 * k, foame: .5 + .5 * k }; };

export class Camere {
  /** viteza > 1 doar in teste */
  constructor(baza, { viteza = 1, durata, asteptare = ASTEPTARE_OAMENI, boti = true } = {}) {
    this.baza = baza; this.toate = new Set(); this.op = { viteza, durata, asteptare, boti };
    this.ceas = setInterval(() => { for (const c of [...this.toate]) try { c.pas(); } catch (e) { console.error('Camera oprita:', e); c.anuleaza(); } }, 1000 / TICK);
  }
  opreste() { clearInterval(this.ceas); }
  poateIntra(s, miza) {
    if (s.camera) return 'Ești deja într-o cameră.';
    if (!MIZE.includes(miza)) return 'Miza nu există.';
    if (this.baza.sold(s.id) < miza) return 'Nu ai destui bani pentru masa asta.';
  }
  public(s, miza) {
    const e = this.poateIntra(s, miza); if (e) return e; const nivel = this.baza.cont(s.id).nivel;
    // masa cu nivelul cel mai apropiat; toleranta creste cat timp masa asteapta
    const c = [...this.toate].filter(c => !c.cod && c.stare === 'asteptare' && c.miza === miza && c.oameni.length && c.locuri.length < LOCURI && Math.abs(c.nivel - nivel) <= 150 + 25 * c.vechime)
      .sort((a, b) => Math.abs(a.nivel - nivel) - Math.abs(b.nivel - nivel))[0] ?? new Camera(this, miza);
    this.toate.add(c); c.adauga(s);
  }
  privata(s, miza, boti) {
    const e = this.poateIntra(s, miza); if (e) return e;
    let cod; do cod = Array.from({ length: 5 }, () => LITERE[randomInt(LITERE.length)]).join(''); while ([...this.toate].some(c => c.cod === cod));
    const c = new Camera(this, miza, cod, !!boti); this.toate.add(c); c.adauga(s);
  }
  cuCod(s, cod) {
    const c = [...this.toate].find(c => c.cod && c.cod === String(cod).toUpperCase().trim());
    if (!c) return 'Nu există nicio cameră cu codul ăsta.';
    if (c.stare !== 'asteptare') return 'Meciul din camera asta a început deja.';
    if (c.locuri.length >= LOCURI) return 'Camera e plină.';
    const e = this.poateIntra(s, c.miza); if (e) return e; c.adauga(s);
  }
  activi() { return MIZE.map(m => [...this.toate].filter(c => c.miza === m).reduce((n, c) => n + c.locuri.filter(l => l.s).length, 0)); }
}

class Camera {
  constructor(sef, miza, cod = null, boti = true) { Object.assign(this, { sef, b: sef.baza, id: randomUUID(), miza, cod, boti: boti && sef.op.boti, stare: 'asteptare', locuri: [], t: 0, vechime: 0, urmBot: sef.op.asteptare }); }
  get oameni() { return this.locuri.filter(l => l.cont); }
  get nivel() { const o = this.oameni; return o.reduce((s, l) => s + l.nivel, 0) / (o.length || 1); }
  get pot() { return this.locuri.length * this.miza; }
  adauga(s) {
    const c = this.b.cont(s.id), loc = randomUUID(); this.b.pune(this.id, loc, s.id, this.miza);
    this.locuri.push({ s, loc, cont: s.id, nume: c.nume, skin: c.skin, nivel: c.nivel }); s.camera = this; s.trimiteEu(); this.anunta();
  }
  adaugaBot() {
    const liber = NUME.filter(n => !this.locuri.some(l => l.nume === n)), loc = randomUUID(); this.b.pune(this.id, loc, 'sys:boti', this.miza);
    this.locuri.push({ bot: true, loc, nume: liber[randomInt(liber.length)], skin: SKINURI[randomInt(SKINURI.length)].id });
  }
  scoate(s) {
    const i = this.locuri.findIndex(l => l.s === s); if (i < 0) return; const l = this.locuri[i]; s.camera = null; l.s = null;
    if (this.stare === 'asteptare') {
      this.locuri.splice(i, 1); this.b.returneaza(this.id, l.loc, l.cont, this.miza); s.trimiteEu();
      if (!this.oameni.length) this.anuleaza(); else this.anunta();
    } else { l.plecat = true; if (this.stare === 'joc') { this.joc.abandon(i); this.comandaOprire(i); } } // miza ramane in pot
  }
  comandaOprire(i) { this.joc?.comanda(i, 0, 0); }
  anuleaza() { // intoarce toate mizele ramase
    this.sef.toate.delete(this); const era = this.stare; this.stare = 'final';
    for (const l of this.locuri) { if (era !== 'final') this.b.returneaza(this.id, l.loc, l.cont ?? 'sys:boti', this.miza, 'meci anulat'); if (l.s) { l.s.camera = null; l.s.trimite({ k: 'anulat' }); l.s.trimiteEu(); } }
  }
  deconectat(s) { // locul ramane; jucatorul poate reveni in acelasi meci
    if (this.stare === 'asteptare') return this.scoate(s);
    const i = this.locuri.findIndex(l => l.s === s); if (i < 0) return; this.locuri[i].s = null; s.camera = null; this.comandaOprire(i);
  }
  revine(s) { const l = this.locuri.find(l => l.cont === s.id && !l.s && !l.plecat); if (!l || this.stare !== 'joc') return false; l.s = s; s.camera = this; this.trimiteStart(l); return true; }
  porneste(s) {
    if (!this.cod || this.stare !== 'asteptare' || this.locuri[0].s !== s) return;
    if (this.boti) while (this.locuri.length < LOCURI) this.adaugaBot();
    if (this.locuri.length < 2) return 'E nevoie de cel puțin 2 jucători.'; this.start();
  }
  lista() { return this.locuri.map(l => ({ nume: l.nume, bot: !!l.bot, skin: l.skin })); }
  anunta() { this.locuri.forEach((l, i) => l.s?.trimite({ k: 'camera', cod: this.cod, miza: this.miza, pot: this.pot, eu: i, sef: i === 0, boti: this.boti, locuri: this.lista() })); }
  start() {
    this.secret = secretNou(); this.amprenta = amprenta(this.id, this.secret); const putere = putereBoti(this.nivel);
    this.jucatori = this.locuri.map(l => l.bot ? { bot: true, ...putere } : { bot: false });
    this.joc = new Joc({ ...seminte(this.secret), jucatori: this.jucatori, durata: this.sef.op.durata });
    this.b.porneste({ id: this.id, miza: this.miza, amprenta: this.amprenta, secret: this.secret, jucatori: this.locuri.map((l, i) => ({ ...this.jucatori[i], nume: l.nume, cont: l.cont ?? null })) });
    this.stare = 'joc'; this.numara = 3; this.locuri.forEach((l, i) => { l.vede = i; l.stiute = new Set(); }); for (const l of this.locuri) if (l.s) this.trimiteStart(l);
  }
  /** Ce are voie sa vada un jucator: doar ce incape pe ecranul lui. Restul nu pleaca de pe server, deci nu exista "harta descoperita". */
  imagine(l, tot) {
    const j = this.joc, o = j.gropi[l.vede], R = RAZA_VEDERE(o.r), R2 = R * R, near = (x, z, m = 0) => m ? Math.hypot(x - o.x, z - o.z) < R + m : (x - o.x) ** 2 + (z - o.z) ** 2 < R2;
    const h = j.gropi.map((g, i) => g.viu && (i === l.vede || near(g.x, g.z, g.r)) ? [rot(g.x), rot(g.z), rot(g.r), Math.round(g.p), 1, g.scut > 0 ? 1 : 0] : [null, null, null, Math.round(g.p), g.viu ? 1 : 0, 0]);
    const c = [], e = []; const acum = tot ? null : new Map(this.mancate);
    for (let id = 0; id < j.obiecte.length; id++) {
      const b = j.obiecte[id], aur = id >= this.fixe; if (!aur && b.viu) continue; if (l.stiute.has(b.viu ? ~id : id) || !near(b.x, b.z)) continue;
      if (b.viu) { l.stiute.add(~id); c.push([id, b.x, b.z]); } else { if (aur && !l.stiute.has(~id)) { l.stiute.add(id); continue; } l.stiute.add(id); e.push(acum?.has(id) ? [id, acum.get(id)] : [id]); }
    }
    return { t: rot(j.timp), h, c, e, v: l.vede };
  }
  trimiteStart(l) {
    this.fixe = this.joc.oras.obiecte.length; l.stiute = new Set();
    l.s.trimite({ k: 'start', id: this.id, amprenta: this.amprenta, harta: this.joc.harta, eu: this.locuri.indexOf(l), miza: this.miza, pot: this.pot, cod: this.cod, numara: Math.max(0, this.numara), locuri: this.lista(), s: this.imagine(l, true) });
  }
  pas() {
    const dt = 1 / TICK, v = this.sef.op.viteza;
    if (this.stare === 'asteptare') {
      if (this.cod) return; this.vechime += dt * v;
      if (this.boti && this.locuri.length < LOCURI && (this.urmBot -= dt * v) <= 0) { this.adaugaBot(); this.urmBot = .5; this.anunta(); }
      if (this.locuri.length >= LOCURI && (this.t += dt * v) > .8) this.start(); return;
    }
    if (this.stare !== 'joc') return;
    if (this.numara > 0) { this.numara -= dt * v; return; }
    const j = this.joc; for (let i = 0; i < v && !j.gata; i++) j.pas(dt);
    if (!this.locuri.some(l => l.s)) while (!j.gata) j.pas(dt); // nu mai priveste nimeni: terminam si platim
    if (j.nrPas % 2 === 0 || j.gata || j.eliminari.length || v > 1) {
      this.mancate = j.mancate; for (const [a, b, definitiv] of j.eliminari) if (definitiv) for (const l of this.locuri) if (l.vede === b) l.vede = a;
      for (const l of this.locuri) { if (!j.gropi[l.vede].viu) l.vede = j.clasament()[0]; l.s?.trimite({ k: 's', ...this.imagine(l), m: j.eliminari }); }
      j.mancate = []; j.eliminari = []; j.cazute = [];
    }
    if (j.gata) this.final();
  }
  /** Nivelul: fiecare e comparat cu toti ceilalti de la masa (Elo). Botii au nivelul mesei. */
  nivele(ord) {
    const n = this.locuri.map(l => l.nivel ?? this.nivel), loc = i => ord.indexOf(i);
    return n.map((a, i) => { let d = 0; n.forEach((b, k) => { if (k !== i) d += (loc(i) < loc(k) ? 1 : 0) - 1 / (1 + 10 ** ((b - a) / 400)); }); return Math.round(48 * d / (n.length - 1)); });
  }
  final() {
    const j = this.joc, ord = j.clasament(), casa = Math.floor(this.pot * COMISION), premiu = this.pot - casa, niv = this.nivele(ord);
    const cl = ord.map(i => ({ i, nume: this.locuri[i].nume, bot: !!this.locuri[i].bot, p: Math.round(j.gropi[i].p), viu: j.gropi[i].viu }));
    this.b.incheie({ id: this.id, premiu, casa, castigator: this.locuri[ord[0]].cont ?? null, comenzi: j.comenzi, rezultat: { ordine: ord, puncte: j.gropi.map(g => g.p), pasi: j.nrPas },
      oameni: this.locuri.flatMap((l, i) => l.cont ? [{ cont: l.cont, miza: this.miza, nivel: niv[i] }] : []) });
    this.stare = 'final'; this.sef.toate.delete(this);
    this.locuri.forEach((l, i) => { const s = l.s; if (!s) return; s.camera = null;
      s.trimite({ k: 'final', id: this.id, secret: this.secret, eu: i, loc: ord.indexOf(i) + 1, cl, premiu, casa, pot: this.pot, miza: this.miza, cod: this.cod, nivel: niv[i] }); s.trimiteEu(); });
  }
}
