// SPDX-License-Identifier: AGPL-3.0-only
// A place's level under the quantum filters, in words: used by the hover card, the building panel
// and both lists of places.
import { Eye, PenLine } from 'lucide-react'
import type { IndustryUseCase } from '@/data/industryLandscapeData'
import type { BuildingThreats } from './cityThreats'
import { placeLevels } from './quantumFocusLevels'
import type { QuantumFocus } from './worldCrypto'

export function QuantumLevels({
  cases,
  bt,
  focus = 'all',
}: {
  cases: readonly IndustryUseCase[]
  bt: BuildingThreats | undefined
  focus?: QuantumFocus
}) {
  const levels = placeLevels(cases, bt, focus)
  if (!levels.length) return null
  return (
    <span className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs font-normal text-fg2">
      {levels.map(({ focus: f, level, text }) => {
        const Icon = f === 'hndl' ? Eye : PenLine
        return (
          <span
            key={f}
            data-quantum-level={`${f}-${level}`}
            className={level === 'scenario' ? 'font-semibold text-foreground' : undefined}
          >
            <Icon className="mr-1 inline h-3 w-3" aria-hidden />
            {text}{' '}
          </span>
        )
      })}
    </span>
  )
}
