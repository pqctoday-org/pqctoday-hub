// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cpeXrefs } from '@/data/cpeXrefData'
import type { KnowledgeCore } from '@/services/knowledge/knowledgeTypes'
import { queryCertsAndMip, resetCertMipCache } from './engine/certMipReader'
import { hasCveCue, queryCves, resetCveCache } from './engine/cveReader'
import { answerOnThisThread, forgetThisThread } from './engineHost'
import { resolveFollowUp } from './followUp'
import { stubKnowledgeFetch } from './testSupport'

const ROOT = process.cwd()
const core = JSON.parse(
  readFileSync(join(ROOT, 'public/data/knowledge-core.json'), 'utf8')
) as KnowledgeCore
const coreIds = new Set(core.records.map((r) => r.id))
const patents = (
  JSON.parse(readFileSync(join(ROOT, 'public/data/knowledge-core-patents.json'), 'utf8')) as {
    records: Array<{ id: string; status?: string }>
  }
).records.filter((r) => /^PAT:\d{7,11}$/.test(r.id))

const SNAPSHOT = '/data/cve-snapshot.json'
const directOf = (a: Awaited<ReturnType<typeof answerOnThisThread>>) =>
  'direct' in a ? a.direct : undefined

afterEach(() => {
  vi.unstubAllGlobals()
  forgetThisThread()
  resetCertMipCache()
  resetCveCache()
})

describe('the CVE reader on a record with no summary', () => {
  it('answers with the identifier and score instead of failing', async () => {
    stubKnowledgeFetch({
      alsoServe: [SNAPSHOT],
      bodies: {
        [SNAPSHOT]: {
          byCpe: {
            'cpe:2.3:a:none:none': [{ cveId: 'CVE-2099-0001', severity: 'HIGH', cvssScore: 7.5 }],
          },
        },
      },
    })
    const hit = await queryCves('What is CVE-2099-0001?', coreIds)
    expect(hit).not.toBeNull()
    expect(hit!.value).toContain('CVE-2099-0001 (HIGH, CVSS 7.5)')
    expect(hit!.value).not.toContain('undefined')
  })
})

describe('which questions go to the CVE reader', () => {
  const withCpe = cpeXrefs.find(
    (x) => x.cpeUri && x.productId && coreIds.has(`PRD:${x.productId}`)
  )!
  const body = {
    byCpe: {
      [withCpe.cpeUri]: [
        { cveId: 'CVE-2099-0002', summary: 'A flaw.', severity: 'HIGH', cvssScore: 8.1 },
      ],
    },
  }
  const tags = [`PRD:${withCpe.productId}`]
  const name = withCpe.softwareName

  it('does not read the bare word CVSS as a request for tracked CVEs', () => {
    for (const q of [
      'What does CVSS stand for?',
      'How is a CVSS score calculated?',
      'Is CVSS 4.0 better than 3.1?',
    ]) {
      expect(hasCveCue(q), q).toBe(false)
    }
    for (const q of [
      'Which CVEs affect OpenSSL?',
      'Show CVE-2024-3094',
      'What is on the NVD snapshot?',
    ]) {
      expect(hasCveCue(q), q).toBe(true)
    }
  })

  it('lists a product\u2019s CVEs only when asked for them, not for how-to or explanation questions', async () => {
    stubKnowledgeFetch({ alsoServe: [SNAPSHOT], bodies: { [SNAPSHOT]: body } })
    for (const q of [`Does ${name} have known CVEs?`, `How many CVEs does ${name} have?`]) {
      const hit = await queryCves(q, coreIds, tags)
      expect(hit?.field, q).toBe('product_cves')
    }
    for (const q of [
      `How do I use ${name} to check a CVE?`,
      `Why do ${name} CVEs matter?`,
      `Explain how CVE numbering relates to ${name}`,
      `How should I report a CVE in ${name}?`,
    ]) {
      expect(await queryCves(q, coreIds, tags), q).toBeNull()
    }
  })
})

