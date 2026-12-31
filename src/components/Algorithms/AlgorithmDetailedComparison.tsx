// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Detailed Comparison's main block: the benchmark table (block 2: sizes, security level, maturity
 * and standard of every algorithm, sortable, a row opens the algorithm in the one record viewer) and
 * the side-by-side compare (block 3: up to three columns, a missing value as "Not recorded"), with a
 * switch between the two beside the heading. The page's other parts (header, filters, tiles, the
 * hardware case study) are slots of the list shape (AlgorithmsView).
 */
import { useMemo, useState } from 'react'
import { ArrowRight, Info } from 'lucide-react'
import {
  BlockFrame,
  Chip,
  DataTable,
  RoleButton,
  ViewSwitch,
  ViewToggle,
  type DataColumn,
  type DataSelect,
} from '@/components/grammar'
import {
  type AlgorithmDetail,
  algorithmSizeState,
  algorithmSizeBytes,
  formatAlgorithmSize,
  formatSecurityLevel,
  formatStackRam,
  getFunctionGroup,
  stackRamState,
} from '../../data/pqcAlgorithmsData'
import { getAlgorithmAdvisory } from '../../data/algorithmAdvisories'
import { classifyCnsa20 } from './cnsa20'
import { MAX_COMPARE } from './useAlgorithmExplorer'
import { AlgorithmComparisonPanel } from './AlgorithmComparisonPanel'
import { AlgorithmViewer, algorithmTag } from './AlgorithmViewer'
import { algoMatchesHighlight } from './highlightMatch'
import { tierChip } from './algorithmChips'
import { compareMissingLast } from '@/components/ui/missingData'
import type { AlgorithmStatusTier } from '../../data/algorithmStatusTier'
import { SpacedMissingAwareText } from './MissingValueCue'
import { TableScrollCue } from './TableScrollCue'

/**
 * What the RAM column can and cannot tell a reader.
 *
 * ADDED 2026-08-22 after a catalogue-vs-module check reported three "disagreements"
 * that were not module errors. The catalogue's `stack_ram_bytes` gives ML-DSA-44 and
 * ML-DSA-65 the SAME ~14000 — two parameter sets cannot genuinely need identical
 * stack — so the column is a coarse family-level estimate, and it carries no
 * operation qualifier even though signing and verifying differ by an order of
 * magnitude for lattice signatures.
 *
 * The numbers are NOT changed: correcting them needs measured, citable per-parameter-set
 * figures, which is a research task under the proof gate. What is fixed is the silence —
 * a reader comparing two rows with the same value deserves to know why.
 */
const RAM_CAVEAT =
  'Coarse family-level estimates from the algorithm catalog, not measured per parameter set — ' +
  'some parameter sets within a family share a single figure. They carry no sign/verify ' +
  'qualifier, and for lattice signatures those differ by roughly an order of magnitude. ' +
  'Measure on your own target before sizing hardware.'

type SortField = 'name' | 'type' | 'pubkey' | 'sig' | 'ram'
type SortDir = 'asc' | 'desc'

const PRIMARY_NIST_FINAL_PREFIXES: readonly { prefix: string; rank: number }[] = [
  { prefix: 'ml-kem', rank: 0 },
  { prefix: 'ml-dsa', rank: 1 },
  { prefix: 'slh-dsa', rank: 2 },
]

const STATUS_TIER_SORT_ORDER: Record<AlgorithmStatusTier, number> = {
  final: 10,
  'fips-draft': 20,
  'sp-draft': 25,
  regional: 30,
  'ietf-draft': 40,
  'round2-candidate': 50,
  'round4-not-selected': 60,
  'non-standardized': 70,
  placeholder: 80,
  eliminated: 90,
  unverified: 100,
}

function standardizedFirstRank(algo: Pick<AlgorithmDetail, 'name' | 'statusTier'>): number {
  const lower = algo.name.toLowerCase()
  if (algo.statusTier === 'final') {
    for (const entry of PRIMARY_NIST_FINAL_PREFIXES) {
      if (lower.startsWith(entry.prefix)) return entry.rank
    }
  }
  return STATUS_TIER_SORT_ORDER[algo.statusTier] ?? 99
}

