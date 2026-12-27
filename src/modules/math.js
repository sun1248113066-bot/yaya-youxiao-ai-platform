import { MATH_FEYNMAN_QUESTS, CLOCK_QUESTS, PATTERN_QUESTS } from '../data/curriculum.js';
import { playChime, speakText } from '../utils/speech.js';
import { requestAI } from '../utils/aiClient.js';
import { markModuleDone, saveState } from '../utils/storage.js';

function renderClockSvg(hour, minute) {
  const hourAngle = ((hour % 12) + minute / 60) * 30;
  const minAngle = minute * 6;
  const nums = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  return `
    <svg viewBox="0 0 200 200" class="clock-svg" aria-label="互动时钟表盘">
      <circle cx="100" cy="100" r="92" fill="#FFFDF9" stroke="#1B9A74" stroke-width="8" />
      <circle cx="100" cy="100" r="82" fill="none" stroke="#E6F5EF" stroke-width="2" stroke-dasharray="4 4" />
      ${nums
        .map((n, idx) => {
          const deg = (idx * 30 - 90) * (Math.PI / 180);
          const x = 100 + Math.cos(deg) * 68;
          const y = 100 + Math.sin(deg) * 68;
          return `<text x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}" text-anchor="middle" font-size="16" font-weight="700" fill="#2B2620">${n}</text>`;
        })
        .join('')}
      <line x1="100" y1="100" x2="100" y2="52" stroke="#E25D3B" stroke-width="7" stroke-linecap="round" transform="rotate(${hourAngle} 100 100)" />
      <line x1="100" y1="100" x2="100" y2="34" stroke="#2C73E8" stroke-width="4.5" stroke-linecap="round" transform="rotate(${minAngle} 100 100)" />
      <circle cx="100" cy="100" r="6" fill="#2B2620" />
    </svg>
  `;
}

export function renderMathModule(container, state, onProgressChange) {
  let subTab = 'feynman'; // 'feynman' | 'pattern' | 'clock'
  let questIdx = 0;
  let movedCount = 0;
  let solvedCurrent = false;
  let bearFeedback = '';

  let patternIdx = 0;
  let patternFeedback = null;

  let clockMode = 'quiz'; // 'quiz' | 'free'
  let clockIdx = 0;
  let clockFeedback = '';
  let freeHour = 8;
  let freeMin = 0;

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
            <span class="subject-tag tag-math">数学思维 · 凑十法 + 规律推理 + 互动钟表</span>
            <h2>告别掰手指！把抽象算术变“看得见”</h2>
            <p class="module-sub">三大幼小衔接核心思维：凑十法费曼小老师、图形数列找规律、自由拨钟表认时间。</p>
          </div>
          <button id="btn-back-home-math" class="btn-ghost">← 返回小天地</button>
        </div>

        <div class="subtab-row">
          <button class="subtab-btn ${subTab === 'feynman' ? 'active' : ''}" data-tab="feynman">🍎 教笨笨熊凑十法 (8题)</button>
          <button class="subtab-btn ${subTab === 'pattern' ? 'active' : ''}" data-tab="pattern">🧩 规律小侦探 (6题)</button>
          <button class="subtab-btn ${subTab === 'clock' ? 'active' : ''}" data-tab="clock">⏰ 拨一拨认钟表</button>
        </div>

        ${
          subTab === 'feynman'
            ? renderFeynmanView(q, needToTen, leftCount, rightCount, isTenFull)
            : subTab === 'pattern'
            ? renderPatternView()
            : renderClockView()
        }
      </div>
    `;

    bindEvents();
  }

  function renderFeynmanView(q, needToTen, leftCount, rightCount, isTenFull) {
    const leftAfterTen = q.b - needToTen;
    return `
      <div class="card-panel math-panel">
        <div class="bear-bubble-row">
          <div class="bear-avatar">🐻</div>
          <div class="bear-speech">
            <div class="bear-name">笨笨熊（第 ${questIdx + 1} / ${MATH_FEYNMAN_QUESTS.length} 题 · 急需小老师帮忙！）</div>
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

        ${
          isTenFull
            ? `<div class="split-formula-pill">
                 💡 凑十魔法公式：把 <strong>${q.b}</strong> 分成 <strong>${needToTen}</strong> 和 <strong>${leftAfterTen}</strong> →
                 （${q.a} + ${needToTen} = <strong>10</strong>）+ <strong>${leftAfterTen}</strong> = <strong>${solvedCurrent ? q.a + q.b : '?'}</strong>
               </div>`
            : ''
        }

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
              ${!isTenFull ? '<span class="tap-hint">👆 点一下搬去左边凑 10</span>' : `<span class="done-hint">10 + ${rightCount} = ?</span>`}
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

  function renderPatternView() {
    const pq = PATTERN_QUESTS[patternIdx];
    return `
      <div class="card-panel pattern-panel">
        <div class="detective-head">
          <span class="subject-tag tag-math">🧩 逻辑找规律 · 第 ${patternIdx + 1} / ${PATTERN_QUESTS.length} 关</span>
          <span class="progress-note">已破解规律：<strong>${state.patternsSolved || 0}</strong> 关</span>
        </div>

        <h3 class="pattern-title">${pq.title}</h3>

        <div class="pattern-seq-row">
          ${pq.seq
            .map(
              (item) => `
            <div class="pattern-tile ${item === '❓' ? 'is-question' : ''}">
              ${item === '❓' && patternFeedback?.right ? pq.answer : item}
            </div>
          `
            )
            .join('')}
        </div>

        <div class="answer-options" style="margin-bottom: 16px;">
          ${pq.options
            .map(
              (opt) => `
            <button class="answer-btn ${patternFeedback?.right && opt === pq.answer ? 'correct' : ''}" data-pattern-ans="${opt}">
              ${opt}
            </button>
          `
            )
            .join('')}
        </div>

        ${
          patternFeedback
            ? `<div class="detective-result ${patternFeedback.right ? 'right' : 'wrong'}">
                 <strong>${patternFeedback.right ? '🎉 规律小天才！一眼就看穿啦！' : '🤔 差一点点，小芽给你一个提示：'}</strong>
                 <p>${patternFeedback.text}</p>
               </div>`
            : ''
        }

        <div class="math-footer">
          <button id="btn-speak-pattern" class="btn-soft">🔊 朗读题目</button>
          <button id="btn-next-pattern" class="btn-primary btn-math">下一关 →</button>
        </div>
      </div>
    `;
  }

  function renderClockView() {
    const cq = CLOCK_QUESTS[clockIdx];
    const displayHour = clockMode === 'quiz' ? cq.hour : freeHour;
    const displayMin = clockMode === 'quiz' ? cq.minute : freeMin;
    const freeStr = `${freeHour}:${freeMin === 0 ? '00' : '30'}`;

    return `
      <div class="card-panel clock-panel">
        <div class="clock-mode-switch">
          <button class="slot-chip ${clockMode === 'quiz' ? 'active' : ''}" data-clock-mode="quiz">🎯 闯关认时间</button>
          <button class="slot-chip ${clockMode === 'free' ? 'active' : ''}" data-clock-mode="free">🖐️ 自由拨一拨表盘</button>
        </div>

        <div class="clock-layout">
          <div class="clock-visual">
            ${renderClockSvg(displayHour, displayMin)}
            <div class="clock-legend">
              <span><i class="dot-red"></i> 短红针 = 时针</span>
              <span><i class="dot-blue"></i> 长蓝针 = 分针（指12整点 / 指6半点）</span>
            </div>
          </div>

          ${
            clockMode === 'quiz'
              ? `
            <div class="clock-quiz">
              <h3>小芽考考你（${clockIdx + 1}/${CLOCK_QUESTS.length}）：现在是几点啦？</h3>
              <p class="clock-hint">生活提示：${cq.label.split('（')[1]?.replace('）', '') || '看清短针和长针哦'}</p>
              <div class="clock-options">
                ${cq.options.map((opt) => `<button class="answer-btn" data-clock-ans="${opt}">${opt}</button>`).join('')}
              </div>
              <div id="clock-feedback" class="clock-feedback">${clockFeedback}</div>
              <button id="btn-next-clock" class="btn-primary btn-math" style="margin-top: 14px;">换一个时间 →</button>
            </div>
          `
              : `
            <div class="clock-quiz">
              <h3>自由拨表时间：<span class="eq-wrong">${freeStr}</span></h3>
              <p class="clock-hint">点击下方按钮拨动表针，看看时针和分针怎么配合走动！</p>
              <div class="clock-free-btns">
                <button id="btn-add-hour" class="btn-primary btn-math">⏩ 时针 +1 小时</button>
                <button id="btn-add-half" class="btn-primary btn-english">⏱️ 分针拨 30 分钟</button>
                <button id="btn-speak-free-clock" class="btn-soft">🔊 语音报时</button>
              </div>
            </div>
          `
          }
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
        playChime('tap');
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
      playChime('tap');
      render();
    });

    // Pattern logic handlers
    container.querySelectorAll('[data-pattern-ans]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pq = PATTERN_QUESTS[patternIdx];
        if (btn.dataset.patternAns === pq.answer) {
          playChime('celebrate');
          state.patternsSolved = (state.patternsSolved || 0) + 1;
          markModuleDone(state, 'math');
          saveState(state);
          onProgressChange?.();
          patternFeedback = { right: true, text: pq.explain };
          speakText(`答对啦！${pq.explain}`, 'zh-CN');
        } else {
          playChime('gentle');
          patternFeedback = { right: false, text: '从左往右大声念一遍前面排队的顺序，看看哪几个在重复出现哦~' };
          speakText('再从左往右念一遍找规律哦', 'zh-CN');
        }
        render();
      });
    });

    container.querySelector('#btn-speak-pattern')?.addEventListener('click', () => {
      speakText(PATTERN_QUESTS[patternIdx].title, 'zh-CN');
    });

    container.querySelector('#btn-next-pattern')?.addEventListener('click', () => {
      patternIdx = (patternIdx + 1) % PATTERN_QUESTS.length;
      patternFeedback = null;
      playChime('tap');
      render();
    });

    // Clock handlers
    container.querySelectorAll('[data-clock-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        clockMode = btn.dataset.clockMode;
        playChime('tap');
        render();
      });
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
      playChime('tap');
      render();
    });

    container.querySelector('#btn-add-hour')?.addEventListener('click', () => {
      freeHour = freeHour === 12 ? 1 : freeHour + 1;
      playChime('tap');
      speakText(`现在是${freeHour}点${freeMin === 0 ? '整' : '半'}`, 'zh-CN');
      render();
    });

    container.querySelector('#btn-add-half')?.addEventListener('click', () => {
      if (freeMin === 0) {
        freeMin = 30;
      } else {
        freeMin = 0;
        freeHour = freeHour === 12 ? 1 : freeHour + 1;
      }
      playChime('tap');
      speakText(`现在是${freeHour}点${freeMin === 0 ? '整' : '半'}`, 'zh-CN');
      render();
    });

    container.querySelector('#btn-speak-free-clock')?.addEventListener('click', () => {
      speakText(`现在是${freeHour}点${freeMin === 0 ? '整' : '半'}！`, 'zh-CN');
    });
  }

  render();
}
