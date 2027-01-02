// Meetpunten in haubois.jpg (3000 px). Vanaf de gracht terug langs de
// Kleisloot, over de knik boven de Ebbingepoort tot onder de cartouche.
import { STAD } from './stadkaart.js';
import { naarWereld } from './kaartprojectie.js';
const as=STAD.vaart.find(v=>v.n==='Boterdiep').p;
const kleisloot=[[685,787],[666,775],[644,768],[599,767],[545,765],
  [511,745],[478,724],[452,704],[440,665],[428,574]].map(([x,y])=>naarWereld(x/1.5,y/1.5));
// Achter de cartouche en buiten de prent is het verloop indicatief.
const lijn=[[-393,-846],...kleisloot,[-370,-1210],[-327,-1340],[-275,-1640],
  [-189,-2060],[-151,-2320],[-104,-2590],[-81,-2800],[-32,-3290],
  [41,-3790],[101,-4270],[186,-4950]];

export function boterProfiel(z) {
  let i=0;
  while(i+2<lijn.length && z<lijn[i+1][1])i++;
  const [a,u]=lijn[i], [b,v]=lijn[i+1], t=Math.max(0,Math.min(1,(z-u)/(v-u)));
  // De doorsnede wordt in x genomen, ook bij het schuine rak.
  const breedte=5.55*Math.hypot(1,(b-a)/(v-u));
  return [a+(b-a)*t,breedte+.18*Math.sin(.17*z)+.12*Math.cos(.034*z)];
}
const zs=new Set(lijn.map(p=>p[1]));
for(let z=-848;z>-4950;z-=z>-900?2:z>-1280?6:z>-1800?18:48)zs.add(z);
const reeks=[...zs].sort((a,b)=>b-a);
export const boterOevers=[-1,1].map(s=>reeks.map(z=>{
  const [x,r]=boterProfiel(z);
  return [x+s*r,z];
}));
export const buitenBoter={p:[...boterOevers[0],...boterOevers[1].slice().reverse()],g:[]};

// De gedigitaliseerde hartlijn gaat naast de gemetselde pijp langs.
// Blijf aan de brugzijde van de beer, draai voor de boog het gewelf in.
const geul=[[-393,-856],[-389,-845],[-378,-827],[-367,-812],[-361.6,-805],
  [-358.4,-799],[-357.96,-796.3],[-360.67,-772.99],[-355.65,-763],...as.slice(4)];
const buiten=kleisloot.slice().reverse();
// Haubois tekende de wal in vogelvlucht. De gedrukte doorgang ligt
// daardoor iets naast de projectie van het gewelf in het 3D-model.
export const pijpOpPrent=naarWereld(756/1.5,851/1.5);
export const boterKaart=[...buiten,naarWereld(724/1.5,844/1.5),pijpOpPrent,
  naarWereld(787/1.5,858/1.5),...as.slice(4)];
export const boterAs=[...buiten,...geul];
export const boterVaart=[[boterProfiel(-1160)[0],-1160],...boterAs.slice(0,-1),[-142,-509]];

// De landweg volgt de westoever tot aan de brug. Het eerste punt ligt
// net voorbij de brug en wordt door de weg en het verkeer gedeeld.
export function ebbingeweg(g){
  const [x,,z]=g.f(0,0,-g.len-3);
  return [[x,z], ...[-881,-897,-921,-950,-980,-1011,-1037,-1066,-1124,-1210,-1340,-1640,-1700]
    .map(v=>[boterProfiel(v)[0]-17,v])];
}
