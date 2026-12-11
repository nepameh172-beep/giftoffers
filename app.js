const tg = window.Telegram?.WebApp;
tg?.ready();
tg?.expand();

const API = 'https://giftoffers.lunafy.dev/api';

// Отдельная история для каждого Telegram-аккаунта.
const telegramUserId = tg?.initDataUnsafe?.user?.id;
const HISTORY_KEY = telegramUserId
  ? `giftoffers_history_v1_user_${telegramUserId}`
  : null;

const $ = id => document.getElementById(id);

let currency = 'Stars';
let hours = 24;
let buttonColor = '#20c86b';
let language = 'RU';
let background = 'dark';

const TEXT = {
  RU: {
    empty: 'Пока нет созданных офферов.',
    created: 'Демо-оффер создан',
    copy: 'Копировать команду',
    copied: 'Команда скопирована',
    copyFail: 'Не удалось скопировать',
    disclaimer: 'Хеш — только идентификатор записи. Он не подтверждает оплату, владение или передачу подарка.',
    send: 'Для отправки в чате используй: @OffersGift_robot ХЕШ',
    invalidAmount: 'Укажи сумму больше нуля',
    requiredLink: 'Сначала вставь ссылку на подарок NFT.',
    invalidLink: 'Ссылка должна начинаться с https://',
    openTelegram: 'Открой GiftOffers через кнопку бота в Telegram, чтобы создать оффер от своего аккаунта.',
    creating: 'Создаём…',
    create: 'Сформировать временный хеш',
    failed: 'Не удалось создать оффер. Проверь подключение к серверу и попробуй ещё раз.',
    createdAt: 'Создано',
    duration: 'срок',
    clear: 'Очистить',
    confirmClear: 'Очистить всю историю хешей?',
    accountUnavailable: 'Не удалось определить Telegram-аккаунт. Закрой Mini App и открой его снова через бота.'
  },

  EN: {
    empty: 'No offers created yet.',
    created: 'Demo offer created',
    copy: 'Copy command',
    copied: 'Command copied',
    copyFail: 'Could not copy the hash',
    disclaimer: 'The hash is only a record identifier. It does not prove payment, ownership, or gift transfer.',
    send: 'To send in chat, use: @OffersGift_robot HASH',
    invalidAmount: 'Enter an amount greater than zero',
    requiredLink: 'Please enter the NFT gift link first.',
    invalidLink: 'The link must start with https://',
    openTelegram: 'Open GiftOffers using the bot button in Telegram to create an offer from your account.',
    creating: 'Creating…',
    create: 'Create temporary hash',
    failed: 'Could not create the offer. Check the server connection and try again.',
    createdAt: 'Created',
    duration: 'duration',
    clear: 'Clear',
    confirmClear: 'Clear the entire hash history?',
    accountUnavailable: 'Could not identify your Telegram account. Close the Mini App and reopen it from the bot.'
  },

  UK: {
    empty: 'Поки що немає створених оферів.',
    created: 'Демоофер створено',
    copy: 'Копіювати команду',
    copied: 'Команду скопійовано',
    copyFail: 'Не вдалося скопіювати хеш',
    disclaimer: 'Хеш — лише ідентифікатор запису. Він не підтверджує оплату, право власності чи передачу подарунка.',
    send: 'Для надсилання в чаті використовуй: @OffersGift_robot ХЕШ',
    invalidAmount: 'Вкажи суму більшу за нуль',
    requiredLink: 'Спочатку встав посилання на подарунок NFT.',
    invalidLink: 'Посилання має починатися з https://',
    openTelegram: 'Відкрий GiftOffers через кнопку бота в Telegram, щоб створити офер від свого акаунта.',
    creating: 'Створюємо…',
    create: 'Створити тимчасовий хеш',
    failed: 'Не вдалося створити офер. Перевір підключення до сервера та спробуй ще раз.',
    createdAt: 'Створено',
    duration: 'термін',
    clear: 'Очистити',
    confirmClear: 'Очистити всю історію хешів?',
    accountUnavailable: 'Не вдалося визначити Telegram-акаунт. Закрий Mini App і відкрий його знову через бота.'
  },

  ZH: {
    empty: '尚未创建任何报价。',
    created: '演示报价已创建',
    copy: '复制命令',
    copied: '命令已复制',
    copyFail: '无法复制哈希',
    disclaimer: '哈希仅是记录标识符，不代表付款、所有权或礼物已转移。',
    send: '在聊天中发送时使用：@OffersGift_robot HASH',
    invalidAmount: '请输入大于零的金额',
    requiredLink: '请先输入 NFT 礼物链接。',
    invalidLink: '链接必须以 https:// 开头',
    openTelegram: '请通过 Telegram 机器人按钮打开 GiftOffers，以便使用你的账户创建报价。',
    creating: '正在创建…',
    create: '创建临时哈希',
    failed: '无法创建报价。请检查服务器连接后重试。',
    createdAt: '创建时间',
    duration: '有效期',
    clear: '清空',
    confirmClear: '清空全部哈希历史记录？',
    accountUnavailable: '无法识别 Telegram 帐户。请关闭小程序，然后通过机器人重新打开。'
  }
};

