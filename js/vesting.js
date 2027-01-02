// De vesting: bedekte weg, ophaalbruggen, kanonnen, kruithuizen, schildwachthuisjes, uitvalspoort en de wacht op de wal.
// Naar Egbert Haubois (2376_064): zijn "Profyl van de wal, faucebray, graft, brugge, bedeckte wech" bovenaan de kaart en de losse kanonnen op de dwingers.
import { maakBeleg, batterijvolk } from './beleg.js';
import { walflora, zetWalflora } from './walflora.js';
import * as THREE from 'three';
import { toeval, kader, Bak, rgb, tint, binnen, klem } from './hulp.js';
import { dwars, deel, STEEN, DAK, ZAND, HOUT, IJZER, STOEP, DONKER } from './pand.js';
import { STAD } from './stadkaart.js';

const S = .5, xz = q => [q[0], q[2]], BALK = tint(HOUT, 1.25), nW = STAD.wal[0].length;
export const ring = d => STAD.wal[0].map((p, i) => { const q = STAD.wal[6][i]; return [p[0] + (q[0] - p[0]) * d / 30, p[1] + (q[1] - p[1]) * d / 30]; });
// de hoekpunten van de wal op de prent, alleen waar we ze nodig hebben om iets op zijn plek te zetten
const PRENT = { 2: [323, 687], 3: [301, 597], 4: [401, 584], 12: [733, 413], 13: [776, 339], 14: [851.5, 383], 85: [322, 924], 86: [241, 874], 87: [301.6, 804] };
const vanPrent = (i, j, k) => { const [A, B, C] = [i, j, k].map(q => PRENT[q]), [a, b, c] = [i, j, k].map(q => STAD.wal[0][q]), D = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]); return (x, y) => { const s = ((x - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (y - A[1])) / D, t = ((B[0] - A[0]) * (y - A[1]) - (x - A[0]) * (B[1] - A[1])) / D; return [a[0] + (b[0] - a[0]) * s + (c[0] - a[0]) * t, a[1] + (b[1] - a[1]) * s + (c[1] - a[1]) * t]; }; };
// punt van elke dwinger (hoek van de wal) met zijn naam, en de hoeken waar Haubois een kanon tekent
import { DWINGER, HOEKEN as KANON, naamVan } from './walverhalen.js';
export { DWINGER };

// ---------- bedekte weg: een pad langs de gracht, een borstwering van aarde en een flauwe helling naar het veld ----------
const BW_D = [0, .9, 5.6, 6.9, 7.9, 19], BW_Y = [-1.7, .06, .06, 1.35, 1.4, .02];
const rand = (() => { // gelijkmatig verdeelde punten op de buitenrand van de gracht, met een richting naar buiten
  const P = STAD.gracht, uit = []; let rest = 0; for (let i = 0; i < P.length; i++) { const a = P[i], c = P[(i + 1) % P.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); let s = rest; for (; s < L; s += 7) uit.push([a[0] + (c[0] - a[0]) * s / L, a[1] + (c[1] - a[1]) * s / L]); rest = s - L; } return uit; })();
