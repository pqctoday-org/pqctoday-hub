// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import {
  computeExactMatchScore,
  disambiguateDuplicateTitles,
  expandPunctuatedQuery,
  formatSearchSnippet,
  isExcludedByProvenance,
  matchesGlossaryQuery,
  normalizeSearchKey,
  rankGlossaryTerms,
  sanitizeChunkProvenance,
  sortGlossaryDefault,
  stripLeakedCodeLines,
} from './searchRanking'

describe('searchRanking — provenance filtering & sanitization', () => {
  it('excludes fixture, test, spec, mock, and stub files by provenance', () => {
    expect(
      isExcludedByProvenance({
        id: 'mc-data-pcicertification-pcilistingfixture',
        source: 'module-content',
        title: 'PCI Certification — pciListingFixture (data)',
        metadata: {
          component: 'pciListingFixture',
          filePath: 'PciCertification/data/pciListingFixture.ts',
        },
      })
    ).toBe(true)

    expect(
      isExcludedByProvenance({
        id: 'mc-test',
        source: 'module-content',
        title: 'Something — Foo.test',
        metadata: { filePath: 'Foo/components/Foo.test.tsx' },
      })
    ).toBe(true)
  })

  it('keeps legitimate cryptographic test vectors and technical identifiers untouched', () => {
    const vectorChunk = {
      id: 'mc-data-hybridcrypto-hpketestvectors',
      source: 'module-content',
      title: 'Hybrid Cryptography — hpkeTestVectors (data)',
      content:
        'Module: Hybrid Cryptography\nData: hpkeTestVectors\n\nX25519MLKEM768 with --provider default',
      metadata: {
        component: 'hpkeTestVectors',
        filePath: 'HybridCrypto/data/hpkeTestVectors.ts',
      },
    }
    expect(isExcludedByProvenance(vectorChunk)).toBe(false)
    const sanitized = sanitizeChunkProvenance(vectorChunk)
    expect(sanitized.title).toBe('Hybrid Cryptography — Reference')
    expect(sanitized.content).toContain('X25519MLKEM768')
    expect(sanitized.content).toContain('--provider')
    expect(sanitized.content).not.toContain('hpkeTestVectors')
  })

  it('strips leaked React component identifiers from module-content using metadata.component', () => {
    const chunk = {
      id: 'mc-hsmpqc-hsmpqcintroduction-0',
      source: 'module-content',
      title: 'HSM & PQC Operations — HsmPqcIntroduction',
      content:
        'Module: HSM & PQC Operations\nComponent: HsmPqcIntroduction\n\nA Hardware Security Module (HSM) protects keys.',
      metadata: {
        module: 'HsmPqc',
        component: 'HsmPqcIntroduction',
        filePath: 'HsmPqc/components/HsmPqcIntroduction.tsx',
      },
    }
    const sanitized = sanitizeChunkProvenance(chunk)
    expect(sanitized.title).toBe('HSM & PQC Operations — Introduction')
    expect(sanitized.content).not.toContain('HsmPqcIntroduction')
    expect(sanitized.content).toContain('Hardware Security Module')
  })

  it('strips leaked JS/TS code lines such as "const launched =" from module-content chunks without metadata.component', () => {
    const chunk = {
      id: 'mc-apisecurityjwt-3b71fc8b-0',
      source: 'module-content',
      title: 'API Security & JWT — Overview',
      content:
        "Module: API Security & JWT\nSection: Overview\n\nopens any stage and is kept in the address. const launched = Boolean(readAlgorithmLaunch('api-security-jwt')) return (\nFull API Security & JWT workshop — real PQC signing (ML-DSA, SLH-DSA, composite) and HPKE-based ML-KEM JWE encryption.",
      metadata: {
        module: 'APISecurityJWT',
        filePath: 'APISecurityJWT/APISecurityJWTPlayground.tsx',
      },
    }
    const sanitized = sanitizeChunkProvenance(chunk)
    expect(sanitized.content).not.toContain('const launched =')
    expect(sanitized.content).not.toContain('readAlgorithmLaunch')
    expect(sanitized.content).toContain('Full API Security & JWT workshop')

    const snippet = formatSearchSnippet(chunk.content, 120)
    expect(snippet).not.toContain('const launched =')
    expect(snippet.startsWith('Full API Security & JWT workshop')).toBe(true)

    expect(
      stripLeakedCodeLines(
        'Keep X25519MLKEM768 with --provider default\nconst x = foo()\nKeep prose'
      )
    ).toBe('Keep X25519MLKEM768 with --provider default\nKeep prose')
  })
})

describe('searchRanking — exact match & acronym boost', () => {
  it('boosts exact KAT acronym above fuzzy/prefix person names', () => {
    const katScore = computeExactMatchScore(
      'KAT',
      {
        source: 'glossary',
        title: 'Known-Answer Test',
        content: 'Deterministic validation vector test.',
        metadata: { acronym: 'KAT' },
      },
      10
    )
    const natScore = computeExactMatchScore(
      'KAT',
      {
        source: 'leaders',
        title: 'Nat Sakimura',
        content: 'Leader in identity standards.',
        metadata: {},
      },
      30
    )
    const katieScore = computeExactMatchScore(
      'KAT',
      {
        source: 'leaders',
        title: 'Katie Arrington',
        content: 'Cybersecurity leader.',
        metadata: {},
      },
      30
    )
    expect(katScore).toBeGreaterThan(natScore)
    expect(katScore).toBeGreaterThan(katieScore)
  })

  it('normalizes punctuated standard queries without breaking TLS 1.3 or X25519MLKEM768', () => {
    expect(normalizeSearchKey('CSWP.39')).toBe('cswp 39')
    expect(expandPunctuatedQuery('CSWP.39')).toBe('CSWP 39')
    expect(expandPunctuatedQuery('TLS 1.3')).toBe('TLS 1.3')
    expect(expandPunctuatedQuery('X25519MLKEM768')).toBe('X25519MLKEM768')
    expect(expandPunctuatedQuery('--provider')).toBe('--provider')
  })
})

