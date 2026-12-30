// Licht, lucht, mist en weer. Alle materialen delen dezelfde sfeer via `sfeer(materiaal)`.
import * as THREE from 'three';
import { klem, meng, vloei } from './hulp.js';

export const U = {
  uT: { value: 0 }, uZon: { value: new THREE.Vector3(0, 1, 0) }, uZonKleur: { value: new THREE.Color() }, uMistKleur: { value: new THREE.Color() }, uZonMist: { value: new THREE.Color() },
  uTop: { value: new THREE.Color() }, uMist: { value: new THREE.Vector2(.002, .02) }, uNat: { value: 0 }, uAvond: { value: 0 }, uWolk: { value: .5 }, uNacht: { value: 0 }, uWind: { value: 1 },
};
// Eigen toonkleuring: zachte film, schaduwen naar omber, licht naar goud.
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `
vec3 CustomToneMapping( vec3 c ) {
  c *= toneMappingExposure; c = clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
  float l = dot(c,vec3(.2126,.7152,.0722)); c = mix(vec3(l),c,.93);
  return mix(c*vec3(1.,.975,.95)+vec3(.008,.006,.005), c*vec3(1.03,1.,.93), smoothstep(0.,.7,l));
}`);
const mistPars = `
uniform vec3 uZon,uMistKleur,uZonMist,uTop,uZonKleur; uniform vec2 uMist; uniform float uT,uNat,uAvond,uNacht; varying vec3 vNW;
vec3 metMist(vec3 k){ float d=length(vNW); vec3 r=vNW/max(d,.001); float s=uMist.y*r.y; float q=abs(s*d)>1e-3?(1.-exp(-s*d))/s:d;
 float a=1.-exp(-uMist.x*exp(-uMist.y*cameraPosition.y)*q); a=max(a,smoothstep(1500.,4600.,d)*.98); float z=pow(max(dot(r,uZon),0.),5.); return mix(k,mix(uMistKleur,uZonMist,z*.8),clamp(a,0.,1.)); }`;

// opties: vertex/fragment-toevoegingen per materiaal
export function sfeer(m, o = {}) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.uniforms || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vNW; uniform float uT,uWind; ${o.vPars || ''}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${o.vNormaal || ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.vPlek || ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\nvNW = transpose(mat3(viewMatrix))*mvPosition.xyz; ${o.vEind || ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${mistPars}\n${o.fPars || ''}`)
      .replace('#include <map_fragment>', o.fKaart || '#include <map_fragment>')
      .replace('#include <color_fragment>', `#include <color_fragment>\n${o.fKleur || ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${o.fGloed || ''}`)
      .replace('#include <opaque_fragment>', `${o.fEind || ''}\n#include <opaque_fragment>`)
      .replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb = metMist(gl_FragColor.rgb);\n#include <tonemapping_fragment>');
  };
  m.customProgramCacheKey = () => o.sleutel || 'basis';
  return m;
}

