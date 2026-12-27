// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { classifyProductDomain } from '@/data/migrationAssets'
import type { KnowledgeCore } from '@/services/knowledge/knowledgeTypes'
import { validateDeepLink } from '@/services/search/deepLinkGrammar'
import {
  LIST_CAP,
  LIST_SUBJECTS,
  listSubjectOf,
  queryProductList,
} from './engine/productListReader'
import { answer, forgetAssistant } from './adapter'
import { stubKnowledgeFetch } from './testSupport'

const core = JSON.parse(
  readFileSync(join(process.cwd(), 'public/data/knowledge-core.json'), 'utf8')
) as KnowledgeCore
const coreIds = new Set(core.records.map((r) => r.id))

const LIST_QUESTIONS = [
  'Which cryptographic libraries support PQC?',
  'Which cryptographic libraries support ML-KEM?',
  'List PQC crypto libraries',
  'What libraries support ML-DSA?',
  'Which post-quantum libraries implement SLH-DSA?',
  'Which web browsers support ML-KEM?',
  'Which VPN products support PQC?',
  'Which SSH implementations support post-quantum key exchange?',
  'Which key management systems support PQC?',
]

const NOT_LIST_QUESTIONS = [
  'Which library should I choose for PQC?',
  'How do I pick a PQC library?',
  'What is liboqs?',
  'Which libraries are FIPS validated?',
  'Which cryptographic libraries are open source and support PQC?',
  'What are the risks of using PQC libraries?',
  'Compare the PQC libraries OpenSSL and BoringSSL',
  'Which hardware security modules support PQC?',
  'How many days until the CNSA 2.0 deadline?',
]

