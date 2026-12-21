// BLOSSOMS: textured petal atlases, detailed + far (LOD) flower geometry, plant materials (wind, translucency, glow)
(()=>{
const PI=Math.PI,RND=Math.random;
// ---------- canvas helpers
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')];};
const toTex=(c,srgb=true)=>{const t=new THREE.CanvasTexture(c);if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=G.anis;return t;};
// petal outline half-width (0..1) for v in 0..1 (base..tip)
const OUT={
 round:v=>Math.pow(Math.max(Math.sin(PI*Math.min(1,Math.pow(v,.72))),0),.55)*(.35+.65*Math.min(1,v*3)),
 point:v=>Math.pow(Math.max(Math.sin(PI*Math.pow(v,1.1)),0),.85)*(.4+.6*Math.min(1,v*3)),
 ray:v=>(.35+.65*Math.min(1,v*5))*(v>.9?1-(v-.9)*2.5:1),
 notch:v=>.28+.72*Math.pow(Math.min(1,v/.85),.8),
 frill:v=>Math.pow(Math.max(Math.sin(PI*Math.min(1,Math.pow(v,.62))),0),.45)*(.3+.7*Math.min(1,v*2.4)),
 spoon:v=>Math.pow(Math.max(Math.sin(PI*Math.pow(v,1.45)),0),.6)*(.25+.75*Math.min(1,v*2)),
};
const TEETH={ray:3,notch:4,frill:0};
G.petalOut=OUT;
const atlasCache={};
G.petalAtlas=function(kind,spots){const key=kind+(spots?'s':'');if(atlasCache[key])return atlasCache[key];
 const [c,x]=cv(256,256),W=128,Hh=256,hw=OUT[kind],hx=v=>hw(v)*W*.47,Y=v=>Hh*(1-v)-1;
 // --- petal (left half): alpha outline
 x.save();x.beginPath();x.moveTo(W/2,Y(0));
 const N=60,wob=kind==='frill'?(v=>1+.06*Math.sin(v*38)+.04*Math.sin(v*71)):(()=>1);
 for(let i=0;i<=N;i++){const v=i/N*.985;x.lineTo(W/2-hx(v)*wob(v),Y(v));}
 const nt=TEETH[kind];
 if(nt){const w0=hx(.985);for(let k=0;k<=nt*2;k++){const u=k/(nt*2),xx=W/2-w0+u*2*w0,dip=(k%2)?.06:0;x.lineTo(xx,Y(.995-dip));}}
 else if(kind==='frill'){for(let k=0;k<=10;k++){const u=k/10;x.lineTo(W/2-hx(.985)+u*2*hx(.985),Y(.99-.035*Math.abs(Math.sin(u*PI*5))));}}
 for(let i=N;i>=0;i--){const v=i/N*.985;x.lineTo(W/2+hx(v)*wob(v*1.3+.2),Y(v));}
 x.closePath();x.clip();
 // body: luminance gradient (base deeper, tip bright), lateral falloff
 let g=x.createLinearGradient(0,Hh,0,0);g.addColorStop(0,'#b8b8b8');g.addColorStop(.25,'#ececec');g.addColorStop(.8,'#fbfbfb');g.addColorStop(1,'#f2f2f2');x.fillStyle=g;x.fillRect(0,0,W,Hh);
 g=x.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(0,0,0,.10)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.10)');x.fillStyle=g;x.fillRect(0,0,W,Hh);
 // fine cell texture
 for(let i=0;i<1400;i++){const v=RND(),px=W/2+(RND()*2-1)*hx(v),py=Y(v);x.fillStyle=`rgba(${RND()<.5?'0,0,0':'255,255,255'},${.025+RND()*.04})`;x.fillRect(px,py,1+RND()*1.5,2+RND()*5);}
 // veins fanning from the base
 const nv=kind==='ray'?7:kind==='point'?11:17;
 for(let i=0;i<nv;i++){const f=(i+.5)/nv*2-1;x.beginPath();x.moveTo(W/2+f*3,Y(.02));
  const ex=W/2+f*hx(.85)*.92,cx2=W/2+f*hx(.45)*.75;x.quadraticCurveTo(cx2,Y(.45),ex,Y(.93));
  x.strokeStyle=`rgba(0,0,0,${.07+.05*(1-Math.abs(f))})`;x.lineWidth=1.1;x.stroke();
  x.strokeStyle='rgba(255,255,255,.07)';x.lineWidth=.8;x.beginPath();x.moveTo(W/2+f*3+1.2,Y(.02));x.quadraticCurveTo(cx2+1.2,Y(.45),ex+1.2,Y(.93));x.stroke();
  if(kind!=='ray')for(let b=0;b<3;b++){const v0=.3+b*.2,sx=W/2+f*hx(v0)*.8;x.beginPath();x.moveTo(sx,Y(v0));x.lineTo(sx+(f>=0?1:-1)*hx(v0)*.18,Y(v0+.08));x.strokeStyle='rgba(0,0,0,.04)';x.stroke();}}
 // central midrib
 x.strokeStyle='rgba(0,0,0,.08)';x.lineWidth=1.6;x.beginPath();x.moveTo(W/2,Y(0));x.lineTo(W/2,Y(.8));x.stroke();
 if(spots){for(let i=0;i<70;i++){const v=.08+RND()*.6,px=W/2+(RND()*2-1)*hx(v)*.7,r=1+RND()*2.6*(1-v);x.fillStyle=`rgba(40,5,5,${.55+RND()*.3})`;x.beginPath();x.ellipse(px,Y(v),r*.8,r*1.3,0,0,7);x.fill();}}
 x.restore();
 // translucent bright margin
 x.save();x.globalCompositeOperation='source-atop';x.restore();
 // --- disc florets (top right)
 {const cx=192,cy=64,Rr=60;x.fillStyle='#4a4a4a';x.beginPath();x.arc(cx,cy,Rr+3,0,7);x.fill();
  for(let i=0;i<520;i++){const r=Math.sqrt(i/520)*Rr,a=i*2.39996,px=cx+Math.cos(a)*r,py=cy+Math.sin(a)*r,s=1.2+r/Rr*1.6;
   const l=r/Rr>.78?220:110+Math.floor(RND()*70)+Math.floor(r/Rr*60);x.fillStyle=`rgb(${l},${l},${l})`;x.beginPath();x.arc(px,py,s,0,7);x.fill();
   x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.arc(px-s*.3,py-s*.3,s*.4,0,7);x.fill();}
  const rg=x.createRadialGradient(cx,cy,0,cx,cy,Rr);rg.addColorStop(0,'rgba(0,0,0,.35)');rg.addColorStop(.5,'rgba(0,0,0,0)');rg.addColorStop(1,'rgba(0,0,0,.15)');x.fillStyle=rg;x.beginPath();x.arc(cx,cy,Rr+3,0,7);x.fill();}
 // --- tube / plain tissue (bottom right): opaque, faint veins
 {x.fillStyle='#ececec';x.fillRect(128,128,128,128);for(let i=0;i<24;i++){x.strokeStyle=`rgba(0,0,0,${.04+RND()*.05})`;x.beginPath();x.moveTo(128+i*5.3,256);x.lineTo(128+i*5.3+RND()*4,128);x.stroke();}
  const gg=x.createLinearGradient(0,256,0,128);gg.addColorStop(0,'rgba(0,0,0,.22)');gg.addColorStop(1,'rgba(255,255,255,.1)');x.fillStyle=gg;x.fillRect(128,128,128,128);
  if(spots)for(let i=0;i<40;i++){x.fillStyle='rgba(60,10,30,.55)';x.beginPath();x.arc(132+RND()*120,190+RND()*60,1+RND()*2.2,0,7);x.fill();}}
 atlasCache[key+'g']=glowTex(kind,spots);
 return atlasCache[key]=toTex(c);};
// glow map (same layout): bright petal rims + glowing veins + lit florets — drives the neon night look
function glowTex(kind,spots){const [c,x]=cv(256,256),W=128,Hh=256,hw=OUT[kind],hx=v=>hw(v)*W*.47,Y=v=>Hh*(1-v)-1;
 x.fillStyle='#000';x.fillRect(0,0,256,256);
 const trace=()=>{x.beginPath();x.moveTo(W/2,Y(0));const N=60;for(let i=0;i<=N;i++){const v=i/N*.985;x.lineTo(W/2-hx(v),Y(v));}
  const nt=TEETH[kind];if(nt){const w0=hx(.985);for(let k=0;k<=nt*2;k++){const u=k/(nt*2);x.lineTo(W/2-w0+u*2*w0,Y(.995-((k%2)?.06:0)));}}
  for(let i=N;i>=0;i--){const v=i/N*.985;x.lineTo(W/2+hx(v),Y(v));}x.closePath();};
 x.save();trace();x.clip();
 const g=x.createLinearGradient(0,Hh,0,0);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(.3,'rgba(255,255,255,.05)');g.addColorStop(1,'rgba(255,255,255,.12)');x.fillStyle=g;x.fillRect(0,0,W,Hh);
 x.shadowColor='#fff';x.shadowBlur=9;x.strokeStyle='rgba(255,255,255,.95)';x.lineWidth=7;trace();x.stroke();
 x.shadowBlur=4;const nv=kind==='ray'?5:kind==='point'?7:11;
 for(let i=0;i<nv;i++){const f=(i+.5)/nv*2-1;x.beginPath();x.moveTo(W/2+f*3,Y(.03));x.quadraticCurveTo(W/2+f*hx(.45)*.75,Y(.45),W/2+f*hx(.85)*.92,Y(.93));
  x.strokeStyle=`rgba(255,255,255,${.35+.3*(1-Math.abs(f))})`;x.lineWidth=1.6;x.stroke();}
 for(let i=0;i<40;i++){const v=.1+RND()*.85,px=W/2+(RND()*2-1)*hx(v)*.85;x.fillStyle=`rgba(255,255,255,${.4+RND()*.6})`;x.beginPath();x.arc(px,Y(v),.8+RND()*1.4,0,7);x.fill();}
 x.restore();
 x.shadowColor='#fff';x.shadowBlur=6;for(let i=0;i<200;i++){const r=Math.sqrt(i/200)*58,a=i*2.39996;x.fillStyle=`rgba(255,240,200,${r>46?.95:.35+RND()*.4})`;x.beginPath();x.arc(192+Math.cos(a)*r,64+Math.sin(a)*r,1.6,0,7);x.fill();}
 x.shadowBlur=0;for(let i=0;i<20;i++){x.strokeStyle='rgba(255,255,255,.25)';x.beginPath();x.moveTo(132+i*6,256);x.lineTo(132+i*6,130);x.stroke();}
 const t=new THREE.CanvasTexture(c);t.anisotropy=G.anis;return t;}
G.glowAtlas=(kind,spots)=>{G.petalAtlas(kind,spots);return atlasCache[kind+(spots?'s':'')+'g'];};
// leaf textures: lanceolate (cut), strap (long, parallel veins), clump (far foliage billboard)
G.makeLeafTex=function(type){const [c,x]=cv(128,256),W=128,Hh=256;
 const hw=type==='strap'?(v=>(.62+.38*Math.min(1,v*4))*(v>.8?Math.pow(Math.max(0,(1-v)/.2),.7):1)*.46):(v=>(.43*Math.pow(Math.sin(PI*Math.pow(v,.72)),.9)+(.01*(((v*26)%1)<.5?1:-1)))*(v>.02?1:0)+.0);
 const X=v=>Hh*(1-v);
 x.save();x.beginPath();for(let i=0;i<=50;i++){const v=i/50;x.lineTo(W/2-hw(v)*W,X(v));}for(let i=50;i>=0;i--){const v=i/50;x.lineTo(W/2+hw(v)*W,X(v));}x.closePath();x.clip();
 let g=x.createLinearGradient(0,0,W,0);g.addColorStop(0,'#7d7d7d');g.addColorStop(.5,'#eaeaea');g.addColorStop(1,'#7d7d7d');x.fillStyle=g;x.fillRect(0,0,W,Hh);
 g=x.createLinearGradient(0,Hh,0,0);g.addColorStop(0,'rgba(0,0,0,.3)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(255,255,200,.08)');x.fillStyle=g;x.fillRect(0,0,W,Hh);
 for(let i=0;i<700;i++){x.fillStyle=`rgba(${RND()<.5?'255,255,255':'0,0,0'},${.025+RND()*.05})`;x.fillRect(RND()*W,RND()*Hh,2+RND()*4,2+RND()*4);}
 if(type==='strap'){for(let i=-6;i<=6;i++){x.strokeStyle=`rgba(${i%2?'0,0,0':'255,255,255'},.09)`;x.lineWidth=1;x.beginPath();x.moveTo(W/2+i*3.5,Hh);x.lineTo(W/2+i*3.2,0);x.stroke();}}
 else{for(let k=1;k<=11;k++){const v=k/12.5;for(const s of[-1,1]){const w=hw(Math.min(v+.2,.96))*W*.92;x.beginPath();x.moveTo(W/2,X(v));x.quadraticCurveTo(W/2+s*w*.5,X(v+.02),W/2+s*w,X(Math.min(v+.2,.97)));
   x.strokeStyle=`rgba(255,255,255,${.42-.025*k})`;x.lineWidth=1.4-.05*k;x.stroke();x.strokeStyle='rgba(0,0,0,.12)';x.lineWidth=1;x.beginPath();x.moveTo(W/2+s,X(v));x.quadraticCurveTo(W/2+s*w*.5+s,X(v+.02),W/2+s*w+s,X(Math.min(v+.2,.97)));x.stroke();}}
  x.strokeStyle='#fff';x.lineWidth=3.5;x.beginPath();x.moveTo(W/2,Hh);x.lineTo(W/2,Hh*.04);x.stroke();}
 x.restore();
 x.strokeStyle='rgba(30,30,30,.45)';x.lineWidth=1.1;x.beginPath();for(let i=0;i<=50;i++){const v=i/50;x.lineTo(W/2-hw(v)*W,X(v));}x.stroke();x.beginPath();for(let i=0;i<=50;i++){const v=i/50;x.lineTo(W/2+hw(v)*W,X(v));}x.stroke();
 return toTex(c);};
G.leafTex=G.makeLeafTex('lance');G.strapTex=G.makeLeafTex('strap');
G.leafTexFull=(()=>{const [c,x]=cv(64,64);x.fillStyle='#cfcfcf';x.fillRect(0,0,64,64);for(let i=0;i<300;i++){x.fillStyle=`rgba(${RND()<.5?'255,255,255':'0,0,0'},.06)`;x.fillRect(RND()*64,RND()*64,3,3);}return toTex(c);})();
G.whiteTex=(()=>{const [c,x]=cv(4,4);x.fillStyle='#fff';x.fillRect(0,0,4,4);return toTex(c);})();
// far foliage clump: a tuft of leaves seen from any side (grey, tinted per instance)
G.clumpTex=(()=>{const [c,x]=cv(128,128);for(let i=0;i<26;i++){const a=-PI/2+(RND()-.5)*2.2,L=40+RND()*50,w=6+RND()*7,bx=64+(RND()-.5)*30;
  x.save();x.translate(bx,128);x.rotate(a+PI/2);const l=150+Math.floor(RND()*90);x.fillStyle=`rgb(${l},${l},${l})`;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(w,-L*.5,0,-L);x.quadraticCurveTo(-w,-L*.5,0,0);x.fill();
  x.strokeStyle='rgba(0,0,0,.18)';x.beginPath();x.moveTo(0,0);x.lineTo(0,-L*.9);x.stroke();x.restore();}return toTex(c);})();

// ---------- geometry builder
const B={p:[],c:[],a:[],u:[],i:[],mat:new THREE.Matrix4(),lo:false},V=new THREE.Vector3();
function vert(x,y,z,r,g,b,part,u,v){const n=B.p.length/3;V.set(x,y,z).applyMatrix4(B.mat);B.p.push(V.x,V.y,V.z);B.c.push(r,g,b);B.a.push(part);B.u.push(u,v);return n;}
const UA=(u,v)=>[Math.min(.497,Math.max(.003,u*.5)),v];                       // petal region
const UB=(a,r)=>[.75+Math.cos(a)*r*.234,.75+Math.sin(a)*r*.234];               // disc region
const UC=(u,v)=>[.5+.01+u*.48,.01+v*.48];                                      // tube region
function petal(o){let {ang,tilt,curl,L,W,r0=0,y0=0,cup=.3,sh=[.75,1],base=[1,.97,.82],wave=.05,kind='round',twist=0,roll=.12,fixed=null}=o;
 cup*=1.35;sh=[Math.max(sh[0],.8),sh[1]];tilt+=(RND()-.5)*.12;curl+=(RND()-.5)*.15;
 const NR=B.xlo?1:B.lo?(B.mid?1:2):(B.mid?4:6),NC=B.xlo?2:B.lo?3:(B.mid?3:5),ca=Math.cos(ang),sa=Math.sin(ang),st=B.p.length/3,hw=OUT[kind];let r=r0,y=y0;
 const env=v=>Math.max(hw(kind==='ray'||kind==='notch'?Math.min(v,.86):v),.16)*1.06+.03;
 for(let k=0;k<=NR;k++){const v=k/NR;
  if(k>0){const ph=tilt+curl*(v-1/(2*NR));r+=Math.sin(ph)*L/NR;y+=Math.cos(ph)*L/NR;}
  const w=W*.5*env(v),s=sh[0]+(sh[1]-sh[0])*Math.min(1,v*1.4),bm=Math.min(1,v*2.2);
  for(let j=0;j<NC;j++){const u=j/(NC-1)*2-1,x=u*w,e=u*u,tw=twist*v*u*w;
   const ed=Math.max(0,Math.abs(u)-.55)/.45,yy=y+cup*e*w*(1-.35*v)-roll*ed*ed*w*v+Math.sin(v*7+ang*5)*wave*L*e+tw,rr=r+Math.sin(v*5+ang*3)*wave*L*.35*e;
   const [tu,tv]=UA(.5+.5*x/(W*.5),v);
   if(fixed)vert(rr*ca-x*sa,yy,rr*sa+x*ca,fixed[0]*s,fixed[1]*s,fixed[2]*s,0,tu,tv);
   else vert(rr*ca-x*sa,yy,rr*sa+x*ca,s*(base[0]+(1-base[0])*bm),s*(base[1]+(1-base[1])*bm),s*(base[2]+(1-base[2])*bm),1,tu,tv);}}
 for(let k=0;k<NR;k++)for(let j=0;j<NC-1;j++){const a=st+k*NC+j,b2=a+1,c=a+NC+1,d=a+NC;B.i.push(a,b2,c,a,c,d);}}
function disc(R,y,c,dome=0,n=12){n=B.xlo?5:B.lo?6:n;const st=B.p.length/3;vert(0,y+dome,0,c[0],c[1],c[2],0,...UB(0,0));
 const rings=B.lo?1:3;for(let q=1;q<=rings;q++){const rr=q/rings;for(let i=0;i<n;i++){const a=i/n*PI*2;vert(Math.cos(a)*R*rr,y+dome*(1-rr*rr),Math.sin(a)*R*rr,c[0],c[1],c[2],0,...UB(a,rr));}}
 for(let i=0;i<n;i++){const j=(i+1)%n;B.i.push(st,st+1+j,st+1+i);}
 if(rings>1)for(let i=0;i<n;i++){const j=(i+1)%n,a=st+1+i,b=st+1+j,c2=st+1+n+i,d=st+1+n+j;B.i.push(a,b,d,a,d,c2);}}
function cyl(r0,r1,h,y,c,n=8,tint=false){n=B.lo?4:n;const st=B.p.length/3;
 for(let k=0;k<=1;k++)for(let i=0;i<=n;i++){const a=i/n*PI*2,r=k?r1:r0,s=tint?.85+.15*k:1,col=tint?[s,s,s]:c;vert(Math.cos(a)*r,y+h*k,Math.sin(a)*r,col[0],col[1],col[2],tint?1:0,...UC(i/n,k));}
 for(let i=0;i<n;i++){const a=st+i,b=a+1,c2=st+n+1+i,d=c2+1;B.i.push(a,b,d,a,d,c2);}}
function stamens(n,R,L,y,c,tipc){if(B.lo)return;for(let i=0;i<n;i++){const a=i/n*PI*2+.3,ca=Math.cos(a),sa=Math.sin(a),st=B.p.length/3,ex=ca*(R+L*.5),ez=sa*(R+L*.5);
 vert(ca*R,y,sa*R,c[0],c[1],c[2],0,...UC(.5,.1));vert(ca*R-sa*.006,y,sa*R+ca*.006,c[0],c[1],c[2],0,...UC(.55,.1));vert(ex,y+L,ez,c[0],c[1],c[2],0,...UC(.5,.9));
 B.i.push(st,st+1,st+2);
 const s2=B.p.length/3,an=L*.09;vert(ex-sa*an,y+L,ez+ca*an,tipc[0],tipc[1],tipc[2],0,...UC(.3,.9));vert(ex+sa*an,y+L,ez-ca*an,tipc[0],tipc[1],tipc[2],0,...UC(.7,.9));vert(ex,y+L+an*1.6,ez,tipc[0],tipc[1],tipc[2],0,...UC(.5,1));vert(ex,y+L-an,ez,tipc[0],tipc[1],tipc[2],0,...UC(.5,.8));
 B.i.push(s2,s2+3,s2+2,s2,s2+2,s2+1,s2+1,s2+3,s2);}}
function floret(cx,cy,cz,s,a,tilt=0){const ca=Math.cos(a),sa=Math.sin(a),h=s*.55,st=B.p.length/3;
 const P=(u,v,tu,tv)=>{const sh=.8+.2*(v>0);vert(cx+(-sa)*u+ca*tilt*v*.5,cy+v,cz+ca*u+sa*tilt*v*.5,sh,sh,sh,1,...UA(tu,tv));};
 P(-h*.9,-h,0,0);P(h*.9,-h,1,0);P(h*.9,h,1,1);P(-h*.9,h,0,1);B.i.push(st,st+1,st+2,st,st+2,st+3);}
function bell(cx,cy,cz,dir,s,flare=1){const rs=[[.3,0],[.42,-.45],[.5*flare+.12,-.9],[.5*flare+.26,-1.02]],n=B.lo?4:8,st=B.p.length/3;
 const dx=Math.cos(dir),dz=Math.sin(dir);
 for(let k=0;k<rs.length;k++)for(let i=0;i<=n;i++){const a=i/n*PI*2,r=rs[k][0]*s,lean=-rs[k][1]*s*.35,sh=.62+.38*(-rs[k][1]);
  vert(cx+Math.cos(a)*r+dx*lean,cy+rs[k][1]*s,cz+Math.sin(a)*r+dz*lean,sh,sh,sh,1,...UC(i/n,k/(rs.length-1)));}
 for(let k=0;k<rs.length-1;k++)for(let i=0;i<n;i++){const a=st+k*(n+1)+i,b=a+1,c=a+n+1,d=c+1;B.i.push(a,b,d,a,d,c);}}

function calyx(S,n=5,y=0,len=.55,spread=1.9){if(B.lo)return;const g=[.16,.3,.08];if(!B.lo){cyl(S*.09,S*.16,S*.22,y-S*.2,g,7);}
 for(let i=0;i<n;i++)petal({kind:'point',ang:i/n*PI*2+.3,tilt:spread,curl:.4,L:S*len,W:S*.32,r0:S*.1,y0:y-S*.03,cup:.3,fixed:g,roll:0});}
const KIND={tulip:'round',rose:'round',peony:'frill',ranunculus:'round',poppy:'frill',hibiscus:'frill',sunflower:'ray',daisy:'ray',marigold:'frill',zinnia:'notch',cosmos:'notch',
 chrysanthemum:'ray',dahlia:'point',lotus:'point',luminara:'point',lily:'point',orchid:'spoon',iris:'spoon',daffodil:'point',jasmine:'round',anemone:'round',
 forgetmenot:'round',cornflower:'notch',protea:'point',hydrangea:'round',lavender:'round',lupine:'round',bluebonnet:'round',wisteria:'round',bluebell:'round',foxglove:'round',cherry:'notch'};
G.kindOf=f=>KIND[f.id]||({daisy:'ray',rose:'round',cup:'round',poppy:'frill',pom:'point',star:'point'}[f.shape])||'round';

function build(f,lo){B.lo=!!lo;B.xlo=lo===2;B.mid=f.petals>8;B.p=[];B.c=[];B.a=[];B.u=[];B.i=[];B.mat.identity();const S=f.size,id=f.id,sh=f.shape,K=G.kindOf(f);
 const skip=i=>B.xlo?(f.petals>=8&&i%3!==0):(B.lo&&f.petals>=12&&(i%2===1));
 if(sh==='cup'){calyx(S,3,S*.02,.3,1.2);for(let i=0;i<6;i++){const l=i%2;petal({kind:K,ang:i*PI/3+l*.5,tilt:.16-l*.08,curl:-.42,L:S*(2.2-l*.15),W:S*1.75,r0:S*.16-l*S*.04,cup:.75,sh:[.66,1],base:[.95,.95,.7],twist:.06});}
  if(!B.lo){const g=[.25,.35,.12];cyl(S*.18,S*.08,S*.5,S*.05,g,6);stamens(6,S*.12,S*.45,S*.1,[.9,.9,.6],[.25,.18,.1]);}}
 else if(sh==='rose'){calyx(S,5,-S*.25,.9,2.0);const n=f.petals;for(let i=0;i<n;i++){if(skip(i))continue;const u=i/n,lw=B.lo&&n>=12?1.35:1;
  petal({kind:K,ang:i*2.39996,tilt:.06+1.25*Math.pow(u,1.25),curl:-.75*(1-u)+.7*u,L:S*(.5+1.0*u),W:S*(.75+1.25*u)*lw,r0:S*.03*u,y0:-u*S*.38+S*.22*(1-u),cup:.45,sh:[.6+.2*u,.9+.1*u],base:[.92,.9,.85],twist:.15});}}
 else if(sh==='daisy'){const np=f.petals,R=S*.3;calyx(S,8,-S*.02,.45,1.75);
  for(let ring=0;ring<(f.big?2:1);ring++)for(let i=0;i<np;i++){if(skip(i))continue;const L=S*(1-ring*.12),r0=S*.26,W=Math.min(2*PI*(r0+L*.45)/np*1.35,S*.9)*(B.lo&&np>=12?1.5:1);
   petal({kind:K,ang:(i+ring*.5)/np*PI*2+(RND()-.5)*.08,tilt:1.32-ring*.2+(RND()-.5)*.15,curl:.28,L,W,r0,y0:-ring*.02,cup:.12,sh:[.78,1],base:[1,1,.9],wave:.04});}
  const cc=G.lin(f.center||0xffc400);disc(R,S*.02,[cc.r,cc.g,cc.b],S*(f.big?.16:.2),16);}
 else if(sh==='poppy'){calyx(S,2,S*.02,.25,1.0);for(let i=0;i<4;i++)petal({kind:K,ang:i*PI/2+.2,tilt:.62,curl:.7,L:S*1.4,W:S*1.9,r0:S*.05,cup:.6,sh:[.6,1],base:[.25,.2,.2],wave:.08});
  const cc=G.lin(f.center);disc(S*.2,S*.16,[cc.r,cc.g,cc.b],S*.16,10);stamens(16,S*.22,S*.24,S*.12,[.06,.06,.06],[.12,.1,.18]);}
 else if(sh==='trumpet'){
  if(id==='daffodil'){for(let i=0;i<6;i++)petal({kind:K,ang:i*PI/3,tilt:1.28,curl:.15,L:S*1.3,W:S*1.05,r0:S*.1,cup:.12,sh:[.8,1]});
   cyl(S*.28,S*.46,S*.72,S*.05,G.lin(0xffb020).toArray(),12);}
  else{for(let i=0;i<5;i++)petal({kind:K,ang:i*PI*2/5,tilt:.8,curl:.55,L:S*1.6,W:S*1.9,r0:S*.08,cup:.45,sh:[.7,1],base:[.5,.08,.15],wave:.07});
   disc(S*.2,S*.02,[.4,.02,.06],S*.06,10);cyl(S*.025,S*.02,S*1.5,S*.05,[1,.85,.3],5);stamens(6,S*.03,S*.14,S*1.42,[1,.75,.2],[1,.55,.08]);}}
 else if(sh==='star'){
  if(id==='lotus'||id==='luminara'){[[7,1.25,.1,1.05,0],[7,.85,.25,1.0,.45],[5,.35,.1,.85,.2]].forEach(([n,t,c,Lf,off],layer)=>{for(let i=0;i<n;i++)petal({kind:K,ang:i/n*PI*2+off,tilt:t,curl:-c,L:S*Lf*1.1,W:S*.72,r0:S*.1,y0:layer*S*.1,cup:.35,sh:[.72,1],base:[1,.95,.85]});});
   disc(S*.2,S*.25,G.lin(0xd8c040).toArray(),S*.05,10);stamens(18,S*.2,S*.12,S*.22,[1,.85,.4],[1,.8,.3]);}
  else if(id==='lily'){for(let i=0;i<6;i++)petal({kind:K,ang:i*PI/3,tilt:.95,curl:1.6,L:S*1.9,W:S*.85,r0:S*.05,cup:.25,sh:[.75,1],base:[.9,.85,.5],wave:.06});stamens(6,S*.05,S*1.1,S*.1,[.45,.5,.25],[.4,.12,.05]);}
  else if(id==='orchid'){[90,210,330].forEach(a=>petal({kind:K,ang:a*PI/180,tilt:1.15,curl:.25,L:S*1.4,W:S*1.1,r0:S*.1,cup:.15,sh:[.85,1]}));
   [30,150].forEach(a=>petal({kind:K,ang:a*PI/180,tilt:1.25,curl:.2,L:S*1.5,W:S*1.8,r0:S*.1,cup:.15,sh:[.85,1]}));
   petal({kind:'frill',ang:-PI/2,tilt:1.6,curl:.9,L:S*.9,W:S*.9,r0:S*.05,cup:.7,sh:[.7,1],base:[.95,.7,.3]});disc(S*.12,S*.06,[1,.95,.85],S*.05,8);}
  else if(id==='iris'){for(let i=0;i<3;i++)petal({kind:K,ang:i*PI*2/3,tilt:.3,curl:-.55,L:S*1.6,W:S*1.1,r0:S*.1,cup:.4,sh:[.75,1],wave:.08});
   for(let i=0;i<3;i++)petal({kind:K,ang:i*PI*2/3+PI/3,tilt:1.35,curl:1.05,L:S*1.7,W:S*1.2,r0:S*.1,cup:.25,sh:[.7,1],base:[1,.95,.6],wave:.08});}
  else{for(let i=0;i<5;i++)petal({kind:K,ang:i*PI*2/5,tilt:1.1,curl:.45,L:S*1.3,W:S*1.3,r0:S*.1,cup:.25,sh:[.8,1]});
   disc(S*.2,S*.02,[1,.9,.5],S*.1,8);stamens(8,S*.15,S*.2,S*.03,[1,.9,.5],[.9,.4,.3]);}}
 else if(sh==='pom'){calyx(S,8,S*.02,.5,1.9);const rings=B.xlo?2:B.lo?3:6,Rt=f.petals*(B.xlo?.2:B.lo?.3:.7);
  for(let j=0;j<rings;j++){const t=j/(rings-1),cnt=Math.max(5,Math.round(Rt/rings*(1.5-.9*t))),tilt=1.25-1.1*t,L=S*(.95-.5*t),r0=S*.1*(1-t)+S*.02;
   for(let i=0;i<cnt;i++)petal({kind:K,ang:(i+(j%2)*.5)/cnt*PI*2+(RND()-.5)*.1,tilt:tilt+(RND()-.5)*.1,curl:.22+t*.3,L,W:Math.min(2*PI*(r0+L*.5*Math.sin(tilt)+S*.1)/cnt*1.6,L*1.0),r0,y0:S*.35*t,cup:.3,sh:[.62,1],base:[.95,.9,.8]});}
  if(id==='protea'||id==='cornflower')disc(S*.12,S*.55,[.95,.88,.75],S*.2,8);}
 else if(sh==='cluster'){const n=B.xlo?Math.ceil(f.petals/7):B.lo?Math.ceil(f.petals/3):f.petals,Rd=S*.5,cc=[.9,.95,.7],fs=B.xlo?2.2:B.lo?1.6:1;
  for(let i=0;i<n;i++){const y=1-i/(n-1)*1.15,r=Math.sqrt(Math.max(0,1-y*y)),a=i*2.39996,nx=Math.cos(a)*r,nz=Math.sin(a)*r;
   const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(nx,y,nz));
   B.mat.compose(new THREE.Vector3(nx*Rd,S*.45+y*Rd,nz*Rd),q,new THREE.Vector3(fs,fs,fs));
   for(let k=0;k<4;k++){const a2=k*PI/2+i,L=S*.32,ca=Math.cos(a2),sa=Math.sin(a2),hw=L*.48,st=B.p.length/3;
    const P=(rr,ww,yy,tu,tv)=>vert(ca*rr-sa*ww,yy,sa*rr+ca*ww,.9+.1*tv,.9+.1*tv,.9+.1*tv,1,...UA(tu,tv));
    P(0,-hw*.3,0,.2,0);P(0,hw*.3,0,.8,0);P(L,hw,L*.15,1,1);P(L,-hw,L*.15,0,1);B.i.push(st,st+1,st+2,st,st+2,st+3);}
   if(!B.lo){const st=B.p.length/3;vert(0,.012,0,...cc,0,...UC(.5,.5));vert(S*.04,.012,0,...cc,0,...UC(.6,.5));vert(0,.012,S*.04,...cc,0,...UC(.5,.6));B.i.push(st,st+1,st+2);}}
  B.mat.identity();}
 else if(sh==='spike'){const len=S*(id==='wisteria'?9:id==='lupine'?8:7),n=Math.round((id==='wisteria'?26:20)*(B.xlo?.3:B.lo?.5:1));
  for(let i=0;i<n;i++){const t=i/(n-1);for(let k=0;k<(B.xlo?1:B.lo?2:3);k++){const a=i*2.4+k*PI*2/3,
   ra=(id==='wisteria'?S*(1-.75*t):S*(1-t*.75)),y=id==='wisteria'?-t*len:-len*(1-t);
   floret(Math.cos(a)*ra*.9,y,Math.sin(a)*ra*.9,S*(.9-.35*t)*(B.xlo?1.8:B.lo?1.3:1),a,1);}}}
 else if(sh==='bell'){
  if(id==='foxglove'){const len=S*9,n=B.lo?6:11;for(let i=0;i<n;i++){const t=i/(n-1),a=i*2.4;bell(Math.cos(a)*S*.35,-len*(1-t),Math.sin(a)*S*.35,a,S*(1.5-.7*t),1.2);}}
  else{for(let i=0;i<(B.lo?4:7);i++){const t=i/6;bell(S*(.5+2.4*t),-S*(1.0+2.6*t*t)+S*.2,0,0,S*(1.5-.4*t),1.3);}}}
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(B.c,3));
 g.setAttribute('aPart',new THREE.Float32BufferAttribute(B.a,1));g.setAttribute('uv',new THREE.Float32BufferAttribute(B.u,2));g.setIndex(B.i);g.computeVertexNormals();
 if(B.xlo)g.scale(1.6,1.6,1.6);   // far impostor: slightly larger so colour reads from a distance
 g.computeBoundingSphere();return g;}
