// POPULATE: a medium, fully planted garden — colour-swath beds, tulip field, shore planting, trees, rocks, lawn
(()=>{
const R=G.rnd,lib=FLOWER_LIBRARY,PI=Math.PI,H=G.Hg,LOD=G.MOBILE?8:10,FAR=G.MOBILE?20:26,CELL=14;
const D=G.MOBILE?.55:1;G.DENS=D;
const idx=id=>lib.findIndex(f=>f.id===id);
const place=lib.map(()=>[]);G.modelPlace={};
const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=new THREE.Vector3(),Sc=new THREE.Vector3(),col=new THREE.Color();
const srgb=(r,g,b)=>col.setRGB(r,g,b).convertSRGBToLinear();
// ---------- regions
const GX=36,GZ0=-20.5,GZ1=38;
const inGarden=(x,z)=>Math.abs(x)<GX&&z>GZ0&&z<GZ1;
const shore=(x,z)=>G.inPond(x,z,2.2)&&!G.inPond(x,z,.15);
const bedOK=(x,z)=>inGarden(x,z)&&G.pathDist(x,z)>G.PATHW+.55&&!G.inPond(x,z,2.2)&&!G.isCliff(x,z)&&H(x,z)<2.2;
// trees inside the garden (keep beds clear of trunks)
const cherries=[[-24,4],[25,6],[-29,32],[30,29],[-6,30.5]],maples=[[-16.5,-15.5],[16,-16.5],[-31,-8]];
const bigModels={tabebuia:[[-31,-15],[32,-11],[33,20]],peach:[[-33,15],[22,34.5]],oleander:[[-34.5,-2],[-34.5,6],[-34.5,23],[34.5,-3],[34.5,4],[34.5,11],[-20,36.5],[14,36.8],[-11,-19],[10,-19.5]]};
const trunks=[...cherries,...maples];Object.values(bigModels).forEach(l=>trunks.push(...l));
const nearTrunk=(x,z,r)=>trunks.some(t=>Math.hypot(t[0]-x,t[1]-z)<r);

// ---------- colour-swath seeds (like a painted flower carpet)
const pool=['rose','peony','dahlia','cosmos','zinnia','marigold','lavender','lupine','foxglove','hydrangea','sunflower','daisy','poppy','ranunculus','chrysanthemum',
 'daffodil','anemone','cornflower','bluedaisy','coreopsis','anemonehybrida','agapanthus','luminara','hibiscus','bluebonnet','protea','lily','forgetmenot','cosmos','rose','zinnia','luminara','tulip','dahlia','lavender'].map(idx).filter(i=>i>=0);
const seeds=[];
for(let t=0;t<20000&&seeds.length<Math.round(70);t++){const x=(R()*2-1)*GX,z=GZ0+R()*(GZ1-GZ0);if(!bedOK(x,z))continue;if(x<-10&&z>24)continue;
 if(seeds.some(s=>Math.hypot(s.x-x,s.z-z)<5.4))continue;const sp=pool[seeds.length%pool.length],f=lib[sp];seeds.push({x,z,sp,ci:Math.floor(R()*f.colors.length),k:R()*9});}
const tul=idx('tulip'),fillers=['forgetmenot','jasmine','anemone','forgetmenot','daisy'].map(idx);
// head scale: library sizes are exaggerated for the info card; plant them closer to real-life size
const HS=f=>f.id==='sunflower'?.42:f.id==='tulip'?.4:f.shape==='spike'||f.shape==='bell'?.5:f.id==='lotus'?.75:f.id==='luminara'?.5:f.shape==='cluster'?.5:f.shape==='trumpet'?.4:.32;G.HS=HS;
const HT={tulip:.48,rose:.7,daisy:.28,poppy:.55,cosmos:.85,marigold:.38,peony:.7,iris:.7,dahlia:.85,daffodil:.4,chrysanthemum:.5,zinnia:.55,anemone:.25,ranunculus:.42,forgetmenot:.2,cornflower:.6,jasmine:.4,bluebonnet:.42,hibiscus:.85,lily:.9,orchid:.5,lavender:.5,bluebell:.3,hydrangea:.75,protea:.75,foxglove:1.2,lupine:.8,sunflower:1.8,luminara:.55};
const FH=f=>HT[f.id]||f.h;
const spacing=f=>f.shape==='model'?(f.id==='agapanthus'?.55:f.id==='anemonehybrida'?.45:.38):f.shape==='spike'||f.shape==='bell'?.3:f.shape==='cluster'?.5:Math.min(.45,Math.max(.155,f.size*HS(f)*2.8));
// ---------- carpet painter (soil + flower colour seen from afar)
const CP=G.carpet,cx=CP.x,CN=CP.c.width,PPM=CN/80,px=v=>(v+40)*PPM;
const hex=c=>'#'+c.toString(16).padStart(6,'0');
// ---------- sample the beds on a jittered grid
const step=G.MOBILE?.26:.2,stems=[],bushes=[[],[],[]],clumps=[];
cx.fillStyle='#000';
for(let gx=-GX;gx<GX;gx+=step)for(let gz=GZ0;gz<GZ1;gz+=step){const x=gx+R()*step,z=gz+R()*step;if(!bedOK(x,z)||nearTrunk(x,z,1.1))continue;
 cx.fillRect(px(x)-step*PPM*.7,px(z)-step*PPM*.7,step*PPM*1.4,step*PPM*1.4);
 let sp,ci;
 if(x<-10&&z>24){sp=tul;ci=((Math.floor((x*.55+z*.85+(G.vnoise(x*.4,z*.4)-.5)*1.6)/2.3)%5)+5)%5;}
 else{let b=null,bd=1e9;for(const s of seeds){const d=Math.hypot(s.x-x,s.z-z)*(1+(G.vnoise(x*.32+s.k,z*.32-s.k)-.5)*.7);if(d<bd){bd=d;b=s;}}sp=b.sp;ci=b.ci;}
 let f=lib[sp];if(R()<.035){sp=fillers[Math.floor(R()*fillers.length)];f=lib[sp];ci=Math.floor(R()*f.colors.length);}
 const p=(step/spacing(f))**2*(f.dens||1)*(G.MOBILE?.8:1);if(R()>p)continue;
 place[sp].push({x,z,ci:Math.min(ci,f.colors.length-1),s:.82+R()*.36});}
// shore: water iris + reeds
const iris=idx('iris'),reeds=[];
for(let t=0;t<9000;t++){const a=R()*PI*2,rr=G.POND.r+(R()*2.6-.6),x=G.POND.x+Math.cos(a)*rr,z=G.POND.z+Math.sin(a)*rr/1.05;
 if(H(x,z)<G.WL-.25||H(x,z)>G.WL+.7||G.pathDist(x,z)<G.PATHW+.3||z<-21)continue;
 if(R()<.25)place[iris].push({x,z,ci:Math.floor(R()*2),s:.9+R()*.3});else if(R()<.4)reeds.push([x,z]);}
{const S=G.STREAM;for(let i=0;i<46;i++){const a=R()*PI*2,rr=S.pr+.45+R()*.8;reeds.push([Math.cos(a)*rr,S.pz+Math.sin(a)*rr/1.1]);}}
// lotus + lily pads
const lotus=idx('lotus'),pads=[];
for(let i=0;i<70;i++){const a=R()*PI*2,rr=Math.sqrt(R())*(G.POND.r-1.2),x=G.POND.x+Math.cos(a)*rr,z=G.POND.z+Math.sin(a)*rr/1.05;
 if(H(x,z)>G.WL-.15||Math.hypot(x,z-G.FALL.z-2)<4.5)continue;pads.push([x,z]);if(R()<.35)place[lotus].push({x,z,y:G.WL+.05,ci:Math.floor(R()*2),s:.9+R()*.4,water:true});}
// big model trees / shrubs
lib.forEach((f,si)=>{if(f.big&&bigModels[f.id])bigModels[f.id].forEach(([x,z])=>place[si].push({x,z,ci:0,s:.9+R()*.25}));});

// ---------- paint the carpet with flower + foliage colour
lib.forEach((f,si)=>{if(f.water||f.big)return;const sp=spacing(f)*PPM/Math.sqrt(f.dens||1),rad=Math.max(sp*.7,(f.shape==='model'?.3:f.size*1.4*HS(f))*PPM);
 for(const p of place[si]){if(!inGarden(p.x,p.z))continue;const X=px(p.x),Z=px(p.z);
  cx.fillStyle=`rgba(${40+R()*25|0},${70+R()*30|0},${25+R()*15|0},.95)`;cx.beginPath();cx.arc(X+(R()-.5)*2,Z+(R()-.5)*2,Math.max(sp*.8,rad*1.2),0,7);cx.fill();
  cx.fillStyle=hex(f.colors[p.ci%f.colors.length]);cx.globalAlpha=.92;cx.beginPath();cx.arc(X+(R()-.5)*sp*.3,Z+(R()-.5)*sp*.3,rad*(.85+R()*.3),0,7);cx.fill();cx.globalAlpha=1;}});
CP.t.needsUpdate=true;

// ---------- flower meshes (hi + far LOD)
G.flowers=[];G.heads=[];G.counts={};
lib.forEach((f,si)=>{const pl=place[si];G.counts[f.id]=pl.length;if(f.shape==='model'){G.modelPlace[si]=pl;return;}if(!pl.length||f.tree)return;
 const map=G.petalAtlas(G.kindOf(f),f.id==='lily'||f.id==='foxglove');
 const gh=G.buildFlower(f,false),gl=G.buildFlower(f,true),gx=G.buildFlower(f,2),n=pl.length,sway=new Float32Array(n),glow=new Float32Array(n).fill(f.glowy?.6:0);
 const gmap=G.glowAtlas(G.kindOf(f),f.id==='lily'||f.id==='foxglove'),ngk=f.glowy?1.5:1;
 const mh=G.plantMat({mode:0,part:true,glow:true,map,glowMap:gmap,ngk,rough:.5,trans:f.glowy?.4:.85,rim:f.glowy?.4:.14});
 const ml=G.plantMat({mode:0,part:true,glow:true,map,glowMap:gmap,ngk,rough:.55,trans:.6,rim:f.glowy?.4:.14});
 const hi=new THREE.InstancedMesh(gh,mh,n),lo=new THREE.InstancedMesh(gl,ml,n),xl=new THREE.InstancedMesh(gx,ml,n),bs=gh.boundingSphere;xl.receiveShadow=true;xl.userData.noReflect=true;
 hi.castShadow=f.size*HS(f)>.07;hi.receiveShadow=true;lo.receiveShadow=true;lo.userData.noReflect=true;hi.customDepthMaterial=G.depthMat(map);
 pl.forEach((p,i)=>{const gy=p.y!==undefined?p.y:H(p.x,p.z),stemH=p.water?0:FH(f)*p.s*(.85+R()*.3),y=gy+stemH;
  E.set((R()-.5)*.3,R()*PI*2,(R()-.5)*.3);Q.setFromEuler(E);const hs=p.s*HS(f);M.compose(P.set(p.x,y,p.z),Q,Sc.set(hs,hs,hs));hi.setMatrixAt(i,M);lo.setMatrixAt(i,M);xl.setMatrixAt(i,M);
  const c=G.lin(f.colors[p.ci%f.colors.length]).multiplyScalar(.9+R()*.18);hi.setColorAt(i,c);lo.setColorAt(i,c);xl.setColorAt(i,c);
  sway[i]=p.water?0:stemH;
  G.flowers.push({sp:si,i,x:p.x+bs.center.x*hs,y:y+bs.center.y*hs,z:p.z+bs.center.z*hs,r:Math.max(bs.radius*hs,.1)+.05,hx:p.x,hz:p.z,sw:sway[i],col:new THREE.Color(f.colors[p.ci%f.colors.length]),base:f.glowy?.6:0,g:f.glowy?.6:0,_m:si});
  if(!p.water){const sr=.0035+f.size*.018+(f.id==='tulip'||f.id==='sunflower'?.004:0);stems.push([p.x,gy,p.z,stemH,sr,f.id]);
   const bt=['tulip','daffodil','iris','bluebell','lily'].includes(f.id)?2:(stemH>.5||f.shape==='spike'||f.shape==='bell')?1:0;
   const bs=bt===2?(f.id==='tulip'?.36:.42)*p.s:bt===1?Math.max(.25,stemH*.78):Math.max(.16,stemH*.62);
   bushes[bt].push([p.x,gy,p.z,bs,R()*PI*2,f.leaf||(f.id==='lavender'?0x7f9a7a:0)]);
   clumps.push([p.x,gy,p.z,.12+f.h*.25*p.s]);}});
 for(const m of [hi,lo,xl]){m.geometry.setAttribute('aSway',new THREE.InstancedBufferAttribute(sway,1));m.geometry.setAttribute('aGlow',new THREE.InstancedBufferAttribute(glow,1));m.instanceMatrix.needsUpdate=true;}
 const rh=G.chunkify([hi],CELL,LOD,2,0),rl=G.chunkify([lo],CELL,FAR,2,LOD),rx=G.chunkify([xl],CELL,260,2,FAR);
 for(const fl of G.flowers)if(fl._m===si){fl.ms=[rh.groups.get(rh.cellOf[fl.i])[0],rl.groups.get(rl.cellOf[fl.i])[0],rx.groups.get(rx.cellOf[fl.i])[0]];fl.i=rh.idxIn[fl.i];delete fl._m;}});

// ---------- stems (hi: tapered, curved; lo: 3-sided)
const stemGeo=(rad,seg)=>{const g=new THREE.CylinderGeometry(.7,1,1,rad,seg,true);g.translate(0,.5,0);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)+y*y*.9);}g.computeVertexNormals();return g;};
(()=>{const n=stems.length,sw=new Float32Array(n);
 const mk=(g,lod)=>{const m=new THREE.InstancedMesh(g,G.plantMat({mode:1,rough:.7,trans:.5}),n);m.receiveShadow=true;m.userData.noReflect=true;return m;};
 const hi=mk(stemGeo(6,4)),lo=mk(stemGeo(3,1));
 stems.forEach((s,i)=>{E.set(0,R()*PI*2,0);Q.setFromEuler(E);M.compose(P.set(s[0],s[1]-.04,s[2]),Q,Sc.set(s[4],s[3]+.04,s[4]));hi.setMatrixAt(i,M);lo.setMatrixAt(i,M);
  const c=s[5]==='tulip'?srgb(.3,.46,.24):srgb(.2+R()*.08,.36+R()*.1,.12+R()*.05);hi.setColorAt(i,c);lo.setColorAt(i,c);sw[i]=s[3];});
 for(const m of [hi,lo])m.geometry.setAttribute('aSway',new THREE.InstancedBufferAttribute(sw,1));
 G.chunkify([hi],CELL,LOD,1.5,0);G.chunkify([lo],CELL,90,1.5,LOD);})();
