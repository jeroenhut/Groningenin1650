// Het gebied tussen het Boterdiep en de Turfsingel, met de hand overgenomen van Haubois (2376_064).
// stad.py volgde hier deels straten van nu. Maten: E en N in meters van de kaartijking, omgerekend met EN.
import { kader } from './hulp.js';
const EN = (E, N) => [E - 395, 385 - N], lijst = s => s.trim().split(/\s+/).map(q => q.split(',').map(Number)), naar = l => l.map(q => EN(...q));
// front van a naar b; v loopt links van die richting op de kaart het erf in
export const front = (a, b) => { const p = EN(...a), q = EN(...b), dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz); return [kader(p[0], p[1], dx / L, dz / L, dz / L, -dx / L), L]; };

// ---------- blokken: hoekpunten en wat er langs de zijde vanaf dat punt staat (g = gevels, x = niets) ----------
const BLOK = [
  ['NS', 'stad', '231,774g 182,847g 238,887g 262,856g 276,840g 294,815g 275,793g', {}], // westkant van de Steen Marct
  ['NH', 'voor', '60,1134x 56,1147x 80,1144x 89,1191x 134,1209x 159,1166x 146,1116x 330,1028x 312,1023g 200,973g 138,1045x 146,1051x 146,1056x 141,1057x 132,1052g 69,1124x 77,1129x 76,1135x 72,1136x', {}], // boven de Haver straat
  ['NG', 'voor', '239,936x 268,950x 303,985x 300,995g 215,957g', {}], // tussen Haver straat en Galge wegh
  ['NO', 'tuin', '247,926x 264,934x 366,984x 424,930x 428,902x 402,884x 366,863g 319,836g 302,857g', { hand: true }], // boomgaard tot aan de Taarmenners
  ['NT', 'tuin', '324,826g 351,806x 441,774x 452,785x 466,826x 437,850x 428,880x 405,867x 372,849g 335,832x', { hand: true }], // siertuinen aan het diep
  ['NB', 'bleek', '432,906x 496,936x 399,991x 372,987x 430,934x', { hand: true }],
  ['NR', 'bleek', '440,898x 436,880x 442,852x 472,826x 455,782x 455,769x 506,741x 568,722x 629,777x 648,806x 668,822x 655,834x 650,829x 592,872x 549,898x 502,928x', { hand: true }], // Bleekers rij
  ['NL', 'leer', '577,719x 632,773x 700,682x 648,640x 627,657x 590,703x', { hand: true }], // De leer bereijderijen
];
const STRATEN = [
  { oud: 'Taarmenners', nu: 'Bloemstraat', p: '300,820 327,829 368,856 404,876 434,900 500,934', b: 6 },
  { oud: 'Steen Merct', nu: 'Steenmarkt', p: '243,896 252,881 268,859 288,838 310,808', b: 9 },
  { oud: 'Steen Merct', nu: 'Steenmarkt', p: '268,859 289,863 311,836 340,805', b: 8 },
  { oud: 'Het Boter Diep', nu: 'Boterdiep oostzijde', p: '289,863 278,879 205,962 136,1042', b: 5 },
  { oud: 'Haver straet', nu: '', p: '207,962 262,986 318,1011 338,1018', b: 7 },
  { oud: 'Galge wegh', nu: '', p: '241,929 264,942 365,990 398,1000', b: 5 },
];
export const STEENMARKT = naar(lijst('240,884 262,856 276,840 294,815 276,793 328,801 352,804 323,826 319,835 302,857 284,881 281,868 265,863'));

// open gras binnen de Ebbinge- en Sint-Walburgsdwinger en bij het eind van de Galge wegh
export const WEIDE = ['343,1020 365,1071 411,1083 425,1034 400,996 372,990 350,1004', '594,873 618,930 671,940 676,895 654,842 650,832'].map(t => naar(lijst(t)));
export const PLEKN = { steen: EN(290, 830), looi: EN(632, 710), tuin: EN(407, 815), gaard: EN(345, 925), taar: EN(390, 868), galge: EN(300, 960), haver: EN(262, 986) };

