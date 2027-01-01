/* Карта жизни v2 — экраны */
'use strict';
let tab='today',openKey=null,collapsed={},showDone={},showLeft=false;
const X='<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const GEAR='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';

/* ---------- общие элементы ---------- */
let tt;function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2200)}
let ut,undoCur=null;
function showUndo(label,log){undoCur=log;$('undoT').textContent=label||'Готово';$('undo').hidden=false;clearTimeout(ut);ut=setTimeout(()=>{$('undo').hidden=true;undoCur=null},5000)}
$('undoB').onclick=()=>{if(!undoCur)return;const l=undoCur;undoCur=null;$('undo').hidden=true;txLog=null;undoLog(l);toast('Отменено');render()};
function buzz(el){try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}if(el){el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}}
function sheet(html){if(!sheetOpen()){$('undo').hidden=true;undoCur=null}$('sheet').innerHTML='<div class="grab"></div>'+html;$('scrim').classList.add('on');$('sheet').scrollTop=0;const x=$('sx');if(x)x.onclick=hide}
function hide(){$('scrim').classList.remove('on');if(typeof stopMic==='function')stopMic();render()}
const sheetOpen=()=>$('scrim').classList.contains('on');
$('scrim').addEventListener('click',e=>{if(e.target===$('scrim'))hide()});
const micBtn=(ta,label)=>typeof SR!=='undefined'&&SR?`<button type="button" class="btn2 dmic" data-mic="${ta}">🎙 ${label||'Надиктовать'}</button>`:'';
function bindMics(){$('sheet').querySelectorAll('[data-mic]').forEach(b=>b.onclick=()=>{startMic(b.dataset.mic,b);b.textContent=recOn?'■ Остановить':'🎙 Надиктовать ещё'})}
const shHead=t=>`<div class="sh"><h2>${t}</h2><button class="x" id="sx" aria-label="Закрыть">${X}</button></div>`;
const chip=(attr,val,on,label,color)=>`<button ${attr}="${esc(val)}" class="${on?'on':''}">${color?`<span class="d" style="background:${color}"></span>`:''}${label}</button>`;
const sphPick=(cur,attr)=>ORDER.map(k=>chip(attr||'data-s',k,cur===k,SPH[k][0],SPH[k][1])).join('');
const dayLabel=k=>k===TODAY?'Сегодня':k===addDays(TODAY,1)?'Завтра':k===addDays(TODAY,-1)?'Вчера':'';

/* ---------- элементы плана (задача / клиент / привычка) ---------- */
function vmTask(t){const over=!t.done&&t.date&&t.date<TODAY,g=t.goal&&get(t.goal);
  const gp=g&&g.type!=='once'?gProg(g):null;const sub=[over?`<span class="over">просрочено ${dBetween(t.date,TODAY)} дн.</span>`:'',t.amt?money(t.amt):'',g?`<span class="gl">◎ ${esc(g.title)}${gp&&gp.tgt?' · '+esc(gp.label)+' из '+esc(gp.money?money(gp.tgt):gp.tgt):''}</span>`:'',t.rep?'🔁':'',t.res==='no'&&t.why?esc(t.why):''].filter(Boolean).join(' · ');
  const ss=t.virtual?[]:subtasks(t.id),ssd=ss.filter(x=>x.done).length;
  return{kind:'task',id:t.id,subs:ss,title:t.title||'Задача',sub:[ss.length?`<span style="color:${ssd===ss.length?'var(--grn)':'var(--ink)'}">☑ ${ssd} из ${ss.length}</span>`:'',t.note?'📝':'',sub].filter(Boolean).join(' · '),note:t.note||'',sph:t.sph,time:t.time,done:!!t.done,fail:t.res==='no',date:t.date,parseable:/\d/.test((t.title||'')+' '+(t.note||''))}}
function vmClient(c){return{kind:'client',id:c.id,title:(c.name||'Клиент')+(c.job?' · '+c.job:''),sub:[c.addr?esc(c.addr):'',c.amount?money(c.amount):''].filter(Boolean).join(' · '),sph:'work',time:c.time,done:!!c.done,date:c.date}}
function vmHabit(h,k){const st=hStreak(h),cnt=h.kind==='count'?{v:hval(h,k),t:hTarget(h,k)}:null;
  const hg=h.goal&&get(h.goal),hgp=hg?gProg(hg):null;
  return{kind:'habit',id:h.id,k,title:h.title,sub:[hg?`<span class="gl">◎ ${esc(hg.title)}${hgp&&hgp.tgt?' · '+esc(hgp.money?money(hgp.cur):Math.round(hgp.cur))+'/'+esc(hgp.money?money(hgp.tgt):hgp.tgt):''}</span>`:'',h.freq==='week'?weekCount(h,k)+' из '+(h.n||3)+' за неделю':'',st.v>1&&k===TODAY?'🔥'+st.v:'',cnt&&h.unit&&!hg?esc(h.unit):''].filter(Boolean).join(' · '),sph:h.sph,time:h.time,done:hDone(h,k),count:cnt}}
function planFor(k){const L=[];const ts=tasksOn(k);if(k===TODAY)ts.push(...overdue());ts.forEach(t=>L.push(vmTask(t)));
  clients().filter(c=>c.date===k).forEach(c=>L.push(vmClient(c)));
  habits().filter(h=>hDue(h,k)&&(!h.from||k>=h.from)).forEach(h=>L.push(vmHabit(h,k)));return L}
const rkey=it=>it.kind+'|'+it.id+'|'+(it.k||'');
function rowHtml(it,doneRow){const c=SPH[it.sph]?SPH[it.sph][1]:'#888',k=rkey(it),swL=it.kind!=='habit';
  const right=it.count?`<div class="cnt"><button data-dec="${esc(k)}" aria-label="Минус">−</button><span class="v">${Math.round(it.count.v)}<small>/${Math.round(it.count.t)}</small></span><button data-inc="${esc(k)}" aria-label="Плюс">+</button></div>`:'';
  const acts=doneRow?(it.kind==='task'?[['b','reopen','Вернуть'],['r','del','Удалить']]:it.kind==='client'?[['b','reopen','Не сделано'],['','card','Карточка']]:[])
    :it.kind==='task'?[['g','done','Сделано'],['r','fail','Не вышло'],['b','tom','На завтра'],['','other','Другой день'],['','open','Открыть'],['','edit','Изменить'],['r','del','Удалить'],...(it.parseable?[['g','split','→ В клиенты и деньги']]:[])]
    :it.kind==='client'?[['g','done','Сделано'],['','card','Карточка'],['b','tom','На завтра'],['','other','Другой день'],['','edit','Изменить'],['r','del','Удалить']]
    :[['g','done',it.done?'Снять отметку':'Сделано'],['','hopen','Подробнее о привычке']];
  return `<div class="it${openKey===k?' open':''}" data-key="${esc(k)}" data-swl="${swL?1:0}"><div class="bgR">✓ Сделано</div><div class="bgL">На завтра →</div>
  <div class="row1" data-row="${esc(k)}"><span class="tm">${it.time?esc(it.time):''}</span><button class="ck${it.done?(it.fail?' fail':' on'):''}" data-ck="${esc(k)}" aria-label="Отметить">${it.done?(it.fail?'✕':'✓'):''}</button>
  <div class="tx"><b>${esc(it.title)}</b><small><span class="tag" style="background:${c}"></span>${it.sub||esc(SPH[it.sph]?SPH[it.sph][0]:'')}</small>${it.count?`<div class="mini"><i style="width:${Math.min(100,it.count.v/it.count.t*100)}%;background:${c}"></i></div>`:''}</div>${right}</div>
  ${it.subs&&it.subs.length&&!doneRow?`<div class="subs">${it.subs.map(x=>`<button class="subi${x.done?' dn':''}" data-sub="${esc(x.id)}"><span class="sck">${x.done?'✓':''}</span><span>${esc(x.title)}</span></button>`).join('')}</div>`:''}
  ${it.note?`<div class="tnote${it.note.length>240||it.note.split('\n').length>6?' long':''}">${esc(it.note)}</div>${it.note.length>240||it.note.split('\n').length>6?`<button class="tmore" data-a="open" data-k="${esc(k)}">Открыть полностью ↗</button>`:''}`:''}
  ${acts.length?`<div class="acts${acts.length>4?' a5':''}">${acts.map(([cl,a,l])=>`<button class="${cl}" data-a="${a}" data-k="${esc(k)}">${l}</button>`).join('')}</div>`:''}</div>`}
