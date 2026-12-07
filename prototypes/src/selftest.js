/* LPR prototype self-test. Runs only with ?selftest: index.html?selftest
 * Result: <html data-selftest="pass|fail">, report in <pre id="selftest-log">.
 * Each step names the requirement of the ТЗ it protects. A new button, form or behaviour gets a step here.
 * Steps are independent: every step starts from reset() — no dialog, no sheet, route КПП. */
(function(){
'use strict';
if(!/[?&]selftest\b/.test(location.search)) return;
const L=window.LPR, $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const steps=[]; const step=(name,fn)=>steps.push({name,fn});
function ok(cond,msg){if(!cond) throw new Error(msg)}
function eq(a,b,msg){if(a!==b) throw new Error(`${msg}: ожидалось ${JSON.stringify(b)}, получено ${JSON.stringify(a)}`)}
async function go(route){if(location.hash!=='#'+route){location.hash='#'+route;await sleep(30)} L.render()}
const click=sel=>{const el=typeof sel==='string'?$(sel):sel; ok(el,`нет элемента ${sel}`); if(typeof el.click==='function')el.click();else el.dispatchEvent(new MouseEvent('click',{bubbles:true})); return el};
const key=k=>document.body.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}));
const change=(sel,value)=>{const el=$(sel);el.value=value;el.dispatchEvent(new Event('change',{bubbles:true}));return el};
const input=(sel,value)=>{const el=$(sel);el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));return el};
const initialAlerts=structuredClone(L.S.alerts);
let resetId=100;
async function reset(){const d=$('#dlg');if(d.open)d.close();L.closeSheet();L.S.ds='data';L.S.offline=false;L.S.role='security';L.S.site='north';L.S.aTab='open';L.S.alertSite='';L.S.alerts=structuredClone(initialAlerts);L.S.alertSel='A1';L.S.kpp.lane='k1in';L.S.kpp.pending=[];L.S.kpp.quick=null;await go('kpp');L.simStep('К'+(++resetId)+'МР178')}
const ROUTES=['kpp','alerts','territory','journal','inv','reports','violations','lists','channels'];

/* ---------- ядро ---------- */
step('Все экраны открываются без ошибок, у каждого свой заголовок · ТЗ 9.2',async()=>{
  for(const r of ROUTES){await go(r); ok($('#view').children.length>0,`экран ${r} пуст`); ok($('#page-title').textContent.trim(),`нет заголовка ${r}`);
    eq($('#nav .nav-item[aria-current=page]')?.getAttribute('href'),'#'+r,`текущий пункт навигации на ${r}`)}
});
step('Нормализация ГРЗ: латиница = кириллица · LPR-REC-08',()=>{
  eq(L.norm('a123bc 77'),'А123ВС77','нормализация');
  for(const [lat,cyr] of [['A','А'],['B','В'],['E','Е'],['K','К'],['M','М'],['H','Н'],['O','О'],['P','Р'],['C','С'],['T','Т'],['Y','У'],['X','Х']]) eq(L.norm(lat),cyr,`пара ${lat}/${cyr}`);
});
step('Поиск по маске ? и * · LPR-SRH-01',()=>{
  ok(L.plateMatch('А*77','А123ВС77'),'маска * не нашла'); ok(L.plateMatch('?123??77','А123ВС77'),'маска ? не нашла');
  ok(!L.plateMatch('В*77','А123ВС77'),'маска нашла лишнее');
});
step('Нечёткое совпадение ±1 с похожими символами · LPR-LST-05',()=>{
  ok(L.lev1('О777ОО99','0777ОО99'),'0/О не считаются похожими'); ok(L.lev1('В001АВ50','8001АВ50'),'8/В не считаются похожими');
  ok(L.lev1('А123ВС77','А124ВС77'),'одна замена не найдена'); ok(!L.lev1('А123ВС77','А125ВК77'),'две замены найдены');
});

