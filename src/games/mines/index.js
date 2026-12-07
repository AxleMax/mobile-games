import createEngine from './engine.js';

export default {
  "id": "mines",
  "name": "扫雷",
  "category": "computer",
  "tag": "电脑课代表",
  "scene": "老师转身，就点开它",
  "description": "那个小小的笑脸背后，\n藏着一整个下午的推理。",
  "duration": "2–5 MIN",
  "input": "点击 / 插旗",
  "subtitle": "这一次，不靠乱点过关",
  "symbol": "雷",
  "rules": [
    "打开所有安全格即通关，不必把每颗雷都插旗。",
    "数字表示周围八格的地雷数。第一下及周围八格保证安全。",
    "切换「插旗模式」标记雷，再切回挖开。踩雷则结束。"
  ],
  "details": [
    "9 × 9 棋盘，8 颗雷；安全格每格 10 分。",
    "9 × 9 棋盘，10 颗雷；通关有用时奖励。",
    "9 × 9 棋盘，14 颗雷；需要更仔细地推理。"
  ],
  "touch": "点格子挖开 · 点「切换插旗」后标记地雷",
  "keyboard": "方向键选格 · 空格 / Enter 挖开 · F 切换插旗",
  "pointer": "tap",
  "controls": {
    "kind": "toggle",
    "key": "flag",
    "icon": "flag",
    "activeIcon": "touch",
    "label": "切换插旗",
    "activeLabel": "切换挖开",
    "hint": "当前：挖开格子",
    "activeHint": "当前：插旗模式"
  },
  createEngine,
};
