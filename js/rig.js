/* RANGKA GERAKAN 2D — lukisan asal watak digerakkan oleh sendi (pinggul, lutut, bahu, leher).
   Tiada lukisan baharu: setiap piksel datang daripada gambar guru, hanya kedudukannya digerakkan.
   RIG[id] = [depan, sisi, belakang], semua nisbah kepada saiz satu pose.
   depan/belakang: [paras potong kaki, garis tengah, paras hujung tangan, tepi dalam lengan kiri, kanan, tepi kaki kiri, kanan]
   sisi: [kasut kiri, kanan, kaki kiri, kanan, badan kiri, kanan]
   jenis: 0 seluar, 1 kaki di bawah sarung atau baju labuh, 2 kain labuh (kasut sahaja kelihatan) */
window.RIG=(()=>{const D={
1:[[.158,.5,.237,.202,.801,.25,.754],[.232,.588,.331,.592,.232,.647],[.158,.485,.234,.199,.801,.25,.75]],
2:[[.158,.502,.237,.203,.804,.251,.756],[.229,.587,.328,.59,.232,.646],[.158,.491,.234,.199,.804,.251,.753]],
3:[[.212,.495,.228,.213,.781,.291,.703],[.459,.766,.441,.694,.402,.745],[.209,.505,.222,.219,.787,.297,.709]],
4:[[.047,.468,.246,.206,.731,.266,.67],[.438,.711,.436,.708,.355,.751],[.038,.532,.243,.269,.794,.332,.734]],
5:[[.149,.498,.207,.207,.793,.26,.74],[.439,.768,.433,.699,.382,.752],[.146,.484,.201,.207,.796,.26,.74]],
6:[[.053,.501,.255,.211,.795,.325,.681],[.442,.713,.444,.702,.351,.766],[.044,.5,.243,.199,.804,.322,.678]],
7:[[.047,.503,.267,.21,.734,.272,.672],[.281,.553,.284,.553,.222,.654],[.044,.559,.258,.266,.799,.337,.725]],
8:[[.221,.483,.225,.209,.758,.265,.702],[.268,.556,.321,.576,.262,.609],[.215,.518,.219,.248,.791,.301,.738]],
9:[[.218,.5,.222,.226,.774,.288,.715],[.285,.589,.342,.599,.292,.633],[.218,.502,.222,.229,.774,.288,.715]],
10:[[.23,.498,.249,.173,.827,.262,.738],[.238,.558,.299,.575,.265,.595],[.227,.503,.246,.173,.83,.262,.745]],
11:[[.047,.5,.261,.22,.783,.283,.717],[.283,.576,.283,.576,.243,.678],[.041,.5,.261,.217,.78,.289,.707]],
12:[[.047,.5,.267,.224,.779,.293,.707],[.283,.576,.287,.576,.246,.679],[.041,.503,.261,.218,.785,.299,.707]],
13:[[.053,.5,.297,.146,.854,.272,.728],[.28,.623,.291,.619,.224,.754],[.05,.5,.294,.149,.854,.272,.728]],
14:[[.053,.5,.297,.142,.854,.273,.727],[.277,.622,.288,.622,.221,.753],[.05,.498,.294,.146,.854,.27,.727]],
15:[[.233,.5,.237,.196,.807,.237,.763],[.193,.581,.27,.596,.237,.622],[.233,.498,.234,.2,.8,.233,.763]],
16:[[.218,.505,.225,.231,.782,.292,.721],[.263,.577,.308,.583,.269,.609],[.212,.5,.219,.224,.776,.282,.718]],
17:[[.227,.502,.231,.204,.796,.246,.754],[.221,.589,.293,.6,.25,.625],[.227,.498,.228,.207,.789,.246,.75]],
18:[[.224,.5,.24,.194,.806,.283,.717],[.234,.53,.296,.543,.257,.563],[.221,.5,.234,.197,.806,.283,.72]]};
/* mata: [x kiri, x kanan, y, separuh tinggi, separuh lebar] pandangan depan, kemudian [x, y, separuh tinggi, separuh lebar] pandangan sisi.
   Kelipan memampatkan lukisan mata yang asal, tiada kelopak baharu dilukis */
const EYE={1:[[.31,.71,.679,.05,.12],[.21,.676,.048,.12]],2:[[.31,.71,.679,.05,.12],[.21,.676,.048,.12]],3:[[.31,.68,.639,.063,.12],[.77,.637,.062,.1]],4:[[.27,.66,.689,.059,.12],[.76,.683,.055,.1]],5:[[.31,.72,.647,.051,.12],[.805,.643,.053,.085]],6:[[.32,.67,.683,.063,.11],[.815,.674,.061,.07]],
7:[[.3,.65,.699,.05,.11],[.235,.697,.052,.1]],8:[[.31,.68,.647,.055,.12],[.24,.646,.054,.11]],9:[[.32,.68,.633,.045,.11],[.26,.633,.045,.1]],10:[[.31,.7,.663,.057,.12],[.215,.659,.055,.11]],11:[[.31,.71,.697,.054,.12],[.245,.697,.053,.1]],12:[[.32,.7,.701,.047,.1],[.21,.696,.046,.08]],
13:[[.32,.67,.766,.036,.11],[.25,.767,.034,.09]],14:[[.33,.68,.763,.035,.085],[.265,.766,.032,.065]],15:[[.31,.7,.686,.044,.11],[.195,.686,.043,.1]],16:[[.32,.7,.646,.053,.12],[.235,.646,.051,.1]],17:[[.31,.73,.683,.04,.09],[.2,.68,.038,.075]],18:[[.32,.68,.649,.055,.12],[.21,.646,.053,.11]]};
const kind=i=>[1,2,5].includes(i)?1:[4,6,7,11,12,13,14].includes(i)?2:0;
/* bahagian: 0 kaki jauh/kiri, 1 kaki dekat/kanan, 2 badan. Dilukis mengikut turutan ini */
function geometry(T,w,h){const p=[],u=[],b=[],ix=[];const grid=(part,nx,ny,top)=>{const o=p.length/3;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=i/nx,y=j/ny*top;p.push((x-.5)*w,y*h,0);u.push(x,y);b.push(part)}for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=o+j*(nx+1)+i,c=a+nx+1;ix.push(a,a+1,c,c,a+1,c+1)}};
 grid(0,10,20,.32);grid(1,10,20,.32);grid(2,32,44,1);grid(3,20,24,.5);grid(4,20,24,.5);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('part',new T.Float32BufferAttribute(b,1));g.setIndex(ix);g.boundingSphere=new T.Sphere(new T.Vector3(0,h/2,0),h);return g}
