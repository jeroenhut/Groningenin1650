import { ladingschip } from './stadsverkeer.js';
import { bouwPoort } from './poortbouw.js';
import { vracht } from './handel.js';
import { peil } from './peil.js';
// De stad om het centrum heen, naar de kaart van Egbert Haubois (rond 1643): wallen met dwingers, stadsgracht,
// diepen met kademuren en bruggen, poorten, molens, schepen en het Tuighuis. Poorten en bruggen naar tekeningen uit de Beeldbank.
import { STAD } from './stadkaart.js';
import { KAART } from './kaart.js';
import { toeval, kader, Bak, rgb, tint, binnen } from './hulp.js';
import { nieuweBakken, plaat, deel, dwars, pand, STEEN, DAK, ZAND, HOUT, STOEP, IJZER, DONKER, GOUD, WIT } from './pand.js';

import { buitenBoter, boterOevers, boterProfiel, boterAs } from './boterdiep.js';
import { diep, oevers, profiel } from './hoornsediep.js';
// Vervang de hele buitenarm, inclusief de ronde eindkap van de lijnbuffer.
const mondA = STAD.vaart.find(v=>v.n==='A').p.at(-2);
const arm = STAD.buitenwater.findIndex(w=>binnen(w.p,...mondA));
if (arm < 0) throw Error('Aansluiting van het Hoornsediep ontbreekt');
STAD.buitenwater[arm] = diep;
const boter=STAD.vaart.find(v=>v.n==='Boterdiep').p;
const noord=STAD.buitenwater.findIndex(w=>binnen(w.p,...boter[1]));
if(noord<0) throw Error('Buitenarm Boterdiep ontbreekt');
STAD.buitenwater[noord]=buitenBoter;
// De Steenmarkt ligt tussen de rechte kop van het diep en het Schuitendiep.
const haven=STAD.water.find(w=>binnen(w.p,...boter.at(-2)));
const eind=boter.at(-1), hoek=Math.atan2(eind[1]-boter.at(-2)[1],eind[0]-boter.at(-2)[0]);
const kop=kader(...eind,Math.sin(hoek),-Math.cos(hoek),Math.cos(hoek),Math.sin(hoek));
haven.p=haven.p.map(p=>{
  const u=(p[0]-eind[0])*Math.sin(hoek)-(p[1]-eind[1])*Math.cos(hoek);
  if(Math.hypot(p[0]-eind[0],p[1]-eind[1])>5.6)return p;
  const [x,,z]=kop(u,0,0);
  return [x,z];
});

// het Winschoterdiep buiten de Visserspijpen, zoals op de kaart van Haubois
{ const l = [[566, 281], [625, 332], [668, 384], [742, 520], [866, 700], [1010, 905]], B = 8.5, n = l.map((q, i) => { const a = l[Math.max(0, i - 1)], c = l[Math.min(l.length - 1, i + 1)], L = Math.hypot(c[0] - a[0], c[1] - a[1]); return [-(c[1] - a[1]) / L * B, (c[0] - a[0]) / L * B]; }); STAD.buitenwater.push({ p: [...l.map((q, i) => [q[0] + n[i][0], q[1] + n[i][1]]), ...l.map((q, i) => [q[0] - n[i][0], q[1] - n[i][1]]).reverse()], g: [] }); }
import { bouwBuiten } from './buitengebied.js';
import { bouwOudeStad } from './oudestad.js';
import { bouwVerlaten, HALF } from './schepen.js';
import { bouwVesting, ring, BUITENRAND, hoogteBedekt, portaal, klepPlek, KLEP } from './vesting.js';
export const WATER = -1.5;
const S = .5, // doorsnede naar Haubois: bakstenen voet in het water, lage voorwal (faucebray) met een pad, dan de hoge wal met borstwering, opstapje en walgang
  D = [0, .5, 1.1, 2.6, 3.6, 8.2, 13, 14.2, 15, 15.9, 16.2, 24, 30], Y = [-2.3, 1.1, 1.9, 2, .9, .9, 6.1, 6.2, 4.95, 4.95, 4.6, 4.6, 0], NL = D.length - 1, WR = D.map(ring), BRON = tint(STEEN.bruin, .9), BALK = tint(HOUT, 1.25), xz = q => [q[0], q[2]];
const hoogteOpWal = d => { if (d >= 30) return 0; let i = 0; while (i < NL - 1 && d > D[i + 1]) i++; return Y[i] + (Y[i + 1] - Y[i]) * (d - D[i]) / (D[i + 1] - D[i]); };
// ---------- wal: per zijde het begin, de richting en de binnenwaartse normaal, plus de openingen ----------
const R0 = STAD.wal[0], nW = R0.length, ZIJ = R0.map((a, i) => { const c = R0[(i + 1) % nW], L = Math.hypot(c[0] - a[0], c[1] - a[1]), e = [(c[0] - a[0]) / L, (c[1] - a[1]) / L]; let n = [-e[1], e[0]]; const m = [(a[0] + c[0]) / 2 + n[0], (a[1] + c[1]) / 2 + n[1]]; if (!binnen(R0, ...m)) n = [-n[0], -n[1]]; return { a, L, e, n, i, open: [] }; });
const snijpunt = (z, p, q) => { const rx = q[0] - p[0], rz = q[1] - p[1], kr = rx * z.e[1] - rz * z.e[0]; if (Math.abs(kr) < 1e-6) return null; const t = ((z.a[0] - p[0]) * z.e[1] - (z.a[1] - p[1]) * z.e[0]) / kr, x = p[0] + rx * t, y = p[1] + rz * t, s = (x - z.a[0]) * z.e[0] + (y - z.a[1]) * z.e[1]; return t >= 0 && t <= 1 && s >= 0 && s <= z.L ? { s, k: (rx * z.e[0] + rz * z.e[1]) / (rx * z.n[0] + rz * z.n[1]) } : null; };
for (const v of STAD.vaart) for (let i = 0; i < v.p.length - 1; i++) for (const z of ZIJ) { const h = snijpunt(z, v.p[i], v.p[i + 1]); if (h) z.open.push({ ...h, n: v.n, hw: (v.b / 2 + 2.4) * Math.hypot(1, h.k), water: true }); }
// De A loopt schuin door de wal. Laat de pijp de geijkte vaarrichting volgen.
// De opening blijft binnen de walzijde, ook bij het uitstekende bolwerk. Het diep versmalt er vlak binnen de wal naartoe, zodat kademuur, pijp en dammen op elkaar aansluiten.
for (const z of ZIJ) for (const o of z.open) { const sch = o.n === 'A', D1 = sch ? 64 : 32, K = sch ? o.k : 0, cs = Math.hypot(1, K), dub = /^(A|Schuitendiep)$/.test(o.n), hw = o.n === 'Haven' ? 9 : dub ? 6.6 : 3.7, ds = q => (q[0] - z.a[0]) * z.n[0] + (q[1] - z.a[1]) * z.n[1], us = q => (q[0] - z.a[0]) * z.e[0] + (q[1] - z.a[1]) * z.e[1], pt = (u, d) => [z.a[0] + z.e[0] * u + z.n[0] * d, z.a[1] + z.e[1] * u + z.n[1] * d];
  const in2 = q => { const d = ds(q); return d < D1 && d > -90 && Math.abs(us(q) - o.s - o.k * d) < 42; }; o.hw = (hw + 1) * cs; o.pas = hw; o.dub = dub; const kies = (a, b) => { const marge = sch ? o.hw + .8 : hw + 7; o.s = Math.max(marge, Math.min(z.L - marge, (a + b) / 2 - K * D1)); o.k = K; };
  for (const w of STAD.water) { const P = w.p, b = P.findIndex(q => !in2(q)); if (b < 0 || !P.some(in2)) continue; const Q = [...P.slice(b), ...P.slice(0, b)], i0 = Q.findIndex(in2); let i1 = Q.length - 1; while (!in2(Q[i1])) i1--; const snij = (a, c) => { const t = (D1 - ds(a)) / (ds(c) - ds(a)); return ds(a) > D1 ? [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t] : a; }, I1 = snij(Q[i0 - 1], Q[i0]), I2 = snij(Q[(i1 + 1) % Q.length], Q[i1]), u1 = us(I1), u2 = us(I2); kies(u1, u2); const v = u1 < u2 ? -1 : 1; w.p = [...Q.slice(0, i0), I1, ...[[v, 30.5], [v, 7.2], [v, -4], [-v, -4], [-v, 7.2], [-v, 30.5]].map(([t, d]) => pt(o.s + K * d + t * hw * cs, d)), I2, ...Q.slice(i1 + 1)]; o.raak = [u1, u2, z.L]; break; }
  if (!o.raak) { kies(o.s + o.k * D1, o.s + o.k * D1); } }
