// SPDX-License-Identifier: AGPL-3.0-only
/**
 * OpsRotationView — persona-specific For You body for the ops persona on
 * /compliance. Closes the post-2026-05-21 audit finding: ops fell through to
 * the generic ApplicabilityPanel despite being the persona most affected by
 * rotation timing, fleet planning, and PKI cutover scheduling.
 *
 * Layout:
 *   - Profile summary (shared)
 *   - Rotation clock: applicable frameworks bucketed by deadlinePhase
 *     (active / imminent / near / mid / long / ongoing) to highlight what
 *     drives the next certificate-rotation window
 *   - Toolchain quick-jumps: openssl-studio, pki-workshop, migrate catalog
 *   - Framework → key timing fields table (deadline, publisher / scheme body)
 *
 * Reuses useApplicabilityWithPaths so the engine output is identical to other
 * For You views; only rendering differs.
 */
import {
  OPS_PHASE_LANE,
  OPS_TABLE_ROWS,
  applicableFrameworks,
  frameworksByPhase,
  PHASE_ORDER,
} from './forYouSelection'
import { useMemo, useState } from 'react'
import {
  BlockFrame,
  CardGrid,
  DataTable,
  StatTiles,
  verbLabel,
  type DataColumn,
} from '@/components/grammar'
import { useApplicabilityWithPaths } from '../../../hooks/useApplicabilityWithPaths'
import type { UserProfile } from '../../../utils/applicabilityEngine'
import { ProfileEditor } from '../../applicability/parts/ProfileEditor'
import { ProfileSummary } from '../../applicability/parts/ProfileSummary'
import { AssessPromptCard } from '../../applicability/parts/AssessPromptCard'
import { FrameworkList } from '../../applicability/parts/ApplicabilityList'
import type { ComplianceFramework, DeadlinePhase } from '../../../data/complianceData'
import type { LibraryItem } from '../../../data/libraryData'
import type { ThreatData } from '../../../data/threatsData'
import type { TimelineEvent } from '../../../types/timeline'

interface OpsRotationViewProps {
  profileOverride?: Partial<UserProfile>
  onSelectLibrary?: (item: LibraryItem) => void
  onSelectThreat?: (item: ThreatData) => void
  onSelectTimeline?: (item: TimelineEvent) => void
  onSelectFramework?: (item: ComplianceFramework) => void
}

interface PhaseMeta {
  label: string
  blurb: string
}

const PHASE_META: Record<DeadlinePhase, PhaseMeta> = {
  active: {
    label: 'Active now',
    blurb: 'This date is in effect or has passed — verify implementation and evidence status.',
  },
  imminent: {
    label: 'Imminent (≤ 12 months)',
    blurb: 'If this source applies, ask whether certificates issued now would cross its date.',
  },
  near: {
    label: 'Near term (1–2 yr)',
    blurb: 'Practice identifying pilot, capacity and HSM-refresh questions for this time horizon.',
  },
  mid: {
    label: 'Mid term (3–5 yr)',
    blurb: 'Compare crypto-agile patterns and the evidence needed to justify a standards choice.',
  },
  long: {
    label: 'Long term (5 yr+)',
    blurb: 'Watch for revisions; the date alone does not decide when a real fleet rotates.',
  },
  ongoing: {
    label: 'Ongoing guidance',
    blurb: 'Living guidance with no hard deadline — study how revisions change the example.',
  },
}

const TOOLCHAIN_LINKS = [
  {
    label: 'OpenSSL Studio',
    desc: 'Rotate a cert hands-on with ML-DSA / hybrid signers',
    to: '/openssl',
  },
  {
    label: 'PKI Workshop',
    desc: 'Walk a CA hierarchy and re-issue end-entity certs',
    to: '/playground/pki-workshop',
  },
  {
    label: 'Migrate catalog',
    desc: 'Software inventory mapped to migration steps',
    to: '/migrate',
  },
]

/**
 * The artifacts an operator is actually asked to hand over, and the tool that
 * produces each. Tool ids are checked against BUSINESS_TOOLS by
 * `OpsRotationView.test.tsx` — a renamed tool must not leave this list pointing
 * at a 404, which would be worse than not listing the artifact at all.
 */
export const OPS_EVIDENCE_ARTIFACTS: { artifact: string; tool: string; whyAsked: string }[] = [
  {
    artifact: 'Cryptographic inventory (CBOM)',
    tool: 'crypto-cbom-builder',
    whyAsked:
      'The first question in every audit: what cryptography is actually running. Without it, nothing else you claim can be checked.',
  },
  {
    artifact: 'Audit readiness checklist',
    tool: 'audit-checklist',
    whyAsked:
      'Your own pass over the controls before someone else does it. Each item should point at evidence that exists today, not at an intention.',
  },
  {
    artifact: 'Migration verification & closure record',
    tool: 'migration-verification',
    whyAsked:
      'Proof the old algorithm is GONE, not just that the new one works. Both running is the normal mid-migration state and it is not done.',
  },
  {
    artifact: 'Risk register with owners and dates',
    tool: 'risk-register',
    whyAsked:
      'Accepted risks are fine; unowned ones are not. An auditor reads the owner and the review date before the description.',
  },
  {
    artifact: 'Deployment playbook',
    tool: 'deployment-playbook',
    whyAsked:
      'Shows the rotation is a repeatable procedure rather than one engineer\u2019s knowledge, which is what continuity questions are really about.',
  },
  {
    artifact: 'Progress measures over time',
    tool: 'kpi-tracker',
    whyAsked:
      'A trend, not a snapshot. Regulators asking about a multi-year transition want to see movement, not a single reading.',
  },
]

