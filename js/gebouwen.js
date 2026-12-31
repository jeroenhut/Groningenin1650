// Gasthuizen, Academiegebouw, West-Indisch Huis en een woonhuis, naar tekeningen uit de Beeldbank Groningen.
// Plek volgens Haubois, behalve het woonhuis aan de Oude Boteringestraat, daarvan is alleen de straat bekend.
import { TUIN, SCHOOL } from './erven.js';
import { STAD } from './stadkaart.js';
import { toeval, kader, rgb, tint } from './hulp.js';
import { plaat, deel, gevel, vorm, top, sier, dwars, pand, STEEN, DAK, ZAND, HOUT, STOEP, IJZER, DONKER, GOUD, WIT } from './pand.js';
const xz = q => [q[0], q[2]], S = .5, ZK = tint(ZAND, 1.22);
const front = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); return [kader(a[0], a[1], dx / L, dz / L, dz / L, -dx / L), L]; };
export const schuif = (f, u, v) => kader(...xz(f(u, 0, v)), ...xz(f.richting(1, 0, 0)), ...xz(f.richting(0, 0, 1)));
const rij = (u0, u1, n, y, naam, w, h, o = {}) => Array.from({ length: n }, (_, i) => ({ t: 'raam', n: naam, u: u0 + (u1 - u0) * (i + .5) / n, y, w, h, ...o }));
// natuurstenen poortje met pijlers en een gekrulde bekroning
export function sierpoort(b, f, m, { w = 2.6, h = 3.4, d = .4, kroon = 'krul', k = ZK } = {}) {
  for (const s of [-1, 1]) { const u = m + s * (w / 2 + .42); for (let i = 0; i < 6; i++) b.hout.doos(f, u - .42 - (i % 2) * .05, u + .42 + (i % 2) * .05, i * h / 6, (i + 1) * h / 6 - .03, -d - (i % 2) * .06, .02, tint(k, i % 2 ? 1 : .86)); b.hout.doos(f, u - .55, u + .55, h, h + .22, -d - .2, .05, k, { onder: true }); }
  deel(b, f, 'poort', m, 0, -.06, { w, h }); b.hout.doos(f, m - w / 2 - 1, m + w / 2 + 1, h + .22, h + .62, -d - .12, .05, tint(k, .93), { onder: true }); b.hout.doos(f, m - w / 2 - 1.1, m + w / 2 + 1.1, h + .62, h + .8, -d - .25, .05, k, { onder: true });
  if (kroon === 'krul') { const y = h + .8, W = w * .5 + .5, P = [[m + W, y], [m + W, y + .3]]; for (let i = 0; i <= 6; i++) { const t = i / 6; P.push([m + W * (1 - .55 * t) + Math.sin(t * Math.PI) * -.22, y + .3 + t * 1.5]); } P.push([m + W * .45, y + 2]); for (let i = 1; i < 6; i++) { const a = i / 6 * Math.PI; P.push([m + Math.cos(a) * W * .45, y + 2 + Math.sin(a) * .5]); } const C = [...P, ...P.slice(0, 9).reverse().map(q => [2 * m - q[0], q[1]])]; for (const v of [-d, -.02]) plaat(b.hout, f, C, [], v, k, { naar: v < -.1 ? -1 : 1 }); deel(b, f, 'wapen', m, y + .35, -d - .03, { w: 1.1, h: 1.35 }); for (const s of [-1, 1]) sier(b, f, m + s * (w / 2 + .6), h + .8, -d / 2, 'obelisk'); sier(b, f, m, y + 2.5, -d / 2, 'bol'); }
  else { b.hout.vlak([f(m - w / 2 - 1, h + .8, -d), f(m + w / 2 + 1, h + .8, -d), f(m, h + 1.7, -d)], null, k, f.richting(0, 0, -1)); for (const s of [-1, 1]) sier(b, f, m + s * (w / 2 + .6), h + .9, -d / 2, 'bol'); }
}
const turret = (b, f, u, v, y, R, H) => { for (let i = 0; i < 8; i++) b.hout.kolom(f, u + Math.cos(i * .785) * R * .8, v + Math.sin(i * .785) * R * .8, y, y + 2.4, .09, .09, 4, ZAND); b.lei.kolom(f, u, v, y - 1.2, y, R * 1.05, R, 8, WIT, { uv: .4 }); b.hout.kolom(f, u, v, y, y + 2.4, R * .35, R * .35, 6, DONKER); b.lei.kolom(f, u, v, y + 2.4, y + 2.4 + H, R * 1.1, .03, 8, WIT, { uv: .4 }); b.hout.kolom(f, u, v, y + 2.3 + H, y + 4 + H, .04, .02, 4, GOUD); };