function groupsHtml(items,ctx,allItems){allItems=allItems||items;
  const tm=x=>x.time?tmin(x.time):1e4,ord=[...items].sort((a,b)=>tm(a)-tm(b));
  return ORDER.map(s=>{const its=ord.filter(i=>i.sph===s),tot=allItems.filter(i=>i.sph===s),dn=tot.filter(i=>i.done).length;if(!tot.length)return'';const c=SPH[s][1],ck=ctx+s;
    return `<div class="grp${collapsed[ck]?' col':''}" data-g="${s}"><button class="gh" data-gh="${ck}"><span class="dt" style="background:${c}"></span><b>${SPH[s][0]}</b><span class="gc">${dn} из ${tot.length}</span><span class="gbar"><i style="width:${dn/tot.length*100}%;background:${c}"></i></span><span class="chev">▾</span></button><div class="list">${its.map(i=>rowHtml(i)).join('')||'<div style="color:var(--mut);font-size:13px;padding:4px 6px 8px">Всё сделано ✓</div>'}</div></div>`}).join('')}
function doneHtml(done,ctx){return done.length?`<button class="done-h" data-dh="${ctx}"><span>Сделано · ${done.length}</span><span>${showDone[ctx]?'скрыть ▴':'показать ▾'}</span></button><div class="done-list ${showDone[ctx]?'on':''}">${done.map(i=>rowHtml(i,true)).join('')}</div>`:''}
const parseKey=k=>{const[kind,id,d]=String(k).split('|');return{kind,id,k:d||null}};

/* действия */
function taskSet(id,p){const t=getTask(id);if(!t)return null;const r=t.virtual?realize(t):t;return patch(r.id,p)}
function closeTask(id,res,why){const t=getTask(id);if(!t)return;if(res==='ok'&&t.debt&&get(t.debt)){paySheet(id);return}
  const g=t.goal&&get(t.goal),save=res==='ok'&&t.amt>0&&g&&g.type==='sum'&&g.src==='manual';
  tx(res==='ok'?'Сделано: '+t.title+(save?' · +'+money(t.amt)+' в цель':''):'Закрыто «не вышло»',()=>{taskSet(id,{done:true,res,why:why||null,doneAt:now()});if(save)add('glog',{goal:g.id,date:TODAY,v:t.amt})})}
function paySheet(id){const t=getTask(id),d=t&&get(t.debt);if(!d)return;const bal=debtBal(d);
  sheet(shHead('Платёж · '+esc(d.name))+`<div class="hint" style="margin:0 2px 8px">Остаток долга: <b style="color:var(--ink)">${money(bal)}</b>${d.apr?' · '+d.apr+'%':''}. Сумма уменьшит долг и запишется в личные расходы «Кредиты».</div><input class="numi" id="pyV" inputmode="decimal" value="${t.amt||d.min||''}" placeholder="$ сумма"><button class="go" id="pyGo">Внести платёж</button>`);
  $('pyGo').onclick=()=>{const v=Math.min(bal,num($('pyV').value));if(!(v>0)){toast('Введи сумму');return}hide();tx(d.name+': −'+money(v)+(bal-v<=0?' · закрыт! 🎉':''),()=>{add('money',{k:'pe',c:'Кредиты',v,date:TODAY,debt:d.id,note:d.name});taskSet(id,{done:true,res:'ok',doneAt:now()})})}}
function reopenTask(id){tx('Вернул в работу',()=>taskSet(id,{done:false,res:null,why:null,doneAt:null}))}
function moveTask(id,k){const t=getTask(id);if(!t)return;tx(k?'Перенесено на '+fmt(k,{weekday:'short',day:'numeric',month:'short'}):'Убрано в «Без даты»',()=>taskSet(id,{date:k||null,done:false,res:null,moved:(t.moved||0)+1}))}
function delTask(id){const t=getTask(id);if(!t)return;tx('Удалено: '+t.title,()=>{const r=t.virtual?realize(t):t;subtasks(r.id).forEach(x=>remove(x.id));remove(r.id)})}
function toggleSub(sid){const x=get(sid);if(!x)return;const on=!x.done;txLog=null;patch(sid,{done:on,res:on?'ok':null,doneAt:on?now():null});const ss=subtasks(x.parent);if(on&&ss.length&&ss.every(s=>s.done)){const p=get(x.parent);toast('Все подзадачи готовы'+(p&&!p.done?' — можно закрыть «'+p.title+'»':''))}buzz();if(sheetOpen()&&$('tcSubs'))taskCard(x.parent,window.__tcBack);else render()}
function clientDone(id,on){const c=get(id);if(!c)return;tx(on?(c.name||'Клиент')+(c.amount?': +'+money(c.amount)+' в выручку':': сделано'):'Отметка снята',()=>{patch(id,{done:on,doneAt:on?now():null});
  moneyRecs().filter(m=>m.ref===id).forEach(m=>remove(m.id));if(on&&c.amount>0)add('money',{k:'rev',c:'Клиенты',v:c.amount,date:c.date&&c.date<=TODAY?c.date:TODAY,ref:id,note:c.name})})}
function moveClient(id,k){const c=get(id);if(!c)return;tx('Перенесено на '+fmt(k,{weekday:'short',day:'numeric',month:'short'}),()=>patch(id,{date:k}))}
function habitToggle(id,k){const h=get(id);if(!h)return;const on=!hDone(h,k);tx(on?h.title+' ✓':'Отметка снята',()=>setH(h,k,on?(h.kind==='count'?Math.max(hval(h,k),hTarget(h,k)):1):0))}
function habitStep(id,k,d){const h=get(id);if(!h)return;const was=hDone(h,k);txLog=null;setH(h,k,Math.max(0,hval(h,k)+d));if(!was&&hDone(h,k))toast(h.title+' — норма на сегодня ✓')}
function doDone(p,on){if(p.kind==='task'){on?closeTask(p.id,'ok'):reopenTask(p.id)}else if(p.kind==='client')clientDone(p.id,on);else habitToggle(p.id,p.k)}
function itemDone(p){if(p.kind==='task'){const t=getTask(p.id);return t&&t.done}if(p.kind==='client'){const c=get(p.id);return c&&c.done}const h=get(p.id);return h&&hDone(h,p.k)}
function moveItem(p,k){p.kind==='task'?moveTask(p.id,k):moveClient(p.id,k)}
function baseDate(p){if(p.kind==='task'){const t=getTask(p.id);return t&&t.date&&t.date>=TODAY?t.date:TODAY}const c=get(p.id);return c&&c.date&&c.date>=TODAY?c.date:TODAY}
function doAct(a,p,btn){openKey=null;
  if(a==='done')doDone(p,p.kind==='habit'?null:true);
  if(a==='reopen')doDone(p,false);
  if(a==='fail'){failSheet(p.id);return}
  if(a==='tom')moveItem(p,addDays(baseDate(p),1));
  if(a==='del'){p.kind==='task'?delTask(p.id):(()=>{const c=get(p.id);tx('Удалено: '+(c&&c.name||'клиент'),()=>{moneyRecs().filter(m=>m.ref===p.id).forEach(m=>remove(m.id));remove(p.id)})})()}
  if(a==='edit'){p.kind==='task'?taskForm(getTask(p.id)):clientForm(get(p.id));return}
  if(a==='card'){clientCard(p.id);return}
  if(a==='open'){taskCard(p.id);return}
  if(a==='split'){splitTask(p.id);return}
  if(a==='hopen'){habitSheet(p.id);return}
  if(a==='other'){openKey=rkeyOf(p);const box=btn.closest('.it'),ex=box.querySelector('.days7');if(ex){ex.remove();return}const d=document.createElement('div');d.className='days7';const b0=baseDate(p);
    d.innerHTML=Array.from({length:7},(_,j)=>{const k=addDays(b0,j+2);return `<button data-mv="${k}">${fmt(k,{weekday:'short',day:'numeric'})}</button>`}).join('')+(p.kind==='task'?'<button data-mv="">Без даты</button>':'')+'<button data-mvp="1">Выбрать дату…</button>';box.appendChild(d);
    d.querySelectorAll('[data-mv]').forEach(x=>x.onclick=ev=>{ev.stopPropagation();openKey=null;moveItem(p,x.dataset.mv||null);render()});
    d.querySelector('[data-mvp]').onclick=ev=>{ev.stopPropagation();datePick('Перенести на',b0,k=>{openKey=null;moveItem(p,k)})};return}
  render()}
