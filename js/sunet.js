let ctx, pornit = localStorage.sunet !== '0';
export const sunetPornit = () => pornit;
export const comuta = () => { pornit = !pornit; localStorage.sunet = pornit ? '1' : '0'; return pornit; };
addEventListener('pointerdown', () => { ctx ??= new AudioContext(); if (ctx.state === 'suspended') ctx.resume(); });
function ton(f1, f2, d, vol, tip = 'sine', dupa = 0) {
  if (!pornit || !ctx) return; const t = ctx.currentTime + dupa, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tip; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + d);
}
let ultim = 0;
export const inghite = m => { const n = performance.now(); if (n - ultim < 45) return; ultim = n; const f = 520 / (1 + m * .45); ton(f, f * .4, .09 + m * .035, .13); };
export const tic = u => ton(u ? 880 : 440, u ? 880 : 440, u ? .4 : .15, .12, 'triangle');
export const eliminare = () => ton(300, 45, .7, .25, 'sawtooth');
export const crestere = () => { ton(420, 420, .1, .1, 'triangle'); ton(630, 630, .18, .1, 'triangle', .1); };
export const victorie = () => [523, 659, 784, 1047].forEach((f, i) => ton(f, f, .3, .14, 'triangle', i * .13));
