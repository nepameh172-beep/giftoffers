const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
  document.getElementById('connection').textContent = 'Telegram Mini App';
  document.documentElement.style.setProperty('--bg', tg.themeParams?.bg_color || '#111a23');
}
const $ = (id) => document.getElementById(id);
const storageKey = 'giftoffers_demo_offers';
const getOffers = () => { try { return JSON.parse(localStorage.getItem(storageKey) || '[]'); } catch { return []; } };
const saveOffers = (items) => localStorage.setItem(storageKey, JSON.stringify(items));

document.querySelectorAll('.tab').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach(x => x.classList.toggle('active', x === btn));
  document.querySelectorAll('.panel').forEach(x => x.classList.toggle('hidden', x.id !== btn.dataset.tab));
  if (btn.dataset.tab === 'offers') renderOffers();
}));

$('offerForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const amount = $('amount').value.trim();
  if (!amount) return;
  const offer = {
    id: 'GO-' + crypto.randomUUID().replaceAll('-', '').slice(0, 10).toUpperCase(),
    type: $('type').value,
    amount,
    details: $('details').value.trim(),
    createdAt: new Date().toISOString(),
    status: 'Создан (демо)'
  };
  const items = getOffers();
  items.unshift(offer);
  saveOffers(items);
  $('created').classList.remove('hidden');
  $('created').innerHTML = `<strong>Оффер создан</strong><div class="code"></div><button class="copy" type="button">Копировать код</button><p class="notice">Это демонстрационный идентификатор, не подтверждение сделки.</p>`;
  $('created').querySelector('.code').textContent = offer.id;
  $('created').querySelector('.copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(offer.id); tg?.showAlert?.('Код скопирован'); }
    catch { $('created').querySelector('.copy').textContent = offer.id; }
  });
  $('offerForm').reset();
});
function renderOffers() {
  const items = getOffers();
  if (!items.length) { $('offerList').className = 'empty'; $('offerList').textContent = 'Пока нет созданных предложений.'; return; }
  $('offerList').className = '';
  $('offerList').innerHTML = items.map(o => `<article class="offer"><b></b><small></small><p class="notice"></p></article>`).join('');
  [...$('offerList').children].forEach((el, i) => {
    const o = items[i];
    el.querySelector('b').textContent = `${o.type} · ${o.amount}`;
    el.querySelector('small').textContent = `${o.id} · ${new Date(o.createdAt).toLocaleString('ru-RU')}`;
    el.querySelector('p').textContent = o.status + (o.details ? ' · ' + o.details : '');
  });
}
$('clearData').addEventListener('click', () => {
  if (confirm('Удалить локальную демо-историю?')) { saveOffers([]); renderOffers(); }
});
