// SPDX-License-Identifier: AGPL-3.0-only
import {
  markSampleReport,
  policySample,
} from '@/components/PKILearning/common/executive/toolSamples'
import { decisionModelToCsv } from '@/services/export/decisionModelCsv'
/* eslint-disable security/detect-object-injection */
import React, { useState, useMemo, useCallback, useEffect } from 'react'
import { useModuleStore } from '@/store/useModuleStore'
import { useExecutiveModuleData } from '@/hooks/useExecutiveModuleData'
import { useSavedArtifactDocuments } from '@/hooks/useSavedArtifactInputs'
import { PreFilledBanner } from '@/components/BusinessCenter/widgets/PreFilledBanner'
import { useAssessmentStore } from '@/store/useAssessmentStore'
import { usePersonaStore } from '@/store/usePersonaStore'
import { ArtifactBuilder } from '@/components/PKILearning/common/executive'
import type { ArtifactSection } from '@/components/PKILearning/common/executive'
import { OptionTile } from '@/components/common/OptionTile'
import { Button } from '@/components/ui/button'
import { Expander } from '@/components/grammar'
import { FileText, KeyRound, Building2, CalendarClock } from 'lucide-react'
import type { RACIOutput, PolicyOutput } from '../types'
import type { ExecutiveDocument } from '@/services/storage/types'
import { formatDateStamp } from '@/lib/format'

export type PolicyType =
  'crypto-algorithm' | 'key-management' | 'vendor-requirements' | 'migration-timeline'

interface PolicyTypeOption {
  id: PolicyType
  label: string
  description: string
  icon: React.ComponentType<{ size?: number; className?: string }>
  sectionSummary: string
}

const POLICY_TYPES: PolicyTypeOption[] = [
  {
    id: 'crypto-algorithm',
    label: 'Cryptographic Algorithm Policy',
    description: 'Define approved and prohibited algorithms for the organization.',
    icon: FileText,
    sectionSummary: 'Approved algorithms · Prohibited algorithms · Exception process',
  },
  {
    id: 'key-management',
    label: 'Key Management Policy',
    description: 'Establish key lifecycle rules, HSM requirements, and PQC parameters.',
    icon: KeyRound,
    sectionSummary: 'Key lifecycle · HSM requirements · Exception process',
  },
  {
    id: 'vendor-requirements',
    label: 'Vendor Crypto Requirements',
    description: 'Set cryptographic readiness criteria for vendor procurement.',
    icon: Building2,
    sectionSummary: 'Vendor readiness · Contract clauses · Exception process',
  },
  {
    id: 'migration-timeline',
    label: 'Migration Timeline Policy',
    description: 'Define deadlines and phases for the PQC transition.',
    icon: CalendarClock,
    sectionSummary: 'Migration deadlines · System prioritization · Exception process',
  },
]

interface BuildArgs {
  policyType: PolicyType
  frameworkNames: string[]
  deadlineYear: number | null
  country: string
  industry: string
  dataSensitivity: string[]
  cryptoAgility: string
  simplified: boolean
}

function generalSection(args: BuildArgs): ArtifactSection {
  const { frameworkNames, country, industry } = args
  const defaultFrameworks: { value: string; label: string }[] = [
    { value: 'NIST SP 800-208', label: 'NIST SP 800-208 (stateful hash-based signatures)' },
    { value: 'FIPS 203 (ML-KEM)', label: 'FIPS 203 (ML-KEM)' },
    { value: 'FIPS 204 (ML-DSA)', label: 'FIPS 204 (ML-DSA)' },
    { value: 'FIPS 205 (SLH-DSA)', label: 'FIPS 205 (SLH-DSA)' },
    { value: 'NIST IR 8547', label: 'NIST IR 8547 (final, October 2026)' },
    { value: 'EO 14412 / OMB M-26-15', label: 'EO 14412 / OMB M-26-15 (US federal civilian)' },
    { value: 'CNSA 2.0', label: 'NSA CNSA 2.0 (National Security Systems)' },
    { value: 'ANSSI', label: 'ANSSI Recommendations' },
    { value: 'BSI TR-02102', label: 'BSI TR-02102' },
  ]

  const frameworkOptions =
    frameworkNames.length > 0
      ? frameworkNames.map((f) => ({ value: f, label: f }))
      : defaultFrameworks

  return {
    id: 'general',
    title: 'General Information',
    description: 'Organization, jurisdiction, and policy metadata.',
    fields: [
      {
        id: 'org-name',
        label: 'Organization Name',
        type: 'text',
        placeholder: 'Enter your organization name',
      },
      {
        id: 'jurisdiction',
        label: 'Jurisdiction / Country',
        type: 'text',
        placeholder: country ? `Pre-populated from assessment: ${country}` : 'e.g., United States',
        defaultValue: country || '',
      },
      {
        id: 'industry',
        label: 'Industry',
        type: 'text',
        placeholder: industry ? `Pre-populated from assessment: ${industry}` : 'e.g., Healthcare',
        defaultValue: industry || '',
      },
      {
        id: 'policy-owner',
        label: 'Policy Owner (role or name)',
        type: 'text',
        placeholder: 'e.g., Chief Information Security Officer',
      },
      {
        id: 'policy-version',
        label: 'Policy Version',
        type: 'text',
        placeholder: 'e.g., 1.0',
        defaultValue: '1.0',
      },
      {
        id: 'effective-date',
        label: 'Effective Date',
        type: 'date',
        placeholder: 'YYYY-MM-DD',
      },
      {
        id: 'review-cadence',
        label: 'Review Cadence',
        type: 'select',
        options: [
          { value: 'Quarterly', label: 'Quarterly' },
          { value: 'Semi-annually', label: 'Semi-annually' },
          { value: 'Annually', label: 'Annually (recommended minimum)' },
          { value: 'Biennially', label: 'Biennially' },
        ],
        defaultValue: 'Annually',
      },
      {
        id: 'approver',
        label: 'Approver / Sign-off',
        type: 'text',
        placeholder: 'e.g., Chief Information Officer',
      },
      {
        id: 'frameworks',
        label: 'Applicable Standards / Frameworks',
        type: 'checklist',
        options: frameworkOptions,
      },
    ],
  }
}