const rkeyOf=p=>p.kind+'|'+p.id+'|'+(p.k||'');
function datePick(title,def,cb){sheet(shHead(title)+`<input type="date" class="inp" id="dpk" value="${def}"><button class="go" id="dpGo">Готово</button>`);$('dpGo').onclick=()=>{const v=$('dpk').value;if(!isDate(v)){toast('Выбери дату');return}hide();cb(v);render()}}
function bindRows(root){
  root.querySelectorAll('[data-gh]').forEach(b=>b.onclick=()=>{collapsed[b.dataset.gh]=!collapsed[b.dataset.gh];render()});
  root.querySelectorAll('[data-dh]').forEach(b=>b.onclick=()=>{showDone[b.dataset.dh]=!showDone[b.dataset.dh];render()});
  root.querySelectorAll('[data-ck]').forEach(b=>b.onclick=e=>{e.stopPropagation();const p=parseKey(b.dataset.ck);openKey=null;doDone(p,p.kind==='habit'?null:!itemDone(p));render();buzz(root.querySelector(`[data-row="${CSS.escape(b.dataset.ck)}"]`))});
  root.querySelectorAll('[data-inc],[data-dec]').forEach(b=>b.onclick=e=>{e.stopPropagation();const kk=b.dataset.inc||b.dataset.dec,p=parseKey(kk);habitStep(p.id,p.k,b.dataset.inc?1:-1);render();buzz(root.querySelector(`[data-row="${CSS.escape(kk)}"]`))});
  root.querySelectorAll('[data-a]').forEach(b=>b.onclick=e=>{e.stopPropagation();doAct(b.dataset.a,parseKey(b.dataset.k),b)});
  root.querySelectorAll('[data-sub]').forEach(b=>b.onclick=e=>{e.stopPropagation();toggleSub(b.dataset.sub)});
  root.querySelectorAll('.it').forEach(swipe)}
function swipe(it){const row=it.querySelector('.row1');let x0=null,y0=0,dx=0,moved=false,blocked=false;const k=it.dataset.key,swL=it.dataset.swl==='1';
  row.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;x0=e.clientX;y0=e.clientY;dx=0;moved=false;blocked=false;try{row.setPointerCapture(e.pointerId)}catch(_){}});
  row.addEventListener('pointermove',e=>{if(x0===null)return;dx=e.clientX-x0;if(!swL&&dx<0){if(dx<-30&&Math.abs(dx)>Math.abs(e.clientY-y0))blocked=true;dx=0}if(!moved&&Math.abs(dx)>8&&Math.abs(dx)>Math.abs(e.clientY-y0)){moved=true;row.classList.add('drag')}if(moved){row.style.transform=`translateX(${Math.max(-140,Math.min(140,dx))}px)`;it.style.setProperty('--rh',row.offsetHeight+'px');it.classList.toggle('swR',dx>0);it.classList.toggle('swL',dx<0)}});
  const end=()=>{if(x0===null)return;row.classList.remove('drag');const d=dx;x0=null;const p=parseKey(k);
    if(moved&&d>80){row.style.transform='translateX(110%)';setTimeout(()=>{openKey=null;if(!itemDone(p))doDone(p,p.kind==='habit'?null:true);render()},170);buzz()}
    else if(moved&&d<-80&&swL){row.style.transform='translateX(-110%)';setTimeout(()=>{openKey=null;moveItem(p,addDays(baseDate(p),1));render()},170);buzz()}
    else if(blocked){row.style.transform='';it.classList.remove('swR','swL');toast('Привычку не переносят: завтра она появится сама. Свайп вправо — сделано')}
    else{row.style.transform='';it.classList.remove('swR','swL');if(!moved){openKey=openKey===k?null:k;render()}}};
  row.addEventListener('pointerup',end);row.addEventListener('pointercancel',()=>{x0=null;row.style.transform='';row.classList.remove('drag');it.classList.remove('swR','swL')})}
function taskCard(id,back){const t=getTask(id);if(!t)return;window.__tcBack=back;const again=()=>taskCard(id,back);const g=t.goal&&get(t.goal),r=t.rep&&get(t.rep),over=!t.done&&t.date&&t.date<TODAY;
  const meta=[t.date?(dayLabel(t.date)?dayLabel(t.date)+', ':'')+fmt(t.date,{weekday:'short',day:'numeric',month:'long'}):'Без даты',t.time||'',SPH[t.sph]?SPH[t.sph][0]:''].filter(Boolean).join(' · ');
  sheet(shHead('Задача')+`<div class="tcard"><div class="tt">${esc(t.title||'Задача')}</div><div class="tm2"><span class="tag" style="background:${SPH[t.sph]?SPH[t.sph][1]:'#888'}"></span>${esc(meta)}${over?' · <span style="color:var(--red);font-weight:700">просрочено '+dBetween(t.date,TODAY)+' дн.</span>':''}</div>
   ${g?`<div class="tm2">◎ Шаг к цели: <b>${esc(g.title)}</b></div>`:''}${r?`<div class="tm2">🔁 ${esc(repText(r))}</div>`:''}${t.done?`<div class="tm2" style="color:${t.res==='no'?'var(--red)':'var(--grn)'}">${t.res==='no'?'✕ Не вышло'+(t.why?': '+esc(t.why):''):'✓ Сделано'}</div>`:''}
   ${t.done?'':`<div class="lbl">Когда</div><div class="pick">${[[TODAY,'Сегодня'],[addDays(TODAY,1),'Завтра'],...Array.from({length:4},(_,j)=>{const k=addDays(TODAY,j+2);return[k,fmt(k,{weekday:'short',day:'numeric'})]})].map(([k,l])=>chip('data-when',k,t.date===k,l)).join('')}${chip('data-when','pick',t.date&&(t.date<TODAY||t.date>addDays(TODAY,5)),t.date&&(t.date<TODAY||t.date>addDays(TODAY,5))?esc(fmt(t.date,{day:'numeric',month:'short'})):'Другая дата…')}${chip('data-when','',!t.date,'Без даты')}</div><input type="date" class="inp" id="tcDate" hidden style="margin-top:8px" value="${esc(t.date||TODAY)}">`}
   ${t.note?`<div class="tdesc">${esc(t.note)}</div>`:'<div class="small">Описания нет. Добавить — «Изменить».</div>'}</div>
   ${t.virtual?'':`<div class="lbl">Подзадачи${subtasks(id).length?' · '+subtasks(id).filter(x=>x.done).length+' из '+subtasks(id).length:''}</div><div id="tcSubs" class="subs" style="display:block">${subtasks(id).map(x=>`<div class="subrow"><button class="subi${x.done?' dn':''}" data-sub="${esc(x.id)}"><span class="sck">${x.done?'✓':''}</span><span>${esc(x.title)}</span></button><button class="del" data-sdel="${esc(x.id)}" aria-label="Удалить подзадачу">×</button></div>`).join('')}</div><div class="g2" style="margin-top:8px"><input class="inp" id="tcSubT" maxlength="200" placeholder="Новая подзадача" style="font-size:15px;padding:11px"><button class="go" id="tcSubGo" style="margin:0;padding:11px">+ Добавить</button></div>`}
   <div class="iacts" style="margin-top:14px">${t.done?'<button class="g" id="tcRe">Вернуть в работу</button>':'<button class="g" id="tcDone">Сделано</button><button id="tcTom">На завтра</button>'}<button id="tcEd">Изменить</button>${/\d/.test((t.title||'')+(t.note||''))?'<button class="g" id="tcSp">→ В клиенты</button>':''}<button class="r" id="tcDel">Удалить</button></div>`);
  const k='task|'+id+'|';if($('tcDone'))$('tcDone').onclick=()=>{hide();closeTask(id,'ok')};if($('tcRe'))$('tcRe').onclick=()=>{hide();reopenTask(id)};if($('tcTom'))$('tcTom').onclick=()=>{hide();moveTask(id,addDays(t.date&&t.date>=TODAY?t.date:TODAY,1))};
  $('sheet').querySelectorAll('[data-sub]').forEach(b=>b.onclick=()=>toggleSub(b.dataset.sub));$('sheet').querySelectorAll('[data-sdel]').forEach(b=>b.onclick=()=>{const x=get(b.dataset.sdel);if(x){tx('Подзадача удалена',()=>remove(x.id));again()}});
  if($('tcSubGo')){const addS=()=>{const v=$('tcSubT').value.trim();if(!v)return;txLog=null;addSub(id,v);again();setTimeout(()=>{try{$('tcSubT').focus()}catch(e){}},50)};$('tcSubGo').onclick=addS;$('tcSubT').onkeydown=e=>{if(e.key==='Enter')addS()}}
  $('sheet').querySelectorAll('[data-when]').forEach(b=>b.onclick=()=>{const v=b.dataset.when;if(v==='pick'){const d=$('tcDate');d.hidden=false;d.onchange=()=>{if(isDate(d.value)){moveTask(id,d.value);again()}};d.focus();try{d.showPicker&&d.showPicker()}catch(e){}return}moveTask(id,v||null);again()});
  if(back){const h=$('sheet').querySelector('.sh h2');if(h){const bb=document.createElement('button');bb.className='link';bb.textContent='← к цели';bb.style.cssText='color:var(--blu);font-weight:700;font-size:14px;margin-right:8px';bb.onclick=back;h.prepend(bb)}}
  $('tcEd').onclick=()=>taskForm(getTask(id));if($('tcSp'))$('tcSp').onclick=()=>splitTask(id);$('tcDel').onclick=()=>{hide();delTask(id)}}
