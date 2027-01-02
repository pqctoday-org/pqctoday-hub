// SPDX-License-Identifier: AGPL-3.0-only
import { Link } from 'react-router'
import { ExternalLink, FlaskConical, Library, BookOpen } from 'lucide-react'
import { trustedSources } from '@/data/trustedSourcesData'
import { CSWP39_RESOURCE_MAP } from '../lib/cswp39ResourceMap'
import type { CSWP39StepId } from '../lib/cswp39Tier'

export interface RecommendedResourcesPanelProps {
  stepId: CSWP39StepId
  /** Only the lists: no heading and no rule above (a page that wraps it in a named closed section). */
  bare?: boolean
}

const SOURCE_TYPE_RANK: Record<string, number> = {
  Government: 0,
  Standards_Body: 1,
  Industry_Workgroup: 2,
  Academic: 3,
}

const TRUST_TIER_RANK: Record<string, number> = {
  '1_Authoritative': 0,
  '2_Core': 1,
}

export function RecommendedResourcesPanel({ stepId, bare }: RecommendedResourcesPanelProps) {
  // eslint-disable-next-line security/detect-object-injection
  const resources = CSWP39_RESOURCE_MAP[stepId]
  if (!resources) return null

  const filteredAuthSources = resources.authoritativeSourceFilter
    ? trustedSources
        .filter(
          (s) =>
            resources.authoritativeSourceFilter!(s) &&
            s.verificationStatus !== 'Deprecated' &&
            (s.trustTier === '1_Authoritative' || s.trustTier === '2_Core') &&
            s.sourceType !== 'Vendor' &&
            s.sourceType !== 'Industry_Analyst'
        )
        .sort(
          (a, b) =>
            (TRUST_TIER_RANK[a.trustTier] ?? 9) - (TRUST_TIER_RANK[b.trustTier] ?? 9) ||
            (SOURCE_TYPE_RANK[a.sourceType] ?? 9) - (SOURCE_TYPE_RANK[b.sourceType] ?? 9) ||
            b.localDocCount - a.localDocCount ||
            a.sourceName.localeCompare(b.sourceName)
        )
        .slice(0, 6)
    : []

  return (
    <div className={bare ? 'space-y-4' : 'space-y-4 mt-3 pt-3 border-t border-border'}>
      {!bare && (
        <div className="type-eyebrow font-semibold text-muted-foreground">
          Recommended resources
        </div>
      )}

      {/* In-app deep-links */}
      {resources.inApp.length > 0 && (
        <div>
          <div className="flex items-center gap-1.5 type-small font-medium text-foreground mb-1.5">
            <Library size={12} className="text-primary" />
            Examples in this app
          </div>
          <ul className="space-y-1">
            {resources.inApp.map((link) => (
              <li key={link.href + link.label}>
                <Link
                  to={link.href}
                  className="text-xs text-primary hover:underline"
                  title={link.hint}
                >
                  {link.label}
                </Link>
                {link.hint && (
                  <span className="text-xs text-muted-foreground ml-2">— {link.hint}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* External authoritative references */}
      {(resources.external.length > 0 || filteredAuthSources.length > 0) && (
        <div>
          <div className="flex items-center gap-1.5 type-small font-medium text-foreground mb-1.5">
            <BookOpen size={12} className="text-primary" />
            External authoritative references
          </div>
          <ul className="space-y-1">
            {resources.external.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                  title={link.hint}
                >
                  {link.label}
                  <ExternalLink size={10} />
                </a>
              </li>
            ))}
            {filteredAuthSources.map((src) => (
              <li key={src.sourceId}>
                <a
                  href={src.primaryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                  title={src.description}
                >
                  {src.sourceName}
                  {src.region ? ` (${src.region.replace(/_/g, ' ')})` : ''}
                  <ExternalLink size={10} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Playground row — horizontal scrollable strip */}
      {resources.playground.length > 0 && (
        <div>
          <div className="flex items-center gap-1.5 type-small font-medium text-foreground mb-1.5">
            <FlaskConical size={12} className="text-primary" />
            Try it in the Playground
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {resources.playground.map((tool) => (
              <Link
                key={tool.toolId}
                to={`/playground/${tool.toolId}`}
                className="shrink-0 px-3 py-1.5 rounded-md border border-border bg-muted/40 hover:bg-primary/10 hover:border-primary/40 text-xs text-foreground hover:text-primary transition-colors no-underline"
                title={tool.hint}
              >
                {tool.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
