/* ==========================================================
   ТАПОЧКА — данные игры
   ========================================================== */

/* ---------- Ручная прокачка ---------- */
const UPGRADES = [
  {
    id: 'power', name: 'Сила тапка', icon: '💪',
    desc: '+1 балл за каждый тап', base: 15, growth: 1.16
  },
  {
    id: 'soft', name: 'Мягкость', icon: '☁️',
    desc: '+12% к каждому тапу', base: 160, growth: 1.24
  },
  {
    id: 'crit', name: 'Хлёсткость', icon: '⚡',
    desc: '+3% шанс крита (x5 баллов)', base: 420, growth: 1.30
  },
  {
    id: 'critpow', name: 'Хлёсткость II', icon: '💥',
    desc: '+25% к силе крита', base: 2200, growth: 1.34
  },
  {
    id: 'combo', name: 'Ритм', icon: '🎵',
    desc: '+0.5 к максимуму комбо', base: 5200, growth: 1.30
  },
  {
    id: 'magnet', name: 'Нюх на золото', icon: '🧲',
    desc: '+0.4% шанс золотого тапка', base: 24000, growth: 1.42
  }
];

/* ---------- Автотапки ---------- */
const AUTO = [
  { id: 'a1', name: 'Автотапок', icon: '🤖', desc: '+1 балл/сек', base: 40, growth: 1.15, ps: 1 },
  { id: 'a2', name: 'Дедовский носок', icon: '🧦', desc: '+8 баллов/сек', base: 900, growth: 1.15, ps: 8 },
  { id: 'a3', name: 'Стиральная машина', icon: '🌀', desc: '+65 баллов/сек', base: 14000, growth: 1.15, ps: 65 },
  { id: 'a4', name: 'Пылесос', icon: '🌪️', desc: '+500 баллов/сек', base: 170000, growth: 1.15, ps: 500 },
  { id: 'a5', name: 'Конвейер тапков', icon: '🏭', desc: '+4 000 баллов/сек', base: 2200000, growth: 1.15, ps: 4000 },
  { id: 'a6', name: 'Тапковый завод', icon: '🏗️', desc: '+32 000 баллов/сек', base: 28000000, growth: 1.15, ps: 32000 },
  { id: 'a7', name: 'Квантовый тапок', icon: '🌌', desc: '+260 000 баллов/сек', base: 420000000, growth: 1.15, ps: 260000 },
  { id: 'a8', name: 'Тапковый бог', icon: '👁️', desc: '+2 500 000 баллов/сек', base: 8500000000, growth: 1.15, ps: 2500000 }
];

