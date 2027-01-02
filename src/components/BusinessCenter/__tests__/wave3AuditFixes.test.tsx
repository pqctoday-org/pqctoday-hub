// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import {
  compareSampleTlsGroups,
  recommendMTI,
} from '@/components/PKILearning/modules/CryptoMgmtModernization/components/MTINegotiator'
import { auditCryptoApi } from '@/components/PKILearning/modules/CryptoMgmtModernization/components/CryptoApiRefactorAudit'
import {
  buildMarkdown as buildInfraMarkdown,
  infraModernizationPlanState,
} from '@/components/BusinessCenter/tools/InfraModernizationPlanner'
import {
  buildMarkdown as buildVerifyMarkdown,
  isTnflLiability,
  isTrustWithdrawalPending,
} from '@/components/BusinessCenter/tools/MigrationVerification'
import { buildMarkdown as buildDataAtRestMarkdown } from '@/components/BusinessCenter/tools/DataAtRestStrategy'
import {
  recommendTransitionPathway,
  renderHybridTransitionMarkdown,
} from '@/components/PKILearning/modules/CryptoMgmtModernization/components/HybridTransitionPlanner'
import { buildCloudResponsibilityMatrix } from '@/components/PKILearning/modules/CryptoMgmtModernization/components/CloudResponsibilityMatrix'

