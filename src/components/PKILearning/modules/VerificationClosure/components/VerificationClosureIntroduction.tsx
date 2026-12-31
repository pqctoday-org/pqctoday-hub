// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import type { FC } from 'react'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { Trash2, Activity, ClipboardCheck, Archive } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { VerificationVisibilityLadder } from './VerificationVisibilityLadder'

interface Props {
  onNavigateToWorkshop?: (step?: number) => void
}

/** ● = grounded in a primary standard · ◆ = practitioner / framework view */
const Badge: FC<{ kind: 'std' | 'view' }> = ({ kind }) => (
  <span
    className={`mr-1 inline-block rounded px-1.5 py-0.5 align-middle type-small font-semibold ${
      kind === 'std'
        ? 'bg-status-success/15 text-status-success'
        : 'bg-status-info/15 text-status-info'
    }`}
  >
    {kind === 'std' ? '● standard' : '◆ practitioner'}
  </span>
)

const Section: FC<{
  id: string
  icon: typeof Trash2
  title: string
  children: React.ReactNode
}> = ({ id, icon: Icon, title, children }) => (
  <section id={id} className="glass-panel scroll-mt-24 p-5">
    <div className="mb-3 flex items-center gap-2">
      <Icon size={18} className="text-primary" />
      <h2 className="type-section-title">{title}</h2>
    </div>
    <div className="space-y-3 text-sm leading-relaxed text-foreground/90">{children}</div>
    <SectionQuestions section={id} />
  </section>
)

const SECTIONS = [
  { id: 'decommission', label: 'Decommission' },
  { id: 'verify-evidence', label: 'Prove it' },
  { id: 'verify-coverage', label: 'Coverage' },
  { id: 'closure-handover', label: 'Closure' },
]

