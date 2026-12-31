// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CITY_BUILDINGS } from '@/components/World/cityBuildings'
import { CITY_ROOMS } from '@/components/World/cityRooms'
import { CITY_STORIES } from '@/components/World/cityStories'
import { worldLayers, worldRoutes, worldSites } from '@/data/worldSourcesData'
import type { KnowledgeCore } from '@/services/knowledge/knowledgeTypes'
import { validateDeepLink } from '@/services/search/deepLinkGrammar'
import { isDefinitionQuestion, queryCertsAndMip, resetCertMipCache } from './engine/certMipReader'
import { queryCves, resetCveCache } from './engine/cveReader'
import { queryWorldAndCity } from './engine/worldCityReader'
import { answerOnThisThread, forgetThisThread } from './engineHost'
import { resolveFollowUp } from './followUp'
import { stubKnowledgeFetch } from './testSupport'
import { buildWorldCityData } from './worldCityData'

const ROOT = process.cwd()
/** The resource groups of an answer; none when the knowledge files did not load. */
const groupsOf = (a: Awaited<ReturnType<typeof answerOnThisThread>>) =>
  'groups' in a ? a.groups : []
const core = JSON.parse(
  readFileSync(join(ROOT, 'public/data/knowledge-core.json'), 'utf8')
) as KnowledgeCore
const coreIds = new Set(core.records.map((r) => r.id))

function stubExtendedDataFetch() {
  vi.stubGlobal('fetch', (url: string) => {
    const clean = url.split('?')[0]
    try {
      const parsed = JSON.parse(readFileSync(join(ROOT, 'public', clean), 'utf8'))
      return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(parsed) })
    } catch {
      return Promise.resolve({
        ok: false,
        status: 404,
        json: () => Promise.reject(new Error(`not found: ${clean}`)),
      })
    }
  })
}

afterEach(() => {
  vi.unstubAllGlobals()
  forgetThisThread()
  resetCertMipCache()
  resetCveCache()
})

describe('PQC City & World Globe reader (worldCityReader)', () => {
  const worldData = buildWorldCityData()
  it('reaches every PQC City story, building, and room with valid /world deep-links', () => {
    expect(CITY_STORIES.length).toBeGreaterThanOrEqual(43)
    for (const story of CITY_STORIES) {
      const hit = queryWorldAndCity(`Show the PQC City story "${story.title}"`, coreIds, worldData)
      expect(hit, story.id).not.toBeNull()
      expect(validateDeepLink(hit!.deepLink), hit!.deepLink).toBeNull()
      expect(hit!.value.toLowerCase()).toContain('illustrative')
      const link = new URL(hit!.deepLink, 'https://example.test')
      expect([link.searchParams.get('story'), link.hash]).toEqual([story.id, ''])
    }

    for (const b of CITY_BUILDINGS) {
      const hit = queryWorldAndCity(`Open the ${b.name} building in PQC City`, coreIds, worldData)
      expect(hit, b.id).not.toBeNull()
      expect(validateDeepLink(hit!.deepLink), hit!.deepLink).toBeNull()
    }

    for (const [roomId, room] of Object.entries(CITY_ROOMS)) {
      const hit = queryWorldAndCity(`PQC City control room ${room.title}`, coreIds, worldData)
      expect(hit, roomId).not.toBeNull()
      expect(validateDeepLink(hit!.deepLink), hit!.deepLink).toBeNull()
    }
  })

  it('reaches World Globe layers, routes, and infrastructure sites with valid /world deep-links', () => {
    expect(worldLayers.length).toBeGreaterThanOrEqual(60)
    expect(worldSites.length).toBeGreaterThanOrEqual(650)
    expect(worldRoutes.length).toBeGreaterThanOrEqual(70)

    const layerHit = queryWorldAndCity(
      `Show "${worldLayers[0].label}" on the World Globe`,
      coreIds,
      worldData
    )
    expect(layerHit).not.toBeNull()
    expect(validateDeepLink(layerHit!.deepLink)).toBeNull()
    expect(layerHit!.deepLink).toContain('level=globe')

    const siteHit = queryWorldAndCity(
      `What is World Globe site ${worldSites[0].siteId}?`,
      coreIds,
      worldData
    )
    expect(siteHit).not.toBeNull()
    expect(validateDeepLink(siteHit!.deepLink)).toBeNull()
    expect(siteHit!.deepLink).toBe(
      `/world?level=globe&site=${encodeURIComponent(worldSites[0].siteId)}`
    )

    const routeHit = queryWorldAndCity(
      `Tell me about World route ${worldRoutes[0].routeId}`,
      coreIds,
      worldData
    )
    expect(routeHit).not.toBeNull()
    expect(validateDeepLink(routeHit!.deepLink)).toBeNull()
  })
})

