// Huizenblokken: langs elke straatrand komen huizen met een topgevel, een lange gevel of een tuinmuur.
import { KAART } from './kaart.js';
import { toeval, binnen, kader, Bak, rgb, tint } from './hulp.js';
import { GEVELS, atlasUV } from './verf.js';

const STEENROOD = rgb('#ffffff'), ZAND = rgb('#b3a078'), HOUT = rgb('#4b3826'), DEURSTEEN = rgb('#7c7a70');
const PANNEN = ['#ffffff', '#f3ddcf', '#ffe9dc', '#d9c3b8', '#efe4e0', '#b9a7a2'].map(rgb), MUUR = ['#ffffff', '#e8d6c8', '#fff1e2', '#cfc0b4', '#f0dcc0'].map(rgb);
export const nieuweBakken = () => ({ gevel: new Bak(), muur: new Bak(), dak: new Bak(), lei: new Bak(), hout: new Bak(), bord: new Bak() });

const overlap = (A, B, s = .25) => { // twee rechthoeken (hoekpunten)
  for (const [P, Q] of [[A, B], [B, A]]) for (let i = 0; i < 4; i++) {
    const a = P[i], b = P[(i + 1) % 4]; let nx = b[1] - a[1], nz = a[0] - b[0]; const m = Math.hypot(nx, nz); nx /= m; nz /= m;
    const pr = R => { let lo = 1e9, hi = -1e9; for (const q of R) { const d = q[0] * nx + q[1] * nz; lo = Math.min(lo, d); hi = Math.max(hi, d); } return [lo, hi]; };
    const [a0, a1] = pr(P), [b0, b1] = pr(Q); if (a1 - s < b0 || b1 - s < a0) return false;
  } return true;
};
const voetafdruk = (f, w, d) => [f(0, 0, 0), f(w, 0, 0), f(w, 0, d), f(0, 0, d)].map(q => [q[0], q[2]]);

