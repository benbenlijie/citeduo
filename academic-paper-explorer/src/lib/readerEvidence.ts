import { stripVersion } from './article'
import { EVIDENCE_EXAMPLES, type EvidenceExample, type EvidenceSource } from './readerEvidenceExamples'

export type EvidenceView = 'map' | 'list'

/** An explicitly requested revision must not show evidence from another revision. */
export function findEvidenceExample(id: string | undefined): EvidenceExample | undefined {
  if (!id) return undefined
  const base = stripVersion(id)
  return EVIDENCE_EXAMPLES.find((entry) => entry.arxivId === base && (id === base || id === entry.version))
}

export function readerPaperPath(arxivId: string, paperId?: string): string {
  const query = paperId ? `?pid=${encodeURIComponent(paperId)}` : ''
  return `/read/${encodeURIComponent(arxivId)}${query}`
}

/** Cite the same revision that was used to curate the note, even after an arXiv update. */
export function evidenceHtmlUrl(example: EvidenceExample, source?: EvidenceSource): string {
  const fragment = source ? `#${encodeURIComponent(source.anchor.replace(/^#/, ''))}` : ''
  return `https://arxiv.org/html/${encodeURIComponent(example.version)}${fragment}`
}

const FOCUS_ATTR = 'data-citeduo-evidence-focus'

export function sameEvidenceSource(a: EvidenceSource | null, b: EvidenceSource): boolean {
  return a?.anchor === b.anchor && a.rowLabel === b.rowLabel
}

export function clearEvidenceFocus(doc: Document): void {
  doc.querySelectorAll(`[${FOCUS_ATTR}]`).forEach((element) => element.removeAttribute(FOCUS_ATTR))
}
const normalize = (text: string | null) => (text ?? '').replace(/\s+/g, ' ').trim()

/** Match an optional row by its label, never by a changing row index or a partial string. */
export function resolveEvidenceTarget(doc: Document, source: EvidenceSource): Element | null {
  const root = doc.getElementById(source.anchor.replace(/^#/, ''))
  if (!root || !source.rowLabel) return root
  const label = normalize(source.rowLabel)
  const matches = Array.from(root.querySelectorAll('tr')).filter((row) =>
    Array.from(row.cells).some((cell) => normalize(cell.textContent) === label),
  )
  return matches.length === 1 ? matches[0] : root
}

export function jumpToEvidence(doc: Document, source: EvidenceSource): boolean {
  const target = resolveEvidenceTarget(doc, source)
  if (!target || typeof target.scrollIntoView !== 'function') return false
  clearEvidenceFocus(doc)
  target.setAttribute(FOCUS_ATTR, '')
  target.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' })
  return true
}
