// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo } from 'react'
import { ExternalLink } from 'lucide-react'
import { getSourcesForView, type ViewType, type TrustedSource } from '@/data/trustedSourcesData'
import { CategoryBadge } from './category-badge'

const SOURCE_TYPE_ORDER: readonly TrustedSource['sourceType'][] = [
  'Government',
  'Standards_Body',
  'Academic',
  'Industry_Workgroup',
  'Industry_Analyst',
  'Open_Source_Project',
  'Vendor',
]

const SOURCE_TYPE_LABELS = new Map<string, string>([
  ['Government', 'Government'],
  ['Standards_Body', 'Standards Body'],
  ['Industry_Workgroup', 'Industry Workgroup'],
  ['Academic', 'Academic'],
  ['Industry_Analyst', 'Industry Analyst'],
  ['Vendor', 'Vendor'],
  ['Open_Source_Project', 'Open Source Project'],
])

function formatSourceTypeHeading(sourceType: string): string {
  return SOURCE_TYPE_LABELS.get(sourceType) ?? sourceType.replace(/_/g, ' ')
}

const REGION_TO_BADGE_CATEGORY = new Map<string, 'americas' | 'emea' | 'apac' | 'global'>([
  ['Americas', 'americas'],
  ['North_America', 'americas'],
  ['US', 'americas'],
  ['United States', 'americas'],
  ['EMEA', 'emea'],
  ['Europe', 'emea'],
  ['European Union', 'emea'],
  ['Switzerland', 'emea'],
  ['United Arab Emirates', 'emea'],
  ['Africa', 'emea'],
  ['APAC', 'apac'],
  ['Asia-Pacific', 'apac'],
  ['Asia', 'apac'],
  ['Japan', 'apac'],
  ['China', 'apac'],
  ['Hong Kong', 'apac'],
  ['China; Hong Kong', 'apac'],
  ['Global', 'global'],
])

/**
 * The authoritative sources a page lists, grouped by type, with the data file the page is built from.
 * One component for the drawer's Sources view and for the modal (embedded mode), so there is one copy.
 */
export const SourcesContent = ({
  viewType,
  dataSource,
}: {
  viewType: ViewType
  /** The page's own underlying CSV filename and last-updated date, when known. */
  dataSource?: string
}) => {
  const sources = useMemo(() => getSourcesForView(viewType), [viewType])

  // Group sources by type
  const groupedSources = useMemo(() => {
    const groups = new Map<string, TrustedSource[]>(
      SOURCE_TYPE_ORDER.map((type) => [type, [] as TrustedSource[]])
    )
    sources.forEach((source) => {
      const existing = groups.get(source.sourceType)
      if (existing) {
        existing.push(source)
      } else {
        groups.set(source.sourceType, [source])
      }
    })
    return Array.from(groups.entries())
  }, [sources])

  return (
    <div>
      <div className="mb-6">
        <p className="text-sm text-muted-foreground">Sources referenced for {viewType} data</p>
        {dataSource && (
          <p className="text-xs text-muted-foreground mt-1 font-mono break-all">{dataSource}</p>
        )}
      </div>

      {/* Sources grouped by type */}
      <div className="space-y-6">
        {groupedSources.map(([type, typeSources]) => {
          if (typeSources.length === 0) return null

          return (
            <div key={type}>
              <h3 className="type-block-title mb-3">{formatSourceTypeHeading(type)}</h3>
              <div className="grid gap-3">
                {typeSources.map((source) => (
                  <div
                    key={source.sourceId}
                    className="glass-panel min-w-0 p-4 hover:border-primary/30 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 break-words">
                        <a
                          href={source.primaryUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-foreground hover:text-primary font-medium inline-flex items-center gap-2 group max-md:min-h-touch"
                        >
                          {source.sourceName}
                          <span className="sr-only"> (opens in new tab)</span>
                          <ExternalLink
                            size={14}
                            aria-hidden="true"
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                          />
                        </a>
                        <p className="text-sm text-muted-foreground mt-1">{source.description}</p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        {source.region && (
                          <CategoryBadge
                            category={REGION_TO_BADGE_CATEGORY.get(source.region) ?? 'global'}
                            label={source.region.replace(/_/g, ' ')}
                          />
                        )}
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          Verified: {source.lastVerifiedDate}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-border text-center">
        <p className="text-xs text-muted-foreground">Total sources: {sources.length}</p>
      </div>
    </div>
  )
}
