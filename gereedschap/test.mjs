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
const { plaatsNummers, kaartMinimum } = await import(bestand('gids.js'));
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
  const punten = route.haltes.map(q => naarPrent(...(q.speld||q.oog)));
  for (const breedte of [190,240,280,320,375,430,700,927,1200,1854,3708,7416]) {
    const nummers = plaatsNummers(punten,Math.max(breedte,kaartMinimum(route)));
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
if (paden.length!==6) throw Error('Onverwachte indeling van vaarroutes');
const namen = ['Schuitendiep via Loopende Diep naar Haven','Buitenroute','A','Zuiderdiep','Boterdiep','Damsterdiep'];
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
    const waterweg = (u,v) => nat(u,v) || (pad.naam==='Boterdiep' &&
      (NAT.buiten.some(w=>binnen(w.p,u,v)) || binnen(NAT.gracht,u,v) && !binnen(NAT.voet,u,v)));
    if (!waterweg(x,z)) { fout++; eerste ??= [x.toFixed(2),z.toFixed(2)]; }
    n++;
  }
  console.log(namen[i],fout,'van',n,'buiten water. Eerste voorbeeld',eerste);
  totaal+=n; droog+=fout;
}
console.log('Samen',droog,'van',totaal,'buiten water.');
assert.equal(totaal,10000);
assert.equal(droog,0);
assert.equal(paden[2].P.length,4,'Houd de A bevaarbaar tot aan de versmalling');

// Het Hoornsediep moet ook buiten het loopgebied én in de verre grond doorlopen.
const { diep, profiel, omtrek, knik, kaartrand } = await import(bestand('hoornsediep.js'));
assert.ok(NAT.buiten.includes(diep));
for(const [x,z] of [knik,kaartrand,STAD.vaart.find(v=>v.n==='A').p.at(-1)]) {
  assert.ok(Math.abs(profiel(z)[0]-x)<.01);
}
const GM=[100,-50], water=omtrek(1180,GM,1.5), gat=omtrek(1179,GM);
let doorsneden=0;
for(let z=475;z<=4900;z++) {
  const [x,r]=profiel(z);
  assert.ok(r>7 && r<10);
  for(const dx of [-5,0,5]) {
    assert.ok(binnen(diep.p,x+dx,z),'Onderbreking van de A op '+z);
    for(const rand of [water,gat]) assert.ok(binnen(rand,x+dx-GM[0],GM[1]-z));
  }
  for(const dx of [-14,14]) assert.ok(!binnen(diep.p,x+dx,z));
  if(z===475) assert.ok(binnen(NAT.gracht,x,z),'Aansluiting op de gracht');
  doorsneden++;
}
const { buitenBoter, boterProfiel, boterKaart, ebbingeweg }=await import(bestand('boterdiep.js'));
assert.ok(NAT.buiten.includes(buitenBoter));
for(let z=-850;z>=-4930;z--){
  const [x,r]=boterProfiel(z);
  assert.ok(r>5 && r<9);
  for(const dx of [-3,0,3]){
    assert.ok(binnen(buitenBoter.p,x+dx,z),'Onderbreking van het Boterdiep op '+z);
    for(const rand of [water,gat]) assert.ok(binnen(rand,x+dx-GM[0],GM[1]-z));
    if(z===-850) assert.ok(binnen(NAT.gracht,x+dx,z),'Monding van het Boterdiep');
  }
  assert.ok(!binnen(buitenBoter.p,x+11,z));
}
console.log('4081 dwarsprofielen van het Boterdiep gecontroleerd.');
console.log(doorsneden,'dwarsprofielen van het Hoornsediep gecontroleerd.');

