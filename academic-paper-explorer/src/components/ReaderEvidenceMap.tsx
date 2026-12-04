import { useId, type MouseEvent } from 'react'
import { ArrowDownToLine, ArrowUpRight, BookOpen, Check, ChevronRight, CircleHelp, FlaskConical, GitFork, List, ScanLine, ShieldAlert, Waypoints } from 'lucide-react'
import { evidenceHtmlUrl, sameEvidenceSource, type EvidenceView } from '../lib/readerEvidence'
import type { EvidenceBranch, EvidenceBranchId, EvidenceExample, EvidenceNode, EvidenceSource } from '../lib/readerEvidenceExamples'
import './ReaderEvidenceMap.css'

const branches = {
  question: { label: '研究问题', Icon: CircleHelp },
  method: { label: '方法', Icon: Waypoints },
  results: { label: '主要结果', Icon: ScanLine },
  ablation: { label: '消融实验', Icon: FlaskConical },
  limits: { label: '局限', Icon: ShieldAlert },
}

interface Props {
  example: EvidenceExample
  view: EvidenceView
  branchId: EvidenceBranchId
  activeSource: EvidenceSource | null
  sourceState: 'loading' | 'reader' | 'external'
  onViewChange: (view: EvidenceView) => void
  onBranchChange: (branch: EvidenceBranchId) => void
  onJump: (source: EvidenceSource) => boolean
}

type CardProps = Pick<Props, 'example' | 'onJump' | 'activeSource' | 'sourceState'>

function EvidenceCard({ example, node, onJump, activeSource, sourceState }: CardProps & { node: EvidenceNode }) {
  const follow = (event: MouseEvent<HTMLAnchorElement>, source: EvidenceSource) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (onJump(source)) event.preventDefault()
  }

  return (
    <article className="evidence-card min-w-0">
      <h4 className="evidence-card-title text-base font-semibold leading-snug">{node.title}</h4>
      {!!node.metrics?.length && (
        <dl className="evidence-metrics" aria-label="原文数值">
          {node.metrics.map(({ label, value }) => (
            <div key={label} className="evidence-metric">
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="text-sm leading-relaxed">{node.summary}</p>
      {node.context && <p className="evidence-context text-xs leading-relaxed"><strong>实验条件</strong><span>{node.context}</span></p>}
      <div className="evidence-sources" aria-label="证据出处">
        <p className="evidence-kicker">原文出处</p>
        {node.sources.map((source) => {
          const isActive = sameEvidenceSource(activeSource, source)
          const Icon = isActive ? Check : sourceState === 'reader' ? ArrowDownToLine : ArrowUpRight
          return (
            <a
              key={`${source.anchor}:${source.label}`}
              href={evidenceHtmlUrl(example, source)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => follow(event, source)}
              title={sourceState === 'reader' ? '定位正文；找不到锚点时在 arXiv 打开' : '在 arXiv 新标签打开对应版本'}
              aria-current={isActive ? 'location' : undefined}
              className="evidence-source"
            >
              <span>{source.label}</span><Icon size={14} aria-hidden="true" />
            </a>
          )
        })}
      </div>
    </article>
  )
}

export default function ReaderEvidenceMap({ example, view, branchId, activeSource, sourceState, onViewChange, onBranchChange, onJump }: Props) {
  const id = useId()
  const selected = example.branches.find((branch) => branch.id === branchId) ?? example.branches[0]
  const renderCards = (branch: EvidenceBranch) => branch.nodes.map((node) => (
    <EvidenceCard key={node.id} example={example} node={node} onJump={onJump} activeSource={activeSource} sourceState={sourceState} />
  ))

  return (
    <section className="reader-evidence" aria-label="论文证据速览">
      <header className="evidence-header">
        <div className="flex min-w-0 flex-col gap-1">
          <p className="evidence-kicker">人工整理</p>
          <a className="evidence-revision" href={evidenceHtmlUrl(example)} target="_blank" rel="noopener noreferrer" aria-label={`经核对的 arXiv HTML 版本 ${example.version}`}>
            arXiv:{example.version}<ArrowUpRight size={12} aria-hidden="true" />
          </a>
        </div>
        <div role="group" aria-label="速览展示方式" className="evidence-view">
          {([
            { id: 'map', label: '导图', Icon: GitFork },
            { id: 'list', label: '列表', Icon: List },
          ] as const).map(({ id, label, Icon }) => (
            <button key={id} type="button" aria-pressed={view === id} onClick={() => onViewChange(id)}>
              <Icon size={14} aria-hidden="true" />{label}
            </button>
          ))}
        </div>
      </header>
      {sourceState !== 'reader' && (
        <p className="evidence-source-note"><ArrowUpRight size={14} aria-hidden="true" />{sourceState === 'loading' ? '正文加载中，出处可先在 arXiv 打开' : '站内无法定位，出处将在 arXiv 打开'}</p>
      )}
      {view === 'map' ? (
        <>
          <div className="evidence-map">
            <div className="evidence-root">
              <BookOpen size={14} aria-hidden="true" /><span title={example.title}>{example.title.split(':', 1)[0]}</span>
            </div>
            <ul className="evidence-branches" aria-label="证据导图分支">
              {example.branches.map((branch) => {
                const { label, Icon } = branches[branch.id]
                return (
                  <li key={branch.id}>
                    <button type="button" aria-pressed={selected?.id === branch.id} aria-controls={`${id}-branch`} onClick={() => onBranchChange(branch.id)}>
                      <Icon size={16} aria-hidden="true" /><span>{label}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
          {selected && (
            <section id={`${id}-branch`} className="evidence-branch-content" aria-labelledby={`${id}-heading`}>
              <h3 id={`${id}-heading`} className="sr-only">{branches[selected.id].label}</h3>
              {renderCards(selected)}
            </section>
          )}
        </>
      ) : (
        <div className="evidence-list" aria-label="证据分组列表">
          {example.branches.map((branch) => {
            const { label, Icon } = branches[branch.id]
            const open = branch.id === selected?.id
            return (
              <section key={branch.id} className="evidence-list-group">
                <h3>
                  <button type="button" aria-expanded={open} aria-disabled={open || undefined} aria-controls={`${id}-${branch.id}`} onClick={() => onBranchChange(branch.id)}>
                    <Icon size={16} aria-hidden="true" /><span>{label}</span><span className="evidence-count" aria-hidden="true">{branch.nodes.length} 条</span><ChevronRight size={14} aria-hidden="true" />
                  </button>
                </h3>
                <div id={`${id}-${branch.id}`} hidden={!open} className="evidence-list-content">
                  {open && renderCards(branch)}
                </div>
              </section>
            )
          })}
        </div>
      )}
    </section>
  )
}
