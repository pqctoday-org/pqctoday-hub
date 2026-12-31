// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Transition Guide's main block: one data table (block 2) of classical algorithms and the
 * post-quantum paths a reader can start from. A row opens the one record viewer; a pick box adds a
 * row to the comparison. On a phone the same rows are record cards. The page's other parts (header,
 * filters, tiles, the phone wizard) are slots of the list shape (AlgorithmsView).
 */
import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import {
  Chip,
  DataTable,
  KnowledgeRecordViewer,
  SortControl,
  type DataColumn,
  type ViewerExtra,
} from '@/components/grammar'
import {
  getTransitionFunctionGroup,
  transitionFunctionLabel,
  type AlgorithmTransition,
} from '../../data/algorithmsData'
import {
  formatAlgorithmSize,
  loadPQCAlgorithmsData,
  type AlgorithmDetail,
} from '../../data/pqcAlgorithmsData'
import { getTrustedSource } from '@/data/trustedSourcesData'
import { logEvent } from '../../utils/analytics'
import { transitionMatchesHighlight, transitionRowId } from './highlightMatch'
import { transitionGroupKey, transitionKnowledgeTag } from './transitionGroups'
import { AlgoCtaStrip } from './AlgoCtaStrip'
import { TableScrollCue } from './TableScrollCue'
import { RowResourceLinks } from './RowResourceLinks'
import { landscapeUsesOf } from './landscapeUses'
import { isRejectedPath, leadingPathNames, pathGroups, pqcNameOf } from './transitionPaths'
import { compareMissingLast, isMissingDataLabel } from '@/components/ui/missingData'
import { SpacedMissingAwareText } from './MissingValueCue'
import { AlgorithmCheckButton } from './AlgorithmCheckButton'
import { jurisdictionStanceForRegion, type JurisdictionStance } from './cnsa20'
import { isCertifiedTier } from '../../data/algorithmStatusTier'
import { pairingNote, tierChip } from './algorithmChips'
import { shownRegion } from './algorithmFilterOptions'
import { transitionConsequence } from '@/data/algorithmConsequence'
import {
  DATE_SOURCE_NOT_RECORDED_NOTE,
  IETF_HYBRID_CLASSICAL_DISALLOWANCE_NOTE,
  TRANSITION_GUIDANCE_NOTE,
  transitionDateSource,
} from './transitionGuidance'

type SortColumn = 'function' | 'classical' | 'pqc' | 'deprecation' | 'region' | 'status'
type SortDirection = 'asc' | 'desc' | null

/** Short label for a jurisdiction's hybrid/composite stance chip. */
function jurisdictionStanceLabel(stance: JurisdictionStance): string {
  switch (stance) {
    case 'require':
      return 'Hybrid expected'
    case 'recommend':
      return 'Hybrid recommended'
    case 'prefer-pure':
      return 'Prefers pure'
    case 'interim':
      return 'Hybrid (interim)'
    case 'permit':
      return 'Hybrid permitted'
  }
}

const HYBRID_FUNCTIONS = new Set<string>([
  'Hybrid KEM',
  'Hybrid KEM (HPKE)',
  'Hybrid KEM with Access Control',
  'Composite KEM',
  'Composite Signature',
])

export { transitionKnowledgeTag } from './transitionGroups'

interface TransitionRow {
  t: AlgorithmTransition
  /** Unique per row: rows that share a classical algorithm and function share a knowledge tag. */
  tag: string
  id: string
  /** On a classical algorithm with more than one path: its paths, one row each. */
  kids?: TransitionRow[]
}

interface AlgorithmComparisonProps {
  highlightAlgorithms?: Set<string>
  /** transitionRowId of the ?transition-linked row: marked and opened in the viewer. */
  selectedRowId?: string | null
  filteredData: AlgorithmTransition[]
  compareSet: Set<string>
  compareType: 'KEM' | 'Signature' | null
  maxCompareReached: boolean
  onToggleTransitionRow: (t: AlgorithmTransition) => void
  /** The page keeps the open row in its address (?transition=); without it the open row is local. */
  onOpenRow?: (t: AlgorithmTransition) => void
  onCloseRow?: () => void
  /** Clears the filters when no row matches them. */
  onClearFilters?: () => void
}

