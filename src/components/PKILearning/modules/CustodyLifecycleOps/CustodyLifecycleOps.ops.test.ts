// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Behaviour checks for the recovery planner, ceremony script and decommission orders.
 */
import { describe, it, expect } from 'vitest'
import {
  evaluateW10Plan,
  W10_MECHANISM_LABELS,
  W12_SCRIPT_STEPS,
  W17_CASES,
  type RecoveryMechanismId,
  type W10PlanConfig,
} from './data/lifecycleOpsData'

const plan = (mechanism: RecoveryMechanismId): W10PlanConfig => ({
  holder: 'family-office',
  mechanism,
  delayWindow: '7-days',
  independentGuardianChannels: true,
  rehearsedSchedule: true,
  heirPath: 'sealed-quorum-or-timelock',
})

const outcome = (cfg: W10PlanConfig, id: string) =>
  evaluateW10Plan(cfg).outcomes.find((o) => o.eventId === id)!

describe('W10 recovery planner', () => {
  it.each(['slip39-shares', 'hsm-quorum-backup', 'vendor-recovery-kit'] as const)(
    'gives %s no delay or veto',
    (mechanism) => {
      const coerced = outcome(plan(mechanism), 'coerced-recovery')
      expect(coerced.status).toBe('partial')
      expect(coerced.detail).toContain('no delay or veto')
      expect(outcome(plan(mechanism), 'lost-quorum').detail).toContain('no waiting period')
      expect(evaluateW10Plan(plan(mechanism)).singlePointsOfFailure.join(' ')).toContain(
        'no built-in delay or veto'
      )
    }
  )

  it.each(['smart-account-guardians', 'miniscript-timelock'] as const)(
    'counts the delay for %s',
    (mechanism) => {
      expect(outcome(plan(mechanism), 'coerced-recovery').status).toBe('handled')
      expect(outcome(plan(mechanism), 'lost-quorum').detail).toContain('7-day delay ends')
    }
  )

  it('shows button labels, not internal ids', () => {
    for (const mechanism of Object.keys(W10_MECHANISM_LABELS) as RecoveryMechanismId[]) {
      for (const o of evaluateW10Plan(plan(mechanism)).outcomes) {
        expect(o.detail).not.toContain(mechanism)
        expect(o.detail).not.toContain('7-days')
      }
    }
  })
})

describe('W12 and W17 sample answers', () => {
  it('does not attribute the second-device check to a cited document', () => {
    expect(W12_SCRIPT_STEPS.find((s) => s.id === 'cer-6')!.claimId).toBeUndefined()
  })

  it('keeps the replacement HSM and its backups when keys were migrated', () => {
    const step = W17_CASES[1].steps.find((s) => s.id === 'hsm-2')!
    expect(step.label).toContain('every retired clone')
    expect(step.label).toContain('keep those')
    expect(step.label).not.toContain('same security domain')
  })

  it('revokes the departed approver’s access before the reshare', () => {
    const steps = W17_CASES[2].steps
    expect(steps.map((s) => s.correctOrder)).toEqual([1, 2, 3, 4])
    expect(steps[0].label).toContain('Revoke departed approver')
    expect(steps[1].label).toContain('reshare')
  })
})
