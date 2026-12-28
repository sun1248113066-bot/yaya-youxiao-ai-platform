// Persistent localStorage state including monetization VIP unlock & creator lead-gen contact

const STORAGE_KEY = 'yaya_youxiao_ai_v3';

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getDefaultState() {
  return {
    date: todayStr(),
    childName: '乐乐',
    childAge: 6,
    eyeLimitMinutes: 15,
    muted: false,
    stars: 0,
    totalMinutesSaved: 15,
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
    customPrintChars: '山水火日月木田禾',
    posterFooterTag: '芽芽·幼小AI伴学｜零广告·不费妈·每天15分钟',
    creatorContact: '小红书搜「芽芽伴学」领取早鸟码与全套字帖',
    isVip: false,
    rewards: [
      { id: 'r1', title: '周末去公园玩沙 30 分钟', cost: 4, redeemed: false },
      { id: 'r2', title: '今晚睡前多讲 1 个绘本故事', cost: 2, redeemed: false },
      { id: 'r3', title: '贴一枚自主学习小红花勋章', cost: 3, redeemed: false },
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
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('yaya_youxiao_ai_v2');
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
    // ignore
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
  if (stars >= 4) return { name: '智慧小果果', badge: '4/4 通关', level: 4, next: '今日四大任务全部点亮' };
  if (stars === 3) return { name: '绽放小花朵', badge: '3/4 进度', level: 3, next: '再完成 1 项即结智慧果' };
  if (stars === 2) return { name: '舒展小嫩芽', badge: '2/4 进度', level: 2, next: '再完成 1 项开出小花' };
  if (stars === 1) return { name: '破土小芽芽', badge: '1/4 进度', level: 1, next: '继续加油点亮第二项' };
  return { name: '待唤醒种子', badge: '0/4 进度', level: 0, next: '点开任意任务卡立即发芽' };
}