describe('Lazy Compliance Certificates & CMVP MIP/IUT reader (certMipReader)', () => {
  it('answers ESV, EUCC, CSPN, and ACVP certificates with scope limitations and valid deep-links', async () => {
    stubExtendedDataFetch()
    const acvpHit = await queryCertsAndMip('What does ACVP certificate A8481 validate?', coreIds)
    expect(acvpHit).not.toBeNull()
    expect(acvpHit!.value).toContain('A8481')
    expect(acvpHit!.value).toContain('Scope note:')
    expect(validateDeepLink(acvpHit!.deepLink)).toBeNull()

    for (const scheme of ['ESV', 'EUCC', 'CSPN']) {
      const hit = await queryCertsAndMip(`How many ${scheme} certificates are tracked?`, coreIds)
      expect(hit, scheme).not.toBeNull()
      expect(hit!.value).toContain(scheme)
      expect(validateDeepLink(hit!.deepLink)).toBeNull()
    }
  })

  it('answers NIST CMVP Modules in Process (MIP) and IUT queries with non-validated limitation', async () => {
    stubExtendedDataFetch()
    const mipSummary = await queryCertsAndMip('What is on the NIST CMVP MIP list?', coreIds)
    expect(mipSummary).not.toBeNull()
    expect(mipSummary!.value).toMatch(/not\s+(?:a\s+)?completed\s+FIPS\s+140-3\s+validation/i)
    expect(validateDeepLink(mipSummary!.deepLink)).toBeNull()

    const vendorMip = await queryCertsAndMip(
      'AMD FIPS 140-3 Modules in Process MIP status',
      coreIds
    )
    expect(vendorMip).not.toBeNull()
    expect(vendorMip!.value).toMatch(/AMD|Granite Ridge/i)
    expect(validateDeepLink(vendorMip!.deepLink)).toBeNull()
    expect(vendorMip!.deepLink).toBe('/compliance?tab=certified-products&rtab=fips')
  })

  it('leaves definition questions about a scheme to the regular answer', async () => {
    stubExtendedDataFetch()
    for (const q of [
      'What is FIPS 140-3?',
      'What is ESV?',
      'What is EUCC?',
      'What is FIPS 140-2?',
      'Explain the CMVP',
      'Define CSPN',
    ]) {
      expect(isDefinitionQuestion(q), q).toBe(true)
      expect(await queryCertsAndMip(q, coreIds), q).toBeNull()
    }
    expect(isDefinitionQuestion('What is on the NIST CMVP MIP list?')).toBe(false)
    expect(isDefinitionQuestion('What is FIPS 140-3 certificate #4985?')).toBe(false)
    expect(isDefinitionQuestion('How many ESV certificates are tracked?')).toBe(false)
  })

  it('links each scheme summary to its record-type tab', async () => {
    stubExtendedDataFetch()
    const want: Record<string, string> = { ESV: 'esv', EUCC: 'eucc', CSPN: 'cspn' }
    for (const [scheme, rtab] of Object.entries(want)) {
      const hit = await queryCertsAndMip(`How many ${scheme} certificates are tracked?`, coreIds)
      expect(hit!.deepLink, scheme).toBe(`/compliance?tab=certified-products&rtab=${rtab}`)
    }
  })
})

describe('Lazy Tracked CVE reader (cveReader)', () => {
  it('answers exact CVE IDs and product-scoped CVE queries with valid /migrate?tab=vulnerabilities deep-links', async () => {
    stubExtendedDataFetch()
    const snapshot = JSON.parse(
      readFileSync(join(ROOT, 'public/data/cve-snapshot.json'), 'utf8')
    ) as { byCpe: Record<string, Array<{ cveId: string }>> }
    const sampleCve = Object.values(snapshot.byCpe).find((list) => list.length > 0)![0].cveId

    const hit = await queryCves(`What is ${sampleCve}?`, coreIds)
    expect(hit).not.toBeNull()
    expect(hit!.value).toContain(sampleCve)
    expect(validateDeepLink(hit!.deepLink)).toBeNull()
    expect(hit!.deepLink.startsWith('/migrate?tab=vulnerabilities')).toBe(true)
  })
})

