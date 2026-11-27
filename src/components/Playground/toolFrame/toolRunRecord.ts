// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The run record of a Playground tool (UX grammar v2.1, T12 and acceptance P6): one run manifest,
 * the same shape the entropy tools and the TLS simulator already save to "my evidence". A tool
 * that builds its own manifest registers it with the frame; every other tool gets this one,
 * built from what the frame saw: the operations the tool reported, the PKCS#11 calls its engine
 * made, and the address (algorithm, step, tab) the page was at.
 */
import {
  buildRunManifest,
  siteBuildInfo,
  type ExecutionMode,
  type RunCase,
  type RunManifest,
} from '@/services/runManifest'
import { NON_CERTIFICATION_NOTICE, type ToolEvidenceClass } from '@/data/evidenceClassification'
import { evidenceForTool } from '@/components/Playground/toolEvidence'
import type { HowItRunsWord } from './toolMeta'
import type { ToolSessionState } from './toolSession'

/** How a tool ran, in the manifest's own terms. */
const EXECUTION_MODE: Record<HowItRunsWord, ExecutionMode> = {
  'Real cryptography': 'in-browser-implementation',
  'Protocol model': 'in-browser-implementation',
  Calculator: 'spec-visualiser',
  Simulation: 'simulation',
  'Sandbox only': 'docker',
}

const EVIDENCE_CLASS: Record<HowItRunsWord, ToolEvidenceClass> = {
  'Real cryptography': 'real-crypto',
  'Protocol model': 'protocol-model',
  Calculator: 'calculator',
  Simulation: 'synthetic-simulation',
  'Sandbox only': 'real-crypto',
}

export interface ToolRunRecordInput {
  toolId: string
  title: string
  version?: string
  howItRuns: HowItRunsWord
  state: Pick<ToolSessionState, 'hsm' | 'operations'>
  /** The state the address holds: alg, step, tab, panel. */
  urlState: Record<string, string>
  startedAt: Date
  finishedAt?: Date
}

/** The PKCS#11 calls of every engine session, grouped by function. */
export function pkcs11CallCases(hsm: ToolSessionState['hsm']): RunCase[] {
  const byFn = new Map<string, { count: number; failed: number }>()
  for (const snap of hsm.values()) {
    for (const e of snap.log) {
      if (e.isStepHeader) continue
      const row = byFn.get(e.fn) ?? { count: 0, failed: 0 }
      row.count += 1
      if (!e.ok) row.failed += 1
      byFn.set(e.fn, row)
    }
  }
  return [...byFn.entries()].map(([fn, r]) => ({
    id: `PKCS#11 ${fn}`,
    actual: r.failed > 0 ? `${r.count} calls, ${r.failed} failed` : `${r.count} calls`,
    pass: r.failed === 0,
  }))
}

export function buildToolRunManifest(input: ToolRunRecordInput): RunManifest {
  const profile = evidenceForTool(input.toolId)
  const site = siteBuildInfo()
  const operations: RunCase[] = input.state.operations.map((o) => ({
    id: o.label,
    actual: o.status === 'ok' ? 'done' : o.status === 'fail' ? 'failed' : 'running',
    pass: o.status === 'ok',
  }))
  const limitations = [profile?.summary, NON_CERTIFICATION_NOTICE].filter(
    (t): t is string => typeof t === 'string' && t.length > 0
  )
  const finished = input.finishedAt ?? new Date()
  return buildRunManifest({
    tool: {
      id: input.toolId,
      title: input.title,
      version: input.version ?? site.appVersion,
    },
    executionMode: EXECUTION_MODE[input.howItRuns],
    evidenceClass: profile?.primary ?? EVIDENCE_CLASS[input.howItRuns],
    inputs: { ...input.urlState },
    cases: [...operations, ...pkcs11CallCases(input.state.hsm)],
    limitations,
    startedAt: input.startedAt.toISOString(),
    finishedAt: finished.toISOString(),
  })
}
