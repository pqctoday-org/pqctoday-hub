// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { isThreatScenario } from '../data/threatRecordTypes'
import type { ComplianceFramework } from '../data/complianceData'
import type { ThreatData } from '../data/threatsData'
import type { LibraryItem } from '../data/libraryData'
import {
  applicableFrameworks,
  applicableLibraryDocs,
  applicableThreats,
  coversEverySector,
  groupByTier,
  isProfileEmpty,
  reviewedAllSectorAnswer,
  type UserProfile,
} from './applicabilityEngine'

// ── Test fixtures ────────────────────────────────────────────────────────

function makeFramework(overrides: Partial<ComplianceFramework> = {}): ComplianceFramework {
  return {
    id: 'TEST',
    label: 'Test Framework',
    description: '',
    industries: [],
    countries: [],
    requiresPQC: true,
    pqcRequirement: 'yes',
    deadline: 'Ongoing',
    deadlinePhase: 'ongoing',
    notes: '',
    enforcementBody: 'Test',
    libraryRefs: [],
    timelineRefs: [],
    bodyType: 'compliance_framework',
    ...overrides,
  }
}

function makeThreat(overrides: Partial<ThreatData> = {}): ThreatData {
  return {
    industry: 'Government / Defense',
    threatId: 'GOV-001',
    description: '',
    criticality: 'High',
    cryptoAtRisk: '',
    pqcReplacement: '',
    mainSource: '',
    sourceUrl: '',
    relatedModules: [],
    ...overrides,
  }
}

// ── isProfileEmpty ───────────────────────────────────────────────────────

describe('isProfileEmpty', () => {
  it('returns true when all fields are unset', () => {
    expect(isProfileEmpty({ industry: null, country: null, region: null })).toBe(true)
  })

  it('returns true when only "Other"/"Global"/"global" placeholders are set', () => {
    expect(isProfileEmpty({ industry: 'Other', country: 'Global', region: 'global' })).toBe(true)
  })

  it('returns false when industry is set', () => {
    expect(isProfileEmpty({ industry: 'Finance', country: null })).toBe(false)
  })

  it('returns false when country is set', () => {
    expect(isProfileEmpty({ industry: null, country: 'Australia' })).toBe(false)
  })

  it('returns false when region is set', () => {
    expect(isProfileEmpty({ industry: null, country: null, region: 'apac' })).toBe(false)
  })
})

// ── applicableFrameworks — tier classification ──────────────────────────

