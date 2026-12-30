// Alles wat leeft: marktkramen, mensen, paarden, bomen, rook, vogels en regen.
import * as THREE from 'three';
import { KAART } from './kaart.js';
import { toeval, kader, kaderHoek, Bak, rgb, tint, voegSamen, romp, binnen } from './hulp.js';
import { sfeer, U } from './lucht.js';
import { blad, rook } from './verf.js';

const GLAD = [[.3, .3], [.31, .3], [.31, .31], [.3, .31]], HOUT = rgb('#5b452f'), DH = rgb('#3a2b1e'), O = new THREE.Object3D(), KL = new THREE.Color();
const plaats = (g, k, x, y, z, rx = 0, ry = 0, rz = 0, extra = {}) => { g.rotateX(rx).rotateZ(rz).rotateY(ry).translate(x, y, z); return { g, k, ...extra }; };
const cil = (r1, r0, h, n = 8) => new THREE.CylinderGeometry(r1, r0, h, n), bol = (r, a = 10, b = 7) => new THREE.SphereGeometry(r, a, b);

function manGeo() {
  const huid = rgb('#c99a78'), wit = rgb('#e6dfcf'), zwart = rgb('#1b1917'), kous = rgb('#8f8877'), d = [];
  for (const s of [-1, 1]) { const poot = [.88, 0, s > 0 ? 0 : Math.PI, .55]; d.push(plaats(cil(.115, .1, .42), zwart, s * .1, .7, 0, 0, 0, 0, { poot, stof: 0 }), plaats(cil(.065, .05, .44, 7), kous, s * .1, .3, 0, 0, 0, 0, { poot }), plaats(new THREE.BoxGeometry(.1, .08, .26), zwart, s * .1, .05, .05, 0, 0, 0, { poot }));
    d.push(plaats(cil(.06, .05, .58, 7), [1, 1, 1], s * .25, 1.12, 0, 0, 0, s * .12, { poot: [1.4, 0, s > 0 ? Math.PI : 0, .5], stof: 1 }), plaats(bol(.05, 6, 5), huid, s * .285, .82, .02, 0, 0, 0, { poot: [1.4, 0, s > 0 ? Math.PI : 0, .5] })); }
  d.push({ g: romp([[.82, 0, .2, .16], [.95, 0, .19, .15], [1.15, .01, .2, .15], [1.35, 0, .215, .14], [1.45, 0, .12, .09]], 10), k: [1, 1, 1], stof: 1 });
  d.push({ g: romp([[.7, -.1, .31, .13], [1.05, -.08, .27, .13], [1.38, -.05, .22, .12], [1.46, -.02, .12, .1]], 10), k: [.5, .5, .5], stof: 1 });
  d.push(plaats(cil(.1, .21, .07, 12), wit, 0, 1.45, .01), plaats(bol(.105), huid, 0, 1.6, .015), plaats(bol(.115, 9, 6), rgb('#3c2a1b'), 0, 1.6, -.02), plaats(cil(.24, .25, .02, 14), zwart, 0, 1.68, 0, .06), plaats(cil(.1, .125, .17, 10), zwart, 0, 1.76, -.01));
  return voegSamen(d);
}
function vrouwGeo() {
  const huid = rgb('#cfa283'), wit = rgb('#e9e2d2'), d = [];
  d.push({ g: romp([[.02, 0, .36, .34], [.3, 0, .33, .31], [.65, 0, .27, .25], [.92, 0, .19, .16], [1, 0, .155, .13]], 14), k: [1, 1, 1], stof: 1 }, { g: romp([[.98, 0, .155, .13], [1.15, .01, .17, .14], [1.32, 0, .19, .13], [1.42, 0, .1, .08]], 10), k: [.62, .62, .62], stof: 1 });
  d.push({ g: romp([[.14, .13, .22, .235], [.6, .09, .17, .185], [.98, .03, .12, .12]], 10), k: wit });
  for (const s of [-1, 1]) d.push(plaats(cil(.055, .05, .38, 7), [.62, .62, .62], s * .21, 1.18, .05, -.35, 0, s * .1, { stof: 1 }), plaats(cil(.045, .04, .28, 6), huid, s * .13, 1.02, .19, 1.3, 0, 0));
  d.push(plaats(cil(.09, .22, .1, 12), wit, 0, 1.39, .01), plaats(bol(.1), huid, 0, 1.53, .02), plaats(bol(.125, 10, 7), wit, 0, 1.55, -.025));
  d.push(plaats(cil(.17, .13, .16, 9), rgb('#8a6a3c'), .02, .96, .3)); return voegSamen(d);
}
export function paardGeo(vacht = '#5a3820') {
  const k = rgb(vacht), man = tint(k, .28), d = [];
  d.push({ g: romp([[1.24, -.86, .05, .07], [1.24, -.78, .2, .22], [1.22, -.55, .29, .31], [1.15, -.15, .3, .33], [1.14, .25, .28, .34], [1.2, .52, .23, .33], [1.24, .7, .1, .18]], 14), k });
  d.push({ g: romp([[1.16, .46, .17, .3], [1.45, .66, .125, .23], [1.72, .84, .1, .175], [1.92, .97, .085, .14], [1.98, 1.02, .05, .08]], 10), k }, { g: romp([[2.03, .92, .06, .08], [1.96, 1.04, .1, .14], [1.8, 1.2, .085, .12], [1.62, 1.36, .06, .085], [1.53, 1.44, .055, .065], [1.5, 1.47, .03, .03]], 10), k });
  for (const s of [-1, 1]) d.push(plaats(new THREE.ConeGeometry(.04, .17, 6), k, s * .06, 2.13, .95, -.1), plaats(bol(.018, 6, 5), rgb('#0b0907'), s * .092, 1.87, 1.13));
  d.push({ g: romp([[1.42, .4, .03, .1], [1.72, .62, .035, .13], [1.98, .8, .035, .12], [2.14, .93, .03, .06], [2.08, 1.04, .03, .05]], 6), k: man }, { g: romp([[1.36, -.84, .04, .05], [1.2, -.98, .07, .06], [.85, -1.04, .08, .07], [.5, -1.02, .03, .03]], 7), k: man });
  for (const [x, z, f] of [[-.16, .5, 0], [.16, .5, Math.PI], [-.17, -.62, Math.PI * .85], [.17, -.62, -.15 * Math.PI]]) { const poot = [1.05, z, f, .5]; d.push(plaats(cil(z < 0 ? .13 : .1, .062, .55, 8), k, x, .82, z, 0, 0, 0, { poot }), plaats(cil(.05, .042, .48, 7), tint(k, .55), x, .33, z, 0, 0, 0, { poot }), plaats(cil(.055, .075, .1, 8), rgb('#17120e'), x, .05, z + .02, 0, 0, 0, { poot })); }
  const leer = rgb('#2a1a10'), zadel = rgb('#6b2f1d'); d.push({ g: romp([[1.45, -.38, .12, .05], [1.49, -.2, .2, .07], [1.46, .05, .22, .06], [1.52, .2, .12, .05]], 10), k: zadel }); d.push(plaats(new THREE.TorusGeometry(.33, .018, 5, 20), leer, 0, 1.15, .12, 0, 0, 0)); // hoofdstel en teugels
  d.push(plaats(new THREE.TorusGeometry(.105, .012, 5, 14), leer, 0, 1.68, 1.31, .75)); d.push(plaats(new THREE.TorusGeometry(.13, .012, 5, 14), leer, 0, 1.92, 1.07, .5));
  for (const s of [-1, 1]) { const a = new THREE.Vector3(s * .09, 1.64, 1.33), b = new THREE.Vector3(s * .12, 1.6, .3), g = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, new THREE.Vector3(s * .2, 1.45, .85), b), 10, .011, 4); d.push({ g, k: leer }); }
  return voegSamen(d);
}
export function loperMateriaal() {
  return sfeer(new THREE.MeshLambertMaterial({ vertexColors: true }), { sleutel: 'loper', vPars: 'attribute vec4 poot; attribute float stof; attribute vec3 gang;', vPlek: `
    #ifdef USE_INSTANCING_COLOR
    vColor.xyz = color.xyz*mix(vec3(1.),instanceColor.xyz,stof);
    #endif
    { float a=poot.w*gang.z*sin(uT*gang.y+gang.x+poot.z), c=cos(a), s=sin(a); vec3 q=transformed-vec3(0.,poot.x,poot.y); transformed=vec3(q.x,c*q.y-s*q.z,s*q.y+c*q.z)+vec3(0.,poot.x,poot.y); transformed.y+=abs(sin(uT*gang.y+gang.x))*.035*gang.z; }` });
}
export function figuren(geo, mat, n) { const m = new THREE.InstancedMesh(geo.clone(), mat, n); m.geometry.setAttribute('gang', new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3)); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.setColorAt(0, KL.set('#fff')); return m; }