function splitTask(id){const t=getTask(id);if(!t)return;const text=[t.title,t.note].filter(Boolean).join('\n'),date=t.date&&t.date>=TODAY?t.date:TODAY;vMode='split';vCtx={date};const r=parseRules(text);
  if(r.clients.length>=2||r.money.length)openVoice('split',{text,taskId:t.virtual?null:t.id,date});else clientFromTask(t,r.clients[0])}
function clientFromTask(t,pc){const text=[t.title,t.note].filter(Boolean).join(' '),nums=(text.match(/\$?\s*\d+[.,]?\d*/g)||[]).map(x=>num(x)).filter(n=>n>=20),sum=nums.reduce((a,b)=>a+b,0);
  const job=pc&&pc.job?pc.job:(t.title||'').replace(/\$?\s*\d{2,6}([.,]\d+)?\s*(\$|долл[а-я]*|бакс[а-я]*)?/g,' ').replace(/(^|\s)(и|за|по|стоит)(?=\s|$)/g,' ').replace(/\s+/g,' ').trim();
  clientForm(null,t.date&&t.date>=TODAY?t.date:TODAY,{name:pc&&pc.name&&pc.name!=='Клиент'?pc.name:'',job,amount:pc&&pc.amount?pc.amount:sum,time:t.time||'',note:t.note||'',fromTask:t.virtual?null:(t.id||null),
    hint:nums.length>1&&!(pc&&pc.amount)?'В тексте несколько сумм ('+nums.map(n=>'$'+n).join(' + ')+') — сложил в $'+sum+'. Если это разные клиенты, поправь сумму и добавь второго отдельно.':''})}
function failSheet(id){const t=getTask(id);if(!t)return;sheet(shHead('Почему не вышло?')+`<div class="hint" style="margin:0 2px 8px">«${esc(t.title)}» закроется с пометкой ✕ — в Итогах видно, что чаще мешает.</div><div class="why">${WHY.map(w=>`<button data-why="${esc(w)}">${esc(w)}</button>`).join('')}</div><button class="go" id="fTom" style="background:var(--card2);color:var(--ink)">Не закрывать — перенести на завтра</button>`);
  $('sheet').querySelectorAll('[data-why]').forEach(b=>b.onclick=()=>{closeTask(id,'no',b.dataset.why);hide()});$('fTom').onclick=()=>{moveTask(id,addDays(TODAY,1));hide()}}

/* ---------- СЕГОДНЯ ---------- */
let tdSel=null;
function paintToday(){if(!tdSel)tdSel=TODAY;const k=tdSel,isT=k===TODAY,L=planFor(k),done=L.filter(i=>i.done),todo=L.filter(i=>!i.done),m=moneyIn(k,k),dr=dayRec(k);
  const biz=[m.rev?'+'+money(m.rev):'',m.bc?'−'+money(m.bc):''].filter(Boolean).join(' '),me=[m.pi?'+'+money(m.pi):'',m.pe?'−'+money(m.pe):''].filter(Boolean).join(' ');
  const title=isT?'Сегодня':k===addDays(TODAY,1)?'Завтра':k===addDays(TODAY,-1)?'Вчера':fmt(k,{weekday:'long'}).replace(/^./,c=>c.toUpperCase());
  let h=`<div class="hdr"><div class="hd"><div class="dnav"><button id="dPrev" aria-label="Предыдущий день">‹</button><small class="lbl2">${esc(fmt(k,{weekday:isT?'long':'short',day:'numeric',month:'long'}))}</small><button id="dNext" aria-label="Следующий день">›</button>${isT?'':'<button class="backtd" id="dToday">К сегодня</button>'}</div><h1>${esc(title)}</h1></div><button class="gear" id="gear" aria-label="Настройки">${GEAR}</button></div>
  <button class="prog" id="prog"><div class="row"><span>${isT?'Прогресс дня':k<TODAY?'Итог дня':'План на день'}</span><b id="progT">${L.length?done.length+' из '+L.length:'—'}</b></div><div class="bar"><i id="progB" style="width:${L.length?done.length/L.length*100:0}%"></i></div><div class="left${showLeft?' on':''}" id="left">${todo.length?(k<TODAY?'Не сделано: ':'Осталось: ')+todo.map(i=>esc(i.title.split(' · ')[0])).join(', '):(L.length?'Всё сделано 🎉':'')}</div></button>
`;
  if(!L.length)h+=`<div class="sec"><h3>План</h3></div><div class="empty"><b>${k<TODAY?'В этот день ничего не было':'День пока пустой'}</b>${k<TODAY?'':'Нажми микрофон и скажи, что по плану: «в 10 Джонсон покраска 300, купить краску». Или добавь задачу во вкладке «Задачи», привычку — в «Целях».'}</div>`;
  else h+=`<div class="sec"><h3>План</h3><span>свайп → сделано · ← на завтра</span></div>`+(todo.length?groupsHtml(todo,'t',L):'<div class="empty"><b>Всё сделано</b>Хороший день.</div>');
  h+=`<div id="doneBox">${doneHtml(done,'today')}</div>`;
  h+=`<div class="sec" style="margin-top:18px"><h3>Деньги</h3></div>  <div class="money" id="money"><div class="t" id="mList"><small>${m.rev||m.bc||m.pi||m.pe?'приход и расход · нажми — что и куда':(isT?'за сегодня записей нет':'за этот день записей нет')}</small><b id="net">${m.rev+m.pi?'+'+money(m.rev+m.pi):'$0'}${m.bc+m.pe?' <span style="color:var(--red)">−'+money(m.bc+m.pe)+'</span>':''}</b><div class="sub" id="netSub">${m.rev||m.bc||m.pi||m.pe?esc('бизнес чистыми '+money(m.net)+(m.pi||m.pe?' · личное '+[m.pi?'+'+money(m.pi):'',m.pe?'−'+money(m.pe):''].filter(Boolean).join(' '):'')):'приход и расход — кнопка «+»'}</div></div><button class="plus" id="mPlus" aria-label="Добавить деньги">+</button></div>${revLine(k)}`;
  if(isT)h+=dr.closed?`<div class="closed">День закрыт · оценка ${dr.rate||'—'} · <button class="link" id="closeDay" style="color:var(--blu);font-weight:700">изменить</button></div>`:`<button class="close" id="closeDay"><div style="font-size:24px">🌙</div><div><b>Закрыть день</b><span>оценка дня и что делать с несделанным</span></div></button>`;
  else if(k<TODAY&&dr.rate)h+=`<div class="closed">Оценка дня: ${dr.rate}${dr.note?' · '+esc(dr.note.slice(0,80)):''}</div>`;
  else if(k>TODAY)h+=`<button class="close" id="addFut"><div style="font-size:24px">＋</div><div><b>Добавить на ${esc(fmt(k,{weekday:'short',day:'numeric'}))}</b><span>клиент, задача или деньги</span></div></button>`;
  const root=$('tToday');root.innerHTML=h;bindRows(root);
  const go=d=>{tdSel=d;tdUser=d!==TODAY;openKey=null;showLeft=false;render()};
  $('dPrev').onclick=()=>go(addDays(k,-1));$('dNext').onclick=()=>go(addDays(k,1));if($('dToday'))$('dToday').onclick=()=>go(TODAY);
  $('gear').onclick=openSettings;$('prog').onclick=()=>{showLeft=!showLeft;render()};$('mPlus').onclick=()=>openMoney({date:k});$('mList').onclick=()=>moneyList(k);if($('closeDay'))$('closeDay').onclick=closeDaySheet;if($('addFut'))$('addFut').onclick=()=>addChoice(k)}