// Eén huis met de topgevel aan straat
export function huis(b, f, w, d, r, o, info) {
  let n = o.n ?? r.kies([0, 1, 3, 5, 7, 8, 10, 12, 14, 0, 1, 5, 7, 10, 2, 6, 11, 2, 6, 11, 4, 9, 13]); const soort = GEVELS[n].soort;
  const H = o.H, G = Math.min(w * r.tussen(.72, .9), 6.4), F = f.richting, voor = F(0, 0, -1), vw = .6, ku = r.tussen(.82, 1.06), kg = tint([1, 1, 1], ku), licht = r.kans(.72) ? r.tussen(.5, 1.1) : 0;
  const uvG = (u, y) => atlasUV(n, u / w, y <= H ? (y / H) * vw : vw + ((y - H) / G) * (1 - vw));
  const uitstek = soort === 'hout' ? .32 : 0;
  // muurdeel
  if (uitstek) { const h1 = H * .43; b.gevel.vlak([f(0, 0, 0), f(w, 0, 0), f(w, h1, 0), f(0, h1, 0)], [uvG(0, 0), uvG(w, 0), uvG(w, h1), uvG(0, h1)], kg, voor, licht, .62); b.gevel.vlak([f(0, h1, -uitstek), f(w, h1, -uitstek), f(w, H, -uitstek), f(0, H, -uitstek)], [uvG(0, h1), uvG(w, h1), uvG(w, H), uvG(0, H)], kg, voor, licht); b.hout.doos(f, 0, w, h1 - .16, h1, -uitstek, .1, HOUT, { onder: true }); for (const u of [0, w]) b.hout.vlak([f(u, h1, -uitstek), f(u, h1, .1), f(u, H, .1), f(u, H, -uitstek)], null, HOUT, F(u ? 1 : -1, 0, 0)); }
  else b.gevel.vlak([f(0, 0, 0), f(w, 0, 0), f(w, H, 0), f(0, H, 0)], [uvG(0, 0), uvG(w, 0), uvG(w, H), uvG(0, H)], kg, voor, licht, .62);
  // top
  const v0 = -uitstek, dik = .32, m = w / 2;
  const strook = (u0, u1, y0, y1, dekplaat = true) => {
    b.gevel.vlak([f(u0, y0, v0), f(u1, y0, v0), f(u1, y1, v0), f(u0, y1, v0)], [uvG(u0, y0), uvG(u1, y0), uvG(u1, y1), uvG(u0, y1)], kg, voor, licht);
    b.muur.vlak([f(u0, y0, v0 + dik), f(u1, y0, v0 + dik), f(u1, y1, v0 + dik), f(u0, y1, v0 + dik)], null, MUUR[1], F(0, 0, 1));
    for (const [u, s] of [[u0, -1], [u1, 1]]) b.muur.vlak([f(u, y0, v0), f(u, y0, v0 + dik), f(u, y1, v0 + dik), f(u, y1, v0)], null, MUUR[1], F(s, 0, 0));
    if (dekplaat) b.hout.doos(f, u0 - .05, u1 + .05, y1, y1 + .1, v0 - .06, v0 + dik + .04, ZAND);
  };
  const N = H + G;
  if (soort === 'trap') { const t = w > 7 ? 7 : 6; for (let i = 0; i < t; i++) { const h = (m - .42) * (1 - i / t) + .42; strook(m - h, m + h, H + (G * i) / t, H + (G * (i + 1)) / t); } b.hout.doos(f, m - .14, m + .14, N + .1, N + .55, v0 + .02, v0 + .28, ZAND); }
  else if (soort === 'tuit') { const t = G * .9, h = .5; b.gevel.vlak([f(0, H, v0), f(w, H, v0), f(m + h, H + t, v0), f(m - h, H + t, v0)], [uvG(0, H), uvG(w, H), uvG(m + h, H + t), uvG(m - h, H + t)], kg, voor, licht);
    for (const s of [-1, 1]) { const a = s < 0 ? 0 : w, c = m + s * h; b.hout.vlak([f(a, H, v0 - .05), f(a, H, v0 + dik), f(c, H + t, v0 + dik), f(c, H + t, v0 - .05)], null, ZAND, F(s, 1, 0)); }
    b.muur.vlak([f(0, H, v0 + dik), f(w, H, v0 + dik), f(m + h, H + t, v0 + dik), f(m - h, H + t, v0 + dik)], null, MUUR[1], F(0, 0, 1)); strook(m - h, m + h, H + t, N + .35); }
  else { b.gevel.vlak([f(0, H, v0), f(w, H, v0), f(m, N, v0)], [uvG(0, H), uvG(w, H), uvG(m, N)], kg, voor, licht); for (const s of [-1, 1]) { const a = m + s * (m + .18); b.hout.vlak([f(a, H - .16, v0 - .16), f(a, H + .1, v0 - .16), f(m, N + .26, v0 - .16), f(m, N, v0 - .16)], null, tint(HOUT, 1.3), voor); } b.hout.kolom(f, m, v0 - .1, N - .3, N + .9, .07, .02, 5, tint(HOUT, 1.3)); }
  // dak
  const dv0 = soort === 'hout' ? v0 - .15 : v0 + dik * .6, nok = N - (soort === 'hout' ? -.05 : .28), goot = H - .12, os = soort === 'hout' ? .18 : .02, kd = r.kies(PANNEN), sch = Math.hypot(m, nok - goot);
  for (const s of [-1, 1]) { const a = m + s * (m + os); b.dak.vlak([f(a, goot, dv0), f(a, goot, d), f(m, nok, d), f(m, nok, dv0)], [[0, 0], [(d - dv0) / 2.6, 0], [(d - dv0) / 2.6, sch / 2.6], [0, sch / 2.6]], kd, F(s, .8, 0)); }
  b.hout.doos(f, m - .12, m + .12, nok - .03, nok + .1, dv0, d, rgb('#7a3a26'));
  // zijmuren en achterkant
  const km = r.kies(MUUR), z = (y, v) => [v / 1.7, y / 1.7];
  for (const u of [0, w]) b.muur.vlak([f(u, 0, 0), f(u, 0, d), f(u, H, d), f(u, H, 0)], [z(0, 0), z(0, d), z(H, d), z(H, 0)], km, F(u ? 1 : -1, 0, 0), 0, .62);
  const uvA = (u, y) => atlasUV(15, u / w, y <= H ? (y / H) * vw : vw + ((y - H) / G) * (1 - vw));
  b.gevel.vlak([f(0, 0, d), f(w, 0, d), f(w, H, d), f(0, H, d)], [uvA(0, 0), uvA(w, 0), uvA(w, H), uvA(0, H)], km, F(0, 0, 1), licht, .62);
  b.gevel.vlak([f(0, H, d), f(w, H, d), f(m, nok, d)], [uvA(0, H), uvA(w, H), uvA(m, nok)], km, F(0, 0, 1), licht);
  if (o.hoek) for (const u of [0, w]) for (let q = 2; q < d - 2; q += r.tussen(3, 4.6)) for (const [y0, y1] of [[1.1, 2.9], [H * .55, H * .55 + 1.7]]) if (r.kans(.6)) { // ramen in de zijmuur
    const s = u ? 1 : -1, e = u + s * .03, c = (a, y) => atlasUV(15, a, y); b.gevel.vlak([f(e, y0, q), f(e, y0, q + 1.05), f(e, y1, q + 1.05), f(e, y1, q)], [c(.215, .287), c(.36, .287), c(.36, .392), c(.215, .392)].map((t, i) => { const a = i === 0 || i === 3 ? .197 : .378, y = i < 2 ? .394 : .518; return atlasUV(15, a, y); }), [1, 1, 1], F(s, 0, 0), licht); }
  // schoorsteen
  const sv = r.kans(.5) ? d * .3 : d * .72, su = m + r.kies([-1, 1]) * r.tussen(0, .5), sy = nok + r.tussen(.7, 1.3); b.muur.doos(f, su - .36, su + .36, nok - 1.4, sy, sv - .3, sv + .3, km); b.hout.doos(f, su - .45, su + .45, sy, sy + .12, sv - .39, sv + .39, ZAND); if (r.kans(.34)) info.rook.push(f(su, sy + .2, sv));
  // straatkant: stoep, luifel, uithangbord, bank
  if (o.straat !== false) {
    b.hout.doos(f, .1, w - .1, 0, .16, -.95 - uitstek * .2, 0, DEURSTEEN);
    if (r.kans(.42) && soort !== 'hout') { const y = H * .425, uit = r.tussen(.8, 1.15), a = .25, c = w - .25; b.hout.vlak([f(a, y - .3, -uit), f(c, y - .3, -uit), f(c, y, 0), f(a, y, 0)], null, tint(HOUT, 1.5), [0, 1, 0]); b.hout.vlak([f(a, y - .38, -uit), f(c, y - .38, -uit), f(c, y - .08, 0), f(a, y - .08, 0)], null, tint(HOUT, .6), [0, -1, 0]); b.hout.vlak([f(a, y - .4, -uit), f(c, y - .4, -uit), f(c, y - .28, -uit), f(a, y - .28, -uit)], null, HOUT, voor); }
    if (r.kans(.2)) { const u = r.tussen(.6, w - .6), y = H * .47, q = r.tussen(0, 8) | 0; b.hout.doos(f, u - .03, u + .03, y + .5, y + .56, -1.25, 0, rgb('#161412')); for (const s of [-1, 1]) b.bord.vlak([f(u + s * .02, y - .3, -1.15), f(u + s * .02, y - .3, -.4), f(u + s * .02, y + .46, -.4), f(u + s * .02, y + .46, -1.15)], [[q / 8, 0], [(q + 1) / 8, 0], [(q + 1) / 8, 1], [q / 8, 1]], [1, 1, 1], F(s, 0, 0)); }
    if (r.kans(.2)) info.lantaarn.push(f(r.tussen(.5, w - .5), 2.75, -.28));
    if (r.kans(.25)) { const u = r.tussen(.4, w - 1.6); b.hout.doos(f, u, u + 1.3, .52, .6, -.62, -.24, tint(HOUT, 1.4), { onder: true }); for (const q of [.1, 1.1]) b.hout.doos(f, u + q, u + q + .1, .16, .52, -.6, -.28, HOUT); }
  }
}

