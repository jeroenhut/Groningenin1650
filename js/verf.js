// Alle texturen worden hier geschilderd op canvas: gevels, dakpannen, keien, zandsteen, blad.
import * as THREE from 'three';
import { toeval } from './hulp.js';

const doek = (b, h = b) => { const c = document.createElement('canvas'); c.width = b; c.height = h; return c; };
const ctxVan = c => c.getContext('2d', { willReadFrequently: true });

function plaat(c, { herhaal = false, kleur = true, anis = 8 } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (herhaal) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = kleur ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = anis; return t;
}
// hoogtekaart (grijs) -> normaalkaart
function relief(hc, kracht, schaal = 1, herhaal = true) {
  const b = Math.round(hc.width * schaal), h = Math.round(hc.height * schaal), k = doek(b, h), x = ctxVan(k);
  x.drawImage(hc, 0, 0, b, h); const s = x.getImageData(0, 0, b, h).data, uit = x.createImageData(b, h), d = uit.data;
  for (let j = 0; j < h; j++) { const jo = ((j + h - 1) % h) * b, jn = ((j + 1) % h) * b, jj = j * b;
    for (let i = 0; i < b; i++) { const dx = (s[(jj + ((i + b - 1) % b)) * 4] - s[(jj + ((i + 1) % b)) * 4]) * kracht / 255, dy = (s[(jn + i) * 4] - s[(jo + i) * 4]) * kracht / 255, m = 1 / Math.sqrt(dx * dx + dy * dy + 1), o = (jj + i) * 4;
      d[o] = (dx * m * .5 + .5) * 255; d[o + 1] = (dy * m * .5 + .5) * 255; d[o + 2] = (m * .5 + .5) * 255; d[o + 3] = 255; } }
  x.putImageData(uit, 0, 0); return plaat(k, { herhaal, kleur: false });
}
const hsl = (h, s, l) => `hsl(${h} ${s}% ${l}%)`;
const grijs = g => { g = Math.max(0, Math.min(255, g | 0)); return `rgb(${g},${g},${g})`; };

function vlekken(x, r, bx, by, b, h, n, kleur, max) { for (let i = 0; i < n; i++) { const px = bx + r() * b, py = by + r() * h, s = r.tussen(20, max), g = x.createRadialGradient(px, py, 0, px, py, s); g.addColorStop(0, kleur); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px - s, py - s, s * 2, s * 2); } }