/* pose uniform: vw 0 depan 1 sisi 2 belakang; am 0..1 berjalan; rn 0..1 berlari; ph fasa langkah; br nafas */
const uniforms=T=>({vw:{value:0},dir:{value:-1},kd:{value:0},asp:{value:.4},wh:{value:2.25},cut:{value:new T.Vector4()},arm:{value:new T.Vector4()},am:{value:0},rn:{value:0},ph:{value:0},br:{value:0},flip:{value:0},tb:{value:0},th:{value:0},eye:{value:new T.Vector4()},ew:{value:.1},bk:{value:0},gl:{value:1}});
const VERT=`attribute float part;varying vec2 v;varying float z,pt;uniform float vw,dir,kd,asp,wh,am,rn,ph,br,flip,tb,th;const float wv=0.;uniform vec4 cut,arm;
/* pusingan 3D: gambar dibalut pada bentuk silinder, jadi muka dan butiran baju bergerak ke arah pusingan */
float turn(float x,float y){float hw=smoothstep(.43,.55,y),a=mix(tb,th,hw),R=asp*mix(.3,.5,hw),t=clamp(x/R,-1.,1.);return x*mix(1.,cos(a),mix(.62,.34,hw))+R*mix(.42,.5,hw)*(1.-t*t-.42)*sin(a);}
vec2 rot(vec2 p,vec2 c,float a){p-=c;float s=sin(a),k=cos(a);return c+vec2(k*p.x-s*p.y,s*p.x+k*p.y);}
float dn(float a,float b,float x){return 1.-smoothstep(b,a,x);} /* 1 di bawah b, 0 di atas a */
vec2 pose(vec2 q){float side=vw>.5&&vw<1.5?1.:0.,sg=vw>1.5?-1.:1.;float A=kd>1.5?.42:.62;A*=1.+.3*rn;float hip=kd>1.5?.2:cut.x+(kd>.5?.07:.03);
 vec2 p=vec2((q.x-.5)*asp,q.y);float f=ph+(part<.5?3.14159:0.),S=sin(f),C=cos(f);
 /* badan turun apabila kaki terbuka: kaki yang berpijak kekal di tanah */
 float bob=-hip*(1.-cos(A*sin(ph)))*(side>.5?(kd>1.5?.45:.72):.35)*am+rn*am*.045*abs(cos(ph));
 if(part<1.5){
  if(side>.5){vec2 H=vec2((mix(cut.z,cut.w,.5)-.5)*asp,hip);float th=S*A*am,kn=(.12+(kd>1.5?.35:1.05)*pow(max(C,0.),1.3)*(1.+.35*rn))*am;
   float yk=hip*.5;if(kd<1.5)p=rot(p,vec2(H.x,yk),-dir*kn*dn(yk+.035,yk-.035,q.y));else p.y+=.034*max(C,0.)*am;
   float w=kd<.5?dn(cut.x,cut.x-.09,q.y):1.;p=rot(p,H,dir*th*w);
   p=rot(p,vec2(p.x,.03),0.);}
  else{float w=kd<.5?dn(cut.x,0.,q.y):1.;float lift=(.085+.03*rn)*max(C,0.)*am,near=S*sg*am;
   if(kd>1.5){p.y+=lift*.5+max(0.,-near)*.01;p.x+=(part<.5?-1.:1.)*.008*am*max(C,0.);}else{float yy=cut.x+.02;p.y+=(lift-near*.014)*w*clamp((yy-q.y)/yy+.15,0.,1.);}
   p.x+=(part<.5?1.:-1.)*.012*am*w-near*.005;p.x=mix(p.x,(p.x)*(1.+near*.07),w);}
 }else{
  float up=smoothstep(cut.x,cut.x+.16,q.y),hd=smoothstep(.45,.56,q.y);float st=sin(ph);
  float yr=dn(arm.w,arm.z+.02,q.y)*smoothstep(arm.z-.06,arm.z-.015,q.y)*smoothstep(cut.x,cut.x+.035,q.y);
  if(side>.5){float g=(q.x-arm.x)/.12;float w=exp(-g*g)*yr;p.x+=-dir*st*w*(.075+.03*rn)*am;p.y+=abs(st)*w*(.02+.012*rn)*am;
   p=rot(p,vec2(0.,cut.x),-dir*(.06+.12*rn+.018*sin(ph*2.))*am*up);p=rot(p,vec2(0.,.5),dir*(.04+.08*rn+.045*sin(ph*2.+.9))*am*hd);
   if(kd>.5)p.x=mix(p.x,(p.x)*(1.+.2*abs(st)),am*dn(cut.x+.2,cut.x,q.y));if(kd>.5)p.x+=dir*st*.016*am*dn(cut.x+.17,cut.x,q.y)*(q.x-mix(cut.z,cut.w,.5)>0.?-1.:1.)*dir;}
  else{float L=smoothstep(arm.x+.022,arm.x-.03,q.x),R=smoothstep(arm.y-.022,arm.y+.03,q.x);
   /* lengan depan dan belakang ialah kepingan sendiri: berputar pada bahu, siku membengkok, lengan yang ke hadapan memendek */
   if(part>2.5){float l=part<3.5?1.:-1.,sw=st*sg*l,lw=dn(.43,.3,q.y),el=dn(.33,.27,q.y);vec2 B=vec2(((l>0.?arm.x:arm.y)-.5)*asp+l*.012,.43);
    float a=am*(.13+.3*max(sw,0.)+.17*max(-sw,0.)+.14*rn)+(1.-am)*(.035+.03*sin(br+l*.4))+wv*(l<0.?1.:0.);
    p.y=mix(p.y,B.y+(p.y-B.y)*(1.-am*(.2*max(sw,0.)+.05*max(-sw,0.))),lw);p=rot(p,B,-l*a*lw);
    p=rot(p,B+vec2(-l*.03,-.13),l*am*(.5*max(sw,0.)+.35*rn)*el);}
   p.x+=.022*sin(ph)*up*am;p=rot(p,vec2(0.,cut.x),.042*sin(ph)*up*am);p=rot(p,vec2(0.,.5),-.07*sin(ph-.35)*hd*am);
   if(kd>.5){float hm=dn(cut.x+.22,cut.x,q.y);p.x+=.026*sin(ph-.6)*am*hm;p.y+=am*hm*.022*max(0.,st*sg*(q.x-.5)*4.);}}
  p.y+=am*(.012+.01*rn)*cos(ph*2.)*up;
  p.y+=.007*sin(ph*2.-.7)*hd*am;
  /* berdiri: bernafas, menoleh kecil, berat badan beralih */
  float id=1.-am;p.y+=id*.009*sin(br)*smoothstep(.22,.5,q.y);p.x+=id*.012*sin(br*.37)*up;p=rot(p,vec2(0.,.5),id*.045*sin(br*.43+1.)*hd);
 }
 p.y+=bob;p.x=turn(p.x,q.y);return p;}
void main(){v=uv;pt=part;vec2 p=pose(uv);if(flip>.5)p.x=-p.x;vec4 m=modelViewMatrix*vec4(p*wh,0.,1.);z=-m.z;gl_Position=projectionMatrix*m;}`;
/* potong bahagian supaya kaki dan badan tidak dilukis dua kali */
const CLIP=`bool sd=vw>.5&&vw<1.5,ay=!sd&&v.y<.43&&v.y>arm.z-.03;if(pt>2.5){if(!ay||v.y<cut.x||(pt<3.5?v.x>arm.x+.004:v.x<arm.y-.004))discard;}else if(pt>1.5){if(v.y<cut.x)discard;if(ay&&(v.x<arm.x||v.x>arm.y))discard;}else{if(v.y>cut.x+(kd<.5?.004:kd<1.5?.05:.006))discard;if(v.y>cut.x&&(v.x<cut.z+.015||v.x>cut.w-.015))discard;if(vw<.5||vw>1.5){if(pt<.5?v.x>cut.y:v.x<=cut.y)discard;}}`;
const CDEF='varying float pt;uniform float vw,kd;uniform vec4 cut,arm;';
/* kelipan: kelopak berwarna kulit watak itu sendiri (diambil daripada lukisan) turun menutup mata, dengan garis bulu mata melengkung */
const BLINK=`uniform vec4 eye;uniform float ew,bk;vec4 lid(sampler2D m,float cell,vec2 p,vec4 c){if(bk<.02||vw>1.5)return c;float d=(p.y-eye.z)/eye.w,side=step(abs(p.x-eye.y),abs(p.x-eye.x)),cx=mix(eye.x,eye.y,side),x=(p.x-cx)/ew;if(abs(d)>1.3||abs(x)>1.)return c;
 float md=(eye.x+eye.y)*.5,front=step(.05,eye.y-eye.x),ix=mix(cx,md,.35*front);vec3 lo=texture2D(m,vec2((ix+cell)/3.,eye.z-eye.w*1.3),2.).rgb,up=mix(lo,texture2D(m,vec2((md+cell)/3.,eye.z+eye.w*.4),2.).rgb,front);
 vec3 sk=mix(lo,up,smoothstep(-1.,.6,d));float in1=1.-smoothstep(.86,1.,pow(pow(abs(x),2.6)+pow(abs(d)/1.22,2.6),.385)),b=d-.3*x*x,L=mix(1.25,-.38,bk),B=mix(-1.3,-.38,smoothstep(.55,1.,bk));
 float cov=max(smoothstep(L-.04,L+.04,b),1.-smoothstep(B-.04,B+.04,b)),ln=smoothstep(.17,.1,abs(b-L)+.06*abs(x))*smoothstep(.98,.8,abs(x))*step(.05,bk);
 return vec4(mix(c.rgb,mix(sk,vec3(.16,.07,.06),ln),max(cov,ln)*in1*step(.9,c.a)),c.a);}`;
