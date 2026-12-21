// CORE: renderer, physically based lighting, sky, terrain, pond (reflective), cliff + waterfall, LOD chunks
const G = window.G = {};const PI=Math.PI,PI2=Math.PI*2;
G.U = { uFogR:{value:new THREE.Vector2(45,240)}, uFall:{value:new THREE.Vector4(0,-21,6,-19)}, uTime:{value:0}, uWind:{value:1}, uNight:{value:0}, uSunV:{value:new THREE.Vector3(0,1,0)}, uSunC:{value:new THREE.Color(1,1,1)} };
G.MOBILE = matchMedia('(pointer:coarse)').matches;
G.POND = {x:0, z:-12, r:8.2}; G.WL = -0.5;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
G.sstep=sstep; G.clamp=clamp;
let _s=1337; G.rnd=()=>{_s=(_s*16807)%2147483647;return (_s-1)/2147483646;};
const R=G.rnd;
const hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);};
const vnoise=(x,y)=>{const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;const u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
 return hash(ix,iy)*(1-u)*(1-v)+hash(ix+1,iy)*u*(1-v)+hash(ix,iy+1)*(1-u)*v+hash(ix+1,iy+1)*u*v;};
const fbm=(x,y)=>{let a=.5,s=0;for(let i=0;i<4;i++){s+=a*vnoise(x,y);x*=2.03;y*=2.03;a*=.5;}return s;};
G.fbm=fbm;G.vnoise=vnoise;G.hash=hash;
G.lin=hex=>new THREE.Color(hex).convertSRGBToLinear();

// ---------- terrain height
G.Hraw=(x,z)=>{
 let h=(fbm(x*.045,z*.045)-.5)*1.0+(fbm(x*.17+9,z*.17)-.5)*.16+.35;
 // pond basin
 const d=Math.hypot(x-G.POND.x,(z-G.POND.z)*1.05);
 const k=sstep(G.POND.r+3,G.POND.r-1.5,d);h=h*(1-k)+(-1.35-.5*sstep(G.POND.r-1,0,d))*k;
 // rocky cliff / hill behind the pond, with a recessed alcove for the waterfall
 const ax=Math.abs(x),al=1-sstep(1.2,4.5,ax),zs=-19.6-al*1.4,ze=-23.6-al*2.6;
 const wing=1-sstep(18,30,ax),back=sstep(zs,ze,z)*wing;
 let top=6.8+(fbm(x*.08+3,z*.08)-.5)*2.2;
 top-=al*.75*sstep(ze-1,ze-7,z)*0; // stream channel cut later
 const band=back*(1-back)*4;
 const rid=1-Math.abs(vnoise(x*.42+11,z*.42+5)*2-1),rid2=1-Math.abs(vnoise(x*1.1,z*1.1+3)*2-1);
 h+=back*top+band*((rid-.5)*1.9+(rid2-.5)*.6);
 // plunge pool under the waterfall
 {const d2=Math.hypot(x*.9,(z+23.2)*1.25),k2=sstep(4.2,1.6,d2);h=h*(1-k2)+(-1.5)*k2;}
 // stream channel on top leading to the waterfall lip
 // outer berm (garden enclosure, tree line sits on it)
 const ex=Math.max(Math.abs(x)-38,z-40,0);h+=Math.min(ex*ex*.012,4)+(ex>0?(fbm(x*.1,z*.1)-.5)*ex*.06:0);
 return h;};
// stream on the cliff top: spring pool -> channel -> waterfall lip
G.STREAM={pz:-32.6,pr:2.3,z1:-25.3};
G.streamMask=(x,z)=>{const S=G.STREAM;const dp=Math.hypot(x*.95,(z-S.pz)*1.1);const pool=1-sstep(S.pr-.7,S.pr+.15,dp);
 const wx=Math.abs(x-Math.sin(z*.9)*.18),hw=.75+.15*Math.sin(z*1.7);const chan=(1-sstep(hw-.35,hw+.12,wx))*sstep(S.pz,S.pz+1.2,z)*(1-sstep(S.z1,S.z1+.4,z));
 return Math.max(pool,chan);};
G.STREAM.W=(()=>{let m=1e9;for(let z=-34.5;z<=-26.4;z+=.1)m=Math.min(m,G.Hraw(0,z),G.Hraw(1.1,z),G.Hraw(-1.1,z));return m-.12;})();
G.H=(x,z)=>{let h=G.Hraw(x,z);if(z<-23&&z>-36&&Math.abs(x)<4){const m=G.streamMask(x,z);if(m>0){const bed=G.STREAM.W-.32-.25*m;h=Math.min(h,h*(1-m)+bed*m);}}return h;};
// paths: entrance, ring around the pond, cross walk
G.PATHS=[[[0,52],[1.5,40],[-1.5,28],[1.2,17],[0,8]],
 Array.from({length:17},(_,i)=>{const a=(-28+i*14.75)*Math.PI/180;return[G.POND.x+Math.cos(a)*(G.POND.r+3.4),G.POND.z+Math.sin(a)*(G.POND.r+3.6)];}),
 [[-46,22],[-30,19.5],[-16,21.5],[-4,19],[4,19],[16,21],[30,19],[46,21.5]]];
G.pathDist=(x,z)=>{let m=1e9;for(const P of G.PATHS)for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[c,d]=P[i+1];
 const dx=c-a,dz=d-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);m=Math.min(m,Math.hypot(x-(a+t*dx),z-(b+t*dz)));}return m;};
