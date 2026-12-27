// Persistent localStorage state for child profile, daily quests, rewards, mute state, and AI API key

const STORAGE_KEY = 'yaya_youxiao_ai_v2';

function todayStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getDefaultState() {
  return {
    date: todayStr(),
    childName: '乐乐',
    childAge: 6,
    eyeLimitMinutes: 15,
    muted: false,
    stars: 0,
    completed: {
      chinese: false,
      math: false,
      english: false,
      ai: false,
    },
    practicedChars: ['山', '水', '日'],
    mathSolved: 0,
    patternsSolved: 0,
    englishSpoken: [],
    englishQuizScore: 0,
    aiBugsCaught: 0,
    mazeCleared: 0,
    latestStory: '',
    latestMagicPrompt: '',
    latestMagicStory: '',
    customPrintChars: '山水火日月木',
    posterFooterTag: '芽芽·幼小AI伴学平台（零广告 · 不费妈 · 每天15分钟护眼启蒙）',
    rewards: [
      { id: 'r1', title: '周末去公园挖沙 30 分钟', cost: 4, redeemed: false },
      { id: 'r2', title: '今晚睡前多听 1 个绘本故事', cost: 2, redeemed: false },
      { id: 'r3', title: '免催促自主刷牙小勋章', cost: 3, redeemed: false },
    ],
    aiConfig: {
      baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
      apiKey: '',
      model: 'glm-4-flash-250414',
    },
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('yaya_youxiao_ai_v1');
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw);
    const defaults = getDefaultState();
    return {
      ...defaults,
      ...parsed,
      completed: { ...defaults.completed, ...(parsed.completed || {}) },
      aiConfig: { ...defaults.aiConfig, ...(parsed.aiConfig || {}) },
      rewards: Array.isArray(parsed.rewards) && parsed.rewards.length ? parsed.rewards : defaults.rewards,
    };
  } catch {
    return getDefaultState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota issues
  }
}

export function markModuleDone(state, moduleKey) {
  if (!state.completed[moduleKey]) {
    state.completed[moduleKey] = true;
    state.stars = (state.stars || 0) + 1;
    saveState(state);
    return true;
  }
  saveState(state);
  return false;
}

export function getSproutStage(stars) {
  if (stars >= 4) return { name: '智慧小果果', emoji: '🍎', level: 4, next: '今日全部通关啦！' };
  if (stars === 3) return { name: '绽放小花朵', emoji: '🌼', level: 3, next: '再拿 1 颗星结智慧果' };
  if (stars === 2) return { name: '舒展小嫩芽', emoji: '🌿', level: 2, next: '再拿 1 颗星开小花' };
  if (stars === 1) return { name: '破土小芽芽', emoji: '🌱', level: 1, next: '再拿 1 颗星长新叶' };
  return { name: '神奇小种子', emoji: '🌰', level: 0, next: '完成 1 个任务就能发芽' };
}
