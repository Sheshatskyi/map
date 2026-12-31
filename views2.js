/* Карта жизни v2 — Задачи, Цели, Итоги, настройки */
'use strict';

/* ---------- ЗАДАЧИ ---------- */
let tkView='date',tkF='all';
const BUCK=[['late','Просрочено','#F87171'],['today','Сегодня','#34D399'],['tom','Завтра','#60A5FA'],['week','На этой неделе','#A78BFA'],['later','Позже','#FBBF24'],['none','Без даты','#8A8A99']];
function bucket(t){if(!t.date)return'none';if(t.date<TODAY)return'late';if(t.date===TODAY)return'today';if(t.date===addDays(TODAY,1))return'tom';return dBetween(TODAY,t.date)<=7?'week':'later'}
function nextOcc(r){for(let i=0;i<=31;i++){const k=addDays(TODAY,i);if(rMatch(r,k)&&!DB.recs[occId(r,k)])return occurrences(k).find(o=>o.rep===r.id)}return null}
function taskPool(){const L=tasks();overdue().filter(o=>o.virtual).forEach(o=>L.push(o));all('rtask').forEach(r=>{const o=nextOcc(r);if(o&&!L.some(x=>x.id===o.id))L.push(o)});return L.filter(t=>tkF==='all'||t.sph===tkF)}
function tkDue(t){if(!t.date)return'';const b=bucket(t);if(b==='late'||b==='today'||b==='tom')return'';return esc(fmt(t.date,{weekday:'short',day:'numeric',month:'short'}))+' · '}
function paintTasks(){const pool=taskPool(),open=pool.filter(t=>!t.done),closed=pool.filter(t=>t.done).sort((a,b)=>(b.doneAt||'')>(a.doneAt||'')?1:-1).slice(0,60);
  const late=open.filter(t=>bucket(t)==='late').length,today=open.filter(t=>bucket(t)==='today').length,nodate=open.filter(t=>!t.date).length,ds=t=>(t.date||'9999')+(t.time||'99');
  let h=`<div class="top"><div><small>${open.length} открыто</small><h1>Задачи</h1></div><button class="addb" id="tkAdd">+ Задача</button></div>
  <div class="stat"><button class="${late?'red':''}" data-jump="late"><small>просрочено</small><b>${late}</b></button><button data-jump="today"><small>на сегодня</small><b>${today}</b></button><button data-jump="none"><small>без даты</small><b>${nodate}</b></button></div>
  <div class="vseg"><button data-v="date" class="${tkView==='date'?'on':''}">По срокам</button><button data-v="sph" class="${tkView==='sph'?'on':''}">По сферам</button></div>
  <div class="chips">${chip('data-f','all',tkF==='all','Все')}${ORDER.map(s=>chip('data-f',s,tkF===s,SPH[s][0],SPH[s][1])).join('')}</div>`;
  let groups=tkView==='date'?BUCK.map(([k,l,c])=>({k,l,c,its:open.filter(t=>bucket(t)===k)})):ORDER.map(k=>({k,l:SPH[k][0],c:SPH[k][1],its:open.filter(t=>t.sph===k)}));
  groups=groups.filter(g=>g.its.length);
  h+=groups.length?groups.map(g=>`<div class="grp${collapsed['k'+g.k]?' col':''}${g.k==='late'?' late':''}" data-g="${g.k}"><button class="gh" data-gh="k${g.k}"><span class="dt" style="background:${g.c}"></span><b>${g.l}</b><span class="gc">${g.its.length}</span><span class="gbar" style="visibility:hidden"></span><span class="chev">▾</span></button><div class="list">${g.its.sort((a,b)=>ds(a)<ds(b)?-1:1).map(t=>{const v=vmTask(t);v.sub=(tkView==='date'?'':'')+tkDue(t)+(v.sub||esc(SPH[t.sph][0]));return rowHtml(v)}).join('')}</div></div>`).join(''):`<div class="empty" style="margin-top:14px"><b>Всё закрыто 👌</b>Новую задачу — кнопкой «+ Задача» или голосом.</div>`;
  if(closed.length)h+=`<button class="done-h" data-dh="tasks"><span>Закрыто · ${closed.length} <span class="res ok">✓ ${closed.filter(t=>t.res!=='no').length}</span><span class="res no">✕ ${closed.filter(t=>t.res==='no').length}</span></span><span>${showDone.tasks?'скрыть ▴':'показать ▾'}</span></button><div class="done-list ${showDone.tasks?'on':''}">${closed.map(t=>rowHtml(vmTask(t),true)).join('')}</div>`;
  const reps=all('rtask').filter(r=>tkF==='all'||r.sph===tkF);
  if(reps.length)h+=`<div class="sec" style="margin-top:18px"><h3>Повторяются · ${reps.length}</h3></div>${reps.map(r=>`<div class="mrow"><span class="d" style="background:${SPH[r.sph][1]}"></span><div class="t">${esc(r.title)}<small>🔁 ${esc(repText(r))}${r.time?' · '+esc(r.time):''}</small></div><button class="del" data-re="${esc(r.id)}" aria-label="Изменить" style="font-size:13px">✎</button><button class="del" data-rd="${esc(r.id)}" aria-label="Удалить">×</button></div>`).join('')}`;
  const root=$('tTasks');root.innerHTML=h;bindRows(root);
  $('tkAdd').onclick=()=>taskForm(null,{sph:tkF!=='all'?tkF:undefined});
  root.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{tkF=b.dataset.f;render()});
  root.querySelectorAll('.vseg [data-v]').forEach(b=>b.onclick=()=>{tkView=b.dataset.v;render()});
  root.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{if(tkView!=='date'){tkView='date';render()}const g=$('tTasks').querySelector(`[data-g="${b.dataset.jump}"]`);if(g)g.scrollIntoView({behavior:'smooth',block:'start'});else toast('Здесь пусто')});
  root.querySelectorAll('[data-rd]').forEach(b=>b.onclick=()=>{const r=get(b.dataset.rd);if(!r)return;tx('Повтор удалён: '+r.title,()=>remove(r.id));render()});
  root.querySelectorAll('[data-re]').forEach(b=>b.onclick=()=>taskForm(get(b.dataset.re)))}