const totGracht = (x, z) => { let m = 1e9; for (let i = 0; i < rand.length; i++) { const a = rand[i], c = rand[(i + 1) % rand.length], dx = c[0] - a[0], dz = c[1] - a[1], t = klem(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)), d = (x - a[0] - dx * t) ** 2 + (z - a[1] - dz * t) ** 2; if (d < m) m = d; } return Math.sqrt(m); };
const NORM = rand.map((p, i) => { const a = rand[(i + rand.length - 2) % rand.length], c = rand[(i + 2) % rand.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; let n = [(c[1] - a[1]) / L, -(c[0] - a[0]) / L]; if (binnen(STAD.gracht, p[0] + n[0] * 2, p[1] + n[1] * 2)) n = [-n[0], -n[1]]; return n; });
// in een inspringende hoek lopen twee stukken naar elkaar toe: daar stopt elk stuk halverwege
const MAX = rand.map((p, i) => { let t = BW_D[5]; while (t > 1 && totGracht(p[0] + NORM[i][0] * t, p[1] + NORM[i][1] * t) < t * .93) t -= 1; return t; });
const opRand = (i, d) => { const t = Math.min(d, MAX[i]); return [rand[i][0] + NORM[i][0] * t, rand[i][1] + NORM[i][1] * t]; };
export const BUITENRAND = rand.map((_, i) => opRand(i, BW_D[5]));
export function hoogteBedekt(x, z, open) { if (!binnen(BUITENRAND, x, z) || open(x, z)) return 0; const d = totGracht(x, z); if (d >= BW_D[5]) return 0; let i = 0; while (i < 4 && d > BW_D[i + 1]) i++; return Math.max(0, BW_Y[i] + (BW_Y[i + 1] - BW_Y[i]) * (d - BW_D[i]) / (BW_D[i + 1] - BW_D[i])); }

export function bouwVesting({ b, info, blokkeer, gras, POORT, ZIJ, open }) {
  const r = toeval(1624), V = info.vesting = { kanon: [], brug: [], vast: [], paden: [], boom: [] }, PADK = [1.5, 1.2, .85], G = [.8, .86, .72];
  // ----- bedekte weg -----
  for (let i = 0; i < rand.length; i++) { const j = (i + 1) % rand.length; for (let s = 0; s < 5; s++) { const q = [[i, s], [j, s], [j, s + 1], [i, s + 1]].map(([a, t]) => { const p = opRand(a, BW_D[t]); return [p[0], BW_Y[t], p[1]]; }); if (q.some(p => open(p[0], p[2]))) continue; if (Math.hypot(q[0][0] - q[3][0], q[0][2] - q[3][2]) < .05 && Math.hypot(q[1][0] - q[2][0], q[1][2] - q[2][2]) < .05) continue; gras(q, s === 1 ? tint(PADK, r.tussen(.85, .95)) : tint(G, (s === 2 ? .82 : 1) * r.tussen(.95, 1.05))); }
    if (i % 2 === 0 && MAX[i] > 8 && r.kans(.9)) { const p = opRand(i, 4.9); if (!open(p[0], p[1], 4)) V.boom.push([[p[0], .05, p[1]], r.tussen(3.8, 5.4)]); } }
  // ----- bomen op de voorwal en langs de borstwering, zoals op de doorsnede -----
  const vrijWal = (z, s, d, m) => !z.open.some(o => Math.abs(s - o.s - o.k * d) < o.hw + m), wb = (z, s, d) => [z.a[0] + z.e[0] * s + z.n[0] * d, z.a[1] + z.e[1] * s + z.n[1] * d], bij = (x, z, l, m) => l.some(q => Math.hypot(q[0] - x, q[1] - z) < m);
  const beplant=toeval(1617), stukken=ring(16), hoek = KANON.map(i => stukken[i]); for (const z of ZIJ) for (const [d, y, stap, h0, h1] of [[7.3, .9, 10.5, 3.2, 4.4], [17.6, 4.6, 17, 4.6, 6]]) { const A = ring(d)[z.i], sA = (A[0] - z.a[0]) * z.e[0] + (A[1] - z.a[1]) * z.e[1], B = ring(d)[(z.i + 1) % nW], sB = (B[0] - z.a[0]) * z.e[0] + (B[1] - z.a[1]) * z.e[1]; for (let s = sA + 4; s < sB - 3; s += stap * beplant.tussen(.82,1.21)) { const p = wb(z, s, d); if (!vrijWal(z, s, d, 2.5) || bij(...p, hoek, d>10?10:17)) continue; V.boom.push([[p[0], y - .1, p[1]], r.tussen(h0, h1)]); } }
  // ----- kanonnen op een beddinkje van planken, op de hoeken waar Haubois ze tekent -----
  const c14 = ring(14.2), c30 = ring(30);
  const onderhoud=new Set([8,24,44,59,76]);
  const zuid=new Set([38,39,43,44,45,49,54]);
  for (const i of KANON) { let n = [c14[i][0] - c30[i][0], c14[i][1] - c30[i][1]]; const L = Math.hypot(...n); n = [n[0] / L, n[1] / L]; const o = [c14[i][0] - n[0] * 3.1, c14[i][1] - n[1] * 3.1];
    // Op de schouders kijkt het stuk meer langs de aangrenzende wal.
    const punt=DWINGER.find(([j])=>Math.abs(i-j)===1);
    if(punt){
      const flank=ZIJ[i<punt[0]?i-1:i], uit=flank.n;
      const x=n[0]-.92*uit[0],z=n[1]-.92*uit[1],l=Math.hypot(x,z);
      n=[x/l,z/l];
    }
    const f = kader(o[0], o[1], -n[1], n[0], -n[0], -n[1]); // u opzij, v de stad in
    b.hout.doos(f, -1.9, 1.9, 4.2, 5.2, -1.7, 3.3, tint(HOUT, .95)); for (let v = -1.7; v < 3.2; v += .42) b.hout.doos(f, -1.95, 1.95, 5.2, 5.3, v, v + .39, tint(BALK, r.tussen(.9, 1.35)), { onder: true });
    if(onderhoud.has(i)){
    for (let a = 0; a < 3; a++) for (let c = 0; c < 3 - a; c++) for (let e = 0; e < 3 - a; e++) { const u = 2.5 + (c + a / 2) * .27, v = .3 + (e + a / 2) * .27, y = 4.62 + a * .2; b.hout.kolom(f, u, v, y, y + .13, .07, .135, 6, IJZER); b.hout.kolom(f, u, v, y + .13, y + .26, .135, .05, 6, IJZER); }
    b.hout.kolom(f, -2.6, 2, 4.6, 5.02, .25, .32, 9, rgb('#75522e')); b.hout.kolom(f, -2.6, 2, 5.02, 5.44, .32, .25, 9, rgb('#664728')); for (const y of [4.72, 5.24]) b.hout.kolom(f, -2.6, 2, y, y + .05, .31, .31, 9, IJZER);
    b.hout.doos(f, -2.35, -2.29, 4.6, 6.9, -.4, -.34, tint(HOUT, 1.5)); b.hout.kolom(f, -2.32, -.37, 6.75, 7.05, .1, .1, 7, rgb('#8a7a60')); b.hout.doos(f, -2.7, -2.65, 4.6, 6.7, -.2, -.15, tint(HOUT, 1.3)); // wisser en aanzetter
    }
    blokkeer(f, -2, 2, -1.8, 3.4); V.kanon.push({ p: [o[0], 5.3, o[1]], h: Math.atan2(n[0], n[1]), n, dw: naamVan(i), i, t: 99 }); const h=Math.atan2(n[0],n[1]);
    const man=(u,v,s,beleg,draai)=>{
      const [x,,z]=f(u,0,v);
      V.vast.push({s,x,y:4.6,z,h:h+draai,beleg});
    };
    if(onderhoud.has(i)||zuid.has(i))man(2.25,3.35,'busschieter',!onderhoud.has(i),1.06);
    if(zuid.has(i)){
      man(-2.2,3.6,'busschieter',true,-1.15);
      man(.66,4.52,'musketier',true,.15);
      man(-1.3,5.25,'schildwacht',true,-.32);
    }
  }
  // ----- schildwachthuisje op de punt van elke dwinger -----
  const c16 = ring(15.6); for (const [i] of DWINGER) { let n = [c14[i][0] - c30[i][0], c14[i][1] - c30[i][1]]; const L = Math.hypot(...n); n = [n[0] / L, n[1] / L]; const m = STAD.wal[0][(i + 1) % nW], a = STAD.wal[0][i], w = [m[0] - a[0], m[1] - a[1]], K = Math.hypot(...w), o = [c16[i][0] + w[0] / K * 5.4, c16[i][1] + w[1] / K * 5.4], z = ZIJ[i], f = kader(o[0], o[1], -z.n[1], z.n[0], z.n[0], z.n[1]);
    b.hout.doos(f, -.62, .62, 4.5, 6.75, -.6, .55, tint(rgb('#4a5a4c'), r.tussen(.85, 1.1))); b.hout.doos(f, -.4, .4, 4.7, 6.5, .54, .57, DONKER); for (const s of [-1, 1]) b.hout.doos(f, s * .62 - .03, s * .62 + .03, 5.8, 6.15, -.25, .1, DONKER); b.hout.kolom(f, 0, 0, 6.75, 7.65, 1.02, .04, 4, tint(HOUT, 1.2), { draai: .785 }); b.hout.kolom(f, 0, 0, 7.6, 7.9, .07, .05, 6, ZAND); blokkeer(f, -.7, .7, -.7, .65);
    const q = f(1.2, 0, .7); V.vast.push({ s: 'schildwacht', x: q[0], y: 4.6, z: q[2], h: Math.atan2(n[0], n[1]) + r.tussen(-.4, .4) }); }
  // ----- patrouilles en wandelaars op de wal: op de doorsnede van Haubois loopt er een man met zijn hond -----
  const c20 = ring(20.2); for (const [k, z] of ZIJ.entries()) { const a = c20[z.i], c = c20[(z.i + 1) % nW], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 70 || z.open.some(o => o.n === 'Haven')) continue; // Houd beide uiteinden met geschut en schildwachthuisjes vrij.
    const punt=t=>a.map((v,i)=>v+(c[i]-v)*t/L);
    const wandelaar=k>5 && k<30 && k%2===0;
    V.paden.push({p:[punt(10),punt(L-10)],y:4.6,soort:wandelaar?r.kies(['burger','heer','student','dame']):'soldaat',n:wandelaar?1:2}); }
  // ----- kruithuizen: Jatsdwinger 1637, Boteringedwinger 1641 -----
  const huis = (P, A, B, w, d, o, hek) => { const [cx, cz] = P(...A), q = P(...B); let a = [q[0] - cx, q[1] - cz]; const L = Math.hypot(...a); a = [a[0] / L, a[1] / L]; const s = 1, f = kader(cx - a[0] * w / 2 + a[1] * d / 2, cz - a[1] * w / 2 - a[0] * d / 2, a[0], a[1], -a[1], a[0]); const it = []; for (let i = 0; i < o.n; i++) { const u = w * (i + .5) / o.n; it.push(i === (o.n >> 1) ? { t: 'deur', n: 'db_1', u, y: .1, w: 1.3, h: 2.4, laag: true } : { t: 'raam', n: 'bl1', u, y: 1.7, w: .75, h: .95 }, { t: 'raam', n: 'hat_4', u, y: 4.5, w: .85, h: 1.15 }); } it.push({ t: 'band', y: 3.7, h: .16, uit: .06 }, { t: 'tand', y: 6.3 }); dwars(b, f, w, d, r, { H: 6.6, G: 4.6, k: o.k, items: it, dak: DAK.rood, eind: 'trap', straat: false, vrij: true, schoorstenen: [] }, info); blokkeer(f, 0, w, 0, d);
    if (hek) { const l = hek.map(p => P(...p)); l.forEach((p, i) => { const e = l[(i + 1) % l.length], K = Math.hypot(e[0] - p[0], e[1] - p[1]), g = kader(p[0], p[1], (e[0] - p[0]) / K, (e[1] - p[1]) / K, -(e[1] - p[1]) / K, (e[0] - p[0]) / K), gat = i === 1 ? K / 2 : -9; for (let u = 0; u < K; u += .3) { if (Math.abs(u - gat) < 1.5) continue; b.hout.doos(g, u, u + .24, 0, 2.5 + r.tussen(-.08, .08), -.05, .05, tint(HOUT, r.tussen(1, 1.5))); } for (const y of [.7, 1.9]) for (const [u0, u1] of gat < 0 ? [[0, K]] : [[0, gat - 1.5], [gat + 1.5, K]]) { b.hout.doos(g, u0, u1, y, y + .12, .05, .12, HOUT, { onder: true }); blokkeer(g, u0, u1, -.15, .15); } if (gat > 0) for (const s2 of [-1, 1]) { b.hout.doos(g, gat + s2 * 1.6 - .12, gat + s2 * 1.6 + .12, 0, 3, -.12, .12, BALK); const q2 = g(gat + s2 * 2.4, 0, -1); V.vast.push({ s: 'musketier', x: q2[0], z: q2[2], h: r() * 6 }); } }); } return [cx, cz]; };
  V.jats = huis(vanPrent(85, 86, 87), [332.5, 850], [342, 852], 17, 9.5, { n: 7, k: tint(STEEN.bruin, 1.02) }, [[318, 839], [351, 845], [345, 865], [321, 872], [305, 860]]);
  V.boter = huis(vanPrent(2, 3, 4), [379, 639], [389, 642], 23, 11, { n: 9, k: tint(STEEN.rood, .98) });
  // ----- militaire gerichtsplaats op de Jacobijnerdwinger: een omheind veldje met een houten stellage -----
  { const P = vanPrent(12, 13, 14), l = [[776, 416], [803, 410], [809, 432], [783, 438]].map(p => P(...p)); l.forEach((p, i) => { const e = l[(i + 1) % 4], K = Math.hypot(e[0] - p[0], e[1] - p[1]), g = kader(p[0], p[1], (e[0] - p[0]) / K, (e[1] - p[1]) / K, -(e[1] - p[1]) / K, (e[0] - p[0]) / K); for (const [u0, u1] of i === 1 ? [[0, K / 2 - 1.3], [K / 2 + 1.3, K]] : [[0, K]]) { b.hout.doos(g, u0, u1, 0, 1.2, -.3, .3, tint(rgb('#3a4a20'), 1.05)); blokkeer(g, u0, u1, -.35, .35); } }); const m = l.reduce((a, q) => [a[0] + q[0] / 4, a[1] + q[1] / 4], [0, 0]), e = [l[1][0] - l[0][0], l[1][1] - l[0][1]], K = Math.hypot(...e), f = kader(m[0], m[1], e[0] / K, e[1] / K, -e[1] / K, e[0] / K);
    for (const u of [-2.6, 2.6]) { b.hout.doos(f, u - .13, u + .13, 0, 5.2, -.13, .13, BALK); for (const s of [-1, 1]) b.hout.vlak([f(u - .1, 0, s * 1.6), f(u + .1, 0, s * 1.6), f(u + .1, 2.6, s * .1), f(u - .1, 2.6, s * .1)], null, BALK, f.richting(0, .4, s)); } b.hout.doos(f, -3.1, 3.1, 5.2, 5.45, -.14, .14, BALK, { onder: true }); for (const s of [-.28, .28]) b.hout.vlak([f(.9 + s - .05, 0, 1.9), f(.9 + s + .05, 0, 1.9), f(.9 + s + .05, 5.4, .2), f(.9 + s - .05, 5.4, .2)], null, tint(HOUT, 1.5), f.richting(0, .3, 1)); for (let t = .06; t < 1; t += .075) b.hout.doos(f, .62, 1.18, 5.4 * t, 5.4 * t + .05, 1.9 - 1.7 * t, 1.95 - 1.7 * t, tint(HOUT, 1.4), { onder: true }); blokkeer(f, -2.8, 2.8, -.4, .4); V.gericht = m; }
  // ----- uitvalspoort in de wal bij de blekerijen: "Sortie" op de kaart -----
  { const z = ZIJ[20], s = z.L * .56, f = kader(...wb(z, s, 28.4), z.n[1], -z.n[0], -z.n[0], -z.n[1]); b.muur.doos(f, -2.6, 2.6, 0, 3.5, 0, 5, tint(STEEN.klooster, .95), { uv: S }); b.hout.doos(f, -2.75, 2.75, 3.5, 3.75, -.12, 5, ZAND, { onder: true }); b.hout.doos(f, -1.35, 1.35, 0, 2.75, -.07, .02, ZAND); deel(b, f, 'poort', 0, .02, -.1, { w: 2.2, h: 2.5 }); blokkeer(f, -2.7, 2.7, -.1, 5); V.sortie = wb(z, s, 28); const g = kader(...wb(z, s, 8.4), -z.n[1], z.n[0], z.n[0], z.n[1]); b.muur.doos(g, -2, 2, .8, 3.7, 0, 3, tint(STEEN.klooster, .95), { uv: S }); b.hout.doos(g, -2.1, 2.1, 3.7, 3.9, -.1, 3, ZAND, { onder: true }); deel(b, g, 'poort', 0, .9, -.05, { w: 2, h: 2.4 }); V.vast.push({ s: 'schildwacht', x: f(2, 0, -1.2)[0], z: f(2, 0, -1.2)[2], h: Math.atan2(z.n[0], z.n[1]) }); }
  // ----- wachten buiten de poorten -----
  for (const p of POORT) for (const [u, v, h] of [[3.3, -p.len - 3.4, 1], [-3.2, -p.len - 4.6, 1], [-1.9, 3.6, 1]]) { const q = p.f(u, 0, v), d = p.f.richting(0, 0, -1); V.vast.push({ s: r.kies(['musketier', 'schildwacht']), x: q[0], y: v > 0 ? .3 : 0, z: q[2], h: Math.atan2(d[0], d[2]) + r.tussen(-.3, .3) }); }
  V.vast.push(...batterijvolk());
  // Ook op de lage wal blijven de smalle stroken voor het geschut vrij.
  V.boom=V.boom.filter(([[x,,z]])=>!V.kanon.some(({p,n})=>{
    const a=x-p[0],b=z-p[2],d=a*n[0]+b*n[1];
    return d>-3 && d<40 && Math.abs(a*n[1]-b*n[0])<4;
  }));
  V.flora=walflora(ZIJ,rand,NORM,open,V.kanon);
  return V;
}