// ---------- leaves: arched, V-folded, textured (lanceolate + strap); far: foliage clumps
const leafGeo=(RR,arch)=>{const g=new THREE.BufferGeometry(),pos=[],uv=[],idx=[];
 for(let j=0;j<=RR;j++){const v=j/RR;for(let u=-1;u<=1;u++){pos.push(u*.5,v-v*v*arch*.25,v*v*arch+Math.abs(u)*.08*(1-v*.6));uv.push(u*.5+.5,v);}}
 for(let j=0;j<RR;j++)for(let u=0;u<2;u++){const a=j*3+u,b=a+1,c=a+3,d=a+4;idx.push(a,b,c,b,d,c);}
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;};
const plantLeaves=(list,geo,tex,cmin)=>{if(!list.length)return;const n=list.length,sw=new Float32Array(n);
 const m=new THREE.InstancedMesh(geo,G.plantMat({mode:1,map:tex,rough:.5,trans:.9}),n);m.castShadow=true;m.receiveShadow=true;m.customDepthMaterial=G.depthMat(tex);m.userData.noReflect=true;
 list.forEach((l,i)=>{E.set(l[4],l[3],0,'YXZ');Q.setFromEuler(E);M.compose(P.set(l[0],l[1],l[2]),Q,Sc.set(l[6],l[5],l[5]*.8));m.setMatrixAt(i,M);
  m.setColorAt(i,srgb(cmin[0]+R()*.08,cmin[1]+R()*.14,cmin[2]+R()*.05));sw[i]=l[5]*.8;});
 m.geometry.setAttribute('aSway',new THREE.InstancedBufferAttribute(sw,1));G.chunkify([m],CELL,LOD,1,0);};
