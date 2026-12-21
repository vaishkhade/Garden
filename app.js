// APP: petals, mist, controls, picking, glow, UI, loop
(()=>{
const {camera,renderer,scene,U}=G,lib=FLOWER_LIBRARY,PI=Math.PI,$=id=>document.getElementById(id);
const windAt=(x,z,t)=>{const a=Math.sin(x*.11+z*.07+t*1.1)+.5*Math.sin(x*.31-z*.23+t*2.3),b=Math.cos(z*.13+t*.9)+.4*Math.sin(x*.4+t*3.1),
 g=.5+.5*Math.sin(t*.35+x*.04+z*.05),k=U.uWind.value*(.6+g);return[(.7+a*.5)*k,(.25+b*.3)*k];};
// ---------- drifting petals (soft, curved, cherry-blossom style)
const NP=320,pg=(()=>{const NR=5,NC=4,pos=[],col=[],idx=[],L=.1,W=.062;
 for(let k=0;k<=NR;k++){const v=k/NR,w=W*Math.pow(Math.max(Math.sin(Math.PI*(.08+.92*v)),0),.55)*.5+(k==NR?0:0);
  for(let j=0;j<NC;j++){const u=j/(NC-1)*2-1;pos.push(u*w,(v-.5)*L+Math.abs(u)*.004,u*u*w*.9+v*v*.012);const s=.82+.18*v;col.push(s,s*(.93+.07*v),s*(.9+.1*v));}}
 for(let k=0;k<NR;k++)for(let j=0;j<NC-1;j++){const a=k*NC+j;idx.push(a,a+1,a+NC+1,a,a+NC+1,a+NC);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g;})();
const pm=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,vertexColors:true,roughness:.6,emissive:0xff9fb8,emissiveIntensity:.06});
const petals=new THREE.InstancedMesh(pg,pm,NP),PS=[],pal=[0xffd6e2,0xffc4d6,0xffe9f0,0xffffff,0xf6a9c3,0xffdfe8,0xffd9b3];
const _c=new THREE.Color();
const spawn=(p,init)=>{const a=Math.random()*PI*2,r=Math.sqrt(Math.random())*26,cx=camera.position.x-(init?0:10),cz=camera.position.z;
 p.x=cx+Math.cos(a)*r;p.z=cz+Math.sin(a)*r;p.y=G.Hg(p.x,p.z)+.6+Math.random()*(init?7:8);
 p.ry=Math.random()*6;p.sy=(Math.random()-.5)*1.4;p.s=.7+Math.random()*.7;p.ph=Math.random()*10;p.fa=.5+Math.random()*.6;};
for(let i=0;i<NP;i++){const p={};spawn(p,true);PS.push(p);petals.setColorAt(i,_c.setHex(pal[Math.random()<.78?i%4:4+i%3]).convertSRGBToLinear());}
petals.frustumCulled=false;scene.add(petals);
const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=new THREE.Vector3(),S=new THREE.Vector3();
function updatePetals(dt,t){for(let i=0;i<NP;i++){const p=PS[i],w=windAt(p.x,p.z,t);
 p.x+=(w[0]*1.9+Math.sin(t*.9+p.ph)*.35)*dt;p.z+=(w[1]*1.9+Math.cos(t*.8+p.ph)*.35)*dt;
 p.y+=(Math.sin(t*1.1+p.ph*2)*.22-.2+Math.max(0,w[0]-1.2)*.35)*dt;p.ry+=p.sy*dt;
 const gy=Math.max(G.Hg(p.x,p.z),G.WL);if(p.y<gy+.03||Math.hypot(p.x-camera.position.x,p.z-camera.position.z)>30)spawn(p,false);
 E.set(Math.sin(t*1.6+p.ph)*p.fa+.5,p.ry,Math.sin(t*1.3+p.ph*1.7)*p.fa);Q.setFromEuler(E);M.compose(P.set(p.x,p.y,p.z),Q,S.set(p.s,p.s,p.s));petals.setMatrixAt(i,M);}
 petals.instanceMatrix.needsUpdate=true;}
// ---------- fireflies (night)
(()=>{const n=Math.round(1500*G.DENS),pos=new Float32Array(n*3),sd=new Float32Array(n*4);
 for(let i=0;i<n;i++){let x,z;do{x=(G.rnd()*2-1)*42;z=-24+G.rnd()*66;}while(G.inPond(x,z,-3)&&G.rnd()<.7);
  pos.set([x,Math.max(G.Hg(x,z),G.WL)+.25+G.rnd()*2.2,z],i*3);sd.set([G.rnd(),G.rnd(),G.rnd(),G.rnd()],i*4);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aSeed',new THREE.BufferAttribute(sd,4));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uTime:G.U.uTime,uNight:G.U.uNight,uPx:{value:innerHeight},uFogR:G.U.uFogR},
  vertexShader:`attribute vec4 aSeed;uniform float uTime,uPx;uniform vec2 uFogR;varying float vB;
   void main(){float t=uTime;vec3 p=position;float s=aSeed.x*6.28;
    p.x+=sin(t*.35+s)*1.6+sin(t*.9+aSeed.y*20.)*.4;p.z+=cos(t*.3+s*1.3)*1.6+cos(t*.8+aSeed.z*20.)*.4;p.y+=sin(t*.5+aSeed.w*9.)*.5;
    vB=pow(.5+.5*sin(t*(1.1+aSeed.y*1.6)+aSeed.w*60.),4.);
    vec4 mv=modelViewMatrix*vec4(p,1.);vB*=1.-smoothstep(uFogR.x,uFogR.y,-mv.z);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(uPx*.14*(.6+aSeed.z*.8)/-mv.z,3.,44.);}`,
  fragmentShader:`uniform float uNight;varying float vB;
   void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,d);a=a*a;float core=smoothstep(.3,0.,d);
    vec3 c=mix(vec3(.7,1.,.25),vec3(1.,.97,.7),core);gl_FragColor=vec4(c*(a*.9+core),(a*.95+core*.6)*(.1+.9*vB)*uNight);}`});
 const f=new THREE.Points(g,m);f.frustumCulled=false;f.visible=false;f.renderOrder=5;G.fireflies=f;G.scene.add(f);
 addEventListener('resize',()=>{m.uniforms.uPx.value=innerHeight;});})();
