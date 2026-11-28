/* ============================================================
   Acct 的个人网站 · 交互脚本
   - 双主题切换（P5R ↔ 至上主义）+ 红幕过渡 + 音效
   - 滚动入场动画（IntersectionObserver）
   - 技能条填充
   - Konami code → ARG 入口
   ============================================================ */

// ---------- 音效（Web Audio 合成，无版权） ----------
let audioCtx = null;
function beep(freq = 880, dur = 0.06, type = "square", gain = 0.03) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.value = gain;
    o.connect(g).connect(audioCtx.destination);
    const t = audioCtx.currentTime;
    o.start(t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.stop(t + dur + 0.02);
  } catch (e) {}
}

// ---------- 主题切换 ----------
function applyTheme(theme) {
  document.body.dataset.theme = theme;
  localStorage.setItem("acct-theme", theme);
  const label = document.querySelector(".theme-toggle .label");
  if (label) label.textContent = theme === "p5r" ? "P5R" : "SUP";
}

function toggleTheme() {
  const cur = document.body.dataset.theme === "p5r" ? "suprematist" : "p5r";
  const curtain = document.getElementById("theme-curtain");
  beep(cur === "p5r" ? 620 : 440, 0.09, "triangle", 0.05);
  if (curtain) {
    curtain.classList.remove("play");
    void curtain.offsetWidth;
    curtain.classList.add("play");
  }
  setTimeout(() => {
    applyTheme(cur);
    // 切换后刷新滚动动画状态
    document.querySelectorAll(".reveal").forEach((el) => {
      if (el.dataset.revealed === "1") el.classList.add("in");
    });
  }, 280);
  setTimeout(() => beep(cur === "p5r" ? 980 : 660, 0.07, "square", 0.04), 520);
}

// ---------- 滚动入场 ----------
function initReveal() {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          entry.target.dataset.revealed = "1";
          // 技能条
          entry.target.querySelectorAll?.(".skill-bar i[data-w]").forEach((bar) => {
            bar.style.width = bar.dataset.w + "%";
          });
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
}

// ---------- 悬停音效 ----------
function initHoverSounds() {
  document.querySelectorAll("a, .project, .theme-toggle, .p-more").forEach((el) => {
    el.addEventListener("mouseenter", () => beep(1240, 0.025, "sine", 0.015));
  });
}

// ---------- Konami code → ARG ----------
const KONAMI = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
let konamiIdx = 0;
function initKonami() {
  document.addEventListener("keydown", (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === KONAMI[konamiIdx]) {
      konamiIdx++;
      if (konamiIdx === KONAMI.length) {
        konamiIdx = 0;
        beep(180, 0.3, "sawtooth", 0.05);
        setTimeout(() => (location.href = "news/index.html"), 350);
      }
    } else {
      konamiIdx = key === KONAMI[0] ? 1 : 0;
    }
  });
}

// ---------- 页脚 2003 彩蛋 ----------
function initSecret() {
  document.querySelectorAll("[data-archive-link]").forEach((el) => {
    el.addEventListener("click", () => {
      beep(220, 0.2, "sawtooth", 0.04);
      setTimeout(() => (location.href = "news/index.html"), 200);
    });
  });
}

// ---------- 进度条（顶部） ----------
function initProgress() {
  const bar = document.getElementById("scroll-progress");
  if (!bar) return;
  window.addEventListener("scroll", () => {
    const h = document.documentElement;
    const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    bar.style.transform = `scaleX(${p})`;
  }, { passive: true });
}

// ---------- 启动 ----------
document.addEventListener("DOMContentLoaded", () => {
  // 恢复主题
  applyTheme(localStorage.getItem("acct-theme") || "p5r");
  // 主题按钮
  const btn = document.querySelector(".theme-toggle");
  if (btn) btn.addEventListener("click", toggleTheme);
  initReveal();
  initHoverSounds();
  initKonami();
  initSecret();
  initProgress();
});