/* форма задачи (с повтором) */
function taskForm(t,pre){pre=pre||{};const isR=t&&t.t==='rtask',isNew=!t,occ=t&&(t.virtual||t.rep);
  const st={touched:!!pre.sph,title:t?t.title:'',sph:t?t.sph:(pre.sph||'work'),date:t?(isR?t.from:t.date):(pre.date!==undefined?pre.date:TODAY),time:t?t.time||'':'',goal:t?t.goal||'':(pre.goal||''),
    f:isR?t.f:'',wd:isR?(t.wd||[]):[wdOf(pre.date||TODAY)],md:isR?(t.md||1):parse(pre.date||TODAY).getDate()};
  const draw=()=>{const dates=[[TODAY,'Сегодня'],[addDays(TODAY,1),'Завтра'],...Array.from({length:5},(_,j)=>{const k=addDays(TODAY,j+2);return[k,fmt(k,{weekday:'short',day:'numeric'})]})];const custom=st.date&&!dates.some(d=>d[0]===st.date);
    sheet(shHead(isNew?'Новая задача':isR?'Повторяющаяся задача':'Изменить задачу')+`<input class="inp" id="fT" placeholder="Что сделать?" maxlength="200" value="${esc(st.title)}">
   <div class="lbl">Сфера</div><div class="pick">${sphPick(st.sph)}</div>
   ${occ?'<div class="small">Это одно повторение. Правило повтора меняется во вкладке «Задачи» → «Повторяются».</div>':`<div class="lbl">Повтор</div><div class="pick">${[['','Нет'],['day','Каждый день'],['week','По дням недели'],['month','Каждый месяц']].map(([v,l])=>chip('data-rf',v,st.f===v,l)).join('')}</div>
   ${st.f==='week'?`<div class="pick" style="margin-top:6px">${['пн','вт','ср','чт','пт','сб','вс'].map((l,i)=>chip('data-wd',i,st.wd.includes(i),l)).join('')}</div>`:''}
   ${st.f==='month'?`<div class="g2" style="margin-top:6px"><input class="numi" id="fMd" inputmode="numeric" value="${st.md}"><div class="small" style="margin:0;align-self:center">число месяца (31 = последний день)</div></div>`:''}`}
   <div class="lbl">${st.f?'Начиная с':'Когда'}</div><div class="pick">${dates.map(([k,l])=>chip('data-dt',k,st.date===k,l)).join('')}${st.f?'':chip('data-dt','',!st.date,'Без даты')}${chip('data-dt','pick',custom,custom?esc(fmt(st.date,{day:'numeric',month:'short'})):'Другая дата…')}</div>
   <div class="lbl">Время (необязательно)</div><div class="pick">${['','08:00','12:00','18:00','20:00'].map(x=>chip('data-tm',x,st.time===x,x||'Без времени')).join('')}${chip('data-tm','pick',st.time&&!['08:00','12:00','18:00','20:00'].includes(st.time),st.time&&!['08:00','12:00','18:00','20:00'].includes(st.time)?esc(st.time):'Другое…')}</div>
   ${goals().length?`<div class="lbl">Шаг к цели (необязательно)</div><div class="pick">${chip('data-gl','',!st.goal,'Нет')}${goals().map(g=>chip('data-gl',g.id,st.goal===g.id,'◎ '+esc(g.title))).join('')}</div>`:''}
   <input type="date" id="fDp" hidden><input type="time" id="fTp" hidden>
   <button class="go" id="fGo" ${st.title.trim()?'':'disabled'}>${isNew?'Добавить':'Сохранить'}</button>`);
    const T=$('fT'),S=$('sheet'),sv=()=>{st.title=T.value;if($('fMd'))st.md=Math.min(31,Math.max(1,Math.round(num($('fMd').value))||1))};T.oninput=()=>{st.title=T.value;$('fGo').disabled=!T.value.trim()};
    S.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{sv();st.sph=b.dataset.s;st.touched=true;draw()});
    S.querySelectorAll('[data-rf]').forEach(b=>b.onclick=()=>{sv();st.f=b.dataset.rf;if(st.f&&!st.date)st.date=TODAY;draw()});
    S.querySelectorAll('[data-wd]').forEach(b=>b.onclick=()=>{sv();const i=+b.dataset.wd;st.wd=st.wd.includes(i)?st.wd.filter(x=>x!==i):[...st.wd,i];draw()});
    S.querySelectorAll('[data-dt]').forEach(b=>b.onclick=()=>{sv();if(b.dataset.dt==='pick'){const p=$('fDp');p.hidden=false;p.className='inp';p.value=st.date||TODAY;p.onchange=()=>{if(isDate(p.value)){st.date=p.value;draw()}};p.focus();try{p.showPicker&&p.showPicker()}catch(e){}return}st.date=b.dataset.dt||null;draw()});
    S.querySelectorAll('[data-tm]').forEach(b=>b.onclick=()=>{sv();if(b.dataset.tm==='pick'){const p=$('fTp');p.hidden=false;p.className='inp';p.value=st.time||'09:00';p.onchange=()=>{if(isTime(p.value)){st.time=p.value;draw()}};p.focus();try{p.showPicker&&p.showPicker()}catch(e){}return}st.time=b.dataset.tm;draw()});
    S.querySelectorAll('[data-gl]').forEach(b=>b.onclick=()=>{sv();st.goal=b.dataset.gl;draw()});
    $('fGo').onclick=()=>{sv();const title=st.title.trim().slice(0,200);if(!title)return;if(st.f==='week'&&!st.wd.length){toast('Выбери дни недели');return}
      const sp=st.touched||!isNew?st.sph:(st.goal&&get(st.goal)?get(st.goal).sph:guessSphere(title,st.sph)),base={title,sph:sp,time:st.time||null,goal:st.goal||null};hide();
      tx(isNew?'Добавлено':'Сохранено',()=>{
        if(st.f&&!occ){const r={...base,f:st.f,wd:st.f==='week'?st.wd:undefined,md:st.f==='month'?st.md:undefined,from:st.date||TODAY};
          if(isR)put({...t,...r,wd:r.wd,md:r.md});else{add('rtask',r);if(t&&!isNew)remove(t.id)}}
        else if(isR){/* повтор выключен: превращаем в обычную задачу */remove(t.id);add('task',{...base,date:st.date||null,done:false})}
        else if(isNew)add('task',{...base,date:st.date||null,done:false});
        else taskSet(t.id,{...base,date:st.date||null})})};
    if(isNew)setTimeout(()=>{try{T.focus()}catch(e){}},200)};
  draw()}

/* ---------- ЦЕЛИ ---------- */
let gTab='goals',gHor='all';
const TY={sum:['💵','Сумма','Набрать или погасить сумму денег — долги, выручка, накопления'],num:['🔢','Количество','Набрать число за срок — 1000 отжиманий, 500 слов'],once:['🪜','Проект по шагам','Сделать один раз, разбив на шаги — сайт, ремонт'],habit:['🔁','Привычка','Делать регулярно — каждый день или N раз в неделю']};
function gNext(g){if(g.type==='once'){const s=tasks().filter(t=>t.goal===g.id&&!t.done).sort((a,b)=>(a.date||'9999')<(b.date||'9999')?-1:1)[0];return s?`<div class="nx"><span>Следующий шаг:</span> ${esc(s.title)}${s.date?' · '+esc(fmt(s.date,{weekday:'short',day:'numeric'})):''}</div>`:''}
  if(g.src==='debts'){const t=debtOrder().find(d=>d.bal>0);return t?`<div class="nx"><span>Сейчас гасим:</span> ${esc(t.name)} · ${money(t.bal)}${t.apr?' · '+t.apr+'%':''}</div>`:(debts().length?'':'<div class="nx"><span>Добавь долги в карточке цели</span></div>')}return''}
function gCard(g){const p=gProg(g),pc=p.tgt?Math.min(100,p.cur/p.tgt*100):0,c=SPH[g.sph][1],pa=gPace(g,p),dl=g.end?dBetween(TODAY,g.end):null;
  return `<button class="gcard" data-gid="${esc(g.id)}"><div class="l1"><b>${esc(g.title)}</b><span class="ty">${TY[g.type][0]} ${TY[g.type][1]}</span></div>
  <div class="big"><b>${esc(p.label)}</b><small>${esc(p.of)}</small><span class="pct" style="color:${c}">${Math.round(pc)}%</span></div>
  <div class="pbar"><i style="width:${pc}%;background:${c}"></i>${pa?`<span class="pace" style="left:${Math.min(99,pa.m*100)}%"></span>`:''}</div>
  <div class="l3"><span class="${pa?pa.cls:''}">${esc(pa?pa.t:(p.tgt?'':'Добавь шаги'))}</span><span>${dl==null?'':dl>0?'ещё '+dl+' дн.':'срок вышел'}</span></div>${gNext(g)}</button>`}
