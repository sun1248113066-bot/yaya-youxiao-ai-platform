import { ENGLISH_WORDS } from '../data/curriculum.js';
import { getSproutStage, saveState } from '../utils/storage.js';
import { testFreeAIConnection } from '../utils/aiClient.js';
import { playChime } from '../utils/speech.js';

function buildWorksheetInnerHtml(state) {
  const chars = (state.customPrintChars || state.practicedChars.join('') || '山水火日月木')
    .replace(/[^\u4e00-\u9fa5]/g, '')
    .slice(0, 6)
    .split('');
  const uniqueChars = chars.length ? chars : ['山', '水', '火', '日', '月', '木'];
  const today = new Date().toLocaleDateString('zh-CN');

  const mathRows = [
    { a: 8, b: 5 },
    { a: 9, b: 4 },
    { a: 7, b: 6 },
  ];

  return `
    <div class="a4-sheet">
      <div class="a4-header">
        <div>
          <div class="a4-brand">🌱 芽芽 · 幼小AI伴学平台 — 线下 5 分钟护眼纸面打卡单</div>
          <div class="a4-meta">宝贝姓名：<strong>${state.childName}</strong>（${state.childAge} 岁） &nbsp;|&nbsp; 日期：${today} &nbsp;|&nbsp; 今日星星：${'★'.repeat(Math.max(1, state.stars))}</div>
        </div>
        <div class="a4-stamp">不伤眼<br>纸面闭环</div>
      </div>

      <div class="a4-section">
        <h4>一、语文笔顺田字格描红（每行先描 2 个淡字，再自己写 4 个）</h4>
        <div class="a4-hanzi-rows">
          ${uniqueChars
            .map(
              (ch) => `
            <div class="a4-hanzi-row">
              <div class="a4-tzg sample">${ch}</div>
              <div class="a4-tzg ghost">${ch}</div>
              <div class="a4-tzg ghost">${ch}</div>
              <div class="a4-tzg"></div>
              <div class="a4-tzg"></div>
              <div class="a4-tzg"></div>
              <div class="a4-tzg"></div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="a4-section">
        <h4>二、数学思维「凑十法」画圈练习（不掰手指，先把左边凑满 10！）</h4>
        <div class="a4-math-grid">
          ${mathRows
            .map(
              (m, idx) => `
            <div class="a4-math-item">
              <div class="a4-math-eq">${idx + 1}. &nbsp; ${m.a} + ${m.b} = ( &nbsp;&nbsp;&nbsp;&nbsp; )</div>
              <div class="a4-ten-mini">
                ${Array.from({ length: 10 })
                  .map((_, i) => `<span class="a4-dot-cell">${i < m.a ? '●' : ''}</span>`)
                  .join('')}
              </div>
              <div class="a4-math-tip">把 ${m.b} 分成 ( &nbsp; ) 和 ( &nbsp; )，凑成 10 + ( &nbsp; )</div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="a4-two-col">
        <div class="a4-section">
          <h4>三、英语亲子开口角（和爸爸妈妈轮流读）</h4>
          <ul class="a4-en-list">
            ${ENGLISH_WORDS.map((w) => `<li><strong>${w.word}</strong> (${w.zh}) — ${w.sentence}</li>`).join('')}
          </ul>
        </div>
        <div class="a4-section">
          <h4>四、今日线下 5 分钟护眼动手任务（离开屏幕！）</h4>
          <p class="a4-offline-task">
            🏡 <strong>家庭小小观察员</strong>：去家里找 3 样东西，用「颜色 + 形状 + 作用」向爸爸妈妈描述清楚（练习给 AI 下指令的清晰表达力！），完成请家长打勾：[ &nbsp; ]
          </p>
        </div>
      </div>

      <div class="a4-footer">
        <span>芽芽·幼小AI伴学平台（线上15分钟互动 + 线下5分钟纸面打卡）</span>
        <span>家长签字 / 盖小红花：_____________</span>
      </div>
    </div>
  `;
}

export function openWorksheetModal(state, onSave) {
  const existing = document.querySelector('#modal-overlay');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'modal-overlay';
  overlay.className = 'modal-overlay';

  function renderModal() {
    const sheetHtml = buildWorksheetInnerHtml(state);
    const printRoot = document.querySelector('#print-sheet-root');
    if (printRoot) printRoot.innerHTML = sheetHtml;

    overlay.innerHTML = `
      <div class="modal-card modal-wide">
        <div class="modal-header">
          <div>
            <h3>🖨️ 今日专属 A4 纸面练习单</h3>
            <p class="modal-sub">线上 15 分钟学完即停，一键打印或另存 PDF，彻底告别“盯屏幕伤眼睛”焦虑！</p>
          </div>
          <button id="btn-close-modal" class="btn-icon-close" aria-label="关闭">✕</button>
        </div>

        <div class="worksheet-toolbar">
          <label class="inline-input-label">
            自定义今日描红汉字（最多6字）：
            <input id="input-print-chars" type="text" maxlength="10" value="${state.customPrintChars || state.practicedChars.join('')}" placeholder="如：山水火日月木" />
          </label>
          <button id="btn-refresh-sheet" class="btn-soft">刷新预览</button>
          <button id="btn-print-sheet" class="btn-primary btn-chinese">🖨️ 立即打印 / 另存 PDF</button>
        </div>

        <div class="worksheet-preview-scroll">
          ${sheetHtml}
        </div>
      </div>
    `;

    overlay.querySelector('#btn-close-modal')?.addEventListener('click', () => overlay.remove());
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.remove();
    });
    overlay.querySelector('#btn-refresh-sheet')?.addEventListener('click', () => {
      const val = overlay.querySelector('#input-print-chars')?.value || '';
      state.customPrintChars = val.trim() || '山水火日月木';
      saveState(state);
      onSave?.();
      renderModal();
    });
    overlay.querySelector('#btn-print-sheet')?.addEventListener('click', () => {
      const val = overlay.querySelector('#input-print-chars')?.value || '';
      if (val.trim()) {
        state.customPrintChars = val.trim();
        saveState(state);
      }
      const pRoot = document.querySelector('#print-sheet-root');
      if (pRoot) pRoot.innerHTML = buildWorksheetInnerHtml(state);
      window.print();
    });
  }

  document.body.appendChild(overlay);
  renderModal();
}