/**
 * Default comparator for Detailed Comparison: puts Standardized / NIST Final PQC
 * algorithms (ML-KEM, ML-DSA, SLH-DSA, then other final standards) ahead of drafts,
 * regional winners, candidates, and unverified entries (e.g. Aigis-*).
 */
export function compareAlgorithmsStandardizedFirst(
  a: Pick<AlgorithmDetail, 'name' | 'statusTier'>,
  b: Pick<AlgorithmDetail, 'name' | 'statusTier'>
): number {
  const rankDiff = standardizedFirstRank(a) - standardizedFirstRank(b)
  if (rankDiff !== 0) return rankDiff
  return a.name.localeCompare(b.name, undefined, { numeric: true })
}

interface AlgorithmDetailedComparisonProps {
  highlightAlgorithms?: Set<string>
  onInfoOpen?: () => void
  filteredAlgorithms: AlgorithmDetail[]
  compareSet: Set<string>
  compareType: 'KEM' | 'Signature' | null
  maxCompareReached: boolean
  selectionLimit?: number
  onToggleCompare: (name: string) => void
  /** Browse (the table) ↔ Compare (the side-by-side block). */
  detailMode: 'browse' | 'compare'
  onDetailModeChange: (mode: 'browse' | 'compare') => void
  /** Resolved algorithms + baseline for Compare mode (from the explorer hook). */
  comparisonAlgos: AlgorithmDetail[]
  baselineAlgo: AlgorithmDetail | null
  /** Hides the Browse/Compare switch (Browse only). */
  hideCompareToggle?: boolean
  /** `algorithm_id` of the algorithm whose viewer is open (?algo). */
  selectedAlgoId?: string | null
  /** Opens the algorithm in the page's viewer. Without it the table opens its own. */
  onOpenAlgorithm?: (algo: AlgorithmDetail) => void
  /** Clears the filters when no algorithm matches them. */
  onClearFilters?: () => void
}

export function AlgorithmDetailedComparison({
  highlightAlgorithms,
  onInfoOpen,
  filteredAlgorithms,
  compareSet,
  compareType,
  maxCompareReached,
  selectionLimit = MAX_COMPARE,
  onToggleCompare,
  detailMode,
  onDetailModeChange,
  comparisonAlgos,
  baselineAlgo,
  hideCompareToggle,
  selectedAlgoId,
  onOpenAlgorithm,
  onClearFilters,
}: AlgorithmDetailedComparisonProps) {
  const selectedCount = compareSet.size
  const [localOpen, setLocalOpen] = useState<AlgorithmDetail | null>(null)
  const openAlgorithm = onOpenAlgorithm ?? setLocalOpen

  // View tools beside the block's heading: Browse or Compare, and About the performance data.
  const tools = (
    <>
      {!hideCompareToggle && (
        <ViewSwitch
          label="Detailed comparison view mode"
          options={[
            { value: 'browse', label: 'Browse all' },
            {
              value: 'compare',
              label:
                selectedCount > 0
                  ? `Compare side-by-side (${selectedCount})`
                  : 'Compare side-by-side',
            },
          ]}
          value={detailMode}
          onChange={onDetailModeChange}
        />
      )}
      {onInfoOpen && (
        <ViewToggle
          label="About"
          icon={<Info size={13} aria-hidden="true" />}
          iconOnlyOnPhone
          pressed={false}
          onToggle={onInfoOpen}
        />
      )}
    </>
  )

  return (
    <>
      {detailMode === 'compare' ? (
        <BlockFrame
          title="Compare side-by-side"
          aside={tools}
          info="Select at least two algorithms of the same function type in Browse to see a transposed side-by-side comparison against a classical baseline. All filters apply to both views."
        >
          <CompareView
            comparisonAlgos={comparisonAlgos}
            baselineAlgo={baselineAlgo}
            onBrowse={() => onDetailModeChange('browse')}
            onRemove={onToggleCompare}
            onOpenAlgorithm={openAlgorithm}
          />
        </BlockFrame>
      ) : (
        <>
          <BrowseTable
            tools={tools}
            algorithms={filteredAlgorithms}
            highlightAlgorithms={highlightAlgorithms}
            compareSet={compareSet}
            compareType={compareType}
            maxCompareReached={maxCompareReached}
            selectionLimit={selectionLimit}
            onToggleCompare={onToggleCompare}
            selectedAlgoId={selectedAlgoId}
            onOpenAlgorithm={openAlgorithm}
            onClearFilters={onClearFilters}
          />
          <SelectionBar
            count={selectedCount}
            compareType={compareType}
            selectionLimit={selectionLimit}
            onCompare={() => onDetailModeChange('compare')}
          />
        </>
      )}
      {!onOpenAlgorithm && (
        <AlgorithmViewer algorithm={localOpen} onClose={() => setLocalOpen(null)} />
      )}
    </>
  )
}

