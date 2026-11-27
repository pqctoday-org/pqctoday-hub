// SPDX-License-Identifier: AGPL-3.0-only
import { ImplementationAvailabilityEvidence } from '@/components/common/ImplementationAvailabilityEvidence'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import {
  PROTOCOL_MATRIX,
  PROTOCOL_MATRIX_LAST_UPDATED,
  TRANSPORT_ISSUES,
  DRAFT_STAGE_LEVEL,
  DRAFT_STAGE_SHORT,
  stageCollapseAt,
  granularityForPersona,
  type DeploymentPosture,
  type DimensionStatusValue,
  type LiveDeployment,
  type TestabilityValue,
  type ProtocolMatrixRow,
  type DimensionStatus,
  type DimensionRef,
  type PlaygroundTool,
  type PersonaStageGranularity,
} from '../../data/pqcProtocolMatrix'
import { usePersonaStore } from '../../store/usePersonaStore'
import { StageCollapseToggle } from './StageCollapseToggle'
import {
  FlaskConical,
  AlertTriangle,
  FileText,
  Calendar,
  GitBranch,
  Rocket,
  Search,
  X,
  ArrowUp,
  ArrowDown,
  Globe2,
  History,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CardGrid, Chip, DataTable, type DataColumn } from '@/components/grammar'
import { Input } from '@/components/ui/input'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { ProtocolViewer, protocolTag } from './ProtocolDetail'
import { DeepLinkNotice } from '@/components/common/DeepLinkNotice'
import { useScrollToDeepLinkTarget, deepLinkSelector } from '@/hooks/useScrollToDeepLinkTarget'
import { resolveToolLink, toolLinkLabel, toolLinkTitle } from './matrixToolLink'
import { SpecLink } from './SpecLink'
import { SuccessorButton } from './SuccessorButton'
import {
  matrixSortParam,
  parseMatrixAvailabilityParam,
  parseMatrixSortParam,
  parseMatrixStatusParam,
  passesAvailabilityFilter,
  passesStatusFilter,
  sortProtocolRows,
  type AvailabilityFilter,
  type SortDirection,
  type SortKey,
} from './protocolMatrixState'

interface DimensionBadgeProps {
  status: DimensionStatus
  /** When true, drop the per-cell ref chips + stage caption — chip tooltip + modal carry them. */
  compact?: boolean
  /** Transport-layer blocker names to surface in the compact tooltip (heatmap mode only). */
  blockerNames?: string[]
  /** Effective palette granularity — set at the table level from persona + any user override. */
  granularity?: PersonaStageGranularity
}

/** Short display label for a draft slug: drop the boilerplate prefix so the
 *  meaningful WG / topic stays visible in narrow heatmap cells. RFCs return
 *  unchanged. Exported for unit-test KATs. */
export function shortRefLabel(id: string): string {
  if (id.startsWith('draft-ietf-')) return id.slice('draft-ietf-'.length)
  if (id.startsWith('draft-')) return id.slice('draft-'.length)
  return id
}

function dimensionLabel(value: DimensionStatusValue): string {
  switch (value) {
    case 'rfc':
      return '✓ RFC'
    case 'draft':
      return '⊳ Draft'
    case 'experimental':
      return '⚠ Experimental'
    case 'none':
      return '✗ None'
    case 'na':
      return '— N/A'
  }
}

function dimensionTone(value: DimensionStatusValue): string {
  // Theme colour tokens (bg-success/15 …), not the `.bg-status-*` component
  // classes: those are plain classes, so an opacity suffix on them emits no CSS.
  switch (value) {
    case 'rfc':
      return 'bg-success/15 text-status-success border-success/40'
    case 'draft':
      return 'bg-primary/15 text-primary-legible border-primary/40'
    case 'experimental':
      return 'bg-warning/15 text-status-warning border-warning/40'
    case 'none':
      return 'bg-destructive/10 text-status-error border-destructive/30'
    case 'na':
      return 'bg-muted text-muted-foreground border-border'
  }
}

/**
 * Stage-aware graduated heatmap palette (0–7). When a DimensionStatus has a
 * `stage`, the matrix renders this finer gradient instead of the 5-bucket
 * coarse coloring. Uses semantic theme tokens only — no raw palette classes,
 * and no opacity suffix on the `.bg-status-*` component classes (those emit
 * no CSS).
 *
 * `granularity` collapses the 0..7 raw level into 3 / 4 / 8 tiers. Binary
 * ("Simple") personas (executive/grc/ops/curious) see tiers 0, 4 and 7 —
 * none or N/A, any pre-RFC work, RFC; ternary (developer/architect/
 * cert-engineer) see {0, 1, 4, 7}; researcher / no-persona / explicit "Full"
 * override keeps the full graduated palette.
 */
function dimensionStageTone(status: DimensionStatus, granularity: PersonaStageGranularity): string {
  if (!status.stage) return dimensionTone(status.value)
  const tier = stageCollapseAt(status.stage, granularity)
  switch (tier) {
    case 0:
      return 'bg-muted text-muted-foreground border-border'
    case 1:
      return 'bg-destructive/15 text-status-error border-destructive/30'
    case 2:
      return 'bg-warning/10 text-status-warning border-warning/30'
    case 3:
      return 'bg-warning/20 text-status-warning border-warning/40'
    case 4:
      return 'bg-primary/10 text-primary-legible border-primary/30'
    case 5:
      return 'bg-primary/20 text-primary-legible border-primary/40'
    case 6:
      return 'bg-success/15 text-status-success border-success/30'
    case 7:
      return 'bg-success/30 text-status-success border-success/50'
    default:
      return dimensionTone(status.value)
  }
}