describe('applicableFrameworks — tier classification', () => {
  const auGovProfile: UserProfile = {
    industry: 'Government & Defense',
    country: 'Australia',
    region: 'apac',
  }

  it('returns [] when profile is empty', () => {
    const fw = makeFramework({ countries: ['Australia'], industries: ['Government & Defense'] })
    expect(applicableFrameworks({ industry: null, country: null }, [fw])).toEqual([])
  })

  it('classifies country+industry match with domestic regulator as Mandatory', () => {
    const fw = makeFramework({
      id: 'ASD-ISM',
      countries: ['Australia'],
      industries: ['Government & Defense'],
      enforcementBody: 'ASD',
      bindingStatus: 'mandatory_for_scope',
      bindingBasis: 'ISM control 1917',
    })
    const [result] = applicableFrameworks(auGovProfile, [fw])
    expect(result?.tier).toBe('mandatory')
    expect(result?.reason).toMatch(/Binding for its stated scope/)
  })

  it('does not turn domestic guidance into a mandatory obligation', () => {
    const fw = makeFramework({
      countries: ['Australia'],
      industries: ['Government & Defense'],
      enforcementBody: 'ASD',
      bindingStatus: 'recommendation',
      bindingBasis: 'Advisory publication',
    })
    const [result] = applicableFrameworks(auGovProfile, [fw])
    expect(result?.tier).toBe('advisory')
    expect(result?.reason).toMatch(/not a binding obligation/)
  })

  it('classifies country+industry match with foreign Five-Eyes regulator as Recognized', () => {
    // FIPS-140-3 has Australia in its country list but enforcementBody=NIST
    // (foreign). NIST is in the Five Eyes body set → Recognized + affinity reason.
    const fw = makeFramework({
      id: 'FIPS-140-3',
      countries: ['United States', 'Canada', 'Australia'],
      industries: ['Government & Defense', 'Finance & Banking', 'Technology'],
      enforcementBody: 'NIST',
    })
    const [result] = applicableFrameworks(auGovProfile, [fw])
    expect(result?.tier).toBe('recognized')
    expect(result?.reason).toMatch(/Five Eyes relevance/)
    expect(result?.reason).toContain('NIST')
    expect(result?.reason).toContain('United States')
    expect(result?.reason).not.toContain('recognized in Australia')
  })

  it('does not infer foreign authority status from an unmatched body name', () => {
    // NATO is not in the initial organization registry. An absent match is a
    // metadata gap, not evidence that the source is either foreign or an authority.
    const fw = makeFramework({
      id: 'NATO-4774',
      countries: ['United States', 'European Union', 'Canada', 'Czech Republic', 'Australia'],
      industries: ['Government & Defense'],
      enforcementBody: 'NATO',
    })
    const [result] = applicableFrameworks(auGovProfile, [fw])
    expect(result?.tier).toBe('recognized')
    expect(result?.reason).toMatch(/Source relationship not yet classified \(NATO\)/)
    expect(result?.reason).not.toMatch(/Foreign authority/)
    expect(result?.reason).not.toMatch(/Five Eyes/)
  })

  it('treats NIST NCCoE as domestic US technical guidance, not a foreign authority', () => {
    const fw = makeFramework({
      id: 'NIST-NCCOE-PQC',
      countries: ['United States'],
      industries: ['Technology'],
      enforcementBody: 'NIST NCCoE',
      bodyType: 'technical_standard',
      bindingStatus: 'draft',
    })
    const [result] = applicableFrameworks({ country: 'United States', industry: 'Technology' }, [
      fw,
    ])
    expect(result?.tier).toBe('advisory')
    expect(result?.reason).toBe(
      'Domestic technical guidance from NIST NCCoE — draft, not an adopted obligation'
    )
    expect(result?.sourceContext).toMatchObject({
      organizationId: 'us-nist-nccoe',
      relationship: 'domestic',
      organizationKind: 'government_agency',
    })
  })

  it('treats the full CISA name as domestic US recommendation guidance', () => {
    const fw = makeFramework({
      id: 'US-CISA-PQC-PRODUCT-CATEGORIES',
      countries: ['United States'],
      industries: ['Technology'],
      enforcementBody: 'Cybersecurity and Infrastructure Security Agency (CISA)',
      bodyType: 'regulatory_body',
      bindingStatus: 'recommendation',
    })
    const [result] = applicableFrameworks({ country: 'United States', industry: 'Technology' }, [
      fw,
    ])
    expect(result?.tier).toBe('advisory')
    expect(result?.reason).toContain('Domestic government guidance')
    expect(result?.reason).toContain('recommendation, not a binding obligation')
    expect(result?.reason).not.toMatch(/foreign/i)
    expect(result?.reason).not.toContain('recognized in United States')
  })

  it.each([
    [
      'National Information Assurance Partnership (NIAP), NSA',
      'certification_body' as const,
      'evaluation scheme source',
    ],
    ['AICPA', 'compliance_framework' as const, 'professional source'],
    ['NIST; SRI International', 'industry_alliance' as const, 'industry consortium source'],
  ])('keeps confirmed US source %s domestic and type-aware', (body, bodyType, role) => {
    const fw = makeFramework({
      countries: ['United States'],
      industries: ['Technology'],
      enforcementBody: body,
      bodyType,
      bindingStatus: 'informational',
    })
    const [result] = applicableFrameworks({ country: 'United States', industry: 'Technology' }, [
      fw,
    ])
    expect(result?.reason).toContain(`Domestic ${role}`)
    expect(result?.reason).not.toMatch(/foreign/i)
  })

  it('describes CCRA as an international arrangement rather than a foreign authority', () => {
    const fw = makeFramework({
      id: 'CCRA',
      countries: ['United States'],
      industries: ['Technology'],
      enforcementBody:
        'Common Criteria Recognition Arrangement (CCRA) members including ASD, CSE, ANSSI, BSI, IPA, NCCSA, GCSB, NSRI, MAP/CCN, FMV, NCSC, NSA/NIST',
      bodyType: 'technical_standard',
      bindingStatus: 'informational',
    })
    const [result] = applicableFrameworks({ country: 'United States', industry: 'Technology' }, [
      fw,
    ])
    expect(result?.reason).toMatch(/^International recognition arrangement/)
    expect(result?.reason).not.toMatch(/foreign authority/i)
  })

  it('suppresses same-country single-industry standard for wrong sector (no cross-border noise)', () => {
    // APRA CPS 234 is Australian Finance. An AU Government user should NOT see it —
    // same-country, industry-specific, wrong sector is suppressed to reduce noise.
    const fw = makeFramework({
      id: 'APRA-CPS-234',
      countries: ['Australia'],
      industries: ['Finance & Banking'],
      enforcementBody: 'APRA',
    })
    const results = applicableFrameworks(auGovProfile, [fw])
    expect(results).toHaveLength(0)
  })

  it('classifies global standard for matching industry as Advisory', () => {
    const fw = makeFramework({
      id: 'ISO-IEC-18033',
      countries: ['Global'],
      industries: ['Government & Defense'],
      enforcementBody: 'ISO',
    })
    const [result] = applicableFrameworks(auGovProfile, [fw])
    expect(result?.tier).toBe('advisory')
  })

  it('omits APAC peer (e.g. Japan/Finance) when explicit country differs', () => {
    // With country=Australia set, region fallback is OFF — Japan/Finance has
    // no country or industry overlap, so engine returns no match.
    const fw = makeFramework({
      id: 'JP-FIN',
      countries: ['Japan'],
      industries: ['Finance & Banking'],
    })
    expect(applicableFrameworks(auGovProfile, [fw])).toEqual([])
  })

  it('omits APAC peer with non-matching industry even when only region is set', () => {
    // Tightened engine: a region-only weak signal without industry match is
    // intentionally dropped to keep the panel signal-dense for executives.
    const apacOnly: UserProfile = {
      industry: 'Government & Defense',
      country: null,
      region: 'apac',
    }
    const fw = makeFramework({
      id: 'JP-FIN',
      countries: ['Japan'],
      industries: ['Finance & Banking'],
    })
    expect(applicableFrameworks(apacOnly, [fw])).toEqual([])
  })

  it('omits items with no country or industry overlap', () => {
    const fw = makeFramework({
      id: 'BR-FIN',
      countries: ['Brazil'],
      industries: ['Finance & Banking'],
    })
    expect(applicableFrameworks(auGovProfile, [fw])).toEqual([])
  })

  it('uses EU member fallback for European Union framework with EU-level body', () => {
    const fw = makeFramework({
      id: 'EU-NIS2',
      countries: ['European Union'],
      industries: ['Critical Infrastructure'],
      enforcementBody: 'ENISA/EU Member States',
      bindingStatus: 'binding',
      bindingBasis: 'Directive (EU) 2022/2555',
    })
    const frenchProfile: UserProfile = {
      industry: 'Critical Infrastructure',
      country: 'France',
      region: 'eu',
    }
    const [result] = applicableFrameworks(frenchProfile, [fw])
    expect(result?.tier).toBe('mandatory')
  })

  it('omits region-fallback items without explicit industry match (tighter engine)', () => {
    // Tightened engine: region match alone (without a directIndustryMatch) no
    // longer fires — items are filtered out instead of being shown as advisory
    // noise. This is what reduces the executive panel from 396 → ~32 items.
    const fw = makeFramework({
      id: 'JP-CRYPTREC',
      countries: ['Japan'],
      industries: [],
    })
    const apacOnly: UserProfile = { industry: null, country: null, region: 'apac' }
    expect(applicableFrameworks(apacOnly, [fw])).toEqual([])
  })

  it('matches MENA-country framework when profile region is mena', () => {
    const fw = makeFramework({
      id: 'IL-NCD-PQC',
      countries: ['Israel'],
      industries: ['Government & Defense'],
      enforcementBody: 'INCD',
      bindingStatus: 'mandatory_for_scope',
      bindingBasis: 'Government directive',
    })
    const ilProfile: UserProfile = {
      industry: 'Government & Defense',
      country: 'Israel',
      region: 'mena',
    }
    const [result] = applicableFrameworks(ilProfile, [fw])
    // Region: 'mena' must be accepted by the engine (no fallthrough to null).
    // Tier promotes to binding because the reviewed scope and basis are present.
    expect(result).toBeDefined()
    expect(result?.tier).toBe('mandatory')
  })
})