export const VerificationClosureIntroduction: FC<Props> = ({ onNavigateToWorkshop }) => {
  useSectionAnchors()
  return (
    <div className="space-y-5">
      <div className="glass-panel flex flex-wrap gap-2 p-4">
        <span className="mr-1 self-center text-xs text-muted-foreground">In this module:</span>
        {SECTIONS.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="inline-flex max-md:min-h-touch items-center rounded border border-border px-2 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
          >
            {s.label}
          </a>
        ))}
      </div>

      <Section id="decommission" icon={Trash2} title="Retire classical crypto safely">
        <p>
          <Badge kind="std" />
          The migration isn&apos;t done when PQC is added — it&apos;s done when nothing can still
          rely on quantum-vulnerable cryptography <em>alone</em>. A documented hybrid, which
          combines a classical and a post-quantum algorithm, does not rely on classical cryptography
          alone, but check that the rules you follow accept it: CNSA 2.0, for example, does not
          include hybrids in its mandatory algorithms. The defensible schedule is the deprecation
          timeline: <strong>NIST IR 8547</strong> (final, October 2026) deprecates
          quantum-vulnerable public-key cryptography (RSA, ECC, finite-field DH) at 112-bit security
          and up after <strong>2030</strong> and disallows it under NIST standards after{' '}
          <strong>2035</strong>; <strong>NCSC-UK</strong> sets phased targets — 2028 (discovery +
          plan), 2031 (highest-priority migration), 2035 (complete). On 3 December 2026 NIST said it
          will soon release a revised, more aggressive deprecation timeline.{' '}
          <strong>NIST SP 800-131A</strong> (Rev. 3 is a draft) covers other algorithm and
          key-length transitions. Keep regulatory scopes distinct when setting retirement dates:{' '}
          <strong>CNSA 2.0</strong>, as clarified in NSA&apos;s FAQ v2.2, applies to U.S. National
          Security Systems (acquisitions 1 Jan 2027, equipment that cannot support CNSA 2.0 phased
          out by 31 Dec 2030 unless an exception is granted, CNSA 2.0 mandated 31 Dec 2031);{' '}
          <strong>Executive Order 14412 and OMB Memorandum M-26-15</strong> bind U.S. federal
          civilian high value assets (HVAs) and high-impact systems (key establishment 2030,
          signatures 2031); the memo’s 2030 and 2031 phases also cover systems with highly sensitive
          data and systems an agency finds particularly vulnerable, and the order directs a proposed
          Federal Acquisition Regulation (FAR) rule for contractors;{' '}
          <strong>EU PQC Roadmap v1.1</strong> coordinates Member State timelines alongside{' '}
          <strong>DORA/NIS2</strong> cyber risk-management duties.
        </p>
        <p>
          The discipline is four steps: <strong>deprecate → remove → verify removed → log</strong>.
          The step teams skip is the third — confirm by observation that the old key material is
          gone, not just that a new key exists. Before removing a key or the trust in it, re-sign or
          re-encrypt what still depends on it, or re-wrap its data keys under a new key, or keep the
          old key under a recorded exception only to verify or decrypt existing data (NIST calls
          this &ldquo;legacy use&rdquo;).
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onNavigateToWorkshop?.(0)}
          className="border-primary text-primary hover:bg-primary/10"
        >
          Walk the Decommission Checklist →
        </Button>
      </Section>

      <Section id="verify-evidence" icon={Activity} title="Prove it from observed behavior">
        <p>
          <Badge kind="view" />A system is &ldquo;migrated&rdquo; when its <em>behavior</em> shows
          it — for example, the handshake negotiates ML-KEM (alone or in a hybrid your rules
          accept), and the certificate and handshake signature use ML-DSA or another approved
          post-quantum signature — not when a change ticket says so. A passive capture of TLS 1.3
          shows the key-exchange group, but the certificate and signature are encrypted, so read
          those from the client&apos;s own handshake log. The <strong>Active Scanner</strong> (in
          the PQC Testing module) simulates this kind of probe; collect real evidence with your own
          scanner or capture tool.{' '}
          <em>(Evidence-by-observed-behavior is practitioner guidance.)</em>
        </p>
        <p>
          <Badge kind="std" />
          <strong>NIST CSWP 48</strong> (draft) maps the NCCoE Migration-to-PQC project&apos;s
          discovery/inventory and interoperability/performance capabilities to{' '}
          <strong>CSF 2.0</strong> and <strong>SP 800-53</strong>; it is not a test of retirement.
          When verifying vendor-supplied cryptographic modules, distinguish{' '}
          <strong>ACVP algorithm conformance</strong> (mathematical test vectors) from{' '}
          <strong>active CMVP FIPS 140-3 module validation</strong> (certificate status, module
          version, and Security Policy operational environment). A vendor marketing claim or a Hub
          sample export is never verification evidence.
        </p>
        <div className="pt-2">
          <VerificationVisibilityLadder />
        </div>
      </Section>

      <Section id="verify-coverage" icon={ClipboardCheck} title="Coverage at estate scale">
        <p>
          <Badge kind="view" />
          You can&apos;t verify a large estate by hand, so group systems into tiers by how critical
          they are to the business, then decide <em>what proof</em> each tier needs: verify
          business-critical systems fully, sample the rest per migration wave, and let any sampled
          failure widen the check.{' '}
          <em>(The specific sampling rule is practitioner guidance, not a named standard.)</em>
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onNavigateToWorkshop?.(1)}
          className="border-primary text-primary hover:bg-primary/10"
        >
          Plan coverage by tier →
        </Button>
      </Section>

      <Section id="closure-handover" icon={Archive} title="Close into business-as-usual">
        <p>
          <Badge kind="view" />
          Programs linger without funding unless they close deliberately. Define closure criteria in
          advance, accept residual risk with a <strong>named owner + re-evaluation date</strong>,
          and hand the standing capabilities — the cryptographic inventory (CBOM), continuous
          discovery, regular vendor reviews, security operations center (SOC) detection rules, key
          risk indicators (KRIs) and crypto-agility — to permanent owners, with an archived{' '}
          <strong>evidence dossier</strong>.
        </p>
        <p>
          <Badge kind="std" />
          Base general governance on <strong>ISO/IEC 27001</strong> and the{' '}
          <strong>NIST Risk Management Framework (SP 800-37)</strong> residual-risk-acceptance
          process. Make &ldquo;acquire only PQC-capable products&rdquo; a standing procurement rule
          — the <strong>CISA product-category list</strong> (2026) flags the categories where they
          are already available.
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onNavigateToWorkshop?.(2)}
          className="border-primary text-primary hover:bg-primary/10"
        >
          Build the Closure &amp; Handover Register →
        </Button>
      </Section>
    </div>
  )
}