// ---------- grote patch op de gegenereerde kaart ----------
export function herstel(S) {
  S.blokken = S.blokken.filter(b => b.id !== 'N3');
  const n2 = S.blokken.find(b => b.id === 'N2');
  { // N2 begint voortaan oostelijk van de leerbereiders
    const p = n2.p, e = n2.e, dicht = (E, N) => { const q = EN(E, N); let m = 0; p.forEach((c, i) => { if (Math.hypot(c[0] - q[0], c[1] - q[1]) < Math.hypot(p[m][0] - q[0], p[m][1] - q[1])) m = i; }); return m; };
    const a = dicht(644, 836), b = dicht(712, 696), P = [], T = []; for (let i = a; ; i = (i + 1) % p.length) { P.push(p[i]); T.push(i === b ? 'x' : e[i]); if (i === b) break; }
    for (const q of [[704, 687], [639, 772], [655, 801], [675, 817]]) { P.push(EN(...q)); T.push('x'); } P.splice(0, 1, EN(662, 832)); n2.p = P; n2.e = T;
  }
  for (const [id, s, t, o] of BLOK) { const r = t.split(' '); S.blokken.push({ id, s, c: 0, p: r.map(q => EN(...q.slice(0, -1).split(',').map(Number))), e: r.map(q => q.at(-1)), dicht: true, ...o }); }
  S.straten = S.straten.filter(s => !/Scholtenstraat|Bloemstraat/.test(s.nu));
  for (const s of S.straten) { if (s.nu === 'Wipstraat') s.oud = 'Koren straet'; else if (s.nu === 'Korenstraat') s.oud = 'Haver straet'; else if (s.nu === 'Pijpstraat') s.oud = 'Pijp straet'; }
  for (const s of STRATEN) S.straten.push({ ...s, p: naar(lijst(s.p)) });
  S.wijk.leer = S.wijk.leer.filter(q => Math.hypot(q[0] - 234, q[1] + 332) > 60);
}

// ---------- losse huizen: blok, hoek a, hoek b van het front, diepte, dwars (nok langs de straat) ----------
export const LOS = [
  ['NO', 393, 889, 403, 895, 7, 1], ['NO', 375, 868, 384, 873, 11, 0], ['NO', 366, 974, 372, 967, -6, 1],
  ['NT', 378, 853, 386, 856, -8, 1], ['NT', 412, 868, 421, 873, -8, 1], ['NT', 366, 802, 372, 800, 9, 0], ['NT', 386, 836, 391, 840, 5, 1], ['NT', 430, 779, 438, 776, 9, 0],
  ['NB', 466, 924, 472, 927, 5, 1], ['NR', 456, 896, 462, 899, -5, 1],
  ['NR', 480, 756, 501, 748, 8, 1], ['NR', 531, 735, 538, 732, 15, 0], ['NR', 554, 748, 562, 752, 7, 1], ['NR', 617, 794, 630, 786, 8, 1], ['NR', 640, 784, 645, 789, 6, 0],
  ['NL', 582, 714, 588, 706, 5, 1], ['NL', 594, 698, 602, 689, 5, 1], ['NL', 608, 681, 613, 675, 6, 0], ['NL', 615, 673, 621, 666, 5, 1], ['NL', 623, 662, 627, 658, 5, 0],
  ['NL', 626, 762, 639, 747, 6, 1], ['NL', 686, 692, 696, 680, 6, 1],
];
// heggen en sloten tussen de percelen; 1 = met bomen erlangs
const HEG = [
  ['NB', '372,985 430,934 433,908', 0], ['NB', '434,904 470,933', 0], ['NB', '400,988 450,946 494,935', 1],
  ['NO', '266,936 364,982', 1], ['NO', '323,871 424,928', 1], ['NO', '364,981 424,930', 1], ['NO', '268,933 320,873', 0],
  ['NT', '355,806 441,777', 0], ['NT', '466,826 438,850 428,878', 1], ['NT', '441,777 449,791', 0], ['NT', '399,852 420,832', 0], ['NT', '417,843 446,812', 0], ['NT', '386,842 408,796', 0],
  ['NR', '505,925 549,896 594,869 652,829', 1], ['NR', '441,880 497,853 551,805 618,772', 1], ['NR', '444,852 499,915', 0], ['NR', '440,812 440,812', 0], ['NR', '460,781 513,836', 0], ['NR', '520,845 551,884', 0], ['NR', '486,763 532,823 571,870', 1], ['NR', '551,740 575,792 614,841', 0], ['NR', '556,742 594,780 646,825', 1],
  ['NR', '458,770 478,758', 0], ['NR', '503,745 528,737', 0], ['NR', '541,732 568,725', 1], ['NR', '570,726 628,778', 1],
  ['NL', '579,720 632,771 698,684', 1],
];
// bundels linnen: midden en richting
const LINNEN = [[449, 879, -31], [486, 878, -35], [470, 806, 45], [463, 812, 45], [477, 800, 45], [500, 801, -30], [536, 797, 55], [558, 834, -30], [524, 868, 45], [604, 804, -28], [624, 824, -26], [573, 771, 55], [591, 760, -28], [600, 840, 45], [545, 764, 45], [484, 790, -25], [455, 915, -30]];
// siertuinen: midden, breed, diep
const SIER = [[424, 831, 17, 17], [407, 815, 17, 17], [397, 799, 14, 12], [428, 790, 13, 11], [373, 838, 13, 10], [383, 823, 12, 10], [362, 823, 11, 10], [347, 820, 8, 8]];
// looikuipen: begin en eind van een veld, aantal kuipen breed
const KUIPEN = [[596, 727, 628, 757, 4], [607, 706, 652, 745, 4], [630, 694, 668, 721, 4], [641, 662, 679, 694, 5]];