// ── applicableThreats ────────────────────────────────────────────────────

describe('applicableThreats', () => {
  const auGovProfile: UserProfile = {
    industry: 'Government / Defense',
    country: 'Australia',
    region: 'apac',
  }

  it('returns attack scenarios only, never a background record', () => {
    const guidance = makeThreat({
      threatId: 'AUS-GOV-002',
      industry: 'Government / Defense',
      recordType: 'educational guidance',
    })
    expect(applicableThreats(auGovProfile, [guidance])).toEqual([])
    const published = applicableThreats({ industry: 'Finance & Banking', country: null })
    expect(published.length).toBeGreaterThan(0)
    for (const r of published) expect(isThreatScenario(r.item), r.item.threatId).toBe(true)
  })

  it('classifies AUS-GOV-001 as Recognized for AU government profile', () => {
    // Threats have no enforcement-body authority concept (their `mainSource`
    // is a citation, not a regulator), so country+industry match tops out at
    // Recognized — Mandatory is reserved for frameworks with a domestic
    // regulator. The For-You view still surfaces these as country-specific.
    const t = makeThreat({ threatId: 'AUS-GOV-001', industry: 'Government / Defense' })
    const [result] = applicableThreats(auGovProfile, [t])
    expect(result?.tier).toBe('recognized')
  })

  it('classifies generic GOV-001 (no country prefix) as Advisory by industry', () => {
    // No country prefix → countryUniversal=true (treated as Global). Industry
    // match + global scope → Advisory tier.
    const t = makeThreat({ threatId: 'GOV-001', industry: 'Government / Defense' })
    const [result] = applicableThreats(auGovProfile, [t])
    expect(result?.tier).toBe('advisory')
    expect(result?.reason).toMatch(/Government \/ Defense/)
  })

  it('omits threats for unrelated countries and industries', () => {
    const t = makeThreat({ threatId: 'USA-AERO-001', industry: 'Aerospace / Aviation' })
    expect(applicableThreats(auGovProfile, [t])).toEqual([])
  })
})

