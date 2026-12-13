// SPDX-License-Identifier: AGPL-3.0-only
import { useCallback, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { resolveRouteTab, type TabResolutionStatus } from '@/routes/registry'

export interface UseValidatedTabOptions<T extends string = string> {
  /** Route pathname registered in `src/routes/registry.ts` (e.g. `'/compliance'`). */
  routePath: string
  /** Fallback tab when `?tab=` is omitted or unrecognized. */
  defaultTab: T
  /** Optional explicit allowlist; defaults to `ROUTE_REGISTRY` for `routePath`. */
  validTabs?: readonly T[]
  /** Optional legacy alias map; defaults to `ROUTE_REGISTRY` for `routePath`. */
  aliases?: Readonly<Record<string, T>>
  /** When true (default), setting the default tab omits `?tab=` from the URL. */
  omitDefaultInUrl?: boolean
}

export interface ValidatedTabState<T extends string = string> {
  /** Active canonical tab slug (never invalid). */
  activeTab: T
  /** How the current URL's `?tab=` was resolved. */
  resolution: TabResolutionStatus
  /** The unrecognized `?tab=` value if the URL contained one, otherwise null. */
  invalidTab: string | null
  /** Short inline notice when an unrecognized `?tab=` fell back to `defaultTab`. */
  fallbackNotice: string | null
  /** Dismiss the inline fallback notice for the current invalid `?tab=` value. */
  dismissNotice: () => void
  /** Update the active tab in the URL using its canonical slug. */
  setTab: (nextTab: T) => void
}

/**
 * Pure resolver used by `useValidatedTab` (exported for direct unit testing).
 */
export function resolveValidatedTab<T extends string>(
  rawTab: string | null,
  options: Pick<UseValidatedTabOptions<T>, 'routePath' | 'defaultTab' | 'validTabs' | 'aliases'>
): { activeTab: T; resolution: TabResolutionStatus; invalidTab: string | null } {
  if (!rawTab) {
    return { activeTab: options.defaultTab, resolution: 'default', invalidTab: null }
  }

  if (options.validTabs) {
    if ((options.validTabs as readonly string[]).includes(rawTab)) {
      return { activeTab: rawTab as T, resolution: 'canonical', invalidTab: null }
    }
    const aliased = options.aliases
      ? new Map(Object.entries(options.aliases)).get(rawTab)
      : undefined
    if (aliased) {
      return { activeTab: aliased, resolution: 'alias', invalidTab: null }
    }
    return { activeTab: options.defaultTab, resolution: 'invalid', invalidTab: rawTab }
  }

  const resolved = resolveRouteTab(options.routePath, rawTab)
  if (resolved.status === 'canonical' || resolved.status === 'alias') {
    return {
      activeTab: (resolved.canonicalTab ?? options.defaultTab) as T,
      resolution: resolved.status,
      invalidTab: null,
    }
  }
  return {
    activeTab: options.defaultTab,
    resolution: resolved.status,
    invalidTab: resolved.status === 'invalid' ? rawTab : null,
  }
}

const SAFE_TAB_DISPLAY_RE = /^[\w-]{1,40}$/

function formatFallbackNotice(invalidTab: string, activeTab: string): string {
  if (SAFE_TAB_DISPLAY_RE.test(invalidTab)) {
    return `Tab "${invalidTab}" was not recognized — showing "${activeTab}" instead.`
  }
  return `Requested tab was not recognized — showing "${activeTab}" instead.`
}

/**
 * Validates the `?tab=` URL search parameter against `src/routes/registry.ts`
 * (or an explicit allowlist/alias map).
 *
 * - Canonical tabs pass through unchanged.
 * - Legacy aliases (e.g. `?tab=obligations` on `/compliance`) map cleanly to
 *   their canonical slug (`rules-standards`).
 * - Unknown `?tab=` values fall back to `defaultTab` and expose a dismissible
 *   `fallbackNotice` so the page can show an inline notice instead of rendering
 *   a blank panel.
 */
export function useValidatedTab<T extends string = string>(
  options: UseValidatedTabOptions<T>
): ValidatedTabState<T> {
  const { routePath, defaultTab, validTabs, aliases, omitDefaultInUrl = true } = options
  const [searchParams, setSearchParams] = useSearchParams()
  const rawTab = searchParams.get('tab')
  const [dismissedFor, setDismissedFor] = useState<string | null>(null)

  const { activeTab, resolution, invalidTab } = useMemo(
    () => resolveValidatedTab(rawTab, { routePath, defaultTab, validTabs, aliases }),
    [rawTab, routePath, defaultTab, validTabs, aliases]
  )

  const fallbackNotice =
    invalidTab && dismissedFor !== invalidTab
      ? formatFallbackNotice(invalidTab, activeTab)
      : null

  const dismissNotice = useCallback(() => {
    setDismissedFor(invalidTab)
  }, [invalidTab])

  const setTab = useCallback(
    (nextTab: T) => {
      setDismissedFor(null)
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (omitDefaultInUrl && nextTab === defaultTab) {
            next.delete('tab')
          } else {
            next.set('tab', nextTab)
          }
          return next
        },
        { replace: true }
      )
    },
    [defaultTab, omitDefaultInUrl, setSearchParams]
  )

  return {
    activeTab,
    resolution,
    invalidTab,
    fallbackNotice,
    dismissNotice,
    setTab,
  }
}
