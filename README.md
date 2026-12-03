# 放学别走 · 童年游戏厅

面向手机的原创 HTML5 小游戏集合，使用原生 JavaScript、Canvas 和 Vite，部署到 GitHub Pages。无需账号、服务端或数据库。

- 在线游玩：[axlemax.github.io/mobile-games](https://axlemax.github.io/mobile-games/)
- 仓库：[AxleMax/mobile-games](https://github.com/AxleMax/mobile-games)
- 部署：推送 `main` 后由 GitHub Actions 检查、构建并发布；PR 只检查，不部署。

## 本地开发

使用 Node.js 24 LTS（版本见 `.nvmrc`），最低 22.12。

```sh
npm ci
npm run dev
```

打开 `http://127.0.0.1:4188/`。若需要手机在同一局域网访问，主动指定监听地址：

```sh
npm run dev -- --host 0.0.0.0
```

生产构建与本地验收：

```sh
npm run check
npm run preview
```

预览地址为 `http://127.0.0.1:4188/mobile-games/`。`preview` 仅供本地验收；GitHub Pages 直接托管构建后的静态文件。不再支持双击 HTML 文件运行 ES 模块。

## 工程结构

```text
index.html                    页面语义结构、图标与主入口
src/main.js                   界面、音效、动画、暂停、输入和会话战绩
src/core/                     游戏宿主约定、公共绘图、工具、路由和目录校验
src/games/catalog.js          已发布游戏的显式注册表
src/games/<id>/index.js       游戏说明、难度、控制方式和工厂函数
src/games/<id>/engine.js      独立游戏规则、状态与 Canvas 绘制
src/ui/artwork.js             原创大厅插画与游戏封面
src/data/research.js          游戏历史事实、场景说明与来源
src/styles/main.css           响应式样式
src/experimental/             保留的户外游戏原型，未注册、未发布
public/                       原样复制到 dist 的公开静态资源
scripts/create-pages.js       生成每个游戏的静态直达页、404 和站点地图
scripts/check-dist.js         检查部署路径、资源完整性与统计脚本
tests/                        规则、终局、接口和路径回归
site.config.js                站点地址、路径与公开统计标识
.github/workflows/pages.yml   CI 与 GitHub Pages 发布
```

依赖锁定在 `package-lock.json`，CI 使用 `npm ci`。`node_modules`、`dist`、本地环境变量和临时验证文件不入库。前端没有运行时框架依赖。

## 添加或更新小游戏

1. 在 `src/games/<id>/` 添加 `engine.js` 和 `index.js`，可参考现有模块。`id` 使用小写字母、数字和连字符；发布后保持稳定。
2. 在 `catalog.js` 导入并注册。大厅、历史列表、集章数量、游戏直达页和站点地图从注册表生成，不用手工维护数量。
3. 为玩法添加规则和终局测试；需要特殊封面时扩展 `src/ui/artwork.js`，未适配封面时显示通用标题封面。
4. 执行 `npm run check`，在手机浏览器验证触控与横竖屏，再提交、推送 `main`。

`index.js` 包含目录信息、三档难度说明、操作说明及 `createEngine(host, level)`。本项目拥有的游戏接口定义在 `src/core/engine.js`，不是第三方游戏插件通用标准。

引擎返回 `update(dt)`、`input(action)`、`pointer(x,y,phase)`、`draw()`、`dispose()`。`dt` 单位是毫秒，指针坐标已换算到 Canvas 内部坐标。暂停时公共层停止调用 `update`；引擎不自行安装全局事件或运行动画循环。结束时调用 `host.end({win,score,detail})`，清理资源放在 `dispose`。

控制配置支持方向键、按钮、切换和文字提示；指针模式支持点击、拖动、滑动。重复按键动作通过 `repeatInputs` 声明。新增操作种类应显式扩展公共控制层和测试，不能仅凭游戏名称推断接口兼容。

现有 `src/experimental/outdoor-games.js` 是原项目中尚未进入大厅的四个原型，迁移后继续保留，但不因初始化测试通过就作为正式游戏发布。

## 路由与 GitHub Pages

正式地址使用真实静态路径，例如：

```text
/mobile-games/
/mobile-games/games/snake/
/mobile-games/games/mines/
/mobile-games/memories/
/mobile-games/records/
```

构建会为这些路径生成独立 `index.html`，因此分享或刷新游戏地址无需服务器重写。站内导航使用 History API，游戏状态仍由单个页面管理；旧 `#snake`、`#blocks` 等链接会转换为对应路径。未知文件由 GitHub Pages 显示 `404.html`。

发布工作流使用 GitHub 官方 `configure-pages`、`upload-pages-artifact` 和 `deploy-pages`。构建任务只有源码读取权限；部署任务授予 `pages:write` 和 `id-token:write`，通过 `github-pages` 环境发布。

首次建站需在仓库 Settings → Pages 将 Source 设为 GitHub Actions。当前仓库在初始化部署时通过 GitHub API 完成该设置。之后推送主分支即可更新；手工重发可在 Actions 运行工作流。回退代码后推送会重新构建发布。

更换仓库路径时同步修改 `site.config.js` 的 `base` 和工作流的 `BASE_PATH`；换域名时同时更新 `origin` 和 Cloudflare 的主机配置。根域部署设置 `BASE_PATH=/`。本地开发默认根路径，生产预览保留真实子路径。

## Cloudflare 访问统计

使用 [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/get-started/) 手动插入官方 beacon，页面继续托管在 GitHub Pages，无需将 DNS 转到 Cloudflare。

`site.config.js` 复用现有 Skin Foundry 在线页面中 `axlemax.github.io` 的公开 beacon 标识。它是浏览器可见的站点标识，不是 Cloudflare API 密钥。只在生产构建中插入一次；开发服务器不加载统计。可用 `CF_WEB_ANALYTICS_TOKEN` 覆盖，设为空字符串可在构建时关闭。

在 Cloudflare 控制台 → Web Analytics → `axlemax.github.io` 查看，按 Path 筛选 `/mobile-games/` 或 `/mobile-games/games/<id>/`，与 `/skin-foundry/` 区分。同主机共享统计站点，不创建重复的主机配置。

真实路径和 History API 支持 Cloudflare 官方 SPA 访问测量，不手工伪造请求，也不使用未公开的自定义事件 API。统计提供访问、来源、设备、地区及性能等汇总信息；不上传分数、胜负或游戏操作。Web Analytics 不是逐条 IP 访问日志或精确在线人数。脚本拦截、网络和地区可用性会影响采集，数据不会即时出现。

后台统计可见性、主机下的过滤规则与报表数据需要登录 Cloudflare 验证；不能把脚本出现在页面中等同于报表已经入库。

## 当前游戏

| 游戏 | 手机操作 | 通关条件 | 失败条件 |
| --- | --- | --- | --- |
| 贪吃蛇 | 滑动 / 方向键 | 吃到 15 / 20 / 25 颗果子 | 撞墙或碰到身体 |
| 俄罗斯方块 | 移动、旋转、下落、直落 | 消除 6 / 10 / 15 行 | 堆顶无法生成 |
| 扫雷 | 点击、切换插旗 | 打开全部安全格 | 踩雷 |
| 打砖块 | 发球、拖动挡板 | 清空 35 块砖 | 用完 3 条生命 |
| 打地鼠 | 点击地鼠 | 30 秒内达到 120 / 180 / 250 分 | 超时未达目标 |
| 翻翻乐 | 点击翻牌 | 120 / 90 / 60 秒内找到 8 对 | 倒计时结束 |

所有游戏支持难度选择、结算、重玩、键盘辅助和可选音效。页面失焦或进入后台时暂停；游戏中通过页内操作离开或重开时先确认。浏览器后退会结束当前游戏，不记录未完成战绩。

## 数据与实现边界

- 分数、最高分、集章和战绩只在当前页面内存中保存，刷新或关闭后清空；不提供账户、云存档、全球排行榜、支付或广告。
- 音效、难度和分类偏好尝试写入 `localStorage`，读写失败也能正常游玩。
- 设备、卡片和画面由代码原创绘制；没有历史游戏截图、ROM、音频或商标素材。Google Fonts 是可选增强，失败时回退系统字体。
- 方块采用基础旋转与偏移避让，不宣称完整现代竞技规则；扫雷首击及邻格安全，不保证全盘无猜解。
- 计时按前台实际时间推进，暂停不计时；实时运动单帧最多推进 50ms。
- 自动检查覆盖 15 个测试组以及部署资源和路径。Canvas 桩测试不能替代 iOS Safari、Android Chrome 真机对触摸、音频和视口的验收，也不代表屏幕阅读器认证。

部署依据：[GitHub Pages 官方工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)、[Vite 静态部署](https://vite.dev/guide/static-deploy.html#github-pages)、[Cloudflare SPA 测量](https://developers.cloudflare.com/web-analytics/get-started/web-analytics-spa/)。
