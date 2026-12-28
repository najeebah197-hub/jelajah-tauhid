/* DUNIA 3D (three.js) — pulau, wakaf ilmu, air, cahaya, watak.
   Kesan: hingar prosedur, bump, roughness, AO (peta + skrin), bayang berarah, SSS,
   pantulan satah, Fresnel rim, kabus jarak, emissive bloom, ACES. Kesan lain dalam fx.js. */
window.World=(()=>{
let F,PT,T,ren,scene,cam,sun,water,stationsG,me,cb={},paused=true,ready=false,topics=[],low=false;
const U={t:{value:0},px:{value:1},fd:{value:0},sun:{value:null},hid:{value:null},hy:{value:[0,0,0,0,0,0]}},OC=[],LM=[],chars=[],npcs=[],orbs=[],obst=[],labels=new Map(),keys={},stick={x:0,y:0};
let yaw=.55,pitch=.36,dist=10.5,target=null,near=null,nearN=null,slow=0,frames=0;
/* x, z, jejari, warna aksen */
const IS=[[0,0,11.5,'#ffb52e'],[33,-9,14,'#ff7a4a'],[63,8,9.5,'#7fd4ff'],[63,43,14,'#ffd447'],[28,54,14,'#4fe0a0'],[-9,48,14,'#59c8ff'],[-39,25,9.5,'#ff8fa0'],[-36,-11,12,'#c9f060']];
const H=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,z)=>{const a=Math.floor(x),b=Math.floor(z);let u=x-a,v=z-b;u=u*u*(3-2*u);v=v*v*(3-2*v);
 return (H(a,b)*(1-u)+H(a+1,b)*u)*(1-v)+(H(a,b+1)*(1-u)+H(a+1,b+1)*u)*v};
const fbm=(x,z)=>vn(x,z)*.55+vn(x*2.1,z*2.1)*.3+vn(x*4.3,z*4.3)*.15;
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const land=(x,z)=>{let h=-1.7;for(const[a,b,r]of IS){const dx=x-a,dz=z-b,q=Math.hypot(dx,dz);if(q>r*1.4)continue;
 const an=Math.atan2(dz,dx),d=q/(r*(1+.09*Math.sin(an*3+a)+.05*Math.sin(an*7+b)));
 h=Math.max(h,-1.7+2.7*ss(1.18,.72,d)+(fbm(x*.35,z*.35)-.5)*.5*ss(1.05,.6,d))}return h};
const BR=IS.map((p,i)=>{const q=IS[(i+1)%8],dx=q[0]-p[0],dz=q[1]-p[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L;
 const a=p[2]*.74,b=L-q[2]*.74;return{x:p[0]+ux*a,z:p[1]+uz*a,ux,uz,L:b-a}});
const bridge=(x,z)=>{let h=-9;for(const b of BR){const dx=x-b.x,dz=z-b.z,t=dx*b.ux+dz*b.uz,s=Math.abs(-dx*b.uz+dz*b.ux);
 if(t>-.6&&t<b.L+.6&&s<1.15)h=Math.max(h,bh(b,t))}return h};
const bh=(b,t)=>1.12+Math.sin(Math.PI*Math.min(1,Math.max(0,t/b.L)))*.95;
const ground=(x,z)=>Math.max(land(x,z),bridge(x,z));
/* perlanggaran tepat: bentuk sebenar model (dinding, tiang, menara) diimbas ke dalam grid 15 cm, kemudian dilebarkan selebar badan watak.
   Lantai rendah (tapak wakaf, tangga) disimpan sebagai ketinggian supaya watak berdiri di atasnya */
const GX=-56,GZ=-30,GC=.15,GW=920,GH=700,BODY=.42;let gS0=new Uint8Array(GW*GH),gF0=new Float32Array(GW*GH),gS=gS0,gF=gF0,gB=new Uint8Array(GW*GH);
const cel=(x,z)=>{const i=Math.floor((x-GX)/GC),j=Math.floor((z-GZ)/GC);return i<0||j<0||i>=GW||j>=GH?-1:j*GW+i};
function solid(name,list){const M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),a=v3(),b=v3(),c=v3();for(const[k,v]of Object.entries(MODELS[name])){if(k==='daun'||k==='kad')continue;const g=geoM(v),P=g.attributes.position,I=g.index;
 for(const p of list){const s=p.s??1;M.compose(new T.Vector3(p.x,p.y,p.z),q.setFromEuler(e.set(0,p.ry||0,0)),Array.isArray(s)?new T.Vector3(...s):new T.Vector3(s,s,s));
  for(let t=0;t<I.count;t+=3){a.fromBufferAttribute(P,I.getX(t)).applyMatrix4(M);b.fromBufferAttribute(P,I.getX(t+1)).applyMatrix4(M);c.fromBufferAttribute(P,I.getX(t+2)).applyMatrix4(M);if(Math.min(a.y,b.y,c.y)>p.y+1.6)continue;
   const n=Math.min(60,Math.max(1,Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a))/.11)));
   for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const u=i/n,w=j/n,r=1-u-w,x=a.x*r+b.x*u+c.x*w,y=a.y*r+b.y*u+c.y*w,z=a.z*r+b.z*u+c.z*w,h=y-land(x,z),hh=y-p.y,o=cel(x,z);if(o<0)continue;if(hh>.55&&hh<1.5&&h>.4)gS[o]=1;else if(hh<=.55&&h>0&&h>gF[o])gF[o]=h}}}g.dispose()}}
function swell(){gB.fill(0);const n=Math.ceil(BODY/GC),D=[];for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++)if(Math.hypot(i,j)*GC<=BODY)D.push(j*GW+i);for(let k=n*GW+n;k<gS.length-n*GW-n;k++)if(gS[k])for(const d of D)gB[k+d]=1}
const bside=(x,z)=>{let s=9;for(const b of BR){const dx=x-b.x,dz=z-b.z,t=dx*b.ux+dz*b.uz;if(t>-.6&&t<b.L+.6)s=Math.min(s,Math.abs(-dx*b.uz+dz*b.ux))}return s};
const dry=(x,z)=>land(x,z)>.3||bridge(x,z)>.3&&bside(x,z)<.8;
const rail=(x,z)=>{const s=bside(x,z);return s>.8&&s<1.45&&bridge(x,z)>land(x,z)+.25};
let ST=[];
/* pondok: watak kekal di luar cucuran atap, supaya kepala tidak menembusi atap. Dibuka hanya untuk adegan pengenalan */
let masuk=0;const pondok=(x,z)=>{if(masuk)return false;for(const s of ST){const a=x-s.x,b=z-s.z;if(a*a+b*b>9.2)continue;const c=Math.cos(s.ry),d=Math.sin(s.ry);if(Math.hypot(Math.max(0,Math.abs(a*c-b*d)-1.7),Math.max(0,Math.abs(a*d+b*c)-1.7))<.6)return true}return false};
const walk=(x,z)=>{if(!dry(x,z)||rail(x,z)||pondok(x,z))return false;const o=cel(x,z);return !(o>=0&&gB[o])&&!obst.some(o=>Math.hypot(x-o[0],z-o[1])<o[2])};
const foot=(x,z)=>{const o=cel(x,z),g=ground(x,z);return o>=0&&gF[o]>0?Math.max(g,land(x,z)+gF[o]):g};

/* ---------- tekstur prosedur ---------- */
function texes(){const N=256,h=new Float32Array(N*N);
 const per=(x,y,f)=>{const X=x*f/N,Y=y*f/N,a=Math.floor(X),b=Math.floor(Y);let u=X-a,v=Y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);
  const g=(i,j)=>H((i+f)%f+f*3,(j+f)%f+f*7);return(g(a,b)*(1-u)+g(a+1,b)*u)*(1-v)+(g(a,b+1)*(1-u)+g(a+1,b+1)*u)*v};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)h[y*N+x]=per(x,y,8)*.45+per(x,y,16)*.28+per(x,y,32)*.17+per(x,y,64)*.1;
 const mk=f=>{const d=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++){const c=f(h[i],i);d.set([c[0]*255,c[1]*255,c[2]*255,255],i*4)}
  const t=new T.DataTexture(d,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t};
 const c1=v=>Math.min(1,Math.max(0,v));
 return{bump:mk(v=>[v,v,v]),orm:mk(v=>[c1(.45+v*1.1),c1(.55+(1-v)*.55),0]),noise:mk((v,i)=>[v,h[(i*7+91)%(N*N)],v])}}