function habRow(h){const c=SPH[h.sph][1],st=hStreak(h),days=Array.from({length:7},(_,i)=>addDays(TODAY,i-6)),today=hDone(h,TODAY);
  return `<div class="hab" style="--c:${c}"><button class="tx" data-hb="${esc(h.id)}" style="text-align:left"><b>${esc(h.title)}</b><small>${h.freq==='day'?'каждый день':(h.n||3)+' р/нед · '+weekCount(h,TODAY)+' из '+(h.n||3)}${h.kind==='count'?' · '+Math.round(h.target||1)+' '+esc(h.unit||'')+' в день':''}</small><div class="wk">${days.map((k,i)=>{const v=hDone(h,k),pp=!v&&hval(h,k)>0;return `<i class="${v?'y':pp?'p':''}${i===6?' t':''}">${v?'':esc(fmt(k,{weekday:'short'}).slice(0,2))}</i>`}).join('')}</div></button>
  <div class="fire">🔥${st.v}<small>${st.u}</small></div>${h.kind==='count'?`<button class="hbtn${today?' on':''}" data-hi="${esc(h.id)}" aria-label="Плюс один" style="font-size:13px">${today?'✓':'+1'}</button>`:`<button class="hbtn${today?' on':''}" data-ht="${esc(h.id)}" aria-label="Отметить сегодня">${today?'✓':''}</button>`}</div>`}
function paintGoals(){const G=goals(),H=habits(),W=all('wish');
  let h=`<div class="top"><div><small>${gTab==='goals'?G.length+' '+plural(G.length,'цель','цели','целей'):gTab==='habits'?H.length+' '+plural(H.length,'привычка','привычки','привычек'):W.length+' '+plural(W.length,'желание','желания','желаний')}</small><h1>Цели</h1></div><button class="addb" id="gAdd">${gTab==='wish'?'+ Желание':gTab==='habits'?'+ Привычка':'+ Цель'}</button></div>
  <div class="vseg three"><button data-gt="goals" class="${gTab==='goals'?'on':''}">Цели</button><button data-gt="habits" class="${gTab==='habits'?'on':''}">Привычки</button><button data-gt="wish" class="${gTab==='wish'?'on':''}">Желания</button></div>`;
  if(gTab==='goals'){h+=`<div class="chips">${[['all','Все'],['m','Месяц'],['q','Квартал'],['y','Год']].map(([k,l])=>chip('data-hr',k,gHor===k,l)).join('')}</div>`;const gs=G.filter(g=>gHor==='all'||g.hor===gHor);
    h+=ORDER.map(s=>{const its=gs.filter(g=>g.sph===s);return its.length?`<div class="grp" style="margin-top:14px"><div class="gh" style="pointer-events:none"><span class="dt" style="background:${SPH[s][1]}"></span><b>${SPH[s][0]}</b><span class="gc">${its.length}</span></div>${its.map(gCard).join('')}</div>`:''}).join('')||`<div class="empty" style="margin-top:14px"><b>${G.length?'Нет целей на этот срок':'Целей пока нет'}</b>Нажми «+ Цель». Например: «Закрыть долги», «1000 отжиманий за месяц», «Сайт HomeFixPro».</div>`;
    const ar=all('goal').filter(g=>g.arch);if(ar.length)h+=`<div class="small" style="margin-top:16px">В архиве: ${ar.map(g=>esc(g.title)).join(', ')}</div>`}
  if(gTab==='habits')h+=H.length?`<div class="expl">Квадратики — последние 7 дней. Кнопка справа отмечает сегодня. Огонёк — сколько дней (или недель) подряд без пропуска. Нажми на название — подробности и правка.</div>`+H.map(habRow).join(''):`<div class="empty" style="margin-top:14px"><b>Привычек пока нет</b>Например: «20 приседаний каждый день», «Тренировка 3 раза в неделю», «Вода 8 стаканов».</div>`;
  if(gTab==='wish')h+=`<div class="expl">Желание — то, что хочется, но плана пока нет. Когда созреешь — «Сделать целью».</div>`+(W.map(w=>`<div class="wish"><span style="width:10px;height:10px;border-radius:50%;background:${SPH[w.sph][1]};flex:none"></span><div class="tx"><b>${esc(w.title)}</b><small>${esc(w.note||SPH[w.sph][0])}</small></div><button data-mk="${esc(w.id)}">Сделать целью →</button><button data-wd="${esc(w.id)}" aria-label="Удалить" style="color:var(--mut);padding:8px 10px">×</button></div>`).join('')||'<div class="empty" style="margin-top:10px"><b>Пусто</b>Скажи в микрофон: «хочу поездку в Юту».</div>');
  const root=$('tGoals');root.innerHTML=h;
  root.querySelectorAll('[data-gt]').forEach(b=>b.onclick=()=>{gTab=b.dataset.gt;render()});
  root.querySelectorAll('[data-hr]').forEach(b=>b.onclick=()=>{gHor=b.dataset.hr;render()});
  root.querySelectorAll('[data-gid]').forEach(b=>b.onclick=()=>goalSheet(b.dataset.gid));
  root.querySelectorAll('[data-hb]').forEach(b=>b.onclick=()=>habitSheet(b.dataset.hb));
  root.querySelectorAll('[data-ht]').forEach(b=>b.onclick=()=>{habitToggle(b.dataset.ht,TODAY);buzz();render()});
  root.querySelectorAll('[data-hi]').forEach(b=>b.onclick=()=>{habitStep(b.dataset.hi,TODAY,1);buzz();render()});
  root.querySelectorAll('[data-mk]').forEach(b=>b.onclick=()=>{const w=get(b.dataset.mk);if(w)goalForm(null,{title:w.title,sph:w.sph,fromWish:w.id})});
  root.querySelectorAll('[data-wd]').forEach(b=>b.onclick=()=>{const w=get(b.dataset.wd);if(w)tx('Удалено: '+w.title,()=>remove(w.id));render()});
  $('gAdd').onclick=()=>gTab==='wish'?wishForm():gTab==='habits'?goalForm(null,{type:'habit'}):goalForm(null,{})}