// leafy bush templates: 0 mound (arching lanceolate rosette), 1 upright (leaves up a stem), 2 strap (tulip/iris blades)
const bushGeo=t=>{const L=leafGeo(t===2?4:3,t===2?.7:.5),pos=[],nor=[],uv=[],idx=[],lp=L.attributes.position,ln=L.attributes.normal,lu=L.attributes.uv,li=L.index.array,m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),nm=new THREE.Matrix3();
 const N=t===0?8:t===1?7:5;
 for(let k=0;k<N;k++){let y0=0,tilt,len,wid;const yaw=k*2.39996+R()*.5;
  if(t===0){tilt=.75+R()*.6;len=.55+R()*.45;wid=len*.42;}
  else if(t===1){y0=(k/N)*.72;tilt=.85+R()*.5;len=.28+R()*.16-(k/N)*.08;wid=len*.4;}
  else{tilt=.08+R()*.3;len=.75+R()*.3;wid=.2+R()*.06;}
  e.set(tilt,yaw,0,'YXZ');q.setFromEuler(e);m4.compose(v.set(0,y0,0),q,new THREE.Vector3(wid,len,len*.8));nm.getNormalMatrix(m4);
  const st=pos.length/3;for(let i=0;i<lp.count;i++){v.set(lp.getX(i),lp.getY(i),lp.getZ(i)).applyMatrix4(m4);pos.push(v.x,v.y,v.z);v.set(ln.getX(i),ln.getY(i),ln.getZ(i)).applyMatrix3(nm).normalize();nor.push(v.x,v.y,v.z);uv.push(lu.getX(i),lu.getY(i));}
  for(const a of li)idx.push(st+a);}
 if(t===1){const c=new THREE.CylinderGeometry(.008,.012,.75,4,1,true);c.translate(0,.375,0);const cp=c.attributes.position,cn=c.attributes.normal,st=pos.length/3;
  for(let i=0;i<cp.count;i++){pos.push(cp.getX(i),cp.getY(i),cp.getZ(i));nor.push(cn.getX(i),cn.getY(i),cn.getZ(i));uv.push(.5,.02);}for(const a of c.index.array)idx.push(st+a);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeBoundingSphere();return g;};
