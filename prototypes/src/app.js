/* LPR prototype — fixture data + screens. Plain JS, no build. ICONS injected by build. */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ic=(n,c='')=>`<svg class="ic ${c}" viewBox="0 0 16 16" aria-hidden="true">${ICONS[n]||''}</svg>`;
const pad=n=>String(n).padStart(2,'0');
const hms=d=>`${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
const hm=d=>`${pad(d.getHours())}:${pad(d.getMinutes())}`;
const dmy=d=>`${pad(d.getDate())}.${pad(d.getMonth()+1)}.${d.getFullYear()}`;
const NOW=()=>new Date();
let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647; const pick=a=>a[Math.floor(rnd()*a.length)];

/* ---------------- normalisation & matching (ТЗ LPR-REC-08, LPR-LST-05) ---------------- */
const L2C={A:'А',B:'В',E:'Е',K:'К',M:'М',H:'Н',O:'О',P:'Р',C:'С',T:'Т',Y:'У',X:'Х'};
const norm=s=>(s||'').toUpperCase().replace(/[\s\-|]/g,'').replace(/[ABEKMHOPCTYX]/g,c=>L2C[c]);
const SIM=[['0','О','D'],['8','В'],['1','I'],['5','S'],['2','Z']];
const same=(a,b)=>a===b||SIM.some(g=>g.includes(a)&&g.includes(b));
function lev1(a,b){ // ≤1 edit with similar-symbol substitution free
  if(Math.abs(a.length-b.length)>1) return false;
  let i=0,j=0,e=0;
  while(i<a.length&&j<b.length){
    if(same(a[i],b[j])){i++;j++;continue}
    if(++e>1) return false;
    if(a.length>b.length) i++; else if(b.length>a.length) j++; else {i++;j++}
  }
  return e+(a.length-i)+(b.length-j)<=1;
}
function plateMatch(q,p,fuzzy){
  if(!q) return true; if(!p) return false;
  q=norm(q); p=norm(p);
  if(/[?*]/.test(q)){const re=new RegExp('^'+q.replace(/[.+^${}()|[\]\\]/g,'\\$&').replace(/\?/g,'.').replace(/\*/g,'.*')+'$');return re.test(p)}
  if(fuzzy) return lev1(q,p)||p.includes(q);
  return p.includes(q);
}

/* ---------------- fixture ---------------- */
const LISTS=[
  {id:'emp',name:'Сотрудники',type:'allow',count:1284,prio:50,sound:'Тон 1',recipients:'—',actions:'Открыть шлагбаум',owner:'Отдел кадров'},
  {id:'ctr',name:'Подрядчики',type:'allow',count:312,prio:40,sound:'Тон 1',recipients:'—',actions:'Открыть шлагбаум',owner:'Служба логистики'},
  {id:'svc',name:'Служебный транспорт',type:'allow',count:46,prio:45,sound:'—',recipients:'—',actions:'Открыть шлагбаум',owner:'Автохозяйство'},
  {id:'guest',name:'Гости',type:'guest',count:27,prio:30,sound:'Тон 2',recipients:'Пригласивший',actions:'Открыть шлагбаум, уведомить пригласившего',owner:'Бюро пропусков'},
  {id:'vip',name:'VIP',type:'info',count:18,prio:60,sound:'Тон 3',recipients:'Начальник смены',actions:'Открыть шлагбаум',owner:'Служба безопасности'},
  {id:'viol',name:'Нарушители',type:'info',count:23,prio:35,sound:'—',recipients:'Начальник смены',actions:'—',owner:'Служба безопасности'},
  {id:'black',name:'Чёрный список',type:'deny',count:64,prio:80,sound:'Сирена',recipients:'Дежурный СБ → Начальник СБ',actions:'Тревога, запись HQ, PTZ на ТС',owner:'Служба безопасности'},
  {id:'wanted',name:'Розыск',type:'wanted',count:9,prio:90,hidden:true,sound:'Сирена',recipients:'Дежурный СБ → Начальник СБ',actions:'Тревога, PTZ на ТС, запись HQ',owner:'Служба безопасности'},
];
const LBY=Object.fromEntries(LISTS.map(l=>[l.id,l]));
LBY.recheck={id:'recheck',name:'Перепроверка доступа',type:'info',prio:65,sound:'—',actions:'—'};
const POINTS=[
  {id:'k1in',name:'КПП-1 · Въезд №1',short:'КПП-1 въезд',x:110,y:300},
  {id:'k1out',name:'КПП-1 · Выезд №1',short:'КПП-1 выезд',x:150,y:330},
  {id:'k2',name:'КПП-2 «Юг» · грузовой',short:'КПП-2 Юг',x:470,y:370},
  {id:'p1',name:'Парковка П1 · въезд',short:'Парковка П1',x:250,y:160},
  {id:'s2',name:'Склад №2 · ворота А',short:'Склад №2',x:330,y:255},
  {id:'s5',name:'Склад №5 · рампа',short:'Склад №5',x:505,y:120},
  {id:'tr',name:'Транзит · ул. Северная',short:'ул. Северная',x:60,y:80},
];
const PBY=Object.fromEntries(POINTS.map(p=>[p.id,p]));
const ENTRIES={ // known plates → list entry
  'А123ВС77':{list:'emp',owner:'Иванов И. И.',org:'Отдел логистики',until:'31.12.2026',make:'Toyota',model:'Camry',reason:'Приказ № 112-к от 12.01.2026'},
  'Е555КХ77':{list:'emp',owner:'Петрова М. С.',org:'Бухгалтерия',until:'31.12.2026',make:'Kia',model:'Rio',reason:'Приказ № 140-к от 03.02.2026'},
  'В001АВ50':{list:'ctr',owner:'ООО «СтройМонтаж»',org:'Подрядчик, договор 77/26',until:'30.11.2026',make:'ГАЗ',model:'ГАЗель Next',reason:'Договор № 77/26'},
  'М314ММ77':{list:'ctr',owner:'ООО «ТрансЛайн»',org:'Перевозчик',until:'03.11.2026',make:'КАМАЗ',model:'54901',reason:'Заявка ERP № 5521'},
  'Т808ТТ199':{list:'svc',owner:'Автохозяйство',org:'Служебный',until:'—',make:'Lada',model:'Largus',reason:'Путевой лист'},
  'Р777РР97':{list:'vip',owner:'Орлов Д. К.',org:'Генеральный директор',until:'—',make:'Mercedes-Benz',model:'S-класс',reason:'Распоряжение СБ'},
  'Н321ОР777':{list:'guest',owner:'Смирнов П. А.',org:'Пригласила Кузнецова Е. В.',until:'сегодня 18:00',make:'Skoda',model:'Octavia',reason:'Гостевая заявка № 3318'},
  'О777ОО99':{list:'wanted',owner:'—',org:'—',until:'31.01.2027',make:'Lada',model:'Vesta',reason:'Ориентировка ГУ МВД № 2026/1187 от 20.10.2026'},
  'Х909УУ50':{list:'black',owner:'—',org:'—',until:'—',make:'ГАЗ',model:'ГАЗель Next',reason:'Хищение со склада, акт № 14 от 21.10.2026'},
  'С808СС190':{list:'black',owner:'—',org:'—',until:'—',make:'Kia',model:'Rio',reason:'Нарушение пропускного режима, акт № 9'},
};
const MAKES=[['Toyota','Camry','легковой'],['Kia','Rio','легковой'],['Hyundai','Solaris','легковой'],['Lada','Vesta','легковой'],['Lada','Granta','легковой'],['Volkswagen','Polo','легковой'],['Skoda','Octavia','легковой'],['ГАЗ','ГАЗель Next','грузовой'],['КАМАЗ','54901','грузовой'],['Haval','Jolion','легковой'],['Chery','Tiggo 7','легковой'],['Ford','Transit','грузовой'],['Scania','R450','грузовой'],['ПАЗ','3204','автобус']];
const LET='АВЕКМНОРСТУХ', REG=['77','97','99','177','197','199','777','50','150','190','750','78','178','47'];
const randPlate=()=>pick(LET)+String(100+Math.floor(rnd()*899))+pick(LET)+pick(LET)+pick(REG);
const POOL=['А123ВС77','Е555КХ77','В001АВ50','М314ММ77','Т808ТТ199','Р777РР97','Н321ОР777','Х909УУ50','С808СС190'];
for(let i=0;i<40;i++) POOL.push(randPlate());
POOL.push('KZ 123ABC02','BY 4567 AB-7');
const mkFor=pl=>{const e=ENTRIES[pl]; if(e){const m=MAKES.find(x=>x[0]===e.make&&x[1]===e.model); return m||[e.make,e.model,'легковой']} let h=0;for(const c of pl)h=(h*31+c.charCodeAt(0))%997; return MAKES[h%MAKES.length]};

let PID=1;
function mkPassage(plate,pointId,t,opts={}){
  const country=countryOf(plate), n=plate?plateKey(plate,country):null;
  const m=n?mkFor(n):pick(MAKES); const e=n&&ENTRIES[n];
  const conf=opts.conf??(plate?Math.round(86+rnd()*13):0);
  const dir=pointId==='k1out'?'выезд':pointId==='tr'?'транзит':'въезд';
  const lists=e?[e.list]:[]; let decision='none', src='auto';
  if(['k1in','k1out','k2','p1'].includes(pointId)){
    if(!plate) decision='operator';
    else if(e&&['allow','guest','info'].includes(LBY[e.list].type)) decision='allow';
    else if(e&&LBY[e.list].type==='deny') decision='deny';
    else decision='operator';
  }
  return {id:'P'+(PID++),plate:n,country:plate?country:'',raw:plate,ts:t,point:pointId,dir,
    make:m[0],model:m[1],cls:m[2],conf,vconf:Math.round(80+rnd()*19),speed:pointId==='tr'?Math.round(38+rnd()*35):(pointId==='k2'?Math.round(8+rnd()*14):null),
    lists,decision,src,by:null,reason:null,corrected:null,...opts};
}
const PASSAGES=[];
(function gen(){const n=NOW();for(let i=0;i<140;i++){const t=new Date(n-(i*4.3+rnd()*3)*60000);const pt=pick(['k1in','k1in','k1out','k1out','k2','p1','s2','s5','tr','tr']);const pl=rnd()<.04?null:pick(POOL);const p=mkPassage(pl,pt,t,{conf:pl?(rnd()<.1?Math.round(70+rnd()*14):Math.round(86+rnd()*13)):0});if(p.decision==='operator'){p.decision=rnd()<.8?'allow':'deny';p.src='operator';p.by='Сидоров А. В.';p.reason=p.decision==='allow'?'Доставка по звонку':'Нет заявки';}PASSAGES.push(p)}
  // investigation history for Х909УУ50
  const d=(day,h,m)=>{const x=new Date(n);x.setDate(x.getDate()-day);x.setHours(h,m,12,0);return x};
  PASSAGES.push(mkPassage('Х909УУ50','s2',d(9,23,41)),mkPassage('Х909УУ50','s5',d(7,0,12)),mkPassage('Х909УУ50','k2',d(6,1,5)),mkPassage('М314ММ77','s2',d(9,23,52)),mkPassage('М314ММ77','s5',d(7,0,31)),mkPassage('М314ММ77','k2',d(6,1,48)),mkPassage('С808СС190','s2',d(9,22,58)),mkPassage('С808СС190','k2',d(6,2,15)),mkPassage('0777ОО99','tr',d(1,18,20),{conf:81}),mkPassage('О777ОО99','tr',d(3,9,5)));
  PASSAGES.sort((a,b)=>b.ts-a.ts);
})();

/* ---------------- state ---------------- */
const S={ds:'data',offline:false,buffer:0,route:'kpp',
  role:'security',site:'north',audit:[],notes:{},searches:[],cases:{},
  kpp:{last:null,pending:[],lane:'k1in',lastBy:{},barriers:{},quick:null,wait:45,sound:false,syncAt:Date.now()-1020000},
  alerts:[],alertSel:null,
  j:{q:'',fuzzy:false,chips:{},view:'table',group:false,page:0,point:''},
  inv:{tool:'common',ran:true,sel:0,purpose:'Дело № 2026-114 «Хищение со склада»',heat:false},
  list:{sel:'emp',chip:''},
  ch:{sel:'c1',step:5},
};
(function initKpp(){
  const n=NOW();
  S.kpp.last=mkPassage('А123ВС77','k1in',new Date(n-23000),{conf:98});
  S.kpp.last.barrierAt=new Date(n-22400);
  const pend=mkPassage('К456МР178','k1in',new Date(n-12000),{conf:79,framePlate:'К456МН178',characterConfidence:[98,96,98,97,96,62,99,97,98]}); S.kpp.pending=[pend];
  PASSAGES.unshift(S.kpp.last,pend);
  const overdue=mkPassage('Н321ОР777','p1',new Date(+n-3*3600000),{decision:'allow',lists:['guest']});
  PASSAGES.push(overdue);PASSAGES.sort((a,b)=>b.ts-a.ts);
  S.alerts=[
    {id:'A1',plate:'О777ОО99',raw:'0777ОО99',list:'wanted',match:'нечёткое: 0 → О',point:'k2',t0:+n-25000,rep:1,rec:['Lada','Vesta',91],exp:['Lada','Vesta'],status:'new'},
    {id:'A2',plate:'Х909УУ50',raw:'Х909УУ50',list:'black',match:'точное',point:'s5',t0:+n-48000,rep:3,rec:['ГАЗ','ГАЗель Next',96],exp:['ГАЗ','ГАЗель Next'],status:'new'},
    {id:'A3',plate:'С808СС190',raw:'С808СС190',list:'black',match:'точное',point:'k1in',t0:+n-130000,rep:1,rec:['Hyundai','Solaris',93],exp:['Kia','Rio'],status:'transferred',esc:'Петров А. В. (начальник СБ)',macroFail:true},
  ];
  S.alertSel='A1';
})();

/* ---------------- rendering helpers ---------------- */
function plate(p,o={}){
  if(!p) return `<span class="plate unk ${o.lg?'lg':''}" title="ГРЗ не прочитан"><span class="pm">????</span></span>`;
  const n=norm(p); const m=n.match(/^([А-Я])(\d{3})([А-Я]{2})(\d{2,3})$/);
  const m2=!m&&!/^[A-Z]{2} /.test(p)&&n.match(/^(.{4,6}?)(\d{2,3})$/);
  let inner = m||m2?`<span class="pm">${esc((m||m2).slice(1,-1).join(''))}</span><span class="pr"><b>${(m||m2).slice(-1)[0]}</b><i>RUS</i></span>`
               :`<span class="pm">${esc(p.replace(/^[A-Z]{2} /,''))}</span><span class="pr"><b>${esc((p.match(/^([A-Z]{2}) /)||[,'—'])[1])}</b></span>`;
  const lc=o.conf!=null&&o.conf<85?`<span class="lowconf" title="Уверенность ${o.conf} % — ниже 85 %">${ic('alert')}</span>`:'';
  const tag=`<span class="plate-w"><span class="plate ${o.lg?'lg':''}">${inner}</span>${lc}</span>`;
  return o.static?tag:`<button class="plate-btn" data-plate="${esc(n)}" aria-label="Карточка ТС ${esc(n)}">${tag}</button>`;
}
function listBadge(id,o={}){const l=LBY[id]; if(!l) return '';
  const cls={allow:'badge-success',guest:'badge-success',info:'badge-info',deny:'badge-danger',wanted:'badge-danger'}[l.type];
  const icn={allow:'check',guest:'check',info:'tag',deny:'stop',wanted:'alert'}[l.type];
  return `<span class="badge ${cls}">${ic(icn)}${o.short||typeName(l.type)===l.name?esc(l.name):esc(typeName(l.type)+': '+l.name)}</span>`}
const typeName=t=>({allow:'Белый список',guest:'Гостевой',info:'Информационный',deny:'Чёрный список',wanted:'Розыск'}[t]);
const noList=()=>`<span class="badge badge-neutral">Нет в списках</span>`;
function statusBadges(p,kppView){
  const ls=p.lists.filter(id=>!!LBY[id]&&!(LBY[id].hidden&&(kppView||!maySeeHidden())));
  if(!effectivePlate(p)) return `<span class="badge badge-warning">${ic('alert')}ГРЗ не прочитан</span>`;
  return ls.length?ls.map(id=>listBadge(id,{short:true})).join(' '):noList();
}
function decisionBadge(p){
  if(p.decision==='allow') return `<span class="badge badge-success">${ic('check')}Пропущен · ${p.src==='auto'?'авто':'оператор'}</span>`;
  if(p.decision==='deny') return `<span class="badge badge-danger">${ic('x')}Отказ · ${p.src==='auto'?'авто':'оператор'}</span>`;
  if(p.decision==='operator') return `<span class="badge badge-warning">${ic('clock')}Ждёт решения</span>`;
  return `<span class="cap subtle">—</span>`;
}
function scene(o={}){ // abstract camera scene, theme-aware
  return `<svg class="scene" viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
   <defs><pattern id="st${o.id||''}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="14" fill="var(--one-surface-subtle)"/></pattern></defs>
   <rect width="400" height="225" fill="url(#st${o.id||''})" opacity=".55"/>
   <path d="M0 225 L150 90 L250 90 L400 225Z" fill="var(--one-surface-subtle)" opacity=".8"/>
   ${o.car!==false?`<g fill="none" stroke="var(--one-fg-subtle)" stroke-width="2"><path d="M135 185 L150 140 Q155 128 170 128 L230 128 Q245 128 250 140 L265 185 Z"/><rect x="128" y="182" width="144" height="26" rx="5"/><circle cx="150" cy="196" r="5"/><circle cx="250" cy="196" r="5"/></g><rect x="181" y="188" width="38" height="12" rx="2" fill="var(--one-surface)" stroke="var(--one-fg-subtle)"/>`:''}
   ${o.bbox?`<rect x="176" y="184" width="48" height="20" fill="none" stroke="${o.bbox.c}" stroke-width="2"/>${o.bbox.t?`<rect x="176" y="168" width="${o.bbox.t.length*5.6+10}" height="15" fill="${o.bbox.c}"/><text x="181" y="179" font-size="9.5" font-weight="600" font-family="var(--one-font-mono)" fill="var(--one-accent-on)">${o.bbox.t}</text>`:''}`:''}
  </svg>`;
}
const thumb=(cls='')=>`<div class="thumb ${cls}">${scene({id:Math.random().toString(36).slice(2,6)})}</div>`;
function dataBlock(render,{rows=5,emptyText='Нет данных за выбранный период',emptyAct='Сбросить фильтры',emptyIcon='search'}={}){
  if(S.ds==='loading') return `<div class="col" style="padding:16px">${Array.from({length:rows},()=>`<div class="skeleton" style="height:28px"></div>`).join('')}</div>`;
  if(S.ds==='empty') return `<div class="empty">${ic(emptyIcon,'ic-32')}<div class="h-sm" style="color:var(--one-fg)">${emptyText}</div><button class="btn btn-outline" data-act="ds-reset">${emptyAct}</button></div>`;
  if(S.ds==='error') return `<div class="empty">${ic('alert','ic-32')}<div class="h-sm" style="color:var(--one-fg)">Сервер LPR не ответил за 10 с</div><div class="cap">Проверьте соединение с сервером Интеллект X «SRV-LPR-01».</div><button class="btn btn-outline" data-act="ds-reset">${ic('sync')}Повторить</button></div>`;
  return render();
}
function toast(msg,kind=''){const t=document.createElement('div');t.className='toast '+kind;t.innerHTML=`${kind==='alarm'?ic('alert','t-danger'):ic('check','t-success')}<div>${msg}</div>`;$('#toasts').append(t);setTimeout(()=>t.remove(),5200)}
const fmtAgo=ms=>{const s=Math.max(0,Math.floor(ms/1000));return `${Math.floor(s/60)}:${pad(s%60)}`};

/* ================= SCREENS ================= */
const TITLES={kpp:'КПП / Проезды',alerts:'Срабатывания',territory:'Территория и парковки',journal:'Журнал проездов',inv:'Расследования',reports:'Отчёты',violations:'Нарушения на территории',lists:'Списки контроля',channels:'Каналы и качество распознавания'};

/* ---------- Э1 КПП ---------- */
const LANES=['k1in','k1out','k2'];
const activePassage=()=>S.kpp.pending.find(p=>p.point===S.kpp.lane);
const effectivePlate=p=>p.corrected||p.plate;
const passage=id=>PASSAGES.find(p=>p.id===id);
const actor=()=>({gate:'Сидоров А. В.',security:'Иванова М. В.',analyst:'Орлов Д. К.',admin:'Соколова Т. Н.'}[S.role]);
const audit=(action,id,detail={})=>S.audit.push({action,id,...detail,actor:actor(),at:NOW()});
const maySeeHidden=()=>S.role==='security';
const canEditLists=()=>['security','admin'].includes(S.role);
function countryOf(pl){return pl?.match(/^([A-Z]{2}) /)?.[1]||'RU'}
function plateKey(value,country=countryOf(value)){
  const body=(value||'').trim().replace(/^(RU|BY|KZ)\s+/i,'');
  return country==='RU'?norm(body):country+' '+body.toUpperCase().replace(/[^A-Z0-9?*]/g,'');
}
function validPlate(value,country,patterns=false){
  const key=plateKey(value,country);
  if(patterns&&/[?*]/.test(key)) return /[0-9A-ZА-Я]/.test(key.replace(/^(KZ|BY) /,''))&&/^[0-9A-ZА-Я?* ]+$/.test(key);
  return {RU:/^(?:[АВЕКМНОРСТУХ]\d{3}[АВЕКМНОРСТУХ]{2}\d{2,3}|\d{4}[АВЕКМНОРСТУХ]{2}\d{2,3})$/,KZ:/^KZ \d{3}[A-Z]{2,3}\d{2}$/,BY:/^BY \d{4}[A-Z]{2}\d$/}[country]?.test(key);
}
function fieldError(id,message){
  const f=$('#'+id);f.setAttribute('aria-invalid','true');f.focus();
  let error=f.parentElement.querySelector('.field-error');
  if(!error){error=document.createElement('span');error.className='helper field-error';error.setAttribute('data-error','');f.after(error)}
  error.textContent=message;
}
function signal(){
  if(!S.kpp.sound||!window.AudioContext) return;
  const audio=new AudioContext(),tone=audio.createOscillator(),gain=audio.createGain();
  tone.frequency.value=650;gain.gain.value=.08;tone.connect(gain);gain.connect(audio.destination);
  audio.resume().then(()=>{tone.start();tone.stop(audio.currentTime+.15)}).catch(()=>audio.close());
  tone.onended=()=>audio.close();
}
function crop(p){
  return `<div class="plate-crop">${p&&(p.framePlate||p.plate)?`<span class="cap muted">Вырезка ГРЗ · имитация</span>${plate(p.framePlate||p.raw||p.plate,{static:1,lg:1})}`:'Вырезка недоступна'}</div>`;
}
function symbolReadout(p){
  if(!p.characterConfidence||!p.raw)return '';
  return `<span class="mono" aria-label="Уверенность по символам">${[...p.raw].map((c,i)=>p.characterConfidence[i]<85?`<mark title="${p.characterConfidence[i]} %">${esc(c)}</mark>`:esc(c)).join('')}</span>`;
}
function barrierStatus(lane){
  const b=S.kpp.barriers[lane];
  const positions={open:'Открыт',closed:'Закрыт',unknown:'Положение неизвестно'};
  const results={sent:'Команда отправлена',confirmed:'Открытие подтверждено',failed:'Подтверждение не получено',none:'Команда не отправлена'};
  return `<strong>Шлагбаум · ${positions[b?.position||'unknown']}</strong><span>${results[b?.result||'none']} · имитация</span>`;
}
function sendBarrier(p){
  p.command=p.decision==='allow'?'sent':'none';
  const position=S.kpp.barriers[p.point]?.position||'unknown';
  const b={id:p.id,result:p.command,position:p.command==='sent'?'unknown':position};
  S.kpp.barriers[p.point]=b;
  if(p.command==='sent') setTimeout(()=>{
    p.command=b.result=p.failCommand?'failed':'confirmed';
    b.position=p.failCommand?'unknown':'open';
    if(!p.failCommand){
      p.barrierAt=NOW();
      setTimeout(()=>{
        const live=S.kpp.barriers[p.point];
        if(live.position!=='open'||live.id!==p.id&&live.result!=='none')return;
        live.position='closed';
        if(S.route==='kpp'&&S.kpp.lane===p.point)$('#barrier-status').innerHTML=barrierStatus(p.point);
      },5000);
    }
    audit('Результат команды',p.id,{result:b.result});
    if(S.route==='kpp'&&S.kpp.lane===p.point){
      $('#barrier-status').innerHTML=barrierStatus(p.point);
      const time=$('[data-open-time="'+p.id+'"]');if(time&&p.barrierAt)time.textContent=' · открытие '+hms(p.barrierAt);
    }
  },650);
}
S.kpp.lastBy.k1in=S.kpp.last;
S.kpp.barriers.k1in={result:'confirmed',position:'open'};

function vKpp(){
  const K=S.kpp,cur=activePassage(),last=K.lastBy[K.lane], c=cur||last;
  const feed=PASSAGES.filter(p=>p.point===K.lane&&(!K.manual||p.decision==='operator'||p.src==='operator')).slice(0,12);
  return `<div class="page-h wrap"><select class="field compact" id="k-lane" aria-label="Полоса">${LANES.map(l=>`<option value="${l}" ${K.lane===l?'selected':''}>${esc(PBY[l].name)}</option>`).join('')}</select><span class="sp"></span><span class="cap muted">F2 пропустить · F4 отказать · F6 исправить ГРЗ · F8 гостевой пропуск</span></div>
  ${S.offline?`<div class="card attn offline-banner"><strong>Автономный режим</strong><span>Копия разрешающих списков от ${hms(new Date(K.syncAt))} · возраст <span data-t0="${K.syncAt}" class="age">${fmtAgo(Date.now()-K.syncAt)}</span> · в буфере ${S.buffer}</span><span>Центральная проверка, оформление гостевых пропусков и досылка проездов ожидают связи.</span></div>`:K.synced?`<p class="cap muted">Связь восстановлена · передано проездов: ${K.synced}</p>`:''}
  <div class="kpp"><div class="col kpp-work">
      <section class="card ${cur?'attn':''}"><div class="card-h"><h2>Ожидает решения оператора</h2><span class="sp"></span>${cur?`<span class="timer" data-wait data-t0="${+cur.ts}">${fmtAgo(Date.now()-cur.ts)}</span>`:''}</div>
        ${cur?`<div class="card-b grid2"><div>${thumb('lg')}<div class="cap muted">Кадр того же проезда · имитация</div></div><div class="col">${crop(cur)}<div class="row wrap">${plate(effectivePlate(cur),{lg:1,conf:cur.conf,static:1})}${statusBadges(cur,true)}</div><span class="cap muted">${esc(cur.make)} ${esc(cur.model)} · ${cur.plate?'Уверенность '+cur.conf+' %':'ГРЗ не прочитан'} ${symbolReadout(cur)}</span>${cur.corrected?`<strong>Рекомендация: ${{allow:'пропустить',deny:'отказать',operator:'решение оператора'}[cur.recommendation]}</strong><span class="cap muted">Исходный ГРЗ: ${esc(cur.raw||'не прочитан')} · ${esc(cur.correctedBy)} · ${hms(cur.correctedAt)}</span>`:''}<button class="btn btn-outline" data-act="fix" data-id="${cur.id}">${cur.plate?'Исправить ГРЗ':'Ввести ГРЗ'} <span class="hk">F6</span></button></div></div>
        <div class="card-b col"><div class="row wrap">${REASONS_OPEN.slice(0,4).map((reason,i)=>`<button class="btn ${K.quick?.index===i&&K.quick.id===cur.id?'btn-primary':'btn-outline'}" data-act="quick-pass" data-id="${cur.id}" data-i="${i}" ${cur.recommendation==='deny'?'disabled':''}>${i+1} · Пропустить · ${esc(reason)}</button>`).join('')}</div>
        ${K.quick?.id===cur.id?'<span class="cap">Enter — подтвердить выбранную причину</span>':''}
        <div class="row wrap"><button class="btn btn-outline" data-act="decide" data-d="allow" ${cur.recommendation==='deny'?'disabled':''}>Другая причина…</button><button class="btn btn-red" data-act="decide" data-d="deny">Отказать… <span class="hk">F4</span></button><button class="btn btn-outline" data-act="guest" ${S.offline||cur.recommendation==='deny'?'disabled':''}>Гостевой пропуск <span class="hk">F8</span></button></div></div>`:'<div class="empty">На этой полосе никто не ожидает решения</div>'}</section>
      <section class="card"><div class="card-b row wrap" id="barrier-status">${barrierStatus(K.lane)}</div></section>
      ${last?`<section class="card"><div class="card-b row wrap"><strong>Последний проезд</strong>${plate(effectivePlate(last),{conf:last.conf})}${decisionBadge(last)}<span class="cap muted">${hms(last.ts)}</span><span class="sp"></span><button class="btn btn-outline" data-act="fix" data-id="${last.id}">Исправить ГРЗ</button></div></section>`:''}</div>
    <div class="cams"><div class="cam">${scene({id:'m',bbox:c?{c:'var(--one-accent)',t:esc(effectivePlate(c)||'????')}:null})}<span class="cam-l">${esc(PBY[K.lane].short)} · камера ГРЗ · имитация</span></div>
    <div class="cam">${scene({id:'o',car:false})}<span class="cam-l">Обзорная</span></div><div class="cam">${scene({id:'x'})}<span class="cam-l">Смежная полоса</span></div></div></div>
  <section class="card lane-queue" aria-label="Очередь по полосам"><div class="card-h wrap"><h2>Очередь по полосам</h2><span class="sp"></span><label class="choice"><input class="check" type="checkbox" id="k-sound" ${K.sound?'checked':''}> Звук</label><label class="row cap">Ожидание, с <input class="field compact" type="number" id="k-wait" min="5" max="600" value="${K.wait}"></label></div>
  <div class="card-b grid3">${LANES.map(l=>{
    const ps=K.pending.filter(p=>p.point===l);
    return `<div class="lane ${l===K.lane?'selected':''}"><button class="btn btn-outline" data-act="lane" data-id="${l}" aria-pressed="${l===K.lane}">${esc(PBY[l].short)} · ${ps.length}</button><div class="lane-passages">${ps.map((p,i)=>`<div class="row wrap ${p.id===K.newId?'new':''}">${thumb('sm')}${plate(effectivePlate(p),{static:1})}<span class="timer" data-wait data-t0="${+p.ts}">${fmtAgo(Date.now()-p.ts)}</span><span class="cap muted">${i===0?'Первый':i+1+'-й'}</span></div>`).join('')||'<span class="cap muted">Свободно</span>'}</div></div>`;
  }).join('')}</div></section>
  <section class="card"><div class="card-h wrap"><h2>Лента распознаваний</h2><span class="sp"></span><label class="choice"><input class="check" type="checkbox" id="k-manual" ${K.manual?'checked':''}> Требовали решения оператора</label><a class="link" href="#journal">Журнал</a></div>
  ${dataBlock(()=>feed.length?feed.map(p=>`<button class="feed-row" data-act="vehicle" data-id="${p.id}">${thumb('sm')}<span class="col grow"><span class="row wrap">${plate(effectivePlate(p),{conf:p.conf,static:1})}${statusBadges(p,true)}${decisionBadge(p)}</span><span class="cap muted">${esc(p.make)} ${esc(p.model)} · ${hms(p.ts)}<span data-open-time="${p.id}">${p.barrierAt?' · открытие '+hms(p.barrierAt):''}</span></span></span></button>`).join(''):'<div class="empty">Проездов по фильтру нет</div>')}</section>`;
}

/* ---------- Э2 Срабатывания ---------- */
const isOpen=a=>['new','in_progress','transferred'].includes(a.status);
const visibleAlerts=()=>S.alerts.filter(a=>maySeeHidden()||S.role==='gate'&&!LBY[a.list].hidden&&LANES.includes(a.point));
const listMacros=a=>LBY[a.list].actions.split(',').map(s=>s.trim()).filter(s=>s&&s!=='—');
const ALERT_STATES={new:'Новое',in_progress:'В работе',transferred:'Передано',confirmed:'Подтверждено',rejected:'Отклонено'};
function alertPanel(){
  const allowed=visibleAlerts().filter(a=>S.route!=='kpp'||!LBY[a.list].hidden);
  $('#nav-alerts').textContent=allowed.filter(isOpen).length;
  const priority=allowed.filter(a=>['new','transferred'].includes(a.status)&&LBY[a.list].prio>=80).sort((a,b)=>LBY[b.list].prio-LBY[a.list].prio||a.t0-b.t0);
  const el=$('#alert-banner');
  const degraded=S.role==='admin'?CHANNELS.find(c=>c.q==='r'):null;
  el.hidden=!priority.length&&!degraded;
  el.innerHTML=degraded?`<div class="row wrap"><strong>Деградация распознавания · ${esc(degraded.name)}</strong><span class="sp"></span><button class="btn btn-outline" data-act="quality-link" data-id="${degraded.id}">Сравнить с базой</button></div>`:priority.length?`<div class="row wrap"><strong>Приоритетные срабатывания · ${priority.length}</strong><span class="sp"></span><button class="btn btn-outline" data-act="alert-open" data-id="${priority[0].id}">Открыть очередь</button></div>`:'';
}
function alertFor(p,id,source='Распознавание'){
  const pl=effectivePlate(p),e=findListMatch(pl,id),now=Date.now();
  const prior=S.alerts.find(a=>isOpen(a)&&a.plate===pl&&a.list===id&&now-(a.lastAt||a.t0)<600000);
  if(prior&&source==='Распознавание'){prior.rep++;prior.lastAt=now;(prior.passages??=[]).push(p.id);return}
  S.alerts.push({id:'A'+p.id+'-'+id+'-'+S.alerts.length,plate:pl,raw:p.raw||pl,list:id,match:'точное',point:p.point,t0:now,rep:1,rec:[p.make,p.model,p.conf],exp:[e?.make||'—',e?.model||'—'],status:'new',passages:[p.id],source});
  if((!LBY[id].hidden||maySeeHidden()&&S.route!=='kpp')&&LBY[id].prio>=80)signal();
}
function diffPlates(left,right){
  left=String(left||'');right=String(right||'');
  const dp=Array.from({length:left.length+1},(_,i)=>Array.from({length:right.length+1},(_,j)=>i*j?0:i+j));
  for(let i=1;i<=left.length;i++)for(let j=1;j<=right.length;j++)dp[i][j]=Math.min(dp[i-1][j]+1,dp[i][j-1]+1,dp[i-1][j-1]+(left[i-1]===right[j-1]?0:1));
  let i=left.length,j=right.length,a='',b='';
  const mark=x=>'<mark>'+esc(x||'·')+'</mark>';
  while(i||j){
    const l=left[i-1],r=right[j-1];
    if(i&&j&&dp[i][j]===dp[i-1][j-1]+(l===r?0:1)){a=(l===r?esc(l):mark(l))+a;b=(l===r?esc(r):mark(r))+b;i--;j--}
    else if(i&&dp[i][j]===dp[i-1][j]+1){a=mark(l)+a;b=mark('')+b;i--}
    else {a=mark('')+a;b=mark(r)+b;j--}
  }
  return [a,b];
}
function selectedAlert(){return visibleAlerts().find(a=>a.id===S.alertSel)}
function alertRecord(a,operation,detail=''){
  (a.history??=[]).push({operation,detail,actor:actor(),at:NOW()});audit(operation,a.id,{detail});
}
function finishAlert(a,status,reason=''){
  if(!a||!isOpen(a))return;
  a.comment=a.draft||'';a.rejectReason=reason;a.status=status;a.undoUntil=Date.now()+10000;
  if(status==='confirmed'){
    const remaining=listMacros(a).filter(m=>!a.executed?.includes(m));
    if(remaining.length){
      a.macroResult=a.macroFail?'Ошибка выполнения':'Команды выполнены (имитация)';
      if(!a.macroFail)a.executed=[...a.executed||[],...remaining];
      alertRecord(a,a.macroResult,remaining.join(', '));
    }
  }
  alertRecord(a,ALERT_STATES[status],[reason,a.comment].filter(Boolean).join(' · '));
  S.aTab='done';rerender();
}
function vAlerts(){
  const done=S.aTab==='done';
  const open=visibleAlerts().filter(a=>done!==isOpen(a)&&(!S.alertSite||siteOf(a.point)===S.alertSite)).sort((a,b)=>LBY[b.list].prio-LBY[a.list].prio||a.t0-b.t0);
  const a=open.find(x=>x.id===S.alertSel)||open[0];S.alertSel=a?.id||null;
  const parts=a?diffPlates(a.raw,a.plate):[], e=a&&findListMatch(a.plate,a.list);
  const hist=a?PASSAGES.filter(p=>effectivePlate(p)===a.plate).slice(0,5):[];
  return `<div class="page-h wrap"><button class="btn btn-outline" data-act="alert-tab" data-id="open" aria-pressed="${!done}">В очереди</button><button class="btn btn-outline" data-act="alert-tab" data-id="done" aria-pressed="${done}">Обработанные</button>${S.alertSite?`<button class="chip" data-act="alert-clear">Объект: ${esc(SITES[S.alertSite])} ×</button>`:''}</div>
  <div class="alerts"><section class="card"><div class="card-h"><h2>${done?'Обработанные':'Очередь срабатываний'}</h2><span class="badge badge-neutral">${open.length}</span></div>
  ${dataBlock(()=>open.map(x=>`<button class="q-item" data-act="asel" data-id="${x.id}" aria-selected="${x===a}"><span class="row wrap">${plate(x.plate,{static:1})}${x.rep>1?'×'+x.rep:''}</span><span class="timer" data-t0="${x.t0}">${fmtAgo(Date.now()-x.t0)}</span><span class="row wrap">${listBadge(x.list)}${LBY[x.list].hidden?'<span class="badge badge-neutral">Скрытое</span>':''}</span><span class="cap">${ALERT_STATES[x.status]}</span><span class="cap">${esc(PBY[x.point].short)}</span></button>`).join('')||'<div class="empty">Срабатываний в этой вкладке нет</div>')}</section>
  ${a?`<section class="card alarm"><div class="card-h wrap"><h2>Сверка · ${esc(LBY[a.list].name)}</h2><span class="badge badge-warning">${ALERT_STATES[a.status]}</span></div>
  <div class="card-b col"><div class="grid2"><div>${thumb('lg')}<span class="cap muted">Кадр проезда · имитация</span></div>${crop({plate:a.raw,raw:a.raw})}</div>
  <div class="cmp"><div></div><strong>Распознано</strong><strong>Запись списка</strong><span>ГРЗ</span><strong class="mono">${parts[0]}</strong><strong class="mono">${parts[1]}</strong><span>ТС</span><span>${esc(a.rec.slice(0,2).join(' '))} · ${a.rec[2]} %</span><span>${esc(a.exp.join(' '))}</span></div>
  <span>${esc(a.match)} · ${esc(e?.reason||'Основание недоступно')}</span>
  ${a.rec.slice(0,2).join(' ')!==a.exp.join(' ')?'<span class="badge badge-warning">Возможная подмена ГРЗ</span>':''}
  <strong>Ответственный: ${esc(a.assignee||a.esc||'Дежурный СБ')}</strong>
  ${a.status==='new'?`<span class="cap" data-escalation="${a.t0}">До передачи ${fmtAgo(a.t0+ESC_AFTER-Date.now())}</span>`:''}
  <span class="cap muted">${esc(a.source||'Распознавание')} · проездов ${a.rep} ${esc(a.passages?.join(', ')||'')}</span>
  <span class="cap">${a.macroResult?'Результат макросов · '+esc(a.macroResult):'При подтверждении · '+esc(LBY[a.list].actions)+' (имитация)'}</span>
  ${!done&&maySeeHidden()&&listMacros(a).length?`<details><summary>Отдельные действия списка</summary><div class="row wrap">${listMacros(a).map((m,i)=>`<button class="btn btn-outline" data-act="alert-macro" data-i="${i}" ${a.executed?.includes(m)?'disabled':''}>${esc(m)}</button>`).join('')}</div></details>`:''}
  ${a.history?.length?`<details><summary>История действий</summary>${a.history.map(h=>`<div class="cap">${hms(h.at)} · ${esc(h.actor)} · ${esc(h.operation)} ${esc(h.detail)}</div>`).join('')}</details>`:''}
  ${done?`<span>${esc(a.comment||'')} ${esc(a.rejectReason||'')}</span><div class="row wrap">${a.undoUntil>Date.now()&&!a.macroResult?'<button class="btn btn-outline" data-act="aundo">Отменить реакцию</button>':''}<button class="btn btn-outline" data-act="areopen">Вернуть в работу…</button></div>`:`<label class="label" for="a-com">Комментарий</label><textarea class="field" id="a-com" rows="2">${esc(a.draft||'')}</textarea><div class="row wrap">
  ${['new','transferred'].includes(a.status)?'<button class="btn btn-outline" data-act="atake">Взять в работу</button>':''}<button class="btn btn-primary" data-act="aconfirm">Подтвердить</button><button class="btn btn-outline" data-act="areject">Отклонить…</button><button class="btn btn-outline" data-act="atransfer">Передать начальнику СБ</button></div>`}
  <div class="row wrap"><button class="btn btn-outline" data-act="video" data-p="${esc(a.plate)}">Видео</button><button class="btn btn-outline" data-act="route" data-p="${esc(a.plate)}">Маршрут</button></div></div></section>
  <section class="card c3"><div class="card-h"><h2>Последние проезды</h2></div><div class="card-b col">${miniMap(hist)}${hist.map(p=>`<button class="btn btn-outline" data-act="vehicle" data-id="${p.id}">${esc(PBY[p.point].short)} · ${hms(p.ts)}</button>`).join('')}</div></section>`:''}</div>`;
}
function mapBase(){return `<rect width="600" height="420" fill="var(--one-surface-muted)"/>
  <g stroke="var(--one-surface-subtle)" stroke-width="14" fill="none" stroke-linecap="round"><path d="M0 70 L600 40"/><path d="M90 0 L140 420"/><path d="M0 300 L600 330"/><path d="M330 40 L330 420"/><path d="M140 160 L600 140"/></g>
  <g fill="var(--one-surface)" stroke="var(--one-table-row-divider)"><rect x="180" y="190" width="110" height="70" rx="4"/><rect x="360" y="170" width="120" height="110" rx="4"/><rect x="380" y="70" width="100" height="45" rx="4"/><rect x="200" y="350" width="100" height="50" rx="4"/></g>`}
function miniMap(hist){
  const pts=hist.slice().reverse().map(p=>PBY[p.point]);
  return `<div class="map"><svg viewBox="0 0 600 420" role="img" aria-label="Карта последних проездов">${mapBase()}
   ${pts.length>1?`<polyline points="${pts.map(p=>p.x+','+p.y).join(' ')}" fill="none" stroke="var(--one-danger-icon)" stroke-width="3" stroke-dasharray="8 6"/>`:''}
   ${POINTS.map(p=>`<circle cx="${p.x}" cy="${p.y}" r="6" fill="var(--one-surface)" stroke="var(--one-fg-subtle)" stroke-width="2"/>`).join('')}
   ${pts.map((p,i)=>`<g><circle cx="${p.x}" cy="${p.y}" r="13" fill="var(--one-danger-icon)" stroke="var(--one-surface)" stroke-width="2"/><text x="${p.x}" y="${p.y+4}" text-anchor="middle" font-size="12" font-weight="600" fill="var(--one-accent-on)">${pts.length-i}</text></g>`).join('')}
  </svg></div>`;
}

/* ---------- Э3 Журнал ---------- */
const SITES={north:'Завод «Север»',south:'Логистический центр «Юг»'};
const siteOf=point=>['k2','s5','tr'].includes(point)?'south':'north';
const isoDate=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
const dateField=d=>isoDate(d)+'T'+hm(d);
const JOURNAL_COLUMNS=[['time','Время'],['plate','ГРЗ'],['point','Точка'],['dir','Направление'],['vehicle','ТС'],['speed','км/ч'],['conf','Уверенность'],['lists','Списки'],['decision','Решение']];
const rowValue=(p,k)=>({time:+p.ts,plate:effectivePlate(p),point:PBY[p.point].short,dir:p.dir,vehicle:p.make+' '+p.model,speed:p.speed,conf:p.conf,lists:p.lists.filter(id=>!LBY[id].hidden||maySeeHidden()).map(id=>LBY[id].name).join(', '),decision:p.decision}[k]);
const periodStart={hour:3600000,day:86400000,week:604800000,month:2592000000};
S.j={...S.j,period:'day',sort:'time',direction:-1,columns:JOURNAL_COLUMNS.map(x=>x[0]),selected:new Set(),site:'',preview:null};
function matchesJournal(p,J){
  if(J.site&&siteOf(p.point)!==J.site||J.point&&p.point!==J.point||J.onlyIds&&!J.onlyIds.includes(p.id))return false;
  if(J.period==='custom'&&(!J.from||!J.to||p.ts<new Date(J.from)||p.ts>new Date(J.to)))return false;
  if(periodStart[J.period]&&+p.ts<Date.now()-periodStart[J.period])return false;
  if(J.q&&!plateMatch(J.q,effectivePlate(p),J.fuzzy))return false;
  const c=J.chips;
  return !(c.low&&!(p.plate&&p.conf<85)||c.noplate&&effectivePlate(p)||c.lists&&!p.lists.some(id=>!LBY[id].hidden||maySeeHidden())||c.manual&&p.src!=='operator'||c.entry&&p.dir!=='въезд');
}
function jFilter(){
  const J=S.j;
  return PASSAGES.filter(p=>matchesJournal(p,J)).sort((a,b)=>{
    const x=rowValue(a,J.sort),y=rowValue(b,J.sort);
    return J.direction*(typeof x==='number'&&typeof y==='number'?x-y:String(x??'').localeCompare(String(y??''),'ru',{numeric:true}));
  });
}
function journalChanged(full=false){
  S.j.page=0;S.j.selected.clear();S.j.preview=null;
  if(full)rerender();else $('#j-res').innerHTML=jResults();
}
function notifySearches(p){
  S.searches.filter(s=>s.enabled&&matchesJournal(p,s.query)).forEach(s=>{s.hits.unshift(p.id);toast(`Мои поиски · ${esc(s.name)} · новое совпадение`)});
}
function searchPanel(){
  return `<section class="card"><div class="card-h"><h2>Мои поиски · этап 3</h2></div><div class="card-b col">${S.searches.map(s=>`<div class="search-item"><div class="row wrap"><button class="btn btn-outline" data-act="search-apply" data-id="${s.id}">${esc(s.name)}</button><button class="btn btn-outline" data-act="search-toggle" data-id="${s.id}" aria-pressed="${s.enabled}">Подписка ${s.enabled?'вкл.':'выкл.'}</button><button class="btn btn-outline" data-act="search-delete" data-id="${s.id}">Удалить</button></div><span class="cap muted">Доставка: в прототипе · Совпадений: ${s.hits.length}</span>${s.hits.slice(0,6).map(id=>`<button class="btn btn-subtle" data-act="vehicle" data-id="${id}">${esc(effectivePlate(passage(id))||'Без ГРЗ')} · ${hms(passage(id).ts)}</button>`).join('')}</div>`).join('')||'<span>Сохранённых запросов пока нет</span>'}</div></section>`;
}
function vJournal(){
  const J=S.j;
  return `<section class="card"><div class="toolbar">
    <div class="search-big">${ic('search')}<input class="field" id="j-q" value="${esc(J.q)}" placeholder="Например, А*77" aria-label="ГРЗ или маска"></div>
    <label class="choice"><input type="checkbox" class="check" id="j-fz" ${J.fuzzy?'checked':''}> Нечёткий ±1</label>
    <select class="field compact" id="j-period" aria-label="Период">${[['hour','Последний час'],['day','Последние 24 ч'],['week','7 дней'],['month','30 дней'],['all','Всё время'],['custom','Период…']].map(([k,v])=>`<option value="${k}" ${J.period===k?'selected':''}>${v}</option>`).join('')}</select>
    <select class="field compact" id="j-pt" aria-label="Точка"><option value="">Все точки</option>${POINTS.map(p=>`<option value="${p.id}" ${J.point===p.id?'selected':''}>${esc(p.name)}</option>`).join('')}</select>
    <div class="seg" data-kit-seg id="j-view"><button class="btn" value="table" aria-pressed="${J.view==='table'}">Таблица</button><button class="btn" value="tiles" aria-pressed="${J.view==='tiles'}">Плитки</button></div>
    <button class="btn btn-outline" data-act="savesearch">Сохранить поиск</button><button class="btn btn-outline" data-act="searches">Мои поиски</button>
    <button class="btn btn-outline" data-kit-menu="#journal-export">Экспорт</button><div class="menu" id="journal-export" role="menu" hidden>${['CSV','XLSX','PDF'].map(f=>`<button class="menu-item" role="menuitem" data-act="export" data-format="${f}">${f}</button>`).join('')}</div></div>
    <div class="card-b col"><div class="cap muted">Маски: ? — один символ, * — любое число символов. Пример: А?23*77.</div>
    ${J.period==='custom'?`<form id="j-range" class="row wrap"><label>С <input class="field compact" type="datetime-local" id="j-from" required value="${esc(J.from||dateField(new Date(Date.now()-86400000)))}"></label><label>По <input class="field compact" type="datetime-local" id="j-to" required value="${esc(J.to||dateField(NOW()))}"></label><button class="btn btn-outline">Применить</button><span class="cap">${esc(Intl.DateTimeFormat().resolvedOptions().timeZone)}</span></form>`:''}
    <div class="row wrap">${[['low','Уверенность < 85 %'],['noplate','Без ГРЗ'],['lists','В списках'],['manual','Решение оператора'],['entry','Только въезд']].map(([k,v])=>`<button class="chip" data-act="chip" data-k="${k}" aria-pressed="${!!J.chips[k]}">${esc(v)}</button>`).join('')}
    ${J.context?`<button class="chip" data-act="jreset">${esc(J.context)} ×</button>`:''}
    <label class="choice"><input class="check" type="checkbox" id="j-grp" ${J.group?'checked':''}> Группировать по ТС</label>
    <button class="btn btn-subtle" data-act="jreset">Сбросить фильтры</button><button class="btn btn-outline" data-act="journal-columns">Колонки</button><button class="btn btn-outline" data-act="verify-start">Проверить сомнительные</button></div></div>
    <div id="j-res">${jResults()}</div></section>${J.showSearches?searchPanel():''}`;
}
function journalCell(p,k){
  if(k==='time')return dmy(p.ts)+' '+hms(p.ts);
  if(k==='plate'){
    const pl=effectivePlate(p),J=S.j;
    const hint=J.q&&/[?*]/.test(J.q)?'<span class="cap muted">совпало с маской</span>':J.q&&J.fuzzy&&pl&&!norm(pl).includes(norm(J.q))?`<span class="mono">${diffPlates(norm(J.q),norm(pl))[1]}</span>`:'';
    return `<div class="row wrap">${plate(pl,{static:1,conf:p.conf})}${hint}</div>`;
  }
  if(k==='lists')return statusBadges(p);
  if(k==='decision')return decisionBadge(p);
  return esc(rowValue(p,k)??'—')+(k==='conf'?' %':'');
}
function jResults(){
  return dataBlock(()=>{
    const all=jFilter(),J=S.j,cols=JOURNAL_COLUMNS.filter(([k])=>J.columns.includes(k));
    if(!all.length)return '<div class="empty">Проездов по запросу нет <button class="btn btn-outline" data-act="jreset">Сбросить фильтры</button></div>';
    const groups=new Map();
    all.forEach(p=>{
      const key=J.group&&effectivePlate(p)?p.country+' · '+effectivePlate(p):p.id;
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(p);
    });
    const per=J.view==='tiles'?24:15,items=[...groups.entries()],pages=Math.ceil(items.length/per);
    J.page=Math.min(J.page,pages-1);
    const rows=items.slice(J.page*per,J.page*per+per);
    const tr=p=>`<tr data-clickable data-act="journal-preview" data-id="${p.id}" tabindex="0" aria-selected="${J.preview===p.id}"><td><input type="checkbox" class="check" data-select-pass="${p.id}" aria-label="Выбрать проезд ${p.id}" ${J.selected.has(p.id)?'checked':''}></td><td>${crop(p)}</td>${cols.map(([k])=>`<td>${journalCell(p,k)}</td>`).join('')}</tr>`;
    const grouped=([key,ps])=>J.group?`<tr class="grp"><td colspan="${cols.length+2}">${key===ps[0].id?'Без ГРЗ':esc(key)} · ${ps.length} проезд(а)</td></tr>`:'';
    const list=J.view==='tiles'?`<div class="tiles">${rows.map(([key,ps])=>`<div>${J.group?`<div class="cap">${key===ps[0].id?'Без ГРЗ':esc(key)} · ${ps.length}</div>`:''}${ps.map(p=>`<button class="tile" data-act="journal-preview" data-id="${p.id}">${thumb()}<span class="tb">${plate(effectivePlate(p),{static:1})}${hms(p.ts)} · ${esc(PBY[p.point].short)}</span></button>`).join('')}</div>`).join('')}</div>`:`<div class="scroll-x"><table class="table journal-table"><thead><tr><th>Выбор</th><th>Вырезка</th>${cols.map(([k,v])=>`<th aria-sort="${J.sort===k?(J.direction===1?'ascending':'descending'):'none'}"><button class="btn btn-subtle" data-act="jsort" data-k="${k}">${v} ${J.sort===k?(J.direction===1?'↑':'↓'):''}</button></th>`).join('')}</tr></thead><tbody>${rows.map(g=>grouped(g)+g[1].map(tr).join('')).join('')}</tbody></table></div>`;
    const p=passage(J.preview);
    return `<div class="card-b row wrap"><span>Найдено ${all.length} · выбрано ${J.selected.size}</span>${J.selected.size?`<button class="btn btn-outline" data-act="export" data-selected="true">Экспорт выбранных</button>${S.role==='analyst'?'<button class="btn btn-outline" data-act="tocase">В дело</button>':''}${canEditLists()?'<button class="btn btn-outline" data-act="journal-addlist">В список</button>':''}<button class="btn btn-subtle" data-act="journal-clear">Очистить выбор</button>`:''}</div>
    <div class="journal-layout ${p?'has-preview':''}"><div>${list}</div>${p?`<aside class="card journal-preview"><div class="card-h"><h2>Предпросмотр</h2></div><div class="card-b col">${thumb('lg')}${crop(p)}<span>${dmy(p.ts)} ${hms(p.ts)} · ${esc(PBY[p.point].short)}</span><button class="btn btn-outline" data-act="vehicle" data-id="${p.id}">${effectivePlate(p)?'Карточка ТС и архив':'Открыть архив'}</button><button class="btn btn-subtle" data-act="preview-close">Закрыть</button></div></aside>`:''}</div>
    <div class="pager"><span class="cap muted">${J.group?'Группы':'Проезды'} · ${J.page*per+1}–${Math.min(items.length,(J.page+1)*per)} из ${items.length}</span><span class="sp"></span><button class="btn btn-icon" data-act="pg" data-d="-1" aria-label="Предыдущая страница" ${J.page?'':'disabled'}>‹</button><span>${J.page+1} / ${pages}</span><button class="btn btn-icon" data-act="pg" data-d="1" aria-label="Следующая страница" ${J.page<pages-1?'':'disabled'}>›</button></div>`;
  },{rows:8});
}
const encoder=new TextEncoder();
const utf8=value=>encoder.encode(value);
const csvCell=value=>{
  const str=String(value??'');
  return '"'+(/^[=+@-]/.test(str)?"'":'')+str.replace(/"/g,'""')+'"';
};
function exportRows(rows){
  return [['ГРЗ','Страна','Время','Точка','Решение','Причина'],...rows.map(p=>[effectivePlate(p),p.country,p.ts.toISOString(),PBY[p.point].name,{allow:'Пропущен',deny:'Отказ',operator:'Ожидает решения',none:'—'}[p.decision],p.reason])];
}
function archiveZip(files){
  const local=[],central=[];
  let offset=0,centralSize=0;
  Object.entries(files).forEach(([name,data])=>{
    const filename=utf8(name),bytes=typeof data==='string'?utf8(data):data;
    let crc=0xffffffff;
    for(const byte of bytes){
      crc^=byte;
      for(let bit=0;bit<8;bit++)crc=(crc>>>1)^(-(crc&1)&0xedb88320);
    }
    const header=new Uint8Array(30),h=new DataView(header.buffer),entry=new Uint8Array(46),e=new DataView(entry.buffer);
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,2048,true);h.setUint16(12,33,true);
    h.setUint32(14,(crc^0xffffffff)>>>0,true);h.setUint32(18,bytes.length,true);h.setUint32(22,bytes.length,true);h.setUint16(26,filename.length,true);
    e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);entry.set(header.slice(4,30),6);e.setUint32(42,offset,true);
    local.push(header,filename,bytes);central.push(entry,filename);
    offset+=header.length+filename.length+bytes.length;centralSize+=entry.length+filename.length;
  });
  const ends=new Uint8Array(22),end=new DataView(ends.buffer),count=Object.keys(files).length;
  end.setUint32(0,0x06054b50,true);end.setUint16(8,count,true);end.setUint16(10,count,true);
  end.setUint32(12,centralSize,true);end.setUint32(16,offset,true);
  return joinBytes([...local,...central,ends]);
}
function joinBytes(parts){
  const out=new Uint8Array(parts.reduce((size,part)=>size+part.length,0));
  let offset=0;
  parts.forEach(part=>{out.set(part,offset);offset+=part.length});return out;
}
function makeXlsx(rows){
  const rel='http://schemas.openxmlformats.org/package/2006/relationships',office='http://schemas.openxmlformats.org/officeDocument/2006/relationships',sheet='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const cells=rows.map((row,i)=>`<row r="${i+1}">${row.map((v,j)=>`<c r="${String.fromCharCode(65+j)}${i+1}" t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`).join('')}</row>`).join('');
  return archiveZip({
    '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
    '_rels/.rels':`<Relationships xmlns="${rel}"><Relationship Id="rId1" Type="${office}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml':`<workbook xmlns="${sheet}" xmlns:r="${office}"><sheets><sheet name="Проезды" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels':`<Relationships xmlns="${rel}"><Relationship Id="rId1" Type="${office}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`,
    'xl/worksheets/sheet1.xml':`<worksheet xmlns="${sheet}"><sheetData>${cells}</sheetData></worksheet>`,
  });
}
function makePdf(title,rows){
  const canvas=document.createElement('canvas');canvas.width=1120;canvas.height=795;
  const ctx=canvas.getContext('2d'),parts=[utf8('%PDF-1.4\n')],offsets=[0],kids=[];
  let size=parts[0].length;
  function object(id,...content){
    offsets[id]=size;
    const bytes=joinBytes([utf8(id+' 0 obj\n'),...content.map(x=>typeof x==='string'?utf8(x):x),utf8('\nendobj\n')]);
    parts.push(bytes);size+=bytes.length;
  }
  for(let i=1;i<Math.max(2,rows.length);i+=25){
    ctx.fillStyle='#fff';ctx.fillRect(0,0,1120,795);ctx.fillStyle='#171923';ctx.font='bold 30px sans-serif';ctx.fillText(title,30,55);
    ctx.font='16px sans-serif';ctx.fillText('Демонстрационные данные · '+actor()+' · '+dmy(NOW())+' '+hm(NOW()),30,89);
    const left=[30,175,250,475,685,830], widths=[140,70,220,205,140,258];
    [rows[0],...rows.slice(i,i+25)].forEach((row,n)=>{
      const y=123+n*25;
      if(n%2===0){ctx.fillStyle='#edf0f5';ctx.fillRect(27,y-18,1060,25)}
      ctx.fillStyle='#171923';ctx.font=(n===0?'bold ':'')+'15px sans-serif';
      row.forEach((v,j)=>ctx.fillText(String(v??''),left[j],y,widths[j]));
    });
    const data=Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.9).split(',')[1]),c=>c.charCodeAt(0));
    const page=3+kids.length*3,image=page+1,content=page+2,ops='q 842 0 0 595 0 0 cm /Im0 Do Q';
    kids.push(page+' 0 R');
    object(page,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /Im0 ${image} 0 R >> >> /Contents ${content} 0 R >>`);
    object(image,`<< /Type /XObject /Subtype /Image /Width 1120 /Height 795 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${data.length} >>\nstream\n`,data,'\nendstream');
    object(content,`<< /Length ${ops.length} >>\nstream\n${ops}\nendstream`);
  }
  object(1,'<< /Type /Catalog /Pages 2 0 R >>');
  object(2,`<< /Type /Pages /Count ${kids.length} /Kids [${kids.join(' ')}] >>`);
  parts.push(utf8(`xref\n0 ${offsets.length}\n0000000000 65535 f \n${offsets.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${size}\n%%EOF\n`));
  return joinBytes(parts);
}
function exportJournal(rows,format='CSV'){
  const values=exportRows(rows);
  if(format==='XLSX')download('proezdy.xlsx',makeXlsx(values),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  else if(format==='PDF')download('proezdy.pdf',makePdf('Журнал проездов',values),'application/pdf');
  else download('proezdy.csv','\ufeff'+values.map(row=>row.map(csvCell).join(';')).join('\r\n'),'text/csv;charset=utf-8');
  audit('Экспорт проездов','journal',{count:rows.length,format});
}
function download(name,data,type){
  const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
async function evidencePackage(rows,basis){
  const values=exportRows(rows);
  const files={
    'extract.csv':'\ufeff'+values.map(row=>row.map(csvCell).join(';')).join('\r\n'),
    'report.pdf':makePdf('Материалы расследования',values),
    'details.json':JSON.stringify({author:actor(),at:NOW(),basis,kind:'Демо-материалы',archive:'Внешний архив в прототипе имитируется',passages:rows.map(p=>({id:p.id,ts:p.ts,point:p.point}))},null,2),
  };
  if(!crypto.subtle)throw Error('SHA-256 недоступен в этом браузере');
  const hash=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',typeof data==='string'?utf8(data):data)),b=>b.toString(16).padStart(2,'0')).join('');
  const manifest=Object.fromEntries(await Promise.all(Object.entries(files).map(async ([name,data])=>[name,await hash(data)])));
  files['manifest.sha256']=Object.entries(manifest).map(([name,value])=>value+'  '+name).join('\n')+'\n';
  return archiveZip(files);
}

/* ---------- Vehicle card (sheet) ---------- */
function openVehicle(pl,id){
  const selected=passage(id);
  const country=selected?.country||countryOf(pl);
  const key=pl?plateKey(pl,country):id;
  const ps=pl?PASSAGES.filter(p=>effectivePlate(p)===key&&p.country===country):[selected].filter(Boolean);
  if(!ps.length&&!pl)return;
  const p=selected||ps[0],index=ps.indexOf(p);
  const state=S.vehicle?.key===key?S.vehicle:{key,pins:S.vehicle?.pins||[]};
  S.vehicle={...state,key,pl,country,id:p?.id};
  const notes=S.notes[key]||[];
  openSheet(`<div class="sheet-h">${plate(pl,{lg:1,static:1})}<strong class="grow">${pl?'Карточка ТС':'Проезд без ГРЗ'}</strong><button class="btn btn-icon" data-act="sheet-close" aria-label="Закрыть">${ic('x')}</button></div>
   <div class="sheet-b">
   <div class="row wrap"><button class="btn btn-outline" data-act="vehicle-pin">${state.pins.some(x=>x.key===key)?'Открепить':'Закрепить'}</button>${state.pins.filter(x=>x.key!==key).map(x=>`<button class="btn btn-outline" data-act="vehicle-pin-open" data-key="${esc(x.key)}">${esc(x.pl||'Без ГРЗ')}</button>`).join('')}</div>
   ${p&&!p.archiveMissing?`<div class="player">${scene({id:'arch'})}<div class="bar"><span class="cap">Архив · имитация ${dmy(p.ts)} ${hms(p.ts)} · ${esc(PBY[p.point].short)}</span></div></div><div class="row wrap"><button class="btn btn-outline" data-act="archive-play">Воспроизвести демо</button><input id="archive-time" type="range" min="-10" max="20" value="0" aria-label="Время относительно проезда"><output id="archive-offset" class="cap">0 с</output></div>`:'<div class="empty">Архив недоступен</div>'}
   <div class="row wrap"><button class="btn btn-outline" data-act="vehicle" data-id="${ps[index+1]?.id||''}" ${ps[index+1]?'':'disabled'}>Предыдущий проезд</button><button class="btn btn-outline" data-act="vehicle" data-id="${ps[index-1]?.id||''}" ${ps[index-1]?'':'disabled'}>Следующий проезд</button></div>
   ${p?`<div class="row wrap">${decisionBadge(p)}${statusBadges(p,S.route==='kpp')}<span>${esc(p.make)} ${esc(p.model)}</span></div>`:''}
   ${pl?`<details><summary>История проездов · ${ps.length}</summary>${ps.map(x=>`<button class="btn btn-subtle" data-act="vehicle" data-id="${x.id}">${dmy(x.ts)} ${hms(x.ts)} · ${esc(PBY[x.point].short)}</button>`).join('')}</details>
   <details><summary>Визиты</summary>${buildVisits().filter(v=>v.key===country+'|'+key).map(v=>`<div class="cap">${hms(v.in.ts)} → ${v.out?hms(v.out.ts):'на территории'}</div>`).join('')||'<span class="cap">Визитов нет</span>'}</details>
   <div class="col"><label class="label" for="v-note">Заметка</label><textarea class="field" id="v-note" rows="2"></textarea><button class="btn btn-outline" data-act="vehicle-note">Сохранить заметку</button>
   ${notes.map(n=>`<div><div class="cap muted">${esc(n.actor)} · ${dmy(n.at)} ${hms(n.at)}</div><p>${esc(n.text)}</p></div>`).join('')}</div>`:''}
   <div class="row wrap">${pl&&S.role==='analyst'?`<button class="btn btn-primary" data-act="tocase" data-id="${p?.id||''}">В дело</button>`:''}
   ${pl&&canEditLists()?`<button class="btn btn-outline" data-act="addlist" data-p="${esc(pl)}">В список…</button>`:''}
   ${pl&&['analyst','security'].includes(S.role)?`<button class="btn btn-outline" data-act="evidence" data-id="${p?.id||''}">Доказательный пакет</button>`:''}
   ${pl?`<button class="btn btn-subtle" data-act="route" data-p="${esc(pl)}">Маршрут</button>`:''}</div></div>`,S.route==='journal');
}
function openSheet(html,docked=false){
  clearInterval(archiveTimer);archiveTimer=null;
  const s=$('#sheet');s.innerHTML=html;s.setAttribute('data-open','');s.toggleAttribute('data-docked',docked);
  $('#sheet-scrim').hidden=docked;document.body.classList.toggle('has-docked',docked);
  OnePsimKit.init(s);s.focus();
}
let archiveTimer;
function closeSheet(){
  clearInterval(archiveTimer);archiveTimer=null;
  $('#sheet').removeAttribute('data-open');$('#sheet').removeAttribute('data-docked');
  $('#sheet-scrim').hidden=true;document.body.classList.remove('has-docked');
}

/* ---------- Э4 Расследования ---------- */
const TOOLS={common:'Общие ГРЗ',poi:'Точка интереса',convoy:'Совместное движение',route:'Маршрут ТС',twins:'Двойники'};
const CASES=[{id:'2026-114',name:'Хищение со склада'},{id:'2026-118',name:'Проверка пропускного режима'}];
function initInv(){
  const elapsed=(days,h)=>{
    const d=NOW();d.setDate(d.getDate()-days);d.setHours(h,0,0,0);return dateField(d);
  };
  Object.assign(S.inv,{ran:false,purpose:'',basis:'text',caseId:'',target:'Х909УУ50',params:[
    {point:'s2',from:elapsed(9,22),to:elapsed(8,2)},
    {point:'s5',from:elapsed(8,23),to:elapsed(7,3)},
    {point:'k2',from:elapsed(6,0),to:elapsed(6,4)},
  ],from:elapsed(30,0),to:dateField(NOW()),radius:150,minutes:60,min:3,speed:150,results:[]});
}
initInv();
const invRange=(p,from,to)=>+p.ts>=+new Date(from)&&+p.ts<=+new Date(to);
const invKey=p=>p.country+'|'+effectivePlate(p);
function invDistance(a,b){
  const A=PBY[a],B=PBY[b];return Math.hypot(A.x-B.x,A.y-B.y)*10;
}
function invRows(I){
  const vehicles=new Map();
  const valid=PASSAGES.filter(p=>effectivePlate(p));
  const result=(ps,score,detail)=>({key:invKey(ps[0]),plate:effectivePlate(ps[0]),ps,score,detail});
  if(I.tool==='poi'||I.tool==='common'){
    const params=I.tool==='poi'?I.params.slice(0,1):I.params;
    for(const p of valid){
      const ids=params.map((q,i)=>invRange(p,q.from,q.to)&&(I.tool==='poi'?invDistance(p.point,q.point)<=I.radius:p.point===q.point)?i:-1).filter(i=>i>=0);
      if(!ids.length)continue;
      const key=invKey(p);if(!vehicles.has(key))vehicles.set(key,{ps:[],windows:new Set()});
      const v=vehicles.get(key);v.ps.push(p);ids.forEach(i=>v.windows.add(i));
    }
    return [...vehicles.values()].map(v=>result(v.ps,v.windows.size,I.tool==='common'?v.windows.size+' / '+params.length+' точек':v.ps.length+' проезд(а)')).sort((a,b)=>b.score-a.score||b.ps.length-a.ps.length);
  }
  for(const p of valid.filter(p=>invRange(p,I.from,I.to))){
    const key=invKey(p);if(!vehicles.has(key))vehicles.set(key,[]);
    vehicles.get(key).push(p);
  }
  const route=vehicles.get(countryOf(I.target)+'|'+plateKey(I.target))||[];
  if(I.tool==='route')return route.length?[result(route,route.length,route.length+' проезд(а)')]:[];
  if(I.tool==='convoy'){
    const results=[];
    for(const [key,ps] of vehicles){
      if(route.some(p=>invKey(p)===key))continue;
      const matched=ps.filter(p=>route.some(q=>p.point===q.point&&Math.abs(q.ts-p.ts)<=I.minutes*1000));
      if(matched.length>=I.min)results.push(result(matched,matched.length,matched.length+' совпадения'));
    }
    return results.sort((a,b)=>b.score-a.score);
  }
  const results=[];
  for(const ps of vehicles.values()){
    const ordered=ps.slice().sort((a,b)=>a.ts-b.ts);
    for(let i=1;i<ordered.length;i++){
      const a=ordered[i-1],b=ordered[i],hours=(b.ts-a.ts)/3600000;
      const speed=hours>0?invDistance(a.point,b.point)/1000/hours:0;
      if(speed>I.speed)results.push(result([a,b],speed,Math.round(speed)+' км/ч'));
    }
  }
  return results.sort((a,b)=>b.score-a.score);
}
function invParams(){
  const I=S.inv,pointTools=['common','poi'].includes(I.tool);
  if(pointTools)return `<div class="col">${(I.tool==='poi'?I.params.slice(0,1):I.params).map((p,i)=>`<div class="inv-window col"><div class="row wrap"><select class="field grow" data-inv-point="${i}" aria-label="Точка ${i+1}">${POINTS.map(q=>`<option value="${q.id}" ${q.id===p.point?'selected':''}>${esc(q.short)}</option>`).join('')}</select>${I.tool==='common'&&I.params.length>2?`<button class="btn btn-outline" data-act="inv-remove" data-i="${i}">Удалить</button>`:''}</div>
  <label class="col cap">С <input class="field" type="datetime-local" data-inv-window="${i}" data-k="from" value="${esc(p.from)}"></label><label class="col cap">По <input class="field" type="datetime-local" data-inv-window="${i}" data-k="to" value="${esc(p.to)}"></label></div>`).join('')}
  ${I.tool==='poi'?`<label class="col cap">Радиус: ${I.radius} м<input type="range" min="50" max="2000" step="50" id="inv-radius" value="${I.radius}"></label>`:'<button class="btn btn-outline" data-act="inv-add">Добавить точку</button>'}</div>`;
  return `<div class="col">${I.tool==='twins'?`<label class="col cap">Порог, км/ч <input class="field" data-inv-field="speed" type="number" min="1" value="${I.speed}"></label>`:`<label class="col cap">Целевой ГРЗ <input class="field" data-inv-field="target" value="${esc(I.target)}"></label>`}
  <label class="col cap">С <input class="field" data-inv-field="from" type="datetime-local" value="${esc(I.from)}"></label><label class="col cap">По <input class="field" data-inv-field="to" type="datetime-local" value="${esc(I.to)}"></label>
  ${I.tool==='convoy'?`<label class="col cap">Интервал, с <input class="field" data-inv-field="minutes" type="number" min="1" value="${I.minutes}"></label><label class="col cap">Минимум совпадений <input class="field" data-inv-field="min" type="number" min="1" value="${I.min}"></label>`:''}</div>`;
}
function vInv(){
  const I=S.inv;
  return `<div class="inv"><section class="card"><div class="card-h"><h2>Инструмент анализа</h2><span class="badge badge-neutral">Этап 3</span></div>
  <div class="card-b col">${Object.entries(TOOLS).map(([k,v])=>`<button class="tool" aria-selected="${I.tool===k}" data-act="tool" data-k="${k}"><b>${v}</b></button>`).join('')}</div>
  <div class="card-b col"><strong>Параметры запроса</strong>${invParams()}
  <label class="col">Основание<select class="field" id="inv-basis"><option value="text">Текст</option><option value="case" ${I.basis==='case'?'selected':''}>Дело</option></select></label>
  ${I.basis==='case'?`<select class="field" id="inv-case" aria-label="Дело"><option value="">Выберите дело</option>${CASES.map(c=>`<option value="${c.id}" ${I.caseId===c.id?'selected':''}>${c.id} · ${esc(c.name)}</option>`).join('')}</select>`:`<label class="col">Цель запроса<input class="field" id="inv-p" value="${esc(I.purpose)}" required></label>`}
  ${I.error?`<div class="helper" data-error>${esc(I.error)}</div>`:''}
  <button class="btn btn-primary" data-act="run">Рассчитать</button></div></section>
  <section class="card"><div class="card-h wrap"><h2>Карта точек фиксации</h2><span class="sp"></span><label class="choice"><input class="check" type="checkbox" id="inv-heat" ${I.heat?'checked':''}> Тепловая карта</label></div><div class="card-b" id="inv-map">${invMap()}</div></section>
  <section class="card c3"><div class="card-h"><h2>Результаты · ${TOOLS[I.tool]}</h2></div><div id="inv-res">${invRes()}</div></section></div>`;
}
function invMap(){
  const I=S.inv,row=I.ran&&I.results[I.sel];
  const zones=I.tool==='common'?I.params:I.tool==='poi'?I.params.slice(0,1):[];
  const path=row?[...row.ps].sort((a,b)=>a.ts-b.ts).map(p=>PBY[p.point]):[];
  return `<div class="map"><svg viewBox="0 0 600 420" aria-label="Карта точек фиксации">${mapBase()}
  ${zones.map(z=>{const p=PBY[z.point];return `<circle cx="${p.x}" cy="${p.y}" r="${I.tool==='poi'?I.radius/10:22}" fill="var(--one-accent)" fill-opacity=".12" stroke="var(--one-accent)" stroke-dasharray="4 4"/>`}).join('')}
  ${I.heat?POINTS.map(p=>`<circle cx="${p.x}" cy="${p.y}" r="${12+Math.sqrt(PASSAGES.filter(x=>x.point===p.id).length)*4}" fill="var(--one-palette-orange)" opacity=".18"/>`).join(''):''}
  ${path.length>1?`<polyline points="${path.map(p=>p.x+','+p.y).join(' ')}" fill="none" stroke="var(--one-accent)" stroke-width="3"/>`:''}
  ${POINTS.map(p=>`<g role="button" tabindex="0" data-act="inv-map-point" data-id="${p.id}" aria-label="${esc(p.short)}"><circle cx="${p.x}" cy="${p.y}" r="${path.includes(p)||I.mapFocus===p.id?11:7}" fill="${path.includes(p)||I.mapFocus===p.id?'var(--one-accent)':'var(--one-surface)'}" stroke="var(--one-accent)" stroke-width="2"/><text x="${p.x+12}" y="${p.y-9}" font-size="12" fill="var(--one-fg)">${esc(p.short)}</text></g>`).join('')}</svg></div>`;
}
function invRes(){
  const I=S.inv;
  if(!I.ran)return '<div class="empty">Задайте параметры и запустите расчёт</div>';
  if(!I.results.length)return '<div class="empty">ТС по запросу не найдены</div>';
  const r=I.results[I.sel],ps=r.ps.filter(p=>!I.mapFocus||I.mapFocus===p.point);
  const title=I.tool==='common'?'Точки и проезды':'Результат';
  return dataBlock(()=>`<div class="scroll-x"><table class="table"><thead><tr><th>ГРЗ</th><th>${title}</th></tr></thead><tbody>${I.results.map((x,i)=>`<tr data-clickable tabindex="0" data-act="isel" data-i="${i}" aria-selected="${i===I.sel}"><td>${plate(x.plate,{static:1})}</td><td>${esc(x.detail)} · ${x.ps.length} проезд(а)</td></tr>`).join('')}</tbody></table></div>
  <div class="card-b col"><strong>Проезды · ${esc(r.plate)}</strong>${I.mapFocus?`<button class="chip" data-act="inv-map-clear">${esc(PBY[I.mapFocus].short)} ×</button>`:''}
  ${[...ps].sort((a,b)=>a.ts-b.ts).map(p=>`<button class="feed-row" data-act="vehicle" data-id="${p.id}">${thumb('sm')}<span>${dmy(p.ts)} ${hms(p.ts)} · ${esc(PBY[p.point].short)} · открыть кадр</span></button>`).join('')||'<span>На этой точке выбранное ТС не зафиксировано</span>'}
  <div class="row wrap">${S.role==='analyst'?'<button class="btn btn-primary" data-act="tocase">В дело</button>':''}<button class="btn btn-outline" data-act="evidence">Экспорт материалов</button>${maySeeHidden()?'<button class="btn btn-subtle" data-kit-menu="#inv-more">Ещё</button><div class="menu" id="inv-more" role="menu" hidden><button class="menu-item" role="menuitem" data-act="towanted">В список розыска…</button></div>':''}</div>
  <span class="cap muted">Основание: ${esc(I.executedBasis)} · запрос записан в аудит</span></div>`);
}
function refreshInv(){
  $('#inv-res').innerHTML=invRes();$('#inv-map').innerHTML=invMap();OnePsimKit.init($('#inv-res'));
}
function invalidateInv(){
  S.inv.ran=false;S.inv.error='';S.inv.mapFocus=null;
  refreshInv();
}
function selectedCaseRows(el){
  if(el.dataset.id)return [passage(el.dataset.id)].filter(Boolean);
  return S.route==='inv'?S.inv.results[S.inv.sel]?.ps||[]:jFilter().filter(p=>S.j.selected.has(p.id));
}
function verifyView(){
  const q=S.verify,id=q.ids[q.index],p=passage(id);
  const checked=q.ok+q.fixed,rate=checked?q.ok/checked:0,z=1.96,denominator=1+z*z/Math.max(1,checked),mid=(rate+z*z/(2*Math.max(1,checked)))/denominator,margin=z*Math.sqrt((rate*(1-rate)+z*z/(4*Math.max(1,checked)))/Math.max(1,checked))/denominator;
  dlg(`<div class="dlg-h"><h2 class="dialog-title">Проверка ГРЗ</h2><span class="sp"></span><span>${Math.min(q.index+1,q.ids.length)} / ${q.ids.length}</span></div>
  <div class="dlg-b col">${p?`<div class="grid2">${thumb('lg')}${crop(p)}</div><span>${esc(effectivePlate(p)||'Без ГРЗ')} · ${p.conf} %</span><div><label class="label" for="verify-value">Исправленный ГРЗ</label><input id="verify-value" class="field" value="${esc(effectivePlate(p)||'')}"></div>`:''}
  <span class="cap muted">Клавиши 1–3, в поле ввода — Alt+1–3.</span><span>Верно: ${q.ok} · исправлено: ${q.fixed} · пропущено: ${q.skipped}</span>${q.sample&&checked?`<span>Доля верных: ${Math.round(rate*100)} % · 95 %-й ДИ ${Math.round(Math.max(0,mid-margin)*100)}–${Math.round(Math.min(1,mid+margin)*100)} %</span>`:''}</div>
  <div class="dlg-f wrap"><button class="btn btn-outline" data-kit-close>Закрыть</button>${p?'<button class="btn btn-outline" data-act="verify-answer" data-k="skipped">3 · Пропустить</button><button class="btn btn-outline" data-act="verify-answer" data-k="fixed">2 · Исправить</button><button class="btn btn-primary" data-act="verify-answer" data-k="ok">1 · Верно</button>':''}</div>`);
}
/* ---------- Э5 Списки ---------- */
const LIST_ROWS=new Map();
let entryId=0;
function listRecords(id){
  if(LIST_ROWS.has(id))return LIST_ROWS.get(id);
  const known=Object.entries(ENTRIES).filter(([,e])=>e.list===id).map(([pl,e])=>({pl,...e}));
  const used=new Set(known.map(e=>e.pl));
  const all=known.map(e=>({...e,id:'E'+(++entryId),country:countryOf(e.pl),added:isoDate(new Date(Date.now()-86400000*12)),history:[]}));
  const count=LBY[id].count;
  for(let i=known.length;i<count;i++){
    let pl=randPlate();while(used.has(pl))pl=randPlate();used.add(pl);
    const [make,model]=pick(MAKES),added=isoDate(new Date(Date.now()-86400000*(i%20)));
    const to=isoDate(new Date(Date.now()+86400000*(i%8===0?i%7:90)));
    all.push({id:'E'+(++entryId),pl,country:'RU',list:id,owner:pick(['Кузнецов А. П.','Соколова Т. Н.','ООО «ТехСнаб»']),org:pick(['Склад','ИТ-отдел','Подрядчик']),to,make,model,reason:i%7?'Приказ № '+(100+i)+'-к':'',added,history:[]});
  }
  LIST_ROWS.set(id,all);return all;
}
function saveListEntry(entry){
  const rows=listRecords(entry.list),prior=rows.find(e=>e.country===entry.country&&e.pl===entry.pl);
  const target=prior||{id:'E'+(++entryId),added:isoDate(NOW()),history:[]};
  const diff=Object.keys(entry).filter(k=>k!=='id'&&entry[k]!==target[k]).map(k=>({field:k,before:target[k],after:entry[k]}));
  Object.assign(target,entry);if(!prior)rows.unshift(target);
  target.history.unshift({actor:actor(),at:NOW(),reason:entry.reason,diff});audit(prior?'Обновлена запись':'Добавлена запись',target.id,{diff,reason:entry.reason});
  return target;
}
function findListMatch(pl,id){
  return LISTS.some(l=>l.id===id)?listRecords(id).find(x=>x.pl===pl):null;
}
function listEntries(){
  const L=S.list,q=(L.query||'').trim().toUpperCase(),today=isoDate(NOW()),soon=isoDate(new Date(Date.now()+604800000));
  return listRecords(L.sel).filter(e=>{
    if(L.chip==='soon'&&!(e.to>=today&&e.to<=soon)||L.chip==='noreason'&&e.reason||L.chip==='week'&&e.added<isoDate(new Date(Date.now()-604800000)))return false;
    return !q||plateMatch(q,e.pl,false)||[e.owner,e.org].some(x=>x?.toUpperCase().includes(q));
  }).sort((a,b)=>(L.desc?-1:1)*String(a[L.sort||'pl']||'').localeCompare(String(b[L.sort||'pl']||''),'ru',{numeric:true}));
}
S.list.selected=new Set();
function listResults(){
  const L=S.list,all=listEntries(),per=20,pages=Math.max(1,Math.ceil(all.length/per));
  L.page=Math.max(0,Math.min(L.page||0,pages-1));
  const rows=all.slice(L.page*per,(L.page+1)*per);
  return dataBlock(()=>`<div class="card-b row wrap"><span>Найдено ${all.length} · выбрано ${L.selected.size}</span>${L.selected.size?'<button class="btn btn-outline" data-act="list-export">Экспорт выбранных CSV</button><button class="btn btn-subtle" data-act="list-clear">Очистить выбор</button>':''}</div>
   ${rows.length?`<div class="scroll-x"><table class="table"><thead><tr><th>Выбор</th>${[['pl','ГРЗ'],['owner','Владелец'],['to','Срок'],['reason','Основание'],['added','Добавлена']].map(([k,v])=>`<th><button class="btn btn-subtle" data-act="list-sort" data-k="${k}">${v} ${(L.sort||'pl')===k?(L.desc?'↓':'↑'):''}</button></th>`).join('')}</tr></thead><tbody>${rows.map(e=>`<tr data-clickable tabindex="0" data-act="entry" data-id="${e.id}"><td><input type="checkbox" class="check" data-select-entry="${e.id}" aria-label="Выбрать ${esc(e.pl)}" ${L.selected.has(e.id)?'checked':''}></td><td>${plate(e.pl,{static:1})}</td><td>${esc(e.owner||'—')}<div class="cap muted">${esc(e.org||'')}</div></td><td>${esc(e.to||e.until||'—')}</td><td>${esc(e.reason||'—')}</td><td>${e.added}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Записей по фильтру нет</div>'}
   <div class="pager"><span class="cap muted">${rows.length?L.page*per+1:0}–${Math.min(all.length,(L.page+1)*per)} из ${all.length}</span><span class="sp"></span><button class="btn btn-icon" data-act="list-page" data-d="-1" aria-label="Предыдущая страница" ${L.page?'':'disabled'}>‹</button><span>${L.page+1} / ${pages}</span><button class="btn btn-icon" data-act="list-page" data-d="1" aria-label="Следующая страница" ${L.page<pages-1?'':'disabled'}>›</button></div>`);
}
function availableLists(){
  if(S.role==='gate')return [];
  return LISTS.filter(l=>!l.hidden||maySeeHidden());
}
function vLists(){
  const visible=availableLists();
  if(!visible.length)return '<div class="card empty">У этой роли нет доступа к спискам контроля</div>';
  if(!visible.some(l=>l.id===S.list.sel))S.list.sel=visible[0].id;
  const L=LBY[S.list.sel];
  return `<div class="lists"><section class="card"><div class="card-h"><h2>Списки</h2></div><div class="card-b col">${visible.map(l=>`<button class="tree-i" data-act="lsel" data-id="${l.id}" aria-selected="${l===L}"><span class="grow">${listBadge(l.id,{short:true})}</span>${l.hidden?`<span title="Скрытое оповещение">${ic('eye-closed')}</span>`:''}<span class="badge badge-neutral">${listRecords(l.id).length}</span></button>`).join('')}</div></section>
  <section class="card"><div class="card-h wrap"><h2>${esc(L.name)}</h2>${L.hidden?'<span class="badge badge-neutral">Скрытое оповещение</span>':''}<span class="sp"></span>${canEditLists()?'<button class="btn btn-outline" data-act="list-settings">Настройки</button><button class="btn btn-outline" data-act="import">Импорт CSV/XLSX</button><button class="btn btn-primary" data-act="addentry">Добавить</button>':''}</div>
  <div class="card-b"><dl class="dl"><dt>Приоритет</dt><dd>${L.prio}</dd><dt>Звук</dt><dd>${esc(L.sound)}</dd><dt>Получатели</dt><dd>${esc(L.recipients)}</dd><dt>Действия</dt><dd>${esc(L.actions)}</dd></dl>${S.audit.some(x=>x.id===L.id)?`<details><summary>История настроек</summary>${S.audit.filter(x=>x.id===L.id).slice().reverse().map(h=>`<div class="cap">${dmy(h.at)} ${hm(h.at)} · ${esc(h.actor)} · ${esc(h.reason)} · ${h.diff.map(d=>`${esc(d.before)} → ${esc(d.after)}`).join(', ')}</div>`).join('')}</details>`:''}</div>
  <div class="toolbar"><input class="field" id="list-q" value="${esc(S.list.query||'')}" placeholder="ГРЗ или владелец" aria-label="Поиск по списку">${[['soon','Истекают ≤ 7 дн'],['noreason','Без основания'],['week','Добавлены за неделю']].map(([k,v])=>`<button class="chip" data-act="lchip" data-k="${k}" aria-pressed="${S.list.chip===k}">${v}</button>`).join('')}</div>
  <div id="list-results">${listResults()}</div></section></div>`;
}
function entryFields(e={}){
  return `<div class="grid2"><div><label class="label" for="entry-plate">ГРЗ или маска</label><input id="entry-plate" class="field mono" value="${esc(e.pl||'')}"></div><div><label class="label" for="entry-country">Страна</label>${countrySelect('entry-country',e.country)}</div>
  <div><label class="label" for="entry-from">Действует с</label><input class="field" type="date" id="entry-from" value="${esc(e.from||'')}"></div><div><label class="label" for="entry-to">Действует по</label><input class="field" type="date" id="entry-to" value="${esc(e.to||'')}"></div>
  <div><label class="label" for="entry-owner">Владелец</label><input class="field" id="entry-owner" value="${esc(e.owner||'')}"></div><div><label class="label" for="entry-reason">Основание</label><input class="field" id="entry-reason" value="${esc(e.reason||'')}"></div></div>`;
}
function entryValues({bulk=false}={}){
  const raw=$('#entry-plate')?.value,country=$('#entry-country')?.value;
  const from=$('#entry-from').value,to=$('#entry-to').value,reason=$('#entry-reason').value.trim(),owner=$('#entry-owner').value.trim();
  if(!bulk&&!validPlate(raw,country,true)){fieldError('entry-plate','ГРЗ или маска не соответствует шаблону страны');return}
  if(from&&to&&from>to){fieldError('entry-to','Срок окончания раньше начала');return}
  if(!reason){fieldError('entry-reason','Укажите основание');return}
  return {pl:plateKey(raw,country),country,from,to,reason,owner};
}
function openEntry(id){
  const L=LBY[S.list.sel],e=listRecords(L.id).find(x=>x.id===id);
  if(!e||!availableLists().includes(L))return;
  openSheet(`<div class="sheet-h"><strong class="grow">Запись списка · ${esc(L.name)}</strong><button class="btn btn-icon" data-act="sheet-close" aria-label="Закрыть">${ic('x')}</button></div><div class="sheet-b">
  ${canEditLists()?entryFields(e):`<p>${esc(e.pl)} · ${esc(e.reason||'—')}</p>`}
  <details><summary>История изменений</summary>${e.history.map(h=>`<div class="cap">${hms(h.at)} · ${esc(h.actor)} · ${esc(h.reason)}<ul>${h.diff.map(d=>`<li>${esc(d.field)} · ${esc(d.before||'—')} → ${esc(d.after||'—')}</li>`).join('')}</ul></div>`).join('')||'<span>Изменений в демо пока нет</span>'}</details>
  <details><summary>Проезды ГРЗ</summary>${PASSAGES.filter(p=>effectivePlate(p)===e.pl&&p.country===e.country).slice(0,10).map(p=>`<button class="btn btn-subtle" data-act="vehicle" data-id="${p.id}">${dmy(p.ts)} ${hms(p.ts)}</button>`).join('')||'<span>Проездов нет</span>'}</details>
  ${canEditLists()?`<div class="row wrap"><button class="btn btn-red" data-act="entry-delete" data-id="${id}">Удалить…</button><span class="sp"></span><button class="btn btn-primary" data-act="entry-save" data-id="${id}">Сохранить</button></div>`:''}</div>`);
}

/* ---------- Э6 Территория ---------- */
S.territory={period:24,selected:new Set(),reminded:new Set()};
function buildVisits(at=Date.now()){
  const ordered=PASSAGES.filter(p=>+p.ts<=at&&effectivePlate(p)&&['k1in','k1out','k2','p1'].includes(p.point)&&p.decision==='allow').sort((a,b)=>a.ts-b.ts);
  const open=new Map(),visits=[];
  for(const p of ordered){
    const site=siteOf(p.point),key=p.country+'|'+effectivePlate(p),id=site+'|'+key;
    if(p.dir==='выезд'){
      const v=open.get(id);
      if(v){v.out=p;open.delete(id)}
    }else if(!open.has(id)){
      const v={key,site,in:p,out:null,limit:p.lists.includes('guest')?2:p.cls==='грузовой'?4:null};
      open.set(id,v);visits.push(v);
    }
  }
  return visits;
}
function territoryData(){
  const site=S.site,now=Date.now(),passes=PASSAGES.filter(p=>siteOf(p.point)===site);
  const visits=buildVisits(now).filter(v=>v.site===site&&!v.out&&now-v.in.ts<72*3600000);
  const parking=visits.filter(v=>v.in.point===(site==='north'?'p1':'k2'));
  const over=visits.filter(v=>v.limit&&now-v.in.ts>v.limit*3600000);
  return {visits,parking,over,passes};
}
function openJournalContext(ids,label,point='',period='all'){
  Object.assign(S.j,{q:'',fuzzy:false,chips:{},site:S.site,onlyIds:ids,context:label,point,period,page:0,preview:null});
  S.j.selected.clear();
  if(S.route==='journal')rerender();else location.hash='#journal';
}
function vTerritory(){
  const T=S.territory,{visits,parking,over,passes}=territoryData();
  const now=Date.now(),n=T.period===24?24:7,span=T.period*3600000,step=span/n,cap=S.site==='north'?250:100;
  const start=now-span;
  const count=(l,r)=>passes.filter(p=>p.ts>=l&&p.ts<r);
  const series=Array.from({length:n},(_,i)=>{
    const l=start+i*step,r=l+step,cur=count(l,r),prev=count(l-span,r-span);
    return {h:i,in:cur.filter(p=>p.dir==='въезд').length,out:cur.filter(p=>p.dir==='выезд').length,prev:prev.length};
  });
  const point=S.site==='north'?'p1':'k2';
  const occAt=at=>buildVisits(at).filter(v=>v.site===S.site&&v.in.point===point&&!v.out&&at-v.in.ts<72*3600000).length;
  const occupancy=Array.from({length:n},(_,i)=>occAt(start+(i+1)*step));
  const baseline=Array.from({length:n},(_,i)=>occAt(start-span+(i+1)*step));
  const points=POINTS.filter(p=>siteOf(p.id)===S.site);
  return `<div class="page-h wrap"><strong>${esc(SITES[S.site])}</strong><span class="sp"></span><label class="row cap">Период графиков <select class="field compact" id="territory-period"><option value="24" ${T.period===24?'selected':''}>24 часа</option><option value="168" ${T.period===168?'selected':''}>7 дней</option></select></label></div>
  <div class="grid4">
    ${[['onsite','ТС на территории сейчас',visits.length],['parking','Занято мест парковки',parking.length+' / '+cap],['over','Превышения времени',over.length],['alerts','Открытые срабатывания',visibleAlerts().filter(a=>isOpen(a)&&siteOf(a.point)===S.site).length]].map(([k,label,value])=>`<button class="card kpi" data-act="territory-detail" data-k="${k}"><span class="lbl muted">${label}</span><strong class="kpi-value">${value}</strong></button>`).join('')}
  </div>
  <div class="grid2"><section class="card"><div class="card-h wrap"><h2>Проезды · ${T.period===24?'24 часа':'7 дней'}</h2><span class="cap muted">Въезды, выезды и предыдущий период</span></div><div class="card-b">${dataBlock(()=>trendChart(series.map(x=>x.in+x.out),series.map(x=>x.prev),'Проезды',series.map(x=>[x.in,x.out])))}</div></section>
  <section class="card"><div class="card-h wrap"><h2>Заполненность парковки</h2><span class="cap muted">Вместимость ${cap} · пунктиром предыдущий период</span></div><div class="card-b">${dataBlock(()=>trendChart(occupancy,baseline,'Заполненность'))}</div></section></div>
  <div class="grid2"><section class="card" id="over"><div class="card-h wrap"><h2>Превышения · ${over.length}</h2><button class="btn btn-outline" data-act="territory-remind" ${T.selected.size?'':'disabled'}>Напомнить выбранным</button></div>
   ${dataBlock(()=>over.length?`<div class="scroll-x"><table class="table"><thead><tr><th>Выбор</th><th>ГРЗ</th><th>Пребывание</th><th>Действие</th></tr></thead><tbody>${over.map(v=>`<tr><td><input class="check" type="checkbox" data-over-id="${v.in.id}" aria-label="Выбрать ${esc(effectivePlate(v.in))}" ${T.selected.has(v.in.id)?'checked':''} ${v.in.lists.includes('guest')?'':'disabled'}></td><td>${plate(effectivePlate(v.in),{static:1})}</td><td>${fmtAgo(now-v.in.ts)} мин:с · лимит ${v.limit} ч</td><td><div class="row wrap"><button class="btn btn-subtle" data-act="vehicle" data-id="${v.in.id}">Карточка</button>${v.in.lists.includes('guest')?`<button class="btn btn-outline" data-act="territory-remind" data-id="${v.in.id}" ${T.reminded.has(v.in.id)?'disabled':''}>${T.reminded.has(v.in.id)?'Отправлено':'Напомнить'}</button>`:''}</div></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Превышений нет</div>')}</section>
   <section class="card"><div class="card-h"><h2>Проезды по точкам · последний час</h2></div>${dataBlock(()=>`<div class="scroll-x"><table class="table"><thead><tr><th>Точка</th><th>Проездов</th><th>Без ГРЗ</th><th>Качество</th></tr></thead><tbody>${points.map(p=>{
     const recent=count(now-3600000,now+1).filter(x=>x.point===p.id),c=CHANNELS.find(x=>x.pt===p.id);
     return `<tr><td><button class="btn btn-subtle" data-act="territory-point" data-id="${p.id}">${esc(p.short)}</button></td><td>${recent.length}</td><td>${recent.filter(x=>!effectivePlate(x)).length}</td><td>${c?`<button class="btn btn-outline" data-act="quality-link" data-id="${c.id}">${{g:'Норма',y:'Снижение',r:'Деградация'}[c.q]}</button>`:'—'}</td></tr>`;
   }).join('')}</tbody></table></div>`)}</section></div>`;
}
function trendChart(current,previous,label,detail){
  const W=560,H=180,max=Math.max(1,...current,...previous),x=i=>20+i*520/(current.length-1),y=v=>145-v*125/max;
  const line=values=>values.map((v,i)=>x(i)+','+y(v)).join(' ');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)} · текущий и предыдущий периоды"><line class="grid" x1="20" x2="540" y1="145" y2="145"/>
  <polyline fill="none" stroke="var(--one-fg-muted)" stroke-dasharray="6 4" stroke-width="2" points="${line(previous)}"/>
  <polyline fill="none" stroke="var(--one-accent)" stroke-width="3" points="${line(current)}"/>
  ${current.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="var(--one-accent)" data-tip="Интервал ${i+1} · ${v} сейчас · ${previous[i]} ранее${detail?' · въезд '+detail[i][0]+', выезд '+detail[i][1]:''}"/>`).join('')}
  <text class="axis" x="20" y="168">Начало периода</text><text class="axis" x="540" y="168" text-anchor="end">Сейчас</text></svg>`;
}
/* ---------- Э8 Каналы ---------- */
const CHANNELS=[
  {id:'c1',name:'Въезд 1 — ГРЗ',pt:'k1in',role:'въезд',mode:'парковочный · 8 к/с',cn:'RU, KZ, BY',w:148,rec:97,day:[97,98],night:[93,95],q:'g'},
  {id:'c2',name:'Выезд 1 — ГРЗ',pt:'k1out',role:'выезд',mode:'парковочный · 8 к/с',cn:'RU',w:141,rec:96,day:[96,97],night:[92,94],q:'g'},
  {id:'c3',name:'КПП-2 — ГРЗ',pt:'k2',role:'въезд',mode:'парковочный · 8 к/с',cn:'RU, KZ, BY, UZ',w:122,rec:88,day:[91,96],night:[84,93],q:'y'},
  {id:'c4',name:'П1 — въезд',pt:'p1',role:'парковка',mode:'парковочный · 8 к/с',cn:'RU',w:155,rec:98,day:[98,98],night:[95,96],q:'g'},
  {id:'c5',name:'Северная — поток',pt:'tr',role:'проезд',mode:'потоковый · 25 к/с',cn:'RU',w:104,rec:71,day:[78,95],night:[64,92],q:'r'},
];
const STEPS=['Роль канала','Зона','Страны','Пороги','Проверка кадра','Тестовый прогон','Ввод в эксплуатацию'];
const DEFAULT_POLYGON=[[110,150],[290,150],[330,215],[70,215]];
const CHANNEL_ROLES=['въезд','выезд','проезд','парковка','контроль зоны'];
const channel=()=>CHANNELS.find(c=>c.id===S.ch.sel);
const defaultConfig=c=>({role:c.role,point:c.pt,countries:c.cn.split(', '),interval:c.role==='проезд'?5:30,plate:80,vehicle:30,low:85,zone:structuredClone(DEFAULT_POLYGON),calibration:false});
function cfgCheck(c){
  return [{label:'Ширина ГРЗ · день',value:c.w,ok:c.w>=130},{label:'Ширина ГРЗ · ночь',value:c.w-6,ok:c.w-6>=130},{label:'Резкость · ночь',value:c.q==='r'?'снижение':'в пределах нормы',ok:c.q!=='r'}];
}
function channelTrend(c){
  return ['day','night'].map(k=>{
    const [now,base]=c[k],diff=now-base;
    return `<td><strong>${now} %</strong><div class="cap muted">база ${base} % · ${diff>0?'+':''}${diff} п.п.</div></td>`;
  }).join('');
}
function vChannels(){
  const c=channel();
  const degraded=CHANNELS.filter(x=>x.q==='r');
  return `${S.role==='admin'&&degraded.length?`<section class="card alarm offline-banner"><strong>Уведомления о деградации</strong>${degraded.map(x=>`<button class="btn btn-outline" data-act="quality-show" data-id="${x.id}">${esc(x.name)} · открыть сравнение</button>`).join('')}</section>`:''}
  <section class="card"><div class="card-h wrap"><h2>Каналы распознавания</h2><span class="badge badge-neutral">${CHANNELS.length}</span></div>
  ${dataBlock(()=>`<div class="scroll-x"><table class="table"><thead><tr><th>Канал</th><th>Точка</th><th>Роль</th><th>День</th><th>Ночь</th><th>Состояние</th><th>Действия</th></tr></thead><tbody>
  ${CHANNELS.map(x=>`<tr aria-selected="${x===c}"><td>${esc(x.name)}</td><td>${esc(PBY[x.pt].short)}</td><td>${esc(x.role)}</td>${channelTrend(x)}<td><span class="q ${x.q}"><i></i>${{g:'Норма',y:'Снижение',r:'Деградация'}[x.q]}</span>${x.commissionedAt?'<div class="cap">Настройки сохранены</div>':''}</td>
  <td><div class="row wrap"><button class="btn btn-outline" data-act="quality-show" data-id="${x.id}">Показатели</button>${S.role==='admin'?`<button class="btn btn-outline" data-act="channel-setup" data-id="${x.id}">Настроить</button>`:''}</div></td></tr>`).join('')}</tbody></table></div>`)}</section>
  ${S.ch.detail?qualityDetails(c):''}`;
}
function qualityDetails(c){
  const window=Array.from({length:7},(_,i)=>Math.round(c.day[1]+(c.day[0]-c.day[1])*i/6));
  const drop=Math.round((c.day[1]-c.day[0])*100/c.day[1]);
  return `<section class="card"><div class="card-h wrap"><h2>${esc(c.name)} · сравнение</h2><span class="sp"></span><button class="btn btn-outline" data-act="quality-sample">Выборочная проверка · этап 3</button><button class="btn btn-subtle" data-act="quality-close">Свернуть</button></div><div class="card-b col">
  <span>Распознано днём ${c.day[0]} % · база ${c.day[1]} % · снижение ${drop} % от базы · окно 30 мин</span>
  ${trendChart(window,window.map(()=>c.day[1]),'Доля распознанных ГРЗ')}
  <div class="grid2"><div>${thumb('lg')}<span>Было · ${c.day[1]} %</span></div><div>${thumb('lg')}<span>Стало · ${c.day[0]} %</span></div></div>
  ${c.q==='r'?'<span>Возможная причина: загрязнение, освещение или смещение камеры. Кадры и уведомление имитируются.</span>':''}</div></section>`;
}
function cfgField(key,label,min,max){
  return `<div><label class="label" for="cfg-${key}">${label}</label><input class="field" id="cfg-${key}" data-cfg="${key}" type="number" min="${min}" max="${max}" step="1" value="${esc(S.ch.draft[key])}"></div>`;
}
function wizardZone(){
  const C=S.ch.draft;
  return `<div class="grid2"><div><div class="cam zone-cam">${scene({id:'roi'})}<svg class="zone-svg" viewBox="0 0 400 225" aria-label="Зона распознавания"><polygon id="zone-poly" points="${C.zone.map(p=>p.join(',')).join(' ')}" fill="var(--one-accent)" fill-opacity=".2" stroke="var(--one-accent)" stroke-width="2"/>
  ${C.calibration?'<polygon points="140,95 260,95 300,140 100,140" fill="none" stroke="var(--one-palette-purple)" stroke-width="2" stroke-dasharray="6 4"/>':''}
  ${C.zone.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="8" fill="var(--one-accent)" stroke="var(--one-surface)" stroke-width="2" data-vertex="${i}"/>`).join('')}</svg></div>
  <div class="row wrap"><button class="btn btn-outline" data-act="zone-reset">Сбросить полигон</button><label class="choice"><input class="check" type="checkbox" id="cfg-cal" ${C.calibration?'checked':''}> Показать зону калибровки</label></div></div>
  <div class="col">${C.zone.map(([x,y],i)=>`<div class="row wrap"><span>Вершина ${i+1}</span><label class="cap">X <input class="field compact" type="number" min="0" max="400" data-coordinate="${i}:0" value="${x}"></label><label class="cap">Y <input class="field compact" type="number" min="0" max="225" data-coordinate="${i}:1" value="${y}"></label></div>`).join('')}</div></div>`;
}
function runChannelTrial(c,draft,mode=S.ch.trialMode||'day'){
  const night=mode==='night',base=c[night?'night':'day'][0];
  const adjustment=Math.min(8,Math.max(-15,(80-draft.plate)/3-(draft.countries.length-1)));
  const rate=Math.min(100,Math.max(0,Math.round(base+adjustment)));
  return {rate,mode,total:night?120:240,at:NOW(),conf:Math.min(99,Math.max(0,draft.plate+12)),day:night?c.day[0]:rate,night:night?rate:c.night[0]};
}
function wizardBody(c){
  const W=S.ch,C=W.draft,s=W.step;
  if(s===0)return `<div class="grid2"><label class="col">Роль<select class="field" data-cfg="role">${CHANNEL_ROLES.map(r=>`<option ${r===C.role?'selected':''}>${r}</option>`).join('')}</select></label><label class="col">Точка<select class="field" data-cfg="point">${POINTS.map(p=>`<option value="${p.id}" ${p.id===C.point?'selected':''}>${esc(p.short)}</option>`).join('')}</select></label></div><span class="cap muted">Режим: ${['проезд','контроль зоны'].includes(C.role)?'потоковый':'парковочный'}</span>`;
  if(s===1)return wizardZone();
  if(s===2)return `<div class="row wrap">${['RU','KZ','BY','UZ','AM'].map(k=>`<label class="choice"><input class="check" type="checkbox" data-cfg-country="${k}" ${C.countries.includes(k)?'checked':''}>${k}</label>`).join('')}</div><span class="cap muted">Выберите до пяти стран. Дополнительные страны увеличивают нагрузку.</span>`;
  if(s===3)return `<div class="grid2">${cfgField('plate','Качество ГРЗ, %',0,100)}${cfgField('vehicle','Качество ТС, %',0,100)}${cfgField('low','Низкая уверенность, %',0,100)}${cfgField('interval','Объединение повторов, с',0,86400)}</div>`;
  if(s===4)return `<div class="col">${cfgCheck(c).map(q=>`<div class="row wrap"><strong>${q.label}</strong><span>${q.value}</span><span class="badge ${q.ok?'badge-success':'badge-warning'}">${q.ok?'Пройдено':'Требуется проверка'}</span></div>`).join('')}<span class="cap muted">Минимальная ширина изображения ГРЗ — 130 пикс. Ниже порога ввод блокируется в демонстрации.</span></div>`;
  if(s===5)return `<div class="col"><label class="col">Архивный фрагмент<select class="field" id="trial-mode"><option value="day">День · демо</option><option value="night" ${W.trialMode==='night'?'selected':''}>Ночь · демо</option></select></label><button class="btn btn-outline" data-act="channel-trial">Запустить прогон</button>
  ${W.trial?`<div class="grid2"><div><strong>Распознано ${W.trial.rate} %</strong><div>Средняя уверенность ${W.trial.conf} % · проездов ${W.trial.total}</div></div><div>${thumb()}<span class="cap muted">Пример ошибки · имитация</span></div></div>`:'<span class="cap">Результаты появятся после прогона на демо-данных</span>'}</div>`;
  return `<div class="col"><strong>Базовые показатели после прогона</strong><span>День ${W.trial?.day} % · ночь ${W.trial?.night} % · уверенность ${W.trial?.conf} %</span><span class="cap muted">При критической ошибке канал остаётся вне эксплуатации.</span></div>`;
}
function wizard(){
  const W=S.ch,c=channel();
  openSheet(`<div class="sheet-h"><div class="grow"><strong>Мастер ввода в эксплуатацию</strong><div class="cap">${esc(c.name)}</div></div><button class="btn btn-icon" data-act="sheet-close" aria-label="Закрыть">${ic('x')}</button></div><div class="sheet-b">
  <div class="steps">${STEPS.map((label,i)=>`<button class="step" data-act="step" data-i="${i}" ${i>W.step?'disabled':''} ${i===W.step?'aria-current="step"':''}><b>${i<W.step?'✓':i+1}</b>${label}</button>`).join('')}</div>
  ${wizardBody(c)}${W.error?`<div class="helper" data-error>${esc(W.error)}</div>`:''}
  <div class="row wrap"><button class="btn btn-outline" data-act="step" data-i="${W.step-1}" ${W.step?'':'disabled'}>Назад</button><span class="sp"></span><button class="btn btn-primary" data-act="wizard-next">${W.step===6?'Ввести в эксплуатацию':'Далее'}</button></div></div>`);
}
function setVertex(i,axis,value){
  S.ch.draft.zone[i][axis]=Math.round(Math.max(0,Math.min(axis?225:400,value)));
  const coords=S.ch.draft.zone;
  $('.zone-svg #zone-poly')?.setAttribute('points',coords.map(p=>p.join(',')).join(' '));
  const el=$('[data-vertex="'+i+'"]');el?.setAttribute('cx',coords[i][0]);el?.setAttribute('cy',coords[i][1]);
  const input=$('[data-coordinate="'+i+':'+axis+'"]');if(input)input.value=coords[i][axis];
  S.ch.trial=null;
}
let dragVertex=null;
document.addEventListener('pointerdown',e=>{
  if(e.target.dataset.vertex===undefined)return;dragVertex=+e.target.dataset.vertex;e.target.setPointerCapture(e.pointerId);
});
document.addEventListener('pointermove',e=>{
  const svg=$('.zone-svg');if(dragVertex===null||!svg)return;
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  setVertex(dragVertex,0,p.x);setVertex(dragVertex,1,p.y);
});
document.addEventListener('lostpointercapture',()=>{dragVertex=null});
function validateStep(W,c){
  const d=W.draft;
  if(W.step===0&&(!CHANNEL_ROLES.includes(d.role)||!PBY[d.point]))return 'Выберите роль и точку';
  if(W.step===1){
    const area=Math.abs(d.zone.reduce((sum,[x,y],i)=>{const [nx,ny]=d.zone[(i+1)%d.zone.length];return sum+x*ny-y*nx},0));
    if(area<500)return 'Задайте непустую зону распознавания';
  }
  if(W.step===2&&!d.countries.length)return 'Выберите хотя бы одну страну';
  if(W.step===3&&!['plate','vehicle','low','interval'].every(k=>Number.isInteger(d[k])&&d[k]>=0&&d[k]<=(k==='interval'?86400:100)))return 'Исправьте числовые параметры';
  if(W.step===4&&cfgCheck(c).some(q=>!q.ok))return 'Проверка кадра не пройдена. Устраните отклонения перед вводом.';
  if(W.step===5&&!W.trial)return 'Сначала запустите тестовый прогон';
  return '';
}
/* ---------- Э10 Нарушения (расширение) ---------- */
function vViolations(){
  const V=[['М314ММ77','Превышение скорости','38 км/ч при лимите 20','Территория · проезд у Склада №2','14:12','new'],['Н777ХК750','Движение против направления','Въезд через выездной контур','КПП-2 «Юг»','13:47','new'],['В001АВ50','Стоянка в запрещённой зоне','12 мин · пожарный проезд','Склад №5','13:05','confirmed'],['Т808ТТ199','Превышение скорости','27 км/ч при лимите 20','Территория · ул. Заводская','11:31','rejected'],['Е555КХ77','Грузовой в пешеходной зоне','—','Административный корпус','10:02','confirmed']];
  return `<div class="badge badge-info" style="align-self:flex-start;white-space:normal">${ic('tag')}Модуль-расширение M13 — вне ФТ, на согласовании. Нарушения фиксируются для внутренних регламентов объекта, без юридической значимости.</div>
  <div class="grid4">
   <div class="card kpi"><span class="lbl muted">Нарушений сегодня</span><span class="kpi-value">5</span><span class="badge badge-neutral" style="align-self:flex-start">−3 к среднему</span></div>
   <div class="card kpi"><span class="lbl muted">Превышение скорости</span><span class="kpi-value">2</span><span class="cap muted">Лимит 20 км/ч · допуск +5</span></div>
   <div class="card kpi attn"><span class="lbl muted">Не обработано</span><span class="kpi-value">2</span><span class="cap muted">Ответственный — начальник смены</span></div>
   <div class="card kpi"><span class="lbl muted">Повторные нарушители (30 сут)</span><span class="kpi-value">4</span><span class="cap muted">≥ 3 нарушений → список «Нарушители»</span></div>
  </div>
  <section class="card"><div class="card-h"><h2>Журнал нарушений</h2><span class="sp"></span><select class="field" style="width:auto"><option>Все типы</option><option>Превышение скорости</option><option>Против направления</option><option>Стоянка</option></select></div>
   ${dataBlock(()=>`<div class="scroll-x"><table class="table"><thead><tr><th>Время</th><th>ГРЗ</th><th>Нарушение</th><th>Значение</th><th>Зона</th><th>Статус</th><th></th></tr></thead><tbody>${V.map(v=>`<tr data-clickable data-plate="${v[0]}"><td class="mono cap">${v[4]}</td><td>${plate(v[0],{static:1})}</td><td>${v[1]}</td><td>${v[2]}</td><td>${v[3]}</td><td>${v[5]==='new'?'<span class="badge badge-warning">Не обработано</span>':v[5]==='confirmed'?'<span class="badge badge-success">Подтверждено</span>':'<span class="badge badge-neutral">Отклонено</span>'}</td><td>${v[5]==='new'?'<button class="btn btn-outline" style="height:28px" data-act="vconfirm">Подтвердить</button>':''}</td></tr>`).join('')}</tbody></table></div>`)}
  </section>`;
}

/* ---------- Э7 Отчёты ---------- */
function vReports(){
  const R=[['Журнал проездов за период','XLSX, CSV, PDF','—'],['Посещаемость и время пребывания','XLSX, PDF','пн 08:00 → security@zavod-sever.ru'],['Срабатывания и обработка','PDF','ежедневно 07:30 → начальник СБ'],['Работа КПП: авто и ручные решения','XLSX','—'],['Качество распознавания по каналам','PDF','ежедневно 06:00 → администратор'],['Состояние списков: истекающие, без основания','XLSX','пт 16:00 → владельцы списков'],['Парковки: заполненность и оборачиваемость','XLSX, PDF','—']];
  return `<section class="card"><div class="card-h"><h2>Шаблоны отчётов</h2></div>
   ${dataBlock(()=>`<div class="scroll-x"><table class="table"><thead><tr><th>Отчёт</th><th>Форматы</th><th>Расписание и рассылка</th><th></th></tr></thead><tbody>${R.map(r=>`<tr><td class="h-sm" style="font-weight:500">${r[0]}</td><td class="cap">${r[1]}</td><td class="cap muted">${r[2]}</td><td style="text-align:right;white-space:nowrap"><button class="btn btn-outline" style="height:28px" data-act="report">Сформировать</button> <button class="btn btn-subtle" style="height:28px">${ic('clock')}Расписание</button></td></tr>`).join('')}</tbody></table></div>`)}
   <div class="card-b cap subtle">Из ячейки отчёта открывается список соответствующих проездов в журнале.</div></section>`;
}

/* ================= router ================= */
const VIEWS={kpp:vKpp,alerts:vAlerts,territory:vTerritory,journal:vJournal,inv:vInv,reports:vReports,violations:vViolations,lists:vLists,channels:vChannels};
function render(){
  const r=(location.hash||'#kpp').slice(1); S.route=VIEWS[r]?r:'kpp';
  $('#page-title').textContent=TITLES[S.route]; document.title='LPR · '+TITLES[S.route]+' — прототип';
  $$('#nav .nav-item').forEach(a=>a.toggleAttribute('aria-current',a.getAttribute('href')==='#'+S.route)); $$('#nav .nav-item[aria-current]').forEach(a=>a.setAttribute('aria-current','page'));
  $('#view').innerHTML=VIEWS[S.route](); OnePsimKit.init($('#view'));
  alertPanel();
  $('#side').removeAttribute('data-open');
}
function rerender(){const y=window.scrollY;render();window.scrollTo(0,y)}
window.addEventListener('hashchange',()=>{closeSheet();render();window.scrollTo(0,0)});

/* ================= dialogs ================= */
function dlg(html){const d=$('#dlg');d.innerHTML=html;OnePsimKit.init(d);d.showModal();const f=$('input,select,textarea',d);f&&f.focus()}
const REASONS_OPEN=['Доставка по звонку инициатора','Аварийная служба','Служебная необходимость (по распоряжению)','ГРЗ загрязнён — личность водителя подтверждена','Другое'];
function dlgDecide(kind){const p=activePassage(); if(!p||kind==='allow'&&p.recommendation==='deny') return;
  dlg(`<div class="dlg-h"><h2 class="dialog-title">${kind==='allow'?'Пропустить ТС':'Отказать в проезде'}</h2><span class="sp"></span>${plate(p.plate,{static:1})}</div>
  <div class="dlg-b"><div><label class="label" data-required for="d-r">Причина</label><select class="field" id="d-r"><option value="">Выберите причину</option>${(kind==='allow'?REASONS_OPEN:['Нет заявки','Не совпадает с заявкой','Нарушение пропускного режима','Другое']).map(r=>`<option>${r}</option>`).join('')}</select><span class="helper" id="d-err"></span></div>
  <div><label class="label" for="d-c">Комментарий</label><input class="field" id="d-c" placeholder="Необязательно"></div>
  <div class="cap muted">Решение и причина сохраняются в журнале проездов и журнале аудита.</div></div>
  <div class="dlg-f"><button class="btn btn-outline" data-kit-close>Отмена</button><button class="btn ${kind==='allow'?'btn-green':'btn-red'}" data-act="decide-ok" data-id="${p.id}" data-d="${kind}">${kind==='allow'?'Открыть шлагбаум':'Отказать'}</button></div>`)}
function dlgFix(L=activePassage()||S.kpp.lastBy[S.kpp.lane]){if(!L)return;
  dlg(`<div class="dlg-h"><h2 class="dialog-title">Исправить ГРЗ</h2></div><div class="dlg-b">
   <div class="row">${plate(L.plate,{static:1,conf:L.conf})}<span class="cap muted">распознано · ${L.conf} %</span></div>
   <div><label class="label" data-required for="f-v">Правильный ГРЗ</label><input class="field mono" id="f-v" value="${esc(L.corrected||L.plate||'')}" autocomplete="off"><span class="helper">Латиница и кириллица равнозначны: A123BC77 = А123ВС77</span></div>
   <div><label class="label" for="f-country">Страна</label>${countrySelect('f-country',L.country||'RU')}</div>
   <div class="cap muted">Исходное значение, автор и время сохранятся. Исправленный ГРЗ будет повторно проверен по спискам.</div></div>
   <div class="dlg-f"><button class="btn btn-outline" data-kit-close>Отмена</button><button class="btn btn-primary" data-act="fix-ok" data-id="${L.id}">Сохранить и проверить</button></div>`)}
function dlgGuest(p){
  if(S.offline||!p||p.recommendation==='deny') return;
  const pl=effectivePlate(p);
  dlg(`<div class="dlg-h"><h2 class="dialog-title">Гостевой пропуск</h2></div><div class="dlg-b">
   <div class="grid2"><div><label class="label" data-required>ГРЗ</label><input class="field mono" id="g-pl" value="${esc(pl||'')}"></div><div><label class="label" data-required>Пригласивший</label><select class="field"><option>Кузнецова Е. В. · закупки</option><option>Орлов Д. К. · дирекция</option></select></div>
   <div><label class="label">С</label><input class="field" value="${hm(NOW())}"></div><div><label class="label">По</label><input class="field" value="18:00"></div>
   <div><label class="label">Гость</label><input class="field" placeholder="ФИО водителя"></div><div><label class="label">Точки доступа</label><select class="field"><option>КПП-1</option><option>КПП-1, Парковка П1</option></select></div></div>
   <div class="seg" data-kit-seg><button class="btn" aria-pressed="true">Разовый</button><button class="btn" aria-pressed="false">Многоразовый</button></div>
   <div class="cap muted">Разовый пропуск закроется после выезда. Пригласивший получит уведомление о прибытии.</div></div>
   <div class="dlg-f"><button class="btn btn-outline" data-kit-close>Отмена</button><button class="btn btn-primary" data-act="guest-ok" data-id="${p.id}">Оформить и пропустить</button></div>`)}
function dlgAddList(pl,options={}){
  if(!canEditLists())return;
  const choices=availableLists().filter(l=>!options.wanted||l.type==='wanted');
  if(!choices.length)return;
  const selected=options.wanted?'wanted':S.route==='lists'?S.list.sel:choices[0].id;
  S.addList={pl,choices,selected,passages:options.passages,source:options.source};
  const bulk=!!options.passages;
  const keys=bulk?[...new Map(options.passages.map(p=>[p.country+'|'+effectivePlate(p),p])).values()]:[];
  if(bulk&&!keys.length){toast('У выбранных проездов нет ГРЗ');return}
  dlg(`<div class="dlg-h"><h2 class="dialog-title">Добавить в список</h2></div><div class="dlg-b col">
  <div><label class="label" for="al-l">Список</label><select class="field" id="al-l">${choices.map(l=>`<option value="${l.id}" ${l.id===selected?'selected':''}>${esc(l.name)}</option>`).join('')}</select></div>
  ${bulk?`<div>Выбрано уникальных ГРЗ: ${keys.length}. Существующие записи сохраняются.</div>`:''}
  ${entryFields({pl,country:countryOf(pl)})}<p id="al-impact" class="cap muted"></p></div>
  <div class="dlg-f"><button class="btn btn-outline" data-kit-close>Отмена</button><button class="btn btn-primary" data-act="addlist-ok">Подтвердить добавление</button></div>`);
  if(bulk){$('#entry-plate').parentElement.hidden=true;$('#entry-country').parentElement.hidden=true}
  updateListImpact();
}
function updateListImpact(){
  const l=LBY[$('#al-l').value];
  $('#al-impact').textContent=l.type==='deny'?'Может повлиять на решение о въезде.':l.hidden?'Совпадение увидят только назначенные получатели.':'Действия при совпадении: '+l.actions;
}
function dlgListSettings(){
  const l=LBY[S.list.sel];if(!canEditLists())return;
  dlg(`<div class="dlg-h"><h2 class="dialog-title">Настройки · ${esc(l.name)}</h2></div><div class="dlg-b col">
  ${[['prio','Приоритет'],['sound','Звук'],['recipients','Получатели'],['actions','Действия']].map(([k,v])=>`<div><label class="label" for="ls-${k}">${v}</label><input class="field" id="ls-${k}" ${k==='prio'?'type="number" min="1" max="100"':'type="text"'} value="${esc(l[k])}"></div>`).join('')}
  <div><label class="label" for="ls-reason">Основание изменения</label><input class="field" id="ls-reason"></div>
  <p id="ls-preview" class="cap muted"></p></div><div class="dlg-f"><button class="btn btn-outline" data-kit-close>Отмена</button><button class="btn btn-primary" data-act="list-settings-ok" data-id="${l.id}">Сохранить настройки</button></div>`);
  previewListSettings();
}
function previewListSettings(){
  $('#ls-preview').textContent='Пример совпадения · приоритет '+$('#ls-prio').value+' · звук '+$('#ls-sound').value+' · получатели '+$('#ls-recipients').value+' · действия '+$('#ls-actions').value;
}
function parseCsv(text){
  const first=text.replace(/^\uFEFF/,'').split(/\r?\n/,1)[0],sep=first.includes(';')?';':',';
  const rows=[];let row=[],cell='',quoted=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];if(c==='\uFEFF'&&i===0)continue;
    if(c==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++}else quoted=!quoted}
    else if(!quoted&&(c===sep||c==='\n'||c==='\r')){
      row.push(cell.trim());cell='';
      if(c!==sep){if(row.some(Boolean))rows.push(row);row=[];if(c==='\r'&&text[i+1]==='\n')i++}
    }else cell+=c;
  }
  if(quoted)throw Error('Незакрытые кавычки в CSV');
  row.push(cell.trim());if(row.some(Boolean))rows.push(row);return rows;
}
async function readXlsx(file){
  const bytes=new Uint8Array(await file.arrayBuffer()),view=new DataView(bytes.buffer);
  let end=bytes.length-22;
  while(end>=Math.max(0,bytes.length-65557)&&view.getUint32(end,true)!==0x06054b50)end--;
  if(end<0||view.getUint32(end,true)!==0x06054b50)throw Error('Не удалось прочитать книгу XLSX');
  const files=new Map(),decode=new TextDecoder();
  let at=view.getUint32(end+16,true);
  for(let i=0;i<view.getUint16(end+10,true);i++){
    if(view.getUint32(at,true)!==0x02014b50)throw Error('Повреждён каталог XLSX');
    const nameLen=view.getUint16(at+28,true),name=decode.decode(bytes.subarray(at+46,at+46+nameLen));
    files.set(name,{method:view.getUint16(at+10,true),size:view.getUint32(at+20,true),offset:view.getUint32(at+42,true)});
    at+=46+nameLen+view.getUint16(at+30,true)+view.getUint16(at+32,true);
  }
  async function xml(name){
    const f=files.get(name);if(!f)return null;
    const start=f.offset+30+view.getUint16(f.offset+26,true)+view.getUint16(f.offset+28,true);
    const data=bytes.subarray(start,start+f.size);
    const output=f.method===0?data:f.method===8?await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer():null;
    if(!output)throw Error('Неподдерживаемое сжатие XLSX');
    return new DOMParser().parseFromString(decode.decode(output),'application/xml');
  }
  const workbook=await xml('xl/workbook.xml'),relationships=await xml('xl/_rels/workbook.xml.rels');
  const sheetId=workbook?.querySelector('sheet')?.getAttribute('r:id');
  const target=[...relationships?.querySelectorAll('Relationship')||[]].find(r=>r.getAttribute('Id')===sheetId)?.getAttribute('Target');
  const path=target?new URL(target,'https://xlsx.local/xl/').pathname.slice(1):'xl/worksheets/sheet1.xml';
  const sheet=await xml(path),shared=[...(await xml('xl/sharedStrings.xml'))?.querySelectorAll('si')||[]].map(n=>[...n.querySelectorAll('t')].map(t=>t.textContent).join(''));
  if(!sheet)throw Error('В книге нет листа');
  return [...sheet.querySelectorAll('row')].map(row=>{
    const values=[];
    row.querySelectorAll('c').forEach(cell=>{
      const address=cell.getAttribute('r')||'A',column=address.match(/^[A-Z]+/)[0];
      const index=[...column].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0)-1;
      const value=cell.querySelector('v')?.textContent||'';
      values[index]=cell.getAttribute('t')==='s'?shared[+value]:cell.getAttribute('t')==='inlineStr'?[...cell.querySelectorAll('t')].map(t=>t.textContent).join(''):value;
    });return values;
  });
}
async function setImportFile(file){
  const model=S.import;
  try{
    if(file.size>5*1024*1024)throw Error('Размер файла должен быть до 5 МБ');
    let rows;
    if(/\.xlsx$/i.test(file.name))rows=await readXlsx(file);
    else {
      const bytes=await file.arrayBuffer();
      let text;
      try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes)}catch{text=new TextDecoder('windows-1251').decode(bytes)}
      rows=parseCsv(text);
    }
    if(S.import!==model||!$('#dlg').open||!$('#import-file'))return;
    if(rows.length<2)throw Error('В файле нужны заголовки и хотя бы одна строка');
    importData(file.name,rows);renderImport();
  }catch(e){if($('#import-file')&&S.import===model)fieldError('import-file',e.message)}
}
const IMPORT_COLS={pl:['ГРЗ','Номер','plate','grz'],country:['Страна','country'],owner:['Владелец','owner'],reason:['Основание','reason']};
function importData(name,rows){
  const [head,...data]=rows;
  Object.assign(S.import,{name,head,rows:data,map:Object.fromEntries(Object.entries(IMPORT_COLS).map(([k,names])=>[k,head.findIndex(h=>names.some(n=>n.toLowerCase()===h?.toLowerCase()))]))});
}
function importPlan(){
  const M=S.import,seen=new Set(),existing=new Map(listRecords(M.id).map(e=>[e.country+'|'+e.pl,e]));
  const plan={add:[],update:[],duplicates:[],errors:[]};
  if(M.map.pl<0)return plan;
  M.rows.forEach((row,i)=>{
    const get=k=>String(row[M.map[k]]??'').trim();
    const raw=get('pl'),country=get('country').toUpperCase()||countryOf(raw),reason=get('reason');
    const pl=plateKey(raw,country),owner=get('owner'),key=country+'|'+pl;
    if(!validPlate(raw,country,true)||!reason){plan.errors.push({i:i+2,raw,message:!reason?'Нет основания':'Неверный формат ГРЗ'});return}
    const old=existing.get(key),entry={list:M.id,pl,country,reason,owner};
    if(seen.has(key)){plan.duplicates.push(entry);return}
    seen.add(key);
    if(!old)plan.add.push(entry);
    else if(M.policy==='update'&&(old.owner!==owner||old.reason!==reason))plan.update.push(entry);
    else plan.duplicates.push(entry);
  });
  return plan;
}
function renderImport(){
  const M=S.import,p=importPlan();
  $('#import-preview').innerHTML=`<strong>Предпросмотр · ${esc(M.name)}</strong><div class="grid2">${Object.entries(IMPORT_COLS).map(([k,n])=>`<label class="col">${n[0]}<select class="field" data-import-map="${k}"><option value="-1">Не сопоставлено</option>${Array.from(M.head,(h,i)=>`<option value="${i}" ${M.map[k]===i?'selected':''}>${esc(h||'Столбец '+(i+1))}</option>`).join('')}</select></label>`).join('')}</div>
  <label class="col">Дубли<select class="field" id="import-policy"><option value="skip">Пропустить</option><option value="update" ${M.policy==='update'?'selected':''}>Обновить владельца и основание</option></select></label>
  <div class="row wrap"><span>Новые: ${p.add.length}</span><span>Изменённые: ${p.update.length}</span><span>Дубли: ${p.duplicates.length}</span><span>Ошибки: ${p.errors.length}</span></div>
  ${p.errors.slice(0,10).map(e=>`<div class="cap">Строка ${e.i} · ${esc(e.raw||'—')} · ${e.message}</div>`).join('')}
  <span class="cap muted">Строки с ошибками пропускаются. Ключ — страна и ГРЗ.</span>`;
  $('#import-apply').disabled=!(p.add.length+p.update.length);
  $('#import-apply').textContent='Применить · '+(p.add.length+p.update.length);
}
function dlgImport(){
  if(!canEditLists())return;
  const id=S.list.sel, e=listRecords(id)[0];
  S.import={id,policy:'skip'};
  importData('Демо CSV',[['ГРЗ','Страна','Владелец','Основание'],[e?.pl||'А321ВС77','RU','Новый владелец','Уточнение'],['Х456СТ199','RU','Логистика','Заявка 24'],['А12ВС77','RU','—','Заявка 25']]);
  dlg(`<div class="dlg-h"><h2 class="dialog-title">Импорт · ${esc(LBY[id].name)}</h2></div><div class="dlg-b col"><div><label class="label" for="import-file">Файл CSV или XLSX · первый лист</label><input id="import-file" class="field" type="file" accept=".csv,.xlsx"></div><button class="btn btn-outline" data-act="import-template">Скачать шаблон CSV</button><div id="import-preview" class="col"></div></div>
  <div class="dlg-f"><button class="btn btn-outline" data-kit-close>Отмена</button><button class="btn btn-primary" id="import-apply" data-act="import-ok">Применить</button></div>`);
  renderImport();
}
function dlgReject(){
  const a=selectedAlert();if(!a)return;
  dlg(`<div class="dlg-h"><h2 class="dialog-title">Отклонить срабатывание</h2></div><div class="dlg-b">
   <div><label class="label" data-required for="r-r">Причина</label><select class="field" id="r-r"><option value="">Выберите причину</option><option>Ошибка распознавания</option><option>Другой регион</option><option>Запись устарела</option><option>ТС проверено на месте</option></select><span class="helper" id="r-err"></span></div>
   <div><label class="label" for="r-comment">Комментарий</label><input class="field" id="r-comment" value="${esc(a.draft||'')}"></div></div>
   <div class="dlg-f"><button class="btn btn-outline" data-kit-close>Отмена</button><button class="btn btn-primary" data-act="areject-ok" data-id="${a.id}">Отклонить</button></div>`)}

/* ================= actions ================= */
function decideCurrent(id,kind,reason){
  const p=passage(id);
  if(!p||!reason||S.kpp.pending.find(x=>x.point===p.point)!==p||kind==='allow'&&p.recommendation==='deny')return false;
  S.kpp.pending.splice(S.kpp.pending.indexOf(p),1);
  p.decision=kind;p.src='operator';p.by=actor();p.reason=reason;
  S.kpp.last=S.kpp.lastBy[p.point]=p;S.kpp.quick=null;
  audit('Решение по проезду',p.id,{decision:kind,reason});
  sendBarrier(p);if(S.route==='kpp')rerender();
  return true;
}
function countrySelect(id,selected='RU'){
  return `<select class="field" id="${id}" aria-label="Страна">${['RU','KZ','BY'].map(c=>`<option ${c===selected?'selected':''}>${c}</option>`).join('')}</select>`;
}
function cacheLocalLists(){
  S.kpp.cachedLists=structuredClone(LISTS.filter(l=>l.type==='allow').flatMap(l=>listRecords(l.id)));
}
function recheck(p){

  const day=isoDate(NOW()),pl=effectivePlate(p);
  const records=S.offline?S.kpp.cachedLists:LISTS.flatMap(l=>listRecords(l.id));
  const hits=(records||[]).filter(e=>{
    const l=LBY[e.list];const key=plateKey(e.pl,e.country);
    if(!pl||!e.reason||e.country!==p.country||e.from&&e.from>day||e.to&&e.to<day||e.point&&e.point!==p.point)return false;
    if(S.offline&&l.type!=='allow')return false;
    return key===pl||(/[?*]/.test(key)&&plateMatch(key,pl,false));
  }).sort((a,b)=>LBY[b.list].prio-LBY[a.list].prio||Number(LBY[b.list].type==='deny')-Number(LBY[a.list].type==='deny'));
  p.lists=[...new Set(hits.map(e=>e.list))];
  const type=p.lists.map(id=>LBY[id]).find(l=>!l.hidden&&l.type!=='wanted')?.type;
  p.recommendation=type==='deny'?'deny':['allow','guest','info'].includes(type)?'allow':'operator';
}
const A={
  'ds-reset':()=>{S.ds='data';$('#pp-state').value='data';rerender()},
  lane:el=>{S.kpp.lane=el.dataset.id;S.kpp.quick=null;rerender()},
  'quick-pass':el=>decideCurrent(el.dataset.id,'allow',REASONS_OPEN[+el.dataset.i]),
  decide:el=>dlgDecide(el.dataset.d),
  'decide-ok':el=>{const r=$('#d-r').value,c=$('#d-c').value.trim();if(!r||r==='Другое'&&!c){fieldError(r?'d-c':'d-r',r?'Опишите причину':'Укажите причину');return}if(decideCurrent(el.dataset.id,el.dataset.d,[r,c].filter(Boolean).join(' · ')))$('#dlg').close()},
  fix:el=>dlgFix(passage(el.dataset.id)),
  'fix-ok':el=>{
    const p=passage(el.dataset.id),country=$('#f-country').value,raw=$('#f-v').value;
    if(!validPlate(raw,country)){fieldError('f-v','ГРЗ не соответствует шаблону страны');return}
    const value=plateKey(raw,country);$('#dlg').close();
    if(!p||value===effectivePlate(p)&&country===p.country)return;
    const previous=p.recommendation||p.decision,lists=[...p.lists];
    p.originalCountry??=p.country;
    p.corrected=value;p.country=country;p.correctedAt=NOW();p.correctedBy=actor();recheck(p);
    audit('Исправление ГРЗ',p.id,{original:p.raw,value,recommendation:p.recommendation});
    const changedLists=p.lists.filter(id=>!lists.includes(id)&&['deny','wanted'].includes(LBY[id].type));
    changedLists.forEach(id=>alertFor(p,id,'Исправление ГРЗ'));
    if(previous!==p.recommendation&&!changedLists.length)alertFor(p,'recheck','Изменилось решение после исправления ГРЗ');
    if(previous!==p.recommendation)toast(`ГРЗ исправлен · ${esc(value)} · рекомендация пересчитана`);
    S.kpp.quick=null;rerender();
  },
  guest:()=>dlgGuest(activePassage()),
  'guest-ok':el=>{
    const p=passage(el.dataset.id),value=$('#g-pl').value,country=countryOf(value);
    if(!p||p!==S.kpp.pending.find(x=>x.point===p.point)||S.offline)return;
    if(!validPlate(value,country)){fieldError('g-pl','Укажите действительный ГРЗ');return}
    const pl=plateKey(value,country);
    if(pl!==effectivePlate(p)){p.corrected=pl;p.correctedAt=NOW();p.correctedBy=actor();p.country=country;recheck(p)}
    if(p.recommendation==='deny'){fieldError('g-pl','Совпадение с запрещающим списком');return}
    const entry={list:'guest',pl,country,owner:'Гость',org:'Пригласивший',until:'сегодня',make:p.make,model:p.model,reason:'Оформлен на КПП'};
    saveListEntry(entry);p.lists=[...new Set([...p.lists,'guest'])];$('#dlg').close();decideCurrent(p.id,'allow','Гостевой пропуск оформлен на месте');
  },
  addlist:el=>dlgAddList(el.dataset.p),
  'addlist-ok':()=>{
    const s=S.addList,list=$('#al-l').value,values=entryValues({bulk:!!s.passages});
    if(!values||!canEditLists()||!s.choices.some(l=>l.id===list))return;
    const keys=s.passages?s.passages.map(p=>({pl:effectivePlate(p),country:p.country})):[values],existing=new Set(listRecords(list).map(e=>e.country+'|'+e.pl));
    let count=0;
    for(const {pl,country} of keys){
      const key=country+'|'+pl;
      if(existing.has(key))continue;
      saveListEntry({...values,list,pl,country,source:s.source});existing.add(key);count++;
    }
    $('#dlg').close();toast('Добавлено записей: '+count);rerender();
  },
  'sheet-close':()=>closeSheet(),
  'alert-tab':el=>{S.aTab=el.dataset.id;S.alertSel=null;rerender()},
  'alert-clear':()=>{S.alertSite='';rerender()},
  'alert-open':el=>{S.alertSel=el.dataset.id;S.aTab='open';S.alertSite='';if(S.route==='alerts')rerender();else location.hash='#alerts'},
  asel:el=>{S.alertSel=el.dataset.id;rerender()},
  atake:()=>{const a=selectedAlert();if(!a||!['new','transferred'].includes(a.status))return;a.status='in_progress';a.assignee=actor();alertRecord(a,'Взято в работу');rerender()},
  aconfirm:()=>{
    const a=selectedAlert();if(!a)return;
    dlg(`<div class="dlg-h"><h2 class="dialog-title">Подтвердить совпадение</h2></div><div class="dlg-b">При подтверждении · ${esc(listMacros(a).filter(m=>!a.executed?.includes(m)).join(', ')||'без дополнительных команд')}. Выполнение имитируется.</div><div class="dlg-f"><button class="btn btn-outline" data-kit-close>Отмена</button><button class="btn btn-primary" data-act="aconfirm-ok" data-id="${a.id}">Подтвердить</button></div>`);
  },
  'alert-macro':el=>{
    const a=selectedAlert(),macro=a&&listMacros(a)[+el.dataset.i];if(!a||!isOpen(a)||!macro||!maySeeHidden()||a.executed?.includes(macro))return;
    dlg(`<div class="dlg-h"><h2 class="dialog-title">${esc(macro)} · имитация</h2></div><div class="dlg-b">Показать результат команды для выбранного срабатывания?</div><div class="dlg-f"><button class="btn btn-outline" data-kit-close>Отмена</button><button class="btn btn-primary" data-act="alert-macro-ok" data-id="${a.id}" data-i="${el.dataset.i}">Выполнить</button></div>`);
  },
  'alert-macro-ok':el=>{
    const a=visibleAlerts().find(x=>x.id===el.dataset.id),macro=a&&listMacros(a)[+el.dataset.i];if(!a||!isOpen(a)||!macro||!maySeeHidden()||a.executed?.includes(macro))return;
    a.macroResult=a.macroFail?'Ошибка выполнения':'Выполнено (имитация)';if(!a.macroFail)(a.executed??=[]).push(macro);
    alertRecord(a,a.macroResult,macro);$('#dlg').close();rerender();
  },
  'aconfirm-ok':el=>{$('#dlg').close();finishAlert(visibleAlerts().find(a=>a.id===el.dataset.id),'confirmed')},
  areject:()=>dlgReject(),
  'areject-ok':el=>{const r=$('#r-r').value;if(!r){fieldError('r-r','Причина обязательна');return}const a=visibleAlerts().find(x=>x.id===el.dataset.id);if(a&&$('#r-comment').value.trim())a.draft=$('#r-comment').value.trim();$('#dlg').close();finishAlert(a,'rejected',r)},
  atransfer:()=>{const a=selectedAlert();if(!a)return;a.status='transferred';a.esc=a.assignee=ESC_TO;alertRecord(a,'Передано',a.assignee);rerender()},
  aundo:()=>{const a=selectedAlert();if(a?.undoUntil>Date.now()&&!a.macroResult){a.status='in_progress';a.undoUntil=0;alertRecord(a,'Реакция отменена');S.aTab='open';rerender()}},
  areopen:()=>{
    const a=selectedAlert();if(!a)return;
    dlg(`<div class="dlg-h"><h2 class="dialog-title">Вернуть в работу</h2></div><div class="dlg-b"><label class="label" for="a-reopen-reason">Причина</label><input id="a-reopen-reason" class="field"></div><div class="dlg-f"><button class="btn btn-outline" data-kit-close>Отмена</button><button class="btn btn-primary" data-id="${a.id}" data-act="areopen-ok">Вернуть</button></div>`);
  },
  'areopen-ok':el=>{const a=visibleAlerts().find(x=>x.id===el.dataset.id),r=$('#a-reopen-reason').value.trim();if(!r){fieldError('a-reopen-reason','Укажите причину');return}if(!a)return;$('#dlg').close();a.status='in_progress';a.assignee=actor();a.undoUntil=0;alertRecord(a,'Возвращено в работу',r);S.aTab='open';rerender()},
  vehicle:el=>{const p=passage(el.dataset.id);if(p)openVehicle(effectivePlate(p),p.id)},
  'archive-play':el=>{
    if(archiveTimer){clearInterval(archiveTimer);archiveTimer=null;el.textContent='Воспроизвести демо';return}
    const input=$('#archive-time');
    if(+input.value===20)input.value=-10;
    el.textContent='Пауза';
    archiveTimer=setInterval(()=>{
      input.value=+input.value+1;$('#archive-offset').textContent=input.value+' с';
      if(+input.value===20){clearInterval(archiveTimer);archiveTimer=null;el.textContent='Воспроизвести демо'}
    },500);
  },
  'vehicle-pin':()=>{
    const v=S.vehicle;if(!v)return;
    const i=v.pins.findIndex(x=>x.key===v.key);
    if(i>=0)v.pins.splice(i,1);
    else {if(v.pins.length>=2)v.pins.shift();v.pins.push({key:v.key,pl:v.pl,id:v.id})}
    openVehicle(v.pl,v.id);
  },
  'vehicle-pin-open':el=>{const v=S.vehicle?.pins.find(x=>x.key===el.dataset.key);if(v)openVehicle(v.pl,v.id)},
  'vehicle-note':()=>{
    const v=S.vehicle,value=$('#v-note').value.trim();if(!value){fieldError('v-note','Введите заметку');return}
    (S.notes[v.key]??=[]).unshift({actor:actor(),at:NOW(),text:value});audit('Добавлена заметка',v.key);openVehicle(v.pl,v.id);
  },
  video:el=>openVehicle(el.dataset.p),
  route:el=>{closeSheet();S.inv.target=el.dataset.p||'';S.inv.tool='route';S.inv.ran=false;if(S.route==='inv')rerender();else location.hash='#inv'},
  chip:el=>{const k=el.dataset.k;S.j.chips[k]=!S.j.chips[k];journalChanged(true)},
  jreset:()=>{Object.assign(S.j,{q:'',fuzzy:false,chips:{},point:'',site:'',onlyIds:null,context:'',period:'day'});journalChanged(true)},
  pg:el=>{S.j.page+=+el.dataset.d;$('#j-res').innerHTML=jResults()},
  jsort:el=>{const k=el.dataset.k;S.j.direction=S.j.sort===k?-S.j.direction:k==='time'?-1:1;S.j.sort=k;S.j.page=0;$('#j-res').innerHTML=jResults()},
  'journal-preview':el=>{S.j.preview=el.dataset.id;$('#j-res').innerHTML=jResults()},
  'preview-close':()=>{S.j.preview=null;$('#j-res').innerHTML=jResults()},
  'journal-clear':()=>{S.j.selected.clear();$('#j-res').innerHTML=jResults()},
  'journal-addlist':()=>dlgAddList('',{passages:jFilter().filter(p=>S.j.selected.has(p.id)&&effectivePlate(p))}),
  'journal-columns':()=>dlg(`<div class="dlg-h"><h2 class="dialog-title">Колонки журнала</h2></div><div class="dlg-b col">${JOURNAL_COLUMNS.map(([k,v])=>`<label class="choice"><input class="check" type="checkbox" name="j-col" value="${k}" ${S.j.columns.includes(k)?'checked':''}>${v}</label>`).join('')}</div><div class="dlg-f"><button class="btn btn-outline" data-kit-close>Отмена</button><button class="btn btn-primary" data-act="journal-columns-ok">Применить</button></div>`),
  'journal-columns-ok':()=>{const cols=$$('input[name=j-col]:checked').map(el=>el.value);S.j.columns=cols.length?cols:['plate','time'];$('#dlg').close();$('#j-res').innerHTML=jResults()},
  savesearch:()=>{
    const J=S.j,id=Date.now().toString(36)+S.searches.length;
    const query={q:J.q,fuzzy:J.fuzzy,chips:{...J.chips},point:J.point,site:J.site,period:J.period,from:J.from,to:J.to,onlyIds:J.onlyIds?.slice(),context:J.context};
    S.searches.unshift({id,name:J.q||J.context||'Проезды · '+hms(NOW()),query,enabled:true,hits:[]});J.showSearches=true;rerender();
  },
  searches:()=>{S.j.showSearches=!S.j.showSearches;rerender()},
  'search-toggle':el=>{const s=S.searches.find(x=>x.id===el.dataset.id);s.enabled=!s.enabled;rerender()},
  'search-apply':el=>{const s=S.searches.find(x=>x.id===el.dataset.id);Object.assign(S.j,s.query,{chips:{...s.query.chips}});journalChanged(true)},
  'search-delete':el=>{S.searches=S.searches.filter(s=>s.id!==el.dataset.id);rerender()},
  export:el=>exportJournal(jFilter().filter(p=>!el.dataset.selected||S.j.selected.has(p.id)),el.dataset.format),
  tool:el=>{S.inv.tool=el.dataset.k;S.inv.ran=false;S.inv.error='';S.inv.mapFocus=null;rerender()},
  'inv-add':()=>{const I=S.inv,base=I.params.at(-1),point=POINTS.find(p=>!I.params.some(q=>q.point===p.id));if(point){I.params.push({...base,point:point.id});I.ran=false;rerender()}},
  'inv-remove':el=>{S.inv.params.splice(+el.dataset.i,1);S.inv.ran=false;rerender()},
  'inv-map-point':el=>{
    const I=S.inv,id=el.dataset.id;
    if(I.ran){I.mapFocus=I.mapFocus===id?null:id;refreshInv();return}
    if(I.tool==='poi')I.params[0].point=id;
    else if(I.tool==='common'){
      const i=I.params.findIndex(p=>p.point===id);
      if(i>=0&&I.params.length>2)I.params.splice(i,1);
      else if(i<0)I.params.push({...I.params.at(-1),point:id});
    }
    rerender();
  },
  'inv-map-clear':()=>{S.inv.mapFocus=null;refreshInv()},
  run:()=>{
    const I=S.inv,pointTools=['common','poi'].includes(I.tool),params=I.tool==='poi'?I.params.slice(0,1):I.params;
    const c=CASES.find(x=>x.id===I.caseId);
    I.executedBasis=I.basis==='case'?(c?c.id+' · '+c.name:''):I.purpose.trim();
    const ranges=pointTools?params:[I];
    I.error=!I.executedBasis?'Укажите дело или основание':ranges.some(p=>!p.from||!p.to||p.from>p.to)?'Проверьте начало и конец окна времени':I.tool==='common'&&new Set(params.map(p=>p.point)).size!==params.length?'Точки запроса должны различаться':'';
    if(I.error){I.ran=false;rerender();$('#inv-p, #inv-case')?.setAttribute('aria-invalid','true');return}
    I.results=invRows(I);I.ran=true;I.sel=0;I.mapFocus=null;
    audit('Расчёт расследования',I.tool,{basis:I.executedBasis,type:I.basis,params:structuredClone(params),from:I.from,to:I.to,target:I.target,radius:I.radius,interval:I.minutes,min:I.min,speed:I.speed});
    rerender();
  },
  isel:el=>{S.inv.sel=+el.dataset.i;S.inv.mapFocus=null;refreshInv()},
  tocase:el=>{
    if(S.role!=='analyst')return;
    const rows=selectedCaseRows(el);if(!rows.length)return;
    S.caseRows=rows;
    dlg(`<div class="dlg-h"><h2 class="dialog-title">Добавить в дело</h2></div><div class="dlg-b col"><span>Проездов: ${rows.length}</span><select class="field" id="case-target" aria-label="Дело">${CASES.map(c=>`<option value="${c.id}">${c.id} · ${esc(c.name)}</option>`).join('')}</select></div><div class="dlg-f"><button class="btn btn-outline" data-kit-close>Отмена</button><button class="btn btn-primary" data-act="tocase-ok">Добавить</button></div>`);
  },
  'tocase-ok':()=>{
    if(S.role!=='analyst')return;
    const id=$('#case-target').value,items=S.cases[id]??=[];
    const ids=S.caseRows.map(p=>p.id).filter(i=>!items.includes(i));items.push(...new Set(ids));S.cases[id]=items;
    audit('Материалы дела',id,{passages:ids});$('#dlg').close();toast('Добавлено в дело № '+id+' · '+new Set(ids).size);
  },
  towanted:()=>{const r=S.inv.results[S.inv.sel];if(r&&maySeeHidden())dlgAddList(r.plate,{wanted:true,source:r.ps.map(p=>p.id)})},
  evidence:async el=>{
    const ps=selectedCaseRows(el);if(!ps.length)return;
    try{
      const data=await evidencePackage(ps,S.route==='inv'?S.inv.executedBasis:null);
      download('materialy-lpr.zip',data,'application/zip');audit('Выгрузка демо-материалов','evidence',{passages:ps.map(p=>p.id)});
    }catch(error){toast(esc(error.message),'alarm')}
  },
  'verify-start':()=>{
    const rows=jFilter().filter(p=>p.plate&&p.conf<85&&!p.verified);
    S.verify={ids:rows.map(p=>p.id),index:0,ok:0,fixed:0,skipped:0};verifyView();
  },
  'verify-answer':el=>{
    const q=S.verify,k=el.dataset.k,p=passage(q.ids[q.index]);if(!p)return;
    if(k==='fixed'){
      const value=$('#verify-value').value;
      if(!validPlate(value,p.country)){fieldError('verify-value','Проверьте формат ГРЗ');return}
      if(plateKey(value,p.country)===effectivePlate(p)){fieldError('verify-value','Введите исправленный ГРЗ');return}
      const old=[...p.lists];p.corrected=plateKey(value,p.country);p.correctedBy=actor();p.correctedAt=NOW();recheck(p);
      p.lists.filter(id=>!old.includes(id)&&['deny','wanted'].includes(LBY[id].type)).forEach(id=>alertFor(p,id,'Проверка ГРЗ'));
      audit('Исправлен ГРЗ при проверке',p.id,{value:p.corrected});
    }
    if(k!=='skipped')p.verified=k;
    q[k]++;q.index++;$('#dlg').close();
    if(S.route==='journal')$('#j-res').innerHTML=jResults();alertPanel();verifyView();
  },
  lsel:el=>{S.list.sel=el.dataset.id;S.list.chip='';S.list.query='';S.list.page=0;S.list.selected.clear();rerender()},
  lchip:el=>{S.list.chip=S.list.chip===el.dataset.k?'':el.dataset.k;S.list.page=0;S.list.selected.clear();rerender()},
  'list-sort':el=>{const k=el.dataset.k;S.list.desc=S.list.sort===k?!S.list.desc:false;S.list.sort=k;S.list.page=0;$('#list-results').innerHTML=listResults()},
  'list-page':el=>{S.list.page+=+el.dataset.d;$('#list-results').innerHTML=listResults()},
  'list-clear':()=>{S.list.selected.clear();$('#list-results').innerHTML=listResults()},
  'list-export':()=>{
    const rows=listRecords(S.list.sel).filter(e=>S.list.selected.has(e.id));
    const cell=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
    download('spisok.csv','\ufeffГРЗ;Страна;Владелец;Основание\n'+rows.map(e=>[e.pl,e.country,e.owner,e.reason].map(cell).join(';')).join('\n'),'text/csv;charset=utf-8');
  },
  entry:el=>openEntry(el.dataset.id),
  'entry-save':el=>{
    if(!canEditLists())return;
    const rows=listRecords(S.list.sel),prior=rows.find(e=>e.id===el.dataset.id),v=entryValues();
    if(!prior||!v)return;
    if(rows.some(e=>e!==prior&&e.pl===v.pl&&e.country===v.country)){fieldError('entry-plate','Запись с таким ГРЗ и страной уже существует');return}
    const diff=Object.keys(v).filter(k=>v[k]!==prior[k]).map(k=>({field:k,before:prior[k],after:v[k]}));
    Object.assign(prior,v);prior.history.unshift({actor:actor(),at:NOW(),reason:v.reason,diff});audit('Обновлена запись',prior.id,{reason:v.reason,diff});
    closeSheet();rerender();
  },
  'entry-delete':el=>{
    if(!canEditLists())return;
    const e=listRecords(S.list.sel).find(x=>x.id===el.dataset.id);if(!e)return;
    dlg(`<div class="dlg-h"><h2 class="dialog-title">Удалить запись ${esc(e.pl)}?</h2></div><div class="dlg-b"><label class="label" for="delete-reason">Основание</label><input class="field" id="delete-reason"></div><div class="dlg-f"><button class="btn btn-outline" data-kit-close>Отмена</button><button class="btn btn-red" data-id="${e.id}" data-act="entry-delete-ok">Удалить</button></div>`);
  },
  'entry-delete-ok':el=>{
    if(!canEditLists())return;
    const reason=$('#delete-reason').value.trim(),rows=listRecords(S.list.sel),i=rows.findIndex(x=>x.id===el.dataset.id);
    if(!reason){fieldError('delete-reason','Укажите основание');return}
    if(i<0)return;
    const [entry]=rows.splice(i,1);S.list.selected.delete(entry.id);audit('Удалена запись',entry.id,{reason,plate:entry.pl});$('#dlg').close();closeSheet();rerender();
  },
  addentry:()=>dlgAddList(''),
  'list-settings':dlgListSettings,
  'list-settings-ok':el=>{
    if(!canEditLists())return;
    const l=LBY[el.dataset.id],prio=+$('#ls-prio').value,reason=$('#ls-reason').value.trim();
    if(!Number.isInteger(prio)||prio<1||prio>100){fieldError('ls-prio','Укажите целое число от 1 до 100');return}
    if(!reason){fieldError('ls-reason','Укажите основание');return}
    const next={prio,sound:$('#ls-sound').value,recipients:$('#ls-recipients').value,actions:$('#ls-actions').value};
    audit('Изменены настройки списка',l.id,{reason,diff:Object.entries(next).map(([k,after])=>({field:k,before:l[k],after})).filter(d=>d.before!==d.after)});
    Object.assign(l,next);$('#dlg').close();rerender();
  },
  import:dlgImport,
  'import-template':()=>download('shablon.csv','\ufeffГРЗ;Страна;Владелец;Основание\nА123ВС77;RU;Иванов;Заявка 1\n','text/csv;charset=utf-8'),
  'import-ok':()=>{
    if(!canEditLists())return;
    const p=importPlan();[...p.add,...p.update].forEach(saveListEntry);$('#dlg').close();toast('Импорт · новых '+p.add.length+' · обновлено '+p.update.length+' · ошибок '+p.errors.length);rerender();
  },
  'quality-show':el=>{S.ch.sel=el.dataset.id;S.ch.detail=true;rerender()},
  'quality-close':()=>{S.ch.detail=false;rerender()},
  'quality-sample':()=>{
    const c=channel(),pool=PASSAGES.filter(p=>p.point===c.pt&&p.plate);
    const sampled=pool.map(p=>({p,order:Math.random()})).sort((a,b)=>a.order-b.order).slice(0,50);
    S.verify={ids:sampled.map(x=>x.p.id),index:0,ok:0,fixed:0,skipped:0,sample:true};verifyView();
  },
  'channel-setup':el=>{
    if(S.role!=='admin')return;
    S.ch.sel=el.dataset.id;const c=channel();
    Object.assign(S.ch,{step:0,error:'',draft:structuredClone(c.config||defaultConfig(c)),trial:null,trialMode:'day'});wizard();
  },
  step:el=>{const n=+el.dataset.i;if(n<0||n>S.ch.step)return;S.ch.step=n;S.ch.error='';wizard()},
  'zone-reset':()=>{S.ch.draft.zone=structuredClone(DEFAULT_POLYGON);S.ch.trial=null;wizard()},
  'channel-trial':()=>{S.ch.trial=runChannelTrial(channel(),S.ch.draft);S.ch.error='';wizard()},
  'wizard-next':()=>{
    const W=S.ch,c=channel();W.error=validateStep(W,c);if(W.error){wizard();return}
    if(W.step<6){W.step++;wizard();return}
    if(!W.trial||cfgCheck(c).some(q=>!q.ok))return;
    c.config=structuredClone(W.draft);c.role=W.draft.role;c.pt=W.draft.point;c.cn=W.draft.countries.join(', ');
    c.day=[W.trial.day,W.trial.day];c.night=[W.trial.night,W.trial.night];c.commissionedAt=NOW();
    audit('Канал введён в эксплуатацию',c.id,{baseline:W.trial});closeSheet();rerender();toast('Канал введён · базовые значения сохранены (имитация)');
  },
  vconfirm:(el,e)=>{e.stopPropagation(); el.closest('tr').querySelector('td:nth-child(6)').innerHTML='<span class="badge badge-success">Подтверждено</span>'; el.remove(); toast('Нарушение подтверждено')},
  report:()=>toast('Отчёт формируется — ссылка придёт на e-mail и появится в «Загрузках»'),
  'territory-detail':el=>{
    const k=el.dataset.k,T=territoryData();
    if(k==='alerts'){S.alertSite=S.site;S.aTab='open';location.hash='#alerts';return}
    if(k==='over'){$('#over').scrollIntoView({block:'start'});return}
    openJournalContext(T[k==='parking'?'parking':'visits'].map(v=>v.in.id),(k==='parking'?'Парковка':'ТС на территории сейчас')+' · '+SITES[S.site]);
  },
  'territory-point':el=>openJournalContext(null,'Последний час · '+PBY[el.dataset.id].short,el.dataset.id,'hour'),
  'quality-link':el=>{S.ch.sel=el.dataset.id;S.ch.detail=true;if(S.route==='channels')rerender();else location.hash='#channels'},
  'territory-remind':el=>{
    const ids=el.dataset.id?[el.dataset.id]:[...S.territory.selected];
    const visits=territoryData().over.filter(v=>ids.includes(v.in.id)&&v.in.lists.includes('guest')&&!S.territory.reminded.has(v.in.id));
    visits.forEach(v=>{S.territory.reminded.add(v.in.id);audit('Имитация напоминания пригласившему',v.in.id)});
    S.territory.selected.clear();toast('Напоминания пригласившим · имитация: '+visits.length);rerender();
  },
};
document.addEventListener('click',e=>{
  if(e.target.closest('[data-select-pass],[data-select-entry]'))return;
  const act=e.target.closest('[data-act]');
  if(act&&A[act.dataset.act]){ if(act.dataset.act!=='vconfirm'){} A[act.dataset.act](act,e); return }
  const go=e.target.closest('[data-go]'); if(go){location.hash='#'+go.dataset.go;return}
  const pl=e.target.closest('[data-plate]'); if(pl){openVehicle(pl.dataset.plate);return}
});
document.addEventListener('submit',e=>{
  if(e.target.id!=='j-range')return;
  e.preventDefault();const from=$('#j-from').value,to=$('#j-to').value;
  if(!from||!to||from>to){fieldError('j-to','Конец периода должен быть позже начала');return}
  Object.assign(S.j,{from,to});journalChanged(true);
});
$('#sheet-scrim').addEventListener('click',closeSheet);
$('#menu-btn').addEventListener('click',()=>$('#side').toggleAttribute('data-open'));
document.addEventListener('input',e=>{
  if(e.target.id==='archive-time')$('#archive-offset').textContent=e.target.value+' с';
  if(e.target.id==='inv-p')S.inv.purpose=e.target.value;
  if(e.target.id==='list-q'){S.list.query=e.target.value;S.list.page=0;S.list.selected.clear();$('#list-results').innerHTML=listResults()}
  if(e.target.id.startsWith('ls-')&&$('#ls-preview'))previewListSettings();
  if(e.target.id==='a-com'&&selectedAlert())selectedAlert().draft=e.target.value;
  if(e.target.id==='j-q'){S.j.q=e.target.value;journalChanged()}
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='al-l')updateListImpact();
  if(t.dataset.cfg){S.ch.draft[t.dataset.cfg]=t.type==='number'?(t.value===''?null:+t.value):t.value;S.ch.trial=null}
  if(t.dataset.cfgCountry){const d=S.ch.draft;d.countries=t.checked?[...new Set([...d.countries,t.dataset.cfgCountry])]:d.countries.filter(x=>x!==t.dataset.cfgCountry);S.ch.trial=null}
  if(t.dataset.coordinate){const [i,axis]=t.dataset.coordinate.split(':').map(Number);setVertex(i,axis,+t.value)}
  if(t.id==='cfg-cal'){S.ch.draft.calibration=t.checked;S.ch.trial=null;wizard()}
  if(t.id==='trial-mode'){S.ch.trialMode=t.value;S.ch.trial=null;wizard()}
  if(t.id==='site-select'){S.site=t.value;S.territory.selected.clear();rerender()}
  if(t.id==='role-select'){S.role=t.value;S.alertSel=null;closeSheet();$('#toasts').replaceChildren();rerender()}
  if(t.id==='territory-period'){S.territory.period=+t.value;rerender()}
  if(t.dataset.overId){if(t.checked)S.territory.selected.add(t.dataset.overId);else S.territory.selected.delete(t.dataset.overId);rerender()}
  if(t.id==='import-file'&&t.files.length)setImportFile(t.files[0]);
  if(t.dataset.importMap){S.import.map[t.dataset.importMap]=+t.value;renderImport()}
  if(t.id==='import-policy'){S.import.policy=t.value;renderImport()}
  if(t.dataset.selectEntry){if(t.checked)S.list.selected.add(t.dataset.selectEntry);else S.list.selected.delete(t.dataset.selectEntry);$('#list-results').innerHTML=listResults()}
  if(t.id==='j-fz'){S.j.fuzzy=t.checked;journalChanged()}
  if(t.id==='j-period'){
    S.j.period=t.value;
    if(t.value==='custom'&&!S.j.from)Object.assign(S.j,{from:dateField(new Date(Date.now()-86400000)),to:dateField(new Date(Date.now()+60000))});
    journalChanged(true);
  }
  if(t.dataset.selectPass){if(t.checked)S.j.selected.add(t.dataset.selectPass);else S.j.selected.delete(t.dataset.selectPass);$('#j-res').innerHTML=jResults()}
  if(t.id==='j-pt'){S.j.point=t.value;journalChanged()}
  if(t.id==='j-grp'){S.j.group=t.checked;S.j.page=0;$('#j-res').innerHTML=jResults()}
  if(t.id==='inv-heat'){S.inv.heat=t.checked;$('#inv-map').innerHTML=invMap()}
  if(t.id==='inv-basis'){S.inv.basis=t.value;S.inv.ran=false;rerender()}
  if(t.id==='inv-case'){S.inv.caseId=t.value;invalidateInv()}
  if(t.id==='inv-radius'){S.inv.radius=+t.value;S.inv.ran=false;rerender()}
  if(t.dataset.invPoint!==undefined){S.inv.params[+t.dataset.invPoint].point=t.value;invalidateInv()}
  if(t.dataset.invWindow!==undefined){S.inv.params[+t.dataset.invWindow][t.dataset.k]=t.value;invalidateInv()}
  if(t.dataset.invField){S.inv[t.dataset.invField]=t.type==='number'?Math.max(1,+t.value):t.value;invalidateInv()}
  if(t.id==='pp-state'){S.ds=t.value;rerender()}
  if(t.id==='pp-offline'){
    S.offline=t.checked;
    if(t.checked)S.kpp.synced=0;
    else {S.kpp.synced=S.buffer;S.buffer=0;S.kpp.syncAt=Date.now();cacheLocalLists()}
    rerender();
  }
  if(t.id==='k-lane')A.lane({dataset:{id:t.value}});
  if(t.id==='k-wait'){S.kpp.wait=Math.max(5,Math.min(600,+t.value));t.value=S.kpp.wait;tick()}
  if(t.id==='k-sound'){S.kpp.sound=t.checked;if(t.checked)signal()}
  if(t.id==='k-manual'){S.kpp.manual=t.checked;rerender()}
  if(t.id==='pp-big'){document.documentElement.classList.toggle('big',t.checked)}
});
document.addEventListener('kit:seg',e=>{if(e.target.id==='j-view'){S.j.view=e.detail;S.j.page=0;$('#j-res').innerHTML=jResults()}});
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#gsearch').focus();return}
  if(e.key==='Escape'&&$('#sheet').hasAttribute('data-open')) closeSheet();
  if(e.target.matches?.('[tabindex="0"][data-act]')&&['Enter',' '].includes(e.key)){e.preventDefault();A[e.target.dataset.act]?.(e.target,e);return}
  if($('#dlg').open&&$('#verify-value')&&(!e.target.matches?.('input,textarea,select')||e.altKey)&&/^[1-3]$/.test(e.key)){
    e.preventDefault();A['verify-answer']({dataset:{k:['ok','fixed','skipped'][+e.key-1]}});return;
  }
  if(S.route!=='kpp'||$('#dlg').open) return;
  if(e.target.matches?.('input,textarea,select,[contenteditable]')||e.repeat)return;
  const p=activePassage();
  if(p&&/^[1-4]$/.test(e.key)&&p.recommendation!=='deny'){e.preventDefault();S.kpp.quick={id:p.id,index:+e.key-1};rerender();return}
  if(e.key==='Escape'&&S.kpp.quick){S.kpp.quick=null;rerender();return}
  if(e.key==='Enter'&&S.kpp.quick?.id===p?.id&&p){e.preventDefault();decideCurrent(p.id,'allow',REASONS_OPEN[S.kpp.quick.index]);return}
  const m={F2:()=>dlgDecide('allow'),F4:()=>dlgDecide('deny'),F6:()=>dlgFix(),F8:()=>dlgGuest(p)}[e.key];
  if(m){e.preventDefault();m()}
});
$('#gsearch').addEventListener('keydown',e=>{if(e.key==='Enter'){Object.assign(S.j,{q:e.target.value,point:'',site:'',onlyIds:null,context:'',chips:{},period:'all',preview:null,page:0});S.j.selected.clear();e.target.blur();if(S.route==='journal')rerender();else location.hash='#journal'}});

/* tooltips for charts */
document.addEventListener('mousemove',e=>{const t=e.target.closest&&e.target.closest('[data-tip]');const tip=$('#tip');if(!t){tip.hidden=true;return}tip.textContent=t.dataset.tip;tip.hidden=false;const x=Math.min(e.clientX+12,innerWidth-tip.offsetWidth-8);tip.style.left=x+'px';tip.style.top=(e.clientY-36)+'px'});

/* live: timers + simulated passages (ТЗ: лента push) */
const ESC_TO='Петров А. В. (начальник СБ)', ESC_AFTER=60000; // LPR-ALR-05: [60] с
function tick(now=Date.now()){
  $$('[data-t0]').forEach(t=>{
    const elapsed=now-+t.dataset.t0;t.textContent=fmtAgo(elapsed);
    if(t.classList.contains('timer'))t.classList.toggle('late',elapsed>=(t.hasAttribute('data-wait')?S.kpp.wait*1000:ESC_AFTER));
  });
  $$('[data-escalation]').forEach(t=>{const remaining=+t.dataset.escalation+ESC_AFTER-now;t.textContent='До передачи '+fmtAgo(remaining);t.classList.toggle('late',remaining<=15000)});
  let changed=false;
  S.alerts.forEach(a=>{if(a.status==='new'&&!a.esc&&now-a.t0>=ESC_AFTER){a.status='transferred';a.esc=a.assignee=ESC_TO;alertRecord(a,'Эскалация',ESC_TO);changed=true}});
  if(changed){if(S.route==='alerts'&&!$('#dlg').open)rerender();else alertPanel()}
}
const SCRIPT=[['Е555КХ77'],['О777ОО99'],['Н321ОР777',{point:'k2'}],[null,{framePlate:'С456МР178',conf:0}],['Х909УУ50'],['В001АВ50',{conf:79,point:'k1out'}],['Т808ТТ199',{failCommand:true}]];
let si=0;
function simStep(pl,o={}){
  if(pl===undefined) [pl,o={}]=SCRIPT[si++%SCRIPT.length];
  const p=mkPassage(pl,o.point||'k1in',NOW(),o);recheck(p);p.decision=p.recommendation;
  PASSAGES.unshift(p);if(S.offline)S.buffer++;
  p.lists.filter(id=>['deny','wanted'].includes(LBY[id].type)).forEach(id=>alertFor(p,id));
  if(p.decision==='operator'){S.kpp.pending.push(p);S.kpp.newId=p.id;if(S.route==='kpp'&&p.point===S.kpp.lane)signal()}
  else {S.kpp.last=S.kpp.lastBy[p.point]=p;sendBarrier(p)}
  notifySearches(p);
  if(S.route==='kpp'&&!$('#dlg').open&&!document.activeElement?.matches('input,select,textarea'))rerender();else alertPanel();
  return p;
}
const SELFTEST=/[?&]selftest\b/.test(location.search);
if(SELFTEST) $('#pp-sim').checked=false;
setInterval(()=>tick(),1000);
setInterval(()=>{if($('#pp-sim').checked) simStep()},9000);
/* hooks for prototypes/src/selftest.js — not part of the product */
window.LPR={S,A,PASSAGES,ENTRIES,LBY,norm,plateMatch,lev1,jFilter,render,rerender,tick,simStep,closeSheet,ESC_AFTER,activePassage,effectivePlate,listRecords,territoryData,parseCsv,readXlsx,makeXlsx,makePdf,evidencePackage};

cacheLocalLists();
$('#fx-time').textContent=hm(NOW());
render();
})();
