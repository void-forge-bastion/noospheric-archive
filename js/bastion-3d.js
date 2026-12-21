/* CP008 | Native WebGL procedural orbital megastructure | no dependencies */
(function(){
'use strict';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), TAU=2*Math.PI;
const sub=(a,b)=>a.map((v,i)=>v-b[i]), dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], norm=a=>{let l=Math.hypot(...a)||1;return a.map(v=>v/l)};
function perspective(f,aspect,n,r){let k=1/Math.tan(f/2);return new Float32Array([k/aspect,0,0,0,0,k,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0])}
function look(eye,target){let z=norm(sub(eye,target)),x=norm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1])}
const C={iron:[.20,.17,.15],bronze:[.40,.29,.18],steel:[.30,.30,.29],black:[.085,.076,.068],gold:[.61,.43,.22],red:[.43,.13,.08],window:[.98,.57,.16],white:[1,.78,.43]};
function geometry(quality){
 const detail=quality!==false&&quality!==0, tier=quality===2?2:quality===3?3:detail?1:0;
 let v=[], seed=91;const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 function tri(a,b,c,col,em=0){let n=norm(cross(sub(b,a),sub(c,a)));for(let p of [a,b,c])v.push(...p,...n,...col,em)}
 function quad(a,b,c,d,col,em=0){tri(a,b,c,col,em);tri(a,c,d,col,em)}
 function box(x,y,z,w,h,l,col,a=0,em=0){let s=Math.sin(a),c=Math.cos(a);let p=(i,j,k)=>[x+i*w/2*c+k*l/2*s,y+j*h/2,z-i*w/2*s+k*l/2*c];let A=p(-1,-1,-1),B=p(1,-1,-1),D=p(-1,1,-1),E=p(1,1,-1),F=p(-1,-1,1),G=p(1,-1,1),H=p(-1,1,1),I=p(1,1,1);quad(B,A,D,E,col,em);quad(F,G,I,H,col,em);quad(A,F,H,D,col,em);quad(G,B,E,I,col,em);quad(D,H,I,E,col,em);quad(A,B,G,F,col,em)}
 function frustum(x,y,z,r0,r1,h,col,n=12){for(let i=0;i<n;i++){let a=TAU*i/n,b=TAU*(i+1)/n,p=(r,k,j)=>[x+r*Math.cos(k),y+j,z+r*Math.sin(k)];let A=p(r0,a,0),B=p(r0,b,0),D=p(r1,b,h),E=p(r1,a,h);quad(B,A,E,D,col);tri([x,y+h,z],D,E,col);tri([x,y,z],A,B,col)}}
 function tower(x,z,y,h,w){box(x,y+h*.36,z,w,h*.72,w,C.iron);box(x,y+h*.71,z,w*1.16,.12,w*1.16,C.bronze);box(x,y+h*.80,z,w*.68,h*.22,w*.68,C.steel);frustum(x,y+h*.91,z,w*.42,w*.05,h*.22,C.bronze,4);frustum(x,y+h*1.13,z,w*.045,.014,h*.24,C.gold,6);for(let k=0;k<Math.floor(h/.34);k++){let yy=y+.25+k*.34;for(let side of [-1,1]){box(x+side*w*.31,yy,z+w*.505,.06,.07,.025,C.window,0,1);box(x+w*.505,yy,z+side*w*.31,.025,.07,.06,C.window,0,1)}}}
 frustum(0,-2.8,0,2.7,5.5,2.4,C.black,12);frustum(0,-.4,0,5.7,5.7,1.1,C.iron,12);frustum(0,.7,0,5.8,5.3,.26,C.bronze,12);frustum(0,.96,0,4.9,4.9,.25,C.steel,12);frustum(0,1.21,0,3.9,3.7,.8,C.iron,12);
 for(let i=0;i<12;i++){let a=i*TAU/12,x=Math.cos(a)*5.55,z=Math.sin(a)*5.55;box(x,-.05,z,.74,.75,.30,C.bronze,-a);for(let j=0;j<5;j++)box(x+Math.sin(a)*(.31-j*.14),.02,z-Math.cos(a)*(.31-j*.14),.085,.07,.085,C.window,0,1)}
 // Radial shipyards, staggered armor layers and exterior truss / lighting runs.
 for(let i=0;i<6;i++){let a=i*TAU/6+0.12,s=Math.sin(a),c=Math.cos(a);const local=(u,y,r,w,h,l,col,em=0)=>box(u*c+r*s,y,-u*s+r*c,w,h,l,col,a,em);
 let L=i%2?10.3:11.8,mid=5+L/2;local(0,-.45,mid,3.3,1.5,L,C.iron);local(0,.43,mid,3.65,.35,L,C.bronze);local(0,.66,mid,3.25,.12,L-.2,C.steel);local(0,-1.28,mid,2.6,.36,L-.7,C.black);local(0,-1.68,mid,1.7,.5,L-1.2,C.iron);let tip=4.9+L;local(0,-.18,tip-.1,4.15,.87,2.5,C.iron);local(0,.36,tip-.1,4.35,.19,2.5,C.bronze);
 let x=tip*s,z=tip*c;frustum(x,.45,z,1.05,.9,.24,C.black,16);frustum(x,.69,z,.66,.73,.08,C.gold,16);frustum(x,.77,z,.55,.54,.06,C.black,16);
 for(let j=0;j<Math.floor(L*2);j++){let r=5.2+j*.49;for(let side of [-1,1]){local(side*1.67,-.28,r,.06,.11,.18,rand()>.3?C.window:C.red,1);local(side*1.4,.86,r,.20,.25,.30,C.black);if(j%3===0){local(side*1.1,-1.8,r,.11,.9,.15,C.bronze);local(side*1.22,.77,r,.10,.12,.44,C.gold)}}if(j%4===0)local(0,.77,r,2.14,.12,.055,C.gold)}
 for(let j=0;j<3;j++){local(0,-2.05,6.8+j*2.6,.66,.9,.98,C.black);local(0,-2.56,6.8+j*2.6,.50,.12,.82,C.red,1)}
 }
 // Central cathedral complex: buttresses, tiered towers and long spires.
 box(0,2.55,0,5.2,1.8,5.3,C.iron);box(0,3.57,0,4.8,.32,5.0,C.bronze);box(0,4.0,0,3.8,.7,3.7,C.black);
 tower(0,0,4.2,5.0,1.55);
 for(let i=0;i<8;i++){let a=TAU*i/8;let x=Math.cos(a)*2.05,z=Math.sin(a)*2.1;tower(x,z,3.1,2.6+rand()*1.8,.68+rand()*.30);box(x,2.24,z,.8,2,.8,C.steel)}
 for(let i=0;i<20;i++){let a=TAU*i/20,r=3.4+rand()*.65;tower(Math.cos(a)*r,Math.sin(a)*r,1.25,1.0+rand()*2.1,.40+rand()*.26)}
 for(let i=0;i<(detail?190:85);i++){let a=rand()*TAU,r=1.2+rand()*3.8;let x=Math.cos(a)*r,z=Math.sin(a)*r;box(x,1.3+rand()*.65,z,.15+rand()*.3,.13+rand()*.35,.18+rand()*.45,[C.gold,C.steel,C.black][i%3]);}
 for(let i=0;i<10;i++){let a=i*TAU/10,r=3;box(Math.cos(a)*r,-2.55,Math.sin(a)*r,.42,1.25,.42,C.iron);frustum(Math.cos(a)*r,-3.4,Math.sin(a)*r,.09,.26,.52,C.bronze,6)}
 // CP006: layered industrial skin, recessed hangars, machinery and structural buttresses.
 const density=detail?3:1;
 for(let i=0;i<6;i++){
  let a=i*TAU/6+.12,S=Math.sin(a),K=Math.cos(a),L=i%2?10.3:11.8;
  const q=(u,y,r,w,h,l,col,em=0)=>box(u*K+r*S,y,-u*S+r*K,w,h,l,col,a,em);
  for(let j=0;j<Math.floor(L*2.6);j++){
   let r=5.35+j*.38;
   for(let sign of [-1,1]){
    q(sign*1.63,-.82,r,.22,.57,.31,C.black);
    q(sign*1.76,-.82,r,.08,.39,.23,C.steel);
    q(sign*1.67,-1.28,r,.26,.24,.30,C.bronze);
    q(sign*1.49,.57,r,.25,.08,.32,C.black);
    if(detail){q(sign*1.82,-.72,r,.026,.09,.11,C.window,1);q(sign*1.63,-1.48,r,.1,.24,.12,C.gold);}
   }
  }
  for(let j=0;j<3;j++){
   let r=6.6+j*2.6;
   for(let sign of [-1,1]){
    // Framed recessed industrial bays on the lower sides.
    q(sign*1.78,-.78,r,.12,.82,1.28,C.black);
    q(sign*1.91,-.8,r-.65,.24,1.12,.16,C.bronze);
    q(sign*1.91,-.8,r+.65,.24,1.12,.16,C.bronze);
    q(sign*1.92,-.28,r,.24,.16,1.38,C.steel);
    q(sign*1.92,-1.32,r,.26,.16,1.38,C.steel);
    for(let k=0;k<density*3;k++){q(sign*1.86,-.78,r-.48+k*.96/(density*3),.04,.56,.045,C.gold); }
    q(sign*1.3,-1.95,r,.43,.48,1.32,C.bronze);
    // Continuous pipes and their supports, safely below the main decks.
    q(sign*1.12,-1.59,r,.14,.14,2.42,C.gold);
    q(sign*1.32,-1.73,r,.16,.16,2.42,C.red);
   }
   q(0,.75,r,1.22,.24,.85,C.black);
   q(0,.94,r,.84,.20,.62,C.bronze);
   for(let k=0;k<density*3;k++)q(-.46+k*.92/(density*3),1.07,r,.04,.07,.53,C.steel);
  }
  let tip=5+L;
  for(let sign of [-1,1]){
   q(sign*1.68,.64,tip-1.4,.55,.4,1.1,C.iron);
   q(sign*1.68,1.03,tip-1.4,.12,.4,.12,C.gold);
   q(sign*1.4,-.45,tip+.8,.9,.6,.36,C.black);
   q(sign*1.4,-.45,tip+1.0,.72,.16,.06,C.red,1);
  }
 }
 for(let i=0;i<24;i++){
  let a=i*TAU/24,cs=Math.cos(a),sn=Math.sin(a),r=4.65;
  box(cs*r,1.18,sn*r,.32,.58,.62,C.black,-a);
  box(cs*(r+.19),1.18,sn*(r+.19),.20,.82,.21,C.bronze,-a);
  for(let k=0;k<density*4;k++){let rr=3.8+(k%4)*.25,aa=a+(Math.floor(k/4)-1)*.036;box(Math.cos(aa)*rr,2.0+(k%3)*.28,Math.sin(aa)*rr,.06,.13,.06,C.window,0,.5);}
 }
 for(let i=0;i<8;i++){
  let a=i*TAU/8,x=Math.cos(a)*2.1,z=Math.sin(a)*2.1;
  for(let j=0;j<(detail?14:6);j++){
   let y=3.35+j*.19;
   box(x+.4,y,z,.09,.13,.23,C.gold);box(x,y,z+.4,.23,.13,.09,C.gold);
   if(detail){box(x-.4,y,z,.07,.10,.18,C.window,0,.72);box(x,y,z-.4,.18,.10,.07,C.window,0,.72);}
  }
  frustum(x,2.0,z,.48,.26,1.4,C.bronze,6);
 }
 // Geothermal intake: radial collectors and nested heat-resistant rings.
 frustum(0,-3.65,0,2.6,3.0,.85,C.black,24);
 frustum(0,-3.94,0,2.18,2.55,.29,C.bronze,24);
 frustum(0,-4.12,0,1.65,2.15,.18,C.iron,24);
 for(let i=0;i<24;i++){let a=i*TAU/24;box(Math.cos(a)*1.87,-4.12,Math.sin(a)*1.87,.24,.14,.22,C.window,0,.8);}
 for(let i=0;i<8;i++){let a=i*TAU/8;box(Math.cos(a)*2.45,-3.8,Math.sin(a)*2.45,.34,.67,.34,C.gold);}
 // Close-up structural detail: nested deck plating, ribs, cargo rail and illuminated gantry frames.
 if(tier>=2)for(let i=0;i<6;i++){
  const a=i*TAU/6+.12,S=Math.sin(a),K=Math.cos(a),L=i%2?10.3:11.8;
  const q=(u,y,r,w,h,l,col,em=0)=>box(u*K+r*S,y,-u*S+r*K,w,h,l,col,a,em);
  for(let j=0;j<Math.floor(L*12);j++){const r=5.15+j/12;
   for(const sign of [-1,1]){
    q(sign*1.72,-.45,r,.035,.52,.064,C.steel);
    q(sign*1.52,.73,r,.24,.035,.065,C.black);
    q(sign*1.16,-1.62,r,.12,.09,.055,C.gold);
    if(tier===3)for(let k=0;k<4;k++){q(sign*(1.72+k*.025),-.35-k*.16,r,.045,.065,.055,k%2?C.bronze:C.black);q(sign*(.35+k*.28),.73,r,.22,.025,.071,C.steel);}
   }
  }
  for(const sign of [-1,1]){q(sign*1.93,1.0,5+L, .13,1.3,2.5,C.steel);q(sign*1.93,1.61,5+L,.17,.12,2.7,C.gold);}
 }
 return new Float32Array(v)
}
// Small reusable spacecraft mesh; local axes point along +Z.
function craftGeometry(cargo=false){
 const v=[];
 function t(a,b,c,col,e=0){const n=norm(cross(sub(b,a),sub(c,a)));for(const p of [a,b,c])v.push(...p,...n,...col,e)}
 const q=(a,b,c,d,col,e=0)=>{t(a,b,c,col,e);t(a,c,d,col,e)};
 function box(x,y,z,w,h,l,col,e=0){const p=(a,b,c)=>[x+a*w/2,y+b*h/2,z+c*l/2];const A=p(-1,-1,-1),B=p(1,-1,-1),C1=p(1,1,-1),D=p(-1,1,-1),E=p(-1,-1,1),F=p(1,-1,1),G=p(1,1,1),H=p(-1,1,1);q(B,A,D,C1,col,e);q(E,F,G,H,col,e);q(A,E,H,D,col,e);q(F,B,C1,G,col,e);q(D,H,G,C1,col,e);q(A,B,F,E,col,e)}
 if(cargo){box(0,0,0,.17,.16,.24,C.gold);box(0,.085,0,.07,.025,.24,C.black);return new Float32Array(v)}
 box(0,0,0,.66,.45,1.7,C.iron);box(0,.25,.4,.47,.22,.65,C.bronze);
 const a=[0,0,1.35],b=[-.33,-.22,.85],c=[.33,-.22,.85],d=[0,.29,.85];t(a,b,d,C.steel);t(a,d,c,C.bronze);t(a,c,b,C.iron);
 for(const sign of [-1,1]){box(sign*.52,-.03,-.38,.32,.38,1.1,C.steel);box(sign*.52,-.03,-.95,.22,.24,.05,[.2,.72,1],1);box(sign*.38,.12,.30,.11,.1,.72,C.black);for(let k=0;k<5;k++)box(sign*.34,.10,-.66+k*.28,.025,.055,.09,C.window,1);}
 for(let k=0;k<4;k++)box(0,.30,-.68+k*.28,.48,.17,.22,C.gold);
 return new Float32Array(v);
}
// A single 3D historical scene, with a large curved horizon instead of a tiny planet.
const PLANET_R=420, SURFACE=-34;
function beamGeometry(){
 const v=[];for(const [r0,r1,col,e] of [[.16,.28,[.85,.97,1],1],[.48,.75,[.22,.67,1],.65],[1.05,1.65,[.12,.37,.9],.22]]){
 for(let i=0;i<32;i++){let a=i*TAU/32,b=(i+1)*TAU/32;const p=(r,y,t)=>[r*Math.cos(t),y,r*Math.sin(t)];const A=p(r0,-4.10,a),B=p(r0,-4.10,b),D=p(r1,SURFACE,b),E=p(r1,SURFACE,a);
 for(const pt of [A,B,D,A,D,E])v.push(...pt,0,-1,0,...col,e);
 }}return new Float32Array(v);
}
function planetGeometry(tier=1){
 const v=[],r=PLANET_R,N=[96,144,192,256][tier]||144,M=N/2;
 function pt(i,j){let a=i*Math.PI/M,b=j*TAU/N;return [r*Math.sin(a)*Math.cos(b),SURFACE-r+r*Math.cos(a),r*Math.sin(a)*Math.sin(b)]}
 function t(a,b,c){for(const p of [a,b,c])v.push(...p,...norm([p[0],p[1]+r-SURFACE,p[2]]),.25,.22,.18,0)}
 for(let i=0;i<M;i++)for(let j=0;j<N;j++){const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1);if(i!==M-1)t(a,c,b);if(i!==0)t(a,d,c);}
 return new Float32Array(v);
}
const smooth=t=>t*t*(3-2*t), mix=(a,b,t)=>a+(b-a)*t;
function surfaceAt(r){return SURFACE-PLANET_R+Math.sqrt(PLANET_R*PLANET_R-r*r)}
// Scheduled docking: ships launch from surface or arrive from open space.
// Dwell is an exact stationary hold (7 sec), independent of frame rate.
function trafficState(index,clock,planet=true){
 const a=index*TAU/6+.12, tip=5+(index%2?10.3:11.8), t=((clock+index*6)%42+42)%42, launch=planet&&index%2===0;
 const dock=tip+2.0, far=34, originY=launch?surfaceAt(far)+.45:7, turn=launch?surfaceAt(far)+.45:8;
 let r,y,angle=a+Math.PI,phase;
 if(t<10){const u=smooth(t/10);r=mix(far,tip+8,u);y=mix(originY,2.5,u);phase=launch?'ASCENT':'INBOUND';}
 else if(t<17){const u=smooth((t-10)/7);r=mix(tip+8,dock,u);y=mix(2.5,.2,u);phase='APPROACH';}
 else if(t<24){r=dock;y=.2;phase='DOCKED';}
 else if(t<27){r=dock;y=.2;angle+=Math.PI*smooth((t-24)/3);phase='UNDOCKING';}
 else if(t<40){const u=smooth((t-27)/13);r=mix(dock,far,u);y=mix(.2,turn,u);angle=a;phase=launch?'DESCENT':'DEPARTURE';}
 else {r=far;y=turn;angle=a;phase='OFFSCREEN';}
 return {x:Math.sin(a)*r,y,z:Math.cos(a)*r,angle,phase,visible:t<40,launch,t,dock,port:index};
}
function makeProgram(gl){
 const vs=`attribute vec3 p,n,c;attribute float e;attribute vec4 X;attribute vec2 A;uniform mat4 P,V;uniform float Mode;varying vec3 C,N,W;varying float E;void main(){
 float s=sin(X.w),co=cos(X.w),u=sin(A.x),v=cos(A.x);
 mat3 yaw=mat3(co,0.,-s,0.,1.,0.,s,0.,co),pitch=mat3(1.,0.,0.,0.,v,u,0.,-u,v);
 mat3 m=yaw*pitch;vec3 pp=p;if(Mode>2.5)pp+=n*1.65;W=m*(pp*A.y)+X.xyz;N=m*n;C=c;E=e;gl_Position=P*V*vec4(W,1.);}`;
 const fs=`precision ${gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision?"highp":"mediump"} float;
 varying vec3 C,N,W;varying float E;uniform float T,Mode,Link,Cloud;uniform vec3 Eye;uniform sampler2D WorldTex;
 void main(){
 vec3 nn=normalize(N),sun=normalize(vec3(-.72,.32,.48));float d=max(dot(nn,sun),0.);
 if(Mode>2.5){
  vec2 uv=W.xz*.014+vec2(T*.0038,T*.0019);
  float a=texture2D(WorldTex,uv).b,b=texture2D(WorldTex,uv*2.6+vec2(-T*.0014,T*.0008)).b;
  float f=a*.70+b*.30,cloud=smoothstep(.39,.66,f);
  float shadow=texture2D(WorldTex,uv+vec2(.009,-.011)).b;
  float lit=clamp(.42+d*.35+(f-shadow)*1.9,0.,1.);
  vec3 ash=mix(vec3(.18,.19,.205),vec3(.66,.65,.56),lit);
  float rim=pow(1.-max(dot(nn,normalize(Eye-W)),0.),3.);
  gl_FragColor=vec4(ash+vec3(.08,.11,.15)*rim,cloud*.83);return;
 }
 if(Mode>1.5){
  vec2 uv=W.xz*.023;
  vec4 m=texture2D(WorldTex,uv),micro=texture2D(WorldTex,uv*4.7+vec2(.37,.68));
  float terrain=m.r*.79+micro.r*.21,city=m.g;
  vec3 ground=mix(vec3(.028,.030,.034),vec3(.34,.29,.20),smoothstep(.19,.82,terrain));
  float night=1.-smoothstep(.12,.76,d);
  float grid=pow(clamp(city,0.,1.),.72);
  vec3 lights=vec3(1.,.51,.12)*(grid*.92+city*city*.75)*(.35+night*.92);
  vec2 cuv=W.xz*.014+vec2(T*.0038,T*.0019);
  float cloud=texture2D(WorldTex,cuv+vec2(.012,-.014)).b;
  float source=exp(-length(W-vec3(0.,-34.,0.))*.48)*Link;
  float rim=pow(1.-max(dot(nn,normalize(Eye-W)),0.),4.);
  gl_FragColor=vec4(ground*(.24+d*.70)*(1.-smoothstep(.40,.67,cloud)*.23*Cloud)+lights+vec3(.24,.64,1.)*source+vec3(.075,.095,.12)*rim,1.);return;
 }
 if(Mode>0.5){float pulse=.55+.45*sin(W.y*2.8-T*8.0);gl_FragColor=vec4(C*(.85+pulse*.55),(.025+E*.32)*(.42+pulse*.58));return;}
 float key=max(dot(nn,normalize(vec3(-.7,.9,.5))),0.),rim=max(dot(nn,normalize(vec3(.4,.1,-1.))),0.);
 float hot=Link*exp(-length(W-vec3(0.,-4.1,0.))*.25)*max(.3,-nn.y);
 vec3 col=C*(.42+key*.89)+vec3(.19,.12,.07)*rim+C*E*.94+vec3(.12,.42,.80)*hot;
 gl_FragColor=vec4(col,1.);
 }`;
 const make=(type,src)=>{let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
 let p=gl.createProgram(),v=make(gl.VERTEX_SHADER,vs),f=make(gl.FRAGMENT_SHADER,fs);gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);gl.deleteShader(v);gl.deleteShader(f);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p
}
function mount(root,options={}){
 const canvas=root.querySelector('canvas'),fallback=root.querySelector('.vfb3-fallback'),status=root.querySelector('.vfb3-status'),trafficStatus=root.querySelector('.vfb-traffic-status'),benchmarkStatus=root.querySelector('.vfb-benchmark-status');
 const industrial=window.VFBIndustrial;let gl,program,ext;
 function showFallback(){fallback.hidden=false;canvas.hidden=true;status.textContent='2D schematic fallback';for(const b of root.querySelectorAll('[data-vfb3]:not([data-vfb3="full"])'))b.disabled=true;}
 try{gl=canvas.getContext('webgl',{alpha:true,antialias:true});if(!gl||!industrial)throw Error('WebGL / fleet module unavailable');program=makeProgram(gl);ext=gl.getExtension('ANGLE_instanced_arrays');}catch(e){console.warn('CP008',e);showFallback();return {destroy(){},setActive(){}}}
 let yaw=.74,pitch=.30,dist=55,spin=false,cinema=false,active=true,raf=0,last=0,quality=1,pointers=new Map(),pin=0,disposed=false,lost=false;
 const linked=options.geothermal===true;let energy=linked,traffic=true,clouds=linked,clock=0,cinemaTime=0,fps=0,frames=0,measure=0,renderScale=1,adaptive=true,bench=null,lastMetrics=null;
 const uniform=Object.fromEntries(['P','V','T','Mode','Link','Cloud','Eye','WorldTex'].map(n=>[n,gl.getUniformLocation(program,n)]));
 const attrs=[['p',3,0],['n',3,12],['c',3,24],['e',1,36]].map(([n,size,offset])=>[gl.getAttribLocation(program,n),size,offset]);
 const xAttr=gl.getAttribLocation(program,'X'),aAttr=gl.getAttribLocation(program,'A'),allBuffers=[],instanceBuffer=gl.createBuffer();allBuffers.push(instanceBuffer);
 let tris=0,calls=0;
 function buffer(g){let b=gl.createBuffer();allBuffers.push(b);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,g,gl.STATIC_DRAW);return {b,vertices:g.length/10}}
 function replace(mesh,g){gl.bindBuffer(gl.ARRAY_BUFFER,mesh.b);gl.bufferData(gl.ARRAY_BUFFER,g,gl.STATIC_DRAW);mesh.vertices=g.length/10;}
 const hull=buffer(geometry(quality)),planet=buffer(planetGeometry(quality)),beam=buffer(beamGeometry()),shipCache=new Map(),machineCache=new Map();
 const gantry=buffer(industrial.gantryMesh()),trolley=buffer(industrial.trolleyMesh()),cable=buffer(industrial.cableMesh()),crate=buffer(industrial.crateMesh()),machinePositions=industrial.machineryTransforms();
 const gantryPositions=Array.from({length:6},(_,i)=>{const a=i*TAU/6+.12,r=5+(i%2?10.3:11.8);return [Math.sin(a)*r,.15,Math.cos(a)*r,a,0,1]});
 function ship(kind,lod){let k=kind+':'+lod;if(!shipCache.has(k))shipCache.set(k,buffer(industrial.shipMesh(kind,lod)));return shipCache.get(k)}
 function machine(lod){if(!machineCache.has(lod))machineCache.set(lod,buffer(industrial.machineryMesh(lod)));return machineCache.get(lod)}
 const texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,512,512,0,gl.RGBA,gl.UNSIGNED_BYTE,industrial.worldTexture(512));
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);
 gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 function bind(mesh){gl.bindBuffer(gl.ARRAY_BUFFER,mesh.b);for(const [a,n,o] of attrs){if(a<0)continue;gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,40,o)}}
 function single(mesh,transform,mode=0){bind(mesh);gl.uniform1f(uniform.Mode,mode);gl.disableVertexAttribArray(xAttr);gl.disableVertexAttribArray(aAttr);gl.vertexAttrib4f(xAttr,...transform.slice(0,4));gl.vertexAttrib2f(aAttr,...transform.slice(4,6));gl.drawArrays(gl.TRIANGLES,0,mesh.vertices);tris+=mesh.vertices/3;calls++;}
 const identity=[0,0,0,0,0,1];
 function batch(mesh,transforms,mode=0){if(!transforms.length)return;if(!ext||transforms.length===1){for(const tr of transforms)single(mesh,tr,mode);return}
  bind(mesh);gl.uniform1f(uniform.Mode,mode);gl.bindBuffer(gl.ARRAY_BUFFER,instanceBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(transforms.flat()),gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(xAttr);gl.vertexAttribPointer(xAttr,4,gl.FLOAT,false,24,0);ext.vertexAttribDivisorANGLE(xAttr,1);
  gl.enableVertexAttribArray(aAttr);gl.vertexAttribPointer(aAttr,2,gl.FLOAT,false,24,16);ext.vertexAttribDivisorANGLE(aAttr,1);
  ext.drawArraysInstancedANGLE(gl.TRIANGLES,0,mesh.vertices,transforms.length);ext.vertexAttribDivisorANGLE(xAttr,0);ext.vertexAttribDivisorANGLE(aAttr,0);gl.disableVertexAttribArray(xAttr);gl.disableVertexAttribArray(aAttr);
  tris+=mesh.vertices/3*transforms.length;calls++;
 }
 function clearMeasure(){last=0;frames=0;measure=0;fps=0}
 function setQuality(v){quality=v;replace(hull,geometry(quality));replace(planet,planetGeometry(quality));renderScale=1;clearMeasure();request()}
 function reportBenchmark(now,dt){if(!bench)return;if(bench.start===null){bench.start=now;return}if(dt>0){bench.samples.push(dt);bench.totalTris+=tris;bench.totalCalls+=calls;}
  const sec=(now-bench.start)/1000;if(sec<12){benchmarkStatus.textContent='BENCHMARK '+Math.min(12,sec).toFixed(1)+' / 12 s — '+bench.samples.length+' frames';return;}
  const a=bench.samples.slice().sort((a,b)=>a-b),avg=a.length?1000*a.length/a.reduce((x,y)=>x+y,0):0,p95=a[Math.min(a.length-1,Math.floor(a.length*.95))]||0;
  benchmarkStatus.textContent='12 s SAMPLE • '+avg.toFixed(1)+' FPS AVG • '+p95.toFixed(1)+' ms P95 FRAME • '+Math.round(bench.totalTris/Math.max(1,a.length)).toLocaleString()+' AVG SUBMITTED TRIANGLES • '+Math.round(bench.totalCalls/Math.max(1,a.length))+' AVG DRAWS';
  bench=null;const el=root.querySelector('[data-vfb3="benchmark"]');el.textContent='RUN 12s BENCHMARK';el.setAttribute('aria-pressed','false');
 }
 function cancelBench(reason){if(!bench)return;bench=null;benchmarkStatus.textContent='BENCHMARK CANCELLED — '+reason;const b=root.querySelector('[data-vfb3="benchmark"]');b.textContent='RUN 12s BENCHMARK';b.setAttribute('aria-pressed','false')}
 function setCinema(v){cinema=v;const b=root.querySelector('[data-vfb3="cinema"]');b.setAttribute('aria-pressed',String(v));b.textContent=v?'CINEMA: ON':'CINEMA: OFF';if(v){cinemaTime=0;spin=false;const b2=root.querySelector('[data-vfb3="spin"]');b2.textContent='AUTO ROTATE';b2.setAttribute('aria-pressed','false')}request()}
 const shots=[
  {yaw:.76,pitch:.32,dist:57,target:[0,-6,0],name:'ORBITAL ESTABLISHING'},
  {yaw:1.02,pitch:.20,dist:16,target:[2.05,1,16.8],name:'FREIGHT TERMINAL 01'},
  {yaw:2.42,pitch:.42,dist:22,target:[0,3.8,0],name:'CATHEDRAL COMPLEX'},
  {yaw:4.07,pitch:-.09,dist:55,target:[0,-9,0],name:'VERIDIAN HORIZON'}
 ];
 function camera(w,h){
  let yy=yaw,pp=pitch,dd=dist,target=[0,linked?-5:1,0],label='FREE ORBIT';
  if(cinema){const t=cinemaTime%48,k=Math.floor(t/12),a=shots[k],b=shots[(k+1)%shots.length],u=smooth(clamp((t%12-7)/5,0,1));let delta=((b.yaw-a.yaw+Math.PI*3)%TAU)-Math.PI;
   yy=a.yaw+delta*u+.10*Math.sin(t*.3);pp=mix(a.pitch,b.pitch,u);dd=mix(a.dist,b.dist,u);target=a.target.map((x,i)=>mix(x,b.target[i],u));if(!linked)target[1]=Math.max(1,target[1]);label=u>.5?b.name:a.name;if(!linked&&label==='VERIDIAN HORIZON')label='OUTER ORBIT';}
  let fit=dd*Math.max(1,1.02/(w/h)),eye=[target[0]+Math.sin(yy)*Math.cos(pp)*fit,target[1]+Math.sin(pp)*fit,target[2]+Math.cos(yy)*Math.cos(pp)*fit];
  if(linked)eye[1]=Math.max(-23,eye[1]);return {eye,target,dd,label};
 }
 function draw(now){
  raf=0;if(!active||disposed||document.hidden||!root.isConnected)return;
  const elapsed=last?Math.max(0,now-last):0,dt=Math.min(100,elapsed);last=now;clock+=dt*.001;if(cinema)cinemaTime+=dt*.001;if(spin&&!cinema)yaw+=dt*.00021;
  if(!measure){measure=now;frames=0;}frames++;if(now-measure>=750){fps=Math.round(frames*1000/(now-measure));measure=now;frames=0;if(adaptive&&!bench){if(fps<43)renderScale=Math.max(.65,renderScale*.90);else if(fps>59)renderScale=Math.min(1,renderScale+.035)}}
  const dpr=Math.min(devicePixelRatio||1,[1,1.35,1.45,1.5][quality])*renderScale,w=Math.max(1,Math.round(canvas.clientWidth*dpr)),h=Math.max(1,Math.round(canvas.clientHeight*dpr));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);tris=0;calls=0;
  const cam=camera(w,h);gl.uniformMatrix4fv(uniform.P,false,perspective(.75,w/h,.2,1600));gl.uniformMatrix4fv(uniform.V,false,look(cam.eye,cam.target));gl.uniform3fv(uniform.Eye,cam.eye);gl.uniform1f(uniform.T,clock);gl.uniform1f(uniform.Link,energy?1:0);gl.uniform1f(uniform.Cloud,clouds?1:0);gl.uniform1i(uniform.WorldTex,0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);
  if(linked)single(planet,identity,2);single(hull,identity);batch(gantry,gantryPositions);
  // Shared module mesh: 246 real pressure/cooling modules; lower tiers avoid unnecessary detail.
  if(quality>0){const lod=quality===3?2:quality===2?1:0,placements=!ext?machinePositions.filter((_,i)=>i%2===0):machinePositions;batch(machine(lod),placements)}
  let groups=new Map(),c=Array.from({length:6},()=>null),n={asc:0,in:0,dock:0,out:0,outer:0,ground:0},visible=0;
  if(traffic)for(let i=0;i<30;i++){
   const st=industrial.fleetState(i,clock,linked);if(!st.visible){n.ground++;continue;}visible++;
   if(st.phase==='DOCKED'){n.dock++;c[st.port]=st;}else if(st.phase==='ASCENT')n.asc++;else if(st.phase==='APPROACH'||st.phase==='INBOUND')n.in++;else if(st.phase==='OUTER TRANSIT')n.outer++;else n.out++;
   const d=Math.hypot(st.x-cam.eye[0],st.y-cam.eye[1],st.z-cam.eye[2]);
   const lod=quality===3?2:quality===2?(d<48?1:0):quality===1?(d<29?1:0):0,k=st.kind+':'+lod;
   if(!groups.has(k))groups.set(k,{mesh:ship(st.kind,lod),poses:[]});
   groups.get(k).poses.push([st.x,st.y,st.z,st.yaw,st.pitch,1]);
  }
  for(const {mesh,poses} of groups.values())batch(mesh,poses);
  let carts=[],loads=[];
  for(let port=0;port<6;port++){const a=port*TAU/6+.12,r=5+(port%2?10.3:11.8)-.62,st=c[port];
   if(st){const t=industrial.craneState(st);carts.push([t.x,2.02,t.z,t.yaw,0,1]);const len=Math.max(.10,1.81-t.y-.10);
    // Cable geometry is a unit segment. Scale uniformly (intentionally narrow).
    single(cable,[t.x,1.81,t.z,t.yaw,0,len]);loads.push([t.x,t.y,t.z,t.yaw,0,1.25]);}
   else carts.push([r*Math.sin(a),2.02,r*Math.cos(a),a,0,1]);
  }
  batch(trolley,carts);batch(crate,loads);
  if(clouds&&linked){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
   gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);single(planet,identity,3);gl.disable(gl.CULL_FACE);gl.depthMask(true);gl.disable(gl.BLEND);}
  if(energy){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);single(beam,identity,1);gl.depthMask(true);gl.disable(gl.BLEND)}
  if(trafficStatus){const label=traffic?('FLEET 30 • AIRSPACE '+visible+' • ASCENT '+n.asc+' • INBOUND '+n.in+' • UNLOADING '+n.dock+' • OUTBOUND '+n.out+' • TRANSIT '+n.outer+' • SURFACE '+n.ground):'TRAFFIC SUSPENDED';if(trafficStatus.textContent!==label)trafficStatus.textContent=label}
  const moving=spin||cinema||traffic||energy||clouds||bench;
  const info='PROCEDURAL 3D • '+Math.round(tris).toLocaleString()+' TRIANGLES • '+calls+' DRAWS • '+(moving?(fps?fps+' FPS':'MEASURING FPS'):'IDLE')+' • '+Math.round(renderScale*100)+'% SCALE • '+(ext?'INSTANCED':'BATCH FALLBACK')+' • '+cam.label;
  if(status.textContent!==info)status.textContent=info;lastMetrics={triangles:tris,drawCalls:calls,fps,quality,renderScale,visible,counts:n,instanced:!!ext};
  reportBenchmark(now,elapsed);if(moving)request();
 }
 function request(){if(!raf&&active&&!disposed&&!document.hidden)raf=requestAnimationFrame(draw)}
 function reset(){setCinema(false);yaw=.74;pitch=.30;dist=55;request()}
 const onDown=e=>{if(cinema)setCinema(false);canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);pin=0};
 const onMove=e=>{if(!pointers.has(e.pointerId))return;let old=pointers.get(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);if(pointers.size===1){yaw-=(e.clientX-old[0])*.008;pitch=clamp(pitch+(e.clientY-old[1])*.008,-1.42,1.42)}else if(pointers.size===2){let [a,b]=[...pointers.values()],n=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin&&n>0)dist=clamp(dist*pin/n,7,120);pin=n}request()};
 const up=e=>{pointers.delete(e.pointerId);pin=0};const wheel=e=>{e.preventDefault();if(cinema)setCinema(false);dist=clamp(dist*Math.exp(e.deltaY*.001),7,120);request()};
 const key=e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','=','Home'].includes(e.key))return;e.preventDefault();if(cinema)setCinema(false);if(e.key==='ArrowLeft')yaw-=.1;if(e.key==='ArrowRight')yaw+=.1;if(e.key==='ArrowUp')pitch=clamp(pitch+.1,-1.42,1.42);if(e.key==='ArrowDown')pitch=clamp(pitch-.1,-1.42,1.42);if(e.key==='+'||e.key==='=')dist=clamp(dist*.9,7,120);if(e.key==='-')dist=clamp(dist*1.1,7,120);if(e.key==='Home')reset();request()};
 for(const [name,fn] of [['pointerdown',onDown],['pointermove',onMove],['pointerup',up],['pointercancel',up],['keydown',key]])canvas.addEventListener(name,fn);canvas.addEventListener('wheel',wheel,{passive:false});
 function label(b,name,on){b.textContent=name+': '+(on?'ON':'OFF');b.setAttribute('aria-pressed',String(on))}
 const handler=e=>{const b=e.target.closest('[data-vfb3]'),k=b?.dataset.vfb3;if(!k)return;
  if(k==='reset')reset();if(k==='spin'){if(cinema)setCinema(false);spin=!spin;b.setAttribute('aria-pressed',String(spin));b.textContent=spin?'STOP ROTATION':'AUTO ROTATE'}
  if(k==='zoom-in'||k==='zoom-out'){if(cinema)setCinema(false);dist=clamp(dist*(k==='zoom-in'?.86:1.16),7,120)}
  if(k==='traffic'){cancelBench('scene changed');traffic=!traffic;label(b,'TRAFFIC',traffic)}
  if(k==='energy'&&linked){cancelBench('scene changed');energy=!energy;label(b,'ENERGY',energy)}
  if(k==='clouds'&&linked){cancelBench('scene changed');clouds=!clouds;label(b,'CLOUDS',clouds)}
  if(k==='cinema')setCinema(!cinema);
  if(k==='adaptive'){cancelBench('resolution changed');adaptive=!adaptive;renderScale=1;label(b,'ADAPTIVE',adaptive)}
  if(k==='quality'){cancelBench('quality changed');setQuality((quality+1)%4);b.textContent='QUALITY: '+['LOW','HIGH','ULTRA','OMNISSIAH'][quality]}
  if(k==='benchmark'){if(bench)cancelBench('stopped');else{bench={start:null,samples:[],totalTris:0,totalCalls:0};b.textContent='STOP BENCHMARK';b.setAttribute('aria-pressed','true');benchmarkStatus.textContent='PREPARING 12 s FRAME SAMPLE';clearMeasure()}}
  if(k==='full'){if(document.fullscreenElement)document.exitFullscreen?.();else root.requestFullscreen?.()?.catch(()=>{})}request()
 };
 const lostHandler=e=>{e.preventDefault();lost=true;active=false;cancelAnimationFrame(raf);raf=0;showFallback();};
 canvas.addEventListener('webglcontextlost',lostHandler);root.addEventListener('click',handler);const resize=new ResizeObserver(request);resize.observe(canvas);
 const visibility=()=>{if(document.hidden){cancelBench('page hidden');cancelAnimationFrame(raf);raf=0}else{last=0;request()}};document.addEventListener('visibilitychange',visibility);
 request();return {metrics:()=>lastMetrics,setActive(a){active=!!a&&!lost;if(!active){cancelBench('viewer paused');cancelAnimationFrame(raf);raf=0}else{last=0;request()}},destroy(){disposed=true;cancelAnimationFrame(raf);resize.disconnect();document.removeEventListener('visibilitychange',visibility);root.removeEventListener('click',handler);for(const [name,fn] of [['pointerdown',onDown],['pointermove',onMove],['pointerup',up],['pointercancel',up],['keydown',key],['wheel',wheel],['webglcontextlost',lostHandler]])canvas.removeEventListener(name,fn);for(const b of allBuffers)gl.deleteBuffer(b);gl.deleteTexture(texture);gl.deleteProgram(program)}}
}
window.VFBBastion3D={mount,geometry,craftGeometry,beamGeometry,planetGeometry,trafficState,surfaceAt,perspective,look};
})();