const luchtVert = 'varying vec3 vR; void main(){ vR=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }';
const luchtFrag = `
varying vec3 vR; uniform vec3 uZon,uZonKleur,uMistKleur,uZonMist,uTop; uniform float uT,uWolk,uNacht,uWind; 
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float ru(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ float a=.5,s=0.; for(int i=0;i<OCT;i++){ s+=a*ru(p); p=mat2(1.6,1.2,-1.2,1.6)*p+3.1; a*=.5; } return s; }
void main(){
  vec3 r=normalize(vR); float y=max(r.y,0.); float z=max(dot(r,uZon),0.);
  vec3 k=mix(uMistKleur*1.05,uTop,pow(smoothstep(0.,.75,y),.62));
  k+=uZonMist*(pow(z,6.)*.32+pow(z,60.)*.7)*(1.-uNacht*.9);
  k+=uZonKleur*smoothstep(.99955,.9998,dot(r,uZon))*mix(9.,1.2,uNacht)*(1.-uWolk*.6);
  if(uNacht>.01&&r.y>0.){ vec2 q=r.xz/(1.+r.y)*300.; float s=h2(floor(q)); k+=vec3(.8,.85,1.)*step(.9965,s)*smoothstep(.5,.1,length(fract(q)-.5))*uNacht*.8*(1.-uWolk); }
  if(r.y>.005){
    vec2 q=r.xz/(r.y+.16)*1.25+vec2(uT*.0035,uT*.0012)*uWind; vec2 kr=vec2(fb(q*.8),fb(q*.8+7.3)); float n=fb(q+kr*1.15);
    float dek=smoothstep(.80-uWolk*.52,1.0-uWolk*.34,n+.09);
    float n2=fb(q+kr*1.15+uZon.xz*.22*(1.-uZon.y)); float licht=clamp(.5+(n-n2)*3.4,0.,1.);
    vec3 schaduw=mix(uMistKleur*.62,uTop*.72,.38), hel=mix(uMistKleur*1.12,uZonKleur*.42+uMistKleur*.72,.72);
    vec3 w=mix(schaduw,hel,licht*(1.-.45*smoothstep(.55,.95,n)*uWolk)); w+=uZonMist*pow(z,9.)*(1.-dek*.6)*.5*(1.-uNacht);
    k=mix(k,w,dek*smoothstep(.0,.13,r.y)*.96);
  }
  gl_FragColor=vec4(k,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function maakLucht(scene, mooi) {
  const m = new THREE.ShaderMaterial({ vertexShader: luchtVert, fragmentShader: luchtFrag, uniforms: U, side: THREE.BackSide, depthWrite: false, defines: { OCT: mooi ? 5 : 4 } });
  const d = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), m); d.frustumCulled = false; d.renderOrder = 10; scene.add(d);
  const zon = new THREE.DirectionalLight('#fff', 3); zon.castShadow = true; zon.shadow.mapSize.set(2048, 2048); zon.shadow.bias = -.0006; zon.shadow.normalBias = .12;
  const hemel = new THREE.HemisphereLight('#fff', '#543', 1); scene.add(zon, zon.target, hemel);
  return { zon, hemel, koepel: d };
}

const K = (...h) => h.map(q => new THREE.Color(q));
const mengK = (doel, lijst, plekken, e) => { let i = 0; while (i < plekken.length - 2 && e > plekken[i + 1]) i++; return doel.copy(lijst[i]).lerp(lijst[i + 1], vloei(plekken[i], plekken[i + 1], e)); };
// zonshoogte in graden:      nacht      schemer     laag        middag
const PLEK = [-12, -4, 2, 9, 26];
const TOP = K('#0a1226', '#24335a', '#4c6d92', '#4f7ba3', '#5487b5'), HORIZON = K('#141d33', '#58566a', '#cdb48a', '#d3c6a8', '#c3cbc6'), GLOED = K('#0c1220', '#b0532a', '#ff9a45', '#ffcf86', '#fff0cf'), ZON = K('#8fa6d8', '#8fa6d8', '#ff9a52', '#ffc27a', '#ffe9c4');
export const WEER = {
  helder: { wolk: .34, mist: .00022, zon: 1, omg: 1, nat: .04, wind: .7 },
  wolken: { wolk: .6, mist: .00036, zon: .82, omg: 1.05, nat: .13, wind: 1.1 },
  mist: { wolk: .5, mist: .0125, zon: .42, omg: 1.25, nat: .4, wind: .3 },
  regen: { wolk: .97, mist: .0048, zon: .1, omg: 1.05, nat: 1, wind: 1.8 },
};
// Zonnetijd, 20 oktober, 53,2° noorderbreedte.
export function zetLicht(L, uur, weer, stand) {
  const lat = 53.22 * Math.PI / 180, dec = -10.4 * Math.PI / 180, H = (uur - 12) * 15 * Math.PI / 180;
  const sh = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H), el = Math.asin(sh), oost = -Math.cos(dec) * Math.sin(H), noord = Math.sin(dec) * Math.cos(lat) - Math.cos(dec) * Math.sin(lat) * Math.cos(H);
  const e = el * 180 / Math.PI, nacht = 1 - vloei(-9, -2.5, e), w = WEER[weer];
  for (const k in w) stand[k] = stand[k] == null ? w[k] : meng(stand[k], w[k], stand.stap ?? 1);
  const s = stand, dir = U.uZon.value;
  if (nacht > .6) dir.set(-.55, .62, .5).normalize(); else dir.set(oost, Math.max(sh, .035), -noord).normalize();
  mengK(U.uTop.value, TOP, PLEK, e); mengK(U.uMistKleur.value, HORIZON, PLEK, e); mengK(U.uZonMist.value, GLOED, PLEK, e); mengK(U.uZonKleur.value, ZON, PLEK, e);
  const grauw = klem((s.wolk - .62) / .35) * .8, g = new THREE.Color('#8d959a').multiplyScalar(meng(.9, .07, nacht) * meng(.35, 1, vloei(-4, 9, e))); U.uMistKleur.value.lerp(g, grauw); U.uTop.value.lerp(g.clone().multiplyScalar(.75), grauw); U.uZonMist.value.lerp(g, grauw);
  U.uWolk.value = s.wolk; U.uNat.value = s.nat; U.uWind.value = s.wind; U.uNacht.value = nacht; U.uMist.value.set(s.mist, s.mist > .008 ? .03 : .012);
  U.uAvond.value = 1 - vloei(-3, 7, e) * (1 - grauw * .5) ;
  const dag = vloei(-1.5, 7, e), overgang = nacht > .6 ? vloei(.6, 1, nacht) : vloei(-1.5, 1.5, e);
  L.zon.color.copy(U.uZonKleur.value); L.zon.intensity = nacht > .6 ? 2.6 * overgang * (1 - s.wolk * .5) : meng(1.7, 4.4, dag) * overgang * s.zon;
  L.hemel.color.copy(U.uTop.value).lerp(U.uMistKleur.value, .3); L.hemel.groundColor.copy(U.uMistKleur.value).multiply(new THREE.Color('#b08a64')).lerp(U.uZonKleur.value, .08 * dag * s.zon);
  L.hemel.intensity = meng(meng(5.2, 9, nacht), 4.8, dag) * s.omg; return { e, nacht, dag };
}
