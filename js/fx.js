/* KESAN GRAFIK — tekstur PBR prosedur (albedo, normal, AO, roughness), topeng alfa daun,
   pokok fraktal, flow map air, sistem zarah, langit atmosfera, bayang lembut (PCSS),
   dan shader pascaproses: contact shadow, kabus + cahaya volumetrik, sun shafts, SSR. */
window.FX=(T,{H,U,IS})=>{
const N=matchMedia("(pointer:coarse)").matches?256:512,c1=v=>Math.min(1,Math.max(0,v)),sm=(a,b,x)=>{x=c1((x-a)/(b-a));return x*x*(3-2*x)};
/* hingar berkala supaya tekstur bersambung tanpa garis */
const per=(x,y,fx,fy=fx)=>{const X=x*fx,Y=y*fy,a=Math.floor(X),b=Math.floor(Y);let u=X-a,v=Y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);
 const g=(i,j)=>H((i+fx)%fx+fx*3,(j+fy)%fy+fy*7);return(g(a,b)*(1-u)+g(a+1,b)*u)*(1-v)+(g(a,b+1)*(1-u)+g(a+1,b+1)*u)*v};
const tex=(d,srgb,w=N,h=N)=>{const t=new T.DataTexture(d,w,h);if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t};

/* satu set PBR: f(x,y) -> [tinggi, r,g,b, kasar]; normal dan AO dikira daripada tinggi */
function pbr(f,str){const h=new Float32Array(N*N),m=new Uint8Array(N*N*4),n=new Uint8Array(N*N*4),o=new Uint8Array(N*N*4);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,c=f(x/N,y/N);h[i]=c[0];m.set([c1(c[1])*255,c1(c[2])*255,c1(c[3])*255,255],i*4);o[i*4+1]=c1(c[4])*255;o[i*4+3]=255}
 const g=(x,y)=>h[((y+N)%N)*N+(x+N)%N];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,a=(g(x-1,y)-g(x+1,y))*str,b=(g(x,y-1)-g(x,y+1))*str,l=Math.hypot(a,b,1);
  n.set([(a/l*.5+.5)*255,(b/l*.5+.5)*255,(1/l*.5+.5)*255,255],i);
  const av=(g(x-4,y)+g(x+4,y)+g(x,y-4)+g(x,y+4))/4;o[i]=c1(1-Math.max(0,av-g(x,y))*2.2)*255}
 return{map:tex(m,1),nrm:tex(n),orm:tex(o)}}

function textures(){const out={};
 out.grass=pbr((x,y)=>{const a=per(x,y,58)*.4+per(x,y,30)*.35+per(x,y,9)*.25,v=.78+a*.4;return[a,v*.98,v,v*.93,.95-a*.2]},3);
 out.sand=pbr((x,y)=>{const w=.5+.5*Math.sin((y*9+per(x,y,4)*1.3)*6.2832),a=w*.7+per(x,y,40)*.2+per(x,y,90)*.1,v=.9+a*.14;return[a,v,v*.985,v*.95,.95]},1.5);
 out.wood=pbr((x,y)=>{const k=per(x,y,5,2),g=.5+.5*Math.sin((x*11+k*3.2)*6.2832),a=g*.55+per(x,y,70,5)*.45,v=.84+a*.28;return[a,v,v*.97,v*.92,.62+(1-a)*.3]},4);
 out.bark=pbr((x,y)=>{const r=Math.abs(per(x,y,12,3)*2-1),a=sm(0,.55,r)*.7+per(x,y,40,12)*.3,v=.72+a*.38;return[a,v,v*.96,v*.92,.95]},5);
 /* batu: sel Voronoi berkala */
 const P=6;out.stone=pbr((x,y)=>{const X=x*P,Y=y*P,a=Math.floor(X),b=Math.floor(Y);let f=9,s=9,id=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const u=(a+i+P)%P,v=(b+j+P)%P,d=Math.hypot(a+i+.15+H(u,v+9)*.7-X,b+j+.15+H(u+31,v)*.7-Y);if(d<f){s=f;f=d;id=H(u+3,v+5)}else if(d<s)s=d}
  const e=sm(.02,.2,s-f),h=e*.8+per(x,y,40)*.2,v=.7+e*.22+id*.12;return[h,v,v*.98,v*.94,.55+(1-e)*.4]},4);
 /* lantai mozek khatam (bintang 8) */
 out.star=pbr((x,y)=>{const u=(x*4)%1-.5,v=(y*4)%1-.5,d=Math.min(Math.max(Math.abs(u),Math.abs(v)),(Math.abs(u)+Math.abs(v))*.7071),l=Math.min(1,Math.abs(d-.33)/.03),q=Math.min(1,(.5-Math.max(Math.abs(u),Math.abs(v)))/.025),e=Math.min(sm(0,1,l),sm(0,1,q)),w=per(x,y,10)*.06;
  const c=d<.33?[.62,.9,.88]:[1,.97,.9];return[e+w,(c[0]+w)*(.72+.28*e),(c[1]+w)*(.72+.28*e),(c[2]+w)*(.72+.28*e),.18+(1-e)*.6]},2.2);
 /* genting sisik */
 out.roof=pbr((x,y)=>{const Y=(1-y)*6,r=Math.floor(Y),u=((x*12+(r%2)*.5)%1)-.5,v=Y-r,cut=1-u*u*1.7,k=v<cut?1:0,id=H(r*(k?1:3),Math.floor(x*12+(r%2)*.5)%12),h=k?.35+v*.6-u*u*.5:.12,w=.82+id*.16+(k?0:-.22);return[h,w,w,w,.45+id*.25]},4);
 out.leaf=leaves();out.blade=blades();out.frond=frond();out.flow=flow();return out}

