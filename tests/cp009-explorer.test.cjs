const assert=require('node:assert/strict');
let raf=new Map(),i=0,t=0,draws=0,uniforms={},listeners={};
global.window={};global.devicePixelRatio=1;global.requestAnimationFrame=f=>(raf.set(++i,f),i);global.cancelAnimationFrame=id=>raf.delete(id);global.ResizeObserver=class{observe(){}disconnect(){}};
const gl=new Proxy({COMPILE_STATUS:1,LINK_STATUS:2,TRIANGLES:4,getShaderParameter:()=>true,getProgramParameter:()=>true,getUniformLocation:(_,name)=>name,getAttribLocation:()=>0,uniform1f:(k,v)=>uniforms[k]=v,drawArrays:(_,a,b)=>{assert.equal(b,3);draws++}}, {get:(o,k)=>k in o?o[k]:typeof k==='string'&&k===k.toUpperCase()?3:()=>({})});
class El{constructor(){this.children=[];this.nodes={};this.attrs={};this.dataset={};this.handlers={};this.style={};this.classList={toggle(){}};this.isConnected=true;this.parentElement=null;}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,f){this.handlers[k]=f}removeEventListener(k){delete this.handlers[k]}append(b){b.parentElement=this;this.children.push(b)}querySelector(s){return this.nodes[s]??(this.nodes[s]=new El())}querySelectorAll(){return this.children}remove(){}getContext(){return gl}}
const root=new El(),stage=new El(),canvas=new El();canvas.parentElement=stage;canvas.clientWidth=420;canvas.clientHeight=500;canvas.setPointerCapture=()=>{};canvas.getBoundingClientRect=()=>({left:0,top:0});root.nodes.canvas=canvas;
global.document={hidden:false,createElement:()=>new El(),addEventListener:(k,f)=>listeners[k]=f,removeEventListener:k=>delete listeners[k]};
require('../js/industrial-engine.js');require('../js/planet-explorer.js');require('../js/veridian-survey.js');
const app=window.VFBPlanetSurvey.mount(root,{ruin:true});
function step(n=1){for(let j=0;j<n;j++){t+=16;let a=[...raf.values()];raf.clear();a.forEach(f=>f(t));}}
step(10);assert(draws>0);let labels=root.querySelector('.vfb-survey-sites').children;labels.find(b=>b.dataset.site==='south').handlers.click();step(200);assert(Math.abs(uniforms.zoom-1.74)<.001);assert.match(root.querySelector('.vfb-survey-info').querySelector('h3').textContent,/SOUTH/);
labels.find(b=>b.dataset.site==='capital').handlers.click();step(200);assert(Math.abs(uniforms.zoom-1.11)<.001);let spin=uniforms.spin;step(35);assert(uniforms.spin>spin);root.handlers.click({target:{dataset:{survey:'spin'},setAttribute(){}}});step(35);assert.equal(uniforms.spin,uniforms.spin);spin=uniforms.spin;step(35);assert.equal(uniforms.spin,spin);
root.handlers.click({target:{dataset:{survey:'reset'}}});step(200);assert(uniforms.zoom>3);canvas.handlers.pointerdown({pointerId:1,clientX:210,clientY:250});canvas.handlers.pointerup({pointerId:1,clientX:210,clientY:250,type:'pointerup'});step(200);assert(Math.abs(uniforms.zoom-1.10)<.001);
app.setActive(false);assert.equal(raf.size,0);app.setActive(true);step();app.destroy();assert.equal(raf.size,0);
console.log('PASS CP009 one triangle, site approach, tap approach, rotation toggle, lifecycle');
