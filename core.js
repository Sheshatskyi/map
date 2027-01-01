/* Карта жизни v2 — ядро: данные, проверка, отмена. Данные хранятся в этом устройстве.
   Каждая запись готова к облаку: постоянный id, t (тип), upd (время изменения), del (удалена). */
'use strict';
const VERSION='2.3.0';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>{const n=parseFloat(String(v??'').replace(',','.').replace(/[^0-9.\-]/g,''));return isFinite(n)?n:0};
const money=n=>(n<0?'−$':'$')+Math.round(Math.abs(n)).toLocaleString('en-US');
const sm=n=>{const a=Math.abs(n),s=n<0?'−':'';return s+'$'+(a>=1000?(a/1000).toFixed(a>=10000?0:1).replace('.0','')+'k':Math.round(a))};
const pad=n=>String(n).padStart(2,'0');
const key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=k=>{const[a,b,c]=k.split('-').map(Number);return new Date(a,b-1,c)};
const addDays=(k,n)=>{const d=parse(k);d.setDate(d.getDate()+n);return key(d)};
const monday=k=>{const d=parse(k);return addDays(k,-((d.getDay()+6)%7))};
const dBetween=(a,b)=>Math.round((parse(b)-parse(a))/864e5);
const daysIn=(a,b)=>{const r=[];for(let k=a;k<=b;k=addDays(k,1))r.push(k);return r};
const wdOf=k=>(parse(k).getDay()+6)%7; /* 0 = понедельник */
const fmt=(k,o)=>parse(k).toLocaleDateString('ru-RU',o||{day:'numeric',month:'short'});
const low=s=>String(s||'').toLowerCase().replace(/ё/g,'е').trim();
const now=()=>new Date().toISOString();
const isDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(parse(s));
const isTime=s=>typeof s==='string'&&/^([01]?\d|2[0-3]):[0-5]\d$/.test(s);
const ymd=k=>k.replace(/-/g,'');
const tmin=s=>{const[a,b]=String(s).split(':').map(Number);return a*60+b};
let TODAY=key(new Date());
const uid=()=>{const a=new Uint8Array(9);crypto.getRandomValues(a);return Array.from(a,x=>'abcdefghijklmnopqrstuvwxyz0123456789'[x%36]).join('')};

const SPH={work:['Работа','#60A5FA'],fin:['Финансы','#34D399'],health:['Здоровье','#A78BFA'],dev:['Развитие','#FBBF24'],fam:['Семья','#F472B6']};
const ORDER=['work','fin','health','dev','fam'];
const CATS={rev:['Клиенты','Наличные','Перевод','Другое'],bc:['Материалы','Топливо','Реклама','Напарник','Другое'],pi:['Зарплата','Подарок','Возврат','Другое'],pe:['Продукты','Аренда','Машины','Кредиты','Связь','Дети','Другое']};
const KL={rev:['Приход · бизнес','#34D399'],bc:['Расход · бизнес','#F87171'],pi:['Приход · личный','#60A5FA'],pe:['Расход · личный (семья)','#F472B6']};
const WHY=['Не хватило времени','Забыл','Клиент отменил','Передумал — не нужно'];

