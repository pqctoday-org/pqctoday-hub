// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Link } from 'react-router'
import {
  Map,
  Users,
  Target,
  ArrowRight,
  Building2,
  ClipboardCheck,
  Route,
  BarChart3,
  Shield,
  Calendar,
} from 'lucide-react'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { LearnStepper } from '@/components/PKILearning/LearnStepper'
import { TwoTrackSequencing } from './TwoTrackSequencing'
import { SourcedSectionPanel } from '@/components/PKILearning/common/SourcedSection'
import { COLLABORATION_SECTION } from '../data/collaborationSection'
import { RoleButton } from '@/components/grammar'
import { TwoTrackProgramTimelineVisual } from './TwoTrackProgramTimelineVisual'

interface IntroductionProps {
  onNavigateToWorkshop: () => void
}

// ─── Step 1: Program Overview + 7-Phase Framework ────────────────────────────

const Step1ProgramAndFramework: React.FC = () => (
  <div className="space-y-8 w-full">
    {/* Section 1: Migration as a Program Management Challenge */}
    <section className="glass-panel p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-primary/10">
          <Map size={24} className="text-primary" />
        </div>
        <h2 className="type-section-title">PQC Migration: A Program Management Challenge</h2>
      </div>
      <div className="space-y-4 text-sm text-foreground/80">
        <p>
          Migrating an enterprise to{' '}
          <InlineTooltip term="Post-Quantum Cryptography">post-quantum cryptography</InlineTooltip>{' '}
          is not a single project &mdash; it is a multi-year, cross-functional{' '}
          <strong>program</strong> that spans every system, vendor, and team that touches
          cryptography. Success requires structured planning, executive sponsorship, and continuous
          stakeholder alignment.
        </p>
        <div className="bg-muted/50 rounded-lg p-4 border border-primary/20">
          <p className="text-sm text-foreground/90">
            Migrating to post-quantum cryptography is as much an organizational challenge as it is a
            technical one. Agencies and enterprises should establish a dedicated migration program
            with clear governance, milestones, and reporting structures.
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            The seven-step sequence below is this workshop&apos;s recommended planning model, not an
            official CISA or NIST phase taxonomy. For current agency guidance, see the{' '}
            <a
              href="https://pages.nist.gov/nccoe-migration-post-quantum-cryptography/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              NIST NCCoE migration FAQ
            </a>{' '}
            and CISA&apos;s{' '}
            <a
              href="https://www.cisa.gov/sites/default/files/2024-09/Strategy-for-Migrating-to-Automated-PQC-Discovery-and-Inventory-Tools.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              federal automated discovery and inventory strategy
            </a>
            , which has a narrower federal civilian scope and excludes national security systems.
          </p>
        </div>
        <TwoTrackProgramTimelineVisual />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-muted/50 rounded-lg p-3 border border-border">
            <div className="text-xs font-bold text-primary mb-1">Program vs Project</div>
            <p className="text-xs text-muted-foreground">
              A project delivers a specific output; a program coordinates multiple interdependent
              projects toward a strategic goal &mdash; full PQC readiness.
            </p>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 border border-border">
            <div className="text-xs font-bold text-primary mb-1">Critical Path</div>
            <p className="text-xs text-muted-foreground">
              The longest sequence of dependent tasks determines your minimum migration timeline.
              Vendor readiness can constrain the schedule, so assess it alongside internal capacity,
              dependencies, and release windows.
            </p>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 border border-border">
            <div className="text-xs font-bold text-primary mb-1">Executive Sponsorship</div>
            <p className="text-xs text-muted-foreground">
              Without C-suite commitment, PQC migration stalls. Budget, priority, and
              cross-department coordination require top-down authority.
            </p>
          </div>
        </div>
      </div>
    </section>

    {/* Section 2: 7-Phase Migration Framework */}
    <section className="glass-panel p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-secondary/10">
          <Route size={24} className="text-secondary" />
        </div>
        <h2 className="type-section-title">PQC Migration Framework (7 Phases)</h2>
      </div>
      <div className="space-y-4 text-sm text-foreground/80">
        <p>
          Drawing on CISA and <InlineTooltip term="NIST IR 8547">NIST</InlineTooltip> migration
          guidance, this planning model is a foundation for enterprise PQC migration programs. The
          phases are listed in order but are interrelated in practice, and each has clear
          deliverables.
        </p>
        <div className="space-y-2">
          {[
            {
              n: 1,
              t: 'Discovery',
              d: 'Identify all cryptographic assets across the organization using automated scanning and manual inventory.',
              icon: ClipboardCheck,
            },
            {
              n: 2,
              t: 'Inventory',
              d: 'Build a comprehensive Cryptographic Bill of Materials (CBOM) documenting algorithms, key sizes, and dependencies.',
              icon: ClipboardCheck,
            },
            {
              n: 3,
              t: 'Prioritization',
              d: 'Rank systems by quantum vulnerability, data sensitivity, how long the data must stay secret, compliance requirements, and migration complexity.',
              icon: Target,
            },
            {
              n: 4,
              t: 'Planning',
              d: 'Develop migration roadmaps, allocate resources, establish governance structures, and define success criteria.',
              icon: Map,
            },
            {
              n: 5,
              t: 'Pilot',
              d: 'Deploy hybrid PQC configurations in controlled environments to validate interoperability and performance.',
              icon: Shield,
            },
            {
              n: 6,
              t: 'Migration',
              d: 'Execute phased rollout of PQC algorithms across production systems with rollback capability.',
              icon: Route,
            },
            {
              n: 7,
              t: 'Validation',
              d: 'Verify PQC deployment correctness, monitor for regressions, and establish continuous compliance.',
              icon: BarChart3,
            },
          ].map((phase) => {
            const Icon = phase.icon
            return (
              <div key={phase.n} className="flex items-start gap-3 bg-muted/50 rounded-lg p-3">
                <div className="p-1.5 rounded bg-primary/10 shrink-0">
                  <Icon size={16} className="text-primary" />
                </div>
                <div>
                  <div className="text-sm font-medium text-foreground">
                    Phase {phase.n}: {phase.t}
                  </div>
                  <p className="text-xs text-muted-foreground">{phase.d}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  </div>
)

// ─── Step 2: Critical Success + Workshop + Resources + CTA ───────────────────

const Step2SuccessAndWorkshop: React.FC<{ onNavigateToWorkshop: () => void }> = ({
  onNavigateToWorkshop,
}) => (
  <div className="space-y-8 w-full">
    {/* Section 3: Success Factors */}
    <section className="glass-panel p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-primary/10">
          <Users size={24} className="text-primary" />
        </div>
        <h2 className="type-section-title">Critical Success Factors</h2>
      </div>
      <div className="space-y-4 text-sm text-foreground/80">
        <p>
          PQC migration plans commonly benefit from clear ownership, relevant cross-functional
          input, staged validation, and progress measures. These are program recommendations; their
          exact form depends on the organization and applicable requirements.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-muted/50 rounded-lg p-4 border border-border">
            <div className="flex items-center gap-2 mb-2">
              <Building2 size={16} className="text-primary" />
              <div className="text-sm font-bold text-foreground">Executive Sponsorship</div>
            </div>
            <p className="text-xs text-muted-foreground">
              CISO or CTO-level ownership and regular board reporting can help secure budget,
              cross-team authority, and organizational priority.
            </p>
          </div>
          <div className="bg-muted/50 rounded-lg p-4 border border-border">
            <div className="flex items-center gap-2 mb-2">
              <Users size={16} className="text-primary" />
              <div className="text-sm font-bold text-foreground">Cross-Functional Teams</div>
            </div>
            <p className="text-xs text-muted-foreground">
              Involve the security, engineering, compliance, vendor-management, and business
              stakeholders relevant to the systems in scope.
            </p>
          </div>
          <div className="bg-muted/50 rounded-lg p-4 border border-border">
            <div className="flex items-center gap-2 mb-2">
              <Calendar size={16} className="text-primary" />
              <div className="text-sm font-bold text-foreground">Phased Approach</div>
            </div>
            <p className="text-xs text-muted-foreground">
              Where suitable, pilot a hybrid deployment, which combines a traditional algorithm with
              a post-quantum one, validate it, and then expand in stages. Plan rollback and
              service-continuity controls for each migration path.
            </p>
          </div>
          <div className="bg-muted/50 rounded-lg p-4 border border-border">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 size={16} className="text-primary" />
              <div className="text-sm font-bold text-foreground">Measurable KPIs</div>
            </div>
            <p className="text-xs text-muted-foreground">
              Track operational progress: % systems inventoried, % algorithms migrated, vendor
              readiness score, compliance gaps closed, budget utilization, and phase completion
              dates. What gets measured gets managed. For governance-layer KPIs (policy coverage,
              exception rate, board reporting cadence), see{' '}
              <Link to="/learn/pqc-governance" className="text-primary hover:underline">
                PQC Governance &amp; Policy
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </section>

    {/* Section 4: Workshop Overview */}
    <section className="glass-panel p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-secondary/10">
          <Target size={24} className="text-secondary" />
        </div>
        <h2 className="type-section-title">Workshop: Build Your Program</h2>
      </div>
      <div className="space-y-4 text-sm text-foreground/80">
        <p>
          This workshop provides four interactive tools that produce real, exportable artifacts for
          your PQC migration program:
        </p>
        <div className="space-y-2">
          {[
            {
              n: 1,
              t: 'Roadmap Builder',
              d: 'Build a migration roadmap with your milestones overlaid on real country-specific regulatory deadlines from the Timeline dataset.',
              icon: Map,
            },
            {
              n: 2,
              t: 'Stakeholder Communications Planner',
              d: 'Map stakeholders, craft tailored messages for each audience (board, technical leads, developers, partners), and define reporting cadence.',
              icon: Users,
            },
            {
              n: 3,
              t: 'KPI Tracker Template',
              d: 'Build a planning scorecard from reviewed organizational values. Vendor measures use explicitly selected products; compliance closure and pace need your input. Missing values remain unscored.',
              icon: Target,
            },
            {
              n: 4,
              t: 'Deployment Playbook',
              d: 'Work through pre-deployment checks, hybrid mode, canary and progressive rollout, validation, and rollback runbooks for your cutover.',
              icon: Target,
            },
          ].map((step) => {
            const Icon = step.icon
            return (
              <div key={step.n} className="flex items-start gap-3 bg-muted/50 rounded-lg p-3">
                <div className="p-1.5 rounded bg-primary/10 shrink-0">
                  <Icon size={16} className="text-primary" />
                </div>
                <div>
                  <div className="text-sm font-medium text-foreground">
                    Step {step.n}: {step.t}
                  </div>
                  <p className="text-xs text-muted-foreground">{step.d}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>

    {/* CTA */}
    <div className="text-center">
      <RoleButton
        emphasis="primary"
        onClick={onNavigateToWorkshop}
        className="inline-flex items-center gap-2 px-6 py-3 font-bold rounded-lg transition-colors"
      >
        Start Workshop <ArrowRight size={18} />
      </RoleButton>
      <p className="text-xs text-muted-foreground mt-2">
        Build a migration roadmap, plan stakeholder communications, design a KPI tracker, and
        prepare a deployment playbook.
      </p>
    </div>
  </div>
)

// ─── Main Component ───────────────────────────────────────────────────────────

export const Introduction: React.FC<IntroductionProps> = ({ onNavigateToWorkshop }) => {
  const steps = [
    {
      id: 'roadmap',
      label: '7-Phase Framework',
      content: <Step1ProgramAndFramework />,
    },
    {
      id: 'two-track',
      label: 'KEM vs Signatures',
      content: <TwoTrackSequencing />,
    },
    {
      id: 'working-together',
      label: 'Collaborating Across Stakeholders',
      content: <SourcedSectionPanel section={COLLABORATION_SECTION} />,
    },
    {
      id: 'deployment',
      label: 'Success Factors',
      content: <Step2SuccessAndWorkshop onNavigateToWorkshop={onNavigateToWorkshop} />,
    },
  ]

  return <LearnStepper steps={steps} />
}
