import { base } from '../../core/engine.js';
import { shuffle } from '../../core/utils.js';
import { round, text } from '../../core/draw.js';

const SHAPES = [ [[1,1,1,1]], [[1,1],[1,1]], [[0,1,0],[1,1,1]], [[0,1,1],[1,1,0]], [[1,1,0],[0,1,1]], [[1,0,0],[1,1,1]], [[0,0,1],[1,1,1]] ];
const BLOCKS = ['#68c8d3','#eecb62','#ac91e8','#8ac49d','#eb8b84','#739deb','#eeaa69'];
function rotate(matrix) { return matrix[0].map((_, i) => matrix.map(row => row[i]).reverse()); }
function collision(board, shape, x, y) { return shape.some((row, dy) => row.some((v, dx) => v && (x + dx < 0 || x + dx >= board[0].length || y + dy >= board.length || (y + dy >= 0 && board[y + dy][x + dx])))); }
export default function createEngine(host, level = 1) {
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

export { rotate, collision };
