const assert=require('node:assert/strict');global.window={};require('../js/bastion-3d.js');require('../js/veridian-survey.js');
const m=window.VFBBastion3D, p=window.VFBPlanetSurvey;
for(let i=0;i<6;i++){
 const at=t=>m.trafficState(i,t-i*6,true), dock=at(17);
 for(let t=17;t<24;t+=.1){let s=at(t);assert.equal(s.phase,'DOCKED');assert.deepEqual([s.x,s.y,s.z],[dock.x,dock.y,dock.z]);}
 assert.equal(at(25).phase,'UNDOCKING');assert.equal(at(30).phase,i%2===0?'DESCENT':'DEPARTURE');
 assert.equal(at(0).phase,i%2===0?'ASCENT':'INBOUND');assert.equal(at(41).visible,false);
 assert.equal(m.trafficState(i,-i*6,false).phase,'INBOUND');
 if(i%2===0)assert(Math.abs(at(0).y-m.surfaceAt(34)-.45)<1e-9);
 for(let t=0;t<42;t+=.05){let s=at(t);assert([s.x,s.y,s.z,s.angle].every(Number.isFinite));}
}
let prev=0;for(let i=0;i<4;i++){const hull=m.geometry(i),planet=m.planetGeometry(i);const tris=(hull.length+planet.length)/30;assert(tris>prev);prev=tris;assert(hull.every(Number.isFinite)&&planet.every(Number.isFinite));console.log(['LOW','HIGH','ULTRA','OMNISSIAH'][i],tris,'base triangles');}
assert.equal(p.sites.length,8);assert(p.project(85,0,0,85*Math.PI/180)[2]>.99);assert(p.project(-85,0,0,-85*Math.PI/180)[2]>.99);
console.log('PASS: six routes, dwell, launch and departure, era restrictions, four geometry tiers, polar projections.');
