import { HANZI_GROUPS, HANZI_LIST } from '../data/curriculum.js';
import { playChime, speakText } from '../utils/speech.js';
import { requestAI } from '../utils/aiClient.js';
import { markModuleDone, saveState } from '../utils/storage.js';

function dist(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

function drawPolyline(ctx, pts, scale, color, width, dashed = false) {
  if (!pts.length) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (dashed) ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.moveTo(pts[0][0] * scale, pts[0][1] * scale);
  for (let i = 1; i < pts.length; i += 1) {
    ctx.lineTo(pts[i][0] * scale, pts[i][1] * scale);
  }
  ctx.stroke();
  ctx.restore();
}

function drawPartialPolyline(ctx, pts, scale, frac, color, width) {
  let totalLen = 0;
  const segs = [];
  for (let i = 1; i < pts.length; i += 1) {
    const len = dist(pts[i - 1], pts[i]);
    segs.push({ from: pts[i - 1], to: pts[i], len });
    totalLen += len;
  }
  let remain = totalLen * Math.min(1, Math.max(0, frac));
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0][0] * scale, pts[0][1] * scale);
  for (const seg of segs) {
    if (remain >= seg.len) {
      ctx.lineTo(seg.to[0] * scale, seg.to[1] * scale);
      remain -= seg.len;
    } else {
      const r = seg.len > 0 ? remain / seg.len : 0;
      const x = seg.from[0] + (seg.to[0] - seg.from[0]) * r;
      const y = seg.from[1] + (seg.to[1] - seg.from[1]) * r;
      ctx.lineTo(x * scale, y * scale);
      break;
    }
  }
  ctx.stroke();
  ctx.restore();
}

