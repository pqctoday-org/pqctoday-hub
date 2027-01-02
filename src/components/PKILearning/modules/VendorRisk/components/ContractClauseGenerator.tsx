// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection */
import { markSampleReport } from '@/components/PKILearning/common/executive/toolSamples'
import { decisionModelToCsv } from '@/services/export/decisionModelCsv'
import React, { useCallback } from 'react'
import { ArtifactBuilder } from '../../../common/executive'
import type { ArtifactSection } from '../../../common/executive'
import { useModuleStore } from '@/store/useModuleStore'
import { useExecutiveModuleData } from '@/hooks/useExecutiveModuleData'
import { useAssessmentStore } from '@/store/useAssessmentStore'
import { useSavedArtifactInputs, useSavedArtifactOutput } from '@/hooks/useSavedArtifactInputs'
import { PreFilledBanner } from '@/components/BusinessCenter/widgets/PreFilledBanner'
import type { ScorecardOutput } from './VendorScorecardBuilder'
import {
  CNSA_ACQUISITION_LABEL,
  CNSA_MANDATE_LABEL,
  CNSA_PHASE_OUT_LABEL,
} from '../../PQCRiskManagement/data/cnsaLabels'
import { formatDateStamp } from '@/lib/format'

const MODULE_ID = 'vendor-risk'

