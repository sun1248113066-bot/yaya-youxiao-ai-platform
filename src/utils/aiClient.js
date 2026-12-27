// 3-Tier Zero-Cost AI Client:
// 1. Backend /api/ai (when deployed with server free Zhipu GLM-4-Flash / Qwen key)
// 2. Direct browser BYOK call (when parent saves their own free Zhipu API key in settings)
// 3. Built-in Zero-Cost Smart Offline Engine (100% functional out of the box, 0 RMB)

const CHILD_SYSTEM = `你是“小芽”，一位陪伴5-8岁小朋友的温柔AI小书童。回复简短有童趣、充满鼓励、绝对安全，控制在120字以内。`;

function offlineEngine(task, payload = {}) {
  const name = payload.childName || '宝贝';
  switch (task) {
    case 'hanzi_story': {
      const chars = Array.isArray(payload.chars) && payload.chars.length ? payload.chars : ['山', '水', '日'];
      const highlighted = chars.map((c) => `【${c}】`).join('、');
      const hasSun = chars.includes('日') || chars.includes('月');
      const hasNature = chars.includes('山') || chars.includes('水') || chars.includes('木') || chars.includes('田');
      const opener = hasSun
        ? `清晨，暖暖的${chars.includes('日') ? '【日】' : '阳光'}光洒在魔法森林里，`
        : `今天天气真好，小芽背上小书包，`;
      const middle = hasNature
        ? `带着${name}刚刚写好的汉字宝贝 ${highlighted} 去探险！走过弯弯的小路，每个字都像小精灵一样跳起来挥手：“${name}写得真整齐，我们都活过来啦！”`
        : `和${name}一起用刚刚写出的 ${highlighted} 搭起了一座汉字城堡！微风吹过，汉字精灵们唱着歌给${name}鼓掌呢！`;
      return `${opener}${middle}\n\n🌱 小芽夸夸：${name}一笔一画特别认真，汉字精灵们都超喜欢你！`;
    }
    case 'math_feynman': {
      const a = payload.a ?? 8;
      const b = payload.b ?? 5;
      const need = 10 - a;
      const left = b - need;
      const ans = a + b;
      return `哇塞！！笨笨熊拍拍脑袋恍然大悟：“原来把 ${b} 分成 ${need} 和 ${left}，先把 ${a} 凑满 10，再加上剩下的 ${left}，马上就得到 ${ans} 啦！”\n\n🐻 谢谢${name}小老师，不用掰手指算得真快呀！`;
    }
    case 'english_chat': {
      const text = (payload.text || 'Ice cream').trim();
      return `Yay! "${text}" — You spoke so clearly and bravely!\n（中文：太棒啦！你说得又清楚又勇敢，这份香甜的冰淇淋奖励给最棒的 ${name}！）`;
    }
    case 'ai_prompt_magic': {
      const { hero = '橘色小猫', outfit = '戴着宇航员头盔', place = '在弯弯的月球上', action = '大口吃冰西瓜' } = payload;
      return `嗖的一声，魔法成真啦！只见一只${outfit}的${hero}，正稳稳地站${place}，开心地${action}！周围飘着亮晶晶的小星星，都在为${name}的超级想象力鼓掌呢！\n\n✨ 小芽点评：因为你说清楚了“主角 + 装扮 + 地点 + 动作”，AI 一下就听懂你的魔法指令啦！`;
    }
    case 'ai_bug_quiz': {
      const extras = [
        {
          statement: '“大象是用长长的鼻子来写作业和骑自行车的！”',
          isFake: true,
          truth: '哈哈抓到啦！大象的长鼻子用来吸水、闻气味和卷树叶，可不会写作业哦！',
          hint: '大象去上学吗？想想鼻子真正的作用~',
        },
        {
          statement: '“一年有春夏秋冬 4 个季节，冬天常常会下雪。”',
          isFake: false,
          truth: '判断超准！这次 AI 说的是真知识，一年确实有春夏秋冬四季。',
          hint: '数一数：春、夏、秋、冬一共几个呀？',
        },
      ];
      return JSON.stringify(extras[Math.floor(Math.random() * extras.length)]);
    }
    default:
      return `${name}真棒，继续今天的 15 分钟趣味探索吧！`;
  }
}

