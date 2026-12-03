/* Original, dependency-free implementations. No third-party game assets. */
(function (root) {
  'use strict';
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function round(c, x, y, w, h, color, r = 5) { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
  function text(c, str, x, y, size = 14, color = '#243350', align = 'left') { c.fillStyle = color; c.font = `600 ${size}px "Noto Sans SC", sans-serif`; c.textAlign = align; c.fillText(str, x, y); }
  function base(host, w, h) {
    host.canvas.width = w; host.canvas.height = h;
    return { c: host.canvas.getContext('2d'), w, h, done: false, points: 0,
      report(meta) { host.report(this.points, meta); },
      finish(win, detail) { if (this.done) return; this.done = true; host.end({ win, score: this.points, detail }); },
      clear(color) { this.c.fillStyle = color; this.c.fillRect(0, 0, w, h); },
      update() {}, input() {}, pointer() {}, draw() {}, dispose() {} };
  }
  function snake(host, level = 1) {
    const g = base(host, 360, 360), n = 18, s = 20;
    const target = [15, 20, 25][level];
    let body = [{ x: 8, y: 9 }, { x: 7, y: 9 }, { x: 6, y: 9 }], dir = { x: 1, y: 0 }, queue = [], food, elapsed = 0, eaten = 0;
    function spawn() { const free = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!body.some(p => p.x === x && p.y === y)) free.push({ x, y }); food = pick(free); }
    spawn();
    g.input = function (key) {
      const d = { left: { x: -1, y: 0 }, right: { x: 1, y: 0 }, up: { x: 0, y: -1 }, down: { x: 0, y: 1 } }[key];
      const prev = queue.length ? queue[queue.length - 1] : dir;
      if (d && queue.length < 2 && (d.x !== prev.x || d.y !== prev.y) && !(d.x === -prev.x && d.y === -prev.y)) queue.push(d);
    };
    g.update = function (dt) {
      elapsed += dt;
      const speed = Math.max(70, [190, 145, 110][level] - eaten * 2);
      while (elapsed >= speed && !this.done) {
        elapsed -= speed; if (queue.length) dir = queue.shift();
        const p = { x: body[0].x + dir.x, y: body[0].y + dir.y };
        const eat = p.x === food.x && p.y === food.y;
        const occupied = eat ? body : body.slice(0, -1);
        if (p.x < 0 || p.y < 0 || p.x >= n || p.y >= n || occupied.some(v => v.x === p.x && v.y === p.y)) { this.finish(false, `吃到了 ${eaten} 颗果子。转弯不急，下一局再来。`); break; }
        body.unshift(p);
        if (eat) { eaten++; this.points += 10; host.sound('point'); if (eaten >= target) { this.finish(true, `${target} 颗果子收集完毕，你还是那个掌机高手！`); } else spawn(); } else body.pop();
        this.report(`果子 ${eaten} / ${target}`);
      }
    };
    g.draw = function () {
      this.clear('#bed09a'); const c = this.c;
      c.strokeStyle = '#b2c48d'; c.lineWidth = .6;
      for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, 360); c.moveTo(0, i * s); c.lineTo(360, i * s); c.stroke(); }
      body.forEach((p, i) => { round(c, p.x * s + 2, p.y * s + 2, 16, 16, i ? '#455f38' : '#283e28', 3); });
      const p = body[0]; c.fillStyle = '#dce8b3';
      if (dir.y) { c.fillRect(p.x * s + 5, p.y * s + (dir.y > 0 ? 12 : 5), 3, 3); c.fillRect(p.x * s + 12, p.y * s + (dir.y > 0 ? 12 : 5), 3, 3); }
      else { c.fillRect(p.x * s + (dir.x > 0 ? 12 : 5), p.y * s + 5, 3, 3); c.fillRect(p.x * s + (dir.x > 0 ? 12 : 5), p.y * s + 12, 3, 3); }
      if (food) { round(c, food.x * s + 4, food.y * s + 5, 13, 13, '#7c4034', 3); c.fillStyle = '#405837'; c.fillRect(food.x * s + 10, food.y * s + 1, 3, 5); }
    };
    g.report(`果子 0 / ${target}`); return g;
  }
  const SHAPES = [ [[1,1,1,1]], [[1,1],[1,1]], [[0,1,0],[1,1,1]], [[0,1,1],[1,1,0]], [[1,1,0],[0,1,1]], [[1,0,0],[1,1,1]], [[0,0,1],[1,1,1]] ];
  const BLOCKS = ['#68c8d3','#eecb62','#ac91e8','#8ac49d','#eb8b84','#739deb','#eeaa69'];
  function rotate(matrix) { return matrix[0].map((_, i) => matrix.map(row => row[i]).reverse()); }
  function collision(board, shape, x, y) { return shape.some((row, dy) => row.some((v, dx) => v && (x + dx < 0 || x + dx >= board[0].length || y + dy >= board.length || (y + dy >= 0 && board[y + dy][x + dx])))); }
  function blocks(host, level = 1) {
    const g = base(host, 312, 432), board = Array.from({ length: 18 }, () => Array(10).fill(0)), target = [6, 10, 15][level];
    let bag = [], next, piece, lines = 0, timer = 0;
    function nextType() { if (!bag.length) bag = shuffle([0,1,2,3,4,5,6]); return bag.pop(); }
    function spawn() { const type = next; next = nextType(); piece = { type, shape: SHAPES[type].map(r => [...r]), x: 3, y: 0 }; if (collision(board, piece.shape, piece.x, piece.y)) g.finish(false, `消除了 ${lines} 行。留一点空位给长条，下次一定。`); }
    next = nextType(); spawn();
    function lock() {
      piece.shape.forEach((r, dy) => r.forEach((v, dx) => { if (v) board[piece.y + dy][piece.x + dx] = piece.type + 1; }));
      let count = 0;
      for (let y = board.length - 1; y >= 0; y--) if (board[y].every(Boolean)) { board.splice(y, 1); board.unshift(Array(10).fill(0)); count++; y++; }
      if (count) { lines += count; g.points += [0, 100, 300, 500, 800][count]; host.sound('point'); } else host.sound('tap');
      g.report(`消行 ${lines} / ${target}`);
      if (lines >= target) g.finish(true, `一共消除 ${lines} 行，今天的方块安排得明明白白。`); else spawn();
    }
    function down() { if (!collision(board, piece.shape, piece.x, piece.y + 1)) { piece.y++; return true; } lock(); return false; }
    g.input = function (key) {
      if (this.done) return;
      if (key === 'left' || key === 'right') { const x = piece.x + (key === 'left' ? -1 : 1); if (!collision(board, piece.shape, x, piece.y)) piece.x = x; }
      if (key === 'up' || key === 'rotate') { const r = rotate(piece.shape); for (const offset of [0, -1, 1, -2, 2]) if (!collision(board, r, piece.x + offset, piece.y)) { piece.shape = r; piece.x += offset; host.sound('tap'); break; } }
      if (key === 'down') { if (down()) this.points++; timer = 0; }
      if (key === 'drop' || key === 'select') { while (!collision(board, piece.shape, piece.x, piece.y + 1)) { piece.y++; this.points += 2; } lock(); timer = 0; }
      this.report(`消行 ${lines} / ${target}`);
    };
    g.update = function (dt) { timer += dt; const speed = Math.max(130, [800, 570, 390][level] - lines * 15); if (timer >= speed) { timer = 0; down(); } };
    function cell(x, y, color, ghost = false) { if (ghost) { g.c.strokeStyle = color; g.c.lineWidth = 1.5; g.c.strokeRect(x * 24 + 3, y * 24 + 3, 18, 18); } else { round(g.c, x * 24 + 1, y * 24 + 1, 22, 22, color, 2); g.c.fillStyle = '#ffffff44'; g.c.fillRect(x * 24 + 4, y * 24 + 4, 15, 3); } }
    g.draw = function () {
      this.clear('#243047'); const c = this.c;
      c.strokeStyle = '#ffffff0b'; c.lineWidth = 1;
      for (let x = 0; x <= 10; x++) { c.beginPath(); c.moveTo(x * 24, 0); c.lineTo(x * 24, 432); c.stroke(); }
      for (let y = 0; y <= 18; y++) { c.beginPath(); c.moveTo(0, y * 24); c.lineTo(240, y * 24); c.stroke(); }
      board.forEach((r, y) => r.forEach((v, x) => { if (v) cell(x, y, BLOCKS[v - 1]); }));
      let ghost = piece.y; while (!collision(board, piece.shape, piece.x, ghost + 1)) ghost++;
      piece.shape.forEach((r, dy) => r.forEach((v, dx) => { if (v) { cell(piece.x + dx, ghost + dy, '#a9b7d2', true); cell(piece.x + dx, piece.y + dy, BLOCKS[piece.type]); } }));
      round(c, 242, 0, 70, 432, '#303d56', 0); text(c, '下一个', 277, 28, 11, '#d1d9ec', 'center');
      SHAPES[next].forEach((r, y) => r.forEach((v, x) => { if (v) round(c, 249 + x * 13, 45 + y * 13, 12, 12, BLOCKS[next], 1); }));
      text(c, '目标', 277, 130, 11, '#a9b7d2', 'center'); text(c, `${target} 行`, 277, 152, 15, '#f7e7ac', 'center');
      text(c, '落点', 277, 210, 11, '#a9b7d2', 'center'); text(c, '空心提示', 277, 229, 10, '#a9b7d2', 'center');
    };
    g.report(`消行 0 / ${target}`); return g;
  }
  function neighbors(index, size) { const x = index % size, y = Math.floor(index / size), out = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && x + dx >= 0 && x + dx < size && y + dy >= 0 && y + dy < size) out.push((y + dy) * size + x + dx); return out; }
  function makeMineBoard(size, count, first) { const safe = new Set([first, ...neighbors(first, size)]); const spots = shuffle(Array.from({ length: size * size }, (_, i) => i).filter(i => !safe.has(i))).slice(0, count); return Array.from({ length: size * size }, (_, i) => spots.includes(i) ? -1 : neighbors(i, size).filter(n => spots.includes(n)).length); }
  function mines(host, level = 1) {
    const g = base(host, 360, 360), size = 9, count = [8, 10, 14][level], colors = ['','#3d5abd','#3d835b','#c35056','#7053a1','#a46035','#2c889a','#39465c','#74636c'];
    let board = null, open = new Set(), flags = new Set(), flagMode = false, cursor = 40, elapsed = 0, exploded = -1;
    function report() { g.report(`雷 ${count - flags.size} · ${Math.floor(elapsed / 1000)} 秒`); }
    function reveal(i) {
      if (g.done) return;
      if (flagMode) { if (open.has(i)) return; if (flags.has(i)) flags.delete(i); else if (flags.size < count) flags.add(i); host.sound('tap'); report(); return; }
      if (flags.has(i) || open.has(i)) return;
      if (!board) board = makeMineBoard(size, count, i);
      if (board[i] === -1) { exploded = i; g.finish(false, '踩到地雷啦。数字表示周围八格的地雷数量，插旗后再推理。'); return; }
      const stack = [i];
      while (stack.length) { const p = stack.pop(); if (open.has(p) || flags.has(p) || board[p] === -1) continue; open.add(p); if (!board[p]) neighbors(p, size).forEach(n => { if (!open.has(n)) stack.push(n); }); }
      g.points = open.size * 10; host.sound('tap'); report();
      if (open.size === size * size - count) { g.points += Math.max(0, 300 - Math.floor(elapsed / 1000)); report(); g.finish(true, '安全格全部打开！不需要碰运气的首击，后面全靠你的推理。'); }
    }
    g.input = function (key) {
      if (key === 'flag') { flagMode = !flagMode; host.announce(flagMode ? '插旗模式' : '挖开模式'); return flagMode; }
      if (key === 'left') cursor = Math.max(0, cursor - 1); if (key === 'right') cursor = Math.min(80, cursor + 1); if (key === 'up') cursor = Math.max(0, cursor - 9); if (key === 'down') cursor = Math.min(80, cursor + 9);
      if (key === 'select') reveal(cursor);
      else if (['up','down','left','right'].includes(key)) host.announce(`第 ${Math.floor(cursor / 9) + 1} 行，第 ${cursor % 9 + 1} 列，${flags.has(cursor) ? '旗帜' : open.has(cursor) ? `数字 ${board[cursor]}` : '未打开'}`);
    };
    g.pointer = function (x, y, type) { if (type !== 'down') return; const col = Math.floor(x / 40), row = Math.floor(y / 40); if (col < 0 || col >= 9 || row < 0 || row >= 9) return; cursor = row * 9 + col; reveal(cursor); };
    g.update = function (dt) { if (board) { const prev = Math.floor(elapsed / 1000); elapsed += dt; if (Math.floor(elapsed / 1000) !== prev) report(); } };
    g.draw = function () {
      this.clear('#c8d0da'); const c = this.c;
      for (let i = 0; i < 81; i++) {
        const x = (i % 9) * 40, y = Math.floor(i / 9) * 40, visible = open.has(i) || (this.done && board && board[i] === -1);
        round(c, x + 1, y + 1, 38, 38, i === exploded ? '#eca6a0' : visible ? '#e9edf0' : '#c3cad5', 2);
        if (!visible) { c.fillStyle = '#f6f8fb'; c.fillRect(x + 2, y + 2, 36, 3); c.fillRect(x + 2, y + 2, 3, 36); c.fillStyle = '#8c98ac'; c.fillRect(x + 35, y + 4, 3, 34); c.fillRect(x + 4, y + 35, 34, 3); }
        if (flags.has(i) && !visible) { c.fillStyle = '#4b566b'; c.fillRect(x + 18, y + 9, 3, 22); c.fillRect(x + 12, y + 30, 16, 3); c.fillStyle = '#bd5050'; c.beginPath(); c.moveTo(x + 19, y + 8); c.lineTo(x + 9, y + 18); c.lineTo(x + 19, y + 18); c.fill(); }
        if (visible && board[i] > 0) text(c, board[i], x + 20, y + 28, 23, colors[board[i]], 'center');
        if (visible && board[i] === -1) { c.fillStyle = '#374055'; c.beginPath(); c.arc(x + 20, y + 21, 9, 0, Math.PI * 2); c.fill(); c.fillRect(x + 18, y + 7, 3, 27); c.fillRect(x + 7, y + 19, 27, 3); }
        if (i === cursor) { c.strokeStyle = '#4059ba'; c.lineWidth = 2; c.strokeRect(x + 4, y + 4, 32, 32); }
      }
    };
    report(); return g;
  }
  function breakout(host, level = 1) {
    const g = base(host, 360, 420), speed = [230, 285, 340][level], paddleWidth = [90, 76, 64][level];
    let paddle = 180, ball = { x: 180, y: 360, vx: speed * .4, vy: -speed * .9165 }, waiting = true, lives = 3, hits = 0, accumulator = 0;
    const bricks = []; for (let row = 0; row < 5; row++) for (let col = 0; col < 7; col++) bricks.push({ x: 13 + col * 48, y: 38 + row * 24, active: true, color: ['#d88996','#e6a072','#e4c46e','#8ebca1','#879ed2'][row] });
    function reset() { ball.x = paddle; ball.y = 360; ball.vx = speed * (Math.random() > .5 ? .4 : -.4); ball.vy = -speed * .9165; waiting = true; }
    function move(x) { paddle = clamp(x, paddleWidth / 2 + 4, 356 - paddleWidth / 2); if (waiting) ball.x = paddle; }
    g.input = function (key) { if (key === 'left') move(paddle - 25); if (key === 'right') move(paddle + 25); if (key === 'select' || key === 'launch' || key === 'up') waiting = false; };
    g.pointer = function (x, y, type) { move(x); if (type === 'down') waiting = false; };
    function step(dt) {
      const prevX = ball.x, prevY = ball.y; ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      if (ball.x < 7) { ball.x = 7; ball.vx = Math.abs(ball.vx); } if (ball.x > 353) { ball.x = 353; ball.vx = -Math.abs(ball.vx); }
      if (ball.y < 7) { ball.y = 7; ball.vy = Math.abs(ball.vy); }
      if (ball.vy > 0 && prevY + 6 <= 384 && ball.y + 6 >= 384 && ball.x + 6 >= paddle - paddleWidth / 2 && ball.x - 6 <= paddle + paddleWidth / 2) { const offset = clamp((ball.x - paddle) / (paddleWidth / 2), -.92, .92); const angle = offset * 1.08; ball.vx = speed * Math.sin(angle); ball.vy = -speed * Math.cos(angle); ball.y = 377; host.sound('tap'); }
      for (const b of bricks) if (b.active && ball.x + 6 > b.x && ball.x - 6 < b.x + 44 && ball.y + 6 > b.y && ball.y - 6 < b.y + 18) {
        b.active = false; hits++; g.points += 10;
        if (prevX + 6 <= b.x || prevX - 6 >= b.x + 44) ball.vx *= -1; else ball.vy *= -1;
        host.sound('point'); g.report(`生命 ${lives} · 砖块 ${hits} / 35`);
        if (hits === 35) g.finish(true, '35 块砖全部清空！最后一块，也没有逃过你的弹球。'); break;
      }
      if (ball.y > 435) { lives--; g.report(`生命 ${lives} · 砖块 ${hits} / 35`); if (!lives) g.finish(false, `打掉 ${hits} 块砖。用挡板边缘接球，可以改变反弹方向。`); else reset(); }
    }
    g.update = function (dt) { if (waiting) return; accumulator += dt / 1000; while (accumulator >= 1 / 180 && !this.done && !waiting) { step(1 / 180); accumulator -= 1 / 180; } if (waiting) accumulator = 0; };
    g.draw = function () {
      this.clear('#243449'); const c = this.c;
      c.fillStyle = '#ffffff0b'; for (let y = 12; y < 420; y += 18) for (let x = 9; x < 360; x += 18) c.fillRect(x, y, 1, 1);
      bricks.forEach(b => { if (b.active) { round(c, b.x, b.y, 44, 18, b.color, 3); round(c, b.x + 3, b.y + 2, 38, 3, '#ffffff33', 1); } });
      round(c, paddle - paddleWidth / 2, 384, paddleWidth, 10, '#d5e6ee', 5);
      c.fillStyle = '#f4d77b'; c.beginPath(); c.arc(ball.x, ball.y, 6, 0, Math.PI * 2); c.fill();
      if (waiting && !this.done) { text(c, '点击球场发球', 180, 240, 18, '#e8eef5', 'center'); text(c, '左右拖动，接住小球', 180, 267, 12, '#aab8cd', 'center'); }
    };
    g.report('生命 3 · 砖块 0 / 35'); return g;
  }
  function mole(host, level = 1) {
    const g = base(host, 360, 360), duration = 30000, target = [120, 180, 250][level], interval = [900, 700, 520][level], active = new Map(), flashes = new Map();
    let elapsed = 0, timer = 0, hits = 0, lastSecond = 30;
    function spawn() { const free = Array.from({ length: 9 }, (_, i) => i).filter(i => !active.has(i)); if (free.length) active.set(pick(free), elapsed + interval * 1.35); }
    spawn();
    function hit(i) { if (g.done || i < 0 || i > 8) return; if (active.has(i)) { active.delete(i); hits++; g.points += 10; flashes.set(i, { until: elapsed + 330, text: '+10', color: '#315c46' }); host.sound('point'); } else { g.points = Math.max(0, g.points - 2); flashes.set(i, { until: elapsed + 330, text: '-2', color: '#aa4a46' }); host.sound('miss'); } g.report(`剩余 ${Math.max(0, Math.ceil((duration - elapsed) / 1000))} 秒 · 目标 ${target}`); }
    g.input = function (key) { if (/^[1-9]$/.test(key)) hit(Number(key) - 1); };
    g.pointer = function (x, y, type) { if (type !== 'down' || x < 0 || x >= 360 || y < 0 || y >= 360) return; hit(Math.floor(y / 120) * 3 + Math.floor(x / 120)); };
    g.update = function (dt) {
      elapsed += dt; timer += dt;
      for (const [i, expiry] of active) if (elapsed >= expiry) active.delete(i);
      for (const [i, f] of flashes) if (elapsed >= f.until) flashes.delete(i);
      if (timer >= interval) { timer %= interval; spawn(); }
      const second = Math.max(0, Math.ceil((duration - elapsed) / 1000)); if (second !== lastSecond) { lastSecond = second; this.report(`剩余 ${second} 秒 · 目标 ${target}`); }
      if (elapsed >= duration) this.finish(this.points >= target, `30 秒敲中了 ${hits} 只地鼠，${this.points >= target ? '反应力依然在线！' : `本档目标 ${target} 分，下次少敲空一点。`}`);
    };
    g.draw = function () {
      this.clear('#d9e5bb'); const c = this.c;
      for (let i = 0; i < 9; i++) {
        const x = (i % 3) * 120 + 60, y = Math.floor(i / 3) * 120 + 79;
        c.fillStyle = '#a3b787'; c.beginPath(); c.ellipse(x, y + 6, 44, 20, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#5c5147'; c.beginPath(); c.ellipse(x, y, 39, 17, 0, 0, Math.PI * 2); c.fill();
        if (active.has(i)) {
          round(c, x - 25, y - 46, 50, 51, '#af805d', 23);
          c.fillStyle = '#af805d'; [-22, 22].forEach(dx => { c.beginPath(); c.arc(x + dx, y - 31, 9, 0, Math.PI * 2); c.fill(); });
          round(c, x - 18, y - 24, 36, 25, '#e8c69d', 14);
          c.fillStyle = '#362e30'; c.fillRect(x - 12, y - 28, 4, 6); c.fillRect(x + 8, y - 28, 4, 6); round(c, x - 5, y - 18, 10, 7, '#654a40', 3);
          c.fillStyle = '#fff5dd'; c.fillRect(x - 5, y - 8, 4, 6); c.fillRect(x + 1, y - 8, 4, 6);
        }
        text(c, String(i + 1), x, y + 35, 10, '#62734d', 'center');
        const f = flashes.get(i); if (f) text(c, f.text, x, y - 46, 22, f.color, 'center');
      }
    };
    g.report(`剩余 30 秒 · 目标 ${target}`); return g;
  }
  const MEMORIES = [['♫','磁带'],['●','弹珠'],['✦','贴纸'],['◆','卡带'],['☂','跳皮筋'],['★','小红花'],['✿','万花筒'],['▲','纸飞机']];
  function memory(host, level = 1) {
    const g = base(host, 360, 400), cards = shuffle([0,1,2,3,4,5,6,7,0,1,2,3,4,5,6,7]), matched = new Set(), limit = [120, 90, 60][level];
    let flipped = [], mismatch = 0, elapsed = 0, turns = 0, cursor = 0, lastSecond = limit;
    function turn(i) {
      if (g.done || mismatch || matched.has(i) || flipped.includes(i)) return;
      flipped.push(i); host.sound('tap'); host.announce(`翻开${MEMORIES[cards[i]][1]}`);
      if (flipped.length === 2) {
        turns++; const [a, b] = flipped;
        if (cards[a] === cards[b]) { matched.add(a); matched.add(b); flipped = []; g.points += 100; host.sound('point'); if (matched.size === 16) { g.points += Math.max(0, limit - Math.floor(elapsed / 1000)) * 5; g.points += Math.max(0, 30 - turns) * 10; g.finish(true, `${turns} 次翻牌找回 8 对童年小物，记忆力满格！`); } }
        else mismatch = 850;
      }
      g.report(`配对 ${matched.size / 2} / 8 · ${Math.max(0, limit - Math.floor(elapsed / 1000))} 秒`);
    }
    g.input = function (key) { if (key === 'left') cursor = Math.max(0, cursor - 1); if (key === 'right') cursor = Math.min(15, cursor + 1); if (key === 'up') cursor = Math.max(0, cursor - 4); if (key === 'down') cursor = Math.min(15, cursor + 4); if (key === 'select') turn(cursor); else host.announce(`第 ${Math.floor(cursor / 4) + 1} 行，第 ${cursor % 4 + 1} 列${matched.has(cursor) ? '，已配对' : ''}`); };
    g.pointer = function (x, y, type) { if (type !== 'down' || x < 0 || x >= 360 || y < 0 || y >= 400) return; cursor = Math.floor(y / 100) * 4 + Math.floor(x / 90); turn(cursor); };
    g.update = function (dt) { elapsed += dt; if (mismatch) { mismatch = Math.max(0, mismatch - dt); if (!mismatch) flipped = []; } const second = Math.max(0, limit - Math.floor(elapsed / 1000)); if (second !== lastSecond) { lastSecond = second; this.report(`配对 ${matched.size / 2} / 8 · ${second} 秒`); } if (elapsed >= limit * 1000) this.finish(false, `找到了 ${matched.size / 2} 对。先记位置，再翻另一张，会更快哦。`); };
    g.draw = function () {
      this.clear('#eee7f1'); const c = this.c;
      cards.forEach((value, i) => {
        const x = i % 4 * 90 + 5, y = Math.floor(i / 4) * 100 + 5, visible = matched.has(i) || flipped.includes(i);
        round(c, x, y + 3, 80, 87, '#c5b8cc', 7); round(c, x, y, 80, 87, matched.has(i) ? '#d2e6d4' : visible ? '#fffaf2' : '#7987bf', 7);
        if (visible) { text(c, MEMORIES[value][0], x + 40, y + 47, 32, ['#b46165','#3e8271','#ba873c','#665baf'][value % 4], 'center'); text(c, MEMORIES[value][1], x + 40, y + 71, 12, '#46516a', 'center'); }
        else { c.strokeStyle = '#ffffff60'; c.lineWidth = 1; c.strokeRect(x + 8, y + 8, 64, 71); text(c, '?', x + 40, y + 57, 34, '#e1e5f3', 'center'); }
        if (i === cursor) { c.strokeStyle = '#354c9c'; c.lineWidth = 2; c.strokeRect(x + 2, y + 2, 76, 83); }
      });
    };
    g.report(`配对 0 / 8 · ${limit} 秒`); return g;
  }
  const api = { snake, blocks, mines, breakout, mole, memory, helpers: { clamp, shuffle, rotate, collision, neighbors, makeMineBoard }, draw: { round, text } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RetroGames = api;
})(typeof window !== 'undefined' ? window : globalThis);
