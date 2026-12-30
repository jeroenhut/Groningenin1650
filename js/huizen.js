// Huizenblokken: langs elke straatrand komen panden, tuinmuren en daarachter erven.
import { KAART } from './kaart.js';
import { toeval, binnen, kader, rgb, tint, klem } from './hulp.js';
import { nieuweBakken, pand, dwars, STEEN, DAK, ZAND, HOUT } from './pand.js';
import { REEKS } from './reeksen.js';

const S = .5;
const overlap = (A, B, s = .25) => { // twee rechthoeken (hoekpunten)
  for (const [P, Q] of [[A, B], [B, A]]) for (let i = 0; i < 4; i++) {
    const a = P[i], b = P[(i + 1) % 4]; let nx = b[1] - a[1], nz = a[0] - b[0]; const m = Math.hypot(nx, nz); nx /= m; nz /= m;
    const pr = R => { let lo = 1e9, hi = -1e9; for (const q of R) { const d = q[0] * nx + q[1] * nz; lo = Math.min(lo, d); hi = Math.max(hi, d); } return [lo, hi]; };
    const [a0, a1] = pr(P), [b0, b1] = pr(Q); if (a1 - s < b0 || b1 - s < a0) return false;
  } return true;
};
const voetafdruk = (f, w, d) => [f(0, 0, 0), f(w, 0, 0), f(w, 0, d), f(0, 0, d)].map(q => [q[0], q[2]]);