// Vult een van de blokken hierboven. g = gereedschap van huizen.js
export function richtIn(id, r, g) {
  for (const [blok, a, b, c, d, diep, dwars] of LOS) if (blok === id) { const [f, L] = diep > 0 ? front([a, b], [c, d]) : front([c, d], [a, b]); g.huis(f, L, Math.abs(diep), dwars); }
  if (id === 'NT') for (const [E, N, w, d] of SIER) { const c = EN(E, N), a = [.72, -.69], f = kader(c[0] - a[0] * w / 2 - a[1] * d / 2, c[1] - a[1] * w / 2 + a[0] * d / 2, ...a, a[1], -a[0]); g.sier(f, w, d); }
  const boom = (E, N, h) => { const [x, z] = EN(E, N); if (g.vrij(x, z)) g.boom([x, 0, z], h); };
  for (const [blok, t, bomen] of HEG) if (blok === id) { const p = lijst(t); for (let i = 0; i < p.length - 1; i++) { const [f, L] = front(p[i], p[i + 1]); if (L < 1) continue; for (let u = 0; u < L; u += 6) { const w = Math.min(6, L - u), q = f(u + w / 2, 0, 0); if (g.vrij(q[0], q[2], 1)) g.heg(kader(...(o => [o[0], o[2]])(f(u, 0, -.3)), ...(o => [o[0], o[2]])(f.richting(1, 0, 0)), ...(o => [o[0], o[2]])(f.richting(0, 0, 1))), w); }
    if (bomen) for (let u = 4; u < L; u += r.tussen(9, 13)) { const q = f(u, 0, 1.6); if (g.vrij(q[0], q[2])) g.boom([q[0], 0, q[2]], r.tussen(3.6, 5)); } } }
  if (id === 'NO') { // de grote boomgaard: bedden haaks op de Galge wegh, met jonge bomen in rijen
    const A = [273, 931], B = [358, 975], C = [324, 877], D = [410, 920], m = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { const q = m(m(A, B, (i + .5) / 7), m(C, D, (i + .5) / 7), (j + .5) / 7); boom(q[0], q[1], j % 2 ? r.tussen(2.2, 3) : r.tussen(3.4, 4.6)); }
    for (const q of [[337, 866], [351, 873], [385, 950], [399, 938], [372, 958]]) boom(...q, r.tussen(4, 5.4)); }
  if (id === 'NT') { for (const q of [[392, 856], [401, 858], [443, 800], [437, 812], [357, 833], [418, 800], [446, 824]]) boom(...q, r.tussen(3.4, 4.8)); }
  if (/^N[BR]$/.test(id)) for (const [E, N, h] of LINNEN) if ((id === 'NB') === (E === 455)) { const c = EN(E, N), q = h * Math.PI / 180, a = [Math.cos(q), -Math.sin(q)], w = 17; g.linnen(kader(c[0] - a[0] * w / 2 - a[1] * 2.8, c[1] - a[1] * w / 2 + a[0] * 2.8, ...a, a[1], -a[0]), w); }
  if (id === 'NL') for (const [a, b, c, d, n] of KUIPEN) { const [f, L] = front([a, b], [c, d]); for (let u = 0; u < L - 3; u += 4.1) for (let j = 0; j < n; j++) { const v = (j - n / 2) * 3.9, q = f(u + 1.5, 0, v + 1.5); if (r.kans(.1) || !g.vrij(q[0], q[2], 2.2)) continue; g.kuip(f, u, v, r.kans(.1)); } }
}