export function openReportPosterModal(state) {
  const existing = document.querySelector('#modal-overlay');
  if (existing) existing.remove();

  const stage = getSproutStage(state.stars);
  const today = new Date().toLocaleDateString('zh-CN');
  const completedCount = Object.values(state.completed).filter(Boolean).length;

  const overlay = document.createElement('div');
  overlay.id = 'modal-overlay';
  overlay.className = 'modal-overlay';

  overlay.innerHTML = `
    <div class="modal-card modal-poster">
      <div class="modal-header">
        <div>
          <h3>🏆 今日成长战报海报</h3>
          <p class="modal-sub">一键导出高清图片，发家庭群/朋友圈晒娃，记录每天 15 分钟的小进步！</p>
        </div>
        <button id="btn-close-modal" class="btn-icon-close" aria-label="关闭">✕</button>
      </div>

      <div class="poster-preview" id="poster-dom">
        <div class="poster-top-tag">🌱 芽芽 · 幼小AI伴学平台</div>
        <h4 class="poster-title">${state.childName} 的今日探索战报</h4>
        <div class="poster-date">${today} · 护眼 15 分钟自主打卡</div>

        <div class="poster-stage-box">
          <div class="poster-stage-emoji">${stage.emoji}</div>
          <div>
            <div class="poster-stage-name">小树苗阶段：${stage.name}</div>
            <div class="poster-stars">已点亮 ${completedCount} / 4 门启蒙任务 · 累计 ${state.stars} 颗星</div>
          </div>
        </div>

        <div class="poster-stats">
          <div class="poster-stat-item">
            <span class="p-label">✍️ 语文生字</span>
            <strong>${state.practicedChars.slice(-6).join('、') || '山、水、日'}</strong>
          </div>
          <div class="poster-stat-item">
            <span class="p-label">🍎 数学思维</span>
            <strong>改错 ${state.mathSolved} 题 · 破规律 ${state.patternsSolved || 0} 关</strong>
          </div>
          <div class="poster-stat-item">
            <span class="p-label">🍦 英语启蒙</span>
            <strong>${state.englishSpoken.length ? state.englishSpoken.slice(-2).join(' / ') : state.englishQuizScore ? `听音答对 ${state.englishQuizScore} 题` : '待探索'}</strong>
          </div>
          <div class="poster-stat-item">
            <span class="p-label">🤖 AI & 编程</span>
            <strong>抓虫 ${state.aiBugsCaught} 只 · 迷宫 ${state.mazeCleared || 0} 关</strong>
          </div>
        </div>

        ${
          state.latestMagicPrompt
            ? `<div class="poster-quote">
                 <span>🪄 今日 AI 魔法指令作品：</span>
                 <p>“${state.latestMagicPrompt}”</p>
               </div>`
            : ''
        }

        <div class="poster-footer">
          <span>${state.posterFooterTag || '不吼娃 · 护眼睛 · 零广告 · AI时代启蒙小天地'}</span>
        </div>
      </div>

      <div class="poster-actions">
        <button id="btn-download-poster" class="btn-primary btn-chinese btn-full">📥 保存高清战报图片（发朋友圈/小红书）</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  overlay.querySelector('#btn-close-modal')?.addEventListener('click', () => overlay.remove());
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.remove();
  });

  overlay.querySelector('#btn-download-poster')?.addEventListener('click', () => {
    downloadPosterPng(state, stage, today, completedCount);
    playChime('celebrate');
  });
}

function downloadPosterPng(state, stage, today, completedCount) {
  const canvas = document.createElement('canvas');
  canvas.width = 760;
  canvas.height = 1020;
  const ctx = canvas.getContext('2d');

  // Warm cream card background
  ctx.fillStyle = '#FFFBF2';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Decorative top band
  ctx.fillStyle = '#E86A4A';
  ctx.fillRect(0, 0, canvas.width, 16);

  // Inner bordered card
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, 40, 48, 680, 924, 28);
  ctx.fill();
  ctx.strokeStyle = '#EAE1D3';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#1FA37D';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌱 芽芽 · 幼小AI伴学平台', 380, 108);

  ctx.fillStyle = '#2D2A26';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText(`${state.childName} 的今日探索战报`, 380, 170);

  ctx.fillStyle = '#7A7166';
  ctx.font = '22px sans-serif';
  ctx.fillText(`${today} · 每日 15 分钟护眼自主启蒙`, 380, 212);

  // Stage box
  ctx.fillStyle = '#FFF8E6';
  roundRect(ctx, 84, 248, 592, 118, 20);
  ctx.fill();
  ctx.fillStyle = '#2D2A26';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`${stage.emoji} 成长阶段：${stage.name}`, 380, 300);
  ctx.fillStyle = '#9A6300';
  ctx.font = '22px sans-serif';
  ctx.fillText(`今日完成 ${completedCount} / 4 科任务 · 累计获得 ${state.stars} 颗星星`, 380, 342);

  // 4 stat boxes
  const items = [
    ['✍️ 语文笔顺描红', state.practicedChars.slice(-6).join(' · ') || '山 · 水 · 日', '#FFF1EC', '#C84B2C'],
    ['🍎 数学思维启蒙', `凑十法改错 ${state.mathSolved} 题 · 破规律 ${state.patternsSolved || 0} 关`, '#ECFBF5', '#157A5D'],
    ['🍦 英语开口磨耳朵', state.englishSpoken.length ? state.englishSpoken.slice(-2).join(' / ') : state.englishQuizScore ? `听音辨图答对 ${state.englishQuizScore} 题` : '待探索', '#EEF5FF', '#1F5EC4'],
    ['🤖 AI 驯兽师 & 编程', `抓出 ${state.aiBugsCaught} 只虫 · 编程迷宫 ${state.mazeCleared || 0} 关`, '#FFF8E6', '#B37400'],
  ];

  items.forEach(([title, val, bg, accent], idx) => {
    const y = 398 + idx * 106;
    ctx.fillStyle = bg;
    roundRect(ctx, 84, y, 592, 86, 16);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = accent;
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(title, 112, y + 34);
    ctx.fillStyle = '#2D2A26';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(val.slice(0, 26), 112, y + 68);
  });

  // Magic prompt highlight
  if (state.latestMagicPrompt) {
    ctx.fillStyle = '#F7F3EC';
    roundRect(ctx, 84, 830, 592, 82, 16);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#6B6258';
    ctx.font = '20px sans-serif';
    ctx.fillText(`🪄 今日 AI 指令作品：${state.latestMagicPrompt.slice(0, 28)}`, 380, 878);
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#8C8175';
  ctx.font = '19px sans-serif';
  ctx.fillText((state.posterFooterTag || '不吼娃 · 护眼睛 · 零广告 · 免费开源AI伴学工作台').slice(0, 34), 380, 946);

  const link = document.createElement('a');
  link.download = `芽芽AI成长战报-${state.childName}-${today}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function openParentSettingsModal(state, onSave) {
  const existing = document.querySelector('#modal-overlay');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'modal-overlay';
  overlay.className = 'modal-overlay';

  overlay.innerHTML = `
    <div class="modal-card">
      <div class="modal-header">
        <div>
          <h3>⚙️ 家长控制台 & 免费大模型设置</h3>
          <p class="modal-sub">定制宝贝昵称、护眼时长、战报底部签名，或填入智谱永久免费 API Key 解锁实时 AI。</p>
        </div>
        <button id="btn-close-modal" class="btn-icon-close" aria-label="关闭">✕</button>
      </div>

      <div class="settings-form">
        <div class="form-row-2">
          <label>
            宝贝昵称
            <input id="set-child-name" type="text" maxlength="10" value="${state.childName}" />
          </label>
          <label>
            宝贝年龄（岁）
            <input id="set-child-age" type="number" min="4" max="10" value="${state.childAge}" />
          </label>
        </div>

        <label>
          每日护眼锁屏时长（分钟）
          <select id="set-eye-min">
            <option value="10" ${state.eyeLimitMinutes === 10 ? 'selected' : ''}>10 分钟（超严格护眼）</option>
            <option value="15" ${state.eyeLimitMinutes === 15 ? 'selected' : ''}>15 分钟（推荐黄金时长）</option>
            <option value="20" ${state.eyeLimitMinutes === 20 ? 'selected' : ''}>20 分钟（小学低年级）</option>
          </select>
        </label>

        <label>
          成长战报底部签名（可填你的小红书/公众号/亲子口号，晒图自带引流！）
          <input id="set-poster-tag" type="text" maxlength="34" value="${state.posterFooterTag || ''}" placeholder="如：小红书搜「芽芽伴学」免费领A4字帖" />
        </label>

        <div class="ai-config-box">
          <div class="ai-config-head">
            <strong>🤖 免费大模型 API 配置（可选，不填也能 0 成本玩！）</strong>
            <span>默认推荐智谱 BigModel 永久免费模型 GLM-4-Flash</span>
          </div>
          <label>
            API 接口地址（兼容 OpenAI 协议）
            <input id="set-ai-url" type="text" value="${state.aiConfig.baseUrl}" placeholder="https://open.bigmodel.cn/api/paas/v4" />
          </label>
          <label>
            模型名称（免费推荐：glm-4-flash-250414 或 glm-4.7-flash）
            <input id="set-ai-model" type="text" value="${state.aiConfig.model}" placeholder="glm-4-flash-250414" />
          </label>
          <label>
            API Key（仅保存在当前浏览器本地，不会上传第三方）
            <input id="set-ai-key" type="password" value="${state.aiConfig.apiKey}" placeholder="留空则自动使用内置 0 成本伴学引擎" />
          </label>
          <div class="test-ai-row">
            <button id="btn-test-ai" class="btn-soft">⚡ 测试免费 AI 连通性</button>
            <span id="test-ai-result" class="test-ai-msg"></span>
          </div>
        </div>

        <div class="settings-actions">
          <button id="btn-reset-today" class="btn-ghost-danger">重置今日打卡进度</button>
          <button id="btn-save-settings" class="btn-primary btn-math">💾 保存设置</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  overlay.querySelector('#btn-close-modal')?.addEventListener('click', () => overlay.remove());
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.remove();
  });

  overlay.querySelector('#btn-test-ai')?.addEventListener('click', async () => {
    const resEl = overlay.querySelector('#test-ai-result');
    if (resEl) resEl.textContent = '测试中...';
    const tempCfg = {
      baseUrl: overlay.querySelector('#set-ai-url')?.value.trim() || '',
      model: overlay.querySelector('#set-ai-model')?.value.trim() || 'glm-4-flash-250414',
      apiKey: overlay.querySelector('#set-ai-key')?.value.trim() || '',
    };
    const r = await testFreeAIConnection(tempCfg);
    if (resEl) {
      resEl.textContent = r.message;
      resEl.style.color = r.ok ? '#1FA37D' : '#D9483B';
    }
  });

  overlay.querySelector('#btn-reset-today')?.addEventListener('click', () => {
    state.stars = 0;
    state.completed = { chinese: false, math: false, english: false, ai: false };
    state.mathSolved = 0;
    state.patternsSolved = 0;
    state.englishSpoken = [];
    state.englishQuizScore = 0;
    state.aiBugsCaught = 0;
    state.mazeCleared = 0;
    saveState(state);
    onSave?.();
    overlay.remove();
  });

  overlay.querySelector('#btn-save-settings')?.addEventListener('click', () => {
    state.childName = overlay.querySelector('#set-child-name')?.value.trim() || '乐乐';
    state.childAge = Number(overlay.querySelector('#set-child-age')?.value) || 6;
    state.eyeLimitMinutes = Number(overlay.querySelector('#set-eye-min')?.value) || 15;
    state.posterFooterTag =
      overlay.querySelector('#set-poster-tag')?.value.trim() || '芽芽·幼小AI伴学平台（零广告 · 不费妈 · 15分钟护眼）';
    state.aiConfig = {
      baseUrl: overlay.querySelector('#set-ai-url')?.value.trim() || 'https://open.bigmodel.cn/api/paas/v4',
      model: overlay.querySelector('#set-ai-model')?.value.trim() || 'glm-4-flash-250414',
      apiKey: overlay.querySelector('#set-ai-key')?.value.trim() || '',
    };
    saveState(state);
    playChime('success');
    onSave?.('resetTimer');
    overlay.remove();
  });
}
