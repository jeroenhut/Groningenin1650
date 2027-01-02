import { peil, ophogen } from './peil.js';
// Huizenblokken: langs elke straatrand komen panden, tuinmuren en daarachter erven.
import { KAART } from './kaart.js';
import { STAD } from './stadkaart.js';
import { wijkVan, VAKKEN } from './wijken.js';
import { toeval, binnen, kader, rgb, tint, klem, Bak } from './hulp.js';
import { DEEL } from './verf.js';
import { nieuweBakken, top, pand, dwars, STEEN, DAK, ZAND, HOUT } from './pand.js';
import { ERVEN } from './erven.js';
import { REEKS, kadeRij } from './reeksen.js';
import { richtIn } from './noordkwartier.js';
import { KAMERRIJ, VRIJ } from './oudestad.js';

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
  const lagen = o.lagen ?? (aard === 2 ? r.kies([2, 3, 3, 3]) : aard === 1 ? r.kies([1, 2, 2, 2, 3]) : r.kies([1, 1, 1, 2])), kelder = o.kelder ?? (aard === 2 && lagen > 1 ? r.kans(.45) : aard === 1 && r.kans(.12)), y0 = kelder ? r.tussen(.6, .95) : r.kans(.5) ? .13 : .3;
  const h0 = o.beneden ?? (aard === 2 ? r.tussen(3.2, 3.9) : aard === 1 ? r.tussen(2.9, 3.5) : r.tussen(2.5, 2.9)), hv = Array.from({ length: lagen - 1 }, (_, i) => (aard === 2 ? r.tussen(2.8, 3.4) : r.tussen(2.5, 2.9)) * (i === 1 ? .88 : 1)), H = y0 + h0 + hv.reduce((a, q) => a + q, 0) + (lagen === 1 ? r.tussen(.1, .9) : r.tussen(0, .4));
  const assen = n => Array.from({ length: n }, (_, i) => w * (i + .5) / n + (n > 1 ? (i - (n - 1) / 2) * -.08 : 0));
  // begane grond
  const dn = (r.kans(aard ? .62 : .3) ? 'db_' : 'dr_') + (r() * 4 | 0), dw = Math.min(1.25, w * .24), dh = Math.min(2.75, h0 - .45), kant = r.kies([-1, -1, 1, 1, 0]), du = kant ? w / 2 + kant * (w / 2 - dw / 2 - r.tussen(.45, .7)) : w / 2;
  it.push({ t: 'deur', n: dn, u: du, y: y0, w: dw, h: dh }); if (kn !== 'wit' && dn[1] === 'b' && r.kans(.4)) it.at(-1).kz = tint(ZAND, 1.2);
  const winkel = o.winkel ?? r.kans(aard === 2 ? .55 : aard === 1 ? .42 : .08);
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
const HOOFD = /Brugstraat|Folking|Oude Kijk|Nieuwe Ebbinge|Nieuwe Boter|Markt|Ebbinge|Boteringe|Gelkinge|Heer|Ooster|Poele|Gulden|Zwane|Herestraat|Pelster/i;

function tuinmuur(b, f, w, r, info) {
  if (w < .5) return; const h = r.tussen(2.1, 2.7), km = zweem(STEEN[r.kies(['rood', 'donker', 'bruin', 'klooster', 'vaal'])], r); b.muur.doos(f, 0, w, 0, h, 0, .34, km, { uv: S }); b.hout.doos(f, -.04, w + .04, h, h + .12, -.06, .4, ZAND);
  if (w > 7 && r.kans(.6)) { const u = r.tussen(2, w - 3.4), k = rgb(r.kies(['#2f4632', '#4a2a1c', '#3a3324'])); b.muur.doos(f, u - .3, u + 1.8, h, h + .55, -.02, .36, km, { uv: S }); b.hout.doos(f, u - .35, u + 1.85, h + .55, h + .7, -.1, .44, ZAND); b.hout.doos(f, u, u + 1.5, 0, 2.2, -.05, .02, k); for (let i = 1; i < 6; i++) b.hout.doos(f, u + i * .25 - .01, u + i * .25 + .01, 0, 2.2, -.06, -.04, tint(k, .4)); }
}