// ── Sector-vocabulary industry matching (regression, 2026-08-13) ─────────

describe('industry matching via the shared sector vocabulary', () => {
  // CHARACTERIZATION, not a regression. An earlier analysis claimed a
  // Telecommunications profile could not reach the GSMA/3GPP rows (all tagged
  // 'Information Technology') because expandIndustriesForMatching breaks on the
  // first matching NAICS_2DIGIT_TO_FREEFORM group and 'Information Technology'
  // contains 'Technology' (group '54'). That was wrong: the analysis was
  // simulated in a language that preserves insertion order, but JS iterates
  // integer-like object keys in ASCENDING NUMERIC order — so '51', which holds
  // 'Telecommunications', is reached before '54'. This test pins the behaviour
  // so the claim cannot be re-made without evidence.
  it('a Telecommunications profile reaches Information-Technology-tagged rows', () => {
    const gsma = makeFramework({
      id: 'gsma-pq-03',
      label: 'GSMA PQ.03: Post Quantum Cryptography Guidelines',
      industries: ['Information Technology'],
    })
    const results = applicableFrameworks({ industry: 'Telecommunications', country: null }, [gsma])
    expect(results.map((r) => r.item.id)).toEqual(['gsma-pq-03'])
  })

  // REAL defect, verified by sabotage: Automotive, Aerospace and
  // Retail & E-Commerce appear in no NAICS_2DIGIT_TO_FREEFORM group at all, so
  // 'Retail Trade' rows were unreachable from a Retail & E-Commerce profile.
  it('reaches sector rows for industries that had no NAICS alias group', () => {
    const retail = makeFramework({ id: 'RETAIL', industries: ['Retail Trade'] })
    const results = applicableFrameworks({ industry: 'Retail & E-Commerce', country: null }, [
      retail,
    ])
    expect(results.map((r) => r.item.id)).toEqual(['RETAIL'])
  })

  // The Industry Landscape tile passes its own label straight through rather
  // than maintaining a 23rd private vocabulary.
  it('accepts an industry-landscape label directly', () => {
    const hipaa = makeFramework({ id: 'HIPAA', industries: ['Healthcare & Life Sciences'] })
    const results = applicableFrameworks(
      { industry: 'Healthcare / Pharmaceutical', country: null },
      [hipaa]
    )
    expect(results.map((r) => r.item.id)).toEqual(['HIPAA'])
  })

  // The widening must not make unrelated sectors match each other.
  it('does not match across unrelated sectors', () => {
    const energy = makeFramework({ id: 'ENERGY', industries: ['Energy & Utilities'] })
    expect(
      applicableFrameworks({ industry: 'Healthcare / Pharmaceutical', country: null }, [energy])
    ).toEqual([])
  })
})