function buildClientPrompt(task, payload = {}) {
  const name = payload.childName || '宝贝';
  if (task === 'hanzi_story') {
    const chars = (payload.chars || ['山', '水', '日']).join('、');
    return `小朋友“${name}”刚描红学会了汉字：${chars}。请把这些字全部编进一个80-110字的温暖睡前冒险故事，目标字用【】标出，最后加一句表扬。`;
  }
  if (task === 'math_feynman') {
    return `小朋友“${name}”刚用凑十法教会笨笨熊 ${payload.a}+${payload.b}=${payload.a + payload.b}。请扮演笨笨熊用50字内可爱地夸奖这位小老师。`;
  }
  if (task === 'english_chat') {
    return `情景：小熊冰淇淋店。小朋友“${name}”勇敢说出了英文“${payload.text}”。请用1句10词以内的简单英文回应夸奖，再附1行简短中文翻译。`;
  }
  if (task === 'ai_prompt_magic') {
    return `小朋友“${name}”给AI下了指令：“${payload.outfit}的${payload.hero}，${payload.place}${payload.action}”。请用70字内写成生动绘本段落，最后用1句话表扬他把指令说得很清楚。`;
  }
  if (task === 'ai_bug_quiz') {
    return `给6岁孩子出一道“AI抓虫小侦探”常识题，严格返回JSON：{"statement":"一句25字内的话","isFake":true,"truth":"35字内正确解释","hint":"18字内提示"}`;
  }
  return `用40字鼓励${name}。`;
}

let serverAIEnabled = false;
export function setServerAIEnabled(flag) {
  serverAIEnabled = Boolean(flag);
}

export async function requestAI(task, payload, aiConfig) {
  // 1. Try backend proxy first if hosted with server AI key configured
  if (serverAIEnabled && typeof window !== 'undefined' && window.location.protocol.startsWith('http')) {
    try {
      const resp = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task, payload }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data?.ok && data.content) {
          return { text: data.content, source: `云端免费AI (${data.provider || 'GLM'})`, isLiveAI: true };
        }
      }
    } catch {
      // Static hosting without backend -> silently fall through
    }
  }

  // 2. Try direct browser BYOK free API key (e.g. Zhipu GLM-4-Flash) if parent configured one
  if (aiConfig?.apiKey && aiConfig?.baseUrl) {
    try {
      const endpoint = `${aiConfig.baseUrl.replace(/\/$/, '')}/chat/completions`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 9000);
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${aiConfig.apiKey.trim()}`,
        },
        body: JSON.stringify({
          model: aiConfig.model || 'glm-4-flash-250414',
          temperature: 0.75,
          max_tokens: 260,
          messages: [
            { role: 'system', content: CHILD_SYSTEM },
            { role: 'user', content: buildClientPrompt(task, payload) },
          ],
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (resp.ok) {
        const data = await resp.json();
        const content = data?.choices?.[0]?.message?.content?.trim();
        if (content) {
          return { text: content, source: `免费大模型 (${aiConfig.model || 'GLM-4-Flash'})`, isLiveAI: true };
        }
      }
    } catch {
      // Fall through cleanly to offline engine
    }
  }

  // 3. Zero-cost instant offline smart engine fallback
  await new Promise((r) => setTimeout(r, 420));
  return {
    text: offlineEngine(task, payload),
    source: '0成本伴学引擎（可随时接免费智谱API）',
    isLiveAI: false,
  };
}

export async function testFreeAIConnection(aiConfig) {
  if (!aiConfig?.apiKey?.trim()) {
    return { ok: false, message: '请先填入免费 API Key（如智谱 BigModel 免费 Key）' };
  }
  try {
    const endpoint = `${aiConfig.baseUrl.replace(/\/$/, '')}/chat/completions`;
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${aiConfig.apiKey.trim()}`,
      },
      body: JSON.stringify({
        model: aiConfig.model || 'glm-4-flash-250414',
        max_tokens: 32,
        messages: [{ role: 'user', content: '回复“小芽已就绪”五个字即可。' }],
      }),
    });
    if (!resp.ok) {
      return { ok: false, message: `连接失败 (HTTP ${resp.status})，请检查 Key 或模型名` };
    }
    const data = await resp.json();
    const reply = data?.choices?.[0]?.message?.content?.trim() || '连接成功';
    return { ok: true, message: `连接成功！模型回复：${reply}` };
  } catch (err) {
    return { ok: false, message: `网络或跨域受限：${err?.message || '建议部署后端代理模式'}` };
  }
}