/* topeng alfa: lukis pada kanvas, kemudian isi warna di bawah alfa 0 supaya tepi tidak gelap */
function mask(w,h,draw,fill){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});draw(g);const s=g.getImageData(0,0,w,h).data,d=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,k=((h-1-y)*w+x)*4,a=s[i+3];if(a>8)d.set([s[i],s[i+1],s[i+2],a],k);else d.set([...fill,0],k)}
 const t=tex(d,1,w,h);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t}
const leaves=()=>mask(256,256,g=>{for(let i=0;i<64;i++){const a=i*2.4,q=Math.sqrt(i/64)*94,l=30+H(i,4)*14,v=Math.round(190+H(i,8)*65);g.save();g.translate(128+Math.cos(a)*q,128+Math.sin(a)*q);g.rotate(a+(H(i,2)-.5)*1.6);
 g.fillStyle=`rgb(${v},${v},${v-14})`;g.beginPath();g.moveTo(-l*.5,0);g.quadraticCurveTo(0,-l*.48,l*.6,0);g.quadraticCurveTo(0,l*.48,-l*.5,0);g.fill();g.strokeStyle=`rgba(${v-45},${v-40},${v-60},.8)`;g.lineWidth=1.6;g.beginPath();g.moveTo(-l*.5,0);g.lineTo(l*.45,0);g.stroke();g.restore()}},[215,215,200]);
const blades=()=>mask(128,128,g=>{for(let i=0;i<15;i++){const x=12+i*7.4,h=60+H(i,3)*62,b=(H(i,6)-.5)*36,v=Math.round(185+H(i,1)*70);const q=g.createLinearGradient(0,128,0,128-h);q.addColorStop(0,`rgb(${v-35},${v-25},${v-45})`);q.addColorStop(1,`rgb(${v},${v},${v-15})`);g.fillStyle=q;g.beginPath();g.moveTo(x-4,128);g.quadraticCurveTo(x-2+b*.2,128-h*.6,x+b,128-h);g.quadraticCurveTo(x+5+b*.2,128-h*.55,x+4.5,128);g.fill()}},[205,205,185]);
const frond=()=>mask(128,256,g=>{for(let i=0;i<24;i++)for(const s of[-1,1]){const y=250-i*9.6,l=62*Math.sin(Math.min(1,(i+4)/12)*1.57)*(1-Math.max(0,i-13)/14);g.fillStyle=i%2?'#f6f6e4':'#dfe3cb';g.beginPath();g.moveTo(64,y+5);g.quadraticCurveTo(64+s*l*.6,y-9,64+s*l,y-20);g.quadraticCurveTo(64+s*l*.5,y+2,64,y-5);g.fill()}g.strokeStyle='#e6d9a4';g.lineWidth=5;g.beginPath();g.moveTo(64,256);g.lineTo(64,14);g.stroke()},[230,232,210]);
/* arah arus: berpusar mengelilingi setiap pulau + hanyutan umum. Kawasan 260 x 260 berpusat (14,20) */
function flow(){const n=128,d=new Uint8Array(n*n*4);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i/(n-1)-.5)*260+14,z=(j/(n-1)-.5)*260+20;let a=.35,b=.22;IS.forEach((s,k)=>{const dx=x-s[0],dz=z-s[1],q=Math.hypot(dx,dz)+.01,w=1.1*Math.exp(-Math.max(0,q/s[2]-1)*1.6)*(k%2?1:-1);a+=-dz/q*w;b+=dx/q*w});
 const l=Math.max(1,Math.hypot(a,b));d.set([(a/l*.5+.5)*255,(b/l*.5+.5)*255,0,255],(j*n+i)*4)}const t=tex(d,0,n,n);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t}

