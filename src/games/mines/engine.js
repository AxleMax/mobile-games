import { base } from '../../core/engine.js';
import { shuffle } from '../../core/utils.js';
import { round, text } from '../../core/draw.js';

function neighbors(index, size) { const x = index % size, y = Math.floor(index / size), out = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && x + dx >= 0 && x + dx < size && y + dy >= 0 && y + dy < size) out.push((y + dy) * size + x + dx); return out; }
function makeMineBoard(size, count, first) { const safe = new Set([first, ...neighbors(first, size)]); const spots = shuffle(Array.from({ length: size * size }, (_, i) => i).filter(i => !safe.has(i))).slice(0, count); return Array.from({ length: size * size }, (_, i) => spots.includes(i) ? -1 : neighbors(i, size).filter(n => spots.includes(n)).length); }
export default function createEngine(host, level = 1) {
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

export { neighbors, makeMineBoard };
