const THEMES = [
  { id: 'liquid-glass', num: '01', name: 'Liquid Glass' },
  { id: 'material-you', num: '02', name: 'Material You' },
  { id: 'terminal', num: '03', name: 'Terminal' },
  { id: 'hand-drawn', num: '04', name: 'Hand-drawn' },
  { id: 'y2k-chrome', num: '05', name: 'Y2K Chrome' },
  { id: 'bauhaus', num: '06', name: 'Bauhaus' },
  { id: 'pixel-art', num: '07', name: 'Pixel Art' },
  { id: 'aurora-gradient', num: '08', name: 'Aurora Gradient' },
  { id: 'vaporwave', num: '09', name: 'Vaporwave' },
  { id: 'manga', num: '10', name: 'Manga' }
];

const state = {
  theme: 'liquid-glass',
  sides: 20,
  qty: 1,
  modifier: 0,
  isRolling: false,
  sfxEnabled: true,
  rollCount: 0,
  luckSamples: [],
  history: []
};

const dom = {
  themeDropdown: document.getElementById('themeDropdown'),
  themePillsBar: document.getElementById('themePillsBar'),
  activeThemeBadge: document.getElementById('activeThemeBadge'),
  sfxToggleBtn: document.getElementById('sfxToggleBtn'),
  sfxText: document.getElementById('sfxText'),
  diceSelectorGrid: document.getElementById('diceSelectorGrid'),
  diceSidesMeta: document.getElementById('diceSidesMeta'),
  qtyMinusBtn: document.getElementById('qtyMinusBtn'),
  qtyPlusBtn: document.getElementById('qtyPlusBtn'),
  qtyValDisplay: document.getElementById('qtyValDisplay'),
  modMinusBtn: document.getElementById('modMinusBtn'),
  modPlusBtn: document.getElementById('modPlusBtn'),
  modValDisplay: document.getElementById('modValDisplay'),
  arenaStage: document.getElementById('arenaStage'),
  handdrawnNote: document.getElementById('handdrawnNote'),
  mangaShoutText: document.getElementById('mangaShoutText'),
  rollCounterBadge: document.getElementById('rollCounterBadge'),
  formulaDisplayBadge: document.getElementById('formulaDisplayBadge'),
  diceVisualStage: document.getElementById('diceVisualStage'),
  reactionBadge: document.getElementById('reactionBadge'),
  totalScoreDisplay: document.getElementById('totalScoreDisplay'),
  breakdownDisplay: document.getElementById('breakdownDisplay'),
  rollMainBtn: document.getElementById('rollMainBtn'),
  luckStatusLabel: document.getElementById('luckStatusLabel'),
  luckPercentText: document.getElementById('luckPercentText'),
  luckStandardFill: document.getElementById('luckStandardFill'),
  luckSegmentsGrid: document.getElementById('luckSegmentsGrid'),
  wavyProgressPath: document.getElementById('wavyProgressPath'),
  historyListContainer: document.getElementById('historyListContainer'),
  clearHistoryBtn: document.getElementById('clearHistoryBtn')
};

const themeModuleCache = new Map();
let activeThemeModule = null;

async function loadThemeModule(themeId) {
  if (themeModuleCache.has(themeId)) {
    return themeModuleCache.get(themeId);
  }
  const mod = await import(`./themes/${themeId}.js`);
  const themeDef = mod.default;
  themeModuleCache.set(themeId, themeDef);
  return themeDef;
}

class AdaptiveSoundEngine {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  tone(freq, type, duration, gainVal = 0.12, delay = 0) {
    if (!state.sfxEnabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {}
  }

  playClick() {
    if (activeThemeModule && activeThemeModule.sound) {
      activeThemeModule.sound.playClick(this);
    }
  }

  playTick() {
    if (activeThemeModule && activeThemeModule.sound) {
      activeThemeModule.sound.playTick(this);
    }
  }

