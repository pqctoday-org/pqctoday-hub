// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import type { KnowledgeCore } from '@/services/knowledge/knowledgeTypes'
import type { AssistantGroup } from './contract'
import { buildOverview, parseMonthYear } from './overviewBuilder'

const sampleCore = {
  records: [
    {
      id: 'LIB:NIST-FIPS-203',
      type: 'standard',
      kind: 'Library document',
      label: 'FIPS 203 (ML-KEM)',
      status: 'active',
      link: '/library?ref=FIPS-203',
      extract: 'Module-Lattice-Based Key-Encapsulation Mechanism Standard.',
      fields: { initial_publication_date: '2024-08-13' },
    },
    {
      id: 'LIB:NIST-FIPS-204',
      type: 'standard',
      kind: 'Library document',
      label: 'FIPS 204 (ML-DSA)',
      status: 'active',
      link: '/library?ref=FIPS-204',
      extract: 'Module-Lattice-Based Digital Signature Standard.',
      fields: { initial_publication_date: '2024-08-13' },
    },
    {
      id: 'CMP:EU-ROADMAP',
      type: 'guidance',
      kind: 'Compliance framework',
      label: 'EU PQC Roadmap',
      status: 'active',
      link: '/compliance',
      extract: 'Member states publish national PQC transition roadmaps.',
      d: { geo: ['PQC-REGION-EU'] },
      fields: { deadline: '2026-12-31', enforcement_body: 'European Commission' },
    },
    {
      id: 'CMP:EU-CRITICAL',
      type: 'guidance',
      kind: 'Compliance framework',
      label: 'EU Critical Infrastructure PQC',
      status: 'active',
      link: '/compliance',
      extract: 'High-risk systems transition to post-quantum cryptography.',
      d: { geo: ['PQC-REGION-EU'] },
      fields: { deadline: '2030', enforcement_body: 'NIS Cooperation Group' },
    },
    {
      id: 'CMP:US-CNSA',
      type: 'guidance',
      kind: 'Compliance framework',
      label: 'CNSA 2.0',
      status: 'active',
      link: '/compliance',
      extract: 'National security systems transition to PQC.',
      d: { geo: ['PQC-REGION-US'] },
      fields: { deadline: '2027', enforcement_body: 'NSA' },
    },
  ],
  links: [],
} as unknown as KnowledgeCore

const sampleGroups: AssistantGroup[] = [
  {
    name: 'Learn',
    rows: [
      {
        kind: 'Module',
        tag: 'LM-001',
        title: 'PQC 101',
        source: null,
        status: null,
        dims: null,
        extract: 'Foundations of quantum threats and post-quantum cryptography.',
        paidReferenceOnly: false,
        action: 'Go to module',
        link: '/learn/pqc-101',
        goLink: '/go/LM-001',
        group: 'Learn',
      },
      {
        kind: 'Module',
        tag: 'LM-036',
        title: 'Executive PQC Strategy',
        source: null,
        status: null,
        dims: null,
        extract: 'Build a board-ready PQC migration business case and governance plan.',
        paidReferenceOnly: false,
        action: 'Go to module',
        link: '/learn/executive-pqc',
        goLink: '/go/LM-036',
        group: 'Learn',
      },
    ],
    more: [],
  },
]

describe('overviewBuilder', () => {
  it('parses any month and year dynamically', () => {
    expect(parseMonthYear('What happened in December 2026?')).toEqual({
      ym: '2026-12',
      label: 'December 2026',
    })
    expect(parseMonthYear('NIST standards from Aug 2024')).toEqual({
      ym: '2024-08',
      label: 'August 2024',
    })
    expect(parseMonthYear('Documents published 2027-03')).toEqual({
      ym: '2027-03',
      label: 'March 2027',
    })
    expect(parseMonthYear('General PQC question')).toBeNull()
  })

  it('builds a dynamic date-cohort overview for any month/year present in active library records', () => {
    const ov = buildOverview(
      'What standards came out in August 2024?',
      'currency',
      sampleGroups,
      sampleCore
    )
    expect(ov?.kind).toBe('date-cohort')
    expect(ov?.heading).toBe('Published in August 2024')
    expect(ov?.items.map((i) => i.tag)).toEqual(['LIB:NIST-FIPS-203', 'LIB:NIST-FIPS-204'])
  })

  it('builds a geo-filtered chronological deadlines overview for regional deadline queries', () => {
    const ov = buildOverview(
      'What are the EU PQC roadmap deadlines?',
      'dates',
      sampleGroups,
      sampleCore
    )
    expect(ov?.kind).toBe('deadlines')
    expect(ov?.heading).toBe('Key EU PQC deadlines')
    expect(ov?.items.map((i) => i.tag)).toEqual(['CMP:EU-ROADMAP', 'CMP:EU-CRITICAL'])
  })

  it('does not dump unrelated frameworks into deadlines overview when a specific framework is named', () => {
    const ov = buildOverview(
      'What are the CNSA 2.0 compliance deadlines?',
      'dates',
      sampleGroups,
      sampleCore,
      ['CMP:US-CNSA']
    )
    expect(ov?.kind).toBe('intent-summary')
    expect(ov?.items.map((i) => i.tag)).not.toContain('CMP:EU-ROADMAP')
  })

  it('does not treat the English pronoun "us" as the United States geo filter', () => {
    const ov = buildOverview(
      'Can you help us plan our migration deadlines?',
      'dates',
      sampleGroups,
      sampleCore
    )
    expect(ov?.kind).toBe('deadlines')
    expect(ov?.heading).toBe('Key PQC regulatory deadlines')
    expect(ov?.items.map((i) => i.tag)).toContain('CMP:EU-ROADMAP')
  })

  it('builds an intent-summary overview from ranked group rows and excludes revision tags', () => {
    const withRev: AssistantGroup[] = [
      {
        name: 'Learn',
        rows: [
          { ...sampleGroups[0].rows[0], tag: 'CHG:4.235.0', title: 'Release 4.235.0' },
          ...sampleGroups[0].rows,
        ],
        more: [],
      },
    ]
    const ov = buildOverview(
      'Where do I start learning about PQC?',
      'learning',
      withRev,
      sampleCore
    )
    expect(ov?.kind).toBe('intent-summary')
    expect(ov?.heading).toBe('Where to start in the Hub')
    expect(ov?.items.map((i) => i.tag)).toEqual(['LM-001', 'LM-036'])
  })
})
