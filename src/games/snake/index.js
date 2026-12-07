import createEngine from './engine.js';

export default {
  "id": "snake",
  "name": "贪吃蛇",
  "category": "handheld",
  "tag": "按键掌机",
  "scene": "借来的手机，不舍得还",
  "description": "一颗一颗吃掉快乐。\n小心，别咬到自己的尾巴。",
  "duration": "1–3 MIN",
  "input": "方向键 / 滑动",
  "subtitle": "还记得那块绿色屏幕吗？",
  "symbol": "蛇",
  "rules": [
    "吃一颗果子得 10 分，达到本档数量即通关。",
    "碰到墙壁或自己的身体，本局结束。",
    "在屏幕上滑动或点方向键；不能直接掉头。"
  ],
  "details": [
    "慢速起步，收集 15 颗果子。",
    "经典速度，收集 20 颗果子。",
    "更快的节奏，收集 25 颗果子。"
  ],
  "touch": "滑动屏幕转向，也可以使用下方方向键",
  "keyboard": "方向键 / WASD 转向 · P 或 Esc 暂停",
  "pointer": "swipe",
  "controls": {
    "kind": "directions"
  },
  createEngine,
};
