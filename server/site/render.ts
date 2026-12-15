import { growthContext } from '../../academic-paper-explorer/src/lib/growth'
import { config } from '../config'
import { ABOUT_COPY } from './content/about'
import { env } from '../env'
import { articlePath, SITE_ARTICLES } from './content/articles'
import { CATEGORY_COPY, categoryPath } from './content/categories'
import { HOME_COPY } from './content/home'
import { buildAppHomeUrl, buildAppPairUrl, buildGithubOutboundUrl, SITE_FACTS, type SiteLocale } from './facts'
import { FINDER_COPY, FINDER_UPDATED_AT, finderPath } from './finder-copy'
import type { ArticleCategory, FaqItem, HowToSpec, ResolvedPageMeta, SiteArticleSpec } from './types'

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function absoluteSiteUrl(pathname: string): string {
  const clean = pathname.startsWith('/') ? pathname : `/${pathname}`
  return `${SITE_FACTS.canonicalOrigin}${clean}`
}

const ORG_ID = absoluteSiteUrl('/about#organization')
const WEBSITE_ID = absoluteSiteUrl('/#website')
const SOFTWARE_ID = absoluteSiteUrl('/#software')

function organizationJsonLd(description: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE_FACTS.brandName,
    url: absoluteSiteUrl('/'),
    logo: {
      '@type': 'ImageObject',
      url: absoluteSiteUrl(SITE_FACTS.logoPath),
    },
    sameAs: [SITE_FACTS.githubRepoUrl, SITE_FACTS.maintainerUrl],
    knowsAbout: [
      'Citation network analysis',
      'Bibliographic coupling',
      'Co-citation analysis',
      'Citation chaining',
      'Academic literature review',
      'Local-first research software',
    ],
    description,
  }
}

function definedTermsJsonLd(locale: SiteLocale, pagePath: string): Record<string, unknown> {
  const isZh = locale === 'zh'
  const pageUrl = absoluteSiteUrl(pagePath)
  const terms = isZh
    ? [
        {
          name: '直接引用（Direct Citation）',
          description: '一篇论文在其参考文献列表中明确引用另一篇论文的有向结构关系，是论文间最强的显式证据（CiteDuo 置信度 1.0 / 0.95）。',
        },
        {
          name: '文献耦合（Bibliographic Coupling）',
          description: '两篇论文共同引用同一批早期文献形成的结构关联；在论文发表时即已固定，适合分析刚发布、尚无被引的新预印本（基础分 0.8）。',
        },
        {
          name: '共被引（Co-citation）',
          description: '后续论文在参考文献中同时引用这两篇目标论文形成的关联；随时间动态增长，反映学术界是否将两篇论文视为同场讨论或竞争基线。',
        },
        {
          name: '引用路径（Citation Path）',
          description: '连接两篇目标论文的一条或多条有向文献链条，通过中间桥梁论文展示方法或思想的演进路径。',
        },
        {
          name: '语义相似（SPECTER2 Semantic Similarity）',
          description: '基于论文标题与摘要向量表征计算的近邻相似度，属于最弱辅助信号（CiteDuo 置信度 0.45），不能等同于引用关系。',
        },
      ]
    : [
        {
          name: 'Direct Citation',
          description: 'A directed bibliographic link where one paper explicitly cites the other; the strongest structural evidence (CiteDuo confidence 1.0 / 0.95).',
        },
        {
          name: 'Bibliographic Coupling',
          description: 'A structural relationship formed when two papers cite the same earlier works; fixed at publication and ideal for brand-new preprints with zero citations (0.8 base score).',
        },
        {
          name: 'Co-citation',
          description: 'A structural relationship formed when later papers cite both target papers together; grows over time and reflects how a field groups competing or complementary baselines.',
        },
        {
          name: 'Citation Path',
          description: 'A multi-hop sequence of directed citation or coupling edges through intermediate bridge papers showing how ideas travel between two works.',
        },
        {
          name: 'SPECTER2 Semantic Similarity',
          description: 'Embedding nearest-neighbour proximity computed from paper titles and abstracts; treated as the weakest fallback signal (0.45) and never disguised as a citation.',
        },
      ]

  return {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    '@id': `${pageUrl}#glossary`,
    name: isZh ? 'CiteDuo 引文关系核心术语' : 'CiteDuo Citation Analysis Core Terminology',
    url: pageUrl,
    inLanguage: isZh ? 'zh-CN' : 'en',
    hasDefinedTerm: terms.map((term) => ({
      '@type': 'DefinedTerm',
      name: term.name,
      description: term.description,
      inDefinedTermSet: `${pageUrl}#glossary`,
    })),
  }
}

function faqJsonLd(faq: FaqItem[] | undefined): Record<string, unknown> | null {
  if (!faq?.length) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  }
}

function howToJsonLd(howTo: HowToSpec | undefined, canonicalPath: string): Record<string, unknown> | null {
  if (!howTo?.steps.length) return null
  const pageUrl = absoluteSiteUrl(canonicalPath)
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: howTo.name,
    step: howTo.steps.map((step, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: step.name,
      text: step.text,
      url: `${pageUrl}#step-${index + 1}`,
    })),
  }
}

function renderBrandSvg(): string {
  return `<svg class="brand-mark" viewBox="0 0 64 64" width="24" height="24" aria-hidden="true">
    <rect width="64" height="64" rx="14" fill="var(--mark-bg)"/>
    <path d="M23 23 41 41" stroke="var(--mark-line)" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="22" cy="22" r="8.5" fill="var(--accent)"/>
    <circle cx="42" cy="42" r="8.5" fill="var(--blue)"/>
  </svg>`
}

function renderThemeToggleButton(locale: SiteLocale): string {
  const isZh = locale === 'zh'
  const label = isZh ? '切换浅色或深色主题' : 'Toggle light or dark theme'
  return `<button type="button" class="theme-toggle" data-theme-toggle aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}"><svg class="ico-sun" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg><svg class="ico-moon" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg></button>`
}

function renderPicture(
  visual: { src: string; srcSet?: string; sizes?: string; alt: string; width: number; height: number },
  priority = false,
): string {
  const loadingAttrs = priority ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"'
  const imgTag = `<img src="${escapeHtml(visual.src)}" alt="${escapeHtml(visual.alt)}" width="${visual.width}" height="${visual.height}" ${loadingAttrs}>`
  if (!visual.srcSet) return imgTag
  return `<picture>
    <source type="image/webp" srcset="${escapeHtml(visual.srcSet)}" sizes="${escapeHtml(visual.sizes ?? '(max-width: 768px) 100vw, 50vw')}">
    ${imgTag}
  </picture>`
}

function renderHeroDiagram(locale: SiteLocale): string {
  const isZh = locale === 'zh'
  return `<aside class="hero-visual" aria-label="${isZh ? '双论文逐跳证据路径示意图' : 'Two-paper hop-by-hop evidence path diagram'}">
    <div class="diagram-head">
      <span class="diagram-caption">${isZh ? '实测路径示意 · 2 跳文献耦合' : 'Verified path example · 2-hop coupling'}</span>
      <span class="diagram-score">0.80</span>
    </div>
    <svg class="path-svg" viewBox="0 0 540 296" role="img" aria-label="${
      isZh
        ? '从 Segment Anything 到 π0 的 2 跳文献耦合路径，经由桥梁论文 Attention Is All You Need，并展示 CLIP 与 RT-2 备选路线'
        : '2-hop bibliographic coupling path from Segment Anything to pi-zero via Attention Is All You Need, with alternative routes through CLIP and RT-2'
    }">
      <defs>
        <marker id="arr-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.5L8.5 5L1 8.5" fill="none" stroke="var(--accent)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        </marker>
        <marker id="arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M1 1.5L8.5 5L1 8.5" fill="none" stroke="var(--blue)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
        </marker>
      </defs>

      <!-- Main 2-hop curves kissing the top edge of Bridge -->
      <path d="M168 58 C 206 58, 224 92, 238 118" fill="none" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-teal)"/>
      <path d="M372 58 C 334 58, 316 92, 302 118" fill="none" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-teal)"/>

      <!-- Alternative route dashed curves -->
      <path d="M106 88 C 106 196, 152 232, 198 232" fill="none" stroke="var(--blue)" stroke-width="1.4" stroke-dasharray="4 4" opacity="0.72" marker-end="url(#arr-blue)"/>
      <path d="M434 88 C 434 196, 388 232, 342 232" fill="none" stroke="var(--blue)" stroke-width="1.4" stroke-dasharray="4 4" opacity="0.72" marker-end="url(#arr-blue)"/>

      <!-- Paper A -->
      <g>
        <rect x="16" y="18" width="152" height="70" rx="9" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.5"/>
        <text x="28" y="38" fill="var(--accent)" font-size="9.5" font-weight="700" letter-spacing="0.06em">PAPER A</text>
        <text x="28" y="57" fill="var(--ink)" font-size="12.5" font-weight="700">Segment Anything</text>
        <text x="28" y="74" fill="var(--muted)" font-size="10.5">arXiv:2304.02643 · 2023</text>
      </g>

      <!-- Paper B -->
      <g>
        <rect x="372" y="18" width="152" height="70" rx="9" fill="var(--surface)" stroke="var(--blue)" stroke-width="1.5"/>
        <text x="384" y="38" fill="var(--blue)" font-size="9.5" font-weight="700" letter-spacing="0.06em">PAPER B</text>
        <text x="384" y="57" fill="var(--ink)" font-size="12.5" font-weight="700">π0: VLA Flow Model</text>
        <text x="384" y="74" fill="var(--muted)" font-size="10.5">arXiv:2410.24164 · 2024</text>
      </g>

      <!-- Edge labels -->
      <g>
        <rect x="174" y="74" width="70" height="20" rx="10" fill="var(--bg)" stroke="var(--line)"/>
        <text x="209" y="87.5" text-anchor="middle" fill="var(--accent)" font-size="9.5" font-weight="700">${isZh ? '引用 1.0' : 'Cites 1.0'}</text>
        <rect x="296" y="74" width="70" height="20" rx="10" fill="var(--bg)" stroke="var(--line)"/>
        <text x="331" y="87.5" text-anchor="middle" fill="var(--accent)" font-size="9.5" font-weight="700">${isZh ? '引用 1.0' : 'Cites 1.0'}</text>
      </g>

      <!-- Primary Bridge Paper -->
      <g>
        <rect x="150" y="122" width="240" height="68" rx="9" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.4"/>
        <text x="164" y="141" fill="var(--accent)" font-size="9.5" font-weight="700" letter-spacing="0.05em">${isZh ? '共同参考文献桥梁 · 0.80' : 'SHARED REFERENCE BRIDGE · 0.80'}</text>
        <text x="164" y="160" fill="var(--ink)" font-size="12.5" font-weight="700">Attention Is All You Need</text>
        <text x="164" y="177" fill="var(--muted)" font-size="10.5">Vaswani et al., 2017 · Transformer</text>
      </g>

      <!-- Alternative Route Strip -->
      <g>
        <rect x="148" y="210" width="244" height="46" rx="8" fill="var(--surface-alt)" stroke="var(--line)" stroke-dasharray="3 3"/>
        <text x="270" y="228" text-anchor="middle" fill="var(--blue)" font-size="9.5" font-weight="700" letter-spacing="0.04em">${isZh ? '备选路线（屏蔽主桥梁后发现）' : 'ALTERNATIVE ROUTES'}</text>
        <text x="270" y="245" text-anchor="middle" fill="var(--body)" font-size="10.8">${isZh ? '经由 CLIP (2021) · 经由 RT-2 (2023)' : 'Via CLIP (2021) · 2-hop via RT-2 (2023)'}</text>
      </g>

      <text x="270" y="281" text-anchor="middle" fill="var(--muted)" font-size="10.5">${
        isZh ? '每一跳均保留证据来源与方向，绝不把相似冒充引用' : 'Every hop retains provenance & direction — never confusing similarity with citation'
      }</text>
    </svg>
  </aside>`
}

function renderEvidenceLadder(locale: SiteLocale): string {
  const isZh = locale === 'zh'
  const colorMap: Record<string, string> = {
    reference: 'var(--ev-ref)',
    citation: 'var(--ev-cit)',
    coupling: 'var(--ev-coup)',
    related: 'var(--ev-rel)',
    semantic: 'var(--ev-sem)',
  }
  const labelMap: Record<string, { en: string; zh: string }> = {
    reference: { en: 'Direct Reference', zh: '直接参考文献' },
    citation: { en: 'Incoming Citation', zh: '施引关系' },
    coupling: { en: 'Bibliographic Coupling', zh: '文献耦合' },
    related: { en: 'Recommender Link', zh: '推荐关联' },
    semantic: { en: 'SPECTER2 Semantic', zh: 'SPECTER2 语义相似' },
  }

  const rows = SITE_FACTS.edgeConfidence
    .map((item) => {
      const pct = Math.round(item.score * 100)
      const color = colorMap[item.type] ?? 'var(--accent)'
      const title = labelMap[item.type]?.[locale] ?? item.type
      return `<div class="ev-row">
        <div class="ev-meta">
          <span class="ev-name"><i class="ev-dot" style="background:${color}" aria-hidden="true"></i>${escapeHtml(title)}</span>
          <span class="ev-desc">${escapeHtml(item[locale])}</span>
        </div>
        <div class="ev-meter">
          <span class="ev-track" aria-hidden="true"><span class="ev-fill" style="width:${pct}%;background:${color}"></span></span>
          <span class="ev-score" style="color:${color}">${item.score.toFixed(2)}</span>
        </div>
      </div>`
    })
    .join('\n')

  return `<div class="evidence-strip">
    <div class="evidence-head">
      <h3>${isZh ? '五级证据置信度分层' : 'Five-tier evidence confidence scale'}</h3>
      <span class="evidence-note">${isZh ? `≤ ${SITE_FACTS.searchLimits.maxHops} 跳 · ≤ ${SITE_FACTS.searchLimits.maxPaths} 条备选路线` : `≤ ${SITE_FACTS.searchLimits.maxHops} hops · ≤ ${SITE_FACTS.searchLimits.maxPaths} routes`}</span>
    </div>
    <div class="ev-list">${rows}</div>
  </div>`
}