function cryptoAlgorithmSections(args: BuildArgs): ArtifactSection[] {
  const { simplified } = args
  const common = generalSection(args)

  const kemOptionsFull = [
    { value: 'ML-KEM-512', label: 'ML-KEM-512 (FIPS 203 — Category 1)' },
    { value: 'ML-KEM-768', label: 'ML-KEM-768 (FIPS 203 — Category 3)' },
    { value: 'ML-KEM-1024', label: 'ML-KEM-1024 (FIPS 203 — Category 5)' },
    { value: 'X25519MLKEM768', label: 'X25519MLKEM768 (hybrid, RFC 10024)' },
    {
      value: 'SecP256r1MLKEM768',
      label: 'SecP256r1MLKEM768 (FIPS-curve hybrid, RFC 10024 — Category 3)',
    },
    {
      value: 'SecP384r1MLKEM1024',
      label: 'SecP384r1MLKEM1024 (FIPS-curve hybrid, RFC 10024 — Category 5)',
    },
    {
      value: 'FrodoKEM-1344',
      label:
        'FrodoKEM-1344-SHAKE (alternate recommended by BSI; not on a NIST standardization track)',
    },
    {
      value: 'HQC-128',
      label: 'HQC-128 (selected by NIST; standard in development, not yet standardized)',
    },
  ]
  const kemOptionsExec = [
    { value: 'ML-KEM-768', label: 'NIST-approved KEM — standard strength (FIPS 203, ML-KEM-768)' },
    {
      value: 'ML-KEM-1024',
      label: 'NIST-approved KEM — high strength (FIPS 203, ML-KEM-1024)',
    },
    {
      value: 'X25519MLKEM768',
      label: 'Hybrid KEM (classical + PQC, RFC 10024) — recommended for transition',
    },
  ]

  const sigOptionsFull = [
    { value: 'ML-DSA-44', label: 'ML-DSA-44 (FIPS 204 — Category 2)' },
    { value: 'ML-DSA-65', label: 'ML-DSA-65 (FIPS 204 — Category 3)' },
    { value: 'ML-DSA-87', label: 'ML-DSA-87 (FIPS 204 — Category 5)' },
    {
      value: 'Composite-ML-DSA',
      label:
        'Composite ML-DSA + ECDSA / RSA-PSS (RFC 10073 X.509 / RFC 10082 CMS — required under ANSSI PG-083 v3 / BSI TR-02102-1)',
    },
    {
      value: 'FN-DSA-512',
      label:
        'FN-DSA-512 (FIPS 206 in development, not yet standardized — compact lattice signatures)',
    },
    {
      value: 'FN-DSA-1024',
      label: 'FN-DSA-1024 (FIPS 206 in development, not yet standardized — Category 5)',
    },
    { value: 'SLH-DSA-SHA2-128s', label: 'SLH-DSA-SHA2-128s (FIPS 205)' },
    { value: 'SLH-DSA-SHA2-256s', label: 'SLH-DSA-SHA2-256s (FIPS 205)' },
    { value: 'LMS', label: 'LMS/HSS (NIST SP 800-208 — stateful)' },
    { value: 'XMSS', label: 'XMSS/XMSS^MT (NIST SP 800-208 — stateful)' },
  ]
  const sigOptionsExec = [
    {
      value: 'ML-DSA-65',
      label: 'NIST-approved signature — standard strength (FIPS 204, ML-DSA-65)',
    },
    {
      value: 'ML-DSA-87',
      label: 'NIST-approved signature — high strength (FIPS 204, ML-DSA-87)',
    },
    {
      value: 'SLH-DSA-SHA2-256s',
      label: 'Hash-based signature — conservative option (FIPS 205, SHA2 hash family)',
    },
  ]

  const prohibitedOptionsFull = [
    { value: 'rsa-lt-3072', label: 'RSA < 3072 bits' },
    { value: 'ecdsa', label: 'ECDSA (all curves) — vulnerable to Shor\u2019s algorithm' },
    { value: 'ecdh', label: 'ECDH (all curves) — vulnerable to Shor\u2019s algorithm' },
    { value: 'dh', label: 'Diffie-Hellman (finite field) — vulnerable to Shor\u2019s algorithm' },
    { value: 'dsa', label: 'DSA' },
  ]
  const prohibitedOptionsExec = [
    {
      value: 'classical-asym',
      label: 'All classical asymmetric crypto (RSA, ECDSA, ECDH, DH, DSA)',
    },
    {
      value: 'rsa-lt-3072',
      label:
        'RSA < 3072 bits (quantum-vulnerable. RSA-2048 is still accepted against classical attacks today, smaller keys are not. The NIST draft SP 800-131A Rev 3 deprecates signing with these keys after 2030)',
    },
  ]

  const migrationRequiredFull = [
    {
      value: 'ed25519',
      label:
        'Ed25519 (FIPS 186-5 approved but vulnerable to Shor\u2019s algorithm — must migrate before CRQC)',
    },
    {
      value: 'ed448',
      label:
        'Ed448 (FIPS 186-5 approved but vulnerable to Shor\u2019s algorithm — must migrate before CRQC)',
    },
    {
      value: 'rsa-ge-3072',
      label:
        'RSA \u2265 3072 bits (FIPS-approved but vulnerable to Shor\u2019s algorithm — must migrate before CRQC)',
    },
  ]

  return [
    common,
    {
      id: 'approved-algorithms',
      title: 'Approved Algorithms',
      description: 'Algorithms approved for use in production systems.',
      fields: [
        {
          id: 'approved-kem',
          label: 'Approved Key Encapsulation Mechanisms',
          type: 'checklist',
          options: simplified ? kemOptionsExec : kemOptionsFull,
          defaultValue: simplified
            ? ['ML-KEM-768', 'X25519MLKEM768']
            : ['ML-KEM-768', 'ML-KEM-1024'],
        },
        {
          id: 'approved-sig',
          label: 'Approved Signature Algorithms',
          type: 'checklist',
          options: simplified ? sigOptionsExec : sigOptionsFull,
          defaultValue: simplified ? ['ML-DSA-65', 'ML-DSA-87'] : ['ML-DSA-65', 'ML-DSA-87'],
        },
      ],
    },
    {
      id: 'prohibited-algorithms',
      title: 'Prohibited Algorithms',
      description:
        'Algorithms disallowed for new deployments. Existing uses must be migrated according to the timeline policy.',
      fields: [
        {
          id: 'prohibited-list',
          label: 'Prohibited for New Deployments (quantum-vulnerable)',
          type: 'checklist',
          options: simplified ? prohibitedOptionsExec : prohibitedOptionsFull,
          defaultValue: simplified ? ['classical-asym'] : ['rsa-lt-3072', 'dsa'],
        },
        ...(simplified
          ? []
          : [
              {
                id: 'migration-required',
                label:
                  'Quantum-Vulnerable \u2014 Migration Required (FIPS-approved but not quantum-safe)',
                type: 'checklist' as const,
                options: migrationRequiredFull,
              },
            ]),
      ],
    },
    {
      id: 'exceptions',
      title: 'Exception Process',
      fields: [
        {
          id: 'exception-max-duration',
          label: 'Maximum Exception Window',
          type: 'select',
          options: [
            { value: '6-months', label: '6 months (high-risk / internet-facing)' },
            { value: '12-months', label: '12 months (annual renewal & compensating controls)' },
            { value: '24-months', label: '24 months (hardware/OT refresh bound)' },
          ],
          defaultValue: '12-months',
        },
        {
          id: 'exception-process',
          label: 'Exception Request Process',
          type: 'textarea',
          placeholder: simplified
            ? 'Describe the process for requesting temporary exceptions (who approves, max duration, required compensating controls).'
            : 'Describe the process for requesting an exception to the algorithm policy (e.g., approval authority, maximum duration, compensating controls required).',
        },
      ],
    },
  ]
}