// ---------- ophaalbrug: het vaste portaal in de stad, de klep en de balans als losse delen die draaien ----------
export const KLEP = 5; // lengte van de klep in meters
export const klepPlek = p => [-.4, -p.len + 15]; // scharnieren, gerekend langs de as van de poort: een tegen de wal, een ver op de brug
export function portaal(b, f, v) { for (const w of [-1, 1]) { b.hout.doos(f, w * 2.75 - .2, w * 2.75 + .2, -2.4, 6, v - .2, v + .2, BALK); b.hout.vlak([f(w * 2.75 - .1, .3, v + 3), f(w * 2.75 + .1, .3, v + 3), f(w * 2.75 + .1, 4, v + .1), f(w * 2.75 - .1, 4, v + .1)], null, BALK, f.richting(0, 1, 1)); b.hout.vlak([f(w * 2.75 + .1, .3, v + 3), f(w * 2.75 + .1, .3, v + 2.75), f(w * 2.75 + .1, 3.75, v + .1), f(w * 2.75 + .1, 4, v + .1)], null, BALK, f.richting(1, 0, 0)); b.hout.vlak([f(w * 2.75 - .1, .3, v + 3), f(w * 2.75 - .1, .3, v + 2.75), f(w * 2.75 - .1, 3.75, v + .1), f(w * 2.75 - .1, 4, v + .1)], null, BALK, f.richting(-1, 0, 0)); } b.hout.doos(f, -3.05, 3.05, 5.55, 5.9, v - .18, v + .18, BALK, { onder: true }); }
function klepDelen() { const F = kader(0, 0, 1, 0, 0, 1), k = new Bak(), h = new Bak(), c = new Bak(), r = toeval(3); for (let v = 0; v < KLEP; v += .5) k.doos(F, -2.35, 2.35, -.06, .06, -v - .47, -v, tint(BALK, r.tussen(.95, 1.4)), { onder: true }); for (const u of [-1.9, 0, 1.9]) k.doos(F, u - .1, u + .1, -.26, -.06, -KLEP, 0, BALK, { onder: true });
  for (const w of [-1, 1]) { h.doos(F, w * 2.2 - .13, w * 2.2 + .13, -.14, .14, -KLEP - .15, 4.6, BALK, { onder: true }); c.doos(F, w * 2.2 - .035, w * 2.2 + .035, -5.8, 0, -.035, .035, IJZER); h.doos(F, w * 2.2 - .03, w * 2.2 + .03, -1.4, -.1, 4.35, 4.41, IJZER); } h.doos(F, -2.2, 2.2, -.12, .12, 3.6, 3.85, BALK, { onder: true }); h.doos(F, -2.2, 2.2, -.1, .1, 1.9, 2.1, BALK, { onder: true }); return [k, h, c].map(q => q.geometrie()); }