/* ---------- КПП ---------- */
step('КПП: «Пропустить» без причины не сохраняется · LPR-ACC-03',async()=>{
  await reset(); if(!L.S.kpp.pending.length) L.simStep('К777КК777');
  const n=L.S.kpp.pending.length; key('F2'); ok($('#dlg').open,'F2 не открыл диалог');
  click('[data-act=decide-ok]'); ok($('#dlg').open,'диалог закрылся без причины'); eq($('#d-r').getAttribute('aria-invalid'),'true','поле причины не помечено');
  eq(L.S.kpp.pending.length,n,'решение сохранилось без причины');
});
step('КПП: «Пропустить» с причиной — решение оператора в журнале · LPR-ACC-03, LPR-LOG-01',async()=>{
  await reset(); if(!L.S.kpp.pending.length) L.simStep('К777КК777');
  const p=L.S.kpp.pending[0], n=L.S.kpp.pending.length; key('F2'); $('#d-r').selectedIndex=1; click('[data-act=decide-ok]');
  ok(!$('#dlg').open,'диалог не закрылся'); eq(L.S.kpp.pending.length,n-1,'очередь не уменьшилась');
  eq(p.decision,'allow','решение');eq(p.src,'operator','источник решения');ok(p.reason,'причина не записана');eq(p.command,'sent','команда не показана');await sleep(700);ok(p.barrierAt,'нет факта открытия');
});
step('КПП: «Отказать» требует причину · LPR-ACC-03',async()=>{
  await reset();const p=L.activePassage();
  key('F4'); click('[data-act=decide-ok]'); ok($('#dlg').open,'отказ без причины');
  $('#d-r').selectedIndex=1; click('[data-act=decide-ok]'); eq(p.decision,'deny','решение');
});
step('КПП: исправление ГРЗ сохраняет исходное и перепроверяет списки · LPR-REC-10',async()=>{
  await reset();const last=L.activePassage(),was=last.plate;key('F6');ok($('#dlg').open,'F6 не открыл диалог');
  $('#f-v').value='E555KX77'; click('[data-act=fix-ok]'); // латиница
  eq(last.plate,was,'исходное значение потеряно'); eq(last.corrected,'Е555КХ77','исправленное значение'); ok(last.correctedBy,'нет автора исправления');
  ok(last.lists.includes('emp'),'исправленный ГРЗ не перепроверен по спискам');
});
step('КПП: гостевой пропуск на месте — проезд пропущен · LPR-ACC-04',async()=>{
  await reset();const p=L.activePassage();key('F8'); ok($('#dlg').open,'F8 не открыл диалог'); eq(L.norm($('#g-pl').value),p.plate,'ГРЗ не подставлен');
  click('[data-act=guest-ok]'); eq(p.decision,'allow','гость не пропущен'); ok(p.lists.includes('guest'),'не в гостевом списке');
});
step('КПП: срабатывание «Розыск» скрыто на рабочем месте КПП · LPR-LST-04',async()=>{
  await reset();L.S.role='gate';L.S.alerts=[];const p=L.simStep('О777ОО99');await go('kpp');
  eq(L.S.alerts.length,1,'срабатывание не создано');ok(L.S.kpp.pending.includes(p),'проезд не ждёт решения по правилу точки');
  ok(![...$$('#view,#alert-banner,#toasts')].some(el=>/Розыск/i.test(el.textContent)),'скрытый розыск показан оператору КПП');
  eq($('#nav-alerts').textContent,'0','скрытый розыск виден в счётчике');await go('alerts');ok(!/О777ОО99/.test($('#view').textContent),'совпадение видно в очереди чужой роли');L.S.role='security';L.render();ok(/Розыск/.test($('#view').textContent),'назначенный получатель не видит срабатывание');
});
step('КПП: автономный режим показывает возраст копии списков и буфер · LPR-ACC-09',async()=>{
  await reset(); L.S.offline=true; L.S.buffer=0; L.simStep('Е555КХ77'); await go('kpp');
  ok(/Автономный режим/.test($('#view').textContent),'нет признака автономного режима'); eq(L.S.buffer,1,'проезд не в буфере');
  L.S.offline=false; L.S.buffer=0;
});

/* ---------- срабатывания ---------- */
step('Срабатывания: отклонение только с причиной · LPR-ALR-04',async()=>{
  await reset(); L.simStep('О777ОО99'); await go('alerts'); const id=L.S.alertSel, a=L.S.alerts.find(x=>x.id===id);
  click('[data-act=areject]'); click('[data-act=areject-ok]'); ok($('#dlg').open,'отклонено без причины'); eq(a.status,'new','статус изменился');
  $('#r-r').selectedIndex=1; click('[data-act=areject-ok]'); eq(a.status,'rejected','не отклонено');
});
step('Срабатывания: эскалация через 60 с без реакции · LPR-ALR-05',async()=>{
  await reset();L.S.alerts=[];L.simStep('О777ОО99');const a=L.S.alerts[0];
  L.tick(a.t0+L.ESC_AFTER-1000); ok(!a.esc,'эскалировано раньше срока'); L.tick(a.t0+L.ESC_AFTER+1000); ok(a.esc,'нет эскалации после срока');
});
step('Срабатывания: подмена ГРЗ видна при расхождении марки и модели · LPR-LST-06',async()=>{
  await reset(); const a=L.S.alerts.find(x=>x.rec[0]!==x.exp[0]&&['new','transferred'].includes(x.status)); ok(a,'в демо-данных нет расхождения');
  L.S.alertSel=a.id; await go('alerts'); ok(/Возможная подмена ГРЗ/.test($('#view').textContent),'нет признака подмены');
});