function setView(u,id,C,cell){u.gl.value=[5,6,12,14,17].includes(+id)?0:1;const E=EYE[id]||EYE[15];if(cell===1){u.eye.value.set(E[1][0],E[1][0],E[1][1],E[1][2]);u.ew.value=E[1][3]*1.2}else{u.eye.value.set(E[0][0],E[0][1],E[0][2],E[0][3]);u.ew.value=E[0][4]*1.18}const R=D[id]||D[15],k=kind(+id),f=R[cell===2?2:0],s=R[1];u.vw.value=cell;u.kd.value=k;u.dir.value=C.side;
 if(cell===1){const c=k?f[0]:.165;u.cut.value.set(c,.5,k>1?s[0]:s[2],k>1?s[1]:s[3]);u.arm.value.set((s[4]+s[5])/2-C.side*.035,0,f[2]-.01,.47)}
 else{u.cut.value.set(f[0],f[1],f[5],f[6]);u.arm.value.set(f[3],f[4],f[2],.47)}}
/* ---------- watak dengan lukisan langkah: pose datang daripada gambar, shader hanya menambah ayunan halus ---------- */
const langkah=id=>[window.LANGKAH,window.LANGKAH2,window.LANGKAH3,...(window.LANGKAHG||[])].find(g=>g&&String(id) in g.renda);
/* helaian langkah siap (cermin mata atau kepala sudah ditampal), dikongsi oleh dunia 3D dan skrin muat */
const gbL={};function gambar(G,kaca){const kk=Object.keys(G.renda)[0]+kaca;return gbL[kk]??=(async()=>{const L=async s=>{const i=new Image();i.src=s;await i.decode();return i};let im=await L(G.src);if(G.kepala){if(!kaca){const k=await L(G.kepala),c=document.createElement('canvas');c.width=G.w*5;c.height=G.h*5;const x=c.getContext('2d');x.drawImage(im,0,0);for(let v=0;v<4;v++)for(let f=0;f<5;f++){const[dx,dy]=G.off[v][f],X=f*G.w,Y=v*G.h;x.save();x.beginPath();x.rect(X,Y,G.w,G.h);x.clip();x.beginPath();x.moveTo(X,Y);x.lineTo(X+G.w,Y);G.pot[v].slice().reverse().forEach(p=>x.lineTo(X+p[0]+(p[0]>0&&p[0]<G.w?dx:0),Y+p[1]+dy-1.5));x.globalCompositeOperation='destination-out';x.fill();x.globalCompositeOperation='source-over';x.drawImage(k,v*G.w,0,G.w,G.kh,X+dx,Y+dy,G.w,G.kh);x.restore()}im=c}}else if(kaca){const k=await L(G.kacaSrc),c=document.createElement('canvas');c.width=G.w*5;c.height=G.h*5;const x=c.getContext('2d');x.drawImage(im,0,0);for(let v=0;v<3;v++)for(let f=0;f<5;f++)x.drawImage(k,v*G.w,0,G.w,G.h,f*G.w,v*G.h,G.w,G.h);im=c}
 return im})()}