/* ---------- Скины ---------- */
const SKINS = [
  {
    id: 'classic', name: 'Классика', rarity: 'обычный', r: 'common',
    desc: 'Тот самый тапок из прихожей.', cost: 0, bonus: 0,
    c: { sole: '#c98a3c', base: '#e0a95c', strap: '#8b4b2a', accent: '#ffd7a0' },
    pattern: 'none', anim: ''
  },
  {
    id: 'home', name: 'Домашний', rarity: 'обычный', r: 'common',
    desc: 'Мягкий, как бабушкина котлета.', cost: 1500, bonus: 0.05,
    c: { sole: '#5b8bb8', base: '#8ec5e8', strap: '#345d82', accent: '#eaf7ff' },
    pattern: 'dots', anim: ''
  },
  {
    id: 'sport', name: 'Спортивный', rarity: 'обычный', r: 'common',
    desc: 'Три полоски и боль в колене.', cost: 12000, bonus: 0.08,
    c: { sole: '#2b2b33', base: '#4a4a58', strap: '#e63946', accent: '#ffffff' },
    pattern: 'stripes', anim: ''
  },
  {
    id: 'meme', name: 'Мемный', rarity: 'редкий', r: 'rare',
    desc: 'На нём напечатан смайлик. Он смотрит.', cost: 150000, bonus: 0.14,
    c: { sole: '#22a06b', base: '#4ade80', strap: '#166534', accent: '#fef08a' },
    pattern: 'dots', anim: ''
  },
  {
    id: 'neon', name: 'Неоновый', rarity: 'редкий', r: 'rare',
    desc: 'Светится в темноте. И в свете тоже.', cost: 900000, bonus: 0.18,
    c: { sole: '#1b0b3a', base: '#3d1a78', strap: '#22d3ee', accent: '#e879f9' },
    pattern: 'stars', anim: 'pulse', glow: true
  },
  {
    id: 'cat', name: 'Кошачий', rarity: 'редкий', r: 'rare',
    desc: 'Мурчит, если тапать долго.', cost: 6000000, bonus: 0.22,
    c: { sole: '#f3a683', base: '#fbd0b5', strap: '#8d4a2f', accent: '#3b1f14' },
    pattern: 'cat', anim: ''
  },
  {
    id: 'frog', name: 'Жабий', rarity: 'редкий', r: 'rare',
    desc: 'Квакает на крит.', cost: 30000000, bonus: 0.26,
    c: { sole: '#3f8f3f', base: '#7bc96f', strap: '#255a25', accent: '#f7f7c8' },
    pattern: 'frog', anim: ''
  },
  {
    id: 'sock', name: 'Носок-предатель', rarity: 'эпический', r: 'epic',
    desc: 'Он не тапок. Но он старается.', cost: 90000000, bonus: 0.28,
    c: { sole: '#8b1f3f', base: '#d94f6d', strap: '#f8e3c8', accent: '#ffe08a' },
    pattern: 'stripes', anim: ''
  },
  {
    id: 'space', name: 'Космический', rarity: 'эпический', r: 'epic',
    desc: 'Внутри — звёзды. Снаружи — тапок.', cost: 800000000, bonus: 0.34,
    c: { sole: '#0f1a3d', base: '#25347a', strap: '#7dd3fc', accent: '#ffffff' },
    pattern: 'stars', anim: 'float', glow: true
  },
  {
    id: 'lava', name: 'Лавовый', rarity: 'эпический', r: 'epic',
    desc: 'Осторожно: горячий. Но не жжёт.', cost: 7000000000, bonus: 0.4,
    c: { sole: '#7f1d1d', base: '#ea580c', strap: '#fbbf24', accent: '#fde68a' },
    pattern: 'flames', anim: 'pulse', glow: true
  },
  {
    id: 'ice', name: 'Ледяной', rarity: 'эпический', r: 'epic',
    desc: 'Надет без носка. Смело.', cost: 60000000000, bonus: 0.46,
    c: { sole: '#1e5f8f', base: '#a5e5ff', strap: '#e0f7ff', accent: '#ffffff' },
    pattern: 'crystal', anim: ''
  },
  {
    id: 'gold', name: 'Золотой', rarity: 'легендарный', r: 'legend',
    desc: 'Позолочен на последние баллы.', cost: 500000000000, bonus: 0.55,
    c: { sole: '#a66a00', base: '#ffd166', strap: '#fff2b8', accent: '#fffbe8' },
    pattern: 'stars', anim: 'pulse', glow: true
  },
  {
    id: 'rainbow', name: 'Радужный', rarity: 'легендарный', r: 'legend',
    desc: 'Покрашен всеми красками сразу.', cost: 4000000000000, bonus: 0.65,
    c: { sole: '#7c3aed', base: '#c084fc', strap: '#f472b6', accent: '#ffffff' },
    pattern: 'rainbow', anim: 'hue', glow: true
  },
  {
    id: 'void', name: 'Пустотный', rarity: 'мифический', r: 'myth',
    desc: 'Внутри пустота. Она тапает в ответ.', cost: 30, currency: 'fluff', bonus: 0.8,
    c: { sole: '#0a0a12', base: '#1a1a2e', strap: '#7c3aed', accent: '#a78bfa' },
    pattern: 'void', anim: 'float', glow: true
  },
  {
    id: 'ancient', name: 'Древний', rarity: 'мифический', r: 'myth',
    desc: 'Ему столько лет, что он помнит тебя.', cost: 90, currency: 'fluff', bonus: 1.0,
    c: { sole: '#3b2a1a', base: '#6b4f2a', strap: '#d4a373', accent: '#ffe8b0' },
    pattern: 'rune', anim: '', glow: true
  },
  {
    id: 'owner', name: 'Тапок Хозяина', rarity: '???', r: 'secret',
    desc: 'Не продаётся. Примеряется.', cost: 260, currency: 'fluff', bonus: 1.4,
    c: { sole: '#111018', base: '#26243a', strap: '#7cf7d4', accent: '#ffffff' },
    pattern: 'secret', anim: 'float', glow: true
  }
];

