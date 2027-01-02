// SPDX-License-Identifier: AGPL-3.0-only
import React, { useCallback, useMemo, useState } from 'react'
import { OpsChecklist, type ChecklistSection } from '@/components/PKILearning/common/OpsChecklist'
import { useModuleStore } from '@/store/useModuleStore'
import { useSavedArtifactInputs, useSavedArtifactOutput } from '@/hooks/useSavedArtifactInputs'
import { PreFilledBanner } from '@/components/BusinessCenter/widgets/PreFilledBanner'
import type { RoadmapOutput } from '../types'
import { Expander, RoleButton, verbLabel } from '@/components/grammar'
import { copyToClipboard } from '@/utils/clipboard'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { CanaryRollbackExercise } from './CanaryRollbackExercise'
import {
  RETIREMENT_PACKETS,
  RETIREMENT_PACKET_LIMIT,
  interpretRetirementPacket,
  retirementPacketMarkdown,
} from './retirementEvidenceSample'
import { decisionModelToCsv } from '@/services/export/decisionModelCsv'
import { downloadArtifact } from '@/components/PKILearning/common/executive/artifactDownload'
import { formatDateStamp } from '@/lib/format'

// Exported (07192026, Batch 3) for the simulation's real-tool doc generator —
// the sim's sample playbook is the tool's own real checklist content.
export const DEPLOYMENT_PLAYBOOK_TITLE = 'PQC Deployment Playbook'
const RETIREMENT_SAMPLE_SCOPE =
  'Retirement entries are fictional planning examples; separate sample tests can illustrate rejection of an old path, but do not establish retirement of a deployed system.'
export const DEPLOYMENT_PLAYBOOK_DESCRIPTION =
  'Operational procedures for deploying PQC across production infrastructure — covering hybrid mode, canary testing, progressive rollout, validation, and rollback. ' +
  RETIREMENT_SAMPLE_SCOPE