function renderFaqSection(faq: FaqItem[] | undefined, locale: SiteLocale, split = false): string {
  if (!faq?.length) return ''
  const isZh = locale === 'zh'
  const items = faq
    .map(
      (item) =>
        `<details><summary>${escapeHtml(item.question)}</summary><p>${escapeHtml(item.answer)}</p></details>`,
    )
    .join('\n')

  if (split) {
    return `<section class="section-band" id="faq">
      <div class="f-split">
        <div class="f-rail">
          <h2>${isZh ? '常见问题' : 'Frequently asked questions'}</h2>
          <p class="sub">${isZh ? '关于定位、开源协议与本地自托管的核心事实。' : 'Direct answers on scope, licensing, and local self-hosting.'}</p>
        </div>
        <div class="faq-list">${items}</div>
      </div>
    </section>`
  }
  return `<section class="article-sec faq" id="faq">
    <h2>${isZh ? '常见问题' : 'Frequently asked questions'}</h2>
    <div class="faq-list">${items}</div>
  </section>`
}

function renderHowToSection(howTo: HowToSpec | undefined, locale: SiteLocale): string {
  if (!howTo?.steps.length) return ''
  const isZh = locale === 'zh'
  return `<section class="article-sec" id="step-by-step">
    <h2>${escapeHtml(howTo.name)}</h2>
    <ol class="howto-list">
      ${howTo.steps
        .map(
          (step, index) =>
            `<li id="step-${index + 1}"><strong>${escapeHtml(step.name)}</strong><p>${escapeHtml(step.text)}</p></li>`,
        )
        .join('\n')}
    </ol>
    <p class="sub">${isZh ? '步骤与页面下方 FAQ、正文证据表一致；先按顺序核查，再回到原文确认语境。' : 'These steps match the evidence table and FAQ below. Verify the source paragraph before making a claim.'}</p>
  </section>`
}

function estimateReadingMinutes(article: SiteArticleSpec, locale: SiteLocale): number {
  const c = article[locale]
  const chunks: string[] = [c.title, c.summaryAnswer]
  for (const s of c.sections) {
    chunks.push(s.heading, ...s.paragraphs, ...(s.bullets ?? []))
  }
  for (const f of c.faq ?? []) {
    chunks.push(f.question, f.answer)
  }
  const combined = chunks.join(' ')
  if (locale === 'zh') {
    return Math.max(2, Math.round(combined.replace(/\s+/g, '').length / 380))
  }
  return Math.max(2, Math.round(combined.trim().split(/\s+/).length / 210))
}

const ARTICLE_VISUALS: Record<
  string,
  {
    src: string
    srcSet: string
    width: number
    height: number
    alt: Record<SiteLocale, string>
    caption: Record<SiteLocale, string>
  }
> = {
  'how-to-check-if-two-papers-are-related': {
    src: '/site-assets/two-paper-connection.png',
    srcSet: '/site-assets/two-paper-connection-1280.webp 1280w, /site-assets/two-paper-connection-1920.webp 1920w',
    width: 1920,
    height: 1080,
    alt: {
      en: 'CiteDuo two-paper connection panel showing ranked hop-by-hop citation paths',
      zh: 'CiteDuo 双论文关联路径面板，按证据强度逐跳解释两篇论文的关联',
    },
    caption: {
      en: 'Example two-paper relation analysis in CiteDuo with explicit evidence badges and alternative paths.',
      zh: 'CiteDuo 双论文关联分析实景：明确标注每跳证据类型并提供备选路线。',
    },
  },
  'citeduo-vs-inciteful-literature-connector': {
    src: '/site-assets/compare.png',
    srcSet: '/site-assets/compare-1280.webp 1280w, /site-assets/compare-1920.webp 1920w',
    width: 1920,
    height: 1080,
    alt: {
      en: 'CiteDuo side-by-side citation graph comparison workspace',
      zh: 'CiteDuo 双论文分屏引文网络对比界面',
    },
    caption: {
      en: 'Side-by-side neighbourhood comparison alongside hop-by-hop connection analysis in CiteDuo.',
      zh: '在 CiteDuo 工作台中同时进行双论文分屏引文邻域对比与逐跳关联分析。',
    },
  },
  'connected-papers-alternatives': {
    src: '/site-assets/network-graph.png',
    srcSet: '/site-assets/network-graph-1280.webp 1280w, /site-assets/network-graph-1920.webp 1920w',
    width: 1920,
    height: 1080,
    alt: {
      en: 'CiteDuo interactive citation network graph with topic clusters and timeline',
      zh: 'CiteDuo 交互式引文网络图与主题聚类时间轴',
    },
    caption: {
      en: 'Interactive citation network view with Louvain topic clusters, edge filters, and publication timeline.',
      zh: '支持 Louvain 主题聚类、边类型筛选与年份时间轴回放的本地优先引文图谱。',
    },
  },
  'how-to-use-citation-networks-in-a-literature-review': {
    src: '/site-assets/network-graph.png',
    srcSet: '/site-assets/network-graph-1280.webp 1280w, /site-assets/network-graph-1920.webp 1920w',
    width: 1920,
    height: 1080,
    alt: {
      en: 'Using citation topic clusters and timeline scrubbing for literature reviews in CiteDuo',
      zh: '在 CiteDuo 中结合主题聚类和时间轴梳理文献综述脉络',
    },
    caption: {
      en: 'Use topic clusters to structure review subsections and timeline scrubbing to separate classics from recent baselines.',
      zh: '用主题簇划分综述小节，用时间轴区分早期奠基工作与近期前沿基线。',
    },
  },
  'verified-two-paper-citation-cases': {
    src: '/site-assets/two-paper-connection.png',
    srcSet: '/site-assets/two-paper-connection-1280.webp 1280w, /site-assets/two-paper-connection-1920.webp 1920w',
    width: 1920,
    height: 1080,
    alt: {
      en: 'Verified two-paper bridge discovery in CiteDuo connecting foundation models across subfields',
      zh: 'CiteDuo 实测双论文跨方向桥梁发现示例',
    },
    caption: {
      en: 'Verified path discovery separates 1-hop direct citations from 2-hop bibliographic coupling bridges.',
      zh: '实测路径分析清晰区分 1 跳直接引用与 2 跳文献耦合桥梁。',
    },
  },
  'citation-chaining-forward-and-backward': {
    src: '/site-assets/reader-translation.png',
    srcSet: '/site-assets/reader-translation-1280.webp 1280w, /site-assets/reader-translation-1920.webp 1920w',
    width: 1920,
    height: 1080,
    alt: {
      en: 'CiteDuo in-app arXiv reader with optional bilingual paragraph translation for verifying citation context',
      zh: 'CiteDuo 内置 arXiv 双语分段阅读器，用于核验引文语境',
    },
    caption: {
      en: 'After backward or forward chaining finds a candidate paper, inspect the citing context directly in the arXiv reader.',
      zh: '完成双向引文链定位后，可在内置 arXiv 阅读器中直接核查原文引文语境。',
    },
  },
  'citeduo-vs-litmaps': {
    src: '/site-assets/compare.png',
    srcSet: '/site-assets/compare-1280.webp 1280w, /site-assets/compare-1920.webp 1920w',
    width: 1920,
    height: 1080,
    alt: {
      en: 'CiteDuo dual-graph workspace comparing two seed papers and their bridge routes',
      zh: 'CiteDuo 双图谱分屏对比与桥接路径分析视图',
    },
    caption: {
      en: 'CiteDuo combines dual-paper neighbourhood comparison with ranked bridge paths in one local SQLite workspace.',
      zh: 'CiteDuo 在单一本地 SQLite 工作台中结合双论文图谱分屏与逐跳路径解释。',
    },
  },
}

const CONTEXTUAL_LINKS: Record<string, { targetId: string; text: Record<SiteLocale, string> }[]> = {
  'how-to-check-if-two-papers-are-related': [
    {
      targetId: 'citation-path-vs-bibliographic-coupling-vs-co-citation',
      text: {
        en: 'Deep dive: Citation Path vs Bibliographic Coupling vs Co-citation',
        zh: '延伸阅读：引用链路、文献耦合与共被引的完整区别',
      },
    },
    {
      targetId: 'verified-two-paper-citation-cases',
      text: {
        en: 'See 3 verified real-world paper pairs (SAM/π0, ALOHA/RDT, OpenVLA/RT-2)',
        zh: '查看 3 组实测双论文案例（SAM/π0、ALOHA/RDT、OpenVLA/RT-2）',
      },
    },
  ],
  'citation-path-vs-bibliographic-coupling-vs-co-citation': [
    {
      targetId: 'how-to-check-if-two-papers-are-related',
      text: {
        en: 'Step-by-step checklist: How to check if two research papers are related',
        zh: '实操清单：四步核验两篇论文是否真正相关',
      },
    },
    {
      targetId: 'citation-chaining-forward-and-backward',
      text: {
        en: 'Apply these signals in backward and forward citation chaining',
        zh: '将这些信号应用到向后追溯与向前追踪引文链',
      },
    },
  ],
  'citeduo-vs-inciteful-literature-connector': [
    {
      targetId: 'connected-papers-alternatives',
      text: {
        en: 'Full landscape: Compare Connected Papers, Inciteful, Litmaps, ResearchRabbit & CiteDuo',
        zh: '生态全景：Connected Papers、Inciteful、Litmaps、ResearchRabbit 与 CiteDuo 横评',
      },
    },
    {
      targetId: 'self-hosting-citeduo',
      text: {
        en: 'Deploy your own local-first instance with Bun + SQLite or Docker',
        zh: '用 Bun + SQLite 或 Docker 搭建本地自托管实例',
      },
    },
  ],
  'connected-papers-alternatives': [
    {
      targetId: 'citeduo-vs-inciteful-literature-connector',
      text: {
        en: 'Head-to-head: CiteDuo vs Inciteful Literature Connector',
        zh: '专题深比：CiteDuo vs Inciteful Literature Connector',
      },
    },
    {
      targetId: 'citeduo-vs-litmaps',
      text: {
        en: 'Head-to-head: CiteDuo vs Litmaps for literature maps',
        zh: '专题深比：CiteDuo vs Litmaps 文献地图工作流对比',
      },
    },
  ],
  'how-to-use-citation-networks-in-a-literature-review': [
    {
      targetId: 'citation-chaining-forward-and-backward',
      text: {
        en: 'Combine network graphs with systematic backward & forward citation chaining',
        zh: '结合双向引文链系统化推进文献综述',
      },
    },
    {
      targetId: 'verified-two-paper-citation-cases',
      text: {
        en: 'Walk through 3 cross-subfield bridge examples in action',
        zh: '实战演练：3 组跨方向桥梁论文发现案例',
      },
    },
  ],
  'self-hosting-citeduo': [
    {
      targetId: 'connected-papers-alternatives',
      text: {
        en: 'Compare self-hosted CiteDuo against cloud-only literature mapping tools',
        zh: '对比自托管 CiteDuo 与纯云端文献图谱工具',
      },
    },
    {
      targetId: 'how-to-check-if-two-papers-are-related',
      text: {
        en: 'Once deployed, run your first two-paper relation verification',
        zh: '部署完成后，立即上手第一次双论文关系核验',
      },
    },
  ],
  'verified-two-paper-citation-cases': [
    {
      targetId: 'how-to-check-if-two-papers-are-related',
      text: {
        en: 'Read the 4-tier evidence rubric behind these verified cases',
        zh: '了解这些实测案例背后的四级证据核验方法',
      },
    },
    {
      targetId: 'citation-path-vs-bibliographic-coupling-vs-co-citation',
      text: {
        en: 'Why SAM/π0 surfaces as bibliographic coupling instead of direct citation',
        zh: '理解为何 SAM/π0 表现为文献耦合而非直接引用',
      },
    },
  ],
  'citation-chaining-forward-and-backward': [
    {
      targetId: 'how-to-use-citation-networks-in-a-literature-review',
      text: {
        en: 'Turn chained papers into a structured literature review outline',
        zh: '如何把引文链扩展结果整理成文献综述提纲',
      },
    },
    {
      targetId: 'citation-path-vs-bibliographic-coupling-vs-co-citation',
      text: {
        en: 'Distinguish citation chains from bibliographic coupling and co-citation',
        zh: '辨析引用链路、文献耦合与共被引的适用时机',
      },
    },
  ],
  'citeduo-vs-litmaps': [
    {
      targetId: 'connected-papers-alternatives',
      text: {
        en: 'See how both compare alongside Connected Papers, ResearchRabbit, and Inciteful',
        zh: '横向查看 Connected Papers、ResearchRabbit 与 Inciteful 的定位差异',
      },
    },
    {
      targetId: 'self-hosting-citeduo',
      text: {
        en: 'Self-host CiteDuo locally without cloud subscriptions or rate walls',
        zh: '无需云端订阅：本地自托管部署 CiteDuo 完整指南',
      },
    },
  ],
}

const THEME_INIT_SCRIPT = `<script data-theme-init>(function(){try{var t=localStorage.getItem('citeduo_theme');if(t==='dark'||t==='light'){document.documentElement.setAttribute('data-theme',t);if(t==='dark')document.documentElement.classList.add('dark');}else{document.documentElement.setAttribute('data-theme','light');}}catch(_){document.documentElement.setAttribute('data-theme','light');}})();</script>`