export const CONTRACT_SECTIONS: ArtifactSection[] = [
  {
    id: 'pqc-timeline',
    title: 'PQC Timeline Requirements',
    description:
      'Define when vendors must achieve post-quantum cryptographic readiness. Anchoring vendor deadlines to your own migration timeline is the primary lever for keeping vendor delay off your critical path. For US federal civilian contracting, also track EO 14412, OMB M-26-15, and the directed FAR contractor rule.',
    fields: [
      {
        id: 'deadline-year',
        label: 'PQC Compliance Deadline Year',
        type: 'select',
        placeholder: 'Select deadline year',
        options: [
          {
            value: '2027',
            label: `2027 — ${CNSA_ACQUISITION_LABEL}`,
          },
          {
            value: '2028',
            label: '2028 — UK NCSC Phase 1 discovery & migration plan / early sector milestones',
          },
          {
            value: '2030',
            label: `2030 — ${CNSA_PHASE_OUT_LABEL}`,
          },
          {
            value: '2031',
            label: `2031 — ${CNSA_MANDATE_LABEL}`,
          },
          {
            value: '2033',
            label:
              '2033 — Legacy 2022 CNSA 2.0 schedule (superseded by 31 Dec 2030 NSM-10 / EO 14412 phase-out)',
          },
          {
            value: '2035',
            label: '2035 — NSM-10 quantum-risk objective / NIST IR 8547 classical disallowance',
          },
          {
            value: '2025',
            label:
              '2025 — NSA 2022 category guidance (older schedule): prefer CNSA 2.0 for new software and firmware signing',
          },
        ],
      },
      {
        id: 'algorithm-requirements',
        label: 'Required PQC Algorithms',
        type: 'checklist',
        options: [
          { value: 'ml-kem', label: 'ML-KEM (FIPS 203) — Key Encapsulation' },
          { value: 'ml-dsa', label: 'ML-DSA (FIPS 204) — Digital Signatures' },
          { value: 'slh-dsa', label: 'SLH-DSA (FIPS 205) — Stateless Hash Signatures' },
          { value: 'lms-hss', label: 'LMS/HSS (SP 800-208) — Stateful Hash Signatures' },
          {
            value: 'hybrid-composite',
            label:
              'Hybrid / Composite Profiles (RFC 10024 TLS 1.3, RFC 10073 X.509, RFC 10082 CMS)',
          },
        ],
      },
      {
        id: 'penalty',
        label: 'Non-Compliance Penalty',
        type: 'textarea',
        placeholder:
          'e.g., "Failure to achieve PQC readiness by the deadline constitutes a material breach, entitling the buyer to terminate with 90 days notice and recover migration costs up to..."',
      },
    ],
  },
  {
    id: 'fips-mandate',
    title: 'FIPS Validation Mandate',
    description:
      'Where your policy or contract requires validated cryptographic modules, require an Active FIPS 140-3 CMVP module certificate for the modules that cover the PQC operations in scope — not ACVP/CAVP algorithm-only validation, vendor marketing claims, or FIPS 140-2 (which moved to the CMVP Historical List in September 2026; CMVP says Federal Agencies should not include these modules in new systems). This is a procurement control of this module, not a CSWP 39 requirement; NIST CSWP 39 §5.3 notes that the supply chains depend on the maturity of standards, protocols, and the cryptographic validation program.',
    fields: [
      {
        id: 'validation-level',
        label: 'Required FIPS 140-3 Security Level',
        type: 'select',
        placeholder: 'Select security level',
        options: [
          { value: 'level-1', label: 'Level 1 — Basic security' },
          { value: 'level-2', label: 'Level 2 — Tamper evidence' },
          { value: 'level-3', label: 'Level 3 — Tamper resistance' },
          { value: 'level-4', label: 'Level 4 — Physical security' },
        ],
      },
      {
        id: 'validation-timeline',
        label: 'Validation Achievement Timeline',
        type: 'text',
        placeholder: 'e.g., "Within 12 months of contract execution"',
      },
      {
        id: 'evidence-requirements',
        label: 'Evidence Requirements',
        type: 'checklist',
        options: [
          { value: 'cmvp-cert', label: 'CMVP Certificate Number' },
          { value: 'module-name', label: 'Validated Module Name and Version' },
          { value: 'test-lab', label: 'Accredited Testing Lab Report' },
          { value: 'algorithm-list', label: 'Approved Algorithm List (CAVP)' },
        ],
      },
    ],
  },
  {
    id: 'cbom-delivery',
    title: 'CBOM Delivery',
    description:
      'Mandate delivery of a Cryptographic Bill of Materials for supply chain visibility. A CBOM supports component visibility (NIST CSWP 39-upd1 §5.3 describes a comprehensive list of cryptographic components as input to decisions about updating or replacing them), but a supplier-produced CBOM is still self-attestation: check it against scoped independent testing, validation records and change evidence.',
    fields: [
      {
        id: 'delivery-frequency',
        label: 'Delivery Frequency',
        type: 'select',
        placeholder: 'Select frequency',
        options: [
          { value: 'per-release', label: 'Per Major Release' },
          { value: 'quarterly', label: 'Quarterly' },
          { value: 'semi-annual', label: 'Semi-annually' },
          { value: 'annual', label: 'Annually' },
        ],
      },
      {
        id: 'format',
        label: 'Required Format',
        type: 'select',
        placeholder: 'Select format',
        options: [
          {
            value: 'cyclonedx-1.7',
            label: 'CycloneDX 1.7 (current — cryptoProperties + Citations)',
          },
          { value: 'cyclonedx-1.6', label: 'CycloneDX 1.6 (cryptoProperties, no Citations)' },
          { value: 'spdx-3.0', label: 'SPDX 3.0' },
          { value: 'custom', label: 'Vendor-specific (with mapping)' },
        ],
      },
      {
        id: 'scope',
        label: 'Scope of CBOM',
        type: 'checklist',
        options: [
          { value: 'algorithms', label: 'All cryptographic algorithms and key sizes' },
          { value: 'protocols', label: 'TLS/SSH/IPsec protocol versions' },
          { value: 'certificates', label: 'Certificate types and validity' },
          { value: 'dependencies', label: 'Cryptographic library dependencies' },
          { value: 'quantum-status', label: 'Quantum vulnerability assessment per algorithm' },
        ],
      },
    ],
  },
  {
    id: 'change-notification',
    title: 'Crypto Change Notification',
    description:
      'Require advance notice for any changes to cryptographic implementations. Silent algorithm changes break your own inventory and risk assessment the moment they ship.',
    fields: [
      {
        id: 'notice-period',
        label: 'Minimum Notice Period',
        type: 'select',
        placeholder: 'Select notice period',
        options: [
          { value: '30-days', label: '30 days' },
          { value: '60-days', label: '60 days' },
          { value: '90-days', label: '90 days' },
          { value: '180-days', label: '180 days' },
        ],
      },
      {
        id: 'approval-process',
        label: 'Approval Process',
        type: 'textarea',
        placeholder:
          'e.g., "All cryptographic changes require written approval from the buyer\'s CISO office before deployment to production..."',
      },
      {
        id: 'testing-requirements',
        label: 'Testing Requirements',
        type: 'checklist',
        options: [
          { value: 'regression', label: 'Full regression test results' },
          { value: 'interop', label: 'Interoperability testing with buyer systems' },
          { value: 'performance', label: 'Performance impact assessment' },
          { value: 'fips-revalidation', label: 'FIPS revalidation if module changes' },
        ],
      },
    ],
  },
  {
    id: 'audit-rights',
    title: 'Audit Rights',
    description:
      'Reserve the right to audit vendor cryptographic practices, sub-processor flow-down, and crypto exit/substitution readiness (e.g., DORA Art. 28/30 for financial ICT third parties). Audit rights convert vendor PQC commitments from a one-time questionnaire response into an ongoing, verifiable obligation.',
    fields: [
      {
        id: 'audit-frequency',
        label: 'Audit Frequency',
        type: 'select',
        placeholder: 'Select frequency',
        options: [
          { value: 'annual', label: 'Annual' },
          { value: 'semi-annual', label: 'Semi-annual' },
          { value: 'on-demand', label: 'On-demand (with reasonable notice)' },
          { value: 'incident', label: 'Post-incident only' },
        ],
      },
      {
        id: 'audit-scope',
        label: 'Audit Scope',
        type: 'checklist',
        options: [
          { value: 'key-management', label: 'Key management practices' },
          { value: 'algorithm-inventory', label: 'Cryptographic algorithm inventory' },
          { value: 'compliance-records', label: 'FIPS/PQC compliance records' },
          { value: 'incident-response', label: 'Crypto incident response procedures' },
          { value: 'pqc-roadmap', label: 'PQC migration roadmap progress' },
        ],
      },
      {
        id: 'access-requirements',
        label: 'Access Requirements',
        type: 'textarea',
        placeholder:
          'e.g., "Vendor shall provide buyer or its designated third-party auditor with reasonable access to documentation, personnel, and systems..."',
      },
    ],
  },
]

