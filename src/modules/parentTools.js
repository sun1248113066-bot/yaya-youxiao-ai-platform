import { ENGLISH_WORDS, HANZI_LIST } from '../data/curriculum.js';
import { getSproutStage, saveState } from '../utils/storage.js';
import { testFreeAIConnection } from '../utils/aiClient.js';
import { playAudioKey, playChime } from '../utils/speech.js';

const VALID_VIP_CODES = ['YAYA2026', 'VIP888', 'EARLY99', 'FOUNDER'];

function randomMathSet() {
  const pairs = [];
  for (let i = 0; i < 6; i += 1) {
    const a = 7 + Math.floor(Math.random() * 3); // 7, 8, 9
    const minB = 11 - a; // force carry > 10
    const b = minB + Math.floor(Math.random() * (9 - minB + 1));
    pairs.push({ a, b });
  }
  return pairs;
}

function buildWorksheetHtml(state, sheetType = 'hanzi', mathPairs = null) {
  const today = new Date().toLocaleDateString('zh-CN');
  const pairs = mathPairs || [
    { a: 8, b: 5 }, { a: 9, b: 4 }, { a: 7, b: 6 },
    { a: 8, b: 6 }, { a: 9, b: 7 }, { a: 7, b: 5 },
  ];

  const header = `
    <div class="a4-header">
      <div>
        <div class="a4-brand">芽芽 · 幼小AI伴学平台 — 线下 5 分钟护眼纸面巩固单</div>
        <div class="a4-meta">宝贝：<strong>${state.childName}</strong>（${state.childAge} 岁） &nbsp;|&nbsp; 日期：${today} &nbsp;|&nbsp; 今日完成星数：${'★'.repeat(Math.max(1, state.stars))}</div>
      </div>
      <div class="a4-stamp">线上15分钟<br>纸面闭环</div>
    </div>
  `;

  if (sheetType === 'math') {
    return `
      <div class="a4-sheet">
        ${header}
        <div class="a4-section">
          <h4>一、20以内「凑十法」专项训练（先圈出凑满 10 的圆点，再写出答案）</h4>
          <div class="a4-math-grid a4-math-grid-2">
            ${pairs
              .map(
                (m, idx) => `
              <div class="a4-math-item">
                <div class="a4-math-eq">${idx + 1}. &nbsp; ${m.a} + ${m.b} = ( &nbsp;&nbsp;&nbsp;&nbsp; )</div>
                <div class="a4-ten-mini">
                  ${Array.from({ length: 10 }).map((_, i) => `<span class="a4-dot-cell">${i < m.a ? '●' : ''}</span>`).join('')}
                </div>
                <div class="a4-math-tip">把 ${m.b} 分成 ( &nbsp; ) 和 ( &nbsp; ) &nbsp;→&nbsp; 10 + ( &nbsp; ) = ( &nbsp; )</div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
        <div class="a4-section">
          <h4>二、时间小管家连线（读出整点或半点）</h4>
          <div class="a4-meta" style="line-height:2.1;">
            早上起床：7 : 00 &nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp; 上学出门：8 : 30 &nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp; 午饭时间：12 : 00 &nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp; 睡前读书：9 : 00
          </div>
        </div>
        <div class="a4-answer-key">
          家长对照答案：${pairs.map((m, i) => `(${i + 1}) ${m.a + m.b}`).join(' &nbsp; ')}
        </div>
        <div class="a4-footer">
          <span>${state.posterFooterTag}</span>
          <span>家长签字 / 小红花：_____________</span>
        </div>
      </div>
    `;
  }

  if (sheetType === 'checkin') {
    return `
      <div class="a4-sheet">
        ${header}
        <div class="a4-section">
          <h4>21天「不费妈 · 护眼自主学习」冰箱贴打卡存折</h4>
          <p class="a4-meta" style="margin-bottom:10px;">每完成 1 天「线上 15 分钟 + 线下 5 分钟」，就让宝贝亲手画一个笑脸或盖一枚小红花！</p>
          <div class="a4-checkin-grid">
            ${Array.from({ length: 21 })
              .map(
                (_, i) => `
              <div class="a4-day-cell">
                <div class="a4-day-num">第 ${i + 1} 天</div>
                <div class="a4-day-tasks">语 ☐ &nbsp;数 ☐<br>英 ☐ &nbsp;AI ☐</div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
        <div class="a4-section">
          <h4>家长与宝贝的「现实奖励约定」（拒绝用玩手机当奖励！）</h4>
          <div class="a4-meta" style="line-height:2.2;">
            坚持 7 天奖励：______________________________ &nbsp;&nbsp;|&nbsp;&nbsp; 坚持 14 天奖励：______________________________<br>
            坚持 21 天终极大奖：____________________________________________________
          </div>
        </div>
        <div class="a4-footer">
          <span>打印后贴在冰箱或书桌前，仪式感拉满！</span>
          <span>见证日期：_____年___月___日</span>
        </div>
      </div>
    `;
  }

  if (sheetType === 'pattern') {
    return `
      <div class="a4-sheet">
        ${header}
        <div class="a4-section">
          <h4>一、图形逻辑规律填一填（在横线上画出下一个图形）</h4>
          <div class="a4-pattern-list">
            <div>1. &nbsp; ● &nbsp; ○ &nbsp; ● &nbsp; ○ &nbsp; ● &nbsp; ______ &nbsp;&nbsp; ______</div>
            <div>2. &nbsp; ▲ &nbsp; ▲ &nbsp; ■ &nbsp; ▲ &nbsp; ▲ &nbsp; ______ &nbsp;&nbsp; ______</div>
            <div>3. &nbsp; ★ &nbsp; ☆ &nbsp; ● &nbsp; ★ &nbsp; ☆ &nbsp; ______ &nbsp;&nbsp; ______</div>
            <div>4. &nbsp; 2 &nbsp;→&nbsp; 4 &nbsp;→&nbsp; 6 &nbsp;→&nbsp; 8 &nbsp;→&nbsp; ______ &nbsp;→&nbsp; ______</div>
            <div>5. &nbsp; 5 &nbsp;→&nbsp; 10 &nbsp;→&nbsp; 15 &nbsp;→&nbsp; ______ &nbsp;→&nbsp; ______</div>
          </div>
        </div>
        <div class="a4-section">
          <h4>二、AI 时代清晰表达小任务（口头说给爸爸妈妈听）</h4>
          <p class="a4-offline-task">
            去家里选一件你最喜欢的玩具，用 <strong>「颜色 + 形状 + 大小 + 玩法」</strong> 四句话描述给爸爸妈妈听，让爸妈猜猜你说的是什么！（训练 AI 提示词底层逻辑）
          </p>
        </div>
        <div class="a4-section">
          <h4>三、英语亲子开口跟读</h4>
          <ul class="a4-en-list">
            ${ENGLISH_WORDS.map((w) => `<li><strong>${w.word}</strong>（${w.zh}）— ${w.sentence}</li>`).join('')}
          </ul>
        </div>
        <div class="a4-footer">
          <span>${state.posterFooterTag}</span>
          <span>家长签字：_____________</span>
        </div>
      </div>
    `;
  }

  // Default: Hanzi Mizige worksheet
  const chars = (state.customPrintChars || state.practicedChars.join('') || '山水火日月木田禾')
    .replace(/[^\u4e00-\u9fa5]/g, '')
    .slice(0, 7)
    .split('');
  const uniqueChars = chars.length ? chars : ['山', '水', '火', '日', '月', '木'];

  return `
    <div class="a4-sheet">
      ${header}
      <div class="a4-section">
        <h4>自定义米字格标准描红字帖（先描 2 个淡字，再独立临写 4 个）</h4>
        <div class="a4-hanzi-rows">
          ${uniqueChars
            .map((ch) => {
              const info = HANZI_LIST.find((h) => h.char === ch);
              return `
                <div class="a4-hanzi-row-wrap">
                  <div class="a4-hanzi-py">${info ? `${info.pinyin} · ${info.words.slice(0, 2).join('/')}` : ch}</div>
                  <div class="a4-hanzi-row">
                    <div class="a4-tzg sample">${ch}</div>
                    <div class="a4-tzg ghost">${ch}</div>
                    <div class="a4-tzg ghost">${ch}</div>
                    <div class="a4-tzg"></div>
                    <div class="a4-tzg"></div>
                    <div class="a4-tzg"></div>
                    <div class="a4-tzg"></div>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
      <div class="a4-footer">
        <span>提示：写字时保持“一尺一拳一寸”，每日只需认真练满 1 张！</span>
        <span>家长评分：☆☆☆☆☆</span>
      </div>
    </div>
  `;
}

export function openWorksheetModal(state, onSave) {
  document.querySelector('#modal-overlay')?.remove();
  const overlay = document.createElement('div');
  overlay.id = 'modal-overlay';
  overlay.className = 'modal-overlay';
  let activeSheet = 'hanzi';
  let mathPairs = randomMathSet();

  function renderModal() {
    const sheetHtml = buildWorksheetHtml(state, activeSheet, mathPairs);
    const printRoot = document.querySelector('#print-sheet-root');
    if (printRoot) printRoot.innerHTML = sheetHtml;

    overlay.innerHTML = `
      <div class="modal-card modal-wide">
        <div class="modal-header">
          <div>
            <h3>A4 纸面打印工坊（4套刚需模板）</h3>
            <p class="modal-sub">线上学完 15 分钟立刻打印纸面练习，彻底打消家长对“盯屏幕伤眼”的顾虑。</p>
          </div>
          <button id="btn-close-modal" class="btn-icon-close" aria-label="关闭">×</button>
        </div>

        <div class="subtab-row" style="margin-bottom:12px;">
          <button class="subtab-btn ${activeSheet === 'hanzi' ? 'active' : ''}" data-sheet="hanzi">米字格描红字帖</button>
          <button class="subtab-btn ${activeSheet === 'math' ? 'active' : ''}" data-sheet="math">凑十法口算卷</button>
          <button class="subtab-btn ${activeSheet === 'pattern' ? 'active' : ''}" data-sheet="pattern">规律推理训练纸</button>
          <button class="subtab-btn ${activeSheet === 'checkin' ? 'active' : ''}" data-sheet="checkin">21天打卡存折</button>
        </div>

        <div class="worksheet-toolbar">
          ${
            activeSheet === 'hanzi'
              ? `<label class="inline-input-label">
                   自定义生字（最多7字）：
                   <input id="input-print-chars" type="text" maxlength="10" value="${state.customPrintChars || state.practicedChars.join('')}" />
                 </label>
                 <button id="btn-refresh-sheet" class="btn-soft">刷新字帖</button>`
              : activeSheet === 'math'
              ? `<button id="btn-random-math" class="btn-soft">随机换一套新题</button>`
              : `<span class="source-note" style="flex:1;">标准 A4 比例排版，可直接连打印机或选择「另存为 PDF」</span>`
          }
          <button id="btn-print-sheet" class="btn-primary btn-chinese">立即打印 / 存 PDF</button>
        </div>

        <div class="worksheet-preview-scroll">${sheetHtml}</div>
      </div>
    `;

    overlay.querySelector('#btn-close-modal')?.addEventListener('click', () => overlay.remove());
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });

    overlay.querySelectorAll('[data-sheet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSheet = btn.dataset.sheet;
        playChime('tap');
        renderModal();
      });
    });

    overlay.querySelector('#btn-refresh-sheet')?.addEventListener('click', () => {
      const val = overlay.querySelector('#input-print-chars')?.value || '';
      state.customPrintChars = val.trim() || '山水火日月木田';
      saveState(state);
      onSave?.();
      renderModal();
    });

    overlay.querySelector('#btn-random-math')?.addEventListener('click', () => {
      mathPairs = randomMathSet();
      playChime('tap');
      renderModal();
    });

    overlay.querySelector('#btn-print-sheet')?.addEventListener('click', () => {
      if (activeSheet === 'hanzi') {
        const val = overlay.querySelector('#input-print-chars')?.value || '';
        if (val.trim()) {
          state.customPrintChars = val.trim();
          saveState(state);
        }
      }
      const pRoot = document.querySelector('#print-sheet-root');
      if (pRoot) pRoot.innerHTML = buildWorksheetHtml(state, activeSheet, mathPairs);
      window.print();
    });
  }

  document.body.appendChild(overlay);
  renderModal();
}

export function openReportPosterModal(state) {
  document.querySelector('#modal-overlay')?.remove();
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
          <h3>今日成长战报海报</h3>
          <p class="modal-sub">导出高清图片发家庭群 / 朋友圈，底部签名自带传播引流。</p>
        </div>
        <button id="btn-close-modal" class="btn-icon-close" aria-label="关闭">×</button>
      </div>

      <div class="poster-preview">
        <div class="poster-top-tag">芽芽 · 幼小AI伴学平台</div>
        <h4 class="poster-title">${state.childName} 的今日探索战报</h4>
        <div class="poster-date">${today} · 每日 15 分钟护眼自主启蒙</div>

        <div class="poster-stage-box">
          <div>
            <div class="poster-stage-name">当前成长阶段：${stage.name}</div>
            <div class="poster-stars">已点亮 ${completedCount} / 4 门任务 · 累计 ${state.stars} 颗星</div>
          </div>
        </div>

        <div class="poster-stats">
          <div class="poster-stat-item">
            <span class="p-label">语文生字</span>
            <strong>${state.practicedChars.slice(-6).join('、') || '山、水、日'}</strong>
          </div>
          <div class="poster-stat-item">
            <span class="p-label">数学思维</span>
            <strong>改错 ${state.mathSolved} 题 · 规律 ${state.patternsSolved || 0} 关</strong>
          </div>
          <div class="poster-stat-item">
            <span class="p-label">英语启蒙</span>
            <strong>${state.englishSpoken.length ? state.englishSpoken.slice(-2).join(' / ') : state.englishQuizScore ? `听音答对 ${state.englishQuizScore} 题` : '待探索'}</strong>
          </div>
          <div class="poster-stat-item">
            <span class="p-label">AI 与编程</span>
            <strong>抓虫 ${state.aiBugsCaught} 只 · 迷宫 ${state.mazeCleared || 0} 关</strong>
          </div>
        </div>

        ${state.latestMagicPrompt ? `<div class="poster-quote"><span>今日 AI 指令作品：</span><p>“${state.latestMagicPrompt}”</p></div>` : ''}

        <div class="poster-footer">${state.posterFooterTag}</div>
      </div>

      <div class="poster-actions">
        <button id="btn-download-poster" class="btn-primary btn-chinese btn-full">保存高清战报图片（PNG）</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  overlay.querySelector('#btn-close-modal')?.addEventListener('click', () => overlay.remove());
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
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

  ctx.fillStyle = '#FBF8F3';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#C95437';
  ctx.fillRect(0, 0, canvas.width, 16);

  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, 40, 48, 680, 924, 24);
  ctx.fill();
  ctx.strokeStyle = '#E6DDD0';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#247B63';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('芽芽 · 幼小AI伴学平台', 380, 108);

  ctx.fillStyle = '#231F1B';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText(`${state.childName} 的今日探索战报`, 380, 170);

  ctx.fillStyle = '#6E655A';
  ctx.font = '22px sans-serif';
  ctx.fillText(`${today} · 每日 15 分钟护眼自主启蒙`, 380, 212);

  ctx.fillStyle = '#FFF7E8';
  roundRect(ctx, 84, 248, 592, 114, 18);
  ctx.fill();
  ctx.fillStyle = '#231F1B';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(`成长阶段：${stage.name}`, 380, 298);
  ctx.fillStyle = '#9A6300';
  ctx.font = '22px sans-serif';
  ctx.fillText(`完成 ${completedCount} / 4 门任务 · 累计 ${state.stars} 颗星`, 380, 338);

  const items = [
    ['语文矢量描红', state.practicedChars.slice(-6).join(' · ') || '山 · 水 · 日', '#FFF5F2', '#9E3B23'],
    ['数学思维启蒙', `凑十法改错 ${state.mathSolved} 题 · 规律 ${state.patternsSolved || 0} 关`, '#EFF9F5', '#185C49'],
    ['英语美式开口', state.englishSpoken.length ? state.englishSpoken.slice(-2).join(' / ') : state.englishQuizScore ? `听音辨图答对 ${state.englishQuizScore} 题` : '待探索', '#EFF4FC', '#21467C'],
    ['AI 与编程思维', `抓虫 ${state.aiBugsCaught} 只 · 迷宫 ${state.mazeCleared || 0} 关`, '#FFF9EC', '#8C590C'],
  ];

  items.forEach(([title, val, bg, accent], idx) => {
    const y = 394 + idx * 106;
    ctx.fillStyle = bg;
    roundRect(ctx, 84, y, 592, 86, 14);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = accent;
    ctx.font = 'bold 21px sans-serif';
    ctx.fillText(title, 112, y + 34);
    ctx.fillStyle = '#231F1B';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(val.slice(0, 26), 112, y + 68);
  });

  if (state.latestMagicPrompt) {
    ctx.fillStyle = '#F7F3EC';
    roundRect(ctx, 84, 826, 592, 80, 14);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#5C544A';
    ctx.font = '20px sans-serif';
    ctx.fillText(`今日 AI 指令作品：${state.latestMagicPrompt.slice(0, 28)}`, 380, 874);
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#7D7368';
  ctx.font = '19px sans-serif';
  ctx.fillText((state.posterFooterTag || '芽芽·幼小AI伴学平台').slice(0, 34), 380, 944);

  const link = document.createElement('a');
  link.download = `芽芽成长战报-${state.childName}-${today}.png`;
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

export function openEarlyBirdModal(state, onSave) {
  document.querySelector('#modal-overlay')?.remove();
  const overlay = document.createElement('div');
  overlay.id = 'modal-overlay';
  overlay.className = 'modal-overlay';

  overlay.innerHTML = `
    <div class="modal-card modal-wide">
      <div class="modal-header">
        <div>
          <span class="subject-tag tag-chinese" style="margin-bottom:6px;">创始家庭限时福利 · 前 200 名</span>
          <h3>为什么别人花 ¥7,478，你今天像捡到宝一样？</h3>
          <p class="modal-sub">开源书法笔顺 + 神经语音包 + 免费大模型底座，省掉天价销售与广告费，把钱真正省给普通家庭。</p>
        </div>
        <button id="btn-close-modal" class="btn-icon-close" aria-label="关闭">×</button>
      </div>

      <div class="pricing-grid">
        <div class="price-card">
          <div class="price-name">体验版</div>
          <div class="price-num">¥0<span> / 永久</span></div>
          <p class="price-desc">先给娃试用，满意再升级</p>
          <ul>
            <li>四大模块核心体验</li>
            <li>本地秒播中英文音包</li>
            <li>15分钟护眼锁屏计时</li>
            <li>基础成长战报海报</li>
          </ul>
          <button id="btn-keep-free" class="btn-soft btn-full">继续免费使用</button>
        </div>

        <div class="price-card price-featured">
          <div class="price-ribbon">90% 家长选这个 · 最划算</div>
          <div class="price-name">创始买断卡（终身）</div>
          <div class="price-old">原价 ¥399 · 市面年课 ¥7,478</div>
          <div class="price-num">¥129<span> / 一次买断</span></div>
          <p class="price-desc">折合每天不到 ¥0.35，全家二宝通用</p>
          <ul>
            <li><strong>终身解锁</strong> 全部新增字库与关卡</li>
            <li><strong>赠送价值 ¥199</strong> 幼小衔接 A4 全套可打印资源包（字帖/口算/规律/21天存折）</li>
            <li>优先使用云端共享免费大模型</li>
            <li>专属宝妈陪伴群 + 不吼娃指南</li>
          </ul>
          <div class="claim-box">
            <div class="claim-contact">${state.creatorContact}</div>
          </div>
        </div>

        <div class="price-card">
          <div class="price-name">早鸟月卡 / 年卡</div>
          <div class="price-old">日常年卡 ¥199</div>
          <div class="price-num">¥99<span> / 年</span></div>
          <p class="price-desc">不到 3 杯奶茶钱，省一整年补习费</p>
          <ul>
            <li>全年 4 科持续上新</li>
            <li>4 套 A4 打印模板无限用</li>
            <li>无广告、不诱导续费</li>
            <li>7 天内不满意无理由退</li>
          </ul>
          <button id="btn-go-print-gift" class="btn-primary btn-math btn-full">先体验赠送的 A4 打印单</button>
        </div>
      </div>

      <div class="vip-redeem-bar">
        <div>
          <strong>已有早鸟体验码 / 兑换码？</strong>
          <span>（内测演示码：<code>YAYA2026</code>）</span>
        </div>
        <div class="vip-input-row">
          <input id="input-vip-code" type="text" placeholder="输入兑换码激活" value="${state.isVip ? '已激活创始家庭权益' : ''}" ${state.isVip ? 'disabled' : ''} />
          <button id="btn-activate-vip" class="btn-primary btn-chinese" ${state.isVip ? 'disabled' : ''}>${state.isVip ? '已尊享创始会员' : '立即激活'}</button>
        </div>
      </div>
      <div id="vip-msg" class="vip-msg"></div>
    </div>
  `;

  document.body.appendChild(overlay);
  overlay.querySelector('#btn-close-modal')?.addEventListener('click', () => overlay.remove());
  overlay.querySelector('#btn-keep-free')?.addEventListener('click', () => overlay.remove());
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
  overlay.querySelector('#btn-go-print-gift')?.addEventListener('click', () => {
    overlay.remove();
    openWorksheetModal(state, onSave);
  });

  overlay.querySelector('#btn-activate-vip')?.addEventListener('click', () => {
    const code = (overlay.querySelector('#input-vip-code')?.value || '').trim().toUpperCase();
    const msgEl = overlay.querySelector('#vip-msg');
    if (VALID_VIP_CODES.includes(code)) {
      state.isVip = true;
      saveState(state);
      playChime('celebrate');
      playAudioKey('ui_great');
      if (msgEl) {
        msgEl.textContent = '激活成功！已点亮「创始家庭」专属身份徽章！';
        msgEl.style.color = '#185C49';
      }
      onSave?.();
      setTimeout(() => overlay.remove(), 900);
    } else if (msgEl) {
      msgEl.textContent = '兑换码无效，可联系客服领取，或先试用内测码 YAYA2026。';
      msgEl.style.color = '#9E3B23';
    }
  });
}

export function openParentSettingsModal(state, onSave) {
  document.querySelector('#modal-overlay')?.remove();
  const overlay = document.createElement('div');
  overlay.id = 'modal-overlay';
  overlay.className = 'modal-overlay';

  overlay.innerHTML = `
    <div class="modal-card">
      <div class="modal-header">
        <div>
          <h3>家长控制台与引流设置</h3>
          <p class="modal-sub">定制宝贝昵称、护眼时长、你的引流联系方式与免费大模型 Key。</p>
        </div>
        <button id="btn-close-modal" class="btn-icon-close" aria-label="关闭">×</button>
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
          每日护眼锁屏时长
          <select id="set-eye-min">
            <option value="10" ${state.eyeLimitMinutes === 10 ? 'selected' : ''}>10 分钟（严格护眼）</option>
            <option value="15" ${state.eyeLimitMinutes === 15 ? 'selected' : ''}>15 分钟（推荐黄金时长）</option>
            <option value="20" ${state.eyeLimitMinutes === 20 ? 'selected' : ''}>20 分钟（小学低年级）</option>
          </select>
        </label>

        <label>
          早鸟弹窗的引流文案 / 联系方式（改成你的小红书或微信号）
          <input id="set-creator-contact" type="text" maxlength="60" value="${state.creatorContact || ''}" placeholder="如：加微信 xxx 或小红书搜「芽芽伴学」领兑换码" />
        </label>

        <label>
          成长战报底部签名（宝妈晒朋友圈自带你的账号）
          <input id="set-poster-tag" type="text" maxlength="34" value="${state.posterFooterTag || ''}" />
        </label>

        <div class="ai-config-box">
          <div class="ai-config-head">
            <strong>免费大模型 API 配置（可选）</strong>
            <span>默认推荐智谱 BigModel 永久免费模型 glm-4-flash-250414</span>
          </div>
          <label>
            接口地址
            <input id="set-ai-url" type="text" value="${state.aiConfig.baseUrl}" />
          </label>
          <label>
            模型名称
            <input id="set-ai-model" type="text" value="${state.aiConfig.model}" />
          </label>
          <label>
            API Key（仅存本地浏览器）
            <input id="set-ai-key" type="password" value="${state.aiConfig.apiKey}" placeholder="留空即用内置 0 成本智能引擎" />
          </label>
          <div class="test-ai-row">
            <button id="btn-test-ai" class="btn-soft">测试连通性</button>
            <span id="test-ai-result" class="test-ai-msg"></span>
          </div>
        </div>

        <div class="settings-actions">
          <button id="btn-reset-today" class="btn-ghost-danger">重置今日进度</button>
          <button id="btn-save-settings" class="btn-primary btn-math">保存设置</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  overlay.querySelector('#btn-close-modal')?.addEventListener('click', () => overlay.remove());
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });

  overlay.querySelector('#btn-test-ai')?.addEventListener('click', async () => {
    const resEl = overlay.querySelector('#test-ai-result');
    if (resEl) resEl.textContent = '测试中...';
    const r = await testFreeAIConnection({
      baseUrl: overlay.querySelector('#set-ai-url')?.value.trim() || '',
      model: overlay.querySelector('#set-ai-model')?.value.trim() || 'glm-4-flash-250414',
      apiKey: overlay.querySelector('#set-ai-key')?.value.trim() || '',
    });
    if (resEl) {
      resEl.textContent = r.message;
      resEl.style.color = r.ok ? '#185C49' : '#9E3B23';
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
    state.creatorContact = overlay.querySelector('#set-creator-contact')?.value.trim() || '小红书搜「芽芽伴学」领取早鸟码与全套字帖';
    state.posterFooterTag = overlay.querySelector('#set-poster-tag')?.value.trim() || '芽芽·幼小AI伴学｜零广告·不费妈·每天15分钟';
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