bushes.forEach((list,t)=>{if(!list.length)return;const n=list.length,sw=new Float32Array(n),tex=t===2?G.strapTex:G.leafTex;
 const m=new THREE.InstancedMesh(bushGeo(t),G.plantMat({mode:1,map:tex,rough:.78,trans:.8}),n);m.castShadow=true;m.receiveShadow=true;m.customDepthMaterial=G.depthMat(tex);m.userData.noReflect=true;
 list.forEach((b,i)=>{E.set((R()-.5)*.15,b[4],(R()-.5)*.15);Q.setFromEuler(E);M.compose(P.set(b[0],b[1]-.02,b[2]),Q,Sc.set(b[3]*(.9+R()*.3),b[3],b[3]*(.9+R()*.3)));m.setMatrixAt(i,M);
  if(b[5])m.setColorAt(i,G.lin(b[5]).multiplyScalar(.9+R()*.2));else m.setColorAt(i,t===2?srgb(.24+R()*.06,.48+R()*.08,.14+R()*.05):srgb(.13+R()*.08,.38+R()*.12,.04+R()*.04));sw[i]=b[3]*.9;});
 m.geometry.setAttribute('aSway',new THREE.InstancedBufferAttribute(sw,1));G.chunkify([m],CELL,LOD,1,0);});