const strictNum=v=>{if(typeof v==='number')return isFinite(v)?v:undefined;if(typeof v!=='string'||!/^\s*-?\d+([.,]\d+)?(e[+-]?\d+)?\s*$/i.test(v))return undefined;const x=parseFloat(v.replace(',','.'));return isFinite(x)?x:undefined};
/* ---------- схема записей: только эти поля и только такие значения ---------- */
const IDOK=/^[A-Za-z0-9_-]{1,48}$/;
const V={
  s:n=>v=>v==null?undefined:String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').slice(0,n),
  n:(lo,hi)=>v=>{const x=strictNum(v);return x===undefined?undefined:Math.min(hi,Math.max(lo,x))},
  int:(lo,hi)=>v=>{const x0=strictNum(v);if(x0===undefined)return undefined;const x=Math.round(x0);return x<lo||x>hi?undefined:x},
  d:v=>isDate(v)?v:(v===null?null:undefined),
  tm:v=>isTime(v)?pad(+v.split(':')[0])+':'+v.split(':')[1]:(v===null?null:undefined),
  b:v=>v==null?undefined:!!v,
  ref:v=>typeof v==='string'&&IDOK.test(v)?v:(v===null?null:undefined),
  e:list=>v=>list.includes(v)?v:undefined,
  iso:v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/.test(v)?v:undefined,
  wd:v=>Array.isArray(v)?[...new Set(v.map(x=>Math.round(num(x))).filter(x=>x>=0&&x<=6))].sort():undefined,
};
const sph=V.e(ORDER);
const SCHEMA={
  task:{title:V.s(200),sph,date:V.d,time:V.tm,goal:V.ref,done:V.b,res:V.e(['ok','no']),why:V.s(100),doneAt:V.iso,note:V.s(4000),rep:V.ref,odate:V.d,moved:V.int(0,999),debt:V.ref,amt:V.n(0,1e8),parent:V.ref,ord:V.int(0,1e6)},
  rtask:{title:V.s(200),sph,time:V.tm,goal:V.ref,f:V.e(['day','week','month']),wd:V.wd,md:V.int(1,31),from:V.d,until:V.d,debt:V.ref,amt:V.n(0,1e8)},
  contact:{name:V.s(80),phone:V.s(30),addr:V.s(200),src:V.s(40),note:V.s(1000)},
  client:{contact:V.ref,nolink:V.b,name:V.s(80),job:V.s(160),amount:V.n(0,1e7),date:V.d,time:V.tm,phone:V.s(30),addr:V.s(200),note:V.s(1000),src:V.s(40),done:V.b,doneAt:V.iso},
  money:{k:V.e(['rev','bc','pi','pe']),c:V.s(40),v:V.n(0,1e8),date:V.d,note:V.s(200),ref:V.ref,debt:V.ref},
  habit:{title:V.s(80),sph,kind:V.e(['check','count']),target:V.n(0,1e6),unit:V.s(16),freq:V.e(['day','week']),n:V.int(1,7),goal:V.ref,time:V.tm,from:V.d,arch:V.b,auto:V.b},
  hl:{h:V.ref,date:V.d,v:V.n(0,1e7)},
  goal:{title:V.s(120),sph,type:V.e(['sum','num','once']),src:V.e(['debts','revenue','manual']),target:V.n(0,1e9),unit:V.s(16),start:V.d,end:V.d,hor:V.e(['m','q','y']),arch:V.b,why:V.s(1000)},
  glog:{goal:V.ref,date:V.d,v:V.n(-1e9,1e9)},
  debt:{name:V.s(80),start:V.n(0,1e8),apr:V.n(0,100),min:V.n(0,1e7)},
  wish:{title:V.s(120),sph,note:V.s(300)},
  idea:{text:V.s(4000),url:v=>typeof v==='string'&&/^https?:\/\/[^\s<>"'`]{3,500}$/i.test(v)?v:(v===null||v===''?null:undefined),tag:V.s(30),pin:V.b},
  day:{date:V.d,rate:V.int(1,5),note:V.s(2000),closed:V.b},
};
const TYPES=Object.keys(SCHEMA);
function cleanRec(r){if(!r||typeof r!=='object'||!TYPES.includes(r.t)||typeof r.id!=='string'||!IDOK.test(r.id))return null;
  const o={id:r.id,t:r.t,upd:V.iso(r.upd)||now()};if(r.del)o.del=true;
  for(const [f,fn] of Object.entries(SCHEMA[r.t])){const v=fn(r[f]);if(v!==undefined)o[f]=v}
  /* обязательные поля и значения по умолчанию */
  if(['task','rtask','habit','goal','wish'].includes(r.t)&&!o.sph)o.sph='work';
  if(r.t==='money'&&(!o.k||!(o.v>0)||!o.date))return o.del?o:null;
  if(r.t==='hl'&&(!o.h||!o.date))return null;
  if(r.t==='glog'&&(!o.goal||!o.date))return null;
  if(r.t==='rtask'&&(!o.f||!o.from))return o.del?o:null;
  if(r.t==='idea'&&!o.text&&!o.del)return null;
  if(r.t==='goal'&&!o.type)o.type='once';
  if(r.t==='habit'){o.kind=o.kind||'check';o.freq=o.freq||'day'}
  return o}
function sanitize(recs){const out={};if(!recs||typeof recs!=='object')return out;const list=Array.isArray(recs)?recs:Object.values(recs);
  for(const r of list.slice(0,200000)){const c=cleanRec(r);if(c)out[c.id]=c}return out}

/* ---------- хранилище ---------- */
const STORE='karta.v2',LOCAL='karta.v2.local';
let DB={v:2,recs:{}},LS={};
let storeOK=true;try{const t='__k';localStorage.setItem(t,'1');localStorage.removeItem(t)}catch(e){storeOK=false}
function load(){if(!storeOK)return;try{const j=localStorage.getItem(STORE);if(j){const d=JSON.parse(j);DB={v:2,recs:sanitize(d.recs)}}}catch(e){}
  try{const l=JSON.parse(localStorage.getItem(LOCAL)||'{}');LS={apiKey:typeof l.apiKey==='string'?l.apiKey.slice(0,300):'',lastBackup:V.iso(l.lastBackup)||null,nag:V.iso(l.nag)||null,first:V.iso(l.first)||now()}}catch(e){LS={first:now()}}}
let saveT=null;
function flush(){if(!storeOK)return;try{localStorage.setItem(STORE,JSON.stringify(DB))}catch(e){toast('Не удалось сохранить: память телефона заполнена')}}
function save(){clearTimeout(saveT);saveT=setTimeout(flush,120)}
function saveLS(p){Object.assign(LS,p);if(storeOK)try{localStorage.setItem(LOCAL,JSON.stringify(LS))}catch(e){}}
window.addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});