/* ---------- Достижения (каждое +2% ко всему) ---------- */
const ACHIEVEMENTS = [
  { id: 'ac1', icon: '👣', name: 'Первый шаг', desc: '1 тап', check: s => s.taps >= 1 },
  { id: 'ac2', icon: '✋', name: 'Сотня', desc: '100 тапов', check: s => s.taps >= 100 },
  { id: 'ac3', icon: '🖐️', name: 'Тысяча', desc: '1000 тапов', check: s => s.taps >= 1000 },
  { id: 'ac4', icon: '🧠', name: 'Мозоль', desc: '10000 тапов', check: s => s.taps >= 10000 },
  { id: 'ac5', icon: '🔨', name: 'Палец-молот', desc: '100000 тапов', check: s => s.taps >= 100000 },
  { id: 'ac6', icon: '💵', name: 'Первая тысяча', desc: '1000 баллов', check: s => s.totalEarned >= 1000 },
  { id: 'ac7', icon: '💰', name: 'Миллионер', desc: '1M баллов', check: s => s.totalEarned >= 1e6 },
  { id: 'ac8', icon: '💎', name: 'Миллиардер', desc: '1B баллов', check: s => s.totalEarned >= 1e9 },
  { id: 'ac9', icon: '🌌', name: 'Триллионер', desc: '1T баллов', check: s => s.totalEarned >= 1e12 },
  { id: 'ac10', icon: '⚡', name: 'Критик', desc: '100 критов', check: s => s.crits >= 100 },
  { id: 'ac11', icon: '💥', name: 'Крит-эксперт', desc: '1000 критов', check: s => s.crits >= 1000 },
  { id: 'ac12', icon: '✨', name: 'Золотой', desc: 'первый золотой тапок', check: s => s.goldens >= 1 },
  { id: 'ac13', icon: '🏹', name: 'Охотник', desc: '25 золотых', check: s => s.goldens >= 25 },
  { id: 'ac14', icon: '🛒', name: 'Покупатель', desc: '10 покупок', check: s => s.buys >= 10 },
  { id: 'ac15', icon: '🛍️', name: 'Шопоголик', desc: '100 покупок', check: s => s.buys >= 100 },
  { id: 'ac16', icon: '🧼', name: 'Первая стирка', desc: '1 стирка', check: s => s.prestiges >= 1 },
  { id: 'ac17', icon: '🫧', name: 'Чистюля', desc: '5 стирок', check: s => s.prestiges >= 5 },
  { id: 'ac18', icon: '🌀', name: 'Маньяк чистоты', desc: '10 стирок', check: s => s.prestiges >= 10 },
  { id: 'ac19', icon: '🎨', name: 'Коллекционер', desc: '5 скинов', check: s => s.skins.length >= 5 },
  { id: 'ac20', icon: '👗', name: 'Модник', desc: '12 скинов', check: s => s.skins.length >= 12 },
  { id: 'ac21', icon: '🤖', name: 'Автоматизация', desc: '1000/сек', check: (s, st) => st.ps >= 1000 },
  { id: 'ac22', icon: '🏭', name: 'Промышленник', desc: '1M/сек', check: (s, st) => st.ps >= 1e6 },
  { id: 'ac23', icon: '✉️', name: 'Написал Хозяину', desc: 'заявка на вывод', check: s => s.withdraw.sent >= 1 },
  { id: 'ac24', icon: '🔎', name: 'Просветлённый', desc: 'все записи', check: s => s.story.length >= STORY.length }
];

/* ---------- Задания ---------- */
const QUESTS = [
  { id: 'taps', icon: '👆', text: 'Сделай {g} тапов', metric: 'taps', goals: [60, 200, 500], reward: 1 },
  { id: 'earn', icon: '💸', text: 'Заработай {g} баллов', metric: 'earn', goals: [800, 6000, 60000], reward: 1 },
  { id: 'golden', icon: '✨', text: 'Поймай {g} золотых тапков', metric: 'goldens', goals: [1, 3, 5], reward: 2 },
  { id: 'buys', icon: '🛒', text: 'Купи {g} улучшений', metric: 'buys', goals: [3, 8, 20], reward: 1.5 },
  { id: 'crits', icon: '⚡', text: 'Сделай {g} критов', metric: 'crits', goals: [5, 20, 60], reward: 1.5 },
  { id: 'prestige', icon: '🧼', text: 'Пройди стирку {g} раз', metric: 'prestiges', goals: [1, 2, 3], reward: 3 }
];