export function bouwGebouwen(b, info, blokkeer) {
  bouwStudie(b, info, blokkeer);
  const r = toeval(1614), g = n => STAD.gebouw.find(q => q.n === n), vleugel = (f, u0, u1, d, o) => { dwars(b, schuif(f, u0, 0), u1 - u0, d, r, { straat: false, vrij: true, dak: DAK.rood, eind: 'spits', schoorstenen: [], kapellen: [], ...o }, info); blokkeer(f, u0, u1, 0, d); };
  const huis = (f, u, w, d, o) => { pand(b, schuif(f, u, 0), w, d, r, { straat: false, tp: {}, dak: DAK.rood, ...o }, info); blokkeer(f, u, u + w, 0, d); };
  { // ----- Academiegebouw 1614: 1173_0079_0002, 0817_10145_0001, 0817_03169_0001 -----
    const G = g('academie'), [f, L] = front(G.a, G.b), k = tint(STEEN.klooster, 1.05), m = L / 2, luik = { open: 1, hoek: [.12, .12], vol: true }; vleugel(f, 7, m - 2.2, 9, { H: 3.9, G: 4.6, k, items: rij(.4, m - 9.6, 5, 1.1, 'kr2g', 1.5, 1.7, luik) }); vleugel(f, m + 2.2, L - 7, 9, { H: 3.9, G: 4.6, k, items: [{ t: 'deur', n: 'db_2', u: 1.4, y: .05, w: 1.2, h: 2.6, laag: true }, ...rij(2.6, L / 2 - 9.4, 4, 1.1, 'kr2g', 1.5, 1.7, luik)] });
    vleugel(f, m - 2.2, m + 2.2, 9, { H: 3.9, G: 4.6, k, items: [] }); sierpoort(b, f, m, { w: 2.7, h: 4, d: .6 });
    for (const u of [0, L - 7]) huis(f, u, 7, 12, { H: 4.2, G: 4.8, k, top: 'tand', items: [...rij(.4, 6.6, 2, 1.1, 'kr2g', 1.5, 1.8, luik), { t: 'raam', n: 'kr2g', u: 3.5, y: 4.6, w: 1.3, h: 1.6, ...luik }, { t: 'tand', y: 3.9 }], hoek: true }); info.lantaarn.push(f(m + 2.4, 3, -.7)); }
  { // ----- Sint-Geertruids- of Pepergasthuis 1636: 818_05679, 1173_0130_0026 -----
    const G = g('pepergasthuis'), [f, L] = front(G.a, G.b), k = tint(STEEN.klooster, .98); huis(f, 0, 6, 11, { H: 4.4, G: 4.8, k: STEEN.vaal, top: 'spits', items: [{ t: 'deur', n: 'poort', u: 3, y: .05, w: 2.8, h: 3.1, laag: true }] });
    vleugel(f, 6, 18.5, 9, { H: 6.4, G: 5, k: tint(STEEN.vaal, 1.04), items: [...rij(.6, 12, 4, 1.3, 'kz_1', .9, 1.7), ...rij(.6, 12, 5, 4, 'kzg', .85, 1.5)], kapellen: [6], schoorstenen: [11.6] });
    huis(f, 18.5, 10, 26, { H: 9.4, G: 8.6, k, top: 'spits', tp: { bw: 1.2 }, kaal: true, schoorsteen: false, items: [{ t: 'deur', n: 'poort', u: 5, y: .13, w: 2.4, h: 3.8, kz: ZK }, ...[2.4, 7.6].map(u => ({ t: 'raam', n: 'got2', u, y: 5, w: 1.7, h: 3.5, vorm: 'spits', diep: .4, licht: .5 })), { t: 'nis', u: 5, y: 5.4, w: .8, h: 1.8, vorm: 'spits', diep: .3 }, ...[3, 5, 7].map(u => ({ t: 'nis', u, y: 10.4, w: .9, h: 2.4, vorm: 'spits', diep: .25, in: [{ t: 'raam', n: 'hat_4', u, y: 10.5, w: .7, h: 1.2 }] })), { t: 'band', y: 9.3, h: .2, uit: .08 }] }); turret(b, f, 23.5, 15, 17.6, 1, 7);
    vleugel(f, 28.5, 44, 6, { H: 3.7, G: 3.2, k, items: [...rij(.5, 6, 4, 1.9, 'kzg', .6, .8), ...rij(10.4, 15, 3, 1.9, 'kzg', .6, .8)] }); sierpoort(b, f, 36.6, { w: 2.1, h: 3, kroon: 'fronton' });
    for (const [u, w, tn] of [[44, 6, 'krul'], [50, 6.4, 'spits'], [56.4, L - 56.4, 'trap']]) huis(f, u, w, 12, { H: 5.8, G: 4.4, k: STEEN[tn === 'krul' ? 'rood' : 'bruin'], top: tn, tp: tn === 'trap' ? { t: 5 } : {}, items: [{ t: 'raam', n: 'lint', u: w * .36, y: 1.1, w: Math.min(3, w * .55), h: 1.3 }, { t: 'deur', n: 'dr_2', u: w - 1, y: .1, w: 1.1, h: 2.3 }, { t: 'band', y: 3.2, h: .22, uit: .16, k: HOUT }, ...rij(.5, w - .5, 2, 3.7, 'kr2g', 1.2, 1.5), { t: 'raam', n: 'hat_1', u: w / 2, y: 6.6, w: .8, h: 1.1 }] }); info.lantaarn.push(f(18, 3, -.5)); }
  { // ----- Heilige Geest- of Pelstergasthuis: 0817_10435_0001 (rond 1635), 1173_0130_0032 (1786) -----
    const G = g('pelstergasthuis'), [f, L] = front(G.a, G.b), k = tint(STEEN.klooster, 1.03); huis(f, 0, 6, 12, { H: 4.6, G: 4.8, k, top: 'trap', tp: { t: 5 }, items: [...rij(.4, 5.6, 2, 1.1, 'kr2g', 1.4, 1.9), { t: 'raam', n: 'hat_2', u: 3, y: 5.2, w: .9, h: 1.2 }], hoek: true });
    vleugel(f, 6, 34, 9, { H: 4.5, G: 4.6, k, items: [{ t: 'deur', n: 'dr_1', u: 6.6, y: .05, w: 1.1, h: 2.5, laag: true }, ...rij(.4, 6, 2, 1.1, 'kr2g', 1.4, 2.1), ...rij(14, 24.6, 4, 1.1, 'kr2g', 1.4, 2.1), { t: 'deur', n: 'dr_3', u: 26.4, y: .05, w: 1.1, h: 2.5, laag: true }], kapellen: [4, 20], schoorstenen: [25] }); sierpoort(b, f, 16.6, { w: 2.8, h: 4, d: .55 });
    vleugel(f, 34, L, 10, { H: 8.4, G: 7.4, k, dak: DAK.oud, items: [{ t: 'deur', n: 'poort', u: L - 34 - 3, y: .1, w: 2, h: 3.4, kz: ZK, laag: true }, ...rij(.8, L - 39, 6, 2.6, 'got2', 1.8, 4.9, { vorm: 'spits', diep: .4, licht: .5 }), { t: 'raam', n: 'oog', u: L - 37, y: 5.2, w: 1.2, h: 1.2, vorm: 'rond' }, { t: 'tand', y: 7.9 }] }); turret(b, f, 46, 5, 15.4, 1, 8); info.lantaarn.push(f(19, 3, -.6)); }
  { // ----- Aduardergasthuis 1636: 1173_0076_0070 -----
    const G = g('aduardergasthuis'), [f, L] = front(G.a, G.b), k = tint(STEEN.vaal, 1.02); huis(f, 0, 7, 13, { H: 5, G: 4.6, k, top: 'spits', items: [...rij(.6, 6.4, 2, 1.2, 'kz_1', .85, 1.6), { t: 'raam', n: 'hat_1', u: 3.5, y: 5.6, w: .8, h: 1.1 }], hoek: true });
    vleugel(f, 7, 21, 6, { H: 3.4, G: 3, k, items: rij(9, 13.6, 3, 1.4, 'kzg', .7, 1.1) }); sierpoort(b, f, 13, { w: 1.9, h: 2.9, kroon: 'fronton' });
    vleugel(f, 21, 36, 9.5, { H: 7.4, G: 7.6, k: tint(STEEN.rood, 1.05), eind: 'trap', items: [...rij(.6, 8, 2, 1.3, 'kr2g', 1.4, 2.3), { t: 'deur', n: 'db_1', u: 12, y: .6, w: 1.3, h: 2.8, kz: ZK }, ...rij(.6, 8, 2, 4.6, 'kr2g', 1.4, 2.1), ...rij(9.6, 14.4, 2, 4.9, 'kz_0', .8, 1.5), { t: 'band', y: 4.1, h: .16, uit: .05 }], vlaams: { u: 5, w: 3, G: 3.4, top: 'trap', tp: { t: 4 } }, schoorstenen: [14.2] }); vleugel(f, 36, L, 7, { H: 3.6, G: 3.4, k, items: rij(.6, L - 36.6, 3, 1.2, 'kz_1', .8, 1.5), schoorstenen: [L - 37] }); }
  { // ----- West-Indisch Huis (sinds 1621): 1173_0076_0072 -----
    const G = g('westindisch'), [f, L] = front(G.a, G.b), k = tint(STEEN.vaal, 1.1); vleugel(f, 0, 8, 10, { H: 4.4, G: 5.4, k, items: [{ t: 'deur', n: 'poort', u: 5.6, y: .05, w: 2.8, h: 3.4, laag: true }, { t: 'raam', n: 'kzg', u: 2, y: 2, w: .8, h: 1.2 }] }); huis(f, 8, 7, 12, { H: 6.6, G: 5, k: tint(k, .95), top: 'spits', items: [{ t: 'raam', n: 'kr2g', u: 2, y: 1.2, w: 1.2, h: 1.9 }, { t: 'deur', n: 'db_0', u: 5, y: .1, w: 1.2, h: 2.7 }, ...rij(.6, 6.4, 2, 3.9, 'kr2g', 1.2, 1.7), { t: 'raam', n: 'lub_1', u: 3.5, y: 7, w: 1.2, h: 1.8 }] }); vleugel(f, 15, L, 9, { H: 6.2, G: 5, k, items: [...rij(.5, L - 15.5, 3, 1.2, 'kr2g', 1.3, 1.9), ...rij(.5, L - 15.5, 3, 3.9, 'kr2g', 1.3, 1.6)], schoorstenen: [L - 16] }); }
  { // ----- Woonhuis, latere rechtbank. Gevel geïnspireerd op 1173_0071_0018 -----
    const G = g('justitie'), [f, L] = front(G.a, G.b), k = tint(STEEN.rood, 1.08), E = 8.6, sp = [2.1, 3.3, 4.5, 6.1, 7.3, 8.5].map(y => ({ t: 'band', y, h: .13, uit: .02, k: ZK })), v2 = { open: 2, hoek: [.2, .2] }, trap = o => ({ H: 9.4, G: 6.4, k, top: 'trap', tp: { t: 6, pinakels: 'obelisk', sier: 'pin' }, dak: DAK.blauw, hoek: true, ...o });
    const ram = (u0, u1, n) => [...rij(u0, u1, n, 1.5, 'kr2g', 1.35, 2.1, v2), ...rij(u0, u1, n, 5.2, 'kr2_1', 1.35, 2.7, { boog: true })]; huis(f, 0, E, 12, trap({ items: [...ram(.4, E - .4, 4), ...rij(1.8, E - 1.8, 2, 10, 'kr2g', 1.2, 1.7), { t: 'los', n: 'j1613', u: E / 2, y: 12.6, w: .9, h: .4 }, { t: 'band', y: 4.7, h: .24, uit: .1 }, ...sp] }));
    vleugel(f, E, L - E, 11, { H: 9.4, G: 5.6, k, dak: DAK.blauw, items: [...rij(.3, 3.8, 2, 1.5, 'kr2g', 1.35, 2.1, v2), ...rij(L - 2 * E - 3.8, L - 2 * E - .3, 2, 1.5, 'kr2g', 1.35, 2.1, v2), ...rij(.3, L - 2 * E - .3, 6, 5.2, 'kr2_1', 1.35, 2.7, { boog: true }), { t: 'band', y: 4.75, h: .24, uit: .1 }, { t: 'tand', y: 8.9 }, ...sp], kapellen: [(L - 2 * E) / 2], schoorstenen: [2] }); sierpoort(b, f, L / 2, { w: 2.9, h: 3.5, d: .5, kroon: 'fronton' });
    huis(f, L - E, E, 12, trap({ items: [...ram(.4, E - 2.4, 3), { t: 'deur', n: 'db_1', u: E - 1.3, y: .9, w: 1.4, h: 2.9, kz: ZK }, { t: 'raam', n: 'kr2_1', u: E - 1.3, y: 5.2, w: 1.35, h: 2.7 }, ...rij(1.8, E - 1.8, 2, 10, 'kr2g', 1.2, 1.7), { t: 'band', y: 4.7, h: .24, uit: .1 }, ...sp] })); info.lantaarn.push(f(L / 2 - 2.6, 3.4, -.7)); }
}

