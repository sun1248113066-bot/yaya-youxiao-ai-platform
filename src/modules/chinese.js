import HanziWriter from 'hanzi-writer';
import { HANZI_GROUPS, HANZI_LIST } from '../data/curriculum.js';
import { HANZI_WRITER_DATA } from '../data/hanziWriterData.js';
import { playAudioKey, playChime, speakText } from '../utils/speech.js';
import { requestAI } from '../utils/aiClient.js';
import { markModuleDone, saveState } from '../utils/storage.js';

export function renderChineseModule(container, state, onProgressChange) {
  let activeGroup = HANZI_GROUPS[0].id;
  let currentIdx = 0;
  let writerInstance = null;
  let strokeStatusHtml = '点击「笔顺动画」观看标准书写，或直接用手指/鼠标在米字格里描红';
  let quizActive = false;

  function getGroupChars() {
    return HANZI_LIST.map((h, globalIdx) => ({ ...h, globalIdx })).filter((h) => h.group === activeGroup);
  }

  function mountWriter() {
    const targetEl = container.querySelector('#hanzi-writer-target');
    if (!targetEl) return;
    targetEl.innerHTML = '';

    const item = HANZI_LIST[currentIdx];
    const charData = HANZI_WRITER_DATA[item.char];
    if (!charData) return;

    writerInstance = HanziWriter.create(targetEl, item.char, {
      width: 264,
      height: 264,
      padding: 18,
      showOutline: true,
      showCharacter: false,
      strokeAnimationSpeed: 1.0,
      delayBetweenStrokes: 260,
      strokeColor: '#231F1B',
      outlineColor: '#E5DDD0',
      highlightColor: '#C95437',
      drawingColor: '#C95437',
      drawingWidth: 16,
      showHintAfterMisses: 2,
      highlightOnComplete: true,
      charDataLoader: (_ch, onLoad) => onLoad(charData),
    });

    startQuiz();
  }

  function startQuiz() {
    if (!writerInstance) return;
    quizActive = true;
    const item = HANZI_LIST[currentIdx];
    const total = HANZI_WRITER_DATA[item.char]?.strokes?.length || 1;
    writerInstance.quiz({
      onCorrectStroke: (data) => {
        playChime('success');
        const nextNum = data.strokeNum + 2;
        const statusEl = container.querySelector('#stroke-status');
        if (nextNum <= total && statusEl) {
          statusEl.innerHTML = `写得真稳！请继续写第 <strong>${nextNum} / ${total}</strong> 笔`;
        }
      },
      onMistake: () => {
        playChime('gentle');
        playAudioKey('ui_stroke_hint');
        const statusEl = container.querySelector('#stroke-status');
        if (statusEl) {
          statusEl.innerHTML = '没关系，留意红色高亮提示，顺着笔顺轻轻再描一次';
        }
      },
      onComplete: () => {
        quizActive = false;
        if (!state.practicedChars.includes(item.char)) {
          state.practicedChars.push(item.char);
        }
        markModuleDone(state, 'chinese');
        saveState(state);
        onProgressChange?.();
        playChime('celebrate');
        playAudioKey('ui_char_done');
        const statusEl = container.querySelector('#stroke-status');
        if (statusEl) {
          statusEl.innerHTML = `太棒啦！「${item.char}」字 ${total} 笔全部达标，已收录进生字本`;
        }
        updateChipsOnly();
      },
    });
  }

  function updateChipsOnly() {
    const groupChars = getGroupChars();
    const strip = container.querySelector('.char-strip');
    if (strip) {
      strip.innerHTML = groupChars
        .map((h) => {
          const practiced = state.practicedChars.includes(h.char);
          return `
            <button class="char-pill ${h.globalIdx === currentIdx ? 'active' : ''} ${practiced ? 'done' : ''}" data-idx="${h.globalIdx}">
              <span class="char-pill-main">${h.char}</span>
              <span class="char-pill-py">${h.pinyin}</span>
              ${practiced ? '<span class="char-check">已练</span>' : ''}
            </button>
          `;
        })
        .join('');
      bindCharPills();
    }
    const practicedWrap = container.querySelector('#practiced-wrap');
    if (practicedWrap) {
      practicedWrap.innerHTML = state.practicedChars.slice(-10).map((c) => `<span class="practiced-chip">${c}</span>`).join('');
    }
    const cnt = container.querySelector('#practiced-count');
    if (cnt) cnt.textContent = String(state.practicedChars.length);
  }

  function bindCharPills() {
    container.querySelectorAll('.char-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentIdx = Number(btn.dataset.idx);
        const item = HANZI_LIST[currentIdx];
        playChime('tap');
        playAudioKey(`hz_${item.char}`);
        render();
      });
    });
  }

  function formatStoryHtml(text, chars) {
    let safe = text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    safe = safe.replace(/【([^】]+)】/g, '<mark class="story-hl">$1</mark>');
    if (!safe.includes('story-hl')) {
      for (const c of chars) {
        safe = safe.replaceAll(c, `<mark class="story-hl">${c}</mark>`);
      }
    }
    return safe
      .split(/\n+/)
      .map((p) => `<p>${p}</p>`)
      .join('');
  }

  function render() {
    const item = HANZI_LIST[currentIdx];
    const totalStrokes = HANZI_WRITER_DATA[item.char]?.strokes?.length || 1;
    const groupChars = getGroupChars();

    container.innerHTML = `
      <div class="module-shell">
        <div class="module-header">
          <div>
            <span class="subject-tag tag-chinese">语文书法馆 · 真实矢量笔顺库（32核心字）</span>
            <h2>标准楷体笔顺描红 & 生字变故事</h2>
            <p class="module-sub">接入 Arphic 专业汉字矢量笔顺数据，写错两笔自动高亮示范，练完把今天刚学的字编进专属睡前故事。</p>
          </div>
          <button id="btn-back-home-zh" class="btn-ghost">返回工作台</button>
        </div>

        <div class="subtab-row">
          ${HANZI_GROUPS.map(
            (g) => `<button class="subtab-btn ${activeGroup === g.id ? 'active' : ''}" data-group="${g.id}">${g.label}（${g.count}）</button>`
          ).join('')}
        </div>

        <div class="char-strip" role="tablist" aria-label="今日生字选择">
          ${groupChars
            .map((h) => {
              const practiced = state.practicedChars.includes(h.char);
              return `
                <button class="char-pill ${h.globalIdx === currentIdx ? 'active' : ''} ${practiced ? 'done' : ''}" data-idx="${h.globalIdx}">
                  <span class="char-pill-main">${h.char}</span>
                  <span class="char-pill-py">${h.pinyin}</span>
                  ${practiced ? '<span class="char-check">已练</span>' : ''}
                </button>
              `;
            })
            .join('')}
        </div>

        <div class="chinese-grid">
          <div class="card-panel tracing-panel">
            <div class="tracing-meta">
              <div class="hanzi-title-row">
                <span class="hanzi-big-badge">${item.char}</span>
                <div>
                  <div class="hanzi-pinyin">${item.pinyin} · 共 ${totalStrokes} 笔</div>
                  <div class="hanzi-meaning">${item.meaning}</div>
                </div>
              </div>
              <button id="btn-speak-char" class="btn-icon-pill">听读音</button>
            </div>

            <div class="word-chips" style="margin-bottom:14px;">
              ${item.words.map((w) => `<span class="word-chip">${w}</span>`).join('')}
            </div>

            <div class="stroke-status-bar" id="stroke-status">${strokeStatusHtml}</div>

            <div class="tianzige-wrap">
              <div class="mizige-board" aria-label="标准楷体米字格描红板">
                <div id="hanzi-writer-target"></div>
              </div>
            </div>

            <div class="tracing-actions">
              <button id="btn-demo-stroke" class="btn-soft">播放笔顺动画</button>
              <button id="btn-reset-char" class="btn-soft">重新描红</button>
              <button id="btn-next-char" class="btn-primary btn-chinese">下一个字</button>
            </div>
          </div>

          <div class="card-panel story-panel">
            <div class="story-header">
              <span class="story-badge">AI 识字闭环</span>
              <h3>把刚练的生字变成专属睡前故事</h3>
              <p class="story-desc">已收录 <strong id="practiced-count">${state.practicedChars.length}</strong> 个生字精灵（点字可直接听秒播读音）：</p>
              <div class="practiced-chips" id="practiced-wrap">
                ${state.practicedChars.slice(-10).map((c) => `<span class="practiced-chip">${c}</span>`).join('')}
              </div>
            </div>

            <button id="btn-gen-story" class="btn-primary btn-chinese btn-full">
              立即生成专属绘本故事
            </button>

            <div id="story-result-box" class="story-result-box ${state.latestStory ? '' : 'empty'}">
              ${
                state.latestStory
                  ? formatStoryHtml(state.latestStory, state.practicedChars)
                  : '<p class="story-placeholder">在左侧米字格描红写一写，再点击生成按钮，看看刚刚学会的汉字如何“活过来”变成冒险故事。</p>'
              }
            </div>

            <div class="story-footer-actions">
              <button id="btn-read-story" class="btn-soft" ${state.latestStory ? '' : 'disabled'}>朗读故事</button>
              <span id="story-source-tag" class="source-note">真楷体矢量笔顺 · 零广告离线可用</span>
            </div>
          </div>
        </div>
      </div>
    `;

    bindEvents();
    mountWriter();
  }

  function bindEvents() {
    container.querySelector('#btn-back-home-zh')?.addEventListener('click', () => {
      onProgressChange?.('home');
    });

    container.querySelectorAll('[data-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeGroup = btn.dataset.group;
        const firstInGroup = HANZI_LIST.findIndex((h) => h.group === activeGroup);
        if (firstInGroup >= 0) currentIdx = firstInGroup;
        strokeStatusHtml = '请顺着浅灰轮廓，一笔一画完成标准描红';
        playChime('tap');
        playAudioKey(`hz_${HANZI_LIST[currentIdx].char}`);
        render();
      });
    });

    bindCharPills();

    container.querySelector('#btn-speak-char')?.addEventListener('click', () => {
      const item = HANZI_LIST[currentIdx];
      playAudioKey(`hz_${item.char}`);
    });

    container.querySelector('#btn-demo-stroke')?.addEventListener('click', () => {
      if (!writerInstance) return;
      const item = HANZI_LIST[currentIdx];
      playAudioKey(`hz_${item.char}`);
      writerInstance.animateCharacter({
        onComplete: () => {
          startQuiz();
        },
      });
    });

    container.querySelector('#btn-reset-char')?.addEventListener('click', () => {
      playChime('tap');
      strokeStatusHtml = '已清空，请重新开始一笔一画描红';
      render();
    });

    container.querySelector('#btn-next-char')?.addEventListener('click', () => {
      const groupChars = getGroupChars();
      const pos = groupChars.findIndex((h) => h.globalIdx === currentIdx);
      const next = groupChars[(pos + 1) % groupChars.length];
      currentIdx = next ? next.globalIdx : (currentIdx + 1) % HANZI_LIST.length;
      strokeStatusHtml = '请顺着米字格轮廓，写出标准笔顺';
      playAudioKey(`hz_${HANZI_LIST[currentIdx].char}`);
      render();
    });

    container.querySelector('#btn-gen-story')?.addEventListener('click', async () => {
      const btn = container.querySelector('#btn-gen-story');
      const box = container.querySelector('#story-result-box');
      const sourceTag = container.querySelector('#story-source-tag');
      const readBtn = container.querySelector('#btn-read-story');
      if (!btn || !box) return;

      playChime('tap');
      btn.disabled = true;
      btn.textContent = '正在编织专属绘本故事...';
      box.classList.remove('empty');
      box.innerHTML = '<p class="loading-dots">小芽正在把今天刚练的汉字编进睡前冒险故事里...</p>';

      const res = await requestAI(
        'hanzi_story',
        { childName: state.childName, chars: state.practicedChars.slice(-6) },
        state.aiConfig
      );

      state.latestStory = res.text;
      markModuleDone(state, 'chinese');
      saveState(state);
      onProgressChange?.();

      box.innerHTML = formatStoryHtml(res.text, state.practicedChars);
      if (sourceTag) sourceTag.textContent = res.source;
      if (readBtn) readBtn.disabled = false;
      btn.disabled = false;
      btn.textContent = '再编一个新的故事';
      playChime('celebrate');
      playAudioKey('ui_great');
    });

    container.querySelector('#btn-read-story')?.addEventListener('click', () => {
      if (state.latestStory) {
        speakText(state.latestStory.replace(/[【】🌱✨]/g, ''), 'zh-CN', 0.94);
      }
    });
  }

  render();
}
