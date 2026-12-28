/* PETA 3D — diorama pulau bulat: tebing, sungai, air terjun, jalan pasir, laut, perahu.
   Setiap mercu tanda mewakili satu pulau dalam dunia permainan, ikut turutan perjalanan. */
window.PETA=(T,{mat,put,inst,TX,U,H,fbm,ss,low})=>{
const R=16,S=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.5,400);
const POS=[[-3.9,-9.2],[4.9,-9.3],[11.3,-4.4],[10.7,3.9],[5,9.7],[-5,9.3],[-11.3,2],[-10.6,-5.6]];
const C0=[.6,-3.2],CS=1.25;
/* sungai: [x, z, separuh lebar] */
const RV=[[[.6,.2,.75],[-.4,1.7,.8],[.4,3.6,2],[.2,5.4,1],[-1.1,7.6,.75],[-.3,10.6,.85],[.5,13,1.15],[.9,17,1.5]],[[.4,3.6,1.6],[-2.6,4.2,.8],[-5.4,3.9,.65],[-8.2,5.2,.7],[-11.2,6.7,.85],[-15.5,8.2,1.1]]];
const seg=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.min(1,Math.max(0,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return[Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t),t]};
const river=(x,z)=>{let m=9;for(const L of RV)for(let i=0;i+1<L.length;i++){const[d,t]=seg(x,z,L[i],L[i+1]);m=Math.min(m,d-(L[i][2]+(L[i+1][2]-L[i][2])*t))}return m+(fbm(x*1.7+9,z*1.7)-.5)*.35};
/* jalan antara mercu tanda, melengkung sedikit ke luar */
const WAY=POS.map((p,i)=>{const q=POS[(i+1)%8],m=[(p[0]+q[0])/2*1.07,(p[1]+q[1])/2*1.07],o=[];for(let k=0;k<=14;k++){const t=k/14,u=1-t;o.push([u*u*p[0]+2*u*t*m[0]+t*t*q[0],u*u*p[1]+2*u*t*m[1]+t*t*q[1]])}return o});
const way=(x,z)=>{let m=9;for(const L of WAY)for(let i=0;i<14;i++)m=Math.min(m,seg(x,z,L[i],L[i+1])[0]);return m};
const rim=a=>R*(1+.022*Math.sin(a*3+1)+.016*Math.sin(a*7)+.01*Math.sin(a*13));
const hill=(x,z)=>{const q=Math.hypot(x,z)/rim(Math.atan2(z,x)),r=river(x,z);let h=.62+(fbm(x*.4,z*.4)-.45)*.75*ss(1.4,3.2,r)*ss(1,.8,q);for(const p of POS)h+=(.62-h)*ss(2.7,1.7,Math.hypot(x-p[0],z-p[1]));h+=(.62-h)*ss(1.1,.5,way(x,z));h+=(.05-h)*ss(.28,-.3,r);return h-.14*ss(.955,1,q)};
/* ---------- tanah ---------- */
const col=x=>new T.Color(x),G1=col('#6fc02a'),G2=col('#a6dd3c'),G3=col('#4f9f2b'),SA=col('#e2a05a'),SB=col('#f3cc85'),BE=col('#1b8fa8'),RK=[col('#c9854a'),col('#a5602f'),col('#7c4526'),col('#5c3524')];
{const nr=low?70:104,ns=low?180:280,p=[],c=[],uv=[],id=[],k=new T.Color();
 for(let j=0;j<=nr;j++)for(let i=0;i<=ns;i++){const a=i/ns*6.2832,q=Math.pow(j/nr,.8)*rim(a),x=Math.cos(a)*q,z=Math.sin(a)*q,h=hill(x,z),r=river(x,z);p.push(x,h,z);uv.push(x*.35,z*.35);
  const n=fbm(x*.9,z*.9);k.copy(G1).lerp(G2,ss(.35,.65,n)).lerp(G3,ss(.62,.8,fbm(x*.5+20,z*.5)));let s=ss(.75,.35,way(x,z)+(n-.5)*.4);for(const o of POS)s=Math.max(s,ss(2.35,1.8,Math.hypot(x-o[0],z-o[1])+(n-.5)*1.3));k.lerp(SA,s).lerp(SB,ss(.5,.15,r)*.9);k.lerp(BE,ss(.1,-.35,r));k.lerp(G3,ss(.95,1,j/nr)*.35*(1-s));c.push(k.r,k.g,k.b)}
 for(let j=0;j<nr;j++)for(let i=0;i<ns;i++){const a=j*(ns+1)+i,b=a+ns+1;id.push(a,a+1,b,b,a+1,b+1)}
 const top=(j=>p.slice(j*(ns+1)*3,(j+1)*(ns+1)*3))(nr);
 const mk=(p,c,uv,id,m)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(id);g.computeVertexNormals();const o=new T.Mesh(g,m);o.receiveShadow=o.castShadow=true;S.add(o)};
 const ma=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,normalMap:TX.grass.nrm,normalScale:new T.Vector2(.35,.35)});mk(p,c,uv,id,ma);
 /* dinding tebing berlapis di tepi pulau */
 const P=[],Cc=[],V=[],I=[],n=9;for(let j=0;j<=n;j++)for(let i=0;i<=ns;i++){const x=top[i*3],y=top[i*3+1],z=top[i*3+2],t=j/n,a=i/ns*6.2832,f=1+.012*Math.sin(t*3.14)+(H(j,3)-.5)*.018*(j>0&&j<n)+.012*(fbm(Math.cos(a)*9+j,Math.sin(a)*9)-.5)-t*.03;P.push(x*f,y-t*(y+2),z*f);V.push(a*8,t*1.4);const b=t*3.2+fbm(Math.cos(a)*6,Math.sin(a)*6)*.7,q=Math.min(3,Math.floor(b));k.copy(j?RK[q]:G3);Cc.push(k.r,k.g,k.b)}
 for(let j=0;j<n;j++)for(let i=0;i<ns;i++){const a=j*(ns+1)+i,b=a+ns+1;I.push(a,a+1,b,b,a+1,b+1)}mk(P,Cc,V,I,new T.MeshStandardMaterial({vertexColors:true,roughness:.9,normalMap:TX.stone.nrm,normalScale:new T.Vector2(.7,.7)}))}