function keyManagementSections(args: BuildArgs): ArtifactSection[] {
  const { simplified } = args
  const common = generalSection(args)

  return [
    common,
    {
      id: 'key-lifecycle',
      title: 'Key Lifecycle Requirements',
      description: 'Rules for key generation, storage, rotation, and destruction.',
      fields: [
        {
          id: 'generation',
          label: 'Key Generation Requirements',
          type: 'textarea',
          placeholder: simplified
            ? 'e.g., PQC keys generated inside validated hardware security modules using NIST-approved random number generation.'
            : 'e.g., All PQC keys must be generated in FIPS 140-3 Level 2+ validated HSMs. ML-KEM keys must use NIST-approved DRBG for seed generation.',
        },
        {
          id: 'rotation-period',
          label: 'Maximum Key Rotation Period',
          type: 'select',
          options: [
            { value: '90-days', label: '90 days' },
            { value: '180-days', label: '180 days' },
            { value: '1-year', label: '1 year' },
            { value: '2-years', label: '2 years' },
          ],
          helperText:
            'Choose an interval for the specific key type and use. Consider expected data volume, exposure, consequences of compromise, recovery and rekey capability, and binding requirements. Data sensitivity or algorithm agility alone does not determine a rotation period. NIST SP 800-57 Part 1 Rev. 5 provides key-management guidance, not one universal interval; Revision 6 is still an initial public draft.',
        },
        {
          id: 'storage',
          label: 'Key Storage Requirements',
          type: 'textarea',
          placeholder: simplified
            ? 'e.g., Private keys must be protected in hardware (HSM) or equivalent; never stored in plaintext.'
            : 'e.g., Private keys must never be stored in plaintext. HSM or secure enclave required for signing keys. Key wrapping must use AES-256-KW or AES-256-KWP (NIST SP 800-38F); use ML-KEM where the wrapping key has to be established between two parties.',
        },
        {
          id: 'stateful-sig',
          label: 'Stateful Signature State Management (LMS/XMSS)',
          type: 'textarea',
          placeholder:
            'e.g., LMS/XMSS private-key state must be synchronized with an HSM-enforced counter. State backups prohibited. State loss requires revocation and re-issuance.',
        },
        {
          id: 'destruction',
          label: 'Key Destruction Policy',
          type: 'textarea',
          placeholder:
            "e.g., Key material must be zeroized upon rotation. HSM key destruction must follow your organization's key-destruction standard (e.g. NIST SP 800-88 purge/destroy procedures, which is media-sanitization guidance commonly reused for key material, not a key-destruction standard itself).",
        },
      ],
    },
    {
      id: 'hsm-requirements',
      title: 'HSM Requirements',
      fields: [
        {
          id: 'hsm-pqc',
          label: 'PQC HSM Requirements',
          type: 'checklist',
          options: [
            { value: 'fips-140-3', label: 'FIPS 140-3 Level 2+ validation' },
            { value: 'ml-kem', label: 'ML-KEM support' },
            { value: 'ml-dsa', label: 'ML-DSA support' },
            { value: 'slh-dsa', label: 'SLH-DSA support' },
            { value: 'hybrid', label: 'Hybrid key operations' },
            { value: 'firmware-update', label: 'Firmware-upgradable for new algorithms' },
            { value: 'pkcs11-v32', label: 'PKCS#11 v3.2 API support' },
          ],
          defaultValue: ['fips-140-3', 'ml-kem', 'ml-dsa', 'firmware-update'],
        },
      ],
    },
    {
      id: 'exceptions',
      title: 'Exception Process',
      fields: [
        {
          id: 'exception-process',
          label: 'Exception Request Process',
          type: 'textarea',
          placeholder: 'Describe the process for requesting key management exceptions.',
        },
      ],
    },
  ]
}

