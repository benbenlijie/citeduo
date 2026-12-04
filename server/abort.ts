/** Reject a waiter on cancellation without leaving an abort listener behind. */
export function withAbort<T>(work: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return work
  return new Promise((resolve, reject) => {
    const abort = () => reject(signal.reason)
    if (signal.aborted) abort()
    else signal.addEventListener('abort', abort, { once: true })
    work.then(
      (value) => { signal.removeEventListener('abort', abort); resolve(value) },
      (error) => { signal.removeEventListener('abort', abort); reject(error) },
    )
  })
}

/** A cancellable delay for rate-limit spacing and retry backoff. */
export async function abortableDelay(ms: number, signal?: AbortSignal): Promise<void> {
  signal?.throwIfAborted()
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    await withAbort(new Promise<void>((resolve) => { timer = setTimeout(resolve, ms) }), signal)
  } finally {
    clearTimeout(timer)
  }
}

export function attemptSignal(timeoutMs: number, deadline?: AbortSignal): AbortSignal {
  const attempt = AbortSignal.timeout(timeoutMs)
  return deadline ? AbortSignal.any([deadline, attempt]) : attempt
}