(()=>{const g=new THREE.BufferGeometry(),pos=[],uv=[];
 for(const a of [0,PI/2]){const c=Math.cos(a)*.5,s=Math.sin(a)*.5;pos.push(-c,0,-s,c,0,s,c,1,s,-c,0,-s,c,1,s,-c,1,-s);uv.push(0,0,1,0,1,1,0,0,1,1,0,1);}
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();
 const n=clumps.length,sw=new Float32Array(n),m=new THREE.InstancedMesh(g,G.plantMat({mode:1,map:G.clumpTex,rough:.8,trans:.6}),n);m.receiveShadow=true;m.userData.noReflect=true;
 clumps.forEach((c,i)=>{E.set(0,R()*PI,0);Q.setFromEuler(E);M.compose(P.set(c[0],c[1]-.02,c[2]),Q,Sc.set(c[3]*1.4,c[3],c[3]*1.4));m.setMatrixAt(i,M);m.setColorAt(i,srgb(.2+R()*.08,.36+R()*.12,.1+R()*.05));sw[i]=c[3];});
 g.setAttribute('aSway',new THREE.InstancedBufferAttribute(sw,1));G.chunkify([m],CELL,120,1,LOD);})();

// ---------- grass: clumps of curved tapered blades
(()=>{const g=new THREE.BufferGeometry(),pos=[],idx=[],SG=4;
 for(let b=0;b<7;b++){const yaw=b*.9+R()*.6,hh=.6+R()*.45,ox=(R()-.5)*.12,oz=(R()-.5)*.12,base=pos.length/3,cy=Math.cos(yaw),sy=Math.sin(yaw),lean=.15+R()*.35;
  for(let j=0;j<=SG;j++){const v=j/SG,w=j===SG?0:.013*Math.pow(1-v,.6),z=v*v*lean,y=v*hh;
   if(j===SG)pos.push(ox-sy*z,y,oz+cy*z);else pos.push(ox+cy*w-sy*z,y,oz+sy*w+cy*z,ox-cy*w-sy*z,y,oz-sy*w+cy*z);}
  for(let j=0;j<SG-1;j++){const a=base+j*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}const a=base+(SG-1)*2;idx.push(a,a+1,a+2);}
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
 // normals: bias upward so the lawn reads soft and evenly lit
 const nn=g.attributes.normal;for(let i=0;i<nn.count;i++){P.set(nn.getX(i)*.45,1,nn.getZ(i)*.45).normalize();nn.setXYZ(i,P.x,P.y,P.z);}
 const pts=[],want=Math.round(46000*D),want2=Math.round(30000*D);
 for(let t=0;t<1500000&&pts.length<want;t++){const x=(R()*2-1)*(GX+1),z=GZ0-1+R()*(GZ1-GZ0+3);if(!inGarden(x,z))continue;const pd=G.pathDist(x,z);
  const lawn=(pd>G.PATHW*.95&&pd<G.PATHW+.62)||(shore(x,z)&&H(x,z)>G.WL+.08);if(!lawn||G.isCliff(x,z)||H(x,z)<G.WL+.06)continue;pts.push([x,z,1]);}
 for(let t=0;t<400000&&pts.length<want+want2;t++){const x=(R()*2-1)*62,z=-34+R()*98;if(G.streamMask(x,z)>.02||inGarden(x,z)||G.isCliff(x,z)||H(x,z)<G.WL+.06||G.pathDist(x,z)<G.PATHW)continue;pts.push([x,z,0]);}
 const n=pts.length,sw=new Float32Array(n),m=new THREE.InstancedMesh(g,G.plantMat({mode:1,rough:.85,trans:.28,env:.3}),n);m.receiveShadow=true;m.userData.noReflect=true;
 pts.forEach((p,i)=>{const h=(.16+R()*.2)*(p[2]?1:1.25);E.set(0,R()*PI*2,0);Q.setFromEuler(E);M.compose(P.set(p[0],H(p[0],p[1])-.02,p[1]),Q,Sc.set(1+R()*.8,h,1+R()*.8));m.setMatrixAt(i,M);
  const dry=R()<.05;m.setColorAt(i,dry?srgb(.5,.5,.28):srgb(.16+R()*.1,.42+R()*.14,.04+R()*.05));sw[i]=h*1.5;});
 g.setAttribute('aSway',new THREE.InstancedBufferAttribute(sw,1));G.chunkify([m],CELL,G.MOBILE?14:20,.6,0);
 // reeds at the shore (tall, dark)
 if(reeds.length){const rm=new THREE.InstancedMesh(g,G.plantMat({mode:1,rough:.75,trans:.9}),reeds.length),rs=new Float32Array(reeds.length);rm.castShadow=true;rm.receiveShadow=true;
  reeds.forEach((p,i)=>{const h=.7+R()*.8;E.set(0,R()*PI*2,0);Q.setFromEuler(E);M.compose(P.set(p[0],Math.max(H(p[0],p[1]),G.WL)-.05,p[1]),Q,Sc.set(1.3,h,1.3));rm.setMatrixAt(i,M);rm.setColorAt(i,srgb(.2+R()*.1,.36+R()*.1,.12));rs[i]=h;});
  rm.geometry=g.clone();rm.geometry.setAttribute('aSway',new THREE.InstancedBufferAttribute(rs,1));G.chunkify([rm],CELL,80,2,0);}})();

