// SPDX-License-Identifier: AGPL-3.0-only
import type { ReactNode } from 'react'
import { FileClock, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EndorseButton } from '@/components/ui/EndorseButton'
import { FlagButton } from '@/components/ui/FlagButton'
import { useTopBarDensity } from '@/components/Layout/topBarDensity'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { pageDataSourceText, type PageActions } from '@/store/usePageActionsStore'

export interface PageActionStripProps {
  /**
   * Page title — used as the default endorse/flag `resourceLabel` when
   * `endorseLabel`/`flagLabel` aren't given. Mirrors `PageHeader`'s own
   * `endorseLabel ?? title` fallback so this props shape is a drop-in
   * superset once `PageHeader.tsx` delegates its rendering here.
   */
  title?: string
  /**
   * The page's data file (`inPage` when the page draws its own Data source lines). Renders
   * Info, which scrolls to the page's Data source line at the bottom of the main block and moves
   * focus to it (owner decision, 6 Dec 2026: the earlier pop-over is gone).
   */
  dataSource?: PageActions['dataSource']
  /**
   * True while the page's freshness metadata is still being fetched.
   * Shows a skeleton placeholder instead of rendering nothing — fixes the
   * old per-page inconsistency where some pages briefly (or permanently,
   * if metadata never loads) showed no data-source indicator at all.
   * Ignored once `dataSource` itself is set.
   */
  dataSourceLoading?: boolean
  /** Renders the export icon (tooltip "Export CSV") only when provided. */
  onExport?: () => void
  /** Renders EndorseButton (icon variant) only when provided. */
  endorseUrl?: string
  endorseLabel?: string
  endorseResourceType?: string
  /** Renders FlagButton (icon variant) only when provided. */
  flagUrl?: string
  flagLabel?: string
  flagResourceType?: string
  /**
   * Page-specific chips/badges with no generic equivalent, rendered last —
   * e.g. a Learn module's WIP chip and its reviewed badge. Small inline
   * elements only; anything structural belongs on the page, not in the bar.
   */
  extra?: ReactNode
  testId?: string
  className?: string
}

/**
 * Standardized compact page-action row — §3 of
 * `HEADER-TOPBAR-STANDARDIZATION-PLAN-2026-08-01.md`. Replaces the
 * ad hoc, per-page-inconsistent desktop action row `PageHeader.tsx` renders
 * for these same fields today.
 *
 * Icon + short visible text label + small font (2026-08-01 follow-up: "there
 * is no text at all next to the icons" — the original icon-only-with-tooltip
 * design was rejected). Same visual family as the top bar's other buttons
 * (Ask/Share/FAQ/Sources/Glossary/Guide/Search) — small text-[11px] labels,
 * ghost/no-border styling, not a different button style living side by side.
 */
/**
 * Info: brings the page's Data source line (the grammar's DataSourceLine, at the bottom of the
 * main block) into view and moves focus to it, so a keyboard or screen-reader user lands on it.
 */
export function goToDataSourceLine(): void {
  // The first line a reader can see (a page with one line per tab keeps the others hidden).
  const line = [
    ...document.querySelectorAll<HTMLElement>('#main-content [data-fixed-line="data-source"]'),
  ].find((el) => !el.closest('[hidden]') && el.checkVisibility?.() !== false)
  if (!line) return
  if (!line.hasAttribute('tabindex')) line.setAttribute('tabindex', '-1')
  const smooth = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  line.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'center' })
  line.focus({ preventScroll: true })
}

export const PageActionStrip = ({
  title,
  dataSource,
  dataSourceLoading = false,
  onExport,
  endorseUrl,
  endorseLabel,
  endorseResourceType,
  flagUrl,
  flagLabel,
  flagResourceType,
  extra,
  testId,
  className = '',
}: PageActionStripProps) => {
  // Short of room, the top bar asks for icons only (Layout/topBarDensity.tsx); the names stay.
  const iconOnly = useTopBarDensity() >= 1
  const compactButton = iconOnly ? 'min-h-10 min-w-10 justify-center' : ''
  const showSkeleton = dataSourceLoading && !dataSource
  const showInfo = Boolean(dataSource) || showSkeleton
  const hasAnything =
    showInfo || Boolean(onExport) || Boolean(endorseUrl) || Boolean(flagUrl) || Boolean(extra)

  const dataSourceText = pageDataSourceText(dataSource)

  if (!hasAnything) return null

  return (
    <div className={`flex items-center gap-0.5 ${className}`.trim()} data-testid={testId}>
      {showSkeleton && (
        <span
          className="inline-flex items-center gap-1 px-2 py-1.5"
          role="status"
          aria-label="Loading data source information"
        >
          <Skeleton className="h-3.5 w-3.5 rounded-full" />
        </span>
      )}
      {!showSkeleton && dataSource && (
        <>
          <Button
            variant="ghost"
            onClick={goToDataSourceLine}
            className={cn(
              'flex items-center gap-1 px-2 py-1.5 h-auto rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-muted/20 transition-colors',
              compactButton
            )}
            aria-label={dataSourceText ? `Data source: ${dataSourceText}` : 'Data source'}
            title={dataSourceText ?? 'Data source'}
          >
            <FileClock size={13} aria-hidden="true" />
            {!iconOnly && <span>Info</span>}
          </Button>
        </>
      )}
      {onExport && (
        <Button
          variant="ghost"
          onClick={onExport}
          className={cn(
            'flex items-center gap-1 px-2 py-1.5 h-auto rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-muted/20 transition-colors',
            compactButton
          )}
          aria-label="Export CSV"
          title="Export CSV"
        >
          <Download size={13} aria-hidden="true" />
          {!iconOnly && <span>Export</span>}
        </Button>
      )}
      {endorseUrl && (
        <EndorseButton
          endorseUrl={endorseUrl}
          resourceLabel={endorseLabel ?? title ?? 'Page'}
          resourceType={endorseResourceType ?? 'Page'}
          variant={iconOnly ? 'icon' : 'text'}
          label="Endorse"
          className={cn('!text-xs !px-2 !py-1.5 !min-h-0', iconOnly && '!min-h-10 !min-w-10')}
        />
      )}
      {flagUrl && (
        <FlagButton
          flagUrl={flagUrl}
          resourceLabel={flagLabel ?? title ?? 'Page'}
          resourceType={flagResourceType ?? 'Page'}
          variant={iconOnly ? 'icon' : 'text'}
          label="Flag"
          className={cn('!text-xs !px-2 !py-1.5 !min-h-0', iconOnly && '!min-h-10 !min-w-10')}
        />
      )}
      {extra}
    </div>
  )
}
