// Huizenrijen die naar de tekeningen uit de Beeldbank Groningen zijn gemaakt.
import { rgb, tint } from './hulp.js';
import { STEEN, DAK, ZAND } from './pand.js';
import { ontwerp } from './huizen.js';

// ---------- "Huizen aan de oostzijde der Groote Markt in 1643" (1173_0068_0119), van noord naar zuid ----------
// Maten staan in beeldpunten van de uitsnede: x0 en x1 zijn de zijkanten, g de straat, s het aantal punten per meter.
const T1 = { g: 1010, s: 44 }, T2 = { g: 905, s: 40.2 };
const OOST = [
  { ...T1, x: [33, 280], H: 500, N: 282, top: 'kanteel', tp: { t: 3, n: 3, mw: .32, mh: 1.55, bw: 1.85 }, k: 'rood', dak: 'rood', spek: 1, boog: 1, banden: [680, 535], r: [['kr2_4', [88, 160, 233], 557, 655, 56], ['kr2_4', [88, 160, 233], 700, 805, 56], ['kr2_4', [88, 233], 850, 945, 56], ['kel', [90, 233], 985, 1008, 50], ['hat_4', [125, 187], 450, 512, 40], ['hat_4', [155], 380, 418, 28]], d: ['db_0', 160, 872, 988, 52] },
  { ...T1, x: [280, 578], H: 488, N: 247, top: 'kanteel', tp: { t: 2, n: 2, mw: .5, mh: 1.1, bw: 1.95 }, k: 'wit', dak: 'oud', banden: [748, 615], r: [['kr2_2', [333, 430, 527], 630, 730, 64], ['kr2_2', [333, 430, 527], 765, 868, 64], ['hat_4', [333, 430], 895, 965, 60], ['kel', [335, 430], 990, 1008, 56], ['bl1', [425], 333, 365, 28]], n: [[337, 72, 502, 608, ['hat_4', 548, 600, 28]], [525, 72, 502, 608, ['hat_4', 545, 598, 28]], [427, 80, 392, 608, ['kr2_2', 455, 548, 58]]], sp: [[358, 408, 438], [492, 408, 438]], d: ['db_1', 530, 888, 996, 52] },
  { ...T1, x: [578, 865], H: 458, N: 240, top: 'krul', tp: { bw: 1.95, s: .5 }, k: 'zand', dak: 'blauw', spek: 1, banden: [725, 577, 458], r: [['kr2_1', [647, 790], 480, 555, 32], ['kr2_1', [718], 480, 555, 70], ['kr2_1', [635, 720, 808], 598, 705, 64], ['kr2_1', [635, 720, 808], 748, 850, 64], ['hat_4', [637, 725], 890, 965, 60], ['bl1', [717], 305, 340, 24]], d: ['db_2', 810, 886, 992, 48] },
  { ...T1, x: [865, 1197], H: 790, terug: true, k: 'geel', dak: 'rood', banden: [800], r: [['kr2_0', [935, 1035, 1137], 812, 872, 64], ['kr2_0', [935, 1137], 905, 975, 64]], d: ['poort', 1037, 890, 1008, 80], zij: [] },
  { ...T1, x: [1197, 1562], H: 412, N: 150, top: 'kanteel', tp: { t: 2, n: 3, mw: .66, mh: 1.75, bw: 3.2 }, k: 'rood', dak: 'oud', spek: 2, luik: 1, banden: [683, 540], r: [['kz_0', [1268, 1379, 1490], 555, 660, 46], ['kr2_3', [1268, 1379, 1490], 698, 815, 72], ['kr2_3', [1268, 1490], 843, 945, 70], ['kel', [1270, 1490], 978, 1006, 56]], n: [[1268, 72, 432, 535, ['hat_4', 470, 530, 30]], [1490, 72, 432, 535, ['hat_4', 470, 530, 30]], [1379, 96, 290, 535, ['kr2_3', 380, 520, 40]]], d: ['db_0', 1382, 848, 982, 56] },
  { ...T2, x: [120, 445], H: 550, N: 255, top: 'spits', tp: { bw: .75, bh: .7 }, k: 'oker2', dak: 'rood', luik: 1, banden: [685, 552], r: [['kr2_4', [282], 443, 530, 70], ['hat_4', [193, 368], 485, 530, 28], ['kr2_4', [281], 345, 410, 46], ['kr2_4', [178, 282, 385], 565, 668, 66], ['kr3_0', [195], 700, 820, 94], ['kr2_4', [385], 700, 818, 60], ['bl2', [297], 700, 760, 54], ['kel', [197, 387], 878, 903, 70]], d: ['db_3', 300, 772, 885, 52] },
  { ...T2, x: [445, 740], H: 250, N: 30, top: 'kanteel', tp: { t: 2, n: 3, mw: .55, mh: 1.4, bw: 2.75 }, k: 'zandgrijs', dak: 'bruin', boog: 1, banden: [657, 508, 383, 213], r: [['kr2_2', [507, 595, 685], 530, 640, 60], ['kr2_2', [510, 687], 680, 815, 54], ['bl2', [596], 680, 745, 52], ['kel', [510, 690], 870, 903, 52]], n: [[592, 74, 92, 208, null], [507, 64, 262, 380, ['kz_0', 312, 375, 28]], [684, 64, 262, 380, ['kz_0', 312, 375, 28]], [592, 72, 226, 380, ['kr2_2', 300, 375, 58]], [507, 62, 392, 500, ['kr2_2', 415, 496, 50], 'rond'], [592, 68, 392, 500, ['kr2_2', 415, 496, 56], 'rond'], [684, 62, 392, 500, ['kr2_2', 415, 496, 50], 'rond']], d: ['db_1', 598, 762, 885, 48] },
  { ...T2, x: [740, 1023], H: 415, N: 200, top: 'trap', tp: { t: 5, bw: .75, sier: 'geen' }, k: 'wit', dak: 'mos', banden: [490], r: [['kr2_1', [807, 957], 500, 605, 52], ['kr2_1', [807, 882, 957], 632, 740, 54], ['kr2_1', [810, 883], 765, 830, 54], ['kel', [810], 860, 903, 44], ['kel', [882], 880, 903, 28]], n: [[803, 46, 372, 485, null], [955, 46, 372, 485, null], [880, 70, 272, 485, null]], d: ['db_0', 965, 768, 885, 46] },
  { ...T2, x: [1023, 1235], H: 430, N: 245, top: 'spits', tp: { bw: .7, bh: .85 }, k: 'oranje', dak: 'rood', banden: [677, 545], r: [['kz_0', [1062, 1126, 1188], 555, 660, 32], ['kr2_0', [1062, 1190], 735, 850, 52], ['bl1', [1127], 735, 775, 28]], n: [[1062, 46, 405, 540, ['hat_4', 468, 530, 26]], [1187, 46, 405, 540, ['hat_4', 468, 530, 26]], [1125, 56, 305, 540, ['hat_4', 470, 530, 28]]], d: ['db_2', 1130, 783, 895, 44] },
  { ...T2, x: [1235, 1440], H: 465, N: 285, top: 'spits', tp: { bw: .72, bh: .85 }, k: 'rood', dak: 'oud', banden: [], r: [['hat_4', [1333], 370, 410, 28], ['hat_4', [1288, 1335, 1380], 430, 490, 26], ['kz_1', [1277, 1392], 520, 630, 32], ['lint', [1337], 660, 715, 162], ['kr2_3', [1280, 1395], 755, 835, 50]], d: ['db_3', 1340, 768, 882, 42] }];
