const vm=require('vm'), fs=require('fs'),assert=require('assert');
const dir=require('node:path').resolve(__dirname,'..')+'/';
const data=JSON.parse(fs.readFileSync(dir+'data/registry/star-map.json'));
class E {
 constructor(){this.handlers={};this.children=[];this.classList={toggle(){},add(){},remove(){}};this.hidden=false;this.clientWidth=380;this.attrs={};this.value='';}
 set innerHTML(v){this._html=v;for(const k of Object.keys(this))if(k.startsWith('['))delete this[k]}
 get innerHTML(){return this._html}
 addEventListener(k,f){(this.handlers[k]??=[]).push(f)}
 fire(k,e={}){for(const f of this.handlers[k]||[])f(e)}
 setAttribute(k,v){this.attrs[k]=v}
 getAttribute(k){return this.attrs[k]}
 getBoundingClientRect(){return {width:380,left:0,top:0}}
 setPointerCapture(){}
 replaceChildren(){this.children=[]}
 appendChild(x){this.children.push(x)}
 scrollIntoView(){}
 querySelectorAll(s){if(s==='[data-starmap-sys]')return data.systems.map(x=>{let b=new E();b.attrs['data-starmap-sys']=x.id;return b}).concat([Object.assign(new E(),{attrs:{'data-starmap-sys':'overview'}})]).map((x,i)=>this.children[i]??(this.children[i]=x));if(!this.innerHTML?.includes(s.slice(1,-1)))return [];return [this[s]??(this[s]=new E())]}
 getContext(){return new Proxy({createRadialGradient(){return {addColorStop(){}}}},{get(o,k){return o[k]??(()=>{})},set(o,k,v){o[k]=v;return true}})}
}
const elems={}, e=id=>elems[id]??(elems[id]=new E());let mounts=[], destroyed=0,active=[], inspected=0, raf=0,frames=new Map();
const c={console,performance:{now:()=>0},Math,window:{ARCHIVE_STAR_MAP:data,ARCHIVE_APP:{},addEventListener(){},devicePixelRatio:1,VFBOrbital:{mount(host,opts){mounts.push(opts);return {inspect(){inspected++},destroy(){destroyed++},setActive(v){active.push(v)}}}}},document:{hidden:false,getElementById:e,querySelectorAll:()=>[],createElement:()=>new E(),addEventListener(){}},requestAnimationFrame:f=>{frames.set(++raf,f);return raf},cancelAnimationFrame:id=>frames.delete(id),setTimeout(){}};
vm.createContext(c);vm.runInContext(fs.readFileSync(dir+'js/star-map.js','utf8'),c);
const m=c.window.ARCHIVE_APP.starMap;m.init();m.setActive(true);assert.equal(frames.size,1);
for(const f of [...frames.values()]){frames.clear();f()}assert.equal(frames.size,1);

const sys=e('starmap-system-buttons').children;sys[0].fire('click');e('starmap-body-buttons').children[0].fire('click');
let dossier=e('starmap-dossier-body');assert(dossier.innerHTML.includes('ENTER ORBITAL VIEW'));dossier['[data-orbital-scene]'].fire('click');
assert.equal(mounts[0].body.id,'veridian-prime');assert.equal(frames.size,0);assert(e('starmap-atlas-layout').hidden);m.setActive(false);assert.equal(active.at(-1),false);m.setActive(true);assert.equal(active.at(-1),true);mounts[0].onBack();assert.equal(destroyed,1);assert(!e('starmap-atlas-layout').hidden);assert.equal(frames.size,1);
e('starmap-era-select').value='cycle-88';e('starmap-era-select').fire('change');assert(dossier.innerHTML.includes('SWITCH TO BASTION ERA'));assert(!dossier.innerHTML.includes('ENTER ORBITAL VIEW'));
sys[1].fire('click');e('starmap-body-buttons').children[0].fire('click');assert(dossier.innerHTML.includes('ENTER ORBITAL VIEW'));dossier['[data-inspect-bastion]'].fire('click');assert.equal(mounts.at(-1).body.id,'otar');assert.equal(inspected,1);mounts.at(-1).onBack();m.setActive(false);assert.equal(frames.size,0);
m.setActive(true);assert(m.focusLocation('CD-941','otar','cycle-89'));assert.equal(e('starmap-era-select').value,'cycle-89');assert(dossier.innerHTML.includes('O-tar'));assert.equal(e('btn-starmap-play').textContent,'[ PLAY ]');assert(!m.focusLocation('CD-942','otar','cycle-89'));assert(m.focusLocation('RW-19377','aida',null));assert.equal(e('starmap-era-select').value,'cycle-89');assert(dossier.innerHTML.includes('PROJECT AIDA'));
const mapCanvas=e('starmap-canvas');
mapCanvas.fire('pointerdown',{pointerId:1,clientX:80,clientY:100});mapCanvas.fire('pointerdown',{pointerId:2,clientX:160,clientY:100});
mapCanvas.fire('pointermove',{pointerId:2,clientX:210,clientY:100});
mapCanvas.fire('pointerup',{pointerId:2,clientX:210,clientY:100});mapCanvas.fire('pointerup',{pointerId:1,clientX:80,clientY:100});
assert(dossier.innerHTML.includes('PROJECT AIDA'));m.setActive(false);
vm.runInContext(fs.readFileSync(dir+'js/bastion-3d.js','utf8'),c);
for(const quality of [true,false]){const g=c.window.VFBBastion3D.geometry(quality);assert(g.length%30===0);for(let i=0;i<g.length;i+=10){assert(g.slice(i,i+10).every(Number.isFinite));assert(Math.abs(Math.hypot(...g.slice(i+3,i+6))-1)<1e-5)}console.log('mesh',quality?'high':'low',g.length/30,'triangles')}
console.log('PASS: simulated atlas, CD-942 / CD-941, era gating, inspector, sector pause, back navigation, geometry');
