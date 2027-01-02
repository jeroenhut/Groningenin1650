// Z neemt toe naar het zuiden. Tot de kaartrand van Haubois volgen we de
// twee rechte rakken en de knik bij de sloot. Daarna is de loop indicatief.
import { naarWereld } from './kaartprojectie.js';
import { boterOevers, boterProfiel } from './boterdiep.js';
import { STAD } from './stadkaart.js';
const as = STAD.vaart.find(v => v.n === 'A').p;
const punt = (x,y) => naarWereld(x/1.5,y/1.5);
export const knik = punt(1842,2410);
export const kaartrand = punt(2053,2540);
const bakens = [
  [...as.at(-3),8.5], [...as.at(-2),8.5], [...as.at(-1),8.5],
  [...punt(1832,2395),8.1], [...knik,8.35], [...punt(1900,2447),8.15], [...kaartrand,8.4],
  [-590,969,8], [-591,1055,8.4], [-608,1190,8.7], [-612,1350,8.1],
  [-580,1610,8.6], [-572,1840,8.2], [-646,2250,8.8], [-651,2590,8.5],
  [-601,2990,9], [-645,3450,8.9], [-705,4030,9], [-781,4930,9]
];
// Hermite-interpolatie in z voorkomt lussen, ook bij sterk ongelijke afstanden.
export function profiel(z) {
  let i = 0;
  while (i+2 < bakens.length && bakens[i+1][1] < z) i++;
  const [a,u,b] = bakens[i], [c,v,d] = bakens[i+1], L = v-u, t = Math.max(0,Math.min(1,(z-u)/L));
  const helling = j => {
    const p = bakens[Math.max(j-1,0)], q = bakens[Math.min(j+1,bakens.length-1)];
    return (q[0]-p[0])/(q[1]-p[1]);
  };
  const x = a+(c-a)*t*t*(3-2*t)+L*t*(1-t)*((1-t)*helling(i)-t*helling(i+1));
  const r = b+(d-b)*t+.19*Math.sin(z*.151)+.09*Math.sin(z*.413);
  return [x,r];
}
const zs = [474,480,486,493,501];
for(let z=510; z<4930; z+=z<1120?6:z<1600?16:55) zs.push(z);
zs.push(4930);
export const oevers = [-1,1].map(s => zs.map(z => {
  const [x,r] = profiel(z);
  return [x+s*r,z];
}));
export const diep = {p:[...oevers[0], ...oevers[1].slice().reverse()],g:[]};

// De buitenste grasvlakte en het water krijgen dezelfde uitsparing bij
// de noord- en zuidrand van het detailgebied. Geef het water wat overlap onder de oever.
export function omtrek(h, [mx,mz], marge=0) {
  const z = mz+h, [x,r] = profiel(z);
  const zij = oevers.map((rij,i) => {
    const s = i*2-1;
    return [[x+s*r,z],...rij.filter(p => p[1]>z)].map(([a,b])=>[a-mx+s*marge,mz-b]);
  });
  const noord = mz-h, [as,breedte] = boterProfiel(noord);
  const lip = boterOevers.map((rij,i) => {
    const s=i*2-1;
    return [[as+s*breedte,noord],...rij.filter(p=>p[1]<noord)].map(([a,b])=>[a-mx+s*marge,mz-b]);
  });
  return [[-h,-h],...zij[0],...zij[1].reverse(),[h,-h],[h,h],...lip[1],...lip[0].reverse(),[-h,h]];
}
