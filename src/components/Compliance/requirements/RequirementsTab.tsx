// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Sources & Practices — the reading room. "What does this obligation require, and who says so?"
 *
 * A reading list, not a checklist. No checkbox, no owner, no evidence column, and no percentage:
 * the corpus is model-extracted from cited documents, and a completion figure would claim
 * precision the data has not got. Counts are context only.
 *
 * On the grammar: the instruments are a record list (block 1, 25 at a time) with the filter row
 * (search); the cited documents are an accordion group (block 7); an instrument opens in the one
 * record viewer from its Open action.
 */
import { useMemo, useRef, useState } from 'react'
import {
  AccordionGroup,
  Chip,
  EmptyState,
  FacetPill,
  FilterRow,
  ListFooter,
  RecordList,
  RoleButton,
  verbLabel,
  type AccordionItem,
} from '@/components/grammar'
import { StickerCard, StoryRow } from '@/components/storybook'
import { DeepLinkNotice } from '@/components/common/DeepLinkNotice'
import { complianceFrameworks, type ComplianceFramework } from '@/data/complianceData'
import type { MaturityRequirement } from '@/types/MaturityTypes'
import type { UserProfile } from '@/utils/applicabilityEngine'
import { buildObligations } from '../obligations/obligationsModel'
import {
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

interface RequirementsTabProps {
  profile: UserProfile
  headingLevel?: 2 | 3
  /**
   * `?reqfw=<framework id>` (ADDED 2026-09-29, deep-link PR 2). When passed,
   * the picker is controlled by the URL: `onSelect` writes the pick, `null`
   * clears it. Omitted, the tab keeps its own local selection.
   */
  selectedId?: string | null
  onSelect?: (id: string | null) => void
  /** Opens the instrument in the one record viewer. */
  onOpenDetail?: (framework: ComplianceFramework) => void
}

const frameworkTag = (id: string) => `CMP:${id}`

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
        <span className="font-normal normal-case text-muted-foreground">
          {requirements.length}
        </span>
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

export function RequirementsTab({
  profile,
  headingLevel = 3,
  selectedId: controlledId,
  onSelect,
  onOpenDetail,
}: RequirementsTabProps) {
  const InstrumentHeading = headingLevel === 2 ? 'h2' : 'h3'
  const readingHeading = useRef<HTMLHeadingElement>(null)
  const [query, setQuery] = useState('')
  const [showAll, setShowAll] = useState(false)
  const [searchFocus, setSearchFocus] = useState(0)
  const rows = useMemo(() => buildObligations(profile), [profile])
  const index = useMemo(() => citationIndex(rows.map((r) => r.framework)), [rows])

  const [localId, setLocalId] = useState<string | null>(null)
  const selectedId = controlledId !== undefined ? controlledId : localId
  const setSelectedId = onSelect ?? setLocalId
  const { selected, status } = useMemo(
    () => resolveRequirementsPick(rows, selectedId, complianceFrameworks),
    [rows, selectedId]
  )
  // The out-of-scope note is informational; dismissing it keeps the pick.
  const [dismissedNoteFor, setDismissedNoteFor] = useState<string | null>(null)

  const docs = useMemo(
    () => (selected ? documentsFor(selected.framework, index) : []),
    [selected, index]
  )

  const scopedRows = useMemo(() => new Map(rows.map((row) => [row.framework.id, row])), [rows])
  const criteria = query.trim().toLowerCase()
  const instruments = (
    showAll ? complianceFrameworks : rows.map(({ framework }) => framework)
  ).filter((framework) =>
    `${framework.id} ${framework.label} ${framework.description}`.toLowerCase().includes(criteria)
  )
  const notes = selected && instrumentReadingNotes.get(selected.framework.id)

  const notice =
    status === 'unknown' ? (
      <DeepLinkNotice
        kind="not-found"
        message={`No tracked framework has the ID “${selectedId}” — it may have been renamed or retired. Showing the first instrument in your scope instead.`}
        onDismiss={() => setSelectedId(null)}
      />
    ) : status === 'out-of-scope' && selected && dismissedNoteFor !== selectedId ? (
      <DeepLinkNotice
        kind="widened"
        message={`${selected.framework.label} is not among the instruments for your current country and sector — it is open for reference.`}
        onDismiss={() => setDismissedNoteFor(selectedId)}
      />
    ) : null

  const pick = (tag: string) => {
    setSelectedId(tag.slice('CMP:'.length))
    requestAnimationFrame(() => readingHeading.current?.focus())
  }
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

  return (
    <>
      {notice}
      <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start">
        {/* Instrument picker */}
        <nav aria-label="Instruments" className="flex flex-col gap-3">
          <FilterRow
            facetKey="scheme"
            facets={[]}
            value={null}
            onFacetChange={() => undefined}
            search={{
              value: query,
              onChange: setQuery,
              label: 'Search instruments',
              focusToken: searchFocus,
            }}
          />
          <FacetPill
            label="Include instruments outside my current scope"
            pressed={showAll}
            onToggle={setShowAll}
          />
          <div className="max-h-[42vh] overflow-y-auto lg:max-h-[65vh]">
            <RecordList
              title="Instruments"
              hideTitle
              rows={instruments}
              total={instruments.length}
              toRow={(framework) => {
                const row = scopedRows.get(framework.id)
                return {
                  tag: frameworkTag(framework.id),
                  title: framework.label,
                  meta: [
                    !row
                      ? 'Outside current scope'
                      : row.requirementCount > 0
                        ? `${row.requirementCount} extracted practices · ${row.requirementSources.length} document${row.requirementSources.length === 1 ? '' : 's'}`
                        : 'no extracted practices',
                  ],
                }
              }}
              onOpen={pick}
              openTag={selected ? frameworkTag(selected.framework.id) : null}
              emptyThing="instruments"
              activeFilter={
                !instruments.length ? 'No instruments match this search and scope.' : undefined
              }
              onClearFilters={
                query
                  ? () => {
                      setQuery('')
                      setSearchFocus((n) => n + 1)
                    }
                  : undefined
              }
            />
          </div>
        </nav>

        {/* Reading pane */}
        <div className="min-w-0 flex flex-col gap-4">
          {selected ? (
            <StickerCard className="flex flex-col gap-2">
              <InstrumentHeading
                ref={readingHeading}
                tabIndex={-1}
                className="type-block-title scroll-mt-20 focus-visible:outline-primary"
              >
                {selected.framework.label}
              </InstrumentHeading>
              <p className="type-small text-muted-foreground">{selected.reason}</p>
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
              <div className="flex flex-wrap items-center gap-3">
                {onOpenDetail && (
                  <RoleButton
                    dense
                    aria-label={`${verbLabel('open')} record for ${selected.framework.label}`}
                    onClick={() => onOpenDetail(selected.framework)}
                  >
                    {verbLabel('open')}
                  </RoleButton>
                )}
                {selected.framework.website && (
                  <a
                    href={selected.framework.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center type-small underline underline-offset-2 text-primary-legible"
                  >
                    {verbLabel('source')}
                  </a>
                )}
              </div>
              <p className="type-small text-muted-foreground">
                These practices are machine-extracted from documents this instrument{' '}
                <span className="font-semibold text-foreground">cites</span> — not from its own text
                and not automatically legal requirements. Verify the passage and primary instrument
                before relying on them.
                {docs.length > 0 && (
                  <>
                    {' '}
                    {practiceCount} extracted practice{practiceCount === 1 ? '' : 's'} across{' '}
                    {docs.length} cited document{docs.length === 1 ? '' : 's'}.
                  </>
                )}
              </p>
            </StickerCard>
          ) : (
            <p className="type-body">Pick an instrument to read its published scope and dates.</p>
          )}

          {selected &&
            (docs.length === 0 ? (
              <div>
                <EmptyState thing="extracted practices" reason="not-recorded" />
                <p className="type-small text-muted-foreground">
                  Nothing it cites has been through requirement extraction yet. That is a gap in our
                  corpus, not a statement about the instrument — read the source directly.
                </p>
              </div>
            ) : (
              <AccordionGroup
                key={selected.framework.id}
                title="Cited documents"
                items={documentItems}
                defaultOpenId={docs[0]?.refId}
                mountClosed={false}
              />
            ))}
        </div>
      </div>
    </>
  )
}