function vendorSections(args: BuildArgs): ArtifactSection[] {
  const { simplified } = args
  const common = generalSection(args)

  return [
    common,
    {
      id: 'vendor-crypto',
      title: 'Vendor Cryptographic Requirements',
      description: 'Minimum cryptographic capabilities vendors must demonstrate.',
      fields: [
        {
          id: 'pqc-readiness',
          label: 'PQC Readiness Requirements',
          type: 'checklist',
          options: [
            { value: 'pqc-roadmap', label: 'Published PQC migration roadmap' },
            { value: 'ml-kem-support', label: 'ML-KEM support (GA or beta)' },
            { value: 'ml-dsa-support', label: 'ML-DSA support (GA or beta)' },
            { value: 'hybrid-support', label: 'Hybrid mode support' },
            {
              value: 'fips-validated',
              label: 'FIPS 140-3 CMVP-validated crypto module (FIPS 140-2 Historical Sept 2026)',
            },
            { value: 'crypto-agile', label: 'Crypto-agile architecture (algorithm swappable)' },
            { value: 'cbom', label: 'Cryptographic Bill of Materials (CBOM) provided' },
          ],
          defaultValue: simplified
            ? ['pqc-roadmap', 'fips-validated']
            : ['pqc-roadmap', 'crypto-agile'],
        },
        {
          id: 'contract-clauses',
          label: 'Required Contract Clauses',
          type: 'textarea',
          placeholder: simplified
            ? 'e.g., Vendor commits to PQC-readiness by a stated date. Vendor discloses cryptographic vulnerabilities within 30 days.'
            : 'e.g., Vendor must achieve PQC readiness by [date]. Vendor must notify within 30 days of any cryptographic vulnerability. Vendor must support hybrid TLS (e.g., X25519MLKEM768 / RFC 10024) by [date]. Vendor must provide CBOM/SBOM with SHA-256 attestation on each release.',
        },
        {
          id: 'assessment-frequency',
          label: 'Vendor Assessment Frequency',
          type: 'select',
          options: [
            { value: 'quarterly', label: 'Quarterly' },
            { value: 'semi-annual', label: 'Semi-annually' },
            { value: 'annual', label: 'Annually' },
            { value: 'contract-renewal', label: 'At contract renewal' },
          ],
          defaultValue: 'annual',
        },
      ],
    },
    {
      id: 'exceptions',
      title: 'Exception Process',
      fields: [
        {
          id: 'exception-process',
          label: 'Vendor Exception Process',
          type: 'textarea',
          placeholder:
            'Describe how to handle vendors that cannot meet PQC requirements by the deadline.',
        },
      ],
    },
  ]
}

function migrationTimelineSections(args: BuildArgs): ArtifactSection[] {
  const { deadlineYear, dataSensitivity } = args
  const common = generalSection(args)

  const criticalSensitivity =
    dataSensitivity.includes('critical') || dataSensitivity.includes('high')

  return [
    common,
    {
      id: 'deadlines',
      title: 'Migration Deadlines',
      description: 'Phase deadlines for the PQC transition.',
      fields: [
        {
          id: 'transition-deadline',
          label: 'Overall Transition Deadline',
          type: 'text',
          placeholder: deadlineYear
            ? `Pre-populated: ${deadlineYear} (from your country assessment)`
            : 'e.g., 2030-12-31',
          defaultValue: deadlineYear ? String(deadlineYear) : '',
        },
        {
          id: 'phase-0-deadline',
          label: 'Phase 0: Crypto Discovery & Inventory Complete By',
          type: 'text',
          placeholder: 'e.g., Q1 2027',
        },
        {
          id: 'phase-1-deadline',
          label: 'Phase 1: Risk Assessment & Prioritization Complete By',
          type: 'text',
          placeholder: 'e.g., Q2 2027',
        },
        {
          id: 'phase-2-deadline',
          label: 'Phase 2: Hybrid Deployment Complete By',
          type: 'text',
          placeholder: 'e.g., Q4 2028',
        },
        {
          id: 'phase-3-deadline',
          label: 'Phase 3: Full PQC Migration Complete By',
          type: 'text',
          placeholder: 'e.g., Q4 2030',
        },
      ],
    },
    {
      id: 'prioritization',
      title: 'System Prioritization',
      description: 'Criteria for determining migration order.',
      fields: [
        {
          id: 'priority-criteria',
          label: 'Prioritization Criteria',
          type: 'checklist',
          options: [
            { value: 'data-sensitivity', label: 'Data sensitivity (HNDL risk)' },
            { value: 'compliance', label: 'Compliance obligations (FIPS, CMMC, etc.)' },
            { value: 'internet-facing', label: 'Internet-facing exposure' },
            { value: 'vendor-dependency', label: 'Vendor PQC readiness' },
            { value: 'business-criticality', label: 'Business criticality' },
            { value: 'data-retention', label: 'Long-term data retention requirements' },
          ],
          defaultValue: criticalSensitivity
            ? ['data-sensitivity', 'compliance', 'data-retention']
            : ['data-sensitivity', 'compliance'],
        },
        {
          id: 'hybrid-requirement',
          label: 'Hybrid Deployment Requirement',
          type: 'textarea',
          placeholder:
            'e.g., All new TLS endpoints must use hybrid key exchange (X25519MLKEM768) by [date]. Existing endpoints must transition to hybrid within 12 months.',
        },
      ],
    },
    {
      id: 'exceptions',
      title: 'Exception Process',
      fields: [
        {
          id: 'exception-process',
          label: 'Timeline Exception Process',
          type: 'textarea',
          placeholder:
            'Describe how teams can request deadline extensions and what compensating controls are required.',
        },
      ],
    },
  ]
}

