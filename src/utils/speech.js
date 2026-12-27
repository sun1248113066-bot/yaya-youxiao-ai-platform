// Instant Dual-Engine Speech System (China-optimized!)
// - English: Preloaded China-fast HD US pronunciation audio (<100ms, native teacher quality)
//            with instant fallback to local offline OS voice (never stalls on blocked Google TTS!)
// - Chinese: Local-first OS voice (Tingting / Xiaoxiao / Huihui) + Chrome cancel/GC bug fixes

let audioCtx = null;
let cachedVoices = [];
let activeUtterance = null;
let activeAudioEl = null;
let speakTimer = null;
let isMuted = false;

// In-memory cache of preloaded English Audio elements for 0ms tap playback
const enAudioCache = new Map();

function getAudioCtx() {
  if (!audioCtx && typeof window !== 'undefined') {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  return audioCtx;
}

function refreshVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  try {
    const list = window.speechSynthesis.getVoices();
    if (list && list.length) cachedVoices = list;
  } catch {
    // ignore
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
}

export function setMuted(muted) {
  isMuted = Boolean(muted);
  if (isMuted) stopSpeaking();
}

export function getMuted() {
  return isMuted;
}

function pickFastestVoice(lang) {
  const voices = cachedVoices.length ? cachedVoices : refreshVoices();
  if (!voices.length) return null;

  const isZh = lang.toLowerCase().startsWith('zh');
  const prefix = isZh ? 'zh' : 'en';
  const matching = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith(prefix));
  if (!matching.length) return null;

  const scoreVoice = (v) => {
    let score = 0;
    const name = (v.name || '').toLowerCase();
    const vLang = (v.lang || '').toLowerCase();

    if (v.localService) score += 100;
    if (name.includes('google')) score -= 60;

    if (isZh) {
      if (vLang === 'zh-cn' || vLang === 'zh_cn') score += 30;
      if (name.includes('tingting') || name.includes('ting-ting') || name.includes('xiaoxiao') || name.includes('yaoyao') || name.includes('huihui')) {
        score += 25;
      }
    } else {
      if (vLang === 'en-us' || vLang === 'en_us') score += 30;
      else if (vLang === 'en-gb' || vLang === 'en_gb') score += 20;
      if (name.includes('samantha') || name.includes('karen') || name.includes('zira') || name.includes('aria') || name.includes('jenny') || name.includes('alex') || name.includes('daniel')) {
        score += 25;
      }
    }
    return score;
  };

  matching.sort((a, b) => scoreVoice(b) - scoreVoice(a));
  return matching[0] || null;
}