  playResult(tier) {
    if (!state.sfxEnabled) return;
    if (activeThemeModule && activeThemeModule.sound) {
      activeThemeModule.sound.playResult(this, tier);
    }
  }
}

const sfx = new AdaptiveSoundEngine();

function initThemeSwitcher() {
  dom.themeDropdown.innerHTML = '';
  dom.themePillsBar.innerHTML = '';

  THEMES.forEach(t => {
    const opt = document.createElement('option');
    opt.value = t.id;
    opt.textContent = `${t.num}. ${t.name}`;
    dom.themeDropdown.appendChild(opt);

    const pill = document.createElement('button');
    pill.className = 'theme-pill' + (t.id === state.theme ? ' active' : '');
    pill.dataset.themeId = t.id;
    pill.innerHTML = `<span class="pill-num">${t.num}</span><span>${t.name}</span>`;
    pill.addEventListener('click', () => applyTheme(t.id));
    dom.themePillsBar.appendChild(pill);
  });

  dom.themeDropdown.addEventListener('change', (e) => applyTheme(e.target.value));
}

async function applyTheme(themeId) {
  const found = THEMES.find(t => t.id === themeId) || THEMES[0];
  state.theme = found.id;
  document.documentElement.setAttribute('data-theme', found.id);

  dom.themeDropdown.value = found.id;
  dom.activeThemeBadge.textContent = `${found.num} // ${found.name.toUpperCase()}`;

  document.querySelectorAll('.theme-pill').forEach(pill => {
    const isMatch = pill.dataset.themeId === found.id;
    pill.classList.toggle('active', isMatch);
    if (isMatch) {
      pill.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  });

  activeThemeModule = await loadThemeModule(found.id);
  sfx.playClick();
}

function initLuckSegments() {
  dom.luckSegmentsGrid.innerHTML = '';
  for (let i = 0; i < 12; i++) {
    const cell = document.createElement('div');
    cell.className = 'luck-seg-cell';
    dom.luckSegmentsGrid.appendChild(cell);
  }
}

function buildDieElement(sides, value) {
  if (sides === 6) {
    const die = document.createElement('div');
    die.className = 'die-visual die-d6-grid';
    die.dataset.val = value;

    const pipMap = {
      1: [4],
      2: [2, 6],
      3: [2, 4, 6],
      4: [0, 2, 6, 8],
      5: [0, 2, 4, 6, 8],
      6: [0, 2, 3, 5, 6, 8]
    };
    const activeIndices = pipMap[value] || [4];

    for (let i = 0; i < 9; i++) {
      const pip = document.createElement('span');
      pip.className = 'die-pip' + (activeIndices.includes(i) ? ' on' : '');
      die.appendChild(pip);
    }
    return die;
  }

  const die = document.createElement('div');
  die.className = 'die-visual die-poly-wrap';
  die.dataset.val = value;

  let points = '36,4 68,22 68,50 36,68 4,50 4,22';
  if (sides === 4) {
    points = '36,5 68,65 4,65';
  } else if (sides === 8 || sides === 10) {
    points = '36,3 69,36 36,69 3,36';
  } else if (sides === 100) {
    points = '16,4 56,4 68,16 68,56 56,68 16,68 4,56 4,16';
  }

  const numClass = 'die-poly-num' + (String(value).length >= 3 ? ' triple' : '');
  die.innerHTML = `
    <svg viewBox="0 0 72 72">
      <polygon points="${points}" />
    </svg>
    <span class="${numClass}">${value}</span>
  `;
  return die;
}

function renderDiceStage(values) {
  dom.diceVisualStage.innerHTML = '';
  values.forEach(val => {
    dom.diceVisualStage.appendChild(buildDieElement(state.sides, val));
  });
}

function syncControls() {
  document.querySelectorAll('.die-choice-btn').forEach(btn => {
    btn.classList.toggle('active', Number(btn.dataset.sides) === state.sides);
  });

  dom.diceSidesMeta.textContent = `D${state.sides} (${state.sides} SISI)`;
  dom.qtyValDisplay.textContent = state.qty;

  const modStr = state.modifier >= 0 ? `+${state.modifier}` : `${state.modifier}`;
  dom.modValDisplay.textContent = modStr;
  dom.formulaDisplayBadge.textContent = `${state.qty}D${state.sides} ${state.modifier >= 0 ? '+ ' + state.modifier : '- ' + Math.abs(state.modifier)}`;
}

function updateLuckMeter() {
  let pct = 50;
  if (state.luckSamples.length > 0) {
    const sum = state.luckSamples.reduce((acc, v) => acc + v, 0);
    pct = Math.round(sum / state.luckSamples.length);
  }

  dom.luckPercentText.textContent = `${pct}%`;
  dom.luckStandardFill.style.width = `${pct}%`;

  const litCount = Math.round((pct / 100) * 12);
  const cells = dom.luckSegmentsGrid.querySelectorAll('.luck-seg-cell');
  cells.forEach((cell, idx) => {
    cell.classList.toggle('lit', idx < litCount);
  });

  const maxDash = 320;
  const offset = maxDash - (pct / 100) * maxDash;
  dom.wavyProgressPath.setAttribute('stroke-dashoffset', String(offset));

  if (state.luckSamples.length === 0) {
    dom.luckStatusLabel.textContent = 'NETRAL';
  } else if (pct >= 72) {
    dom.luckStatusLabel.textContent = 'SUPER HOKI!';
  } else if (pct <= 32) {
    dom.luckStatusLabel.textContent = 'KURANG BERUNTUNG';
  } else {
    dom.luckStatusLabel.textContent = 'SEIMBANG';
  }
}

function renderHistoryList() {
  if (state.history.length === 0) {
    dom.historyListContainer.innerHTML = `<div class="history-empty">Belum ada riwayat lemparan dadu.</div>`;
    return;
  }

  dom.historyListContainer.innerHTML = '';
  state.history.forEach(item => {
    const row = document.createElement('div');
    row.className = 'history-item';
    row.innerHTML = `
      <div class="hist-left">
        <div class="hist-top">
          <span>#${item.rollNo}</span>
          <span>${item.formula}</span>
          <span class="hist-theme-pill">${item.themeName}</span>
        </div>
        <div class="hist-detail">Dadu: [${item.rolls.join(', ')}] ${item.modLabel} - ${item.reaction}</div>
      </div>
      <div class="hist-score">${item.total}</div>
    `;
    dom.historyListContainer.appendChild(row);
  });
}

function randomDie(sides) {
  return Math.floor(Math.random() * sides) + 1;
}

function executeRoll() {
  if (state.isRolling) return;
  state.isRolling = true;

  dom.arenaStage.classList.add('is-rolling');
  dom.rollMainBtn.disabled = true;
  dom.rollMainBtn.innerHTML = '<span>MENGOCOK DADU...</span>';
  dom.reactionBadge.textContent = 'MENGOCOK...';
  dom.mangaShoutText.textContent = 'KOCOK!!';
  dom.handdrawnNote.textContent = 'deg-degan...';

  let step = 0;
  const maxSteps = 10;

  const interval = setInterval(() => {
    step++;
    sfx.playTick();

    const previewRolls = Array.from({ length: state.qty }, () => randomDie(state.sides));
    const previewSum = previewRolls.reduce((a, b) => a + b, 0) + state.modifier;

    renderDiceStage(previewRolls);
    dom.totalScoreDisplay.textContent = previewSum;

    if (step >= maxSteps) {
      clearInterval(interval);
      finalizeRoll();
    }
  }, 65);
}

function finalizeRoll() {
  state.isRolling = false;
  dom.arenaStage.classList.remove('is-rolling');
  dom.rollMainBtn.disabled = false;
  dom.rollMainBtn.innerHTML = '<span>KOCOK DADU (ROLL)</span>';

  const rolls = Array.from({ length: state.qty }, () => randomDie(state.sides));
  const diceSum = rolls.reduce((a, b) => a + b, 0);
  const total = diceSum + state.modifier;

  renderDiceStage(rolls);
  dom.totalScoreDisplay.textContent = total;

  const minPossible = state.qty * 1;
  const maxPossible = state.qty * state.sides;
  const luckRatio = maxPossible === minPossible
    ? 100
    : ((diceSum - minPossible) / (maxPossible - minPossible)) * 100;

  const isCritHit = rolls.every(r => r === state.sides);
  const isCritMiss = rolls.every(r => r === 1);

  let reaction = 'NORMAL';
  let tier = 'normal';

  if (isCritHit) {
    reaction = 'CRITICAL HIT!';
    tier = 'crit-hit';
    dom.mangaShoutText.textContent = 'CRITICAL!!';
    dom.handdrawnNote.textContent = 'HOKI PARAH!!';
  } else if (isCritMiss) {
    reaction = 'CRITICAL MISS!';
    tier = 'crit-miss';
    dom.mangaShoutText.textContent = 'DOOM!!';
    dom.handdrawnNote.textContent = 'yah zonk...';
  } else if (luckRatio >= 75) {
    reaction = 'GREAT ROLL!';
    tier = 'great';
    dom.mangaShoutText.textContent = 'HOKI!!';
    dom.handdrawnNote.textContent = 'HOKI!';
  } else if (luckRatio <= 25) {
    reaction = 'LOW ROLL';
    tier = 'normal';
    dom.mangaShoutText.textContent = 'WADUH!!';
    dom.handdrawnNote.textContent = 'nyaris...';
  } else {
    dom.mangaShoutText.textContent = 'BAM!!';
    dom.handdrawnNote.textContent = 'lumayan~';
  }

  sfx.playResult(tier);
  dom.reactionBadge.textContent = reaction;

  const modLabel = state.modifier === 0
    ? ''
    : state.modifier > 0
    ? `+ ${state.modifier}`
    : `- ${Math.abs(state.modifier)}`;

  dom.breakdownDisplay.textContent = `Hasil Dadu: (${rolls.join(' + ')}) ${modLabel}`.trim();

  state.luckSamples.push(luckRatio);
  if (state.luckSamples.length > 12) state.luckSamples.shift();

  state.rollCount++;
  dom.rollCounterBadge.textContent = `LEMPARAN #${state.rollCount}`;

  const currentThemeObj = THEMES.find(t => t.id === state.theme);
  state.history.unshift({
    rollNo: state.rollCount,
    formula: `${state.qty}D${state.sides}${state.modifier !== 0 ? (state.modifier > 0 ? '+' + state.modifier : state.modifier) : ''}`,
    themeName: currentThemeObj ? currentThemeObj.name : state.theme,
    rolls,
    modLabel,
    reaction,
    total
  });

  if (state.history.length > 25) state.history.pop();

  updateLuckMeter();
  renderHistoryList();
}

dom.diceSelectorGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('.die-choice-btn');
  if (!btn || state.isRolling) return;
  state.sides = Number(btn.dataset.sides);
  sfx.playClick();
  syncControls();
  renderDiceStage(Array.from({ length: state.qty }, () => state.sides));
  dom.totalScoreDisplay.textContent = (state.qty * state.sides) + state.modifier;
  dom.reactionBadge.textContent = `D${state.sides} DIPILIH`;
});

