// SPDX-License-Identifier: AGPL-3.0-only
/**
 * A Library document in the one record viewer (part H). The viewer is the grammar's
 * `KnowledgeRecordViewer`; this file only fills its slots with what a document carries that the
 * knowledge file does not: the lifecycle chip and its dates (V1, V3), the classification facts
 * (V5), the succession, revisions, CSWP 39 requirements with their evidence, the framework
 * crosswalk and the analysis (V6), the trust score and source policy (V7) and the endorsement
 * line (V9). The old Library drawer is gone; every page that opened it opens this.
 */
import { useMemo } from 'react'
import { Link } from 'react-router'
import { ExternalLink } from 'lucide-react'
import {
  Chip,
  KnowledgeRecordViewer,
  RoleButton,
  type ViewerExtra,
  type ViewerFact,
} from '@/components/grammar'
import { PillarDisclaimer } from '@/components/BusinessCenter/widgets/PillarDisclaimer'
import { CmsSourceGuide, LibraryReviewProcess } from '@/components/common/LibrarySourceLabels'
import { DocumentAnalysis } from '@/components/common/DocumentAnalysis'
import { SuccessionLinks } from '@/components/common/SuccessionLinks'
import { AddToCollection } from '@/components/shared/research/AddToCollection'
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'
import { PILLAR_TO_ZONE } from '@/data/cswp39ZoneData'
import { libraryEnrichments } from '@/data/libraryEnrichmentData'
import { findLibraryItemByRef, findLibrarySuccessor, type LibraryItem } from '@/data/libraryData'
import { maturityByRefId } from '@/data/maturityGovernanceData'
import { formatDate } from '@/lib/format'
import type { KnowledgeRecord } from '@/services/knowledge/knowledgeTypes'
import { relatedLeadersFor } from './relatedLeaders'
import { FrameworkCrosswalkPanel } from './FrameworkCrosswalkPanel'
import { documentTypeDescription } from './libraryDocumentTypes'
import { buildLibraryEndorsementUrl, buildLibraryFlagUrl } from './libraryEndorsement'
import {
  MISSING_REVIEWED_SUMMARY,
  SCOPE_VERIFICATION_NOTE,
  needsScopeVerification,
  paidSourceContext,
} from './libraryClaimSemantics'
import { resolveLibrarySourceAction } from './librarySourceAction'
import {
  libraryAssistantQuestion,
  libraryClassificationFacts,
  relatedLearnModules,
} from './redesign/libraryDetailFacts'
import { libraryFreshnessChip, libraryLifecycleChip } from './redesign/libraryChips'
import { documentDatesText, publisherStatusText, trustInfo } from './redesign/libraryPills'
import { canonicalRegionCodes, regionLabel } from './redesign/libraryRegions'
import { ruleBasedConfidenceLabel } from './ruleBasedConfidence'
import { WorldLinkPill } from '@/components/World/WorldLinkPill'
import { hasWorldLibraryRef } from '@/components/World/worldCoverage'
import { worldLibraryHref } from '@/components/World/worldHref'

/** The region codes of a document as names ("US;PQC-REGION-GLOBAL" reads "United States, Global"). */
function regionText(scope: string | undefined): string | undefined {
  if (!scope) return undefined
  const names = canonicalRegionCodes(scope).map(regionLabel)
  return names.length > 0 ? names.join(', ') : scope
}

/** The tag a Library document has in the knowledge file. */
export const libraryTag = (item: Pick<LibraryItem, 'referenceId'>) => `LIB:${item.referenceId}`

const PILLAR_ORDER = ['inventory', 'governance', 'lifecycle', 'observability', 'assurance'] as const

/** A reference id as a button that opens that document, when it is one the Library holds. */
function RefButton({
  refId,
  onOpenRef,
  followSuccessor = false,
}: {
  refId: string
  onOpenRef?: (referenceId: string) => void
  followSuccessor?: boolean
}) {
  const direct = onOpenRef ? findLibraryItemByRef(refId) : undefined
  const target = direct ?? (onOpenRef && followSuccessor ? findLibrarySuccessor(refId) : undefined)
  if (!target || !onOpenRef) return <code className="type-code">{refId}</code>
  return (
    <RoleButton
      emphasis="quiet"
      dense
      onClick={() => onOpenRef(target.referenceId)}
      title={
        direct
          ? `Open ${target.referenceId} — ${target.documentTitle}`
          : `${refId} has been superseded. Open ${target.referenceId} — ${target.documentTitle}`
      }
    >
      {direct ? refId : `${refId} → ${target.referenceId}`}
    </RoleButton>
  )
}