function chart14(vals,c){const mx=Math.max(1,...vals);return `<div class="chart">${vals.map((v,i)=>`<div style="height:${v/mx*100}%;background:${i===vals.length-1?c:`color-mix(in srgb,${c} 55%,transparent)`}"></div>`).join('')}</div><div class="chl"><span>${esc(fmt(addDays(TODAY,-13),{day:'numeric',month:'short'}))}</span><span>сегодня</span></div>`}
function goalSheet(id){const g=get(id);if(!g)return;const p=gProg(g),c=SPH[g.sph][1],pa=gPace(g,p),pc=p.tgt?Math.min(100,p.cur/p.tgt*100):0;
  let b=`<div class="dbig"><b style="color:${c}">${esc(p.label)}</b><small>${esc(p.of)}${p.left?' · '+esc(p.left):''}</small></div><div class="pbar"><i style="width:${pc}%;background:${c}"></i>${pa?`<span class="pace" style="left:${Math.min(99,pa.m*100)}%"></span>`:''}</div>
  <div class="l3" style="display:flex;justify-content:space-between;font-size:12.5px;color:var(--mut);margin-top:8px"><span class="${pa?pa.cls:''}">${esc(pa?pa.t:'')}</span><span>${g.end?'до '+esc(fmt(g.end,{day:'numeric',month:'short',year:'numeric'})):''}</span></div>${pa?'<div class="hint" style="margin-top:4px">Белая черта — где ты должен быть сегодня, чтобы успеть.</div>':''}`;
  const days=Array.from({length:14},(_,i)=>addDays(TODAY,i-13));
  if(g.type==='num'||(g.type==='sum'&&g.src==='manual')){const L=all('glog').filter(l=>l.goal===id);b+=chart14(days.map(k=>L.filter(l=>l.date===k).reduce((s,l)=>s+l.v,0)),c);const qs=g.type==='num'?[1,5,10,25,50,100].filter(x=>x<=Math.max(10,(g.target||100)/4)).slice(-4):[50,100,200,500];
    b+=`<div class="lbl">${g.type==='num'?'Записать за сегодня':'Отложил сегодня'}</div><div class="logs">${qs.map(v=>`<button data-lg="${v}">+${g.type==='sum'?'$':''}${v}</button>`).join('')}</div><div class="g2" style="margin-top:8px"><input class="numi" id="lgV" inputmode="decimal" placeholder="своё число"><button class="go" id="lgGo" style="margin:0;padding:11px">Записать</button></div>`}
  if(g.type==='sum'&&g.src==='revenue'){b+=chart14(days.map(k=>moneyIn(k,k).rev),c)+`<div class="hint" style="margin-top:10px">Считается само из выручки (деньги «Приход · бизнес»). Вручную вносить не нужно.</div>`}
  if(g.src==='debts'){const ord=debtOrder(),first=ord.find(d=>d.bal>0);b+=`<div class="lbl">Порядок погашения · сначала самый дорогой %</div>${ord.map((d,i)=>`<div class="debt"><span class="n${first&&d.id===first.id?' first':''}">${d.bal>0?i+1:'✓'}</span><div class="tx"><b>${esc(d.name)}</b><small>${d.apr?d.apr+'% · ':''}${d.min?'мин. '+money(d.min)+'/мес · ':''}было ${money(d.start)}</small></div><span class="v">${d.bal>0?money(d.bal):'закрыт'}</span><button class="del" data-dd="${esc(d.id)}" aria-label="Удалить" style="margin-left:6px;width:28px;height:28px;border-radius:50%;background:var(--card2);color:var(--mut)">×</button></div>`).join('')||'<div class="hint">Долгов пока нет — добавь ниже.</div>'}
    ${first?`<div class="lbl">Внести платёж · ${esc(first.name)}</div><div class="logs">${[first.min||75,150,300,500].filter((v,i,a)=>a.indexOf(v)===i).slice(0,4).map(v=>`<button data-pay="${v}">$${v}</button>`).join('')}</div><div class="g2" style="margin-top:8px"><input class="numi" id="payV" inputmode="decimal" placeholder="своя сумма"><select class="inp" id="payD">${ord.filter(d=>d.bal>0).map(d=>`<option value="${esc(d.id)}">${esc(d.name)}</option>`).join('')}</select></div><button class="btn2" id="payGo" style="margin-top:8px">Внести</button>`:''}
    <div class="lbl">Добавить долг</div><input class="inp" id="dnN" maxlength="80" placeholder="Карта или кредит (Capital One)"><div class="g2" style="margin-top:8px"><input class="numi" id="dnB" inputmode="decimal" placeholder="$ остаток"><input class="numi" id="dnR" inputmode="decimal" placeholder="% ставка"></div><div class="g2" style="margin-top:8px"><input class="numi" id="dnM" inputmode="decimal" placeholder="$ мин. платёж"><button class="go" id="dnGo" style="margin:0;padding:11px">+ Долг</button></div>`}
  if(g.type==='once'){const st=tasks().filter(t=>t.goal===id).sort((a,b)=>(a.done-b.done)||((a.date||'9999')<(b.date||'9999')?-1:1));b+=`<div class="lbl">Шаги · ${p.cur} из ${p.tgt}</div>${st.map(s=>`<div class="step${s.done?' dn':''}"><button class="ck${s.done?' on':''}" data-st="${esc(s.id)}" aria-label="Шаг">${s.done?'✓':''}</button><span>${esc(s.title)}</span><small>${s.date?esc(fmt(s.date,{weekday:'short',day:'numeric'})):''}</small></div>`).join('')}
    <div class="g2" style="margin-top:10px"><input class="inp" id="nsT" placeholder="Новый шаг" maxlength="200" style="font-size:15px;padding:11px"><button class="go" id="nsGo" style="margin:0;padding:11px">+ Шаг</button></div><div class="hint">Шаги появляются в «Задачах» (без даты). Дату можно поставить там же.</div>`}
  b+=`<div class="rowb"><button id="gEd">Изменить</button><button id="gAr" style="color:var(--red)">В архив</button></div>`;
  sheet(shHead(`${TY[g.type][0]} ${esc(g.title)}`)+b);const re=()=>goalSheet(id);
  $('sheet').querySelectorAll('[data-lg]').forEach(x=>x.onclick=()=>{tx('Записано +'+x.dataset.lg,()=>add('glog',{goal:id,date:TODAY,v:+x.dataset.lg}));buzz();re()});
  if($('lgGo'))$('lgGo').onclick=()=>{const v=num($('lgV').value);if(!v){toast('Введи число');return}tx('Записано '+(v>0?'+':'')+v,()=>add('glog',{goal:id,date:TODAY,v}));re()};
  const pay=(debtId,v)=>{const d=get(debtId);if(!d||!(v>0))return;const amt=Math.min(debtBal(d),v);if(!(amt>0))return;tx(d.name+': −'+money(amt)+(debtBal(d)-amt<=0?' · закрыт! 🎉':''),()=>add('money',{k:'pe',c:'Кредиты',v:amt,date:TODAY,debt:debtId,note:d.name}));buzz();re()};
  $('sheet').querySelectorAll('[data-pay]').forEach(x=>x.onclick=()=>{const f=debtOrder().find(d=>d.bal>0);if(f)pay(f.id,+x.dataset.pay)});
  if($('payGo'))$('payGo').onclick=()=>pay($('payD').value,num($('payV').value));
  if($('dnGo'))$('dnGo').onclick=()=>{const n=$('dnN').value.trim(),bal=num($('dnB').value);if(!n||!(bal>0)){toast('Укажи название и остаток');return}tx('Долг добавлен',()=>add('debt',{name:n,start:bal,apr:num($('dnR').value)||0,min:num($('dnM').value)||0}));re()};
  $('sheet').querySelectorAll('[data-dd]').forEach(x=>x.onclick=()=>{const d=get(x.dataset.dd);if(!d)return;if(x.dataset.arm){tx('Долг удалён: '+d.name,()=>{remove(d.id);moneyRecs().filter(m=>m.debt===d.id).forEach(m=>patch(m.id,{debt:null}))});re()}else{x.dataset.arm=1;x.textContent='?';toast('Нажми ещё раз, чтобы удалить')}});
  $('sheet').querySelectorAll('[data-st]').forEach(x=>x.onclick=()=>{const t=get(x.dataset.st);if(!t)return;t.done?reopenTask(t.id):closeTask(t.id,'ok');buzz();re()});
  if($('nsGo'))$('nsGo').onclick=()=>{const t=$('nsT').value.trim().slice(0,200);if(!t)return;tx('Шаг добавлен',()=>add('task',{title:t,sph:g.sph,goal:id,date:null,done:false}));re()};
  $('gEd').onclick=()=>goalForm(g,{});
  $('gAr').onclick=()=>{hide();tx('Цель в архиве',()=>patch(id,{arch:true}))}}
function habitSheet(id){const h=get(id);if(!h)return;const c=SPH[h.sph][1],ks=Array.from({length:30},(_,i)=>addDays(TODAY,i-29)).filter(k=>!h.from||k>=h.from),dn=ks.filter(k=>hDone(h,k)).length,st=hStreak(h);
  sheet(shHead('🔁 '+esc(h.title))+`<div class="kp"><div><small>серия</small><b>🔥${st.v} ${st.u}</b></div><div><small>за 30 дней</small><b>${dn}</b></div><div><small>${h.freq==='day'?'выполнено':'цель'}</small><b>${h.freq==='day'?(ks.length?Math.round(dn/ks.length*100):0)+'%':(h.n||3)+'/нед'}</b></div></div>
  ${h.kind==='count'?chart14(Array.from({length:14},(_,i)=>hval(h,addDays(TODAY,i-13))),c)+`<div class="hint" style="margin-top:8px">Норма: ${Math.round(h.target||1)} ${esc(h.unit||'')} в день</div>`:`<div class="wk" style="flex-wrap:wrap;margin-top:12px">${ks.map(k=>`<i class="${hDone(h,k)?'y':''}" style="--c:${c}"></i>`).join('')}</div>`}
  <div class="lbl">Отметить другой день</div><div class="days7">${Array.from({length:6},(_,i)=>{const k=addDays(TODAY,-(i+1));return `<button data-hd="${k}" style="${hDone(h,k)?'color:var(--grn)':''}">${hDone(h,k)?'✓ ':''}${esc(fmt(k,{weekday:'short',day:'numeric'}))}</button>`}).join('')}</div>
  <div class="rowb"><button id="hEd">Изменить</button><button id="hAr" style="color:var(--red)">В архив</button></div>`);
  $('sheet').querySelectorAll('[data-hd]').forEach(x=>x.onclick=()=>{habitToggle(id,x.dataset.hd);habitSheet(id)});
  $('hEd').onclick=()=>goalForm(h,{type:'habit'});$('hAr').onclick=()=>{hide();tx('Привычка в архиве',()=>patch(id,{arch:true}))}}
