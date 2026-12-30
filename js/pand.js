// Eén pand: een gevel met echte dagkanten, nissen en een eigen top, en daarachter muren, dak en schoorstenen.
import * as THREE from 'three';
import { kader, Bak, rgb, tint } from './hulp.js';
import { DEEL, LUIK } from './verf.js';
import { BORDNR } from './wijken.js';

export const WIT = [1, 1, 1], ZAND = rgb('#b4a88e'), HOUT = rgb('#4b3826'), STOEP = rgb('#7f7c70'), IJZER = rgb('#161412'), DONKER = rgb('#15120f'), GOUD = rgb('#e0a93a'), LOOD = rgb('#66777a');
const steen = h => tint(rgb(h), 1.75); // de baksteentegel is licht grijs, dus de kleur komt van het huis
export const STEEN = { rood: steen('#875445'), donker: steen('#664339'), bruin: steen('#7b604f'), oranje: steen('#9a6c52'), paars: steen('#5f4642'), geel: steen('#a68f68'), klooster: steen('#84634f'), vaal: steen('#927968'), wit: tint(rgb('#d6d1c3'), 1.5), oker: tint(rgb('#c6a873'), 1.5), room: tint(rgb('#d3c6a6'), 1.5), oker2: steen('#ba9b6a'), zand: steen('#ad9a74'), zandgrijs: steen('#a39880') };
export const DAK = { rood: [1, 1, 1], oud: [.78, .8, .84], licht: [1.2, 1.12, 1.05], bruin: [.72, .7, .7], mos: [.72, .92, .8], blauw: [.3, .82, 1.5], zwart: [.2, .52, .95] };
export const nieuweBakken = () => ({ muur: new Bak(), dak: new Bak(), lei: new Bak(), hout: new Bak(), zand: new Bak(), deel: new Bak(), bord: new Bak() });
const S = .5; // baksteentegel is 2 meter

// ---------- vormen ----------
export function vorm(u, y, w, h, soort = 'recht') { // omtrek van een opening, onderkant midden op (u, y)
  const a = u - w / 2, b = u + w / 2, P = [[a, y], [b, y]];
  if (soort === 'recht') P.push([b, y + h], [a, y + h]);
  else if (soort === 'rond' || soort === 'seg') { const R = soort === 'rond' ? w / 2 : w * .22, t = y + h - R; for (let i = 0; i <= 8; i++) { const q = i / 8 * Math.PI; P.push([u + Math.cos(q) * w / 2, t + Math.sin(q) * R]); } }
  else { const R = Math.min(w * .86, h * .6), t = y + h - R; for (let i = 0; i <= 5; i++) { const q = i / 5; P.push([b - (w / 2) * (1 - Math.cos(q * Math.PI / 2 * .96)) / (1 - Math.cos(Math.PI / 2 * .96)), t + R * Math.sin(q * Math.PI / 2 * .96) / Math.sin(Math.PI / 2 * .96)]); } for (let i = 4; i >= 0; i--) { const q = i / 5; P.push([a + (w / 2) * (1 - Math.cos(q * Math.PI / 2 * .96)) / (1 - Math.cos(Math.PI / 2 * .96)), t + R * Math.sin(q * Math.PI / 2 * .96) / Math.sin(Math.PI / 2 * .96)]); } }
  return P;
}
// vlakke plaat met gaten
export function plaat(bak, f, C, gaten, v, k, { naar = -1, s = S, du = 0 } = {}) {
  const v2 = l => l.map(q => new THREE.Vector2(q[0], q[1])), T = THREE.ShapeUtils.triangulateShape(v2(C), gaten.map(v2)), P = [...C, ...gaten.flat()], F = f.richting(0, 0, naar);
  for (const t of T) bak.vlak(t.map(i => f(P[i][0], P[i][1], v)), t.map(i => [(P[i][0] + du) * s, P[i][1] * s]), k, F);
}
export function deel(b, f, n, u, y, v, { w, h, licht = 0, k = WIT, kant = -1 } = {}) { // onderdeel uit de atlas, onderkant midden op (u, y)
  const c = DEEL[n]; if (!c) throw new Error('onbekend deel ' + n); w ??= c.b; h ??= c.h;
  b.deel.vlak([f(u - w / 2, y, v), f(u + w / 2, y, v), f(u + w / 2, y + h, v), f(u - w / 2, y + h, v)], [[c.u0, c.v0], [c.u1, c.v0], [c.u1, c.v1], [c.u0, c.v1]], k, f.richting(0, 0, kant), licht);
}
const dagkant = (bak, f, P, v0, v1, k, s = S) => { let mu = 0, my = 0; for (const q of P) { mu += q[0] / P.length; my += q[1] / P.length; } P.forEach((a, i) => { const c = P[(i + 1) % P.length]; let nu = a[1] - c[1], ny = c[0] - a[0]; if (nu * (mu - a[0]) + ny * (my - a[1]) < 0) { nu = -nu; ny = -ny; } const L = Math.hypot(c[0] - a[0], c[1] - a[1]); bak.vlak([f(a[0], a[1], v0), f(c[0], c[1], v0), f(c[0], c[1], v1), f(a[0], a[1], v1)], [[0, 0], [L * s, 0], [L * s, (v1 - v0) * s], [0, (v1 - v0) * s]], tint(k, ny > 0 && Math.abs(ny) > Math.abs(nu) ? 1.05 : .8), f.richting(nu, ny, 0)); }); };

