import { boterVaart } from './boterdiep.js';
import { selectie } from './selectie.js';
import { stremming } from './stadsverkeer.js';
// Schepen, eb en vloed. In 1650 lag de haven nog open naar zee: de Grote Spilsluizen kwamen pas in 1673.
// Scheepsvormen vrij naar Haubois: ronde vrachtscheepjes met een spriet, en zeeschepen met een hoge achtersteven. Lading en bemanning zijn verzonnen.
import * as THREE from 'three';
import { toeval, kader, Bak, rgb, tint } from './hulp.js';
import { STAD } from './stadkaart.js';
const HOUT = rgb('#5b452f'), DH = rgb('#3a2b1e'), TEER = rgb('#33241a'), LICHT = rgb('#86704e'), TOUW = rgb('#8a7654'), BRUIN = rgb('#7a4630'), DOEK = rgb('#b3a27f'), F = kader(0, 0, 1, 0, 0, 1);

// ---------- getij ----------
import { vaart, VERLAAT } from './vaarten.js';
export { VERLAAT };
const V0 = VERLAAT[0], V1 = VERLAAT[1], TIJLIJN = [[[V1.a, [V1.p[0] - V1.d[0] * 5.7, V1.p[1] - V1.d[1] * 5.7]], 17], [vaart('Schuitendiep'), 38], [vaart('Loopende Diep'), 40], [vaart('Haven'), 46], [[...vaart('A').slice(0, 5), [V0.p[0] - V0.d[0] * 5.6, V0.p[1] - V0.d[1] * 5.6]], 34]];
// achter de sluisdeuren staat het water stil
const STIL = [V0, V1].map(q => [[q.p[0] - q.d[0] * 5.7, q.p[1] - q.d[1] * 5.7], [q.p[0] + q.d[0] * 34, q.p[1] + q.d[1] * 34]]);
export function tijMasker(x) { x.lineJoin = 'round'; x.lineCap = 'butt'; x.strokeStyle = x.fillStyle = '#fff'; for (const [p, w] of TIJLIJN) { x.lineWidth = w; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.stroke(); } for (const q of STAD.buitenwater) if (q.p.some(e => e[0] < -900 && Math.abs(e[1]) < 120)) { x.beginPath(); q.p.forEach((e, i) => i ? x.lineTo(...e) : x.moveTo(...e)); x.closePath(); x.fill(); } x.strokeStyle = '#000'; for (const v of STAD.vaart) if (v.n === 'Oude stadsgracht') { x.lineWidth = v.b + 12; x.beginPath(); v.p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.stroke(); } x.lineWidth = 30; for (const [a, c] of STIL) { x.beginPath(); x.moveTo(...a); x.lineTo(...c); x.stroke(); } }
export const inTij = (X, Z) => !STIL.some(([a, c]) => { const dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz), t = ((X - a[0]) * dx + (Z - a[1]) * dz) / L; return t > 0 && t < L && Math.abs((X - a[0]) * dz - (Z - a[1]) * dx) / L < 15; }) && inBaan(X, Z);
const inBaan = (X, Z) => TIJLIJN.some(([p, w]) => p.some((a, i) => { const c = p[i + 1]; if (!c) return false; const dx = c[0] - a[0], dz = c[1] - a[1], t = ((X - a[0]) * dx + (Z - a[1]) * dz) / (dx * dx + dz * dz); return t >= 0 && t <= 1 && Math.hypot(X - a[0] - dx * t, Z - a[1] - dz * t) < w / 2; })) || X < -760;
// gewoon hoogwater een halve meter boven het gewone peil, laagwater tachtig centimeter eronder; in het beeld duurt een getij tien minuten
export const tijStand = (uur, t) => -.15 + .65 * Math.sin((uur / 12.42 + t / 600) * 6.2832);