function deploymentPostureClass(posture: DeploymentPosture): string {
  switch (posture) {
    case 'production':
      return 'bg-status-success/20 text-status-success border-status-success/40'
    case 'pilot':
      return 'bg-status-warning/20 text-status-warning border-status-warning/40'
    case 'experimental':
      return 'bg-muted text-muted-foreground border-border'
  }
}

function deploymentPostureLabel(posture: DeploymentPosture): string {
  switch (posture) {
    case 'production':
      return 'Production'
    case 'pilot':
      return 'Pilot'
    case 'experimental':
      return 'Experimental'
  }
}

function DeploymentBadge({ status }: { status: DimensionStatus }) {
  if (!status.deploymentPosture) return null
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0 text-[10px] font-medium ${deploymentPostureClass(
        status.deploymentPosture
      )}`}
      title={
        status.deploymentNote ??
        `Deployment posture: ${deploymentPostureLabel(status.deploymentPosture)}`
      }
    >
      <Rocket size={9} />
      {deploymentPostureLabel(status.deploymentPosture)}
    </span>
  )
}

/** Compact chip for a per-cell RFC/draft reference. Single line; full id + title in tooltip.
 *  Draft slugs strip the `draft-`/`draft-ietf-` prefix in the visible label to keep cells narrow. */
function DimensionRefChip({ cellRef }: { cellRef: DimensionRef }) {
  const tone =
    cellRef.kind === 'rfc'
      ? 'bg-status-success/10 text-status-success border-status-success/30 hover:bg-status-success/20'
      : cellRef.kind === 'spec'
        ? 'bg-accent/10 text-accent border-accent/30 hover:bg-accent/20'
        : 'bg-primary/10 text-primary border-primary/30 hover:bg-primary/20'
  const display = shortRefLabel(cellRef.id)
  const chipCls = `inline-flex max-w-full items-center gap-1 truncate rounded border px-1.5 py-0 text-[10px] font-medium transition-colors ${tone}`
  // In-app Library entry when there is one; the cited external page otherwise.
  return (
    <SpecLink docId={cellRef.id} url={cellRef.url} className={chipCls}>
      <FileText size={9} className="shrink-0" />
      <span className="truncate">{display}</span>
    </SpecLink>
  )
}

function DimensionBadge({
  status,
  compact = false,
  blockerNames,
  granularity = 'full',
}: DimensionBadgeProps) {
  const useStage = Boolean(status.stage)
  const toneClass = useStage ? dimensionStageTone(status, granularity) : dimensionTone(status.value)
  const stageLabel = status.stage ? DRAFT_STAGE_SHORT[status.stage] : null
  const stageLevel = status.stage ? DRAFT_STAGE_LEVEL[status.stage] : null
  // Persona-collapsed tier — exposed via data-attr so E2E can assert palette
  // count without scraping Tailwind class strings (see plan §Risks #2).
  const stageTier = status.stage ? stageCollapseAt(status.stage, granularity) : null
  // Build a comprehensive tooltip so compact mode loses nothing — hover gives
  // the stageNote, plain note, ref IDs, and any transport-layer blockers at a glance.
  const tooltipParts = [
    status.stageNote,
    status.note,
    status.refs && status.refs.length > 0
      ? `Refs: ${status.refs.map((r) => r.id).join(', ')}`
      : null,
    blockerNames && blockerNames.length > 0
      ? `⚠ Blockers: ${blockerNames.slice(0, 2).join(', ')}`
      : null,
  ].filter(Boolean) as string[]
  const tooltip = tooltipParts.length > 0 ? tooltipParts.join(' · ') : undefined
  return (
    <div className="flex w-full min-w-0 flex-col gap-1">
      <div className="flex flex-wrap items-center gap-1">
        <span
          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${toneClass}`}
          title={tooltip}
          data-stage-tier={stageTier ?? undefined}
        >
          {stageLabel ? (
            <>
              <span className="font-semibold tabular-nums">{stageLevel}</span>
              <span className="opacity-50">·</span>
              <span>{stageLabel}</span>
            </>
          ) : (
            dimensionLabel(status.value)
          )}
        </span>
        <DeploymentBadge status={status} />
      </div>
      {!compact && status.refs && status.refs.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {status.refs.map((r) => (
            <DimensionRefChip key={r.id} cellRef={r} />
          ))}
        </div>
      )}
      {!compact && status.stageNote && useStage && (
        <span className="text-[10px] leading-tight text-muted-foreground line-clamp-2">
          {status.stageNote}
        </span>
      )}
    </div>
  )
}

function testabilityLabel(value: TestabilityValue): string {
  switch (value) {
    case 'full':
      return 'Full'
    case 'partial':
      return 'Partial'
    case 'none':
      return 'No'
    case 'na':
      return 'N/A'
  }
}

function testabilityTone(value: TestabilityValue): string {
  switch (value) {
    case 'full':
      return 'text-status-success'
    case 'partial':
      return 'text-status-warning'
    case 'none':
      return 'text-status-error'
    case 'na':
      return 'text-muted-foreground'
  }
}

function TestabilityChip({
  label,
  value,
  note,
}: {
  label: string
  value: TestabilityValue
  note?: string
}) {
  return (
    <span title={note} className={note ? 'cursor-help' : undefined}>
      {label}:{' '}
      <span className={testabilityTone(value)}>
        {testabilityLabel(value)}
        {note ? <span className="ml-0.5 text-muted-foreground">ⓘ</span> : null}
      </span>
    </span>
  )
}