// ---------- gevel: omtrek C en een lijst onderdelen ----------
// raam {t:'raam',n,u,y,w,h,vorm,diep} | deur {t:'deur',n,u,y,w,h,vorm} | nis {t:'nis',u,y,w,h,vorm,in:[...]} | los {t:'los',n,u,y,w,h} | band {t:'band',y,h,uit,k} | tand {t:'tand',y}
export function gevel(b, f, C, items, { k, bak = 'muur', v = 0, s = S, licht = () => 0, kz = null, du = 0, L = 7 } = {}) {
  const gaten = [], na = [];
  for (const o of items) {
    if (o.t === 'raam' || o.t === 'deur' || o.t === 'nis' || o.t === 'gat') {
      const c = o.n && DEEL[o.n], w = o.w ?? c.b, h = o.h ?? c.h, G = vorm(o.u, o.y, w, h, o.vorm || (o.t === 'deur' && /^db|poort/.test(o.n) ? (o.n === 'poort' ? 'seg' : 'rond') : 'recht')), diep = o.diep ?? (o.t === 'nis' ? .2 : o.t === 'deur' ? .24 : .11); gaten.push(G); o.G = G;
      na.push(() => {
        dagkant(b[o.zak || bak], f, G, v, v + diep, o.kz || kz || k, s);
        if (o.t === 'nis') gevel(b, f, G, o.in || [], { k: o.k || tint(k, .9), bak, v: v + diep, s, licht, du }); else if (o.t === 'raam' || o.t === 'deur') deel(b, f, o.n, o.u, o.y, v + diep, { w, h, licht: o.licht ?? licht(o.y), k: o.kl });
        if (o.t === 'raam' && o.dorpel !== false) b.hout.doos(f, o.u - w / 2 - .06, o.u + w / 2 + .06, o.y - .09, o.y, v - .07, v + .02, o.dk || ZAND, { onder: true });
        if (o.open != null) for (const z of [-1, 1]) { const a = o.hoek?.[z < 0 ? 0 : 1] ?? .3, c2 = DEEL['blad_' + o.open], bw = w * .46, x0 = o.u + z * (w / 2 + .01), x1 = x0 + z * bw * Math.cos(a), v1 = v - .03 - bw * Math.sin(a), y0 = o.y + .06, y1 = o.y + h * (o.vol ? .97 : .52), uv = [[c2.u0, c2.v0], [c2.u1, c2.v0], [c2.u1, c2.v1], [c2.u0, c2.v1]]; for (const kant of [-1, 1]) b.deel.vlak([f(x0, y0, v - .03 + kant * .012), f(x1, y0, v1 + kant * .012), f(x1, y1, v1 + kant * .012), f(x0, y1, v - .03 + kant * .012)], uv, WIT, f.richting(-z * Math.sin(a) * kant * -1, 0, kant * Math.cos(a))); }
        if (o.boog) deel(b, f, 'boog', o.u, o.y + h - .02, v - .015, { w: w * 1.38, h: .5 });
        if (o.t === 'deur' && o.y > .14 && !o.laag) { const n = Math.round(o.y / .2), y = o.y / n; for (let i = 0; i < n; i++) b.hout.doos(f, o.u - w / 2 - .22 - (n - i - 1) * .16, o.u + w / 2 + .22 + (n - i - 1) * .16, i * y, (i + 1) * y, v - .42 - (n - i) * .24, v, tint(STOEP, 1 + i * .06)); }
      });
    } else if (o.t === 'los') na.push(() => deel(b, f, o.n, o.u, o.y, v - .025, { w: o.w, h: o.h, licht: 0, k: o.kl }));
  }
  plaat(b[bak], f, C, gaten, v, k, { s, du }); for (const q of na) q();
  // banden lopen tussen de openingen door
  for (const o of items) if (o.t === 'band' || o.t === 'tand') {
    const h = o.h ?? .16, y0 = o.y, y1 = y0 + (o.t === 'tand' ? .3 : h), vrij = snij(C, (y0 + y1) / 2), dicht = gaten.filter(G => { let a = 1e9, c = -1e9; for (const q of G) { a = Math.min(a, q[1]); c = Math.max(c, q[1]); } return a < y1 - .01 && c > y0 + .01; }).map(G => { let a = 1e9, c = -1e9; for (const q of G) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); } return [a - .02, c + .02]; }).sort((p, q) => p[0] - q[0]);
    for (let [a, e] of vrij) { a = Math.max(a, o.u0 ?? -1e9); e = Math.min(e, o.u1 ?? 1e9); let x = a; for (const [p, q] of [...dicht, [e, e]]) { if (p > a && x < e && Math.min(p, e) - x > .06) { const z = Math.min(p, e); if (o.t === 'tand') { const n = Math.max(1, Math.round((z - x) / 2)), d = (z - x) / n; for (let i = 0; i < n; i++) deel(b, f, 'tand', x + (i + .5) * d, y0, v - .06, { w: d, h: .3 }); b.hout.doos(f, x, z, y1 - .06, y1, v - .09, v, ZAND, { onder: true }); } else b.hout.doos(f, x, z, y0, y1, v - (o.uit ?? .03), v, o.k || ZAND, { onder: (o.uit ?? .03) > .05 }); } x = Math.max(x, q); } }
  }
}
function snij(C, y) { const x = []; C.forEach((a, i) => { const c = C[(i + 1) % C.length]; if ((a[1] > y) !== (c[1] > y)) x.push(a[0] + (c[0] - a[0]) * (y - a[1]) / (c[1] - a[1])); }); x.sort((a, b) => a - b); const r = []; for (let i = 0; i + 1 < x.length; i += 2) r.push([x[i], x[i + 1]]); return r; }

