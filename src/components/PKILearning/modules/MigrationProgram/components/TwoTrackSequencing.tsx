// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Two-Track sequencing lesson (Applied Quantum §5, p.94–114).
 *
 * Teaches that a PQC migration program runs as two *parallel* workstreams with
 * different drivers, urgency, and standards readiness — not one monolithic
 * cutover. The split mirrors the canonical phase model's HNDL / HNFL framing
 * (`@/data/frameworkPhases` p3 crosswalk) and the threat split already taught in
 * the Quantum Threats module (linked below).
 *
 * Track A (Confidentiality / KEM) defends against Harvest-Now-Decrypt-Later:
 * data captured today is decrypted once a CRQC exists, so the clock is already
 * running and KEM migration is the urgent track. Track B (Authenticity /
 * Signatures) defends against Harvest-Now-Forge-Later: a forged signature only
 * has value at use-time, so the urgency is gated on CRQC arrival and on PQC
 * signature standards / PKI readiness rather than on data captured today.
 *
 * Track identities match the assessment engine's canonical model in
 * `hooks/assessment/twoTrack.ts` (A = Confidentiality/KEM, B = Integrity/Signatures).
 */
import React from 'react'
import { Link } from 'react-router'
import { Lock, FileSignature, ArrowRight, Layers, ClipboardCheck, ShieldAlert } from 'lucide-react'
import { InlineTooltip } from '@/components/ui/InlineTooltip'

interface TrackRow {
  label: string
  kem: string
  sig: string
}

const COMPARISON: TrackRow[] = [
  {
    label: 'Threat driver',
    kem: 'Harvest-Now-Decrypt-Later (HNDL) — ciphertext captured today is broken retroactively.',
    sig: 'Trust-Now-Forge-Later (TNFL) — a forged signature only has value at use-time.',
  },
  {
    label: 'Clock',
    kem: 'Already running. Anything with a long secrecy lifetime is at risk now.',
    sig: 'Forgery risk materializes when a CRQC can forge and a signature is trusted or verified; long-lived signatures may need earlier migration.',
  },
  {
    label: 'Primary target',
    kem: 'Key establishment / encryption: TLS, VPN/IPsec, stored-data KEK wrapping.',
    sig: 'Authentication / integrity: PKI, code-signing, firmware, document signing.',
  },
  {
    label: 'NIST standard',
    kem: 'ML-KEM (FIPS 203) — stable since Aug 2024.',
    sig: 'ML-DSA (FIPS 204) and SLH-DSA (FIPS 205) are standardized; deployment readiness depends on implementation and PKI interoperability.',
  },
  {
    label: 'Sequencing rule',
    kem: 'Lead. Prioritise with the Mosca window: how long the data must stay secret plus how long migration takes, compared with when a CRQC may arrive.',
    sig: 'Plan in parallel. Sequence by signature lifetime, PKI interoperability, implementation and HSM readiness.',
  },
]

const TrackCard: React.FC<{
  icon: React.ReactNode
  track: string
  title: string
  subtitle: string
  accent: string
  bullets: string[]
}> = ({ icon, track, title, subtitle, accent, bullets }) => (
  <div className={`rounded-lg p-4 border ${accent}`}>
    <div className="flex items-center gap-3 mb-2">
      <div className="p-2 rounded-lg bg-background/60">{icon}</div>
      <div>
        <div className="type-eyebrow text-muted-foreground">{track}</div>
        <div className="text-sm font-bold text-foreground">{title}</div>
      </div>
    </div>
    <p className="text-xs text-muted-foreground mb-3">{subtitle}</p>
    <ul className="space-y-1.5">
      {bullets.map((b) => (
        <li key={b} className="flex items-start gap-2 text-xs text-foreground/80">
          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-current" />
          <span>{b}</span>
        </li>
      ))}
    </ul>
  </div>
)