describe('searchRanking — duplicate title disambiguation', () => {
  it('appends source/assetClass/item suffixes to duplicate titles without dropping records', () => {
    const items = [
      {
        id: 'gov-maturity-FIPS-140-3-STANDARD-L3-assurance-1',
        source: 'governance-maturity',
        title:
          'FIPS 140-3 — Security Requirements for Cryptographic Modules — Tier 3 assurance requirement',
        content: 'Requirement: Ensure cryptographic modules employ Approved security functions.',
        metadata: { assetClass: 'all', pillar: 'assurance' },
      },
      {
        id: 'gov-maturity-FIPS-140-3-STANDARD-L3-assurance-2',
        source: 'governance-maturity',
        title:
          'FIPS 140-3 — Security Requirements for Cryptographic Modules — Tier 3 assurance requirement',
        content: 'Requirement: Procure and deploy validated cryptographic modules.',
        metadata: { assetClass: 'libraries', pillar: 'assurance' },
      },
      {
        id: 'library-FIPS-140-3',
        source: 'library',
        title: 'FIPS 140-3',
        content: 'Standard specification.',
      },
    ]

    const out = disambiguateDuplicateTitles(items)
    expect(out).toHaveLength(3)
    expect(out[0].title).toContain('(all · #1)')
    expect(out[1].title).toContain('(libraries · #2)')
    expect(out[2].title).toBe('FIPS 140-3')
    expect(new Set(out.map((o) => o.title)).size).toBe(3)
  })
})

describe('searchRanking — Glossary matching & ranking', () => {
  const sample = [
    {
      term: 'ACVP',
      acronym: 'Automated Cryptographic Validation Protocol',
      definition: 'Automated testing protocol used by CMVP for FIPS 140-3 algorithm validation.',
    },
    {
      term: 'CMVP',
      acronym: 'CMVP',
      definition: 'Cryptographic Module Validation Program run by NIST and CCCS.',
    },
    {
      term: 'FIPS 140-3',
      acronym: 'FIPS 140-3',
      definition: 'Security Requirements for Cryptographic Modules.',
    },
    {
      term: 'CSWP 39',
      acronym: 'NIST Cybersecurity White Paper 39',
      definition: 'Considerations for Achieving Crypto Agility.',
    },
  ]

  it('ranks CMVP and FIPS 140-3 ahead of ACVP', () => {
    const cmvpRanked = rankGlossaryTerms(sample, 'CMVP')
    expect(cmvpRanked[0].term).toBe('CMVP')

    const fipsRanked = rankGlossaryTerms(sample, 'FIPS 140-3')
    expect(fipsRanked[0].term).toBe('FIPS 140-3')
  })

  it('matches CSWP.39 against CSWP 39 and ranks it first', () => {
    const matched = sample.filter((t) =>
      matchesGlossaryQuery([t.term, t.acronym, t.definition], 'CSWP.39')
    )
    expect(matched.map((t) => t.term)).toContain('CSWP 39')
    expect(rankGlossaryTerms(matched, 'CSWP.39')[0].term).toBe('CSWP 39')
  })

  it('normalizes ".", "-", "/", and whitespace so FIPS-203 matches FIPS 203 and CSWP/39 matches CSWP 39', () => {
    const extended: { term: string; acronym?: string; definition: string }[] = [
      ...sample,
      {
        term: 'FIPS 203',
        definition: 'NIST standard defining ML-KEM.',
      },
    ]
    for (const q of ['FIPS-203', 'FIPS.203', 'FIPS/203', 'FIPS   203']) {
      const matched = extended.filter((t) =>
        matchesGlossaryQuery([t.term, t.acronym, t.definition], q)
      )
      expect(matched.map((t) => t.term)).toContain('FIPS 203')
      expect(rankGlossaryTerms(matched, q)[0].term).toBe('FIPS 203')
    }
    const slashMatched = extended.filter((t) =>
      matchesGlossaryQuery([t.term, t.acronym, t.definition], 'CSWP/39')
    )
    expect(rankGlossaryTerms(slashMatched, 'CSWP/39')[0].term).toBe('CSWP 39')
  })

  it('sorts foundational/beginner terms first for Curious Explorer when query is empty', () => {
    const items = [
      { term: '21 CFR Part 11', complexity: 'advanced' },
      { term: 'Quantum Computing', complexity: 'beginner', plainDefinition: 'Plain intro.' },
      { term: 'Algorithm Agility', complexity: 'beginner' },
      { term: 'FIPS 203', complexity: 'intermediate' },
    ]
    const curiousSorted = sortGlossaryDefault(items, 'curious')
    expect(curiousSorted.map((i) => i.term)).toEqual([
      'Quantum Computing',
      'Algorithm Agility',
      'FIPS 203',
      '21 CFR Part 11',
    ])

    const defaultSorted = sortGlossaryDefault(items, 'developer')
    expect(defaultSorted.map((i) => i.term)).toEqual([
      '21 CFR Part 11',
      'Algorithm Agility',
      'FIPS 203',
      'Quantum Computing',
    ])
  })
})