// ---------- toppen: punten van rechts naar links boven goothoogte H, plus de dakhelling die erachter past ----------
export function top(soort, w, H, G, o = {}) {
  const m = w / 2, P = [], V = []; let goot = H - .12, nok; const spiegel = R => [...R, ...R.slice().reverse().map(q => [w - q[0], q[1]])];
  if (soort === 'trap') { const t = o.t ?? Math.max(4, Math.round(G / .85)), bw = o.bw ?? .85, R = []; for (let i = 0; i <= t; i++) { const u = w - (m - bw / 2) * i / t, y = H + G * i / t + (i ? .0 : 0); if (i < t) R.push([u, H + G * i / t], [u, H + G * (i + 1) / t]); else break; } P.push(...spiegel(R)); const r1 = G / t, sw = (m - bw / 2) / t; goot = H - .1; nok = Math.min(H + G - .25, goot + r1 / sw * m * .97); V.push([m, H + G, o.sier ?? 'pin']); if (o.pinakels) for (let i = 0; i < t; i++) { const u = w - sw * i - .18, y = H + r1 * (i + 1); if (i < t - 1) V.push([u, y, o.pinakels === 'bol' ? 'bol' : 'obelisk'], [w - u, y, o.pinakels === 'bol' ? 'bol' : 'obelisk']); } }
  else if (soort === 'kanteel') { const t = o.t ?? 3, bw = o.bw ?? w * .33, mw = o.mw ?? .42, mh = o.mh ?? 1.2, n = o.n ?? 3, sw = (m - bw / 2) / t, r1 = (G - mh) / t, R = []; for (let i = 0; i < t; i++) { const u = w - i * sw, y = H + i * r1; R.push([u, y], [u, y + mh], [u - mw, y + mh], [u - mw, y], [u - sw, y]); } const L = [...R], yt = H + G - mh, T = []; for (let i = 0; i < n; i++) { const g = (bw - n * mw) / (n - 1), u = m + bw / 2 - i * (mw + g); T.push([u, yt], [u, yt + mh], [u - mw, yt + mh], [u - mw, yt]); } T[0] = [m + bw / 2, yt]; P.push(...L, ...T, ...L.slice().reverse().map(q => [w - q[0], q[1]])); goot = H - r1 * (mw / sw) - .25; nok = goot + r1 / sw * m * .98; nok = Math.min(nok, yt - .1); }
  else if (soort === 'spits') { const bw = o.bw ?? .8, bh = o.bh ?? .75, y = H + G - bh; const R = [[w, H], [m + bw / 2, y - .0], [m + bw / 2, H + G]]; P.push(...spiegel(R)); nok = H + (y - H) * m / (m - bw / 2) - .3; }
  else if (soort === 'krul') { const s0 = o.s ?? w * .06, bw = o.bw ?? w * .32, y1 = H + G * .55, y2 = H + G * .84, R = [[w, H], [w, H + .4], [w - s0, H + .4]]; const x0 = w - s0, x1 = m + bw / 2 + .12; for (let i = 1; i <= 7; i++) { const q = i / 7; R.push([x0 + (x1 - x0) * (q < .5 ? 2 * q * q + q * .25 : .625 + (q - .5) * .75), H + .4 + (y1 - H - .4) * (q < .5 ? .7 * Math.pow(q * 2, 1.7) * .62 : .434 + .566 * Math.sin((q - .5) * Math.PI))]); } R.push([x1 + .12, y1], [x1 + .12, y1 + .2], [m + bw / 2, y1 + .2], [m + bw / 2, y2], [m + bw / 2 + .12, y2], [m + bw / 2 + .12, y2 + .15]); const T = []; for (let i = 0; i <= 8; i++) { const q = i / 8 * Math.PI; T.push([m + Math.cos(q) * bw / 2, y2 + .15 + Math.sin(q) * (H + G - y2 - .15)]); } P.push(...R, ...T, ...R.slice().reverse().map(q => [w - q[0], q[1]])); nok = y1 + .15; goot = H - .1; V.push([w - .2, H + .4, 'obelisk'], [.2, H + .4, 'obelisk'], [m, H + G, 'pin'], [m, y2 + .15, 'schelp', bw]); }
  else if (soort === 'klok') { const bw = o.bw ?? w * .34, x1 = m + bw / 2, R = [[w, H], [w, H + .25]]; for (let i = 1; i <= 8; i++) { const q = i / 8; R.push([w - .15 - (w - .15 - x1) * (1 - Math.pow(1 - q, 2.1)), H + .25 + (G * .74 - .25) * (.25 * q + .75 * q * q)]); } const T = []; for (let i = 0; i <= 8; i++) { const q = i / 8 * Math.PI; T.push([m + Math.cos(q) * bw / 2, H + G * .78 + Math.sin(q) * G * .22]); } P.push(...R, ...T, ...R.slice().reverse().map(q => [w - q[0], q[1]])); goot = H - .7; nok = H + G * .5; }
  else if (soort === 'tand') { const R = [[w, H], [w, H + .5], [w - .45, H + .5]], y1 = H + G * .52, x1 = m + w * .24, y2 = H + G * .78, x2 = m + .55; R.push([x1 + .5, y1], [x1 + .5, y1 + .45], [x1 + .1, y1 + .45], [x2, y2], [x2, H + G]); P.push(...spiegel(R)); nok = H + (y2 - H) * m / (m - .5) - 1; goot = H - .2; V.push([w - .22, H + .5, 'bol'], [.22, H + .5, 'bol'], [x1 + .3, y1 + .45, 'bol'], [w - x1 - .3, y1 + .45, 'bol'], [m, H + G, 'bol']); }
  else { P.push([w, H], [m, H + G], [0, H]); nok = H + G - .25; }
  return { P, V, goot, nok };
}
// dekstenen op alle schuine en vlakke bovenranden
export function kap(b, f, P, v, dik, k = ZAND, { uit = .06, h = .1 } = {}) {
  for (let i = 0; i < P.length - 1; i++) { const [u0, y0] = P[i], [u1, y1] = P[i + 1], L = Math.hypot(u1 - u0, y1 - y0); if (L < .04) continue; const nu = (y1 - y0) / L, ny = (u0 - u1) / L; if (ny < .16) continue; // van rechts naar links is boven
    if (ny > .99) { b.hout.doos(f, u1 - uit, u0 + uit, y0, y0 + h, v - uit, v + dik + uit, k, { onder: true }); continue; }
    const a = [u0 + nu * h, y0 + ny * h], c = [u1 + nu * h, y1 + ny * h], F = f.richting; b.hout.vlak([f(...a, v - uit), f(...c, v - uit), f(...c, v + dik + uit), f(...a, v + dik + uit)], null, k, F(nu, ny, 0)); b.hout.vlak([f(u0, y0, v - uit), f(u1, y1, v - uit), f(...c, v - uit), f(...a, v - uit)], null, k, F(0, 0, -1)); b.hout.vlak([f(u0, y0, v + dik + uit), f(u1, y1, v + dik + uit), f(...c, v + dik + uit), f(...a, v + dik + uit)], null, k, F(0, 0, 1)); }
}
export function sier(b, f, u, y, v, soort, w) {
  if (soort === 'pin') { b.hout.kolom(f, u, v, y + .1, y + .35, .15, .1, 6, ZAND); b.hout.kolom(f, u, v, y + .35, y + 1.7, .025, .02, 4, IJZER); b.hout.vlak([f(u, y + 1.35, v), f(u + .5, y + 1.45, v), f(u, y + 1.62, v)], null, IJZER, f.richting(0, 0, -1)); b.hout.vlak([f(u, y + 1.35, v), f(u + .5, y + 1.45, v), f(u, y + 1.62, v)], null, IJZER, f.richting(0, 0, 1)); }
  else if (soort === 'obelisk') { b.hout.doos(f, u - .16, u + .16, y, y + .22, v - .16, v + .16, ZAND); b.hout.kolom(f, u, v, y + .22, y + 1.25, .15, .03, 4, ZAND, { draai: .785 }); b.hout.kolom(f, u, v, y + 1.2, y + 1.4, .07, .05, 6, ZAND); }
  else if (soort === 'bol') { b.hout.kolom(f, u, v, y, y + .28, .09, .07, 6, ZAND); for (const [a, c, p, q] of [[.28, .4, .08, .19], [.4, .56, .19, .19], [.56, .7, .19, .06]]) b.hout.kolom(f, u, v, y + a, y + c, p, q, 8, ZAND); }
  else if (soort === 'schelp') deel(b, f, 'schelp', u, y, v - .2, { w: w * .98, h: w * .5 });
}
export function topgevel(b, f, w, H, T, items, { k, v = 0, dik = .34, licht, zijde = k, dek = ZAND, bak = 'muur', s = S, du = 0, kz } = {}) {
  gevel(b, f, [[0, 0], [w, 0], ...T.P], items, { k, v, licht, bak, s, du, kz }); const P = T.P;
  for (let i = 0; i < P.length - 1; i++) { const a = P[i], c = P[i + 1], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < .02) continue; b[bak].vlak([f(...a, v), f(...c, v), f(...c, v + dik), f(...a, v + dik)], [[0, a[1] * s], [0, c[1] * s], [dik * s, c[1] * s], [dik * s, a[1] * s]], tint(k, .92), f.richting(c[1] - a[1], a[0] - c[0], 0)); }
  plaat(b[bak], f, P, [], v + dik, zijde, { naar: 1, s }); kap(b, f, P, v, dik, dek); for (const [u, y, n, q] of T.V) sier(b, f, u, y, v + dik / 2, n, q);
}

