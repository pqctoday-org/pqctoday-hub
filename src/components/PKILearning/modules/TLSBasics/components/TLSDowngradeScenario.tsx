// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection */
import React, { useState } from 'react'
import { Shield, ShieldOff, AlertTriangle, CheckCircle2, ArrowRight, Lock } from 'lucide-react'
import { RoleButton } from '@/components/grammar'

type ScenarioMode = 'normal' | 'attack' | 'defended'

interface Step {
  actor: 'client' | 'attacker' | 'server' | 'system'
  label: string
  detail: string
  isCompromised?: boolean
  isBlocked?: boolean
}

const SCENARIO_STEPS: Record<ScenarioMode, Step[]> = {
  normal: [
    {
      actor: 'client',
      label: 'ClientHello',
      detail:
        'Client advertises key_share entries: X25519 + ML-KEM-768 (hybrid X25519MLKEM768). Both classical and PQC options offered.',
    },
    {
      actor: 'server',
      label: 'ServerHello',
      detail:
        'Server selects X25519MLKEM768. Responds with its own key_share using both X25519 and ML-KEM-768 encapsulated key.',
    },
    {
      actor: 'system',
      label: 'Key derivation',
      detail:
        'Both sides derive the same shared secret: KDF(ML-KEM_ss ∥ X25519_ss) — concatenated in that order per RFC 10024 §4.3. Session is quantum-safe — breaking X25519 alone is insufficient.',
    },
    {
      actor: 'client',
      label: 'Finished',
      detail:
        'Handshake completes. Session uses AES-256-GCM-SHA384 with a hybrid-derived key. Protected against both classical and quantum adversaries.',
    },
  ],
  attack: [
    {
      actor: 'client',
      label: 'ClientHello (hybrid)',
      detail:
        'Client sends a key_share with X25519MLKEM768. Client supports PQC and intends a hybrid connection.',
    },
    {
      actor: 'attacker',
      label: 'PQC handshake blocked',
      detail:
        'Attacker drops or resets every connection offering a PQC key_share. Note: silently rewriting the ClientHello in flight would NOT work — the server signs the transcript as it received it (CertificateVerify, RFC 9846 §4.5.2), so the client, hashing its original ClientHello, would detect the mismatch and abort. The attacker can only make the PQC attempt fail.',
      isCompromised: true,
    },
    {
      actor: 'client',
      label: 'Compatibility fallback retry',
      detail:
        "This client is set to fall back for compatibility, so after the failure it retries with a fresh ClientHello with no ML-KEM key_share — classical X25519 only. This retry is the client's own genuine message, so the new handshake is fully self-consistent. TLS has nothing left to detect.",
      isCompromised: true,
    },
    {
      actor: 'server',
      label: 'ServerHello (classical)',
      detail:
        "Server sees only X25519 offered and selects it. From the server's view this is a normal classical client — it cannot know a PQC attempt was sabotaged moments earlier.",
      isCompromised: true,
    },
    {
      actor: 'system',
      label: 'Classical session established',
      detail:
        'Session key derived from X25519 only. No ML-KEM contribution. This session is vulnerable to Harvest-Now-Decrypt-Later: an adversary recording the handshake can decrypt it with a quantum computer.',
      isCompromised: true,
    },
    {
      actor: 'attacker',
      label: 'Traffic harvested',
      detail:
        'Attacker records the ciphertext. Today it is unreadable — but once a CRQC (cryptographically-relevant quantum computer) exists, the X25519 key exchange can be broken and all session data decrypted.',
      isCompromised: true,
    },
  ],
  defended: [
    {
      actor: 'client',
      label: 'ClientHello (hybrid)',
      detail:
        'Client is set never to retry without ML-KEM. Its ClientHello includes the X25519MLKEM768 key_share as before.',
    },
    {
      actor: 'attacker',
      label: 'PQC handshake blocked',
      detail:
        'Attacker drops the PQC connection attempt to push the client into classical fallback. Same induced-failure attack as before.',
      isCompromised: true,
    },
    {
      actor: 'client',
      label: 'Policy check before retry',
      detail:
        "The client's setting allows no classical-only retry. A server that refuses classical-only groups would also stop such a retry from succeeding.",
      isBlocked: true,
    },
    {
      actor: 'system',
      label: 'Fallback refused',
      detail:
        'The client reports a connection error instead of opening a silently downgraded session. The attacker can deny service but cannot force a quantum-vulnerable key exchange. The cost: this client also cannot connect to servers that offer no post-quantum key exchange.',
      isBlocked: true,
    },
  ],
}