function Section({
  title,
  children,
  testId,
}: {
  title: string
  children: React.ReactNode
  testId?: string
}) {
  return (
    <section aria-label={title} data-testid={testId} className="flex flex-col gap-2">
      <h3 className="type-block-title">{title}</h3>
      {children}
    </section>
  )
}

/** The CSWP 39 requirements a document is cited for, by pillar: each pillar links to its Command Center zone, each requirement carries its own quotation, location and confidence. */
function Cswp39Requirements({ item }: { item: LibraryItem }) {
  const reqs = maturityByRefId.get(item.referenceId) ?? []
  const groups = PILLAR_ORDER.map((pillar) => ({
    pillar,
    reqs: reqs.filter((r) => r.pillar === pillar).sort((a, b) => a.maturityLevel - b.maturityLevel),
  })).filter((g) => g.reqs.length > 0)
  if (groups.length === 0) return null
  return (
    <Section title="CSWP-39 requirements" testId="viewer-cswp39">
      {groups.map((g) => {
        const zone = PILLAR_TO_ZONE[g.pillar]
        return (
          <div key={g.pillar} className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <Link
                to={`/business#zone-${zone}`}
                className="type-small font-semibold capitalize underline underline-offset-2 text-primary-legible"
                title={`Open the ${zone} zone in Command Center`}
              >
                {g.pillar}
              </Link>
              <span
                className="flex gap-1"
                role="img"
                aria-label={`Maturity levels covered: ${g.reqs.map((r) => r.maturityLevel).join(', ')}`}
              >
                {[1, 2, 3, 4].map((tier) => (
                  <span
                    key={tier}
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      g.reqs.some((r) => r.maturityLevel === tier) ? 'bg-primary' : 'bg-muted'
                    }`}
                  />
                ))}
              </span>
            </div>
            <ul className="flex flex-col gap-2">
              {g.reqs.map((r, i) => (
                <li key={i} className="type-small text-muted-foreground">
                  <code className="type-code text-primary-legible">L{r.maturityLevel}</code>{' '}
                  {r.requirement}
                  {r.evidenceQuote && (
                    <blockquote className="mt-1 border-l-2 border-border pl-2 italic line-clamp-3">
                      {r.evidenceQuote}
                    </blockquote>
                  )}
                  {(r.evidenceLocation || r.confidence) && (
                    <p className="type-small">
                      {r.evidenceLocation}
                      {r.evidenceLocation && r.confidence && ' · '}
                      {r.confidence && `${r.confidence} confidence`}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )
      })}
      <PillarDisclaimer />
      <Link
        to={`/compliance?tab=cswp39&evref=${encodeURIComponent(item.referenceId)}`}
        className="type-small font-semibold underline underline-offset-2 text-primary-legible"
      >
        Open in CSWP.39 evidence map
      </Link>
    </Section>
  )
}

/** Slot V6: what a document carries beyond the shared facts. */
function LibraryDetail({
  item,
  onOpenRef,
}: {
  item: LibraryItem
  onOpenRef?: (referenceId: string) => void
}) {
  const enrichment = libraryEnrichments[item.referenceId]
  const learnModules = relatedLearnModules(item)
  const typeDescription = documentTypeDescription(item.documentType)
  const builds = (item.dependencies ?? '')
    .split(';')
    .map((d) => d.trim())
    .filter(Boolean)
  return (
    <div className="flex flex-col gap-4">
      <SuccessionLinks item={item} onOpenRef={onOpenRef} />
      {typeDescription && (
        <p data-testid="viewer-type-description" className="type-small text-muted-foreground">
          <strong>Document type, {item.documentType.trim()}:</strong> {typeDescription}
        </p>
      )}
      {(item.algorithmFamily ||
        item.securityLevels ||
        item.protocolOrToolImpact ||
        item.toolchainSupport) && (
        <p className="type-small text-muted-foreground">
          Catalog classifications and impact tags are pqctoday analysis. They may not be statements
          made by the publisher.
        </p>
      )}
      {item.categories?.length > 0 && (
        <Section title="Categories">
          <div className="flex flex-wrap gap-2">
            {item.categories.map((c) => (
              <Chip key={c} family="category" word={c} />
            ))}
          </div>
        </Section>
      )}
      {builds.length > 0 && (
        <Section title="Builds on">
          <div className="flex flex-wrap gap-1">
            {builds.map((d) => (
              <RefButton key={d} refId={d} onOpenRef={onOpenRef} followSuccessor />
            ))}
          </div>
        </Section>
      )}
      {learnModules.length > 0 && (
        <Section title={`Learn modules that use this document (${learnModules.length})`}>
          <ul className="flex flex-wrap gap-2" data-testid="viewer-learn-modules">
            {learnModules.map((m) => (
              <li key={m.id}>
                <Link
                  to={`/learn/${m.id}`}
                  className="type-small underline underline-offset-2 text-primary-legible"
                >
                  {MODULE_CATALOG[m.id]?.title ?? m.title}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
      {item.priorRevisions && item.priorRevisions.length > 0 && (
        <Section title={`Previous revisions (${item.priorRevisions.length})`}>
          <ul className="flex flex-col gap-2">
            {item.priorRevisions.map((rev) => (
              <li key={rev.referenceId} className="type-small flex flex-wrap items-center gap-2">
                <span>{rev.documentTitle}</span>
                <Chip {...libraryLifecycleChip({ lifecycleLabel: rev.lifecycleLabel })} />
                <RefButton refId={rev.referenceId} onOpenRef={onOpenRef} />
                {rev.downloadUrl && (
                  <a
                    href={rev.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 underline underline-offset-2 text-primary-legible"
                    title={`Open source for ${rev.referenceId}`}
                  >
                    <ExternalLink size={13} aria-hidden="true" />
                    Source
                  </a>
                )}
              </li>
            ))}
          </ul>
        </Section>
      )}
      <Cswp39Requirements item={item} />
      {enrichment && (
        <Section title="Analysis">
          <DocumentAnalysis enrichment={enrichment} relatedLeaders={relatedLeadersFor(item)} />
        </Section>
      )}
      <FrameworkCrosswalkPanel item={item} />
      {item.applicableIndustries?.length > 0 && (
        <Section title="Applicable industries">
          <div className="flex flex-wrap gap-2">
            {item.applicableIndustries.map((ind) => (
              <Chip key={ind} family="category" word={ind} />
            ))}
          </div>
        </Section>
      )}
      {hasWorldLibraryRef(item.referenceId) && (
        <Section title="In the World">
          <div>
            <WorldLinkPill
              to={worldLibraryHref(item.referenceId)}
              title="Open the City building and service that cites this document"
              testId="library-world-link"
            />
          </div>
        </Section>
      )}
      <Section title="Your collections">
        <AddToCollection record={item} />
      </Section>
    </div>
  )
}

/** Slot V7, "Source & trust": the trust score, the source policy and how the source was reviewed. */
function LibrarySourceAndTrust({ item }: { item: LibraryItem }) {
  const trust = trustInfo(item.referenceId)
  const sourceAction = resolveLibrarySourceAction(item)
  const paid = paidSourceContext(item)
  const rows: { label: string; value?: string }[] = [
    {
      label: 'Trust score',
      value: trust.score != null ? `${trust.score} (${trust.source})` : undefined,
    },
    { label: 'Source quality', value: item.downloadUrlQuality },
    { label: 'Vetting body', value: item.vettingBody?.join(', ') },
    {
      label: 'Confidence score',
      value: item.confidenceScore != null ? `${item.confidenceScore}/100` : undefined,
    },
  ].filter((r) => r.value && r.value !== '—')
  return (
    <div className="flex flex-col gap-3" data-testid="viewer-trust">
      <p className="type-small text-muted-foreground">
        Trust rates how well this catalog record is sourced and checked. It does not say how mature
        the document is; see its lifecycle and document status at the top.
      </p>
      {rows.length > 0 && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 type-small">
          {rows.map((r) => (
            <div key={r.label} className="contents">
              <dt className="type-eyebrow">{r.label}</dt>
              <dd>{r.value}</dd>
            </div>
          ))}
        </dl>
      )}
      <LibraryReviewProcess item={item} />
      <CmsSourceGuide item={item} />
      {needsScopeVerification(item) && (
        <p className="type-small text-muted-foreground">{SCOPE_VERIFICATION_NOTE}</p>
      )}
      {paid && <p className="type-small text-muted-foreground">{paid}</p>}
      <p className="type-small text-muted-foreground">
        <strong>{sourceAction.label}.</strong> {sourceAction.description}
      </p>
    </div>
  )
}

export interface LibraryViewerExtraOptions {
  /** Open another document in the same viewer (Builds on, succession, revisions). */
  onOpenRef?: (referenceId: string) => void
  /** The reader has bookmarked this document (Save shows as pressed). */
  saved?: boolean
}

/** What the one viewer needs from a Library document to match the old drawer. */
export function libraryViewerExtra(
  item: LibraryItem,
  { onOpenRef, saved }: LibraryViewerExtraOptions = {}
): ViewerExtra {
  const sourceAction = resolveLibrarySourceAction(item)
  const status = publisherStatusText(item.documentStatus, item.lifecycleLabel)
  const own: [string, string | undefined][] = [
    ['Document status', status],
    ['Type', item.documentType],
    ['Catalog algorithm classification', item.algorithmFamily],
    ['Catalog security-level tags', item.securityLevels],
    ['Region', regionText(item.regionScope)],
    ['Migration urgency', item.migrationUrgency],
    ['Confidence', ruleBasedConfidenceLabel(item)],
    [
      'Referenced by Library records',
      item.citationCount != null ? String(item.citationCount) : undefined,
    ],
    ...libraryClassificationFacts(item).map((f): [string, string] => [f.label, f.value]),
  ]
  const facts: ViewerFact[] = own
    .filter(([, v]) => v && v !== '—')
    .map(([label, value]) => ({ key: label, label, value: value as string, full: true }))
  // The first publication date is the viewer's own identity line; only the catalog dates follow.
  const updated = documentDatesText(item.initialPublicationDate, item.lastUpdateDate)
    .split(' · ')
    .filter((part) => !part.startsWith('First published'))
    .join(' · ')
  const checked = item.lastVerified ? formatDate(item.lastVerified, 'day', { relative: false }) : ''
  const identityNote = [updated, checked && `catalog checked ${checked}`]
    .filter(Boolean)
    .join(' · ')
  return {
    sourceHref: sourceAction.href,
    status: libraryLifecycleChip(item),
    chips: [libraryFreshnessChip(item)].filter((c): c is NonNullable<typeof c> => c !== null),
    summary: item.shortDescription?.trim() || MISSING_REVIEWED_SUMMARY,
    identityNote: identityNote || undefined,
    facts,
    omitFacts: ['document_status', 'document_type'],
    detail: <LibraryDetail item={item} onOpenRef={onOpenRef} />,
    sourceAndTrust: <LibrarySourceAndTrust item={item} />,
    endorseUrl: buildLibraryEndorsementUrl(item, true),
    flagUrl: buildLibraryFlagUrl(item, true),
    assistantQuestion: libraryAssistantQuestion(item),
    saved,
  }
}

/** A Library row as the viewer reads it, for a document the knowledge file does not hold yet. */
export function libraryKnowledgeRecord(item: LibraryItem): KnowledgeRecord {
  return {
    id: libraryTag(item),
    kind: 'library document',
    type: 'library',
    family: 'library',
    label: item.documentTitle,
    link: `/library?ref=${encodeURIComponent(item.referenceId)}`,
    status: item.documentStatus,
    verified: item.lastVerified || undefined,
    fields: {
      authors_or_organization: item.authorsOrOrganization,
      initial_publication_date: item.initialPublicationDate,
    },
  }
}

export interface LibraryRecordViewerProps {
  /** The document to show, or null for closed. */
  item: LibraryItem | null
  onClose: () => void
  /** Open another document (Builds on, succession, a related document). */
  onOpenRef?: (referenceId: string) => void
  /** Keep the document (Save). */
  onToggleBookmark?: (referenceId: string) => void
  bookmarked?: boolean
  /** The knowledge file holds no record for this document. */
  onNotFound?: (referenceId: string) => void
  /** Open a related record that is not a Library document (a page that stays in its router passes this; without it the record's address loads). */
  onOpenOtherRecord?: (tag: string) => void
}

/** The Library's document viewer: the one record viewer, filled from the knowledge file and the Library row. */
export function LibraryRecordViewer({
  item,
  onClose,
  onOpenRef,
  onToggleBookmark,
  bookmarked,
  onNotFound,
  onOpenOtherRecord,
}: LibraryRecordViewerProps) {
  const extra = useMemo(
    () => (item ? () => libraryViewerExtra(item, { onOpenRef, saved: bookmarked }) : undefined),
    [item, onOpenRef, bookmarked]
  )
  const fallback = useMemo(() => (item ? libraryKnowledgeRecord(item) : undefined), [item])
  // The document itself leads the viewer's actions when the Library has a public link to it.
  const source = item ? resolveLibrarySourceAction(item) : undefined
  const openSource = source?.href ? { href: source.href, label: source.label } : undefined
  return (
    <KnowledgeRecordViewer
      tag={item ? libraryTag(item) : null}
      openSource={openSource}
      onClose={onClose}
      onNotFound={onNotFound ? () => item && onNotFound(item.referenceId) : undefined}
      onOpenRelated={(tag) => {
        if (tag.startsWith('LIB:') && onOpenRef) onOpenRef(tag.slice(4))
        else if (onOpenOtherRecord) onOpenOtherRecord(tag)
        else window.location.assign(`/go/${encodeURIComponent(tag)}`)
      }}
      onSave={onToggleBookmark ? (tag) => onToggleBookmark(tag.slice(4)) : undefined}
      extra={extra}
      fallback={fallback}
      feedbackCategory="library-resource-endorsement"
      pagePath="/library"
    />
  )
}
