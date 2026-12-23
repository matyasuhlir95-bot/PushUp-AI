import {measure,createCounter,day,totals} from './logic.js';
const $=s=>document.querySelector(s),KEY='pushup';
let db={list:[],rest:[],set:{sound:true,voice:false,points:true,breaks:true,dark:false,delay:5,goal:0}};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s)db={...db,...s,set:{...db.set,...s.set}}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch{alert('Data se nepodařilo uložit.')}};
navigator.storage?.persist?.();
let tab='Domů',sel=day(new Date()),month=new Date(),result=null;
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const when=d=>new Date(d).toLocaleString('cs-CZ',{dateStyle:'medium',timeStyle:'short'});
const stat=(l,v)=>`<div class="card"><small>${l}</small><div class="big">${v}</div></div>`;
const item=x=>`<div class="row"><span><b>${x.count} kliků</b><br><small>${when(x.date)}, ${mmss(x.sec)}</small></span><span><button data-a="edit" data-id="${x.id}">Upravit</button> <button data-a="del" data-id="${x.id}">Smazat</button></span></div>`;
const start='<button class="r start" data-a="start">Zahájit cvičení</button>';
const safety='<div class="card"><small>Při bolesti, závrati nebo nevolnosti cvičení ihned ukončete.</small></div>';
function chart(n){const a=[...Array(n)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-n+1+i);return {d,v:db.list.filter(x=>day(x.date)===day(d)).reduce((s,x)=>s+x.count,0)}}),max=Math.max(1,...a.map(x=>x.v));
 return `<div class="card"><small>Posledních ${n} dní (nejvíce ${Math.max(...a.map(x=>x.v))})</small><div class="bars">${a.map(x=>`<i title="${x.d.getDate()}.: ${x.v}" style="height:${x.v/max*100}%"></i>`).join('')}</div></div>`}
function today(){const t=totals(db.list),g=db.set.goal,r=db.rest.includes(day(new Date()));
 return `<div class="card"><small>Kliky dnes</small><div class="big">${t.today}</div>${g?`<progress max="${g}" value="${t.today}"></progress><small>Váš denní limit: ${g}${t.today>=g?' (dosažen)':''}</small>`:''}
 <div class="row"><span>${r?'Dnes odpočíváte':''}</span><button data-a="rest">${r?'Zrušit odpočinek':'Odpočinkový den'}</button></div></div>`}
const views={
 'Domů':()=>{const l=db.list.at(-1);return `<h1><b></b>PushUp</h1>${start}${today()}${stat('Celkem kliků',totals(db.list).all)}<div class="card"><small>Poslední trénink</small>${l?item(l):'<p>Zatím žádný. Začněte prvním cvičením.</p>'}</div>${chart(7)}`},
 'Cvičení':()=>`<h1>Cvičení</h1>${result?`<div class="card"><h2>Výsledek tréninku</h2>${item(result)}<p>Celkem: <b>${totals(db.list).all}</b></p></div>`:''}<div class="card">Opřete telefon o stabilní předmět, ideálně z boku, asi 2 m od sebe. V záběru musí být celé tělo.</div>${start}${today()}${safety}`,
 'Statistiky':()=>{const t=totals(db.list),y=month.getFullYear(),m=month.getMonth(),days=new Date(y,m+1,0).getDate(),chosen=db.list.filter(x=>day(x.date)===sel);
  return `<h1>Statistiky</h1><div class="grid">${[['Dnes',t.today],['Tento týden',t.week],['Tento měsíc',t.month],['Tento rok',t.year],['Celkem kliků',t.all],['Tréninků',t.n],['Celková doba',mmss(t.time)]].map(a=>stat(...a)).join('')}</div>${chart(14)}${chart(30)}
  <div class="card"><div class="row"><button data-a="prev">‹</button><b>${month.toLocaleString('cs-CZ',{month:'long',year:'numeric'})}</b><button data-a="next">›</button></div><div class="cal">${['Po','Út','St','Čt','Pá','So','Ne'].map(d=>`<small>${d}</small>`).join('')}${'<span></span>'.repeat((new Date(y,m,1).getDay()+6)%7)}${[...Array(days)].map((_,i)=>{const k=day(new Date(y,m,i+1));return `<button data-a="day" data-id="${k}" class="${db.list.some(x=>day(x.date)===k)?'has':''} ${k===sel?'sel':''}">${i+1}</button>`}).join('')}</div></div>
  <div class="card"><b>Vybraný den: ${chosen.reduce((s,x)=>s+x.count,0)} kliků</b>${chosen.map(item).join('')}${db.rest.includes(sel)?'<p>Odpočinkový den</p>':''}</div><div class="card"><b>Historie</b>${[...db.list].reverse().map(item).join('')||'<p>Prázdná.</p>'}</div>`},
 'Nastavení':()=>`<h1>Nastavení</h1><div class="card">${[['sound','Zvuky'],['voice','Hlasové počítání'],['points','Body těla'],['breaks','Připomínky přestávek'],['dark','Tmavý režim']].map(([k,l])=>`<label class="row">${l}<input type="checkbox" data-s="${k}" ${db.set[k]?'checked':''}></label>`).join('')}
 <label class="row">Odpočítávání (s)<input type="number" min="0" max="30" data-s="delay" value="${db.set.delay}"></label><label class="row">Denní limit (0 = bez)<input type="number" min="0" data-s="goal" value="${db.set.goal}"></label></div><button data-a="wipe">Vymazat historii a statistiky</button>${safety}`};