const ACTOR_COLORS: Record<Step['actor'], string> = {
  client: 'border-primary/50 bg-primary/5',
  server: 'border-accent/50 bg-accent/5',
  attacker: 'border-status-error/50 bg-status-error/5',
  system: 'border-border bg-muted/30',
}

const ACTOR_LABELS: Record<Step['actor'], string> = {
  client: 'Client (Browser)',
  server: 'Server',
  attacker: 'Attacker (MITM)',
  system: 'System',
}

function StepCard({ step, index }: { step: Step; index: number }) {
  const base = ACTOR_COLORS[step.actor]
  const borderExtra = step.isCompromised
    ? 'border-status-error'
    : step.isBlocked
      ? 'border-status-success'
      : ''

  return (
    <div
      className={`rounded-xl border border-border bg-card p-4 border-l-4 ${base} ${borderExtra} space-y-1`}
    >
      <div className="flex items-center gap-2">
        <span className="type-eyebrow text-muted-foreground">{ACTOR_LABELS[step.actor]}</span>
        {step.isCompromised && <AlertTriangle className="w-3.5 h-3.5 text-status-error" />}
        {step.isBlocked && <CheckCircle2 className="w-3.5 h-3.5 text-status-success" />}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">{index + 1}.</span>
        <span className="text-sm font-semibold text-foreground">{step.label}</span>
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed">{step.detail}</p>
    </div>
  )
}

