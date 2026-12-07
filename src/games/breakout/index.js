import createEngine from './engine.js';

export default {
  "id": "breakout",
  "name": "打砖块",
  "category": "arcade",
  "tag": "街机小高手",
  "scene": "就差最后一块，别掉！",
  "description": "一块挡板，一颗小球。\n接住的是快乐，也是心跳。",
  "duration": "2–5 MIN",
  "input": "拖动挡板",
  "subtitle": "最后一块砖，总是特别调皮",
  "symbol": "砖",
  "rules": [
    "移动挡板反弹小球，清空 35 块砖即通关。",
    "每块砖 10 分，共 3 条生命；漏接会损失一条。",
    "点球场发球。挡板边缘会改变反弹方向。"
  ],
  "details": [
    "较宽挡板，较慢球速，3 条生命。",
    "标准挡板与球速，3 条生命。",
    "较窄挡板，较快球速，3 条生命。"
  ],
  "touch": "点击球场发球 · 在球场内左右拖动挡板",
  "keyboard": "← → / A D 移动 · 空格发球 · P 暂停",
  "pointer": "drag",
  "repeatInputs": [
    "left",
    "right"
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
        "key": "launch",
        "label": "点击发球",
        "icon": "play",
        "accent": true
      },
      {
        "key": "right",
        "label": "向右",
        "icon": "right",
        "accent": false
      }
    ]
  },
  createEngine,
};
