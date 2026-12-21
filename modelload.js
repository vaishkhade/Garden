// MODELS: the supplied realistic glTF plants, instanced with wind sway, translucency, glow, shadows and far LOD stand-ins
(()=>{
const lib=FLOWER_LIBRARY,R=G.rnd,PI=Math.PI,H=G.Hg,LOD=G.MOBILE?8:10;
G.gltfMat=(src,MH,cut)=>{const m=src.clone();const nm=src.name||'';let kind=/lea?f/i.test(nm)?(cut?1:2):/stem|bark|trunk/i.test(nm)?3:0;
 const own=!!src.map;if(own)kind=0;
 if(kind){m.map=kind===1?G.leafTex:kind===2?G.leafTexFull:G.whiteTex;}
 m.side=THREE.DoubleSide;m.alphaTest=own?.45:kind===1?.5:0;m.transparent=false;m.depthWrite=true;m.metalness=0;m.roughness=kind===3?.8:kind?.8:.55;if(kind===1||kind===2)m.envMapIntensity=.35;
 m.defines=Object.assign({},m.defines,{GLB:1,MODEL_H:MH.toFixed(4),LK:kind});
 m.onBeforeCompile=sh=>{sh.uniforms.uTime=G.U.uTime;sh.uniforms.uWind=G.U.uWind;sh.uniforms.uNight=G.U.uNight;sh.uniforms.uSunV=G.U.uSunV;sh.uniforms.uSunC=G.U.uSunC;
  sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>
   uniform float uTime,uWind;attribute float aSway;attribute float aGlow;varying float vGlow;
   vec2 windAt(vec2 p){float t=uTime;float a=sin(p.x*.11+p.y*.07+t*1.1)+.5*sin(p.x*.31-p.y*.23+t*2.3);
    float b=cos(p.y*.13+t*.9)+.4*sin(p.x*.4+t*3.1);float g=.5+.5*sin(t*.35+p.x*.04+p.y*.05);
    return vec2(.7+a*.5,.25+b*.3)*uWind*(.6+g);}`)
  .replace('#include <project_vertex>',`
   vGlow=aGlow;vec4 mvPosition=instanceMatrix*vec4(transformed,1.);
   float fb=clamp(position.y/MODEL_H,0.,1.);fb*=fb;
   mvPosition.xz+=windAt(instanceMatrix[3].xz)*aSway*fb*.18;
   mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
   uniform float uNight;uniform vec3 uSunV,uSunC;varying float vGlow;
   #if LK>0
   float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}
   #endif`)
  .replace('#include <map_fragment>',`#include <map_fragment>
   #if LK==1||LK==2
   {float lu=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));diffuseColor.rgb=max(mix(vec3(lu),diffuseColor.rgb,1.35),0.);}
   #endif
   #if LK==2
   diffuseColor.a=1.;
   #endif
   #if LK==1||LK==2
   diffuseColor.rgb*=1.2*(.82+.3*nn(vUv*9.));
   #elif LK==3
   diffuseColor.rgb*=(.7+.6*nn(vUv*vec2(26.,2.5)))*(.85+.3*nn(vUv*vec2(70.,6.)));
   #endif`)
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {vec3 Vd=normalize(vViewPosition);float bk=max(0.,-dot(normal,uSunV));float fw=pow(max(0.,dot(-Vd,uSunV)),2.5);
    float gr=clamp((diffuseColor.g-max(diffuseColor.r,diffuseColor.b))*4.,0.,1.);
    totalEmissiveRadiance+=diffuseColor.rgb*uSunC*bk*(.35+1.1*fw)*${'.8'};
    totalEmissiveRadiance+=diffuseColor.rgb*(uNight*.35*(1.-gr)+vGlow*1.6);
    float rim=pow(1.-abs(dot(normal,Vd)),2.2);totalEmissiveRadiance+=mix(diffuseColor.rgb,vec3(1.),.3)*rim*(1.-.8*gr)*(.12+uNight*.9+vGlow*2.5);}`);};
 m.customProgramCacheKey=()=>'glb'+kind+MH;
 return m;};
const loader=new THREE.GLTFLoader();
const parse=b64=>new Promise((res,rej)=>{const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);loader.parse(u.buffer,'',res,rej);});
async function variant(key,targetH,f){const g=await parse(MODELS[key]),parts=[];g.scene.updateMatrixWorld(true);
 g.scene.traverse(o=>{if(o.isMesh){const geo=o.geometry.clone();geo.applyMatrix4(o.matrixWorld);parts.push({geo,mat:o.material});}});
 const b=new THREE.Box3();parts.forEach(p=>{p.geo.computeBoundingBox();b.union(p.geo.boundingBox);});
 const sz=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3()),k=targetH/sz.y;
 parts.forEach(p=>{p.geo.translate(-c.x,-b.min.y,-c.z);p.geo.scale(k,k,k);});
 let sx=0,sz2=0,n=0;const top=targetH*.8;parts.forEach(p=>{const a=p.geo.attributes.position;for(let i=0;i<a.count;i++)if(a.getY(i)>top){sx+=a.getX(i);sz2+=a.getZ(i);n++;}});
 // untextured flower cards (e.g. oleander, tabebuia) -> find each card and swap it for a real 3D blossom later
 const blooms=[];for(let k=parts.length-1;k>=0;k--){const pt=parts[k];if(!/^(tabebuia|oleander)$/.test(f.id)||!/flower/i.test(pt.mat.name||'')||pt.mat.map)continue;
  const g=pt.geo,P=g.attributes.position,I=g.index?g.index.array:[...Array(P.count).keys()],key=i=>Math.round(P.getX(i)*1e4)+','+Math.round(P.getY(i)*1e4)+','+Math.round(P.getZ(i)*1e4);
  const par=new Int32Array(P.count).map((_,i)=>i),fd=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i];}return i;},u=(a,b)=>{a=fd(a);b=fd(b);if(a!==b)par[a]=b;};
  const seen=new Map();for(let i=0;i<P.count;i++){const kk=key(i);if(seen.has(kk))u(i,seen.get(kk));else seen.set(kk,i);}
  for(let t=0;t<I.length;t+=3){u(I[t],I[t+1]);u(I[t],I[t+2]);}
  const comp=new Map(),va=new THREE.Vector3(),vb=new THREE.Vector3(),vc=new THREE.Vector3();
  for(let t=0;t<I.length;t+=3){const r=fd(I[t]);let c=comp.get(r);if(!c){c={p:new THREE.Vector3(),n:new THREE.Vector3(),k:0,pts:[]};comp.set(r,c);}
   va.fromBufferAttribute(P,I[t]);vb.fromBufferAttribute(P,I[t+1]);vc.fromBufferAttribute(P,I[t+2]);c.p.add(va).add(vb).add(vc);c.k+=3;c.pts.push(va.clone(),vb.clone(),vc.clone());
   vb.sub(va);vc.sub(va);c.n.add(vb.cross(vc));}
  for(const c of comp.values()){c.p.divideScalar(c.k);let r=0;for(const q of c.pts)r=Math.max(r,q.distanceTo(c.p));if(c.n.lengthSq()<1e-12)c.n.set(0,1,0);c.n.normalize();if(c.n.y<-.3)c.n.negate();
   blooms.push({p:c.p,n:c.n,r,col:pt.mat.color.clone()});}
  parts.splice(k,1);}
 return{blooms,parts,H:targetH,head:{x:n?sx/n:0,y:targetH*(f.headY||.93),z:n?sz2/n:0},rad:Math.max(sz.x,sz.z)*k*(f.radK||.3)};}
// procedural far stand-ins for the small model flowers
const STAND={bluedaisy:{shape:'daisy',petals:14,k:1.26},coreopsis:{shape:'daisy',petals:8,k:1.26},anemonehybrida:{shape:'star',petals:5,k:1.4},agapanthus:{shape:'cluster',petals:40,k:.82}};
(async()=>{try{
 for(const [si,pl] of Object.entries(G.modelPlace)){const f=lib[si];if(!pl.length)continue;const vs=[];
  for(const key of f.model)vs.push(await variant(key,f.h,f));
  const per=vs.map(()=>[]);pl.forEach(p=>per[Math.floor(R()*vs.length)].push(p));
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=new THREE.Vector3(),Sc=new THREE.Vector3();
  const cut=/^(tabebuia|oleander|peach)$/.test(f.id);
  vs.forEach((v,vi)=>{const list=per[vi],n=list.length;if(!n)return;
   const sway=new Float32Array(n),glow=new Float32Array(n),meshes=[],mine=[];
   v.parts.forEach(pt=>{const geo=pt.geo.clone();geo.setAttribute('aSway',new THREE.InstancedBufferAttribute(sway,1));geo.setAttribute('aGlow',new THREE.InstancedBufferAttribute(glow,1));
    const mat=G.gltfMat(pt.mat,v.H,cut),m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;
    if(mat.alphaTest&&mat.map)m.customDepthMaterial=G.depthMat(mat.map);meshes.push(m);});
   const st=STAND[f.id];let loH=null,loC=null;
   if(st&&!f.big){const pf=Object.assign({},f,{shape:st.shape,petals:st.petals,size:v.rad/st.k});const g=G.buildFlower(pf,true);
    const map=G.petalAtlas(G.kindOf(pf),false);loH=new THREE.InstancedMesh(g,G.plantMat({mode:0,part:true,glow:true,map,trans:.6}),n);loH.receiveShadow=true;loH.userData.noReflect=true;
    g.setAttribute('aSway',new THREE.InstancedBufferAttribute(sway,1));g.setAttribute('aGlow',new THREE.InstancedBufferAttribute(glow,1));
    const cg=new THREE.BufferGeometry(),pos=[],uv=[];for(const a of [0,PI/2]){const c=Math.cos(a)*.5,s=Math.sin(a)*.5;pos.push(-c,0,-s,c,0,s,c,1,s,-c,0,-s,c,1,s,-c,1,-s);uv.push(0,0,1,0,1,1,0,0,1,1,0,1);}
    cg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));cg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));cg.computeVertexNormals();cg.setAttribute('aSway',new THREE.InstancedBufferAttribute(sway,1));
    loC=new THREE.InstancedMesh(cg,G.plantMat({mode:1,map:G.clumpTex,trans:.6}),n);loC.receiveShadow=true;loC.userData.noReflect=true;}
   list.forEach((p,i)=>{const s=p.s*(.95+R()*.25),gy=H(p.x,p.z),yaw=R()*PI*2,ca=Math.cos(yaw),sa=Math.sin(yaw);
    E.set((R()-.5)*.12,yaw,(R()-.5)*.12);Q.setFromEuler(E);M.compose(P.set(p.x,gy,p.z),Q,Sc.set(s,s,s));meshes.forEach(m=>m.setMatrixAt(i,M));
    const hx=v.head.x*ca+v.head.z*sa,hz=-v.head.x*sa+v.head.z*ca;
    if(loH){const c=G.lin(f.colors[0]);M.compose(P.set(p.x+hx*s,gy+v.head.y*s,p.z+hz*s),Q,Sc.set(s,s,s));loH.setMatrixAt(i,M);loH.setColorAt(i,c);
     M.compose(P.set(p.x,gy,p.z),Q,Sc.set(v.rad*2.2*s,v.H*.55*s,v.rad*2.2*s));loC.setMatrixAt(i,M);loC.setColorAt(i,G.lin(0x3b5a24));}
    sway[i]=v.H*s*(f.swayK||1);
    const rec={sp:+si,i,x:p.x+hx*s,y:gy+v.head.y*s,z:p.z+hz*s,r:Math.max(v.rad*s,.22),hx:p.x,hz:p.z,sw:sway[i],col:new THREE.Color(f.colors[0])};G.flowers.push(rec);mine.push(rec);});
   meshes.forEach(m=>{m.instanceMatrix.needsUpdate=true;});
   if(v.blooms.length){const MAXB=G.MOBILE?120:260,keep=Math.min(1,MAXB/v.blooms.length),B=v.blooms.filter(()=>R()<keep),grow=Math.min(1.6,Math.sqrt(1/keep)*.9+.1),shape=f.id==='tabebuia'?'trumpet':'star',bf=Object.assign({},f,{shape,petals:5,size:1,id:f.id==='tabebuia'?'tabebuia':'oleander'}),geo=G.buildFlower(bf,true),k0=G.kindOf(bf);
    const N=n*B.length,bm=new THREE.InstancedMesh(geo,G.plantMat({mode:0,part:true,map:G.petalAtlas(k0),glowMap:G.glowAtlas(k0),ng:true,rough:.5,trans:.9}),N),sw=new Float32Array(N),L=new THREE.Matrix4(),q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),W=new THREE.Matrix4();
    let j=0;for(let i=0;i<n;i++){meshes[0].getMatrixAt(i,W);const s=new THREE.Vector3().setFromMatrixScale(W).x;
     for(const b of B){q.setFromUnitVectors(up,b.n);const sc=b.r/1.35*1.15*grow;L.compose(b.p,q,new THREE.Vector3(sc,sc,sc)).premultiply(W);bm.setMatrixAt(j,L);
      bm.setColorAt(j,b.col.clone().multiplyScalar(1.05+R()*.15));const yy=Math.max(0,b.p.y/v.H);sw[j]=v.H*s*(f.swayK||1)*yy*yy;j++;}}
    geo.setAttribute('aSway',new THREE.InstancedBufferAttribute(sw,1));bm.receiveShadow=true;bm.castShadow=false;G.chunkify([bm],40,90,f.h*1.2,0);}
   const r=G.chunkify(meshes,f.big?40:10,f.big?400:(loH?LOD:60),f.h*1.2,0);
   let r2=null;if(loH)r2=G.chunkify([loC,loH],10,260,f.h*1.2,LOD);
   for(const q of mine){const ms=r.groups.get(r.cellOf[q.i]).slice();if(r2)ms.push(...r2.groups.get(r2.cellOf[q.i]));q.ms=ms;q.i=r.idxIn[q.i];}});
 }}catch(e){console.error('model load failed',e);}
 G.modelsReady=true;G.refreshShadows();})();
})();
