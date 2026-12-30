// Varianta fara server: joci singur, deci secretul nu are de cine sa fie ascuns.
const hex = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2, '0')).join('');
export const secretNou = () => hex(20);
export const amprenta = () => '';
export const seminte = s => { const [harta, ...noroc] = [0, 1, 2, 3, 4].map(i => parseInt(s.slice(i * 8, i * 8 + 8), 16)); return { harta, noroc }; };
export const randomInt = n => Math.floor(Math.random() * n);
export const randomUUID = () => hex(16);
