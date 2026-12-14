// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Opens one compliance framework in the one record viewer (part H). The traceability chain, the
 * dated phases, what an auditor checks, the links to other pages and the CSWP.39 requirements go
 * in the viewer's type detail slot (V6); the trust fields go in "Source & trust" (V7); the
 * related and overlapping records go in the related panel (V8). The viewer supplies the header,
 * the summary, the provenance line and the actions. Used by every Compliance tab.
 */
import { useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Network } from 'lucide-react'
import {
  BlockFrame,
  Chip,
  RecordViewer,
  RoleButton,
  StepStrip,
  type RelatedItem,
  type ViewerFact,
  type ViewerRecord,
} from '@/components/grammar'
import {
  bindingDataPresent,
  conceptIdForFramework,
  type ComplianceFramework,
} from '@/data/complianceData'
import { BINDING_GROUP_META, BINDING_SCOPED_META, bindingGroupOf } from '@/utils/bindingSplit'
import { hasGraphEdges } from '@/utils/conceptXwalkGraph'
import { maturityByRefId } from '@/data/maturityGovernanceData'
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'
import { getTrustedSource } from '@/data/trustedSourcesData'
import { getAuthoritativeSource } from '@/data/authoritativeSourcesData'
import { ReviewedBadge } from '@/components/ui/ReviewedBadge'
import { RevisionDrilldownPanel } from '@/components/ui/RevisionDrilldownPanel'
import { SourcePassagesDrawer } from '@/components/ui/SourcePassagesDrawer'
import { useRevisions, byRecord } from '@/hooks/useRevisions'
import { useAskAssistant } from '@/hooks/useAskAssistant'
import { frameworkQuestion } from '@/utils/askAssistantQuestions'
import { buildFrameworkEndorsementUrl, buildFrameworkFlagUrl } from '../complianceEndorsement'
import { SourceFreshnessBadge } from '../SourceFreshnessBadge'
import { FrameworkConceptGraphModal } from '../FrameworkConceptGraphModal'
import { frameworkPageLinks, frameworkTimelineEntries } from '../frameworkLinks'
import { copyRecordLink, useViewerFeedback } from '../useViewerFeedback'
import { instrumentReadingNotes } from '../requirements/requirementsModel'
import { WorldLinkPill } from '@/components/World/WorldLinkPill'
import { globeCountryName } from '@/components/World/worldCoverage'
import { worldGlobeCountryHref } from '@/components/World/worldHref'
import {
  buildDrawerDetail,
  NO_STRUCTURED_DATE_LABEL,
  type CrosswalkTarget,
  type DrawerDetail,
  type PillarId,
} from './pillarModel'

/**
 * A compliance row's trustedSourceId resolves against EITHER of two registries that are
 * complementary, not one a subset of the other (113 of 167 active rows resolve in both, 26 only
 * in the trusted sources, 28 only in the authoritative sources, none in neither). Never show the
 * raw id: always resolve to a name.
 */
function resolveTrustedSourceName(trustedSourceId?: string): { name: string; url?: string } | null {
  if (!trustedSourceId) return null
  const trusted = getTrustedSource(trustedSourceId)
  if (trusted) return { name: trusted.sourceName, url: trusted.primaryUrl }
  const authoritative = getAuthoritativeSource(trustedSourceId)
  if (authoritative) return { name: authoritative.sourceName, url: authoritative.primaryUrl }
  return null
}

/** Never let a malformed URL crash the viewer: falls back to the raw string. */
function safeHostname(url: string): string {
  try {
    return new URL(url).hostname
  } catch {
    return url
  }
}

/**
 * The CSWP.39 maturity-evidence grid is keyed by LIBRARY document ref_ids/titles, extracted
 * independently of the compliance rows, so a framework's own `id` almost never matches a key.
 * Resolve to a ref_id that is actually covered: the framework's own library citations first, then
 * the crosswalk's "other side" names.
 */
function resolveMaturityRefId(
  framework: ComplianceFramework,
  crosswalkNames: string[]
): string | null {
  for (const ref of framework.libraryRefs) {
    if (maturityByRefId.has(ref)) return ref
  }
  for (const name of crosswalkNames) {
    if (maturityByRefId.has(name)) return name
  }
  return null
}