export function bouwVerlaten(b, info, STEEN, ZAND, nat) { for (const q of VERLAAT) { const naast = w => { let d = 0; while (d < 16 && nat(q.p[0] - q.d[1] * w * d, q.p[1] + q.d[0] * w * d)) d += .1; return d; }; { let k = 0; while (!nat(...q.p) && k++ < 24) { const w = nat(q.p[0] - q.d[1] * k, q.p[1] + q.d[0] * k) ? k : nat(q.p[0] + q.d[1] * k, q.p[1] - q.d[0] * k) ? -k : 0; if (w) { q.p[0] -= q.d[1] * w; q.p[1] += q.d[0] * w; } } const l = naast(-1), r = naast(1), m = (r - l) / 2; q.p[0] -= q.d[1] * m; q.p[1] += q.d[0] * m; q.half = (l + r) / 2 + .9; } const f = kader(q.p[0], q.p[1], -q.d[1], q.d[0], q.d[0], q.d[1]), k = tint(STEEN.klooster, .9);
  for (const s of [-1, 1]) { const u0 = Math.min(s * 2.9, s * q.half), u1 = Math.max(s * 2.9, s * q.half); b.muur.doos(f, u0, u1, -2.6, .16, -8, 8, k, { uv: .5 }); b.hout.doos(f, u0, u1, .16, .26, -8.1, 8.1, tint(ZAND, .42)); for (const v of [-5.6, 5.6]) { b.hout.vlak([f(s * 2.95, -2.6, v), f(0, -2.6, v - 1.3), f(0, .1, v - 1.3), f(s * 2.95, .1, v)], null, tint(HOUT, 1.15), f.richting(s * .3, 0, -1)); b.hout.vlak([f(s * 2.95, -2.6, v + .16), f(0, -2.6, v - 1.14), f(0, .1, v - 1.14), f(s * 2.95, .1, v + .16)], null, tint(HOUT, .95), f.richting(-s * .3, 0, 1)); const P = t => [s * (2.95 - 2.95 * t), v - 1.3 * t]; const [ax, az] = P(1), [cx, cz] = P(-1.25); for (const [n, e] of [[1, .12], [-1, -.12]]) b.hout.vlak([f(ax, .2, az + e), f(cx, .5, cz + e), f(cx, .78, cz + e), f(ax, .42, az + e)], null, tint(HOUT, 1.3), f.richting(0, 0, n)); b.hout.vlak([f(ax, .42, az - .12), f(cx, .78, cz - .12), f(cx, .78, cz + .12), f(ax, .42, az + .12)], null, tint(HOUT, 1.6), [0, 1, 0]); } }
  b.hout.doos(f, -3.3, 3.3, .3, .38, -4.9, -4.1, tint(HOUT, 1.5), { onder: true }); b.hout.doos(f, -3.3, 3.3, 1.25, 1.32, -4.16, -4.1, HOUT, { onder: true }); for (const u of [-3, 0, 3]) b.hout.doos(f, u - .04, u + .04, .38, 1.3, -4.17, -4.09, HOUT);
  for (const v of [-9, 0, 9]) { const l = f(-q.half, 0, v), r = f(q.half, 0, v); info.dam.push([[l[0], l[2]], [r[0], r[2]]]); } } }

// ---------- vormen ----------
const staaf = (b, a, c, R, k, n = 6) => { const d = new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]).normalize(), u = new THREE.Vector3(Math.abs(d.y) > .9 ? 1 : 0, Math.abs(d.y) > .9 ? 0 : 1, 0).cross(d).normalize(), w = d.clone().cross(u), P = (t, q, r) => [q[0] + (u.x * Math.cos(t) + w.x * Math.sin(t)) * r, q[1] + (u.y * Math.cos(t) + w.y * Math.sin(t)) * r, q[2] + (u.z * Math.cos(t) + w.z * Math.sin(t)) * r], R2 = Array.isArray(R) ? R : [R, R]; for (let i = 0; i < n; i++) { const t = i / n * 6.2832, e = (i + 1) / n * 6.2832, m = P((t + e) / 2, [0, 0, 0], 1); b.vlak([P(t, a, R2[0]), P(e, a, R2[0]), P(e, c, R2[1]), P(t, c, R2[1])], null, k, m); } };
const dubbel = (b, P, k) => { const e = [0, 1, 2].map(i => P[1][i] - P[0][i]), g = [0, 1, 2].map(i => P[2][i] - P[0][i]), n = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]]; b.vlak(P, null, k, n); b.vlak(P, null, tint(k, .8), n.map(q => -q)); };
const romp = (b, ls, y0, y1, kl, boord = tint(kl, 1.7)) => { for (let i = 0; i < ls.length - 1; i++) for (const w of [-1, 1]) { const [z0, q0, h0] = ls[i], [z1, q1, h1] = ls[i + 1], n = [w, .1, 0], Y0 = y1 + h0, Y1 = y1 + h1; b.vlak([[w * q0 * .7, y0, z0 * .92], [w * q1 * .7, y0, z1 * .92], [w * q1, Y1 - .5, z1], [w * q0, Y0 - .5, z0]], null, kl, n); b.vlak([[w * q0, Y0 - .5, z0], [w * q1, Y1 - .5, z1], [w * (q1 + .07), Y1 - .22, z1], [w * (q0 + .07), Y0 - .22, z0]], null, boord, n); b.vlak([[w * (q0 + .07), Y0 - .22, z0], [w * (q1 + .07), Y1 - .22, z1], [w * q1, Y1 + .22, z1], [w * q0, Y0 + .22, z0]], null, tint(kl, 1.35), n); b.vlak([[w * q0, Y0 + .22, z0], [w * q1, Y1 + .22, z1], [w * q1 * .93, Y1 + .22, z1], [w * q0 * .93, Y0 + .22, z0]], null, tint(boord, 1.15), [0, 1, 0]); b.vlak([[w * q0 * .93, Y0 + .22, z0], [w * q1 * .93, Y1 + .22, z1], [w * q1 * .93, Y1 - .2, z1], [w * q0 * .93, Y0 - .2, z0]], null, tint(kl, 1.5), [-w, 0, 0]); if (w > 0) b.vlak([[-q0 * .93, Y0 - .2, z0], [q0 * .93, Y0 - .2, z0], [q1 * .93, Y1 - .2, z1], [-q1 * .93, Y1 - .2, z1]], null, LICHT, [0, 1, 0]); }
  for (const [i, n] of [[0, -1], [ls.length - 1, 1]]) { const [z, q, h] = ls[i]; b.vlak([[-q * .7, y0, z * .92], [q * .7, y0, z * .92], [q, y1 + h + .22, z], [-q, y1 + h + .22, z]], null, tint(kl, 1.2), [0, 0, n]); } };