dom.qtyMinusBtn.addEventListener('click', () => {
  if (state.isRolling || state.qty <= 1) return;
  state.qty--;
  sfx.playClick();
  syncControls();
  renderDiceStage(Array.from({ length: state.qty }, () => state.sides));
});

dom.qtyPlusBtn.addEventListener('click', () => {
  if (state.isRolling || state.qty >= 6) return;
  state.qty++;
  sfx.playClick();
  syncControls();
  renderDiceStage(Array.from({ length: state.qty }, () => state.sides));
});

dom.modMinusBtn.addEventListener('click', () => {
  if (state.isRolling || state.modifier <= -10) return;
  state.modifier--;
  sfx.playClick();
  syncControls();
});

dom.modPlusBtn.addEventListener('click', () => {
  if (state.isRolling || state.modifier >= 20) return;
  state.modifier++;
  sfx.playClick();
  syncControls();
});

dom.rollMainBtn.addEventListener('click', executeRoll);
dom.arenaStage.addEventListener('click', executeRoll);

document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && !['BUTTON', 'SELECT'].includes(document.activeElement.tagName)) {
    e.preventDefault();
    executeRoll();
  }
});

dom.sfxToggleBtn.addEventListener('click', () => {
  state.sfxEnabled = !state.sfxEnabled;
  dom.sfxText.textContent = state.sfxEnabled ? 'SFX ON' : 'MUTE';
  if (state.sfxEnabled) sfx.playClick();
});

dom.clearHistoryBtn.addEventListener('click', () => {
  sfx.playClick();
  state.history = [];
  state.luckSamples = [];
  renderHistoryList();
  updateLuckMeter();
});

initThemeSwitcher();
initLuckSegments();
applyTheme('liquid-glass');
syncControls();
renderDiceStage([20]);
updateLuckMeter();
renderHistoryList();