function kanonVorm() { // bronzen loop op een affuit met twee grote wielen, zoals op de prent; de monding wijst naar +z
  const b = new Bak(), F = kader(0, 0, 1, 0, 0, 1), BR = rgb('#7d6a3c'), as = (z0, z1, r0, r1, k, y0 = 1.17, h = .04) => { const n = 10; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, c = (i + 1) / n * 6.2832, p = (t, R, z) => [Math.cos(t) * R, y0 + z * h + Math.sin(t) * R, z]; b.vlak([p(a, r0, z0), p(c, r0, z0), p(c, r1, z1), p(a, r1, z1)], null, k, [Math.cos((a + c) / 2), Math.sin((a + c) / 2), 0]); } }, schijf = (z, r, k, d) => { const n = 10; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, c = (i + 1) / n * 6.2832; b.vlak([[0, 1.17 + z * .04, z], [Math.cos(a) * r, 1.17 + z * .04 + Math.sin(a) * r, z], [Math.cos(c) * r, 1.17 + z * .04 + Math.sin(c) * r, z]], null, k, [0, 0, d]); } };
  as(-.95, .1, .215, .195, BR); as(.1, .22, .22, .22, tint(BR, 1.2)); as(.22, 1.75, .175, .125, BR); as(1.75, 1.87, .15, .17, tint(BR, 1.2)); as(1.87, 1.95, .17, .15, BR); schijf(1.95, .15, BR, 1); schijf(1.955, .075, rgb('#0c0b0a'), 1); as(-1.02, -.95, .24, .24, tint(BR, 1.2)); schijf(-1.02, .24, BR, -1); as(-1.2, -1.02, .05, .08, BR); b.doos(F, -.36, .36, 1.1, 1.22, .28, .4, BR, { onder: true });
  for (const s of [-1, 1]) { b.vlak([[s * .29, .95, .75], [s * .29, 1.12, .75], [s * .29, 1.02, -1], [s * .29, .1, -2.35]], null, HOUT, [s, 0, 0]); b.vlak([[s * .29, .1, -2.35], [s * .29, 1.02, -1], [s * .29, .5, -1], [s * .29, .0, -2.2]], null, HOUT, [s, 0, 0]); b.vlak([[s * .29, .95, .75], [s * .29, .1, -2.35], [s * .29, 0, -2.2], [s * .29, .6, .75]], null, HOUT, [s, 0, 0]); b.vlak([[s * .29, 1.12, .75], [s * .2, 1.12, .75], [s * .2, 1.02, -1], [s * .29, 1.02, -1]], null, tint(HOUT, 1.4), [0, 1, 0]); b.vlak([[s * .29, 1.02, -1], [s * .2, 1.02, -1], [s * .2, .12, -2.35], [s * .29, .12, -2.35]], null, tint(HOUT, 1.4), [0, 1, -.6]); b.vlak([[s * .2, .95, .75], [s * .2, 1.12, .75], [s * .2, 1.02, -1], [s * .2, .1, -2.35]], null, HOUT, [-s, 0, 0]);
    const R = .74, u = s * .62; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832, c = (i + 1) / 14 * 6.2832, p = (t, q, e) => [u + e, R + Math.sin(t) * q, .3 + Math.cos(t) * q]; for (const e of [-.06, .06]) { b.vlak([p(a, R, e), p(c, R, e), p(c, R * .82, e), p(a, R * .82, e)], null, rgb('#3a2b1e'), [e, 0, 0]); if (i % 2) b.vlak([p(a, R * .84, e * .6), p(a + .14, R * .84, e * .6), p(a + .07, .05, e * .6)], null, HOUT, [e, 0, 0]); } b.vlak([p(a, R, -.06), p(c, R, -.06), p(c, R, .06), p(a, R, .06)], null, IJZER, [0, Math.sin(a), Math.cos(a)]); } b.doos(F, u - .14, u + .14, R - .11, R + .11, .19, .41, HOUT, { onder: true }); }
  b.doos(F, -.7, .7, R0, R0 + .14, .23, .37, HOUT, { onder: true }); b.doos(F, -.2, .2, .2, .32, -1.9, -1.75, HOUT, { onder: true }); return b.geometrie(); }
