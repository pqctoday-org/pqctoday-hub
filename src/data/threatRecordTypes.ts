// SPDX-License-Identifier: AGPL-3.0-only

/**
 * Educational record kinds used to keep unlike catalog entries distinct. Each
 * threat's kind is the `record_type` column of the threats CSV, set by an editor
 * for every row; no id table or keyword rule lives in code.
 */
export const THREAT_RECORD_TYPES = [
  'threat scenario',
  'implementation vulnerability',
  'migration constraint',
  'policy/deadline signal',
  'standards/adoption milestone',
  'quantum-capability evidence',
  'educational guidance',
] as const

export type ThreatRecordType = (typeof THREAT_RECORD_TYPES)[number]

/**
 * The type the data gives the record. The fallback exists only for test
 * fixtures and records built in code; published rows are checked by
 * `threatAccuracyGuards.test.ts`, which fails on a row without a valid type.
 */
export function getThreatRecordType(threat: { recordType?: ThreatRecordType }): ThreatRecordType {
  return threat.recordType ?? 'threat scenario'
}

export const DEFAULT_THREAT_RECORD_TYPE: ThreatRecordType = 'threat scenario'

export function parseThreatRecordType(value: string | null): ThreatRecordType | null {
  return THREAT_RECORD_TYPES.includes(value as ThreatRecordType)
    ? (value as ThreatRecordType)
    : null
}

/**
 * The record types that describe an attack: what the Threats page lists and counts as threat
 * scenarios. An implementation attack works against today's software, not through a quantum
 * computer, so it always carries its own label.
 */
const SCENARIO_TYPES: ReadonlySet<ThreatRecordType> = new Set([
  'threat scenario',
  'implementation vulnerability',
])

/** Every published record that is not an attack scenario: policy, guidance, milestones and the like. */
export const BACKGROUND_RECORDS = 'background'
export const BACKGROUND_RECORDS_LABEL = 'Background records (policy, guidance, milestones)'

/** What the quantum list shows: one kind of record, or all the background records together. */
export type ThreatRecordView = ThreatRecordType | typeof BACKGROUND_RECORDS

/** Whether the record is an attack scenario, the only kind the Threats page lists and counts as a threat. */
export function isThreatScenario(threat: { recordType?: ThreatRecordType }): boolean {
  return SCENARIO_TYPES.has(getThreatRecordType(threat))
}

/** An attack on how the cryptography is implemented, not a quantum attack: shown with its own label. */
export function isImplementationAttack(threat: { recordType?: ThreatRecordType }): boolean {
  return getThreatRecordType(threat) === 'implementation vulnerability'
}

/** Whether a list view holds background records rather than attack scenarios. */
export function isBackgroundView(view: ThreatRecordView | null): boolean {
  return view === BACKGROUND_RECORDS || (view !== null && !SCENARIO_TYPES.has(view))
}

/** Whether a record belongs in a view (`null`: scenarios and background records together). */
export function inThreatRecordView(
  threat: { recordType?: ThreatRecordType },
  view: ThreatRecordView | null
): boolean {
  if (view === null) return true
  if (view === BACKGROUND_RECORDS) return !isThreatScenario(threat)
  if (view === DEFAULT_THREAT_RECORD_TYPE) return isThreatScenario(threat)
  return getThreatRecordType(threat) === view
}

/**
 * Resolve `?type=` for `/threats`:
 * - `'background'` -> every record that is not an attack scenario
 * - `'all'` (links shared before the two were separated) -> `null` (both together)
 * - valid `ThreatRecordType` -> that `ThreatRecordType`
 * - absent / unknown -> `DEFAULT_THREAT_RECORD_TYPE` (`'threat scenario'`): every
 *   attack scenario, implementation attacks included
 */
export function resolveThreatRecordTypeParam(value: string | null): ThreatRecordView | null {
  const v = value?.trim().toLowerCase()
  if (v === 'all') return null
  if (v === BACKGROUND_RECORDS) return BACKGROUND_RECORDS
  return parseThreatRecordType(value) ?? DEFAULT_THREAT_RECORD_TYPE
}

export const THREAT_RECORD_TYPE_LABELS: Record<ThreatRecordType, string> = {
  'threat scenario': 'Threat scenario',
  'implementation vulnerability': 'Implementation attack',
  'migration constraint': 'Migration constraint',
  'policy/deadline signal': 'Policy / deadline signal',
  'standards/adoption milestone': 'Standards / adoption milestone',
  'quantum-capability evidence': 'Quantum-capability evidence',
  'educational guidance': 'Educational guidance',
}
