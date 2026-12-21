const assert=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas');
global.window={};global.devicePixelRatio=1;global.ResizeObserver=class{observe(){}disconnect(){}};
let frames=new Map(),timers=new Map(),idx=0,time=0;
global.requestAnimationFrame=f=>(frames.set(++idx,f),idx);global.cancelAnimationFrame=i=>frames.delete(i);
global.setTimeout=f=>(timers.set(++idx,f),idx);global.clearTimeout=i=>timers.delete(i);
class El{constructor(){this.children=[];this.nodes={};this.attrs={};this.dataset={};this.handlers={};this.isConnected=true;}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,f){this.handlers[k]=f}removeEventListener(k){delete this.handlers[k]}append(b){this.children.push(b)}querySelector(s){return this.nodes[s]??(this.nodes[s]=new El())}querySelectorAll(){return this.children}}
const canvas=createCanvas(420,420);canvas.clientWidth=420;canvas.clientHeight=420;canvas.addEventListener=()=>{};canvas.getBoundingClientRect=()=>({left:0,top:0});canvas.setPointerCapture=()=>{};
global.document={hidden:false,createElement:t=>t==='canvas'?createCanvas(1,1):new El(),addEventListener(){},removeEventListener(){}};
const root=new El();root.nodes.canvas=canvas;
require('../js/industrial-engine.js');require('../js/veridian-survey.js');const v=window.VFBPlanetSurvey.mount(root);
const flush=(dt=16)=>{time+=dt;const a=[...frames.values()];frames.clear();a.forEach(f=>f(time))};
flush();assert(timers.size===1);const labels=root.querySelector('.vfb-survey-sites').children;assert.equal(labels.length,8);labels.find(b=>b.dataset.site==='south').handlers.click();flush();assert.match(root.querySelector('.vfb-survey-info').querySelector('h3').textContent,/SOUTH POLAR/);
const before=canvas.toBuffer('image/png');let job=[...timers.values()];timers.clear();job.forEach(f=>f());flush(220);for(let i=0;i<8;i++){job=[...timers.values()];timers.clear();job.forEach(f=>f());flush(220)}
const after=canvas.toBuffer('image/png');assert(!before.equals(after),'animated cloud pixels did not change');
if(process.env.QA_DIR)require('fs').writeFileSync(process.env.QA_DIR+'/survey.png',after);
v.setActive(false);assert.equal(frames.size,0);assert.equal(timers.size,0);v.setActive(true);flush();v.destroy();assert.equal(timers.size,0);
console.log('PASS actual raster survey, polar selection, animated cloud pixels, pause / timer cleanup.');
