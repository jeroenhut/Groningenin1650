// Maten in modelmeters. Het bewaarde front van de Herepoort is 9 x 6,70 m.
// De rest is reconstructie. Zie docs/BRONNEN.md voor de keuzes per poort.
import { kader, tint, rgb } from './hulp.js';
import { gevel, vorm, deel, STEEN, ZAND, HOUT, IJZER, DAK, DONKER, STOEP } from './pand.js';

export const fronten = {
  Heerepoort:    { b:9,   h:6.70, steen:STEEN.zand, orde:true },
  Steentilpoort: { b:8.8, h:6.35, steen:STEEN.zandgrijs, orde:true },
  Oosterpoort:   { b:8,   h:5.25, steen:STEEN.bruin },
  'A-poort':     { b:8.4, h:5.1,  steen:STEEN.vaal },
  Kranepoort:    { b:7.2, h:5.4,  steen:STEEN.rood },
  Boteringepoort:{ b:8.8, h:5.8,  steen:STEEN.klooster },
  Ebbingepoort:  { b:8.3, h:5.45, steen:STEEN.paars }
};
const R=1.75, aanzet=2.35, buiten=8, binnen=29.4;
const opening = vorm(0,0,2*R,aanzet+R,'rond');

// Laag reliëf in de boogstenen en het fries. Ook van dichtbij echte diepte.
function relief(b,f,x,y,v,rx,ry,d,k) {
  const punt=(i,r,z)=>f(x+rx*r*Math.cos(i*Math.PI/6),y+ry*r*Math.sin(i*Math.PI/6),z);
  for(let i=0;i<12;i++) {
    b.vlak([punt(i,1,v),punt(i+1,1,v),punt(i+1,.63,v-d),punt(i,.63,v-d)],null,k,f.richting(0,0,-1));
    b.vlak([punt(i,.63,v-d),punt(i+1,.63,v-d),f(x,y,v-d*1.25)],null,k,f.richting(0,0,-1));
  }
}
function leeuw(b,f,x,y,k) {
  const bol=(u,h,v,w,t,d,a)=>relief(b,f,x+u,y+h,v,w,t,d,tint(k,a));
  bol(0,0,-.073,.235,.275,.16,.75);
  bol(0,.01,-.23,.155,.18,.07,1);
  for(const s of [-1,1]) {
    bol(s*.13,.14,-.22,.065,.07,.045,.93);
    bol(s*.065,.042,-.303,.032,.02,.018,.4);
    bol(s*.045,-.06,-.293,.068,.058,.06,1.08);
  }
  bol(0,-.023,-.344,.042,.03,.035,.68);
}

function natuursteen(b,f,W,H,here) {
  const k=rgb('#cbb997'), schaduw=tint(k,.82), steen=b.hout;
  const band=(u,w,y,h,v,kl=k)=>steen.doos(f,u-w/2,u+w/2,y,y+h,v,.015,kl,{onder:true});
  // Halve zuilen op postamenten, met verdiepte nissen tussen de paren.
  for(const s of [-1,1]) {
    for(const a of [2.38,W/2-.48]) {
      const x=s*a;
      band(x,.76,0,1.00,-.41,schaduw);
      band(x,.88,1,.13,-.46);
      for(const [y,h,r,t] of [[1.13,.14,.36,.33],[1.27,.09,.31,.29],[1.36,H-3.05,.29,.24],[H-1.69,.09,.27,.27],[H-1.60,.14,.27,.38]]) {
        steen.kolom(f,x,0,y,y+h,r,t,16,k);
      }
      band(x,.77,H-1.46,.14,-.4);
    }
    const m=s*(W/4+.95);
    band(m,1.22,1.09,.12,-.22);
    band(m,1.04,3.98,.09,-.18);
    band(m,2.52,H-1.32,.19,-.46);
    band(m,2.5,H-1.13,.63,-.39,schaduw);
    if(here) {
      // Affuit, wielen en loop, gestileerd in dezelfde zandsteen.
      const y=H-.85;
      steen.vlak([[m-.93,y+.03],[m+.83,y+.22],[m+.83,y+.08],[m-.93,y-.12]].map(([u,h])=>f(u,h,-.45)),null,k,f.richting(0,0,-1));
      band(m,1.18,y-.09,.10,-.465);
      for(const u of [-.42,.42]) {
        relief(steen,f,m+u,y-.08,-.46,.175,.175,.045,k);
        relief(steen,f,m+u,y-.08,-.51,.06,.06,.03,schaduw);
      }
    }
  }
  band(0,4.14,H-1.32,.19,-.19);
  band(0,4.12,H-1.13,.63,-.12,schaduw);
  band(0,W-.27,H-.5,.10,-.42);
  band(0,W,H-.4,.16,-.52);
  band(0,W-.12,H-.24,.24,-.34,schaduw);
  if(here) {
    deel(b,f,'j1621',0,H-1.06,-.15,{w:1.04,h:.49});
    for(const a of [.25,.5,.75]) leeuw(steen,f,2.06*Math.cos(a*Math.PI),aanzet+2.06*Math.sin(a*Math.PI),k);
  }
}

