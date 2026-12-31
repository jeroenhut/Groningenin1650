// Houd de titel licht. Na het starten mag de bestemming geleidelijk verder
// gedetailleerd worden. 45 beelden per meting, twee goede metingen vóór groei.
export const STARTBEREIK = 140;
export const TITELMARGE = 35;
export const detailStraal = (beeld, bereik) => ({ mooi: 1200, vlot: 90 })[beeld] ?? bereik;

export function regelKwaliteit({ bereik, dpr, goed }, ms, { raak, beeld, klaar, maxDpr, titel }) {
  if (beeld === 'mooi') return { bereik, dpr, goed: 0 };
  const auto = beeld === 'auto' && !titel;
  const min = raak ? 80 : 100, max = raak ? 420 : 650;
  if (ms > (raak ? 36 : 24)) {
    if (auto && bereik > min) bereik = Math.max(min, Math.round(bereik * .78));
    else dpr = Math.max(Math.min(.65, maxDpr), dpr * .89);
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
