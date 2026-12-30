// Kleine hulpjes: toeval met vaste zaadjes, en een bak om driehoeken in te verzamelen.
import * as THREE from 'three';

export function toeval(zaad) {
  let s = zaad >>> 0;
  const r = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.tussen = (a, b) => a + (b - a) * r();
  r.kies = l => l[Math.floor(r() * l.length)];
  r.kans = p => r() < p;
  return r;
}
export const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const meng = (a, b, t) => a + (b - a) * t;
export const vloei = (a, b, x) => { const t = klem((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const rgb = hex => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
export const tint = (k, f) => [k[0] * f, k[1] * f, k[2] * f];

export function binnen(poly, x, z) {
  let r = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) r = !r;
  }
  return r;
}

// Een kader legt lokale maten (u langs de straat, y omhoog, v naar binnen) om naar de wereld.
export function kader(ox, oz, ax, az, bx, bz, oy = 0) {
  const f = (u, y, v) => [ox + ax * u + bx * v, oy + y, oz + az * u + bz * v];
  f.richting = (u, y, v) => [ax * u + bx * v, y, az * u + bz * v];
  return f;
}
export const kaderHoek = (x, z, hoek, y = 0) => kader(x, z, Math.cos(hoek), -Math.sin(hoek), Math.sin(hoek), Math.cos(hoek), y);

export class Bak {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.l = []; }
  // P: 3 of 4 punten; naar: richting waar het vlak heen moet kijken
  vlak(P, UV, k = [1, 1, 1], naar = null, licht = 0, voet = 1) {
    let ax = P[1][0] - P[0][0], ay = P[1][1] - P[0][1], az = P[1][2] - P[0][2], bx = P[2][0] - P[0][0], by = P[2][1] - P[0][1], bz = P[2][2] - P[0][2];
    let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
    const m = Math.hypot(nx, ny, nz) || 1; nx /= m; ny /= m; nz /= m;
    if (naar && nx * naar[0] + ny * naar[1] + nz * naar[2] < 0) { P = [...P].reverse(); UV = UV && [...UV].reverse(); nx = -nx; ny = -ny; nz = -nz; }
    const orde = P.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2];
    for (const i of orde) {
      const q = P[i], f = q[1] < 0.3 ? voet : 1;
      this.p.push(q[0], q[1], q[2]); this.n.push(nx, ny, nz);
      if (UV) this.u.push(UV[i][0], UV[i][1]); else this.u.push((Math.abs(nx) > 0.6 ? q[2] : q[0]) * 0.5, (Math.abs(ny) > 0.6 ? q[2] : q[1]) * 0.5);
      this.c.push(k[0] * f, k[1] * f, k[2] * f); this.l.push(licht);
    }
  }
  doos(f, u0, u1, y0, y1, v0, v1, k, { onder = false, uv = null } = {}) {
    const h = (y, a, b) => uv ? [[a, y0], [b, y0], [b, y], [a, y]].map(q => [q[0] * uv, q[1] * uv]) : null;
    const F = f.richting;
    this.vlak([f(u0, y0, v0), f(u1, y0, v0), f(u1, y1, v0), f(u0, y1, v0)], h(y1, u0, u1), k, F(0, 0, -1));
    this.vlak([f(u0, y0, v1), f(u1, y0, v1), f(u1, y1, v1), f(u0, y1, v1)], h(y1, u0, u1), k, F(0, 0, 1));
    this.vlak([f(u0, y0, v0), f(u0, y0, v1), f(u0, y1, v1), f(u0, y1, v0)], h(y1, v0, v1), k, F(-1, 0, 0));
    this.vlak([f(u1, y0, v0), f(u1, y0, v1), f(u1, y1, v1), f(u1, y1, v0)], h(y1, v0, v1), k, F(1, 0, 0));
    this.vlak([f(u0, y1, v0), f(u1, y1, v0), f(u1, y1, v1), f(u0, y1, v1)], null, k, [0, 1, 0]);
    if (onder) this.vlak([f(u0, y0, v0), f(u1, y0, v0), f(u1, y0, v1), f(u0, y0, v1)], null, k, [0, -1, 0]);
  }
  // veelhoekige kolom of kegel rond een as
  kolom(f, u, v, y0, y1, r0, r1, n, k, { uv = null, draai = 0, dek = true, heel = false } = {}) {
    for (let i = 0; i < n; i++) {
      const a = draai + (i / n) * Math.PI * 2, b = draai + ((i + 1) / n) * Math.PI * 2, m = (a + b) / 2;
      const q = (h, r, y) => f(u + Math.cos(h) * r, y, v + Math.sin(h) * r);
      const naar = f.richting(Math.cos(m), (r0 - r1) / Math.max(0.01, y1 - y0), Math.sin(m));
      const T = heel ? [[i, 0], [i + 1, 0], [i + 1, 1], [i, 1]] : uv ? [[i * uv, y0 * uv], [(i + 1) * uv, y0 * uv], [(i + 1) * uv, y1 * uv], [i * uv, y1 * uv]] : null;
      if (r1 < 0.01) this.vlak([q(a, r0, y0), q(b, r0, y0), f(u, y1, v)], T && T.slice(0, 3), k, naar);
      else this.vlak([q(a, r0, y0), q(b, r0, y0), q(b, r1, y1), q(a, r1, y1)], T, k, naar);
      if (dek && r1 >= 0.01) this.vlak([q(a, r1, y1), q(b, r1, y1), f(u, y1, v)], null, k, [0, 1, 0]);
    }
  }
  geometrie(metLicht) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    if (metLicht) g.setAttribute('licht', new THREE.Float32BufferAttribute(this.l, 1));
    return g;
  }
  get leeg() { return !this.p.length; }
}