export const DEPLOYMENT_PLAYBOOK_SECTIONS: ChecklistSection[] = [
  {
    title: 'Pre-Deployment Preparation',
    items: [
      {
        id: 'prep-feature-flags',
        label: 'Set up feature flags for PQC algorithm toggle',
      },
      {
        id: 'prep-hybrid-config',
        label: 'Configure hybrid classical+PQC mode (recommended before pure PQC)',
        critical: true,
      },
      {
        id: 'prep-monitoring',
        label: 'Configure monitoring dashboards for handshake metrics',
      },
      {
        id: 'prep-rollback-scripts',
        label: 'Prepare rollback automation scripts',
        critical: true,
      },
      {
        id: 'prep-baseline',
        label: 'Document current baseline latency and error rates',
      },
      {
        id: 'prep-notify-ops',
        label: 'Notify operations team and set maintenance window',
      },
    ],
  },
  {
    title: 'Hybrid Mode Deployment',
    items: [
      {
        id: 'hybrid-tls-config',
        label:
          'Enable hybrid key exchange (e.g., X25519MLKEM768, RFC 10024 / 0x11EC) in TLS 1.3 (RFC 9846) config',
      },
      {
        id: 'hybrid-backward-compat',
        label: 'Verify backward compatibility — classical-only clients still connect',
        critical: true,
      },
      {
        id: 'hybrid-cert-chain',
        label:
          'Validate certificate chain (classical leaf under hybrid KEX, dual-cert, or RFC 9881/10073 PQC/composite chain) and TCP IW10 / QUIC amplification packet budgets',
      },
      {
        id: 'hybrid-perf-test',
        label:
          'Benchmark full and resumed handshake latency, throughput, message sizes and failure rates against the selected baseline',
      },
      {
        id: 'hybrid-interop',
        label: 'Test interoperability with partner/vendor endpoints',
      },
    ],
  },
  {
    title: 'Canary Deployment',
    items: [
      {
        id: 'canary-route-1pct',
        label: 'Route 1% of traffic through PQC/hybrid-enabled endpoint',
      },
      {
        id: 'canary-latency',
        label: 'Monitor latency impact against baseline',
      },
      {
        id: 'canary-error-rates',
        label: 'Compare error rates against baseline',
      },
      {
        id: 'canary-browser-matrix',
        label: 'Validate client compatibility across browser matrix',
      },
      {
        id: 'canary-24h',
        label: 'Run for minimum 24 hours before proceeding',
        critical: true,
      },
    ],
  },
  {
    title: 'Progressive Rollout',
    items: [
      {
        id: 'rollout-10pct',
        label: 'Increase to 10% traffic',
      },
      {
        id: 'rollout-50pct',
        label: 'Increase to 50% traffic',
      },
      {
        id: 'rollout-full',
        label: 'Full production rollout',
      },
      {
        id: 'rollout-hsts',
        label: 'Update HSTS preload entries if applicable',
      },
      {
        id: 'rollout-cdn-dns',
        label: 'Update CDN and DNS configurations',
      },
    ],
  },
  {
    title: 'Post-Deployment Validation',
    items: [
      {
        id: 'post-cert-validation',
        label: 'Verify PQC certificate chain validation end-to-end',
        critical: true,
      },
      {
        id: 'post-cipher-suites',
        label:
          'Confirm that the expected hybrid key exchange group is negotiated (check with a TLS scanner)',
      },
      {
        id: 'post-compliance-scan',
        label:
          'Run a compliance scan against the requirements that apply to you (CNSA 2.0 covers national security systems only and requires ML-KEM-1024, so X25519MLKEM768 does not meet it)',
      },
      {
        id: 'post-cmdb-update',
        label: 'Update CMDB / asset inventory with new cryptographic configuration',
      },
      {
        id: 'post-cbom-refresh',
        label: 'Regenerate CBOM (Cryptographic Bill of Materials) for updated systems',
      },
    ],
  },
  {
    title: 'Hub Lifecycle Planning (related reading: CSWP.39 §4.6)',
    items: [
      {
        id: 'decom-record-mitigation',
        label: 'Record the mitigation in place (gateway / bump-in-the-wire / compensating control)',
        critical: true,
      },
      {
        id: 'decom-target-migration',
        label: 'Document the target migration (algorithm + product) replacing this mitigation',
        critical: true,
      },
      {
        id: 'decom-sunset-date',
        label:
          'Record when each gateway will be reviewed and removed. This date is our suggestion: CSWP.39 §4.6 describes the gateway approach but sets no end date',
        critical: true,
      },
      {
        id: 'decom-owner',
        label: 'Assign an accountable owner with quarterly status review',
      },
      {
        id: 'decom-milestones',
        label:
          'Break down phased decommission milestones (pilot, partial cutover, full retirement)',
      },
      {
        id: 'decom-evidence',
        label:
          'Write up fictional retirement examples: the inventory and configuration before and after, removed trust entries, and retired dependency paths',
      },
      {
        id: 'decom-cmdb-cbom',
        label: 'Update CMDB and CBOM to remove the mitigation entry once retired',
      },
    ],
  },
  {
    title: 'Rollback Procedures',
    items: [
      {
        id: 'rollback-toggle',
        label: 'Toggle feature flag to disable PQC / revert to classical-only',
        critical: true,
      },
      {
        id: 'rollback-verify-classical',
        label:
          'Verify classical-only handshakes resume without reusing stateful hash-based signature counters or re-trusting revoked keys',
      },
      {
        id: 'rollback-preserve-logs',
        label: 'Preserve PQC logs for post-mortem analysis',
      },
      {
        id: 'rollback-escalation',
        label: 'Escalation path: on-call lead \u2192 security team \u2192 vendor support',
      },
      {
        id: 'rollback-review',
        label: 'Post-incident review within 48 hours',
      },
    ],
  },
]

interface DeploymentPlaybookProps {
  roadmapOutput?: RoadmapOutput | null
}

export const DEPLOYMENT_SAMPLE_ITEMS = [
  ...DEPLOYMENT_PLAYBOOK_SECTIONS[0].items,
  ...DEPLOYMENT_PLAYBOOK_SECTIONS[1].items.slice(0, 2),
].map((item) => item.id)