// ── Library documents read their industry tags as the data holds them ─────

describe('applicableLibraryDocs — industry tags are the industry landscape names', () => {
  const doc = (applicableIndustries: string[]): LibraryItem =>
    ({
      referenceId: 'LIB-TEST',
      applicableIndustries,
      regionScope: 'US',
      authorsOrOrganization: 'Test',
    }) as unknown as LibraryItem
  const reach = (industry: string, tags: string[]) =>
    applicableLibraryDocs({ industry, country: 'United States' }, [doc(tags)]).map((r) => r.tier)

  it('matches a reader whose sector the tag names, through the sector vocabulary', () => {
    expect(reach('Technology', ['Cloud Computing / Data Centers'])).toEqual(['recognized'])
    expect(reach('Finance & Banking', ['Cryptocurrency / Blockchain'])).toEqual(['recognized'])
    expect(reach('Healthcare', ['Healthcare / Pharmaceutical'])).toEqual(['recognized'])
  })

  it('keeps a sector-specific document away from a reader in another sector', () => {
    expect(reach('Finance & Banking', ['Education / Research'])).toEqual([])
  })

  it('treats a document tagged only with the all-industry label as relevant to every sector', () => {
    expect(reach('Healthcare', ['Cross-Industry'])).toEqual(['recognized'])
  })
})

// ── Countries and regions are read from the jurisdictions registry ────────

describe('country and region matching reads the jurisdictions registry', () => {
  it('matches an ISO-coded document to a reader who picked the country by name, for any registry country', () => {
    const doc = {
      referenceId: 'LIB-IT',
      applicableIndustries: [],
      regionScope: 'IT',
      authorsOrOrganization: 'Test',
    } as unknown as LibraryItem
    const results = applicableLibraryDocs({ industry: null, country: 'Italy' }, [doc])
    expect(results.map((r) => r.item.referenceId)).toEqual(['LIB-IT'])
  })

  it('puts every registry country of a region in that region, not only a short list', () => {
    const fw = makeFramework({
      id: 'TH',
      countries: ['Thailand'],
      industries: ['Technology'],
    })
    const results = applicableFrameworks(
      { industry: 'Technology', country: null, region: 'apac' },
      [fw]
    )
    expect(results.map((r) => r.item.id)).toEqual(['TH'])
  })

  it('treats Israel as a Middle East country, not a European one', () => {
    const fw = makeFramework({ id: 'IL', countries: ['Israel'], industries: ['Technology'] })
    expect(
      applicableFrameworks({ industry: 'Technology', country: null, region: 'mena' }, [fw]).length
    ).toBe(1)
    expect(
      applicableFrameworks({ industry: 'Technology', country: null, region: 'eu' }, [fw])
    ).toEqual([])
  })
})

// ── groupByTier ──────────────────────────────────────────────────────────

describe('groupByTier', () => {
  it('groups results by tier with stable empty buckets', () => {
    const fw1 = makeFramework({
      countries: ['Australia'],
      industries: ['Government & Defense'],
      enforcementBody: 'ASD',
      bindingStatus: 'mandatory_for_scope',
      bindingBasis: 'ISM control 1917',
    })
    // Same-country, single-industry item for a different sector is now suppressed
    // (not emitted as cross-border) to avoid noise — e.g. HIPAA for a Finance profile.
    const fw2 = makeFramework({
      countries: ['Australia'],
      industries: ['Finance & Banking'],
      enforcementBody: 'APRA',
    })
    const profile: UserProfile = { industry: 'Government & Defense', country: 'Australia' }
    const results = applicableFrameworks(profile, [fw1, fw2])
    const grouped = groupByTier(results)
    expect(grouped.mandatory).toHaveLength(1)
    expect(grouped['cross-border']).toHaveLength(0)
    expect(grouped.recognized).toEqual([])
    expect(grouped.advisory).toEqual([])
    expect(grouped.informational).toEqual([])
  })
})

