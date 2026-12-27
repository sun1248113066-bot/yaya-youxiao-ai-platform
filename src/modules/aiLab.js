import { AI_PROMPT_SLOTS, AI_BUG_QUIZZES } from '../data/curriculum.js';
import { playChime, speakText } from '../utils/speech.js';
import { requestAI } from '../utils/aiClient.js';
import { markModuleDone, saveState } from '../utils/storage.js';

function renderMagicSceneSvg(hero, outfit, place, action) {
  const skyBg = place.bg || '#2B3A67';
  const accent = place.accent || '#FFE66D';
  const isMoon = place.id === 'moon';
  const isOcean = place.id === 'ocean';

  const bgDecor = isMoon
    ? `
      <circle cx="52" cy="44" r="22" fill="#FFE66D" opacity="0.92" />
      <circle cx="60" cy="40" r="18" fill="${skyBg}" />
      <circle cx="240" cy="36" r="3" fill="#FFF" />
      <circle cx="280" cy="64" r="2.5" fill="#FFF" />
      <circle cx="130" cy="30" r="2" fill="#FFF" />
      <ellipse cx="160" cy="182" rx="145" ry="34" fill="#D9D2C5" />
      <circle cx="95" cy="178" r="11" fill="#C4BCA9" />
      <circle cx="235" cy="176" r="15" fill="#C4BCA9" />
    `
    : isOcean
    ? `
      <circle cx="50" cy="45" r="8" fill="#B5F2FF" opacity="0.5" />
      <circle cx="68" cy="70" r="5" fill="#B5F2FF" opacity="0.45" />
      <circle cx="265" cy="52" r="9" fill="#B5F2FF" opacity="0.5" />
      <path d="M0 165 Q80 148 160 165 T320 165 L320 200 L0 200 Z" fill="#F2D399" />
      <path d="M40 175 Q30 140 48 120 Q58 148 48 175 Z" fill="#2AB789" />
      <path d="M275 175 Q265 135 282 115 Q292 145 282 175 Z" fill="#2AB789" />
    `
    : `
      <path d="M35 160 A125 110 0 0 1 285 160" fill="none" stroke="#FF7A7A" stroke-width="10" opacity="0.85" />
      <path d="M47 160 A113 98 0 0 1 273 160" fill="none" stroke="#FFD166" stroke-width="10" opacity="0.85" />
      <path d="M59 160 A101 86 0 0 1 261 160" fill="none" stroke="#6EE7B7" stroke-width="10" opacity="0.85" />
      <circle cx="70" cy="172" r="26" fill="#FFFFFF" />
      <circle cx="115" cy="168" r="32" fill="#FFFFFF" />
      <circle cx="165" cy="172" r="34" fill="#FFFFFF" />
      <circle cx="215" cy="168" r="30" fill="#FFFFFF" />
      <circle cx="255" cy="174" r="25" fill="#FFFFFF" />
    `;

  const outfitOverlay =
    outfit.id === 'astro'
      ? `<circle cx="152" cy="108" r="44" fill="rgba(255,255,255,0.22)" stroke="#FFFFFF" stroke-width="4" />`
      : outfit.id === 'cape'
      ? `<path d="M126 116 L96 156 L152 146 Z" fill="#E84A4A" opacity="0.92" />`
      : `<rect x="132" y="54" width="40" height="20" rx="8" fill="#FFFFFF" stroke="#E5DAC8" stroke-width="2" />
         <circle cx="140" cy="54" r="11" fill="#FFFFFF" />
         <circle cx="152" cy="50" r="13" fill="#FFFFFF" />
         <circle cx="164" cy="54" r="11" fill="#FFFFFF" />`;

  return `
    <svg viewBox="0 0 320 195" class="magic-scene-svg" role="img" aria-label="AI魔法绘本插画">
      <rect width="320" height="195" rx="18" fill="${skyBg}" />
      ${bgDecor}
      <circle cx="152" cy="110" r="42" fill="#FFFDF5" opacity="0.9" />
      <circle cx="218" cy="120" r="24" fill="rgba(255,253,245,0.75)" />
      ${outfitOverlay}
      <text x="152" y="128" text-anchor="middle" font-size="56">${hero.emoji}</text>
      <text x="218" y="132" text-anchor="middle" font-size="36">${action.emoji}</text>
      <rect x="14" y="14" width="96" height="24" rx="12" fill="rgba(255,255,255,0.92)" />
      <text x="62" y="30" text-anchor="middle" font-size="11" font-weight="700" fill="#2D2A26">${outfit.badge}</text>
      <circle cx="290" cy="26" r="10" fill="${accent}" opacity="0.9" />
    </svg>
  `;
}

