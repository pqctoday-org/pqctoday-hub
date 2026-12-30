// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { Shield, Radio, Key, Lock, Server, ArrowRight } from 'lucide-react'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { RoleButton } from '@/components/grammar'

interface FiveGIntroductionProps {
  onNavigateToSimulate: () => void
}

export const FiveGIntroduction: React.FC<FiveGIntroductionProps> = ({ onNavigateToSimulate }) => {
  useSectionAnchors()

  return (
    <div className="space-y-6 w-full">
      {/* What is 5G Security? */}
      <section data-section-id="what-is-5g-security" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Shield size={20} /> What is 5G Security?
        </h2>
        <p className="text-foreground/80 leading-relaxed">
          3GPP TS 33.501 defines the security architecture for 5G systems, introducing fundamental
          improvements over previous generations. In 2G/3G/4G networks, the subscriber&apos;s
          permanent identity (IMSI) was transmitted in cleartext over the air interface, enabling
          &quot;IMSI catchers&quot; — rogue base stations that intercept and track mobile users. 5G
          addresses this with{' '}
          <InlineTooltip term="SUCI">SUCI (Subscription Concealed Identifier)</InlineTooltip>: when
          a protection scheme is in use, the permanent identity is concealed before it is sent over
          the air. The same specification allows exceptions. The null-scheme returns its input
          unchanged and gives no privacy, and it is used for unauthenticated emergency sessions,
          when the home network has configured it, or when no Home Network Public Key is provisioned
          on the USIM.
        </p>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 divide-y sm:divide-y-0 sm:divide-x divide-border">
          <div className="py-3 first:pt-0 sm:py-0 sm:px-3 sm:first:pl-0">
            <div className="type-block-title text-status-error mb-1">Pre-5G Problem</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>IMSI sent in cleartext over the air</li>
              <li>IMSI catchers track & intercept users</li>
              <li>Temporary identities only; the permanent IMSI itself was never concealed</li>
            </ul>
          </div>
          <div className="py-3 last:pb-0 sm:py-0 sm:px-3 sm:last:pr-0">
            <div className="type-block-title text-primary mb-1">5G Solution</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>
                SUCI conceals the identity; the USIM or the phone (ME) computes it, as the operator
                decides
              </li>
              <li>
                <InlineTooltip term="ECIES">ECIES</InlineTooltip>-based concealment (Profile A/B)
              </li>
              <li>
                Mutual authentication (<InlineTooltip term="5G-AKA">5G-AKA</InlineTooltip>), already
                present in 3G and 4G
              </li>
            </ul>
          </div>
          <div className="py-3 last:pb-0 sm:py-0 sm:px-3 sm:last:pr-0">
            <div className="type-block-title text-success mb-1">PQC Future</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>
                Profile C: <InlineTooltip term="ML-KEM">ML-KEM</InlineTooltip> (Kyber) concealment
              </li>
              <li>Quantum-resistant subscriber privacy</li>
              <li>Research proposal — not a 3GPP profile</li>
            </ul>
          </div>
        </div>
        <SectionQuestions section="what-is-5g-security" />
      </section>

      {/* The Three Pillars */}
      <section data-section-id="three-pillars" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Radio size={20} /> The Three Pillars of 5G Security
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-4">
          5G security rests on three pillars that work together to protect subscribers from identity
          theft, network impersonation, and supply chain attacks. Each pillar addresses a different
          phase of the subscriber lifecycle.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-primary/5 rounded-lg p-3 border border-primary/20">
            <div className="type-block-title text-primary mb-1">Privacy (SUCI)</div>
            <p className="text-xs text-muted-foreground">
              Using the Home Network Public Key that the operator provisions, the USIM or the mobile
              equipment (ME), as the operator decides, conceals the subscriber&apos;s permanent
              identity (<InlineTooltip term="SUPI">SUPI</InlineTooltip>) into a SUCI with ECIES
              (Profile A or B). Only the home network can de-conceal it, and the null-scheme
              conceals nothing.
            </p>
          </div>
          <div className="bg-success/5 rounded-lg p-3 border border-success/20">
            <div className="type-block-title text-success mb-1">Authentication (5G-AKA)</div>
            <p className="text-xs text-muted-foreground">
              Mutual authentication ensures both the network and subscriber prove their identity.
              Uses an algorithm set chosen by the operator, such as{' '}
              <InlineTooltip term="MILENAGE">MILENAGE</InlineTooltip> (AES-128 based) or TUAK, and a
              5G-specific key hierarchy.
            </p>
          </div>
          <div className="bg-warning/5 rounded-lg p-3 border border-warning/20">
            <div className="type-block-title text-warning mb-1">Provisioning</div>
            <p className="text-xs text-muted-foreground">
              Secure SIM manufacturing and key distribution. Subscriber keys (K) are often generated
              in <InlineTooltip term="HSM">HSMs</InlineTooltip>, encrypted for transport, and stored
              in the operator&apos;s encrypted subscriber database.
            </p>
          </div>
        </div>
        <SectionQuestions section="three-pillars" />
      </section>

      {/* SUCI Protection Schemes */}
      <section data-section-id="suci" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Key size={20} /> SUCI Protection Schemes
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          3GPP defines multiple protection schemes for SUCI concealment. Profiles A and B use
          different elliptic curves but follow the same ECIES pattern: generate an ephemeral key,
          derive a shared secret, encrypt the MSIN (the subscriber&apos;s own part of the IMSI), and
          compute a MAC tag.
        </p>
        <p className="text-xs text-muted-foreground mb-3">
          Two points sit outside that pattern. First, the null-scheme (protection scheme identifier
          0x0, TS 33.501 Annex C.2) returns the input as the output, so the SUCI carries the MSIN in
          the clear and provides no privacy. The UE generates a null-scheme SUCI only for an
          unauthenticated emergency session, when the home network has configured it, or when the
          Home Network Public Key is not provisioned (the ME also falls back to it when the scheme
          priority list is not provisioned in the USIM). Second, where the SUCI is computed is the
          operator&apos;s choice: an indication stored on the USIM says whether the USIM or the ME
          calculates it, and the ME calculates it when the indication is absent. When the USIM
          calculates it, the USIM does not give the ME the key or scheme parameters. Even with a
          protection scheme, the Home Network Identifier (MCC and MNC) and the Routing Indicator are
          not concealed, so a captured SUCI hides only the subscriber part of the identity. To check
          a real deployment, read the protection scheme identifier in captured registration messages
          and the SUCI configuration on the USIM, rather than assuming that every SUCI is concealed.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
            <div className="type-block-title text-primary mb-2">
              Profile A (<InlineTooltip term="X25519">X25519</InlineTooltip>)
            </div>
            <div className="space-y-1 text-xs text-muted-foreground">
              <p>
                Curve25519 elliptic curve (<InlineTooltip term="ECDH">ECDH</InlineTooltip>)
              </p>
              <p>32 B public keys</p>
              <p>AES-128-CTR encryption</p>
              <p>HMAC-SHA-256 integrity</p>
              <p className="text-destructive font-medium pt-1">Quantum-vulnerable</p>
            </div>
          </div>
          <div className="bg-secondary/5 rounded-lg p-4 border border-secondary/20">
            <div className="type-block-title text-secondary mb-2">Profile B (P-256)</div>
            <div className="space-y-1 text-xs text-muted-foreground">
              <p>NIST secp256r1 curve (ECDH)</p>
              <p>33 B compressed ephemeral public key (point compression is mandatory)</p>
              <p>AES-128-CTR encryption</p>
              <p>HMAC-SHA-256 integrity</p>
              <p className="text-destructive font-medium pt-1">Quantum-vulnerable</p>
            </div>
          </div>
          <div className="bg-tertiary/5 rounded-lg p-4 border border-tertiary/20">
            <div className="type-block-title text-tertiary mb-2">Profile C (ML-KEM)</div>
            <div className="space-y-1 text-xs text-muted-foreground">
              <p>ML-KEM-768 lattice-based KEM</p>
              <p>1,184 B public keys</p>
              <p>AES-256-CTR encryption</p>
              <p>HMAC-SHA3-256 integrity</p>
              <p className="text-warning font-medium pt-1">
                Research/demo — not adopted in TS 33.501
              </p>
            </div>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-3">
          Profile C is not an adopted normative profile in the cited TS 33.501 Annex C, which
          defines the null scheme and Profiles A and B. The name comes from a research proposal
          (Khan, Purification & Chang, Information 2025, 16, 617), which uses ML-KEM (Kyber-512).
          The parameters on this card, including ML-KEM-768, and the hybrid (X25519 + ML-KEM) mode
          that this playground adds, are the playground&apos;s own, not the proposal&apos;s and not
          3GPP&apos;s.
        </p>
        <p className="text-xs text-muted-foreground mt-2">
          TS 33.501 reserves protection scheme identifiers 0x3–0xB for future standard schemes and
          leaves 0xC–0xF to the home operator&apos;s own schemes, today the only route in the
          specification to a post-quantum one. It caps the output of such a proprietary scheme at
          3000 octets plus the size of the input; a note says that limit was chosen to allow
          quantum-resistant schemes. ATIS, in its analysis &quot;Preparing 5G for the Quantum
          Era&quot;, recommends that 3GPP specify quantum-resistant key encapsulation (for example
          ML-KEM) for SUPI protection, with optional support for hybrid cryptography (for example
          ECIES with ML-KEM).
        </p>
        <SectionQuestions section="suci" />
      </section>

      {/* 5G-AKA Authentication */}
      <section data-section-id="aka" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Lock size={20} /> 5G-AKA Authentication
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          5G-AKA (Authentication and Key Agreement) provides mutual authentication between the
          subscriber and the network. At its core is a set of authentication functions that the
          operator chooses. A common example set is MILENAGE, which uses AES-128. Normal
          authentication uses five of its seven functions, computed from the subscriber key (K) and
          a random challenge (RAND). The message authentication code (f1) also takes a sequence
          number (SQN) and a management field (AMF):
        </p>
        <div className="text-sm space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-mono text-xs">f1</span>
            <span className="text-foreground/80">
              <strong className="text-primary">MAC-A</strong> — Network authentication token (USIM
              verifies the network is genuine)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-mono text-xs">f2</span>
            <span className="text-foreground/80">
              <strong className="text-primary">RES</strong> — Subscriber response from f2; for
              5G-AKA the phone (ME) derives RES* from it, and the network derives the expected
              response XRES*
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-mono text-xs">f3</span>
            <span className="text-foreground/80">
              <strong className="text-warning">CK</strong> — Cipher Key (128-bit, for encryption)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-mono text-xs">f4</span>
            <span className="text-foreground/80">
              <strong className="text-warning">IK</strong> — Integrity Key (128-bit, for message
              authentication)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-mono text-xs">f5</span>
            <span className="text-foreground/80">
              <strong className="text-success">AK</strong> — Anonymity Key (conceals the sequence
              number in AUTN, the network&apos;s authentication token, because that number could
              expose the user&apos;s identity and location)
            </span>
          </div>
        </div>
        <p className="text-foreground/80 leading-relaxed mt-3 text-sm">
          CK and IK feed the 5G key hierarchy:{' '}
          <code className="text-xs bg-muted px-1 rounded">KAUSF</code> (home network key){' '}
          {' \u2192 '}
          <code className="text-xs bg-muted px-1 rounded">KSEAF</code> (the anchor key for the
          serving network) {' \u2192 '}
          <code className="text-xs bg-muted px-1 rounded">KAMF</code> (key of the serving
          network&apos;s AMF), and from <code className="text-xs bg-muted px-1 rounded">KAMF</code>{' '}
          the NAS keys <code className="text-xs bg-muted px-1 rounded">KNASint / KNASenc</code> and
          the radio-layer key <code className="text-xs bg-muted px-1 rounded">KgNB</code> are each
          derived.
        </p>
        <SectionQuestions section="aka" />
      </section>

      {/* SIM Provisioning & Supply Chain */}
      <section data-section-id="provisioning" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Server size={20} /> SIM Provisioning &amp; Supply Chain
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          Before a subscriber can connect, their keys must be securely generated, written to the
          USIM, and delivered to the mobile operator. Disclosure of a subscriber&apos;s K can
          compromise that subscription&apos;s later authentication. The sequence below is an
          illustrative process, not a 3GPP-mandated manufacturing design; GSMA PQ.03 notes that key
          generation is often performed in a hardware security module (HSM) and that transport
          between the mobile operator (MNO) and the SIM card (UICC) vendor commonly uses TLS.
        </p>
        <div className="text-sm space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-mono text-xs">1.</span>
            <span className="text-foreground/80">
              <strong className="text-primary">Generate K</strong> — 128-bit subscriber key created
              under the operator/vendor&apos;s approved key-generation process (the owner and
              equipment depend on deployment)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-mono text-xs">2.</span>
            <span className="text-foreground/80">
              <strong className="text-primary">Compute OPc</strong> — A value derived from K and the
              operator&apos;s own constant OP (AES(K, OP) XOR OP), unique per SIM, so OP itself need
              not be stored on the card
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-mono text-xs">3.</span>
            <span className="text-foreground/80">
              <strong className="text-warning">Personalize USIM</strong> — Write K, OPc, and IMSI to
              the secure element
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-mono text-xs">4.</span>
            <span className="text-foreground/80">
              <strong className="text-warning">Encrypt for Transport</strong> — protect the
              provisioning record with a transport key established for the parties; this sample uses
              a temporary browser-local AES-GCM key
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-mono text-xs">5.</span>
            <span className="text-foreground/80">
              <strong className="text-success">Import at Operator</strong> — authenticated
              decryption and protected import of K; the sample validates an in-memory record and
              writes no subscriber database
            </span>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-3">
          For consumer eSIMs that declare compliance with GSMA SGP.24, the eUICC itself is subject
          to product security requirements. GSMA SGP.24 says the IC/hardware platform on which the
          eUICC is based shall be certified to Common Criteria protection profile PP-0084 or
          PP-0035. It also says eUICC security evaluations are expected to include the complete
          Target of Evaluation defined in GSMA SGP.25, the protection profile for eUICC software
          that BSI registers as BSI-CC-PP-0100.
        </p>
        <SectionQuestions section="provisioning" />
      </section>

      {/* Post-Quantum Threat to 5G */}
      <section data-section-id="quantum-threat" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Shield size={20} /> Post-Quantum Threat to 5G
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-3">
          Not all parts of 5G security are equally vulnerable to quantum computers. SUCI concealment
          relies on asymmetric cryptography (ECDH in Profile A/B), which a large-scale quantum
          computer running{' '}
          <InlineTooltip term="Shor's Algorithm">Shor&apos;s algorithm</InlineTooltip> could break.
          However, 5G-AKA authentication uses an algorithm set such as MILENAGE (built on AES-128)
          or TUAK — symmetric algorithms that Shor&apos;s algorithm does not break.{' '}
          <InlineTooltip term="Grover's Algorithm">Grover&apos;s algorithm</InlineTooltip> can only
          erode the effective key length of a symmetric cipher. The 128-NEA and 128-NIA ciphering
          and integrity algorithms used on the air interface are symmetric too, so Shor&apos;s
          algorithm does not break them. They contain no key exchange or signature that would need a
          post-quantum replacement.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          <div className="bg-destructive/5 rounded-lg p-3 border border-destructive/20">
            <div className="type-block-title text-status-error mb-1">Quantum-Vulnerable</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>SUCI Profile A (X25519 ECDH)</li>
              <li>SUCI Profile B (P-256 ECDH)</li>
              <li>
                <InlineTooltip term="Harvest Now, Decrypt Later">
                  &quot;Harvest now, decrypt later&quot;
                </InlineTooltip>{' '}
                risk
              </li>
            </ul>
          </div>
          <div className="bg-success/5 rounded-lg p-3 border border-success/20">
            <div className="type-block-title text-success mb-1">Quantum-Resistant</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>MILENAGE / 5G-AKA (AES-128)</li>
              <li>
                SIM provisioning: the AES encryption only. TLS/SFTP links and the Master Key
                transfer between operator and SIM vendor are not quantum-safe
              </li>
              <li>Profile C (ML-KEM lattice-based; research/demo, not adopted in TS 33.501)</li>
            </ul>
          </div>
        </div>
        <p className="text-foreground/80 leading-relaxed mb-4 text-sm">
          Profile C is an educational example of a post-quantum SUCI design. The research proposal
          replaces ECDH key agreement with ML-KEM (Kyber-512) encapsulation; this playground
          implements ML-KEM-768 and adds a hybrid transition mode (X25519 + ML-KEM-768) next to a
          pure PQC target mode. These parameter and combiner choices belong to this playground, not
          the research paper or an adopted 3GPP TS profile.
        </p>
        <p className="text-foreground/80 leading-relaxed mb-4 text-sm">
          Telecom bodies have published post-quantum guidance and specifications. The lesson&apos;s
          cited TS 33.501 PDF (Release 19, V19.7.0, August 2026) contains no post-quantum SUCI
          profile, and neither does the later Release 20 V20.3.0 (September 2026), so check the
          current approved text before deployment. GSMA&apos;s PQ.03 guidelines for telecom use
          cases present a phased approach to migration, and ETSI TS 103 744 covers quantum-safe
          hybrid key establishment. 3GPP has published its study of the transition, TR 33.703
          (V20.1.0, September 2026). It concludes that 3GPP should add at least one
          post-quantum-only and at least one hybrid SUCI profile, and leaves the algorithm details
          to that specification work. A Release 20 &quot;Post-quantum Cryptography Migration for
          SUCI&quot; work item is scheduled through 3 March 2027. A study conclusion is not yet a
          profile you can implement. This work is separate from TR 33.938, the inventory of
          cryptography used in 5G standalone specifications. See the{' '}
          <a
            href="https://portal.3gpp.org/desktopmodules/Specifications/SpecificationDetails.aspx?specificationId=4422"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline"
          >
            TR 33.703 status
          </a>{' '}
          and the{' '}
          <a
            href="https://portal.3gpp.org/desktopmodules/WorkItem/WorkItemDetails.aspx?workitemId=1130028"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline"
          >
            SUCI migration work item
          </a>
          . See the{' '}
          <a
            href="https://portal.3gpp.org/desktopmodules/Specifications/SpecificationDetails.aspx?specificationId=3169"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline"
          >
            current TS 33.501 version record
          </a>
          .
        </p>
        <div className="text-xs space-y-1 mb-4">
          <p className="font-bold text-foreground/80">
            Hybrid Mode Secret Combination (this playground&apos;s own construction)
          </p>
          <ul className="text-muted-foreground space-y-0.5 ml-3 list-disc">
            <li>
              <code>Z_ecdh</code> — X25519 ECDH shared secret (32 B)
            </li>
            <li>
              <code>Z_kem</code> — ML-KEM-768 encapsulated secret (32 B)
            </li>
            <li>
              <code>Z = SHA-256(Z_ecdh ‖ Z_kem)</code> — final 32 B shared secret
            </li>
          </ul>
          <p className="text-muted-foreground mt-1">
            This combiner is the playground&apos;s own simplified design. No 3GPP specification
            defines it, and this lesson cites no security analysis of it, so the playground shows
            the data flow of a hybrid, not evidence that Z stays secret when only one component is
            broken. NIST SP 800-227 (September 2025), Section 4.6.3, notes that a combiner that uses
            only the two shared secrets, K&nbsp;←&nbsp;KDF(K1,&nbsp;K2), does not preserve IND-CCA
            security (security against active attackers) whatever the KDF, and encourages combiners
            that do preserve it, for example one that also hashes the ciphertexts, encapsulation
            keys and a domain separator. SHA3-256 is applied separately inside the ANSI X9.63 KDF.
            Pure mode sets Z&nbsp;=&nbsp;Z_kem directly (no combination needed).
          </p>
        </div>
        <RoleButton
          emphasis="primary"
          onClick={onNavigateToSimulate}
          className="flex items-center gap-2 px-4 py-2 max-md:min-h-touch"
        >
          Try It in the Simulator <ArrowRight size={16} />
        </RoleButton>
        <SectionQuestions section="quantum-threat" />
      </section>

      <ReadingCompleteButton />
    </div>
  )
}