G.PATHW=.95;
// height grid matching the terrain mesh (fast lookups for placement)
G.TS=150;G.TN=G.MOBILE?220:320;
G.HG=(()=>{const N=G.TN,a=new Float32Array((N+1)*(N+1));for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)a[j*(N+1)+i]=G.H(-G.TS/2+i*G.TS/N,-G.TS/2+j*G.TS/N);return a;})();
G.Hg=(x,z)=>{const N=G.TN,fx=clamp((x+G.TS/2)/G.TS*N,0,N-1e-4),fz=clamp((z+G.TS/2)/G.TS*N,0,N-1e-4),i=fx|0,j=fz|0,u=fx-i,v=fz-j,a=G.HG,w=N+1;
 return (a[j*w+i]*(1-u)+a[j*w+i+1]*u)*(1-v)+(a[(j+1)*w+i]*(1-u)+a[(j+1)*w+i+1]*u)*v;};
G.inPond=(x,z,pad=0)=>Math.hypot(x-G.POND.x,(z-G.POND.z)*1.05)<G.POND.r+pad||G.Hg(x,z)<G.WL+.05;
G.isCliff=(x,z)=>{const e=.5,hx=G.Hg(x+e,z)-G.Hg(x-e,z),hz=G.Hg(x,z+e)-G.Hg(x,z-e);return Math.hypot(hx,hz)/(2*e)>.65;};

// ---------- renderer / scene / camera
G.renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
G.RES_STEPS=[['auto','Auto'],['high','High'],['max','Max']];G.RES='high';try{const s=localStorage.getItem('res');if(s&&G.RES_STEPS.some(r=>r[0]===s))G.RES=s;}catch(_){}
G.prFor=m=>m==='max'?Math.min(devicePixelRatio,2):Math.min(devicePixelRatio,G.MOBILE?1.5:1.75);
G.PR_MAX=G.prFor(G.RES);G.renderer.setPixelRatio(G.PR_MAX);
G.renderer.setSize(innerWidth,innerHeight);
G.renderer.outputEncoding=THREE.sRGBEncoding;
G.renderer.toneMapping=THREE.ACESFilmicToneMapping;G.renderer.toneMappingExposure=.9;
G.renderer.physicallyCorrectLights=false;
G.renderer.shadowMap.enabled=true;G.renderer.shadowMap.type=THREE.PCFShadowMap;G.renderer.shadowMap.autoUpdate=false;
document.getElementById('app').appendChild(G.renderer.domElement);
G.scene=new THREE.Scene();
G.FOG_DAY=new THREE.Color(0xb8d2ea);G.FOG_NIGHT=new THREE.Color(0x0b1222);
G.scene.fog=new THREE.Fog(G.FOG_DAY.clone(),45,240);
G.camera=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.08,900);G.camera.rotation.order='YXZ';
addEventListener('resize',()=>{G.camera.aspect=innerWidth/innerHeight;G.camera.updateProjectionMatrix();G.renderer.setSize(innerWidth,innerHeight);});
G.anis=Math.min(8,G.renderer.capabilities.getMaxAnisotropy());