function render(){document.body.className=db.set.dark?'dark':'';$('#app').innerHTML=views[tab]();$('#nav').innerHTML=Object.keys(views).map(k=>`<button data-a="tab" data-id="${k}" class="${k===tab?'on':''}">${k}</button>`).join('')}
document.onchange=e=>{const k=e.target.dataset.s;if(!k)return;db.set[k]=e.target.type==='checkbox'?e.target.checked:Math.max(0,Math.round(+e.target.value)||0);save();render()};
document.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const {a,id}=b.dataset,x=db.list.find(x=>x.id==id);
 if(a==='start')return begin();
 if(a==='tab')tab=id;
 if(a==='day')sel=id;
 if(a==='prev'||a==='next')month=new Date(month.getFullYear(),month.getMonth()+(a==='next'?1:-1),1);
 if(a==='rest'){const d=day(new Date());db.rest=db.rest.includes(d)?db.rest.filter(v=>v!==d):[...db.rest,d]}
 if(a==='edit'){const v=prompt('Počet kliků',x.count);if(v!==null&&/^\d+$/.test(v.trim()))x.count=+v}
 if(a==='del'&&confirm('Smazat tento trénink?')){db.list=db.list.filter(v=>v!==x);if(result===x)result=null}
 if(a==='wipe'&&confirm('Opravdu vymazat celou historii?')){db.list=[];db.rest=[];result=null}
 save();render()};

const video=$('#video'),cv=$('#cv'),ctx=cv.getContext('2d'),light=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
light.canvas.width=light.canvas.height=16;
const counter=createCounter();let model,S=null,audio,lock;
const msg=t=>{if($('#msg').textContent!==t)$('#msg').textContent=t};
async function loadModel(){const V='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
 const {FilesetResolver,PoseLandmarker}=await import(V+'/vision_bundle.mjs'),files=await FilesetResolver.forVisionTasks(V+'/wasm');
 const make=delegate=>PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',delegate},runningMode:'VIDEO',numPoses:1});
 return make('GPU').catch(()=>make('CPU'))}
const wake=async()=>{try{lock=await navigator.wakeLock?.request('screen')}catch{}};
async function begin(){
 if(S)return;const s=S={state:'seek',count:0,sec:0,last:0,ready:0,frame:-1,nextBreak:120};
 $('#work').hidden=false;$('#count').textContent=0;$('#time').textContent='0:00';$('#pause').disabled=false;$('#resume').disabled=true;counter.reset();
 audio||=new (window.AudioContext||window.webkitAudioContext)();audio.resume();
 try{msg('Povolte přístup ke kameře');
  const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
  if(S!==s)return stream.getTracks().forEach(t=>t.stop());
  video.srcObject=stream;await video.play();wake();msg('Načítám rozpoznávání…');model||=await loadModel();
  if(S===s)requestAnimationFrame(loop)}
 catch(err){if(S!==s)return;stop();alert({NotAllowedError:'Přístup ke kameře byl zamítnut. Povolte ho v nastavení prohlížeče.',NotFoundError:'Kamera nebyla nalezena.',NotReadableError:'Kameru používá jiná aplikace.'}[err.name]||'Nepodařilo se spustit. Zkontrolujte připojení k internetu a že stránka běží přes HTTPS.')}}