function buildSections(args: BuildArgs): ArtifactSection[] {
  switch (args.policyType) {
    case 'crypto-algorithm':
      return cryptoAlgorithmSections(args)
    case 'key-management':
      return keyManagementSections(args)
    case 'vendor-requirements':
      return vendorSections(args)
    case 'migration-timeline':
      return migrationTimelineSections(args)
  }
}

// Exported (07192026, Batch 3) for the simulation's real-tool doc generator.
export function renderPolicyPreview(
  policyType: PolicyType,
  data: Record<string, Record<string, string | string[]>>
): string {
  const orgName = (data.general?.['org-name'] as string) || '[Organization Name]'
  const effectiveDate = (data.general?.['effective-date'] as string) || '[Effective Date]'
  const frameworks = (data.general?.frameworks as string[]) || []
  const policyOwner = (data.general?.['policy-owner'] as string) || '[Policy Owner]'
  const policyVersion = (data.general?.['policy-version'] as string) || '[Version]'
  const approver = (data.general?.approver as string) || '[Approver]'
  const reviewCadence = (data.general?.['review-cadence'] as string) || 'Annually'
  const jurisdiction = (data.general?.jurisdiction as string) || ''
  const industry = (data.general?.industry as string) || ''

  const policyTitle = POLICY_TYPES.find((p) => p.id === policyType)?.label || 'Policy'

  let md = `# ${orgName} - ${policyTitle}\n\n`
  md +=
    "_Hub educational policy draft template. Formal approval, legal review, and enforcement take place in your organization's own governance and policy-as-code systems._\n\n"
  md += `**Version:** ${policyVersion}\n\n`
  md += `**Effective Date:** ${effectiveDate}\n\n`
  md += `**Policy Owner:** ${policyOwner}\n\n`
  md += `**Approver:** ${approver}\n\n`
  md += `**Review Cadence:** ${reviewCadence}\n\n`
  if (jurisdiction) md += `**Jurisdiction:** ${jurisdiction}\n\n`
  if (industry) md += `**Industry:** ${industry}\n\n`
  md += `**Applicable Frameworks:** ${frameworks.length > 0 ? frameworks.join(', ') : 'None selected'}\n\n`
  md += `Generated: ${formatDateStamp(new Date())}\n\n---\n\n`

  const templateSections = [
    ...buildSections({
      policyType,
      country: '',
      industry: '',
      frameworkNames: [],
      deadlineYear: null,
      dataSensitivity: [],
      cryptoAgility: '',
      simplified: false,
    }),
    ...buildSections({
      policyType,
      country: '',
      industry: '',
      frameworkNames: [],
      deadlineYear: null,
      dataSensitivity: [],
      cryptoAgility: '',
      simplified: true,
    }),
  ]
  const sectionMap = new Map<string, ArtifactSection>()
  for (const s of templateSections) {
    const existing = sectionMap.get(s.id)
    if (!existing) {
      sectionMap.set(s.id, s)
    } else {
      const mergedFields = [...existing.fields]
      for (const f of s.fields) {
        const ef = mergedFields.find((x) => x.id === f.id)
        if (!ef) {
          mergedFields.push(f)
        } else if (f.options && ef.options) {
          const seen = new Set(ef.options.map((o) => o.value))
          ef.options = [...ef.options, ...f.options.filter((o) => !seen.has(o.value))]
        }
      }
      sectionMap.set(s.id, { ...existing, fields: mergedFields })
    }
  }

  const sectionKeys = Object.keys(data).filter((k) => k !== 'general')
  for (const sectionId of sectionKeys) {
    const sectionData = data[sectionId]
    const sectionDef = sectionMap.get(sectionId)
    const title =
      sectionDef?.title ??
      sectionId
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ')

    md += `## ${title}\n\n`

    for (const [fieldId, value] of Object.entries(sectionData)) {
      const fieldDef = sectionDef?.fields.find((f) => f.id === fieldId)
      const fieldLabel =
        fieldDef?.label ??
        fieldId
          .split('-')
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ')
      const optionLabel = (raw: string) =>
        fieldDef?.options?.find((o) => o.value === raw)?.label ?? raw

      if (Array.isArray(value)) {
        md += `### ${fieldLabel}\n\n`
        for (const item of value) {
          md += `- [x] ${optionLabel(item)}\n`
        }
        md += '\n'
      } else if (value) {
        const displayValue =
          fieldId === 'rotation-period'
            ? ((
                {
                  '90-days': '90 days',
                  '180-days': '180 days',
                  '1-year': '1 year',
                  '2-years': '2 years',
                } as const
              )[value as '90-days' | '180-days' | '1-year' | '2-years'] ?? optionLabel(value))
            : optionLabel(value)
        md += `**${fieldLabel}:** ${displayValue}\n\n`
      }
    }
  }

  // N5: sanitize non-ASCII punctuation in the exported markdown string only.
  md = md.replace(/—/g, '-').replace(/–/g, '-').replace(/[‘’]/g, "'").replace(/[“”]/g, '"')

  return md
}

interface KpiDriftRule {
  kpi: string
  threshold: string
  policyAction: string
}