const R0 = .67;

// ---------- alles wat beweegt ----------
export function maakVesting({ scene, V, POORT, mat, U, knal, piep, meld, volk, dicht }) {
  const begroeiing=zetWalflora(scene,mat,V.flora);
  const O = new THREE.Object3D(), kg = kanonVorm(), km = new THREE.InstancedMesh(kg, mat, V.kanon.length); km.castShadow = true; km.receiveShadow = true; km.frustumCulled = false; scene.add(km);
  const zetK = (q, i) => { const terug = q.t < .12 ? q.t / .12 : q.t < 2 ? 1 : klem(1 - (q.t - 2) / 5), d = 1.15 * terug; O.position.set(q.p[0] - q.n[0] * d, q.p[1], q.p[2] - q.n[1] * d); O.rotation.set(0, q.h, 0); O.updateMatrix(); km.setMatrixAt(i, O.matrix); }; V.kanon.forEach(zetK);
  // kruitdamp: wolken die op de rekenkern uitdijen, stijgen en met de wind wegdrijven
  const N = 420, dg = new THREE.InstancedBufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); dg.setIndex([0, 1, 2, 0, 2, 3]); const aP = new THREE.InstancedBufferAttribute(new Float32Array(N * 4).fill(-999), 4), aV = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); dg.setAttribute('plek', aP); dg.setAttribute('vaart', aV); dg.instanceCount = N;
  const dm = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: `attribute vec4 plek, vaart; uniform float uT, uWind; varying vec2 vQ; varying float vA, vF, vZ; void main(){ float t=uT-plek.w; vQ=position.xy; vZ=vaart.w; vF=vaart.w<0.?smoothstep(.11,.0,t):0.; float duur=9.+fract(vaart.w*7.)*6.; vA=t<0.||t>duur?0.:(1.-smoothstep(duur*.25,duur,t))*smoothstep(0.,.08,t); float e=(1.-exp(-t*1.9))/1.9; vec3 p=plek.xyz+vaart.xyz*e+vec3(.9,.0,.45)*uWind*t*.8+vec3(0.,t*.28,0.); float s=vaart.w<0.?1.5:.35+abs(vaart.w)*(1.-exp(-t*1.1))*3.4+t*.16; if(vA<=0.&&vF<=0.) s=0.; vec4 mv=viewMatrix*vec4(p,1.); mv.xy+=position.xy*s; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uMistKleur; uniform float uNacht; varying vec2 vQ; varying float vA, vF, vZ; float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y); } void main(){ float r=length(vQ); if(r>1.) discard; if(vZ<0.){ gl_FragColor=vec4(mix(vec3(1.,.36,.05),vec3(1.,.8,.4),pow(1.-r,2.))*1.5,vF*pow(1.-r,.9)); } else { float k=n(vQ*2.3+vZ*31.)*.6+n(vQ*5.+vZ*17.)*.4; float a=vA*smoothstep(1.,.25,r+k*.45-.12)*.62; vec3 c=mix(vec3(.62,.61,.58),uMistKleur*1.5+.08,.55)*(.82+.3*(vQ.y*.5+.5))*(.8+.35*k); gl_FragColor=vec4(c*mix(1.,.35,uNacht),a); }\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n }` });
  const damp = new THREE.Mesh(dg, dm); damp.frustumCulled = false; damp.renderOrder = 22; scene.add(damp); let nr = 0; const wolk = (p, v, z) => { aP.setXYZW(nr, ...p, U.uT.value); aV.setXYZW(nr, ...v, z); nr = (nr + 1) % N; aP.needsUpdate = aV.needsUpdate = true; };
  const LAAD = 14; const vuur = (q, cam) => { if (q.t < LAAD) return false; q.t = 0; const m = [q.p[0] + q.n[0] * 2, q.p[1] + 1.27, q.p[2] + q.n[1] * 2], w = (a, b) => a + Math.random() * (b - a); wolk(m, [q.n[0] * 5, 0, q.n[1] * 5], -1); for (let i = 0; i < 15; i++) { const s = w(3, 17), z = w(-2, 2) * (.35 + s / 14); wolk(m, [q.n[0] * s - q.n[1] * z, w(-.4, 1.4), q.n[1] * s + q.n[0] * z], w(.35, 1)); } wolk([q.p[0] - q.n[0] * .8, q.p[1] + 1.4, q.p[2] - q.n[1] * .8], [0, 2.2, 0], .22); knal(Math.hypot(m[0] - cam.position.x, m[1] - cam.position.y, m[2] - cam.position.z)); return true; };
  const beleg=maakBeleg(scene,mat,V.kanon,wolk,vuur,knal);
  function wisselBeleg(aan,ontzet=false){
    if(aan===beleg.actief && ontzet===beleg.ontzet)return;
    // Geef de twee zuidpoorten tijdens het beleg een opgetrokken brug.
    // Herstel bij vertrek de eerder door de bezoeker gekozen stand.
    if(aan!==beleg.actief)for(const q of BR)if(['Heerepoort','Oosterpoort'].includes(q.poort)){
      if(aan)q.oud=q.doel;
      q.hoek=q.doel=aan?1.3:q.oud;
      zetB(q);
      const idx=dicht.indexOf(q);
      if(q.doel && idx<0)dicht.push(q);
      if(!q.doel && idx>=0)dicht.splice(idx,1);
    }
    ronde=null;
    beleg.wissel(aan,ontzet);
    aP.array.fill(-999);
    aP.needsUpdate=true;
    V.kanon.forEach((q,i)=>{q.t=99;zetK(q,i);});
    km.instanceMatrix.needsUpdate=true;
  }
  // saluut rondom: het ene kanon na het andere, tegen de klok van de wal in
  let ronde = null; const saluut = () => { if(beleg.actief){meld('Het saluut is beschikbaar in 1650',2600);return;} if (ronde) return; ronde = { i: 0, t: 0 }; meld('Saluut: alle kanonnen, een voor een rondom de stad', 5000); };
  // ophaalbruggen
  const [gk, gh, gc] = klepDelen(), BR = []; for (const p of POORT) for (const v of klepPlek(p)) { const g = new THREE.Group(), o = p.f(0, 0, v), d = p.f.richting(0, 0, 1), k = new THREE.Mesh(gk, mat), h = new THREE.Mesh(gh, mat), c = new THREE.Mesh(gc, mat); g.position.set(o[0], 0, o[2]); g.rotation.y = Math.atan2(d[0], d[2]); k.position.y = .24; h.position.y = 6.04; for (const m of [k, h, c]) { m.castShadow = m.receiveShadow = true; g.add(m); } scene.add(g); const mid = p.f(0, 0, v - KLEP / 2); BR.push({ poort: p.n, g, k, h, c, x: mid[0], z: mid[2], d: [d[0], d[2]], f: p.f, v, hoek: 0, doel: 0 }); }
  const zetB = q => { const a = q.hoek; q.k.rotation.x = q.h.rotation.x = a; q.c.position.set(0, 6.04 + Math.sin(a) * KLEP, -Math.cos(a) * KLEP); }; BR.forEach(zetB);
  const vanPoort = n => BR.filter(q => q.poort === n), opKlep = (q, x, z, m) => { const dx = x - q.x, dz = z - q.z, v = dx * q.d[0] + dz * q.d[1], u = dx * q.d[1] - dz * q.d[0]; return Math.abs(v) < KLEP / 2 + m && Math.abs(u) < 3.4; };
  const brug = (n, speler) => {
    if(beleg.actief && ['Heerepoort','Oosterpoort'].includes(n)){
      meld('Tijdens het beleg blijft de brug aan het zuidfront opgehaald',3000);
      return;
    }
    const l = vanPoort(n), op = l[0].doel === 0; if (op && speler && l.some(q => opKlep(q, speler.x, speler.z, .6))) { meld('Loop eerst van de klep af, dan gaat de brug omhoog', 3500); return; } for (const q of l) { q.doel = op ? 1.3 : 0; const i = dicht.indexOf(q); if (op && i < 0) dicht.push(q); if(!op && !q.hoek && i>=0)dicht.splice(i,1); } meld(op ? `${n}: de ophaalbruggen gaan omhoog` : `${n}: de ophaalbruggen gaan neer`, 3500); };
  const staatOp = n => vanPoort(n)[0].doel > 0;
  const sperrt = (x, z) => beleg.blokkeert(x,z) || dicht.some(q => q.hoek > .02 && opKlep(q, x, z, .4));
  let geknars = 0;
  const stap = (dt, cam) => { begroeiing(cam.position); beleg.stap(dt,cam); let w = false; V.kanon.forEach((q, i) => { if (q.t < 60) { q.t += dt; if (q.t < 8) { zetK(q, i); w = true; } } }); if (w) km.instanceMatrix.needsUpdate = true;
    if (ronde) { ronde.t -= dt; if (ronde.t <= 0) { vuur(V.kanon[ronde.i], cam); ronde.t = .75; if (++ronde.i >= V.kanon.length) ronde = null; } }
    geknars -= dt; for (const q of BR) { if (q.hoek === q.doel) continue; if (q.doel > 0 && q.hoek === 0 && volk().some(p => !p.gestremd && p.x != null && opKlep(q, p.x, p.z, p.k ? 5.5 : 1))) continue; const s = dt * .24; q.hoek = q.doel > q.hoek ? Math.min(q.doel, q.hoek + s) : Math.max(q.doel, q.hoek - s); zetB(q); if (geknars <= 0) { geknars = .55; piep(Math.hypot(q.x - cam.position.x, cam.position.y, q.z - cam.position.z)); } if (q.hoek === 0) { const i = dicht.indexOf(q); if (i >= 0) dicht.splice(i, 1); } } };
  return { kiesBeeld:begroeiing.kiesBeeld, beleg, wisselBeleg, vuur, saluut, brug, staatOp, sperrt, stap, BR, LAAD, kanon: V.kanon };
}
