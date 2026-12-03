import createEngine from './engine.js';

export default {
  "id": "mole",
  "name": "打地鼠",
  "category": "arcade",
  "tag": "商场一角",
  "scene": "最后一枚币，给这台",
  "description": "小锤子准备好了吗？\n把今天的不开心都敲走。",
  "duration": "30 SEC",
  "input": "点击地鼠",
  "subtitle": "反应要快，下手要准",
  "symbol": "敲",
  "rules": [
    "30 秒内点击冒头的地鼠，每只得 10 分。",
    "点到空洞扣 2 分，最低为 0 分；不要乱敲哦。",
    "达到本档目标分即通关，计时结束自动结算。"
  ],
  "details": [
    "地鼠停留较久，30 秒达到 120 分。",
    "标准出洞频率，30 秒达到 180 分。",
    "地鼠更快，30 秒达到 250 分。"
  ],
  "touch": "直接点冒出来的地鼠，小心别敲空",
  "keyboard": "数字 1–9 对应从左到右、从上到下的九个洞",
  "pointer": "tap",
  "controls": {
    "kind": "hint",
    "text": "打中 +10 分 · 敲空 −2 分"
  },
  createEngine,
};
