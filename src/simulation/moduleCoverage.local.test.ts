// SPDX-License-Identifier: AGPL-3.0-only
/**
 * 09-28 content integration (WP-A.3) — every Learn module has a place in the
 * Simulation, or an explicit reason not to.
 *
 * The trees are generated from a hand-written framework (scripts/
 * the sim-tree generator), and the only guards checked that referenced modules
 * EXIST — never that new modules were placed. Nine modules shipped after the
 * July generation and seven never reached the sim. This test makes a new
 * module fail until someone decides: a tree step, a sector-track step, a tip
 * card's "Learn more", or an entry below with its reason.
 */
import { describe, expect, it } from 'vitest'
import { MANIFESTS } from '@/components/PKILearning/manifest/registry'
import { SIM_TREES, flattenTree } from '@/simulation'
import { SECTOR_STEPS } from './sectorTrack'
import { CONCEPT_LEARN_MODULE } from '@/components/Simulation/autorun/conceptPeekLinks'

/** Modules deliberately NOT placed in the sim, each with its reason. */
const NOT_IN_SIM: Record<string, string> = {
  // Seat-scoped orientation modules: the Resources tab lists each one only for
  // its own seat (simRelevance PERSONA_MODULE). Not a framework activity.
  'arch-quantum-impact': 'seat-scoped orientation, Resources only (simRelevance)',
  'dev-quantum-impact': 'seat-scoped orientation, Resources only (simRelevance)',
  'ops-quantum-impact': 'seat-scoped orientation, Resources only (simRelevance)',
  'research-quantum-impact': 'seat-scoped orientation, Resources only (simRelevance)',
  // Curious role guide (2026-10-01): how to talk about PQC at work, not a
  // framework activity, and Curious has no sim seat.
  'talking-about-pqc': 'role guide for non-technical roles, not a framework activity',
  'automotive-pqc': 'the sim has no automotive sector (simRelevance: never relevant)',
  qkd: 'quantum key distribution is not a PQC migration activity (separate QKD/QRNG category)',
  quiz: 'the question bank itself — the sim uses it through the per-step comprehension check',
  'aerospace-pqc':
    'the sim has no aerospace sector — the government track uses government-defense-pqc (09-28)',
  'trust-services-pqc': 'Resources list only — user decision 2026-09-28 (content plan Q2)',
  // Industries modules added after the sim trees were generated (2026-10-29/30): each
  // is listed in the Phase 5 Resources list (phaseResourceMap) and has no tree or
  // sector step.
  'media-drm-pqc':
    'Phase 5 Resources list only (phaseResourceMap); the sim has no media or entertainment sector to place a content-protection module in',
  'software-supply-chain-pqc':
    'Phase 5 Resources list only (phaseResourceMap); the sim estate models code-signing keys but no software build or release pipeline, and the Phase 5 code-signing step already carries the related code-signing module',
  // Modules added in 4.217.0. Each is in the per-phase Resources list
  // (phaseResourceMap LEARN_PHASES); energy-utilities-pqc is placed in the energy
  // sector track instead (sectorTrack.ts).
  'cert-quantum-impact':
    'seat-scoped orientation for the certification engineer, who has no framework seat in the sim (personaDebrief); Phase 0 and 7 Resources list (phaseResourceMap)',
  'cloud-pqc':
    'Phase 5 and 6 Resources list (phaseResourceMap); no generated tree step or sector step carries it',
  'pqc-implementation-security':
    'Phase 5 and 6 Resources list (phaseResourceMap); no generated tree step or sector step carries it',
  // Module A1 (LM-083): placed in Phase 5 Resources list (phaseResourceMap);
  // no generated tree step or sector step carries it yet.
  'custody-threats-controls':
    'Phase 5 Resources list (phaseResourceMap); no generated tree step or sector step carries it',
  'custody-lifecycle-ops':
    'Phase 5 Resources list (phaseResourceMap); no generated tree step or sector step carries it',
  'custody-pqc-migration':
    'Phase 5 Resources list (phaseResourceMap); no generated tree step or sector step carries it',
  'custody-governance':
    'Phase 5 Resources list (phaseResourceMap); no generated tree step or sector step carries it',
  'ai-crypto-attacks':
    'Foundations, Phase 0, and Phase 2 Resources list (phaseResourceMap); no generated tree step or sector step carries it',
  // Module added in 4.221.0: in the Foundations Resources list (phaseResourceMap).
  'pqc-algorithms':
    'Foundations Resources list (phaseResourceMap); no generated tree step or sector step carries it',
  // Module added in 4.240.0: in the Foundations Resources list (phaseResourceMap), next to
  // crypto-dev-apis.
  'web-crypto-pqc':
    'Foundations Resources list (phaseResourceMap); no generated tree step or sector step carries it',
  // Scheduled by simulation-content-integration-plan-09282026.md. Each entry is
  // deleted by the work package that places it — the stale-entry check below
  // fails until it is, so none of these can outlive the branch.
}

function placedModuleIds(): Set<string> {
  const ids = new Set<string>()
  for (const tree of Object.values(SIM_TREES)) {
    if (!tree) continue
    for (const s of flattenTree(tree)) if (s.moduleId) ids.add(s.moduleId)
  }
  for (const byPhase of Object.values(SECTOR_STEPS)) {
    for (const steps of Object.values(byPhase ?? {}))
      for (const s of steps ?? []) ids.add(s.moduleId)
  }
  for (const id of Object.values(CONCEPT_LEARN_MODULE)) ids.add(id)
  return ids
}

describe('every Learn module is placed in the Simulation (or excluded with a reason)', () => {
  const placed = placedModuleIds()

  it('no module is silently missing', () => {
    const missing = MANIFESTS.map((m) => m.id).filter(
      (id) => !placed.has(id) && !(id in NOT_IN_SIM)
    )
    expect(missing).toEqual([])
  })

  it('the exclusion list has no stale entries (removed or since-placed modules)', () => {
    const known = new Set(MANIFESTS.map((m) => m.id))
    const stale = Object.keys(NOT_IN_SIM).filter((id) => !known.has(id) || placed.has(id))
    expect(stale).toEqual([])
  })
})