/* ---------- air ---------- */
const dk={value:new T.Vector3(1,1,1)},gc={value:new T.Vector3(3,2.8,2.4)};
const NOI='uniform float t;uniform vec3 dk,gc,s;varying vec3 w;vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}float web(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=h2(i+g);o=.5+.42*sin(t*.8+6.283*o);float d=length(g+o-f);if(d<a){b=a;a=d;}else b=min(b,d);}return 1.-smoothstep(0.,.13,b-a);}\n';
const VS='varying vec3 w;varying vec2 v;void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}';
const wm=(f,o={})=>new T.ShaderMaterial({uniforms:{t:U.t,dk,gc,s:U.sun,n:{value:TX.noise}},vertexShader:VS,fragmentShader:NOI+'uniform sampler2D n;varying vec2 v;'+f,...o});
const sea=new T.Mesh(new T.CircleGeometry(190,72),wm(`void main(){float r=length(w.xz),a=atan(w.z,w.x),e=r-16.*(1.+.022*sin(a*3.+1.)+.016*sin(a*7.)+.01*sin(a*13.))*.975;vec2 q=w.xz+vec2(sin(w.z*.35+t*.4),cos(w.x*.3+t*.35))*.5;
 vec3 c=mix(vec3(.05,.52,.68),vec3(.006,.17,.36),smoothstep(0.,17.,e+texture2D(n,w.xz*.03).r*5.));float k=web(q*.36)*.6+web(q*.8+4.)*.32;c+=vec3(.13,.45,.55)*k*(.3+.7*texture2D(n,w.xz*.02+t*.004).r)*exp(-max(e,0.)*.016);
 float f=smoothstep(.75+.3*sin(a*30.+t)*.5,.1,abs(e-.35-.3*sin(t*.9+a*5.)))+smoothstep(.22,.0,abs(e-1.7-.35*sin(t*.7+a*8.)))*.5*texture2D(n,w.xz*.12).r;c=mix(c,vec3(.95,1.05,1.05),clamp(f,0.,.9));
 float ro=exp(-pow(length(w.xz-vec2(1.,17.6))/1.7,2.));c=mix(c,vec3(1.1),ro*(.45+.4*texture2D(n,w.xz*.22+vec2(0.,-t*.3)).r));
 vec3 V=normalize(cameraPosition-w),N=normalize(vec3(texture2D(n,w.xz*.11+t*.01).r-.5,2.6,texture2D(n,w.xz*.13-t*.012).r-.5));c+=gc*.5*pow(max(dot(reflect(-V,N),normalize(s)),0.),90.);gl_FragColor=vec4(c*dk,1.);}`));
