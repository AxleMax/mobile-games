import createEngine from './engine.js';

export default {
  "id": "blocks",
  "name": "俄罗斯方块",
  "category": "handheld",
  "tag": "掌机必备",
  "scene": "等一根长条，等了好久",
  "description": "熟悉的方块，熟悉的纠结。\n这根长条，终于等到了。",
  "duration": "2–5 MIN",
  "input": "按键操作",
  "subtitle": "留一个长条的位置，是童年的默契",
  "symbol": "块",
  "rules": [
    "横向填满一整行，就会消除。完成目标消行数即通关。",
    "单次消除 1 / 2 / 3 / 4 行得 100 / 300 / 500 / 800 分。",
    "旋转调整方向；空心方块是落点。堆到顶部则结束。"
  ],
  "details": [
    "下落较慢，消除 6 行通关。",
    "标准速度，消除 10 行通关。",
    "下落更快，消除 15 行通关。"
  ],
  "touch": "左右移动 · 旋转调整 · 直落立即落地",
  "keyboard": "← → 移动 · ↑ 旋转 · ↓ 软降 · 空格直落",
  "pointer": "tap",
  "repeatInputs": [
    "left",
    "right",
    "down"
  ],
  "controls": {
    "kind": "buttons",
    "buttons": [
      {
        "key": "left",
        "label": "向左",
        "icon": "left",
        "accent": false
      },
      {
        "key": "rotate",
        "label": "旋转",
        "icon": "rotate",
        "accent": true
      },
      {
        "key": "right",
        "label": "向右",
        "icon": "right",
        "accent": false
      },
      {
        "key": "down",
        "label": "下落",
        "icon": "down",
        "accent": false
      },
      {
        "key": "drop",
        "label": "直落到底",
        "icon": null,
        "accent": true
      }
    ]
  },
  createEngine,
};
