// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { SIM_BALANCE, SIM_PRESETS, PAR_QUARTERS, getBalance, type DifficultyId } from './simBalance'

describe('SIM_BALANCE', () => {
  it('matches the documented baseline (snapshot of tunable balance)', () => {
    expect(SIM_BALANCE).toEqual({
      events: { dangerWhenClassical: 0.6, warning: 0.55, goodNews: 0.5, successVsInfo: 0.5 },
      crqc: { pullForwardPerQuarter: 0.15 },
      ai: { advanceChance: 0.35, delegationCostPerStepM: 1 },
      budget: { doneWeight: 1 },
      estate: { budgetMultiplier: 1.15 },
      consequences: {
        setbackQuarters: 1,
        incidentCostM: 5,
        goodNewsCreditM: 1.5,
        hndlExposureThreshold: 0.35,
      },
      decisions: { freeRetryOnWrongPick: false },
    })
  })

  it('keeps every probability in [0, 1]', () => {
    const probs = [
      SIM_BALANCE.events.dangerWhenClassical,
      SIM_BALANCE.events.warning,
      SIM_BALANCE.events.goodNews,
      SIM_BALANCE.events.successVsInfo,
      SIM_BALANCE.crqc.pullForwardPerQuarter,
      SIM_BALANCE.ai.advanceChance,
    ]
    for (const p of probs) {
      expect(p).toBeGreaterThanOrEqual(0)
      expect(p).toBeLessThanOrEqual(1)
    }
  })

  it('budget is fully activity-driven (doneWeight 1, no inert level term)', () => {
    expect(SIM_BALANCE.budget.doneWeight).toBe(1)
    expect(SIM_BALANCE.budget).not.toHaveProperty('levelWeight')
  })
})

describe('difficulty presets + scenarios (WS-14)', () => {
  const IDS: DifficultyId[] = ['easy', 'realistic', 'hard']

  it('every preset is a valid, complete SimBalance', () => {
    for (const id of IDS) {
      const b = SIM_PRESETS[id]
      const probs = [
        b.events.dangerWhenClassical,
        b.events.warning,
        b.events.goodNews,
        b.events.successVsInfo,
        b.crqc.pullForwardPerQuarter,
        b.ai.advanceChance,
      ]
      for (const p of probs) {
        expect(p, `${id}`).toBeGreaterThanOrEqual(0)
        expect(p, `${id}`).toBeLessThanOrEqual(1)
      }
      expect(b.budget.doneWeight, `${id} budget`).toBe(1)
      expect(typeof b.decisions.freeRetryOnWrongPick, `${id} decisions`).toBe('boolean')
    }
  })

  // 2026-08-02 — decision stakes moved onto the difficulty dial when GUIDED mode
  // was retired. Pinned here so the mapping can't drift silently: Easy forgives a
  // wrong Next-Move pick, the two grounded presets make it stick.
  it('decision stakes: only Easy grants a free retry on a wrong pick', () => {
    expect(SIM_PRESETS.easy.decisions.freeRetryOnWrongPick).toBe(true)
    expect(SIM_PRESETS.realistic.decisions.freeRetryOnWrongPick).toBe(false)
    expect(SIM_PRESETS.hard.decisions.freeRetryOnWrongPick).toBe(false)
  })

  it('difficulty monotonicity: easy ≤ realistic ≤ hard on danger; AI help inverts', () => {
    expect(SIM_PRESETS.easy.events.dangerWhenClassical).toBeLessThan(
      SIM_PRESETS.hard.events.dangerWhenClassical
    )
    expect(SIM_PRESETS.easy.crqc.pullForwardPerQuarter).toBeLessThan(
      SIM_PRESETS.hard.crqc.pullForwardPerQuarter
    )
    expect(SIM_PRESETS.easy.ai.advanceChance).toBeGreaterThan(SIM_PRESETS.hard.ai.advanceChance)
  })

  it('budget lever (PR4): easy secures more, hard secures less per activity', () => {
    expect(SIM_PRESETS.easy.estate.budgetMultiplier).toBeGreaterThan(
      SIM_PRESETS.realistic.estate.budgetMultiplier
    )
    expect(SIM_PRESETS.realistic.estate.budgetMultiplier).toBeGreaterThan(
      SIM_PRESETS.hard.estate.budgetMultiplier
    )
  })

  it('getBalance resolves ids and falls back to realistic', () => {
    expect(getBalance('hard')).toBe(SIM_PRESETS.hard)
    expect(getBalance('nope' as DifficultyId)).toBe(SIM_PRESETS.realistic)
    expect(SIM_BALANCE).toBe(SIM_PRESETS.realistic)
  })

  // WP4.1 — consequences make difficulty a real mechanical stake, not just a
  // probability dial on cosmetic event text.
  it('consequences scale with difficulty: Hard costs more and triggers more easily than Easy', () => {
    expect(SIM_PRESETS.hard.consequences.incidentCostM).toBeGreaterThan(
      SIM_PRESETS.easy.consequences.incidentCostM
    )
    expect(SIM_PRESETS.hard.consequences.setbackQuarters).toBeGreaterThanOrEqual(
      SIM_PRESETS.easy.consequences.setbackQuarters
    )
    // A lower threshold means a danger event has teeth at a LOWER exposure level.
    expect(SIM_PRESETS.hard.consequences.hndlExposureThreshold).toBeLessThan(
      SIM_PRESETS.easy.consequences.hndlExposureThreshold
    )
    expect(SIM_PRESETS.hard.consequences.goodNewsCreditM).toBeLessThanOrEqual(
      SIM_PRESETS.easy.consequences.goodNewsCreditM
    )
  })

  it('every consequence figure is non-negative and every threshold stays in [0, 1]', () => {
    for (const id of IDS) {
      const c = SIM_PRESETS[id].consequences
      expect(c.setbackQuarters, id).toBeGreaterThanOrEqual(0)
      expect(c.incidentCostM, id).toBeGreaterThanOrEqual(0)
      expect(c.goodNewsCreditM, id).toBeGreaterThanOrEqual(0)
      expect(c.hndlExposureThreshold, id).toBeGreaterThanOrEqual(0)
      expect(c.hndlExposureThreshold, id).toBeLessThanOrEqual(1)
      expect(SIM_PRESETS[id].ai.delegationCostPerStepM, id).toBeGreaterThanOrEqual(0)
    }
  })

  // WP4.3 — delegation cost scales with difficulty (Hard makes AI help a real
  // budget trade-off, not a free lunch).
  it('delegation cost scales with difficulty: easy ≤ realistic ≤ hard', () => {
    expect(SIM_PRESETS.easy.ai.delegationCostPerStepM).toBeLessThanOrEqual(
      SIM_PRESETS.realistic.ai.delegationCostPerStepM
    )
    expect(SIM_PRESETS.realistic.ai.delegationCostPerStepM).toBeLessThanOrEqual(
      SIM_PRESETS.hard.ai.delegationCostPerStepM
    )
  })

  // WP4.2 — par is difficulty-adjusted, not one fixed number for every preset.
  it('PAR_QUARTERS has a positive entry for every difficulty, non-decreasing with difficulty', () => {
    for (const id of IDS) expect(PAR_QUARTERS[id]).toBeGreaterThan(0)
    expect(PAR_QUARTERS.easy).toBeLessThanOrEqual(PAR_QUARTERS.realistic)
    expect(PAR_QUARTERS.realistic).toBeLessThanOrEqual(PAR_QUARTERS.hard)
  })
})
