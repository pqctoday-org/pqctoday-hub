// SPDX-License-Identifier: AGPL-3.0-only
import {
  CRQC_ESTIMATE_KIND_LABELS,
  CRQC_ESTIMATES,
  formatEstimateYears,
} from '@/components/PKILearning/modules/QuantumThreats/data/quantumConstants'
import {
  HARDWARE_LABELS,
  RSA2048_ESTIMATES,
  RSA_STUDIES,
} from '@/components/PKILearning/modules/QuantumThreats/data/rsa2048ResourceEstimates'
import { OPEN_CLAIMS } from '@/data/openClaimsData'
import type { HubQuantumData } from './engine/hubAnswers'

/**
 * What the Assistant reads about quantum computers: the same data the Threats page and the Quantum Threats lesson show,
 * so the page and the answer cannot differ.
 */
export function hubQuantumData(): HubQuantumData {
  const studies = new Map(RSA_STUDIES.map((s) => [s.id, s]))
  return {
    target: 'RSA-2048',
    estimates: RSA2048_ESTIMATES.flatMap((e) => {
      const s = studies.get(e.studyId)
      return s
        ? [
            {
              study: s.label,
              year: s.year,
              physicalQubits: e.physicalQubits,
              runtime: e.runtimeText,
              hardware: HARDWARE_LABELS[e.hardware],
            },
          ]
        : []
    }),
    dated: CRQC_ESTIMATES.map((e) => ({
      source: e.source,
      kind: e.kind,
      kindLabel: CRQC_ESTIMATE_KIND_LABELS[e.kind],
      notes: e.notes,
      years: formatEstimateYears(e),
      ...(e.survey ? { survey: e.survey } : {}),
    })),
    claims: OPEN_CLAIMS,
  }
}
