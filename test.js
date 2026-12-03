'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const Games = require('./games.js');
let checks = 0;
function test(name, run) { run(); checks++; console.log(`PASS ${name}`); }
function host() {
  const state = { ends:[], score:0, meta:'' };
  const ctx = new Proxy({}, { get(target, key) { return target[key] || (() => {}); }, set(target, key, value) { target[key] = value; return true; } });
  return { canvas:{ width:0, height:0, getContext:() => ctx }, sound() {}, announce() {}, report(score,meta) { state.score=score;state.meta=meta; }, end(value) { state.ends.push(value); }, state };
}
function deterministic(fn) { const random = Math.random; Math.random = () => .25; try { fn(); } finally { Math.random = random; } }
test('Application scripts parse', () => { for (const file of ['app.js','research.js','server.js']) new vm.Script(fs.readFileSync(path.join(__dirname,file),'utf8'), { filename:file }); });
test('Rotation and collision boundaries', () => {
  assert.deepEqual(Games.helpers.rotate([[1,1,1,1]]), [[1],[1],[1],[1]]);
  const board=Array.from({length:4},()=>[0,0,0,0]);board[3][1]=1;
  assert.equal(Games.helpers.collision(board,[[1]],-1,0),true);
  assert.equal(Games.helpers.collision(board,[[1]],1,3),true);
  assert.equal(Games.helpers.collision(board,[[1]],2,3),false);
  assert.equal(Games.helpers.collision(board,[[1]],0,4),true);
});
test('Minesweeper first-click safety and exact mine counts', () => {
  for(const first of [0,8,40,72,80]) for(const count of [8,10,14]) {
    const b=Games.helpers.makeMineBoard(9,count,first);
    assert.equal(b.filter(n=>n===-1).length,count);
    for(const i of [first,...Games.helpers.neighbors(first,9)]) assert.notEqual(b[i],-1);
    for(let i=0;i<81;i++) if(b[i]!==-1) assert.equal(b[i],Games.helpers.neighbors(i,9).filter(n=>b[n]===-1).length);
  }
});
test('All six engines initialize, draw and accept controls at all three levels', () => {
  for(const id of ['snake','blocks','mines','breakout','mole','memory']) for(const level of [0,1,2]) {
    const h=host(),g=Games[id](h,level);g.draw();g.input('left');g.input('right');g.update(16);g.draw();g.dispose();assert.ok(h.canvas.width>0);assert.ok(Number.isFinite(g.points));
  }
});
test('Snake ignores reversal, then ends once on wall collision', () => {
  const h=host(),g=Games.snake(h,1);g.input('left');g.update(145);assert.equal(g.done,false);
  for(let i=0;i<20;i++)g.update(145);
  assert.equal(h.state.ends.length,1);assert.equal(h.state.ends[0].win,false);
});
test('Falling blocks top-out is a real terminal state', () => {
  deterministic(()=>{const h=host(),g=Games.blocks(h,1);for(let i=0;i<100&&!g.done;i++)g.input('drop');assert.equal(g.done,true);assert.equal(h.state.ends.length,1);assert.equal(h.state.ends[0].win,false);});
});
test('Minesweeper can win by revealing all safe cells', () => {
  deterministic(()=>{const h=host(),g=Games.mines(h,1),board=Games.helpers.makeMineBoard(9,10,40);g.pointer(180,180,'down');for(let i=0;i<81;i++)if(board[i]!==-1)g.pointer(i%9*40+20,Math.floor(i/9)*40+20,'down');assert.equal(h.state.ends.length,1);assert.equal(h.state.ends[0].win,true);assert.equal(h.state.ends[0].score,1010);});
});
test('Minesweeper loss and flag protection', () => {
  deterministic(()=>{const h=host(),g=Games.mines(h,1),board=Games.helpers.makeMineBoard(9,10,40);g.pointer(180,180,'down');const bomb=board.indexOf(-1),x=bomb%9*40+20,y=Math.floor(bomb/9)*40+20;g.input('flag');g.pointer(x,y,'down');g.input('flag');g.pointer(x,y,'down');assert.equal(g.done,false);g.input('flag');g.pointer(x,y,'down');g.input('flag');g.pointer(x,y,'down');assert.equal(h.state.ends[0].win,false);});
});
test('Breakout ball runs and three misses terminate the game', () => {
  deterministic(()=>{const h=host(),g=Games.breakout(h,1);for(let i=0;i<20;i++)g.input('left');for(let i=0;i<20000&&!g.done;i++){g.input('launch');g.update(16);}assert.equal(g.done,true);assert.equal(h.state.ends.length,1);assert.equal(h.state.ends[0].win,false);});
});
test('Whack-a-mole timer ends and scoring cannot go negative', () => {
  const h=host(),g=Games.mole(h,1);for(let i=1;i<=9;i++)g.input(String(i));assert.ok(g.points>=0);for(let i=0;i<600;i++)g.update(50);assert.equal(g.done,true);assert.equal(h.state.ends.length,1);
});
test('Memory pairs can all be matched and score is finalized', () => {
  deterministic(()=>{const deck=Games.helpers.shuffle([0,1,2,3,4,5,6,7,0,1,2,3,4,5,6,7]),h=host(),g=Games.memory(h,1);for(let value=0;value<8;value++)deck.forEach((v,i)=>{if(v===value)g.pointer(i%4*90+45,Math.floor(i/4)*100+50,'down');});assert.equal(h.state.ends.length,1);assert.equal(h.state.ends[0].win,true);assert.equal(h.state.ends[0].score,1470);});
});
test('Memory mismatch lock and timeout', () => {
  deterministic(()=>{const deck=Games.helpers.shuffle([0,1,2,3,4,5,6,7,0,1,2,3,4,5,6,7]),h=host(),g=Games.memory(h,2);const a=0,b=deck.findIndex(v=>v!==deck[a]);g.pointer(45,50,'down');g.pointer(b%4*90+45,Math.floor(b/4)*100+50,'down');g.pointer(135,250,'down');assert.equal(g.points,0);g.update(850);g.update(60000);assert.equal(h.state.ends.length,1);assert.equal(h.state.ends[0].win,false);});
});
console.log(`\n${checks} checks passed. Canvas drawing uses a stub; real mobile/browser behavior still needs device acceptance testing.`);