const STOF_MAN = ['#2a2622', '#3a2f26', '#4b3a26', '#2f3638', '#5a2a1e', '#39402c', '#1f1d1c', '#6a5537', '#33384a'], STOF_VROUW = ['#7a2f20', '#2f4a5a', '#5a4a2a', '#6f5a34', '#3c4a34', '#8a5a2a', '#443a4a', '#2a3a40', '#9a7a48'];

export function maakLeven(scene, bezet, mooi) {
  const r = toeval(1648), groep = new THREE.Group(); scene.add(groep); const mat = loperMateriaal(), bots = [], kraamPlek = [];
  // ---- marktkramen: op een raster, waar ruimte is ----
  const c = new Bak(), as = Math.atan2(KAART.pt.raadhoek[1] - KAART.pt.raad[1], KAART.pt.raadhoek[0] - KAART.pt.raad[0]) + Math.PI / 4, ax = Math.cos(as), az = Math.sin(as);
  const padAfstand = (x, z) => { let m = 1e9; for (const s of KAART.straten) for (let i = 0; i < s.p.length - 1; i++) { const a = s.p[i], b = s.p[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); m = Math.min(m, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return m; };
  const ruim = (x, z, R) => { for (let a = 0; a < 12; a++) for (const q of [.5, 1]) if (bezet(x + Math.cos(a * .524) * R * q, z + Math.sin(a * .524) * R * q)) return false; return !bezet(x, z); };
  const waar = [...KAART.pt.raad.map(() => 0)], fruit = [], tonnen = [], zakken = [], manden = [];
  const doeken = ['#b98a3c', '#d6cbb0', '#7a3324', '#c9b688', '#4a5a5c', '#a8662e', '#e0d6bd', '#5f6a3c'].map(rgb), waren = ['#8c2a1c', '#c98a24', '#6f7a2c', '#d8c48a', '#7a4a24', '#b85a1e'];
  const kraam = (x, z, h) => { const f = kaderHoek(x, z, h), k = r.kies(doeken), k2 = r.kans(.4) ? r.kies(doeken) : k, w = r.tussen(1.5, 2.1), F = f.richting; for (const u of [-w, w]) for (const v of [-1, 1]) c.doos(f, u - .05, u + .05, 0, v < 0 ? 2.35 : 2.75, v * 1.05 - .05, v * 1.05 + .05, HOUT);
    for (let i = 0; i < 8; i++) { const a = -w - .3 + (i * (2 * w + .6)) / 8, b = a + (2 * w + .6) / 8, q = i % 2 ? k : k2, zak = Math.sin((i + .5) / 8 * 3.14) * .16 + (i % 2) * .03; for (const n of [1, -1]) c.vlak([f(a, 2.3 - zak, -1.5), f(b, 2.3 - zak, -1.5), f(b, 2.86 - zak * .5, 1.2), f(a, 2.86 - zak * .5, 1.2)], GLAD, n > 0 ? q : tint(q, .55), [0, n, 0]); c.vlak([f(a, 2.3 - zak, -1.5), f(b, 2.3 - zak, -1.5), f(b, 2.04 - zak - (i % 2) * .06, -1.53), f(a, 2.04 - zak - (i % 2) * .06, -1.53)], GLAD, q, F(0, 0, -1)); }
    c.doos(f, -w, w, .78, .86, -.95, .15, tint(HOUT, 1.25), { onder: true }); c.vlak([f(-w, .1, -.96), f(w, .1, -.96), f(w, .84, -.97), f(-w, .84, -.97)], GLAD, tint(k2, .8), F(0, 0, -1)); const soort = r() * 3 | 0;
    for (let u = -w + .32; u < w - .2; u += .56) { if (soort === 0) { manden.push([f(u, .86, -.45), .22]); const kl = r.kies(waren); for (let i = 0; i < 6; i++) fruit.push([f(u + r.tussen(-.13, .13), 1.06 + (i > 4 ? .08 : 0), -.45 + r.tussen(-.13, .13)), r.tussen(.05, .075), kl]); } else if (soort === 1) { const kl = r.kies(['#d9a53e', '#c98f2e', '#e0b75a']); for (let i = 0; i < 3; i++) c.kolom(f, u + r.tussen(-.05, .05), -.55 + i * .3, .86, .98 + (i === 1 ? .1 : 0), .15, .15, 10, rgb(kl)); } else c.doos(f, u - .2, u + .2, .86, .86 + r.tussen(.08, .3), -.75, -.15, rgb(r.kies(['#2f4a5a', '#7a2f20', '#c9b98f', '#4a5a34', '#8a6a34']))); }
    for (let i = 0; i < 3; i++) r.kans(.55) && (r.kans(.5) ? tonnen : zakken).push([f(r.tussen(-w, w), 0, r.tussen(.6, 1.7)), r() * 6]); if (r.kans(.4)) manden.push([f(r.tussen(-w, w), 0, -1.35), .3]); bots.push([[-w, -1.1], [w, -1.1], [w, 1.1], [-w, 1.1]].map(q => { const g = f(q[0], 0, q[1]); return [g[0], g[2]]; })); kraamPlek.push([x, z, h]); };
  for (let i = -16; i <= 16; i++) for (let j = -14; j <= 14; j++) { const u = i * 5.4, v = j * 7.4, x = ax * u + az * v + (j % 2) * 1.5, z = az * u - ax * v; if (Math.hypot(x, z) > 96 || !ruim(x, z, 6.2) || padAfstand(x, z) < 3.9 || r.kans(.16)) continue; kraam(x, z, -as + (j % 2 ? 0 : Math.PI) + r.tussen(-.07, .07)); }
  // karren met hooi of tonnen
  const kar = (x, z, h, hooi) => { const f = kaderHoek(x, z, h); c.doos(f, -.8, .8, .75, .85, -1.5, 1.5, HOUT, { onder: true }); for (const u of [-.82, .74]) c.doos(f, u, u + .08, .85, 1.35, -1.5, 1.5, tint(HOUT, 1.2)); for (const u of [-.55, .5]) c.doos(f, u, u + .07, .75, .83, -3.6, -1.5, HOUT, { onder: true });
    for (const u of [-1, 1]) for (const q of [-.8, .8]) { for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, b = (i + 1) / 16 * 6.2832, p = (w, R, e) => f(u + e, .62 + Math.sin(w) * R, q + Math.cos(w) * R); for (const e of [-.04, .04]) c.vlak([p(a, .62, e), p(b, .62, e), p(b, .52, e), p(a, .52, e)], null, DH, f.richting(e, 0, 0)); c.vlak([p(a, .62, -.04), p(b, .62, -.04), p(b, .62, .04), p(a, .62, .04)], null, DH, f.richting(0, Math.sin(a), Math.cos(a))); if (i % 2) c.vlak([p(a, .54, 0), p(a + .1, .54, 0), p(a + 2, .07, 0), p(a, .07, 0)], null, HOUT, f.richting(u, 0, 0)); } }
    if (hooi) { for (let i = 0; i < 5; i++) c.kolom(f, r.tussen(-.2, .2), -1 + i * .5, .9, r.tussen(2, 2.5), .95, .35, 8, rgb(r.kies(['#a88a42', '#9a7c38', '#b5964c']))); } else for (let i = 0; i < 4; i++) tonnen.push([f(i % 2 ? .35 : -.35, .85, i < 2 ? -.7 : .4), 0]); bots.push([[-1, -1.6], [1, -1.6], [1, 1.6], [-1, 1.6]].map(q => { const g = f(q[0], 0, q[1]); return [g[0], g[2]]; })); return f; };
  const paardPlek = []; for (let n = 0, i = 0; i < 400 && n < 7; i++) { const a = r() * 6.3, d = r.tussen(12, 88), x = Math.cos(a) * d, z = Math.sin(a) * d; if (!ruim(x, z, 5) || padAfstand(x, z) < 3.4 || kraamPlek.some(k => Math.hypot(k[0] - x, k[1] - z) < 5.4) || paardPlek.some(k => Math.hypot(k[0] - x, k[2] - z) < 9)) continue; const h = r() * 6.3, f = kar(x, z, h, n % 2); if (n < 5) paardPlek.push([...f(0, 0, -3.3), h + Math.PI]); else paardPlek.push([x, -99, z, 0]); n++; }
  return Object.assign({ groep, mat, bots, kraamBak: c, paardPlek, kraamPlek, padAfstand, fruit, tonnen, zakken, manden, r }, {});
}

export function vulLeven(L, scene, bezet, info, mooi) {
  const { groep, mat, r } = L, simpel = (geo, n, m, sch = true) => { const q = new THREE.InstancedMesh(geo, m, n); q.castShadow = sch; q.receiveShadow = true; groep.add(q); return q; };
  const vlakM = o => sfeer(new THREE.MeshLambertMaterial(o));
  // spullen bij de kramen
  const zet = (m, i, p, s = 1, h = 0, sy = s) => { O.position.set(...p); O.rotation.set(0, h, 0); O.scale.set(s, sy, s); O.updateMatrix(); m.setMatrixAt(i, O.matrix); };
  const f = simpel(new THREE.IcosahedronGeometry(1, 0), L.fruit.length, vlakM({ color: '#fff' }), false); L.fruit.forEach((q, i) => { zet(f, i, q[0], q[1]); f.setColorAt(i, KL.set(q[2])); });
  const tonG = new THREE.LatheGeometry([[0, 0], [.25, 0], [.31, .2], [.33, .42], [.31, .64], [.25, .84], [.23, .8], [0, .8]].map(q => new THREE.Vector2(...q)), 14), t = simpel(tonG, L.tonnen.length, vlakM({ color: '#6a4a2c' })); L.tonnen.forEach((q, i) => zet(t, i, q[0], 1, q[1]));
  const zakG = romp([[0, 0, .27, .22], [.1, 0, .33, .27], [.36, .01, .32, .25], [.52, .03, .22, .17], [.6, .05, .07, .06], [.7, .07, .13, .05]], 9), z = simpel(zakG, L.zakken.length, vlakM({ color: '#8f7a55' })); L.zakken.forEach((q, i) => zet(z, i, q[0], 1, q[1]));
  const mandG = new THREE.LatheGeometry([[0, 0], [.75, 0], [1, .85], [.92, .85], [.8, .5], [0, .5]].map(q => new THREE.Vector2(...q)), 12), md = simpel(mandG, L.manden.length, vlakM({ color: '#8a6a3a' }), false); L.manden.forEach((q, i) => zet(md, i, q[0], q[1]));

  // ---- bomen ----
  const kerkhof = [], G = r; for (let i = 0; i < 900 && kerkhof.length < 58; i++) { const x = G.tussen(-60, 150), z2 = G.tussen(-235, -75); if (!info.kerkhof(x, z2) || L.padAfstand(x, z2) < 2.6 || kerkhof.some(q => Math.hypot(q[0][0] - x, q[0][2] - z2) < 8.5)) continue; kerkhof.push([[x, 0, z2], G.tussen(6.5, 10)]); }
  const bomen = [...kerkhof, ...info.boom], kruin = [], N = [], UV = [], q = new THREE.Quaternion(), v = new THREE.Vector3(), rb = toeval(77);
  const bollen = [[0, .74, 0, .27], [.2, .6, .05, .22], [-.19, .63, .1, .23], [.03, .58, -.21, .22], [-.05, .57, .22, .2], [.12, .86, -.08, .16], [-.12, .82, -.06, .18]];
  for (let i = 0; i < 126; i++) { const B = bollen[i % 7], n = new THREE.Vector3(rb() - .5, rb() - .5, rb() - .5).normalize(), d = B[3] * Math.pow(rb(), .4), s = rb.tussen(.085, .14), p = [B[0] + n.x * d, B[1] + n.y * d, B[2] + n.z * d]; q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(rb() - .5, rb() - .5, rb() - .5).multiplyScalar(1.6).add(n).normalize()); n.set(p[0] * 1.6 + n.x * .5, (p[1] - .62) * 2 + n.y * .5 + .2, p[2] * 1.6 + n.z * .5).normalize();
    const h = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (const j of [0, 1, 2, 0, 2, 3]) { v.set(h[j][0] * s, h[j][1] * s, 0).applyQuaternion(q); kruin.push(p[0] + v.x, p[1] + v.y, p[2] + v.z); N.push(n.x, n.y, n.z); UV.push((h[j][0] + 1) / 2, (h[j][1] + 1) / 2); } }
  const kg = new THREE.BufferGeometry(); kg.setAttribute('position', new THREE.Float32BufferAttribute(kruin, 3)); kg.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); kg.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  const bladM = sfeer(new THREE.MeshLambertMaterial({ map: blad(), alphaTest: .45, side: THREE.DoubleSide }), { sleutel: 'blad', vNormaal: '', vPlek: 'transformed.xz += vec2(sin(uT*1.4+instanceMatrix[3].x+position.y*9.),cos(uT*1.1+instanceMatrix[3].z+position.x*9.))*.006*uWind*uWind;' });
  bladM.onBeforeCompile = (oud => s => { oud(s); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); })(bladM.onBeforeCompile);
  const kr = simpel(kg, bomen.length, bladM), stamG = voegSamen([{ g: cil(.028, .05, .5, 7).translate(0, .25, 0) }, plaats(cil(.012, .024, .34, 5), [1, 1, 1], .07, .56, 0, 0, 0, -.5), plaats(cil(.012, .024, .34, 5), [1, 1, 1], -.06, .58, .04, .3, 0, .45), plaats(cil(.012, .022, .3, 5), [1, 1, 1], 0, .62, -.06, -.4)]), st = simpel(stamG, bomen.length, vlakM({ color: '#4a3a2c' }));
  const herfst = ['#c98a2a', '#a8672a', '#8a7a30', '#b5551f', '#d2a03a', '#6f7034', '#94602a']; bomen.forEach((b, i) => { const s = b[1], sx = s * r.tussen(.9, 1.15); zet(kr, i, b[0], sx, r() * 6, s); kr.setColorAt(i, KL.set(r.kies(herfst)).multiplyScalar(r.tussen(1.1, 1.6))); zet(st, i, b[0], sx, r() * 6, s); if (s > 6) L.bots.push([[-.3, -.3], [.3, -.3], [.3, .3], [-.3, .3]].map(e => [b[0][0] + e[0], b[0][2] + e[1]])); });
  // grafzerken
  const zerk = simpel(new THREE.BoxGeometry(.8, 1, .14), 80, vlakM({ color: '#6a6657' })); for (let i = 0; i < 80; i++) { let x, z2, k = 0; do { x = r.tussen(-60, 150); z2 = r.tussen(-235, -75); } while (!info.kerkhof(x, z2) && k++ < 60); O.position.set(x, r.tussen(.1, .35), z2); O.rotation.set(r.tussen(-.1, .1), r.tussen(-.3, .3) + .5, r.tussen(-.08, .08)); O.scale.setScalar(r.tussen(.8, 1.1)); O.updateMatrix(); zerk.setMatrixAt(i, O.matrix); }

  // ---- mensen ----
  const nM = mooi ? 130 : 84, nV = mooi ? 110 : 70, man = figuren(manGeo(), mat, nM), vrouw = figuren(vrouwGeo(), mat, nV); groep.add(man, vrouw); const volk = [];
  const straten = KAART.straten.map(s => { const len = []; let t = 0; for (let i = 0; i < s.p.length - 1; i++) { len.push(t); t += Math.hypot(s.p[i + 1][0] - s.p[i][0], s.p[i + 1][1] - s.p[i][1]); } len.push(t); return { p: s.p, len, L: t }; });
  const kiesStraat = () => { let x = r() * straten.reduce((a, s) => a + s.L * (s === straten[0] ? 5 : 1), 0); for (const s of straten) if ((x -= s.L * (s === straten[0] ? 5 : 1)) < 0) return s; return straten[0]; };
  for (const [m, n, st2] of [[man, nM, STOF_MAN], [vrouw, nV, STOF_VROUW]]) for (let i = 0; i < n; i++) { const p = { m, i, s: r.tussen(.93, 1.05), v: 0 }; const bijKraam = i < n * .46 && L.kraamPlek.length; let gz = 0;
      if (bijKraam) { for (let k = 0; k < 12; k++) { const [x, z2, h] = r.kies(L.kraamPlek), fr = kaderHoek(x, z2, h), klant = r.kans(.72), a = fr(r.tussen(-1.6, 1.6), 0, klant ? r.tussen(-2.7, -1.6) : .75); p.x = a[0]; p.z = a[2]; p.h = Math.atan2(...(d => [d[0], d[2]])(fr.richting(0, 0, klant ? 1 : -1))) + r.tussen(-.5, .5) + (klant && r.kans(.3) ? 1.4 : 0); if (!volk.some(o => o.v === 0 && Math.hypot(o.x - p.x, o.z - p.z) < .7)) break; } }
      else { p.st = kiesStraat(); p.t = r() * p.st.L; p.zijde = r.tussen(-1.7, 1.7); p.v = r.tussen(.8, 1.45) * r.kies([-1, 1]); gz = 1; }
      p.kl = KL.set(r.kies(st2)).multiplyScalar(r.tussen(1, 1.5)).clone(); p.gang = [r() * 6, Math.abs(p.v) * 4.6 || 1, gz || .02]; p.vroeg = r(); volk.push(p); }
  const pg = ['#5a3820', '#2b2019', '#8a6038'], pr = figuren(paardGeo(pg[0]), mat, 9); groep.add(pr); L.paardPlek.forEach((p, i) => { zet(pr, i, [p[0], p[1], p[2]], 1, p[3]); pr.geometry.attributes.gang.setXYZ(i, r() * 6, .8, .03); });
  const ruiters = [7, 8].map(i => ({ i, st: straten[i === 7 ? 1 : 10], t: 20, v: 2.1, zijde: .4 })), rm = figuren(manGeo(), mat, 2); groep.add(rm); ruiters.forEach((q, i) => { pr.geometry.attributes.gang.setXYZ(q.i, i, 5.2, .75); rm.geometry.attributes.gang.setXYZ(i, 0, 1, 0); rm.setColorAt(i, KL.set(i ? '#5a2a1e' : '#2f3a44')); });
  const opPad = (s, t) => { let i = 0; while (i < s.p.length - 2 && t > s.len[i + 1]) i++; const a = s.p[i], b = s.p[i + 1], D = s.len[i + 1] - s.len[i], k = (t - s.len[i]) / D; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, (b[0] - a[0]) / D, (b[1] - a[1]) / D]; };
  const loop = (p, dt) => { p.t += p.v * dt; if (p.t < 0 || p.t > p.st.L) { const e = p.t < 0 ? p.st.p[0] : p.st.p.at(-1), buren = []; for (const s of straten) for (const [j, k] of [[0, 1], [s.p.length - 1, -1]]) if (s !== p.st && Math.hypot(s.p[j][0] - e[0], s.p[j][1] - e[1]) < 3) buren.push([s, k]); if (buren.length && Math.random() < .85) { const [s, k] = buren[Math.random() * buren.length | 0]; p.st = s; p.t = k > 0 ? .01 : s.L - .01; p.v = Math.abs(p.v) * k; } else { p.t = Math.max(.01, Math.min(p.st.L - .01, p.t)); p.v = -p.v; } }
    const [x, z2, dx, dz] = opPad(p.st, p.t), s = Math.sign(p.v), nx = x - dz * p.zijde, nz = z2 + dx * p.zijde, h = Math.atan2(dx * s, dz * s); if (p.x == null) { p.x = nx; p.z = nz; p.h = h; } const e = Math.min(1, dt * 2.5); p.x += (nx - p.x) * e; p.z += (nz - p.z) * e; let d = h - p.h; d = Math.atan2(Math.sin(d), Math.cos(d)); p.h += d * Math.min(1, dt * 5); };

  // ---- rook ----
  const per = 7, nR = info.rook.length * per, rg = new THREE.InstancedBufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); rg.setIndex([0, 1, 2, 0, 2, 3]); const ro = new Float32Array(nR * 4); info.rook.forEach((p, i) => { for (let j = 0; j < per; j++) ro.set([...p, j / per + r() * .1 + i * .37], (i * per + j) * 4); }); rg.setAttribute('bron', new THREE.InstancedBufferAttribute(ro, 4)); rg.instanceCount = nR;
  const rookM = new THREE.ShaderMaterial({ uniforms: { ...U, uMap: { value: rook() } }, transparent: true, depthWrite: false, vertexShader: `attribute vec4 bron; uniform float uT,uWind; varying vec2 q; varying float a; void main(){ float l=fract(uT*.055+bron.w); vec3 p=bron.xyz+vec3(l*l*9.*uWind+sin(l*7.+bron.w*9.)*.4*l, l*8.5/(.6+.4*uWind), l*l*5.*uWind); vec4 m=viewMatrix*vec4(p,1.); float s=mix(.3,2.8,l), c=cos(bron.w*20.+l), t=sin(bron.w*20.+l); m.xy+=mat2(c,t,-t,c)*position.xy*s; gl_Position=projectionMatrix*m; q=position.xy*.5+.5; a=smoothstep(0.,.06,l)*pow(1.-l,1.4)*.5; }`, fragmentShader: `uniform sampler2D uMap; uniform vec3 uMistKleur,uTop; varying vec2 q; varying float a; void main(){ float d=texture2D(uMap,q).a*a; gl_FragColor=vec4(mix(uMistKleur,uTop,.25)*.95,d); #include <tonemapping_fragment>\n #include <colorspace_fragment>\n }`.replace('d); #', 'd);\n #') });
  const rookMesh = new THREE.Mesh(rg, rookM); rookMesh.frustumCulled = false; rookMesh.renderOrder = 20; groep.add(rookMesh);

  // ---- kraaien om de toren ----
  const nK = 46, vg = new THREE.InstancedBufferGeometry(); vg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .28, 0, 0, -.25, .55, 0, -.08, 0, 0, .28, -.55, 0, -.08, 0, 0, -.25, -.06, 0, -.2, .06, 0, -.2, 0, 0, -.45], 3)); const vb = new Float32Array(nK * 4); for (let i = 0; i < nK; i++) vb.set([r.tussen(9, 46), r.tussen(46, 98), r.tussen(.12, .3) * r.kies([-1, 1]), r()], i * 4); vg.setAttribute('vlucht', new THREE.InstancedBufferAttribute(vb, 4)); vg.instanceCount = nK;
  const vm = sfeer(new THREE.MeshBasicMaterial({ color: '#16151a', side: THREE.DoubleSide }), { sleutel: 'kraai', vPars: 'attribute vec4 vlucht;', vPlek: `{ float a=uT*vlucht.z+vlucht.w*40.; transformed.y+=abs(position.x)*sin(uT*(8.+vlucht.w*5.)+vlucht.w*90.)*.75*smoothstep(-.4,.3,sin(uT*.5+vlucht.w*30.)); transformed*=.8; float c=cos(a),s=sin(a); float ri=sign(vlucht.z); vec3 t=transformed; transformed=vec3(c*t.x-s*t.z*ri, t.y, s*t.x+c*t.z*ri); transformed+=vec3(${KAART.pt.toren[0].toFixed(1)}+c*vlucht.x, vlucht.y+sin(uT*.4+vlucht.w*20.)*4., ${KAART.pt.toren[1].toFixed(1)}+s*vlucht.x*.8); }` }); const vo = new THREE.Mesh(vg, vm); vo.frustumCulled = false; groep.add(vo);

  // ---- regen ----
  const nD = 2600, dg = new THREE.BufferGeometry(), dp = new Float32Array(nD * 6), de = new Float32Array(nD * 2); for (let i = 0; i < nD; i++) { const x = r() * 40, y = r() * 22, z2 = r() * 40; dp.set([x, y, z2, x, y, z2], i * 6); de[i * 2 + 1] = 1; } dg.setAttribute('position', new THREE.BufferAttribute(dp, 3)); dg.setAttribute('eind', new THREE.BufferAttribute(de, 1));
  const dm = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: `attribute float eind; uniform float uT; void main(){ vec3 p=position+vec3(uT*2.4,-uT*17.,uT*1.2)-cameraPosition; p=mod(p,vec3(40.,22.,40.))-vec3(20.,11.,20.)+cameraPosition; p+=eind*vec3(-.07,.5,-.035); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`, fragmentShader: `uniform vec3 uMistKleur; uniform float uNat; void main(){ gl_FragColor=vec4(uMistKleur*1.3,.2*smoothstep(.6,1.,uNat));\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n }` }); const regen = new THREE.LineSegments(dg, dm); regen.frustumCulled = false; regen.renderOrder = 21; groep.add(regen);

  L.stap = (dt, cam) => {
    regen.visible = U.uNat.value > .6;
    const tel = new Map([[man, 0], [vrouw, 0]]), c = cam.position, druk = 1.01 - U.uNacht.value * .84; // alleen mensen die je kunt zien, krijgen een plek in de lijst
    for (const p of volk) { if (p.st) loop(p, dt); if (p.vroeg > druk * (p.st ? 1 : 1.6) || (p.x - c.x) ** 2 + (p.z - c.z) ** 2 + c.y * c.y > 24000) continue; const i = tel.get(p.m); tel.set(p.m, i + 1); zet(p.m, i, [p.x, 0, p.z], p.s, p.h); p.m.setColorAt(i, p.kl); p.m.geometry.attributes.gang.setXYZ(i, ...p.gang); }
    for (const [m, n] of tel) { m.count = n; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = m.geometry.attributes.gang.needsUpdate = true; }
    ruiters.forEach((q2, i) => { loop(q2, dt); zet(pr, q2.i, [q2.x, 0, q2.z], 1, q2.h); zet(rm, i, [q2.x - Math.sin(q2.h) * .08, .66, q2.z - Math.cos(q2.h) * .08], 1, q2.h); }); pr.instanceMatrix.needsUpdate = rm.instanceMatrix.needsUpdate = true;
  };
  L.volk = volk; return L;
}