/* ---------- запись с поддержкой «Отменить» ---------- */
let txLog=null,dbVer=0;
function put(rec){const c=cleanRec({...rec,upd:now()});if(!c)return null;dbVer++;
  if(txLog&&!txLog.has(c.id))txLog.set(c.id,DB.recs[c.id]?{...DB.recs[c.id]}:null);DB.recs[c.id]=c;save();return c}
function add(t,o){return put({...o,t,id:o.id||uid()})}
function patch(id,p){const r=DB.recs[id];if(!r)return null;return put({...r,...p})}
function remove(id){const r=DB.recs[id];if(r&&!r.del)put({...r,del:true})}
function get(id){const r=DB.recs[id];return r&&!r.del?r:null}
const all=t=>{const o=[];for(const r of Object.values(DB.recs))if(r.t===t&&!r.del)o.push(r);return o};
function tx(label,fn,opt){opt=opt||{};txLog=new Map();let res;try{res=fn();try{[...txLog.keys()].forEach(id=>{const r=DB.recs[id];if(r&&r.t==='client'&&!r.del)linkJob(r)})}catch(e){}}finally{const log=txLog;txLog=null;if(log.size&&opt.undo!==false)showUndo(label,log);else if(label)toast(label);if(typeof render==='function')render()}return res}
function undoLog(log){for(const [id,old] of log){if(old)put(old);else{const r=DB.recs[id];if(r)put({...r,del:true})}}}

/* ---------- база клиентов: контакт (человек) + заказы ---------- */
const normPhone=p=>{const d=String(p||'').replace(/\D/g,'');return d.length>=7?d.slice(-10):''};
const contacts=()=>all('contact');
const jobsOf=cid=>all('client').filter(c=>c.contact===cid).sort((a,b)=>(a.date||'')<(b.date||'')?1:-1);
function findContact(name,phone){const ph=normPhone(phone),n=low(name);if(ph){const c=contacts().find(x=>normPhone(x.phone)===ph);if(c)return c}
  if(n&&n!=='клиент'&&n.length>1)return contacts().find(x=>low(x.name)===n)||null;return null}
function linkJob(j){if(!j||j.t!=='client'||j.del||j.nolink)return;let c=j.contact&&get(j.contact);
  if(!c){const n=low(j.name);if(!normPhone(j.phone)&&(!n||n==='клиент'))return;c=findContact(j.name,j.phone)||add('contact',{name:j.name||'Клиент',phone:j.phone||'',addr:j.addr||'',src:j.src||''});if(!c)return;put({...DB.recs[j.id],contact:c.id})}
  const cp={};if(!c.phone&&j.phone)cp.phone=j.phone;if(!c.addr&&j.addr)cp.addr=j.addr;if(!c.src&&j.src)cp.src=j.src;if(Object.keys(cp).length)patch(c.id,cp)}
function linkAll(){all('client').filter(j=>!j.contact||!get(j.contact)).forEach(linkJob)}
function contactStats(cid){const J=jobsOf(cid),done=J.filter(j=>j.done),total=done.reduce((s,j)=>s+(j.amount||0),0),dates=done.map(j=>j.date).filter(Boolean).sort();
  return{jobs:J.length,done:done.length,total,first:dates[0]||null,last:dates[dates.length-1]||null,next:J.filter(j=>!j.done&&j.date&&j.date>=TODAY).map(j=>j.date).sort()[0]||null}}