/* ---------- Дневник / сюжет ---------- */
const STORY = [
  {
    id: 's1', icon: '✍️', title: 'Царапина на подошве',
    cond: s => s.taps >= 50,
    text: 'Ты тапаешь уже полсотни раз, когда замечаешь на подошве ровные царапины. Как будто кто-то вырезал слова: «НЕ ДОТАПАЙ ДО СТА». Ты, конечно, дотапаешь.'
  },
  {
    id: 's2', icon: '👃', title: 'Запах',
    cond: s => s.totalEarned >= 1000,
    text: 'Тысяча баллов. Тапок начинает пахнуть — не потом, а стиральным порошком и чем-то ещё. Чем-то старше тебя.'
  },
  {
    id: 's3', icon: '💥', title: 'Он вскрикнул',
    cond: s => s.crits >= 1,
    text: 'Первый крит. На долю секунды тебе показалось, что тапок вскрикнул — коротко, по-человечески. Ты списал это на жару и продолжил.'
  },
  {
    id: 's4', icon: '🗒️', title: 'Записка под стелькой',
    cond: s => s.totalEarned >= 250000,
    text: 'Под стелькой — сложенная бумажка. Внутри: «Если дойдёшь до миллиона — напиши мне. Вкладка „Вывод". Хозяин». Почерк подозрительно похож на твой.'
  },
  {
    id: 's5', icon: '🔓', title: 'Вкладка открылась',
    cond: s => s.totalEarned >= 1000000,
    text: 'Миллион. Внизу, там где раньше было пусто, появилась вкладка «Вывод». Она слегка светится, как подсвеченная холодильником кухня в три утра.'
  },
  {
    id: 's6', icon: '🧼', title: 'Первая стирка',
    cond: s => s.prestiges >= 1,
    text: 'Ты стираешь тапок — и всё, что ты натапал, смывается в порошковую пену. Остаётся только пух. Тапок стал другим. И он это знает.'
  },
  {
    id: 's7', icon: '✉️', title: 'Ты написал',
    cond: s => s.withdraw.sent >= 1,
    text: 'Сообщение ушло. Три точки, три точки, три точки. Хозяин не спит. Хозяин печатает.'
  },
  {
    id: 's8', icon: '🏅', title: 'Золотые тапки',
    cond: s => s.goldens >= 10,
    text: 'Десять золотых. И только теперь ты понимаешь: золотые тапки — это тапки тех, кто ушёл раньше. Каждый из них кому-то принадлежал.'
  },
  {
    id: 's9', icon: '👗', title: 'Переодевание',
    cond: s => s.skins.length >= 5,
    text: 'Ты переодеваешь тапок в пятый раз. Он молчит, но тебе кажется, что он доволен. Или что он примеряет тебя.'
  },
  {
    id: 's10', icon: '🌀', title: 'Голос из машинки',
    cond: s => s.totalEarned >= 1e9,
    text: 'Ночью стиральная машина сказала твоим голосом: «Ещё немного, и я вспомню». Ты не стирал в эту ночь. Ты просто слушал.'
  },
  {
    id: 's11', icon: '🫧', title: 'Пятая стирка',
    cond: s => s.prestiges >= 5,
    text: 'Пять стирок. «Ты стирал меня пять раз, — говорит тапок. — Я помню каждую. Ты — нет. Пока — нет».'
  },
  {
    id: 's12', icon: '🌗', title: 'Предпоследний',
    cond: s => s.skins.length >= 14,
    text: 'В галерее остался один незанятый слот. «Тапок Хозяина». Он не продаётся за баллы. Только за пух. Только если ты правда хочешь.'
  },
  {
    id: 's13', icon: '📨', title: 'Хозяин ответил',
    cond: s => s.withdraw.status === 'replied',
    text: '«Ты не первый. И не последний. Я тапал этот же тапок. Ты поймёшь — дальше по счёту ты будешь мной». Ни подписи, ни адреса. Только пух в кармане.'
  },
  {
    id: 's14', icon: '🕯️', title: 'РАЗВЯЗКА',
    cond: s => s.totalEarned >= 1e12,
    final: true,
    text: 'Триллион. Тапок вспыхивает тёплым светом и раскрывается — внутри нет ни стельки, ни швов, только маленькая прихожая и человек в ней.\n\nЭто ты. Чуть старше, чуть уставший, в одном тапке. Он тапал этот же тапок, чтобы когда-нибудь им стал ты. Хозяин — это не он и не она. Хозяин — это тот, кто тапает дольше всех.\n\n«Теперь твоя очередь сидеть в прихожей, — говорит он и уходит. — Кто-то ведь должен открывать миллион».\n\nТы остаёшься. Ты — Хозяин. Тапок — под тобой. Всё началось заново — и уже никогда не начиналось.'
  }
];