/* watak berjalan untuk skrin muat: 4 pose pandangan sisi dalam satu jalur. Digerakkan oleh CSS supaya langkah tidak tersekat semasa pulau dibina */
async function berjalan(id){const G=langkah(id);if(!G)return null;const im=await gambar(G,G.kaca.includes(id)),w=G.w,h=G.h,c=document.createElement('canvas');c.width=w*4;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,w,h*2,w*4,h,0,0,w*4,h);
 const q=G.renda[id];if(q){const A=G.atas||.445,ss=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)},y0=Math.ceil(h*(1-A)),y1=G.baju?h:Math.floor(h*.8),D=x.getImageData(0,y0,w*4,y1-y0),d=D.data;
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,L=.3*r+.59*g+.11*b;if(G.baju){const s=Math.max(r,g,b)-Math.min(r,g,b),k=ss(.3,.5,L)*(1-ss(.03,.1,r-b))*(1-ss(.13,.21,s));for(let j=0;j<3;j++)d[i+j]*=1+(q[j]-1)*k}
   else{const k=ss(.055,.1,Math.min(r,b)-g)*ss(.33,.47,L);if(k)for(let j=0;j<3;j++)d[i+j]+=(Math.min(1,q[j]*L*1.594)*255-d[i+j])*k}}x.putImageData(D,0,y0)}
 const e=document.createElement('span');e.className='jln';e.style.aspectRatio=w+'/'+h;e.append(c);return e}