/* bahan standard + Fresnel rim + subsurface scattering */
function enh(m,o={}){const u={rim:{value:o.rim??.35},rc:{value:new T.Color(o.rc||'#ffe2b0')},ss:{value:o.sss||0},sc:{value:new T.Color(o.sc||'#fff0a0')}};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uSun:U.sun,uRim:u.rim,uRc:u.rc,uSs:u.ss,uSc:u.sc,uHid:U.hid,uHy:U.hy,uT:U.t,uWi:{value:o.wind||0},uRe:{value:o.refl||0},uM2:{value:TX.sand.map},uN2:{value:TX.sand.nrm}});
  s.vertexShader="uniform float uT,uWi,uHy[6];uniform vec4 uHid[6];varying vec3 vWp;varying vec2 vHd;\n"+s.vertexShader.replace("#include <displacementmap_vertex>",`#include <displacementmap_vertex>
  #ifdef USE_INSTANCING
  {float wk=instanceMatrix[3].x*.6+instanceMatrix[3].z*.4+position.y;transformed.xz+=vec2(sin(uT*1.7+wk),cos(uT*1.3+wk*1.3))*uWi*max(position.y,0.);}
  #endif`).replace("#include <project_vertex>",`#include <project_vertex>
  {vec4 q=vec4(transformed,1.);
  #ifdef USE_INSTANCING
  q=instanceMatrix*q;
  #endif
  vWp=(modelMatrix*q).xyz;vHd=vec2(0.,99.);
  #ifdef USE_INSTANCING
  vec2 io=(modelMatrix*instanceMatrix[3]).xz;for(int i=0;i<6;i++)if(uHid[i].w>vHd.x&&distance(io,uHid[i].xy)<uHid[i].z)vHd=vec2(uHid[i].w,uHy[i]);
  #endif
  }`);
  let fs=s.fragmentShader;
  if(o.vc)fs=fs.replace('#include <map_fragment>',`float spl=smoothstep(.95,.5,vWp.y+(texture2D(uM2,vWp.xz*.05).g-.93)*3.),wet=smoothstep(.3,.06,vWp.y);
   diffuseColor*=mix(texture2D(map,vMapUv),texture2D(uM2,vMapUv),spl);diffuseColor.rgb*=1.-.3*wet;
   /* butiran halus rumput dan pasir berdekatan kamera */
   float fdt=smoothstep(26.,5.,vViewPosition.z);if(fdt>.01){vec2 q1=vMapUv*5.3+.17,q2=mat2(.8,-.6,.6,.8)*vMapUv*13.;vec3 lw=vec3(.3,.59,.11);
    float d1=dot(mix(texture2D(map,q1),texture2D(uM2,q1),spl).rgb,lw)/max(.02,dot(mix(texture2D(map,q1,9.),texture2D(uM2,q1,9.),spl).rgb,lw)),d2=dot(mix(texture2D(map,q2),texture2D(uM2,q2),spl).rgb,lw)/max(.02,dot(mix(texture2D(map,q2,9.),texture2D(uM2,q2,9.),spl).rgb,lw));
    diffuseColor.rgb*=mix(1.,clamp(1.+(d1-1.)*1.3+(d2-1.)*.9,.45,1.6),fdt);}`).replace('#include <normal_fragment_maps>',T.ShaderChunk.normal_fragment_maps.replaceAll('texture2D( normalMap, vNormalMapUv )','mix(texture2D(normalMap,vNormalMapUv),texture2D(uN2,vNormalMapUv),spl)')).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.25,wet);');
  if(o.sph)fs=fs.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'));
  if(o.vc||o.nf)fs=fs.replace('#include <clipping_planes_fragment>','');
  s.fragmentShader='uniform vec3 uSun,uRc,uSc;uniform float uRim,uSs,uRe;uniform sampler2D uM2,uN2;varying vec3 vWp;varying vec2 vHd;\n'+fs.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
  if(vHd.x>.01&&vWp.y>vHd.y&&vHd.x>.985*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;`).replace('#include <opaque_fragment>',`
  vec3 eV=normalize(vViewPosition),eL=normalize((viewMatrix*vec4(uSun,0.)).xyz);
  float eF=pow(1.-clamp(dot(normal,eV),0.,1.),3.5);outgoingLight+=uRc*eF*uRim;
  float eT=pow(clamp(dot(eV,-normalize(eL+normal*.45)),0.,1.),2.5)+.28*clamp(.5-.5*dot(normal,eL),0.,1.);
  outgoingLight+=diffuseColor.rgb*uSc*eT*uSs;
  #include <opaque_fragment>
  gl_FragColor.a=1.-${o.vc?'wet*.7':'uRe'};`)};
 m.customProgramCacheKey=()=>'enh'+(o.vc?1:0)+(o.sph?1:0);return m}
let TX;const rep=(t,n)=>{const c=t.clone();c.repeat.set(n,n);c.needsUpdate=true;return c};
const mat=(c,o={})=>{const P=o.p&&TX[o.p],R=t=>{const k=rep(t,o.n||1);if(o.ny)k.repeat.y=o.ny;if(o.rot)k.rotation=Math.PI/2;return k},orm=P?P.orm:TX.orm,q={color:c,roughness:o.r??(P?1:.9),metalness:o.m||0,roughnessMap:R(orm),aoMap:R(orm),aoMapIntensity:.8,emissive:o.e||'#000',emissiveIntensity:o.ei||0,side:o.side||T.FrontSide,vertexColors:!!(o.vc||o.ao),flatShading:!!o.flat};
 if(P){q.map=R(P.map);q.normalMap=R(P.nrm);q.normalScale=new T.Vector2(1,1).multiplyScalar(o.b??1)}else{q.bumpMap=R(TX.bump);q.bumpScale=o.b??2;if(o.mask){q.map=o.mask;q.alphaTest=.42}}
 if(o.disp){q.displacementMap=rep(TX.bump,o.dn||1);q.displacementScale=o.disp;q.displacementBias=-o.disp*.5}
 return enh(new T.MeshStandardMaterial(q),o)};
const shd=m=>{m.castShadow=m.receiveShadow=true;return m};
const add=(g,geo,m,x=0,y=0,z=0)=>{const k=shd(new T.Mesh(geo,m));k.position.set(x,y,z);g.add(k);return k};
function inst(geo,m,list,parent,cast=true){if(!list.length)return;const k=new T.InstancedMesh(geo,m,list.length),o=new T.Object3D();
 list.forEach((p,i)=>{o.position.set(p.x,p.y,p.z);o.rotation.set(p.rx||0,p.ry||0,p.rz||0,'YXZ');const s=p.s??1;Array.isArray(s)?o.scale.set(...s):o.scale.setScalar(s);o.updateMatrix();k.setMatrixAt(i,o.matrix);if(p.c)k.setColorAt(i,new T.Color(p.c))});
 k.castShadow=cast;k.receiveShadow=true;k.computeBoundingSphere();parent.add(k);return k}

/* ---------- alam ---------- */
function sky(){scene.add(new T.Mesh(new T.SphereGeometry(260,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{t:U.t,n:{value:TX.noise},s:U.sun,fc:{value:scene.fog.color},nt:U.nt},
 vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:F.SKY})))}
function terrain(){const m=mat('#ffffff',{vc:1,p:'grass',n:.62,b:.38,rim:.1,disp:.05,dn:.25});
 const g1=new T.Color('#5da845'),g2=new T.Color('#8fc95a'),sa=new T.Color('#f0d49a'),pa=new T.Color('#d9b57c'),c=new T.Color();
 IS.forEach(([ix,iz,r],n)=>{const R=low?34:48,S=low?96:144,p=[],col=[],uv=[],id=[];
  for(let j=0;j<=R;j++)for(let i=0;i<=S;i++){const a=i/S*Math.PI*2,q=j/R*r*1.36,x=ix+Math.cos(a)*q,z=iz+Math.sin(a)*q,y=land(x,z);p.push(x,y,z);uv.push(x*.22,z*.22);
   c.copy(g1).lerp(g2,fbm(x*.5,z*.5));c.lerp(sa,1-ss(.38,.72,y+(fbm(x,z)-.5)*.25));
   let b=9;for(const k of[BR[n],BR[(n+7)%8]]){const e=k===BR[n]?[k.x,k.z]:[k.x+k.ux*k.L,k.z+k.uz*k.L];const dx=e[0]-ix,dz=e[1]-iz,L2=dx*dx+dz*dz,t=Math.min(1,Math.max(0,((x-ix)*dx+(z-iz)*dz)/L2));b=Math.min(b,Math.hypot(x-ix-dx*t,z-iz-dz*t))}
   b=Math.min(b,Math.abs(Math.hypot(x-ix,z-iz)-r*.6));c.lerp(pa,(1-ss(.5,1.15,b+(fbm(x*2,z*2)-.5)*.6))*.85*ss(.5,.8,y));
   if(y<0)c.multiplyScalar(.75);col.push(c.r,c.g,c.b)}
  for(let j=0;j<R;j++)for(let i=0;i<S;i++){const a=j*(S+1)+i,b=a+S+1;id.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(id);g.computeVertexNormals();
  const k=new T.Mesh(g,m);k.receiveShadow=true;k.name='land';scene.add(k)})}
function sea(Reflector){const isl=IS.map(p=>new T.Vector3(p[0],p[1],p[2]));
 water=new Reflector(new T.PlaneGeometry(520,520),{textureWidth:low?256:768,textureHeight:low?256:768,clipBias:.003,shader:{name:'air',
  uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},t:{value:0},n:{value:null},isl:{value:isl},s:{value:new T.Vector3()},fc:{value:new T.Color()},fl:{value:null},gc:{value:new T.Vector3()},dk:{value:new T.Vector3(1,1,1)}},
  vertexShader:'uniform mat4 textureMatrix;varying vec4 u;varying vec3 w;void main(){u=textureMatrix*vec4(position,1.);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`uniform sampler2D tDiffuse,n,fl;uniform float t;uniform vec3 isl[8],s,fc,gc,dk;varying vec4 u;varying vec3 w;
  float hs(vec2 q){return texture2D(n,q*.045).r+texture2D(n,q*.11+.37).r*.6;}
  void main(){vec2 fw=(texture2D(fl,(w.xz-vec2(14.,20.))/260.+.5).rg-.5)*2.;float p0=fract(t*.13),p1=fract(p0+.5),pk=abs(p0*2.-1.);vec2 a=w.xz-fw*p0*5.,b=w.xz-fw*p1*5.+7.3;
  const vec2 E=vec2(.09,0.);float h=mix(hs(a),hs(b),pk),hx=mix(hs(a+E),hs(b+E),pk),hz=mix(hs(a+E.yx),hs(b+E.yx),pk);
  vec3 N=normalize(vec3((h-hx)*2.2,1.,(h-hz)*2.2));vec3 V=normalize(cameraPosition-w);float D=length(cameraPosition-w);
  vec4 q=u;q.xy+=N.xz*q.w*.09;vec3 R=texture2DProj(tDiffuse,q).rgb;float F=.12+.8*pow(1.-max(dot(V,N),0.),3.);
  float d=9.;for(int i=0;i<8;i++){vec2 e=w.xz-isl[i].xy;float an=atan(e.y,e.x);d=min(d,length(e)/(isl[i].z*(1.+.09*sin(an*3.+isl[i].x)+.05*sin(an*7.+isl[i].y))));}
  vec3 B=mix(vec3(.18,.72,.66),vec3(.015,.2,.27),smoothstep(.95,1.5,d))*dk;vec3 c=mix(B,R,clamp(F,0.,.92));
  float f=smoothstep(.06,.0,abs(d-1.03-.02*sin(t*.9+h*9.)))*smoothstep(.62,.8,h);c=mix(c,dk,f*.75);
  c+=gc*pow(max(dot(reflect(-V,N),normalize(s)),0.),260.);
  float g=1.-exp(-pow(D*.0075,2.));gl_FragColor=vec4(mix(c,fc,g),1.);}`}});
 const m=water.material.uniforms;m.n.value=TX.noise;m.fl.value=TX.flow;m.t=U.t;m.s=U.sun;m.fc.value=scene.fog.color;m.gc.value=MV.gc;m.dk.value=MV.dk;water.rotation.x=-Math.PI/2;water.position.set(14,0,18);water.camera.layers.enable(1);{const f=water.onBeforeRender;let n=0;/* pantulan air dikemas kini selang satu bingkai */water.onBeforeRender=(...a)=>{if(low||n++%2===0)f.apply(water,a)}}scene.add(water)}
function bridges(){const w=mat('#c98a4c',{p:'wood',rot:1,nf:1}),r=mat('#8a5630',{p:'wood'}),pl=[],po=[],lan=[];
 BR.forEach(b=>{const n=Math.round(b.L/.52),ry=Math.atan2(b.ux,b.uz);for(let i=0;i<=n;i++){const t=i/n*b.L,y=bh(b,t),sl=-Math.cos(Math.PI*t/b.L)*.95*Math.PI/b.L;
   pl.push({x:b.x+b.ux*t,y:y-.09,z:b.z+b.uz*t,ry,rx:sl,c:H(i,b.L)>.5?'#fff':'#dcc3a2'});
   if(i%4==0)for(const s of[-1,1]){const px=b.x+b.ux*t-b.uz*s*1.15,pz=b.z+b.uz*t+b.ux*s*1.15;po.push({x:px,y:y+.05,z:pz});if(i%8==0)lan.push({x:px,y:y+.95,z:pz})}}
  for(const s of[-1,1]){const pts=[];for(let i=0;i<=12;i++){const t=i/12*b.L;pts.push(new T.Vector3(b.x+b.ux*t-b.uz*s*1.15,bh(b,t)+.62,b.z+b.uz*t+b.ux*s*1.15))}
   const k=shd(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.055,6),r));scene.add(k)}});
 const k=inst(new T.BoxGeometry(2.4,.14,.46),w,pl,scene);k.name='land';inst(new T.CylinderGeometry(.08,.1,1.5,6),r,po,scene);
 put('tanglung',lan.map(p=>({...p,s:1.25,y:p.y+.05})),scene,{},false)}
function flora(){const trunk=mat('#a87850',{p:'bark',n:1}),leaf=mat('#ffffff',{b:4,sss:1.2,sc:'#e8ff7a',rim:.2,wind:.012}),card=mat('#ffffff',{mask:TX.leaf,b:0,sph:1,side:T.DoubleSide,sss:1.6,sc:'#e8ff7a',rim:.15,wind:.02}),frond=mat('#7ccc55',{mask:TX.frond,sss:1.7,sc:'#f0ff80',side:T.DoubleSide,b:0}),rock=mat('#b9b2a4',{p:'stone',n:1,disp:.55,dn:.5});
 const tr=[],bl=[],pt=[],fr=[],ro=[],fl=[],st=[],gr=[];
 IS.forEach(([ix,iz,r],n)=>{let k=0,g=0;while(k<r*1.5&&g++<400){const a=H(g,n)*6.283,q=(.3+H(n+3,g)*.6)*r,x=ix+Math.cos(a)*q,z=iz+Math.sin(a)*q,y=land(x,z);
   if(y<.35||(!n&&q>r*.6&&Math.sin(a)>.35)||Math.abs(q-r*.6)<1.9||bridge(x,z)>0||q<4.6||BR.some(b=>{const e=[[b.x,b.z],[b.x+b.ux*b.L,b.z+b.uz*b.L]];return e.some(p=>Math.hypot(x-p[0],z-p[1])<2.6)}))continue;
   if([...tr,...pt].some(p=>Math.hypot(p.x-x,p.z-z)<1.9))continue;k++;const s=.8+H(g,g+n)*.5;
   if(q>r*.74){const lx=Math.cos(a)*.5,lz=Math.sin(a)*.5;pt.push({x,z,y:y+1.5*s,s,rx:lz*.4,rz:-lx*.4});OC.push({x:x+lx*1.25*s,z:z+lz*1.25*s,y:y+3*s,r:1.35*s,m:1.6,ox:x,oz:z,h:y-9,k:0});for(let i=0;i<8;i++)fr.push({x:x+lx*1.25*s,y:y+3*s,z:z+lz*1.25*s,ry:i*.785+g,s,rx:.12+.2*(i%2)});obst.push([x,z,.62])}
   else if(H(g,9)>.25){const vr=k%3;tr.push({x,z,y,s,ry:g*1.7,v:vr});const c=['#5fb34a','#7cc653','#46a05a','#f2a24e'][Math.floor(H(g,5+n)*4)];
    tr[tr.length-1].c=c;obst.push([x,z,.68])}
   else{ro.push({x,y:y+.1,z,s:[.7*s,.5*s,.6*s],ry:g});obst.push([x,z,.85*s+.36])}}
  for(let i=0;i<r*26;i++){const a=H(i,n+20)*6.283,q=Math.sqrt(H(n+31,i))*r*.95,x=ix+Math.cos(a)*q,z=iz+Math.sin(a)*q,y=land(x,z);if(y<.62||Math.abs(q-r*.6)<.8||bridge(x,z)>0)continue;
   gr.push({x,y:y+.1,z,s:.6+H(i,1)*.8,ry:i,rz:(H(i,2)-.5)*.5,c:H(i,3)>.5?'#79c04e':'#a5d763'});
   if(i%7==0){fl.push({x:x+.1,y:y+.27,z,s:.8+H(i,6)*.6,c:['#ff7d8d','#fff3d6','#ffd23f','#ff9b54'][i%4]});st.push({x:x+.1,y:y+.12,z})}}});
 for(let v=0;v<3;v++){const l=tr.filter(p=>p.v===v),F3=F.tree(v+2);inst(F3.wood,trunk,l.map(p=>({...p,c:null})),scene);inst(F3.leaf,card,l,scene);for(const p of l)OC.push({x:p.x+(F3.c.x*Math.cos(p.ry)+F3.c.z*Math.sin(p.ry))*p.s,z:p.z+(F3.c.z*Math.cos(p.ry)-F3.c.x*Math.sin(p.ry))*p.s,y:p.y+(F3.c.y+.25)*p.s,r:1.95*p.s,m:.95,ox:p.x,oz:p.z,h:p.y-9,k:0});for(const p of l)bl.push({x:p.x+(F3.c.x*Math.cos(p.ry)+F3.c.z*Math.sin(p.ry))*p.s,y:p.y+(F3.c.y+.28)*p.s,z:p.z+(F3.c.z*Math.cos(p.ry)-F3.c.x*Math.sin(p.ry))*p.s,s:p.s*.6,ry:p.ry,c:p.c})}
 const g=new T.IcosahedronGeometry(.95,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.86+fbm(x*2.4+9+z,y*2.4+5-z)*.34;p.setXYZ(i,x*k,y*k*.9,z*k)}g.computeVertexNormals();
 inst(g,leaf,bl,scene);inst(new T.CylinderGeometry(.1,.2,3.1,7),trunk,pt,scene);
 const f=new T.PlaneGeometry(.62,2.1,2,7);f.translate(0,1.05,0);const q=f.attributes.position;for(let i=0;i<q.count;i++){const y=q.getY(i)/2.1,x=q.getX(i)*1.25;q.setXYZ(i,x,.45*Math.sin(y*2.6)-y*y*.95-Math.abs(x)*.3,y*1.9)}f.computeVertexNormals();
 inst(f,frond,fr,scene);inst(new T.IcosahedronGeometry(1,7),rock,ro,scene);inst(F.tuft(),mat('#fff',{mask:TX.blade,sph:1,side:T.DoubleSide,sss:.8,b:0,rim:.05,wind:.14}),gr.map(p=>({...p,y:p.y-.08,rz:p.rz*.4})),scene,false);
 inst(new T.IcosahedronGeometry(.09,0),mat('#fff',{b:0,sss:.8}),fl,scene,false);inst(new T.CylinderGeometry(.012,.012,.3,3),mat('#5a9a40',{b:0}),st,scene,false)}
/* ---------- model daripada Blender (js/models.js): AO dibakar dalam warna bucu ---------- */
const un=(b,A)=>{const s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<a.length;i++)a[i]=s.charCodeAt(i);return new A(a.buffer)};
function geoM(k){const n=k.n,p=Float32Array.from(un(k.p,Int16Array),v=>v/32767*k.s),t=un(k.t,Uint16Array),u=new Float32Array(n*2);for(let i=0;i<n;i++){u[i*2]=t[i*2]/65535*k.u[2]+k.u[0];u[i*2+1]=t[i*2+1]/65535*k.u[2]+k.u[1]}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(un(k.m,Int8Array),3,true));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setAttribute('color',new T.BufferAttribute(un(k.c,Uint8Array),3,true));g.setIndex(new T.BufferAttribute(un(k.i,n<65536?Uint16Array:Uint32Array),1));return g}
let MM;const mats=()=>MM||(MM={dinding:mat('#fffaf0',{ao:1,e:'#5a4a34',ei:.35,b:.8,n:.5}),lepa:mat('#f3d9a4',{ao:1,b:1,n:.5}),emas:mat('#ffc23d',{ao:1,r:.35,m:.55,b:0,rim:.8,e:'#8a4b00',ei:.3}),kaca:mat('#ffe2a0',{ao:1,e:'#ffb347',ei:2.6,b:0}),kayu:mat('#b47846',{ao:1,p:'wood',n:.8}),batu:mat('#efe0c0',{ao:1,p:'stone',n:.45}),
 lantai:mat('#f6e8c9',{ao:1,p:'star',n:.45,refl:.75}),genting:mat('#ffffff',{ao:1,p:'roof',n:1,rim:.5}),air:mat('#5fd6e8',{ao:1,r:.1,b:1,rim:1.2,e:'#1c8fa0',ei:.6,refl:1}),kertas:mat('#fff3d8',{ao:1,b:0}),kulit:mat('#ffffff',{ao:1,b:1,r:.6}),kulitkayu:mat('#a87850',{ao:1,p:'bark',n:1}),
 daun:mat('#e8823e',{ao:1,b:3,sss:1.2,sc:'#ffd27a',rim:.2}),kad:mat('#ffffff',{ao:1,mask:TX.leaf,b:0,sph:1,side:T.DoubleSide,sss:1.4,sc:'#ffd27a',rim:.15,wind:.008}),logam:mat('#3a342e',{ao:1,b:0,r:.5,m:.4}),kubah:mat('#ffc23d',{ao:1,r:.35,m:.55,b:.2,rim:.8,e:'#8a4b00',ei:.25}),biru:mat('#17867f',{ao:1,r:.45,b:.2,rim:.7}),
 cemara:mat('#3f9a3c',{ao:1,b:2,sss:.5,rim:.25}),rumput:mat('#8ed136',{ao:1,b:1,sss:.4,rim:.2,side:T.DoubleSide}),merah:mat('#c9683f',{ao:1,p:'stone',n:.6,b:.5}),sirip:mat('#5f7f90',{ao:1,b:0,r:.4,rim:.5}),kain:mat('#d8503a',{ao:1,b:.6,side:T.DoubleSide,sss:.3}),tebing:mat('#9a92a6',{ao:1,p:'stone',n:.5,b:.6})});
/* letak model sebagai instans; o.kubah menukar bahan kubah, tint memilih bahagian yang menerima warna p.c */
function put(name,list,parent=scene,o={},cast=true){for(const[k,v]of Object.entries(MODELS[name]))inst(geoM(v),mats()[o[k]||k],list.map(p=>({...p,c:o.tint===k?p.c:null})),parent,cast&&k!=='kaca')}
function landmarks(){const at=(i,o={})=>({x:IS[i][0],y:land(IS[i][0],IS[i][1])-.05,z:IS[i][1],...o});
 put('masjid',[at(0)]);obst.push([IS[0][0],IS[0][1],3.5]);put('masjid',[at(6,{s:.72})],scene,{kubah:'biru'});obst.push([IS[6][0],IS[6][1],2.6]);
 put('pokok',[at(1)]);obst.push([IS[1][0],IS[1][1],1.7]);put('tanglung',[0,1,2,3,4,5].map(i=>{const a=i*1.05,p=at(1);return{x:p.x+Math.cos(a)*2.1,y:p.y+3.25+(i%2)*.3,z:p.z+Math.sin(a)*2.1,s:1.5}}));
 put('gerbang',[at(2,{s:.85})],scene,{kubah:'biru'});obst.push([IS[2][0]-1.2,IS[2][1],.6],[IS[2][0]+1.2,IS[2][1],.6]);put('gerbang',[at(3,{s:1.35})]);obst.push([IS[3][0]-1.9,IS[3][1],.8],[IS[3][0]+1.9,IS[3][1],.8]);
 {const p=at(1);OC.push({x:p.x,z:p.z,y:p.y+4.9,r:3.3,m:2.4,ox:p.x,oz:p.z,h:p.y-9,k:0})}LM.push([IS[0][0],IS[0][1],3.2,7],[IS[6][0],IS[6][1],2.4,5.3],[IS[4][0],IS[4][1],1.9,4.6],[IS[7][0],IS[7][1],1.8,3.4],[IS[5][0],IS[5][1],1.4,3.9],[IS[2][0],IS[2][1],1.75,5.2],[IS[3][0],IS[3][1],2.75,7.8]);
 for(const l of LM){const o={x:l[0],z:l[1],ox:l[0],oz:l[1],y:0,r:0,m:.3,h:land(l[0],l[1])+.22,k:0,lm:1,hit:0};l.push(o);OC.push(o)}
 const bk=[],rh=[],c=['#c8463c','#1d7f86','#e9a92f','#4c8f4a','#8a4f2e'],gl=mat('#ffe2a0',{e:'#ffb347',ei:3,b:0});for(const[i,n]of[[4,5],[7,3]]){const p=at(i);let y=p.y+.05;for(let k=0;k<n;k++){const s=1-k*.09;bk.push({x:p.x,y,z:p.z,ry:k*.5+.2,s:[s,1,s],c:c[k]});y+=.64}rh.push({x:p.x,y:y-.02,z:p.z,ry:.6,s:1.15,c:'#8a2f28'});add(scene,new T.OctahedronGeometry(.26),gl,p.x,y+2,p.z)}
 put('buku',bk,scene,{tint:'kulit'});put('rehal',rh,scene,{tint:'kulit'});obst.push([IS[4][0],IS[4][1],2.2],[IS[7][0],IS[7][1],2.1]);
 put('pancutan',[at(5)]);obst.push([IS[5][0],IS[5][1],3]);
 solid('masjid',[at(0),at(6,{s:.72})]);solid('pokok',[at(1)]);solid('gerbang',[at(2,{s:.85}),at(3,{s:1.35})]);solid('buku',bk);solid('pancutan',[at(5)]);swell();
 const hill=mat('#5fae7c',{b:1,rim:.2});for(let i=0;i<14;i++){const a=i/14*6.283+.2,q=118+H(i,3)*35,gh=new T.PlaneGeometry(2.4,2.4,34,34).rotateX(-1.5708),gp=gh.attributes.position;for(let j=0;j<gp.count;j++){const x=gp.getX(j),z=gp.getZ(j),d=Math.max(0,1-Math.hypot(x,z)/1.1);gp.setY(j,d<=0?-.1:Math.pow(d,1.25)*(.45+1.25*Math.pow(fbm(x*2.6+i*7,z*2.6+i*3),1.4)))}gh.computeVertexNormals();const k=new T.Mesh(gh,hill);k.position.set(14+Math.cos(a)*q,-.6,20+Math.sin(a)*q);k.scale.set(14+H(i,1)*14,5+H(i,2)*13,12+H(i,4)*10);scene.add(k)}}

/* ---------- wakaf (stesen tajuk) ---------- */
function shape(k){const g=[()=>[[new T.BoxGeometry(.5,.07,.64),-.23,0,0,.25],[new T.BoxGeometry(.5,.07,.64),.23,0,0,-.25]],()=>[[new T.OctahedronGeometry(.42,0),0,0,0,0]],
 ()=>[[new T.ConeGeometry(.32,.42,8),0,-.2,0,0],[new T.ConeGeometry(.32,.42,8),0,.2,0,Math.PI]],()=>[[new T.CylinderGeometry(.24,.24,.5,6),0,0,0,0],[new T.ConeGeometry(.33,.26,6),0,.38,0,0]],
 ()=>[[new T.CylinderGeometry(.13,.13,.8,12),0,.22,0,1.57],[new T.BoxGeometry(.62,.6,.05),0,-.08,.05,0],[new T.CylinderGeometry(.13,.13,.8,12),0,-.38,0,1.57]],
 ()=>[0,1,2].map(i=>[new T.TetrahedronGeometry(.4),0,0,0,i*1.05])];return g[k%g.length]()}
function layout(){const by=IS.map(()=>[]);topics.forEach(t=>by[t.isle]?.push(t));const out=[];
 by.forEach((l,n)=>{const[ix,iz,r]=IS[n],ba=[BR[n],BR[(n+7)%8]].map((b,i)=>i?Math.atan2(b.z+b.uz*b.L-iz,b.x+b.ux*b.L-ix):Math.atan2(b.z-iz,b.x-ix));
  const free=[];for(let i=0;i<72;i++){const a=i/72*6.2832,m=Math.min(...ba.map(b=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))));if(m>3/(r*.6)*.95)free.push(a)}
  l.forEach((t,i)=>{const a=free[Math.min(free.length-1,Math.floor((i+.5)/l.length*free.length))];out.push({t,n,a,x:ix+Math.cos(a)*r*.6,z:iz+Math.sin(a)*r*.6})})});return out}
const baseObst=()=>{for(let i=obst.length;i--;)if(obst[i][3])obst.splice(i,1)};
function stations(){if(stationsG){scene.remove(stationsG);stationsG.traverse(o=>{o.geometry?.dispose()})}baseObst();stationsG=new T.Group();scene.add(stationsG);ST=layout();
 const b=[];
 for(const s of ST){const y=s.y=land(s.x,s.z),c=IS[s.n][3],ry=-s.a+Math.PI/4;b.push({x:s.x,y,z:s.z,ry,c});
  s.ry=ry;s.lm=[s.x,s.z,2.95,3.9,{st:1}];
  const g=new T.Group();g.position.set(s.x,y+1.15,s.z);const m=mat(c,{b:0,r:.4,rim:.9,e:c,ei:.3});for(const[ge,x,yy,z,rz]of shape(topics.indexOf(s.t))){const k=add(g,ge,m,x,yy,z);k.rotation.z=rz;k.receiveShadow=false}
  s.sym=g;s.m=m;stationsG.add(g)}
 put('wakaf',b,stationsG,{tint:'genting'});gS=gS0.slice();gF=gF0.slice();solid('wakaf',b);swell();
 const box=document.getElementById('labels');for(const e of labels.values())e.remove();labels.clear();
 for(const s of ST){const e=document.createElement('button');e.className='lab';e.type='button';e.tabIndex=-1;const a=document.createElement('b');a.lang='ar';a.textContent=s.t.ar;const i=document.createElement('i');e.append(a,i);e.onclick=()=>{const p=hadap(s);target={x:p[0],z:p[1]}};box.append(e);labels.set(s,e)}
 refresh()}
/* tempat berdiri lapang di hadapan pondok, paling dekat dengan arah tengah pulau */
function hadap(s){const p=IS[s.n],a0=Math.atan2(p[0]-s.x,p[1]-s.z);for(let i=0;i<24;i++)for(const r of[3.1,3.4,2.8]){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*.26,x=s.x+Math.sin(a)*r,z=s.z+Math.cos(a)*r;if(walk(x,z)&&walk(x+.25,z)&&walk(x-.25,z)&&walk(x,z+.25)&&walk(x,z-.25))return[x,z]}return[s.x+(p[0]-s.x)*.45,s.z+(p[1]-s.z)*.45]}
function refresh(){if(!ready&&!ST.length)return;for(const s of ST){const L=labels.get(s).classList,k=!!cb.locked?.(s.t);L.toggle('tutup',k);L.toggle('kini',!!cb.now?.(s.t));s.sym.scale.setScalar(k?.62:1);const p=cb.progress(s.t);s.m.emissiveIntensity=p>=1?2.4:p>0?.9:.3;const i=labels.get(s).lastChild;i.style.setProperty('--p',p*100+'%');labels.get(s).classList.toggle('done',p>=1)}}

/* ---------- mutiara ilmu ---------- */
function pearls(){const m=new T.MeshPhysicalMaterial({color:'#fdeedd',roughness:.16,emissive:'#ffc79a',emissiveIntensity:.42,iridescence:1,iridescenceIOR:1.6,sheen:1,sheenColor:new T.Color('#ffd0f0'),sheenRoughness:.4,clearcoat:1,clearcoatRoughness:.05});const got=new Set(cb.pearls());
 IS.forEach(([ix,iz,r],n)=>{let k=0,g=0;while(k<5&&g++<200){const a=H(g+50,n)*6.283,q=(.42+H(n+60,g)*.42)*r,x=ix+Math.cos(a)*q,z=iz+Math.sin(a)*q;if(land(x,z)<.5||!walk(x,z)||Math.abs(q-r*.6)<1)continue;
  const id=n+'-'+k++;if(got.has(id))continue;const o=new T.Mesh(new T.IcosahedronGeometry(.2,2),m);o.position.set(x,land(x,z)+.75,z);o.userData={id,y:o.position.y};scene.add(o);orbs.push(o)}})}
function flies(){const n=260,p=new Float32Array(n*3);for(let i=0;i<n;i++){const s=IS[i%8],a=H(i,71)*6.283,q=Math.sqrt(H(i,72))*s[2];p.set([s[0]+Math.cos(a)*q,1.3+H(i,73)*3.2,s[1]+Math.sin(a)*q],i*3)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));scene.add(new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:U.t,px:U.px},
 vertexShader:'uniform float t,px;varying float a;void main(){vec3 p=position;float k=p.x*3.+p.z;p+=vec3(sin(t*.5+k),sin(t*.8+k)*.5,cos(t*.4+k))*.6;a=.5+.5*sin(t*1.7+k*5.);vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=px*70./-m.z;gl_Position=projectionMatrix*m;}',
 fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(2.6,1.9,.8),smoothstep(.5,0.,d)*a);}'})))}

/* ---------- watak: lukisan asal pada satah, warna tidak disentuh oleh cahaya atau ACES ---------- */
const texC={};async function charTex(id){if(texC[id])return texC[id];const im=new Image();im.src=CHARS[id].src;await im.decode();const t=new T.Texture(im);t.colorSpace=T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8;t.needsUpdate=true;return texC[id]=t}
async function mkChar(id,x,z,h=2.25){if(RIG.langkah(id))return mkSprite(id,x,z,h);const C=CHARS[id],t=await charTex(id),g=RIG.geometry(T,h*C.w/C.h,h);
 const u={...RIG.uniforms(T),map:{value:t},cell:{value:0},isM:{value:1},op:{value:1},dep:{value:null},res:{value:new T.Vector2()},nf:{value:new T.Vector2(.1,400)}};u.asp.value=C.w/C.h;u.wh.value=h;RIG.setView(u,id,C,0);
 const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
 vertexShader:RIG.VERT,
 fragmentShader:`varying vec2 v;varying float z;${RIG.CDEF}${RIG.BLINK}${RIG.TAJAM}uniform sampler2D map,dep;uniform float cell,isM,op;uniform vec2 res,nf;void main(){${RIG.CLIP}float u=clamp(v.x,.004,.996);vec4 c=lid(map,cell,vec2(u,v.y),tajam(map,vec2((u+cell)/3.,v.y)));
 if(c.a<.01)discard;if(isM>.5){float d=texture2D(dep,gl_FragCoord.xy/res).x;float s=nf.x*nf.y/(nf.y-d*(nf.y-nf.x));/* hanya hujung kasut boleh menembusi rumput; badan tersorok sepenuhnya di belakang tiang dan dinding */
  float b=mix(.5,.1,smoothstep(.02,.2,v.y));c.a*=smoothstep(-b,-b*.5,s-z);}
 else c.rgb=pow(c.rgb,vec3(2.2));c.a*=op;gl_FragColor=vec4(c.rgb*c.a,c.a);}`});
 /* salinan pudar: paparan lama hilang perlahan apabila lukisan bertukar sudut */
 const gu={...u};for(const k of['vw','cut','arm','eye','ew','tb','th','flip','cell','op'])gu[k]={value:u[k].value.clone?.()??u[k].value};const gm=m.clone();gm.uniforms=gu;const gh=new T.Mesh(g,gm);gh.layers.set(1);gh.visible=false;gh.renderOrder=1;gh.frustumCulled=false;gh.onBeforeRender=()=>{gm.uniformsNeedUpdate=true};scene.add(gh);
 const o=new T.Mesh(g,m);o.layers.set(1);o.onBeforeRender=(r,s,c)=>{u.isM.value=c===cam?1:0;m.uniformsNeedUpdate=true};scene.add(o);
 const sh=new T.Mesh(g,new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));sh.castShadow=true;sh.customDepthMaterial=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,vertexShader:RIG.VERT,fragmentShader:`#include <packing>
varying vec2 v;varying float z;${RIG.CDEF}uniform sampler2D map;uniform float cell;void main(){${RIG.CLIP}if(texture2D(map,vec2((clamp(v.x,.004,.996)+cell)/3.,v.y)).a<.5)discard;gl_FragColor=packDepthToRGBA(gl_FragCoord.z);}`});scene.add(sh);
 const bl=new T.Mesh(blobG,blobM);bl.rotation.x=-Math.PI/2;scene.add(bl);
 const c={id,o,u,gh,gu,hd:0,av:0,df:0,sh,bl,x,z,dx:0,dz:1,mv:0,ph:Math.random()*6,idle:9,C,h};chars.push(c);return c}
/* watak dengan lukisan langkah sebenar (js/langkah.js): 8 arah, 4 pose berjalan */
const texL={};async function langkahTex(G,kaca){const kk=Object.keys(G.renda)[0]+kaca;if(texL[kk])return texL[kk];return texL[kk]=(async()=>{const im=await RIG.gambar(G,kaca);
 const t=new T.Texture(im);t.colorSpace=T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8;t.needsUpdate=true;return t})()}
async function mkSprite(id,x,z,h){const G=RIG.langkah(id),kaca=G.kaca.includes(id),t=await langkahTex(G,kaca),C={w:G.w,h:G.h,side:-1},g=new T.PlaneGeometry(h*C.w/C.h,h,14,28).translate(0,h/2,0),q=G.renda[id];g.boundingSphere=new T.Sphere(new T.Vector3(0,h/2,0),h);
 const u={...RIG.uniforms(T),map:{value:t},cel:{value:new T.Vector2()},renda:{value:new T.Vector4(...(q||[0,0,0]),q?(G.baju?2:1):0)},isM:{value:1},op:{value:1},dep:{value:null},res:{value:new T.Vector2()},nf:{value:new T.Vector2(.1,400)}};u.asp.value=C.w/C.h;u.wh.value=h;u.gl.value=kaca?0:1;RIG.pandang(u,0,G.mata);
 const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,vertexShader:RIG.SVERT,
 fragmentShader:`varying vec2 v;varying float z;uniform sampler2D map,dep;uniform float isM,op;uniform vec2 res,nf;uniform vec4 renda;${RIG.SFRAG}void main(){vec4 c=lid(map,0.,v,tajam(map,at(v)));
 if(renda.w>1.5){if(v.y<${(G.atas||.445).toFixed(3)}){float L=dot(c.rgb,vec3(.3,.59,.11)),s=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));c.rgb*=mix(vec3(1.),renda.rgb,smoothstep(.3,.5,L)*(1.-smoothstep(.03,.1,c.r-c.b))*(1.-smoothstep(.13,.21,s)));}}
 else if(renda.w>.5&&v.y>.2&&v.y<${(G.atas||.445).toFixed(3)}){float L=dot(c.rgb,vec3(.3,.59,.11)),w=smoothstep(.055,.1,min(c.r,c.b)-c.g)*smoothstep(.33,.47,L);c.rgb=mix(c.rgb,min(vec3(1.),renda.rgb*L*1.594),w);}
 if(c.a<.01)discard;if(isM>.5){float d=texture2D(dep,gl_FragCoord.xy/res).x;float s=nf.x*nf.y/(nf.y-d*(nf.y-nf.x));float b=mix(.5,.1,smoothstep(.02,.2,v.y));c.a*=smoothstep(-b,-b*.5,s-z);}
 else c.rgb=pow(c.rgb,vec3(2.2));c.a*=op;gl_FragColor=vec4(c.rgb*c.a,c.a);}`});
 const o=new T.Mesh(g,m);o.layers.set(1);o.onBeforeRender=(r,s,c)=>{u.isM.value=c===cam?1:0;m.uniformsNeedUpdate=true};scene.add(o);
 const sh=new T.Mesh(g,new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));sh.castShadow=true;sh.customDepthMaterial=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,vertexShader:RIG.SVERT,fragmentShader:`#include <packing>
