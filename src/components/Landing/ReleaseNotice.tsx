// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Home's "Updated to 4.232" line (owner decision, 6 Dec 2026): the What's New pop-up became one
 * dismissible notice under Home's header that links to the changelog. It shows while the reader
 * has not seen the running version; following the link or dismissing the line marks it seen.
 */
import { useEffect, useState } from 'react'
import { NoticeLine } from '@/components/grammar'
import { getCurrentVersion, useVersionStore } from '@/store/useVersionStore'

/** True once the saved "last seen" version is read back, so a returning reader sees no flash. */
function useVersionStoreHydrated(): boolean {
  const [hydrated, setHydrated] = useState(() => useVersionStore.persist.hasHydrated())
  useEffect(() => {
    if (hydrated) return
    return useVersionStore.persist.onFinishHydration(() => setHydrated(true))
  }, [hydrated])
  return hydrated
}

/** "4.232.0" reads as "4.232"; a patch release keeps its patch number. */
export function releaseLabel(version: string): string {
  return version.replace(/\.0$/, '')
}

export function ReleaseNotice() {
  const hydrated = useVersionStoreHydrated()
  const unseen = useVersionStore((s) => !s.hasSeenCurrentVersion())
  const markAllSeen = useVersionStore((s) => s.markAllSeen)
  // Automated browsers (the prerenderer, E2E) never get it, as with the pop-up before: the
  // prerendered Home must not carry a line most readers have already dismissed.
  const automated = typeof navigator !== 'undefined' && navigator.webdriver === true
  if (!hydrated || !unseen || automated) return null
  const version = getCurrentVersion()
  return (
    <div data-notice data-testid="release-notice" className="empty:hidden">
      <NoticeLine
        text={<strong>Updated to {releaseLabel(version)}</strong>}
        action={{
          label: "See what's new ›",
          href: `/changelog#v${version}`,
          onClick: markAllSeen,
        }}
        dismissKey={`release-${version}`}
        onDismiss={markAllSeen}
      />
    </div>
  )
}
