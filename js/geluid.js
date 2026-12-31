// Al het geluid wordt ter plekke gemaakt: wind, marktgeroezemoes, stappen, hoeven en de klok.
let ac, uit, wind, volk, regen, water, volgendeSlag = 0;
export const geluid = { aan: true };
function ruis(sec = 3) { const b = ac.createBuffer(1, ac.sampleRate * sec, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * .97 + (Math.random() * 2 - 1) * .03; d[i] = l * 9; } return b; }
function laag(buf, type, f, q, v) { const s = ac.createBufferSource(), fi = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; s.loop = true; fi.type = type; fi.frequency.value = f; fi.Q.value = q; g.gain.value = v; s.connect(fi).connect(g).connect(uit); s.start(); return { g, fi, s }; }
export function startGeluid() {
  if (ac) { ac.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); uit = ac.createGain(); uit.gain.value = geluid.aan ? .8 : 0; uit.connect(ac.destination);
  const b = ruis(); water = laag(b, 'bandpass', 970, 1.8, 0); wind = laag(b, 'lowpass', 420, .6, .0); regen = laag(b, 'highpass', 1800, .3, 0); volk = [laag(ruis(2.3), 'bandpass', 480, 3, 0), laag(ruis(3.7), 'bandpass', 760, 4, 0), laag(ruis(4.1), 'bandpass', 1150, 5, 0)];
}
export function zetGeluid(aan) { geluid.aan = aan; if (ac) uit.gain.setTargetAtTime(aan ? .8 : 0, ac.currentTime, .1); }
export function omgeving(hoogte, drukte, kracht, nat, dag, kade = 100, werf = 100) {
  if (!ac) return; const t = ac.currentTime; wind.g.gain.setTargetAtTime(.05 + kracht * .05 + Math.min(.35, hoogte * .004), t, .6); wind.fi.frequency.setTargetAtTime(300 + kracht * 160 + Math.sin(t * .37) * 120 + hoogte * 2, t, .8); regen.g.gain.setTargetAtTime(nat > .7 ? .22 * (nat - .6) : 0, t, .8);
  const nabij = Math.max(0, 1-kade/43);
  water.g.gain.setTargetAtTime(nabij * (.085 + .042*Math.sin(t*1.7)), t, .45);
  if (geluid.aan && dag > .25 && werf < 58 && t > volgendeSlag) {
    volgendeSlag = t + (Math.random() < .18 ? 2.8 : .56 + Math.random()*.17);
    const bron = ac.createBufferSource(), filter = ac.createBiquadFilter(), g = ac.createGain();
    bron.buffer = water.s.buffer;
    filter.type = 'bandpass';
    filter.frequency.value = 650 + Math.random()*90;
    filter.Q.value = 4;
    g.gain.setValueAtTime(.8 * (1-werf/58), t);
    g.gain.exponentialRampToValueAtTime(.0001, t+.14);
    bron.connect(filter).connect(g).connect(uit);
    bron.start(t, .2, .15);
  }
  volk.forEach((l, i) => l.g.gain.setTargetAtTime(drukte * dag * (.16 + .1 * Math.sin(t * (2.1 + i * 1.3) + i * 2)) * Math.max(0, 1 - hoogte / 45), t, .18));
}
export function stap(hoef, hard = 1) {
  if (!ac || !geluid.aan) return; const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), b = ac.createBuffer(1, ac.sampleRate * .09, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / d.length * (hoef ? 16 : 9));
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = hoef ? 900 + Math.random() * 500 : 240 + Math.random() * 120; f.Q.value = hoef ? 3.5 : 1.2; g.gain.value = (hoef ? .75 : .32) * hard; s.connect(f).connect(g).connect(uit); s.start(t);
}
export function klok(slagen, afstand = 60) {
  if (!ac || !geluid.aan) return; const v = Math.min(.34, 26 / (afstand + 40));
  for (let n = 0; n < slagen; n++) { const t = ac.currentTime + .1 + n * 2.1; [[.5, 1, 9], [1, .8, 6], [1.19, .55, 4.5], [1.5, .4, 3.2], [2, .65, 3], [2.52, .25, 1.8], [3.01, .2, 1.3], [4.1, .12, .8]].forEach(([q, a, d]) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 164 * q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a * v * .45, t + .012); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g).connect(uit); o.start(t); o.stop(t + d + .1); }); }
}

// een kanonschot: de knal komt later aan naarmate je verder weg staat, en rommelt na over de stad
export function knal(afstand = 30) {
  if (!ac || !geluid.aan) return; const t = ac.currentTime + Math.min(5, afstand / 340), v = Math.min(1.5, 60 / (afstand + 34)), ver = Math.min(1, afstand / 500), b = ac.createBuffer(1, ac.sampleRate * 3.4, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { const q = i / ac.sampleRate; l = l * .93 + (Math.random() * 2 - 1) * .07; d[i] = ((Math.random() * 2 - 1) * Math.exp(-q * 26) * (1 - ver) + l * 6 * (Math.exp(-q * 5) + .3 * Math.exp(-Math.pow((q - .55) * 3.4, 2)) + .16 * Math.exp(-q * 1.2))) * Math.min(1, q * 400); }
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), o = ac.createOscillator(), h = ac.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = 3200 - ver * 2700; g.gain.value = v; s.connect(f).connect(g).connect(uit); s.start(t); o.frequency.setValueAtTime(92, t); o.frequency.exponentialRampToValueAtTime(30, t + .5); h.gain.setValueAtTime(0, t); h.gain.linearRampToValueAtTime(v * .9, t + .008); h.gain.exponentialRampToValueAtTime(.0005, t + .8); o.connect(h).connect(uit); o.start(t); o.stop(t + .9);
}
// knarsend hout en kettingen van een ophaalbrug
export function piep(afstand = 20) {
  if (!ac || !geluid.aan) return; const t = ac.currentTime, v = Math.min(.2, 4 / (afstand + 12)), o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(), q = 90 + Math.random() * 60; o.type = 'sawtooth'; o.frequency.setValueAtTime(q, t); o.frequency.linearRampToValueAtTime(q * (1.1 + Math.random() * .5), t + .3); f.type = 'bandpass'; f.frequency.value = 700 + Math.random() * 700; f.Q.value = 7; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .05); g.gain.exponentialRampToValueAtTime(.0004, t + .42); o.connect(f).connect(g).connect(uit); o.start(t); o.stop(t + .45); for (let i = 0; i < 3; i++) { const u = ac.createOscillator(), k = ac.createGain(), s = t + i * .13 + Math.random() * .05; u.frequency.value = 1900 + Math.random() * 1500; k.gain.setValueAtTime(v * .16, s); k.gain.exponentialRampToValueAtTime(.0002, s + .06); u.connect(k).connect(uit); u.start(s); u.stop(s + .07); }
}
