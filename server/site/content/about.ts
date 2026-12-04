import { SITE_FACTS, type SiteLocale } from '../facts'

export interface AboutSection {
  heading: string
  paragraphs: string[]
  bullets?: string[]
}

export interface AboutCopy {
  metaTitle: string
  description: string
  eyebrow: string
  h1: string
  lead: string
  sections: AboutSection[]
  workspaceCta: string
  githubCta: string
}

export const ABOUT_COPY: Record<SiteLocale, AboutCopy> = {
  en: {
    metaTitle: 'About CiteDuo: Open-Source Literature Relation Explorer',
    description:
      'Learn what CiteDuo is, how it ranks two-paper paths, which data sources it uses, what it does not do, and how to self-host it.',
    eyebrow: 'About · Product facts, methodology, and boundaries',
    h1: 'What CiteDuo is — and what it is not',
    lead:
      'CiteDuo is an MIT-licensed, local-first tool for exploring citation networks and explaining how two papers are connected. It is built for researchers who want evidence-typed paths, not an opaque similarity score.',
    sections: [
      {
        heading: 'What CiteDuo does',
        paragraphs: [
          'CiteDuo searches Semantic Scholar and OpenAlex, merges duplicate papers by DOI or arXiv identity, and builds an interactive citation neighbourhood around a paper or a pair of papers.',
          'Its main differentiator is two-paper relation analysis: it ranks paths by edge provenance, explains every hop, and shows structurally different alternatives instead of one unlabeled line.',
        ],
        bullets: [
          'Search papers by keyword, DOI, arXiv ID, or Semantic Scholar ID.',
          'Explore 2D or 3D citation graphs with topic clusters and a publication timeline.',
          'Rank direct references, citations, bibliographic coupling, recommender links, and embedding similarity separately.',
          'Open arXiv sections in the reader and optionally translate paragraphs in the browser.',
          'Keep notes, favourites, collections, saved searches, highlights, and reading progress in the current browser.',
        ],
      },
      {
        heading: 'How two-paper paths are ranked',
        paragraphs: [
          'CiteDuo does not treat every graph edge as the same claim. Direct references and citations carry the strongest structural evidence. Bibliographic coupling and co-citation describe shared ancestry or shared later discussion. Recommender affinity and SPECTER2 similarity are explicitly lower-confidence signals.',
          'A path is scored with both its average hop confidence and its weakest hop, so one weak semantic bridge cannot hide inside a chain of strong citations. The app can also return alternative routes by blocking interior nodes.',
        ],
        bullets: [
          'Direct reference: 1.0',
          'Incoming citation: 0.95',
          'Bibliographic coupling: 0.8 base, scaled by shared references',
          'Recommender affinity: 0.6',
          'SPECTER2 embedding similarity: 0.45',
        ],
      },
      {
        heading: 'What CiteDuo is not',
        paragraphs: [
          'A negative result from a bounded live search is inconclusive, not proof that two papers are unrelated. Upstream metadata can be incomplete, especially for new preprints.',
        ],
        bullets: [
          'Not a PRISMA systematic-review screening or multi-reviewer voting tool.',
          'Not a reference manager or Word/LaTeX citation inserter.',
          'Not an exhaustive citation index across paywalled databases.',
          'Not a replacement for reading the citing paragraph in the original paper.',
        ],
      },
      {
        heading: 'Data, privacy, and self-hosting',
        paragraphs: [
          `The Bun server caches paper metadata, citation edges, and graphs in its database (default for a source install: ${SITE_FACTS.runtime.database}). Personal reading state is stored separately in browser localStorage for the current site origin; it is not in the server database and does not follow you to another origin or browser.`,
          'You can self-host with Docker or Bun without a CiteDuo account. The public demo has a daily visitor/request budget; self-hosting does not remove upstream limits. Live features still depend on upstream services such as Semantic Scholar, OpenAlex, and arXiv/ar5iv. In-app full text depends on arXiv availability and the operator’s PAPER_CONTENT_MODE setting.',
        ],
      },
      {
        heading: 'Maintainer and contact',
        paragraphs: [
          `CiteDuo is maintained by ${SITE_FACTS.maintainer} and released under the ${SITE_FACTS.licenseSpdx} license. Use GitHub issues for bug reports and feature discussions; security reports should follow the repository’s SECURITY.md.`,
        ],
      },
    ],
    workspaceCta: 'Open the paper workspace',
    githubCta: 'View CiteDuo on GitHub',
  },
  zh: {
    metaTitle: '关于 CiteDuo：开源自托管文献关系探索工具',
    description:
      '了解 CiteDuo 是什么、如何排序双论文路径、使用哪些数据源、有哪些边界，以及如何自托管部署。',
    eyebrow: '关于 · 产品事实、方法与边界',
    h1: 'CiteDuo 是什么，以及它不是什么',
    lead:
      'CiteDuo 是一个 MIT 许可证、本地优先的引文网络与双论文关系探索工具。它服务的是希望看到“证据类型 + 逐跳解释”的研究者，而不是只给一个不可解释相似度分数的工具。',
    sections: [
      {
        heading: 'CiteDuo 做什么',
        paragraphs: [
          'CiteDuo 联合检索 Semantic Scholar 与 OpenAlex，按 DOI 或 arXiv 标识合并重复论文，并围绕一篇或两篇论文构建可交互的引用邻域。',
          '核心差异是双论文关系分析：按边的证据来源排序路径、逐跳解释，并展示结构不同的备选路线，而不是只画一条没有语义的连线。',
        ],
        bullets: [
          '按关键词、DOI、arXiv ID 或 Semantic Scholar ID 检索论文。',
          '查看 2D/3D 引文图、Louvain 主题簇和发表年份时间轴。',
          '分别标注直接引用、施引、文献耦合、推荐关联与向量相似。',
          '在应用内阅读 arXiv 章节，并可选择段落级双语翻译。',
          '在当前浏览器中保存笔记、收藏、集合、已保存的搜索、高亮和阅读进度。',
        ],
      },
      {
        heading: '双论文路径如何排序',
        paragraphs: [
          'CiteDuo 不会把所有图谱边当成同一种结论。直接参考文献和施引关系是最强的结构证据；文献耦合与共被引描述共同前驱或后续共同讨论；推荐关联与 SPECTER2 语义相似被明确标为低置信度信号。',
          '路径分数同时考虑平均跳置信度和最弱跳置信度，避免一段牵强的语义桥藏在强引用链中间。工具还可以屏蔽首条路径的中间节点，返回结构不同的备选路线。',
        ],
        bullets: [
          '直接参考文献：1.0',
          '施引关系：0.95',
          '文献耦合：0.8 基础分，随共同参考文献数量上调',
          '推荐关联：0.6',
          'SPECTER2 语义相似：0.45',
        ],
      },
      {
        heading: 'CiteDuo 不是什么',
        paragraphs: [
          '有界实时检索没有找到路径，只能说明本次检索未命中，不能证明两篇论文无关；上游元数据对新预印本尤其可能不完整。',
        ],
        bullets: [
          '不是 PRISMA 系统综述的多人盲筛或投票工具。',
          '不是文献管理器，也不负责 Word/LaTeX 正文引文插入。',
          '不是覆盖所有付费数据库的绝对完整引文索引。',
          '不能替代阅读施引段落原文和判断引用语境。',
        ],
      },
      {
        heading: '数据、隐私与自托管',
        paragraphs: [
          `Bun 服务端用数据库缓存论文元数据、引文关系和图谱（从源码启动时默认为 ${SITE_FACTS.runtime.database}）。个人阅读数据另存在当前站点来源（协议、域名和端口）的浏览器 localStorage 中，不在服务端数据库里，也不会自动迁移到其他站点来源或浏览器。`,
          '可用 Docker 或 Bun 自托管，无需 CiteDuo 账号。公开体验站有每日访客和请求上限；自托管仍受上游限流约束。在线功能依赖 Semantic Scholar、OpenAlex、arXiv/ar5iv 等上游服务；应用内全文还取决于 arXiv 的可用性和部署时的 PAPER_CONTENT_MODE 设置。',
        ],
      },
      {
        heading: '维护者与联系',
        paragraphs: [
          `CiteDuo 由 ${SITE_FACTS.maintainer} 维护，采用 ${SITE_FACTS.licenseSpdx} 许可证。Bug 和功能讨论请使用 GitHub Issues；安全问题请遵循仓库的 SECURITY.md。`,
        ],
      },
    ],
    workspaceCta: '打开论文工作台',
    githubCta: '查看 GitHub 仓库',
  },
}
