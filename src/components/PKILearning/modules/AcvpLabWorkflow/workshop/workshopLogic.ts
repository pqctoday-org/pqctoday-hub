// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Pure helpers behind the acvp-lab-workflow workshop steps (kept out of the
 * component files so React fast refresh stays component-only).
 */
import type { PlanItem } from '@/services/acvp/dispatch'
import { countAnswerKinds, type AnswerKindCounts } from '@/services/acvp/answerKinds'
import type { JsonObject } from '@/services/acvp/ir'

export type Prediction = 'executes' | 'partly' | 'unsupported'

export interface GroupOutcome {
  tgId: number
  execute: number
  unsupported: number
  reasons: string[]
  actual: Prediction
}

const EXTERNAL_MU_REASON =
  'PKCS#11 v3.2 has no mechanism that takes the external μ these tests supply. This HSM answers them with a vendor-defined mechanism, which is not part of the standard.'

/** Pure: per-group outcome of the prototype's execution plan, for standard PKCS#11 v3.2 calls. */
export const groupOutcomes = (items: PlanItem[]): Map<number, GroupOutcome> => {
  const out = new Map<number, GroupOutcome>()
  for (const it of items) {
    const g = out.get(it.tgId) ?? {
      tgId: it.tgId,
      execute: 0,
      unsupported: 0,
      reasons: [],
      actual: 'executes' as Prediction,
    }
    // The key is about standard PKCS#11 v3.2: a test the plan runs through a vendor-defined
    // mechanism (external μ) is not answerable that way.
    const reason =
      it.kind !== 'execute'
        ? it.reason
        : 'vendorDefined' in it.op && it.op.vendorDefined
          ? EXTERNAL_MU_REASON
          : null
    if (reason === null) g.execute++
    else {
      g.unsupported++
      if (!g.reasons.includes(reason)) g.reasons.push(reason)
    }
    out.set(it.tgId, g)
  }
  for (const g of out.values()) {
    g.actual = g.unsupported === 0 ? 'executes' : g.execute === 0 ? 'unsupported' : 'partly'
  }
  return out
}

export interface EvidenceSummary {
  evidenceClass: string
  knownFixture: string | null
  responseSha256: string | null
  engine: string
  answered: number
  unsupported: number
  error: number
  artifactSha256Note: string | null
  /** Layout edition of the file (2 = no special inputs, 3 = also labels how each answer was obtained). */
  evidenceVersion: string | null
  /** Version-3 files only: answers by input kind, as the file's summary counts them (`standard` = no special input). */
  byInputKind: Record<string, number> | null
  /** Version-3 files only: answers by mechanism kind and input kind, counted from the cases. */
  answerKinds: AnswerKindCounts | null
  /** Present when the run was compared with NIST's expected results. */
  golden: {
    matched: number
    mismatched: number
    unanswered: number
    unexpected: number
    expectedTotal: number
  } | null
}

const goldenOf = (g: unknown): EvidenceSummary['golden'] => {
  if (!g || typeof g !== 'object') return null
  const o = g as JsonObject
  return {
    matched: Number(o.matched ?? 0),
    mismatched: Number(o.mismatched ?? 0),
    unanswered: Number(o.unanswered ?? 0),
    unexpected: Number(o.unexpected ?? 0),
    expectedTotal: Number(o.expectedTotal ?? 0),
  }
}

/** Pure: pull the fields a reviewer reads first out of an evidence.json. */
export const summarizeEvidence = (doc: unknown): EvidenceSummary => {
  const e = (doc ?? {}) as JsonObject
  const prompt = (e.prompt ?? {}) as JsonObject
  const known = prompt.knownPublicFixture as JsonObject | null | undefined
  const engine = (e.engine ?? {}) as JsonObject
  const summary = (e.summary ?? {}) as JsonObject
  const reportedDigest = (e.response as JsonObject | undefined)?.sha256
  if (typeof e.evidenceClass !== 'string') {
    throw new Error('not an evidence.json from the Hub’s ACVP-format prototype (no evidenceClass)')
  }
  return {
    evidenceClass: e.evidenceClass,
    knownFixture: known
      ? `${String(known.upstreamPath)} @ ${String(known.commit).slice(0, 7)}`
      : null,
    responseSha256:
      typeof reportedDigest === 'string' && /^[a-f0-9]{64}$/i.test(reportedDigest)
        ? reportedDigest.toLowerCase()
        : null,
    engine: typeof engine.label === 'string' ? engine.label : 'unknown engine',
    answered: Number(summary.answered ?? 0),
    unsupported: Number(summary.unsupported ?? 0),
    error: Number(summary.error ?? 0),
    artifactSha256Note:
      typeof engine.artifactSha256Note === 'string' ? engine.artifactSha256Note : null,
    evidenceVersion: typeof e.evidenceVersion === 'string' ? e.evidenceVersion : null,
    byInputKind:
      summary.byInputKind && typeof summary.byInputKind === 'object'
        ? (summary.byInputKind as Record<string, number>)
        : null,
    answerKinds:
      summary.byInputKind && typeof summary.byInputKind === 'object' && Array.isArray(e.cases)
        ? countAnswerKinds(e.cases)
        : null,
    golden: goldenOf(e.goldenComparison),
  }
}
