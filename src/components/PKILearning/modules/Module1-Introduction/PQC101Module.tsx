// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useEffect, useRef } from 'react'
import { useModuleStore } from '@/store/useModuleStore'
import { Link } from 'react-router'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { usePersonaStore } from '@/store/usePersonaStore'
import { timelineMilestones } from './content'
import {
  AlertTriangle,
  ArrowRight,
  Shield,
  Users,
  GraduationCap,
  Lightbulb,
  ChevronRight,
  UserCircle,
  Pencil,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ChoosePqcOperation } from './ChoosePqcOperation'
import { useDeepLinkTarget } from '@/components/PKILearning/common/LearnSection'
import { SectionReadControl } from '@/components/PKILearning/common/SectionReadControl'
import { SourcedSectionBody } from '@/components/PKILearning/common/SourcedSection'
import { BUILDING_BLOCKS_SECTION } from './data/buildingBlocksSection'
import { FIRST_ACTIONS_SECTION, WHY_NOW_SECTION } from './data/sourcedSections'
import { LESSON_TEXT } from './data/lessonText'

const MODULE_ID = 'pqc-101'

const Step1WhyPQC: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="glass-panel p-6 border-l-4 border-l-destructive">
        <div className="flex items-start gap-3">
          <AlertTriangle className="text-destructive shrink-0 mt-1" size={24} />
          <div>
            <h3 className="text-lg font-bold text-foreground mb-2">The Quantum Threat</h3>
            <p className="text-muted-foreground leading-relaxed">{LESSON_TEXT.threat.intro}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-panel p-5">
          <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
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
          <div className="glass-panel p-5 border-l-4 border-l-secondary">
            <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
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
              Bulk data is encrypted with a symmetric cipher such as AES, while RSA or ECDH
              establishes the session key, so breaking the recorded key exchange would expose the
              data. For sensitive data with long lifespans, such as health records or state secrets,
              migration must start well before any such computer could exist.
            </p>
          </div>

          <div className="glass-panel p-5">
            <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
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
              signature later requires evidence that it existed before its algorithm became
              forgeable, such as trusted timestamps renewed over time (RFC 3161, RFC 4998). What
              that evidence proves depends on what was preserved and on the relying party&apos;s
              policy, so old signatures do not all become forgeable or repudiable automatically.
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
        'HQC (NIST Round 4 selection, IR 8545); Classic McEliece (Round 4 finalist, not selected by NIST)',
      strengths: 'Decades of cryptanalysis, very conservative',
      color: 'border-l-accent',
    },
  ]

  return (
    <div className="space-y-6">
      <p className="text-muted-foreground leading-relaxed">{LESSON_TEXT.algorithms.intro}</p>

      <div className="glass-panel p-5">
        <h4 className="font-semibold text-foreground mb-4">The Transition at a Glance</h4>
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
                  <InlineTooltip term="Digital Signature">Digital Signatures</InlineTooltip>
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

      <h4 className="font-semibold text-foreground">Three Families of PQC</h4>
      <div className="space-y-3">
        {families.map((f) => (
          <div key={f.name} className={`glass-panel p-4 border-l-4 ${f.color}`}>
            <h5 className="font-semibold text-foreground mb-1">{f.name}</h5>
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

      <div className="glass-panel p-5 space-y-3 text-sm text-muted-foreground">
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
    <div className="glass-panel p-4 border-l-4 border-l-status-warning">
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
    <div className="glass-panel p-4 space-y-2 text-sm text-muted-foreground">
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
                <div className="glass-panel p-4 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-bold text-foreground">{m.year}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                      {m.phase}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{m.event}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="glass-panel p-5 space-y-3">
        <h4 className="font-semibold text-foreground">Outside the United States</h4>
        <p className="text-sm text-muted-foreground">{LESSON_TEXT.timeline.outsideUsIntro}</p>
        <ul className="space-y-2 text-sm text-muted-foreground">
          {LESSON_TEXT.timeline.outsideUs.map((entry) => (
            <li key={entry.who}>
              <strong className="text-foreground">{entry.who}:</strong> {entry.text}
            </li>
          ))}
        </ul>
      </div>

      <div className="glass-panel p-4 border-l-4 border-l-status-warning">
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
  const sectors = [
    {
      name: 'Finance & Banking',
      urgency: 'Critical',
      reason:
        'Payment systems, inter-bank transfers, and channels protecting customer data rely on RSA or elliptic-curve cryptography for key establishment and digital signatures.',
      color: 'text-destructive',
    },
    {
      name: 'Government & Defense',
      urgency: 'Critical',
      reason:
        'Classified data has decades-long sensitivity. HNDL attacks are an active concern today.',
      color: 'text-destructive',
    },
    {
      name: 'Healthcare',
      urgency: 'High',
      reason:
        'Some health data stays sensitive for decades; this lesson assumes a long-lived sensitivity as an illustration, not a retention rule. HIPAA sets no medical-record retention period (state law generally does) and its encryption specification names no algorithm, so use your own risk assessment and the retention rules that apply to you.',
      color: 'text-status-warning',
    },
    {
      name: 'Telecommunications',
      urgency: 'High',
      reason: '5G infrastructure uses ECC for subscriber identity protection (SUCI).',
      color: 'text-status-warning',
    },
    {
      name: 'Blockchain & Crypto',
      urgency: 'High',
      reason:
        'Both Bitcoin and Ethereum use ECDSA on the secp256k1 curve, whose signing keys a sufficiently large, fault-tolerant quantum computer could recover if one is built.',
      color: 'text-status-warning',
    },
    {
      name: 'IoT & Automotive',
      urgency: 'Medium',
      reason: 'Long device lifecycles mean firmware signing must be PQC-ready now.',
      color: 'text-secondary',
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
          <div key={s.name} className="glass-panel p-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold text-foreground">{s.name}</h4>
              <span className={`text-xs font-bold ${s.color}`}>{s.urgency}</span>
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

const PERSONA_LABELS: Record<string, string> = {
  executive: 'Executive / Business Leader',
  grc: 'GRC / Risk & Compliance',
  developer: 'Developer / Engineer',
  architect: 'Security Architect',
  researcher: 'Researcher / Academic',
  ops: 'IT Ops / DevOps',
  curious: 'Curious / General Reader',
  'cert-engineer': 'Certification / Validation Engineer',
}
const LEVEL_LABELS: Record<string, string> = {
  new: 'New to PQC',
  basics: 'Know the Basics',
  expert: 'Expert',
}
const REGION_LABELS: Record<string, string> = {
  americas: 'Americas',
  eu: 'Europe',
  apac: 'Asia-Pacific',
  global: 'Global',
}

const Step5NextSteps: React.FC = () => {
  const { selectedPersona, experienceLevel, selectedRegion, selectedIndustries } = usePersonaStore()
  const hasProfile = !!(selectedPersona || experienceLevel)

  const paths = [
    {
      role: 'Security Engineer',
      icon: Shield,
      description: 'Hands-on algorithm testing and OpenSSL operations',
      links: [
        { label: 'PQC algorithms lesson', path: '/learn/pqc-algorithms' },
        { label: 'Crypto Playground', path: '/playground' },
        { label: 'OpenSSL Studio', path: '/openssl' },
      ],
    },
    {
      role: 'Risk / Compliance Officer',
      icon: AlertTriangle,
      description: 'Compliance tracking, threat analysis, and migration planning',
      links: [
        { label: 'Compliance Tracker', path: '/compliance' },
        { label: 'Migration program lesson', path: '/learn/migration-program' },
        { label: 'Migration Guide', path: '/migrate' },
      ],
    },
    {
      role: 'Student / Learner',
      icon: GraduationCap,
      description: 'Deep-dive courses on PKI, TLS, 5G, digital identity',
      links: [
        { label: 'Quantum threats lesson', path: '/learn/quantum-threats' },
        { label: 'PQC algorithms lesson', path: '/learn/pqc-algorithms' },
        { label: 'TLS 1.3 Basics', path: '/learn/tls-basics' },
      ],
    },
    {
      role: 'Manager / Executive',
      icon: Users,
      description: 'High-level overview, timelines, and industry impacts',
      links: [
        { label: 'Migration Timeline', path: '/timeline' },
        { label: 'Threat Dashboard', path: '/threats' },
        { label: 'Industry Leaders', path: '/leaders' },
      ],
    },
  ]

  return (
    <div className="space-y-6">
      {/* Persona profile card */}
      {hasProfile ? (
        <div className="glass-panel p-5 border border-primary/20 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <UserCircle size={18} className="text-primary" />
              <span className="font-semibold text-foreground text-sm">Your Profile</span>
            </div>
            <Link
              to="/?picker=open"
              className="flex items-center gap-1.5 text-xs text-primary hover:underline"
            >
              <Pencil size={12} />
              Update profile
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {selectedPersona && (
              <div className="flex flex-col gap-0.5">
                <span className="text-muted-foreground">Role</span>
                <span className="text-foreground font-medium">
                  {PERSONA_LABELS[selectedPersona]}
                </span>
              </div>
            )}
            {experienceLevel && (
              <div className="flex flex-col gap-0.5">
                <span className="text-muted-foreground">Level</span>
                <span className="text-foreground font-medium">{LEVEL_LABELS[experienceLevel]}</span>
              </div>
            )}
            {selectedRegion && selectedRegion !== 'global' && (
              <div className="flex flex-col gap-0.5">
                <span className="text-muted-foreground">Region</span>
                <span className="text-foreground font-medium">{REGION_LABELS[selectedRegion]}</span>
              </div>
            )}
            {selectedIndustries[0] && (
              <div className="flex flex-col gap-0.5">
                <span className="text-muted-foreground">Industry</span>
                <span className="text-foreground font-medium">{selectedIndustries[0]}</span>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="glass-panel p-4 border border-border flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <UserCircle size={16} className="text-muted-foreground" />
            <span>No profile set — personalise your learning journey</span>
          </div>
          <Link
            to="/?picker=open"
            className="flex items-center gap-1.5 text-xs text-primary hover:underline shrink-0"
          >
            <Pencil size={12} />
            Set profile
          </Link>
        </div>
      )}

      <p className="text-muted-foreground leading-relaxed">{LESSON_TEXT.nextSteps.intro}</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {paths.map((p) => (
          <div key={p.role} className="glass-panel p-5 hover:border-primary/30 transition-colors">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 rounded-full bg-primary/10">
                <p.icon className="text-primary" size={20} />
              </div>
              <h4 className="font-semibold text-foreground">{p.role}</h4>
            </div>
            <p className="text-sm text-muted-foreground mb-4">{p.description}</p>
            <div className="space-y-2">
              {p.links.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="flex items-center gap-2 text-sm text-primary hover:underline"
                >
                  <ArrowRight size={14} />
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Deep Dive Topics */}
      <div className="glass-panel p-5">
        <h4 className="font-semibold text-foreground mb-3">Deep Dive Topics</h4>
        <div className="space-y-2">
          <Link
            to="/learn/quantum-threats"
            className="flex items-center gap-2 text-sm text-primary hover:underline"
          >
            <ArrowRight size={14} />
            Deep dive into quantum attack mechanics
          </Link>
          <Link
            to="/learn/hybrid-crypto"
            className="flex items-center gap-2 text-sm text-primary hover:underline"
          >
            <ArrowRight size={14} />
            Learn hybrid/composite cryptography
          </Link>
          <Link
            to="/learn/crypto-agility"
            className="flex items-center gap-2 text-sm text-primary hover:underline"
          >
            <ArrowRight size={14} />
            Master crypto-agile architecture
          </Link>
          <Link
            to="/learn/ai-crypto-attacks"
            className="flex items-center gap-2 text-sm text-primary hover:underline"
          >
            <ArrowRight size={14} />
            Follow what AI models can and cannot do against cryptography
          </Link>
        </div>
      </div>

      <div className="glass-panel p-5 border-l-4 border-l-status-success text-center">
        <p className="text-status-success font-semibold mb-1">You have completed PQC 101</p>
        <p className="text-sm text-muted-foreground">{LESSON_TEXT.nextSteps.done}</p>
      </div>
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
  'next-steps',
] as const

export const PQC101Module: React.FC = () => {
  const { markLearnSectionRead, updateModuleProgress } = useModuleStore()
  const progress = useModuleStore((state) => state.modules[MODULE_ID])
  // A `?section=` / `#section` link opens the step that holds that section.
  const deepLinkSection = useDeepLinkTarget()
  const [currentStep, setCurrentStep] = useState(() =>
    Math.max(0, (STEP_SECTIONS as readonly string[]).indexOf(deepLinkSection))
  )
  useEffect(() => {
    if (!(STEP_SECTIONS as readonly string[]).includes(deepLinkSection)) return
    const raf = requestAnimationFrame(() => {
      document
        .querySelector(`[data-section-id="${deepLinkSection}"]`)
        ?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
    })
    return () => cancelAnimationFrame(raf)
  }, [deepLinkSection])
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
    {
      id: 'next-steps',
      section: STEP_SECTIONS[7],
      title: 'Your Next Steps',
      component: <Step5NextSteps />,
    },
  ]

  return (
    <div className="w-full">
      <section id="introduction" data-reader-kind="prerequisites">
        <h2 className="text-3xl font-bold text-gradient mb-2">
          PQC 101 — The Quantum Threat & What To Do About It
        </h2>
        <p className="text-muted-foreground mb-8">
          A beginner-friendly introduction to post-quantum cryptography: the threat, the new
          standards, the dates and where to start.
        </p>
      </section>

      {/* Progress Steps */}
      <div className="mb-8">
        <div className="max-md:overflow-x-auto max-md:no-scrollbar">
          <div className="flex max-md:w-max max-md:min-w-full max-md:gap-x-6 md:justify-between relative">
            <div className="absolute top-1/2 left-0 w-full h-0.5 bg-border -z-10" />
            {steps.map((step, idx) => {
              const read =
                Boolean(progress?.learnSectionChecks?.[step.section]) ||
                Boolean(progress?.completedSteps.includes(step.id))
              return (
                <Button
                  variant="ghost"
                  key={step.id}
                  onClick={() => setCurrentStep(idx)}
                  aria-current={idx === currentStep ? 'step' : undefined}
                  aria-label={read ? `${step.title} (read)` : step.title}
                  className={`flex flex-col items-center gap-2 group max-md:shrink-0 min-h-touch md:min-h-0 ${
                    idx === currentStep ? 'text-primary' : 'text-muted-foreground'
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors bg-background text-sm
                      ${
                        idx === currentStep
                          ? 'border-primary text-primary'
                          : read
                            ? 'border-status-success text-status-success'
                            : 'border-border text-muted-foreground'
                      }
                    `}
                  >
                    {read ? '✓' : idx + 1}
                  </div>
                  <span className="text-[10px] md:text-xs font-medium max-w-[80px] text-center leading-tight">
                    {step.title}
                  </span>
                </Button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div
        className="glass-panel p-6 md:p-8 min-h-[400px]"
        // eslint-disable-next-line security/detect-object-injection
        data-section-id={steps[currentStep].section}
      >
        {/* eslint-disable-next-line security/detect-object-injection */}
        <h2 className="text-2xl font-bold text-foreground mb-6">{steps[currentStep].title}</h2>
        {/* eslint-disable-next-line security/detect-object-injection */}
        {steps[currentStep].component}
        <SectionReadControl moduleId={MODULE_ID} sectionId={steps[currentStep].section} />
      </div>

      {/* Navigation */}
      <div className="flex justify-between mt-6">
        <Button
          variant="ghost"
          onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
          disabled={currentStep === 0}
          data-workshop-target="learn-stepper-prev"
          className="px-6 py-2 min-h-touch md:min-h-0 rounded-lg border border-border hover:bg-muted/10 disabled:opacity-50 transition-colors text-foreground"
        >
          ← Previous
        </Button>

        {currentStep === steps.length - 1 ? (
          // The last step ends in its own "Mark section as read" tick, in the panel above.
          <span />
        ) : (
          <Button
            variant="gradient"
            onClick={() => {
              const step = steps[currentStep]

              markLearnSectionRead(MODULE_ID, step.section)
              setCurrentStep(currentStep + 1)
            }}
            data-workshop-target="learn-stepper-next"
            className="px-6 py-2 min-h-touch md:min-h-0 font-bold rounded-lg transition-colors"
          >
            Next →
          </Button>
        )}
      </div>

      <ReadingCompleteButton />
    </div>
  )
}
