// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Transition Guide: one data table (block 2) of classical algorithms and the post-quantum paths
 * a reader can start from. A row opens the one record viewer; a pick box adds a row to the
 * comparison. On a phone the wizard comes first and the full list follows as record cards.
 */
import React, { useEffect, useMemo, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import {
  Chip,
  DataTable,
  KnowledgeRecordViewer,
  RoleButton,
  type DataColumn,
  type ViewerExtra,
} from '@/components/grammar'
import { FilterDropdown } from '@/components/common/FilterDropdown'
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
import { logEvent } from '../../utils/analytics'
import { MobileTransitionWizard } from './MobileTransitionWizard'
import { transitionMatchesHighlight, transitionRowId } from './highlightMatch'
import { AlgoCtaStrip } from './AlgoCtaStrip'
import { compareMissingLast, isMissingDataLabel } from '@/components/ui/missingData'
import { MissingAwareText } from '@/components/ui/NeedsDataCue'
import { AlgorithmCheckButton } from './AlgorithmCheckButton'
import { jurisdictionStanceForRegion, type JurisdictionStance } from './cnsa20'
import { isCertifiedTier } from '../../data/algorithmStatusTier'
import { tierChip } from './algorithmChips'
import { transitionConsequence } from '@/data/algorithmConsequence'
import { slugify } from '@/components/grammar'
import {
  DATE_SOURCE_NOT_RECORDED_NOTE,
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

/** The tag a transition has in the knowledge file: the slug of its classical algorithm, key size and function. */
export function transitionKnowledgeTag(
  t: Pick<AlgorithmTransition, 'classical' | 'keySize' | 'function'>
) {
  return `transition:${slugify([t.classical, t.keySize ?? '', t.function].join(' '))}`
}

const pqcNameOf = (t: AlgorithmTransition) => t.pqc.split(/\s*\(/)[0].trim()

interface TransitionRow {
  t: AlgorithmTransition
  /** Unique per row: rows that share a classical algorithm and function share a knowledge tag. */
  tag: string
  id: string
}

interface AlgorithmComparisonProps {
  highlightAlgorithms?: Set<string>
  /** True when the highlight came from a ?highlight= link (not a role
   *  default): on a phone, open the full list on that row instead of the wizard. */
  highlightFromLink?: boolean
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
}

/** What the viewer shows for one transition row: its own path, dates, source notes and actions. */
function transitionExtra(t: AlgorithmTransition, detail: AlgorithmDetail | undefined): ViewerExtra {
  const pqcName = pqcNameOf(t)
  const consequence = transitionConsequence(t.classical, pqcName)
  const stance = HYBRID_FUNCTIONS.has(t.function) ? jurisdictionStanceForRegion(t.region) : null
  const source = transitionDateSource(t.deprecationDate, t.region)
  return {
    status: t.status ? tierChip(t.statusTier) : undefined,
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
        value: t.pqc || 'No reviewed replacement recorded',
        full: true,
      },
      { key: 'region', label: 'Region', value: t.region, full: true },
      {
        key: 'deprecation',
        label: 'Transition date',
        value: t.deprecationDate || 'No reviewed transition date recorded',
        full: true,
      },
      {
        key: 'standard',
        label: t.statusTier === 'final' ? 'Standard published' : 'Standards status',
        value: t.standardizationDate || 'not recorded in this catalogue',
        full: true,
      },
    ].filter((f) => f.value),
    detail: (
      <div className="flex flex-col gap-2">
        {consequence && <p className="type-small text-muted-foreground">{consequence.sentence}</p>}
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
        {source === 'not-recorded' && (
          <p className="type-small text-muted-foreground">{DATE_SOURCE_NOT_RECORDED_NOTE}</p>
        )}
        <AlgoCtaStrip
          algoName={pqcName}
          trailing={detail ? <AlgorithmCheckButton algorithm={detail} /> : null}
        />
      </div>
    ),
  }
}

export const AlgorithmComparison: React.FC<AlgorithmComparisonProps> = ({
  highlightAlgorithms,
  highlightFromLink = false,
  selectedRowId = null,
  filteredData,
  compareSet,
  compareType,
  maxCompareReached,
  onToggleTransitionRow,
  onOpenRow,
  onCloseRow,
}) => {
  const [pqcDetailMap, setPqcDetailMap] = useState<Map<string, AlgorithmDetail>>(new Map())
  const [isLoading, setIsLoading] = useState(true)
  // Phone: the wizard hides every row, so a ?highlight link (search, Learn, role boards) opens the
  // full list on the highlighted row instead. A new link arriving while mounted does the same.
  // Role-default highlights (executive/curious) keep the wizard.
  const [showFullTable, setShowFullTable] = useState(highlightFromLink)
  const [prevFromLink, setPrevFromLink] = useState(highlightFromLink)
  if (highlightFromLink !== prevFromLink) {
    setPrevFromLink(highlightFromLink)
    if (highlightFromLink) setShowFullTable(true)
  }
  const [localOpenId, setLocalOpenId] = useState<string | null>(null)
  const openId = onOpenRow ? selectedRowId : localOpenId

  useEffect(() => {
    loadPQCAlgorithmsData()
      .then((details) => {
        const map = new Map<string, AlgorithmDetail>()
        details.forEach((d) => map.set(d.name.toLowerCase(), d))
        setPqcDetailMap(map)
        setIsLoading(false)
      })
      .catch((error) => {
        console.error('Failed to load PQC details:', error)
        setIsLoading(false)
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
          value = row.region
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

  const isMarked = (r: TransitionRow) =>
    (!!selectedRowId && r.id === selectedRowId) ||
    (!!highlightAlgorithms &&
      Array.from(highlightAlgorithms).some((h) => transitionMatchesHighlight(r.t, h)))

  const columns: DataColumn<TransitionRow>[] = [
    {
      key: 'function',
      header: 'Function',
      sortable: true,
      phone: 'meta',
      render: (r) => transitionFunctionLabel(r.t.function),
      phoneText: (r) => transitionFunctionLabel(r.t.function),
    },
    {
      key: 'classical',
      header: 'Classical algorithm',
      sortable: true,
      phone: 'title',
      phoneText: (r) => `${r.t.classical} → ${pqcNameOf(r.t) || 'no reviewed replacement'}`,
      render: (r) => (
        <span className="flex flex-col items-start gap-1">
          <span className="font-semibold">{r.t.classical}</span>
          {r.t.keySize && <Chip family="category" word={r.t.keySize} />}
        </span>
      ),
    },
    {
      key: 'pqc',
      header: 'Candidate PQC path',
      sortable: true,
      className: 'min-w-[14rem]',
      render: (r) => {
        const detail = pqcDetailMap.get(pqcNameOf(r.t).toLowerCase())
        const consequence = transitionConsequence(r.t.classical, pqcNameOf(r.t))
        return (
          <span className="flex flex-col gap-1">
            <span className="font-semibold">{r.t.pqc || 'No reviewed replacement recorded'}</span>
            {consequence && (
              <span className="type-small text-muted-foreground">{consequence.sentence}</span>
            )}
            {detail && (
              <span className="flex flex-wrap gap-1">
                {detail.securityLevel !== null && (
                  <Chip family="category" word={`L${detail.securityLevel}`} />
                )}
                <span className="type-small text-muted-foreground">
                  Public key: <MissingAwareText text={formatAlgorithmSize(detail, 'publicKey')} />
                </span>
              </span>
            )}
          </span>
        )
      },
    },
    {
      key: 'region',
      header: 'Region',
      sortable: true,
      phone: 'meta',
      phoneText: (r) => r.t.region,
      render: (r) => {
        const stance = HYBRID_FUNCTIONS.has(r.t.function)
          ? jurisdictionStanceForRegion(r.t.region)
          : null
        return (
          <span className="flex flex-col items-start gap-1">
            {r.t.region && <Chip family="category" word={r.t.region} />}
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
      phone: 'status',
      render: (r) =>
        r.t.status ? (
          isCertifiedTier(r.t.statusTier) && r.t.statusUrl ? (
            <a
              href={r.t.statusUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex"
            >
              <Chip {...tierChip(r.t.statusTier)} title={`Catalogue status: ${r.t.status}`} />
            </a>
          ) : (
            <Chip {...tierChip(r.t.statusTier)} title={`Catalogue status: ${r.t.status}`} />
          )
        ) : null,
    },
    {
      key: 'deprecation',
      header: 'Transition date',
      sortable: true,
      className: 'min-w-[14rem]',
      render: (r) => {
        const source = transitionDateSource(r.t.deprecationDate, r.t.region)
        return (
          <span className="flex flex-col gap-1">
            <span>{r.t.deprecationDate || 'No reviewed transition date recorded'}</span>
            {source === 'nist-ir-8547' && (
              <span className="type-small text-muted-foreground" title={TRANSITION_GUIDANCE_NOTE}>
                NIST IR 8547 (final)
              </span>
            )}
            {source === 'not-recorded' && (
              <span
                className="type-small text-muted-foreground"
                title={DATE_SOURCE_NOT_RECORDED_NOTE}
              >
                Date source not recorded for {r.t.region}
              </span>
            )}
            <span className="type-small text-muted-foreground">
              {r.t.statusTier === 'final' ? 'Standard published:' : 'Standards status:'}{' '}
              {r.t.standardizationDate || 'not recorded in this catalogue'}
            </span>
          </span>
        )
      },
    },
  ]

  const openRow = (tag: string) => {
    const row = rows.find((r) => r.tag === tag)
    if (!row) return
    if (onOpenRow) onOpenRow(row.t)
    else setLocalOpenId(row.id)
  }
  const closeRow = () => (onCloseRow ? onCloseRow() : setLocalOpenId(null))
  const openRowData = openId ? rows.find((r) => r.id === openId) : undefined

  return (
    <div
      className="mb-12 flex flex-col gap-3"
      data-workshop-target="section-algorithm-transition-table"
    >
      <p className="type-small text-muted-foreground">
        <strong>A migration path is not a drop-in replacement.</strong> A KEM establishes key
        material; it does not encrypt application data by itself. Use these rows to start a
        comparison, then check the protocol construction, API and object model, key lifecycle,
        message and certificate sizes, implementation support, and validation needs. Empty cells
        mean no reviewed path or date is recorded—not “no change required.”
      </p>

      {/* Phone: the wizard first, the full list on request. */}
      {!isLoading && !showFullTable && (
        <div className="md:hidden">
          <MobileTransitionWizard
            data={sortedData}
            pqcDetailMap={pqcDetailMap}
            onShowFullTable={() => setShowFullTable(true)}
          />
        </div>
      )}
      {showFullTable && (
        <div className="flex flex-wrap items-center justify-between gap-2 md:hidden">
          <RoleButton emphasis="quiet" dense onClick={() => setShowFullTable(false)}>
            <ArrowLeft size={14} aria-hidden="true" />
            Back to wizard
          </RoleButton>
          <FilterDropdown
            items={[
              { id: 'none-none', label: 'Default' },
              { id: 'deprecation-asc', label: 'Urgency (Earliest first)' },
              { id: 'deprecation-desc', label: 'Urgency (Latest first)' },
              { id: 'function-asc', label: 'Function (A-Z)' },
              { id: 'classical-asc', label: 'Classical Algorithm (A-Z)' },
              { id: 'pqc-asc', label: 'Candidate PQC path (A-Z)' },
            ]}
            selectedId={`${sortColumn || 'none'}-${sortDirection || 'none'}`}
            onSelect={(value) => {
              const [col, dir] = value.split('-')
              if (col === 'none') setSort(null)
              else {
                setSort({ key: col as SortColumn, dir: dir as 'asc' | 'desc' })
                logEvent('Algorithms', 'Sort Mobile', `${col} (${dir})`)
              }
            }}
            ariaLabel="Sort by"
            hideDefaultOption
            noContainer
            className="min-w-0 flex-1"
          />
        </div>
      )}

      <div className={showFullTable ? undefined : 'max-md:hidden'}>
        <DataTable
          title="Algorithm transition"
          caption="Algorithm transition from classical to post-quantum cryptography, showing function type, classical algorithm, PQC alternative, and transition timeline"
          columns={columns}
          rows={rows}
          getTag={(r) => r.tag}
          onOpen={openRow}
          openTag={openRowData?.tag ?? null}
          rowMarked={isMarked}
          rowAttrs={(r) => ({ 'data-deeplink-id': r.id })}
          sort={sort ?? undefined}
          onSort={handleSort}
          emptyThing="transitions"
          select={{
            header: 'Select for comparison',
            hidden: (r) => getTransitionFunctionGroup(r.t.function) === null || !r.t.pqc,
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
      </div>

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