// ---------- bloom (night glow) via an sRGB multisampled composer
(()=>{const pr=renderer.getPixelRatio(),w=innerWidth,h=innerHeight,gl2=renderer.capabilities.isWebGL2;
 const rt=gl2?new THREE.WebGLMultisampleRenderTarget(w*pr,h*pr,{format:THREE.RGBAFormat,encoding:THREE.sRGBEncoding}):new THREE.WebGLRenderTarget(w*pr,h*pr,{format:THREE.RGBAFormat,encoding:THREE.sRGBEncoding});
 if(gl2)rt.samples=4;
 const comp=new THREE.EffectComposer(renderer,rt);comp.setPixelRatio(pr);comp.setSize(w,h);
 comp.addPass(new THREE.RenderPass(scene,camera));const bloom=new THREE.UnrealBloomPass(new THREE.Vector2(w/2,h/2),.5,.4,.72);comp.addPass(bloom);
 addEventListener('resize',()=>{comp.setSize(innerWidth,innerHeight);bloom.setSize(innerWidth/2,innerHeight/2);});
 G.bloom=bloom;G.composer=comp;})();
// ---------- night sparkles: glitter + bokeh drifting through the garden
(()=>{const mk=(n,big)=>{const pos=new Float32Array(n*3),sd=new Float32Array(n*4),cl=new Float32Array(n*3),pal=[[1,1,1],[1,.75,.9],[.7,.9,1],[1,.9,.6],[.85,.75,1]];
  for(let i=0;i<n;i++){const x=(G.rnd()*2-1)*40,z=-22+G.rnd()*62;pos.set([x,Math.max(G.Hg(x,z),G.WL)+.1+G.rnd()*(big?4:2.6),z],i*3);sd.set([G.rnd(),G.rnd(),G.rnd(),G.rnd()],i*4);cl.set(pal[Math.floor(G.rnd()*pal.length)],i*3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aSeed',new THREE.BufferAttribute(sd,4));g.setAttribute('aCol',new THREE.BufferAttribute(cl,3));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uTime:U.uTime,uNight:U.uNight,uPx:{value:innerHeight},uFogR:U.uFogR},
   vertexShader:`attribute vec4 aSeed;attribute vec3 aCol;uniform float uTime,uPx;uniform vec2 uFogR;varying float vB;varying vec3 vC;
    void main(){vec3 p=position;float t=uTime;p.y+=mod(t*.12*(.3+aSeed.x)+aSeed.y*3.,3.)-1.5;p.x+=sin(t*.4+aSeed.z*30.)*.4;p.z+=cos(t*.35+aSeed.w*30.)*.4;
     vB=pow(.5+.5*sin(t*(2.+aSeed.y*5.)+aSeed.w*60.),${big?'2.':'3.'});vC=aCol;
     vec4 mv=modelViewMatrix*vec4(p,1.);vB*=1.-smoothstep(uFogR.x,uFogR.y,-mv.z);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(uPx*${big?'.09':'.05'}*(.5+aSeed.z)/-mv.z,1.,${big?'60.':'14.'});}`,
   fragmentShader:`uniform float uNight;varying float vB;varying vec3 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=${big?'smoothstep(1.,.6,d)*.22':'pow(max(0.,1.-d),3.)*1.6'};
    gl_FragColor=vec4(vC*a*(.15+.85*vB)*uNight,1.);}`});
  const p=new THREE.Points(g,m);p.frustumCulled=false;p.renderOrder=6;scene.add(p);addEventListener('resize',()=>m.uniforms.uPx.value=innerHeight);};
 mk(Math.round(5000*G.DENS),false);mk(Math.round(350*G.DENS),true);})();
