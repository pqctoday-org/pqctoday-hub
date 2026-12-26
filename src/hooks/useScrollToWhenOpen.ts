// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect } from 'react'

/** When a trigger opens an in-page section, bring it into view (the section row is not a dialog, so nothing else does). */
export function useScrollToWhenOpen(open: boolean, id: string) {
  useEffect(() => {
    if (!open) return
    const t = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView?.({ block: 'start', behavior: 'smooth' })
    }, 50)
    return () => window.clearTimeout(t)
  }, [open, id])
}
