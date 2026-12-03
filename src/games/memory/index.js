import createEngine from './engine.js';

export default {
  "id": "memory",
  "name": "翻翻乐",
  "category": "computer",
  "tag": "课间小游戏",
  "scene": "这张卡，刚刚在哪里？",
  "description": "翻开卡片，也翻开回忆。\n找到一对，就多一份快乐。",
  "duration": "1–2 MIN",
  "input": "点击翻牌",
  "subtitle": "磁带、弹珠，还有记忆里的纸飞机",
  "symbol": "翻",
  "rules": [
    "每次翻两张，图案相同就保留；不同则翻回。",
    "限时内找到全部 8 对童年小物即通关。",
    "每对 100 分；通关再奖励剩余时间与少翻牌的分数。"
  ],
  "details": [
    "120 秒，16 张卡片、8 对图案。",
    "90 秒，16 张卡片、8 对图案。",
    "60 秒，16 张卡片、8 对图案。"
  ],
  "touch": "点两张卡片找相同图案，翻错也别着急",
  "keyboard": "方向键选卡 · 空格 / Enter 翻牌 · P 暂停",
  "pointer": "tap",
  "controls": {
    "kind": "hint",
    "text": "每次翻两张，找回 8 对童年小物"
  },
  createEngine,
};