/* mata setiap pandangan: [x kiri, x kanan, y, separuh tinggi, separuh lebar] */
const E8=[[.337,.67,.706,.058,.135],[.252,.552,.702,.058,.125],[.297,.297,.698,.06,.085]];
function pandang(u,v,E=E8){const e=E[Math.min(v,2)];u.vw.value=v>2?2:0;u.eye.value.set(e[0],e[1],e[2],e[3]);u.ew.value=e[4]}
const SVERT=`varying vec2 v;varying float z;uniform float asp,wh,am,rn,ph,br,flip,tb,th;
float turn(float x,float y){float hw=smoothstep(.43,.55,y),a=mix(tb,th,hw),R=asp*mix(.3,.42,hw),t=clamp(x/R,-1.,1.);return x*mix(1.,cos(a),mix(.5,.3,hw))+R*.36*(1.-t*t-.42)*sin(a);}
vec2 rot(vec2 p,vec2 c,float a){p-=c;float s=sin(a),k=cos(a);return c+vec2(k*p.x-s*p.y,s*p.x+k*p.y);}
void main(){v=uv;vec2 p=vec2((uv.x-.5)*asp,uv.y);float up=smoothstep(.05,.3,uv.y),hd=smoothstep(.45,.56,uv.y),id=1.-am;
 /* badan rendah ketika kaki terbuka, tinggi ketika kaki bertemu */
 float b=-cos((ph-.785)*2.);p.y+=am*(.011+.012*rn)*(b+.6)*up+am*rn*.02*max(b,0.);p.y+=am*.005*sin(ph*2.-1.6)*hd;
 p=rot(p,vec2(0.,.08),am*(.018*sin(ph)+.05*rn)*up);p=rot(p,vec2(0.,.5),-am*.03*sin(ph-.5)*hd);
 p.y+=id*.008*sin(br)*smoothstep(.22,.5,uv.y);p.x+=id*.008*sin(br*.37)*up;p=rot(p,vec2(0.,.5),id*.04*sin(br*.43+1.)*hd);
 p.x=turn(p.x,uv.y);if(flip>.5)p.x=-p.x;vec4 m=modelViewMatrix*vec4(p*wh,0.,1.);z=-m.z;gl_Position=projectionMatrix*m;}`;