const t = key => (TEXT[language] || TEXT.RU)[key];

const showAlert = message => {
  if (tg?.showAlert) tg.showAlert(message);
  else window.alert(message);
};

const setChosen = (selector, button) =>
  document.querySelectorAll(selector).forEach(x =>
    x.classList.toggle('chosen', x === button)
  );

// Чтение истории только текущего аккаунта.
function readHistory() {
  if (!HISTORY_KEY) return [];

  try {
    const value = JSON.parse(
      localStorage.getItem(HISTORY_KEY) || '[]'
    );

    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

// Сохранение истории только текущего аккаунта.
function saveHistory(items) {
  if (!HISTORY_KEY) {
    console.warn('Telegram account ID is unavailable; history was not saved.');
    return;
  }

  try {
    localStorage.setItem(
      HISTORY_KEY,
      JSON.stringify(items.slice(0, 30))
    );
  } catch (error) {
    console.warn('Could not save local offer history:', error);
  }
}

// Отображение истории хешей.
function renderHistory() {
  const items = readHistory();
  $('history').replaceChildren();

  if (!items.length) {
    $('history').textContent = t('empty');
    $('history').className = 'empty';
    return;
  }

  $('history').className = '';

  const deleteLabels = {
    RU: 'Удалить',
    EN: 'Delete',
    UK: 'Видалити',
    ZH: '删除'
  };

  const confirmLabels = {
    RU: 'Удалить этот хеш из истории?',
    EN: 'Delete this hash from history?',
    UK: 'Видалити цей хеш з історії?',
    ZH: '从历史记录中删除此哈希？'
  };

  items.forEach(o => {
    const d = document.createElement('div');
    d.className = 'item';

    const row = document.createElement('div');
    row.className = 'history-row';
    row.style.display = 'flex';
    row.style.alignItems = 'center';
    row.style.justifyContent = 'space-between';
    row.style.gap = '12px';

    const info = document.createElement('div');
    info.className = 'history-info';
    info.style.display = 'flex';
    info.style.flexDirection = 'column';
    info.style.justifyContent = 'center';
    info.style.gap = '8px';
    info.style.minWidth = '0';
    info.style.flex = '1';

    const b = document.createElement('strong');
    b.textContent = `${o.amount} ${o.currency} · ${o.hash}`;
    b.style.minWidth = '0';
    b.style.overflowWrap = 'anywhere';

    const s = document.createElement('small');
    const created = o.created
      ? new Date(o.created).toLocaleString()
      : '—';

    s.textContent =
      `${t('createdAt')}: ${created} · ${t('duration')}: ${o.hours} h`;

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'history-delete';
    del.textContent = '🗑';
    del.title = deleteLabels[language] || deleteLabels.RU;
    del.setAttribute('aria-label', del.title);
    del.style.backgroundColor = '#d93645';
    del.style.color = '#ffffff';
    del.style.border = 'none';
    del.style.borderRadius = '12px';
    del.style.padding = '12px 15px';
    del.style.fontSize = '20px';
    del.style.lineHeight = '1';
    del.style.flexShrink = '0';
    del.style.cursor = 'pointer';

    del.onclick = () => {
      const message =
        confirmLabels[language] || confirmLabels.RU;

      const removeItem = () => {
        const updated = readHistory().filter(
          item => item.hash !== o.hash
        );

        saveHistory(updated);
        renderHistory();
      };

      if (tg?.showConfirm) {
        tg.showConfirm(message, confirmed => {
          if (confirmed) removeItem();
        });
      } else if (window.confirm(message)) {
        removeItem();
      }
    };

    info.append(b, s);
    row.append(info, del);
    d.append(row);
    $('history').append(d);
  });
}

// Отображение созданного оффера.
function showCreatedOffer(offer) {
  $('result').classList.remove('hidden');
  $('result').replaceChildren();

  const heading = document.createElement('b');
  heading.textContent = t('created');

  const botCommand = `@OffersGift_robot ${offer.hash}`;

  const hash = document.createElement('div');
  hash.className = 'hash';
  hash.textContent = botCommand;

  const copy = document.createElement('button');
  copy.className = 'copy';
  copy.textContent = t('copy');

  copy.onclick = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(botCommand);
      } else {
        throw new Error('Clipboard unavailable');
      }

      showAlert(t('copied'));
    } catch {
      showAlert(`${t('copyFail')}: ${botCommand}`);
    }
  };

  const disclaimer = document.createElement('small');
  disclaimer.className = 'hint';
  disclaimer.textContent = t('disclaimer');

  const send = document.createElement('small');
  send.className = 'hint';
  send.textContent = t('send');

  $('result').append(
    heading,
    hash,
    copy,
    disclaimer,
    send
  );
}

// Кнопки готовых сумм.
document.querySelectorAll('[data-amount]').forEach(button => {
  button.onclick = () => {
    $('amount').value = button.dataset.amount;
  };
});