varying vec2 v;varying float z;uniform sampler2D map;${RIG.AT}void main(){if(texture2D(map,at(v)).a<.5)discard;gl_FragColor=packDepthToRGBA(gl_FragCoord.z);}`});scene.add(sh);
 const bl=new T.Mesh(blobG,blobM);bl.rotation.x=-Math.PI/2;scene.add(bl);
 const c={id,o,u,G,S:1,q8:0,hd:0,av:0,df:0,sh,bl,x,z,dx:0,dz:1,mv:0,ph:0,idle:9,C,h};chars.push(c);return c}
/* pilih satu daripada 8 arah (dengan sedikit kelewatan supaya tidak berkelip antara dua arah) dan pose langkah */
function drawSprite(c,h,df){const u=c.u,E=Math.PI/4;let a=wr(h-c.q8*E);if(Math.abs(a)>E*.5+.12){const q=Math.round(h/E);c.q8=q===-4?4:q;a=wr(h-c.q8*E)}const v=Math.abs(c.q8);if(v!==c.vv){c.vv=v;RIG.pandang(u,v,c.G.mata)}u.flip.value=v>0&&v<4&&c.q8>0?1:0;
 const fs=u.flip.value?-1:1,cl=x=>Math.max(-.5,Math.min(.5,x));u.tb.value=cl(a)*fs;u.th.value=cl(a+Math.max(-.3,Math.min(.3,df*.4)))*fs;
 const p=((c.ph/6.28318)%1+1)%1;u.cel.value.set(c.am>.3?1+Math.floor(p*4)%4:0,v)}
let blobG,blobM;const wr=a=>a-6.2831853*Math.round(a/6.2831853);
function drawChar(c,dt){const y=foot(c.x,c.z),fx=Math.sin(yaw),fz=Math.cos(yaw);c.yy=c.yy===undefined?y:c.yy+(y-c.yy)*Math.min(1,dt*12);
 /* kelajuan sebenar menentukan rentak langkah, supaya gelongsor kaki sekecil mungkin */
 const u=c.u,L=(a,b,k)=>a+(b-a)*(1-Math.exp(-dt*k)),d=c.px===undefined?0:Math.hypot(c.x-c.px,c.z-c.pz);c.px=c.x;c.pz=c.z;const sp=d>1||dt<=0?0:d/Math.max(dt,.001);c.sp=L(c.sp||0,c.mv?sp:0,14);
 c.am=L(c.am||0,c.mv?Math.min(1,.35+c.sp*.5):0,c.mv?10:8);c.rn=L(c.rn||0,c.mv&&c.sp>6?1:0,6);if(c.am<.02&&!c.mv)c.ph=c.S?1.2:c.id*1.3;else c.ph+=dt*6.2832*(c.S?Math.min(3.1,.35+c.sp*.5):Math.min(3.3,.2+c.sp*.85));c.br=(c.br??c.id*2)+dt*2.1;c.idle=c.mv?0:c.idle+dt;
 /* arah badan berpusing secara berterusan (hd, radian dunia). Kepala mendahului badan */
 const W=c.mv?Math.atan2(c.dx,c.dz):c.idle>1.6?yaw:c.hd;let df=wr(W-c.hd);
 /* pusingan besar: arah (kiri atau kanan) dipilih sekali dan dikekalkan sehingga hampir siap, supaya kepala tidak berayun tanpa henti */
 if(Math.abs(df)>2.2){if(!c.ts){const s=wr(yaw-c.hd);c.ts=Math.abs(df)>2.75&&Math.abs(s)>.35?Math.sign(s):Math.sign(df)||1}if(Math.sign(df)!==c.ts)df=c.ts*(6.28318-Math.abs(df))}else c.ts=0;
 c.df=df;c.av=L(c.av,Math.max(-10,Math.min(10,df*8)),22);if(Math.abs(df)<.004&&Math.abs(c.av)<.02)c.av=0;c.hd=wr(c.hd+c.av*dt);
 const h=wr(c.hd-yaw);if(c.S)drawSprite(c,h,df);else{const right=(u.flip.value===0)===(c.C.side===1);let ca=u.cell.value===0?0:u.cell.value===2?Math.PI:right?Math.PI/2:-Math.PI/2,a=wr(h-ca);
 if(Math.abs(a)>.9){for(const k of['vw','cut','arm','eye','ew','tb','th','flip','cell'])u[k].value.clone?c.gu[k].value.copy(u[k].value):c.gu[k].value=u[k].value;c.fd=0;c.sq=1;c.ga=ca;/* tukar lukisan serta-merta: watak sentiasa pejal, tiada dua muka bertindih */
  const q=Math.round(h/(Math.PI/2)),cell=q===0?0:Math.abs(q)===2?2:1;ca=q*Math.PI/2;u.cell.value=cell;u.flip.value=cell===1&&Math.sign(q)!==c.C.side?1:0;RIG.setView(u,c.id,c.C,cell);a=wr(h-ca)}
 const cl=v=>Math.max(-.95,Math.min(.95,v)),ld=Math.max(-.45,Math.min(.45,df*.5)),fs=u.flip.value?-1:1;u.tb.value=cl(a)*fs;u.th.value=cl(a+ld)*fs;
 if(c.fd>0){c.fd-=dt/.065;const ga=wr(h-c.ga),s=c.gu.flip.value?-1:1;c.gu.tb.value=Math.max(-1.25,Math.min(1.25,ga))*s;c.gu.th.value=Math.max(-1.25,Math.min(1.25,ga+ld))*s;c.gu.op.value=Math.max(0,c.fd)}c.gh.visible=c.fd>0}
 /* kelipan mata: 0.16 saat, setiap 1.5 hingga 5 saat, kadang-kadang dua kali */
 c.bt=(c.bt??Math.random()*3)-dt;if(c.bt<-.16)c.bt=Math.random()<.2?.12:1.5+Math.random()*3.5;u.bk.value=u.gl.value*(c.shut?1:c.bt<0?Math.sin(-c.bt/.16*Math.PI):0);
 u.am.value=c.am;u.rn.value=c.rn;u.ph.value=c.ph%6.28318;u.br.value=c.br;
 c.jump=Math.max(0,(c.jump||0)-dt);const j=c.jump?Math.sin(c.jump/.5*Math.PI)*.7:0;
 c.sq=Math.max(0,(c.sq||0)-dt*7);c.o.scale.set(1-.07*c.sq,1+.025*c.sq,1);c.o.position.set(c.x,c.yy+j,c.z);c.o.rotation.set(0,yaw,-Math.sin(h)*0-c.av*.006*c.am,'YXZ');if(c.gh){c.gh.position.copy(c.o.position);c.gh.rotation.copy(c.o.rotation)}
 c.sh.position.copy(c.o.position);c.sh.rotation.y=Math.atan2(U.sun.value.x,U.sun.value.z);c.bl.position.set(c.x,c.yy+.05,c.z);const k=1-j*.5;c.bl.scale.set(k,k,k)}
/* watak juga padat antara satu sama lain. Jika terhalang, cuba menyusur dinding pada sudut yang makin besar */
const free=(c,x,z)=>{for(const o of chars)if(o!==c){const d=Math.hypot(x-o.x,z-o.z);if(d<.85&&d<Math.hypot(c.x-o.x,c.z-o.z))return false}return walk(x,z)||!walk(c.x,c.z)&&dry(x,z)};
function step(c,dx,dz,v){const l=Math.hypot(dx,dz);if(l<.001){c.mv=0;return false}dx/=l;dz/=l;const s0=c.sl||1;for(const a of[0,.35*s0,-.35*s0,.75*s0,-.75*s0,1.2*s0,-1.2*s0]){const X=dx*Math.cos(a)+dz*Math.sin(a),Z=dz*Math.cos(a)-dx*Math.sin(a),k=v*Math.max(.35,Math.cos(a));
  if(free(c,c.x+X*k,c.z+Z*k)&&free(c,c.x+X*.12,c.z+Z*.12)){c.x+=X*k;c.z+=Z*k;const j=c.mv?.22:1;c.dx+=(X-c.dx)*j;c.dz+=(Z-c.dz)*j;if(a)c.sl=Math.sign(a);c.mv=1;return true}if(c.npc)break}c.dx=dx;c.dz=dz;c.mv=0;return false}

/* ---------- saluran pascaproses ---------- */
let rs=1,rt,rc,ra,rv,ry,rr,mips=[],Q,qs,qc,mD,mU,mB,mA,mF,mV,mR,mS;
const FV='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
function post(){const sm=(f,u,o={})=>new T.ShaderMaterial({vertexShader:FV,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false,...o}),v=()=>({value:null}),v2=()=>({value:new T.Vector2()});
 mB=sm('varying vec2 v;uniform sampler2D a;void main(){vec3 c=min(texture2D(a,v).rgb,vec3(12.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.35,2.4,l),1.);}',{a:v()});
 mD=sm('varying vec2 v;uniform sampler2D a;uniform vec2 p;void main(){vec3 c=texture2D(a,v).rgb*4.;c+=texture2D(a,v+p).rgb+texture2D(a,v-p).rgb+texture2D(a,v+vec2(p.x,-p.y)).rgb+texture2D(a,v+vec2(-p.x,p.y)).rgb;gl_FragColor=vec4(c/8.,1.);}',{a:v(),p:v2()});
 mU=sm('varying vec2 v;uniform sampler2D a;uniform vec2 p;void main(){vec3 c=texture2D(a,v+vec2(p.x*2.,0.)).rgb+texture2D(a,v-vec2(p.x*2.,0.)).rgb+texture2D(a,v+vec2(0.,p.y*2.)).rgb+texture2D(a,v-vec2(0.,p.y*2.)).rgb;c+=2.*(texture2D(a,v+p).rgb+texture2D(a,v-p).rgb+texture2D(a,v+vec2(p.x,-p.y)).rgb+texture2D(a,v+vec2(-p.x,p.y)).rgb);gl_FragColor=vec4(c/12.,1.);}',{a:v(),p:v2()},{blending:T.AdditiveBlending,transparent:true});
 const S=F.SH,nf={value:new T.Vector2(.1,400)},tn=v2(),hq={value:1},sv={value:new T.Vector3()};
 mA=sm(S.ao,{d:v(),nf,tn,hq,sv});mV=sm(S.vol,{d:v(),sh:v(),n:{value:TX.noise},nf,tn,R:{value:new T.Matrix3()},sm:v(),cp:v(),s:U.sun,fc:{value:scene.fog.color},sc:{value:MV.sc},t:U.t});
 mR=sm(S.ray,{d:v(),nf,tn,c:v2(),k:{value:0}});mS=sm(S.ssr,{d:v(),a:v(),nf,tn});
 mF=sm(S.fin,{a:v(),b:v(),c:v(),o:v(),vo:v(),ry:v(),sr:v(),p:v2(),pa:v2(),tj:{value:.5},hq,ex:MV.ex});
 qs=new T.Scene();qc=new T.OrthographicCamera(-1,1,1,-1,0,1);Q=new T.Mesh(new T.PlaneGeometry(2,2),mF);Q.frustumCulled=false;qs.add(Q)}
function size(){const w=Math.max(2,innerWidth),h=Math.max(2,innerHeight),dp=devicePixelRatio||1,pf=Math.min(dp,low?1.25:2,Math.max(1,Math.sqrt(5.2e6/(w*h)))),pr=Math.min(pf,low?1:2)*rs,pe=Math.min(pr,.9);ren.setPixelRatio(pf);ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?58:44;cam.updateProjectionMatrix();
 const W=Math.max(2,Math.floor(w*pr)),Hh=Math.max(2,Math.floor(h*pr)),hf={type:T.HalfFloatType};[rt,rc,ra,rv,ry,rr,...mips].forEach(r=>r?.dispose());
 rt=new T.WebGLRenderTarget(W,Hh,{...hf,samples:low?0:pr>1.55?2:4});rt.depthTexture=new T.DepthTexture(W,Hh,T.UnsignedIntType);const eW=Math.floor(w*pe),eH=Math.floor(h*pe);U.px.value=pr/1.25;rc=new T.WebGLRenderTarget(Math.max(2,Math.floor(w*pf)),Math.max(2,Math.floor(h*pf)));ra=new T.WebGLRenderTarget(Math.max(2,eW>>1),Math.max(2,eH>>1),{depthBuffer:false});const z=(k)=>new T.WebGLRenderTarget(low?2:Math.max(2,eW>>k),low?2:Math.max(2,eH>>k),{...hf,depthBuffer:false});rv=z(1);rr=z(1);ry=z(2);
 mips=[];for(let i=1;i<=5;i++)mips.push(new T.WebGLRenderTarget(Math.max(2,eW>>i),Math.max(2,eH>>i),{...hf,depthBuffer:false}))}
function pass(m,t){Q.material=m;ren.setRenderTarget(t);ren.render(qs,qc)}
function render(){const lo=low||mapOn;cam.layers.set(0);ren.setRenderTarget(rt);ren.setClearColor(0,1);ren.clear();ren.render(scene,cam);
 for(const c of chars){c.u.dep.value=rt.depthTexture;c.u.res.value.set(rc.width,rc.height)}
 cam.layers.set(1);ren.setRenderTarget(rc);ren.setClearColor(0,0);ren.clear();const sa=ren.shadowMap.autoUpdate,bg=scene.fog;ren.shadowMap.autoUpdate=false;ren.render(scene,cam);ren.shadowMap.autoUpdate=sa;
 const th=Math.tan(cam.fov*Math.PI/360);mA.uniforms.d.value=rt.depthTexture;mA.uniforms.tn.value.set(th*cam.aspect,th);mA.uniforms.hq.value=lo?0:1;const sv=mA.uniforms.sv.value.copy(U.sun.value).transformDirection(cam.matrixWorldInverse);sv.z*=-1;pass(mA,ra);
 if(!lo){const dt=rt.depthTexture,e=cam.matrixWorld.elements,q=mV.uniforms;q.d.value=mS.uniforms.d.value=mR.uniforms.d.value=dt;q.sh.value=sun.shadow.map.texture;q.sm.value=sun.shadow.matrix;q.cp.value=cam.position;q.R.value.set(e[0],e[4],-e[8],e[1],e[5],-e[9],e[2],e[6],-e[10]);pass(mV,rv);
  mS.uniforms.a.value=rt.texture;pass(mS,rr);
  const c=mR.uniforms.c.value.set(sv.x/Math.max(.05,sv.z)/(th*cam.aspect)*.5+.5,sv.y/Math.max(.05,sv.z)/th*.5+.5),far=Math.hypot(Math.max(0,Math.abs(c.x-.5)-.5),Math.max(0,Math.abs(c.y-.5)-.5));mR.uniforms.k.value=sv.z>.05?Math.max(0,1-far*.7)*MV.ray:0;pass(mR,ry)}
 mB.uniforms.a.value=rt.texture;pass(mB,mips[0]);for(let i=1;i<5;i++){mD.uniforms.a.value=mips[i-1].texture;mD.uniforms.p.value.set(1/mips[i].width,1/mips[i].height);pass(mD,mips[i])}
 ren.autoClear=false;for(let i=4;i>0;i--){mU.uniforms.a.value=mips[i].texture;mU.uniforms.p.value.set(.5/mips[i].width,.5/mips[i].height);pass(mU,mips[i-1])}ren.autoClear=true;
 const u=mF.uniforms;u.a.value=rt.texture;u.b.value=mips[0].texture;u.c.value=rc.texture;u.o.value=ra.texture;u.vo.value=rv.texture;u.ry.value=ry.texture;u.sr.value=rr.texture;u.p.value.set(1/ra.width,1/ra.height);u.pa.value.set(1/rt.width,1/rt.height);u.tj.value=low?.25:.55;pass(mF,null)}

/* ---------- gelung ---------- */
const v3=()=>new T.Vector3();let last=0,tmp,camD=10.5,drag=false;
/* kamera: kanopi yang menghalang watak dibuka. Bangunan kekal padat: kamera beredar ke tepi bangunan sendiri */
function clearView(dt){const cp=Math.cos(pitch),X=Math.sin(yaw)*cp,Y=Math.sin(pitch),Z=Math.cos(yaw)*cp,ty=me.yy+1.5;let w=dist;
 for(const[x,z,r0,h,o]of[...LM,...ST.map(s=>s.lm)]){if(o)o.hit=0;const ox=me.x-x,oz=me.z-z,r=o?.st?Math.min(r0,Math.hypot(ox,oz)*.93):r0,c0=ox*ox+oz*oz-r*r,gt=r===1.75||r===2.75;if(c0<=0){if(gt&&!drag){const w0=Math.cos(yaw)>=0?0:Math.PI;yaw+=Math.max(-2.2*dt,Math.min(2.2*dt,wr(w0-yaw)))}continue}const b=ox*X+oz*Z,D=b*b-cp*cp*c0;if(D<=0||b>=0)continue;const t=(-b-Math.sqrt(D))/(cp*cp);if(t>0&&t<dist&&ty+Y*t<land(x,z)+h){if(!o?.st||b*b>cp*cp*(ox*ox+oz*oz-3.6))w=Math.min(w,Math.max(2.2,t-.35));if(t<4.6&&!drag){const q=wr(yaw-Math.atan2(-ox,-oz));yaw+=(q<0?-1:1)*dt*(t<2.6?2.6:1.5)}}}
 camD+=(w-camD)*(1-Math.exp(-dt*(w<camD?12:3)));const C=cam.position,on=[];
 for(const o of OC){let hit=o.lm?o.hit:0;if(!o.lm&&Math.abs(o.x-me.x)+Math.abs(o.z-me.z)<26){const R=o.r+(o.k>.5?.25:0);for(const e of[.5,1.3,2.1]){const ax=me.x,ay=me.yy+e,az=me.z,dx=C.x-ax,dy=C.y-ay,dz=C.z-az,t=Math.max(0,Math.min(1,((o.x-ax)*dx+(o.y-ay)*dy+(o.z-az)*dz)/(dx*dx+dy*dy+dz*dz)));if(Math.hypot(ax+dx*t-o.x,ay+dy*t-o.y,az+dz*t-o.z)<R)hit=1}}
  o.k+=Math.sign(hit-o.k)*Math.min(Math.abs(hit-o.k),dt*5);if(o.k>0)on.push(o)}
 on.sort((a,b)=>b.k-a.k);for(let i=0;i<6;i++){const o=on[i];if(o){U.hid.value[i].set(o.ox,o.oz,o.m,o.k);U.hy.value[i]=o.h}else U.hid.value[i].set(0,0,0,0)}}
/* ---------- tiga mod masa: siang, senja, malam ---------- */
const MODES={siang:{sun:[-.55,.78,.3],c:'#fff1d6',i:3.5,hs:'#d2efff',hg:'#8f8450',hi:1.65,fi:.7,fog:[.8,1.16,1.3],fd:.0068,sc:[1.5,1.35,1.05],gc:[3,2.8,2.4],dk:[1,1,1],ex:1.14,ray:.35,nt:0,gl:2.2,pl:0},
 senja:{sun:[-.74,.27,.12],c:'#ffae62',i:3.7,hs:'#e6c3d6',hg:'#8a5a48',hi:1.25,fi:.55,fog:[1.25,.8,.62],fd:.0085,sc:[2.2,1.2,.6],gc:[4,2,.9],dk:[.92,.78,.74],ex:1.12,ray:.95,nt:0,gl:4,pl:5},
 malam:{sun:[-.5,.62,-.34],c:'#a9c4ff',i:1.25,hs:'#6f95e6',hg:'#26344a',hi:.95,fi:.3,fog:[.045,.09,.2],fd:.0095,sc:[.16,.24,.5],gc:[.3,.36,.5],dk:[.16,.24,.42],ex:1.3,ray:.12,nt:1,gl:7,pl:26}};
let mode='siang',MV,hemi,fill,lamp;
function setMode(m){mode=MODES[m]?m:'siang';if(!scene)return;const M=MODES[mode];U.sun.value.set(...M.sun).normalize();sun.color.set(M.c);sun.intensity=M.i;hemi.color.set(M.hs);hemi.groundColor.set(M.hg);hemi.intensity=M.hi;fill.intensity=M.fi;scene.fog.color.setRGB(...M.fog,T.LinearSRGBColorSpace);scene.fog.density=M.fd;MV.sc.set(...M.sc);MV.gc.set(...M.gc);MV.dk.set(...M.dk);MV.ex.value=M.ex;MV.ray=M.ray;U.nt.value=M.nt;lamp.intensity=M.pl;if(MM)mats().kaca.emissiveIntensity=M.gl;map3?.mode(mode,M);if(ready&&(paused||mapOn)){placeSun();render();cam.layers.enableAll()}}
const placeSun=()=>{const L=U.sun.value;sun.position.set(me.x+L.x*50,L.y*50,me.z+L.z*50);sun.target.position.set(me.x,0,me.z);sun.target.updateMatrixWorld()};
/* ---------- peta 3D: adegan berasingan yang dilukis pada kanvas yang sama ---------- */
let mapOn=false,map3=null,mapCb=null;
function mapFrame(dt){U.t.value+=dt;map3.update(dt);const s=scene,c=cam,h=U.hid.value.map(v=>v.w);U.hid.value.forEach(v=>v.w=0);scene=map3.scene;cam=map3.cam;try{render();cam.layers.enableAll();mapCb(map3)}finally{scene=s;cam=c;U.hid.value.forEach((v,i)=>v.w=h[i])}}
function openMap(cb){if(!ready)return null;if(!map3){mats();map3=PETA(T,{mat,put,inst,TX,U,H,fbm,ss,MODES,low});map3.mode(mode,MODES[mode])}mapCb=cb;mapOn=true;map3.resize(innerWidth,innerHeight);map3.focus(-1);return map3}
/* ---------- adegan pengenalan ---------- */
let cine=null,ifx=null;const lit=(d)=>{const M=MODES[mode];MV.ex.value=M.ex*(1-d*.74);sun.intensity=M.i*(1-d*.72);hemi.intensity=M.hi*(1-d*.55);fill.intensity=M.fi*(1-d*.6)};
function startCine(id,cb2){const s=ST.find(s=>s.t.id===id);if(!s||!ready)return false;ifx||(ifx=INTRO(T,{H,mat}),scene.add(ifx.root));endCine();
 /* arah masuk: celah tiang yang paling lapang, dan sisi kamera yang paling kurang terlindung */
 let b=null;const nar=innerWidth<innerHeight,LA=[...LM,...ST.filter(q=>q!==s).map(q=>[q.x,q.z,2.2])];masuk=1;for(let k=0;k<4;k++){const a=s.ry+k*Math.PI/2,X=Math.sin(a),Z=Math.cos(a);let L=0;for(let q=0;q<=5.4;q+=.15){if(!walk(s.x+X*q,s.z+Z*q))break;L=q}
  for(const sg of[-1,1]){const y=a+sg*(nar?.62:1.12),mx=s.x+X*2.2,mz=s.z+Z*2.2;let v=Math.min(L,5.2)*2-(L<3?12:0);for(const o of OC){if(o.lm)continue;for(let d=1.5;d<11;d+=1.2)if(Math.hypot(mx+Math.sin(y)*d-o.x,mz+Math.cos(y)*d-o.z)<o.r*.8){v-=.8;break}}for(const l of LA)for(let d=0;d<11;d+=.8)if(Math.hypot(mx+Math.sin(y)*d-l[0],mz+Math.cos(y)*d-l[1])<l[2]+.7){v-=6;break}
   if(Math.sin(y)*0+land(mx+Math.sin(y)*8,mz+Math.cos(y)*8)<-1.4)v+=.4;if(!b||v>b.v)b={v,a,X,Z,L:Math.max(1.6,Math.min(L,5.2)),y}}}
 masuk=0;const E=ifx.open(id),c=cine={s,...b,E,n:0,k:0,t:0,st:0,q:b.L,flash:0,cb:cb2||{},old:{yaw,pitch,dist},nar};c.P=Math.min(b.L,nar?4:4.3);target=null;for(const k in keys)keys[k]=0;me.x=s.x+b.X*b.L;me.z=s.z+b.Z*b.L;me.yy=undefined;me.hd=b.a+Math.PI;me.go=0;s.sym.visible=false;for(const o of orbs)o.visible=false;
 {const f=nar?.9:1.55;ifx.root.position.set(s.x+b.X*1.55+Math.sin(b.y)*f,land(s.x,s.z)+.1,s.z+b.Z*1.55+Math.cos(b.y)*f)};ifx.root.rotation.y=b.y;ifx.root.visible=true;c.hide=[...npcs];for(const n of c.hide){n.o.visible=n.sh.visible=n.bl.visible=false;n.wait=99}lamp.color.set(E.l);lamp.distance=13;yaw=b.y;c.cam=0;return E}
function stage(n){if(!cine)return;cine.n=n;cine.st=0;if(n===1){me.jump=cine.E.m==='takut'?.5:cine.E.m==='kagum'?.4:0}}
function endCine(){if(!cine)return;const c=cine;cine=null;ifx.root.visible=false;ifx.close();c.s.sym.visible=true;for(const o of orbs)o.visible=true;for(const n of c.hide){n.o.visible=n.sh.visible=n.bl.visible=true;n.wait=1}lamp.color.set('#ffc27a');lamp.distance=11;pitch=c.old.pitch;dist=c.old.dist;setMode(mode);
 if(!walk(me.x,me.z)){const p=hadap(c.s);me.x=p[0];me.z=p[1]}me.idle=9;cb.bubble(null)}
function cineFrame(dt){const c=cine,s=c.s;c.t+=dt;c.st+=dt;c.k+=(1-c.k)*(1-Math.exp(-dt*1.6));lit(c.k*Math.min(.95,c.E.d*1.12+.08));
 /* gerakan watak: berjalan masuk, bertindak balas, kemudian melangkah ke dalam cahaya */
 let to=c.P,v=2.5;if(c.n===1){to=c.E.m==='takut'?Math.min(c.L,c.P+.75):c.E.m==='kagum'?c.P-.55:c.P;v=c.E.m==='takut'?3.4:1.5;if(c.E.m==='takut'&&c.st<.25)v=0}if(c.n===2){to=Math.min(2.4,c.P);v=2.2}
 const d=to-c.q,mv=Math.min(Math.abs(d),v*dt);c.q+=Math.sign(d)*mv;me.x=s.x+c.X*c.q;me.z=s.z+c.Z*c.q;me.mv=mv>.0005?1:0;const back=c.n===1&&c.E.m==='takut';me.dx=-c.X;me.dz=-c.Z;if(!back&&d>0){me.dx=c.X;me.dz=c.Z}me.idle=0;
 if(c.n===2&&(c.q<2.9||c.st>1.6)&&!c.done){c.done=1;c.cb.arrive?.()}
 for(const n of npcs)n.mv=0;yaw=c.y+Math.sin(c.t*.22)*.07;for(const o of chars)drawChar(o,dt);
 const back2=back&&c.st<1.6?Math.sin(c.st*46)*.02*(1-c.st/1.6):0;me.o.position.x+=Math.cos(yaw)*back2;me.o.position.z-=Math.sin(yaw)*back2;
 const push=c.n===0?1:c.n===1?(back&&c.nar?1.08:.9):.8,D0=(c.nar?10.2:8.4)*push,p=.2+.03*Math.sin(c.t*.3),f=c.n===2?1.3:c.nar?(back?2.75:2.1):2.35,cy=land(s.x,s.z)+(c.nar?.55:1.02),cx=s.x+c.X*f,cz=s.z+c.Z*f;c.look??=v3().set(cx,cy,cz);c.look.lerp(tmp.set(cx,cy,cz),1-Math.exp(-dt*2));
 tmp.set(cx+Math.sin(yaw)*Math.cos(p)*D0,cy+Math.sin(p)*D0,cz+Math.cos(yaw)*Math.cos(p)*D0);tmp.y=Math.max(tmp.y,ground(tmp.x,tmp.z)+.7);if(!c.cam){c.cam=1;cam.position.copy(tmp)}cam.position.lerp(tmp,1-Math.exp(-dt*2.4));cam.lookAt(c.look);
 /* dahan antara kamera dengan cahaya dibuka */
 const C=cam.position,on=[];for(const o of OC){let hit=0;if(!o.lm&&Math.hypot(o.x-s.x,o.z-s.z)<17)for(const q of[0,1.6,c.P])for(const e of[.4,1.8,2.8]){const ax=s.x+c.X*q,ay=land(s.x,s.z)+e,az=s.z+c.Z*q,dx=C.x-ax,dy=C.y-ay,dz=C.z-az,t=Math.max(0,Math.min(1,((o.x-ax)*dx+(o.y-ay)*dy+(o.z-az)*dz)/(dx*dx+dy*dy+dz*dz)));if(Math.hypot(ax+dx*t-o.x,ay+dy*t-o.y,az+dz*t-o.z)<o.r&&t>.02)hit=1}o.k+=Math.sign(hit-o.k)*Math.min(Math.abs(hit-o.k),dt*5);if(o.k>0)on.push(o)}
 on.sort((a,b)=>b.k-a.k);for(let i=0;i<6;i++){const o=on[i];if(o){U.hid.value[i].set(o.ox,o.oz,o.m,o.k);U.hy.value[i]=o.h}else U.hid.value[i].set(0,0,0,0)}
 ifx.update(dt,c.k,c.n===2?1:0,rt.height);placeSun();lamp.position.set(s.x+c.X*1.9+Math.sin(yaw)*3.6,land(s.x,s.z)+2.6,s.z+c.Z*1.9+Math.cos(yaw)*3.6);lamp.intensity=30*c.k*(1+.08*Math.sin(c.t*5));
 render();cam.layers.enableAll();if(c.n===1&&c.st<3.2){const q=v3().set(me.x,me.yy+me.h+.15,me.z).project(cam);cb.bubble(c.cb.emote,(q.x*.5+.5)*innerWidth,(-.5*q.y+.5)*innerHeight,1)}else cb.bubble(null)}
function tick(now){requestAnimationFrame(tick);let raw=(now-last)/1000;last=now;if(mapOn&&ready){mapFrame(Math.min(.05,raw));return}if(paused||!ready)return;const dt=Math.min(.05,raw);U.t.value+=dt;PT.me.set(me.x,me.yy||1,me.z);if(cine)return cineFrame(dt);
 let ix=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+stick.x,iy=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-stick.y;const fx=-Math.sin(yaw),fz=-Math.cos(yaw);
 const go=Math.hypot(ix,iy)>.12||target;me.go=(me.go||0)+((go?(keys.shift?7.6:4.2):0)-(me.go||0))*(1-Math.exp(-dt*9));const v=dt*me.go*(.3+.7*Math.max(0,Math.cos(me.df)));if(Math.hypot(ix,iy)>.12){target=null;step(me,fx*iy-fz*ix,fz*iy+fx*ix,v*Math.min(1,Math.hypot(ix,iy)))}
 else if(target){const dx=target.x-me.x,dz=target.z-me.z;if(Math.hypot(dx,dz)<.25||!step(me,dx,dz,v)){target=null;me.mv=0}}else me.mv=0;
 for(const c of npcs){if(c.teacher&&!c.S)continue;if(c.teacher&&c===nearN){c.mv=0;c.wait=2;continue}c.wait-=dt;if(c.wait>0){c.mv=0}else{const dx=c.tx-c.x,dz=c.tz-c.z;if(Math.hypot(dx,dz)<.3||!step(c,dx,dz,dt*1.5*(.3+.7*Math.max(0,Math.cos(c.df))))){c.mv=0;c.npc=1;c.wait=1.5+Math.random()*4;const s=IS[c.n];/* sasaran baharu mesti boleh dituju terus, supaya watak tidak berpusing-pusing mencari jalan */
  c.tx=c.x;c.tz=c.z;for(let g=0;g<14;g++){const a=Math.random()*6.283,q=(.35+Math.random()*.45)*s[2],k=1+Math.random()*2.4,x=c.teacher?c.hx+Math.cos(a)*k:s[0]+Math.cos(a)*q,z=c.teacher?c.hz+Math.sin(a)*k:s[1]+Math.sin(a)*q,L=Math.hypot(x-c.x,z-c.z);if(L<(c.teacher?1.2:2))continue;let ok=1;for(let t=.3;t<L&&ok;t+=.3)if(!walk(c.x+(x-c.x)*t/L,c.z+(z-c.z)*t/L))ok=0;if(ok){c.tx=x;c.tz=z;break}}}}}
 for(const c of chars)drawChar(c,dt);
 clearView(dt);const ty=me.yy+1.5,cp=Math.cos(pitch);tmp.set(me.x+Math.sin(yaw)*cp*camD,ty+Math.sin(pitch)*camD,me.z+Math.cos(yaw)*cp*camD);tmp.y=Math.max(tmp.y,ground(tmp.x,tmp.z)+.6,.8);cam.position.lerp(tmp,1-Math.exp(-dt*9));cam.lookAt(me.x,ty,me.z);
 placeSun();lamp.position.set(me.x+Math.sin(yaw)*1.2,me.yy+2.9,me.z+Math.cos(yaw)*1.2);
 for(let i=orbs.length;i--;){const o=orbs[i];o.position.y=o.userData.y+Math.sin(U.t.value*2+i)*.12;if(Math.hypot(o.position.x-me.x,o.position.z-me.z)<1.1){scene.remove(o);orbs.splice(i,1);PT.burst(o.position.x,o.position.y,o.position.z);cb.onPearl(o.userData.id)}}
 let nb=null,nd=4;for(const s of ST){s.sym.rotation.y+=dt*.8;s.sym.position.y=s.y+1.25+Math.sin(U.t.value*1.6+s.x)*.1;const d=Math.hypot(s.x-me.x,s.z-me.z);if(d<nd){nd=d;nb=s}}
 if(nb!==near){near=nb;cb.onNear(nb?.t||null)}
 let nn=null,md=2.1;for(const c of npcs){const d=Math.hypot(c.x-me.x,c.z-me.z);if(d<md){md=d;nn=c}}if(nn!==nearN){nearN=nn;cb.onNpc(nn)}
 let il=0,id=1e9;IS.forEach((s,i)=>{const d=Math.hypot(s[0]-me.x,s[1]-me.z)-s[2];if(d<id){id=d;il=i}});if(il!==World.isle){World.isle=il;cb.onIsle(il)}
 render();cam.layers.enableAll();const p=v3(),nar=innerWidth<=720,top=nar?205:120;for(const[s,e]of labels){const d=Math.hypot(s.x-me.x,s.z-me.z);if(d>24||s===near){if(e.style.display!=='none')e.style.display='none';continue}p.set(s.x,s.y+4.25,s.z).project(cam);const kn=e.classList.contains('kini');if(kn&&p.z<1&&Math.abs(p.x)<.94&&p.y<1.6){const m=1-2*((nar?250:p.x<-.4?300:150)+46)/innerHeight;if(p.y>m)p.y=m}if(p.z>1||Math.abs(p.x)>1.1||Math.abs(p.y)>1.1||!kn&&(-.5*p.y+.5)*innerHeight-46<(nar||Math.abs(p.x)>.25?top:96)){e.style.display='none';continue}
  e.style.display='';e.style.transform=`translate(${((p.x*.5+.5)*innerWidth).toFixed(1)}px,${((-.5*p.y+.5)*innerHeight).toFixed(1)}px) translate(-50%,-100%) scale(${Math.min(1,1.25-d/34).toFixed(3)})`;e.style.zIndex=Math.round(100-d)}
 if(nearN&&nearN.say){p.set(nearN.x,nearN.yy+nearN.h+.15,nearN.z).project(cam);cb.bubble(nearN.say,(p.x*.5+.5)*innerWidth,(-.5*p.y+.5)*innerHeight)}else cb.bubble(null);
 if(!document.hidden&&raw<.4&&++frames>12){slow=slow*.94+raw*.06;if(frames>50&&slow>(rs>.62&&!low?.03:.036)&&(rs>.86||!low)){const hd=Math.min(devicePixelRatio||1,2);if(rs*hd>(hd>1?1.1:.75))rs-=.15;else if(!low&&slow>.036){rs=1;setLow(true);cb.onLow?.()}size();frames=0;slow=.02}}}
function setLow(v){if(v===low||!ren)return;low=v;sun.shadow.mapSize.set(v?1024:2048,v?1024:2048);sun.shadow.map?.dispose();sun.shadow.map=null;water.getRenderTarget().setSize(v?256:768,v?256:768);size()}
function input(cv){addEventListener('keydown',e=>{if(paused||cine||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const k=e.key.toLowerCase();keys[k]=1;if(k.startsWith('arrow')||k===' ')e.preventDefault();if((k==='enter'||k==='e')&&near&&e.target.tagName!=='BUTTON'){e.preventDefault();cb.onEnter(near.t)}});
 addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
 let d=null;cv.addEventListener('pointerdown',e=>{drag=true;d={x:e.clientX,y:e.clientY,m:0,id:e.pointerId};cv.setPointerCapture(e.pointerId);document.activeElement?.blur?.()});
 cv.addEventListener('pointermove',e=>{if(!d||d.id!==e.pointerId)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;d.m+=Math.abs(dx)+Math.abs(dy);if(d.m>7&&!cine){yaw-=dx*.006;pitch=Math.min(1.1,Math.max(.1,pitch+dy*.004))}d.x=e.clientX;d.y=e.clientY});
 cv.addEventListener('pointercancel',()=>{drag=false;d=null});cv.addEventListener('pointerup',e=>{drag=false;if(d&&d.m<=7&&!paused&&!cine){const r=new T.Raycaster();r.layers.enableAll();r.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);const h=r.intersectObjects(scene.children.filter(o=>o.name==='land'),false)[0];if(h)target={x:h.point.x,z:h.point.z}}d=null});
 cv.addEventListener('wheel',e=>{e.preventDefault();dist=Math.min(20,Math.max(5,dist+e.deltaY*.008))},{passive:false});
 const s=document.getElementById('stick'),k=s.firstElementChild;const mv=e=>{const r=s.getBoundingClientRect(),R=r.width/2;let x=(e.clientX-r.left-R)/R,y=(e.clientY-r.top-R)/R;const l=Math.max(1,Math.hypot(x,y));stick.x=x/l;stick.y=y/l;k.style.transform=`translate(${stick.x*R*.55}px,${stick.y*R*.55}px)`};
 s.addEventListener('pointerdown',e=>{s.setPointerCapture(e.pointerId);s.on=1;mv(e)});s.addEventListener('pointermove',e=>s.on&&mv(e));const up=()=>{s.on=0;stick.x=stick.y=0;k.style.transform=''};s.addEventListener('pointerup',up);s.addEventListener('pointercancel',up)}
async function init(cv,o){cb=o;topics=o.topics;low=!!o.low;o.load?.(.05);T=await import('three');const{Reflector}=await import('three/addons/objects/Reflector.js');o.load?.(.35);F=FX(T,{H,U,IS});F.softShadow();MV={sc:v3(),gc:v3(),dk:v3(),ex:{value:1.16},ray:.9};U.nt={value:0};U.hid.value=Array.from({length:6},()=>new T.Vector4());
 ren=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.toneMapping=T.NoToneMapping;ren.info.autoReset=true;
 scene=new T.Scene();scene.fog=new T.FogExp2('#ffffff',.0075);scene.fog.color.setRGB(.86,1.2,1.24,T.LinearSRGBColorSpace);cam=new T.PerspectiveCamera(44,1,.1,400);tmp=v3();U.sun.value=new T.Vector3(-.66,.43,.1).normalize();TX={...texes(),...F.textures()};
 hemi=new T.HemisphereLight('#c9ecff','#8a7348',1.5);scene.add(hemi);lamp=new T.PointLight('#ffc27a',0,11,1.6);scene.add(lamp);sun=new T.DirectionalLight('#ffd6a0',3.6);sun.castShadow=true;sun.shadow.mapSize.set(low?1024:2048,low?1024:2048);Object.assign(sun.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:5,far:110});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;scene.add(sun,sun.target);
 fill=new T.DirectionalLight('#8fd0ff',.7);fill.position.set(5,6,8);scene.add(fill);
 blobG=new T.CircleGeometry(.62,24);blobM=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:FV.replace('vec4(position.xy,0.,1.)','projectionMatrix*modelViewMatrix*vec4(position,1.)'),fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.04,.07,.03,smoothstep(.5,.05,length(v-.5))*.55);}'});
 sky();terrain();sea(Reflector);o.load?.(.5);await 0;bridges();landmarks();flora();o.load?.(.65);stations();pearls();flies();PT=F.particles(scene);post();size();
 me=await mkChar(o.char,0,7.6);
 for(const[i,s]of ISLES.entries()){const p=IS[i],a=Math.atan2(BR[(i+7)%8].z+BR[(i+7)%8].uz*BR[(i+7)%8].L-p[1],BR[(i+7)%8].x+BR[(i+7)%8].ux*BR[(i+7)%8].L-p[0])+.35;let q=p[2]*.42;while(!walk(p[0]+Math.cos(a)*q,p[1]+Math.sin(a)*q)&&q<p[2]*.8)q+=.3;const c=await mkChar(s.npc,p[0]+Math.cos(a)*q,p[1]+Math.sin(a)*q);c.teacher=1;c.n=i;c.hx=c.tx=c.x;c.hz=c.tz=c.z;c.wait=3;c.npc=1;npcs.push(c)}
 o.load?.(.85);const oth=o.friends.filter(i=>i!==o.char);for(let i=0;i<oth.length;i++){const n=[0,1,1,3,4,5,0,3,6][i%9],p=IS[n];let g=i*3,x,z;do{const a=H(g,n+40)*6.283,q=(.4+H(n+41,g)*.35)*p[2];x=p[0]+Math.cos(a)*q;z=p[1]+Math.sin(a)*q;g++}while(!walk(x,z)&&g<99);const c=await mkChar(oth[i],x,z);Object.assign(c,{n,tx:x,tz:z,wait:Math.random()*3});npcs.push(c)}
 input(cv);let sw=0,sh2=0;const rz=()=>{if(sw===innerWidth&&sh2===innerHeight)return;sw=innerWidth;sh2=innerHeight;size();map3?.resize(sw,sh2);if(paused&&ready&&!mapOn){render();cam.layers.enableAll()}};addEventListener('resize',rz);new ResizeObserver(rz).observe(document.documentElement);cam.position.set(9,8,18);setMode(o.mode);ready=true;refresh();o.load?.(1);requestAnimationFrame(tick)}
return{init,isle:-1,refresh,setLow,setMode,openMap,intro:startCine,stage,endIntro:endCine,get cine(){return!!cine},closeMap(){mapOn=false},get mode(){return mode},relabel(){World.isle=-1;near=null},get low(){return low},get ready(){return ready},pause(v){paused=v;if(v)for(const k in keys)keys[k]=0},
 setTopics(t){topics=t;if(ready){stations()}},jump(){if(me){me.jump=.5;PT.burst(me.x,(me.yy||1)+1.5,me.z)}},enter(){near&&cb.onEnter(near.t)},near:()=>near?.t,
 goto(id){const s=ST.find(s=>s.t.id===id);if(!s)return;target=null;const p=IS[s.n];[me.x,me.z]=hadap(s);cb.onNear?.(null);{const y0=Math.atan2(p[0]-s.x,p[1]-s.z);let best=9;yaw=y0;for(const d of[0,.45,-.45,.8,-.8,1.15,-1.15]){let b=Math.abs(d)*.1;const X=Math.sin(y0+d),Z=Math.cos(y0+d);for(const l of[...LM,...ST.filter(q=>q!==s).map(q=>[q.x,q.z,2.2])]){const u=Math.max(0,Math.min(10,(l[0]-me.x)*X+(l[1]-me.z)*Z));if(Math.hypot(me.x+X*u-l[0],me.z+Z*u-l[1])<l[2]+.5)b+=2}if(b<best){best=b;yaw=y0+d}}}me.yy=undefined;near=null;cam.position.set(me.x+Math.sin(yaw)*10,6,me.z+Math.cos(yaw)*10)},
 say(c,t){if(c)c.say=t},_d:()=>({OC,U,map3,scene,render,me,cam,ren,npcs,ST,walk,ground,chars,foot,step,gB,gS:()=>gS,GW,GH,GX,GZ,GC,IS}),_view(y,p,d){yaw=y;pitch=p;dist=d},_tp(x,z){me.x=x;me.z=z;me.yy=undefined}}})();
