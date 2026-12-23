export function angle(a,b,c){const d=Math.abs(Math.atan2(c.y-b.y,c.x-b.x)-Math.atan2(a.y-b.y,a.x-b.x))*180/Math.PI;return d>180?360-d:d}
// pts: MediaPipe body v pixelech; vrací měření lépe viditelné strany
export function measure(p){
 const side=[[11,13,15,23,27],[12,14,16,24,28]].map(i=>({i,v:Math.min(...i.slice(0,4).map(k=>p[k].visibility??1))})).sort((a,b)=>b.v-a.v)[0];
 const [s,e,w,h,f]=side.i.map(k=>p[k]);
 return {visible:side.v>.5,quality:side.v,elbow:angle(s,e,w),feet:(f.visibility??1)>.4,
  plank:Math.abs(h.y-s.y)<Math.abs(h.x-s.x)&&w.y>s.y}}
export function createCounter(){
 let phase='wait',ang=null,t0=0,bad=0;
 return {reset(){phase='wait';ang=null;bad=0},
  update(m,t){
   if(!m||!m.visible){this.reset();return false}
   if(!m.plank){if(++bad>5)this.reset();return false}
   bad=0;ang=ang===null?m.elbow:ang*.5+m.elbow*.5;
   if(phase==='wait'&&ang>150)phase='up';
   else if(phase==='up'&&ang<100){phase='down';t0=t}
   else if(phase==='down'&&ang>150){phase='up';return t-t0>=250}
   return false}}}
export const day=d=>{d=new Date(d);return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')}
export function totals(list,now=new Date()){
 const t=day(now),m=new Date(now);m.setDate(m.getDate()-(m.getDay()+6)%7);const wk=day(m);
 const sum=f=>list.filter(x=>f(day(x.date))).reduce((a,x)=>a+x.count,0);
 return {today:sum(d=>d===t),week:sum(d=>d>=wk&&d<=t),month:sum(d=>d.slice(0,7)===t.slice(0,7)),year:sum(d=>d.slice(0,4)===t.slice(0,4)),all:sum(()=>true),n:list.length,time:list.reduce((a,x)=>a+x.sec,0)}}
