// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import {
  Shield,
  ArrowRight,
  Network,
  Terminal,
  Lock,
  Ruler,
  AlertTriangle,
  KeyRound,
  ShieldAlert,
  RefreshCw,
  ListChecks,
} from 'lucide-react'
import { RoleButton } from '@/components/grammar'
import { formatBytes } from '@/lib/format'

interface VPNSSHIntroductionProps {
  onNavigateToSimulate: () => void
}

export const VPNSSHIntroduction: React.FC<VPNSSHIntroductionProps> = ({ onNavigateToSimulate }) => {
  useSectionAnchors()

  return (
    <div className="space-y-8 w-full">
      {/* Section 1: IKEv2 Handshake Overview */}
      <section data-section-id="ikev2-handshake-overview" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Shield size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">IKEv2 Handshake Overview</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            <InlineTooltip term="IKEv2">
              <strong>IKEv2</strong>
            </InlineTooltip>{' '}
            (Internet Key Exchange version 2, RFC 7296) is the key negotiation protocol for{' '}
            <InlineTooltip term="IPsec">IPsec</InlineTooltip> VPNs. It establishes Security
            Associations (SAs) through a two-phase handshake: <strong>IKE_SA_INIT</strong> for key
            exchange and <strong>IKE_AUTH</strong> for identity verification.
          </p>
          <div className="overflow-x-auto">
            <div className="bg-muted/50 rounded-lg p-4 border border-border min-w-[300px]">
              <div className="space-y-3 text-center">
                <div className="grid grid-cols-3 gap-2 items-center">
                  <div className="text-right text-xs font-bold text-primary">Initiator</div>
                  <div className="text-xs text-muted-foreground">&mdash; Phase 1 &mdash;</div>
                  <div className="text-left text-xs font-bold text-secondary">Responder</div>
                </div>
                <div className="grid grid-cols-3 gap-2 items-center">
                  <div className="p-2 rounded bg-primary/10 text-primary text-xs font-bold">
                    SA, KE, Ni &rarr;
                  </div>
                  <div className="text-xs text-muted-foreground">IKE_SA_INIT</div>
                  <div className="p-2 rounded bg-secondary/10 text-secondary text-xs font-bold">
                    &larr; SA, KE, Nr
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 items-center">
                  <div className="p-2 rounded bg-primary/10 text-primary text-xs font-bold">
                    SK&#123;IDi, AUTH&#125; &rarr;
                  </div>
                  <div className="text-xs text-muted-foreground">IKE_AUTH</div>
                  <div className="p-2 rounded bg-secondary/10 text-secondary text-xs font-bold">
                    &larr; SK&#123;IDr, AUTH&#125;
                  </div>
                </div>
              </div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            The KE payload carries{' '}
            <InlineTooltip term="Diffie-Hellman">Diffie-Hellman</InlineTooltip> public values. Both
            parties derive the same shared secret from their DH exchange, then compute SKEYSEED from
            that secret and the nonces, and derive the encryption and integrity keys for the IKE SA
            from SKEYSEED, the nonces, and the SPIs.
          </p>
        </div>
      </section>

      {/* Section 2: ML-KEM in IKEv2 */}
      <section data-section-id="ikev2" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-secondary/10">
            <Network size={24} className="text-secondary" />
          </div>
          <h2 className="type-section-title">
            <InlineTooltip term="ML-KEM">ML-KEM</InlineTooltip> in IKEv2
          </h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            The IETF draft <strong>draft-ietf-ipsecme-ikev2-mlkem</strong> defines how to integrate
            ML-KEM (<InlineTooltip term="FIPS 203">FIPS 203</InlineTooltip>) into IKEv2 using the{' '}
            <strong>multiple key exchanges</strong> framework (RFC 9370). This enables hybrid key
            exchange while limiting the changes to the exchanged messages and the IKEv2 state
            machine (RFC 9370).
          </p>
          <div className="p-4">
            <blockquote className="text-sm italic text-foreground/90">
              &ldquo;The initiator generates an ML-KEM keypair (pk, sk) using KeyGen(), and sends
              the public key (pk) to the responder inside a KEi(1) payload. The responder will
              encapsulate a shared secret ss using Encaps(pk) and the resulting ciphertext (ct) is
              sent to initiator using the KEr(1).&rdquo;
            </blockquote>
            <p className="text-xs text-muted-foreground mt-2">
              &mdash; draft-ietf-ipsecme-ikev2-mlkem-09, Appendix A
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-sm:gap-0 max-sm:divide-y max-sm:divide-border">
            <div className="p-3">
              <div className="text-xs font-bold text-primary mb-1">Classical DH</div>
              <p className="text-xs text-muted-foreground">
                ECP-256 or MODP-2048 in KE payload during IKE_SA_INIT. Quantum-vulnerable.
              </p>
            </div>
            <div className="p-3">
              <div className="text-xs font-bold text-primary mb-1">
                Additional key exchange (RFC 9370)
              </div>
              <p className="text-xs text-muted-foreground">
                ML-KEM-768 encapsulation key (1,184 B) in IKE_INTERMEDIATE. Adds one round trip.
              </p>
            </div>
            <div className="p-3">
              <div className="text-xs font-bold text-primary mb-1">Combined Secret</div>
              <p className="text-xs text-muted-foreground">
                SKEYSEED derived from both DH and KEM shared secrets via PRF. The keys stay secret
                as long as either exchange is unbroken, provided the PRF acts as a sound combiner.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2b: Pure ML-KEM in IKEv2 — known limits (draft-ietf-ipsecme-ikev2-mlkem-09 §2.1, Appendix A) */}
      <section data-section-id="pure-ml-kem-ikev2" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-warning/10">
            <AlertTriangle size={24} className="text-warning" />
          </div>
          <h2 className="type-section-title">Pure ML-KEM in IKEv2: Known Limits</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            A <strong>pure</strong> (quantum-resistant-only) IKEv2 handshake has no classical key
            exchange to fall back on, so ML-KEM must travel in the very first message,{' '}
            <strong>IKE_SA_INIT</strong>. That is where the draft&apos;s main restriction sits:
            IKEv2 fragmentation (RFC 7383) only works on encrypted messages, and IKE_SA_INIT is sent
            before any keys exist. In the draft&apos;s words, these messages &ldquo;could not be
            IKEv2 fragmented&rdquo;. A payload bigger than the path MTU falls back to IP
            fragmentation, which NATs and firewalls often drop and which is a known
            denial-of-service target.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-2 text-muted-foreground font-bold">Parameter set</th>
                  <th className="text-right p-2 text-muted-foreground font-bold">
                    KE payload (key / ciphertext)
                  </th>
                  <th className="text-left p-2 text-muted-foreground font-bold">
                    Pure PQC in IKE_SA_INIT over UDP
                  </th>
                </tr>
              </thead>
              <tbody>
                {[
                  {
                    name: 'ML-KEM-512 (35)',
                    size: '808 / 776 B',
                    rule: 'MAY be used',
                    color: 'text-success',
                  },
                  {
                    name: 'ML-KEM-768 (36)',
                    size: '1,192 / 1,096 B',
                    rule: 'SHOULD NOT over UDP without PMTU discovery when the PMTU is unknown or restricted; MAY be used with reliable transport or a guaranteed sufficient PMTU',
                    color: 'text-warning',
                  },
                  {
                    name: 'ML-KEM-1024 (37)',
                    size: '1,576 / 1,576 B',
                    rule: 'SHOULD NOT over UDP without PMTU discovery when the PMTU is unknown or restricted; MAY be used with reliable transport or a guaranteed sufficient PMTU',
                    color: 'text-warning',
                  },
                ].map((row) => (
                  <tr key={row.name} className="border-b border-border/50">
                    <td className="p-2 font-medium text-foreground">{row.name}</td>
                    <td className="p-2 text-right text-muted-foreground">{row.size}</td>
                    <td className={`p-2 font-bold ${row.color}`}>{row.rule}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-sm:gap-0 max-sm:divide-y max-sm:divide-border">
            <div className="p-3">
              <div className="text-xs font-bold text-foreground mb-1">The CNSA 2.0 squeeze</div>
              <p className="text-xs text-muted-foreground">
                CNSA 2.0 lists ML-KEM-1024 for key establishment. The draft says ML-KEM-512 MAY be
                used in IKE_SA_INIT as a quantum-resistant-only key exchange; implementations
                transporting IKE over UDP and not performing PMTU discovery SHOULD NOT use
                ML-KEM-768 or ML-KEM-1024 in IKE_SA_INIT on networks where the PMTU is unknown or
                restricted, and MAY use any ML-KEM parameter when reliable transport (for example
                RFC 9329) is used or a sufficient PMTU is guaranteed.
              </p>
            </div>
            <div className="p-3">
              <div className="text-xs font-bold text-foreground mb-1">
                The draft&apos;s own way round
              </div>
              <p className="text-xs text-muted-foreground">
                Appendix A runs a classical exchange in IKE_SA_INIT and carries ML-KEM-768/1024 in
                IKE_INTERMEDIATE (RFC 9242 / RFC 9370). Those messages are encrypted, so RFC 7383
                fragmentation applies. The cost: the first exchange is no longer quantum-resistant
                on its own. That makes this a hybrid design, not pure PQC.
              </p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            The draft also requires a fresh ML-KEM key pair and fresh encapsulation randomness for
            every exchange. The responder must check the initiator&apos;s encapsulation key (FIPS
            203 §7.2) before encapsulating, and should reject a bad key with INVALID_SYNTAX to limit
            resource-exhaustion attacks. The draft further warns that an on-path attacker with a
            quantum computer could steer peers onto a classical-only group unless local policy
            forbids one. None of this makes the draft a dead end. It sits in the RFC Editor queue,
            and several firewall vendors already ship hybrid ML-KEM IKEv2.
          </p>
          <p className="text-xs text-muted-foreground">
            Pure ML-KEM at the higher sizes over plain UDP is still not settled. Two working group
            drafts deal with large post-quantum IKEv2 payloads.{' '}
            <code className="text-xs bg-muted px-1 rounded">
              draft-ietf-ipsecme-ikev2-reliable-transport-09
            </code>{' '}
            (1 December 2026, would update RFC 9329) runs IKE over TCP while ESP stays on UDP or IP,
            so a large ML-KEM key can go in IKE_SA_INIT without UDP fragmentation.{' '}
            <code className="text-xs bg-muted px-1 rounded">draft-ietf-ipsecme-big-payload-00</code>{' '}
            (18 October 2026) lifts the 64 KiB limit on one IKEv2 payload. That matters for Classic
            McEliece public keys, which are larger than that. ML-KEM does not need it, and the
            larger payloads are not allowed in IKE_SA_INIT.
          </p>
        </div>
      </section>

      {/* Section 2c: Post-quantum pre-shared keys (RFC 8784, RFC 9867) */}
      <section data-section-id="ikev2-ppk" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <KeyRound size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">Post-Quantum Pre-Shared Keys (PPK)</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            IKEv2 has a second route to quantum resistance that needs no new public-key algorithm.{' '}
            <strong>RFC 8784</strong> adds a post-quantum pre-shared key (PPK): a secret both peers
            already hold, mixed into the keys SK_d, SK_pi and SK_pr. This is not the ordinary IKEv2
            pre-shared key. The ordinary one only authenticates the peers and is not used in key
            derivation, so it does nothing against an attacker who records traffic today and
            decrypts it later.
          </p>
          <p>
            Because the IPsec (Child SA) keys and the keys of a rekeyed IKE SA are derived from
            SK_d, they stay safe as long as the PPK has enough entropy. RFC 8784 calls at least 256
            bits the strongest practice. It does not protect the first IKE SA: an attacker with a
            quantum computer who breaks the classical exchange can still read the peer identities,
            configuration parameters and traffic selectors, though not the IPsec session keys.
          </p>
          <p>
            <strong>RFC 9867</strong> (November 2025) closes that gap. It mixes the PPK during
            IKE_INTERMEDIATE, so the first IKE SA is protected before IKE_AUTH begins, and it lets
            peers mix a fresh PPK in CREATE_CHILD_SA without building a new IKE SA from scratch.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="p-2 font-bold text-foreground">Method</th>
                  <th className="p-2 font-bold text-foreground">What it protects</th>
                  <th className="p-2 font-bold text-foreground">What it needs</th>
                  <th className="p-2 font-bold text-foreground">Status</th>
                </tr>
              </thead>
              <tbody className="text-muted-foreground">
                <tr className="border-b border-border/50">
                  <td className="p-2">Ordinary pre-shared key</td>
                  <td className="p-2">Peer authentication only</td>
                  <td className="p-2">A shared authentication key</td>
                  <td className="p-2">RFC 7296</td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="p-2">PPK in IKE_AUTH</td>
                  <td className="p-2">IPsec keys and rekeyed IKE SAs, not the first IKE SA</td>
                  <td className="p-2">A high-entropy PPK and its identifier on both peers</td>
                  <td className="p-2">RFC 8784</td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="p-2">PPK in IKE_INTERMEDIATE</td>
                  <td className="p-2">The first IKE SA as well, plus fresh PPKs on rekey</td>
                  <td className="p-2">The same, plus IKE_INTERMEDIATE support (RFC 9242)</td>
                  <td className="p-2">RFC 9867</td>
                </tr>
                <tr>
                  <td className="p-2">Hybrid ML-KEM</td>
                  <td className="p-2">IKE and IPsec keys, with no secret shared in advance</td>
                  <td className="p-2">RFC 9370 and ML-KEM on both peers</td>
                  <td className="p-2">RFC 9370 published; ML-KEM draft in the RFC Editor queue</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">
            The cost is operational. A fixed PPK and its identifier (sent in the PPK_IDENTITY
            notification) must be placed on each peer out of band, and RFC 8784 leaves that
            distribution outside IKEv2. PPKs suit sites that already manage symmetric keys between a
            small number of gateways; hybrid ML-KEM removes the key distribution problem.
          </p>
        </div>
      </section>

      {/* Section 2d: Rekeying (RFC 7296 §1.3, RFC 9370 §2.2.4, draft-ietf-ipsecme-ikev2-mlkem-09) */}
      <section data-section-id="ikev2-rekey" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <RefreshCw size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">Rekeying: The Exchange After the Handshake</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            The <strong>CREATE_CHILD_SA</strong> exchange creates new Child SAs, rekeys existing
            Child SAs and rekeys the IKE SA. Rekeying means creating a new SA and deleting the old
            one. A Child SA rekey may leave out the KE payload. Its new keys then come from the
            existing SK_d and fresh nonces, so no fresh key exchange is added.
          </p>
          <p>
            When additional key exchanges are negotiated (RFC 9370), they run in{' '}
            <strong>IKE_FOLLOWUP_KE</strong> exchanges that follow CREATE_CHILD_SA. This is where a
            hybrid rekey carries ML-KEM. The new SA exists only after those exchanges finish, and
            its keys mix in the additional shared secrets.
          </p>
          <p>
            Peers can also start with a classical IKE SA and then rekey it with ML-KEM. The ML-KEM
            draft notes that this protects what is encrypted after the rekey. It does not protect
            what was already sent on the first SA, including peer identities and traffic selectors.
          </p>
        </div>
      </section>

      {/* Section 2e: Downgrade prevention (draft-ietf-ipsecme-ikev2-downgrade-prevention-08) */}
      <section
        data-section-id="ikev2-downgrade-prevention"
        className="glass-panel p-6 scroll-mt-20"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-warning/10">
            <ShieldAlert size={24} className="text-warning" />
          </div>
          <h2 className="type-section-title">Downgrade Prevention</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Offering ML-KEM is not enough if an attacker can talk both peers out of using it. The
            ML-KEM draft says so directly: when both peers also accept a classical-only sequence of
            key exchanges, an active on-path attacker with a quantum computer may be able to
            convince them to use it. The draft&apos;s short-term advice is local policy: an
            initiator that knows its peer supports ML-KEM should only send proposals that include
            ML-KEM, or abort if the responder picks one without it.
          </p>
          <p>
            The long-term fix is{' '}
            <code className="text-xs bg-muted px-1 rounded">
              draft-ietf-ipsecme-ikev2-downgrade-prevention-08
            </code>
            , which updates RFC 7296. It describes two downgrade attacks on standard IKEv2
            authentication, a key-compromise impersonation attack and an identity misbinding attack,
            and removes both by making each peer authenticate the full IKE_SA_INIT transcript. Peers
            signal support with the IKE_SA_INIT_FULL_TRANSCRIPT_AUTH notification and then sign both
            real IKE_SA_INIT messages, not only their own.
          </p>
          <p className="text-xs text-muted-foreground">
            With the extension on both sides and at least one uncompromised authentication key, an
            attacker cannot alter the IKE_SA_INIT messages, or pretend the peer lacks the extension,
            without being detected. The draft is in the RFC Editor queue and is not yet a published
            RFC.
          </p>
        </div>
      </section>

      {/* Section 2f: CNSA 2.0 profile (draft-guthrie-cnsa2-ipsec-profile-06) */}
      <section data-section-id="ikev2-cnsa2" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-secondary/10">
            <ListChecks size={24} className="text-secondary" />
          </div>
          <h2 className="type-section-title">The CNSA 2.0 Profile for IPsec</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            <code className="text-xs bg-muted px-1 rounded">
              draft-guthrie-cnsa2-ipsec-profile-06
            </code>{' '}
            (8 December 2026) describes how US National Security Systems should use IPsec with CNSA
            2.0 algorithms. It is an Independent Submission, not an IETF standard, and would
            obsolete RFC 9206 if approved. It keeps a classical exchange in IKE_SA_INIT because
            ML-KEM-1024 there would exceed the typical path MTU, and because that stays compatible
            with CNSA 1.0 equipment. ML-KEM-1024 then runs in IKE_INTERMEDIATE, where IKEv2
            fragmentation works.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="p-2 font-bold text-foreground">Part of the exchange</th>
                  <th className="p-2 font-bold text-foreground">What the draft requires</th>
                </tr>
              </thead>
              <tbody className="text-muted-foreground">
                {[
                  [
                    'IKE encryption',
                    'AES-256-GCM with a 16-byte tag; no separate integrity algorithm',
                  ],
                  ['IKE PRF', 'HMAC-SHA2-384 or HMAC-SHA2-512'],
                  ['IKE_SA_INIT key exchange', 'ECP-384, MODP-3072 or MODP-4096'],
                  ['IKE_INTERMEDIATE key exchange', 'ML-KEM-1024'],
                  ['Authentication', 'ML-DSA-87 signatures with X.509 certificates'],
                  [
                    'ESP encryption',
                    'AES-256-GCM with a 16-byte tag; no separate integrity algorithm',
                  ],
                ].map(([part, rule]) => (
                  <tr key={part} className="border-b border-border/50 last:border-b-0">
                    <td className="p-2">{part}</td>
                    <td className="p-2">{rule}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">
            A pre-shared key is optional; where a PPK is used, the draft prefers RFC 9867 over RFC
            8784 because it enters the key schedule earlier. An IKE SA rekey must include a KE
            payload, and that payload uses ML-KEM-1024 itself. The draft says the suite does not fit
            every use case, so other data owners should make their own risk assessment. Step 1 can
            run the IKE algorithms and ML-DSA-87 certificates. Two parts differ from the draft
            there: ESP is fixed to AES-256-CBC with HMAC-SHA-256, and a rekey uses a classical
            exchange followed by ML-KEM.
          </p>
        </div>
      </section>

      {/* Section 2g: Who ships hybrid IKEv2 */}
      <section data-section-id="ikev2-who-ships" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Network size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">Who Ships Hybrid IKEv2 Today</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Open-source stacks, a cloud service and firewall vendors already ship hybrid IKEv2 with
            RFC 9370 multiple key exchanges while the ML-KEM draft waits in the RFC Editor queue.
            Not every product uses ML-KEM yet, so check the exact algorithm before assuming two
            products will interoperate.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="p-2 font-bold text-foreground">Implementation</th>
                  <th className="p-2 font-bold text-foreground">What it ships</th>
                  <th className="p-2 font-bold text-foreground">Since</th>
                </tr>
              </thead>
              <tbody className="text-muted-foreground">
                <tr className="border-b border-border/50">
                  <td className="p-2">strongSwan</td>
                  <td className="p-2">
                    ML-KEM with RFC 9370; ML-DSA certificates and IKEv2 authentication, and
                    composite signatures
                  </td>
                  <td className="p-2">6.0.0 (ML-KEM); 6.2.0, December 2026 (ML-DSA, composite)</td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="p-2">Libreswan</td>
                  <td className="p-2">
                    ML-KEM-768 as an RFC 9370 additional key exchange. Use 5.4.2 or later: in 5.4
                    and 5.4.1 a connection could skip the ML-KEM round and fall back to a classical
                    exchange (CVE-2026-115846)
                  </td>
                  <td className="p-2">5.4; fixed in 5.4.2, November 2026</td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="p-2">Cloudflare IPsec</td>
                  <td className="p-2">
                    Hybrid ML-KEM IKEv2 with third-party devices, documented for Cisco 8000 Series
                    Secure Routers (IOS XE 26.1.1) and Fortinet FortiOS (7.6.6 and later)
                  </td>
                  <td className="p-2">April 2026</td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="p-2">Cisco IOS XE (8000 Series Secure Routers)</td>
                  <td className="p-2">
                    Hybrid ML-KEM IKEv2; Cloudflare tested it against its own service in May 2026
                  </td>
                  <td className="p-2">26.1.1, the release tested</td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="p-2">Fortinet FortiOS</td>
                  <td className="p-2">
                    RFC 9370 additional key exchanges with ML-KEM-512, 768 or 1024. It also offers
                    BIKE, HQC and FrodoKEM, which are not FIPS 203 algorithms
                  </td>
                  <td className="p-2">7.6.1</td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="p-2">Check Point Quantum</td>
                  <td className="p-2">
                    Quantum Safe Key Exchange for IKEv2. Earlier R82 builds use Kyber; ML-KEM came
                    with Jumbo Hotfix Take 41
                  </td>
                  <td className="p-2">R82; Take 41 for ML-KEM</td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="p-2">Palo Alto Networks PAN-OS</td>
                  <td className="p-2">
                    Hybrid IKEv2 (RFC 9370) from 11.2; the documentation does not name the KEM per
                    release, and ML-KEM for GlobalProtect IKEv2 tunnels needs 12.1.8 or later
                  </td>
                  <td className="p-2">11.2; 12.1.8 for GlobalProtect ML-KEM</td>
                </tr>
                <tr>
                  <td className="p-2">Cisco Secure Firewall</td>
                  <td className="p-2">
                    Hybrid IKEv2 multiple key exchanges (RFC 9370) on ASA; Cisco&apos;s April 2026
                    roadmap targets ML-KEM for ASA 9.25 and FTD 10.5 in late 2026
                  </td>
                  <td className="p-2">ASA 9.19</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">
            Juniper Junos OS takes the other route: its quantum-safe IPsec mixes a post-quantum
            pre-shared key (RFC 8784) into IKEv2 and does not use ML-KEM.
          </p>
        </div>
      </section>

      {/* Section 3: SSH Key Exchange with PQC */}
      <section data-section-id="ssh" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Terminal size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">
            <InlineTooltip term="SSH">SSH</InlineTooltip> Key Exchange with{' '}
            <InlineTooltip term="Post-Quantum Cryptography">PQC</InlineTooltip>
          </h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            OpenSSH 9.0 (2022-04-08) made the hybrid key exchange{' '}
            <code className="text-xs bg-muted px-1 rounded">
              sntrup761x25519-sha512@openssh.com
            </code>{' '}
            the default to defend against &quot;capture now, decrypt later&quot; attacks. OpenSSH
            9.9 (2024-09-19) added the IANA-assigned name{' '}
            <code className="text-xs bg-muted px-1 rounded">sntrup761x25519-sha512</code> and
            introduced <code className="text-xs bg-muted px-1 rounded">mlkem768x25519-sha256</code>,
            which combines ML-KEM with X25519. OpenSSH 10.0 (2025-04-09) made{' '}
            <code className="text-xs bg-muted px-1 rounded">mlkem768x25519-sha256</code> the default
            key agreement method. OpenSSH 10.1 (2025-10-06) added client warnings for
            non-post-quantum key exchange. By OpenSSH 10.6 (2026-10-06), the server logged those
            warnings too and enabled the hybrid{' '}
            <code className="text-xs bg-muted px-1 rounded">ssh-mldsa44-ed25519</code> signature
            algorithm.
          </p>
          <div className="divide-y divide-border">
            {[
              {
                version: 'OpenSSH 8.5',
                year: '2021',
                kex: 'sntrup761x25519-sha512@openssh.com',
                status: 'Off by default',
                statusColor: 'text-warning',
              },
              {
                version: 'OpenSSH 9.0',
                year: '2022',
                kex: 'sntrup761x25519-sha512@openssh.com',
                status: 'Default (9.0–9.9)',
                statusColor: 'text-success',
              },
              {
                version: 'OpenSSH 9.9',
                year: '2024',
                kex: 'mlkem768x25519-sha256',
                status: 'Available',
                statusColor: 'text-primary',
              },
              {
                version: 'OpenSSH 10.0',
                year: '2025',
                kex: 'mlkem768x25519-sha256',
                status: 'Default (10.0+)',
                statusColor: 'text-success',
              },
              {
                version: 'OpenSSH 10.1',
                year: '2025',
                kex: 'WarnWeakCrypto (client)',
                status: 'Warning on by default',
                statusColor: 'text-warning',
              },
              {
                version: 'OpenSSH 10.4',
                year: '2026',
                kex: 'ML-DSA-44 + Ed25519 signatures',
                status: 'Experimental, off by default',
                statusColor: 'text-warning',
              },
              {
                version: 'OpenSSH 10.6',
                year: '2026',
                kex: 'ssh-mldsa44-ed25519 · WarnWeakCrypto (server)',
                status: 'Enabled',
                statusColor: 'text-success',
              },
              {
                version: 'OpenSSH 10.6p2',
                year: '2026',
                kex: 'ssh-mldsa44-ed25519 for CA signatures',
                status: 'Allowed',
                statusColor: 'text-primary',
              },
            ].map((entry) => (
              <div key={entry.version} className="flex items-center gap-3 py-3">
                <span className="text-sm font-bold text-primary shrink-0 w-28">
                  {entry.version}
                </span>
                <div className="flex-1">
                  <code className="text-xs bg-muted px-1 rounded">{entry.kex}</code>
                </div>
                <span className={`text-xs font-bold ${entry.statusColor}`}>
                  {entry.status} ({entry.year})
                </span>
              </div>
            ))}
          </div>
          <div>
            <h3 className="type-block-title mb-1">Standardised hybrid key exchanges</h3>
            <p className="text-xs text-muted-foreground">
              Two Informational RFCs specify hybrid post-quantum key exchange for SSH. RFC 9941
              (April 2026) defines{' '}
              <code className="text-xs bg-muted px-1 rounded">sntrup761x25519-sha512</code>, pairing
              Streamlined NTRU Prime{' '}
              <code className="text-xs bg-muted px-1 rounded">sntrup761</code> with X25519 and
              SHA-512. It keeps the message names{' '}
              <code className="text-xs bg-muted px-1 rounded">SSH_MSG_KEX_ECDH_INIT</code> and{' '}
              <code className="text-xs bg-muted px-1 rounded">SSH_MSG_KEX_ECDH_REPLY</code>, though
              implementations may use{' '}
              <code className="text-xs bg-muted px-1 rounded">SSH_MSG_KEX_HYBRID_INIT</code> and{' '}
              <code className="text-xs bg-muted px-1 rounded">SSH_MSG_KEX_HYBRID_REPLY</code> with
              identical wire encoding. RFC 10042 (August 2026) defines three ML-KEM hybrids:{' '}
              <code className="text-xs bg-muted px-1 rounded">mlkem768x25519-sha256</code>,{' '}
              <code className="text-xs bg-muted px-1 rounded">mlkem768nistp256-sha256</code>, and{' '}
              <code className="text-xs bg-muted px-1 rounded">mlkem1024nistp384-sha384</code>.
              OpenSSH 10.6p2 implements three of these four methods. It offers{' '}
              <code className="text-xs bg-muted px-1 rounded">mlkem768x25519-sha256</code> and{' '}
              <code className="text-xs bg-muted px-1 rounded">sntrup761x25519-sha512</code> by
              default, and an administrator can switch on{' '}
              <code className="text-xs bg-muted px-1 rounded">mlkem768nistp256-sha256</code>. It
              does not implement{' '}
              <code className="text-xs bg-muted px-1 rounded">mlkem1024nistp384-sha384</code>.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">How a hybrid exchange works</h3>
            <p className="text-xs text-muted-foreground">
              In RFC 10042 (August 2026), the client sends{' '}
              <code className="text-xs bg-muted px-1 rounded">SSH_MSG_KEX_HYBRID_INIT</code>{' '}
              containing <code className="text-xs bg-muted px-1 rounded">C_INIT</code>, formed by
              concatenating the ephemeral ML-KEM public key (
              <code className="text-xs bg-muted px-1 rounded">C_PK2</code>) followed by the
              classical ECDH public key (
              <code className="text-xs bg-muted px-1 rounded">C_PK1</code>). The server replies with{' '}
              <code className="text-xs bg-muted px-1 rounded">SSH_MSG_KEX_HYBRID_REPLY</code>,
              containing its host public key{' '}
              <code className="text-xs bg-muted px-1 rounded">K_S</code>,{' '}
              <code className="text-xs bg-muted px-1 rounded">S_REPLY</code>, and a signature on the
              exchange hash. <code className="text-xs bg-muted px-1 rounded">S_REPLY</code>{' '}
              concatenates the ML-KEM ciphertext (
              <code className="text-xs bg-muted px-1 rounded">S_CT2</code>) followed by the
              server&apos;s classical ECDH public key (
              <code className="text-xs bg-muted px-1 rounded">S_PK1</code>). Both sides compute{' '}
              <code className="text-xs bg-muted px-1 rounded">
                K = HASH(K_PQ {'|'}
                {'|'} K_CL)
              </code>
              .
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">ML-KEM alone and the CNSA 2.0 profile</h3>
            <p className="text-xs text-muted-foreground">
              The individual Internet-Draft{' '}
              <code className="text-xs bg-muted px-1 rounded">draft-harrison-sshm-mlkem-04</code>{' '}
              (18 December 2026) defines standalone ML-KEM methods:{' '}
              <code className="text-xs bg-muted px-1 rounded">mlkem512-sha256</code>,{' '}
              <code className="text-xs bg-muted px-1 rounded">mlkem768-sha256</code>, and{' '}
              <code className="text-xs bg-muted px-1 rounded">mlkem1024-sha384</code>. They use{' '}
              <code className="text-xs bg-muted px-1 rounded">SSH_MSG_KEX_KEM_INIT</code> and{' '}
              <code className="text-xs bg-muted px-1 rounded">SSH_MSG_KEX_KEM_REPLY</code>, and
              place <code className="text-xs bg-muted px-1 rounded">K_PQ</code> directly into the
              exchange hash <code className="text-xs bg-muted px-1 rounded">H</code>. Without a
              classical exchange as a backstop, security depends solely on ML-KEM; a hybrid stays at
              least as secure as its stronger component. The Internet-Draft{' '}
              <code className="text-xs bg-muted px-1 rounded">
                draft-becker-cnsa2-ssh-profile-08
              </code>{' '}
              (3 December 2026), which would obsolete RFC 9212 if approved and has no IETF
              consensus, requires{' '}
              <code className="text-xs bg-muted px-1 rounded">mlkem1024-sha384</code> only, SHA-384
              or SHA-512 for the exchange hash,{' '}
              <code className="text-xs bg-muted px-1 rounded">ssh-mldsa-87</code> (ML-DSA-87) for
              host and public-key user authentication,{' '}
              <code className="text-xs bg-muted px-1 rounded">AEAD_AES_256_GCM</code> or{' '}
              <code className="text-xs bg-muted px-1 rounded">aes256-gcm@openssh.com</code>, and
              forbids Trust on First Use. It notes that this suite is not appropriate for all use
              cases.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">
              Warnings for connections that are not post-quantum
            </h3>
            <p className="text-xs text-muted-foreground">
              OpenSSH 10.1 (2025-10-06) added a client warning when a connection negotiates a
              non-post-quantum key agreement algorithm. The{' '}
              <code className="text-xs bg-muted px-1 rounded">WarnWeakCrypto</code> option in{' '}
              <code className="text-xs bg-muted px-1 rounded">ssh_config</code> controls it and
              defaults to on. OpenSSH 10.6 (2026-10-06) added{' '}
              <code className="text-xs bg-muted px-1 rounded">WarnWeakCrypto</code> to{' '}
              <code className="text-xs bg-muted px-1 rounded">sshd_config</code>, also on by
              default, to log such connections on the server.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">Choose 10.6p2, not 10.6p1</h3>
            <p className="text-xs text-muted-foreground">
              OpenSSH 10.6p2 (2026-11-05) works around a critical flaw: on some Linux systems that
              use the musl C library, as Alpine does, an{' '}
              <code className="text-xs bg-muted px-1 rounded">sshd</code> built and run without PAM
              support can let an attacker bypass password authentication. The OpenSSH team places
              the root cause outside <code className="text-xs bg-muted px-1 rounded">sshd</code>.
              The flaw is in password sign-in, not in the post-quantum algorithms. If you run{' '}
              <code className="text-xs bg-muted px-1 rounded">sshd</code> in Alpine containers,
              check the version and how it was built.
            </p>
          </div>
        </div>
      </section>

      {/* Section 3b: Who ships post-quantum SSH, and what else a migration touches */}
      <section data-section-id="ssh-who-ships" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Terminal size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">Who Ships Post-Quantum SSH Today</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            OpenSSH is not the only choice. These are examples with public documentation, not a
            complete list, and they do not all support the same methods.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="p-2 font-bold text-foreground">Product</th>
                  <th className="p-2 font-bold text-foreground">What it ships</th>
                  <th className="p-2 font-bold text-foreground">Since</th>
                </tr>
              </thead>
              <tbody className="text-muted-foreground">
                <tr className="border-b border-border/50">
                  <td className="p-2">OpenSSH</td>
                  <td className="p-2">
                    <code className="text-xs bg-muted px-1 rounded">mlkem768x25519-sha256</code> and{' '}
                    <code className="text-xs bg-muted px-1 rounded">sntrup761x25519-sha512</code> by
                    default,{' '}
                    <code className="text-xs bg-muted px-1 rounded">mlkem768nistp256-sha256</code>{' '}
                    when switched on, and one hybrid signature key,{' '}
                    <code className="text-xs bg-muted px-1 rounded">ssh-mldsa44-ed25519</code>
                  </td>
                  <td className="p-2">
                    9.0 (NTRU Prime by default); 10.0, April 2025 (ML-KEM by default); 10.6, October
                    2026 (hybrid key)
                  </td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="p-2">PuTTY</td>
                  <td className="p-2">
                    NTRU Prime with Curve25519, and ML-KEM hybrids with Curve25519, NIST P-256 or
                    NIST P-384
                  </td>
                  <td className="p-2">0.78 (NTRU Prime); 0.83, February 2025 (ML-KEM)</td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="p-2">WinSCP</td>
                  <td className="p-2">
                    The same hybrids, from PuTTY&apos;s SSH code, on which it is built
                  </td>
                  <td className="p-2">
                    6.0 beta, February 2023 (NTRU Prime); 6.4.2 beta, January 2025 (ML-KEM)
                  </td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="p-2">GitHub</td>
                  <td className="p-2">
                    <code className="text-xs bg-muted px-1 rounded">sntrup761x25519-sha512</code>{' '}
                    for Git over SSH on GitHub.com and GitHub Enterprise Cloud, except in the United
                    States data residency region, which allows only FIPS-approved cryptography
                  </td>
                  <td className="p-2">September 2025</td>
                </tr>
                <tr>
                  <td className="p-2">AWS Transfer Family (SFTP)</td>
                  <td className="p-2">
                    The three RFC 10042 hybrids, through the security policies{' '}
                    <code className="text-xs bg-muted px-1 rounded">
                      TransferSecurityPolicy-2025-03
                    </code>{' '}
                    and{' '}
                    <code className="text-xs bg-muted px-1 rounded">
                      TransferSecurityPolicy-FIPS-2025-03
                    </code>
                  </td>
                  <td className="p-2">2025</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">
            SSH uses the first method on the client&apos;s list that the server also supports. If
            the two ends share no post-quantum method, the connection falls back to a classical one
            when both still allow it.
          </p>
          <div>
            <h3 className="type-block-title mb-1">SSH certificates</h3>
            <p className="text-xs text-muted-foreground">
              OpenSSH can replace one-by-one trust in keys with certificates. A certificate
              authority (CA) key signs host and user keys, and clients and servers trust the CA key
              instead. <code className="text-xs bg-muted px-1 rounded">ssh-keygen -s</code> signs a
              key, and <code className="text-xs bg-muted px-1 rounded">-h</code> makes it a host
              certificate. These certificates use OpenSSH&apos;s own format, not X.509.
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              A certificate holds both the certified public key and the CA&apos;s signature, so two
              algorithms have to migrate. A classical CA signature leaves sign-in open to forgery by
              an attacker with a quantum computer, even when the certified key is post-quantum.
              OpenSSH 10.6p2 accepts{' '}
              <code className="text-xs bg-muted px-1 rounded">ssh-mldsa44-ed25519</code> for both.
              The option{' '}
              <code className="text-xs bg-muted px-1 rounded">CASignatureAlgorithms</code> controls
              which CA signatures it accepts.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">Registered names are not standards</h3>
            <p className="text-xs text-muted-foreground">
              IANA&apos;s SSH registry lists{' '}
              <code className="text-xs bg-muted px-1 rounded">ssh-mldsa-44</code>,{' '}
              <code className="text-xs bg-muted px-1 rounded">ssh-mldsa-65</code>,{' '}
              <code className="text-xs bg-muted px-1 rounded">ssh-mldsa-87</code>,{' '}
              <code className="text-xs bg-muted px-1 rounded">ssh-mldsa44-ed25519</code> and{' '}
              <code className="text-xs bg-muted px-1 rounded">ssh-mldsa87-p384</code>, and all five
              entries still point to Internet-Drafts. Registration fixes the spelling. It does not
              make the draft a standard or mean that a product supports the name.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">Advice from ANSSI</h3>
            <p className="text-xs text-muted-foreground">
              ANSSI, the French cybersecurity agency, published technical note ANSSI-FT-116 on the
              post-quantum transition of SSHv2 on 2 February 2026. It is advice, not regulation. It
              recommends hybrid methods for both key exchange and signatures, and it treats key
              exchange as the more urgent half because recorded traffic can be decrypted later.
              SSHv2 has no pre-shared key option, so the pre-shared keys (PPKs) described above for
              IKEv2 are not an alternative here. The note says no official standard exists yet.
              Since then RFC 9941 and RFC 10042 have been published for key exchange, as
              Informational RFCs; hybrid signatures for SSH are still Internet-Drafts.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">Early drafts to watch</h3>
            <p className="text-xs text-muted-foreground">
              <code className="text-xs bg-muted px-1 rounded">draft-liu-sshm-kem-userauth-00</code>{' '}
              (26 October 2026) proposes user sign-in without a signature: the server encapsulates a
              fresh secret to the user&apos;s ML-KEM key, and the client proves it could recover the
              secret. Host authentication does not change.{' '}
              <code className="text-xs bg-muted px-1 rounded">draft-rpe-ssh-x509-mldsa-01</code>{' '}
              (July 2026) describes X.509 certificates with ML-DSA keys in SSH, for sites that use
              X.509 rather than OpenSSH certificates. Both are individual Internet-Drafts, and the
              OpenSSH release notes through 10.6p2 mention neither.
            </p>
          </div>
        </div>
      </section>

      {/* Section 4: WireGuard PQC */}
      <section data-section-id="wireguard" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-secondary/10">
            <Lock size={24} className="text-secondary" />
          </div>
          <h2 className="type-section-title">
            <InlineTooltip term="WireGuard">WireGuard</InlineTooltip> &amp; PQC
          </h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            WireGuard uses the <strong>Noise IK</strong> protocol framework with a fixed cipher
            suite: <InlineTooltip term="X25519">X25519</InlineTooltip>, ChaCha20-Poly1305, BLAKE2s.
            This minimal design makes WireGuard fast and auditable, but also means it has{' '}
            <strong>
              zero <InlineTooltip term="Crypto Agility">crypto agility</InlineTooltip>
            </strong>{' '}
            &mdash; algorithms cannot be negotiated.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-sm:gap-0 max-sm:divide-y max-sm:divide-border">
            <div className="p-3">
              <div className="text-xs font-bold text-foreground mb-1">The Challenge</div>
              <p className="text-xs text-muted-foreground">
                WireGuard&apos;s fixed X25519 is quantum-vulnerable. Adding PQC requires modifying
                the protocol or layering a separate negotiation on top.
              </p>
            </div>
            <div className="p-3">
              <div className="text-xs font-bold text-foreground mb-1">Rosenpass Solution</div>
              <p className="text-xs text-muted-foreground">
                <InlineTooltip term="Rosenpass">
                  <strong>Rosenpass</strong>
                </InlineTooltip>{' '}
                runs a separate post-quantum key exchange (Classic McEliece for the static keys, the
                round-3 Kyber for the ephemeral keys &mdash; not FIPS 203 ML-KEM) and feeds the
                resulting PSK into WireGuard&apos;s pre-shared key slot.
              </p>
            </div>
          </div>
          <div className="p-4">
            <div className="space-y-2 text-center">
              <div className="p-2 rounded bg-primary/10 text-primary text-xs font-bold">
                Rosenpass Daemon (Classic McEliece-460896 + Kyber-512)
              </div>
              <div className="text-muted-foreground">&darr; PSK</div>
              <div className="p-2 rounded bg-secondary/10 text-secondary text-xs font-bold">
                WireGuard (X25519 + ChaCha20-Poly1305 + PSK)
              </div>
              <div className="text-muted-foreground">&darr;</div>
              <div className="p-2 rounded bg-muted text-foreground text-xs font-bold">
                Tunnel Protected: Classical + PQC
              </div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            The Rosenpass approach preserves WireGuard&apos;s simplicity while adding quantum
            resistance. The PSK is rotated periodically. WireGuard&apos;s classical security holds
            even if Rosenpass is compromised; the post-quantum protection does not.
          </p>
          <p className="text-xs text-muted-foreground">
            VPN providers use the same slot without Rosenpass. Mullvad&apos;s app runs its own
            exchange inside the tunnel and has used it by default on all desktop platforms since
            version 2025.2 (January 2025). It moved from Kyber to ML-KEM in 2024.9-beta1 (December
            2024) and from Classic McEliece to HQC in 2025.7 (June 2025).
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            Classic McEliece is under review. In a notice dated 29 September 2026 the German BSI
            advised against it in new developments while reporting no practical attack, and liboqs
            0.17.0 (9 December 2026) turns it off by default ahead of removing it in 0.18.0. A
            deployment that relies on Rosenpass should follow how the project responds.
          </p>
        </div>
      </section>

      {/* Section 4b: OpenVPN */}
      <section data-section-id="openvpn" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Lock size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">OpenVPN &amp; PQC</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            OpenVPN sets up its keys with TLS, so it gains post-quantum key exchange from its TLS
            library and needs no change to its own protocol. The OpenVPN 2.7 manual names{' '}
            <code className="text-xs bg-muted px-1 rounded">X25519MLKEM768</code> as one of the
            newer hybrid key agreements it can use.
          </p>
          <p className="text-xs text-muted-foreground">
            Which groups are available depends on the TLS library on both ends, so check the library
            version as well as the OpenVPN version.
          </p>
        </div>
      </section>

      {/* Section 5: Protocol Size Impact */}
      <section data-section-id="protocol-size-impact" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Ruler size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">Protocol Size Impact</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Post-quantum key exchange significantly increases handshake sizes across all protocols.
            ML-KEM-768 adds approximately <strong>1,184 B</strong> for the encapsulation key and{' '}
            <strong>1,088 B</strong> for the ciphertext. For protocols like WireGuard that use UDP,
            this can cause IP fragmentation issues.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-2 text-muted-foreground font-bold">Protocol</th>
                  <th className="text-right p-2 text-muted-foreground font-bold">Classical</th>
                  <th className="text-right p-2 text-muted-foreground font-bold">Hybrid</th>
                  <th className="text-right p-2 text-muted-foreground font-bold">Increase</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: 'IKEv2', classical: 1400, hybrid: 3784 },
                  { name: 'SSH', classical: 984, hybrid: 3296 },
                  { name: 'TLS 1.3', classical: 1200, hybrid: 3500 },
                ].map((row) => (
                  <tr key={row.name} className="border-b border-border/50">
                    <td className="p-2 font-medium text-foreground">{row.name}</td>
                    <td className="p-2 text-right text-muted-foreground">
                      {row.classical.toLocaleString()} B
                    </td>
                    <td className="p-2 text-right text-foreground font-medium">
                      {row.hybrid.toLocaleString()} B
                    </td>
                    <td className="p-2 text-right text-warning font-bold">
                      +{Math.round(((row.hybrid - row.classical) / row.classical) * 100)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">
            Sizes are this workshop&apos;s message model, not packet captures; Step 3 uses measured
            SSH and TLS captures, so its totals differ. WireGuard is not in the table: adding
            post-quantum protection with Rosenpass means four extra Rosenpass messages, InitHello
            1,092 B, RespHello 1,132 B, InitConf 176 B and EmptyData 64 B, 2,464 B in total
            (Rosenpass white paper, Figure 2). The paper gives no comparison with WireGuard&apos;s
            own handshake; Step 3 sets the two side by side (240 B for WireGuard alone, plus 2,464 B
            when Rosenpass runs beside it). Rosenpass&apos;s large McEliece public keys are
            exchanged out of band, not in the handshake. IKEv2 handles fragmentation explicitly (RFC
            7383) over UDP, but only for encrypted messages, so it cannot help IKE_SA_INIT. SSH
            handles larger payloads natively because it relies on TCP transport.
          </p>
        </div>
      </section>

      {/* Section 6: Authentication & Data Plane Integration */}
      <section
        data-section-id="authentication-missing-half"
        className="glass-panel p-6 scroll-mt-20"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-warning/10">
            <Lock size={24} className="text-warning" />
          </div>
          <h2 className="type-section-title">Authentication: The Missing Half</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            While PQC Key Exchange (ML-KEM) secures connections against future decryption,{' '}
            <strong>Authentication</strong> using{' '}
            <InlineTooltip term="Digital Signature">digital signatures</InlineTooltip> secures
            against active attackers. Both IKEv2 and SSH uniquely require multiple layers of
            authentication that must be migrated.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-sm:gap-0 max-sm:divide-y max-sm:divide-border">
            <div className="p-3">
              <div className="text-xs font-bold text-foreground mb-1">IKEv2 (IKE_AUTH)</div>
              <p className="text-xs text-muted-foreground">
                <code className="text-xs bg-muted px-1 rounded">
                  draft-ietf-ipsecme-ikev2-pqc-auth-12
                </code>{' '}
                (RFC Editor queue) covers{' '}
                <InlineTooltip term="ML-DSA">
                  <strong>ML-DSA</strong>
                </InlineTooltip>{' '}
                (<InlineTooltip term="FIPS 204">FIPS 204</InlineTooltip>) and SLH-DSA in IKE_AUTH.
                It reuses the Digital Signature method of RFC 7427 and asks IANA for nothing new.
                Size is the cost: the draft gives {formatBytes(1312)} for an ML-DSA-44 public key
                and {formatBytes(2420)} for its signature, and about {formatBytes(7856)} for the
                smallest SLH-DSA signature. Composite signatures, which pair ML-DSA with a
                traditional algorithm, are a separate working group draft
                (draft-ietf-ipsecme-pq-hybrid-auth-01). strongSwan 6.2.0 implements both ML-DSA and
                composite signatures.
              </p>
            </div>
            <div className="p-3">
              <div className="text-xs font-bold text-foreground mb-1">SSH Host &amp; User Auth</div>
              <p className="text-xs text-muted-foreground">
                OpenSSH 10.0 made hybrid post-quantum mlkem768x25519-sha256 key agreement the
                default while ed25519 keys remained supported and hybrid post-quantum signatures
                were not enabled until 10.6, so key exchange and signatures migrate separately. In
                SSH, the server sends its host public key and signs the exchange hash inside the key
                exchange reply. User public key authentication also validates a public key and
                verifies a signature under RFC 4252, so larger keys and signatures increase message
                sizes. The individual Internet-Draft{' '}
                <code className="text-xs bg-muted px-1 rounded">draft-sfluhrer-ssh-mldsa-08</code>{' '}
                (28 August 2026) defines{' '}
                <code className="text-xs bg-muted px-1 rounded">ssh-mldsa-44</code> (1312-byte key,
                2420-byte signature),{' '}
                <code className="text-xs bg-muted px-1 rounded">ssh-mldsa-65</code> (1952, 3309),
                and <code className="text-xs bg-muted px-1 rounded">ssh-mldsa-87</code> (2592,
                4627). The working group Internet-Draft{' '}
                <code className="text-xs bg-muted px-1 rounded">
                  draft-ietf-sshm-composite-sigs-01
                </code>{' '}
                (17 November 2026) defines{' '}
                <code className="text-xs bg-muted px-1 rounded">ssh-mldsa44-ed25519</code>{' '}
                (1312+32-byte key, 2420+64-byte signature) and{' '}
                <code className="text-xs bg-muted px-1 rounded">ssh-mldsa87-p384</code>. OpenSSH
                10.4 (2026-07-06) added this key type as an experiment, off by default and named
                with an <code className="text-xs bg-muted px-1 rounded">@openssh.com</code> suffix.
                OpenSSH 10.6 (2026-10-06) enabled it under its final name,{' '}
                <code className="text-xs bg-muted px-1 rounded">ssh-mldsa44-ed25519</code>, and keys
                made for the experiment must be regenerated. OpenSSH 10.6p2 (2026-11-05) allowed it
                for CA signatures. The OpenSSH release notes through 10.6p2 list no standalone
                ML-DSA keys and no SLH-DSA keys.
              </p>
            </div>
          </div>
          <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
            <h3 className="type-block-title mb-1">Control Plane vs. Data Plane</h3>
            <p className="text-xs text-muted-foreground">
              The migration to PQC only applies to the <strong>Control Plane</strong> (key exchange
              &amp; auth). The actual <strong>Data Plane</strong> (the VPN tunnel) uses symmetric
              algorithms like AES-GCM or ChaCha20-Poly1305. The data plane&rsquo;s symmetric
              algorithms are affected by Grover&rsquo;s algorithm rather than Shor&rsquo;s; per NIST
              (cited in RFC 9370), applications can continue using AES with a minimum key length of
              128 bits, and a longer key size can be considered for data that must remain secure for
              many years.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <div className="text-center">
        <RoleButton
          emphasis="primary"
          onClick={onNavigateToSimulate}
          className="inline-flex items-center gap-2 px-6 py-3 font-bold rounded-lg transition-colors"
        >
          Start Simulator <ArrowRight size={18} />
        </RoleButton>
        <p className="text-xs text-muted-foreground mt-2">
          Step through IKEv2 and SSH handshakes, compare classical vs hybrid vs pure PQC modes.
        </p>
      </div>
      <ReadingCompleteButton />
    </div>
  )
}
