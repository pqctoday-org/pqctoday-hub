// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { PROFICIENCY_SUGGEST_MAP } from '@/components/Assess/redesign/assessFlowModel'
import { PERSONA_STEP_HINTS, STEP_CONTEXT_INFO, resolveHintKey } from './personaWizardHints'

describe('persona wizard hints — certification engineer compliance step', () => {
  const hint = PERSONA_STEP_HINTS['cert-engineer'].compliance.hint

  it('does not turn every framework date into a certificate-listing deadline', () => {
    expect(hint).not.toMatch(/each deadline becomes/i)
    expect(hint).not.toMatch(/date by which a certificate must list/i)
  })

  it('separates inventory, advisory and validation milestones and names the validation stages', () => {
    expect(hint).toMatch(/inventory milestone/i)
    expect(hint).toMatch(/advisory target/i)
    expect(hint).toMatch(/validation obligation/i)
    // Algorithm validation and module certification are different stages.
    expect(hint).toMatch(/CAVP/)
    expect(hint).toMatch(/CMVP/)
  })
})

describe('persona wizard hints — credential lifetimes', () => {
  it('does not give two years as a TLS leaf lifetime for publicly trusted certificates', () => {
    for (const [persona, steps] of Object.entries(PERSONA_STEP_HINTS)) {
      const credential = steps.credential
      if (!credential) continue
      const text = `${credential.hint} ${credential.hintExpert ?? ''}`
      expect(text, persona).not.toMatch(/TLS leaf \(90d via ACME to 2yr\)/)
    }
    const ops = PERSONA_STEP_HINTS.ops.credential
    const text = `${ops.hint} ${ops.hintExpert ?? ''}`
    expect(text).toMatch(
      /publicly trusted certificates issued from 15 March 2026 are capped at 200 days/
    )
    expect(text).toMatch(/private PKI follows your own policy/)
  })
})

describe('what the help says about proficiency', () => {
  it('names the pre-selected answer only for readers with no role chosen', () => {
    const effects = Object.entries(STEP_CONTEXT_INFO).flatMap(([step, info]) =>
      info.proficiencyEffect ? [[step, info.proficiencyEffect] as const] : []
    )
    expect(effects.map(([step]) => step).sort()).toEqual(
      Object.keys(PROFICIENCY_SUGGEST_MAP).map(resolveHintKey).sort()
    )
    for (const [step, text] of effects) {
      expect(text, step).toMatch(/^When no role is chosen, beginners .*pre-selected/)
    }
  })

  it('names intermediate users on exactly the technical questions', () => {
    for (const [step, category] of Object.entries(PROFICIENCY_SUGGEST_MAP)) {
      const text = STEP_CONTEXT_INFO[resolveHintKey(step)]?.proficiencyEffect ?? ''
      expect(/intermediate users/.test(text), step).toBe(category === 'technical')
    }
  })
})