sea.rotation.x=-Math.PI/2;sea.position.y=-1.5;S.add(sea);
const FLOW=`void main(){vec2 q=v*vec2(1.,1.);float a=texture2D(n,vec2(v.x*.6,v.y*.22-t*FS)).r,b=texture2D(n,vec2(v.x*1.3+.4,v.y*.5-t*FS*1.6)).r;float l=smoothstep(.54,.72,a*.6+b*.4);vec3 c=mix(vec3(.05,.5,.66),vec3(.75,1.05,1.12),l*FK);c+=vec3(.5,.65,.7)*FE;gl_FragColor=vec4(c*dk,1.);}`;
const ribbon=(P,m)=>{const p=[],uv=[],id=[],n=6;let L=0;P.forEach((q,j)=>{const a=P[Math.max(0,j-1)],b=P[Math.min(P.length-1,j+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;if(j)L+=Math.hypot(q[0]-P[j-1][0],q[1]-P[j-1][1],(q[3]??0)-(P[j-1][3]??0));for(let i=0;i<=n;i++){const u=(i/n*2-1)*(q[2]+.55);p.push(q[0]+nx*u,q[3]??.33,q[1]+nz*u);uv.push((i/n-.5)*q[2]*2,L)}});for(let j=0;j+1<P.length;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;id.push(a,a+1,b,b,a+1,b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(id);const o=new T.Mesh(g,m);S.add(o);return o};
const fine=(L,cut)=>{const c=new T.CatmullRomCurve3(L.map(q=>new T.Vector3(q[0],q[2],q[1]))),o=[];for(let i=0;i<=70;i++){const q=c.getPoint(i/70);if(Math.hypot(q.x,q.z)>rim(Math.atan2(q.z,q.x))*cut)break;o.push([q.x,q.z,q.y])}return o};
const flow=(fs,fk,fe)=>wm(FLOW.replaceAll('FS',fs).replaceAll('FK',fk).replaceAll('FE',fe),{side:T.DoubleSide});
const ends=RV.map(L=>{const f=fine(L,.985),m=flow('.16','.55','0.');ribbon(f,m);const e=f.at(-1),d=f.at(-4),l=Math.hypot(e[0]-d[0],e[1]-d[1]),ux=(e[0]-d[0])/l,uz=(e[1]-d[1])/l,w=e[2];
 ribbon([[0,.33],[.3,.27],[.55,.02],[.72,-.5],[.85,-1.1],[1.05,-1.44],[1.7,-1.47]].map(([k,y],i)=>[e[0]+ux*k,e[1]+uz*k,w*(1+i*.05),y]),flow('.42','.95','smoothstep(1.2,2.6,v.y)*.45'));return[e[0]+ux,e[1]+uz]});
/* ---------- mercu tanda ---------- */
const at=(i,s,o={})=>({x:POS[i][0],y:.58,z:POS[i][1],s,...o}),face=i=>Math.atan2(POS[i][0]*.35,8);
put('masjid',[at(0,.6)],S);put('pokok',[at(1,.55)],S);put('gerbang',[at(2,.62,{ry:-.35})],S,{kubah:'biru'});put('gerbang',[at(3,.72,{ry:-.3})],S);put('pancutan',[at(5,.62)],S);put('masjid',[at(6,.5,{ry:.35})],S,{kubah:'biru'});
{const bk=[],rh=[],c=['#c8463c','#1d7f86','#e9a92f','#4c8f4a','#8a4f2e'];for(const[i,n]of[[4,4],[7,3]]){let y=.58;for(let k=0;k<n;k++){const s=.72*(1-k*.09);bk.push({x:POS[i][0],y,z:POS[i][1],ry:k*.5+.2,s:[s,.72,s],c:c[k+(i>4)]});y+=.46}rh.push({x:POS[i][0],y:y-.02,z:POS[i][1],ry:.6,s:.85,c:'#8a2f28'})}put('buku',bk,S,{tint:'kulit'});put('rehal',rh,S,{tint:'kulit'})}
put('airterjun',[{x:C0[0],y:.42,z:C0[1],s:CS}],S);put('rumahapi',[{x:14.1,y:.42,z:-.3,s:1.05}],S);put('batuan',[{x:8.4,y:.5,z:-8.4,s:1.05},{x:6.7,y:.5,z:-3.2,s:.8,ry:2},{x:-14.1,y:.4,z:-1.6,s:.7,ry:1}],S,{});put('pondok',[{x:-6.6,y:.6,z:-1.3,s:1,ry:.5,c:'#d98a35'},{x:7.1,y:.6,z:5.9,s:1,ry:-.5,c:'#3d8f9a'},{x:-1.9,y:.6,z:12.2,s:.9,ry:.3,c:'#c9593a'}],S,{tint:'genting'});
/* jambatan kecil di tempat jalan melintasi sungai */
{const pl=[],po=[];for(const L of WAY)for(let i=0;i<14;i++)for(let k=0;k<4;k++){const t=k/4,x=L[i][0]+(L[i+1][0]-L[i][0])*t,z=L[i][1]+(L[i+1][1]-L[i][1])*t,r=river(x,z);if(r<.45){const ry=Math.atan2(L[i+1][0]-L[i][0],L[i+1][1]-L[i][1]),y=.62+.32*ss(.45,-.8,r);pl.push({x,y,z,ry});if(k%2==0)for(const s of[-1,1])po.push({x:x+Math.cos(ry)*s*.52,y:y+.14,z:z-Math.sin(ry)*s*.52})}}
 inst(new T.BoxGeometry(1.1,.08,.27),mat('#c98a4c',{b:1}),pl,S);inst(new T.CylinderGeometry(.04,.05,.42,6),mat('#7c4c2a',{b:0}),po,S)}
/* ---------- tumbuhan ---------- */
{const ce=[],po=[],ke=[],ro=[],fl=[],free=(x,z,g)=>{const q=Math.hypot(x,z)/rim(Math.atan2(z,x));return q<.95&&river(x,z)>.45+g*.3&&way(x,z)>.75+g*.2&&Math.hypot(x-C0[0],z-C0[1])>3.7+g&&POS.every(p=>Math.hypot(x-p[0],z-p[1])>2.5+g*.3)&&[[14.1,-.3,1.4],[8.4,-8.4,1.9],[6.7,-3.2,1.5],[-14.1,-1.6,1.3],[-6.6,-1.3,1.2],[7.1,5.9,1.2],[-1.9,12.2,1.1]].every(o=>Math.hypot(x-o[0],z-o[1])>o[2])};
 const all=[],put1=(l,x,z,s,d)=>{if(!free(x,z,s*.3)||all.some(p=>Math.hypot(p[0]-x,p[1]-z)<d))return;all.push([x,z]);l.push({x,y:hill(x,z)-.03,z,s,ry:H(x*3,z*5)*6.3})};
 for(const[cx,cz,n,r]of[[-7.6,-8.6,16,2.2],[3.4,-5.8,14,2],[8,.4,18,2.3],[-3.4,-3.6,12,1.7],[-7,6.6,8,1.4],[4.6,5.9,8,1.5]])for(let i=0;i<n*3;i++){const a=H(i,cx)*6.283,q=Math.sqrt(H(cz,i))*r;put1(ce,cx+Math.cos(a)*q,cz+Math.sin(a)*q,.8+H(i,9)*.5,.62)}
 for(const[cx,cz,n,r]of[[-.4,-11.6,12,2.6],[4.2,1.2,12,2],[-4.6,.9,12,1.9],[8.2,8.8,9,1.8],[-8.6,10.2,7,1.6]])for(let i=0;i<n*3;i++){const a=H(i,cx+3)*6.283,q=Math.sqrt(H(cz+1,i))*r;put1(po,cx+Math.cos(a)*q,cz+Math.sin(a)*q,.85+H(i,4)*.5,.8)}
 for(let i=0;i<150;i++){const a=H(i,31)*6.283,q=.86+H(i,32)*.08;if(ke.length<20)put1(ke,Math.cos(a)*rim(a)*q,Math.sin(a)*rim(a)*q,.8+H(i,33)*.4,1.5)}
 for(let i=0;i<260;i++){const a=H(i,41)*6.283,q=Math.sqrt(H(i,42))*15,x=Math.cos(a)*q,z=Math.sin(a)*q;if(!free(x,z,0))continue;(i%4?fl:ro).push({x,y:hill(x,z)+(i%4?.05:0),z,s:i%4?.6+H(i,5)*.8:.12+H(i,6)*.16,ry:i,c:i%4?['#ff8fa8','#ffe066','#ffffff','#ff9f4a'][i%5%4]:'#c9c2b6'})}
 put('cemara',ce,S);put('pohon',po,S);put('kelapa',ke,S);inst(new T.IcosahedronGeometry(1,1),mat('#ffffff',{b:1}),ro,S);inst(new T.IcosahedronGeometry(.09,0),mat('#ffffff',{b:0}),fl,S,false)}
/* ---------- laut: perahu, jerung, awan ---------- */
const grp=(n,s,o)=>{const g=new T.Group();g.scale.setScalar(s);put(n,[{x:0,y:0,z:0}],g,o);S.add(g);return g};
const boats=[[grp('perahu',1.35),21.5,.62,.018],[grp('perahu',1),25,3.6,-.014]];const sh=[[23,2.4,.05,1.25],[21,.1,-.06,1],[25,4.5,.045,1.4]].map(([r,a,v,s])=>{const g=grp('jerung',s),b=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:'#04283f',transparent:true,opacity:.42,depthWrite:false}));b.rotation.x=-Math.PI/2;b.scale.set(2.1,.55,1);b.position.y=.03;g.add(b);return[g,r,a,v]});
const cl=[],cm=new T.MeshStandardMaterial({color:'#fff',roughness:1,emissive:'#9fb6c8',emissiveIntensity:.35});for(let i=0;i<7;i++){const g=new T.Group(),a=i*.9+.3;for(let k=0;k<4;k++){const b=new T.Mesh(new T.IcosahedronGeometry(.7+H(i,k)*.55,3),cm);b.position.set((k-1.5)*.95,H(k,i)*.35,(H(i,k+5)-.5)*.7);b.scale.y=.62;g.add(b)}g.position.set(Math.cos(a)*(21+H(i,8)*9),5.6+H(i,2)*2,Math.sin(a)*(21+H(i,8)*9)-3);S.add(g);cl.push(g)}
/* ---------- cahaya ---------- */
const he=new T.HemisphereLight('#d8f2ff','#8a7a4a',1.6),su=new T.DirectionalLight('#fff1d6',3.3);su.castShadow=true;su.shadow.mapSize.set(low?1024:2048,low?1024:2048);Object.assign(su.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:10,far:90});su.shadow.bias=-.0008;su.shadow.normalBias=.06;S.add(he,su,su.target);
/* pelita kecil pada setiap mercu tanda, menyala pada waktu malam */
const pel=POS.map(p=>{const l=new T.PointLight('#ffb866',0,5.5,1.4);l.position.set(p[0],2.6,p[1]+1.7);return l});pel.slice(0,low?0:8).forEach(l=>S.add(l));
/* ---------- kamera ---------- */
const st={y:.12,p:.78,d:50,tx:0,tz:.6},to={y:.12,p:.78,d:50,tx:0,tz:.6};let asp=1,sel=-1;
const far=()=>Math.min(92,Math.max(47,16.8/(.325*asp)));
const place=()=>{const c=Math.cos(st.p);cam.position.set(st.tx+Math.sin(st.y)*c*st.d,Math.sin(st.p)*st.d,st.tz+Math.cos(st.y)*c*st.d);cam.lookAt(st.tx,.6,st.tz);cam.updateMatrixWorld()};
const me=new T.Vector3();
return{scene:S,cam,POS,get sel(){return sel},
 mode(n,M){su.color.set(M.c);su.intensity=M.i*.95;he.color.set(M.hs);he.groundColor.set(M.hg);he.intensity=M.hi*(M.nt?1.15:n==='senja'?1.45:1);dk.value.set(...M.dk);if(M.nt)dk.value.multiplyScalar(1.15);gc.value.set(...M.gc);su.position.copy(U.sun.value).multiplyScalar(46);cm.emissiveIntensity=M.nt?.04:.35;cm.color.set(M.nt?'#52648c':n==='senja'?'#ffd0b0':'#fff');pel.forEach(l=>l.intensity=M.nt?13:0)},
 resize(w,h){asp=w/h;cam.aspect=asp;cam.updateProjectionMatrix();if(sel<0)to.d=far()},
 focus(i){const snap=sel===-1&&i===-1;sel=i;if(i<0)Object.assign(to,{d:far(),tx:0,tz:asp<1?1.5:.6,p:.78});else Object.assign(to,{d:asp<1?30:24,tx:POS[i][0]+(asp<1?0:document.documentElement.dir==='rtl'?-2.6:2.6),tz:POS[i][1]+(asp<1?4.2:.6),p:.66,y:Math.max(-.35,Math.min(.35,POS[i][0]*.02))});if(snap){Object.assign(st,to,{d:to.d*1.35,y:to.y-.7})}},
 drag(dx,dy){to.y-=dx*.005;to.p=Math.min(1.3,Math.max(.34,to.p+dy*.004))},zoom(k){to.d=Math.min(far()*1.25,Math.max(14,to.d*k))},
 /* kedudukan skrin untuk label DOM */
 screen(i,y=3.9){me.set(POS[i][0],y,POS[i][1]).project(cam);return[me.x*.5+.5,-.5*me.y+.5]},
 update(dt){const k=1-Math.exp(-dt*3.6);for(const q in st)st[q]+=(to[q]-st[q])*k;place();const t=U.t.value;for(const[g,r,a,v]of boats){const b=a+t*v;g.position.set(Math.cos(b)*r,-1.22+Math.sin(t*1.1+a)*.09,Math.sin(b)*r);g.rotation.set(Math.sin(t*.9+a)*.05,-b-Math.PI/2*(v>0?1:-1),Math.sin(t*1.2+a)*.05)}
  for(const[g,r,a,v]of sh){const b=a+t*v,q=r+Math.sin(t*.25+a)*1.5;g.position.set(Math.cos(b)*q,-1.47+Math.sin(t*.7+a)*.1,Math.sin(b)*q);g.rotation.y=-b-Math.PI/2*(v>0?1:-1)+Math.PI+Math.sin(t*1.7+a)*.08}
  cl.forEach((g,i)=>{g.position.x+=Math.sin(t*.1+i)*.003;g.visible=cam.position.distanceTo(g.position)>st.d*.86})}}};