const SITE_CSS = `
:root{
  --bg:#fcfbf8;
  --surface:#ffffff;
  --surface-alt:#f5f2eb;
  --header-bg:rgba(252,251,248,.9);
  --line:#e7e2d8;
  --line-soft:#efebe2;
  --ink:#18181b;
  --body:#44403c;
  --muted:#6b655e;
  --accent:#0f766e;
  --accent-hover:#115e59;
  --accent-bg:rgba(15,118,110,.075);
  --accent-border:rgba(15,118,110,.22);
  --blue:#1d4ed8;
  --blue-bg:rgba(29,78,216,.075);
  --link:#1d4ed8;
  --link-hover:#1e40af;
  --code-bg:#1c1917;
  --code-ink:#f5f5f4;
  --mark-bg:#142322;
  --mark-line:#e7e5e4;
  --shadow-subtle:0 1px 2px rgba(24,24,27,.04),0 6px 20px rgba(24,24,27,.035);
  --ev-ref:#0f766e;
  --ev-cit:#047857;
  --ev-coup:#1d4ed8;
  --ev-rel:#b45309;
  --ev-sem:#6d28d9;
  --font-serif:"Source Serif 4","Iowan Old Style","Palatino Linotype",Georgia,"Noto Serif SC","Songti SC",serif;
  --font-sans:ui-sans-serif,system-ui,-apple-system,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;
  --font-mono:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,"Liberation Mono",monospace;
  color-scheme:light;
}
[data-theme="dark"]{
  --bg:#090e19;
  --surface:#0f172a;
  --surface-alt:#131f35;
  --header-bg:rgba(9,14,25,.9);
  --line:#1f2d45;
  --line-soft:#172236;
  --ink:#f8fafc;
  --body:#cbd5e1;
  --muted:#94a3b8;
  --accent:#34d399;
  --accent-hover:#10b981;
  --accent-bg:rgba(52,211,153,.11);
  --accent-border:rgba(52,211,153,.28);
  --blue:#60a5fa;
  --blue-bg:rgba(96,165,250,.12);
  --link:#7dd3fc;
  --link-hover:#bae6fd;
  --code-bg:#050914;
  --code-ink:#e2e8f0;
  --mark-bg:#070c16;
  --mark-line:#e5e7eb;
  --shadow-subtle:0 6px 24px rgba(0,0,0,.34);
  --ev-ref:#34d399;
  --ev-cit:#10b981;
  --ev-coup:#60a5fa;
  --ev-rel:#fbbf24;
  --ev-sem:#a78bfa;
  color-scheme:dark;
}
*{box-sizing:border-box}
html,body{margin:0;padding:0}
html{scroll-behavior:smooth}
body{
  background:var(--bg);
  color:var(--ink);
  font:.96875rem/1.68 var(--font-sans);
  min-height:100vh;
  -webkit-font-smoothing:antialiased;
  transition:background-color .18s ease,color .18s ease;
}
a{color:var(--link);text-decoration:none;text-underline-offset:3px}
a:hover{color:var(--link-hover);text-decoration:underline}
a:focus-visible,button:focus-visible,summary:focus-visible{
  outline:2px solid var(--accent);outline-offset:2px;border-radius:.3rem;
}
.skip-link{
  position:absolute;left:-999px;top:0;z-index:50;
  background:var(--accent);color:#fff;padding:.6rem 1rem;font-weight:600;border-radius:0 0 .45rem 0;
}
.skip-link:focus{left:0}
.wrap{width:100%;max-width:70rem;margin:0 auto;padding:0 1.15rem}

/* Minimal editorial header */
.site-header{
  border-bottom:1px solid var(--line-soft);
  background:var(--header-bg);
  backdrop-filter:blur(10px);
  -webkit-backdrop-filter:blur(10px);
  position:sticky;top:0;z-index:30;
}
.nav{display:flex;align-items:center;justify-content:space-between;gap:.75rem;padding:.4rem 0;position:relative}
.brand{
  display:inline-flex;align-items:center;gap:.55rem;min-height:2.75rem;
  font-family:var(--font-serif);font-weight:700;font-size:1.18rem;color:var(--ink);letter-spacing:-.02em;
}
.brand:hover{color:var(--ink);text-decoration:none}
.brand-mark{display:block;flex:none;border-radius:.4rem}
.nav-links{display:flex;align-items:center;gap:.15rem;flex-wrap:wrap;font-size:.875rem}
.nav-links a{
  display:inline-flex;align-items:center;min-height:2.75rem;padding:0 .6rem;border-radius:.4rem;
  color:var(--muted);font-weight:500;transition:color .14s;
}
.nav-links a:hover{color:var(--ink);text-decoration:none}
.nav-links a.active{color:var(--accent);font-weight:600}
.nav-actions{display:flex;align-items:center;gap:.45rem;margin-left:.45rem;padding-left:.65rem;border-left:1px solid var(--line-soft)}
.theme-toggle{
  display:inline-flex;align-items:center;justify-content:center;
  min-width:2.75rem;min-height:2.75rem;padding:0;
  border:1px solid transparent;border-radius:.45rem;
  background:transparent;color:var(--muted);cursor:pointer;
  transition:color .14s,background-color .14s,border-color .14s;
}
.theme-toggle:hover{color:var(--ink);background:var(--surface-alt);border-color:var(--line)}
.theme-toggle .ico-sun{display:none}
.theme-toggle .ico-moon{display:block}
[data-theme="dark"] .theme-toggle .ico-sun{display:block}
[data-theme="dark"] .theme-toggle .ico-moon{display:none}
.mobile-controls{display:flex;align-items:center;gap:.35rem;margin-left:auto}
.mobile-menu{display:block;position:relative}
.mobile-menu summary{
  display:inline-flex;align-items:center;justify-content:center;
  min-height:2.75rem;padding:0 .85rem;border:1px solid var(--line);border-radius:.45rem;
  background:var(--surface);color:var(--ink);font-weight:600;font-size:.85rem;cursor:pointer;list-style:none;
}
.mobile-menu summary::-webkit-details-marker{display:none}
.mobile-menu[open] summary{border-color:var(--accent);color:var(--accent)}
.mobile-menu:not([open]) .mobile-nav{display:none}
.mobile-nav{
  position:fixed;top:4.05rem;left:1rem;right:1rem;width:auto;
  display:flex;flex-direction:column;gap:.12rem;padding:.55rem;
  background:var(--surface);border:1px solid var(--line);border-radius:.7rem;
  box-shadow:var(--shadow-subtle);z-index:40;
}
.mobile-nav a{display:flex;align-items:center;min-height:2.75rem;padding:0 .75rem;border-radius:.4rem;color:var(--ink);font-weight:500}
.mobile-nav a.active{color:var(--accent);background:var(--accent-bg);font-weight:600}
.mobile-nav a:hover{background:var(--surface-alt);text-decoration:none}
.mobile-nav .btn{margin-top:.35rem;justify-content:center;width:100%}
.desktop-nav{display:none}

/* Featherweight buttons */
.btn{
  display:inline-flex;align-items:center;justify-content:center;gap:.4rem;
  min-height:2.75rem;border-radius:.5rem;padding:.55rem .95rem;
  font-weight:600;font-size:.875rem;border:1px solid var(--line);
  background:var(--surface);color:var(--ink);text-decoration:none;cursor:pointer;
  white-space:nowrap;transition:border-color .14s,background-color .14s,color .14s;
}
.btn:hover{border-color:var(--accent-border);background:var(--surface-alt);color:var(--ink);text-decoration:none}
.btn.primary{background:var(--accent);border-color:var(--accent);color:#fff}
[data-theme="dark"] .btn.primary{background:#059669;border-color:#10b981;color:#fff}
.btn.primary:hover{background:var(--accent-hover);border-color:var(--accent-hover);color:#fff}
[data-theme="dark"] .btn.primary:hover{background:#10b981;border-color:#34d399;color:#052e16}
.btn.text-link{
  border-color:transparent;background:transparent;color:var(--muted);padding:.55rem .55rem;
}
.btn.text-link:hover{color:var(--ink);background:var(--surface-alt);border-color:transparent}
.btn.sm{min-height:2.75rem;padding:.4rem .75rem;font-size:.825rem}

/* F-Pattern Top Bar: Airy Hero */
.hero{padding:2.25rem 0 2.1rem}
.hero-grid{display:grid;grid-template-columns:1fr;gap:2rem;align-items:center}
.kicker{
  display:inline-flex;align-items:center;gap:.45rem;
  font-size:.76rem;font-weight:600;letter-spacing:.05em;text-transform:uppercase;
  color:var(--accent);margin-bottom:.75rem;
}
.kicker::before{content:"";width:.45rem;height:.45rem;border-radius:99px;background:var(--accent)}
h1{
  font-family:var(--font-serif);
  font-size:clamp(1.85rem,4.6vw,2.72rem);line-height:1.16;letter-spacing:-.025em;
  margin:0 0 .9rem;color:var(--ink);max-width:38rem;font-weight:700;
}
.lead{font-size:.98rem;line-height:1.68;color:var(--body);max-width:36rem;margin:0 0 1.35rem}
.cta-row{display:flex;gap:.55rem;flex-wrap:wrap;align-items:center}
.cta-row .btn{flex:1 1 100%}
.trust-line{
  display:flex;flex-wrap:wrap;gap:.35rem .9rem;margin-top:1.1rem;
  font-size:.8rem;color:var(--muted);
}
.trust-line span{display:inline-flex;align-items:center;gap:.35rem}
.trust-line span::before{content:"·";color:var(--accent);font-weight:700}
.trust-line span:first-child::before{display:none}

.hero-visual{
  background:var(--surface);border:1px solid var(--line);border-radius:.75rem;
  padding:.85rem .85rem .5rem;box-shadow:var(--shadow-subtle);
}
.diagram-head{
  display:flex;align-items:center;justify-content:space-between;gap:.5rem;
  padding:0 .35rem .55rem;margin-bottom:.25rem;border-bottom:1px solid var(--line-soft);
  font-size:.78rem;
}
.diagram-caption{color:var(--muted);font-weight:600}
.diagram-score{font-family:var(--font-mono);font-weight:700;color:var(--accent)}
.path-svg{display:block;width:100%;height:auto}

/* Editorial Hairline Sections */
section{padding:2.25rem 0}
.section-band{border-top:1px solid var(--line-soft)}
h2{
  font-family:var(--font-serif);
  font-size:clamp(1.32rem,3.2vw,1.62rem);line-height:1.25;letter-spacing:-.02em;
  color:var(--ink);margin:0 0 .5rem;font-weight:700;
}
h3{font-size:1rem;line-height:1.38;color:var(--ink);margin:0 0 .35rem;font-weight:650}
.sub{color:var(--muted);margin:0 0 1.2rem;max-width:44rem;font-size:.92rem;line-height:1.62}
.section-head{margin-bottom:1.35rem}
.section-head .sub{margin-bottom:0}

/* F-Pattern 2nd Horizontal Bar: Lightweight Example Strip */
.examples-strip{display:grid;grid-template-columns:1fr;gap:1.5rem}
.ex-item{
  display:flex;flex-direction:column;justify-content:space-between;gap:.75rem;
  padding-top:1rem;border-top:1px solid var(--line);min-width:0;
}
.ex-kind{
  font-size:.72rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;
  color:var(--accent);margin-bottom:.3rem;display:inline-block;
}
.ex-kind.blue{color:var(--blue)}
.ex-pair{
  font-size:.82rem;color:var(--body);margin:.45rem 0;line-height:1.48;
  padding-left:.7rem;border-left:2px solid var(--line);overflow-wrap:anywhere;
}
.ex-pair div + div{margin-top:.2rem}
.ex-pair strong{color:var(--muted);font-family:var(--font-mono);font-size:.76rem;margin-right:.35rem}
.ex-summary{margin:.4rem 0 0;font-size:.875rem;color:var(--muted);line-height:1.56}
.inline-cta{
  display:inline-flex;align-items:center;min-height:2.75rem;
  font-size:.875rem;font-weight:600;color:var(--accent);
}
.inline-cta:hover{color:var(--accent-hover);text-decoration:underline}

/* Clean Frameless Screenshots */
.shots-grid{display:grid;grid-template-columns:1fr;gap:1.4rem}
.shot{margin:0}
.shot-trigger{
  display:block;width:100%;padding:0;margin:0;border:1px solid var(--line);
  border-radius:.65rem;overflow:hidden;background:var(--surface);cursor:zoom-in;
  box-shadow:var(--shadow-subtle);transition:border-color .16s;
}
.shot-trigger:hover{border-color:var(--accent-border)}
.shot img{display:block;width:100%;height:auto}
.shot figcaption{
  padding:.55rem .15rem 0;font-size:.84rem;color:var(--muted);
  display:flex;align-items:baseline;justify-content:space-between;gap:.75rem;
}
.zoom-hint{flex:none;font-size:.76rem;color:var(--accent);font-weight:600}
dialog.lightbox{
  max-width:min(94vw,76rem);max-height:92vh;padding:0;border:1px solid var(--line);
  border-radius:.75rem;background:var(--surface);color:var(--ink);box-shadow:var(--shadow-subtle);
}
dialog.lightbox::backdrop{background:rgba(9,14,25,.76);backdrop-filter:blur(4px)}
.lightbox-bar{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:.6rem 1rem;border-bottom:1px solid var(--line);background:var(--surface-alt);font-size:.86rem}
.lightbox-body{padding:.65rem;overflow:auto;max-height:calc(92vh - 4rem)}
.lightbox-body img{display:block;max-width:100%;height:auto;border-radius:.4rem;margin:0 auto}

/* F-Pattern Left-Rail Split */
.f-split{display:grid;grid-template-columns:1fr;gap:1.5rem;align-items:start}
.f-rail h2{margin-bottom:.45rem}
.f-rail .sub{margin-bottom:0;font-size:.9rem}

/* Hairline Editorial Lists (zero heavy boxes) */
.ed-rows{display:grid;gap:0}
.ed-row{
  display:grid;grid-template-columns:1fr;gap:.2rem;
  padding:.95rem 0;border-top:1px solid var(--line-soft);
}
.ed-row:first-child{border-top:0;padding-top:0}
.ed-row-num{display:grid;grid-template-columns:2.2rem minmax(0,1fr);gap:.65rem;align-items:baseline}
.step-idx{font-family:var(--font-mono);font-size:.82rem;font-weight:700;color:var(--accent)}
.ed-row p{margin:.2rem 0 0;color:var(--body);font-size:.9rem;line-height:1.6}

/* Sleek Compact Evidence Scale */
.evidence-strip{margin-top:1.6rem;padding-top:1.35rem;border-top:1px solid var(--line)}
.evidence-head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:.5rem;margin-bottom:.85rem}
.evidence-head h3{margin:0;font-size:.95rem}
.evidence-note{font-size:.78rem;color:var(--muted);font-family:var(--font-mono)}
.ev-list{display:grid;gap:.65rem}
.ev-row{display:grid;grid-template-columns:1fr;gap:.25rem;padding:.45rem 0;border-bottom:1px solid var(--line-soft)}
.ev-row:last-child{border-bottom:0}
.ev-meta{display:flex;flex-wrap:wrap;align-items:baseline;gap:.15rem .6rem}
.ev-name{display:inline-flex;align-items:center;gap:.4rem;font-size:.88rem;font-weight:650;color:var(--ink)}
.ev-dot{width:.48rem;height:.48rem;border-radius:99px;display:inline-block}
.ev-desc{font-size:.82rem;color:var(--muted)}
.ev-meter{display:flex;align-items:center;gap:.6rem}
.ev-track{flex:1;height:.3rem;background:var(--surface-alt);border-radius:999px;overflow:hidden}
.ev-fill{display:block;height:100%;border-radius:999px}
.ev-score{font-family:var(--font-mono);font-weight:700;font-size:.82rem;min-width:2.3rem;text-align:right}

/* Clean Typographic Fit & Limits */
.fit-cols{display:grid;grid-template-columns:1fr;gap:1.5rem}
.fit-col h3{font-size:.92rem;margin-bottom:.6rem;display:flex;align-items:center;gap:.45rem}
.fit-col.good h3::before{content:"✓";color:var(--accent);font-weight:700}
.fit-col.caution h3::before{content:"—";color:var(--muted);font-weight:700}
.clean-list{margin:0;padding-left:1.1rem;color:var(--body);font-size:.9rem;line-height:1.62}
.clean-list li{margin-bottom:.5rem}
.limits-block{margin-top:1.5rem;padding-top:1.25rem;border-top:1px solid var(--line-soft)}
.limits-block h3{font-size:.92rem;margin-bottom:.6rem;color:var(--muted);text-transform:uppercase;letter-spacing:.04em}

/* Flat Hairline FAQ */
.faq-list{display:grid;gap:0;border-top:1px solid var(--line-soft)}
.faq-list details{border-bottom:1px solid var(--line-soft);padding:.15rem 0}
.faq-list summary{
  display:flex;align-items:center;justify-content:space-between;gap:.75rem;
  min-height:2.95rem;cursor:pointer;color:var(--ink);font-weight:600;font-size:.95rem;list-style:none;
}
.faq-list summary::-webkit-details-marker{display:none}
.faq-list summary::after{content:"+";flex:none;font-size:1.2rem;font-weight:400;color:var(--accent)}
.faq-list details[open] summary::after{content:"−"}
.faq-list p{margin:0 0 .95rem;color:var(--body);font-size:.91rem;line-height:1.65;max-width:44rem}

/* F-Pattern Resource Hub + Scannable Article Index */
.hub-links{display:flex;flex-wrap:wrap;gap:.45rem;margin-top:.85rem}
.hub-pill{
  display:inline-flex;align-items:center;min-height:2.75rem;padding:0 .8rem;
  border:1px solid var(--line);border-radius:.45rem;background:var(--surface);
  color:var(--ink);font-size:.83rem;font-weight:600;
}
.hub-pill:hover{border-color:var(--accent-border);color:var(--accent);text-decoration:none}
.article-index{display:grid;gap:0;border-top:1px solid var(--line-soft)}
.article-row{
  display:flex;flex-direction:column;gap:.2rem;
  padding:.9rem 0;border-bottom:1px solid var(--line-soft);
}
.article-row-head{display:flex;align-items:baseline;justify-content:space-between;gap:.75rem}
.article-row-title{
  display:inline-flex;align-items:center;min-height:2.75rem;
  color:var(--ink);font-weight:650;font-size:.96rem;
}
.article-row-title:hover{color:var(--accent);text-decoration:none}
.article-row-tag{font-size:.73rem;font-weight:600;color:var(--muted);flex:none;text-transform:uppercase;letter-spacing:.04em}
.article-row p{margin:0;font-size:.87rem;color:var(--muted);line-height:1.55;max-width:42rem}

/* Quiet Editorial Star Callout */
.star-strip{
  display:flex;flex-direction:column;gap:1rem;
  padding:1.5rem;border:1px solid var(--accent-border);border-radius:.75rem;
  background:var(--accent-bg);
}
.star-strip h2{margin-bottom:.35rem;font-size:1.35rem}
.star-strip .sub{margin:0;color:var(--body);font-size:.92rem}

/* Article / Category / About Pages */
.article-layout{display:grid;grid-template-columns:1fr;gap:2rem;padding:1.75rem 0 2.25rem}
.article-shell{max-width:45rem;min-width:0}
.article-shell-solo{max-width:54rem;padding:1.75rem 0 2.25rem}
.toc-desktop{display:none}
.toc-mobile{border-top:1px solid var(--line-soft);border-bottom:1px solid var(--line-soft);padding:.2rem 0;margin:1rem 0 1.4rem}
.toc-mobile summary{display:flex;align-items:center;justify-content:space-between;min-height:2.75rem;cursor:pointer;font-weight:600;font-size:.88rem;color:var(--ink);list-style:none}
.toc-mobile summary::-webkit-details-marker{display:none}
.toc-mobile summary::after{content:"+";color:var(--accent)}
.toc-mobile[open] summary::after{content:"−"}
.toc-list{list-style:none;margin:.3rem 0 .5rem;padding:0;display:grid;gap:.1rem}
.toc-list a{display:flex;align-items:center;min-height:2.25rem;padding:.2rem 0;font-size:.84rem;color:var(--muted)}
.toc-list a:hover{color:var(--accent);text-decoration:none}
.answer-box{
  background:var(--accent-bg);border-left:3px solid var(--accent);
  border-radius:0 .5rem .5rem 0;padding:.95rem 1.15rem;margin:1.2rem 0 1.45rem;
  color:var(--ink);font-size:.97rem;line-height:1.68;overflow-wrap:anywhere;
}
.meta-line{display:flex;flex-wrap:wrap;gap:.25rem .6rem;align-items:center;font-size:.84rem;color:var(--muted);margin-bottom:1rem}
.article-sec{margin:2rem 0}
section[id],li[id]{scroll-margin-top:4.75rem}
.article-sec p{color:var(--body);margin:0 0 .9rem}
.article-sec ul{padding-left:1.25rem;color:var(--body)}
.article-sec li{margin-bottom:.5rem}
.article-figure{margin:1.5rem 0}
.context-links{border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:1rem 0;margin:1.65rem 0}
.context-links strong{display:block;font-size:.76rem;text-transform:uppercase;letter-spacing:.06em;color:var(--accent);margin-bottom:.45rem}
.context-links ul{margin:0;padding-left:1.1rem}
.context-links li{margin:.3rem 0}
.context-links a{font-weight:600;font-size:.92rem}

/* Editorial Booktabs Tables */
.table-wrap{overflow-x:auto;margin:1.1rem 0;-webkit-overflow-scrolling:touch}
table{width:100%;border-collapse:collapse;background:transparent;font-size:.88rem;border-top:2px solid var(--ink);border-bottom:1.5px solid var(--ink)}
th,td{text-align:left;padding:.7rem .75rem;border-bottom:1px solid var(--line-soft);vertical-align:top;color:var(--body)}
th{color:var(--ink);font-weight:700;border-bottom:1px solid var(--line)}
tr:last-child td{border-bottom:0}

.code-block{position:relative;margin:1rem 0}
.code-copy{
  position:absolute;top:.5rem;right:.5rem;z-index:2;
  min-height:2.1rem;padding:.2rem .6rem;border-radius:.35rem;
  border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.08);
  color:#f5f5f4;font-size:.74rem;font-weight:600;cursor:pointer;
}
.code-copy:hover{background:rgba(255,255,255,.18)}
pre{
  background:var(--code-bg);border:1px solid var(--line);border-radius:.6rem;
  padding:.95rem 1.05rem;padding-right:4.6rem;overflow-x:auto;color:var(--code-ink);
  font-family:var(--font-mono);font-size:.81rem;line-height:1.55;-webkit-overflow-scrolling:touch;margin:0;
}
.breadcrumbs{display:flex;flex-wrap:wrap;align-items:center;gap:.2rem;font-size:.84rem;color:var(--muted);margin-bottom:.7rem}
.breadcrumbs a{display:inline-flex;align-items:center;min-height:2.75rem;padding:0 .2rem}
.howto-list{padding-left:1.35rem;color:var(--body)}
.howto-list li{margin-bottom:.9rem}
.howto-list strong{color:var(--ink)}
.howto-list p{margin:.2rem 0 0}
.related-strip{display:grid;grid-template-columns:1fr;gap:1.25rem;margin-top:1rem}
.related-item{padding-top:.85rem;border-top:1px solid var(--line-soft)}
.related-item a{display:inline-flex;align-items:center;min-height:2.75rem;color:var(--ink);font-weight:650}
.related-item a:hover{color:var(--accent);text-decoration:none}
.related-item p{margin:.15rem 0 0;font-size:.86rem;color:var(--muted)}

/* Quiet Minimal Footer */
.site-footer{
  border-top:1px solid var(--line-soft);
  padding:2rem 0 2.25rem;margin-top:2.5rem;color:var(--muted);font-size:.84rem;
}
.site-footer a{display:inline-flex;align-items:center;min-height:2.75rem;color:var(--muted)}
.site-footer a:hover{color:var(--accent)}
.footer-grid{display:flex;flex-direction:column;gap:1rem}
.footer-brand{display:flex;align-items:center;gap:.5rem;margin-bottom:.3rem;color:var(--ink);font-family:var(--font-serif);font-size:1.02rem;font-weight:700}
.footer-grid .nav-links{display:grid;grid-template-columns:repeat(auto-fit,minmax(8rem,1fr));gap:0 .85rem;width:100%}
.footer-grid .nav-links a{display:flex;align-items:center;justify-content:center;min-width:2.75rem;min-height:2.75rem;padding:0 .25rem;border-bottom:1px solid var(--line-soft)}
.footer-grid .nav-links a:last-child{border-bottom:0}
.footer-icp{margin-top:1.15rem;padding-top:.85rem;border-top:1px solid var(--line-soft);text-align:center;font-size:.8rem;color:var(--muted)}
.footer-icp a{display:inline-flex;align-items:center;justify-content:center;min-height:2.75rem;padding:0 .5rem;color:var(--muted)}

@media(max-width:39.9375rem){
  .table-wrap{overflow:visible}
  .table-wrap table,.table-wrap tbody,.table-wrap tr,.table-wrap td{display:block;width:100%}
  .table-wrap table{border:0}
  .table-wrap thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
  .table-wrap tr{border-top:1px solid var(--line);padding:.6rem 0}
  .table-wrap td{border:0;padding:.28rem 0}
  .table-wrap td::before{content:attr(data-label);display:block;color:var(--muted);font-size:.72rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;margin-bottom:.1rem}
}
@media(min-width:40rem){
  .wrap{padding:0 1.5rem}
  .hero{padding:2.85rem 0 2.35rem}
  .cta-row .btn{flex:0 1 auto}
  .shots-grid,.fit-cols{grid-template-columns:repeat(2,minmax(0,1fr))}
  .related-strip{grid-template-columns:repeat(2,minmax(0,1fr))}
  .footer-grid{flex-direction:row;justify-content:space-between;align-items:flex-start}
  .footer-grid .nav-links{width:auto;display:flex;flex-wrap:wrap;gap:.1rem .75rem}
  .footer-grid .nav-links a{min-height:2.75rem;border-bottom:0;padding:0 .2rem}
  .article-layout,.article-shell-solo{padding:2.25rem 0}
}
@media(min-width:48rem){
  .mobile-controls{display:none}
  .desktop-nav{display:flex}
  .nav{flex-wrap:nowrap}
  .hero .cta-row{flex-wrap:nowrap}
  .examples-strip{grid-template-columns:repeat(3,minmax(0,1fr));gap:0}
  .ex-item{padding:1rem 1.35rem .5rem 0;border-top:1px solid var(--line);border-right:1px solid var(--line-soft)}
  .ex-item:nth-child(2),.ex-item:nth-child(3){padding-left:1.35rem}
  .ex-item:last-child{border-right:0;padding-right:0}
  .star-strip{flex-direction:row;align-items:center;justify-content:space-between;padding:1.5rem 1.85rem}
  .star-strip .cta-row{flex:none;flex-wrap:nowrap}
}
@media(min-width:64rem){
  .hero{padding:3.25rem 0 2.75rem}
  .hero-grid{grid-template-columns:minmax(0,1.12fr) minmax(0,.88fr);gap:2.75rem}
  .f-split{grid-template-columns:minmax(0,17.5rem) minmax(0,1fr);gap:3.25rem}
  .f-rail{position:sticky;top:4.75rem}
  .related-strip{grid-template-columns:repeat(3,minmax(0,1fr))}
  .article-layout{grid-template-columns:minmax(0,1fr) 14.5rem;gap:3.25rem;align-items:start}
  .toc-mobile{display:none}
  .toc-desktop{
    display:block;position:sticky;top:4.75rem;
    border-left:1px solid var(--line-soft);padding-left:1.1rem;
  }
  .toc-desktop h2{font-family:var(--font-sans);font-size:.73rem;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin:0 0 .5rem}
}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
`

