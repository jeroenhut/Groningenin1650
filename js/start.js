// Houd de kaart beschikbaar als de computer geen WebGL 2 ondersteunt.
import { maakGids } from './gids.js';
const el = id => document.getElementById(id);
const zoek = new URL(location.href).searchParams;
const kaart = zoek.has('kaart');
function atlas(tekst) {
  for (const id of ['titel','doek','rand','scherm']) el(id).hidden = true;
  el('kaartreden').textContent = tekst;
  maakGids().open();
}
if (kaart) atlas('Ontdek de stad op de kaart van Egbert Haubois.');
else {
  let gl;
  try {
    gl = el('doek').getContext('webgl2', { antialias: true, powerPreference: 'high-performance' });
  } catch { /* De kaart werkt ook als de browser de context weigert. */ }
  if (!gl) atlas('Deze browser biedt geen WebGL 2. Volg de wandelingen op de kaart.');
  else {
    try {
      await import('./main.js');
    } catch (e) {
      console.error(e);
      atlas('De 3D-stad kon niet starten. De wandelingen zijn beschikbaar op de kaart.');
    }
  }
}
