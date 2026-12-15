# 自由标价器 · Cloudflare Pages 部署与域名绑定指南

当前已上线至 Cloudflare Pages：
- 正式主域名：`https://ziyouce.com`（Cloudflare Pages 默认托管源站：`https://freedom-pricer.pages.dev`）
- 构建输出目录：`dist/`（仅包含对外静态资源，自动隔离 `wrangler.toml` / `scripts/` / `deploy.ps1` / `DEPLOY.md`）

---

## 一、日常更新一键发布

改完代码后，在项目根目录 `f:\财富自由` 打开终端执行：

```powershell
.\deploy.ps1
```

脚本会自动执行：
1. `node --check` 校验四个核心 JS 文件语法
2. `node scripts/build.mjs` 清空并重建纯净 `dist/` 目录
3. `wrangler pages deploy dist --project-name=freedom-pricer --branch=main` 发布到生产环境

---

## 二、绑定你自己的正式域名（明天选好域名后，2 分钟搞定）

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) -> 左侧 **Workers & Pages** -> 点击 **`freedom-pricer`**
2. 进入 **Custom domains（自定义域）** -> 点击 **Set up a custom domain（设置自定义域）**
3. 输入你的域名（例如 `ziyou.example.com` 或根域名），按引导点击确认添加 DNS 解析与免费 SSL 证书（1~3 分钟生效）
4. 可选：绑定完正式域名后，替换以下文件中的默认 `https://freedom-pricer.pages.dev/` 为你的正式域名（以及在 [app.js](js/app.js) 第 15 行填上 `productionUrl`，保证即使有人从测试预览域名打开并保存海报，二维码也永远指向你的主域名）：
   - `index.html` 中的 `og:url`、`og:image`、`twitter:image`、`canonical` 与 JSON-LD `url`
   - `robots.txt` 与 `sitemap.xml` 中的域名
   - 执行一次 `.\deploy.ps1` 立即生效

---

## 三、免改代码开启访问统计（推荐）

在 Cloudflare Dashboard -> **`freedom-pricer`** -> **Metrics / Web Analytics** 页面直接点击 **Enable Web Analytics**：
- Cloudflare 会在边缘层自动注入轻量无 Cookie 统计脚本（无需改代码，也能在 [index.html](index.html) 底部预留槽位手动接入百度统计或 Umami）。

---

## 四、2027 / 2028 年统计数据自动更新机制

1. **CPI 与生活通胀基准（全自动）**：
   - 项目内置 [scripts/update-macro-data.mjs](scripts/update-macro-data.mjs)（对接世界银行官方公开 API `FP.CPI.TOTL.ZG`），本地随时可运行：
     ```powershell
     node scripts\update-macro-data.mjs
     .\deploy.ps1
     ```
   - [.github/workflows/annual-data-refresh.yml](.github/workflows/annual-data-refresh.yml) 已配置为每年 **3 月 15 日**（各地年度统计公报出齐后）自动拉取最新 CPI 并更新 `data/benchmarks.json`；如把仓库推到 GitHub 并在 Repo Settings 配置 `CLOUDFLARE_API_TOKEN` 与 `CLOUDFLARE_ACCOUNT_ID`，即可全程免人工自动刷新上线。
2. **各地套均房价与房租（建议每年抽检一次）**：
   - 房价、房租在不同城市冷暖分化较大且无统一免鉴权权威接口，建议每年春季花 10 分钟结合国家统计局 70 城房价指数抽查微调 [js/data.js](js/data.js) 中的热门城市参考值，并运行 `.\deploy.ps1` 发布。
