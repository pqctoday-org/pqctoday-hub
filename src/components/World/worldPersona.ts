// SPDX-License-Identifier: AGPL-3.0-only
// Wave 2 Role Personalization for World: derives priority buildings for each Hub persona from
// its real curriculum essentials (learningPersonas.ts) and generates a concise role-specific
// decision prompt grounded in each building's actual services, threats, and blast radius.
import type { IndustryUseCase } from '@/data/industryLandscapeData'
import { PERSONAS, type PersonaId } from '@/data/learningPersonas'
import type { CityBuilding } from './cityBuildings'

/** Buildings that match a persona's essentials track (plus shared trust infrastructure). */
export function personaBuildingIds(
  persona: PersonaId,
  buildings: readonly CityBuilding[],
  casesOf: (b: CityBuilding) => IndustryUseCase[]
): Set<string> {
  const essentials = new Set(PERSONAS[persona].essentials)
  const recommended = new Set(PERSONAS[persona].recommendedPath)
  const matched = new Set<string>()

  for (const b of buildings) {
    if (b.id === 'pqc-today') continue
    const cases = casesOf(b)
    if (cases.some((u) => u.learnModuleId && essentials.has(u.learnModuleId))) {
      matched.add(b.id)
    }
  }

  // Fallback to recommendedPath if a persona's essentials are mostly foundational/cross-cutting.
  if (matched.size < 4) {
    for (const b of buildings) {
      if (b.id === 'pqc-today') continue
      const cases = casesOf(b)
      if (cases.some((u) => u.learnModuleId && recommended.has(u.learnModuleId))) {
        matched.add(b.id)
      }
    }
  }

  // Shared trust infrastructure is always relevant across technical & governance roles.
  for (const b of buildings) {
    if (b.group === 'shared' && b.id !== 'pqc-today') matched.add(b.id)
  }

  return matched
}

export interface RoleDecisionPrompt {
  roleLabel: string
  decision: string
}

/** Concise role-specific decision prompt for BuildingPanel Level 1. */
export function roleDecisionForBuilding(
  persona: PersonaId | null | undefined,
  buildingName: string,
  cases: readonly IndustryUseCase[],
  threats: { decryptLater: boolean; forgeLater: boolean } | undefined,
  inboundCount: number,
  brokenCount: number
): RoleDecisionPrompt | null {
  if (!persona || cases.length === 0) return null
  const roleLabel = PERSONAS[persona].label
  const protocols = [...new Set(cases.flatMap((u) => u.protocolsCurrent))].slice(0, 2).join(', ')
  const pqc = [...new Set(cases.flatMap((u) => u.pqcMechanisms))].slice(0, 2).join(', ')

  switch (persona) {
    case 'executive':
      return {
        roleLabel,
        decision: threats?.decryptLater
          ? `Fund an inventory of long-lived ${buildingName.toLowerCase()} records exposed to Decrypt Later and require PQC roadmap dates from key vendors.`
          : `Confirm budget, executive ownership, and vendor migration milestones for these ${brokenCount} exposed service${brokenCount === 1 ? '' : 's'}.`,
      }
    case 'grc':
      return {
        roleLabel,
        decision: `Map regulatory deadlines and retention periods for ${buildingName.toLowerCase()} records, and document vendor PQC attestations for audit readiness.`,
      }
    case 'architect':
      return {
        roleLabel,
        decision:
          inboundCount >= 3
            ? `Treat ${buildingName} as a shared dependency (${inboundCount} downstream sectors) and design hybrid ${pqc || 'PQC'} transitions before dependent estates cut over.`
            : `Design crypto-agile transitions${protocols ? ` for ${protocols}` : ''} to ${pqc || 'standardized PQC'} while accounting for larger keys and signatures.`,
      }
    case 'developer':
      return {
        roleLabel,
        decision: `Verify which libraries and APIs implement ${protocols || 'these services'} in your codebase, and test ${pqc || 'ML-KEM / ML-DSA'} negotiation in staging.`,
      }
    case 'ops':
      return {
        roleLabel,
        decision: `Check HSM, certificate-rotation, and firmware readiness${protocols ? ` across ${protocols}` : ''} so PQC cutovers do not break production renewals.`,
      }
    case 'cert-engineer':
      return {
        roleLabel,
        decision: `Verify FIPS 140-3 / ACVP validation status for ${pqc || 'target PQC algorithms'} in vendor modules before approving production deployment.`,
      }
    case 'researcher':
      return {
        roleLabel,
        decision: `Review the underlying standards, parameter sets, and threat records for ${buildingName} to assess residual cryptanalytic and implementation risk.`,
      }
    case 'curious':
      return {
        roleLabel,
        decision: `Start with a picture story or service below to see what breaks in everyday ${buildingName.toLowerCase()} use — and how post-quantum math stops it.`,
      }
  }
}
