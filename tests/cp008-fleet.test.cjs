const assert=require('node:assert/strict');global.window={};require('../js/industrial-engine.js');require('../js/bastion-3d.js');
const m=window.VFBIndustrial,g=window.VFBBastion3D;
let classes=[0,0,0,0],locals=0;for(let i=0;i<30;i++){const s=m.fleetState(i,0,true);classes[s.kind]++;if(s.local)locals++}
assert.deepEqual(classes,[12,6,3,9]);assert.equal(locals,12);
let allMin=Infinity,range=[Infinity,0],radius=[1.8,2.11,1.85,1.15];
const base=(g.geometry(3).length+2*g.planetGeometry(3).length+g.beamGeometry().length)/30+6*(m.gantryMesh().length+m.trolleyMesh().length)/30+m.machineryMesh(2).length/30*m.machineryTransforms().length;
const ships=m.TYPES.map((_,i)=>m.shipMesh(i,2).length/30),cargo=(m.cableMesh().length+m.crateMesh().length)/30;
for(const linked of [true,false])for(let t=0;t<90;t+=.1){
 const states=Array.from({length:30},(_,i)=>m.fleetState(i,t,linked));const occupied=new Set();let count=base;
 for(const s of states){assert([s.x,s.y,s.z,s.yaw,s.pitch].every(Number.isFinite));if(!linked)assert(!s.local&&s.visible);if(s.visible)count+=ships[s.kind];if(s.phase==='DOCKED'||s.phase==='UNDOCKING'){assert(!occupied.has(s.port),'berth conflict');occupied.add(s.port)}
  if(s.phase==='DOCKED'){count+=cargo;const a=m.craneState(s);assert(a.r>=s.tip-.72&&a.r<=s.tip+1.75);assert(a.y>=.54&&a.y<=1.281);}
 }
 for(let i=0;i<30;i++)for(let j=i+1;j<30;j++){const a=states[i],b=states[j];if(a.visible&&b.visible){const distance=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);assert(distance>radius[a.kind]+radius[b.kind],`separation ${i},${j} at ${t}`);allMin=Math.min(allMin,distance);}}
 if(linked){range[0]=Math.min(range[0],count);range[1]=Math.max(range[1],count);}
}
for(let i=0;i<30;i++){const port=i%6,slot=Math.floor(i/6),offset=slot*18+port*2.7,at=t=>m.fleetState(i,t-offset,true),d=at(34);for(let t=34;t<41;t+=.1){const q=at(t);assert.equal(q.phase,'DOCKED');assert.deepEqual([q.x,q.y,q.z,q.yaw],[d.x,d.y,d.z,d.yaw])}}
assert(range[0]>1000000);const world=m.worldTexture(512);assert.equal(world.length,512*512*4);assert.equal(world,m.worldTexture(512));
for(let kind=0;kind<4;kind++){let n=0;for(let lod=0;lod<3;lod++){let a=m.shipMesh(kind,lod);assert(a.length%30===0&&a.length>n);assert(a.every(Number.isFinite));n=a.length}}
console.log('PASS 30 fleet slots, class distribution, 12 planet routes; 7 second holds; sampled berth/ship separation; crane lift/transfer; mesh and texture validation.');
console.log('OMNISSIAH submitted triangles across historical cycle:',range.join('–'),'minimum sampled center separation:',allMin.toFixed(3));
