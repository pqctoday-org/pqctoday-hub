// SPDX-License-Identifier: AGPL-3.0-only
import type { AssessmentResult } from '@/hooks/assessmentTypes'

export interface OperationalChecklistItem {
  id: string
  domain: 'HSM' | 'PKI' | 'TLS'
  task: string
  evidenceToCollect: string
  priority: 'immediate' | 'short-term' | 'long-term'
}

export interface OperationsPackTimelineEntry {
  framework: string
  deadline: string
  requiresPQC: boolean | null
  notes: string
}

export interface OperationsPackData {
  schemaVersion: '1.0'
  generatedAt: string
  disclaimer: string
  assessmentSummary: {
    riskScore: number
    riskLevel: AssessmentResult['riskLevel']
    industry: string
    country: string
    mode: string
    vulnerableAlgorithmCount: number
    totalAlgorithmCount: number
    hndlWindow: string | null
    hnflWindow: string | null
  }
  checklists: {
    hsm: OperationalChecklistItem[]
    pki: OperationalChecklistItem[]
    tls: OperationalChecklistItem[]
  }
  timelineSummary: {
    complianceMilestones: OperationsPackTimelineEntry[]
    recommendedActions: {
      priority: number
      category: 'immediate' | 'short-term' | 'long-term'
      action: string
    }[]
    algorithmTransitions: {
      classical: string
      replacement: string
      quantumVulnerable: boolean
      urgency: 'immediate' | 'near-term' | 'long-term'
    }[]
  }
}

const DISCLAIMER =
  'Educational operations checklist derived from self-reported assessment answers and stated defaults. ' +
  'It is not a live scan, audit, or compliance determination — verify actual HSM firmware, FIPS 140-3 CMVP ' +
  'certificates, CA templates, and TLS configurations in your own production environment.'

export function buildOperationsPackData(
  result: AssessmentResult,
  generatedAt = new Date().toISOString()
): OperationsPackData {
  const profile = result.assessmentProfile
  const vulnerableAlgos = result.algorithmMigrations.filter((a) => a.quantumVulnerable)
  const infra = profile?.infrastructure ?? []
  const hasHsm = infra.some((layer) => /hsm|hardware/i.test(layer))

  const hsm: OperationalChecklistItem[] = [
    {
      id: 'hsm-inventory',
      domain: 'HSM',
      task: hasHsm
        ? 'Inventory all HSM models, firmware revisions, and active NIST CMVP (FIPS 140-3) certificate bindings'
        : 'Confirm whether any keys reside in network/cloud HSMs and record firmware revisions and CMVP status',
      evidenceToCollect:
        'HSM asset register with vendor, model, firmware version, and CMVP certificate IDs',
      priority: 'immediate',
    },
    {
      id: 'hsm-pqc-firmware',
      domain: 'HSM',
      task: 'Verify vendor PQC firmware roadmap for ML-KEM (FIPS 203), ML-DSA (FIPS 204), and SLH-DSA (FIPS 205)',
      evidenceToCollect:
        'Vendor release notes, PKCS#11 v3.2 / KMIP support matrix, and FIPS 140-3 re-validation schedule',
      priority: 'short-term',
    },
    {
      id: 'hsm-lifecycle',
      domain: 'HSM',
      task: 'Align HSM hardware refresh and partition key-ceremony windows with target PQC cutover milestones',
      evidenceToCollect:
        'Hardware end-of-support schedule and lab test-partition validation report',
      priority: 'long-term',
    },
  ]

  const pki: OperationalChecklistItem[] = [
    {
      id: 'pki-ca-hierarchy',
      domain: 'PKI',
      task: 'Inventory internal Root/Issuing CAs, signing algorithms, and certificate lifetimes exceeding transition horizons',
      evidenceToCollect:
        'CA hierarchy export, active certificate templates, and longest remaining credential validity dates',
      priority: 'immediate',
    },
    {
      id: 'pki-cert-size',
      domain: 'PKI',
      task: 'Test ML-DSA / composite certificate chain sizes against enrollment clients, proxies, and trust stores',
      evidenceToCollect:
        'Staging test results for ACME/SCEP/EST enrollment, CRL/OCSP responses, and client verification',
      priority: 'short-term',
    },
    {
      id: 'pki-trust-anchor',
      domain: 'PKI',
      task: 'Plan dual-root or parallel PQC issuing CA rollout with automated certificate rotation',
      evidenceToCollect:
        'Signed CA transition runbook, rollback procedure, and trust-store distribution checklist',
      priority: 'long-term',
    },
  ]

  const tls: OperationalChecklistItem[] = [
    {
      id: 'tls-endpoint-inventory',
      domain: 'TLS',
      task: 'Catalog external and internal TLS 1.2/1.3 endpoints, reverse proxies, CDNs, and crypto libraries',
      evidenceToCollect:
        'Endpoint TLS inventory (OpenSSL/BoringSSL/wolfSSL versions, cipher suites, and key-exchange groups)',
      priority: 'immediate',
    },
    {
      id: 'tls-hybrid-kex',
      domain: 'TLS',
      task: 'Pilot hybrid TLS 1.3 key exchange (X25519MLKEM768) in staging and check ClientHello MTU/fragmentation',
      evidenceToCollect:
        'Packet captures / handshake telemetry confirming no middlebox or firewall drops on larger ClientHello frames',
      priority: 'short-term',
    },
    {
      id: 'tls-rollout-monitoring',
      domain: 'TLS',
      task: 'Enable production telemetry for negotiated key-exchange groups and phase out classical-only handshakes',
      evidenceToCollect:
        'Dashboard tracking % of handshakes using hybrid PQC key exchange and legacy client exceptions',
      priority: 'long-term',
    },
  ]

  const hndlWindow = result.hndlRiskWindow
    ? result.hndlRiskWindow.isAtRisk
      ? `At risk (${result.hndlRiskWindow.riskWindowYears} yr window; retention ${result.hndlRiskWindow.dataRetentionYears} yr)`
      : `Within current planning horizon (retention ${result.hndlRiskWindow.dataRetentionYears} yr)`
    : null

  const hnflWindow = result.tnflRiskWindow
    ? result.tnflRiskWindow.isAtRisk
      ? `At risk (${result.tnflRiskWindow.riskWindowYears} yr window; credential lifetime ${result.tnflRiskWindow.credentialLifetimeYears} yr)`
      : `Within current planning horizon (credential lifetime ${result.tnflRiskWindow.credentialLifetimeYears} yr)`
    : null

  return {
    schemaVersion: '1.0',
    generatedAt,
    disclaimer: DISCLAIMER,
    assessmentSummary: {
      riskScore: result.riskScore,
      riskLevel: result.riskLevel,
      industry: profile?.industry ?? 'Not specified',
      country: profile?.country ?? 'Not specified',
      mode: profile?.mode ?? 'quick',
      vulnerableAlgorithmCount: vulnerableAlgos.length,
      totalAlgorithmCount: result.algorithmMigrations.length,
      hndlWindow,
      hnflWindow,
    },
    checklists: { hsm, pki, tls },
    timelineSummary: {
      complianceMilestones: result.complianceImpacts.map((c) => ({
        framework: c.framework,
        deadline: c.deadline,
        requiresPQC: c.requiresPQC,
        notes: c.notes,
      })),
      recommendedActions: result.recommendedActions.map((a) => ({
        priority: a.priority,
        category: a.category,
        action: a.action,
      })),
      algorithmTransitions: result.algorithmMigrations.map((a) => ({
        classical: a.classical,
        replacement: a.replacement,
        quantumVulnerable: a.quantumVulnerable,
        urgency: a.urgency,
      })),
    },
  }
}

