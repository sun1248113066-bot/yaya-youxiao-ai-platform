import { FREE_TREASURE_LINKS } from './data/curriculum.js';
import { loadState, saveState, getSproutStage } from './utils/storage.js';
import { playChime, speakText, stopSpeaking } from './utils/speech.js';
import { setServerAIEnabled } from './utils/aiClient.js';
import { renderChineseModule } from './modules/chinese.js';
import { renderMathModule } from './modules/math.js';
import { renderEnglishModule } from './modules/english.js';
import { renderAiLabModule } from './modules/aiLab.js';
import { openWorksheetModal, openReportPosterModal, openParentSettingsModal } from './modules/parentTools.js';
import yayaMascotImg from './assets/yaya-mascot.jpg';

const state = loadState();
let currentView = 'home'; // 'home' | 'chinese' | 'math' | 'english' | 'ai'
let remainingSeconds = (state.eyeLimitMinutes || 15) * 60;
let timerPaused = false;
let eyeLockActive = false;
let serverAIReady = false;

// Check if backend free AI proxy is running
fetch('/api/health')
  .then((r) => (r.ok ? r.json() : null))
  .then((d) => {
    if (d?.aiConfigured) {
      serverAIReady = true;
      setServerAIEnabled(true);
      updateAiBadge();
    }
  })
  .catch(() => {});