const frameworkTag = (id: string) => `CMP:${id}`
const libraryTag = (ref: string) => `LIB:${ref}`

interface FrameworkViewerHostProps {
  framework: ComplianceFramework | null
  pillar: PillarId
  onClose: () => void
  /** "Open CSWP.39 crosswalk": jump to the explorer for this row. */
  onOpenCswp39?: (refId: string) => void
  /** Save: keep this framework in My Frameworks. */
  onTrack?: (framework: ComplianceFramework) => void
  isTracked?: boolean
  /** A related or overlapping record chosen in the viewer. */
  onSelectRelated?: (target: CrosswalkTarget) => void
}

/** The "Source & trust" body (V7): visible to every reader, on every tab. */
function SourceAndTrust({
  framework,
  trustedSource,
}: {
  framework: ComplianceFramework
  trustedSource: { name: string } | null
}) {
  const [drilldownOpen, setDrilldownOpen] = useState(false)
  const { revisions } = useRevisions()
  const row = (label: string, value: ReactNode, testId?: string) => (
    <div className="contents">
      <dt className="type-eyebrow">{label}</dt>
      <dd className="min-w-0 break-words" data-testid={testId}>
        {value}
      </dd>
    </div>
  )
  return (
    <>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 type-small">
        {framework.website &&
          row(
            'Official source',
            <a
              href={framework.website}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 text-primary-legible"
            >
              {safeHostname(framework.website)}
            </a>
          )}
        {framework.enforcementBody && row('Publisher or scheme body', framework.enforcementBody)}
        {framework.bindingStatus &&
          bindingDataPresent() &&
          row(
            'Binding',
            <>
              <span className="font-semibold">
                {framework.bindingStatus === 'mandatory_for_scope'
                  ? BINDING_SCOPED_META.chip
                  : BINDING_GROUP_META[bindingGroupOf(framework.bindingStatus)].chip}
              </span>
              {framework.bindingStatus === 'mandatory_for_scope' && framework.bindingScope && (
                <span className="block text-muted-foreground">
                  Its text says it applies to &ldquo;{framework.bindingScope}&rdquo;
                  {framework.bindingScopeEn ? (
                    <> (our translation: &ldquo;{framework.bindingScopeEn}&rdquo;)</>
                  ) : null}
                </span>
              )}
              {framework.bindingBasis && (
                <span className="block text-muted-foreground">Basis: {framework.bindingBasis}</span>
              )}
            </>,
            'drawer-binding'
          )}
        {trustedSource && row('Trusted source', trustedSource.name)}
        {typeof framework.confidenceScore === 'number' &&
          row('Confidence score', `${framework.confidenceScore}/100`)}
        {framework.peerReviewed && row('Peer reviewed', framework.peerReviewed)}
        {row('Source freshness', <SourceFreshnessBadge lastVerified={framework.lastVerified} />)}
        {/* The review line ("<reviewer> · <month> · via <method>") sits here rather than on the
            list row: the reviewer string is free text. A click opens the full revision history. */}
        {row(
          'Last reviewed',
          <ReviewedBadge
            domain="compliance"
            entityId={framework.id}
            onOpenDrilldown={() => setDrilldownOpen(true)}
          />
        )}
      </dl>
      {drilldownOpen && (
        <RevisionDrilldownPanel
          domain="compliance"
          entityId={framework.id}
          entityLabel={framework.label}
          revisions={byRecord(revisions, 'compliance', framework.id)}
          onClose={() => setDrilldownOpen(false)}
          sharePath={`/compliance?framework=${encodeURIComponent(framework.id)}`}
        />
      )}
    </>
  )
}

/**
 * The reading guide checked against the instrument itself (scope, dates, where to read), for the
 * instruments that have one. Opening the record shows it, as opening the instrument always did; the
 * Requirements tab's practices section shows the same guide.
 */
