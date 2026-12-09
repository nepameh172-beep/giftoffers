const tg=window.Telegram?.WebApp;tg?.ready();tg?.expand();
const $=id=>document.getElementById(id), key='goffers_v2_history';
let currency='Stars',hours=24,buttonColor='#20c86b';
const load=()=>{try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return[]}};
const save=x=>localStorage.setItem(key,JSON.stringify(x));
document.querySelectorAll('[data-amount]').forEach(b=>b.onclick=()=>{$('amount').value=b.dataset.amount});
document.querySelectorAll('[data-currency]').forEach(b=>b.onclick=()=>{currency=b.dataset.currency;document.querySelectorAll('[data-currency]').forEach(x=>x.classList.toggle('chosen',x===b))});
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-lang]').forEach(x=>x.classList.toggle('chosen',x===b))});
document.querySelectorAll('[data-hours]').forEach(b=>b.onclick=()=>{hours=Number(b.dataset.hours);document.querySelectorAll('[data-hours]').forEach(x=>x.classList.toggle('selected',x===b))});
document.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{buttonColor=b.dataset.color;document.querySelectorAll('[data-color]').forEach(x=>x.classList.toggle('selected',x===b));document.documentElement.style.setProperty('--accent',buttonColor)});
document.querySelectorAll('[data-bg]').forEach(b=>b.onclick=()=>{document.body.classList.toggle('light',b.dataset.bg==='light');document.querySelectorAll('[data-bg]').forEach(x=>x.classList.toggle('selected',x===b))});
$('theme').onclick=()=>{document.body.classList.toggle('light');$('theme').textContent=document.body.classList.contains('light')?'☾ Тёмная':'☼ Светлая'};
$('help').onclick=()=>{$('instructions').classList.toggle('hidden')};
function render(){const a=load();$('history').innerHTML='';if(!a.length){$('history').textContent='Пока нет созданных офферов.';$('history').className='empty';return}$('history').className='';a.forEach(o=>{const d=document.createElement('div');d.className='item';const b=document.createElement('strong');b.textContent=`${o.amount} ${o.currency} · ${o.hash}`;const s=document.createElement('small');s.textContent=`Создан: ${new Date(o.created).toLocaleString('ru-RU')} · срок: ${o.hours} ч · демо-код`;d.append(b,s);$('history').append(d)})}
$('refresh').onclick=render;
$('create').onclick=()=>{const amount=Number($('amount').value);if(!Number.isFinite(amount)||amount<=0){tg?.showAlert?.('Укажи сумму больше нуля');return}const link=$('giftLink').value.trim();if(link&&!/^https:\/\//i.test(link)){tg?.showAlert?.('Ссылка должна начинаться с https://');return}
const o={hash:'GO-'+crypto.randomUUID().replaceAll('-','').slice(0,12).toUpperCase(),amount,currency,hours,link,created:new Date().toISOString(),expires:new Date(Date.now()+hours*3600000).toISOString()};
const a=load();a.unshift(o);save(a.slice(0,30));$('result').classList.remove('hidden');$('result').innerHTML='<b>Демо-оффер создан</b><div class="hash"></div><button class="copy">Копировать код</button><small class="hint">Код — только идентификатор записи. Он не подтверждает оплату, владение или передачу подарка.</small>';$('result').querySelector('.hash').textContent=o.hash;$('result').querySelector('.copy').onclick=async()=>{try{await navigator.clipboard.writeText(o.hash);tg?.showAlert?.('Код скопирован')}catch{tg?.showAlert?.('Не удалось скопировать код')}};render()};
render();
