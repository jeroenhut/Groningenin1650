import { stadsdelen } from './selectie.js';
import { raaktGewelf } from './poortbouw.js';
import { omtrek } from './hoornsediep.js';
import { maakGids, bekijkPrent } from './gids.js';
import { bedrijvigheid } from './handel.js';
import { peil, ophogen } from './peil.js';
// Groningen rond 1650: opbouw van de wereld, besturing en scherm.
import * as THREE from 'three';
import { naarWereld, naarPrent } from './kaartprojectie.js';
import { pixelgrens, STARTBEREIK, TITELMARGE, detailStraal, regelKwaliteit } from './kwaliteit.js';
import { KAART } from './kaart.js';
import { STAD } from './stadkaart.js';
import { bouwStad, hoogte, NAT, WATER, POORT, BRUG } from './stad.js';
import { klem, meng, vloei, binnen, zuinig, Bak, toeval, kader, tint, rgb } from './hulp.js';
const STRATEN = [...KAART.straten, ...STAD.straten];
import { deelAtlas, baksteen, zandsteen, dakpan, keien, grond, korrel, borden, rook } from './verf.js';
import { U, sfeer, maakLucht, zetLicht, WEER } from './lucht.js';
import { bouwBlokken } from './huizen.js';
import { bouwMonumenten } from './monumenten.js';
import { maakLeven, vulLeven, figuren, paardGeo, loperMateriaal } from './leven.js';
import { man as maakMan, SOORTEN, VAST } from './figuren.js';
import { veldVlak } from './buitengebied.js';
import { tijMasker } from './schepen.js';
import { wijkVan } from './wijken.js';
import { STEENMARKT, WEIDE } from './noordkwartier.js';
import { VISMARKT2 } from './oudestad.js';
import { maakVesting } from './vesting.js';
import { wijs, vulUitleg, PLEK } from './uitleg.js';
import { maakTaferelen } from './taferelen.js';
import { startGeluid, zetGeluid, omgeving, stap, klok, geluid, knal, piep } from './geluid.js';

export const VERSIE = 'versie 0.15.0'; for (const e of document.querySelectorAll('.versie')) e.textContent = VERSIE.replace(/^v/, 'V');
const $ = id => document.getElementById(id), raak = matchMedia('(pointer: coarse)').matches;
const bewaar = (k, v) => { try { localStorage.setItem('gro1650-' + k, v); } catch { } }, haal = (k, d) => { try { return localStorage.getItem('gro1650-' + k) ?? d; } catch { return d; } };

// ---------- instellingen ----------
const S = { modus: 'titel', uur: 14.5, weer: 'wolken', beeld: haal('beeld', 'auto'), derde: false, snelheid: 32, tempo: 1, zoom: 1 };
const doek = $('doek'), renderer = new THREE.WebGLRenderer({ canvas: doek, antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.CustomToneMapping; renderer.toneMappingExposure = .62; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.info.autoReset = false;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(66, 1, .15, 7000); cam.rotation.order = 'YXZ'; let maxDpr = 1, dpr = 1, L, mooi = S.beeld === 'mooi';
const meld = (t, p) => { $('stand').textContent = t; $('balk').style.width = p + '%'; return new Promise(r => setTimeout(r, 16)); };

// ---------- botsing: bezette plekken op een raster van een halve meter ----------
const BX = -1120, BZ = -1080, BW = 2460, BH = 2080, BR = 2, BN = BW * BR, BT = BH * BR, raster = new Uint8Array(BN * BT);
const bezet = (x, z) => { const i = (x - BX) * BR | 0, j = (z - BZ) * BR | 0; return i < 0 || j < 0 || i >= BN || j >= BT ? true : raster[j * BN + i] > 0; };
// Lees het rode kanaal. Brugdekken overschrijven water met zwart, zonder
// afhankelijkheid van samengestelde alpha bij een verschoven canvas.
function maakRaster(teken) { // in vier delen, dat scheelt geheugen
  const w = BN / 2, h = BT / 2, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true });
  for (let q = 0; q < 4; q++) { const ox = (q & 1) * w, oy = (q >> 1) * h; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.setTransform(BR, 0, 0, BR, -BX * BR - ox, -BZ * BR - oy); x.fillStyle = '#fff'; teken(x); const d = x.getImageData(0, 0, w, h).data; for (let j = 0; j < h; j++) for (let i = 0, k = j * w * 4, m = (oy + j) * BN + ox; i < w; i++, k += 4, m++) if (d[k] > 100 && d[k+3] > 100) raster[m] = 1; } }
const pad = (x, l) => { x.beginPath(); for (const p of l) { p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); } };
const natTeken = x => { pad(x, [NAT.gracht, NAT.borst]); x.fill('evenodd'); for (const w of [...NAT.water, ...NAT.buiten]) { pad(x, [w.p, ...w.g]); x.fill('evenodd'); } x.fillStyle = '#000'; vulVlakken(x, NAT.vrij); };
const vulVlakken = (x, l) => { x.beginPath(); for (const p of l) { p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); } x.fill(); };
const opKerkhof = (x, z) => binnen(KAART.kerkhof, x, z) && !bezet(x, z);
const inProef = (x, z, m = 0) => x > BX + 25 + m && x < BX + BW - 25 - m && z > BZ + 25 + m && z < BZ + BH - 25 - m;

