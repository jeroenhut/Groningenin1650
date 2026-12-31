// Proefprofiel van de hoge binnenstad naar de lage kades. Lokale modelmeters,
// geen NAP of gereconstrueerde opmeting. De overgangen blijven binnen de diepen.
function helling(t) {
  return t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
}
export function peil(x, z) {
  if (x <= -490 || x >= 258 || z <= -245 || z >= 290) return 0;
  const west = helling((x + 490 + Math.min(0, z + 100) * 1.65) / 370);
  const oost = helling((258 - x + Math.min(0, z + 65) * .64) / 125);
  return 2.4 * west * oost * helling((z + 245) / 108) * helling((290 - z) / 190);
}

// Gewone panden krijgen één vloerpeil in beide detailstanden. Trek de voet
// van een muur door tot onder de straat. Erven en los straatwerk volgen de grond.
export function ophogen(p, begin = 0, vloer) {
  for (let i = begin; i < p.length; i += 3) {
    const y = p[i + 1];
    if (vloer == null) p[i + 1] = y + peil(p[i], p[i + 2]);
    else if (y < .015 && (vloer || peil(p[i], p[i + 2])))
      p[i + 1] = y + Math.min(vloer, peil(p[i], p[i + 2])) - .015;
    else p[i + 1] = y + vloer;
  }
}
