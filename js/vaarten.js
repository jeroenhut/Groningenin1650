// Gedeeld door de schepen, de 3D-uitleg en de kaart zonder Three.js.
import { STAD } from './stadkaart.js';
export const vaart = n => STAD.vaart.find(q => q.n === n).p;
export const VERLAAT = [
  { n: 'A', a: vaart('A')[4], b: vaart('A')[5], t: .56, half: 9.4 },
  { n: 'Damsterdiep', a: vaart('Damsterdiep').at(-1), b: vaart('Damsterdiep').at(-2), t: .37, half: 7.9 }
].map(q => {
  const delta = q.b.map((x,i) => x-q.a[i]);
  const L = Math.hypot(...delta);
  return { ...q, d:delta.map(x => x/L), p:delta.map((x,i) => q.a[i]+x*q.t) };
});