function FrameworkReadingGuide({ framework }: { framework: ComplianceFramework }) {
  const notes = instrumentReadingNotes.get(framework.id)
  if (!notes) return null
  return (
    <BlockFrame title="How to read it">
      <dl className="grid gap-2 type-small">
        <div>
          <dt className="type-eyebrow">In scope under the source</dt>
          <dd>{notes.scope}</dd>
        </div>
        <div>
          <dt className="type-eyebrow">Dates to check</dt>
          <dd>{notes.dates}</dd>
        </div>
        <div>
          <dt className="type-eyebrow">Where to read</dt>
          <dd>{notes.locator}</dd>
        </div>
      </dl>
    </BlockFrame>
  )
}

/** The pages the framework points at: site, library documents, timeline entries, certificate records. */
function FrameworkPages({ framework }: { framework: ComplianceFramework }) {
  const links = frameworkPageLinks(framework)
  const timeline = frameworkTimelineEntries(framework)
  if (links.length === 0 && framework.libraryRefs.length === 0 && timeline.length === 0) return null
  const linkClass = 'underline underline-offset-2 text-primary-legible'
  return (
    <div className="flex flex-col gap-3" data-testid="framework-pages">
      {links.length > 0 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 type-small">
          {links.map((l) => (
            <li key={l.key}>
              {l.external ? (
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={l.title}
                  className={linkClass}
                >
                  {l.label}
                </a>
              ) : (
                <Link to={l.href} title={l.title} className={linkClass}>
                  {l.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
      )}
      {framework.libraryRefs.length > 0 && (
        <BlockFrame title="Related documents">
          <ul className="flex flex-col gap-1 type-small">
            {framework.libraryRefs.map((ref) => (
              <li key={ref}>
                <Link to={`/library?ref=${encodeURIComponent(ref)}`} className={linkClass}>
                  {ref}
                </Link>
              </li>
            ))}
          </ul>
        </BlockFrame>
      )}
      {timeline.length > 0 && (
        <BlockFrame title="Timeline entries">
          <ul className="flex flex-col gap-2 type-small">
            {timeline.map((t) => (
              <li key={t.ref}>
                <Link to={t.href} className={linkClass}>
                  {t.label}
                </Link>{' '}
                <span className="text-muted-foreground">
                  {t.eventCount === 0
                    ? 'no events in timeline'
                    : `${t.eventCount} event${t.eventCount > 1 ? 's' : ''} · ${t.span}`}
                </span>
                {t.events.length > 0 && (
                  <ul className="ml-4 list-[circle] text-muted-foreground">
                    {t.events.map((e) => (
                      <li key={`${e.title}-${e.years}`}>
                        <Link to={e.href} className={linkClass}>
                          {e.title}
                        </Link>{' '}
                        ({e.years})
                      </li>
                    ))}
                    {t.more > 0 && <li>+{t.more} more on the timeline</li>}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </BlockFrame>
      )}
    </div>
  )
}

/** The CSWP.39 requirements extracted from the sources this framework cites, and the way into the explorer. */
function Cswp39Requirements({
  framework,
  maturityRefId,
  onOpenCswp39,
}: {
  framework: ComplianceFramework
  maturityRefId: string | null
  onOpenCswp39?: (refId: string) => void
}) {
  const items = useMemo(
    () => framework.libraryRefs.flatMap((ref) => maturityByRefId.get(ref) ?? []),
    [framework.libraryRefs]
  )
  return (
    <BlockFrame title="CSWP.39 requirements" hideTitle={items.length === 0}>
      {items.length > 0 && (
        <ul className="flex flex-col gap-1 type-small" aria-label="CSWP.39 governance requirements">
          {items.slice(0, 6).map((req, i) => (
            <li key={i} className="flex flex-wrap items-baseline gap-2">
              <Chip family="category" word={`L${req.maturityLevel}`} />
              <span className="type-eyebrow">{req.pillar}</span>
              <span className="min-w-0 flex-1">{req.requirement}</span>
            </li>
          ))}
          {items.length > 6 && <li className="text-muted-foreground">+{items.length - 6} more</li>}
        </ul>
      )}
      <RoleButton
        dense
        disabled={!maturityRefId}
        title={
          maturityRefId
            ? undefined
            : "No CSWP.39 maturity requirements have been extracted for this framework's linked source(s) yet"
        }
        onClick={() => maturityRefId && onOpenCswp39?.(maturityRefId)}
        className="self-start"
      >
        Open CSWP.39 crosswalk
      </RoleButton>
    </BlockFrame>
  )
}

/** The traceability chain, the dated phases and what an auditor checks (the record's own detail). */
function ChainPhasesAuditor({ d }: { d: DrawerDetail }) {
  const undated = d.phases.every((ph) => ph.label === NO_STRUCTURED_DATE_LABEL)
  return (
    <>
      <BlockFrame title="Traceability chain">
        <ol className="flex flex-col gap-2">
          {d.chain.map((node, i) => (
            <li
              key={`${node.kind}-${i}`}
              className="rounded-2xl border border-border bg-card p-3"
              data-chain-node={node.kind}
            >
              <p className="type-eyebrow">{node.kind}</p>
              <p
                className="type-body font-semibold"
                title={node.label && node.label !== node.value ? node.value : undefined}
              >
                {node.label ?? node.value}
              </p>
              {node.sub && <p className="type-small text-muted-foreground">{node.sub}</p>}
            </li>
          ))}
        </ol>
      </BlockFrame>
      <BlockFrame title={undated ? 'Dates this record states' : 'Deadline phases'}>
        {undated ? (
          <p className="type-small">{NO_STRUCTURED_DATE_LABEL}</p>
        ) : (
          <StepStrip
            label="Deadline phases"
            steps={d.phases.map((ph, i) => ({
              id: String(i),
              label: `${ph.year} · ${ph.label}`,
            }))}
            currentId=""
            className="flex-wrap"
          />
        )}
      </BlockFrame>
      <BlockFrame title="What an auditor checks">
        <p className="type-small text-muted-foreground">{d.dossierFocus}</p>
        <ul className="list-disc pl-5 type-small">
          {d.dossierItems.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </BlockFrame>
    </>
  )
}

/** The crosswalk rows as related records: a row that names a record we hold opens it; one that does not is inert, with the reason. */
function relatedFromCrosswalk(d: DrawerDetail): {
  items: RelatedItem[]
  targets: Map<string, CrosswalkTarget>
} {
  const targets = new Map<string, CrosswalkTarget>()
  const items: RelatedItem[] = d.crosswalk.map((c, i) => {
    const note = c.pinned ? <span data-testid="drawer-edition-link">{c.note}</span> : c.note
    if (!c.target)
      return {
        tag: `none:${i}`,
        title: c.label,
        type: 'framework',
        inert: true,
        note: <>{note} · No record in this library to open for this entry.</>,
      }
    const tag = c.target.kind === 'framework' ? frameworkTag(c.target.id) : libraryTag(c.target.ref)
    targets.set(tag, c.target)
    return {
      tag,
      title: c.label,
      type: c.target.kind === 'framework' ? 'framework' : 'document',
      note,
    }
  })
  // Edition links ("Replaces an older edition") stay at the top of their group, in full.
  const pinned = d.crosswalk.map((c) => Boolean(c.pinned))
  const order = items
    .map((_, i) => i)
    .sort((a, b) => Number(pinned[b]) - Number(pinned[a]) || a - b)
  return { items: order.map((i) => items[i]), targets }
}

export function FrameworkViewerHost(props: FrameworkViewerHostProps) {
  if (!props.framework) return null
  return <OpenFramework key={props.framework.id} {...props} framework={props.framework} />
}

function OpenFramework({
  framework,
  pillar,
  onClose,
  onOpenCswp39,
  onTrack,
  isTracked,
  onSelectRelated,
}: FrameworkViewerHostProps & { framework: ComplianceFramework }) {
  const askAssistant = useAskAssistant()
  const [graphOpen, setGraphOpen] = useState(false)
  const feedback = useViewerFeedback({
    resourceType: 'Compliance Framework',
    resourceLabel: framework.label,
    endorseUrl: buildFrameworkEndorsementUrl(framework),
    flagUrl: buildFrameworkFlagUrl(framework),
  })

  const d = useMemo(() => buildDrawerDetail(framework, pillar), [framework, pillar])
  const maturityRefId = resolveMaturityRefId(
    framework,
    d.crosswalk.map((c) => c.name)
  )
  const trustedSource = resolveTrustedSourceName(framework.trustedSourceId)
  const graphConceptId = conceptIdForFramework(framework)
  const showGraph = graphConceptId !== undefined && hasGraphEdges(graphConceptId)
  const { items: related, targets } = useMemo(() => relatedFromCrosswalk(d), [d])

  const hasTrust = Boolean(
    framework.website ||
    trustedSource ||
    framework.enforcementBody ||
    (framework.bindingStatus && bindingDataPresent())
  )
  const facts: ViewerFact[] = [
    { key: 'jurisdiction', value: d.juris, full: true },
    ...(framework.deadline ? [{ key: 'deadline', value: framework.deadline, full: true }] : []),
    ...(framework.notes ? [{ key: 'notes', value: framework.notes, full: true }] : []),
  ]

  const globeCountry = (framework.countries ?? [])
    .map((c) => globeCountryName(c))
    .find((c): c is string => Boolean(c))

  const record: ViewerRecord = {
    tag: frameworkTag(framework.id),
    typeLabel: d.pillarLabel,
    status: { family: 'category', word: d.pqcLabel },
    title: d.name,
    issuedBy: framework.enforcementBody || undefined,
    summary: framework.description || undefined,
    provenance: {
      reviewed: Boolean(framework.lastVerified),
      verified: framework.lastVerified ?? null,
      sourceHref: framework.website || undefined,
    },
    facts,
    detail: (
      <div className="flex flex-col gap-4">
        {d.publishedByLine && (
          <p className="type-small text-muted-foreground" data-testid="drawer-published-by">
            {d.publishedByLine}
          </p>
        )}
        <FrameworkReadingGuide framework={framework} />
        <FrameworkPages framework={framework} />
        {globeCountry && (
          <div>
            <WorldLinkPill
              to={worldGlobeCountryHref(globeCountry)}
              label={`See ${globeCountry} in the World`}
              title={`Open ${globeCountry} on the World Globe`}
              testId="compliance-world-link"
            />
          </div>
        )}
        <SourcePassagesDrawer chunkId={`compliance-${framework.id}`} />
        <Cswp39Requirements
          framework={framework}
          maturityRefId={maturityRefId}
          onOpenCswp39={onOpenCswp39}
        />
        {showGraph && graphConceptId && (
          <>
            <RoleButton dense onClick={() => setGraphOpen(true)} className="self-start">
              <Network size={14} aria-hidden="true" />
              Open concept graph
            </RoleButton>
            <FrameworkConceptGraphModal
              isOpen={graphOpen}
              onClose={() => setGraphOpen(false)}
              centerConceptId={graphConceptId}
              title={framework.label}
              frameworkId={framework.id}
            />
          </>
        )}
        {(framework.learnModules ?? []).length > 0 && (
          <BlockFrame title="Learn this">
            <ul className="flex flex-col gap-1 type-small">
              {(framework.learnModules ?? []).map((id) => (
                <li key={id}>
                  <Link
                    to={`/learn/${id}`}
                    className="underline underline-offset-2 text-primary-legible"
                  >
                    {MODULE_CATALOG[id]?.title ?? id}
                  </Link>
                </li>
              ))}
            </ul>
          </BlockFrame>
        )}
        <ChainPhasesAuditor d={d} />
      </div>
    ),
    sourceAndTrust: hasTrust ? (
      <SourceAndTrust framework={framework} trustedSource={trustedSource} />
    ) : undefined,
    related,
  }

  const openSourceHref = framework.website?.trim() || trustedSource?.url?.trim()

  return (
    <RecordViewer
      record={record}
      onClose={onClose}
      onAskAssistant={() => askAssistant(frameworkQuestion(framework.label))}
      openSource={openSourceHref ? { href: openSourceHref, label: 'Open document' } : undefined}
      onCopyLink={copyRecordLink}
      onSave={onTrack ? () => onTrack(framework) : undefined}
      saved={onTrack ? Boolean(isTracked) : undefined}
      onOpenRelated={(tag) => {
        const target = targets.get(tag)
        if (target) onSelectRelated?.(target)
      }}
      onEndorse={feedback.onEndorse}
      onFlag={feedback.onFlag}
    />
  )
}
