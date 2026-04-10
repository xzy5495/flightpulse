# FlightPulse（航脉）

**AI 驱动的特价机票智能发现平台** —— 用更清晰的交互与可解释的「智能建议」，帮用户在噪声里抓住**真特价**，并把**签证/证件**纳入同一套决策视野。

---

## 要解决的核心痛点

| 痛点 | 航脉的应对思路 |
|------|----------------|
| **隐藏特价难发现** | Mock 数据引擎生成多维度航线样本，结合**历史均价、折扣率、性价比分（Value Score）**与列表排序，突出「更值得出手」的选项；详情内提供**近 30 天价格曲线（Recharts）**与**购买建议规则**（立即购买 / 观望等）。 |
| **签证政策与票价脱节** | **签证雷达（Visa Radar）**：用户配置护照/美签/申根/日签等证件后，系统按目的地机场（IATA）做**规则匹配**，卡片展示「对你免签」标签；搜索区支持**仅显示证件友好目的地**；规则集中在 `src/lib/visa-rules.ts`，便于后续接真实签证 API。 |

> 说明：当前数据与部分「AI 解读」为**前端 + Mock API 演示**，侧重展示**产品逻辑与工程化能力**；接入真实 GDS / 签证库后可复用同一套 UI 与状态结构。

---

## 技术亮点

| 领域 | 选型与说明 |
|------|------------|
| **框架** | **Next.js 14**（App Router）、**TypeScript**、服务端 Route Handlers（如 `/api/deals`）。 |
| **样式与组件** | **Tailwind CSS** + **Shadcn UI**（Radix 原语）：Dialog、Popover、Select、Switch、Calendar 等；主题色在 `globals.css` 中通过 CSS 变量统一（主色 `#0F172A`、强调 `#38BDF8`）。 |
| **数据与状态** | **TanStack React Query** 拉取特价列表；**React Context** 持久化「证件配置」与列表过滤开关（`localStorage`）。 |
| **动画与体验** | **Framer Motion**：列表 `AnimatePresence` 筛选过渡、卡片悬停；**nextjs-toploader** 路由顶栏进度；特价请求时的轻量「拉取感」进度条。 |
| **可视化** | **Recharts** 面积图 + 渐变，用于详情内价格走势示意。 |
| **提示** | **Sonner** Toast：如详情内「降价提醒」订阅成功反馈。 |
| **工程细节** | `next.config.mjs` 中配置 **Unsplash / Kiwi 航司 Logo** 等远程图片域名；对 `@radix-ui/react-use-size` 的 **webpack alias** 避免部分环境下嵌套依赖 ENOENT。 |

---

## 功能展示（已实现）

- **Google Flights 风格首页 Hero**：全屏航拍背景 + **浮动搜索卡片**（出发/到达、**Shadcn Calendar** 日期区间、乘客、舱位）。
- **智能搜索与筛选**：快捷标签（周末、下月最低价、免签目的地等）；**证件友好目的地**开关与导航栏 **证件配置 Popover** 联动。
- **特价雷达列表**：卡片展示航司 Logo、城市、现价/历史均价、跌幅、剩余座位、性价比分；高于一定折扣显示「抄底价 / Bug价」类标签。
- **详情弹窗**：左侧航线与中转/天数区间、购买建议；右侧 **30 天价格图** + 规则生成的**解读文案**；**邮箱 + 订阅** 降价提醒（Toast 确认）。
- **其他页面**：`/deals` 特价列表、`/explore`、`/subscribe` 等骨架页面可继续扩展。

---

## 本地开发

### 环境要求

- Node.js **18.18+** 或 **20+**（与 Next.js 14 一致即可）
- npm **9+**（或 pnpm / yarn，下文以 npm 为例）

### 安装与启动

```bash
npm install
npm run dev
```

浏览器访问 **http://localhost:3000**。

### 可用脚本（`package.json`）

| 命令 | 说明 |
|------|------|
| `npm run dev` | 开发模式，默认端口 `3000` |
| `npm run build` | 生产构建 |
| `npm run start` | 启动生产服务（需先 `build`） |
| `npm run lint` | ESLint（Next 预设） |
| `npm run dev:host` | 开发模式并监听 **0.0.0.0**，便于**同一局域网**内其他设备用你电脑 IP 访问 |
| `npm run start:host` | 生产模式（需先 `build`）同上，适合内网演示 |

