# CiteDuo · 学术论文关系网络探索器

**搜索论文、展开引用网络，查看两篇论文的关联有哪些证据。**

[![CI](https://github.com/benbenlijie/citeduo/actions/workflows/ci.yml/badge.svg)](https://github.com/benbenlijie/citeduo/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Bun](https://img.shields.io/badge/Bun-1.3%2B-black?logo=bun)](https://bun.sh)
[![React](https://img.shields.io/badge/React-18-61dafb?logo=react)](https://react.dev)

**[查两篇论文 →](https://citeduo.com/papers/?utm_campaign=citeduo_readme)** · [看双论文实测案例](https://citeduo.com/zh/guides/verified-two-paper-citation-cases?utm_campaign=citeduo_readme) · [自托管部署](https://citeduo.com/zh/docs/self-hosting-citeduo?utm_campaign=citeduo_readme) · [English](README.md) · [架构说明](ARCHITECTURE.md)

公开工作台设有每日访客和请求上限。自托管可以自行管理实例和服务端数据；在线查询仍受上游服务的访问规则和限流约束。

![聚类图例：悬停预览主题，点击固定](docs/images/graph-demo.gif)

自托管、本地优先：一个 Bun 进程和一个服务端 SQLite 数据库，无需 CiteDuo 账号。个人阅读数据留在浏览器中。

---

## 为什么还要再造一个论文探索器？

许多引文图谱工具从**单篇**论文的邻域开始，回答的是"这篇论文周围有什么"；但当你手上已经有两篇论文时，真正想问的是另一个问题：**"这两篇到底什么关系？"**

这个项目围绕第二个问题构建，并且强调数据归你自己。

| 能力 | CiteDuo |
| --- | --- |
| 邻域网络图 | 可交互的 2D 或 3D 引文图谱 |
| 双论文关联分析 | 路径排序与逐跳证据；找到时显示备选路径 |
| 自托管 | 单个 Bun 进程 + 服务端 SQLite |
| 应用内阅读与翻译 | arXiv 阅读器，可选双语对照 |
| AI 阅读助手 | 可选；有论文正文时可作为回答上下文 |
| 笔记、收藏、集合 | 保存在浏览器 `localStorage` |

## 两篇论文之间的关系

选择两篇论文后，CiteDuo 会尝试寻找路径；找到时会解释每一跳。先看[如何判断两篇论文是否相关](https://citeduo.com/zh/guides/how-to-check-if-two-papers-are-related?utm_campaign=citeduo_readme)，或了解[引用链、文献耦合与共被引的区别](https://citeduo.com/zh/guides/citation-path-vs-bibliographic-coupling-vs-co-citation?utm_campaign=citeduo_readme)。

![双论文关联分析](docs/images/two-paper-connection.png)

- **给证据，而不只是给图。** 如果一篇后来的论文同时引用这两篇，就是共被引，并不表示它们互相引用。
- **路径按证据强度排序**：直接引用（1.0）› 被引（0.95）› 文献耦合（0.8）› 相关作品（0.6）› 向量相似（0.45）。单跳结论直接按边类型命名，多跳则归类为共被引、文献耦合或引用链。
- **找到备选路径时一并展示**，便于比较不同路径的证据。
- **附带信号**：共同参考文献、共同引用者、向量相似度、共同领域、共同作者。
- **四层策略，由廉到贵**：先尽力抓取两个端点 → 走本地已存关系 → 有预算的实时雪球抓取 → 最后才用向量语义搭桥。仅本地模式跳过在线路径扩展，但仍可能尝试向上游查询两篇端点论文。

## 功能

### 探索

![引用网络图](docs/images/network-graph.png)

- **搜索**：聚合 Semantic Scholar 与 OpenAlex，按 DOI/arXiv 归一化去重；关键词历史保存在本地，聚焦时可直接复用。
- **交互式引用网络**：节点按 PageRank 编码；Louvain 社区按区分性标题词命名，图例标出每个主题的论文数（悬停可查看年份区间、主要领域与代表论文并高亮该簇，点击固定）；边类型可逐类显示/隐藏（悬停 1 秒可只看与根论文相连的该类型边和节点）；底部时间轴可拖动或播放以观察领域演进。
- **2D canvas / 3D** 两种受力图视图。
- **节点右键菜单**：以此为根重建网络、按标题再次搜索、展开该节点、加入对比、打开原文。
- **多源相关边**：引用与被引、S2 语义推荐、OpenAlex 相关作品（含 arXiv 标题兜底）、文献耦合、SPECTER2 向量 kNN——统一归一化，同一篇论文不会重复出现。
- **相关性过滤**：每篇论文的语义近邻有上限，弱耦合边会被过滤，引用侧抓取有界并在限流时重试，避免密集领域塌成一团毛球。
- **图缓存**：节点、边**以及布局坐标**都持久化，重开网络秒开，不必重跑仿真。

### 对比

两篇论文左右并排，各自一张引用网络图，共享过滤与编码；也可以一键把这"一对"直接交给关联分析。

![双论文并排对比](docs/images/compare.png)

### 阅读

- **应用内阅读** arXiv HTML 正文，带章节大纲；没有 HTML 版的论文回退到 abs/PDF。阅读器在新标签页打开；没有应用内历史可退时，“返回”会回到论文列表。
- **沉浸式双语翻译**：逐段对照、可折叠，支持任意 OpenAI 兼容 provider，也可完全在浏览器内用内置 Translator API 执行。
- **可选 AI 阅读助手**：由 [`opencode`](https://opencode.ai) 和已配置的模型服务驱动。正文可用时会作为上下文一并提供，也可显示检索工具（`paper_search` / `paper_section`）的活动。请用论文原文核验回答。
- **阅读队列与进度**：待读 / 在读 / 已读，阅读器记录滚动进度。
- **高亮与批注**：四种颜色，本地保存。

![阅读器与双语翻译](docs/images/reader-translation.png)

![AI 阅读助手](docs/images/ai-assistant.png)

### 保存与分享

- **笔记、收藏、集合、已保存的搜索、高亮和阅读进度**保存在当前浏览器的 `localStorage`，按站点来源（协议、域名、端口）隔离，不在服务端 SQLite 数据库中。更换站点来源或浏览器不会自动迁移这些数据。
- **图谱导出**：当前视图导出为 PNG，或导出为 JSON / BibTeX / CSV；也能把完整抓取网络导出为 JSON。这些文件不是浏览器个人阅读数据的备份。
- **可分享的深链**：当前论文、过滤条件、编码方式、视图模式、对比的那一篇都会写进地址栏；其中 `?from=<id>&to=<id>` 会在对方打开时自动重跑这次关联分析。只带 `?paper=<id>` 的裸链接会使用常规的 2 跳 / 100 节点图，而不会把缺失的元数据误判为老论文而缩小范围。
- **可选的访问口令**，或者公开 demo 的每日访客/请求预算：把服务放到公网时用来加一道门。

## 快速开始

装好 Docker 后即可启动，无需 CiteDuo 账号、上游 API Key 或大模型服务：

```bash
docker run -d --name citeduo -p 127.0.0.1:8787:8787 -v citeduo-data:/data ghcr.io/benbenlijie/citeduo:latest
# → http://127.0.0.1:8787
```

这条命令把 8787 端口发布到主机回环地址，服务端数据库 `/data/app.db` 保存在 `citeduo-data` 卷中。镜像默认设置 `PAPER_CONTENT_MODE=off`：服务端只提供摘要与 arXiv 链接，不提供全文。

仓库的 `docker compose up --build` 则会把 8787 发布到所有接口，并开启全文。仅本机使用时，请把 Compose 端口发布限制在回环地址；共享部署应关闭全文，除非所用许可允许再分发。存储、上游 Key 和 AI 配置见 [Docker 自托管指南](https://citeduo.com/zh/docs/self-hosting-citeduo?utm_campaign=citeduo_readme)。

### 从源码跑

需要 **[Bun](https://bun.sh) ≥ 1.3** 与 **pnpm 9**。

```bash
git clone https://github.com/benbenlijie/citeduo.git
cd citeduo
bash scripts/setup.sh      # 装两套依赖、创建 data/、从样例复制 server/.env
bun run build:web          # 构建前端
bun run server             # http://127.0.0.1:8787
```

服务无需上游 Key 即可启动。在线搜索和建图取决于 Semantic Scholar 与 OpenAlex 的可用性、访问规则及配额。按需在 `server/.env` 中设置 `SEMANTIC_SCHOLAR_API_KEY` 或 `OPENALEX_API_KEY`；有 Key 也仍受上游限流。

前端开发（`/api` 会代理到 8787，支持热更新）：

```bash
bun run server        # 终端 A
bun run dev:web       # 终端 B
```

## 架构

```mermaid
flowchart LR
  UI["浏览器<br/>React 18 · Vite · Tailwind<br/>react-force-graph"] -->|"/api/*"| S["Bun 服务<br/>Bun.serve"]
  S --> DB[("SQLite<br/>data/app.db")]
  S -->|"搜索 · 参考文献 · 被引"| S2["Semantic Scholar"]
  S -->|"搜索 · 相关作品"| OA["OpenAlex"]
  S -->|"向量"| SP["SPECTER2"]
  S -.->|"对话 · 翻译"| LLM["LLM provider<br/>（可选）"]
  S -.->|"agent 工具"| OC["opencode serve<br/>（可选）"]
```

Bun 进程托管前端和 JSON API，并用 SQLite 保存论文元数据、引文关系、图谱缓存等服务端数据。启用全文功能时也可缓存论文正文。在线功能可能发出外部请求；浏览器个人阅读数据与 SQLite 分开保存。

```
citeduo/
├── academic-paper-explorer/   # React 前端（src/、components/、graph/、store/）
├── server/                    # Bun 后端：路由、上游客户端、SQLite、图搜索
│   ├── pathfind.ts            # 纯路径搜索 + 排序 + 解释
│   └── connect.ts             # 四层关联搜索编排
├── scripts/                   # setup.sh、deploy.sh、opencode-local.ts
└── docs/images/               # 本 README 用到的截图
```

更长的说明见 [ARCHITECTURE.md](ARCHITECTURE.md)。

## 配置

从源码部署时，`setup.sh` 会把 `server/.env.example` 复制为 `server/.env`；Docker 则通过容器环境变量传入设置。应用可用默认配置启动，但不代表在线功能可离线使用，也不会自动启用 AI 阅读助手。

| 变量 | 默认 | 作用 |
| --- | --- | --- |
| `PORT` | `8787` | 服务端监听端口。 |
| `HOST` | 源码 `127.0.0.1`；镜像 `0.0.0.0` | 服务端监听地址。Docker 在主机上的暴露范围另外由端口映射决定。 |
| `ACCESS_TOKEN` | – | 设置后整个应用需要口令（`?token=…` 会种下 cookie）。公开 demo 留空。 |
| `ADMIN_TOKEN` | – | 看板和管理接口的独立口令；公开 demo 必填。 |
| `DEMO_PUBLIC` | `0` | `1` 开启公开 demo：要求 `ADMIN_TOKEN` 保护看板，并启用每日预算；不关闭应用功能。 |
| `DEMO_DAILY_VISITOR_LIMIT` | `0` | 公开 demo 每日访客上限；`0` = 不限。 |
| `DEMO_DAILY_REQUEST_LIMIT` | `0` | 公开 demo 每日页面/API 请求上限；`0` = 不限。 |
| `DEMO_ALERT_WEBHOOK` | – | 超限报警 webhook；不填写 journal。 |
| `DEMO_ALERT_EMAIL` | – | 超限报警邮件收件人；需同时配置 `SMTP_HOST` / `SMTP_USER` / `SMTP_PASS`。QQ 邮箱填授权码，不是登录密码。 |
| `ANALYTICS_ENABLED` | `1` | 设为 `0` 完全关闭第一方使用统计。 |
| `ICP_BEIAN_NUMBER` | – | 可选的 ICP 备案号；配置后在公共站点和工作台页脚显示，并链接到 `https://beian.miit.gov.cn/`。 |
| `RATE_LIMIT_PER_MIN` | `120` | 每 IP 每分钟 `/api/*` 请求数；`0` 关闭。 |
| `TRUST_PROXY` | 关闭 | 从 `X-Real-IP` / `X-Forwarded-For` 取客户端 IP——仅在你可控的反向代理之后开启。 |
| `SEMANTIC_SCHOLAR_API_KEY` | – | 不配置则共享 S2 匿名限流。 |
| `OPENALEX_API_KEY` | – | 在线查询 OpenAlex 时，按其访问要求配置。 |
| `S2_MIN_INTERVAL_MS` | `1000` | S2 调用最小间隔（有无 key 相同）。 |
| `OPENALEX_MIN_INTERVAL_MS` | `200` | OpenAlex 调用最小间隔。 |
| `CONNECT_MAX_EXPANSIONS` | `6` | 单次关联分析允许的实时 S2 批量抓取次数。 |
| `CONNECT_MAX_MS` | `25000` | 单次关联分析的墙钟预算。 |
| `CONNECT_LOCAL_ONLY` | 关闭 | `1` 跳过在线路径扩展，但仍可能尝试向上游查询端点。 |
| `CRAWL_CITE_FETCH_LIMIT` | `6` | 每轮爬取为多少篇论文单独补充引用侧（1 RPS 下每次约 1s，6 篇约 6s）。 |
| `PAPER_CONTENT_MODE` | 源码 `auto`；镜像 `off` | `auto` 在回环地址开启服务端全文，其他情况服务端只给摘要和 arXiv 链接；仓库 Compose 设为 `full`。 |
| `ARXIV_API_MIN_INTERVAL_MS` | `3000` | arXiv API 条款要求每 3 秒最多一个请求。 |
| `ARXIV_CONTENT_MIN_INTERVAL_MS` | `1000` | 抓取 arXiv 论文页的最小间隔；按 `robots.txt` 字面执行可设为 `15000`。 |
| `ARXIV_CONTENT_MAX_PER_HOUR` | `60` | 论文页抓取的每小时熔断上限。 |
| `ABSTRACT_MEMO_MAX` | `500` | `PAPER_CONTENT_MODE=off` 时内存中保留的 CC0 摘要条数上限；超出后淘汰最旧的一条。`0` 关闭该缓存；非数字回退为 500。 |

完整清单（含爬取、翻译等开关）见 [`server/.env.example`](server/.env.example)。

**公开 demo** —— 留空 `ACCESS_TOKEN`，设置 `ADMIN_TOKEN`（看板和管理接口仍要它），再设置 `DEMO_DAILY_VISITOR_LIMIT` / `DEMO_DAILY_REQUEST_LIMIT`。计数覆盖 HTML 导航和 API 请求，不含静态资源；超过任一条后当天后续页面/API 返回 `429`，本地时间次日 00:00 自动恢复。`DEMO_BLOCK_ON_LIMIT=0` 可改成只报警不拦截。报警默认写 journal；配置 `DEMO_ALERT_WEBHOOK` + `DEMO_ALERT_FORMAT=generic|slack|discord|feishu` 可推送 webhook，配置 `DEMO_ALERT_EMAIL` + SMTP 可发邮件。`POST /api/admin/demo-quota/test-email` 可测试发信。`GET /api/admin/demo-quota` 查看状态，`POST /api/admin/demo-quota/reset` 紧急放行。可选 AI 助手仍受独立口令保护。付费部署请在 provider 账号上设消费上限，并关注配额报警；如果想降低风险，再改成 `PAPER_CONTENT_MODE=off` + 浏览器翻译。

**阅读器与 arXiv 使用条款** —— 应用内阅读器可以显示论文全文，但 arXiv 条款只允许「为你个人使用或研究目的」存储和提供 e-print 内容（[tou.html](https://info.arxiv.org/help/api/tou.html)）。从源码运行时，`PAPER_CONTENT_MODE` 默认是 `auto`：仅回环实例为 `full`，其余为 `off`。`off` 时服务端不抓取或缓存全文；如果 arXiv 提供 HTML，阅读器仍可直接从 arXiv 加载。共享部署应保持 `off`，除非所用许可允许再分发。

**LLM / 翻译 provider**——按顺序降级；`kind: "browser"` 不需要 key，完全在访客浏览器里执行：

```env
LLM_PROVIDERS=[{"name":"local","kind":"openai","baseUrl":"https://<host>/v1","apiKey":"sk-...","model":"..."},{"name":"browser","kind":"browser"}]
```

**AI 助手**——默认只对带 AI 口令的访问开放，站点其余部分仍可公开；本地 spawn 需要主机装有 `opencode` 二进制，推荐用独立容器（见 `docker-compose.opencode.yml`）：

```env
AI_ACCESS_TOKEN=一段足够长的随机串  # 必需；未设置时回退 ACCESS_TOKEN，两者都没有则 AI 返回 503
# 首次打开 /ai-login（如 https://你的域名/ai-login）输入口令；表单通过 POST 请求体提交，不写入网址。
OPENCODE_ENABLED=1            # 设为 0 关闭 AI 助手
OPENCODE_BIN=opencode         # 本地 spawn、且不在 PATH 时用绝对路径
OPENCODE_PORT=4096
# 方案 B：连接独立容器；密码必须与容器里的 OPENCODE_SERVER_PASSWORD 一致
# OPENCODE_BASE_URL=http://127.0.0.1:4096
# OPENCODE_SERVER_PASSWORD=另一段足够长的随机串
AI_MAX_STEPS=8                # 单轮最大工具步数
PAPER_CONTENT_TTL_HOURS=168   # 论文正文缓存 TTL
INTERNAL_TOKEN=               # 内部检索接口的共享口令；缺省时每次启动随机
```

主镜像不包含 opencode。助手需要开启 `OPENCODE_ENABLED`，提供可用的本地或外部 opencode，在 `LLM_PROVIDERS` 中配置 `openai` 类型的模型（按模型服务要求提供凭据），并设置 `AI_ACCESS_TOKEN` 或作为回退的 `ACCESS_TOKEN`。连接外部 opencode 还需要双方一致的 `OPENCODE_SERVER_PASSWORD`。翻译独立于助手：配置 `browser` 类型的服务后，可在支持 Translator API 的浏览器中翻译，无需 opencode 或模型 API Key。带 token 的 API 调用也可用 `Authorization: Bearer <token>`。

## API

| 路由 | 作用 |
| --- | --- |
| `POST /api/search` | 跨数据源搜索论文。 |
| `POST /api/details` | 论文详情（作者、发表信息、引用数、摘要）。 |
| `POST /api/network` | 获取或构建引用网络。 |
| `POST /api/connect` | **两篇论文关联**：`{from_id, to_id, live?, max_hops?}` → 排序后的路径、逐跳解释、信号。 |
| `GET /api/neighbors/:id` | 本地已存的关系。 |
| `POST /api/lineage` | 引用脉络。 |
| `GET /api/reader/:arxivId` | 供阅读器使用的 arXiv HTML。 |
| `POST /api/translate` | 走已配置 provider 的批量翻译。 |
| `POST /api/ai/session` · `POST /api/ai/chat` · `GET /api/ai/stream` · `GET /api/ai/history` · `POST /api/ai/abort` | AI 助手会话、流式回答与工具活动。 |
| `GET /api/llm/status` | 当前可用的 LLM / 翻译 provider。 |
| `GET /api/jobs/:id` | 异步任务状态。 |
| `POST /api/analytics/pageview` | SPA 路由变化的第一方页面浏览统计。 |
| `POST /api/analytics/event` | 隐私安全的激活与转化事件。 |
| `GET /api/paper/session/:id/search?q=` · `GET /api/paper/session/:id/section/:idx` | 助手工具用的全文检索（`X-Internal-Token` 保护）。 |

## 开发

```bash
bun run test:server                        # 后端（296 项）
pnpm --dir academic-paper-explorer test    # 前端（478 项）
bun run typecheck:server
pnpm --dir academic-paper-explorer typecheck
pnpm --dir academic-paper-explorer lint
```

CI 在每次 push 与 PR 上跑的就是这些。提交信息约定与开发流程见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 部署

`bun run deploy` 会构建前端、把仓库同步到 `scripts/deploy.sh` 里配置的主机，然后重启服务并做健康检查。当前生产站使用 `VITE_BASE=/papers/`、`VITE_PUBLIC_ORIGIN=https://citeduo.com`；备案号通过服务器私有 `server/.env` 的 `ICP_BEIAN_NUMBER` 配置。指南覆盖 nginx + TLS 子路径部署、备案号、访问口令与 systemd——见 [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)。

> [公开工作台](https://citeduo.com/papers/?utm_campaign=citeduo_readme) 用于试用。实际可用功能取决于实例配置，请不要把它当作个人阅读数据的备份。

## 公共站点与 SEO/GEO

仓库同时包含服务端渲染的双语公共站点：

- 英文首页：[`/`](https://citeduo.com/)
- 中文首页：[`/zh/`](https://citeduo.com/zh/)
- Guides、Compare、Docs 聚合页和 18 个双语内容 URL
- canonical、hreflang、Open Graph/Twitter、WebSite、SoftwareApplication、Article、FAQPage、HowTo、AboutPage、DefinedTermSet、BreadcrumbList 结构化数据
- robots、sitemap index、中英文 sitemap、`llms.txt`、`llms-full.txt` 和真实 404
- 页面浏览、搜索、关联分析、论文发现和 GitHub Star/出站等隐私安全的第一方埋点
- `docs/seo-geo/geo-monitoring-prompts-and-baseline.md` 中的 40 条中英文 GEO 固定题集

正式站已于 2026-11-28 通过双语页面、28 个 sitemap URL、canonical/hreflang、`/papers/` 深链、移动端搜索和埋点冒烟检查。

## 路线图

- [ ] 把关联路径导出为可引用的图 / BibTeX 片段。
- [ ] Zotero 与 BibTeX 文库导入。
- [ ] 对本地缓存的论文正文做全文检索。
- [ ] Postgres 后端，支持多用户部署。

想法与 bug 都欢迎提 [issue](https://github.com/benbenlijie/citeduo/issues)。

## 故障排除

- **端口被占用**：`PORT=9000 bun run server` 换端口。
- **页面返回一段提示 JSON**：前端还没构建，先运行 `bun run build:web`。
- **搜索或网络图加载失败 / 较慢**：未配置 `SEMANTIC_SCHOLAR_API_KEY` 时受共享限流，填入 key 或稍后重试。

## 相关工作

这个领域已经有不少好工具，本项目不是要取代它们。[Connected Papers](https://www.connectedpapers.com/)、[Litmaps](https://www.litmaps.com/)、[ResearchRabbit](https://www.researchrabbit.ai/)、[Inciteful](https://inciteful.xyz/) 在引文邻域探索上都做得相当成熟。CiteDuo 和 Inciteful 的 Literature Connector 都能连接两篇指定论文。CiteDuo 侧重路径排序与逐跳证据、可自托管的工作台，以及在正文可用时以它为上下文的可选 AI 助手。

## 贡献

欢迎贡献，请先看 [CONTRIBUTING.md](CONTRIBUTING.md) 与 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)。安全问题请按 [SECURITY.md](SECURITY.md) 私下报告，不要开公开 issue。

## 贡献者

感谢每一位为 CiteDuo 花过时间的人——代码、文档、bug 报告和点子都算。

<a href="https://github.com/benbenlijie/citeduo/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=benbenlijie/citeduo" alt="贡献者" />
</a>

由 [contrib.rocks](https://contrib.rocks) 生成。

## 许可证

[MIT](LICENSE)。