/* ---------- производные данные ---------- */
const tasks=()=>all('task').filter(t=>!t.parent);
const subtasks=id=>all('task').filter(t=>t.parent===id).sort((a,b)=>(a.ord||0)-(b.ord||0));
function addSub(pid,title){const p=get(pid);if(!p)return null;const o=subtasks(pid).reduce((m,x)=>Math.max(m,x.ord||0),0)+1;return add('task',{title:String(title).trim().slice(0,200),sph:p.sph,parent:pid,ord:o,done:false})}
const clients=()=>all('client');
const habits=()=>all('habit').filter(h=>!h.arch);
const goals=()=>all('goal').filter(g=>!g.arch);
const debts=()=>all('debt');
const moneyRecs=()=>all('money');
function moneyIn(a,b){const s={rev:0,bc:0,pi:0,pe:0};for(const m of moneyRecs())if(m.date>=a&&m.date<=b)s[m.k]+=m.v;s.net=s.rev-s.bc;return s}
function debtPaid(id){let p=0;for(const m of moneyRecs())if(m.debt===id)p+=m.v;return p}
const debtBal=d=>Math.max(0,d.start-debtPaid(d.id));
function debtOrder(){return debts().map(d=>({...d,bal:debtBal(d)})).sort((a,b)=>(b.bal>0)-(a.bal>0)||(b.apr||0)-(a.apr||0)||a.bal-b.bal)}
/* привычки */
const hlId=(h,k)=>h.id+'_'+ymd(k);
const hval=(h,k)=>{const r=get(hlId(h,k));return r?r.v:0};
let memoV=-1,memo=new Map();
function memoGet(key,fn){if(memoV!==dbVer){memo=new Map();memoV=dbVer}if(memo.has(key))return memo.get(key);const v=fn();memo.set(key,v);return v}
function numProg(g,before){/* количество: записи в цель + отметки привязанных привычек-количеств */return memoGet('np'+g.id+'|'+(before||''),()=>{let c=0;const a=g.start||'0000-01-01',b=g.end||'9999-12-31';
  for(const r of Object.values(DB.recs)){if(r.del)continue;if(r.t==='glog'&&r.goal===g.id&&(!before||r.date<before))c+=r.v;
    else if(r.t==='hl'&&r.date>=a&&r.date<=b&&(!before||r.date<before)){const h=DB.recs[r.h];if(h&&!h.del&&h.goal===g.id&&h.kind==='count')c+=r.v}}return c})}
function hTarget(h,k){if(h.kind!=='count')return 1;const g=h.auto&&h.goal&&DB.recs[h.goal];
  if(g&&!g.del&&g.type==='num'&&g.end&&g.target&&k<=g.end&&(!g.start||k>=g.start)){const left=g.target-numProg(g,k),days=dBetween(k,g.end)+1;if(left<=0)return h.target||1;return Math.max(1,Math.ceil(left/days))}
  return h.target||1}
const hDone=(h,k)=>h.kind==='count'?hval(h,k)>=hTarget(h,k):hval(h,k)>0;
function setH(h,k,v){const id=hlId(h,k);if(v>0)put({id,t:'hl',h:h.id,date:k,v});else remove(id)}
function weekCount(h,k){const m=monday(k);let n=0;for(let i=0;i<7;i++)if(hDone(h,addDays(m,i)))n++;return n}
function hDue(h,k){if(h.from&&k<h.from)return false;if(h.freq==='week')return hDone(h,k)||weekCount(h,k)<(h.n||3);return true}
function hStreak(h){if(h.freq==='week'){let w=0,m=monday(TODAY),first=true;for(let i=0;i<200;i++){const c=weekCount(h,m);if(c>=(h.n||3))w++;else if(!first)break;first=false;m=addDays(m,-7)}return{v:w,u:'нед.'}}
  let n=0,k=TODAY;if(!hDone(h,k))k=addDays(k,-1);while(hDone(h,k)&&n<5000){n++;k=addDays(k,-1)}return{v:n,u:'дн.'}}
/* повторяющиеся задачи */
function rMatch(r,k){if(k<r.from||(r.until&&k>r.until))return false;if(r.f==='day')return true;if(r.f==='week')return(r.wd||[]).includes(wdOf(k));
  if(r.f==='month'){const d=parse(k),last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();return d.getDate()===Math.min(r.md||1,last)}return false}
