# ICP 备案与上线准备清单（`citeduo.com`）

> 更新日期：2026-11-28
> 状态：ICP 已完成，正式站已上线；本文保留材料、上线验收与迁移清单。
> 说明：具体材料、审核时长和页面文案以火山引擎备案控制台及管局最新要求为准；本文档只整理工程侧需要准备和验收的事项。

## 1. 当前状态

- 源站、Nginx、双语 SSR、sitemap、robots、404、`/papers/` 深链已部署。
- ICP 备案号：`ICP备2025465922号-3`。生产 `server/.env` 通过 `ICP_BEIAN_NUMBER` 注入，公共站点与工作台页脚均已显示。
- `https://citeduo.com/` 已公网可访问；`watchdeep.net/papers/` 继续保留 200，旧域名 301 暂未启用。
- Search Console/Bing 提交与旧域名迁移仍待执行。

## 2. 备案材料清单

### 2.1 个人主体

- 负责人身份证正反面。
- 负责人手机号、常用邮箱和应急联系方式。
- 域名证书或域名持有证明。
- 火山引擎账号及可用的备案服务码。
- 网站名称、网站简介、服务内容和服务语言。
- 按要求完成人脸核验、幕布拍照或电子核验。

### 2.2 企业主体

- 营业执照或组织机构证明。
- 法定代表人身份证。
- 网站负责人身份证、手机号和邮箱。
- 授权书（网站负责人不是法定代表人时）。
- 域名证书、火山引擎账号和备案服务码。
- 网站名称、服务内容、服务语言和联系人信息。

### 2.3 网站信息建议

- 网站名称：`CiteDuo` 或与主体一致的规范名称。
- 网站简介：开源学术论文关系探索工具，提供论文搜索、引用网络和两篇论文关联分析。
- 服务内容：学术工具、文献检索、引用关系分析；不要填写与实际功能不符的经营性内容。
- 语言：中文、英文。
- 是否涉及用户生成内容、论坛、直播、交易、新闻等：按实际功能如实选择。

## 3. 火山引擎备案流程

1. 登录火山引擎控制台，进入 ICP 备案。
2. 新增备案，填写主体信息和网站信息。
3. 上传材料并完成真实性核验。
4. 提交火山引擎初审；按控制台提示补正。
5. 初审通过后提交管局审核。
6. 审核通过后获取 ICP 备案号。
7. 按属地要求完成公安联网备案（如适用）。

> 备案期间保持域名解析和服务器不变；不要在审核过程中把 `citeduo.com` 切换到海外入口或删除现有源站配置。

## 4. 备案通过后的收尾工作

- 继续完善中英文内容页和事实一致性。
- 运行 `docs/seo-geo/geo-monitoring-prompts-and-baseline.md` 的首轮 GEO 采样。
- 在 Google Search Console 和 Bing Webmaster Tools 验证域名并提交 `https://citeduo.com/sitemap.xml`。
- 观察新域名稳定性和抓取情况，保留旧 Demo 作为回滚窗口。
- 稳定 1–2 周后，再按迁移映射启用旧域名 301。

## 5. 备案通过后的上线顺序

### 5.1 代码与构建

1. 已完成：生产 `server/.env` 填入 `ICP_BEIAN_NUMBER=ICP备2025465922号-3`，中英文首页和工作台页脚显示完整号码，并指向 `https://beian.miit.gov.cn/`。
2. 使用正式域名构建：

```bash
VITE_BASE=/papers/ \
VITE_PUBLIC_ORIGIN=https://citeduo.com \
bun run build:web
```

3. 确认构建产物中的 `og:url`、`og:image` 和 `twitter:image` 都指向 `https://citeduo.com`。

### 5.2 部署

1. 备份 `/etc/nginx`。
2. 安装或更新 `deploy/nginx/citeduo.com.conf`。
3. 执行 `nginx -t`，通过后 reload。
4. 部署最新应用并重启 `connectedpapers.service`。

### 5.3 HTTP 验收

```bash
curl -sI https://citeduo.com/
curl -sI https://citeduo.com/zh/
curl -sI https://citeduo.com/about
curl -sI https://citeduo.com/guides/
curl -sI https://citeduo.com/compare/
curl -sI https://citeduo.com/docs/
curl -sI https://citeduo.com/papers/
curl -sI "https://citeduo.com/papers/?paper=2304.02643&from=2304.02643&to=2410.24164"
curl -s https://citeduo.com/robots.txt
curl -sI https://citeduo.com/sitemap.xml
curl -s https://citeduo.com/llms.txt
curl -sI https://citeduo.com/definitely-not-found
curl -sI http://citeduo.com/
curl -sI https://www.citeduo.com/
```

已验证：首页、中文页、About、三个分类聚合页和 `/papers/` 深链均为 200；两个语言 sitemap 各 14 个 URL；canonical/hreflang 正确；robots 包含 sitemap；llms.txt 可读；未知路径 404；HTTP 和 www 正确跳转；移动端搜索与正式域名埋点均正常。

### 5.4 站长平台（待完成）

1. 待执行：Google Search Console 验证 `citeduo.com`。
2. 待执行：Bing Webmaster Tools 验证 `citeduo.com`。
3. 待执行：提交 `https://citeduo.com/sitemap.xml`。
4. 待执行：检查抓取统计、canonical、hreflang 和 404。

### 5.5 GEO baseline

使用 [GEO 基线清单](./geo-monitoring-prompts-and-baseline.md) 的固定题集和评分规则，记录上线后第 1 周和第 4 周的结果。

## 6. 旧域名迁移

只有在新站满足以下条件后，才启用 `watchdeep.net` 的 301：

- `citeduo.com` 连续稳定可访问（已完成初始生产验收，继续观察）。
- 双语首页、About、分类聚合页、18 个双语文章 URL 和 `/papers/` 深链验收通过。
- Search Console 和 Bing 已接入。
- 旧地址查询参数映射通过。
- 已准备回滚路径。

映射和切换步骤见 `docs/seo-geo/domain-migration-map.md`。

## 7. 回滚

- 保留最近一次 `/etc/nginx` 备份。
- 保留上一版前端构建和上一版部署目录。
- 回滚后重新执行 `nginx -t`、reload、TLS 检查和 `/papers/` 深链检查。
- 如果新域名刚上线，不要立即删除旧域名入口；先恢复旧地址可用性，再排查。