// ---------- losse gevelonderdelen: ramen, luiken, deuren, nissen en siersteen in één plaat ----------
// Vormen volgen de prent "Huizen aan de oostzijde der Groote Markt in 1643": boven glas in lood, onder luiken.
export const DEEL = {}; // naam -> { u0, v0, u1, v1, b, h } met b en h in meters
export const LUIK = ['#6b2a1c', '#2f4a38', '#8a6534', '#3f5560', '#6f5539'], HOUTDEUR = ['#5a4128', '#2f4838', '#64271b', '#38505c'];
export function deelAtlas() {
  const P = 150, B = 2048, cellen = [], cel = (n, b, h, teken, dicht = true) => cellen.push({ n, b, h, teken, dicht, w: Math.round(b * P), k: Math.round(h * P) });
  const LIJST = ['#c9bea4', '#b3a78c', '#dcd6c6'];
  // --- tekenhulp: alles in meters, van linksboven ---
  const glas = (q, x0, y0, b, h, kans = 1, ruit = false) => {
    const { r } = q, nx = Math.max(2, Math.round(b / .115)), ny = Math.max(2, Math.round(h / .15)), dx = b / nx, dy = h / ny; q.R(x0, y0, b, h, '#14181a', 60); q.G(x0, y0, b, h, '#fff');
    if (ruit) { q.x.save(); q.x.beginPath(); q.x.rect(x0 * P, y0 * P, b * P, h * P); q.x.clip(); const s = .1; for (let j = -1; j < h / s + 1; j++) for (let i = -1; i < b / s / 1.4 + 1; i++) { const cx = (x0 + i * s * 1.4 + (j % 2 ? s * .7 : 0)) * P, cy = (y0 + j * s) * P; q.x.fillStyle = hsl(r.tussen(165, 215), r.tussen(6, 20), r.tussen(13, 34) + (r.kans(.1) ? 16 : 0)); q.x.beginPath(); q.x.moveTo(cx, cy - s * P * .92); q.x.lineTo(cx + s * P * .64, cy); q.x.lineTo(cx, cy + s * P * .92); q.x.lineTo(cx - s * P * .64, cy); q.x.fill(); } q.x.restore(); }
    else for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const L = r.tussen(13, 23) + (r.kans(.05) ? 14 : 0) + (j < ny * .4 ? 4 : 0); q.R(x0 + i * dx + .008, y0 + j * dy + .008, dx - .016, dy - .016, hsl(r.tussen(150, 210), r.tussen(3, 11), L), r.tussen(56, 72)); }
    if (kans) { q.E(x0, y0, b, h, '#e08a35'); q.E(x0, y0 + h * .35, b, h * .65, '#ffb655'); for (let i = 1; i < nx; i++) q.E(x0 + i * dx - .008, y0, .016, h, '#6a3a12'); for (let j = 1; j < ny; j++) q.E(x0, y0 + j * dy - .008, b, .016, '#6a3a12'); }
  };
  const planken = (q, x0, y0, b, h, kl, { hg = 120, scharnier = 2, br = .17 } = {}) => {
    q.R(x0, y0, b, h, kl, hg); const n = Math.max(1, Math.round(b / br)); for (let i = 0; i < n; i++) { q.R(x0 + i * b / n, y0, b / n, h, `rgba(${q.r.kans(.5) ? '255,230,190' : '0,0,0'},${q.r.tussen(.02, .13)})`); if (i) q.R(x0 + i * b / n - .007, y0, .014, h, 'rgba(0,0,0,.5)', hg - 40); }
    for (let i = 0; i < b * h * 26; i++) q.R(x0 + q.r() * b * .96, y0 + q.r() * h * .8, .008, q.r.tussen(.08, .35), 'rgba(0,0,0,.16)');
    for (let i = 0; i < scharnier; i++) { const y = y0 + h * (scharnier === 1 ? .5 : .16 + i * .66 / (scharnier - 1)); q.R(x0 + .02, y, b * .82, .045, '#17140f', hg + 45); q.R(x0 + b * .8, y - .02, .06, .085, '#17140f', hg + 45); }
  };
  const luikpaar = (q, x0, y0, b, h, kl) => { for (const i of [0, 1]) { planken(q, x0 + i * b / 2 + .015, y0 + .01, b / 2 - .03, h - .02, kl, { br: .2 }); } q.R(x0 + b / 2 - .012, y0, .024, h, 'rgba(0,0,0,.75)', 60); };
  const kozijn = (q, b, h, kl, dik = .085) => { q.R(0, 0, b, h, kl, 170); q.R(0, 0, b, .03, 'rgba(255,245,215,.35)'); q.R(0, h - .05, b, .05, 'rgba(0,0,0,.25)'); return dik; };
  const kruis = (naam, b, h, lichten, onder, deel = .47, lijst = 0) => cel(naam, b, h, q => { const d = kozijn(q, b, h, LIJST[lijst]), bw = (b - d * (lichten + 1)) / lichten, y1 = h * deel; for (let i = 0; i < lichten; i++) { const x = d + i * (bw + d); glas(q, x, d, bw, y1 - d * 1.4); if (onder == null) glas(q, x, y1 + d * .4, bw, h - y1 - d * 1.4, 1, i % 2 === 0 && lichten > 2); else { q.R(x, y1 + d * .4, bw, h - y1 - d * 1.4, '#120f0b', 60); luikpaar(q, x, y1 + d * .4, bw, h - y1 - d * 1.4, LUIK[onder]); } } });
  LUIK.forEach((_, i) => { kruis('kr2_' + i, 1.35, 2.3, 2, i, .47, i % 3); });
  kruis('kr2g', 1.35, 2.3, 2, null, .46, 2); kruis('kr3_0', 2.3, 2.4, 3, 0); kruis('kr3_1', 2.3, 2.4, 3, 1, .47, 2); kruis('kr3g', 2.3, 2.4, 3, null, .45, 0);
  kruis('kz_0', .78, 2.1, 1, 2); kruis('kz_1', .78, 2.1, 1, 1, .47, 2); kruis('kzg', .78, 2.1, 1, null, .46, 1);
  cel('bl2', 1.35, 1.1, q => { const d = kozijn(q, 1.35, 1.1, LIJST[1]); for (const i of [0, 1]) glas(q, d + i * .6325, d, .55, 1.1 - 2 * d); });
  cel('bl1', .7, .8, q => { kozijn(q, .7, .8, LIJST[2]); glas(q, .08, .08, .54, .64); });
  cel('lint', 3.9, 1.3, q => { kozijn(q, 3.9, 1.3, LIJST[0]); for (let i = 0; i < 6; i++) glas(q, .08 + i * .634, .08, .56, 1.14); });
  cel('hoog', 1.3, 3.4, q => { kozijn(q, 1.3, 3.4, LIJST[2], .07); for (const i of [0, 1]) { glas(q, .07 + i * .605, .07, .545, 1.45); glas(q, .07 + i * .605, 1.6, .545, 1.73); } });
  for (const i of [0, 1, 2, 4]) cel('hat_' + i, .85, 1.25, q => { kozijn(q, .85, 1.25, LIJST[i % 3]); luikpaar(q, .08, .08, .69, 1.09, LUIK[i]); });
  for (const i of [1, 2]) cel('lub_' + i, 1.25, 1.9, q => { kozijn(q, 1.25, 1.9, LIJST[i]); luikpaar(q, .09, .09, 1.07, 1.72, LUIK[i]); });
  cel('kel', 1.3, .62, q => { kozijn(q, 1.3, .62, LIJST[1]); luikpaar(q, .08, .08, .54, .46, LUIK[4]); luikpaar(q, .68, .08, .54, .46, LUIK[4]); });
  HOUTDEUR.forEach((k, i) => { // boogdeur: de boog zelf zit in de muur
    cel('db_' + i, 1.35, 2.9, q => { q.R(0, 0, 1.35, 2.9, LIJST[i % 3], 170); planken(q, .09, .09, 1.17, 2.81, k, { scharnier: 4, br: .2 }); q.R(.09, 1.42, 1.17, .02, 'rgba(0,0,0,.65)', 60); q.R(1.08, 1.75, .07, .1, '#b8964e', 210); q.R(.12, .55, .3, .42, 'rgba(0,0,0,.25)'); });
    cel('dr_' + i, 1.35, 2.9, q => { kozijn(q, 1.35, 2.9, LIJST[(i + 1) % 3]); glas(q, .1, .1, 1.15, .5); q.R(.1, .7, 1.15, 2.2, k, 110); q.R(.1, 1.72, 1.15, .022, 'rgba(0,0,0,.7)', 60); for (const [y, h] of [[.82, .75], [1.86, .85]]) for (const x of [.2, .73]) { q.R(x, y, .42, h, 'rgba(0,0,0,.28)', 90); q.R(x + .035, y + .035, .35, h - .07, k, 125); } q.R(1.1, 1.8, .06, .1, '#b8964e', 210); });
  });
  cel('poort', 2.9, 3.3, q => { q.R(0, 0, 2.9, 3.3, LIJST[1], 160); planken(q, .06, .06, 1.38, 3.24, '#4d3a26', { scharnier: 3 }); planken(q, 1.46, .06, 1.38, 3.24, '#4d3a26', { scharnier: 3 }); q.R(1.62, 1.25, .86, 1.95, 'rgba(0,0,0,.55)', 80); planken(q, 1.65, 1.28, .8, 1.9, '#57422c', { scharnier: 2 }); for (let i = 0; i < 5; i++) for (const x of [.2, .75, 1.65, 2.3]) q.R(x, .4 + i * .62, .04, .04, '#15120f', 200); });
  const waar = ['#c9a25a', '#8f3b22', '#d8cba6', '#6f7a3a', '#5a7480', '#b8862e'];
  for (let i = 0; i < 3; i++) cel('win_' + i, 2.5, 2.15, q => { kozijn(q, 2.5, 2.15, LIJST[i]); for (const c of [0, 1, 2]) glas(q, .09 + c * .8, .09, .72, .62); for (const c of [0, 1, 2]) { q.R(.09 + c * .8, .8, .72, 1.26, '#1c1610', 70); q.E(.09 + c * .8, .8, .72, 1.26, '#c87a2c'); } // opengeslagen winkelraam met waar
    for (const [y, n] of [[1.22, 7], [1.7, 7]]) { q.R(.09, y, 2.32, .05, '#7a5f3e', 170); for (let j = 0; j < n * 3; j++) { const w = q.r.tussen(.07, .13), h = q.r.tussen(.1, .3); q.R(.12 + j * .11, y - h, w * .8, h, hsl(...[[32, 45, 46], [14, 48, 34], [42, 40, 68], [70, 30, 36], [200, 16, 42]][(j + i * 2) % 5]), 140); } } q.R(.09, 1.98, 2.32, .1, '#6a5236', 170); });
  // aparte luiken die openstaan, vensterbogen, ankers en stenen
  LUIK.forEach((k, i) => cel('blad_' + i, .62, 1.25, q => { planken(q, 0, 0, .62, 1.25, k, { hg: 150 }); q.R(0, 0, .62, .03, 'rgba(0,0,0,.4)'); q.R(0, 1.22, .62, .03, 'rgba(0,0,0,.4)'); }));
  cel('boog', 1.9, .62, q => { const x = q.x, n = 11; for (let i = 0; i < n; i++) { const a = Math.PI * (1.17 + .66 * i / n), c = Math.PI * (1.17 + .66 * (i + 1) / n), z = i === 0 || i === n - 1 || i === 5, R1 = 1.72, R0 = 1.42, m = .95, yy = 1.76; for (const [d, kl] of [[x, z ? '#cbbb94' : hsl(14, 40, q.r.tussen(27, 36))], [q.y, grijs(z ? 200 : 165)]]) { d.fillStyle = kl; d.beginPath(); for (const [t, R] of [[a + .008, R0], [a + .008, R1], [c - .008, R1], [c - .008, R0]]) d.lineTo((m + Math.cos(t) * R * .83) * P, (yy + Math.sin(t) * R) * P); d.fill(); } } }, false);
  const ijzer = (q, d, pad) => { for (const [x, k, w] of [[q.x, '#15130f', d], [q.y, grijs(215), d]]) { x.strokeStyle = k; x.lineWidth = w * P; x.lineCap = 'round'; x.beginPath(); pad(x); x.stroke(); } };
  cel('ankerS', .42, .95, q => ijzer(q, .05, x => { x.moveTo(.33 * P, .16 * P); x.bezierCurveTo(.2 * P, -.02 * P, -.02 * P, .2 * P, .21 * P, .47 * P); x.bezierCurveTo(.44 * P, .74 * P, .22 * P, .97 * P, .09 * P, .8 * P); }), false);
  cel('ankerL', .5, 1, q => ijzer(q, .045, x => { x.moveTo(.25 * P, .97 * P); x.lineTo(.25 * P, .06 * P); for (const s of [-1, 1]) { x.moveTo(.25 * P, .5 * P); x.bezierCurveTo((.25 + s * .02) * P, .28 * P, (.25 + s * .2) * P, .34 * P, (.25 + s * .2) * P, .16 * P); x.moveTo(.25 * P, .66 * P); x.quadraticCurveTo((.25 + s * .16) * P, .66 * P, (.25 + s * .15) * P, .54 * P); } }), false);
  cel('ankerI', .2, .85, q => ijzer(q, .055, x => { x.moveTo(.1 * P, .05 * P); x.lineTo(.1 * P, .8 * P); x.moveTo(.03 * P, .06 * P); x.lineTo(.17 * P, .06 * P); }), false);
  const steenKl = '#c2b699'; for (const j of [1561, 1598, 1607, 1613, 1621, 1626, 1634, 1635, 1641]) cel('j' + j, .95, .46, q => { q.R(0, 0, .95, .46, steenKl, 170); q.R(.04, .04, .87, .38, 'rgba(60,45,25,.3)', 130); for (const [x, k, dx] of [[q.x, '#efe3c2', 1.5], [q.x, '#3a2c1a', 0], [q.y, grijs(220), 0]]) { x.fillStyle = k; x.font = `600 ${.3 * P}px Georgia,serif`; x.textAlign = 'center'; x.fillText(String(j), .475 * P + dx, .33 * P + dx); } });
  cel('schelp', 1.5, .8, q => { for (const [x, a, z] of [[q.x, steenKl, '#6a5a3c'], [q.y, grijs(190), grijs(70)]]) { x.fillStyle = a; x.beginPath(); x.moveTo(0, .8 * P); x.arc(.75 * P, .8 * P, .75 * P, Math.PI, 0); x.fill(); x.fillStyle = z; for (let i = 0; i < 9; i++) { const t = Math.PI * (1 + (i + .5) / 9); x.save(); x.translate(.75 * P, .78 * P); x.rotate(t); x.beginPath(); x.ellipse(.42 * P, 0, .2 * P, .038 * P, 0, 0, 7); x.fill(); x.restore(); } x.fillStyle = a; x.beginPath(); x.arc(.75 * P, .8 * P, .16 * P, Math.PI, 0); x.fill(); } }, false);
  cel('wapen', 1.5, 1.7, q => { for (const [x, a, k] of [[q.x, steenKl, 0], [q.y, grijs(200), 1]]) { x.fillStyle = a; x.beginPath(); x.ellipse(.75 * P, .9 * P, .72 * P, .76 * P, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(.4 * P, .3 * P); x.lineTo(.5 * P, .02 * P); x.lineTo(.62 * P, .18 * P); x.lineTo(.75 * P, 0); x.lineTo(.88 * P, .18 * P); x.lineTo(P, .02 * P); x.lineTo(1.1 * P, .3 * P); x.fill(); const pad = () => { x.beginPath(); x.moveTo(.4 * P, .45 * P); x.lineTo(1.1 * P, .45 * P); x.lineTo(1.1 * P, .95 * P); x.quadraticCurveTo(1.1 * P, 1.3 * P, .75 * P, 1.48 * P); x.quadraticCurveTo(.4 * P, 1.3 * P, .4 * P, .95 * P); x.closePath(); }; pad(); x.fillStyle = k ? grijs(230) : '#e8dfc4'; x.fill(); x.save(); pad(); x.clip(); if (!k) { x.fillStyle = '#2f6a3c'; x.fillRect(0, .82 * P, 2 * P, .22 * P); x.fillStyle = '#1c1a17'; x.beginPath(); x.ellipse(.75 * P, .7 * P, .09 * P, .16 * P, 0, 0, 7); x.fill(); } x.restore(); } }, false);
  cel('tand', 2, .3, q => { q.R(0, 0, 2, .3, '#9a8a66', 150); q.R(0, 0, 2, .08, '#c9ba92', 200); for (let i = 0; i < 10; i++) { q.R(i * .2 + .02, .1, .11, .13, '#c4b48e', 215); q.R(i * .2 + .13, .1, .09, .15, 'rgba(20,12,5,.7)', 60); } q.R(0, .25, 2, .05, 'rgba(0,0,0,.35)', 90); });
  cel('oog', 1, 1, q => { q.R(0, 0, 1, 1, steenKl, 180); glas(q, .14, .14, .72, .72, 1, true); });
  cel('balus', 2.4, 1.2, q => { for (const [x, a] of [[q.x, '#a89878'], [q.y, grijs(180)]]) { x.fillStyle = a; x.fillRect(0, 0, 2.4 * P, 1.2 * P); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 3; i++) for (const s of [0, 1]) { const m = (.4 + i * .8) * P, y = .6 * P; x.beginPath(); x.arc(m, y, .3 * P, s * Math.PI - 1.2, s * Math.PI + 1.2); x.arc(m + (s ? .14 : -.14) * P * -1, y, .17 * P, s * Math.PI + 1.2, s * Math.PI - 1.2, true); x.fill(); } x.globalCompositeOperation = 'source-over'; } q.R(0, 0, 2.4, .12, '#c0b08c', 220); q.R(0, 1.08, 2.4, .12, '#c0b08c', 210); }, false);
  // kerkramen en toren-traceringen
  const maas = (q, b, h, n, kl, top, gl) => { if (gl) glas(q, 0, 0, b, h, 1, true); for (const [x, k] of [[q.x, kl], [q.y, grijs(205)]]) { x.strokeStyle = k; x.lineWidth = .13 * P; const w = b / n; for (let i = 1; i < n; i++) { x.beginPath(); x.moveTo(i * w * P, h * P); x.lineTo(i * w * P, top * P); x.stroke(); } for (let i = 0; i < n; i++) { x.beginPath(); x.moveTo(i * w * P, (top + w * .7) * P); x.quadraticCurveTo(i * w * P, (top + w * .15) * P, (i + .5) * w * P, (top - w * .2) * P); x.quadraticCurveTo((i + 1) * w * P, (top + w * .15) * P, (i + 1) * w * P, (top + w * .7) * P); x.stroke(); } x.lineWidth = .1 * P; const R = b * .2; x.beginPath(); x.arc(b / 2 * P, (top - w * .3 - R) * P, R * P, 0, 7); x.stroke(); for (const s of n > 2 ? [-1, 1] : []) { x.beginPath(); x.arc((b / 2 + s * b * .27) * P, (top - w * .12 - R * .5) * P, R * .6 * P, 0, 7); x.stroke(); } } if (gl) for (let y = top + 1; y < h; y += 1.1) q.R(0, y, b, .035, '#0d0c0a', 120); };
  cel('got', 2.6, 7.6, q => maas(q, 2.6, 7.6, 3, '#a99a7c', 2.3, true)); cel('got2', 1.7, 3.2, q => maas(q, 1.7, 3.2, 2, '#a99a7c', 1.35, true));
  cel('trac', 2, 9, q => { q.R(0, 0, 2, 9, '#676052', 90); for (let j = 0; j < 22; j++) q.R(0, j * .41, 2, .02, 'rgba(20,15,8,.35)', 74); q.R(0, 0, .5, 9, 'rgba(15,10,5,.4)'); maas(q, 2, 9, 2, '#8c8472', 2.1, false); });

  // --- plaatsen, van hoog naar laag ---
  cellen.sort((a, b) => b.k - a.k); let px = 6, py = 6, rij = 0; for (const c of cellen) { if (px + c.w + 6 > B) { px = 6; py += rij + 12; rij = 0; } c.x = px; c.y = py; px += c.w + 12; rij = Math.max(rij, c.k); } const H = Math.ceil((py + rij + 8) / 64) * 64;
  const K = doek(B, H), HK = doek(B, H), EK = doek(B / 2, H / 2), GK = doek(B / 2, H / 2), x = ctxVan(K), y = ctxVan(HK), e = ctxVan(EK), g = ctxVan(GK); e.fillStyle = g.fillStyle = '#000'; e.fillRect(0, 0, B, H); g.fillRect(0, 0, B, H); y.fillStyle = grijs(128); y.fillRect(0, 0, B, H);
  cellen.forEach((c, i) => {
    const r = toeval(1650 + i * 31); for (const q of [x, y]) { q.save(); q.translate(c.x, c.y); q.beginPath(); q.rect(0, 0, c.w, c.k); q.clip(); } for (const q of [e, g]) { q.save(); q.scale(.5, .5); q.translate(c.x, c.y); }
    const vul = (d, a, b2, w, h, k) => { d.fillStyle = k; d.fillRect(a * P, b2 * P, w * P, h * P); };
    c.teken({ x, y, r, R: (a, b2, w, h, k, hg) => { if (k) vul(x, a, b2, w, h, k); if (hg != null) vul(y, a, b2, w, h, grijs(hg)); }, E: (a, b2, w, h, k) => vul(e, a, b2, w, h, k), G: (a, b2, w, h, k) => vul(g, a, b2, w, h, k) });
    if (c.dicht) { for (let j = 0; j < c.w * c.k / 700; j++) vul(x, r() * c.b, r() * c.h, .01, r.tussen(.03, .3), `rgba(${r.kans(.7) ? '20,14,8' : '255,240,210'},.09)`); }
    for (const q of [x, y, e, g]) q.restore();
    if (c.dicht) for (const q of [K, HK]) { const d = ctxVan(q); d.drawImage(q, c.x, c.y, 1, c.k, c.x - 5, c.y, 5, c.k); d.drawImage(q, c.x + c.w - 1, c.y, 1, c.k, c.x + c.w, c.y, 5, c.k); d.drawImage(q, c.x - 5, c.y, c.w + 10, 1, c.x - 5, c.y - 5, c.w + 10, 5); d.drawImage(q, c.x - 5, c.y + c.k - 1, c.w + 10, 1, c.x - 5, c.y + c.k, c.w + 10, 5); }
    DEEL[c.n] = { u0: (c.x + .5) / B, u1: (c.x + c.w - .5) / B, v0: 1 - (c.y + c.k - .5) / H, v1: 1 - (c.y + .5) / H, b: c.b, h: c.h };
  });
  return { kleur: plaat(K), relief: relief(HK, 2.6, .5, false), gloed: plaat(EK), glas: plaat(GK, { kleur: false }) };
}

