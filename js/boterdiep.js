// De Kleisloot op Haubois. Buiten de prent volgt een benadering in de
// richting van Noorderhoogebrug. Geen opmeting van het verdere tracé.
import { STAD } from './stadkaart.js';
const as = STAD.vaart.find(v => v.n === 'Boterdiep').p;
const lijn = [as[2], as[1], as[0], [-322,-1130], [-292,-1340], [-253,-1640],
  [-189,-2060], [-151,-2320], [-104,-2590], [-81,-2800], [-32,-3290],
  [41,-3790], [101,-4270], [186,-4950]];

export function boterProfiel(z) {
  let i=0;
  while (i+2<lijn.length && z<lijn[i+1][1]) i++;
  const [a,u]=lijn[i], [b,v]=lijn[i+1], t=Math.max(0, Math.min(1,(z-u)/(v-u)));
  return [a+(b-a)*t,5.55+.18*Math.sin(.17*z)+.12*Math.cos(.034*z)];
}
const zs=[-864,-871,-877,-880,-883,-886,-889,-892];
for(let z=-896;z>-4950;z-=z>-1280?6:z>-1800?18:48)zs.push(z);
zs.push(-4950);
export const boterOevers=[-1,1].map(s=>zs.map(z=>{
  const [x,r]=boterProfiel(z);
  return [x+s*r,z];
}));
export const buitenBoter={p:[...boterOevers[0],...boterOevers[1].slice().reverse()],g:[]};

// De gedigitaliseerde hartlijn gaat naast de gemetselde pijp langs.
// Centreer de vaart onder het gewelf en sluit geleidelijk aan op beide rakken.
export const boterVaart=[-1160,-1012,-953,-890,-867].map(z=>[boterProfiel(z)[0],z])
  .concat([[-356,-826],[-356.69,-807.26],[-360.67,-772.99],
    [-355.65,-763],as[4],as[5],as[6],[-142,-509]]);