export function renderContractPreview(
  data: Record<string, Record<string, string | string[]>>
): string {
  let md = '# PQC VENDOR CONTRACT REQUIREMENTS\n\n'
  md += `**Document Generated:** ${formatDateStamp(new Date())}\n`
  md += '**Classification:** Draft — For Legal Review\n\n---\n\n'

  // PQC Timeline
  const timeline = data['pqc-timeline'] || {}
  md += '## ARTICLE 1. POST-QUANTUM CRYPTOGRAPHIC READINESS\n\n'
  md += `**1.1** Vendor shall achieve full compliance with NIST post-quantum cryptographic standards no later than **${timeline['deadline-year'] || '[YEAR]'}**.\n\n`

  const algos = Array.isArray(timeline['algorithm-requirements'])
    ? timeline['algorithm-requirements']
    : []
  if (algos.length > 0) {
    md += '**1.2** Vendor products shall support the following algorithms:\n'
    const algoLabels: Record<string, string> = {
      'ml-kem': 'ML-KEM (FIPS 203)',
      'ml-dsa': 'ML-DSA (FIPS 204)',
      'slh-dsa': 'SLH-DSA (FIPS 205)',
      'lms-hss': 'LMS/HSS (SP 800-208)',
      'hybrid-composite':
        'Hybrid / Composite Profiles (RFC 10024 TLS 1.3, RFC 10073 X.509, RFC 10082 CMS)',
    }
    for (const a of algos) {
      md += `  - ${algoLabels[a] || a}\n`
    }
    md += '\n'
  }

  if (timeline['penalty']) {
    md += `**1.3 Non-Compliance:** ${timeline['penalty']}\n\n`
  }

  // FIPS Mandate
  const fips = data['fips-mandate'] || {}
  md += '## ARTICLE 2. FIPS 140-3 VALIDATION\n\n'
  const levelLabels: Record<string, string> = {
    'level-1': 'Security Level 1',
    'level-2': 'Security Level 2',
    'level-3': 'Security Level 3',
    'level-4': 'Security Level 4',
  }
  md += `**2.1** All cryptographic modules shall maintain FIPS 140-3 validation at **${levelLabels[fips['validation-level'] as string] || '[LEVEL]'}** or higher.\n\n`

  if (fips['validation-timeline']) {
    md += `**2.2 Timeline:** ${fips['validation-timeline']}\n\n`
  }

  const evidence = Array.isArray(fips['evidence-requirements']) ? fips['evidence-requirements'] : []
  if (evidence.length > 0) {
    md += '**2.3 Evidence Required:**\n'
    const evidenceLabels: Record<string, string> = {
      'cmvp-cert': 'CMVP Certificate Number',
      'module-name': 'Validated Module Name and Version',
      'test-lab': 'Accredited Testing Lab Report',
      'algorithm-list': 'Approved Algorithm List (CAVP)',
    }
    for (const e of evidence) {
      md += `  - ${evidenceLabels[e] || e}\n`
    }
    md += '\n'
  }

  // CBOM
  const cbom = data['cbom-delivery'] || {}
  const deliveryFrequencyLabels: Record<string, string> = {
    'per-release': 'per major release',
    quarterly: 'quarterly',
    'semi-annual': 'semi-annually',
    annual: 'annually',
  }
  const formatLabels: Record<string, string> = {
    'cyclonedx-1.7': 'CycloneDX 1.7',
    'cyclonedx-1.6': 'CycloneDX 1.6',
    'spdx-3.0': 'SPDX 3.0',
    custom: 'vendor-specific (with schema mapping)',
  }
  const deliveryFreqText =
    deliveryFrequencyLabels[cbom['delivery-frequency'] as string] ||
    (cbom['delivery-frequency'] as string) ||
    '[FREQUENCY]'
  const formatText =
    formatLabels[cbom['format'] as string] || (cbom['format'] as string) || '[FORMAT]'
  md += '## ARTICLE 3. CRYPTOGRAPHIC BILL OF MATERIALS\n\n'
  md += `**3.1** Vendor shall deliver a Cryptographic Bill of Materials (CBOM) **${deliveryFreqText}** in **${formatText}** format.\n\n`

  const scope = Array.isArray(cbom['scope']) ? cbom['scope'] : []
  if (scope.length > 0) {
    md += '**3.2 CBOM Scope:**\n'
    const scopeLabels: Record<string, string> = {
      algorithms: 'All cryptographic algorithms and key sizes',
      protocols: 'TLS/SSH/IPsec protocol versions',
      certificates: 'Certificate types and validity periods',
      dependencies: 'Cryptographic library dependencies',
      'quantum-status': 'Quantum vulnerability assessment per algorithm',
    }
    for (const s of scope) {
      md += `  - ${scopeLabels[s] || s}\n`
    }
    md += '\n'
  }

  md +=
    "**3.3 Verification:** The CBOM is the Vendor's own inventory of cryptographic components and is not, by itself, independent verification. Buyer may check it against scoped independent testing, validation records (for example CMVP certificates and CAVP algorithm validations), and change and delivery evidence for the same release.\n\n"

  // Change Notification
  const change = data['change-notification'] || {}
  const noticePeriodLabels: Record<string, string> = {
    '30-days': '30 days',
    '60-days': '60 days',
    '90-days': '90 days',
    '180-days': '180 days',
  }
  const noticeText =
    noticePeriodLabels[change['notice-period'] as string] ||
    (change['notice-period'] as string) ||
    '[PERIOD]'
  md += '## ARTICLE 4. CRYPTOGRAPHIC CHANGE NOTIFICATION\n\n'
  md += `**4.1** Vendor shall provide a minimum of **${noticeText}** advance written notice before any change to cryptographic implementations.\n\n`

  if (change['approval-process']) {
    md += `**4.2 Approval Process:** ${change['approval-process']}\n\n`
  }

  const testing = Array.isArray(change['testing-requirements'])
    ? change['testing-requirements']
    : []
  if (testing.length > 0) {
    md += '**4.3 Testing Requirements:**\n'
    const testLabels: Record<string, string> = {
      regression: 'Full regression test results',
      interop: 'Interoperability testing with buyer systems',
      performance: 'Performance impact assessment',
      'fips-revalidation': 'FIPS revalidation if module changes',
    }
    for (const t of testing) {
      md += `  - ${testLabels[t] || t}\n`
    }
    md += '\n'
  }

  // Audit Rights
  const audit = data['audit-rights'] || {}
  const auditFrequencyLabels: Record<string, string> = {
    annual: 'annually',
    'semi-annual': 'semi-annually',
    'on-demand': 'on-demand (with reasonable notice)',
    incident: 'on a post-incident basis',
  }
  const auditFreqText =
    auditFrequencyLabels[audit['audit-frequency'] as string] ||
    (audit['audit-frequency'] as string) ||
    '[FREQUENCY]'
  md += '## ARTICLE 5. AUDIT RIGHTS\n\n'
  md += `**5.1** Buyer reserves the right to audit Vendor cryptographic practices **${auditFreqText}**.\n\n`

  const auditScope = Array.isArray(audit['audit-scope']) ? audit['audit-scope'] : []
  if (auditScope.length > 0) {
    md += '**5.2 Audit Scope:**\n'
    const auditLabels: Record<string, string> = {
      'key-management': 'Key management practices',
      'algorithm-inventory': 'Cryptographic algorithm inventory',
      'compliance-records': 'FIPS/PQC compliance records',
      'incident-response': 'Crypto incident response procedures',
      'pqc-roadmap': 'PQC migration roadmap progress',
    }
    for (const a of auditScope) {
      md += `  - ${auditLabels[a] || a}\n`
    }
    md += '\n'
  }

  if (audit['access-requirements']) {
    md += `**5.3 Access:** ${audit['access-requirements']}\n\n`
  }

  md += '---\n\n'
  md +=
    '*This document is generated for educational purposes. Consult legal counsel before incorporating into vendor agreements.*\n'

  md += '\n---\n\n'
  md +=
    '*Background on supply chains: NIST CSWP 39-upd1 (Considerations for Achieving Crypto Agility: Strategies and Practices) §5.3. The clauses are drafting guidance, not text from that paper. https://doi.org/10.6028/NIST.CSWP.39-upd1*\n'

  // N5: sanitize non-ASCII punctuation in the exported markdown string only.
  md = md.replace(/—/g, '-').replace(/–/g, '-').replace(/[‘’]/g, "'").replace(/[“”]/g, '"')

  return md
}