// Preload short English phrases into memory so tapping a word plays in 0ms
export function preloadEnglishAudio(texts = []) {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return;
  texts.forEach((raw) => {
    const clean = String(raw || '').trim();
    if (!clean || clean.length > 90 || enAudioCache.has(clean)) return;
    try {
      const url = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(clean)}&type=2`;
      const audio = new Audio();
      audio.preload = 'auto';
      audio.src = url;
      enAudioCache.set(clean, audio);
    } catch {
      // ignore
    }
  });
}

export function getVoiceEngineStatus() {
  const en = pickFastestVoice('en-US');
  return {
    enName: en?.localService ? `美式真人音频 + ${en.name} (双引擎秒播)` : '美式真人极速音频 (国内直连秒播)',
    enLocal: true,
  };
}

export function playChime(type = 'success') {
  if (isMuted) return;
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    const notes =
      type === 'celebrate'
        ? [523.25, 659.25, 783.99, 1046.5]
        : type === 'gentle'
        ? [392.0, 349.23]
        : type === 'tap'
        ? [620.0]
        : [523.25, 659.25];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t0 = ctx.currentTime + i * 0.08;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.exponentialRampToValueAtTime(type === 'tap' ? 0.07 : 0.13, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + (type === 'tap' ? 0.12 : 0.26));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.28);
    });
  } catch {
    // Ignore audio context errors
  }
}

function speakViaSynthesis(text, lang, rate, callbacks = {}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    callbacks.onEnd?.();
    return false;
  }
  try {
    const synth = window.speechSynthesis;
    if (speakTimer) {
      clearTimeout(speakTimer);
      speakTimer = null;
    }
    const needsCancel = synth.speaking || synth.pending;
    if (needsCancel) synth.cancel();

    const doSpeak = () => {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang;
      utter.rate = rate;
      utter.pitch = lang.startsWith('zh') ? 1.05 : 1.0;

      const voice = pickFastestVoice(lang);
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang;
      }

      utter.onstart = () => callbacks.onStart?.();
      utter.onend = () => {
        if (activeUtterance === utter) activeUtterance = null;
        callbacks.onEnd?.();
      };
      utter.onerror = () => {
        if (activeUtterance === utter) activeUtterance = null;
        callbacks.onEnd?.();
      };

      activeUtterance = utter;
      if (synth.paused) synth.resume();
      synth.speak(utter);
    };

    if (needsCancel) {
      speakTimer = setTimeout(doSpeak, 30);
    } else {
      doSpeak();
    }
    return true;
  } catch {
    callbacks.onEnd?.();
    return false;
  }
}

export function speakText(text, lang = 'zh-CN', rate = 0.94, callbacks = {}) {
  if (isMuted || !text) return false;
  const clean = String(text).trim();
  if (!clean) return false;

  // Stop any currently playing HTML audio
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudioEl = null;
  }

  // For English words/short sentences: use China-fast HD American English audio (0-100ms, never stalls on Google TTS!)
  const isEn = lang.toLowerCase().startsWith('en');
  if (isEn && clean.length <= 100 && typeof Audio !== 'undefined') {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }

    try {
      let audio = enAudioCache.get(clean);
      if (!audio) {
        audio = new Audio(`https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(clean)}&type=2`);
        enAudioCache.set(clean, audio);
      }
      audio.currentTime = 0;
      audio.playbackRate = Math.min(1.25, Math.max(0.65, rate));
      activeAudioEl = audio;

      let settled = false;
      const fallbackToLocal = () => {
        if (settled) return;
        settled = true;
        if (activeAudioEl === audio) activeAudioEl = null;
        speakViaSynthesis(clean, lang, rate, callbacks);
      };

      // Safety watchdog: if network audio doesn't start within 1.2s, immediately fall back to local TTS
      const watchdog = setTimeout(() => {
        if (!settled && audio.readyState < 2) {
          try {
            audio.pause();
          } catch {
            // ignore
          }
          fallbackToLocal();
        }
      }, 1200);

      audio.onplaying = () => {
        clearTimeout(watchdog);
        callbacks.onStart?.();
      };
      audio.onended = () => {
        clearTimeout(watchdog);
        if (!settled) {
          settled = true;
          if (activeAudioEl === audio) activeAudioEl = null;
          callbacks.onEnd?.();
        }
      };
      audio.onerror = () => {
        clearTimeout(watchdog);
        fallbackToLocal();
      };

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          clearTimeout(watchdog);
          fallbackToLocal();
        });
      }
      return true;
    } catch {
      return speakViaSynthesis(clean, lang, rate, callbacks);
    }
  }

  return speakViaSynthesis(clean, lang, rate, callbacks);
}

export function stopSpeaking() {
  if (speakTimer) {
    clearTimeout(speakTimer);
    speakTimer = null;
  }
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudioEl = null;
  }
  activeUtterance = null;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function isSpeechRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function listenEnglish({ onResult, onError, onEnd }) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    onError?.('当前浏览器不支持麦克风识别，可直接点击下方绿色大按钮跟读通关！');
    return null;
  }
  try {
    stopSpeaking();
    const recognition = new SR();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;
    recognition.onresult = (event) => {
      const transcripts = [];
      for (let i = 0; i < event.results[0].length; i += 1) {
        transcripts.push(event.results[0][i].transcript);
      }
      onResult?.(transcripts[0] || '', transcripts);
    };
    recognition.onerror = (e) => {
      onError?.(
        e.error === 'not-allowed'
          ? '请允许麦克风权限，或点下方绿色按钮直接跟读哦~'
          : '没听清楚，再大声说一遍或直接点按钮确认~'
      );
    };
    recognition.onend = () => onEnd?.();
    recognition.start();
    return recognition;
  } catch {
    onError?.('麦克风启动失败，可直接点下方按钮大声跟读~');
    return null;
  }
}