function clientBeaconScript(pageEvent: 'landing_view' | 'page_view' | null, locale: SiteLocale, path?: string): string {
  const isZh = locale === 'zh'
  return `<script>
(function(){
  // 营销页可挂在 /papers/ 子路径下；根绝对路径会打到主站而不是本服务。
  var apiBase = (location.pathname === '/papers' || location.pathname.indexOf('/papers/') === 0) ? '/papers' : '';
  if (apiBase) {
    var icon = document.querySelector('link[rel="icon"]');
    if (icon) icon.setAttribute('href', apiBase + '/site-assets/favicon.svg');
  }
  function applyTheme(next){
    document.documentElement.setAttribute('data-theme', next);
    if (next === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    var tc = document.querySelector('meta[name="theme-color"]');
    if (tc) tc.setAttribute('content', next === 'dark' ? '#090e19' : '#fcfbf8');
    try { localStorage.setItem('citeduo_theme', next); } catch(_){}
    var btns = document.querySelectorAll('[data-theme-toggle]');
    for (var i = 0; i < btns.length; i++) btns[i].setAttribute('aria-pressed', next === 'dark' ? 'true' : 'false');
  }
  var initial = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  var initBtns = document.querySelectorAll('[data-theme-toggle]');
  for (var i = 0; i < initBtns.length; i++) initBtns[i].setAttribute('aria-pressed', initial === 'dark' ? 'true' : 'false');

  var analyticsPath = ${JSON.stringify(config.analytics.enabled ? path ?? null : null)};
  var surface = ${JSON.stringify(pageEvent === 'landing_view' ? 'home' : 'content')};
  var growthContext = (${growthContext.toString()});
  function send(ev, meta){
    if (!analyticsPath) return;
    try{
      var session = null;
      try { session = growthContext(analyticsPath, surface, '${locale}', { navigator: navigator, location: location, sessionStorage: sessionStorage, referrer: document.referrer }); } catch(_){}
      if (navigator.globalPrivacyControl === true || navigator.doNotTrack === '1') return;
      var growth = session ? { path: analyticsPath, surface: surface, locale: '${locale}', session: session } : undefined;
      var payload = JSON.stringify({ event: ev, path: analyticsPath, meta: Object.assign({ locale: '${locale}', surface: surface }, meta || {}), growth: growth });
      fetch(apiBase + '/api/analytics/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true, credentials: 'same-origin', referrerPolicy: 'no-referrer' }).catch(function(){});
    }catch(_){}
  }
  if (analyticsPath) send(${JSON.stringify(pageEvent)});
  var finder = document.getElementById('citation-finder');
  if (finder) finder.addEventListener('finder-milestone', function(e){
    var milestone = e.detail;
    if (milestone && ['example_open', 'relation_analysis_started', 'relation_analysis_success', 'relation_analysis_no_path', 'relation_analysis_failed'].includes(milestone.event)) {
      send(milestone.event, { kind: milestone.kind });
    }
  });
  document.addEventListener('click', function(e){
    var target = e.target;
    var toggle = target && target.closest ? target.closest('[data-theme-toggle]') : null;
    if (toggle) {
      var cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(cur === 'dark' ? 'light' : 'dark');
      return;
    }
    var copyBtn = target && target.closest ? target.closest('[data-copy-code]') : null;
    if (copyBtn && navigator.clipboard) {
      var block = copyBtn.closest('.code-block');
      var code = block ? block.querySelector('code') : null;
      if (code) {
        navigator.clipboard.writeText(code.textContent || '').then(function(){
          copyBtn.textContent = ${JSON.stringify(isZh ? '已复制' : 'Copied')};
          setTimeout(function(){ copyBtn.textContent = ${JSON.stringify(isZh ? '复制' : 'Copy')}; }, 1600);
        }).catch(function(){});
      }
      return;
    }
    var zoomBtn = target && target.closest ? target.closest('[data-zoom-src]') : null;
    if (zoomBtn) {
      var dlg = document.getElementById('shot-lightbox');
      if (dlg && typeof dlg.showModal === 'function') {
        var img = dlg.querySelector('img');
        var cap = dlg.querySelector('[data-lightbox-caption]');
        if (img) {
          img.src = zoomBtn.getAttribute('data-zoom-src') || '';
          img.alt = zoomBtn.getAttribute('data-zoom-alt') || '';
        }
        if (cap) cap.textContent = zoomBtn.getAttribute('data-zoom-caption') || '';
        dlg.showModal();
      }
      return;
    }
    var closeBtn = target && target.closest ? target.closest('[data-lightbox-close]') : null;
    if (closeBtn) {
      var d = document.getElementById('shot-lightbox');
      if (d && typeof d.close === 'function') d.close();
      return;
    }
    var el = target && target.closest ? target.closest('[data-track]') : null;
    if (!el) return;
    var kind = el.getAttribute('data-track');
    var placement = el.getAttribute('data-placement') || 'unknown';
    if (kind === 'workspace_open') {
      send('workspace_open', { placement: placement });
    } else if (kind === 'example_open') {
      send('example_open', { pair: el.getAttribute('data-pair') || '', placement: placement });
    } else if (kind === 'star_cta_click') {
      send('star_cta_click', { placement: placement });
      send('github_outbound', { placement: placement });
    } else if (kind === 'github_outbound') {
      send('github_outbound', { placement: placement });
    }
  });
  var dlgEl = document.getElementById('shot-lightbox');
  if (dlgEl) {
    dlgEl.addEventListener('click', function(ev){ if (ev.target === dlgEl && typeof dlgEl.close === 'function') dlgEl.close(); });
  }
  var starEl = document.querySelector('[data-observe-star]');
  if (starEl && 'IntersectionObserver' in window) {
    var seen = false;
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (!seen && entry.isIntersecting) {
          seen = true;
          send('star_cta_view', { placement: starEl.getAttribute('data-observe-star') || 'banner' });
          io.disconnect();
        }
      });
    }, { threshold: 0.35 });
    io.observe(starEl);
  }
})();
</script>`
}

