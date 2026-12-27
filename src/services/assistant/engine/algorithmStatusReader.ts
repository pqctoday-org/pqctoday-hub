// SPDX-License-Identifier: AGPL-3.0-only
/**
 * "Is <algorithm> quantum-safe?" for an algorithm the Hub records as classical: the answer is the record's own
 * status line. It composes nothing, and says nothing about a record that does not state its quantum status.
 */
import type { KnowledgeCore } from '@/services/knowledge/knowledgeTypes'

const ASKS =
  /^\s*(?:is|are)\s+(.{2,40}?)\s+(?:still\s+)?(?:quantum[- ]?(?:safe|resistant|secure|vulnerable)|post[- ]quantum|safe (?:from|against) (?:a )?quantum(?: computers?| attacks?)?|vulnerable to (?:a )?quantum(?: computers?| attacks?)?)\s*\??\s*$/i
const STATES = /\bshor\b|vulnerable to quantum|quantum[- ]vulnerable/i

const plain = (t: string) => t.toLowerCase().replace(/[^a-z0-9]/g, '')

export interface AlgorithmStatusHit {
  id: string
  field: 'quantum_status'
  value: string
  deepLink: string
  rowTitle: string
  rowExtract: string
}

export function queryAlgorithmStatus(
  question: string,
  core: KnowledgeCore
): AlgorithmStatusHit | null {
  const named = ASKS.exec(question)?.[1]
  if (!named) return null
  const record = core.records.find(
    (r) => r.family === 'algorithm' && plain(r.label) === plain(named)
  )
  const extract = record?.extract ?? ''
  if (!record?.link || record.fields?.cryptographic_family !== 'Classical' || !STATES.test(extract))
    return null
  return {
    id: record.id,
    field: 'quantum_status',
    value: `${record.label}: ${extract}`,
    deepLink: record.link,
    rowTitle: record.label,
    rowExtract: extract,
  }
}