export function TLSDowngradeScenario() {
  const [mode, setMode] = useState<ScenarioMode>('normal')

  const steps = SCENARIO_STEPS[mode]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-start gap-3">
          <ShieldOff className="w-5 h-5 text-status-error mt-0.5 shrink-0" />
          <div>
            <h2 className="type-section-title">Quantum Downgrade Attack Scenario</h2>
            <p className="text-sm text-muted-foreground mt-1">
              An active adversary blocks every TLS connection that offers a PQC key_share. If the
              client is set to retry without ML-KEM after a failure, both endpoints end up on a
              classical-only session even though both support PQC. TLS 1.3 transcript integrity
              prevents in-flight tampering with the ClientHello, but it cannot stop the client from
              downgrading itself on retry. This is distinct from passive HNDL harvesting: the attack
              actively prevents PQC from being used.
            </p>
          </div>
        </div>
      </div>

      {/* Mode Selector */}
      <div className="flex flex-wrap gap-2">
        <RoleButton
          emphasis={mode === 'normal' ? 'primary' : 'secondary'}
          aria-pressed={mode === 'normal'}
          onClick={() => setMode('normal')}
          className="gap-2"
        >
          <CheckCircle2 className="w-4 h-4" />
          Normal Connection
        </RoleButton>
        <RoleButton
          emphasis={mode === 'attack' ? 'primary' : 'secondary'}
          aria-pressed={mode === 'attack'}
          onClick={() => setMode('attack')}
          className="gap-2"
        >
          <AlertTriangle className="w-4 h-4" />
          Under Attack
        </RoleButton>
        <RoleButton
          emphasis={mode === 'defended' ? 'primary' : 'secondary'}
          aria-pressed={mode === 'defended'}
          onClick={() => setMode('defended')}
          className="gap-2"
        >
          <Shield className="w-4 h-4" />
          Classical Retry Refused
        </RoleButton>
      </div>

      {/* Scenario description banner */}
      {mode === 'normal' && (
        <div className="rounded-xl border border-border bg-card p-4 border-l-4 border-l-primary/50">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle2 className="w-4 h-4 text-status-success" />
            <span className="text-sm font-semibold">Hybrid X25519MLKEM768 — no attacker</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Both client and server negotiate X25519MLKEM768. The session is quantum-safe: an
            adversary recording the traffic cannot read it unless both are broken: X25519 (which a
            large quantum computer could do) and ML-KEM-768 (no efficient attack is known).
          </p>
        </div>
      )}

      {mode === 'attack' && (
        <div className="rounded-xl border border-border bg-card p-4 border-l-4 border-l-status-error">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className="w-4 h-4 text-status-error" />
            <span className="text-sm font-semibold text-status-error">
              Downgrade attack — induced fallback to a classical ClientHello
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            The attack needs a client that is set to use a{' '}
            <span className="font-semibold">compatibility fallback</span>: when a handshake fails,
            it retries with a more conservative ClientHello that omits the ML-KEM key_share. The
            attacker only has to make PQC attempts fail (drop, reset, timeout) — the client
            downgrades itself, and the resulting classical retry is self-consistent, so neither
            endpoint can detect it. The session is quantum-vulnerable. Check whether your clients
            retry this way.
          </p>
        </div>
      )}

      {mode === 'defended' && (
        <div className="rounded-xl border border-border bg-card p-4 border-l-4 border-l-status-success">
          <div className="flex items-center gap-2 mb-1">
            <Lock className="w-4 h-4 text-status-success" />
            <span className="text-sm font-semibold">No classical retry — the downgrade fails</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Against a forced classical key exchange, the client refuses to retry without ML-KEM, or
            the server refuses classical-only groups. This works from the first visit. Certificates
            have a separate rollback risk: a site that keeps a classical certificate for old clients
            could later be impersonated with a forged one. Proposals against that include &quot;PQ
            HSTS&quot; (named in Cloudflare&apos;s roadmap) and{' '}
            <span className="font-semibold">PQC Continuity</span> (
            <code>draft-sheffer-tls-pqc-continuity</code>, an individual Internet-Draft that expired
            in December 2026 without working-group adoption), a TLS extension that lets a client
            cache a server&apos;s declared commitment to present PQC or composite certificates. It
            needs one earlier successful connection. Chrome announced in February 2026 that a later
            phase of its quantum-resistant root program, planned for Q3 2027, will let sites opt in
            to downgrade protection for certificates.
          </p>
        </div>
      )}

      {/* Step flow */}
      <div className="space-y-2">
        {steps.map((step, i) => (
          <React.Fragment key={i}>
            <StepCard step={step} index={i} />
            {i < steps.length - 1 && (
              <div className="flex justify-center">
                <ArrowRight className="w-4 h-4 text-muted-foreground rotate-90" />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Concept summary table */}
      <div className="rounded-xl border border-border bg-card p-5 space-y-4">
        <h3 className="type-block-title">Mitigation Comparison</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 pr-4 text-muted-foreground font-medium">Mechanism</th>
                <th className="text-left py-2 pr-4 text-muted-foreground font-medium">Layer</th>
                <th className="text-left py-2 pr-4 text-muted-foreground font-medium">
                  Protects first visit?
                </th>
                <th className="text-left py-2 text-muted-foreground font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              <tr>
                <td className="py-2 pr-4 font-medium text-foreground">
                  Compatibility fallback (retry without ML-KEM)
                </td>
                <td className="py-2 pr-4 text-muted-foreground">Client behaviour</td>
                <td className="py-2 pr-4 text-status-error">✗ No protection</td>
                <td className="py-2 text-muted-foreground">
                  A risk where a client is set to do it
                </td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-medium text-foreground">
                  Refuse classical-only key exchange
                </td>
                <td className="py-2 pr-4 text-muted-foreground">Client or server setting</td>
                <td className="py-2 pr-4 text-status-success">✓ Yes</td>
                <td className="py-2 text-muted-foreground">
                  Local policy; shuts out peers without PQC
                </td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-medium text-foreground">
                  Site opt-in to downgrade protection (certificates)
                </td>
                <td className="py-2 pr-4 text-muted-foreground">Browser root program</td>
                <td className="py-2 pr-4 text-status-warning">⚠ Not yet specified</td>
                <td className="py-2 text-muted-foreground">Chrome plan for Q3 2027</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-medium text-foreground">
                  PQC Continuity (certificates)
                </td>
                <td className="py-2 pr-4 text-muted-foreground">
                  TLS extension (cached server commitment)
                </td>
                <td className="py-2 pr-4 text-status-warning">⚠ Only after first success</td>
                <td className="py-2 text-muted-foreground">
                  Expired individual Internet-Draft (not WG-adopted)
                </td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-medium text-foreground">
                  MTC public log audit (certificates)
                </td>
                <td className="py-2 pr-4 text-muted-foreground">PKI transparency layer</td>
                <td className="py-2 pr-4 text-status-warning">⚠ Detection, not prevention</td>
                <td className="py-2 text-muted-foreground">IETF PLANTS WG (draft)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
