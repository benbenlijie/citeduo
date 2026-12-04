import { abortableDelay } from './abort'

interface RetryOpts {
  retries: number
  baseDelayMs: number
  retryOn?: (err: unknown) => boolean
  signal?: AbortSignal
}

export async function withRetry<T>(fn: () => Promise<T>, opts: RetryOpts): Promise<T> {
  const { retries, baseDelayMs, retryOn = defaultRetryOn, signal } = opts
  let last: unknown
  for (let attempt = 0; attempt <= retries; attempt++) {
    signal?.throwIfAborted()
    try {
      return await fn()
    } catch (e) {
      signal?.throwIfAborted()
      last = e
      if (attempt === retries || !retryOn(e)) throw e
      // Jitter, because callers hitting the same upstream limit tend to retry in
      // lockstep and keep colliding. It also keeps the sleep near the base delay
      // rather than a clean multiple of it: 3 retries at a 1200 ms base meant
      // 8.4 s of sleeping on an interactive request.
      await abortableDelay(baseDelayMs * 2 ** attempt + Math.random() * baseDelayMs, signal)
    }
  }
  throw last
}

function defaultRetryOn(e: unknown): boolean {
  const s = (e as { status?: number })?.status
  if (s === 429 || s === 403 || (typeof s === 'number' && s >= 500)) return true
  if (typeof DOMException !== 'undefined' && e instanceof DOMException) {
    if (e.name === 'TimeoutError' || e.name === 'AbortError') return true
  }
  if (e instanceof TypeError) return true
  return false
}