// Breed pand met de nok langs de straat
export function langHuis(b, f, w, d, r, H, info, o = {}) {
  const F = f.richting, delen = Math.max(1, Math.round(w / 6.6)), dw = w / delen, licht = r.tussen(.4, 1), G = Math.min(d * .62, 7), km = o.km || r.kies(MUUR), deurdeel = Math.floor(delen / 2), bk = o.lei ? b.lei : b.dak;
  const ontwerp = o.n ?? r.kies([0, 3, 12]), z = (y, v) => [v / 1.7, y / 1.7];
  for (const [v, s, kant] of [[0, -1, 1], [d, 1, 0]]) for (let i = 0; i < delen; i++) { const n = kant && (i === deurdeel || o.alleDeuren) ? ontwerp : 15, a = i * dw, c = a + dw, y0 = 0; b.gevel.vlak([f(a, y0, v), f(c, y0, v), f(c, H, v), f(a, H, v)], [atlasUV(n, 0, 0), atlasUV(n, 1, 0), atlasUV(n, 1, .6), atlasUV(n, 0, .6)], n === 15 ? km : [1, 1, 1], F(0, 0, s), licht, .62); }
  b.hout.doos(f, -.1, w + .1, H - .12, H + .1, -.18, d + .18, ZAND, { onder: true });
  const nok = H + G, m = d / 2, sch = Math.hypot(m, G), kd = o.lei ? [1, 1, 1] : r.kies(PANNEN);
  for (const s of [-1, 1]) { const v = m + s * (m + .3); bk.vlak([f(-.05, H, v), f(w + .05, H, v), f(w + .05, nok, m), f(-.05, nok, m)], [[0, 0], [w / 2.6, 0], [w / 2.6, sch / 2.6], [0, sch / 2.6]], kd, F(0, .8, s)); }
  b.hout.doos(f, 0, w, nok - .05, nok + .12, m - .14, m + .14, o.lei ? rgb('#3c4448') : rgb('#7a3a26'));
  for (const [u, s] of [[0, -1], [w, 1]]) { b.muur.vlak([f(u, 0, 0), f(u, 0, d), f(u, H, d), f(u, H, 0)], [z(0, 0), z(0, d), z(H, d), z(H, 0)], km, F(s, 0, 0), 0, .62);
    const t = 7; for (let i = 0; i < t; i++) { const h = (m - .3) * (1 - i / t) + .5, y0 = H + (G * i) / t, y1 = H + (G * (i + 1)) / t + .25, a = u - (s > 0 ? .02 : .3), c = u + (s > 0 ? .3 : .02); b.muur.doos(f, a, c, y0, y1, m - h, m + h, km, { uv: 1 / 1.7 }); b.hout.doos(f, a - .04, c + .04, y1, y1 + .1, m - h - .05, m + h + .05, ZAND); } }
  for (let i = 0; i < delen; i++) if (r.kans(o.kapellen ?? .55)) { const c = (i + .5) * dw, y = H + G * .24, v = m * .24, h = 1.5; // dakkapel
    b.muur.doos(f, c - .7, c + .7, y - .4, y + h, v - .1, v + 1.6, km); b.gevel.vlak([f(c - .5, y + .15, v - .13), f(c + .5, y + .15, v - .13), f(c + .5, y + h - .1, v - .13), f(c - .5, y + h - .1, v - .13)], [atlasUV(15, .197, .394), atlasUV(15, .378, .394), atlasUV(15, .378, .518), atlasUV(15, .197, .518)], [1, 1, 1], F(0, 0, -1), licht);
    b.muur.vlak([f(c - .7, y + h, v - .1), f(c + .7, y + h, v - .1), f(c, y + h + .9, v - .1)], null, km, F(0, 0, -1)); for (const s of [-1, 1]) bk.vlak([f(c + s * .85, y + h - .12, v - .2), f(c + s * .85, y + h - .12, v + 2), f(c, y + h + .95, v + 2.6), f(c, y + h + .95, v - .2)], [[0, 0], [.8, 0], [.8, .5], [0, .5]], kd, F(s, 1, 0)); }
  for (const u of [w * .2, w * .78]) { b.muur.doos(f, u - .45, u + .45, nok - 1, nok + 1.4, m - .35, m + .35, km); b.hout.doos(f, u - .55, u + .55, nok + 1.4, nok + 1.55, m - .45, m + .45, ZAND); if (r.kans(.6)) info.rook.push(f(u, nok + 1.6, m)); }
  if (o.straat !== false) b.hout.doos(f, .1, w - .1, 0, .16, -1, 0, DEURSTEEN);
}