// ---------- rocks
G.rockMat=(()=>{const m=new THREE.MeshStandardMaterial({roughness:.88,metalness:0});m.extensions={derivatives:true};
 m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;varying vec3 vWN;')
  .replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
   #ifdef USE_INSTANCING
   vWP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix*instanceMatrix)*objectNormal);
   #else
   vWP=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix)*objectNormal);
   #endif`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;varying vec3 vWN;float gH;'+G.NOISE_GLSL)
   .replace('#include <color_fragment>','#include <color_fragment>\n{float rh=rockH(vWP*1.6);gH=rh*.12;diffuseColor.rgb*=rockC(vWP*1.6,normalize(vWN),rh)*2.2;float wet=smoothstep(.35,-.05,vWP.y-('+G.WL.toFixed(2)+'));diffuseColor.rgb*=1.-wet*.45;}')
   .replace('#include <normal_fragment_maps>','normal=bumpN(-vViewPosition,normal,gH);');};return m;})();
const rockGeo=(seed,det)=>{const g=new THREE.IcosahedronGeometry(1,det),p=g.attributes.position;
 for(let i=0;i<p.count;i++){P.set(p.getX(i),p.getY(i),p.getZ(i));const n=G.vnoise(P.x*1.3+seed,P.z*1.3+P.y*.9)*.45+G.vnoise(P.x*3.1-seed,P.y*3.1+P.z)*.16+G.vnoise(P.x*7+P.z*3,P.y*7+seed)*.05;
  P.multiplyScalar(.72+n);if(P.y<-.15)P.y=-.15+(P.y+.15)*.35;P.y*=.78;p.setXYZ(i,P.x,P.y,P.z);}
 g.computeVertexNormals();return g;};