// Auto-run demo fill — scenario: Finance & Banking · US · regulated vendor.
// Values from the framework (Phase 7 vendor governance) + each field's option set.
// Exported (Wave 5, WP5.3): also the sample input for REAL_DOC_GENERATORS['contract-clause']
// (realToolDocs.ts) — the sim's exec-tour fast-forward calls THIS same data through
// renderContractPreview, so it can never drift from what this tool actually produces.
export const CONTRACT_DEMO_FILL: Record<string, Record<string, string | string[]>> = {
  'pqc-timeline': {
    'deadline-year': '2030',
    'algorithm-requirements': ['ml-kem', 'ml-dsa'],
    penalty:
      'Failure to achieve PQC readiness by the deadline is a material breach: the buyer may terminate with 90 days notice and recover documented migration costs.',
  },
  'fips-mandate': {
    'validation-level': 'level-3',
    'validation-timeline': 'Within 12 months of contract execution',
    'evidence-requirements': ['cmvp-cert', 'module-name', 'algorithm-list'],
  },
  'cbom-delivery': {
    'delivery-frequency': 'per-release',
    format: 'cyclonedx-1.7',
    scope: ['algorithms', 'protocols', 'certificates', 'quantum-status'],
  },
  'change-notification': {
    'notice-period': '90-days',
    'approval-process':
      "All cryptographic changes require written approval from the buyer's CISO office before production deployment.",
    'testing-requirements': ['regression', 'interop', 'fips-revalidation'],
  },
  'audit-rights': {
    'audit-frequency': 'annual',
    'audit-scope': ['key-management', 'algorithm-inventory', 'compliance-records', 'pqc-roadmap'],
    'access-requirements':
      'Reasonable access to the crypto inventory, CBOM, and FIPS/PQC compliance records under NDA, with 10 business days notice.',
  },
}

