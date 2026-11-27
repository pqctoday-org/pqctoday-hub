// SPDX-License-Identifier: AGPL-3.0-only
// A plain /algorithms opens the Transition Guide for everyone (owner decision 21). The role links that
// should land a role on its own tab carry `?tab=`, from the old persona landing map.
import { describe, expect, it } from 'vitest'
import {
  ALGORITHM_PERSONA_DEFAULTS,
  ALGORITHM_ROLE_TAB,
  PERSONA_REPORT_CTAS,
  getAlgorithmDefaults,
  roleLinkTo,
} from './personaConfig'
import { PERSONA_TOURS } from './personaTours'
import type { PersonaId } from './personaIds'
import { tabIdOfParam } from '@/components/Algorithms/useAlgorithmExplorer'

const ROLES = Object.keys(ALGORITHM_PERSONA_DEFAULTS) as PersonaId[]

describe('the first tab of /algorithms', () => {
  it('is the Transition Guide for every role and for a reader with no role', () => {
    for (const role of ROLES) expect(getAlgorithmDefaults(role).tab, role).toBe('transition')
    expect(getAlgorithmDefaults(null).tab).toBe('transition')
  })

  it("keeps the old landing map as the role links' tabs: researcher the detailed comparison, cert engineer validation", () => {
    expect(Object.keys(ALGORITHM_ROLE_TAB).sort()).toEqual(['cert-engineer', 'researcher'])
    expect(tabIdOfParam(ALGORITHM_ROLE_TAB.researcher ?? null)).toBe('detailed')
    expect(tabIdOfParam(ALGORITHM_ROLE_TAB['cert-engineer'] ?? null)).toBe('validation')
  })
})

describe('roleLinkTo', () => {
  it('gives a bare /algorithms the role tab, for the two roles that have one', () => {
    expect(roleLinkTo('/algorithms', 'researcher')).toBe('/algorithms?tab=detailed-comparison')
    expect(roleLinkTo('/algorithms', 'cert-engineer')).toBe('/algorithms?tab=validation')
  })

  it('leaves every other role, every other path and every link that already names its tab alone', () => {
    for (const role of ROLES.filter((r) => !(r in ALGORITHM_ROLE_TAB))) {
      expect(roleLinkTo('/algorithms', role), role).toBe('/algorithms')
    }
    expect(roleLinkTo('/algorithms', null)).toBe('/algorithms')
    expect(roleLinkTo('/library', 'researcher')).toBe('/library')
    expect(roleLinkTo('/algorithms?tab=support', 'researcher')).toBe('/algorithms?tab=support')
  })
})

describe('role links name their role tab', () => {
  const bare = (to: string) => to === '/algorithms'

  it('the Report next steps of each role', () => {
    for (const role of ROLES) {
      // eslint-disable-next-line security/detect-object-injection -- typed PersonaId
      for (const cta of PERSONA_REPORT_CTAS[role] ?? []) {
        if (bare(cta.path))
          expect(roleLinkTo(cta.path, role), `${role} ${cta.label}`).toBe(cta.path)
      }
    }
  })

  it("the steps of each role's tour", () => {
    for (const role of ROLES) {
      // eslint-disable-next-line security/detect-object-injection -- typed PersonaId
      for (const step of PERSONA_TOURS[role]?.steps ?? []) {
        if (bare(step.route)) {
          expect(roleLinkTo(step.route, role), `${role} ${step.title}`).toBe(step.route)
        }
      }
    }
  })
})
