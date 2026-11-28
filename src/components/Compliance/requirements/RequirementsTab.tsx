// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Sources & practices — the reading room, as the list shape. "What does this obligation require,
 * and who says so?"
 *
 * A reading list, not a checklist. No checkbox, no owner, no evidence column, and no percentage:
 * the corpus is model-extracted from cited documents, and a completion figure would claim
 * precision the data has not got. Counts are context only.
 *
 * First screen: the one filter row (lens, Source type pills, search), the Who issues them chart,
 * then the list of instruments (25 at a time); a row opens the one record viewer. Read practices
 * on a row opens the closed section after the list: the instrument's reading notes and its cited
 * documents with the practices read from each.
 */
import { useMemo, useState } from 'react'
import {
  AccordionGroup,
  ChartPanel,
  Chip,
  EmptyState,
  ListFooter,
  RecordList,
  RoleButton,
  verbLabel,
  type AccordionItem,
  type ActiveFilter,
  type FacetColumnGroup,
  type ShapeSection,
} from '@/components/grammar'
import { StoryRow } from '@/components/storybook'
import { DeepLinkNotice } from '@/components/common/DeepLinkNotice'
import {
  complianceFrameworks,
  type BodyType,
  type ComplianceFramework,
} from '@/data/complianceData'
import type { MaturityRequirement } from '@/types/MaturityTypes'
import { useComplianceSelectionStore } from '@/store/useComplianceSelectionStore'
import type { ObligationRow } from '../obligations/obligationsModel'
import { ComplianceTabFrame, type ComplianceChrome } from '../ComplianceTabFrame'
import { BODY_TYPE_LABEL, frameworkRichRow, frameworkTag } from '../complianceRowParts'
import {
  OUT_OF_SCOPE_REASON,
  citationIndex,
  documentsFor,
  instrumentReadingNotes,
  resolveRequirementsPick,
  totalFor,
  type SourceDocument,
} from './requirementsModel'

const PILLAR_LABEL: Record<string, string> = {
  governance: 'Governance',
  inventory: 'Inventory',
  lifecycle: 'Lifecycle',
  observability: 'Observability',
  assurance: 'Assurance',
}

const PAGE = 25

/** One pillar's extracted practices, 25 at a time. */
function PracticeGroup({
  docRef,
  pillar,
  requirements,
}: {
  docRef: string
  pillar: string
  requirements: MaturityRequirement[]
}) {
  const [shown, setShown] = useState(PAGE)
  const visible = requirements.slice(0, shown)
  return (
    <section aria-label={`${PILLAR_LABEL[pillar] ?? pillar}, ${requirements.length}`}>
      <h5 className="type-eyebrow flex items-baseline gap-2">
        {PILLAR_LABEL[pillar] ?? pillar}
        <span className="font-normal normal-case text-muted-foreground">{requirements.length}</span>
      </h5>
      <ul className="mt-1 flex flex-col gap-2">
        {visible.map((req, i) => (
          <StoryRow as="li" key={`${docRef}-${pillar}-${i}`} className="flex flex-col gap-1">
            <p className="type-small">{req.requirement}</p>
            <p className="flex flex-wrap items-center gap-1">
              <Chip family="category" word={`L${req.maturityLevel}`} />
              <Chip family="category" word={req.assetClass} />
            </p>
            {req.evidenceQuote && (
              <blockquote className="border-l-2 border-border pl-2.5 type-small italic text-muted-foreground">
                {req.evidenceQuote}
                {req.evidenceLocation && (
                  <span className="ml-1 font-mono not-italic">— {req.evidenceLocation}</span>
                )}
              </blockquote>
            )}
          </StoryRow>
        ))}
      </ul>
      {requirements.length > PAGE && (
        <ListFooter
          shown={visible.length}
          total={requirements.length}
          onShowMore={() => setShown((n) => n + PAGE)}
          className="mt-2"
        />
      )}
    </section>
  )
}

