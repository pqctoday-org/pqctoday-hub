// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection */
import { describe, expect, it } from 'vitest'
import { INDUSTRY_BREACH_BASELINES } from '@/data/roiBaselines'
import { BREACH_INDUSTRIES } from '@/components/BusinessCenter/lib/breachIndustries'
import { deriveIndustryMandate } from '@/utils/inactionDrivers'
import { DELAY_COST_PROFILES } from '@/components/PKILearning/modules/PQCBusinessCase/data/businessCaseScenarios'
import { computeHorizonQuantumWeights, computeROI } from '@/utils/roiMath'
import {
  getPitchVariant,
  isSupportedPitchPersona,
} from '@/components/PKILearning/modules/PQCBusinessCase/components/pitchVariants'
import type { ExecutiveModuleData } from '@/hooks/useExecutiveModuleData'
import { governTier } from '@/components/BusinessCenter/lib/cswp39Tier'
import type { BusinessMetrics } from '@/components/BusinessCenter/hooks/useBusinessMetrics'
import {
  cbomRowToCbomInput,
  fileArtifactToCbomInput,
} from '@/components/PKILearning/modules/CryptoMgmtModernization/workshop/cbomAdapters'
import {
  buildCbomDocument,
  extractAllAlgorithmsFromText,
  extractPqcAlgorithmsFromText,
} from '@/services/cbom/cycloneDx'
import { FILE_ARTIFACTS } from '@/components/PKILearning/modules/CryptoMgmtModernization/data/fileArtifacts'