// night toggle
(()=>{const b=$('night');const set=on=>{G.night.target=on?1:0;b.classList.toggle('on',on);b.textContent=on?'☀️ Day':'🌙 Night';};
 b.onclick=()=>set(G.night.target<.5);addEventListener('keydown',e=>{if(e.key==='n'||e.key==='N')set(G.night.target<.5);});})();
// ---------- mist at waterfall base
const mp=G.mist.geometry.attributes.position,ms=G.mist.userData.seed;
function updateMist(t){G.mist.material.opacity=.13*(1-.75*U.uNight.value);for(let i=0;i<ms.length;i++){const s=ms[i],u=(t*.18*(.5+s)+s*9)%1;
 mp.setXYZ(i,(s-.5)*5+Math.sin(t+i)*.6,G.WL+u*5,G.FALL.land+Math.cos(i*3.1)*1.6);}mp.needsUpdate=true;}
// ---------- camera state
const st={x:0,y:1.75,z:47,yaw:0,pitch:-.06,vx:0,vy:0,vz:0,tour:false,fly:null};
const keys={},joy={x:0,y:0};let lastHover=0,dragging=false,lx=0,ly=0,moved=0,dtime=0;
const stopAuto=()=>{if(st.tour){st.tour=false;$('tour').classList.remove('on');}st.fly=null;};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;keys[e.code]=true;
 if(/^(Key[WASDQEC]|Arrow|Space)/.test(e.code)){stopAuto();hideHint();if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();}
 if(e.code==='Escape')closeCard();});
addEventListener('keyup',e=>keys[e.code]=false);
const cv=renderer.domElement;
cv.addEventListener('pointerdown',e=>{dragging=true;lx=e.clientX;ly=e.clientY;moved=0;dtime=performance.now();cv.setPointerCapture(e.pointerId);});
cv.addEventListener('pointermove',e=>{
 if(dragging){const dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);
  if(moved>6){stopAuto();hideHint();st.yaw-=dx*.0035;st.pitch=G.clamp(st.pitch-dy*.0035,-1.5,1.5);cv.style.cursor='grabbing';}}
 else if(e.pointerType==='mouse'){const now=performance.now();if(now-lastHover>70){lastHover=now;hover(e.clientX,e.clientY);}}});
cv.addEventListener('pointerup',e=>{dragging=false;cv.style.cursor=G.hovered?'pointer':'grab';
 if(moved<7&&performance.now()-dtime<600){const f=pick(e.clientX,e.clientY);if(f)select(f);else if(e.pointerType==='mouse'||true){if(!f)closeCard();}}});