describe('product list reader', () => {
  it('serves each product kind from the same category the Migrate page files it under', () => {
    for (const s of LIST_SUBJECTS) {
      for (const c of s.categories) {
        expect(classifyProductDomain(c, ''), c).toBe(s.domain)
        expect(
          core.records.some((r) => r.type === 'product' && r.fields?.category_name === c),
          c
        ).toBe(true)
      }
    }
  })

  it('answers list questions with real products and the recorded value', () => {
    for (const q of LIST_QUESTIONS) {
      const hit = queryProductList(q, core, coreIds)
      expect(hit, q).not.toBeNull()
      expect(validateDeepLink(hit!.deepLink), hit!.deepLink).toBeNull()
      expect(hit!.moreRows.length).toBeLessThanOrEqual(LIST_CAP)
      for (const m of hit!.moreRows) {
        const rec = core.records.find((r) => r.id === m.id)!
        expect(rec.type).toBe('product')
        expect(String(rec.fields?.pqc_support ?? '')).toMatch(/^yes\b/i)
        expect(hit!.comparison.rows.map((r) => r.label)).toContain(rec.label)
      }
    }
  })

  it('lists a product for an algorithm only when its entry records that algorithm as present', () => {
    const entry = (id: string, support: string, algorithms: string[] = []) => ({
      id: `PRD:${id}`,
      type: 'product',
      label: id,
      link: `/migrate?product=${id}`,
      fields: {
        category_name: 'Cryptographic Libraries',
        pqc_support: support,
        algorithms_available: algorithms,
      },
    })
    const small = {
      ...core,
      records: [
        entry('has', 'Yes (ML-KEM, SLH-DSA)'),
        entry('denied', 'Yes (ML-KEM/FIPS 203). SLH-DSA/FIPS 205 is NOT supported', ['SLH-DSA']),
        entry('planned', 'Yes (ML-KEM; SLH-DSA planned)'),
        entry('kyber', 'Yes (Kyber-512, Round 3; not FIPS 203 ML-KEM)'),
        entry('falcon', 'Yes (Falcon-512)'),
      ],
    } as unknown as KnowledgeCore
    const names = (q: string) =>
      queryProductList(q, small, coreIds)!.comparison.rows.map((r) => r.label)
    expect(names('Which libraries support SLH-DSA?')).toEqual(['has'])
    expect(names('Which libraries support ML-KEM?')).toEqual(['denied', 'has', 'planned'])
    expect(names('Which libraries support Kyber?')).toEqual(['kyber'])
    expect(names('Which libraries support FN-DSA?')).toEqual(['falcon'])
  })

  it('leaves real products that say "not supported" out of the list', () => {
    const { value } = queryProductList('Which libraries support SLH-DSA?', core, coreIds)!
    expect(value).not.toContain('X-CUBE-PQC')
    const all = queryProductList('Which VPN products support ML-KEM?', core, coreIds)!
    expect(all.comparison.rows.map((r) => r.label).join()).not.toMatch(/Rosenpass|IVPN/)
  })

  it('states the true total and caps the list', () => {
    const hit = queryProductList('Which cryptographic libraries support PQC?', core, coreIds)!
    const yes = core.records.filter(
      (r) =>
        r.type === 'product' &&
        r.active !== false &&
        ['Cryptographic Libraries', 'Post-Quantum Cryptography Libraries'].includes(
          String(r.fields?.category_name)
        ) &&
        /^yes\b/i.test(String(r.fields?.pqc_support ?? ''))
    ).length
    expect(yes).toBeGreaterThan(LIST_CAP)
    expect(hit.value).toContain(`${yes} of the`)
    expect(hit.moreRows).toHaveLength(LIST_CAP)
    expect(hit.deepLink).toBe('/migrate?domain=foundations&support=available')
  })

  it('lists only products whose record names the algorithm asked about', () => {
    const hit = queryProductList('Which cryptographic libraries support ML-KEM?', core, coreIds)!
    for (const m of hit.moreRows) {
      const rec = core.records.find((r) => r.id === m.id)!
      const text = `${rec.fields?.pqc_support} ${(rec.fields?.algorithms_available as string[] | undefined)?.join(' ') ?? ''}`
      expect(text).toMatch(/ml-?kem|kyber|fips\s*203/i)
    }
  })

  it('leaves choosing, comparing, validating and what-is questions alone', () => {
    for (const q of NOT_LIST_QUESTIONS) {
      expect(listSubjectOf(q), q).toBeNull()
      expect(queryProductList(q, core, coreIds), q).toBeNull()
    }
  })

  it('skips retired products', () => {
    const hit = queryProductList('Which cryptographic libraries support PQC?', core, coreIds)!
    for (const m of hit.moreRows)
      expect(core.records.find((r) => r.id === m.id)!.active).not.toBe(false)
  })
})

describe('product list in the Assistant', () => {
  beforeAll(() => {
    stubKnowledgeFetch()
  })

  it('answers the library list question with a list, and keeps the choosing question as it was', async () => {
    const list = await answer('Which cryptographic libraries support PQC?')
    if (list.state !== 'direct') throw new Error(`state ${list.state}`)
    const text = JSON.stringify(list)
    expect(text).toContain('recorded with post-quantum support')
    const rows = list.groups.flatMap((g) => [...g.rows, ...g.more])
    const productLinks = rows.filter(
      (r) => r.tag.startsWith('PRD:') && /^\/migrate\?product=/.test(r.link)
    )
    expect(list.groups.find((g) => g.name === 'Data pages')!.rows[0].link).toBe(
      '/migrate?domain=foundations&support=available'
    )
    expect(productLinks.length).toBeGreaterThanOrEqual(10)
    const table = (list.state === 'direct' && list.direct.comparison?.rows) || []
    expect(table.filter((r) => r.cells[0].value === 'Yes')).toHaveLength(10)
    const choose = await answer('Which library should I choose for PQC?')
    expect(JSON.stringify(choose)).not.toMatch(/recorded with (?:PQC|post-quantum) support/)
    forgetAssistant()
  }, 120_000)
})