G.buildFlower=build;

// ---------- plant material: PBR + wind + backlit translucency + glow/rim
// o: {mode:0 rigid head | 1 bending (stems, grass, leaves) | 2 tree (height TH), part, map, alphaTest, rough, trans, glow, rim, th, flutter}
G.plantMat=function(o){
 const m=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,vertexColors:!!o.part,roughness:o.rough!=null?o.rough:.55,metalness:0,map:o.map||null,alphaTest:o.map&&o.alphaTest!==0?(o.alphaTest||.5):0});
 if(o.map&&o.alphaTest!==0)m.alphaToCoverage=true;
 if(o.card)m.extensions={derivatives:true};
 if(o.bump){m.bumpMap=o.bump;m.bumpScale=o.bumpScale||.02;}
 if(o.env!=null)m.envMapIntensity=o.env;else if(o.mode===1||o.card)m.envMapIntensity=.35;
 m.defines={MODE:o.mode|0,TRANS:(o.trans!=null?o.trans:.7).toFixed(3),TH:(o.th||1).toFixed(3),FLUT:(o.flutter||0).toFixed(3),RIMD:(o.rim!=null?o.rim:.18).toFixed(3),SAT:(o.sat||(o.glow?1.8:o.mode===1||o.card?1.4:1)).toFixed(3)};
 if(o.part)m.defines.HAS_PART=1;if(o.card)m.defines.CARD=1;if(o.ng||o.glow)m.defines.NG=1;if(o.glowMap)m.defines.GMAP=1;m.defines.NGK=(o.ngk||1).toFixed(3);if(o.glow)m.defines.GLOW=1;if(o.noInstColor)m.defines.NOIC=1;
 m.onBeforeCompile=sh=>{sh.uniforms.uTime=G.U.uTime;sh.uniforms.uWind=G.U.uWind;sh.uniforms.uNight=G.U.uNight;sh.uniforms.uSunV=G.U.uSunV;sh.uniforms.uSunC=G.U.uSunC;if(o.glowMap)sh.uniforms.uGlowMap={value:o.glowMap};
  sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>
   uniform float uTime,uWind;attribute float aSway;
   #ifdef HAS_PART
   attribute float aPart;
   #endif
   #ifdef GLOW
   attribute float aGlow;varying float vGlow;
   #endif
   vec2 windAt(vec2 p){float t=uTime;float a=sin(p.x*.11+p.y*.07+t*1.1)+.5*sin(p.x*.31-p.y*.23+t*2.3);
    float b=cos(p.y*.13+t*.9)+.4*sin(p.x*.4+t*3.1);float g=.5+.5*sin(t*.35+p.x*.04+p.y*.05);
    return vec2(.7+a*.5,.25+b*.3)*uWind*(.6+g);}`)
  .replace('#include <color_vertex>',`
   #if defined(USE_COLOR)||defined(USE_INSTANCING_COLOR)
   vColor=vec3(1.);
   #endif
   #ifdef HAS_PART
    vColor=color*mix(vec3(1.),instanceColor,aPart);
   #elif defined(USE_INSTANCING_COLOR)
    vColor=instanceColor;
   #endif
   #if MODE==1 && defined(USE_INSTANCING_COLOR)
    vColor*=mix(vec3(.42,.42,.34),vec3(1.06,1.05,.92),smoothstep(0.,1.,position.y));
   #endif
   #ifdef GLOW
    vGlow=aGlow;
   #endif`)
  .replace('#include <project_vertex>',`
   vec4 mvPosition=instanceMatrix*vec4(transformed,1.);
   float fb=1.;
   #if MODE==1
    fb=position.y*position.y;
   #elif MODE==2
    fb=clamp(position.y/TH,0.,1.);fb*=fb;
   #endif
   vec2 wd=windAt(instanceMatrix[3].xz);
   mvPosition.xz+=wd*aSway*fb*.18;
   #if MODE==2
    float ph=dot(mvPosition.xyz,vec3(2.3,1.7,2.9));
    mvPosition.xyz+=vec3(sin(uTime*3.1+ph),sin(uTime*2.6+ph*1.3)*.6,cos(uTime*3.4+ph*.7))*FLUT*fb*(.4+uWind*.6);
   #endif
   mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
   uniform float uNight;uniform vec3 uSunV,uSunC;
   #ifdef GLOW
   varying float vGlow;
   #endif
   #ifdef GMAP
   uniform sampler2D uGlowMap;
   #endif`)
  .replace('#include <map_fragment>',`#include <map_fragment>
   #ifdef CARD
   {vec3 fn=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));float lod=log2(max(max(length(dFdx(vUv*256.)),length(dFdy(vUv*256.))),1.));
    diffuseColor.a*=(1.+lod*.45)*mix(1.,smoothstep(.12,.42,abs(dot(fn,normalize(vViewPosition)))),smoothstep(3.,1.,lod));}
   #endif`)
  .replace('#include <color_fragment>',`#include <color_fragment>
   {float lu=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));diffuseColor.rgb=max(mix(vec3(lu),diffuseColor.rgb,SAT),0.);
   #ifdef GLOW
    if(!gl_FrontFacing)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(lu)*1.1,.18);
   #endif
   }`)
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   #ifdef GLOW
   totalEmissiveRadiance+=diffuseColor.rgb*.05;
   #endif
   {vec3 Vd=normalize(vViewPosition);float bk=max(0.,-dot(normal,uSunV));float fw=pow(max(0.,dot(-Vd,uSunV)),2.5);
    totalEmissiveRadiance+=diffuseColor.rgb*uSunC*bk*TRANS*(.35+1.1*fw);
   #ifdef NG
    float gv=0.;
    #ifdef GLOW
    gv=vGlow;
    #endif
    float sN=uNight*NGK+gv*1.4;
    float rim=pow(1.-abs(dot(normal,Vd)),2.2);
    float ge=.35;
    #ifdef GMAP
    ge=texture2D(uGlowMap,vUv).r;
    #endif
    vec3 hc=diffuseColor.rgb/max(max(diffuseColor.r,diffuseColor.g),max(diffuseColor.b,.001));vec3 hot=hc*hc*.85;
    totalEmissiveRadiance+=diffuseColor.rgb*sN*.06;
    totalEmissiveRadiance+=hot*ge*ge*sN*.5;
    totalEmissiveRadiance+=hot*rim*(RIMD*.6+sN*.16);
   #endif
   }`);};
 m.customProgramCacheKey=()=>JSON.stringify(m.defines);
 return m;};
G.depthMat=map=>new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map,alphaTest:.5});
G.bendMat=(mode,hasPart,extra)=>G.plantMat(Object.assign({mode,part:hasPart,glow:hasPart},extra||{}));
})();