interface ContractClauseGeneratorProps {
  scorecardOutput?: ScorecardOutput | null
}

export const ContractClauseGenerator: React.FC<ContractClauseGeneratorProps> = ({
  scorecardOutput,
}) => {
  const { addExecutiveDocument } = useModuleStore()
  const { industry, country, myFrameworks, myProducts, migrationDeadlineYear } =
    useExecutiveModuleData()
  const vendorDependency = useAssessmentStore((s) => s.vendorDependency)

  // This generator had NO restore hook at all — the worst persistence in the
  // business-tool batch. Autosave alone would have written clause drafts that
  // could never be read back, so the read half lands with it. (WS6.)
  const savedFormData =
    useSavedArtifactInputs<Record<string, Record<string, string | string[]>>>('contract-clause')
  const savedScorecardOutput = useSavedArtifactOutput<ScorecardOutput>('vendor-scorecard')
  const effectiveScorecardOutput = scorecardOutput ?? savedScorecardOutput ?? null

  const handleExport = useCallback(
    (data: Record<string, Record<string, string | string[]>>) => {
      const isSample = data.__worksheet?.source === 'sample'
      const md = markSampleReport(data, renderContractPreview(data))
      addExecutiveDocument({
        id: isSample ? 'contract-clause-sample' : `contract-clause-${MODULE_ID}`,
        moduleId: MODULE_ID,
        type: 'contract-clause',
        title: `${isSample ? 'Sample · ' : ''}PQC Vendor Contract Requirements — ${formatDateStamp(new Date())}`,
        data: md,
        // Persist the raw form so the draft is restorable on remount; scope sample loads off user artifacts.
        inputs: isSample ? { ...data, __artifactScope: 'sample' } : data,
        createdAt: Date.now(),
      })
    },
    [addExecutiveDocument]
  )

  const seedSources: string[] = []
  if (industry) seedSources.push(`industry (${industry})`)
  if (country) seedSources.push(`country (${country})`)
  if (vendorDependency) seedSources.push(`vendor dependency (${vendorDependency})`)
  if (myFrameworks.length > 0)
    seedSources.push(
      `${myFrameworks.length} framework${myFrameworks.length !== 1 ? 's' : ''} from /compliance`
    )
  if (myProducts.length > 0)
    seedSources.push(
      `${myProducts.length} vendor product${myProducts.length !== 1 ? 's' : ''} from /migrate`
    )
  if (migrationDeadlineYear) seedSources.push(`deadline ${migrationDeadlineYear} from /timeline`)

  // Heavy / mixed vendor dependency → escalate severity guidance shown above
  // the section editor so reviewers know to tighten penalty + termination
  // clauses. (The clause sections themselves remain editable.)
  const showHighSeverityHint = vendorDependency === 'heavy-vendor' || vendorDependency === 'mixed'

  const lowReadinessVendors = effectiveScorecardOutput?.lowReadinessVendors ?? []
  const SUPPORTED_DEADLINE_YEARS = new Set(['2027', '2028', '2030', '2031', '2033', '2035'])
  const seededDeadline =
    migrationDeadlineYear && SUPPORTED_DEADLINE_YEARS.has(String(migrationDeadlineYear))
      ? String(migrationDeadlineYear)
      : undefined
  const initialData =
    savedFormData ??
    (seededDeadline ? { 'pqc-timeline': { 'deadline-year': seededDeadline } } : undefined)

  return (
    <div className="space-y-6">
      {seededDeadline && (
        <PreFilledBanner
          sources={[`deadline ${seededDeadline} from /timeline`]}
          summary={`PQC Compliance Deadline Year pre-filled to ${seededDeadline} from /timeline.${seedSources.length > 0 ? ` Scope context: ${seedSources.join(' + ')}.` : ''}`}
        />
      )}
      {lowReadinessVendors.length > 0 && (
        <PreFilledBanner
          sources={['your Vendor Scorecard']}
          summary={`Low-readiness vendor${lowReadinessVendors.length !== 1 ? 's' : ''} flagged by your Vendor Scorecard: ${lowReadinessVendors.join(', ')}. Prioritize these vendors in your contract clauses.`}
        />
      )}
      {showHighSeverityHint && (
        <div className="rounded-lg border border-status-warning/40 bg-status-warning/5 p-3 text-xs text-foreground/80">
          <strong>High vendor exposure:</strong> your assessment reports{' '}
          <span className="font-mono">{vendorDependency}</span> vendor dependency. Consider
          tightening penalty caps, audit-rights frequency, and termination triggers in the clauses
          below.
        </div>
      )}
      <div className="bg-muted/50 rounded-lg p-4 border border-border">
        <p className="text-sm text-foreground/80">
          Build PQC-ready contract clauses for vendor agreements
          {industry ? ` tailored for the ${industry} sector` : ''}
          {country ? ` (${country})` : ''}. Fill in each section with your organization&apos;s
          requirements, then switch to <strong>Preview</strong> mode to see the generated contract
          language. Export as Markdown for legal review.
        </p>
      </div>

      <ArtifactBuilder
        hasDocumentSeed={Boolean(seededDeadline)}
        title="PQC Vendor Contract Requirements"
        description="Generated contract clauses for vendor PQC compliance."
        sections={CONTRACT_SECTIONS}
        demoFill={CONTRACT_DEMO_FILL}
        initialData={initialData}
        onExport={handleExport}
        exportFilename="pqc-vendor-contract"
        exportFormats={['markdown', 'csv', 'docx', 'pdf']}
        renderPreview={renderContractPreview}
        renderCsv={(data) =>
          decisionModelToCsv({
            inputs: data,
            decisionBrief: renderContractPreview(data),
          })
        }
        wideTable
      />
    </div>
  )
}