const vanTekening = p => ({ w: (p.x[1] - p.x[0]) / p.s, d: 13, maak: (w, r) => {
  const Y = y => (p.g - y) / p.s, F = w / (p.x[1] - p.x[0]), X = x => (x - p.x[0]) * F, B = b => b * F, k = tint(STEEN[p.k], r.tussen(.96, 1.04)), items = [], H = Y(p.H);
  // de gravure tekent de onderste helft van elk raam met dichte luiken; overdag staan de meeste open, dus daar komt glas
  for (const [n, xs, a, b, bw] of p.r) for (const x of xs) { const kr = /^k(r2|r3|z)_/.test(n), laag = Y(b) < 5, open = kr && (n[1] === 'z' || r.kans(.86)), q = { t: 'raam', n: open ? (n[1] === 'z' ? 'kzg' : n.slice(0, 3) + 'g') : n, u: X(x), y: Math.max(.12, Y(b)), w: B(bw), h: Y(a) - Math.max(.12, Y(b)), dorpel: n !== 'kel', boog: p.boog && kr }; if (p.luik && kr && laag && n[2] !== '3') { q.open = p.luik; q.hoek = [r.tussen(.1, .5), r.tussen(.1, .5)]; } items.push(q); }
  if (p.spek) for (let y = 1.3; y < Y(p.N) - 1.6; y += p.spek > 1 ? .78 : 1.15) items.push({ t: 'band', y, h: p.spek > 1 ? .2 : .13, uit: .02, k: tint(ZAND, p.k === 'zand' ? 1.05 : 1.3) });
  for (const u of [.32, w - .32]) for (const y of p.banden.slice(0, 2)) items.push({ t: 'los', n: 'ankerI', u, y: Y(y) - .95 });
  for (const [x, b, a, e, bin, v] of p.n || []) items.push({ t: 'nis', u: X(x), y: Y(e), w: B(b), h: Y(a) - Y(e), vorm: v || 'spits', diep: .24, in: bin ? [{ t: 'raam', n: bin[0], u: X(x), y: Y(bin[2]), w: B(bin[3]), h: Y(bin[1]) - Y(bin[2]) }] : [] });
  for (const [x, a, e] of p.sp || []) items.push({ t: 'raam', n: 'bl1', u: X(x), y: Y(e), w: .25, h: Y(a) - Y(e), dorpel: false });
  for (const y of p.banden) items.push({ t: 'tand', y: Y(y) - .15 });
  const [dn, x, a, e, bw] = p.d; items.push({ t: 'deur', n: dn, u: X(x), y: Math.max(.13, Y(e)), w: B(bw), h: Y(a) - Math.max(.13, Y(e)), kz: tint(ZAND, 1.15) });
  if (p.terug) return { H, k, items, dak: DAK[p.dak], terugbouw: true, G: 4, schoorstenen: [] };
  return { H, G: Y(p.N) - H, top: p.top, tp: p.tp, k, items, dak: DAK[p.dak], hoek: false };
}, dwars: false });