let tdUser=false;
function revLine(k){return goals().filter(g=>g.type==='sum'&&g.src==='revenue'&&g.target&&(!g.end||g.end>=k)&&(!g.start||g.start<=k)).map(g=>{const p=gProg(g),left=Math.max(0,g.target-p.cur),days=g.end?Math.max(1,dBetween(TODAY,g.end)+1):30;
  return `<div class="nx" style="margin-top:8px">◎ <b>${esc(g.title)}</b>: ${money(p.cur)} из ${money(g.target)}${left>0?' · нужно ~'+money(left/days)+' в день':' · достигнута 🎉'}</div>`}).join('')}
/* калькулятор денег */
let mD='in',mW='biz',mV='',mC=null,mDate=null;
const MKEY=(d,w)=>d==='in'?(w==='biz'?'rev':'pi'):(w==='biz'?'bc':'pe');
function openMoney(pre){pre=pre||{};mD=pre.d||'in';mW=pre.w||'biz';mV='';mC=null;mDate=pre.date||TODAY;paintMoney()}
function paintMoney(){const k=MKEY(mD,mW);
  sheet(shHead('Деньги')+`<div class="seg two"><button data-d="in" class="${mD==='in'?'on':''}">＋ Приход</button><button data-d="out" class="${mD==='out'?'on':''}">− Расход</button></div>
  <div class="seg two"><button data-w="biz" class="${mW==='biz'?'on':''}">Бизнес</button><button data-w="me" class="${mW==='me'?'on':''}">Личное и семья</button></div>
  <div class="mlabel">Записываю: <b>${KL[k][0]}</b>${mDate!==TODAY?' · '+fmt(mDate,{day:'numeric',month:'short'}):''}</div>
  <div class="disp ${mV?'':'ph'}">${mD==='in'?'+':'−'}$${esc(mV||'0')}</div>
  <div class="cats">${CATS[k].map(c=>`<button data-c="${esc(c)}" class="${mC===c?'on':''}">${esc(c)}</button>`).join('')}</div>
  ${k==='pe'&&mC==='Кредиты'&&debts().length?`<div class="small" style="text-align:center">Платёж по долгу удобнее вносить в «Цели → Закрыть долги» — он сам спишется с нужной карты.</div>`:''}
  <div class="pad">${['1','2','3','4','5','6','7','8','9','.','0','⌫'].map(x=>`<button data-kp="${x}">${x}</button>`).join('')}</div>
  <button class="go" id="mGo" ${+mV>0?'':'disabled'}>${+mV>0?'Добавить '+(mD==='in'?'+':'−')+'$'+esc(mV):'Введи сумму'}</button>`);
  const S=$('sheet');S.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{mD=b.dataset.d;mC=null;paintMoney()});
  S.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{mW=b.dataset.w;mC=null;paintMoney()});
  S.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{mC=mC===b.dataset.c?null:b.dataset.c;paintMoney()});
  S.querySelectorAll('[data-kp]').forEach(b=>b.onclick=()=>{const x=b.dataset.kp;if(x==='⌫')mV=mV.slice(0,-1);else if(x==='.'){if(!mV.includes('.'))mV=(mV||'0')+'.'}else if(mV.replace('.','').length<7&&!(mV.includes('.')&&mV.split('.')[1].length>=2))mV=(mV==='0'?'':mV)+x;paintMoney()});
  $('mGo').onclick=()=>{const v=Math.round(num(mV)*100)/100;if(!(v>0))return;const kk=k,c=mC||'Другое',d=mDate;hide();tx(KL[kk][0]+' · '+c+': '+money(v),()=>add('money',{k:kk,c,v,date:d}));buzz($('money'))}}
function moneyList(k){const L=moneyRecs().filter(m=>m.date===k).sort((a,b)=>a.upd<b.upd?1:-1);
  sheet(shHead('Деньги · '+esc(fmt(k,{day:'numeric',month:'long'})))+(L.length?L.map(m=>`<div class="mrow"><span class="d" style="background:${KL[m.k][1]}"></span><div class="t">${esc(m.c||'')}${m.note?' · '+esc(m.note):''}<small>${KL[m.k][0]}${m.ref?' · от клиента':''}${m.debt?' · платёж по долгу':''}</small></div><b>${m.k==='rev'||m.k==='pi'?'+':'−'}${money(m.v)}</b><button class="del" data-dm="${esc(m.id)}" aria-label="Удалить">×</button></div>`).join(''):'<div class="hint">За этот день записей нет.</div>')+`<button class="go" id="mlAdd">+ Добавить</button>`);
  $('sheet').querySelectorAll('[data-dm]').forEach(b=>b.onclick=()=>{const m=get(b.dataset.dm);if(!m)return;tx('Запись удалена',()=>{remove(m.id);if(m.ref){const c=get(m.ref);if(c&&c.done)patch(c.id,{done:false})}});moneyList(k)});$('mlAdd').onclick=()=>openMoney({date:k})}
function closeDaySheet(){const k=TODAY,dr=dayRec(k);let r=dr.rate||0;const left=planFor(k).filter(i=>!i.done&&i.kind!=='habit');
  const p=()=>{sheet(shHead('Закрыть день')+`<div style="color:var(--mut);font-size:14px">Как прошёл день? 1 — тяжёлый, 5 — отличный</div><div class="rate">${[1,2,3,4,5].map(n=>`<button data-r="${n}" class="${r===n?'on':''}">${n}</button>`).join('')}</div>
   ${left.length?`<div class="lbl">Не сделано · ${left.length}</div><div class="small" style="margin-top:0">${left.map(i=>esc(i.title)).join(', ')}</div><div class="why" style="margin-top:8px"><button id="cdTom">Всё на завтра</button><button id="cdKeep">Оставить как есть</button></div>`:''}
   <label class="fld"><small>Заметка о дне — сохранится в «Итоги → Дневник дня»</small><textarea class="inp" id="cdN" maxlength="2000" placeholder="Что получилось, что мешало">${esc(dr.note||'')}</textarea></label>
   <button class="btn2" id="cdV" style="margin-top:8px">🎙 Надиктовать итог дня</button><div class="small">Скажи, например: «выручка 400, бензин 30, приседания сделал, день тяжёлый, клиент перенёс». Суммы уйдут в деньги, привычки отметятся, а весь текст сохранится в дневник дня. Перед записью покажу, что куда.</div>
   <button class="go" id="cGo" ${r?'':'disabled'}>Закрыть день</button>`);
   $('sheet').querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{r=+b.dataset.r;const n=$('cdN').value;p();$('cdN').value=n});
   if($('cdTom'))$('cdTom').onclick=()=>{tx('Перенесено на завтра: '+left.length,()=>left.forEach(i=>i.kind==='task'?taskSet(i.id,{date:addDays(TODAY,1)}):patch(i.id,{date:addDays(TODAY,1)})));const n=$('cdN').value;left.length=0;p();$('cdN').value=n};
   if($('cdKeep'))$('cdKeep').onclick=()=>{const n=$('cdN').value;left.length=0;p();$('cdN').value=n};
   $('cdV').onclick=()=>{patchDay(k,{note:$('cdN').value.slice(0,2000)});openVoice('evening')};
   $('cGo').onclick=()=>{const n=$('cdN').value.slice(0,2000);hide();tx('День закрыт · оценка '+r,()=>patchDay(k,{rate:r,note:n,closed:true}))}};p()}

