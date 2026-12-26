// SPDX-License-Identifier: AGPL-3.0-only
import type { ReactNode } from 'react'
import { create } from 'zustand'
import { formatDataSourceLine, type DateInput } from '@/lib/format'

/** A page's data file: the Data source line's own inputs. */
export interface PageDataSource {
  name: string
  updated: DateInput | null | undefined
  /** The page draws its own Data source line(s) (one per tab): the layout draws none, and Info
   *  goes to the page's first visible one. The name still labels Info and the Sources drawer. */
  inPage?: boolean
}

/** The page's data source as one line of text ("<name> · updated 22 Nov 2026"), for labels. */
export function pageDataSourceText(ds: PageDataSource | undefined): string | undefined {
  return ds ? formatDataSourceLine(ds.name, ds.updated) : undefined
}

/**
 * Transient, per-page action registration for the global top bar's
 * page-specific icon strip (info/export/endorse/flag) — HEADER-TOPBAR-
 * STANDARDIZATION-PLAN-2026-08-01.md §3. Not persisted: this is ephemeral
 * "what does the current route offer" UI state, not user data, so none of
 * the persistence-convention requirements (version/migrate/onRehydrateStorage)
 * apply here.
 *
 * A page calls `setPageActions(...)` in a mount effect and `clearPageActions()`
 * in its cleanup, so the top bar only ever shows the actions of whichever
 * page is actually mounted right now.
 */
export interface PageActions {
  title?: string
  /**
   * Overrides the global top bar ShareButton's `url` prop (which otherwise
   * falls back to `window.location.href`). Most routes are fine with that
   * fallback — their whole state lives in the URL already — but a page whose
   * shareable state lives in local/session state (e.g. /report's computed
   * assessment result) must mint its own self-contained shareable URL here,
   * or the top-bar Share button silently shares a bare, unloadable link.
   * See ReportView.tsx's registration for the canonical example.
   */
  url?: string
  /**
   * The data file the page is built from. The layout shows it as the grammar's Data source line at
   * the bottom of the main block, and the top bar's Info scrolls to that line (`inPage`: to the
   * page's own line instead).
   */
  dataSource?: PageDataSource
  dataSourceLoading?: boolean
  onExport?: () => void
  endorseUrl?: string
  endorseLabel?: string
  endorseResourceType?: string
  flagUrl?: string
  flagLabel?: string
  flagResourceType?: string
  /**
   * Overrides the top bar's route-derived Share copy. Routes whose share text
   * is per-record rather than per-route (every `/learn/<module-id>` page, whose
   * real title is the module's, not "Learn — PQC Today") set this on mount;
   * `ROUTE_SHARE` in `MainLayout.tsx` still covers the static routes.
   */
  shareTitle?: string
  shareText?: string
  /**
   * Escape hatch for page-specific chips/badges with no generic equivalent —
   * rendered at the end of the top bar's strip. Learn module pages ride their
   * `WipModuleBadge` + `ReviewedBadge` here (2026-08-02: "all icons and info
   * goes to the top bar"), which is why this store holds a node rather than
   * only serializable fields. Same `actions` passthrough idea `PageHeader`
   * already exposes; keep it to small inline elements, never a layout.
   */
  extra?: ReactNode
}

interface PageActionsState {
  current: PageActions | null
  setPageActions: (actions: PageActions) => void
  clearPageActions: () => void
}

export const usePageActionsStore = create<PageActionsState>((set) => ({
  current: null,
  setPageActions: (actions) => set({ current: actions }),
  clearPageActions: () => set({ current: null }),
}))
