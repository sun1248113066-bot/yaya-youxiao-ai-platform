import { FREE_TREASURE_LINKS, PARENT_DAILY_TIPS } from './data/curriculum.js';
import { loadState, saveState, getSproutStage } from './utils/storage.js';
import { playAudioKey, playChime, stopSpeaking, setMuted, getMuted, warmCoreAudio } from './utils/speech.js';
import { setServerAIEnabled } from './utils/aiClient.js';
import { renderChineseModule } from './modules/chinese.js';
import { renderMathModule } from './modules/math.js';
import { renderEnglishModule } from './modules/english.js';
import { renderAiLabModule } from './modules/aiLab.js';
import { openWorksheetModal, openReportPosterModal, openParentSettingsModal, openEarlyBirdModal } from './modules/parentTools.js';

import yayaMascotImg from './assets/yaya-mascot.jpg';
import cardMathImg from './assets/card-math.jpg';
import cardEnglishImg from './assets/card-english.jpg';

const state = loadState();
setMuted(Boolean(state.muted));
warmCoreAudio();

let currentView = 'home';
let remainingSeconds = (state.eyeLimitMinutes || 15) * 60;
let timerPaused = false;
let eyeLockActive = false;
let serverAIReady = false;

fetch('/api/health')
  .then((r) => (r.ok ? r.json() : null))
  .then((d) => {
    if (d?.aiConfigured) {
      serverAIReady = true;
      setServerAIEnabled(true);
    }
  })
  .catch(() => {});

function formatTime(sec) {
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
}

setInterval(() => {
  if (timerPaused || eyeLockActive) return;
  if (remainingSeconds > 0) {
    remainingSeconds -= 1;
    const el = document.querySelector('#timer-readout');
    if (el) el.textContent = formatTime(remainingSeconds);
    if (remainingSeconds === 0) triggerEyeRestLock();
  }
}, 1000);

function triggerEyeRestLock() {
  eyeLockActive = true;
  playChime('gentle');
  playAudioKey('ui_eye_rest');
  renderApp();
}

function renderChineseArtSvg() {
  return `
    <svg viewBox="0 0 280 180" class="quest-art-svg" aria-hidden="true">
      <rect width="280" height="180" fill="#FDF5F0" />
      <rect x="44" y="28" width="124" height="124" rx="12" fill="#FFFDF9" stroke="#D9A391" stroke-width="2.5" />
      <line x1="106" y1="30" x2="106" y2="150" stroke="#F0CFC4" stroke-width="1.5" stroke-dasharray="5 5" />
      <line x1="46" y1="90" x2="166" y2="90" stroke="#F0CFC4" stroke-width="1.5" stroke-dasharray="5 5" />
      <line x1="46" y1="30" x2="166" y2="150" stroke="#F5DDD5" stroke-width="1" stroke-dasharray="4 4" />
      <line x1="166" y1="30" x2="46" y2="150" stroke="#F5DDD5" stroke-width="1" stroke-dasharray="4 4" />
      <text x="106" y="114" text-anchor="middle" font-family="KaiTi, STKaiti, serif" font-size="86" fill="#231F1B">山</text>
      <g transform="rotate(28 212 92)">
        <rect x="206" y="34" width="12" height="78" rx="4" fill="#8C5B3E" />
        <rect x="206" y="106" width="12" height="12" fill="#D4C5B3" />
        <path d="M206 118 Q212 146 218 118 Z" fill="#231F1B" />
      </g>
      <circle cx="222" cy="142" r="14" fill="#C95437" opacity="0.16" />
      <text x="222" y="147" text-anchor="middle" font-size="13" font-weight="800" fill="#9E3B23">32字</text>
    </svg>
  `;
}