cv.addEventListener('wheel',e=>{e.preventDefault();stopAuto();const d=camera.getWorldDirection(new THREE.Vector3());
 st.x+=d.x*-e.deltaY*.02;st.y+=d.y*-e.deltaY*.02;st.z+=d.z*-e.deltaY*.02;},{passive:false});
// joystick (touch)
(()=>{const j=$('joy'),k=$('joyk');let id=null;const set=e=>{const r=j.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
 let x=(e.clientX-cx)/(r.width/2),y=(e.clientY-cy)/(r.height/2);const m=Math.hypot(x,y);if(m>1){x/=m;y/=m;}joy.x=x;joy.y=y;k.style.transform=`translate(${x*30}px,${y*30}px)`;stopAuto();hideHint();};
 j.addEventListener('pointerdown',e=>{id=e.pointerId;j.setPointerCapture(id);set(e);e.stopPropagation();});
 j.addEventListener('pointermove',e=>{if(e.pointerId===id)set(e);});
 const end=e=>{if(e.pointerId===id){id=null;joy.x=joy.y=0;k.style.transform='';}};j.addEventListener('pointerup',end);j.addEventListener('pointercancel',end);})();
// ---------- picking + glow
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();G.hovered=null;G.selected=null;
function pick(cx,cy){ndc.set(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);ray.setFromCamera(ndc,camera);const o=ray.ray.origin,d=ray.ray.direction,t0=U.uTime.value;
 let best=null,bt=1e9;for(const f of G.flowers){const vx0=f.x-o.x,vy0=f.y-o.y,vz0=f.z-o.z,t0b=vx0*d.x+vy0*d.y+vz0*d.z;if(t0b<.4||t0b>70||t0b>=bt)continue;
  const dd=vx0*vx0+vy0*vy0+vz0*vz0-t0b*t0b,tol=f.r+f.sw*.25+t0b*.012+.2;if(dd>tol*tol||(f.ms&&!f.ms.some(m=>m.visible)))continue;
  const w=windAt(f.hx,f.hz,t0),sx=f.x+w[0]*f.sw*.18,sz=f.z+w[1]*f.sw*.18;
  const vx=sx-o.x,vy=f.y-o.y,vz=sz-o.z,t=vx*d.x+vy*d.y+vz*d.z;if(t<.4||t>70||t>=bt)continue;
  const d2=vx*vx+vy*vy+vz*vz-t*t,r=f.r+t*.012;if(d2<r*r){best=f;bt=t;}}return best;}
const tip=$('tip');
function hover(x,y){const f=pick(x,y);G.hovered=f;cv.style.cursor=f?'pointer':'grab';
 if(f){tip.style.display='block';tip.style.left=x+16+'px';tip.style.top=y+14+'px';tip.textContent=lib[f.sp].name;}else tip.style.display='none';}
const active=new Set(),glowTo=f=>Math.max(f.base||0,(f===G.hovered||f===G.selected)?1:0);
function updateGlow(dt){if(G.hovered)active.add(G.hovered);if(G.selected)active.add(G.selected);
 for(const f of active){const tg=glowTo(f);f.g=(f.g||0)+(tg-(f.g||0))*Math.min(1,dt*9);
  const ms=f.ms||[G.heads[f.sp]],zero=tg===0&&f.g<.01;for(const m of ms){const a=m.geometry.attributes.aGlow;if(!a)continue;a.array[f.i]=zero?0:f.g;a.needsUpdate=true;}if(zero)active.delete(f);}
 const hf=G.hovered||G.selected;if(hf){const w=windAt(hf.hx,hf.hz,U.uTime.value);G.halo.position.set(hf.x+w[0]*hf.sw*.18,hf.y,hf.z+w[1]*hf.sw*.18);
  const s=Math.min(hf.r*3.6+.3,5);G.halo.scale.set(s,s,1);G.halo.material.color.copy(hf.col).lerp(new THREE.Color(1,1,1),.35);
  G.halo.material.opacity+=(.45+.1*Math.sin(U.uTime.value*4)-G.halo.material.opacity)*Math.min(1,dt*8);}
 else G.halo.material.opacity*=Math.max(0,1-dt*8);}