describe('Wave 2 Business Tools Audit Fixes', () => {
  it('maintains industry parity for Manufacturing and Critical Infrastructure across ROI, Breach, and Inaction', () => {
    for (const sector of ['Manufacturing', 'Critical Infrastructure / Energy & OT']) {
      expect(INDUSTRY_BREACH_BASELINES[sector]).toBeGreaterThan(0)
      expect(BREACH_INDUSTRIES.includes(sector)).toBe(true)
      expect(DELAY_COST_PROFILES.some((p) => p.industry === sector)).toBe(true)
      expect(deriveIndustryMandate(sector).deadlineYear).toBeGreaterThan(0)
    }
  })

  it('weights ROICalculator quantum breach savings by the GRI 2025 CRQC arrival curve by default', () => {
    const griWeights = computeHorizonQuantumWeights(5, 'gri-consensus', 2027)
    const upperWeights = computeHorizonQuantumWeights(5, 'conditional-active', 2027)
    expect(griWeights).toHaveLength(5)
    expect(upperWeights).toEqual([1, 1, 1, 1, 1])
    expect(griWeights[0]).toBeLessThan(griWeights[4])
    expect(griWeights[4]).toBeLessThan(1)

    const baseCompliance = 200_000
    const rawQuantumBreach = 1_500_000
    const griRoi = computeROI({
      migrationCost: 1_200_000,
      annualOpex: 50_000,
      annualBenefit: baseCompliance + rawQuantumBreach,
      annualBenefitsByYear: griWeights.map((w) => baseCompliance + rawQuantumBreach * w),
      horizonYears: 5,
      discountRate: 0.1,
    })
    const conditionalRoi = computeROI({
      migrationCost: 1_200_000,
      annualOpex: 50_000,
      annualBenefit: baseCompliance + rawQuantumBreach,
      annualBenefitsByYear: upperWeights.map((w) => baseCompliance + rawQuantumBreach * w),
      horizonYears: 5,
      discountRate: 0.1,
    })
    expect(griRoi.totalBenefit).toBeLessThan(conditionalRoi.totalBenefit)
    expect(griRoi.npv!).toBeLessThan(conditionalRoi.npv!)
  })

  it('provides a dedicated GRC pitch variant on Board Pitch Builder', () => {
    expect(isSupportedPitchPersona('grc')).toBe(true)
    const stubData: ExecutiveModuleData = {
      threatsByIndustry: new Map(),
      criticalThreatCount: 3,
      totalThreatCount: 10,
      industryThreats: [],
      vendorsByDomain: new Map(),
      fipsValidatedCount: 1,
      pqcReadyCount: 2,
      vendorReadinessWeighted: 0.1,
      vendorReadinessByDomain: new Map(),
      totalProducts: 15,
      frameworks: [],
      frameworksByIndustry: [],
      countryDeadlines: [],
      userCountryData: null,
      assessmentResult: null,
      riskScore: 72,
      industry: 'Finance & Banking',
      country: 'France',
      complianceSelections: ['DORA', 'PCI DSS'],
      preBoostScore: null,
      boosts: [],
      hndlRiskWindow: null,
      tnflRiskWindow: null,
      categoryScores: null,
      categoryDrivers: null,
      migrationEffort: [],
      algorithmMigrations: [],
      keyFindings: [],
      assessmentProfile: null,
      myFrameworks: [],
      myProductIds: [],
      myProducts: [],
      myThreatIds: [],
      myThreats: [],
      myTimelineCountries: [],
      myTimelineCountryData: [],
      isAssessmentComplete: true,
      migrationDeadlineYear: 2027,
    }
    const variant = getPitchVariant('grc', stubData)
    expect(variant.title).toContain('Governance, Risk & Compliance')
    expect(variant.filename).toBe('pqc-grc-brief')
    const allDefaults = variant.sections
      .flatMap((s) => s.fields.map((f) => String(f.defaultValue ?? '')))
      .join('\n')
    expect(allDefaults).not.toContain('0 years out')
  })

  it('excludes sample-scoped audit checklists from CSWP 39 Govern Tier 4 exception credit', () => {
    const emptyPillars = {
      risk: [],
      compliance: [],
      governance: [
        {
          id: 'p1',
          moduleId: 'pqc-governance',
          type: 'policy-draft' as const,
          title: 'Policy',
          data: '# Policy',
          createdAt: 1,
        },
        {
          id: 'r1',
          moduleId: 'pqc-governance',
          type: 'raci-matrix' as const,
          title: 'RACI',
          data: '# RACI',
          createdAt: 1,
        },
      ],
      vendor: [
        {
          id: 'c1',
          moduleId: 'vendor-risk',
          type: 'contract-clause' as const,
          title: 'Clause',
          data: '# Clause',
          createdAt: 1,
        },
      ],
      inventory: [],
      architecture: [],
      migration: [],
    }
    const baseMetrics = {
      trackedFrameworks: [{ id: 'nist', label: 'NIST IR 8547' }],
      governanceModules: [{ id: 'pqc-governance', title: 'PQC Governance', status: 'completed' }],
      artifactsByPillar: emptyPillars,
    } as unknown as BusinessMetrics

    const withSampleAudit: BusinessMetrics = {
      ...baseMetrics,
      artifactsByPillar: {
        ...emptyPillars,
        compliance: [
          {
            id: 'a-sample',
            moduleId: 'compliance-strategy',
            type: 'audit-checklist',
            title: 'Sample Audit',
            data: '# Audit\n\n## Exceptions\n| System | Owner |\n|---|---|\n| Legacy HSM | Sample |',
            inputs: {
              sample: true,
              exceptions: [{ system: 'Legacy HSM', owner: 'Sample' }],
            },
            createdAt: 2,
          },
        ],
      },
    }
    expect(governTier(withSampleAudit).tier).toBe(3)

    const withUserAudit: BusinessMetrics = {
      ...baseMetrics,
      artifactsByPillar: {
        ...emptyPillars,
        compliance: [
          {
            id: 'a-real',
            moduleId: 'compliance-strategy',
            type: 'audit-checklist',
            title: 'Audit',
            data: '# Audit\n\n## Exceptions\n| System | Owner |\n|---|---|\n| Payment HSM | PKI Lead |',
            inputs: {
              exceptions: [{ system: 'Payment HSM', owner: 'PKI Lead' }],
            },
            createdAt: 3,
          },
        ],
      },
    }
    expect(governTier(withUserAudit).tier).toBe(4)
  })

  it('emits only deployed classical algorithms on file artifacts, parses concatenated IETF hybrids and multi-parameter sets, and emits CycloneDX 1.7 dependencies', () => {
    const fileInput = fileArtifactToCbomInput(FILE_ARTIFACTS[0])
    expect(fileInput.properties?.some((p) => p.name === 'pqctoday:pqcTarget')).toBe(true)
    expect(fileInput.algorithms?.every((a) => a.classical === true)).toBe(true)

    const concatHybrid = extractAllAlgorithmsFromText('TLS 1.3 group X25519MLKEM768')
    const ecdh = concatHybrid.find((a) => a.canonical === 'ECDH')
    const mlkem = concatHybrid.find((a) => a.canonical === 'ML-KEM')
    expect(ecdh?.ellipticCurve).toBe('other/Curve25519')
    expect(mlkem?.parameterSet).toBe('ML-KEM-768')
    expect(ecdh?.hybridGroup).toBeTruthy()
    expect(ecdh?.hybridGroup).toBe(mlkem?.hybridGroup)

    const multiPqc = extractPqcAlgorithmsFromText(
      'Supports ML-KEM-768, ML-KEM-1024, and SLH-DSA-SHA2-128s'
    )
    expect(multiPqc.map((a) => a.parameterSet)).toEqual([
      'ML-KEM-768',
      'ML-KEM-1024',
      'SLH-DSA-SHA2-128s',
    ])

    const rowA = cbomRowToCbomInput(
      {
        name: 'openssl',
        version: '3.5.9',
        purl: 'pkg:generic/openssl@3.5.9',
        matched: true,
        fipsStatus: 'active-pqc',
        esvStatus: 'active',
        pqcSupport: 'ML-KEM-768, ML-KEM-1024',
        posture: 'green',
        notes: 'Test',
      },
      1
    )
    const rowDup = cbomRowToCbomInput(
      {
        name: 'openssl',
        version: '3.5.9',
        matched: true,
        fipsStatus: 'active-pqc',
        esvStatus: 'active',
        pqcSupport: 'ML-KEM-768',
        posture: 'green',
        notes: 'Duplicate entry',
      },
      2
    )
    const doc = JSON.parse(buildCbomDocument([rowA, rowDup]).json)
    expect(rowA.purl).toBe('pkg:generic/openssl@3.5.9')
    expect(doc.dependencies).toHaveLength(2)
    expect(doc.dependencies[0].dependsOn.length).toBe(2)
    const refs = doc.components.map((c: { 'bom-ref': string }) => c['bom-ref'])
    expect(new Set(refs).size).toBe(refs.length)
  })
})
