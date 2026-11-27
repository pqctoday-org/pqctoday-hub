// SPDX-License-Identifier: AGPL-3.0-only
/**
 * SpecDrawerHost — opens the library's document in the one record viewer *in place*, on whatever
 * page you're already on, from a `?spec=<library reference_id>` param.
 *
 * Mounted once at the router level (App.tsx), so any surface can deep-link a
 * specification without sending the reader to /library and losing their scroll
 * position, filters and table state. The URL carries the state, so Back closes
 * the drawer and the link stays copy-pasteable.
 *
 * Everything heavy — the viewer's Library panels and the ~900KB library CSV they read —
 * is behind a dynamic import, deliberately: routes are code-split, and a static
 * import here would pull the whole library dataset into every page's bundle.
 * The cost is paid only once someone actually opens a spec.
 */
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useBookmarkStore } from '@/store/useBookmarkStore'
import type { LibraryItem } from '@/data/libraryData'
import type { LibraryRecordViewer as LibraryRecordViewerType } from './LibraryRecordViewer'

interface LoadedSpec {
  ref: string
  Viewer: typeof LibraryRecordViewerType
  item: LibraryItem
}

export function SpecDrawerHost() {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const specRef = params.get('spec')
  const [loaded, setLoaded] = useState<LoadedSpec | null>(null)
  const libraryBookmarks = useBookmarkStore((s) => s.libraryBookmarks)
  const toggleLibraryBookmark = useBookmarkStore((s) => s.toggleLibraryBookmark)

  useEffect(() => {
    if (!specRef) {
      setLoaded(null)
      return
    }
    let cancelled = false
    // Unknown or unloadable reference (a retired one with no live successor):
    // fall back to the full library page rather than leaving the reader with an
    // empty overlay. /library then shows a "not found" notice (LibraryViewRedesign's
    // deep-link arrival handling), so this never fails silently.
    const fallback = () => {
      if (!cancelled) navigate(`/library?ref=${encodeURIComponent(specRef)}`, { replace: true })
    }
    Promise.all([import('./LibraryRecordViewer'), import('@/data/libraryData')])
      .then(([drawerMod, dataMod]) => {
        if (cancelled) return
        // A retired ref opens the document that superseded it, in place; that
        // document's "Previous revisions" lists the retired id.
        const item = dataMod.findLibraryItemByRef(specRef) ?? dataMod.findLibrarySuccessor(specRef)
        if (!item) return fallback()
        setLoaded({ ref: specRef, Viewer: drawerMod.LibraryRecordViewer, item })
      })
      .catch(fallback)
    return () => {
      cancelled = true
    }
  }, [specRef, navigate])

  // Render nothing until the *current* ref has resolved, so switching specs
  // never flashes the previous document.
  if (!specRef || !loaded || loaded.ref !== specRef) return null

  const { Viewer, item } = loaded
  return (
    <Viewer
      item={item}
      bookmarked={libraryBookmarks.includes(item.referenceId)}
      onToggleBookmark={toggleLibraryBookmark}
      // The knowledge file holds no record for this document: the full page explains it.
      onNotFound={(ref) => navigate(`/library?ref=${encodeURIComponent(ref)}`, { replace: true })}
      onClose={() => {
        const next = new URLSearchParams(params)
        next.delete('spec')
        // replace, not push: Back should leave the page, not reopen the drawer.
        setParams(next, { replace: true })
      }}
      // "Builds on", successor and replaced-by links open the next document in
      // this same overlay (push, so Back returns to the previous document).
      onOpenRef={(nextRef) => {
        const next = new URLSearchParams(params)
        next.set('spec', nextRef)
        setParams(next)
      }}
    />
  )
}
