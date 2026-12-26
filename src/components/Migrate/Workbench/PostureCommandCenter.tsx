// SPDX-License-Identifier: AGPL-3.0-only
//
// The plan's summary on Plan & sequence once something is planned: three counting tiles (At a
// glance) and the one-line "Next move". Both are shared parts; nothing here draws
// a panel of its own.

import { ArrowRight } from 'lucide-react'
import { REPLACE_ASSETS, DECISIONS } from '@/data/migrationAssets'
import type { StatTile } from '@/components/grammar'
import type { MigrationPosture } from './useMigrationPlan'

const TOTAL_ASSETS = REPLACE_ASSETS.length

/** The summary tiles: the plan's coverage, its HNDL review cues and its teaching waves. */
export function postureTiles(posture: MigrationPosture): StatTile[] {
  const { plannedAssets, productSelectedN, needsProductN, planningPct, hndlCount } = posture
  return [
    {
      id: 'in-plan',
      label: 'assets in your plan',
      value: `${plannedAssets.length} / ${TOTAL_ASSETS}`,
      hint: `${productSelectedN} of ${plannedAssets.length} planned assets have a catalog example selected (${planningPct}%, ${needsProductN} left to pick). Planning coverage, not readiness.`,
    },
    {
      id: 'hndl',
      label: 'HNDL review cues',
      value: String(hndlCount),
      hint: 'examples involving long-lived data',
    },
    {
      id: 'waves',
      label: 'teaching waves',
      value: String(new Set(plannedAssets.map((asset) => asset.wave)).size),
      hint: 'illustrative sequencing groups',
    },
  ]
}

/** "Next move": what to do next, in one line under the plan's heading. */
export function NextMoveLine({ posture }: { posture: MigrationPosture }) {
  const { plannedAssets, nextMove } = posture
  return (
    <p className="type-small flex flex-wrap items-center gap-x-2">
      <ArrowRight size={14} aria-hidden className="shrink-0 text-primary-legible" />
      <span>
        <strong>Next move:</strong>{' '}
        {nextMove
          ? `${nextMove.asset.label} (${DECISIONS[nextMove.asset.decision].label}) — ${
              nextMove.product ?? 'pick a product'
            }`
          : plannedAssets.length === 0
            ? 'add what you run to start your plan'
            : 'unblock your roadmap/mitigate assets'}
      </span>
      {nextMove && (
        <span className="text-muted-foreground">· Example wave {nextMove.asset.wave}</span>
      )}
    </p>
  )
}
