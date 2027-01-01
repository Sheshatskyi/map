/* Карта жизни v2 — запуск, вкладки, баннеры, обновления */
'use strict';
function banners(){const b=[];
  if(!storeOK)b.push(`<div class="ban warn"><div class="t"><b>Это окно не сохраняет данные.</b> Открой приложение по своей ссылке GitHub Pages в Chrome и установи его.</div></div>`);
  if(updReady)b.push(`<div class="ban info"><div class="t"><b>Есть обновление.</b> Данные сохранятся.</div><button id="updB">Обновить</button></div>`);
  const n=Object.values(DB.recs).filter(r=>!r.del).length,lb=LS.lastBackup?dBetween(key(new Date(LS.lastBackup)),TODAY):null,since=LS.first?dBetween(key(new Date(LS.first)),TODAY):0;
  if(storeOK&&n>=10&&(lb==null?since>=3:lb>=7))b.push(`<div class="ban ok"><div class="t"><b>Сохрани копию.</b> ${lb==null?'Копии ещё не было':'Последняя — '+lb+' дн. назад'}. Одно нажатие — в Google Диск или Telegram.</div><button id="bkB">Сохранить</button></div>`);
  $('banners').innerHTML=b.join('');if($('updB'))$('updB').onclick=applyUpdate;if($('bkB'))$('bkB').onclick=saveBackup}
function render(){const t=key(new Date());if(t!==TODAY){if(typeof tdSel!=='undefined'&&(tdSel===TODAY||!tdUser))tdSel=t;TODAY=t;if(calSel<TODAY&&calSel===addDays(TODAY,-1))calSel=TODAY;calAnchor=calSel}
  document.querySelectorAll('.tab').forEach(s=>s.hidden=s.dataset.tab!==tab);document.querySelectorAll('.tabbar [data-go]').forEach(b=>b.classList.toggle('on',b.dataset.go===tab));
  banners();try{({today:paintToday,cal:paintCal,tasks:paintTasks,goals:paintGoals,sum:paintSum})[tab]()}catch(e){console.error(e);toast('Ошибка экрана: '+String(e.message||e).slice(0,80))}}
document.querySelectorAll('.tabbar [data-go]').forEach(b=>b.onclick=()=>{tab=b.dataset.go;openKey=null;render();window.scrollTo(0,0)});
$('fab').onclick=()=>openVoice('any');
/* обновление приложения */
let updReady=false,swReg=null;
let wantReload=false;
function applyUpdate(){flush();wantReload=true;if(swReg&&swReg.waiting)swReg.waiting.postMessage('skip');else location.reload()}
if('serviceWorker' in navigator&&window.isSecureContext){navigator.serviceWorker.register('sw.js').then(reg=>{swReg=reg;const mark=()=>{if(reg.waiting&&navigator.serviceWorker.controller){updReady=true;render()}};mark();
  reg.addEventListener('updatefound',()=>{const w=reg.installing;if(w)w.addEventListener('statechange',()=>{if(w.state==='installed')mark()})});setInterval(()=>reg.update().catch(()=>{}),3600e3)}).catch(()=>{});
  let reloading=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloading||!wantReload)return;reloading=true;flush();location.reload()})}
/* запуск */
load();if(!LS.first)saveLS({first:now()});try{linkAll();flush()}catch(e){}
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}catch(e){}
render();
/* ярлыки на иконке: ?a=money | client | voice | task */
(()=>{const a=new URLSearchParams(location.search).get('a');if(!a)return;history.replaceState(null,'',location.pathname);setTimeout(()=>{if(a==='money')openMoney({d:'out'});if(a==='client')clientForm(null,TODAY);if(a==='voice')openVoice('any');if(a==='task')taskForm(null,{})},150)})();
setInterval(()=>{if(!sheetOpen()&&(tab==='today'||key(new Date())!==TODAY))render()},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!sheetOpen())render()});
window.addEventListener('offline',()=>toast('Без интернета — всё работает, кроме ИИ'));
window.addEventListener('error',e=>{toast('Ошибка: '+String(e.message||'').slice(0,90))});
window.addEventListener('unhandledrejection',e=>{const m=String(e.reason&&e.reason.message||e.reason||'');if(!/persist|serviceWorker|AbortError/i.test(m))toast('Ошибка: '+m.slice(0,90))});