/* ---------- журнал ---------- */
step('Журнал: фильтр «Уверенность < 85 %» · LPR-REC-09',async()=>{
  await reset(); await go('journal'); L.S.j.chips={low:true}; const rows=L.jFilter(); ok(rows.length,'нет строк'); ok(rows.every(p=>p.conf<85),'в выборке уверенность ≥ 85'); L.S.j.chips={};
});
step('Журнал: строка открывает карточку ТС, Esc закрывает · LPR-CRD-01',async()=>{
  await reset();await go('journal');click('#j-res tbody tr[data-act=journal-preview]');click('.journal-preview [data-act=vehicle]');ok($('#sheet').hasAttribute('data-docked'),'карточка не открылась рядом с журналом');
  key('Escape'); ok(!$('#sheet').hasAttribute('data-open'),'Esc не закрыл карточку');
});

/* ---------- расследования, списки ---------- */
step('Расследования: без цели запроса не считается · LPR-SRH-12',async()=>{
  await reset();L.S.inv.basis='text';L.S.inv.purpose='';await go('inv');click('[data-act=run]');eq($('#inv-p').getAttribute('aria-invalid'),'true','поле цели не помечено');
  L.S.inv.purpose='Дело № 2026-114 «Хищение со склада»'; L.S.inv.purposeErr=false;
});
step('Списки: импорт показывает предпросмотр до применения · LPR-LST-07',async()=>{
  await reset(); await go('lists'); click('[data-act=import]'); ok($('#dlg').open,'нет диалога'); ok(/Предпросмотр/.test($('#dlg').textContent),'нет предпросмотра'); $('#dlg').close();
});

/* ---------- состояния данных ---------- */
step('Блоки данных: загрузка, пусто, ошибка · ТЗ UI-08',async()=>{
  await reset(); await go('journal');
  for(const [ds,sel] of [['loading','.skeleton'],['empty','.empty'],['error','.empty']]){L.S.ds=ds; L.render(); ok($(sel,$('#j-res')),`нет состояния ${ds}`)}
  L.S.ds='error'; L.render(); ok(/Повторить/.test($('#j-res').textContent),'ошибка без «Повторить»'); L.S.ds='data';
});

