// Haubois op 2000 beeldpunten breed, wereld in meters vanaf de Brede Merckt.
import { STAD } from './stadkaart.js';
const [A,B,C] = STAD.ijking;
export function naarWereld(px,py) {
  let d=Infinity, u=B[0], v=B[1];
  for (const [x,y,a,b] of C) {
    const r=Math.hypot(px-x,py-y);
    d=Math.min(d,r); u-=r*a; v-=r*b;
  }
  const k=Math.max(0,Math.min(1,(230-d)/170));
  return [px*A[0][0]+py*A[1][0]+A[2][0]+k*u-395,
          385-(px*A[0][1]+py*A[1][1]+A[2][1]+k*v)];
}

// Begin bij de affiene inverse en verfijn tot de fout kleiner is dan 1 mm.
// Bij een slecht bepaalde inverse is null veiliger dan een verkeerde positie.
export function naarPrent(x,z) {
  const east=x+395-A[2][0], north=385-z-A[2][1];
  const det=A[0][0]*A[1][1]-A[1][0]*A[0][1];
  let p=(east*A[1][1]-north*A[1][0])/det, q=(north*A[0][0]-east*A[0][1])/det;
  const h=0.01;
  for(let i=0;i<14;i++) {
    const [u,v]=naarWereld(p,q), dx=x-u, dz=z-v;
    if(Math.hypot(dx,dz)<0.001) return [p,q];
    const [u1,v1]=naarWereld(p+h,q), [u2,v2]=naarWereld(p,q+h);
    const a=(u1-u)/h,b=(u2-u)/h,c=(v1-v)/h,d=(v2-v)/h, j=a*d-b*c;
    if(!Number.isFinite(j)||Math.abs(j)<1e-8) return null;
    p+=(dx*d-dz*b)/j; q+=(dz*a-dx*c)/j;
  }
  return null;
}