function CompareView({
  comparisonAlgos,
  baselineAlgo,
  onBrowse,
  onRemove,
  onOpenAlgorithm,
}: {
  comparisonAlgos: AlgorithmDetail[]
  baselineAlgo: AlgorithmDetail | null
  onBrowse: () => void
  onRemove: (name: string) => void
  onOpenAlgorithm: (algo: AlgorithmDetail) => void
}) {
  if (comparisonAlgos.length < 2) {
    return (
      <div className="flex flex-col items-start gap-3">
        <h3 className="type-block-title">Pick algorithms to compare</h3>
        <p className="type-small text-muted-foreground">
          Select at least two algorithms of the same function type in Browse to see a transposed
          side-by-side comparison against a classical baseline.
        </p>
        <RoleButton emphasis="primary" onClick={onBrowse}>
          Browse algorithms
        </RoleButton>
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-end">
        <RoleButton dense onClick={onBrowse}>
          Edit picks
        </RoleButton>
      </div>
      <AlgorithmComparisonPanel
        algorithms={comparisonAlgos}
        baseline={baselineAlgo}
        activeTab="detailed"
        onClose={onBrowse}
        onRemove={onRemove}
        onOpenAlgorithm={onOpenAlgorithm}
      />
    </div>
  )
}

/** Browse-mode selection footer. */
function SelectionBar({
  count,
  compareType,
  selectionLimit,
  onCompare,
}: {
  count: number
  compareType: 'KEM' | 'Signature' | null
  selectionLimit: number
  onCompare: () => void
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3">
      <span className="type-small text-muted-foreground">
        {count > selectionLimit ? (
          <>
            <strong>{count}</strong> selected · first {selectionLimit} shown side by side
          </>
        ) : (
          <>
            <strong>{count}</strong> of {selectionLimit} selected
          </>
        )}
        {compareType && (
          <>
            {' · '}
            <strong>{compareType}</strong> locked by 1st pick
          </>
        )}
      </span>
      <RoleButton emphasis="primary" disabled={count < 2} onClick={onCompare}>
        Compare side-by-side
        <ArrowRight size={14} aria-hidden="true" />
      </RoleButton>
    </div>
  )
}

interface BrowseTableProps {
  /** The view tools beside the heading (Browse or Compare, About). */
  tools: React.ReactNode
  algorithms: AlgorithmDetail[]
  highlightAlgorithms?: Set<string>
  compareSet: Set<string>
  compareType: 'KEM' | 'Signature' | null
  maxCompareReached: boolean
  selectionLimit: number
  onToggleCompare: (name: string) => void
  selectedAlgoId?: string | null
  onOpenAlgorithm: (algo: AlgorithmDetail) => void
  onClearFilters?: () => void
}

function isHighlighted(algo: AlgorithmDetail, highlights?: Set<string>): boolean {
  if (!highlights) return false
  return Array.from(highlights).some((h) => algoMatchesHighlight(algo.name, h))
}

/** A size field's shared text: the bytes, or the field's missing-data words. */
function ByteSize({
  algo,
  field,
}: {
  algo: AlgorithmDetail
  field: 'publicKey' | 'privateKey' | 'signatureOrCiphertext'
}) {
  const text = formatAlgorithmSize(algo, field)
  if (algorithmSizeState(algo, field) === 'stated') return <>{text}</>
  return <SpacedMissingAwareText text={text} />
}

/** Stack RAM's shared text ("~6,000 B" for an estimate), or its missing-data words. */
function RamSize({ algo }: { algo: AlgorithmDetail }) {
  const text = formatStackRam(algo)
  if (stackRamState(algo) === 'stated') return <>{text}</>
  return <SpacedMissingAwareText text={text} />
}

/** The table: one row per algorithm carrying every metric, sortable, with a pick box. */
function BrowseTable({
  tools,
  algorithms,
  highlightAlgorithms,
  compareSet,
  compareType,
  maxCompareReached,
  selectionLimit,
  onToggleCompare,
  selectedAlgoId,
  onOpenAlgorithm,
  onClearFilters,
}: BrowseTableProps) {
  const [sort, setSort] = useState<{ key: SortField; dir: SortDir } | null>(null)

  const handleSort = (field: string) =>
    setSort((s) =>
      s?.key !== field
        ? { key: field as SortField, dir: 'asc' }
        : s.dir === 'asc'
          ? { key: s.key, dir: 'desc' }
          : null
    )

  // A field's own value, or null when it is missing; each field is judged on its own evidence state.
  const sizeForSort = (algo: AlgorithmDetail, key: 'pubkey' | 'sig' | 'ram'): number | null =>
    key === 'ram'
      ? stackRamState(algo) === 'stated'
        ? algo.stackRAM
        : null
      : algorithmSizeBytes(algo, key === 'pubkey' ? 'publicKey' : 'signatureOrCiphertext')

  const sorted = useMemo(() => {
    if (!sort) {
      return [...algorithms].sort(compareAlgorithmsStandardizedFirst)
    }
    const dir = sort.dir === 'asc' ? 1 : -1
    return [...algorithms].sort((a, b) => {
      switch (sort.key) {
        case 'name':
          return dir * a.name.localeCompare(b.name)
        case 'type':
          return dir * a.family.localeCompare(b.family)
        default:
          // Missing values always sort last, whichever direction is chosen (see missingData.ts).
          return compareMissingLast(
            sizeForSort(a, sort.key),
            sizeForSort(b, sort.key),
            dir,
            (x, y) => x - y
          )
      }
    })
  }, [algorithms, sort])

  const columns: DataColumn<AlgorithmDetail>[] = [
    {
      key: 'name',
      header: 'Algorithm',
      sortable: true,
      phone: 'title',
      phoneText: (a) => a.name,
      className: 'min-w-[14rem]',
      render: (a) => {
        const advisory = getAlgorithmAdvisory(a.name)
        const cnsa = classifyCnsa20(a)
        return (
          <span className="flex flex-col gap-1">
            <span className="font-semibold">{a.name}</span>
            <span className="type-small text-muted-foreground">
              {a.securityLevel ? (
                formatSecurityLevel(a)
              ) : (
                <SpacedMissingAwareText text={formatSecurityLevel(a)} />
              )}
            </span>
            <span className="flex flex-wrap gap-1">
              {advisory && <Chip family="category" word={advisory.label} title={advisory.note} />}
              {(cnsa.status === 'required' ||
                cnsa.status === 'approved-limited' ||
                cnsa.status === 'excluded') && (
                <Chip family="category" word={cnsa.label} title={cnsa.rationale} />
              )}
              {a.cryptoFamily === 'Symmetric' && (
                <Chip family="category" word="Symmetric (non-PQC)" />
              )}
              {a.hasResearchGap && (
                <Chip
                  family="category"
                  word="Research needed"
                  title="Some fields for this entry are not yet researched and are shown as 'Research needed'."
                />
              )}
            </span>
          </span>
        )
      },
    },
    {
      key: 'type',
      header: 'Type',
      sortable: true,
      phone: 'meta',
      phoneText: (a) => a.family,
      render: (a) => a.family,
    },
    {
      key: 'pubkey',
      header: 'Pub key',
      sortable: true,
      phone: 'meta',
      phoneText: (a) => formatAlgorithmSize(a, 'publicKey'),
      render: (a) => <ByteSize algo={a} field="publicKey" />,
    },
    {
      key: 'privkey',
      header: 'Priv key',
      render: (a) => <ByteSize algo={a} field="privateKey" />,
    },
    {
      key: 'sig',
      header: 'Sig / CT',
      sortable: true,
      render: (a) => <ByteSize algo={a} field="signatureOrCiphertext" />,
    },
    {
      key: 'ram',
      header: 'RAM',
      sortable: true,
      headerTitle: RAM_CAVEAT,
      render: (a) => <RamSize algo={a} />,
    },
    {
      key: 'fips',
      header: 'Standard',
      className: 'max-w-[16rem]',
      render: (a) => (
        <span className="line-clamp-2" title={a.fipsStandard}>
          {a.fipsStandard}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Maturity',
      phone: 'status',
      render: (a) => <Chip {...tierChip(a.statusTier, a.region, a.status)} />,
    },
  ]

  const select: DataSelect<AlgorithmDetail> = {
    header: 'Select for comparison',
    hidden: (a) => {
      const group = getFunctionGroup(a)
      return group !== 'KEM' && group !== 'Signature'
    },
    checked: (a) => compareSet.has(a.name),
    disabled: (a) => {
      const group = getFunctionGroup(a)
      return !(!maxCompareReached && (compareType === null || compareType === group))
    },
    onToggle: (a) => onToggleCompare(a.name),
    title: (a) =>
      compareSet.has(a.name)
        ? 'Remove from comparison'
        : maxCompareReached
          ? `Max ${selectionLimit} reached`
          : compareType !== null && compareType !== getFunctionGroup(a)
            ? `${compareType} only`
            : 'Add to comparison',
    label: (a) =>
      `${
        compareSet.has(a.name)
          ? 'Remove from comparison'
          : maxCompareReached
            ? `Max ${selectionLimit} reached`
            : compareType !== null && compareType !== getFunctionGroup(a)
              ? `${compareType} only`
              : 'Add to comparison'
      }: ${a.name}`,
  }

  return (
    <DataTable
      title="All algorithms"
      description={<TableScrollCue />}
      aside={tools}
      info={
        <>
          <strong>How to compare responsibly.</strong> Start with function and security level, then
          compare serialized sizes and protocol fit. Catalog performance text is historical and
          heterogeneous; it is not a fair ranking. Use a shared-harness dataset or measure the exact
          operation and implementation on your target. <strong>RAM figures are approximate.</strong>{' '}
          {RAM_CAVEAT} All filters apply to both views.
        </>
      }
      dataAttrs={{ 'data-workshop-target': 'section-algorithm-detailed' }}
      caption="Algorithm catalog: sizes, security level and maturity for the rows matching the current filters"
      columns={columns}
      rows={sorted}
      getTag={algorithmTag}
      onOpen={(tag) => {
        const algo = sorted.find((a) => algorithmTag(a) === tag)
        if (algo) onOpenAlgorithm(algo)
      }}
      openTag={selectedAlgoId ? `ALG:${selectedAlgoId}` : null}
      rowMarked={(a) => isHighlighted(a, highlightAlgorithms)}
      rowAttrs={(a) => ({ 'data-deeplink-id': a.name })}
      sort={sort ?? undefined}
      onSort={handleSort}
      select={select}
      emptyThing="algorithms"
      onClearFilters={onClearFilters}
      pageSize={25}
      flowing
      cellControls
    />
  )
}
