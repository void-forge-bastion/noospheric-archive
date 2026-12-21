/* Simulated WebGL interface: verifies JS lifecycle, accounting and control paths.
   Native Mesa test covers real shader compilation/rasterization separately. */
const assert=require('node:assert/strict');
global.window={};global.devicePixelRatio=2;global.ResizeObserver=class{observe(){}disconnect(){}};
global.document={hidden:false,addEventListener(){},removeEventListener(){}};
let frames=new Map(),seq=0,now=0,actualTris=0,actualCalls=0;
global.requestAnimationFrame=f=>{frames.set(++seq,f);return seq};global.cancelAnimationFrame=id=>frames.delete(id);
const flush=(dt=16.67)=>{now+=dt;let cur=[...frames.values()];frames.clear();actualTris=actualCalls=0;for(const f of cur)f(now);};
const ext={vertexAttribDivisorANGLE(){},drawArraysInstancedANGLE(_,__,v,n){actualTris+=v*n/3;actualCalls++}};
const gl=new Proxy({getShaderPrecisionFormat:()=>({precision:23}),getShaderParameter:()=>true,getProgramParameter:()=>true,getExtension:()=>ext,getAttribLocation:(_,n)=>['p','n','c','e','X','A'].indexOf(n),getUniformLocation:(_,s)=>s,createShader:()=>({}),createProgram:()=>({}),createBuffer:()=>({}),createTexture:()=>({}),drawArrays:(_,__,v)=>{actualTris+=v/3;actualCalls++}}, {get(o,k){return o[k]??(k===k.toUpperCase()?1:()=>{});}});
class El{constructor(){this.attrs={};this.dataset={};this.listeners={};this.isConnected=true;this.clientWidth=420;this.clientHeight=590;this.hidden=false;}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,f){this.listeners[k]=f}removeEventListener(k){delete this.listeners[k]}getContext(){return gl}setPointerCapture(){}}
const host=new El(),els=new Map();host.querySelector=k=>{if(!els.has(k)){const el=new El(),m=k.match(/data-vfb3="([^"]+)"/);if(m)el.dataset.vfb3=m[1];els.set(k,el)}return els.get(k)};host.querySelectorAll=()=>[];
const click=k=>{const b=host.querySelector('[data-vfb3="'+k+'"]');b.closest=()=>b;host.listeners.click({target:b})};
require('../js/industrial-engine.js');require('../js/bastion-3d.js');const v=window.VFBBastion3D.mount(host,{geothermal:true});
flush();let m=v.metrics();assert.equal(m.quality,1);assert.equal(m.triangles,actualTris);assert.equal(m.drawCalls,actualCalls);assert(m.visible>20&&actualCalls<40);
click('quality');flush();assert.equal(v.metrics().quality,2);click('quality');flush();m=v.metrics();assert.equal(m.quality,3);assert(m.triangles>1000000);assert.equal(m.triangles,actualTris);assert.equal(m.drawCalls,actualCalls);assert(m.drawCalls<40);console.log('MAX frame sample:',m);
click('cinema');flush();assert.match(host.querySelector('.vfb3-status').textContent,/ORBITAL ESTABLISHING/);click('cinema');
click('benchmark');for(let i=0;i<735;i++)flush();assert.match(host.querySelector('.vfb-benchmark-status').textContent,/FPS AVG.*P95 FRAME.*TRIANGLES/);
click('clouds');click('energy');click('traffic');flush();assert.match(host.querySelector('.vfb3-status').textContent,/IDLE/);assert.equal(frames.size,0);
click('traffic');flush();v.setActive(false);assert.equal(frames.size,0);v.setActive(true);flush();assert(frames.size>0);v.destroy();assert.equal(frames.size,0);
console.log('PASS renderer controls, instanced batching, actual submitted triangle/draw counters, cinematic, benchmark, pause and destruction.');