// Verleng de laatste straatas tot de wal. Bij een kade of bastionhoek
// bepaalt het aansluitpunt met een beperkte draaiing de richting.
const poortAs = {
  Heerepoort: ['Herestraat'], Oosterpoort: ['Rademarkt'],
  Boteringepoort: ['Nieuwe Boteringestraat'],
  Ebbingepoort: ['Nieuwe Ebbingestraat', .16],
  'A-poort': ['Astraat', .09], Steentilpoort: [null, -.08],
  Kranepoort: [null, 0]
};
export const POORT = STAD.poorten.map(p => {
  let b = null;
  for (const z of ZIJ) {
    const s = (p.p[0]-z.a[0])*z.e[0]+(p.p[1]-z.a[1])*z.e[1];
    const d = Math.abs((p.p[0]-z.a[0])*z.n[0]+(p.p[1]-z.a[1])*z.n[1]);
    if (s > 0 && s < z.L && (!b || d < b.d)) b = { z, s, d };
  }
  const { z } = b, [naam, draai] = poortAs[p.n];
  const aanloop = STAD.straten.find(q => !q.nu && !q.oud && Math.hypot(q.p[0][0]-p.p[0],q.p[0][1]-p.p[1]) < 3);
  const straat = naam && STAD.straten.find(q => q.nu === naam && (naam !== 'Herestraat' || q.p.length === 2));
  const [a,eind] = straat ? straat.p.slice(naam === 'Astraat' ? -3 : -2) : aanloop.p.slice(-2);
  // Volg bij de Steentilpoort de hoek van het omheinde erf.
  const c = p.n === 'Steentilpoort' ? [655,55] : eind;
  const langs = (v,q) => (q[0]-z.a[0])*v[0]+(q[1]-z.a[1])*v[1];
  const k = draai ?? (langs(z.e,c)-langs(z.e,a))/(langs(z.n,c)-langs(z.n,a));
  const s = p.n === 'Kranepoort' ? b.s : langs(z.e,c)-k*langs(z.n,c);
  const l = Math.hypot(1,k), n = z.n.map((v,i)=>(v+k*z.e[i])/l), e = z.e.map((v,i)=>(v-k*z.n[i])/l);
  z.open.push({s,k,hw:3.2*l});
  const o = z.a.map((v,i)=>v+s*z.e[i]), sg = n[0]*e[1]-n[1]*e[0] > 0 ? 1 : -1;
  const f = kader(o[0],o[1],e[0]*sg,e[1]*sg,n[0],n[1]);
  const land = v => { const x = o[0]+n[0]*v, y = o[1]+n[1]*v; return !binnen(STAD.gracht,x,y) && !STAD.buitenwater.some(q=>binnen(q.p,x,y)); };
  let len = 48;
  while (len < 130 && !(land(-len) && land(-len-4))) len++;
  // Vervang ook de oude haakse aansluitstukjes in de bestrating.
  const punt = v => [o[0]+v*n[0],o[1]+v*n[1]];
  if (naam === 'Astraat') straat.p.pop();
  aanloop.p = [punt(-2),punt(Math.min(35,langs(z.n,c)*l-1)),c];
  if (c !== eind) aanloop.p.push(eind);
  return { ...p, aanloop:aanloop.p, p:o, o, wal:z, z:{...z,e,n}, len:len+3, f };
});
// ---------- bruggen ----------
const HOUTEN = /Visser|Museum|Korte|Damster|Steentil|Boterdiep/;
{ const nat = (x, z) => STAD.water.some(w => binnen(w.p, x, z) && !w.g.some(h => binnen(h, x, z))); for (const z of ZIJ) for (const o of z.open) if (o.water) { const c = [z.a[0] + z.e[0] * o.s + z.n[0] * 34, z.a[1] + z.e[1] * o.s + z.n[1] * 34]; for (const q of STAD.bruggen) { if (Math.hypot(q.p[0] - c[0], q.p[1] - c[1]) > 80) continue; const W = []; for (let s = -45; s <= 45; s += .25) W.push([s, nat(q.p[0] + q.r[0] * s, q.p[1] + q.r[1] * s)]); let best = null, st = null; for (const [s, n] of [...W, [46, false]]) { if (n && st == null) st = s; if (!n && st != null) { const m = (st + s) / 2; if (!best || Math.abs(m) < Math.abs(best[0])) best = [m, s - st]; st = null; } } if (best) { q.p = [q.p[0] + q.r[0] * best[0], q.p[1] + q.r[1] * best[0]]; q.b = best[1]; } } } }
export const BRUG = STAD.bruggen.map(q => { const hout = HOUTEN.test(q.n), [vx, vz] = q.r; return { ...q, hout, L: q.b + (hout ? 7 : 15), H: hout ? .55 : q.b > 14 ? 1.5 : 1.1, W: hout ? 2.4 : 3.1, f: kader(q.p[0], q.p[1], -vz, vx, vx, vz) }; });
{ const t = STAD.tolk, dx = t[1][0] - t[0][0], dz = t[1][1] - t[0][1], L = Math.hypot(dx, dz), vx = -dz / L, vz = dx / L, m = [(t[0][0] + t[1][0]) / 2, (t[0][1] + t[1][1]) / 2]; let o = [m[0], m[1]]; const w = STAD.water; let i0 = null, i1 = null; const nat = (x, z) => w.some(q => binnen(q.p, x, z) && !q.g.some(h => binnen(h, x, z))); for (const sg of [1, -1]) { i0 = i1 = null; for (let s = -30; s < 40; s += .5) { const n = nat(m[0] + vx * s * sg, m[1] + vz * s * sg); if (n && i0 == null) i0 = s; if (!n && i0 != null && i1 == null) i1 = s; } if (i0 != null && i1 != null) { const c = (i0 + i1) / 2 * sg; BRUG.push({ n: 'Tuighuisbrug', p: [m[0] + vx * c, m[1] + vz * c], r: [vx, vz], b: i1 - i0, hout: true, L: i1 - i0 + 5, H: .4, W: 2.2, f: kader(m[0] + vx * c, m[1] + vz * c, -vz, vx, vx, vz) }); break; } } }
export function brugHoogte(x, z) { for (const q of BRUG) { const dx = x - q.p[0], dz = z - q.p[1]; if (dx * dx + dz * dz > 700) continue; const v = dx * q.r[0] + dz * q.r[1], u = dz * q.r[0] - dx * q.r[1]; if (Math.abs(u) < q.W + .5 && Math.abs(v) < q.L / 2) return q.H * (1 - (2 * v / q.L) ** 2); } return 0; }
// waar de bedekte weg onderbroken is: bij de wegen de poorten uit en bij het water
const buitenOpen = (x, z, m = 0) => { for (const p of POORT) { const v = (x - p.o[0]) * p.z.n[0] + (z - p.o[1]) * p.z.n[1], u = (x - p.o[0]) * p.z.e[0] + (z - p.o[1]) * p.z.e[1]; if (v < 0 && Math.abs(u) < 4.6 + m) return true; } for (const q of STAD.buitenwater) { if (q===buitenBoter && z>-840+m) continue; if (binnen(q.p, x, z)) return true; for (let i = 0; i < q.p.length; i++) { const a = q.p[i], c = q.p[(i + 1) % q.p.length], dx = c[0] - a[0], dz = c[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); if ((x - a[0] - dx * t) ** 2 + (z - a[1] - dz * t) ** 2 < (2.5 + m) ** 2) return true; } } return false; };
export function hoogte(x, z, y = 0) { // waar je op staat; onder de poort door of er bovenover hangt af van hoe hoog je al bent
  const b = brugHoogte(x, z); if (b) return b; if (!binnen(R0, x, z)) { for (const p of POORT) { const v = (x - p.o[0]) * p.z.n[0] + (z - p.o[1]) * p.z.n[1], u = (x - p.o[0]) * p.z.e[0] + (z - p.o[1]) * p.z.e[1]; if (Math.abs(u) < 3 && v > -p.len && v < 4) return .3; } return hoogteBedekt(x, z, buitenOpen); }
  let d = 1e9, zb = null, sb = 0; for (const q of ZIJ) { const s = Math.max(0, Math.min(q.L, (x - q.a[0]) * q.e[0] + (z - q.a[1]) * q.e[1])), h = Math.hypot(x - q.a[0] - q.e[0] * s, z - q.a[1] - q.e[1] * s); if (h < d) { d = h; zb = q; sb = s; } } if (d >= 30) return peil(x, z);
  for (const o of zb.open) if (Math.abs(sb - o.s - o.k * d) < o.hw && (o.n === 'Haven' || y < 3 || d < 12.4 || d > 25)) return o.water ? 0 : Math.max(0,Math.min(.3,(11.5-d)*.1)); return hoogteOpWal(d); }

// ---------- vlakken voor de botskaart en de grond ----------
const strook = (f, u, v0, v1) => [f(-u, 0, v0), f(u, 0, v0), f(u, 0, v1), f(-u, 0, v1)].map(xz);
export const NAT = { gracht: STAD.gracht, wal: R0, voet: STAD.wal[1], borst: ring(15), water: STAD.water, buiten: STAD.buitenwater,
  vrij: [...BRUG.map(q => strook(q.f, q.W - .25, -q.L / 2, q.L / 2)), ...POORT.map(p => strook(p.f, 2.2, -p.len - 1, 32))] };