function goalForm(g,pre){const isH=(g&&g.t==='habit')||pre.type==='habit',isNew=!g;
  const st={type:isH?'habit':(g?g.type:pre.type||'sum'),title:g?g.title:(pre.title||''),sph:g?g.sph:(pre.sph||(isH?'health':'work')),src:g&&g.src||'manual',target:g&&(g.target||'')||'',unit:g&&g.unit||'',hor:g&&g.hor||'q',end:g&&g.end||'',
    freq:g&&g.freq||'day',n:g&&g.n||3,kind:g&&g.kind||'check',why:g&&g.why||''};
  const draw=()=>{const H=st.type==='habit';sheet(shHead(isNew?(pre.fromWish?'Желание → цель':H?'Новая привычка':'Новая цель'):'Изменить')+
   (isNew?`<div class="lbl" style="margin-top:0">Что это</div><div class="types">${Object.entries(TY).filter(([k])=>pre.type==='habit'?k==='habit':true).map(([k,[e,l,d]])=>`<button data-ty="${k}" class="${st.type===k?'on':''}"><span class="e">${e}</span><span><b>${l}</b><small>${d}</small></span></button>`).join('')}</div>`:'')+
   `<div class="lbl">Название</div><input class="inp" id="aT" maxlength="120" placeholder="${H?'Например: 20 приседаний':'Например: 1000 отжиманий за месяц'}" value="${esc(st.title)}">
   <div class="lbl">Сфера</div><div class="pick">${sphPick(st.sph)}</div>
   ${st.type==='sum'?`<div class="lbl">Что считаем</div><div class="pick">${[['manual','Откладываю сам'],['revenue','Выручка бизнеса'],['debts','Погасить долги']].map(([v,l])=>chip('data-src',v,st.src===v,l)).join('')}</div>${st.src==='debts'?'<div class="small">Сумма = все долги, которые добавишь в карточке цели. Платежи списываются с самого дорогого %.</div>':`<div class="lbl">Сумма, $</div><input class="numi" id="aN" inputmode="decimal" placeholder="3000" value="${esc(st.target)}">`}`:''}
   ${st.type==='num'?`<div class="lbl">Сколько и чего</div><div class="g2"><input class="numi" id="aN" inputmode="numeric" placeholder="1000" value="${esc(st.target)}"><input class="inp" id="aU" maxlength="16" placeholder="раз / слов / км" value="${esc(st.unit)}"></div>`:''}
   ${st.type==='once'?'<div class="small">Шаги добавишь в карточке цели после создания.</div>':''}
   ${H?`<div class="lbl">Как отмечать</div><div class="pick">${chip('data-kd','check',st.kind==='check','Галочкой')}${chip('data-kd','count',st.kind==='count','Количеством (− / +)')}</div>${st.kind==='count'?`<div class="g2" style="margin-top:8px"><input class="numi" id="aN" inputmode="decimal" placeholder="норма в день: 8" value="${esc(st.target)}"><input class="inp" id="aU" maxlength="16" placeholder="стаканов / раз" value="${esc(st.unit)}"></div>`:''}
     <div class="lbl">Как часто</div><div class="pick">${chip('data-fq','day',st.freq==='day','Каждый день')}${[1,2,3,4,5,6].map(n=>chip('data-fq','w'+n,st.freq==='week'&&st.n===n,n+' р/нед')).join('')}</div>`
    :`<div class="lbl">Срок</div><div class="pick">${[['m','Месяц'],['q','3 месяца'],['y','Год']].map(([k,l])=>chip('data-hr2',k,st.hor===k&&!st.endSet,l)).join('')}${chip('data-hr2','pick',!!st.endSet,st.endSet?esc(fmt(st.end,{day:'numeric',month:'short',year:'numeric'})):'Своя дата…')}</div><input type="date" id="aEnd" class="inp" ${st.endSet?'':'hidden'} value="${esc(st.end||'')}" style="margin-top:8px">
     <div class="lbl">Зачем (необязательно)</div><input class="inp" id="aW" maxlength="300" value="${esc(st.why)}" placeholder="Чтобы не платить 28% годовых">`}
   <button class="go" id="aGo">${isNew?(H?'Добавить привычку':'Создать цель'):'Сохранить'}</button>`);
   const S=$('sheet'),sv=()=>{st.title=$('aT').value;if($('aN'))st.target=$('aN').value;if($('aU'))st.unit=$('aU').value;if($('aW'))st.why=$('aW').value;if($('aEnd')&&!$('aEnd').hidden&&isDate($('aEnd').value))st.end=$('aEnd').value};
   S.querySelectorAll('[data-ty]').forEach(b=>b.onclick=()=>{sv();st.type=b.dataset.ty;draw()});
   S.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{sv();st.sph=b.dataset.s;st.touched=true;draw()});
   S.querySelectorAll('[data-src]').forEach(b=>b.onclick=()=>{sv();st.src=b.dataset.src;draw()});
   S.querySelectorAll('[data-kd]').forEach(b=>b.onclick=()=>{sv();st.kind=b.dataset.kd;draw()});
   S.querySelectorAll('[data-fq]').forEach(b=>b.onclick=()=>{sv();const f=b.dataset.fq;if(f==='day')st.freq='day';else{st.freq='week';st.n=+f.slice(1)}draw()});
   S.querySelectorAll('[data-hr2]').forEach(b=>b.onclick=()=>{sv();if(b.dataset.hr2==='pick'){st.endSet=true;st.end=st.end||addDays(TODAY,90);draw();return}st.hor=b.dataset.hr2;st.endSet=false;draw()});
   $('aGo').onclick=()=>{sv();const t=st.title.trim().slice(0,120),n=num(st.target);
     if(!t){toast('Напиши название');return}
     if(((st.type==='sum'&&st.src!=='debts')||st.type==='num'||(st.type==='habit'&&st.kind==='count'))&&!(n>0)){toast('Укажи число больше нуля');return}
     const end=st.endSet&&isDate(st.end)?st.end:(isNew||!g.end||st.hor!==g.hor?addDays(TODAY,st.hor==='m'?30:st.hor==='q'?90:365):g.end);
     if(isNew&&!st.touched&&!pre.sph)st.sph=st.type==='sum'&&st.src==='debts'?'fin':guessSphere(t,st.sph);const hor=st.endSet?(dBetween(TODAY,end)<=45?'m':dBetween(TODAY,end)<=120?'q':'y'):st.hor;hide();
     tx(isNew?'Создано':'Сохранено',()=>{
       if(st.type==='habit'){const o={title:t,sph:st.sph,kind:st.kind,target:st.kind==='count'?n:undefined,unit:st.kind==='count'?st.unit.trim():'',freq:st.freq,n:st.freq==='week'?st.n:undefined};if(isNew){add('habit',{...o,from:TODAY});gTab='habits'}else put({...g,...o})}
       else{const o={title:t,sph:st.sph,type:st.type,src:st.type==='sum'?st.src:undefined,target:st.type==='sum'&&st.src==='debts'?undefined:(st.type==='once'?undefined:n),unit:st.type==='num'?(st.unit.trim()||'раз'):undefined,end,hor,why:st.why.trim()};
         if(isNew){add('goal',{...o,start:TODAY});gTab='goals';gHor='all'}else put({...g,...o})}
       if(pre.fromWish)remove(pre.fromWish)})}};
  draw()}