const vat = (b, x, y, z) => { b.kolom(F, x, z, y, y + .4, .24, .31, 8, rgb('#7a5630')); b.kolom(F, x, z, y + .4, y + .8, .31, .24, 8, rgb('#6a4a2a')); for (const e of [.12, .62]) b.kolom(F, x, z, y + e, y + e + .05, .3, .3, 8, DH, { dek: false }); };
const vlag = (b, x, y, z, L, h) => { [['#c2632a', 2], ['#d9d2be', 1], ['#2d4468', 0]].forEach(([k, i]) => { for (let s = 0; s < 4; s++) { const g = t => Math.sin(t * 5) * .14 * t; dubbel(b, [[x + g(s / 4), y + i * h, z - L * s / 4], [x + g((s + 1) / 4), y + i * h - .08 * (s + 1), z - L * (s + 1) / 4], [x + g((s + 1) / 4), y + (i + 1) * h - .08 * (s + 1), z - L * (s + 1) / 4], [x + g(s / 4), y + (i + 1) * h, z - L * s / 4]], rgb(k)); } }); };
const LADING = {
  turf: (b, r) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 11 - i; j++) for (let e = 0; e < 5 - i; e++) b.doos(F, -1.35 + i * .27 + e * .54, -1.35 + i * .27 + e * .54 + .5, .95 + i * .3, .95 + i * .3 + .27, -3.3 + i * .2 + j * .42, -3.3 + i * .2 + j * .42 + .38, tint(rgb('#3a2718'), r.tussen(.75, 1.3))); },
  vaten: (b, r) => { for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) if (r.kans(.86)) vat(b, -1.02 + j * .68, .95, -3 + i * .68); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) vat(b, -.34 + j * .68, 1.75, -2.4 + i * .68); },
  hout: (b, r) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 7 - i; j++) b.doos(F, -1.3 + i * .16 + j * .36, -1.3 + i * .16 + j * .36 + .32, .95 + i * .24, .95 + i * .24 + .22, -3.5 + r.tussen(-.2, .2), 1.5 + r.tussen(-.3, .3), tint(HOUT, r.tussen(1.2, 1.9))); },
  hooi: b => { b.kolom(F, 0, -2.1, .9, 1.9, 1.5, 1.55, 9, rgb('#a08a4e')); b.kolom(F, 0, .3, .9, 1.9, 1.45, 1.5, 9, rgb('#9c8648')); b.kolom(F, 0, -2.1, 1.9, 2.6, 1.55, .5, 9, rgb('#b39a58')); b.kolom(F, 0, .3, 1.9, 2.5, 1.5, .4, 9, rgb('#ad9452')); },
  leeg: b => { b.doos(F, -1.35, 1.35, .75, 1.2, -3.4, 1.4, tint(HOUT, 1.25)); for (let z = -3.3; z < 1.3; z += .8) b.doos(F, -1.4, 1.4, 1.2, 1.26, z, z + .7, tint(HOUT, 1.6)); } };
