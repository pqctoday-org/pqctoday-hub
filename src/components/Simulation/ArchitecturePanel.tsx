// SPDX-License-Identifier: AGPL-3.0-only
/**
 * ArchitecturePanel — the Simulation's per-size migration board. Systems show
 * their product PQC status; each vulnerable protocol link is migratable now,
 * blocked (endpoint or required operation unavailable), or monitor-only (no PQC path assumed in this scenario).
 *
 * Migrating a link needs BOTH gates (WS-04): the player must have completed
 * enough P5 activities to UNLOCK a link (effort) AND pick a sound strategy
 * hybrid/pure (judgment). Decisions persist in the store and drive the grounded
 * readiness KPI. Country-level strategy alignment is evaluated separately;
 * neither a planning choice nor that comparison verifies deployed protection.
 */
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  ARCHITECTURES,
  edgeState,
  edgeKey,
  mermaidFromArchitecture,
  type EdgeState,
  type ProtocolEdge,
  type PqcStatus,
} from '@/data/simArchitecture'
import { connectionOperationSummary } from '@/data/simOperationCapabilities'
import { checkChoice } from '@/data/jurisdiction'
import type { SimSize } from '@/data/moscaClock'
import { useSimulationStore } from '@/store/useSimulationStore'
import { useEffectiveTheme } from '@/hooks/useTheme'
import { useSelectedProductIds } from '@/store/useMigrateSelectionStore'
import { softwareData } from '@/data/migrateData'
import { getCatalogStatus } from '@/data/catalogStatus'
import { MermaidDiagram } from './MermaidDiagram'
import { archCapacity } from '@/simulation/archCapacity'
import { isDeclaredPlanningEdge, isPlanningChoice } from '@/simulation/edgePlanningProgress'

const STATUS_CHIP: Record<PqcStatus, string> = {
  available: 'bg-status-success/15 text-status-success',
  partial: 'bg-status-warning/15 text-status-warning',
  roadmap: 'bg-status-info/15 text-status-info',
  psk: 'bg-status-info/15 text-status-info',
  none: 'bg-status-error/15 text-status-error',
  unverified: 'bg-muted text-muted-foreground',
}

const NON_MIGRATABLE_BADGE: Partial<Record<EdgeState, { label: string; cls: string }>> = {
  blocked: {
    label: '⚡ blocked (endpoint capability)',
    cls: 'bg-status-error/15 text-status-error',
  },
  vendor: { label: '⏳ vendor path', cls: 'bg-status-warning/15 text-status-warning' },
  monitor: { label: '⚠ monitor-only', cls: 'bg-status-warning/15 text-status-warning' },
}

