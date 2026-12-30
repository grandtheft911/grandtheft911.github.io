import { SANSE, MIZE, LOCURI, SKINURI, PRAGURI, RAPORT_INGHITIRE, COMISION, viteza, H, TIPURI } from '../shared/config.js';
import { genereazaOras, TEME } from '../shared/oras.js';
import { Joc } from '../shared/joc.js';
import { Scena } from './scena.js';
import * as S from './sunet.js';

const $ = id => document.getElementById(id);
const el = (t, cls, text) => { const e = document.createElement(t); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const lei = b => { const v = b / 100; return v.toLocaleString('ro-RO', { minimumFractionDigits: b % 100 ? 2 : 0, maximumFractionDigits: 2 }) + (b === 100 ? ' leu' : ' lei'); };
const PUBLIC_POT = m => LOCURI * m * (1 - COMISION);
const ecran = e => { document.body.dataset.ecran = e; }, peste = p => { if (p) document.body.dataset.peste = p; else delete document.body.dataset.peste; };
let tMesaj; const mesaj = t => { $('mesaj').textContent = t; $('mesaj').classList.add('on'); clearTimeout(tMesaj); tMesaj = setTimeout(() => $('mesaj').classList.remove('on'), 3500); };

// ?jucator=2 deschide un al doilea profil, ca sa testezi cu mai multe ferestre
const cheie = 'groapa-' + (new URLSearchParams(location.search).get('jucator') ?? '1');
let cont = localStorage[cheie]; // cheia contului o da serverul la prima intrare

const scena = new Scena($('c'));
let eu = null, miza = Number(localStorage.miza) || MIZE[0], cam = null, m = null, demo = null, ws, inlocuit = false;
if (!MIZE.includes(miza)) miza = MIZE[0];

// ---------- conexiune
const zi = o => { if (ws?.readyState === 1) ws.send(JSON.stringify(o)); else mesaj('Nu e conexiune cu serverul. Reîncerc.'); };
const DOAR_IN_BROWSER = true; // unelte/construieste-web.mjs il face true pentru GitHub Pages
async function conecteaza() {
  if (DOAR_IN_BROWSER) { document.body.classList.add('web'); $('nota-masa').textContent = 'Versiune de probă: joci contra a 9 boți. Doar locul 1 câștigă.'; ws = (await import('./local.js')).serverLocal(o => prim[o.k]?.(o)); return; }
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`);
  ws.onopen = () => ws.send(JSON.stringify({ k: 'salut', cheie: cont }));
  ws.onmessage = e => { const o = JSON.parse(e.data); prim[o.k]?.(o); };
  ws.onclose = () => { if (inlocuit) return; if (m || cam) { cam = null; acasa(); } mesaj('Serverul nu răspunde. Reîncerc.'); setTimeout(conecteaza, 1500); };
}
const prim = {
  cheie: o => { cont = localStorage[cheie] = o.cheie; },
  anulat: () => { cam = null; acasa(); mesaj('Meciul a fost anulat. Ai primit miza înapoi.'); },
  eu: o => { eu = o; arataEu(); },
  err: o => mesaj(o.m),
  inlocuit: () => { inlocuit = true; mesaj('Jocul e deschis în altă fereastră. Reîncarcă pagina ca să continui aici.'); },
  camera: o => { cam = o; m = null; if (!demo) pornesteDemo(); ecran('camera'); peste(); arataCamera(); },
  start: incepe, s: instantaneu, final: arataFinal,
};

// ---------- meniu
function pornesteDemo() {
  const n = () => Math.floor(Math.random() * 2 ** 32), locuri = Array.from({ length: 10 }, (_, i) => ({ bot: true, istetime: .7, skin: SKINURI[i % SKINURI.length].id }));
  demo = { j: new Joc({ harta: n(), noroc: [n(), n(), n(), n()], jucatori: locuri }), acc: 0 }; scena.incarca(demo.j.oras, locuri);
}
function acasa() { m = null; cam = null; $('etichete').replaceChildren(); peste(); ecran('acasa'); if (!demo) pornesteDemo(); }
function arataEu() {
  $('sold-val').textContent = lei(eu.sold); if (document.activeElement !== $('nume')) $('nume').value = eu.nume;
  $('mize').replaceChildren(...MIZE.map((v, i) => { const b = el('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', v === miza);
    b.append(el('span', '', lei(v)), el('small', '', eu.activi[i] ? (eu.activi[i] === 1 ? '1 om joacă' : eu.activi[i] + ' oameni joacă') : ''), el('span', '', lei(PUBLIC_POT(v))));
    b.onclick = () => { miza = v; localStorage.miza = v; arataEu(); }; return b; }));
  $('intra').textContent = eu.sold < miza ? 'Adaugă bani de test' : 'Intră cu ' + lei(miza);
  $('port-sold').textContent = lei(eu.sold);
  $('tranz').replaceChildren(...eu.tranz.map(t => { const li = el('li'), a = el('span', '', t.ce); a.append(el('small', '', new Date(t.t).toLocaleString('ro-RO', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })));
    li.append(a, el('b', t.suma > 0 ? 'plus' : '', (t.suma > 0 ? '+' : '−') + lei(Math.abs(t.suma)))); return li; }));
  const s = eu, net = s.incasat - s.mizat;
  $('stat').replaceChildren(...[['Nivel', eu.nivel], ['Meciuri jucate', s.meciuri], ['Câștigate', s.castigate], ['Total mizat', lei(s.mizat)], ['Total încasat', lei(s.incasat)], ['Diferență', (net < 0 ? '−' : net > 0 ? '+' : '') + lei(Math.abs(net))]]
    .map(([a, b]) => { const d = el('div'); d.append(el('dt', '', a), el('dd', '', b)); return d; }));
  $('skinuri').replaceChildren(...SKINURI.map(k => { const d = el('div'), are = eu.skinuri.includes(k.id), n = el('span', '', k.nume); n.append(el('small', '', are ? 'Al tău' : lei(k.pret)));
    const b = el('button', 'alb', eu.skin === k.id ? 'Folosit' : are ? 'Folosește' : 'Cumpără'); b.disabled = eu.skin === k.id; b.onclick = () => zi({ k: 'skin', id: k.id }); d.append(iconGroapa(k.c), n, b); return d; }));
}
function iconGroapa(c) {
  const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'); s.setAttribute('viewBox', '0 0 52 36'); s.setAttribute('width', 52); s.setAttribute('height', 36);
  const f = (t, a) => { const e = document.createElementNS(ns, t); for (const k in a) e.setAttribute(k, a[k]); s.append(e); };
  f('rect', { width: 52, height: 36, rx: 5, fill: '#59626d' }); f('ellipse', { cx: 26, cy: 18, rx: 18, ry: 12, fill: '#15120f' });
  c.forEach((v, i) => f('ellipse', { cx: 26, cy: 18, rx: 18, ry: 12, fill: 'none', stroke: v, 'stroke-width': 4, pathLength: 12, 'stroke-dasharray': c.length > 1 ? `1 ${c.length - 1}` : 'none', 'stroke-dashoffset': -i })); return s;
}
function arataCamera() {
  $('cam-titlu').textContent = cam.cod ? 'Codul camerei' : 'Masa de ' + lei(cam.miza); $('cam-cod').textContent = cam.cod ?? '';
  $('cam-pot').textContent = lei(cam.pot);
  $('locuri').replaceChildren(...Array.from({ length: LOCURI }, (_, i) => { const l = cam.locuri[i], li = el('li', !l ? 'gol' : i === cam.eu ? 'eu' : ''); li.append(el('span', '', l ? l.nume : 'Loc liber'), el('span', '', l ? (l.bot ? 'bot' : i === cam.eu ? 'tu' : 'jucător') : '')); return li; }));
  const lan = eu.lan?.[0];
  $('cam-nota').textContent = !cam.cod ? 'Așteptăm jucători. Locurile rămase goale sunt ocupate de boți.' : cam.sef ? `Dă codul prietenilor.${lan ? ' De pe telefon, în același Wi-Fi: ' + lan.replace('http://', '') : ''}` : `Așteptăm ca ${cam.locuri[0].nume} să pornească meciul. Miza ta: ${lei(cam.miza)}.`;
  $('porneste').hidden = !(cam.cod && cam.sef); $('porneste').disabled = !cam.boti && cam.locuri.length < 2;
}

// ---------- meci
let ecranAprins = null; // ecranul telefonului nu se stinge in timpul meciului
const vibreaza = t => { try { navigator.vibrate?.(t); } catch { /* unele browsere nu permit */ } };
function incepe(o) {
  ultimDir = ''; lasa(); taste.clear();
  navigator.wakeLock?.request('screen').then(w => { ecranAprins = w; }).catch(() => {});
  $('stiri').replaceChildren(); demo = null; cam = null; for (const d of document.querySelectorAll('dialog[open]')) d.close();
  const oras = genereazaOras(o.harta), h = o.s.h; scena.incarca(oras, o.locuri, o.eu); const p0 = h[o.s.v];
  m = { ...o, sn: [{ la: performance.now(), h }], timp: o.s.t, prag: 0, start: performance.now() + o.numara * 1000, viu: !!h[o.eu][4], eu3: { x: p0[0], z: p0[1] }, viz: o.s.v, numarat: 9, dublu: false };
  lazi(o.s); if (o.numara > 1) stire('Harta: ' + TEME[oras.tema].nume);
  $('etichete').replaceChildren(...o.locuri.map((l, i) => el('span', i === o.eu ? 'eu' : '', i === o.eu ? 'Tu' : l.nume)));
  $('pot').textContent = lei(o.pot); $('mare-text').textContent = ''; $('abandon').hidden = !m.viu; peste(); ecran('joc'); hud();
}
function lazi(o) { for (const [id, x, z] of o.c) scena.ob.aur(id, x, z); for (const [id, g] of o.e) { if (g == null) scena.ob.ascunde(id); else { scena.ob.cade(id, g); const t = scena.ob.lista[id].t; if (g === m.eu && t === 'aur') { S.crestere(); banner('Ladă aurie'); } else if (g === m.viz) S.inghite(TIPURI[t].raza); } } }
function instantaneu(o) {
  if (!m) return; if (o.v !== m.viz) { m.viz = o.v; scena.sarit = true; } m.sn.push({ la: performance.now(), h: o.h }); if (m.sn.length > 12) m.sn.shift(); m.timp = o.t; m.start = 0;
  lazi(o); if (!m.dublu && o.t <= SANSE.dublu) { m.dublu = true; if (m.viu) banner('Puncte duble!'); S.tic(1); }
  for (const [a, b, def] of o.m) {
    if (def && b !== m.eu) stire(nume(b) + ' a ieșit din joc');
    if (b === m.eu) vibreaza(180); else if (a === m.eu) vibreaza([40, 40, 40]);
    if (b === m.eu && !def) { S.eliminare(); scena.sarit = true; banner('Te-a înghițit ' + nume(a) + '. Mai ai o viață'); m.prag = 0; continue; }
    if (b === m.eu) { m.viu = false; S.eliminare(); $('abandon').hidden = true; $('el-titlu').textContent = 'Te-a înghițit ' + nume(a); $('el-text').textContent = `Ai pierdut miza de ${lei(m.miza)}.`; peste('eliminat'); }
    else { if (a === m.eu) { S.eliminare(); banner('Ai înghițit groapa: ' + nume(b)); } }
  }
  const h = o.h[m.eu]; if (m.viu) { const pr = PRAGURI.filter(p => h[2] >= p[0]).length;
  if (pr > m.prag && m.viu) { if (m.prag || pr > 1) { banner('Acum înghiți ' + PRAGURI[pr - 1][1]); S.crestere(); } m.prag = pr; } }
  hud();
}
const nume = i => i === m.eu ? 'Tu' : m.locuri[i].nume;
function stire(t) { const p = el('p', '', t); $('stiri').append(p); while ($('stiri').children.length > 3) $('stiri').firstChild.remove(); setTimeout(() => p.remove(), 4500); }
let tBan; function banner(t) { $('mare-text').className = ''; $('mare-text').textContent = t; clearTimeout(tBan); tBan = setTimeout(() => { $('mare-text').textContent = ''; }, 1600); }
function hud() {
  const t = Math.ceil(m.timp), h = m.sn.at(-1).h; $('timp').textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; $('ceas').classList.toggle('grabit', t <= 15);
  const ord = h.map((g, i) => ({ i, p: g[3], v: g[4] })).filter(g => g.v).sort((a, b) => b.p - a.p), loc = ord.findIndex(g => g.i === m.eu), ar = ord.slice(0, 5); if (loc >= 5) ar[4] = ord[loc];
  $('top').replaceChildren(...ar.map(g => { const li = el('li', g.i === m.eu ? 'eu' : ''); li.append(el('span', '', ord.indexOf(g) + 1), el('span', '', nume(g.i)), el('span', '', g.p)); return li; }));
  const r = h[m.eu][2] ?? 1.3, bonus = Math.round(SANSE.urmaritor * Math.max(0, loc) / Math.max(1, ord.length - 1) * 100), u = PRAGURI.findIndex(p => r < p[0]); $('progres').hidden = !m.viu;
  $('prog-text').textContent = (u < 0 ? 'Înghiți orice din oraș' : 'Urmează: ' + PRAGURI[u][1]) + (m.sn.length > 1 && bonus ? `, bonus de urmăritor +${bonus}%` : ''); const a = u > 0 ? PRAGURI[u - 1][0] : 1.1;
  $('prog-bara').firstChild.style.width = (u < 0 ? 100 : Math.max(0, (r - a) / (PRAGURI[u][0] - a) * 100)) + '%';
}
function arataFinal(o) {
  ecranAprins?.release().catch(() => {}); ecranAprins = null; if (!m) return; const c = o.loc === 1; $('mare-text').textContent = '';
  $('final').classList.toggle('castig', c); $('fin-titlu').textContent = c ? 'Ai luat tot potul' : 'Locul ' + o.loc + ' din ' + o.cl.length;
  $('fin-suma').textContent = c ? '+' + lei(o.premiu) : '−' + lei(o.miza);
  $('fin-text').textContent = (c ? `Ai pus ${lei(o.miza)}, deci rămâi cu ${lei(o.premiu - o.miza)} în plus.` : `${o.cl[0].nume} a luat potul de ${lei(o.premiu)}.`) + (o.casa ? ` Comision: ${lei(o.casa)}.` : '');
  $('fin-nivel').textContent = `Nivelul tău: ${o.nivel >= 0 ? '+' : '−'}${Math.abs(o.nivel)}`; $('fin-lista').replaceChildren(...o.cl.map((g, i) => { const li = el('li', g.i === o.eu ? 'eu' : ''); li.append(el('span', '', i + 1), el('span', '', g.i === o.eu ? g.nume + ' (tu)' : g.bot ? g.nume + ' (bot)' : g.nume), el('span', 'out', g.viu ? '' : 'a căzut'), el('span', '', g.p)); return li; }));
  $('fin-iar').textContent = o.cod ? 'Cameră nouă' : 'Încă o dată, ' + lei(o.miza); m.cod = o.cod; m.gata = true; peste('final'); if (c) S.victorie();
}

// ---------- comenzi
const taste = new Set(), dir = { x: 0, z: 0 }; let baza = null, ultimDir = '', ultimT = 0;
const TASTE = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
addEventListener('keydown', e => { if (TASTE[e.code] && m && !m.gata) { taste.add(e.code); e.preventDefault(); } });
addEventListener('keyup', e => taste.delete(e.code)); addEventListener('blur', () => { taste.clear(); lasa(); });
const c = $('c');
// Groapa se misca doar cat tii apasat: tasta, butonul mouse-ului sau degetul. Altfel sta pe loc.
const lasa = () => { baza = null; $('joystick').style.display = 'none'; };
c.addEventListener('pointerdown', e => { if (!m) return; c.setPointerCapture(e.pointerId); baza = { id: e.pointerId, mouse: e.pointerType === 'mouse', x: e.clientX, y: e.clientY, cx: e.clientX, cy: e.clientY };
  if (!baza.mouse) { const j = $('joystick'); j.style.cssText = `display:block;left:${e.clientX}px;top:${e.clientY}px`; j.firstChild.style.transform = ''; } });
c.addEventListener('pointermove', e => { if (baza?.id === e.pointerId) { baza.cx = e.clientX; baza.cy = e.clientY; } });
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) c.addEventListener(t, e => { if (baza?.id === e.pointerId) lasa(); });
c.addEventListener('contextmenu', e => e.preventDefault());
function trimiteDir(acum) {
  dir.x = dir.z = 0;
  if (taste.size) { let x = 0, z = 0; for (const t of taste) { x += TASTE[t][0]; z += TASTE[t][1]; } const l = Math.hypot(x, z) || 1; dir.x = x / l; dir.z = z / l; }
  else if (baza) { // mouse: spre cursor; deget: fata de locul unde ai apasat
    const [ox, oy] = baza.mouse ? scena.ecran(m.eu3.x, m.eu3.z) : [baza.x, baza.y], dx = baza.cx - ox, dy = (baza.cy - oy) * (baza.mouse ? 1.15 : 1), l = Math.hypot(dx, dy) || 1, f = l < 6 ? 0 : Math.min(1, l / 40);
    dir.x = dx / l * f; dir.z = dy / l * f; if (!baza.mouse) $('joystick').firstChild.style.transform = `translate(${dir.x * 40}px,${dir.z * 40}px)`;
  }
  const x = Math.round(dir.x * 100) / 100, z = Math.round(dir.z * 100) / 100, k = x + ',' + z;
  if (m.viu && k !== ultimDir && acum - ultimT > 33 && ws.readyState === 1) { ultimDir = k; ultimT = acum; ws.send(JSON.stringify({ k: 'dir', x, z })); }
}

// ---------- bucla de desen
let inainte = performance.now();
function cadru(acum) {
  requestAnimationFrame(cadru); scena.adapteaza((acum - inainte) / 1000); const real = Math.min(1, (acum - inainte) / 1000), dt = Math.min(.05, real); inainte = acum;
  if (m) {
    trimiteDir(acum); if (m.start) { const n = Math.max(0, Math.ceil((m.start - acum) / 1000)); if (n !== m.numarat) { m.numarat = n; $('mare-text').className = 'nr'; $('mare-text').textContent = n || ''; S.tic(!n); } } else if (m.numarat) { m.numarat = 0; if ($('mare-text').className) $('mare-text').textContent = ''; }
    const la = acum - 100, sn = m.sn; let b = sn.findIndex(s => s.la >= la); if (b < 0) b = sn.length - 1; const A = sn[Math.max(0, b - 1)], B = sn[b], f = B.la > A.la ? Math.min(1, Math.max(0, (la - A.la) / (B.la - A.la))) : 1;
    const ult = sn.at(-1).h, et = $('etichete').children;
    B.h.forEach((b0, i) => {
      const u = ult[i], a0 = A.h[i], viu = !!u[4], g = scena.gropi[i];
      if (u[0] === null) { if (viu || !g.vazut) scena.ascunde(i); else scena.groapa(i, g.x, g.z, 0, false, dt); return; }
      const b1 = b0[0] === null ? u : b0, a1 = a0[0] === null || Math.hypot(a0[0] - b1[0], a0[1] - b1[1]) > 6 ? b1 : a0; let x = a1[0] + (b1[0] - a1[0]) * f, z = a1[1] + (b1[1] - a1[1]) * f;
      if (i === m.eu && m.viu && !m.gata) { // groapa mea raspunde imediat, serverul doar o corecteaza
        const e = m.eu3, v = m.start ? 0 : viteza(u[2]) * real; e.x = Math.max(-H, Math.min(H, e.x + dir.x * v)); e.z = Math.max(-H, Math.min(H, e.z + dir.z * v));
        const k = Math.hypot(u[0] - e.x, u[1] - e.z) > 4 ? 1 : 1 - Math.exp(-5 * real); e.x += (u[0] - e.x) * k; e.z += (u[1] - e.z) * k; x = e.x; z = e.z;
      }
      const nou = !g.vazut; scena.groapa(i, x, z, u[2], viu, nou ? 0 : dt, !!u[5]);
    });
    const v = scena.gropi[m.viz]; scena.camera(v.x, v.z, v.r, real);
    scena.gropi.forEach((g, i) => { const e = et[i]; if (!e) return; const [x, y] = scena.ecran(g.x, g.z - g.r * 1.15); const vede = g.viu && g.vazut && x > -60 && x < innerWidth + 60 && y > -20 && y < innerHeight + 20; e.style.display = vede ? '' : 'none'; if (!vede) return;
      e.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; if (i !== m.eu && m.viu) e.className = g.r > scena.gropi[m.eu].r * RAPORT_INGHITIRE ? 'pericol' : scena.gropi[m.eu].r > g.r * RAPORT_INGHITIRE ? 'prada' : ''; });
  } else if (demo) {
    const d = demo; d.acc += dt; while (d.acc > 1 / 30) { d.acc -= 1 / 30; d.j.pas(1 / 30); }
    for (const [id, x, z] of d.j.cazute) scena.ob.aur(id, x, z); for (const [id, g] of d.j.mancate) scena.ob.cade(id, g); d.j.mancate = []; d.j.eliminari = []; d.j.cazute = [];
    d.j.gropi.forEach((g, i) => { const v = scena.gropi[i], k = v.start && Math.hypot(g.x - v.x, g.z - v.z) < 8 ? 1 - Math.exp(-12 * dt) : 1; v.start = true; scena.groapa(i, v.x + (g.x - v.x) * k, v.z + (g.z - v.z) * k, g.r, g.viu, dt, g.scut > 0); });
    const f = d.j.gropi[d.j.clasament()[0]], v = scena.gropi[d.viz ?? f.i]; if (d.viz == null || !v.viu) d.viz = f.i; const lat = innerWidth > 720;
    scena.camera(v.x, v.z, v.r, dt * .5, lat ? -202 : 0); if (d.j.gata) pornesteDemo();
  }
  scena.deseneaza(dt);
}

// ---------- butoane
$('intra').onclick = () => { if (!eu) return; if (eu.sold < miza) $('portofel').showModal(); else zi({ k: 'intra', miza }); };
$('f-nume').onsubmit = e => { e.preventDefault(); $('nume').blur(); }; $('nume').onchange = () => zi({ k: 'nume', nume: $('nume').value });
$('creeaza').onclick = () => { $('noua-miza').textContent = lei(miza); $('noua').showModal(); };
$('noua-ok').onclick = () => { $('noua').close(); zi({ k: 'creeaza', miza, boti: $('cu-boti').checked }); };
$('f-cod').onsubmit = e => { e.preventDefault(); if ($('cod').value.trim().length !== 5) return mesaj('Codul are 5 litere.'); zi({ k: 'cod', cod: $('cod').value }); $('cod').value = ''; $('cod').blur(); };
$('porneste').onclick = () => zi({ k: 'start' }); $('iesi').onclick = () => { zi({ k: 'iesi' }); acasa(); };
let tAb; $('abandon').onclick = () => { const b = $('abandon'); if (b.dataset.sigur) { delete b.dataset.sigur; b.textContent = 'Abandonează'; clearTimeout(tAb); zi({ k: 'iesi' }); acasa(); } else { b.dataset.sigur = 1; b.textContent = 'Sigur? Pierzi miza'; tAb = setTimeout(() => { delete b.dataset.sigur; b.textContent = 'Abandonează'; }, 3000); } };
$('priveste').onclick = () => peste(); $('pleaca').onclick = () => { zi({ k: 'iesi' }); acasa(); };
$('fin-acasa').onclick = acasa; $('fin-iar').onclick = () => { const priv = m?.cod, v = m?.miza ?? miza; miza = v; acasa(); arataEu(); if (priv) $('creeaza').click(); else $('intra').click(); };
document.querySelectorAll('[data-dialog]').forEach(b => b.onclick = () => $(b.dataset.dialog).showModal());
document.querySelectorAll('dialog').forEach(d => { d.querySelector('.x').onclick = () => d.close(); d.onclick = e => { if (e.target === d) d.close(); }; });
document.querySelectorAll('[data-dep]').forEach(b => b.onclick = () => zi({ k: 'depune', suma: +b.dataset.dep }));
$('f-ret').onsubmit = e => { e.preventDefault(); const v = Math.round(parseFloat($('ret').value.replace(',', '.')) * 100); if (!v) return mesaj('Scrie o sumă în lei.'); zi({ k: 'retrage', suma: v }); $('ret').value = ''; };
const aratSunet = () => { $('sunet').textContent = S.sunetPornit() ? 'Sunet pornit' : 'Sunet oprit'; $('sunet').setAttribute('aria-pressed', S.sunetPornit()); }; $('sunet').onclick = () => { S.comuta(); aratSunet(); }; aratSunet();

pornesteDemo(); conecteaza(); requestAnimationFrame(cadru);