// het vierde huis: lage voorbouw met poort en daarachter, een paar meter terug, een hoge spitse gevel
const reeksOost = r => OOST.map(p => { const q = vanTekening(p); if (!p.terug) return q; const maak = q.maak; q.maak = (w, r2) => { const o = maak(w, r2); return { ...o, laag: true, top: 'spits', tp: { bw: .9, bh: .8 }, achterH: 10.3, achterG: 6.2, terugstap: 3.4, achterItems: [[10.2, 2.1], [6.6, 1.9]].flatMap(([y, h]) => [.45, .67].map(q => ({ t: 'raam', n: 'kzg', u: q * w, y, w: .75, h }))) }; }; return q; });

// ---------- noordzijde, naar 1173_0068_0075 en 1173_0068_0083 (bruikbaar voor zover ouder dan 1650) ----------
const verzin = (w, top, o = {}) => ({ w, d: 13, maak: (b, r) => ({ ...ontwerp(r, b, 2, { top, ...o }), hoek: o.hoek }) });
const groteRenaissance = { w: 9.2, d: 14, maak: (w, r) => { // links vooraan op beide tekeningen: schelpen boven de ramen, ronde vensters, pinakels
  const k = tint(STEEN.oranje, .95), H = 11.6, it = []; const as = [w * .17, w * .39, w * .61, w * .83], ZK = tint(ZAND, 1.12);
  for (const u of as) { it.push({ t: 'raam', n: 'kr2_1', u, y: 5.1, w: 1.35, h: 2.35 }, { t: 'los', n: 'schelp', u, y: 7.5, w: 1.45, h: .72 }, { t: 'raam', n: 'kr2_1', u, y: 8.8, w: 1.35, h: 2 }); if (u !== as[1]) it.push({ t: 'raam', n: 'kr2g', u, y: 1.15, w: 1.4, h: 2.3, open: 1, hoek: [.3, .4] }, { t: 'los', n: 'schelp', u, y: 3.5, w: 1.5, h: .75 }); }
  it.push({ t: 'deur', n: 'db_1', u: as[1], y: .55, w: 1.25, h: 2.8, kz: ZK }, { t: 'los', n: 'schelp', u: as[1], y: 3.5, w: 1.5, h: .75 }); for (const y of [4.55, 8.35, 11.45]) it.push({ t: 'tand', y }); for (const y of [2, 2.9, 5.8, 6.7, 9.4, 10.3]) it.push({ t: 'band', y, h: .12, uit: .02, k: ZK });
  for (const s of [-1, 1]) it.push({ t: 'raam', n: 'kr2_1', u: w / 2 + s * 1.05, y: H + .75, w: 1.15, h: 1.9 }, { t: 'raam', n: 'oog', u: w / 2 + s * 2.75, y: H + 1.15, w: .85, h: .85, vorm: 'rond', dorpel: false }); it.push({ t: 'raam', n: 'oog', u: w / 2, y: H + 3.6, w: 1, h: 1, vorm: 'rond', dorpel: false }, { t: 'los', n: 'wapen', u: w / 2, y: H + 4.9, w: 1, h: 1.15 });
  return { H, G: 8, top: 'trap', tp: { t: 6, bw: .9, sier: 'obelisk', pinakels: true }, k, items: it, dak: DAK.blauw, hoek: false }; } };
