import { base } from '../../core/engine.js';
import { pick } from '../../core/utils.js';
import { round } from '../../core/draw.js';

export default function createEngine(host, level = 1) {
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
