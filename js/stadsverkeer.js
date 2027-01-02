import { ebbingeweg } from './boterdiep.js';
// Plaatsen zijn modelmeters. Het zijn voorbeelden van vrachtbewegingen, geen
// telling of historische dienstregeling. Houd de goederen bij hun losplaats.
export const vrachten = {
  Haven: ['smak','hout','vaten','smak','leeg'],
  A: ['vaten','hout','hooi','leeg'],
  'Loopende Diep': ['hooi','vaten','leeg','hout'],
  Schuitendiep: ['turf','turf','leeg','turf','vaten'],
  Damsterdiep: ['vaten','leeg','hooi']
};

export function ladingschip(water,groot,keuze) {
  const typen = groot ? vrachten[water] : water==='Boterdiep' ? ['boterton','jol','praam','boterton'] :
    water==='Schuitendiep' ? ['turfboot','praam','kap','turfboot'] : ['jol','praam','kap','praam'];
  return typen[Math.floor(keuze*typen.length)];
}

// In 1672 is de zuidkant frontgebied. De grens is een ruime uitsluiting
// voor het tafereel, geen historische contour van het gebombardeerde gebied.
export function zuidfront(x,z) {
  return z>260 && x> -150 && z+.64*x>525;
}
export function stremming(schip,beleg) {
  return beleg && (schip.pad ? schip.pad.zuid : schip.water==='Zuiderdiep' ||
    schip.water==='Damsterdiep' || schip.water==='A' && schip.z>160 ||
    schip.water==='Schuitendiep' && schip.z>0);
}

export function pad(p) {
  const len=[0];
  for(let i=1;i<p.length;i++)len.push(len[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
  return {p,len,L:len.at(-1),b:8};
}

// De kop van een span volgt de wegas door het gewelf, vervolgens de hoofdstraat.
// De stadszijde heeft een korte halte om te lossen. Twee sleden rijden lokaal.
export function vrachtritten(poorten) {
  const door=(naam,...punten)=>{
    const g=poorten.find(p=>p.n===naam);
    const as=v=>{const [x,,z]=g.f(0,0,v);return [x,z];};
    const buiten=naam==='Ebbingepoort'?ebbingeweg(g).slice(0,5).reverse():
      [as(-g.len-(naam==='Steentilpoort'?23:67))];
    return { ...pad([...buiten,as(32),...punten]), aanloop:buiten.length-1, poort:naam, g };
  };
  const boteringe=door('Boteringepoort',[-638.6,-718],[-617,-681],[-556,-588],[-495,-506],[-432,-423],[-384,-358],[-369,-338]);
  const ebbinge=door('Ebbingepoort',[-382,-707],[-326,-618],[-272,-534],[-222,-462],[-163,-374],[-106,-237],[-57,-125]);
  const west=door('A-poort',[-625,242],[-597,235],[-549,237],[-529,238],[-412,235]);
  const oost=door('Steentilpoort',[665,52],[661,52],[658.5,52],[655,54.9],[653,54],[645,51],[553,110],[523,131],[452,179],[431,184.4],[388,211],[326,246],[292,264]);
  const drenthe=door('Heerepoort',[105,522],[107,515],[99,478],[79,391],[65,348],[49,311],[44,299]);
  const ooster=door('Oosterpoort',[311,388],[279,338],[250,294]);
  const rit=(k,st,fractie)=>({k,st,t:fractie*st.L,zijde:0,breed:8,v:k==='koets'?1.9:1.2,vastPad:true,pauze:0});
  return [
    rit('hooi',boteringe,.16),rit('hooi',drenthe,.41),
    rit('graan',ebbinge,.14),rit('graan',boteringe,.77),rit('graan',oost,.58),rit('graan',west,.26),
    rit('slee',pad([[-326,-618],[-272,-534],[-222,-462],[-163,-374]]),.5),
    rit('slee',pad([[-597,235],[-549,237],[-529,238],[-412,235]]),.73),
    rit('slee',pad([[-222,-462],[-321,-398],[-384,-358]]),.4),
    rit('slee',pad([[388,211],[326,246],[292,264]]),.45),
    rit('koets',ooster,.38),rit('koets',ebbinge,.82)
  ];
}

export function wagenHoogte(st,x,z,brug) {
  if(st.g){
    const {o,len,z:{n}}=st.g;
    const d=(x-o[0])*n[0]+(z-o[1])*n[1];
    if(d>=-len-3 && d<11.5)return .3*Math.min(1,(d+len+3)/3,(11.5-d)/3);
  }
  return brug(x,z);
}

// De positie op de rechte aanloop is bekend, ook vóór het eerste beeld.
// Laat een span op een nog neergelegde klep de oversteek afmaken.
// Na hervatten uit de nacht kan de klep inmiddels al omhoog staan.
export function wachtOpBrug(p,dicht){
  if(!p.st.g)return false;
  const i=p.st.aanloop, [x,z]=p.st.p[i], teken=Math.sign(p.v);
  for(const q of dicht){
    if(q.poort!==p.st.poort)continue;
    const klep=p.st.len[i]+(q.x-x)*q.d[0]+(q.z-z)*q.d[1];
    const afstand=(klep-p.t)*teken;
    if(q.hoek>0 && Math.abs(afstand)<=8.2){
      p.t=klep-teken*12;
      p.x=p.z=null;
      return false;
    }
    if(afstand>8.2 && afstand<=12 && p.x!=null)return true;
  }
  return false;
}