export function ArchitecturePanel({
  size,
  country,
  p5Frac,
  target,
  onGoToProgress,
  decideNow = false,
}: {
  size: SimSize
  country: string
  /** Fraction (0–1) of P5 activities completed — the effort gate that unlocks links. */
  p5Frac: number
  /** 09-28 (content plan P5): the migration decisions the open architecture
   *  STEP needs, so the panel can say when the effort gate is short of it. */
  target?: number
  /** Leave the panel for the board's Progress tab (where the other P5 tasks
   *  that unlock more links can be opened). */
  onGoToProgress?: () => void
  /** The open task is the one the board offers next: its decisions are never held back. */
  decideNow?: boolean
}) {
  const arch = ARCHITECTURES[size]
  const byId = new Map(arch.nodes.map((n) => [n.id, n]))
  const [choice, setChoice] = useState<'hybrid' | 'pure'>('hybrid')
  const [view, setView] = useState<'list' | 'diagram'>('list')
  const edgeDecisions = useSimulationStore((s) => s.edgeDecisions)
  const setEdgeDecision = useSimulationStore((s) => s.setEdgeDecision)
  // WP5.4 — when the player has a real /migrate selection, show it alongside the
  // illustrative architecture (same catalog-status derivation simArchitecture.ts
  // uses for its own nodes). Display-only: doesn't feed edgeState/completion.
  const selectedProductIds = useSelectedProductIds()
  const selectedProducts = selectedProductIds.length
    ? softwareData
        .filter((s) => selectedProductIds.includes(s.productId))
        .map((s) => ({
          name: s.softwareName,
          status: getCatalogStatus(s.softwareName)?.availability ?? 'unverified',
        }))
    : []
  // The theme in effect (the visitor's choice, else the device's scheme). Read through
  // useEffectiveTheme rather than useTheme(), which also applies the DOM class — that's App.tsx's job.
  const themeState = useEffectiveTheme()

  const verdict = checkChoice(country, choice)

  const vulnerable = arch.edges.filter((e) => e.vulnerable)
  const migratable = vulnerable.filter((e) => edgeState(arch, e) === 'migratable')
  const hasSavedChoice = (e: ProtocolEdge) =>
    Object.prototype.hasOwnProperty.call(edgeDecisions, edgeKey(e))
  const isSelected = (e: ProtocolEdge) => isPlanningChoice(edgeDecisions[edgeKey(e)])
  // Effort gate: completed P5 activities unlock the right to migrate this many
  // links — one shared derivation (archCapacity) with the Decide card's note.
  const { done, credited, unlocked, capacity, planning, overCapacity } = archCapacity(
    size,
    p5Frac,
    edgeDecisions
  )
  const creditedKeys = new Set(planning.creditedKeys)
  const stepTarget = target != null ? Math.min(target, migratable.length) : null
  const shortOfTarget = stepTarget != null && done < stepTarget && unlocked < stepTarget
  const readinessPct = vulnerable.length ? Math.round((credited / vulnerable.length) * 100) : 100
  // The board offers this task now, so its own decisions can be made now.
  const aheadOfGate = decideNow && shortOfTarget && stepTarget != null
  const allowed = aheadOfGate ? Math.max(capacity, stepTarget - done) : capacity

  const migrate = (e: ProtocolEdge) => {
    if (allowed <= 0 || hasSavedChoice(e)) return
    setEdgeDecision(edgeKey(e), choice)
  }
  const migrateAll = () => {
    // Migrate up to the remaining unlocked capacity. Use a local budget — the
    // `edgeDecisions` closure is the render snapshot and won't update mid-loop.
    let budget = allowed
    for (const e of migratable) {
      if (budget <= 0) break
      if (hasSavedChoice(e)) continue
      setEdgeDecision(edgeKey(e), choice)
      budget--
    }
  }

  const verdictCls =
    verdict.level === 'fail'
      ? 'text-status-error'
      : verdict.level === 'warn'
        ? 'text-status-warning'
        : 'text-status-success'

  return (
    <div className="rounded-lg border border-border bg-card/40 p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 className="type-section-title">Your architecture ({size})</h2>
        <span className="text-xs text-muted-foreground">
          {done} of {migratable.length} links decided · {credited}/{vulnerable.length} earning
          credit · {unlocked} unlocked via P5
        </span>
      </div>

      <p className="mb-3 text-xs text-muted-foreground">
        Fictional case: selecting a strategy for a named eligible link covers its declared
        confidentiality and authenticity purposes in this planning model. It does not execute
        cryptographic checks.
      </p>
      {overCapacity && (
        <p
          role="status"
          className="mb-3 text-xs text-status-warning"
          data-testid="arch-overcapacity"
        >
          Your {done} decisions are saved and count for the task. They earn migration credit once
          more Pilots (P5) tasks are done: {unlocked} of the {done} are unlocked so far.
        </p>
      )}

      <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full bg-status-success transition-all"
          style={{ width: `${readinessPct}%` }}
        />
      </div>

      {selectedProducts.length > 0 && (
        <div className="mb-3">
          <div className="type-eyebrow mb-1 font-semibold text-muted-foreground">
            Your selection{' '}
            <span className="normal-case text-muted-foreground">· from /migrate</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {selectedProducts.map((p) => (
              <span
                key={p.name}
                className={`rounded px-2 py-0.5 text-xs ${STATUS_CHIP[p.status]}`}
                title={p.status === 'psk' ? 'Pre-shared key only' : `PQC ${p.status}`}
              >
                {p.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* View toggle: interactive list vs Mermaid diagram */}
      <div className="mb-3 flex gap-1.5">
        {(['list', 'diagram'] as const).map((v) => (
          <Button
            key={v}
            type="button"
            variant="ghost"
            onClick={() => setView(v)}
            className={`h-auto min-h-touch rounded-md border px-3 py-1.5 text-xs transition-colors ${
              view === v
                ? 'border-primary bg-primary/10 font-medium text-primary'
                : 'border-border text-muted-foreground hover:bg-muted'
            }`}
          >
            {v === 'list' ? 'List' : 'Diagram'}
          </Button>
        ))}
      </div>

      {view === 'diagram' ? (
        <div>
          <MermaidDiagram
            source={mermaidFromArchitecture(arch, creditedKeys, themeState)}
            id={size}
            summary={`${size} architecture: ${credited} of ${vulnerable.length} links in the credited sample plan`}
          />
          <p className="mt-2 text-xs text-muted-foreground">
            Nodes — green: available · yellow: partial · blue: roadmap · red: none · grey: not in
            catalog. Edges — ✓ migrated/migratable · ⚡ blocked (endpoint capability) · ⏳ vendor
            path · ⚠ dashed: monitor-only (no PQC path assumed in this scenario). Switch to List to
            migrate links.
          </p>
        </div>
      ) : (
        <>
          {/* Strategy + jurisdiction compliance (informational — never blocks) */}
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="type-eyebrow font-semibold text-muted-foreground">Strategy</span>
            {(['hybrid', 'pure'] as const).map((c) => (
              <Button
                key={c}
                type="button"
                variant="ghost"
                onClick={() => setChoice(c)}
                className={`h-auto min-h-touch rounded-md border px-3 py-1.5 text-xs transition-colors ${
                  choice === c
                    ? 'border-primary bg-primary/10 font-medium text-primary'
                    : 'border-border text-muted-foreground hover:bg-muted'
                }`}
              >
                {c}
              </Button>
            ))}
            <span className={`text-xs ${verdictCls}`}>{verdict.reason}</span>
            <Button
              type="button"
              variant="ghost"
              onClick={migrateAll}
              disabled={allowed <= 0}
              className="h-auto min-h-touch rounded-md border border-border px-3 py-1.5 text-xs text-foreground hover:bg-muted"
            >
              Migrate eligible ({allowed})
            </Button>
          </div>

          {aheadOfGate && (
            <div className="mb-3 text-xs text-foreground" data-testid="arch-ahead-note">
              This task needs {stepTarget} migration decisions. You can make them now. They earn
              migration credit as more Pilots tasks are completed.
            </div>
          )}
          {allowed <= 0 && done < migratable.length && (
            <div className="mb-3 text-xs text-status-warning" data-testid="arch-capacity-note">
              {shortOfTarget ? (
                <>
                  This task needs {stepTarget} migration decisions — you&apos;ve unlocked {unlocked}{' '}
                  so far. Links unlock as you finish other Pilots (P5) tasks: do some of those
                  first, then come back here.
                </>
              ) : (
                <>Complete more P5 (Execute) activities to unlock the next link.</>
              )}
              {shortOfTarget && onGoToProgress && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={onGoToProgress}
                  className="ml-1 h-auto p-0 text-xs font-bold text-primary underline hover:bg-transparent"
                >
                  Open the other P5 tasks →
                </Button>
              )}
            </div>
          )}

          <div className="mb-3">
            <div className="type-eyebrow mb-1 font-semibold text-muted-foreground">Systems</div>
            <div className="flex flex-wrap gap-1.5">
              {arch.nodes
                .filter((n) => n.layer !== 'Actor')
                .map((n) => (
                  <span
                    key={n.id}
                    className={`rounded px-2 py-0.5 text-xs ${STATUS_CHIP[n.pqcStatus]}`}
                    title={`${n.layer} · PQC ${n.pqcStatus}`}
                  >
                    {n.label}
                  </span>
                ))}
            </div>
          </div>

          <div>
            <div className="type-eyebrow mb-1 font-semibold text-muted-foreground">Protocols</div>
            <ul className="space-y-1">
              {arch.edges.map((e) => {
                const st = edgeState(arch, e)
                const migratedChoice = edgeDecisions[edgeKey(e)]
                const declaration = isDeclaredPlanningEdge(e)
                  ? `${e.criticality} · ${e.requiredPurposes.join(' + ')}`
                  : 'Case purpose unassessed'
                const label = (
                  <span className="min-w-0 text-foreground">
                    <span className="block truncate">
                      {byId.get(e.from)?.label}{' '}
                      <span className="text-muted-foreground">—{e.protocol}→</span>{' '}
                      {byId.get(e.to)?.label}
                    </span>
                    <span className="block type-small text-muted-foreground">{declaration}</span>
                    <span className="block whitespace-normal type-small text-muted-foreground">
                      {connectionOperationSummary(arch, e)}
                    </span>
                  </span>
                )
                if (st === 'migratable') {
                  return (
                    <li
                      key={edgeKey(e)}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      {label}
                      {hasSavedChoice(e) ? (
                        <span className="flex shrink-0 items-center gap-1">
                          <span
                            className={`rounded px-1.5 py-0.5 font-semibold ${creditedKeys.has(edgeKey(e)) ? 'bg-status-success/15 text-status-success' : 'bg-status-warning/15 text-status-warning'}`}
                          >
                            {creditedKeys.has(edgeKey(e)) ? '✓' : 'Saved'}{' '}
                            {isSelected(e) ? String(migratedChoice) : 'invalid choice'}
                          </span>
                          {/* 09-28 nav remediation (WP6.5): a migration decision
                              could never be taken back (the store already
                              accepted null; nothing in the UI sent it). */}
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => setEdgeDecision(edgeKey(e), null)}
                            aria-label={`Undo migration of ${byId.get(e.from)?.label ?? e.from} to ${byId.get(e.to)?.label ?? e.to}`}
                            className="h-auto rounded px-1.5 py-0.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
                          >
                            Undo
                          </Button>
                        </span>
                      ) : (
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => migrate(e)}
                          disabled={allowed <= 0}
                          className="h-auto shrink-0 rounded border border-primary/40 px-2 py-0.5 text-xs font-medium text-primary hover:bg-primary/10 disabled:opacity-40"
                        >
                          Migrate
                        </Button>
                      )}
                    </li>
                  )
                }
                const badge = NON_MIGRATABLE_BADGE[st]
                return (
                  <li key={edgeKey(e)} className="flex items-center justify-between gap-2 text-xs">
                    {label}
                    <span className="flex shrink-0 items-center gap-1">
                      {badge && (
                        <span className={`rounded px-1.5 py-0.5 font-semibold ${badge.cls}`}>
                          {badge.label}
                        </span>
                      )}
                      {hasSavedChoice(e) && (
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => setEdgeDecision(edgeKey(e), null)}
                          aria-label={`Undo migration of ${byId.get(e.from)?.label ?? e.from} to ${byId.get(e.to)?.label ?? e.to}`}
                          className="h-auto rounded px-1.5 py-0.5 text-xs text-muted-foreground"
                        >
                          Undo saved choice
                        </Button>
                      )}
                    </span>
                  </li>
                )
              })}
            </ul>
            {planning.unknownKeys.length > 0 && (
              <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                <p>Saved choices outside this case receive no credit. Keep them or remove them:</p>
                {planning.unknownKeys.map((key) => (
                  <div key={key} className="flex flex-wrap items-center gap-2">
                    <span className="break-all">{key}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setEdgeDecision(key, null)}
                      aria-label={`Remove saved choice for unknown link ${key}`}
                      className="h-auto px-1.5 py-0.5 text-xs"
                    >
                      Remove saved choice
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <p className="mt-2 text-xs text-muted-foreground">
            Endpoint operation statuses are explicit fictional scenario assumptions, not vendor
            claims. Only an available protocol path, available endpoints and every required
            operation marked available enable a choice. Conditional, planned, unknown or missing
            operations cannot earn migration credit. Migrate the eligible links (hybrid or pure). A
            strategy that departs from the jurisdiction's stated position still migrates but lowers
            your compliance score. Blocked links need their missing or unavailable endpoint
            capability resolved; monitor-only links have no PQC path assumed in this scenario. This
            does not establish an inherent protocol limitation.
          </p>
        </>
      )}
    </div>
  )
}
