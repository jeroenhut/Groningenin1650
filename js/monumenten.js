// De blikvangers, met de hand gemaakt: Martinitoren en -kerk, Jacobijnerkerk, raadhuis, Collecthuis en Poelepoort.
import { KAART } from './kaart.js';
import { toeval, kader, Bak, rgb, tint } from './hulp.js';
import { langHuis, nieuweBakken } from './huizen.js';

const ZAND = rgb('#b9a783'), LOOD = rgb('#66777a'), KOPER = rgb('#6f8c80'), GOUD = rgb('#e0a93a'), HOUT = rgb('#4a3829'), DONKER = rgb('#15120f'), STEEN = rgb('#8f8468');
const P = KAART.pt;
const langs = (a, b, o = a) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); return [kader(o[0], o[1], dx / L, dz / L, -dz / L, dx / L), L]; };

export function bouwMonumenten(info) {
  const b = { ...nieuweBakken(), toren: new Bak(), kerk: new Bak(), raad: new Bak() }, r = toeval(1482), bots = [];
  const blokkeer = (f, u0, u1, v0, v1) => bots.push([f(u0, 0, v0), f(u1, 0, v0), f(u1, 0, v1), f(u0, 0, v1)].map(q => [q[0], q[2]]));

  // wand tussen twee punten (lokaal), kijkt weg van het midden c
  const wand = (bak, f, A, B, y0, y1, vakken, c, { beer = 0, k = [1, 1, 1], heel = true } = {}) => {
    const a = f(A[0], 0, A[1]), e = f(B[0], 0, B[1]), m = f(c[0], 0, c[1]), dx = e[0] - a[0], dz = e[2] - a[2], L = Math.hypot(dx, dz); let nx = dz / L, nz = -dx / L; if ((a[0] - m[0]) * nx + (a[2] - m[2]) * nz < 0) { nx = -nx; nz = -nz; }
    const g = kader(a[0], a[2], dx / L, dz / L, -nx, -nz);
    bak.vlak([g(0, y0, 0), g(L, y0, 0), g(L, y1, 0), g(0, y1, 0)], [[0, 0], [vakken, 0], [vakken, 1], [0, 1]], k, [nx, 0, nz], 1, .6);
    if (beer) for (let i = 0; i <= vakken; i++) { const u = (i / vakken) * L; b.muur.doos(g, u - .55, u + .55, y0, y0 + (y1 - y0) * .5, -beer, 0, [.92, .84, .78], { uv: .55 }); b.muur.doos(g, u - .5, u + .5, y0 + (y1 - y0) * .5, y1 - 1.6, -beer * .6, 0, [.92, .84, .78], { uv: .55 }); for (const [y, d] of [[y0 + (y1 - y0) * .5, beer], [y1 - 1.6, beer * .6]]) b.hout.vlak([g(u - .6, y, -d - .08), g(u + .6, y, -d - .08), g(u + .6, y + .9, 0), g(u - .6, y + .9, 0)], null, ZAND, [nx, 1, nz]); }
    return g;
  };
  const dakvlak = (bak, punten, k = [1, 1, 1]) => { const [p, q] = punten, L = Math.hypot(q[0] - p[0], q[2] - p[2]) / 3, z = punten.at(-1), S = Math.hypot(z[0] - p[0], z[1] - p[1], z[2] - p[2]) / 3; bak.vlak(punten, punten.length === 4 ? [[0, 0], [L, 0], [L, S], [0, S]] : [[0, 0], [L, 0], [L / 2, S]], k, [0, 1, 0]); };
  const trapgevel = (bak, f, u0, u1, H, G, v, dik, s, t = 7, k = [1, 1, 1]) => { const m = (u0 + u1) / 2, hb = (u1 - u0) / 2; for (let i = 0; i < t; i++) { const h = (hb - .5) * (1 - i / t) + .5, y0 = H + G * i / t, y1 = H + G * (i + 1) / t + .3; bak.doos(f, m - h, m + h, y0, y1, v, v + dik, k, { uv: .12 }); b.hout.doos(f, m - h - .08, m + h + .08, y1, y1 + .14, v - .08, v + dik + .08, ZAND); for (const q of [-1, 1]) b.hout.kolom(f, m + q * (h - .22), v + dik / 2, y1 + .14, y1 + 1, .2, .02, 4, ZAND); } };

  { // ---------- Martinitoren (97 m, spits uit 1627) ----------
    const [f] = langs(P.kerk0, P.kerk1, P.toren), s = 7.2;
    const trans = [[0, 27, 7.2], [27, 44.5, 6.7], [44.5, 58, 6.2]];
    for (const [y0, y1, h] of trans) {
      for (const [A, B] of [[[-h, -h], [h, -h]], [[h, -h], [h, h]], [[h, h], [-h, h]], [[-h, h], [-h, -h]]]) wand(b.toren, f, A, B, y0, y1, 1, [0, 0]);
      for (const x of [-1, 1]) for (const z of [-1, 1]) { const a = x * h, c = z * h; b.toren.doos(f, Math.min(a, a + x * .75) - .6, Math.max(a, a + x * .75) + .6, y0, y1 - 1.4, Math.min(c, c + z * .75) - .6, Math.max(c, c + z * .75) + .6, [.95, .93, .9], { uv: .09 }); b.hout.kolom(f, a + x * .5, c + z * .5, y1 - 1.4, y1 + 2.4, .55, .03, 4, ZAND, { draai: .785 }); }
      b.hout.doos(f, -h - .7, h + .7, y1 - .7, y1, -h - .7, h + .7, ZAND, { onder: true });
      const e = h + .5; for (let i = 0; i <= 18; i++) { const q = -e + (2 * e * i) / 18; for (const [u, v] of [[q, -e], [q, e], [-e, q], [e, q]]) b.hout.doos(f, u - .09, u + .09, y1, y1 + 1.05, v - .09, v + .09, ZAND); }
      for (const v of [-e, e]) { b.hout.doos(f, -e - .12, e + .12, y1 + 1.05, y1 + 1.2, v - .14, v + .14, ZAND); b.hout.doos(f, v - .14, v + .14, y1 + 1.05, y1 + 1.2, -e - .12, e + .12, ZAND); }
    }
    for (let i = 0; i < 4; i++) { // wijzerplaten
      const a = i * Math.PI / 2, x = Math.sin(a), z = -Math.cos(a), h = 6.24, cy = 50.4, pt = (q, w, d) => { const o = f(x * (h + d) + z * -q, cy + w, z * (h + d) + x * q); return o; }, naar = f.richting(x, 0, z);
      const schijf = (R, d, k, n = 28) => { for (let j = 0; j < n; j++) { const p = j / n * 6.2832, q = (j + 1) / n * 6.2832; b.hout.vlak([pt(0, 0, d), pt(Math.cos(p) * R, Math.sin(p) * R, d), pt(Math.cos(q) * R, Math.sin(q) * R, d)], null, k, naar); } };
      schijf(2.2, .1, GOUD); schijf(2.02, .14, rgb('#1c2a35')); schijf(1.3, .16, rgb('#23343f'));
      for (let j = 0; j < 12; j++) { const p = j / 12 * 6.2832, c = Math.cos(p), t = Math.sin(p); b.hout.vlak([pt(c * 1.4 - t * .07, t * 1.4 + c * .07, .19), pt(c * 1.4 + t * .07, t * 1.4 - c * .07, .19), pt(c * 1.95 + t * .07, t * 1.95 - c * .07, .19), pt(c * 1.95 - t * .07, t * 1.95 + c * .07, .19)], null, GOUD, naar); }
      const p = 1.05; b.hout.vlak([pt(-.1, 0, .22), pt(.1, 0, .22), pt(Math.cos(p) * 1.7, Math.sin(p) * 1.7, .22)], null, GOUD, naar); // één wijzer, zoals toen gebruikelijk
    }
    const d = Math.PI / 8; b.toren.kolom(f, 0, 0, 58, 69.5, 5.5, 5.2, 8, [1, 1, 1], { heel: true, draai: d });
    for (let i = 0; i < 8; i++) { const a = d + i * Math.PI / 4; b.hout.kolom(f, Math.cos(a) * 5.5, Math.sin(a) * 5.5, 58, 71.6, .42, .05, 4, ZAND); }
    b.hout.kolom(f, 0, 0, 69.5, 70.2, 5.9, 6, 8, ZAND, { draai: d });
    const spits = [[70.2, 5.6, LOOD], [71.6, 4.5, LOOD], [73.6, 3.7, LOOD], [75.2, 3.4, KOPER]]; for (let i = 0; i < spits.length - 1; i++) b.lei.kolom(f, 0, 0, spits[i][0], spits[i + 1][0], spits[i][1], spits[i + 1][1], 8, [1.1, 1.15, 1.15], { uv: .4, draai: d, dek: i === 2 });
    const lantaarn = (y0, y1, R, k) => { b.hout.kolom(f, 0, 0, y0, y1, R * .55, R * .55, 8, DONKER, { draai: d }); for (let i = 0; i < 8; i++) { const a = d + i * Math.PI / 4; b.hout.kolom(f, Math.cos(a) * R, Math.sin(a) * R, y0, y1, .17, .17, 5, k); } b.hout.kolom(f, 0, 0, y1, y1 + .5, R + .35, R + .45, 8, k, { draai: d }); };
    lantaarn(75.2, 79.4, 2.7, KOPER);
    const ui = (y, S, R) => S.forEach((q, i) => { if (i) b.hout.kolom(f, 0, 0, y + S[i - 1][0], y + q[0], S[i - 1][1] * R, q[1] * R, 8, tint(KOPER, .9 + (i % 2) * .16), { draai: d }); });
    ui(79.9, [[0, 1], [.9, 1.16], [1.9, 1.12], [2.9, .8], [3.7, .5], [4.4, .42]], 2.7); lantaarn(84.3, 87, 1.1, KOPER); ui(87.5, [[0, .8], [.6, 1.1], [1.3, 1], [2.1, .5], [3, .16], [6, .05]], 1.35);
    b.hout.kolom(f, 0, 0, 91, 91.7, .1, .42, 8, GOUD); b.hout.kolom(f, 0, 0, 91.7, 92.4, .42, .08, 8, GOUD);
    // het paard van Sint-Maarten als windvaan
    const V = [[-1, 0], [-.75, .75], [-.95, .95], [-.6, 1], [.35, .95], [.7, 1.55], [.85, 1.7], [1.25, 1.35], [1.1, 1.2], [.8, 1.15], [.75, .7], [.95, .1], [.7, .1], [.5, .55], [-.3, .5], [-.6, 0]].map(q => [q[0], q[1] + 94.4]);
    for (const z of [-.03, .03]) for (let i = 1; i < V.length - 1; i++) b.hout.vlak([f(0, 95.2, z), f(V[i][0], V[i][1], z), f(V[i + 1][0], V[i + 1][1], z)], null, GOUD, f.richting(0, 0, z));
    b.hout.kolom(f, 0, 0, 93, 94.6, .06, .05, 5, GOUD);
    // portaal
    b.hout.doos(f, -s - .16, -s, 0, 4.6, -1.7, 1.7, DONKER); b.hout.doos(f, -s - .4, -s, 4.4, 5, -2.2, 2.2, ZAND); for (const v of [-2.1, 2.1]) b.hout.doos(f, -s - .5, -s, 0, 4.6, v - .3, v + .3, ZAND);
    blokkeer(f, -8, 8, -8, 8);

    // ---------- Martinikerk ----------
    const c = [36, 0]; b.muur.doos(f, 6.5, 8, 0, 13, -9, 9, [1, .92, .86], { uv: .55 });
    for (const z of [-14.5, 14.5]) wand(b.kerk, f, [8, z], [41, z], 0, 13.5, 5, c, { beer: 1.7 });
    for (const z of [-1, 1]) wand(b.kerk, f, [8, 0], [8, z * 14.5], 0, 13.5, 2, c);
    b.muur.vlak([f(8, 13.5, -14.5), f(8, 13.5, 14.5), f(8, 28, 0)], [[0, 0], [14, 0], [7, 7]], [1, .92, .86], f.richting(-1, 0, 0));
    for (const z of [-15.1, 15.1]) dakvlak(b.lei, [f(7.8, 13.2, z), f(44, 13.2, z), f(44, 28, 0), f(7.8, 28, 0)]);
    // dwarsschip
    for (const z of [-1, 1]) { wand(b.kerk, f, [40, z * 20], [52, z * 20], 0, 14, 1, [46, 0], { beer: 1.6 }); wand(b.kerk, f, [40, z * 14], [40, z * 20], 0, 14, 1, [46, 0]); wand(b.kerk, f, [52, z * 14], [52, z * 20], 0, 14, 1, [46, 0]);
      const v = z > 0 ? 19.6 : -20; trapgevel(b.muur, f, 40, 52, 14, 10.5, v, .45, z); dakvlak(b.lei, [f(39.6, 13.8, 0), f(39.6, 13.8, z * 19.7), f(46, 25.5, z * 19.7), f(46, 25.5, 0)]); dakvlak(b.lei, [f(52.4, 13.8, 0), f(52.4, 13.8, z * 19.7), f(46, 25.5, z * 19.7), f(46, 25.5, 0)]); }
    // koor met omgang
    const O = [[52, -14], [66, -14], [76, -6], [76, 6], [66, 14], [52, 14]], I = [[50, -7.6], [64, -7.6], [69.4, -3.2], [69.4, 3.2], [64, 7.6], [50, 7.6]], mc = [58, 0];
    for (let i = 0; i < 5; i++) { wand(b.kerk, f, O[i], O[i + 1], 0, 9.5, i === 0 || i === 4 ? 2 : i === 2 ? 2 : 2, mc, { beer: 1.5 }); wand(b.kerk, f, I[i], I[i + 1], 12.5, 20, i === 0 || i === 4 ? 3 : 1, mc);
      const n = q => f(q[0] + (q[0] - 58) * .02, 9.3, q[1] * 1.03); dakvlak(b.lei, [n(O[i]), n(O[i + 1]), f(I[i + 1][0], 13, I[i + 1][1]), f(I[i][0], 13, I[i][1])]); }
    const g = q => f(q[0], 19.8, q[1] * 1.06); dakvlak(b.lei, [g(I[0]), g(I[1]), f(63, 30, 0), f(50, 30, 0)]); dakvlak(b.lei, [g(I[4]), g(I[5]), f(50, 30, 0), f(63, 30, 0)]); for (const i of [1, 2, 3]) dakvlak(b.lei, [g(I[i]), g(I[i + 1]), f(63, 30, 0)]);
    b.muur.vlak([f(50, 13, -7.6), f(50, 13, 7.6), f(50, 30, 0)], null, [1, .9, .84], f.richting(-1, 0, 0));
    b.lei.kolom(f, 46, 0, 25, 28, 1.5, 1.3, 8, [1, 1, 1], { uv: .4 }); for (let i = 0; i < 8; i++) b.hout.kolom(f, 46 + Math.cos(i * .785) * 1.15, Math.sin(i * .785) * 1.15, 28, 30.4, .12, .12, 4, HOUT); b.lei.kolom(f, 46, 0, 30.4, 37, 1.5, .02, 8, [1, 1, 1], { uv: .4 }); b.hout.kolom(f, 46, 0, 36.6, 38.4, .06, .04, 4, GOUD);
    blokkeer(f, 6, 53, -15.5, 15.5); blokkeer(f, 39, 53, -21, 21); blokkeer(f, 52, 70, -14.5, 14.5); blokkeer(f, 68, 76.5, -7, 7);
    // laag wachthuis (Corps de garde) tegen de voet van de toren
    const w = kader(...plek(f(-5, 0, 11.5)), ...as(f.richting(1, 0, 0)), ...as(f.richting(0, 0, 1))); langHuis(b, w, 11, 6, r, 3.9, info, { n: 12, kapellen: 0 }); for (let i = 0; i < 5; i++) b.hout.kolom(w, .6 + i * 2.45, -1.7, 0, 2.9, .2, .17, 8, ZAND); b.hout.vlak([w(-.2, 2.9, -2), w(11.2, 2.9, -2), w(11.2, 3.8, 0), w(-.2, 3.8, 0)], null, rgb('#7a4330'), [0, 1, 0]); b.hout.doos(w, -.1, 11.1, 2.75, 2.95, -1.95, -1.5, HOUT, { onder: true }); blokkeer(w, 0, 11, 0, 6);
  }

  { // ---------- Jacobijnerkerk ----------
    const [f] = langs(P.jac0, P.jac1), L = 76, c = [38, 0]; for (const z of [-7.5, 7.5]) { wand(b.kerk, f, [0, z], [L - 6, z], 0, 14, 12, c, { beer: 1.3 }); dakvlak(b.lei, [f(-.2, 13.8, z * 1.07), f(L - 6, 13.8, z * 1.07), f(L - 7, 25, 0), f(-.2, 25, 0)]); }
    wand(b.kerk, f, [0, -7.5], [0, 7.5], 0, 14, 2, c); const E = [[L - 6, -7.5], [L, -3], [L, 3], [L - 6, 7.5]]; for (let i = 0; i < 3; i++) { wand(b.kerk, f, E[i], E[i + 1], 0, 14, 1, c, { beer: 1.2 }); dakvlak(b.lei, [f(E[i][0], 13.8, E[i][1] * 1.07), f(E[i + 1][0], 13.8, E[i + 1][1] * 1.07), f(L - 7, 25, 0)]); }
    const g = kader(...plek(f(0, 0, 0)), ...as(f.richting(0, 0, 1)), ...as(f.richting(1, 0, 0))); trapgevel(b.muur, g, -7.7, 7.7, 14, 11.4, -.2, .6, -1, 8); b.hout.doos(g, -1.4, 1.4, 0, 3.6, -.12, 0, DONKER); b.lei.kolom(f, 30, 0, 24.6, 27, 1.2, 1, 8, [1, 1, 1], { uv: .4 }); b.lei.kolom(f, 30, 0, 27, 33, 1.3, .02, 8, [1, 1, 1], { uv: .4 }); blokkeer(f, 0, L, -8.8, 8.8);
    // kloostergang aan de noordkant, om een hofje
    const w = kader(...plek(f(20, 0, -22)), ...as(f.richting(1, 0, 0)), ...as(f.richting(0, 0, -1))); langHuis(b, w, 44, 8, r, 5.4, info, { n: 12, lei: true, kapellen: 0, straat: false }); blokkeer(w, 0, 44, 0, 8);
    for (const u of [20, 63.6]) b.muur.doos(f, u, u + .4, 0, 3, -22, -7.5, [1, .92, .86], { uv: .55 });
  }

  { // ---------- Raadhuis en Wijnhuis ----------
    const c = P.raad, e = P.raadhoek; const dx = e[0] - c[0], dz = e[1] - c[1], L = Math.hypot(dx, dz), a = Math.atan2(dz, dx) + Math.PI / 4, ax = Math.cos(a), az = Math.sin(a), f = kader(c[0], c[1], ax, az, az, -ax);
    // volgens de prent: dwars voorhuis met poort, daarachter de hoge zaal met torentje en een lagere vleugel aan de zuidkant
    const vleugel = (g, u0, u1, v0, v1, H, G, kapellen, torens) => {
      const m = (u0 + u1) / 2, hb = (u1 - u0) / 2, loc = (u, v) => [u, v];
      const mm = [m, (v0 + v1) / 2], vk = L2 => Math.max(1, Math.round(L2 / 6.5));
      wand(b.raad, g, loc(u0, v0), loc(u1, v0), 0, H, vk(u1 - u0), mm); wand(b.raad, g, loc(u0, v1), loc(u1, v1), 0, H, vk(u1 - u0), mm); wand(b.raad, g, loc(u0, v0), loc(u0, v1), 0, H, vk(v1 - v0), mm); wand(b.raad, g, loc(u1, v0), loc(u1, v1), 0, H, vk(v1 - v0), mm);
      for (const v of [v0 - .1, v1 - .4]) trapgevel(b.raad, g, u0, u1, H, G, v, .5, 1, 6);
      for (const s of [-1, 1]) { const q = m + s * (hb + .35); dakvlak(b.lei, [g(q, H - .2, v0 + .2), g(q, H - .2, v1 - .2), g(m, H + G - .5, v1 - .2), g(m, H + G - .5, v0 + .2)]); for (let i = 0; i < kapellen; i++) { const v = v0 + (v1 - v0) * (i + .7) / (kapellen + .4), h = H + G * .32, u = m + s * hb * .66; b.hout.doos(g, u - .7, u + .7, h - 1, h + 1.3, v - .7, v + .7, HOUT); b.lei.kolom(g, u, v, h + 1.3, h + 3.2, 1.15, .02, 4, [1, 1, 1], { uv: .4, draai: .785 }); } }
      if (torens) for (const u of [u0, u1]) for (const v of torens === 2 ? [v0, v1] : [v1]) { b.raad.kolom(g, u, v, H - 3.4, H + 2.2, .85, .85, 8, [1, 1, 1], { uv: .12 }); b.lei.kolom(g, u, v, H + 2.2, H + 5.4, 1.05, .02, 8, [1, 1, 1], { uv: .4 }); }
      info.rook.push(g(m, H + G, (v0 + v1) / 2));
    };
    const dw = kader(c[0], c[1], az, -ax, ax, az); // zelfde plek, kwartslag gedraaid: u = diepte, v = langs de voorgevel
    vleugel(dw, -17.5, -5, -11, 11, 10.5, 8, 2, 2); vleugel(f, -11, 2.5, -5, 17.5, 13, 10, 2, 1); vleugel(f, 3, 11, -4, 16, 8.5, 6.5, 2, 1);
    const s = [-4.2, 3]; b.lei.kolom(f, ...s, 21.5, 24, 1.6, 1.3, 8, [1, 1, 1], { uv: .4 }); for (let i = 0; i < 8; i++) b.hout.kolom(f, s[0] + Math.cos(i * .785) * 1.2, s[1] + Math.sin(i * .785) * 1.2, 24, 27, .13, .13, 4, ZAND); b.lei.kolom(f, ...s, 27, 36, 1.6, .02, 8, [1, 1, 1], { uv: .4 }); b.hout.kolom(f, ...s, 35.6, 38, .07, .04, 4, GOUD);
    // poort in de voorgevel
    b.hout.doos(f, -1.7, 1.7, 0, 3.4, -17.75, -17.4, DONKER); for (let i = 0; i < 8; i++) { const p = i / 8 * Math.PI, q = (i + 1) / 8 * Math.PI, P2 = (t, R) => f(Math.cos(t) * R, 3.4 + Math.sin(t) * R, -17.76), n = f.richting(0, 0, -1); b.hout.vlak([P2(p, 1.7), P2(q, 1.7), f(0, 3.4, -17.76)], null, DONKER, n); b.hout.vlak([P2(p, 1.7), P2(q, 1.7), P2(q, 2.2), P2(p, 2.2)], null, ZAND, n); }
    for (const u of [-3.4, 3.4]) info.lantaarn.push(f(u, 3.1, -17.9));
    blokkeer(f, -11.8, 11.8, -18, 18);
    // 't Plein: ommuurd voorplein aan de noordkant (nr. 35 op de prent)
    const pl = [[-11, -16], [-31, -16], [-31, 11], [-11, 11]]; for (let i = 0; i < 3; i++) { const p = f(pl[i][0], 0, pl[i][1]), q = f(pl[i + 1][0], 0, pl[i + 1][1]), dx = q[0] - p[0], dz2 = q[2] - p[2], l = Math.hypot(dx, dz2), g = kader(p[0], p[2], dx / l, dz2 / l, -dz2 / l, dx / l), gat = i === 1 ? [l / 2 - 1.8, l / 2 + 1.8] : [l, l]; for (const [k0, k1] of [[0, gat[0]], [gat[1], l]]) if (k1 - k0 > .5) { b.raad.doos(g, k0, k1, 0, 1.05, -.2, .2, [1, 1, 1], { uv: .12 }); b.hout.doos(g, k0 - .05, k1 + .05, 1.05, 1.2, -.28, .28, ZAND); blokkeer(g, k0, k1, -.25, .25); } }
  }

  { // ---------- Provincie Collecthuis (Goudkantoor, 1635) ----------
    const [f, L] = langs(P.goud0, P.goud1), g = f.richting(0, 0, 1)[0] * (P.raad[0] - P.goud0[0]) + f.richting(0, 0, 1)[2] * (P.raad[1] - P.goud0[1]) > 0 ? -1 : 1, W = 16, D = 9.5, u0 = (L - W) / 2, o = f(u0, 0, g > 0 ? -D / 2 : D / 2);
    const w = kader(o[0], o[2], ...as(f.richting(1, 0, 0)), ...as(f.richting(0, 0, g))); langHuis(b, w, W, D, r, 8.2, info, { n: 3, alleDeuren: true, kapellen: 1, km: [1.02, .9, .82] });
    for (let i = 0; i <= 4; i++) { b.hout.kolom(w, 1 + i * 3.5, -1.5, .16, 3.1, .23, .19, 8, ZAND); } b.hout.doos(w, .5, W - .5, 3.1, 3.6, -1.85, 0, ZAND, { onder: true }); blokkeer(w, -.4, W + .4, -.3, D);
  }

  { // ---------- Poelepoort ----------
    // één slanke poorttoren met blauw dak, links en rechts met muurwerk tussen de huizen gezet
    const [f] = langs(P.poort, P.poortr), k = [1, .92, .85];
    for (const z of [-1, 1]) { b.muur.doos(f, -3.4, 3.4, 0, 14, z > 0 ? 1.7 : -3.6, z > 0 ? 3.6 : -1.7, k, { uv: .55 }); b.muur.doos(f, -.8, .8, 0, 5.2, z > 0 ? 3.6 : -7.5, z > 0 ? 7.5 : -3.6, k, { uv: .55 }); b.hout.doos(f, -.95, .95, 5.2, 5.4, z > 0 ? 3.6 : -7.5, z > 0 ? 7.5 : -3.6, ZAND); blokkeer(f, -3.4, 3.4, z > 0 ? 1.7 : -3.6, z > 0 ? 3.6 : -1.7); blokkeer(f, -.8, .8, z > 0 ? 3.6 : -7.5, z > 0 ? 7.5 : -3.6); }
    b.muur.doos(f, -3.4, 3.4, 4.6, 14, -1.75, 1.75, k, { onder: true, uv: .55 });
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI, q = (i + 1) / 9 * Math.PI; for (const u of [-3.46, 3.46]) { const p = (t, R) => f(u, 2.9 + Math.sin(t) * R, Math.cos(t) * R); b.hout.vlak([p(a, 1.7), p(q, 1.7), p(q, 2.15), p(a, 2.15)], null, ZAND, f.richting(u, 0, 0)); } }
    for (const y of [6, 13.8]) b.hout.doos(f, -3.6, 3.6, y, y + .3, -3.8, 3.8, ZAND);
    for (const u of [-3.46, 3.46]) for (const z of [-1.5, 1.5]) { b.hout.vlak([f(u, 8, z - .55), f(u, 8, z + .55), f(u, 10.4, z + .55), f(u, 10.4, z - .55)], null, ZAND, f.richting(u, 0, 0)); b.hout.vlak([f(u * 1.004, 8.15, z - .4), f(u * 1.004, 8.15, z + .4), f(u * 1.004, 10.25, z + .4), f(u * 1.004, 10.25, z - .4)], null, DONKER, f.richting(u, 0, 0)); }
    b.lei.kolom(f, 0, 0, 14.1, 16.6, 5.3, 3.9, 4, [1, 1.05, 1.1], { uv: .4, draai: .785 }); b.lei.kolom(f, 0, 0, 16.6, 20.5, 3.9, .05, 4, [1, 1.05, 1.1], { uv: .4, draai: .785 }); b.hout.kolom(f, 0, 0, 20.3, 22, .06, .04, 4, GOUD);
    info.lantaarn.push(f(-3.9, 4, 0));
  }

  { // ---------- waterput en kaak ----------
    const p = kader(...P.put, 1, 0, 0, 1); b.hout.kolom(p, 0, 0, 0, 1, 1.35, 1.3, 12, STEEN); b.hout.kolom(p, 0, 0, 1, 1.02, .95, .95, 12, DONKER); for (const u of [-1.3, 1.3]) b.hout.doos(p, u - .1, u + .1, 0, 3, -.1, .1, HOUT); b.hout.kolom(p, 0, 0, 3, 4.1, 2, .05, 4, rgb('#6b3a2a'), { draai: .785 }); b.hout.doos(p, -1.3, 1.3, 2.4, 2.55, -.07, .07, HOUT); b.hout.kolom(p, .2, 0, 1.3, 1.7, .2, .24, 8, tint(HOUT, 1.5)); blokkeer(p, -1.3, 1.3, -1.3, 1.3);
    const k = kader(...P.kaak, 1, 0, 0, 1); b.muur.kolom(k, 0, 0, 0, 2.3, 2.4, 2.3, 8, [1, 1, 1], { uv: .5 }); b.hout.kolom(k, 0, 0, 2.3, 2.5, 2.6, 2.6, 8, ZAND); b.hout.kolom(k, 0, 0, 2.5, 7.4, .24, .16, 8, ZAND); b.hout.kolom(k, 0, 0, 7.4, 8.4, .5, .02, 8, KOPER); for (let i = 0; i < 8; i++) b.hout.kolom(k, Math.cos(i * .785) * 2.3, Math.sin(i * .785) * 2.3, 2.5, 5.2, .1, .1, 5, HOUT); b.lei.kolom(k, 0, 0, 5.2, 6.8, 2.8, .3, 8, [1, 1, 1], { uv: .4 }); blokkeer(k, -2.2, 2.2, -2.2, 2.2);
  }
  return { b, bots };
}
const plek = q => [q[0], q[2]], as = q => [q[0], q[2]];