/* ---------- pokok fraktal: setiap dahan bercabang semula kepada dahan lebih kecil ---------- */
function tree(seed){let r=0;const R=()=>H(seed*13.7+r++,seed+r*.37),W={p:[],n:[],u:[],i:[]},L={p:[],n:[],u:[],i:[]},tips=[],Y=new T.Vector3(0,1,0);
 const frame=d=>{const a=new T.Vector3().crossVectors(Math.abs(d.y)>.95?new T.Vector3(1,0,0):Y,d).normalize();return[a,new T.Vector3().crossVectors(d,a)]};
 const seg=(a,b,ra,rb,s)=>{const d=b.clone().sub(a).normalize(),[x,y]=frame(d),o=W.p.length/3;for(const[c,q,v]of[[a,ra,0],[b,rb,1]])for(let k=0;k<=s;k++){const t=k/s*6.2832,m=x.clone().multiplyScalar(Math.cos(t)).addScaledVector(y,Math.sin(t));W.n.push(m.x,m.y,m.z);W.p.push(c.x+m.x*q,c.y+m.y*q,c.z+m.z*q);W.u.push(k/s,v)}
  for(let k=0;k<s;k++){const e=o+k,f=e+s+1;W.i.push(e,e+1,f,f,e+1,f+1)}};
 const grow=(p,d,len,rad,g)=>{const bend=d.clone().add(new T.Vector3((R()-.5)*.3,.1,(R()-.5)*.3)).normalize(),m=p.clone().addScaledVector(d,len*.5),e=m.clone().addScaledVector(bend,len*.5),s=g>3?7:g>1?5:3;
  seg(p,m,rad,rad*.84,s);seg(m,e,rad*.84,rad*.64,s);if(g<=1)tips.push(e);if(!g)return;
  const n=g>3?3:2+(R()>.6),[x,y]=frame(bend),t0=R()*6.28;for(let k=0;k<n;k++){const t=t0+k/n*6.2832+(R()-.5)*.5,a=.5+R()*.28,q=bend.clone().multiplyScalar(Math.cos(a)).addScaledVector(x,Math.sin(a)*Math.cos(t)).addScaledVector(y,Math.sin(a)*Math.sin(t));q.y+=.12;grow(e,q.normalize(),len*(.7+R()*.12),rad*.62,g-1)}};
 grow(new T.Vector3(0,-.1,0),new T.Vector3((R()-.5)*.12,1,(R()-.5)*.12).normalize(),1.15,.2,4);
 const c=tips.reduce((a,b)=>a.add(b),new T.Vector3()).divideScalar(tips.length);c.y-=.35;
 for(const t of tips)for(let k=0;k<2;k++){const z=.34+R()*.16,e=new T.Euler((R()-.5)*1.6,R()*6.28,(R()-.5)*1.2),a=new T.Vector3(z,0,0).applyEuler(e),b=new T.Vector3(0,z,0).applyEuler(e),o=L.p.length/3;
  for(const[s,q]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const v=t.clone().addScaledVector(a,s).addScaledVector(b,q),n=v.clone().sub(c).normalize();L.p.push(v.x,v.y,v.z);L.n.push(n.x,n.y,n.z);L.u.push(s*.5+.5,q*.5+.5)}L.i.push(o,o+1,o+2,o,o+2,o+3)}
 const G=k=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(k.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(k.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(k.u,2));g.setIndex(k.i);return g};
 return{wood:G(W),leaf:G(L),c}}
