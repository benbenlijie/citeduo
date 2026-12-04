# CiteDuo

**Search papers, map their citation networks, and see what evidence connects two papers.**

[![CI](https://github.com/benbenlijie/citeduo/actions/workflows/ci.yml/badge.svg)](https://github.com/benbenlijie/citeduo/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Bun](https://img.shields.io/badge/Bun-1.3%2B-black?logo=bun)](https://bun.sh)
[![React](https://img.shields.io/badge/React-18-61dafb?logo=react)](https://react.dev)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

**[Check two papers →](https://citeduo.com/papers/?utm_campaign=citeduo_readme)** · [See worked citation cases](https://citeduo.com/guides/verified-two-paper-citation-cases?utm_campaign=citeduo_readme) · [Self-host](https://citeduo.com/docs/self-hosting-citeduo?utm_campaign=citeduo_readme) · [中文说明](README.zh-CN.md) · [Architecture](ARCHITECTURE.md)

The public workspace has a daily visitor/request budget. Self-hosting lets you manage your own instance and server data; live lookups are still subject to upstream access rules and limits.

![Cluster legend: hover a topic to preview it, click to pin it](docs/images/graph-demo.gif)

Self-hosted and local-first: one Bun process with a server-side SQLite database, no CiteDuo account required. Personal reading state stays in the browser.

---

## Why another paper explorer?

Many citation-graph tools start from the neighbourhood of **one** paper. That answers "what is around this paper?" — but not the question you have when two papers are already in front of you: **"how are these two related?"**

CiteDuo is built around that second question, and around owning your own data.

| Capability | CiteDuo |
| --- | --- |
| Neighbourhood graph | Interactive 2D or 3D citation graph |
| Two-paper relation analysis | Ranked paths with evidence for each hop and alternatives when found |
| Self-hosting | One Bun process + server-side SQLite |
| Reading and translation | arXiv reader with optional bilingual mode |
| AI reading assistant | Optional; supplies available paper text as context |
| Notes, favourites, collections | Stored in browser `localStorage` |

## How two papers are related

Pick two papers and CiteDuo looks for paths between them. It explains each hop if a path is found. Start with [how to check whether two papers are related](https://citeduo.com/guides/how-to-check-if-two-papers-are-related?utm_campaign=citeduo_readme), or compare [citation paths, bibliographic coupling, and co-citation](https://citeduo.com/guides/citation-path-vs-bibliographic-coupling-vs-co-citation?utm_campaign=citeduo_readme).

![Two-paper relation analysis](docs/images/two-paper-connection.png)

- **Evidence, not just a graph.** If a later paper cites both endpoints, that is co-citation; it does not show that one endpoint cites the other.
- **Paths are ranked by evidence.** Direct reference (1.0) › citation (0.95) › bibliographic coupling (0.8) › related work (0.6) › embedding similarity (0.45). A one-hop answer only counts as a direct citation when the hop really is one: a single coupling edge is labelled coupling, and a symmetric `related`/`semantic` edge is a similarity bridge rather than a made-up citation. Longer routes are labelled by shape — coupling, co-citation, citation path or similarity bridge.
- **Alternative paths are shown when found**, so you can compare the evidence behind each route.
- **Signals alongside the path**: shared references, shared citers, embedding similarity, shared fields, shared authors.
- **Four tiers, cheapest first**: fetch the two endpoints best-effort → walk relations already stored locally → a budgeted live crawl → an embedding bridge as a last resort. Local-only mode skips live path expansion but can still try to look up the two endpoints upstream.

## Features

### Explore

![Citation network graph](docs/images/network-graph.png)

- **Search** across Semantic Scholar and OpenAlex, merged and de-duplicated by DOI/arXiv id, with locally remembered keyword history.
- **Interactive citation network** — PageRank-weighted nodes, Louvain communities named from their distinguishing title terms, with a legend that shows each cluster's paper count and, on hover, its year span, dominant field and representative papers (hover to isolate, click to pin), per-edge-type visibility toggles (hover an edge type for a second to preview its links to the root paper), and a timeline you can scrub or play back to see a field grow.
- **2D canvas or 3D** force graph, whichever suits the question.
- **Node context menu**: rebuild the graph from here, re-search by title, expand this node, add to comparison, open the original.
- **Multi-source relation edges**: citations and references, Semantic Scholar recommendations, OpenAlex related works (with an arXiv title fallback), bibliographic coupling, and SPECTER2 embedding kNN — normalised so the same paper never appears twice.
- **Relevance-filtered graph** — semantic neighbours are capped per paper, weak coupling edges are filtered out, and citing-side fetches are bounded with a retry on rate limits, so a dense field does not collapse into a hairball.
- **Graph caching** of nodes, edges *and* layout, so reopening a network is instant instead of re-running the simulation.

### Compare

Two papers side by side, each with its own citation graph, sharing the filters and encodings — or hand the pair straight to the relation analysis with one click.

![Side-by-side comparison](docs/images/compare.png)

### Read

- **In-app reading** of arXiv HTML with a section outline; papers without an HTML build fall back to abs/PDF. The reader opens in a new tab, and Back returns to the paper list when there is no in-app history.
- **Immersive bilingual translation** per paragraph, with any OpenAI-compatible provider, or entirely in-browser via the built-in Translator API.
- **Optional AI reading assistant** backed by [`opencode`](https://opencode.ai) and a configured model provider. It includes extracted paper text when available and can show retrieval activity (`paper_search`, `paper_section`). Verify the answer against the original paper.
- **Reading queue and progress** — to-read / reading / done, plus scroll progress per paper.
- **Highlights and annotations** in four colours, stored locally.

![Reader with bilingual translation](docs/images/reader-translation.png)

![AI reading assistant](docs/images/ai-assistant.png)

### Keep and share

- **Notes, favourites, collections, saved searches, highlights and reading progress** are saved in the current browser’s `localStorage`, scoped to the site origin (scheme, host and port). They are not in the server SQLite database and do not automatically follow you to another origin or browser.
- **Graph exports**: PNG of the view, JSON, BibTeX, CSV, or the full crawled network as JSON. These exports are not a backup of browser reading state.
- **Shareable deep links.** The paper, filters, encoding, view mode and the compared pair all round-trip through the URL — including `?from=<id>&to=<id>`, which re-runs a relation analysis for whoever opens it. A bare `?paper=<id>` link starts from the normal 2-hop / 100-node graph instead of guessing an adaptive size from metadata it does not have.
- **Optional access token**, or a public-demo daily visitor/request budget if you want the GitHub demo open to everyone.

## Quick start

With Docker installed, start CiteDuo without an app account, upstream API keys, or an LLM provider:

```bash
docker run -d --name citeduo -p 127.0.0.1:8787:8787 -v citeduo-data:/data ghcr.io/benbenlijie/citeduo:latest
# → http://127.0.0.1:8787
```

This publishes port 8787 on host loopback and keeps the server database at `/data/app.db` in the `citeduo-data` volume. The image defaults to `PAPER_CONTENT_MODE=off`: the server returns abstracts and arXiv links instead of full text.

The bundled `docker compose up --build` instead publishes port 8787 on all interfaces and enables full text. Restrict the Compose port binding to loopback for local-only use; keep full text off on shared deployments unless redistribution is permitted. See the [Docker self-hosting guide](https://citeduo.com/docs/self-hosting-citeduo?utm_campaign=citeduo_readme) for storage, upstream keys and AI setup.

### From source

Requires **[Bun](https://bun.sh) ≥ 1.3** and **pnpm 9**.

```bash
git clone https://github.com/benbenlijie/citeduo.git
cd citeduo
bash scripts/setup.sh      # installs both dependency trees, creates data/, copies server/.env
bun run build:web          # build the frontend
bun run server             # http://127.0.0.1:8787
```

The server starts without upstream keys. Live search and graph requests depend on Semantic Scholar and OpenAlex availability, access rules and quotas. Set `SEMANTIC_SCHOLAR_API_KEY` or `OPENALEX_API_KEY` in `server/.env` as needed; keys do not remove provider limits.

Working on the frontend (`/api` is proxied to 8787, with hot reload):

```bash
bun run server        # terminal A
bun run dev:web       # terminal B
```

## Architecture

```mermaid
flowchart LR
  UI["Browser<br/>React 18 · Vite · Tailwind<br/>react-force-graph"] -->|"/api/*"| S["Bun server<br/>Bun.serve"]
  S --> DB[("SQLite<br/>data/app.db")]
  S -->|"search · refs · cites"| S2["Semantic Scholar"]
  S -->|"search · related works"| OA["OpenAlex"]
  S -->|"embeddings"| SP["SPECTER2"]
  S -.->|"chat · translation"| LLM["LLM provider<br/>(optional)"]
  S -.->|"agent tools"| OC["opencode serve<br/>(optional)"]
```

The Bun process serves the frontend and JSON API and uses SQLite for server data such as paper metadata, relation edges, and graph caches. Where enabled, it can also cache paper text. Live features can make external requests; browser reading state is separate from SQLite.

```
citeduo/
├── academic-paper-explorer/   # React frontend (src/, components/, graph/, store/)
├── server/                    # Bun backend: routes, upstream clients, SQLite, graph search
│   ├── pathfind.ts            # pure path search + ranking + explanation
│   └── connect.ts             # the four-tier relation search
├── scripts/                   # setup.sh, deploy.sh, opencode-local.ts
└── docs/images/               # screenshots used by this README
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for the long version.

## Configuration

For a source install, `setup.sh` copies `server/.env.example` to `server/.env`. In Docker, pass configuration as container environment variables. The app can start with its defaults; that does not make live features offline or enable the optional AI assistant.

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `8787` | Server listen port. |
| `HOST` | `127.0.0.1` from source; `0.0.0.0` in the image | Server bind address. Docker host exposure is controlled separately by the port mapping. |
| `ACCESS_TOKEN` | – | If set, the whole app requires this token (`?token=…` sets a cookie). Leave unset for an open instance. |
| `ADMIN_TOKEN` | – | Optional separate password for the usage dashboard. Falls back to `ACCESS_TOKEN`. Required for a public demo. |
| `DEMO_PUBLIC` | `0` | `1` enables the public-demo budget and requires `ADMIN_TOKEN` for the dashboard; it does not disable app features. |
| `DEMO_DAILY_VISITOR_LIMIT` | `0` | Daily unique-visitor cap for the public demo; `0` = unlimited. |
| `DEMO_DAILY_REQUEST_LIMIT` | `0` | Daily HTML/API request cap for the public demo; `0` = unlimited. |
| `DEMO_BLOCK_ON_LIMIT` | `1` | `0` = alert only; the default returns `429` for the rest of the day. |
| `DEMO_ALERT_WEBHOOK` | – | Optional webhook for the one-time over-limit alert; otherwise the alert goes to the journal. |
| `DEMO_ALERT_EMAIL` | – | Optional recipient for the over-limit email. Requires `SMTP_HOST` / `SMTP_USER` / `SMTP_PASS`; QQ Mail needs an authorization code, not the login password. |
| `ANALYTICS_ENABLED` | `1` | `0` disables first-party usage collection entirely. |
| `ICP_BEIAN_NUMBER` | – | Optional mainland deployment filing number. When set, the site and workspace footer link it to `https://beian.miit.gov.cn/`. |
| `RATE_LIMIT_PER_MIN` | `120` | Per-IP requests/minute on `/api/*`. `0` disables. |
| `TRUST_PROXY` | off | Read the client IP from `X-Real-IP` / `X-Forwarded-For` — only behind a proxy you control. |
| `SEMANTIC_SCHOLAR_API_KEY` | – | Without it you share S2's anonymous rate limit. |
| `OPENALEX_API_KEY` | – | Use for live OpenAlex lookups where required by OpenAlex. |
| `S2_MIN_INTERVAL_MS` | `1000` | Minimum spacing between S2 calls, with or without a key. |
| `OPENALEX_MIN_INTERVAL_MS` | `200` | Minimum spacing between OpenAlex calls. |
| `CONNECT_MAX_EXPANSIONS` | `6` | Live S2 batch fetches allowed per relation search. |
| `CONNECT_MAX_MS` | `25000` | Wall-clock budget for one relation search. |
| `CONNECT_LOCAL_ONLY` | off | `1` skips live path expansion; it can still try upstream endpoint lookups. |
| `PAPER_CONTENT_MODE` | `auto` from source; `off` in the image | `auto` enables server-side full text on loopback; otherwise the server provides abstracts and arXiv links. The bundled Compose file sets `full`. |
| `ARXIV_API_MIN_INTERVAL_MS` | `3000` | arXiv's API terms ask for at most one request every three seconds. |
| `ARXIV_CONTENT_MIN_INTERVAL_MS` | `1000` | Floor between arXiv paper-page fetches. Raise to `15000` for a literal reading of `robots.txt`. |
| `ARXIV_CONTENT_MAX_PER_HOUR` | `60` | Circuit breaker on paper-page fetches per hour. |
| `ABSTRACT_MEMO_MAX` | `500` | Cap on in-memory CC0 abstracts when `PAPER_CONTENT_MODE=off`; oldest entries are evicted first. `0` disables the memo. Non-numeric values fall back to 500. |

The complete list, including the crawl and translation knobs, is in [`server/.env.example`](server/.env.example).

**Usage analytics** — meaningful actions are appended to `usage_events` in the same SQLite file (`data/app.db`): page views, searches, graph builds, reader opens, translations and AI sessions. The dashboard is at `/stats` (`/papers/stats` when mounted under a sub-path) and is protected by `ACCESS_TOKEN`; set `ADMIN_TOKEN` to give it a separate password and open `/stats?token=…` once. Page views are reported by the SPA on route changes; API events are recorded server-side. The table stores an anonymous first-party cookie id, not raw IPs or user agents, and strips query strings from page paths and referrers so an access token can never end up in analytics.

**Public demo** — leave `ACCESS_TOKEN` unset, set `ADMIN_TOKEN` (the dashboard/admin APIs still need it), and set `DEMO_DAILY_VISITOR_LIMIT` / `DEMO_DAILY_REQUEST_LIMIT`. Request counting covers HTML navigations and API calls, not static assets. When either cap is crossed, the current day returns `429` until local midnight; `DEMO_BLOCK_ON_LIMIT=0` switches to alert-only. Set `DEMO_ALERT_WEBHOOK` plus `DEMO_ALERT_FORMAT=generic|slack|discord|feishu` for a webhook, or `DEMO_ALERT_EMAIL` plus `SMTP_HOST`/`SMTP_USER`/`SMTP_PASS` for email; otherwise the alert goes to the journal. `POST /api/admin/demo-quota/test-email` sends a test message. `GET /api/admin/demo-quota` shows the state and `POST /api/admin/demo-quota/reset` is the emergency reset. The optional AI assistant has a separate access gate. For a paid deployment, put a spending cap on the provider account and monitor the quota webhook. If you prefer a lower-risk demo, set `PAPER_CONTENT_MODE=off` and use browser-only translation.

**Reader and arXiv usage** — the in-app reader can show a paper's full text, but arXiv's terms of use only allow storing and serving e-print content "for your own personal use, or for research purposes" ([tou.html](https://info.arxiv.org/help/api/tou.html)). From source, `PAPER_CONTENT_MODE` defaults to `auto`: `full` on a loopback-only instance, `off` otherwise. With `off`, the server does not fetch or cache full text; the reader can still open HTML directly from arXiv when available. Keep `off` on shared deployments unless redistribution is permitted.

**LLM / translation provider** — an ordered fallback list; `kind: "browser"` needs no key and runs entirely in the visitor's browser:

```env
LLM_PROVIDERS=[{"name":"local","kind":"openai","baseUrl":"https://<host>/v1","apiKey":"sk-...","model":"..."},{"name":"browser","kind":"browser"}]
```

**AI assistant** — token-gated by default; the rest of the site can stay public. Local spawn needs the `opencode` binary; the recommended setup is the isolated container in `docker-compose.opencode.yml`:

```env
AI_ACCESS_TOKEN=a-long-random-secret  # required; falls back to ACCESS_TOKEN; neither => /api/ai/* 503
# Open /ai-login (e.g. https://your-domain/ai-login) and enter the token; it is stored in the cp_ai cookie.
# The login form sends the token in the POST body, not in the URL.
OPENCODE_ENABLED=1            # 0 disables the assistant
OPENCODE_BIN=opencode         # absolute path if it is not on PATH (local spawn only)
OPENCODE_PORT=4096
# Option B: connect to the isolated container; must match OPENCODE_SERVER_PASSWORD there
# OPENCODE_BASE_URL=http://127.0.0.1:4096
# OPENCODE_SERVER_PASSWORD=another-long-random-secret
AI_MAX_STEPS=8                # tool steps per turn
PAPER_CONTENT_TTL_HOURS=168   # paper-text cache TTL
INTERNAL_TOKEN=               # shared secret for the internal retrieval API; random per boot if unset
```

The base image does not include opencode. The assistant needs `OPENCODE_ENABLED` on, a working local or external opencode backend, an `openai`-kind model in `LLM_PROVIDERS` (and credentials if required by the model provider), and `AI_ACCESS_TOKEN` or its `ACCESS_TOKEN` fallback. External opencode also requires a matching `OPENCODE_SERVER_PASSWORD`. Translation is separate: an explicitly configured `browser` provider needs a supported browser’s Translator API, not opencode or a model API key. Token-bearing API calls may also use `Authorization: Bearer <token>`.

## API

| Route | What it does |
| --- | --- |
| `POST /api/search` | Search papers across sources. |
| `POST /api/details` | Paper details (authors, venue, citation counts, abstract). |
| `POST /api/network` | Fetch or build a citation network. |
| `POST /api/connect` | **Relate two papers**: `{from_id, to_id, live?, max_hops?}` → ranked paths, per-hop explanation, signals. |
| `GET /api/neighbors/:id` | Locally stored relations for a paper. |
| `POST /api/lineage` | Citation lineage. |
| `GET /api/reader/:arxivId` | arXiv HTML for the in-app reader. |
| `POST /api/translate` | Batch translation via the configured provider. |
| `POST /api/ai/session` · `POST /api/ai/chat` · `GET /api/ai/stream` · `GET /api/ai/history` · `POST /api/ai/abort` | AI assistant session, streaming answers and tool activity. |
| `GET /api/llm/status` | Which LLM/translation providers are available. |
| `GET /api/jobs/:id` | Background job status. |
| `POST /api/analytics/pageview` | SPA route-change beacon for first-party page-view counts. |
| `POST /api/analytics/event` | Privacy-safe activation and conversion events. |
| `GET /api/admin/usage?range=7d\|30d\|90d\|all` | Aggregate usage JSON for the `/stats` dashboard. |
| `GET /api/admin/demo-quota` | Current public-demo daily budget state. |
| `POST /api/admin/demo-quota/reset` | Emergency reset of today's public-demo budget. |
| `GET /api/paper/session/:id/search?q=` · `GET /api/paper/session/:id/section/:idx` | Full-text retrieval used by the assistant's tools (`X-Internal-Token`). |

## Development

```bash
bun run test:server                        # backend
pnpm --dir academic-paper-explorer test    # frontend
bun run typecheck:server
pnpm --dir academic-paper-explorer typecheck
pnpm --dir academic-paper-explorer lint
```

CI runs exactly these on every push and pull request. See [CONTRIBUTING.md](CONTRIBUTING.md) for the commit convention and the development workflow.

## Deployment

`bun run deploy` builds the frontend and rsyncs the tree to a host you configure in `scripts/deploy.sh`, then restarts the service and health-checks the URL. For current production, build with `VITE_BASE=/papers/` and `VITE_PUBLIC_ORIGIN=https://citeduo.com`; keep `ICP_BEIAN_NUMBER` in the server's private `server/.env`. The bundled guide covers the sub-path deployment behind nginx with TLS, the token gate, filing display, and systemd — see [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md).

> The [public workspace](https://citeduo.com/papers/?utm_campaign=citeduo_readme) is for trying CiteDuo. Feature availability depends on the instance configuration; do not treat it as a backup for personal reading data.

## Public site and SEO/GEO

The repository contains the bilingual server-rendered public site, not only the React workspace:

- English landing: [`/`](https://citeduo.com/)
- Simplified Chinese landing: [`/zh/`](https://citeduo.com/zh/)
- Guides, comparisons, and self-hosting docs with 18 bilingual article URLs
- `canonical`, `hreflang`, Open Graph/Twitter metadata, `WebSite`, `SoftwareApplication`, `Article`, `FAQPage`, `HowTo`, `AboutPage`, `DefinedTermSet`, and `BreadcrumbList` structured data
- `robots.txt`, sitemap index, English/Chinese sitemaps, `llms.txt`, `llms-full.txt`, and explicit 404 responses
- Privacy-safe first-party analytics for page views, searches, relation analysis, discovery, and GitHub Star/outbound events
- A fixed 40-prompt bilingual GEO baseline in `docs/seo-geo/geo-monitoring-prompts-and-baseline.md`

The production site passed smoke checks on 2026-11-28: bilingual pages, 28 sitemap URLs, canonical/hreflang, the `/papers/` deep-link, mobile search, and analytics beacons.

## Roadmap

- [ ] Export a relation path as a citable figure / BibTeX snippet.
- [ ] Zotero and BibTeX library import.
- [ ] Full-text search over locally cached paper text.
- [ ] Postgres backend for multi-user deployments.

Ideas and bug reports are welcome in [issues](https://github.com/benbenlijie/citeduo/issues).

## Related work

This is not the first tool in this space, and it does not try to replace the good ones. [Connected Papers](https://www.connectedpapers.com/), [Litmaps](https://www.litmaps.com/), [ResearchRabbit](https://www.researchrabbit.ai/) and [Inciteful](https://inciteful.xyz/) all do citation-neighbourhood exploration well. Like Inciteful’s Literature Connector, CiteDuo can connect two specified papers. CiteDuo focuses on ranked paths with per-hop evidence, a self-hostable workspace, and optional AI assistance that can use available paper text as context.

## Contributing

Contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). Security issues: please follow [SECURITY.md](SECURITY.md) instead of opening a public issue.

## Contributors

Thanks to everyone who has spent time on CiteDuo — code, docs, bug reports and ideas all count.

<a href="https://github.com/benbenlijie/citeduo/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=benbenlijie/citeduo" alt="Contributors" />
</a>

Made with [contrib.rocks](https://contrib.rocks).

## License

[MIT](LICENSE).