// ---------- sky (atmospheric scattering) + night dome + image based lighting
G.sunDir=new THREE.Vector3(.74,.46,-.49).normalize();
const sky=new THREE.Sky();sky.scale.setScalar(420);sky.renderOrder=-3;sky.material.depthWrite=false;
{const u=sky.material.uniforms;u.turbidity.value=2.4;u.rayleigh.value=2.1;u.mieCoefficient.value=.003;u.mieDirectionalG.value=.86;u.sunPosition.value.copy(G.sunDir);u.uExp.value=.72;}
G.scene.add(sky);G.sky=sky;
const nightMat=fixed=>new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,transparent:!fixed,fog:false,
 uniforms:{uNight:fixed?{value:1}:G.U.uNight,moon:{value:G.sunDir}},
 vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 vP;uniform float uNight;uniform vec3 moon;void main(){vec3 d=normalize(vP);float h=clamp(d.y,0.,1.);
  vec3 c=mix(vec3(.05,.075,.14),vec3(.008,.016,.05),pow(h,.45));
  vec3 dd=floor(d*240.);float s=fract(sin(dot(dd,vec3(12.9,78.2,37.7)))*43758.5);c+=vec3(.85,.9,1.)*step(.9972,s)*(.25+.75*fract(s*91.))*smoothstep(.03,.35,d.y);
  float m=dot(d,moon);c+=vec3(.95,.96,.9)*smoothstep(.99955,.9997,m)+vec3(.3,.4,.7)*(pow(max(m,0.),60.)*.25+pow(max(m,0.),600.)*.6);
  c=mix(c,vec3(.035,.055,.1),smoothstep(.06,-.1,d.y));gl_FragColor=vec4(c,uNight);
  ${fixed?'gl_FragColor.rgb*=2.2;\n#include <encodings_fragment>':''}
  }`});
const nightDome=new THREE.Mesh(new THREE.SphereGeometry(200,48,24),nightMat(false));nightDome.renderOrder=-2;nightDome.frustumCulled=false;G.scene.add(nightDome);
// horizon haze: blends the sky into the fog colour when the render distance is short (Minecraft-style)
G.haze=new THREE.Mesh(new THREE.SphereGeometry(180,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:true,transparent:true,fog:false,
 uniforms:{uC:{value:new THREE.Color()},uK:{value:0}},
 vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 vP;uniform vec3 uC;uniform float uK;void main(){float y=normalize(vP).y;gl_FragColor=vec4(uC,uK*(1.-smoothstep(-.02,.06+.4*uK,y)));}'}));
G.haze.renderOrder=-1;G.haze.frustumCulled=false;G.scene.add(G.haze);
const pmrem=new THREE.PMREMGenerator(G.renderer);
G.envDay=(()=>{const s=new THREE.Scene(),sk=new THREE.Sky();sk.scale.setScalar(420);sk.material.uniforms=sky.material.uniforms;s.add(sk);
 // warm ground bounce so plants are lit from below by grass, not by sky
 const gnd=new THREE.Mesh(new THREE.CircleGeometry(300,32),new THREE.MeshBasicMaterial({color:0x3c4a22}));gnd.rotation.x=-Math.PI/2;gnd.position.y=-3;s.add(gnd);
 return pmrem.fromScene(s,.04,.1,1000).texture;})();
G.envNight=(()=>{const s=new THREE.Scene();s.add(new THREE.Mesh(new THREE.SphereGeometry(200,32,16),nightMat(true)));
 const gnd=new THREE.Mesh(new THREE.CircleGeometry(300,32),new THREE.MeshBasicMaterial({color:0x05080a}));gnd.rotation.x=-Math.PI/2;gnd.position.y=-3;s.add(gnd);
 return pmrem.fromScene(s,.04,.1,1000).texture;})();
G.scene.environment=G.envDay;

const hemi=new THREE.HemisphereLight(0xcfe0ff,0x4b5a2c,.28);G.scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffeccc,2.6);sun.position.copy(G.sunDir).multiplyScalar(90);sun.target.position.set(0,0,4);G.scene.add(sun,sun.target);
sun.castShadow=true;{const s=sun.shadow,c=s.camera,E=52;c.left=-E;c.right=E;c.top=E;c.bottom=-E;c.near=10;c.far=230;s.mapSize.set(G.MOBILE?2048:4096,G.MOBILE?2048:4096);s.bias=-.00025;s.normalBias=.025;s.radius=2.5;}
G.sun=sun;G.hemi=hemi;
G.refreshShadows=()=>{G._shadowPending=2;};
G.night={target:0};
G.RD_STEPS=[[24,'Tiny'],[40,'Short'],[70,'Normal'],[120,'Far'],[240,'Extreme']];
try{const s=localStorage.getItem('rd');if(s!==null&&G.RD_STEPS[+s])G.RD=G.RD_STEPS[+s][0];}catch(_){}G.RD=G.RD||120;
const cA=new THREE.Color(),cB=new THREE.Color();
G.updateNight=dt=>{const u=G.U.uNight,k=G.night.target;
 if(u.value!==k){u.value+=Math.sign(k-u.value)*Math.min(Math.abs(k-u.value),dt*.8);}
 const n=u.value;
 hemi.color.lerpColors(cA.set(0xcfe0ff),cB.set(0x5d72b8),n);hemi.groundColor.lerpColors(cA.set(0x4b5a2c),cB.set(0x0d1420),n);hemi.intensity=.28+(.22-.28)*n;
 sun.color.lerpColors(cA.set(0xffeccc),cB.set(0x9db4ff),n);sun.intensity=2.6+(.42-2.6)*n;
 G.scene.fog.color.lerpColors(G.FOG_DAY,G.FOG_NIGHT,n);{const RD=G.RD||120,f=Math.min(RD,240-80*n);G.scene.fog.far=f;G.scene.fog.near=RD>=240?75-35*n:f*(RD>=70?.8:.45);G.U.uFogR.value.set(G.scene.fog.near,G.scene.fog.far);}
 {const h=G.haze;h.position.copy(G.camera.position);h.material.uniforms.uC.value.copy(G.scene.fog.color);h.material.uniforms.uK.value=Math.min(1,Math.max(0,(100-Math.min(G.RD||120,240-80*n))/76));h.visible=h.material.uniforms.uK.value>0;}
 const want=n>.5?G.envNight:G.envDay;if(G.scene.environment!==want)G.scene.environment=want;
 sky.visible=n<.999;G.renderer.toneMappingExposure=.9+.15*n;
 G.U.uSunC.value.copy(sun.color).multiplyScalar(sun.intensity*.16);
 if(G.water){const wu=G.water.material.uniforms;wu.sunColor.value.copy(sun.color).multiplyScalar(1-.85*n);}
 if(G.fireflies)G.fireflies.visible=n>.02;};

// ---------- shared GLSL: noise + rock shading
G.NOISE_GLSL=`
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float rockH(vec3 p){float a=n3(p*.55)*.5+n3(p*1.6)*.28+n3(p*4.3)*.14+n3(p*11.)*.06+n3(p*27.)*.025;
 vec3 q=p+vec3(n3(p*.35),n3(p*.35+3.),n3(p*.35+7.))*3.;float cr=pow(1.-abs(n3(q*.7+7.)*2.-1.),24.);return a-cr*.12+n3(p*19.)*.04+n3(p*45.)*.02;}
vec3 rockC(vec3 p,vec3 n,float h){vec3 c=mix(vec3(.045,.042,.038),vec3(.2,.185,.16),smoothstep(.1,.9,h));
 c*=mix(vec3(.92,.95,1.),vec3(1.08,1.,.86),n3(p*.22));
 c=mix(c,vec3(.22,.23,.18),smoothstep(.78,.86,n3(p*6.+1.))*.4);
 float moss=smoothstep(.35,.85,n.y+(n3(p*1.2)-.5)*.9+(h-.5)*.4);
 c=mix(c,vec3(.075,.12,.035)*(.7+.6*n3(p*9.)),moss*.92);return c;}
vec3 bumpN(vec3 p,vec3 n,float h){vec3 dpx=dFdx(p),dpy=dFdy(p);float dhx=dFdx(h),dhy=dFdy(h);
 vec3 r1=cross(dpy,n),r2=cross(n,dpx);float det=dot(dpx,r1);vec3 g=sign(det)*(dhx*r1+dhy*r2);return normalize(abs(det)*n-g);}