export function schoorsteen(b, f, u, v, y0, y1, k, r, info, breed = .42) {
  b.muur.doos(f, u - breed, u + breed, y0, y1, v - .32, v + .32, k, { uv: S }); b.hout.doos(f, u - breed - .08, u + breed + .08, y1 - .28, y1 - .16, v - .4, v + .4, ZAND, { onder: true }); b.hout.doos(f, u - breed - .05, u + breed + .05, y1, y1 + .1, v - .37, v + .37, ZAND);
  const g = r(); if (g < .35) { for (const s of [-1, 1]) for (const n of [1, -1]) b.hout.vlak([f(u + s * (breed + .05), y1 + .1, v - .36), f(u + s * (breed + .05), y1 + .1, v + .36), f(u, y1 + .6, v + .36), f(u, y1 + .6, v - .36)], null, tint(ZAND, n > 0 ? .7 : .4), f.richting(s * n, n, 0)); } else if (g < .6) b.hout.kolom(f, u, v, y1 + .1, y1 + .6, .16, .13, 7, rgb('#8a4a30'));
  if (info && r.kans(.4)) info.rook.push(f(u, y1 + .5, v));
}
// zadeldak met nok van voor naar achter
export function zadel(b, f, u0, u1, v0, v1, goot, nok, k, { bak = 'dak', os = .06 } = {}) {
  const m = (u0 + u1) / 2, h = (u1 - u0) / 2, sch = Math.hypot(h, nok - goot), d = (nok - goot) / h * os; for (const s of [-1, 1]) { const a = m + s * (h + os); b[bak].vlak([f(a, goot - d, v0), f(a, goot - d, v1), f(m, nok, v1), f(m, nok, v0)], [[0, 0], [(v1 - v0) / 2.6, 0], [(v1 - v0) / 2.6, sch / 2.6], [0, sch / 2.6]], k, f.richting(s, .8, 0)); } b.hout.doos(f, m - .13, m + .13, nok - .05, nok + .1, v0, v1, bak === 'lei' ? rgb('#3c4448') : tint(rgb('#7a3a26'), k === DAK.blauw || k === DAK.zwart ? .5 : 1));
}
const zijmuur = (b, f, u, v0, v1, H, k, s) => b.muur.vlak([f(u, 0, v0), f(u, 0, v1), f(u, H, v1), f(u, H, v0)], [[v0 * S, 0], [v1 * S, 0], [v1 * S, H * S], [v0 * S, H * S]], k, f.richting(s, 0, 0));
export const zijkader = (f, u, v0, v1, s) => { const a = f(u, 0, s < 0 ? v1 : v0), A = f.richting(0, 0, s < 0 ? -1 : 1), B = f.richting(-s, 0, 0); return kader(a[0], a[2], A[0], A[2], B[0], B[2]); }; // kijkt naar buiten langs de zijmuur

