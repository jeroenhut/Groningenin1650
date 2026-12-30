// Karakter van de buurt: bepaalt hoe huizen eruitzien, wie er loopt en welke winkels er zitten.
// Bekend uit bronnen (zie docs/BRONNEN.md): pakhuizen en brouwerijen aan de Hoge der A, kleinere huizen aan de Lage der A,
// lage bebouwing en tuinen bezuiden het Zuiderdiep, oude winkels aan de noordkant van de Vismarkt. De rest is een inschatting.
import { KAART } from './kaart.js';
import { STAD } from './stadkaart.js';
import { klem } from './hulp.js';

const lijnAf = (p, x, z) => { let m = 1e9; for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = klem(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)); m = Math.min(m, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return m; };
const RIJK = /Oude Botering|Oude Ebbing|Herestraat|Grote Markt|Martinikerkhof|Guldenstraat|Oosterstraat|Broerstraat|Turfsingel/, HANDEL = /Vismarkt|Brugstraat|Akerkhof|Stoeldraaier|Folkingestraat|Poelestraat|Steentilstraat|Zwanestraat|Munnekeholm|Schuitemaker|Kleine Pelster/, ARM = /Muurstraat|Drift|Raamstraat|Jonkerstraat|Kostersgang|Moeskers|Batten|Molenstraat|Zoutstraat|Gang|gang|Kleine Butjes|Torenstraat|Rademarkt|Prinsenstraat|Achter de Muur|Westerhaven|Sledemenner|Dwarsstraat|Ruiterstraat|Mussen|Pluimer/, PAK = /Hoekstraat|Muurstraat|Visserstraat/;
const vak = STAD.straten.concat(KAART.straten).filter(s => s.nu || s.oud), vaart = Object.fromEntries(STAD.vaart.map(v => [v.n, v.p]));
const MIDDEN = [vaart['Schuitendiep'].slice(6), vaart['Loopende Diep'], vaart['Haven'].slice(0, 5), vaart['A'].slice(0, 9), vaart['Zuiderdiep']].flat();
import { binnen } from './hulp.js';
export const inOudeStad = (x, z) => binnen(MIDDEN, x, z);
const geheugen = new Map();
export function wijkVan(x, z) { // rijk | handel | haven | ambacht | arm | burger | markt
  const k = Math.round(x / 6) * 4096 + Math.round(z / 6); let w = geheugen.get(k); if (w) return w; const oud = inOudeStad(x, z);
  if (Math.hypot(x, z) < 108) w = 'markt'; else if (lijnAf(vaart.Haven, x, z) < 44) w = 'haven'; else if (lijnAf(vaart.A, x, z) < 40) w = oud ? 'haven' : 'arm';
  else { let m = 1e9, n = ''; for (const s of vak) { const d = lijnAf(s.p, x, z) - (s.b || 10) / 2; if (d < m) { m = d; n = s.nu || s.oud; } } w = RIJK.test(n) ? (oud ? 'rijk' : 'burger') : HANDEL.test(n) ? (oud ? 'handel' : 'ambacht') : PAK.test(n) && lijnAf(vaart.Haven, x, z) < 110 && /Hoek|Muur/.test(n) ? 'haven' : ARM.test(n) ? 'arm' : /Nieuwe Ebbing|Nieuwe Boter|Marktstraat/.test(n) ? 'burger' : oud ? 'ambacht' : 'arm'; }
  geheugen.set(k, w); return w; }
// welke winkels en werkplaatsen horen erbij; nummer = uithangbord
export const BORDNR = { zeilmaker: 0, vis: 1, slotenmaker: 2, herberg: 3, tinnegieter: 4, schoenmaker: 5, brouwer: 6, bakker: 7, slager: 8, smid: 9, boeken: 10, hoeden: 11, kuiper: 12, kleermaker: 13, apotheek: 14, laken: 15 };
export const VAKKEN = { markt: ['laken', 'herberg', 'apotheek', 'hoeden', 'tinnegieter', 'bakker', 'boeken', 'kleermaker'], rijk: ['laken', 'boeken', 'apotheek', 'hoeden', 'kleermaker', 'herberg', 'tinnegieter'], handel: ['bakker', 'slager', 'laken', 'schoenmaker', 'tinnegieter', 'herberg', 'vis', 'kleermaker', 'hoeden'], haven: ['zeilmaker', 'kuiper', 'brouwer', 'brouwer', 'herberg', 'kuiper', 'smid'], ambacht: ['schoenmaker', 'smid', 'kuiper', 'bakker', 'slotenmaker', 'slager', 'kleermaker'], burger: ['bakker', 'herberg', 'smid', 'slager'], arm: ['herberg', 'bakker', 'schoenmaker', 'smid'] };