`;

// ---------- textures
const TL=new THREE.TextureLoader();
G.tex=(url,srgb,rep)=>{const t=TL.load(url);if(srgb)t.encoding=THREE.sRGBEncoding;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;}t.anisotropy=G.anis;return t;};
G.grassTex=G.tex('grass.jpg',true,true);
G.carpet=(()=>{const N=G.MOBILE?1024:2048,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');x.clearRect(0,0,N,N);
 const t=new THREE.CanvasTexture(c);t.anisotropy=G.anis;return{c,x,t,W:80};})();

// ---------- terrain
(()=>{const S=G.TS,N=G.TN,g=new THREE.PlaneGeometry(S,S,N,N);g.rotateX(-Math.PI/2);
 const p=g.attributes.position,ap=new Float32Array(p.count);
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,G.Hg(x,z));const pd=G.pathDist(x,z);ap[i]=1-sstep(G.PATHW*.75,G.PATHW*1.25,pd);}
 g.setAttribute('aPath',new THREE.BufferAttribute(ap,1));g.computeVertexNormals();
 const m=new THREE.MeshStandardMaterial({map:G.grassTex,roughness:1,metalness:0});m.extensions={derivatives:true};
 m.onBeforeCompile=sh=>{sh.uniforms.uCarpet={value:G.carpet.t};sh.uniforms.uFall=G.U.uFall;sh.uniforms.uTime=G.U.uTime;sh.uniforms.uWL={value:G.WL};sh.uniforms.uNight=G.U.uNight;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aPath;varying float vPath;varying vec3 vWP;varying vec3 vWN;')
   .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix)*objectNormal);vPath=aPath;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uCarpet;uniform float uWL;uniform vec4 uFall;uniform float uTime;varying float vPath;varying vec3 vWP;varying vec3 vWN;float gRock;float gWet;float gH;'+G.NOISE_GLSL)
   .replace('#include <map_fragment>',`
    vec2 gp=vWP.xz;
    vec3 g1=mapTexelToLinear(texture2D(map,gp/2.6)).rgb,g2=mapTexelToLinear(texture2D(map,gp/9.3+.37)).rgb;
    vec3 col=mix(g1,g2,.4)*vec3(.46,.7,.3);
    float mac=n2(gp*.05)*.6+n2(gp*.17)*.4;col*=mix(vec3(.78,.84,.62),vec3(1.12,1.1,.92),mac);
    col=mix(col,col*vec3(1.25,1.12,.7),smoothstep(.62,.8,n2(gp*.11+4.))*.5);
    gH=dot(g1,vec3(.3,.6,.1))*.06;
    // flower beds: soil + fallen petals + foliage colour painted per flower
    vec2 cu=(gp+40.)/80.;vec4 cp=texture2D(uCarpet,vec2(cu.x,1.-cu.y));float inC=step(0.,cu.x)*step(cu.x,1.)*step(0.,cu.y)*step(cu.y,1.);
    vec3 soil=vec3(.075,.05,.035)*(.75+.5*n2(gp*7.))*(.85+.3*n2(gp*31.));
    vec3 cc=pow(cp.rgb,vec3(2.2));float far=smoothstep(7.,24.,length(vViewPosition));
    vec3 litter=mix(soil,vec3(.035,.06,.018)*(.7+.6*n2(gp*13.)),smoothstep(.45,.7,n2(gp*4.+2.))*.7);
    col=mix(col,mix(litter,cc,far*smoothstep(.0,.25,dot(cc,vec3(.33)))),cp.a*inC);
    gH+=cp.a*inC*n2(gp*40.)*.012;
    // gravel path
    float pm=smoothstep(.3,.7,vPath+(n2(gp*2.5)-.5)*.35);
    float pb=n2(gp*13.),pc=n2(gp*31.+7.),pe=n2(gp*70.);
    vec3 grav=mix(vec3(.05,.042,.032),vec3(.2,.175,.14),pb*.55+pc*.3+pe*.15);grav*=.8+.35*step(.62,pc)*step(.5,pe);
    grav=mix(grav,vec3(.045,.038,.028),smoothstep(.55,.95,1.-vPath)*.7);
    col=mix(col,grav,pm);gH=mix(gH,(pb*.5+pc*.35+pe*.15)*.035,pm);
    // rock on steep slopes
    gRock=smoothstep(.36,.52,1.-vWN.y+(n2(gp*.7)-.5)*.18);
    if(gRock>.001){float rh=rockH(vWP);col=mix(col,rockC(vWP,vWN,rh),gRock);gH=mix(gH,rh*.45,gRock);}
    // wet shore + underwater bed
    gWet=smoothstep(uWL+.45,uWL+.02,vWP.y);
    {float fw=exp(-abs(vWP.x)/2.4)*smoothstep(uFall.y-2.,uFall.y,vWP.z)*smoothstep(uFall.w+2.,uFall.w-.5,vWP.z)*step(vWP.y,uFall.z+.4)*gRock;
     col*=1.-fw*.35;gWet=max(gWet,fw*.9);gH+=fw*n2(vec2(vWP.x*9.,vWP.y*3.-uTime*2.))*.01;}
    col=mix(col,col*vec3(.38,.36,.31)+vec3(.012,.01,.006),gWet*.85);
    col=mix(col,vec3(.07,.075,.05)*(.7+.6*n2(gp*3.)),smoothstep(uWL,uWL-.6,vWP.y));
    diffuseColor.rgb=col;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(.95,.78,gRock),.28,gWet);')
   .replace('#include <normal_fragment_maps>','normal=bumpN(-vViewPosition,normal,gH);');};
 const t=new THREE.Mesh(g,m);t.receiveShadow=true;t.castShadow=true;G.scene.add(t);G.terrain=t;})();