function tjalk(lading, zeil) { const b = new Bak(), r = toeval(lading.length * 7 + zeil.length); romp(b, [[-8, .6, .95], [-7.2, 1.55, .62], [-5, 2.1, .25], [-2, 2.25, .05], [1.5, 2.25, .02], [4.4, 2.1, .16], [6.4, 1.55, .5], [7.5, .7, .85], [7.9, .25, 1.05]], -.8, .75, TEER); LADING[lading](b, r);
  b.doos(F, -1.15, 1.15, .7, 1.75, -6.6, -4.2, rgb('#4d3f2a')); b.vlak([[-1.3, 1.75, -6.75], [1.3, 1.75, -6.75], [1.3, 1.75, -4.05], [-1.3, 1.75, -4.05]], null, tint(HOUT, 1.5), [0, 1, 0]); for (const s of [-1, 1]) for (const z of [-6, -5]) b.doos(F, s * 1.15 - .02, s * 1.15 + .02, 1.15, 1.5, z, z + .4, rgb('#c9b98a')); b.doos(F, .5, .74, 1.75, 2.25, -6.2, -5.96, rgb('#5a3a2a')); // roef met schoorsteentje
  staaf(b, [0, .6, 2.6], [0, 14.4, 2.6], [.17, .08], tint(HOUT, 1.5)); staaf(b, [0, 14.2, 2.6], [0, 1.6, 7.7], .025, DH, 4); for (const w of [-1, 1]) for (const z of [1.1, 1.9]) staaf(b, [0, 13.4, 2.6], [w * 2.15, 1, z], .022, DH, 4);
  if (zeil === 'vol' || zeil === 'half') { const n = 6, m = 5, H = zeil === 'vol' ? 1 : .55, pt = (i, j) => { const u = i / n, v = j / m; return [Math.sin(u * 3.14) * (zeil === 'vol' ? 1.25 : .5) * (.4 + .6 * Math.sin(v * 2.6)), 2.4 + v * (10.4 - u * -1.2) * H, 2.4 - u * (8.4 - v * 2.2)]; }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) dubbel(b, [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)], tint(zeil === 'vol' ? DOEK : BRUIN, 1 + (i % 2) * .06 - j * .02)); staaf(b, [0, 1.7, 2.4], pt(n, m), .08, HOUT); staaf(b, [0, 2.1, 2.4], [0, 2.3, -6.4], .07, HOUT); if (zeil === 'vol') { const q = (i, j) => { const u = i / 3, v = j / 4; return [.5 * Math.sin(u * 3.14) * (1 - v), 1.9 + v * 10, 7.5 - v * 4.7 - u * 4.4 * (1 - v)]; }; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) dubbel(b, [q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)], tint(DOEK, 1.05)); } }
  else { staaf(b, [0, 2.5, 2.4], [0, 3.1, -5.8], [.3, .2], tint(BRUIN, 1.05), 7); for (let i = 0; i < 6; i++) staaf(b, [-.3, 2.7 + i * .09, 1.6 - i * 1.3], [.3, 2.7 + i * .09, 1.6 - i * 1.3], .33 - i * .015, TOUW, 5); staaf(b, [0, 2.2, 2.4], [0, 11.4, -2.6], [.1, .06], HOUT); }
  for (let s = 0; s < 3; s++) dubbel(b, [[0, 14.1, 2.55 - s * .55], [Math.sin(s + 1) * .12, 14.16, 2 - s * .55], [Math.sin(s + 1) * .12, 14.4 - s * .04, 2 - s * .55], [0, 14.5 - s * .06, 2.55 - s * .55]], rgb('#9a3a22')); for (const w of [-1, 1]) { b.vlak([[w * 2.36, 0, -.7], [w * 2.36, 0, 1.3], [w * 2.36, 1.5, .8], [w * 2.36, 1.5, 0]], null, tint(HOUT, 1.1), [w, 0, 0]); } b.doos(F, -.07, .07, -.6, 1.75, -8.7, -7.95, TEER); staaf(b, [0, 1.75, -8.3], [.3, 1.9, -6.5], .05, HOUT, 5); return b.geometrie(); }