/* rumpun rumput: dua satah bersilang, normal ke atas */
function tuft(){const p=[],n=[],u=[],i=[];for(let k=0;k<2;k++){const a=k*1.57+.4,c=Math.cos(a)*.3,s=Math.sin(a)*.3,o=k*4;for(const[x,y]of[[-1,0],[1,0],[1,1],[-1,1]]){p.push(x*c,y*.42-.08,x*s);n.push(0,1,0);u.push(x*.5+.5,y)}i.push(o,o+1,o+2,o,o+2,o+3)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(i);return g}

/* ---------- sistem zarah GPU ---------- */
function particles(scene){const mk=(n,f,vs,fs,u={},o={})=>{const p=new Float32Array(n*3),s=new Float32Array(n*3);for(let i=0;i<n;i++){const[a,b]=f(i);p.set(a,i*3);s.set(b,i*3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('sd',new T.BufferAttribute(s,3));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:U.t,px:U.px,...u},vertexShader:'attribute vec3 sd;uniform float t,px;varying float a;varying vec3 k;'+vs,fragmentShader:'varying float a;varying vec3 k;'+fs,...o}),q=new T.Points(g,m);q.frustumCulled=false;scene.add(q);return m};
 const r=(i,j)=>H(i+.5,j+90);
 /* daun gugur di sekeliling pemain */
 const lf=mk(150,i=>[[r(i,1)*44,r(i,2)*7,r(i,3)*44],[r(i,4),r(i,5),r(i,6)]],'uniform vec3 me;void main(){vec3 p=position;float f=mod(p.y-t*(.45+sd.x*.4),7.);p.x+=t*.5+sin(t*1.1+sd.y*20.)*.7;p.z+=cos(t*.9+sd.z*20.)*.6;p.xz=mod(p.xz-me.xz,44.)-22.+me.xz;p.y=f+.7;a=smoothstep(0.,.7,f)*smoothstep(7.,6.,f);k=vec3(sd.y,t*(1.+sd.x*2.)+sd.z*6.,sd.z);vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=px*min(26.,190./-m.z);gl_Position=projectionMatrix*m;}',
  'void main(){vec2 p=gl_PointCoord-.5;float c=cos(k.y),s=sin(k.y);p=mat2(c,-s,s,c)*p;p.y/=.35+.3*abs(sin(k.y*.7));float d=length(vec2(p.x,p.y*(1.+1.2*abs(p.x))));if(d>.44)discard;vec3 q=k.x<.4?vec3(.95,.48,.16):k.x<.72?vec3(.42,.68,.2):vec3(1.,.72,.28);gl_FragColor=vec4(q*(1.-.35*step(abs(p.y),.04)),a);}',{me:{value:new T.Vector3()}});
 /* pancutan air pulau 6: lintasan balistik */
 const y0=3.3,fo=IS[5];mk(420,i=>[[fo[0],y0,fo[1]],[r(i,1),r(i,2),r(i,3)]],'void main(){float l=fract(t*.62+sd.x)*1.5,g=sd.y*6.2832,v=.55+sd.z*.75;vec3 p=position+vec3(cos(g)*v*l,(3.1-sd.z*.9)*l-4.4*l*l,sin(g)*v*l);p.y=max(p.y,1.75);a=smoothstep(1.5,1.1,l)*.7;k=vec3(1.);vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=px*min(18.,95./-m.z);gl_Position=projectionMatrix*m;}',
  'void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.85,1.15,1.25,smoothstep(.5,.1,d)*a);}');
 /* percikan bintang apabila mutiara diambil atau misi selesai */
 const bs=mk(130,i=>[[0,0,0],[r(i,1),r(i,2),r(i,3)]],'uniform vec3 at;uniform float t0;void main(){float l=t-t0,g=sd.x*6.2832,e=sd.y*1.5;vec3 p=at+vec3(cos(g)*cos(e),sin(e)*1.5,sin(g)*cos(e))*(1.+sd.z*2.2)*(1.-exp(-l*2.4))*.9;p.y-=l*l*.8;a=l<0.||l>1.8?0.:1.-l/1.8;k=mix(vec3(3.,1.9,.5),vec3(.7,2.6,2.3),step(.6,sd.z));vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=a>0.?px*min(30.,170./-m.z)*a:0.;gl_Position=projectionMatrix*m;}',
  'void main(){vec2 p=abs(gl_PointCoord-.5);float d=smoothstep(.5,0.,length(p))*.5+smoothstep(.06,0.,p.x*p.y*9.)*smoothstep(.5,.1,length(p));gl_FragColor=vec4(k,d*a);}',{at:{value:new T.Vector3()},t0:{value:-99}},{blending:T.AdditiveBlending});
 return{me:lf.uniforms.me.value,burst(x,y,z){bs.uniforms.at.value.set(x,y,z);bs.uniforms.t0.value=U.t.value}}}

