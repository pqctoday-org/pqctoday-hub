// SPDX-License-Identifier: AGPL-3.0-only
//
// Parameter-set views for the Industry Landscape tab:
//   - ParameterChip        — one ALGORITHM_REGISTRY key, opens the ?param= lens
//   - ParameterPairing     — the per-use-case line (today → target); nothing when empty
//   - ParameterHeader      — the lens header strip (name, family, sizes, use-case count)
//   - ParameterPicker      — the lens with no (or an unknown) key: pick one
// Empty means no source names a parameter set, so nothing is shown and nothing is guessed.

import { ArrowRight } from 'lucide-react'
import { formatBytes } from '@/lib/format'
import { FacetPill } from '@/components/grammar'
import { ALGORITHM_REGISTRY } from '../../data/algorithmProperties'
import { CLASSICAL_MECHANISM_FAMILIES } from '../../data/cryptoMechanisms'
import type { IndustryUseCase } from '../../data/industryLandscapeData'

/** The first suggestion in any picker list. */
export const FIRST_SUGGESTED_PARAMETER = 'ECDSA P-256'

/** Use cases whose classical or PQC side lists the registry key. */
export function landscapeUseCasesForParameter(
  useCases: IndustryUseCase[],
  key: string
): IndustryUseCase[] {
  return useCases.filter(
    (u) => u.classicalParameters.includes(key) || u.pqcParameters.includes(key)
  )
}

/**
 * The keys a picker offers: P-256 first, then every registry key that some use
 * case lists (registry order), each with its use-case count. A key with no use
 * case is not offered, except the first suggestion.
 */
export function parameterSuggestions(
  useCases: IndustryUseCase[]
): { key: string; count: number }[] {
  const keys = [
    FIRST_SUGGESTED_PARAMETER,
    ...Object.keys(ALGORITHM_REGISTRY).filter((k) => k !== FIRST_SUGGESTED_PARAMETER),
  ]
  return keys
    .map((key) => ({ key, count: landscapeUseCasesForParameter(useCases, key).length }))
    .filter((s) => s.count > 0 || s.key === FIRST_SUGGESTED_PARAMETER)
}

export function ParameterChip({
  id,
  count,
  active,
  onSelect,
}: {
  id: string
  count?: number
  active?: boolean
  onSelect?: (id: string) => void
}) {
  const props = ALGORITHM_REGISTRY[id]
  const title = props
    ? `${props.name} — ${props.family}${props.fipsStandard ? `, ${props.fipsStandard}` : ''}`
    : id
  return (
    <span data-parameter={id} className="inline-flex">
      <FacetPill
        label={id}
        pressed={Boolean(active)}
        onToggle={() => onSelect?.(id)}
        count={count}
        title={title}
      />
    </span>
  )
}

export function ParameterPairing({
  uc,
  onPick,
}: {
  uc: IndustryUseCase
  onPick?: (id: string) => void
}) {
  const classical = [...new Set(uc.classicalParameters)]
  const pqc = [...new Set(uc.pqcParameters)]
  if (classical.length === 0 && pqc.length === 0) return null
  return (
    <div
      className="mt-2 flex flex-wrap items-center gap-1.5"
      data-testid="parameter-pairing"
      role="group"
      aria-label="Parameter sets"
    >
      <span className="type-eyebrow text-muted-foreground">Parameter sets</span>
      {classical.map((k) => (
        <ParameterChip key={`c-${k}`} id={k} onSelect={onPick} />
      ))}
      {classical.length > 0 && pqc.length > 0 && (
        <ArrowRight size={12} className="text-muted-foreground" aria-hidden />
      )}
      {pqc.map((k) => (
        <ParameterChip key={`p-${k}`} id={k} onSelect={onPick} />
      ))}
    </div>
  )
}

const bytes = (n: number) => formatBytes(n)

/** Header strip for a known key. */
export function ParameterHeader({
  paramKey,
  useCaseCount,
  industryCount,
}: {
  paramKey: string
  useCaseCount: number
  industryCount: number
}) {
  const p = ALGORITHM_REGISTRY[paramKey]
  if (!p) return null
  const isKem = p.sharedSecretBytes !== undefined || /KEM/i.test(p.family)
  return (
    <div
      className="mb-4 rounded-2xl border border-border bg-muted/30 p-3 text-sm"
      data-testid="parameter-header"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium text-foreground">{p.name}</span>
        <span className="text-xs text-muted-foreground">
          {p.family}
          {p.fipsStandard ? ` · ${p.fipsStandard}` : ''}
          {p.securityLevel ? ` · NIST level ${p.securityLevel}` : ''}
        </span>
      </div>
      <dl className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <div>
          <dt className="inline">Public key: </dt>
          <dd className="inline text-foreground">{bytes(p.publicKeyBytes)}</dd>
        </div>
        <div>
          <dt className="inline">Private key: </dt>
          <dd className="inline text-foreground">{bytes(p.privateKeyBytes)}</dd>
        </div>
        <div>
          <dt className="inline">{isKem ? 'Ciphertext: ' : 'Signature: '}</dt>
          <dd className="inline text-foreground">{bytes(p.signatureOrCiphertextBytes)}</dd>
        </div>
      </dl>
      <p className="mt-1 text-xs text-muted-foreground" data-testid="parameter-count">
        Named in {useCaseCount} use case{useCaseCount === 1 ? '' : 's'} across {industryCount}{' '}
        {industryCount === 1 ? 'industry' : 'industries'}.
      </p>
    </div>
  )
}

/** The parameter sets of the classical mechanisms; every other key is post-quantum. */
const CLASSICAL_KEYS = new Set(CLASSICAL_MECHANISM_FAMILIES.flatMap((m) => m.registryMembers))

/** The lens with nothing (or an unknown key) picked: two groups, each in name order. */
export function ParameterPicker({
  useCases,
  onPick,
}: {
  useCases: IndustryUseCase[]
  onPick: (id: string) => void
}) {
  const suggestions = parameterSuggestions(useCases).sort((a, b) =>
    a.key.localeCompare(b.key, 'en', { numeric: true })
  )
  const groups = [
    { title: 'Classical', items: suggestions.filter((s) => CLASSICAL_KEYS.has(s.key)) },
    { title: 'Post-quantum', items: suggestions.filter((s) => !CLASSICAL_KEYS.has(s.key)) },
  ].filter((g) => g.items.length > 0)
  return (
    <div data-testid="parameter-picker">
      <p className="mb-2 text-xs text-muted-foreground">
        Pick a parameter set to see the use cases whose sources name it.
      </p>
      <div className="flex flex-col gap-3">
        {groups.map((g) => (
          <div key={g.title} role="group" aria-label={g.title}>
            <p className="type-eyebrow mb-1 text-muted-foreground">{g.title}</p>
            <div className="flex flex-wrap items-center gap-1.5">
              {g.items.map((s) => (
                <ParameterChip key={s.key} id={s.key} count={s.count} onSelect={onPick} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