export function renderAiLabModule(container, state, onProgressChange) {
  let subTab = 'prompt'; // 'prompt' | 'detective'
  const selected = {
    hero: AI_PROMPT_SLOTS.hero[0],
    outfit: AI_PROMPT_SLOTS.outfit[0],
    place: AI_PROMPT_SLOTS.place[0],
    action: AI_PROMPT_SLOTS.action[0],
  };
  let magicStory = state.latestMagicStory || '';
  let magicSource = '';
  let magicLaunched = Boolean(state.latestMagicStory);

  let quizzes = [...AI_BUG_QUIZZES];
  let quizIdx = 0;
  let quizFeedback = null;

  function render() {
    container.innerHTML = `
      <div class="module-shell">
        <div class="module-header">
          <div>
            <span class="subject-tag tag-ai">AI 入门 · 独家王炸「小小AI驯兽师」</span>
            <h2>5–8 岁真正听得懂的 AI 启蒙</h2>
            <p class="module-sub">不学枯燥代码，从小掌握未来最重要的两大 AI 能力：① 把指令说清楚（Prompt） ② 抓出 AI 胡说八道（批判思维）。</p>
          </div>
          <button id="btn-back-home-ai" class="btn-ghost">← 返回小天地</button>
        </div>

        <div class="subtab-row">
          <button class="subtab-btn ${subTab === 'prompt' ? 'active' : ''}" data-tab="prompt">🪄 指令魔法师（Prompt启蒙）</button>
          <button class="subtab-btn ${subTab === 'detective' ? 'active' : ''}" data-tab="detective">🔍 AI 抓虫小侦探（防轻信）</button>
        </div>

        ${subTab === 'prompt' ? renderPromptView() : renderDetectiveView()}
      </div>
    `;
    bindEvents();
  }

  function renderPromptView() {
    const promptSentence = `请变出一只「${selected.outfit.label}」的「${selected.hero.label}」，「${selected.place.label}」「${selected.action.label}」！`;
    return `
      <div class="ai-magic-grid">
        <div class="card-panel">
          <div class="prompt-compare-bar">
            <span class="compare-bad">❌ 模糊指令：“画一只动物” → AI 一脸懵</span>
            <span class="compare-good">✅ 魔法公式：主角 + 装扮 + 地点 + 动作</span>
          </div>

          <div class="slot-group">
            <label>1. 选主角</label>
            <div class="slot-chips">
              ${AI_PROMPT_SLOTS.hero
                .map(
                  (o) => `<button class="slot-chip ${selected.hero.id === o.id ? 'active' : ''}" data-slot="hero" data-id="${o.id}">${o.emoji} ${o.label}</button>`
                )
                .join('')}
            </div>
          </div>

          <div class="slot-group">
            <label>2. 选装扮</label>
            <div class="slot-chips">
              ${AI_PROMPT_SLOTS.outfit
                .map(
                  (o) => `<button class="slot-chip ${selected.outfit.id === o.id ? 'active' : ''}" data-slot="outfit" data-id="${o.id}">${o.emoji} ${o.label}</button>`
                )
                .join('')}
            </div>
          </div>

          <div class="slot-group">
            <label>3. 选地点</label>
            <div class="slot-chips">
              ${AI_PROMPT_SLOTS.place
                .map(
                  (o) => `<button class="slot-chip ${selected.place.id === o.id ? 'active' : ''}" data-slot="place" data-id="${o.id}">${o.emoji} ${o.label}</button>`
                )
                .join('')}
            </div>
          </div>

          <div class="slot-group">
            <label>4. 选动作</label>
            <div class="slot-chips">
              ${AI_PROMPT_SLOTS.action
                .map(
                  (o) => `<button class="slot-chip ${selected.action.id === o.id ? 'active' : ''}" data-slot="action" data-id="${o.id}">${o.emoji} ${o.label}</button>`
                )
                .join('')}
            </div>
          </div>

          <div class="live-prompt-preview">
            <div class="live-prompt-label">你拼好的魔法指令（Prompt）：</div>
            <p>${promptSentence}</p>
          </div>

          <button id="btn-cast-prompt" class="btn-primary btn-ai btn-full">🪄 发射魔法指令！看看 AI 变出什么</button>
        </div>

        <div class="card-panel magic-output-panel">
          <h3>🎨 你的 AI 专属魔法作品</h3>
          <div class="magic-stage">
            ${
              magicLaunched
                ? renderMagicSceneSvg(selected.hero, selected.outfit, selected.place, selected.action)
                : `<div class="magic-empty-art">✨ 选好左边 4 块积木，点击「发射魔法指令」，立刻点亮你的专属绘本画面！</div>`
            }
          </div>

          <div id="magic-story-box" class="story-result-box ${magicStory ? '' : 'empty'}">
            ${
              magicStory
                ? magicStory
                    .split(/\n+/)
                    .map((p) => `<p>${p}</p>`)
                    .join('')
                : '<p class="story-placeholder">小芽会根据你拼出的精确指令，为你现场创作专属画面与小故事！</p>'
            }
          </div>

          <div class="story-footer-actions">
            <button id="btn-read-magic" class="btn-soft" ${magicStory ? '' : 'disabled'}>🔊 朗读魔法故事</button>
            <span class="source-note">${magicSource || 'AI 素养：说清楚细节 = 驾驭 AI'}</span>
          </div>
        </div>
      </div>
    `;
  }

  function renderDetectiveView() {
    const q = quizzes[quizIdx];
    return `
      <div class="card-panel detective-panel">
        <div class="detective-head">
          <span class="detective-badge">🔍 案件 ${quizIdx + 1} / ${quizzes.length}</span>
          <span class="progress-note">已抓出 AI 糊涂虫：<strong>${state.aiBugsCaught}</strong> 只</span>
        </div>

        <div class="suspect-card">
          <div class="suspect-robot">🤖</div>
          <div>
            <div class="suspect-label">调皮的 AI 一本正经地说：</div>
            <blockquote class="suspect-quote">${q.statement}</blockquote>
            <p class="suspect-hint">💡 侦探线索：${q.hint}</p>
          </div>
        </div>

        <div class="detective-actions">
          <button id="btn-vote-fake" class="btn-primary btn-fake">🐛 抓到了！AI 在胡说八道</button>
          <button id="btn-vote-true" class="btn-primary btn-true">✅ 没撒谎，这句话是真的</button>
        </div>

        ${
          quizFeedback
            ? `<div class="detective-result ${quizFeedback.right ? 'right' : 'wrong'}">
                 <strong>${quizFeedback.right ? '🏅 破案成功！小小AI考官真厉害！' : '🤔 哎呀差一点，再想想看：'}</strong>
                 <p>${quizFeedback.text}</p>
               </div>`
            : ''
        }

        <div class="detective-footer">
          <button id="btn-ai-new-quiz" class="btn-soft">✨ 让 AI 现编 1 道新考题</button>
          <button id="btn-next-quiz" class="btn-primary btn-ai">下一案件 →</button>
        </div>
      </div>
    `;
  }

  function bindEvents() {
    container.querySelector('#btn-back-home-ai')?.addEventListener('click', () => {
      onProgressChange?.('home');
    });

    container.querySelectorAll('.subtab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        subTab = btn.dataset.tab;
        render();
      });
    });

    container.querySelectorAll('.slot-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const slot = chip.dataset.slot;
        const found = AI_PROMPT_SLOTS[slot].find((x) => x.id === chip.dataset.id);
        if (found) {
          selected[slot] = found;
          playChime('success');
          render();
        }
      });
    });

    container.querySelector('#btn-cast-prompt')?.addEventListener('click', async () => {
      const btn = container.querySelector('#btn-cast-prompt');
      if (btn) {
        btn.disabled = true;
        btn.textContent = '🪄 魔法生效中...';
      }
      magicLaunched = true;
      playChime('celebrate');
      const promptText = `${selected.outfit.label}的${selected.hero.label}，${selected.place.label}${selected.action.label}`;

      const res = await requestAI(
        'ai_prompt_magic',
        {
          childName: state.childName,
          hero: selected.hero.label,
          outfit: selected.outfit.label,
          place: selected.place.label,
          action: selected.action.label,
        },
        state.aiConfig
      );

      magicStory = res.text;
      magicSource = res.source;
      state.latestMagicPrompt = promptText;
      state.latestMagicStory = res.text;
      markModuleDone(state, 'ai');
      saveState(state);
      onProgressChange?.();
      render();
    });

    container.querySelector('#btn-read-magic')?.addEventListener('click', () => {
      if (magicStory) speakText(magicStory.replace(/[✨🪄]/g, ''), 'zh-CN', 0.94);
    });

    const handleVote = (votedFake) => {
      const q = quizzes[quizIdx];
      const isRight = votedFake === q.isFake;
      if (isRight) {
        state.aiBugsCaught = (state.aiBugsCaught || 0) + 1;
        markModuleDone(state, 'ai');
        saveState(state);
        onProgressChange?.();
        playChime('celebrate');
        quizFeedback = { right: true, text: q.truth };
        speakText(`破案成功！${q.truth}`, 'zh-CN');
      } else {
        playChime('gentle');
        quizFeedback = { right: false, text: q.hint + ' 再点另一个按钮试试看！' };
        speakText('再仔细想想线索哦', 'zh-CN');
      }
      render();
    };

    container.querySelector('#btn-vote-fake')?.addEventListener('click', () => handleVote(true));
    container.querySelector('#btn-vote-true')?.addEventListener('click', () => handleVote(false));

    container.querySelector('#btn-next-quiz')?.addEventListener('click', () => {
      quizIdx = (quizIdx + 1) % quizzes.length;
      quizFeedback = null;
      render();
    });

    container.querySelector('#btn-ai-new-quiz')?.addEventListener('click', async () => {
      const btn = container.querySelector('#btn-ai-new-quiz');
      if (btn) {
        btn.disabled = true;
        btn.textContent = '✨ 出题中...';
      }
      const res = await requestAI('ai_bug_quiz', { childName: state.childName }, state.aiConfig);
      try {
        const cleaned = res.text.replace(/```json|```/g, '').trim();
        const parsed = JSON.parse(cleaned);
        if (parsed?.statement && parsed?.truth) {
          quizzes.push({
            id: `ai-${Date.now()}`,
            statement: parsed.statement,
            isFake: Boolean(parsed.isFake),
            truth: parsed.truth,
            hint: parsed.hint || '动动小脑筋想一想生活常识哦！',
          });
          quizIdx = quizzes.length - 1;
          quizFeedback = null;
        }
      } catch {
        quizIdx = (quizIdx + 1) % quizzes.length;
        quizFeedback = null;
      }
      render();
    });
  }

  render();
}