// ---------- info card
const card=$('card');
function select(f){G.selected=f;showInfo(f.sp,f);}
function showInfo(si,f){const d=lib[si];const sw=d.colors.map(c=>`<i style="background:#${c.toString(16).padStart(6,'0')}"></i>`).join('');
 card.innerHTML=`<button id="x" aria-label="Close">×</button><div class="sw">${sw}</div><h2>${d.name}</h2><div class="sci">${d.sci}</div>
 <dl><dt>Family</dt><dd>${d.family}</dd><dt>Native to</dt><dd>${d.origin}</dd><dt>Blooms</dt><dd>${d.bloom}</dd><dt>Symbolizes</dt><dd>${d.meaning}</dd></dl>
 <p class="fact">✦ ${d.fact}</p><div class="meta">${G.counts[d.id]} in this garden · #${si+1} of ${lib.length} in the library</div>`;
 card.classList.add('show');$('x').onclick=closeCard;}
function closeCard(){card.classList.remove('show');G.selected=null;}
// ---------- library panel
const lp=$('libp'),ll=$('libl'),ls=$('libs');
function renderLib(q=''){ll.innerHTML='';lib.forEach((d,si)=>{if(q&&!(d.name+d.sci+d.family+d.origin).toLowerCase().includes(q))return;
 const b=document.createElement('button');b.innerHTML=`<span class="dots">${d.colors.slice(0,3).map(c=>`<i style="background:#${c.toString(16).padStart(6,'0')}"></i>`).join('')}</span><b>${d.name}</b><small>${d.sci}</small>`;
 b.onclick=()=>flyToSpecies(si);ll.appendChild(b);});}
renderLib();ls.addEventListener('input',()=>renderLib(ls.value.trim().toLowerCase()));
$('libb').onclick=()=>{lp.classList.toggle('show');};$('libc').onclick=()=>lp.classList.remove('show');
function flyToSpecies(si){stopAuto();let best=null,bd=1e9;for(const f of G.flowers)if(f.sp===si){const d=Math.hypot(f.x-st.x,f.y-st.y,f.z-st.z);if(d<bd){bd=d;best=f;}}
 if(!best){showInfo(si);return;}
 const dx=best.x-st.x,dz=best.z-st.z,m=Math.hypot(dx,dz)||1,back=Math.max(1.2,best.r*4.5),tx=best.x-dx/m*back,tz=best.z-dz/m*back,ty=Math.max(best.y+.35,G.Hg(tx,tz)+.6);
 const ex=best.x-tx,ey=best.y-ty,ez=best.z-tz;
 st.fly={t:0,dur:Math.min(2.8,.8+bd/40),fx:st.x,fy:st.y,fz:st.z,fyaw:st.yaw,fp:st.pitch,tx,ty,tz,tyaw:Math.atan2(-ex,-ez),tp:Math.atan2(ey,Math.hypot(ex,ez))};
 G.selected=best;showInfo(si,best);lp.classList.remove('show');}
// ---------- auto tour
// auto cruise: slow high orbit over the whole garden, then descend and glide at flower height; each key = [camera xyz, look-at xyz]
const TK=[[0,40,66,0,0,6],[-28,30,52,0,0,8],[-40,20,24,-6,0,10],[-30,8,40,-16,0,28],[-18,1.5,38,-16,.5,26],[-15,1.15,28,-10,.6,18],[-9,1.15,20,-10,.6,10],
 [-13,1.15,11,-16,.6,2],[-15,1.2,2,-6,.6,-4],[-8,1.4,-3,0,1.5,-14],[0,1.6,-.5,0,3,-22],[8,1.4,-3,14,.6,6],[14,1.15,4,14,.6,14],[12,1.15,14,6,.6,24],
 [6,1.15,26,-2,.6,34],[0,1.4,36,0,.8,46],[2,9,50,0,0,20],[3,24,62,0,0,10]];
