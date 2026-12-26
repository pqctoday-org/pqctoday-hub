// SPDX-License-Identifier: AGPL-3.0-only
import React, { useEffect, useRef } from 'react'
import { useModuleStore } from '@/store/useModuleStore'
import { Link } from 'react-router'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { Chip, TagChip } from '@/components/grammar'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { timelineMilestones } from './content'
import { AlertTriangle, Shield, Lightbulb, ChevronRight } from 'lucide-react'
import { ChoosePqcOperation } from './ChoosePqcOperation'
import { SectionReadControl } from '@/components/PKILearning/common/SectionReadControl'
import { SourcedSectionBody } from '@/components/PKILearning/common/SourcedSection'
import { BUILDING_BLOCKS_SECTION } from './data/buildingBlocksSection'
import { FIRST_ACTIONS_SECTION, WHY_NOW_SECTION } from './data/sourcedSections'
import { LESSON_TEXT } from './data/lessonText'

const MODULE_ID = 'pqc-101'

const Step1WhyPQC: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="glass-panel-row p-6 border-l-4 border-l-destructive">
        <div className="flex items-start gap-3">
          <AlertTriangle className="text-destructive shrink-0 mt-1" size={24} />
          <div>
            <h3 className="type-block-title mb-2">The Quantum Threat</h3>
            <p className="text-muted-foreground leading-relaxed">{LESSON_TEXT.threat.intro}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-panel-row p-5">
          <h4 className="type-block-title mb-2 flex items-center gap-2">
            <Shield className="text-primary" size={18} />
            What&apos;s at risk?
          </h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {LESSON_TEXT.threat.riskBullets.map((bullet) => (
              <li key={bullet.bold} className="flex items-start gap-2">
                <ChevronRight size={14} className="shrink-0 mt-1 text-primary" />
                <span>
                  <strong>{bullet.bold}</strong> {bullet.rest}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-4">
          <div className="glass-panel-row p-5 border-l-4 border-l-secondary">
            <h4 className="type-block-title mb-2 flex items-center gap-2">
              <Lightbulb className="text-secondary" size={18} />
              Key concept: HNDL
            </h4>
            <p className="text-sm text-muted-foreground leading-relaxed mb-3">
              <strong>
                &ldquo;
                <InlineTooltip term="Harvest Now, Decrypt Later">
                  Harvest Now, Decrypt Later
                </InlineTooltip>
                &rdquo;
              </strong>{' '}
              (HNDL) is an attack strategy where adversaries collect encrypted traffic today and
              store it in case a sufficiently large, fault-tolerant quantum computer can later break
              the key exchange.
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Bulk data is encrypted with a symmetric cipher such as AES, which is far more
              resistant to quantum attacks than public-key algorithms, though some agencies require
              256-bit keys for extra margin against Grover&apos;s algorithm. However, public-key
              algorithms like RSA or ECDH establish the shared session key, so breaking that
              recorded key exchange would reveal the key and expose the encrypted data. For
              sensitive data with long lifespans, such as health records or state secrets, migration
              must start well before any such computer could exist.
            </p>
          </div>

          <div className="glass-panel-row p-5">
            <h4 className="type-block-title mb-2 flex items-center gap-2">
              <Lightbulb className="text-secondary" size={18} />
              Key concept: signatures and the quantum threat (HNFL)
            </h4>
            <p className="text-sm text-muted-foreground leading-relaxed mb-3">
              <strong>
                &ldquo;
                <InlineTooltip term="Harvest Now, Forge Later">
                  Harvest Now, Forge Later
                </InlineTooltip>
                &rdquo;
              </strong>{' '}
              (HNFL) is a name for the signature side of the quantum threat. It differs from HNDL:
              HNDL only works if the attacker already holds your ciphertext, but a signature attack
              needs nothing captured. Public keys are public, so if a sufficiently large,
              fault-tolerant quantum computer can derive a private key from its public key, the
              attacker can sign <strong>new</strong> firmware images, certificates, or documents as
              that signer, with or without ever holding anything the signer produced.
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed mb-3">
              Two questions are separate. <strong>Future impersonation:</strong> any signing key
              still trusted when such a computer exists can be used to forge new artifacts, so
              long-lived keys — PKI hierarchies, firmware signing keys, code-signing certificates —
              must move to PQC signing algorithms (
              <InlineTooltip term="ML-DSA">ML-DSA</InlineTooltip>,{' '}
              <InlineTooltip term="SLH-DSA">SLH-DSA</InlineTooltip>) before then.{' '}
              <strong>Verification lifetime of old signatures:</strong> trusting an archived
              signature later requires proof that it existed before its algorithm became forgeable.
              Organizations can provide this proof with trusted timestamps that are renewed over
              time (RFC 3161, RFC 4998). What that evidence shows depends on what was preserved and
              on the verifier&apos;s policy, so not all old signatures automatically become
              forgeable or easy to deny.
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed mb-3">
              HNDL targets <em>confidentiality</em>; signature attacks target{' '}
              <em>authenticity and integrity</em>.
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {LESSON_TEXT.threat.nsaNote}
            </p>
          </div>
        </div>
      </div>

      <p className="text-sm text-muted-foreground text-right mt-4">
        Use the <strong>Next →</strong> button below to continue.
      </p>
    </div>
  )
}

const Step2WhatsChanging: React.FC = () => {
  const families = [
    {
      name: 'Lattice-Based',
      description: 'Based on the hardness of problems involving mathematical lattices.',
      algorithms: 'ML-KEM (Kyber), ML-DSA (Dilithium), FN-DSA (FALCON)',
      strengths: 'Fast, compact sizes among PQC families, well-studied',
      color: 'border-l-primary',
    },
    {
      name: 'Hash-Based',
      description: 'Security relies only on the properties of hash functions. Very conservative.',
      algorithms: 'SLH-DSA (SPHINCS+), LMS/HSS',
      strengths: 'Simplest security assumptions, minimal attack surface',
      color: 'border-l-secondary',
    },
    {
      name: 'Code-Based',
      description:
        'Based on the hardness of decoding error-correcting codes. Among the oldest PQC proposals.',
      algorithms:
        'HQC (NIST Round 4 selection, IR 8545); Classic McEliece (Round 4 candidate, not selected by NIST)',
      strengths: 'Decades of cryptanalysis, very conservative',
      color: 'border-l-accent',
    },
  ]

  return (
    <div className="space-y-6">
      <p className="text-muted-foreground leading-relaxed">{LESSON_TEXT.algorithms.intro}</p>

      <div className="glass-panel-row p-5">
        <h4 className="type-block-title mb-4">The Transition at a Glance</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="py-2 pr-4 text-muted-foreground font-medium">Use Case</th>
                <th className="py-2 pr-4 text-destructive font-medium">Classical (Vulnerable)</th>
                <th className="py-2 text-accent font-medium">PQC Replacement</th>
              </tr>
            </thead>
            <tbody className="text-muted-foreground">
              <tr className="border-b border-border/50">
                <td className="py-2.5 pr-4 font-medium text-foreground">Key Establishment</td>
                <td className="py-2.5 pr-4">RSA, ECDH, DH</td>
                <td className="py-2.5 text-accent">
                  <InlineTooltip term="ML-KEM">ML-KEM</InlineTooltip> (
                  <InlineTooltip term="FIPS 203">FIPS 203</InlineTooltip>)
                </td>
              </tr>
              <tr className="border-b border-border/50">
                <td className="py-2.5 pr-4 font-medium text-foreground">
                  <InlineTooltip term="Digital Signatures">Digital Signatures</InlineTooltip>
                </td>
                <td className="py-2.5 pr-4">
                  RSA, <InlineTooltip term="ECDSA">ECDSA</InlineTooltip>,{' '}
                  <InlineTooltip term="EdDSA">EdDSA</InlineTooltip>
                </td>
                <td className="py-2.5 text-accent">
                  ML-DSA (<InlineTooltip term="FIPS 204">FIPS 204</InlineTooltip>)
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium text-foreground">Conservative Signatures</td>
                <td className="py-2.5 pr-4">RSA, ECDSA</td>
                <td className="py-2.5 text-accent">
                  SLH-DSA (<InlineTooltip term="FIPS 205">FIPS 205</InlineTooltip>)
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <ChoosePqcOperation />

      <h4 className="type-block-title">Three Families of PQC</h4>
      <div className="space-y-3">
        {families.map((f) => (
          <div key={f.name} className={`glass-panel-row p-4 border-l-4 ${f.color}`}>
            <h5 className="type-block-title mb-1">{f.name}</h5>
            <p className="text-sm text-muted-foreground mb-2">{f.description}</p>
            <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
              <span>
                <strong>Algorithms:</strong> {f.algorithms}
              </span>
              <span>
                <strong>Strengths:</strong> {f.strengths}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="glass-panel-row p-5 space-y-3 text-sm text-muted-foreground">
        <p>{LESSON_TEXT.algorithms.statusNote}</p>
        <p>
          {LESSON_TEXT.algorithms.hybridNote}{' '}
          <Link to="/learn/hybrid-crypto" className="text-primary hover:underline">
            Open the Hybrid cryptography lesson
          </Link>
        </p>
        <p>
          {LESSON_TEXT.algorithms.deeperNote}{' '}
          <Link to="/learn/pqc-algorithms" className="text-primary hover:underline">
            Open the PQC algorithms lesson
          </Link>
        </p>
      </div>

      <p className="text-sm text-muted-foreground text-right mt-4">
        Use the <strong>Next →</strong> button below to continue.
      </p>
    </div>
  )
}

const StepWhyNow: React.FC = () => (
  <div className="space-y-6">
    <SourcedSectionBody section={WHY_NOW_SECTION} />
    <div className="glass-panel-row p-4 border-l-4 border-l-status-warning">
      <p className="text-sm text-muted-foreground">
        {LESSON_TEXT.whyNow.readingNote}{' '}
        <Link to="/learn/ai-crypto-attacks" className="text-primary hover:underline">
          Open the AI as an attacker of cryptography lesson
        </Link>
      </p>
    </div>
  </div>
)

const StepFirstActions: React.FC = () => (
  <div className="space-y-6">
    <SourcedSectionBody section={FIRST_ACTIONS_SECTION} />
    <div className="glass-panel-row p-4 space-y-2 text-sm text-muted-foreground">
      <p>{LESSON_TEXT.firstActions.closing}</p>
      <p className="flex flex-wrap gap-x-4 gap-y-1">
        <Link to="/learn/migration-program" className="text-primary hover:underline">
          Open the Migration program lesson
        </Link>
        <Link to="/learn/cbom" className="text-primary hover:underline">
          Open the CBOM lesson
        </Link>
      </p>
    </div>
  </div>
)

const Step3Timeline: React.FC = () => {
  // Rendered from the module's own content.ts rather than a second hardcoded
  // copy — the years there derive from `regulatoryTimelines`, so a deadline
  // change updates this view too. (Until 2026-08-21 this component kept its own
  // duplicate list, which had silently fallen three milestones behind.)
  const milestones = timelineMilestones
  const thisYear = new Date().getFullYear()

  return (
    <div className="space-y-6">
      <p className="text-muted-foreground leading-relaxed">{LESSON_TEXT.timeline.intro}</p>

      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />

        <div className="space-y-4">
          {milestones.map((m) => {
            // Past/future by the milestone's own year, not its position — the
            // list grows, and an index cutoff silently mislabels new entries.
            const done = parseInt(m.year, 10) <= thisYear
            return (
              <div key={`${m.year}-${m.event}`} className="flex gap-4 items-start relative">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 bg-background z-10 shrink-0 ${
                    done
                      ? 'border-status-success text-status-success'
                      : 'border-status-warning text-status-warning'
                  }`}
                >
                  {done ? '✓' : '!'}
                </div>
                <div className="glass-panel-row p-4 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-bold text-foreground">{m.year}</span>
                    <TagChip>{m.phase}</TagChip>
                  </div>
                  <p className="text-sm text-muted-foreground">{m.event}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="glass-panel-row p-5 space-y-3">
        <h4 className="type-block-title">Outside the United States</h4>
        <p className="text-sm text-muted-foreground">{LESSON_TEXT.timeline.outsideUsIntro}</p>
        <ul className="space-y-2 text-sm text-muted-foreground">
          {LESSON_TEXT.timeline.outsideUs.map((entry) => (
            <li key={entry.who}>
              <strong className="text-foreground">{entry.who}:</strong> {entry.text}
            </li>
          ))}
        </ul>
      </div>

      <div className="glass-panel-row p-4 border-l-4 border-l-status-warning">
        <p className="text-sm text-muted-foreground">
          <strong className="text-status-warning">Key takeaway:</strong>{' '}
          {LESSON_TEXT.timeline.takeaway}
        </p>
      </div>

      <Link
        to="/timeline"
        className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
      >
        Explore the full interactive timeline →
      </Link>

      <p className="text-sm text-muted-foreground text-right mt-4">
        Use the <strong>Next →</strong> button below to continue.
      </p>
    </div>
  )
}

const Step4WhoNeedsToAct: React.FC = () => {
  const sectors: Array<{
    name: string
    urgency: 'Critical' | 'High' | 'Medium'
    reason: string
  }> = [
    {
      name: 'Finance & Banking',
      urgency: 'Critical',
      reason:
        'Payment systems, inter-bank transfers, and channels protecting customer data rely on RSA or elliptic-curve cryptography for key establishment and digital signatures.',
    },
    {
      name: 'Government & Defense',
      urgency: 'Critical',
      reason:
        'Classified data has decades-long sensitivity. HNDL attacks are an active concern today.',
    },
    {
      name: 'Healthcare',
      urgency: 'High',
      reason:
        'Some health data stays sensitive for decades; this lesson assumes a long-lived sensitivity as an illustration, not a retention rule. HIPAA sets no medical-record retention period (state law generally does) and its encryption specification names no algorithm, so use your own risk assessment and the retention rules that apply to you.',
    },
    {
      name: 'Telecommunications',
      urgency: 'High',
      reason: '5G infrastructure uses ECC for subscriber identity protection (SUCI).',
    },
    {
      name: 'Blockchain & Crypto',
      urgency: 'High',
      reason:
        'Both Bitcoin and Ethereum use elliptic-curve digital signatures (ECDSA on the secp256k1 curve). A sufficiently large, fault-tolerant quantum computer could recover private signing keys from public keys to forge signatures and steal funds.',
    },
    {
      name: 'IoT & Automotive',
      urgency: 'Medium',
      reason:
        'Devices that stay in use for many years may not be able to update their signature verification code after deployment. NIST advises designing such devices to require quantum-resistant firmware signatures early.',
    },
  ]

  return (
    <div className="space-y-6">
      <p className="text-muted-foreground leading-relaxed">
        Every industry that uses public-key cryptography is affected. The urgency depends on data
        sensitivity and system lifecycle; the labels below are this lesson&apos;s illustrative
        ranking, not a regulatory classification:
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {sectors.map((s) => (
          <div key={s.name} className="glass-panel-row p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <h4 className="type-block-title">{s.name}</h4>
              <Chip family="severity" word={s.urgency} />
            </div>
            <p className="text-sm text-muted-foreground">{s.reason}</p>
          </div>
        ))}
      </div>

      <Link
        to="/threats"
        className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
      >
        View the full Quantum Threat Dashboard →
      </Link>

      <p className="text-sm text-muted-foreground text-right mt-4">
        Use the <strong>Next →</strong> button below to continue.
      </p>
    </div>
  )
}

/** Learn sections in step order; must match the manifest's `learnSections[].id`. */
const STEP_SECTIONS = [
  'quantum-threat',
  'building-blocks',
  'algorithms',
  'why-now',
  'timeline',
  'readiness',
  'first-actions',
] as const

export const PQC101Module: React.FC = () => {
  const { updateModuleProgress } = useModuleStore()
  const startTimeRef = useRef(0)

  // Mark module in-progress as soon as the user opens it
  useEffect(() => {
    startTimeRef.current = Date.now()
    updateModuleProgress(MODULE_ID, {
      status: 'in-progress',
      lastVisited: Date.now(),
    })

    return () => {
      const elapsed = (Date.now() - startTimeRef.current) / 60000
      if (elapsed > 0) {
        const current = useModuleStore.getState().modules[MODULE_ID]
        updateModuleProgress(MODULE_ID, {
          timeSpent: (current?.timeSpent || 0) + elapsed,
        })
      }
    }
  }, [updateModuleProgress])

  const steps = [
    {
      id: 'why-pqc',
      section: STEP_SECTIONS[0],
      title: 'Why PQC?',
      component: <Step1WhyPQC />,
    },
    {
      id: 'building-blocks',
      section: STEP_SECTIONS[1],
      title: 'The Building Blocks',
      component: <SourcedSectionBody section={BUILDING_BLOCKS_SECTION} />,
    },
    {
      id: 'whats-changing',
      section: STEP_SECTIONS[2],
      title: "What's Changing",
      component: <Step2WhatsChanging />,
    },
    {
      id: 'why-now',
      section: STEP_SECTIONS[3],
      title: 'Why Now',
      component: <StepWhyNow />,
    },
    {
      id: 'the-timeline',
      section: STEP_SECTIONS[4],
      title: 'The Timeline',
      component: <Step3Timeline />,
    },
    {
      id: 'who-acts',
      section: STEP_SECTIONS[5],
      title: 'Who Needs to Act',
      component: <Step4WhoNeedsToAct />,
    },
    {
      id: 'first-actions',
      section: STEP_SECTIONS[6],
      title: 'Where to Start',
      component: <StepFirstActions />,
    },
  ]

  return (
    <div className="w-full space-y-6">
      <section id="introduction" data-reader-kind="prerequisites">
        <h2 className="type-section-title mb-2">
          PQC 101 — The Quantum Threat & What To Do About It
        </h2>
        <p className="text-muted-foreground mb-4">
          A beginner-friendly introduction to post-quantum cryptography: the threat, the new
          standards, the dates and where to start.
        </p>
      </section>

      <div className="space-y-6">
        {steps.map((step) => (
          <section
            key={step.id}
            data-section-id={step.section}
            data-section-read="own"
            className="border-b border-border pb-6 scroll-mt-24"
          >
            <h2 className="type-section-title mb-6">{step.title}</h2>
            <div className="space-y-4">
              {step.component}
              <SectionReadControl moduleId={MODULE_ID} sectionId={step.section} />
            </div>
          </section>
        ))}
      </div>

      <ReadingCompleteButton />
    </div>
  )
}
