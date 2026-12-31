// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { threatsData } from '@/data/threatsData'
import { INDUSTRY_TO_THREATS_MAP } from '@/data/assessmentReferenceData'
import { AVAILABLE_INDUSTRIES } from '@/hooks/assessmentData'
import { CITY_BUILDINGS } from './cityBuildings'
import { buildingThreats } from './cityThreats'
import { storyBuilding, storyById, THREAT_STORY } from './cityTour'
import {
  worldGlobeCountryHref,
  worldGlobeVendorHref,
  worldIndustryHref,
  worldLearnHref,
  worldLibraryHref,
  worldMechanismHref,
  worldProductHref,
  worldProtocolHref,
  worldRoleHref,
  worldThreatHref,
  worldToolHref,
  worldUseCaseHref,
} from './worldHref'
import {
  buildingForThreat,
  buildingForUseCase,
  knownIndustryTarget,
  targetForIndustry,
  targetForLearnModule,
  targetForLibraryRef,
  targetForMechanism,
  targetForProduct,
  targetForProtocol,
  targetForTool,
} from './worldLinks'
import {
  globeCountryName,
  hasWorldLibraryRef,
  hasWorldMechanism,
  hasWorldModule,
  hasWorldProduct,
  hasWorldProtocol,
  hasWorldTool,
  hasWorldVendor,
  worldMechanismForAlgorithm,
} from './worldCoverage'

const useCases = loadIndustryLandscape().useCases
const byId = new Map(useCases.map((u) => [u.useCaseId, u]))
const listed = (buildingId: string, threatId: string) => {
  const b = CITY_BUILDINGS.find((x) => x.id === buildingId)!
  const cases = b.useCaseIds.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : []))
  const bt = buildingThreats(b, cases)
  return bt.industries.some((i) => [...i.attacks, ...i.other].some((r) => r.threatId === threatId))
}

