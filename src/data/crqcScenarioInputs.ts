// SPDX-License-Identifier: AGPL-3.0-only
import { CNSA_2_0_BY_CLASS, EO_14412, NIST_DEPRECATION } from '@/data/regulatoryTimelines'

/** One dated overlay. A date applies to a system only if the system is in its `scope`. */
export interface ComplianceDeadline {
  framework: string
  year: number
  /** true for guidance and proposals, which are not a requirement on their own */
  advisory: boolean
  /** who and what the date covers */
  scope: string
  /** document and version the date comes from */
  source: string
}

const NSS_SCOPE =
  'National Security Systems only; NSA states it mandates nothing outside NSS. Whether a system is an NSS is an input to settle first.'
const CNSA_SOURCE =
  'NSA CNSA 2.0 FAQ, version 2.2 (October 2026), citing CNSSP 15; equipment phase-out allows an exception and the algorithm mandate reads \u201cunless otherwise noted\u201d'
const EO_SOURCE = 'Executive Order 14412 (22 June 2026) Sec. 4; OMB M-26-15 (24 June 2026)'

export const COMPLIANCE_DEADLINES: ComplianceDeadline[] = [
  ...CNSA_2_0_BY_CLASS.map((c) => ({
    framework: `CNSA 2.0 \u2014 ${c.class}`,
    year: c.year,
    advisory: false,
    scope: NSS_SCOPE,
    source: CNSA_SOURCE,
  })),
  ...(EO_14412.keyEstablishment === undefined
    ? []
    : [
        {
          framework:
            'EO 14412 \u2014 federal civilian High Value Assets and high-impact systems: PQC key establishment',
          year: EO_14412.keyEstablishment,
          advisory: false,
          scope:
            'Federal agencies, excluding National Security Systems; the order does not apply this date to contractors or other organisations.',
          source: EO_SOURCE,
        },
      ]),
  {
    framework: 'EO 14412 \u2014 same federal civilian systems: PQC digital signatures',
    year: EO_14412.digitalSignatures,
    advisory: false,
    scope: 'Federal agencies, excluding National Security Systems.',
    source: EO_SOURCE,
  },
  {
    // EO 14412 Sec. 6(c): the FAR Council is directed to publish a proposed rule (due 19 December
    // 2026) that would require covered contractors to comply with NIST FIPS by 31 December 2030.
    framework: 'EO 14412 \u2014 proposed FAR rule: covered contractors comply with NIST FIPS',
    year: 2030,
    advisory: true,
    scope:
      'Draft proposed transition for covered federal contractors; the order does not define the term, and nothing binds a contractor until a rule is final and in a contract.',
    source: 'Executive Order 14412 Sec. 6(c)',
  },
  {
    framework: 'NIST \u2014 quantum-vulnerable public-key algorithms deprecated after this year',
    year: NIST_DEPRECATION.deprecateClassical,
    advisory: false,
    scope:
      'Status under NIST standards and guidelines; deprecated algorithms may still be used while migrating, and the earlier EO 14412 dates constrain federal high-value and high-impact systems.',
    source: 'NIST IR 8547 (final, October 2026)',
  },
  {
    framework: 'NIST \u2014 quantum-vulnerable public-key algorithms disallowed after this year',
    year: NIST_DEPRECATION.disallowClassical,
    advisory: false,
    scope: 'Status under NIST standards and guidelines; not a global sunset of RSA and ECC.',
    source: 'NIST IR 8547 (final, October 2026)',
  },
  {
    framework: 'EU \u2014 high-risk use cases transitioned to PQC (coordinated roadmap)',
    year: 2030,
    advisory: true,
    scope:
      'Guidance for Member States\u2019 national programmes; it is a recommended milestone, not a regulation that binds an organisation directly.',
    source:
      'NIS Cooperation Group Coordinated Implementation Roadmap, Part 1, version 1.1 (11 June 2025)',
  },
]

export const CRQC_YEAR_FIELD = {
  label: 'CRQC planning year (scenario)',
  min: 2028,
  max: 2045,
}

export function validCrqcYear(value: string | number | undefined): number | undefined {
  const year = Number(value)
  return Number.isInteger(year) && year >= CRQC_YEAR_FIELD.min && year <= CRQC_YEAR_FIELD.max
    ? year
    : undefined
}

export function knownExcludedDeadlines(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return COMPLIANCE_DEADLINES.map((date) => date.framework).filter((id) => value.includes(id))
}

export function readExcludedDeadlines(serialized: string | undefined): string[] {
  if (serialized === undefined) return []
  try {
    return knownExcludedDeadlines(JSON.parse(serialized))
  } catch {
    return []
  }
}