// Gebruik de echte poortgeometrie. Alleen de letters op de jaarsteen komen uit
// een canvas. Vul voor de test de vier textuurcoördinaten van dat vak in.
const { POORT, hoogte } = await import(bestand('stad.js'));
const { fronten, bouwPoort, raaktGewelf } = await import(bestand('poortbouw.js'));
const { nieuweBakken } = await import(bestand('pand.js'));
const { DEEL } = await import(bestand('verf.js'));
const { poortenroute } = await import(bestand('routes.js'));
DEEL.j1621={u0:0,v0:0,u1:1,v1:1};
assert.equal(POORT.length,7);
assert.equal(fronten.Heerepoort.b,9);
assert.equal(fronten.Heerepoort.h,6.7);
for (const p of POORT) {
  // Losse kaartpunten voorkomen dat een gedraaide poort en haar eigen
  // meegedraaide camera ten onrechte samen de controle doorstaan.
  const straatpunten = {
    Heerepoort:[[99,478],[109.79,522.95]],
    Oosterpoort:[[279,338],[316.61,397.1]],
    Boteringepoort:[[-556,-588],[-652.37,-729.08]],
    Ebbingepoort:[[-420.71,-779.46]],
    'A-poort':[[-625,242]],
    Steentilpoort:[[655,55]],
    Kranepoort:[[-728.15,.45]]
  };
  const [dx,,dz]=p.f.richting(0,0,1);
  for (const [x,z] of [...straatpunten[p.n],...p.aanloop.slice(0,2)]) {
    const afstand=Math.abs((x-p.o[0])*dz-(z-p.o[1])*dx);
    assert.ok(afstand<.02,p.n+' wijkt '+afstand+' m af van de straatas');
  }
  assert.ok(STAD.straten.some(q=>q.p!==p.aanloop && q.p.some(([x,z])=>
    Math.hypot(x-p.aanloop.at(-1)[0],z-p.aanloop.at(-1)[1])<.02)),p.n+' mist straataansluiting');
  const halte=poortenroute.haltes.find(h=>h.n===p.n);
  for (const [pos,v] of [[halte.oog,-17],[halte.p,8]]) {
    const [x,,z]=p.f(0,0,v);
    assert.ok(Math.hypot(pos[0]-x,pos[1]-z)<.02,p.n+' kijkrichting');
  }
  const b=nieuweBakken(), bots=[];
  bouwPoort(b,p,(_,a,c,u,v)=>bots.push([a,c,u,v]));
  const meshes=Object.values(b).filter(bak=>bak.p.length).map(bak=>{
    assert.ok(bak.p.every(Number.isFinite));
    return new THREE.Mesh(bak.geometrie(),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
  });
  for (const u of [-.75,0,.75]) {
    for(const y of [1.66,2.96]) {
      const straal=new THREE.Raycaster(new THREE.Vector3(...p.f(u,y,0)),new THREE.Vector3(...p.f.richting(0,0,1)),0,33);
      assert.equal(straal.intersectObjects(meshes,false).length,0,p.n+' onvrije doorgang');
    }
    for(let v=-p.len;v<=31;v+=.5) {
      const [x,,z]=p.f(u,0,v);
      assert.ok(NAT.vrij.some(poly=>binnen(poly,x,z)),p.n+' brug of tunnel');
      assert.ok(!bots.some(([a,c,l,h])=>u>=a && u<=c && v>=l && v<=h));
      assert.ok(!raaktGewelf(POORT,x,z,0,.75));
      assert.ok(hoogte(x,z,0)<.31,p.n+' drempel');
    }
  }
  const [x,,z]=p.f(2,0,19);
  assert.ok(raaktGewelf(POORT,x,z,0,.36) && !raaktGewelf(POORT,x,z,4.6,.36));
  const omhoog=new THREE.Raycaster(new THREE.Vector3(...p.f(.1,1,18)),new THREE.Vector3(0,1,0));
  assert.ok(omhoog.intersectObjects(meshes,false)[0]?.distance>2.95,p.n+' gewelf');
}
delete DEEL.j1621;
console.log('Zeven bruggen, poortdoorgangen en gewelven gecontroleerd.');

// De kaart gebruikt dezelfde namen, punten en verhalen als de uitleg in 3D.
const { walroute, DWINGER, HOEKEN, naamVan, belegering, BEREN } = await import(bestand('walverhalen.js'));
assert.equal(DWINGER.length,17);
assert.equal(new Set(walroute.haltes.map(q=>q.t)).size,17);
assert.equal(new Set(walroute.haltes.map(q=>q.sub)).size,17);
assert.equal(new Set(HOEKEN).size,28);
for(const [i,n] of DWINGER){
  const q=walroute.haltes.find(h=>h.n===n);
  assert.deepEqual(q.p,STAD.wal[6][i]);
  assert.ok(HOEKEN.some(j=>naamVan(j)===n));
  assert.ok(q.bron.length>=2);
}
assert.equal(Object.keys(BEREN).length,5);
assert.ok(belegering.haltes.at(-1).ontzet);
assert.ok(belegering.haltes.slice(0,-1).every(q=>q.beleg&&!q.ontzet));
for(const q of ROUTES.flatMap(r=>r.haltes)){
  assert.ok(q.bron.every(([naam,url])=>naam && new URL(url).protocol==='https:'));
}

// Wisselen mag de bezetting, botsingen, rook en brugstand niet meenemen.
const { maakVesting, ring }=await import(bestand('vesting.js'));
const { fronten:batterijen }=await import(bestand('zuidfront.js'));
const { batterijvolk }=await import(bestand('beleg.js'));
const scene=new THREE.Scene(),dicht=[],cam=new THREE.PerspectiveCamera();
let schoten=0;
const V={flora:{riet:[[0,-1,1,1,0,1]],doorn:[[0,0,2,1,0,1]],berm:[[0,0,3,1,0,1]]},
  kanon:HOEKEN.map(i=>({i,t:99,n:[0,1],p:[ring(17)[i][0],5.3,ring(17)[i][1]],h:0}))};
const model=maakVesting({scene,V,POORT,mat:new THREE.MeshBasicMaterial(),U:{uT:{value:0}},
  knal:()=>schoten++,piep:()=>{},meld:()=>{},volk:()=>[],dicht});
const scenario=model.beleg;
const stap=n=>{for(let i=0;i<n;i++)model.stap(.05,cam);};
stap(50);
assert.equal(schoten,0);
model.brug('Heerepoort',null);
stap(150);
for(let ronde=0;ronde<2;ronde++){
  model.wisselBeleg(true);
  assert.equal(dicht.length,4);
  assert.ok(model.staatOp('Oosterpoort'));
  model.brug('Oosterpoort',null);
  assert.ok(model.staatOp('Oosterpoort'),'De belegerde poort blijft gesloten');
  for(const {x,z,dx,dz} of batterijen) {
    assert.ok(!binnen(STAD.gracht,x,z));
    assert.ok(!STAD.buitenwater.some(w=>binnen(w.p,x,z)));
    assert.ok(scenario.blokkeert(x-dx*3,z-dz*3));
  }
  for(const p of batterijvolk())assert.ok(!scenario.blokkeert(p.x,p.z),'bemanning staat in een obstakel');
  const begin=schoten;
  scenario.speel(true);
  stap(120);
  assert.equal(schoten,begin+2);
  assert.equal(V.kanon.filter(q=>q.t<60).length,1);
  model.wisselBeleg(true,true);
  scenario.speel(true);
  stap(130);
  assert.equal(schoten,begin+2);
  assert.ok(!scenario.speelt);
  model.wisselBeleg(false);
  assert.ok(!model.staatOp('Oosterpoort') && model.staatOp('Heerepoort'));
  assert.equal(dicht.length,2);
  assert.ok(!scenario.blokkeert(350,740));
  assert.ok(V.kanon.every(q=>q.t===99));
}
assert.equal(scene.children.filter(q=>q.name.startsWith('1672')).length,1);
for(const mesh of scene.children.filter(m=>m.isMesh)){
  assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
  if(mesh.isInstancedMesh)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
}
console.log('17 dwingers, 28 stukken, twee belegeringsbatterijen, aftocht en herstel van de bruggen in orde.');

// De noordelijke route loopt onder de pijp. Ook de randen van de romp
// (maximaal 1,4 m uit het midden) moeten vrij blijven.
const noordelijk=paden.find(p=>p.naam==='Boterdiep');
assert.ok(noordelijk.P[0][1]<-1100 && noordelijk.P.at(-1)[1]<-490);
for(let z=-804;z<=-774;z+=.25){
  const i=noordelijk.P.findIndex(q=>q[1]>=z);
  const [a,u]=noordelijk.P[i-1],[b,v]=noordelijk.P[i];
  const x=a+(b-a)*(z-u)/(v-u);
  for(const d of [-1.4,0,1.4])assert.ok(nat(x+d,z) ||
    binnen(NAT.gracht,x+d,z) && !binnen(NAT.voet,x+d,z),'Schuit bij de pijp op '+z);
}
assert.ok(!nat(-102,-463),'De Steenmarkt moet droog blijven');
const {vrachtritten,wachtOpBrug}=await import(bestand('stadsverkeer.js'));
const ritten=vrachtritten(POORT);
assert.equal(new Set(ritten.map(r=>r.st.poort).filter(Boolean)).size,6);
assert.ok(ritten.every(q=>q.vastPad && q.t>0 && q.t<q.st.L));
const rit=ritten.find(r=>r.st.poort==='Ebbingepoort');
const klep=model.BR.find(b=>b.poort===rit.st.poort);
const aRit=rit.st.aanloop, [sx,sz]=rit.st.p[aRit], sKlep=rit.st.len[aRit]+(klep.x-sx)*klep.d[0]+(klep.z-sz)*klep.d[1];
rit.x=sx;rit.t=sKlep-11;
assert.ok(wachtOpBrug(rit,[klep]));
assert.ok(!wachtOpBrug(rit,[]));
for(const [werk,beleg,verwacht] of [[1,true,['Boterdiep','Reitdiep']],[0,false,[]],[1,false,paden.map(p=>p.naam)]]){
  vloot.stap(.05,camera,0,werk,beleg,true);
  const onderweg=vloot.schip.filter(q=>q.pad&&!q.stil).map(q=>q.pad.naam);
  assert.deepEqual(new Set(onderweg),new Set(verwacht));
}
const {pixelgrens}=await import(bestand('kwaliteit.js'));
assert.equal(pixelgrens('auto',true,3,390,844),1.35);
assert.ok(pixelgrens('auto',true,3,1000,800)**2*800000<=850001);
assert.equal(pixelgrens('mooi',true,3,390,844),2);
const {gevelVoor}=await import(bestand('huizen.js'));
const {toeval}=await import(bestand('hulp.js'));
const typen=new Set();
for(const wijk of ['haven','ambacht','handel','rijk','burger','arm']){
  for(let i=0;i<80;i++){
    const o=gevelVoor(wijk,toeval(i),6.2,false);
    assert.deepEqual(o,gevelVoor(wijk,toeval(i),6.2,false));
    assert.ok(o.H>2 && o.G>2);
    typen.add(o.soort);
    if(o.soort==='werkplaats')assert.ok(o.items.some(q=>q.n==='poort') && o.balk>o.H);
  }
}
for(const soort of ['werkplaats','pakhuis','herenhuis','steenhuis','handelshuis','klein huis'])
  assert.ok(typen.has(soort),soort);
for(const [id,n] of [['boterdiep',4],['handel',10],['dag',10]]){
  const haltes=ROUTES.find(r=>r.id===id).haltes;
  assert.equal(new Set(haltes.map(q=>q.t)).size,n);
  assert.ok(haltes.every(q=>q.bron.length>=2));
}
console.log('Vaarrichtingen, brugwacht, handelsdag, beleg, geveltypen en mobiele resolutie gecontroleerd.');

// Onafhankelijke controle aan de hand van de prent (3000 px). De rand
// van het water mag de moestuinen ten oosten van de brug niet raken.
for(const [u,v] of [[437,644],[495,736],[566,766],[628,768],[678,781]]){
  const [x,z]=naarWereld(u/1.5,v/1.5);
  assert.ok(binnen(buitenBoter.p,x,z),'Kleisloot op '+[u,v]);
}
for(const [u,v] of [[620,694],[662,678],[684,739]]){
  const [x,z]=naarWereld(u/1.5,v/1.5);
  assert.ok(!binnen(buitenBoter.p,x,z),'Moestuin op '+[u,v]);
}
assert.ok(boterKaart.every(p=>naarPrent(...p)));
const weg=ebbingeweg(rit.st.g);
for(const [i,[x,z]] of weg.slice(1).entries()){
  for(let t=0;t<=1;t+=.05){
    const u=x+t*(weg[i][0]-x),v=z+t*(weg[i][1]-z);
    for(const d of [-4,0,4])assert.ok(!binnen(buitenBoter.p,u+d,v),'Weg naast de Kleisloot');
  }
}
console.log('Kleisloot langs de moestuinen, bochten in de landweg en aanloop naar de brug gecontroleerd.');

// Het noordkwartier: geen overlap tussen de blokken, en open grond op de Steenmarkt.
{
  const { PLEKN } = await import('../js/noordkwartier.js'), { STAD: S } = await import('../js/stadkaart.js'), { binnen: in2 } = await import('../js/hulp.js');
  const mijn = S.blokken.filter(b => /^N[SHGOTBRL]$/.test(b.id));
  if (mijn.length !== 8) throw Error('Noordkwartier: 8 blokken verwacht');
  for (const b of mijn) for (const c of S.blokken) if (b !== c) for (const q of b.p) if (in2(c.p, ...q)) throw Error(`Blok ${b.id} overlapt ${c.id}`);
  for (const k of ['steen', 'taar', 'galge', 'haver']) if (S.blokken.some(b => in2(b.p, ...PLEKN[k]))) throw Error(`${k} ligt in een bouwblok`);
  console.log('Noordkwartier: blokken, Steenmarkt en straten in orde.');
}