// ── relevance versus legal coverage ──────────────────────────────────────

describe('applicableFrameworks — sector tags are relevance, not legal scope', () => {
  const threeSectorBinding = (overrides: Partial<ComplianceFramework> = {}) =>
    makeFramework({
      id: 'US-AGENCY-RULE',
      countries: ['United States'],
      industries: ['Government & Defense', 'Information Technology', 'Finance & Insurance'],
      enforcementBody: 'NIST',
      bindingStatus: 'mandatory_for_scope',
      bindingBasis: 'Agency rule, federal agencies only',
      ...overrides,
    })

  it('does not make a three-sector record binding for a reader whose sector is not tagged', () => {
    const healthcare: UserProfile = {
      industry: 'Healthcare & Life Sciences',
      country: 'United States',
      region: 'americas',
    }
    const [result] = applicableFrameworks(healthcare, [threeSectorBinding()])
    // Still shown as relevant to the country...
    expect(result).toBeDefined()
    // ...but not presented as binding on this reader.
    expect(result?.tier).not.toBe('mandatory')
    expect(result?.reason).toMatch(/check its stated scope/i)
  })

  it('keeps the mandatory tier when the reader sector is one of the record tags', () => {
    const finance: UserProfile = {
      industry: 'Finance & Insurance',
      country: 'United States',
      region: 'americas',
    }
    const [result] = applicableFrameworks(finance, [threeSectorBinding()])
    expect(result?.tier).toBe('mandatory')
  })

  it('reaches the mandatory tier for an untagged sector only through an explicit reviewed all-sector flag', () => {
    const healthcare: UserProfile = {
      industry: 'Healthcare & Life Sciences',
      country: 'United States',
      region: 'americas',
    }
    const reviewed = threeSectorBinding({
      allSectorsReviewed: true,
    } as Partial<ComplianceFramework>)
    const [result] = applicableFrameworks(healthcare, [reviewed])
    expect(result?.tier).toBe('mandatory')
  })

  it('does not make a record with no sector tags binding without the reviewed flag', () => {
    const anySector: UserProfile = {
      industry: 'Healthcare & Life Sciences',
      country: 'United States',
      region: 'americas',
    }
    const [result] = applicableFrameworks(anySector, [threeSectorBinding({ industries: [] })])
    expect(result?.tier).not.toBe('mandatory')
  })
  it('keeps GDPR in the mandatory tier for a sector outside its tags, because its scope clause is not sector-based', () => {
    const gdpr = threeSectorBinding({
      id: 'GDPR',
      countries: ['European Union'],
      industries: ['Healthcare & Life Sciences', 'Information Technology', 'Finance & Insurance'],
      enforcementBody: 'European Commission',
      bindingBasis: 'Regulation (EU) 2016/679',
    })
    const government: UserProfile = {
      industry: 'Government & Defense',
      country: 'France',
      region: 'eu',
    }
    const [result] = applicableFrameworks(government, [gdpr])
    expect(result?.tier).toBe('mandatory')
    // The same record under another id is not covered by that review.
    const [other] = applicableFrameworks(government, [{ ...gdpr, id: 'OTHER-3-SECTOR-LAW' }])
    expect(other?.tier).not.toBe('mandatory')
  })
})