export function OpsRotationView({ profileOverride, onSelectFramework }: OpsRotationViewProps) {
  const { profile, isEmpty, frameworks } = useApplicabilityWithPaths(profileOverride)
  const applicable: ComplianceFramework[] = useMemo(
    () => applicableFrameworks(frameworks),
    [frameworks]
  )
  // Each framework keeps the result the engine gave it, so a row can say why it is listed.
  const resultById = useMemo(() => new Map(frameworks.map((r) => [r.item.id, r])), [frameworks])

  // Bucket frameworks by deadlinePhase (see forYouSelection.ts)
  const byPhase = useMemo(() => frameworksByPhase(applicable), [applicable])
  // The phase tile the reader chose; none shows every phase.
  const [phase, setPhase] = useState<DeadlinePhase | null>(null)

  if (isEmpty) {
    return (
      <div className="space-y-3">
        <ProfileEditor
          profile={profile}
          message="Choose an industry and country to compare the dates associated with that educational scenario."
        />
        <AssessPromptCard
          title="For a fleet inventory and rotation plan, take the full assessment."
          body="Capturing your toolchain and HSM choices in /assess sharpens the rotation guidance here."
        />
      </div>
    )
  }

  const phases = PHASE_ORDER.filter((p) => byPhase.has(p))
  const shownPhases = phase ? phases.filter((p) => p === phase) : phases
  const tableColumns: DataColumn<ComplianceFramework>[] = [
    { key: 'label', header: 'Framework', phone: 'title' },
    {
      key: 'enforcementBody',
      header: 'Publisher / scheme body',
      render: (fw) => fw.enforcementBody || '—',
      phone: 'meta',
    },
    {
      key: 'deadline',
      header: 'Deadline',
      render: (fw) => fw.deadline || '—',
      phone: 'meta',
    },
  ]
  const tableRows = applicable.slice(0, OPS_TABLE_ROWS)

  return (
    <div className="space-y-4">
      <div data-section-id="profile-summary" className="scroll-mt-20">
        <ProfileSummary profile={profile} editable />
      </div>

      {/* ── Rotation clock ──────────────────────────────────────── */}
      <BlockFrame
        title="Rotation clock"
        description="Your applicable frameworks bucketed by how soon they bind"
        dataAttrs={{ 'data-section-id': 'ops-rotation-clock' }}
        className="scroll-mt-20"
      >
        <StatTiles
          title="Phases"
          tiles={phases.map((p) => {
            // eslint-disable-next-line security/detect-object-injection
            const meta = PHASE_META[p]
            const n = byPhase.get(p)?.length ?? 0
            return {
              id: p,
              label: meta.label,
              value: String(n),
              hint: `framework${n === 1 ? '' : 's'}`,
              pressed: phase === p,
              onSelect: () => setPhase(phase === p ? null : p),
            }
          })}
        />
        {shownPhases.map((p) => {
          // eslint-disable-next-line security/detect-object-injection
          const meta = PHASE_META[p]
          const fws = byPhase.get(p) ?? []
          return (
            <FrameworkList
              key={p}
              title={meta.label}
              description={`${meta.blurb}${fws.length > OPS_PHASE_LANE ? ` +${fws.length - OPS_PHASE_LANE} more` : ''}`}
              results={fws.slice(0, OPS_PHASE_LANE).flatMap((fw) => resultById.get(fw.id) ?? [])}
              detail="deadline"
              onSelect={onSelectFramework}
            />
          )
        })}
      </BlockFrame>

      {/* ── Toolchain quick jumps ───────────────────────────────── */}
      <CardGrid
        title="Toolchain quick jumps"
        description="Where to actually do the rotation work"
        dataAttrs={{ 'data-section-id': 'ops-toolchain-jump' }}
        className="scroll-mt-20"
        cards={TOOLCHAIN_LINKS.map(({ label, desc, to }) => ({
          id: to,
          title: label,
          body: <p className="type-small text-muted-foreground">{desc}</p>,
          action: {
            label: verbLabel('open'),
            ariaLabel: `${verbLabel('open')} ${label}`,
            href: to,
          },
        }))}
      />

      {/* ── Framework timing table ──────────────────────────────── */}
      <DataTable
        title="Framework deadlines"
        description={`Top ${Math.min(applicable.length, 10)} applicable to your profile`}
        dataAttrs={{ 'data-section-id': 'ops-framework-table' }}
        className="scroll-mt-20"
        columns={tableColumns}
        rows={tableRows}
        getTag={(fw) => fw.id}
        onOpen={(tag) => {
          const fw = tableRows.find((f) => f.id === tag)
          if (fw) onSelectFramework?.(fw)
        }}
        emptyThing="frameworks"
      />

      {/* B+ remediation 4.6 (2026-08-10): "surface the evidence artifacts ops
          must produce". A compliance page that stops at deadlines tells an
          operator when they will be asked, not what they will be asked FOR —
          and the second is the thing that takes months to assemble.

          Every artifact below names the Command Center tool that produces it,
          because those tools already exist and already export. Pointing at a
          real producer is the difference between a checklist and a to-do list
          somebody has to invent from scratch. */}
      <CardGrid
        title="Evidence you will be asked for"
        description="Auditors ask for artifacts, not assurances. These are the ones a post-quantum migration is normally asked to produce, and where this site can generate each."
        dataAttrs={{ 'data-section-id': 'ops-evidence' }}
        className="scroll-mt-20"
        cards={OPS_EVIDENCE_ARTIFACTS.map((a) => ({
          id: a.tool,
          title: a.artifact,
          body: <p className="type-small text-muted-foreground">{a.whyAsked}</p>,
          action: {
            label: 'produce it →',
            ariaLabel: `Produce ${a.artifact}`,
            href: `/business/tools/${a.tool}`,
          },
        }))}
      />
    </div>
  )
}