const tourCurve=new THREE.CatmullRomCurve3(TK.map(k=>new THREE.Vector3(k[0],k[1],k[2])),true,'centripetal'),lookCurve=new THREE.CatmullRomCurve3(TK.map(k=>new THREE.Vector3(k[3],k[4],k[5])),true,'centripetal');
const TLEN=tourCurve.getLength(),tl=new THREE.Vector3();let tourIn=0;G.tourAt=v=>{tu=v;tourIn=1;st.tour=true;const q=tourCurve.getPointAt(v);st.x=q.x;st.y=Math.max(q.y,G.Hg(q.x,q.z)+1);st.z=q.z;};
let tu=0;$('tour').onclick=e=>{st.tour=!st.tour;e.currentTarget.classList.toggle('on',st.tour);st.fly=null;hideHint();if(st.tour){tu=0;tourIn=0;}};
// ---------- UI
function hideHint(){$('hint').classList.add('gone');}
{const r=$('res'),v=$('resv');let i=G.RES_STEPS.findIndex(s=>s[0]===G.RES);r.value=i;v.textContent=G.RES_STEPS[i][1];
 r.addEventListener('input',()=>{const k=+r.value;v.textContent=G.RES_STEPS[k][1];G.setRes(G.RES_STEPS[k][0]);});}
{const r=$('rd'),v=$('rdv');let i=G.RD_STEPS.findIndex(s=>s[0]===G.RD);if(i<0)i=3;r.value=i;v.textContent=G.RD_STEPS[i][1];
 r.addEventListener('input',()=>{const k=+r.value;G.RD=G.RD_STEPS[k][0];v.textContent=G.RD_STEPS[k][1];G.updateNight(0);try{localStorage.setItem('rd',k);}catch(_){}});}
$('wind').addEventListener('input',e=>{U.uWind.value=+e.target.value;$('wv').textContent=(+e.target.value).toFixed(1)+'×';});
// ambient sound (waterfall + breeze)
let ac=null,wg=null,bg=null;$('snd').onclick=e=>{const b=e.currentTarget;
 if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();const mk=(f,type,q)=>{const buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
   const s=ac.createBufferSource();s.buffer=buf;s.loop=true;const fl=ac.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=ac.createGain();g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(ac.destination);s.start();return g;};
   wg=mk(700,'lowpass',.7);bg=mk(1800,'bandpass',.5);}catch(_){return;}}
 const on=!b.classList.contains('on');b.classList.toggle('on',on);if(ac.state==='suspended')ac.resume();if(!on){wg.gain.value=0;bg.gain.value=0;}b.dataset.on=on?1:0;};
function updateAudio(t){if(!ac||$('snd').dataset.on!=='1')return;const d=Math.hypot(st.x,st.y-3,st.z-G.FALL.z);
 wg.gain.setTargetAtTime(G.clamp(1-d/60,0,1)*.55,ac.currentTime,.2);bg.gain.setTargetAtTime(.025*U.uWind.value*(.6+.4*Math.sin(t*.4)),ac.currentTime,.3);}
// ---------- loop
const clock=new THREE.Clock(),fwd=new THREE.Vector3(),right=new THREE.Vector3();
// adaptive resolution: keep the frame rate smooth by trading pixels for speed
let fpsT=0,fpsN=0,curPR=G.PR_MAX;
function setPR(n){curPR=n;renderer.setPixelRatio(n);if(G.composer)G.composer.setPixelRatio(n),G.composer.setSize(innerWidth,innerHeight);}
G.setRes=m=>{G.RES=m;G.PR_MAX=G.prFor(m);setPR(G.PR_MAX);try{localStorage.setItem('res',m);}catch(_){}};
function adapt(dt){if(G.RES!=='auto')return;fpsT+=dt;fpsN++;if(fpsT<1.5)return;const fps=fpsN/fpsT;fpsT=0;fpsN=0;let n=curPR;
 if(fps<34)n=Math.max(.8,curPR-.1);else if(fps>52&&curPR<G.PR_MAX)n=Math.min(G.PR_MAX,curPR+.1);
 if(Math.abs(n-curPR)>.01)setPR(n);}
