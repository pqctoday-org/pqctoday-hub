// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import { Link } from 'react-router'
import { ReaderSection } from '@/components/PKILearning/common/ReaderSection'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { Briefcase, Clock, Scale, AlertTriangle, ClipboardList } from 'lucide-react'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { RoleButton, TagChip } from '@/components/grammar'
import { EXEC_SERVICE_CHECKLISTS, EXEC_SERVICE_VS_ASSET_SUMMARY } from '../data'
import { ExecMandateClocksVisual } from './ExecMandateClocksVisual'

export const FictionalBadge: React.FC<{ label?: string }> = ({
  label = 'Fictional educational sample',
}) => (
  <TagChip className="border border-border bg-muted px-1.5 py-0.5 text-muted-foreground">
    {label}
  </TagChip>
)

interface Props {
  onNavigateToWorkshop: () => void
}

export const Introduction: React.FC<Props> = ({ onNavigateToWorkshop }) => {
  useSectionAnchors()

  return (
    <div className="space-y-8 w-full">
      {/* Opening statement */}
      <section className="glass-panel p-4 border-primary/10">
        <p className="text-sm text-foreground/80">
          The quantum computing revolution is not a distant possibility &mdash; it is an active
          threat requiring executive action today.{' '}
          <InlineTooltip term="HNDL">Harvest Now, Decrypt Later</InlineTooltip> attacks mean that
          data intercepted today can be decrypted once quantum computers mature, potentially
          exposing strategic plans, financial data, and intellectual property years from now.
        </p>
      </section>

      {/* Section 1: The Executive Quantum Challenge */}
      <section data-section-id="why-it-matters" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Briefcase size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">The Executive Quantum Challenge</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            As an executive or business leader, the quantum threat impacts you differently than it
            does engineers, architects, or governance, risk, and compliance (GRC) specialists. Your
            responsibility is not to implement cryptographic changes &mdash; it is to ensure the
            organization is <strong>prepared, funded, governed, and accountable</strong> for a
            multi-year cryptographic transition.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="text-xs font-bold text-primary mb-1">Fiduciary Duty</div>
              <p className="text-xs text-muted-foreground">
                Boards oversee material cyber risk. Quantum risk is now publicly documented, so it
                belongs in that oversight; what it means for directors legally depends on
                jurisdiction.
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="text-xs font-bold text-primary mb-1">Regulatory Pressure</div>
              <p className="text-xs text-muted-foreground">
                <InlineTooltip term="CNSA 2.0">CNSA 2.0</InlineTooltip> (US national security
                systems) and EO 14412 (US federal civilian systems) set dated PQC milestones; the EU
                PQC roadmap targets 2030 and 2035. NIS2 and DORA add cyber risk-management duties,
                not PQC deadlines. Both hold the management body responsible: under NIS2 Article 20
                it approves and oversees the measures and can be held liable, and under DORA Article
                5 it bears the ultimate responsibility for ICT risk.
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="text-xs font-bold text-primary mb-1">Strategic Risk</div>
              <p className="text-xs text-muted-foreground">
                Competitors gaining PQC readiness first may win contracts, customer trust, and
                regulatory standing.
              </p>
            </div>
          </div>
        </div>
        <SectionQuestions section="why-it-matters" />
      </section>

      {/* Section 2: Why Now? */}
      <section data-section-id="what-to-learn" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-status-warning/10">
            <Clock size={24} className="text-status-warning" />
          </div>
          <h2 className="type-section-title">Why Now?</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            The timeline is tighter than most executives realize. NIST finalized its first
            post-quantum standards in August 2024, and regulatory bodies worldwide are already
            setting compliance deadlines:
          </p>
          <ExecMandateClocksVisual />
          <div className="bg-muted/50 rounded-lg p-4 border border-primary/20">
            <p className="text-sm text-foreground/90">
              PQC Today summary: migration takes years, while long-lived encrypted data may be
              collected now for future decryption. Planning therefore needs to begin before a
              cryptographically relevant quantum computer exists.
            </p>
            <p className="text-sm text-foreground/90 mt-2">
              Mosca&rsquo;s inequality is a simple test. Add X, the years your data must stay
              secret, to Y, the years your migration will take. If X + Y is more than Z, the years
              until such a computer exists, you are already late. Nobody knows Z: OMB says one may
              arrive in the coming decade, and NSA says expert estimates differ widely.
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Source: NIST IR 8547, <em>Transition to Post-Quantum Cryptography Standards</em>
              (final, October 2026).
            </p>
          </div>
          <p>
            Two separate US clocks run in parallel, and boards routinely conflate them. CNSA 2.0,
            the NSA&apos;s Commercial National Security Algorithm Suite, governs{' '}
            <em>National Security Systems</em> (NSS). Executive Order 14412, &ldquo;Securing the
            Nation Against Advanced Cryptographic Attacks&rdquo; (signed 22 June 2026), sets
            deadlines for federal <em>civilian</em> systems — with OMB Memorandum M-26-15 (24 June
            2026) as its implementing guidance — and separately directs a proposed FAR rule for
            covered contractors, which is not itself a contractor requirement. If you sell to
            civilian agencies, the second clock can reach you once a contract clause adopts it. If
            you supply National Security Systems, the first clock applies to what you deliver.
          </p>
          <ul className="space-y-2 list-none">
            <li className="flex items-start gap-2">
              <AlertTriangle size={14} className="text-status-error mt-0.5 shrink-0" />
              <span>
                <strong>
                  19 December 2026 (due date, now past, 180 days after EO 14412; check the Federal
                  Register for the status of the rule):
                </strong>{' '}
                the order directed the FAR Council to publish a <em>proposed</em> rule that would
                require covered federal contractors to comply by 31 December 2030 with NIST FIPS,
                including all applicable FIPS that incorporate PQC-compliant algorithms. The order
                does not define &ldquo;covered contractors&rdquo;, and a proposed rule binds no
                contractor until it is finalized and appears in a contract. M-26-15 required agency
                PQC migration plans at OMB and the Office of the National Cyber Director within 120
                days of issue
              </span>
            </li>
            <li className="flex items-start gap-2">
              <AlertTriangle size={14} className="text-status-error mt-0.5 shrink-0" />
              <span>
                <strong>2027 (NSS acquisitions):</strong> CNSA 2.0 requires its algorithms in new
                national security system acquisitions from 1 January 2027 unless otherwise noted
                (NSA CNSA 2.0 FAQ, version 2.2)
              </span>
            </li>
            <li className="flex items-start gap-2">
              <AlertTriangle size={14} className="text-status-error mt-0.5 shrink-0" />
              <span>
                <strong>2030 (federal agencies):</strong> EO 14412 Sec. 4 — OMB guidance (
                <Link
                  to="/library?ref=OMB-M-26-15"
                  className="text-primary underline-offset-2 hover:underline"
                >
                  OMB M-26-15
                </Link>
                ) requires agencies to move their High Value Assets and high-impact systems
                (National Security Systems excluded) to PQC for <em>key establishment</em> (ML-KEM,
                FIPS 203) by 31 December 2030. The OMB schedule also covers other systems with
                highly sensitive data, and those an agency finds particularly vulnerable
              </span>
            </li>
            <li className="flex items-start gap-2">
              <AlertTriangle size={14} className="text-status-error mt-0.5 shrink-0" />
              <span>
                <strong>2031 (federal agencies):</strong> EO 14412 Sec. 4 — the same agency systems
                on PQC for <em>digital signatures</em> by 31 December 2031. Key establishment, the
                step that sets up the secret keys for encrypted data, comes a year earlier; it is
                the part that carries the harvest-now-decrypt-later risk, because recorded traffic
                can be decrypted later. The 2031 date is for agency systems; the contractor
                direction above carries only the 2030 date
              </span>
            </li>
            <li className="flex items-start gap-2">
              <AlertTriangle size={14} className="text-status-error mt-0.5 shrink-0" />
              <span>
                <strong>2030:</strong> CNSA 2.0 (NSS): equipment that cannot support CNSA 2.0 is
                phased out by 31 December 2030, exceptions possible (NSA CNSA 2.0 FAQ, version 2.2)
              </span>
            </li>
            <li className="flex items-start gap-2">
              <AlertTriangle size={14} className="text-status-warning mt-0.5 shrink-0" />
              <span>
                <strong>2031:</strong> CNSA 2.0 algorithms mandated for NSS unless otherwise noted
                under FAQ version 2.2
              </span>
            </li>
            <li className="flex items-start gap-2">
              <AlertTriangle size={14} className="text-primary mt-0.5 shrink-0" />
              <span>
                <strong>2035:</strong> NSM-10 sets a broader federal quantum-risk objective.
                Separately, NIST IR 8547 (final, October 2026) disallows quantum-vulnerable
                public-key algorithms under NIST standards after 2035 — neither is a global sunset
                of RSA and ECC
              </span>
            </li>
          </ul>
          <p className="text-xs text-muted-foreground">
            Compare applicable national timelines in the{' '}
            <Link to="/compliance" className="text-primary underline-offset-2 hover:underline">
              Compliance Tracker
            </Link>
            , including EU milestones under the Coordinated PQC Roadmap, alongside related EU rules
            such as DORA and{' '}
            <Link
              to="/library?ref=eIDAS-2-Regulation"
              className="text-primary underline-offset-2 hover:underline"
            >
              eIDAS 2.0
            </Link>
            .
          </p>
        </div>
        <SectionQuestions section="what-to-learn" />
      </section>

      {/* Section 2B: Business Services vs. Protected Assets & Educational Checklists */}
      <section data-section-id="service-checklists" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <ClipboardList size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">Service Scope &amp; Educational Checklists</h2>
        </div>
        <div className="space-y-5 text-sm text-foreground/80">
          <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 space-y-2">
            <h3 className="type-block-title">
              Distinguish Business Services from Protected Assets
            </h3>
            <p>{EXEC_SERVICE_VS_ASSET_SUMMARY}</p>
            <p className="text-xs text-muted-foreground">
              Educational boundary: the three checklists below teach executives what production tool
              capabilities, evidence, and limitations to examine with their own teams. Fictional
              artifacts illustrate what real evidence looks like; keep Hub playground or sample-test
              runs outside organizational evidence checklists, and never treat an educational
              checklist as a deployed-system certification or operational sign-off.
            </p>
          </div>

          <div className="space-y-4">
            {EXEC_SERVICE_CHECKLISTS.map((item) => (
              <div
                key={item.id}
                data-testid={`exec-checklist-${item.id}`}
                className="rounded-lg border border-border bg-muted/30 p-4 space-y-3"
              >
                <h3 className="type-block-title">{item.title}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="rounded border border-border bg-background/60 p-3">
                    <span className="font-semibold text-foreground">Business service: </span>
                    <span className="text-foreground/85">{item.businessService}</span>
                  </div>
                  <div className="rounded border border-border bg-background/60 p-3">
                    <span className="font-semibold text-foreground">Protected asset: </span>
                    <span className="text-foreground/85">{item.protectedAsset}</span>
                  </div>
                </div>

                <div className="text-xs space-y-1">
                  <p>
                    <strong className="text-foreground">
                      Production tool capabilities to require:
                    </strong>{' '}
                    {item.productionToolCapabilities}
                  </p>
                </div>

                <div className="text-xs space-y-1">
                  <p className="font-semibold text-foreground">
                    Questions to ask your accountable team:
                  </p>
                  <ul className="list-disc pl-5 space-y-1 text-foreground/85">
                    {item.capabilityQuestions.map((question, qIdx) => (
                      <li key={qIdx}>{question}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded border border-border bg-muted/50 p-3 text-xs space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-foreground">
                      Sample evidence format ({item.fictionalEvidenceExample.organization} &mdash;{' '}
                      {item.fictionalEvidenceExample.artefactLabel})
                    </span>
                    <FictionalBadge />
                  </div>
                  <p className="text-foreground/85">{item.fictionalEvidenceExample.summary}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="font-semibold text-foreground">What this establishes: </span>
                    <span className="text-muted-foreground">{item.whatCheckEstablishes}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-foreground">Limitations: </span>
                    <span className="text-muted-foreground">{item.limitations}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-foreground">
                      Verify with your own tools:{' '}
                    </span>
                    <span className="text-muted-foreground">{item.verifyWithOwnTools}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <SectionQuestions section="service-checklists" />
      </section>

      {/* Section 3: What You Will Learn */}
      <section data-section-id="how-to-act" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Scale size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">What This Module Covers</h2>
        </div>
        <div className="space-y-3 text-sm text-foreground/80">
          <p>
            This 30-minute module is designed specifically for C-suite executives, CISOs, and board
            members. The interactive workshop guides you through four steps:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="text-xs font-bold text-status-error mb-1">Step 1: Why It Matters</div>
              <p className="text-xs text-muted-foreground">
                Review six decision drivers and distinguish source-backed facts from scenarios and
                questions to verify.
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="text-xs font-bold text-status-warning mb-1">
                Step 2: What to Learn
              </div>
              <p className="text-xs text-muted-foreground">
                Identify your knowledge gaps and build a personalized learning path across the
                modules most relevant to your role.
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="text-xs font-bold text-status-success mb-1">Step 3: How to Act</div>
              <p className="text-xs text-muted-foreground">
                Build a phased action plan with concrete milestones from this week to six months
                out. Export it as a Markdown document.
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="text-xs font-bold text-primary mb-1">
                Step 4: Organizational Evidence Scope
              </div>
              <p className="text-xs text-muted-foreground">
                Answer Yes, No, or Unknown to identify applicable drivers and evidence requests
                without turning unanswered questions into a low-risk score.
              </p>
            </div>
          </div>
          <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-2">
            <h3 className="type-block-title">Executive Planning &amp; Governance Tools</h3>
            <p className="text-xs text-muted-foreground">
              Draft educational planning templates for post-quantum cryptography (PQC) in the
              Business Center, then replace sample inputs with verified figures from your own
              production governance, finance, and inventory tools:
            </p>
            <div className="flex flex-wrap gap-3 text-xs font-medium">
              <Link
                to="/business/tools/program-charter"
                className="text-primary underline-offset-2 hover:underline"
              >
                Program Charter Builder
              </Link>
              <Link
                to="/business/tools/roi-calculator"
                className="text-primary underline-offset-2 hover:underline"
              >
                PQC ROI Calculator
              </Link>
              <Link
                to="/business/tools/board-pitch"
                className="text-primary underline-offset-2 hover:underline"
              >
                Board Pitch Builder
              </Link>
              <Link
                to="/business/tools/stakeholder-comms"
                className="text-primary underline-offset-2 hover:underline"
              >
                Stakeholder Communications Planner
              </Link>
              <Link
                to="/business/tools/audit-checklist"
                className="text-primary underline-offset-2 hover:underline"
              >
                PQC Audit Readiness Checklist
              </Link>
            </div>
          </div>
        </div>
        <SectionQuestions section="how-to-act" />
      </section>

      {/* Workshop CTA */}
      <ReaderSection sectionId="end-of-module" kind="end">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="type-block-title">Ready to assess your quantum exposure?</h3>
            <p className="text-sm text-muted-foreground">
              Move on to the interactive workshop to apply what you have read.
            </p>
          </div>
          <RoleButton emphasis="primary" onClick={onNavigateToWorkshop}>
            Go to Workshop &rarr;
          </RoleButton>
        </div>
      </ReaderSection>

      <ReadingCompleteButton />
    </div>
  )
}