(()=>{const list=[];
 for(let i=0;i<70;i++){const a=R()*PI*2,rr=G.POND.r+(R()-.35)*1.6,x=G.POND.x+Math.cos(a)*rr,z=G.POND.z+Math.sin(a)*rr/1.05;if(G.pathDist(x,z)<G.PATHW+.5||H(x,z)>1)continue;list.push([x,z,.35+R()*.8]);}
 for(let t=0,k=0;t<600&&k<40;t++){const x=(R()*2-1)*24,z=-19-R()*6;if(Math.abs(x)<2||H(x,z)>.6||H(x,z)<G.WL-.2)continue;k++;list.push([x,z,.6+R()*1.3]);}
 for(let t=0,k=0;t<200&&k<14;t++){const a=R()*PI*2,rr=2.2+R()*2.8,x=Math.cos(a)*rr,z=G.FALL.land+Math.sin(a)*rr*.6;if(Math.abs(x)<2.8&&z<G.FALL.land+1.2||H(x,z)>1)continue;k++;list.push([x,z,.4+R()*.9]);}
 for(let i=0;i<24;i++){const x=(R()*2-1)*34,z=GZ0+R()*(GZ1-GZ0);if(G.pathDist(x,z)<G.PATHW+1)continue;list.push([x,z,.25+R()*.45]);}
 {const S=G.STREAM;for(let i=0;i<14;i++){const a=R()*PI*2,x=Math.cos(a)*(S.pr+.35+R()*.4),z=S.pz+Math.sin(a)*(S.pr+.3+R()*.3)/1.1;if(z>S.pz+1.2&&Math.abs(x)<1.4)continue;list.push([x,z,.14+R()*.22,.5]);}
  for(let z=S.pz+2;z<S.z1-.4;z+=.6)for(const sd of[-1,1])if(R()<.6)list.push([sd*(1.1+R()*.3)+Math.sin(z*.9)*.18,z+(R()-.5)*.3,.1+R()*.16,.5]);}
 const vs=[rockGeo(1.3,4),rockGeo(7.7,4),rockGeo(4.1,3)];
 vs.forEach((g,vi)=>{const L=list.filter((_,i)=>i%3===vi),m=new THREE.InstancedMesh(g,G.rockMat,L.length);m.castShadow=true;m.receiveShadow=true;
  L.forEach(([x,z,s,dk],i)=>{dk=dk||1;E.set((R()-.5)*.4,R()*PI*2,(R()-.5)*.4);Q.setFromEuler(E);M.compose(P.set(x,H(x,z)+s*.12,z),Q,Sc.set(s*(1+R()*.5),s*(.7+R()*.5),s*(1+R()*.4)));m.setMatrixAt(i,M);
   m.setColorAt(i,col.setRGB((.95+R()*.1)*dk,(.95+R()*.08)*dk,(.92+R()*.08)*dk));});{const n0=G.chunks.length;G.chunkify([m],20,200,3,0);for(let i=n0;i<G.chunks.length;i++)G.chunks[i].keepRefl=true;}});
 // pebbles edging the paths
 const peb=[];for(const Pth of G.PATHS)for(let i=0;i<Pth.length-1;i++){const[a,b]=Pth[i],[c,d]=Pth[i+1],L=Math.hypot(c-a,d-b),nx=-(d-b)/L,nz=(c-a)/L;
  for(let t=0;t<L;t+=.22)for(const sd of[-1,1]){if(R()<.35)continue;const x=a+(c-a)*t/L+nx*sd*(G.PATHW+(R()-.5)*.2),z=b+(d-b)*t/L+nz*sd*(G.PATHW+(R()-.5)*.2);if(G.inPond(x,z,.3))continue;peb.push([x,z,.04+R()*.06]);}}
 const pg=rockGeo(2.2,1),pm=new THREE.InstancedMesh(pg,G.rockMat,peb.length);pm.receiveShadow=true;pm.userData.noReflect=true;
 peb.forEach(([x,z,s],i)=>{E.set(R(),R()*6,R());Q.setFromEuler(E);M.compose(P.set(x,H(x,z)-s*.15,z),Q,Sc.set(s*1.3,s*.6,s*1.1));pm.setMatrixAt(i,M);pm.setColorAt(i,col.setRGB(.55+R()*.3,.52+R()*.28,.48+R()*.25));});
 G.chunkify([pm],CELL,40,.3,0);})();

// ---------- lily pads
(()=>{const [c,x]=(()=>{const c=document.createElement('canvas');c.width=c.height=256;return[c,c.getContext('2d')];})();
 x.translate(128,128);x.beginPath();x.moveTo(0,0);x.arc(0,0,124,-1.35,-1.35+PI*2-.3);x.closePath();const g=x.createRadialGradient(0,0,0,0,0,124);g.addColorStop(0,'#5e7d2c');g.addColorStop(.7,'#3d6420');g.addColorStop(1,'#2f4d18');x.fillStyle=g;x.fill();
 x.strokeStyle='rgba(200,230,140,.35)';x.lineWidth=1.4;for(let i=0;i<26;i++){const a=-1.35+.15+i*(PI*2-.6)/25;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(Math.cos(a+.1)*60,Math.sin(a+.1)*60,Math.cos(a)*118,Math.sin(a)*118);x.stroke();}
 x.strokeStyle='rgba(120,40,30,.5)';x.lineWidth=3;x.beginPath();x.arc(0,0,122,-1.35,-1.35+PI*2-.3);x.stroke();
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
 const geo=new THREE.CircleGeometry(.5,20);geo.rotateX(-PI/2);
 const m=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({map:t,alphaTest:.5,roughness:.35,side:THREE.DoubleSide}),pads.length);m.receiveShadow=true;
 pads.forEach((p,i)=>{E.set(0,R()*6,0);Q.setFromEuler(E);const s=.6+R()*.9;M.compose(P.set(p[0]+R()-.5,G.WL+.025,p[1]+R()-.5),Q,Sc.set(s,1,s));m.setMatrixAt(i,M);m.setColorAt(i,col.setRGB(.85+R()*.3,.9+R()*.2,.8+R()*.2));});
 G.scene.add(m);})();

