import { base } from '../../core/engine.js';
import { shuffle } from '../../core/utils.js';
import { round, text } from '../../core/draw.js';

const MEMORIES = [['♫','磁带'],['●','弹珠'],['✦','贴纸'],['◆','卡带'],['☂','跳皮筋'],['★','小红花'],['✿','万花筒'],['▲','纸飞机']];
export default function createEngine(host, level = 1) {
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
