const MAX_INPUT = 512
export const LOOKUP_TIMEOUT_MS = 35_000

/** Convert only supported identifier forms. Never fetch a user-supplied URL. */
export function normalizeFinderId(raw) {
  let id = raw.trim()
  if (!id || id.length > MAX_INPUT || /[\s\u0000-\u001f\u007f]/.test(id)) return null
  if (/^https?:\/\//i.test(id)) {
    try {
      const url = new URL(id)
      if (url.username || url.password || url.port) return null
      const host = url.hostname
      const path = decodeURIComponent(url.pathname)
      if (host === 'doi.org' || host === 'dx.doi.org') {
        id = path.slice(1)
        if (!/^10\./.test(id)) return null
      } else if (host === 'arxiv.org' || host === 'www.arxiv.org') {
        const match = path.match(/^\/(abs|pdf)\/(\d{4}\.\d{4,5}(?:v\d+)?)(?:\.pdf)?\/?$/i)
        if (!match || (match[1].toLowerCase() !== 'pdf' && /\.pdf\/?$/i.test(path))) return null
        id = match[2]
      } else return null
    } catch { return null }
  } else {
    id = id.replace(/^(?:doi|arxiv):/i, '')
  }
  const arxiv = id.match(/^(?:10\.48550\/arxiv\.)?(\d{4}\.\d{4,5})(?:v\d+)?$/i)
  if (arxiv) return arxiv[1]
  return /^10\.\d{4,9}\/[\w.();:/+\-]+$/i.test(id) ? id.toLowerCase() : null
}

export async function lookupPair(endpoint, from, to, { request = fetch, timeoutMs = LOOKUP_TIMEOUT_MS } = {}) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeoutMs)
  try {
    const res = await request(endpoint, {
      method: 'POST', credentials: 'same-origin', redirect: 'error', referrerPolicy: 'no-referrer',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ from_id: from, to_id: to }), signal: ctrl.signal,
    })
    if (res.status === 401 || res.status === 403) return { error: 'blocked', detail: 'other' }
    if (res.status === 429) return { error: 'rate', detail: 'rate_limited' }
    if (res.status === 408 || res.status === 504) return { error: 'timeout', detail: 'timeout' }
    if (res.status === 502 || res.status === 503) return { error: 'unavailable', detail: 'upstream_unavailable' }
    if (res.status === 404) {
      const body = await res.json().catch(() => null)
      if (body?.error?.code === 'PAPER_NOT_FOUND') return { error: 'missing', detail: 'other' }
    }
    if (!res.ok) return { error: 'error', detail: 'other' }
    const { data } = await res.json()
    if (typeof data?.found !== 'boolean' || !data.stats || (data.found && !Array.isArray(data.best?.hops))) {
      return { error: 'error', detail: 'other' }
    }
    return { data }
  } catch {
    return ctrl.signal.aborted ? { error: 'timeout', detail: 'timeout' } : { error: 'error', detail: 'other' }
  } finally { clearTimeout(timer) }
}