// ---------- grond ----------
const GM = [100, -50];
function maakGrond(info, mon, bots) {
  const N = Math.min(raak ? 3072 : 4096, renderer.capabilities.maxTextureSize), G = 2360, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), s = N / G; x.fillStyle = 'rgb(0,235,255)'; x.fillRect(0, 0, N, N); x.setTransform(s, 0, 0, s, N / 2 - GM[0] * s, N / 2 - GM[1] * s);
  // rood = keien, groen = gras, blauw = licht (donker langs de muren); helemaal zwart = water, daar is geen grond
  const lijn = (l, kl, extra, los) => { x.strokeStyle = kl; x.lineJoin = x.lineCap = 'round'; for (const st of l) { x.lineWidth = st.b ? st.b + extra : los; x.beginPath(); st.p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.stroke(); } }, rand = (l, kl, b) => { x.strokeStyle = kl; x.lineWidth = b; x.lineJoin = 'round'; pad(x, l); x.stroke(); };
  x.fillStyle = 'rgb(70,70,255)'; vulVlakken(x, [STAD.wal[6]]); x.strokeStyle = 'rgb(60,20,255)'; for (const [i,p] of POORT.entries()) { x.lineWidth = 7; x.beginPath(); x.moveTo(...(q => [q[0], q[2]])(p.f(0, 0, 34))); for(const a of info.landweg[i].p)x.lineTo(...a); x.stroke(); }
  rand(STAD.water.flatMap(w => [w.p, ...w.g]), 'rgb(215,0,255)', 15); lijn(STAD.straten, 'rgb(215,0,255)', 2); x.fillStyle = 'rgb(255,0,255)'; vulVlakken(x, [STAD.vis]); x.fillStyle = 'rgb(130,60,255)'; vulVlakken(x, [STAD.osse]); x.fillStyle = 'rgb(20,190,255)'; vulVlakken(x, [STAD.nkerk]); x.filter = 'blur(2px)'; x.fillStyle = 'rgb(30,200,255)'; vulVlakken(x, [STAD.akerkhof]); x.filter = 'none'; lijn(STAD.straten.filter(q => /Akerkhof/.test(q.nu)), 'rgb(255,0,255)', -3);
  x.strokeStyle = x.fillStyle = 'rgb(255,0,255)'; x.lineJoin = x.lineCap = 'round'; x.lineWidth = 9; const hoekVan = q => { const [id, i] = q.split(':'); return KAART.blokken.find(b => b.id === id).p[+i]; }; vulVlakken(x, [['B28:1', 'B28:3', 'B1:5', 'B1:4', 'B9:0', 'B9:1', 'B14:7', 'B14:0', 'B16:5', 'B16:0', 'B21:1', 'B21:0', 'B22:6'].map(hoekVan)]); for (const b of KAART.blokken) { pad(x, [b.p]); x.stroke(); }
  lijn(KAART.straten, 'rgb(255,0,255)', 0, 10);
  x.fillStyle = 'rgb(60,110,255)'; vulVlakken(x, KAART.blokken.map(b => b.p)); for (const b of STAD.blokken) { x.fillStyle = { tuin: 'rgb(20,165,255)', bleek: 'rgb(0,255,255)', leer: 'rgb(40,120,255)' }[b.s] || 'rgb(50,115,255)'; vulVlakken(x, [b.p]); } for (const q of STAD.groen) { x.fillStyle = { b: 'rgb(0,235,255)', o: 'rgb(150,60,255)', s: 'rgb(30,150,255)' }[q.t] || 'rgb(40,150,255)'; vulVlakken(x, [q.p]); } lijn(STAD.vaart.filter(v => v.n === 'Oude stadsgracht'), 'rgb(0,255,255)', 23); lijn(STAD.straten, 'rgb(215,0,255)', 0); lijn(KAART.straten, 'rgb(255,0,255)', 0, 7); x.filter = 'blur(3px)'; x.fillStyle = 'rgb(0,255,255)'; vulVlakken(x, [KAART.kerkhof]); x.filter = 'none';
  x.fillStyle = 'rgb(0,235,255)'; vulVlakken(x, WEIDE); x.fillStyle = 'rgb(225,0,255)'; vulVlakken(x, [VISMARKT2, STEENMARKT]); // arme straten: modder met wat keien en een open goot, rijke straten helemaal bestraat
  for (const st of [...STAD.straten, ...KAART.straten]) for (let i = 0; i < st.p.length - 1; i++) { const a = st.p[i], c = st.p[i + 1], l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.round(l / 9)); for (let j = 0; j < n; j++) { const P = t => [a[0] + (c[0] - a[0]) * t / n, a[1] + (c[1] - a[1]) * t / n], m = P(j + .5), arm = wijkVan(...m) === 'arm'; if (!arm) continue; const A = P(j), C = P(j + 1); for (const [k, b] of [['rgb(105,12,255)', (st.b || 8) - .5], ['rgb(40,0,120)', .7]]) { x.strokeStyle = k; x.lineWidth = b; x.lineCap = 'butt'; x.beginPath(); x.moveTo(...A); x.lineTo(...C); x.stroke(); } } }
  x.strokeStyle = 'rgb(90,30,255)'; x.lineWidth = 2.4; x.lineCap = 'round'; for (const st of KAART.straten) if (st.nu === 'Martinikerkhof') { x.beginPath(); st.p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.stroke(); }
  x.globalCompositeOperation = 'multiply'; x.filter = 'blur(3px)'; x.fillStyle = 'rgb(255,255,70)'; const vol = [...info.bezet, ...info.muur, ...mon.bots]; vulVlakken(x, vol); x.filter = 'blur(7px)'; x.fillStyle = 'rgb(255,255,150)'; vulVlakken(x, vol); x.filter = 'blur(2px)'; x.fillStyle = 'rgb(255,255,150)'; vulVlakken(x, bots); x.filter = 'none'; x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000';
  pad(x, [NAT.gracht, NAT.voet]); x.fill('evenodd'); for (const w of [...NAT.water, ...NAT.buiten]) { pad(x, [w.p, ...w.g]); x.fill('evenodd'); x.strokeStyle = '#000'; x.lineWidth = .7; x.stroke(); }
  const masker = new THREE.CanvasTexture(c); masker.colorSpace = THREE.NoColorSpace; masker.anisotropy = 4;
  const k = keien(), g = new THREE.PlaneGeometry(G, G, 196, 196).rotateX(-Math.PI / 2).translate(GM[0], 0, GM[1]), uv = g.attributes.uv, P = g.attributes.position; for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) / 4.4, -P.getZ(i) / 4.4);
  ophogen(P.array); g.computeVertexNormals();
  const m = sfeer(new THREE.MeshLambertMaterial({ map: k.kleur, normalMap: k.relief, normalScale: new THREE.Vector2(1.15, 1.15) }), {
    sleutel: 'grond', uniforms: { uMasker: { value: masker }, uAarde: { value: grond(false) }, uGras: { value: grond(true) } }, vPars: 'varying vec2 vW;', vPlek: 'vW=position.xz;',
    fPars: `uniform sampler2D uMasker,uAarde,uGras; varying vec2 vW; float gKei,gPlas;
      float h3(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      float rs(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h3(i),h3(i+vec2(1,0)),f.x),mix(h3(i+vec2(0,1)),h3(i+vec2(1,1)),f.x),f.y); }`,
    fKaart: `vec2 w=vW; vec3 ms=texture2D(uMasker,vec2(w.x-${GM[0]}.,${GM[1]}.-w.y)/${G}.+.5).rgb; if(ms.r+ms.g+ms.b<.5) discard; float r1=rs(w*.31),r2=rs(w*1.9),r3=rs(w*.07+4.); float ruisje=r1*.6+r2*.4;
      vec3 kei=texture2D(map,vMapUv).rgb*vec3(1.42,1.27,1.06), aarde=texture2D(uAarde,w*.19).rgb*mix(.8,1.15,r1), gras=texture2D(uGras,w*.31).rgb*mix(.75,1.2,r3);
      float vuil=smoothstep(.5,.86,r1*.55+r3*.6); gKei=smoothstep(.38,.62,ms.r+(ruisje-.5)*.45); float gr=smoothstep(.42,.6,ms.g+(ruisje-.5)*.4);
      vec3 gk=mix(aarde,mix(kei,aarde*.9,vuil*.72),gKei); gKei*=1.-vuil*.6; gk=mix(gk,gras,gr); gKei*=1.-gr; gk*=mix(.42,1.,ms.b)*mix(.86,1.1,r3);
      gPlas=smoothstep(.74-uNat*.24,.79-uNat*.22,r1*.5+r3*.36+r2*.14)*smoothstep(.02,.2,uNat)*(1.-gr*.8); gk*=mix(1.,.62,max(gPlas,uNat*.75)); diffuseColor.rgb*=gk;`,
    fEind: `{ vec3 zi=normalize(vNW); vec3 wn=normalize(transpose(mat3(viewMatrix))*normal); vec3 nn=normalize(mix(wn,vec3(0.,1.,0.)+vec3(sin(vW.x*3.+uT*2.),0.,cos(vW.y*3.4+uT*1.7))*.012*(1.+uNat*2.),gPlas)); vec3 rv=reflect(zi,nn); rv.y=abs(rv.y);
      float fr=.035+.965*pow(1.-max(dot(-zi,nn),0.),5.); vec3 he=mix(uMistKleur,uTop,clamp(rv.y*1.5,0.,1.)); vec3 gl=uZonKleur*pow(max(dot(rv,uZon),0.),mix(18.,500.,gPlas))*mix(.5,6.,gPlas)*(1.-uNacht);
      float na=max(gPlas,uNat*.42*gKei+.05*gKei); outgoingLight=mix(outgoingLight,he*.62,na*fr*(gPlas>.5?1.:.5))+gl*na*fr*3.; }` });
  m.onBeforeCompile = (oud => s2 => { oud(s2); s2.fragmentShader = s2.fragmentShader.replace('#include <normal_fragment_maps>', 'vec3 nVlak=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(nVlak,normal,gKei*(1.-gPlas)));'); })(m.onBeforeCompile);
  const v = new THREE.Mesh(g, m); v.receiveShadow = true; scene.add(v);
}
let tijVlak = null; // het water dat met eb en vloed meebeweegt
function maakRand() {
  const vorm = (h,marge) => omtrek(h,GM,marge).map(q=>new THREE.Vector2(...q));
  const waterBodem = G => new THREE.ShapeGeometry(new THREE.Shape(vorm(G/2,1.5))); // water onder de gaten in de grond, en weiland tot aan de horizon
  const tk = document.createElement('canvas'); tk.width = tk.height = 2048; { const x = tk.getContext('2d'), s0 = 2048 / 2360; x.fillStyle = '#000'; x.fillRect(0, 0, 2048, 2048); x.setTransform(s0, 0, 0, s0, 1024 - GM[0] * s0, 1024 - GM[1] * s0); tijMasker(x); } const tijTex = new THREE.CanvasTexture(tk); tijTex.generateMipmaps = false; tijTex.minFilter = THREE.LinearFilter;
  const maakWater = tij => { const G = 2360, w = new THREE.Mesh(waterBodem(G).rotateX(-Math.PI / 2).translate(GM[0], WATER, GM[1]), sfeer(new THREE.MeshLambertMaterial({ color: '#2c3a2c' }), { sleutel: 'water' + tij, uniforms: { uTij: { value: tijTex } }, fKaart: `if(${tij ? '' : '-'}(texture2D(uTij,vec2(vW.x-(${GM[0]}.),(${GM[1]}.)-vW.y)/${G}.+.5).r-.5)<0.) discard;`, vPars: 'varying vec2 vW;', vPlek: 'vW=position.xz;', fPars: `varying vec2 vW; uniform sampler2D uTij; float hw(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float rw(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hw(i),hw(i+vec2(1,0)),f.x),mix(hw(i+vec2(0,1)),hw(i+vec2(1,1)),f.x),f.y); }`,
    fEind: `{ float af=length(vNW); vec3 zi=vNW/af; vec2 p=vW*.9; if(vW.x < -535. && vW.y > 490.) p.y += .28*uT*smoothstep(490.,525.,vW.y); float e=.22, k=.14*(.5+.5*uWind.x)/(1.+af*.012); vec2 t1=vec2(uT*.35,uT*.22),t2=vec2(-uT*.28,uT*.31); float a=rw(p+t1)+rw(p*2.3+t2)*.6, bx=rw(p+vec2(e,0.)+t1)+rw((p+vec2(e,0.))*2.3+t2)*.6, bz=rw(p+vec2(0.,e)+t1)+rw((p+vec2(0.,e))*2.3+t2)*.6; vec3 n=normalize(vec3((a-bx)/e*k,1.,(a-bz)/e*k)); vec3 rv=reflect(zi,n); rv.y=abs(rv.y); float fr=.04+.96*pow(1.-max(dot(-zi,n),0.),4.); vec3 he=mix(uMistKleur*.95,uTop,clamp(rv.y*1.3,0.,1.)); outgoingLight=mix(outgoingLight,he*.8,clamp(fr,0.,.85))+uZonKleur*pow(max(dot(rv,uZon),0.),260.)*2.5*(1.-uNacht); }`.replace('uWind.x', 'uWnd') })); w.material.onBeforeCompile = (oud => s => { oud(s); s.fragmentShader = s.fragmentShader.replace('varying vec2 vW;', 'varying vec2 vW; uniform float uWind;').replace('uWnd', 'uWind'); })(w.material.onBeforeCompile); w.receiveShadow = true; scene.add(w); return w; }; const G = 2360; maakWater(0); tijVlak = maakWater(1); { const bodem = new THREE.Mesh(new THREE.PlaneGeometry(G, G).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#0d1719' })); bodem.position.set(GM[0], -2.75, GM[1]); scene.add(bodem); }
  const v = new THREE.Shape([[-5000, -5000], [5000, -5000], [5000, 5000], [-5000, 5000]].map(q => new THREE.Vector2(...q))), h = G / 2 - 1; v.holes.push(new THREE.Path(vorm(h,0))); const vm = new THREE.Mesh(new THREE.ShapeGeometry(v).rotateX(-Math.PI / 2).translate(GM[0], -.02, GM[1]), sfeer(new THREE.MeshLambertMaterial({ color: '#4d5a2e' }))); scene.add(vm);
}
// ---------- detail dichtbij: van elke brok huizen staat ver weg een eenvoudige vorm, dichtbij de volledige gevels ----------
let brokken = [], bezig = null, M = null; let bereik = STARTBEREIK, detailKlaar = false; // auto groeit mee met de snelheid van de computer
const brokAf = q => S.modus === 'titel' ? Math.hypot(q.x, q.z) - q.R - TITELMARGE : Math.hypot(q.x - cam.position.x, q.z - cam.position.z, Math.max(0, cam.position.y - 12)) - q.R;
function* maakDetail(q) { const b = yield* q.teken(), g = new THREE.Group(); for (const k in b) if (!b[k].leeg) { yield; const m = new THREE.Mesh(zuinig(b[k], k === 'deel'), M[k]); m.geometry.computeBoundingSphere(); for (const a of [m.geometry.index, ...Object.values(m.geometry.attributes)]) a.onUpload(function () { this.array = null; }); m.castShadow = k !== 'bord'; m.receiveShadow = true; g.add(m); b[k] = null; } g.matrixAutoUpdate = false; return g; }
function detail(ms) { const t0 = performance.now(), R = detailStraal(S.beeld, bereik); let klaar = false; do {
    if (!bezig) { let b = null, m = R; for (const q of brokken) { const d = q.d = brokAf(q); if (q.groep && d > R + 40) { scene.remove(q.groep); for (const c of q.groep.children) c.geometry.dispose(); q.groep = null; q.laagM.visible = true; schaduwOud = null; } else if (!q.groep && d < m) { m = d; b = q; } } if (!b) { klaar = true; break; } bezig = { q: b, g: maakDetail(b) }; }
    const v = bezig.g.next(); if (v.done) { const q = bezig.q; q.groep = v.value; scene.add(q.groep); q.laagM.visible = false; bezig = null; schaduwOud = null; } } while (performance.now() - t0 < ms); return detailKlaar = klaar; }

// ---------- opbouwen ----------
const speler = { x: 12, z: 26, y: 1.68, h: -.6, k: .08, vx: 0, vz: 0, vy: 0, g: 0, fase: 0, gang: 0 }; let paard, ruiter, eigenMat, lampen = [], halo, lampKap, gevelMat, lantaarnPlek = [], prentTex, driehoeken = 0;
async function bouw() {
  const prent = new Image();
  prent.onload = () => { prentTex = prent; };
  prent.onerror = () => { $('kaartvak').hidden = true; hint('De kaart kon niet worden geladen. Je kunt wel rondlopen.'); };
  prent.src = 'haubois.jpg';
  await meld('Gevels schilderen', 8); const at = deelAtlas(); await meld('Pannen leggen en keien zoeken', 24); const bs = baksteen(), dp = dakpan(false), le = dakpan(true), kr = korrel(), za = zandsteen();
  const lam = (o, e) => sfeer(new THREE.MeshLambertMaterial({ vertexColors: true, ...o }), e), nm = n => new THREE.Vector2(n, n);
  // ramen, deuren en luiken: glas spiegelt een beetje lucht, en 's avonds brandt er licht achter
  gevelMat = lam({ map: at.kleur, normalMap: at.relief, normalScale: nm(1), emissive: '#fff', emissiveMap: at.gloed, emissiveIntensity: 0, alphaTest: .5, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }, { sleutel: 'deel', uniforms: { uGlas: { value: at.glas } }, vPars: 'attribute float licht; varying float vLi;', vPlek: 'vLi=licht;', fPars: 'uniform sampler2D uGlas; varying float vLi;', fGloed: 'totalEmissiveRadiance*=vLi;',
    fEind: `{ float gg=texture2D(uGlas,vMapUv).r; if(gg>.1){ vec3 zi=normalize(vNW); vec3 wn=normalize(transpose(mat3(viewMatrix))*normal); vec3 rv=reflect(zi,wn); float fr=.07+.75*pow(1.-max(dot(-zi,wn),0.),4.); vec3 he=mix(uMistKleur,uTop,clamp(rv.y*1.4+.15,0.,1.)); if(rv.y<-.02) he*=.35; outgoingLight+=(he*fr*.8+uZonKleur*pow(max(dot(rv,uZon),0.),90.)*2.*(1.-uNacht))*gg; } }` });
  // steen: vlekken, regenstrepen en een donkere, groenige voet, doorlopend over de panden heen
  const vuil = { vPars: 'varying vec3 vWp;', vPlek: 'vWp=position;', fKleur: `{ float l0=dot(diffuseColor.rgb,vec3(.3,.59,.11)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l0)*vec3(1.05,1.,.93),.16); vec3 kalk=vec3(.46,.42,.35)*gVuil; diffuseColor.rgb=mix(diffuseColor.rgb,max(kalk,diffuseColor.rgb*.9),gVoeg*.62); }`, fPars: `varying vec3 vWp; float gVoeg,gVuil; float hs(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float vr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }`,
    fKaart: `#include <map_fragment>
      gVoeg=smoothstep(.6,.8,dot(diffuseColor.rgb,vec3(.333))); gVuil=1.; { vec2 q=vec2(vWp.x*.8+vWp.z,vWp.y); float n1=vr(q*.3)*.6+vr(q*1.1+7.)*.4, n2=vr(vec2(q.x*2.3,q.y*.13)); float sm=mix(.7,1.2,n1)*mix(.86,1.07,n2); diffuseColor.rgb*=sm; gVuil=sm; float vt=smoothstep(1.5,.0,vWp.y-n1*.8+.2); diffuseColor.rgb*=mix(vec3(1.),vec3(.52,.55,.42),vt*.8); gVuil*=mix(1.,.5,vt); diffuseColor.rgb*=mix(vec3(1.),vec3(.4,.5,.33),smoothstep(-.8,-1.25,vWp.y)); }` };
  M = { deel: gevelMat, muur: lam({ map: bs.kleur, normalMap: bs.relief, normalScale: nm(.8) }, { sleutel: 'steen', ...vuil }), zand: lam({ map: za.kleur, normalMap: za.relief, normalScale: nm(1) }, { sleutel: 'zandsteen', ...vuil, fKleur: '', fKaart: vuil.fKaart.replace('mix(.7,1.2,n1)', 'mix(.86,1.1,n1)') }), dak: lam({ map: dp.kleur, normalMap: dp.relief, normalScale: nm(1.3) }), lei: lam({ map: le.kleur, normalMap: le.relief }), hout: lam({ map: kr }), bord: lam({ map: borden(), side: THREE.DoubleSide }) };
  const zet = b => {
    for(const k in b)if(!b[k].leeg){
      ophogen(b[k].p);
      for(const geo of stadsdelen(THREE,b[k].geometrie(k==='deel'),raak)){
        const m=new THREE.Mesh(geo,M[k]);
        m.castShadow=k!=='bord';
        m.receiveShadow=true;
        scene.add(m);
      }
      driehoeken+=b[k].p.length/9;
    }
  };
  M.gras = lam({ map: (t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })(grond(true)) });
  // Op afstand delen de voorgevels één atlas en één materiaal met de daken.
  // Alleen voor de achtergevels blijft een eenvoudig raamritme over.
  M.laag = lam({}, { sleutel: 'laag', uniforms:{uGevel:{value:at.kleur},uRuit:{value:at.glas}}, vPars: 'varying vec2 vG;', vPlek: 'vG=uv;', fPars: 'varying vec2 vG; float gRaam; uniform sampler2D uGevel,uRuit;', fKaart: `
    gRaam=0.;
    if(vG.y>=-3.1 && vG.y<=-1.9){
      vec2 uvDeel=vG+vec2(0.,3.);
      vec4 deel=texture2D(uGevel,uvDeel);
      if(deel.a<.5) discard;
      diffuseColor.rgb*=deel.rgb;
      if(uAvond>.01) gRaam=texture2D(uRuit,uvDeel).r*.52;
    }else if(vG.y>=0.){ vec2 c=vec2(fract(vG.x/2.05),mod(vG.y,3.05)); float r=step(.24,c.x)*step(c.x,.76)*step(.95,c.y)*step(c.y,2.5); float kz=step(.47,c.x)*step(c.x,.53)+step(1.72,c.y)*step(c.y,1.84); vec2 h=floor(vec2(vG.x/2.05,vG.y/3.05)); gRaam=r*(1.-min(kz,1.)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.4,.37,.31),r); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.1,.105,.105),gRaam); gRaam*=step(.45,fract(sin(dot(h,vec2(12.9,78.2))+floor(vNW.x*0.))*43758.5)); }`, fEind: 'outgoingLight+=vec3(1.,.55,.2)*gRaam*uAvond*uAvond*.9;' });
  await meld('Vierduizend huizen uitzetten', 42); const { brokken: br, info } = bouwBlokken(); brokken = br; for (const q of brokken) { q.laagM = new THREE.Mesh(q.laag.geometrie(), M.laag); q.laagM.castShadow = q.laagM.receiveShadow = true; scene.add(q.laagM); driehoeken += q.laag.p.length / 9; q.laag = null; }
  { const b = new Bak(), g0 = rgb('#3a4a20'); for (const [f, w] of info.heg) b.doos(f, 0, w, 0, 1.25, 0, .6, tint(g0, .8 + (w % 1) * .45)); zet({ hout: b }); }
  await meld('Martinitoren metselen', 58); const mon = bouwMonumenten(info); zet(mon.b); await meld('Wallen en grachten graven', 64); const stad = bouwStad(info); zet(stad.b); maakRaster(natTeken); mon.bots.push(...stad.bots); maakRaster(x => vulVlakken(x, [...info.bezet, ...info.muur, ...mon.bots])); info.stad = stad;
  await meld('Markt opzetten', 70); info.kerkhof = opKerkhof; const lv = maakLeven(scene, bezet, S.beeld !== 'vlot' && !raak, new URL(location.href).searchParams.has('rustig')); maakRaster(x => vulVlakken(x, lv.bots)); lv.taferelen = maakTaferelen(info, bezet, lv.padAfstand); zet({ hout: lv.taferelen.bak }); lv.bots.push(...lv.taferelen.bots); scene.add(veldVlak(info.velden)); lv.taferelen.vast.push(...info.vesting.vast); lv.taferelen.paden.push(...info.vesting.paden); lv.taferelen.koeien.push(...info.vee.koe); lv.taferelen.schapen = info.vee.schaap; lv.taferelen.weidepaard = info.vee.paard; lv.taferelen.vast.push(...info.vee.mens); vulLeven(lv, scene, bezet, info, S.beeld !== 'vlot' && !raak); zet({ hout: lv.kraamBak }); maakRaster(x => vulVlakken(x, lv.bots)); vest = maakVesting({ scene, V: info.vesting, POORT, mat: M.hout, U, knal, piep, meld: (t, d) => hint(t, d), volk: () => lv.verkeer, dicht: info.vesting.dichtlijst }); info.hint = t => hint(t, 2500); vulUitleg(info, stad.molens, vest, () => [speler, cam, S.modus]); maakBorden();
  await meld('Straten leggen', 82); maakGrond(info, mon, lv.bots); maakRand(); L = maakLucht(scene, mooi); L.leven = lv; L.info = info;
  // eigen paard en figuur
  eigenMat = loperMateriaal(); paard = figuren(paardGeo('#4a2c18'), eigenMat, 1); ruiter = figuren(maakMan({ mantel: true, laarzen: true }), eigenMat, 1); ruiter.setColorAt(0, new THREE.Color('#3b4a42')); scene.add(paard, ruiter); paard.visible = ruiter.visible = false;
  // lantaarns
  lantaarnPlek = info.lantaarn.map(([x, y, z]) => [x, y + peil(x, z), z]); lampKap = new THREE.InstancedMesh(new THREE.CylinderGeometry(.11, .08, .26, 6), new THREE.MeshBasicMaterial({ color: '#332a1c' }), lantaarnPlek.length); const o = new THREE.Matrix4(); lantaarnPlek.forEach((p, i) => lampKap.setMatrixAt(i, o.makeTranslation(...p))); scene.add(lampKap);
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(lantaarnPlek.flat(), 3)); halo = new THREE.Points(hg, new THREE.PointsMaterial({ map: rook(), color: '#ff9c3c', size: 5, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); halo.renderOrder = 22; scene.add(halo);
  for (let i = 0; i < 3; i++) { const p = new THREE.PointLight('#ff9a44', 0, 19, 1.6); scene.add(p); lampen.push(p); }
  S.info = info; await meld('Licht aansteken', 94); maat(); zetBeeld(S.beeld); zetTijd(); await meld('Gevels om de markt afwerken', 96); const tot = performance.now() + (raak ? 380 : 720);
  while (performance.now() < tot && !detail(14)) await new Promise(r => setTimeout(r, 0));
  renderer.compile(scene, cam);
}

// ---------- licht en beeld ----------
const stand = {}; let licht = { nacht: 0, dag: 1 };
function zetTijd(snel = true) { stand.stap = snel ? 1 : .02; licht = zetLicht(L, S.uur, S.weer, stand); const a = U.uAvond.value; gevelMat.emissiveIntensity = a * a * 1.9; lampKap.material.color.set('#332a1c').lerp(new THREE.Color(3, 1.5, .5), a); halo.material.opacity = a * .75; renderer.toneMappingExposure = meng(.62, 1.25, licht.nacht); schaduwOud = null; const u = Math.floor(S.uur), m = Math.round((S.uur - u) * 60); $('tijdtekst').textContent = `${u}:${String(m).padStart(2, '0')}`; }
function maat() { const w=innerWidth,h=innerHeight;
  maxDpr=pixelgrens(S.beeld,raak,devicePixelRatio||1,w,h);
  dpr=Math.min(dpr,maxDpr);
  renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
function zetBeeld(b) { S.beeld = b; bewaar('beeld', b); dpr=pixelgrens(b,raak,devicePixelRatio||1,innerWidth,innerHeight);
  tijden.length=0; bereik=raak?96:STARTBEREIK; goed=som=tel=0;
  L.leven.kiesBeeld(b,raak);
  vest.kiesBeeld(b,raak);
  const s = b === 'mooi' ? 4096 : b === 'vlot' || raak ? 1024 : 2048; if (L.zon.shadow.mapSize.x !== s) { L.zon.shadow.mapSize.set(s, s); L.zon.shadow.map?.dispose(); L.zon.shadow.map = null; } const O = b === 'vlot' ? 3 : b === 'mooi' ? 5 : 4; if (L.koepel.material.defines.OCT !== O) { L.koepel.material.defines.OCT = O; L.koepel.material.needsUpdate = true; } schaduwOud = null; maat(); }
let schaduwOud = null, beeldNr = 0; const sr = new THREE.Vector3(), su = new THREE.Vector3(), mp = new THREE.Vector3();
function schaduw() {
  const hoog = cam.position.y, R = klem(48 + hoog * 1.7, 52, 420), d = U.uZon.value; cam.getWorldDirection(mp); const vooruit = Math.min(R * .55, hoog > 12 ? R : R * .55); mp.set(cam.position.x + mp.x * vooruit, 0, cam.position.z + mp.z * vooruit);
  const Rk = Math.round(R / 12) * 12, stapje = (2 * Rk) / L.zon.shadow.mapSize.x; sr.set(d.z, 0, -d.x).normalize(); su.crossVectors(d, sr); const a = Math.round(mp.dot(sr) / stapje) * stapje, b = Math.round(mp.dot(su) / stapje) * stapje, c = mp.dot(d); mp.set(0, 0, 0).addScaledVector(sr, a).addScaledVector(su, b).addScaledVector(d, c);
  const sl = Rk + '|' + Math.round(a / 6) + '|' + Math.round(b / 6), vaak = S.beeld === 'mooi' ? 1 : raak ? 8 : 3; if (sl === schaduwOud && beeldNr % vaak) return; schaduwOud = sl;
  L.zon.target.position.copy(mp); L.zon.position.copy(mp).addScaledVector(d, 420); const s = L.zon.shadow.camera; if (s.right !== Rk) { s.left = s.bottom = -Rk; s.right = s.top = Rk; s.near = 5; s.far = 900; s.updateProjectionMatrix(); } L.zon.shadow.normalBias = Rk * .0022; renderer.shadowMap.needsUpdate = true;
}
let som = 0, tel = 0, fps = '…', goed = 0;
const tijden = [];
function pasAan(dt) {
  if (document.hidden || dt <= 0) return;
  tijden.push(dt * 1000);
  if (tijden.length > 180) tijden.shift();
  som += dt;
  if (++tel < (raak?24:45)) return;
  const ms = som * 1000 / tel;
  som = tel = 0;
  fps = Math.round(1000 / ms);
  $('snelheid').textContent=fps+' FPS · '+Math.round(dpr*100)+'% · '+detailStraal(S.beeld,bereik)+' m';
  const oud = dpr;
  ({ bereik, dpr, goed } = regelKwaliteit({ bereik, dpr, goed }, ms, {
    raak, beeld: S.beeld, klaar: detailKlaar, maxDpr, titel: S.modus === 'titel'
  }));
  if (dpr !== oud) maat();
}
function meting() {
  const lijst = tijden.slice().sort((a,b) => a-b);
  return { beelden: lijst.length, p95ms: lijst[Math.ceil(.95 * lijst.length)-1] ?? null,
    dpr, bereik: detailStraal(S.beeld, bereik), fijn: brokken.filter(q => q.groep).length,
    klaar: detailKlaar, startMs: performance.getEntriesByName('stad-klaar')[0]?.startTime };
}

// ---------- besturing ----------
const T = new Set(), kijk = { dx: 0, dy: 0 }, stok = { x: 0, y: 0 }; let slot = false, sleep = null;
const NAAM = { loop: 'Te voet', paard: 'Te paard', vlieg: 'Vliegen' };
function zetModus(m) {
  const oud = S.modus; tijden.length = 0; S.modus = m; loopDoel = null; vingers.clear(); stopLoop(); document.body.dataset.modus = m; $('titel').hidden = true; $('scherm').hidden = false; for (const b of document.querySelectorAll('[data-m]')) b.setAttribute('aria-pressed', b.dataset.m === m);
  if (m === 'vlieg') { if (oud === 'titel') { Object.assign(speler, { x: -90, z: 330, y: 95, h: .3, k: -.24 }); } else if (speler.y < 8) { speler.y += 14; speler.k = -.2; } }
  else { if (oud === 'titel') Object.assign(speler, { x: START[0], z: START[1], h: START[2], k: .12 }); if ((oud === 'vlieg' && [...KAART.blokken, ...STAD.blokken].some(b => binnen(b.p, speler.x, speler.z))) || !inProef(speler.x, speler.z, 6) || !vrij(speler.x, speler.z, m === 'paard' ? .8 : .4)) [speler.x, speler.z] = dichtbij(speler.x, speler.z); speler.y = 0; speler.g = hoogte(speler.x, speler.z, speler.g || 0); if (oud === 'vlieg') speler.k = .05; if (m === 'paard') speler.k = -.1; }
  hint(raak ? (m === 'vlieg' ? 'Schuif met een vinger. Zoom, draai en kantel met twee' : 'Kijk met een vinger. Loop met twee vingers omhoog, of tik op de straat') : m === 'vlieg' ? 'W A S D vliegen, E omhoog, Q omlaag, scrollen om te zoomen. Klik op een gebouw voor uitleg' : m === 'paard' ? 'W A S D rijden, Shift voor galop. Klik op een gebouw voor uitleg' : 'W A S D lopen, Shift rennen. Klik op een gebouw voor uitleg'); som = tel = 0;
}
const START = [52, 13, .12];
const vrij = (x, z, R) => { for (let a = 0; a < 8; a++) if (bezet(x + Math.cos(a * .7854) * R, z + Math.sin(a * .7854) * R)) return false; return !bezet(x, z); };
function dichtbij(x, z) { let b = null, m = 1e9; for (const s of STRATEN) for (let i = 0; i < s.p.length - 1; i++) for (let t = 0; t <= 1; t += .1) { const q = [meng(s.p[i][0], s.p[i + 1][0], t), meng(s.p[i][1], s.p[i + 1][1], t)], d = Math.hypot(q[0] - x, q[1] - z); if (d < m && inProef(...q, 6) && vrij(...q, .9)) { m = d; b = q; } } return b || [0, 0]; }
let hintT; function hint(t, d = 6000) { const h = $('hint'); h.textContent = t; h.classList.add('aan'); clearTimeout(hintT); hintT = setTimeout(() => h.classList.remove('aan'), d); }
addEventListener('keydown', e => { if ($('vergelijk').open || $('over').open || $('hulp').open) return; if (e.code === 'Escape' && !$('verkenner').hidden && !uitlegOpen) { gids.sluit(); return; } if (e.target.matches?.('button,summary') && e.code === 'Space') return; if (e.target.matches?.('select,input') && e.code !== 'Escape') return; if (S.modus === 'titel') return; if (uitlegOpen && (e.code === 'Escape' || /^Key[WASD]$/.test(e.code))) sluitUitleg(); T.add(e.code); const k = e.code;
  if (/^(Arrow|Space)/.test(k)) e.preventDefault(); if (e.repeat && !/Bracket|Comma|Period/.test(k)) return;
  if (k === 'Digit1') zetModus('loop'); else if (k === 'Digit2') zetModus('paard'); else if (k === 'Digit3') zetModus('vlieg'); else if (k === 'KeyV') { S.derde = !S.derde; S.zoom = 1; } else if (e.key === '+' || e.key === '=') zetTempo(1.25); else if (e.key === '-') zetTempo(.8); else if (k === 'KeyM') groteKaart(); else if (k === 'KeyR') { const w = Object.keys(WEER); kiesWeer(w[(w.indexOf(S.weer) + 1) % 4]); } else if (k === 'Comma' || k === 'Period') { tijdNaar(S.uur + (k === 'Period' ? .25 : -.25)); } });
addEventListener('keyup', e => T.delete(e.code)); addEventListener('blur', () => T.clear());
function pakMuis() { if (raak || !doek.requestPointerLock) return; try { const p = doek.requestPointerLock(); p?.catch?.(() => { }); } catch { } }
document.addEventListener('pointerlockchange', () => { slot = document.pointerLockElement === doek; document.body.classList.toggle('slot', slot); });
document.addEventListener('mousemove', e => { if (slot && !spil) { kijk.dx += e.movementX; kijk.dy += e.movementY; } });
// middelste muisknop ingedrukt: vliegend draai je om de plek waar je naar wijst, zoals in Google Earth; te voet of te paard kijk je sneller rond
let spil = null; const straal = new THREE.Raycaster(), mp2 = new THREE.Vector2();
const wijsPunt = e => { mp2.set(slot ? 0 : e.clientX / innerWidth * 2 - 1, slot ? 0 : 1 - e.clientY / innerHeight * 2); straal.setFromCamera(mp2, cam); const o = straal.ray.origin, d = straal.ray.direction, t = d.y < -.02 ? Math.min(900, (o.y - 4) / -d.y) : 180; return o.clone().addScaledVector(d, Math.max(8, t)); };
function draaiOm(p, a, dk) { const k1 = klem(speler.k + dk, -1.5, .3), b = k1 - speler.k, v = new THREE.Vector3(speler.x - p.x, speler.y - p.y, speler.z - p.z), rechts = new THREE.Vector3(Math.cos(speler.h), 0, -Math.sin(speler.h)); v.applyAxisAngle(rechts, b); const kan = p.y + v.y > 3; if (!kan) v.set(speler.x - p.x, speler.y - p.y, speler.z - p.z); v.applyAxisAngle(new THREE.Vector3(0, 1, 0), a); speler.h += a; if (kan) speler.k = k1; speler.x = p.x + v.x; speler.y = p.y + v.y; speler.z = p.z + v.z; }
doek.addEventListener('mousedown', e => { if (e.button !== 1 || S.modus === 'titel') return; e.preventDefault(); zoomRest = 0; spil = { kijk: S.modus !== 'vlieg', x: e.clientX, y: e.clientY, p: S.modus === 'vlieg' ? wijsPunt(e) : null }; });
addEventListener('mouseup', e => { if (e.button === 1) spil = null; }); addEventListener('blur', () => spil = null); doek.addEventListener('auxclick', e => e.preventDefault());
document.addEventListener('mousemove', e => { if (!spil) return; if (!(e.buttons & 4)) { spil = null; return; } const dx = slot ? e.movementX : e.clientX - spil.x, dy = slot ? e.movementY : e.clientY - spil.y; spil.x = e.clientX; spil.y = e.clientY; if (spil.kijk) { kijk.dx += dx * 3; kijk.dy += dy * 2.2; return; }
  draaiOm(spil.p, -dx * .0055, -dy * .004); });
let zoomRest = 0, zoomPunt = null; // scrollen: vliegend naar de aangewezen plek toe of ervan af, anders de camera achter je dichterbij of verder weg
const zoomStap = dt => { if (Math.abs(zoomRest) < .0005 || !zoomPunt) return; const d = zoomRest * (1 - Math.exp(-dt * 11)), p = zoomPunt, D = Math.hypot(speler.x - p.x, speler.y - p.y, speler.z - p.z); zoomRest -= d; const f = Math.max(Math.exp(d), 7 / Math.max(7, D)), y = p.y + (speler.y - p.y) * f; if ((y > 900 && d > 0) || y < 1.8) { zoomRest = 0; return; } speler.x = klem(p.x + (speler.x - p.x) * f, -1900, 2100); speler.y = y; speler.z = klem(p.z + (speler.z - p.z) * f, -1900, 1900); };
const zetTempo = f => { S.tempo = klem(S.tempo * f, .3, 4); hint(`Tempo ${Math.round(S.tempo * 100)}%`, 1500); };
const vingers = new Map();
// ---------- aanwijzen en uitleg ----------
const lijnUit = new THREE.Raycaster(), muisP = new THREE.Vector2(); let doel = null, uitlegOpen = false, tik = null; const ring = new THREE.Mesh(new THREE.RingGeometry(.34, .5, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#e6b53f', transparent: true, opacity: .85, depthWrite: false })); ring.visible = false; scene.add(ring);
const wijsAan = (x, y) => { muisP.set(x == null ? 0 : x / innerWidth * 2 - 1, y == null ? 0 : 1 - y / innerHeight * 2); lijnUit.setFromCamera(muisP, cam); return wijs(lijnUit.ray.origin, lijnUit.ray.direction, bezet, S.modus === 'vlieg' ? 900 : 260); };
function toonUitleg(q) { if (!q) return; if (q.doe) { startGeluid(); q.doe(); return; } uitlegOpen = true; if (document.pointerLockElement) document.exitPointerLock(); const u = $('uitleg'); u.querySelector('h2').textContent = q.n; u.querySelector('.sub').textContent = q.sub.replace(/^./, c => c.toUpperCase()); u.querySelector('.tekst').textContent = q.t; const l = u.querySelector('.let'); l.hidden = !q.let2; l.textContent = q.let2 || ''; const w = u.querySelector('.doen'); w.replaceChildren(...(q.knop || []).map(([t, f]) => { const k = document.createElement('button'); k.textContent = typeof t === 'function' ? t() : t; k.addEventListener('click', () => { startGeluid(); f(); sluitUitleg(); }); return k; })); if (q.prent) {
    const k = document.createElement('button');
    k.textContent = 'Bekijk de prent';
    k.addEventListener('click', () => bekijkPrent(q));
    w.append(k);
  }
  w.hidden = !q.knop && !q.prent; const b = u.querySelector('ul'); b.replaceChildren(...q.bron.map(([t, h]) => { const li = document.createElement('li'), a = document.createElement('a'); a.textContent = t; a.href = h; a.target = '_blank'; a.rel = 'noopener'; li.append(a); return li; })); u.hidden = false; u.scrollTop = 0; $('hint').classList.remove('aan'); }
function sluitUitleg() { uitlegOpen = false; $('uitleg').hidden = true; doek.focus(); }
let muisX = null, muisY = null, doelT = 0; doek.addEventListener('mousemove', e => { muisX = e.clientX; muisY = e.clientY; }); doek.addEventListener('mouseleave', () => muisX = null);
function kijkDoel(t) { if (t - doelT < .12) return; doelT = t; const q = uitlegOpen || raak || spil || S.modus === 'titel' ? null : slot ? wijsAan() : muisX == null ? null : wijsAan(muisX, muisY); if (q === doel) return; doel = q; const a = $('aanwijs'); a.classList.toggle('aan', !!q); if (q) a.textContent = q.doe ? q.sub : `${q.n}: klik voor uitleg`; doek.style.cursor = q ? 'pointer' : ''; }
doek.addEventListener('pointerdown', e => { if (S.modus === 'titel') return; startGeluid(); if (e.pointerType === 'mouse') { if (e.button !== 0) return; const q = slot ? wijsAan() : wijsAan(e.clientX, e.clientY); if (q) { toonUitleg(q); return; } if (uitlegOpen) { sluitUitleg(); } sleep = [e.clientX, e.clientY]; pakMuis(); } else vingerNeer(e); });
// Vliegen: een vinger schuift over de stad, twee vingers zoomen, draaien en kantelen.
// Te voet en te paard: een vinger kijkt rond, twee vingers samen lopen, tikken op de straat loopt erheen.
let ren = false, paar = null, greep = null, loopDoel = null, vorigeTik = 0; const stokEl = $('stok'); if (raak) document.body.classList.add('raak');
const meet = () => { const [a, b] = [...vingers.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), h: Math.atan2(b.y - a.y, b.x - a.x) }; };
const stopLoop = () => { stok.x = stok.y = stok.draai = 0; ren = false; stokEl.classList.remove('aan'); };
const camGelijk = () => { cam.position.set(speler.x, speler.y, speler.z); cam.rotation.set(speler.k, speler.h, 0); cam.updateMatrixWorld(); };
function begin() { // telkens als er een vinger bij komt of weggaat
  stopLoop(); paar = greep = null; const n = vingers.size; if (S.modus === 'vlieg') camGelijk();
  if (n === 1) { const [v] = vingers.values(); if (S.modus === 'vlieg') greep = { D: Math.min(420, wijsPunt({ clientX: v.x, clientY: v.y }).distanceTo(cam.position)), vx: 0, vz: 0, t: performance.now() }; }
  else if (n === 2) { const m = meet(); paar = { m0: m, m, p: S.modus === 'vlieg' ? wijsPunt({ clientX: m.x, clientY: m.y }) : null }; loopDoel = null; speler.vx = speler.vz = speler.vy = 0; } }
function vingerNeer(e) { e.preventDefault(); if (vingers.size > 1) return; tik = vingers.size ? null : [e.clientX, e.clientY, e.timeStamp]; vingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { doek.setPointerCapture(e.pointerId); } catch { } if (S.modus === 'vlieg') { speler.vx = speler.vz = 0; zoomRest = 0; } begin(); }
doek.addEventListener('pointermove', e => { const v = vingers.get(e.pointerId); if (!v) { if (sleep && !slot && !spil) { kijk.dx += (e.clientX - sleep[0]) * 1.6; kijk.dy += (e.clientY - sleep[1]) * 1.6; sleep = [e.clientX, e.clientY]; } return; }
  const dx = e.clientX - v.x, dy = e.clientY - v.y; v.x = e.clientX; v.y = e.clientY;
  if (vingers.size === 1) { if (S.modus !== 'vlieg') { kijk.dx -= dx * 1.7; kijk.dy -= dy * 1.7; return; } // de wereld plakt aan je vinger
    if (!greep) return; const mpp = 2 * greep.D * Math.tan(cam.fov * Math.PI / 360) / innerHeight, zij = -dx * mpp, vooruit = dy * mpp / Math.max(.38, Math.sin(-speler.k)), si = Math.sin(speler.h), co = Math.cos(speler.h), X = co * zij - si * vooruit, Z = -si * zij - co * vooruit, nu = performance.now(), dt = Math.max(8, nu - greep.t) / 1000; greep.t = nu; speler.x = klem(speler.x + X, -1900, 2100); speler.z = klem(speler.z + Z, -1900, 1900); greep.vx = meng(greep.vx, X / dt, .4); greep.vz = meng(greep.vz, Z / dt, .4); return; }
  if (!paar) return; const m = meet(), o = paar.m, m0 = paar.m0; paar.m = m; let dh = m.h - o.h; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); let th = m.h - m0.h; th = Math.atan2(Math.sin(th), Math.cos(th)); const cx = m.x - m0.x, cy = m.y - m0.y, rek = Math.log(m.d / m0.d);
  if (S.modus === 'vlieg') { const p = paar.p; if (!paar.zoom && Math.abs(rek) > .07) paar.zoom = true; if (!paar.draai && Math.abs(th) > .11) paar.draai = true; if (!paar.kantel && !paar.zoom && !paar.draai && Math.abs(cy) > 12) paar.kantel = true;
    if (paar.kantel) { if (speler.y > 45) draaiOm(p, 0, -(m.y - o.y) * .0045); else speler.k = klem(speler.k - (m.y - o.y) * .0045, -1.5, .6); return; } if (paar.zoom) { const f = o.d / m.d, y = p.y + (speler.y - p.y) * f, D = Math.hypot(speler.x - p.x, speler.y - p.y, speler.z - p.z) * f; if (y > 2.2 && y < 900 && (f > 1 || D > 7)) { speler.x = klem(p.x + (speler.x - p.x) * f, -1900, 2100); speler.y = y; speler.z = klem(p.z + (speler.z - p.z) * f, -1900, 1900); } } if (paar.draai) draaiOm(p, dh, 0); return; }
  if (!paar.wat) { if (Math.abs(m.d - m0.d) > 26 && Math.abs(m.d - m0.d) > Math.hypot(cx, cy)) paar.wat = 'zoom'; else if (Math.hypot(cx, cy) > 14) { paar.wat = 'loop'; stokEl.style.left = m0.x - 62 + 'px'; stokEl.style.top = m0.y - 62 + 'px'; stokEl.classList.add('aan'); } }
  if (paar.wat === 'zoom') { const f = Math.log(o.d / m.d) * 1.3; if (!S.derde && f > .004) { S.derde = true; S.zoom = .6; } else if (S.derde) { S.zoom = Math.min(4, S.zoom * Math.exp(f)); if (S.zoom < .55) { S.derde = false; S.zoom = 1; } } }
  else if (paar.wat === 'loop') { const r = y => Math.sign(y) * klem((Math.abs(y) - 10) / 62); stok.y = r(cy); stok.draai = r(cx * .8); ren = cy < -115; const l = Math.hypot(cx, cy), k = l > 52 ? 52 / l : 1; stokEl.firstElementChild.style.transform = `translate(${cx * k}px,${cy * k}px)`; } });
const los = e => { sleep = null; if (!vingers.has(e.pointerId)) return; const g = greep; vingers.delete(e.pointerId); const t = tik; begin(); if (!vingers.size && g && performance.now() - g.t < 60) { const v = Math.hypot(g.vx, g.vz), k = v > 260 ? 260 / v : 1; speler.vx = g.vx * k; speler.vz = g.vz * k; } if (e.type !== 'pointerup' || !t || vingers.size || e.timeStamp - t[2] > 350 || Math.hypot(e.clientX - t[0], e.clientY - t[1]) > 10) return; speler.vx = speler.vz = 0; tikOp(e.clientX, e.clientY, e.timeStamp); };
function tikOp(x, y, t) { const bord = S.modus === 'vlieg' && BORD.find((b, i) => { const r = bordEl[i].getBoundingClientRect(); return +bordEl[i].style.opacity > .3 && x > r.left - 6 && x < r.right + 6 && y > r.top - 8 && y < r.bottom + 12; }), q = bord ? bord[3] : wijsAan(x, y); if (q) return toonUitleg(q); if (uitlegOpen) return sluitUitleg(); if (S.modus === 'vlieg') { if (t - vorigeTik < 380) { zoomPunt = wijsPunt({ clientX: x, clientY: y }); zoomRest = -.8; } vorigeTik = t; return; }
  lijnUit.setFromCamera(muisP.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); const o = lijnUit.ray.origin, d = lijnUit.ray.direction; let b = null; for (let s = 1; s < 90; s += .3) { const X = o.x + d.x * s, Z = o.z + d.z * s, Y = o.y + d.y * s; if (Y < 6 && bezet(X, Z)) break; b = [X, Z]; if (Y <= hoogte(X, Z, speler.g) + .1) { loopDoel = { x: X, z: Z, vast: 0, px: speler.x, pz: speler.z }; return; } } }
for (const n of ['pointerup', 'pointercancel']) doek.addEventListener(n, los); for (const n of ['gesturestart', 'gesturechange']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
doek.addEventListener('wheel', e => { e.preventDefault(); if (spil || S.modus === 'titel') return; const dy = klem(e.deltaY * (e.deltaMode ? 33 : 1), -240, 240); // tijdens het indrukken van het wiel telt scrollen niet mee
  if (S.modus === 'vlieg') { zoomPunt = wijsPunt(e); zoomRest = klem(zoomRest + dy * .0024, -1.6, 1.6); return; }
  if (!S.derde) { if (dy > 0) { S.derde = true; S.zoom = .6; } return; } S.zoom = Math.min(4, S.zoom * Math.exp(dy * .0018)); if (S.zoom < .55) { S.derde = false; S.zoom = 1; } }, { passive: false });

let randMeld = 0, stapT = 0;
function beweeg(dt, t) {
  const g = .003; speler.h -= kijk.dx * g; speler.k = klem(speler.k - kijk.dy * g, -1.5, 1.5); kijk.dx = kijk.dy = 0; const draai = (T.has('ArrowLeft') ? 1 : 0) - (T.has('ArrowRight') ? 1 : 0) - (stok.draai || 0); speler.h += draai * dt * 1.7;
  let vz = (T.has('KeyW') || T.has('ArrowUp') ? 1 : 0) - (T.has('KeyS') || T.has('ArrowDown') ? 1 : 0) - stok.y, vx = (T.has('KeyD') ? 1 : 0) - (T.has('KeyA') ? 1 : 0) + stok.x; ring.visible = !!loopDoel;
  if (loopDoel) { const q = loopDoel, X = q.x - speler.x, Z = q.z - speler.z, D = Math.hypot(X, Z); q.vast += dt; if (vz || vx || D < .7 || S.modus === 'vlieg') loopDoel = null; else { if (q.vast > .7) { if (Math.hypot(speler.x - q.px, speler.z - q.pz) < .35) loopDoel = null; q.vast = 0; q.px = speler.x; q.pz = speler.z; } const s0 = Math.sin(speler.h), c0 = Math.cos(speler.h), sn = Math.min(1, D / 1.5); vz = -(X * s0 + Z * c0) / D * sn; vx = (X * c0 - Z * s0) / D * sn; if (!vingers.size) { let w = Math.atan2(-X, -Z) - speler.h; w = Math.atan2(Math.sin(w), Math.cos(w)); speler.h += w * (1 - Math.exp(-dt * 2.2)); } ring.position.set(q.x, hoogte(q.x, q.z, speler.g) + .06, q.z); } }
  const l = Math.hypot(vx, vz); if (l > 1) { vx /= l; vz /= l; } const hard = T.has('ShiftLeft') || T.has('ShiftRight') || ren, si = Math.sin(speler.h), co = Math.cos(speler.h);
  if (S.modus === 'vlieg') { const v = S.snelheid * S.tempo * (hard ? 3 : 1) * klem(.8 + speler.y / 90, .8, 5), ck = Math.cos(speler.k), sk = Math.sin(speler.k), op = (T.has('KeyE') || T.has('Space') ? 1 : 0) - (T.has('KeyQ') || T.has('ControlLeft') ? 1 : 0), dx = (-si * ck * vz + co * vx) * v, dz = (-co * ck * vz - si * vx) * v, dy = (sk * vz + op * .8) * v, e = 1 - Math.exp(-dt * 4.5); speler.vx += (dx - speler.vx) * e; speler.vz += (dz - speler.vz) * e; speler.vy += (dy - speler.vy) * e; speler.x = klem(speler.x + speler.vx * dt, -1900, 2100); speler.z = klem(speler.z + speler.vz * dt, -1900, 1900); speler.y = klem(speler.y + speler.vy * dt, 1.2, 900); if (spil?.p) { spil.p.x += speler.vx * dt; spil.p.z += speler.vz * dt; } zoomStap(dt); speler.y = Math.max(speler.y, peil(speler.x, speler.z) + 1.2); cam.position.set(speler.x, speler.y, speler.z); cam.rotation.set(speler.k, speler.h, 0); speler.gang = 0; return; }
  const te = S.modus === 'paard', top = (te ? (hard ? 24 : 11) : hard ? 11 : 5) * S.tempo, e = 1 - Math.exp(-dt * (te ? 3 : 9)), wx = (-si * vz + co * vx * (te ? .5 : 1)) * top, wz = (-co * vz - si * vx * (te ? .5 : 1)) * top; speler.vx += (wx - speler.vx) * e; speler.vz += (wz - speler.vz) * e;
  const R = te ? .75 : .36, mag = (x, z) => vrij(x, z, R) && !raaktGewelf(POORT,x,z,speler.g,R) && !vest.sperrt(x, z) && inProef(x, z, 5), n = Math.max(1, Math.ceil(Math.hypot(speler.vx, speler.vz) * dt / .22)), ds = dt / n; let nx, nz; // kleine stapjes, anders schiet je bij galop door een tuinmuur
  for (let i = 0; i < n; i++) { nx = speler.x + speler.vx * ds; nz = speler.z + speler.vz * ds; if (mag(nx, nz)) { speler.x = nx; speler.z = nz; } else if (mag(nx, speler.z)) { speler.x = nx; speler.vz *= .5; } else if (mag(speler.x, nz)) { speler.z = nz; speler.vx *= .5; } else { speler.vx *= .3; speler.vz *= .3; break; } } if (!inProef(nx, nz, 5) && t - randMeld > 7) { randMeld = t; hint('Hier houdt de wereld op. De stad ligt achter je.', 5000); }
  const v = Math.min(te ? 11 : 5.4, Math.hypot(speler.vx, speler.vz)); speler.gang = meng(speler.gang, klem(v / (te ? 5 : 2.2)), 1 - Math.exp(-dt * 8)); const oud = speler.fase; speler.fase += dt * (te ? 3 + v * 1.05 : 2 + v * 2.1) * (v > .15 ? 1 : 0); if (Math.floor(oud / Math.PI * (te ? 2 : 1)) !== Math.floor(speler.fase / Math.PI * (te ? 2 : 1))) stap(te, klem(v / 4, .35, 1));
  const bob = Math.abs(Math.sin(speler.fase)) * speler.gang * (te ? .045 + v * .009 : .035), oog = (te ? 2.66 : 1.66) + bob + (speler.g += (hoogte(speler.x, speler.z, speler.g) - speler.g) * (1 - Math.exp(-dt * 12))), rol = Math.sin(speler.fase) * speler.gang * (te ? .006 : .0025);
  if (S.derde) { const A = (te ? 6 : 3.6) * S.zoom, bx = si, bz = co, ck = Math.cos(speler.k), y = oog + .35 - Math.sin(speler.k) * A * .8; let d = .4; while (d < A && (Math.max(.5, y) > 9 + speler.g || !bezet(speler.x + bx * d * ck, speler.z + bz * d * ck))) d += .2; const zij = te ? 2.1 * klem(d / A) : .5 * klem(d / A), vrijZij = !bezet(speler.x + bx * d + co * zij, speler.z + bz * d - si * zij) ? zij : 0; cam.position.set(speler.x + bx * d * ck * .92 + co * vrijZij, Math.max(.5 + speler.g, y), speler.z + bz * d * ck * .92 - si * vrijZij); cam.rotation.set(speler.k * .9 - .1, speler.h + Math.atan2(vrijZij, d + 5), 0); } else { cam.position.set(speler.x + si * (te ? .42 : 0), oog, speler.z + co * (te ? .42 : 0)); cam.rotation.set(speler.k + (te ? Math.sin(speler.fase + .6) * .006 * v * .3 : 0), speler.h, rol); }
}
const O3 = new THREE.Object3D();
function toonZelf() { const te = S.modus === 'paard', los = S.modus === 'loop'; paard.visible = te; ruiter.visible = (te || los) && S.derde; if (!te && !los) return; for (const m of [paard, ruiter]) { const a = m.geometry.attributes.gang; a.setXYZ(0, speler.fase, 0, m === ruiter && te ? 0 : speler.gang * (te ? 1.1 : 1)); a.needsUpdate = true; } O3.rotation.set(0, speler.h + Math.PI, 0); O3.position.set(speler.x, speler.g, speler.z); O3.updateMatrix(); paard.setMatrixAt(0, O3.matrix); paard.instanceMatrix.needsUpdate = true; if (te) O3.position.set(speler.x + Math.sin(speler.h) * .1, speler.g + .66 + Math.abs(Math.sin(speler.fase)) * .05 * speler.gang, speler.z + Math.cos(speler.h) * .1); O3.updateMatrix(); ruiter.setMatrixAt(0, O3.matrix); ruiter.instanceMatrix.needsUpdate = true; }

// ---------- kaartje, straatnamen, bordjes ----------
let groot = false; const kaartje = $('kaartje'), kx = kaartje.getContext('2d');
function groteKaart(f = !groot) { groot = f; $('kaartvak').classList.toggle('groot', groot); $('kaartknop').textContent = groot ? 'Kaart sluiten' : 'Kaart'; if (groot && slot) document.exitPointerLock(); tekenKaart(); }
function tekenKaart() { const c = kaartje, B = c.clientWidth, H = c.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (c.width !== B * d || c.height !== H * d) { c.width = B * d; c.height = H * d; } const im = prentTex; if (!im) return; const plek = naarPrent(speler.x, speler.z), n = 6, kijkpunt = naarPrent(speler.x - Math.sin(speler.h) * n, speler.z - Math.cos(speler.h) * n); if (!plek || !kijkpunt) { kaartje._ = null; kx.resetTransform(); kx.clearRect(0, 0, c.width, c.height); return; } const [px, py] = plek, [qx, qy] = kijkpunt; const s = groot ? Math.min(B, H) / 1560 : B / 260, mx = groot ? 1000 : px, my = groot ? 865 : py; kx.setTransform(d, 0, 0, d, 0, 0); kx.fillStyle = '#e9dcb8'; kx.fillRect(0, 0, B, H); kx.drawImage(im, B / 2 - mx * s, H / 2 - my * s, 2000 * s, 2000 * im.height / im.width * s); kaartje._ = { s, mx, my, B, H };
  const a = Math.atan2(qy - py, qx - px); kx.translate(B / 2 + (px - mx) * s, H / 2 + (py - my) * s); kx.rotate(a); kx.fillStyle = 'rgba(20,46,42,.28)'; kx.beginPath(); kx.moveTo(0, 0); kx.arc(0, 0, groot ? 60 : 44, -.55, .55); kx.fill(); kx.fillStyle = '#17403b'; kx.strokeStyle = '#fff8e4'; kx.lineWidth = 2; kx.beginPath(); kx.moveTo(12, 0); kx.lineTo(-8, 7.5); kx.lineTo(-4, 0); kx.lineTo(-8, -7.5); kx.closePath(); kx.fill(); kx.stroke(); }
kaartje.addEventListener('click', e => { if (!groot) return groteKaart(true); if (!kaartje._) return; const r = kaartje.getBoundingClientRect(), k = kaartje._, [x, z] = naarWereld((e.clientX - r.left - k.B / 2) / k.s + k.mx, (e.clientY - r.top - k.H / 2) / k.s + k.my); if (!inProef(x, z)) return hint('Kies een plek op de kaart.', 2500); [speler.x, speler.z] = S.modus === 'vlieg' ? [x, z] : dichtbij(x, z); speler.vx = speler.vz = 0; loopDoel = null; speler.g = hoogte(speler.x, speler.z); groteKaart(false); });
let BORD = [], bordEl = [], vest = null; const pv = new THREE.Vector3(); let straatNu = '', straatT;
function maakBorden() { BORD = PLEK.filter(q => !q.stil && !q.doe).map(q => [q.n, q.p, q.h + peil(...q.p) + (q.h > 50 ? 2 : 0), q]); $('borden').innerHTML = BORD.map(b => `<button tabindex="-1">${b[0]}</button>`).join(''); bordEl = [...$('borden').children]; bordEl.forEach((e, i) => e.addEventListener('click', () => toonUitleg(BORD[i][3]))); }
function borden2() { const vl = S.modus === 'vlieg' && $('verkenner').hidden; $('borden').hidden = !vl; if (!vl) return; const bezig2 = []; BORD.map((b, i) => { pv.set(b[1][0], b[2] + 3, b[1][1]); const d = pv.distanceTo(cam.position); pv.project(cam); return { i, d, x: (pv.x * .5 + .5) * innerWidth, y: (-pv.y * .5 + .5) * innerHeight, z: pv.z < 1 && Math.abs(pv.x)<1.25 && Math.abs(pv.y)<1.15 && d > 40 && d < 1300 }; }).sort((a, b) => a.d - b.d).forEach(q => { const e = bordEl[q.i], w = (e._b ??= e.offsetWidth) / 2 + 8, vrij2 = q.z && !bezig2.some(o => Math.abs(o.x - q.x) < o.w + w && Math.abs(o.y - q.y) < 30); e.style.opacity = vrij2 ? klem((1300 - q.d) / 300) : 0; e.style.visibility = vrij2 ? 'visible' : 'hidden'; if (vrij2) { bezig2.push({ ...q, w }); e.style.transform = `translate(${q.x}px,${q.y}px) translate(-50%,-100%)`; } }); }
function straatnaam() { let n = null, m = S.modus === 'vlieg' ? (speler.y < 40 ? 11 : 0) : 9; for (const s of STRATEN) { if (!s.oud) continue; const br = s.oud === 'Brede Merckt' ? 3.2 : 1; for (let i = 0; i < s.p.length - 1; i++) { const a = s.p[i], b = s.p[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = klem(((speler.x - a[0]) * dx + (speler.z - a[1]) * dz) / (dx * dx + dz * dz)), d = Math.hypot(speler.x - a[0] - dx * t, speler.z - a[1] - dz * t) / br; if (d < m) { m = d; n = s; } } } if (!n && S.modus !== 'vlieg' && opKerkhof(speler.x, speler.z)) n = KAART.straten.find(s => s.nu === 'Martinikerkhof'); const k = n ? n.oud : ''; if (k !== straatNu) { straatNu = k; const e = $('straat'); e.classList.toggle('aan', !!n); clearTimeout(straatT); straatT = setTimeout(() => e.classList.remove('aan'), 6000); if (n) { e.firstElementChild.textContent = n.oud; e.lastElementChild.textContent = n.nu && n.nu !== n.oud ? 'nu ' + n.nu : ''; } } }

// Houd de exacte kijkrichting van een halte, ook als een kraam de beoogde
// standplaats inneemt. Zoek eerst in de directe omgeving en dan op straat.
function standplaats([x,z]) {
  const kan = (x,z) => vrij(x,z,.65) && !raaktGewelf(POORT,x,z,0,.65) && inProef(x,z,6) && !vest.sperrt(x,z);
  if (kan(x,z)) return [x,z];
  for (let d=.5; d<=8; d+=.5) for (let a=0; a<6.28; a+=.35) {
    const u = x + d*Math.cos(a), v = z + d*Math.sin(a);
    if (kan(u,v)) return [u,v];
  }
  return dichtbij(x,z);
}
function bezoek(q) {
  if (document.pointerLockElement) document.exitPointerLock();
  if (uitlegOpen) sluitUitleg();
  if (groot) groteKaart(false);
  $('paneel').classList.remove('open');
  $('meer').setAttribute('aria-expanded','false');
  T.clear();
  sleep = spil = null;
  zoomRest = kijk.dx = kijk.dy = 0;
  S.derde = false;
  S.zoom = 1;
  vest.wisselBeleg(!!q.beleg,!!q.ontzet);
  L.leven.verversWacht(!!q.beleg,!!q.ontzet);
  $('belegstatus').hidden=!q.beleg;
  $('saluut').hidden=!!q.beleg;
  toonSalvo();
  zetModus(q.lucht?'vlieg':'loop');
  const [x,z] = q.lucht ? q.oog : standplaats(q.oog), [u,v] = q.p === STAD.werf && L.info.werf ? L.info.werf : q.p;
  Object.assign(speler, { x,z, y:q.lucht||0, h: Math.atan2(x-u,z-v), k:q.k, g:hoogte(x,z), vx:0, vz:0, vy:0, gang:0 });
  $('hint').classList.remove('aan');
  if (S.uur < 6 || S.uur >= 18) hint('Overdag zie je meer bedrijvigheid. Pas het uur aan bij Tijd en weer.', 4200);
  schaduwOud = null;
  detailKlaar = false;
}
const gids = maakGids(bezoek);
function toonSalvo(){
  $('salvo').textContent=vest.beleg.speelt?'Stop beschieting':'Start beschieting';
  $('salvo').setAttribute('aria-pressed',String(vest.beleg.speelt));
}
$('salvo').onclick=()=>{
  startGeluid();
  vest.beleg.speel(!vest.beleg.speelt);
  toonSalvo();
};
$('belegstatus').onclick=$('terug1650').onclick=()=>{
  const blik={...speler},modus=S.modus;
  gids.terug();
  gids.sluit();
  zetModus(modus);
  Object.assign(speler,blik);
  hint('Terug in de stad van 1650',2400);
};
for (const id of ['startgids', 'vervolggids']) $(id).onclick = () => {
  startGeluid();
  gids.open();
  doek.focus();
};
if (new URL(location.href).searchParams.has('rustig')) {
  $('marktdag').href = './';
  $('marktdag').textContent = 'Drukke handelsdag (herlaad)';
}

// ---------- bediening ----------
const kiesWeer = w => { S.weer = w; for (const b of document.querySelectorAll('[data-w]')) b.setAttribute('aria-pressed', b.dataset.w === w); }, tijdNaar = u => { const o = Math.floor(S.uur); S.uur = (u + 24) % 24; $('tijd').value = S.uur; zetTijd(true); if (Math.floor(S.uur) !== o && performance.now() - klokT > 2500) { klokT = performance.now(); klok(1, afstandToren()); } }; let klokT = 0; const afstandToren = () => Math.hypot(speler.x - KAART.pt.toren[0], speler.z - KAART.pt.toren[1], speler.y - 60);
for (const b of document.querySelectorAll('[data-m]')) b.addEventListener('click', () => { startGeluid(); zetModus(b.dataset.m); b.blur(); if (b.closest('#titel')) { setTimeout(() => klok(3, 60), 1500); doek.focus(); } }); for (const b of document.querySelectorAll('[data-w]')) b.addEventListener('click', () => { kiesWeer(b.dataset.w); b.blur(); });
$('tijd').addEventListener('input', e => tijdNaar(+e.target.value)); $('beeld').value = S.beeld; $('beeld').addEventListener('change', e => { zetBeeld(e.target.value); e.target.blur(); }); $('klank').addEventListener('click', e => { startGeluid(); zetGeluid(!geluid.aan); e.target.setAttribute('aria-pressed', geluid.aan); e.target.textContent = geluid.aan ? 'Geluid aan' : 'Geluid uit'; e.target.blur(); }); $('kaartknop').addEventListener('click', e => { groteKaart(); e.target.blur(); });
$('uitleg').querySelector('button').addEventListener('click', sluitUitleg); $('saluut').addEventListener('click', e => { startGeluid(); vest.saluut(); e.target.blur(); });
for (const b of document.querySelectorAll('[data-hulp]')) b.addEventListener('click', () => { $('paneel').classList.remove('open'); $('hulp').showModal(); }); $('hulp').querySelector('.gebaren').innerHTML = document.querySelector('#titel .gebaren').innerHTML; $('hulp').addEventListener('click', e => { if (e.target === $('hulp') || e.target.closest('[data-dicht]')) $('hulp').close(); });
const ADRES = 'https://jeroenhut.github.io/Groningenin1650/'; for (const b of document.querySelectorAll('[data-over]')) b.addEventListener('click', () => $('over').showModal()); $('over').addEventListener('click', e => { if (e.target === $('over') || e.target.closest('[data-dicht]')) $('over').close(); });
$('deel').addEventListener('click', async e => { const b = e.currentTarget, t = 'Loop, rijd of vlieg door Groningen rond 1650'; try { if (raak && navigator.share) { await navigator.share({ title: 'Groningen rond 1650', text: t, url: ADRES }); return; } await navigator.clipboard.writeText(ADRES); b.textContent = 'Link gekopieerd'; } catch (f) { if (f.name === 'AbortError') return; b.textContent = ADRES; } setTimeout(() => b.textContent = 'Deel deze stad', 4000); });
$('meer').addEventListener('click', e => { const o = $('paneel').classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', o); }); addEventListener('resize', maat);

// ---------- lus ----------
let vorig = 0, t0 = 0, hudT = 0, weerT = 0;
function lus(ms) {
  requestAnimationFrame(lus); const t = ms / 1000, dt = Math.min(.05, t - vorig || .016), echt = t - vorig; vorig = t; U.uT.value = t; beeldNr++; if (S.vast) { renderer.info.reset(); return; }
  if (S.modus === 'titel') { const a = t * .035 + 2.35, R = 150; cam.position.set(Math.cos(a) * R + 10, 52 + Math.sin(t * .11) * 6, Math.sin(a) * R - 20); cam.lookAt(16, 24, -26); } else beweeg(dt, t); toonZelf(); teken(dt, t); if (echt < .5) pasAan(echt);
}
function teken(dt, t) {
  const nabij = cam.position.y > 25 ? 1.5 : .15; if (cam.near !== nabij) { cam.near = nabij; cam.updateProjectionMatrix(); } // van hoog scherper dieptebeeld, anders schemert de prent door de grond
  L.leven.stap(dt, cam, S.uur); if (tijVlak) tijVlak.position.y = L.leven.tij; vest.stap(dt, cam); if (!S.vast) detail(S.beeld === 'mooi' ? 6 : raak ? 2 : 3); if (Math.abs((stand.wolk ?? 0) - WEER[S.weer].wolk) + Math.abs((stand.nat ?? 0) - WEER[S.weer].nat) > .004) { zetTijd(false); }
  const a = U.uAvond.value; if (a > .05) { const d = lantaarnPlek.map((p, i) => [i, (p[0] - cam.position.x) ** 2 + (p[1] - cam.position.y) ** 2 + (p[2] - cam.position.z) ** 2]).sort((q, w) => q[1] - w[1]); lampen.forEach((l, i) => { const p = lantaarnPlek[d[i]?.[0]]; if (!p) { l.intensity = 0; return; } l.position.set(p[0], p[1] - .1, p[2]); l.intensity = a * a * (15 + Math.sin(t * 9 + i * 3) * 1.3) * klem(2 - d[i][1] / 900); }); } else lampen.forEach(l => l.intensity = 0);
  kijkDoel(performance.now() / 1000); schaduw(); renderer.info.reset(); renderer.render(scene, cam); if (S.modus === 'titel') return;
  if(!raak || beeldNr%2===0)borden2();
  if (t - hudT > .12) { hudT = t; tekenKaart(); straatnaam(); $('meter').textContent = `${VERSIE} · ${fps} beelden/s · ${Math.round(dpr * 100)}% · ${detailStraal(S.beeld, bereik)} m · ${renderer.info.render.calls} tekenbeurten · x ${speler.x.toFixed(0)} z ${speler.z.toFixed(0)}`; const druk = klem(1.15 - Math.hypot(speler.x, speler.z) / 130) * (L.leven.rustig ? .55 : 1);
    const af = ([x,z]) => Math.hypot(speler.x-x, speler.z-z, S.modus === 'vlieg' ? speler.y : 0);
    const kade = L.leven.dragers.reduce((d,p) => p.gestremd?d:Math.min(d, af(p.st.p[0])), 100);
    omgeving(S.modus === 'vlieg' ? speler.y : 0, druk, stand.wind, stand.nat, bedrijvigheid(S.uur)*(L.leven.beleg?.16:1), kade, af(L.info.werf ?? STAD.werf)); }
}
window.GRO = { gids, meting, THREE, bezet, get leven() { return L.leven; }, get vest() { return vest; }, SOORTEN, VAST, figuren, PLEK, toonUitleg, wijsAan, beweeg, stad: { POORT, BRUG }, detail, hoogte, STAD, STRATEN, brokken: () => brokken, telling: () => { const r = []; scene.traverse(m => { if (m.isMesh) { const g = m.geometry, n = (g.index ? g.index.count : g.attributes.position.count) / 3 * (m.count ?? g.instanceCount ?? 1); r.push([Math.round(n), m.count ?? 0, m.castShadow, m.material.customProgramCacheKey?.()]); } }); return r.sort((a, b) => b[0] - a[0]).slice(0, 14); }, S, speler, cam, scene, renderer, U, zetModus, zetTijd, kiesWeer, teken, tijdNaar, bezet, get L() { return L; }, get driehoeken() { return driehoeken; } };
await bouw(); kiesWeer(S.weer); await meld('', 100); performance.mark('stad-klaar'); document.body.classList.add('klaar'); for (const b of document.querySelectorAll('#titel [data-m]')) b.disabled = false; $('startgids').disabled = false; requestAnimationFrame(lus);

if (gids.start) gids.open();
