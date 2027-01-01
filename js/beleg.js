// Uitsnede van het zuidfront, naar de kopie van Cranssen (UB Utrecht 1874/290939).
// De knikken en profielen zijn een schets. De basisstad blijft die van circa 1650.
import * as THREE from 'three';
import { Bak, kader, toeval, tint, rgb } from './hulp.js';

const aarde=rgb('#775337'), donker=rgb('#3c3026'), wilg=rgb('#987347');
import { fronten, gangen } from './zuidfront.js';
const basis=q=>kader(q.x,q.z,q.dz,-q.dx,q.dx,q.dz);
export function batterijvolk(){
  return fronten.flatMap(q=>{
    const f=basis(q);
    return [-7,-2,3,7].flatMap(u=>[1,-1].map(s=>{
      const [x,,z]=f(u+s*.84,0,s===1?2.45:4.15);
      return {x,z,y:.1,beleg:true,s:s===1?'busschieter':'musketier',h:Math.atan2(-q.dx,-q.dz)+s*.35};
    }));
  });
}
function korf(b,f,u,v,y,r){
  const k=tint(wilg,r.tussen(.79,1.18)),h=y+r.tussen(1,1.22);
  b.kolom(f,u,v,y-.12,h,.43,.48,10,k,{dek:false});
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    b.kolom(f,u+.46*Math.cos(a),v+.46*Math.sin(a),y,h+.09,.025,.028,4,donker);
  }
  for(let j=1;j<=6;j++){
    const z=y+(h-y)*j/6,r=.445+.05*j/6;
    b.kolom(f,u,v,z-.07,z,r,r,10,tint(k,.68),{dek:false});
  }
  b.kolom(f,u,v,h-.04,h+.07,.46,.31,9,aarde);
}

export function bouwBeleg(){
  const b=new Bak(), r=toeval(1672), bots=[], monden=[];
  const blok=(f,a,c,d,e)=>bots.push([f(a,0,d),f(c,0,d),f(c,0,e),f(a,0,e)].map(([x,,z])=>[x,z]));
  // Een donkere loopstrook met aan weerszijden opgeworpen aarde.
  for(const pad of gangen) for(let j=1;j<pad.length;j++){
    const [x,z]=pad[j-1],dx=pad[j][0]-x,dz=pad[j][1]-z,L=Math.hypot(dx,dz);
    const f=kader(x,z,dx/L,dz/L,-dz/L,dx/L);
    const n=Math.ceil(L/4);
    const rij=Array.from({length:n+1},(_,i)=>[L*i/n,r.tussen(1.05,1.48),r.tussen(.85,1.1)]);
    for(let i=1;i<=n;i++){
      const a=rij[i-1],c=rij[i];
      const vlak=(v,w,y,h,k)=>{
        const p=([u,H,d],v,y)=>f(u,.085+y*H,v*d);
        b.vlak([p(a,v,y),p(c,v,y),p(c,w,h),p(a,w,h)],null,tint(k,r.tussen(.86,1.12)),[0,1,0]);
      };
      vlak(-1.08,1.08,0,0,donker);
      for(const s of [-1,1]){
        const hoogte=s===1?1:.66;
        vlak(s*1.08,s*1.87,0,hoogte,aarde);
        vlak(s*1.87,s*2.7,hoogte,hoogte*.94,tint(aarde,1.17));
        vlak(s*2.7,s*4.4,hoogte*.94,-.11,aarde);
      }
    }
    for(const s of [-1,1])blok(f,0,L,s*1.55,s*3.35);
  }
  const grondwerk=b.p.length/3, aardenWallen=bots.length;
  for(const q of fronten){
    const f=basis(q);
    b.doos(f,-11,11,-.15,.115,-4.7,5.6,aarde);
    for(let i=-10;i<=10;i++)korf(b,f,i,-3,.12,r);
    blok(f,-10.6,10.6,-3.6,-2.45);
    for(let u of [-7,-2,3,7]){
      // Gedrongen bronzen mortier in een houten stoel.
      b.doos(f,u-1.08,u+1.08,.1,.29,-1.2,1.34,wilg);
      for(const s of [-1,1])b.doos(f,u+s*.53-.08,u+s*.53+.08,.28,.8,-.81,.87,donker);
      const as=(t,a,w)=>f(u+w*Math.cos(a),.62+t*.84+w*Math.sin(a)*.54,-t*.54+w*Math.sin(a)*.84);
      const brons=rgb('#786340');
      for(const [t,h,w,v,k] of [[-.35,.67,.29,.45,brons],[.67,.85,.49,.5,tint(brons,1.3)],[.85,.85,.5,.31,brons],[.85,.44,.31,.001,rgb('#1d1b14')]]){
        for(let i=0;i<14;i++){
          const a=i*Math.PI/7,c=(i+1)*Math.PI/7;
          const P=[as(t,a,w),as(t,c,w),as(h,c,v),as(h,a,v)];
          b.vlak(P,null,k); b.vlak(P.reverse(),null,k);
        }
      }
      monden.push(as(.86,0,0));
      blok(f,u-1.1,u+1.1,-1.2,1.35);
    }
  }
  return {bak:b,monden,bots,grondwerk,aardenWallen};
}

export function maakBeleg(scene,mat,kanon,wolk,vuur,knal) {
  let werk,laag,actief=false,ontzet=false,spel=false,t=0,i=0;
  const zuid=kanon.filter(q=>[44,49,39].includes(q.i));
  function wissel(aan,verlaten=false) {
    if(aan && !laag){
      werk=bouwBeleg();
      laag=new THREE.Mesh(werk.bak.geometrie(),mat);
      laag.name='1672 · Approches en batterijen';
      laag.castShadow=laag.receiveShadow=true;
      scene.add(laag);
      delete werk.bak;
    }
    actief=aan;
    ontzet=aan && verlaten;
    if(laag){
      laag.visible=actief;
      laag.geometry.setDrawRange(0,ontzet?werk.grondwerk:Infinity);
    }
    if(!aan || ontzet){spel=false;i=0;}
  }
  function stap(dt,cam){
    if(!spel || (t-=dt)>0)return;
    const j=i++;
    t=3.3+(j%3)*.65;
    if(j%2){vuur(zuid[(j>>1)%zuid.length],cam);return;}
    const p=werk.monden[(j>>1)%werk.monden.length];
    wolk(p,[0,3,-2],-1);
    for(let k=0;k<18;k++)wolk(p,[Math.random()*5-5,3+Math.random()*8,-Math.random()*6],.55+Math.random());
    knal(cam.position.distanceTo(new THREE.Vector3(...p)));
  }
  function blokkeert(x,z){
    if(!actief || z<450 || x<225)return false;
    return werk.bots.some(([[a,b],[c,d],,[e,f]],j)=>{
      if(ontzet && j>=werk.aardenWallen)return false;
      const u=(x-a)*(c-a)+(z-b)*(d-b),v=(x-a)*(e-a)+(z-b)*(f-b);
      return u>=0 && v>=0 && u<=(c-a)**2+(d-b)**2 && v<=(e-a)**2+(f-b)**2;
    });
  }
  return {wissel,stap,blokkeert,get actief(){return actief;},get ontzet(){return ontzet;},get speelt(){return spel;},
    speel(aan){spel=actief && !ontzet && aan;t=0;}};
}
