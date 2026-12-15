const statusIndicator = document.getElementById('status-indicator');
const clearHistoryBtn = document.getElementById('clear-history');
const activeKeycap = document.getElementById('active-keycap');
const keycapLabel = document.getElementById('keycap-label');
const keycapSub = document.getElementById('keycap-sub');

const metaKey = document.getElementById('meta-key');
const metaKeyNote = document.getElementById('meta-key-note');
const metaCode = document.getElementById('meta-code');
const metaLocation = document.getElementById('meta-location');
const historyStrip = document.getElementById('history-strip');

const modifierCards = {
  Shift: document.getElementById('mod-Shift'),
  Control: document.getElementById('mod-Control'),
  Alt: document.getElementById('mod-Alt'),
  Meta: document.getElementById('mod-Meta'),
};

const LOCATION_NAMES = {
  0: '0 (Standard)',
  1: '1 (Left)',
  2: '2 (Right)',
  3: '3 (Numpad)',
};

const PREVENT_DEFAULT_KEYS = new Set([
  ' ',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Tab',
]);

const MAX_HISTORY = 5;
const keyHistory = [];

function formatDisplayKey(rawKey) {
  if (rawKey === ' ') {
    return 'Space';
  }
  if (!rawKey) {
    return 'Unidentified';
  }
  return rawKey;
}

function formatRawKey(rawKey) {
  if (rawKey === ' ') {
    return '" " (Space)';
  }
  if (!rawKey) {
    return 'Unidentified';
  }
  return rawKey;
}

function updateModifiers(event) {
  const states = {
    Shift: Boolean(event.shiftKey || (event.type === 'keydown' && event.key === 'Shift')),
    Control: Boolean(event.ctrlKey || (event.type === 'keydown' && event.key === 'Control')),
    Alt: Boolean(event.altKey || (event.type === 'keydown' && event.key === 'Alt')),
    Meta: Boolean(event.metaKey || (event.type === 'keydown' && event.key === 'Meta')),
  };

  Object.entries(states).forEach(([name, isActive]) => {
    const card = modifierCards[name];
    if (!card) {
      return;
    }
    card.classList.toggle('is-active', isActive);
    const stateLabel = card.querySelector('.mod-state');
    if (stateLabel) {
      stateLabel.textContent = isActive ? 'ON' : 'OFF';
    }
  });
}

function clearAllModifiers() {
  Object.values(modifierCards).forEach((card) => {
    if (!card) {
      return;
    }
    card.classList.remove('is-active');
    const stateLabel = card.querySelector('.mod-state');
    if (stateLabel) {
      stateLabel.textContent = 'OFF';
    }
  });
}

function renderHistory() {
  historyStrip.innerHTML = '';

  if (keyHistory.length === 0) {
    const emptyItem = document.createElement('li');
    emptyItem.className = 'history-empty';
    emptyItem.textContent = 'No keys recorded yet. Press any key to start.';
    historyStrip.appendChild(emptyItem);
    return;
  }

  keyHistory.forEach((entry, index) => {
    const item = document.createElement('li');
    item.className = 'history-item';

    const idx = document.createElement('span');
    idx.className = 'history-index';
    idx.textContent = index === 0 ? '#1 LATEST' : `#${index + 1}`;

    const keyEl = document.createElement('span');
    keyEl.className = 'history-key';
    keyEl.textContent = entry.displayKey;

    const codeEl = document.createElement('span');
    codeEl.className = 'history-code';
    codeEl.textContent = entry.code;

    item.append(idx, keyEl, codeEl);
    historyStrip.appendChild(item);
  });
}

function pushHistory(displayKey, code) {
  keyHistory.unshift({ displayKey, code });
  if (keyHistory.length > MAX_HISTORY) {
    keyHistory.length = MAX_HISTORY;
  }
  renderHistory();
}

function handleKeyDown(event) {
  if (PREVENT_DEFAULT_KEYS.has(event.key)) {
    event.preventDefault();
  }

  const displayKey = formatDisplayKey(event.key);
  const rawKey = formatRawKey(event.key);
  const code = event.code || 'Unknown';
  const locationText = LOCATION_NAMES[event.location] || String(event.location ?? 0);

  activeKeycap.classList.add('is-pressed');
  statusIndicator.classList.add('is-active');
  statusIndicator.textContent = event.repeat ? 'HELD (REPEAT)' : 'KEYDOWN';

  keycapLabel.textContent = displayKey;
  keycapSub.textContent = `code: ${code}`;

  metaKey.textContent = rawKey;
  metaKeyNote.textContent =
    event.key === ' ' ? 'Normalized from single space character' : 'Logical character or key value';
  metaCode.textContent = code;
  metaLocation.textContent = locationText;

  updateModifiers(event);

  if (!event.repeat) {
    pushHistory(displayKey, code);
  }
}

function handleKeyUp(event) {
  activeKeycap.classList.remove('is-pressed');
  statusIndicator.classList.remove('is-active');
  statusIndicator.textContent = 'KEYUP';

  updateModifiers(event);
}

window.addEventListener('keydown', handleKeyDown);
window.addEventListener('keyup', handleKeyUp);

window.addEventListener('blur', () => {
  activeKeycap.classList.remove('is-pressed');
  statusIndicator.classList.remove('is-active');
  statusIndicator.textContent = 'IDLE';
  clearAllModifiers();
});

clearHistoryBtn.addEventListener('click', () => {
  keyHistory.length = 0;
  renderHistory();
  clearHistoryBtn.blur();
});