/* CP009: perspective ray/sphere survey. One fullscreen triangle, no additional hull mesh. */
(function(){
'use strict';
const P=Math.PI,rad=x=>x*P/180,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,
 n=(a)=>{let l=Math.hypot(...a)||1;return a.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),sub=(a,b)=>a.map((x,i)=>x-b[i]),dir=(a,b)=>[Math.cos(a)*Math.sin(b),Math.sin(a),Math.cos(a)*Math.cos(b)];
const VS='attribute vec2 p; void main(){gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;
uniform vec2 res; uniform vec3 eye,fw,rt,up; uniform float clock,spin,clouds,zoom,ruin; uniform sampler2D world;
const float PI=3.14159265;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 direction(float a,float b){return vec3(cos(a)*sin(b),sin(a),cos(a)*cos(b));}
vec2 sphere(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,h=b*b-c;if(h<0.)return vec2(-1.);h=sqrt(h);return vec2(-b-h,-b+h);}
vec2 uv(vec3 p){return vec2(fract(atan(p.x,p.z)/(2.*PI)+.5),.5-asin(clamp(p.y,-1.,1.))/PI);}
vec3 rot(vec3 p,float a){return vec3(p.x*cos(a)-p.z*sin(a),p.y,p.x*sin(a)+p.z*cos(a));}
float grid(vec2 p,float s,float w){vec2 q=abs(fract(p*s)-.5);return 1.-smoothstep(w,w+.025,min(q.x,q.y));}
float block(vec2 p,float s){vec2 q=abs(fract(p*s)-.5);return 1.-smoothstep(.36,.46,max(q.x,q.y));}
vec2 local(vec3 p,vec3 c){vec3 e=normalize(cross(vec3(0.,1.,0.),c));return vec2(dot(p,e),dot(p,cross(c,e)));}
float region(vec3 p,vec3 c,float a){return smoothstep(cos(a),cos(a*.75),dot(p,c));}
float boxhit(vec3 o,vec3 d,vec3 c,vec3 b){vec3 r=1./(d+vec3(.0000001)),t=(c-o)*r,k=abs(b*r);vec3 lo=t-k,hi=t+k;float a=max(max(lo.x,lo.y),lo.z),z=min(min(hi.x,hi.y),hi.z);return z>=max(a,0.)?max(a,0.):1e5;}
void structures(vec3 o,vec3 d,vec3 c,float kind,inout float best,inout vec3 col){
 vec3 e=normalize(cross(vec3(0.,1.,0.),c)),f=cross(c,e);
 vec3 q=vec3(dot(o-c,e),dot(o-c,c),dot(o-c,f)),v=vec3(dot(d,e),dot(d,c),dot(d,f));
 float test=boxhit(q,v,vec3(0.,.012,0.),vec3(.043,.035,.043));
 if(test>=best||test>10.)return;
 float hit=1e5;
 if(kind<.5){
  // Obsidian Spire: podium, tiered gothic dark central tower and needle.
  hit=min(hit,boxhit(q,v,vec3(0.,.003,0.),vec3(.012,.004,.012)));
  hit=min(hit,boxhit(q,v,vec3(0.,.010,0.),vec3(.0048,.011,.0048)));
  hit=min(hit,boxhit(q,v,vec3(0.,.022,0.),vec3(.003,.008,.003)));
  hit=min(hit,boxhit(q,v,vec3(0.,.033,0.),vec3(.0009,.006,.0009)));
  for(int i=0;i<4;i++){float a=float(i)*1.570796;hit=min(hit,boxhit(q,v,vec3(cos(a)*.008,.006,sin(a)*.008),vec3(.002,.008,.002)));}
  // Inner capital skyline, lower than the central Spire. Analytic solids, no new vertex geometry.
  for(int i=0;i<20;i++){float fi=float(i),a=fi*2.39996,r=.017+.003*mod(fi,7.);float h=.003+.009*hash(vec2(fi,7.));vec3 base=vec3(cos(a)*r,h*.5,sin(a)*r);hit=min(hit,boxhit(q,v,base,vec3(.0019+hash(vec2(fi,8.))*.0013,h*.5,.0022)));}
 }else if(kind<1.5){
  hit=min(hit,boxhit(q,v,vec3(0.,.002,0.),vec3(.015,.003,.015)));
  for(int i=0;i<4;i++){float a=float(i)*1.570796;hit=min(hit,boxhit(q,v,vec3(cos(a)*.009,.005,sin(a)*.009),vec3(.0026,.006,.0026)));}
  hit=min(hit,boxhit(q,v,vec3(0.,.011,0.),vec3(.0025,.013,.0025)));
 }else if(ruin<.5){
  hit=min(hit,boxhit(q,v,vec3(0.,.003,0.),vec3(.018,.004,.014)));
  for(int i=0;i<4;i++){float a=float(i)*1.570796+.7854;hit=min(hit,boxhit(q,v,vec3(cos(a)*.018,.007,sin(a)*.018),vec3(.004,.006,.004)));}
  hit=min(hit,boxhit(q,v,vec3(0.,.008,0.),vec3(.007,.008,.007)));
 }
 if(hit<best){best=hit;vec3 h=q+v*hit;float facade=step(.78,fract(h.y*520.))*step(.63,fract((abs(h.x)>abs(h.z)?h.z:h.x)*850.));float roof=step(.92,fract(h.y*1000.));float lights=facade*(1.-roof*.7);col=vec3(.18,.16,.145)+vec3(.90,.52,.12)*lights*.65+vec3(.25,.20,.15)*max(0.,-v.x);}
}
void main(){
 vec2 xy=(gl_FragCoord.xy*2.-res)/res.y;
 vec3 ray=normalize(fw+(rt*xy.x+up*xy.y)*.44),o=rot(eye,spin),d=rot(ray,spin);
 vec2 g=sphere(o,d,1.);float farT=g.x>0.?g.x:1e5;
 vec3 col=vec3(.009,.013,.019);float star=hash(floor(gl_FragCoord.xy/2.));col+=vec3(.35,.43,.52)*step(.9985,star);
 vec3 cap=direction(.279253,0.),vent=direction(.139626,.418879),iron=direction(.575959,-.872665),vent2=direction(-.20944,-.523599);
 if(g.x>0.){
  vec3 p=normalize(o+d*g.x),t=texture2D(world,uv(p)).rgb;
  float day=.21+.79*max(0.,dot(p,rot(normalize(vec3(-.5,.5,.9)),spin)));
  float large=t.r, city=pow(t.g,1.45);
  vec2 q=uv(p)*vec2(2.,1.);float fine=hash(floor(q*1800.));
  col=vec3(.125,.107,.087)+large*vec3(.19,.15,.105);
  col*=day*(.80+.28*fine);
  col+=vec3(.95,.43,.055)*city*(.33+.67*(1.-day));
  float dense=region(p,cap,.24);vec2 lc=local(p,cap);
  float arter=grid(lc,48.,.045), street=grid(lc,310.,.032), blocks=block(lc,310.);
  float district=.35+.65*hash(floor(lc*31.));float lamps=step(.40,hash(floor(lc*950.)))*blocks*district;
  vec3 urb=vec3(.16,.13,.108)*day+vec3(.78,.38,.085)*(arter*.53+lamps*.36+street*.14);
  col=mix(col,urb,dense);
  // Continent-sized polar storage complexes. Orthogonal engineered storage rows, not country silhouettes.
  float pole=smoothstep(cos(.279253),cos(.263),abs(p.y));vec2 pq=p.xz;
  float roads=grid(pq,27.,.021),silos=block(pq,110.),micro=grid(pq,460.,.08);vec2 cell=fract(pq*110.)-.5;float dome=1.-smoothstep(.28,.42,length(cell));float siloShading=clamp(.67-cell.x*1.2+cell.y*.5,.15,1.);
  float sector=hash(floor(pq*27.));
  vec3 grain=mix(vec3(.14,.13,.11),vec3(.44,.33,.20),silos*(.45+.55*sector));grain=mix(grain,vec3(.73,.64,.42)*siloShading,dome*.88);
  if(p.y<0.)grain=mix(grain,vec3(.32,.40,.41),.32);
  grain=grain*day+vec3(.88,.55,.16)*(roads*.36+micro*silos*.05);
  col=mix(col,grain,pole);
  for(int i=0;i<3;i++){
   vec3 c=i==0?vent:i==1?iron:vent2;float z=region(p,c,.055);vec2 l=local(p,c);
   float roads2=grid(l,130.,.045),build=block(l,390.);
   vec3 fac=vec3(.14,.145,.15)*day+vec3(.94,.35,.065)*(roads2*.35+build*.12);
   if(i==0)fac+=vec3(.12,.48,.78)*exp(-length(l)*270.)*.8;
   if(i==1&&ruin>.5){float crater=1.-smoothstep(.009,.024,length(l));fac=mix(fac,vec3(.055,.036,.027),crater);}
   if(i==2)fac=mix(col,fac,.50);
   col=mix(col,fac,z);
  }
  float rim=pow(1.-max(0.,dot(p,-d)),3.);col+=vec3(.23,.30,.33)*rim;
 }
 // True 3-D analytic solid intersections for the primary monuments.
 // Restrict the expensive intersections to near-orbit views.
 if(zoom<1.68){structures(o,d,cap,0.,farT,col);structures(o,d,vent,1.,farT,col);structures(o,d,iron,2.,farT,col);}
 vec2 a=sphere(o,d,1.009);if(a.x>0.&&a.x<farT){
  vec3 p=normalize(o+d*a.x);float limb=pow(1.-max(0.,dot(p,-d)),4.);
  col+=vec3(.26,.31,.32)*limb*.60;
  if(clouds>.5){vec2 u=uv(p);u.x=fract(u.x+clock*.0039);u.y=clamp(u.y+.005*sin(clock*.12+u.x*16.),0.,1.);
   float c=texture2D(world,u).b;float detail=texture2D(world,vec2(fract(u.x*4.),fract(u.y*4.))).b;float mask=smoothstep(.43,.77,c*.80+detail*.20)*.76;
   float open=region(p,cap,.045)*.68+region(p,vent,.035)*.50+smoothstep(.965,.999,abs(p.y))*.52;
   mask*=1.-clamp(open,0.,.88);col=mix(col,vec3(.46,.43,.39)*( .48+.52*max(0.,dot(p,rot(vec3(-.5,.5,.707),spin)))),mask);
  }
 }
 gl_FragColor=vec4(pow(clamp(col,0.,1.),vec3(.86)),1.);
}`;
function mount(root,sites,options={}){
 const canvas=root.querySelector('canvas');let gl;
 // Probe a separate canvas so the existing 2D fallback remains available.
 try{if(!document.createElement('canvas').getContext('webgl'))return null;gl=canvas.getContext('webgl',{antialias:false,alpha:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});}catch{return null}if(!gl)return null;
 const shader=(type,src)=>{let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
 let program=gl.createProgram(),vs=shader(gl.VERTEX_SHADER,VS),fs=shader(gl.FRAGMENT_SHADER,FS);gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 let buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);let attr=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);const size=512;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,window.VFBIndustrial.worldTexture(size));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const U={};for(const k of ['res','eye','fw','rt','up','clock','spin','clouds','zoom','ruin','world'])U[k]=gl.getUniformLocation(program,k);gl.uniform1i(U.world,0);
 const stage=canvas.parentElement,overlay=document.createElement('div');overlay.className='vfb-planet-markers';stage.append(overlay);
 const hud=document.createElement('div');hud.className='vfb-planet-hud';stage.append(hud);
 const list=root.querySelector('.vfb-survey-sites'),desc=root.querySelector('.vfb-survey-info');
 let active=true,raf=0,last=0,clock=0,spin=0,clouds=true,rotating=true,lat=.22,lon=0,distance=3.4,goal={lat:.22,lon:0,distance:3.4},selected='capital',following=false,pointers=new Map(),pin=0,drag=0,camera=null,scale=1,avg=17;
 const badges=[];
 function select(s,zoom=true){selected=s.id;following=true;goal={lat:rad(s.lat),lon:rad(s.lon),distance:zoom?(s.id==='north'||s.id==='south'?1.74:s.id==='capital'?1.11:1.10):distance};
 desc.querySelector('h3').textContent=s.name;desc.querySelector('p').textContent=s.note;
 for(const b of list.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.site===selected));request();}
 for(const s of sites){const b=document.createElement('button');b.type='button';b.dataset.site=s.id;b.textContent=s.name;b.addEventListener('click',()=>select(s));list.append(b);const tag=document.createElement('button');tag.type='button';tag.className='vfb-planet-marker';tag.textContent=s.name;tag.addEventListener('click',()=>select(s));overlay.append(tag);badges.push([s,tag]);}
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 function draw(now){raf=0;if(!active||document.hidden||!root.isConnected)return;let dt=last?Math.min(.06,(now-last)/1000):.016;last=now;clock+=dt;if(rotating)spin+=dt*.0045;
 avg=avg*.96+dt*1000*.04;if(avg>25)scale=Math.max(.65,scale-.004);else if(avg<17)scale=Math.min(1,scale+.002);
 let ease=1-Math.exp(-dt*3.8);lat=mix(lat,goal.lat,ease);lon+=wrap(goal.lon-lon)*ease;distance=mix(distance,goal.distance,ease);
 // Globe rotates freely. Local approach follows most of the rotation with a slow relative drift.
 const phase=following?spin*.85:0,center=dir(lat,lon+phase),r=dir(lat,lon+phase),near=clamp((1.8-distance)/.65,0,1),
 eye=dir(clamp(lat-near*.092,-1.55,1.55),lon+phase).map(x=>x*distance),
 target=center.map(x=>x*near),fw=n(sub(target,eye)),rt=n(cross(fw,[0,1,0])),up=n(cross(rt,fw));camera={eye,fw,rt,up};
 let w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;let d=Math.min(devicePixelRatio||1,1.35)*scale,cw=Math.max(1,Math.round(w*d)),ch=Math.max(1,Math.round(h*d));if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}gl.viewport(0,0,cw,ch);
 gl.uniform2f(U.res,cw,ch);for(const [k,v] of Object.entries(camera))gl.uniform3fv(U[k],v);gl.uniform1f(U.clock,clock);gl.uniform1f(U.spin,spin);gl.uniform1f(U.clouds,+clouds);gl.uniform1f(U.zoom,distance);gl.uniform1f(U.ruin,options.ruin===false?0:1);gl.drawArrays(gl.TRIANGLES,0,3);
 for(const [s,b] of badges){let p=dir(rad(s.lat),rad(s.lon)+spin),v=sub(p,eye),z=dot(v,fw),x=dot(v,rt)/z*h/.88+w/2,y=h/2-dot(v,up)/z*h/.88;let show=z>0&&dot(p,eye)>1.001&&x>10&&x<w-10&&y>10&&y<h-35;
 b.hidden=!show;if(show){b.style.left=x+'px';b.style.top=y+'px';b.classList.toggle('selected',s.id===selected);}}
 hud.textContent=(distance<1.19?'LOW ORBIT':distance<1.7?'REGIONAL APPROACH':'GLOBAL SURVEY')+' // '+Math.round((distance-1)*6371).toLocaleString('en-US')+' km REF. ALT • '+Math.round(scale*100)+'%';
 request();
 }
 function request(){if(active&&!document.hidden&&!raf)raf=requestAnimationFrame(draw)}
 function reset(){following=false;goal={lat:.22,lon:0,distance:Math.max(3.4,2.8*canvas.clientHeight/Math.max(1,canvas.clientWidth))};request();}
 function zoom(f){goal.distance=clamp(1+(goal.distance-1)*f,1.055,Math.max(3.4,2.8*canvas.clientHeight/Math.max(1,canvas.clientWidth)));request()}
 function pick(x,y){if(!camera)return;let w=canvas.clientWidth,h=canvas.clientHeight,{eye,fw,rt,up}=camera,d=n(fw.map((v,i)=>v+.44*(rt[i]*(2*x-w)/h+up[i]*(h-2*y)/h))),b=dot(eye,d),q=b*b-dot(eye,eye)+1;if(q<0)return;let t=-b-Math.sqrt(q);if(t<0)return;let p=n(eye.map((v,i)=>v+d[i]*t));following=true;goal={lat:Math.asin(p[1]),lon:Math.atan2(p[0],p[2])-spin,distance:1.10};desc.querySelector('h3').textContent='SURFACE APPROACH';desc.querySelector('p').textContent='Free survey of the industrial surface. Coordinates and altitude are illustrative.';request();}
 const down=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);pin=0;drag=0;};
 const move=e=>{if(!pointers.has(e.pointerId))return;let a=pointers.get(e.pointerId),dx=e.clientX-a[0],dy=e.clientY-a[1];pointers.set(e.pointerId,[e.clientX,e.clientY]);drag+=Math.hypot(dx,dy);if(pointers.size===1){if(following){goal.lon+=spin*.85;following=false;}let speed=.0025*clamp(distance-1,.12,1.8);goal.lon-=dx*speed;goal.lat=clamp(goal.lat+dy*speed,-1.56,1.56);}else{let [p1,p2]=pointers.values(),z=Math.hypot(p1[0]-p2[0],p1[1]-p2[1]);if(pin)zoom(pin/z);pin=z;drag=100;}request()};
 const release=e=>{if(e.type==='pointerup'&&drag<6&&pointers.size===1){let r=canvas.getBoundingClientRect();pick(e.clientX-r.left,e.clientY-r.top);}pointers.delete(e.pointerId);pin=0};
 const wheel=e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.0016))};
 const key=e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','Home','Enter'].includes(e.key))return;e.preventDefault();switch(e.key){case'Home':reset();break;case'Enter':select(sites.find(s=>s.id===selected)||sites[0]);break;case'+':zoom(.72);break;case'-':zoom(1.4);break;case'ArrowLeft':goal.lon-=.1;break;case'ArrowRight':goal.lon+=.1;break;case'ArrowUp':goal.lat=clamp(goal.lat+.1,-1.56,1.56);break;case'ArrowDown':goal.lat=clamp(goal.lat-.1,-1.56,1.56);break;}request()};
 const control=e=>{let k=e.target.dataset.survey;if(k==='reset')reset();if(k==='in')zoom(.72);if(k==='out')zoom(1.4);if(k==='clouds'){clouds=!clouds;e.target.textContent='CLOUDS: '+(clouds?'ON':'OFF');e.target.setAttribute('aria-pressed',String(clouds))}if(k==='spin'){rotating=!rotating;e.target.textContent='ROTATION: '+(rotating?'ON':'OFF');e.target.setAttribute('aria-pressed',String(rotating))}request()};
 const vis=()=>{cancelAnimationFrame(raf);raf=0;last=0;request()},resize=new ResizeObserver(request);
 for(const [k,f] of [['pointerdown',down],['pointermove',move],['pointerup',release],['pointercancel',release],['keydown',key],['wheel',wheel]])canvas.addEventListener(k,f,k==='wheel'?{passive:false}:undefined);
 root.addEventListener('click',control);document.addEventListener('visibilitychange',vis);resize.observe(canvas);if(canvas.clientWidth&&canvas.clientHeight){distance=goal.distance=Math.max(3.4,2.8*canvas.clientHeight/canvas.clientWidth);}desc.querySelector('h3').textContent='VERIDIAN PRIME';desc.querySelector('p').textContent='Select a landmark or tap the planet for a continuous approach to low orbit.';request();
 return {setActive(v){active=!!v;last=0;if(!active){cancelAnimationFrame(raf);raf=0}else request()},destroy(){active=false;cancelAnimationFrame(raf);resize.disconnect();document.removeEventListener('visibilitychange',vis);root.removeEventListener('click',control);gl.deleteTexture(tex);gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);overlay.remove();hud.remove();},select};
}
window.VFBPlanetExplorer={mount,VS,FS};
})();
