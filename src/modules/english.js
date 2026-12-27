import { ENGLISH_THEMES, ENGLISH_THEATERS } from '../data/curriculum.js';
import { playChime, speakText, listenEnglish, isSpeechRecognitionSupported, getVoiceEngineStatus, preloadEnglishAudio } from '../utils/speech.js';
import { requestAI } from '../utils/aiClient.js';
import { markModuleDone, saveState } from '../utils/storage.js';

export function renderEnglishModule(container, state, onProgressChange) {
  let subTab = 'phonics'; // 'phonics' | 'listen' | 'theater'
  let themeIdx = 0;
  let slowMode = false;
  let speakingKey = '';

  // Preload all 12 core words + theater lines in background for instant 0ms China playback
  const allWords = ENGLISH_THEMES.flatMap((t) => t.words);
  preloadEnglishAudio([
    ...allWords.map((w) => w.word),
    ...ENGLISH_THEATERS.flatMap((th) => th.steps.flatMap((s) => [s.kidPromptEn, s.bearEn])),
  ]);

  // Listening game state
  let quizTargetIdx = 0;
  let quizOptions = [];
  let quizFeedback = null;

  function buildListenQuestion(nextIdx) {
    quizTargetIdx = nextIdx % allWords.length;
    const target = allWords[quizTargetIdx];
    const others = allWords
      .filter((w) => w.word !== target.word)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    quizOptions = [target, ...others].sort(() => Math.random() - 0.5);
    quizFeedback = null;
  }
  buildListenQuestion(0);

  // Theater state
  let theaterIdx = 0;
  let stepIdx = 0;
  let isListening = false;
  let recognitionRef = null;
  let statusMsg = '';
  let aiReply = '';
  let theaterFinished = false;

  function speakEnNow(text, key = '') {
    const rate = slowMode ? 0.74 : 0.94;
    speakingKey = key;
    playChime('tap');
    updateSpeakingUi();
    speakText(text, 'en-US', rate, {
      onEnd: () => {
        speakingKey = '';
        updateSpeakingUi();
      },
    });
  }

  function updateSpeakingUi() {
    container.querySelectorAll('[data-speak-key]').forEach((el) => {
      el.classList.toggle('is-speaking', Boolean(speakingKey && el.dataset.speakKey === speakingKey));
    });
  }

  function render() {
    const voiceInfo = getVoiceEngineStatus();

    container.innerHTML = `
      <div class="module-shell">
        <div class="module-header">
          <div>
            <span class="subject-tag tag-english">英语 · 12词自然拼读 + 听音辨图 + 双情景开口剧场</span>
            <h2>敢开口就是赢！零延迟本地发音启蒙</h2>
            <p class="module-sub">优先调用设备本地极速英文语音（0 延迟出声），听得清、敢开口，专治哑巴英语！</p>
          </div>
          <button id="btn-back-home-en" class="btn-ghost">← 返回小天地</button>
        </div>

        <div class="en-toolbar-row">
          <div class="subtab-row">
            <button class="subtab-btn ${subTab === 'phonics' ? 'active' : ''}" data-tab="phonics">🔤 主题磨耳朵 (12词)</button>
            <button class="subtab-btn ${subTab === 'listen' ? 'active' : ''}" data-tab="listen">🎧 听音找图挑战</button>
            <button class="subtab-btn ${subTab === 'theater' ? 'active' : ''}" data-tab="theater">🍦 60秒开口小剧场</button>
          </div>

          <div class="speed-toggle-box">
            <button id="btn-speed-toggle" class="tool-pill ${slowMode ? 'pill-warm' : ''}" title="切换英语朗读语速">
              ${slowMode ? '🐢 慢速磨耳朵 (0.74x)' : '🐇 正常语速 (0.94x)'}
            </button>
            <span class="voice-engine-note" title="已自动优先选用本地离线语音引擎避免网络卡顿">🎙️ ${voiceInfo.enName}</span>
          </div>
        </div>

        ${
          subTab === 'phonics'
            ? renderPhonicsView()
            : subTab === 'listen'
            ? renderListenQuizView()
            : renderTheaterView()
        }
      </div>
    `;

    bindEvents();
  }

  function renderPhonicsView() {
    const theme = ENGLISH_THEMES[themeIdx];
    return `
      <div class="card-panel">
        <div class="clock-mode-switch" style="margin-bottom: 16px;">
          ${ENGLISH_THEMES.map(
            (t, i) => `
            <button class="slot-chip ${i === themeIdx ? 'active' : ''}" data-theme-idx="${i}">${t.label}</button>
          `
          ).join('')}
        </div>

        <div class="phonics-grid phonics-grid-4">
          ${theme.words
            .map(
              (w, i) => `
            <div class="phonics-card" data-speak-key="w-${i}">
              <button class="phonics-main-tap" data-word-idx="${i}">
                <div class="phonics-emoji">${w.emoji}</div>
                <div class="phonics-word">${w.word}</div>
                <div class="phonics-split">${w.phonics}</div>
                <div class="phonics-zh">${w.zh} · 🔊 点我秒发音</div>
              </button>
              <button class="phonics-sent-btn" data-sent-idx="${i}">
                💬 “${w.sentence}”<br><small>${w.sentenceZh}</small>
              </button>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;
  }

  function renderListenQuizView() {
    const target = allWords[quizTargetIdx];
    return `
      <div class="card-panel listen-quiz-panel">
        <div class="detective-head">
          <span class="subject-tag tag-english">🎧 听音找图 · 不识字也能玩！</span>
          <span class="progress-note">听音答对：<strong>${state.englishQuizScore || 0}</strong> 题</span>
        </div>

        <div class="listen-play-banner">
          <button id="btn-play-quiz-word" class="btn-primary btn-english" data-speak-key="quiz-word">
            🔊 点我听英文单词（再点可重听）
          </button>
          <p class="listen-sub-hint">听完发音，点下面哪张图是刚才听到的单词？</p>
        </div>

        <div class="listen-options-grid">
          ${quizOptions
            .map(
              (opt) => `
            <button class="listen-card ${quizFeedback?.right && opt.word === target.word ? 'correct-card' : ''}" data-listen-pick="${opt.word}">
              <span class="listen-emoji">${opt.emoji}</span>
              <span class="listen-zh">${opt.zh}</span>
              ${quizFeedback?.right && opt.word === target.word ? `<span class="listen-en-reveal">${opt.word}</span>` : ''}
            </button>
          `
            )
            .join('')}
        </div>

        ${
          quizFeedback
            ? `<div class="detective-result ${quizFeedback.right ? 'right' : 'wrong'}" style="margin-top: 14px;">
                 <strong>${quizFeedback.right ? '🌟 小耳朵真灵！答对啦！' : '💡 再听一遍试试看哦：'}</strong>
                 <p>${quizFeedback.text}</p>
               </div>`
            : ''
        }

        <div class="math-footer" style="margin-top: 14px;">
          <button id="btn-play-quiz-slow" class="btn-soft">🐢 慢速再听一遍</button>
          <button id="btn-next-listen" class="btn-primary btn-english">下一题 →</button>
        </div>
      </div>
    `;
  }

  function renderTheaterView() {
    const theater = ENGLISH_THEATERS[theaterIdx];
    const step = theater.steps[stepIdx];
    const hasMic = isSpeechRecognitionSupported();

    return `
      <section class="card-panel theater-panel">
        <div class="clock-mode-switch" style="margin-bottom: 14px;">
          ${ENGLISH_THEATERS.map(
            (th, i) => `<button class="slot-chip ${i === theaterIdx ? 'active' : ''}" data-theater-idx="${i}">${th.title}</button>`
          ).join('')}
        </div>

        <div class="theater-top">
          <div>
            <span class="theater-badge">${theater.title} · 第 ${Math.min(stepIdx + 1, 3)} / 3 幕</span>
            <h3>${theater.npcName}在等你开口聊天啦</h3>
          </div>
          <div class="cone-progress">
            ${theater.progressLabels
              .map(
                (lbl, idx) => `
              <span class="cone-step ${idx < stepIdx || theaterFinished || idx === 0 ? 'lit' : ''}">${lbl}</span>
              ${idx < 2 ? '<span>→</span>' : ''}
            `
              )
              .join('')}
          </div>
        </div>

        <div class="theater-stage">
          <div class="bear-bubble-row">
            <div class="bear-avatar shop-avatar">${theater.npcAvatar}</div>
            <div class="bear-speech">
              <div class="bear-name">${theater.npcName}说：</div>
              <p class="en-line">${step.bearEn}</p>
              <p class="zh-sub">${step.bearZh}</p>
            </div>
            <button id="btn-hear-bear" class="btn-icon-pill" data-speak-key="bear">🔊 听${theater.npcName}说</button>
          </div>

          <div class="kid-prompt-box">
            <div class="kid-prompt-label">轮到 ${state.childName} 勇敢开口啦（点句卡 0 延迟听示范）：</div>
            <button id="btn-hear-sample" class="sample-sentence-btn" data-speak-key="sample">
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
                   <strong>🎉 ${theater.npcName}超开心：</strong>
                   <p>${aiReply.replace(/\n/g, '<br>')}</p>
                 </div>`
              : ''
          }

          ${
            theaterFinished
              ? `<div class="theater-win-banner">
                   <div class="win-icecream">${theater.winIcon}</div>
                   <div>
                     <h4>太棒啦！${state.childName} ${theater.winTitle}</h4>
                     <p>今天已经勇敢开口说出了：${state.englishSpoken.join(' · ')}</p>
                   </div>
                   <button id="btn-replay-theater" class="btn-soft">再玩一次</button>
                 </div>`
              : ''
          }
        </div>
      </section>
    `;
  }

  async function handleSpokenSuccess(spokenText) {
    const theater = ENGLISH_THEATERS[theaterIdx];
    const step = theater.steps[stepIdx];
    playChime('celebrate');
    if (!state.englishSpoken.includes(step.kidPromptEn)) {
      state.englishSpoken.push(step.kidPromptEn);
    }
    statusMsg = `🌟 听到啦：“${spokenText}” —— 发音超勇敢！`;

    if (stepIdx < theater.steps.length - 1) {
      stepIdx += 1;
      saveState(state);
      render();
      speakEnNow(theater.steps[stepIdx].bearEn, 'bear');
    } else {
      theaterFinished = true;
      markModuleDone(state, 'english');
      saveState(state);
      onProgressChange?.();
      aiReply = `正在请${theater.npcName}送上专属英文夸夸...`;
      render();

      const res = await requestAI(
        'english_chat',
        { childName: state.childName, text: spokenText, scene: theater.title },
        state.aiConfig
      );
      aiReply = res.text;
      render();
      speakEnNow('Great job! You are amazing!', 'bear');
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

    container.querySelectorAll('.subtab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        subTab = btn.dataset.tab;
        playChime('tap');
        render();
        if (subTab === 'listen') {
          speakEnNow(allWords[quizTargetIdx].word, 'quiz-word');
        }
      });
    });

    container.querySelector('#btn-speed-toggle')?.addEventListener('click', () => {
      slowMode = !slowMode;
      playChime('tap');
      render();
    });

    // Phonics events
    container.querySelectorAll('[data-theme-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        themeIdx = Number(btn.dataset.themeIdx);
        playChime('tap');
        render();
      });
    });

    container.querySelectorAll('[data-word-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.wordIdx);
        const w = ENGLISH_THEMES[themeIdx].words[idx];
        speakEnNow(w.word, `w-${idx}`);
      });
    });

    container.querySelectorAll('[data-sent-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.sentIdx);
        const w = ENGLISH_THEMES[themeIdx].words[idx];
        speakEnNow(w.sentence, `w-${idx}`);
      });
    });

    // Listen quiz events
    container.querySelector('#btn-play-quiz-word')?.addEventListener('click', () => {
      speakEnNow(allWords[quizTargetIdx].word, 'quiz-word');
    });

    container.querySelector('#btn-play-quiz-slow')?.addEventListener('click', () => {
      speakText(allWords[quizTargetIdx].word, 'en-US', 0.68);
    });

    container.querySelectorAll('[data-listen-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = allWords[quizTargetIdx];
        if (btn.dataset.listenPick === target.word) {
          playChime('celebrate');
          state.englishQuizScore = (state.englishQuizScore || 0) + 1;
          markModuleDone(state, 'english');
          saveState(state);
          onProgressChange?.();
          quizFeedback = {
            right: true,
            text: `就是 ${target.word}（${target.zh}）！例句：${target.sentence}`,
          };
          speakEnNow(`Awesome! ${target.word}!`, 'quiz-word');
        } else {
          playChime('gentle');
          quizFeedback = { right: false, text: '差一点点哦，再点上方蓝按钮听一遍发音~' };
          speakEnNow(target.word, 'quiz-word');
        }
        render();
      });
    });

    container.querySelector('#btn-next-listen')?.addEventListener('click', () => {
      buildListenQuestion(quizTargetIdx + 1);
      render();
      speakEnNow(allWords[quizTargetIdx].word, 'quiz-word');
    });

    // Theater events
    container.querySelectorAll('[data-theater-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        theaterIdx = Number(btn.dataset.theaterIdx);
        stepIdx = 0;
        theaterFinished = false;
        aiReply = '';
        statusMsg = '';
        playChime('tap');
        render();
      });
    });

    container.querySelector('#btn-hear-bear')?.addEventListener('click', () => {
      speakEnNow(ENGLISH_THEATERS[theaterIdx].steps[stepIdx].bearEn, 'bear');
    });

    container.querySelector('#btn-hear-sample')?.addEventListener('click', () => {
      speakEnNow(ENGLISH_THEATERS[theaterIdx].steps[stepIdx].kidPromptEn, 'sample');
    });

    container.querySelector('#btn-mic-speak')?.addEventListener('click', () => {
      if (isListening) return;
      isListening = true;
      statusMsg = '🎙️ 请对着麦克风大声说出上面的英文句子~';
      render();

      recognitionRef = listenEnglish({
        onResult: (first, all) => {
          isListening = false;
          const step = ENGLISH_THEATERS[theaterIdx].steps[stepIdx];
          const joined = all.join(' ').toLowerCase();
          const matched = step.keywords.some((kw) => joined.includes(kw));
          if (matched || first.trim().length >= 2) {
            handleSpokenSuccess(first);
          } else {
            statusMsg = '没听清楚，再大声试一次，或者点右边绿色按钮哦~';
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
      const step = ENGLISH_THEATERS[theaterIdx].steps[stepIdx];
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