export function renderChineseModule(container, state, onProgressChange) {
  let activeGroup = HANZI_GROUPS[0].id;
  let currentIdx = 0; // index inside HANZI_LIST
  let currentStrokeIdx = 0;
  let isDrawing = false;
  let currentPath = [];
  let isAnimating = false;
  let animFrameId = null;

  function getGroupChars() {
    return HANZI_LIST.map((h, globalIdx) => ({ ...h, globalIdx })).filter((h) => h.group === activeGroup);
  }

  function render() {
    const item = HANZI_LIST[currentIdx];
    const totalStrokes = item.strokes.length;
    const isCharDone = currentStrokeIdx >= totalStrokes;
    const groupChars = getGroupChars();

    container.innerHTML = `
      <div class="module-shell">
        <div class="module-header">
          <div>
            <span class="subject-tag tag-chinese">语文 · 20个幼小高频字描红 & 生字变绘本</span>
            <h2>不费妈的「笔顺小老师」</h2>
            <p class="module-sub">内置 20 个小学一年级核心汉字标准笔顺，写错温柔提醒，练完一键变睡前冒险故事！</p>
          </div>
          <button id="btn-back-home-zh" class="btn-ghost">← 返回小天地</button>
        </div>

        <div class="subtab-row">
          ${HANZI_GROUPS.map(
            (g) => `
            <button class="subtab-btn ${activeGroup === g.id ? 'active' : ''}" data-group="${g.id}">
              ${g.label}
            </button>
          `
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
                  ${practiced ? '<span class="char-check">✓</span>' : ''}
                </button>
              `;
            })
            .join('')}
        </div>

        <div class="chinese-grid">
          <div class="card-panel tracing-panel">
            <div class="tracing-meta">
              <div>
                <div class="hanzi-title-row">
                  <span class="hanzi-big-badge">${item.char}</span>
                  <div>
                    <div class="hanzi-pinyin">${item.pinyin}（共 ${totalStrokes} 笔）</div>
                    <div class="hanzi-meaning">${item.meaning}</div>
                  </div>
                </div>
                <div class="word-chips">
                  ${item.words.map((w) => `<span class="word-chip">${w}</span>`).join('')}
                </div>
              </div>
              <button id="btn-speak-char" class="btn-icon-pill" title="语音读字">🔊 读一读</button>
            </div>

            <div class="stroke-status-bar" id="stroke-status">
              ${
                isCharDone
                  ? `🎉 太棒啦！「${item.char}」字 ${totalStrokes} 笔全部写完啦！`
                  : `👉 第 <strong>${currentStrokeIdx + 1} / ${totalStrokes}</strong> 笔：<strong>${item.strokes[currentStrokeIdx].name}</strong>（从红色圆点顺着虚线画）`
              }
            </div>

            <div class="tianzige-wrap">
              <canvas id="hanzi-canvas" width="280" height="280" aria-label="汉字米字格描红画板"></canvas>
            </div>

            <div class="tracing-actions">
              <button id="btn-demo-stroke" class="btn-soft">▶ 演示整字</button>
              <button id="btn-hint-one" class="btn-soft" ${isCharDone ? 'disabled' : ''}>💡 演示这一笔</button>
              <button id="btn-reset-char" class="btn-soft">↺ 重写</button>
              <button id="btn-next-char" class="btn-primary btn-chinese">下一字 →</button>
            </div>
          </div>

          <div class="card-panel story-panel">
            <div class="story-header">
              <span class="story-badge">✨ 今日生字魔法</span>
              <h3>把刚写的字变成专属小故事</h3>
              <p class="story-desc">已掌握 <strong>${state.practicedChars.length}</strong> 个生字精灵（点下面按钮，小芽把它们编进冒险故事）：</p>
              <div class="practiced-chips">
                ${state.practicedChars.slice(-8).map((c) => `<span class="practiced-chip">${c}</span>`).join('')}
              </div>
            </div>

            <button id="btn-gen-story" class="btn-primary btn-chinese btn-full">
              🪄 把这些字变成绘本故事！
            </button>

            <div id="story-result-box" class="story-result-box ${state.latestStory ? '' : 'empty'}">
              ${
                state.latestStory
                  ? formatStoryHtml(state.latestStory, state.practicedChars)
                  : '<p class="story-placeholder">在左边米字格描红写一写，再点上方魔法按钮，看看你认识的汉字如何变成一段奇妙冒险！</p>'
              }
            </div>

            <div class="story-footer-actions">
              <button id="btn-read-story" class="btn-soft" ${state.latestStory ? '' : 'disabled'}>🔊 小芽朗读故事</button>
              <span id="story-source-tag" class="source-note">本地极速语音 & 免费 AI 伴学</span>
            </div>
          </div>
        </div>
      </div>
    `;

    bindEvents();
    drawBoard();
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

  function drawBoard(animProgress = null, singleStrokeAnim = null) {
    const canvas = container.querySelector('#hanzi-canvas');
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const size = 280;
    if (canvas.width !== size * dpr) {
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    // Mizige (米字格) background & guidelines
    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#E5B4A5';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, size - 4, size - 4);

    ctx.save();
    ctx.strokeStyle = '#F3D8CF';
    ctx.lineWidth = 1.1;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    // Cross
    ctx.moveTo(size / 2, 4);
    ctx.lineTo(size / 2, size - 4);
    ctx.moveTo(4, size / 2);
    ctx.lineTo(size - 4, size / 2);
    // Diagonals
    ctx.moveTo(4, 4);
    ctx.lineTo(size - 4, size - 4);
    ctx.moveTo(size - 4, 4);
    ctx.lineTo(4, size - 4);
    ctx.stroke();
    ctx.restore();

    const item = HANZI_LIST[currentIdx];
    const scale = size / 100;

    // Ghost outline of all strokes
    item.strokes.forEach((st) => {
      drawPolyline(ctx, st.path, scale, '#ECE3D8', 16, false);
    });

    // Completed strokes
    for (let i = 0; i < currentStrokeIdx; i += 1) {
      drawPolyline(ctx, item.strokes[i].path, scale, '#2B2620', 14, false);
    }

    // Full character demo animation
    if (animProgress !== null) {
      const sIdx = Math.floor(animProgress);
      const frac = animProgress - sIdx;
      for (let i = 0; i < sIdx && i < item.strokes.length; i += 1) {
        drawPolyline(ctx, item.strokes[i].path, scale, '#E25D3B', 14, false);
      }
      if (sIdx < item.strokes.length) {
        drawPartialPolyline(ctx, item.strokes[sIdx].path, scale, frac, '#E25D3B', 15);
      }
      return;
    }

    // Single current stroke demo animation
    if (singleStrokeAnim !== null && currentStrokeIdx < item.strokes.length) {
      drawPartialPolyline(ctx, item.strokes[currentStrokeIdx].path, scale, singleStrokeAnim, '#E25D3B', 15);
      return;
    }

    // Current stroke guide
    if (currentStrokeIdx < item.strokes.length) {
      const st = item.strokes[currentStrokeIdx];
      drawPolyline(ctx, st.path, scale, 'rgba(226, 93, 59, 0.45)', 10, true);
      const [sx, sy] = st.path[0];
      ctx.beginPath();
      ctx.arc(sx * scale, sy * scale, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#E25D3B';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(currentStrokeIdx + 1), sx * scale, sy * scale + 0.5);
    }

    // User live stroke ink
    if (currentPath.length > 1) {
      ctx.save();
      ctx.strokeStyle = '#E25D3B';
      ctx.lineWidth = 13;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(currentPath[0][0], currentPath[0][1]);
      for (let i = 1; i < currentPath.length; i += 1) {
        ctx.lineTo(currentPath[i][0], currentPath[i][1]);
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  function evaluateDrawnStroke(pts) {
    const item = HANZI_LIST[currentIdx];
    if (currentStrokeIdx >= item.strokes.length || pts.length < 2) return;
    const scale = 280 / 100;
    const target = item.strokes[currentStrokeIdx].path;
    const tStart = [target[0][0] * scale, target[0][1] * scale];
    const tEnd = [target[target.length - 1][0] * scale, target[target.length - 1][1] * scale];

    const uStart = pts[0];
    const uEnd = pts[pts.length - 1];
    const targetLen = dist(tStart, tEnd);
    const minMove = Math.min(18, Math.max(8, targetLen * 0.35));

    const startOk = dist(uStart, tStart) <= 72;
    const endOk = dist(uEnd, tEnd) <= 82;
    const movedEnough = dist(uStart, uEnd) >= minMove;

    const statusEl = container.querySelector('#stroke-status');
    if (startOk && endOk && movedEnough) {
      currentStrokeIdx += 1;
      playChime('success');
      if (currentStrokeIdx >= item.strokes.length) {
        if (!state.practicedChars.includes(item.char)) {
          state.practicedChars.push(item.char);
        }
        markModuleDone(state, 'chinese');
        onProgressChange?.();
        playChime('celebrate');
        speakText(`太棒啦！你把${item.char}字写得又稳又好看！`, 'zh-CN');
        render();
      } else {
        const nextName = item.strokes[currentStrokeIdx].name;
        if (statusEl) {
          statusEl.innerHTML = `✨ 真稳！下一笔 第 <strong>${currentStrokeIdx + 1} / ${item.strokes.length}</strong> 笔：<strong>${nextName}</strong>`;
        }
        drawBoard();
      }
    } else {
      playChime('gentle');
      const curName = item.strokes[currentStrokeIdx].name;
      if (statusEl) {
        statusEl.innerHTML = `💡 别急哦，从<strong>红色圆点 ${currentStrokeIdx + 1}</strong> 出发，顺着虚线画「${curName}」~`;
      }
      speakText(`从红色圆点开始，顺着虚线画${curName}哦`, 'zh-CN');
      drawBoard();
    }
  }

  function runStrokeDemo() {
    if (isAnimating) return;
    const item = HANZI_LIST[currentIdx];
    isAnimating = true;
    const total = item.strokes.length;
    const startTime = performance.now();
    const msPerStroke = 680;
    function tick(now) {
      const prog = (now - startTime) / msPerStroke;
      if (prog >= total) {
        isAnimating = false;
        drawBoard();
        return;
      }
      drawBoard(prog, null);
      animFrameId = requestAnimationFrame(tick);
    }
    speakText(`${item.char}，一共${total}笔`, 'zh-CN');
    animFrameId = requestAnimationFrame(tick);
  }

  function runSingleStrokeHint() {
    if (isAnimating) return;
    const item = HANZI_LIST[currentIdx];
    if (currentStrokeIdx >= item.strokes.length) return;
    isAnimating = true;
    const startTime = performance.now();
    const dur = 700;
    speakText(`这一笔是${item.strokes[currentStrokeIdx].name}`, 'zh-CN');
    function tick(now) {
      const frac = (now - startTime) / dur;
      if (frac >= 1) {
        isAnimating = false;
        drawBoard();
        return;
      }
      drawBoard(null, frac);
      animFrameId = requestAnimationFrame(tick);
    }
    animFrameId = requestAnimationFrame(tick);
  }

  function bindEvents() {
    container.querySelector('#btn-back-home-zh')?.addEventListener('click', () => {
      if (animFrameId) cancelAnimationFrame(animFrameId);
      onProgressChange?.('home');
    });

    container.querySelectorAll('[data-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (animFrameId) cancelAnimationFrame(animFrameId);
        isAnimating = false;
        activeGroup = btn.dataset.group;
        const firstInGroup = HANZI_LIST.findIndex((h) => h.group === activeGroup);
        if (firstInGroup >= 0) currentIdx = firstInGroup;
        currentStrokeIdx = 0;
        currentPath = [];
        playChime('tap');
        render();
      });
    });

    container.querySelectorAll('.char-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (animFrameId) cancelAnimationFrame(animFrameId);
        isAnimating = false;
        currentIdx = Number(btn.dataset.idx);
        currentStrokeIdx = 0;
        currentPath = [];
        playChime('tap');
        render();
      });
    });

    container.querySelector('#btn-speak-char')?.addEventListener('click', () => {
      const item = HANZI_LIST[currentIdx];
      playChime('tap');
      speakText(`${item.char}，${item.words.join('，')}。${item.meaning}`, 'zh-CN');
    });

    container.querySelector('#btn-demo-stroke')?.addEventListener('click', runStrokeDemo);
    container.querySelector('#btn-hint-one')?.addEventListener('click', runSingleStrokeHint);

    container.querySelector('#btn-reset-char')?.addEventListener('click', () => {
      currentStrokeIdx = 0;
      currentPath = [];
      render();
    });

    container.querySelector('#btn-next-char')?.addEventListener('click', () => {
      const groupChars = getGroupChars();
      const pos = groupChars.findIndex((h) => h.globalIdx === currentIdx);
      const next = groupChars[(pos + 1) % groupChars.length];
      currentIdx = next ? next.globalIdx : (currentIdx + 1) % HANZI_LIST.length;
      currentStrokeIdx = 0;
      currentPath = [];
      playChime('tap');
      render();
    });

    const canvas = container.querySelector('#hanzi-canvas');
    if (canvas) {
      const getPos = (e) => {
        const rect = canvas.getBoundingClientRect();
        return [
          ((e.clientX - rect.left) / rect.width) * 280,
          ((e.clientY - rect.top) / rect.height) * 280,
        ];
      };
      canvas.addEventListener('pointerdown', (e) => {
        if (isAnimating) return;
        e.preventDefault();
        canvas.setPointerCapture(e.pointerId);
        isDrawing = true;
        currentPath = [getPos(e)];
        drawBoard();
      });
      canvas.addEventListener('pointermove', (e) => {
        if (!isDrawing) return;
        e.preventDefault();
        currentPath.push(getPos(e));
        drawBoard();
      });
      const finish = (e) => {
        if (!isDrawing) return;
        isDrawing = false;
        const pts = currentPath.slice();
        currentPath = [];
        evaluateDrawnStroke(pts);
        try {
          canvas.releasePointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      };
      canvas.addEventListener('pointerup', finish);
      canvas.addEventListener('pointercancel', finish);
    }

    container.querySelector('#btn-gen-story')?.addEventListener('click', async () => {
      const btn = container.querySelector('#btn-gen-story');
      const box = container.querySelector('#story-result-box');
      const sourceTag = container.querySelector('#story-source-tag');
      const readBtn = container.querySelector('#btn-read-story');
      if (!btn || !box) return;

      btn.disabled = true;
      btn.textContent = '✨ 小芽正在编专属绘本故事...';
      box.classList.remove('empty');
      box.innerHTML = '<p class="loading-dots">小芽挥动魔法笔，正在把今天的生字唤醒...</p>';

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
      btn.textContent = '🪄 再变一个新故事！';
      playChime('celebrate');
    });

    container.querySelector('#btn-read-story')?.addEventListener('click', () => {
      if (state.latestStory) {
        speakText(state.latestStory.replace(/[【】🌱✨]/g, ''), 'zh-CN', 0.92);
      }
    });
  }

  render();
}