function tuinmuur(b, f, w, r, info) {
  if (w < .5) return; const h = r.tussen(2.1, 2.7), km = r.kies(MUUR); b.muur.doos(f, 0, w, 0, h, 0, .34, km, { uv: 1 / 1.7 }); b.hout.doos(f, -.04, w + .04, h, h + .12, -.06, .4, ZAND);
  if (w > 7 && r.kans(.6)) { const u = r.tussen(2, w - 3.4), k = rgb(r.kies(['#2f4632', '#4a2a1c', '#3a3324'])); b.muur.doos(f, u - .3, u + 1.8, h, h + .55, -.02, .36, km); b.hout.doos(f, u - .35, u + 1.85, h + .55, h + .7, -.1, .44, ZAND); b.hout.doos(f, u, u + 1.5, 0, 2.2, -.05, .02, k); for (let i = 1; i < 6; i++) b.hout.doos(f, u + i * .25 - .01, u + i * .25 + .01, 0, 2.2, -.06, -.04, tint(k, .4)); }
}

export function bouwBlokken() {
  const groepen = [], info = { rook: [], lantaarn: [], lot: [], muur: [], boom: [], bed: [], aantal: 0 }, r = toeval(1650);
  const rk = info.bezet = []; // voetafdrukken voor botsing en grondkleur
  for (const blok of KAART.blokken) {
    const p = blok.p, b = nieuweBakken(), lots = []; let mx = 0, mz = 0; for (const q of p) { mx += q[0] / p.length; mz += q[1] / p.length; }
    const past = (R, ruim) => R.slice(2).every(q => binnen(p, q[0], q[1]) || afstand(p, q) < ruim) && !lots.some(l => overlap(l, R));
    const randen = p.map((a, i) => { const c = p[(i + 1) % p.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); return { a, c, L, t: blok.e[i], ax: (c[0] - a[0]) / L, az: (c[1] - a[1]) / L }; }).sort((q, s) => (s.t === 'l') - (q.t === 'l') || s.L - q.L);
    const muren = [];
    for (const e of randen) {
      if (e.t === 'x') continue;
      let bx = -e.az, bz = e.ax; const hx = (e.a[0] + e.c[0]) / 2, hz = (e.a[1] + e.c[1]) / 2; if (!binnen(p, hx + bx * .6, hz + bz * .6)) { bx = -bx; bz = -bz; }
      if (bx * e.az - bz * e.ax < 0) { const t = e.a; e.a = e.c; e.c = t; e.ax = -e.ax; e.az = -e.az; } // zo staan jaartallen nooit in spiegelschrift
      const plek = s => kader(e.a[0] + e.ax * s, e.a[1] + e.az * s, e.ax, e.az, bx, bz);
      if (e.t === 'm') { muren.push([plek(0), e.L]); continue; }
      const markt = Math.hypot(hx, hz) < 105, lang = e.t === 'l'; let s = .05, gat = null;
      const sluit = tot => { if (gat != null && tot - gat > .4) muren.push([plek(gat), tot - gat]); gat = null; };
      while (e.L - s > 3) {
        const over = e.L - s; let w = lang ? r.tussen(13, 21) : r.tussen(markt ? 6 : 4.8, markt ? 8.4 : 7.2); if (over - w < (lang ? 8 : 4.2)) w = over < (lang ? 26 : 9.4) ? over - .05 : over / 2; if (w < 3.4) break;
        const f = plek(s); let ok = false; const D = lang ? r.tussen(8.5, 10.5) : r.tussen(10, 15);
        for (const d of [D, D * .78, 7.4, 5.6, 4.4]) { const R = voetafdruk(f, w, d); if (!past(R, .9)) continue;
          const H = lang ? r.tussen(6, 7.6) : markt ? r.tussen(7.8, 10.8) : r.tussen(5, 7.8), eerste = s < 1 || over - w < 4;
          if (lang && w > 9) langHuis(b, f, w, d, r, H, info); else huis(b, f, w, d, r, { H: d < 6 ? Math.min(H, 6) : H, hoek: eerste }, info);
          lots.push(R); rk.push(R); info.aantal++; ok = true; break; }
        if (ok) { sluit(s); s += w; } else { gat ??= s; s += 1.2; }
      }
      gat ??= s; sluit(e.L);
    }
    for (const [f, w] of muren) { tuinmuur(b, f, w, r, info); info.muur.push(voetafdruk(f, w, .4)); }
    // achtererven: schuurtjes, bomen en moestuinen
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); }
    if (blok.id !== 'B3') for (let i = 0; i < (x1 - x0) * (z1 - z0) / 60; i++) { const x = r.tussen(x0, x1), z = r.tussen(z0, z1); if (!binnen(p, x, z)) continue; const e = randen[r() * 2 | 0], f = kader(x, z, e.ax, e.az, -e.az, e.ax), g = r();
      const w = g < .45 ? r.tussen(4, 5.5) : r.tussen(4, 7), d = g < .45 ? r.tussen(5, 8) : r.tussen(3, 6), R = voetafdruk(f, w, d); if (!R.every(q => binnen(p, q[0], q[1])) || lots.some(l => overlap(l, R, -.4))) continue;
      lots.push(R); if (g < .45) { huis(b, f, w, d, r, { H: r.tussen(2.6, 4), n: 15, straat: false }, info); rk.push(R); } else if (g < .72) info.boom.push([f(w / 2, 0, d / 2), r.tussen(3.4, 5.6)]); else info.bed.push([f, w, d]); }
    for (const [f, w, d] of info.bed.splice(0)) { b.hout.doos(f, 0, w, 0, .22, 0, d, rgb('#3e301e')); for (let q = .5; q < d - .3; q += .8) b.hout.doos(f, .3, w - .3, .2, .42, q, q + .34, rgb(r.kies(['#4c5a26', '#6a6a2c', '#7a5a26', '#3f5230']))); b.hout.doos(f, -.3, w + .3, 0, .6, -.45, -.15, rgb('#35421f')); }
    groepen.push({ id: blok.id, b });
  }
  return { groepen, info };
}
function afstand(p, q) { let m = 1e9; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dz) / (dx * dx + dz * dz))); m = Math.min(m, Math.hypot(q[0] - a[0] - dx * t, q[1] - a[1] - dz * t)); } return m; }
