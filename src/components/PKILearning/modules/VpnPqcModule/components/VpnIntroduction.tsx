// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import {
  Shield,
  ArrowRight,
  Network,
  Lock,
  Ruler,
  AlertTriangle,
  KeyRound,
  ShieldAlert,
  RefreshCw,
  ListChecks,
  ListOrdered,
  ShieldQuestion,
} from 'lucide-react'
import { RoleButton } from '@/components/grammar'
import { formatBytes } from '@/lib/format'

interface VpnIntroductionProps {
  onNavigateToSimulate: () => void
}

export const VpnIntroduction: React.FC<VpnIntroductionProps> = ({ onNavigateToSimulate }) => {
  useSectionAnchors()

  return (
    <div className="space-y-8 w-full">
      {/* What is at risk, and what to change first */}
      <section data-section-id="vpn-risk-first" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <ShieldQuestion size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">What Is at Risk, and What to Change First</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <div>
            <h3 className="type-block-title mb-1">Is VPN traffic at risk today?</h3>
            <p>
              Yes, unless the VPN already has post-quantum protection. Someone who stores its
              traffic today could decrypt it later, when a powerful enough quantum computer exists.
              No quantum computer can break today&apos;s encryption yet, but attackers can collect
              encrypted data now and wait. This threat is called harvest now, decrypt later. The
              weak point is the usual way the two ends of the VPN agree on a shared key, called
              Diffie-Hellman key exchange. The encryption of the traffic itself uses symmetric
              algorithms, which NIST says are less vulnerable to quantum computers. The threat
              matters most for data that stays sensitive for many years, such as government secrets
              or medical records.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">
              Does forward secrecy, or changing keys more often, help?
            </h3>
            <p>
              No. With today&apos;s usual key exchange, neither one protects recorded traffic
              against a future quantum computer. Forward secrecy means that someone who gets a
              long-term key later still cannot decrypt earlier connections. Changing keys more often
              limits how much traffic each key protects, but every new key exchange is of the same
              vulnerable kind. An attacker who recorded the connection could later use a quantum
              computer to break each of these exchanges. That is why the key exchange itself needs
              post-quantum protection, on top of forward secrecy.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">
              Do certificates have to change at the same time?
            </h3>
            <p>
              No. NIST says the algorithm used for authentication may be changed at a different time
              from the key exchange. The key exchange sets up the keys that keep traffic secret,
              while certificates and signatures prove who is at the other end. The key exchange
              comes first, because traffic recorded today could be decrypted later and signatures do
              not have that problem. NIST warns that changing signatures is urgent too, because it
              takes longer and involves more parties.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">Is it worth it for everyday browsing?</h3>
            <p>
              It depends on how long the content has to stay secret: NIST says systems with lower
              risk may move later. OpenVPN says much VPN traffic, such as routine web browsing, will
              be worth little by the time a quantum computer could break it. It says other tunnels
              carry data that stays sensitive for years, such as backups, health records and
              financial records.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">Does a VPN protect the files on my device?</h3>
            <p>
              No. A VPN protects data while it travels over a network. The protection runs between
              the two ends of the VPN: two gateways, a device and a gateway, or a device and a
              server.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">
              A login needs a password and a phone code. Does that help?
            </h3>
            <p>
              Not against this threat. A password and a phone code prove who is connecting. The keys
              that hide the traffic come from the key exchange, so someone who recorded the traffic
              does not need the login. NIST says that authentication stays secure as long as its
              algorithms and keys are secure at the moment it is performed.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">
              In what year will a quantum computer break VPN traffic?
            </h3>
            <p>
              Nobody knows, and nobody can say for certain that it will happen. In a 2025 survey by
              the Global Risk Institute, the experts&apos; answers average to a chance of about 28
              to 49% that a quantum computer breaks an RSA-2048 key within a day by around 2035.
              These are opinions, not measurements. What can be known is how long your own data has
              to stay secret.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">Which tunnels should move first?</h3>
            <p>
              NSA says to mark systems whose data needs long-term protection and that are
              mission-critical, internet-facing or widely depended on by others. It says to give
              priority to internet-facing systems, widely used products and shared infrastructure.
              This advice does not rank links between sites against remote access. A tunnel to a
              partner needs support at both ends, so it also depends on the partner&apos;s plans.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">
              Are RSA certificates and older Diffie-Hellman groups already a problem?
            </h3>
            <p>
              None of them protects against a large quantum computer. NIST will deprecate such
              public-key algorithms after 2030 and disallow them after 2035. A few groups are too
              weak even today: NIST does not approve group 22, and NSA names groups 22 to 24 as
              examples of options to remove. Group 14 is still on NIST&apos;s list of approved
              groups in SP 800-77 Rev. 1 from 2020.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">
              Is quantum key distribution (QKD) an alternative?
            </h3>
            <p>
              Rarely for an ordinary VPN. QKD needs its own quantum channel, while post-quantum
              cryptography runs on standard networks. Without trusted relay stations on the way,
              commercial QKD fiber links typically reach about 100 km. The UK&apos;s NCSC says that
              post-quantum cryptography is the best mitigation. It does not support QKD for
              government or military use, and says that other sectors should not rely on QKD alone.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">
              Do PCI DSS, DORA or NIS2 require a post-quantum VPN?
            </h3>
            <p>
              Not by name. PCI DSS asks for strong cryptography on open, public networks but does
              not mention quantum computing. DORA and NIS2 require documented rules for cryptography
              and name no post-quantum algorithm or deadline.
            </p>
          </div>
        </div>
      </section>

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
            <InlineTooltip term="IPsec">IPsec</InlineTooltip> VPNs. It sets up Security Associations
            (SAs), the agreed keys and settings that protect a connection. A connection normally
            starts with two exchanges. <strong>IKE_SA_INIT</strong> agrees on the first keys, and{' '}
            <strong>IKE_AUTH</strong> proves who each side is and sets up the first IPsec tunnel,
            called a Child SA.
          </p>
          <div className="overflow-x-auto">
            <div className="bg-muted/50 rounded-lg p-4 border border-border min-w-[300px]">
              <div className="space-y-3 text-center">
                <div className="grid grid-cols-3 gap-2 items-center">
                  <div className="text-right text-xs font-bold text-primary">Initiator</div>
                  <div className="text-xs text-muted-foreground">
                    &mdash; first exchanges &mdash;
                  </div>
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
            parties derive the same shared secret from their DH exchange. They combine it with two
            random one-time numbers, the nonces Ni and Nr, to compute SKEYSEED. From SKEYSEED, the
            nonces and the SPIs (the numbers that identify the SA) they derive the keys that encrypt
            and protect the IKE SA. In the diagram, SK&#123;...&#125; marks the content that is
            already encrypted and protected with these keys.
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
            exchange with only limited changes to IKEv2 messages and its state machine (RFC 9370).
            In strongSwan (6.0.0 and later), the proposal keywords are{' '}
            <code className="text-xs bg-muted px-1 rounded">mlkem512</code>,{' '}
            <code className="text-xs bg-muted px-1 rounded">mlkem768</code> and{' '}
            <code className="text-xs bg-muted px-1 rounded">mlkem1024</code>; a{' '}
            <code className="text-xs bg-muted px-1 rounded">keX_</code> prefix makes one an
            additional exchange, so{' '}
            <code className="text-xs bg-muted px-1 rounded">ecp256-ke1_mlkem768</code> is the key
            exchange part of the ECP-256 hybrid, shown once negotiated as{' '}
            <code className="text-xs bg-muted px-1 rounded">KE1_ML_KEM_768</code>.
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
                The ML-KEM-768 encapsulation key (1,184 B) travels in IKE_INTERMEDIATE, which adds
                one round trip. That message is encrypted, so IKEv2 can split it into smaller
                packets.
              </p>
            </div>
            <div className="p-3">
              <div className="text-xs font-bold text-primary mb-1">Combined Secret</div>
              <p className="text-xs text-muted-foreground">
                After each exchange, a pseudorandom function (PRF) mixes the new shared secret into
                the keys, so the final keys depend on both. They stay secret as long as either
                exchange is unbroken, provided the PRF mixes them soundly.
              </p>
            </div>
          </div>
          <div>
            <h3 className="type-block-title mb-1">
              How do additional key exchanges work, step by step?
            </h3>
            <ol className="list-decimal list-outside pl-5 space-y-1 text-xs text-muted-foreground">
              <li>
                The first exchange, IKE_SA_INIT, usually runs a small classical key exchange. The
                messages after it are encrypted.
              </li>
              <li>
                Each additional key exchange runs in its own IKE_INTERMEDIATE exchange, before the
                two sides prove who they are.
              </li>
              <li>
                The keys are updated after each exchange. The final keys depend on all of them and
                are secure if any one exchange is secure.
              </li>
              <li>
                In IKE_AUTH, both sides also authenticate the IKE_INTERMEDIATE messages, so a change
                to them would be noticed.
              </li>
            </ol>
          </div>
          <div>
            <h3 className="type-block-title mb-1">How is hybrid ML-KEM set up in strongSwan?</h3>
            <p className="text-xs text-muted-foreground">
              strongSwan has supported ML-KEM since version 6.0, through its own ml plugin or a
              library such as Botan, wolfSSL or OpenSSL. In the file{' '}
              <code className="text-xs bg-muted px-1 rounded">swanctl.conf</code>,{' '}
              <code className="text-xs bg-muted px-1 rounded">x25519-ke1_mlkem768</code> runs X25519
              first and then ML-KEM-768 as an additional key exchange. A complete IKE proposal also
              names the encryption and the PRF, for example{' '}
              <code className="text-xs bg-muted px-1 rounded">
                aes256gcm16-prfsha384-x25519-ke1_mlkem768
              </code>
              . Up to seven additional exchanges can be added, numbered{' '}
              <code className="text-xs bg-muted px-1 rounded">ke1_</code> to{' '}
              <code className="text-xs bg-muted px-1 rounded">ke7_</code>. strongSwan does not
              recommend ML-KEM in the very first exchange.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">ML-KEM-768 or ML-KEM-1024?</h3>
            <p className="text-xs text-muted-foreground">
              NIST recommends ML-KEM-768 as the default, because it gives a large security margin at
              a reasonable performance cost. US National Security Systems use ML-KEM-1024 at all
              classification levels under CNSA 2.0. Germany&apos;s BSI intends to recommend both
              sizes, combined with a classical key exchange, once the RFC for ML-KEM in IKEv2 is
              adopted. ML-KEM-1024 is in a higher security category (5 instead of 3), and its
              messages are larger.
            </p>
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
                    KE payload with its 8-byte header (key / ciphertext)
                  </th>
                  <th className="text-left p-2 text-muted-foreground font-bold">
                    Pure PQC in IKE_SA_INIT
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
                CNSA 2.0 lists ML-KEM-1024 for key establishment. Its payload of 1,576 bytes is
                larger than a common 1,500-byte packet, so the first message does not fit in a
                single packet on such a network. The path MTU (PMTU) is the largest packet that a
                route carries without splitting it. The draft says that ML-KEM-768 and ML-KEM-1024
                SHOULD NOT be used in IKE_SA_INIT over UDP where that limit is unknown or restricted
                and is not tested. Any ML-KEM parameter set MAY be used when the limit is known to
                be high enough, or when IKE runs over a reliable transport such as TCP (RFC 9329).
              </p>
            </div>
            <div className="p-3">
              <div className="text-xs font-bold text-foreground mb-1">
                The draft&apos;s own way round
              </div>
              <p className="text-xs text-muted-foreground">
                Appendix A runs a classical exchange in IKE_SA_INIT and carries ML-KEM-768/1024 in
                IKE_INTERMEDIATE (RFC 9242 / RFC 9370). Those messages are encrypted, so RFC 7383
                fragmentation applies. The cost: the first exchange is classical and not
                quantum-resistant on its own. The ML-KEM secret is mixed into the keys before the
                peers send their identities or any VPN traffic. That makes this a hybrid design, not
                pure PQC.
              </p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            The draft also requires a fresh ML-KEM key pair and fresh encapsulation randomness for
            every exchange. The responder must check the initiator&apos;s encapsulation key (FIPS
            203 §7.2) before encapsulating. It must reject a bad key, and should answer with
            INVALID_SYNTAX, to limit resource-exhaustion attacks. The draft further warns that an
            on-path attacker with a quantum computer could steer peers onto a classical-only group
            unless local policy forbids one. None of this makes the draft a dead end. It sits in the
            RFC Editor queue, and several firewall vendors already ship hybrid ML-KEM IKEv2.
          </p>
          <p className="text-xs text-muted-foreground">
            Pure ML-KEM at the higher sizes over plain UDP is still not settled. Two working group
            drafts deal with large post-quantum IKEv2 payloads.{' '}
            <code className="text-xs bg-muted px-1 rounded">
              draft-ietf-ipsecme-ikev2-reliable-transport-10
            </code>{' '}
            (23 December 2026, would update RFC 9329) runs IKE over TCP while ESP stays on UDP or
            IP, so a large ML-KEM key can go in IKE_SA_INIT without UDP fragmentation.{' '}
            <code className="text-xs bg-muted px-1 rounded">draft-ietf-ipsecme-big-payload-00</code>{' '}
            (18 October 2026) lifts the 64 KiB limit on one IKEv2 payload. That matters for Classic
            McEliece public keys, which are larger than that. ML-KEM does not need it, and the
            larger payloads are not allowed in IKE_SA_INIT.
          </p>
          <div>
            <h3 className="type-block-title mb-1">
              Hybrid or pure ML-KEM: what do agencies accept?
            </h3>
            <p className="text-xs text-muted-foreground">
              For IKEv2, NSA approved the IETF method: a classical first exchange followed by
              ML-KEM-1024. NSA does not require hybrids for security reasons; it accepts this one
              because of how IKEv2 works. BSI and ANSSI recommend hybrid key exchange. A design that
              starts with the group ECP-384 and adds ML-KEM-1024 follows the key exchange in the
              CNSA 2.0 draft, and it is also a hybrid of the kind BSI intends to recommend.
              Certificates, encryption and national rules still have to be checked separately.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">Are hybrids temporary or here to stay?</h3>
            <p className="text-xs text-muted-foreground">
              NIST says hybrid solutions are typically expected to be temporary, followed by a
              second move to post-quantum algorithms alone. NIST also says that experience will show
              whether they can be a useful long-term solution. NIST&apos;s guideline SP 800-227
              names no end date.
            </p>
          </div>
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
            already hold. It is mixed into SK_d, from which the later keys are derived, and into
            SK_pi and SK_pr, so that both sides notice when their secrets differ. This is not the
            ordinary IKEv2 pre-shared key. The ordinary one only authenticates the peers and is not
            used in key derivation, so it does nothing against an attacker who records traffic today
            and decrypts it later.
          </p>
          <p>
            Because the IPsec (Child SA) keys and the keys of a rekeyed IKE SA are derived from
            SK_d, they stay safe as long as the PPK has enough entropy. RFC 8784 calls at least 256
            bits of entropy the strongest practice: that gives 128 bits of security against a
            quantum computer and rules out guessing from a dictionary. It does not protect the first
            IKE SA: an attacker with a quantum computer who breaks the classical exchange can still
            read the peer identities, configuration parameters and traffic selectors, though not the
            IPsec session keys.
          </p>
          <p>
            <strong>RFC 9867</strong> (November 2025) closes that gap. It mixes in the PPK during
            IKE_INTERMEDIATE, an extra encrypted step before the peers prove their identity in
            IKE_AUTH, so the first IKE SA is protected as well. It also lets peers mix in a fresh
            PPK when they renew keys (CREATE_CHILD_SA), without building a new IKE SA from scratch.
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
          <div>
            <h3 className="type-block-title mb-1">
              Can a gateway with only a pre-shared key connect to one with only ML-KEM?
            </h3>
            <p className="text-xs text-muted-foreground">
              Only with classical key exchange, if both sides allow it, and then without
              post-quantum protection. A gateway that does not know RFC 8784 ignores the offer of a
              pre-shared key. If the side that offered the key has made it mandatory, that side must
              abort the connection. A gateway without additional key exchanges skips every proposal
              that contains one. If no other proposal is left, it answers{' '}
              <code className="text-xs bg-muted px-1 rounded">NO_PROPOSAL_CHOSEN</code> and there is
              no connection. For a protected tunnel both sides need the same method.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">
              Can a pre-shared key and ML-KEM be used on the same tunnel?
            </h3>
            <p className="text-xs text-muted-foreground">
              Yes, the standards allow it. RFC 9867 says that the pre-shared key is then mixed in
              last, after the additional key exchanges. The CNSA 2.0 draft for IPsec also places the
              ML-KEM exchange before the one for the pre-shared key. RFC 9370 calls additional key
              exchanges the long-term solution and pre-shared keys a short-term one. Products can
              differ: Cisco describes the two as alternatives, not as layers to stack.
            </p>
          </div>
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
            one. A Child SA rekey may leave out the KE payload. Its new keys then come only from
            fresh nonces and SK_d, the key that the IKE SA already holds for deriving others. No
            fresh key exchange is added, and so no new ML-KEM protection either.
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
            , which updates RFC 7296. In standard IKEv2 each peer authenticates only the first
            message it sent, not the one it received, so a change on the way can go unnoticed. The
            draft describes two downgrade attacks that use this gap, a key-compromise impersonation
            attack and an identity misbinding attack. If both peers support it, it prevents both by
            making each peer authenticate the full IKE_SA_INIT transcript, which means the request
            and the reply. Peers signal support with the IKE_SA_INIT_FULL_TRANSCRIPT_AUTH
            notification and then sign both real IKE_SA_INIT messages, not only their own.
          </p>
          <p className="text-xs text-muted-foreground">
            With the extension on both sides and at least one uncompromised authentication key, an
            attacker cannot alter the IKE_SA_INIT messages, or pretend the peer lacks the extension,
            without being detected. The draft is in the RFC Editor queue and is not yet a published
            RFC.
          </p>
          <div>
            <h3 className="type-block-title mb-1">
              How can old and new clients connect during the migration?
            </h3>
            <p className="text-xs text-muted-foreground">
              The simplest protection is to switch off classical-only connections wherever possible,
              says the ML-KEM draft. Where some clients are still old, a gateway can keep a list of
              the peers that have been upgraded and send them no data until an ML-KEM exchange has
              taken place. A gateway that knows its clients support ML-KEM should reject any
              proposal without it. The remaining old clients stay without post-quantum protection
              until they are updated.
            </p>
          </div>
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
                  <th className="p-2 font-bold text-foreground">What the draft says</th>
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
                  [
                    'IKE SA rekey',
                    'KE payload is required and must carry ML-KEM-1024 (ml-kem-1024, code point 37).',
                  ],
                  [
                    'Child SA',
                    'KE payload is recommended when creating or rekeying a Child SA, using ML-KEM-1024 when included.',
                  ],
                  [
                    'Pre-shared key',
                    'Optional; must be at least 256 bits with 256-bit entropy; RFC 9867, which also protects the first IKE SA, is preferred over RFC 8784.',
                  ],
                  [
                    'Certificates',
                    'X.509 certificates under the CNSA 2.0 certificate profile are required in IKE_AUTH; PGP and SPKI certificates must not be used.',
                  ],
                  [
                    'AH',
                    'The IPsec Authentication Header (AH) protocol must not be used; use ESP instead.',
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
            The draft says the suite does not fit every use case, so other data owners should make
            their own risk assessment. Step 1 can run the IKE algorithms and ML-DSA-87 certificates.
            ESP uses AES-256-GCM there in every run. One part differs from the draft: a rekey uses a
            classical exchange followed by ML-KEM.
          </p>
          <div>
            <h3 className="type-block-title mb-1">Dates for National Security Systems</h3>
            <p className="text-xs text-muted-foreground">
              For National Security Systems, the policy CNSSP 15 sets the dates, and NSA&apos;s CNSA
              2.0 FAQ (October 2026) explains them. By 1 January 2027, CNSA 2.0 algorithms are
              required in all new acquisitions, and new deployments are expected to comply unless a
              profile says otherwise. By 31 December 2030, equipment and services that cannot
              support CNSA 2.0 must be phased out unless granted an exception. By 31 December 2031,
              its algorithms are mandated for use unless otherwise noted. On IKEv2, the FAQ explains
              that NSA approved the IETF method, which does a smaller key exchange first and then a
              larger, encrypted one. NSA&apos;s December 2026 advisory names IPsec among the systems
              to put in an inventory. In its advice for TLS servers it lists the old Diffie-Hellman
              groups 22 to 24, known from IKE, as examples of options to remove. It also says to
              configure upgraded products to use only the approved profile.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">
              Does CNSA 2.0 apply to contractors and subcontractors?
            </h3>
            <p className="text-xs text-muted-foreground">
              It applies to National Security Systems and to the products used in them, whoever
              supplies them. For the defense industry outside those systems, NSA gives
              recommendations and not requirements. Organizations that hold Controlled Unclassified
              Information for the US government fall under NIST SP 800-171. Its Revision 2 requires
              FIPS-validated cryptography for protecting this information. Revision 3 recommends
              FIPS-validated cryptography but leaves the choice open. An individual contract may add
              its own requirements, so check its text.
            </p>
          </div>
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
                    composite signatures, which pair a classical signature with an ML-DSA one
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
                    Secure Routers (IOS XE 26.1.1 and later; Cloudflare's setup guide uses
                    ML-KEM-768) and Fortinet FortiOS (7.6.6 and later)
                  </td>
                  <td className="p-2">April 2026</td>
                </tr>
                <tr className="border-b border-border/50 last:border-b-0">
                  <td className="p-2">AWS Site-to-Site VPN</td>
                  <td className="p-2">
                    Opt-in hybrid key exchange per tunnel: RFC 9370 with ML-KEM-512, 768, or 1024 in
                    AWS commercial and GovCloud (US) Regions. The customer gateway must support RFC
                    9370.
                  </td>
                  <td className="p-2">November 2026</td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="p-2">Cisco 8000 Series Secure Routers (IOS XE)</td>
                  <td className="p-2">
                    Hybrid ML-KEM IKEv2; Cloudflare reported in April 2026 that it had tested it
                    against its own service
                  </td>
                  <td className="p-2">26.1.1 and later (reported by Cloudflare, 30 April 2026)</td>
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
                    Hybrid IKEv2 (RFC 9370) from PAN-OS 11.2. Its documentation lists ML-KEM (Kyber)
                    512, 768 and 1024, BIKE, FrodoKEM, HQC, NTRU-Prime and Classic McEliece.
                    GlobalProtect ML-KEM hybrid needs GlobalProtect app 6.4.1 and PAN-OS 12.1.8 or
                    later. In GlobalProtect it works only when IKEv2 is chosen as the tunnel
                    protocol, not with the separate choice called IPSec.
                  </td>
                  <td className="p-2">11.2; 12.1.8 for GlobalProtect ML-KEM</td>
                </tr>
                <tr>
                  <td className="p-2">Cisco Secure Firewall</td>
                  <td className="p-2">
                    Multiple IKEv2 key exchanges (RFC 9370) on ASA, with classical groups only so
                    far. Cisco&apos;s quantum-safe roadmap of 7 December 2026 lists post-quantum
                    IPsec for its Secure Firewall under the target &quot;By June 2027&quot;.
                  </td>
                  <td className="p-2">ASA 9.19</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">
            Two RFC 9370 products may still fail to connect. On 30 April 2026, Cloudflare reported
            that its IPsec did not yet work with Palo Alto Networks, which launched before{' '}
            <code className="text-xs bg-muted px-1 rounded">draft-ietf-ipsecme-ikev2-mlkem</code>{' '}
            was available. Check the exact algorithm each side supports.
          </p>
          <p className="text-xs text-muted-foreground">
            Juniper Junos OS takes the other route: its quantum-safe IPsec mixes a post-quantum
            pre-shared key (RFC 8784) into IKEv2 and does not use ML-KEM.
          </p>
          <p className="text-xs text-muted-foreground">
            OPNsense offers a small set of hybrid post-quantum key exchanges for IPsec since version
            26.7.4 (September 2026).
          </p>
          <p className="text-xs text-muted-foreground">
            strongSwan has supported post-quantum pre-shared keys (RFC 8784) since version 5.7.0.
            Cisco supports them on its Catalyst 8000 routers.
          </p>
          <p className="text-xs text-muted-foreground">
            ML-KEM is the only post-quantum key exchange listed in strongSwan&apos;s documentation
            of algorithms.
          </p>
          <div>
            <h3 className="type-block-title mb-1">Advice from ANSSI and BSI</h3>
            <p className="text-xs text-muted-foreground">
              In ANSSI-FT-117 (2 February 2026, advice, not regulation), ANSSI recommends hybrids
              for key exchange and signature authentication. Pre-shared keys (RFC 8784 or RFC 9867)
              are possible as a temporary step, but hybrids must come in the end. ANSSI warns that
              if a pre-shared key leaks, past sessions that used it lose post-quantum protection. In
              TR-02102-3 (27 January 2026), BSI recommends classical key agreement alone only until
              the end of 2031. BSI intends to recommend ML-KEM-768 and ML-KEM-1024 with a classical
              group (hybrid, RFC 9370) as soon as the corresponding RFC is adopted.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">
              What about Windows, pfSense, SonicWall and MikroTik?
            </h3>
            <p className="text-xs text-muted-foreground">
              The command that configures IPsec for the built-in Windows VPN client accepts only
              classical groups. Microsoft has post-quantum protection for IPsec on its roadmap.
              pfSense adds ML-KEM for IPsec in version 26.10. Its release notes are published, but
              as of December 2026 Netgate has not set a release date. That version also replaces the
              separate editions pfSense CE and pfSense Plus. SonicWall plans post-quantum IPsec for
              its Gen 7 and Gen 8 firewalls in the third quarter of 2027, for IKEv2 only.
              MikroTik&apos;s RouterOS supports post-quantum pre-shared keys (RFC 9867).
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">Does an existing gateway need new hardware?</h3>
            <p className="text-xs text-muted-foreground">
              Often a software update is enough: Fortinet and Check Point added ML-KEM in software
              releases. Not every device can be updated, as Palo Alto Networks points out in its
              documentation. Cisco says that its older ISR4K and ASR1K routers lack the processor
              needed to run ML-KEM at full line rate. So the exact model matters as much as the
              software version.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">
              Which products can use ML-DSA certificates for IKEv2?
            </h3>
            <p className="text-xs text-muted-foreground">
              strongSwan 6.2.0 and later, Cisco IOS XE 26.2 and later, and Fortinet&apos;s FortiOS
              8.0.0 can use them. FortiOS 8.0.0 also supports SLH-DSA. The IETF specification is
              still a draft, so products from different vendors may not work together yet.
            </p>
          </div>
        </div>
      </section>

      {/* Rollout and checks */}
      <section data-section-id="vpn-rollout" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <ListOrdered size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">Roll It Out and Check That It Works</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <div>
            <h3 className="type-block-title mb-1">In what order can a network be moved?</h3>
            <ol className="list-decimal list-outside pl-5 space-y-1">
              <li>
                List the systems that use IPsec. Mark those that are critical or face the internet
                and whose data needs long-term protection.
              </li>
              <li>
                Where an update that adds ML-KEM is available, install it, in a test environment
                first where possible.
              </li>
              <li>
                Turn on IKEv2 fragmentation. Cisco says this is needed so that the larger ML-KEM
                messages are not dropped on networks that limit packet size.
              </li>
              <li>
                If many sites connect to one central gateway, Cisco&apos;s engineers switch on
                ML-KEM there first, set to &quot;optional&quot;, so that sites without it can still
                connect.
              </li>
              <li>
                Switch on ML-KEM at the other sites one by one, and check that each connection
                really uses it.
              </li>
              <li>
                When every site has ML-KEM, change &quot;optional&quot; to &quot;required&quot;, so
                that connections without it are refused.
              </li>
              <li>
                Plan the change to post-quantum certificates as its own step. ANSSI says that
                keeping traffic secret is more urgent than authentication. Recorded traffic can be
                decrypted years later, while a signature only has to be secure when it is checked.
              </li>
            </ol>
          </div>
          <div>
            <h3 className="type-block-title mb-1">How can I see that it is really in use?</h3>
            <p>
              Look at the live connection, not only at the configuration. In strongSwan, the command{' '}
              <code className="text-xs bg-muted px-1 rounded">swanctl --list-sas</code> shows the
              active connections and the algorithms each one uses. In Cisco&apos;s lab with 8000
              Series Secure Routers on IOS XE 26.2,{' '}
              <code className="text-xs bg-muted px-1 rounded">show crypto ikev2 sa detailed</code>{' '}
              printed the line{' '}
              <code className="text-xs bg-muted px-1 rounded">PQC Key Exchange: ML-KEM-768</code>. A
              connection that had fallen back to classical key exchange did not show that line. The
              same output showed{' '}
              <code className="text-xs bg-muted px-1 rounded">
                Auth sign: MLDSA, Auth verify: MLDSA
              </code>{' '}
              when both ends signed with ML-DSA.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">What happens when only one side supports it?</h3>
            <p>
              It depends on the setting at the end that supports it. If ML-KEM is optional, the
              connection falls back to classical key exchange, without protection against quantum
              computers. If ML-KEM is required, no connection is made. The end that answers the
              request refuses it with the error{' '}
              <code className="text-xs bg-muted px-1 rounded">NO_PROPOSAL_CHOSEN</code>. The IETF
              draft for ML-KEM in IKEv2 warns of a downgrade: where both choices are allowed, an
              active attacker with a quantum computer may be able to force the classical one. ML-DSA
              signing had no such fallback in Cisco&apos;s lab on IOS XE 26.2: when only one end
              switched to it, the connection failed.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">What usually goes wrong?</h3>
            <ul className="list-disc list-outside pl-5 space-y-1">
              <li>
                Large messages are dropped. An IKE message that is too large for the path is split
                into IP fragments, and some NAT boxes block them. IKEv2 fragmentation avoids this.
              </li>
              <li>
                Settings do not match. NIST names this as the most common reason why a new IPsec
                connection fails.
              </li>
              <li>
                The connection breaks hours later. The first data keys come from the opening
                handshake, so a mismatch in the key exchange group for renewing them can stay hidden
                until the first renewal.
              </li>
              <li>
                Ping works but applications do not. NIST says the most likely cause is a packet size
                problem on the path.
              </li>
              <li>
                An ML-DSA certificate lacks a permitted use. In Cisco&apos;s lab, each certificate
                needed both Server Auth and Client Auth.
              </li>
              <li>
                The router cannot fetch a revocation list. In Cisco&apos;s lab, certificates without
                an address for that list made the connection set-up stall.
              </li>
            </ul>
          </div>
          <div>
            <h3 className="type-block-title mb-1">What should be tested first?</h3>
            <ul className="list-disc list-outside pl-5 space-y-1">
              <li>
                The connection after the first set-up, and again after the keys have expired and
                been renewed.
              </li>
              <li>
                Large messages, both in IKE (such as certificates) and in the encrypted traffic.
              </li>
              <li>Products from different vendors together, in a lab.</li>
              <li>
                The default settings, so that a product does not drop back to them unexpectedly.
              </li>
              <li>Performance, including the routers and firewalls between the two ends.</li>
            </ul>
          </div>
          <div>
            <h3 className="type-block-title mb-1">
              Do old connection profiles have to be replaced?
            </h3>
            <p>
              With OpenVPN, often not. Its December 2026 update says that both ends negotiate
              post-quantum key exchange automatically if both have OpenSSL 3.5 or newer. By default,
              older clients can still connect with classical key exchange, so check what each
              connection really uses. Access Server can be set to require post-quantum key exchange,
              and clients that cannot do it then lose access.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">What if a gateway cannot do ML-KEM?</h3>
            <p>
              A post-quantum pre-shared key can serve as a temporary measure, according to ANSSI.
              The older method is RFC 8784; the newer RFC 9867 also protects the first IKE SA, from
              IKE_AUTH onward. Both ends need the same secret key, and it has to be delivered and
              changed outside the VPN. ANSSI warns that if this key leaks, every past session that
              used it loses its post-quantum protection. For systems that cannot be upgraded, NSA
              says to write a plan for them and to isolate them wherever practical.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">
              Why does the tunnel work on one network and fail on another?
            </h3>
            <p>
              Networks treat large packets and UDP differently. With ML-KEM the set-up messages are
              larger. Some providers&apos; equipment drops messages that were split into IP
              fragments. IKEv2 fragmentation helps, because IKEv2 then sends several small packets
              itself. It has to be on at both ends. Some public hotspots block UDP altogether. RFC
              9329 describes a fallback that carries the VPN over TCP, if both ends support it.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">What belongs in the inventory?</h3>
            <p>
              NSA asks for a simple list: make, model and patch level of each product, its owner,
              and where its algorithms are used. It also says to record which algorithms each system
              uses for key establishment, signatures and certificates. For a VPN that means the key
              exchange groups, the type of certificate, any pre-shared keys, and who runs the other
              end.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">What can be shown to an auditor?</h3>
            <p>
              The state of the live connection, such as the output of{' '}
              <code className="text-xs bg-muted px-1 rounded">swanctl --list-sas</code> in
              strongSwan or{' '}
              <code className="text-xs bg-muted px-1 rounded">show crypto ikev2 sa detailed</code>{' '}
              on Cisco IOS XE. A configuration alone is not proof: if one side does not support the
              additional exchange, the result is an ordinary key exchange. A setting that refuses
              connections without ML-KEM closes that gap. Cisco says that its crypto audit logs show
              whether hybrid key exchanges complete.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">
              How can I tell whether my own VPN app is protected?
            </h3>
            <p>
              It depends on the app. Mullvad shows the feature indicator &quot;Quantum
              resistance&quot; while connected. NordVPN says its post-quantum encryption works only
              with the NordLynx protocol. With another protocol it is not active, even when the
              setting is on. ExpressVPN says it is active with the Lightway and WireGuard protocols.
              In Tailscale, the command{' '}
              <code className="text-xs bg-muted px-1 rounded">tailscale status --verbose</code>{' '}
              marks protected connections with{' '}
              <code className="text-xs bg-muted px-1 rounded">hybrid-pq</code>. For a company VPN,
              ask the people who run it, because the gateway has to support it too.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">
              Does a FIPS 140-3 certificate still count with ML-KEM switched on?
            </h3>
            <p>
              Only for what that certificate covers. It is tied to a module, its version and its
              approved mode. A complete replacement of the software or firmware image counts as a
              new module and needs its own validation. A hybrid can be approved when ML-KEM and the
              way the secrets are combined are both approved. To check, compare the vendor&apos;s
              claim with the entry on NIST&apos;s list: if the two do not agree, the solution is not
              validated.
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
                runs a separate post-quantum key exchange and feeds the result into WireGuard&apos;s
                optional slot for a pre-shared key (PSK). It uses Classic McEliece for the long-term
                (static) keys. For the short-lived (ephemeral) keys it uses round-3 Kyber, an
                earlier version of ML-KEM and not the FIPS 203 standard.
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
          <p className="text-xs text-muted-foreground">
            Since version 1.106, Tailscale uses a hybrid handshake automatically between two devices
            that both run that version or later. It adds an ML-KEM-768 key exchange to
            WireGuard&apos;s X25519, and both contribute to the session keys. If one of the two
            devices is older, both use the standard WireGuard handshake, which is not post-quantum
            secure. Tailscale does not use WireGuard&apos;s pre-shared key, and users cannot set
            one.
          </p>
          <p className="text-xs text-muted-foreground">
            Rosenpass gives WireGuard a new pre-shared key every two minutes. IVPN&apos;s apps make
            a new pre-shared key with each new WireGuard key pair, and users can choose to renew
            them every 1 to 30 days.
          </p>
          <p className="text-xs text-muted-foreground">
            For post-quantum protection in a manual set-up, each pair of devices needs its own
            pre-shared key, entered at both ends in advance. The key has to be delivered over a
            channel that is itself post-quantum secure. Otherwise an attacker could record the key
            as well.
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            Classic McEliece is under review. In a notice dated 29 September 2026 the German BSI
            advised against it in new developments while reporting no practical attack, and liboqs
            0.17.0 (9 December 2026) turns it off by default ahead of removing it in 0.18.0. A
            deployment that relies on Rosenpass should follow how the project responds.
          </p>
          <div>
            <h3 className="type-block-title mb-1">How far does a fixed pre-shared key help?</h3>
            <p className="text-xs text-muted-foreground">
              It adds protection only as long as it stays secret. WireGuard&apos;s designer expects
              the key to be long forgotten by the time a quantum computer can break Curve25519. If
              the key leaks earlier, Curve25519 still protects against today&apos;s computers. But
              someone who recorded the traffic, has the key and later has a quantum computer could
              decrypt it.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">Is it safe to copy the key over SSH?</h3>
            <p className="text-xs text-muted-foreground">
              Yes, if the SSH connection uses a post-quantum key exchange. OpenSSH has offered one
              by default since version 9.0 (April 2022), and ML-KEM-768 with X25519 has been the
              default since 10.0 (April 2025). From version 10.1, OpenSSH warns when a connection
              does not use one. OpenSSH explains why this matters: whoever breaks the key exchange
              can read the whole session.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">How mature is Rosenpass?</h3>
            <p className="text-xs text-muted-foreground">
              Its manual still calls it a research project. The current version is 0.2.3 (August
              2026), and the first major release is still in the works. It offers ready-made builds
              for x86_64 only, with packages for Nix, Arch Linux and Alpine Linux. The project
              reports that a penetration test, published in 2024, found one moderate and three low
              risks, and that the moderate one was fixed. Its protocol has been analyzed with the
              tool ProVerif, and a further proof is in progress.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">
              Is the coordination server of a mesh VPN protected too?
            </h3>
            <p className="text-xs text-muted-foreground">
              Not yet at Tailscale: the connection to its coordination server still uses classical
              X25519, and its signatures are not post-quantum. Tailscale says it is working on the
              first. It also explains that forged signatures would allow someone to pose as a device
              in new connections, but not to decrypt recorded traffic.
            </p>
          </div>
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
            newer hybrid key agreements it can use. Hybrid means that it combines a classical
            method, X25519, with a post-quantum one, ML-KEM-768.
          </p>
          <p className="text-xs text-muted-foreground">
            Which groups are available depends on the TLS library on both ends, so check the library
            version as well as the OpenVPN version.
          </p>
          <p className="text-xs text-muted-foreground">
            On Linux, OpenVPN usually uses the OpenSSL version that comes with the operating system.
            Post-quantum key exchange therefore generally arrives when the operating system ships
            OpenSSL 3.5 or later. OpenVPN says Access Server on Ubuntu 26.04, RHEL 9.8 or RHEL 10
            has a new enough OpenSSL version.
          </p>
          <div>
            <h3 className="type-block-title mb-1">
              How is it switched on, and how can it be checked?
            </h3>
            <p className="text-xs text-muted-foreground">
              With OpenSSL 3.5 or later at both ends, the hybrid key exchange is on by default in
              that library. The option{' '}
              <code className="text-xs bg-muted px-1 rounded">tls-groups X25519MLKEM768</code>{' '}
              allows only connections that use it, so clients that cannot do it are refused. OpenVPN
              2.7.0 and later show the method when a connection starts, for example{' '}
              <code className="text-xs bg-muted px-1 rounded">key agreement: X25519MLKEM768</code>.
              All encryption keys of the connection come from this key agreement, so it protects the
              data as well.
            </p>
          </div>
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
            <strong>1,088 B</strong> for the ciphertext. Over UDP, larger messages can cause IP
            fragmentation.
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
                  { name: 'TLS 1.3 (measured sample)', classical: 2233, hybrid: 4499 },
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
            The IKEv2 row is this workshop&apos;s message model, not a packet capture. The TLS 1.3
            row is the measured sample Step 2 shows (X25519 against X25519MLKEM768, both with
            RSA-2048 certificates). WireGuard is not in the table: adding post-quantum protection
            with Rosenpass means four extra Rosenpass messages,{' '}
            <code className="text-xs bg-muted px-1 rounded">InitHello</code> 1,092 B,{' '}
            <code className="text-xs bg-muted px-1 rounded">RespHello</code> 1,132 B,{' '}
            <code className="text-xs bg-muted px-1 rounded">InitConf</code> 176 B, and{' '}
            <code className="text-xs bg-muted px-1 rounded">EmptyData</code> 64 B, 2,464 B in total
            (Rosenpass white paper, Figure 2). The paper gives no comparison with WireGuard&apos;s
            own handshake; Step 2 sets the two side by side (240 B for WireGuard alone, plus 2,464 B
            when Rosenpass runs beside it). Rosenpass&apos;s large McEliece public keys are
            exchanged out of band, not in the handshake. IKEv2 can split large messages itself over
            UDP (RFC 7383), but only encrypted ones, so it cannot help the first exchange,
            IKE_SA_INIT. Hybrid designs therefore start with a small classical exchange and send
            ML-KEM afterwards in the encrypted IKE_INTERMEDIATE exchange, which can be split.
          </p>
          <p className="text-xs text-muted-foreground">
            The extra cost falls on setting up the connection, not on the traffic that follows. The
            IETF draft for ML-KEM in IKEv2 expects no noticeable effect on tunnels that stay up for
            a long time and carry a lot of data. Cisco says it expects no loss of throughput on its
            Secure Routers, only some extra processing when a tunnel is set up. A Cisco
            engineer&apos;s lab article adds one exception: with ML-DSA certificates, a central
            gateway where thousands of sites reconnect at once needs capacity planning.
          </p>
          <div>
            <h3 className="type-block-title mb-1">Does each message fit in one packet?</h3>
            <p className="text-xs text-muted-foreground">
              An ML-KEM-768 payload takes 1,192 bytes one way and 1,096 bytes back, which fits in a
              common 1,500-byte packet if the rest of the message is small. An ML-KEM-1024 payload
              takes 1,576 bytes each way, which is more than such a packet holds. In the encrypted
              exchanges after IKE_SA_INIT, IKEv2 fragmentation can split messages that are too large
              into several smaller packets. Renewing keys with a hybrid exchange sends payloads of
              the same size again, in an extra exchange called IKE_FOLLOWUP_KE.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">
              How much load does it add with thousands of users?
            </h3>
            <p className="text-xs text-muted-foreground">
              No published measurements for ML-KEM on a busy VPN gateway were found for this lesson.
              Key exchanges run when users connect and when keys are renewed, so many users
              reconnecting at once is the case to test.
            </p>
          </div>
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
            Post-quantum key exchange protects against later decryption. Digital signatures protect
            against active attackers during the handshake. In IKEv2, both peers must migrate their{' '}
            <code className="text-xs bg-muted px-1 rounded">IKE_AUTH</code> signatures and
            certificates, while the ESP tunnel data plane keeps symmetric encryption.
          </p>
          <div>
            <div>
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
                It reuses the Digital Signature method of RFC 7427, which already names the
                signature algorithm inside the message, so no new IKEv2 protocol numbers are needed.
                Size is the cost: the draft gives {formatBytes(1312)} for an ML-DSA-44 public key
                and {formatBytes(2420)} for its signature, and about {formatBytes(7856)} for the
                smallest SLH-DSA signature. Composite signatures, which pair ML-DSA with a
                traditional algorithm, are a separate working group draft
                (draft-ietf-ipsecme-pq-hybrid-auth-01). strongSwan 6.2.0 implements both ML-DSA and
                composite signatures.
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                In strongSwan 6.2.0, ML-DSA and composite authentication use large keys and
                signatures. The setting{' '}
                <code className="text-xs bg-muted px-1 rounded">charon.max_packet</code> limits the
                message size that strongSwan accepts, 10,000 B by default, and may have to be
                raised.
              </p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            The certificate authority also has to change: NIST says it must be able to issue and
            manage certificates with post-quantum algorithms. Revocation information has to be
            signed with post-quantum algorithms too. In Cisco&apos;s lab with IOS XE 26.2, the
            ML-DSA certificates were made outside the router with OpenSSL 3.5 and then imported.
          </p>
          <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
            <h3 className="type-block-title mb-1">Control Plane vs. Data Plane</h3>
            <p className="text-xs text-muted-foreground">
              The new post-quantum algorithms are for the <strong>Control Plane</strong> (key
              exchange &amp; auth). The actual <strong>Data Plane</strong> (the VPN tunnel) uses
              symmetric algorithms like AES-GCM or ChaCha20-Poly1305. On a large enough quantum
              computer, Shor&rsquo;s algorithm would break classical key exchange and signatures,
              such as Diffie-Hellman, RSA and ECDSA. Symmetric encryption is affected far less:
              Grover&rsquo;s algorithm speeds up the search for a key, but NIST does not ask anyone
              to stop using AES-128 because of it. Old symmetric standards with only 112 bits of
              security still have to go: NIST will disallow them in 2030. RFC 9370 cites NIST:
              applications can continue using AES with a minimum key length of 128 bits. The RFC
              adds that a longer key size may be considered for data that must remain secure for
              many years.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">
              Can a gateway hold a classical and a post-quantum certificate side by side?
            </h3>
            <p className="text-xs text-muted-foreground">
              Yes. RFC 9593 lets both sides announce which authentication methods they support,
              which helps when peers hold several kinds of credentials. The draft for post-quantum
              signatures uses the same announcement. To be safe against a downgrade, the draft says
              that a peer must require post-quantum signatures and must not fall back. A gateway
              that still lets old clients use classical certificates therefore gives up that
              protection.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">What about smart cards that can only do RSA?</h3>
            <p className="text-xs text-muted-foreground">
              They cannot sign with ML-DSA, so for post-quantum logins the card has to be replaced.
              NIST says that hardware modules must be upgraded or redesigned. For US government PIV
              cards, readers, software and the certificate system have to be updated too.
              NIST&apos;s working drafts of June 2026 keep the classical keys on the card and add
              post-quantum ones beside them. Such cards do not stop the move to ML-KEM, because the
              key exchange can change first.
            </p>
          </div>
          <div>
            <h3 className="type-block-title mb-1">
              What about a root certificate that is valid until 2045?
            </h3>
            <p className="text-xs text-muted-foreground">
              An RSA or ECDSA root should not be relied on that long: NIST will disallow these
              algorithms after 2035. For National Security Systems, NSA says that from 2027 no new
              product should have a built-in root of trust that is not quantum-resistant. NSA
              describes a transition in which some devices hold two credentials: one from a
              classical certificate chain and one from a quantum-resistant chain.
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
          Step through IKEv2 handshakes and compare classical vs hybrid vs pure PQC modes.
        </p>
      </div>
      <ReadingCompleteButton />
    </div>
  )
}
