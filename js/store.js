/* PANGKALAN DATA: Google Sheets melalui GAS (jika GAS_URL diisi), sentiasa disalin ke localStorage. */
window.Store=(()=>{
const K='jelajah-tauhid-v1',on=()=>!!window.GAS_URL;let mem={players:{},log:[],queue:[],custom:[],chat:[],last:''};
try{mem=Object.assign(mem,JSON.parse(localStorage.getItem(K)||'{}'))}catch{}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(mem))}catch{}};
let bc=null;try{bc=new BroadcastChannel(K)}catch{}
let cur=null;
async function api(action,data){const c=new AbortController(),t=setTimeout(()=>c.abort(),25000);
 try{const r=await fetch(window.GAS_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action,data}),signal:c.signal});const j=await r.json();if(!j.success)throw new Error(j.message||'Ralat pelayan');return j.data}finally{clearTimeout(t)}}
let busy=false;async function flush(){if(!on()||busy||!mem.queue.length||!cur)return;busy=true;const b=mem.queue.slice(0,20);
 try{await api('simpanJawapan',{kod:cur.kod,rows:b});const ids=new Set(b.map(r=>r.id));mem.queue=mem.queue.filter(r=>!ids.has(r.id));save();busy=false;if(mem.queue.length)flush()}catch{busy=false}}
setInterval(flush,20000);addEventListener('online',flush);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const key=(n,k)=>(n+'|'+k).trim().toLowerCase();
return{on,mem,save,flush,uid,get cur(){return cur},
 async login(p){let srv=null;if(on())srv=await api('masuk',{nama:p.nama,kelas:p.kelas,kod:p.kod});const k=key(p.nama,p.kelas);
  cur=mem.players[k]=Object.assign({done:{},pearls:[],hints:3,xp:0},mem.players[k],p);
  if(srv){mem.custom=srv.tajuk||[];for(const r of srv.progres||[]){const d=cur.done[r.t]??={};if((d[r.a]??-1)<r.m)d[r.a]=r.m}}mem.last=k;save();flush();return cur},
 lastPlayer(){return mem.players[mem.last]||null},
 best(t,l){return cur?.done[t]?.[l]},
 record(r){r.id=uid();r.masa=new Date().toISOString();r.nama=cur.nama;r.kelas=cur.kelas;mem.log.push(r);if(mem.log.length>3000)mem.log.shift();if(on())mem.queue.push(r);
  const d=cur.done[r.tajukId]??={};d[r.aras]=Math.max(d[r.aras]??0,r.markah);save();flush()},
 async answers(pin){return on()?(await api('guru',{pin})).jawapan:mem.log.slice()},
 async saveTopic(t,pin){if(on())await api('simpanTajuk',{pin,tajuk:t});const i=mem.custom.findIndex(x=>x.id===t.id);i<0?mem.custom.push(t):mem.custom[i]=t;save()},
 async delTopic(id,pin){if(on())await api('padamTajuk',{pin,id});mem.custom=mem.custom.filter(x=>x.id!==id);save()},
 topics(){const m=new Map(TOPICS.map(t=>[t.id,t]));for(const t of mem.custom)m.set(t.id,t);return[...m.values()]},
 async chat(){if(on()&&cur){const d=await api('sembang',{kod:cur.kod,kelas:cur.kelas});mem.chat=d;return d}return mem.chat.filter(m=>!cur||m.kelas===cur.kelas)},
 async send(teks){const m={id:uid(),masa:new Date().toISOString(),nama:cur.nama,kelas:cur.kelas,watak:cur.char,teks:teks.slice(0,240)};if(on())await api('hantarSembang',{kod:cur.kod,m});else{mem.chat.push(m);if(mem.chat.length>200)mem.chat.shift();save();bc?.postMessage(m)}return m},
 async delChat(id,pin){if(on())await api('padamSembang',{pin,id});mem.chat=mem.chat.filter(m=>m.id!==id);save()},
 onChat(f){if(bc)bc.onmessage=e=>{mem.chat.push(e.data);f()}}}})();