const occId=(r,k)=>r.id+'_'+ymd(k);
function occurrences(k){const o=[];for(const r of all('rtask'))if(rMatch(r,k)&&!DB.recs[occId(r,k)])o.push({id:occId(r,k),t:'task',virtual:true,rep:r.id,odate:k,title:r.title,sph:r.sph,date:k,time:r.time||null,goal:r.goal||null,debt:r.debt||null,amt:r.amt||null,done:false});return o}
function realize(o){if(!o||!o.virtual)return o;const{virtual,...rec}=o;return put(rec)}
function getTask(id){const r=get(id);if(r)return r;const m=/^(.+)_(\d{8})$/.exec(id);if(!m)return null;const rt=get(m[1]);if(!rt||rt.t!=='rtask')return null;const k=m[2].slice(0,4)+'-'+m[2].slice(4,6)+'-'+m[2].slice(6);if(DB.recs[id])return null;return rMatch(rt,k)?occurrences(k).find(x=>x.id===id)||null:null}
function repText(r){if(r.f==='day')return'каждый день';if(r.f==='month')return'каждый месяц, '+(r.md||1)+'-го';const W=['пн','вт','ср','чт','пт','сб','вс'];const wd=r.wd||[];return wd.length===7?'каждый день':wd.length===5&&!wd.includes(5)&&!wd.includes(6)?'по будням':'по '+wd.map(i=>W[i]).join(', ')}
/* задачи на день: обычные + повторяющиеся (за 7 дней назад — как просроченные) */
function tasksOn(k){return tasks().filter(t=>t.date===k).concat(occurrences(k))}
function overdue(){const o=tasks().filter(t=>!t.done&&t.date&&t.date<TODAY);for(let i=1;i<=7;i++)o.push(...occurrences(addDays(TODAY,-i)));return o}
/* цели */
function gProg(g){
  if(g.type==='sum'&&g.src==='debts'){const ds=debts(),t=ds.reduce((s,d)=>s+d.start,0),p=ds.reduce((s,d)=>s+Math.min(d.start,debtPaid(d.id)),0);return{cur:p,tgt:t,label:money(p),of:'погашено из '+money(t),left:'осталось '+money(t-p),money:true}}
  if(g.type==='sum'&&g.src==='revenue'){const s=moneyIn(g.start||'0000-01-01',g.end||'9999-12-31');return{cur:s.rev,tgt:g.target||0,label:money(s.rev),of:'из '+money(g.target||0),left:'осталось '+money(Math.max(0,(g.target||0)-s.rev)),money:true}}
  if(g.type==='sum'||g.type==='num'){const c=g.type==='num'?numProg(g):all('glog').filter(l=>l.goal===g.id).reduce((s,l)=>s+l.v,0),isM=g.type==='sum';return{cur:c,tgt:g.target||0,label:isM?money(c):String(Math.round(c)),of:'из '+(isM?money(g.target||0):(g.target||0)+' '+(g.unit||'')),left:'осталось '+(isM?money(Math.max(0,(g.target||0)-c)):Math.max(0,(g.target||0)-c)),money:isM}}
  const st=tasks().filter(t=>t.goal===g.id),d=st.filter(t=>t.done&&t.res!=='no').length;return{cur:d,tgt:st.length,label:d+' '+plural(d,'шаг','шага','шагов'),of:'из '+st.length,left:''}}
function gPace(g,p){if(!g.end||!g.start||!p.tgt)return null;const tot=Math.max(1,dBetween(g.start,g.end)),gone=Math.min(tot,Math.max(0,dBetween(g.start,TODAY))),left=Math.max(1,tot-gone),exp=p.tgt*gone/tot,need=(p.tgt-p.cur)/left;
  if(p.cur>=p.tgt)return{cls:'ok',t:'Цель достигнута 🎉',m:gone/tot};
  const per=v=>p.money?money(v):Math.ceil(v)+(g.type==='num'?' '+(g.unit||''):''),nt=left>45?per(need*30)+' в месяц':left>10?per(need*7)+' в неделю':per(need)+' в день';
  if(g.type==='once')return{cls:p.cur>=exp*0.95?'ok':'behind',t:(p.cur>=exp*0.95?'В темпе':'Отстаёшь')+' · осталось шагов: '+(p.tgt-p.cur),m:gone/tot};
  return p.cur>=exp*0.95?{cls:'ok',t:'В темпе · нужно '+nt,m:gone/tot}:{cls:'behind',t:'Отстаёшь · нужно '+nt,m:gone/tot}}
function plural(n,a,b,c){n=Math.abs(n)%100;const m=n%10;if(n>10&&n<20)return c;if(m>1&&m<5)return b;if(m===1)return a;return c}
/* день */
const dayId=k=>'d_'+ymd(k);
const dayRec=k=>get(dayId(k))||{};
function patchDay(k,p){const r=DB.recs[dayId(k)];put({...(r&&!r.del?r:{}),id:dayId(k),t:'day',date:k,...p})}

/* ---------- копия и восстановление ---------- */
function exportJSON(){return JSON.stringify({app:'karta',v:2,ver:VERSION,exported:now(),recs:Object.values(DB.recs)})}
function importJSON(text){const j=JSON.parse(text);if(!j||j.app!=='karta'||j.v!==2||!Array.isArray(j.recs))throw new Error('format');return sanitize(j.recs)}