const reeksNoord = () => [verzin(6.6, 'trap', { hoek: true }), verzin(6.2, 'spits'), verzin(6.4, 'trap'), groteRenaissance, { ...verzin(8.6, null, { dwars: true, lagen: 3 }), dwars: true, d: 9 }, verzin(6.8, 'krul', { lagen: 3 }), verzin(6.4, 'klok', { lagen: 3 }), verzin(6.4, 'trap', { lagen: 3 }), verzin(6.6, 'trap', { lagen: 3 }), verzin(6.8, 'kanteel', { lagen: 3, hoek: true })];
const reeksKreupel = () => [{ ...verzin(7.2, 'trap', { lagen: 3, hoek: true }), wit: true }, verzin(7, 'trap', { lagen: 3 }), verzin(6.8, 'krul', { lagen: 3 }), verzin(7, 'trap', { lagen: 3 }), verzin(6.8, 'trap', { lagen: 2 }), verzin(7, 'kanteel', { lagen: 2, hoek: true })].map(q => q.wit ? { ...q, maak: (m => (w, r) => ({ ...m(w, r), mk: STEEN.wit }))(q.maak) } : q);

// ---------- Prinsenhof, naar 1986_07383 (toestand 1754) ----------
const laagRenaissance = { w: 12.5, vast: true, dwars: true, d: 8.5, maak: (w, r) => { const H = 5.2, k = tint(STEEN.vaal, 1), it = []; for (const u of [1.4, 3.7, w - 3.7, w - 1.4]) it.push({ t: 'raam', n: 'kr2g', u, y: 1.1, w: 1.25, h: 2.6 }); it.push({ t: 'deur', n: 'db_0', u: w / 2, y: .3, w: 1.3, h: 3, kz: tint(ZAND, 1.2) }, { t: 'raam', n: 'kr2_2', u: w / 2, y: H + .35, w: 1.5, h: 1.9 }, { t: 'raam', n: 'oog', u: w / 2, y: H + 2.75, w: .8, h: .8, vorm: 'rond', dorpel: false }); it.push({ t: 'tand', y: H - .35 }); return { H, G: 5, k, items: it, dak: DAK.rood, vlaams: { u: w / 2, w: 5.4, G: 5.2, top: 'krul', tp: { bw: 2.2, s: .5 } }, schoorstenen: [1, w - 1], hoek: true }; } };
const middenSchoorsteen = { w: 7.4, vast: true, d: 11, maak: (w, r) => { const H = 6.4, it = []; for (const s of [-1, 1]) it.push({ t: 'raam', n: 'kr2g', u: w / 2 + s * 2, y: 1.2, w: 1.2, h: 1.7 }, { t: 'raam', n: 'kr2_1', u: w / 2 + s * 2, y: 4, w: 1.2, h: 1.7 }, { t: 'raam', n: 'bl1', u: w / 2 + s * 1.1, y: H + .8, w: .7, h: 1.4 }); return { H, G: 6.6, top: 'spits', tp: { bw: 1, bh: .5 }, k: tint(STEEN.klooster, .95), items: it, dak: DAK.oud, hoek: true, rib: true }; } };
const reeksPrins = () => [verzin(6, 'trap', { lagen: 1 }), laagRenaissance, { ...verzin(6.4, 'klok', { lagen: 2 }) }, middenSchoorsteen];
const poortgebouw = { w: 14.4, vast: true, dwars: true, d: 10.5, maak: (w, r) => { const H = 9.4, k = tint(STEEN.vaal, .95), it = [{ t: 'deur', n: 'poort', u: 2.6, y: .13, w: 2.9, h: 3.9, kz: tint(ZAND, 1.2) }], ZK = tint(ZAND, 1.1); for (const u of [6.6, 8.6, 11, 13]) it.push({ t: 'raam', n: 'kr2g', u, y: 1.2, w: 1.2, h: 2.5 }); for (let i = 0; i < 7; i++) it.push({ t: 'raam', n: i % 3 ? 'kr2_4' : 'kr2g', u: 1.3 + i * 1.97, y: 5.2, w: 1.05, h: 1.6 }, { t: 'raam', n: 'bl1', u: 1.3 + i * 1.97, y: 7.7, w: .75, h: .95 }); for (const y of [2.1, 3.1, 4.4, 7.1]) it.push({ t: 'band', y, h: .14, uit: .03, k: ZK }); return { H, G: 7.4, k, items: it, dak: DAK.oud, eind: 'spits', vrij: true, schoorstenen: [1, w * .55], torentje: true }; } };
const reeksPoort = () => [poortgebouw];
const reeksHof = () => [{ ...verzin(8.4, null, { dwars: true, lagen: 2 }), dwars: true, d: 7.5 }, verzin(5.2, 'klok', { lagen: 1 }), verzin(5, 'trap', { lagen: 1 })];
export const REEKS = { O: reeksOost, N: reeksNoord, K: reeksKreupel, P: reeksPrins, Q: reeksPoort, H: reeksHof };