/* ---------- bayang lembut: cari penghalang, kemudian tapis ikut jarak (PCSS) ---------- */
function softShadow(){const k='shadowmap_pars_fragment',s=T.ShaderChunk[k],a=s.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'),b=s.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )');if(a<0||b<a||s.includes('pcssA'))return;
 T.ShaderChunk[k]=s.slice(0,a)+`#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
 vec2 pT=vec2(1.)/shadowMapSize;float pcssA=6.2831*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))),pB=0.,pN=0.;
 for(int i=0;i<6;i++){float r=sqrt((float(i)+.5)/6.),g=float(i)*2.4+pcssA;float d=unpackRGBAToDepth(texture2D(shadowMap,shadowCoord.xy+vec2(cos(g),sin(g))*r*6.*pT));if(d<shadowCoord.z){pB+=d;pN+=1.;}}
 if(pN>5.5)shadow=0.;else if(pN>.5){float w=clamp((shadowCoord.z-pB/pN)*230.,1.3,7.);shadow=0.;for(int i=0;i<9;i++){float r=sqrt((float(i)+.5)/9.),g=float(i)*2.4+pcssA;shadow+=texture2DCompare(shadowMap,shadowCoord.xy+vec2(cos(g),sin(g))*r*w*pT,shadowCoord.z);}shadow/=9.;}
 `+s.slice(b)}

/* ---------- langit: serakan Rayleigh + Mie ---------- */
const SKY=`varying vec3 v;uniform float t,nt;uniform sampler2D n;uniform vec3 s,fc;void main(){vec3 d=normalize(v),S=normalize(s);float y=max(d.y,0.),mu=dot(d,S);
 if(nt>.5){vec3 c=mix(vec3(.008,.02,.075),fc*1.25,exp(-y*4.5));vec3 p=d*70.,q=floor(p);float h=fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453),r=length(fract(p)-.5-(vec3(h,fract(h*17.),fract(h*31.))-.5)*.5);
  c+=vec3(1.5,1.6,1.9)*step(.955,h)*smoothstep(.13+.1*fract(h*91.),.0,r)*(.65+.35*sin(t*(1.+h*3.)+h*400.))*smoothstep(.03,.25,d.y);
  vec3 X=normalize(cross(vec3(0.,1.,0.),S)),O=normalize(S+X*.03+vec3(0.,.012,0.));c+=vec3(3.,2.9,2.5)*smoothstep(.99905,.9992,mu)*(1.-smoothstep(.99905,.9993,dot(d,O)))+vec3(.16,.2,.34)*pow(max(mu,0.),40.);
  vec2 w=d.xz/(d.y+.16);float k=texture2D(n,w*.09+t*.0012).r*.65+texture2D(n,w*.23-t*.0008).r*.35;c=mix(c,vec3(.07,.1,.2)+vec3(.12,.14,.2)*pow(max(mu,0.),8.),smoothstep(.52,.72,k)*smoothstep(.02,.25,d.y)*.7);gl_FragColor=vec4(c,1.);return;}
 float am=1./(y+.09),sa=1./(S.y+.09);vec3 bR=vec3(.03,.115,.29);float bM=.012;
 vec3 sunT=exp(-(bR*.55+bM)*sa);float pR=.75*(1.+mu*mu),g=.78,pM=(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)*.25;
 vec3 ext=exp(-(bR+bM)*am),c=(bR*pR+bM*pM)/(bR+bM)*(1.-ext)*sunT*vec3(2.2,2.5,2.45);
 c=mix(c,fc,exp(-y*9.)*.85);c+=vec3(6.,4.4,2.6)*smoothstep(.99965,.9999,mu)+vec3(1.,.72,.4)*pow(max(mu,0.),180.)*.8;
 vec2 p=d.xz/(d.y+.16);float k=texture2D(n,p*.09+t*.0012).r*.65+texture2D(n,p*.23-t*.0008).r*.35,k2=texture2D(n,p*.09+t*.0012+S.xz*.02).r*.65+.17;
 float cl=smoothstep(.5,.68,k)*smoothstep(.02,.22,d.y);vec3 cc=mix(vec3(1.3,1.12,.98),vec3(.72,.86,1.02),clamp((k2-k+.12)*3.5,0.,1.))+pow(max(mu,0.),6.)*.6;gl_FragColor=vec4(mix(c,cc,cl*.8),1.);}`;