// Baksteen zonder eigen kleur: elk huis kleurt hem zelf. Eén tegel is 2 bij 2 meter, voegen zijn het lichtst.
export function baksteen() {
  const r = toeval(5), N = 1024, K = doek(N), HK = doek(N), x = ctxVan(K), y = ctxVan(HK), lagen = 30, lh = N / lagen, kop = N / 16; x.fillStyle = '#efe9de'; x.fillRect(0, 0, N, N); y.fillStyle = grijs(88); y.fillRect(0, 0, N, N); vlekken(x, r, 0, 0, N, N, 40, 'rgba(120,100,70,.35)', 90);
  for (let j = 0; j < lagen; j++) { const koppen = j % 2, n = koppen ? 16 : 8, b = N / n, o = koppen ? kop / 2 : 0; // staand verband: lagen strekken en koppen
    for (let i = -1; i <= n; i++) { const L = r.tussen(63, 80) + (r.kans(.09) ? -17 : 0) + (r.kans(.05) ? 9 : 0), px = i * b + o + r.tussen(1.6, 2.8), py = j * lh + r.tussen(1.8, 3), w = b - r.tussen(3.6, 5), h = lh - r.tussen(4, 5.4); const kl = hsl(20 + r.tussen(-14, 16), r.tussen(2, 14), L); for (const d of [0]) { x.fillStyle = kl; x.fillRect(px + d, py, w, h); x.fillStyle = 'rgba(0,0,0,.1)'; x.fillRect(px + d, py + h - 2, w, 2); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(px + d, py, w, 1.5); y.fillStyle = grijs(150 + r.tussen(-16, 14)); y.fillRect(px + d, py, w, h); } } }
  // doorlopend over de rand: de eerste en laatste kolom zijn gelijk door dezelfde maat, kleine sprongen vallen weg in het verband
  for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(${r.kans(.6) ? '30,18,10' : '255,240,220'},${r.tussen(.04, .14)})`; x.fillRect(r() * N, r() * N, r.tussen(1, 6), r.tussen(1, 4)); }
  return { kleur: plaat(K, { herhaal: true, anis: 12 }), relief: relief(HK, 2.2) };
}
// Bentheimer zandsteen in blokken. Eén tegel is 6 bij 6 meter.
export function zandsteen() {
  const r = toeval(155), N = 1024, K = doek(N), HK = doek(N), x = ctxVan(K), y = ctxVan(HK), rijen = 14, h = N / rijen; x.fillStyle = '#8a8272'; x.fillRect(0, 0, N, N); y.fillStyle = grijs(90); y.fillRect(0, 0, N, N);
  for (let j = 0; j < rijen; j++) { let p = -r.tussen(0, 90); while (p < N) { const w = r.tussen(90, 190), L = r.tussen(68, 80) + (r.kans(.1) ? -7 : 0); x.fillStyle = hsl(r.tussen(34, 46), r.tussen(4, 13), L); x.fillRect(p + 1.2, j * h + 1.2, w - 2.4, h - 2.4); y.fillStyle = grijs(150 + r.tussen(-14, 14)); y.fillRect(p + 1.2, j * h + 1.2, w - 2.4, h - 2.4); p += w; } }
  vlekken(x, r, 0, 0, N, N, 30, 'rgba(30,26,22,.12)', 170); vlekken(x, r, 0, 0, N, N, 14, 'rgba(225,200,150,.1)', 140); for (let i = 0; i < 260; i++) { const g = r() * N, t = r() * N; x.fillStyle = 'rgba(20,18,16,.09)'; x.fillRect(g, t, r.tussen(3, 12), r.tussen(40, 260)); }
  return { kleur: plaat(K, { herhaal: true, anis: 12 }), relief: relief(HK, 2.4) };
}

export function dakpan(lei) {
  const r = toeval(lei ? 9 : 8), N = 512, K = doek(N), HK = doek(N), x = ctxVan(K), y = ctxVan(HK), kol = lei ? 12 : 10, rij = lei ? 14 : 8, b = N / kol, h = N / rij;
  for (let j = 0; j < rij; j++) for (let i = -1; i <= kol; i++) {
    const ox = i * b + (lei && j % 2 ? b / 2 : 0), oy = j * h, L = (lei ? 31 : 41) + r.tussen(-6, 6) + (r.kans(.1) ? -9 : 0), kl = lei ? hsl(205 + r.tussen(-12, 12), 13, L) : hsl(14 + r.tussen(-5, 9), 35 + r.tussen(-12, 6), L);
    if (lei) { x.fillStyle = kl; x.fillRect(ox + 1, oy, b - 2, h); x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(ox, oy + h - 3, b, 3); const g = y.createLinearGradient(0, oy, 0, oy + h); g.addColorStop(0, '#606060'); g.addColorStop(1, '#b0b0b0'); y.fillStyle = g; y.fillRect(ox + 1, oy, b - 2, h); }
    else { x.fillStyle = kl; x.fillRect(ox, oy, b + 1, h); const g = x.createLinearGradient(ox, 0, ox + b, 0); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(.25, 'rgba(0,0,0,0)'); g.addColorStop(.5, 'rgba(255,190,140,.16)'); g.addColorStop(.85, 'rgba(0,0,0,.12)'); g.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = g; x.fillRect(ox, oy, b, h); x.fillStyle = 'rgba(20,6,0,.45)'; x.fillRect(ox, oy + h - 6, b, 6);
      const q = y.createLinearGradient(ox, 0, ox + b, 0); q.addColorStop(0, '#303030'); q.addColorStop(.5, '#d8d8d8'); q.addColorStop(1, '#303030'); y.fillStyle = q; y.fillRect(ox, oy, b, h); y.fillStyle = 'rgba(0,0,0,.4)'; y.fillRect(ox, oy + h - 6, b, 6); }
  }
  vlekken(x, r, 0, 0, N, N, 16, lei ? 'rgba(120,140,110,.16)' : 'rgba(60,70,30,.24)', 80); vlekken(x, r, 0, 0, N, N, 14, 'rgba(20,12,8,.24)', 70);
  return { kleur: plaat(K, { herhaal: true }), relief: relief(HK, 2.6) };
}

export function keien() {
  const r = toeval(3), N = 1024, K = doek(N), HK = doek(N), x = ctxVan(K), y = ctxVan(HK); x.fillStyle = '#4d4232'; x.fillRect(0, 0, N, N); y.fillStyle = '#202020'; y.fillRect(0, 0, N, N);
  const cel = 32, n = N / cel;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const cx = (i + .5 + (j % 2) * .5 + r.tussen(-.14, .14)) * cel, cy = (j + .5 + r.tussen(-.13, .13)) * cel, a = cel * r.tussen(.42, .6), b = cel * r.tussen(.36, .48), h = r() * 3, L = r.tussen(38, 54), hu = r.kies([32, 36, 28, 42, 20, 205]), st = r.tussen(140, 225);
    for (const dx of [0, -N, N]) for (const dy of [0, -N, N]) { const px = cx + dx, py = cy + dy; if (px < -cel || py < -cel || px > N + cel || py > N + cel) continue;
      x.fillStyle = hsl(hu, hu > 100 ? 4 : 9, L); x.beginPath(); x.ellipse(px, py, a, b, h, 0, 7); x.fill(); const g = x.createRadialGradient(px - 3, py - 4, 1, px, py, a); g.addColorStop(0, 'rgba(255,240,215,.2)'); g.addColorStop(.7, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,12,4,.34)'); x.fillStyle = g; x.fill();
      const q = y.createRadialGradient(px, py, 0, px, py, Math.max(a, b)); q.addColorStop(0, grijs(st)); q.addColorStop(.55, grijs(st * .9)); q.addColorStop(1, '#262626'); y.fillStyle = q; y.beginPath(); y.ellipse(px, py, a, b, h, 0, 7); y.fill(); }
  }
  vlekken(x, r, 0, 0, N, N, 60, 'rgba(74,56,32,.4)', 120);
  return { kleur: plaat(K, { herhaal: true, anis: 16 }), relief: relief(HK, 2.6, .5) };
}
export function grond(gras) {
  const r = toeval(gras ? 21 : 22), N = 512, K = doek(N), x = ctxVan(K); x.fillStyle = gras ? '#5d6130' : '#6d5a3e'; x.fillRect(0, 0, N, N);
  for (let i = 0; i < (gras ? 15000 : 6000); i++) { const px = r() * N, py = r() * N; if (gras) { x.strokeStyle = hsl(r.tussen(48, 88), r.tussen(24, 42), r.tussen(20, 42)); x.beginPath(); x.moveTo(px, py); x.lineTo(px + r.tussen(-4, 4), py - r.tussen(3, 11)); x.stroke(); } else { x.fillStyle = hsl(r.tussen(26, 40), 26, r.tussen(22, 46)); x.globalAlpha = .5; x.fillRect(px, py, r.tussen(1, 4), r.tussen(1, 3)); x.globalAlpha = 1; } }
  if (gras) for (let i = 0; i < 260; i++) { x.fillStyle = hsl(r.tussen(22, 44), 62, r.tussen(34, 52)); x.beginPath(); x.ellipse(r() * N, r() * N, 4, 2.4, r() * 6, 0, 7); x.fill(); }
  else for (let i = 0; i < 700; i++) { x.strokeStyle = 'rgba(196,164,92,.5)'; const a = r() * 6.3, px = r() * N, py = r() * N; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * 10, py + Math.sin(a) * 10); x.stroke(); }
  return plaat(K, { herhaal: true });
}
export function korrel() { const r = toeval(4), K = doek(256), x = ctxVan(K); x.fillStyle = '#e4e4e4'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${r.kans(.7) ? '40,34,28' : '255,255,255'},${r.tussen(.04, .16)})`; x.fillRect(r() * 256, r() * 256, r.tussen(1, 2), r.tussen(14, 90)); } return plaat(K, { herhaal: true }); }

