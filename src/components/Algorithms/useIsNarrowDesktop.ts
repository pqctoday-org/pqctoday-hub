// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect, useState } from 'react'

/** From the desktop layout (1024 px) up to the width where a filter column fits beside a table. */
const NARROW_DESKTOP_QUERY = '(min-width: 1024px) and (max-width: 1279px)'

/**
 * True on a small laptop or a tablet on its side: the filter groups then wait behind the Filters
 * button, as on a phone, so the table keeps the width its columns need.
 */
export function useIsNarrowDesktop(): boolean {
  const query = () =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(NARROW_DESKTOP_QUERY)
      : null
  const [narrow, setNarrow] = useState(() => query()?.matches ?? false)
  useEffect(() => {
    const mq = query()
    if (!mq) return
    const update = () => setNarrow(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  return narrow
}