/**
 * Replacement text for a transition row. Distinguishes regional regulator deprecation-only
 * deadlines (no PQC replacement named by the regulator) from genuinely unreviewed gaps.
 */
function transitionReplacementLabel(t: AlgorithmTransition): string {
  if (t.pqc) return t.pqc
  if (t.statusTier === 'regional' && t.deprecationDate && !t.standardizationDate) {
    return 'No PQC replacement named by the regulator'
  }
  return 'No reviewed replacement recorded'
}

/** What the viewer shows for one transition row: its own path, dates, source notes and actions. */
function transitionExtra(t: AlgorithmTransition, detail: AlgorithmDetail | undefined): ViewerExtra {
  const pqcName = pqcNameOf(t)
  const consequence = transitionConsequence(t.classical, pqcName)
  const stance = HYBRID_FUNCTIONS.has(t.function) ? jurisdictionStanceForRegion(t.region) : null
  const source = transitionDateSource(t.deprecationDate, t.region, t.function)
  const pairing = pairingNote(t.region)
  return {
    status: t.status ? tierChip(t.statusTier, t.region) : undefined,
    omitFacts: [
      'pqc_replacement',
      'Region',
      'Deprecation_Date_Label',
      'Standardization_Date_Label',
    ],
    facts: [
      {
        key: 'classical',
        label: 'Classical algorithm',
        value: [t.classical, t.keySize].filter(Boolean).join(' '),
        full: true,
      },
      {
        key: 'pqc',
        label: 'Candidate PQC path',
        value: transitionReplacementLabel(t),
        full: true,
      },
      { key: 'region', label: 'Region', value: shownRegion(t.region), full: true },
      {
        key: 'deprecation',
        label: 'Transition date',
        value: t.deprecationDate || 'No reviewed transition date recorded',
        full: true,
      },
      {
        key: 'standard',
        label: t.statusTier === 'final' ? 'Standard published' : 'Standards status',
        value: t.standardizationDate || 'not recorded in this catalog',
        full: true,
      },
    ].filter((f) => f.value),
    detail: (
      <div className="flex flex-col gap-2">
        {consequence && <p className="type-small text-muted-foreground">{consequence.sentence}</p>}
        {pairing && <p className="type-small text-muted-foreground">{pairing}</p>}
        {stance && (
          <Chip
            family="category"
            word={jurisdictionStanceLabel(stance.stance)}
            title={stance.note}
          />
        )}
        {source === 'nist-ir-8547' && (
          <p className="type-small text-muted-foreground">{TRANSITION_GUIDANCE_NOTE}</p>
        )}
        {source === 'ietf-hybrid-classical-nist-ir-8547' && (
          <p className="type-small text-muted-foreground">
            {IETF_HYBRID_CLASSICAL_DISALLOWANCE_NOTE}
          </p>
        )}
        {source === 'not-recorded' && (
          <p className="type-small text-muted-foreground">{DATE_SOURCE_NOT_RECORDED_NOTE}</p>
        )}
        <AlgoCtaStrip
          algoName={pqcName}
          trailing={detail ? <AlgorithmCheckButton algorithm={detail} /> : null}
        />
        <div className="flex flex-wrap gap-3 pt-1">
          {landscapeUsesOf(t).map((use) => (
            <Link
              key={use.href}
              to={use.href}
              className="type-small font-semibold text-primary-legible underline underline-offset-4"
            >
              Where industries use {use.family} →
            </Link>
          ))}
          <Link
            to="/compliance"
            className="type-small font-semibold text-primary-legible underline underline-offset-4"
          >
            Compliance deadlines →
          </Link>
          <Link
            to="/timeline"
            className="type-small font-semibold text-primary-legible underline underline-offset-4"
          >
            Migration timeline →
          </Link>
        </div>
      </div>
    ),
    openSource: (() => {
      const href =
        detail?.statusUrl?.trim() ||
        (detail?.trustedSourceId ? getTrustedSource(detail.trustedSourceId)?.primaryUrl : undefined)
      return href ? { href, label: 'Open document' } : undefined
    })(),
  }
}