function beep(){if(db.set.sound){const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=880;g.gain.value=.3;o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.12)}
 if(db.set.voice&&window.speechSynthesis){const u=new SpeechSynthesisUtterance(String(S.count));u.lang='cs-CZ';speechSynthesis.cancel();speechSynthesis.speak(u)}}
function loop(now){if(!S)return;requestAnimationFrame(loop);
 const dt=Math.min((now-(S.last||now))/1000,.5);S.last=now;
 if(S.state==='pause'||video.currentTime===S.frame||!video.videoWidth)return;S.frame=video.currentTime;
 const W=video.videoWidth,H=video.videoHeight;if(cv.width!==W){cv.width=W;cv.height=H}
 const p=model.detectForVideo(video,now).landmarks[0],pts=p?.map(q=>({x:q.x*W,y:q.y*H,visibility:q.visibility})),m=pts&&measure(pts);
 ctx.clearRect(0,0,W,H);if(pts&&db.set.points){ctx.fillStyle='#E53935';for(const i of [11,12,13,14,15,16,23,24,27,28]){ctx.beginPath();ctx.arc(pts[i].x,pts[i].y,6,0,7);ctx.fill()}}
 $('#qual').textContent='Rozpoznávání: '+Math.round((m?.quality||0)*100)+' %';
 light.drawImage(video,0,0,16,16);const d=light.getImageData(0,0,16,16).data;let l=0;for(let i=0;i<d.length;i+=4)l+=d[i]+d[i+1]+d[i+2];
 const dark=l/768<45,ok=m?.visible;
 if(S.state==='seek'){const good=ok&&m.plank&&m.feet&&!dark;S.ready=good?S.ready||now:0;
  msg(dark?'Slabé osvětlení':!p?'Hledám uživatele':!good?'Uprav polohu telefonu a zaujmi vzpor z boku':'Tělo bylo rozpoznáno');
  if(good&&now-S.ready>1000){S.state='count';S.left=db.set.delay}}
 else if(S.state==='count'){if(!ok){S.state='seek';S.ready=0;return}
  S.left-=dt;msg('Připraveno ke cvičení: '+Math.max(0,Math.ceil(S.left)));if(S.left<=0){S.state='run';counter.reset();msg('Cvičte')}}
 else{if(!ok){counter.reset();msg(dark?'Slabé osvětlení, počítání stojí':'Nevidím vás, počítání stojí');return}
  S.sec+=dt;$('#time').textContent=mmss(S.sec);msg(dark?'Slabé osvětlení':m.plank?'Cvičte':'Zaujměte vzpor');
  if(counter.update(m,now)){S.count++;const c=$('#count');c.textContent=S.count;c.classList.add('pop');setTimeout(()=>c.classList.remove('pop'),200);beep()}
  if(db.set.breaks&&S.sec>S.nextBreak){S.nextBreak+=120;pause();msg('Čas na přestávku. Při bolesti skončete.')}}}
function pause(){if(!S||S.state==='pause')return;S.prev=S.state==='run'?'run':'seek';S.state='pause';counter.reset();$('#pause').disabled=true;$('#resume').disabled=false;msg('Pozastaveno')}
function stop(){video.srcObject?.getTracks().forEach(t=>t.stop());video.srcObject=null;lock?.release().catch(()=>{});S=null;$('#work').hidden=true}
$('#pause').onclick=pause;
$('#resume').onclick=()=>{S.state=S.prev;S.ready=0;S.last=0;$('#pause').disabled=false;$('#resume').disabled=true};
$('#end').onclick=()=>{const {count,sec}=S;stop();if(sec>0){result={id:Date.now(),date:new Date().toISOString(),count,sec:Math.round(sec)};db.list.push(result);save();tab='Cvičení'}render()};
document.addEventListener('visibilitychange',()=>{if(!S)return;document.hidden?pause():wake()});
navigator.serviceWorker?.register('sw.js');render();
