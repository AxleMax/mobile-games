import { base } from '../../core/engine.js';
import { pick } from '../../core/utils.js';
import { round, text } from '../../core/draw.js';

export default function createEngine(host, level = 1) {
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