function initFinder(form) {
  const ui = JSON.parse(document.getElementById('finder-ui').textContent)
  const from = document.getElementById('finder-from')
  const to = document.getElementById('finder-to')
  const output = document.getElementById('finder-result')
  const status = document.getElementById('finder-status')
  const submit = form.querySelector('button[type="submit"]')
  const examples = [...document.querySelectorAll('[data-finder-example]')]
  const allowedKind = (kind) => Object.hasOwn(ui.kinds, kind)
  const track = (event, kind) => form.dispatchEvent(new CustomEvent('finder-milestone', { detail: { event, kind } }))
  const node = (type, text) => {
    const el = document.createElement(type)
    if (text) el.textContent = text
    return el
  }
  const pathCard = (path) => {
    const card = node('div')
    card.append(node('h3', ui.kinds[path.kind]))
    if (path.kind === 'semantic_bridge') card.append(node('p', ui.semantic))
    if (path.kind === 'same_paper') card.append(node('p', ui.same))
    const labels = new Map((path.nodes ?? []).map(({ id, title }) => [id, title || id]))
    const list = node('ol')
    for (const hop of path.hops) {
      // from -> to is the stored citation direction, even on a reverse walk.
      const { from: a, to: b } = hop
      const edge = Object.hasOwn(ui.edges, hop.type) ? ui.edges[hop.type] : ui.unknownEdge
      list.append(node('li', `${labels.get(a) || a} ${edge} ${labels.get(b) || b}`))
    }
    if (list.children.length) card.append(list)
    return card
  }
  const clearErrors = () => {
    for (const input of [from, to]) { input.setCustomValidity(''); input.removeAttribute('aria-invalid') }
  }
  const invalid = (input, message) => {
    input.setCustomValidity(message)
    input.setAttribute('aria-invalid', 'true')
    output.hidden = true
    status.textContent = message
    input.reportValidity()
  }
  let busy = false
  const setBusy = (value) => {
    busy = value
    submit.disabled = value
    for (const input of [from, to]) input.readOnly = value
    for (const button of examples) button.disabled = value
    form.setAttribute('aria-busy', String(value))
  }
  async function run() {
    if (busy) return
    clearErrors()
    const a = normalizeFinderId(from.value)
    const b = normalizeFinderId(to.value)
    if (!a) return invalid(from, ui.invalid)
    if (!b) return invalid(to, ui.invalid)
    if (a === b) return invalid(to, ui.duplicate)
    setBusy(true)
    status.textContent = ui.loading
    output.hidden = true
    output.replaceChildren()
    track('relation_analysis_started')
    try {
      const outcome = await lookupPair(form.dataset.endpoint, a, b)
      if (outcome.error) {
        status.textContent = ui[outcome.error]
        track('relation_analysis_failed', outcome.detail)
        return
      }
      const { data } = outcome
      if (data.found && allowedKind(data.best.kind)) {
        output.append(pathCard(data.best))
        const alternatives = (data.alternatives ?? []).filter((p) => allowedKind(p.kind) && Array.isArray(p.hops))
        if (alternatives.length) {
          const details = node('details')
          details.append(node('summary', ui.alternatives), ...alternatives.map(pathCard))
          output.append(details)
        }
      } else if (!data.found) {
        output.append(node('h3', ui.noPath), node('p', ui.noPathBody))
      } else throw Error('Unexpected citation result')
      if (data.stats.upstreamUnavailable) output.append(node('p', ui.upstream))
      if (data.stats.deadlineExceeded) output.append(node('p', ui.deadline))
      else if (data.stats.truncated) output.append(node('p', ui.partial))
      if (data.best?.kind !== 'same_paper') {
        const open = node('a', ui.workspace)
        open.className = 'btn'
        open.href = `${form.dataset.workspace}?${new URLSearchParams({ paper: a, from: a, to: b, src: 'citation_path_finder' })}`
        open.rel = 'nofollow noreferrer'
        open.dataset.track = 'workspace_open'
        open.dataset.placement = 'finder_result'
        output.append(open)
      }
      output.hidden = false
      status.textContent = ui.ready
      output.focus({ preventScroll: true })
      track(data.found ? 'relation_analysis_success' : 'relation_analysis_no_path', data.found ? data.best.kind :
        data.stats.upstreamUnavailable ? 'upstream_unavailable' : data.stats.truncated ? 'bounded' : 'searched')
    } catch {
      status.textContent = ui.error
      track('relation_analysis_failed', 'other')
    } finally { setBusy(false) }
  }
  from.addEventListener('input', clearErrors)
  to.addEventListener('input', clearErrors)
  form.addEventListener('submit', (event) => { event.preventDefault(); void run() })
  for (const button of examples) {
    button.addEventListener('click', () => {
      from.value = button.dataset.from
      to.value = button.dataset.to
      from.focus()
      track('example_open')
      void run()
    })
    button.hidden = false
  }
  submit.disabled = false
}

if (typeof document !== 'undefined') {
  const form = document.getElementById('citation-finder')
  if (form) initFinder(form)
}