// lage voorbouw met poort, daarboven een schuin dak, een zijtorentje en een paar meter terug de hoge gevel (huis 4 van de prent uit 1643)
function voorbouw(b, f, w, d, r, o, info) {
  const H = o.H, t = o.terugstap, k = o.k, licht = () => r.kans(.6) ? r.tussen(.5, 1) : 0; gevel(b, f, [[0, 0], [w, 0], [w, H], [0, H]], o.items, { k, licht }); kap(b, f, [[w, H], [0, H]], 0, .4); for (const u of [w * .2, w * .5, w * .8]) sier(b, f, u, H + .1, .15, 'obelisk');
  const tw = w * .32, th = 9.9, k2 = tint(k, .95); plaat(b.muur, f, [[0, H], [w, H], [w, H - .5], [0, H - .5]], [], .4, k, { naar: 1 }); b.dak.vlak([f(0, H - .1, .4), f(w, H - .1, .4), f(w, H + 2.4, t + .1), f(0, H + 2.4, t + .1)], [[0, 0], [w / 2.6, 0], [w / 2.6, 1.3], [0, 1.3]], o.dak, f.richting(0, 1, -.6)); for (const [u, s] of [[0, -1], [w, 1]]) b.muur.vlak([f(u, 0, 0), f(u, 0, t), f(u, H + 2.4, t), f(u, H - .1, .3)], [[0, 0], [t * S, 0], [t * S, H * S], [0, H * S]], k, f.richting(s, 0, 0));
  const g = kader(...(q => [q[0], q[2]])(f(.02, 0, 1)), ...(q => [q[0], q[2]])(f.richting(1, 0, 0)), ...(q => [q[0], q[2]])(f.richting(0, 0, 1))); gevel(b, g, [[0, H], [tw, H], [tw, th], [0, th]], [{ t: 'raam', n: 'bl1', u: tw * .32, y: 8, w: .32, h: 1 }, { t: 'raam', n: 'bl1', u: tw * .66, y: 8, w: .32, h: 1 }, { t: 'raam', n: 'bl1', u: tw * .5, y: 6.3, w: .32, h: 1.1 }], { k: k2 });
  for (const [u, s] of [[0, -1], [tw, 1]]) b.muur.vlak([g(u, H, 0), g(u, H, t), g(u, th, t), g(u, th, 0)], [[0, H * S], [t * S, H * S], [t * S, th * S], [0, th * S]], k2, f.richting(s, 0, 0)); b.lei.kolom(g, tw / 2, (t - 1) / 2 + .3, th, th + 2.5, tw * .82, .03, 4, [.9, .95, 1], { uv: .4, draai: .785 }); b.hout.doos(g, -.08, tw + .08, th - .08, th + .06, -.1, t, ZAND, { onder: true });
  const a = kader(...(q => [q[0], q[2]])(f(0, 0, t)), ...(q => [q[0], q[2]])(f.richting(1, 0, 0)), ...(q => [q[0], q[2]])(f.richting(0, 0, 1))); straatkant(b, f, w, r, o, info, 0); pand(b, a, w, d - t, r, { H: o.achterH, G: o.achterG, top: o.top, tp: o.tp, k, dak: o.dak, items: o.achterItems, straat: false }, info);
}

