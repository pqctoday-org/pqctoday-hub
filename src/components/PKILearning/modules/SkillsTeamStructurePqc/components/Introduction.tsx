// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import {
  Users,
  UserCog,
  Layers,
  GraduationCap,
  ArrowRight,
  Hammer,
  Handshake,
  ShoppingCart,
  Award,
} from 'lucide-react'
import { NICE_WORK_ROLES, NICE_COMPONENTS_VERSION } from '@/data/niceFramework'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { LearnStepper } from '@/components/PKILearning/LearnStepper'
import { ReaderSubsection } from '@/components/PKILearning/common/ReaderSection'
import { AppliedQuantumCredit } from '@/components/PKILearning/common/FrameworkCredit'
import {
  ROLE_CROSSWALK,
  ROLE_SOURCES,
  CORE_ROLE_ORDER,
  ROLE_DETAIL,
  SIZING,
  BUILD_BORROW_BUY,
  TRAINING_LEVELS,
  CHAMPION_PLATFORMS,
  SKILL_DOMAINS,
} from '../data/teamModel'
import { TagChip, RoleButton } from '@/components/grammar'

interface IntroductionProps {
  onNavigateToWorkshop: () => void
}

// ─── Step 1: The Skills Challenge + Core Roles ────────────────────────────────