/* ---------- КАЛЕНДАРЬ ---------- */
let calSel=TODAY,calAnchor=TODAY,calView='week',calF='all';
function ringSvg(p,c){const r=10,C=2*Math.PI*r;return `<svg viewBox="0 0 26 26"><circle cx="13" cy="13" r="${r}" fill="none" stroke="${c}" stroke-opacity=".2" stroke-width="3.5"/><circle cx="13" cy="13" r="${r}" fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="${C*Math.max(p,.001)} ${C}" transform="rotate(-90 13 13)"/></svg>`}
const calItems=k=>planFor(k).filter(i=>calF==='all'||i.sph===calF);
const showMoney=()=>calF==='all'||calF==='work'||calF==='fin';
function dayMark(mm){if(!showMoney())return'<span class="m"></span>';if(mm.rev||mm.bc)return `<span class="m${mm.net<0?' neg':''}">${sm(mm.net)}</span>`;if(mm.pe||mm.pi){const v=mm.pi-mm.pe;return `<span class="m me">${sm(v)}</span>`}return '<span class="m"></span>'}
function paintCal(){const a=parse(calAnchor),WD=['пн','вт','ср','чт','пт','сб','вс'];
  let h=`<div class="top"><div><small>${a.getFullYear()}</small><h1 style="text-transform:capitalize">${esc(a.toLocaleDateString('ru-RU',{month:'long'}))}</h1></div><div class="nav"><button id="cPrev" aria-label="Назад">‹</button><button class="td" id="cTdy">Сегодня</button><button id="cNext" aria-label="Вперёд">›</button></div></div>
  <button class="btn2 clb" id="cClients">👥 Клиенты${contacts().length?' · '+contacts().length:''}</button>
  <div class="vseg"><button data-v="week" class="${calView==='week'?'on':''}">Неделя</button><button data-v="month" class="${calView==='month'?'on':''}">Месяц</button></div>
  <div class="chips">${chip('data-f','all',calF==='all','Все')}${ORDER.map(s=>chip('data-f',s,calF===s,SPH[s][0],SPH[s][1])).join('')}</div>`;
  if(calView==='week'){const w=monday(calAnchor);h+=`<div class="week">${Array.from({length:7},(_,i)=>{const k=addDays(w,i),its=calItems(k),dn=its.filter(x=>x.done).length,mm=moneyIn(k,k),has=mm.rev||mm.bc;
    return `<button class="wd${k===calSel?' sel':''}${k===TODAY?' today':''}" data-day="${k}"><small>${WD[i]}</small><b>${parse(k).getDate()}</b>${ringSvg(its.length?dn/its.length:0,k===calSel?'#04130D':'#34D399')}${dayMark(mm)}</button>`}).join('')}</div>`}
  else{const y=a.getFullYear(),mo=a.getMonth(),first=new Date(y,mo,1),start=addDays(key(first),-((first.getDay()+6)%7)),last=key(new Date(y,mo+1,0)),ms=moneyIn(key(first),last);let g=WD.map(w=>`<div class="h">${w}</div>`).join('');
    for(let i=0;i<42;i++){const k=addDays(start,i),dd=parse(k),inM=dd.getMonth()===mo;if(i===35&&!inM)break;const its=calItems(k),dn=its.filter(x=>x.done).length,mm=moneyIn(k,k),has=mm.rev||mm.bc,sp=[...new Set(its.map(x=>x.sph))].slice(0,4);
      g+=`<button class="dc${inM?'':' out'}${k===TODAY?' today':''}${k===calSel?' sel':''}" data-day="${k}">${dd.getDate()}${k<=TODAY&&its.length?`<span class="pb"><i style="width:${dn/its.length*100}%"></i></span>`:`<span class="dots">${sp.map(x=>`<i style="background:${SPH[x][1]}"></i>`).join('')}</span>`}${inM?dayMark(mm):'<span class="m"></span>'}</button>`}
    h+=`<div class="month"><div class="mg">${g}</div><div class="mleg"><span>полоска — сделано, точки — план</span><span>за месяц чистыми <b>${money(ms.net)}</b></span></div></div>`}
  const its=calItems(calSel),done=its.filter(i=>i.done),todo=its.filter(i=>!i.done),mm=moneyIn(calSel,calSel),past=calSel<TODAY;
  h+=`<div class="dayh"><h2>${esc((dayLabel(calSel)?dayLabel(calSel)+', ':'')+fmt(calSel,{weekday:'short',day:'numeric',month:'long'}))}</h2><button id="addDay">+ добавить</button></div>
  <div class="dsum"><div><small>сделано</small><b>${done.length}/${its.length}</b></div><button id="dsM" style="text-align:left;background:linear-gradient(180deg,#16161F,#0F0F15);border:1px solid rgba(255,255,255,.06);border-radius:14px;padding:8px 10px"><small style="display:block;font-size:11px;color:var(--mut)">деньги</small><b style="font-size:15px;font-family:var(--mono)">${mm.rev+mm.pi?'+'+sm(mm.rev+mm.pi):''}${mm.rev+mm.pi&&mm.bc+mm.pe?' ':''}${mm.bc+mm.pe?'<span style="color:var(--red)">−'+sm(mm.bc+mm.pe)+'</span>':''}${mm.rev+mm.pi+mm.bc+mm.pe?'':'—'}</b></button><div><small>клиентов</small><b>${its.filter(i=>i.kind==='client').length}</b></div></div>`;
  h+=its.length?groupsHtml(todo,'c',its):`<div class="empty" style="margin-top:10px"><b>${moneyRecs().some(m=>m.date===calSel)?'Дел нет':past?'В этот день ничего не было':'Пока пусто'}</b>${past?'':'Нажми «+ добавить» или скажи в микрофон: «в пятницу в 10 Ли, кухня, 600».'}</div>`;
  h+=doneHtml(done,'cal');
  {const ML=moneyRecs().filter(m=>m.date===calSel).sort((a,b)=>a.upd<b.upd?-1:1);if(ML.length)h+=`<div class="sec" style="margin-top:16px"><h3>Деньги за день</h3><span>${mm.rev||mm.bc?'бизнес чистыми '+money(mm.net):''}</span></div>`+ML.map(m=>`<button class="mrow" data-ml="1" style="width:100%;text-align:left"><span class="d" style="background:${KL[m.k][1]}"></span><div class="t">${esc(m.c||'')}${m.note?' · '+esc(m.note):''}<small>${KL[m.k][0]}</small></div><b style="color:${m.k==='rev'||m.k==='pi'?'var(--grn)':'var(--red)'}">${m.k==='rev'||m.k==='pi'?'+':'−'}${money(m.v)}</b></button>`).join('')}
  const root=$('tCal');root.innerHTML=h;bindRows(root);
  root.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{calSel=b.dataset.day;openKey=null;if(calView==='month'&&parse(calSel).getMonth()!==parse(calAnchor).getMonth())calAnchor=calSel;if(calView==='week')calAnchor=calSel;render()});
  root.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{calF=b.dataset.f;render()});
  root.querySelectorAll('.vseg [data-v]').forEach(b=>b.onclick=()=>{calView=b.dataset.v;calAnchor=calSel;render()});
  $('cPrev').onclick=()=>{if(calView==='week'){calAnchor=addDays(calAnchor,-7);calSel=addDays(calSel,-7)}else{const d=parse(calAnchor);calAnchor=key(new Date(d.getFullYear(),d.getMonth()-1,1))}render()};
  $('cNext').onclick=()=>{if(calView==='week'){calAnchor=addDays(calAnchor,7);calSel=addDays(calSel,7)}else{const d=parse(calAnchor);calAnchor=key(new Date(d.getFullYear(),d.getMonth()+1,1))}render()};
  $('cTdy').onclick=()=>{calAnchor=TODAY;calSel=TODAY;render()};
  $('cClients').onclick=()=>clientsSheet();
  $('dsM').onclick=()=>moneyList(calSel);root.querySelectorAll('[data-ml]').forEach(b=>b.onclick=()=>moneyList(calSel));
  $('addDay').onclick=()=>addChoice(calSel)}