describe('End-to-end Assistant accuracy, dual transitions, patents, and follow-up pivots', () => {
  it('names both ML-KEM and ML-DSA / SLH-DSA when asked broadly what replaces RSA and ECC', async () => {
    stubKnowledgeFetch()
    const ans = await answerOnThisThread('What replaces RSA and ECC?')
    expect(ans.state).toBe('direct')
    if (ans.state === 'direct') {
      expect(ans.direct.value).toMatch(/ML-KEM/)
      expect(ans.direct.value).toMatch(/ML-DSA/)
    }
  })

  it('answers ML-KEM shared secret byte size directly', async () => {
    stubKnowledgeFetch()
    const ans = await answerOnThisThread('What is the ML-KEM-768 shared secret size in bytes?')
    expect(ans.state).toBe('direct')
    if (ans.state === 'direct') {
      expect(ans.direct.value).toMatch(/32\s*bytes/i)
    }
  })

  it('resolves a specific US patent number instead of falling back to PAGE:faq', async () => {
    stubKnowledgeFetch()
    const patentsShard = JSON.parse(
      readFileSync(join(ROOT, 'public/data/knowledge-core-patents.json'), 'utf8')
    ) as { records: Array<{ id: string; status?: string }> }
    const activeUs = patentsShard.records.find(
      (r) => r.status === 'active' && /^PAT:(?:US)?\d{7,11}$/i.test(r.id)
    )
    expect(activeUs).toBeDefined()
    const digits = activeUs!.id.slice(4).replace(/^US/i, '')
    const ans = await answerOnThisThread(`What is patent US${digits} about?`)
    expect(ans.state).not.toBe('not-held')
    if (ans.state === 'direct') {
      expect(ans.direct.tag).toBe(activeUs!.id)
    }
  })

  it('handles multi-turn subject carryover, event-timing demonstratives, and 3-turn entity pivots', () => {
    const r1 = resolveFollowUp('When will that happen?', {
      question: 'How many qubits are needed to break RSA-2048?',
      entity: 'RSA-2048',
    })
    expect(r1.carriedSubject).not.toBeNull()
    expect(r1.effectiveQuestion.toLowerCase()).toMatch(/quantum|break|rsa-2048/)

    const r2 = resolveFollowUp('Does OpenSSH support it?', {
      question: 'What is ML-KEM?',
      entity: 'ML-KEM',
    })
    expect(r2.carriedSubject).not.toBeNull()
    expect(r2.effectiveQuestion).toMatch(/ML-KEM/)

    const r3 = resolveFollowUp('And ML-DSA-65?', {
      question: 'What is the ML-KEM-768 ciphertext or signature size?',
      rootSubject: 'What is the ML-KEM-768 ciphertext or signature size',
      entity: 'ML-KEM-768',
    })
    expect(r3.carriedSubject).not.toBeNull()
    expect(r3.effectiveQuestion).toContain('ML-DSA-65')
    expect(r3.effectiveQuestion).not.toContain('ML-KEM-768')

    // Jurisdiction pivot ("And in the EU?" after a US CNSA 2.0 deadline turn)
    const r4 = resolveFollowUp('And in the EU?', {
      question: 'When is the CNSA 2.0 deadline?',
      rootSubject: 'When is the CNSA 2.0 deadline',
      entity: 'CNSA 2.0',
    })
    expect(r4.effectiveQuestion).toMatch(/EU/i)
    expect(r4.effectiveQuestion).not.toMatch(/CNSA/i)
  })

  it('treats How-does scheme questions and NIST SP 800-90B ESV definitions as explanations, while answering MIP vendor lists directly', async () => {
    expect(
      isDefinitionQuestion(
        'How does EUCC / Common Criteria certification handle post-quantum and hybrid cryptography?'
      )
    ).toBe(true)
    expect(
      isDefinitionQuestion(
        'What is NIST SP 800-90B ESV entropy validation and how does it relate to PQC?'
      )
    ).toBe(true)
    expect(
      isDefinitionQuestion('How are ML-KEM and ML-DSA validated under NIST ACVP and FIPS 140-3?')
    ).toBe(true)

    stubKnowledgeFetch({ alsoServe: ['/data/fips-in-process.json', '/data/compliance-data.json'] })
    const mipVendors = await queryCertsAndMip(
      'Which vendors currently have FIPS 140-3 modules in process (MIP or IUT list) on the Hub?',
      coreIds
    )
    expect(mipVendors).not.toBeNull()
    expect(mipVendors!.field).toBe('cmvp_mip_summary')
    expect(mipVendors!.value).toMatch(/Vendors with the most active MIP entries/i)
  })

  it('counts the modules in process however the question words it, and names no unrelated certificate', async () => {
    stubKnowledgeFetch({ alsoServe: ['/data/fips-in-process.json', '/data/compliance-data.json'] })
    for (const q of [
      'How many modules are in process at CMVP?',
      'How many modules are currently in process at NIST?',
    ]) {
      expect((await queryCertsAndMip(q, coreIds))?.field, q).toBe('cmvp_mip_summary')
    }
  })

  it('puts the page the question asks for first, also when the group already listed it lower down', async () => {
    stubKnowledgeFetch()
    const a = await answerOnThisThread('Where can I search PQC patents?')
    const pages = groupsOf(a).find((g) => g.name === 'Data pages')
    expect(pages?.rows[0]?.link).toBe('/patents?tab=search')
    // no link is shown twice, in the rows or behind "more"
    const links = [...(pages?.rows ?? []), ...(pages?.more ?? [])].map((r) => r.link)
    expect(new Set(links).size).toBe(links.length)
  })

  it('finds the known-answer test page, and still declines questions that are not about cryptography', async () => {
    stubKnowledgeFetch()
    for (const q of [
      'Where can I run known-answer tests?',
      'Where can I run known answer tests?',
      'Where can I see KATs?',
    ]) {
      const links = groupsOf(await answerOnThisThread(q)).flatMap((g) => g.rows.map((r) => r.link))
      expect(links, q).toContain('/algorithms?tab=validation')
    }
    expect((await answerOnThisThread('Where can I buy running shoes?')).state).toBe('not-held')
  })

  it('lists the record a direct answer is read from among its resources', async () => {
    stubKnowledgeFetch()
    for (const q of ['What is harvest now, decrypt later?', 'What is HNDL?', 'What is ML-KEM?']) {
      const a = await answerOnThisThread(q)
      if (a.state !== 'direct') throw new Error(`${q}: ${a.state}`)
      const tags = a.groups.flatMap((g) => g.rows).map((r) => r.tag)
      expect(tags, q).toContain(a.direct.tag)
    }
  })

  it('declines prices, weather and buying tips, but not the same subject asked about quantum risk', async () => {
    stubKnowledgeFetch()
    for (const q of [
      'What is the price of Bitcoin?',
      'How much is one Bitcoin worth today?',
      'Should I buy Bitcoin now?',
      'What is the weather in Paris?',
    ])
      expect((await answerOnThisThread(q)).state, q).toBe('not-held')
    for (const q of ['Is Bitcoin at risk from quantum computers?', 'What is the price of an HSM?'])
      expect((await answerOnThisThread(q)).state, q).not.toBe('not-held')
  })

  it('keeps priority navigation deep-links in top-3 visible rows (Patent Search, OpenSSL Studio, Learn tabs)', async () => {
    stubKnowledgeFetch()
    const patSearch = await answerOnThisThread(
      'Where can I search post-quantum cryptography patents by assignee, inventor, or algorithm on the Hub?'
    )
    const patLinks = groupsOf(patSearch).flatMap((g) => g.rows.map((r) => r.link))
    expect(patLinks.some((l) => l === '/patents?tab=search' || l === '/patents')).toBe(true)

    const osslTry = await answerOnThisThread('Where can I try OpenSSL?')
    const toolRows = groupsOf(osslTry).find((g) => g.name === 'Tools')?.rows ?? []
    expect(toolRows[0]?.tag).toBe('TOOL:openssl-studio')

    const learnMyWork = await answerOnThisThread('Where is the My Work tab on the Learn page?')
    const learnLinks = groupsOf(learnMyWork).flatMap((g) => g.rows.map((r) => r.link))
    expect(learnLinks).toContain('/learn?tab=my-work')
  })
})

