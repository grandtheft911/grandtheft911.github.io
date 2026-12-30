// Tine locul serverului in versiunea de pe GitHub Pages: aceleasi camere si reguli, in browser, cu bani de test in localStorage.
import { SOLD_START, SKINURI } from '../shared/config.js';
import { Camere } from './camere.js';
const LOC = 'groapa-web-1';
class BazaLocala {
  constructor() { try { this.p = JSON.parse(localStorage[LOC]); } catch { /* prima intrare */ }
    this.p ??= { nume: 'Jucător ' + (1000 + Math.floor(Math.random() * 9000)), skin: 'vopsea', skinuri: SKINURI.filter(s => !s.pret).map(s => s.id), nivel: 1000, meciuri: 0, castigate: 0, mizat: 0, incasat: 0, sold: 0, blocat: 0, tranz: [] };
    if (!this.p.tranz.length) this.misca(SOLD_START, 'Sold de test'); if (this.p.blocat) { const b = this.p.blocat; this.p.blocat = 0; this.misca(b, 'Miză returnată (joc închis)'); } }
  misca(suma, ce) { this.p.sold += suma; this.p.tranz.unshift({ t: Date.now(), suma, ce }); this.p.tranz.length = Math.min(40, this.p.tranz.length); this.salveaza(); }
  salveaza() { try { localStorage[LOC] = JSON.stringify(this.p); } catch { /* mod privat */ } }
  sold() { return this.p.sold; } cont() { return this.p; }
  pune(m, l, cont, miza) { if (cont === 'eu') { this.p.blocat = miza; this.misca(-miza, 'Miză'); } }
  returneaza(m, l, cont, miza, de = 'ai ieșit înainte de start') { if (cont === 'eu') { this.p.blocat = 0; this.misca(miza, `Miză returnată (${de})`); } }
  porneste() {}
  incheie({ premiu, castigator, oameni }) { const p = this.p, o = oameni[0], c = castigator === 'eu'; p.blocat = 0; p.meciuri++; p.castigate += c; p.mizat += o.miza; p.incasat += c ? premiu : 0; p.nivel = Math.max(100, p.nivel + o.nivel); if (c) this.misca(premiu, 'Pot câștigat'); else this.salveaza(); }
}
export function serverLocal(primeste) {
  const b = new BazaLocala(), camere = new Camere(b, { asteptare: 1 }), s = { id: 'eu', camera: null, trimite: m => { const t = JSON.stringify(m); queueMicrotask(() => primeste(JSON.parse(t))); }, trimiteEu: () => s.trimite({ k: 'eu', ...b.p, activi: camere.activi(), lan: [] }) };
  const cere = {
    nume: m => { const n = m.nume.replace(/\s+/g, ' ').trim().slice(0, 14); if (n.length < 2) return 'Numele trebuie să aibă cel puțin 2 caractere.'; b.p.nume = n; b.salveaza(); s.trimiteEu(); },
    intra: m => camere.public(s, m.miza), iesi: () => { s.camera?.scoate(s); s.trimiteEu(); }, start: () => {}, creeaza: () => 'Camerele cu prietenii au nevoie de server.', cod: () => 'Camerele cu prietenii au nevoie de server.',
    dir: m => { const c = s.camera; if (c?.stare === 'joc') c.joc.comanda(c.locuri.findIndex(l => l.s === s), m.x, m.z); },
    depune: m => { b.misca(m.suma, 'Depunere simulată'); s.trimiteEu(); }, retrage: m => { if (m.suma < 100) return 'Suma minimă e 1 leu.'; if (m.suma > b.p.sold) return 'Nu ai atâția bani în sold.'; b.misca(-m.suma, 'Retragere simulată'); s.trimiteEu(); },
    skin: m => { const k = SKINURI.find(k => k.id === m.id); if (!b.p.skinuri.includes(k.id)) { if (b.p.sold < k.pret) return 'Nu ai destui bani pentru aspectul ăsta.'; b.p.skinuri.push(k.id); b.misca(-k.pret, 'Aspect: ' + k.nume); } b.p.skin = k.id; b.salveaza(); s.trimiteEu(); },
  };
  s.trimiteEu();
  return { readyState: 1, send: t => { const m = JSON.parse(t), e = cere[m.k]?.(m); if (typeof e === 'string') s.trimite({ k: 'err', m: e }); } };
}
