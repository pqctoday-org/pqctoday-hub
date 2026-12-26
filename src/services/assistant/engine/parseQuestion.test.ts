// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { parseQuestion, type NamedSpan } from './parseQuestion'

describe('parseQuestion', () => {
  it('splits compound clauses while preserving interrogatives and resolving pronouns', () => {
    const p = parseQuestion('What is ML-KEM and how does it replace RSA and ECDH', [
      { text: 'ml kem', ids: ['ALG:ML-KEM', 'GL:ml-kem'] },
      { text: 'rsa', ids: ['ALG:RSA'] },
      { text: 'ecdh', ids: ['ALG:ECDH'] },
    ])
    expect(p.clauses).toHaveLength(2)
    expect(p.primaryClause).toBe('What is ML-KEM')
    expect(p.secondaryClause).toBe('how does it replace RSA and ECDH')
    expect(p.act).toBe('definition')
    expect(p.subject.map((s) => s.text)).toEqual(['ml kem'])
    // Secondary clause resolves "it" back to ML-KEM or binds RSA/ECDH cleanly
    expect(p.clauses[1].text).toMatch(/^how does it replace/)
  })

  it('handles Claude adversarial act-classification cases without keyword leakage', () => {
    // "by 2030" is a year qualifier on a safety question, NOT a compliance deadline act
    const by2030 = parseQuestion('Will quantum computers break RSA by 2030', [
      { text: 'rsa', ids: ['ALG:RSA'] },
    ])
    expect(by2030.act).toBe('yes_no_safety')
    expect(by2030.qualifiers.year).toBe('2030')

    // Capability verb wins over "quantum-safe" modifier inside object
    const kms = parseQuestion('Does AWS KMS support quantum-safe keys', [
      { text: 'aws kms', ids: ['PRD:aws-kms'] },
    ])
    expect(kms.act).toBe('yes_no_capability')
    expect(kms.subject.map((s) => s.text)).toEqual(['aws kms'])

    // Handshake overhead in bytes is NOT a key-size metric lookup
    const handshake = parseQuestion('How many bytes does the PQC TLS handshake add', [
      { text: 'tls', ids: ['GL:tls'] },
    ])
    expect(handshake.act).not.toBe('size_metric')

    // "Do I have to migrate" is NOT a product capability lookup
    const haveTo = parseQuestion('Do I have to migrate to PQC right now', [])
    expect(haveTo.act).not.toBe('yes_no_capability')

    // Recommendation, status, and event questions are NOT glossary definitions
    expect(parseQuestion('What is the best KEM for IoT', []).act).toBe('recommendation')
    expect(parseQuestion('What is the status of FN-DSA', [{ text: 'fn dsa', ids: ['GL:fn-dsa'] }]).act).toBe('status')
    expect(parseQuestion('What happened to SIKE', [{ text: 'sike', ids: ['ALG:sike'] }]).act).toBe('event')

    // Entity name containing cue words ("Key Sizes") does not leak into act detection after masking
    const maskedCue = parseQuestion('What is Key Sizes', [
      { text: 'key sizes', ids: ['LM-999'] },
    ])
    expect(maskedCue.act).toBe('definition')
  })

  it('handles passive voice, inflections, contractions, politeness, and negation', () => {
    const passive = parseQuestion('Is ML-KEM supported by OpenSSL', [
      { text: 'ml kem', ids: ['ALG:ML-KEM'] },
      { text: 'openssl', ids: ['PRD:openssl'] },
    ])
    expect(passive.act).toBe('yes_no_capability')
    expect(passive.clauses[0].passive).toBe(true)
    expect(passive.subject.map((s) => s.text)).toEqual(['openssl'])
    expect(passive.objects.map((o) => o.text)).toEqual(['ml kem'])

    const inflected = parseQuestion('How is TLS affected by larger PQC keys', [
      { text: 'tls', ids: ['GL:tls'] },
    ])
    expect(inflected.act).toBe('impact')

    const contracted = parseQuestion("Hi, can you tell me what's ML-KEM?", [
      { text: 'ml kem', ids: ['ALG:ML-KEM'] },
    ])
    expect(contracted.act).toBe('definition')
    expect(contracted.subject.map((s) => s.text)).toEqual(['ml kem'])

    const negated = parseQuestion('Which algorithms are not quantum safe', [])
    expect(negated.negated).toBe(true)
  })

  it('resolves non-overlapping spans longest-first and never matches inside unrelated words', () => {
    // "ec" must NEVER match inside "secure"
    const sub = parseQuestion('Is secure boot vulnerable to quantum computers', [
      { text: 'ec', ids: ['GL:ec'] },
      { text: 'secure boot', ids: ['GL:secure-boot'] },
    ])
    expect(sub.subject.map((s) => s.text)).toEqual(['secure boot'])

    // "ml kem 768" must shadow overlapping "ml kem"
    const overlap = parseQuestion('How big is ML-KEM-768 public key in bytes', [
      { text: 'ml kem', ids: ['ALG:ML-KEM'] },
      { text: 'ml kem 768', ids: ['ALG:ml-kem-768'] },
    ])
    expect(overlap.act).toBe('size_metric')
    expect(overlap.subject.map((s) => s.text)).toEqual(['ml kem 768'])
  })

  it('is deterministic regardless of input span order and handles 3-clause and bare X or Y comparisons', () => {
    const spansA: NamedSpan[] = [
      { text: 'ml dsa', ids: ['ALG:ML-DSA'] },
      { text: 'slh dsa', ids: ['ALG:SLH-DSA'] },
    ]
    const spansB: NamedSpan[] = [...spansA].reverse()
    const pA = parseQuestion('ML-DSA or SLH-DSA', spansA)
    const pB = parseQuestion('ML-DSA or SLH-DSA', spansB)
    expect(pA.act).toBe('comparison')
    expect(pA.left?.text).toBe('ml dsa')
    expect(pA.right?.text).toBe('slh dsa')
    expect(pA).toEqual(pB)

    // Does not split numeric ranges ("2025 – 2030")
    const range = parseQuestion('What are the 2025 – 2030 compliance deadlines', [])
    expect(range.clauses).toHaveLength(1)
    expect(range.act).toBe('deadline')

    // Splits 3-clause compound questions cleanly
    const three = parseQuestion('What is ML-KEM; how does it work; and why did NIST standardize it', [
      { text: 'ml kem', ids: ['ALG:ML-KEM'] },
    ])
    expect(three.clauses).toHaveLength(3)
    expect(three.clauses[0].act).toBe('definition')
    expect(three.clauses[1].act).toBe('mechanism')
  })

  it('handles Loop 4 grammatical pronoun binding, or-elaboration merging, metricsRequested, 3-digit versions, and safety-before-relative-capability', () => {
    // Pronoun in subject position binds to prevSubjects even when clause has object entities (Q12)
    const q12 = parseQuestion('What is ML-KEM and how does it replace RSA and ECDH', [
      { text: 'ml kem', ids: ['ALG:ML-KEM'] },
      { text: 'rsa', ids: ['ALG:RSA'] },
      { text: 'ecdh', ids: ['ALG:ECDH'] },
    ])
    expect(q12.clauses[1].subject.map((s) => s.text)).toEqual(['ml kem'])
    expect(q12.clauses[1].objects.map((o) => o.text)).toEqual(['rsa', 'ecdh'])

    // "Is X safe ... or does Y break it?" stays 1 clause (Q05)
    const q05 = parseQuestion("Is AES-256 safe against quantum computers or does Grover's algorithm break it?", [
      { text: 'aes 256', ids: ['assessment:aes-256'] },
      { text: 'grover', ids: ['GL:grovers-algorithm'] },
    ])
    expect(q05.clauses).toHaveLength(1)
    expect(q05.act).toBe('yes_no_safety')
    expect(q05.subject.map((s) => s.text)).toEqual(['aes 256'])

    // Metrics projection
    const sz = parseQuestion('What are the public key and ciphertext sizes of ML-KEM-512?', [
      { text: 'public key', ids: ['GL:public-key'] },
      { text: 'ciphertext', ids: ['GL:ciphertext'] },
      { text: 'ml kem 512', ids: ['ALG:ml-kem-512'] },
    ])
    expect(sz.clauses[0].metricsRequested).toEqual(['pk', 'ct'])

    // 3-digit product version (Chrome 150) without confusing parameter-set numbers
    const chrome = parseQuestion('Does Chrome 150 support ML-DSA?', [
      { text: 'chrome', ids: ['PRD:google-chrome'] },
      { text: 'ml dsa', ids: ['ALG:ML-DSA'] },
    ])
    expect(chrome.qualifiers.version).toBe('150')

    // Relative-clause capability verb does not hijack a safety question
    const rel = parseQuestion('Is AES-256 safe for systems that run TLS 1.3?', [
      { text: 'aes 256', ids: ['assessment:aes-256'] },
      { text: 'tls 1 3', ids: ['GL:tls-1-3'] },
    ])
    expect(rel.act).toBe('yes_no_safety')

    // Migration advice ("Should we switch from ...") is recommendation, not yes_no_safety
    const adv = parseQuestion('Should we switch from AES-128 to AES-256 right now?', [
      { text: 'aes 128', ids: ['assessment:aes-128'] },
      { text: 'aes 256', ids: ['assessment:aes-256'] },
    ])
    expect(adv.act).toBe('recommendation')

    // P1-4: Predicate-cue glossary term ("quantum resistant") is NOT masked as an entity slot
    const q06 = parseQuestion('Is SHA-256 quantum resistant?', [
      { text: 'sha 256', ids: ['assessment:sha-256', 'GL:sha-256'] },
      { text: 'quantum resistant', ids: ['GL:quantum-resistant'] },
    ])
    expect(q06.act).toBe('yes_no_safety')
    expect(q06.subject.map((s) => s.text)).toEqual(['sha 256'])

    // P1-5: Contiguous modifier + head noun ("NSA CNSA 2.0") keeps head noun as subject
    const q21 = parseQuestion('What is NSA CNSA 2.0 and what are its compliance deadlines?', [
      { text: 'nsa', ids: ['VND:nsa'] },
      { text: 'cnsa 2 0', ids: ['CMP:CNSA-2', 'GL:cnsa-2-0'] },
    ])
    expect(q21.clauses).toHaveLength(2)
    expect(q21.clauses[0].act).toBe('definition')
    expect(q21.clauses[0].subject.map((s) => s.text)).toEqual(['cnsa 2 0'])
    expect(q21.clauses[1].act).toBe('deadline')
    expect(q21.clauses[1].subject.map((s) => s.text)).toEqual(['cnsa 2 0'])

    // Comma-separated list ("FIPS 203, FIPS 204, and FIPS 205") preserves all 3 subjects
    const q11 = parseQuestion('What are FIPS 203, FIPS 204, and FIPS 205?', [
      { text: 'fips 203', ids: ['LIB:FIPS 203', 'GL:fips-203'] },
      { text: 'fips 204', ids: ['LIB:FIPS 204', 'GL:fips-204'] },
      { text: 'fips 205', ids: ['LIB:FIPS 205', 'GL:fips-205'] },
    ])
    expect(q11.subject.map((s) => s.text)).toEqual(['fips 203', 'fips 204', 'fips 205'])

    // P1-2: Bare "size" without a key/signature/ciphertext anchor is NOT size_metric
    const qubits = parseQuestion('What size quantum computer is needed to break RSA-2048?', [
      { text: 'rsa 2048', ids: ['ALG:rsa-2048'] },
    ])
    expect(qubits.act).not.toBe('size_metric')

    // P1-4: Time-bounded safety question without "will" is still a future prediction
    const until2035 = parseQuestion('Is ECC safe until 2035?', [
      { text: 'ecc', ids: ['ALG:ECC'] },
    ])
    expect(until2035.isFuturePrediction).toBe(true)
  })
})