function formatTime(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function updateAiBadge() {
  const el = document.querySelector('#ai-status-pill');
  if (!el) return;
  if (serverAIReady || state.aiConfig?.apiKey) {
    el.textContent = '✨ 免费AI在线';
    el.classList.add('online');
  } else {
    el.textContent = '🌱 0成本伴学版';
    el.classList.remove('online');
  }
}

setInterval(() => {
  if (timerPaused || eyeLockActive) return;
  if (remainingSeconds > 0) {
    remainingSeconds -= 1;
    const el = document.querySelector('#timer-readout');
    if (el) el.textContent = formatTime(remainingSeconds);
    if (remainingSeconds === 0) {
      triggerEyeRestLock();
    }
  }
}, 1000);

function triggerEyeRestLock() {
  eyeLockActive = true;
  playChime('gentle');
  speakText(`${state.childName}，今天已经认真学够啦！眼睛要休息咯，快去看看窗外，或者请爸爸妈妈打印纸面练习单吧！`, 'zh-CN');
  renderApp();
}

function renderApp() {
  const root = document.querySelector('#app');
  if (!root) return;
  const stage = getSproutStage(state.stars);
  const doneCount = Object.values(state.completed).filter(Boolean).length;

  root.innerHTML = `
    <header class="topbar">
      <div class="topbar-inner">
        <button id="brand-home-btn" class="brand-area" aria-label="回到首页">
          <img src="${yayaMascotImg}" alt="小芽书童" class="brand-avatar" />
          <div class="brand-text">
            <span class="brand-name">芽芽 · 幼小AI伴学平台</span>
            <span class="brand-tag">5–8岁不费妈 · 每天15分钟护眼启蒙</span>
          </div>
        </button>

        <div class="topbar-tools">
          <button id="btn-timer-toggle" class="tool-pill timer-pill" title="点击暂停/继续护眼计时">
            <span>👁️ 护眼倒计时</span>
            <strong id="timer-readout">${formatTime(remainingSeconds)}</strong>
          </button>
          <button id="btn-demo-lock" class="tool-pill" title="体验15分钟护眼自动锁屏">🌙 试看护眼锁屏</button>
          <button id="btn-open-worksheet" class="tool-pill pill-warm">🖨️ A4纸面练习单</button>
          <button id="btn-open-poster" class="tool-pill pill-mint">🏆 成长战报</button>
          <button id="btn-open-settings" class="tool-pill" aria-label="家长设置">⚙️ 家长设置</button>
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
          <span class="lock-badge">👁️ 15 分钟护眼时间到啦！</span>
          <h2>${state.childName} 真棒，让小眼睛看远方休息 20 秒吧~</h2>
          <p>好视力和好成绩一样重要！小芽已经为你准备好今天的<strong>线下 5 分钟 A4 纸面打卡单</strong>，离开屏幕继续动手动脑！</p>
          <div class="lock-actions">
            <button id="btn-lock-print" class="btn-primary btn-chinese">🖨️ 立刻打印今日 A4 练习单</button>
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
  updateAiBadge();
}

function handleModuleCallback(navTarget) {
  if (navTarget === 'home') {
    stopSpeaking();
    currentView = 'home';
    renderApp();
  } else {
    // Update stars/header silently if needed
    updateAiBadge();
  }
}

function renderHomeView(container, stage, doneCount) {
  container.innerHTML = `
    <section class="hero-card">
      <div class="hero-left">
        <div class="hero-pills">
          <span id="ai-status-pill" class="status-chip">🌱 0成本伴学版</span>
          <span class="status-chip chip-plain">零广告 · 不费妈 · 省下上万启蒙课</span>
        </div>
        <h1>你好呀，${state.childName}！今天选一张任务卡开始 15 分钟探索吧</h1>
        <p class="hero-lead">
          不用催、不吼娃：<strong>语文描红变绘本</strong> + <strong>数学教笨笨AI改错</strong> + <strong>英语开口小剧场</strong> + <strong>小小AI驯兽师</strong>，学完自动护眼锁屏，一键打印 A4 纸面巩固单。
        </p>

        <div class="hero-progress-strip">
          <div class="sprout-box">
            <span class="sprout-icon">${stage.emoji}</span>
            <div>
              <div class="sprout-title">${stage.name} · 今日进度 ${doneCount} / 4</div>
              <div class="sprout-sub">${stage.next}</div>
            </div>
          </div>
          <button id="btn-yaya-greet" class="btn-soft">🔊 听小芽打招呼</button>
        </div>
      </div>

      <div class="hero-right">
        <div class="mascot-frame">
          <img src="${yayaMascotImg}" alt="小芽 AI 书童" class="hero-mascot-img" />
          <div class="mascot-bubble">“${state.childName}，每科只要 3 分钟，集齐 4 颗星就能找爸爸妈妈换现实奖励券哦！”</div>
        </div>
      </div>
    </section>

    <section class="quests-section" aria-label="今日四大启蒙任务">
      <div class="section-heading">
        <h2>今日小天地 · 4 张闯关任务卡</h2>
        <span>大按钮触屏友好 · 平板电脑直接玩</span>
      </div>

      <div class="quest-grid">
        <article class="quest-card card-chinese ${state.completed.chinese ? 'is-done' : ''}" data-nav="chinese" tabindex="0">
          <div class="quest-top">
            <span class="quest-time">✍️ 约 3 分钟</span>
            <span class="quest-state">${state.completed.chinese ? '⭐ 已点亮' : '待探索'}</span>
          </div>
          <h3>语文 · 笔顺描红 & 生字变绘本</h3>
          <p>专治倒插笔！手写描红错笔温柔提醒，练完生字 AI 当场编成专属睡前冒险故事。</p>
          <div class="quest-cta">进入语文小天地 →</div>
        </article>

        <article class="quest-card card-math ${state.completed.math ? 'is-done' : ''}" data-nav="math" tabindex="0">
          <div class="quest-top">
            <span class="quest-time">🍎 约 4 分钟</span>
            <span class="quest-state">${state.completed.math ? '⭐ 已点亮' : '待探索'}</span>
          </div>
          <h3>数学思维 · 教笨笨AI凑十法</h3>
          <p>告别掰手指！拖动十格阵水果凑满 10，孩子当小老师帮迷糊熊改错 + 互动认钟表。</p>
          <div class="quest-cta">去当数学小老师 →</div>
        </article>

        <article class="quest-card card-english ${state.completed.english ? 'is-done' : ''}" data-nav="english" tabindex="0">
          <div class="quest-top">
            <span class="quest-time">🍦 约 4 分钟</span>
            <span class="quest-state">${state.completed.english ? '⭐ 已点亮' : '待探索'}</span>
          </div>
          <h3>英语 · 开口情景小剧场</h3>
          <p>专治哑巴英语！自然拼读磨耳朵 + 小熊冰淇淋店点单，只要勇敢张嘴就给大赞美。</p>
          <div class="quest-cta">去小熊冰淇淋店 →</div>
        </article>

        <article class="quest-card card-ai ${state.completed.ai ? 'is-done' : ''}" data-nav="ai" tabindex="0">
          <div class="quest-top">
            <span class="quest-time">🤖 约 4 分钟</span>
            <span class="quest-state">${state.completed.ai ? '⭐ 已点亮' : '独家王炸'}</span>
          </div>
          <h3>AI 入门 · 小小 AI 驯兽师</h3>
          <p>不输在 AI 起跑线！积木拼指令变出专属绘本画 + 拿放大镜抓出 AI 胡说八道的虫子。</p>
          <div class="quest-cta">开启 AI 魔法实验 →</div>
        </article>
      </div>
    </section>

    <section class="two-col-home">
      <div class="card-panel reward-panel">
        <div class="panel-head-row">
          <div>
            <h3>🎟️ 星星兑换现实奖励券</h3>
            <p class="panel-sub">孩子当前拥有 <strong>${state.stars}</strong> 颗星（用现实陪伴奖励代替刷手机！）</p>
          </div>
        </div>
        <div class="reward-list">
          ${state.rewards
            .map(
              (r) => `
            <div class="reward-item ${r.redeemed ? 'redeemed' : ''}">
              <div>
                <div class="reward-title">${r.title}</div>
                <div class="reward-cost">需要 ⭐ ${r.cost} 颗星</div>
              </div>
              <button class="btn-soft btn-redeem" data-reward-id="${r.id}" ${r.redeemed || state.stars < r.cost ? 'disabled' : ''}>
                ${r.redeemed ? '已兑换 ✓' : state.stars >= r.cost ? '立即兑换' : `还差 ${r.cost - state.stars} 星`}
              </button>
            </div>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="card-panel anxiety-panel">
        <h3>💡 为什么家长愿意每天让娃用 15 分钟？</h3>
        <div class="compare-list">
          <div class="compare-row">
            <span class="c-icon">👁️</span>
            <div>
              <strong>线上 15 分钟 + 线下 5 分钟 A4 纸面单</strong>
              <p>到点自动护眼锁屏，一键打印今日定制田字格和凑十法练习纸。</p>
            </div>
          </div>
          <div class="compare-row">
            <span class="c-icon">🧠</span>
            <div>
              <strong>把 AI 时代起跑线焦虑变成好玩小游戏</strong>
              <p>5–8 岁就能轻松理解 Prompt 清晰表达与 AI 批判思维，发朋友圈超有面子。</p>
            </div>
          </div>
          <div class="compare-row">
            <span class="c-icon">💸</span>
            <div>
              <strong>零广告、全免费底座，省下大几千冤枉钱</strong>
              <p>拒绝动辄四五千的套路年课包，开源教具 + 免费大模型跑通完整伴学闭环。</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="treasure-section">
      <div class="section-heading">
        <h2>🌍 全网实测 · 免费免翻墙优质延伸宝藏库</h2>
        <span>精选国内可用、无广告的顶级公益教育官网</span>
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
      <p>芽芽 · 幼小AI伴学平台｜家庭思维启蒙与 AI 素养自主伴学工具 · 支持接入智谱免费大模型 GLM-4-Flash</p>
    </footer>
  `;

  container.querySelector('#btn-yaya-greet')?.addEventListener('click', () => {
    playChime('success');
    speakText(`你好呀${state.childName}！我是你的AI小书童小芽。今天我们一起玩语文描红、教笨笨熊算术、去冰淇淋店说英语，再当一回小小AI驯兽师吧！`, 'zh-CN');
  });

  container.querySelectorAll('[data-nav]').forEach((card) => {
    const open = () => {
      playChime('success');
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
        speakText(`恭喜${state.childName}兑换成功：${reward.title}！快找爸爸妈妈盖章吧！`, 'zh-CN');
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

  document.querySelector('#btn-timer-toggle')?.addEventListener('click', () => {
    timerPaused = !timerPaused;
    const pill = document.querySelector('#btn-timer-toggle');
    pill?.classList.toggle('paused', timerPaused);
  });

  document.querySelector('#btn-demo-lock')?.addEventListener('click', () => {
    triggerEyeRestLock();
  });

  document.querySelector('#btn-open-worksheet')?.addEventListener('click', () => {
    openWorksheetModal(state, () => {});
  });

  document.querySelector('#btn-open-poster')?.addEventListener('click', () => {
    openReportPosterModal(state);
  });

  document.querySelector('#btn-open-settings')?.addEventListener('click', () => {
    openParentSettingsModal(state, (flag) => {
      if (flag === 'resetTimer') {
        remainingSeconds = (state.eyeLimitMinutes || 15) * 60;
      }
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