const AT=`uniform vec2 cel;vec2 at(vec2 p){return vec2((cel.x+clamp(p.x,.004,.996))/5.,(4.-cel.y+clamp(p.y,.003,.997))/5.);}`;
/* HD: apabila gambar dibesarkan melebihi saiz asalnya, garis dan tepi ditajamkan semula */
const TAJAM=`vec4 tajam(sampler2D m,vec2 p){vec2 ts=vec2(textureSize(m,0)),f=fwidth(p*ts);float k=clamp(1.5-max(f.x,f.y),0.,1.);vec4 c=texture2D(m,p);if(k<=0.||c.a<.004)return c;
 vec2 d=.9/ts;vec4 a=texture2D(m,p+vec2(d.x,0.)),b=texture2D(m,p-vec2(d.x,0.)),e=texture2D(m,p+vec2(0.,d.y)),g=texture2D(m,p-vec2(0.,d.y));float w=a.a+b.a+e.a+g.a;
 if(w>3.6){vec3 q=(a.rgb+b.rgb+e.rgb+g.rgb)*.25,lo=min(min(a.rgb,b.rgb),min(e.rgb,g.rgb)),hi=max(max(a.rgb,b.rgb),max(e.rgb,g.rgb));c.rgb=clamp(c.rgb+(c.rgb-q)*1.6*k,min(lo,c.rgb),max(hi,c.rgb));}
 c.a=mix(c.a,clamp((c.a-.5)*1.9+.5,0.,1.),k);return c;}`;
const SFRAG='uniform float vw;'+AT+TAJAM+BLINK.replace(/texture2D\(m,vec2\(\((\w+)\+cell\)\/3\.,([^)]*)\),2\.\)/g,'texture2D(m,at(vec2($1,$2)),1.)');
return{D,geometry,uniforms,VERT,CLIP,CDEF,BLINK,setView,langkah,gambar,berjalan,pandang,TAJAM,SVERT,AT,SFRAG}})();
