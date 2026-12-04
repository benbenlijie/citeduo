import { describe, expect, it, vi } from 'vitest'
import { evidenceHtmlUrl, findEvidenceExample, jumpToEvidence, resolveEvidenceTarget } from './readerEvidence'
import { EVIDENCE_EXAMPLES } from './readerEvidenceExamples'

const TABLE = { anchor: '#A4.T9', label: '表 9', rowLabel: 'Mean Success Rate' }

describe('curated reader evidence', () => {
  it('pins a version and does not silently use it for a different explicit version', () => {
    const example = findEvidenceExample('2406.09246')!
    expect(example.version).toBe('2406.09246v3')
    expect(findEvidenceExample(example.version)).toBe(example)
    expect(findEvidenceExample('2406.09246v1')).toBeUndefined()
    expect(findEvidenceExample('2401.00001')).toBeUndefined()
    expect(evidenceHtmlUrl(example, TABLE)).toBe('https://arxiv.org/html/2406.09246v3#A4.T9')
  })

  it('ships five usable evidence branches for each of the three trial papers', () => {
    expect(EVIDENCE_EXAMPLES).toHaveLength(3)
    for (const example of EVIDENCE_EXAMPLES) {
      expect(example.branches.map((branch) => branch.id)).toEqual(['question', 'method', 'results', 'ablation', 'limits'])
      expect(example.branches.every((branch) => branch.nodes.length > 0 && branch.nodes.every((node) => node.sources.length > 0))).toBe(true)
    }
  })

  it('highlights one exact row, then moves to the next target', () => {
    const doc = new DOMParser().parseFromString('<figure id="A4.T9"><table><tr id="r"><th>Mean\u00a0Success Rate</th><td>76.3 ± 4.8%</td></tr></table></figure><section id="A4.SS1">Data ablation</section>', 'text/html')
    const row = doc.getElementById('r')!
    const next = doc.getElementById('A4.SS1')!
    row.scrollIntoView = vi.fn()
    next.scrollIntoView = vi.fn()
    expect(jumpToEvidence(doc, TABLE)).toBe(true)
    expect(row.scrollIntoView).toHaveBeenCalled()
    expect(row.hasAttribute('data-citeduo-evidence-focus')).toBe(true)
    expect(jumpToEvidence(doc, { anchor: '#A4.SS1', label: '§D.1' })).toBe(true)
    expect(row.hasAttribute('data-citeduo-evidence-focus')).toBe(false)
    expect(next.hasAttribute('data-citeduo-evidence-focus')).toBe(true)
  })

  it('falls back to the table rather than guessing a row, and never guesses a missing anchor', () => {
    const doc = new DOMParser().parseFromString('<figure id="A4.T9"><table><tr><th>Another metric</th></tr></table></figure>', 'text/html')
    expect(resolveEvidenceTarget(doc, TABLE)).toBe(doc.getElementById('A4.T9'))
    expect(jumpToEvidence(doc, { ...TABLE, anchor: '#missing' })).toBe(false)
  })
})
