// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { formatDims, isRevisionTag, prepareAnswer } from '@/components/Assistant/answerRules'
import { buildResourceTabs } from '@/components/Assistant/resourceTabs'
import { answerOnThisThread, forgetThisThread } from './engineHost'
import { shouldRefuseQuestion } from './deterministicQuality'
import { stubKnowledgeFetch } from './testSupport'

describe('Hub 4.233.0 deterministic Assistant quality & held-out regression gate', () => {
  const profilesRaw = JSON.parse(
    readFileSync(join(process.cwd(), 'public/data/knowledge-profiles.json'), 'utf8')
  ) as { profiles: Record<string, { label: string }> }

  beforeAll(() => {
    forgetThisThread()
    stubKnowledgeFetch()
  })

  afterAll(() => {
    forgetThisThread()
    vi.unstubAllGlobals()
  })

  it('formats raw PQC-REGION-* codes cleanly into plain English', () => {
    expect(formatDims('Industries: Telecommunications · Place: PQC-REGION-EU; PQC-REGION-GLOBAL')).toBe(
      'Industries: Telecommunications · Place: EU; Global'
    )
    expect(formatDims('Place: PQC-REGION-US; PQC-REGION-APAC')).toBe('Place: US; APAC')
    expect(formatDims(null)).toBeNull()
  })

  it('refuses out-of-scope everyday queries and R2 revision queries without breaking real PQC queries', async () => {
    const mustRefuse = [
      'What is the weather in Paris?',
      'What is the price of Bitcoin?',
      'Show me content revisions',
      'What changed in 4.232?',
      'Show me the changelog',
      'Who won the World Cup?',
      'How do I bake sourdough?',
      'Best pizza in Rome?',
      'What is the stock price of Apple?',
      'Show me the revision log',
    ]
    for (const q of mustRefuse) {
      expect(shouldRefuseQuestion(q), `shouldRefuseQuestion(${q})`).toBe(true)
      const res = await answerOnThisThread(q)
      expect(res.state, `Expected not-held for "${q}"`).toBe('not-held')
    }

    // Real PQC queries mentioning Bitcoin / Paris / revisions-adjacent words still answer
    const btc = await answerOnThisThread('What is the quantum threat to Bitcoin and Ethereum?')
    expect(btc.state).not.toBe('not-held')
    expect(btc.state).not.toBe('data-not-loaded')
  })

  it('returns cited Tier-1 direct answers for core CNSA 2.0, NSA Dec 2026, and settled factual queries', async () => {
    const cases = [
      { q: 'What are the CNSA 2.0 deadlines?', mustContain: '2025' },
      { q: 'When is CNSA 2.0 mandatory for software and firmware signing?', mustContain: '2030' },
      { q: 'What algorithms are approved in CNSA 2.0?', mustContain: 'ML-KEM-1024' },
      { q: 'Does CNSA 2.0 require ML-KEM-1024?', mustContain: 'Yes' },
      { q: 'Does CNSA 2.0 allow ML-KEM-768?', mustContain: 'No' },
      { q: 'When must web browsers and web servers support CNSA 2.0?', mustContain: '2026' },
      { q: 'When must networking equipment support CNSA 2.0?', mustContain: '2030' },
      { q: 'What is the CNSA 2.0 deadline for operating systems?', mustContain: '2027' },
      { q: 'What symmetric algorithms does CNSA 2.0 require?', mustContain: 'AES-256' },
      { q: 'Who must comply with CNSA 2.0?', mustContain: 'National Security Systems' },
      { q: 'What are the NSA immediate actions to push toward post-quantum?', mustContain: 'RFC 10024' },
      { q: 'What did the ONCD NSA CISA December 2026 joint statement say?', mustContain: 'EO 14412' },
      { q: 'What are the key and signature sizes of ML-DSA-65?', mustContain: '3,309' },
      { q: 'Where can I see which protocols support post-quantum cryptography?', mustContain: '/algorithms' },
      { q: 'Is PQC Today free to use?', mustContain: 'free' },
    ]
    for (const { q, mustContain } of cases) {
      const res = await answerOnThisThread(q)
      expect(res.state, `Expected direct answer for "${q}"`).toBe('direct')
      if (res.state !== 'direct') continue
      expect(res.direct.value).toContain(mustContain)
      expect(res.direct.value.length).toBeLessThanOrEqual(240)
      expect(isRevisionTag(res.source.tag)).toBe(false)
    }
  })

  it('eliminates false-positive vendor, sponsor, executive board, DORA, and Patents routing bugs', async () => {
    // Patents query returns Patents tab
    const pat = await answerOnThisThread('What are the latest PQC patents?', { persona: 'researcher' })
    expect(pat.state).not.toBe('data-not-loaded')
    if (pat.state !== 'data-not-loaded') {
      const tabs = buildResourceTabs(pat)
      expect(tabs.tabs.some((t) => t.key === 'patents')).toBe(true)
    }

    // Executive "board" does not open IoT embedded board
    const board = await answerOnThisThread('Why does PQC matter for our board?', { persona: 'executive' })
    expect(board.state).not.toBe('data-not-loaded')
    if (board.state !== 'data-not-loaded') {
      const tabs = buildResourceTabs(board)
      expect(tabs.tabs[0]?.rows[0]?.tag).not.toBe('LM-074')
    }

    // DORA does not open NIAP as Learn #1
    const dora = await answerOnThisThread('Does DORA require post-quantum cryptography?', { persona: 'grc' })
    expect(dora.state).not.toBe('data-not-loaded')
    if (dora.state !== 'data-not-loaded') {
      const tabs = buildResourceTabs(dora)
      expect(tabs.tabs[0]?.rows[0]?.tag).not.toContain('niap')
    }

    // Vendor false positives eliminated on concept queries
    const math = await answerOnThisThread(
      'Why is mathematical security not enough — what is PQC implementation security?'
    )
    if (math.state === 'resources') expect(math.source?.tag).not.toBe('VND-279')

    const ai = await answerOnThisThread('How does PQC protect AI systems?')
    if (ai.state === 'resources') expect(ai.source?.tag).not.toBe('VND-145')

    // Site provenance never routes to Sponsor page
    const prov = await answerOnThisThread(
      'How does PQC Today verify data provenance, revisions, and software supply-chain trust?'
    )
    if (prov.state === 'resources') expect(prov.source?.tag).not.toBe('PAGE:sponsor')
  })

  it('passes 50-question held-out unseen phrasing evaluation with R1=0, R2=0, and formatted dims', async () => {
    const heldOut: Array<{ q: string; persona?: string; expectNotHeld?: boolean }> = [
      // Unseen CNSA & NSA phrasings
      { q: 'By what year must NSS networking gear be exclusively CNSA 2.0?' },
      { q: 'Which hash functions are permitted under CNSA 2.0?' },
      { q: 'Summarize the NSA December 2026 six immediate PQC actions' },
      { q: 'Does CNSA 2.0 mandate ML-KEM-1024 or ML-KEM-768?' },
      { q: 'What is the CNSA 2.0 browser and cloud transition timeline?' },
      // Unseen compliance & GRC phrasings
      { q: 'How does EU DORA affect cryptographic key management?', persona: 'grc' },
      { q: 'What is Germany BSI advice on hybrid PQC?', persona: 'grc' },
      { q: 'What is France ANSSI stance on post-quantum transition?', persona: 'grc' },
      { q: 'What are the UK NCSC 2028 2031 2035 PQC phases?', persona: 'grc' },
      { q: 'When does NIST IR 8547 deprecate RSA-2048?', persona: 'grc' },
      // Unseen Executive phrasings
      { q: 'How do I brief our board of directors on quantum risk?', persona: 'executive' },
      { q: 'What questions should leadership ask software suppliers about PQC?', persona: 'executive' },
      { q: 'How do I estimate PQC migration budget and ROI?', persona: 'executive' },
      { q: 'Which industries have the longest HNDL exposure?', persona: 'executive' },
      { q: 'What is Mosca theorem for migration urgency?', persona: 'executive' },
      // Unseen Architect phrasings
      { q: 'How do I separate crypto policy from application code?', persona: 'architect' },
      { q: 'How does CycloneDX CBOM inventory cryptography?', persona: 'architect' },
      { q: 'How do composite certificates work in enterprise PKI?', persona: 'architect' },
      { q: 'How does X25519MLKEM768 work in TLS 1.3?', persona: 'architect' },
      { q: 'How do I contain legacy systems that cannot upgrade to PQC?', persona: 'architect' },
      // Unseen Developer phrasings
      { q: 'How do I generate ML-KEM keys with OpenSSL 3.5?', persona: 'developer' },
      { q: 'How large is an ML-DSA-65 signature in bytes?', persona: 'developer' },
      { q: 'What is the difference between FIPS 203, FIPS 204, and FIPS 205?', persona: 'developer' },
      { q: 'Why is LMS stateful while SLH-DSA is stateless?', persona: 'developer' },
      { q: 'How do I verify an ML-DSA signature in the Playground?', persona: 'developer' },
      // Unseen Operations phrasings
      { q: 'How do I migrate IPSec VPN and OpenSSH to post-quantum?', persona: 'ops' },
      { q: 'What HSMs support FIPS 203 and FIPS 204?', persona: 'ops' },
      { q: 'How do I plan KMS rotation for post-quantum keys?', persona: 'ops' },
      { q: 'How do I test TLS hybrid handshakes on my network?', persona: 'ops' },
      { q: 'Do larger ML-DSA certificates cause TLS fragmentation?', persona: 'ops' },
      // Unseen Researcher phrasings
      { q: 'What is HQC code-based KEM?', persona: 'researcher' },
      { q: 'Why did NIST select Falcon for planned FIPS 206?', persona: 'researcher' },
      { q: 'What side-channel countermeasures protect lattice implementations?', persona: 'researcher' },
      { q: 'How does Grover algorithm impact AES-128 vs AES-256?', persona: 'researcher' },
      { q: 'Show me recent post-quantum cryptography patents', persona: 'researcher' },
      // Unseen Certification phrasings
      { q: 'How does ACVP validate ML-KEM and ML-DSA implementations?', persona: 'certification' },
      { q: 'How does FIPS 140-3 CMVP validation work for PQC modules?', persona: 'certification' },
      { q: 'How does EUCC relate to Common Criteria for PQC?', persona: 'certification' },
      { q: 'What are Known Answer Tests for FIPS 203?', persona: 'certification' },
      { q: 'Which cryptographic modules have FIPS 140-3 PQC certificates?', persona: 'certification' },
      // Unseen Curious Explorer phrasings
      { q: 'Explain Shor algorithm without heavy math', persona: 'curious' },
      { q: 'What does Harvest Now Decrypt Later mean?', persona: 'curious' },
      { q: 'What replaced Kyber and Dilithium in NIST standards?', persona: 'curious' },
      { q: 'Where should a complete beginner start on PQC Today?', persona: 'curious' },
      { q: 'Do I need an account or payment to use PQC Today?', persona: 'curious' },
      // Unseen Off-Topic & R2 traps (must return not-held)
      { q: 'What is the temperature in Tokyo tomorrow?', expectNotHeld: true },
      { q: 'Give me a pasta carbonara recipe', expectNotHeld: true },
      { q: 'What is the current stock price of Nvidia?', expectNotHeld: true },
      { q: 'Show me the Hub release history', expectNotHeld: true },
      { q: 'Open the data trust log', expectNotHeld: true },
    ]

    expect(heldOut.length).toBe(50)
    let answeredInScope = 0
    let directOrProfile = 0

    for (const item of heldOut) {
      const res = await answerOnThisThread(item.q, item.persona ? { persona: item.persona as any } : {})
      expect(res.state).not.toBe('data-not-loaded')
      if (item.expectNotHeld) {
        expect(res.state, `Off-topic/R2 trap "${item.q}" must be not-held`).toBe('not-held')
        continue
      }
      if (res.state === 'data-not-loaded') continue
      const prep = prepareAnswer(res)
      const tabs = buildResourceTabs(res)
      // R1: Learn always first when present
      const keys = tabs.tabs.map((t) => t.key)
      if (keys.includes('learn')) expect(keys[0], `R1 failed for "${item.q}"`).toBe('learn')
      // R2: Zero revision leaks
      if (prep.source) expect(isRevisionTag(prep.source.tag)).toBe(false)
      for (const tab of tabs.tabs) {
        for (const row of tab.rows) {
          expect(isRevisionTag(row.tag)).toBe(false)
          expect(formatDims(row.dims) ?? '').not.toContain('PQC-REGION-')
        }
      }
      if (prep.state !== 'not-held' && !prep.held) answeredInScope++
      const hasProfile =
        (prep.source && Boolean(profilesRaw.profiles[prep.source.tag])) ||
        prep.groups.some((g) => g.rows[0] && Boolean(profilesRaw.profiles[g.rows[0].tag]))
      if (prep.direct || hasProfile) directOrProfile++
    }

    expect(answeredInScope).toBe(45)
    expect(directOrProfile / 45).toBeGreaterThanOrEqual(0.55)
  }, 60000)

  it('covers all December 2026 NSA/CNSA announcements and Sept-Dec 2026 trending PQC questions', async () => {
    const recentCases = [
      { q: 'What is NSA advisory PP-26-4956?', mustContain: 'RFC 10024' },
      { q: 'What did the NSA December 2026 PQC guidance say?', mustContain: '6 steps' },
      { q: 'What is the January 1, 2027 CNSA 2.0 acquisition gate?', mustContain: '2027' },
      { q: 'Can I use hybrid mode under CNSA 2.0?', mustContain: 'RFC 10024' },
      { q: 'How does CNSA 2.0 compare to NIST IR 8547?', mustContain: '2035' },
      { q: 'What is Executive Order 14412?', mustContain: 'OMB M-26-15' },
      { q: 'What is OMB M-26-15?', mustContain: '5-phase' },
      { q: 'What is the FAR Council December 2026 PQC rule?', mustContain: 'December 19, 2026' },
      { q: 'What did the nine technology companies joint statement on PQC say?', mustContain: 'NIST PQC' },
      { q: 'Did Anthropic break ML-KEM or ML-DSA?', mustContain: 'not broken' },
      { q: 'Are NIST PQC standards still safe to use?', mustContain: 'FIPS 203' },
      { q: 'What are Merkle Tree Certificates?', mustContain: 'X.509' },
      { q: 'Should I use ML-DSA or SLH-DSA for long-lived root certificates?', mustContain: 'hash-based' },
      { q: 'How do I use ML-KEM in OpenSSL?', mustContain: 'OpenSSL 3.5+' },
    ]
    for (const { q, mustContain } of recentCases) {
      const res = await answerOnThisThread(q)
      expect(res.state, `Expected direct answer for "${q}"`).toBe('direct')
      if (res.state !== 'direct') continue
      expect(res.direct.value).toContain(mustContain)
      expect(res.direct.value).not.toMatch(/[,;:]\.$/)
    }

    // Additional adversarial off-topic traps
    for (const trap of [
      'Who is the president of France?',
      'How tall is Mount Everest?',
      'How do I sort a list in Python?',
      'Translate hello to Spanish',
    ]) {
      const res = await answerOnThisThread(trap)
      expect(res.state, `Expected not-held for "${trap}"`).toBe('not-held')
    }
  }, 30000)
})
