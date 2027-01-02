import { boterKaart } from './boterdiep.js';
import { vaart } from './vaarten.js';
import { fronten, gangen } from './zuidfront.js';
import { ROUTES, poortenroute } from './routes.js';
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
  const punt=q.speld && naarPrent(...q.speld);
  el('grootbeeld').classList.toggle('uitsnede',!!punt);
  if(punt){
    const focus=punt[0]/20+'% '+punt[1]*150/2608+'%';
    im.style.objectPosition=focus;
    im.style.transformOrigin=focus;
    im.style.transform='translate('+(50-punt[0]/20)+'%,'+(50-punt[1]*150/2608)+'%) scale(4)';
  } else { im.style.objectPosition=''; im.style.transform=''; }
  im.alt = p.beschrijving;
  im.src = p.beeld;
  el('grootbeeld').href = p.beeld;
  el('vergelijk').showModal();
  el('vergelijk').scrollTop = 0;
}

// Houd de kijkpunten op hun exacte plaats. Schuif alleen de nummers opzij
// als ze elkaar op de huidige schaal bedekken, ook op een smal scherm.
// Op kleine schermen volgt de uitsnede de gekozen halte.
export const kaartMinimum = route => ({boterdiep:450,handel:460,dag:460,dwingers:390,beren:220,'1672':250})[route.id] || 190;
function tekenFront(){
  const lijn=punten=>'M'+punten.map(([x,z])=>naarPrent(x,z).join(',')).join(' L');
  const pad=gangen.map(lijn).join(' ');
  for(const id of ['grondwerk','loopgraven'])el(id).setAttribute('d',pad);
  el('batterijen').setAttribute('d',fronten.map(({x,z,dx,dz})=>lijn(
    [[-16,-9],[16,-9],[16,9],[-16,9]].map(([u,v])=>[x+dz*u+dx*v,z-dx*u+dz*v])
  )+'Z').join(' '));
}
export function plaatsNummers(plekken, breedte) {
  const punten = plekken.map(p => p && p.map(v => v * breedte / 2000));
  const nummers = punten.map(p => p && [...p]);
  // Geef de twee nabije punten bij de Visserbrug ruimte voor hun lijnen.
  const ruimte = breedte >= 550 ? 72 : 46;
  // Tegengesteld verschuiven houdt ook een groep van drie of vier haltes
  // bij de eigen kijkpunten. Na inzoomen staan de nummers weer op de bron.
  const klem = (x,maat) => Math.max(20,Math.min(maat-20,x));
  for (let ronde=0;ronde<40;ronde++) {
    let verplaatst = false;
    for (let i=0;i<nummers.length;i++) {
      const p=nummers[i];
      if (!p) continue;
      for(let j=0;j<i;j++) {
        const q=nummers[j];
        if (!q) continue;
        const x=p[0]-q[0], y=p[1]-q[1], d=Math.hypot(x,y);
        if(d>=44) continue;
        const stap=(ruimte-d)*.5;
        const dx=d?x/d*stap:stap, dy=d?y/d*stap:0;
        for(const [a,s] of [[p,1],[q,-1]]) {
          a[0]=klem(a[0]+s*dx,breedte);
          a[1]=klem(a[1]+s*dy,breedte*2608/3000);
        }
        verplaatst = true;
      }
    }
    if (!verplaatst) break;
  }
  return nummers;
}

