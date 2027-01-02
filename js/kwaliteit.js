// Houd de titel licht. Na het starten mag de bestemming geleidelijk verder
// gedetailleerd worden. Meet 24 beelden op de telefoon en 45 elders, twee goede metingen vóór groei.
export const STARTBEREIK = 140;
export const TITELMARGE = 35;
export const detailStraal = (beeld, bereik) => ({ mooi: 1200, vlot: 90 })[beeld] ?? bereik;

export function regelKwaliteit({ bereik, dpr, goed }, ms, { raak, beeld, klaar, maxDpr, titel }) {
  if (beeld === 'mooi') return { bereik, dpr, goed: 0 };
  const auto = beeld === 'auto' && !titel;
  const min = raak ? 72 : 100, max = raak ? 185 : 650;
  if (ms > (raak ? 34 : 24)) {
    if (auto && bereik > min) bereik = Math.max(min, Math.round(bereik * .78));
    if (!auto || bereik<=min || raak && ms>45) dpr = Math.max(Math.min(.65, maxDpr), dpr * .89);
    goed = 0;
  } else if (ms < (raak ? 21 : 18.5) && klaar) {
    if (++goed >= 2) {
      if (dpr < maxDpr - .01) dpr = Math.min(maxDpr, dpr * 1.06);
      else if (auto && bereik < max) bereik = Math.min(max, Math.round(bereik * 1.14));
      goed = 0;
    }
  } else goed = 0;
  return { bereik, dpr, goed };
}

// De meter telt CSS-pixels. Op een telefoon met DPR 3 kan het oppervlak
// van een framebuffer veel groter zijn dan dat van het scherm in CSS.
export function pixelgrens(beeld,raak,dpr,w,h){
  if(beeld==='mooi')return Math.min(dpr,2);
  if(!raak)return Math.min(dpr,beeld==='vlot'?.8:1.5);
  const vlot=beeld==='vlot';
  return Math.min(dpr,vlot?.8:1.35,Math.sqrt((vlot?400000:850000)/Math.max(1,w*h)));
}