function renderAiArtSvg() {
  return `
    <svg viewBox="0 0 280 180" class="quest-art-svg" aria-hidden="true">
      <rect width="280" height="180" fill="#FDF8EC" />
      <circle cx="140" cy="92" r="64" fill="#FBEFD3" />
      <!-- Friendly retro wooden toy robot -->
      <line x1="118" y1="36" x2="118" y2="54" stroke="#8C5B3E" stroke-width="3.5" stroke-linecap="round" />
      <circle cx="118" cy="34" r="6" fill="#C95437" />
      <rect x="82" y="54" width="72" height="54" rx="14" fill="#FFFFFF" stroke="#8C5B3E" stroke-width="3" />
      <circle cx="104" cy="79" r="6" fill="#247B63" />
      <circle cx="132" cy="79" r="6" fill="#247B63" />
      <path d="M106 94 Q118 101 130 94" fill="none" stroke="#8C5B3E" stroke-width="2.5" stroke-linecap="round" />
      <rect x="92" y="114" width="52" height="36" rx="10" fill="#2E5FA8" opacity="0.14" stroke="#2E5FA8" stroke-width="2.5" />
      <!-- Magnifying glass inspecting AI -->
      <circle cx="192" cy="84" r="24" fill="rgba(255,255,255,0.72)" stroke="#C47D12" stroke-width="4" />
      <line x1="209" y1="101" x2="232" y2="124" stroke="#8C5B3E" stroke-width="7" stroke-linecap="round" />
      <text x="192" y="89" text-anchor="middle" font-size="16" font-weight="800" fill="#C47D12">AI</text>
      <!-- Block pills -->
      <rect x="34" y="128" width="44" height="22" rx="7" fill="#E8F5F0" stroke="#247B63" stroke-width="1.8" />
      <text x="56" y="143" text-anchor="middle" font-size="11" font-weight="800" fill="#185C49">指令</text>
    </svg>
  `;
}

function renderApp() {
  const root = document.querySelector('#app');
  if (!root) return;
  const stage = getSproutStage(state.stars);
  const doneCount = Object.values(state.completed).filter(Boolean).length;
  const muted = getMuted();

  root.innerHTML = `
    <header class="topbar">
      <div class="topbar-inner">
        <button id="brand-home-btn" class="brand-area" aria-label="回到首页">
          <img src="${yayaMascotImg}" alt="小芽" class="brand-avatar" />
          <div class="brand-text">
            <span class="brand-name">芽芽 · 幼小AI伴学平台 ${state.isVip ? '<em class="vip-chip">创始会员</em>' : ''}</span>
            <span class="brand-tag">5–8岁 · 零广告 · 每天15分钟不费妈</span>
          </div>
        </button>

        <div class="topbar-tools">
          <button id="btn-mute-toggle" class="tool-pill">${muted ? '已静音' : '语音开'}</button>
          <button id="btn-timer-toggle" class="tool-pill timer-pill" title="点击暂停/继续">
            <span>护眼</span>
            <strong id="timer-readout">${formatTime(remainingSeconds)}</strong>
          </button>
          <button id="btn-open-worksheet" class="tool-pill pill-warm">A4 打印工坊</button>
          <button id="btn-open-poster" class="tool-pill pill-mint">成长战报</button>
          <button id="btn-open-vip" class="tool-pill pill-gold">早鸟权益</button>
          <button id="btn-open-settings" class="tool-pill">设置</button>
        </div>
      </div>
    </header>

    <main id="main-content" class="main-wrap"></main>

    ${
      eyeLockActive
        ? `
      <div class="eye-lock-overlay" role="dialog" aria-modal="true">
        <div class="eye-lock-card">
          <img src="${yayaMascotImg}" alt="小芽提醒休息" class="lock-mascot" />
          <span class="lock-badge">今日 15 分钟护眼时间已到</span>
          <h2>${state.childName} 真棒，请抬头看远方休息 20 秒</h2>
          <p>好视力比多刷几道题更珍贵！现在可以离开屏幕，打印今天的 A4 纸面打卡单继续动手动脑。</p>
          <div class="lock-actions">
            <button id="btn-lock-print" class="btn-primary btn-chinese">打开今日 A4 打印工坊</button>
            <button id="btn-lock-continue" class="btn-soft">家长解锁：延长 5 分钟</button>
          </div>
        </div>
      </div>
    `
        : ''
    }
  `;

  bindTopbar();
  const mainEl = root.querySelector('#main-content');
  if (currentView === 'home') {
    renderHomeView(mainEl, stage, doneCount);
  } else if (currentView === 'chinese') {
    renderChineseModule(mainEl, state, handleModuleCallback);
  } else if (currentView === 'math') {
    renderMathModule(mainEl, state, handleModuleCallback);
  } else if (currentView === 'english') {
    renderEnglishModule(mainEl, state, handleModuleCallback);
  } else if (currentView === 'ai') {
    renderAiLabModule(mainEl, state, handleModuleCallback);
  }
}

function handleModuleCallback(navTarget) {
  if (navTarget === 'home') {
    stopSpeaking();
    currentView = 'home';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    renderApp();
  }
}