function addChoice(k){sheet(shHead('Добавить на '+esc(fmt(k,{weekday:'short',day:'numeric',month:'short'})))+`<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px">${[['client','👷','Клиент'],['task','✓','Задача'],['money','$','Деньги'],['voice','🎙','Голосом']].map(([a,e,l])=>`<button data-add="${a}" style="padding:16px 4px;border-radius:16px;background:var(--card);font-weight:700;display:flex;flex-direction:column;align-items:center;gap:6px"><span style="font-size:22px">${e}</span>${l}</button>`).join('')}</div>`);
  $('sheet').querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{const a=b.dataset.add;if(a==='client')clientForm(null,k);if(a==='task')taskForm(null,{date:k});if(a==='money')openMoney({date:k});if(a==='voice')openVoice('any')})}

/* ---------- БАЗА КЛИЕНТОВ ---------- */
let clQ='';
function clientsSheet(keep){if(!keep)clQ='';const q=low(clQ),L=contacts().map(c=>({c,s:contactStats(c.id)})).filter(x=>!q||low(x.c.name+' '+(x.c.phone||'')+' '+(x.c.addr||'')+' '+(x.c.src||'')).includes(q)).sort((a,b)=>((b.s.next||b.s.last||'')>(a.s.next||a.s.last||'')?1:-1));
  const unl=all('client').filter(j=>!j.contact).length;
  sheet(shHead('👥 Клиенты · '+contacts().length)+`<input class="inp" id="clQ" placeholder="Поиск: имя, телефон, адрес" value="${esc(clQ)}" style="padding:11px 14px;font-size:15px">
  ${L.length?L.map(({c,s})=>{const old=s.last&&dBetween(s.last,TODAY)>90&&!s.next;return `<button class="crow" data-cid="${esc(c.id)}"><div class="t"><b>${esc(c.name)}${old?' <span class="cold">давно не заказывал</span>':''}</b><small>${[c.phone?esc(c.phone):'',s.done?s.done+' '+plural(s.done,'заказ','заказа','заказов')+' · '+money(s.total):(s.jobs?'заказ запланирован':''),s.next?'следующий '+esc(fmt(s.next,{day:'numeric',month:'short'})):s.last?'был '+esc(fmt(s.last,{day:'numeric',month:'short'})):''].filter(Boolean).join(' · ')}</small></div><span class="chev2">›</span></button>`}).join(''):`<div class="empty" style="margin-top:10px"><b>${contacts().length?'Никого не найдено':'Клиентов пока нет'}</b>${contacts().length?'':'Добавь заказ клиента в календаре или голосом — клиент появится здесь сам.'}</div>`}
  ${unl?`<div class="small">Заказов без карточки клиента: ${unl} (без имени и телефона или удалённые из базы).</div>`:''}<button class="go" id="clNew">+ Новый клиент</button>`);
  const qi=$('clQ');qi.oninput=()=>{clQ=qi.value;const pos=qi.selectionStart;clientsSheet(true);const n=$('clQ');n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}};
  $('sheet').querySelectorAll('[data-cid]').forEach(b=>b.onclick=()=>contactCard(b.dataset.cid));$('clNew').onclick=()=>contactForm(null)}
function contactCard(cid){const c=get(cid);if(!c){clientsSheet();return}const s=contactStats(cid),J=jobsOf(cid),tel=telHref(c.phone),maps=c.addr?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(c.addr):'';
  sheet(shHead('<button class="link" id="ccBack" style="color:var(--blu);font-weight:700;font-size:14px;margin-right:8px">← список</button>Клиент')+`<div class="ccard"><div class="big2">${esc(c.name)}</div><div class="meta">${c.phone?'📞 '+esc(c.phone)+'<br>':''}${c.addr?'📍 '+esc(c.addr)+'<br>':''}${c.src?'Откуда: '+esc(c.src)+'<br>':''}${s.first?'Клиент с '+esc(fmt(s.first,{day:'numeric',month:'long',year:'numeric'})):''}</div>${c.note?`<div class="small" style="white-space:pre-wrap">${esc(c.note)}</div>`:''}</div>
  <div class="kp"><div><small>заказов</small><b>${s.done}</b></div><div><small>всего</small><b>${money(s.total)}</b></div><div><small>средний чек</small><b>${s.done?money(s.total/s.done):'—'}</b></div></div>
  <div class="cbtn"><a class="${tel?'':'off'}" href="${tel?'tel:'+esc(tel):'#'}"><span>📞</span>Позвонить</a><a class="${tel?'':'off'}" href="${tel?'sms:'+esc(tel):'#'}"><span>💬</span>Написать</a><a class="${maps?'':'off'}" href="${esc(maps||'#')}" target="_blank" rel="noopener noreferrer"><span>🗺</span>Маршрут</a></div>
  <button class="go" id="ccNew" style="margin-top:12px">+ Новый заказ</button>
  <div class="lbl">История заказов</div>${J.map(j=>`<button class="mrow" data-job="${esc(j.id)}" style="width:100%;text-align:left"><span class="d" style="background:${j.done?'var(--grn)':'var(--blu)'}"></span><div class="t">${esc(j.job||'заказ')}<small>${j.date?esc(fmt(j.date,{day:'numeric',month:'short',year:'numeric'})):'без даты'} · ${j.done?'сделано':'запланирован'}</small></div><b>${j.amount?money(j.amount):''}</b></button>`).join('')||'<div class="hint">Заказов пока нет.</div>'}
  <div class="rowb"><button id="ccEdit">Изменить контакт</button><button id="ccDel" style="color:var(--red)">Удалить</button></div>`);
  $('ccBack').onclick=()=>clientsSheet(true);$('ccNew').onclick=()=>clientForm(null,TODAY,{name:c.name,phone:c.phone,addr:c.addr,src:c.src,contact:c.id});
  $('sheet').querySelectorAll('[data-job]').forEach(b=>b.onclick=()=>clientCard(b.dataset.job));$('ccEdit').onclick=()=>contactForm(c);
  $('ccDel').onclick=()=>{const b=$('ccDel');if(!b.dataset.arm){b.dataset.arm=1;b.textContent=J.length?'Заказы останутся. Нажми ещё раз':'Нажми ещё раз';return}tx('Клиент удалён из базы',()=>{J.forEach(j=>patch(j.id,{contact:null,nolink:true,name:j.name||c.name}));remove(cid)});clientsSheet()}}
function contactForm(c){const isNew=!c;c=c||{};sheet(shHead(isNew?'Новый клиент':'Изменить контакт')+`<label class="fld"><small>Имя</small><input class="inp" id="kfN" maxlength="80" value="${esc(c.name||'')}"></label><label class="fld"><small>Телефон</small><input class="inp" id="kfP" type="tel" maxlength="30" value="${esc(c.phone||'')}"></label><label class="fld"><small>Адрес</small><input class="inp" id="kfA" maxlength="200" value="${esc(c.addr||'')}"></label><label class="fld"><small>Откуда пришёл</small><input class="inp" id="kfS" maxlength="40" value="${esc(c.src||'')}" placeholder="Thumbtack, звонок, знакомые"></label><label class="fld"><small>Заметка</small><textarea class="inp" id="kfNo" maxlength="1000">${esc(c.note||'')}</textarea></label><button class="go" id="kfGo">${isNew?'Добавить':'Сохранить'}</button>`);
  $('kfGo').onclick=()=>{const name=$('kfN').value.trim();if(!name){toast('Напиши имя');return}const o={name,phone:$('kfP').value.trim(),addr:$('kfA').value.trim(),src:$('kfS').value.trim(),note:$('kfNo').value};
    if(isNew&&normPhone(o.phone)&&findContact('',o.phone)){toast('Клиент с этим телефоном уже есть');return}let id=c.id;tx(isNew?'Клиент добавлен':'Сохранено',()=>{if(isNew)id=add('contact',o).id;else{put({...c,...o});jobsOf(c.id).forEach(j=>patch(j.id,{name}))}});contactCard(id)}}