// Een interpretatie van de oude schoolvleugel en van Muntings eigen tuin.
// Zie de afwegingen in docs/BRONNEN.md. De voordeur en de bedden zijn geschat.
function bouwStudie(b, info, blokkeer) {
  const r = toeval(1646);
  const F = kader(...SCHOOL.assen), w = SCHOOL.breed;
  dwars(b, F, w, SCHOOL.diep, r, {
    straat: false, vrij: true, H: 9.2, G: 5.2, k: STEEN.klooster,
    dak: DAK.oud, eind: 'spits', schoorstenen: [3.4, 25.6],
    items: [
      ...rij(1, w-1, 8, 4.65, 'kr3g', 1.65, 3.45),
      ...rij(4.4, w-1, 7, 1.2, 'kr2g', 1.3, 1.95),
      { t: 'deur', n: 'dr_2', u: 2.7, y: .12, w: 1.6, h: 2.65 },
      { t: 'band', y: 4.14, h: .15, uit: .06 }, { t: 'tand', y: 8.86 }
    ]
  }, info);
  blokkeer(F, 0, w, 0, SCHOOL.diep);
  for (let i=0; i<=8; i++) {
    const u = 1 + i * (w-2) / 8;
    b.muur.doos(F, u-.22, u+.22, 0, 8.5, -.28, .01, STEEN.bruin, { uv: S });
    b.hout.doos(F, u-.25, u+.25, 4.1, 4.3, -.35, .02, ZAND);
  }

  const f = kader(...TUIN.assen), bak = b.hout;
  const hout = rgb('#796144'), aarde = rgb('#5c452d');
  // Linker- en rechterhelft met een doorlopend middenpad naar het droogrek.
  bak.doos(f, 0, 34, -.06, .022, 0, 49, rgb('#a08a60'));
  for (const [a,c,d,e,h] of [[0,.4,0,49,1.6],[33.6,34,0,49,1.6],[0,34,48.6,49,1.6],[0,15,0,.4,.9],[19,34,0,.4,.9]]) {
    b.muur.doos(f, a,c, 0,h, d,e, STEEN.bruin, { uv: S });
    bak.doos(f, a-.05,c+.05,h,h+.09,d-.05,e+.05,ZAND);
    blokkeer(f, a,c,d,e);
  }
  for (const x of [14.75,19.25]) {
    b.muur.doos(f, x-.32,x+.32,0,2.4,-.14,.55,STEEN.rood, {uv:S});
    bak.doos(f,x-.42,x+.42,2.4,2.53,-.23,.63,ZAND);
    bak.kolom(f,x,.2,2.53,2.82,.22,.07,8,ZAND);
  }
  // Verschillen in hoogte, kleur en zaadhoofden zijn illustratief.
  const blad = ['#657139','#808745','#53632f','#8a633e','#66754e','#996d37'].map(rgb);
  for (const x of [2, 9.5, 19, 26.5]) for (let j=0; j<5; j++) {
    const z = 3 + j*7.7, kleur = r.kies(blad);
    bak.doos(f, x,x+5.5,.02,.22,z,z+6,aarde);
    blokkeer(f, x,x+5.5,z,z+6);
    for (const [a,c,d,e] of [[0,5.5,0,.12],[0,5.5,5.88,6],[0,.12,0,6],[5.38,5.5,0,6]])
      bak.doos(f,x+a,x+c,.02,.31,z+d,z+e,hout);
    for (let i=0; i<5; i++) for (let n=0; n<6; n++) {
      const u=x+.7+i*1.03, v=z+.55+n*.97, h=r.tussen(.44,.8);
      bak.kolom(f,u,v,.19,h,.42,.18,5,tint(kleur,r.tussen(.76,1.24)));
      if (r.kans(.28)) {
        bak.kolom(f,u,v,h-.06,h+.27,.018,.012,4,hout);
        bak.kolom(f,u,v,h+.23,h+.36,.08,.04,5,rgb('#d3aa5e'));
      }
    }
    bak.doos(f,x+.55,x+.62,.22,.89,z+.05,z+.13,hout);
    bak.doos(f,x+.35,x+.82,.72,.92,z,z+.08,rgb('#d9c297'));
  }
  for (const x of [11,23]) bak.doos(f,x-.1,x+.1,0,2.4,44,44.2,hout);
  bak.doos(f,10.8,23.2,2.2,2.38,44,44.2,hout);
  for (let x=11.6; x<23; x+=.82) {
    bak.kolom(f,x,44.1,1.6,2.22,.13,.025,5,hout);
    bak.kolom(f,x,44.1,1.35,1.95,.27,.055,7,r.kies(blad));
  }
  blokkeer(f,10.8,23.2,43.8,44.4);
}
