/* ==========================================================
   ТАПОЧКА — логика игры
   ========================================================== */
(function () {
  'use strict';

  /* ==================== утилиты ==================== */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));

  const SUFFIX = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];

  function fmt(n) {
    if (typeof n !== 'number' || !isFinite(n)) return '∞';
    if (n < 0) return '-' + fmt(-n);
    if (n < 1000) {
      if (n > 0 && n < 10 && Math.abs(n - Math.round(n)) > 0.049) return n.toFixed(1);
      return String(Math.floor(n));
    }
    let i = 0, v = n;
    while (v >= 1000 && i < SUFFIX.length - 1) { v /= 1000; i++; }
    const txt = v < 10 ? v.toFixed(2) : v < 100 ? v.toFixed(1) : String(Math.floor(v));
    return txt + SUFFIX[i];
  }

  /* ==================== состояние ==================== */
  const SAVE_KEY = 'tapochka.save.v1';

  function defaultState() {
    return {
      points: 0, totalEarned: 0, runEarned: 0,
      taps: 0, crits: 0, goldens: 0, buys: 0,
      fluff: 0, prestiges: 0,
      upgrades: {}, auto: {},
      skins: ['classic'], skin: 'classic',
      ach: [], story: [], quests: [],
      withdraw: { sent: 0, status: 'none', sentAt: 0 },
      ended: false,
      lastSave: 0
    };
  }

  function load() {
    const def = defaultState();
    let raw = null;
    try { raw = localStorage.getItem(SAVE_KEY); } catch (e) { raw = null; }
    if (!raw) return def;
    try {
      const s = JSON.parse(raw);
      if (!s || typeof s !== 'object') return def;
      const m = Object.assign({}, def, s);
      m.upgrades = Object.assign({}, s.upgrades || {});
      m.auto = Object.assign({}, s.auto || {});
      m.withdraw = Object.assign({}, def.withdraw, s.withdraw || {});
      if (!Array.isArray(m.skins) || !m.skins.length) m.skins = ['classic'];
      if (!Array.isArray(m.ach)) m.ach = [];
      if (!Array.isArray(m.story)) m.story = [];
      if (!Array.isArray(m.quests)) m.quests = [];
      return m;
    } catch (e) {
      return def;
    }
  }

  let state = load();

  function save() {
    state.lastSave = Date.now();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { /* переполнение — переживём */ }
  }

  /* ==================== математика ==================== */
  const lvlUp = id => state.upgrades[id] || 0;
  const lvlAuto = id => state.auto[id] || 0;
  const upCost = u => Math.floor(u.base * Math.pow(u.growth, lvlUp(u.id)));
  const autoCost = a => Math.floor(a.base * Math.pow(a.growth, lvlAuto(a.id)));

  function getStats() {
    const skin = SKINS.find(s => s.id === state.skin) || SKINS[0];
    const skinMult = 1 + (skin.bonus || 0);
    const achMult = 1 + state.ach.length * 0.02;
    const fluffMult = 1 + state.fluff * 0.05;
    const global = skinMult * achMult * fluffMult;

    const tapAdd = 1 + lvlUp('power');
    const tapMult = 1 + lvlUp('soft') * 0.12;
    const critChance = Math.min(0.75, lvlUp('crit') * 0.03);
    const critMult = 5 + lvlUp('critpow') * 1.25;
    const comboMax = 3 + lvlUp('combo') * 0.5;

    let base = 0;
    for (let i = 0; i < AUTO.length; i++) base += lvlAuto(AUTO[i].id) * AUTO[i].ps;

    const ps = base * global;
    const tapValue = (tapAdd * tapMult + base * 0.02) * global;

    return { skin, skinMult, achMult, fluffMult, global, tapValue, ps, base, critChance, critMult, comboMax };
  }

  let stats = getStats();
  let curTab = 'upgrades';

  function earn(n) {
    if (!(n > 0) || !isFinite(n)) return;
    state.points += n;
    state.totalEarned += n;
    state.runEarned += n;
  }

  /* ==================== картинка тапка ==================== */
  const SOLE_PATH = 'M100 16 C154 16 180 58 178 108 C176 160 152 208 100 208 C48 208 24 160 22 108 C20 58 46 16 100 16 Z';
  const STRAP_PATH = 'M46 92 C66 58 136 58 156 92';

  function starPath(cx, cy, r) {
    const k = r * 0.3;
    return 'M' + cx + ',' + (cy - r) + 'L' + (cx + k) + ',' + (cy - k) + 'L' + (cx + r) + ',' + cy +
      'L' + (cx + k) + ',' + (cy + k) + 'L' + cx + ',' + (cy + r) +
      'L' + (cx - k) + ',' + (cy + k) + 'L' + (cx - r) + ',' + cy +
      'L' + (cx - k) + ',' + (cy - k) + 'Z';
  }

  function patternSVG(kind, c, uid) {
    const a = c.accent;
    let out = '';
    let x, y;
    switch (kind) {
      case 'dots':
        for (y = 34; y < 205; y += 26) {
          const off = (Math.round(y / 26) % 2) ? 13 : 0;
          for (x = 34; x < 175; x += 26) {
            out += '<circle cx="' + (x + off) + '" cy="' + y + '" r="5" fill="' + a + '" opacity=".34"/>';
          }
        }
        break;
      case 'stripes':
        for (x = -80; x < 240; x += 26) {
          out += '<rect x="' + x + '" y="-20" width="11" height="280" fill="' + a +
            '" opacity=".32" transform="rotate(18 100 120)"/>';
        }
        break;
      case 'stars':
        for (y = 40; y < 200; y += 34) {
          for (x = 36; x < 175; x += 34) {
            out += '<path d="' + starPath(x + ((y / 34) % 2 ? 9 : 0), y, 7) + '" fill="' + a + '" opacity=".5"/>';
          }
        }
        out += '<circle cx="70" cy="70" r="2.5" fill="#fff" opacity=".8"/>';
        out += '<circle cx="132" cy="150" r="2" fill="#fff" opacity=".7"/>';
        out += '<circle cx="96" cy="176" r="1.6" fill="#fff" opacity=".6"/>';
        break;
      case 'flames':
        for (y = 150; y < 215; y += 26) {
          for (x = 10; x < 200; x += 46) {
            out += '<path d="M' + x + ' ' + (y + 20) + ' Q' + (x + 11) + ' ' + y + ' ' + (x + 23) + ' ' + (y + 20) +
              ' Q' + (x + 35) + ' ' + (y - 6) + ' ' + (x + 46) + ' ' + (y + 20) +
              '" fill="' + a + '" opacity=".45"/>';
          }
        }
        break;
      case 'crystal':
        for (y = 46; y < 190; y += 44) {
          for (x = 40; x < 170; x += 44) {
            out += '<path d="M' + x + ' ' + (y + 14) + 'L' + (x + 12) + ' ' + (y - 8) + 'L' + (x + 24) + ' ' + (y + 14) + 'Z" fill="#ffffff" opacity=".38"/>';
          }
        }
        break;
      case 'cat':
        out += '<path d="M52 46 L46 16 L78 34 Z" fill="' + a + '" opacity=".9"/>';
        out += '<path d="M148 46 L154 16 L122 34 Z" fill="' + a + '" opacity=".9"/>';
        out += '<path d="M62 46 L58 30 L76 40 Z" fill="#ff9db0" opacity=".9"/>';
        out += '<path d="M138 46 L142 30 L124 40 Z" fill="#ff9db0" opacity=".9"/>';
        out += '<circle cx="76" cy="76" r="7" fill="' + a + '"/>';
        out += '<circle cx="124" cy="76" r="7" fill="' + a + '"/>';
        out += '<path d="M96 96 Q100 104 104 96" stroke="' + a + '" stroke-width="4" fill="none" stroke-linecap="round"/>';
        out += '<path d="M60 100 L34 94 M60 108 L34 108 M140 100 L166 94 M140 108 L166 108" stroke="' + a + '" stroke-width="3" opacity=".8" stroke-linecap="round"/>';
        break;
      case 'frog':
        out += '<circle cx="68" cy="52" r="22" fill="#f7f7c8" opacity=".92"/>';
        out += '<circle cx="132" cy="52" r="22" fill="#f7f7c8" opacity=".92"/>';
        out += '<circle cx="68" cy="52" r="10" fill="' + a + '"/>';
        out += '<circle cx="132" cy="52" r="10" fill="' + a + '"/>';
        out += '<path d="M70 118 Q100 142 130 118" stroke="' + a + '" stroke-width="7" fill="none" stroke-linecap="round"/>';
        out += '<circle cx="52" cy="96" r="4" fill="' + a + '" opacity=".5"/>';
        out += '<circle cx="148" cy="96" r="4" fill="' + a + '" opacity=".5"/>';
        break;
      case 'rainbow':
        out += '<rect x="0" y="0" width="200" height="240" fill="url(#rb-' + uid + ')" opacity=".62"/>';
        break;
      case 'void':
        out += '<circle cx="100" cy="120" r="62" fill="#000" opacity=".55"/>';
        out += '<circle cx="100" cy="120" r="40" fill="#000" opacity=".8"/>';
        for (y = 50; y < 200; y += 40) {
          out += '<circle cx="' + (40 + ((y * 7) % 120)) + '" cy="' + y + '" r="2.4" fill="' + a + '" opacity=".9"/>';
        }
        break;
      case 'rune':
        for (y = 44; y < 200; y += 38) {
          for (x = 42; x < 170; x += 38) {
            out += '<rect x="' + (x - 6) + '" y="' + (y - 6) + '" width="12" height="12" fill="none" stroke="' +
              a + '" stroke-width="2.4" opacity=".55" transform="rotate(45 ' + x + ' ' + y + ')"/>';
          }
        }
        break;
      case 'secret':
        out += '<text x="100" y="168" font-size="150" text-anchor="middle" fill="' + a +
          '" opacity=".16" font-family="Georgia,serif" font-weight="700">?</text>';
        break;
      default:
        break;
    }
    return out;
  }

  function slipperSVG(skin) {
    const c = skin.c || { sole: '#c98a3c', base: '#e0a95c', strap: '#8b4b2a', accent: '#ffd7a0' };
    const uid = 'u' + Math.random().toString(36).slice(2, 8);
    const anim = skin.anim ? ' anim-' + skin.anim : '';
    const glowDef = skin.glow
      ? '<filter id="gl-' + uid + '" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="7"/></filter>'
      : '';
    const glow = skin.glow
      ? '<path d="' + SOLE_PATH + '" fill="none" stroke="' + c.accent +
        '" stroke-width="8" opacity=".6" filter="url(#gl-' + uid + ')"/>'
      : '';

    return '<svg class="slip-svg' + anim + '" viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' + glowDef +
        '<clipPath id="cl-' + uid + '"><path d="' + SOLE_PATH + '"/></clipPath>' +
        '<radialGradient id="gr-' + uid + '" cx="45%" cy="30%" r="78%">' +
          '<stop offset="0%" stop-color="' + c.base + '"/>' +
          '<stop offset="100%" stop-color="' + c.sole + '"/>' +
        '</radialGradient>' +
        '<linearGradient id="rb-' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#ff6b6b"/><stop offset="25%" stop-color="#ffd166"/>' +
          '<stop offset="50%" stop-color="#7cf7d4"/><stop offset="75%" stop-color="#60a5fa"/>' +
          '<stop offset="100%" stop-color="#c084fc"/>' +
        '</linearGradient>' +
      '</defs>' +
      glow +
      '<path d="' + SOLE_PATH + '" fill="url(#gr-' + uid + ')"/>' +
      '<g clip-path="url(#cl-' + uid + ')">' + patternSVG(skin.pattern, c, uid) + '</g>' +
      '<path d="' + SOLE_PATH + '" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="4"/>' +
      '<path d="' + STRAP_PATH + '" fill="none" stroke="' + c.strap + '" stroke-width="26" stroke-linecap="round"/>' +
      '<path d="' + STRAP_PATH + '" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="6" stroke-linecap="round"/>' +
      '<circle cx="100" cy="97" r="11" fill="' + c.accent + '" opacity=".9"/>' +
      '</svg>';
  }

  /* ==================== элементы ==================== */
  const els = {
    points: $('#points'),
    rate: $('#rate'),
    fluff: $('#fluffCount'),
    stage: $('#stage'),
    comboBox: $('#comboBox'),
    comboMult: $('#comboMult'),
    comboFill: $('#comboFill'),
    host: $('#slipperHost'),
    wrap: $('#slipperWrap'),
    hint: $('#tapHint'),
    statTap: $('#statTap'),
    statCombo: $('#statCombo'),
    statMult: $('#statMult'),
    fx: $('#fx'),
    toasts: $('#toasts'),
    modal: $('#modal'),
    modalBody: $('#modalBody'),
    bgGlow: $('#bgGlow')
  };

  /* ==================== эффекты ==================== */
  function toast(msg, kind) {
    const el = document.createElement('div');
    el.className = 'toast' + (kind ? ' ' + kind : '');
    el.textContent = msg;
    els.toasts.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 2750);
  }

  function floatText(text, x, y, cls) {
    const el = document.createElement('div');
    el.className = 'float' + (cls ? ' ' + cls : '');
    el.textContent = text;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    els.fx.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 1000);
  }

  function ripple(x, y) {
    const el = document.createElement('div');
    el.className = 'ripple';
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    els.fx.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 520);
  }

  /* ==================== модалки ==================== */
  const modalQueue = [];
  let modalOpen = false;

  function openModal(html) {
    modalQueue.push(html);
    if (!modalOpen) showNextModal();
  }

  function showNextModal() {
    if (!modalQueue.length) {
      modalOpen = false;
      els.modal.hidden = true;
      return;
    }
    modalOpen = true;
    els.modalBody.innerHTML = modalQueue.shift();
    els.modal.hidden = false;
  }

  function closeModal() { showNextModal(); }

  /* ==================== тап ==================== */
  let combo = 0;
  let lastTapAt = 0;

  const comboMultNow = () => 1 + Math.min(combo * 0.1, stats.comboMax);

  function onTap(ev) {
    const now = performance.now();
    if (now - lastTapAt < 900) combo = Math.min(combo + 1, 400);
    else combo = 1;
    lastTapAt = now;

    let gain = stats.tapValue * comboMultNow();
    const crit = Math.random() < stats.critChance;
    if (crit) { gain *= stats.critMult; state.crits++; }
    state.taps++;
    earn(gain);

    els.wrap.classList.add('hit');
    setTimeout(() => els.wrap.classList.remove('hit'), 90);

    const x = typeof ev.clientX === 'number' ? ev.clientX : window.innerWidth / 2;
    const y = typeof ev.clientY === 'number' ? ev.clientY : window.innerHeight / 2;
    floatText((crit ? '💥+' : '+') + fmt(gain), x, y, crit ? 'crit' : '');
    ripple(x, y);

    if (crit) {
      els.bgGlow.classList.add('hot');
      setTimeout(() => els.bgGlow.classList.remove('hot'), 260);
    }

    maybeGolden();
    checkAch();
    if (state.taps % 20 === 0) checkStory();
  }

  /* ==================== золотой тапок ==================== */
  let goldenEl = null;
  let goldenTimer = 0;

  function maybeGolden() {
    if (goldenEl) return;
    const chance = Math.min(0.12, 0.005 + lvlUp('magnet') * 0.004);
    if (Math.random() > chance) return;
    spawnGolden();
  }

  function spawnGolden() {
    if (goldenEl) return;
    const w = els.stage.clientWidth;
    const h = els.stage.clientHeight;
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'golden';
    el.innerHTML = slipperSVG({
      c: { sole: '#a87400', base: '#ffd166', strap: '#fff3c0', accent: '#fffdf0' },
      pattern: 'stars', anim: ''
    });
    el.style.left = Math.max(4, Math.random() * Math.max(10, w - 72)) + 'px';
    el.style.top = Math.max(4, Math.random() * Math.max(10, h - 84)) + 'px';
    el.addEventListener('pointerdown', ev => {
      ev.preventDefault();
      ev.stopPropagation();
      grabGolden(ev);
    });
    els.stage.appendChild(el);
    goldenEl = el;
    clearTimeout(goldenTimer);
    goldenTimer = setTimeout(removeGolden, 7000);
  }

  function removeGolden() {
    if (goldenEl && goldenEl.parentNode) goldenEl.parentNode.removeChild(goldenEl);
    goldenEl = null;
    clearTimeout(goldenTimer);
  }

  function grabGolden(ev) {
    const bonus = Math.max(400, stats.ps * 70 + stats.tapValue * 300) * 6;
    earn(bonus);
    state.goldens++;
    const x = typeof ev.clientX === 'number' ? ev.clientX : window.innerWidth / 2;
    const y = typeof ev.clientY === 'number' ? ev.clientY : window.innerHeight / 2;
    floatText('✨ +' + fmt(bonus), x, y, 'gold');
    ripple(x, y);
    removeGolden();
    toast('Золотой тапок! +' + fmt(bonus), 'gold');
    checkAch();
    checkStory();
  }

  /* ==================== покупки ==================== */
  function buyUpgrade(id) {
    const u = UPGRADES.find(x => x.id === id);
    if (!u) return;
    const cost = upCost(u);
    if (state.points < cost) { toast('Не хватает баллов'); return; }
    state.points -= cost;
    state.upgrades[id] = lvlUp(id) + 1;
    state.buys++;
    stats = getStats();
    renderUpgrades();
    afterBuy();
  }

  function buyAuto(id) {
    const a = AUTO.find(x => x.id === id);
    if (!a) return;
    const cost = autoCost(a);
    if (state.points < cost) { toast('Не хватает баллов'); return; }
    state.points -= cost;
    state.auto[id] = lvlAuto(id) + 1;
    state.buys++;
    stats = getStats();
    renderAuto();
    afterBuy();
  }

  function afterBuy() {
    checkAch();
    checkStory();
    if (curTab === 'quests') updateQuests();
  }

  /* ==================== скины ==================== */
  function onSkinClick(id) {
    const s = SKINS.find(x => x.id === id);
    if (!s) return;
    if (state.skins.indexOf(id) >= 0) {
      if (state.skin === id) return;
      state.skin = id;
      stats = getStats();
      renderSlipper();
      renderSkins();
      renderAuto();
      toast('Надет: ' + s.name);
      save();
      return;
    }
    const isFluff = s.currency === 'fluff';
    const bal = isFluff ? state.fluff : state.points;
    if (bal < s.cost) {
      toast(isFluff ? 'Нужно больше пуха — постирай тапок' : 'Не хватает баллов');
      return;
    }
    if (isFluff) state.fluff -= s.cost;
    else state.points -= s.cost;
    state.skins.push(id);
    state.skin = id;
    stats = getStats();
    renderSlipper();
    renderSkins();
    renderAuto();
    toast('🎨 Куплен скин: ' + s.name, 'good');
    checkAch();
    checkStory();
    save();
  }

  function renderSlipper() {
    const skin = stats.skin;
    els.host.innerHTML = slipperSVG(skin);
    if (els.hint) {
      const b = Math.round((skin.bonus || 0) * 100);
      els.hint.textContent = skin.name + (b > 0 ? ' · +' + b + '%' : '');
    }
  }

  /* ==================== задания ==================== */
  function metricVal(m) {
    switch (m) {
      case 'taps': return state.taps;
      case 'earn': return state.totalEarned;
      case 'goldens': return state.goldens;
      case 'buys': return state.buys;
      case 'crits': return state.crits;
      case 'prestiges': return state.prestiges;
      default: return 0;
    }
  }

  function genQuests() {
    const pool = QUESTS.slice();
    const tier = Math.min(2, Math.floor(state.prestiges / 3));
    const picked = [];
    while (picked.length < 3 && pool.length) {
      const t = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      picked.push({ id: t.id, metric: t.metric, goal: t.goals[tier], base: metricVal(t.metric), done: false });
    }
    state.quests = picked;
  }

  function claimQuest(i) {
    const q = state.quests[i];
    if (!q || q.done) return;
    const prog = metricVal(q.metric) - q.base;
    if (prog < q.goal) return;
    const t = QUESTS.find(x => x.id === q.id);
    const reward = Math.max(250, stats.ps * 120 + stats.tapValue * 350) * (t ? t.reward : 1);
    q.done = true;
    earn(reward);
    toast('Задание выполнено: +' + fmt(reward), 'good');
    if (state.quests.every(x => x.done)) {
      genQuests();
      setTimeout(() => toast('Новые задания!'), 600);
    }
    renderQuests();
    save();
  }

  /* ==================== достижения ==================== */
  function checkAch() {
    let changed = false;
    for (let i = 0; i < ACHIEVEMENTS.length; i++) {
      const a = ACHIEVEMENTS[i];
      if (state.ach.indexOf(a.id) >= 0) continue;
      let ok = false;
      try { ok = !!a.check(state, stats); } catch (e) { ok = false; }
      if (!ok) continue;
      state.ach.push(a.id);
      changed = true;
      toast('🏆 ' + a.name + ' · +2% ко всему', 'gold');
    }
    if (changed) {
      stats = getStats();
      if (curTab === 'ach') renderAch();
      checkStory();
    }
  }

  /* ==================== сюжет ==================== */
  function checkStory() {
    for (let i = 0; i < STORY.length; i++) {
      const e = STORY[i];
      if (state.story.indexOf(e.id) >= 0) continue;
      let ok = false;
      try { ok = !!e.cond(state, stats); } catch (err) { ok = false; }
      if (!ok) continue;
      state.story.push(e.id);
      showStoryEntry(e);
      save();
    }
  }

  function showStoryEntry(e) {
    let html = '<span class="m-ico">' + e.icon + '</span>' +
      '<h2>' + e.title + '</h2>' +
      '<p>' + String(e.text).replace(/\n/g, '<br>') + '</p>' +
      '<div class="m-actions">';
    if (e.final) {
      html += '<button class="btn btn-gold" data-modal="close">Остаться Хозяином</button>' +
        '<button class="btn btn-ghost" data-modal="ending">Начать новую жизнь</button>';
    } else {
      html += '<button class="btn btn-primary" data-modal="close">Продолжить</button>';
    }
    html += '</div>';
    openModal(html);
  }

  /* ==================== стирка (престиж) ==================== */
  function prestigeGain() {
    return Math.floor(Math.sqrt(Math.max(0, state.runEarned) / 1e6));
  }

  function openPrestigeModal() {
    const gain = prestigeGain();
    openModal(
      '<span class="m-ico">🧼</span><h2>Стирка</h2>' +
      '<p>Ты стираешь тапок: баллы, прокачка и автотапки смываются. Остаётся <b>пух</b> — он даёт ' +
      '<b>+5% ко всему</b> навсегда, и его принимают мифические скины.</p>' +
      '<div class="kv"><span>Пух за стирку</span><b>+' + gain + '</b></div>' +
      '<div class="kv"><span>Пух сейчас</span><b>' + fmt(state.fluff) + '</b></div>' +
      '<div class="kv"><span>Стирок сделано</span><b>' + state.prestiges + '</b></div>' +
      '<div class="m-actions" style="margin-top:12px">' +
        '<button class="btn btn-primary" data-modal="prestige"' + (gain < 1 ? ' disabled' : '') + '>Стирать</button>' +
        '<button class="btn btn-ghost" data-modal="close">Позже</button>' +
      '</div>' +
      (gain < 1 ? '<p style="margin-top:10px;font-size:11px;color:#8b7fae">Нужно натапать за эту жизнь минимум 1M баллов.</p>' : '')
    );
  }

  function doPrestige() {
    const gain = prestigeGain();
    if (gain < 1) { closeModal(); return; }
    state.fluff += gain;
    state.prestiges++;
    state.points = 0;
    state.runEarned = 0;
    state.upgrades = {};
    state.auto = {};
    stats = getStats();
    genQuests();
    renderSlipper();
    renderUpgrades();
    renderAuto();
    renderSkins();
    renderQuests();
    closeModal();
    toast('🧼 Готово! +' + gain + ' пуха', 'good');
    save();
    checkAch();
    checkStory();
  }

  /* ==================== вывод ==================== */
  function refreshWithdraw() {
    if (curTab === 'withdraw') renderWithdraw();
  }

  function updateWithdrawTimers() {
    const w = state.withdraw;
    if (w.status === 'sent' && Date.now() - w.sentAt > 45000) {
      w.status = 'read';
      toast('👀 Хозяин прочитал сообщение');
      refreshWithdraw();
      save();
    }
    if (w.status === 'read' && Date.now() - w.sentAt > 120000) {
      w.status = 'replied';
      toast('📨 Хозяин ответил!', 'gold');
      refreshWithdraw();
      save();
      checkStory();
    }
  }

  function openWriteModal() {
    const coins = state.totalEarned / 1e6;
    const msg = 'Привет, Хозяин. Я натапал ' + fmt(state.totalEarned) + ' баллов тапком. ' +
      'Прошу вывести ' + coins.toFixed(0) + ' тапко-коинов. Пуха в кармане: ' + fmt(state.fluff) + '. ' +
      'Тапок в порядке, но иногда говорит. Жду ответа.';
    openModal(
      '<span class="m-ico">✉️</span><h2>Написать Хозяину</h2>' +
      '<p>Хозяин отвечает только тем, кто дотапал до миллиона. Скопируй текст и отправь его в Telegram на <b>@tapkovladelec</b>.</p>' +
      '<textarea id="msgText" readonly>' + msg + '</textarea>' +
      '<div class="m-actions" style="margin-top:10px">' +
        '<button class="btn btn-ghost" data-modal="copy">Скопировать</button>' +
        '<button class="btn btn-gold" data-modal="send">Отправить заявку</button>' +
      '</div>'
    );
  }

  function copyMsg() {
    const ta = $('#msgText');
    if (!ta) return;
    const fallback = () => {
      try {
        ta.removeAttribute('readonly');
        ta.select();
        ta.setSelectionRange(0, ta.value.length);
        const ok = document.execCommand('copy');
        ta.setAttribute('readonly', 'readonly');
        toast(ok ? 'Текст скопирован' : 'Выдели текст и скопируй вручную');
      } catch (e) {
        toast('Выдели текст и скопируй вручную');
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(ta.value).then(() => toast('Текст скопирован')).catch(fallback);
    } else {
      fallback();
    }
  }

  function sendRequest() {
    const w = state.withdraw;
    if (w.status !== 'none') { closeModal(); return; }
    w.sent++;
    w.status = 'sent';
    w.sentAt = Date.now();
    save();
    closeModal();
    toast('Заявка ушла. Хозяин уже читает.', 'good');
    refreshWithdraw();
    checkAch();
    checkStory();
  }

  function openChatModal() {
    const w = state.withdraw;
    let body = '';
    if (w.status === 'none') {
      body = '<p>Ты ещё ничего не отправлял. Хозяин ждёт.</p>';
    } else if (w.status === 'sent') {
      body = '<p><b>Ты:</b> Привет, Хозяин. Я натапал ' + fmt(state.totalEarned) + ' баллов…<br><br>' +
        '<b>Хозяин:</b> <i>печатает…</i></p>';
    } else if (w.status === 'read') {
      body = '<p><b>Ты:</b> Привет, Хозяин. Я натапал ' + fmt(state.totalEarned) + ' баллов…<br><br>' +
        '<b>Хозяин:</b> <i>прочитано, печатает…</i></p>';
    } else {
      body = '<p><b>Хозяин:</b> «Ты не первый. И не последний. Я тапал этот же тапок. ' +
        'Ты поймёшь — дальше по счёту ты будешь мной».<br><br>' +
        '<b>Хозяин:</b> «Выведу, когда дотапаешь до триллиона. Не раньше. Тапок не любит спешки».</p>';
    }
    openModal('<span class="m-ico">💬</span><h2>Переписка</h2>' + body +
      '<div class="m-actions"><button class="btn btn-primary" data-modal="close">Закрыть</button></div>');
  }

  function renderWithdraw() {
    const pane = $('#pane-withdraw');
    if (!pane) return;
    const w = state.withdraw;
    let html = '<div class="section-title">Касса тапков</div>';

    if (state.totalEarned < 1e6) {
      html += '<div class="card"><div class="locked-note">Вкладка закрыта.<br>' +
        'Дотапай до <b>1 000 000</b> баллов — и узнаешь, что здесь.<br><br>' +
        fmt(state.totalEarned) + ' / 1 000 000</div></div>';
      pane.innerHTML = html;
      return;
    }

    const coins = Math.floor(state.totalEarned / 1e6);
    const statusText = w.status === 'none' ? 'заявки нет'
      : w.status === 'sent' ? 'отправлено…'
      : w.status === 'read' ? 'прочитано, печатает…'
      : 'ответил';

    html += '<div class="card">' +
      '<h3>Тапко-коины</h3>' +
      '<div class="kv"><span>Курс</span><b>1 000 000 баллов = 1 ТПК</b></div>' +
      '<div class="kv"><span>Натапано всего</span><b>' + fmt(state.totalEarned) + '</b></div>' +
      '<div class="kv"><span>К выводу</span><b>' + fmt(coins) + ' ТПК</b></div>' +
      '<div class="kv"><span>Статус заявки</span><b>' + statusText + '</b></div>' +
      '</div>';

    html += '<div class="card">' +
      '<h3>Хозяин</h3>' +
      '<p>Вывод делает только Хозяин — лично, вручную, никому не доверяя. Напиши ему, и он ответит. ' +
      'Рано или поздно.</p>' +
      '<div class="m-actions">' +
        (w.status === 'none'
          ? '<button class="btn btn-gold" data-act="write">✉️ Написать Хозяину</button>'
          : '<button class="btn btn-primary" data-act="chat">💬 Переписка</button>' +
            '<button class="btn btn-ghost" data-act="write">✉️ Написать ещё</button>') +
      '</div>' +
      '</div>';

    html += '<div class="card">' +
      '<h3>Слухи</h3>' +
      '<p>«Кто дотапал до триллиона — тому Хозяин открывает дверь».<br>' +
      '«Золотые тапки — тапки тех, кто ушёл раньше».<br>' +
      '«В каждом тапке живёт чей-то палец».</p>' +
      '<div class="kv"><span>Дневник</span><b>' + state.story.length + ' / ' + STORY.length + ' записей</b></div>' +
      '</div>';

    html += '<div class="disclaimer">Это игра. Настоящих денег здесь нет, Хозяин — персонаж, ' +
      'а вывод существует только в твоей голове и в этом тапке.</div>';

    pane.innerHTML = html;
  }

  /* ==================== рендеры ==================== */
  function renderUpgrades() {
    const pane = $('#pane-upgrades');
    if (!pane) return;
    let html = '<div class="section-title">Тапай сильнее</div>';
    for (let i = 0; i < UPGRADES.length; i++) {
      const u = UPGRADES[i];
      const cost = upCost(u);
      html += '<button class="item" data-kind="upgrade" data-id="' + u.id + '" data-cost="' + cost + '">' +
        '<span class="item-ico">' + u.icon + '</span>' +
        '<span class="item-main">' +
          '<span class="item-name">' + u.name + '<b class="lvl">ур. ' + lvlUp(u.id) + '</b></span>' +
          '<span class="item-desc">' + u.desc + '</span>' +
        '</span>' +
        '<span class="item-cost"><b>' + fmt(cost) + '</b><small>баллов</small></span>' +
        '</button>';
    }
    pane.innerHTML = html;
  }

  function renderAuto() {
    const pane = $('#pane-auto');
    if (!pane) return;
    let html = '<div class="section-title">Тапают за тебя</div>';
    for (let i = 0; i < AUTO.length; i++) {
      const a = AUTO[i];
      const lv = lvlAuto(a.id);
      const cost = autoCost(a);
      const each = a.ps * stats.global;
      html += '<button class="item" data-kind="auto" data-id="' + a.id + '" data-cost="' + cost + '">' +
        '<span class="item-ico">' + a.icon + '</span>' +
        '<span class="item-main">' +
          '<span class="item-name">' + a.name + '<b class="lvl">x' + lv + '</b></span>' +
          '<span class="item-desc">' + a.desc + (lv > 0 ? ' · сейчас ' + fmt(lv * each) + '/сек' : '') + '</span>' +
        '</span>' +
        '<span class="item-cost"><b>' + fmt(cost) + '</b><small>баллов</small></span>' +
        '</button>';
    }
    pane.innerHTML = html;
  }

  function renderSkins() {
    const pane = $('#pane-skins');
    if (!pane) return;
    let html = '<div class="section-title">Гардероб · ' + state.skins.length + ' / ' + SKINS.length + '</div>' +
      '<div class="skins-grid">';
    for (let i = 0; i < SKINS.length; i++) {
      const s = SKINS[i];
      const owned = state.skins.indexOf(s.id) >= 0;
      const eq = state.skin === s.id;
      let foot;
      if (owned) foot = eq ? 'надето' : 'надеть';
      else foot = '<b>' + fmt(s.cost) + '</b> ' + (s.currency === 'fluff' ? 'пуха' : 'баллов');

      html += '<button class="skin-card' + (eq ? ' eq' : '') + (owned ? '' : ' locked-card') + '"' +
        ' data-skin="' + s.id + '" data-owned="' + (owned ? 1 : 0) + '"' +
        ' data-cost="' + (owned ? 0 : s.cost) + '" data-cur="' + (s.currency || 'points') + '">' +
        '<div class="skin-art' + (owned ? '' : ' locked') + '">' + slipperSVG(s) + '</div>' +
        '<div class="skin-name">' + s.name + '</div>' +
        '<div class="skin-rarity r-' + s.r + '">' + s.rarity + '</div>' +
        '<div class="skin-foot">' + foot + '</div>' +
        '</button>';
    }
    html += '</div>';
    pane.innerHTML = html;
  }

  function renderQuests() {
    const pane = $('#pane-quests');
    if (!pane) return;
    if (!state.quests.length) genQuests();
    let html = '<div class="section-title">Задания</div>';
    for (let i = 0; i < state.quests.length; i++) {
      const q = state.quests[i];
      const t = QUESTS.find(x => x.id === q.id) || { icon: '📋', text: 'Задание' };
      html += '<div class="quest" data-q="' + i + '">' +
        '<div class="quest-top"><span class="quest-ico">' + t.icon + '</span>' +
          '<span class="quest-txt">' + t.text.replace('{g}', q.goal) + '</span></div>' +
        '<div class="quest-prog"><i data-qfill="' + i + '" style="width:0%"></i></div>' +
        '<div class="quest-bot">' +
          '<span class="quest-num" data-qnum="' + i + '">0 / ' + q.goal + '</span>' +
          '<button class="btn btn-gold" data-claim="' + i + '">Забрать</button>' +
        '</div>' +
        '</div>';
    }
    pane.innerHTML = html;
    updateQuests();
  }

  function updateQuests() {
    const pane = $('#pane-quests');
    if (!pane || curTab !== 'quests') return;
    for (let i = 0; i < state.quests.length; i++) {
      const q = state.quests[i];
      const prog = Math.min(q.goal, Math.max(0, metricVal(q.metric) - q.base));
      const pct = Math.max(0, Math.min(100, (prog / q.goal) * 100));
      const fill = pane.querySelector('[data-qfill="' + i + '"]');
      const num = pane.querySelector('[data-qnum="' + i + '"]');
      const btn = pane.querySelector('[data-claim="' + i + '"]');
      if (fill) fill.style.width = pct + '%';
      if (num) num.textContent = Math.floor(prog) + ' / ' + q.goal;
      if (btn) {
        btn.disabled = q.done || prog < q.goal;
        btn.textContent = q.done ? 'Готово' : 'Забрать';
      }
    }
  }

  function renderAch() {
    const pane = $('#pane-ach');
    if (!pane) return;
    let html = '<div class="section-title">Достижения ' + state.ach.length + ' / ' + ACHIEVEMENTS.length +
      ' · каждое +2%</div><div class="ach-grid">';
    for (let i = 0; i < ACHIEVEMENTS.length; i++) {
      const a = ACHIEVEMENTS[i];
      const on = state.ach.indexOf(a.id) >= 0;
      html += '<div class="ach-item' + (on ? ' on' : '') + '">' +
        '<div class="ach-ico">' + a.icon + '</div>' +
        '<div class="ach-name">' + a.name + '</div>' +
        '<div class="ach-desc">' + a.desc + '</div>' +
        '</div>';
    }
    html += '</div>';
    pane.innerHTML = html;
  }

  /* ==================== дневник ==================== */
  function openStoryModal() {
    if (!state.story.length) {
      openModal('<span class="m-ico">📜</span><h2>Дневник пуст</h2>' +
        '<p>Записей пока нет. Тапай — тапок сам расскажет, что помнит.</p>' +
        '<div class="m-actions"><button class="btn btn-primary" data-modal="close">Ладно</button></div>');
      return;
    }
    let html = '<span class="m-ico">📜</span><h2>Дневник · ' + state.story.length + ' / ' + STORY.length + '</h2>';
    for (let i = 0; i < STORY.length; i++) {
      const e = STORY[i];
      if (state.story.indexOf(e.id) < 0) continue;
      html += '<div class="card"><h3>' + e.icon + ' ' + e.title + '</h3><p>' +
        String(e.text).replace(/\n/g, '<br>') + '</p></div>';
    }
    const lockedCount = STORY.length - state.story.length;
    if (lockedCount > 0) html += '<p style="font-size:11px;color:#8b7fae">Ещё ' + lockedCount + ' записей скрыто.</p>';
    html += '<div class="m-actions"><button class="btn btn-primary" data-modal="close">Закрыть</button></div>';
    openModal(html);
  }

  function openHelpModal() {
    openModal(
      '<span class="m-ico">❓</span><h2>Как играть</h2>' +
      '<p><b>1.</b> Тапай по тапку. Каждый тап даёт баллы.<br>' +
      '<b>2.</b> Быстрые тапы копят <b>комбо</b> — до x' + (1 + stats.comboMax).toFixed(1) + ' прямо сейчас.<br>' +
      '<b>3.</b> В «Прокачке» покупай силу и криты, в «Авто» — тапки, которые тапают за тебя.<br>' +
      '<b>4.</b> Лови <b>золотой тапок</b>: он появляется случайно и даёт много баллов.<br>' +
      '<b>5.</b> В «Скинах» переодевай тапок — каждый скин даёт бонус ко всему.<br>' +
      '<b>6.</b> 🧼 <b>Стирка</b> смывает прогресс и даёт пух: +5% ко всему навсегда.<br>' +
      '<b>7.</b> Дотапай до миллиона и открой вкладку «Вывод» — там Хозяин.</p>' +
      '<div class="m-actions"><button class="btn btn-primary" data-modal="close">Погнали</button></div>'
    );
  }

  /* ==================== новая жизнь ==================== */
  function doNewGamePlus() {
    closeModal();
    state.points = 0;
    state.runEarned = 0;
    state.upgrades = {};
    state.auto = {};
    state.fluff += 100;
    state.prestiges++;
    state.ended = true;
    stats = getStats();
    genQuests();
    renderSlipper();
    renderUpgrades();
    renderAuto();
    renderSkins();
    renderQuests();
    renderWithdraw();
    save();
    toast('Новая жизнь. +100 пуха. Тапок помнит.', 'gold');
  }

  /* ==================== вкладки ==================== */
  function switchTab(name) {
    curTab = name;
    $$('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
    $$('.pane').forEach(p => p.classList.toggle('active', p.id === 'pane-' + name));
    if (name === 'skins') renderSkins();
    if (name === 'quests') renderQuests();
    if (name === 'ach') renderAch();
    if (name === 'withdraw') renderWithdraw();
  }

  /* ==================== HUD ==================== */
  function updateHud() {
    els.points.textContent = fmt(state.points);
    els.rate.textContent = '+' + fmt(stats.ps);
    els.fluff.textContent = fmt(state.fluff);
    els.statTap.textContent = fmt(stats.tapValue);
    const cm = comboMultNow();
    els.statCombo.textContent = 'x' + cm.toFixed(1);
    els.statMult.textContent = 'x' + (stats.global >= 100 ? fmt(stats.global) : stats.global.toFixed(2));

    if (combo > 1) {
      els.comboBox.hidden = false;
      els.comboMult.textContent = 'x' + cm.toFixed(1) + ' комбо';
      const p = Math.min(1, Math.min(combo * 0.1, stats.comboMax) / stats.comboMax);
      els.comboFill.style.width = (p * 100).toFixed(0) + '%';
    } else {
      els.comboBox.hidden = true;
    }
  }

  function updateLists() {
    const items = $$('[data-kind]');
    for (let i = 0; i < items.length; i++) {
      const el = items[i];
      const can = state.points >= Number(el.dataset.cost || 0);
      el.classList.toggle('can', can);
      el.classList.toggle('poor', !can);
    }
    const cards = $$('.skin-card[data-owned="0"]');
    for (let i = 0; i < cards.length; i++) {
      const el = cards[i];
      const bal = el.dataset.cur === 'fluff' ? state.fluff : state.points;
      el.classList.toggle('buyable', bal >= Number(el.dataset.cost || 0));
    }
    updateQuests();
  }

  /* ==================== события ==================== */
  function bindEvents() {
    els.wrap.addEventListener('pointerdown', ev => {
      ev.preventDefault();
      onTap(ev);
    }, { passive: false });

    document.addEventListener('contextmenu', ev => ev.preventDefault());

    $('#tabs').addEventListener('click', ev => {
      const btn = ev.target.closest('.tab');
      if (btn) switchTab(btn.dataset.tab);
    });

    $('#pane-upgrades').addEventListener('click', ev => {
      const el = ev.target.closest('[data-kind="upgrade"]');
      if (el) buyUpgrade(el.dataset.id);
    });

    $('#pane-auto').addEventListener('click', ev => {
      const el = ev.target.closest('[data-kind="auto"]');
      if (el) buyAuto(el.dataset.id);
    });

    $('#pane-skins').addEventListener('click', ev => {
      const el = ev.target.closest('.skin-card');
      if (el) onSkinClick(el.dataset.skin);
    });

    $('#pane-quests').addEventListener('click', ev => {
      const el = ev.target.closest('[data-claim]');
      if (el && !el.disabled) claimQuest(Number(el.dataset.claim));
    });

    $('#pane-withdraw').addEventListener('click', ev => {
      const el = ev.target.closest('[data-act]');
      if (!el) return;
      if (el.dataset.act === 'write') openWriteModal();
      if (el.dataset.act === 'chat') openChatModal();
    });

    $('#btnPrestige').addEventListener('click', openPrestigeModal);
    $('#btnStory').addEventListener('click', openStoryModal);
    $('#btnHelp').addEventListener('click', openHelpModal);

    $('#modalX').addEventListener('click', closeModal);
    els.modal.addEventListener('click', ev => {
      if (ev.target === els.modal) closeModal();
    });

    els.modalBody.addEventListener('click', ev => {
      const el = ev.target.closest('[data-modal]');
      if (!el) return;
      const act = el.dataset.modal;
      if (act === 'close') closeModal();
      else if (act === 'copy') copyMsg();
      else if (act === 'send') sendRequest();
      else if (act === 'prestige') doPrestige();
      else if (act === 'ending') doNewGamePlus();
    });
  }

  /* ==================== оффлайн ==================== */
  function applyOffline() {
    if (!state.lastSave) return;
    const seconds = (Date.now() - state.lastSave) / 1000;
    const capped = Math.min(Math.max(0, seconds), 8 * 3600);
    if (capped < 120 || stats.ps <= 0) return;
    const gain = stats.ps * capped * 0.6;
    earn(gain);
    setTimeout(() => toast('Пока тебя не было: +' + fmt(gain) + ' баллов', 'good'), 900);
  }

  /* ==================== цикл ==================== */
  let lastTick = Date.now();
  let frame = 0;

  function loop() {
    const now = Date.now();
    const dt = Math.min(Math.max((now - lastTick) / 1000, 0), 2);
    lastTick = now;

    if (stats.ps > 0) earn(stats.ps * dt);
    if (combo > 0 && performance.now() - lastTapAt > 950) combo = 0;

    updateHud();
    frame++;
    if (frame % 6 === 0) updateLists();
    if (frame % 90 === 0) {
      stats = getStats();
      updateWithdrawTimers();
      checkAch();
      checkStory();
    }
    requestAnimationFrame(loop);
  }

  /* ==================== старт ==================== */
  function init() {
    if (!state.quests.length) genQuests();
    stats = getStats();
    renderSlipper();
    renderUpgrades();
    renderAuto();
    renderSkins();
    renderQuests();
    renderAch();
    renderWithdraw();
    updateHud();
    bindEvents();
    applyOffline();
    checkAch();
    checkStory();
    save();

    lastTick = Date.now();
    requestAnimationFrame(loop);

    setInterval(save, 5000);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) save();
      else { lastTick = Date.now(); frame = 0; }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