const Step1ChallengeAndRoles: React.FC = () => (
  <div className="space-y-8 w-full">
    {/* Section 1: The Skills Challenge */}
    <ReaderSubsection subsectionId="challenge-skills">
      <section className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Users size={24} className="text-primary" />
          </div>
          <h3 className="type-section-title">The Skills Challenge</h3>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            <InlineTooltip term="Post-Quantum Cryptography">PQC</InlineTooltip> migration requires a
            combination of skills that rarely coexists in a single team: deep cryptographic
            knowledge (algorithms, protocols, PKI architecture), enterprise program management at
            scale (governance, stakeholder management, multi-year planning), and domain-specific
            technical expertise (network security, application security, OT engineering, cloud
            architecture). The market for professionals who combine even two of these is thin.
          </p>
          <div className="p-4">
            <p className="text-sm text-foreground/90">
              The realistic approach is <strong>not</strong> to hire a complete team of PQC
              specialists. It is to build the program around a small core of cryptographic
              expertise, supplement it with existing enterprise security and IT staff upskilled on
              PQC-relevant topics, and augment with external specialists for capabilities the
              organization cannot develop internally in the required timeframe.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3">
              <div className="text-xs font-bold text-primary mb-1">Build a small core</div>
              <p className="text-xs text-muted-foreground">
                A dedicated nucleus of cryptographic expertise: program management, architecture,
                and PMO that exists regardless of estate size.
              </p>
            </div>
            <div className="p-3">
              <div className="text-xs font-bold text-primary mb-1">Upskill existing staff</div>
              <p className="text-xs text-muted-foreground">
                Most engineering capacity comes from security and IT staff you already have, trained
                on PQC-relevant topics.
              </p>
            </div>
            <div className="p-3">
              <div className="text-xs font-bold text-primary mb-1">Augment externally</div>
              <p className="text-xs text-muted-foreground">
                Bring in scarce specialists (OT, or strategic quantum cyber threat intelligence) you
                cannot develop in the required timeframe.
              </p>
            </div>
          </div>
        </div>
      </section>
    </ReaderSubsection>

    {/* Section 2: Core Roles + FTE table */}
    <ReaderSubsection subsectionId="challenge-core-roles">
      <section className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-secondary/10">
            <UserCog size={24} className="text-secondary" />
          </div>
          <h3 className="type-section-title">Core Roles &amp; FTE Allocation</h3>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Seven core roles carry a PQC program. The{' '}
            <strong>Quantum-Readiness Program Manager (QRPM)</strong>, the{' '}
            <strong>Cryptographic Architect</strong>, and the <strong>PMO Analyst</strong> are
            dedicated overhead &mdash; you need them whatever the size of the cryptographic estate.
            Below {SIZING.partTimeBelow.toLocaleString()} instances the program manager can be
            part-time, with consultants supporting the architect. The remaining roles scale with the
            work the phases generate.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr>
                  <th className="text-left p-2 border-b border-border text-foreground font-semibold min-w-[170px]">
                    Role
                  </th>
                  <th className="text-left p-2 border-b border-border text-foreground font-semibold">
                    Skills Required
                  </th>
                  <th className="text-left p-2 border-b border-border text-foreground font-semibold min-w-[180px]">
                    Source
                  </th>
                  {/* ADDED 2026-08-22. roleCrosswalk.ts has carried `niceRoles` per role all
                    along and the footnote below has cited NICE v2.2.0 since 2026-08-09, but
                    nothing on the page showed WHICH work role each program role maps to —
                    the reader was asked to take the anchoring on trust. Rendering the
                    official codes also means a re-vendored components version that renames
                    or retires a role becomes visible here, not just in the drift guard. */}
                  <th className="text-left p-2 border-b border-border text-foreground font-semibold min-w-[190px]">
                    NICE work role (v{NICE_COMPONENTS_VERSION})
                  </th>
                  <th className="text-center p-2 border-b border-border text-foreground font-semibold min-w-[110px]">
                    Typical FTE
                  </th>
                </tr>
              </thead>
              <tbody>
                {CORE_ROLE_ORDER.map((roleId) => {
                  const role = ROLE_CROSSWALK[roleId]
                  const detail = ROLE_DETAIL[roleId]
                  return (
                    <tr key={roleId} className="hover:bg-muted/30 transition-colors align-top">
                      <td className="p-2 border-b border-border text-foreground font-medium text-xs">
                        {role.label}
                        {detail.dedicatedOverhead && (
                          <TagChip className="ml-1 inline-block px-1.5 py-0.5 rounded bg-accent/20 text-accent border border-accent/40 align-middle">
                            core
                          </TagChip>
                        )}
                      </td>
                      <td className="p-2 border-b border-border text-xs text-muted-foreground">
                        {detail.skills.join('; ')}
                      </td>
                      <td className="p-2 border-b border-border text-xs text-muted-foreground">
                        {detail.source}
                      </td>
                      <td className="p-2 border-b border-border text-xs text-muted-foreground">
                        {role.niceRoles
                          .filter(
                            (nr, i, all) =>
                              all.findIndex(
                                (x) => NICE_WORK_ROLES[x].niceCode === NICE_WORK_ROLES[nr].niceCode
                              ) === i
                          )
                          .map((nr) => (
                            <span key={nr} className="block">
                              <span className="font-mono type-code text-accent">
                                {NICE_WORK_ROLES[nr].niceCode}
                              </span>{' '}
                              {NICE_WORK_ROLES[nr].officialName}
                            </span>
                          ))}
                      </td>
                      <td className="p-2 border-b border-border text-center text-xs font-bold text-primary">
                        {role.typicalFte}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">
            The <span className="text-accent font-semibold">core</span> badge marks the three
            dedicated-overhead roles &mdash; they are needed whatever the estate size.
          </p>
          {/* The Source column above is the STAFFING source (where the person comes
            from). Until 2026-08-09 nothing on this page said where the role model
            itself came from. Cited once rather than per row because all eight
            roles share the same two documents — and deliberately worded so the
            role list and FTE figures are not attributed to NIST, which does not
            publish them. */}
          <p className="text-xs text-muted-foreground">
            The role list, skills, staffing sources and FTE figures are from the Applied Quantum
            framework (pp.&nbsp;160&ndash;161), not from NIST. Matching each role to NICE work roles
            is this site&rsquo;s own choice. Background:{' '}
            {ROLE_SOURCES.map((s, i) => (
              <span key={s.url}>
                {i > 0 && ' and '}
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  {s.label.split(' — ')[0]}
                </a>
              </span>
            ))}
            .
          </p>

          <h4 className="type-block-title">Skills matrix</h4>
          <p>
            Put a named person against every skill domain and use the gaps to plan upskilling. A
            domain with no name against it is a program risk.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr>
                  <th className="text-left p-2 border-b border-border text-foreground font-semibold min-w-[170px]">
                    Skill domain
                  </th>
                  <th className="text-left p-2 border-b border-border text-foreground font-semibold min-w-[170px]">
                    Primary roles
                  </th>
                  <th className="text-left p-2 border-b border-border text-foreground font-semibold min-w-[220px]">
                    Proficiency target
                  </th>
                </tr>
              </thead>
              <tbody>
                {SKILL_DOMAINS.map((d) => (
                  <tr key={d.domain} className="align-top">
                    <td className="p-2 border-b border-border text-xs text-foreground font-medium">
                      {d.domain}
                      {d.addedInV3 && (
                        <TagChip className="ml-1 inline-block px-1.5 py-0.5 rounded bg-accent/20 text-accent border border-accent/40 align-middle">
                          v3.0
                        </TagChip>
                      )}
                    </td>
                    <td className="p-2 border-b border-border text-xs text-muted-foreground">
                      {d.primaryRoles}
                    </td>
                    <td className="p-2 border-b border-border text-xs text-muted-foreground">
                      {d.proficiencyTarget}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">
            This lesson follows version 2.1 of the framework. Version 3.0 (September 2026) keeps the
            same roles, FTE figures, sizing ratios, sourcing guidance and training levels. It adds
            the two domains marked v3.0 (pp.&nbsp;213&ndash;214), and after migration it makes the
            crypto-agility workstream owner the permanent owner of that capability.
          </p>
        </div>
      </section>
    </ReaderSubsection>
  </div>
)

// ─── Step 2: Team Sizing + Build/Borrow/Buy ───────────────────────────────────

const Step2SizingAndSourcing: React.FC = () => (
  <div className="space-y-8 w-full">
    {/* Section 3: Team Sizing heuristic */}
    <section className="glass-panel p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-primary/10">
          <Layers size={24} className="text-primary" />
        </div>
        <h2 className="type-section-title">Team Sizing</h2>
      </div>
      <div className="space-y-4 text-sm text-foreground/80">
        <p>
          Team size depends on the cryptographic estate&apos;s complexity more than on revenue or
          headcount. A 50,000-employee bank with 2,000 TLS endpoints, 15 HSMs, and 200 vendor
          relationships needs a larger team than a 200,000-employee manufacturer with 500 TLS
          endpoints concentrated in one ERP platform.
        </p>
        <div className="p-4">
          <p className="text-sm text-foreground/90">
            <strong>Sizing heuristic:</strong> one dedicated FTE per{' '}
            <span className="text-primary font-bold">{SIZING.firstTwoYearsRatio}</span>{' '}
            cryptographic instances in the <InlineTooltip term="CBOM">CBOM</InlineTooltip> for the
            first two years (discovery, CBOM, risk scoring, pilot). This drops to one per{' '}
            <span className="text-primary font-bold">{SIZING.productionRolloutRatio}</span> during
            production rollout as tooling automates repetitive tasks.
          </p>
          <p className="text-sm text-foreground/90 mt-2">
            One instance is one record in your cryptographic inventory, for example one place where
            a system uses an algorithm and key (framework activity 1.3). The framework gives no rule
            for what counts as one record, so choose a rule and keep it.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3">
            <div className="text-xs font-bold text-primary mb-1">
              &lt; {SIZING.partTimeBelow.toLocaleString()} instances
            </div>
            <p className="text-xs text-muted-foreground">
              A part-time QRPM with consulting augmentation for the Cryptographic Architect role is
              viable.
            </p>
          </div>
          <div className="p-3">
            <div className="text-xs font-bold text-primary mb-1">Dedicated overhead</div>
            <p className="text-xs text-muted-foreground">
              QRPM, Cryptographic Architect, and PMO Analyst are needed whatever the estate size.
            </p>
          </div>
          <div className="p-3">
            <div className="text-xs font-bold text-primary mb-1">
              &gt; {SIZING.programOfficeAbove.toLocaleString()} instances
            </div>
            <p className="text-xs text-muted-foreground">
              Plan a dedicated program office with {SIZING.programOfficeFteLow}&ndash;
              {SIZING.programOfficeFteHigh} FTEs at peak. The framework does not say which staff
              that counts. It is not the total from the ratio, which gives 20 FTE at 10,000
              instances in the first two years.
            </p>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Try the interactive <strong>Team Sizing Calculator</strong> in the Workshop to convert
          your own estate size into an FTE estimate.
        </p>
      </div>
    </section>

    {/* Section 4: Build / Borrow / Buy */}
    <section className="glass-panel p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-secondary/10">
          <Handshake size={24} className="text-secondary" />
        </div>
        <h2 className="type-section-title">Build, Borrow, or Buy</h2>
      </div>
      <div className="space-y-4 text-sm text-foreground/80">
        <p>
          Not every capability should be built in-house. The framework recommends a default sourcing
          model per capability, balancing lasting institutional value against scarcity and risk.
        </p>
        <div className="space-y-2 divide-y divide-border">
          {BUILD_BORROW_BUY.map((row) => {
            const Icon =
              row.model === 'Build' ? Hammer : row.model === 'Buy' ? ShoppingCart : Handshake
            const tone =
              row.model === 'Build'
                ? 'text-primary'
                : row.model === 'Buy'
                  ? 'text-accent'
                  : 'text-status-warning'
            return (
              <div key={row.capability} className="flex items-start gap-3 p-3">
                <div
                  className={`p-1.5 rounded bg-background border border-border ${tone} shrink-0`}
                >
                  <Icon size={16} />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-foreground">
                    {row.capability}
                    <span className={`type-eyebrow ml-2 ${tone}`}>{row.recommendation}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{row.rationale}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  </div>
)

// ─── Step 3: Training Levels + Crypto Champions ───────────────────────────────

const Step3TrainingAndChampions: React.FC = () => (
  <div className="space-y-8 w-full">
    {/* Section 5: Four training levels */}
    <section className="glass-panel p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-primary/10">
          <GraduationCap size={24} className="text-primary" />
        </div>
        <h2 className="type-section-title">Training Approach: Four Levels</h2>
      </div>
      <div className="space-y-4 text-sm text-foreground/80">
        <p>
          Training operates at four levels, each with a different audience, depth, and outcome.
          Together they take an organization from informed sponsors to hands-on practitioners and a
          scaled champion network.
        </p>
        <div className="space-y-2 divide-y divide-border">
          {TRAINING_LEVELS.map((t) => (
            <div key={t.level} className="flex items-start gap-3 p-3">
              <span className="text-sm font-bold text-primary shrink-0 w-6 text-center">
                {t.level}
              </span>
              <div className="flex-1">
                <div className="text-sm font-medium text-foreground">
                  {t.name}{' '}
                  <span className="type-small text-muted-foreground font-normal">
                    ({t.duration})
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  <strong>Audience:</strong> {t.audience}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">{t.content}</p>
                <p className="type-small text-foreground/70 mt-1">
                  <strong>Outcome:</strong> {t.outcome}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Section 6: Crypto Champion Program */}
    <section className="glass-panel p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-secondary/10">
          <Award size={24} className="text-secondary" />
        </div>
        <h2 className="type-section-title">The Crypto Champion Program</h2>
      </div>
      <div className="space-y-4 text-sm text-foreground/80">
        <p>
          Designate one <strong>crypto champion</strong> per platform or application team. Champions
          attend PQC foundations training, join quarterly crypto-agility briefings, and serve as the
          liaison between the PQC program and their platform team. They sign off on &ldquo;crypto
          readiness&rdquo; in design reviews for new systems and shepherd PQC library upgrades
          within their domain &mdash; scaling the program&apos;s reach without requiring every
          developer to become a cryptography specialist.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {CHAMPION_PLATFORMS.map((platform) => (
            <div key={platform} className="p-2 text-center">
              <Award size={14} className="text-secondary mx-auto mb-1" />
              <div className="text-xs font-medium text-foreground">{platform}</div>
            </div>
          ))}
        </div>
        <div className="p-4">
          <p className="text-xs text-foreground/90">
            <strong>Sustaining capability:</strong> after migration, champions become a standing
            network analogous to security champion programs, and the QRPM role evolves into a
            permanent Cryptographic Governance Lead within the CISO&apos;s function.
          </p>
        </div>
      </div>
    </section>
  </div>
)

// ─── Step 4: Resources + CTA ──────────────────────────────────────────────────

const Step4ResourcesAndCta: React.FC<{ onNavigateToWorkshop: () => void }> = ({
  onNavigateToWorkshop,
}) => (
  <div className="space-y-8 w-full">
    <div className="text-center">
      <RoleButton emphasis="primary" onClick={onNavigateToWorkshop} className="gap-2">
        Start Workshop <ArrowRight size={18} />
      </RoleButton>
      <p className="text-xs text-muted-foreground mt-2">
        Size your team from your estate and assign crypto champions across your platforms.
      </p>
    </div>
  </div>
)

// ─── Main Component ───────────────────────────────────────────────────────────

export const Introduction: React.FC<IntroductionProps> = ({ onNavigateToWorkshop }) => {
  const steps = [
    {
      id: 'challenge',
      label: 'Skills & Core Roles',
      content: <Step1ChallengeAndRoles />,
      steps: 'auto' as const,
    },
    {
      id: 'sizing',
      label: 'Team Sizing & Build',
      content: <Step2SizingAndSourcing />,
    },
    {
      id: 'training',
      label: 'Training & Champions',
      content: <Step3TrainingAndChampions />,
    },
    {
      id: 'resources',
      label: 'Resources & Workshop',
      content: <Step4ResourcesAndCta onNavigateToWorkshop={onNavigateToWorkshop} />,
    },
  ]

  return (
    <>
      <LearnStepper steps={steps} />
      <AppliedQuantumCredit section="Skills & Team Structure" pages="160–164" />
    </>
  )
}