function wishForm(){let sp='work';sheet(shHead('Новое желание')+`<input class="inp" id="wT" maxlength="120" placeholder="Чего хочется?"><div class="lbl">Сфера</div><div class="pick" id="wS">${sphPick(sp)}</div><label class="fld"><small>Заметка</small><input class="inp" id="wN" maxlength="300"></label><button class="go" id="wGo">Добавить</button>`);
  $('wS').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{sp=b.dataset.s;$('wS').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))});
  $('wGo').onclick=()=>{const t=$('wT').value.trim().slice(0,120);if(!t){toast('Напиши, чего хочется');return}const n=$('wN').value.trim();hide();tx('Желание добавлено',()=>add('wish',{title:t,sph:sp,note:n}))}}

/* ---------- ИТОГИ ---------- */
let sPer='month',sOff=0,sBar=null;
function srange(p,o){const t=parse(TODAY);let a,b,label,unit;
  if(p==='week'){const m=addDays(monday(TODAY),-7*o);a=m;b=addDays(m,6);label=fmt(a,{day:'numeric',month:'short'})+' – '+fmt(b,{day:'numeric',month:'short'});unit='day'}
  if(p==='month'){const d=new Date(t.getFullYear(),t.getMonth()-o,1);a=key(d);b=key(new Date(d.getFullYear(),d.getMonth()+1,0));label=d.toLocaleDateString('ru-RU',{month:'long',year:'numeric'});unit='day'}
  if(p==='q'){const d=new Date(t.getFullYear(),(Math.floor(t.getMonth()/3)-o)*3,1);a=key(d);b=key(new Date(d.getFullYear(),d.getMonth()+3,0));label=(Math.floor(d.getMonth()/3)+1)+' квартал '+d.getFullYear();unit='week'}
  if(p==='half'){const d=new Date(t.getFullYear(),(Math.floor(t.getMonth()/6)-o)*6,1);a=key(d);b=key(new Date(d.getFullYear(),d.getMonth()+6,0));label=(d.getMonth()<6?'1-е':'2-е')+' полугодие '+d.getFullYear();unit='month'}
  if(p==='year'){const y=t.getFullYear()-o;a=y+'-01-01';b=y+'-12-31';label=String(y);unit='month'}
  return{a,b,label,unit}}
function sbuckets(r){const out=[];if(r.unit==='day')daysIn(r.a,r.b).forEach(k=>out.push({a:k,b:k,l:String(parse(k).getDate())}));
  if(r.unit==='week'){let k=r.a;while(k<=r.b){const e=addDays(k,6)>r.b?r.b:addDays(k,6);out.push({a:k,b:e,l:fmt(k,{day:'numeric',month:'short'})});k=addDays(e,1)}}
  if(r.unit==='month'){let d=parse(r.a);while(key(d)<=r.b){out.push({a:key(d),b:key(new Date(d.getFullYear(),d.getMonth()+1,0)),l:d.toLocaleDateString('ru-RU',{month:'short'}).replace('.','')});d=new Date(d.getFullYear(),d.getMonth()+1,1)}}return out}
function sagg(a,b){const up=b<TODAY?b:TODAY,s={rev:0,bc:0,pi:0,pe:0,cat:{rev:{},bc:{},pi:{},pe:{}},jobs:0,cl:{},ok:0,no:0,why:{},sp:{},hab:{},rates:[],wd:Array(7).fill(0),wdn:Array(7).fill(0),days:0,debtPaid:0};
  ORDER.forEach(x=>s.sp[x]=[0,0]);
  for(const m of moneyRecs())if(m.date>=a&&m.date<=b){s[m.k]+=m.v;s.cat[m.k][m.c||'Другое']=(s.cat[m.k][m.c||'Другое']||0)+m.v;if(m.debt)s.debtPaid+=m.v;if(m.k==='rev'||m.k==='bc'){const w=wdOf(m.date);s.wd[w]+=m.k==='rev'?m.v:-m.v}}
  if(up>=a)daysIn(a,up).forEach(k=>s.wdn[wdOf(k)]++);
  for(const c of clients())if(c.done&&c.date>=a&&c.date<=b){s.jobs++;const n=c.name||'Клиент';s.cl[n]=(s.cl[n]||0)+(c.amount||0)}
  for(const t of tasks()){const d=t.done?(t.doneAt?key(new Date(t.doneAt)):t.date):t.date;if(!d||d<a||d>up)continue;if(t.done){s.sp[t.sph][1]++;if(t.res==='no'){s.no++;if(t.why)s.why[t.why]=(s.why[t.why]||0)+1}else{s.ok++;s.sp[t.sph][0]++}}else if(t.date<TODAY){s.sp[t.sph][1]++}}
  if(up>=a){const ks=daysIn(a,up);s.days=ks.length;for(const h of habits()){const due=ks.filter(k=>!h.from||k>=h.from);if(!due.length)continue;const dn=due.filter(k=>hDone(h,k)).length,need=h.freq==='week'?Math.max(1,Math.round(due.length/7*(h.n||3))):due.length;s.hab[h.id]=[Math.min(100,Math.round(dn/need*100)),h.title]}
    for(const k of ks){const d=dayRec(k);if(d.rate)s.rates.push(d.rate)}}
  s.net=s.rev-s.bc;return s}
