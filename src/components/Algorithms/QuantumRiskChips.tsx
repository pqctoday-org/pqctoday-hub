// SPDX-License-Identifier: AGPL-3.0-only
// What a quantum computer would do to a use case, as chips: the same reading of the record the
// World uses, so a use case never says one thing here and another in the City.
import { TagChip } from '@/components/grammar'
import type { IndustryUseCase } from '../../data/industryLandscapeData'
import {
  classifyUseCaseCrypto,
  useCaseHasDecryptLaterRisk as hasDecryptLaterRisk,
  useCaseHasForgeLaterRisk as hasForgeLaterRisk,
} from '../../data/quantumExposure'

type QuantumRiskChip = { id: string; label: string; tone: 'high' | 'medium' | 'ok' }

function quantumRiskChips(uc: IndustryUseCase): QuantumRiskChip[] {
  const chips: QuantumRiskChip[] = []
  if (hasDecryptLaterRisk(uc))
    chips.push({ id: 'decrypt-later', label: 'Decrypt later', tone: 'high' })
  if (hasForgeLaterRisk(uc)) chips.push({ id: 'forge-later', label: 'Forge later', tone: 'medium' })
  if (uc.migrationStatus === 'production')
    chips.push({
      id: 'post-quantum',
      // Key exchange moved, signatures on the record still classical: say which part is done.
      label:
        classifyUseCaseCrypto(uc) === 'production-hybrid-kem'
          ? 'Partly post-quantum: key exchange only'
          : 'Already post-quantum',
      tone: 'ok',
    })
  return chips
}

export function QuantumRiskChips({ uc }: { uc: IndustryUseCase }) {
  const chips = quantumRiskChips(uc)
  if (chips.length === 0) return null
  return (
    <div
      role="group"
      aria-label="Quantum risk"
      className="mt-2 flex flex-wrap items-center gap-1.5"
      data-testid="row-quantum-risk"
    >
      {chips.map((c) => (
        <TagChip key={c.id} tone={c.tone}>
          {c.label}
        </TagChip>
      ))}
    </div>
  )
}

export function QuantumRiskLegend() {
  return (
    <p className="mb-3 text-xs text-muted-foreground" data-testid="quantum-risk-legend">
      <span className="font-semibold text-foreground">Decrypt later:</span> data recorded today,
      with keys exchanged by classical public-key cryptography, could be read once a large enough
      quantum computer exists. <span className="font-semibold text-foreground">Forge later:</span>{' '}
      classical signatures still trusted then could be faked.{' '}
      <span className="font-semibold text-foreground">Already post-quantum:</span> in production in
      some systems. <span className="font-semibold text-foreground">Partly post-quantum:</span> only
      key exchange has moved; signatures are still classical.
    </p>
  )
}