export const AlgorithmComparison: React.FC<AlgorithmComparisonProps> = ({
  highlightAlgorithms,
  selectedRowId = null,
  filteredData,
  compareSet,
  compareType,
  maxCompareReached,
  onToggleTransitionRow,
  onOpenRow,
  onCloseRow,
  onClearFilters,
}) => {
  const [pqcDetailMap, setPqcDetailMap] = useState<Map<string, AlgorithmDetail>>(new Map())
  const [localOpenId, setLocalOpenId] = useState<string | null>(null)
  const openId = onOpenRow ? selectedRowId : localOpenId

  useEffect(() => {
    loadPQCAlgorithmsData()
      .then((details) => {
        const map = new Map<string, AlgorithmDetail>()
        details.forEach((d) => map.set(d.name.toLowerCase(), d))
        setPqcDetailMap(map)
      })
      .catch((error) => {
        console.error('Failed to load PQC details:', error)
      })
  }, [])

  const [sort, setSort] = useState<{ key: SortColumn; dir: 'asc' | 'desc' } | null>(null)
  const sortColumn = sort?.key ?? null
  const sortDirection: SortDirection = sort?.dir ?? null

  const sortedData = useMemo(() => {
    if (!sort) return filteredData
    const dir = sort.dir === 'asc' ? 1 : -1
    // The text a row is ordered by in this column; null when the row has nothing there (a blank, one
    // of the four missing-data words, or a deprecation date with no year). Such rows sort last in
    // both directions (see missingData.ts).
    const orderKey = (row: AlgorithmTransition): string | null => {
      let value = ''
      switch (sort.key) {
        case 'function':
          value = row.function
          break
        case 'classical':
          value = row.classical
          break
        case 'pqc':
          value = row.pqc
          break
        case 'deprecation': {
          const year = row.deprecationDate.match(/\d{4}/)?.[0]
          if (!year) return null
          // Entries with "Deprecated" phase sort before "Disallowed"-only (more urgent)
          return row.deprecationDate.includes('Deprecated')
            ? (parseInt(year) - 0.5).toString()
            : year
        }
        case 'region':
          value = shownRegion(row.region)
          break
        case 'status':
          value = row.status
          break
      }
      return value.trim() === '' || isMissingDataLabel(value) ? null : value
    }
    return [...filteredData].sort((a, b) =>
      compareMissingLast(orderKey(a), orderKey(b), dir, (x, y) =>
        x.localeCompare(y, undefined, { numeric: true })
      )
    )
  }, [filteredData, sort])

  const rows: TransitionRow[] = useMemo(
    () =>
      sortedData.map((t, i) => ({
        t,
        id: transitionRowId(t),
        tag: `${transitionKnowledgeTag(t)}~${i}`,
      })),
    [sortedData]
  )

  // One row per classical algorithm (key size, function, region) with the paths it can move to.
  const groups: TransitionRow[] = useMemo(() => {
    const byKey = new Map<string, TransitionRow[]>()
    for (const r of rows) {
      const key = transitionGroupKey(r.t)
      const list = byKey.get(key)
      if (list) list.push(r)
      else byKey.set(key, [r])
    }
    return Array.from(byKey.values()).map((kids, i) =>
      kids.length === 1
        ? kids[0]
        : {
            t: kids[0].t,
            id: kids[0].id,
            tag: `${transitionKnowledgeTag(kids[0].t)}~g${i}`,
            kids,
          }
    )
  }, [rows])

  // Cycle through: ascending, descending, unsorted.
  const handleSort = (key: string) => {
    const column = key as SortColumn
    const next: typeof sort =
      sort?.key !== column
        ? { key: column, dir: 'asc' }
        : sort.dir === 'asc'
          ? { key: column, dir: 'desc' }
          : null
    setSort(next)
    if (next) logEvent('Algorithms', 'Sort', `${column} (${next.dir})`)
  }

  const isMarked = (r: TransitionRow): boolean =>
    r.kids
      ? r.kids.some(isMarked)
      : (!!selectedRowId && r.id === selectedRowId) ||
        (!!highlightAlgorithms &&
          Array.from(highlightAlgorithms).some((h) => transitionMatchesHighlight(r.t, h)))

  /** The status groups of a row with several paths: standardized first, rejected ones last. */
  const groupsOf = (r: TransitionRow) => pathGroups((r.kids ?? [r]).map((k) => k.t))

  const columns: DataColumn<TransitionRow>[] = [
    {
      key: 'classical',
      header: 'Classical algorithm',
      sortable: true,
      phone: 'title',
      phoneText: (r) =>
        r.kids
          ? // The card's one line names only the most finished successors, never a rejected one.
            `${[r.t.classical, r.t.keySize].filter(Boolean).join(' ')} → ${
              leadingPathNames(r.kids.map((k) => k.t)).join(', ') || 'no selected replacement'
            }`
          : `${r.t.classical} → ${pqcNameOf(r.t) || 'no reviewed replacement'}`,
      render: (r) => (
        <span className="flex flex-col items-start gap-1">
          <span className="font-semibold">{r.t.classical}</span>
          <span className="type-small text-muted-foreground">
            {[r.t.keySize, transitionFunctionLabel(r.t.function)].filter(Boolean).join(' · ')}
          </span>
        </span>
      ),
    },
    {
      key: 'pqc',
      header: 'Candidate PQC path',
      sortable: true,
      render: (r) => {
        if (r.kids)
          return (
            <span className="flex flex-col gap-1">
              {groupsOf(r).map((g) => (
                <span key={g.label} data-path-group={g.rejected ? 'rejected' : 'open'}>
                  <span className="type-small text-muted-foreground" title={g.title}>
                    {g.label}:
                  </span>{' '}
                  <span className={g.rejected ? 'text-muted-foreground' : 'font-semibold'}>
                    {g.names.join(', ')}
                  </span>
                </span>
              ))}
              <RowResourceLinks names={leadingPathNames(r.kids.map((k) => k.t))} />
            </span>
          )
        const detail = pqcDetailMap.get(pqcNameOf(r.t).toLowerCase())
        const consequence = transitionConsequence(r.t.classical, pqcNameOf(r.t))
        return (
          <span className="flex flex-col gap-1">
            <span className="font-semibold">{transitionReplacementLabel(r.t)}</span>
            {consequence && (
              <span className="type-small text-muted-foreground">{consequence.sentence}</span>
            )}
            {detail && (
              <span className="flex flex-wrap gap-1">
                {detail.securityLevel !== null && (
                  <Chip family="category" word={`L${detail.securityLevel}`} />
                )}
                <span className="type-small text-muted-foreground">
                  Public key:{' '}
                  <SpacedMissingAwareText text={formatAlgorithmSize(detail, 'publicKey')} />
                </span>
              </span>
            )}
            {!isRejectedPath(r.t) && r.t.pqc && <RowResourceLinks names={[pqcNameOf(r.t)]} />}
          </span>
        )
      },
    },
    {
      key: 'region',
      header: 'Region',
      sortable: true,
      className: 'w-[5.5rem]',
      phone: 'meta',
      phoneText: (r) => shownRegion(r.t.region),
      render: (r) => {
        const stance = HYBRID_FUNCTIONS.has(r.t.function)
          ? jurisdictionStanceForRegion(r.t.region)
          : null
        return (
          <span className="flex flex-col items-start gap-1">
            {r.t.region && <Chip family="category" word={shownRegion(r.t.region)} />}
            {stance && (
              <Chip
                family="category"
                word={jurisdictionStanceLabel(stance.stance)}
                title={stance.note}
              />
            )}
          </span>
        )
      },
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      className: 'w-[5.5rem]',
      phone: 'status',
      render: (r) => {
        // Group header row: one chip when all its paths share a status, otherwise how many paths have
        // each status, so the closed row already says that some were not selected.
        if (r.kids) {
          const tiers = Array.from(
            new Map(r.kids.filter((k) => k.t.status).map((k) => [k.t.statusTier, k.t])).values()
          )
          if (tiers.length === 1) {
            const single = tiers[0]
            return (
              <span className="hidden flex-col items-start gap-1 md:flex">
                <Chip
                  {...tierChip(single.statusTier, single.region)}
                  title={`Catalog status: ${single.status}`}
                />
              </span>
            )
          }
          return (
            <span className="hidden flex-col gap-0.5 type-small md:flex">
              {groupsOf(r).map((g) => (
                <span key={g.label} className={g.rejected ? 'text-muted-foreground' : undefined}>
                  {g.count} {g.label}
                </span>
              ))}
            </span>
          )
        }
        return r.t.status ? (
          isCertifiedTier(r.t.statusTier) && r.t.statusUrl ? (
            <>
              <span className="md:hidden">
                <Chip {...tierChip(r.t.statusTier, r.t.region)} title={r.t.status} />
              </span>
              <a
                href={r.t.statusUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden md:inline-flex"
              >
                <Chip
                  {...tierChip(r.t.statusTier, r.t.region)}
                  title={`Catalog status: ${r.t.status}`}
                />
              </a>
            </>
          ) : (
            <Chip
              {...tierChip(r.t.statusTier, r.t.region)}
              title={`Catalog status: ${r.t.status}`}
            />
          )
        ) : null
      },
    },
    {
      key: 'deprecation',
      header: 'Transition date',
      sortable: true,
      className: 'min-w-[8rem] xl:min-w-[11rem]',
      phone: 'meta',
      phoneText: (r) => r.t.deprecationDate || 'No reviewed transition date recorded',
      render: (r) => {
        const source = transitionDateSource(r.t.deprecationDate, r.t.region, r.t.function)
        return (
          <span className="flex flex-col gap-1">
            <span
              title={
                source === 'nist-ir-8547'
                  ? TRANSITION_GUIDANCE_NOTE
                  : source === 'ietf-hybrid-classical-nist-ir-8547'
                    ? IETF_HYBRID_CLASSICAL_DISALLOWANCE_NOTE
                    : undefined
              }
            >
              {r.t.deprecationDate || 'No reviewed transition date recorded'}
              {source === 'nist-ir-8547' && (
                <span className="type-small text-muted-foreground"> · NIST IR 8547 (final)</span>
              )}
            </span>
            {source === 'ietf-hybrid-classical-nist-ir-8547' && (
              <span
                className="type-small text-muted-foreground"
                title={IETF_HYBRID_CLASSICAL_DISALLOWANCE_NOTE}
              >
                NIST IR 8547 classical-component disallowance (not an IETF mandate)
              </span>
            )}
            {source === 'not-recorded' && (
              <span
                className="type-small text-muted-foreground"
                title={DATE_SOURCE_NOT_RECORDED_NOTE}
              >
                Date source not recorded for {shownRegion(r.t.region)}
              </span>
            )}
            <span className="type-small text-muted-foreground">
              {r.t.statusTier === 'final' ? 'Standard published:' : 'Standards status:'}{' '}
              {r.t.standardizationDate || 'not recorded in this catalog'}
            </span>
          </span>
        )
      },
    },
  ]

  const openRow = (tag: string) => {
    // A row with several paths opens the first of them (the viewer shows the classical algorithm's record).
    const row = rows.find((r) => r.tag === tag) ?? groups.find((g) => g.tag === tag)?.kids?.[0]
    if (!row) return
    if (onOpenRow) onOpenRow(row.t)
    else setLocalOpenId(row.id)
  }
  const closeRow = () => (onCloseRow ? onCloseRow() : setLocalOpenId(null))
  const openRowData = openId ? rows.find((r) => r.id === openId) : undefined

  // The sort choices (view tools): the table headers sort by one column, these also reach Function.
  const SORT_CHOICES = [
    { id: 'none-none', label: 'Default order' },
    { id: 'deprecation-asc', label: 'Urgency (earliest first)' },
    { id: 'deprecation-desc', label: 'Urgency (latest first)' },
    { id: 'function-asc', label: 'Function (A to Z)' },
    { id: 'classical-asc', label: 'Classical algorithm (A to Z)' },
    { id: 'pqc-asc', label: 'Candidate PQC path (A to Z)' },
  ]
  const sortChoice = `${sortColumn ?? 'none'}-${sortDirection ?? 'none'}`
  const sortTool = (
    <SortControl
      value={SORT_CHOICES.some((c) => c.id === sortChoice) ? sortChoice : 'none-none'}
      options={SORT_CHOICES}
      onChange={(value) => {
        const [col, dir] = value.split('-')
        if (col === 'none') setSort(null)
        else {
          setSort({ key: col as SortColumn, dir: dir as 'asc' | 'desc' })
          logEvent('Algorithms', 'Sort Menu', `${col} (${dir})`)
        }
      }}
    />
  )

  return (
    <div data-workshop-target="section-algorithm-transition">
      <DataTable
        title="Algorithm transition"
        aside={sortTool}
        description={<TableScrollCue />}
        info={
          <>
            <strong>A migration path is not a drop-in replacement.</strong> A KEM establishes key
            material; it does not encrypt application data by itself. Use these rows to start a
            comparison, then check the protocol construction, API and object model, key lifecycle,
            message and certificate sizes, implementation support, and validation needs. Empty cells
            mean no reviewed path or date is recorded—not “no change required.”
          </>
        }
        dataAttrs={{ 'data-workshop-target': 'section-algorithm-transition-table' }}
        caption="Algorithm transition from classical to post-quantum cryptography, showing function type, classical algorithm, PQC alternative, and transition timeline"
        columns={columns}
        rows={groups}
        getTag={(r) => r.tag}
        getChildren={(r) => r.kids ?? []}
        childrenLabel={(r, open, n) =>
          `${open ? 'Hide' : 'Show'} the ${n} paths of ${r.t.classical}${r.t.keySize ? ` ${r.t.keySize}` : ''}`
        }
        expandWhen={(r) => Boolean(r.kids?.some(isMarked))}
        onOpen={openRow}
        openTag={openRowData?.tag ?? null}
        rowMarked={isMarked}
        rowAttrs={(r) => (r.kids ? undefined : { 'data-deeplink-id': r.id })}
        sort={sort ?? undefined}
        onSort={handleSort}
        emptyThing="transitions"
        onClearFilters={onClearFilters}
        pageSize={25}
        flowing
        select={{
          header: 'Select for comparison',
          hidden: (r) =>
            Boolean(r.kids) || getTransitionFunctionGroup(r.t.function) === null || !r.t.pqc,
          checked: (r) => compareSet.has(pqcNameOf(r.t)),
          disabled: (r) => {
            const isSignature = getTransitionFunctionGroup(r.t.function) === 'Signature'
            return !(
              !maxCompareReached &&
              (compareType === null || compareType === (isSignature ? 'Signature' : 'KEM'))
            )
          },
          onToggle: (r) => onToggleTransitionRow(r.t),
          title: (r) =>
            compareSet.has(pqcNameOf(r.t))
              ? 'Remove from comparison'
              : maxCompareReached
                ? 'Maximum reached'
                : 'Compare classical + PQC',
          label: (r) => `Compare ${r.t.classical} → ${r.t.pqc}`,
        }}
        cellControls
      />

      <KnowledgeRecordViewer
        tag={openRowData ? transitionKnowledgeTag(openRowData.t) : null}
        onClose={closeRow}
        onOpenRelated={(tag) => window.location.assign(`/go/${encodeURIComponent(tag)}`)}
        extra={() =>
          openRowData
            ? transitionExtra(
                openRowData.t,
                pqcDetailMap.get(pqcNameOf(openRowData.t).toLowerCase())
              )
            : undefined
        }
        feedbackCategory="algorithm-endorsement"
        pagePath="/algorithms"
      />
    </div>
  )
}
