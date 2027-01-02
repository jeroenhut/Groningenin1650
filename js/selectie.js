// De vaste index identificeert de persoon of het schip in de simulatie.
// Alleen wat in beeld kan komen krijgt een aaneengesloten plek op de GPU.
// Verplaats kleur en gang mee, ook als het eerste zichtbare schip verandert.
export function selectie(meshes) {
  const bron=new Map();
  for(const m of meshes){
    const velden=[m.instanceColor,m.geometry.attributes.gang].filter(Boolean);
    bron.set(m,velden.map(a=>[a,a.array.slice()]));
  }
  return {
    begin(){for(const m of meshes)m.count=0;},
    plaats(m,i,stil=false){
      const j=m.count++;
      for(const [a,oud] of bron.get(m)){
        const n=a.itemSize;
        for(let k=0;k<n;k++)a.array[n*j+k]=oud[n*i+k];
        if(stil && a===m.geometry.attributes.gang)a.array[n*j+2]=.02;
      }
      return j;
    },
    klaar(){
      for(const [m,velden] of bron){
        m.visible=m.count>0;
        if(!m.visible)continue;
        m.instanceMatrix.needsUpdate=true;
        for(const [a] of velden)a.needsUpdate=true;
      }
    }
  };
}

// Grote statische verzamelingen (bijv. alle houten onderdelen aan de kades)
// hadden één bol rond de hele stad. Deel alleen die bakken op. Elk vlak blijft
// intact. De vakken delen hun vertexbuffers en krijgen eigen indices en grenzen.
export function stadsdelen(THREE,geo,mobiel){
  const pos=geo.attributes.position;
  if(!mobiel || pos.count<120000 || geo.index)return [geo];
  geo.computeBoundingBox();
  const {min,max}=geo.boundingBox;
  if(max.x-min.x<600 && max.z-min.z<600)return [geo];
  const vakken=new Map(),punt=new THREE.Vector3();
  for(let i=0;i<pos.count;i+=3){
    const sleutel=Math.round(pos.getX(i)/630)*1000+Math.round(pos.getZ(i)/630);
    let vak=vakken.get(sleutel);
    if(!vak){
      vak={indices:[],grens:new THREE.Box3()};
      vakken.set(sleutel,vak);
    }
    vak.indices.push(i,i+1,i+2);
    for(let j=i;j<i+3;j++)vak.grens.expandByPoint(punt.fromBufferAttribute(pos,j));
  }
  return Array.from(vakken.values(),({indices,grens})=>{
    const g=new THREE.BufferGeometry();
    for(const [naam,a] of Object.entries(geo.attributes))g.setAttribute(naam,a);
    g.setIndex(indices);
    g.boundingBox=grens;
    g.boundingSphere=grens.getBoundingSphere(new THREE.Sphere());
    return g;
  });
}
