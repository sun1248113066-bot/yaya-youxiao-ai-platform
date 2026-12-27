import { ENGLISH_WORDS, ENGLISH_THEATER_STEPS } from '../data/curriculum.js';
import { playChime, speakText, listenEnglish, isSpeechRecognitionSupported } from '../utils/speech.js';
import { requestAI } from '../utils/aiClient.js';
import { markModuleDone, saveState } from '../utils/storage.js';

export function renderEnglishModule(container, state, onProgressChange) {
  let stepIdx = 0;
  let isListening = false;
  let recognitionRef = null;
  let statusMsg = '';
  let aiReply = '';
  let theaterFinished = false;

  function render() {
    const step = ENGLISH_THEATER_STEPS[stepIdx];
    const hasMic = isSpeechRecognitionSupported();

    container.innerHTML = `
      <div class="module-shell">
        <div class="module-header">
          <div>
            <span class="subject-tag tag-english">英语 · 自然拼读 & 60秒开口小剧场</span>
            <h2>敢开口就是赢！小熊冰淇淋店</h2>
            <p class="module-sub">不考死记硬背，不纠结完美口音——只要勇敢张嘴说核心词，就能亲手拿到冰淇淋！</p>
          </div>
          <button id="btn-back-home-en" class="btn-ghost">← 返回小天地</button>
        </div>

        <section class="phonics-section">
          <h3 class="section-mini-title">第 1 步：点一点，先磨耳朵（今日 3 个高频词）</h3>
          <div class="phonics-grid">
            ${ENGLISH_WORDS.map(
              (w, i) => `
              <button class="phonics-card" data-word-idx="${i}">
                <div class="phonics-emoji">${w.emoji}</div>
                <div class="phonics-word">${w.word}</div>
                <div class="phonics-split">${w.phonics}</div>
                <div class="phonics-zh">${w.zh} · 🔊 点我发音</div>
              </button>
            `
            ).join('')}
          </div>
        </section>

        <section class="card-panel theater-panel">
          <div class="theater-top">
            <div>
              <span class="theater-badge">🍦 情景角色扮演 · 第 ${Math.min(stepIdx + 1, 3)} / 3 幕</span>
              <h3>小熊冰淇淋店开张啦</h3>
            </div>
            <div class="cone-progress" aria-label="冰淇淋制作进度">
              <span class="cone-step ${stepIdx >= 0 ? 'lit' : ''}">🧇 甜筒</span>
              <span>→</span>
              <span class="cone-step ${stepIdx >= 1 || theaterFinished ? 'lit' : ''}">🍓 冰淇淋球</span>
              <span>→</span>
              <span class="cone-step ${theaterFinished ? 'lit' : ''}">✨ 彩虹星星</span>
            </div>
          </div>

          <div class="theater-stage">
            <div class="bear-bubble-row">
              <div class="bear-avatar shop-avatar">🐻‍❄️</div>
              <div class="bear-speech">
                <div class="bear-name">熊老板说：</div>
                <p class="en-line">${step.bearEn}</p>
                <p class="zh-sub">${step.bearZh}</p>
              </div>
              <button id="btn-hear-bear" class="btn-icon-pill">🔊 听熊老板</button>
            </div>

            <div class="kid-prompt-box">
              <div class="kid-prompt-label">轮到 ${state.childName} 勇敢开口啦（点绿色句卡可先跟读）：</div>
              <button id="btn-hear-sample" class="sample-sentence-btn">
                <span>🗣️ “${step.kidPromptEn}”</span>
                <small>${step.kidPromptZh} · 点我听示范</small>
              </button>

              <div class="speak-controls">
                ${
                  hasMic
                    ? `<button id="btn-mic-speak" class="btn-primary btn-english ${isListening ? 'listening' : ''}">
                         ${isListening ? '🎙️ 正在认真听你说...' : '🎙️ 点麦克风开口说'}
                       </button>`
                    : ''
                }
                <button id="btn-confirm-spoke" class="btn-primary btn-english-soft">
                  ✅ 我大声读出来啦！
                </button>
              </div>

              ${statusMsg ? `<div class="speak-status">${statusMsg}</div>` : ''}
            </div>

            ${
              aiReply
                ? `<div class="ai-en-reply">
                     <strong>🎉 熊老板超开心：</strong>
                     <p>${aiReply.replace(/\n/g, '<br>')}</p>
                   </div>`
                : ''
            }

            ${
              theaterFinished
                ? `<div class="theater-win-banner">
                     <div class="win-icecream">🍦✨</div>
                     <div>
                       <h4>太棒啦！${state.childName} 成功用英文买到了草莓冰淇淋！</h4>
                       <p>今天已经勇敢开口说出了：${state.englishSpoken.join(' · ')}</p>
                     </div>
                     <button id="btn-replay-theater" class="btn-soft">再玩一次</button>
                   </div>`
                : ''
            }
          </div>
        </section>
      </div>
    `;

    bindEvents();
  }

  async function handleSpokenSuccess(spokenText) {
    const step = ENGLISH_THEATER_STEPS[stepIdx];
    playChime('celebrate');
    if (!state.englishSpoken.includes(step.kidPromptEn)) {
      state.englishSpoken.push(step.kidPromptEn);
    }
    statusMsg = `🌟 听到啦：“${spokenText}” —— 发音超勇敢！`;

    if (stepIdx < ENGLISH_THEATER_STEPS.length - 1) {
      stepIdx += 1;
      saveState(state);
      render();
      const nextStep = ENGLISH_THEATER_STEPS[stepIdx];
      setTimeout(() => speakText(nextStep.bearEn, 'en-US', 0.88), 350);
    } else {
      theaterFinished = true;
      markModuleDone(state, 'english');
      saveState(state);
      onProgressChange?.();
      aiReply = '正在请熊老板送上专属英文夸夸...';
      render();

      const res = await requestAI(
        'english_chat',
        { childName: state.childName, text: spokenText, scene: '小熊冰淇淋店' },
        state.aiConfig
      );
      aiReply = res.text;
      render();
      speakText('Great job! Here is your yummy ice cream!', 'en-US', 0.9);
    }
  }

  function bindEvents() {
    container.querySelector('#btn-back-home-en')?.addEventListener('click', () => {
      if (recognitionRef) {
        try {
          recognitionRef.stop();
        } catch {
          // ignore
        }
      }
      onProgressChange?.('home');
    });

    container.querySelectorAll('.phonics-card').forEach((card) => {
      card.addEventListener('click', () => {
        const w = ENGLISH_WORDS[Number(card.dataset.wordIdx)];
        playChime('success');
        speakText(`${w.word}. ${w.sentence}`, 'en-US', 0.85);
      });
    });

    container.querySelector('#btn-hear-bear')?.addEventListener('click', () => {
      speakText(ENGLISH_THEATER_STEPS[stepIdx].bearEn, 'en-US', 0.86);
    });

    container.querySelector('#btn-hear-sample')?.addEventListener('click', () => {
      speakText(ENGLISH_THEATER_STEPS[stepIdx].kidPromptEn, 'en-US', 0.84);
    });

    container.querySelector('#btn-mic-speak')?.addEventListener('click', () => {
      if (isListening) return;
      isListening = true;
      statusMsg = '🎙️ 请对着麦克风大声说出上面的英文句子~';
      render();

      recognitionRef = listenEnglish({
        onResult: (first, all) => {
          isListening = false;
          const step = ENGLISH_THEATER_STEPS[stepIdx];
          const joined = all.join(' ').toLowerCase();
          const matched = step.keywords.some((kw) => joined.includes(kw));
          // Kids-first policy: any confident English attempt gets rewarded!
          if (matched || first.trim().length >= 2) {
            handleSpokenSuccess(first);
          } else {
            statusMsg = '没听清楚，再大声试一次，或者点右边“我大声读出来啦”哦~';
            render();
          }
        },
        onError: (msg) => {
          isListening = false;
          statusMsg = msg;
          render();
        },
        onEnd: () => {
          if (isListening) {
            isListening = false;
            render();
          }
        },
      });
    });

    container.querySelector('#btn-confirm-spoke')?.addEventListener('click', () => {
      const step = ENGLISH_THEATER_STEPS[stepIdx];
      handleSpokenSuccess(step.kidPromptEn);
    });

    container.querySelector('#btn-replay-theater')?.addEventListener('click', () => {
      stepIdx = 0;
      theaterFinished = false;
      aiReply = '';
      statusMsg = '';
      render();
    });
  }

  render();
}