describe('which follow-ups carry the earlier subject', () => {
  const prior = { question: 'What is ML-KEM?', entity: 'ML-KEM' }
  it('carries it for a bare request for more of the same kind', () => {
    for (const q of [
      'workshop',
      'Is there a quiz?',
      'hands-on lab',
      'HSM vendors',
      'a demo',
      'learn more',
    ]) {
      expect(resolveFollowUp(q, prior).carriedSubject, q).toBe('ML-KEM')
    }
  })
  it('keeps a question that brings its own topic as it is', () => {
    for (const q of [
      'learn about lattices',
      'learn about quantum computers',
      'lab results',
      'try something else',
      'read the news',
    ]) {
      const r = resolveFollowUp(q, prior)
      expect(r.carriedSubject, q).toBeNull()
      expect(r.effectiveQuestion, q).toBe(q)
    }
  })
})

describe('reviewed-question threshold (measured on the FAQ, regression, held-out and product questions)', () => {
  it('offers the reviewed question close to a FIPS 140-3 and ML-KEM question', async () => {
    stubKnowledgeFetch()
    const a = await answerOnThisThread('How does FIPS 140-3 validate ML-KEM?')
    expect('questions' in a && a.questions?.some((q) => q.tag === 'PAGE:faq')).toBe(true)
  })
  it('does not answer a question about validated products with the general FIPS 140-3 answer', async () => {
    stubKnowledgeFetch()
    const d = directOf(await answerOnThisThread('Which products are FIPS 140-3 validated for PQC?'))
    expect(d?.tag).not.toBe('PAGE:faq')
  })
})

describe('a US patent number', () => {
  const inactive = patents.find((p) => p.status !== 'active')!
  const active = patents.find((p) => p.status === 'active')!
  const digits = (id: string) => id.slice(4)
  const grouped = (id: string) => digits(id).replace(/\B(?=(\d{3})+$)/g, ',')

  it('says so when the patent is not held, and points to the Patents page', async () => {
    stubKnowledgeFetch()
    for (const q of [
      `What is patent US${digits(inactive.id)} about?`,
      `Who owns US${digits(inactive.id)}?`,
      `What is US ${grouped(inactive.id)}?`,
      'What is US99999999?',
    ]) {
      const d = directOf(await answerOnThisThread(q))
      expect(d?.value, q).toMatch(/holds no active record for patent US\d+/)
      expect(d?.tag, q).toMatch(/^PAGE:patents/)
    }
  })

  it('answers from the record when it is held, also when the number is written with commas', async () => {
    stubKnowledgeFetch()
    for (const q of [
      `What is patent US${digits(active.id)}?`,
      `What is US ${grouped(active.id)}?`,
    ]) {
      expect(directOf(await answerOnThisThread(q))?.tag, q).toBe(active.id)
    }
  })
})

describe('counts shown to readers come from the data', () => {
  it('the CMVP queue summary follows the queue that is loaded', async () => {
    const entries = (n: number) =>
      Array.from({ length: n }, (_, i) => ({ module: `M${i}`, vendor: 'V' }))
    const FIPS = '/data/fips-in-process.json'
    for (const [mip, iut] of [
      [3, 2],
      [7, 1],
    ]) {
      resetCertMipCache()
      stubKnowledgeFetch({
        alsoServe: [FIPS],
        bodies: { [FIPS]: { mip: entries(mip), iut: entries(iut) } },
      })
      const hit = await queryCertsAndMip('What is on the NIST CMVP MIP list?', coreIds)
      expect(hit!.value).toContain(`tracks ${mip} NIST CMVP Modules in Process`)
      expect(hit!.value).toContain(`${iut} Implementation Under Test`)
    }
  })
})

describe('Which cryptographic libraries support PQC?', () => {
  it('is not answered with the definition of a CBOM', async () => {
    stubKnowledgeFetch()
    for (const q of [
      'Which cryptographic libraries support PQC?',
      'Which crypto libraries support post-quantum cryptography?',
    ]) {
      const d = directOf(await answerOnThisThread(q))
      expect(d?.value, q).not.toMatch(/CBOM|bill of materials/i)
      expect(d?.value, q).toMatch(/librar/i)
    }
  })
})
