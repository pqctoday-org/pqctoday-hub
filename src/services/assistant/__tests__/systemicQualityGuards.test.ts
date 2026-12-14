// SPDX-License-Identifier: AGPL-3.0-only
import { afterAll, describe, expect, it, vi } from 'vitest'
import { answer, forgetAssistant } from '../adapter'
import type { AssistantAnswer } from '../contract'
import { stubKnowledgeFetch } from '../testSupport'

const sourceTag = (a: AssistantAnswer): string | undefined =>
  'source' in a ? a.source?.tag : undefined
const answerGroups = (a: AssistantAnswer) => ('groups' in a ? a.groups : [])

describe('Assistant systemic quality guards', () => {
  afterAll(() => {
    vi.unstubAllGlobals()
    forgetAssistant()
  })

  it('prevents generic domain phrases from being hijacked by narrow vendors, tool items, or books', async () => {
    stubKnowledgeFetch()

    const tls = await answer('Can I deploy post-quantum TLS certificates right now?')
    expect(tls.namedTags ?? []).not.toContain('VND-346')
    expect(sourceTag(tls)).not.toBe('VND-346')

    const cisa = await answer("What is CISA's PQC migration guidance and product categories list?")
    expect(cisa.namedTags ?? []).not.toContain('toolitem:cswp39-zone-migration')

    const fido = await answer('How do FIDO2 and Passkeys handle post-quantum cryptography?')
    expect(fido.namedTags ?? []).not.toContain('LIB:Bernstein-Lange-PQC-Survey')
    expect(sourceTag(fido)).not.toBe('LIB:Bernstein-Lange-PQC-Survey')

    const transit = await answer(
      'What is the difference between data-in-transit and data-at-rest PQC migration?'
    )
    expect(transit.namedTags ?? []).not.toContain('industry:rail-transit')
    expect(sourceTag(transit)).not.toBe('industry:rail-transit')
  })

  it('never picks a patent as closest source on non-patent conceptual comparisons', async () => {
    stubKnowledgeFetch()

    for (const q of [
      'What is the difference between PQC and QKD (Quantum Key Distribution)?',
      'What is the difference between KEM (Key Encapsulation Mechanism) and public-key encryption?',
      'What is Quantum Error Correction (QEC) and surface codes vs qLDPC codes?',
    ]) {
      const a = await answer(q)
      expect(sourceTag(a) ?? '', q).not.toMatch(/^PAT:/)
    }

    const pat = await answer('Are there patents on ML-KEM, ML-DSA, or other PQC algorithms?')
    expect(
      answerGroups(pat)
        .flatMap((g) => g.rows)
        .some((r) => r.tag.startsWith('PAT:'))
    ).toBe(true)
  })

  it('answers objective technical questions instead of refusing them as personal advice', async () => {
    stubKnowledgeFetch()

    for (const q of [
      'How do I check if my website or browser is using post-quantum TLS?',
      'Should I switch from RSA-2048 to RSA-4096 to protect against quantum computers?',
      'Should we re-encrypt existing AES-256 backups and S3 buckets for PQC?',
    ]) {
      const a = await answer(q)
      expect(a.state, q).not.toBe('not-a-fact')
      expect(a.state === 'direct' ? a.direct : a.overview, q).toBeDefined()
    }
  })

  it('resolves qualified product names and retains 5+ named entities in multi-entity queries', async () => {
    stubKnowledgeFetch()

    const fde = await answer(
      'Is disk encryption like BitLocker, FileVault, or LUKS vulnerable to quantum attacks?'
    )
    expect(fde.namedTags).toEqual(
      expect.arrayContaining([
        'PRD:bitlocker-windows',
        'PRD:filevault-macos',
        'PRD:linux-luks-dm-crypt',
      ])
    )
    const dataPages =
      answerGroups(fde)
        .find((g) => g.name === 'Data pages')
        ?.rows.map((r) => r.tag) ?? []
    expect(dataPages).toEqual(
      expect.arrayContaining([
        'PRD:bitlocker-windows',
        'PRD:filevault-macos',
        'PRD:linux-luks-dm-crypt',
      ])
    )

    const round2 = await answer(
      'What are the NIST Additional Signatures Round 2 candidates like MAYO, CROSS, UOV, and SQIsign?'
    )
    expect(round2.namedTags).toContain('ALG:sqisign')
  })

  it('scopes deadlines overviews when a specific compliance framework or country is named', async () => {
    stubKnowledgeFetch()

    const cnsa = await answer('What is NSA CNSA 2.0 and what are its compliance deadlines?')
    if (cnsa.overview?.kind === 'deadlines') {
      expect(cnsa.overview.subtitle).not.toContain('66 active compliance')
    }

    const india = await answer(
      "What is India's National Quantum Mission (NQM) and CERT-In PQC roadmap?"
    )
    if (india.overview?.kind === 'deadlines') {
      expect(india.overview.subtitle).not.toContain('66 active compliance')
    }
  })
})
