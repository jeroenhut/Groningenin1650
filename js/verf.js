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

// Baksteenpatroon als tegel, met hoogte
function steenpatroon(r, h, s, l, b, laag, breed) {
  const k = doek(breed * 8, laag * 24), hk = doek(k.width, k.height), x = ctxVan(k), y = ctxVan(hk);
  x.fillStyle = hsl(h + 12, s * .35, l + 14); x.fillRect(0, 0, k.width, k.height); y.fillStyle = grijs(100); y.fillRect(0, 0, k.width, k.height);
  for (let j = 0; j < 24; j++) for (let i = -1; i < 9; i++) {
    const ox = i * breed + (j % 2 ? breed / 2 : 0), dl = r.tussen(-7, 7) + (r.kans(.08) ? -12 : 0), dh = r.tussen(-5, 5);
    x.fillStyle = hsl(h + dh, s + r.tussen(-8, 6), l + dl); x.fillRect(ox + .6, j * laag + .6, breed - 1.2, laag - 1.2);
    y.fillStyle = grijs(128 + r.tussen(-10, 10)); y.fillRect(ox + .6, j * laag + .6, breed - 1.2, laag - 1.2);
  }
  return [k, hk];
}
function vlekken(x, r, bx, by, b, h, n, kleur, max) { for (let i = 0; i < n; i++) { const px = bx + r() * b, py = by + r() * h, s = r.tussen(20, max), g = x.createRadialGradient(px, py, 0, px, py, s); g.addColorStop(0, kleur); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px - s, py - s, s * 2, s * 2); } }

