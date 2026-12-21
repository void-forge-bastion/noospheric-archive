/* CP008 | Rotatable orthographic planetary survey, rendered from a procedural sphere. */
(function(){
'use strict';
const PI=Math.PI,TAU=2*PI,clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const sites=[
 {id:'north',name:'NORTH POLAR GRANARY',lat:89.4,lon:0,note:'Northern grain reserve. Both polar reserves were opened under Tiberius (SS3 Part IV). Author-approved visual area: about 9.6 million km² per complex, using an Earth-radius reference only. Silo districts and transport grids are illustrative.'},
 {id:'south',name:'SOUTH POLAR GRANARY',lat:-89.4,lon:0,note:'Southern grain reserve, part of the food supply for 42 billion citizens. Same author-approved reference area as the north; not an independent canon capacity figure.'},
 {id:'capital',name:'CAPITAL // OBSIDIAN SPIRE',lat:16,lon:0,note:'Planetary capital; governor’s residence at the summit and Tribunal of Obsidian (SS2 P23, P28; SS3 IV). The highest landmark in the visualization, surrounded by dense industrial hab-zones. Visual heights and coordinates are illustrative.'},
 {id:'thermal',name:'VOID-VENT // SECTOR 04',lat:8,lon:24,note:'Geothermal tap, bastion and spire in Sector 04 (SS1 A2 P01–P04; MRS P12); relay restored to full output by Cycle 75 (SS2 P31). Historical 70% surplus-energy transfer to the orbital Bastion.'},
 {id:'void',name:'VOID VENT 02 // PROVISIONAL',lat:-12,lon:-30,note:'Author-requested location marker; the currently available 117 chapters do not confirm the exact designation, role, architecture, or coordinates. Schematic district pending lore verification.'},
 {id:'iron',name:'IRON BASTION',lat:33,lon:-50,note:'Forward Fortress of Maniple Delta-Seven (SS2 P27). It was destroyed by Cycle 75 (SS2 P31); the historical survey uses a crater in the Cycle 75 view, and a schematic fortress in the earlier view.'},
 {id:'mining',name:'SOUTHERN MINING SECTORS',lat:-48,lon:50,note:'Illustrative extraction region; not an independently confirmed named canon site.'},
 {id:'port',name:'INDUSTRIAL LOGISTICS',lat:-8,lon:77,note:'Illustrative freight district; not an independently named canon site.'}
];
const rad=d=>d*PI/180;
function project(lat,lon,yaw,pitch){let a=rad(lat),b=rad(lon)-yaw,x=Math.cos(a)*Math.sin(b),y=Math.sin(a),z=Math.cos(a)*Math.cos(b);return [x,y*Math.cos(pitch)-z*Math.sin(pitch),y*Math.sin(pitch)+z*Math.cos(pitch)]}
function mount(root,options={}){
 if(window.VFBPlanetExplorer){try{const viewer=window.VFBPlanetExplorer.mount(root,sites,options);if(viewer)return viewer;}catch(err){console.warn("CP009 WebGL survey unavailable",err);const old=root.querySelector("canvas"),fresh=old.cloneNode(false);old.replaceWith(fresh);}}
 const spinButton=root.querySelector('[data-survey="spin"]');if(spinButton)spinButton.hidden=true;
 const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d'),list=root.querySelector('.vfb-survey-sites'),desc=root.querySelector('.vfb-survey-info');let yaw=0,pitch=.12,zoom=1,raf=0,active=true,selected='capital',pointers=new Map(),pin=0,drag=0,markers=[];
 const texSize=512,td=window.VFBIndustrial.worldTexture(texSize);
 let clouds=true,timer=0,cloudClock=0,prevCloud=0,cache=null;
 const off=document.createElement('canvas'),oc=off.getContext('2d');
 function choose(site,center=true){selected=site.id;if(center){yaw=rad(site.lon);pitch=clamp(rad(site.lat),-1.42,1.42);}desc.querySelector('h3').textContent=site.name;desc.querySelector('p').textContent=site.note;for(const b of list.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.site===selected));request()}
 for(const site of sites){let b=document.createElement('button');b.type='button';b.dataset.site=site.id;b.textContent=site.name;b.addEventListener('click',()=>choose(site));list.append(b)}
 function draw(now=performance.now()){raf=0;if(!active||document.hidden||!root.isConnected)return;
 if(timer){clearTimeout(timer);timer=0;}cloudClock+=prevCloud?Math.min(.22,(now-prevCloud)/1000):0;prevCloud=now;
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;const d=Math.min(devicePixelRatio||1,1.25),cw=Math.round(w*d),ch=Math.round(h*d);if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}ctx.setTransform(d,0,0,d,0,0);ctx.fillStyle='#090d13';ctx.fillRect(0,0,w,h);for(let i=0;i<100;i++){ctx.fillStyle=i%5?'#b8c8c944':'#dfdfd8aa';ctx.fillRect((i*137.39)%w,(i*97.15)%h,1,1)}
 const cx=w/2,cy=h/2,r=Math.min(w,h)*.42*zoom,N=Math.min(460,Math.max(180,Math.round(r*2*d))),cp=Math.cos(pitch),sp=Math.sin(pitch);
 // Cache inverse sphere projection while idle. The 8 Hz weather layer then
 // needs only inexpensive texture lookups, not another trigonometric sphere solve.
 if(!cache||cache.N!==N||cache.yaw!==yaw||cache.pitch!==pitch){
  off.width=off.height=N;const im=oc.createImageData(N,N),base=new Uint8Array(N*N*3),poles=new Float32Array(N*N),uv=new Int32Array(N*N).fill(-1);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)/N*2-1,y=1-(j+.5)/N*2,z2=1-x*x-y*y;if(z2<=0)continue;
   const z=Math.sqrt(z2),yy=y*cp+z*sp,zz=z*cp-y*sp,lat=Math.asin(clamp(yy,-1,1)),lon=Math.atan2(x,zz)+yaw,u=((lon+PI)%TAU+TAU)%TAU/TAU,v=(PI/2-lat)/PI,k=Math.min(texSize-1,Math.floor(v*texSize))*texSize+Math.floor(u*texSize),idx=j*N+i,light=.19+.68*Math.max(0,-x*.72+y*.25+z*.45),rim=(1-z)**3*27,
    terrain=td[k*4]/255,city=td[k*4+1]/255,polar=Math.pow(Math.abs(Math.sin(lat)),12),glow=city**.70*210*(1-polar*.90);
   uv[idx]=k;poles[idx]=Math.pow(Math.abs(yy),18);const b=idx*3;const ground=(25+terrain*69)*light; base[b]=clamp(ground*1.12+glow+rim*.66,0,255);base[b+1]=clamp(ground+glow*.53+rim*.88,0,255);base[b+2]=clamp(ground*.85+glow*.14+rim+polar*12,0,255);
  }cache={N,yaw,pitch,im,base,uv,poles};
 }
 const {im,base,uv,poles}=cache,pixels=im.data,shift=Math.floor(cloudClock*2.8),vshift=Math.floor(cloudClock*.8);
 for(let idx=0;idx<uv.length;idx++){let k=uv[idx];if(k<0)continue;let c=0;if(clouds){const u=(k%texSize+shift)%texSize,v=(Math.floor(k/texSize)+vshift)%texSize;const cloud=td[(v*texSize+u)*4+2]/255*(1-poles[idx])+.48*poles[idx];c=clamp((cloud-.39)/.28,0,1);c=c*c*(3-2*c)*.82;}
  const a=idx*4,b=idx*3;pixels[a]=base[b]*(1-c)+144*c;pixels[a+1]=base[b+1]*(1-c)+144*c;pixels[a+2]=base[b+2]*(1-c)+137*c;pixels[a+3]=255;
 }oc.putImageData(im,0,0);ctx.drawImage(off,cx-r,cy-r,r*2,r*2);ctx.strokeStyle='#a8b9bc66';ctx.beginPath();ctx.arc(cx,cy,r,0,TAU);ctx.stroke();
 markers=[];for(const site of sites){const [x,y,z]=project(site.lat,site.lon,yaw,pitch);if(z<.025)continue;let px=cx+x*r,py=cy-y*r;if(px<0||px>w||py<0||py>h)continue;markers.push({site,x:px,y:py});ctx.strokeStyle=site.id===selected?'#fff1b1':'#78e2c3';ctx.fillStyle=site.id===selected?'#fff1b1':'#78e2c3';ctx.beginPath();ctx.arc(px,py,site.id===selected?6:3.5,0,TAU);ctx.stroke();if(site.id===selected){ctx.font='11px monospace';ctx.textAlign=px>w*.5?'right':'left';ctx.fillText(site.name,px+(px>w*.5?-9:9),py-9);}}
 if(clouds&&active&&!document.hidden)timer=setTimeout(request,125);
 }
 function request(){if(active&&!document.hidden&&!raf)raf=requestAnimationFrame(draw)}
 const down=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);pin=0;drag=0};
 const move=e=>{if(!pointers.has(e.pointerId))return;let o=pointers.get(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);drag+=Math.hypot(e.clientX-o[0],e.clientY-o[1]);if(pointers.size===1){yaw-=(e.clientX-o[0])*.009;pitch=clamp(pitch+(e.clientY-o[1])*.009,-1.5,1.5)}else if(pointers.size===2){const [a,b]=[...pointers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin)zoom=clamp(zoom*d/pin,.7,2.8);pin=d;drag=100}request()};
 const up=e=>{if(e.type==='pointerup'&&drag<6&&pointers.size===1){const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;const hit=markers.find(m=>Math.hypot(m.x-x,m.y-y)<18);if(hit)choose(hit.site,false)}pointers.delete(e.pointerId);pin=0};
 const wheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.7,2.8);request()};
 const key=e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','Home'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')yaw-=.15;if(e.key==='ArrowRight')yaw+=.15;if(e.key==='ArrowUp')pitch=clamp(pitch+.15,-1.5,1.5);if(e.key==='ArrowDown')pitch=clamp(pitch-.15,-1.5,1.5);if(e.key==='+')zoom=clamp(zoom*1.15,.7,2.8);if(e.key==='-')zoom=clamp(zoom/1.15,.7,2.8);if(e.key==='Home'){zoom=1;choose(sites[2]);}request()};
 const control=e=>{const k=e.target.dataset.survey;if(k==='reset'){zoom=1;choose(sites[2]);}if(k==='in'){zoom=clamp(zoom*1.2,.7,2.8);request()}if(k==='out'){zoom=clamp(zoom/1.2,.7,2.8);request()}if(k==='clouds'){clouds=!clouds;e.target.textContent='CLOUDS: '+(clouds?'ON':'OFF');e.target.setAttribute('aria-pressed',String(clouds));request()}};
 for(const [k,f] of [['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up],['keydown',key]])canvas.addEventListener(k,f);canvas.addEventListener('wheel',wheel,{passive:false});root.addEventListener('click',control);const resize=new ResizeObserver(request);resize.observe(canvas);const vis=()=>{clearTimeout(timer);timer=0;prevCloud=0;cancelAnimationFrame(raf);raf=0;request()};document.addEventListener('visibilitychange',vis);choose(sites[2],false);
 return {setActive(a){active=!!a;prevCloud=0;if(!active){clearTimeout(timer);timer=0;cancelAnimationFrame(raf);raf=0}else request()},destroy(){active=false;clearTimeout(timer);cancelAnimationFrame(raf);resize.disconnect();document.removeEventListener('visibilitychange',vis);root.removeEventListener('click',control)}}
}
window.VFBPlanetSurvey={mount,sites,project};
})();