function portaal(b,f,n,buitenfront) {
  const cfg=fronten[n], orde=buitenfront && cfg.orde;
  const W=buitenfront?cfg.b:7.6, H=buitenfront?cfg.h:5.1, m=W/2, d=buitenfront?4.6:4.15;
  const k=orde?cfg.steen:buitenfront?cfg.steen:STEEN.klooster;
  const items=[{t:'gat',u:0,y:0,w:2*R,h:aanzet+R,vorm:'rond',diep:.18}];
  if(orde) for(const s of [-1,1]) items.push({t:'nis',u:s*(W/4+.95),y:1.21,w:.89,h:2.55,vorm:'rond',diep:.31,k:tint(k,.63)});
  const bak=orde?'zand':'muur';
  gevel(b,f,[[-m,0],[m,0],[m,H],[-m,H]],items,{bak,k});
  for(const s of [-1,1]) {
    const u=s*m;
    b[bak].vlak([f(u,0,0),f(u,H,0),f(u,H,d),f(u,0,d)],null,k,f.richting(s,0,0));
    b.muur.vlak([f(s*R,0,d),f(u,0,d),f(u,4.1,d),f(s*R,4.1,d)],null,STEEN.bruin,f.richting(0,0,1));
  }
  // Achterkant boven de wal, zonder een wand door het gewelf te zetten.
  b.muur.vlak([f(-m,4.1,d),f(m,4.1,d),f(m,H,d),f(-m,H,d)],null,STEEN.bruin,f.richting(0,0,1));
  const kl=orde?ZAND:tint(k,1.06);
  const a=(i,r,v)=>f(r*Math.cos(i*Math.PI/16),aanzet+r*Math.sin(i*Math.PI/16),v);
  for(let i=0;i<16;i++) {
    const r=R+(orde ? .55 : .33);
    b.hout.vlak([a(i+.015,R,-.075),a(i+.985,R,-.075),a(i+.985,r,-.075),a(i+.015,r,-.075)],null,tint(kl,i%2?1.12:.9),f.richting(0,0,-1));
  }
  for(const s of [-1,1]) {
    const x=s*(R+.16);
    for(let i=0;i<6;i++) b.hout.doos(f,x-.16,x+.16,i*.39,i*.39+.377,-.075,.01,tint(kl,i%2?.94:1.04));
    b.hout.doos(f,x-.24,x+.24,aanzet-.12,aanzet+.04,-.15,.01,ZAND);
  }
  b.hout.doos(f,-m,m,H-.1,H,0,d,k,{onder:true});
  if(orde) natuursteen(b,f,W,H,n==='Heerepoort');
  else if(n==='Kranepoort') {
    for(const v of [0,d]) b.muur.vlak([f(-m,H,v),f(m,H,v),f(0,H+3.3,v)],null,k,f.richting(0,0,v?1:-1));
    b.hout.doos(f,-.4,.4,H+.4,H+1.5,-.05,0,DONKER);
    for(const s of [-1,1]) b.dak.vlak([f(s*(m+.2),H-.16,-.1),f(s*(m+.2),H-.16,d+.1),f(0,H+3.36,d+.1),f(0,H+3.36,-.1)],[[0,0],[2,0],[2,2],[0,2]],DAK.rood,f.richting(s,1,0));
  } else {
    b.hout.doos(f,-m-.09,m+.09,H-.18,H,-.2,.35,ZAND,{onder:true});
    if(buitenfront && /Boteringe|Ebbinge/.test(n)) {
      for(const s of [-1,1]) {
        const x=s*(m-.62);
        b.muur.doos(f,x-.33,x+.33,0,H-.33,-.25,0,k,{uv:.5});
        b.hout.doos(f,x-.42,x+.42,H-.43,H-.18,-.34,0,ZAND);
      }
      b.hout.doos(f,-m,m,H-.69,H-.58,-.12,0,ZAND);
    }
  }
}