/** One cited document: where the practices were read, how they were extracted, and the practices by pillar. */
function DocumentBody({ doc }: { doc: SourceDocument }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="flex flex-wrap items-center gap-2 type-small text-muted-foreground">
        <span className="font-mono">{doc.refId}</span>
        {doc.sourceUrl && (
          <a
            href={doc.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 text-primary-legible"
          >
            {verbLabel('source')}
          </a>
        )}
      </p>
      {/* The reason no percentage appears anywhere on this page. */}
      <p className="flex flex-wrap items-center gap-2 type-small text-muted-foreground">
        <Chip family="source" word="Not yet reviewed" />
        <span>
          machine-extracted by {doc.extractionModel || 'unknown model'}
          {doc.extractionDate ? ` · ${doc.extractionDate}` : ''} · confidence {doc.confidence}
        </span>
      </p>
      {doc.alsoCitedBy.length > 0 && (
        <p className="type-small text-muted-foreground">
          Also cited by{' '}
          <span className="font-semibold text-foreground">{doc.alsoCitedBy.join(', ')}</span> —
          these are the same extracted practices, read through a different instrument.
        </p>
      )}
      {doc.pillars.map((group) => (
        <PracticeGroup
          key={group.pillar}
          docRef={doc.refId}
          pillar={group.pillar}
          requirements={group.requirements}
        />
      ))}
    </div>
  )
}

interface RequirementsTabProps {
  chrome: ComplianceChrome
  /** The register: the engine's rows for the chosen scope, or every active entry when none is set. */
  rows: ObligationRow[]
  /**
   * `?reqfw=<framework id>` (ADDED 2026-09-29, deep-link PR 2): the instrument whose practices are
   * read. `onSelect` writes the pick, `null` clears it.
   */
  selectedId?: string | null
  onSelect?: (id: string | null) => void
  /** Opens the instrument in the one record viewer. */
  onOpenDetail?: (framework: ComplianceFramework) => void
  /** The framework whose viewer is open: its row is marked. */
  openFrameworkId?: string | null
}

const TOP_BODIES = 8

