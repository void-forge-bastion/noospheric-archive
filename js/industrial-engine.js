/* CP008 — original procedural industrial fleet, station machinery and planet weather.
   All dimensions/flight schedules are illustrative. No external assets. */
(function(){
'use strict';
const TAU=2*Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
const C={iron:[.19,.20,.21],dark:[.062,.078,.091],plate:[.30,.32,.34],edge:[.43,.43,.40],bronze:[.43,.285,.15],gold:[.67,.48,.27],red:[.35,.14,.11],amber:[1,.64,.20],blue:[.22,.72,1],ice:[.80,.94,1]};
function builder(){
 const v=[];
 const triangle=(a,b,c,col,e=0)=>{const u=b.map((x,i)=>x-a[i]),w=c.map((x,i)=>x-a[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n)||1;for(const p of [a,b,c])v.push(...p,...n.map(x=>x/l),...col,e)};
 const quad=(a,b,c,d,col,e=0)=>{triangle(a,b,c,col,e);triangle(a,c,d,col,e)};
 function box(x,y,z,w,h,l,col,e=0){const p=(a,b,c)=>[x+a*w/2,y+b*h/2,z+c*l/2],a=p(-1,-1,-1),b=p(1,-1,-1),c=p(1,1,-1),d=p(-1,1,-1),f=p(-1,-1,1),g=p(1,-1,1),i=p(1,1,1),j=p(-1,1,1);quad(b,a,d,c,col,e);quad(f,g,i,j,col,e);quad(a,f,j,d,col,e);quad(g,b,c,i,col,e);quad(d,j,i,c,col,e);quad(a,b,g,f,col,e)}
 // Axis-aligned conical segment; optional open ends.
 function cone(x,y,z,r0,r1,h,col,n=10,axis='y',em=0,caps=true){
  const p=(r,a,k)=>{const c=r*Math.cos(a),s=r*Math.sin(a);return axis==='z'?[x+c,y+s,z+k]:axis==='x'?[x+k,y+c,z+s]:[x+c,y+k,z+s]};
  for(let i=0;i<n;i++){const a=i*TAU/n,b=(i+1)*TAU/n,A=p(r0,a,0),B=p(r0,b,0),D=p(r1,b,h),E=p(r1,a,h);if(axis==="y"){quad(B,A,E,D,col,em);if(caps){triangle(p(0,a,0),A,B,col,em);triangle(p(0,a,h),D,E,col,em)}}else{quad(A,B,D,E,col,em);if(caps){triangle(p(0,a,0),B,A,col,em);triangle(p(0,a,h),E,D,col,em)}}}
 }
 // Closed tapered octagonal hull, local +Z is forward. Chamfered armor cross sections.
 function hull(sections,col){const p=(s)=>{let [z,w,h,y]=s;return [[-w*.7,y-h,z],[w*.7,y-h,z],[w,y-h*.42,z],[w,y+h*.55,z],[w*.62,y+h,z],[-w*.62,y+h,z],[-w,y+h*.55,z],[-w,y-h*.42,z]]};const rings=sections.map(p);for(let k=0;k<rings.length-1;k++)for(let j=0;j<8;j++){const i=(j+1)%8;quad(rings[k][j],rings[k][i],rings[k+1][i],rings[k+1][j],col)}for(let j=1;j<7;j++){triangle(rings[0][0],rings[0][j+1],rings[0][j],col);let r=rings.at(-1);triangle(r[0],r[j],r[j+1],col)}}
 return {box,cone,hull,finish:()=>new Float32Array(v)};
}
const TYPES=[
 {name:'ORE FREIGHTER',nose:1.36,tail:-1.53,w:.40,deck:.28},
 {name:'HEAVY HAULER',nose:1.78,tail:-1.85,w:.59,deck:.36},
 {name:'PERSONNEL CARRIER',nose:1.54,tail:-1.61,w:.68,deck:.32},
 {name:'ORBITAL LIGHTER',nose:.88,tail:-.96,w:.34,deck:.16}
];
function shipMesh(kind,lod=1){
 const b=builder(),{box,cone,hull}=b,D=TYPES[kind],w=D.w,n=D.nose,tail=D.tail,length=n-tail,small=kind===3,heavy=kind===1,crew=kind===2,h=small?.17:heavy?.31:.25,facets=lod===2?16:lod===1?10:6;
 // Distinct hull proportions, armored blunt tapered prows, industrial stern.
 hull([[tail,w*.63,h*.75,0],[tail+.27,w*.98,h,0],[-.7,w,h,0],[n*.52,w*.88,h*.92,0],[n*.82,w*.63,h*.75,0],[n,w*.31,h*.42,-.045]],C.iron);
 hull([[n*.48,w*.90,h*.98,0],[n*.66,w*.87,h*.93,0],[n*.94,w*.48,h*.57,-.02],[n+.001,w*.32,h*.43,-.044]],C.plate);
 for(let k=0;k<(small?3:5);k++){const z=n*.49+k*n*.09;box(0,h*.69,z,w*(1.5-k*.19),.035,.035,C.bronze)}
 box(0,-h*.86,-.08,w*1.0,.17,length*.73,C.dark);
 box(0,h*.84,-.15,w*.90,.11,length*.76,C.dark);
 // Freight containers differ by hull role: paired cylinders, heavy rectilinear hoppers,
 // layered hab decks, or short sealed cargo compartment on shuttle.
 const pods=small?2:heavy?5:crew?4:4;
 for(let j=0;j<pods;j++){
  const z=tail+.65+j*(length-1.14)/pods,step=(length-1.14)/pods;
  for(const sign of [-1,1]){
   let x=sign*w*.85;
   if(kind===0){cone(x,-h*.66,z,w*.34,w*.34,h*1.95,C.dark,facets);cone(x,h*1.29,z,w*.34,w*.27,.075,C.plate,facets);
    for(let k=0;k<3;k++)cone(x,-h*.48+k*h*.6,z,w*.36,w*.36,.036,C.bronze,facets);}
   else if(heavy){box(x,.02,z,w*.57,h*1.87,step*.87,C.dark);box(x,.03,z,w*.61,h*1.62,step*.67,C.plate);box(x,h*.98,z,w*.54,.08,step*.76,C.bronze);}
   else if(crew){for(let k=0;k<3;k++){box(x,h*(-.72+k*.65),z,w*.66-k*.035,h*.38,step*.96,C.plate);box(sign*w*1.2,h*(-.67+k*.65),z,.025,.035,step*.67,C.amber,.8);}}
   else {box(x*.97,.035,z,w*.49,h*1.2,step*.88,C.plate);box(x*.97,h*.72,z,w*.49,.04,step*.95,C.bronze);}
   if(lod>0)for(let k=0;k<(lod===2?7:3);k++){let zz=z-step*.33+k*step*.68/(lod===2?7:3);box(sign*w*(heavy?1.18:1.12),0,zz,.025,h*1.78,.025,C.edge);box(sign*w*1.16,-h*.45,zz,.027,.055,.035,C.amber,.85);}
  }
 }
 // Tiered command keep, antennae, original gothic roofline.
 const cz=tail+.44,tw=w*(small?.83:.99),levels=small?2:heavy?4:3;
 for(let k=0;k<levels;k++){const ww=tw*(1-k*.15),yy=h+.09+k*.125;box(0,yy,cz,ww,.15,.45-k*.065,C.iron);box(0,yy+.075,cz,ww*1.10,.05,.48-k*.065,C.bronze);
  for(let j=0;j<(lod===0?3:7);j++)box(-ww*.42+j*ww*.84/(lod===0?2:6),yy,cz+.23-k*.032,.025,.044,.016,C.amber,1);}
 const top=h+.12+levels*.125;cone(0,top,cz,tw*.25,.012,small?.16:.40,C.bronze,6);
 if(!small)for(const sign of [-1,1]){for(let i=0;i<(heavy?4:3);i++){let z=tail+.63+i*.3,x=sign*w*.62;box(x,h+.075,z,.11,.18,.11,C.dark);cone(x,h+.17,z,.079,.014,.20,C.bronze,6);box(x,h+.08,z+.058,.047,.085,.008,C.amber,.7);}}
 // Engines are actual recessed bells and emissive throats, not a projectile silhouette.
 for(let i=0;i<(heavy?4:crew?4:small?2:3);i++){const k=(heavy||crew?4:small?2:3),x=(i-(k-1)/2)*w*1.55/k,y=-h*.1,r=w*(small?.30:.27);cone(x,y,tail-.20,r*.94,r*1.13,.23,C.dark,facets,'z');
  cone(x,y,tail-.214,r*.76,r*.76,.013,C.blue,facets,'z',1);
  cone(x,y,tail-.223,r*.40,r*.40,.012,C.ice,facets,'z',2);}
 // High-LOD functional hull plating, window louvers, conduit banks and rivet heads.
 if(lod>=1)for(const sign of [-1,1]){
  const rows=lod===2?5:2,cols=lod===2?Math.ceil(length/.06):Math.ceil(length/.14);
  for(let j=0;j<cols;j++){const z=tail+.32+j*(length-.85)/cols;
   for(let k=0;k<rows;k++){let y=-h*.70+k*h*1.45/rows,x=sign*(w*.98+(k%2)*.018);box(x,y,z,.024,h*1.10/rows,(length-.85)/cols*.81,(j+k)%5===0?C.bronze:C.plate);
    if(lod===2){box(x+sign*.014,y-h*.18/rows,z-.018,.022,.018,.018,C.edge);if((j+k)%7===0)box(x+sign*.016,y,z,.015,.027,.024,C.amber,.9);}}
  }
  for(let j=0;j<(lod===2?8:3);j++){let z=tail+.36+j*(length-.8)/(lod===2?8:3);cone(sign*w*.45,-h-.03,z,.035,.035,.15,C.bronze,facets,'z');box(sign*w*.45,-h-.06,z,.10,.08,.045,C.dark);}
 }
 return b.finish();
}
function machineryMesh(lod){
 const b=builder(),{box,cone}=b,k=lod===2?12:lod===1?8:5;
 // A modular pressure-control and cooling unit, with panelled casing, heat sinks and plumbing.
 box(0,.10,0,.64,.20,.44,C.dark);box(0,.22,0,.55,.15,.39,C.iron);box(0,.32,0,.51,.055,.34,C.bronze);
 for(const sign of [-1,1]){
  box(sign*.26,.21,0,.06,.20,.42,C.plate);
  cone(sign*.21,.33,-.12,.055,.055,.18,C.dark,k,'z');
  cone(sign*.21,.33,.06,.066,.066,.035,C.bronze,k,'z');
  for(let j=0;j<(lod===2?9:lod===1?5:2);j++){box(sign*.299,.205,-.16+j*.32/(lod===2?8:lod===1?4:1),.025,.135,.017,C.edge);}
 }
 for(let j=0;j<(lod===2?9:lod===1?5:3);j++){const z=-.155+j*.31/(lod===2?8:lod===1?4:2);box(0,.36,z,.31,.055,.018,C.plate);}
 if(lod>=1)for(const sign of [-1,1])for(let j=0;j<(lod===2?5:2);j++){let z=-.14+j*.28/(lod===2?4:1);cone(sign*.15,.39,z,.023,.018,.025,C.gold,k);box(sign*.312,.12,z,.017,.035,.023,C.amber,.62);}
 if(lod===2){
  for(const sign of [-1,1])for(let j=0;j<4;j++){let z=-.16+j*.10;cone(sign*.28,.085,z,.033,.033,.035,C.bronze,8,'x');cone(sign*.28,.27,z,.022,.022,.015,C.edge,8,'x');}
  for(let j=0;j<5;j++){let z=-.15+j*.075;box(0,.08,z,.58,.025,.028,C.plate);box(.09,.39,z,.035,.055,.04,C.dark);}
 }
 return b.finish();
}
function machineryTransforms(){const a=[];for(let p=0;p<6;p++){const yaw=p*TAU/6+.12,L=p%2?10.3:11.8;for(let z=5.5;z<4.9+L-1.2;z+=.47)for(const side of [-1,1]){let x=side*1.00;a.push([x*Math.cos(yaw)+z*Math.sin(yaw),.74,-x*Math.sin(yaw)+z*Math.cos(yaw),yaw,0,1]);}}return a}
function gantryMesh(){const b=builder(),{box}=b;for(const s of [-1,1]){box(s*1.40,.96,-.45,.13,1.7,.16,C.plate);box(s*1.40,1.84,.36,.17,.19,3.65,C.bronze);box(s*1.40,1.96,.36,.06,.045,3.55,C.edge);box(s*1.40,.44,-.45,.27,.19,.31,C.dark);box(s*1.40,1.84,2.08,.13,.16,.19,C.amber,1)}return b.finish()}
function trolleyMesh(){const b=builder(),{box}=b;box(0,0,0,2.91,.16,.18,C.bronze);box(0,-.07,0,.30,.18,.27,C.iron);box(0,-.18,0,.18,.07,.18,C.dark);for(const s of [-1,1])box(s*1.34,.07,0,.15,.13,.29,C.plate);return b.finish()}
function cableMesh(){const b=builder();b.box(0,-.5,0,.022,1,.022,C.edge);return b.finish()}
function crateMesh(){const b=builder();b.box(0,0,0,.18,.16,.25,C.bronze);for(const s of [-1,1])b.box(s*.07,0,0,.022,.166,.256,C.edge);return b.finish()}
const surfaceAt=r=>-454+Math.sqrt(420*420-r*r);
function fleetState(index,time,planet=true){
 const port=index%6,slot=Math.floor(index/6),kind=slot===0?1:slot<=2?0:slot===3&&port<3?2:3, D=TYPES[kind],
  local=planet&&(kind===3||(slot===2&&port%2===1)),a=port*TAU/6+.12,tip=5+(port%2?10.3:11.8),
  period=90,t=((time+slot*18+port*2.7)%period+period)%period,
  far=37+slot*5.5,origin=local?surfaceAt(far)+.95:9+slot*5.4,dock=tip+1.18+D.nose;
 let r=far,y=origin,u=0,yaw=a+Math.PI,pitch=0,phase='OUTER TRANSIT',visible=true;
 // Two segregated approach lanes, five time slots per berth. Each dock-occupancy
 // window [34,44) is shorter than the 18-second spacing; departure turns away.
 if(t<20){let k=ease(t/20);r=mix(far,tip+11,k);y=mix(origin,4.4,k);u=-5.2*Math.sin(Math.PI*k/2);pitch=local?-.34*Math.sin(Math.PI*k):.05*Math.sin(Math.PI*k);phase=local?'ASCENT':'INBOUND';}
 else if(t<34){let k=ease((t-20)/14);r=mix(tip+11,dock,k);y=mix(4.4,.15,k);u=-5.2*(1-ease(k*k));pitch=.10*Math.sin(Math.PI*k);phase='APPROACH';}
 else if(t<41){r=dock;y=.15;phase='DOCKED';}
 else if(t<44){r=dock;y=.15;yaw+=Math.PI*ease((t-41)/3);phase='UNDOCKING';}
 else if(t<66){let k=ease((t-44)/22);r=mix(dock,far,k);y=mix(.15,origin,k);u=5.6*Math.sin(Math.PI*Math.sqrt(k));yaw=a;pitch=local?.30*Math.sin(Math.PI*k):0;phase=local?'DESCENT':'DEPARTURE';}
 else {r=far;y=origin;if(local){phase='SURFACE';yaw=a;visible=false;}else{let k=(t-66)/24;u=-9*Math.sin(Math.PI*k);y+=9*Math.sin(Math.PI*k);yaw=a+Math.PI*ease(k);phase='OUTER TRANSIT';}}
 return {index,port,kind,phase,t,local,visible,dock,tip,r,u,y,x:Math.sin(a)*r+Math.cos(a)*u,z:Math.cos(a)*r-Math.sin(a)*u,yaw,pitch};
}
function craneState(ship){const arc=ship.t-34,progress=clamp(arc/7,0,1),a=ship.port*TAU/6+.12,tip=ship.tip;
 // Three moves within dwell: lift, horizontal traverse, lower. Empty carriage resets while undocked.
 const travel=ease((progress-.22)/.56),r=tip+1.74-travel*2.45;
 const y=.54+(progress<.22?ease(progress/.22):progress>.78?1-ease((progress-.78)/.22):1)*.74;
 return {r,x:r*Math.sin(a),z:r*Math.cos(a),y,yaw:a,progress};
}
// Deterministic, tileable maps. R=terrain, G=city intensity, B=cloud density, A=1.
let cachedWorld=null;
function worldTexture(size=512){
 if(size===512&&cachedWorld)return cachedWorld;
 const n=size,data=new Uint8Array(n*n*4);
 const hash=(x,y,seed)=>{let h=Math.imul(x+seed*47,374761393)+Math.imul(y+seed*19,668265263);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295};
 const noise=(u,v,f,s)=>{let x=u*f,y=v*f,X=Math.floor(x),Y=Math.floor(y),a=ease(x-X),b=ease(y-Y),h=(i,j)=>hash(((i%f)+f)%f,((j%f)+f)%f,s);return mix(mix(h(X,Y),h(X+1,Y),a),mix(h(X,Y+1),h(X+1,Y+1),a),b)};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n,v=y/n,terrain=.46*noise(u,v,5,2)+.30*noise(u,v,12,4)+.17*noise(u,v,31,15)+.07*noise(u,v,73,1),district=noise(u,v,9,19)*.58+noise(u,v,23,7)*.42,
   cityWeight=ease((district-.39)/.25),road1=Math.max(0,1-Math.abs(Math.sin((u*97+noise(u,v,11,8)*.7)*Math.PI))/.23),road2=Math.max(0,1-Math.abs(Math.sin((v*89+noise(u,v,10,5)*.76)*Math.PI))/.22),
   small=noise(u,v,111,4),blocks=(road1*.82+road2*.68+Math.max(0,small-.64)*1.50),city=clamp(cityWeight*blocks+.055*cityWeight,0,1),
   cloud=.47*noise(u,v,6,11)+.28*noise(u,v,13,21)+.15*noise(u,v,29,17)+.10*noise(u,v,67,27),i=(y*n+x)*4;
   data[i]=Math.round(terrain*255);data[i+1]=Math.round(city*255);data[i+2]=Math.round(cloud*255);data[i+3]=255;}
 if(size===512)cachedWorld=data;return data;
}
window.VFBIndustrial={TYPES,shipMesh,machineryMesh,machineryTransforms,gantryMesh,trolleyMesh,cableMesh,crateMesh,fleetState,craneState,worldTexture};
})();