function smak() { const b = new Bak(); romp(b, [[-9.6, 1.35, 2.3], [-8.4, 1.95, 1.75], [-6, 2.45, .95], [-2.5, 2.65, .35], [2, 2.65, .2], [5.6, 2.4, .45], [8, 1.7, .95], [9.5, .7, 1.5], [10, .3, 1.75]], -.9, .95, rgb('#3d2b1c')); b.doos(F, -1.5, 1.5, .9, 1.5, -2.6, 2, tint(HOUT, 1.25)); for (let z = -2.5; z < 1.9; z += .85) b.doos(F, -1.55, 1.55, 1.5, 1.57, z, z + .75, tint(HOUT, 1.6)); b.doos(F, -1.7, 1.7, 1.2, 2.9, -8.6, -5.6, rgb('#54412b')); b.doos(F, -1.85, 1.85, 2.9, 3, -8.8, -5.4, tint(HOUT, 1.5), { onder: true }); for (const u of [-.7, .7]) b.doos(F, u - .32, u + .32, 1.7, 2.5, -9.72, -9.6, rgb('#c9b98a')); b.doos(F, -1.2, 1.2, 2.75, 2.95, -9.8, -9.62, rgb('#a8863a')); b.doos(F, -1.2, 1.2, 1.3, 1.45, -9.75, -9.6, rgb('#6e2f22'));
  const mast = (z, H, R) => { staaf(b, [0, .9, z], [0, H, z], [R, R * .5], tint(HOUT, 1.5), 7); for (const w of [-1, 1]) for (const e of [-.8, 0, .8]) staaf(b, [0, H * .86, z], [w * 2.55, 1.4, z + e - .6], .024, DH, 4); for (const w of [-1, 1]) for (let i = 1; i < 7; i++) { const t = i / 9, x = w * 2.55 * (1 - t), y = 1.4 + (H * .86 - 1.4) * t; staaf(b, [x, y, z - .6 - .8 * (1 - t) + .6 * t], [x, y, z - .6 + .8 * (1 - t) + .6 * t], .018, DH, 3); } }, ra = (y, z, L) => { staaf(b, [-L, y, z + .25], [L, y, z + .25], .09, HOUT); staaf(b, [-L * .92, y + .16, z + .3], [L * .92, y + .16, z + .3], .2, DOEK, 7); }; mast(2.9, 18, .22); mast(-5, 12.5, .15); ra(11.6, 2.9, 4); ra(15.4, 2.9, 2.6); staaf(b, [0, 2.7, -5.2], [0, 3.6, -10.6], [.2, .13], tint(BRUIN, 1.05), 7); staaf(b, [0, 1.9, 9], [0, 4.2, 14], [.13, .07], HOUT); staaf(b, [0, 17.4, 2.9], [0, 4.1, 13.6], .025, DH, 4); staaf(b, [0, 11.8, -5], [0, 11.4, 2.9], .02, DH, 4); staaf(b, [0, 2.9, -9.2], [0, 6.3, -9.9], .05, HOUT, 5); vlag(b, 0, 4.7, -9.7, 2.6, .5); for (let s = 0; s < 4; s++) dubbel(b, [[0, 17.5, 2.85 - s * .6], [Math.sin(s + 1) * .15, 17.5, 2.25 - s * .6], [Math.sin(s + 1) * .15, 17.8 - s * .05, 2.25 - s * .6], [0, 17.85 - s * .05, 2.85 - s * .6]], rgb('#c2632a')); b.doos(F, -.08, .08, -.7, 2.6, -10.4, -9.6, TEER); return b.geometrie(); }
function praam(l) { const b = new Bak(), r = toeval(l ? 5 : 9); romp(b, [[-5.2, .8, .5], [-4.2, 1.25, .2], [0, 1.4, 0], [3.8, 1.25, .15], [5, .7, .5]], -.5, .42, rgb('#4a3826')); if (l === 'kap') { const n = 6, P = (i, z) => { const a = Math.PI * i / n; return [Math.cos(a) * 1.25, .5 + Math.sin(a) * 1.45, z]; }; for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) dubbel(b, [P(i, -3 + j * 1.1), P(i + 1, -3 + j * 1.1), P(i + 1, -1.9 + j * 1.1), P(i, -1.9 + j * 1.1)], tint(DOEK, .9 + (j % 2) * .12)); for (const z of [1.9, 2.7]) b.doos(F, -1.2, 1.2, .62, .7, z, z + .35, tint(HOUT, 1.5), { onder: true }); } else if(l==='boterton'){
    for(let i=0;i<5;i++)for(let j=-1;j<=1;j++)vat(b,j*.69,.42,i*.86-2);
  } else if(!l){
    for(let i=0;i<6;i++)for(let j=-1;j<=1;j++){
      const x=j*.61,z=i*.78-2.25,k=rgb(r.kies(['#b9a376','#a68d63','#bea57b']));
      b.kolom(F,x,z,.4,.7,.21,.31,7,k,{dek:false});
      b.kolom(F,x,z,.7,.98,.31,.095,7,k);
      b.kolom(F,x,z,.96,1.05,.08,.105,6,TOUW);
    }
  } else for (let i = 0; i < 3; i++) for (let j = 0; j < 9 - i; j++) for (let e = 0; e < 4 - i; e++) b.doos(F, -.95 + i * .24 + e * .48, -.95 + i * .24 + e * .48 + .44, .24 + i * .27, .24 + i * .27 + .25, -2.4 + i * .2 + j * .5, -2.4 + i * .2 + j * .5 + .46, tint(rgb('#3a2718'), r.tussen(.75, 1.3))); return b.geometrie(); }