function renderLightboxDialog(locale: SiteLocale): string {
  const isZh = locale === 'zh'
  return `<dialog id="shot-lightbox" class="lightbox" aria-label="${isZh ? '图片放大预览' : 'Screenshot preview'}">
  <div class="lightbox-bar">
    <span data-lightbox-caption></span>
    <button type="button" class="btn sm" data-lightbox-close>${isZh ? '关闭' : 'Close'}</button>
  </div>
  <div class="lightbox-body"><img src="" alt=""></div>
</dialog>`
}

function renderHead(meta: ResolvedPageMeta, jsonLdBlocks: Record<string, unknown>[], extraMeta = ''): string {
  const canonicalUrl = absoluteSiteUrl(meta.canonicalPath)
  const enUrl = absoluteSiteUrl(meta.enPath)
  const zhUrl = absoluteSiteUrl(meta.zhPath)
  const socialImg = absoluteSiteUrl(SITE_FACTS.socialImagePath)
  const ogLocale = meta.locale === 'zh' ? 'zh_CN' : 'en_US'
  const ogLocaleAlt = meta.locale === 'zh' ? 'en_US' : 'zh_CN'
  const socialImgAlt = SITE_FACTS.socialImageAlt[meta.locale]
  const jsonLdHtml = jsonLdBlocks
    .map((block) => `<script type="application/ld+json">${JSON.stringify(block).replace(/</g, '\\u003c')}</script>`)
    .join('\n')

  return `<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#fcfbf8">
<meta name="google-site-verification" content="h2R4V-__NeyES2HKu5yUZrfaoANxaM1f12TYLx_PObE">
<meta name="msvalidate.01" content="1BF7649E3FE3669FE977AAEC1E979E23">
<link rel="icon" href="/site-assets/favicon.svg" type="image/svg+xml">
<title>${escapeHtml(meta.title)}</title>
<meta name="description" content="${escapeHtml(meta.description)}">
<link rel="canonical" href="${escapeHtml(canonicalUrl)}">
<link rel="alternate" hreflang="en" href="${escapeHtml(enUrl)}">
<link rel="alternate" hreflang="zh-Hans" href="${escapeHtml(zhUrl)}">
<link rel="alternate" hreflang="x-default" href="${escapeHtml(enUrl)}">
<meta property="og:type" content="${meta.ogType}">
<meta property="og:site_name" content="${escapeHtml(SITE_FACTS.brandName)}">
<meta property="og:locale" content="${ogLocale}">
<meta property="og:locale:alternate" content="${ogLocaleAlt}">
<meta property="og:title" content="${escapeHtml(meta.title)}">
<meta property="og:description" content="${escapeHtml(meta.description)}">
<meta property="og:url" content="${escapeHtml(canonicalUrl)}">
<meta property="og:image" content="${escapeHtml(socialImg)}">
<meta property="og:image:alt" content="${escapeHtml(socialImgAlt)}">
<meta property="og:image:width" content="${SITE_FACTS.socialImageWidth}">
<meta property="og:image:height" content="${SITE_FACTS.socialImageHeight}">
${meta.ogType === 'article' && meta.publishedAt ? `<meta property="article:published_time" content="${escapeHtml(meta.publishedAt)}">` : ''}
${meta.ogType === 'article' ? `<meta property="article:modified_time" content="${escapeHtml(meta.updatedAt)}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(meta.title)}">
<meta name="twitter:description" content="${escapeHtml(meta.description)}">
<meta name="twitter:image" content="${escapeHtml(socialImg)}">
<meta name="twitter:image:alt" content="${escapeHtml(socialImgAlt)}">
${extraMeta}
${THEME_INIT_SCRIPT}
<style>${SITE_CSS}</style>
${jsonLdHtml}
</head>`
}

function renderHeader(meta: ResolvedPageMeta): string {
  const isZh = meta.locale === 'zh'
  const homeHref = isZh ? '/zh/' : '/'
  const guidesHref = categoryPath('guides', meta.locale)
  const compareHref = categoryPath('compare', meta.locale)
  const docsHref = categoryPath('docs', meta.locale)
  const aboutHref = isZh ? '/zh/about' : '/about'
  const switchHref = isZh ? meta.enPath : meta.zhPath
  const switchLabel = isZh ? 'English' : '简体中文'
  const appHref = buildAppHomeUrl(isZh ? 'header_zh' : 'header_en')
  const githubHref = buildGithubOutboundUrl('header', meta.locale)

  const path = meta.canonicalPath
  const isGuides = path.startsWith('/guides/') || path.startsWith('/zh/guides/')
  const isCompare = path.startsWith('/compare/') || path.startsWith('/zh/compare/')
  const isDocs = path.startsWith('/docs/') || path.startsWith('/zh/docs/')
  const isAbout = path === '/about' || path === '/zh/about'

  const primaryLinks = `
      <a href="${escapeHtml(guidesHref)}"${isGuides ? ' class="active" aria-current="page"' : ''}>${isZh ? '方法指南' : 'Guides'}</a>
      <a href="${escapeHtml(compareHref)}"${isCompare ? ' class="active" aria-current="page"' : ''}>${isZh ? '工具对比' : 'Compare'}</a>
      <a href="${escapeHtml(docsHref)}"${isDocs ? ' class="active" aria-current="page"' : ''}>${isZh ? '自托管文档' : 'Docs'}</a>
      <a href="${escapeHtml(aboutHref)}"${isAbout ? ' class="active" aria-current="page"' : ''}>${isZh ? '关于' : 'About'}</a>
      <a href="${escapeHtml(appHref)}" data-track="workspace_open" data-placement="header">${isZh ? '论文工作台' : 'Workspace'}</a>
      <a href="${escapeHtml(githubHref)}" target="_blank" rel="noopener noreferrer" data-track="github_outbound" data-placement="header">GitHub</a>`
  const switchLink = `<a class="btn sm" href="${escapeHtml(switchHref)}" hreflang="${isZh ? 'en' : 'zh-Hans'}">${switchLabel}</a>`

  return `<a class="skip-link" href="#main-content">${isZh ? '跳到正文内容' : 'Skip to main content'}</a>
<header class="site-header">
  <div class="wrap nav">
    <a class="brand" href="${escapeHtml(homeHref)}">
      ${renderBrandSvg()}
      <span>${escapeHtml(SITE_FACTS.brandName)}</span>
    </a>
    <div class="mobile-controls">
      ${renderThemeToggleButton(meta.locale)}
      <details class="mobile-menu">
        <summary aria-label="${isZh ? '打开导航菜单' : 'Open navigation menu'}">${isZh ? '菜单' : 'Menu'}</summary>
        <nav class="mobile-nav" aria-label="${isZh ? '移动端导航' : 'Mobile navigation'}">
          ${primaryLinks}
          ${switchLink}
        </nav>
      </details>
    </div>
    <nav class="nav-links desktop-nav" aria-label="${isZh ? '主导航' : 'Primary'}">
      ${primaryLinks}
      <div class="nav-actions">
        ${renderThemeToggleButton(meta.locale)}
        ${switchLink}
      </div>
    </nav>
  </div>
</header>`
}

function renderFooter(locale: SiteLocale): string {
  const isZh = locale === 'zh'
  const homeHref = isZh ? '/zh/' : '/'
  const aboutHref = isZh ? '/zh/about' : '/about'
  const guidesHref = categoryPath('guides', locale)
  const compareHref = categoryPath('compare', locale)
  const docsHref = categoryPath('docs', locale)
  return `<footer class="site-footer">
  <div class="wrap">
    <div class="footer-grid">
      <div>
        <div class="footer-brand">${renderBrandSvg()}<span>${escapeHtml(SITE_FACTS.brandName)}</span></div>
        <div>${
          isZh
            ? `本地优先开源学术论文关系探索器（${SITE_FACTS.licenseSpdx} 许可证）`
            : `Open-source, local-first academic paper relation explorer (${SITE_FACTS.licenseSpdx} License)`
        }</div>
        <div style="margin-top:.2rem">${isZh ? '最后更新' : 'Last updated'}: ${SITE_FACTS.lastUpdated} · <a href="${escapeHtml(aboutHref)}">${escapeHtml(SITE_FACTS.maintainer)}</a></div>
      </div>
      <div class="nav-links">
        <a href="${escapeHtml(homeHref)}">${isZh ? '首页' : 'Home'}</a>
        <a href="${escapeHtml(guidesHref)}">${isZh ? '指南' : 'Guides'}</a>
        <a href="${escapeHtml(compareHref)}">${isZh ? '对比' : 'Compare'}</a>
        <a href="${escapeHtml(docsHref)}">${isZh ? '文档' : 'Docs'}</a>
        <a href="${escapeHtml(aboutHref)}">${isZh ? '关于' : 'About'}</a>
        <a href="${escapeHtml(buildAppHomeUrl(isZh ? 'footer_zh' : 'footer_en'))}" data-track="workspace_open" data-placement="footer">${isZh ? '进入应用 (/papers/)' : 'Open App (/papers/)'}</a>
        <a href="/llms.txt">llms.txt</a>
        <a href="/sitemap.xml">Sitemap</a>
        <a href="${escapeHtml(buildGithubOutboundUrl('footer', locale))}" target="_blank" rel="noopener noreferrer" data-track="github_outbound" data-placement="footer">GitHub (${SITE_FACTS.licenseSpdx})</a>
      </div>
    </div>
    ${env.icpBeianNumber ? `<div class="footer-icp"><a target="_blank" rel="noopener noreferrer" href="https://beian.miit.gov.cn/">${escapeHtml(env.icpBeianNumber)}</a></div>` : ''}
  </div>
</footer>`
}

export function renderLandingPage(locale: SiteLocale): string {
  const copy = HOME_COPY[locale]
  const isZh = locale === 'zh'
  const canonicalPath = isZh ? '/zh/' : '/'
  const meta: ResolvedPageMeta = {
    locale,
    htmlLang: isZh ? 'zh-CN' : 'en',
    hreflangSelf: isZh ? 'zh-Hans' : 'en',
    title: copy.metaTitle,
    description: copy.description,
    canonicalPath,
    enPath: '/',
    zhPath: '/zh/',
    updatedAt: SITE_FACTS.lastUpdated,
    ogType: 'website',
  }

  const primaryPair = SITE_FACTS.examplePairs[0]
  const primaryPairHref = buildAppPairUrl(primaryPair)
  const heroStarHref = buildGithubOutboundUrl('hero', locale)
  const bannerStarHref = buildGithubOutboundUrl('value_banner', locale)
  const selfHostHref = isZh ? '/zh/docs/self-hosting-citeduo' : '/docs/self-hosting-citeduo'

  const jsonLd: Record<string, unknown>[] = [
    organizationJsonLd(copy.description),
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      name: SITE_FACTS.brandName,
      url: absoluteSiteUrl(canonicalPath),
      inLanguage: meta.htmlLang,
      description: copy.description,
      publisher: { '@id': ORG_ID },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      '@id': SOFTWARE_ID,
      name: SITE_FACTS.brandName,
      applicationCategory: 'ReferenceApplication',
      applicationSubCategory: 'Literature discovery and citation analysis',
      operatingSystem: 'Linux, macOS, Windows, Docker, Web',
      url: absoluteSiteUrl(canonicalPath),
      codeRepository: SITE_FACTS.githubRepoUrl,
      downloadUrl: SITE_FACTS.githubRepoUrl,
      softwareHelp: absoluteSiteUrl(selfHostHref),
      license: SITE_FACTS.licenseUrl,
      isAccessibleForFree: true,
      sameAs: [SITE_FACTS.githubRepoUrl, SITE_FACTS.maintainerUrl],
      screenshot: absoluteSiteUrl(SITE_FACTS.socialImagePath),
      featureList: SITE_FACTS.featureList,
      inLanguage: ['en', 'zh-Hans'],
      author: { '@id': ORG_ID },
      publisher: { '@id': ORG_ID },
      description: copy.description,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    },
  ]
  const homeFaqJsonLd = faqJsonLd(copy.faq)
  if (homeFaqJsonLd) jsonLd.push(homeFaqJsonLd)

  const examplesHtml = SITE_FACTS.examplePairs
    .map((pair) => {
      const href = buildAppPairUrl(pair)
      const kindLabel =
        pair.expectedKind === 'direct'
          ? isZh
            ? `${pair.expectedHops} 跳直接引用`
            : `${pair.expectedHops}-hop Direct Citation`
          : isZh
            ? `${pair.expectedHops} 跳文献耦合`
            : `${pair.expectedHops}-hop Bibliographic Coupling`
      return `<article class="ex-item">
        <div>
          <span class="ex-kind${pair.expectedKind === 'coupling' ? ' blue' : ''}">${escapeHtml(kindLabel)}</span>
          <h3>${escapeHtml(pair.title[locale])}</h3>
          <div class="ex-pair">
            <div><strong>A</strong>${escapeHtml(pair.fromTitle)}</div>
            <div><strong>B</strong>${escapeHtml(pair.toTitle)}</div>
          </div>
          <p class="ex-summary">${escapeHtml(pair.bridgeSummary[locale])}</p>
        </div>
        <div>
          <a class="inline-cta" href="${escapeHtml(href)}" data-track="example_open" data-pair="${escapeHtml(pair.id)}" data-placement="examples_grid">${escapeHtml(copy.tryPairLabel)}</a>
        </div>
      </article>`
    })
    .join('\n')

  const stepsHtml = copy.steps
    .map(
      (step, index) => `<div class="ed-row">
      <div class="ed-row-num">
        <span class="step-idx">0${index + 1}</span>
        <div>
          <h3>${escapeHtml(step.title.replace(/^\d+\.\s*/, ''))}</h3>
          <p>${escapeHtml(step.body)}</p>
        </div>
      </div>
    </div>`,
    )
    .join('\n')

  const visualsHtml = copy.visuals
    .map(
      (v, index) => `<figure class="shot">
      <button type="button" class="shot-trigger" data-zoom-src="${escapeHtml(v.src)}" data-zoom-alt="${escapeHtml(v.alt)}" data-zoom-caption="${escapeHtml(v.caption)}" aria-label="${escapeHtml(isZh ? `放大查看：${v.caption}` : `Zoom screenshot: ${v.caption}`)}">
        ${renderPicture(v, index === 0)}
      </button>
      <figcaption>
        <span>${escapeHtml(v.caption)}</span>
        <span class="zoom-hint" aria-hidden="true">${isZh ? '点击放大' : 'Zoom ↗'}</span>
      </figcaption>
    </figure>`,
    )
    .join('\n')

  const diffsHtml = copy.diffs
    .map(
      (d) => `<div class="ed-row">
      <h3>${escapeHtml(d.title)}</h3>
      <p>${escapeHtml(d.body)}</p>
    </div>`,
    )
    .join('\n')

  const faqHtml = renderFaqSection(copy.faq, locale, true)

  const hubLinksHtml = (['guides', 'compare', 'docs'] as ArticleCategory[])
    .map((cat) => {
      const href = categoryPath(cat, locale)
      const count = SITE_ARTICLES.filter((a) => a.category === cat).length
      const label =
        cat === 'guides'
          ? isZh ? `方法指南 (${count})` : `Guides (${count})`
          : cat === 'compare'
            ? isZh ? `工具对比 (${count})` : `Compare (${count})`
            : isZh ? `部署文档 (${count})` : `Docs (${count})`
      return `<a class="hub-pill" href="${escapeHtml(href)}">${escapeHtml(label)} →</a>`
    })
    .join('\n')

  const articleIndexHtml = SITE_ARTICLES.map((article) => {
    const item = article[locale]
    const href = articlePath(article, locale)
    const tag =
      article.category === 'guides'
        ? isZh ? '指南' : 'Guide'
        : article.category === 'compare'
          ? isZh ? '对比' : 'Compare'
          : isZh ? '文档' : 'Docs'
    return `<article class="article-row">
      <div class="article-row-head">
        <a class="article-row-title" href="${escapeHtml(href)}">${escapeHtml(item.title)}</a>
        <span class="article-row-tag">${escapeHtml(tag)}</span>
      </div>
      <p>${escapeHtml(item.description)}</p>
    </article>`
  }).join('\n')

  const trustItems = isZh
    ? ['MIT 开源', '单文件 SQLite', '无需账号', 'Semantic Scholar + OpenAlex']
    : ['MIT License', 'Single-file SQLite', 'No Account', 'Semantic Scholar + OpenAlex']

  return `<!doctype html>
<html lang="${meta.htmlLang}">
${renderHead(meta, jsonLd)}
<body>
${renderHeader(meta)}
<main id="main-content" class="wrap">
  <section class="hero">
    <div class="hero-grid">
      <div>
        <div class="kicker">${escapeHtml(copy.eyebrow)}</div>
        <h1>${escapeHtml(copy.h1)}</h1>
        <p class="lead">${escapeHtml(copy.lead)}</p>
        <div class="cta-row">
          <a class="btn primary" href="${escapeHtml(primaryPairHref)}" data-track="example_open" data-pair="${escapeHtml(primaryPair.id)}" data-placement="hero">${escapeHtml(copy.primaryCta)}</a>
          <a class="btn" href="${finderPath(locale)}">${isZh ? '查自己的两篇论文' : 'Check your own two papers'}</a>
          <a class="btn text-link" href="${escapeHtml(heroStarHref)}" target="_blank" rel="noopener noreferrer" data-track="star_cta_click" data-placement="hero">★ ${escapeHtml(copy.secondaryCta)}</a>
        </div>
        <div class="trust-line">
          ${trustItems.map((item) => `<span>${escapeHtml(item)}</span>`).join('')}
        </div>
      </div>
      ${renderHeroDiagram(locale)}
    </div>
  </section>

  <section id="examples" class="section-band">
    <div class="section-head">
      <h2>${escapeHtml(copy.examplesHeading)}</h2>
      <p class="sub">${escapeHtml(copy.examplesSub)}</p>
    </div>
    <div class="examples-strip">
      ${examplesHtml}
    </div>
  </section>

  <section id="screenshots" class="section-band">
    <div class="section-head">
      <h2>${escapeHtml(copy.visualHeading)}</h2>
      <p class="sub">${escapeHtml(copy.visualSub)}</p>
    </div>
    <div class="shots-grid">
      ${visualsHtml}
    </div>
  </section>

  <section id="how-it-works" class="section-band">
    <div class="f-split">
      <div class="f-rail">
        <h2>${escapeHtml(copy.stepsHeading)}</h2>
        <p class="sub">${isZh ? '四步工作流配合五级证据置信度分层，避免把弱语义相似混作引用链。' : 'Four deterministic steps backed by a five-tier evidence scale so similarity never masquerades as citation.'}</p>
      </div>
      <div>
        <div class="ed-rows">${stepsHtml}</div>
        ${renderEvidenceLadder(locale)}
      </div>
    </div>
  </section>

  <section id="differentiators" class="section-band">
    <div class="f-split">
      <div class="f-rail">
        <h2>${escapeHtml(copy.diffHeading)}</h2>
        <p class="sub">${escapeHtml(copy.diffSub)}</p>
      </div>
      <div class="ed-rows">
        ${diffsHtml}
      </div>
    </div>
  </section>

  <section id="fit" class="section-band">
    <div class="f-split">
      <div class="f-rail">
        <h2>${escapeHtml(copy.fitHeading)}</h2>
        <p class="sub">${escapeHtml(copy.limitsHeading)}</p>
      </div>
      <div>
        <div class="fit-cols">
          <div class="fit-col good">
            <h3>${escapeHtml(copy.goodFitTitle)}</h3>
            <ul class="clean-list">${copy.goodFit.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
          </div>
          <div class="fit-col caution">
            <h3>${escapeHtml(copy.notFitTitle)}</h3>
            <ul class="clean-list">${copy.notFit.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
          </div>
        </div>
        <div id="limitations" class="limits-block">
          <h3>${escapeHtml(copy.limitsHeading)}</h3>
          <ul class="clean-list">${copy.limits.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
        </div>
      </div>
    </div>
  </section>

  ${faqHtml}

  <section id="guides" class="section-band">
    <div class="f-split">
      <div class="f-rail">
        <h2>${escapeHtml(copy.resourcesHeading)}</h2>
        <p class="sub">${escapeHtml(copy.resourcesSub)}</p>
        <div class="hub-links">${hubLinksHtml}</div>
      </div>
      <div class="article-index">
        ${articleIndexHtml}
      </div>
    </div>
  </section>

  <section class="section-band">
    <div class="star-strip" data-observe-star="landing_bottom">
      <div>
        <h2>${escapeHtml(copy.starBannerHeading)}</h2>
        <p class="sub">${escapeHtml(copy.starBannerBody)}</p>
      </div>
      <div class="cta-row">
        <a class="btn primary" href="${escapeHtml(bannerStarHref)}" target="_blank" rel="noopener noreferrer" data-track="star_cta_click" data-placement="landing_bottom">★ ${escapeHtml(copy.starBannerButton)}</a>
        <a class="btn" href="${escapeHtml(selfHostHref)}">${escapeHtml(copy.selfHostButton)}</a>
      </div>
    </div>
  </section>
</main>
${renderLightboxDialog(locale)}
${renderFooter(locale)}
${clientBeaconScript('landing_view', locale, meta.canonicalPath)}
</body>
</html>`
}

export function renderArticlePage(article: SiteArticleSpec, locale: SiteLocale): string {
  const isZh = locale === 'zh'
  const content = article[locale]
  const enPath = articlePath(article, 'en')
  const zhPath = articlePath(article, 'zh')
  const canonicalPath = isZh ? zhPath : enPath
  const homePath = isZh ? '/zh/' : '/'
  const catPath = categoryPath(article.category, locale)

  const meta: ResolvedPageMeta = {
    locale,
    htmlLang: isZh ? 'zh-CN' : 'en',
    hreflangSelf: isZh ? 'zh-Hans' : 'en',
    title: content.metaTitle,
    description: content.description,
    canonicalPath,
    enPath,
    zhPath,
    publishedAt: article.publishedAt,
    updatedAt: article.updatedAt,
    ogType: 'article',
  }

  const categoryLabel =
    article.category === 'guides'
      ? isZh ? '方法指南' : 'Guides'
      : article.category === 'compare'
        ? isZh ? '工具对比' : 'Comparisons'
        : isZh ? '部署文档' : 'Documentation'
  const categoryUrl = absoluteSiteUrl(catPath)

  const jsonLd: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      '@id': `${absoluteSiteUrl(canonicalPath)}#article`,
      headline: content.title,
      description: content.description,
      dateModified: article.updatedAt,
      datePublished: article.publishedAt,
      inLanguage: meta.htmlLang,
      mainEntityOfPage: absoluteSiteUrl(canonicalPath),
      isPartOf: { '@id': WEBSITE_ID },
      about: { '@id': SOFTWARE_ID },
      image: [absoluteSiteUrl(SITE_FACTS.socialImagePath)],
      author: {
        '@type': 'Organization',
        '@id': ORG_ID,
        name: SITE_FACTS.maintainer,
        url: absoluteSiteUrl(isZh ? '/zh/about' : '/about'),
        sameAs: [SITE_FACTS.maintainerUrl, SITE_FACTS.githubRepoUrl],
      },
      publisher: {
        '@type': 'Organization',
        '@id': ORG_ID,
        name: SITE_FACTS.brandName,
        url: absoluteSiteUrl('/about'),
        logo: {
          '@type': 'ImageObject',
          url: absoluteSiteUrl(SITE_FACTS.logoPath),
        },
        sameAs: [SITE_FACTS.githubRepoUrl],
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: isZh ? 'CiteDuo 首页' : 'CiteDuo Home',
          item: absoluteSiteUrl(homePath),
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: categoryLabel,
          item: categoryUrl,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: content.title,
          item: absoluteSiteUrl(canonicalPath),
        },
      ],
    },
  ]
  const howToLd = howToJsonLd(content.howTo, canonicalPath)
  if (howToLd) jsonLd.push(howToLd)
  const faqLd = faqJsonLd(content.faq)
  if (faqLd) jsonLd.push(faqLd)
  if (article.id === 'citation-path-vs-bibliographic-coupling-vs-co-citation') {
    jsonLd.push(definedTermsJsonLd(locale, canonicalPath))
  }

  const tocItems: { id: string; label: string }[] = []
  if (content.howTo?.steps.length) {
    tocItems.push({ id: 'step-by-step', label: content.howTo.name })
  }
  content.sections.forEach((sec, index) => {
    tocItems.push({ id: `sec-${index + 1}`, label: sec.heading })
  })
  if (content.faq?.length) {
    tocItems.push({ id: 'faq', label: isZh ? '常见问题' : 'FAQ' })
  }
  tocItems.push({ id: 'sources', label: isZh ? '参考来源' : 'Sources' })

  const tocLinksHtml = tocItems
    .map((item) => `<li><a href="#${escapeHtml(item.id)}">${escapeHtml(item.label)}</a></li>`)
    .join('\n')

  const copyLabel = isZh ? '复制' : 'Copy'
  const sectionsHtml = content.sections
    .map((sec, secIndex) => {
      const paragraphs = sec.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('\n')
      const bullets = sec.bullets
        ? `<ul>${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
        : ''
      const tableSpec = sec.table
      const table = tableSpec
        ? `<div class="table-wrap"><table><thead><tr>${tableSpec.headers
            .map((h) => `<th>${escapeHtml(h)}</th>`)
            .join('')}</tr></thead><tbody>${tableSpec.rows
            .map(
              (r) =>
                `<tr>${r
                  .map(
                    (c, index) =>
                      `<td data-label="${escapeHtml(tableSpec.headers[index] ?? '')}">${escapeHtml(c)}</td>`,
                  )
                  .join('')}</tr>`,
            )
            .join('')}</tbody></table></div>`
        : ''
      const code = sec.code
        ? `<div class="code-block"><button type="button" class="code-copy" data-copy-code>${escapeHtml(copyLabel)}</button><pre><code>${escapeHtml(sec.code)}</code></pre></div>`
        : ''
      return `<section class="article-sec" id="sec-${secIndex + 1}">
        <h2>${escapeHtml(sec.heading)}</h2>
        ${paragraphs}
        ${bullets}
        ${table}
        ${code}
      </section>`
    })
    .join('\n')

  const articleById = new Map(SITE_ARTICLES.map((item) => [item.id, item]))
  const related = article.relatedIds
    .map((id) => articleById.get(id))
    .filter((item): item is SiteArticleSpec => Boolean(item))
  for (const item of SITE_ARTICLES) {
    if (related.length >= 3) break
    if (item.id !== article.id && !related.includes(item)) related.push(item)
  }
  const relatedHtml = related
    .map((item) => {
      const href = articlePath(item, locale)
      return `<article class="related-item">
        <a href="${escapeHtml(href)}">${escapeHtml(item[locale].title)}</a>
        <p>${escapeHtml(item[locale].description)}</p>
      </article>`
    })
    .join('\n')

  const contextualItems = (CONTEXTUAL_LINKS[article.id] ?? [])
    .map((entry) => {
      const target = articleById.get(entry.targetId)
      if (!target) return ''
      return `<li><a href="${escapeHtml(articlePath(target, locale))}">${escapeHtml(entry.text[locale])}</a></li>`
    })
    .filter(Boolean)
    .join('\n')
  const contextualBoxHtml = contextualItems
    ? `<aside class="context-links" aria-label="${isZh ? '专题延伸阅读' : 'Further reading'}">
        <strong>${isZh ? '专题关联阅读' : 'Connected reading in this topic cluster'}</strong>
        <ul>${contextualItems}</ul>
      </aside>`
    : ''

  const articleVisual = ARTICLE_VISUALS[article.id]
  const visualBlockHtml = articleVisual
    ? `<figure class="shot article-figure">
        <button type="button" class="shot-trigger" data-zoom-src="${escapeHtml(articleVisual.src)}" data-zoom-alt="${escapeHtml(articleVisual.alt[locale])}" data-zoom-caption="${escapeHtml(articleVisual.caption[locale])}">
          ${renderPicture({
            src: articleVisual.src,
            srcSet: articleVisual.srcSet,
            sizes: '(max-width: 900px) 100vw, 720px',
            alt: articleVisual.alt[locale],
            width: articleVisual.width,
            height: articleVisual.height,
          })}
        </button>
        <figcaption>
          <span>${escapeHtml(articleVisual.caption[locale])}</span>
          <span class="zoom-hint" aria-hidden="true">${isZh ? '点击放大' : 'Zoom ↗'}</span>
        </figcaption>
      </figure>`
    : article.id === 'citation-path-vs-bibliographic-coupling-vs-co-citation'
      ? renderEvidenceLadder(locale)
      : ''

  const readMins = estimateReadingMinutes(article, locale)
  const howToHtml = renderHowToSection(content.howTo, locale)
  const faqHtml = renderFaqSection(content.faq, locale, false)
  const starHref = buildGithubOutboundUrl(`article_${article.slug}`, locale)
  const isCtaExternal = content.ctaHref.startsWith('http')
  const isSecondaryExternal = content.secondaryCtaHref?.startsWith('http') ?? false
  const ctaTracking = (href: string, placement: string) => {
    const url = new URL(href, SITE_FACTS.canonicalOrigin)
    const app = new URL(SITE_FACTS.appBasePath, SITE_FACTS.canonicalOrigin)
    const repo = new URL(SITE_FACTS.githubRepoUrl)
    const isWorkspace = url.origin === app.origin && url.pathname.replace(/\/+$/, '') === app.pathname.replace(/\/+$/, '')
    const isRepo = url.origin === repo.origin && (url.pathname === repo.pathname || url.pathname.startsWith(`${repo.pathname}/`))
    const kind = isWorkspace ? (url.searchParams.has('from') && url.searchParams.has('to') ? 'example_open' : 'workspace_open') : isRepo ? 'github_outbound' : null
    return kind ? ` data-track="${kind}" data-placement="${placement}"` : ''
  }

  return `<!doctype html>
<html lang="${meta.htmlLang}">
${renderHead(meta, jsonLd)}
<body>
${renderHeader(meta)}
<main id="main-content" class="wrap">
  <div class="article-layout">
    <article class="article-shell">
      <nav class="breadcrumbs" aria-label="Breadcrumb">
        <a href="${escapeHtml(homePath)}">${isZh ? '首页' : 'Home'}</a><span>/</span>
        <a href="${escapeHtml(catPath)}">${escapeHtml(categoryLabel)}</a><span>/</span>
        <span>${escapeHtml(content.title)}</span>
      </nav>
      <div class="kicker">${escapeHtml(content.eyebrow)}</div>
      <h1>${escapeHtml(content.title)}</h1>
      <div class="meta-line">
        <span>${isZh ? '维护者' : 'Maintained by'}: <a href="${escapeHtml(isZh ? '/zh/about' : '/about')}">${escapeHtml(SITE_FACTS.maintainer)}</a></span>
        <span>·</span>
        <span>${isZh ? '发布' : 'Published'}: <time datetime="${escapeHtml(article.publishedAt)}">${escapeHtml(article.publishedAt)}</time></span>
        <span>·</span>
        <span>${isZh ? '更新' : 'Updated'}: <time datetime="${escapeHtml(article.updatedAt)}">${escapeHtml(article.updatedAt)}</time></span>
        <span>·</span>
        <span>${isZh ? `约 ${readMins} 分钟阅读` : `${readMins} min read`}</span>
      </div>

      <div class="answer-box">
        <strong>${isZh ? '核心结论：' : 'Short answer: '}</strong>${escapeHtml(content.summaryAnswer)}
      </div>

      <div class="cta-row" style="margin-bottom:1.35rem">
        <a class="btn primary" href="${escapeHtml(content.ctaHref)}"${isCtaExternal ? ' target="_blank" rel="noopener noreferrer"' : ''}${ctaTracking(content.ctaHref, 'article_top')}>${escapeHtml(content.ctaLabel)}</a>
        ${
          content.secondaryCtaLabel && content.secondaryCtaHref
            ? `<a class="btn" href="${escapeHtml(content.secondaryCtaHref)}"${isSecondaryExternal ? ' target="_blank" rel="noopener noreferrer"' : ''}${ctaTracking(content.secondaryCtaHref, 'article_top_secondary')}>${escapeHtml(content.secondaryCtaLabel)}</a>`
            : ''
        }
      </div>

      <details class="toc-mobile">
        <summary>${isZh ? '本页目录' : 'On this page'}</summary>
        <ul class="toc-list">${tocLinksHtml}</ul>
      </details>

      ${howToHtml}

      ${visualBlockHtml}

      ${sectionsHtml}

      ${contextualBoxHtml}
      ${[
        'how-to-check-if-two-papers-are-related',
        'verified-two-paper-citation-cases',
        'citation-path-vs-bibliographic-coupling-vs-co-citation',
        'citation-chaining-forward-and-backward',
        'connected-papers-alternatives',
      ].includes(article.id)
        ? `<p><a href="${finderPath(locale)}">${isZh ? '用 DOI 或 arXiv ID 查找两篇论文的引用关系' : 'Check your own two papers by DOI or arXiv ID'}</a></p>` : ''}

      ${faqHtml}

      <section class="article-sec" id="sources">
        <h2>${isZh ? '参考资料与可核验来源' : 'References & Verifiable Sources'}</h2>
        <ul>
          ${content.sources
            .map(
              (s) =>
                `<li><a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.label)}</a></li>`,
            )
            .join('')}
        </ul>
      </section>

      <div class="star-strip" data-observe-star="article_${escapeHtml(article.slug)}" style="margin-top:2rem">
        <div>
          <h2>${isZh ? '觉得这篇指南有帮助？' : 'Was this guide useful?'}</h2>
          <p class="sub">${
            isZh
              ? '先在工作台试跑你手头的两篇论文；如果确实省下时间，欢迎在 GitHub 点亮 Star。'
              : 'Try CiteDuo on two papers from your reading list first — and star the repo if it saves you time.'
          }</p>
        </div>
        <div class="cta-row">
          <a class="btn primary" href="${escapeHtml(starHref)}" target="_blank" rel="noopener noreferrer" data-track="star_cta_click" data-placement="article_${escapeHtml(article.slug)}">★ ${isZh ? '点亮 Star' : 'Star on GitHub'}</a>
          <a class="btn" href="${escapeHtml(buildAppHomeUrl(`article_bottom_${locale}`))}" data-track="workspace_open" data-placement="article_bottom">${isZh ? '打开工作台' : 'Workspace'}</a>
        </div>
      </div>
    </article>

    <aside class="toc-desktop" aria-label="${isZh ? '本页目录' : 'Table of contents'}">
      <h2>${isZh ? '本页目录' : 'On this page'}</h2>
      <ul class="toc-list">${tocLinksHtml}</ul>
    </aside>
  </div>

  <section class="section-band">
    <h2>${isZh ? '继续阅读相关指南' : 'Related Guides & Comparisons'}</h2>
    <div class="related-strip">
      ${relatedHtml}
    </div>
  </section>
</main>
${renderLightboxDialog(locale)}
${renderFooter(locale)}
${clientBeaconScript('page_view', locale, meta.canonicalPath)}
</body>
</html>`
}

export function renderCategoryPage(category: ArticleCategory, locale: SiteLocale): string {
  const isZh = locale === 'zh'
  const copy = CATEGORY_COPY[category][locale]
  const enPath = categoryPath(category, 'en')
  const zhPath = categoryPath(category, 'zh')
  const canonicalPath = isZh ? zhPath : enPath
  const homePath = isZh ? '/zh/' : '/'
  const meta: ResolvedPageMeta = {
    locale,
    htmlLang: isZh ? 'zh-CN' : 'en',
    hreflangSelf: isZh ? 'zh-Hans' : 'en',
    title: copy.metaTitle,
    description: copy.description,
    canonicalPath,
    enPath,
    zhPath,
    updatedAt: SITE_FACTS.lastUpdated,
    ogType: 'website',
  }

  const articles = SITE_ARTICLES.filter((article) => article.category === category)
  const rowsHtml = articles
    .map((article) => {
      const item = article[locale]
      const href = articlePath(article, locale)
      return `<article class="article-row">
        <div class="article-row-head">
          <a class="article-row-title" href="${escapeHtml(href)}">${escapeHtml(item.title)}</a>
          <span class="article-row-tag">${escapeHtml(article.updatedAt)}</span>
        </div>
        <p>${escapeHtml(item.description)}</p>
      </article>`
    })
    .join('\n')
  const sectionsHtml = copy.sections
    .map(
      (section) => `<section class="article-sec">
        <h2>${escapeHtml(section.heading)}</h2>
        ${section.paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('\n')}
      </section>`,
    )
    .join('\n')

  const jsonLd: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: copy.h1,
      description: copy.description,
      url: absoluteSiteUrl(canonicalPath),
      inLanguage: meta.htmlLang,
      isPartOf: { '@id': WEBSITE_ID },
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: articles.map((article, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          url: absoluteSiteUrl(articlePath(article, locale)),
          name: article[locale].title,
        })),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: isZh ? 'CiteDuo 首页' : 'CiteDuo Home',
          item: absoluteSiteUrl(homePath),
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: copy.h1,
          item: absoluteSiteUrl(canonicalPath),
        },
      ],
    },
  ]

  return `<!doctype html>
<html lang="${meta.htmlLang}">
${renderHead(meta, jsonLd)}
<body>
${renderHeader(meta)}
<main id="main-content" class="wrap">
  <section class="article-shell-solo">
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href="${escapeHtml(homePath)}">${isZh ? '首页' : 'Home'}</a><span>/</span><span>${escapeHtml(copy.h1)}</span>
    </nav>
    <div class="kicker">${escapeHtml(copy.eyebrow)}</div>
    <h1>${escapeHtml(copy.h1)}</h1>
    <p class="lead">${escapeHtml(copy.lead)}</p>
    <div class="cta-row">
      <a class="btn primary" href="${escapeHtml(buildAppHomeUrl(`category_${category}_${locale}`))}" data-track="workspace_open" data-placement="category">${isZh ? '打开论文工作台' : 'Open paper workspace'}</a>
      <a class="btn" href="${escapeHtml(buildGithubOutboundUrl(`category_${category}`, locale))}" target="_blank" rel="noopener noreferrer" data-track="github_outbound" data-placement="category_${category}">GitHub (${SITE_FACTS.licenseSpdx})</a>
    </div>
    ${sectionsHtml}
  </section>
  <section class="section-band">
    <div class="article-index">
      ${rowsHtml}
    </div>
  </section>
</main>
${renderFooter(locale)}
${clientBeaconScript('page_view', locale, meta.canonicalPath)}
</body>
</html>`
}

export function renderAboutPage(locale: SiteLocale): string {
  const isZh = locale === 'zh'
  const copy = ABOUT_COPY[locale]
  const enPath = '/about'
  const zhPath = '/zh/about'
  const canonicalPath = isZh ? zhPath : enPath
  const homePath = isZh ? '/zh/' : '/'
  const meta: ResolvedPageMeta = {
    locale,
    htmlLang: isZh ? 'zh-CN' : 'en',
    hreflangSelf: isZh ? 'zh-Hans' : 'en',
    title: copy.metaTitle,
    description: copy.description,
    canonicalPath,
    enPath,
    zhPath,
    updatedAt: SITE_FACTS.lastUpdated,
    ogType: 'website',
  }

  const sectionsHtml = copy.sections
    .map((section, idx) => {
      const bullets = section.bullets
        ? `<ul>${section.bullets.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
        : ''
      const ladder = idx === 1 ? renderEvidenceLadder(locale) : ''
      return `<section class="article-sec">
        <h2>${escapeHtml(section.heading)}</h2>
        ${section.paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('\n')}
        ${bullets}
        ${ladder}
      </section>`
    })
    .join('\n')

  const jsonLd: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: copy.h1,
      description: copy.description,
      url: absoluteSiteUrl(canonicalPath),
      inLanguage: meta.htmlLang,
      isPartOf: { '@id': WEBSITE_ID },
      mainEntity: { '@id': ORG_ID },
    },
    organizationJsonLd(copy.description),
    definedTermsJsonLd(locale, canonicalPath),
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: isZh ? 'CiteDuo 首页' : 'CiteDuo Home',
          item: absoluteSiteUrl(homePath),
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: copy.h1,
          item: absoluteSiteUrl(canonicalPath),
        },
      ],
    },
  ]

  return `<!doctype html>
<html lang="${meta.htmlLang}">
${renderHead(meta, jsonLd)}
<body>
${renderHeader(meta)}
<main id="main-content" class="wrap">
  <article class="article-shell-solo">
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href="${escapeHtml(homePath)}">${isZh ? '首页' : 'Home'}</a><span>/</span><span>${isZh ? '关于' : 'About'}</span>
    </nav>
    <div class="kicker">${escapeHtml(copy.eyebrow)}</div>
    <h1>${escapeHtml(copy.h1)}</h1>
    <p class="lead">${escapeHtml(copy.lead)}</p>
    <div class="cta-row">
      <a class="btn primary" href="${escapeHtml(buildAppHomeUrl(`about_workspace_${locale}`))}" data-track="workspace_open" data-placement="about">${escapeHtml(copy.workspaceCta)}</a>
      <a class="btn" href="${escapeHtml(buildGithubOutboundUrl('about', locale))}" target="_blank" rel="noopener noreferrer" data-track="github_outbound" data-placement="about">${escapeHtml(copy.githubCta)}</a>
    </div>
    ${sectionsHtml}
  </article>
</main>
${renderFooter(locale)}
${clientBeaconScript('page_view', locale, meta.canonicalPath)}
</body>
</html>`
}

