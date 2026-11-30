# CiteDuo SEO / GEO 上线与首周基线记录（2026-11-29）

> 对应计划：`docs/seo-geo/citeduo-seo-geo-plan-and-handoff.md`（M5-1 / M5-2 / M5-5 / M5-6）  
> 题集与评分口径：`docs/seo-geo/geo-monitoring-prompts-and-baseline.md`

---

## 1. 站长平台与外部实体基线（2026-11-29 已完成）

| 项目 | 状态 | 验收细节 |
|---|---|---|
| **Google Search Console** | ✅ 已验证 + Sitemap 抓取成功 | 属性 `https://citeduo.com/` 通过 DNS TXT 自动验证；`https://citeduo.com/sitemap.xml` 状态 **`Success`**，已发现全部 **`28`** 个页面（Last read: 2026-11-30） |
| **Bing Webmaster Tools** | ✅ 已验证 + Sitemap 抓取成功 | 通过 `<meta name="msvalidate.01">` 验证；`https://citeduo.com/sitemap.xml` 状态 **`Success`**（`bingbot` 已抓取 `/sitemap-en.xml` 与 `/sitemap-zh.xml`） |
| **GitHub 实体同步** | ✅ 已更新 | `benbenlijie/citeduo` Homepage 更新为 `https://citeduo.com/`，中英文 README 与官网 `sameAs` 对齐 |
| **GitHub 业务基线** | 已记录 | Stars: `3` · Forks: `2`（2026-11-29） |
| **线上技术验收** | ✅ 通过 | 28/28 Sitemap URL 返回 `200`、`gzip` 压缩生效、公开页无 `Set-Cookie`、`/llms.txt` & `/llms-full.txt` 返回 `200`、真 `404` |

---

## 2. 服务器搜索引擎与 AI 爬虫早期抓取快照（2026-11-27 ~ 2026-11-28）

| 爬虫 / Agent | 总命中 | 内容路径命中 | 备注 |
|---|---:|---:|---|
| `GPTBot/1.4` | 66 | 32 | 已全量抓取中英文指南、对比页、About 与 Docs（均 200） |
| `OAI-SearchBot/1.4` | 4 | 4 | ChatGPT Search 爬虫已到访 |
| `ChatGPT-User/1.0` | 3 | 2 | 已抓取 `/sitemap.xml`（200） |
| `Googlebot` | 4 | 2 | 已抓取 `/robots.txt`（200） |
| `Applebot` | 4 | 4 | 已抓取内容页 |
| `ClaudeBot` | 2 | 1 | 已到访 |
| `bingbot` | 0 → **18** | 接入后即刻抓取 `/robots.txt`、`/`、`/sitemap.xml`、`/sitemap-en.xml`、`/sitemap-zh.xml`（均 200） |
| `Googlebot`（11-29~30 次日） | 4 → **180** | 已批量抓取中英文指南与对比页，GSC 识别 28/28 页面 |

---

## 3. 首轮 40 题 GEO 采样执行记录表（待填）

> 按 `geo-monitoring-prompts-and-baseline.md` 规范：在 Sitemap 提交后第 1 周完成首轮 40 题采样（ChatGPT Search / Perplexity / Google AI Search / Bing Copilot，每题每引擎隔 ≥ 24h 测 2 次），第 4 周复测并对比趋势。

| 轮次 | 日期 | 引擎与模型 | 语言 | 地区 | 次数 | Prompt 编号 | 提及 CiteDuo | 引用 citeduo.com | 引用 URL | 品牌描述准确性 | 同场竞品 | 事实偏差 / 备注 |
|---|---|---|---|---|---:|---|---|---|---|---|---|---|
| W1 | _待填_ | ChatGPT Search | EN / ZH | — | 1/2 | EN-01 ~ ZH-20 | — | — | — | — | — | 参照 40 题固定题集逐条填入 |

---

## 4. 下一步里程碑门槛（M5 → M6）

- **第 1 周（2026-12-06 前）**：完成首轮 40 题 GEO 采样；检查 GSC / Bing 的 28 页收录进度与零严重抓取报错。
- **第 2 周（2026-12-13 前）**：核对 GSC / Bing 中 `canonical`、`hreflang`（无中英文串页）及 `/papers/` 确实保持未索引。
- **满足上述条件后执行 M6**：按 `docs/seo-geo/domain-migration-map.md` 将 `watchdeep.net/papers/`（含 `/paper-demo`）切换为保留查询参数的 `301` 永久重定向至 `https://citeduo.com/papers/`。