export const GEVELS = []; // {soort}
export function gevelAtlas() {
  const B = 512, H = 1024, K = doek(B * 4, H * 4), HK = doek(B * 4, H * 4), EK = doek(B * 2, H * 2);
  const x = ctxVan(K), y = ctxVan(HK), e = ctxVan(EK); e.fillStyle = '#000'; e.fillRect(0, 0, EK.width, EK.height); e.scale(.5, .5);
  const stenen = [[14, 46, 38], [10, 42, 32], [20, 44, 42], [28, 38, 46], [8, 40, 29], [36, 34, 52]];
  const soorten = ['trap', 'trap', 'tuit', 'trap', 'hout', 'trap', 'tuit', 'trap', 'trap', 'hout', 'trap', 'tuit', 'trap', 'hout', 'trap', 'achter'];
  const luiken = ['#5b2a20', '#2f4a3a', '#6d4a22', '#33454f', '#7a2f22', '#3d5240'], deuren = ['#3b2a1c', '#28402f', '#5a2219', '#2b3a44'];
  for (let n = 0; n < 16; n++) {
    const r = toeval(1650 + n * 77), soort = soorten[n], ox = (n % 4) * B, oy = Math.floor(n / 4) * H, W = 410; GEVELS.push({ soort });
    const R = (a, b, c, d, k, h) => { if (k) { x.fillStyle = k; x.fillRect(ox + a, oy + b, c, d); } if (h != null) { y.fillStyle = grijs(h); y.fillRect(ox + a, oy + b, c, d); } };
    x.save(); y.save(); e.save(); for (const q of [x, y, e]) { q.beginPath(); q.rect(ox, oy, B, H); q.clip(); }
    const wit = n % 5 === 3 && soort !== 'hout';
    if (soort === 'hout') { // houten gevel: brede delen, geteerd of geverfd
      const [L, hu] = r.kies([[19, 26], [25, 24], [31, 32]]);
      for (let j = 0; j < H; j += 22) { R(0, j, B, 22, hsl(hu + r.tussen(-4, 4), 22, L + r.tussen(-4, 4)), 128); R(0, j + 19, B, 3, 'rgba(0,0,0,.45)', 84); for (let q = 0; q < 5; q++) R(r() * B, j + r() * 18, r.tussen(30, 160), 1, 'rgba(0,0,0,.16)'); }
      for (const j of [W - 8, W + 330]) R(0, j, B, 20, hsl(hu, 22, L - 7), 190);
    } else {
      const s = r.kies(stenen), [pk, ph] = steenpatroon(r, ...s, 0, 5.5, 17), z = new DOMMatrix().translate(ox, oy);
      const p1 = x.createPattern(pk, 'repeat'), p2 = y.createPattern(ph, 'repeat'); p1.setTransform(z); p2.setTransform(z);
      x.fillStyle = p1; x.fillRect(ox, oy, B, H); y.fillStyle = p2; y.fillRect(ox, oy, B, H);
      if (wit) { x.fillStyle = 'rgba(214,204,182,.86)'; x.fillRect(ox, oy, B, H); vlekken(x, r, ox, oy, B, H, 14, 'rgba(120,70,45,.3)', 60); }
      if (soort !== 'achter' && !wit) for (let j = 40; j < H; j += r.kies([92, 118])) R(0, j, B, 9, `rgba(205,188,152,${r.tussen(.55, .85)})`, 150); // speklagen
    }
    vlekken(x, r, ox, oy, B, H, 16, 'rgba(30,20,10,.22)', 130); vlekken(x, r, ox, oy, B, H, 8, 'rgba(235,205,150,.13)', 120);
    const lijst = soort === 'hout' ? '#8d7a5c' : r.kies(['#b9a67f', '#a8916a', '#c9bb98']), luik = r.kies(luiken);
    const glas = (a, b, c, d, kans) => {
      const g = x.createLinearGradient(0, oy + b, 0, oy + b + d); g.addColorStop(0, '#5d6a6c'); g.addColorStop(.35, '#2b3436'); g.addColorStop(1, '#171b1c'); x.fillStyle = g; x.fillRect(ox + a, oy + b, c, d); R(a, b, c, d, null, 62);
      x.strokeStyle = 'rgba(12,12,12,.8)'; x.lineWidth = 1; x.beginPath(); for (let q = a - d; q < a + c; q += 9) { x.moveTo(ox + Math.max(a, q), oy + b + Math.max(0, a - q)); const t = Math.min(d, a + c - q); x.lineTo(ox + q + t, oy + b + t); } for (let q = a; q < a + c + d; q += 9) { const t0 = Math.max(0, q - a - c), t1 = Math.min(d, q - a); if (t1 > t0) { x.moveTo(ox + q - t0, oy + b + t0); x.lineTo(ox + q - t1, oy + b + t1); } } x.stroke();
      if (r.kans(kans)) { const h = e.createLinearGradient(0, oy + b, 0, oy + b + d); h.addColorStop(0, '#b0631c'); h.addColorStop(.6, '#ffb552'); h.addColorStop(1, '#d9842c'); e.fillStyle = h; e.fillRect(ox + a, oy + b, c, d); e.fillStyle = 'rgba(0,0,0,.35)'; for (let q = 0; q < c; q += 9) e.fillRect(ox + a + q, oy + b, 1.5, d); }
    };
    const raam = (a, b, c, d, { luiken = true, boog = true, kans = .6 } = {}) => {
      if (boog && soort !== 'hout') { x.fillStyle = 'rgba(120,50,30,.9)'; x.beginPath(); x.ellipse(ox + a + c / 2, oy + b + 4, c * .62, 26, 0, Math.PI, 0); x.fill(); x.fillStyle = 'rgba(205,188,152,.9)'; for (const q of [-.5, 0, .5]) x.fillRect(ox + a + c / 2 + q * c - 6, oy + b - (q ? 14 : 24), 12, 16); }
      R(a - 9, b - 9, c + 18, d + 18, lijst, 168); glas(a, b, c, d * .44, kans); const by = b + d * .44 + 7, bh = d * .56 - 7;
      const dicht = luiken && r.kans(.28); if (dicht) { R(a, by, c, bh, luik, 150); for (let q = 14; q < c; q += 14) R(a + q, by, 1.5, bh, 'rgba(0,0,0,.4)', 120); } else glas(a, by, c, bh, kans);
      R(a + c / 2 - 4, b, 8, d, lijst, 175); R(a, b + d * .44, c, 7, lijst, 175);
      if (luiken && !dicht) for (const q of [a - 9 - c * .46, a + c + 9]) { R(q, by - 4, c * .46, bh + 10, luik, 200); R(q, by + bh * .2, c * .46, 4, 'rgba(0,0,0,.35)'); R(q, by + bh * .75, c * .46, 4, 'rgba(0,0,0,.35)'); }
      const s = x.createLinearGradient(0, oy + b + d, 0, oy + b + d + 70); s.addColorStop(0, 'rgba(15,10,5,.4)'); s.addColorStop(1, 'rgba(15,10,5,0)'); x.fillStyle = s; x.fillRect(ox + a - 8, oy + b + d + 9, c + 16, 70);
    };
    const deur = (a, c, d) => { const k = r.kies(deuren); R(a - 12, H - d - 14, c + 24, d + 14, lijst, 180); glas(a, H - d, c, 34, .8); R(a, H - d + 40, c, d - 40, k, 96); for (let q = 0; q < c; q += 16) R(a + q, H - d + 40, 2, d - 40, 'rgba(0,0,0,.4)', 84); R(a, H - d + 40 + (d - 40) * .45, c, 4, 'rgba(0,0,0,.6)', 70); R(a + c - 14, H - d * .48, 5, 9, '#b89b52', 190); };
    const anker = (a, b) => { x.strokeStyle = 'rgba(18,16,15,.9)'; x.lineWidth = 5; x.beginPath(); x.moveTo(ox + a, oy + b - 22); x.lineTo(ox + a, oy + b + 22); x.moveTo(ox + a - 8, oy + b - 24); x.quadraticCurveTo(ox + a, oy + b - 12, ox + a + 8, oy + b - 24); x.stroke(); };
    if (soort === 'achter') { raam(110, W + 90, 74, 110, { luiken: false }); raam(320, W + 90, 74, 110, { luiken: false, kans: .3 }); raam(120, W + 340, 80, 130, { luiken: true }); deur(330, 80, 180); raam(218, 220, 70, 90, { luiken: false, kans: .3 }); }
    else {
      const indeling = n % 3;
      if (indeling === 0) { deur(212, 88, 196); raam(48, H - 200, 88, 138); raam(376, H - 200, 88, 138); }
      else if (indeling === 1) { deur(44, 86, 200); R(168, H - 226, 320, 14, '#4a3a28', 200); raam(196, H - 204, 116, 134, { luiken: false, boog: false, kans: .85 }); raam(344, H - 204, 116, 134, { luiken: false, boog: false, kans: .85 }); R(168, H - 60, 320, 60, luik, 150); }
      else { deur(384, 86, 200); R(24, H - 226, 330, 14, '#4a3a28', 200); raam(48, H - 204, 124, 134, { luiken: false, boog: false, kans: .85 }); raam(204, H - 204, 124, 134, { luiken: false, boog: false, kans: .85 }); R(24, H - 60, 330, 60, r.kies(luiken), 150); }
      const ramen = r.kans(.5) ? [92, 330] : [54, 220, 386], br = ramen.length === 2 ? 92 : 72;
      for (const a of ramen) raam(a, W + 176, br, 136); for (const a of ramen) if (r.kans(.8)) raam(a + 4, W + 34, br - 8, 84, { luiken: r.kans(.4), kans: .35 });
      raam(168, 236, 62, 100, { luiken: false, kans: .3 }); raam(284, 236, 62, 100, { luiken: false, kans: .3 });
      R(224, 96, 64, 84, lijst, 170); R(232, 104, 48, 76, luik, 120); R(255, 104, 2, 76, 'rgba(0,0,0,.5)', 90);
      if (soort !== 'hout') { for (const a of [20, 168, 344, 492]) { if (r.kans(.75)) anker(a, W + 142); if (r.kans(.6)) anker(a, W + 356); }
        if (r.kans(.6)) { R(214, W + 126, 84, 38, '#b7a47c', 175); x.fillStyle = '#4a3823'; x.font = '600 24px Georgia,serif'; x.textAlign = 'center'; x.fillText(String(r.kies([1598, 1607, 1613, 1621, 1626, 1634, 1641, 1647])), ox + 256, oy + W + 153); } }
    }
    const v = x.createLinearGradient(0, oy + H - 130, 0, oy + H); v.addColorStop(0, 'rgba(20,14,8,0)'); v.addColorStop(1, 'rgba(20,14,8,.5)'); x.fillStyle = v; x.fillRect(ox, oy + H - 130, B, 130);
    for (const q of [x, y, e]) q.restore();
  }
  return { kleur: plaat(K), relief: relief(HK, 2.4, .5, false), gloed: plaat(EK) };
}
export const atlasUV = (n, u, v) => [((n % 4) + .012 + u * .976) / 4, 1 - (Math.floor(n / 4) + 1 - (.004 + v * .992)) / 4];

