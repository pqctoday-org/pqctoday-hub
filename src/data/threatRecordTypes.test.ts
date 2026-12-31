// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import {
  BACKGROUND_RECORDS,
  DEFAULT_THREAT_RECORD_TYPE,
  THREAT_RECORD_TYPES,
  inThreatRecordView,
  isBackgroundView,
  isImplementationAttack,
  isThreatScenario,
} from './threatRecordTypes'
import { isAttack } from '@/components/World/cityThreats'
import {
  buildThreatViewerRecord,
  classChipProps,
  implementationAttackChip,
} from '@/components/Threats/threatGrammar'
import { threatMatchesClass } from '@/components/Threats/threatClassification'
import { threatsData, type ThreatData } from './threatsData'

const of = (recordType: ThreatData['recordType']): ThreatData => ({
  ...threatsData[0],
  recordType,
  threatClass: 'hndl',
})

describe('which records count as attack scenarios', () => {
  it('threat scenarios and implementation attacks, and no other type', () => {
    expect(THREAT_RECORD_TYPES.filter((recordType) => isThreatScenario({ recordType }))).toEqual([
      'threat scenario',
      'implementation vulnerability',
    ])
  })

  it('puts every record in exactly one of the two lists', () => {
    for (const recordType of THREAT_RECORD_TYPES) {
      const scenario = inThreatRecordView({ recordType }, DEFAULT_THREAT_RECORD_TYPE)
      expect(inThreatRecordView({ recordType }, BACKGROUND_RECORDS), recordType).toBe(!scenario)
      expect(isBackgroundView(recordType), recordType).toBe(!scenario)
    }
    expect(isBackgroundView(BACKGROUND_RECORDS)).toBe(true)
    expect(isBackgroundView(null)).toBe(false)
  })

  it('counts the same records in the City as on the Threats page', () => {
    for (const t of threatsData) expect(isAttack(t), t.threatId).toBe(isThreatScenario(t))
  })
})

describe('an implementation attack is never shown as a quantum attack', () => {
  const attack = of('implementation vulnerability')

  it('carries its own label in place of a quantum class', () => {
    expect(implementationAttackChip(attack)?.word).toBe('Implementation attack')
    expect(classChipProps(attack).word).toBe('Implementation attack')
    for (const c of ['hndl', 'hnfl', 'both'] as const)
      expect(threatMatchesClass(attack, c)).toBe(false)
    const record = buildThreatViewerRecord(attack, null)
    expect(record.typeLabel).toBe('Threat')
    expect(record.facts).toContainEqual({ key: 'record_type', value: 'Implementation attack' })
    expect(record.facts?.some((f) => f.key === 'threat_class')).toBe(false)
  })

  it('leaves the other records as they were', () => {
    const scenario = of('threat scenario')
    expect(isImplementationAttack(scenario)).toBe(false)
    expect(implementationAttackChip(scenario)).toBeNull()
    expect(threatMatchesClass(scenario, 'hndl')).toBe(true)
  })
})