export function RequirementsTab({
  chrome,
  rows,
  selectedId: controlledId,
  onSelect,
  onOpenDetail,
  openFrameworkId,
}: RequirementsTabProps) {
  const [query, setQuery] = useState('')
  const [searchFocus, setSearchFocus] = useState(0)
  const [body, setBody] = useState<BodyType | null>(null)
  const [issuer, setIssuer] = useState<string | null>(null)
  const [showAll, setShowAll] = useState(false)
  const myFrameworks = useComplianceSelectionStore((s) => s.myFrameworks)
  const toggleMyFramework = useComplianceSelectionStore((s) => s.toggleMyFramework)
  const scoped = rows.some((r) => r.scoped)
  const index = useMemo(() => citationIndex(rows.map((r) => r.framework)), [rows])

  const [localId, setLocalId] = useState<string | null>(null)
  const selectedId = controlledId !== undefined ? controlledId : localId
  const setSelectedId = onSelect ?? setLocalId
  const { selected, status } = useMemo(
    () => resolveRequirementsPick(rows, selectedId, complianceFrameworks),
    [rows, selectedId]
  )
  const pickedRow = selectedId ? selected : undefined
  // The out-of-scope note is informational; dismissing it keeps the pick.
  const [dismissedNoteFor, setDismissedNoteFor] = useState<string | null>(null)

  const docs = useMemo(
    () => (pickedRow ? documentsFor(pickedRow.framework, index) : []),
    [pickedRow, index]
  )

  const rowById = useMemo(() => new Map(rows.map((row) => [row.framework.id, row])), [rows])
  // Instruments outside the chosen scope are listed only when the reader asks for them.
  const universe: ComplianceFramework[] = useMemo(
    () => (showAll || !scoped ? complianceFrameworks : rows.map((r) => r.framework)),
    [showAll, scoped, rows]
  )
  const criteria = query.trim().toLowerCase()
  const matches = (framework: ComplianceFramework, skip?: 'body' | 'issuer') =>
    (skip === 'body' || !body || framework.bodyType === body) &&
    (skip === 'issuer' || !issuer || framework.enforcementBody === issuer) &&
    `${framework.id} ${framework.label} ${framework.description}`.toLowerCase().includes(criteria)
  const instruments = universe.filter((f) => matches(f))
  const notes = pickedRow && instrumentReadingNotes.get(pickedRow.framework.id)

  const notice =
    status === 'unknown' ? (
      <div data-notice>
        <DeepLinkNotice
          kind="not-found"
          message={`No tracked framework has the ID “${selectedId}” — it may have been renamed or retired.`}
          onDismiss={() => setSelectedId(null)}
        />
      </div>
    ) : status === 'out-of-scope' && pickedRow && dismissedNoteFor !== selectedId ? (
      <div data-notice>
        <DeepLinkNotice
          kind="widened"
          message={`${pickedRow.framework.label} is not among the instruments for your current country and sector — it is open for reference.`}
          onDismiss={() => setDismissedNoteFor(selectedId)}
        />
      </div>
    ) : null

  const readPractices = (id: string) => setSelectedId(id)
  const practiceCount = totalFor(docs)

  const documentItems: AccordionItem[] = docs.map((doc) => ({
    id: doc.refId,
    title: (
      <span className="flex flex-wrap items-center gap-2">
        <span>{doc.sourceName}</span>
        <Chip family="category" word={String(doc.total)} />
      </span>
    ),
    content: <DocumentBody doc={doc} />,
  }))

  // Who issues them: the bodies with the most instruments in the list (a bar is a filter).
  const issuerCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const f of universe.filter((x) => matches(x, 'issuer'))) {
      if (f.enforcementBody) counts.set(f.enforcementBody, (counts.get(f.enforcementBody) ?? 0) + 1)
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- matches reads the filters listed
  }, [universe, body, criteria])
  const bars = issuerCounts.slice(0, TOP_BODIES).map(([label, value]) => ({ label, value }))

  const bodyTypes = Array.from(new Set(universe.map((f) => f.bodyType)))
  const bodyCount = (b: BodyType) =>
    universe.filter((f) => f.bodyType === b && matches({ ...f, bodyType: f.bodyType }, 'body'))
      .length

  const clearAll = () => {
    setBody(null)
    setIssuer(null)
    setQuery('')
    setSearchFocus((n) => n + 1)
  }
  const activeFilters: ActiveFilter[] = [
    ...(body
      ? [
          {
            id: 'body',
            label: `Source type: ${BODY_TYPE_LABEL[body]}`,
            onClear: () => setBody(null),
          },
        ]
      : []),
    ...(issuer
      ? [{ id: 'issuer', label: `Issued by: ${issuer}`, onClear: () => setIssuer(null) }]
      : []),
  ]
  const facets: FacetColumnGroup[] = scoped
    ? [
        {
          id: 'scope',
          title: 'Scope',
          active: showAll,
          items: [
            {
              id: 'mine',
              label: 'My scope',
              count: rows.length,
              pressed: !showAll,
              onToggle: () => setShowAll(false),
            },
            {
              id: 'all',
              label: 'Include instruments outside my current scope',
              count: complianceFrameworks.length,
              pressed: showAll,
              onToggle: (on: boolean) => setShowAll(on),
            },
          ],
        },
      ]
    : []

  const main = (
    <>
      <p className="type-small text-muted-foreground">
        Study machine-extracted passages from cited documents, where they appear, and which model
        extracted them. Verify the primary source before relying on a passage.
      </p>
      {bars.length > 0 && (
        <ChartPanel
          title="Who issues them"
          hideTitle={false}
          aside="top issuing bodies"
          layout="columns"
          bars={bars}
          selectedBar={issuer}
          onSelectBar={(label) => setIssuer(issuer === label ? null : label)}
          table={{
            columns: ['Issuing body', 'Instruments'],
            rows: issuerCounts.map(([label, value]) => [label, value]),
          }}
          source=""
        />
      )}
      <RecordList
        title="Sources and practices"
        hideTitle={false}
        rows={instruments}
        total={instruments.length}
        toRow={(framework) => {
          const row = rowById.get(framework.id)
          const practices = row ? row.requirementCount : 0
          const docsCount = row ? row.requirementSources.length : 0
          return {
            tag: frameworkTag(framework.id),
            title: framework.label,
            ...frameworkRichRow(framework, {
              saved: myFrameworks.includes(framework.id),
              onToggleSaved: toggleMyFramework,
              typeWord: BODY_TYPE_LABEL[framework.bodyType],
              extraMeta: !row
                ? OUT_OF_SCOPE_REASON
                : practices > 0
                  ? `${practices} extracted practices · ${docsCount} document${docsCount === 1 ? '' : 's'}`
                  : 'no extracted practices',
              extraActions:
                practices > 0 ? (
                  <RoleButton
                    emphasis="quiet"
                    dense
                    aria-label={`Read practices: ${framework.label}`}
                    onClick={() => readPractices(framework.id)}
                  >
                    Read practices
                  </RoleButton>
                ) : undefined,
            }),
          }
        }}
        onOpen={(tag) => {
          const fw = complianceFrameworks.find((f) => frameworkTag(f.id) === tag)
          if (fw) onOpenDetail?.(fw)
        }}
        openTag={openFrameworkId ? frameworkTag(openFrameworkId) : null}
        emptyThing="instruments"
        activeFilter={
          !instruments.length ? 'No instruments match this search and scope.' : undefined
        }
        onClearFilters={activeFilters.length > 0 || query ? clearAll : undefined}
      />
    </>
  )

  const sections: ShapeSection[] = []
  if (pickedRow)
    sections.push({
      id: 'practices',
      title: `Practices read from ${pickedRow.framework.label}`,
      summary: pickedRow.reason || undefined,
      count: docs.length > 0 ? `${practiceCount} practices` : undefined,
      open: true,
      onOpenChange: (open) => {
        if (!open) setSelectedId(null)
      },
      content: (
        <div className="flex flex-col gap-3">
          {notes && (
            <dl className="grid gap-2 rounded-2xl border border-border bg-muted p-3 type-small">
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
          )}
          <p className="type-small text-muted-foreground">
            These practices are machine-extracted from documents this instrument{' '}
            <span className="font-semibold text-foreground">cites</span> — not from its own text and
            not automatically legal requirements. Verify the passage and primary instrument before
            relying on them.
            {docs.length > 0 && (
              <>
                {' '}
                {practiceCount} extracted practice{practiceCount === 1 ? '' : 's'} across{' '}
                {docs.length} cited document{docs.length === 1 ? '' : 's'}.
              </>
            )}
          </p>
          {docs.length === 0 ? (
            <div>
              <EmptyState thing="extracted practices" reason="not-recorded" />
              <p className="type-small text-muted-foreground">
                Nothing it cites has been through requirement extraction yet. That is a gap in our
                corpus, not a statement about the instrument — read the source directly.
              </p>
            </div>
          ) : (
            <AccordionGroup
              key={pickedRow.framework.id}
              title="Cited documents"
              hideTitle
              items={documentItems}
              defaultOpenId={docs[0]?.refId}
              mountClosed={false}
            />
          )}
        </div>
      ),
    })

  return (
    <ComplianceTabFrame
      chrome={chrome}
      notice={notice}
      pills={{
        facetKey: 'body',
        label: 'Source type',
        facets: bodyTypes.map((b) => ({ slug: b, label: BODY_TYPE_LABEL[b], count: bodyCount(b) })),
        value: body,
        onChange: (slug) => setBody((slug as BodyType | null) ?? null),
        maxVisible: 4,
      }}
      search={{
        value: query,
        onChange: setQuery,
        label: 'Search instruments',
        focusToken: searchFocus,
      }}
      activeFilters={{ filters: activeFilters, onClearAll: clearAll }}
      facets={facets}
      facetsLabel="Filter the instruments"
      main={main}
      sections={sections}
    />
  )
}