// Pand met de topgevel aan straat
export function pand(b, f, w, d, r, o, info) {
  if (o.laag) return voorbouw(b, f, w, d, r, o, info);
  if (o.rib) { b.muur.doos(f, w / 2 - .34, w / 2 + .34, .9, o.H + o.G + .9, -.32, 0, o.k, { uv: S, onder: true }); }
  const H = o.H, T = top(o.top, w, H, o.G, o.tp), k = o.k, mk = o.mk || r.kies([k, tint(STEEN.rood, .9), STEEN.bruin, STEEN.vaal]), druk = r.kans(.8) ? r.tussen(.35, .85) : .06, licht = () => r.kans(druk) ? r.tussen(.45, 1.15) : 0, vG = o.terug || 0;
  topgevel(b, f, w, H, T, o.items, { k, licht, v: vG, zijde: mk, du: r.tussen(0, 9), dek: o.dek });
  const dv = vG + .3; zadel(b, f, .02, w - .02, dv, d, T.goot, T.nok, o.dak || DAK.rood); for (const [u, s] of [[0, -1], [w, 1]]) zijmuur(b, f, u, vG, d, T.goot, mk, s);
  // achtergevel
  const A = f(w, 0, d), g = kader(A[0], A[2], ...(q => [-q[0], -q[2]])(f.richting(1, 0, 0)), ...(q => [-q[0], -q[2]])(f.richting(0, 0, 1))), m = w / 2, it = [];
  if (!o.kaal) { for (const u of w > 5 ? [w * .27, w * .73] : [m]) for (let y = 1; y < T.goot - 2; y += 3) if (r.kans(.75)) it.push({ t: 'los', n: r.kies(['kr2g', 'kz_0', 'kz_1', 'kzg']), u, y, h: Math.min(2, T.goot - y - .4), w: r.tussen(.75, 1.2) }); if (T.nok - T.goot > 2.6) it.push({ t: 'los', n: 'hat_4', u: m, y: T.goot + .4 }); }
  gevel(b, g, [[0, 0], [w, 0], [w, T.goot], [m, T.nok], [0, T.goot]], it, { k: mk, licht });
  if (o.hoek) for (const [u, s] of [[0, -1], [w, 1]]) { const z = zijkader(f, u, vG, d, s); for (let x = 1.6; x < d - vG - 1.4; x += r.tussen(2.4, 4)) for (let y = 1.2; y < T.goot - 2.2; y += r.tussen(2.7, 3.2)) if (r.kans(.62)) deel(b, z, r.kies(['kr2_0', 'kr2_1', 'kzg', 'kz_1', 'kr2g', 'hat_2']), x, y, -.03, { h: Math.min(2.1, T.goot - y - .3), w: r.tussen(.8, 1.3), licht: licht() }); }
  if (o.schoorsteen !== false) { const n = r.kans(.35) && d > 9 ? 2 : 1; for (let i = 0; i < n; i++) { const v = i ? d - .5 : o.sv ?? d * .45, u = m; schoorsteen(b, f, u, v, T.nok - 1.2, T.nok + r.tussen(.8, 1.9), mk, r, info, r.tussen(.32, .55)); } }
  if (r.kans(.16) && d > 9 && T.nok - T.goot > 3) { const s = r.kies([-1, 1]), v = d * r.tussen(.35, .6), z = zijkader(f, s < 0 ? 0 : w, 0, d, s); dakkapel(b, z, s < 0 ? d - v : v, T.goot, T.nok, m, r, mk, o.dak || DAK.rood, 0); }
  straatkant(b, f, w, r, o, info, vG);
}
export function dakkapel(b, z, x, goot, nok, half, r, k, dak, trap = r.kans(.5)) { // z: kader langs de goot, dieper = naar de nok
  const st = (nok - goot) / half, v = half * .18, y = goot + v * st, h = 1.35, w = 1.35, t = trap ? top('trap', w, y + h, .95, { t: 3, bw: .4, sier: 'geen' }) : top('punt', w, y + h, .85), g = (u, yy, q) => z(u + x - w / 2, yy, q); g.richting = z.richting;
  gevel(b, g, [[0, y - .3], [w, y - .3], ...t.P], [{ t: 'raam', n: r.kies(['hat_0', 'hat_1', 'bl1', 'hat_4']), u: w / 2, y: y + .15, w: .8, h: 1.1, licht: 0 }], { k, v });
  const e = v + h / st + .4; for (const u of [0, w]) b.muur.vlak([g(u, y - .2, v), g(u, y + h, v), g(u, y + h, e)], [[0, 0], [0, .7], [.5, .7]], k, z.richting(u ? 1 : -1, 0, 0)); const n2 = y + h + .8, e2 = (n2 - goot) / st + .1; for (const s of [-1, 1]) b.dak.vlak([g(w / 2 + s * (w / 2 + .1), y + h - .1, v - (trap ? -.05 : .1)), g(w / 2 + s * (w / 2 + .1), y + h - .1, e), g(w / 2, n2, e2), g(w / 2, n2, v - (trap ? -.05 : .1))], [[0, 0], [.6, 0], [.8, .4], [0, .4]], dak, z.richting(s, 1, 0)); if (trap) kap(b, g, t.P, v, .12, ZAND, { uit: .03, h: .06 });
}

