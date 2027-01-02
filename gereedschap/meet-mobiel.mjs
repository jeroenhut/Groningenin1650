// Node 24, vanaf de projectmap. Zelfde opbouw en camera's als de site.
// Kleine DOM-vervanger en een renderer die alleen matrices bijwerkt.
// Meet aangeboden driehoeken na frustumselectie, geen FPS of schaduwpassages.
import { registerHooks, createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const url = p=>pathToFileURL(resolve("js",p)).href
const three = url('three.module.min.js')
const shim = `export * from "${three}";
export class WebGLRenderer {
  capabilities = {maxTextureSize: 4096}
  info = {autoReset:false, reset(){},render:{calls:0}}
  shadowMap = {}
  render(s,c) {c.updateMatrixWorld();s.updateMatrixWorld()}
  compile() {}
  setPixelRatio() {}
  setSize() {}
}`;
import {readFileSync} from 'node:fs';
const pagina=readFileSync("index.html","utf8");
const {imports}=JSON.parse(pagina.split('<script type="importmap">')[1].split('</script>')[0])
const van=pathToFileURL(resolve("index.html"))
const mappen=new Map(Object.entries(imports).map(([naam,pad])=>[new URL(naam,van).href,new URL(pad,van).href]))
registerHooks({resolve(naam,ctx,next){if(naam==='three')return {url:ctx.parentURL.includes('/main.js')?'data:text/javascript,'+encodeURIComponent(shim):three,shortCircuit:true};const q=next(naam,ctx); if(mappen.has(q.url)) q.url=mappen.get(q.url);return q}})
const {createCanvas, ImageData, Image} = createRequire(import.meta.url)('@napi-rs/canvas');
const elem = (id='')=>Object.assign(id==='kaartje'||id==='canvas'? createCanvas(8,8):{}, {
  id, firstElementChild:{},lastElementChild:{}, dataset:{},style:{}, classList:{add(){},remove(){},toggle(){},contains(){return false}},children:[],innerHTML:'',
  clientWidth:170, clientHeight:170, focus(){},blur(){},setAttribute(){},addEventListener(e,fn){this['on'+e]=fn},
  append(){}, replaceChildren(){}, querySelector(k){return get(id+' '+k)}, querySelectorAll(){return []},
  getBoundingClientRect(){return {left:0,top:0,width:20,height:30}}, showModal(){this.open=true}, close(){this.open=false}
})
const els={}, get=k=>els[k]??=elem(k)
get('borden').children=Array.from({length:200},()=>elem());let frame
Object.assign(globalThis,{window:globalThis, ImageData,Image, innerWidth:390,innerHeight:844, devicePixelRatio:3,
 addEventListener(){},requestAnimationFrame:cb=>{frame=cb},matchMedia:()=>({matches:true}), location:new URL('https://example.com/?1672'),
 document:Object.assign(elem('doc'),{body:get('body'),getElementById:get,createElement:elem,querySelector:get})});
get('doek').getContext=()=>({})
await import(new URL(pagina.split('<script type="module" src="')[1].split('"')[0],van))
if(!frame) throw Error(get("stand").textContent)
const G=window.GRO,L=G.leven
const {cam,scene,THREE:T}=G;

let t=500;
for(const [route,n] of [[1,0],[1,4],[3,0],[3,9],[5,0],[5,2]]){
  G.gids.wissel(route);
  G.gids.ga(n);
  frame(t+=1000);
  for(let i=0;i<200 && !G.detail(20);i++);
  for(let i=0;i<70;i++)frame(t+=22);
  const frustum=new T.Frustum().setFromProjectionMatrix(
    new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  );
  let aantal=0, driehoeken=0;
  scene.traverseVisible(m=>{
    if(!m.isMesh || m.frustumCulled && !frustum.intersectsObject(m))return;
    const g=m.geometry, instanties=m.count??g.instanceCount??1;
    if(!instanties)return;
    const punten=Math.min(g.index?.count??g.attributes.position.count,g.drawRange.count);
    assert.ok(Number.isFinite(punten*instanties));
    if(m.instanceMatrix)assert.ok(m.count<=m.instanceMatrix.count);
    aantal++;
    driehoeken+=Math.round(punten*instanties/3);
  });
  console.log(get('halte').textContent, aantal,'meshes,',driehoeken,'driehoeken');
  if(L.voer)assert.equal(L.voer.filter(q=>!q.gestremd).length,route===5?0:12);
}

// Controleer de gerealiseerde beer, inclusief zijn breedte van 2,10 m.
// De schuit heeft een halve breedte van 1,40 m, houd ook 50 cm speling.
const beer=G.S.info.beren.find(b=>b.n==='Boterdiep');
if(beer && G.leven.vloot){
  const [[x,z],[u,v]]=beer.lijn, dx=u-x,dz=v-z;
  const {P}=G.leven.vloot.schip.find(s=>s.pad?.naam==='Boterdiep').pad;
  let afstand=Infinity;
  for(let i=1;i<P.length;i++){
    for(let j=0;j<=100;j++){
      const punt=k=>P[i-1][k]+(P[i][k]-P[i-1][k])*j/100;
      const a=punt(0)-x,b=punt(1)-z;
      const t=Math.max(0,Math.min(1,(a*dx+b*dz)/(dx*dx+dz*dz)));
      afstand=Math.min(afstand,Math.hypot(a-t*dx,b-t*dz));
    }
  }
  console.log('Afstand vaaras tot hart van de beer',afstand.toFixed(2),'m');
  assert.ok(afstand>2.95,'Doorvaart bij de beer');
}