function PlaygroundCell({
  tools,
  compact = false,
}: {
  tools: PlaygroundTool[]
  compact?: boolean
}) {
  if (tools.length === 0) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
        <AlertTriangle size={12} /> No tool
      </span>
    )
  }
  const [primary, ...secondary] = tools
  const primaryHref = resolveToolLink(primary)
  return (
    <div className="flex flex-col gap-1">
      <Link
        to={primaryHref}
        className="inline-flex items-center gap-1.5 rounded-md border border-primary/30 bg-primary/10 px-2 py-1 text-xs font-medium text-primary-legible transition-colors hover:bg-primary/20"
        title={toolLinkTitle(primary, primaryHref)}
      >
        <FlaskConical size={12} />
        {toolLinkLabel(primary, primaryHref)}
      </Link>
      {!compact && (
        <div className="flex flex-wrap gap-x-2 gap-y-0.5 text-[10px] leading-tight">
          <TestabilityChip
            label="pKEM"
            value={primary.testability.pureKem}
            note={primary.pureKemNote}
          />
          <TestabilityChip
            label="hKEM"
            value={primary.testability.hybridKem}
            note={primary.hybridKemNote}
          />
          <TestabilityChip
            label="pSig"
            value={primary.testability.pureSig}
            note={primary.pureSigNote}
          />
          <TestabilityChip
            label="hSig"
            value={primary.testability.hybridSig}
            note={primary.hybridSigNote}
          />
        </div>
      )}
      {secondary.length > 0 && (
        <div className="flex flex-wrap gap-1 pt-0.5">
          {secondary.map((s) => {
            const href = resolveToolLink(s)
            return (
              <Link
                key={s.toolId}
                to={href}
                className="inline-flex items-center gap-1 rounded-md border border-accent/30 bg-accent/5 px-1.5 py-0.5 text-[10px] text-accent-legible transition-colors hover:bg-accent/15"
                title={toolLinkTitle(s, href)}
              >
                <FlaskConical size={10} />
                {toolLinkLabel(s, href)}
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

function DeploymentCountBadge({
  deployments,
  noDeploymentReason,
}: {
  deployments: LiveDeployment[]
  noDeploymentReason?: string
}) {
  if (deployments.length === 0) {
    return (
      <span
        className="inline-flex items-center gap-1 rounded-md border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground"
        title={noDeploymentReason ?? 'No reviewed production-deployment evidence'}
      >
        No reviewed evidence
      </span>
    )
  }
  const toneClass =
    deployments.length >= 3
      ? 'border-status-success/30 bg-status-success/15 text-status-success'
      : 'border-status-warning/30 bg-status-warning/15 text-status-warning'
  const titleText = deployments.map((d) => `${d.provider} — ${d.what}`).join('\n')
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${toneClass}`}
      title={titleText}
    >
      <Globe2 size={11} />
      {deployments.length} live
    </span>
  )
}

function AvailabilityBadge({ count, tone }: { count: number; tone: 'oss' | 'commercial' }) {
  const longLabel = tone === 'oss' ? 'open-source' : 'commercial'
  if (count === 0) {
    return (
      <span
        className="inline-flex items-center gap-1 rounded-md border border-status-error/30 bg-status-error/10 px-2 py-0.5 text-xs font-medium text-status-error"
        title={`No ${longLabel} implementation chipped`}
      >
        ✗ 0
      </span>
    )
  }
  const toneClass =
    count >= 3
      ? 'border-status-success/30 bg-status-success/15 text-status-success'
      : 'border-status-warning/30 bg-status-warning/15 text-status-warning'
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium tabular-nums ${toneClass}`}
      title={`${count} ${longLabel} implementation${count === 1 ? '' : 's'}`}
    >
      ✓ {count}
    </span>
  )
}

function getRowBlockerNames(protocolId: string): string[] {
  return TRANSPORT_ISSUES.filter((issue) => issue.affectedProtocolIds.includes(protocolId)).map(
    (issue) => issue.name
  )
}

const RECOMMENDED_ROWS = PROTOCOL_MATRIX.filter((r) => r.recommended)
/** Deprecated migration-source rows (WS12) — hidden unless explicitly shown. */
const HISTORICAL_COUNT = PROTOCOL_MATRIX.filter((r) => r.historical).length

/** The matrix* view/filter/sort params — any of them pins `tab=support`. */
const MATRIX_STATE_PARAMS = [
  'matrixView',
  'matrixQ',
  'matrixStatus',
  'matrixAvailability',
  'matrixSort',
] as const

const NO_PARAMS = new URLSearchParams()

export interface PQCProtocolMatrixProps {
  /**
   * Rendered inside /simulation (ProtocolMatrixEmbed). View/filter/sort state
   * and the open protocol detail stay LOCAL — nothing is read from or written
   * to the host page's URL (same contract as SimpleGanttChart's `embedded`).
   */
  embedded?: boolean
}

export function PQCProtocolMatrix({ embedded = false }: PQCProtocolMatrixProps = {}) {
  const [realSearchParams, realSetSearchParams] = useSearchParams()
  // Embedded: read an empty param set and drop every write, so the matrix
  // never seeds from — or leaks matrix*/protocol into — /simulation's URL.
  const searchParams = embedded ? NO_PARAMS : realSearchParams
  const setSearchParams = useCallback<typeof realSetSearchParams>(
    (nextInit, navOpts) => {
      if (embedded) return
      realSetSearchParams(nextInit, navOpts)
    },
    [embedded, realSetSearchParams]
  )
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const personaGranularity = granularityForPersona(selectedPersona)
  // User-side override; null means "follow persona default". Researcher / no
  // persona never sees the toggle so the override stays null for them.
  const [granularityOverride, setGranularityOverride] = useState<PersonaStageGranularity | null>(
    null
  )
  const effectiveGranularity: PersonaStageGranularity = granularityOverride ?? personaGranularity
  // View/filter/sort state below is seeded from — and mirrored back to — the
  // URL (?matrixView/matrixQ/matrixStatus/matrixAvailability/matrixSort) so a
  // deep link or a refresh reproduces the exact same table. Values are
  // validated against the known-good sets so a malformed/hallucinated link
  // degrades to the default instead of crashing.
  const [searchText, setSearchText] = useState(() => searchParams.get('matrixQ') ?? '')
  const [statusFilter, setStatusFilter] = useState<DimensionStatusValue[]>(() =>
    parseMatrixStatusParam(searchParams.get('matrixStatus'))
  )
  const [availabilityFilter, setAvailabilityFilter] = useState<AvailabilityFilter>(() =>
    parseMatrixAvailabilityParam(searchParams.get('matrixAvailability'))
  )
  const [sortKey, setSortKey] = useState<SortKey>(
    () => parseMatrixSortParam(searchParams.get('matrixSort')).key
  )
  const [sortDirection, setSortDirection] = useState<SortDirection>(
    () => parseMatrixSortParam(searchParams.get('matrixSort')).direction
  )

  // Re-sync view/filter/sort when the URL changes under a mounted matrix — a
  // second deep link followed while already on /algorithms (in-app link,
  // chat answer, Back/Forward) used to do nothing because the state above is
  // only seeded once. Keyed on the raw param strings, so the user's own
  // clicks — which write the same value they set — are a no-op here.
  const rawMatrixQ = searchParams.get('matrixQ')
  const rawMatrixStatus = searchParams.get('matrixStatus')
  const rawMatrixAvailability = searchParams.get('matrixAvailability')
  const rawMatrixSort = searchParams.get('matrixSort')
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- URL→state sync */
    setSearchText(rawMatrixQ ?? '')
    const nextStatus = parseMatrixStatusParam(rawMatrixStatus)
    setStatusFilter((prev) => (prev.join(',') === nextStatus.join(',') ? prev : nextStatus))
    setAvailabilityFilter(parseMatrixAvailabilityParam(rawMatrixAvailability))
    const sort = parseMatrixSortParam(rawMatrixSort)
    setSortKey(sort.key)
    setSortDirection(sort.direction)
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [rawMatrixQ, rawMatrixStatus, rawMatrixAvailability, rawMatrixSort])
  const [showStageHelp, setShowStageHelp] = useState(false)
  // ?protocol=<id> preselects that row's detail modal (powers the
  // "Related: Protocol Matrix" breadcrumb from sandbox scenarios). Resolved
  // once via a lazy initializer so it needs no setState-in-effect.
  const [selectedProtocol, setSelectedProtocol] = useState<ProtocolMatrixRow | null>(() => {
    const p = searchParams.get('protocol')
    return p ? (PROTOCOL_MATRIX.find((r) => r.id === p) ?? null) : null
  })
  // The protocol a deep link arrived on. When its modal is closed, scroll to
  // (and ring) its row so the reader keeps their place in the matrix. A
  // hidden historical row simply isn't found — the scroll hook times out.
  const arrivedProtocolIdRef = useRef<string | null>(searchParams.get('protocol'))
  const [scrollTarget, setScrollTarget] = useState<{ id: string; seq: number } | null>(null)
  useScrollToDeepLinkTarget(
    scrollTarget ? `${scrollTarget.id}:${scrollTarget.seq}` : null,
    scrollTarget ? deepLinkSelector(scrollTarget.id) : null
  )
  // WS12: deprecated migration-source rows, off by default. Not a URL param —
  // it is a view preference, not a shareable filter state.
  // A deep link to a deprecated row (?protocol=ikev1) must land on a table that
  // still contains it, so the toggle starts on when the arrival row is deprecated.
  const [showHistorical, setShowHistorical] = useState(() => {
    const arrived = searchParams.get('protocol')
    return Boolean(arrived && PROTOCOL_MATRIX.find((r) => r.id === arrived)?.historical)
  })
  // A typed search lists deprecated rows that match it (filteredRows), whatever the
  // toggle says, so the toggle must say what the table is doing.
  const searching = searchText.trim() !== ''
  const revealedBySearch = searching && !showHistorical
  const historicalShown = showHistorical || searching

  // Mirrors view/filter/sort changes to the URL in place (replace, not push —
  // these are filters, not "opening an item"; matches the house rule used
  // elsewhere on this page for family/fn/level/etc).
  const updateMatrixParams = useCallback(
    (updates: Record<string, string | null>) => {
      setSearchParams(
        (sp) => {
          const next = new URLSearchParams(sp)
          for (const [key, value] of Object.entries(updates)) {
            if (value === null || value === '') next.delete(key)
            else next.set(key, value)
          }
          // A share carrying matrix state must land the recipient on this
          // tab even when Protocol Support is only the sharer's persona
          // default (and so absent from the URL).
          if (!next.has('tab') && MATRIX_STATE_PARAMS.some((k) => next.has(k))) {
            next.set('tab', 'support')
          }
          return next
        },
        { replace: true }
      )
    },
    [setSearchParams]
  )

  const handleSearchTextChange = useCallback(
    (value: string) => {
      setSearchText(value)
      updateMatrixParams({ matrixQ: value || null })
    },
    [updateMatrixParams]
  )

  const handleStatusFilterChange = useCallback(
    (values: DimensionStatusValue[]) => {
      setStatusFilter(values)
      updateMatrixParams({ matrixStatus: values.length > 0 ? values.join(',') : null })
    },
    [updateMatrixParams]
  )

  const handleAvailabilityFilterChange = useCallback(
    (value: AvailabilityFilter) => {
      setAvailabilityFilter(value)
      updateMatrixParams({ matrixAvailability: value === 'all' ? null : value })
    },
    [updateMatrixParams]
  )

  const handleSortKeyChange = useCallback(
    (key: SortKey) => {
      setSortKey(key)
      updateMatrixParams({ matrixSort: matrixSortParam(key, sortDirection) })
    },
    [updateMatrixParams, sortDirection]
  )

  const handleToggleSortDirection = useCallback(() => {
    setSortDirection((prev) => {
      const next: SortDirection = prev === 'asc' ? 'desc' : 'asc'
      updateMatrixParams({ matrixSort: matrixSortParam(sortKey, next) })
      return next
    })
  }, [updateMatrixParams, sortKey])

  // Open/close the protocol detail and mirror it to ?protocol=<id> so a specific
  // protocol's detail is a shareable/bookmarkable deep link. Opening pushes a
  // history entry (Back closes the modal); closing strips the param in place.
  const openProtocol = useCallback(
    (row: ProtocolMatrixRow) => {
      setSelectedProtocol(row)
      // Opening a deprecated row (from a successor's "replaces" link, say) keeps
      // it in the table behind the dialog so closing lands on it.
      if (row.historical) setShowHistorical(true)
      setSearchParams(
        (sp) => {
          const params = new URLSearchParams(sp)
          params.set('protocol', row.id)
          return params
        },
        { replace: false }
      )
    },
    [setSearchParams]
  )
  const closeProtocol = useCallback(() => {
    const closingId = selectedProtocol?.id ?? null
    if (closingId && closingId === arrivedProtocolIdRef.current) {
      arrivedProtocolIdRef.current = null
      setScrollTarget((prev) => ({ id: closingId, seq: (prev?.seq ?? 0) + 1 }))
    }
    setSelectedProtocol(null)
    setSearchParams(
      (sp) => {
        const params = new URLSearchParams(sp)
        params.delete('protocol')
        return params
      },
      { replace: true }
    )
  }, [setSearchParams, selectedProtocol])

  // Reconcile the open modal with ?protocol= on back/forward / external nav.
  const protocolParam = searchParams.get('protocol')
  useEffect(() => {
    // Embedded: the modal is local state only; there is no URL to follow.
    if (embedded) return
    const row = protocolParam ? (PROTOCOL_MATRIX.find((r) => r.id === protocolParam) ?? null) : null
    // eslint-disable-next-line react-hooks/set-state-in-effect -- URL→state sync
    setSelectedProtocol((prev) => (prev?.id === row?.id ? prev : row))
    // Back/forward onto a deprecated row must not leave it hidden from the table.
    if (row?.historical) setShowHistorical(true)
  }, [protocolParam, embedded])

  // ?protocol=<id> that matches no row (retired, renamed or mistyped) — say so
  // instead of silently opening nothing. Dismissing strips the dead param.
  const unknownProtocolId =
    protocolParam && !PROTOCOL_MATRIX.some((r) => r.id === protocolParam) ? protocolParam : null
  const dismissUnknownProtocol = useCallback(() => {
    setSearchParams(
      (sp) => {
        const params = new URLSearchParams(sp)
        params.delete('protocol')
        return params
      },
      { replace: true }
    )
  }, [setSearchParams])

  // ?matrixHighlight=recommended — scroll to first recommended row on mount.
  // Renamed from ?highlight=recommended, which collided with the Detailed /
  // Transition tabs' algorithm ?highlight; the old form is still honoured
  // here (this matrix only renders on Protocol Support).
  const highlightRecommended =
    searchParams.get('matrixHighlight') === 'recommended' ||
    searchParams.get('highlight') === 'recommended'
  useEffect(() => {
    if (!highlightRecommended) return
    const frame = requestAnimationFrame(() => {
      const first = RECOMMENDED_ROWS[0]
      if (!first) return
      document
        .querySelector(`[data-deeplink-id="${CSS.escape(first.id)}"]`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
    return () => cancelAnimationFrame(frame)
  }, [highlightRecommended])

  const filteredRows = useMemo(() => {
    const search = searchText.trim().toLowerCase()
    const filtered = PROTOCOL_MATRIX.filter((row) => {
      // Historical rows (WS12) are migration SOURCES — deprecated protocols
      // that will never gain a PQC dimension. Hidden by default: they are all
      // `na`, so leaving them in would turn a fifth of the readiness heatmap
      // grey and bury the rows that actually have a posture to compare.
      // A reader who typed a name is looking for that protocol: "IKEv1" or
      // "SSL 3.0" must find the deprecated row and its migration target rather
      // than "no protocols match".
      if (row.historical && !showHistorical && !search) return false
      if (
        search &&
        !row.name.toLowerCase().includes(search) &&
        !row.description.toLowerCase().includes(search)
      ) {
        return false
      }
      if (!passesStatusFilter(row, statusFilter)) return false
      if (!passesAvailabilityFilter(row, availabilityFilter)) return false
      return true
    })
    return sortProtocolRows(filtered, sortKey, sortDirection)
  }, [searchText, statusFilter, availabilityFilter, sortKey, sortDirection, showHistorical])

  const hasActiveFilters =
    searchText.length > 0 ||
    statusFilter.length > 0 ||
    availabilityFilter !== 'all' ||
    sortKey !== 'matrix'

  const clearFilters = () => {
    setSearchText('')
    setStatusFilter([])
    setAvailabilityFilter('all')
    setSortKey('matrix')
    setSortDirection('asc')
    updateMatrixParams({
      matrixQ: null,
      matrixStatus: null,
      matrixAvailability: null,
      matrixSort: null,
    })
  }

  const effectiveBlockers = (id: string) => getRowBlockerNames(id)
  const dimensionColumn = (
    key: 'pureKem' | 'hybridKem' | 'pureSig' | 'hybridSig',
    header: string
  ): DataColumn<ProtocolMatrixRow> => ({
    key,
    header,
    className: 'w-[180px] max-w-[180px]',
    phone: key === 'pureKem' || key === 'hybridKem' ? 'meta' : undefined,
    phoneText: (p) => dimensionLabel(p.dimensions[key].value),
    render: (p) => (
      <DimensionBadge
        status={p.dimensions[key]}
        compact
        blockerNames={effectiveBlockers(p.id)}
        granularity={effectiveGranularity}
      />
    ),
  })
  const columns: DataColumn<ProtocolMatrixRow>[] = [
    {
      key: 'protocol',
      header: 'Protocol',
      phone: 'title',
      phoneText: (p) => p.name,
      className: 'min-w-[12rem]',
      render: (p) => {
        const parent = p.inheritsFromProtocolId
          ? PROTOCOL_MATRIX.find((r) => r.id === p.inheritsFromProtocolId)
          : undefined
        const successor = p.supersededByProtocolId
          ? PROTOCOL_MATRIX.find((r) => r.id === p.supersededByProtocolId)
          : undefined
        return (
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {parent && <GitBranch size={12} className="shrink-0 text-muted-foreground" />}
              <span
                className={parent ? 'font-semibold italic text-muted-foreground' : 'font-semibold'}
              >
                {p.name}
              </span>
              {p.recommended && (
                <Chip
                  family="category"
                  word="Deployed"
                  title={
                    p.recommendedReason ?? 'Reviewed deployment evidence (PQC Today synthesis)'
                  }
                />
              )}
            </div>
            {parent && (
              <span className="text-[10px] leading-tight text-muted-foreground">
                inherits from <span className="font-medium text-foreground">{parent.name}</span>
              </span>
            )}
            {!parent && p.inheritedBy && p.inheritedBy.length > 0 && (
              <span
                className="inline-flex w-fit items-center gap-1 rounded-md border border-accent/30 bg-accent/10 px-1.5 py-0 text-[10px] text-accent"
                title={`Same PQC posture also covers: ${p.inheritedBy.join(', ')}`}
              >
                <GitBranch size={9} />
                inherits: {p.inheritedBy.join(', ')}
              </span>
            )}
            {/* WS12: the dead end and its way out. Without this a row of four `na` cells reads as
                "not applicable" rather than "no PQC path exists — go here instead". */}
            {successor && <SuccessorButton from={p} successor={successor} onOpen={openProtocol} />}
            {p.supersedes && p.supersedes.length > 0 && (
              <span
                className="w-fit text-[10px] leading-tight text-muted-foreground"
                title={`This protocol is the post-quantum migration target for: ${p.supersedes
                  .map((id) => PROTOCOL_MATRIX.find((r) => r.id === id)?.name ?? id)
                  .join(', ')}`}
              >
                replaces{' '}
                {p.supersedes
                  .map((id) => PROTOCOL_MATRIX.find((r) => r.id === id)?.name ?? id)
                  .join(', ')}
              </span>
            )}
          </div>
        )
      },
    },
    dimensionColumn('pureKem', 'Pure KEM'),
    dimensionColumn('hybridKem', 'Hybrid KEM'),
    dimensionColumn('pureSig', 'Pure Sig'),
    dimensionColumn('hybridSig', 'Hybrid Sig'),
    {
      key: 'libraries',
      header: 'Libraries',
      headerTitle: 'Libraries — open-source and commercial',
      render: (p) => (
        <div className="flex flex-wrap gap-1">
          <AvailabilityBadge count={p.ossLibraries.length} tone="oss" />
          <AvailabilityBadge count={p.commercialLibraries.length} tone="commercial" />
        </div>
      ),
    },
    {
      key: 'deployment',
      header: 'Deployment / Availability Evidence',
      phone: 'status',
      render: (p) => (
        <>
          <DeploymentCountBadge
            deployments={p.liveDeployments ?? []}
            noDeploymentReason={p.noDeploymentReason}
          />
          <ImplementationAvailabilityEvidence
            entries={p.implementationAvailability ?? []}
            compact
          />
        </>
      ),
    },
    {
      key: 'playground',
      header: 'Playground',
      render: (p) => <PlaygroundCell tools={p.playgrounds} compact />,
    },
  ]

  return (
    <div className="space-y-6">
      {unknownProtocolId && (
        <DeepLinkNotice
          kind="not-found"
          message={`The linked protocol "${unknownProtocolId}" isn't in the matrix — it may have been renamed or retired. Showing all protocols instead.`}
          onDismiss={dismissUnknownProtocol}
        />
      )}
      {/* Intro panel + view toggle */}
      <div className="glass-panel space-y-3 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h2 className="text-lg font-semibold font-display text-heading">
                PQC Protocol Support Matrix
              </h2>
              <span
                className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-0.5 text-[11px] text-muted-foreground"
                title={`Snapshot date — last manual update to the matrix data file (${PROTOCOL_MATRIX_LAST_UPDATED})`}
              >
                <Calendar size={11} />
                Last updated {PROTOCOL_MATRIX_LAST_UPDATED}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Standardization status (4 PQC dimensions) and availability of open-source and
              commercial implementations across protocol families. Open a protocol for its latest
              release and draft, deployments, playground tools and sources.
            </p>
          </div>
        </div>
        {personaGranularity !== 'full' && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1">
            <StageCollapseToggle
              persona={selectedPersona}
              value={effectiveGranularity}
              onChange={(next) => setGranularityOverride(next === personaGranularity ? null : next)}
            />
          </div>
        )}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-[11px]">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowStageHelp((v) => !v)}
            aria-expanded={showStageHelp}
            className="h-auto gap-1 px-1 py-0 text-[11px] font-normal text-muted-foreground hover:text-foreground"
            title="What do the IETF stages mean?"
          >
            IETF stage
            <span className="rounded-full border border-current px-1 text-[9px] font-bold leading-none">
              i
            </span>
          </Button>
          <div className="inline-flex overflow-hidden rounded-md border border-border text-[10px] tabular-nums">
            <span className="bg-muted px-1.5 py-0.5 text-muted-foreground" title="0 — no PQC track">
              0
            </span>
            <span
              className="bg-status-error/15 px-1.5 py-0.5 text-status-error"
              title="1 — problem identified, no WG draft"
            >
              1
            </span>
            <span
              className="bg-status-warning/10 px-1.5 py-0.5 text-status-warning"
              title="2 — experimental / non-IETF"
            >
              2
            </span>
            <span
              className="bg-status-warning/20 px-1.5 py-0.5 text-status-warning"
              title="3 — Individual Internet-Draft"
            >
              3
            </span>
            <span
              className="bg-primary/10 px-1.5 py-0.5 text-primary"
              title="4 — WG document / WG Last Call"
            >
              4
            </span>
            <span
              className="bg-primary/20 px-1.5 py-0.5 text-primary"
              title="5 — IETF Last Call (whole-IETF community review)"
            >
              5
            </span>
            <span
              className="bg-status-success/15 px-1.5 py-0.5 text-status-success"
              title="6 — IESG review (telechat) / approved · RFC Editor queue"
            >
              6
            </span>
            <span
              className="bg-status-success/30 px-1.5 py-0.5 text-status-success"
              title="7 — RFC published / final spec"
            >
              7
            </span>
          </div>
          <span className="text-muted-foreground">0 None → 7 RFC</span>
          <span className="ml-2 text-muted-foreground">Coarse fallback</span>
          <span className="rounded border border-status-success/30 bg-status-success/15 px-1.5 py-0.5 text-status-success">
            ✓ RFC
          </span>
          <span className="rounded border border-primary/30 bg-primary/15 px-1.5 py-0.5 text-primary">
            ⊳ Draft
          </span>
          <span className="rounded border border-status-warning/30 bg-status-warning/15 px-1.5 py-0.5 text-status-warning">
            ⚠ Exp
          </span>
          <span className="rounded border border-status-error/30 bg-status-error/10 px-1.5 py-0.5 text-status-error">
            ✗ None
          </span>
          <span className="rounded border border-border bg-muted px-1.5 py-0.5 text-muted-foreground">
            — N/A
          </span>
        </div>
        {showStageHelp && (
          <div className="mt-1 space-y-1.5 rounded-2xl border border-border bg-card p-3 text-xs text-muted-foreground">
            <p className="font-semibold text-foreground">
              PQC Today&apos;s IETF maturity synthesis — earliest → latest
            </p>
            <ol className="list-decimal space-y-0.5 pl-4">
              <li>
                <span className="text-foreground">Individual draft</span> — one author’s
                Internet-Draft <span className="tabular-nums">(stage 3)</span>.
              </li>
              <li>
                <span className="text-foreground">Working group adopts it</span> — the WG takes
                ownership <span className="tabular-nums">(stage 4)</span>.
              </li>
              <li>
                <span className="text-foreground">WG Last Call</span> — the WG agrees it looks done{' '}
                <span className="tabular-nums">(stage 4)</span>.
              </li>
              <li>
                <span className="text-foreground">IETF Last Call</span> — the whole IETF community
                gets ~2 weeks to object <span className="tabular-nums">(stage 5)</span>.
              </li>
              <li>
                <span className="text-foreground">IESG review</span> — the steering group / Area
                Directors vote, usually on a scheduled “telechat”{' '}
                <span className="tabular-nums">(stage 6)</span>.
              </li>
              <li>
                <span className="text-foreground">Approved → RFC Editor queue</span> — copyedit and
                final checks <span className="tabular-nums">(stage 6)</span>.
              </li>
              <li>
                <span className="text-foreground">Published as an RFC</span> — the final spec{' '}
                <span className="tabular-nums">(stage 7)</span>.
              </li>
            </ol>
            <p>
              The 0–7 colours track exactly this order (IESG review correctly outranks IETF Last
              Call). Non-IETF rows — OASIS PKCS#11 / KMIP, Signal, Sigstore — sit off this ladder
              and use the coarse RFC / Draft / Exp colours instead.
            </p>
          </div>
        )}
      </div>

      {/* Filter & sort toolbar — single row, no inline labels (dropdowns self-describe) */}
      <div className="glass-panel rounded-2xl flex flex-wrap items-center gap-2 p-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search
            size={14}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
          />
          <Input
            type="search"
            value={searchText}
            onChange={(e) => handleSearchTextChange(e.target.value)}
            placeholder="Search protocols…"
            className="pl-8 h-9"
            aria-label="Search protocols"
          />
        </div>

        <FilterDropdown
          items={[
            { id: 'rfc', label: '✓ RFC (published)' },
            { id: 'draft', label: '⊳ Draft' },
            { id: 'experimental', label: '⚠ Experimental' },
            { id: 'none', label: '✗ None' },
            { id: 'na', label: '— N/A' },
          ]}
          selectedId=""
          onSelect={() => undefined}
          multiSelectedIds={statusFilter}
          onMultiSelect={(ids) => handleStatusFilterChange(ids as DimensionStatusValue[])}
          defaultLabel="Status"
          size="sm"
        />

        <FilterDropdown
          items={[
            { id: 'all', label: 'All rows' },
            { id: 'has-oss', label: 'Has OSS' },
            { id: 'no-oss', label: 'No OSS' },
            { id: 'has-commercial', label: 'Has commercial' },
            { id: 'no-commercial', label: 'No commercial' },
            { id: 'has-playground', label: 'Has playground' },
            { id: 'has-deployment', label: 'Has live deployment' },
            { id: 'has-availability', label: 'Has vendor availability evidence' },
            { id: 'no-deployment', label: 'No reviewed deployment evidence' },
          ]}
          selectedId={availabilityFilter}
          onSelect={(id) => handleAvailabilityFilterChange(id as AvailabilityFilter)}
          defaultLabel="Filter"
          size="sm"
        />

        <div className="inline-flex items-center gap-0.5 rounded-md border border-border bg-card">
          <FilterDropdown
            items={[
              { id: 'matrix', label: 'Matrix order' },
              { id: 'name', label: 'Name' },
              { id: 'maturity', label: 'Maturity score' },
              { id: 'oss', label: 'OSS count' },
              { id: 'commercial', label: 'Commercial count' },
              { id: 'deployments', label: 'Live deployments' },
            ]}
            selectedId={sortKey}
            onSelect={(id) => handleSortKeyChange(id as SortKey)}
            defaultLabel="Sort"
            size="sm"
            variant="ghost"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleToggleSortDirection}
            className="h-7 w-7"
            aria-label={`Sort ${sortDirection === 'asc' ? 'ascending' : 'descending'} — click to reverse`}
            title={`Sort ${sortDirection === 'asc' ? 'ascending' : 'descending'}`}
          >
            {sortDirection === 'asc' ? (
              <ArrowUp size={12} className="text-primary" />
            ) : (
              <ArrowDown size={12} className="text-primary" />
            )}
          </Button>
        </div>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-9 gap-1 text-muted-foreground hover:text-foreground"
            aria-label="Clear all filters"
            title="Clear all filters"
          >
            <X size={12} />
            Clear
          </Button>
        )}

        {/* WS12: deprecated migration sources, off by default. They have no PQC
            dimension by definition, so showing them unasked would grey out a
            fifth of the readiness heatmap. */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowHistorical((v) => !v)}
          disabled={revealedBySearch}
          className={`h-9 gap-1 ${historicalShown ? 'border-primary/40 text-primary' : 'text-muted-foreground hover:text-foreground'}`}
          aria-pressed={historicalShown}
          title={
            revealedBySearch
              ? 'Deprecated protocols that match your search are shown. Clear the search to go back to the toggle.'
              : showHistorical
                ? 'Hide deprecated protocols (TLS 1.0/1.1, SSL 3.0, DTLS 1.0, IKEv1)'
                : `Show the ${HISTORICAL_COUNT} deprecated protocols kept as migration sources — each links to the PQC-capable protocol that replaces it`
          }
        >
          <History size={12} />
          {revealedBySearch
            ? `Deprecated shown by search (${HISTORICAL_COUNT})`
            : `${showHistorical ? 'Hide' : 'Show'} deprecated (${HISTORICAL_COUNT})`}
        </Button>

        <span className="ml-auto whitespace-nowrap text-xs text-muted-foreground">
          <span className="font-semibold text-foreground">{filteredRows.length}</span>
          <span className="mx-1">/</span>
          <span className="font-semibold text-foreground">
            {historicalShown ? PROTOCOL_MATRIX.length : PROTOCOL_MATRIX.length - HISTORICAL_COUNT}
          </span>{' '}
          rows
        </span>
      </div>

      <DataTable
        title="PQC protocol support matrix"
        hideTitle
        caption="PQC protocol support heatmap: standardisation stage of each protocol for pure KEM, hybrid KEM, pure signature and hybrid signature, with reviewed deployment evidence and playground tools"
        columns={columns}
        rows={filteredRows}
        getTag={protocolTag}
        onOpen={(tag) => {
          const row = filteredRows.find((r) => protocolTag(r) === tag)
          if (row) openProtocol(row)
        }}
        openTag={selectedProtocol ? protocolTag(selectedProtocol) : null}
        rowMarked={(p) => Boolean(p.recommended && highlightRecommended)}
        rowAttrs={(p) => ({ 'data-deeplink-id': p.id })}
        emptyThing="protocols"
        onClearFilters={hasActiveFilters ? clearFilters : undefined}
        cellControls
      />

      {/* Transport-layer blockers: cross-cutting issues that affect PQC handshake performance */}
      {TRANSPORT_ISSUES.length > 0 && (
        <CardGrid
          title={`Transport-Layer Blockers (${TRANSPORT_ISSUES.length})`}
          cards={TRANSPORT_ISSUES.map((issue) => ({
            id: issue.id,
            title: issue.name,
            body: (
              <>
                <span>{issue.description}</span>
                <span className="mt-1 block type-small text-muted-foreground">
                  <strong>Affects:</strong>{' '}
                  {issue.affectedProtocolIds
                    .map((pid) => PROTOCOL_MATRIX.find((p) => p.id === pid)?.name ?? pid)
                    .join(', ')}
                </span>
              </>
            ),
            action: issue.referenceUrl
              ? {
                  label: 'Source',
                  href: issue.referenceUrl,
                  external: true,
                  ariaLabel: `Source for ${issue.name}`,
                }
              : undefined,
          }))}
        />
      )}

      {/* The protocol in the one record viewer */}
      <ProtocolViewer
        protocol={selectedProtocol}
        onClose={closeProtocol}
        onSelectProtocol={openProtocol}
      />
    </div>
  )
}
