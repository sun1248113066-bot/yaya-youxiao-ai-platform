import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

// Load .env if present (zero external dependency)
const envPath = path.join(ROOT_DIR, '.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

const app = express();
app.use(express.json({ limit: '64kb' }));

const PORT = Number(process.env.PORT || 3001);
const DAILY_LIMIT = Number(process.env.DAILY_LIMIT_PER_IP || 40);

// In-memory daily IP rate limiter
const usageMap = new Map();
function checkRateLimit(ip) {
  const today = new Date().toISOString().slice(0, 10);
  const key = `${today}:${ip}`;
  const count = usageMap.get(key) || 0;
  if (count >= DAILY_LIMIT) {
    return { allowed: false, remaining: 0 };
  }
  usageMap.set(key, count + 1);
  // Prevent unbounded growth across days
  if (usageMap.size > 5000) {
    for (const k of usageMap.keys()) {
      if (!k.startsWith(today)) usageMap.delete(k);
    }
  }
  return { allowed: true, remaining: DAILY_LIMIT - count - 1 };
}

const CHILD_SAFE_SYSTEM_PROMPT = `你是“小芽”，一位陪伴 5-8 岁中国小朋友的温柔 AI 伴学小书童。
严格遵守以下安全与表达规范：
1. 语言简短、温暖、有童趣，像绘本老师一样鼓励孩子，单次回复控制在 120 字以内。
2. 严禁出现任何暴力、恐怖、说教、焦虑、成人或网络烂梗内容。
3. 遇到孩子犯错，先表扬努力，再用生活化的小例子引导思考，不直接批评。
4. 严格按照请求的场景与格式输出，不要输出多余的 Markdown 代码块标记。`;

function buildTaskPrompt(task, payload) {
  const childName = String(payload?.childName || '宝贝').slice(0, 12);
  switch (task) {
    case 'hanzi_story': {
      const chars = Array.isArray(payload?.chars) ? payload.chars.slice(0, 8) : ['山', '水', '日'];
      return `小朋友“${childName}”刚刚认真描红学会了这几个汉字：【${chars.join('、')}】。
请你把这几个字全部自然地编进一个 80~110 字的睡前小冒险故事里，让孩子觉得自己认识的字“活过来了”！
要求：温暖有趣，把用上的目标汉字用【】括起来，最后用一句话表扬${childName}。`;
    }
    case 'math_feynman': {
      const a = Number(payload?.a || 8);
      const b = Number(payload?.b || 5);
      const answer = a + b;
      return `小朋友“${childName}”刚刚当小老师，用“凑十法”教会了笨笨熊：${a} + ${b} = ${answer}（先凑满10，再加上剩下的）。
请你扮演恍然大悟的“笨笨熊”，用 40~60 字夸张又可爱地夸奖这位小老师，并说一句“原来不用掰手指这么快呀！”。`;
    }
    case 'english_chat': {
      const childSaid = String(payload?.text || 'ice cream').slice(0, 80);
      const scene = String(payload?.scene || '小熊冰淇淋店');
      return `情景：${scene}。小朋友“${childName}”刚刚勇敢开口说了一句英文：“${childSaid}”。
请你扮演热情的熊老板，先用非常简单的 1 句英文夸奖并回应（不超过 12 个英文单词），再附上一行简短中文翻译和 1 句对${childName}勇敢开口的夸赞。`;
    }
    case 'ai_prompt_magic': {
      const hero = String(payload?.hero || '橘猫');
      const outfit = String(payload?.outfit || '戴着宇航员头盔');
      const place = String(payload?.place || '在月球上');
      const action = String(payload?.action || '吃大西瓜');
      return `小朋友“${childName}”给 AI 下了一条非常清楚的魔法指令：“${outfit}的${hero}，${place}${action}”。
请你先用 65~90 字把这个画面写成一段色彩鲜活的奇妙绘本故事，再另起一行用 1 句话夸奖他：“小芽点评：因为你说清楚了主角、装扮、地点和动作，AI 一下就听懂啦！”`;
    }
    case 'ai_bug_quiz': {
      return `请为 6 岁小朋友出一道“AI 抓虫小侦探”趣味题：编一句调皮 AI 故意说错的常识糊涂话（围绕动物、植物、天文或图形），并给出正确解释。
严格按 JSON 输出，不要带其他文字：
{"statement":"调皮AI说的糊涂话（25字内）","isFake":true,"truth":"正确的小知识解释（35字内）","hint":"给小朋友的一句启发提示（20字内）"}`;
    }
    default:
      return `请用 40 字以内温暖地鼓励小朋友“${childName}”继续今天的 15 分钟趣味探索！`;
  }
}

async function callOpenAICompatible({ baseUrl, apiKey, model, userPrompt }) {
  const endpoint = `${baseUrl.replace(/\/$/, '')}/chat/completions`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.75,
        max_tokens: 260,
        messages: [
          { role: 'system', content: CHILD_SAFE_SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
      }),
      signal: controller.signal,
    });
    if (!resp.ok) {
      const errText = await resp.text().catch(() => '');
      throw new Error(`HTTP ${resp.status}: ${errText.slice(0, 120)}`);
    }
    const data = await resp.json();
    const content = data?.choices?.[0]?.message?.content?.trim();
    if (!content) throw new Error('Empty LLM response');
    return content;
  } finally {
    clearTimeout(timer);
  }
}