export function bouwPoort(b,p,blokkeer) {
  const f=p.f, [x,,z]=f(0,0,binnen), [u,,v]=f.richting(-1,0,0), [a,,c]=f.richting(0,0,-1);
  const [ox,,oz]=f(0,0,buiten);
  portaal(b,kader(ox,oz,-u,-v,-a,-c),p.n,true);
  portaal(b,kader(x,z,u,v,a,c),p.n,false);
  // Doorlopend gemetseld tongewelf tot aan het stadsfront.
  const stukken=[buiten+.18,12.6,16,21,25.25,binnen-.18];
  for(let j=1;j<stukken.length;j++) {
    const z0=stukken[j-1],z1=stukken[j],k=tint(STEEN.bruin,[0,.82,.59,.47,.59,.82][j]);
    let t=0;
    for(let i=1;i<opening.length;i++) {
      const [x,y]=opening[i], [u,h]=opening[(i+1)%opening.length], e=t+Math.hypot(u-x,h-y);
      b.muur.vlak([f(x,y,z0),f(u,h,z0),f(u,h,z1),f(x,y,z1)],[[t,z0],[e,z0],[e,z1],[t,z1]].map(q=>q.map(v=>v*.5)),k,f.richting(-x-u,Math.min(0,2*aanzet-y-h),0));
      t=e;
    }
  }
  // Brugdek op 30 cm, dan een korte helling naar het straatniveau.
  for (const [v0,v1,y0,y1] of [[8.5,10,.3,.15],[10,11.5,.15,.003]]) {
    b.hout.vlak([f(-R,y0,v0),f(R,y0,v0),f(R,y1,v1),f(-R,y1,v1)],null,STOEP,[0,1,0]);
  }
  // Opengeslagen vleugels, met de ronde kop van de doorgang en ijzeren gehengen.
  for(const s of [-1,1]) {
    const x=s*(R-.105);
    for(let i=0;i<10;i++) {
      const t=R*(i+.5)/10, z=buiten+.54+i*R/10;
      b.hout.doos(f,x-.075,x+.075,.32,aanzet+Math.sqrt(R*R-(R-t)**2)-.08,z,z+.168,tint(HOUT,i%2?1.04:.88));
    }
    for(const y of [.44,1.5,2.31]) b.hout.doos(f,x-.093,x+.093,y,y+.09,8.48,10.22,IJZER);
    const rand=(a,b,z0,z1)=>blokkeer(f,s>0?a:-b,s>0?b:-a,z0,z1);
    rand(R,fronten[p.n].b/2,buiten,12.6);

    rand(R,3.8,25.25,binnen);
    rand(R-.2,R,8.45,10.35);
  }
}

// De walgang boven de tunnel blijft open. Op straatniveau zijn de
// zijmuren ondoordringbaar. De fronten en deurvleugels staan in het raster.
export function raaktGewelf(poorten,x,z,y,r) {
  if(y>=3) return false;
  for(const p of poorten) {
    const dx=x-p.o[0], dz=z-p.o[1];
    if(Math.abs(dx)>32 || Math.abs(dz)>32) continue;
    const v=dx*p.z.n[0]+dz*p.z.n[1], u=Math.abs(dx*p.z.e[0]+dz*p.z.e[1]);
    if(v>12.6-r && v<25.25+r && u>R-r && u<3.2+r) return true;
  }
  return false;
}