describe('Wave 3 Deep Domain & Jan 2027 PQC Framework Repairs', () => {
  it('MTI Negotiator enforces ANSSI PG-083 v3 / BSI TR-02102-1 hybrid combiner rules for eu-regulated and supports pure MLKEM1024 TLS 1.3 groups', () => {
    const euDefault = recommendMTI({
      protocol: 'TLS 1.3',
      audience: 'eu-regulated',
      interopProfile: [],
      complianceDeadline: '2030',
      standardsPosture: 'nist-pqc-only',
      hardwareConstraints: [],
      signatureSizePreference: 'no-preference',
      localPolicyOverride: '',
    })
    expect(euDefault.sigMTI).toContain('ECDSA-P256 + ML-DSA-65')
    expect(euDefault.kemMTI).toContain('X25519MLKEM768')
    expect(euDefault.watchOuts.join(' ')).toContain('NIST IR 8547 (final, 27 Oct 2026)')

    const euStateless = recommendMTI({
      protocol: 'Firmware signing',
      audience: 'eu-regulated',
      interopProfile: [],
      complianceDeadline: '2027',
      standardsPosture: 'nist-pqc-only',
      hardwareConstraints: [],
      signatureSizePreference: 'minimise-verifier-state',
      localPolicyOverride: '',
    })
    expect(euStateless.sigMTI).toContain('SLH-DSA-SHA2-128s')
    expect(euStateless.kemMTI).toContain('Not applicable')

    const nssTls = compareSampleTlsGroups({
      protocol: 'TLS 1.3',
      audience: 'us-nss',
      interopProfile: ['pure-pqc-peers'],
      complianceDeadline: '2030',
      standardsPosture: 'fips-validated-only',
      hardwareConstraints: [],
      signatureSizePreference: 'no-preference',
      localPolicyOverride: '',
      clientGroups: ['MLKEM1024', 'X25519MLKEM768'],
      serverGroups: ['MLKEM1024', 'X25519MLKEM768'],
      peerPolicy: 'pure-pqc-only',
    })
    expect(nssTls?.allowedGroups).toEqual(['MLKEM1024'])
  })

  it('Crypto API Refactor Audit teaches accurate .NET 10 IDisposable MLKem/MLDsa, OpenSSL 3.5 EVP_PKEY_is_a, and wires previously dead currentCryptoApi notes', () => {
    const dotnet = auditCryptoApi({
      applicationType: 'server-side service',
      language: '.NET',
      currentCryptoApi: ['dotnet-syscrypto'],
      provider: ['software'],
      targetAlgorithms: ['ML-KEM', 'ML-DSA', 'LMS/HSS', 'hybrid'],
      callSiteCount: 'medium',
      cryptoAgilityNow: 'partially-hardcoded',
      runtimeFallback: 'must-support',
      refactorPlan: '',
    })
    expect(dotnet.callSiteChecklist.join(' ')).toContain('NOT inherit from `AsymmetricAlgorithm`')
    expect(dotnet.callSiteChecklist.join(' ')).toContain('IsSupported')
    expect(dotnet.watchOuts.join(' ')).toContain('NIST SP 800-227')
    expect(dotnet.watchOuts.join(' ')).toContain('monotonic counter')

    const cOpenSsl = auditCryptoApi({
      applicationType: 'server-side service',
      language: 'C',
      currentCryptoApi: ['openssl-evp', 'libsodium', 'jce-provider'],
      provider: ['software'],
      targetAlgorithms: ['ML-KEM'],
      callSiteCount: 'small',
      cryptoAgilityNow: 'config-driven',
      runtimeFallback: 'must-fail-closed',
      refactorPlan: '',
    })
    expect(cOpenSsl.callSiteChecklist.join(' ')).toContain('EVP_PKEY_is_a')
    expect(cOpenSsl.watchOuts.join(' ')).toContain('EVP_PKEY_KEYMGMT')
    expect(cOpenSsl.watchOuts.join(' ')).toContain('libsodium')
    expect(cOpenSsl.watchOuts.join(' ')).toContain('javax.crypto.KEM')
  })

  it('Infrastructure Modernization Planner populates valid sample dates, emits protocol wire-size budgets, and strips duplicate %/x suffixes', () => {
    const sample = infraModernizationPlanState('general')
    expect(sample.hsmReadyDate).toBe('2027-06-30')
    expect(sample.pkiCutoverDate).toBe('2027-09-30')
    const md = buildInfraMarkdown({
      ...sample,
      cpuImpactPct: '15%',
      certStorageMultiplier: '2.5x',
    })
    expect(md).toContain('The planned HSM readiness date precedes the PKI cutover.')
    expect(md).toContain('Estimated CPU impact:** 15%')
    expect(md).not.toContain('15% %')
    expect(md).toContain('Certificate-storage multiplier:** 2.5×')
    expect(md).not.toContain('2.5x×')
    expect(md).toContain('1,216-byte ClientHello')
  })

  it('Migration Verification flags trust-store withdrawal on certificate decommissions while keeping signing-key TNFL predicate distinct, and excludes auth-mismatched records from verified count', () => {
    const certRow = {
      id: 'd1',
      material: 'Legacy intermediate CA cert',
      kind: 'certificate' as const,
      retiredDate: '2027-05-01',
      owner: 'PKI Lead',
      method: 'revoke & archive',
      confirmed: true,
      trustWithdrawn: false,
    }
    expect(isTnflLiability(certRow)).toBe(false)
    expect(isTrustWithdrawalPending(certRow)).toBe(true)

    const md = buildVerifyMarkdown({
      records: [
        {
          id: 'r1',
          system: 'Portal TLS',
          profile: 'portal-tls',
          requiredCertificateAuth: 'Post-quantum certificate',
          observedCertificateAuth: 'Classical certificate',
          evidence: {
            observedNegotiation: 'X25519MLKEM768',
            negativeTest: 'pass',
            certChainUnderPqc: 'classical',
            downgradeDocumented: 'yes',
            dossierLink: 'DOS-1',
          },
        },
      ],
      decommissions: [],
      closure: {
        decision: '',
        signOffBy: '',
        signOffDate: '',
        bauOwners: { Discovery: '', CBOM: '', Risk: '', 'Vendor governance': '' },
      },
    })
    expect(md).toContain('0/1 records have all five evidence fields populated')
    expect(md).toContain('Authentication differs from requirement')
  })

  it('Data-at-Rest Strategy flags weak bulk ciphers under CNSA 2.0 / 3DES and Hybrid Transition Planner respects ANSSI/BSI ongoing hybrid posture', () => {
    const darMd = buildDataAtRestMarkdown({
      stores: [
        {
          id: 's1',
          name: 'NSS archive',
          bulkCipher: 'AES-128',
          governingProfile: 'NSA CNSA 2.0 / ASD ISM (AES-256 required)',
          strategy: 'Re-wrap existing DEK under PQC KEK',
          sensitivity: 'High',
          note: '',
        },
      ],
    })
    expect(darMd).toContain('does not satisfy CNSA 2.0 / ASD ISM AES-256 bulk-cipher requirements')
    expect(darMd).toContain('RFC 3161 / RFC 4998')

    const euTransition = recommendTransitionPathway({
      protocol: 'SSH',
      currentAlgorithm: 'X25519',
      function: 'kem',
      dataLifetime: '>15y',
      deploymentMaturity: 'greenfield',
      cryptoAgility: 'high',
      complianceDeadline: '2030',
      bandwidthBudget: 'moderate',
      regulatoryHybridPosture: 'eu-hybrid-mandatory',
    })
    expect(euTransition.targetState).toBe('hybrid-traditional+PQC')
    expect(euTransition.kemPair).toContain('mlkem768x25519-sha256')
    expect(
      renderHybridTransitionMarkdown({
        inventory: {
          protocol: 'SSH',
          currentAlgorithm: 'X25519',
          function: 'kem',
          dataLifetime: '>15y',
          deploymentMaturity: 'greenfield',
        },
        constraints: {
          regulatoryHybridPosture: 'eu-hybrid-mandatory',
          complianceDeadline: '2030',
        },
      })
    ).toContain('retain classical + PQC hybrid required under current ANSSI/BSI guidance')

    const cloud = buildCloudResponsibilityMatrix({
      cloudProviders: ['AWS'],
      serviceModelMix: ['PaaS', 'IaaS'],
      regulatoryOverlay: ['IL5/IL6'],
      assetClasses: ['TLS termination', 'Managed database'],
      customerKeyControl: 'customer-managed',
      dataResidency: 'single-region',
      crqcExposureHorizon: '5-15y',
      responsibilityPlan: '',
    })
    expect(
      cloud.matrix
        .filter((c) => c.owner === 'shared')
        .every((c) => c.notes.includes('First mover:'))
    ).toBe(true)
    expect(cloud.watchOuts.join(' ')).toContain('ML-KEM-1024')
  })
})
