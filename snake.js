/**
 * 贪吃蛇游戏核心逻辑
 * Snake Game — vanilla JavaScript, no dependencies
 */

(() => {
  // ── 常量 ───────────────────────────────────────────────
  const CANVAS_SIZE = 400;
  const GRID = 20;          // 格子数 (20×20)
  const CELL = CANVAS_SIZE / GRID; // 每格像素

  const COLOR = {
    bg:         '#1e293b',
    grid:       '#263548',
    snakeHead:  '#4ade80',
    snakeBody:  '#22c55e',
    snakeTail:  '#16a34a',
    food:       '#f87171',
    foodGlow:   '#ef444488',
    text:       '#e2e8f0',
    overlay:    'rgba(15,23,42,0.75)',
  };

  const SPEED_BASE = 150;     // ms / tick (关卡 1)
  const SPEED_STEP = 10;      // 每关加速 10ms
  const POINTS_PER_FOOD = 10;
  const LEVEL_UP_SCORE = 50;  // 每 50 分升一关
  const BEST_KEY = 'snake_best_score';

  // ── Polyfill: roundRect (兼容旧浏览器) ──────────────────
  if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      if (typeof r === 'number') r = { tl: r, tr: r, br: r, bl: r };
      this.beginPath();
      this.moveTo(x + r.tl, y);
      this.lineTo(x + w - r.tr, y);
      this.quadraticCurveTo(x + w, y, x + w, y + r.tr);
      this.lineTo(x + w, y + h - r.br);
      this.quadraticCurveTo(x + w, y + h, x + w - r.br, y + h);
      this.lineTo(x + r.bl, y + h);
      this.quadraticCurveTo(x, y + h, x, y + h - r.bl);
      this.lineTo(x, y + r.tl);
      this.quadraticCurveTo(x, y, x + r.tl, y);
      this.closePath();
      return this;
    };
  }

  // ── DOM ────────────────────────────────────────────────
  const canvas    = document.getElementById('gameCanvas');
  const ctx       = canvas.getContext('2d');
  const scoreEl   = document.getElementById('score');
  const bestEl    = document.getElementById('best');
  const levelEl   = document.getElementById('level');
  const startBtn  = document.getElementById('startBtn');
  const pauseBtn  = document.getElementById('pauseBtn');

  // ── 游戏状态 ───────────────────────────────────────────
  let snake, dir, nextDir, food, score, level, best, gameLoop, paused, running;

  // ── 持久化 ─────────────────────────────────────────────
  function saveBest() {
    try { localStorage.setItem(BEST_KEY, best); } catch (_) {}
  }
  function loadBest() {
    try {
      const v = parseInt(localStorage.getItem(BEST_KEY), 10);
      return Number.isFinite(v) && v > 0 ? v : 0;
    } catch (_) { return 0; }
  }

  // ── 初始化 ─────────────────────────────────────────────
  function init() {
    snake   = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    dir     = { x: 1, y: 0 };
    nextDir = { x: 1, y: 0 };
    score   = 0;
    level   = 1;
    paused  = false;
    placeFood();
    updateUI();
  }

  // ── 食物 ───────────────────────────────────────────────
  function placeFood() {
    const occupied = new Set(snake.map(s => `${s.x},${s.y}`));
    let pos;
    do {
      pos = { x: rand(GRID), y: rand(GRID) };
    } while (occupied.has(`${pos.x},${pos.y}`));
    food = pos;
  }

  function rand(n) {
    return Math.floor(Math.random() * n);
  }

  // ── 主循环 ─────────────────────────────────────────────
  function tick() {
    if (paused) return;

    dir = { ...nextDir };
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    // 碰墙
    if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID) {
      return gameOver();
    }
    // 撞身
    if (snake.some(s => s.x === head.x && s.y === head.y)) {
      return gameOver();
    }

    snake.unshift(head);

    // 吃食物
    if (head.x === food.x && head.y === food.y) {
      score += POINTS_PER_FOOD;
      level  = Math.floor(score / LEVEL_UP_SCORE) + 1;
      if (score > best) {
        best = score;
        saveBest();
      }
      placeFood();
      updateUI();
      restartLoop(); // 刷新速度
    } else {
      snake.pop();
    }

    draw();
  }

  function restartLoop() {
    clearInterval(gameLoop);
    const speed = Math.max(60, SPEED_BASE - (level - 1) * SPEED_STEP);
    gameLoop = setInterval(tick, speed);
  }

  // ── 绘制 ───────────────────────────────────────────────
  function draw() {
    // 背景
    ctx.fillStyle = COLOR.bg;
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // 网格
    ctx.strokeStyle = COLOR.grid;
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL, 0);
      ctx.lineTo(i * CELL, CANVAS_SIZE);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL);
      ctx.lineTo(CANVAS_SIZE, i * CELL);
      ctx.stroke();
    }

    // 食物（带发光）
    ctx.shadowColor = COLOR.foodGlow;
    ctx.shadowBlur  = 12;
    ctx.fillStyle   = COLOR.food;
    roundRect(food.x * CELL + 2, food.y * CELL + 2, CELL - 4, CELL - 4, 5);
    ctx.shadowBlur  = 0;

    // 蛇
    snake.forEach((seg, i) => {
      if (i === 0) {
        ctx.fillStyle = COLOR.snakeHead;
      } else if (i === snake.length - 1) {
        ctx.fillStyle = COLOR.snakeTail;
      } else {
        // 渐变: head → tail
        const t = i / (snake.length - 1);
        ctx.fillStyle = lerpColor('#22c55e', '#166534', t);
      }
      const r = i === 0 ? 6 : 4;
      roundRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2, r);
    });

    // 蛇眼
    drawEyes();
  }

  function drawEyes() {
    const h = snake[0];
    const ex = h.x * CELL + CELL / 2;
    const ey = h.y * CELL + CELL / 2;
    const r  = 3;
    const offset = 4;
    const [ox, oy] = dir.x !== 0
      ? [0, offset * dir.x]
      : [offset * dir.y, 0];

    [[ex - oy + dir.x * 3, ey - ox + dir.y * 3],
     [ex + oy + dir.x * 3, ey + ox + dir.y * 3]].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + dir.x, cy + dir.y, r / 2, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
    });
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }

  // ── 工具 ───────────────────────────────────────────────
  function lerpColor(a, b, t) {
    const parse = c => [
      parseInt(c.slice(1, 3), 16),
      parseInt(c.slice(3, 5), 16),
      parseInt(c.slice(5, 7), 16),
    ];
    const [ar, ag, ab] = parse(a);
    const [br, bg, bb] = parse(b);
    const r = Math.round(ar + (br - ar) * t);
    const g = Math.round(ag + (bg - ag) * t);
    const bv = Math.round(ab + (bb - ab) * t);
    return `rgb(${r},${g},${bv})`;
  }

  // ── Game Over ──────────────────────────────────────────
  function gameOver() {
    clearInterval(gameLoop);
    running = false;

    // 半透明遮罩
    ctx.fillStyle = COLOR.overlay;
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f87171';
    ctx.font      = 'bold 36px "Segoe UI", sans-serif';
    ctx.fillText('游戏结束', CANVAS_SIZE / 2, CANVAS_SIZE / 2 - 30);

    ctx.fillStyle = COLOR.text;
    ctx.font      = '20px "Segoe UI", sans-serif';
    ctx.fillText(`得分: ${score}`, CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 10);
    ctx.fillText(`最高分: ${best}`, CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 40);
    ctx.font      = '14px "Segoe UI", sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('点击【开始游戏】重新开始', CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 75);

    saveBest();
    bestEl.textContent = best;
    startBtn.textContent = '重新开始';
    startBtn.disabled = false;
    pauseBtn.disabled = true;
  }

  // ── UI 同步 ────────────────────────────────────────────
  function updateUI() {
    scoreEl.textContent = score;
    levelEl.textContent = level;
    if (best) bestEl.textContent = best;
  }

  // ── 键盘 ───────────────────────────────────────────────
  document.addEventListener('keydown', e => {
    const map = {
      ArrowUp:    { x: 0, y: -1 },
      ArrowDown:  { x: 0, y:  1 },
      ArrowLeft:  { x: -1, y: 0 },
      ArrowRight: { x:  1, y: 0 },
      w: { x: 0, y: -1 }, W: { x: 0, y: -1 },
      s: { x: 0, y:  1 }, S: { x: 0, y:  1 },
      a: { x: -1, y: 0 }, A: { x: -1, y: 0 },
      d: { x:  1, y: 0 }, D: { x:  1, y: 0 },
    };
    const newDir = map[e.key];
    if (newDir) {
      e.preventDefault();
      // 禁止 180° 反转
      if (newDir.x !== -dir.x || newDir.y !== -dir.y) {
        nextDir = newDir;
      }
    }
    if (e.key === ' ' && running) {
      e.preventDefault();
      togglePause();
    }
  });

  // ── 按钮 ───────────────────────────────────────────────
  startBtn.addEventListener('click', () => {
    best = loadBest();
    init();
    draw();
    running = true;
    paused  = false;
    startBtn.disabled  = true;
    pauseBtn.disabled  = false;
    pauseBtn.textContent = '暂停';
    restartLoop();
  });

  pauseBtn.addEventListener('click', togglePause);

  function togglePause() {
    if (!running) return;
    paused = !paused;
    pauseBtn.textContent = paused ? '继续' : '暂停';
    if (paused) {
      // 暂停遮罩
      ctx.fillStyle = COLOR.overlay;
      ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      ctx.textAlign  = 'center';
      ctx.fillStyle  = '#facc15';
      ctx.font       = 'bold 32px "Segoe UI", sans-serif';
      ctx.fillText('暂停中', CANVAS_SIZE / 2, CANVAS_SIZE / 2);
    }
  }

  // ── 触摸支持 ───────────────────────────────────────────
  let touchStart = null;
  canvas.addEventListener('touchstart', e => {
    touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });
  canvas.addEventListener('touchend', e => {
    if (!touchStart) return;
    const dx = e.changedTouches[0].clientX - touchStart.x;
    const dy = e.changedTouches[0].clientY - touchStart.y;
    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 20 && dir.x !== -1) nextDir = { x: 1, y: 0 };
      if (dx < -20 && dir.x !== 1) nextDir = { x: -1, y: 0 };
    } else {
      if (dy > 20 && dir.y !== -1) nextDir = { x: 0, y: 1 };
      if (dy < -20 && dir.y !== 1) nextDir = { x: 0, y: -1 };
    }
    touchStart = null;
  }, { passive: true });

  // ── 初始画面 ───────────────────────────────────────────
  (() => {
    best = loadBest();
    bestEl.textContent = best;
    scoreEl.textContent = 0;
    levelEl.textContent = 1;
    ctx.fillStyle = COLOR.bg;
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    ctx.textAlign  = 'center';
    ctx.fillStyle  = '#4ade80';
    ctx.font       = 'bold 40px "Segoe UI", sans-serif';
    ctx.fillText('🐍', CANVAS_SIZE / 2, CANVAS_SIZE / 2 - 30);
    ctx.fillStyle  = COLOR.text;
    ctx.font       = '20px "Segoe UI", sans-serif';
    ctx.fillText('点击【开始游戏】', CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 20);
  })();
})();
