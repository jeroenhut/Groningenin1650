import { selectie } from './selectie.js';
import { wachtOpBrug, vrachtritten, zuidfront, stremming, wagenHoogte } from './stadsverkeer.js';
import { handelsvak, bedrijvigheid } from './handel.js';
import { peil } from './peil.js';
// Alles wat leeft: marktkramen, mensen, paarden, bomen, rook, vogels en regen.
import * as THREE from 'three';
import { KAART } from './kaart.js';
import { STAD } from './stadkaart.js';
import { brugHoogte, POORT } from './stad.js';
import { SOORTEN, VAST, HAARKL, SCHORTEN, man as maakMan, vrouw as maakVrouw } from './figuren.js';
import { maakVloot, inTij, tijStand } from './schepen.js';
import { wijkVan } from './wijken.js';
import { toeval, kader, kaderHoek, Bak, rgb, tint, voegSamen, romp, binnen } from './hulp.js';
import { sfeer, U } from './lucht.js';
import { blad, rook } from './verf.js';

const GLAD = [[.3, .3], [.31, .3], [.31, .31], [.3, .31]], HOUT = rgb('#5b452f'), DH = rgb('#3a2b1e'), O = new THREE.Object3D(), KL = new THREE.Color();
const plaats = (g, k, x, y, z, rx = 0, ry = 0, rz = 0, extra = {}) => { g.rotateX(rx).rotateZ(rz).rotateY(ry).translate(x, y, z); return { g, k, ...extra }; };
const cil = (r1, r0, h, n = 8) => new THREE.CylinderGeometry(r1, r0, h, n), bol = (r, a = 10, b = 7) => new THREE.SphereGeometry(r, a, b);

export function paardGeo(vacht = '#5a3820') {
  const kl = vacht === '#ffffff', k = kl ? [1, 1, 1] : rgb(vacht), man = tint(k, .28), d = [];
  d.push({ g: romp([[1.24, -.86, .05, .07], [1.24, -.78, .2, .22], [1.22, -.55, .29, .31], [1.15, -.15, .3, .33], [1.14, .25, .28, .34], [1.2, .52, .23, .33], [1.24, .7, .1, .18]], 14), k });
  d.push({ g: romp([[1.16, .46, .17, .3], [1.45, .66, .125, .23], [1.72, .84, .1, .175], [1.92, .97, .085, .14], [1.98, 1.02, .05, .08]], 10), k }, { g: romp([[2.03, .92, .06, .08], [1.96, 1.04, .1, .14], [1.8, 1.2, .085, .12], [1.62, 1.36, .06, .085], [1.53, 1.44, .055, .065], [1.5, 1.47, .03, .03]], 10), k });
  for (const s of [-1, 1]) d.push(plaats(new THREE.ConeGeometry(.04, .17, 6), k, s * .06, 2.13, .95, -.1), plaats(bol(.018, 6, 5), rgb('#0b0907'), s * .092, 1.87, 1.13));
  d.push({ g: romp([[1.42, .4, .03, .1], [1.72, .62, .035, .13], [1.98, .8, .035, .12], [2.14, .93, .03, .06], [2.08, 1.04, .03, .05]], 6), k: man }, { g: romp([[1.36, -.84, .04, .05], [1.2, -.98, .07, .06], [.85, -1.04, .08, .07], [.5, -1.02, .03, .03]], 7), k: man });
  for (const [x, z, f] of [[-.16, .5, 0], [.16, .5, Math.PI], [-.17, -.62, Math.PI * .85], [.17, -.62, -.15 * Math.PI]]) { const poot = [1.05, z, f, .5]; d.push(plaats(cil(z < 0 ? .13 : .1, .062, .55, 8), k, x, .82, z, 0, 0, 0, { poot }), plaats(cil(.05, .042, .48, 7), tint(k, .55), x, .33, z, 0, 0, 0, { poot }), plaats(cil(.055, .075, .1, 8), rgb('#17120e'), x, .05, z + .02, 0, 0, 0, { poot })); }
  const leer = rgb('#2a1a10'), zadel = rgb('#6b2f1d'); d.push({ g: romp([[1.45, -.38, .12, .05], [1.49, -.2, .2, .07], [1.46, .05, .22, .06], [1.52, .2, .12, .05]], 10), k: zadel }); d.push(plaats(new THREE.TorusGeometry(.33, .018, 5, 20), leer, 0, 1.15, .12, 0, 0, 0)); // hoofdstel en teugels
  d.push(plaats(new THREE.TorusGeometry(.105, .012, 5, 14), leer, 0, 1.68, 1.31, .75)); d.push(plaats(new THREE.TorusGeometry(.13, .012, 5, 14), leer, 0, 1.92, 1.07, .5));
  for (const s of [-1, 1]) { const a = new THREE.Vector3(s * .09, 1.64, 1.33), b = new THREE.Vector3(s * .12, 1.6, .3), g = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, new THREE.Vector3(s * .2, 1.45, .85), b), 10, .011, 4); d.push({ g, k: leer }); }
  if (kl) for (const q of d) if (q.k === k || q.k === man || (q.k[0] === q.k[1] && q.k[0] > .5)) q.stof = 1; return voegSamen(d);
}
const poten = (d, k, l, x, zs, dik) => { for (const [i, z] of zs.entries()) for (const s of [-1, 1]) d.push(plaats(cil(dik, dik * .7, l, 5), k, s * x, l / 2, z, 0, 0, 0, { poot: [l, z, (i + (s > 0)) % 2 * Math.PI, .6], stof: 1 })); };
function hondGeo() { const W = [1, 1, 1], d = []; d.push({ g: romp([[.42, -.32, .07, .08], [.44, -.2, .1, .12], [.43, .05, .11, .14], [.45, .25, .11, .15], [.52, .36, .07, .1]], 9), k: W, stof: 1 }, { g: romp([[.5, .32, .06, .09], [.64, .43, .055, .07], [.68, .5, .075, .08], [.64, .6, .05, .055], [.61, .72, .03, .032]], 8), k: W, stof: 1 }, { g: romp([[.48, -.3, .035, .035], [.58, -.44, .025, .025], [.72, -.5, .015, .015]], 5), k: W, stof: 1 }); for (const s of [-1, 1]) d.push(plaats(new THREE.ConeGeometry(.035, .11, 5), [.5, .5, .5], s * .055, .72, .48, 2.4, 0, s * .4, { stof: 1 })); poten(d, W, .38, .07, [.24, -.24], .032); return voegSamen(d); }
function varkenGeo() { const W = [1, 1, 1], d = []; d.push({ g: romp([[.45, -.5, .08, .1], [.48, -.4, .2, .22], [.45, 0, .23, .25], [.44, .35, .2, .23], [.44, .5, .14, .16], [.38, .68, .08, .08], [.36, .76, .065, .06]], 10), k: W, stof: 1 }); for (const s of [-1, 1]) d.push(plaats(new THREE.ConeGeometry(.06, .14, 5), W, s * .1, .62, .5, .7, 0, 0, { stof: 1 })); poten(d, W, .26, .12, [.3, -.3], .05); return voegSamen(d); }
function koeGeo() { const W = [1, 1, 1], H2 = rgb('#2a2018'), d = [], v = (g, k, stof = 1, poot) => d.push({ g, k, stof, ...(poot && { poot }) });
  v(romp([[1.06, -1.01, .01, .01], [1.06, -.99, .1, .12], [1.05, -.9, .22, .25], [1.02, -.66, .28, .33], [.98, -.2, .31, .37], [.97, .25, .29, .37], [1.02, .62, .23, .33], [1.08, .82, .15, .24]], 14), W); v(romp([[1.02, .62, .13, .27], [1.14, .86, .11, .2], [1.26, 1.06, .09, .14], [1.3, 1.14, .05, .08]], 10), W); v(romp([[1.36, 1.04, .07, .06], [1.32, 1.12, .115, .13], [1.2, 1.28, .1, .115], [1.06, 1.43, .075, .085], [1, 1.5, .08, .075], [.97, 1.54, .04, .04]], 10), W); v(romp([[1.03, 1.47, .083, .08], [.98, 1.53, .075, .07], [.96, 1.56, .03, .03]], 8), H2, 0);
  for (const s of [-1, 1]) { d.push(plaats(new THREE.ConeGeometry(.026, .2, 6), rgb('#d2c6a8'), s * .17, 1.43, 1.08, .3, 0, s * -1), plaats(bol(.055, 7, 4).scale(1.7, .5, .8), W, s * .18, 1.31, 1.07, 0, 0, s * -.2, { stof: 1 }), plaats(bol(.017, 6, 4), H2, s * .105, 1.27, 1.2));
    for (const [z, f] of [[.52, s > 0 ? 0 : Math.PI], [-.68, s > 0 ? Math.PI : 0]]) { const p = [.9, z, f, .45], ach = z < 0; d.push(plaats(cil(ach ? .13 : .1, .055, .44, 8), W, s * .17, .74, z, ach ? -.08 : 0, 0, 0, { stof: 1, poot: p }), plaats(cil(.05, .04, .42, 7), [.72, .7, .68], s * .17, .34, z - (ach ? .03 : 0), 0, 0, 0, { stof: 1, poot: p }), plaats(cil(.05, .066, .1, 7), H2, s * .17, .06, z, 0, 0, 0, { poot: p })); } }
  d.push(plaats(cil(.02, .014, .62, 5), W, 0, .8, -1.02, .06, 0, 0, { stof: 1 }), plaats(cil(.03, .045, .16, 6), H2, 0, .44, -1.04), plaats(bol(.13, 8, 5), rgb('#c89a88'), 0, .68, -.42)); return voegSamen(d); }
function kipGeo() { const W = [1, 1, 1], d = []; d.push({ g: romp([[.3, -.2, .02, .06], [.24, -.12, .06, .08], [.2, 0, .08, .09], [.24, .1, .05, .07], [.34, .13, .03, .035], [.38, .15, .03, .03]], 7), k: W, stof: 1 }, plaats(new THREE.ConeGeometry(.012, .05, 4), rgb('#c98a24'), 0, .375, .2, 1.57), plaats(new THREE.BoxGeometry(.01, .05, .05), rgb('#a02a1a'), 0, .425, .145)); for (const s of [-1, 1]) d.push(plaats(cil(.008, .008, .13, 4), rgb('#b8862e'), s * .03, .065, 0)); return voegSamen(d); }
export function loperMateriaal() {
  return sfeer(new THREE.MeshLambertMaterial({ vertexColors: true }), { sleutel: 'loper', vPars: 'attribute vec4 poot; attribute float stof; attribute vec3 gang; attribute vec3 kl2; attribute vec3 kl3; attribute vec3 kl4;', vPlek: `
    #ifdef USE_INSTANCING_COLOR
    vColor.xyz = color.xyz*(stof<.5?vec3(1.):stof<1.5?instanceColor.xyz:stof<2.5?kl2:stof<3.5?kl3:kl4);
    #endif
    { float a=poot.w*gang.z*sin(uT*gang.y+gang.x+poot.z), c=cos(a), s=sin(a); vec3 q=transformed-vec3(0.,poot.x,poot.y); transformed=vec3(q.x,c*q.y-s*q.z,s*q.y+c*q.z)+vec3(0.,poot.x,poot.y); transformed.y+=abs(sin(uT*gang.y+gang.x))*.035*gang.z; }` });
}
export function figuren(geo, mat, n) { const m = new THREE.InstancedMesh(geo.clone(), mat, n); m.geometry.setAttribute('gang', new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3)); for (const [k, c] of [['kl2', '#4a4030'], ['kl3', '#4a3220'], ['kl4', '#d8cfb8']]) { KL.set(c); m.geometry.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(n * 3).map((_, i) => [KL.r, KL.g, KL.b][i % 3]), 3)); } m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.setColorAt(0, KL.set('#fff')); return m; }