/* ---------- scenarios from the prototype analysis ---------- */
step('КПП: очередь по полосам и цель открытого диалога · LPR-ACC-03',async()=>{
  await reset();const first=L.activePassage(),same=L.simStep('К701КК77'),other=L.simStep('К702КК77',{point:'k2'});
  key('F2');ok($('#dlg').open,'форма не открылась');L.simStep('К703КК77',{point:'k1out'});
  L.A.lane({dataset:{id:'k2'}});eq(L.activePassage().id,other.id,'полоса не переключилась');
  $('#d-r').selectedIndex=1;click('[data-act=decide-ok]');eq(first.decision,'allow','форма изменила чужой проезд');
  eq(other.decision,'operator','проезд другой полосы обработан');L.A.lane({dataset:{id:'k1in'}});
  eq(L.activePassage().id,same.id,'порядок внутри полосы нарушен');
  key('1');eq(same.decision,'operator','цифра сразу открыла шлагбаум');key('Enter');eq(same.decision,'allow','Enter не сохранил причину');
});
step('КПП: исправление на запрет и физическое состояние · LPR-REC-10, LPR-ACC-02',async()=>{
  await reset();const p=L.activePassage();key('F6');$('#f-v').value='Х909УУ50';click('[data-act=fix-ok]');
  eq(p.recommendation,'deny','совпадение не меняет рекомендацию');ok($('[data-act=quick-pass]').disabled,'быстрый пропуск доступен');
  ok(L.S.alerts.some(a=>a.passages?.includes(p.id)),'нет срабатывания по исправлению');key('F4');$('#d-r').selectedIndex=1;click('[data-act=decide-ok]');
  eq(p.command,'none','отказ отправил команду');ok(!p.barrierAt,'отказ записал открытие');
  const fail=L.simStep('Т808ТТ199',{failCommand:true});await sleep(700);
  eq(fail.command,'failed','нет ошибки подтверждения');ok(!fail.barrierAt,'ошибка записана как открытие');
});
step('КПП: исправление после открытия сохраняет фактическое решение · LPR-REC-10',async()=>{
  await reset();const p=L.simStep('Е555КХ77');await sleep(700);const time=p.barrierAt;
  click('[data-act=fix][data-id='+p.id+']');$('#f-v').value='Х909УУ50';click('[data-act=fix-ok]');
  eq(p.decision,'allow','перезаписано исходное решение');eq(p.barrierAt,time,'перезаписан факт открытия');eq(p.recommendation,'deny','нет нового решения по правилам');
});
step('Срабатывания: комментарий, история и отмена · LPR-ALR-04',async()=>{
  await reset();await go('alerts');L.S.alertSel='A1';L.render();ok($('#view mark'),'нет подсветки символа');
  input('#a-com','Проверено дежурным');click('[data-act=atake]');eq($('#a-com').value,'Проверено дежурным','черновик потерян');
  click('[data-act=areject]');$('#r-r').selectedIndex=1;click('[data-act=areject-ok]');
  const a=L.S.alerts.find(x=>x.id==='A1');eq(a.comment,'Проверено дежурным','комментарий не сохранён');
  eq(a.history.at(-1).operation,'Отклонено','нет истории');click('[data-act=aundo]');eq(a.status,'in_progress','отмена не вернула в работу');
  click('[data-act=aconfirm]');click('[data-act=aconfirm-ok]');ok(a.macroResult,'не показан результат команд');
  ok(!$('[data-act=aundo]'),'выполненную внешнюю команду можно отменить');
});
step('Журнал: период, выбор и сортировка результата · LPR-SRH-01, LPR-SRH-03',async()=>{
  await reset();await go('journal');const before=L.jFilter().length;change('#j-period','hour');ok(L.jFilter().length<before,'период не фильтрует');
  change('#j-period','all');click('[data-act=jsort][data-k=time]');const rows=L.jFilter();ok(rows[0].ts<=rows.at(-1).ts,'нет сортировки по времени');
  click('[data-select-pass]');eq(L.S.j.selected.size,1,'строка не выбрана');ok($('[data-act=export][data-selected]'),'нет экспорта выбранных');
  click('[data-act=jreset]');
});
step('Журнал: группировка по всему запросу и подписка · LPR-SRH-03, LPR-SRH-04',async()=>{
  await reset();for(let i=0;i<18;i++)L.simStep('А123ВС77');await go('journal');
  input('#j-q','А123ВС77');click('#j-grp');ok($('.grp').textContent.includes(String(L.jFilter().length)),'группа разбита по страницам');
  click('[data-act=savesearch]');const saved=L.S.searches[0];L.simStep('А123ВС77');eq(saved.hits.length,1,'новый проезд не попал в подписку');
  click('[data-act=search-toggle]');L.simStep('А123ВС77');eq(saved.hits.length,1,'отключённая подписка сработала');click('[data-act=jreset]');
});
step('Карточка: заметки сохраняются, история переключает проезд · LPR-CRD-02',async()=>{
  await reset();await go('journal');input('#j-q','А123ВС77');const row=$('[data-act=journal-preview]');click(row);
  click('.journal-preview [data-act=vehicle]');const id=L.S.vehicle.id;
  input('#v-note','Проверка заметки');click('[data-act=vehicle-note]');ok($('#sheet').textContent.includes('Проверка заметки'),'заметка не сохранена');
  const next=$('#sheet [data-act=vehicle]:not(:disabled)');click(next);ok(L.S.vehicle.id!==id,'проезд архива не переключён');
  L.closeSheet();click('[data-act=jreset]');
});
step('Территория: объект, визиты и детализация согласованы · LPR-ANL-02',async()=>{
  await reset();await go('territory');change('#site-select','south');const count=L.territoryData().visits.length;
  click('[data-act=territory-detail][data-k=onsite]');await go('journal');
  eq(L.jFilter().length,count,'показатель и результат различаются');ok($('#view').textContent.includes('Логистический центр'),'потерян контекст объекта');
  click('[data-act=jreset]');
});
step('Расследования: окна, основание и карта меняют результат · LPR-SRH-06, LPR-SRH-12',async()=>{
  await reset();await go('inv');click('[data-act=tool][data-k=common]');input('#inv-p','Проверка доступа');click('[data-act=run]');
  ok(L.S.inv.results.some(x=>x.score===3),'история по трём точкам не найдена');
  click('[data-act=isel]');const row=L.S.inv.results[L.S.inv.sel],id=row.ps[0].point;
  click('[data-act=inv-map-point][data-id='+id+']');eq(L.S.inv.mapFocus,id,'выбор точки не связан с выдачей');
  change('#inv-basis','case');change('#inv-case','2026-114');click('[data-act=run]');
  ok(L.S.audit.at(-1).basis.includes('2026-114'),'дело не сохранено в аудит');
});
step('Списки: поиск, валидация, удаление и политика импорта · LPR-LST-07, LPR-LST-09',async()=>{
  await reset();await go('lists');click('[data-act=list-page][data-d="1"]');eq(L.S.list.page,1,'пагинация не работает');
  input('#list-q','А123ВС77');eq(L.S.list.page,0,'поиск оставил старую страницу');const entry=$('[data-act=entry]');
  click(entry);input('#entry-plate','123');click('[data-act=entry-save]');eq($('#entry-plate').getAttribute('aria-invalid'),'true','неверный ГРЗ принят');
  L.closeSheet();click('[data-act=import]');const skip=$('#import-apply').textContent;change('#import-policy','update');ok($('#import-apply').textContent!==skip,'политика не меняет предпросмотр');
  click('[data-act=import-ok]');ok(L.listRecords('emp').some(e=>e.pl==='Х456СТ199'),'импорт не сохранил записи');
  input('#list-q','Х456СТ199');click('[data-act=entry]');click('[data-act=entry-delete]');input('#delete-reason','Удаление тестовой записи');click('[data-act=entry-delete-ok]');
  ok(!L.listRecords('emp').some(e=>e.pl==='Х456СТ199'),'запись не удалена');
});
step('Каналы: последовательность, пороги и успешный ввод · LPR-SRC-08, LPR-SRC-10',async()=>{
  await reset();L.S.role='admin';await go('channels');click('[data-act=channel-setup][data-id=c1]');
  ok($('[data-act=step][data-i="6"]').disabled,'финальный шаг доступен сразу');
  click('[data-act=wizard-next]');change('[data-coordinate="0:0"]','90');eq(L.S.ch.draft.zone[0][0],90,'вершина не сохранена');
  click('[data-act=wizard-next]');click('[data-act=wizard-next]');change('#cfg-plate','101');click('[data-act=wizard-next]');
  eq(L.S.ch.step,3,'неверный порог принят');change('#cfg-plate','84');click('[data-act=wizard-next]');click('[data-act=wizard-next]');
  click('[data-act=wizard-next]');eq(L.S.ch.step,5,'пустой прогон принят');click('[data-act=channel-trial]');
  ok(L.S.ch.trial.rate>0,'нет результата прогона');click('[data-act=wizard-next]');click('[data-act=wizard-next]');
  ok(!$('#sheet').hasAttribute('data-open'),'мастер не завершён');ok(L.S.audit.some(a=>a.action==='Канал введён в эксплуатацию'),'ввод не записан');
});
step('Каналы: критическая проверка кадра блокирует ввод · LPR-SRC-09',async()=>{
  await reset();L.S.role='admin';await go('channels');click('[data-act=channel-setup][data-id=c5]');
  for(let i=0;i<5;i++)click('[data-act=wizard-next]');
  eq(L.S.ch.step,4,'мастер прошёл при плохом кадре');ok($('#sheet').textContent.includes('Проверка кадра не пройдена'),'ошибка не объяснена');
});

/* ---------- run ---------- */
window.addEventListener('load',async()=>{
  await sleep(50); const log=[]; let fail=0;
  for(const s of steps){try{await s.fn(); log.push('✅ '+s.name)}catch(e){fail++; log.push('❌ '+s.name+' — '+(e&&e.message||e))}}
  await reset();
  log.push('', `Итог: ${steps.length-fail} из ${steps.length} прошли`);
  const pre=document.createElement('pre'); pre.id='selftest-log'; pre.textContent=log.join('\n');
  pre.style.cssText='position:fixed;right:8px;bottom:8px;z-index:99;max-width:min(640px,90vw);max-height:60vh;overflow:auto;margin:0;padding:10px;background:var(--one-popup);color:var(--one-fg);border:1px solid var(--one-border);border-radius:6px;font:12px/1.5 var(--one-font-mono)';
  document.body.append(pre); document.documentElement.dataset.selftest=fail?'fail':'pass';
  console.log(pre.textContent);
});
})();
