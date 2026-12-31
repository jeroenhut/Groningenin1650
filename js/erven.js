// Plekken bij benadering, in de bouwblokken van het model. De school ligt
// aan de Singelstraat, achter het latere voorgebouw aan het Martinikerkhof.
function erf(x, z, dx, dz, breed, diep) {
  const L = Math.hypot(dx, dz), a = dx/L, b = dz/L;
  const punt = (u, v) => [x + a*u + b*v, z + b*u - a*v];
  const grens = [punt(-.7, -1), punt(breed+.7, -1), punt(breed+.7, diep+1), punt(-.7, diep+1)];
  return { punt, grens, assen: [x, z, a, b, b, -a], breed, diep };
}
export const SCHOOL = erf(189, -126, -38, -67, 29, 11);
export const TUIN = erf(-685, -394.3, 200.88, -117.99, 34, 49);
export const ERVEN = [SCHOOL.grens, TUIN.grens];
