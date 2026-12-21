// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Rules & standards — an educational applicability catalogue, as the list shape (decisions 69, 114).
 *
 * Records are listed on arrival: with no country and no sector chosen the list holds every active
 * entry, and the lens (Industry, Geography, the Role pill) narrows it. Once a scope is set the rows
 * carry the applicability engine's tier and reason. Three rules hold it honest:
 *
 *  - Reasons are the engine's own structured source classification rendered as concise copy; the UI
 *    does not invent a regulator or jurisdiction label.
 *  - Requirement counts are context, never a denominator. Nothing here shows a percentage over
 *    requirements, because the requirement corpus is model-extracted.
 *  - Role is a reading lens: it re-orders and annotates, and every row always survives.
 *
 * First screen: the one filter row (lens, Requires PQC pills, search), the At a glance tiles (the
 * PQC requirement of the list), then the list. The binding and applicability groups are the facet
 * column; the scope sentences and the last data change are closed sections after the list.
 */
import { useMemo, useState } from 'react'
import {
  RecordList,
  SortControl,
  StatTiles,
  type ActiveFilter,
  type FacetColumnGroup,
  type ShapeSection,
} from '@/components/grammar'
import { bindingDataPresent, type BodyType } from '@/data/complianceData'
import { TIER_META, TIER_ORDER, type ApplicabilityTier } from '@/utils/applicabilityEngine'
import { BINDING_GROUP_META, bindingGroupOf, type BindingGroup } from '@/utils/bindingSplit'
import type { PersonaId } from '@/data/learningPersonas'
import { useComplianceSelectionStore } from '@/store/useComplianceSelectionStore'
import { useRevisions } from '@/hooks/useRevisions'
import { applyRoleOrder, roleFramingFor, roleNoteFor } from './roleLens'
import { formatChangeDate, summarizeRecentChanges } from './recentChanges'
import { summarize, type ObligationRow } from './obligationsModel'
import { ComplianceTabFrame, type ComplianceChrome } from '../ComplianceTabFrame'
import {
  BODY_TYPE_LABEL,
  PQC_STATUS_ORDER,
  frameworkRichRow,
  frameworkTag,
  pqcStatusWord,
  type PqcStatusWord,
} from '../complianceRowParts'
import { FRAMEWORK_SORT_OPTIONS, sortFrameworks, type FrameworkSortOption } from '../landscapeModel'
import type { ComplianceFramework } from '@/data/complianceData'

interface ObligationsTabProps {
  chrome: ComplianceChrome
  /** The register: the engine's rows for the chosen scope, or every active entry when none is set. */
  rows: ObligationRow[]
  /** Reading order and per-row annotation only — never what applies. */
  persona: PersonaId | null
  /** The Role pill is on: the list is read in the role's order. */
  roleOrdered: boolean
  onOpenDetail: (framework: ComplianceFramework) => void
  /** The framework whose viewer is open: its row is marked. */
  openFrameworkId?: string | null
}

const CSWP_STAGES = ['governance', 'lifecycle', 'assurance'] as const
type CswpStage = (typeof CSWP_STAGES)[number] | 'none'

const cswpStageOf = (row: ObligationRow): CswpStage => {
  const tags = (row.framework.cswp39Tags ?? []).map((t) => t.replace('cswp39:', ''))
  return CSWP_STAGES.find((s) => tags.includes(s)) ?? 'none'
}

const CSWP_STAGE_LABEL: Record<CswpStage, string> = {
  governance: 'Governance',
  lifecycle: 'Lifecycle',
  assurance: 'Assurance',
  none: 'No CSWP.39 stage applies',
}