const balk = (b, f, u, y) => { b.hout.doos(f, u - .09, u + .09, y, y + .2, -1.1, 0, HOUT, { onder: true }); b.hout.doos(f, u - .02, u + .02, y - .5, y, -1, -.96, rgb('#8a7550')); };
function schuur(b, f, w, d, r, info) { const H = r.tussen(2.3, 3.6), k = zweem(STEEN[r.kies(['donker', 'bruin', 'vaal', 'rood'])], r); pand(b, f, w, d, r, { H, G: w * .62, top: 'spits', tp: { bw: .4, bh: .3 }, k, dak: DAK[r.kies(['oud', 'bruin', 'mos', 'rood'])], items: [{ t: 'raam', n: 'lub_' + r.kies([1, 2]), u: w * .34, y: .1, w: 1.2, h: 1.95, dorpel: false }, ...(w > 3.8 ? [{ t: 'raam', n: 'bl1', u: w * .76, y: 1.1 }] : [])], straat: false, schoorsteen: r.kans(.3) ? undefined : false, kaal: true }, info); }
const hoofd = [...KAART.straten, ...STAD.straten].filter(s => HOOFD.test(s.nu) || HOOFD.test(s.oud));
const aardVan = (x, z) => { if (Math.hypot(x, z) < 108) return 2; let m = 1e9; for (const s of hoofd) for (let i = 0; i < s.p.length - 1; i++) { const a = s.p[i], b = s.p[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = klem(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)); m = Math.min(m, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return m < 13 ? 1 : 0; };

// ---------- twee trappen: ver weg een eenvoudig huis (rond 25 driehoeken), dichtbij de volledige gevel ----------
const TEGEL = .27, PAN = [.2, .082, .054], maal = (a, b) => [a[0] * b[0], a[1] * b[1], a[2] * b[2]];
function eenvoudig(B, f, w, d, o, isDwars) {
  const F = f.richting, H = o.achterH || o.H, G = o.achterG || o.G || (isDwars ? d * .55 : w * .8), k = tint(o.k, TEGEL * 1.9), z = tint(k, .85), dk = o.lei ? [.07, .08, .1] : maal(PAN, o.dak || [1, 1, 1]), u = (a, y) => [a, y], leeg = [0, -9];
  const nok = isDwars ? H+G : top(o.top,w,H,G,o.tp).nok, m=w/2;
  // Dezelfde vensters, laadluiken en deuren als dichtbij. Eén vlak per
  // opening, met coördinaten uit de bestaande atlas in de band -3..-2.
  const gezicht = !o.laag && o.items?.some(i=>DEEL[i.n] && (i.t==='raam'||i.t==='deur'));
  const blind=[leeg,leeg,leeg,leeg];
  if(gezicht) for(const i of o.items){
    const c=DEEL[i.n];
    if(!c || (i.t!=='raam' && i.t!=='deur') || i.y>=H && isDwars)continue;
    const a=i.u-(i.w??c.b)/2, e=i.u+(i.w??c.b)/2, y=i.y, h=y+(i.h??c.h);
    const v=-.055, uv=[[c.u0,c.v0-3],[c.u1,c.v0-3],[c.u1,c.v1-3],[c.u0,c.v1-3]];
    B.vlak([f(a,y,v),f(e,y,v),f(e,h,v),f(a,h,v)],uv,i.kl||[.92,.91,.89],F(0,0,-1));
  }
  B.vlak([f(0, 0, 0), f(w, 0, 0), f(w, H, 0), f(0, H, 0)], gezicht ? blind : [u(0, 0), u(w, 0), u(w, H), u(0, H)], k, F(0, 0, -1)); B.vlak([f(0, 0, d), f(w, 0, d), f(w, H, d), f(0, H, d)], [u(0, 0), u(w, 0), u(w, H), u(0, H)], z, F(0, 0, 1));
  for (const [a, s] of [[0, -1], [w, 1]]) B.vlak([f(a, 0, 0), f(a, 0, d), f(a, H, d), f(a, H, 0)], [leeg, leeg, leeg, leeg], z, F(s, 0, 0)); const L4 = [leeg, leeg, leeg, leeg], L3 = L4.slice(1);
  if (isDwars) { const q = d / 2; for (const s of [-1, 1]) B.vlak([f(0, H - .1, q + s * (q + .2)), f(w, H - .1, q + s * (q + .2)), f(w, nok, q), f(0, nok, q)], L4, dk, F(0, 1, s)); for (const [a, s] of [[0, -1], [w, 1]]) B.vlak([f(a, H, 0), f(a, H, d), f(a, nok + .3, q)], L3, z, F(s, 0, 0)); }
  else { const g = o.top === 'spits' || o.top === 'punt' ? .25 : m * .3, y1 = H + G; for (const s of [-1, 1]) B.vlak([f(m + s * m, H - .1, .2), f(m + s * m, H - .1, d), f(m, nok, d), f(m, nok, .2)], L4, dk, F(s, 1, 0));
    const strook=(a,b,y,h)=>{
      B.vlak([f(a,y,0),f(w-a,y,0),f(w-b,h,0),f(b,h,0)],L4,k,F(0,0,-1));
      B.vlak([f(a,y,.25),f(w-a,y,.25),f(w-b,h,.25),f(b,h,.25)],L4,z,F(0,0,1));
    };
    if(o.top==='trap'){
      const n=o.tp?.t??Math.max(4,Math.round(G/.85)), stap=(m-(o.tp?.bw??.85)/2)/n;
      for(let j=0;j<n;j++)strook(j*stap,j*stap,H+G*j/n,H+G*(j+1)/n);
    }else if(o.top==='krul'||o.top==='klok'){
      strook(0,w*.31,H,H+G*.55);
      strook(w*.31,w*.36,H+G*.55,y1);
    }else if(o.top==='kanteel'||o.top==='tand'){
      strook(0,w*.26,H,H+G*.66);
      strook(w*.26,w*.26,H+G*.66,y1);
    }else strook(0,m-g,H,y1);
    if(o.balk)B.doos(f,m-.1,m+.1,o.balk,o.balk+.2,-1.1,0,HOUT,{uv:0});
    B.vlak([f(0, H, d), f(w, H, d), f(m, nok, d)], L3, z, F(0, 0, 1)); }
  if (o.schoorsteen === false) return { H }; const cu = isDwars ? w * .04 + .5 : m, cv = isDwars ? d / 2 : o.sv; B.doos(f, cu - .4, cu + .4, nok - .8, nok + 1.2, cv - .3, cv + .3, z, { uv: 0 }); return { schoorsteen: f(cu, nok + 1.4, cv), H };
}
// ---------- per buurt een ander soort huis ----------
// Typen op vrije kavels. Op de naar prenten uitgewerkte huizen en
// kamerrijen wordt dit niet toegepast. Afmetingen zijn schattingen.
function steenhuis(r,w){
  const o=ontwerp(r,w,1,{lagen:r.kies([1,2,2]),kelder:true,beneden:r.tussen(4.05,4.7),
    G:Math.min(w*r.tussen(.91,1.12),7.6),top:r.kies(['punt','spits','trap']),
    kleur:r.kies(['klooster','bruin','donker']),winkel:false});
  o.items=o.items.filter(i=>i.t!=='tand' && i.t!=='band');
  o.items.push({t:'band',y:.13,h:.28,uit:.055,k:tint(o.k,.54)});
  o.dak=tint(DAK.oud,r.tussen(.77,1.21));
  return {...o,soort:'steenhuis'};
}
function werkplaats(r,w,wijk){
  // Een brede werkdeur naast een smal kruisvenster. Daarboven een luik
  // in de as van de hijsbalk. Soms een volledige opslagverdieping.
  const hoog=wijk!=='arm' && r.kans(.45), H=hoog?r.tussen(5.35,5.9):r.tussen(3.05,3.55);
  const G=Math.min(w*r.tussen(.67,.87),5.5), kant=r.kies([-1,1]), top=r.kies(['spits','punt','trap']);
  const m=w/2, u=m+kant*w*.156, kleur=r.kies([0,1,2,4]);
  const items=[
    {t:'deur',n:'poort',u,y:.08,w:Math.min(2.65,w*.52),h:2.68,laag:true},
    {t:'raam',n:'kr2_'+kleur,u:m-kant*w*.288,y:1.04,w:Math.min(1.35,w*.24),h:1.46},
    {t:'raam',n:'lub_'+r.kies([1,2]),u:m,y:H+.21,w:1.04,h:1.42}
  ];
  if(hoog)for(const s of [-1,1])items.push({t:'raam',n:'hat_'+kleur,u:m+s*w*.24,y:3.58,w:1,h:1.22});
  if(hoog)items.push({t:'tand',y:3.04,uit:.075});
  return {soort:'werkplaats',H,G,top,items,balk:H+1.85,dek:ZAND,
    k:zweem(STEEN[r.kies(['vaal','oranje','geel','bruin','rood'])],r),
    dak:tint(DAK[r.kies(['rood','oud','mos'])],r.tussen(.82,1.17))};
}

function pakhuis(r, w) { // hoge gevel met luiken boven elkaar en een hijsbalk
  const lagen = r.kies([3, 3, 4]), k = zweem(STEEN[r.kies(['bruin', 'donker', 'rood', 'klooster', 'vaal'])], r), h0 = r.tussen(3, 3.5), hv = r.tussen(2.35, 2.7), H = h0 + hv * (lagen - 1) + .2, G = Math.min(w * r.tussen(.85, 1.1), 7), m = w / 2, it = [], top = r.kies(['trap', 'trap', 'spits', 'spits', 'tand']);
  it.push({ t: 'deur', n: 'poort', u: m, y: .05, w: Math.min(2.5, w * .42), h: 2.75, laag: true }); for (const z of [-1, 1]) if (w > 5) it.push({ t: 'raam', n: r.kies(['kz_1', 'hat_4', 'kzg']), u: m + z * w * .36, y: 1.3, w: .75, h: 1.15 });
  for (let i = 1; i < lagen; i++) { const y = h0 + hv * (i - 1) + .25; it.push({ t: 'raam', n: 'lub_' + r.kies([1, 2]), u: m, y, w: 1.25, h: 1.85 }); for (const z of [-1, 1]) it.push({ t: 'raam', n: 'hat_' + r.kies([0, 1, 2, 4]), u: m + z * w * .33, y: y + .35, w: .75, h: 1.05 }); }
  it.push({ t: 'raam', n: 'lub_1', u: m, y: H + .3, w: 1.15, h: 1.6 }); if (G > 4.4) it.push({ t: 'raam', n: 'hat_4', u: m, y: H + G * .55, w: .6, h: .8 }); if (r.kans(.6)) for (const z of [-1, 1]) for (let i = 1; i < lagen; i++) it.push({ t: 'los', n: 'ankerI', u: m + z * w * .17, y: h0 + hv * (i - 1) - .5 });
  return { H, G, k, items: it, top, tp: top === 'trap' ? { t: r.kies([5, 6]), sier: 'geen' } : {}, dak: tint(DAK[r.kies(['oud', 'bruin', 'rood'])], r.tussen(.9, 1.1)), balk: H + 2.6, straat: false, dek: ZAND }; }
function herenhuis(r, w) { // hoge vensters, zandsteen, stoep met treden en een rijke top
  const o = ontwerp(r, w, 2, { lagen: w > 8 ? 3 : r.kies([2, 3, 3]), kleur: r.kies(['rood', 'rood', 'oranje', 'klooster', 'paars', 'room']), top: r.kies(['trap', 'trap', 'krul', 'krul', 'klok', 'kanteel', 'tand']) }), ZK = tint(ZAND, 1.18);
  if (o.top === 'trap') o.tp = { ...o.tp, pinakels: r.kies(['obelisk', 'bol']), sier: 'pin' }; if (r.kans(.6)) o.dak = tint(DAK[r.kies(['blauw', 'zwart'])], r.tussen(.9, 1.1));
  for (const i of o.items) { if (i.t === 'deur') { i.kz = ZK; i.n = 'db_' + (r() * 4 | 0); } if (i.t === 'raam' && /^k/.test(i.n) && i.y > 2) i.boog = r.kans(.75); } if (!o.items.some(i => i.t === 'band' && i.h === .11)) for (let y = 1.6; y < o.H - .3; y += 1.15) o.items.push({ t: 'band', y, h: .12, uit: .02, k: ZK }); if (w > 6 && o.G > 4) o.items.push({ t: 'los', n: 'wapen', u: w / 2, y: o.H - 1.15, w: .7, h: .8 }); return o; }
function armhuis(r, w) { const o = ontwerp(r, w, 0, { lagen: r.kies([1, 1, 1, 1, 2]), kleur: r.kies(['vaal', 'bruin', 'donker', 'vaal', 'wit', 'geel']), top: r.kies(['spits', 'spits', 'punt', 'punt', 'tand']) }); o.items = o.items.filter(i => i.t !== 'band' && i.t !== 'tand' && i.t !== 'nis'); for (const i of o.items) i.boog = false; o.dak = tint(DAK[r.kies(['oud', 'bruin', 'mos', 'mos'])], r.tussen(.8, 1.05)); o.G = Math.min(o.G, w * .75); o.k = tint(o.k, r.tussen(.68, .9)); o.balk = undefined; for (const i of o.items) if (i.t === 'raam' && r.kans(.16)) { i.n = 'hat_4'; i.open = undefined; } armHout(o.items, r); return o; }
export function gevelVoor(wijk, r, w, dwars) {
  let o; if (dwars) { o = ontwerp(r, w, { rijk: 2, markt: 2, arm: 0 }[wijk] ?? 1, { dwars: true, lagen: wijk === 'arm' ? 1 : wijk === 'rijk' || wijk === 'markt' ? 2 : r.kies([1, 1, 2]), ...(wijk === 'arm' ? { kleur: r.kies(['vaal', 'bruin', 'donker', 'wit']) } : {}) }); if (wijk === 'arm') o.dak = DAK[r.kies(['oud', 'bruin', 'mos'])]; }
  else if(w>=5.6 && r.kans(({haven:.21,handel:.16,rijk:.14})[wijk]||0)) o=steenhuis(r,w);
  else if(w>=4.25 && r.kans(({ambacht:.35,arm:.12,handel:.17,haven:.12,burger:.08})[wijk]||0)) o=werkplaats(r,w,wijk);
  else if(wijk==='haven' && r.kans(.57)) o={...pakhuis(r,w),soort:'pakhuis'};
  else if(wijk==='rijk' && w>5) o={...herenhuis(r,w),soort:'herenhuis'};
  else if(wijk==='arm') o={...armhuis(r,w),soort:'klein huis'};
  else if(wijk==='handel' && r.kans(.45)) o={...ontwerp(r,w,2,{lagen:r.kies([2,2,3]),winkel:true,top:r.kies(['trap','tand','spits'])}),soort:'handelshuis'};
  else o=ontwerp(r,w,wijk==='markt'?2:wijk==='haven' && r.kans(.4)?2:1);
  o.soort??=dwars?'dwarshuis':'woonhuis';
  if(o.soort==='werkplaats') o.vak=r.kies(wijk==='haven'?['zeilmaker','kuiper']:['smid','schoenmaker','kuiper','slotenmaker']);
  else if (o.items.some(i => i.n?.startsWith('win'))) o.vak = r.kies(VAKKEN[wijk]); else if (r.kans({ ambacht: .16, haven: .2, handel: .2 }[wijk] || .03)) o.vak = r.kies(VAKKEN[wijk]); return o; }
// ---------- hoe vol Haubois een plek tekent: 0 = open veld of straat, 1 = daken dicht op elkaar ----------
const VOL = STAD.vol, volOp = (x, z) => { const i = (x - VOL.x) / VOL.s | 0, j = (z - VOL.z) / VOL.s | 0; return i < 0 || j < 0 || i >= VOL.n || (j + 1) * VOL.n > VOL.d.length ? 0 : +VOL.d[j * VOL.n + i] / 9; };
const GROEN = STAD.groen.map(q => ({ ...q, x0: Math.min(...q.p.map(a => a[0])), x1: Math.max(...q.p.map(a => a[0])), z0: Math.min(...q.p.map(a => a[1])), z1: Math.max(...q.p.map(a => a[1])) }));
const groenOp = (x, z) => { for (const q of GROEN) if (x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1 && binnen(q.p, x, z)) return q.t; return null; };
const opGroen = R => R.some((q, i) => { const c = R[(i + 1) % 4], m = R[(i + 2) % 4]; return groenOp(q[0], q[1]) || groenOp((q[0] + c[0]) / 2, (q[1] + c[1]) / 2) || groenOp((q[0] + m[0]) / 2, (q[1] + m[1]) / 2); });
const volBij = (f, u, v) => { const q = f(u, 0, v), a = f(u - 2.5, 0, v), b = f(u + 2.5, 0, v); return (volOp(q[0], q[2]) * 2 + volOp(a[0], a[2]) + volOp(b[0], b[2])) / 4; };
const schuif = (f, u, v) => { const o = f(u, 0, v), a = f.richting(1, 0, 0), b = f.richting(0, 0, 1); return kader(o[0], o[2], a[0], a[2], b[0], b[2]); };
const bedrijf = (w, d) => r => { const o = armhuis(r, w), m = w / 2; o.items = [{ t: 'deur', n: 'poort', u: m, y: .05, w: Math.min(2.4, w * .5), h: 2.4, laag: true }, { t: 'raam', n: 'lub_2', u: m, y: o.H + .2, w: 1, h: Math.min(1.3, o.G * .4) }]; o.H = Math.max(o.H, 3); o.straat = false; o.schoorsteen = r.kans(.3) ? undefined : false; return [false, o]; };
const kamer = (w, d) => r => { const o = ontwerp(r, w, 0, { dwars: true, lagen: 1, kleur: r.kies(['vaal', 'wit', 'bruin']) }); return [true, { ...o, G: d * .5, eind: 'spits', kapellen: [], schoorstenen: [w * .5], straat: false }]; };
// rij eenkamerwoningen onder één dak: per woning een deur, een raam en een halve schoorsteen
const armHout = (it, r) => { for (const i of it) { if (i.t === 'deur' && i.n !== 'poort') { if (r.kans(.75)) i.n = r.kies(['dr_0', 'db_0']); const q = r.tussen(.5, .75); i.kl = [q, q * .92, q * .84]; } else if (i.t === 'raam') { const q = r.tussen(.5, .8); i.kl = [q, q * .92, q * .8]; i.dk = tint(ZAND, .55); if (i.open != null && r.kans(.6)) i.open = undefined; } } return it; };
const rijKamers = (w, d, n) => r => { const st = w / n, o = ontwerp(r, st, 0, { dwars: true, lagen: 1, kleur: r.kies(['vaal', 'bruin', 'donker', 'vaal', 'wit']) }), H = r.tussen(2.25, 2.6), it = []; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, u = st * (i + .5); it.push({ t: 'deur', n: 'dr_' + (r() * 4 | 0), u: u - s * st * .22, y: .03, w: .85, h: 1.85, laag: true }, r.kans(.22) ? { t: 'raam', n: 'hat_4', u: u + s * st * .22, y: .95, w: .75, h: .85, dorpel: false } : { t: 'raam', n: r.kies(['kzg', 'kz_0', 'kzg']), u: u + s * st * .22, y: .9, w: .72, h: .95, dorpel: false }); } return [true, { ...o, k: tint(o.k, .8), items: armHout(it, r), H, G: d * r.tussen(.5, .62), dak: tint(DAK[r.kies(['oud', 'mos', 'mos', 'bruin'])], r.tussen(.7, .95)), eind: 'spits', kapellen: [], achter: [], schoorstenen: Array.from({ length: Math.ceil(n / 2) }, (_, i) => Math.min(w - .5, st * (i * 2 + 1))), straat: false }]; };
const achterhuis = (w, d) => r => { const lagen = r.kies([1, 1, 1, 2]), dw = w > d * 1.15 || r.kans(.15), o = ontwerp(r, w, 0, dw ? { dwars: true, lagen } : { lagen }); o.straat = false; if (r.kans(.4)) o.schoorsteen = false; return dw ? [true, { ...o, G: d * r.tussen(.45, .6), wolf: r.kans(.2), eind: 'spits', kapellen: [], schoorstenen: r.kans(.6) ? [w * .1 + .5] : [] }] : [false, o]; };
// siertuin zoals Haubois ze tekent: haag eromheen, vier perken en een pad
function siertuin(b, f, w, d, r) { const H = rgb(r.kies(['#2f3d1c', '#35421f', '#3b4522'])), p = .9; b.hout.doos(f, 0, w, 0, .03, 0, d, rgb('#6b5c40')); for (const [a, c, e, g] of [[0, w, 0, .45], [0, w, d - .45, d], [0, .45, .45, d - .45], [w - .45, w, .45, d - .45]]) b.hout.doos(f, a, c, 0, .85, e, g, H);
  for (const [u0, u1] of [[1.1, w / 2 - p / 2], [w / 2 + p / 2, w - 1.1]]) for (const [v0, v1] of [[1.1, d / 2 - p / 2], [d / 2 + p / 2, d - 1.1]]) { if (u1 - u0 < .8 || v1 - v0 < .8) continue; b.hout.doos(f, u0, u1, 0, .32, v0, v1, tint(H, 1.25)); b.hout.doos(f, u0 + .25, u1 - .25, .3, .38, v0 + .25, v1 - .25, rgb(r.kies(['#5c6a2c', '#7a5a26', '#6a3a22', '#8a7a34', '#4c5a26']))); } b.hout.kolom(f, w / 2, d / 2, 0, 1.3, .35, .1, 7, tint(H, 1.1)); }
// ---------- wat er op de toonbank ligt, per vak ----------
function uitstal(b, f, q, w, d, r, vak) { const K = l => rgb(r.kies(l)), op = (u, r0, r1, h, kl, n = 6) => b.hout.kolom(f, q[0] + d[0] * u, q[2] + d[2] * u, q[1], q[1] + h, r0, r1, n, kl), s = { bakker: [.24, u => op(u, .1, .06, .1, K(['#b8803a', '#c9984e', '#a8702e']), 8)], slager: [.36, u => op(u, .13, .09, .16, K(['#8c2a1c', '#a8483a', '#c98a7a']))], tinnegieter: [.26, u => op(u, .08, .05, r.tussen(.14, .3), K(['#9aa3a6', '#b4bbbd', '#7f8a90']), 8)], schoenmaker: [.22, u => { op(u, .07, .04, .16, K(['#2a1a10', '#4a2e1a', '#1c1612']), 5); }], laken: [.3, u => op(u, .13, .13, .16 + (r() * 3 | 0) * .12, K(['#2f4a5a', '#7a2f20', '#c9b98f', '#4a5a34', '#5a3a4a', '#1f2a3a', '#a8662e']), 8)], boeken: [.17, u => op(u, .09, .09, r.tussen(.16, .28), K(['#6b2a1c', '#4a3a26', '#8a6a34', '#d8ccb0', '#2f3a34']), 4)], apotheek: [.24, u => op(u, .08, .06, r.tussen(.16, .26), K(['#dfe2dc', '#cfd6da', '#8fa3b5']), 8)], hoeden: [.42, u => { op(u, .19, .19, .03, K(['#1b1917', '#3a2f26', '#5a4a3a']), 10); op(u, .1, .08, .2, K(['#1b1917', '#3a2f26']), 8); }], vis: [.2, u => op(u, .1, .05, .06, K(['#9aa6a8', '#b4bdbb', '#7d8a8c', '#c4b49a']), 4)], kleermaker: [.3, u => op(u, .14, .12, r.tussen(.1, .24), K(['#33384a', '#6b3228', '#424b3a', '#d6cbb0']), 6)] }[vak] || [.26, u => op(u, .09, .06, .12, K(['#b8803a', '#8c2a1c', '#6f7a2c', '#d8c48a', '#7a4a24']))]; for (let u = -w / 2 + .15; u < w / 2 - .1; u += s[0] * r.tussen(.85, 1.2)) if (r.kans(.9)) s[1](u); }
// geen huis over het midden van een straat
const straatPunt = new Map(); for (const s of [...KAART.straten, ...STAD.straten]) for (let i = 0; i < s.p.length - 1; i++) { const a = s.p[i], c = s.p[i + 1], L = Math.hypot(c[0] - a[0], c[1] - a[1]); for (let t = 0; t <= L; t += 1) { const x = a[0] + (c[0] - a[0]) * t / L, z = a[1] + (c[1] - a[1]) * t / L, k = Math.floor(x / 12) * 4096 + Math.floor(z / 12); straatPunt.get(k)?.push([x, z]) ?? straatPunt.set(k, [[x, z]]); } }
const opStraat = R => { const X = R.map(q => q[0]), Z = R.map(q => q[1]); for (let u = Math.floor(Math.min(...X) / 12); u <= Math.floor(Math.max(...X) / 12); u++) for (let v = Math.floor(Math.min(...Z) / 12); v <= Math.floor(Math.max(...Z) / 12); v++) for (const q of straatPunt.get(u * 4096 + v) || []) if (binnen(R, q[0], q[1])) return true; return false; };
const PER = 34; // panden per brok
export function bouwBlokken() {
  const brokken = [], info = { rook: [], lantaarn: [], ton: [], waar: [], muur: [], boom: [], heg: [], bleek: [], aantal: 0 }, rk = info.bezet = [], leegtes = [...STAD.open, ...VRIJ, ...ERVEN];
  for (const blok of [...KAART.blokken, ...STAD.blokken]) {
    // Elke straatwand blijft reproduceerbaar wanneer elders een kavel wijzigt.
    const r = toeval([...blok.id].reduce((n, c) => Math.imul(n, 31) + c.charCodeAt(0), 1650));
    const nieuw = !!blok.s, p = blok.p, lots = [], taken = [], voor = [], dun = nieuw ? { stad: 0, voor: .1, tuin: .6, bleek: .72, leer: .5 }[blok.s] ?? .3 : 0, drempel = nieuw && !blok.dicht ? (blok.s === 'stad' ? .22 : blok.s === 'voor' ? .34 : .46) : 0;
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); }
    for (const q of blok.vrij || []) lots.push(q); const vrijhouden = leegtes.filter(q => q.some(e => e[0] > x0 - 40 && e[0] < x1 + 40 && e[1] > z0 - 40 && e[1] < z1 + 40));
    // kavels in vakken van 12 meter, dan hoeft een nieuw huis alleen met zijn buren te worden vergeleken
    const vakken = new Map(), vakVan = (R, doe) => { let a = 1e9, c = -1e9, e = 1e9, g = -1e9; for (const q of R) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); e = Math.min(e, q[1]); g = Math.max(g, q[1]); } for (let u = Math.floor((a - 1) / 12); u <= Math.floor((c + 1) / 12); u++) for (let v = Math.floor((e - 1) / 12); v <= Math.floor((g + 1) / 12); v++) doe(u * 4096 + v); };
    const inVak = R => vakVan(R, k => vakken.get(k)?.push(R) ?? vakken.set(k, [R])); for (const q of lots) inVak(q); lots.push = R => { inVak(R); return Array.prototype.push.call(lots, R); };
    const buurt = R => { const u = new Set(); vakVan(R, k => { for (const q of vakken.get(k) || []) u.add(q); }); return [...u]; };
    const past = (R, ruim) => !opStraat(R) && R.slice(2).every(q => binnen(p, q[0], q[1]) || afstand(p, q) < ruim) && !buurt(R).some(l => overlap(l, R)) && !vrijhouden.some(l => l.length === 4 ? overlap(l, R) : R.some(q => binnen(l, q[0], q[1])));
    // langs een diep staan de voorgevels aan de kade, zoals op Haubois; die huizen gaan dus voor op die aan de zijstraten
    const aanKade = (x, z) => STAD.vaart.some(v => v.n !== 'Oude stadsgracht' && v.p.some((a, i) => { const c = v.p[i + 1]; if (!c) return false; const dx = c[0] - a[0], dz = c[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < v.b / 2 + 22; }));
    const randen = p.map((a, i) => { const c = p[(i + 1) % p.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); return { a, c, L, t: blok.e[i], kade: nieuw && (blok.s === 'stad' || blok.s === 'voor') && blok.e[i] === 'g' && L > 9 && aanKade((a[0] + c[0]) / 2, (a[1] + c[1]) / 2), ax: (c[0] - a[0]) / L, az: (c[1] - a[1]) / L }; }).sort((q, s) => (s.t === 'l') - (q.t === 'l') || s.kade - q.kade || s.L - q.L);
    const gangen = [], kern = !nieuw || blok.s === 'stad', heel = R => R.every(q => binnen(p, q[0], q[1])), muren = [], zet = (f, w, d, plan, vast) => { const zaad = r() * 1e9 | 0, R = voetafdruk(f, w, d); if (!vast && opStraat(R)) return; lots.push(R); rk.push(R); info.aantal++; taken.push({ f, w, d, zaad, plan, x: R[0][0], z: R[0][1] }); };
    // rijen kamers, precies waar Haubois ze tekent
    const kamR = [];
    for (const K of KAMERRIJ) if (K.blok === blok.id) { let { a, b: c } = K; const L = Math.hypot(c[0] - a[0], c[1] - a[1]); let ax = (c[0] - a[0]) / L, az = (c[1] - a[1]) / L, bx = -az, bz = ax; const m = q => binnen(p, (a[0] + c[0]) / 2 + bx * q, (a[1] + c[1]) / 2 + bz * q); if (K.n ? K.n[0] * bx + K.n[1] * bz < 0 : !m(K.off + 2.4)) { bx = -bx; bz = -bz; }
      if (bx * az - bz * ax < 0) { a = K.b; ax = -ax; az = -az; } for (let s = 0; L - s > 6;) { const n = Math.min(r.kies([3, 4, 4, 5]), Math.floor((L - s) / 3.3)), w = n * r.tussen(3.3, 3.6), o = [a[0] + ax * s + bx * K.off, a[1] + az * s + bz * K.off], f = kader(...o, ax, az, bx, bz), d = r.tussen(4.6, 5.3), R = voetafdruk(f, w, d); if (n < 1) break; if (R.slice(2).every(q => binnen(p, q[0], q[1])) && !buurt(R).some(l => overlap(l, R))) { zet(f, w, d, rijKamers(w, d, n)); kamR.push(R); } s += w + (r.kans(.25) ? 1.5 : .02); } }
    for (const e of randen) {
      if (e.t === 'x') continue;
      let bx = -e.az, bz = e.ax; const hx = (e.a[0] + e.c[0]) / 2, hz = (e.a[1] + e.c[1]) / 2; if (!binnen(p, hx + bx * .6, hz + bz * .6)) { bx = -bx; bz = -bz; }
      if (bx * e.az - bz * e.ax < 0) { const t = e.a; e.a = e.c; e.c = t; e.ax = -e.ax; e.az = -e.az; } // zo staan jaartallen nooit in spiegelschrift
      const plek = s => kader(e.a[0] + e.ax * s, e.a[1] + e.az * s, e.ax, e.az, bx, bz);
      if (e.t === 'm') { let u0 = 0; for (let u = 0; u < e.L; u += 3) { const w = Math.min(3, e.L - u), R = voetafdruk(plek(u), w, 1); if (kamR.some(q => overlap(q, R, 0))) { if (u > u0) muren.push([plek(u0), u - u0]); u0 = u + w; } } if (e.L > u0 + .3) muren.push([plek(u0), e.L - u0]); continue; }
      const lang = e.t === 'l'; let s = .05, gat = null;
      const sluit = tot => { if (gat != null && tot - gat > .4) muren.push([plek(gat), tot - gat]); gat = null; };
      const rij = REEKS[e.t] || kadeRij(blok.id, e.a, e.c);
      if (rij) {
        const R0 = rij(r), tot = R0.reduce((q, o) => q + (o.vast ? o.w : 0), 0), los = R0.reduce((q, o) => q + (o.vast ? 0 : o.w), 0), sch = Math.min(1.12, (e.L - .1 - tot) / los);
        for (const o of R0) { const w = o.vast ? o.w : o.w * sch, f = plek(s), diepte = o.d || r.tussen(11, 14); let d = diepte; for (const q of [diepte, diepte * .8, 8, 6]) { d = q; if (past(voetafdruk(f, w, q), 1.4)) break; } zet(f, w, d, r2 => [o.dwars, o.maak(w, r2)], true); s += w; }
      }
      while (e.L - s > 3) {
        const q0 = plek(s)(0, 0, 0), aard = nieuw && !blok.c ? (aardVan(q0[0], q0[2]) ? 1 : 0) : aardVan(q0[0], q0[2]);
        { const q = plek(s)(2.5, 0, 4); if ((drempel && blok.s !== 'stad' && volBij(plek(s), 2.5, 5) < (e.kade ? .12 : drempel)) || groenOp(q[0], q[2])) { gat ??= s; s += 4; continue; } }
        const over = e.L - s; const wijk = wijkVan(q0[0], q0[2]), [wa, wb] = { markt: [5.4, 8.4], rijk: [7, 12], handel: [4.8, 7.2], haven: [5, 7.4], ambacht: [4.4, 6.6], burger: [4.8, 7.4], arm: [3.3, 4.7] }[wijk]; let w = lang ? r.tussen(11, 18) : r.tussen(wa, wb);
        if (kern && !lang && s > 9 && e.L - s > 16 && r.kans({ ambacht: .1, handel: .07, arm: .12, haven: .06 }[wijk] || 0)) { const g = plek(s), R = voetafdruk(g, 1.7, 36); if (heel(R) && !buurt(R).some(l => overlap(l, R)) && !opGroen(R)) { lots.push(R); gangen.push([g, r.kies([-1, 1])]); s += 1.75; continue; } } if (wijk === 'arm' && !lang && over > 11 && r.kans(.42)) { const n = Math.min(r.kies([2, 3, 3, 4]), Math.floor((over - 4) / 3.4)), w3 = n * r.tussen(3.3, 3.6), d3 = r.tussen(4.6, 5.4), g3 = plek(s), R3 = voetafdruk(g3, w3, d3); if (n > 1 && past(R3, 1.1) && !opGroen(R3)) { zet(g3, w3, d3, rijKamers(w3, d3, n)); voor.push([g3, w3, d3, false]); sluit(s); s += w3 + .02; continue; } } if (over - w < (lang ? 8 : 4.2)) w = over < (lang ? 22 : 9) ? over - .05 : over / 2; if (w < 3.3) break;
        const f = plek(s), terug = r.kans(.35) ? r.tussen(.08, .4) : 0, g = kader(f(0, 0, terug)[0], f(0, 0, terug)[2], e.ax, e.az, bx, bz); let ok = false; const breed = lang || (w > 6 && wijk !== 'haven' && r.kans(wijk === 'rijk' ? .3 : aard === 2 ? .12 : .24)) || (wijk === 'arm' && r.kans(.45)), D = breed ? r.tussen(6.8, 9.2) : r.tussen(...({ haven: [18, 28], rijk: [16, 24], arm: [5, 8.5] }[wijk] || [11, 18]));
        for (const d of [D, D * .78, 6.6, 5.2, 4.3]) { const R = voetafdruk(g, w, d); if (!past(R, 1.1) || (d > 6 && opGroen(R))) continue; const eind = s < 1 || over - w < 4 || (gat != null), ar = d < 6 ? 0 : aard, wk = d < 6 ? 'arm' : wijk;
          if (breed && w > 5) zet(g, w, d, r => { const n = Math.max(1, Math.round(w / 6)), dw = w / n, o = gevelVoor(wk, r, n > 1 ? dw : w, true); if (n > 1) { const eerste = o.items.filter(q => q.u < dw + .1); for (let i = 1; i < n; i++) for (const q of eerste) o.items.push({ ...q, u: q.u + i * dw, ...(q.t === 'deur' && r.kans(.5) ? { t: 'raam', n: 'kr2_' + (r() * 5 | 0), y: q.y + .85, h: 1.7, w: 1.1 } : {}) }); }
            const V = w > 8.5 && r.kans(.4) ? { u: w / 2, w: Math.min(4.6, w * .4), G: r.tussen(3.2, 4.4), top: r.kies(['trap', 'krul', 'tand']), tp: {} } : null; if (V) o.items.push({ t: 'raam', n: 'kr2_' + (r() * 5 | 0), u: V.u, y: o.H + .45, w: 1.1, h: 1.5 });
            return [true, { ...o, G: d * r.tussen(.48, .62), hoek: eind, vlaams: V, wolf: r.kans(.15), eind: r.kies(['trap', 'spits', 'spits']), kapellen: V ? [w * .16, w * .84].filter(() => r.kans(.6)) : Array.from({ length: Math.round(w / 4) }, (_, i) => (i + .5) * w / Math.round(w / 4)).filter(() => r.kans(.45)) }]; });
          else zet(g, w, d, r => { const o = gevelVoor(wk, r, w); o.hoek = eind; return [false, o]; });
          voor.push([g, w, d, eind]); ok = true; break; }
        if (ok) { sluit(s); s += w; if (e.L - s > 9 && r.kans(.2)) s += r.tussen(.35, .8); } else { gat ??= s; s += 1.2; }
      }
      gat ??= s; sluit(e.L);
    }
    if (blok.hand) { // van de kaart overgenomen: huizen, heggen, bomen, tuinen en looikuipen
      const vak = (x, z, m) => [[x - m, z - m], [x + m, z - m], [x + m, z + m], [x - m, z + m]], punt = (x, z, teken) => taken.push({ x, z, zaad: r() * 1e9 | 0, teken });
      const vrij = (x, z, m = .8) => { const R = vak(x, z, m); return !opStraat(R) && !buurt(R).some(l => overlap(l, R)); };
      richtIn(blok.id, r, { vrij,
        huis: (f, w, d, dw) => zet(f, w, d, dw ? r => { const o = ontwerp(r, w, 0, { dwars: true, lagen: 1 }); return [true, { ...o, G: d * .6, straat: false }]; } : achterhuis(w, d)),
        heg: (f, w) => { const R = voetafdruk(f, w, .6); info.heg.push([f, w]); info.muur.push(R); lots.push(R); },
        boom: (q, h) => { info.boom.push([q, h]); lots.push(vak(q[0], q[2], .5)); },
        linnen: (f, w) => { lots.push(voetafdruk(f, w, 5.6)); info.bleek.push([f, w]); },
        sier: (f, w, d) => { lots.push(voetafdruk(f, w, d)); const q = f(0, 0, 0); punt(q[0], q[2], (b, i2, r2) => siertuin(b, f, w, d, r2)); },
        kuip: (f, u, v, rond) => { const q = f(u, 0, v); rk.push([[0, 0], [3, 0], [3, 3], [0, 3]].map(([a, c]) => { const o = f(u + a, 0, v + c); return [o[0], o[2]]; })); punt(q[0], q[2], (b, i2, r2) => { const K = rgb(r2.kies(['#2a1a10', '#3a2413', '#1f1a14'])); if (rond) { b.hout.kolom(f, u + 1.5, v + 1.5, 0, .5, 1.4, 1.5, 12, HOUT); b.hout.kolom(f, u + 1.5, v + 1.5, .5, .52, 1.3, 1.3, 12, K); } else { b.hout.doos(f, u, u + 3, 0, .32, v, v + 3, HOUT); b.hout.doos(f, u + .2, u + 2.8, .32, .34, v + .2, v + 2.8, K); } }); } }); }
    const los = (x, z, teken) => taken.push({ x, z, zaad: r() * 1e9 | 0, teken }), mid = f => { const q = f(0, 0, 0); return [q[0], q[2]]; };
    for (const [f, w] of muren) { if (vrijhouden.some(l => [0, .5, 1].some(t => { const q = f(w * t, 0, 0); return binnen(l, q[0], q[2]); }))) continue; if (dun > .4 || (nieuw && r.kans(.35))) { info.heg.push([f, w]); info.muur.push(voetafdruk(f, w, .6)); } else { for (let a = 0; a < w; a += 24) { const g = kader(...mid((u, y, v) => f(u + a, y, v)), ...(q => [q[0], q[2]])(f.richting(1, 0, 0)), ...(q => [q[0], q[2]])(f.richting(0, 0, 1))), l = Math.min(24, w - a); los(...mid(g), (b, i2, r2) => tuinmuur(b, g, l, r2, i2)); } info.muur.push(voetafdruk(f, w, .4)); } }
    // achter de straat: achterhuizen in rijen op dezelfde kavel, zolang de kaart daar daken tekent
    const vrijR = (R, m) => !buurt(R).some(l => overlap(l, R, m)) && !vrijhouden.some(l => l.length === 4 ? overlap(l, R) : R.some(q => binnen(l, q[0], q[1])));
    for (const [g, z] of gangen) { for (let v = r.tussen(13, 17); v < 34;) { const d2 = r.tussen(4, 4.8), w2 = r.tussen(4, 5.2), o = g(z > 0 ? 1.72 : -.02, 0, z > 0 ? v + w2 : v), a = g.richting(0, 0, z > 0 ? -1 : 1), c = g.richting(z, 0, 0), k = kader(o[0], o[2], a[0], a[2], c[0], c[2]), R = voetafdruk(k, w2, d2); if (heel(R) && vrijR(R) && !opGroen(R)) zet(k, w2, d2, kamer(w2, d2)); v += w2; } const q = g(0, 0, 0); los(q[0], q[2], (b, i2, r2) => { b.muur.doos(g, 0, 1.72, 2.5, 3.4, 0, .4, STEEN.bruin, { uv: S, onder: true }); b.hout.doos(g, 0, 1.72, 2.36, 2.5, -.06, .45, HOUT, { onder: true }); }); } // gangen met kamers: eenkamerwoningen achter de straat
    const stand = voor.map(q => q[2]); for (let laag = 0; laag < 5; laag++) voor.forEach(([f, w], i) => { let v = stand[i]; if (v > 60) return; v += laag === 0 ? (r.kans(.25) ? .1 : r.tussen(2.8, 6)) : r.tussen(1.5, 7); const kans = kern ? 1 : volBij(f, w / 2, v + 4); if (kans < .6 || (kern && r.kans([.08, .3, .4, .45, .5][laag]))) { stand[i] = v + 5; return; }
      const w2 = r.kans(.55) ? w : w * r.tussen(.65, .95), u0 = r.kans(.5) ? 0 : w - w2; for (const d2 of [r.tussen(8, 15), 7, 5]) { const g = schuif(f, u0, v), R = voetafdruk(g, w2, d2); if (w2 < 3.2 || !heel(R) || !vrijR(R) || opGroen(R)) continue; zet(g, w2, d2, laag > 0 && r.kans(.5) ? bedrijf(w2, d2) : achterhuis(w2, d2)); stand[i] = v + d2; return; } stand[i] = v + 4; });
    // open plekken: waar de kaart vol is nog een huis in een gang, halfvol een siertuin of moestuin, leeg een boomgaard
    const opp = (x1 - x0) * (z1 - z0), lang2 = randen.slice(0, 2), inGroen = GROEN.filter(q => binnen(p, q.p.reduce((a, c) => a + c[0], 0) / q.p.length, q.p.reduce((a, c) => a + c[1], 0) / q.p.length)); const vak = []; for (const q of inGroen) for (let i = 0; i < (q.x1 - q.x0) * (q.z1 - q.z0) / 3; i++) vak.push(q); const nVak = vak.length;
    // blekerijen: bundels lange lappen linnen naast elkaar, zoals Haubois ze tekent; de plek blijft vrij van tuinen en bomen
    if (blok.s === 'bleek' && !blok.hand) { const rb = toeval(1650); for (const [cx, cz] of STAD.wijk.bleek) for (let i = 0, n = 0; i < 160 && n < 9; i++) { const x = cx + rb.tussen(-60, 60), z = cz + rb.tussen(-48, 48), e = lang2[0], kw = rb.kans(.4), f = kw ? kader(x, z, -e.az, e.ax, -e.ax, -e.az) : kader(x, z, e.ax, e.az, -e.az, e.ax), w = rb.tussen(13, 18), R = voetafdruk(f, w, 5.6); if (!R.every(q => binnen(p, q[0], q[1])) || !heel(R) || !vrijR(R, .6) || opGroen(R)) continue; lots.push(R); info.bleek.push([f, w]); n++; } }
    if (blok.id !== 'B3' && !blok.hand) for (let i = 0; i < nVak + Math.min(opp / 14, 9000); i++) { const B = vak[i], x = B ? r.tussen(B.x0, B.x1) : r.tussen(x0, x1), z = B ? r.tussen(B.z0, B.z1) : r.tussen(z0, z1); if (!binnen(p, x, z)) continue; const e = lang2[B ? 0 : r() * 2 | 0] || lang2[0], f = kader(x, z, e.ax, e.az, -e.az, e.ax), n = volBij(f, 3, 4), g = r(), gt = groenOp(x, z);
      const soort = gt ? { s: 'tuin', b: 'boom', m: 'tuin', o: null }[gt] : kern ? (n > .3 || g < .5 ? 'huis' : 'tuin') : n > .72 ? 'huis' : n > .24 ? 'tuin' : 'boom'; if (!soort || (soort === 'boom' && !gt && (blok.s === 'bleek' || g > .35))) continue;
      const w = soort === 'huis' ? r.tussen(4.2, 7.5) : soort === 'tuin' ? r.tussen(5, 11) : 5.5, d = soort === 'huis' ? r.tussen(5, 13) : soort === 'tuin' ? r.tussen(5, 12) : 5.5, R = voetafdruk(f, w, d); if (!heel(R) || !vrijR(R, soort === 'huis' ? -.3 : -.5) || (soort === 'huis' && opGroen(R)) || (gt && !groenOp(f(w, 0, d)[0], f(w, 0, d)[2]))) continue;
      if (soort === 'huis' && (w > 4.8 || r.kans(.5))) { zet(f, w, d, achterhuis(w, d)); continue; } lots.push(R);
      if (soort === 'huis') { rk.push(R); { los(x, z, (b, i2, r2) => schuur(b, f, w, d, r2, i2)); taken.at(-1).laag = [f, w, d]; } }
      else if (soort === 'boom') info.boom.push([f(w / 2, 0, d / 2), r.tussen(3.8, 5.6)]);
      else if (gt === 's' ? g < .85 : g < .4) los(x, z, (b, i2, r2) => siertuin(b, f, w, d, r2));
      else if (g < .72) { for (const [a, c] of w > 8 && d > 8 ? [[.25, .25], [.75, .3], [.3, .75], [.75, .75]] : [[.5, .5]]) info.boom.push([f(w * a, 0, d * c), r.tussen(3.2, 4.8)]); }
      else if (g < .93) los(x, z, (b, i2, r) => { b.hout.doos(f, 0, w, 0, .22, 0, d, rgb('#3e301e')); for (let q = .5; q < d - .3; q += .8) b.hout.doos(f, .3, w - .3, .2, .42, q, q + .34, rgb(r.kies(['#4c5a26', '#6a6a2c', '#7a5a26', '#3f5230']))); });
      else los(x, z, (b, i2, r) => { for (const u of [.1, w - .1]) b.hout.kolom(f, u, d / 2, 0, 2, .05, .04, 5, HOUT); b.hout.doos(f, .1, w - .1, 1.88, 1.9, d / 2 - .01, d / 2 + .01, rgb('#8a7550')); for (let u = .4; u < w - .8; ) { const q = r.tussen(.45, 1), h = r.tussen(.6, 1.15), kl = rgb(r.kies(['#dcd4c2', '#e6e0d2', '#cfc7b2', '#8a9aa0', '#b09a6a'])); for (const s of [-1, 1]) b.hout.vlak([f(u, 1.89 - h, d / 2 + s * .02 + .06), f(u + q, 1.89 - h, d / 2 + s * .02 + .06), f(u + q, 1.89, d / 2 + s * .02), f(u, 1.89, d / 2 + s * .02)], [[.3, .3], [.31, .3], [.31, .31], [.3, .31]], kl, f.richting(0, 0, s)); u += q + r.tussen(.08, .3); } }); }
    // kavelmuren van achter het voorhuis tot diep in het blok, waar nog plaats is
    voor.forEach(([f, w, d], i) => { if (i % 2) return; const vrijV = v => { const R = voetafdruk(schuif(f, w - .2, v), .4, 1); return heel(R) && vrijR(R, .05) && groenOp(...R[0]) !== 'b'; }; let v = d + .4; for (let stuk = 0; stuk < 3 && v < 55; stuk++) { while (v < 55 && !vrijV(v)) v += 1; let e = v; while (e < 58 && vrijV(e)) e += 1; if (e - v > 3) { const L = e - v, g0 = schuif(f, w - .2, v), a = g0.richting(0, 0, 1), c = g0.richting(-1, 0, 0), o = g0(0, 0, 0), g = kader(o[0], o[2], a[0], a[2], c[0], c[2]), R = voetafdruk(g, L, .3); lots.push(R); info.muur.push(R); if (r.kans(.6)) { const h = r.tussen(1.6, 2.2); los(o[0], o[2], (b, i2, r2) => { const k = zweem(STEEN[r2.kies(['rood', 'donker', 'bruin', 'klooster'])], r2); b.muur.doos(g, 0, L, 0, h, 0, .3, k, { uv: S }); b.hout.doos(g, 0, L, h, h + .1, -.05, .35, ZAND); }); taken.at(-1).muur = [g, L, h]; } else info.heg.push([g, L]); } v = e + 1; } });
    // verdelen in brokken die dicht bij elkaar liggen
    const over = taken.slice(); while (over.length) { const k = over[0]; over.sort((a, b) => Math.hypot(a.x - k.x, a.z - k.z) - Math.hypot(b.x - k.x, b.z - k.z)); const t = over.splice(0, PER * (dun > .4 ? 1.6 : 1) | 0); let mx = 0, mz = 0; for (const q of t) { mx += q.x / t.length; mz += q.z / t.length; } const R = Math.max(...t.map(q => Math.hypot(q.x - mx, q.z - mz))) + 6, laag = new Bak();
      for (const q of t) {
        const begin = laag.p.length, r2 = toeval(q.zaad);
        if (q.laag) {
          const [f, w, d] = q.laag;
          eenvoudig(laag, f, w, d, { H: 2.8, G: w * .6, k: STEEN.bruin, dak: DAK.oud, sv: 1, top: 'spits' }, false);
        } else if (q.muur) {
          const [g, L, h] = q.muur;
          laag.doos(g, 0, L, 0, h, 0, .3, tint(STEEN.bruin, TEGEL * 1.7));
        } else if (q.plan) {
          const [dw, o] = q.plan(r2), [x,,z] = q.f(q.w / 2, 0, 0);
          q.peil = peil(x, z);
          o.sv = q.d * .45;
          const u = eenvoudig(laag, q.f, q.w, q.d, o, dw);
          if (o.schoorsteen !== false && r.kans(.14)) info.rook.push(u.schoorsteen);
          // Een enkele particuliere lamp. Een eigen zaad houdt gevels en erven stabiel.
          const licht = toeval(q.zaad ^ 1681);
          if (o.straat !== false && licht.kans(.004)) info.lantaarn.push(q.f(licht.tussen(.5, q.w - .5), 2.8, -.3));
        }
        ophogen(laag.p, begin, q.peil);
      }
      brokken.push({ x: mx, z: mz, R, laag, teken: function* () {
        const b = nieuweBakken(), i2 = { rook: [], lantaarn: [], ton: [], waar: [] };
        const bakken = Object.values(b);
        for (const q of t) {
          yield;
          const r2 = toeval(q.zaad), begin = bakken.map(bak => bak.p.length);
          if (q.teken) q.teken(b, i2, r2);
          else {
            const [dw, o] = q.plan(r2);
            o.sv = q.d * .45;
            (dw ? dwars : pand)(b, q.f, q.w, q.d, r2, o, i2);
            if (!dw && o.balk) balk(b, q.f, q.w / 2, o.balk);
          }
          bakken.forEach((bak, i) => ophogen(bak.p, begin[i], q.peil));
        }
        const begin = bakken.map(bak => bak.p.length);
        const nul = kader(0, 0, 1, 0, 0, 1), rr = toeval(t[0].zaad + 1); for (const q of i2.ton) { const f = kader(q[0], q[2], 1, 0, 0, 1, q[1]); for (const [y0, y1, a, c] of [[0, .4, .25, .33], [.4, .84, .33, .25]]) b.hout.kolom(f, 0, 0, y0, y1, a, c, 9, rgb('#6a4a30')); } for (const [q, w, d, vk] of i2.waar) uitstal(b, nul, q, w, d, rr, vk);
        bakken.forEach((bak, i) => ophogen(bak.p, begin[i]));
        return b; } }); }
  }
  return { brokken, info };
}
function afstand(p, q) { let m = 1e9; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dz) / (dx * dx + dz * dz))); m = Math.min(m, Math.hypot(q[0] - a[0] - dx * t, q[1] - a[1] - dz * t)); } return m; }
