import { MATH_FEYNMAN_QUESTS, CLOCK_QUESTS } from '../data/curriculum.js';
import { playChime, speakText } from '../utils/speech.js';
import { requestAI } from '../utils/aiClient.js';
import { markModuleDone, saveState } from '../utils/storage.js';

function renderClockSvg(hour, minute) {
  const hourAngle = ((hour % 12) + minute / 60) * 30;
  const minAngle = minute * 6;
  const nums = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  return `
    <svg viewBox="0 0 200 200" class="clock-svg" aria-label="互动时钟表盘">
      <circle cx="100" cy="100" r="92" fill="#FFFDF9" stroke="#1FA37D" stroke-width="8" />
      <circle cx="100" cy="100" r="82" fill="none" stroke="#E6F5EF" stroke-width="2" stroke-dasharray="4 4" />
      ${nums
        .map((n, idx) => {
          const deg = (idx * 30 - 90) * (Math.PI / 180);
          const x = 100 + Math.cos(deg) * 68;
          const y = 100 + Math.sin(deg) * 68;
          return `<text x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}" text-anchor="middle" font-size="16" font-weight="700" fill="#2D2A26">${n}</text>`;
        })
        .join('')}
      <!-- Hour hand -->
      <line x1="100" y1="100" x2="100" y2="52" stroke="#E86A4A" stroke-width="7" stroke-linecap="round" transform="rotate(${hourAngle} 100 100)" />
      <!-- Minute hand -->
      <line x1="100" y1="100" x2="100" y2="34" stroke="#2F7CF6" stroke-width="4.5" stroke-linecap="round" transform="rotate(${minAngle} 100 100)" />
      <circle cx="100" cy="100" r="6" fill="#2D2A26" />
    </svg>
  `;
}

export function renderMathModule(container, state, onProgressChange) {
  let subTab = 'feynman'; // 'feynman' | 'clock'
  let questIdx = 0;
  let movedCount = 0;
  let solvedCurrent = false;
  let bearFeedback = '';
  let clockIdx = 0;
  let clockFeedback = '';

  function render() {
    const q = MATH_FEYNMAN_QUESTS[questIdx];
    const needToTen = 10 - q.a;
    const leftCount = q.a + movedCount;
    const rightCount = q.b - movedCount;
    const isTenFull = leftCount === 10;

    container.innerHTML = `
      <div class="module-shell">
        <div class="module-header">
          <div>
            <span class="subject-tag tag-math">数学思维 · 费曼小老师 & 可视化数感</span>
            <h2>告别掰手指！教笨笨熊「凑十法」</h2>
            <p class="module-sub">让孩子当小老师拖动水果凑满 10，帮迷糊 AI 改错，主动思考比刷 50 道题更管用。</p>
          </div>
          <button id="btn-back-home-math" class="btn-ghost">← 返回小天地</button>
        </div>

        <div class="subtab-row">
          <button class="subtab-btn ${subTab === 'feynman' ? 'active' : ''}" data-tab="feynman">🍎 教笨笨熊凑十法</button>
          <button class="subtab-btn ${subTab === 'clock' ? 'active' : ''}" data-tab="clock">⏰ 拨一拨认钟表</button>
        </div>

        ${subTab === 'feynman' ? renderFeynmanView(q, needToTen, leftCount, rightCount, isTenFull) : renderClockView()}
      </div>
    `;

    bindEvents();
  }

  function renderFeynmanView(q, needToTen, leftCount, rightCount, isTenFull) {
    return `
      <div class="card-panel math-panel">
        <div class="bear-bubble-row">
          <div class="bear-avatar">🐻</div>
          <div class="bear-speech">
            <div class="bear-name">笨笨熊（急需小老师帮忙！）</div>
            <p id="bear-speech-text">${bearFeedback || q.bearQuote}</p>
          </div>
          <button id="btn-speak-math" class="btn-icon-pill">🔊 听笨笨熊说</button>
        </div>

        <div class="math-equation-banner">
          <span>${q.a}</span>
          <span class="eq-op">+</span>
          <span>${q.b}</span>
          <span class="eq-op">=</span>
          <span class="eq-wrong">${solvedCurrent ? q.a + q.b : `${q.wrongAnswer}？`}</span>
        </div>

        <div class="ten-frames-grid">
          <div class="ten-frame-card ${isTenFull ? 'frame-full' : ''}">
            <div class="frame-title">
              <span>左边十格阵（现在有 <strong>${leftCount}</strong> 个）</span>
              ${isTenFull ? '<span class="full-badge">✨ 凑满 10 啦！</span>' : `<span class="need-badge">还差 ${10 - leftCount} 个满 10</span>`}
            </div>
            <div class="ten-grid">
              ${Array.from({ length: 10 })
                .map((_, i) => {
                  const filled = i < leftCount;
                  const movedIn = i >= q.a && i < leftCount;
                  return `<div class="ten-cell ${filled ? 'filled' : 'empty-target'} ${movedIn ? 'moved-in' : ''}">${filled ? q.itemIcon : ''}</div>`;
                })
                .join('')}
            </div>
          </div>

          <div class="ten-frame-card">
            <div class="frame-title">
              <span>右边篮子（还剩 <strong>${rightCount}</strong> 个）</span>
              ${!isTenFull ? '<span class="tap-hint">👆 点一下搬去左边凑 10</span>' : '<span class="done-hint">10 + ' + rightCount + ' = ?</span>'}
            </div>
            <div class="ten-grid">
              ${Array.from({ length: 10 })
                .map((_, i) => {
                  const hasItem = i < rightCount;
                  return `
                    <button class="ten-cell ${hasItem ? 'clickable-item' : 'empty-blank'}"
                      ${hasItem && !isTenFull ? 'data-move-item="1"' : 'disabled'}
                      aria-label="${hasItem ? '搬一个到左边凑十' : '空格'}">
                      ${hasItem ? q.itemIcon : ''}
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>
        </div>

        <div class="math-answer-section">
          ${
            !isTenFull
              ? `<p class="guide-tip">第 1 步：请点击右边篮子里的 <strong>${q.itemIcon}</strong>，搬 <strong>${needToTen - movedCount}</strong> 个去左边，先帮笨笨熊凑满 10！</p>`
              : `
                <p class="guide-tip success-tip">第 2 步：左边满 <strong>10</strong> 个，右边剩 <strong>${rightCount}</strong> 个！快告诉笨笨熊正确答案吧：</p>
                <div class="answer-options">
                  ${q.options
                    .map(
                      (opt) => `
                    <button class="answer-btn ${solvedCurrent && opt === q.a + q.b ? 'correct' : ''}" data-answer="${opt}" ${solvedCurrent ? 'disabled' : ''}>
                      ${opt}
                    </button>
                  `
                    )
                    .join('')}
                </div>
              `
          }
        </div>

        <div class="math-footer">
          <span class="progress-note">已帮笨笨熊改错：<strong>${state.mathSolved}</strong> 题</span>
          <div class="footer-btns">
            <button id="btn-reset-math" class="btn-soft">↺ 重摆水果</button>
            <button id="btn-next-math" class="btn-primary btn-math">下一题 →</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderClockView() {
    const cq = CLOCK_QUESTS[clockIdx];
    return `
      <div class="card-panel clock-panel">
        <div class="clock-layout">
          <div class="clock-visual">
            ${renderClockSvg(cq.hour, cq.minute)}
            <div class="clock-legend">
              <span><i class="dot-red"></i> 短红针 = 时针</span>
              <span><i class="dot-blue"></i> 长蓝针 = 分针（指12是整点，指6是半点）</span>
            </div>
          </div>
          <div class="clock-quiz">
            <h3>小芽考考你：现在是几点啦？</h3>
            <p class="clock-hint">提示：${cq.label.split('（')[1]?.replace('）', '') || '看清短针和长针哦'}</p>
            <div class="clock-options">
              ${cq.options
                .map(
                  (opt) => `
                <button class="answer-btn" data-clock-ans="${opt}">${opt}</button>
              `
                )
                .join('')}
            </div>
            <div id="clock-feedback" class="clock-feedback">${clockFeedback}</div>
            <button id="btn-next-clock" class="btn-primary btn-math" style="margin-top: 14px;">换一个时间 →</button>
          </div>
        </div>
      </div>
    `;
  }

  function bindEvents() {
    container.querySelector('#btn-back-home-math')?.addEventListener('click', () => {
      onProgressChange?.('home');
    });

    container.querySelectorAll('.subtab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        subTab = btn.dataset.tab;
        render();
      });
    });

    const q = MATH_FEYNMAN_QUESTS[questIdx];
    container.querySelector('#btn-speak-math')?.addEventListener('click', () => {
      speakText(bearFeedback || q.bearQuote, 'zh-CN');
    });

    container.querySelectorAll('[data-move-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (q.a + movedCount < 10 && q.b - movedCount > 0) {
          movedCount += 1;
          playChime(q.a + movedCount === 10 ? 'celebrate' : 'success');
          if (q.a + movedCount === 10) {
            speakText(`太棒啦！凑满 10 啦，右边还剩 ${q.b - movedCount} 个！`, 'zh-CN');
          }
          render();
        }
      });
    });

    container.querySelectorAll('[data-answer]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const picked = Number(btn.dataset.answer);
        const correct = q.a + q.b;
        if (picked === correct) {
          solvedCurrent = true;
          state.mathSolved = (state.mathSolved || 0) + 1;
          markModuleDone(state, 'math');
          saveState(state);
          onProgressChange?.();
          playChime('celebrate');

          bearFeedback = '🐻 笨笨熊正在认真记笔记...';
          render();

          const res = await requestAI(
            'math_feynman',
            { childName: state.childName, a: q.a, b: q.b },
            state.aiConfig
          );
          bearFeedback = res.text;
          speakText(res.text.replace(/[🐻✨]/g, ''), 'zh-CN');
          render();
        } else {
          playChime('gentle');
          bearFeedback = `再数数哦~ 左边已经满 10 个，加上右边剩下的 ${q.b - movedCount} 个，合起来是多少呢？`;
          speakText(bearFeedback, 'zh-CN');
          render();
        }
      });
    });

    container.querySelector('#btn-reset-math')?.addEventListener('click', () => {
      movedCount = 0;
      solvedCurrent = false;
      bearFeedback = '';
      render();
    });

    container.querySelector('#btn-next-math')?.addEventListener('click', () => {
      questIdx = (questIdx + 1) % MATH_FEYNMAN_QUESTS.length;
      movedCount = 0;
      solvedCurrent = false;
      bearFeedback = '';
      render();
    });

    container.querySelectorAll('[data-clock-ans]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cq = CLOCK_QUESTS[clockIdx];
        const expected = `${cq.hour}:${cq.minute === 0 ? '00' : '30'}`;
        if (btn.dataset.clockAns === expected) {
          playChime('celebrate');
          clockFeedback = `🎉 答对啦！就是 ${cq.label}，时间小管家真厉害！`;
          markModuleDone(state, 'math');
          saveState(state);
          onProgressChange?.();
          speakText(`答对啦，现在是${cq.hour}点${cq.minute === 0 ? '整' : '半'}！`, 'zh-CN');
        } else {
          playChime('gentle');
          clockFeedback = `💡 仔细看看短红针指着数字 ${cq.hour}，长蓝针指着 ${cq.minute === 0 ? '12（整点）' : '6（半点）'} 哦~`;
          speakText('再看看短红针和长蓝针指在哪里哦', 'zh-CN');
        }
        render();
      });
    });

    container.querySelector('#btn-next-clock')?.addEventListener('click', () => {
      clockIdx = (clockIdx + 1) % CLOCK_QUESTS.length;
      clockFeedback = '';
      render();
    });
  }

  render();
}