// ---------- pond (planar reflections)
(()=>{const wn=G.tex('waternormals.jpg',false,true);
 const w=new THREE.Water(new THREE.CircleGeometry(G.POND.r+5.6,96),{textureWidth:G.MOBILE?256:512,textureHeight:G.MOBILE?256:512,waterNormals:wn,
  sunDirection:G.sunDir.clone(),sunColor:0xfff0dc,waterColor:0x0d2a20,distortionScale:.9,fog:true,alpha:1});
 w.rotation.x=-Math.PI/2;w.position.set(G.POND.x,G.WL,G.POND.z-1.6);w.material.uniforms.size.value=2.2;w.receiveShadow=true;
 G.noReflect=[];const ob=w.onBeforeRender;
 let rf=0;const PC=new THREE.Vector3(G.POND.x,0,G.POND.z);
 w.onBeforeRender=function(r,s,c){if((rf++)%2)return;const hid=[];for(const o of G.noReflect)if(o.visible){o.visible=false;hid.push(o);}
  for(const ch of G.chunks)if(ch.vis&&!ch.keepRefl&&Math.hypot(ch.c.x-PC.x,ch.c.z-PC.z)>ch.r+15)for(const o of ch.ms)if(o.visible){o.visible=false;hid.push(o);}
  ob.call(this,r,s,c);for(const o of hid)o.visible=true;};
 G.scene.add(w);G.water=w;})();