function frame(){requestAnimationFrame(frame);const rdt=clock.getDelta();adapt(rdt);const dt=Math.min(rdt,.05),t=U.uTime.value+dt;U.uTime.value=t;G.updateNight(dt);
 if(st.fly){const f=st.fly;f.t+=dt/f.dur;const k=Math.min(f.t,1),e=k*k*(3-2*k);
  st.x=f.fx+(f.tx-f.fx)*e;st.y=f.fy+(f.ty-f.fy)*e;st.z=f.fz+(f.tz-f.fz)*e;
  let dy=f.tyaw-f.fyaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));st.yaw=f.fyaw+dy*e;st.pitch=f.fp+(f.tp-f.fp)*e;if(k>=1)st.fly=null;}
 else if(st.tour){const p=tourCurve.getPointAt(tu),spd=1.1+1.9*G.sstep(2,15,p.y);tu=(tu+dt*spd/TLEN)%1;
  const q=tourCurve.getPointAt(tu);lookCurve.getPointAt(tu,tl);const gy=Math.max(G.Hg(q.x,q.z),G.WL);
  tourIn=Math.min(1,tourIn+dt*.25);const k=tourIn<1?dt*1.2*tourIn:dt*2;           // ease in from wherever the camera was
  st.x+=(q.x-st.x)*Math.min(1,k*2.5);st.z+=(q.z-st.z)*Math.min(1,k*2.5);st.y+=(Math.max(q.y,gy+1.0)-st.y)*Math.min(1,k*2.5);
  const dx=tl.x-st.x,dy=tl.y-st.y,dz=tl.z-st.z,ty=Math.atan2(-dx,-dz),tp=Math.atan2(dy,Math.hypot(dx,dz));
  let d=ty-st.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));st.yaw+=d*Math.min(1,dt*1.1);st.pitch+=(tp-st.pitch)*Math.min(1,dt*1.1);st.vx=st.vy=st.vz=0;}
 else{const boost=keys.ShiftLeft||keys.ShiftRight?2.6:1,sp=7*boost;
  let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y,r=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x,u=(keys.Space||keys.KeyE?1:0)-(keys.KeyC||keys.KeyQ?1:0);
  const cp=Math.cos(st.pitch);fwd.set(-Math.sin(st.yaw)*cp,Math.sin(st.pitch),-Math.cos(st.yaw)*cp);right.set(Math.cos(st.yaw),0,-Math.sin(st.yaw));
  const tx=(fwd.x*f+right.x*r)*sp,ty=(fwd.y*f+u*.8)*sp,tz=(fwd.z*f+right.z*r)*sp,k=Math.min(1,dt*5);
  st.vx+=(tx-st.vx)*k;st.vy+=(ty-st.vy)*k;st.vz+=(tz-st.vz)*k;st.x+=st.vx*dt;st.y+=st.vy*dt;st.z+=st.vz*dt;
  if(keys.ArrowLeft&&false)0;}
 st.x=G.clamp(st.x,-60,60);st.z=G.clamp(st.z,-40,64);st.y=G.clamp(st.y,Math.max(G.Hg(st.x,st.z),G.WL)+.5,46);
 camera.position.set(st.x,st.y,st.z);camera.rotation.set(st.pitch,st.yaw,0);
 G.U.uSunV.value.copy(G.sunDir).transformDirection(camera.matrixWorldInverse);if(G.water)G.water.material.uniforms.time.value+=dt*.35;
 if(G.lantern)G.lantern.m.emissiveIntensity=U.uNight.value*4;
 G.updateCulling(camera);updatePetals(dt,t);updateMist(t);updateGlow(dt);updateAudio(t);
 if(G.hovered&&!dragging&&(Math.abs(st.vx)+Math.abs(st.vz)>.3||st.tour))G.hovered=null,tip.style.display='none';
 if(G._shadowPending>0){G._shadowPending--;G.updateCulling(camera,true);renderer.shadowMap.needsUpdate=true;}
 if(U.uNight.value>.02&&G.composer){G.bloom.strength=.5*U.uNight.value;G.composer.render();}else renderer.render(scene,camera);}
G.refreshShadows();frame();setTimeout(()=>$('load').classList.add('gone'),300);
// free-look with arrow keys left/right
setInterval(()=>{if(keys.KeyJ||keys.KeyL){st.yaw+=(keys.KeyJ?1:-1)*.03;}},16);
G.state=st;
})();