export function renderNotFoundPage(pathname: string): string {
  const isZh = pathname === '/zh' || pathname.startsWith('/zh/')
  const locale: SiteLocale = isZh ? 'zh' : 'en'
  const htmlLang = isZh ? 'zh-CN' : 'en'
  const title = isZh ? '404 页面不存在 · CiteDuo' : '404 Page Not Found · CiteDuo'
  const heading = isZh ? '找不到你访问的页面（404）' : 'Page not found (404)'
  const body = isZh
    ? '该地址不存在或已被移动。你可以返回 CiteDuo 首页阅读指南，或直接进入交互式论文关系工作台。'
    : 'This URL does not exist on citeduo.com. Return to the CiteDuo home page or open the interactive paper workspace.'

  const headerMeta: ResolvedPageMeta = {
    locale,
    htmlLang,
    hreflangSelf: isZh ? 'zh-Hans' : 'en',
    title,
    description: body,
    canonicalPath: isZh ? '/zh/404' : '/404',
    enPath: '/',
    zhPath: '/zh/',
    updatedAt: SITE_FACTS.lastUpdated,
    ogType: 'website',
  }

  return `<!doctype html>
<html lang="${htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#fcfbf8">
<meta name="google-site-verification" content="h2R4V-__NeyES2HKu5yUZrfaoANxaM1f12TYLx_PObE">
<meta name="msvalidate.01" content="1BF7649E3FE3669FE977AAEC1E979E23">
<link rel="icon" href="/site-assets/favicon.svg" type="image/svg+xml">
<title>${escapeHtml(title)}</title>
<meta name="robots" content="noindex,follow">
${THEME_INIT_SCRIPT}
<style>${SITE_CSS}</style>
</head>
<body>
${renderHeader(headerMeta)}
<main id="main-content" class="wrap" style="padding:4.5rem 1.25rem">
  <div class="kicker">HTTP 404</div>
  <h1>${escapeHtml(heading)}</h1>
  <p class="lead">${escapeHtml(body)}</p>
  <div class="cta-row">
    <a class="btn primary" href="${isZh ? '/zh/' : '/'}">${isZh ? '返回首页' : 'Back to Home'}</a>
    <a class="btn" href="${escapeHtml(buildAppHomeUrl('404'))}">${isZh ? '打开论文工作台 (/papers/)' : 'Open Workspace (/papers/)'}</a>
    <a class="btn text-link" href="${escapeHtml(categoryPath('guides', locale))}">${isZh ? '浏览方法指南 →' : 'Browse Guides →'}</a>
  </div>
</main>
${renderFooter(locale)}
${clientBeaconScript(null, locale)}
</body>
</html>`
}