// ---------- een gewoon pand verzinnen: plek bepaalt breedte, hoogte, top en indeling ----------
const kiesUit = (r, l) => { let x = r() * l.reduce((a, q) => a + q[1], 0); for (const q of l) if ((x -= q[1]) < 0) return q[0]; return l[0][0]; };
const KLEUR = [['rood', 24], ['bruin', 17], ['donker', 13], ['oranje', 11], ['klooster', 12], ['vaal', 9], ['paars', 7], ['geel', 4], ['wit', 6], ['room', 5], ['oker', 5]], DAKK = [['rood', 30], ['oud', 24], ['licht', 14], ['bruin', 12], ['mos', 9], ['blauw', 8], ['zwart', 5]];
const zweem = (k, r) => { const f = r.tussen(.86, 1.12); return [k[0] * f * r.tussen(.97, 1.04), k[1] * f, k[2] * f * r.tussen(.95, 1.05)]; };
export function ontwerp(r, w, aard, o = {}) { // aard: 0 steeg, 1 straat, 2 markt
  const kn = o.kleur || kiesUit(r, KLEUR), k = zweem(STEEN[kn], r), licht = kn === 'wit' || kn === 'room' || kn === 'oker', it = [], luik = r() * 5 | 0, boog = r.kans(.42);
  const lagen = o.lagen ?? (aard === 2 ? r.kies([2, 3, 3, 3]) : aard === 1 ? r.kies([1, 2, 2, 2, 3]) : r.kies([1, 1, 1, 2])), kelder = aard === 2 && lagen > 1 ? r.kans(.45) : aard === 1 && r.kans(.12), y0 = kelder ? r.tussen(.6, .95) : r.kans(.5) ? .13 : .3;
  const h0 = aard === 2 ? r.tussen(3.2, 3.9) : aard === 1 ? r.tussen(2.9, 3.5) : r.tussen(2.5, 2.9), hv = Array.from({ length: lagen - 1 }, (_, i) => (aard === 2 ? r.tussen(2.8, 3.4) : r.tussen(2.5, 2.9)) * (i === 1 ? .88 : 1)), H = y0 + h0 + hv.reduce((a, q) => a + q, 0) + (lagen === 1 ? r.tussen(.1, .9) : r.tussen(0, .4));
  const assen = n => Array.from({ length: n }, (_, i) => w * (i + .5) / n + (n > 1 ? (i - (n - 1) / 2) * -.08 : 0));
  // begane grond
  const dn = (r.kans(aard ? .62 : .3) ? 'db_' : 'dr_') + (r() * 4 | 0), dw = Math.min(1.25, w * .24), dh = Math.min(2.75, h0 - .45), kant = r.kies([-1, -1, 1, 1, 0]), du = kant ? w / 2 + kant * (w / 2 - dw / 2 - r.tussen(.45, .7)) : w / 2;
  it.push({ t: 'deur', n: dn, u: du, y: y0, w: dw, h: dh }); if (kn !== 'wit' && dn[1] === 'b' && r.kans(.4)) it.at(-1).kz = tint(ZAND, 1.2);
  const winkel = r.kans(aard === 2 ? .55 : aard === 1 ? .42 : .08);
  if (kant) { const a = kant < 0 ? du + dw / 2 + .45 : .45, e = kant < 0 ? w - .45 : du - dw / 2 - .45, L = e - a; if (L > .8) { if (winkel && L > 1.7) it.push({ t: 'raam', n: 'win_' + (r() * 3 | 0), u: (a + e) / 2, y: y0 + .72, w: Math.min(L, 2.9), h: Math.min(2.05, h0 - 1.2), diep: .16 }); else { const n = L > 2.5 ? 2 : 1, b = L / n, tn = b > 2.2 ? r.kies(['kr3_0', 'kr3_1', 'kr3g']) : b > 1.15 ? r.kies(['kr2_' + luik, 'kr2_' + luik, 'kr2g']) : r.kies(['kz_0', 'kz_1', 'kzg']); for (let i = 0; i < n; i++) raam(tn, a + b * (i + .5), y0 + .85, Math.min(b * .9, tn[1] === 'z' ? .85 : tn[2] === '3' ? 2.3 : 1.35), Math.min(2.2, h0 - 1.2), true); } } }
  else for (const s of [-1, 1]) { const L = w / 2 - dw / 2 - .75, u = w / 2 + s * (dw / 2 + .32 + L / 2); if (L > .6) raam(L > 1.2 ? r.kies(['kr2_' + luik, 'kr2g']) : 'kz_' + (luik & 1), u, y0 + .85, Math.min(L, 1.4), Math.min(2.2, h0 - 1.2), true); }
  if (kelder) for (const i of it.filter(i => i.t === 'raam')) if (r.kans(.8)) it.push({ t: 'raam', n: 'kel', u: i.u, y: .16, w: Math.min(1.2, i.w), h: y0 - .3, dorpel: false });
  function raam(n, u, y, bw, h, onder) { if (/^k(r2|r3|z)_/.test(n) && r.kans(.62)) n = n[1] === 'z' ? 'kzg' : n.slice(0, 3) + 'g'; const q = { t: 'raam', n, u, y, w: bw, h, boog: !licht && boog }; if (n.endsWith('g') && r.kans(.6) && (onder || r.kans(.6))) { q.open = luik; q.hoek = [r.tussen(.12, .9), r.tussen(.12, .9)]; if (r.kans(.12)) q.hoek[r.kies([0, 1])] = 1.4; } it.push(q); }
  // verdiepingen
  let y = y0 + h0; const n1 = klem(Math.round(w / r.tussen(2, 2.6)), 1, 4), band = r.kies(['tand', 'tand', 'band', null, null, null]), ZK = tint(ZAND, 1.12);
  if (band && lagen > 1) it.push({ t: band, y: y - .12, uit: .06 });
  hv.forEach((h, i) => { const top = i === hv.length - 1, as = assen(n1), b = w / n1, soort = b > 1.95 ? r.kies(['kr2_' + luik, 'kr2_' + luik, 'kr2g']) : r.kies(['kz_' + (luik & 1), 'kzg']); const pak = top && lagen > 1 && r.kans(.28); // pakzolder
    as.forEach((u, j) => { if (pak && j === (n1 >> 1) && n1 % 2) it.push({ t: 'raam', n: 'lub_' + r.kies([1, 2]), u, y: y + .35, w: 1.2, h: Math.min(1.85, h - .7) }); else if (r.kans(.05) && n1 > 2) it.push({ t: 'nis', u, y: y + .5, w: Math.min(1.1, b * .6), h: h - 1.1, vorm: 'seg', diep: .12 }); else raam(pak ? 'hat_' + r.kies([0, 1, 2]) : soort, u, y + (pak ? .75 : .5), Math.min(b * .74, soort[1] === 'z' ? .85 : 1.4), Math.min(2.15, h - (pak ? 1.4 : .95))); });
    y += h; if (band && r.kans(.7) && i < hv.length - 1) it.push({ t: band, y: y - .12, uit: .06 }); });
  // speklagen van zandsteen
  if (!licht && r.kans(.26)) for (let q = y0 + 1.2; q < H - .3; q += r.kies([.95, 1.25])) it.push({ t: 'band', y: q, h: .11, uit: .018, k: ZK });
  if (lagen > 1) for (const u of r.kies([[.28, w - .28], [w * .5], []])) { const n = r.kies(['ankerS', 'ankerI', 'ankerI', 'ankerL']); it.push({ t: 'los', n, u, y: y0 + h0 - .55 }); }
  const dakn = kiesUit(r, DAKK), uit = { H, k, dak: tint(DAK[dakn], r.tussen(.88, 1.12)), items: it, dek: licht ? tint(ZAND, 1.15) : ZAND };
  // top
  const tn = o.top || kiesUit(r, aard === 2 ? [['trap', 34], ['kanteel', 17], ['krul', 13], ['spits', 14], ['tand', 8], ['klok', 5]] : aard === 1 ? [['trap', 36], ['spits', 34], ['krul', 6], ['kanteel', 5], ['tand', 5], ['klok', 5]] : [['spits', 62], ['trap', 26], ['tand', 4]]); if (o.dwars) return { ...uit, ...o.extra };
  const G = o.G ?? Math.min(w * r.tussen(.72, .98), aard === 2 ? 7.4 : 6.2) * (tn === 'krul' || tn === 'klok' ? .82 : 1), m = w / 2, tp = tn === 'kanteel' ? { t: w > 7 ? 3 : 2, n: r.kies([2, 3]), mh: r.tussen(.8, 1.4), mw: r.tussen(.34, .48) } : tn === 'trap' ? { t: r.kies([5, 6, 7]), bw: r.tussen(.5, .9), sier: r.kans(.3) ? 'pin' : 'geen' } : { bw: tn === 'krul' || tn === 'klok' ? undefined : r.tussen(.6, 1) };
  if (r.kans(.5)) it.push({ t: band || 'tand', y: H - .18, uit: .06 });
  if ((tn === 'trap' || tn === 'kanteel' || tn === 'spits') && w > 5.2 && !licht && r.kans(.42)) { const v = r.kies(['spits', 'rond']), h = G * .6; it.push({ t: 'nis', u: m, y: H + .3, w: w * .24, h, vorm: v, in: [{ t: 'raam', n: r.kies(['hat_0', 'hat_1', 'kr2g']), u: m, y: H + .6, w: .85, h: 1.3 }] }); for (const s of [-1, 1]) it.push({ t: 'nis', u: m + s * w * .27, y: H + .3, w: w * .15, h: G * .3, vorm: v, diep: .15 }); }
  else { const n = w > 5.6 && G > 4 ? 2 : 1, hy = H + .45, hh = Math.min(1.35, G * .3); for (let i = 0; i < n; i++) raam(r.kies(['hat_0', 'hat_1', 'hat_2', 'hat_4', 'bl1']), m + (n > 1 ? (i - .5) * w * .3 : 0), hy, .82, hh); if (G > 3.6) raam(r.kies(['hat_4', 'bl1', 'hat_2']), m, H + G * .52, .62, .9); if (r.kans(.3) && G > 4) { it.push({ t: 'los', n: 'j' + r.kies([1561, 1598, 1607, 1613, 1621, 1626, 1634, 1635, 1641]), u: m, y: H + G * .42, w: .8, h: .38 }); } }
  if (r.kans(.22)) uit.balk = H + G * .5 + 1.05;
  return { ...uit, top: tn, G, tp };
}
const HOOFD = /Markt|Ebbinge|Boteringe|Gelkinge|Heer|Ooster|Poele|Gulden|Zwane|Herestraat|Pelster/i;

