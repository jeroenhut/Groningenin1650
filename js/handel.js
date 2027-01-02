// De handelszones zijn een interpretatie van de beschreven straatvakken.
// Neem de dichtstbijzijnde marktrand binnen ca. 30 m, ook waar het plein draait.
import { KAART } from './kaart.js';

const randen = [['B9', 0, 'koren'], ['B14', 7, 'vlees'], ['B14', 8, 'vlees'], ['B16', 5, 'boter']].map(([id, i, waar]) => {
  const p = KAART.blokken.find(b => b.id === id).p;
  const [x,z] = p[i], [u,v] = p[(i+1)%p.length];
  return { x, z, dx: u-x, dz: v-z, waar };
});
export function handelsvak(x, z) {
  let m = 30, vak = 'gemengd';
  for (const q of randen) {
    const {dx,dz} = q;
    const t = Math.max(0, Math.min(1, ((x-q.x)*dx + (z-q.z)*dz)/(dx*dx+dz*dz)));
    const d = Math.hypot(x-q.x-t*dx, z-q.z-t*dz);
    if (d < m) { m = d; vak = q.waar; }
  }
  return vak;
}
export function bedrijvigheid(uur) {
  return Math.max(0, Math.min(1, (uur-6)/2, (18-uur)/3));
}
export const vracht = soort => ({
  turf: 'turf', hooi: 'hooi', vaten: 'ton', hout: 'hout', smak: 'kist', praam: 'zak', turfboot: 'turf', boterton: 'ton'
})[soort] ?? null;