export function renderFinderPage(locale: SiteLocale): string {
  const copy = FINDER_COPY[locale]
  const isZh = locale === 'zh'
  const prefix = isZh ? '/zh' : ''
  const canonicalPath = finderPath(locale)
  const meta: ResolvedPageMeta = {
    locale, htmlLang: isZh ? 'zh-CN' : 'en', hreflangSelf: isZh ? 'zh-Hans' : 'en',
    title: `${copy.title} | CiteDuo`, description: copy.description,
    canonicalPath, enPath: finderPath('en'), zhPath: finderPath('zh'),
    updatedAt: FINDER_UPDATED_AT, ogType: 'website',
  }
  const base = SITE_FACTS.appBasePath
  const jsonLd = [{
    '@context': 'https://schema.org', '@type': 'WebPage', name: copy.title,
    description: copy.description, url: absoluteSiteUrl(canonicalPath),
    inLanguage: meta.hreflangSelf, isPartOf: { '@id': WEBSITE_ID },
  }]
  const examples = SITE_FACTS.examplePairs.filter((pair) => pair.id !== 'aloha-rdt-coupling').map((pair) => `
    <article class="finder-example">
      <h3>${escapeHtml(copy.ui.kinds[pair.expectedKind])}</h3>
      <p><a href="https://arxiv.org/abs/${pair.fromArxiv}">${escapeHtml(pair.fromTitle)}</a>
        <span aria-hidden="true"> / </span><a href="https://arxiv.org/abs/${pair.toArxiv}">${escapeHtml(pair.toTitle)}</a></p>
      <p>${escapeHtml(pair.bridgeSummary[locale])}</p>
      <button class="btn" type="button" hidden data-finder-example data-from="${pair.fromArxiv}" data-to="${pair.toArxiv}">${copy.rerunExample}</button>
    </article>`).join('')
  return `<!doctype html>
<html lang="${meta.htmlLang}">
${renderHead(meta, jsonLd, `<style>
  .finder-main{max-width:54rem;padding-block:2.4rem}
  .finder-main h1{font:700 clamp(2.1rem,5vw,3.45rem)/1.1 var(--font-serif);margin:.4rem 0 1rem}
  .finder-box,.finder-example{padding:clamp(.95rem,3vw,1.65rem);background:var(--surface);border:1px solid var(--line);border-radius:.75rem}
  .finder-fields,.finder-examples{display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr))}
  .finder-fields label{display:block;font-weight:650;margin-bottom:.35rem}
  .finder-fields input{width:100%;box-sizing:border-box;min-height:2.75rem;font:inherit;padding:.55rem .7rem;background:var(--bg);color:var(--ink);border:1px solid var(--muted);border-radius:.4rem}
  .finder-fields input[aria-invalid=true]{outline:2px solid #b85f33;outline-offset:2px}
  .finder-main [hidden]{display:none!important}
  .finder-main button:disabled{opacity:.55;cursor:default}
  .finder-status{margin:.5rem 0 0;min-height:1.5em}
  .finder-result{margin-top:1rem;overflow-wrap:anywhere}
  .finder-result summary{cursor:pointer;margin-block:.65rem}
  .finder-main .section-band{margin-top:2rem;padding-top:1.4rem}
</style>`)}
<body>
${renderHeader(meta)}
<main class="wrap finder-main" id="main-content">
  <h1>${copy.title}</h1>
  <p class="lead">${copy.lead}</p>
  <form class="finder-box" id="citation-finder" method="post" data-endpoint="${base}/api/connect" data-workspace="${base}/" aria-describedby="finder-help">
    <div class="finder-fields">
      <div><label for="finder-from">${copy.from}</label><input id="finder-from" type="text" maxlength="512" autocomplete="off" autocapitalize="none" spellcheck="false" required></div>
      <div><label for="finder-to">${copy.to}</label><input id="finder-to" type="text" maxlength="512" autocomplete="off" autocapitalize="none" spellcheck="false" required></div>
    </div>
    <p id="finder-help">${copy.help}</p>
    <button class="btn primary" type="submit" disabled>${copy.search}</button>
    <noscript><p>${copy.noScript}</p></noscript>
    <p id="finder-status" class="finder-status" role="status" aria-live="polite"></p>
    <div class="finder-result" id="finder-result" tabindex="-1" hidden></div>
  </form>
  <section class="section-band" id="worked-examples">
    <h2>${copy.examples}</h2>
    <p>${copy.exampleIntro}</p>
    <div class="finder-examples">${examples}</div>
    <p><a href="${prefix}/guides/verified-two-paper-citation-cases">${copy.cases}</a></p>
  </section>
  <section class="section-band" id="interpreting-results">
    <h2>${copy.interpretation}</h2>
    ${copy.evidence.map(([name, text]) => `<h3>${escapeHtml(name)}</h3><p>${escapeHtml(text)}</p>`).join('')}
    <p><a href="${prefix}/guides/citation-path-vs-bibliographic-coupling-vs-co-citation">${copy.methods}</a></p>
  </section>
</main>
${renderFooter(locale)}
${clientBeaconScript('page_view', locale, canonicalPath)}
<script type="application/json" id="finder-ui">${JSON.stringify(copy.ui).replace(/</g, '\\u003c')}</script>
<script type="module" src="/site-assets/citation-finder.js?v=2"></script>
</body>
</html>`
}