/* ---------- shader pascaproses ---------- */
const Zf='float Z(vec2 u){float k=texture2D(d,u).x;return nf.x*nf.y/(nf.y-k*(nf.y-nf.x));}vec3 P(vec2 u){float z=Z(u);return vec3((u*2.-1.)*tn*z,z);}float ign(vec2 p){return fract(52.9829*fract(dot(p,vec2(.06711,.00584))));}\n';
const SH={
/* r = AO, g = contact shadow (jejak sinar pendek ke arah matahari) */
ao:'varying vec2 v;uniform sampler2D d;uniform vec2 nf,tn;uniform vec3 sv;uniform float hq;\n'+Zf+`void main(){vec3 p=P(v);if(p.z>70.){gl_FragColor=vec4(1.);return;}vec3 n=normalize(cross(dFdx(p),dFdy(p)));if(n.z>0.)n=-n;float r=.75/p.z,o=0.;float j=ign(gl_FragCoord.xy),a=j*6.283;
 for(int i=0;i<14;i++){float f=(float(i)+.5)/14.;a+=2.4;vec3 q=P(v+vec2(cos(a),sin(a))*f*r/tn*.5)-p;float k=dot(q,q);o+=max(0.,dot(q,n)-.02-p.z*.002)/(k+.05)*step(k,1.6);}
 float c=0.;if(hq>.5&&p.z<32.&&dot(n,sv)>.05){for(int i=0;i<9;i++){vec3 q=p+n*.015+sv*(float(i)+.3+j)*.042;vec2 u=q.xy/(q.z*tn)*.5+.5;float e=q.z-Z(u);if(e>.015+p.z*.002&&e<.35){c=1.-float(i)/11.;break;}}c*=smoothstep(32.,20.,p.z);}
 gl_FragColor=vec4(clamp(1.-o*.085,.35,1.),1.-c,1.,1.);}`,
/* kabus bawah + cahaya volumetrik: berjalan sepanjang sinar mata dan menyemak peta bayang */
vol:'#include <packing>\nvarying vec2 v;uniform sampler2D d,sh,n;uniform vec2 nf,tn;uniform mat3 R;uniform mat4 sm;uniform vec3 cp,s,fc,sc;uniform float t;\n'+Zf+`void main(){vec3 p=P(v);float far=min(p.z,58.);vec3 dir=R*vec3((v*2.-1.)*tn,1.);float L=length(dir);float mu=dot(dir/L,s);float ph=.22+1.5*pow(max(mu*.5+.5,0.),7.);
 float st=far/14.,j=ign(gl_FragCoord.xy),T=1.;vec3 S=vec3(0.);
 for(int i=0;i<14;i++){vec3 w=cp+dir*(float(i)+j)*st;float m=texture2D(n,w.xz*.021+vec2(t*.006,t*.003)).r*.7+texture2D(n,w.xz*.06-vec2(t*.009,0.)).r*.3;
  float D=.0016+.034*smoothstep(.42,.72,m)*exp(-max(w.y,0.)*.95);vec4 q=sm*vec4(w,1.);vec2 e=abs(q.xy-.5);float vis=1.;if(max(e.x,e.y)<.49&&q.z<1.)vis=step(q.z-.002,unpackRGBAToDepth(texture2D(sh,q.xy)));
  float a=1.-exp(-D*st*L);S+=T*a*(fc*.78+sc*ph*vis);T*=1.-a;}
 gl_FragColor=vec4(S,T);}`,
/* sun shafts: kabur jejari dari kedudukan matahari pada skrin */
ray:'varying vec2 v;uniform sampler2D d;uniform vec2 nf,tn,c;uniform float k;\n'+Zf+`void main(){vec2 q=(c-v)*.72/22.,u=v+q*ign(gl_FragCoord.xy);float o=0.,w=1.;for(int i=0;i<22;i++){vec2 e=clamp(u,0.,1.);float g=exp(-length((e-c)*vec2(tn.x/tn.y,1.))*2.2);o+=step(200.,Z(e))*w*g;w*=.95;u+=q;}gl_FragColor=vec4(vec3(1.,.76,.44)*o/14.*k,1.);}`,
/* SSR: alfa sasaran utama menyimpan 1 - kekuatan pantulan permukaan */
ssr:'varying vec2 v;uniform sampler2D d,a;uniform vec2 nf,tn;\n'+Zf+`void main(){gl_FragColor=vec4(0.);float re=clamp(1.-texture2D(a,v).a,0.,1.);vec3 p=P(v);vec3 n=normalize(cross(dFdx(p),dFdy(p)));if(re<.03||p.z>45.)return;if(n.z>0.)n=-n;vec3 V=normalize(p),r=reflect(V,n);float F=.25+.75*pow(1.-max(dot(-V,n),0.),2.);
 float j=ign(gl_FragCoord.xy),s=.09;vec3 q=p+n*.03,o=q;float hit=0.;vec2 u=v;for(int i=0;i<22;i++){o=q;q+=r*s*(.6+j*.6);s*=1.17;if(q.z<.1)break;u=q.xy/(q.z*tn)*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float e=q.z-Z(u);if(e>.02&&e<s*2.+.3){hit=1.;break;}}
 if(hit<.5)return;for(int i=0;i<5;i++){vec3 m=(o+q)*.5;vec2 k=m.xy/(m.z*tn)*.5+.5;if(m.z>Z(k)+.01)q=m;else o=m;}u=q.xy/(q.z*tn)*.5+.5;vec2 e=smoothstep(vec2(0.),vec2(.1),u)*smoothstep(vec2(0.),vec2(.1),1.-u);
 gl_FragColor=vec4(min(texture2D(a,u).rgb,vec3(3.)),re*F*e.x*e.y);}`,
/* gabung + bloom + ACES + gred warna; lukisan watak diletakkan paling akhir tanpa diubah */
fin:`varying vec2 v;uniform sampler2D a,b,c,o,vo,ry,sr;uniform vec2 p,pa;uniform float ex,hq,tj;
 vec3 aces(vec3 x){const mat3 I=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),O=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=I*x;vec3 q=x*(x+.0245786)-.000090537,w=x*(.983729*x+.4329510)+.238081;return clamp(O*(q/w),0.,1.);}
 vec4 b4(sampler2D s){return(texture2D(s,v+p)+texture2D(s,v-p)+texture2D(s,v+vec2(p.x,-p.y))+texture2D(s,v+vec2(-p.x,p.y)))*.25;}
 void main(){vec3 c0=texture2D(a,v).rgb;
 /* penajaman tanpa bayang putih: kekal dalam julat jiran */
 {vec3 n=texture2D(a,v+vec2(0.,pa.y)).rgb,s=texture2D(a,v-vec2(0.,pa.y)).rgb,e=texture2D(a,v+vec2(pa.x,0.)).rgb,w=texture2D(a,v-vec2(pa.x,0.)).rgb,lo=min(c0,min(min(n,s),min(e,w))),hi=max(c0,max(max(n,s),max(e,w)));c0=clamp(c0+(c0-(n+s+e+w)*.25)*tj*2.,lo,hi);}
 if(hq>.5){vec4 r=b4(sr);c0=c0*(1.-r.a)+r.rgb*r.a;}
 vec2 s=b4(o).rg;c0*=mix(vec3(s.r),vec3(1.),vec3(.12,.06,.0))*mix(vec3(.5,.56,.68),vec3(1.),s.g);
 if(hq>.5){vec4 m=b4(vo);c0=c0*m.a+m.rgb+texture2D(ry,v).rgb;}c0+=texture2D(b,v).rgb*.13;
 c0=aces(c0*ex);c0=mix(c0*12.92,1.055*pow(c0,vec3(1./2.4))-.055,step(.0031308,c0));
 float g=dot(c0,vec3(.3,.6,.1));c0+=mix(vec3(-.008,.008,.022),vec3(.022,.008,-.016),smoothstep(.15,.8,g));
 float sa=max(c0.r,max(c0.g,c0.b))-min(c0.r,min(c0.g,c0.b));c0=mix(vec3(g),c0,1.3-.2*sa);c0=clamp(c0,0.,1.);c0=mix(c0,c0*c0*(3.-2.*c0),.24);
 c0*=1.-.26*pow(length(v-.5)*1.25,3.);vec4 h=texture2D(c,v);gl_FragColor=vec4(c0*(1.-h.a)+h.rgb,1.);}`};
return{textures,tree,tuft,particles,softShadow,SKY,SH}};