app.get('/api/health', (_req, res) => {
  const configured = Boolean(process.env.AI_API_KEY && process.env.AI_BASE_URL);
  res.json({
    ok: true,
    aiConfigured: configured,
    model: configured ? process.env.AI_MODEL || 'glm-4-flash-250414' : 'offline-smart-engine',
  });
});

app.post('/api/ai', async (req, res) => {
  const ip = req.headers['x-forwarded-for']?.toString().split(',')[0]?.trim() || req.socket.remoteAddress || 'local';
  const rate = checkRateLimit(ip);
  if (!rate.allowed) {
    return res.status(429).json({
      ok: false,
      fallback: true,
      error: '今日免费 AI 额度已用完，已自动切换本地伴学模式',
    });
  }

  const { task, payload } = req.body || {};
  const userPrompt = buildTaskPrompt(task, payload);

  const primary = {
    baseUrl: process.env.AI_BASE_URL || 'https://open.bigmodel.cn/api/paas/v4',
    apiKey: process.env.AI_API_KEY || '',
    model: process.env.AI_MODEL || 'glm-4-flash-250414',
  };
  const fallback = {
    baseUrl: process.env.AI_FALLBACK_BASE_URL || '',
    apiKey: process.env.AI_FALLBACK_API_KEY || '',
    model: process.env.AI_FALLBACK_MODEL || '',
  };

  if (!primary.apiKey) {
    return res.json({
      ok: false,
      fallback: true,
      remaining: rate.remaining,
      reason: 'NO_SERVER_KEY',
    });
  }

  try {
    const content = await callOpenAICompatible({ ...primary, userPrompt });
    return res.json({ ok: true, content, provider: primary.model, remaining: rate.remaining });
  } catch (primaryErr) {
    if (fallback.apiKey && fallback.baseUrl && fallback.model) {
      try {
        const content = await callOpenAICompatible({ ...fallback, userPrompt });
        return res.json({ ok: true, content, provider: fallback.model, remaining: rate.remaining });
      } catch (_fallbackErr) {
        // Fall through to client offline engine
      }
    }
    return res.json({
      ok: false,
      fallback: true,
      remaining: rate.remaining,
      reason: primaryErr.message || 'UPSTREAM_ERROR',
    });
  }
});

// Serve built frontend when dist/ exists
const distDir = path.join(ROOT_DIR, 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`[芽芽·幼小AI伴学平台] 服务已启动: http://localhost:${PORT}`);
});
