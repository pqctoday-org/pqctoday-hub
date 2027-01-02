// SPDX-License-Identifier: AGPL-3.0-only
import type { ArtifactSection } from '@/components/PKILearning/common/executive'
import type { ExecutiveModuleData } from '@/hooks/useExecutiveModuleData'
import type { FormData, PitchVariant } from './types'
import {
  buildCryptoInventoryDefault,
  buildExecutiveSummaryDefault,
  buildGovernanceDefault,
  buildPeerBenchmarkDefault,
  buildPitchObjective,
  buildQuantumUrgencyDefault,
  buildRecommendedActionsDefault,
  buildRiskOverviewDefault,
  buildTimelineDefault,
} from './sectionDefaults'
import { formatDateStamp } from '@/lib/format'

export function buildGrcVariant(data: ExecutiveModuleData): PitchVariant {
  const sections: ArtifactSection[] = [
    {
      id: 'tldr',
      title: 'Governance & Compliance Summary',
      description:
        'One-paragraph summary of applicable PQC mandates, policy scope, and audit traceability.',
      fields: [
        {
          id: 'summary',
          label: 'GRC Summary',
          type: 'textarea',
          defaultValue: buildExecutiveSummaryDefault(data, 'grc'),
        },
      ],
    },
    {
      id: 'risk-overview',
      title: 'Risk & Obligation Posture',
      description: 'Composite quantum risk posture and associated reference frameworks.',
      fields: [
        {
          id: 'risks',
          label: 'Risk & Obligation Summary',
          type: 'textarea',
          defaultValue: buildRiskOverviewDefault(data),
        },
      ],
    },
    {
      id: 'quantum-urgency',
      title: 'Retention & Trust Windows (HNDL / TNFL)',
      description:
        'Secrecy lifetimes for retained records (HNDL) and verification lifetimes for signing credentials (TNFL).',
      fields: [
        {
          id: 'urgency',
          label: 'Retention & Trust Windows',
          type: 'textarea',
          defaultValue: buildQuantumUrgencyDefault(data),
        },
      ],
    },
    {
      id: 'crypto-inventory',
      title: 'Cryptographic Scope & CBOM Baseline',
      description: 'In-scope systems, services, and CBOM evidence requirements.',
      fields: [
        {
          id: 'inventory',
          label: 'Scope & Inventory Baseline',
          type: 'textarea',
          defaultValue: buildCryptoInventoryDefault(data, 'summary'),
        },
      ],
    },
    {
      id: 'timeline',
      title: 'Regulatory & Internal Milestones',
      description: 'Applicable framework dates paired with internal audit and transition gates.',
      fields: [
        {
          id: 'timeline',
          label: 'Compliance Milestones',
          type: 'textarea',
          defaultValue: buildTimelineDefault(data, 'grc'),
        },
      ],
    },
    {
      id: 'governance',
      title: 'Policy, Exceptions & Evidence Governance',
      description:
        'Accountability (RACI), time-bounded exception rules, and CMVP/CAVP/runtime evidence scope.',
      fields: [
        {
          id: 'governance',
          label: 'Governance & Audit Controls',
          type: 'textarea',
          defaultValue: buildGovernanceDefault(data, 'grc'),
        },
      ],
    },
    {
      id: 'peer-benchmark',
      title: 'Sector & Jurisdiction Context',
      description: 'Overlapping sector obligations and supplier assurance expectations.',
      fields: [
        {
          id: 'benchmark',
          label: 'Sector Context',
          type: 'textarea',
          defaultValue: buildPeerBenchmarkDefault(data),
        },
      ],
    },
    {
      id: 'actions',
      title: 'Prioritized GRC Actions',
      description: 'Next governance, supplier-assurance, and audit-evidence steps.',
      fields: [
        {
          id: 'recommendations',
          label: 'Recommended GRC Actions',
          type: 'textarea',
          defaultValue: buildRecommendedActionsDefault(data, 'grc'),
        },
      ],
    },
  ]

  const renderPreview = (formData: FormData, d: ExecutiveModuleData): string => {
    const dateStr = formatDateStamp(new Date())
    const get = (sid: string, fid: string) => (formData[sid]?.[fid] as string) || '_Not specified_'

    let md = '# PQC Migration - Governance, Risk & Compliance Brief\n\n'
    md += `**Prepared:** ${dateStr}\n`
    if (d.industry) md += `**Industry:** ${d.industry}\n`
    if (d.country) md += `**Country:** ${d.country}\n`
    md += '**Audience:** Risk Committee, Compliance, Internal Audit & Legal\n\n---\n\n'

    md += '## 1. Governance & Compliance Summary\n\n'
    md += `${get('tldr', 'summary')}\n\n`

    md += '## 2. Risk & Obligation Posture\n\n'
    md += `${get('risk-overview', 'risks')}\n\n`

    md += '## 3. Retention & Trust Windows (HNDL / TNFL)\n\n'
    md += `${get('quantum-urgency', 'urgency')}\n\n`

    md += '## 4. Cryptographic Scope & CBOM Baseline\n\n'
    md += `${get('crypto-inventory', 'inventory')}\n\n`

    md += '## 5. Regulatory & Internal Milestones\n\n'
    md += `${get('timeline', 'timeline')}\n\n`

    md += '## 6. Policy, Exceptions & Evidence Governance\n\n'
    md += `${get('governance', 'governance')}\n\n`

    md += '## 7. Sector & Jurisdiction Context\n\n'
    md += `${get('peer-benchmark', 'benchmark')}\n\n`

    md += '## 8. Prioritized GRC Actions\n\n'
    md += `${get('actions', 'recommendations')}\n\n---\n\n`

    md +=
      '*Aligned to NIST CSWP 39 §5.1 (Cryptographic Standards, Regulations, and Mandates) and §5.2 (Crypto Security Policy Enforcement). https://doi.org/10.6028/NIST.CSWP.39-upd1*\n'
    md += '*Customized for the GRC / Compliance role via PQC Today Command Center.*\n'
    return md
  }

  return {
    title: 'PQC Migration - Governance, Risk & Compliance Brief',
    description:
      'Audit- and risk-committee brief tracing PQC obligations, policy controls, exceptions, and evidence scope.',
    objective: buildPitchObjective('grc'),
    filename: 'pqc-grc-brief',
    sections,
    renderPreview,
  }
}
