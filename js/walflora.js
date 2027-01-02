// De vestinglijnen zelf zijn recht. Slijtage en groei verschillen per strook.
// Alleen de voeten en de bermen krijgen opslag. Het schootsveld blijft open.
import * as THREE from 'three';
import { Bak, toeval, tint, rgb, kader, binnen } from './hulp.js';
import { STAD } from './stadkaart.js';

const grasgroen=rgb('#75803c'), tak=rgb('#58432e');
function pol(soort,licht) {
  const b=new Bak(), r=toeval(soort==='riet'?261:933), f=kader(0,0,1,0,0,1);
  const blad=(p,k)=>{ b.vlak(p,null,k); b.vlak([...p].reverse(),null,k); };
  if(soort==='doorn'){
    for(let i=0;i<(licht?3:6);i++){
      const x=r()-.5,z=r()-.5,y=r.tussen(.28,.65);
      if(licht){
        const k=tint(grasgroen,r.tussen(.53,.86));
        b.kolom(f,x,z,-.12,y-.04,.1,.44,5,tint(k,.68),{dek:false});
        b.kolom(f,x,z,y-.04,y+.36,.44,.03,5,k);
        continue;
      }
      b.kolom(f,x,z,-.15,y,.037,.014,4,tak);
      for(let j=0;j<3;j++){
        const u=x+r()*.56-.28,v=z+r()*.56-.28,h=y+j*.11;
        const k=tint(rgb(r.kies(['#505a2e','#5e622b','#77712e'])),r.tussen(.7,1.2));
        b.kolom(f,u,v,h-.27,h,.09,.32,5,tint(k,.68),{dek:false});
        b.kolom(f,u,v,h,h+.23,.32,.055,5,k);
      }
    }
  } else {
    const lang=soort==='riet';
    for(let j=0;j<(licht?(lang?8:5):(lang?17:11));j++){
      const x=(r()-.5)*.81,z=(r()-.5)*.81,a=r()*6.283,h=(lang?1.38:.38)*r.tussen(.48,1.15);
      const u=Math.sin(a),v=Math.cos(a),k=tint(grasgroen,r.tussen(.62,1.4));
      const w=licht?.062:lang?.035:.057;
      const as=(t,s)=>[x+u*t*t*.26+v*s*w,t*h-.09,z+v*t*t*.26-u*s*w];
      if(licht){
        blad([as(0,-1),as(0,1),as(1,0)],k);
        if(lang && j%3===0)blad([as(.83,-.83),as(.83,.83),as(1.12,0)],rgb('#a08357'));
        continue;
      }
      blad([as(0,-1),as(0,1),as(.57,.71),as(.57,-.71)],tint(k,.67));
      blad([as(.57,-.71),as(.57,.71),as(1,0)],k);
      if(lang && j%3===0){
        const [p,y,q]=as(.66,0);
        blad([[p-.023,y,q],[p+.023,y,q],[p+.08,h+.21,q]],rgb('#aa8c4a'));
        b.kolom(f,p+.06,q,h-.04,h+.25,.055,.006,4,rgb('#a08357'));
      }
    }
  }
  return b.geometrie();
}