function formatChecklistSection(title: string, items: OperationalChecklistItem[]): string[] {
  const lines: string[] = [`## ${title}`, '']
  for (const item of items) {
    lines.push(`- [ ] **[${item.priority.toUpperCase()}]** ${item.task}`)
    lines.push(`  - *Evidence to collect:* ${item.evidenceToCollect}`)
  }
  lines.push('')
  return lines
}

function escapeMdCell(value: string): string {
  return value.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ')
}

export function buildOperationsPackMarkdown(
  result: AssessmentResult,
  generatedAt = new Date().toISOString()
): string {
  const data = buildOperationsPackData(result, generatedAt)
  const lines: string[] = [
    '# PQC Operations Pack — HSM, PKI & TLS Checklist',
    '',
    `> ${data.disclaimer}`,
    '',
    '## Assessment Summary',
    '',
    `- **Generated:** ${data.generatedAt.slice(0, 10)}`,
    `- **Risk score:** ${data.assessmentSummary.riskScore} / 100 (${data.assessmentSummary.riskLevel})`,
    `- **Industry:** ${data.assessmentSummary.industry}`,
    `- **Jurisdiction:** ${data.assessmentSummary.country}`,
    `- **Track:** ${data.assessmentSummary.mode}`,
    `- **Quantum-vulnerable algorithms:** ${data.assessmentSummary.vulnerableAlgorithmCount} of ${data.assessmentSummary.totalAlgorithmCount}`,
  ]

  if (data.assessmentSummary.hndlWindow) {
    lines.push(`- **HNDL window:** ${data.assessmentSummary.hndlWindow}`)
  }
  if (data.assessmentSummary.hnflWindow) {
    lines.push(`- **HNFL window:** ${data.assessmentSummary.hnflWindow}`)
  }
  lines.push('')

  lines.push(...formatChecklistSection('HSM Operational Checklist', data.checklists.hsm))
  lines.push(...formatChecklistSection('PKI Operational Checklist', data.checklists.pki))
  lines.push(...formatChecklistSection('TLS & Network Operational Checklist', data.checklists.tls))

  lines.push('## Timeline & Compliance Summary', '')
  if (data.timelineSummary.complianceMilestones.length > 0) {
    lines.push('| Framework | Deadline | PQC Required | Notes |')
    lines.push('|---|---|---|---|')
    for (const m of data.timelineSummary.complianceMilestones) {
      const req = m.requiresPQC === null ? 'Review' : m.requiresPQC ? 'Yes' : 'No'
      lines.push(
        `| ${escapeMdCell(m.framework)} | ${escapeMdCell(m.deadline)} | ${req} | ${escapeMdCell(m.notes)} |`
      )
    }
    lines.push('')
  } else {
    lines.push('_No compliance frameworks were selected in this assessment._', '')
  }

  if (data.timelineSummary.algorithmTransitions.length > 0) {
    lines.push('### Algorithm Transitions', '')
    lines.push('| Current Algorithm | Target Replacement | Quantum-Vulnerable | Urgency |')
    lines.push('|---|---|---|---|')
    for (const alg of data.timelineSummary.algorithmTransitions) {
      lines.push(
        `| ${escapeMdCell(alg.classical)} | ${escapeMdCell(alg.replacement)} | ${alg.quantumVulnerable ? 'Yes' : 'No'} | ${alg.urgency} |`
      )
    }
    lines.push('')
  }

  if (data.timelineSummary.recommendedActions.length > 0) {
    lines.push('### Prioritized Operational Actions', '')
    for (const act of data.timelineSummary.recommendedActions) {
      lines.push(`${act.priority}. **[${act.category}]** ${act.action}`)
    }
    lines.push('')
  }

  return lines.join('\n')
}
