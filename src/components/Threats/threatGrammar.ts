// SPDX-License-Identifier: AGPL-3.0-only
/**
 * How a threat is shown through the UX grammar: its severity chip (family 1), its exposure class
 * chip, its title, the `?severity=` facet and the record the one viewer opens. Pure mappers; the
 * parts themselves come from '@/components/grammar'.
 */
import { firstSentence, type ChipProps, type ViewerRecord } from '@/components/grammar'
import type { ThreatItem } from '@/data/threatsData'
import { threatCountryFacts } from '@/data/dimensionFacts'
import {
  THREAT_RECORD_TYPE_LABELS,
  getThreatRecordType,
  isImplementationAttack,
  isThreatScenario,
} from '@/data/threatRecordTypes'
import { threatTrustLine } from '@/data/threatTrustLine'
import { UNRATED_CRITICALITY } from '@/data/threatRowRules'
import { THREAT_CLASS_DEFS, getThreatClass } from './threatClassification'
import { severityFromParam, severitySlug } from './threatsUrlParams'

/** The four fixed severity words, in order (chip family 1). */
export const SEVERITY_WORDS = ['Critical', 'High', 'Medium', 'Low'] as const
export type SeverityWord = (typeof SEVERITY_WORDS)[number]

const isSeverityWord = (v: string): v is SeverityWord =>
  (SEVERITY_WORDS as readonly string[]).includes(v)

export { severityFromParam, severitySlug }

/** The severity chip of a threat. A level outside the four words (Unrated) shows as a neutral category chip. */
export function severityChipProps(criticality: string): ChipProps {
  return isSeverityWord(criticality)
    ? { family: 'severity', word: criticality }
    : { family: 'category', word: criticality || UNRATED_CRITICALITY }
}

/** The New or Updated mark of a record that came in, or changed, with the latest data update. */
export function changeChipProps(threat: Pick<ThreatItem, 'status'>): ChipProps | null {
  return threat.status ? { family: 'freshness', word: threat.status } : null
}

/** The label of an attack that needs no quantum computer; null for every other record. */
export function implementationAttackChip(threat: Pick<ThreatItem, 'recordType'>): ChipProps | null {
  return isImplementationAttack(threat)
    ? {
        family: 'category',
        word: THREAT_RECORD_TYPE_LABELS['implementation vulnerability'],
        title:
          'An attack on how the algorithm is implemented. It does not need a quantum computer.',
      }
    : null
}

/** The exposure class chip (HNDL, HNFL, or both): a neutral category pill. An implementation attack has no quantum class. */
export function classChipProps(threat: ThreatItem): ChipProps {
  return (
    implementationAttackChip(threat) ?? {
      family: 'category',
      word: THREAT_CLASS_DEFS[getThreatClass(threat)].label,
    }
  )
}

/**
 * The title shown for a threat: the `title` field when the record has one, else the first sentence
 * of its description (and the viewer says so, section 3.1 V2).
 */
export function threatTitle(threat: ThreatItem): { title: string; fromSummary: boolean } {
  const own = threat.title?.trim()
  if (own) return { title: own, fromSummary: false }
  const summary = firstSentence(threat.description || '')
  return summary
    ? { title: summary, fromSummary: true }
    : { title: threat.threatId, fromSummary: false }
}

/** The record the one viewer opens for a threat (V1 to V7; the dossier itself goes in V6). */
export function buildThreatViewerRecord(
  threat: ThreatItem,
  detail: ViewerRecord['detail'],
  sourceAndTrust?: ViewerRecord['sourceAndTrust']
): ViewerRecord {
  const { title, fromSummary } = threatTitle(threat)
  const change = changeChipProps(threat)
  return {
    tag: threat.threatId,
    typeLabel: isThreatScenario(threat) ? 'Threat' : 'Background record',
    status: severityChipProps(threat.criticality),
    chips: change ? [change] : undefined,
    title,
    titleFromSummary: fromSummary,
    summary: threat.description || undefined,
    trustNote: threatTrustLine(threat),
    nextAction: {
      hubStep: { label: 'Run the PQC Risk Assessment', href: '/assess' },
      ownToolsStep:
        'Check whether the at-risk cryptography named here appears in your asset or certificate inventory.',
    },
    facts: [
      { key: 'industry', value: threat.industry },
      ...threatCountryFacts(threat),
      { key: 'record_type', value: THREAT_RECORD_TYPE_LABELS[getThreatRecordType(threat)] },
      ...(isImplementationAttack(threat)
        ? []
        : [{ key: 'threat_class', value: THREAT_CLASS_DEFS[getThreatClass(threat)].full }]),
    ],
    detail,
    sourceAndTrust,
    href: `/threats?open=${encodeURIComponent(threat.threatId)}`,
  }
}