// Bewaar de camera-onafhankelijke plaatsing. Dezelfde pol wordt hergebruikt.
export function walflora(zijden, rand, normaal, open, kanon) {
  const r=toeval(162412), planten={riet:[],doorn:[],berm:[]};
  const zet=(naam,x,y,z,s)=>planten[naam].push([x,y,z,s,r()*6.28,r.tussen(.72,1.26)]);
  for(const z of zijden){
    for(let s=5;s<z.L-5;s+=r.tussen(3.2,9)){
      const punt=(t,d)=>[z.a[0]+z.e[0]*t+z.n[0]*d,z.a[1]+z.e[1]*t+z.n[1]*d];
      const vrij=d=>!z.open.some(o=>Math.abs(s-o.s-o.k*d)<o.hw+8);
      // Een open strook tussen de pollen langs de stenen voet.
      if(vrij(0) && r()<.44){
        for(let l=0;l<r.tussen(3,10);l++){
          const [x,y]=punt(s+r.tussen(-3,3),-r.tussen(.18,1.35));
          zet('riet',x,-1.62,y,r.tussen(.68,1.27));
        }
      }
      if(vrij(8) && s>12 && s<z.L-12 && r()<.62){
        for(let j=0;j<4;j++){
          const [x,y]=punt(s+j*.77,r.tussen(7.5,8.12));
          zet('doorn',x,.83,y,r.tussen(.52,1.06));
        }
      }
      for(const [d,h,m] of [[3.95,.87,6],[8.02,.87,12],[23.69,4.58,31]]){
        if(!vrij(d)||s<m||s>z.L-m)continue;
        const [x,y]=punt(s,d);
        if(d>10 && kanon.some(q=>Math.hypot(x-q.p[0],y-q.p[2])<7))continue;
        for(let j=0;j<4;j++){
          const [u,v]=punt(s+r.tussen(-2,2),d+r.tussen(-.21,.17));
          zet('berm',u,h,v,r.tussen(.56,1.3));
        }
      }
    }
  }
  for(const [i,[x,z]] of rand.entries()){
    if(r()>.43 || open(x,z,9)) continue;
    const [u,v]=normaal[i];
    for(let j=0;j<9;j++){
      const s=r.tussen(-3,3),d=r.tussen(.65,1.85);
      const a=x-u*d+v*s,b=z-v*d-u*s;
      if(binnen(STAD.gracht,a,b))zet('riet',a,-1.62,b,r.tussen(.66,1.22));
    }
  }
  return planten;
}

export function zetWalflora(scene,mat,planten){
  const o=new THREE.Object3D();
  const groepen=Object.entries(planten).map(([naam,lijst])=>{
    const vol=pol(naam,false), licht=pol(naam,true);
    const mesh=new THREE.InstancedMesh(vol,mat,lijst.length);
    // Bezoek per verplaatsing alleen vakken die het zoekgebied raken.
    const vakken=new Map();
    for(const polletje of lijst){
      const sleutel=Math.floor(polletje[0]/100)*1000+Math.floor(polletje[2]/100);
      if(!vakken.has(sleutel))vakken.set(sleutel,[]);
      vakken.get(sleutel).push(polletje);
    }
    mesh.name='Wal · '+naam;
    mesh.frustumCulled=false;
    mesh.count=0;
    mesh.receiveShadow=true;
    scene.add(mesh);
    return {mesh,vakken,vol,licht,kort:naam==="berm"?50:naam==="riet"?115:125,bereik:naam==='berm'?88:naam==='riet'?187:230};
  });
  let x=1e6,z=1e6,y=1e6;
  const werkBij=p=>{
    if((p.x-x)**2+(p.y-y)**2+(p.z-z)**2<81)return;
    ({x,y,z}=p);
    for(const {mesh,vakken,straal:bereik} of groepen){
      let n=0;
      const lim=bereik*bereik;
      if(y<bereik+8)
      for(let i=Math.floor((x-bereik)/100);i<=Math.floor((x+bereik)/100);i++)
      for(let j=Math.floor((z-bereik)/100);j<=Math.floor((z+bereik)/100);j++)
      for(const [a,b,c,s,h,v] of vakken.get(i*1000+j) || []){
        const d=(x-a)**2+(z-c)**2+(y-b)**2;
        if(d>=lim)continue;
        o.position.set(a,b,c);
        o.rotation.y=h;
        o.scale.set(s,s*v*Math.min(1,5*(1-d/lim)),s);
        o.updateMatrix();
        mesh.setMatrixAt(n++,o.matrix);
      }
      mesh.count=n;
      mesh.visible=n>0;
      if(n){
        mesh.instanceMatrix.clearUpdateRanges();
        mesh.instanceMatrix.addUpdateRange(0,n*16);
        mesh.instanceMatrix.needsUpdate=true;
      }
    }
  };
  werkBij.kiesBeeld=(beeld,mobiel)=>{
    const klein=beeld==='vlot'||mobiel && beeld!=='mooi';
    x=1e6;
    for(const g of groepen){
      g.mesh.geometry=klein?g.licht:g.vol;
      g.straal=klein?g.kort*(beeld==='vlot'?.75:1):g.bereik;
    }
  };
  werkBij.kiesBeeld('auto',false);
  return werkBij;
}
