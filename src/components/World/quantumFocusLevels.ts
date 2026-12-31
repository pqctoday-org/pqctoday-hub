// SPDX-License-Identifier: AGPL-3.0-only
// The "Decrypt later" and "Forge later" filters on two levels: places where the Threats page
// publishes an attack scenario of that kind, and places where only the cryptography in use is
// exposed to it. Both levels together are exactly the places the filter highlights.
import type { IndustryUseCase } from '@/data/industryLandscapeData'
import { matchesQuantumFocus, type QuantumFocus } from './worldCrypto'

export type QuantumAttackFocus = Extract<QuantumFocus, 'hndl' | 'hnfl'>
export const QUANTUM_ATTACK_FOCUSES: readonly QuantumAttackFocus[] = ['hndl', 'hnfl']

/** scenario: a published attack scenario of this kind; exposed: exposed services only. */
export type QuantumFocusLevel = 'scenario' | 'exposed'

/** The building ids at each level. No building is in both. */
export interface QuantumFocusSets {
  scenario: ReadonlySet<string>
  exposed: ReadonlySet<string>
}

export const isAttackFocus = (focus: QuantumFocus): focus is QuantumAttackFocus =>
  focus === 'hndl' || focus === 'hnfl'

/** A building's level under a filter; null when the filter does not highlight it, or has no levels. */
export function quantumFocusLevel(
  cases: readonly IndustryUseCase[],
  bt: { decryptLater: boolean; forgeLater: boolean } | undefined,
  focus: QuantumFocus
): QuantumFocusLevel | null {
  if (!isAttackFocus(focus) || !matchesQuantumFocus(cases, bt, focus)) return null
  return (focus === 'hndl' ? bt?.decryptLater : bt?.forgeLater) ? 'scenario' : 'exposed'
}

export const FOCUS_NAME: Record<QuantumAttackFocus, string> = {
  hndl: 'Decrypt later',
  hnfl: 'Forge later',
}

export const FOCUS_LEVEL_LABEL: Record<QuantumFocusLevel, string> = {
  scenario: 'named attack scenario',
  exposed: 'exposed, no named scenario',
}

/** How the City and its maps draw the two levels. The same words stand under all of them. */
export const FOCUS_KEY: Record<QuantumFocusLevel, string> = {
  scenario: 'strong colour and a ring = named scenario',
  exposed: 'pale, no ring = exposed only',
}

/** What one place is told: its level for the chosen filter, or for both kinds when none is chosen. */
export function placeLevels(
  cases: readonly IndustryUseCase[],
  bt: { decryptLater: boolean; forgeLater: boolean } | undefined,
  focus: QuantumFocus = 'all'
): { focus: QuantumAttackFocus; level: QuantumFocusLevel; text: string }[] {
  return QUANTUM_ATTACK_FOCUSES.filter((f) => focus === 'all' || focus === f).flatMap((f) => {
    const level = quantumFocusLevel(cases, bt, f)
    // eslint-disable-next-line security/detect-object-injection -- both keys are fixed unions
    return level ? [{ focus: f, level, text: `${FOCUS_NAME[f]}: ${FOCUS_LEVEL_LABEL[level]}` }] : []
  })
}

/** For a chip or a one-line summary: "14 with a named scenario, 8 more exposed". */
export function focusCountsShort({ scenario, exposed }: QuantumFocusSets): string {
  if (!scenario.size) return `${exposed.size} exposed`
  return `${scenario.size} with a named scenario${exposed.size ? `, ${exposed.size} more exposed` : ''}`
}

/** What a chosen filter means, in one sentence. */
export const FOCUS_MEANING: Record<QuantumAttackFocus | 'pqc', string> = {
  hndl: 'Data copied today could be read once a large quantum computer exists.',
  hnfl: 'Digital signatures could be faked once a large quantum computer exists.',
  pqc: 'Places where some products already use cryptography made to resist a quantum computer.',
}

/** The line under a chosen filter. `total` is the number of places that hold services. */
export function focusCountsInWords(
  focus: QuantumAttackFocus,
  { scenario, exposed }: QuantumFocusSets,
  total: number
): string {
  const places = (n: number) => `${n} ${n === 1 ? 'place' : 'places'}`
  const named = scenario.size
  const more = exposed.size
  const every = total > 0 && named + more === total
  const parts: string[] = []
  if (named)
    parts.push(
      `${every ? named : places(named)} ${named === 1 ? 'has' : 'have'} a named attack scenario`
    )
  if (more)
    parts.push(
      `${named ? `${more} more` : every ? more : places(more)} ${more === 1 ? 'uses' : 'use'} cryptography exposed to it`
    )
  // eslint-disable-next-line security/detect-object-injection -- the key is a fixed union
  const meaning = FOCUS_MEANING[focus]
  if (!parts.length) return `${meaning} No place here is exposed to this.`
  return `${meaning} ${every ? 'Every place here is exposed: ' : ''}${parts.join('; ')}.`
}
