const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const dir=require('node:path').resolve(__dirname,'..')+'/';
const {createCanvas}=require('@napi-rs/canvas');
class El{
 constructor(name=''){this.name=name;this.hidden=name==='.vfb3-panel'||name==='.vfb-survey-panel';this.children=[];this.handlers={};this.clientWidth=390;this.clientHeight=340;this.isConnected=true;this.style={};this.dataset={};this.attrs={};this.classList={add(){},toggle(){}};}
 set innerHTML(x){this.html=x;this.nodes={};}
 querySelector(s){if(!this.nodes)this.nodes={};if(!this.nodes[s])this.nodes[s]=new El(s);return this.nodes[s]}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,f){this.handlers[k]=f}
 removeEventListener(k){delete this.handlers[k]}
 click(b){this.handlers.click({target:{closest:()=>b}})}
 append(b){this.children.push(b)} scrollIntoView(){}
 getContext(){this.real=createCanvas(390,340);return this.real.getContext('2d')}
 getBoundingClientRect(){return {left:0,top:0}}
}
let frames=new Map(),i=0,opts,active=[],destroyed=0;const win={VFBBastion3D:{mount(_,o){opts=o;return {destroy(){destroyed++},setActive(a){active.push(a)}}}}};
const c={window:win,document:{hidden:false,createElement:()=>new El(),addEventListener(){},removeEventListener(){}},devicePixelRatio:1,performance:{now:()=>100},ResizeObserver:class{observe(){}disconnect(){}},requestAnimationFrame(fn){frames.set(++i,fn);return i},cancelAnimationFrame(i){frames.delete(i)}};
vm.createContext(c);vm.runInContext(fs.readFileSync(dir+'js/orbital-engine.js','utf8'),c);
let root=new El(),scene=win.VFBOrbital.mount(root,{body:{id:'veridian-prime',name:'Veridian Prime'},era:{key:'cycle-75',label:'Cycle 75'}}),panel=root.querySelector('.vfb3-panel');panel.hidden=true;
const flush=()=>{let curr=[...frames.values()];frames.clear();for(const f of curr)f(110)};
flush();assert.equal(frames.size,1);assert.equal(root.querySelector('[data-orbit="energy"]').hidden,false);
if(process.env.QA_DIR)fs.writeFileSync(process.env.QA_DIR+'/orbit.png',root.querySelector('canvas').real.toBuffer('image/png'));
scene.inspect();assert.equal(opts.geothermal,true);assert.equal(frames.size,0);scene.setActive(false);assert.equal(active.at(-1),false);scene.destroy();assert.equal(destroyed,1);
root=new El();scene=win.VFBOrbital.mount(root,{body:{id:'otar',name:'O-tar'},era:{key:'cycle-88'}});assert(root.querySelector('[data-orbit="energy"]').hidden);assert(root.querySelector('.vfb3-panel').querySelector('[data-vfb3="energy"]').hidden);scene.inspect();assert.equal(opts.geothermal,false);scene.destroy();assert.equal(frames.size,0);
console.log('PASS: actual raster Canvas, geothermal era gating, inspector lifecycle and destruction');
