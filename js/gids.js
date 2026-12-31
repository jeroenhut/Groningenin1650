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
    const w = Math.min(B, H * 3000/2608) * zoom;
    const plekken = huidig().map(q => naarPrent(...q.oog));
    const [x,y] = plekken[stap] ?? [1000,870];
    const plaats = (v, s, q) => s <= v ? (v-s)/2 : Math.max(v-s, Math.min(0,v/2-q*w/2000));
    map.style.width = w + 'px';
    map.style.left = plaats(B,w,x) + 'px';
    map.style.top = plaats(H,w*2608/3000,y) + 'px';
    el('spelden').replaceChildren();
    plekken.forEach((plek,i) => {
      if (!plek) return;
      const knop = document.createElement('button');
      knop.style.left = plek[0]/20 + '%';
      knop.style.top = plek[1]*3000/2608/20 + '%';
      knop.textContent = String(i+1);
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