type PolicyFormData = Record<string, Record<string, string | string[]>>
interface OriginalPolicySnapshot {
  id: string
  title: string
  data: string
  createdAt: number
  inputs?: unknown
}
interface PolicyRuleDraft {
  // Missing means legacy rendered content, not an empty editable list.
  kpiDriftRules?: KpiDriftRule[]
  originalPolicySnapshot?: OriginalPolicySnapshot
}
const EMPTY_RULES: KpiDriftRule[] = []
const EMPTY_RULE_DRAFT: PolicyRuleDraft = { kpiDriftRules: EMPTY_RULES }

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined
}
function isRuleList(value: unknown): value is KpiDriftRule[] {
  return (
    Array.isArray(value) &&
    value.every((rule) => {
      const row = asRecord(rule)
      return (
        typeof row?.kpi === 'string' &&
        typeof row.threshold === 'string' &&
        typeof row.policyAction === 'string'
      )
    })
  )
}
function originalSnapshot(value: unknown): OriginalPolicySnapshot | undefined {
  const row = asRecord(value)
  return row && typeof row.data === 'string' && typeof row.id === 'string'
    ? (row as unknown as OriginalPolicySnapshot)
    : undefined
}
function readPolicyDrafts(documents: ExecutiveDocument[]) {
  // Keep future subtype keys and their data opaque, including explicit empty
  // rule arrays. The existing shared store saves one document per module/type.
  const drafts = new Map<string, unknown>()
  for (const doc of documents) {
    const inputs = asRecord(doc.inputs)
    if (!inputs) continue
    const aggregate = asRecord(inputs.policyDraftsByType)
    const candidates = aggregate ? Object.entries(aggregate) : []
    if (typeof inputs.policyType === 'string') candidates.push([inputs.policyType, inputs])
    for (const [type, value] of candidates) {
      if (drafts.has(type)) continue
      if (!POLICY_TYPES.some((p) => p.id === type)) {
        drafts.set(type, value)
        continue
      }
      const draft = asRecord(value) ?? {}
      const snapshot = originalSnapshot(draft.originalPolicySnapshot)
      drafts.set(type, {
        ...draft,
        ...(!isRuleList(draft.kpiDriftRules) && !snapshot
          ? {
              originalPolicySnapshot: {
                id: doc.id,
                title: doc.title,
                data: doc.data,
                createdAt: doc.createdAt,
                inputs: doc.inputs,
              },
            }
          : {}),
      })
    }
  }
  return {
    byType: Object.fromEntries(drafts) as Record<string, unknown>,
    baseInputs: asRecord(documents[0]?.inputs) ?? {},
  }
}
function rulesForSavedDraft(value: unknown): PolicyRuleDraft {
  const draft = asRecord(value)
  if (!draft) return EMPTY_RULE_DRAFT
  return {
    ...(isRuleList(draft.kpiDriftRules) ? { kpiDriftRules: draft.kpiDriftRules } : {}),
    ...(originalSnapshot(draft.originalPolicySnapshot)
      ? { originalPolicySnapshot: originalSnapshot(draft.originalPolicySnapshot) }
      : {}),
  }
}
function renderRuleDraft(draft: PolicyRuleDraft): string {
  let md = draft.kpiDriftRules ? renderKpiDriftRulesMd(draft.kpiDriftRules) : ''
  if (draft.originalPolicySnapshot) {
    md += '\n---\n\n## Preserved original policy snapshot (read-only)\n\n'
    md +=
      'The loaded document did not record editable rule inputs. This is the original rendered document, not recovered editable rules.\n\n'
    // Do not parse arbitrary old Markdown or replace an unrecorded array with
    // an empty one. Keep the full original text, including ambiguous tables.
    md += draft.originalPolicySnapshot.data
  }
  return md
}

function renderKpiDriftRulesMd(rules: KpiDriftRule[]): string {
  let md = '\n---\n\n## Hub sample KPI drift rules\n\n'
  if (rules.length === 0) {
    md +=
      '_No sample drift rules defined. These illustrative rows can link a chosen threshold to a policy-review action; they do not enforce policy._\n\n'
  } else {
    md += '| KPI | Threshold | Policy action when threshold breached |\n|---|---|---|\n'
    for (const r of rules) {
      const cell = (value: string) =>
        (value || '-')
          .replace(/\\/g, '\\\\')
          .replace(/\|/g, '\\|')
          .replace(/\r\n|\r|\n/g, ' ')
      md += `| ${cell(r.kpi)} | ${cell(r.threshold)} | ${cell(r.policyAction)} |\n`
    }
    md += '\n'
  }
  md += '\n---\n\n'
  md +=
    '*Related reading: NIST CSWP 39-upd1 §5.2 - Crypto Security Policy Enforcement, and §6.5 - Maturity Assessment for Crypto Agility. These Hub sample rules are not a NIST-prescribed feedback loop or maturity assessment. https://doi.org/10.6028/NIST.CSWP.39-upd1*\n'

  // N5: sanitize non-ASCII punctuation in the exported markdown string only.
  md = md.replace(/—/g, '-').replace(/–/g, '-').replace(/[‘’]/g, "'").replace(/[“”]/g, '"')

  return md
}

interface PolicyTemplateGeneratorProps {
  raciOutput?: RACIOutput | null
  onOutput?: (output: PolicyOutput) => void
}