function tuinmuur(b, f, w, r, info) {
  if (w < .5) return; const h = r.tussen(2.1, 2.7), km = zweem(STEEN[r.kies(['rood', 'donker', 'bruin', 'klooster', 'vaal'])], r); b.muur.doos(f, 0, w, 0, h, 0, .34, km, { uv: S }); b.hout.doos(f, -.04, w + .04, h, h + .12, -.06, .4, ZAND);
  if (w > 7 && r.kans(.6)) { const u = r.tussen(2, w - 3.4), k = rgb(r.kies(['#2f4632', '#4a2a1c', '#3a3324'])); b.muur.doos(f, u - .3, u + 1.8, h, h + .55, -.02, .36, km, { uv: S }); b.hout.doos(f, u - .35, u + 1.85, h + .55, h + .7, -.1, .44, ZAND); b.hout.doos(f, u, u + 1.5, 0, 2.2, -.05, .02, k); for (let i = 1; i < 6; i++) b.hout.doos(f, u + i * .25 - .01, u + i * .25 + .01, 0, 2.2, -.06, -.04, tint(k, .4)); }
}

const balk = (b, f, u, y) => { b.hout.doos(f, u - .09, u + .09, y, y + .2, -1.1, 0, HOUT, { onder: true }); b.hout.doos(f, u - .02, u + .02, y - .5, y, -1, -.96, rgb('#8a7550')); };
function schuur(b, f, w, d, r, info) { const H = r.tussen(2.3, 3.6), k = zweem(STEEN[r.kies(['donker', 'bruin', 'vaal', 'rood'])], r); pand(b, f, w, d, r, { H, G: w * .62, top: 'spits', tp: { bw: .4, bh: .3 }, k, dak: DAK[r.kies(['oud', 'bruin', 'mos', 'rood'])], items: [{ t: 'raam', n: 'lub_' + r.kies([1, 2]), u: w * .34, y: .1, w: 1.2, h: 1.95, dorpel: false }, ...(w > 3.8 ? [{ t: 'raam', n: 'bl1', u: w * .76, y: 1.1 }] : [])], straat: false, schoorsteen: r.kans(.3) ? undefined : false, kaal: true }, info); }
const hoofd = KAART.straten.filter(s => HOOFD.test(s.nu) || HOOFD.test(s.oud));
const aardVan = (x, z) => { if (Math.hypot(x, z) < 108) return 2; let m = 1e9; for (const s of hoofd) for (let i = 0; i < s.p.length - 1; i++) { const a = s.p[i], b = s.p[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = klem(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)); m = Math.min(m, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return m < 13 ? 1 : 0; };

export function bouwBlokken() {
  const groepen = [], info = { rook: [], lantaarn: [], ton: [], waar: [], lot: [], muur: [], boom: [], bed: [], aantal: 0 }, r = toeval(1650);
  const rk = info.bezet = []; // voetafdrukken voor botsing en grondkleur
  for (const blok of KAART.blokken) {
    const p = blok.p, b = nieuweBakken(), lots = []; let mx = 0, mz = 0; for (const q of p) { mx += q[0] / p.length; mz += q[1] / p.length; }
    for (const q of blok.vrij) lots.push(q);
    const past = (R, ruim) => R.slice(2).every(q => binnen(p, q[0], q[1]) || afstand(p, q) < ruim) && !lots.some(l => overlap(l, R));
    const randen = p.map((a, i) => { const c = p[(i + 1) % p.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); return { a, c, L, t: blok.e[i], ax: (c[0] - a[0]) / L, az: (c[1] - a[1]) / L }; }).sort((q, s) => (s.t === 'l') - (q.t === 'l') || s.L - q.L);
    const muren = [];
    for (const e of randen) {
      if (e.t === 'x') continue;
      let bx = -e.az, bz = e.ax; const hx = (e.a[0] + e.c[0]) / 2, hz = (e.a[1] + e.c[1]) / 2; if (!binnen(p, hx + bx * .6, hz + bz * .6)) { bx = -bx; bz = -bz; }
      if (bx * e.az - bz * e.ax < 0) { const t = e.a; e.a = e.c; e.c = t; e.ax = -e.ax; e.az = -e.az; } // zo staan jaartallen nooit in spiegelschrift
      const plek = s => kader(e.a[0] + e.ax * s, e.a[1] + e.az * s, e.ax, e.az, bx, bz);
      if (e.t === 'm') { muren.push([plek(0), e.L]); continue; }
      const lang = e.t === 'l', aard = aardVan(hx, hz); let s = .05, gat = null;
      const sluit = tot => { if (gat != null && tot - gat > .4) muren.push([plek(gat), tot - gat]); gat = null; };
      if (REEKS[e.t]) { // panden die naar een tekening zijn gemaakt, op volgorde en op maat
        const R0 = REEKS[e.t](r), tot = R0.reduce((q, o) => q + (o.vast ? o.w : 0), 0), los = R0.reduce((q, o) => q + (o.vast ? 0 : o.w), 0), sch = Math.min(1.12, (e.L - .1 - tot) / los);
        for (const o of R0) { const w = o.vast ? o.w : o.w * sch, f = plek(s), diepte = o.d || r.tussen(11, 14); let d = diepte; for (const q of [diepte, diepte * .8, 8, 6]) { d = q; if (past(voetafdruk(f, w, q), 1.4)) break; }
          const p2 = o.maak(w, r); if (o.dwars) dwars(b, f, w, d, r, p2, info); else pand(b, f, w, d, r, p2, info); const R = voetafdruk(f, w, d); lots.push(R); rk.push(R); info.aantal++; s += w; }
      }
      while (e.L - s > 3) {
        const over = e.L - s; let w = lang ? r.tussen(11, 18) : r.tussen(aard === 2 ? 5.4 : aard ? 4.7 : 4.1, aard === 2 ? 8.4 : aard ? 7.4 : 6.2); if (over - w < (lang ? 8 : 4.2)) w = over < (lang ? 22 : 9) ? over - .05 : over / 2; if (w < 3.3) break;
        const f = plek(s), terug = r.kans(.35) ? r.tussen(.08, .4) : 0, g = kader(f(0, 0, terug)[0], f(0, 0, terug)[2], e.ax, e.az, bx, bz); let ok = false; const breed = lang || (w > 6 && r.kans(aard === 2 ? .12 : .24)) || (!aard && r.kans(.3)), D = breed ? r.tussen(6.8, 9.2) : r.tussen(aard ? 9.5 : 7.5, aard ? 15 : 11);
        for (const d of [D, D * .78, 6.6, 5.2, 4.3]) { const R = voetafdruk(g, w, d); if (!past(R, 1.1)) continue; const eind = s < 1 || over - w < 4, ar = d < 6 ? Math.min(aard, 1) : aard;
          if (breed && w > 5) { const n = Math.max(1, Math.round(w / 6)), dw = w / n; const o = ontwerp(r, n > 1 ? dw : w, ar, { dwars: true, lagen: ar === 2 ? 2 : r.kies([1, 1, 2]) }); if (n > 1) for (let i = 1; i < n; i++) for (const q of o.items.filter(q => q.u < dw + .1)) o.items.push({ ...q, u: q.u + i * dw, ...(q.t === 'deur' && r.kans(.5) ? { t: 'raam', n: 'kr2_' + (r() * 5 | 0), y: q.y + .85, h: 1.7, w: 1.1 } : {}) });
            const V = w > 8.5 && r.kans(.4) ? { u: w / 2, w: Math.min(4.6, w * .4), G: r.tussen(3.2, 4.4), top: r.kies(['trap', 'krul', 'tand']), tp: {} } : null; if (V) o.items.push({ t: 'raam', n: 'kr2_' + (r() * 5 | 0), u: V.u, y: o.H + .45, w: 1.1, h: 1.5 });
            dwars(b, g, w, d, r, { ...o, G: d * r.tussen(.48, .62), hoek: eind, vlaams: V, wolf: r.kans(.15), eind: r.kies(['trap', 'spits', 'spits']), kapellen: V ? [w * .16, w * .84].filter(() => r.kans(.6)) : Array.from({ length: Math.round(w / 4) }, (_, i, a) => (i + .5) * w / Math.round(w / 4)).filter(() => r.kans(.45)) }, info); }
          else { const o = ontwerp(r, w, ar); if (d < 6) { o.H = Math.min(o.H, 6.4); o.items = o.items.filter(q => q.y + (q.h ?? .4) < o.H || q.t === 'nis'); if (o.H < 6.4 || true) { const n = ontwerp(r, w, 0); Object.assign(o, n); } } o.hoek = eind; pand(b, g, w, d, r, o, info); if (o.balk) balk(b, g, w / 2, o.balk); }
          lots.push(R); rk.push(R); info.aantal++; ok = true; break; }
        if (ok) { sluit(s); s += w; if (e.L - s > 9 && r.kans(.2)) s += r.tussen(.35, .8); } else { gat ??= s; s += 1.2; }
      }
      gat ??= s; sluit(e.L);
    }
    for (const [f, w] of muren) { tuinmuur(b, f, w, r, info); info.muur.push(voetafdruk(f, w, .4)); }
    // achtererven: schuurtjes, bomen en moestuinen
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); }
    if (blok.id !== 'B3') for (let i = 0; i < (x1 - x0) * (z1 - z0) / 60; i++) { const x = r.tussen(x0, x1), z = r.tussen(z0, z1); if (!binnen(p, x, z)) continue; const e = randen[r() * 2 | 0], f = kader(x, z, e.ax, e.az, -e.az, e.ax), g = r();
      const w = g < .45 ? r.tussen(3.4, 5) : r.tussen(4, 7), d = g < .45 ? r.tussen(5, 8) : r.tussen(3, 6), R = voetafdruk(f, w, d); if (!R.every(q => binnen(p, q[0], q[1])) || lots.some(l => overlap(l, R, -.4))) continue;
      lots.push(R); if (g < .45) { schuur(b, f, w, d, r, info); rk.push(R); } else if (g < .72) info.boom.push([f(w / 2, 0, d / 2), r.tussen(3.4, 5.6)]); else if (g < .86) info.bed.push([f, w, d]); else { // waslijn
        for (const u of [.1, w - .1]) b.hout.kolom(f, u, d / 2, 0, 2, .05, .04, 5, HOUT); b.hout.doos(f, .1, w - .1, 1.88, 1.9, d / 2 - .01, d / 2 + .01, rgb('#8a7550')); for (let u = .4; u < w - .8; ) { const q = r.tussen(.45, 1), h = r.tussen(.6, 1.15), kl = rgb(r.kies(['#dcd4c2', '#e6e0d2', '#cfc7b2', '#8a9aa0', '#b09a6a'])); for (const s of [-1, 1]) b.hout.vlak([f(u, 1.89 - h, d / 2 + s * .02 + .06), f(u + q, 1.89 - h, d / 2 + s * .02 + .06), f(u + q, 1.89, d / 2 + s * .02), f(u, 1.89, d / 2 + s * .02)], [[.3, .3], [.31, .3], [.31, .31], [.3, .31]], kl, f.richting(0, 0, s)); u += q + r.tussen(.08, .3); } } }
    for (const [f, w, d] of info.bed.splice(0)) { b.hout.doos(f, 0, w, 0, .22, 0, d, rgb('#3e301e')); for (let q = .5; q < d - .3; q += .8) b.hout.doos(f, .3, w - .3, .2, .42, q, q + .34, rgb(r.kies(['#4c5a26', '#6a6a2c', '#7a5a26', '#3f5230']))); b.hout.doos(f, -.3, w + .3, 0, .6, -.45, -.15, rgb('#35421f')); }
    groepen.push({ id: blok.id, b });
  }
  return { groepen, info };
}
function afstand(p, q) { let m = 1e9; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dz) / (dx * dx + dz * dz))); m = Math.min(m, Math.hypot(q[0] - a[0] - dx * t, q[1] - a[1] - dz * t)); } return m; }