export const DeploymentPlaybook: React.FC<DeploymentPlaybookProps> = ({ roadmapOutput }) => {
  const addExecutiveDocument = useModuleStore((s) => s.addExecutiveDocument)

  // roadmapOutput only arrives as a live prop inside the linear
  // `/learn/migration-program` wizard. Reached any other way — the
  // Simulation embed or the standalone Business Center route — fall back to
  // the Roadmap Builder's last saved output so this banner isn't silently
  // dropped just because of how the tool was opened.
  const savedRoadmapOutput = useSavedArtifactOutput<RoadmapOutput>('migration-roadmap')
  const effectiveRoadmapOutput = roadmapOutput ?? savedRoadmapOutput ?? null

  // Group roadmap milestones by phaseId to show which phases have planned milestones.
  const phaseGroups = useMemo(() => {
    if (!effectiveRoadmapOutput || effectiveRoadmapOutput.milestones.length === 0) return null
    const grouped = new Map<string, Array<{ label: string; year: number }>>()
    for (const m of effectiveRoadmapOutput.milestones) {
      const group = grouped.get(m.phaseId) ?? []
      group.push({ label: m.label, year: m.year })
      grouped.set(m.phaseId, group)
    }
    return grouped
  }, [effectiveRoadmapOutput])

  const roadmapSummary = useMemo(() => {
    if (!phaseGroups) return null
    const lines: string[] = []
    for (const [phaseId, ms] of phaseGroups) {
      const sorted = [...ms].sort((a, b) => a.year - b.year)
      lines.push(`Phase ${phaseId}: ${sorted.map((m) => `${m.year} — ${m.label}`).join('; ')}`)
    }
    return lines.join(' | ')
  }, [phaseGroups])

  // Restore half of the save/restore pair — handleSave below writes this
  // same shape into inputs, but nothing ever read it back until this fix:
  // OpsChecklist always started checkedItems as an empty Set, so a saved
  // playbook looked reset on every remount despite the save succeeding.
  const savedInputs = useSavedArtifactInputs<{ checkedItems: string[]; sample?: boolean }>(
    'deployment-playbook'
  )

  const handleSave = useCallback(
    ({
      markdown,
      checkedItems,
      sample,
    }: {
      markdown: string
      checkedItems: string[]
      sample?: boolean
    }) => {
      addExecutiveDocument({
        id: `deployment-playbook-${Date.now()}`,
        moduleId: 'migration-program',
        type: 'deployment-playbook',
        title: `PQC Deployment Playbook — ${formatDateStamp(new Date())}`,
        data: markdown,
        inputs: { checkedItems, ...(sample ? { sample: true } : {}) },
        createdAt: Date.now(),
      })
    },
    [addExecutiveDocument]
  )

  const [retirementSnapshot, setRetirementSnapshot] = useState(RETIREMENT_PACKETS[0].label)
  const [packetCopied, setPacketCopied] = useState(false)
  const packet =
    RETIREMENT_PACKETS.find((entry) => entry.label === retirementSnapshot) ?? RETIREMENT_PACKETS[0]
  const interpretation = interpretRetirementPacket(packet)

  return (
    <div className="space-y-3">
      <Expander title="Methodology">
        <div className="space-y-1 type-small text-muted-foreground">
          <p>
            Related reading: NIST CSWP.39 §4 discusses system implementations; §4.6 describes an
            external gateway that can help provide crypto agility when legacy components cannot be
            changed directly. The lifecycle checklist below is a Hub planning example. Its
            review/exit prompt and critical-item labels are teaching choices, not a sunset rule
            prescribed by NIST. A gateway can change the architecture while embedded legacy
            cryptography remains unchanged.
          </p>
          <p>
            {RETIREMENT_SAMPLE_SCOPE} Module validation, algorithm tests and vulnerability scans
            answer different questions; none alone shows that an old deployment path was removed.
          </p>
        </div>
      </Expander>
      {effectiveRoadmapOutput && effectiveRoadmapOutput.milestones.length > 0 && roadmapSummary && (
        <PreFilledBanner
          sources={[roadmapOutput ? 'Step 1' : 'your last Roadmap Builder export']}
          summary={`${effectiveRoadmapOutput.milestones.length} roadmap milestone${effectiveRoadmapOutput.milestones.length !== 1 ? 's' : ''} ${roadmapOutput ? 'from Step 1' : 'from your last Roadmap Builder export'} are available for reference. Phases covered: ${roadmapSummary}.`}
        />
      )}
      <Expander title="Decide whether to roll back the canary">
        <CanaryRollbackExercise hideHeading />
      </Expander>
      <Expander title="Records archiving and retrieval service: retirement example">
        <section aria-label="Fictional retirement worked sample" className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Compare the supplied inventory, route configuration, connection trust and batch-reader
            references. Removing a gateway alone can leave a direct legacy fallback.
          </p>
          <FilterDropdown
            label="Fictional snapshot"
            ariaLabel="Fictional snapshot"
            items={RETIREMENT_PACKETS.map((entry) => entry.label)}
            selectedId={retirementSnapshot}
            onSelect={setRetirementSnapshot}
            hideDefaultOption
          />
          <p role="status" aria-label="Retirement sample result" className="text-sm font-semibold">
            {interpretation.status === 'consistent'
              ? 'Consistent for the declared sample paths'
              : 'Incomplete: old paths or evidence gaps remain'}
          </p>
          <ul className="list-disc pl-5 text-sm">
            {[...interpretation.remaining, ...interpretation.issues].map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="text-sm text-muted-foreground">{RETIREMENT_PACKET_LIMIT}</p>
          <p className="text-sm text-muted-foreground">
            In your production tools, compare inventory and configuration, trace trust and
            dependencies, and target every old path plus a replacement control. Retain configuration
            identity, observation time, tool/version and outcome.
          </p>
          {/* A sample to read, not a tool output: it has a Copy, and no export bar of its own. */}
          <section aria-label="Fictional retirement packet" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="type-block-title">Inspect or copy the fictional packet</h3>
              <RoleButton
                onClick={async () => {
                  if (await copyToClipboard(retirementPacketMarkdown(packet))) {
                    setPacketCopied(true)
                    setTimeout(() => setPacketCopied(false), 2000)
                  }
                }}
              >
                {packetCopied ? 'Copied' : verbLabel('copy')}
              </RoleButton>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <h4 className="type-eyebrow">Before cutover records</h4>
                <pre className="overflow-x-auto rounded bg-muted/50 p-3 text-xs">
                  {JSON.stringify(RETIREMENT_PACKETS[0], null, 2)}
                </pre>
              </div>
              <div>
                <h4 className="type-eyebrow">Selected records and observations</h4>
                <pre className="overflow-x-auto rounded bg-muted/50 p-3 text-xs">
                  {JSON.stringify(packet, null, 2)}
                </pre>
              </div>
            </div>
          </section>
          <p className="text-xs text-muted-foreground">
            Inspecting this sample does not complete or save the separate planning checklist below.
          </p>
        </section>
      </Expander>
      <OpsChecklist
        title={DEPLOYMENT_PLAYBOOK_TITLE}
        description={DEPLOYMENT_PLAYBOOK_DESCRIPTION}
        sections={DEPLOYMENT_PLAYBOOK_SECTIONS}
        onSave={handleSave}
        onPrint={() => window.print()}
        extraDownloads={(['markdown', 'csv'] as const).map((format) => ({
          id: `fictional-retirement-packet-${format}`,
          label:
            format === 'csv'
              ? 'Fictional retirement packet (CSV)'
              : 'Fictional retirement packet (Markdown)',
          onSelect: () => {
            const markdown = retirementPacketMarkdown(packet)
            return downloadArtifact(format, {
              markdown,
              csv: decisionModelToCsv({ samplePacket: packet, decisionBrief: markdown }),
              title: 'Fictional retirement packet',
              filename: 'fictional-retirement-packet',
            })
          },
        }))}
        sampleItems={DEPLOYMENT_SAMPLE_ITEMS}
        initialSample={savedInputs?.sample}
        initialCheckedItems={savedInputs?.checkedItems}
      />
    </div>
  )
}