// Pand met de nok langs de straat, eventueel met een gevel die boven de goot uitsteekt
export function dwars(b, f, w, d, r, o, info) {
  const H = o.H, G = o.G ?? d * .55, k = o.k, mk = o.mk || k, m = d / 2, druk = r.kans(.8) ? r.tussen(.35, .8) : .06, licht = () => r.kans(druk) ? r.tussen(.45, 1.15) : 0, dak = o.dak || DAK.rood, bak = o.lei ? 'lei' : 'dak', nok = H + G; let C = [[0, 0], [w, 0], [w, H], [0, H]]; const V = o.vlaams;
  if (V) { const t = top(V.top, V.w, H, V.G, V.tp), x = V.u - V.w / 2, P = t.P.map(q => [q[0] + x, q[1]]); C = [[0, 0], [w, 0], [w, H], ...P, [0, H]]; kap(b, f, P, 0, .3); plaat(b.muur, f, P, [], .3, mk, { naar: 1 }); for (const [u, y, n, q] of t.V) sier(b, f, u + x, y, .15, n, q); for (let i = 0; i < P.length - 1; i++) { const a = P[i], c = P[i + 1]; b.muur.vlak([f(...a, 0), f(...c, 0), f(...c, .3), f(...a, .3)], null, k, f.richting(c[1] - a[1], a[0] - c[0], 0)); } const st = G / m, q = (t.nok - H) / st; for (const s of [-1, 1]) b[bak].vlak([f(V.u + s * V.w / 2, H - .1, .2), f(V.u + s * V.w / 2, H - .1, .4), f(V.u, t.nok, Math.min(q, m)), f(V.u, t.nok, .2)], [[0, 0], [.1, 0], [q / 2.6, 1], [0, 1]], dak, f.richting(s, 1, 0)); }
  gevel(b, f, C, o.items, { k, licht, du: r.tussen(0, 9), kz: o.kz });
  const A = f(w, 0, d), g = kader(A[0], A[2], ...(q => [-q[0], -q[2]])(f.richting(1, 0, 0)), ...(q => [-q[0], -q[2]])(f.richting(0, 0, 1))), it = []; for (let u = 1.6; u < w - 1; u += r.tussen(2.2, 3.4)) for (let y = 1; y < H - 1.6; y += 3) if (r.kans(.7)) it.push({ t: 'los', n: r.kies(['kr2g', 'kz_1', 'kzg', 'kr2_4']), u, y, h: Math.min(2, H - y - .3), w: 1.05 }); gevel(b, g, [[0, 0], [w, 0], [w, H], [0, H]], o.achter || it, { k: mk, licht });
  const z = kader(...(q => [q[0], q[2]])(f(0, 0, 0)), ...(q => [q[0], q[2]])(f.richting(0, 0, 1)), ...(q => [q[0], q[2]])(f.richting(1, 0, 0))); // u = diepte, v = langs de straat
  const wolf = o.wolf ? Math.min(w * .3, m) : 0; if (!wolf) zadel(b, z, 0, d, .04, w - .04, H, nok, dak, { bak, os: .22 });
  else { const sch = Math.hypot(m, G) / 2.6, e = .25, y = H - e * G / m; for (const s of [-1, 1]) b[bak].vlak([f(-e, y, m + s * (m + e)), f(w + e, y, m + s * (m + e)), f(w - wolf, nok, m), f(wolf, nok, m)], [[0, 0], [w / 2.6, 0], [(w - wolf) / 2.6, sch], [wolf / 2.6, sch]], dak, f.richting(0, .8, s)); for (const s of [-1, 1]) { const u = s < 0 ? -e : w + e, n = s < 0 ? wolf : w - wolf; b[bak].vlak([f(u, y, -e), f(u, y, d + e), f(n, nok, m)], [[0, 0], [d / 2.6, 0], [m / 2.6, sch]], dak, f.richting(s, .8, 0)); } }
  b.hout.doos(f, -.05, V ? V.u - V.w / 2 : w + .05, H - .16, H + .02, -.24, .02, tint(ZAND, .9), { onder: true }); if (V) b.hout.doos(f, V.u + V.w / 2, w + .05, H - .16, H + .02, -.24, .02, tint(ZAND, .9), { onder: true });
  for (const s of [-1, 1]) { const q = zijkader(f, s < 0 ? 0 : w, 0, d, s), zi = []; if (o.hoek || o.vrij) for (let x = 1.8; x < d - 1.2; x += r.tussen(2.2, 3.4)) for (let y = 1.1; y < H - 1.8; y += 3) if (r.kans(.6)) zi.push({ t: 'los', n: r.kies(['kr2_4', 'kzg', 'kz_1', 'kr2g']), u: x, y, h: Math.min(2, H - y - .2), w: 1.05 }); if (G > 3) zi.push({ t: 'los', n: 'hat_4', u: m, y: H + G * .28 });
    if (wolf) gevel(b, q, [[0, 0], [d, 0], [d, H], [0, H]], zi.filter(i => i.y < H), { k: mk, licht }); else topgevel(b, q, d, H, top(o.eind || 'trap', d, H, G + .55), zi, { k: mk, licht, dik: .3, zijde: mk }); }
  for (const u of o.kapellen || []) dakkapel(b, f, u, H, nok, m, r, mk, dak);
  if (o.torentje) { const u = w - .7; b.muur.doos(f, u - .45, u + .45, nok - 1, nok + 1.6, m - .45, m + .45, mk, { uv: S }); b.hout.doos(f, u - .7, u + .7, nok + 1.6, nok + 1.8, m - .7, m + .7, ZAND, { onder: true }); b.lei.kolom(f, u, m, nok + 1.8, nok + 4.6, .75, .03, 4, WIT, { uv: .4, draai: .785 }); }
  for (const u of o.schoorstenen || [w * .04 + .5, w * .96 - .5]) schoorsteen(b, f, u, m, nok - 1, nok + r.tussen(1, 1.7), mk, r, info, .5);
  straatkant(b, f, w, r, o, info, 0);
}