export function blad() { const r = toeval(12), K = doek(256), x = ctxVan(K); for (let i = 0; i < 210; i++) { const a = r() * 6.3, d = Math.sqrt(r()) * 108; x.save(); x.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); x.rotate(r() * 6.3); const L = r.tussen(58, 96); x.fillStyle = hsl(40, 8, L); x.beginPath(); x.ellipse(0, 0, 11, 6.5, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.moveTo(-10, 0); x.lineTo(10, 0); x.stroke(); x.restore(); } return plaat(K); }
export function rook() { const K = doek(128), x = ctxVan(K), r = toeval(2); for (let i = 0; i < 26; i++) { const a = r() * 6.3, d = r() * 30, px = 64 + Math.cos(a) * d, py = 64 + Math.sin(a) * d, g = x.createRadialGradient(px, py, 0, px, py, 32); g.addColorStop(0, 'rgba(255,255,255,.13)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } return plaat(K); }
export function borden() { // uithangborden: 16 tekens
  const K = doek(2048, 128), x = ctxVan(K), g = ['#1f3b3a', '#6b1f16', '#23405a', '#7a5a1c', '#2e4a2c', '#3a2a20', '#7a2a1a', '#1d2f45', '#5a1c16', '#26282a', '#2a3a2c', '#3a2f26', '#5a3c1c', '#24344a', '#1f4038', '#4a1f2a'];
  g.forEach((k, i) => { const o = i * 128; x.fillStyle = k; x.fillRect(o, 0, 128, 128); x.strokeStyle = x.fillStyle = '#d9b04e'; x.lineWidth = 6; x.strokeRect(o + 7, 7, 114, 114); x.save(); x.translate(o + 64, 64); x.lineWidth = 5; x.beginPath();
    if (i === 0) { x.moveTo(-34, 14); x.quadraticCurveTo(0, 40, 34, 14); x.closePath(); x.fill(); x.beginPath(); x.moveTo(0, 12); x.lineTo(0, -36); x.lineTo(26, 4); x.closePath(); x.fill(); }
    else if (i === 1) { x.ellipse(-6, 0, 28, 14, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(18, 0); x.lineTo(38, -14); x.lineTo(38, 14); x.closePath(); x.fill(); }
    else if (i === 2) { x.arc(-20, 0, 13, 0, 7); x.stroke(); x.fillRect(-8, -4, 42, 8); x.fillRect(20, 0, 6, 16); x.fillRect(30, 0, 6, 14); }
    else if (i === 3) { x.moveTo(-32, 22); x.lineTo(-36, -18); x.lineTo(-16, 0); x.lineTo(0, -28); x.lineTo(16, 0); x.lineTo(36, -18); x.lineTo(32, 22); x.closePath(); x.fill(); }
    else if (i === 4) { x.ellipse(0, 6, 18, 24, 0, 0, 7); x.fill(); x.beginPath(); x.arc(-24, -22, 16, 0, 1.8); x.stroke(); x.beginPath(); x.arc(24, -22, 16, 1.3, 3.1); x.stroke(); }
    else if (i === 5) { x.moveTo(-14, -34); x.lineTo(10, -34); x.lineTo(10, 8); x.lineTo(34, 18); x.lineTo(34, 30); x.lineTo(-14, 30); x.closePath(); x.fill(); }
    else if (i === 6) { x.moveTo(-28, 22); x.quadraticCurveTo(-16, 8, -16, -10); x.quadraticCurveTo(-14, -32, 0, -32); x.quadraticCurveTo(14, -32, 16, -10); x.quadraticCurveTo(16, 8, 28, 22); x.closePath(); x.fill(); x.beginPath(); x.arc(0, 28, 7, 0, 7); x.fill(); }
    else if (i === 7) { x.lineWidth = 9; x.arc(-14, -4, 16, .3, 5.2); x.stroke(); x.beginPath(); x.arc(14, -4, 16, 4.2, 9.1); x.stroke(); x.beginPath(); x.moveTo(-18, 26); x.lineTo(16, -2); x.moveTo(18, 26); x.lineTo(-16, -2); x.stroke(); } // krakeling
    else if (i === 8) { x.ellipse(-2, 0, 30, 15, 0, 0, 7); x.fill(); x.fillRect(-26, 8, 8, 24); x.fillRect(-10, 8, 8, 24); x.fillRect(10, 8, 8, 24); x.fillRect(20, 4, 8, 28); x.beginPath(); x.arc(32, -12, 11, 0, 7); x.fill(); x.beginPath(); x.arc(32, -28, 9, .4, 2.7); x.stroke(); } // os
    else if (i === 9) { x.lineWidth = 13; x.arc(0, -4, 24, 2.5, 7); x.stroke(); } // hoefijzer
    else if (i === 10) { x.fillRect(-34, -22, 32, 44); x.fillRect(2, -22, 32, 44); x.fillStyle = k; for (let q = 0; q < 4; q++) { x.fillRect(-28, -14 + q * 9, 20, 3); x.fillRect(8, -14 + q * 9, 20, 3); } } // boek
    else if (i === 11) { x.ellipse(0, 18, 38, 9, 0, 0, 7); x.fill(); x.fillRect(-18, -24, 36, 42); x.fillStyle = k; x.fillRect(-18, 4, 36, 6); } // hoed
    else if (i === 12) { x.moveTo(-18, -32); x.quadraticCurveTo(-32, 0, -18, 32); x.lineTo(18, 32); x.quadraticCurveTo(32, 0, 18, -32); x.closePath(); x.fill(); x.fillStyle = k; x.fillRect(-32, -18, 64, 4); x.fillRect(-32, 14, 64, 4); } // vat
    else if (i === 13) { x.lineWidth = 7; x.moveTo(-26, -32); x.lineTo(12, 14); x.moveTo(26, -32); x.lineTo(-12, 14); x.stroke(); x.beginPath(); x.arc(-16, 24, 10, 0, 7); x.stroke(); x.beginPath(); x.arc(16, 24, 10, 0, 7); x.stroke(); } // schaar
    else if (i === 14) { x.moveTo(-26, -10); x.lineTo(26, -10); x.lineTo(16, 26); x.lineTo(-16, 26); x.closePath(); x.fill(); x.fillRect(-22, 26, 44, 7); x.lineWidth = 8; x.beginPath(); x.moveTo(4, -10); x.lineTo(22, -36); x.stroke(); } // vijzel
    else { x.fillRect(-32, -24, 64, 14); x.fillRect(-32, -5, 64, 14); x.fillRect(-32, 14, 64, 14); } // rollen laken
    x.restore(); });
  return plaat(K);
}