describe('applicableFrameworks — the reviewed all-sector answer decides when it is filled in', () => {
  const bank: UserProfile = {
    industry: 'Healthcare & Life Sciences',
    country: 'United States',
    region: 'americas',
  }
  const threeTags = ['Government & Defense', 'Information Technology', 'Finance & Insurance']

  it('yes covers every sector even with a single sector tag', () => {
    const fw = makeFramework({
      id: 'ALL-YES',
      countries: ['United States'],
      industries: ['Finance & Insurance'],
      allSectorsReviewed: true,
      enforcementBody: 'NIST',
      bindingStatus: 'mandatory_for_scope',
      bindingBasis: 'Agency rule, federal agencies only',
    })
    expect(coversEverySector(fw)).toBe(true)
    const [result] = applicableFrameworks(bank, [fw])
    expect(result?.item.id).toBe('ALL-YES')
    expect(result?.tier).toBe('mandatory')
  })

  it('no does not cover a sector outside its tags, even with three tags', () => {
    const fw = makeFramework({
      id: 'ALL-NO',
      countries: ['United States'],
      industries: threeTags,
      allSectorsReviewed: false,
      enforcementBody: 'NIST',
      bindingStatus: 'binding',
      bindingBasis: 'Agency rule',
    })
    expect(coversEverySector(fw)).toBe(false)
    // Dropped for a sector outside its tags. The three-tag count used to keep it as
    // 'cross-border', so asserting the record is gone is what separates the two rules.
    expect(applicableFrameworks(bank, [fw])).toEqual([])
  })

  it('no still shows the record to a sector inside its tags', () => {
    const fw = makeFramework({
      id: 'ALL-NO-INSIDE',
      countries: ['United States'],
      industries: [...threeTags, 'Healthcare & Life Sciences'],
      allSectorsReviewed: false,
      enforcementBody: 'NIST',
      bindingStatus: 'binding',
      bindingBasis: 'Agency rule',
    })
    const [result] = applicableFrameworks(bank, [fw])
    expect(result?.tier).toBe('mandatory')
  })

  it('blank keeps the sector-tag count: three tags cover every sector, one tag does not', () => {
    const three = makeFramework({ id: 'BLANK-3', industries: threeTags })
    const one = makeFramework({ id: 'BLANK-1', industries: ['Finance & Insurance'] })
    expect(three.allSectorsReviewed).toBeUndefined()
    expect(coversEverySector(three)).toBe(true)
    expect(coversEverySector(one)).toBe(false)
  })

  it('blank with no sector tags still covers every sector, as before', () => {
    expect(coversEverySector(makeFramework({ industries: [] }))).toBe(true)
  })

  it('a record on the reviewed list covers every sector while its cell is blank, whatever its tag count', () => {
    // The list and the tag fallback are one decision: trimming GDPR to a single tag must not
    // make it a one-sector framework while the engine still lists it as reviewed.
    const trimmed = makeFramework({ id: 'GDPR', industries: ['Finance & Insurance'] })
    expect(reviewedAllSectorAnswer(trimmed)).toBe(true)
    expect(coversEverySector(trimmed)).toBe(true)
    const government: UserProfile = {
      industry: 'Government & Defense',
      country: 'France',
      region: 'eu',
    }
    const gdpr = makeFramework({
      id: 'GDPR',
      countries: ['European Union'],
      industries: ['Finance & Insurance'],
      enforcementBody: 'European Commission',
      bindingStatus: 'binding',
      bindingBasis: 'Regulation (EU) 2016/679',
    })
    const [result] = applicableFrameworks(government, [gdpr])
    expect(result?.tier).toBe('mandatory')
  })

  it('a filled cell overrides the reviewed list, and other ids have no list entry', () => {
    expect(reviewedAllSectorAnswer(makeFramework({ id: 'GDPR', allSectorsReviewed: false }))).toBe(
      false
    )
    expect(reviewedAllSectorAnswer(makeFramework({ id: 'X-1', allSectorsReviewed: true }))).toBe(
      true
    )
    expect(reviewedAllSectorAnswer(makeFramework({ id: 'X-1' }))).toBeUndefined()
    expect(
      coversEverySector(makeFramework({ id: 'GDPR', industries: ['A'], allSectorsReviewed: false }))
    ).toBe(false)
  })

  it('GDPR keeps the mandatory tier while its cell is blank, and loses it when the cell says no', () => {
    const gdpr = makeFramework({
      id: 'GDPR',
      countries: ['European Union'],
      industries: ['Healthcare & Life Sciences', 'Information Technology', 'Finance & Insurance'],
      enforcementBody: 'European Commission',
      bindingStatus: 'binding',
      bindingBasis: 'Regulation (EU) 2016/679',
    })
    const government: UserProfile = {
      industry: 'Government & Defense',
      country: 'France',
      region: 'eu',
    }
    const [blank] = applicableFrameworks(government, [gdpr])
    expect(blank?.tier).toBe('mandatory')
    const [no] = applicableFrameworks(government, [{ ...gdpr, allSectorsReviewed: false }])
    expect(no?.tier).not.toBe('mandatory')
  })
})
