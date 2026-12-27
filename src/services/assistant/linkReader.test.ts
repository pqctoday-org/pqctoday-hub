// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import type { KnowledgeCore } from '@/services/knowledge/knowledgeTypes'
import { queryLinks, type NamedPart } from './engine/linkReader'

const core = JSON.parse(
  readFileSync(join(process.cwd(), 'public/data/knowledge-core.json'), 'utf8')
) as KnowledgeCore
const byId = new Map(core.records.map((r) => [r.id, r]))
const none = { industries: [], places: [] }
const name = (text: string, ...ids: string[]): NamedPart => ({ text, ids })
const KEM = name('ml-kem', 'ALG:ML-KEM')
const DSA = name('ml-dsa', 'ALG:ML-DSA')
const support = (id: string) => String(byId.get(id)?.fields?.pqc_support ?? '')

describe('answers read from the links between records', () => {
  let hsms: NonNullable<ReturnType<typeof queryLinks>>
  beforeAll(() => {
    hsms = queryLinks('Which HSMs support ML-DSA?', core, [DSA], none)!
  })

  it('lists only products whose own record is linked to the algorithm', () => {
    expect(hsms.comparison?.rows.length).toBeGreaterThan(3)
    const linked = new Set(
      core.links
        .filter(([, rel, to]) => rel === 'supports' && to === 'ALG:ML-DSA')
        .map(([from]) => from)
    )
    for (const row of hsms.comparison!.rows)
      if (row.cells[0].value === 'Yes') expect(linked.has(row.cells[0].source!)).toBe(true)
  })

  it("keeps products with a qualified statement apart, with the catalogue's words", () => {
    const limited = hsms.comparison!.rows.filter((r) => r.cells[0].value !== 'Yes')
    expect(limited.length).toBeGreaterThan(0)
    for (const row of limited) {
      expect(row.cells[0].value).toBe('Planned or limited')
      expect(support(row.cells[1].source!).startsWith(row.cells[1].value.replace(/…$/, ''))).toBe(
        true
      )
    }
  })

  it('needs every algorithm of an "and" question', () => {
    const count = (q: string, ...p: NamedPart[]) =>
      Number(/^(\d+) of/.exec(queryLinks(q, core, p, none)!.value)![1])
    const both = count('How many products support ML-KEM and ML-DSA?', KEM, DSA)
    expect(both).toBeLessThan(count('How many products support ML-KEM?', KEM))
    expect(count('How many products support ML-KEM or ML-DSA?', KEM, DSA)).toBeGreaterThan(both)
  })

  it('says yes only when the record does, and "not recorded" when it is silent', () => {
    expect(
      queryLinks('Does nginx support ML-KEM?', core, [name('nginx', 'PRD:nginx'), KEM], none)?.value
    ).toMatch(/^Yes\. /)
    const silent = queryLinks(
      'Does BoringSSL support SLH-DSA?',
      core,
      [name('boringssl', 'PRD:boringssl'), name('slh-dsa', 'ALG:SLH-DSA')],
      none
    )
    expect(silent?.value).toMatch(/^Not recorded\./)
  })

  it('does not answer yes or no when a condition would be ignored', () => {
    expect(
      queryLinks(
        'Does nginx support ML-KEM by default?',
        core,
        [name('nginx', 'PRD:nginx'), KEM],
        none
      )
    ).toBeNull()
  })

  it.each([
    'Why do HSMs support ML-DSA?',
    'Which HSM is best for ML-DSA?',
    'How do I turn on ML-DSA?',
    'Should I use ML-DSA?',
  ])('leaves "%s" to the other readers', (q) => expect(queryLinks(q, core, [DSA], none)).toBeNull())

  it('names the words it did not use', () => {
    expect(
      queryLinks('Which HSMs in Antarctica support ML-DSA?', core, [DSA], none)?.value
    ).toContain('not filtered by: "antarctica"')
  })

  it('gives every row a record that exists', () => {
    const hits = [
      hsms,
      queryLinks(
        'Which lessons cover HQC?',
        core,
        [name('lessons', 'LM-072/s:lessons'), name('hqc', 'ALG:HQC')],
        none
      ),
      queryLinks(
        'What are the PQC deadlines in Australia?',
        core,
        [name('australia', 'country:au')],
        none
      ),
      queryLinks(
        'Compare CNSA 2.0 and FIPS 140-3',
        core,
        [name('cnsa 2.0', 'CMP:CNSA-2'), name('fips 140-3', 'CMP:FIPS-140-3')],
        none
      ),
      queryLinks('Which countries require PQC?', core, [], none),
    ]
    for (const hit of hits) {
      expect(hit).not.toBeNull()
      for (const row of hit!.moreRows) expect(byId.has(row.id)).toBe(true)
      for (const row of hit!.comparison?.rows ?? [])
        for (const c of row.cells) expect(byId.has(c.source!)).toBe(true)
    }
  })
})
