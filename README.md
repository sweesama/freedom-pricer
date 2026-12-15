# 自由标价器 · 财富自由与躺平计算器

一款基于真实统计公报基准与抗通胀复利模型的个人财务自由计算器。支持双向测算「实现财富自由需要多少本金」与「现有存款能躺平多少年」，并内置三套 3:4 平面级海报生成器与离线 PWA 能力。

- 正式域名：[https://ziyouce.com/](https://ziyouce.com/)（Cloudflare Pages 默认源站：`https://freedom-pricer.pages.dev/`）

## 核心特性

1. **全球 112 城生活基准（2025–2026）**
   - 覆盖中国大陆一二三四线及小县城、低成本旅居小城（大理、鹤岗、威海等），以及亚太/欧美旅居目的地，并支持自由跳过或自定义城市名称与金额。
2. **双核心计算引擎**
   - **目标本金测算**：按家庭口径（1人 / 2人合算）、居住方式（自有无贷 / 计划买房 / 长期租房含余生月数实算与理财折现）、子女教育（至 18 岁或 22 岁，含买房/彩礼/嫁妆备选）、医疗备用金，及「永续传承 / 预期寿命花光（Die With Zero）/ 自定义实际收益率」动态汇总。
   - **躺平跑道测算**：逐月复利模拟现有存款可支撑的真实年数、天数、抗通胀利息补贴及全球对比。
3. **三套 3:4 平面海报与移动端一键存图**
   - 内置「自由日报」「典藏集换卡」「留白朱印签」三套海报版式，支持按需显隐字段与 Canvas 原生高清导出（900×1200 PNG）。
   - 针对微信等内置浏览器及手机端提供长按 `<img>` 存图、系统原生分享与内置二维码直达。
4. **全栈静态 + 边缘统计与年度数据自动同步**
   - 接入 Cloudflare Web Analytics（零 Cookie 首屏无阻塞）。
   - 通过 Cloudflare Pages Functions（`functions/api/stats.js`）与 KV（`STATS_KV`）收集纯匿名分布与漏斗事件，当样本量充足后将动态融合全国真实同龄人分位数。
   - 配备 GitHub Actions（`.github/workflows/annual-data-refresh.yml`）定期抓取世界银行 CPI 更新 `data/benchmarks.json` 并触发构建发布。
   - 支持 Service Worker（`sw.js`）与 `manifest.webmanifest`，可安装为轻量 PWA 桌面应用。

## 目录结构

- `index.html`：主应用页面、SEO Meta 与结构化数据
- `css/styles.css`：纸感排印系统、响应式账本与抽屉/弹窗动画
- `js/data.js`：112 城基准、段位阈值、人物预设与权威报告索引
- `js/calculator.js`：核心财务计算与文案引擎
- `js/motion-ui.js` & `js/vendor/motion-kit.min.js`：自托管高帧率动效与数字滚动封装
- `js/qrcode.js`：纯前端二维码编码器
- `js/app.js`：交互状态、Canvas 海报导出、匿名统计与 PWA 注册
- `functions/api/stats.js`：Cloudflare Pages Function 匿名统计与分布接口
- `sw.js` & `manifest.webmanifest`：PWA 离线缓存清单
- `scripts/build.mjs`：清理并产出纯净 `dist/` 部署目录
- `scripts/update-macro-data.mjs`：世界银行宏观 CPI 数据同步脚本

## 本地开发与部署

```bash
# 1. 构建纯净静态包到 dist/
node scripts/build.mjs

# 2. 部署到 Cloudflare Pages（会自动打包 functions/ 与 wrangler.toml 中的 KV 绑定）
npx wrangler pages deploy dist --project-name freedom-pricer --branch main
```

### 年度自动刷新 Secrets 配置

在 GitHub 仓库 `Settings -> Secrets and variables -> Actions` 中配置以下两项后，每年 3 月定时任务（或手动触发 `Annual Macro CPI & Benchmark Refresh`）即可自动提交数据更新并部署到 Cloudflare Pages：

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`
