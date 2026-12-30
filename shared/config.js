// Toate regulile jocului, intr-un singur loc. Sumele sunt in BANI (100 = 1 leu).
export const MIZE = [100, 500, 1000, 5000];
export const LOCURI = 10;
export const DURATA = 120;          // secunde
export const COMISION = 0;          // 0 = locul 1 ia tot potul; 0.1 = 10% raman la casa
export const SOLD_START = 5000;
export const ASTEPTARE_OAMENI = 6;  // secunde pana incep sa intre botii
export const RAZA_VEDERE = r => (19 + r * 6.2) * 1.55; // cat vede camera; serverul nu trimite nimic din afara ei
export const TICK = 30;             // pasi de simulare pe secunda
export const CARTIERE = 7;           // 7 x 7 cartiere, alese la intamplare in fiecare meci
export const PAS = 32;               // distanta dintre strazi
export const H = CARTIERE * PAS / 2 + 2; // jumatate din latura hartii
export const RAPORT_INGHITIRE = 1.1;

// raza = cat de mare trebuie sa fie groapa, p = puncte
export const TIPURI = {
  con:     { raza: 0.4, p: 1 },
  om:      { raza: 0.5, p: 1 },
  lada:    { raza: 0.7, p: 1 },
  cos:     { raza: 0.7, p: 1 },
  tufa:    { raza: 1.0, p: 2 },
  banca:   { raza: 1.2, p: 2 },
  stalp:   { raza: 1.5, p: 3 },
  copac:   { raza: 2.0, p: 4 },
  masina:  { raza: 2.5, p: 6 },
  taraba:  { raza: 2.3, p: 5 },
  chiosc:  { raza: 2.8, p: 8 },
  duba:    { raza: 3.3, p: 10 },
  casa:    { raza: 4.8, p: 24 },
  autobuz: { raza: 5.4, p: 28 },
  tramvai: { raza: 6.2, p: 38 },
  bloc:    { raza: 8.6, p: 80 },
  umbrela: { raza: 1.6, p: 3 },
  omzapada:{ raza: 1.2, p: 2 },
  poarta:  { raza: 2.6, p: 6 },
  container:{ raza: 4.0, p: 16 },
  biserica:{ raza: 7.6, p: 64 },
  aur:     { raza: 1.0, p: 0 }, // valoarea se calculeaza in joc.js
};
// pragurile aratate jucatorului
export const PRAGURI = [
  [1.2, 'bănci'], [1.5, 'stâlpi'], [2.0, 'copaci'], [2.5, 'mașini'], [3.3, 'dube'],
  [4.8, 'case'], [5.4, 'autobuze'], [6.2, 'tramvaie'], [8.6, 'blocuri'],
];
export const SKINURI = [
  { id: 'vopsea',   nume: 'Vopsea albă',      pret: 0,    c: ['#ffffff'] },
  { id: 'albastru', nume: 'Albastru',         pret: 0,    c: ['#2f7de1'] },
  { id: 'rosu',     nume: 'Roșu',             pret: 0,    c: ['#e0342b'] },
  { id: 'verde',    nume: 'Verde',            pret: 0,    c: ['#21a35b'] },
  { id: 'santier',  nume: 'Bandă de șantier', pret: 500,  c: ['#ffc400', '#20242a'] },
  { id: 'bariera',  nume: 'Barieră',          pret: 500,  c: ['#e0342b', '#ffffff'] },
  { id: 'trecere',  nume: 'Trecere de pietoni', pret: 800, c: ['#ffffff', '#3a4049'] },
  { id: 'tricolor', nume: 'Tricolor',         pret: 1000, c: ['#1b4fa8', '#ffcf1f', '#d3252c'] },
];
export const RITM = { crestere: 0.15, protectie: 15, vitezaBoti: 0.9 }; // protectie = secunde la inceput fara inghitiri
/** Reguli care apropie sansele. Sunt ACELEASI pentru toti si apar la Reguli; nimeni nu e avantajat pe ascuns. */
export const SANSE = {
  urmaritor: 1.6,     // ultimul primeste +160% puncte, primul +0%, ceilalti intre ele, dupa loc
  vieti: 2,           // prima inghitire te readuce pe harta cu o parte din puncte
  pastreaza: 0.7,     // cat pastrezi dupa prima inghitire
  aurPas: 7,          // la cate secunde cade cate o lada aurie langa FIECARE jucator
  aurApropie: 0.6,    // lada recupereaza atat din distanta pana la lider
  aurMinim: 15,       // si inca atatea puncte, oricui
  dublu: 25,          // ultimele secunde cu puncte duble
};
export const razaDinPuncte = p => Math.min(14, 1.3 + RITM.crestere * Math.sqrt(p));
// cu cat esti mai mare, cu atat esti mai lent: cel mic poate scapa
export const viteza = r => 12.2 - Math.min(3, r * 0.22);
