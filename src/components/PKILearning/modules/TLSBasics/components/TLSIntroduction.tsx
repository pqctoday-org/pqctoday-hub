// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import { SECTION_QUESTIONS } from '../data/sectionQuestions'
import React from 'react'
import { Link } from 'react-router'
import {
  Shield,
  Key,
  Lock,
  Zap,
  ArrowRight,
  TreePine,
  ExternalLink,
  RefreshCw,
  Hash,
  FileSearch,
  EyeOff,
  Minimize2,
} from 'lucide-react'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { TLSHandshakeDiagram } from './TLSHandshakeDiagram'
import { TlsHttpsAuthBudgetVisual } from './TlsHttpsAuthBudgetVisual'
import { TLSKeyShareBudget } from './TLSKeyShareBudget'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import {
  MEASURED_HANDSHAKE_FACTS,
  formatBytes,
} from '@/components/PKILearning/common/protocolHandshakes/measuredHandshakeFacts'
import { RoleButton } from '@/components/grammar'

interface TLSIntroductionProps {
  onNavigateToSimulate: () => void
}

export const TLSIntroduction: React.FC<TLSIntroductionProps> = ({ onNavigateToSimulate }) => {
  useSectionAnchors()
  return (
    <div className="space-y-6 w-full">
      {/* Learning Objectives & Prerequisites */}
      <section
        data-section-id="before-you-start"
        data-reader-kind="prerequisites"
        className="glass-panel p-6 border-l-4 border-l-primary/50 scroll-mt-20"
      >
        <h2 className="type-eyebrow mb-2">Before You Start</h2>
        <p className="text-xs text-muted-foreground mb-3">
          <strong>Prerequisites:</strong> Familiarity with public-key cryptography (asymmetric keys,
          digital signatures, certificates) and basic HTTPS concepts.
        </p>
        <p className="text-xs text-muted-foreground">
          <strong>After completing this module, you will be able to:</strong>
        </p>
        <ol className="text-xs text-muted-foreground list-decimal list-inside space-y-1 mt-1">
          <li>Explain the TLS 1.3 handshake and how it differs from TLS 1.2</li>
          <li>Compare overhead of classical, hybrid, and PQC TLS configurations quantitatively</li>
          <li>Configure a web server for hybrid PQC TLS key exchange</li>
        </ol>
        <SectionQuestions section="before-you-start" items={SECTION_QUESTIONS} />
      </section>

      {/* What is TLS 1.3? */}
      <section data-section-id="what-is-tls-13" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Shield size={20} /> What is TLS 1.3?
        </h2>
        <p className="text-foreground/80 leading-relaxed">
          {/* CORRECTED 2026-08-22. Said "TLS 1.3 (RFC 8446) is the latest version". RFC 9846
              (July 2026) obsoletes RFC 8446 — its header reads "Obsoletes: 5077, 5246, 6961,
              7627, 8422, 8446" and its abstract "This document obsoletes RFC 8446, which
              specified TLS 1.3." The protocol version is unchanged; the SPECIFICATION moved,
              and a module whose subject is TLS 1.3 must point at the live one. The accuracy
              check graded this claim SUPPORTED — against the cached RFC 8446, which of course
              says it specifies TLS 1.3. A verdict is only as current as the document sampled. */}
          <InlineTooltip term="TLS">TLS</InlineTooltip> 1.3 is the latest version of the Transport
          Layer Security protocol, securing virtually all HTTPS traffic on the internet. It is
          specified by RFC 9846 (July 2026), which obsoleted the original RFC 8446. It was a major
          overhaul from TLS 1.2, removing insecure legacy features and the static RSA and
          Diffie-Hellman cipher suites, so that all public-key key exchange provides{' '}
          <InlineTooltip term="Forward Secrecy">forward secrecy</InlineTooltip>. It also brought a
          faster 1-RTT handshake and a simplified cipher suite list.
        </p>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <div className="text-sm font-bold text-success mb-1">Removed</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>RSA key exchange (no forward secrecy)</li>
              <li>CBC cipher modes</li>
              <li>Renegotiation & compression</li>
            </ul>
          </div>
          <div>
            <div className="text-sm font-bold text-primary mb-1">Added</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>Forward secrecy from (EC)DHE and KEM key exchange</li>
              <li>
                0-RTT early data (optional){' '}
                <span className="text-status-warning font-normal">
                  — lets returning clients send data on the first flight. TLS provides no inherent
                  replay protection for it (RFC 9846 §8), so applications need to be safe under
                  replay (Appendix F.5)
                </span>
              </li>
              <li>Encrypted handshake messages after ServerHello</li>
            </ul>
          </div>
          <div>
            <div className="text-sm font-bold text-warning mb-1">Simplified</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>5 cipher suites (vs hundreds in 1.2)</li>
              <li>1-RTT handshake (vs 2-RTT)</li>
              <li>AEAD-only encryption</li>
            </ul>
          </div>
        </div>
        <SectionQuestions section="what-is-tls-13" items={SECTION_QUESTIONS} />
      </section>

      {/* The Handshake */}
      <section className="glass-panel p-6" data-section-id="handshake">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Zap size={20} /> The TLS 1.3{' '}
          <InlineTooltip term="TLS Handshake">Handshake</InlineTooltip>
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-4">
          When the server supports the client&apos;s initial key share, the handshake establishes a
          secure connection in a single round trip. The client sends its supported parameters and a
          key share; the server responds with its choice and key share. After the ServerHello, all
          remaining handshake messages are encrypted using handshake traffic keys derived via{' '}
          <InlineTooltip term="HKDF">HKDF</InlineTooltip>.
        </p>
        <TLSHandshakeDiagram />
        <TLSKeyShareBudget />
        <SectionQuestions section="handshake" items={SECTION_QUESTIONS} />
      </section>

      {/* Cipher Suites Explained */}
      <section className="glass-panel p-6" data-section-id="ciphers">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Lock size={20} /> <InlineTooltip term="Cipher Suite">Cipher Suites</InlineTooltip>{' '}
          Explained
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          TLS 1.3 cipher suites only specify the symmetric encryption algorithm and hash — key
          exchange and authentication are negotiated separately. This is why core TLS 1.3 defines
          only 5 suites, aside from a few additions like TLS_SM4_GCM_SM3 and TLS_SM4_CCM_SM3,
          compared to hundreds in TLS 1.2.
        </p>
        <div className="bg-muted/50 rounded-lg p-4 border border-border font-mono text-sm space-y-2">
          <div>
            <span className="text-primary font-bold">TLS_AES_256_GCM_SHA384</span>
            <span className="text-muted-foreground ml-3 text-xs">
              <InlineTooltip term="AES">AES-256</InlineTooltip> in GCM mode (authenticated
              encryption with associated data, or AEAD) + SHA-384 for key derivation (HKDF)
            </span>
          </div>
          <div>
            <span className="text-primary font-bold">TLS_AES_128_GCM_SHA256</span>
            <span className="text-muted-foreground ml-3 text-xs">
              AES-128 in GCM mode (AEAD) + SHA-256 for HKDF
            </span>
          </div>
          <div>
            <span className="text-primary font-bold">TLS_CHACHA20_POLY1305_SHA256</span>
            <span className="text-muted-foreground ml-3 text-xs">
              <InlineTooltip term="ChaCha20-Poly1305">ChaCha20-Poly1305</InlineTooltip> (AEAD) +
              SHA-256, fast on devices without AES hardware
            </span>
          </div>
          <div>
            <span className="text-primary font-bold">TLS_AES_128_CCM_SHA256</span>
            <span className="text-muted-foreground ml-3 text-xs">
              AES-128 in CCM mode + SHA-256 — designed for constrained environments (IoT)
            </span>
          </div>
          <div>
            <span className="text-primary font-bold">TLS_AES_128_CCM_8_SHA256</span>
            <span className="text-muted-foreground ml-3 text-xs">
              AES-128 in CCM mode with 8 B auth tag + SHA-256 — for highly constrained devices
            </span>
          </div>
        </div>
        <SectionQuestions section="ciphers" items={SECTION_QUESTIONS} />
      </section>

      {/* Key Exchange */}
      <section data-section-id="key-exchange" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Key size={20} /> Key Exchange: Classical, PQC, and Hybrid
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          TLS 1.3 gets forward secrecy from its ephemeral (EC)DHE or KEM key exchange. Forward
          secrecy means that a later theft of a long-term private key does not expose past session
          keys. Resumption with a Pre-Shared Key (PSK) alone does not have it. With post-quantum
          cryptography (PQC), three approaches are available:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-primary/5 rounded-lg p-3 border border-primary/20">
            <div className="text-sm font-bold text-primary mb-1">
              Classical (<InlineTooltip term="ECDH">ECDH</InlineTooltip>)
            </div>
            <p className="text-xs text-muted-foreground">
              <InlineTooltip term="X25519">X25519</InlineTooltip>,{' '}
              <InlineTooltip term="P-256">P-256</InlineTooltip>,{' '}
              <InlineTooltip term="P-384">P-384</InlineTooltip>. Fast and small (X25519 32 B; P-256
              65 B; P-384 97 B). Vulnerable to quantum computers.
            </p>
          </div>
          <div className="bg-success/5 rounded-lg p-3 border border-success/20">
            <div className="text-sm font-bold text-success mb-1">
              PQC (<InlineTooltip term="ML-KEM">ML-KEM</InlineTooltip>)
            </div>
            <p className="text-xs text-muted-foreground">
              ML-KEM-512/768/1024 (<code>draft-ietf-tls-mlkem-11</code>, in the RFC Editor queue).
              Quantum-resistant. Larger keys (1,184 B for ML-KEM-768, FIPS 203) increase handshake
              size and can split the ClientHello across multiple network packets.
            </p>
          </div>
          <div className="bg-warning/5 rounded-lg p-3 border border-warning/20">
            <div className="text-sm font-bold text-warning mb-1">Hybrid</div>
            <p className="text-xs text-muted-foreground">
              <InlineTooltip term="X25519MLKEM768">X25519MLKEM768</InlineTooltip> (RFC 10024)
              combines both. Broadly deployed across Chrome, Edge, Firefox, Safari (iOS 26 &amp;
              macOS 26), OpenSSL 3.5+, Go 1.24+, Cloudflare, and AWS. Secure even if one algorithm
              is broken.
            </p>
          </div>
        </div>
        <SectionQuestions section="key-exchange" items={SECTION_QUESTIONS} />
      </section>

      {/* Key Schedule */}
      <section data-section-id="key-schedule" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Lock size={20} /> Key Schedule (HKDF)
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          TLS 1.3 derives all session keys through a structured key schedule using HKDF (HMAC-based
          Key Derivation Function). The shared secret from key exchange feeds into a chain of
          Extract and Expand operations:
        </p>
        <div className="text-sm space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-mono text-xs">1.</span>
            <span className="text-foreground/80">
              <strong className="text-primary">Early Secret</strong> — derived from PSK (or zero for
              full handshake)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-mono text-xs">2.</span>
            <span className="text-foreground/80">
              <strong className="text-warning">Handshake Secret</strong> — derived from ECDHE/KEM
              shared secret → produces{' '}
              <code className="text-xs bg-muted px-1 rounded">CLIENT_HANDSHAKE_TRAFFIC_SECRET</code>{' '}
              and{' '}
              <code className="text-xs bg-muted px-1 rounded">SERVER_HANDSHAKE_TRAFFIC_SECRET</code>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-mono text-xs">3.</span>
            <span className="text-foreground/80">
              <strong className="text-success">Main Secret</strong> — produces{' '}
              <code className="text-xs bg-muted px-1 rounded">CLIENT_TRAFFIC_SECRET_0</code> and{' '}
              <code className="text-xs bg-muted px-1 rounded">SERVER_TRAFFIC_SECRET_0</code> for
              application data
            </span>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          These exact secrets are visible in the Workshop tab after running a handshake.
        </p>
        <div className="mt-4">
          <h3 className="type-block-title mb-1">Session Resumption &amp; PSK</h3>
          <p className="text-xs text-muted-foreground">
            After a successful handshake, the server can send a NewSessionTicket message that links
            a ticket value to a secret{' '}
            <InlineTooltip term="PSK">Pre-Shared Key (PSK)</InlineTooltip>. On reconnection, the
            client sends that ticket value and both sides feed the PSK into the Early Secret stage,
            enabling a faster resumed handshake and optionally 0-RTT early data. In a full handshake
            with no prior session, the PSK input is zero.
          </p>
        </div>
        <SectionQuestions section="key-schedule" items={SECTION_QUESTIONS} />
      </section>

      {/* HelloRetryRequest */}
      <section data-section-id="hello-retry-request" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <RefreshCw size={20} /> HelloRetryRequest (HRR)
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          A client lists every group it supports in{' '}
          <code className="text-xs bg-muted px-1 rounded">supported_groups</code> but usually sends
          a key share for only one or two of them. If the server selects a group that both sides
          support but the ClientHello carried no{' '}
          <code className="text-xs bg-muted px-1 rounded">key_share</code> for it, the server
          responds with a <strong>HelloRetryRequest</strong> instead of a ServerHello, naming the
          group it wants. The client resends its ClientHello with a key share for that group, making
          a 2-RTT handshake instead of the standard 1-RTT (RFC 9846 §4.2.1, §4.2.4). If client and
          server have no supported group in common, no retry can help: the server aborts the
          handshake with a <code className="text-xs bg-muted px-1 rounded">handshake_failure</code>{' '}
          alert.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <div className="text-xs font-bold text-foreground mb-1">When Does HRR Happen?</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>
                Client supports X25519 and X25519MLKEM768 but sends a key share only for X25519; the
                server selects X25519MLKEM768
              </li>
              <li>
                Client supports ML-KEM-768 and ML-KEM-1024 with a key share only for ML-KEM-768; the
                server accepts only ML-KEM-1024
              </li>
              <li>
                Not an HRR: no group in common (e.g. client X25519 only, server X25519MLKEM768 only)
                ends in handshake_failure
              </li>
            </ul>
          </div>
          <div>
            <div className="text-xs font-bold text-foreground mb-1">PQC Migration Impact</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>
                During PQC rollout, some clients send a classical key share first and an HRR
                upgrades them to the hybrid group the server prefers
              </li>
              <li>
                X25519MLKEM768 is its own group codepoint (RFC 10024): a classical-only client
                matches only if the server also supports plain X25519 as a separate group
              </li>
              <li>
                Offering X25519 as a fallback needs a policy that prevents silent downgrade to
                classical-only key exchange
              </li>
              <li>
                HRR costs a round trip; a server with no group in common fails the handshake instead
              </li>
              <li>
                A hybrid key share (such as X25519MLKEM768 at 1,216 B) can push the ClientHello past
                the Maximum Transmission Unit (MTU) and split it across two network packets, and
                some servers and middleboxes (intermediary devices such as firewalls, load
                balancers, or inspection appliances) fail on that, so test before you enable it
              </li>
            </ul>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-3">
          In the simulator, set the client groups to X25519 then X25519MLKEM768 and the server to
          X25519MLKEM768 only to observe an HRR. Set the client to ML-KEM-1024 only and the server
          to X25519 only to observe a handshake failure with no common group.
        </p>
        <SectionQuestions section="hello-retry-request" items={SECTION_QUESTIONS} />
      </section>

      {/* PQC in TLS */}
      <section className="glass-panel p-6" data-section-id="pqc-tls">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Shield size={20} /> Post-Quantum Cryptography in TLS
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          Quantum computers threaten classical key exchange (ECDH) and other public-key cryptography
          through <InlineTooltip term="Shor's Algorithm">Shor&apos;s algorithm</InlineTooltip>,
          which efficiently solves the integer factorization and discrete logarithm problems they
          rely on. The{' '}
          <InlineTooltip term="Harvest Now, Decrypt Later">
            &quot;harvest now, decrypt later&quot;
          </InlineTooltip>{' '}
          attack means adversaries can record encrypted traffic today and decrypt it once quantum
          computers are available. PQC integration into TLS addresses this confidentiality threat
          with <InlineTooltip term="Lattice-Based Cryptography">lattice-based</InlineTooltip> key
          encapsulation mechanisms (ML-KEM). Digital signatures are not vulnerable to
          harvest-now-decrypt-later attacks. Moving to post-quantum signatures such as{' '}
          <InlineTooltip term="ML-DSA">ML-DSA</InlineTooltip> is still urgent, because that process
          is longer, more complex, and needs more parties to coordinate.
        </p>
        <p className="text-foreground/80 leading-relaxed mb-3">
          The trade-off: PQC algorithms have larger keys and ciphertexts, increasing handshake
          overhead. For example, ML-KEM-768 public keys are 1,184 B vs 32 B for X25519. The hybrid
          approach (e.g., X25519MLKEM768) runs classical and post-quantum key exchange algorithms
          simultaneously and combines their results, providing security even if one algorithm is
          defeated.
        </p>
        <div className="mb-4">
          <h3 className="type-block-title mb-1 flex items-center gap-1.5">
            <Hash size={12} /> SLH-DSA: Hash-Based Alternative (FIPS 205)
          </h3>
          <p className="text-xs text-muted-foreground">
            <InlineTooltip term="SLH-DSA">SLH-DSA</InlineTooltip> (formerly SPHINCS+) is a
            hash-based signature scheme standardized alongside ML-DSA. It relies on hash function
            security rather than lattice problems, providing{' '}
            <strong>cryptographic diversity</strong>— if lattices are broken, SLH-DSA remains
            secure. The trade-off is significantly larger signatures (~7.9 KB (7,856 B) for
            SLH-DSA-SHA2-128s vs 2,420 B, about 2.4 KB, for ML-DSA-44). The simulator&apos;s
            signature options offer ML-DSA only: no IETF working-group draft yet specifies SLH-DSA
            for TLS 1.3 (only an individual Internet-Draft, draft-reddy-tls-slhdsa, exists, and it
            has expired).
          </p>
        </div>
        <RoleButton
          emphasis="primary"
          onClick={onNavigateToSimulate}
          className="flex items-center gap-2 px-4 py-2 max-md:min-h-touch"
        >
          Try It in the Simulator <ArrowRight size={16} />
        </RoleButton>
        <SectionQuestions section="pqc-tls" items={SECTION_QUESTIONS} />
      </section>

      {/* Certificate Overhead Mitigations */}
      <section className="glass-panel p-6" data-section-id="certificates">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <TreePine size={20} /> Scaling PQC for HTTPS
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          PQC signatures are significantly larger than classical ones — an ML-DSA certificate chain
          can add several kilobytes to every TLS handshake. For the web, where billions of
          connections happen daily, this overhead is a serious scalability concern. The ecosystem is
          deploying multiple mitigations.
        </p>

        <div className="mb-4">
          <TlsHttpsAuthBudgetVisual />
        </div>

        {/* Certificate Compression */}
        <div className="mb-4">
          <h3 className="type-block-title mb-1 flex items-center gap-1.5">
            <Minimize2 size={12} /> TLS Certificate Compression (RFC 8879)
          </h3>
          <p className="text-xs text-muted-foreground">
            TLS certificate compression is available, and certificates are compressed before
            transmission and decompressed by the peer. The IETF UTA working-group draft on PQC
            recommendations for TLS-based applications states that its impact on post-quantum and
            post-quantum/traditional hybrid certificates is limited, because the larger public keys
            and signatures are high-entropy fields that look random and do not compress well.
          </p>
        </div>

        {/* Certificate Transparency context */}
        <div className="mb-4">
          <h3 className="type-block-title mb-1 flex items-center gap-1.5">
            <FileSearch size={12} /> Certificate Transparency (RFC 6962)
          </h3>
          <p className="text-xs text-muted-foreground">
            Certificate Transparency gives public TLS issuance an auditable record. Chrome and Apple
            require eligible Signed Certificate Timestamps (SCTs) for publicly trusted TLS server
            certificates under their respective policies. An SCT is a signed promise of inclusion.
            An auditor verifies actual inclusion separately. Private trust anchors sit outside those
            public-trust policies. The web&apos;s logs use RFC 6962 (version 1) or the Static CT API
            built on it; Chrome&apos;s log policy asks new logs for the Static CT API (or RFC 6962
            for applications before 2027). RFC 9162 (version 2.0, Experimental) formally replaces
            RFC 6962, but it is not what those logs run.
          </p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
            <a
              className="text-primary underline"
              href="https://googlechrome.github.io/CertificateTransparency/ct_policy.html"
            >
              Chrome CT policy
            </a>
            <a className="text-primary underline" href="https://support.apple.com/en-us/103214">
              Apple CT policy
            </a>
            <a
              className="text-primary underline"
              href="https://www.rfc-editor.org/rfc/rfc6962.html#section-2.1.1"
            >
              RFC 6962 inclusion proof
            </a>
          </p>
        </div>

        {/* MTC */}
        <h3 className="type-block-title mb-2">Merkle Tree Certificates (MTC)</h3>
        <p className="text-foreground/80 text-sm leading-relaxed mb-3">
          Google&apos;s <strong>MTC</strong> program (announced February 2026) goes further than
          compression — it can replace the signatures in a certificate chain with a compact Merkle
          proof.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          <div>
            <div className="text-sm font-bold text-status-warning mb-1">
              Problem: X.509 Certificate Chains
            </div>
            <p className="text-xs text-muted-foreground">
              Traditional TLS uses a chain of X.509 certificates, each containing a public key and a
              signature from the issuing CA. With PQC signatures (3,309 B, about 3.3 KB, for
              ML-DSA-65), the Certificate message of the Hub&apos;s sample capture (a leaf plus an
              intermediate) is {formatBytes(MEASURED_HANDSHAKE_FACTS.pqc.certificateMessageBytes)} B
              with ML-DSA-65 against{' '}
              {formatBytes(MEASURED_HANDSHAKE_FACTS.classical.certificateMessageBytes)} B with
              RSA-2048 — a substantial bandwidth increase. Sizes only; no handshake time was
              measured.
            </p>
          </div>
          <div>
            <div className="text-sm font-bold text-status-success mb-1">
              Solution: Merkle Tree Proofs
            </div>
            <p className="text-xs text-muted-foreground">
              MTCs replace the serialized signature chain with a compact Merkle inclusion proof. A
              single CA-signed &quot;Tree Head&quot; represents potentially millions of
              certificates. A browser that already has the signed Tree Head can receive a
              lightweight proof of inclusion instead of a full certificate chain. Other clients
              still need a certificate that carries its own signatures.
            </p>
          </div>
        </div>
        <div>
          <h3 className="type-block-title mb-2">Deployment Roadmap</h3>
          <div className="space-y-2 text-xs text-muted-foreground">
            <div className="flex items-start gap-2">
              <span className="text-status-success font-bold shrink-0">
                Phase 1 (from February 2026)
              </span>
              <span>
                Live traffic feasibility experiment with Cloudflare, wound down from August 2026. It
                tried MTC handshakes with traditional X.509 certificates as fallback
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-primary font-bold shrink-0">
                Chrome Root Policy (Dec 2026) &amp; Let&apos;s Encrypt (Feb 2027)
              </span>
              <span>
                Chrome Quantum-resistant Root Program (CQRP) Policy v1.0.0 published in December
                2026; Let&apos;s Encrypt targets February 2027 General Availability for MTC issuance
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-warning font-bold shrink-0">Phase 2 &amp; 3 (2027+)</span>
              <span>
                Onboarding Certificate Transparency log operators into public MTC log infrastructure
                and CQRP root-store governance
              </span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4 mt-3">
          <Link
            to="/learn/merkle-tree-certs"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            Explore the Merkle Tree Certificates module <ArrowRight size={11} />
          </Link>
          <a
            href="https://security.googleblog.com/2026/02/cultivating-robust-and-efficient.html"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
          >
            Google Security Blog: Quantum-safe HTTPS <ExternalLink size={11} />
          </a>
        </div>
        <SectionQuestions section="certificates" items={SECTION_QUESTIONS} />
      </section>

      {/* Encrypted Client Hello */}
      <section data-section-id="encrypted-client-hello" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <EyeOff size={20} /> Encrypted Client Hello (ECH)
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          TLS 1.3 sends the ClientHello, including the{' '}
          <InlineTooltip term="SNI">Server Name Indication (SNI)</InlineTooltip>, in plaintext, so
          an on-path observer can see <em>which site</em> a user is connecting to. Encrypted Client
          Hello (ECH, RFC 9849) lets the client encrypt the real (&quot;inner&quot;) ClientHello to
          an ECH public key that the server normally publishes in DNS, and send a decoy
          (&quot;outer&quot;) ClientHello. This hides the SNI and other sensitive fields such as the
          ALPN list among the sites that share the same ECH configuration. RFC 9849 states that ECH
          is not in itself sufficient to protect the identity of the server: the target may still be
          visible through plaintext DNS queries or the server&apos;s IP address.
        </p>
        <div>
          <p className="text-xs text-muted-foreground">
            {
              "Encrypted Client Hello (ECH), published as RFC 9849, encrypts the inner ClientHello with HPKE under the server's ECH key."
            }{' '}
            ECH and a hybrid key exchange such as X25519MLKEM768 protect different things. The
            hybrid group protects the key exchange of the TLS session. The inner ClientHello is
            encrypted separately with HPKE (RFC 9180) under the server&apos;s ECH key, using the KEM
            named in the ECH configuration. RFC 9180 defines only Diffie-Hellman KEMs (P-256, P-384,
            P-521, X25519, X448) and acknowledges that a non-quantum-resistant KEM used with HPKE
            can be broken by a quantum computer; the{' '}
            <a
              href="https://www.iana.org/assignments/hpke/hpke.xhtml"
              className="text-primary underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              IANA HPKE registry
            </a>{' '}
            lists ML-KEM-based identifiers that come from Internet-Drafts. RFC 9849 also states that
            ECH provides no forward secrecy for the inner ClientHello because the server&apos;s ECH
            key is static, meaning a later key compromise could reveal previously recorded
            ClientHellos. So a hybrid TLS key exchange does not by itself keep ECH-protected
            metadata private against a future quantum computer: that depends on the KEM in the
            site&apos;s ECH configuration, which this lesson does not assume is post-quantum.
          </p>
        </div>
        <SectionQuestions section="encrypted-client-hello" items={SECTION_QUESTIONS} />
      </section>

      <ReadingCompleteButton />
    </div>
  )
}