// Hetzelfde verhaal en dezelfde bronnen in de 3D-stad en op de losse kaart.
export function maakGids(bezoek) {
  const atlas = !bezoek, paneel = el('verkenner'), keuze = el('routekeuze');
  const zoek = new URL(location.href).searchParams;
  const aa = zoek.has('aa'), poorten = aa || zoek.has('poorten');
  const speciaal=ROUTES.findIndex(r=>r.id && zoek.has(r.id));
  let nr = speciaal>=0 ? speciaal : poorten ? ROUTES.indexOf(poortenroute) : 0;
  let stap = speciaal>=0 ? Math.max(0,Math.min(ROUTES[nr].haltes.length-1,(Number(zoek.get('halte'))|0)-1)) : aa ? poortenroute.haltes.length-1 : 0, zoom = 1;
  const beginzoom=()=>['boterdiep','1672'].includes(ROUTES[nr].id)?2:1;
  if(atlas)zoom=beginzoom();
  const huidig = () => ROUTES[nr].haltes;
  for (const [i, route] of ROUTES.entries()) {
    const optie = document.createElement('option');
    optie.textContent = route.naam;
    optie.value = String(i);
    keuze.append(optie);
  }
  keuze.value = String(nr);
  paneel.classList.toggle('atlas', atlas);
  el('kaartblad').hidden = !atlas;
  el('vrij').hidden = atlas;
  el('probeer').hidden = !atlas;
  function tekenKaart() {
    const vak = el('prentvlak'), map = el('prentkaart');
    const B = vak.clientWidth, H = vak.clientHeight;
    const w = Math.max(kaartMinimum(ROUTES[nr]), Math.min(B, H * 3000/2608)) * zoom;
    const plekken = huidig().map(q => naarPrent(...(q.speld || q.oog)));
    const [x,y] = plekken[stap] ?? [1000,870];
    const plaats = (v, s, q) => s <= v ? (v-s)/2 : Math.max(v-s, Math.min(0,v/2-q*w/2000));
    map.style.width = w + 'px';
    map.style.left = plaats(B,w,x) + 'px';
    map.style.top = plaats(H,w*2608/3000,y) + 'px';
    const beleg=huidig()[stap].beleg;
    el('werken').style.display=beleg?'block':'none';
    if(beleg)tekenFront();
    // Geen lijn over de Steenmarkt. Elke blauwe lijn volgt precies één diep.
    const diep=ROUTES[nr].id==='boterdiep'?'Boterdiep':ROUTES[nr].id==='handel'?
      ['Haven','Haven','Haven','A',null,'Schuitendiep','Schuitendiep','Damsterdiep','Schuitendiep'][stap]:null;
    el('vaarwater').style.display=diep?'block':'none';
    if(diep){
      const punten=(diep==='Boterdiep'?boterKaart:vaart(diep)).map(p=>naarPrent(...p)).filter(Boolean);
      el('dieplijn').setAttribute('points',punten.map(p=>p.join(',')).join(' '));
      el('vaarwater').setAttribute('aria-label','Aangegeven vaarwater bij deze halte, '+diep);
    }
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
    const kies=el('haltekeuze');
    kies.hidden=!['dwingers','boterdiep','handel','dag'].includes(ROUTES[nr].id);
    if(!kies.hidden){
      kies.replaceChildren(...haltes.map((h,j)=>{
        const optie=document.createElement('option');
        optie.value=String(j);
        optie.textContent=(j+1)+' · '+h.n;
        return optie;
      }));
      kies.value=String(i);
      kies.onchange=()=>ga(+kies.value);
    }
    el('tijdvak').textContent=q.beleg ? (atlas?'1672 · kaart van vóór het beleg':'1672 · beleg op de stad van 1650') : 'Groningen · 1650';
    el('front').hidden=!q.beleg;
    el('salvo').hidden=atlas || !!q.ontzet;
    if(atlas)el('terug1650').onclick=()=>wissel(ROUTES.indexOf(poortenroute));
    el('vrij').textContent=q.lucht?'Vrij vliegen':'Vrij lopen';
    el('bronknop').textContent=q.speld?'Bekijk op de prent':q.beleg?'Bekijk de stad vóór het beleg':'Bekijk de prent';
    paneel.hidden = false;
    el('stap').textContent = 'Halte ' + (i+1) + ' van ' + haltes.length + ' · ' + q.sub;
    el('halte').textContent = q.n;
    el('verhaal').textContent = q.t;
    el('duiding').textContent = (atlas && q.beleg?'De rode lijnen en blokjes zijn een moderne schets van de loopgraven en batterijen op de oudere kaart. ':'')+q.let2;
    el('bewijs').open = atlas;
    el('gidsbronnen').replaceChildren(...q.bron.map(link));
    el('vorige').disabled = i === 0;
    el('volgende').textContent = i+1 === haltes.length ? 'Andere route' : 'Volgende ›';
    el('gids').scrollTop = 0;
    if (atlas) {
      el('probeer').href = ROUTES[nr].id ? '?'+ROUTES[nr].id+'&halte='+(i+1) : ROUTES[nr] === poortenroute ? (q.poort ? '?poorten' : '?aa') : './';
      tekenKaart();
    }
    else bezoek(q);
  }
  function wissel(i) {
    nr = i;
    zoom=beginzoom();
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
  return { start:speciaal>=0 || poorten, terug:()=>wissel(ROUTES.findIndex(q=>q.id==='dwingers')), open: () => ga(stap), sluit, ga, wissel };
}