/* ---------- КЛИЕНТ ---------- */
const telHref=p=>{const d=String(p||'').replace(/[^\d+]/g,'').slice(0,20);return d.replace(/\+/g,'').length>=7?d:''};
function clientCard(id){const c=get(id);if(!c)return;const tel=telHref(c.phone),maps=c.addr?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(c.addr):'';
  const ct=c.contact&&get(c.contact),cs=ct?contactStats(ct.id):null;
  sheet(shHead('Заказ')+`<div class="ccard"><div class="big2">${esc(c.name||'Клиент')}</div>${ct?`<button class="link" id="ccCt" style="color:var(--blu);font-weight:700;font-size:13.5px;margin-top:2px">👥 ${cs.done>1||(cs.done===1&&!c.done)?'постоянный клиент · '+cs.done+' '+plural(cs.done,'заказ','заказа','заказов'):'карточка клиента'} ›</button>`:''}<div class="meta">${esc(c.job||'')}${c.job?'<br>':''}${c.date?esc(fmt(c.date,{weekday:'long',day:'numeric',month:'long'})):'без даты'}${c.time?' · '+esc(c.time):''}${c.amount?' · '+money(c.amount):''}<br>${c.addr?'📍 '+esc(c.addr)+'<br>':''}${c.phone?'📞 '+esc(c.phone)+'<br>':''}${c.src?'Откуда: '+esc(c.src)+'<br>':''}${c.done?'<span style="color:var(--grn)">✓ Сделано, сумма в выручке</span>':'Запланировано'}</div>${c.note?`<div class="small" style="white-space:pre-wrap">${esc(c.note)}</div>`:''}</div>
  <div class="cbtn"><a class="${tel?'':'off'}" href="${tel?'tel:'+esc(tel):'#'}"><span>📞</span>Позвонить</a><a class="${tel?'':'off'}" href="${tel?'sms:'+esc(tel):'#'}"><span>💬</span>Написать</a><a class="${maps?'':'off'}" href="${esc(maps||'#')}" target="_blank" rel="noopener noreferrer"><span>🗺</span>Маршрут</a></div>
  <div class="rowb"><button id="ccDone" style="color:${c.done?'var(--mut)':'var(--grn)'}">${c.done?'Снять «сделано»':'Сделано'}</button><button id="ccEd">Изменить</button></div>`);
  if($('ccCt'))$('ccCt').onclick=()=>contactCard(ct.id);
  $('ccDone').onclick=()=>{clientDone(id,!c.done);hide()};$('ccEd').onclick=()=>clientForm(get(id))}
function clientForm(c,date,pre){pre=pre||{};const isNew=!c;c=c||{date:date||TODAY,name:pre.name||'',job:pre.job||'',amount:pre.amount||'',time:pre.time||'',note:pre.note||'',phone:pre.phone||'',addr:pre.addr||'',src:pre.src||'',contact:pre.contact||null};
  sheet(shHead(isNew?(pre.fromTask!==undefined?'Задача → клиент':'Новый клиент'):'Изменить клиента')+`${pre.fromTask!==undefined?`<div class="phint" style="margin-top:0"><span>Клиент встанет в календарь на эту дату. Сумма попадёт в выручку, когда отметишь его «сделано». ${pre.fromTask?'Задача удалится.':''}</span></div>`:''}${pre.hint?`<div class="small" style="color:var(--org)">${esc(pre.hint)}</div>`:''}<label class="fld"><small>Имя</small><input class="inp" id="cfN" maxlength="80" value="${esc(c.name||'')}" placeholder="Джонсон" autocomplete="off"></label><div class="sugg" id="cfSug"></div>
  <label class="fld"><small>Работа</small><input class="inp" id="cfJ" maxlength="160" value="${esc(c.job||'')}" placeholder="покраска забора"></label>
  <div class="g2"><label class="fld"><small>Сумма, $</small><input class="numi" id="cfA" inputmode="decimal" value="${c.amount||''}" placeholder="300"></label><label class="fld"><small>Откуда</small><input class="inp" id="cfS" maxlength="40" value="${esc(c.src||'')}" placeholder="Thumbtack"></label></div>
  <div class="g2"><label class="fld"><small>Дата</small><input type="date" class="inp" id="cfD" value="${esc(c.date||'')}"></label><label class="fld"><small>Время</small><input type="time" class="inp" id="cfT" value="${esc(c.time||'')}"></label></div>
  <label class="fld"><small>Телефон</small><input class="inp" id="cfP" type="tel" maxlength="30" value="${esc(c.phone||'')}" placeholder="+1 720 …"></label>
  <label class="fld"><small>Адрес</small><input class="inp" id="cfAd" maxlength="200" value="${esc(c.addr||'')}" placeholder="123 Main St"></label>
  <label class="fld"><small>Заметка</small><textarea class="inp" id="cfNo" maxlength="1000">${esc(c.note||'')}</textarea></label>${micBtn('cfNo','Надиктовать заметку')}
  <button class="go" id="cfGo">${isNew?'Добавить':'Сохранить'}</button>`);
  let linked=c.contact||null;const sug=()=>{const v=low($('cfN').value),box=$('cfSug');if(!box)return;if(linked||v.length<2){box.innerHTML='';return}const M=contacts().filter(x=>low(x.name).includes(v)||normPhone(x.phone).includes(v.replace(/\D/g,'')||'~')).slice(0,4);
    box.innerHTML=M.map(x=>`<button data-sg="${esc(x.id)}">${esc(x.name)}<small>${esc([x.phone,x.addr].filter(Boolean).join(' · ')||contactStats(x.id).done+' заказов')}</small></button>`).join('');
    box.querySelectorAll('[data-sg]').forEach(b=>b.onclick=()=>{const x=get(b.dataset.sg);if(!x)return;linked=x.id;$('cfN').value=x.name;if(!$('cfP').value)$('cfP').value=x.phone||'';if(!$('cfAd').value)$('cfAd').value=x.addr||'';if(!$('cfS').value)$('cfS').value=x.src||'';box.innerHTML=`<div class="small">✓ Постоянный клиент: ${contactStats(x.id).done} ${plural(contactStats(x.id).done,'заказ','заказа','заказов')} до этого</div>`})};
  $('cfN').addEventListener('input',()=>{linked=null;sug()});sug();
  bindMics();$('cfGo').onclick=()=>{stopMic();const name=$('cfN').value.trim();if(!name){toast('Напиши имя клиента');$('cfN').focus();return}const d=$('cfD').value,t=$('cfT').value,amt=num($('cfA').value);
    const o={nolink:linked?false:undefined,contact:linked&&get(linked)?linked:(isNew?null:(c.contact&&low(get(c.contact)?get(c.contact).name:'')===low(name)?c.contact:null)),name,job:$('cfJ').value.trim(),amount:amt,src:$('cfS').value.trim(),date:isDate(d)?d:null,time:isTime(t)?t:null,phone:$('cfP').value.trim(),addr:$('cfAd').value.trim(),note:$('cfNo').value};
    hide();tx(isNew?'Клиент добавлен'+(pre.fromTask?' · задача убрана':''):'Сохранено',()=>{if(isNew){add('client',{...o,done:false});if(pre.fromTask)remove(pre.fromTask)}else{patch(c.id,o);if(c.done){moneyRecs().filter(m=>m.ref===c.id).forEach(m=>patch(m.id,{v:amt,date:o.date&&o.date<=TODAY?o.date:m.date}))}}})}}