// Выбор валюты.
document.querySelectorAll('[data-currency]').forEach(button => {
  button.onclick = () => {
    currency = button.dataset.currency;
    setChosen('[data-currency]', button);
  };
});

// Выбор языка.
document.querySelectorAll('[data-lang]').forEach(button => {
  button.onclick = () => {
    language = button.dataset.lang;
    setChosen('[data-lang]', button);
    renderHistory();
  };
});

// Время действия оффера.
document.querySelectorAll('[data-hours]').forEach(button => {
  button.onclick = () => {
    hours = Number(button.dataset.hours);

    document.querySelectorAll('[data-hours]').forEach(x =>
      x.classList.toggle('selected', x === button)
    );
  };
});

// Цвет кнопок.
document.querySelectorAll('[data-color]').forEach(button => {
  button.onclick = () => {
    buttonColor = button.dataset.color;

    document.querySelectorAll('[data-color]').forEach(x =>
      x.classList.toggle('selected', x === button)
    );

    document.documentElement.style.setProperty(
      '--accent',
      buttonColor
    );
  };
});

// Фон интерфейса.
document.querySelectorAll('[data-bg]').forEach(button => {
  button.onclick = () => {
    background = button.dataset.bg;

    document.body.classList.toggle(
      'light',
      background === 'light'
    );

    document.querySelectorAll('[data-bg]').forEach(x =>
      x.classList.toggle('selected', x === button)
    );
  };
});

// Переключение темы.
$('theme').onclick = () => {
  background = document.body.classList.contains('light')
    ? 'dark'
    : 'light';

  document.body.classList.toggle(
    'light',
    background === 'light'
  );

  $('theme').textContent =
    background === 'light' ? '☾ Тёмная' : '☼ Светлая';

  document.querySelectorAll('[data-bg]').forEach(x =>
    x.classList.toggle(
      'selected',
      x.dataset.bg === background
    )
  );
};

// Всплывающее окно инструкции.
const instructionPopup = $('instructions');
const closeInstructions = $('closeInstructions');

$('help').onclick = () => {
  instructionPopup?.classList.add('open');
  instructionPopup?.setAttribute('aria-hidden', 'false');
};

const hideInstructions = () => {
  instructionPopup?.classList.remove('open');
  instructionPopup?.setAttribute('aria-hidden', 'true');
};

closeInstructions?.addEventListener(
  'click',
  hideInstructions
);

instructionPopup?.addEventListener('click', event => {
  if (event.target === instructionPopup) {
    hideInstructions();
  }
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    hideInstructions();
  }
});

// Обновление истории.
$('refresh').onclick = renderHistory;

// Полная очистка истории текущего аккаунта.
$('clearHistory')?.addEventListener('click', () => {
  const items = readHistory();

  if (!items.length) {
    showAlert(t('empty'));
    return;
  }

  const clearAll = () => {
    saveHistory([]);
    renderHistory();
  };

  if (tg?.showConfirm) {
    tg.showConfirm(t('confirmClear'), confirmed => {
      if (confirmed) clearAll();
    });
  } else if (window.confirm(t('confirmClear'))) {
    clearAll();
  }
});

// Создание оффера.
$('create').onclick = async () => {
  const amount = Number($('amount').value);

  if (!Number.isFinite(amount) || amount <= 0) {
    showAlert(t('invalidAmount'));
    return;
  }

  // Ссылка на NFT обязательна.
  const linkInput = $('giftLink');
  const link = linkInput.value.trim();

  if (!link) {
    showAlert(t('requiredLink'));
    linkInput.focus();
    return;
  }

  if (!/^https:\/\//i.test(link)) {
    showAlert(t('invalidLink'));
    linkInput.focus();
    return;
  }

  // Проверка Telegram initData.
  const initData = tg?.initData || '';

  if (!initData) {
    showAlert(t('openTelegram'));
    return;
  }

  // Не создаём историю в общем хранилище,
  // если Telegram ID аккаунта недоступен.
  if (!HISTORY_KEY) {
    showAlert(t('accountUnavailable'));
    return;
  }

  const payload = {
    amount,
    currency,
    language,
    link,
    background,
    buttonColor,
    hours,
    initData
  };

  const createButton = $('create');
  createButton.disabled = true;
  createButton.textContent = t('creating');

  try {
    const response = await fetch(`${API}/offers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new Error(`API ${response.status}: ${detail}`);
    }

    const offer = await response.json();

    if (!offer?.hash || !offer?.created || !offer?.expires) {
      throw new Error('Unexpected API response');
    }

    const history = readHistory();

    history.unshift({
      hash: offer.hash,
      amount,
      currency,
      language,
      hours,
      created: offer.created,
      expires: offer.expires
    });

    saveHistory(history);
    showCreatedOffer(offer);
    renderHistory();

  } catch (error) {
    console.error('GiftOffers API error:', error);
    showAlert(t('failed'));

  } finally {
    createButton.disabled = false;
    createButton.textContent = t('create');
  }
};

// Первоначальная отрисовка истории.
renderHistory();
