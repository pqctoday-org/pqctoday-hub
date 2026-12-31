// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Link } from 'react-router'
import {
  Shield,
  Users,
  FileText,
  BarChart3,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Scale,
  Network,
  Landmark,
  ShieldCheck,
  Gauge,
  Layers,
  ScrollText,
} from 'lucide-react'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { GovernanceOperatingModelMap } from './GovernanceOperatingModelMap'
import { LearnStepper } from '@/components/PKILearning/LearnStepper'
import { ReaderSubsection } from '@/components/PKILearning/common/ReaderSection'
import { RoleButton } from '@/components/grammar'

interface IntroductionProps {
  onNavigateToWorkshop: () => void
}

// ─── Step 1: Why + RACI + Policy Hierarchy ────────────────────────────────────

const Step1WhyRaciPolicy: React.FC = () => (
  <div className="space-y-8 w-full">
    {/* Section 1: Why PQC Governance? */}
    <ReaderSubsection subsectionId="model-1">
      <section className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Shield size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">Why PQC Governance Matters</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            The transition to{' '}
            <InlineTooltip term="Post-Quantum Cryptography">
              post-quantum cryptography
            </InlineTooltip>{' '}
            is not just a technical upgrade &mdash; it&apos;s an enterprise-wide transformation that
            touches every system, vendor, and compliance obligation. Without formal governance,
            organizations risk fragmented migration efforts, missed deadlines, and security gaps.
          </p>
          <div className="bg-muted/50 rounded-lg p-4 border border-primary/20">
            <p className="text-sm text-foreground/90">
              OMB Memorandum M-23-02 (2022) and Executive Order 14412 (June 2026) require each U.S.
              federal civilian agency to name a lead for its post-quantum migration. OMB M-26-15
              (June 2026) also requires an internal governance structure with clearly defined roles
              and responsibilities. These requirements are addressed to federal civilian agencies.
              National Security Systems follow CNSS Policy 15 (CNSSP 15), and the NSA CNSA 2.0 FAQ
              v2.2 clarifies its requirements. The EU PQC Roadmap v1.1 is guidance for Member
              States, and the EU&apos;s Digital Operational Resilience Act (DORA) and NIS2 Directive
              set cyber risk-management duties rather than fixed PQC dates. The same governance
              discipline is useful in private-sector programs.
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              &mdash; OMB M-23-02 (2022), EO 14412 &amp; OMB M-26-15 (June 2026)
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="text-xs font-bold text-primary mb-1">Coordination</div>
              <p className="text-xs text-muted-foreground">
                Align security, engineering, compliance, and procurement teams on a unified
                migration roadmap.
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="text-xs font-bold text-primary mb-1">Accountability</div>
              <p className="text-xs text-muted-foreground">
                Clear ownership of decisions &mdash; who selects algorithms, who approves
                exceptions, who tracks compliance.
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="text-xs font-bold text-primary mb-1">Consistency</div>
              <p className="text-xs text-muted-foreground">
                Enterprise-wide cryptographic standards prevent teams from making conflicting
                algorithm and library choices.
              </p>
            </div>
          </div>
          <GovernanceOperatingModelMap />
        </div>
      </section>
    </ReaderSubsection>

    {/* Section 2: RACI for PQC Migration */}
    <ReaderSubsection subsectionId="model-2">
      <section className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-secondary/10">
            <Users size={24} className="text-secondary" />
          </div>
          <h2 className="type-section-title">RACI: Roles &amp; Responsibilities</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            A <strong>RACI matrix</strong> (Responsible, Accountable, Consulted, Informed) is the
            standard tool for mapping governance roles to migration activities. Every PQC program
            needs clarity on who does the work, who owns the decision, who provides input, and who
            needs to know.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-muted/50 rounded-lg p-3 border border-border text-center">
              <div className="type-block-title text-primary mb-1">R</div>
              <div className="text-xs font-bold text-foreground">Responsible</div>
              <p className="type-small text-muted-foreground mt-1">Does the work</p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border text-center">
              <div className="type-block-title text-accent mb-1">A</div>
              <div className="text-xs font-bold text-foreground">Accountable</div>
              <p className="type-small text-muted-foreground mt-1">Owns the decision</p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border text-center">
              <div className="type-block-title text-status-warning mb-1">C</div>
              <div className="text-xs font-bold text-foreground">Consulted</div>
              <p className="type-small text-muted-foreground mt-1">Provides input</p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border text-center">
              <div className="type-block-title text-muted-foreground mb-1">I</div>
              <div className="text-xs font-bold text-foreground">Informed</div>
              <p className="type-small text-muted-foreground mt-1">Kept in the loop</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            <strong>Key rule:</strong> Each activity should have exactly one &quot;A&quot;
            (Accountable) to avoid diffusion of responsibility. Multiple &quot;R&quot; and
            &quot;C&quot; assignments are common for cross-functional work.
          </p>
        </div>
      </section>
    </ReaderSubsection>

    {/* Section 3: Policy Hierarchy */}
    <ReaderSubsection subsectionId="model-3">
      <section className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <FileText size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">Policy Hierarchy</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            PQC governance requires a layered policy framework. Each layer provides increasing
            specificity, from enterprise-wide principles to team-level procedures.
          </p>
          <div className="space-y-2">
            {[
              {
                level: 'Enterprise Cryptographic Policy',
                desc: 'High-level principles: approved algorithms, prohibited algorithms, exception process, compliance obligations.',
                scope: 'Approved by CISO / Board',
              },
              {
                level: 'Key Management Policy',
                desc: 'Key lifecycle rules: generation, storage, rotation, destruction. HSM requirements. PQC key sizes and parameters.',
                scope: 'Approved by CISO / CTO',
              },
              {
                level: 'Vendor Crypto Requirements',
                desc: 'What cryptographic capabilities vendors must demonstrate. PQC readiness criteria for procurement.',
                scope: 'Approved by Procurement / CISO',
              },
              {
                level: 'Migration Timeline Policy',
                desc: 'Deadlines for each migration phase, system prioritization criteria, hybrid deployment requirements.',
                scope: 'Approved by CTO / CISO',
              },
            ].map((policy, idx) => (
              <div key={idx} className="flex items-start gap-3 bg-muted/50 rounded-lg p-3">
                <span className="text-sm font-bold text-primary shrink-0 w-6 text-center">
                  {idx + 1}
                </span>
                <div className="flex-1">
                  <div className="text-sm font-medium text-foreground">{policy.level}</div>
                  <p className="text-xs text-muted-foreground">{policy.desc}</p>
                  <p className="type-small text-muted-foreground mt-1">{policy.scope}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </ReaderSubsection>

    {/* Section 3b: The PQC Migration Charter */}
    <ReaderSubsection subsectionId="model-4">
      <section className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <ScrollText size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">The PQC Migration Charter</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            The charter is the founding authority document for the entire program. Without it, the
            Quantum Readiness Program Manager (QRPM) has no formal power to compel other business
            units, and budget requests get re-litigated at every phase gate. The Applied Quantum PQC
            Migration Framework (v3.0) calls Phase 0 (executive mandate and business case) the most
            common failure point.
          </p>
          <div className="text-sm font-bold text-foreground">
            Five elements a strong charter contains
          </div>
          <div className="space-y-2">
            {[
              {
                n: '1. Signatories',
                d: "Signatories should follow the organization's delegations. A charter signed only by the security function may be advisory; signatures from the executives who hold budget and cross-unit authority (for example CEO, CFO and CISO) are what let it commit funds and ask other units to cooperate.",
                warn: 'Weak: "CISO approved."',
                good: 'Strong: "Signed by CEO, CFO, and CISO."',
              },
              {
                n: '2. Scope',
                d: 'Named systems, subsidiaries, and geographies — plus explicit out-of-scope exclusions for this phase to prevent future disputes about what was covered.',
                warn: 'Weak: "All production systems."',
                good: 'Strong: "All systems handling Confidential or Regulated data in [regions], including third-party-hosted services. Out of scope: systems scheduled for retirement before [date]."',
              },
              {
                n: '3. Authority granted',
                d: 'What the QRPM can actually do without requiring a separate approval each time. Advisory language means every enforcement action stalls waiting for sign-off.',
                warn: 'Weak: "The QRPM should work with teams to ensure timely migration."',
                good: 'Strong: "The QRPM may require remediation plans and, with CISO approval, delay product launches that introduce non-PQC-ready cryptographic dependencies."',
              },
              {
                n: '4. Budget line',
                d: 'A named program budget line in the operating plan, rather than project-by-project approval at each gate, lowers the risk of mid-program defunding.',
                warn: 'Weak: "Funding will be allocated as needed."',
                good: 'Strong: "Program budget of [$X] committed for [period], line item: PQC Migration Program, in the [Year] operating plan."',
              },
              {
                n: '5. Timeline commitment',
                d: 'At minimum, the date of the Gate G1 review (a checkpoint where leaders review the program before its next phase) and the overall program completion horizon, tied to the binding regulatory deadline where one applies.',
                warn: 'Weak: "Migration will proceed as resources allow."',
                good: 'Strong: "Gate G1 review: [date]. Program completion target: [year], aligned to [regulatory deadline]."',
              },
            ].map((el, i) => (
              <div key={i} className="bg-muted/50 rounded-lg p-3 border border-border space-y-1.5">
                <div className="text-xs font-bold text-primary">{el.n}</div>
                <p className="type-small text-muted-foreground">{el.d}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                  <div className="rounded p-2 bg-muted border border-border/80">
                    <p className="type-small text-muted-foreground">{el.warn}</p>
                  </div>
                  <div className="rounded p-2 bg-primary/5 border border-primary/20">
                    <p className="type-small text-foreground/80">{el.good}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="bg-muted/50 rounded-lg p-3 border border-border">
            <p className="text-xs text-foreground/90">
              <strong>Example of a failure:</strong> an organization reaches Gate G1 with a signed
              email thread instead of a formal charter. The steering committee (SteerCo) has no
              documented authority, budget re-approval is required at each phase, and the first
              procurement dispute stalls the program for months.
            </p>
          </div>
        </div>
      </section>
    </ReaderSubsection>
  </div>
)

// ─── Step 2: Governance Models + Escalation + KPIs ───────────────────────────

const Step2ModelsEscalationKpis: React.FC = () => (
  <div className="space-y-8 w-full">
    {/* Section 4: Governance Models */}
    <ReaderSubsection subsectionId="policy-1">
      <section className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-secondary/10">
            <Network size={24} className="text-secondary" />
          </div>
          <h2 className="type-section-title">Governance Models</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="bg-muted/50 rounded-lg p-4 border border-border flex flex-col">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 rounded bg-primary/10 text-primary">
                <Building2 size={16} />
              </div>
              <div className="text-sm font-bold text-foreground">Centralized</div>
            </div>
            <p className="text-xs text-muted-foreground mb-3 flex-grow">
              A single crypto governance team sets all policies, selects algorithms, and manages
              migration. It suits smaller organizations, or those with a strong central security
              function.
            </p>
            <div className="type-small text-muted-foreground border-t border-border pt-2">
              <strong>Pros:</strong> Consistent standards, faster decisions
              <br />
              <strong>Cons:</strong> May not account for BU-specific needs
            </div>
          </div>

          <div className="bg-muted/50 rounded-lg p-4 border border-border flex flex-col">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 rounded bg-secondary/10 text-secondary">
                <Network size={16} />
              </div>
              <div className="text-sm font-bold text-foreground">Federated</div>
            </div>
            <p className="text-xs text-muted-foreground mb-3 flex-grow">
              Each business unit or region manages its own PQC transition within guardrails.
              Governance board sets boundaries but delegates execution. It can suit multinationals
              that answer to several regulators.
            </p>
            <div className="type-small text-muted-foreground border-t border-border pt-2">
              <strong>Pros:</strong> Local autonomy, compliance flexibility
              <br />
              <strong>Cons:</strong> Risk of inconsistency, slower alignment
            </div>
          </div>

          <div className="bg-muted/50 rounded-lg p-4 border border-border flex flex-col">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 rounded bg-accent/10 text-accent">
                <Scale size={16} />
              </div>
              <div className="text-sm font-bold text-foreground">Hybrid</div>
            </div>
            <p className="text-xs text-muted-foreground mb-3 flex-grow">
              Central team owns algorithm policy and compliance mapping. Business units own
              migration execution and testing. This lesson suggests it for large enterprises
              migrating to <InlineTooltip term="Post-Quantum Cryptography">PQC</InlineTooltip>.
            </p>
            <div className="type-small text-muted-foreground border-t border-border pt-2">
              <strong>Pros:</strong> Balance of control and agility
              <br />
              <strong>Cons:</strong> Requires clear decision-rights mapping
            </div>
          </div>
        </div>
      </section>
    </ReaderSubsection>

    {/* Section 4b: Roles, Workstreams & Three Lines of Defense */}
    <ReaderSubsection subsectionId="policy-2">
      <section className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Layers size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">Roles, Workstreams &amp; Lines of Defense</h2>
        </div>
        <div className="space-y-5 text-sm text-foreground/80">
          <div>
            <div className="text-sm font-bold text-foreground mb-2">The four core roles</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                {
                  r: 'Executive Sponsor',
                  d: 'CISO or CIO — visible owner, clears roadblocks, briefs the board quarterly. Reports to the Board / Risk Committee.',
                },
                {
                  r: 'Steering Committee (SteerCo)',
                  d: 'Cross-functional: Security, Enterprise Architecture, AppDev, Infra/NetSec, PKI/Identity, Compliance/Legal, Procurement, and Business-Unit reps. Reports monthly to the Sponsor.',
                },
                {
                  r: 'Quantum Readiness Program Manager (QRPM)',
                  d: 'Day-to-day leader — runs the plan, risk log, and KPIs. Reports weekly to the SteerCo lead.',
                },
                {
                  r: 'Workstream Leads',
                  d: 'One per domain — execute the phase activities and report weekly to the QRPM.',
                },
              ].map((x, i) => (
                <div key={i} className="bg-muted/50 rounded-lg p-3 border border-border">
                  <div className="text-xs font-bold text-primary mb-0.5">{x.r}</div>
                  <p className="type-small text-muted-foreground">{x.d}</p>
                </div>
              ))}
            </div>
            <p className="type-small text-muted-foreground/80 mt-2">
              <strong>Decision cadence:</strong> weekly PMO &middot; monthly SteerCo &middot;
              quarterly Board / Risk Committee. We recommend the CISO leads in most organizations —
              PQC migration is a security risk response, not a technology refresh. (OMB M-26-15
              requires US federal agencies to set up their own governance structure and gives
              example roles. It does not apply to national security systems.)
            </p>
          </div>

          <div>
            <div className="text-sm font-bold text-foreground mb-2">The ten workstreams</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {[
                'Discovery (scoping, layered discovery, accepted gaps)',
                'Cryptographic Record (the permanent CBOM and its owner)',
                'Crypto-Agility (its own owner and budget line)',
                'Network & TLS/VPN (hybrid rollouts)',
                'PKI & Code Signing (roots, issuers, toolchains)',
                'Applications & Platforms (libraries, service mesh, cloud)',
                'Embedded / IoT / OT (gateways, compensating controls)',
                'Policy / Compliance / Procurement (standards, clauses)',
                'Vendor Orchestration (roadmaps, SLAs)',
                'Education & Change Management (training, comms)',
              ].map((w, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 bg-muted/50 rounded-lg p-2 border border-border"
                >
                  <span className="type-small font-bold text-primary shrink-0 w-4 text-center">
                    {i + 1}
                  </span>
                  <span className="type-small text-muted-foreground">{w}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck size={16} className="text-primary" />
              <div className="text-sm font-bold text-foreground">Three lines of defense</div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {[
                {
                  l: 'First line',
                  d: 'Owns and delivers — the program itself (including the QRPM), workstream leads and system owners running the migration.',
                },
                {
                  l: 'Second line',
                  d: 'Challenges and oversees — the risk and compliance functions. The QRPM, and a CISO who runs the program, are in the first line.',
                },
                {
                  l: 'Third line',
                  d: 'Assures — internal audit provides independent assurance over the program.',
                },
              ].map((x, i) => (
                <div key={i} className="bg-muted/50 rounded-lg p-3 border border-border">
                  <div className="text-xs font-bold text-foreground mb-0.5">{x.l}</div>
                  <p className="type-small text-muted-foreground">{x.d}</p>
                </div>
              ))}
            </div>
            <p className="type-small text-muted-foreground/80 mt-2">
              The critical handoff between the security operations center (SOC) and the governance,
              risk and compliance (GRC) team is the cryptographic inventory. It is a shared,
              machine-readable asset, integrated with the security monitoring system (SIEM). The SOC
              uses it for threat detection, and GRC uses it for evidence and key risk indicators
              (KRIs).
            </p>
          </div>
        </div>
      </section>
    </ReaderSubsection>

    {/* Section 4.5: Escalation & Conflict Resolution */}
    <ReaderSubsection subsectionId="policy-3">
      <section className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <ArrowUpRight size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">Escalation &amp; Conflict Resolution</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            PQC migration inevitably creates conflicts: business units resist migration timelines,
            vendors miss readiness deadlines, and teams disagree on algorithm choices. A defined
            escalation path prevents these conflicts from stalling the program.
          </p>
          <div className="space-y-2">
            {[
              {
                level: 'Tier 1: Team Lead',
                desc: 'Technical disagreements resolved by the Crypto Engineering Lead (e.g., algorithm selection, test environment blockers, minor schedule slippage under 2 weeks). Timeframe: 5 business days.',
              },
              {
                level: 'Tier 2: PQC Program Manager',
                desc: 'The PQC Program Manager handles cross-team dependencies, missed vendor deliveries, budget variance over 10% and medium-risk requests for policy exceptions. Timeframe: 10 business days.',
              },
              {
                level: 'Tier 3: CISO',
                desc: 'The Chief Information Security Officer handles regulatory deadlines at risk, critical blockers in production, vendor non-compliance and requests to accept high-severity risks. Timeframe: 15 business days.',
              },
              {
                level: 'Tier 4: Executive Steering Committee',
                desc: 'The Executive Steering Committee (CTO / CRO / CFO) handles program-wide compliance failures, board-level risk and regulatory enforcement action. It is the last tier in this sample path. Timeframe: 30 business days.',
              },
            ].map((step, idx) => (
              <div key={idx} className="flex items-start gap-3 bg-muted/50 rounded-lg p-3">
                <span className="text-sm font-bold text-primary shrink-0 w-6 text-center">
                  {idx + 1}
                </span>
                <div className="flex-1">
                  <div className="text-sm font-medium text-foreground">{step.level}</div>
                  <p className="text-xs text-muted-foreground">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </ReaderSubsection>

    {/* Section 5: KPI Tracking */}
    <ReaderSubsection subsectionId="policy-4">
      <section className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <BarChart3 size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">Measuring Progress: KPIs</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Governance without measurement is aspirational. The governance layer tracks KPIs that
            reflect <em>how well the program is governed</em> &mdash; policy health, accountability,
            and organizational readiness. This lesson&apos;s dashboard also includes some migration
            progress measures, such as algorithms migrated and, for some roles, budget utilization
            (reported, not scored). For operational tracking (systems migrated %, budget, phase
            completion dates), see{' '}
            <Link to="/learn/migration-program" className="text-primary hover:underline">
              Migration Program Management
            </Link>
            .
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="text-xs font-bold text-foreground mb-1">
                Policy &amp; Accountability KPIs
              </div>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>&bull; Policy coverage rate (% of systems under documented PQC policy)</li>
                <li>&bull; Active exception count (# of open policy exceptions)</li>
                <li>&bull; Board reporting cadence (on schedule: yes / no)</li>
                <li>&bull; Training completion rate</li>
              </ul>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="text-xs font-bold text-foreground mb-1">
                Supply Chain &amp; Compliance KPIs
              </div>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>&bull; Vendor PQC readiness score (weighted across supply chain)</li>
                <li>&bull; Compliance gap closure rate</li>
                <li>&bull; % of vendors with signed PQC migration commitments</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </ReaderSubsection>

    {/* Section 5b: Board Oversight & Risk Appetite */}
    <ReaderSubsection subsectionId="policy-5">
      <section className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-secondary/10">
            <Landmark size={24} className="text-secondary" />
          </div>
          <h2 className="type-section-title">Board Oversight &amp; Risk Appetite</h2>
        </div>
        <div className="space-y-5 text-sm text-foreground/80">
          <div>
            <div className="text-sm font-bold text-foreground mb-2">
              Board oversight runs through the existing risk/audit committee
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                {
                  t: 'Initial briefing',
                  d: '60–90 minutes, once, during Phase 0 — establish the mandate and the risk framing.',
                },
                {
                  t: 'Quarterly KPI review',
                  d: '15–20 minutes — the five board KPIs: Coverage, Trust, Inventory, Vendors, Agility.',
                },
                {
                  t: 'Annual risk-appetite review',
                  d: 'Re-confirm tolerances as the threat horizon and standards evolve.',
                },
                {
                  t: 'Escalation triggers',
                  d: 'Material CRQC-timeline change, program >6 months behind the regulatory buffer, a confirmed vulnerability in a deployed PQC algorithm, or a Tier-1 vendor abandoning PQC without an alternative.',
                },
              ].map((x, i) => (
                <div key={i} className="bg-muted/50 rounded-lg p-3 border border-border">
                  <div className="text-xs font-bold text-primary mb-0.5">{x.t}</div>
                  <p className="type-small text-muted-foreground">{x.d}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <Gauge size={16} className="text-primary" />
              <div className="text-sm font-bold text-foreground">
                Risk appetite — illustrative tolerances
              </div>
            </div>
            <div className="space-y-1.5">
              {[
                {
                  k: 'Harvest now, decrypt later (HNDL)',
                  v: '≤20% of data with a >10-year secrecy requirement may remain quantum-vulnerable by end of 2027; 0% by end of 2029.',
                },
                {
                  k: 'Trust now, forge later (TNFL)',
                  v: 'An attacker with a future quantum computer could forge signatures that are trusted today. As this lesson advises, all production software/firmware signing uses NIST-approved quantum-resistant signatures by end of 2027; all certificate authority (CA) signing keys PQC-capable by end of 2029.',
                },
                {
                  k: 'Regulatory',
                  v: 'Compliance achieved ≥12 months before each binding deadline.',
                },
                {
                  k: 'Crypto-agility',
                  v: 'Mandatory for all systems deployed after the policy effective date.',
                },
              ].map((x, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 bg-muted/50 rounded-lg p-3 border border-border"
                >
                  <span className="type-small font-bold text-primary shrink-0 w-20">{x.k}</span>
                  <span className="type-small text-muted-foreground">{x.v}</span>
                </div>
              ))}
            </div>
            <p className="type-small text-muted-foreground mt-2">
              Illustrative figures — calibrate to your sector, jurisdiction, and confidentiality
              horizons. The GRC function owns the risk-appetite statement and the KRI framework.
            </p>
          </div>
        </div>
      </section>
    </ReaderSubsection>
  </div>
)

// ─── Step 3: Resources + CTA ─────────────────────────────────────────────────

const Step3ResourcesAndCta: React.FC<{ onNavigateToWorkshop: () => void }> = ({
  onNavigateToWorkshop,
}) => (
  <div className="space-y-8 w-full">
    {/* CTA */}
    <div className="text-center">
      <RoleButton emphasis="primary" onClick={onNavigateToWorkshop} className="gap-2">
        Start Workshop <ArrowRight size={18} />
      </RoleButton>
      <p className="text-xs text-muted-foreground mt-2">
        Build a RACI matrix, generate PQC policies, design a governance KPI dashboard, and configure
        an escalation framework.
      </p>
    </div>
  </div>
)

// ─── Main Component ───────────────────────────────────────────────────────────

export const Introduction: React.FC<IntroductionProps> = ({ onNavigateToWorkshop }) => {
  const steps = [
    {
      id: 'model',
      label: 'Governance & RACI',
      content: <Step1WhyRaciPolicy />,
      steps: 'auto' as const,
    },
    {
      id: 'policy',
      label: 'Escalation & KPIs',
      content: <Step2ModelsEscalationKpis />,
      steps: 'auto' as const,
    },
    {
      id: 'kpi',
      label: 'Resources & Workshop',
      content: <Step3ResourcesAndCta onNavigateToWorkshop={onNavigateToWorkshop} />,
    },
  ]

  return <LearnStepper steps={steps} />
}