export const TwoTrackSequencing: React.FC = () => (
  <div className="space-y-8 w-full">
    <section className="glass-panel p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-primary/10">
          <Layers size={24} className="text-primary" />
        </div>
        <h2 className="type-section-title">Sequence the Program as Two Tracks</h2>
      </div>
      <div className="space-y-4 text-sm text-foreground/80">
        <p>
          A PQC migration is <strong>not one cutover</strong>. It is two parallel workstreams with
          different drivers, different clocks, and different standards readiness. Confusing them
          leads programs either to over-invest early in signatures (where the threat is gated on a{' '}
          <InlineTooltip term="CRQC">CRQC</InlineTooltip> that does not yet exist) or to
          under-prioritise confidentiality (where the{' '}
          <InlineTooltip term="HNDL">Harvest-Now-Decrypt-Later</InlineTooltip> clock is already
          running).
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <TrackCard
            icon={<Lock size={20} className="text-primary" />}
            track="Track A — lead"
            title="Confidentiality (KEM)"
            subtitle="Defends against Harvest-Now-Decrypt-Later."
            accent="border-primary/30 bg-primary/5"
            bullets={[
              'Migrate key establishment first: TLS, VPN/IPsec, stored-data key wrapping.',
              'Prioritise by data secrecy-lifetime — long-lived secrets are already exposed.',
              'ML-KEM (FIPS 203) is standardized. RFC 10024 specifies PQ/T hybrid key agreement for TLS 1.3; endpoint support and deployment readiness still need to be checked.',
            ]}
          />
          <TrackCard
            icon={<FileSignature size={20} className="text-secondary" />}
            track="Track B — follow / parallel"
            title="Authenticity (Signatures)"
            subtitle="Defends against Trust-Now-Forge-Later."
            accent="border-secondary/30 bg-secondary/5"
            bullets={[
              'Migrate signing & PKI: code-signing, firmware, document & certificate signing.',
              'Forgery risk depends on CRQC capability and signature use; plan migration based on signature lifetime, PKI interoperability, and implementation/HSM readiness.',
              'ML-DSA and SLH-DSA (FIPS 204/205) are standardized. Composite hybrid X.509 signatures are specified in RFC 10073; check issuer, relying-party, and product support before deployment.',
              'Long-lived signatures (firmware, roots of trust, archives) may need to migrate earlier, because they must stay verifiable for years after signing.',
            ]}
          />
        </div>
      </div>
    </section>

    <section className="glass-panel p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-primary/10">
          <ShieldAlert size={24} className="text-primary" />
        </div>
        <h3 className="type-block-title">Track-A vs Track-B at a glance</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="py-2 pr-3 font-semibold text-muted-foreground"> </th>
              <th className="py-2 px-3 font-semibold text-primary">
                Track A — Confidentiality (KEM)
              </th>
              <th className="py-2 pl-3 font-semibold text-secondary">
                Track B — Authenticity (Signatures)
              </th>
            </tr>
          </thead>
          <tbody>
            {COMPARISON.map((row) => (
              <tr key={row.label} className="border-b border-border/50 align-top">
                <td className="py-2 pr-3 font-medium text-foreground whitespace-nowrap">
                  {row.label}
                </td>
                <td className="py-2 px-3 text-foreground/80">{row.kem}</td>
                <td className="py-2 pl-3 text-foreground/80">{row.sig}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground mt-3">
        Rule of thumb: <strong>lead with KEM</strong> starting with the data that must stay secret
        longest. Run the signature track in parallel, moving each step forward only when the PKI is
        ready for it. Never hold up the key exchange track while you wait for signature support in
        the PKI, the HSMs and the systems that verify signatures.
      </p>
    </section>

    <section className="glass-panel p-6 border-secondary/20">
      <h3 className="type-block-title mb-3">Where this connects</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <Link
          to="/learn/quantum-threats"
          className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors border border-border hover:border-primary/30"
        >
          <ShieldAlert size={18} className="text-primary shrink-0" />
          <div>
            <div className="text-sm font-medium text-foreground">Quantum Threats</div>
            <div className="text-xs text-muted-foreground">
              The HNDL vs TNFL threat split in depth
            </div>
          </div>
        </Link>
        <Link
          to="/assess"
          className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors border border-border hover:border-primary/30"
        >
          <ClipboardCheck size={18} className="text-primary shrink-0" />
          <div>
            <div className="text-sm font-medium text-foreground">Risk Assessment</div>
            <div className="text-xs text-muted-foreground">
              Produces a sequenced Track-A / Track-B backlog
            </div>
          </div>
        </Link>
      </div>
      <p className="type-small text-muted-foreground mt-3 flex items-center gap-1">
        Source: Applied Quantum PQC Migration Framework §5 (Migration Execution).
        <ArrowRight size={12} className="shrink-0" />
      </p>
    </section>
  </div>
)