// Proefwand Hoge der A. Tien *modelkavels* vanaf de A-brug in noordelijke
// richting. Geen huisnummers of veronderstelde breedtes uit het kadaster.
// De twee randen buigen met de kade mee. Een breed huis heeft een dwarskap.
const KADE = [
  [[9,2,'trap','rood',true],[8,2,'spits','bruin',false,'opslag'],[11,2,'punt','klooster',true],
   [9,2,'tand','vaal',false,'opslag'],[11.8,2,'spits','donker',true,'dwars']],
  [[10.5,2,'spits','bruin',true],[8,1,'punt','oranje',false],[10,2,'trap','rood',false,'opslag'],
   [12,2,'spits','klooster',true,'dwars'],[12.2,2,'trap','bruin',true]]
];
export function kadeRij(id, a, b) {
  if (id !== 'N13' || Math.max(a[0], b[0]) > -530 || Math.abs(a[1]-b[1]) < 45) return null;
  const rij = KADE[Math.min(a[1],b[1]) > 180 ? 0 : 1];
  return () => rij.map(([w, lagen, top, kleur, kelder, type]) => ({
    w, d: type === 'dwars' ? 8 : 13.5, dwars: type === 'dwars',
    maak(breedte, r) {
      const o = ontwerp(r, breedte, 1, { lagen, top, kleur, kelder });
      if (type === 'dwars') {
        o.items = o.items.filter(i => (i.y ?? 0) < o.H);
        o.G = 4.3;
        o.eind = 'spits';
        delete o.balk;
      }
      if (type === 'opslag') {
        o.items = [{ t:'deur', n:'poort', u:breedte/2, y:.08, w:2.5, h:2.62 }];
        for (const y of [1.1, 3.8, o.H+.35]) {
          const hoog = y > o.H;
          if (y > 2) o.items.push({t:'raam', n:'hat_1', u:breedte/2, y, w:1.55, h:1.6});
          if (!hoog) for (const u of [breedte*.19, breedte*.81]) o.items.push({t:'raam',n:'hat_2',u,y,w:1.03,h:1.3});
        }
        o.balk = o.H + 2.15;
        o.schoorsteen = false;
      }
      return o;
    }
  }));
}