const pct=(a,b)=>b?Math.round((a-b)/Math.abs(b)*100):null;
const cmpH=(a,b,inv,small)=>{const p=pct(a,b);if(p==null)return'';const good=inv?p<=0:p>=0;return `<span class="cmp ${good?'up':'dn'}"${small?' style="font-size:11px;padding:1px 6px"':''}>${p>=0?'▲':'▼'} ${Math.abs(p)}%</span>`};
function paintSum(){const r=srange(sPer,sOff),pr=srange(sPer,sOff+1),partial=r.b>TODAY,nEl=partial&&TODAY>=r.a?daysIn(r.a,TODAY).length:0,prB=partial&&nEl&&addDays(pr.a,nEl-1)<pr.b?addDays(pr.a,nEl-1):pr.b,s=sagg(r.a,r.b),ps=sagg(pr.a,prB);
  const bk=sbuckets(r),pbk=sbuckets(pr),vals=bk.map(x=>x.a>TODAY?null:moneyIn(x.a,x.b).net),pv=pbk.map(x=>moneyIn(x.a,x.b).net),mx=Math.max(1,...vals.map(v=>Math.abs(v||0)),...pv.map(Math.abs));
  const PW={week:'прошлой недели',month:'прошлого месяца',q:'прошлого квартала',half:'прошлого полугодия',year:'прошлого года'}[sPer],hasAny=moneyRecs().length||tasks().length||habits().length;
  let h=`<div class="hdr"><div class="hd"><small>Как идут дела</small><h1>Итоги</h1></div><div style="display:flex;gap:8px"><button class="gear" id="coachB" aria-label="Коуч" style="font-size:18px">💬</button><button class="gear" id="gear2" aria-label="Настройки">${GEAR}</button></div></div>
  <div class="pseg">${[['week','Неделя'],['month','Месяц'],['q','Квартал'],['half','Полгода'],['year','Год']].map(([k,l])=>`<button data-p="${k}" class="${sPer===k?'on':''}">${l}</button>`).join('')}</div>
  <div class="pnav"><button id="pPrev" aria-label="Назад">‹</button><b>${esc(r.label)}</b><button id="pNext" aria-label="Вперёд" ${sOff===0?'disabled':''}>›</button></div>`;
  if(!hasAny)h+=`<div class="empty" style="margin-top:14px"><b>Итоги появятся, когда будут записи</b>Заполняй «Сегодня» каждый день — уже через неделю здесь будут графики, сравнения и выводы.</div>`;
  h+=`<div class="card"><h3>Чистыми · бизнес</h3><div class="hero"><b>${money(s.net)}</b>${cmpH(s.net,ps.net)}</div><div class="hsub">${partial?'период ещё идёт · за те же '+nEl+' дн. '+PW+': ':'было за '+PW.replace('прошлой','прошлую').replace('прошлого месяца','прошлый месяц').replace('прошлого квартала','прошлый квартал').replace('прошлого полугодия','прошлое полугодие').replace('прошлого года','прошлый год')+': '}${money(ps.net)}</div>
   <div class="bars">${bk.map((x,i)=>{const v=vals[i],p=pv[i]||0;return `<div class="c${sBar===i?' sel':''}" data-b="${i}"><div class="p" style="height:${Math.abs(p)/mx*100}%"></div>${v==null?'':`<div class="v${v<0?' neg':''}" style="height:${Math.abs(v)/mx*100}%"></div>`}</div>`}).join('')}</div>
   <div class="bl"><span>${esc(bk[0].l)}</span><span>${esc(bk[Math.floor(bk.length/2)].l)}</span><span>${esc(bk[bk.length-1].l)}</span></div>
   <div class="leg"><span><i style="background:var(--grn)"></i>этот период</span><span><i style="background:rgba(255,255,255,.15)"></i>прошлый</span></div>
   <div class="tip">${sBar!=null&&bk[sBar]?esc(bk[sBar].l+(r.unit==='day'?' '+fmt(bk[sBar].a,{month:'short'}):''))+': <b>'+(vals[sBar]==null?'ещё не наступило':money(vals[sBar]))+'</b> · было '+money(pv[sBar]||0):'Нажми на столбик'}</div>
   <div class="q4">${['rev','bc','pi','pe'].map(k=>`<button data-mk2="${k}"><small><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${KL[k][1]};margin-right:5px"></i>${KL[k][0].replace(' (семья)','')}</small><b>${money(s[k])}</b><span class="d">${cmpH(s[k],ps[k],k==='bc'||k==='pe',true)}</span></button>`).join('')}</div></div>`;
  const top=Object.entries(s.cl).sort((a,b)=>b[1]-a[1]).slice(0,5),tm=Math.max(1,...top.map(x=>x[1]));
  h+=`<div class="card"><h3>Клиенты</h3><div class="kp"><div><small>заказов</small><b>${s.jobs}</b></div><div><small>средний чек</small><b>${s.jobs?money(Object.values(s.cl).reduce((a,b)=>a+b,0)/s.jobs):'—'}</b></div><div><small>было</small><b>${ps.jobs?money(Object.values(ps.cl).reduce((a,b)=>a+b,0)/ps.jobs):'—'}</b></div></div><div class="hb">${top.map(([n,v])=>`<div class="r"><span>${esc(n)}</span><span class="t"><i style="width:${v/tm*100}%;background:#60A5FA"></i></span><b>${sm(v)}</b></div>`).join('')||'<div class="hint">Нет выполненных заказов за период</div>'}</div></div>`;
  h+=`<div class="card"><h3>Сферы · сделано из запланированного</h3><div class="hb">${ORDER.map(x=>{const[d,t]=s.sp[x],[pd,pt]=ps.sp[x],v=t?Math.round(d/t*100):null,pvv=pt?Math.round(pd/pt*100):null;return `<div class="r"><span>${SPH[x][0]}</span><span class="t"><i style="width:${v||0}%;background:${SPH[x][1]}"></i></span><b>${v==null?'—':v+'%'}${v!=null&&pvv!=null?`<small style="color:${v>=pvv?'var(--grn)':'var(--red)'};font-size:10.5px;margin-left:3px">${v>=pvv?'▲':'▼'}${Math.abs(v-pvv)}</small>`:''}</b></div>`}).join('')}</div></div>`;
  const why=Object.entries(s.why).sort((a,b)=>b[1]-a[1]),wm=Math.max(1,...why.map(x=>x[1]));
  h+=`<div class="card"><h3>Задачи</h3><div class="kp"><div><small>закрыто ✓</small><b style="color:var(--grn)">${s.ok}</b></div><div><small>не вышло ✕</small><b style="color:var(--red)">${s.no}</b></div><div><small>успех</small><b>${s.ok+s.no?Math.round(s.ok/(s.ok+s.no)*100)+'%':'—'}</b></div></div>${why.length?`<div class="hint" style="margin-top:10px">Почему не вышло:</div><div class="hb">${why.map(([w,n])=>`<div class="r"><span>${esc(w)}</span><span class="t"><i style="width:${n/wm*100}%;background:var(--red)"></i></span><b>${n}</b></div>`).join('')}</div>`:''}</div>`;
  const hs=Object.entries(s.hab);if(hs.length)h+=`<div class="card"><h3>Привычки · выполнено</h3><div class="hb">${hs.map(([id,[v,t]])=>{const pvv=ps.hab[id]?ps.hab[id][0]:null;return `<div class="r"><span>${esc(t)}</span><span class="t"><i style="width:${v}%;background:#A78BFA"></i></span><b>${v}%${pvv!=null?`<small style="color:${v>=pvv?'var(--grn)':'var(--red)'};font-size:10.5px;margin-left:3px">${v>=pvv?'▲':'▼'}${Math.abs(v-pvv)}</small>`:''}</b></div>`}).join('')}</div></div>`;
  const avg=s.rates.length?s.rates.reduce((a,b)=>a+b,0)/s.rates.length:0,pavg=ps.rates.length?ps.rates.reduce((a,b)=>a+b,0)/ps.rates.length:0,rc=v=>['','#F87171','#FB923C','#FBBF24','#A3E635','#34D399'][v];
  h+=`<div class="card"><h3>Оценка дня</h3><div class="hero"><b>${avg?avg.toFixed(1):'—'}</b><small style="color:var(--mut)">из 5 · было ${pavg?pavg.toFixed(1):'—'}</small></div>${s.rates.length?`<div class="rbars">${s.rates.slice(-60).map(v=>`<i style="height:${v/5*100}%;background:${rc(v)}"></i>`).join('')}</div>`:'<div class="hint">Ставь оценку в «Закрыть день».</div>'}</div>`;
  const ds=debts();if(ds.length){const left=ds.reduce((a,d)=>a+debtBal(d),0);h+=`<div class="card"><h3>Долги</h3><div class="kp"><div><small>осталось</small><b>${money(left)}</b></div><div><small>внесено</small><b>${money(s.debtPaid)}</b></div><div><small>было</small><b>${money(ps.debtPaid)}</b></div></div></div>`}
  const ins=[];if(s.days>=7){const avgW=s.wd.map((v,i)=>s.wdn[i]?v/s.wdn[i]:0),bi=avgW.indexOf(Math.max(...avgW));if(avgW[bi]>0)ins.push(['📅',`Лучше всего зарабатываешь в <b>${['понедельник','вторник','среду','четверг','пятницу','субботу','воскресенье'][bi]}</b> — в среднем ${money(avgW[bi])} чистыми.`])}
  const fuel=s.cat.bc['Топливо']||0,pf=ps.cat.bc['Топливо']||0,fp=pct(fuel,pf);if(fp!=null&&Math.abs(fp)>=15&&fuel+pf>50)ins.push([fp>0?'⛽':'✅',`Топливо ${fp>0?'выросло':'снизилось'} на <b>${Math.abs(fp)}%</b> (${money(fuel)}).${fp>0?' Объединяй заказы по районам.':''}`]);
  if(why.length)ins.push(['🧩',`Главная причина «не вышло» — <b>${esc(why[0][0].toLowerCase())}</b> (${why[0][1]}).${why[0][0]==='Не хватило времени'?' Планируй на день меньше дел.':why[0][0]==='Забыл'?' Ставь время у задач.':''}`]);
  const spl=ORDER.filter(x=>s.sp[x][1]>=3).map(x=>[x,s.sp[x][0]/s.sp[x][1]]).sort((a,b)=>a[1]-b[1]);if(spl.length>1)ins.push(['🎯',`Слабее всего сфера <b>${SPH[spl[0][0]][0]}</b> — ${Math.round(spl[0][1]*100)}%. Одна маленькая задача в день поднимет её.`]);
  const tot=s.rev+s.pi-s.bc-s.pe;if(s.rev+s.pi+s.bc+s.pe>0)ins.push([tot>=0?'💰':'⚠️',`Всего за период (бизнес + семья): <b>${money(tot)}</b>.${tot>=0?(ds.some(d=>debtBal(d)>0)?' Это можно направить на самый дорогой долг.':''):' Расходы больше доходов — посмотри разбивку личных трат.'}`]);
  h+=`<div class="card"><h3>Выводы</h3>${ins.length?ins.map(([e,t])=>`<div class="ins"><span class="e">${e}</span><span>${t}</span></div>`).join(''):'<div class="hint">Пока мало данных — выводы появятся примерно через неделю записей.</div>'}</div>`;
  const root=$('tSum');root.innerHTML=h;
  root.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{sPer=b.dataset.p;sOff=0;sBar=null;render()});
  $('pPrev').onclick=()=>{sOff++;sBar=null;render()};$('pNext').onclick=()=>{if(sOff>0){sOff--;sBar=null;render()}};
  root.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{sBar=+b.dataset.b;render()});
  root.querySelectorAll('[data-mk2]').forEach(b=>b.onclick=()=>{const k=b.dataset.mk2,c=s.cat[k],pc=ps.cat[k],ks=Object.keys({...c,...pc}).sort((x,y)=>(c[y]||0)-(c[x]||0)),m=Math.max(1,...ks.map(x=>c[x]||0));
    sheet(shHead(KL[k][0])+`<div class="hsub">${esc(r.label)} · всего <b style="color:var(--ink)">${money(s[k])}</b> · было ${money(ps[k])}</div><div class="dsheet" style="margin-top:8px">${ks.length?ks.map(x=>`<div class="r"><span>${esc(x)}<small>было ${money(pc[x]||0)}</small></span><span class="t"><i style="width:${(c[x]||0)/m*100}%;background:${KL[k][1]}"></i></span><b>${money(c[x]||0)}</b></div>`).join(''):'<div class="hint">За период записей нет</div>'}</div>`)});
  $('gear2').onclick=openSettings;$('coachB').onclick=()=>openCoach()}

