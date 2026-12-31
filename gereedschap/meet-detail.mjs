// Uitvoeren met Node 24 en @napi-rs/canvas. Er is geen WebGL-context nodig.
import { createRequire, registerHooks } from 'node:module';
const bestand = pad => new URL('../js/'+pad, import.meta.url).href;
registerHooks({resolve(naam, ctx, next) {
  return naam === 'three' ? {shortCircuit:true, url:bestand('three.module.min.js')} : next(naam, ctx);
}});
const { createCanvas, ImageData } = createRequire(import.meta.url)('@napi-rs/canvas');
globalThis.ImageData = ImageData;
globalThis.document = {createElement:()=>createCanvas(8,8)};
const { deelAtlas } = await import(bestand('verf.js'));
const { bouwBlokken } = await import(bestand('huizen.js'));
const { bouwMonumenten } = await import(bestand('monumenten.js'));
const { bouwStad } = await import(bestand('stad.js'));
const { STARTBEREIK, TITELMARGE } = await import(bestand('kwaliteit.js'));
const { zuinig } = await import(bestand('hulp.js'));
deelAtlas();
const {brokken,info} = bouwBlokken();
console.log('Aantal groepen',brokken.length,'aantal in info',info.aantal,'lantaarnposities huizen',info.lantaarn.length);
bouwMonumenten(info);
bouwStad(info);
console.log('Lantaarnposities met monumenten en stad',info.lantaarn.length);
const som = (a,f) => a.reduce((s,q)=>s+f(q),0);
const bytes = g => som([g.index,...Object.values(g.attributes)],q=>q?.array.byteLength||0);
const driehoeken = g => (g.index?.count||g.attributes.position.count)/3;
console.log('Lage detailstand hele stad, driehoeken',som(brokken,q=>driehoeken(q.laag.geometrie())));
for(const q of brokken) q.laag=null;
for(const straal of [90,STARTBEREIK+TITELMARGE,485,1200]){
  const selectie=brokken.filter(q=>Math.hypot(q.x,q.z)-q.R<straal);
  for (const q of selectie) {
    if(q.meting)continue;
    const generatie=q.teken();
    let stap=generatie.next();
    while(!stap.done)stap=generatie.next();
    const bakken=stap.value;
    q.meting={driehoeken:0,bytes:0,objecten:0};
    for (const [k,b] of Object.entries(bakken)){
      if (b.leeg)continue;
      const g=zuinig(b,k==='deel');
      if(!g.attributes.position.array.every(Number.isFinite)) throw Error('Ongeldige positie in '+k);
      q.meting.driehoeken+=driehoeken(g);
      q.meting.bytes+=bytes(g);
      q.meting.objecten++;
    }
  }
  console.log(straal,'m',selectie.length,'groepen',som(selectie,q=>q.meting.driehoeken),'driehoeken',
    (som(selectie,q=>q.meting.bytes)/2**20).toFixed(2),'MiB',som(selectie,q=>q.meting.objecten),'meshes');
}