// ---------- waterfall: a thick, rippling 3D column of water + falling droplets + splash + feeding stream
(()=>{const top=G.STREAM.W+.12;let lipZ=-25.4;for(let z=-19;z>-30;z-=.05){if(G.H(0,z)>G.STREAM.W-.55){lipZ=z;break;}}
 const H0=G.STREAM.W,fallH=H0-G.WL,z0=lipZ+.3,W0=1.5,W1=2.3,zAt=v=>z0+Math.pow(v,.55)*1.25+v*.35,wAt=v=>W0+(W1-W0)*v,tAt=v=>.18+.42*v;
 G.FALL={z:lipZ,top,land:zAt(1)};G.U.uFall.value.set(0,lipZ,top,zAt(1));
 const common=`uniform float uTime,uNight;uniform vec3 uSun;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}`;
 const U=()=>THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uTime:G.U.uTime,uNight:G.U.uNight,uSun:{value:G.sunDir}}]);
 // body: flattened tube following the falling arc; vertices ripple downward with the flow
 const NV=64,NU=28,pos=[],nrm=[],uv=[],idx=[];
 for(let j=0;j<=NV;j++){const v=j/NV,y=H0-v*fallH,zc=zAt(v),w=wAt(v),t=tAt(v);
  for(let i=0;i<=NU;i++){const a=i/NU*PI,ca=Math.cos(a),sa=Math.sin(a);pos.push(ca*w,y,zc+sa*t);nrm.push(ca/w,0,sa/t);uv.push(i/NU,v);}}
 for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const a=j*(NU+1)+i;idx.push(a,a+NU+1,a+1,a+1,a+NU+1,a+NU+2);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nrm,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
 G.fallMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:true,uniforms:U(),
  vertexShader:`#include <fog_pars_vertex>
   ${common}varying vec2 vUv;varying vec3 vN;varying vec3 vW;
   void main(){vUv=uv;vec3 p=position;float v=uv.y,t=uTime;
    float r=n(vec2(uv.x*9.,v*7.-t*3.2))*.6+n(vec2(uv.x*23.,v*16.-t*5.5))*.4;
    vec3 nn=normalize(normal);p+=nn*(r-.45)*(.05+.22*v);p.x+=sin(v*9.-t*4.+uv.x*6.)*.04*v;
    vN=normalize(mat3(modelMatrix)*nn);vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
   }`,
  fragmentShader:`#include <fog_pars_fragment>
   ${common}varying vec2 vUv;varying vec3 vN;varying vec3 vW;
   void main(){float u=vUv.x,v=vUv.y,t=uTime,sp=.8+v*1.8;
    float st=n(vec2(u*80.,v*2.2-t*1.5*sp));                       // long vertical ropes of water
    float s2=n(vec2(u*34.,v*6.-t*2.8*sp)),s3=n(vec2(u*150.,v*10.-t*5.*sp)),cl=n(vec2(u*9.,v*3.-t*2.*sp));
    float aer=smoothstep(0.,.3,v)*.12+v*.12;
    float foam=smoothstep(.5,.78,st*.5+s2*.28+s3*.14+cl*.16+aer);
    vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(cameraPosition-vW);
    float fr=pow(1.-abs(dot(N,V)),3.);float spec=pow(max(dot(reflect(-uSun,N),V),0.),60.);
    vec3 glass=vec3(.16,.26,.27)+fr*vec3(.4,.5,.55);
    vec3 c=mix(glass,vec3(.95,.97,.98),foam)*(.72+.28*abs(dot(N,V)))*(.85+.15*max(dot(N,uSun),0.))+spec*.6;
    c*=mix(1.,.25,uNight);
    float edge=smoothstep(0.,.07,u+(s2-.5)*.06)*smoothstep(1.,.93,u-(s3-.5)*.06);
    float a=mix(.18+fr*.2,.7,foam)*edge*smoothstep(0.,.02,v)*smoothstep(1.,.95,v);
    gl_FragColor=vec4(c,a);
    #include <fog_fragment>
   }`});
 const body=new THREE.Mesh(g,G.fallMat);body.renderOrder=1;G.scene.add(body);
 // separate falling ropes of water: fan out, accelerate and break into clumps lower down
 {const NS=G.MOBILE?50:84,NV=48,S=[];for(let s=0;s<NS;s++){const e=R()*2-1,x0=Math.sign(e)*Math.pow(Math.abs(e),.8)*W0;const edge=Math.abs(x0)/W0;
   S.push({x0,zo:(R()-.5)*.5,L:.8+R()*.8,w:(.08+R()*.3)*(1-.5*edge),brk:.35+R()*.55-edge*.25,sd:R(),sp:R(),br:R(),top:H0+(R()-.3)*.12});}
  S.sort((a,b)=>a.zo-b.zo);
  const pos=[],uv=[],sd=[],idx=[];
  S.forEach(s=>{const st=pos.length/3;for(let j=0;j<=NV;j++){const v=j/NV,y=s.top-v*(s.top-G.WL+.1),x=s.x0*(1+v*.4),z=z0+.12+s.zo+s.L*Math.sqrt(v)+v*.25,w=s.w*(1+v*.9);
    pos.push(x-w*.5,y,z, x,y,z+w*.22, x+w*.5,y,z);uv.push(0,v,.5,v,1,v);for(let q=0;q<3;q++)sd.push(s.sd,s.sp,s.brk,s.br);}
   for(let j=0;j<NV;j++)for(let q=0;q<2;q++){const a=st+j*3+q;idx.push(a,a+3,a+1,a+1,a+3,a+4);}});
  const sgm=new THREE.BufferGeometry();sgm.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));sgm.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));sgm.setAttribute('aSd',new THREE.Float32BufferAttribute(sd,4));sgm.setIndex(idx);
  const smat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:true,uniforms:U(),
   vertexShader:`#include <fog_pars_vertex>
    ${common}attribute vec4 aSd;varying vec2 vUv;varying vec4 vS;varying vec3 vW;
    void main(){vUv=uv;vS=aSd;vec3 p=position;float v=uv.y;p.x+=sin(v*7.-uTime*5.+aSd.x*30.)*.035*v;p.z+=sin(v*5.-uTime*4.+aSd.y*20.)*.04*v;
     vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
     #include <fog_vertex>
    }`,
   fragmentShader:`#include <fog_pars_fragment>
    ${common}varying vec2 vUv;varying vec4 vS;varying vec3 vW;
    void main(){float u=vUv.x,v=vUv.y,sd=vS.x,sp=.85+vS.y*.5;
     float y=v*14.-uTime*(3.+v*5.)*sp;
     float st=n(vec2(u*4.+sd*40.,y*.5))*.55+n(vec2(u*9.+sd*13.,y*1.4))*.3+n(vec2(u*20.+sd*3.,y*3.2))*.15;
     float core=1.-pow(abs(u-.5)*2.,2.2);
     float brk=smoothstep(vS.z-.12,vS.z+.3,v);
     float clump=n(vec2(u*2.5+sd*9.,v*22.-uTime*(7.+v*7.)*sp));
     float a=core*(.5+.5*st);a*=1.-brk*smoothstep(.3,.72,1.-clump);
     a*=smoothstep(0.,.03,v)*smoothstep(1.,.9,v);
     float foam=clamp(smoothstep(.04,.3,v)*.75+st*.35+brk*.3,0.,1.);
     vec3 N=normalize(vec3((u-.5)*1.6,0.,1.));vec3 V=normalize(cameraPosition-vW);
     vec3 glass=vec3(.2,.31,.31)+pow(1.-abs(dot(N,V)),3.)*vec3(.4,.5,.55);
     vec3 c=mix(glass,vec3(.97,.985,1.)*(.85+.15*vS.w),foam);
     c*=.8+.2*max(dot(N,uSun),0.);c+=vec3(.25)*pow(max(dot(-V,uSun),0.),4.)*foam;
     c*=mix(1.,.24,uNight);a*=mix(.45,1.,foam);
     gl_FragColor=vec4(c,clamp(a,0.,1.));
     #include <fog_fragment>
    }`});
  const strands=new THREE.Mesh(sgm,smat);strands.renderOrder=2;strands.frustumCulled=false;G.scene.add(strands);}
 // billowing whitewater cloud at the base (GPU-animated billboards)
 {const cvs=document.createElement('canvas');cvs.width=cvs.height=128;const x=cvs.getContext('2d');
  for(let i=0;i<34;i++){const a=R()*PI2,r=R()*34,px=64+Math.cos(a)*r,py=64+Math.sin(a)*r,rr=14+R()*26,gg=x.createRadialGradient(px,py,0,px,py,rr);gg.addColorStop(0,'rgba(255,255,255,.35)');gg.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gg;x.fillRect(0,0,128,128);}
  const ct=new THREE.CanvasTexture(cvs);const NC=G.MOBILE?22:44,ig=new THREE.InstancedBufferGeometry();const pg=new THREE.PlaneGeometry(1,1);
  ig.index=pg.index;ig.setAttribute('position',pg.attributes.position);ig.setAttribute('uv',pg.attributes.uv);
  const s4=new Float32Array(NC*4);for(let i=0;i<s4.length;i++)s4[i]=R();ig.setAttribute('aSd',new THREE.InstancedBufferAttribute(s4,4));ig.instanceCount=NC;
  const cm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:true,uniforms:THREE.UniformsUtils.merge([U(),{uTex:{value:ct},uB:{value:new THREE.Vector4(W1,G.WL,zAt(1),0)}}]),
   vertexShader:`#include <fog_pars_vertex>
    uniform float uTime;uniform vec4 uB;attribute vec4 aSd;varying vec2 vUv;varying float vT;
    void main(){vUv=uv;float T=fract(uTime/(3.5+aSd.y*3.5)+aSd.x);vT=T;
     vec3 c=vec3((aSd.z*2.-1.)*uB.x*1.05*(1.+T*.6),uB.y+.25+T*(1.6+aSd.w*3.),uB.z+(aSd.w-.35)*1.2+T*1.6);
     float sz=(1.1+aSd.y*1.6)*(.55+T*1.5),ang=aSd.x*6.28+uTime*.15*(aSd.y-.5);vec2 q=mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*position.xy;
     vec4 mvPosition=viewMatrix*vec4(c,1.);mvPosition.xy+=q*sz;gl_Position=projectionMatrix*mvPosition;
     #include <fog_vertex>
    }`,
   fragmentShader:`#include <fog_pars_fragment>
    uniform sampler2D uTex;uniform float uNight;varying vec2 vUv;varying float vT;
    void main(){float a=texture2D(uTex,vUv).a*smoothstep(0.,.15,vT)*(1.-vT)*.85*(1.-.6*uNight);gl_FragColor=vec4(vec3(.94,.96,.97)*mix(1.,.25,uNight),a);
     #include <fog_fragment>
    }`});
  const cloud=new THREE.Mesh(ig,cm);cloud.frustumCulled=false;cloud.renderOrder=4;G.scene.add(cloud);}
 // stream + spring pool: rippled reflective water following the carved bed, faster and foamier toward the lip
 {const S=G.STREAM,gg=new THREE.PlaneGeometry(6,11.5,60,115);gg.rotateX(-PI/2);gg.translate(0,S.W,-30.3);const P=gg.attributes.position,am=new Float32Array(P.count);
  for(let i=0;i<P.count;i++)am[i]=G.streamMask(P.getX(i),P.getZ(i));gg.setAttribute('aM',new THREE.BufferAttribute(am,1));
  const wn=G.tex('waternormals.jpg',false,true);
  const wm=new THREE.ShaderMaterial({transparent:true,fog:true,uniforms:THREE.UniformsUtils.merge([U(),{uN:{value:wn},uS:{value:new THREE.Vector3(S.pz,S.z1,S.W)}}]),
   vertexShader:`#include <fog_pars_vertex>
    attribute float aM;varying float vM;varying vec3 vW;void main(){vM=aM;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`,
   fragmentShader:`#include <fog_pars_fragment>
    ${common}uniform sampler2D uN;uniform vec3 uS;varying float vM;varying vec3 vW;
    void main(){if(vM<.3)discard;float t=uTime;float fl=smoothstep(uS.x+1.,uS.x+3.5,vW.z);float acc=1.+2.5*smoothstep(uS.y-3.,uS.y,vW.z);
     vec2 p=vW.xz;vec2 f1=vec2(0.,-t*.55*fl*acc),f2=vec2(t*.03,-t*.9*fl*acc);
     vec3 a=texture2D(uN,p*vec2(.55,.25)+f1+vec2(t*.01,0.)).xzy*2.-1.,b=texture2D(uN,p*vec2(1.3,.6)+f2).xzy*2.-1.;
     vec3 N=normalize(vec3(0.,1.,0.)+(a+b)*vec3(.22+.25*fl,0.,.22+.25*fl));vec3 V=normalize(cameraPosition-vW);
     float fr=.04+.96*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);
     vec3 sky=mix(vec3(.55,.68,.75),vec3(.3,.5,.85),clamp(R.y,0.,1.));sky=mix(sky,vec3(.08,.16,.07),smoothstep(.25,0.,R.y)*.8);
     vec3 deep=vec3(.015,.04,.035);vec3 c=mix(deep,sky*.75,clamp(fr*.9+.03,0.,1.));
     c+=vec3(1.,.95,.85)*pow(max(dot(R,uSun),0.),220.)*2.;
     float foam=smoothstep(.55,.85,n(vec2(vW.x*6.,vW.z*2.-t*3.*acc))+smoothstep(uS.y-1.5,uS.y,vW.z)*.5+smoothstep(.55,.35,vM)*.3)*fl;
     c=mix(c,vec3(.92,.95,.95),foam*.8);c*=mix(1.,.3,uNight);
     gl_FragColor=vec4(c,smoothstep(.3,.6,vM)*.94);
     #include <fog_fragment>
    }`});
  const sw=new THREE.Mesh(gg,wm);sw.renderOrder=1;G.scene.add(sw);}
 // droplets + spray computed on the GPU from time (no CPU per frame)
 const mkPts=(n,vs,size,op)=>{const sd=new Float32Array(n*4),p=new Float32Array(n*3);for(let i=0;i<n*4;i++)sd[i]=R();
  const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(p,3));gg.setAttribute('aSeed',new THREE.BufferAttribute(sd,4));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uFogR:G.U.uFogR,uTime:G.U.uTime,uNight:G.U.uNight,uPx:{value:innerHeight},uA:{value:new THREE.Vector4(H0,fallH,z0,G.WL)},uB:{value:new THREE.Vector4(W0,W1,zAt(1),0)}},
   vertexShader:`attribute vec4 aSeed;uniform float uTime,uPx;uniform vec4 uA,uB;uniform vec2 uFogR;varying float vA;${vs}
    void main(){vec3 p;float al;sim(aSeed,p,al);vec4 mv=modelViewMatrix*vec4(p,1.);vA=al*(1.-smoothstep(uFogR.x,uFogR.y,-mv.z));gl_Position=projectionMatrix*mv;gl_PointSize=clamp(uPx*${size}/-mv.z,1.,40.);}`,
   fragmentShader:`uniform float uNight;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,d);gl_FragColor=vec4(vec3(.95,.97,1.)*mix(1.,.3,uNight),a*a*vA*${op});}`});
  const pts=new THREE.Points(gg,m);pts.frustumCulled=false;pts.renderOrder=3;G.scene.add(pts);addEventListener('resize',()=>m.uniforms.uPx.value=innerHeight);return pts;};
 // falling droplets: launched over the lip, parabolic fall
 mkPts(G.MOBILE?1400:3200,`void sim(vec4 s,out vec3 p,out float al){float dur=sqrt(2.*uA.y/9.8);float T=fract(uTime/dur*(.85+.3*s.y)+s.x);float tt=T*dur;
   float x=(s.z*2.-1.)*uB.x*1.08;p=vec3(x*(1.+T*.45)+sin(uTime*3.+s.w*40.)*.05,uA.x-.5*9.8*tt*tt-s.w*.1,uA.z+(.15+s.w*.35)+tt*(.9+s.y*.6));
   al=smoothstep(0.,.08,T)*smoothstep(1.,.85,T)*(.45+.55*step(.8,abs(s.z*2.-1.)));}`,'.03','.9');
 // splash spray at the plunge pool
 mkPts(G.MOBILE?600:1500,`void sim(vec4 s,out vec3 p,out float al){float dur=.7+s.y*.6;float T=fract(uTime/dur+s.x);float tt=T*dur;
   float ang=s.z*6.2832,sp=.6+s.w*2.2,up=1.5+s.y*3.2;float x0=(s.w*2.-1.)*uB.y;
   p=vec3(x0+cos(ang)*sp*tt*.6,uA.w+.05+up*tt-4.9*tt*tt,uB.z+sin(ang)*sp*tt*.7);al=smoothstep(0.,.05,T)*(1.-T)*step(uA.w-.05,p.y);}`,'.05','.7');
 // foam on the pond where the fall lands
 const fm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:G.U.uTime,uNight:G.U.uNight},
  vertexShader:'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 vP;uniform float uTime,uNight;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
   float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
   void main(){float r=length(vP*vec2(.8,1.3));vec2 q=vP*3.+normalize(vP+.001)*uTime*.6;float f=n(q)*.6+n(q*2.3-vec2(uTime*.7,0.))*.4;
    float a=smoothstep(3.4,.5,r)*smoothstep(.3,.7,f+.4*smoothstep(1.8,.2,r));gl_FragColor=vec4(vec3(.95)*mix(1.,.25,uNight),a*.9);}`});
 const foam=new THREE.Mesh(new THREE.CircleGeometry(3.8,48),fm);foam.rotation.x=-PI/2;foam.position.set(0,G.WL+.02,zAt(1)+.2);foam.renderOrder=3;G.scene.add(foam);})();
G.mistTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
 g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
G.mist=(()=>{const n=180,g=new THREE.BufferGeometry(),a=new Float32Array(n*3);g.setAttribute('position',new THREE.BufferAttribute(a,3));
 const pts=new THREE.Points(g,new THREE.PointsMaterial({size:2.6,map:G.mistTex,transparent:true,opacity:.13,depthWrite:false,fog:true}));
 pts.frustumCulled=false;pts.userData.seed=Array.from({length:n},()=>R());G.scene.add(pts);return pts;})();

// ---------- spatial chunks with distance LOD (hi mesh near, lo mesh far)
G.chunks=[];
G.chunkify=function(meshes,cell,maxD,hmax,minD){cell=cell||12;maxD=maxD||200;hmax=hmax||3;minD=minD||0;
 const s0=meshes[0],n=s0.count,im=s0.instanceMatrix.array,cellOf=new Int32Array(n),idxIn=new Int32Array(n),cells=new Map();
 for(let i=0;i<n;i++){const key=Math.floor((im[i*16+12]+300)/cell)*10000+Math.floor((im[i*16+14]+300)/cell);cellOf[i]=key;let a=cells.get(key);if(!a){a=[];cells.set(key,a);}idxIn[i]=a.length;a.push(i);}
 const groups=new Map();
 for(const [key,list] of cells){const m=list.length,ms=[];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,y0=1e9,y1=-1e9;
  for(const i of list){const x=im[i*16+12],y=im[i*16+13],z=im[i*16+14];x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  for(const src of meshes){const g=src.geometry,ng=new THREE.BufferGeometry();
   for(const k in g.attributes)if(!g.attributes[k].isInstancedBufferAttribute)ng.setAttribute(k,g.attributes[k]);
   ng.index=g.index;ng.boundingSphere=g.boundingSphere;ng.boundingBox=g.boundingBox;
   const mesh=new THREE.InstancedMesh(ng,src.material,m);
   for(let j=0;j<m;j++)mesh.instanceMatrix.array.set(im.subarray(list[j]*16,list[j]*16+16),j*16);
   if(src.instanceColor){const sc=src.instanceColor.array,dc=new Float32Array(m*3);for(let j=0;j<m;j++){const i=list[j];dc[j*3]=sc[i*3];dc[j*3+1]=sc[i*3+1];dc[j*3+2]=sc[i*3+2];}mesh.instanceColor=new THREE.InstancedBufferAttribute(dc,3);}
   for(const k in g.attributes){const a=g.attributes[k];if(!a.isInstancedBufferAttribute)continue;const ia=new Float32Array(m*a.itemSize);
    for(let j=0;j<m;j++)for(let q=0;q<a.itemSize;q++)ia[j*a.itemSize+q]=a.array[list[j]*a.itemSize+q];ng.setAttribute(k,new THREE.InstancedBufferAttribute(ia,a.itemSize));}
   mesh.castShadow=src.castShadow;mesh.receiveShadow=src.receiveShadow;mesh.customDepthMaterial=src.customDepthMaterial;mesh.renderOrder=src.renderOrder;
   if(src.userData.noReflect)G.noReflect.push(mesh);
   mesh.frustumCulled=false;mesh.instanceMatrix.needsUpdate=true;G.scene.add(mesh);ms.push(mesh);}
  groups.set(key,ms);
  const dx=(x1-x0)/2,dz=(z1-z0)/2,dy=(y1-y0)/2+hmax/2;
  G.chunks.push({ms,c:new THREE.Vector3((x0+x1)/2,(y0+y1)/2+hmax/2,(z0+z1)/2),r:Math.sqrt(dx*dx+dz*dz+dy*dy)+.5,maxD,minD,vis:true});}
 return{cellOf,idxIn,groups};};
const _fr=new THREE.Frustum(),_pm=new THREE.Matrix4(),_sp=new THREE.Sphere();
G.updateCulling=function(cam,all){cam.updateMatrixWorld();_pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);_fr.setFromProjectionMatrix(_pm);
 const p=cam.position;for(const ch of G.chunks){let v;
  if(all)v=ch.minD===0;else{const dc=p.distanceTo(ch.c);v=dc<ch.maxD&&dc>=ch.minD&&dc-ch.r<(G.RD||120);if(v){_sp.center.copy(ch.c);_sp.radius=ch.r;v=_fr.intersectsSphere(_sp);}}
  if(v!==ch.vis){ch.vis=v;for(const m of ch.ms)m.visible=v;}}};
