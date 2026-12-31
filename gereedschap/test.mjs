// Meet het doel van het bewegende schip, vóór de vertraging in bochten.
// npm test, met Node 24. Geen browser of losse kopie van Three.js nodig.
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const bestand = pad => new URL('../js/'+pad, import.meta.url).href;
registerHooks({resolve(naam, ctx, next) {
  return naam === 'three' ? {shortCircuit:true, url:bestand('three.module.min.js')} : next(naam, ctx);
}});
const { STAD } = await import(bestand('stadkaart.js'));
const { naarWereld, naarPrent } = await import(bestand('kaartprojectie.js'));
const { peil } = await import(bestand('peil.js'));
const { regelKwaliteit, STARTBEREIK, TITELMARGE, detailStraal } = await import(bestand('kwaliteit.js'));
const { ROUTES } = await import(bestand('routes.js'));
const { plaatsNummers } = await import(bestand('gids.js'));
const { handelsvak, bedrijvigheid, vracht } = await import(bestand('handel.js'));
assert.equal(STAD.ijking[2].length,47);
let aantal = 0, max = 0;
for (const v of STAD.vaart) for (const [x,z] of v.p) {
  // Haubois-hartlijnen staan op hele beeldpunten in WATER in stad.py.
  const [a,b] = naarPrent(x,z);
  const [u,w] = naarWereld(Math.round(a),Math.round(b));
  const fout = Math.hypot(u-x,w-z);
  assert.ok(fout < .0072, v.n+' mist het ijkpunt met '+fout+' m');
  max = Math.max(max,fout);
  aantal++;
}
assert.equal(aantal,90);
console.log(aantal,'waterpunten, grootste afrondingsverschil',max.toFixed(5),'m');
let rondjes = 0;
for(let a=80; a<=1920; a+=14) for(let b=80; b<=1660; b+=14) {
  const w = naarWereld(a,b), p = naarPrent(...w);
  assert.ok(p && Math.hypot(p[0]-a,p[1]-b)<.003,'Terugprojectie '+[a,b]);
  rondjes++;
}
console.log(rondjes,'kaartposities heen en terug');
for (const q of STAD.water) for (const p of q.p) assert.equal(peil(...p),0);
for (const q of STAD.bruggen) assert.equal(peil(...q.p),0);
assert.ok(peil(0,0)>peil(-260,185) && peil(-260,185)>peil(-540,185));
assert.equal(handelsvak(56,0),'koren');
assert.equal(handelsvak(53,34),'vlees');
assert.equal(handelsvak(-10,52),'boter');
assert.equal(bedrijvigheid(1),0);
assert.equal(bedrijvigheid(12),1);
assert.deepEqual(['turf','leeg','vaten','hout'].map(vracht),['turf',null,'ton','hout']);
assert.equal(detailStraal('auto', STARTBEREIK)+TITELMARGE,175);
assert.equal(detailStraal('vlot',500),90);
const optie = {raak:false,beeld:'auto',klaar:true,maxDpr:1,titel:false};
let stand = {bereik:140, dpr:1, goed:0};
for(let i=0;i<5;i++) stand=regelKwaliteit(stand,50,optie);
assert.ok(stand.bereik<140 && stand.dpr<1);
for(let i=0;i<40;i++) stand=regelKwaliteit(stand,16.7,optie);
assert.ok(stand.bereik>140 && stand.dpr===1);
const index = readFileSync(new URL('../index.html',import.meta.url),'utf8');
const { imports } = JSON.parse(index.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
for (const [naam,url] of Object.entries(imports)) {
  if (naam !== 'three') assert.equal(url.split('?')[0],naam);
  assert.ok(readFileSync(new URL('../'+url,import.meta.url)).length, url);
}
for (const naam of ['main.js','start.js','gids.js']) {
  const bron = readFileSync(new URL(bestand(naam)), 'utf8');
  for(const [,id] of bron.matchAll(/(?:el|\$)\('([a-z0-9-]+)'\)/g)) assert.ok(index.includes('id="'+id+'"'),id);
}
const prenten = readFileSync(new URL('../bron/beeldbank/README.md',import.meta.url),'utf8');
for (const route of ROUTES) for (const q of route.haltes) {
  assert.ok(q.let2 && q.bron.length && naarPrent(...q.oog));
  if (q.prent.beeld !== 'haubois.jpg') {
    assert.ok(prenten.includes('('+q.prent.beeld.slice('bron/beeldbank/'.length)+')'),q.prent.beeld);
    assert.ok(prenten.includes(q.prent.archief[1]),q.prent.archief[1]);
  }
}
for (const route of ROUTES) {
  const punten = route.haltes.map(q => naarPrent(...q.oog));
  for (const breedte of [190,240,280,320,375,430,700,927,1200,1854,3708,7416]) {
    const nummers = plaatsNummers(punten,breedte);
    for (const [i,[x,y]] of nummers.entries()) {
      for (const [u,v] of nummers.slice(0,i)) {
        assert.ok(Math.hypot(x-u,y-v)>=44, 'Overlappende haltes bij '+breedte+' px');
      }
      if (breedte >= 3708) assert.deepEqual([x,y],punten[i].map(v=>v*breedte/2000));
    }
  }
}
console.log('Markt, peil, kwaliteitsherstel, bronnen en haltes op 12 kaartbreedtes in orde.');
const THREE = await import('three');
const { kadeRij } = await import(bestand('reeksen.js'));
const blok = STAD.blokken.find(b => b.id==='N13');
const gevels = blok.p.flatMap((p,i) => kadeRij(blok.id,p,blok.p[(i+1)%blok.p.length])?.() ?? []);
assert.equal(gevels.length,10);
const { NAT, WATER } = await import(bestand('stad.js'));
const { maakVloot, VERLAAT } = await import(bestand('schepen.js'));
const { figuren, loperMateriaal } = await import(bestand('leven.js'));
const { man:maakMan, vrouw:maakVrouw } = await import(bestand('figuren.js'));
const { U } = await import(bestand('lucht.js'));
const { binnen } = await import(bestand('hulp.js'));
const nat = (x,z) => NAT.water.some(g=>binnen(g.p,x,z) && !g.g.some(h=>binnen(h,x,z)));
assert.deepEqual(ROUTES[1].haltes[3].p,VERLAAT[0].p);
for(const sluis of VERLAAT) assert.ok(nat(...sluis.p), sluis.n);
const vloot = maakVloot({groep:new THREE.Group(),vlakM:p=>new THREE.MeshLambertMaterial(p),
  mat:loperMateriaal(),figuren,maakMan,maakVrouw,lijst:[],U,mooi:true,WATER,nat});
const camera = new THREE.PerspectiveCamera();
const paden = [...new Set(vloot.schip.map(s=>s.pad))];
if (paden.length!==4) throw Error('Onverwachte indeling van vaarroutes');
const namen = ['Schuitendiep via Loopende Diep naar Haven','Buitenroute','A','Zuiderdiep'];
let totaal = 0, droog = 0;
for (const [i, pad] of paden.entries()) {
  // Op de buitenroute is NAT.water geen volledige toets. Deze telt dus niet mee.
  if (i===1) continue;
  const schip = vloot.schip.find(s=>s.pad===pad);
  let fout=0, n=0, eerste=null;
  for (const richting of [-1,1]) for (let j=0;j<1000;j++) {
    schip.t = 3 + (pad.L-6)*(j+.5)/1000;
    schip.z1 = richting;
    schip.h = null; // Laat stap het exacte doel kiezen, inclusief de zijwaartse 1,7 m.
    vloot.stap(0,camera,0);
    const {x,z} = schip;
    if (!Number.isFinite(x+z)) throw Error('Ongeldige positie');
    if (!nat(x,z)) { fout++; eerste ??= [x.toFixed(2),z.toFixed(2)]; }
    n++;
  }
  console.log(namen[i],fout,'van',n,'buiten water. Eerste voorbeeld',eerste);
  totaal+=n; droog+=fout;
}
console.log('Samen',droog,'van',totaal,'buiten water.');
assert.equal(totaal,6000);
assert.equal(droog,0);
assert.equal(paden[2].P.length,4,'Houd de A bevaarbaar tot aan de versmalling');
