# 放学别走 · 童年游戏厅

手机浏览器里即开即玩的 HTML5 小游戏集合，包含贪吃蛇、俄罗斯方块、扫雷、打砖块、打地鼠和翻翻乐。支持触控、键盘、难度选择、暂停与重玩。

[开始游玩](https://axlemax.github.io/mobile-games/)

## 开发

使用 Node.js 24，执行：

```sh
npm ci
npm run dev
```

在浏览器中打开终端显示的地址。检查、构建和预览：

```sh
npm run check
npm run preview
```

项目使用原生 JavaScript、Canvas 和 Vite，构建产物位于 `dist/`。

## 目录

- `src/games/`：各游戏的规则、绘制与配置。
- `src/core/`：公共接口、工具与路由。
- `src/main.js`：界面、输入、暂停和战绩管理。
- `src/ui/`、`src/styles/`：插画与样式。
- `tests/`：规则与架构检查。
- `scripts/`：静态页面生成与产物检查。

## 添加游戏

1. 在 `src/games/<id>/` 添加 `engine.js` 和 `index.js`，参考现有游戏实现。
2. 在 `src/games/catalog.js` 注册游戏，并补充玩法说明和测试。
3. 执行 `npm run check`，在手机浏览器验证触控和横竖屏。

游戏工厂 `createEngine(host, level)` 返回 `update(dt)`、`input(action)`、`pointer(x, y, phase)`、`draw()` 和 `dispose()`。公共层负责动画与暂停，游戏模块负责规则和状态；具体约定见 `src/core/engine.js`。

## 发布

项目部署于 GitHub Pages。主分支更新后由 GitHub Actions 检查、构建并发布；拉取请求只执行检查。

站点配置位于 `site.config.js`。每款游戏都有可分享、可直接刷新的静态地址，也兼容旧的哈希链接。

## 数据说明

- 成绩与战绩保存在当前页面内存中，刷新或关闭后清空。
- 音效、难度和分类偏好保存在当前浏览器中。
- 网站使用 Cloudflare Web Analytics 进行汇总访问统计，不上传游戏成绩。
- 游戏代码与绘图为原创实现，不包含历史游戏的 ROM、截图或音频资源。
