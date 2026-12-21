// TREES: recursive branching trees (tapered bark tubes) with foliage / blossom cluster cards
(()=>{
const PI=Math.PI;
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')];};
const toTex=c=>{const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=G.anis;return t;};
let S=7;const r=()=>{S=(S*16807)%2147483647;return(S-1)/2147483646;};
// ---------- textures
function barkTex(base,lent){const [c,x]=cv(256,512);x.fillStyle=base;x.fillRect(0,0,256,512);
 for(let i=0;i<900;i++){const l=r()<.5?255:0;x.fillStyle=`rgba(${l},${l},${l},${.03+r()*.06})`;x.fillRect(r()*256,r()*512,2+r()*6,6+r()*30);}
 for(let i=0;i<46;i++){let px=r()*256;x.beginPath();x.moveTo(px,0);for(let y=0;y<=512;y+=16){px+=(r()-.5)*7;x.lineTo(px,y);}x.strokeStyle=`rgba(10,6,3,${.3+r()*.35})`;x.lineWidth=1+r()*3;x.stroke();}
 if(lent)for(let i=0;i<140;i++){const px=r()*256,py=r()*512,w=6+r()*16;x.fillStyle='rgba(30,20,15,.45)';x.fillRect(px,py,w,1.6);x.fillStyle='rgba(230,210,190,.18)';x.fillRect(px,py+1.6,w,1);}
 const t=toTex(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
function leafShape(x,L,w){x.beginPath();x.moveTo(0,0);x.bezierCurveTo(w,-L*.25,w*.8,-L*.75,0,-L);x.bezierCurveTo(-w*.8,-L*.75,-w,-L*.25,0,0);}
function cardTex(type){const [c,x]=cv(256,256);x.clearRect(0,0,256,256);
 // twig
 x.strokeStyle=type==='blossom'?'#3a2620':'#4a3a26';x.lineCap='round';
 const tw=(x0,y0,a,L,w)=>{x.lineWidth=w;x.beginPath();x.moveTo(x0,y0);const x1=x0+Math.cos(a)*L,y1=y0+Math.sin(a)*L;x.lineTo(x1,y1);x.stroke();return[x1,y1];};
 const ends=[];const grow=(x0,y0,a,L,w,d)=>{const [x1,y1]=tw(x0,y0,a,L,w);ends.push([x1,y1,a]);if(d>0){grow(x1,y1,a-.5-r()*.3,L*.72,w*.65,d-1);grow(x1,y1,a+.45+r()*.3,L*.7,w*.65,d-1);}};
 grow(128,250,-PI/2+(r()-.5)*.3,70,5,3);
 const nLeaf=type==='blossom'?10:type==='maple'?18:46;
 for(let i=0;i<nLeaf;i++){const e=ends[Math.floor(r()*ends.length)],px=e[0]+(r()-.5)*40,py=e[1]+(r()-.5)*40,a=e[2]+(r()-.5)*2.2;
  x.save();x.translate(px,py);x.rotate(a+PI/2);
  if(type==='maple'){const L=26+r()*16,hue=r();x.fillStyle=`hsl(${4+hue*18},${70+r()*20}%,${28+r()*18}%)`;x.beginPath();for(let k=0;k<=10;k++){const aa=-PI/2+(k/10-.5)*PI*1.55,rr=(k%2?.45:1)*L;x.lineTo(Math.cos(aa)*rr,Math.sin(aa)*rr*.95-L*.35);}x.closePath();x.fill();
   x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=.8;for(let k=0;k<5;k++){const aa=-PI/2+(k/4-.5)*PI*1.55;x.beginPath();x.moveTo(0,-L*.35);x.lineTo(Math.cos(aa)*L*.9,Math.sin(aa)*L*.85-L*.35);x.stroke();}}
  else{const L=(type==='blossom'?22:20)+r()*14,w=L*(.28+r()*.08),g=x.createLinearGradient(-w,0,w,0);const l=type==='blossom'?[95,140,60]:[40+r()*30,85+r()*45,25+r()*20];
   g.addColorStop(0,`rgb(${l[0]*.6|0},${l[1]*.6|0},${l[2]*.6|0})`);g.addColorStop(.5,`rgb(${l[0]|0},${l[1]|0},${l[2]|0})`);g.addColorStop(1,`rgb(${l[0]*.75|0},${l[1]*.75|0},${l[2]*.75|0})`);
   x.fillStyle=g;leafShape(x,L,w);x.fill();x.strokeStyle='rgba(255,255,220,.35)';x.lineWidth=.9;x.beginPath();x.moveTo(0,0);x.lineTo(0,-L*.92);x.stroke();
   x.strokeStyle='rgba(0,0,0,.18)';for(let k=1;k<5;k++){x.beginPath();x.moveTo(0,-L*k/5.5);x.lineTo(w*.7,-L*k/5.5-L*.12);x.moveTo(0,-L*k/5.5);x.lineTo(-w*.7,-L*k/5.5-L*.12);x.stroke();}}
  x.restore();}
 if(type==='blossom'){const fl=(px,py,s)=>{x.save();x.translate(px,py);x.rotate(r()*7);
   for(let k=0;k<5;k++){x.save();x.rotate(k*PI*2/5);const g=x.createRadialGradient(0,-s*.2,0,0,-s*.5,s);g.addColorStop(0,'#d9688a');g.addColorStop(.35,'#f6c4d2');g.addColorStop(1,'#fff0f4');x.fillStyle=g;
    x.beginPath();x.moveTo(0,0);x.bezierCurveTo(s*.55,-s*.25,s*.5,-s*.95,s*.12,-s*1.02);x.lineTo(0,-s*.88);x.lineTo(-s*.12,-s*1.02);x.bezierCurveTo(-s*.5,-s*.95,-s*.55,-s*.25,0,0);x.fill();
    x.strokeStyle='rgba(180,80,110,.25)';x.lineWidth=.6;x.beginPath();x.moveTo(0,-s*.15);x.lineTo(0,-s*.8);x.stroke();x.restore();}
   for(let k=0;k<14;k++){const a=r()*7,d=s*(.15+r()*.3);x.strokeStyle='rgba(240,220,230,.9)';x.lineWidth=.6;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a)*d,Math.sin(a)*d);x.stroke();x.fillStyle='#e8b33c';x.beginPath();x.arc(Math.cos(a)*d,Math.sin(a)*d,1,0,7);x.fill();}
   x.restore();};
  for(let i=0;i<34;i++){const e=ends[Math.floor(r()*ends.length)];fl(e[0]+(r()-.5)*56,e[1]+(r()-.5)*56,9+r()*7);}
  for(let i=0;i<8;i++){const e=ends[Math.floor(r()*ends.length)];x.fillStyle='#e07a98';x.beginPath();x.ellipse(e[0]+(r()-.5)*30,e[1]+(r()-.5)*30,3,5,r()*3,0,7);x.fill();}}
 return toTex(c);}
G.cardTex={leaf:cardTex('leaf'),blossom:cardTex('blossom'),maple:cardTex('maple'),leaf2:cardTex('leaf')};
G.barkTex={cherry:barkTex('#4a3832',true),oak:barkTex('#55493d',false),maple:barkTex('#4b4038',false)};

// ---------- tree template
// o:{h,trunkR,spread,depth,kids,card,cardSize,cardsPer,droop,lean}
G.makeTree=function(o,seed){S=seed||7;const bp=[],bn=[],bu=[],bi=[],cp=[],cn=[],cu=[],ci=[];const tips=[];
 const up=new THREE.Vector3(0,1,0),tmp=new THREE.Vector3(),tmp2=new THREE.Vector3();
 function tube(pts,r0,r1,radial){const st=bp.length/3,n=pts.length;let len=0;
  for(let k=0;k<n;k++){const p=pts[k],t=(k<n-1?pts[k+1].clone().sub(p):p.clone().sub(pts[k-1])).normalize();
   const nA=Math.abs(t.y)>.95?new THREE.Vector3(1,0,0):up;const b1=new THREE.Vector3().crossVectors(t,nA).normalize(),b2=new THREE.Vector3().crossVectors(t,b1);
   if(k>0)len+=p.distanceTo(pts[k-1]);const rr=r0+(r1-r0)*(k/(n-1));const flare=k===0&&r0>o.trunkR*.9?1.35:1;
   for(let j=0;j<=radial;j++){const a=j/radial*PI*2,ca=Math.cos(a),sa=Math.sin(a);tmp.copy(b1).multiplyScalar(ca).addScaledVector(b2,sa);
    bp.push(p.x+tmp.x*rr*flare,p.y+tmp.y*rr*flare,p.z+tmp.z*rr*flare);bn.push(tmp.x,tmp.y,tmp.z);bu.push(j/radial*Math.max(1,Math.round(rr*14)),len*1.4);}}
  for(let k=0;k<n-1;k++)for(let j=0;j<radial;j++){const a=st+k*(radial+1)+j,b=a+1,c=a+radial+1,d=c+1;bi.push(a,c,b,b,c,d);}}
 function branch(p0,dir,len,rad,d){const pts=[p0.clone()],segs=d===0?6:4;const dd=dir.clone();
  for(let k=1;k<=segs;k++){dd.x+=(r()-.5)*.35;dd.z+=(r()-.5)*.35;dd.y+=d>0?(-o.droop*k/segs):.02;dd.normalize();pts.push(pts[k-1].clone().addScaledVector(dd,len/segs));}
  const rEnd=rad*(d===o.depth?.35:.62);tube(pts,rad,rEnd,d===0?11:d===1?8:d===2?6:4);
  if(d<o.depth){const nk=d===0?o.kids:Math.max(2,o.kids-1-(r()<.5?1:0));
   for(let i=0;i<nk;i++){const t=d===0?.42+.55*(i+r()*.5)/nk:.3+.65*(i+r()*.6)/nk,k=Math.min(segs-1,Math.floor(t*segs)),f=t*segs-k;
    const p=pts[k].clone().lerp(pts[k+1],f);const ang=i*2.39996+r()*.8,pitch=(d===0?.75:.6)+r()*.45;
    const ax=new THREE.Vector3(Math.cos(ang),0,Math.sin(ang));const nd=dd.clone().multiplyScalar(Math.cos(pitch)).addScaledVector(ax,Math.sin(pitch)).normalize();
    if(d===0)nd.y=Math.max(nd.y,.25+r()*.35),nd.normalize();
    branch(p,nd,len*(d===0?o.spread:.66)*(.8+r()*.35),rad*(1-t*.55)*.55,d+1);}}
  // foliage on outer twigs
  if(d>=o.depth-1){const m=d===o.depth?o.cardsPer:Math.ceil(o.cardsPer/2);for(let i=0;i<m;i++){const k=1+Math.floor(r()*(pts.length-1));tips.push(pts[k].clone().add(new THREE.Vector3((r()-.5),(r()-.3),(r()-.5)).multiplyScalar(len*.35)));}}}
 branch(new THREE.Vector3(0,-.3,0),new THREE.Vector3(o.lean||0,1,0).normalize(),o.h*.42,o.trunkR,0);
 // crown centre for outward foliage normals
 const cc=new THREE.Vector3();tips.forEach(t=>cc.add(t));cc.divideScalar(tips.length);cc.y-=o.h*.12;
 const q=new THREE.Quaternion(),e=new THREE.Euler();
 tips.forEach(t=>{const sz=o.cardSize*(.75+r()*.5);e.set(r()*PI,r()*PI*2,r()*PI);q.setFromEuler(e);
  const out=t.clone().sub(cc).normalize();const st=cp.length/3,fn=new THREE.Vector3(0,0,1).applyQuaternion(q);
  const nrm=out.clone().multiplyScalar(.8).addScaledVector(fn,.2).normalize();
  [[-1,-1,0,0],[1,-1,1,0],[1,1,1,1],[-1,1,0,1]].forEach(([u,v,tu,tv])=>{tmp2.set(u*sz*.5,v*sz*.5,0).applyQuaternion(q).add(t);cp.push(tmp2.x,tmp2.y,tmp2.z);cn.push(nrm.x,nrm.y,nrm.z);cu.push(tu,tv);});
  ci.push(st,st+1,st+2,st,st+2,st+3);});
 const mk=(p,n,u,i)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(i);g.computeBoundingSphere();return g;};
 let top=0;for(let i=1;i<cp.length;i+=3)top=Math.max(top,cp[i]);
 return{bark:mk(bp,bn,bu,bi),leaves:mk(cp,cn,cu,ci),crown:cc,top,cards:tips.length,tips};};

// ---------- place many instances of a template. list: [{x,z,s,rot,tint}]
G.plantTrees=function(tpl,o,list,opts){if(!list.length)return null;const n=list.length,M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=new THREE.Vector3(),Sc=new THREE.Vector3();
 const bm=G.plantMat({mode:2,th:tpl.top,map:o.bark,bump:o.bark,bumpScale:.03,rough:.9,trans:0,alphaTest:0,env:.8});
 const lm=G.plantMat({mode:2,th:tpl.top,map:o.card,alphaTest:.45,rough:.82,trans:o.trans||.9,flutter:.03,glow:!!opts.glow,ngk:.3,rim:0,env:.35,card:true,sat:o.card===G.cardTex.blossom?1.15:1.45});
 const bark=new THREE.InstancedMesh(tpl.bark,bm,n),leaf=new THREE.InstancedMesh(tpl.leaves,lm,n);
 const sw=new Float32Array(n),gl=new Float32Array(n);
 list.forEach((t,i)=>{E.set((G.rnd()-.5)*.06,t.rot,(G.rnd()-.5)*.06);Q.setFromEuler(E);M.compose(P.set(t.x,G.Hg(t.x,t.z)-.1,t.z),Q,Sc.set(t.s,t.s,t.s));bark.setMatrixAt(i,M);leaf.setMatrixAt(i,M);
  const tc=t.tint||new THREE.Color(1,1,1);bark.setColorAt(i,new THREE.Color(1,1,1));leaf.setColorAt(i,tc);sw[i]=opts.sway||.35;});
 for(const m of [bark,leaf]){m.geometry=m.geometry.clone();m.geometry.setAttribute('aSway',new THREE.InstancedBufferAttribute(sw,1));m.castShadow=true;m.receiveShadow=true;}
 leaf.geometry.setAttribute('aGlow',new THREE.InstancedBufferAttribute(gl,1));
 leaf.customDepthMaterial=G.depthMat(o.card);
 // real 3D five-petal blossoms on the outer twigs (close-up detail; cards give the mass)
 if(opts.blossom3d){const per=G.MOBILE?500:1300,cf=Object.assign({},FLOWER_BY_ID.cherry,{shape:'star',petals:5,size:.03});
  const geo=G.buildFlower(cf,true),N=n*per,bm3=new THREE.InstancedMesh(geo,G.plantMat({mode:0,part:true,map:G.petalAtlas('notch'),glowMap:G.glowAtlas('notch'),ng:true,ngk:.6,rough:.5,trans:1.0,sat:1.2}),N),sw3=new Float32Array(N);
  const pal=[0xffd3df,0xffe6ee,0xf7b6c9,0xfff4f7,0xf9c4d2].map(h=>G.lin(h)),L=new THREE.Matrix4(),q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),v=new THREE.Vector3(),pp=new THREE.Vector3();
  let k=0;list.forEach((tr,ti)=>{bark.getMatrixAt(ti,M);for(let j=0;j<per;j++){const tp=tpl.tips[Math.floor(r()*tpl.tips.length)];
    pp.set(tp.x+(r()-.5)*.7,tp.y+(r()-.5)*.6,tp.z+(r()-.5)*.7);v.copy(pp).sub(tpl.crown).normalize().add(new THREE.Vector3((r()-.5)*.8,(r()-.2)*.8,(r()-.5)*.8)).normalize();
    q.setFromUnitVectors(up,v);L.compose(pp,q,Sc.set(.8+r()*.5,.8+r()*.5,.8+r()*.5));L.premultiply(M);bm3.setMatrixAt(k,L);bm3.setColorAt(k,pal[Math.floor(r()*pal.length)]);
    const yy=Math.max(0,pp.y/tpl.top);sw3[k]=(opts.sway||.35)*yy*yy;k++;}});
  geo.setAttribute('aSway',new THREE.InstancedBufferAttribute(sw3,1));bm3.receiveShadow=true;bm3.userData.noReflect=true;G.chunkify([bm3],opts.cell||40,60,tpl.top,0);}
 const n0=G.chunks.length,res=G.chunkify([bark,leaf],opts.cell||40,opts.maxD||400,tpl.top*1.2);for(let i=n0;i<G.chunks.length;i++)G.chunks[i].keepRefl=true;return res;};
})();
