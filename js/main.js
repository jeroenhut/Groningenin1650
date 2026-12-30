// Groningen rond 1650: opbouw van de wereld, besturing en scherm.
import * as THREE from 'three';
import { KAART } from './kaart.js';
import { klem, meng, vloei, binnen, Bak, toeval } from './hulp.js';
import { deelAtlas, baksteen, zandsteen, dakpan, keien, grond, korrel, borden, rook } from './verf.js';
import { U, sfeer, maakLucht, zetLicht, WEER } from './lucht.js';
import { bouwBlokken } from './huizen.js';
import { bouwMonumenten } from './monumenten.js';
import { maakLeven, vulLeven, figuren, paardGeo, loperMateriaal } from './leven.js';
import { startGeluid, zetGeluid, omgeving, stap, klok, geluid } from './geluid.js';

export const VERSIE = 'proefstuk 0.5';
const $ = id => document.getElementById(id), raak = matchMedia('(pointer: coarse)').matches;
const bewaar = (k, v) => { try { localStorage.setItem('gro1650-' + k, v); } catch { } }, haal = (k, d) => { try { return localStorage.getItem('gro1650-' + k) ?? d; } catch { return d; } };

// ---------- instellingen ----------
const S = { modus: 'titel', uur: 14.5, weer: 'wolken', beeld: haal('beeld', 'auto'), derde: false, snelheid: 16 };
const doek = $('doek'), renderer = new THREE.WebGLRenderer({ canvas: doek, antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.CustomToneMapping; renderer.toneMappingExposure = .62; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.info.autoReset = false;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(66, 1, .15, 3200); cam.rotation.order = 'YXZ'; let maxDpr = 1, dpr = 1, L, mooi = S.beeld === 'mooi';
const meld = (t, p) => { $('stand').textContent = t; $('balk').style.width = p + '%'; return new Promise(r => setTimeout(r, 16)); };

// ---------- botsing: bezette plekken op een raster van een halve meter ----------
const BM = 460, BR = 2, BN = BM * 2 * BR; let raster;
const bezet = (x, z) => { const i = (x + BM) * BR | 0, j = (z + BM) * BR | 0; return i < 0 || j < 0 || i >= BN || j >= BN ? false : raster[j * BN + i] > 0; };
function maakRaster(lijst) { const c = document.createElement('canvas'); c.width = c.height = BN; const x = c.getContext('2d', { willReadFrequently: true }); x.setTransform(BR, 0, 0, BR, BM * BR, BM * BR); x.fillStyle = '#fff'; vulVlakken(x, lijst); const d = x.getImageData(0, 0, BN, BN).data; raster ??= new Uint8Array(BN * BN); for (let i = 0; i < raster.length; i++) if (d[i * 4 + 3] > 100) raster[i] = 1; }
const vulVlakken = (x, l) => { x.beginPath(); for (const p of l) { p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); } x.fill(); };
const opKerkhof = (x, z) => binnen(KAART.kerkhof, x, z) && !bezet(x, z);
const inProef = (x, z, m = 0) => binnen(KAART.rand, x, z) && (!m || [[m, 0], [-m, 0], [0, m], [0, -m]].every(q => binnen(KAART.rand, x + q[0], z + q[1])));

// ---------- grond ----------
function maakGrond(info, mon, bots) {
  const N = 2048, G = 900, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), s = N / G; x.fillStyle = '#000'; x.fillRect(0, 0, N, N); x.setTransform(s, 0, 0, s, N / 2, N / 2);
  // zwart = geen grond, daar blijft de prent zichtbaar; straatwerk ligt alleen rond blokken, straten en pleinen
  x.strokeStyle = x.fillStyle = 'rgb(255,0,255)'; x.lineJoin = x.lineCap = 'round'; x.lineWidth = 22; const hoekVan = q => { const [id, i] = q.split(':'); return KAART.blokken.find(b => b.id === id).p[+i]; }; vulVlakken(x, [['B28:1', 'B28:3', 'B1:5', 'B1:4', 'B9:0', 'B9:1', 'B14:7', 'B14:0', 'B16:5', 'B16:0', 'B21:1', 'B21:0', 'B22:6'].map(hoekVan)]); for (const m of mon.bots) { x.beginPath(); m.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.closePath(); x.stroke(); } for (const b of KAART.blokken) { x.beginPath(); b.p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.closePath(); x.stroke(); }
  for (const st of KAART.straten) { x.lineWidth = /Grote Markt/.test(st.nu) ? 84 : /Vismarkt/.test(st.nu) ? 46 : 26; x.beginPath(); st.p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.stroke(); }
  x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgb(60,110,255)'; vulVlakken(x, KAART.blokken.map(b => b.p)); x.filter = 'blur(3px)'; x.fillStyle = 'rgb(0,255,255)'; vulVlakken(x, [KAART.kerkhof]); x.filter = 'none';
  x.strokeStyle = 'rgb(90,30,255)'; x.lineWidth = 2.4; x.lineCap = 'round'; for (const st of KAART.straten) if (st.nu === 'Martinikerkhof') { x.beginPath(); st.p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.stroke(); }
  x.globalCompositeOperation = 'multiply'; x.filter = 'blur(4px)'; x.fillStyle = 'rgb(255,255,70)'; const vol = [...info.bezet, ...info.muur, ...mon.bots]; vulVlakken(x, vol); x.filter = 'blur(9px)'; x.fillStyle = 'rgb(255,255,150)'; vulVlakken(x, vol); x.filter = 'blur(2px)'; x.fillStyle = 'rgb(255,255,150)'; vulVlakken(x, bots); x.filter = 'none';
  const masker = new THREE.CanvasTexture(c); masker.colorSpace = THREE.NoColorSpace; masker.anisotropy = 4;
  const [a, b, , d] = KAART.rand, mid = [0, 1].map(i => KAART.rand.reduce((q, p) => q + p[i] / 4, 0)), len = Math.hypot(b[0] - a[0], b[1] - a[1]), as = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], half = [len / 2 - 4, Math.hypot(d[0] - a[0], d[1] - a[1]) / 2 - 4];
  const k = keien(), g = new THREE.PlaneGeometry(G, G).rotateX(-Math.PI / 2), uv = g.attributes.uv, P = g.attributes.position; for (let i = 0; i < 4; i++) uv.setXY(i, P.getX(i) / 4.4, -P.getZ(i) / 4.4);
  const m = sfeer(new THREE.MeshLambertMaterial({ map: k.kleur, normalMap: k.relief, normalScale: new THREE.Vector2(1.15, 1.15) }), {
    sleutel: 'grond', uniforms: { uMasker: { value: masker }, uAarde: { value: grond(false) }, uGras: { value: grond(true) }, uMid: { value: new THREE.Vector2(...mid) }, uAs: { value: new THREE.Vector2(...as) }, uHalf: { value: new THREE.Vector2(...half) } }, vPars: 'varying vec2 vW;', vPlek: 'vW=position.xz;',
    fPars: `uniform sampler2D uMasker,uAarde,uGras; uniform vec2 uMid,uAs,uHalf; varying vec2 vW; float gKei,gPlas;
      float h3(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      float rs(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h3(i),h3(i+vec2(1,0)),f.x),mix(h3(i+vec2(0,1)),h3(i+vec2(1,1)),f.x),f.y); }`,
    fKaart: `vec2 w=vW; vec3 ms=texture2D(uMasker,vec2(w.x,-w.y)/${G}.+.5).rgb; if(ms.r+ms.g+ms.b<.22) discard; float r1=rs(w*.31),r2=rs(w*1.9),r3=rs(w*.07+4.); float ruisje=r1*.6+r2*.4;
      vec2 pq=w-uMid; pq=vec2(dot(pq,uAs),dot(pq,vec2(-uAs.y,uAs.x))); float buiten=max(abs(pq.x)-uHalf.x,abs(pq.y)-uHalf.y); if(buiten+ (r1*.55+r2*.45)*26.>14.) discard;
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
async function maakPrent() { // de oude kaart ligt om het proefstuk heen
  const M = KAART.mat, g = new THREE.BufferGeometry(), p = [], idx = []; for (let i = 0; i < M.p.length; i += 2) p.push(M.p[i], -.12, M.p[i + 1]); for (let j = 0; j < M.ny - 1; j++) for (let i = 0; i < M.nx - 1; i++) { const a = j * M.nx + i, b = a + 1, c = a + M.nx, d = c + 1; idx.push(a, c, b, b, c, d); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(M.uv, 2)); g.setIndex(idx); g.computeVertexNormals(); if (g.attributes.normal.getY(400) < 0) { g.setIndex(idx.reverse()); g.computeVertexNormals(); }
  const t = await new THREE.TextureLoader().loadAsync('prent.jpg').catch(() => null); if (t) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; }
  const v = new THREE.Mesh(g, sfeer(new THREE.MeshLambertMaterial({ map: t, color: '#d9d2bf' }))); v.receiveShadow = true; const w = new THREE.Mesh(new THREE.CircleGeometry(3000, 48).rotateX(-Math.PI / 2).translate(0, -1.4, 0), sfeer(new THREE.MeshLambertMaterial({ color: '#7d8c62' }))); scene.add(v, w); return t;
}

// ---------- opbouwen ----------
const speler = { x: 12, z: 26, y: 1.68, h: -.6, k: .08, vx: 0, vz: 0, vy: 0, fase: 0, gang: 0 }; let paard, ruiter, eigenMat, lampen = [], halo, lampKap, gevelMat, lantaarnPlek = [], prentTex, driehoeken = 0;
async function bouw() {
  await meld('Gevels schilderen', 8); const at = deelAtlas(); await meld('Pannen leggen en keien zoeken', 24); const bs = baksteen(), dp = dakpan(false), le = dakpan(true), kr = korrel(), za = zandsteen();
  const lam = (o, e) => sfeer(new THREE.MeshLambertMaterial({ vertexColors: true, ...o }), e), nm = n => new THREE.Vector2(n, n);
  // ramen, deuren en luiken: glas spiegelt een beetje lucht, en 's avonds brandt er licht achter
  gevelMat = lam({ map: at.kleur, normalMap: at.relief, normalScale: nm(1), emissive: '#fff', emissiveMap: at.gloed, emissiveIntensity: 0, alphaTest: .5, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }, { sleutel: 'deel', uniforms: { uGlas: { value: at.glas } }, vPars: 'attribute float licht; varying float vLi;', vPlek: 'vLi=licht;', fPars: 'uniform sampler2D uGlas; varying float vLi;', fGloed: 'totalEmissiveRadiance*=vLi;',
    fEind: `{ float gg=texture2D(uGlas,vMapUv).r; if(gg>.1){ vec3 zi=normalize(vNW); vec3 wn=normalize(transpose(mat3(viewMatrix))*normal); vec3 rv=reflect(zi,wn); float fr=.07+.75*pow(1.-max(dot(-zi,wn),0.),4.); vec3 he=mix(uMistKleur,uTop,clamp(rv.y*1.4+.15,0.,1.)); if(rv.y<-.02) he*=.35; outgoingLight+=(he*fr*.8+uZonKleur*pow(max(dot(rv,uZon),0.),90.)*2.*(1.-uNacht))*gg; } }` });
  // steen: vlekken, regenstrepen en een donkere, groenige voet, doorlopend over de panden heen
  const vuil = { vPars: 'varying vec3 vWp;', vPlek: 'vWp=position;', fKleur: `{ float l0=dot(diffuseColor.rgb,vec3(.3,.59,.11)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l0)*vec3(1.05,1.,.93),.16); vec3 kalk=vec3(.46,.42,.35)*gVuil; diffuseColor.rgb=mix(diffuseColor.rgb,max(kalk,diffuseColor.rgb*.9),gVoeg*.62); }`, fPars: `varying vec3 vWp; float gVoeg,gVuil; float hs(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float vr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }`,
    fKaart: `#include <map_fragment>
      gVoeg=smoothstep(.6,.8,dot(diffuseColor.rgb,vec3(.333))); gVuil=1.; { vec2 q=vec2(vWp.x*.8+vWp.z,vWp.y); float n1=vr(q*.3)*.6+vr(q*1.1+7.)*.4, n2=vr(vec2(q.x*2.3,q.y*.13)); float sm=mix(.7,1.2,n1)*mix(.86,1.07,n2); diffuseColor.rgb*=sm; gVuil=sm; float vt=smoothstep(1.5,.0,vWp.y-n1*.8+.2); diffuseColor.rgb*=mix(vec3(1.),vec3(.52,.55,.42),vt*.8); gVuil*=mix(1.,.5,vt); }` };
  const M = { deel: gevelMat, muur: lam({ map: bs.kleur, normalMap: bs.relief, normalScale: nm(.8) }, { sleutel: 'steen', ...vuil }), zand: lam({ map: za.kleur, normalMap: za.relief, normalScale: nm(1) }, { sleutel: 'zandsteen', ...vuil, fKleur: '', fKaart: vuil.fKaart.replace('mix(.7,1.2,n1)', 'mix(.86,1.1,n1)') }), dak: lam({ map: dp.kleur, normalMap: dp.relief, normalScale: nm(1.3) }), lei: lam({ map: le.kleur, normalMap: le.relief }), hout: lam({ map: kr }), bord: lam({ map: borden(), side: THREE.DoubleSide }) };
  const zet = b => { for (const k in b) if (!b[k].leeg) { const m = new THREE.Mesh(b[k].geometrie(k === 'deel'), M[k]); m.castShadow = k !== 'bord'; m.receiveShadow = true; scene.add(m); driehoeken += b[k].p.length / 9; } };
  await meld('Huizen bouwen', 42); const { groepen, info } = bouwBlokken(); for (const g of groepen) zet(g.b);
  await meld('Martinitoren metselen', 58); const mon = bouwMonumenten(info); zet(mon.b); maakRaster([...info.bezet, ...info.muur, ...mon.bots]);
  await meld('Markt opzetten', 70); info.kerkhof = opKerkhof; const lv = maakLeven(scene, bezet, S.beeld !== 'vlot'); vulLeven(lv, scene, bezet, info, S.beeld !== 'vlot'); zet({ hout: lv.kraamBak }); maakRaster(lv.bots);
  await meld('Straten leggen', 82); maakGrond(info, mon, lv.bots); prentTex = await maakPrent(); L = maakLucht(scene, mooi); L.leven = lv; L.info = info;
  // eigen paard en figuur
  eigenMat = loperMateriaal(); paard = figuren(paardGeo('#4a2c18'), eigenMat, 1); ruiter = figuren(lv.volk[0].m.geometry, eigenMat, 1); ruiter.setColorAt(0, new THREE.Color('#3b4a42')); scene.add(paard, ruiter); paard.visible = ruiter.visible = false;
  // lantaarns
  lantaarnPlek = info.lantaarn; lampKap = new THREE.InstancedMesh(new THREE.CylinderGeometry(.11, .08, .26, 6), new THREE.MeshBasicMaterial({ color: '#332a1c' }), lantaarnPlek.length); const o = new THREE.Matrix4(); lantaarnPlek.forEach((p, i) => lampKap.setMatrixAt(i, o.makeTranslation(...p))); scene.add(lampKap);
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(lantaarnPlek.flat(), 3)); halo = new THREE.Points(hg, new THREE.PointsMaterial({ map: rook(), color: '#ff9c3c', size: 5, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); halo.renderOrder = 22; scene.add(halo);
  for (let i = 0; i < 3; i++) { const p = new THREE.PointLight('#ff9a44', 0, 19, 1.6); scene.add(p); lampen.push(p); }
  S.info = info; await meld('Licht aansteken', 94); maat(); zetBeeld(S.beeld); zetTijd(); renderer.compile(scene, cam);
}

// ---------- licht en beeld ----------
const stand = {}; let licht = { nacht: 0, dag: 1 };
function zetTijd(snel = true) { stand.stap = snel ? 1 : .02; licht = zetLicht(L, S.uur, S.weer, stand); const a = U.uAvond.value; gevelMat.emissiveIntensity = a * a * 1.9; lampKap.material.color.set('#332a1c').lerp(new THREE.Color(3, 1.5, .5), a); halo.material.opacity = a * .75; renderer.toneMappingExposure = meng(.62, 1.25, licht.nacht); schaduwOud = null; const u = Math.floor(S.uur), m = Math.round((S.uur - u) * 60); $('tijdtekst').textContent = `${u}:${String(m).padStart(2, '0')}`; }
function maat() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
function zetBeeld(b) { S.beeld = b; bewaar('beeld', b); maxDpr = Math.min(devicePixelRatio || 1, b === 'mooi' ? 2 : b === 'vlot' ? .8 : 1.5); dpr = maxDpr; plafond = maxDpr; const s = b === 'mooi' ? 4096 : b === 'vlot' ? 1024 : 2048; if (L.zon.shadow.mapSize.x !== s) { L.zon.shadow.mapSize.set(s, s); L.zon.shadow.map?.dispose(); L.zon.shadow.map = null; } const O = b === 'vlot' ? 3 : b === 'mooi' ? 5 : 4; if (L.koepel.material.defines.OCT !== O) { L.koepel.material.defines.OCT = O; L.koepel.material.needsUpdate = true; } schaduwOud = null; maat(); }
let schaduwOud = null, beeldNr = 0; const sr = new THREE.Vector3(), su = new THREE.Vector3(), mp = new THREE.Vector3();
function schaduw() {
  const hoog = cam.position.y, R = klem(48 + hoog * 1.7, 52, 340), d = U.uZon.value; cam.getWorldDirection(mp); const vooruit = Math.min(R * .55, hoog > 12 ? R : R * .55); mp.set(cam.position.x + mp.x * vooruit, 0, cam.position.z + mp.z * vooruit);
  const Rk = Math.round(R / 12) * 12, stapje = (2 * Rk) / L.zon.shadow.mapSize.x; sr.set(d.z, 0, -d.x).normalize(); su.crossVectors(d, sr); const a = Math.round(mp.dot(sr) / stapje) * stapje, b = Math.round(mp.dot(su) / stapje) * stapje, c = mp.dot(d); mp.set(0, 0, 0).addScaledVector(sr, a).addScaledVector(su, b).addScaledVector(d, c);
  const sl = Rk + '|' + Math.round(a / 6) + '|' + Math.round(b / 6), vaak = S.beeld === 'mooi' ? 1 : 3; if (sl === schaduwOud && beeldNr % vaak) return; schaduwOud = sl;
  L.zon.target.position.copy(mp); L.zon.position.copy(mp).addScaledVector(d, 420); const s = L.zon.shadow.camera; if (s.right !== Rk) { s.left = s.bottom = -Rk; s.right = s.top = Rk; s.near = 5; s.far = 900; s.updateProjectionMatrix(); } L.zon.shadow.normalBias = Rk * .0022; renderer.shadowMap.needsUpdate = true;
}
let plafond = 1, som = 0, tel = 0, fps = '…', goed = 0;
function pasAan(dt) { som += dt; if (++tel < 45) return; const g = som / tel; som = tel = 0; fps = Math.round(1 / g); if (S.beeld === 'mooi' || document.hidden) return; if (g > .0215 && dpr > .55) { plafond = dpr * .97; dpr = Math.max(.55, dpr * klem(Math.sqrt(.0175 / g), .78, .95)); goed = 0; maat(); } else if (g < .0178 && dpr < plafond - .02 && ++goed > 5) { dpr = Math.min(plafond, dpr * 1.06); goed = 0; maat(); } }

// ---------- besturing ----------
const T = new Set(), kijk = { dx: 0, dy: 0 }, stok = { x: 0, y: 0 }; let slot = false, sleep = null;
const NAAM = { loop: 'Te voet', paard: 'Te paard', vlieg: 'Vliegen' };
function zetModus(m) {
  const oud = S.modus; S.modus = m; document.body.dataset.modus = m; $('titel').hidden = true; $('scherm').hidden = false; for (const b of document.querySelectorAll('[data-m]')) b.setAttribute('aria-pressed', b.dataset.m === m);
  if (m === 'vlieg') { if (oud === 'titel') { Object.assign(speler, { x: -70, z: 150, y: 62, h: .32, k: -.3 }); } else if (speler.y < 8) { speler.y += 14; speler.k = -.2; } }
  else { if (oud === 'titel') Object.assign(speler, { x: START[0], z: START[1], h: START[2], k: .12 }); if ((oud === 'vlieg' && KAART.blokken.some(b => binnen(b.p, speler.x, speler.z))) || !inProef(speler.x, speler.z, 6) || !vrij(speler.x, speler.z, m === 'paard' ? .8 : .4)) [speler.x, speler.z] = dichtbij(speler.x, speler.z); speler.y = 0; if (oud === 'vlieg') speler.k = .05; if (m === 'paard') speler.k = -.1; }
  hint(m === 'vlieg' ? 'W A S D vliegen, E omhoog, Q omlaag, muiswiel voor de snelheid' : m === 'paard' ? 'W A S D rijden, Shift voor galop, V van buitenaf' : 'W A S D lopen, Shift rennen, V van buitenaf'); som = tel = 0;
}
const START = [52, 13, .12];
const vrij = (x, z, R) => { for (let a = 0; a < 8; a++) if (bezet(x + Math.cos(a * .7854) * R, z + Math.sin(a * .7854) * R)) return false; return !bezet(x, z); };
function dichtbij(x, z) { let b = null, m = 1e9; for (const s of KAART.straten) for (let i = 0; i < s.p.length - 1; i++) for (let t = 0; t <= 1; t += .1) { const q = [meng(s.p[i][0], s.p[i + 1][0], t), meng(s.p[i][1], s.p[i + 1][1], t)], d = Math.hypot(q[0] - x, q[1] - z); if (d < m && inProef(...q, 6) && vrij(...q, .9)) { m = d; b = q; } } return b || [0, 0]; }
let hintT; function hint(t, d = 6000) { if (raak) t = t.replace(/^W A S D [^,]*, ?/, '').replace(/^./, c => c.toUpperCase()); const h = $('hint'); h.textContent = t; h.classList.add('aan'); clearTimeout(hintT); hintT = setTimeout(() => h.classList.remove('aan'), d); }
addEventListener('keydown', e => { if (e.target.matches?.('select,input') && e.code !== 'Escape') return; if (S.modus === 'titel') return; T.add(e.code); const k = e.code;
  if (/^(Arrow|Space)/.test(k)) e.preventDefault(); if (e.repeat && !/Bracket|Comma|Period/.test(k)) return;
  if (k === 'Digit1') zetModus('loop'); else if (k === 'Digit2') zetModus('paard'); else if (k === 'Digit3') zetModus('vlieg'); else if (k === 'KeyV') S.derde = !S.derde; else if (k === 'KeyM') groteKaart(); else if (k === 'KeyR') { const w = Object.keys(WEER); kiesWeer(w[(w.indexOf(S.weer) + 1) % 4]); } else if (k === 'Comma' || k === 'Period') { tijdNaar(S.uur + (k === 'Period' ? .25 : -.25)); } });
addEventListener('keyup', e => T.delete(e.code)); addEventListener('blur', () => T.clear());
function pakMuis() { if (raak || !doek.requestPointerLock) return; try { const p = doek.requestPointerLock(); p?.catch?.(() => { }); } catch { } }
document.addEventListener('pointerlockchange', () => { slot = document.pointerLockElement === doek; document.body.classList.toggle('slot', slot); });
document.addEventListener('mousemove', e => { if (slot) { kijk.dx += e.movementX; kijk.dy += e.movementY; } });
const vingers = new Map();
doek.addEventListener('pointerdown', e => { if (S.modus === 'titel') return; startGeluid(); if (e.pointerType === 'mouse') { sleep = [e.clientX, e.clientY]; pakMuis(); } else { vingers.set(e.pointerId, { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, loop: e.clientX < innerWidth * .45 }); doek.setPointerCapture(e.pointerId); } });
doek.addEventListener('pointermove', e => { const v = vingers.get(e.pointerId); if (v) { if (v.loop) { stok.x = klem((e.clientX - v.x0) / 55, -1, 1); stok.y = klem((e.clientY - v.y0) / 55, -1, 1); } else { kijk.dx += (e.clientX - v.x) * 2.2; kijk.dy += (e.clientY - v.y) * 2.2; } v.x = e.clientX; v.y = e.clientY; } else if (sleep && !slot) { kijk.dx += (e.clientX - sleep[0]) * 1.6; kijk.dy += (e.clientY - sleep[1]) * 1.6; sleep = [e.clientX, e.clientY]; } });
const los = e => { if (vingers.get(e.pointerId)?.loop) stok.x = stok.y = 0; vingers.delete(e.pointerId); sleep = null; }; doek.addEventListener('pointerup', los); doek.addEventListener('pointercancel', los);
doek.addEventListener('wheel', e => { e.preventDefault(); if (S.modus === 'vlieg') { S.snelheid = klem(S.snelheid * Math.exp(-e.deltaY * .0012), 3, 120); hint(`Vliegsnelheid ${Math.round(S.snelheid * 3.6)} km/u`, 1200); } }, { passive: false });

let randMeld = 0, stapT = 0;
function beweeg(dt, t) {
  const g = .0021; speler.h -= kijk.dx * g; speler.k = klem(speler.k - kijk.dy * g, -1.5, 1.5); kijk.dx = kijk.dy = 0; const draai = (T.has('ArrowLeft') ? 1 : 0) - (T.has('ArrowRight') ? 1 : 0); speler.h += draai * dt * 1.7;
  let vz = (T.has('KeyW') || T.has('ArrowUp') ? 1 : 0) - (T.has('KeyS') || T.has('ArrowDown') ? 1 : 0) - stok.y, vx = (T.has('KeyD') ? 1 : 0) - (T.has('KeyA') ? 1 : 0) + stok.x; const l = Math.hypot(vx, vz); if (l > 1) { vx /= l; vz /= l; } const hard = T.has('ShiftLeft') || T.has('ShiftRight') || (raak && l > .97 && S.modus !== 'loop'), si = Math.sin(speler.h), co = Math.cos(speler.h);
  if (S.modus === 'vlieg') { const v = S.snelheid * (hard ? 3 : 1), ck = Math.cos(speler.k), sk = Math.sin(speler.k), op = (T.has('KeyE') || T.has('Space') ? 1 : 0) - (T.has('KeyQ') || T.has('ControlLeft') ? 1 : 0), dx = (-si * ck * vz + co * vx) * v, dz = (-co * ck * vz - si * vx) * v, dy = (sk * vz + op * .8) * v, e = 1 - Math.exp(-dt * 4.5); speler.vx += (dx - speler.vx) * e; speler.vz += (dz - speler.vz) * e; speler.vy += (dy - speler.vy) * e; speler.x = klem(speler.x + speler.vx * dt, -1500, 1500); speler.z = klem(speler.z + speler.vz * dt, -1300, 1300); speler.y = klem(speler.y + speler.vy * dt, 1.2, 900); cam.position.set(speler.x, speler.y, speler.z); cam.rotation.set(speler.k, speler.h, 0); speler.gang = 0; return; }
  const te = S.modus === 'paard', top = te ? (hard ? 11 : 4.6) : hard ? 5.4 : 2.5, e = 1 - Math.exp(-dt * (te ? 2.2 : 9)), wx = (-si * vz + co * vx * (te ? .5 : 1)) * top, wz = (-co * vz - si * vx * (te ? .5 : 1)) * top; speler.vx += (wx - speler.vx) * e; speler.vz += (wz - speler.vz) * e;
  const R = te ? .75 : .36, nx = speler.x + speler.vx * dt, nz = speler.z + speler.vz * dt, mag = (x, z) => vrij(x, z, R) && inProef(x, z, 5); if (mag(nx, nz)) { speler.x = nx; speler.z = nz; } else if (mag(nx, speler.z)) { speler.x = nx; speler.vz *= .5; } else if (mag(speler.x, nz)) { speler.z = nz; speler.vx *= .5; } else { speler.vx *= .3; speler.vz *= .3; } if (!inProef(nx, nz, 5) && t - randMeld > 7) { randMeld = t; hint('Hier houdt het proefstuk op. Verderop ligt voorlopig alleen de oude kaart.', 5000); }
  const v = Math.hypot(speler.vx, speler.vz); speler.gang = meng(speler.gang, klem(v / (te ? 5 : 2.2)), 1 - Math.exp(-dt * 8)); const oud = speler.fase; speler.fase += dt * (te ? 3 + v * 1.05 : 2 + v * 2.1) * (v > .15 ? 1 : 0); if (Math.floor(oud / Math.PI * (te ? 2 : 1)) !== Math.floor(speler.fase / Math.PI * (te ? 2 : 1))) stap(te, klem(v / 4, .35, 1));
  const bob = Math.abs(Math.sin(speler.fase)) * speler.gang * (te ? .045 + v * .009 : .035), oog = (te ? 2.66 : 1.66) + bob, rol = Math.sin(speler.fase) * speler.gang * (te ? .006 : .0025);
  if (S.derde) { const A = te ? 6 : 3.6, bx = si, bz = co, ck = Math.cos(speler.k), y = oog + .35 - Math.sin(speler.k) * A * .8; let d = .4; while (d < A && (Math.max(.5, y) > 9 || !bezet(speler.x + bx * d * ck, speler.z + bz * d * ck))) d += .2; const zij = te ? 2.1 * klem(d / A) : .5 * klem(d / A), vrijZij = !bezet(speler.x + bx * d + co * zij, speler.z + bz * d - si * zij) ? zij : 0; cam.position.set(speler.x + bx * d * ck * .92 + co * vrijZij, Math.max(.5, y), speler.z + bz * d * ck * .92 - si * vrijZij); cam.rotation.set(speler.k * .9 - .1, speler.h + Math.atan2(vrijZij, d + 5), 0); } else { cam.position.set(speler.x + si * (te ? .42 : 0), oog, speler.z + co * (te ? .42 : 0)); cam.rotation.set(speler.k + (te ? Math.sin(speler.fase + .6) * .006 * v * .3 : 0), speler.h, rol); }
}
const O3 = new THREE.Object3D();
function toonZelf() { const te = S.modus === 'paard', los = S.modus === 'loop'; paard.visible = te; ruiter.visible = (te || los) && S.derde; if (!te && !los) return; for (const m of [paard, ruiter]) { const a = m.geometry.attributes.gang; a.setXYZ(0, speler.fase, 0, m === ruiter && te ? 0 : speler.gang * (te ? 1.1 : 1)); a.needsUpdate = true; } O3.rotation.set(0, speler.h + Math.PI, 0); O3.position.set(speler.x, 0, speler.z); O3.updateMatrix(); paard.setMatrixAt(0, O3.matrix); paard.instanceMatrix.needsUpdate = true; if (te) O3.position.set(speler.x + Math.sin(speler.h) * .1, .66 + Math.abs(Math.sin(speler.fase)) * .05 * speler.gang, speler.z + Math.cos(speler.h) * .1); O3.updateMatrix(); ruiter.setMatrixAt(0, O3.matrix); ruiter.instanceMatrix.needsUpdate = true; }

// ---------- kaartje, straatnamen, bordjes ----------
const macht = (M, x, z) => { const v = [1, x, z, x * x, x * z, z * z, x * x * x, x * x * z, x * z * z, z * z * z]; return [0, 1].map(j => v.reduce((s, q, i) => s + q * M[i][j], 0)); }, naarPrent = (x, z) => macht(KAART.naarprent, klem(x / 400, -1, 1), klem(z / 400, -1, 1)), naarWereld = (px, py) => macht(KAART.naarwereld, (px - 1545) / 300, (py - 880) / 300);
let groot = false; const kaartje = $('kaartje'), kx = kaartje.getContext('2d');
function groteKaart(f = !groot) { groot = f; $('kaartvak').classList.toggle('groot', groot); $('kaartknop').textContent = groot ? 'Kaart sluiten' : 'Kaart'; if (groot && slot) document.exitPointerLock(); tekenKaart(); }
function tekenKaart() { const c = kaartje, B = c.clientWidth, H = c.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (c.width !== B * d || c.height !== H * d) { c.width = B * d; c.height = H * d; } const im = prentTex?.image; if (!im) return; const f = im.width / 2576, [px, py] = naarPrent(speler.x, speler.z), n = 6, [qx, qy] = naarPrent(speler.x - Math.sin(speler.h) * n, speler.z - Math.cos(speler.h) * n); const s = groot ? Math.min(B, H) / 600 : B / 190, mx = groot ? 1541 : px, my = groot ? 878 : py; kx.setTransform(d, 0, 0, d, 0, 0); kx.fillStyle = '#bcd6c6'; kx.fillRect(0, 0, B, H); kx.drawImage(im, B / 2 - mx * s, H / 2 - my * s, 2576 * s, 2055 * s); kaartje._ = { s, mx, my, B, H };
  const a = Math.atan2(qy - py, qx - px); kx.translate(B / 2 + (px - mx) * s, H / 2 + (py - my) * s); kx.rotate(a); kx.fillStyle = 'rgba(20,46,42,.28)'; kx.beginPath(); kx.moveTo(0, 0); kx.arc(0, 0, groot ? 60 : 44, -.55, .55); kx.fill(); kx.fillStyle = '#17403b'; kx.strokeStyle = '#fff8e4'; kx.lineWidth = 2; kx.beginPath(); kx.moveTo(12, 0); kx.lineTo(-8, 7.5); kx.lineTo(-4, 0); kx.lineTo(-8, -7.5); kx.closePath(); kx.fill(); kx.stroke(); }
kaartje.addEventListener('click', e => { if (!groot) return groteKaart(true); const r = kaartje.getBoundingClientRect(), k = kaartje._, [x, z] = naarWereld((e.clientX - r.left - k.B / 2) / k.s + k.mx, (e.clientY - r.top - k.H / 2) / k.s + k.my); if (!inProef(x, z)) return hint('Kies een plek binnen het proefstuk.', 2500); [speler.x, speler.z] = S.modus === 'vlieg' ? [x, z] : dichtbij(x, z); speler.vx = speler.vz = 0; groteKaart(false); });
const BORD = [['Martinitoren', KAART.pt.toren, 99], ['Raadhuis', [KAART.pt.raadNW[0] + 6, KAART.pt.raadNW[1] + 12], 24], ['Wijnhuis', [KAART.pt.raadNO[0] - 1, KAART.pt.raadNO[1] + 10], 38], ['Provincie Collecthuis', [KAART.pt.goudNO[0] - 1, KAART.pt.goudNO[1] + 10], 21], ['Hoofdwacht', [KAART.pt.wachtZW[0] + 3, KAART.pt.wachtZW[1] - 6], 14], ['Prinsenhof', KAART.pt.kapel, 30], ['Jacobijnerkerk', [(KAART.pt.jac0[0] + KAART.pt.jac1[0]) / 2, (KAART.pt.jac0[1] + KAART.pt.jac1[1]) / 2], 32], ['Poelepoort', KAART.pt.poort, 25], ['Martinikerk', KAART.pt.kerk1, 36]];
$('borden').innerHTML = BORD.map(b => `<span>${b[0]}</span>`).join(''); const bordEl = [...$('borden').children], pv = new THREE.Vector3(); let straatNu = '', straatT;
function borden2() { const vl = S.modus === 'vlieg'; $('borden').hidden = !vl; if (vl) BORD.forEach((b, i) => { pv.set(b[1][0], b[2] + 3, b[1][1]); const d = pv.distanceTo(cam.position); pv.project(cam); const z = pv.z < 1 && d > 40 && d < 620; bordEl[i].style.opacity = z ? klem((620 - d) / 150) : 0; if (z) bordEl[i].style.transform = `translate(${(pv.x * .5 + .5) * innerWidth}px,${(-pv.y * .5 + .5) * innerHeight}px) translate(-50%,-100%)`; }); }
function straatnaam() { let n = null, m = S.modus === 'vlieg' ? (speler.y < 40 ? 11 : 0) : 9; for (const s of KAART.straten) { if (!s.oud) continue; const br = s.oud === 'Brede Merckt' ? 3.2 : 1; for (let i = 0; i < s.p.length - 1; i++) { const a = s.p[i], b = s.p[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = klem(((speler.x - a[0]) * dx + (speler.z - a[1]) * dz) / (dx * dx + dz * dz)), d = Math.hypot(speler.x - a[0] - dx * t, speler.z - a[1] - dz * t) / br; if (d < m) { m = d; n = s; } } } if (!n && S.modus !== 'vlieg' && opKerkhof(speler.x, speler.z)) n = KAART.straten.find(s => s.nu === 'Martinikerkhof'); const k = n ? n.oud : ''; if (k !== straatNu) { straatNu = k; const e = $('straat'); e.classList.toggle('aan', !!n); clearTimeout(straatT); straatT = setTimeout(() => e.classList.remove('aan'), 6000); if (n) { e.firstElementChild.textContent = n.oud; e.lastElementChild.textContent = n.nu && n.nu !== n.oud ? 'nu ' + n.nu : ''; } } }

// ---------- bediening ----------
const kiesWeer = w => { S.weer = w; for (const b of document.querySelectorAll('[data-w]')) b.setAttribute('aria-pressed', b.dataset.w === w); }, tijdNaar = u => { const o = Math.floor(S.uur); S.uur = (u + 24) % 24; $('tijd').value = S.uur; zetTijd(true); if (Math.floor(S.uur) !== o && performance.now() - klokT > 2500) { klokT = performance.now(); klok(1, afstandToren()); } }; let klokT = 0; const afstandToren = () => Math.hypot(speler.x - KAART.pt.toren[0], speler.z - KAART.pt.toren[1], speler.y - 60);
for (const b of document.querySelectorAll('[data-m]')) b.addEventListener('click', () => { startGeluid(); zetModus(b.dataset.m); b.blur(); if (b.closest('#titel')) { setTimeout(() => klok(3, 60), 1500); doek.focus(); } }); for (const b of document.querySelectorAll('[data-w]')) b.addEventListener('click', () => { kiesWeer(b.dataset.w); b.blur(); });
$('tijd').addEventListener('input', e => tijdNaar(+e.target.value)); $('beeld').value = S.beeld; $('beeld').addEventListener('change', e => { zetBeeld(e.target.value); e.target.blur(); }); $('klank').addEventListener('click', e => { startGeluid(); zetGeluid(!geluid.aan); e.target.setAttribute('aria-pressed', geluid.aan); e.target.textContent = geluid.aan ? 'Geluid aan' : 'Geluid uit'; e.target.blur(); }); $('kaartknop').addEventListener('click', e => { groteKaart(); e.target.blur(); });
$('meer').addEventListener('click', e => { const o = $('paneel').classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', o); }); addEventListener('resize', maat);

// ---------- lus ----------
let vorig = 0, t0 = 0, hudT = 0, weerT = 0;
function lus(ms) {
  requestAnimationFrame(lus); const t = ms / 1000, dt = Math.min(.05, t - vorig || .016), echt = t - vorig; vorig = t; U.uT.value = t; beeldNr++; if (S.vast) { renderer.info.reset(); return; }
  if (S.modus === 'titel') { const a = t * .035 + 2.35, R = 150; cam.position.set(Math.cos(a) * R + 10, 52 + Math.sin(t * .11) * 6, Math.sin(a) * R - 20); cam.lookAt(16, 24, -26); } else beweeg(dt, t); toonZelf(); teken(dt, t); if (echt < .5) pasAan(echt);
}
function teken(dt, t) {
  const nabij = cam.position.y > 25 ? 1.5 : .15; if (cam.near !== nabij) { cam.near = nabij; cam.updateProjectionMatrix(); } // van hoog scherper dieptebeeld, anders schemert de prent door de grond
  L.leven.stap(dt, cam); if (Math.abs((stand.wolk ?? 0) - WEER[S.weer].wolk) + Math.abs((stand.nat ?? 0) - WEER[S.weer].nat) > .004) { zetTijd(false); }
  const a = U.uAvond.value; if (a > .05) { const d = lantaarnPlek.map((p, i) => [i, (p[0] - cam.position.x) ** 2 + (p[1] - cam.position.y) ** 2 + (p[2] - cam.position.z) ** 2]).sort((q, w) => q[1] - w[1]); lampen.forEach((l, i) => { const p = lantaarnPlek[d[i]?.[0]]; if (p) l.position.set(p[0], p[1] - .1, p[2]); l.intensity = a * a * (15 + Math.sin(t * 9 + i * 3) * 1.3) * klem(2 - d[i][1] / 900); }); } else lampen.forEach(l => l.intensity = 0);
  schaduw(); renderer.info.reset(); renderer.render(scene, cam); if (S.modus === 'titel') return; borden2();
  if (t - hudT > .12) { hudT = t; tekenKaart(); straatnaam(); $('meter').textContent = `${VERSIE} · ${fps} beelden/s · ${Math.round(dpr * 100)}% · ${renderer.info.render.calls} tekenbeurten · x ${speler.x.toFixed(0)} z ${speler.z.toFixed(0)}`; const druk = klem(1.15 - Math.hypot(speler.x, speler.z) / 130) * (S.uur > 6.5 && S.uur < 20 ? 1 : .15); omgeving(S.modus === 'vlieg' ? speler.y : 0, druk, stand.wind, stand.nat, 1); }
}
window.GRO = { telling: () => { const r = []; scene.traverse(m => { if (m.isMesh) { const g = m.geometry, n = (g.index ? g.index.count : g.attributes.position.count) / 3 * (m.count ?? g.instanceCount ?? 1); r.push([Math.round(n), m.count ?? 0, m.castShadow, m.material.customProgramCacheKey?.()]); } }); return r.sort((a, b) => b[0] - a[0]).slice(0, 14); }, S, speler, cam, scene, renderer, U, zetModus, zetTijd, kiesWeer, teken, tijdNaar, bezet, get L() { return L; }, get driehoeken() { return driehoeken; } };
try { await bouw(); kiesWeer(S.weer); await meld('', 100); document.body.classList.add('klaar'); for (const b of document.querySelectorAll('#titel [data-m]')) b.disabled = false; requestAnimationFrame(lus); }
catch (e) { console.error(e); $('stand').textContent = 'De stad kon niet worden opgebouwd. Probeer het in Chrome, Edge of Firefox op een computer. (' + e.message + ')'; }
