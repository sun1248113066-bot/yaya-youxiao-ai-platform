// EdgeOne Makers Edge Function: /api/ai
// 在 EdgeOne Makers 项目控制台「环境变量」里填入 AI_API_KEY（智谱免费 Key），所有用户即可免填 Key 安全共享免费大模型！

const CHILD_SAFE_SYSTEM_PROMPT = `你是“小芽”，一位陪伴 5-8 岁中国小朋友的温柔 AI 伴学小书童。
1. 语言简短、温暖、有童趣，单次回复控制在 120 字以内。
2. 严禁出现暴力、恐怖、说教、焦虑或成人内容。
3. 严格按照场景输出，不要带多余的 Markdown 代码块。`;

function buildTaskPrompt(task, payload = {}) {
  const childName = String(payload.childName || '宝贝').slice(0, 12);
  switch (task) {
    case 'hanzi_story': {
      const chars = Array.isArray(payload.chars) ? payload.chars.slice(0, 8) : ['山', '水', '日'];
      return `小朋友“${childName}”刚描红学会了汉字：【${chars.join('、')}】。请把这些字自然编进一个 80~110 字的温暖睡前小冒险故事，目标字用【】括起来，最后用一句话表扬${childName}。`;
    }
    case 'math_feynman': {
      const a = Number(payload.a || 8);
      const b = Number(payload.b || 5);
      return `小朋友“${childName}”刚用凑十法教会笨笨熊 ${a} + ${b} = ${a + b}。请你扮演笨笨熊用 45~65 字可爱地夸奖这位小老师。`;
    }
    case 'english_chat': {
      const text = String(payload.text || 'Ice cream').slice(0, 80);
      const scene = String(payload.scene || '小熊冰淇淋店');
      return `情景：${scene}。小朋友“${childName}”勇敢说了英文：“${text}”。请先用 1 句 10 词以内的简单英文回应表扬，再附 1 行简短中文翻译。`;
    }
    case 'ai_prompt_magic': {
      return `小朋友“${childName}”给 AI 下了指令：“${payload.outfit}的${payload.hero}，${payload.place}${payload.action}”。请用 70 字内写成生动绘本故事，再另起一行用 1 句话表扬他把指令说清楚了。`;
    }
    case 'ai_bug_quiz': {
      return `为 6 岁孩子出一道“AI 抓虫小侦探”趣味常识题，严格返回 JSON：{"statement":"一句25字内的话","isFake":true,"truth":"35字内正确解释","hint":"18字内启发提示"}`;
    }
    default:
      return `用 40 字以内温暖鼓励${childName}。`;
  }
}

export async function onRequestPost(context) {
  const env = context.env || {};
  const apiKey = env.AI_API_KEY || '';
  const baseUrl = (env.AI_BASE_URL || 'https://open.bigmodel.cn/api/paas/v4').replace(/\/$/, '');
  const model = env.AI_MODEL || 'glm-4-flash-250414';

  if (!apiKey) {
    return new Response(JSON.stringify({ ok: false, fallback: true, reason: 'NO_EDGE_KEY' }), {
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  }

  try {
    const body = await context.request.json();
    const userPrompt = buildTaskPrompt(body?.task, body?.payload);
    const resp = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${apiKey}`,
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
    });

    if (!resp.ok) {
      return new Response(JSON.stringify({ ok: false, fallback: true, reason: `HTTP_${resp.status}` }), {
        headers: { 'content-type': 'application/json; charset=utf-8' },
      });
    }

    const data = await resp.json();
    const content = data?.choices?.[0]?.message?.content?.trim();
    if (!content) {
      return new Response(JSON.stringify({ ok: false, fallback: true, reason: 'EMPTY' }), {
        headers: { 'content-type': 'application/json; charset=utf-8' },
      });
    }

    return new Response(JSON.stringify({ ok: true, content, provider: model }), {
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, fallback: true, reason: err?.message || 'ERR' }), {
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  }
}