// ---------- stone lantern by the pond
(()=>{let lx=0,lz=0;for(let a=.7;a<2.4;a+=.05){const x=G.POND.x+Math.cos(a)*(G.POND.r+1.7),z=G.POND.z+Math.sin(a)*(G.POND.r+1.7);if(H(x,z)>G.WL+.15&&G.pathDist(x,z)>G.PATHW+.4){lx=x;lz=z;break;}}
 const g=new THREE.Group(),y0=H(lx,lz),rm=G.rockMat;const add=(geo,y)=>{const m=new THREE.Mesh(geo,rm);m.position.y=y;m.castShadow=m.receiveShadow=true;g.add(m);return m;};
 add(new THREE.CylinderGeometry(.34,.42,.18,8),.09);add(new THREE.CylinderGeometry(.11,.14,.8,8),.58);add(new THREE.CylinderGeometry(.3,.18,.14,6),1.04);
 const box=add(new THREE.CylinderGeometry(.22,.22,.32,6),1.27);
 const roof=add(new THREE.ConeGeometry(.52,.32,6),1.6);roof.scale.y=1;add(new THREE.SphereGeometry(.09,10,8),1.8);
 const lightM=new THREE.MeshStandardMaterial({color:0x221a10,emissive:0xffb35a,emissiveIntensity:0,roughness:1});
 const win=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.22,6),lightM);win.position.y=1.27;win.scale.set(1.02,1,1.02);g.add(win);box.scale.set(.92,1,.92);
 g.position.set(lx,y0,lz);g.rotation.y=R()*PI;G.scene.add(g);G.lantern={m:lightM,p:new THREE.Vector3(lx,y0+1.27,lz)};})();

// ---------- trees: cherries, maples (inside), tree line (enclosure)
(()=>{const T=G.makeTree,ci=idx('cherry');
 const ch1=T({h:6.5,trunkR:.24,spread:.95,depth:3,kids:5,droop:.05,cardSize:.9,cardsPer:6,lean:.12},11),ch2=T({h:7,trunkR:.27,spread:1.0,depth:3,kids:4,droop:.09,cardSize:.95,cardsPer:6,lean:-.1},23);
 const opt={bark:G.barkTex.cherry,card:G.cardTex.blossom,trans:1.1};
 [ch1,ch2].forEach((tpl,k)=>{const list=cherries.filter((_,i)=>i%2===k).map(([x,z])=>({x,z,s:.9+R()*.25,rot:R()*PI*2,tint:new THREE.Color(1,.97+R()*.03,.98)}));
  const res=G.plantTrees(tpl,opt,list,{glow:true,sway:.25,cell:400,blossom3d:true});
  list.forEach((t,i)=>{const ms=res.groups.get(res.cellOf[i]);G.flowers.push({sp:ci,i:res.idxIn[i],ms,x:t.x,y:H(t.x,t.z)+tpl.crown.y*t.s,z:t.z,r:3.2*t.s,hx:t.x,hz:t.z,sw:0,col:new THREE.Color(0xffc8d8),base:0,g:0});});
  G.counts.cherry=(G.counts.cherry||0)+list.length;});
 const mp=T({h:5,trunkR:.2,spread:1.05,depth:3,kids:5,droop:.12,cardSize:1.1,cardsPer:5,lean:.15},41);
 G.plantTrees(mp,{bark:G.barkTex.maple,card:G.cardTex.maple,trans:1.2},maples.map(([x,z])=>({x,z,s:.95+R()*.2,rot:R()*PI*2,tint:new THREE.Color(1,.9+R()*.1,.9)})),{sway:.2});
 // enclosure: ring of tall deciduous trees on the berm and the hill
 const tp=[T({h:11,trunkR:.42,spread:.85,depth:3,kids:6,droop:.04,cardSize:1.45,cardsPer:10},5),T({h:12.5,trunkR:.45,spread:.8,depth:3,kids:5,droop:.06,cardSize:1.55,cardsPer:11},17),T({h:9.5,trunkR:.36,spread:.95,depth:3,kids:5,droop:.1,cardSize:1.35,cardsPer:10},29)];
 const ring=[];for(let t=0;t<6000&&ring.length<(G.MOBILE?70:120);t++){const x=(R()*2-1)*70,z=-46+R()*112;
  const out=Math.abs(x)>39.5||z>41||z<-27.5;if(!out||Math.max(Math.abs(x),Math.abs(z-8))>66)continue;if(Math.abs(x)<6&&z>38)continue;if(Math.abs(x)<7&&z<-23&&z>-38)continue;
  if(ring.some(r=>Math.hypot(r.x-x,r.z-z)<5.2))continue;ring.push({x,z,s:.8+R()*.45,rot:R()*PI*2,tint:new THREE.Color().setHSL(.25+R()*.06,.6+R()*.2,.6+R()*.12)});}
 tp.forEach((tpl,k)=>G.plantTrees(tpl,{bark:G.barkTex.oak,card:k===1?G.cardTex.leaf2:G.cardTex.leaf,trans:.9},ring.filter((_,i)=>i%3===k),{sway:.3,cell:30}));})();

// ---------- halo sprite for hover glow
G.halo=new THREE.Sprite(new THREE.SpriteMaterial({map:G.mistTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,fog:false,opacity:0}));
G.halo.renderOrder=10;G.scene.add(G.halo);
console.log('flowers',G.flowers.length,'chunks',G.chunks.length);
})();