export function ObligationsTab({
  chrome,
  rows,
  persona,
  roleOrdered,
  onOpenDetail,
  openFrameworkId,
}: ObligationsTabProps) {
  const [pqc, setPqc] = useState<PqcStatusWord | null>(null)
  const [binding, setBinding] = useState<BindingGroup | null>(null)
  const [tier, setTier] = useState<ApplicabilityTier | null>(null)
  const [body, setBody] = useState<BodyType | null>(null)
  const [stage, setStage] = useState<CswpStage | null>(null)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<FrameworkSortOption>('deadline')
  const [searchFocus, setSearchFocus] = useState(0)

  const myFrameworks = useComplianceSelectionStore((s) => s.myFrameworks)
  const toggleMyFramework = useComplianceSelectionStore((s) => s.toggleMyFramework)
  const { revisions } = useRevisions()
  const changes = useMemo(() => summarizeRecentChanges(revisions, rows), [revisions, rows])
  const showBinding = bindingDataPresent()
  const scoped = rows.some((r) => r.scoped)
  const totals = useMemo(() => summarize(rows), [rows])

  // The list in the chosen sort; a scoped register keeps its tiers together (strongest first).
  const ordered = useMemo(() => {
    const sortedFw = sortFrameworks(
      rows.map((r) => r.framework),
      sort
    )
    const byId = new Map(rows.map((r) => [r.framework.id, r]))
    const sortedRows = sortedFw.map((fw) => byId.get(fw.id)!)
    const tiered = scoped
      ? [...sortedRows].sort((a, b) => TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier))
      : sortedRows
    return roleOrdered ? applyRoleOrder(tiered, persona) : tiered
  }, [rows, sort, scoped, roleOrdered, persona])

  const matches = (
    row: ObligationRow,
    skip?: 'pqc' | 'binding' | 'tier' | 'body' | 'stage'
  ): boolean => {
    const fw = row.framework
    if (skip !== 'pqc' && pqc && pqcStatusWord(fw.pqcRequirement) !== pqc) return false
    if (skip !== 'binding' && binding && bindingGroupOf(fw.bindingStatus) !== binding) return false
    if (skip !== 'tier' && tier && row.tier !== tier) return false
    if (skip !== 'body' && body && fw.bodyType !== body) return false
    if (skip !== 'stage' && stage && cswpStageOf(row) !== stage) return false
    const q = query.trim().toLowerCase()
    return !q || `${fw.id} ${fw.label} ${fw.description}`.toLowerCase().includes(q)
  }
  const visible = ordered.filter((r) => matches(r))

  const count = (predicate: (r: ObligationRow) => boolean, skip: Parameters<typeof matches>[1]) =>
    rows.filter((r) => matches(r, skip) && predicate(r)).length

  const pqcCounts = PQC_STATUS_ORDER.map((p) => ({
    word: p.word,
    count: rows.filter((r) => pqcStatusWord(r.framework.pqcRequirement) === p.word).length,
  }))

  const clearAll = () => {
    setPqc(null)
    setBinding(null)
    setTier(null)
    setBody(null)
    setStage(null)
    setQuery('')
    setSearchFocus((n) => n + 1)
  }
  const activeFilters: ActiveFilter[] = [
    ...(pqc ? [{ id: 'pqc', label: `Requires PQC: ${pqc}`, onClear: () => setPqc(null) }] : []),
    ...(binding
      ? [
          {
            id: 'binding',
            label: `Binding status: ${BINDING_GROUP_META[binding].label}`,
            onClear: () => setBinding(null),
          },
        ]
      : []),
    ...(tier
      ? [
          {
            id: 'tier',
            label: `Applicability: ${TIER_META[tier].label}`,
            onClear: () => setTier(null),
          },
        ]
      : []),
    ...(body
      ? [
          {
            id: 'body',
            label: `Source type: ${BODY_TYPE_LABEL[body]}`,
            onClear: () => setBody(null),
          },
        ]
      : []),
    ...(stage
      ? [
          {
            id: 'stage',
            label: `CSWP.39: ${CSWP_STAGE_LABEL[stage]}`,
            onClear: () => setStage(null),
          },
        ]
      : []),
  ]

  const bodyTypes = Array.from(new Set(rows.map((r) => r.framework.bodyType)))
  const facets: FacetColumnGroup[] = [
    ...(showBinding
      ? [
          {
            id: 'binding',
            title: 'Binding status',
            active: binding !== null,
            items: (['binding', 'guidance', 'unclassified'] as BindingGroup[]).map((g) => ({
              id: g,
              label: BINDING_GROUP_META[g].label,
              count: count((r) => bindingGroupOf(r.framework.bindingStatus) === g, 'binding'),
              pressed: binding === g,
              detail: BINDING_GROUP_META[g].description,
              onToggle: (on: boolean) => setBinding(on ? g : null),
            })),
          },
        ]
      : []),
    ...(scoped
      ? [
          {
            id: 'tier',
            title: 'Applicability',
            active: tier !== null,
            items: TIER_ORDER.filter((t) => (totals.byTier[t] ?? 0) > 0).map((t) => ({
              id: t,
              label: t === 'mandatory' ? 'Applies directly (binding)' : TIER_META[t].label,
              count: count((r) => r.tier === t, 'tier'),
              pressed: tier === t,
              detail: TIER_META[t].description,
              onToggle: (on: boolean) => setTier(on ? t : null),
            })),
          },
        ]
      : []),
    {
      id: 'body',
      title: 'Source type',
      defaultOpen: false,
      active: body !== null,
      items: bodyTypes.map((b) => ({
        id: b,
        label: BODY_TYPE_LABEL[b],
        count: count((r) => r.framework.bodyType === b, 'body'),
        pressed: body === b,
        onToggle: (on: boolean) => setBody(on ? b : null),
      })),
    },
    {
      id: 'stage',
      title: 'NIST CSWP 39 stage',
      defaultOpen: false,
      active: stage !== null,
      items: ([...CSWP_STAGES, 'none'] as CswpStage[]).map((s) => ({
        id: s,
        label: CSWP_STAGE_LABEL[s],
        count: count((r) => cswpStageOf(r) === s, 'stage'),
        pressed: stage === s,
        onToggle: (on: boolean) => setStage(on ? s : null),
      })),
    },
  ]

  const tiles = (
    <StatTiles
      title="At a glance"
      hideTitle={false}
      aside={`${rows.length.toLocaleString('en-GB')} rules and standards`}
      tiles={[
        { word: 'Required' as const, label: 'Requires PQC' },
        { word: 'Expected' as const, label: 'PQC expected' },
        { word: 'Guidance' as const, label: 'PQC guidance' },
        { word: 'Not required' as const, label: 'PQC not required' },
      ].map((t) => ({
        id: t.word,
        label: t.label,
        value: (pqcCounts.find((c) => c.word === t.word)?.count ?? 0).toLocaleString('en-GB'),
        action: 'See the list ›',
        pressed: pqc === t.word,
        onSelect: () => setPqc(pqc === t.word ? null : t.word),
      }))}
    />
  )

  const isFiltered =
    visible.length !== rows.length || activeFilters.length > 0 || query.trim() !== ''
  const main = (
    <RecordList
      title="Rules and standards"
      hideTitle={false}
      description={
        <p className="type-small text-muted-foreground">
          {isFiltered
            ? `Showing ${visible.length.toLocaleString('en-GB')} of ${rows.length.toLocaleString('en-GB')} rules and standards in this tab · `
            : `${rows.length.toLocaleString('en-GB')} rules and standards in this tab · `}
          Each entry separates binding status, PQC requirement, and organizational applicability
          (educational scope match, not a legal conclusion).
        </p>
      }
      aside={
        <SortControl
          value={sort}
          onChange={setSort}
          options={FRAMEWORK_SORT_OPTIONS as { id: FrameworkSortOption; label: string }[]}
        />
      }
      rows={visible}
      total={visible.length}
      toRow={(row) => ({
        tag: frameworkTag(row.framework.id),
        title: row.framework.label,
        ...frameworkRichRow(row.framework, {
          saved: myFrameworks.includes(row.framework.id),
          onToggleSaved: toggleMyFramework,
          row: row.scoped ? row : undefined,
          roleNote: roleOrdered ? roleNoteFor(row, persona) : null,
        }),
      })}
      onOpen={(tag) => {
        const row = rows.find((r) => frameworkTag(r.framework.id) === tag)
        if (row) onOpenDetail(row.framework)
      }}
      openTag={openFrameworkId ? frameworkTag(openFrameworkId) : null}
      emptyThing="rules and standards"
      onClearFilters={activeFilters.length > 0 || query ? clearAll : undefined}
    />
  )

  const tierSummary = TIER_ORDER.filter((t) => (totals.byTier[t] ?? 0) > 0)
    .map((t) => `${totals.byTier[t]} ${TIER_META[t].label.toLowerCase()}`)
    .join(' · ')
  const sections: ShapeSection[] = []
  if (scoped && totals.total > 0)
    sections.push({
      id: 'scope',
      title: 'What this scope covers',
      summary: tierSummary,
      count: totals.total,
      content: (
        <div className="flex flex-col gap-1.5 type-small text-muted-foreground">
          {roleOrdered && <p className="italic">{roleFramingFor(persona)}</p>}
          <p>
            <span className="font-semibold text-foreground">{totals.total}</span> instruments in
            scope — {tierSummary}.{' '}
            <span className="font-semibold text-foreground">{totals.pqcMandated}</span> of them
            actually mandate post-quantum cryptography.
          </p>
          {totals.pqcMandated === 0 && (
            <p>
              None of these instruments mandates PQC today. Several expect it or publish guidance —
              the PQC status chip says which.
            </p>
          )}
        </div>
      ),
    })
  if (changes.hasHistory && rows.length > 0)
    sections.push({
      id: 'last-change',
      title: 'Last recorded data change',
      summary: formatChangeDate(changes.changedAt),
      count: changes.matched.length,
      content: (
        <p className="type-small text-muted-foreground">
          Last recorded data change {formatChangeDate(changes.changedAt)} —{' '}
          {changes.matched.length > 0 ? (
            <>
              it touched{' '}
              <span className="font-semibold text-foreground">
                {changes.matched.map((m) => m.label).join(', ')}
              </span>
              .
            </>
          ) : (
            'none of the listed rules were affected.'
          )}
        </p>
      ),
    })

  return (
    <ComplianceTabFrame
      chrome={chrome}
      roleNarrows
      pills={{
        facetKey: 'pqc',
        label: 'Requires PQC',
        facets: pqcCounts.map((c) => ({ slug: c.word, label: c.word, count: c.count })),
        value: pqc,
        onChange: (slug) => setPqc((slug as PqcStatusWord | null) ?? null),
      }}
      search={{
        value: query,
        onChange: setQuery,
        label: 'Search compliance',
        focusToken: searchFocus,
      }}
      activeFilters={{ filters: activeFilters, onClearAll: clearAll }}
      tiles={tiles}
      facets={facets}
      facetsLabel="Filter the rules and standards"
      main={main}
      sections={sections}
    />
  )
}