function jol() { const b = new Bak(); romp(b, [[-2.5, .5, .25], [-1.7, .75, .08], [0, .85, 0], [1.6, .66, .1], [2.5, .14, .42]], -.25, .3, rgb('#4a3a26')); for (const z of [-1.4, .5]) b.doos(F, -.72, .72, .3, .36, z, z + .3, LICHT, { onder: true }); for (const s of [-1, 1]) staaf(b, [s * .3, .42, -1.9], [s * .42, .5, 1.6], .03, LICHT, 4); return b.geometrie(); }
// halve breedte, lengte, dekhoogte, plekken voor mensen [opzij, hoogte, langs, draai], en bolders
const SOORT = { smak: { geo: smak, B: 2.8, L: 20, dek: 1.0, man: [[1.8, 1, -1.5, 1.6], [-1.7, 1.05, 3.2, -1], [0, 3, -7, 0]], b0: 1.3 }, turf: { geo: () => tjalk('turf', 'dicht'), B: 2.4, L: 16, man: [[1.75, .6, -.5, 1.4], [0, .95, -7.2, 0]], b0: 1.1 }, vaten: { geo: () => tjalk('vaten', 'half'), B: 2.4, L: 16, man: [[-1.75, .6, 1.8, -1], [.3, .9, 5.2, .4]], b0: 1.1 }, hout: { geo: () => tjalk('hout', 'dicht'), B: 2.4, L: 16, man: [[1.75, .6, -2, 2], [0, 1.75, -5.4, 0]], b0: 1.1 }, hooi: { geo: () => tjalk('hooi', 'dicht'), B: 2.4, L: 16, man: [[0, .9, 4.9, 0]], b0: 1.1 }, leeg: { geo: () => tjalk('leeg', 'half'), B: 2.4, L: 16, man: [[1, 1.26, -1, 1], [-1, 1.26, .6, -2]], b0: 1.1 }, zeil: { geo: () => tjalk('vaten', 'vol'), B: 2.4, L: 16, man: [[.4, .95, -7.1, 0], [1.7, .6, 3.6, .3]], b0: 1.1 }, praam: { geo: () => praam(''), B: 1.5, L: 10.4, man: [[0, .42, -4, 0]], b0: .6 }, kap: { geo: () => praam('kap'), B: 1.5, L: 10.4, man: [[0, .42, -4, 0], [.4, .25, 2.3, 2.6]], b0: .6 }, jol: { geo: jol, B: .9, L: 5, man: [[0, .1, -.6, 0]], b0: .4 } };
for(const soort of ['turfboot','boterton'])SOORT[soort]={...SOORT.praam,geo:()=>praam(soort)};
export const HALF = Object.fromEntries(Object.entries(SOORT).map(([k, q]) => [k, q.B]));