/* ---------- НАСТРОЙКИ, КОПИИ ---------- */
function backupFile(){return new File([exportJSON()],'karta-backup-'+TODAY+'.json',{type:'application/json'})}
function dl(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
async function saveBackup(){const f=backupFile();try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Карта жизни — копия'});saveLS({lastBackup:now()});toast('Копия отправлена');render();return}}catch(e){if(e&&e.name==='AbortError')return}
  dl(f,f.name);saveLS({lastBackup:now()});toast('Копия сохранена в «Загрузки»');render()}
function csvExport(){const rows=[['Дата','Тип','Категория','Сумма','Заметка']];moneyRecs().sort((a,b)=>a.date<b.date?-1:1).forEach(m=>rows.push([m.date,KL[m.k][0],m.c||'',m.k==='rev'||m.k==='pi'?m.v:-m.v,m.note||'']));
  rows.push([],['Дата','Задача','Сфера','Статус','Причина']);tasks().forEach(t=>rows.push([t.date||'',t.title,SPH[t.sph][0],t.done?(t.res==='no'?'не вышло':'сделано'):'открыта',t.why||'']));
  const cell=v=>{let x=String(v??'');if(/^[=+\-@\t\r]/.test(x)&&isNaN(+x))x="'"+x;return '"'+x.replace(/"/g,'""')+'"'};dl(new Blob(['\ufeff'+rows.map(r=>r.map(cell).join(',')).join('\n')],{type:'text/csv'}),'karta-'+TODAY+'.csv')}
function openSettings(){const n=Object.values(DB.recs).filter(r=>!r.del).length,lb=LS.lastBackup?dBetween(key(new Date(LS.lastBackup)),TODAY):null;
  sheet(shHead('Настройки')+`<div class="lbl" style="margin-top:0">Резервная копия</div><button class="go" id="bkSave" style="margin-top:0">Сохранить копию</button>
  <div class="small">Последняя: ${lb==null?'ещё не делалась':lb===0?'сегодня':lb+' дн. назад'}. Откроется меню «Поделиться» — выбери Google Диск или Telegram «Избранное». Раз в неделю приложение напомнит.</div>
  <div class="setrow"><button class="btn2" id="bkLoad">Восстановить из копии</button><button class="btn2" id="csvB">Таблица CSV</button></div>
  <div class="lbl">ИИ (необязательно)</div><input class="inp" id="sK" type="password" autocomplete="off" placeholder="Ключ Claude API: sk-ant-…" value="${esc(LS.apiKey||'')}"><div class="small">Нужен только для коуча и умного разбора голоса. Хранится только в этом телефоне и в копию не попадает. Без ключа и без интернета всё остальное работает.</div><button class="btn2" id="sKs" style="margin-top:8px">Сохранить ключ</button>
  <div class="lbl">Хранение</div><div class="small" id="persist">Проверяю…</div>
  <div class="lbl">Данные</div><div class="small">Записей: ${n}. Версия ${VERSION}.</div><button class="btn2 red" id="wipe" style="margin-top:8px">Удалить все данные</button>`);
  $('bkSave').onclick=saveBackup;$('csvB').onclick=csvExport;$('bkLoad').onclick=()=>{$('fileIn').value='';$('fileIn').click()};
  $('sKs').onclick=()=>{const k=$('sK').value.trim();if(k&&!/^sk-ant-[A-Za-z0-9_\-]{10,}$/.test(k)){toast('Ключ должен начинаться с sk-ant-');return}saveLS({apiKey:k});toast(k?'Ключ сохранён':'Ключ удалён')};
  $('wipe').onclick=()=>{const b=$('wipe');if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Точно удалить всё? Нажми ещё раз';return}DB={v:2,recs:{}};flush();saveLS({lastBackup:null});hide();toast('Все данные удалены')};
  try{navigator.storage&&navigator.storage.persisted?navigator.storage.persisted().then(p=>{const e=$('persist');if(e)e.textContent=p?'✓ Браузер не будет удалять данные сам.':'Браузер может очистить данные при нехватке места. Установи приложение на главный экран — тогда разрешение обычно выдаётся само. Копия всё равно нужна.'}):$('persist').textContent='Нет сведений'}catch(e){}}
$('fileIn').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>20e6)throw 0;const recs=importJSON(await f.text()),n=Object.keys(recs).length;
  sheet(shHead('Восстановить?')+`<div class="hint">В файле ${n} записей. Текущие данные в приложении будут заменены данными из файла.</div><button class="go" id="imGo">Заменить данными из копии</button>`);
  $('imGo').onclick=()=>{DB={v:2,recs};flush();hide();toast('Данные восстановлены: '+n)}}catch(err){toast('Файл не подходит: нужна копия «Карты жизни» версии 2')}};