const STOF_MAN = ['#2a2622', '#3a2f26', '#4b3a26', '#2f3638', '#5a2a1e', '#39402c', '#1f1d1c', '#6a5537', '#33384a'];

export function maakLeven(scene, bezet, mooi, rustig = false) {
  const r = toeval(1648), groep = new THREE.Group(); scene.add(groep); const mat = loperMateriaal(), bots = [], kraamPlek = [];
  // ---- marktkramen: op een raster, waar ruimte is ----
  const c = new Bak(), as = Math.atan2(KAART.pt.raadhoek[1] - KAART.pt.raad[1], KAART.pt.raadhoek[0] - KAART.pt.raad[0]) + Math.PI / 4, ax = Math.cos(as), az = Math.sin(as);
  const padAfstand = (x, z) => { let m = 1e9; for (const s of KAART.straten) for (let i = 0; i < s.p.length - 1; i++) { const a = s.p[i], b = s.p[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); m = Math.min(m, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return m; };
  const ruim = (x, z, R) => { for (let a = 0; a < 12; a++) for (const q of [.5, 1]) if (bezet(x + Math.cos(a * .524) * R * q, z + Math.sin(a * .524) * R * q)) return false; return !bezet(x, z); };
  const waar = [...KAART.pt.raad.map(() => 0)], fruit = [], tonnen = [], zakken = [], manden = [];
  const doeken = ['#b98a3c', '#d6cbb0', '#7a3324', '#c9b688', '#4a5a5c', '#a8662e', '#e0d6bd', '#5f6a3c'].map(rgb), waren = ['#8c2a1c', '#c98a24', '#6f7a2c', '#d8c48a', '#7a4a24', '#b85a1e'];
  const kraam = (x, z, h) => { const f = kaderHoek(x, z, h), k = r.kies(doeken), k2 = r.kans(.4) ? r.kies(doeken) : k, w = r.tussen(1.5, 2.1), F = f.richting; for (const u of [-w, w]) for (const v of [-1, 1]) c.doos(f, u - .05, u + .05, 0, v < 0 ? 2.35 : 2.75, v * 1.05 - .05, v * 1.05 + .05, HOUT);
    for (let i = 0; i < 8; i++) { const a = -w - .3 + (i * (2 * w + .6)) / 8, b = a + (2 * w + .6) / 8, q = i % 2 ? k : k2, zak = Math.sin((i + .5) / 8 * 3.14) * .16 + (i % 2) * .03; for (const n of [1, -1]) c.vlak([f(a, 2.3 - zak, -1.5), f(b, 2.3 - zak, -1.5), f(b, 2.86 - zak * .5, 1.2), f(a, 2.86 - zak * .5, 1.2)], GLAD, n > 0 ? q : tint(q, .55), [0, n, 0]); c.vlak([f(a, 2.3 - zak, -1.5), f(b, 2.3 - zak, -1.5), f(b, 2.04 - zak - (i % 2) * .06, -1.53), f(a, 2.04 - zak - (i % 2) * .06, -1.53)], GLAD, q, F(0, 0, -1)); }
    c.doos(f, -w, w, .78, .86, -.95, .15, tint(HOUT, 1.25), { onder: true }); c.vlak([f(-w, .1, -.96), f(w, .1, -.96), f(w, .84, -.97), f(-w, .84, -.97)], GLAD, tint(k2, .8), F(0, 0, -1)); const vak = handelsvak(x, z), soort = r() * 3 | 0;
    for (let u = -w + .32; u < w - .2; u += .56) { if (vak === 'koren') {
        c.kolom(f, u, -.47, .86, 1.24, .17, .245, 9, rgb('#937d54'));
        c.kolom(f, u, -.47, 1.24, 1.33, .215, .055, 9, rgb('#d0a552'));
        c.kolom(f, u, -.47, 1.2, 1.23, .25, .25, 9, DH);
      } else if (vak === 'boter') {
        c.kolom(f, u, -.48, .86, 1.07, .19, .23, 10, rgb('#765138'));
        c.kolom(f, u, -.48, 1.07, 1.14, .21, .19, 10, rgb('#f3d577'));
      } else if (vak === 'vlees') {
        c.doos(f, u-.22, u+.22, .86, .92, -.85, -.2, HOUT);
        c.kolom(f, u, -.53, .92, 1, .2, .19, 8, rgb('#eac5a5'));
        c.kolom(f, u, -.53, 1, 1.12, .18, .16, 8, rgb('#93372b'));
      } else if (soort === 0) { manden.push([f(u, .86, -.45), .22]); const kl = r.kies(waren); for (let i = 0; i < 6; i++) fruit.push([f(u + r.tussen(-.13, .13), 1.06 + (i > 4 ? .08 : 0), -.45 + r.tussen(-.13, .13)), r.tussen(.05, .075), kl]); } else if (soort === 1) { const kl = r.kies(['#d9a53e', '#c98f2e', '#e0b75a']); for (let i = 0; i < 3; i++) c.kolom(f, u + r.tussen(-.05, .05), -.55 + i * .3, .86, .98 + (i === 1 ? .1 : 0), .15, .15, 10, rgb(kl)); } else c.doos(f, u - .2, u + .2, .86, .86 + r.tussen(.08, .3), -.75, -.15, rgb(r.kies(['#2f4a5a', '#7a2f20', '#c9b98f', '#4a5a34', '#8a6a34']))); }
    for (let i = 0; i < 3; i++) r.kans(.55) && (r.kans(.5) ? tonnen : zakken).push([f(r.tussen(-w, w), 0, r.tussen(.6, 1.7)), r() * 6]); if (r.kans(.4)) manden.push([f(r.tussen(-w, w), 0, -1.35), .3]); bots.push([[-w, -1.1], [w, -1.1], [w, 1.1], [-w, 1.1]].map(q => { const g = f(q[0], 0, q[1]); return [g[0], g[2]]; })); kraamPlek.push([x, z, h, vak]); };
  for (let i = -16; i <= 16; i++) for (let j = -14; j <= 14; j++) { const u = i * 5.4, v = j * 7.4, x = ax * u + az * v + (j % 2) * 1.5, z = az * u - ax * v; if (Math.hypot(x, z) > 96 || (rustig && (i-j)%3) || !ruim(x, z, 5.4) || padAfstand(x, z) < 4.2 || r.kans(Math.sin(x * .07 + 1) * Math.cos(z * .09) > .05 ? .25 : .82)) continue; kraam(x, z, -as + (j % 2 ? 0 : Math.PI) + r.tussen(-.28, .28)); }
  { const V = STAD.vis, mid = [-170, 152]; for (let i = 0, n = 0; i < 1500 && n < (rustig ? 12 : 34); i++) { const x = r.tussen(-270, -60), z = r.tussen(95, 260); if (!binnen(V, x, z) || !ruim(x, z, 3.6) || kraamPlek.some(k => Math.hypot(k[0] - x, k[1] - z) < 6.6)) continue; const a = Math.atan2(V[2][1] - V[1][1], V[2][0] - V[1][0]); kraam(x, z, -a + (r.kans(.5) ? Math.PI : 0) + r.tussen(-.15, .15)); n++; } } // de Vismarkt
  // Losse houten kramen aan de noordkant. De doorgaande stenen rijen zijn van na 1650.
  const randen = [];
  for (const [id,i] of [['B28',2],['B1',4]]) {
    const p = KAART.blokken.find(b => b.id === id).p;
    randen.push([p[i], p[i+1], id]);
  }
  for (const [a, e, id] of randen) { const L = Math.hypot(e[0] - a[0], e[1] - a[1]), dx = (e[0] - a[0]) / L, dz = (e[1] - a[1]) / L; let nx = dz, nz = -dx; if (bezet(a[0] + dx * L / 2 + nx * 3, a[1] + dz * L / 2 + nz * 3)) { nx = -nx; nz = -nz; }
    for (let s = 5; s < L - 5; s += r.tussen(5, 10)) { const x = a[0] + dx * s + nx * 6.6, z = a[1] + dz * s + nz * 6.6; if (!ruim(x, z, 2.4) || padAfstand(x, z) < 3.6 || kraamPlek.some(k => Math.hypot(k[0] - x, k[1] - z) < 5)) continue; const f = kader(x - dx * 1.6, z - dz * 1.6, dx, dz, nx, nz), w = 3.2, F = f.richting, kl = tint(HOUT, r.tussen(.8, 1.3)); // lage schuurkraam met plankendak
      for (const u of [0, w]) for (const v of [0, 1.7]) c.doos(f, u - .06, u + .06, 0, v ? 1.95 : 2.4, v - .06, v + .06, DH); for (let i = 0; i < 8; i++) { const u0 = -.2 + i * (w + .4) / 8, u1 = u0 + (w + .4) / 8 - .02, q = tint(kl, r.tussen(.8, 1.15)); for (const n of [1, -1]) c.vlak([f(u0, 2.5, -.3), f(u1, 2.5, -.3), f(u1, 1.95, 2.1), f(u0, 1.95, 2.1)], GLAD, n > 0 ? q : tint(q, .5), [0, n, 0]); } c.doos(f, 0, w, 0, .95, .15, 1.6, kl, { onder: false }); c.vlak([f(0, .9, .02), f(w, .9, .02), f(w, 2.3, .02), f(0, 2.3, .02)], GLAD, tint(kl, .7), F(0, 0, -1)); c.vlak([f(0, .9, .04), f(w, .9, .04), f(w, 2.3, .04), f(0, 2.3, .04)], GLAD, tint(kl, .55), F(0, 0, 1));
      for (let u = .3; u < w - .2; u += .5) { if (r.kans(.7)) manden.push([f(u, .95, 1.2), .2]); for (let i = 0; i < 4; i++) fruit.push([f(u + r.tussen(-.12, .12), 1.12, 1.2 + r.tussen(-.12, .12)), r.tussen(.05, .08), r.kies(waren)]); } tonnen.push([f(w + .5, 0, 1), 0]); bots.push([[0, 0], [w, 0], [w, 1.7], [0, 1.7]].map(q => { const g = f(q[0], 0, q[1]); return [g[0], g[2]]; })); kraamPlek.push([f(w / 2, 0, .85)[0], f(w / 2, 0, .85)[2], Math.atan2(-nx, -nz), 'fruit']); } }
  // karren met hooi of tonnen
  const kar = (x, z, h, hooi) => { const f = kaderHoek(x, z, h); c.doos(f, -.8, .8, .75, .85, -1.5, 1.5, HOUT, { onder: true }); for (const u of [-.82, .74]) c.doos(f, u, u + .08, .85, 1.35, -1.5, 1.5, tint(HOUT, 1.2)); for (const u of [-.55, .5]) c.doos(f, u, u + .07, .75, .83, -3.6, -1.5, HOUT, { onder: true });
    for (const u of [-1, 1]) for (const q of [-.8, .8]) { for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, b = (i + 1) / 16 * 6.2832, p = (w, R, e) => f(u + e, .62 + Math.sin(w) * R, q + Math.cos(w) * R); for (const e of [-.04, .04]) c.vlak([p(a, .62, e), p(b, .62, e), p(b, .52, e), p(a, .52, e)], null, DH, f.richting(e, 0, 0)); c.vlak([p(a, .62, -.04), p(b, .62, -.04), p(b, .62, .04), p(a, .62, .04)], null, DH, f.richting(0, Math.sin(a), Math.cos(a))); if (i % 2) c.vlak([p(a, .54, 0), p(a + .1, .54, 0), p(a + 2, .07, 0), p(a, .07, 0)], null, HOUT, f.richting(u, 0, 0)); } }
    if (hooi) { for (let i = 0; i < 5; i++) c.kolom(f, r.tussen(-.2, .2), -1 + i * .5, .9, r.tussen(2, 2.5), .95, .35, 8, rgb(r.kies(['#a88a42', '#9a7c38', '#b5964c']))); } else for (let i = 0; i < 4; i++) tonnen.push([f(i % 2 ? .35 : -.35, .85, i < 2 ? -.7 : .4), 0]); bots.push([[-1, -1.6], [1, -1.6], [1, 1.6], [-1, 1.6]].map(q => { const g = f(q[0], 0, q[1]); return [g[0], g[2]]; })); return f; };
  const paardPlek = []; for (let n = 0, i = 0; i < 400 && n < 7; i++) { const a = r() * 6.3, d = r.tussen(12, 88), x = Math.cos(a) * d, z = Math.sin(a) * d; if (!ruim(x, z, 5) || padAfstand(x, z) < 3.4 || kraamPlek.some(k => Math.hypot(k[0] - x, k[1] - z) < 5.4) || paardPlek.some(k => Math.hypot(k[0] - x, k[2] - z) < 9)) continue; const h = r() * 6.3, f = kar(x, z, h, n % 2); if (n < 5) paardPlek.push([...f(0, 0, -3.3), h + Math.PI]); else paardPlek.push([x, -99, z, 0]); n++; }
  const paardenRij = []; for (let i = 0; i < 600 && !paardenRij.length; i++) { const x = r.tussen(-8, 48), z = r.tussen(-32, 30), h = r.kies([0, .4, -.5]) - as, f = kaderHoek(x, z, h); if ([-1, 0, 1, 2, 3, 4, 5].every(q => { const g = f(q * 1.7, 0, 0), k = f(q * 1.7, 0, 2.6); return ruim(g[0], g[2], 1.6) && ruim(k[0], k[2], .8) && padAfstand(g[0], g[2]) > 2.6 && !kraamPlek.some(p => Math.hypot(p[0] - g[0], p[1] - g[2]) < 3.4); })) for (let q = 0; q < 5; q++) { const g = f(q * 1.7, 0, 0), k = f(q * 1.7 + .75, 0, 1.35), d = f.richting(0, 0, 1), hh = Math.atan2(d[0], d[2]); paardenRij.push({ p: g, h: hh + r.tussen(-.1, .1), man: k, mh: hh + Math.PI + r.tussen(-.5, .5) }); bots.push([[-.4, -1.1], [.4, -1.1], [.4, 1.3], [-.4, 1.3]].map(e => { const m = f(q * 1.7 + e[0], 0, e[1]); return [m[0], m[2]]; })); } }
  // een losse wagen die door de stad rijdt
  const wagen = new Bak(), echt = c.vlak; { const n0 = c.p.length, t0 = tonnen.length; const oud = [c.p.length, c.n.length, c.u.length, c.c.length, c.l.length]; kar(0, 0, 0, true); bots.pop(); tonnen.length = t0; for (const [i, k] of ['p', 'n', 'u', 'c', 'l'].entries()) wagen[k] = c[k].splice(oud[i]); }
  return Object.assign({ rustig, paardenRij, wagen, groep, mat, bots, kraamBak: c, paardPlek, kraamPlek, padAfstand, fruit, tonnen, zakken, manden, r }, {});
}

export function vulLeven(L, scene, bezet, info, mooi) {
  const { groep, mat, r } = L, simpel = (geo, n, m, sch = true) => { const q = new THREE.InstancedMesh(geo, m, n); q.castShadow = sch; q.receiveShadow = true; groep.add(q); return q; };
  const stil = [];
  const vlakM = o => sfeer(new THREE.MeshLambertMaterial(o));
  // spullen bij de kramen
  const zet = (m, i, p, s = 1, h = 0, sy = s) => { O.position.set(...p); O.position.y += peil(p[0], p[2]); O.rotation.set(0, h, 0); O.scale.set(s, sy, s); O.updateMatrix(); m.setMatrixAt(i, O.matrix); };
  const f = simpel(new THREE.IcosahedronGeometry(1, 0), L.fruit.length, vlakM({ color: '#fff' }), false); L.fruit.forEach((q, i) => { zet(f, i, q[0], q[1]); f.setColorAt(i, KL.set(q[2])); });
  const tonG = new THREE.LatheGeometry([[0, 0], [.25, 0], [.31, .2], [.33, .42], [.31, .64], [.25, .84], [.23, .8], [0, .8]].map(q => new THREE.Vector2(...q)), 14), t = simpel(tonG, L.tonnen.length, vlakM({ color: '#6a4a2c' })); L.tonnen.forEach((q, i) => zet(t, i, q[0], 1, q[1]));
  const zakG = romp([[0, 0, .27, .22], [.1, 0, .33, .27], [.36, .01, .32, .25], [.52, .03, .22, .17], [.6, .05, .07, .06], [.7, .07, .13, .05]], 9), z = simpel(zakG, L.zakken.length, vlakM({ color: '#8f7a55' })); L.zakken.forEach((q, i) => zet(z, i, q[0], 1, q[1]));
  const mandG = new THREE.LatheGeometry([[0, 0], [.75, 0], [1, .85], [.92, .85], [.8, .5], [0, .5]].map(q => new THREE.Vector2(...q)), 12), md = simpel(mandG, L.manden.length, vlakM({ color: '#8a6a3a' }), false); L.manden.forEach((q, i) => zet(md, i, q[0], q[1]));

  const dt = simpel(tonG, info.ton.length, vlakM({ color: '#5f4430' })); info.ton.forEach((q, i) => zet(dt, i, q, r.tussen(.8, 1.1), r() * 6));
  const brood = []; for (const [p, w, d] of info.waar) for (let u = -w / 2 + .15; u < w / 2 - .1; u += r.tussen(.16, .3)) if (r.kans(.8)) brood.push([[p[0] + d[0] * u, p[1] + .07, p[2] + d[2] * u], r.tussen(.06, .11), r.kies(['#b8803a', '#c9984e', '#8c2a1c', '#d8c48a', '#5a7480', '#7a4a24', '#6f7a2c', '#e0d6bd'])]);
  const br = simpel(new THREE.IcosahedronGeometry(1, 1), brood.length, vlakM({ color: '#fff' }), false); brood.forEach((q, i) => { zet(br, i, q[0], q[1], r() * 6, q[1] * .7); br.setColorAt(i, KL.set(q[2])); });
  const mest = simpel(new THREE.IcosahedronGeometry(1, 0), 90, vlakM({ color: '#4a3a1e' }), false); for (let i = 0; i < 90; i++) { const st = KAART.straten[r() * 14 | 0], k = r() * (st.p.length - 1) | 0, t = r(), a = st.p[k], b = st.p[k + 1]; zet(mest, i, [a[0] + (b[0] - a[0]) * t + r.tussen(-2, 2), .02, a[1] + (b[1] - a[1]) * t + r.tussen(-2, 2)], r.tussen(.06, .16), r() * 6, .05); }

  // ---- bomen ----
  const kerkhof = [], G = r; for (let i = 0; i < 900 && kerkhof.length < 58; i++) { const x = G.tussen(-60, 150), z2 = G.tussen(-235, -75); if (!info.kerkhof(x, z2) || L.padAfstand(x, z2) < 2.6 || kerkhof.some(q => Math.hypot(q[0][0] - x, q[0][2] - z2) < 8.5)) continue; kerkhof.push([[x, 0, z2], G.tussen(6.5, 10)]); }
  const straatVer = (x, z) => { let m = 1e9; for (const s of STAD.straten) for (let i = 0; i < s.p.length - 1; i++) { const a = s.p[i], b = s.p[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); m = Math.min(m, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return m; }, vrijRond = (x, z, R) => { for (let a = 0; a < 6; a++) if (bezet(x + Math.cos(a) * R, z + Math.sin(a) * R)) return false; return !bezet(x, z); }, rij = [], langs = (P, stap, sprong, hoog, kies) => P.forEach((a, i) => { const e = P[(i + 1) % P.length], L2 = Math.hypot(e[0] - a[0], e[1] - a[1]); if (L2 < 3) return; let nx = -(e[1] - a[1]) / L2, nz = (e[0] - a[0]) / L2; for (let t = stap / 2; t < L2; t += stap) for (const w of [-1, 1]) { const x = a[0] + (e[0] - a[0]) * t / L2 + nx * sprong * w, z = a[1] + (e[1] - a[1]) * t / L2 + nz * sprong * w; if (kies(x, z) && straatVer(x, z) > 2.6 && vrijRond(x, z, 1) && !brugHoogte(x, z) && !rij.some(q => Math.hypot(q[0][0] - x, q[0][2] - z) < stap * .7)) rij.push([[x, 0, z], G.tussen(hoog * .85, hoog * 1.12)]); } });
  langs(STAD.akerkhof, 6.5, 4.5, 6, (x, z) => binnen(STAD.akerkhof, x, z)); for (const d of [3, 11]) langs(STAD.osse, 7, d, 8, (x, z) => binnen(STAD.osse, x, z)); langs(STAD.nkerk, 8, 3, 6.5, (x, z) => binnen(STAD.nkerk, x, z)); langs(STAD.zkerk, 7, 2.5, 6, (x, z) => binnen(STAD.zkerk, x, z)); for (const w of STAD.water) langs(w.p, 10, 3.1, 7.4, (x, z) => (Math.sin(x * .021 + 2) + Math.cos(z * .017)) > .15);
  for (let i = 0; i < 420; i++) { const x = G.tussen(-1070, 1290), z = G.tussen(-1040, 950); if (!binnen(STAD.gracht, x, z) && vrijRond(x, z, 3)) rij.push([[x, 0, z], G.tussen(5, 10)]); } for (const [x, z] of STAD.wijk.tuin) for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const p2 = [x + i * 8 - 16, z + j * 8 - 16]; if (vrijRond(...p2, 1.5)) rij.push([[p2[0], 0, p2[1]], G.tussen(3.6, 5)]); }
  const bomen = [...kerkhof, ...info.boom, ...rij, ...info.walboom], kruin = [], N = [], UV = [], q = new THREE.Quaternion(), v = new THREE.Vector3(), rb = toeval(77);
  const bollen = [[0, .74, 0, .27], [.2, .6, .05, .22], [-.19, .63, .1, .23], [.03, .58, -.21, .22], [-.05, .57, .22, .2], [.12, .86, -.08, .16], [-.12, .82, -.06, .18]];
  for (let i = 0; i < 126; i++) { const B = bollen[i % 7], n = new THREE.Vector3(rb() - .5, rb() - .5, rb() - .5).normalize(), d = B[3] * Math.pow(rb(), .4), s = rb.tussen(.085, .14), p = [B[0] + n.x * d, B[1] + n.y * d, B[2] + n.z * d]; q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(rb() - .5, rb() - .5, rb() - .5).multiplyScalar(1.6).add(n).normalize()); n.set(p[0] * 1.6 + n.x * .5, (p[1] - .62) * 2 + n.y * .5 + .2, p[2] * 1.6 + n.z * .5).normalize();
    const h = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (const j of [0, 1, 2, 0, 2, 3]) { v.set(h[j][0] * s, h[j][1] * s, 0).applyQuaternion(q); kruin.push(p[0] + v.x, p[1] + v.y, p[2] + v.z); N.push(n.x, n.y, n.z); UV.push((h[j][0] + 1) / 2, (h[j][1] + 1) / 2); } }
  const kg = new THREE.BufferGeometry(); kg.setAttribute('position', new THREE.Float32BufferAttribute(kruin, 3)); kg.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); kg.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  const bladM = sfeer(new THREE.MeshLambertMaterial({ map: blad(), alphaTest: .45, side: THREE.DoubleSide }), { sleutel: 'blad', vNormaal: '', vPlek: 'transformed.xz += vec2(sin(uT*1.4+instanceMatrix[3].x+position.y*9.),cos(uT*1.1+instanceMatrix[3].z+position.x*9.))*.006*uWind*uWind;' });
  bladM.onBeforeCompile = (oud => s => { oud(s); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); })(bladM.onBeforeCompile);
  const stamG = voegSamen([{ g: cil(.028, .05, .5, 7).translate(0, .25, 0) }, plaats(cil(.012, .024, .34, 5), [1, 1, 1], .07, .56, 0, 0, 0, -.5), plaats(cil(.012, .024, .34, 5), [1, 1, 1], -.06, .58, .04, .3, 0, .45), plaats(cil(.012, .022, .3, 5), [1, 1, 1], 0, .62, -.06, -.4)]);
  // dichtbij een volle kruin, ver weg twee eenvoudige bollen; de lijst wordt bijgewerkt als je een stuk verder bent
  const ruw = (g, k) => { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const h = Math.sin(P.getX(i) * 91 + P.getY(i) * 47 + P.getZ(i) * 73) * .035; P.setXYZ(i, P.getX(i) * (1 + h * 3), P.getY(i) + h, P.getZ(i) * (1 - h * 2)); } g.computeVertexNormals(); return { g, k }; };
  const verG = voegSamen([ruw(new THREE.IcosahedronGeometry(.3, mooi?1:0).scale(1.12, .95, 1.12).translate(0, .64, 0), [1, 1, 1]), { g: cil(.03, .05, .45, 4).translate(0, .22, 0), k: [.22, .2, .18] }]);
  const nB = bomen.length, nDicht = 1100, kr = simpel(kg, nDicht, bladM), st = simpel(stamG, nDicht, vlakM({ color: '#4a3a2c' })), ver = simpel(verG, nB, vlakM({ vertexColors: true })); for (const m of [kr, st, ver]) m.frustumCulled = false;
  const herfst = ['#8f7434', '#7f6432', '#737034', '#85562c', '#94803c', '#5f6832', '#76582e', '#56632f', '#66692f'], bm = new Float32Array(nB * 16), bk = []; bomen.forEach((b, i) => { const s = b[1], sx = s * r.tussen(.9, 1.15); O.position.set(...b[0]); O.position.y += peil(b[0][0], b[0][2]); O.rotation.set(0, r() * 6, 0); O.scale.set(sx, s, sx); O.updateMatrix(); O.matrix.toArray(bm, i * 16); bk.push(KL.set(r.kies(herfst)).multiplyScalar(r.tussen(1.1, 1.6)).clone()); if (s > 6) L.bots.push([[-.3, -.3], [.3, -.3], [.3, .3], [-.3, .3]].map(e => [b[0][0] + e[0], b[0][2] + e[1]])); });
  kr.setColorAt(0, bk[0]); ver.setColorAt(0, bk[0]); const kV = bk.map(k => k.clone().multiplyScalar(.36)); let bx = 1e9, by = 0, bz = 0; const bomenBij = c => { if ((bx - c.x) ** 2 + (by - c.y) ** 2 + (bz - c.z) ** 2 < 150) return; bx = c.x; by = c.y; bz = c.z; let a = 0, e = 0; const R2 = boomStraal ** 2; for (let i = 0; i < nB; i++) { const d = (bm[i * 16 + 12] - bx) ** 2 + (bm[i * 16 + 14] - bz) ** 2 + by * by; if (d < R2 && a < nDicht) { for (const m of [kr, st]) m.instanceMatrix.array.set(bm.subarray(i * 16, i * 16 + 16), a * 16); bk[i].toArray(kr.instanceColor.array, a * 3); a++; } else if (!licht || d < 465 * 465) { ver.instanceMatrix.array.set(bm.subarray(i * 16, i * 16 + 16), e * 16); kV[i].toArray(ver.instanceColor.array, e * 3); e++; } } kr.count = st.count = a; ver.count = e; for (const m of [kr, st, ver]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } };
  // ---- molenwieken, schepen, koeien en linnen op de bleek ----
  const wb = new Bak(); for (let i = 0; i < 4; i++) { const c = Math.cos(i * 1.5708), t = Math.sin(i * 1.5708), f = (u, y, v) => [u * c - y * t, u * t + y * c, v]; f.richting = f; wb.doos(f, -.11, .11, 0, 9.4, -.1, .1, HOUT, { onder: true }); for (let y = 1.8; y < 9.4; y += .52) wb.doos(f, .1, 1.75, y, y + .05, -.03, .03, tint(HOUT, 1.2)); wb.doos(f, 1.7, 1.76, 1.8, 9.3, -.03, .03, tint(HOUT, 1.2)); for (const n of [-1, 1]) wb.vlak([f(.12, 2, .05 * n), f(1.6, 2, .05 * n), f(1.6, 9.1, .05 * n), f(.12, 9.1, .05 * n)], GLAD, rgb('#b9ad92'), [0, 0, n]); }
  const wiek = simpel(wb.geometrie(), info.stad.molens.length, vlakM({ vertexColors: true })); wiek.frustumCulled = false;
  const vloot = maakVloot({ groep, vlakM, mat, figuren, maakMan, maakVrouw, lijst: info.stad.schepen, U, mooi, WATER: -1.5, nat: info.stad.nat }); L.tij = 0;
  { const lap = []; for (const [f, w] of info.bleek) { const wit = r(); for (let t = 0; t < 5; t++) { const L = w * r.tussen(.86, 1), o = f(w / 2, 0, .55 + t * 1.12), a = f.richting(1, 0, 0); lap.push([o[0], o[2], Math.atan2(-a[2], a[0]), L, wit]); } } const m = simpel(new THREE.PlaneGeometry(1, .72).rotateX(-Math.PI / 2), lap.length, vlakM({ color: '#ffffff' }), false), A = new THREE.Color('#8f8468'), B = new THREE.Color('#b9b098'); lap.forEach(([x, z, h, L, wit], i) => { O.position.set(x, peil(x, z) + .08, z); O.rotation.set(0, h, 0); O.scale.set(L, 1, r.tussen(.92, 1.05)); O.updateMatrix(); m.setMatrixAt(i, O.matrix); m.setColorAt(i, KL.copy(A).lerp(B, Math.min(1, wit + r() * .15))); }); }
  { const l = []; for (let i = 0; i < 4000 && l.length < 70; i++) { const x = r.tussen(-1060, 1280), z = r.tussen(-1030, 940); if (!binnen(STAD.gracht, x, z) && vrijRond(x, z, 2)) for (let j = 0; j < 4; j++) l.push([x + r.tussen(-9, 9), z + r.tussen(-9, 9)]); } const m = figuren(koeGeo(), mat, l.length); groep.add(m); stil.push([m,l]); l.forEach((q, i) => { zet(m, i, [q[0], 0, q[1]], r.tussen(.9, 1.1), r() * 6); m.setColorAt(i, KL.set(r.kies(['#7a3a20', '#5a2c1a', '#2a221c', '#c9bda6', '#8a5a3a']))); m.geometry.attributes.gang.setXYZ(i, r() * 6, .6, .03); }); }
  // grafzerken
  const zerk = simpel(new THREE.BoxGeometry(.8, 1, .14), 80, vlakM({ color: '#6a6657' })); for (let i = 0; i < 80; i++) { let x, z2, k = 0; do { x = r.tussen(-60, 150); z2 = r.tussen(-235, -75); } while (!info.kerkhof(x, z2) && k++ < 60); O.position.set(x, peil(x, z2) + r.tussen(.1, .35), z2); O.rotation.set(r.tussen(-.1, .1), r.tussen(-.3, .3) + .5, r.tussen(-.08, .08)); O.scale.setScalar(r.tussen(.8, 1.1)); O.updateMatrix(); zerk.setMatrixAt(i, O.matrix); }

  // ---- mensen ----
  const volk = [], soort = {}, meshes = []; for (const [naam, q] of Object.entries(SOORTEN)) { const n = Math.round(q.n * (mooi ? 1.7 : .6)), ms = q.maak.map(f => figuren(f(), mat, Math.ceil(n / q.maak.length) + (naam === 'sjouwer' || naam === 'knecht' ? 40 : /soldaat|burger|heer|student|dame/.test(naam) ? 26 : 1))); soort[naam] = { ...q, n, ms, naam, nr: 0 }; groep.add(...ms); meshes.push(...ms); }
  // wandelroutes over de kades aan weerszijden van de diepen
  const kades = []; for (const v of STAD.vaart) if (v.n !== 'Oude stadsgracht') for (const w of [-1, 1]) { let run = []; const af = () => { let L2 = 0; for (let i = 1; i < run.length; i++) L2 += Math.hypot(run[i][0] - run[i - 1][0], run[i][1] - run[i - 1][1]); if (L2 > 24) kades.push({ p: run, b: 5 }); run = []; };
    for (let i = 0; i < v.p.length - 1; i++) { const A = v.p[i], C = v.p[i + 1], l = Math.hypot(C[0] - A[0], C[1] - A[1]), nx = -(C[1] - A[1]) / l * w, nz = (C[0] - A[0]) / l * w; for (let t = 0; t < l; t += 5) { const x = A[0] + (C[0] - A[0]) * t / l, z = A[1] + (C[1] - A[1]) * t / l; let q = null; for (let d = v.b / 2 + 1; d < v.b / 2 + 9 && !q; d += .5) { const P = e => [x + nx * (d + e), z + nz * (d + e)]; if (binnen(STAD.wal[6], ...P(0)) && [-1.6, 0, 1.6].every(e => !bezet(...P(e)))) q = P(0); } if (q && (!run.length || Math.hypot(q[0] - run[run.length - 1][0], q[1] - run[run.length - 1][1]) < 8)) run.push(q); else { af(); if (q) run.push(q); } } } af(); }
  const straten = [...KAART.straten, ...STAD.straten.filter(s => s.nu), ...info.landweg, ...kades].map(s => { const len = []; let t = 0; for (let i = 0; i < s.p.length - 1; i++) { len.push(t); t += Math.hypot(s.p[i + 1][0] - s.p[i][0], s.p[i + 1][1] - s.p[i][1]); } len.push(t); return { p: s.p, nu: s.nu, len, L: t, b: s.b || (/Markt/.test(s.nu) ? 14 : 8) }; });
  const kiesStraat = () => { let x = r() * straten.reduce((a, s) => a + s.L * (s === straten[0] ? 5 : 1), 0); for (const s of straten) if ((x -= s.L * (s === straten[0] ? 5 : 1)) < 0) return s; return straten[0]; };
  const nieuw = (S2, kans = .32) => { const p = { m: S2.ms[S2.nr++ % S2.ms.length], soort: S2, s: S2.kind ? r.tussen(.5, .76) : r.tussen(.91, 1.07), dik: S2.kind ? 1 : r.tussen(.9, 1.16), v: 0 }; const KK = (l, a, b) => KL.set(r.kies(l)).multiplyScalar(r.tussen(a, b)).toArray(); p.k2 = KK(S2.kl2, .8, 1.25); p.k3 = KK(HAARKL, .85, 1.15); p.k4 = KK(SCHORTEN, .85, 1.05); let gz = 1; if (S2.wijk.includes('markt') && r.kans(kans) && L.kraamPlek.length) { gz = 0; for (let k = 0; k < 12; k++) { const [x, z2, h] = r.kies(L.kraamPlek), fr = kaderHoek(x, z2, h), klant = r.kans(.72), a = fr(r.tussen(-1.6, 1.6), 0, klant ? r.tussen(-2.7, -1.6) : .75); p.x = a[0]; p.z = a[2]; p.h = Math.atan2(...(d => [d[0], d[2]])(fr.richting(0, 0, klant ? 1 : -1))) + r.tussen(-.5, .5) + (klant && r.kans(.3) ? 1.4 : 0); if (!volk.some(o => o.v === 0 && Math.hypot(o.x - p.x, o.z - p.z) < .7)) break; } }
    else { for (let k = 0; k < 6; k++) { p.st = kiesStraat(); const q = p.st.p[p.st.p.length >> 1]; if (S2.wijk.includes(wijkVan(q[0], q[1]))) break; } p.t = r() * p.st.L; p.zijde = r.tussen(-1.9, 1.9); p.v = (S2.kind ? r.tussen(1.2, 2.2) : r.tussen(.75, 1.4)) * r.kies([-1, 1]); } p.kl = KL.set(r.kies(S2.kl)).multiplyScalar(r.tussen(.75, 1.3)).clone(); p.gang = [r() * 6, Math.abs(p.v) * 4.6 || 1, gz || .02]; p.vroeg = r(); return p; };
  for (const S2 of Object.values(soort)) for (let i = 0; i < S2.n; i++) volk.push(nieuw(S2));
  { const kd = volk.filter(p => p.soort.kind); for (let i = 0; i < 9 && i < kd.length; i++) { const mid = [[30, 4], [-64, 26], [8, -22]][i % 3], w = i * 2.1; Object.assign(kd[i], { st: null, x: mid[0], z: mid[1], h: 0, v: 1.9, ring: [mid[0], mid[1], 1.6 + (i % 3) * .9, w, .9 + (i % 2) * .5], gang: [i, 8, 1] }); } }
  const T0 = L.taferelen; for (const q of T0.paden) { const st = { y: q.y, p: q.p, len: [0, Math.hypot(q.p[1][0] - q.p[0][0], q.p[1][1] - q.p[0][1])], L: Math.hypot(q.p[1][0] - q.p[0][0], q.p[1][1] - q.p[0][1]) }; for (let i = 0; i < q.n; i++) { const S2 = soort[q.soort]; if (volk.filter(p => p.soort === S2 && p.vastPad).length > 66) continue; const p = nieuw(S2, 0); Object.assign(p, { st, t: r() * st.L, zijde: i * .7 - .35, v: r.tussen(.7, 1), vastPad: true, lossing: i === 0 ? q.lossing : null, vroeg: r() * .5 }); p.gang = [r() * 6, 4, 1]; volk.push(p); } }
  // wie ver weg is, duikt weer op in een straat bij jou in de buurt
  const punten = []; for (const s of straten) for (let t = 4; t < s.L; t += 9) { let i = 0; while (i < s.p.length - 2 && t > s.len[i + 1]) i++; const k = (t - s.len[i]) / (s.len[i + 1] - s.len[i]), a = s.p[i], b = s.p[i + 1]; punten.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, s, t]); }
  const stilBij = (q, c) => { const [m, l] = q; if (!q[2]) { q[2] = m.instanceMatrix.array.slice(); q[3] = m.instanceColor.array.slice(); q[4] = m.geometry.attributes.gang.array.slice(); q[5] = ['kl2', 'kl3', 'kl4'].map(k => [m.geometry.attributes[k], m.geometry.attributes[k].array.slice()]); } let n = 0; const R2 = (c.y > 40 ? stilStraal * 1.5 : stilStraal) ** 2, M2 = m.instanceMatrix.array, C2 = m.instanceColor.array, G2 = m.geometry.attributes.gang.array; for (let i = 0; i < l.length; i++) { if (l[i][2]===true && (!L.beleg || L.ontzet)) continue;
    if (L.beleg && l[i][2]!==true && !l[i][3] && zuidfront(l[i][0],l[i][1])) continue; if ((l[i][0] - c.x) ** 2 + (l[i][1] - c.z) ** 2 > R2) continue; for (let k = 0; k < 16; k++) M2[n * 16 + k] = q[2][i * 16 + k]; for (let k = 0; k < 3; k++) { C2[n * 3 + k] = q[3][i * 3 + k]; G2[n * 3 + k] = q[4][i * 3 + k]; for (const [a, o] of q[5]) a.array[n * 3 + k] = o[i * 3 + k]; } n++; } m.count = n; m.visible = n > 0; for (const [a] of q[5]) a.needsUpdate = true; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = m.geometry.attributes.gang.needsUpdate = true; };
  let wissel = 0; const haalTerug = (lijst, c) => { if (c.y > 120) return; let buurt = null, dichtbij = null; for (const p of lijst) { if (!p.st || p.vastPad || p.x == null || (p.x - c.x) ** 2 + (p.z - c.z) ** 2 < 240 * 240) continue; buurt ??= punten.filter(q => { const d = (q[0] - c.x) ** 2 + (q[1] - c.z) ** 2; return d > 38 * 38 && d < 200 * 200; }); dichtbij ??= lijst.filter(o => o.x != null && (o.x - c.x) ** 2 + (o.z - c.z) ** 2 < 240 * 240).length; if (!buurt.length || dichtbij++ > Math.min(buurt.length * .9, licht?85:210)) return; let q = null; for (let k = 0; k < 7; k++) { const i1 = buurt[Math.random() * buurt.length | 0], i2 = buurt[Math.random() * buurt.length | 0], af = i => (i[0] - c.x) ** 2 + (i[1] - c.z) ** 2; const i3 = buurt[Math.random() * buurt.length | 0]; q = af(i1) < af(i2) ? i1 : i2; if (af(i3) < af(q)) q = i3; const w = q[4] ??= wijkVan(q[0], q[1]); if (p.breed ? q[2].b >= p.breed : !p.soort || p.soort.wijk.includes(w) || k > 1 && Math.random() < (w === 'arm' || w === 'rijk' ? .06 : .3)) break; } if (p.breed && q[2].b < p.breed || q[2].nu===null || L.beleg && zuidfront(q[0],q[1])) continue; p.st = q[2]; p.t = q[3]; p.x = p.z = null; p.h = 0; } };
  // handelaren bij de paarden, een grafdelver op het kerkhof
  const vast = []; L.paardenRij.forEach((q, i) => vast.push({ p: q.man, h: q.mh, k: STOF_MAN[(i * 2 + 1) % 9] })); { let x, z2, k = 0; do { x = r.tussen(0, 90); z2 = r.tussen(-190, -120); } while ((!info.kerkhof(x, z2) || L.padAfstand(x, z2) < 4) && k++ < 80); vast.push({ p: [x, 0, z2], h: 1, k: '#4b3a26' }); const g = kader(x + .9, z2 + .6, 1, 0, 0, 1), hb = new Bak(); hb.kolom(g, 0, 0, 0, .55, .9, .15, 9, rgb('#4a3824')); hb.doos(g, -2.1, -1.3, .01, .03, -1.6, .2, rgb('#140f0a')); hb.kolom(g, .1, 0, .4, 1.7, .025, .025, 5, HOUT); const hm = new THREE.Mesh(hb.geometrie(), vlakM({ vertexColors: true })); hm.castShadow = true; groep.add(hm); }
  const vm2 = figuren(maakMan({ stil: true, laarzen: true, hoed: 'slap' }), mat, vast.length); groep.add(vm2); vast.forEach((q, i) => { zet(vm2, i, [q.p[0], 0, q.p[2]], 1, q.h); vm2.setColorAt(i, KL.set(q.k).multiplyScalar(1.3)); vm2.geometry.attributes.gang.setXYZ(i, i, 1, .03); });
  const VACHT = ['#3a2415', '#c9c0ae', '#6b4023', '#1f1813', '#8a5a30']; L.paardenRij.forEach((q, i) => { const m = figuren(paardGeo(VACHT[i]), mat, 1); groep.add(m); zet(m, 0, [q.p[0], 0, q.p[2]], r.tussen(.95, 1.06), q.h); m.geometry.attributes.gang.setXYZ(0, i * 2, .7, .04); });
  // honden, varkens en kippen
  const hond = figuren(hondGeo(), mat, 14), varken = figuren(varkenGeo(), mat, 9), kip = figuren(kipGeo(), mat, 60); groep.add(hond, varken, kip); const dier = []; for (let i = 0; i < 14; i++) { const p = { m: hond, i, st: kiesStraat(), zijde: r.tussen(-2.2, 2.2), v: r.tussen(1.2, 2.3) * r.kies([-1, 1]), s: r.tussen(.75, 1.15) }; p.t = r() * p.st.L; hond.setColorAt(i, KL.set(r.kies(['#6a4526', '#c9b48a', '#2a221c', '#8a6a44', '#b09a78']))); hond.geometry.attributes.gang.setXYZ(i, r() * 6, Math.abs(p.v) * 7, 1); dier.push(p); }
  for (let i = 0; i < 9; i++) { const p = { m: varken, i, st: straten[(12 + i * 2) % straten.length], zijde: r.tussen(-1.6, 1.6), v: .35 * r.kies([-1, 1]), s: r.tussen(.7, 1.05) }; p.t = r() * p.st.L; varken.setColorAt(i, KL.set(r.kies(['#b89a7c', '#a8896a', '#8a7058']))); varken.geometry.attributes.gang.setXYZ(i, r() * 6, 3.4, .7); dier.push(p); }
  for (let i = 0; i < 60; i++) { let x, z2, k = 0; if (i % 5 === 0) do { const s = straten[(3 + i) % straten.length], t = r() * (s.p.length - 1) | 0, a = s.p[t], b = s.p[t + 1], q3 = r(); kip.mid = [a[0] + (b[0] - a[0]) * q3 + r.tussen(-2, 2), a[1] + (b[1] - a[1]) * q3 + r.tussen(-2, 2)]; } while (bezet(...kip.mid) && k++ < 20); k = 0; do { x = kip.mid[0] + r.tussen(-1.6, 1.6); z2 = kip.mid[1] + r.tussen(-1.6, 1.6); } while (bezet(x, z2) && k++ < 10); dier.push({ m: kip, i, x, z: z2, h: r() * 6, v: 0, s: r.tussen(.9, 1.2), pik: r() * 9 }); kip.setColorAt(i, KL.set(r.kies(['#8a4a22', '#e0d8c4', '#2a221c', '#b0702e']))); kip.geometry.attributes.gang.setXYZ(i, 0, 1, 0); }
  // kruiwagens met iemand erachter
  const kb = new Bak(), kf = kader(0, 0, 1, 0, 0, 1); kb.doos(kf, -.32, .32, .42, .47, .5, 1.35, HOUT, { onder: true }); for (const u of [-.34, .3]) { kb.doos(kf, u, u + .04, .47, .75, .5, 1.35, tint(HOUT, 1.2)); kb.doos(kf, u, u + .04, .5, .56, .1, 1.6, DH, { onder: true }); kb.doos(kf, u, u + .04, 0, .45, .55, .6, DH); } kb.doos(kf, -.32, .32, .47, .7, 1.3, 1.35, HOUT); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, b = (i + 1) / 10 * 6.283; for (const e of [-.03, .03]) kb.vlak([kf(e, .24, 1.62), kf(e, .24 + Math.sin(a) * .24, 1.62 + Math.cos(a) * .24), kf(e, .24 + Math.sin(b) * .24, 1.62 + Math.cos(b) * .24)], null, DH, [e, 0, 0]); } for (let i = 0; i < 4; i++) kb.kolom(kf, (i % 2 - .5) * .3, .7 + (i >> 1) * .35, .47, .85, .16, .08, 7, rgb(['#8f7a55', '#6f7a3a', '#a88a42', '#8f7a55'][i]));
  const kruiw = simpel(kb.geometrie(), 14, vlakM({ vertexColors: true })), kruiers = volk.filter(p => p.soort.naam === 'knecht' && p.st && !p.vastPad).slice(0, 14); kruiw.frustumCulled = false; for (const p of kruiers) p.v = Math.sign(p.v) * .95;
  // wagens, sleden en koetsen, elk met een paard ervoor en iemand ernaast
  const wiel = (bak, f, u, v, R) => { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832, c = (i + 1) / 14 * 6.2832, p = (t, q, e) => f(u + e, R + Math.sin(t) * q, v + Math.cos(t) * q); for (const e of [-.04, .04]) { bak.vlak([p(a, R, e), p(c, R, e), p(c, R * .84, e), p(a, R * .84, e)], null, DH, f.richting(e, 0, 0)); if (i % 2) bak.vlak([p(a, R * .86, e), p(a + .12, R * .86, e), p(a, .05, e)], null, HOUT, f.richting(e, 0, 0)); } bak.vlak([p(a, R, -.04), p(c, R, -.04), p(c, R, .04), p(a, R, .04)], null, DH, f.richting(0, Math.sin(a), Math.cos(a))); } bak.doos(f, u - .1, u + .1, R - .08, R + .08, v - .08, v + .08, HOUT, { onder: true }); };
  const bomen2 = (bak, f, y) => { for (const u of [-.52, .48]) bak.doos(f, u, u + .05, y, y + .07, -3.4, -1.2, HOUT, { onder: true }); }, F0 = kader(0, 0, 1, 0, 0, 1), vorm2 = { hooi: L.wagen };
  { const b2 = vorm2.graan = new Bak(); b2.doos(F0, -.8, .8, .75, .84, -1.5, 1.6, HOUT, { onder: true }); for (const u of [-.84, .76]) b2.doos(F0, u, u + .08, .84, 1.3, -1.5, 1.6, tint(HOUT, 1.25)); bomen2(b2, F0, .78); for (const u of [-1, 1]) for (const v of [-.85, .95]) wiel(b2, F0, u, v, .6); b2.leegTot=b2.p.length/3; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { b2.kolom(F0, j * .72 - .36, -1.1 + i * .7, .84, 1.12, .32, .37, 8, rgb('#a08a62')); b2.kolom(F0, j * .72 - .36, -1.1 + i * .7, 1.12, 1.42, .37, .2, 8, rgb('#ab966e')); } }
  { const b2 = vorm2.slee = new Bak(); for (const u of [-.5, .42]) { b2.doos(F0, u, u + .08, 0, .16, -1.1, 1.3, tint(HOUT, 1.3)); b2.vlak([F0(u, 0, -1.1), F0(u + .08, 0, -1.1), F0(u + .08, .4, -1.45), F0(u, .4, -1.45)], null, HOUT, [0, 0, -1]); } b2.doos(F0, -.55, .55, .16, .24, -1, 1.2, HOUT, { onder: true }); bomen2(b2, F0, .42); b2.leegTot=b2.p.length/3; for (let i = 0; i < 3; i++) { b2.kolom(F0, 0, -.7 + i * .72, .24, .68, .28, .34, 10, rgb('#75522e')); b2.kolom(F0, 0, -.7 + i * .72, .68, 1.12, .34, .28, 10, rgb('#664728')); for (const q of [.36, .92]) b2.kolom(F0, 0, -.7 + i * .72, q, q + .05, .33, .33, 10, DH); } }
  { const b2 = vorm2.koets = new Bak(), kl = rgb('#2a1c18'), goud = rgb('#a8863a'); for (const u of [-1, 1]) { wiel(b2, F0, u, -1, .5); wiel(b2, F0, u, 1.3, .72); } b2.doos(F0, -.1, .1, .55, .68, -1.2, 1.5, HOUT, { onder: true }); b2.doos(F0, -.75, .75, .8, 1.5, -.65, 1.05, kl, { onder: true }); for (const u of [-.72, .68]) for (const v of [-.62, .98]) b2.doos(F0, u, u + .06, 1.5, 2.25, v, v + .06, kl); b2.doos(F0, -.85, .85, 2.25, 2.34, -.8, 1.2, kl, { onder: true }); b2.kolom(F0, 0, .2, 2.34, 2.6, 1, .3, 8, tint(kl, 1.4)); for (const u of [-.76, .76]) b2.doos(F0, u - .015, u + .015, .95, 1.4, -.45, .85, rgb('#5a2a20')); for (const y of [.8, 1.47]) b2.doos(F0, -.77, .77, y, y + .04, -.67, 1.07, goud); b2.doos(F0, -.45, .45, 1.05, 1.15, -1.5, -.9, HOUT, { onder: true }); bomen2(b2, F0, .72); }
  const breed=straten.filter(s=>s.b>=8 && s.L>45 && s.nu);
  const voer=vrachtritten(POORT),vm3={};
  // Op de terugrit zijn zakken en vaten gelost.
  for(const [k,vorm] of Object.entries(vorm2)){
    const geo=vorm.geometrie(), n=voer.filter(q=>q.k===k).length;
    vm3[k]=simpel(geo,n,vlakM({vertexColors:true}));
    vm3[k].frustumCulled=false;
    if(vorm.leegTot){
      const leeg=geo.clone();
      leeg.setDrawRange(0,vorm.leegTot);
      vm3[k+'Leeg']=simpel(leeg,n,vm3[k].material);
      vm3[k+'Leeg'].frustumCulled=false;
    }
  }
  const nP = L.paardPlek.length, pr = figuren(paardGeo('#ffffff'), mat, nP + 9 + voer.length), VACHTEN = ['#5a3820', '#2b2019', '#8a6038', '#c9c0ae', '#6b4023', '#3a2415'], vo2 = figuren(maakMan({ hoed: 'slap', kraag: 'geen', last: 'stok' }), mat, voer.length); groep.add(pr, vo2); for (let i = 0; i < nP + 9 + voer.length; i++) pr.setColorAt(i, KL.set(r.kies(VACHTEN))); L.paardPlek.forEach((p, i) => { zet(pr, i, [p[0], p[1], p[2]], 1, p[3]); pr.geometry.attributes.gang.setXYZ(i, r() * 6, .8, .03); }); voer.forEach((q, i) => { vo2.setColorAt(i, KL.set(r.kies(['#5a4a32', '#39402c', '#4b3a26']))); vo2.geometry.attributes.gang.setXYZ(i, i, 4.4, .8); pr.geometry.attributes.gang.setXYZ(nP + 9 + i, i, q.k === 'koets' ? 5 : 3.5, .6); });
  const ruiters = Array.from({ length: 9 }, (_, i) => { const st = r.kies(breed); return { i: nP + i, st, t: r() * st.L, v: r.tussen(1.6, 2.6) * r.kies([-1, 1]), zijde: .7, breed: 8 }; }), rm = figuren(maakMan({ mantel: true, laarzen: true, pluim: true }), mat, 9); groep.add(rm); ruiters.forEach((q, i) => { pr.geometry.attributes.gang.setXYZ(q.i, i, 5.2, .75); rm.geometry.attributes.gang.setXYZ(i, 0, 1, 0); rm.setColorAt(i, KL.set(r.kies(['#5a2a1e', '#2f3a44', '#3a3024', '#1f1d1c']))); });
  // mensen op een vaste plek, ossen op de markt en eenden op het water
  const vastM = {}; for (const [k, maak] of Object.entries(VAST)) { const l = T0.vast.filter(q => q.s === k); if (!l.length) continue; const m = figuren(maak(), mat, l.length); vastM[k] = m; groep.add(m); stil.push([m, l.map(q => [q.x, q.z, !!q.beleg, /schildwacht|musketier|busschieter/.test(k)])]); l.forEach((q, i) => { zet(m, i, [q.x, q.y || 0, q.z], r.tussen(.95, 1.04), q.h); m.setColorAt(i, KL.set(r.kies(/schildwacht|musketier|busschieter/.test(k) ? ['#6b2f22', '#7a4a2a'] : /vrouw|ster/.test(k) ? ['#6b3228', '#36495a', '#5a4a34', '#424b3a', '#7a5638'] : STOF_MAN)).multiplyScalar(1.2)); { const A = m.geometry.attributes, z = (a, l) => a.setXYZ(i, ...KL.set(r.kies(l)).toArray()); z(A.kl2, ['#3a332a', '#5a2f2a', '#2e3c48', '#5a4a38', '#6a5a44', '#3c4438']); z(A.kl3, HAARKL); z(A.kl4, SCHORTEN); } m.geometry.attributes.gang.setXYZ(i, r() * 6, k === 'smid' ? 7 : 1.2, k === 'smid' ? .8 : .025); }); }
  { const m = figuren(koeGeo(), mat, T0.koeien.length); groep.add(m); stil.push([m, T0.koeien]); T0.koeien.forEach((q, i) => { zet(m, i, [q[0], 0, q[1]], q[3], q[2]); m.setColorAt(i, KL.set(r.kies(['#7a3a20', '#5a2c1a', '#2a221c', '#c9bda6', '#8a5a3a']))); m.geometry.attributes.gang.setXYZ(i, r() * 6, .7, .03); }); const sc = figuren(koeGeo(), mat, Math.max(1, T0.schapen.length)); groep.add(sc); stil.push([sc, T0.schapen]); T0.schapen.forEach((q, i) => { zet(sc, i, [q[0], 0, q[1]], q[3], q[2]); sc.setColorAt(i, KL.set(r.kies(['#d8d0bc', '#cfc6b0', '#e0d8c6', '#5a4c3c'])).multiplyScalar(1.15)); sc.geometry.attributes.gang.setXYZ(i, r() * 6, .8, .03); }); const wp = figuren(paardGeo('#ffffff'), mat, Math.max(1, T0.weidepaard.length)); groep.add(wp); stil.push([wp, T0.weidepaard]); T0.weidepaard.forEach((q, i) => { zet(wp, i, [q[0], 0, q[1]], q[3], q[2]); wp.setColorAt(i, KL.set(r.kies(VACHTEN))); wp.geometry.attributes.gang.setXYZ(i, r() * 6, .8, .03); }); const e = figuren(kipGeo(), mat, T0.eenden.length); groep.add(e); L.eend = [e, T0.eenden]; T0.eenden.forEach((q, i) => { q[3] = inTij(q[0], q[1]); zet(e, i, [q[0], -1.72, q[1]], 1.25, q[2]); e.setColorAt(i, KL.set(r.kies(['#8a7458', '#e4dfd2', '#5a4a38', '#6a5a44']))); e.geometry.attributes.gang.setXYZ(i, 0, 1, 0); }); }
  const opPad = (s, t) => { let i = 0; while (i < s.p.length - 2 && t > s.len[i + 1]) i++; const a = s.p[i], b = s.p[i + 1], D = s.len[i + 1] - s.len[i], k = (t - s.len[i]) / D; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, (b[0] - a[0]) / D, (b[1] - a[1]) / D]; };
  const dichtbij2 = info.vesting.dichtlijst = []; let volgnr = 0; // wie een open brug nadert, wacht tot de klep weer ligt
  const loop = (p, dt) => {
    p.wacht=false;
    if(p.pauze>0){p.pauze-=dt;p.wacht=true;return;}
    if(p.k && (p.t+p.v*dt<0 || p.t+p.v*dt>p.st.L)){
      p.pauze=p.v>0?7:4;
      p.v=-p.v;
      p.wacht=true;
      return;
    }
    if(p.k && dichtbij2.length && wachtOpBrug(p,dichtbij2)){p.wacht=true;return;}
    if (!p.k && dichtbij2.length && p.x != null && p.st && !p.st.y) for (const q of dichtbij2) { const dx = q.x - p.x, dz = q.z - p.z, D2 = dx * dx + dz * dz; p.nr ??= volgnr++ % 6; const R3 = 6 + p.nr * 1.3; if (D2 < R3 * R3 && D2 > 24 && dx * Math.sin(p.h) + dz * Math.cos(p.h) > 0) { p.wacht = true; return; } } p.t += p.v * dt; if (p.t < 0 || p.t > p.st.L) { const e = p.t < 0 ? p.st.p[0] : p.st.p.at(-1), buren = []; for (const s of straten) for (const [j, k] of [[0, 1], [s.p.length - 1, -1]]) if (s !== p.st && Math.hypot(s.p[j][0] - e[0], s.p[j][1] - e[1]) < 3) buren.push([s, k]); if (!p.vastPad && buren.length && Math.random() < .85) { const [s, k] = buren[Math.random() * buren.length | 0]; p.st = s; p.t = k > 0 ? .01 : s.L - .01; p.v = Math.abs(p.v) * k; } else { p.t = Math.max(.01, Math.min(p.st.L - .01, p.t)); p.v = -p.v; if (p.lossing && p.v < 0) p.lossing.stap = (p.lossing.stap + 1) % 5; } }
    const [x, z2, dx, dz] = opPad(p.st, p.t), s = Math.sign(p.v), nx = x - dz * p.zijde, nz = z2 + dx * p.zijde, h = Math.atan2(dx * s, dz * s); if (p.x == null) { p.x = nx; p.z = nz; p.h = h; } const e = Math.min(1, dt * 2.5); p.x += (nx - p.x) * e; p.z += (nz - p.z) * e; let d = h - p.h; d = Math.atan2(Math.sin(d), Math.cos(d)); p.h += d * Math.min(1, dt * 5); };

  // ---- rook ----
  const per = 7, nR = info.rook.length * per, rg = new THREE.InstancedBufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); rg.setIndex([0, 1, 2, 0, 2, 3]); const ro = new Float32Array(nR * 4); info.rook.forEach((p, i) => { for (let j = 0; j < per; j++) ro.set([p[0], p[1] + peil(p[0], p[2]), p[2], j / per + r() * .1 + i * .37], (i * per + j) * 4); }); rg.setAttribute('bron', new THREE.InstancedBufferAttribute(ro, 4)); rg.instanceCount = nR;
  const rookM = new THREE.ShaderMaterial({ uniforms: { ...U, uMap: { value: rook() } }, transparent: true, depthWrite: false, vertexShader: `attribute vec4 bron; uniform float uT,uWind; varying vec2 q; varying float a; void main(){ float l=fract(uT*.055+bron.w); vec3 p=bron.xyz+vec3(l*l*9.*uWind+sin(l*7.+bron.w*9.)*.4*l, l*8.5/(.6+.4*uWind), l*l*5.*uWind); vec4 m=viewMatrix*vec4(p,1.); float s=mix(.3,2.8,l), c=cos(bron.w*20.+l), t=sin(bron.w*20.+l); m.xy+=mat2(c,t,-t,c)*position.xy*s; gl_Position=projectionMatrix*m; q=position.xy*.5+.5; a=smoothstep(0.,.06,l)*pow(1.-l,1.4)*.5; }`, fragmentShader: `uniform sampler2D uMap; uniform vec3 uMistKleur,uTop; varying vec2 q; varying float a; void main(){ float d=texture2D(uMap,q).a*a; gl_FragColor=vec4(mix(uMistKleur,uTop,.25)*.95,d); #include <tonemapping_fragment>\n #include <colorspace_fragment>\n }`.replace('d); #', 'd);\n #') });
  const rookMesh = new THREE.Mesh(rg, rookM); rookMesh.frustumCulled = false; rookMesh.renderOrder = 20; groep.add(rookMesh);

  // ---- kraaien om de toren ----
  const nK = 46, vg = new THREE.InstancedBufferGeometry(); vg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .28, 0, 0, -.25, .55, 0, -.08, 0, 0, .28, -.55, 0, -.08, 0, 0, -.25, -.06, 0, -.2, .06, 0, -.2, 0, 0, -.45], 3)); const vb = new Float32Array(nK * 4); for (let i = 0; i < nK; i++) vb.set([r.tussen(9, 46), r.tussen(46, 98), r.tussen(.12, .3) * r.kies([-1, 1]), r()], i * 4); vg.setAttribute('vlucht', new THREE.InstancedBufferAttribute(vb, 4)); vg.instanceCount = nK;
  const vm = sfeer(new THREE.MeshBasicMaterial({ color: '#16151a', side: THREE.DoubleSide }), { sleutel: 'kraai', vPars: 'attribute vec4 vlucht;', vPlek: `{ float a=uT*vlucht.z+vlucht.w*40.; transformed.y+=abs(position.x)*sin(uT*(8.+vlucht.w*5.)+vlucht.w*90.)*.75*smoothstep(-.4,.3,sin(uT*.5+vlucht.w*30.)); transformed*=.8; float c=cos(a),s=sin(a); float ri=sign(vlucht.z); vec3 t=transformed; transformed=vec3(c*t.x-s*t.z*ri, t.y, s*t.x+c*t.z*ri); transformed+=vec3(${KAART.pt.toren[0].toFixed(1)}+c*vlucht.x, vlucht.y+sin(uT*.4+vlucht.w*20.)*4., ${KAART.pt.toren[1].toFixed(1)}+s*vlucht.x*.8); }` }); const vo = new THREE.Mesh(vg, vm); vo.frustumCulled = false; groep.add(vo);

  // ---- regen ----
  const nD = 2600, dg = new THREE.BufferGeometry(), dp = new Float32Array(nD * 6), de = new Float32Array(nD * 2); for (let i = 0; i < nD; i++) { const x = r() * 40, y = r() * 22, z2 = r() * 40; dp.set([x, y, z2, x, y, z2], i * 6); de[i * 2 + 1] = 1; } dg.setAttribute('position', new THREE.BufferAttribute(dp, 3)); dg.setAttribute('eind', new THREE.BufferAttribute(de, 1));
  const dm = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: `attribute float eind; uniform float uT; void main(){ vec3 p=position+vec3(uT*2.4,-uT*17.,uT*1.2)-cameraPosition; p=mod(p,vec3(40.,22.,40.))-vec3(20.,11.,20.)+cameraPosition; p+=eind*vec3(-.07,.5,-.035); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`, fragmentShader: `uniform vec3 uMistKleur; uniform float uNat; void main(){ gl_FragColor=vec4(uMistKleur*1.3,.2*smoothstep(.6,1.,uNat));\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n }` }); const regen = new THREE.LineSegments(dg, dm); regen.frustumCulled = false; regen.renderOrder = 21; groep.add(regen);

  // Wissel de zichtafstanden ook na het laden, zonder de wereld te herbouwen.
  let boomStraal, stilStraal, loopStraal, licht;
  L.kiesBeeld = (beeld, mobiel) => {
    licht=beeld==="vlot" || mobiel && beeld!=="mooi";
    [boomStraal, stilStraal, loopStraal] = beeld === 'mooi' ? [205, 425, 330] :
      beeld === 'vlot' ? [65, 140, 115] : mobiel ? [80, 175, 150] : [145, 300, 240];
    bx = 1e9;
    wissel = 0;
  };
  L.kiesBeeld(mooi ? 'auto' : 'vlot', false);
  // De drager keert met lege handen terug. Dezelfde vracht verschijnt bij het
  // einde van het kadepad. Na vier leveringen begint het tafereel opnieuw.
  const dragers = volk.filter(p => p.lossing);
  const dozen = new Map();
  for (const p of dragers) {
    const k = p.lossing.waar;
    if (dozen.has(k)) continue;
    const v = { zak:[.43,.47,.33,'#b39a70'], turf: [.46,.23,.27,'#392718'], hout: [1.1,.16,.22,'#946341'],
      hooi: [.6,.36,.34,'#bd9846'], ton: [.35,.46,.35,'#744a31'], kist: [.5,.32,.32,'#916842'] }[k];
    const geo = k==='zak' ? zakG.clone().scale(.7,.7,.7).translate(0,-.235,0) : k === 'ton' ? new THREE.CylinderGeometry(.17,.17,v[1],10) : new THREE.BoxGeometry(...v.slice(0,3));
    const m = simpel(geo, dragers.filter(q => q.lossing.waar === k).length*5, vlakM({color:v[3]}));
    m.frustumCulled = false;
    dozen.set(k, { m, h:v[1] });
  }
  L.dragers=dragers;
  L.voer=voer;
  L.vloot=vloot;
  const [eend,eenden]=L.eend;
  const span=selectie([pr,vo2,rm,hond,varken,kip,kruiw,eend,...Object.values(vm3)]);
  const kijk=new THREE.Frustum(),blik=new THREE.Matrix4(),bol=new THREE.Sphere();
  const zichtbaar=(x,z,R=4,afstand=loopStraal)=>{
    if((x-camPos.x)**2+(z-camPos.z)**2+camPos.y**2>afstand**2)return false;
    bol.center.set(x,3,z);
    bol.radius=R+6;
    return kijk.intersectsSphere(bol);
  };
  let camPos,vorigeDag;
  const last=[f,t,z,md];
  const tel=new Map();

  L.verversWacht=(aan,ontzet)=>{ L.beleg=aan; L.ontzet=ontzet; wissel=0; };
  L.stap = (dt, cam, uur = 12) => {
    const werk=bedrijvigheid(uur),dag=werk>.1;
    camPos=cam.position;
    cam.updateMatrixWorld();
    kijk.setFromProjectionMatrix(blik.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    if(dag!==vorigeDag){wissel=0;vorigeDag=dag;}
    for(const m of last)m.visible=dag && !L.beleg;
    L.tij = tijStand(uur, U.uT.value);
    vloot.stap(dt,cam,L.tij,werk,L.beleg,licht);
     if (wissel % 24 === 0) for (const q of stil) stilBij(q, cam.position); bomenBij(cam.position); if (++wissel % 60 === 0) { haalTerug(volk, cam.position); haalTerug(dier, cam.position);  }
    info.stad.molens.forEach((q, i) => { O.position.set(...q.p); O.rotation.set(0, q.h, U.uT.value * q.v * (.4 + .5 * U.uWind.value) + q.f0, 'YXZ'); O.scale.setScalar(1); O.updateMatrix(); wiek.setMatrixAt(i, O.matrix); }); O.rotation.order = 'XYZ'; wiek.instanceMatrix.needsUpdate = true;
    regen.visible = U.uNat.value > .6;
    for(const m of meshes)tel.set(m,0);
    const druk = (.12 + werk * .9)*(L.beleg?.27:L.rustig?.66:1);
    for(const k of ['studentBoek','kruidenier','marktvrouw','bleekster','molenaar'])
      if(vastM[k])vastM[k].visible=vastM[k].count>0 && dag && !L.beleg;
    for (const {m} of dozen.values()) m.count = 0; // alleen mensen die je kunt zien, krijgen een plek in de lijst
    for (const p of volk) {
      p.getekend=false;
      p.gestremd=!!p.lossing && (stremming(p.lossing,L.beleg)||!dag);
      if(p.gestremd)continue;
      if (p.lossing) {
        const {m,h} = dozen.get(p.lossing.waar), [x,z] = p.lossing.erf;
        for (let j=0; j<p.lossing.stap; j++) zet(m,m.count++,[x, (j+.5)*h, z]);

      }
      if (p.volg) { const q = p.volg, s = Math.sin(q.h), k = Math.cos(q.h); p.x = q.x + k * p.zij - s * .1; p.z = q.z - s * p.zij - k * .1; p.h = q.h; } else if (p.ring) { const a = U.uT.value * p.ring[4] + p.ring[3], R2 = p.ring[2] * (1 + .25 * Math.sin(a * .37)); p.x = p.ring[0] + Math.cos(a) * R2; p.z = p.ring[1] + Math.sin(a) * R2; p.h = Math.atan2(-Math.sin(a), Math.cos(a)); } else if (p.st) loop(p, dt);
      const wacht=p.vastPad && p.soort.naam==='soldaat';
      if(p.x==null || !zichtbaar(p.x,p.z))continue;
      if(!wacht && (L.beleg && (zuidfront(p.x,p.z)||p.st?.nu===null) ||
          !p.lossing && (p.vroeg>druk*(p.st?1:1.6)||!p.st && (!dag||L.beleg))))continue;
      p.getekend=true;
      if (p.lossing && p.v > 0) {
        const {m} = dozen.get(p.lossing.waar);
        zet(m, m.count++, [p.x+.31*Math.sin(p.h), 1.03*p.s, p.z+.31*Math.cos(p.h)], 1, p.h);
      }
      const i = tel.get(p.m); tel.set(p.m, i + 1); zet(p.m, i, [p.x, p.st?.y ?? p.volg?.st?.y ?? (p.st || p.volg ? brugHoogte(p.x, p.z) : 0), p.z], p.s * p.dik, p.h, p.s); p.m.setColorAt(i, p.kl); { const A = p.m.geometry.attributes; A.kl2.setXYZ(i, ...p.k2); A.kl3.setXYZ(i, ...p.k3); A.kl4.setXYZ(i, ...p.k4); } p.m.geometry.attributes.gang.setXYZ(i, p.gang[0], p.gang[1], p.wacht ? .03 : p.gang[2]); }
    for (const {m} of dozen.values()) m.instanceMatrix.needsUpdate = true;
    for (const [m, n] of tel) { m.count = n; m.visible = n > 0; for (const k of ['kl2', 'kl3', 'kl4']) m.geometry.attributes[k].needsUpdate = true; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = m.geometry.attributes.gang.needsUpdate = true; }
    span.begin();
    for(let i=0;i<eenden.length;i++){
      const [x,z,h,tij]=eenden[i];
      if(zichtbaar(x,z,2,licht?85:180))zet(eend,span.plaats(eend,i),[x,-1.72+(tij?L.tij:0),z],1.25,h);
    }
    for (const p of dier) { if (p.st) loop(p, dt); else { const t = U.uT.value * .5 + p.pik; p.h += Math.sin(t * 1.7) * dt * .8; } if(!zichtbaar(p.x,p.z) || L.beleg && zuidfront(p.x,p.z))continue;
      const slot=span.plaats(p.m,p.i);
      zet(p.m, slot, [p.x, p.st ? brugHoogte(p.x, p.z) : 0, p.z], p.s, p.h); if (p.m === kip) { O.rotation.set(Math.max(0, Math.sin(U.uT.value * 3 + p.pik * 7)) * .7 * (Math.sin(U.uT.value * .6 + p.pik) > 0 ? 1 : 0), p.h, 0, 'YXZ'); O.updateMatrix(); kip.setMatrixAt(slot, O.matrix); O.rotation.order = 'XYZ'; } }
    for(const p of kruiers)if(p.getekend)zet(kruiw,kruiw.count++,[p.x,brugHoogte(p.x,p.z),p.z],1,p.h);
    for(const [i,p] of L.paardPlek.entries())if(zichtbaar(p[0],p[2]))zet(pr,span.plaats(pr,i),p,1,p[3]);
    const dierenStraal=licht?180:335;
    for(const [i,q] of voer.entries()){
      q.getekend=false;
      q.gestremd=!!L.beleg || !dag || L.rustig && i%2===1;
      if(q.gestremd)continue;
      loop(q,dt);
      if(!zichtbaar(q.x,q.z,9,dierenStraal))continue;
      q.getekend=true;
      const s=Math.sin(q.h),k=Math.cos(q.h),y=wagenHoogte(q.st,q.x,q.z,brugHoogte);
      const a=q.x-s*3.2,c=q.z-k*3.2;
      zet(pr,span.plaats(pr,nP+9+i,q.wacht),[q.x,y,q.z],1.03,q.h);
      zet(vo2,span.plaats(vo2,i,q.wacht),[q.x+k*.95+s*.5,y,q.z-s*.95+k*.5],1,q.h);
      const bak=q.v<0 && vm3[q.k+'Leeg'] || vm3[q.k];
      zet(bak,bak.count++,[a,wagenHoogte(q.st,a,c,brugHoogte),c],1,q.h+Math.PI);
    }
    for(const [i,q] of ruiters.entries()){
      loop(q,dt);
      if(!zichtbaar(q.x,q.z,6,dierenStraal) || L.beleg && (q.st.nu===null || zuidfront(q.x,q.z)))continue;
      const y=brugHoogte(q.x,q.z);
      zet(pr,span.plaats(pr,q.i,q.wacht),[q.x,y,q.z],1,q.h);
      zet(rm,span.plaats(rm,i),[q.x-Math.sin(q.h)*.08,y+.66,q.z-Math.cos(q.h)*.08],1,q.h);
    }
    span.klaar();
  };
  L.volk=volk; L.verkeer=[...volk,...voer,...ruiters]; return L;
}