/** The direct answer's words, or nothing when the reply only lists resources. */
const directOf = (a: Awaited<ReturnType<typeof answerOnThisThread>>) =>
  'direct' in a ? a.direct.value : ''

describe('questions about one named record', () => {
  it('answers what a certificate covers and who holds it with the linked record itself', async () => {
    // the certification register loads too, as it does in the browser
    const log = stubKnowledgeFetch({ alsoServe: ['/data/compliance-data.json'] })
    await answerOnThisThread('Is ACVP #A5276 validated?')
    expect(log.urls).toContain('/data/compliance-data.json')
    const covers = await answerOnThisThread('What does ACVP #A5276 certify?')
    expect(directOf(covers)).toBe('Nuvoton Cryptographic Library 3.0')
    const holder = await answerOnThisThread('Who was ACVP #A5276 issued to?')
    expect(directOf(holder)).toBe('Nuvoton Technology Corporation')
  })

  it('does not answer a question about one product with a list of its category', async () => {
    stubKnowledgeFetch()
    const one = await answerOnThisThread('What is Nuvoton Cryptographic Library 3.0?')
    expect(directOf(one)).not.toMatch(/catalogue lists \d+ products/)
    const list = await answerOnThisThread('Which certificate lifecycle management tools are there?')
    expect(directOf(list)).toMatch(/catalogue lists \d+ products/)
  })
})
