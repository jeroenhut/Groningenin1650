import { ROUTES } from './routes.js';
import { naarPrent } from './kaartprojectie.js';

const el = id => document.getElementById(id);
function link([tekst, url]) {
  const a = document.createElement('a');
  a.href = url;
  a.textContent = tekst;
  a.target = '_blank';
  a.rel = 'noopener';
  return a;
}
export function bekijkPrent(q) {
  const p = q.prent, im = el('vergelijkbeeld');
  el('prentkop').textContent = q.n;
  el('bijschrift').textContent = p.beschrijving;
  el('datering').textContent = p.datum;
  el('maker').replaceChildren(link(p.archief));
  im.alt = p.beschrijving;
  im.src = p.beeld;
  el('grootbeeld').href = p.beeld;
  el('vergelijk').showModal();
  el('vergelijk').scrollTop = 0;
}

// Houd de kijkpunten op hun exacte plaats. Schuif alleen de nummers opzij
// als ze elkaar op de huidige schaal bedekken, ook op een smal scherm.
export function plaatsNummers(plekken, breedte) {
  const punten = plekken.map(p => p && p.map(v => v * breedte / 2000));
  const nummers = [];
  for (const p of punten) {
    if (!p) { nummers.push(null); continue; }
    const [x,y] = p;
    const buren = punten.filter(q => q && q !== p);
    const afstand = ([u,v]) => Math.hypot(u-x,v-y);
    const buur = buren.sort((a,b) => afstand(a)-afstand(b))[0];
    let plek = p;
    if (buur && (afstand(buur) < 44 || nummers.some(q => q && afstand(q) < 44))) {
      const weg = Math.atan2(y-buur[1],x-buur[0]);
      // Kijk eerst van de buur af en draai zo nodig naar vrije ruimte.
      zoek: for (const r of [34,48,64]) for (const k of [0,1,-1,2,-2,3,-3,4]) {
        const hoek = weg + k*Math.PI/4;
        const a = x + r*Math.cos(hoek), b = y + r*Math.sin(hoek);
        if (a<20 || b<20 || a>breedte-20 || b>breedte*2608/3000-20) continue;
        if (nummers.some(q => q && Math.hypot(a-q[0],b-q[1]) < 44)) continue;
        if (buren.some(q => Math.hypot(a-q[0],b-q[1]) < 23)) continue;
        plek = [a,b];
        break zoek;
      }
    }
    nummers.push(plek);
  }
  return nummers;
}

// Hetzelfde verhaal en dezelfde bronnen in de 3D-stad en op de losse kaart.
export function maakGids(bezoek) {
  const atlas = !bezoek, paneel = el('verkenner'), keuze = el('routekeuze');
  let nr = 0, stap = 0, zoom = 1;
  const huidig = () => ROUTES[nr].haltes;
  for (const [i, route] of ROUTES.entries()) {
    const optie = document.createElement('option');
    optie.textContent = route.naam;
    optie.value = String(i);
    keuze.append(optie);
  }
  paneel.classList.toggle('atlas', atlas);
  el('kaartblad').hidden = !atlas;
  el('vrij').hidden = atlas;
  el('probeer').hidden = !atlas;
  function tekenKaart() {
    const vak = el('prentvlak'), map = el('prentkaart');
    const B = vak.clientWidth, H = vak.clientHeight;
    const w = Math.max(190, Math.min(B, H * 3000/2608)) * zoom;
    const plekken = huidig().map(q => naarPrent(...q.oog));
    const [x,y] = plekken[stap] ?? [1000,870];
    const plaats = (v, s, q) => s <= v ? (v-s)/2 : Math.max(v-s, Math.min(0,v/2-q*w/2000));
    map.style.width = w + 'px';
    map.style.left = plaats(B,w,x) + 'px';
    map.style.top = plaats(H,w*2608/3000,y) + 'px';
    el('spelden').replaceChildren();
    plaatsNummers(plekken,w).forEach((plek,i) => {
      if (!plek) return;
      const knop = document.createElement('button');
      knop.style.left = plek[0] + 'px';
      knop.style.top = plek[1] + 'px';
      knop.textContent = String(i+1);
      const dx = plekken[i][0]*w/2000-plek[0], dy = plekken[i][1]*w/2000-plek[1];
      const lengte = Math.hypot(dx,dy);
      if (lengte > 18) {
        const lijn = document.createElement('span');
        lijn.style.width = (lengte-18) + 'px';
        lijn.style.transform = 'rotate('+Math.atan2(dy,dx)+'rad) translateX(18px)';
        knop.append(lijn);
      }
      const titel = (i+1) + '. ' + huidig()[i].n;
      knop.title = titel;
      knop.setAttribute('aria-label', titel);
      knop.setAttribute('aria-pressed', String(i === stap));
      knop.addEventListener('click', () => ga(i));
      el('spelden').append(knop);
    });
    el('verderaf').disabled = zoom === 1;
    el('dichterbij').disabled = zoom === 8;
  }
  function ga(i) {
    const haltes = huidig(), q = haltes[i];
    stap = i;
    paneel.hidden = false;
    el('stap').textContent = 'Halte ' + (i+1) + ' van ' + haltes.length + ' · ' + q.sub;
    el('halte').textContent = q.n;
    el('verhaal').textContent = q.t;
    el('duiding').textContent = q.let2;
    el('bewijs').open = atlas;
    el('gidsbronnen').replaceChildren(...q.bron.map(link));
    el('vorige').disabled = i === 0;
    el('volgende').textContent = i+1 === haltes.length ? 'Andere route' : 'Volgende ›';
    el('gids').scrollTop = 0;
    if (atlas) tekenKaart();
    else bezoek(q);
  }
  function wissel(i) {
    nr = i;
    keuze.value = String(nr);
    ga(0);
  }
  if (atlas) {
    el('prentfoto').src = 'haubois.jpg';
    el('dichterbij').onclick = () => { zoom = Math.min(8, zoom*2); tekenKaart(); };
    el('verderaf').onclick = () => { zoom = Math.max(1, zoom/2); tekenKaart(); };
    addEventListener('resize', tekenKaart);
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(tekenKaart).observe(el('prentvlak'));
  }
  el('bronknop').onclick = () => bekijkPrent(huidig()[stap]);
  el('vorige').onclick = () => ga(Math.max(0, stap-1));
  el('volgende').onclick = () => stap+1 < huidig().length ? ga(stap+1) : wissel((nr+1)%ROUTES.length);
  keuze.onchange = () => wissel(+keuze.value);
  const sluit = () => { paneel.hidden = true; el('doek').focus(); };
  el('vrij').onclick = sluit;
  return { open: () => ga(stap), sluit, ga, wissel };
}
