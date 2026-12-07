import { base } from '../../core/engine.js';
import { clamp } from '../../core/utils.js';
import { round, text } from '../../core/draw.js';

export default function createEngine(host, level = 1) {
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