describe('links into the World', () => {
  it('opens a building for every Industry Landscape use case', () => {
    const missing = useCases.filter((u) => !buildingForUseCase(u.useCaseId))
    expect(missing.map((u) => u.useCaseId)).toEqual([])
  })

  it('opens, for every Threats record, a building that lists it', () => {
    const missing: string[] = []
    for (const t of threatsData) {
      const id = buildingForThreat(t, useCases)
      if (!id) missing.push(t.threatId)
      else expect(listed(id, t.threatId), t.threatId).toBe(true)
    }
    expect(missing).toEqual([])
  })

  it("opens a record's picture story where its building lists it", () => {
    for (const [threatId, storyId] of Object.entries(THREAT_STORY)) {
      const t = threatsData.find((x) => x.threatId === threatId)
      if (!t) continue
      const home = storyBuilding(storyById(storyId)!, CITY_BUILDINGS)!
      if (listed(home, threatId)) expect(buildingForThreat(t, useCases), threatId).toBe(home)
    }
  })

  it('builds addresses that carry only the id', () => {
    expect(worldUseCaseHref('aero-cpdlc')).toBe('/world?level=city&usecase=aero-cpdlc')
    expect(worldThreatHref('AUS-GOV-001')).toBe('/world?level=city&mode=quantum&threat=AUS-GOV-001')
    expect(worldLearnHref('tls-basics')).toBe('/world?level=city&module=tls-basics')
    expect(worldRoleHref('executive')).toBe('/world?level=city&building=pqc-today&role=executive')
    expect(worldToolHref('cacp-kmip')).toBe('/world?level=city&tool=cacp-kmip')
    expect(worldProductHref('oqs-provider')).toBe('/world?level=city&product=oqs-provider')
    expect(worldLibraryHref('NIST FIPS 203')).toBe('/world?level=city&ref=NIST%20FIPS%20203')
    expect(worldProtocolHref('tls-1-3')).toBe('/world?level=city&protocol=tls-1-3')
    expect(worldMechanismHref('ML-KEM')).toBe('/world?level=city&mechanism=ML-KEM')
    expect(worldGlobeCountryHref('France')).toBe('/world?level=globe&country=France')
    expect(worldGlobeVendorHref('VND-007')).toBe('/world?level=globe&vendor=VND-007')
    expect(worldIndustryHref('Finance & Banking')).toBe(
      '/world?level=city&industry=Finance%20%26%20Banking'
    )
    expect(targetForIndustry('Finance & Banking', useCases)?.buildingId).toBe('bank')
    expect(hasWorldTool('openssl-studio')).toBe(true)
    expect(targetForTool('openssl-studio', useCases)?.buildingId).toBe('software-company')
  })

  it('resolves every covered Learn module, tool, product, library ref, protocol and mechanism to a building', () => {
    const modules = new Set(useCases.map((u) => u.learnModuleId).filter(Boolean))
    for (const m of [...modules, 'ai-crypto-attacks', 'ai-security-pqc', 'quantum-threats']) {
      expect(hasWorldModule(m), m).toBe(true)
      expect(targetForLearnModule(m, useCases)?.buildingId, m).toBeTruthy()
    }
    const tools = new Set(useCases.flatMap((u) => u.playgroundTools))
    for (const t of tools) {
      expect(hasWorldTool(t), t).toBe(true)
      expect(targetForTool(t, useCases)?.buildingId, t).toBeTruthy()
    }
    const products = new Set(useCases.flatMap((u) => u.migrateProductRefs))
    for (const p of products) {
      expect(hasWorldProduct(p), p).toBe(true)
      expect(targetForProduct(p, useCases)?.buildingId, p).toBeTruthy()
    }
    const refs = new Set(
      useCases.flatMap((u) => [u.sourceLibraryRef, ...u.mechanismRefs]).filter(Boolean)
    )
    for (const r of refs) {
      expect(hasWorldLibraryRef(r), r).toBe(true)
      expect(targetForLibraryRef(r, useCases)?.buildingId, r).toBeTruthy()
    }
    const protocols = new Set(
      useCases.flatMap((u) => [...u.protocolsCurrent, ...u.protocolsTarget])
    )
    for (const pr of protocols) {
      expect(hasWorldProtocol(pr), pr).toBe(true)
      expect(targetForProtocol(pr, useCases)?.buildingId, pr).toBeTruthy()
    }
    const mechs = new Set(useCases.flatMap((u) => [...u.classicalMechanisms, ...u.pqcMechanisms]))
    for (const m of mechs) {
      expect(hasWorldMechanism(m), m).toBe(true)
      expect(targetForMechanism(m, useCases)?.buildingId, m).toBeTruthy()
    }
  })

  it('opens a building chosen for every industry name of Assess, Threats and the Landscape', () => {
    const names = new Set([
      ...AVAILABLE_INDUSTRIES,
      ...Object.keys(INDUSTRY_TO_THREATS_MAP),
      ...threatsData.map((t) => t.industry),
      ...useCases.map((u) => u.industry),
    ])
    expect(names.size).toBeGreaterThan(24)
    const buildings = new Set(CITY_BUILDINGS.map((b) => b.id))
    const unresolved = [...names].filter((n) => !knownIndustryTarget(n, useCases))
    expect(unresolved, 'names that would fall back to the office tower unnoticed').toEqual([])
    for (const n of names) {
      const id = targetForIndustry(n, useCases)?.buildingId
      expect(id, n).toBe(knownIndustryTarget(n, useCases)?.buildingId)
      expect(buildings.has(id ?? ''), n).toBe(true)
    }
    // The shared tower stands only for the names that belong to no single sector.
    expect(
      [...names]
        .filter(
          (n) => targetForIndustry(n, useCases)?.buildingId === 'office-tower-every-organisation'
        )
        .sort()
    ).toEqual(['Cross-Industry', 'Cross-cutting & Other', 'Other'])
    expect(targetForIndustry('Education', useCases)?.buildingId).toBe('university-campus')
    expect(targetForIndustry('Manufacturing', useCases)?.buildingId).toBe(
      'smart-home-factory-floor'
    )
    expect(knownIndustryTarget('Not an industry', useCases)).toBeUndefined()
  })

  it('normalises Globe country names, vendor ids and algorithm mechanism families', () => {
    expect(globeCountryName('USA')).toBe('United States')
    expect(globeCountryName('United States (CNSA)')).toBe('United States')
    expect(globeCountryName('UK')).toBe('United Kingdom')
    expect(globeCountryName('United States / Canada')).toBe('United States')
    expect(globeCountryName('EU')).toBe('European Union')
    expect(globeCountryName('European Union')).toBe('European Union')
    expect(globeCountryName('Global')).toBe('Global & International')
    expect(globeCountryName('International')).toBe('Global & International')
    expect(globeCountryName('Atlantis')).toBeUndefined()
    expect(hasWorldVendor('VND-007')).toBe(true)
    expect(hasWorldVendor('VND-999999')).toBe(false)
    expect(worldMechanismForAlgorithm('ML-KEM-768')).toBe('ML-KEM')
    expect(worldMechanismForAlgorithm('RSA-2048')).toBe('RSA-sig')
    expect(worldMechanismForAlgorithm('RSA-OAEP')).toBe('RSA-kex')
    expect(worldMechanismForAlgorithm('Ed25519')).toBe('EdDSA')
  })
})