### 让别人能打开你的网站（三种常见方式）

1. **公网链接（推荐给面试官 / 朋友）**  
   把代码推到 GitHub，用 **Vercel** 一键部署（见下文「部署指南」）。部署完成后把 **`https://xxx.vercel.app`** 发对方即可，**无需对方安装 Node**。

2. **同一 Wi?Fi / 同一办公室（临时演示）**  
   在你电脑上执行：
   ```bash
   npm run dev:host
   ```
   在 Windows 用 `ipconfig`、在 Mac/Linux 用 `ifconfig` / `ip a` 查看本机 **局域网 IPv4**（如 `192.168.1.8`）。  
   让对方浏览器打开：**`http://192.168.1.8:3000`**（IP 换成你的；若防火墙拦截，需允许 Node/端口 3000）。

3. **对方不在同一网络（临时隧道）**  
   使用 [ngrok](https://ngrok.com/)、[Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/) 等，把本机 `3000` 端口映射成 **`https://xxx.ngrok.io`** 这类公网地址，把链接发出去即可（注意隧道有安全与流量限制，适合短期演示）。

> **交给对方源码自己跑**：对方需安装 Node，在项目根目录执行 `npm install` → `npm run dev`，再访问 `http://localhost:3000`。

### 环境变量（可选）

复制 `.env.example` 为 `.env`：

```bash
cp .env.example .env
```

| 变量 | 说明 |
|------|------|
| `NEXT_PUBLIC_APP_URL` | 站点公开访问地址，生产环境改为线上域名即可 |

---

## 部署指南

本项目为 **标准 Next.js 14 应用**，**推荐 Vercel**（同团队维护，零配置适配 App Router）。**Netlify** 也可部署，需使用其 Next.js 运行时。

### 方式一：Vercel（推荐）

1. 将代码推送到 **GitHub / GitLab / Bitbucket**。
2. 打开 [vercel.com](https://vercel.com) → **Add New Project** → 导入该仓库。
3. **Framework Preset** 选 **Next.js**；**Build Command** 默认 `next build`；**Output** 由 Vercel 自动处理。
4. **Install Command** 默认 `npm install` 即可。
5. （可选）在 **Environment Variables** 中添加 `NEXT_PUBLIC_APP_URL=https://你的域名.vercel.app`。
6. 点击 **Deploy**。完成后即可通过分配的 `*.vercel.app` 域名访问。

本地可先验证构建：

```bash
npm run build
npm run start
```

### 方式二：Netlify

1. 将代码推送到 Git 仓库。
2. 打开 [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import an existing project**。
3. 构建配置示例：
   - **Build command：** `npm run build`
   - **Publish directory：** 使用 Netlify 的 **Next.js** 插件时**不要**手动填 `out`（SSR 由运行时处理）；按 Netlify 向导选择 **Next.js** 即可。
4. 若使用 **Netlify Next.js 插件**，仓库根目录可添加 `netlify.toml`（Netlify 控制台也可生成），典型内容如下：

```toml
[build]
  command = "npm run build"
  publish = ".next"

[[plugins]]
  package = "@netlify/plugin-nextjs"
```

> 具体以 [Netlify Next.js 文档](https://docs.netlify.com/frameworks/next-js/overview/) 为准；不同年份 UI 可能略有差异，核心是启用 **官方 Next 插件** 而非纯静态导出（除非你将项目改为 `output: 'export'`）。

5. 在 Netlify **Site settings → Environment variables** 中同样可配置 `NEXT_PUBLIC_APP_URL`。

---

## 目录结构（摘要）

```
src/
  app/                 # App Router 页面与 API Route
  components/          # UI、搜索表单、卡片、图表、签证 Popover 等
  contexts/            # 证件偏好 Context
  hooks/               # 如 useDeals
  lib/                 # 筛选、Mock 引擎、签证规则、购买建议、价格序列等
  types/               # TypeScript 类型与签证选项
```

---

## 许可证与声明

- 签证相关规则为 **演示用映射**，**不构成**任何国家/地区的入境或签证法律意见；出行前请以官方使领馆及航司为准。
- 航司 Logo 等外链资源仅作 UI 展示，版权归各权利人所有。

---

**FlightPulse · 航脉** — 把「好价」和「能去」放在同一屏上。