function renderHomeView(container, stage, doneCount) {
  const dailyTip = PARENT_DAILY_TIPS[new Date().getDay() % PARENT_DAILY_TIPS.length];

  container.innerHTML = `
    <section class="hero-card">
      <div class="hero-left">
        <div class="hero-eyebrow">专为 5–8 岁普通家庭打造 · 无销售套路 · 本地秒播真人语音</div>
        <h1>别人一年花 ¥7,478 买四套课，<br>你只需要一张 <span>15 分钟不吼娃</span> 的学习桌</h1>
        <p class="hero-lead">
          不用催、不伤眼、不焦虑：<strong>32字真楷体矢量描红</strong> + <strong>凑十法分解树与规律推理</strong> + <strong>0延迟美式真人开口剧场</strong> + <strong>AI 指令魔法与积木编程</strong>，学完自动锁屏并生成 A4 纸面打卡单。
        </p>

        <div class="hero-cta-row">
          <button id="btn-start-first" class="btn-primary btn-chinese">立即开始今日探索</button>
          <button id="btn-hero-vip" class="btn-soft">查看早鸟权益（省 ¥7,379）</button>
          <button id="btn-yaya-greet" class="btn-ghost">听小芽打招呼</button>
        </div>

        <div class="hero-metrics-bar">
          <div><strong>32 字</strong><span>真矢量笔顺库</span></div>
          <div><strong>0 延迟</strong><span>112条真人音包</span></div>
          <div><strong>4 套</strong><span>A4 可打印纸面单</span></div>
          <div><strong>${doneCount} / 4</strong><span>${stage.name}</span></div>
        </div>
      </div>

      <div class="hero-right">
        <div class="mascot-frame">
          <img src="${yayaMascotImg}" alt="小芽 AI 书童" class="hero-mascot-img" />
          <div class="mascot-caption">
            <strong>“${state.childName}，点击任意一张卡片我立刻就开口陪你玩！”</strong>
            <span>线上 15 分钟 + 线下 5 分钟打印闭环</span>
          </div>
        </div>
      </div>
    </section>

    <section class="quests-section" aria-label="今日四大启蒙任务">
      <div class="section-heading">
        <div>
          <h2>今日小天地 · 4 大核心互动馆</h2>
          <p class="section-sub">点击卡片即刻播放真人语音导览，零广告、无弹窗、平板电脑触屏直玩</p>
        </div>
        <button id="btn-demo-lock-inline" class="btn-ghost">体验护眼锁屏</button>
      </div>

      <div class="quest-grid">
        <article class="quest-card card-chinese ${state.completed.chinese ? 'is-done' : ''}" data-nav="chinese" data-audio="ui_mod_chinese" tabindex="0">
          <div class="quest-art-wrap">${renderChineseArtSvg()}</div>
          <div class="quest-body">
            <div class="quest-top">
              <span class="quest-time">语文书法馆 · 约 3 分钟</span>
              <span class="quest-state">${state.completed.chinese ? '已点亮' : '32核心字'}</span>
            </div>
            <h3>真楷体笔顺描红 & 生字变故事</h3>
            <p>接入专业汉字矢量笔顺库，写错自动高亮示范；练完一键将刚学汉字编入专属睡前故事。</p>
            <div class="quest-cta">进入书法馆 →</div>
          </div>
        </article>

        <article class="quest-card card-math ${state.completed.math ? 'is-done' : ''}" data-nav="math" data-audio="ui_mod_math" tabindex="0">
          <div class="quest-art-wrap">
            <img src="${cardMathImg}" alt="数学思维十格阵与钟表" class="quest-art-img" />
          </div>
          <div class="quest-body">
            <div class="quest-top">
              <span class="quest-time">数学思维馆 · 约 4 分钟</span>
              <span class="quest-state">${state.completed.math ? '已点亮' : '20题关卡'}</span>
            </div>
            <h3>凑十法分解树 & 规律与钟表</h3>
            <p>拒绝死背掰手指：孩子当小老师帮笨笨熊凑满 10，搭配规律推理与可拨动报时钟表。</p>
            <div class="quest-cta">进入思维馆 →</div>
          </div>
        </article>

        <article class="quest-card card-english ${state.completed.english ? 'is-done' : ''}" data-nav="english" data-audio="ui_mod_english" tabindex="0">
          <div class="quest-art-wrap">
            <img src="${cardEnglishImg}" alt="小熊冰淇淋店英语小剧场" class="quest-art-img" />
          </div>
          <div class="quest-body">
            <div class="quest-top">
              <span class="quest-time">英语启蒙馆 · 约 4 分钟</span>
              <span class="quest-state">${state.completed.english ? '已点亮' : '真人秒播'}</span>
            </div>
            <h3>美式真人磨耳朵 & 开口剧场</h3>
            <p>全内置 Ana 美式真人音包点击即响；12 词拼读 + 听音辨图 + 冰淇淋店与宠物乐园双剧本。</p>
            <div class="quest-cta">进入英语馆 →</div>
          </div>
        </article>

        <article class="quest-card card-ai ${state.completed.ai ? 'is-done' : ''}" data-nav="ai" data-audio="ui_mod_ai" tabindex="0">
          <div class="quest-art-wrap">${renderAiArtSvg()}</div>
          <div class="quest-body">
            <div class="quest-top">
              <span class="quest-time">AI 实验室 · 约 4 分钟</span>
              <span class="quest-state">${state.completed.ai ? '已点亮' : '独家特色'}</span>
            </div>
            <h3>AI 驯兽师 & 零代码编程迷宫</h3>
            <p>625 种 Prompt 指令魔法 + 8 题 AI 防轻信抓虫 + 4 关积木机器人编程迷宫，赢在 AI 起跑线。</p>
            <div class="quest-cta">进入实验室 →</div>
          </div>
        </article>
      </div>
    </section>

    <section class="value-compare-section" aria-label="家长算账与情绪价值对比">
      <div class="value-header">
        <span class="subject-tag tag-chinese">给每一位疲惫但用心的家长算笔明白账</span>
        <h2>下班已经够累了，别再花冤枉钱还伤了亲子关系</h2>
        <p>传统启蒙把家长当提款机，我们只做一张“省钱、护眼、不吼娃”的实在学习桌。</p>
      </div>

      <div class="compare-table-card">
        <div class="compare-col col-old">
          <h3>市面常见四套启蒙课</h3>
          <div class="compare-price-old">约 <strong>¥7,478</strong> / 年</div>
          <ul>
            <li>识字 App 年卡 ¥298 + 思维课 ¥2,400</li>
            <li>英语启蒙外教 ¥2,800 + 少儿编程 ¥1,980</li>
            <li>满屏商城弹窗、诱导孩子不断续费</li>
            <li>天天催打卡、盯屏幕伤眼睛、辅导到崩溃</li>
            <li>没有真正帮孩子理解 AI 时代该怎么提问与防骗</li>
          </ul>
        </div>

        <div class="compare-col col-new">
          <div class="deal-tag">限时早鸟 · 立省 ¥7,379</div>
          <h3>芽芽 · 幼小AI伴学平台</h3>
          <div class="compare-price-new"><strong>¥99</strong> / 年 <span>（创始终身买断 ¥129）</span></div>
          <ul>
            <li>语文 + 数学 + 英语 + AI 与编程四合一全包</li>
            <li>本地真人音包 0 延迟，绝无广告弹窗</li>
            <li>15 分钟自动护眼锁屏 + 4 套 A4 打印巩固单</li>
            <li>送价值 ¥199《21天护眼存折 & 全套打印模板》</li>
            <li>为什么这么便宜？开源底座 + 极客爸妈共创，零天价广告费</li>
          </ul>
          <button id="btn-section-vip" class="btn-primary btn-chinese btn-full">锁定创始早鸟权益 / 输入兑换码</button>
        </div>
      </div>
    </section>

    <section class="two-col-home">
      <div class="card-panel reward-panel">
        <h3>现实奖励兑换券</h3>
        <p class="panel-sub">当前拥有 <strong>${state.stars}</strong> 颗星 — 用陪伴和仪式感代替“奖励玩手机”。</p>
        <div class="reward-list">
          ${state.rewards
            .map(
              (r) => `
            <div class="reward-item ${r.redeemed ? 'redeemed' : ''}">
              <div>
                <div class="reward-title">${r.title}</div>
                <div class="reward-cost">需 ${r.cost} 颗星</div>
              </div>
              <button class="btn-soft btn-redeem" data-reward-id="${r.id}" ${r.redeemed || state.stars < r.cost ? 'disabled' : ''}>
                ${r.redeemed ? '已兑换' : state.stars >= r.cost ? '立即兑换' : `差 ${r.cost - state.stars} 星`}
              </button>
            </div>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="card-panel empathy-panel">
        <span class="subject-tag tag-math" style="margin-bottom:8px;">今日陪学不吼娃锦囊</span>
        <h3>${dailyTip}</h3>
        <p class="panel-sub" style="margin-top:8px;">陪伴孩子不是要求他立刻完美，而是让他觉得“学习是一件自己能搞定的有趣小事”。</p>
        <div class="quick-print-strip">
          <button id="btn-quick-checkin" class="btn-soft">打印「21天冰箱贴打卡存折」</button>
        </div>
      </div>
    </section>

    <section class="treasure-section">
      <div class="section-heading">
        <div>
          <h2>延伸宝藏库 · 6 个实测免翻墙免费教育官网</h2>
          <p class="section-sub">无广告、纯公益，作为孩子 15 分钟后的周末拓展阅读</p>
        </div>
      </div>
      <div class="treasure-grid">
        ${FREE_TREASURE_LINKS.map(
          (item) => `
          <a class="treasure-card" href="${item.url}" target="_blank" rel="noopener noreferrer">
            <div class="treasure-top">
              <span class="treasure-badge">${item.badge}</span>
              <span class="treasure-tag">${item.tag}</span>
            </div>
            <h4>${item.name} ↗</h4>
            <p>${item.desc}</p>
          </a>
        `
        ).join('')}
      </div>
    </section>

    <footer class="site-footer">
      <p>芽芽 · 幼小AI伴学平台 — 家庭自主思维启蒙与 AI 素养工具 · 本地真人神经音包驱动</p>
    </footer>
  `;

  container.querySelector('#btn-yaya-greet')?.addEventListener('click', () => {
    playAudioKey('ui_welcome');
  });

  container.querySelector('#btn-start-first')?.addEventListener('click', () => {
    playAudioKey('ui_mod_chinese');
    currentView = 'chinese';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    renderApp();
  });

  container.querySelector('#btn-hero-vip')?.addEventListener('click', () => openEarlyBirdModal(state, renderApp));
  container.querySelector('#btn-section-vip')?.addEventListener('click', () => openEarlyBirdModal(state, renderApp));
  container.querySelector('#btn-demo-lock-inline')?.addEventListener('click', triggerEyeRestLock);
  container.querySelector('#btn-quick-checkin')?.addEventListener('click', () => openWorksheetModal(state, () => {}));

  container.querySelectorAll('[data-nav]').forEach((card) => {
    const open = () => {
      const audioKey = card.dataset.audio;
      if (audioKey) playAudioKey(audioKey);
      currentView = card.dataset.nav;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderApp();
    };
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });

  container.querySelectorAll('[data-reward-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const reward = state.rewards.find((r) => r.id === btn.dataset.rewardId);
      if (reward && !reward.redeemed && state.stars >= reward.cost) {
        state.stars -= reward.cost;
        reward.redeemed = true;
        saveState(state);
        playChime('celebrate');
        playAudioKey('ui_redeem');
        renderApp();
      }
    });
  });
}

function bindTopbar() {
  document.querySelector('#brand-home-btn')?.addEventListener('click', () => {
    stopSpeaking();
    currentView = 'home';
    renderApp();
  });

  document.querySelector('#btn-mute-toggle')?.addEventListener('click', () => {
    const nextMuted = !getMuted();
    setMuted(nextMuted);
    state.muted = nextMuted;
    saveState(state);
    if (!nextMuted) playChime('tap');
    renderApp();
  });

  document.querySelector('#btn-timer-toggle')?.addEventListener('click', () => {
    timerPaused = !timerPaused;
    document.querySelector('#btn-timer-toggle')?.classList.toggle('paused', timerPaused);
  });

  document.querySelector('#btn-open-worksheet')?.addEventListener('click', () => openWorksheetModal(state, () => {}));
  document.querySelector('#btn-open-poster')?.addEventListener('click', () => openReportPosterModal(state));
  document.querySelector('#btn-open-vip')?.addEventListener('click', () => openEarlyBirdModal(state, renderApp));

  document.querySelector('#btn-open-settings')?.addEventListener('click', () => {
    openParentSettingsModal(state, (flag) => {
      if (flag === 'resetTimer') remainingSeconds = (state.eyeLimitMinutes || 15) * 60;
      renderApp();
    });
  });

  document.querySelector('#btn-lock-print')?.addEventListener('click', () => {
    eyeLockActive = false;
    remainingSeconds = 5 * 60;
    renderApp();
    openWorksheetModal(state, () => {});
  });

  document.querySelector('#btn-lock-continue')?.addEventListener('click', () => {
    eyeLockActive = false;
    remainingSeconds = 5 * 60;
    renderApp();
  });
}

renderApp();
