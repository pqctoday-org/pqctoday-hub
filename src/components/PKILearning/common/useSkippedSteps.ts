// SPDX-License-Identifier: AGPL-3.0-only
import { useCallback, useState } from 'react'

/**
 * The steps a learner skipped with "Skip step" (owner decision, 27 Nov 2026): the step strip shows
 * them with the skip mark until the step is done. `done` is the caller's own list of finished
 * step ids; a step that is done is no longer skipped.
 */
export function useSkippedSteps(done: readonly string[] = []): {
  skipped: string[]
  skip: (id: string) => void
} {
  const [marked, setMarked] = useState<string[]>([])
  const skip = useCallback(
    (id: string) => setMarked((prev) => (prev.includes(id) ? prev : [...prev, id])),
    []
  )
  return { skipped: marked.filter((id) => !done.includes(id)), skip }
}