// ---------- varen, deinen en aanmeren ----------
export function maakVloot({ groep, vlakM, mat, figuren, maakMan, maakVrouw, lijst, U, mooi, WATER, nat }) {
  const r = toeval(1651), O = new THREE.Object3D(), KL = new THREE.Color(), Q = new THREE.Vector3(), M = vlakM({ vertexColors: true }), schip = lijst.map(q => ({ ...q, tij: inTij(q.x, q.z), ph: r() * 9 }));
  // varende schepen: schuiten over de diepen, zeilscheepjes over het Reitdiep de haven in en uit
  const maakPad = P => { const len = [0]; for (let i = 1; i < P.length; i++) len.push(len[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, len, L: len.at(-1) }; };
  // Aan de oostkant alleen het binnenste stuk. Geen verbinding
  // verzinnen tussen het doodlopende Boterdiep en de diepenring.
  const routes=[
    ['Diepenring',[...vaart('Schuitendiep').slice(3), ...vaart('Loopende Diep').slice(1), ...vaart('Haven').slice(1,4)],['turfboot','praam','jol','kap'],mooi?10:6,true],
    ['Reitdiep',[[-500,-206],...vaart('Haven').slice(1)],['zeil'],3,false],
    ['A',vaart('A').slice(6,10),['jol'],1,true],
    ['Zuiderdiep',vaart('Zuiderdiep').slice(2,15),['jol'],1,true],
    ['Boterdiep',boterVaart,['boterton'],1,false],
    ['Damsterdiep',[...vaart('Damsterdiep').slice(5,8),[487,188]],['praam'],1,true]
  ];
  for(const [naam,punten,typen,n,zuid] of routes){
    const pad={...maakPad(punten),naam,zuid};
    for(let i=0;i<n;i++){
      const soort=typen[i%typen.length];
      const fractie=(i+r.tussen(.1,.9))/n;
      // Begin de noordelijke aanvoer in zicht van de eerste halte.
      const t=naam==='Boterdiep'?pad.len[2]+12:pad.L*fractie;
      schip.push({soort,pad,t,z1:i%2?-1:1,
        v:soort==='zeil'?r.tussen(1.1,1.6):r.tussen(.7,1.15),s:1,h:null,x:0,z:0,
        tij:naam==='Diepenring'||naam==='Reitdiep',ph:r()*9});
    }
  }
  const opPad = (p, t) => { let i = 0; while (i < p.P.length - 2 && t > p.len[i + 1]) i++; const a = p.P[i], c = p.P[i + 1], D = p.len[i + 1] - p.len[i], k = (t - p.len[i]) / D; return [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k, (c[0] - a[0]) / D, (c[1] - a[1]) / D]; };
  const MS = {}; for (const k in SOORT) { const l = schip.filter(q => q.soort === k); if (!l.length) continue; const m = new THREE.InstancedMesh(SOORT[k].geo(), M, l.length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; groep.add(m); l.forEach((q, i) => { q.m = m; q.i = i; m.setColorAt(i, KL.setScalar(r.tussen(.8, 1.25))); }); MS[k] = m; }
  // bemanning
  const VM = [() => maakMan({ stil: true, hoed: 'slap', kraag: 'geen', mouw: rgb('#b8ab92') }), () => maakMan({ stil: true, hoed: 'muts', kraag: 'geen', last: 'stok' }), () => maakVrouw({ stil: true, muts: 'doek' })], mens = []; for (const q of schip) for (const [j, p] of SOORT[q.soort].man.entries()) { if (!q.pad && r.kans(.22)) continue; mens.push({ q, p, k: q.pad && !j ? 1 : r.kans(.25) ? 2 : r.kans(.5) ? 1 : 0, s: r.tussen(.93, 1.05), h: r.tussen(-.5, .5) }); }
  const MM = VM.map((f, k) => { const l = mens.filter(q => q.k === k), m = figuren(f(), mat, Math.max(1, l.length)); groep.add(m); l.forEach((q, i) => { q.m = m; q.i = i; m.setColorAt(i, KL.set(r.kies(k === 2 ? ['#6b3228', '#36495a', '#5a4a34'] : ['#4b3a26', '#2f3638', '#5b4630', '#39402c', '#6a3a2a'])).multiplyScalar(1.2)); m.geometry.attributes.gang.setXYZ(i, r() * 6, q.q.pad ? 1.7 : 1.1, q.q.pad ? .16 : .03); }); return m; });
  // trossen van de bolder op het schip naar een paal op de kade
  const trossen = [], paal = []; for (const q of schip) { if (q.pad) continue; const S = SOORT[q.soort], c = Math.cos(q.h), s = Math.sin(q.h); let kant = 0; for (const w of [-1, 1]) if (!nat(q.x + c * w * (S.B * q.s + 1.1), q.z - s * w * (S.B * q.s + 1.1))) kant = w; if (!kant) continue; for (const e of [-1, 1]) { const l = S.L * .4 * e * q.s, o = S.L * .56 * e * q.s, u = kant * (S.B * q.s + 1.3), a = [kant * S.B * .72 * q.s, S.b0, l], p = [q.x + c * u + s * o, .5, q.z - s * u + c * o]; if (nat(p[0], p[2])) continue; trossen.push({ q, a, p }); paal.push(p); } if (S.L > 12 && r.kans(.55)) trossen.push({ q, plank: true, a: [kant * S.B * .9 * q.s, S.b0 + .1, -.5], p: [q.x + c * kant * (S.B * q.s + 1.5) + s * -.5, .14, q.z - s * kant * (S.B * q.s + 1.5) + c * -.5] }); }
  const tm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), vlakM({ color: '#ffffff' }), Math.max(1, trossen.length)); tm.frustumCulled = false; tm.castShadow = true; groep.add(tm); trossen.forEach((q, i) => tm.setColorAt(i, KL.set(q.plank ? '#6a5438' : '#4d412c'))); const pm = new THREE.InstancedMesh(new THREE.CylinderGeometry(.13, .15, .75, 7), vlakM({ color: '#4a3826' }), Math.max(1, paal.length)); groep.add(pm); paal.forEach((p, i) => { O.position.set(p[0], .37, p[2]); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); pm.setMatrixAt(i, O.matrix); });
  const punt = (q, p) => Q.set(...p).applyMatrix4(q.mx);
  const beeld=selectie([...Object.values(MS),...MM,tm]);
  for(const [k,m] of Object.entries(MS))m.name='Schip · '+k;
  MM.forEach(m=>m.name='Bemanning');
  return { schip, stap(dt, cam, tij, werk=1, beleg=false, licht=false) {
    const T=U.uT.value,W=U.uWind.value,c=cam.position;
    const romp2=licht?490**2:Infinity, mens2=licht?155**2:320**2;
    beeld.begin();
    for (const q of schip) {
      q.stil=stremming(q,beleg) || werk<=.1;
      q.zichtbaar=q.bemand=false;
      if(q.pad && q.stil)continue;
      if (q.pad) { q.t += q.v * q.z1 * dt * (.55+.45*werk); if (q.t < 3) { q.t = 3; q.z1 = 1; } if (q.t > q.pad.L - 3) { q.t = q.pad.L - 3; q.z1 = -1; } const [x, z, dx, dz] = opPad(q.pad, q.t), o = q.pad.naam==='Diepenring' ? 1.15 : q.soort==='zeil' ? 2.45 : 0, h = Math.atan2(dx * q.z1, dz * q.z1); const X = x - dz * o * q.z1, Z = z + dx * o * q.z1; if (q.h == null) { q.h = h; q.x = X; q.z = Z; } const e = Math.min(1, dt * .8); q.x += (X - q.x) * e; q.z += (Z - q.z) * e; let d = h - q.h; d = Math.atan2(Math.sin(d), Math.cos(d)); q.h += d * Math.min(1, dt * .5); }
      const d2=(q.x-c.x)**2+(q.z-c.z)**2+c.y*c.y;
      if(d2>romp2)continue;
      q.zichtbaar=true;
      q.bemand=!q.stil && d2<mens2;
      q.lijnen=d2<(licht?185**2:390**2);
      const g = q.pad ? 1.4 : 1; O.position.set(q.x, WATER + (q.tij ? tij : 0) + (q.lossing?.stap ?? 0) * .018 + Math.sin(T * .9 + q.ph) * .035 * g, q.z); O.rotation.set(Math.sin(T * .7 + q.ph * 2) * .006 * g, q.h, Math.sin(T * 1.1 + q.ph) * .014 * g * (.5 + W * .5) + (q.soort === 'zeil' ? .05 : 0), 'YXZ'); O.scale.setScalar(q.s); O.updateMatrix(); q.m.setMatrixAt(beeld.plaats(q.m,q.i), O.matrix); (q.mx ??= new THREE.Matrix4()).copy(O.matrix); q.hy = O.position.y; }
    O.rotation.order = 'XYZ'; for (const q of mens) { if (!q.q.bemand) continue; punt(q.q, q.p); O.position.copy(Q); O.rotation.set(0, q.q.h + q.p[3] + q.h, 0); O.scale.setScalar(q.s); O.updateMatrix(); q.m.setMatrixAt(beeld.plaats(q.m,q.i), O.matrix); }
    trossen.forEach((q, i) => { if (!q.q.zichtbaar || !q.q.lijnen) return; punt(q.q, q.a); const [x, y, z] = q.p, L = Math.hypot(x - Q.x, y - Q.y, z - Q.z); O.position.set((x + Q.x) / 2, (y + Q.y) / 2, (z + Q.z) / 2); O.lookAt(x, y, z); O.scale.set(q.plank ? .5 : .045, q.plank ? .06 : .045, L); O.updateMatrix(); tm.setMatrixAt(beeld.plaats(tm,i), O.matrix); });
    beeld.klaar();
  }};
}