// Losse geometrieën samenvoegen (alleen positie, normaal, kleur en extra kenmerken).
export function voegSamen(delen) {
  const uit = { position: [], normal: [], color: [], poot: [], stof: [] };
  for (const { g, k = [1, 1, 1], poot = [0, 0, 0, 0], stof = 0 } of delen) {
    const h = g.index ? g.toNonIndexed() : g, P = h.attributes.position, N = h.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      uit.position.push(P.getX(i), P.getY(i), P.getZ(i)); uit.normal.push(N.getX(i), N.getY(i), N.getZ(i));
      uit.color.push(...k); uit.poot.push(...poot); uit.stof.push(stof);
    }
  }
  const g = new THREE.BufferGeometry();
  for (const [n, m] of [['position', 3], ['normal', 3], ['color', 3], ['poot', 4], ['stof', 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(uit[n], m));
  return g;
}

// Ovale doorsneden langs een lijn: goed voor paardenlijven, nekken en wambuizen.
export function romp(sneden, zijden = 10) {
  const pos = [], idx = [];
  sneden.forEach((s, i) => {
    const a = sneden[Math.max(0, i - 1)], b = sneden[Math.min(sneden.length - 1, i + 1)];
    let dy = b[0] - a[0], dz = b[1] - a[1]; const m = Math.hypot(dy, dz) || 1; dy /= m; dz /= m;
    for (let j = 0; j < zijden; j++) { const h = (j / zijden) * Math.PI * 2, c = Math.cos(h), t = Math.sin(h); pos.push(c * s[2], s[0] + t * s[3] * dz, s[1] - t * s[3] * dy); }
  });
  for (let i = 0; i < sneden.length - 1; i++) for (let j = 0; j < zijden; j++) { const a = i * zijden + j, b = i * zijden + ((j + 1) % zijden), c = a + zijden, d = b + zijden; idx.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  // naar buiten laten kijken
  const N = g.attributes.normal, P = g.attributes.position; let som = 0;
  for (let i = zijden; i < 2 * zijden; i++) som += N.getX(i) * P.getX(i);
  if (som < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; } g.setIndex(idx); g.computeVertexNormals(); }
  return g;
}

// Zuinige versie voor de huizen dichtbij: vierhoeken delen hun hoekpunten, normalen en kleuren passen in minder geheugen.
const h16 = THREE.DataUtils.toHalfFloat;
export function zuinig(b, metLicht) {
  const { p, n, u, c, l } = b, N = p.length / 3, kies = [], idx = [];
  for (let i = 0; i < N;) { const k = kies.length, a = i * 3; if (i + 6 <= N && p[a] === p[a + 9] && p[a + 1] === p[a + 10] && p[a + 2] === p[a + 11] && p[a + 6] === p[a + 12] && p[a + 7] === p[a + 13] && p[a + 8] === p[a + 14] && u[i * 2] === u[i * 2 + 6] && u[i * 2 + 4] === u[i * 2 + 8]) { kies.push(i, i + 1, i + 2, i + 5); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); i += 6; } else { kies.push(i, i + 1, i + 2); idx.push(k, k + 1, k + 2); i += 3; } }
  const M = kies.length, P = new Float32Array(M * 3), Q = new Int8Array(M * 4), T = new Float32Array(M * 2), C = new Uint16Array(M * 4), L = metLicht && new Float32Array(M);
  for (let j = 0; j < M; j++) { const i = kies[j]; for (let q = 0; q < 3; q++) { P[j * 3 + q] = p[i * 3 + q]; Q[j * 4 + q] = Math.round(n[i * 3 + q] * 127); C[j * 4 + q] = h16(c[i * 3 + q]); } T[j * 2] = u[i * 2]; T[j * 2 + 1] = u[i * 2 + 1]; if (L) L[j] = l[i]; C[j * 4 + 3] = 15360; }
  const g = new THREE.BufferGeometry(); g.setIndex(new THREE.BufferAttribute(M > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1)); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Q, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(T, 2)); g.setAttribute('color', new THREE.Float16BufferAttribute(C, 4)); if (L) g.setAttribute('licht', new THREE.BufferAttribute(L, 1));
  return g;
}