export function bouwStad(info) {
  const b = nieuweBakken(), r = toeval(1643), bots = []; b.gras = new Bak(); const G = [.8, .86, .72], PAD = [1.5, 1.2, .85];
  const blokkeer = (f, u0, u1, v0, v1) => bots.push([f(u0, 0, v0), f(u1, 0, v0), f(u1, 0, v1), f(u0, 0, v1)].map(xz));
  const gras = (P, k) => b.gras.vlak(P, P.map(q => [q[0] * .24 + q[1] * .1, q[2] * .24 + q[1] * .1]), k, [0, 1, 0]);
  // ----- wallen -----
  const wb = (z, s, d, y) => [z.a[0] + z.e[0] * s + z.n[0] * d, y, z.a[1] + z.e[1] * s + z.n[1] * d];
  for (const z of ZIJ) {
    const O = z.open.sort((a, c) => a.s - c.s), eind = (j, w) => { const q = WR[j][(z.i + w) % nW]; return [q[0], Y[j], q[1]]; }, grens = [];
    grens.push(j => eind(j, 0)); for (const o of O) grens.push(j => wb(z, o.s + o.k * D[j] - o.hw, D[j], Y[j]), j => wb(z, o.s + o.k * D[j] + o.hw, D[j], Y[j])); grens.push(j => eind(j, 1));
    for(let g=0;g<grens.length;g+=2){
      const A=grens[g],C=grens[g+1];
      // Behoud de oude kleurvakken en daarmee de zaadvolgorde van huizen en schepen.
      const vakken=Math.max(1,Math.round(z.L/26/(grens.length/2)));
      const n=vakken*5;
      const patina=Array.from({length:NL-1},()=>Array.from({length:vakken},()=>r.tussen(.974,1.026)));
      // Pas de twee vlakken aan dezelfde naad identiek aan. Laat de steen,
      // de hoekpunten en de openingen voor poorten en pijpen met rust.
      const hoek=(j,t)=>{
        const a=A(j),c=C(j);
        if(t===0)return a;
        if(t===n)return c;
        const p=a.map((v,i)=>v+(c[i]-v)*t/n);
        if(j<2||j===12)return p;
        const [x,y,w]=p;
        const golf=Math.sin(x*.29+w*.41)*.53+Math.sin(w*.74-x*.19)*.29+Math.sin(.14*x-.07*w)*.18;
        const d=(j===5||j===11?.36:j===4||j===10?-.18:.08)*golf;
        return [x+z.n[0]*d,y+golf*(j===6||j===7?.13:.052),w+z.n[1]*d];
      };
      for(let j=0;j<NL;j++)for(let t=0;t<n;t++){
        const q=[hoek(j,t),hoek(j,t+1),hoek(j+1,t+1),hoek(j+1,t)];
        if (!j) { const l = Math.hypot(q[1][0] - q[0][0], q[1][2] - q[0][2]); b.muur.vlak(q, [[0, 0], [l * S, 0], [l * S, 1.7], [0, 1.7]], BRON, [-z.n[0], .1, -z.n[1]]); b.hout.vlak([q[3], q[2], [q[2][0] + z.n[0] * .35, q[2][1] + .03, q[2][2] + z.n[1] * .35], [q[3][0] + z.n[0] * .35, q[3][1] + .03, q[3][2] + z.n[1] * .35]], null, ZAND, [0, 1, 0]); continue; }
        const vlek=Math.sin(q[0][0]*.15+q[0][2]*.08)+.44*Math.sin(q[0][2]*.33+q[0][0]*.26);
        const kleur=j===10||j===4 ? [1.32,1.08,.76] : [.83+.075*vlek,.87,.68-.04*vlek];
        gras(q,tint(kleur,(j===5?.84:j===7?.78:j===11?.88:1)*(.99+.05*vlek)*patina[j-1][Math.floor(t/5)]));
      }
    }
    for (const o of O) {  // wangen van de opening, en bij een poort het gewelf met de wal erboven
      for (const w of [-1, 1]) for (let j = 0; j < NL; j++) { const P = [wb(z, o.s + o.k * D[j] + w * o.hw, D[j], Y[j]), wb(z, o.s + o.k * D[j + 1] + w * o.hw, D[j + 1], Y[j + 1])], q = [[P[0][0], -2.4, P[0][2]], [P[1][0], -2.4, P[1][2]], P[1], P[0]]; b.muur.vlak(q, [[D[j] * S, 0], [D[j + 1] * S, 0], [D[j + 1] * S, (Y[j + 1] + 2.4) * S], [D[j] * S, (Y[j] + 2.4) * S]], BRON, [-w * z.e[0], 0, -w * z.e[1]]); }
      if (!o.water) { const pr = [[12.2, 5.2], [13, 6.1], [14.2, 6.2], [15, 4.95], [15.9, 4.95], [16.2, 4.6], [24, 4.6], [25.4, 4.1]]; for (let i = 0; i < 7; i++) gras([wb(z, o.s + o.k * pr[i][0] - o.hw, ...pr[i]), wb(z, o.s + o.k * pr[i][0] + o.hw, ...pr[i]), wb(z, o.s + o.k * pr[i + 1][0] + o.hw, ...pr[i + 1]), wb(z, o.s + o.k * pr[i + 1][0] - o.hw, ...pr[i + 1])], i === 5 ? PAD : G); } }
  }
  // ----- waterpoorten ('pijpen'). Marwixpijpen en Visserspijpen dubbel, Steentilpijp enkel; de Kranepijp is in 1633 gesloopt, dus het Reitdiep ligt open -----
  info.pijp = []; info.dam = []; info.beren = []; const ROOD = tint(STEEN.klooster, .92);
  for (const z of ZIJ) for (const o of z.open) if (o.water) { const s1 = (z.n[0] * z.e[1] - z.n[1] * z.e[0]) > 0 ? 1 : -1, open = o.n === 'Haven', n = /^(A|Schuitendiep)$/.test(o.n) ? 2 : 1, plek = (d, w) => { const q = wb(z, o.s + o.k * d + w * o.hw, d, 0); return [q[0], q[2]]; }; info.pijp.push({ n: o.n, p: plek(17, 0), buiten: plek(-12, 0) });
    const cs = Math.hypot(1, o.k), vx = (z.n[0] + z.e[0] * o.k) / cs, vz = (z.n[1] + z.e[1] * o.k) / cs, F = kader(...(q => [q[0], q[2]])(wb(z, o.s, 0, 0)), vz, -vx, vx, vz), hw = o.pas, B = hw + 2.6, V0 = o.k ? 8.5 : 7.5, V1 = o.k ? 36 : 25.6, k = tint(STEEN.klooster, 1.04), Yb = -2.6, top = 6; // u langs de wal, v de stad in
    if (!open) { const bogen = n > 1 ? [[-hw / 2 - .4, hw / 2 - .4], [hw / 2 + .4, hw / 2 - .4]] : [[0, hw]], y0 = .1, N2 = 14, boogP = ([m, R1], v) => { const P = [[m - R1, Yb]]; for (let t = 0; t <= N2; t++) { const a = Math.PI * (1 - t / N2); P.push([m + Math.cos(a) * R1, y0 + Math.sin(a) * R1 * 1.06]); } P.push([m + R1, Yb]); return P; };
      for (const [v, r2, H] of [[V0, -1, top + .3], [V1, 1, 5.2]]) { const C = [[-B, Yb]]; for (const q of bogen) C.push(...boogP(q)); C.push([B, Yb], [B, H], [-B, H]); plaat(b.muur, F, C, [], v, k, r2 > 0 ? { naar: 1 } : {}); const vv = v + r2 * .1; for (const q of bogen) { const P = boogP(q); for (let t = 1; t < P.length - 2; t++) { const T = [P[t], P[t + 1]].map(x => [q[0] + (x[0] - q[0]) * 1.17, y0 + (x[1] - y0) * 1.17]), sl = t === (P.length - 2) >> 1; b.hout.vlak([F(...P[t], vv), F(...P[t + 1], vv), F(...T[1], vv), F(...T[0], vv)], null, tint(ZAND, sl ? 1.25 : t % 2 ? .82 : 1.05), F.richting(0, 0, r2)); } }
        b.hout.doos(F, -B - .25, B + .25, H, H + .28, v - .35, v + .35, ZAND, { onder: true }); b.hout.doos(F, -B, B, H - 1, H - .82, v + (r2 < 0 ? -.14 : 0), v + (r2 < 0 ? 0 : .14), ZAND, { onder: true }); }
      for (const q of bogen) { const P = boogP(q); for (let t = 0; t < P.length - 1; t++) { const a = P[t], c = P[t + 1]; b.muur.vlak([F(...a, V0), F(...c, V0), F(...c, V1), F(...a, V1)], [[0, 0], [.6, 0], [.6, 9], [0, 9]], tint(BRON, .62), F.richting(q[0] - (a[0] + c[0]) / 2, t && t < P.length - 2 ? -(a[1] + c[1]) / 2 + y0 - .01 : 0, 0)); } // valhek, half opgetrokken
        for (let u = -q[1] + .5; u < q[1] - .2; u += .62) { const h = y0 + Math.sqrt(Math.max(0, q[1] ** 2 - u * u)) * 1.06; b.hout.doos(F, q[0] + u - .06, q[0] + u + .06, 1.25, h, V0 + .9, V0 + 1.02, tint(HOUT, .7), { onder: true }); } for (const y of [1.6, 2.3]) if (y < y0 + q[1]) { const w = Math.sqrt(q[1] ** 2 - ((y - y0) / 1.06) ** 2); b.hout.doos(F, q[0] - w, q[0] + w, y, y + .12, V0 + .86, V0 + 1.06, tint(HOUT, .7), { onder: true }); } }
      if (n > 1) { for (const w of [-1, 1]) b.muur.vlak([F(w * .8, Yb, V0), F(0, Yb, V0 - 1.7), F(0, 1.3, V0 - 1.7), F(w * .8, 1.3, V0)], [[0, 0], [.95, 0], [.95, 2], [0, 2]], k, F.richting(w, 0, -.45)); b.hout.vlak([F(-.85, 1.3, V0), F(.85, 1.3, V0), F(0, 1.6, V0 - 1.8), F(0, 1.6, V0 - 1.8)], null, ZAND, [0, 1, 0]); }
      { const y = n > 1 ? 3.1 : 4.05; b.hout.doos(F, -.55, .55, y, y + 1.05, V0 - .14, V0, ZAND, { onder: true }); b.hout.doos(F, -.36, .36, y + .16, y + .88, V0 - .2, V0 - .1, rgb('#7a2a22')); } // wapensteen
      for (const w of [-1, 1]) { b.muur.vlak([F(w * B, Yb, V0), F(w * B, Yb, V1), F(w * B, 5.2, V1), F(w * B, top + .3, V0)], [[0, 0], [9, 0], [9, 3.9], [0, 4.4]], k, F.richting(w, 0, 0)); const u = w * (B - .55); b.muur.doos(F, u - .6, u + .6, Yb, top + 1, V0 - .32, V0 + .9, tint(k, 1.06), { uv: S }); b.hout.doos(F, u - .72, u + .72, top + 1, top + 1.2, V0 - .44, V0 + 1.02, ZAND, { onder: true }); b.hout.kolom(F, u, V0 + .29, top + 1.2, top + 1.75, .34, .3, 9, ZAND); b.hout.kolom(F, u, V0 + .29, top + 1.75, top + 2.1, .3, .05, 9, ZAND); }
      const pr = [[V0, 5.75], [o.k ? 17 : 13, 6], [o.k ? 22 : 17, 4.65], [24, 4.62], [V1, 4.6]]; for (let q = 0; q < 4; q++) gras([F(-B, pr[q][1], pr[q][0]), F(B, pr[q][1], pr[q][0]), F(B, pr[q + 1][1], pr[q + 1][0]), F(-B, pr[q + 1][1], pr[q + 1][0])], q === 2 ? PAD : G);
      NAT.vrij.push([[-B, 11.5], [B, 11.5], [B, 24.2], [-B, 24.2]].map(q => xz(F(q[0], 0, q[1])))); }
    else for (const w of [-1, 1]) { const u = w * (hw + 1.1); b.muur.doos(F, u - 1.1, u + 1.1, Yb, 5.6, 6.5, 9, k, { uv: S }); b.hout.doos(F, u - 1.3, u + 1.3, 5.6, 5.85, 6.3, 9.2, ZAND, { onder: true }); b.lei.kolom(F, u, 7.75, 5.85, 8.6, 1.35, .05, 4, WIT, { uv: .4, draai: Math.PI / 4 }); b.hout.kolom(F, u, 7.75, 8.5, 9.3, .05, .02, 4, GOUD); for (const [v0, y] of [[9, 5.2], [25, 4.6]]) b.hout.doos(F, u - w * .75 - .35, u - w * .75 + .35, y, y + .01, v0, v0 + .01, ZAND); blokkeer(F, u - 1.1, u + 1.1, 6.5, 9); }
    // dammen: van de hoek van de doorvaart recht naar de mond van het diep aan de overkant van de gracht
    const lijn = o.n === 'Boterdiep' ? boterAs : o.n === 'Schuitendiep' ? [[553.85, 269.28], [566, 281], [625, 332], [668, 384]] : STAD.vaart.find(q => q.n === o.n).p, br = o.n === 'Schuitendiep' ? 17 : STAD.vaart.find(q => q.n === o.n).b; let mond = null; const loopL = [...lijn]; if (ZIJ.length && binnen(R0, ...loopL[loopL.length - 1])) loopL.reverse(); for (let q = 0; q < loopL.length - 1; q++) { const a = loopL[q], c = loopL[q + 1], L = Math.hypot(c[0] - a[0], c[1] - a[1]); for (let t = 0; t < L; t += .5) { const x = a[0] + (c[0] - a[0]) * t / L, y = a[1] + (c[1] - a[1]) * t / L; if (!binnen(R0, x, y) && binnen(STAD.gracht, x, y) && Math.hypot(x - F(0, 0, 0)[0], y - F(0, 0, 0)[2]) < 150) mond = { p: [x, y], n: [-(c[1] - a[1]) / L, (c[0] - a[0]) / L] }; } }
    const naast = POORT.find(p => p.wal === z && Math.abs((p.o[0] - F(0, 0, 0)[0]) * z.e[0] + (p.o[1] - F(0, 0, 0)[2]) * z.e[1]) < 75), eu = xz(F.richting(1, 0, 0));
    if (mond) { const uM = q => (q[0] - F(0, 0, 0)[0]) * eu[0] + (q[1] - F(0, 0, 0)[2]) * eu[1], M = [-1, 1].map(w => [mond.p[0] + mond.n[0] * w * (br / 2 + 1), mond.p[1] + mond.n[1] * w * (br / 2 + 1)]).sort((a, c) => uM(a) - uM(c));
      for (const w of [-1, 1]) { if (o.n === 'Boterdiep' && naast && w === Math.sign(uM(naast.o))) continue; const a = xz(F(w * (hw + (o.n==='Boterdiep'?3.1:1.5)), 0, open ? 7.6 : V0 + .4)), m = M[w < 0 ? 0 : 1], L0 = Math.hypot(m[0] - a[0], m[1] - a[1]), ex = (m[0] - a[0]) / L0, ez = (m[1] - a[1]) / L0; let e = 9; while (e < 170 && (e < 12 || binnen(STAD.gracht, a[0] + ex * e, a[1] + ez * e))) e += .5; const Ld = Math.min(e + 1.5, L0 + 25), f = kader(a[0], a[1], ex, ez, -ez, ex), T = 1.05, h0 = .55, h1 = 1.9; info.dam.push([a, [a[0] + ex * Ld, a[1] + ez * Ld]]);
        for (const v of [-1, 1]) { b.muur.vlak([f(0, -2.6, v * T), f(Ld, -2.6, v * T), f(Ld, h0, v * T), f(0, h0, v * T)], [[0, 0], [Ld * S, 0], [Ld * S, 1.5], [0, 1.5]], ROOD, f.richting(0, 0, v)); b.zand.vlak([f(0, h0, v * (T + .12)), f(Ld, h0, v * (T + .12)), f(Ld, h1, 0), f(0, h1, 0)], [[0, 0], [Ld / 2.6, 0], [Ld / 2.6, .6], [0, .6]], tint(ZAND,.78), f.richting(0, 1, v)); }
        // Bak.vlak verwerkt drie- en vierhoeken. Sluit ook de kop onder de ezelsrug.
        b.muur.vlak([f(Ld,-2.6,-T),f(Ld,-2.6,T),f(Ld,h0,T),f(Ld,h0,-T)],[[0,0],[1,0],[1,1.5],[0,1.5]],ROOD,f.richting(1,0,0));
        b.muur.vlak([f(Ld,h0,-T),f(Ld,h0,T),f(Ld,h1,0)],[[0,0],[1,0],[.5,.7]],ROOD,f.richting(1,0,0)); const mu = 7 + (Ld - 7) * .52;
        info.beren.push({n:o.n, p:xz(f(mu,0,0)), lijn:info.dam.at(-1), kant:w});
        b.hout.kolom(f, mu, 0, -1.6, 2.9, 1.25, 1.12, 10, tint(ZAND, 1.12)); b.hout.kolom(f, mu, 0, 2.9, 3.15, 1.35, 1.35, 10, ZAND); b.lei.kolom(f, mu, 0, 3.15, 5.4, 1.3, .06, 10, WIT, { uv: .4 }); b.hout.kolom(f, mu, 0, 5.3, 6.1, .05, .02, 4, GOUD); blokkeer(f, 0, Ld, -T, T); } } }
  const dHier = info.walboom = []; { let over = 0; const r4 = STAD.wal[5]; for (const z of ZIJ) { const a = r4[z.i], c = r4[(z.i + 1) % nW], L = Math.hypot(c[0] - a[0], c[1] - a[1]); let s = 8.5 - over; for (; s < L; s += 8.5) { const x = a[0] + (c[0] - a[0]) * s / L - z.n[0] * 1.6, y = a[1] + (c[1] - a[1]) * s / L - z.n[1] * 1.6, se = (x - z.a[0]) * z.e[0] + (y - z.a[1]) * z.e[1]; if (z.open.some(o => o.n === 'Haven' && Math.abs(se - o.s - o.k * 22) < o.hw + 3) || r.kans(.06)) continue; dHier.push([[x, 4.5, y], r.tussen(6, 8.6)]); } over = L - s + 8.5; } }
  for (let i=dHier.length; i--;) {
    const [x,,y]=dHier[i][0];
    if (POORT.some(({o,z})=>Math.abs((x-o[0])*z.e[0]+(y-o[1])*z.e[1])<5 && Math.hypot(x-o[0],y-o[1])<40)) dHier.splice(i,1);
  }
  // ----- kademuren; buiten de wal een grasoever -----
  const stil = STAD.vaart.find(v => v.n === 'Oude stadsgracht').p, STIL = (x, z) => stil.some((q, i) => { const e = stil[i + 1]; if (!e) return false; const dx = e[0] - q[0], dz = e[1] - q[1], t = Math.max(0, Math.min(1, ((x - q[0]) * dx + (z - q[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - q[0] - dx * t, z - q[1] - dz * t) < 9; }); // doodlopend water met grasoevers, zoals op Haubois
  const oever = (P, inWater, grasoever, sla) => P.forEach((a, i) => { const c = P[(i + 1) % P.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < .15 || sla?.((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)) return; const e = [(c[0] - a[0]) / L, (c[1] - a[1]) / L]; let n = [-e[1], e[0]]; const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]; if (!inWater(m[0] + n[0] * .4, m[1] + n[1] * .4)) n = [-n[0], -n[1]]; // n wijst naar het water
    if (grasoever || STIL(...m)) { gras([[a[0] - n[0] * .8, .04, a[1] - n[1] * .8], [c[0] - n[0] * .8, .04, c[1] - n[1] * .8], [c[0] + n[0] * 1.8, -1.9, c[1] + n[1] * 1.8], [a[0] + n[0] * 1.8, -1.9, a[1] + n[1] * 1.8]], tint(G, .8)); return; }
    b.muur.vlak([[a[0], -2.4, a[1]], [c[0], -2.4, c[1]], [c[0], .1, c[1]], [a[0], .1, a[1]]], [[0, 0], [L * S, 0], [L * S, 1.25], [0, 1.25]], tint(BRON, .82), [n[0], 0, n[1]]); const f = kader(a[0], a[1], e[0], e[1], -n[0], -n[1]); b.hout.doos(f, -.12, L + .12, 0, .15, -.1, .5, STOEP); if (L > 9) for (let s = 4; s < L - 3; s += 11) b.hout.kolom(f, s, .9, 0, .75, .13, .1, 6, tint(STOEP, .7)); });
  const nat = (x, z) => STAD.water.some(q => binnen(q.p, x, z) && !q.g.some(h => binnen(h, x, z))), bijWal = (x, z) => ZIJ.some(q => q.open.some(o => { if (!o.water) return false; const d = (x - q.a[0]) * q.n[0] + (z - q.a[1]) * q.n[1], u = (x - q.a[0]) * q.e[0] + (z - q.a[1]) * q.e[1]; return d < 7.3 && d > -9 && Math.abs(u - o.s - o.k * d) < 16; })) || ZIJ.some(q => { const s = (x - q.a[0]) * q.e[0] + (z - q.a[1]) * q.e[1]; return s > -2 && s < q.L + 2 && Math.abs((x - q.a[0]) * q.n[0] + (z - q.a[1]) * q.n[1]) < 1.6; });
  for (const w of STAD.water) { oever(w.p, nat, false, bijWal); for (const g of w.g) oever(g, nat, false); }
  const inG = (x, z) => binnen(STAD.gracht, x, z), inB = (x, z) => STAD.buitenwater.some(q => (q!==buitenBoter || z<=-846) && binnen(q.p, x, z));
  // Ook bij een lange rechte grachtkant mag er geen grasdam in de mond staan.
  const gracht = STAD.gracht.flatMap((a,i) => {
    const c = STAD.gracht[(i+1)%STAD.gracht.length];
    if(!STAD.buitenwater.some(w=>w.p.some(p=>Math.hypot(a[0]-p[0],a[1]-p[1])<120)))return [a];
    const n = Math.max(1,Math.ceil(Math.hypot(a[0]-c[0],a[1]-c[1])/1.5));
    return Array.from({length:n},(_,j)=>[a[0]+(c[0]-a[0])*j/n,a[1]+(c[1]-a[1])*j/n]);
  });
  oever(gracht, inG, true, inB);
  // Lage gemetselde beschoeiing aan de veldzijde onder het grastalud.
  for(const [i,a] of gracht.entries()){
    const c=gracht[(i+1)%gracht.length], x=(a[0]+c[0])/2,z=(a[1]+c[1])/2;
    const l=Math.hypot(c[0]-a[0],c[1]-a[1]);
    if(l<.05 || inB(x,z) || buitenOpen(x,z,1.6))continue;
    let u=(c[1]-a[1])/l,v=(a[0]-c[0])/l;
    if(!inG(x+u,z+v)){u=-u;v=-v;}
    const p=(a,d,y)=>[a[0]+d*u,y,a[1]+d*v];
    b.muur.vlak([p(a,1.72,-2.16),p(c,1.72,-2.16),p(c,1.46,-.63),p(a,1.46,-.63)],
      [[0,0],[l*S,0],[l*S,.77],[0,.77]],tint(BRON,.83),[u,.2,v]);
    gras([p(a,1.46,-.63),p(c,1.46,-.63),p(c,-.1,-.38),p(a,-.1,-.38)],[.51,.49,.33]);
  }
  for (const w of STAD.buitenwater) if(w !== diep && w !== buitenBoter) oever(w.p, inB, true, inG);
  // Aaneengesloten taluds, een natte rand en onderbroken rietkragen.
  for(const [banken,as,riet] of [[oevers,profiel,toeval(164305)],[boterOevers,boterProfiel,toeval(164306)]])
  for (const [j,rij] of banken.entries()) {
    const s = 2*j-1;
    const baan = ([x,z],u,y) => [x+s*u,y,z];
    for (let i=1;i<rij.length;i++) {
      const a=rij[i-1], c=rij[i];
      if (inG((a[0]+c[0])/2,(a[1]+c[1])/2)) continue;
      const rand = (u,y,v,h,k) => gras([baan(a,u,y),baan(c,u,y),baan(c,v,h),baan(a,v,h)],k);
      rand(1.7,.035,-.5,-.83,tint(G,.82));
      rand(-.5,-.83,-1.85,-1.94,[.45,.36,.25]);
      if (Math.abs(a[1])<535 || Math.abs(a[1])>1300 || riet()>.32) continue;
      for(let m=0;m<8;m++) {
        const z = a[1]+(c[1]-a[1])*riet(), [x,r]=as(z);
        const u=x+s*(r-riet.tussen(1.12,1.8)), h=riet.tussen(-.8,.18);
        for(let l=-1;l<=1;l++) {
          const k=tint([.27,.28,.09],riet.tussen(.65,1.45));
          const blad=[[u,-1.62,z-.07],[u,-1.62,z+.07],[u+l*.23,h-.11*Math.abs(l),z+l*.17]];
          b.hout.vlak(blad,null,k); b.hout.vlak(blad.reverse(),null,k);
        }
      }
    }
  }
  // Houten stootpalen en een stapel stenen op de Steenmarkt.
  for (const u of [-4.7,-2.4,0,2.4,4.7]) b.hout.kolom(kop,u,-.27,-2,.68,.15,.13,7,HOUT);
  b.hout.doos(kop,-5.45,5.45,-.5,-.17,-.37,.08,HOUT);
  for(const u of [-4.1,2.2]){
    for(let i=0;i<5;i++){
      const n=8-Math.max(0,i-2), v=.9+.07*(i%2);
      for(let j=0;j<n;j++) b.hout.doos(kop,u+j*.25,u+j*.25+.24,i*.103,i*.103+.098,v,v+.72,tint(STEEN.rood,.46+.1*((i+2*j)%5)));
    }
    blokkeer(kop,u,u+2,.9,1.7);
  }
  // ----- bruggen: stenen bogen zoals de Boteringeboog bij Pronk (1754), en houten ophaalbruggen -----
  for (const q of BRUG) { const { f, L, H, W, b: br } = q, n = 14, yy = v => H * (1 - (2 * v / L) ** 2), F = f.richting;
    if (!q.hout) { const top = [], boog = [], hb = br / 2 - .9; for (let i = 0; i <= n; i++) { const v = -L / 2 + L * i / n; top.push([v, yy(v)]); } for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; boog.push([Math.cos(a) * hb, -2.4 + Math.sin(a) * (yy(0) + 1.9)]); }
      for (const w of [-1, 1]) { const g = kader(...xz(f(w * W, 0, 0)), ...xz(F(0, 0, 1)), ...xz(F(-w, 0, 0))); const C = [[-br / 2 - 1, -2.4], [-hb, -2.4], ...boog.slice(1, -1).reverse(), [hb, -2.4], [br / 2 + 1, -2.4], ...top.filter(t => Math.abs(t[0]) < br / 2 + 1).reverse()]; plaat(b.muur, g, C, [], 0, STEEN.bruin); for (let i = 0; i < n; i++) { const [v0, y0] = top[i], [v1, y1] = top[i + 1]; if (Math.min(Math.abs(v0), Math.abs(v1)) > br / 2 + 3.4) continue; for (const [u, na] of [[-.02, -1], [.34, 1]]) b.muur.vlak([g(v0, y0 - (na < 0 ? .5 : .1), u), g(v1, y1 - (na < 0 ? .5 : .1), u), g(v1, y1 + .85, u), g(v0, y0 + .85, u)], [[v0 * S, 0], [v1 * S, 0], [v1 * S, .6], [v0 * S, .6]], STEEN.bruin, g.richting(0, 0, na)); b.hout.vlak([g(v0, y0 + .86, -.1), g(v1, y1 + .86, -.1), g(v1, y1 + .86, .42), g(v0, y0 + .86, .42)], null, ZAND, [0, 1, 0]); b.hout.vlak([g(v0, y0 + .7, -.1), g(v1, y1 + .7, -.1), g(v1, y1 + .86, -.1), g(v0, y0 + .86, -.1)], null, ZAND, g.richting(0, 0, -1)); } }
      for (let i = 0; i < 10; i++) { const [p, z] = [boog[i], boog[i + 1]]; b.muur.vlak([f(-W, p[1], p[0]), f(W, p[1], p[0]), f(W, z[1], z[0]), f(-W, z[1], z[0])], [[0, 0], [W, 0], [W, .8], [0, .8]], tint(BRON, .6), F(0, -1, -(p[0] + z[0]) / 20)); }
      for (let i = 0; i < n; i++) b.hout.vlak([f(-W, top[i][1] + .03, top[i][0]), f(W, top[i][1] + .03, top[i][0]), f(W, top[i + 1][1] + .03, top[i + 1][0]), f(-W, top[i + 1][1] + .03, top[i + 1][0])], null, tint(rgb('#857c69'), r.tussen(.85, 1.1)), [0, 1, 0]);
    } else { for (let i = 0; i < L / .45; i++) { const v = -L / 2 + i * .45; b.hout.vlak([f(-W, yy(v) + .03, v), f(W, yy(v) + .03, v), f(W, yy(v + .42) + .03, Math.min(L / 2, v + .42)), f(-W, yy(v + .42) + .03, Math.min(L / 2, v + .42))], null, tint(BALK, r.tussen(.95, 1.4)), [0, 1, 0]); }
      for (const w of [-1, 1]) { b.hout.doos(f, w * W - .1, w * W + .1, -.15, .25, -L / 2 + 1, L / 2 - 1, BALK, { onder: true }); b.hout.doos(f, w * W - .04, w * W + .04, H + .85, H + .95, -L / 2 + 1.2, L / 2 - 1.2, BALK, { onder: true }); for (let v = -L / 2 + 1.2; v < L / 2 - 1; v += 2.2) b.hout.doos(f, w * W - .06, w * W + .06, 0, H + .9, v - .06, v + .06, BALK); for (const v of [-br / 4, br / 4]) b.hout.kolom(f, w * W * .85, v, -3, .3, .16, .16, 6, HOUT); }
      if (br > 10) { for (const w of [-1, 1]) { b.hout.doos(f, w * W - .16, w * W + .16, 0, 5.4, -br / 4 - .16, -br / 4 + .16, BALK); b.hout.vlak([f(w * W * .8 - .1, 5.9, -br / 4 - 4.4), f(w * W * .8 + .1, 5.9, -br / 4 - 4.4), f(w * W * .8 + .1, 5.1, -br / 4 + 5), f(w * W * .8 - .1, 5.1, -br / 4 + 5)], null, BALK, [0, 1, 0]); b.hout.vlak([f(w * W * .8 - .1, 5.65, -br / 4 - 4.4), f(w * W * .8 + .1, 5.65, -br / 4 - 4.4), f(w * W * .8 + .1, 4.85, -br / 4 + 5), f(w * W * .8 - .1, 4.85, -br / 4 + 5)], null, BALK, [0, -1, 0]); for (const s of [-1, 1]) b.hout.vlak([f(w * W * .8 + s * .1, 5.65, -br / 4 - 4.4), f(w * W * .8 + s * .1, 4.85, -br / 4 + 5), f(w * W * .8 + s * .1, 5.1, -br / 4 + 5), f(w * W * .8 + s * .1, 5.9, -br / 4 - 4.4)], null, BALK, F(s, 0, 0)); b.hout.doos(f, w * W * .8 - .03, w * W * .8 + .03, .5, 5, -br / 4 + 4.85, -br / 4 + 4.91, IJZER); } b.hout.doos(f, -W - .2, W + .2, 5.3, 5.6, -br / 4 - .15, -br / 4 + .15, BALK, { onder: true }); } } }
  const wachthuis = (p, u, v, w = 5, d = 4.4) => { const g = kader(...xz(p.f(u, 0, v)), ...xz(p.f.richting(0, 0, u > 0 ? 1 : -1)), ...xz(p.f.richting(u > 0 ? 1 : -1, 0, 0))), q = u > 0 ? g : g; pand(b, q, w, d, r, { H: 2.9, G: 3, k: STEEN.bruin, top: 'trap', tp: { t: 4 }, items: [{ t: 'deur', n: 'dr_1', u: 1.2, y: .05, w: 1, h: 2.1, laag: true }, { t: 'raam', n: 'kr2g', u: w - 1.6, y: 1, w: 1.2, h: 1.4 }], dak: DAK.rood, straat: false, kaal: true }, info); blokkeer(q, 0, w, 0, d); };
  for (const p of POORT) {
    const f = p.f;
    bouwPoort(b,p,blokkeer);
    if (p.n === 'Steentilpoort') { wachthuis(p,4.6,33); wachthuis(p,-4.6,39,6.4,5); }
    info.lantaarn.push(f(3.4,3.2,30));
    // de vaste brug met twee gaten voor de kleppen, twee portalen, een hek halverwege en een buitenpoort, naar de doorsnede van Haubois
    const A = -p.len, E = 8.5, [V1, V2] = klepPlek(p), VAK = [[A, V2 - KLEP], [V2, V1 - KLEP], [V1, E]]; for (const [v0, v1] of VAK) { for (let v = v0; v < v1 - .05; v += .5) b.hout.vlak([f(-2.5, .3, v), f(2.5, .3, v), f(2.5, .3, Math.min(v1, v + .46)), f(-2.5, .3, Math.min(v1, v + .46))], null, tint(BALK, r.tussen(.95, 1.4)), [0, 1, 0]); b.hout.vlak([f(-2.5, -.1, v0), f(2.5, -.1, v0), f(2.5, .3, v0), f(-2.5, .3, v0)], null, BALK, f.richting(0, 0, -1)); b.hout.vlak([f(-2.5, -.1, v1), f(2.5, -.1, v1), f(2.5, .3, v1), f(-2.5, .3, v1)], null, BALK, f.richting(0, 0, 1));
      const h1 = Math.min(v1, 2); for (const w of [-1, 1]) { b.hout.doos(f, w * 2.5 - .12, w * 2.5 + .12, -.1, .3, v0, v1, BALK, { onder: true }); if (h1 > v0) for (const y of [.62, 1.12]) b.hout.doos(f, w * 2.5 - .05, w * 2.5 + .05, y, y + .12, v0, h1, BALK, { onder: true }); const n = Math.max(1, Math.round((h1 - v0) / 3)); for (let i = 0; i <= n; i++) { const v = v0 + .12 + (h1 - v0 - .24) * i / n; b.hout.doos(f, w * 2.5 - .08, w * 2.5 + .08, .2, 1.32, v - .08, v + .08, BALK); b.hout.kolom(f, w * 2.5, v, 1.32, 1.5, .1, .06, 6, BALK); if (v < 0) { b.hout.doos(f, w * 2.3 - .17, w * 2.3 + .17, -3.2, -.1, v - .17, v + .17, HOUT); if (w > 0) b.hout.doos(f, -2.9, 2.9, -.4, -.1, v - .14, v + .14, BALK, { onder: true }); } } } }
    portaal(b, f, V1); portaal(b, f, V2);
    { const m = (V1 - KLEP + V2) / 2; for (const w of [-1, 1]) { b.hout.doos(f, w * 2.75 - .16, w * 2.75 + .16, -2.4, 3.7, m - .16, m + .16, BALK); b.hout.kolom(f, w * 2.75, m, 3.7, 4.5, .22, .03, 4, BALK, { draai: .785 }); b.hout.vlak([f(w * 3.7, .1, m - .08), f(w * 3.7, .1, m + .08), f(w * 2.85, 2.9, m + .08), f(w * 2.85, 2.9, m - .08)], null, BALK, f.richting(w, .3, 0)); for (let i = 0; i < 8; i++) b.hout.doos(f, w * 2.62 - .04, w * 2.62 + .04, .45, 2.9, m + .22 + i * .29, m + .31 + i * .29, tint(BALK, 1.2)); for (const y of [.6, 1.7, 2.75]) b.hout.doos(f, w * 2.6 - .05, w * 2.6 + .05, y, y + .12, m + .15, m + 2.45, BALK, { onder: true }); } }
    for (const w of [-1, 1]) { for (let i = 0; i < 9; i++) b.hout.doos(f, w * (3.1 + i * .42) - .17, w * (3.1 + i * .42) + .17, -2, 3.4, A + 1.92, A + 2.08, tint(BALK, r.tussen(.8, 1.2))); b.hout.doos(f, w * 2.7 - .2, w * 2.7 + .2, 0, 4.6, A + 1.8, A + 2.2, BALK); for (let i = 0; i < 5; i++) b.hout.doos(f, w * 2.5 - .05, w * 2.5 + .05, .35, 3.6 + Math.sin(i / 4 * 1.57) * .5, A + 2.3 + i * .44, A + 2.7 + i * .44, tint(BALK, 1.1)); } b.hout.doos(f, -3, 3, 4.4, 4.7, A + 1.8, A + 2.2, BALK, { onder: true }); }
  // ----- binnen A-poort: de ronde middeleeuwse poorttoren, naar Pronk (1173_0100_0046) -----
  { const [px, pz] = STAD.binnenA, f = kader(px, pz, 1, 0, 0, 1), k = tint(STEEN.klooster, .95), n = 16, Rr = 7.4, dr = -Math.PI / 8, q = (i, y, R = Rr) => { const a = dr + i / n * 6.28319; return f(Math.cos(a) * R, y, Math.sin(a) * R); };
    for (let i = 0; i < n; i++) { const poort = i < 2 || (i >= 8 && i < 10), y0 = poort ? 5 : 0, m = dr + (i + .5) / n * 6.28319, na = [Math.cos(m), 0, Math.sin(m)]; b.muur.vlak([q(i, y0), q(i + 1, y0), q(i + 1, 10.4), q(i, 10.4)], [[i * 1.45, y0 * S], [i * 1.45 + 1.45, y0 * S], [i * 1.45 + 1.45, 5.2], [i * 1.45, 5.2]], k, na); b.hout.vlak([q(i, 9.6), q(i + 1, 9.6), q(i + 1, 10.4, Rr + .6), q(i, 10.4, Rr + .6)], null, tint(ZAND, .7), [na[0], -1, na[2]]); b.muur.vlak([q(i, 10.4, Rr + .6), q(i + 1, 10.4, Rr + .6), q(i + 1, 13.6, Rr + .6), q(i, 13.6, Rr + .6)], [[i * 1.5, 5.2], [i * 1.5 + 1.5, 5.2], [i * 1.5 + 1.5, 6.8], [i * 1.5, 6.8]], k, na); const g0 = q(i, 0, Rr + .6), g1 = q(i + 1, 0, Rr + .6), gL = Math.hypot(g1[0] - g0[0], g1[2] - g0[2]), g = kader(g1[0], g1[2], (g0[0] - g1[0]) / gL, (g0[2] - g1[2]) / gL, -na[0], -na[2]); deel(b, g, i % 2 ? 'kzg' : 'got2', gL / 2, 11, -.05, { w: 1.1, h: 2 }); if (!poort && i % 3 === 0) deel(b, g, 'kzg', gL / 2, 6, .56, { w: .7, h: 1.1 }); }
    for (const s of [-1, 1]) b.muur.vlak([f(-6.9, 0, s * 2.83), f(6.9, 0, s * 2.83), f(6.9, 5, s * 2.83), f(-6.9, 5, s * 2.83)], [[0, 0], [6.9, 0], [6.9, 2.5], [0, 2.5]], tint(k, .75), [0, 0, -s]); b.muur.vlak([f(-7, 5, -2.9), f(7, 5, -2.9), f(7, 5, 2.9), f(-7, 5, 2.9)], null, tint(k, .5), [0, -1, 0]); b.hout.kolom(f, 0, 0, 13.6, 13.9, Rr + .9, Rr + .9, 16, ZAND); b.lei.kolom(f, 0, 0, 13.9, 22, Rr + .8, 1.2, 16, WIT, { uv: .4, draai: dr }); b.lei.kolom(f, 0, 0, 22, 27, 1.5, .05, 8, WIT, { uv: .4 }); b.hout.kolom(f, 0, 0, 26.8, 28.6, .06, .03, 4, GOUD);
    for (const s of [-1, 1]) { b.muur.kolom(f, 5.4, s * 6.4, 0, 18.5, 1.5, 1.5, 10, k, { uv: S }); b.hout.kolom(f, 5.4, s * 6.4, 18.5, 18.8, 1.8, 1.8, 10, ZAND); b.lei.kolom(f, 5.4, s * 6.4, 18.8, 27.5, 1.75, .04, 10, WIT, { uv: .4 }); b.hout.kolom(f, 5.4, s * 6.4, 27.3, 29, .05, .03, 4, GOUD); bots.push(Array.from({ length: 9 }, (_, i) => { const a = Math.asin(2.85 / 7.6) + (Math.PI - 2 * Math.asin(2.85 / 7.6)) * i / 8; return [px + Math.cos(a) * 7.7, pz + s * Math.sin(a) * 7.7]; })); } info.lantaarn.push(f(-8, 4.4, 2.6), f(8, 4.4, -2.6)); }
  // ----- het nieuwe Tuighuis van 1644 op zijn eiland (0817_10084_0001) -----
  { const w = STAD.water.flatMap(q => q.g.map(g => [q, g])).map(([, g]) => g).sort((a, c) => Math.hypot(a[0][0] - STAD.artil[0], a[0][1] - STAD.artil[1]) - Math.hypot(c[0][0] - STAD.artil[0], c[0][1] - STAD.artil[1]))[0]; if (w) { let li = 0, lL = 0; w.forEach((a, i) => { const c = w[(i + 1) % w.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L > lL) { lL = L; li = i; } }); let a = w[li], c = w[(li + 1) % w.length], e = [(c[0] - a[0]) / lL, (c[1] - a[1]) / lL], n = [-e[1], e[0]]; const m = [0, 1].map(i => w.reduce((s, q) => s + q[i] / w.length, 0)); if ((m[0] - a[0]) * n[0] + (m[1] - a[1]) * n[1] < 0) n = [-n[0], -n[1]]; if (n[0] * e[1] - n[1] * e[0] < 0) { a = c; e = [-e[0], -e[1]]; }
      let br = 0; for (const q of w) br = Math.max(br, (q[0] - a[0]) * n[0] + (q[1] - a[1]) * n[1]); const at = (u, v) => [a[0] + e[0] * u + n[0] * v, a[1] + e[1] * u + n[1] * v], Lh = lL - 14, f = kader(...at(7, br / 2 - 5), ...e, ...n), it = []; for (let i = 0; i < 9; i++) it.push(i % 4 === 2 ? { t: 'deur', n: 'db_1', u: Lh * (i + .5) / 9, y: .05, w: 2.6, h: 3.2, laag: true } : { t: 'raam', n: 'kzg', u: Lh * (i + .5) / 9, y: 1.6, w: 1, h: 1.6 }); const o = k => ({ H: 5, G: 8.4, k: k || tint(STEEN.vaal, 1.05), items: it, dak: DAK.rood, eind: 'spits', straat: false, vrij: true, schoorstenen: [] }); dwars(b, f, Lh, 11, r, o(), info); blokkeer(f, 0, Lh, 0, 11);
      for (const u of [Lh * .2, Lh * .62]) { const g = kader(...xz(f(u, 0, -1.4)), ...e, ...n); pand(b, g, 7.4, 12, r, { H: 5, G: 6.8, k: tint(STEEN.vaal, 1.02), top: 'spits', tp: {}, items: [{ t: 'deur', n: 'db_1', u: 3.7, y: .05, w: 2.4, h: 3, laag: true }, { t: 'raam', n: 'kzg', u: 2.4, y: 5.4, w: .9, h: 1.3 }, { t: 'raam', n: 'kzg', u: 5, y: 5.4, w: .9, h: 1.3 }, { t: 'raam', n: 'kzg', u: 3.7, y: 8, w: .8, h: 1.1 }], dak: DAK.rood, straat: false, kaal: true }, info); blokkeer(g, 0, 7.4, 0, 3); }
      info.tuighuis = f(Lh / 2, 0, 5); } }
  // De voorste van twee molens bij het Oude Rondeel vervalt voor 1650
  // (Poppen, vóór 1643). Welke verdween is een interpretatie.
  const molenplekken=STAD.molens.filter(([x,z])=>Math.hypot(x+239,z-645)>2);
  // Ook de verdwenen molen houdt zijn plaats in de reeks kleurvarianten.
  const varianten=STAD.molens.map(plek=>({plek,h:r.tussen(.5,.9),pl:tint(HOUT,r.tussen(1.15,1.6)),
    planken:Array.from({length:2*(12+18)},()=>r.tussen(.82,1.12)),v:r.tussen(.75,1.15),f0:r()*6}));
  const molens = varianten.filter(m=>molenplekken.includes(m.plek)).map(({plek:[x,z],h,pl,planken,v,f0})=>{
    let plank=0;
    const y = binnen(R0, x, z) ? 1.6 : .8, f = kader(x, z, Math.cos(h), -Math.sin(h), Math.sin(h), Math.cos(h), y); for (let j = 0; j < 14; j++) { const a = j / 14 * 6.28319, c = (j + 1) / 14 * 6.28319, p = (t, R, yy) => [x + Math.cos(t) * R, yy, z + Math.sin(t) * R]; gras([p(a, 8.5, 0), p(c, 8.5, 0), p(c, 4.6, y), p(a, 4.6, y)], G); gras([p(a, 4.6, y), p(c, 4.6, y), [x, y, z]], G); }
    b.hout.kolom(f, 0, 0, 0, 5, .34, .34, 8, HOUT); for (const s of [0, 1, 2, 3]) { const a = s * 1.5708 + .785, p = [Math.cos(a) * 3.1, Math.sin(a) * 3.1]; b.hout.kolom(f, p[0], p[1], 0, .6, .35, .35, 6, STOEP); for (const w of [-.14, .14]) { const nx = -Math.sin(a) * w, nz = Math.cos(a) * w; for (const kt of [-1, 1]) b.hout.vlak([f(p[0] + nx, .6, p[1] + nz), f(p[0] + nx, .95, p[1] + nz), f(nx, 3.9, nz), f(nx, 3.4, nz)], null, HOUT, f.richting(-Math.sin(a) * kt, 0, Math.cos(a) * kt)); } }
    const W = 1.75, Dd = 2.7, y0 = 3.6, y1 = 9.4; for (const [A, B, na] of [[[-W, -Dd], [W, -Dd], [0, 0, -1]], [[-W, Dd], [W, Dd], [0, 0, 1]], [[-W, -Dd], [-W, Dd], [-1, 0, 0]], [[W, -Dd], [W, Dd], [1, 0, 0]]]) { const n = Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / .3); for (let q = 0; q < n; q++) { const P = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t], s = P(q / n), e = P((q + 1) / n); b.hout.vlak([f(s[0], y0, s[1]), f(e[0], y0, e[1]), f(e[0], y1, e[1]), f(s[0], y1, s[1])], null, tint(pl, planken[plank++]), f.richting(...na)); } } b.hout.vlak([f(-W, y0, -Dd), f(W, y0, -Dd), f(W, y0, Dd), f(-W, y0, Dd)], null, DONKER, [0, -1, 0]);
    for (const s of [-1, 1]) { b.hout.vlak([f(s * (W + .25), y1 - .15, -Dd - .3), f(s * (W + .25), y1 - .15, Dd + .3), f(0, y1 + 2.5, Dd + .3), f(0, y1 + 2.5, -Dd - .3)], null, tint(HOUT, .95), f.richting(s, 1, 0)); b.hout.vlak([f(-W, y1, s * Dd), f(W, y1, s * Dd), f(0, y1 + 2.35, s * Dd)], null, tint(pl, .95), f.richting(0, 0, s)); } b.hout.doos(f, -.4, .4, y0 + .3, y0 + 2.2, Dd + .01, Dd + .05, DONKER); for (const s of [-.45, .45]) b.hout.vlak([f(s - .08, .1, Dd + 4.2), f(s + .08, .1, Dd + 4.2), f(s + .08, y0 + .3, Dd), f(s - .08, y0 + .3, Dd)], null, BALK, [0, 1, 0]); for (let q = 0; q < 11; q++) { const t = q / 11; b.hout.doos(f, -.45, .45, .25 + t * y0, .31 + t * y0, Dd + 4.1 - t * 4.2, Dd + 4.4 - t * 4.2, BALK, { onder: true }); } b.hout.doos(f, -.1, .1, .4, .6, Dd, Dd + 7, BALK, { onder: true });
    blokkeer(f, -3.2, 3.2, -3.2, 3.2); const p = f(0, y1 + .4, -Dd - .75); return {p,h,v,f0}; });
  // ----- schepen langs de kades -----
  bouwVerlaten(b, info, STEEN, ZAND, nat);
  const schepen = []; { const plek = (n, aantal, groot) => { const v = STAD.vaart.find(q => q.n === n); let tot = 0; const len = v.p.slice(1).map((q, i) => { const l = Math.hypot(q[0] - v.p[i][0], q[1] - v.p[i][1]); tot += l; return l; }); for (let i = 0, k = 0; i < aantal && k < aantal * 14; k++) { let s = r() * tot, j = 0; while (j < len.length - 1 && s > len[j]) s -= len[j++]; const a = v.p[j], c = v.p[j + 1], ex = (c[0] - a[0]) / len[j], ez = (c[1] - a[1]) / len[j], z = r.kies([-1, 1]), gr = groot && r.kans(.62), o = z * (v.b / 2 - (gr ? 2.7 : 1.5)), x = a[0] + ex * s - ez * o, y = a[1] + ez * s + ex * o; const soort = ladingschip(n,gr,r()), lg = gr ? 9 : soort === 'jol' ? 3 : 5.6; if (![-1, 0, 1].every(t => nat(x + ex * lg * t, y + ez * lg * t) || inG(x + ex * lg * t, y + ez * lg * t) && !binnen(R0, x, y)) || BRUG.some(q => Math.hypot(q.p[0] - x, q.p[1] - y) < lg + q.W + 3) || info.dam.some(([A, C]) => { const L = Math.hypot(C[0] - A[0], C[1] - A[1]), t = Math.max(0, Math.min(1, ((x - A[0]) * (C[0] - A[0]) + (y - A[1]) * (C[1] - A[1])) / L / L)); return Math.hypot(x - A[0] - (C[0] - A[0]) * t, y - A[1] - (C[1] - A[1]) * t) < lg * .45 + 4; }) || schepen.some(q => Math.hypot(q.x - x, q.z - y) < (q.gr ? 9 : 3.6) + lg) || ZIJ.some(q => { const d = (x - q.a[0]) * q.n[0] + (y - q.a[1]) * q.n[1], t = (x - q.a[0]) * q.e[0] + (y - q.a[1]) * q.e[1]; return t > 0 && t < q.L && d > -8 && d < 34; })) continue; { const sc = r.tussen(.9, 1.06), H = HALF[soort] * sc + .3; let ruim = 1e9; for (const t of [-.75, 0, .75]) { let d = 0; while (d < 14 && nat(x + ex * lg * t - ez * z * d, y + ez * lg * t + ex * z * d)) d += .1; ruim = Math.min(ruim, d); } const m = ruim > 13 ? 0 : ruim - H, X = x - ez * z * m, Z = y + ex * z * m; schepen.push({ water:n, x: X, z: Z, h: Math.atan2(ex, ez) + (r.kans(.5) ? Math.PI : 0), gr, soort, lading: vracht(soort), s: sc }); i++; } } }; plek('Haven', 20, true); plek('A', 15, true); plek('Loopende Diep', 14, true); plek('Schuitendiep', 22, true); plek('Damsterdiep', 8, true); plek('Zuiderdiep', 14, false); plek('Boterdiep', 6, false); }
  // ----- leerlooierskuipen en de scheepswerf -----
  for (const [x, z] of STAD.wijk.leer) { const f = kader(x - 11, z - 7, 1, 0, 0, 1); for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { b.hout.doos(f, i * 2.5, i * 2.5 + 1.9, 0, .28, j * 2.8, j * 2.8 + 2, BALK); b.hout.vlak([f(i * 2.5 + .15, .29, j * 2.8 + .15), f(i * 2.5 + 1.75, .29, j * 2.8 + .15), f(i * 2.5 + 1.75, .29, j * 2.8 + 1.85), f(i * 2.5 + .15, .29, j * 2.8 + 1.85)], null, rgb(r.kies(['#2a1a10', '#3a2413', '#1f1a14'])), [0, 1, 0]); } blokkeer(f, 0, 22, 0, 13.4); }
  // ----- boerderijen langs de wegen buiten de poorten -----
  for (const p of POORT) for (const w of [-1, 1]) for (let i = 0; i < (p.n === 'A-poort' ? 7 : 2); i++) { const v = p.n === 'A-poort' ? -p.len - 14 - i * 19 : -p.len - 38 - i * 62 - r() * 20, q = xz(p.f(w * (p.n === 'A-poort' ? r.tussen(6, 8) : r.tussen(13, 22)), 0, v)), a = xz(p.f.richting(0, 0, w)), n = xz(p.f.richting(w, 0, 0)); if (p.n==='Ebbingepoort' || inG(...q) || inG(q[0] + n[0] * 20, q[1] + n[1] * 20) || inB(...q) || inB(q[0] + a[0] * 16, q[1] + a[1] * 16)) continue; const f = kader(...q, ...a, ...n), it = []; for (let j = 0; j < 4; j++) it.push(j === 2 ? { t: 'deur', n: 'dr_1', u: 9, y: .05, w: 1.2, h: 2.1, laag: true } : { t: 'raam', n: 'kr2_' + j, u: 2.6 + j * 3.2, y: .9, w: 1.1, h: 1.4 }); dwars(b, f, 14, 9, r, { H: 2.9, G: 6, k: STEEN.bruin, items: it, dak: r.kans(.5) ? DAK.oud : [1.25, 1.35, .9], eind: 'spits', wolf: true, straat: false, vrij: true, schoorstenen: [3] }, info); blokkeer(f, 0, 14, 0, 9); info.boom.push([f(-4, 0, 3), 7.5], [f(18, 0, 6), 6.6], [f(7, 0, 14), 7]); }
  { const V = bouwVesting({ b, info, blokkeer, gras, POORT, ZIJ, open: buitenOpen }); for (let i = dHier.length; i--;) if (V.kanon.some(q => Math.hypot(dHier[i][0][0] - q.p[0], dHier[i][0][2] - q.p[2]) < 8)) dHier.splice(i, 1); dHier.push(...V.boom); }
  { const hok = [...info.bezet, ...info.muur, ...bots], breed = STAD.straten.concat(KAART.straten); // plek voor een wachthuis: binnen de wal, niet op straat en niet in een huis
    const straat = (x, z) => breed.some(s => s.p.some((a, i) => { const c = s.p[i + 1]; if (!c) return false; const dx = c[0] - a[0], dz = c[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < (s.b || 8) / 2 + .3; }));
    bouwOudeStad(b, info, blokkeer, R => { const P = [...R, ...R.map((q, i) => [(q[0] + R[(i + 1) % 4][0]) / 2, (q[1] + R[(i + 1) % 4][1]) / 2]), [(R[0][0] + R[2][0]) / 2, (R[0][1] + R[2][1]) / 2]]; return P.every(q => binnen(STAD.wal[6], q[0], q[1]) && !nat(q[0], q[1]) && !straat(q[0], q[1]) && !hok.some(h => Math.abs(h[0][0] - q[0]) < 40 && binnen(h, q[0], q[1]))) && !hok.some(h => h.some(q => binnen(R, q[0], q[1]))) && !info.boom.some(t => binnen(R, t[0][0], t[0][2])); }, POORT); }
  bouwBuiten({ b, r, info, inG: (x, z) => binnen(BUITENRAND, x, z), inB, blokkeer, gras, POORT, molens });
  return { b, bots, molens, molenplekken, schepen, nat, inG };
}