export function baksteen() { const r = toeval(5), K = doek(512), HK = doek(512), x = ctxVan(K), y = ctxVan(HK), [a, b] = steenpatroon(r, 13, 34, 40, 0, 512 / 24, 64); x.drawImage(a, 0, 0, 512, 512); y.drawImage(b, 0, 0, 512, 512); vlekken(x, r, 0, 0, 512, 512, 26, 'rgba(30,20,12,.2)', 90); return { kleur: plaat(K, { herhaal: true }), relief: relief(HK, 2) }; }

export function dakpan(lei) {
  const r = toeval(lei ? 9 : 8), N = 512, K = doek(N), HK = doek(N), x = ctxVan(K), y = ctxVan(HK), kol = lei ? 12 : 10, rij = lei ? 14 : 8, b = N / kol, h = N / rij;
  for (let j = 0; j < rij; j++) for (let i = -1; i <= kol; i++) {
    const ox = i * b + (lei && j % 2 ? b / 2 : 0), oy = j * h, L = (lei ? 31 : 41) + r.tussen(-6, 6) + (r.kans(.1) ? -9 : 0), kl = lei ? hsl(205 + r.tussen(-12, 12), 13, L) : hsl(13 + r.tussen(-5, 8), 43 + r.tussen(-12, 6), L);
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

// Bentheimer zandsteen met spitsboognissen (toren) of kloostermoppen met een hoog venster (kerk)
export function steenvak(soort) {
  const r = toeval(soort.length * 31), B = 512, H = 1024, K = doek(B, H), HK = doek(B, H), x = ctxVan(K), y = ctxVan(HK), kerk = soort === 'kerk', raad = soort === 'raad';
  if (kerk) { const [a, b] = steenpatroon(r, 14, 32, 37, 0, 9, 28), p = x.createPattern(a, 'repeat'), q = y.createPattern(b, 'repeat'); x.fillStyle = p; x.fillRect(0, 0, B, H); y.fillStyle = q; y.fillRect(0, 0, B, H); }
  else for (let j = 0; j < H; j += 26) for (let i = -60; i < B; i += 62) { const o = (j / 26) % 2 ? 31 : 0, L = r.tussen(raad ? 52 : 50, raad ? 63 : 61); x.fillStyle = hsl(raad ? 40 : 37, raad ? 36 : 17, L); x.fillRect(i + o, j, 62, 26); x.fillStyle = 'rgba(40,30,18,.3)'; x.fillRect(i + o, j, 62, 1.5); x.fillRect(i + o, j, 1.5, 26); y.fillStyle = grijs(128 + r.tussen(-7, 7)); y.fillRect(i + o, j, 62, 26); y.fillStyle = grijs(100); y.fillRect(i + o, j, 62, 2); y.fillRect(i + o, j, 2, 26); }
  vlekken(x, r, 0, 0, B, H, 26, 'rgba(24,20,16,.3)', 150); vlekken(x, r, 0, 0, B, H, 12, 'rgba(240,215,165,.16)', 130);
  const boog = (q, cx, t, b, onder) => { q.beginPath(); q.moveTo(cx - b, onder); q.lineTo(cx - b, t + b * 1.5); q.quadraticCurveTo(cx - b, t + b * .55, cx, t); q.quadraticCurveTo(cx + b, t + b * .55, cx + b, t + b * 1.5); q.lineTo(cx + b, onder); q.closePath(); };
  const nis = (cx, t, b, onder, glas) => {
    boog(x, cx, t - 16, b + 16, onder); x.fillStyle = kerk ? '#a8987a' : 'rgba(225,208,170,.55)'; x.fill(); boog(y, cx, t - 16, b + 16, onder); y.fillStyle = grijs(185); y.fill();
    boog(x, cx, t, b, onder); const g = x.createLinearGradient(cx - b, 0, cx + b, 0); if (glas) { g.addColorStop(0, '#1c2324'); g.addColorStop(1, '#39464a'); } else { g.addColorStop(0, 'rgba(24,17,11,.78)'); g.addColorStop(.5, 'rgba(50,38,26,.5)'); g.addColorStop(1, 'rgba(70,54,36,.38)'); } x.fillStyle = g; x.fill(); boog(y, cx, t, b, onder); y.fillStyle = grijs(50); y.fill();
    x.save(); y.save(); boog(x, cx, t, b, onder); x.clip(); boog(y, cx, t, b, onder); y.clip(); const kl = kerk ? '#a8987a' : '#b3a283';
    if (glas) { x.strokeStyle = 'rgba(8,8,8,.7)'; x.lineWidth = 1; x.beginPath(); for (let q = -H; q < B + H; q += 11) { x.moveTo(q, 0); x.lineTo(q + H, H); x.moveTo(q, H); x.lineTo(q + H, 0); } x.stroke(); }
    for (const q of [-b / 3, b / 3]) { x.fillStyle = kl; x.fillRect(cx + q - 5, t + b * .8, 10, H); y.fillStyle = grijs(150); y.fillRect(cx + q - 5, t + b * .8, 10, H); }
    x.strokeStyle = kl; y.strokeStyle = grijs(150); for (const q of [x, y]) { q.lineWidth = 9; q.beginPath(); q.arc(cx, t + b * .95, b * .34, 0, 7); q.stroke(); q.beginPath(); q.arc(cx - b * .5, t + b * 1.6, b * .3, 0, 7); q.stroke(); q.beginPath(); q.arc(cx + b * .5, t + b * 1.6, b * .3, 0, 7); q.stroke(); }
    x.restore(); y.restore();
  };
  if (kerk) { nis(256, 150, 118, 820, true); for (const j of [70, 860]) { x.fillStyle = '#a8987a'; x.fillRect(0, j, B, 14); y.fillStyle = grijs(190); y.fillRect(0, j, B, 14); } }
  else if (raad) { for (const j of [60, 420, 760]) { for (const cx of [140, 372]) nis(cx, j + 30, 62, j + 250, true); x.fillStyle = 'rgba(225,208,170,.7)'; x.fillRect(0, j - 22, B, 14); y.fillStyle = grijs(190); y.fillRect(0, j - 22, B, 14); } }
  else { nis(148, 120, 74, 900, false); nis(364, 120, 74, 900, false); for (const j of [30, 930]) { x.fillStyle = 'rgba(222,206,170,.75)'; x.fillRect(0, j, B, 22); y.fillStyle = grijs(205); y.fillRect(0, j, B, 22); } for (const i of [0, 478]) { x.fillStyle = 'rgba(218,202,166,.45)'; x.fillRect(i, 0, 34, H); y.fillStyle = grijs(190); y.fillRect(i, 0, 34, H); } }
  return { kleur: plaat(K, { herhaal: true }), relief: relief(HK, 3) };
}
export function blad() { const r = toeval(12), K = doek(256), x = ctxVan(K); for (let i = 0; i < 210; i++) { const a = r() * 6.3, d = Math.sqrt(r()) * 108; x.save(); x.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); x.rotate(r() * 6.3); const L = r.tussen(58, 96); x.fillStyle = hsl(40, 8, L); x.beginPath(); x.ellipse(0, 0, 11, 6.5, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.moveTo(-10, 0); x.lineTo(10, 0); x.stroke(); x.restore(); } return plaat(K); }
export function rook() { const K = doek(128), x = ctxVan(K), r = toeval(2); for (let i = 0; i < 26; i++) { const a = r() * 6.3, d = r() * 30, px = 64 + Math.cos(a) * d, py = 64 + Math.sin(a) * d, g = x.createRadialGradient(px, py, 0, px, py, 32); g.addColorStop(0, 'rgba(255,255,255,.13)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } return plaat(K); }
export function borden() { // uithangborden: 8 tekens
  const K = doek(1024, 128), x = ctxVan(K), g = ['#1f3b3a', '#6b1f16', '#23405a', '#7a5a1c', '#2e4a2c', '#3a2a20', '#7a2a1a', '#1d2f45'];
  g.forEach((k, i) => { const o = i * 128; x.fillStyle = k; x.fillRect(o, 0, 128, 128); x.strokeStyle = x.fillStyle = '#d9b04e'; x.lineWidth = 6; x.strokeRect(o + 7, 7, 114, 114); x.save(); x.translate(o + 64, 64); x.lineWidth = 5; x.beginPath();
    if (i === 0) { x.moveTo(-34, 14); x.quadraticCurveTo(0, 40, 34, 14); x.closePath(); x.fill(); x.beginPath(); x.moveTo(0, 12); x.lineTo(0, -36); x.lineTo(26, 4); x.closePath(); x.fill(); }
    else if (i === 1) { x.ellipse(-6, 0, 28, 14, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(18, 0); x.lineTo(38, -14); x.lineTo(38, 14); x.closePath(); x.fill(); }
    else if (i === 2) { x.arc(-20, 0, 13, 0, 7); x.stroke(); x.fillRect(-8, -4, 42, 8); x.fillRect(20, 0, 6, 16); x.fillRect(30, 0, 6, 14); }
    else if (i === 3) { x.moveTo(-32, 22); x.lineTo(-36, -18); x.lineTo(-16, 0); x.lineTo(0, -28); x.lineTo(16, 0); x.lineTo(36, -18); x.lineTo(32, 22); x.closePath(); x.fill(); }
    else if (i === 4) { x.ellipse(0, 6, 18, 24, 0, 0, 7); x.fill(); x.beginPath(); x.arc(-24, -22, 16, 0, 1.8); x.stroke(); x.beginPath(); x.arc(24, -22, 16, 1.3, 3.1); x.stroke(); }
    else if (i === 5) { x.moveTo(-14, -34); x.lineTo(10, -34); x.lineTo(10, 8); x.lineTo(34, 18); x.lineTo(34, 30); x.lineTo(-14, 30); x.closePath(); x.fill(); }
    else if (i === 6) { x.moveTo(-28, 22); x.quadraticCurveTo(-16, 8, -16, -10); x.quadraticCurveTo(-14, -32, 0, -32); x.quadraticCurveTo(14, -32, 16, -10); x.quadraticCurveTo(16, 8, 28, 22); x.closePath(); x.fill(); x.beginPath(); x.arc(0, 28, 7, 0, 7); x.fill(); }
    else { x.arc(0, 0, 16, 0, 7); x.fill(); for (let a = 0; a < 12; a++) { x.rotate(Math.PI / 6); x.fillRect(-2, 21, 5, 15); } }
    x.restore(); });
  return plaat(K);
}