export const PolicyTemplateGenerator: React.FC<PolicyTemplateGeneratorProps> = ({
  raciOutput,
  onOutput,
}) => {
  const [activePolicyType, setActivePolicyType] = useState<PolicyType>('crypto-algorithm')
  const { addExecutiveDocument } = useModuleStore()
  const savedPolicyDrafts = useSavedArtifactDocuments('policy-draft')
  const execData = useExecutiveModuleData()
  const country = useAssessmentStore((s) => s.country)
  const industry = useAssessmentStore((s) => s.industry)
  const dataSensitivity = useAssessmentStore((s) => s.dataSensitivity)
  const cryptoAgility = useAssessmentStore((s) => s.cryptoAgility)
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const savedDrafts = useMemo(() => readPolicyDrafts(savedPolicyDrafts), [savedPolicyDrafts])
  const [ruleDraftsByType, setRuleDraftsByType] = useState<
    Partial<Record<PolicyType, PolicyRuleDraft>>
  >({})
  const activeRuleDraft = useMemo(
    () =>
      ruleDraftsByType[activePolicyType] ??
      rulesForSavedDraft(savedDrafts.byType[activePolicyType]),
    [ruleDraftsByType, activePolicyType, savedDrafts]
  )
  const kpiDriftRules = activeRuleDraft.kpiDriftRules ?? EMPTY_RULES
  const preservingLegacyRules = activeRuleDraft.kpiDriftRules === undefined
  const updateRuleDraft = (update: (draft: PolicyRuleDraft) => PolicyRuleDraft) =>
    setRuleDraftsByType((prev) => ({
      ...prev,
      [activePolicyType]: update(prev[activePolicyType] ?? activeRuleDraft),
    }))

  useEffect(() => {
    if (!onOutput) return
    onOutput({ policyType: activePolicyType, targetYear: null })
  }, [activePolicyType, onOutput])

  const addKpiDriftRule = () =>
    updateRuleDraft((prev) => ({
      ...prev,
      kpiDriftRules: [...(prev.kpiDriftRules ?? []), { kpi: '', threshold: '', policyAction: '' }],
    }))
  const updateKpiDriftRule = (idx: number, patch: Partial<KpiDriftRule>) =>
    updateRuleDraft((prev) => ({
      ...prev,
      kpiDriftRules: (prev.kpiDriftRules ?? []).map((row, i) =>
        i === idx ? { ...row, ...patch } : row
      ),
    }))
  const removeKpiDriftRule = (idx: number) =>
    updateRuleDraft((prev) => ({
      ...prev,
      kpiDriftRules: (prev.kpiDriftRules ?? []).filter((_, i) => i !== idx),
    }))

  const simplified = selectedPersona === 'executive' || selectedPersona === 'curious'

  const frameworkNames = useMemo(
    () => execData.frameworksByIndustry.map((f) => f.label).slice(0, 12),
    [execData.frameworksByIndustry]
  )

  const sections = useMemo(() => {
    const built = buildSections({
      policyType: activePolicyType,
      frameworkNames,
      deadlineYear: execData.migrationDeadlineYear,
      country,
      industry,
      dataSensitivity,
      cryptoAgility,
      simplified,
    })
    if (!raciOutput) return built
    // Suggest the policy owner only when the upstream activity has one accountable role.
    return built.map((section) => {
      if (section.id !== 'general') return section
      return {
        ...section,
        fields: section.fields.map((field) => {
          if (field.id === 'policy-owner' && raciOutput.accountableRole) {
            return { ...field, defaultValue: raciOutput.accountableRole }
          }
          return field
        }),
      }
    })
  }, [
    activePolicyType,
    frameworkNames,
    execData.migrationDeadlineYear,
    country,
    industry,
    dataSensitivity,
    cryptoAgility,
    simplified,
    raciOutput,
  ])

  const handleExport = useCallback(
    (data: Record<string, Record<string, string | string[]>>) => {
      const markdown = markSampleReport(
        data,
        renderPolicyPreview(activePolicyType, data) + renderRuleDraft(activeRuleDraft)
      )
      const policyLabel = POLICY_TYPES.find((p) => p.id === activePolicyType)?.label || 'Policy'

      const previousDraft = asRecord(savedDrafts.byType[activePolicyType]) ?? {}
      const draft: Record<string, unknown> = {
        ...previousDraft,
        formData: data,
        ...activeRuleDraft,
      }
      if (preservingLegacyRules) delete draft.kpiDriftRules
      const inputs: Record<string, unknown> = {
        ...savedDrafts.baseInputs,
        policyType: activePolicyType,
        formData: data,
        policyDraftsByType: { ...savedDrafts.byType, [activePolicyType]: draft },
      }
      // Do not carry the previous active subtype's rules/snapshot into another.
      delete inputs.kpiDriftRules
      delete inputs.originalPolicySnapshot
      if (!preservingLegacyRules) inputs.kpiDriftRules = kpiDriftRules
      if (activeRuleDraft.originalPolicySnapshot)
        inputs.originalPolicySnapshot = activeRuleDraft.originalPolicySnapshot

      addExecutiveDocument({
        id: `policy-draft-${activePolicyType}-${Date.now()}`,
        moduleId: 'pqc-governance',
        type: 'policy-draft',
        title: policyLabel,
        data: markdown,
        inputs,
        createdAt: Date.now(),
      })
    },
    [
      activePolicyType,
      addExecutiveDocument,
      kpiDriftRules,
      activeRuleDraft,
      preservingLegacyRules,
      savedDrafts,
    ]
  )

  const seedSources: string[] = []
  if (industry) seedSources.push(`industry (${industry})`)
  if (country) seedSources.push(`country (${country})`)
  if (execData.myFrameworks.length > 0)
    seedSources.push(
      `${execData.myFrameworks.length} framework${execData.myFrameworks.length !== 1 ? 's' : ''} from /compliance`
    )
  if (dataSensitivity.length > 0) seedSources.push(`${dataSensitivity.length} sensitivity classes`)
  if (cryptoAgility) seedSources.push(`crypto agility (${cryptoAgility})`)
  if (execData.migrationDeadlineYear)
    seedSources.push(`deadline ${execData.migrationDeadlineYear} from /timeline`)
  if (raciOutput?.accountableRole)
    seedSources.push(`RACI owner (${raciOutput.accountableRole}) from Step 1`)

  return (
    <div className="space-y-6">
      {seedSources.length > 0 && (
        <PreFilledBanner
          sources={seedSources}
          summary={`Policy fields seeded from ${seedSources.join(' + ')}.`}
        />
      )}
      <p className="text-sm text-muted-foreground">
        Select a policy type, fill in the template fields, and export a customized educational PQC
        policy draft. Framework options, jurisdiction, and industry are auto-populated from your
        assessment data when available; key rotation intervals are chosen per key type rather than
        inferred.
        {simplified && (
          <>
            {' '}
            <span className="text-primary">Simplified view</span> active — advanced algorithm
            variants and parameter-level options are hidden. Switch persona to Architect or
            Developer for the full governance detail.
          </>
        )}
      </p>

      {/* Policy Type Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {POLICY_TYPES.map((pt) => {
          const Icon = pt.icon
          return (
            <OptionTile
              key={pt.id}
              id={pt.id}
              label={pt.label}
              description={pt.description}
              selected={activePolicyType === pt.id}
              onSelect={(id) => setActivePolicyType(id as PolicyType)}
              icon={<Icon size={16} className="text-primary" />}
            />
          )
        })}
      </div>

      {/* Active policy banner */}
      {(() => {
        const active = POLICY_TYPES.find((p) => p.id === activePolicyType)
        if (!active) return null
        const Icon = active.icon
        return (
          <div
            className="glass-panel p-4 border-l-4 border-primary flex items-start gap-3"
            data-testid="active-policy-banner"
          >
            <Icon size={20} className="text-primary mt-0.5 shrink-0" />
            <div>
              <h2 className="type-section-title">Editing: {active.label}</h2>
              <p className="text-xs text-muted-foreground mt-0.5">{active.sectionSummary}</p>
            </div>
          </div>
        )
      })()}

      {/* ArtifactBuilder */}
      <ArtifactBuilder
        hasDocumentSeed={seedSources.length > 0}
        sampleFill={policySample(
          industry || 'general',
          'mid-size technology company (US)',
          activePolicyType
        )}
        key={activePolicyType}
        saveRevision={JSON.stringify(activeRuleDraft)}
        title={POLICY_TYPES.find((p) => p.id === activePolicyType)?.label || 'Policy'}
        description={POLICY_TYPES.find((p) => p.id === activePolicyType)?.description}
        sections={sections}
        onExport={handleExport}
        initialData={
          asRecord(savedDrafts.byType[activePolicyType])?.formData as PolicyFormData | undefined
        }
        exportFilename={`pqc-${activePolicyType}-policy`}
        renderPreview={(data) =>
          renderPolicyPreview(activePolicyType, data) + renderRuleDraft(activeRuleDraft)
        }
        exportFormats={['markdown', 'csv', 'docx', 'pdf']}
        renderCsv={(data) =>
          decisionModelToCsv({
            policyType: activePolicyType,
            inputs: data,
            rules: activeRuleDraft,
            decisionBrief:
              renderPolicyPreview(activePolicyType, data) + renderRuleDraft(activeRuleDraft),
          })
        }
        wideTable
      />

      {/* Hub sample drift rules; related source sections do not prescribe this mechanism. */}
      <div className="glass-panel p-4 space-y-3">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h3 className="type-block-title">Hub sample KPI drift rules</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Choose illustrative KPI thresholds and policy-review actions. These Hub sample rows
              export with the policy but do not execute or enforce it. Related NIST CSWP.39 §5.2
              policy and §6.5 maturity discussions do not prescribe this feedback mechanism or a
              scoring threshold.
            </p>
          </div>
          {!preservingLegacyRules && (
            <Button type="button" variant="outline" size="sm" onClick={addKpiDriftRule}>
              + Add drift rule
            </Button>
          )}
        </div>
        {activeRuleDraft.originalPolicySnapshot && (
          <Expander
            title="Original policy snapshot (read-only)"
            className="rounded-lg border border-border px-3"
          >
            <p className="text-xs text-muted-foreground my-2">
              The loaded document did not record editable rule inputs. This snapshot preserves its
              original rendered text; these are not recovered editable rules.
            </p>
            <pre className="whitespace-pre-wrap break-words text-xs">
              {activeRuleDraft.originalPolicySnapshot.data}
            </pre>
          </Expander>
        )}
        {preservingLegacyRules ? (
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Legacy rule text is preserved read-only when this policy is saved or exported. Start a
              replacement list only if you want to enter new editable rules; the original snapshot
              will remain in the saved draft and export history.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => updateRuleDraft((prev) => ({ ...prev, kpiDriftRules: [] }))}
            >
              Start replacement rule list
            </Button>
          </div>
        ) : kpiDriftRules.length === 0 ? (
          <p className="text-xs text-muted-foreground italic">No drift rules defined.</p>
        ) : (
          <div className="space-y-2">
            {kpiDriftRules.map((row, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-start">
                <input
                  type="text"
                  className="text-sm rounded-md border border-input bg-background p-2 max-md:min-h-touch"
                  placeholder="KPI (e.g., FIPS coverage %)"
                  value={row.kpi}
                  onChange={(e) => updateKpiDriftRule(idx, { kpi: e.target.value })}
                  aria-label="KPI"
                />
                <input
                  type="text"
                  className="text-sm rounded-md border border-input bg-background p-2 max-md:min-h-touch"
                  placeholder="Threshold (e.g., < 80%)"
                  value={row.threshold}
                  onChange={(e) => updateKpiDriftRule(idx, { threshold: e.target.value })}
                  aria-label="Threshold"
                />
                <div className="flex gap-1">
                  <input
                    type="text"
                    className="text-sm rounded-md border border-input bg-background p-2 flex-1 max-md:min-h-touch"
                    placeholder="Policy action"
                    value={row.policyAction}
                    onChange={(e) => updateKpiDriftRule(idx, { policyAction: e.target.value })}
                    aria-label="Policy action"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeKpiDriftRule(idx)}
                    aria-label="Remove drift rule"
                    className="h-9 w-9 p-0 text-muted-foreground hover:text-destructive max-md:min-h-touch max-md:min-w-touch"
                  >
                    ×
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