// werk en waar op de stoep
function buiten(b, f, w, v0, vak, r, vrij, winkel) {
  let u = null; for (let i = 0; i < 8; i++) { const q = r.tussen(.7, w - .7); if (vrij(q)) { u = q; break; } } const ton = (u, v, y = .13, s = 1) => { b.hout.kolom(f, u, v, y, y + .42 * s, .24 * s, .31 * s, 9, rgb('#7a5732')); b.hout.kolom(f, u, v, y + .42 * s, y + .84 * s, .31 * s, .24 * s, 9, rgb('#6a4a2c')); for (const q of [.16, .66]) b.hout.kolom(f, u, v, y + q * s, y + (q + .05) * s, .3 * s, .3 * s, 9, IJZER); };
  if (vak === 'slager') { const y = 2.35, a = winkel[0]?.u ?? w / 2; b.hout.doos(f, a - 1.1, a + 1.1, y, y + .06, -.62, -.56, HOUT, { onder: true }); for (let i = 0; i < 3; i++) { const x = a - .7 + i * .7, kl = rgb(r.kies(['#a8483a', '#b86a54', '#c98a74'])); b.hout.kolom(f, x, -.59, y - 1.05, y - .5, .06, .17, 7, kl); b.hout.kolom(f, x, -.59, y - .5, y, .17, .05, 7, tint(kl, 1.2)); } }
  if (u == null) return;
  if (vak === 'kuiper' || vak === 'brouwer') { ton(u, -.6); ton(u + .6, -.45); if (r.kans(.6)) ton(u + .3, -.5, .97); if (vak === 'kuiper') for (let i = 0; i < 4; i++) b.hout.doos(f, u - .75 + i * .07, u - .7 + i * .07, .13, 1.4, -.3, -.18, tint(HOUT, 1.9)); }
  else if (vak === 'smid' || vak === 'slotenmaker') { b.hout.kolom(f, u, -.7, .13, .6, .24, .22, 8, HOUT); b.hout.doos(f, u - .28, u + .28, .6, .8, -.8, -.6, IJZER); b.hout.doos(f, u + .28, u + .46, .68, .78, -.74, -.66, IJZER); for (let i = 0; i < 4; i++) b.hout.doos(f, u + .7 + i * .09, u + .74 + i * .09, .13, 1.7, -.16, -.12, tint(IJZER, 2)); }
  else if (vak === 'herberg') { b.hout.doos(f, u - .8, u + .8, .52, .6, -.7, -.35, tint(HOUT, 1.5), { onder: true }); for (const q of [-.7, .6]) b.hout.doos(f, u + q, u + q + .1, .13, .52, -.66, -.4, HOUT); ton(u + 1.15, -.5, .13, .9); b.hout.kolom(f, u - .3, -.5, .6, .8, .07, .05, 7, rgb('#8f8a7a')); }
  else if (vak === 'zeilmaker') { for (let i = 0; i < 3; i++) b.hout.kolom(f, u - .5 + i * .5, -.55, .13, .13 + .12 * (i + 1), .28, .28, 10, rgb('#9c8458')); b.hout.doos(f, u - .8, u - .55, .13, .5, -.5, -.1, rgb('#cfc4a6')); }
  else if (vak === 'schoenmaker') for (let i = 0; i < 4; i++) b.hout.doos(f, u - .4 + i * .22, u - .28 + i * .22, .13, .4, -.4, -.14, rgb('#33200f'));
  else if (vak === 'vis') for (let i = 0; i < 2; i++) { b.hout.kolom(f, u + i * .65, -.55, .13, .45, .24, .3, 9, rgb('#8a6a3a')); b.hout.kolom(f, u + i * .65, -.55, .42, .5, .25, .12, 9, rgb('#a4aeae')); }
}
function straatkant(b, f, w, r, o, info, v0) { // stoep, luifel, uithangbord, bank, ton
  if (o.straat === false) return; const winkel = o.items.filter(i => i.n && i.n.startsWith('win')), F = f.richting;
  b.hout.doos(f, .06, w - .06, 0, .13, -1 + v0 * 0, v0, tint(STOEP, r.tussen(.85, 1.1)));
  for (const i of winkel) { const y = i.y + i.h + .22, a = i.u - i.w / 2 - .15, c = i.u + i.w / 2 + .15, uit = r.tussen(.85, 1.15), kl = tint(HOUT, r.tussen(1.1, 1.8)); b.hout.vlak([f(a, y - .3, -uit), f(c, y - .3, -uit), f(c, y, v0), f(a, y, v0)], null, kl, [0, 1, 0]); b.hout.vlak([f(a, y - .36, -uit), f(c, y - .36, -uit), f(c, y - .06, v0), f(a, y - .06, v0)], null, tint(HOUT, .6), [0, -1, 0]); b.hout.vlak([f(a, y - .42, -uit), f(c, y - .42, -uit), f(c, y - .28, -uit), f(a, y - .28, -uit)], null, HOUT, F(0, 0, -1)); // toonbank voor het open raam
    b.hout.doos(f, i.u - i.w / 2, i.u + i.w / 2, i.y - .07, i.y, -.5, v0, tint(HOUT, 1.5), { onder: true }); info.waar?.push([f(i.u, i.y, -.25), i.w, F(1, 0, 0), o.vak]); }
  if (o.vak ? r.kans(.85) : false) { const u = r.tussen(.6, w - .6), y = Math.min(o.H - 1.4, 4) + r.tussen(-.3, .3), q = BORDNR[o.vak]; b.hout.doos(f, u - .03, u + .03, y + .5, y + .56, -1.3, v0, IJZER); for (const s of [-1, 1]) b.bord.vlak([f(u + s * .02, y - .3, -1.2), f(u + s * .02, y - .3, -.42), f(u + s * .02, y + .46, -.42), f(u + s * .02, y + .46, -1.2)], [[q / 16, 0], [(q + 1) / 16, 0], [(q + 1) / 16, 1], [q / 16, 1]], WIT, F(s, 0, 0)); }
  if (r.kans(.17)) info.lantaarn.push(f(r.tussen(.5, w - .5), 2.8, -.3));
  const vrij = u => !o.items.some(i => i.t === 'deur' && Math.abs(i.u - u) < 1.3) && !winkel.some(i => Math.abs(i.u - u) < 1.2);
  if (o.vak) buiten(b, f, w, v0, o.vak, r, vrij, winkel);
  if (r.kans(.3)) { const u = r.tussen(.9, w - .9); if (vrij(u)) { b.hout.doos(f, u - .65, u + .65, .52, .6, -.6, -.22, tint(HOUT, 1.5), { onder: true }); for (const q of [-.55, .45]) b.hout.doos(f, u + q, u + q + .1, .13, .52, -.58, -.26, HOUT); } }
  else if (r.kans(.3)) { const u = r.tussen(.5, w - .5); if (vrij(u)) info.ton?.push(f(u, .13, -.5)); }
}
export { LUIK };
