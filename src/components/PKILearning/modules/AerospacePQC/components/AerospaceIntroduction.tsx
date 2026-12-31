// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import {
  Rocket,
  Radio,
  Radiation,
  ShieldCheck,
  Scale,
  Clock,
  Truck,
  ArrowRight,
  AlertTriangle,
  Satellite,
  Plane,
} from 'lucide-react'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { LearnSection } from '@/components/PKILearning/common/LearnSection'
import { EstimateNote } from '@/components/ui/EstimateNote'
import { TagChip, RoleButton } from '@/components/grammar'
import { AerospaceSegmentBoundaryVisual, AvionicsPayloadByteBarVisual } from './AerospaceVisuals'

// -- Local CollapsibleSection ------------------------------------------------

// The local CollapsibleSection was replaced by the shared anchored
// LearnSection (2026-07-30): industry deep links now land on a section,
// and per-section reading is recorded instead of only the button below.

// -- Introduction Component --------------------------------------------------

interface IntroductionProps {
  onNavigateToWorkshop: () => void
}

export const AerospaceIntroduction: React.FC<IntroductionProps> = ({ onNavigateToWorkshop }) => {
  return (
    <div className="space-y-8 w-full">
      {/* -- Section 1: The Quantum Threat to Aerospace ----------------------- */}
      <LearnSection
        sectionId="quantum-threat"
        title="The Quantum Threat to Aerospace"
        icon={<Rocket size={24} className="text-primary" />}
        defaultOpen={true}
      >
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Aerospace is uniquely vulnerable to the quantum threat because its cryptographic systems
            must protect data across <strong>three segments</strong> with fundamentally different
            upgrade cadences &mdash; and because its equipment lifetimes span the entire PQC
            transition window. A 2025 CEAS Aeronautical Journal paper on post-quantum cryptography
            in avionics (Varner et al., &ldquo;Agile, post-quantum secure cryptography in
            avionics&rdquo;) states that long development times, certification delay and decades of
            operation make beginning the migration to post-quantum cryptography a particularly
            urgent need for avionics.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-status-success/10 rounded-lg p-4 border border-status-success/20">
              <h3 className="type-block-title mb-2 flex items-center gap-2">
                <Plane size={16} className="text-status-success" /> Ground Segment
              </h3>
              <p className="text-xs text-muted-foreground">
                ATC centers, ground stations, airline ops. Standard{' '}
                <InlineTooltip term="TLS">TLS</InlineTooltip>/IPsec stack. Patched in{' '}
                <strong>weeks</strong>. PQC migration via standard IT change management.
              </p>
            </div>
            <div className="bg-status-warning/10 rounded-lg p-4 border border-status-warning/20">
              <h3 className="type-block-title mb-2 flex items-center gap-2">
                <Plane size={16} className="text-status-warning" /> Airborne Segment
              </h3>
              <p className="text-xs text-muted-foreground">
                Avionics with RSA-2048 / ECDSA P-256 for nav database auth and SATCOM. Crypto
                libraries certified under <InlineTooltip term="DO-178C">DO-178C</InlineTooltip>.
                Fleet-wide PQC rollout:
                <strong> 5&ndash;10 years</strong>.
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                <strong>Loadable software:</strong> ARINC 835-2 (information report, December 2025)
                gives guidance on securing loadable software parts with digital signatures and
                public key infrastructure.
              </p>
            </div>
            <div className="bg-status-error/10 rounded-lg p-4 border border-status-error/20">
              <h3 className="type-block-title mb-2 flex items-center gap-2">
                <Satellite size={16} className="text-status-error" /> Space Segment
              </h3>
              <p className="text-xs text-muted-foreground">
                Many missions protect the space link with pre-loaded symmetric keys (CCSDS). Where
                RSA or ECDH key exchange is used on the link, recorded traffic is exposed to later
                decryption. Satellites <strong>cannot be physically accessed</strong> post-launch.
                Crypto must be provisioned pre-launch for 15&ndash;20 year GEO missions.
              </p>
            </div>
          </div>

          <div className="bg-status-error/10 rounded-lg p-4 border border-status-error/20">
            <div className="flex items-start gap-2">
              <AlertTriangle size={16} className="text-status-error shrink-0 mt-0.5" />
              <div>
                <h3 className="type-block-title mb-1">
                  Harvest now, decrypt later (HNDL): Satellite Command &amp; Telemetry
                </h3>
                <p className="text-xs text-muted-foreground">
                  Adversaries can intercept encrypted satellite command uplinks and telemetry
                  downlinks today. With a future <InlineTooltip term="CRQC">CRQC</InlineTooltip>,
                  they could decrypt them. Separately, a CRQC could forge commands to a satellite
                  that still trusts an RSA or ECDSA key, and so take control of it. A GEO satellite
                  launched in 2028 with RSA-2048 key exchange will still be operating in 2043, which
                  may be after a cryptographically relevant quantum computer exists.
                </p>
              </div>
            </div>
          </div>
        </div>
        <SectionQuestions section="quantum-threat" />
      </LearnSection>

      {/* -- Section 2: PQC Algorithm Sizes vs. Aviation Protocols ------------- */}
      <LearnSection
        sectionId="protocol-limits"
        title="PQC Algorithm Sizes vs. Aviation Protocol Limits"
        icon={<Radio size={24} className="text-primary" />}
      >
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Aviation communication protocols were designed with classical cryptography &mdash; or no
            cryptography at all. PQC signatures and key exchanges are tens of times larger than
            their classical counterparts, creating fundamental compatibility problems:
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 px-3 text-muted-foreground font-medium">
                    Protocol
                  </th>
                  <th className="text-right py-2 px-3 text-muted-foreground font-medium">
                    Max Payload
                  </th>
                  <th className="text-right py-2 px-3 text-muted-foreground font-medium">
                    <InlineTooltip term="ML-DSA">ML-DSA-65</InlineTooltip> Sig
                  </th>
                  <th className="text-right py-2 px-3 text-muted-foreground font-medium">Blocks</th>
                  <th className="text-left py-2 px-3 text-muted-foreground font-medium">Verdict</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border/50">
                  <td className="py-2 px-3 font-medium text-foreground">
                    <InlineTooltip term="ACARS">ACARS</InlineTooltip>
                  </td>
                  <td className="text-right py-2 px-3">220 B</td>
                  <td className="text-right py-2 px-3">3,309 B</td>
                  <td className="text-right py-2 px-3">16</td>
                  <td className="py-2 px-3">
                    <span className="text-status-error font-medium">Infeasible</span>
                  </td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="py-2 px-3 font-medium text-foreground">
                    <InlineTooltip term="CPDLC">CPDLC</InlineTooltip>
                  </td>
                  <td className="text-right py-2 px-3">1,024 B</td>
                  <td className="text-right py-2 px-3">3,309 B</td>
                  <td className="text-right py-2 px-3">4</td>
                  <td className="py-2 px-3">
                    <span className="text-status-warning font-medium">Marginal</span>
                  </td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="py-2 px-3 font-medium text-foreground">
                    <InlineTooltip term="ADS-B">ADS-B</InlineTooltip>
                  </td>
                  <td className="text-right py-2 px-3">7 B (14 B frame)</td>
                  <td className="text-right py-2 px-3">3,309 B</td>
                  <td className="text-right py-2 px-3">&mdash;</td>
                  <td className="py-2 px-3">
                    <span className="text-status-error font-medium">Infeasible</span>
                  </td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="py-2 px-3 font-medium text-foreground">ARINC 429</td>
                  <td className="text-right py-2 px-3">19 bits (4 B word)</td>
                  <td className="text-right py-2 px-3">3,309 B</td>
                  <td className="text-right py-2 px-3">&mdash;</td>
                  <td className="py-2 px-3">
                    <span className="text-status-error font-medium">Infeasible</span>
                  </td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="py-2 px-3 font-medium text-foreground">ARINC 664 / AFDX</td>
                  <td className="text-right py-2 px-3">Ethernet-class frames</td>
                  <td className="text-right py-2 px-3">3,309 B</td>
                  <td className="text-right py-2 px-3">3</td>
                  <td className="py-2 px-3">
                    <span className="text-status-success font-medium">Feasible</span>
                  </td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-medium text-foreground">MIL-STD-1553</td>
                  <td className="text-right py-2 px-3">64 B</td>
                  <td className="text-right py-2 px-3">3,309 B</td>
                  <td className="text-right py-2 px-3">&mdash;</td>
                  <td className="py-2 px-3">
                    <span className="text-status-error font-medium">Infeasible</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <AvionicsPayloadByteBarVisual />

          <p>
            Of these, only <strong>ARINC 664/AFDX</strong> (modern Ethernet-based avionics bus in
            A350, B787) comfortably accommodates PQC overhead; CPDLC is marginal. Legacy protocols
            require <strong>gateway-mediated PQC</strong>: a quantum-safe appliance terminates the
            legacy session and sends the traffic on through{' '}
            <InlineTooltip term="ML-KEM">ML-KEM</InlineTooltip>
            -protected channels. The link from the unchanged equipment to the gateway stays as it
            was.
          </p>

          <p>
            Algorithm selection matters enormously: <strong>LMS (H10/W4)</strong> signatures (2,512
            B in the one-level HSS format, RFC 8554) are 24% smaller than ML-DSA-65 (3,309 B): 2,512
            ÷ 3,309 = 0.76, though ML-DSA-44 (2,420 B) is smaller still. On bandwidth-constrained
            aviation links every PQC signature is large, and stateful hash-based signatures also
            require secure monotonic counters to prevent state reuse.
          </p>

          <p>
            <strong>Aviation data links today:</strong> A 2024 research paper (Dowling and
            Wimalasiri, IACR ePrint 2024/046) says that at the time of writing all CPDLC
            communications run over unencrypted and unauthenticated data links. It proposes two
            quantum-secure hybrid key exchange protocols for aircraft-to-ground links (PQAG-KEM and
            PQAG-SIG) as a research proposal with an implementation, not a deployed standard. ACARS
            message security is specified in ARINC 823 Part 1, though the same paper says this
            approach is rarely adopted by any major airlines. Several research proposals secure
            CPDLC over LDACS, a newer aeronautical data link.
          </p>

          <p>
            <strong>Satellite links:</strong> GSMA PQ.07 (Post Quantum Cryptography for
            Non-Terrestrial Networks, version 1.0, 4 February 2026) recommends starting the
            migration of legacy satellite systems with hybrid solutions that combine legacy and PQC
            keys. It says IPsec and DTLS tunnels for satellite IoT connections should integrate
            quantum-resistant key exchange such as ML-KEM, and advises watching CCSDS for
            PQC-related recommendations.
          </p>
        </div>
        <SectionQuestions section="protocol-limits" />
      </LearnSection>

      {/* -- Section 3: Radiation & Key Material Integrity -------------------- */}
      <LearnSection
        sectionId="radiation-integrity"
        title="Radiation & Cryptographic Key Material Integrity"
        icon={<Radiation size={24} className="text-primary" />}
      >
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Space electronics face{' '}
            <InlineTooltip term="Single-Event Upset">
              <strong>Single-Event Upsets (SEUs)</strong>
            </InlineTooltip>{' '}
            &mdash; radiation-induced bit flips that can corrupt data held in memory, including
            cryptographic keys and state. Spacecraft designers handle them with error correction,
            integrity checks, redundancy and recovery procedures.
          </p>

          <div className="bg-status-error/10 rounded-lg p-4 border border-status-error/20">
            <div className="flex items-start gap-2">
              <AlertTriangle size={16} className="text-status-error shrink-0 mt-0.5" />
              <div>
                <h3 className="type-block-title mb-1">
                  What a Bit Flip Does Depends on the Field and the Protection
                </h3>
                <p className="text-xs text-muted-foreground">
                  No algorithm family is immune, and none is uniformly fragile. The effect of one
                  flipped bit depends on <strong>which field it hits</strong>,{' '}
                  <strong>which operation</strong> uses that field, and{' '}
                  <strong>what protects it</strong>. In{' '}
                  <InlineTooltip term="ML-DSA">ML-DSA</InlineTooltip> signing, for example, the
                  private-key seed K only feeds the signature&apos;s masking randomness (FIPS 204,
                  Algorithm 7), so a flip there need not invalidate signatures, whereas a flip in
                  the secret vector s1 would be expected to make signatures fail verification (FIPS
                  204, Algorithm 8). A flip in ρ or tr would also be expected to make them fail,
                  because both are expanded or hashed. For s2 and t0 it depends on the size of the
                  change. A signer can catch signatures that fail by verifying its own output before
                  releasing it.
                </p>
              </div>
            </div>
          </div>

          <h3 className="type-block-title">Signer and Verifier Fault Models</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-status-success/10 rounded-lg p-4 border border-status-success/20">
              <h4 className="type-block-title mb-2">Verifier &mdash; Public Key and Code</h4>
              <p className="text-xs text-muted-foreground">
                A verifier holds <strong>public data</strong> and code, whatever the algorithm. A
                corrupted public key or trust anchor would be expected to make valid signatures
                fail, which is an availability problem, and the verifier can restore it by comparing
                it with a trusted digest or fetching it again. The case to protect with redundancy
                is a fault in the comparison logic itself.
              </p>
            </div>
            <div className="bg-status-warning/10 rounded-lg p-4 border border-status-warning/20">
              <h4 className="type-block-title mb-2">Signer &mdash; Private Key and State</h4>
              <p className="text-xs text-muted-foreground">
                A signer holds long-lived secret material: an ML-DSA private key is
                2,560&ndash;4,896 B (FIPS 204), and an LMS/XMSS signer also keeps a state counter
                that must never let a one-time key sign twice, because two signatures from one key
                could let an attacker forge (NIST SP 800-208). A corrupted or rolled-back counter is
                therefore a serious fault. Protect signer state with error-correcting (ECC) memory,
                integrity checks, redundant copies and a defined recovery path such as a
                pre-provisioned backup key. A Hamming code that corrects one flipped bit and detects
                two stores extra check bits: 8 per 64 data bits (12.5%) on NASA&apos;s TOMS
                recorder, 8 per 32 (25%) on SAMPEX.
              </p>
            </div>
          </div>

          <h3 className="type-block-title">Worked Example: Measured Verification Cost</h3>
          <p className="text-xs text-muted-foreground">
            Compare implementations of the same operation before selecting a processor. The
            published pqm4 measurements below use ML-DSA-44 verification on a NUCLEO-L4R5ZI
            development board (Cortex-M4), not a radiation-qualified flight computer. They provide a
            concrete implementation trade-off to reproduce on the mission target.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <caption className="text-left text-muted-foreground pb-2">
                Published speed run: 23 October 2026, 20 MHz, 100 executions; Arm GNU Toolchain
                15.3.Rel1, -O3, AIO=1, no LTO.
              </caption>
              <thead>
                <tr className="border-b border-border">
                  <th scope="col" className="text-left py-2 px-2">
                    Implementation
                  </th>
                  <th scope="col" className="text-right py-2 px-2">
                    Mean / observed max cycles
                  </th>
                  <th scope="col" className="text-right py-2 px-2">
                    Mean / max ms
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border/50">
                  <th scope="row" className="text-left py-2 px-2 font-medium">
                    m4f
                  </th>
                  <td className="text-right py-2 px-2">
                    <span className="block">1,420,317</span>
                    <span className="block">1,420,929</span>
                  </td>
                  <td className="text-right py-2 px-2">71.02 / 71.05</td>
                </tr>
                <tr>
                  <th scope="row" className="text-left py-2 px-2 font-medium">
                    m4fstack
                  </th>
                  <td className="text-right py-2 px-2">
                    <span className="block">3,259,593</span>
                    <span className="block">3,295,621</span>
                  </td>
                  <td className="text-right py-2 px-2">162.98 / 164.78</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">
            Time in ms = cycles / (20 × 1,000). For a fictional 100 ms crypto-only verification
            budget, the m4f observed maximum is below the budget; m4fstack exceeds it. An observed
            maximum over 100 executions is not a worst-case execution-time guarantee. Scheduling,
            message handling and other firmware work need their own budget.{' '}
            <a
              href="https://github.com/mupq/pqm4/blob/7a629261b9cb0c463ff4907255b092a6e2ff4ec4/results/speed/ml-dsa.md"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              Speed results and reproduction conditions
            </a>{' '}
            (measured source revision b6ec2a12).
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <caption className="text-left text-muted-foreground pb-2">
                Separate published stack run: 22 October 2026, one execution, source revision
                481b2e30; same board, compiler and build flags. These are not measurements of the
                speed run&apos;s binary.
              </caption>
              <thead>
                <tr className="border-b border-border">
                  <th scope="col" className="text-left py-2 px-2">
                    Implementation
                  </th>
                  <th scope="col" className="text-right py-2 px-2">
                    Verification stack bytes
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border/50">
                  <th scope="row" className="text-left py-2 px-2 font-medium">
                    m4f
                  </th>
                  <td className="text-right py-2 px-2">8,912</td>
                </tr>
                <tr>
                  <th scope="row" className="text-left py-2 px-2 font-medium">
                    m4fstack
                  </th>
                  <td className="text-right py-2 px-2">2,712</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">
            The lower-stack implementation trades speed for stack usage in these published runs.
            Stack bytes alone are not total RAM: account for keys, messages, static data, heap,
            interrupts and concurrent tasks.{' '}
            <a
              href="https://github.com/mupq/pqm4/blob/7a629261b9cb0c463ff4907255b092a6e2ff4ec4/results/stack/ml-dsa.md"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              Stack results and reproduction conditions
            </a>
            .
          </p>
          <p className="text-xs text-muted-foreground">
            For a RAD750, RAD5545, GR740 or VA416x0 design, request the exact board, algorithm
            parameter set, implementation revision, compiler and build flags. Use production
            measurement tools to record peak total RAM, linked flash size, latency distribution and
            timing margin on that target; exercise verification failures and recovery too. Keep
            radiation qualification and algorithm execution as separate acceptance questions. This
            comparison demonstrates how to make that decision without treating a clock or RAM
            specification as proof of algorithm support.
          </p>
        </div>
        <SectionQuestions section="radiation-integrity" />
      </LearnSection>

      {/* -- Section 4: Certification Cost of PQC Integration ----------------- */}
      <LearnSection
        sectionId="certification-cost"
        title="Certification Cost of PQC Crypto Library Integration"
        icon={<ShieldCheck size={24} className="text-primary" />}
      >
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Adding a PQC library to certified avionics software is not a simple dependency update.
            It triggers a formal recertification cycle under{' '}
            <InlineTooltip term="DO-178C">DO-178C</InlineTooltip>, the standard for airborne
            software, whose cost scales with the <strong>Design Assurance Level (DAL)</strong>:
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 px-3 text-muted-foreground font-medium">DAL</th>
                  <th className="text-left py-2 px-3 text-muted-foreground font-medium">
                    Failure Effect
                  </th>
                  <th className="text-left py-2 px-3 text-muted-foreground font-medium">
                    Test Coverage
                  </th>
                  <th className="text-left py-2 px-3 text-muted-foreground font-medium">
                    PQC Retrofit Cost
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border/50">
                  <td className="py-2 px-3 font-bold text-status-error">A</td>
                  <td className="py-2 px-3">Catastrophic</td>
                  <td className="py-2 px-3">MC/DC + decision + statement</td>
                  <td className="py-2 px-3">$5&ndash;20M, 18&ndash;36 mo</td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="py-2 px-3 font-bold text-status-warning">B</td>
                  <td className="py-2 px-3">Hazardous</td>
                  <td className="py-2 px-3">Decision + statement coverage</td>
                  <td className="py-2 px-3">$2&ndash;5M, 12&ndash;18 mo</td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="py-2 px-3 font-bold text-status-info">C</td>
                  <td className="py-2 px-3">Major</td>
                  <td className="py-2 px-3">Statement coverage</td>
                  <td className="py-2 px-3">$0.5&ndash;1M, 6&ndash;12 mo</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-bold text-muted-foreground">D/E</td>
                  <td className="py-2 px-3">Minor / No effect</td>
                  <td className="py-2 px-3">Requirements testing and reviews / None</td>
                  <td className="py-2 px-3">&lt;$500K, 3&ndash;6 mo</td>
                </tr>
              </tbody>
            </table>
            <EstimateNote
              className="mt-2"
              what="the certification cost and duration band per DAL level."
              basis="Order-of-magnitude figures from public avionics program experience; no certification authority publishes a tariff."
            />
          </div>

          <p>
            EASA&rsquo;s AMC 20-42 (airworthiness information security risk assessment) recognizes
            three EUROCAE/RTCA document pairs as acceptable means of compliance: ED-202A /{' '}
            <InlineTooltip term="DO-326A">DO-326A</InlineTooltip> (Airworthiness Security Process
            Specification), ED-203A / DO-356A (Airworthiness Security Methods and Considerations)
            and ED-204 / DO-355 (Information Security Guidance for Continuing Airworthiness, which
            covers security after the product enters service). Compliance with the AMC is not
            mandatory: an applicant may use an alternative means of compliance that EASA accepts.
            The assessment it describes applies to new products and to changes to a product.
          </p>

          <p>
            <strong>Clean-sheet vs. retrofit:</strong> A new aircraft program can design PQC in
            before its product is assessed. PQC added to a product already in service is a change to
            that product, and the AMC 20-42 assessment above applies to changes as well as to new
            products. Workshop Step 3 compares planning cost and timeline ranges for the two routes.
          </p>
        </div>
        <SectionQuestions section="certification-cost" />
      </LearnSection>

      {/* -- Section 5: Algorithm Selection Under Export Constraints ----------- */}
      <LearnSection
        sectionId="export-constraints"
        title="PQC Algorithm Selection Under Export Constraints"
        icon={<Scale size={24} className="text-primary" />}
      >
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Encryption in commercial IT also falls under US export rules (EAR), but aerospace can
            face the military rules (<InlineTooltip term="ITAR">ITAR</InlineTooltip>) as well.
            Together they restrict which PQC implementations can be shipped to which countries:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="glass-panel p-4">
              <h3 className="type-block-title mb-2">Military Crypto (ITAR)</h3>
              <p className="text-xs text-muted-foreground mb-2">
                USML Category XIII(b): PQC-enhanced COMSEC modules and related cryptographic
                equipment. A State Department license is the default for foreign transfers, even to
                NATO allies; narrow exemptions such as AUKUS (22 CFR 126.7) apply only if every
                condition is met.
              </p>
              <TagChip className="px-2 py-0.5 rounded border bg-status-error/15 text-status-error border-status-error/30">
                Per-Destination License
              </TagChip>
            </div>
            <div className="glass-panel p-4">
              <h3 className="type-block-title mb-2">Civil Crypto (EAR)</h3>
              <p className="text-xs text-muted-foreground mb-2">
                ECCN 5A002/5D002: PQC libraries in commercial avionics. License Exception ENC (15
                CFR 740.17) can cover civil deployments if its conditions are met; some items need a
                classification request to the US Bureau of Industry and Security (BIS) first.
              </p>
              <TagChip className="px-2 py-0.5 rounded border bg-status-warning/15 text-status-warning border-status-warning/30">
                License Exception Available
              </TagChip>
            </div>
          </div>

          <p>
            <strong>Sovereignty mandates</strong> compound the problem: countries set their own
            evaluation and approval rules for the cryptography in military platforms. An aircraft
            manufacturer may not be able to ship a single global PQC firmware build &mdash; each
            destination may require different algorithm configurations, key management regimes, and
            compliance evidence.
          </p>
        </div>
        <SectionQuestions section="export-constraints" />
      </LearnSection>

      {/* -- Section 6: Crypto Lifecycle Across Decades ----------------------- */}
      <LearnSection
        sectionId="crypto-lifecycle"
        title="Crypto Lifecycle Across Multi-Decade Equipment Life"
        icon={<Clock size={24} className="text-primary" />}
      >
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            The fundamental crypto challenge: aerospace equipment service lives (15&ndash;55 years)
            span the entire quantum transition. An aircraft delivered in 2025 with RSA-2048 may
            still be flying in 2055, which may be after a cryptographically relevant quantum
            computer exists.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 px-3 text-muted-foreground font-medium">
                    Platform
                  </th>
                  <th className="text-right py-2 px-3 text-muted-foreground font-medium">Life</th>
                  <th className="text-left py-2 px-3 text-muted-foreground font-medium">
                    Current Crypto
                  </th>
                  <th className="text-left py-2 px-3 text-muted-foreground font-medium">
                    PQC Upgrade Path
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border/50">
                  <td className="py-2 px-3 font-medium text-foreground">A350 XWB</td>
                  <td className="text-right py-2 px-3">30+ yr</td>
                  <td className="py-2 px-3">RSA-2048, ECDSA P-256</td>
                  <td className="py-2 px-3 text-status-success">Native PQC via AFDX</td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="py-2 px-3 font-medium text-foreground">737 MAX</td>
                  <td className="text-right py-2 px-3">30+ yr</td>
                  <td className="py-2 px-3">RSA-2048</td>
                  <td className="py-2 px-3 text-status-warning">Retrofit (partial AFDX)</td>
                </tr>
                <tr className="border-b border-border/50">
                  <td className="py-2 px-3 font-medium text-foreground">F-35</td>
                  <td className="text-right py-2 px-3">55+ yr</td>
                  <td className="py-2 px-3">Type 1 (classified)</td>
                  <td className="py-2 px-3 text-status-warning">Block upgrade + retrofit</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-medium text-foreground">GEO Satellite</td>
                  <td className="text-right py-2 px-3">15&ndash;20 yr</td>
                  <td className="py-2 px-3">AES-256; pre-loaded keys or RSA/ECDH</td>
                  <td className="py-2 px-3 text-status-error">
                    Master keys loaded pre-launch; session keys can be replaced over the air
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <AerospaceSegmentBoundaryVisual />

          <p>
            <strong>Crypto agility in aerospace</strong> means planning for algorithm transitions
            that will happen <em>during</em> equipment service life. Satellites must launch with
            crypto-agile firmware that can switch algorithms via software-defined radio updates.
            Aircraft need{' '}
            <InlineTooltip term="Line-Replaceable Unit">line-replaceable unit (LRU)</InlineTooltip>{' '}
            designs that allow crypto module replacement without re-certifying the entire avionics
            suite.
          </p>

          <p>
            <strong>Mixed-fleet interoperability:</strong> ATC data links must simultaneously serve
            a 2005 E-175 (ACARS-only, no PQC) and a 2030 A350 (full PQC). The solution is{' '}
            <strong>gateway-mediated PQC</strong>: ground-side appliances that bridge legacy
            sessions into quantum-safe channels on the ground side. A gateway protects the onward
            ground channel; the unchanged aircraft-to-ground hop stays unprotected until the
            aircraft itself is upgraded.
          </p>
        </div>
        <SectionQuestions section="crypto-lifecycle" />
      </LearnSection>

      {/* -- Section 7: Key Provisioning for Unreachable Platforms ------------- */}
      <LearnSection
        sectionId="key-provisioning"
        title="Key Provisioning for Unreachable Platforms"
        icon={<Truck size={24} className="text-primary" />}
      >
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Satellite key management is the most extreme cryptographic challenge in aerospace:
            master keys must be provisioned <strong>pre-launch</strong> and last the entire mission
            (15+ years for GEO), because nobody can reach the satellite. Session keys can be
            replaced over the air where the mission supports it (CCSDS 355.1-B-1).
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-status-warning/10 rounded-lg p-4 border border-status-warning/20">
              <h3 className="type-block-title mb-2">Pre-Launch Key Loading</h3>
              <p className="text-xs text-muted-foreground">
                PQC key pairs generated in ground HSMs and loaded into satellite crypto modules
                during integration. Multiple backup key sets provisioned for failover. Hash-based
                signature trees (LMS/XMSS) pre-computed with sufficient leaves (one-time signing
                keys, each usable once) for entire mission life.
              </p>
            </div>
            <div className="bg-status-error/10 rounded-lg p-4 border border-status-error/20">
              <h3 className="type-block-title mb-2">Over-the-Air Key Update</h3>
              <p className="text-xs text-muted-foreground">
                Software-defined radios allow limited crypto firmware updates. But updating the key
                exchange algorithm (RSA &rarr; ML-KEM) on orbit risks bricking the satellite if the
                update fails. <strong>No rollback possible</strong> for hardware crypto.
              </p>
            </div>
          </div>

          <p>
            <strong>HNDL timeline pressure (planning example):</strong> A satellite&rsquo;s key
            exchange is chosen before launch, so the key exchange of a satellite launched in 2028 is
            fixed during its development. If its command uplinks are recorded now and must stay
            confidential until a cryptographically relevant quantum computer exists, a
            classical-only key exchange would not protect them. This module gives no figure for the
            length of a satellite development cycle; when algorithm selection has to happen depends
            on the mission.
          </p>

          <p>
            <strong>If the satellite link is part of a National Security System (NSS)</strong>, NSA
            CNSA 2.0 applies (CNSA 2.0 FAQ, version 2.2). It replaces RSA and elliptic-curve
            algorithms with <strong>ML-KEM-1024</strong> and <strong>ML-DSA-87</strong> &mdash; not
            the ML-KEM-768 and ML-DSA-44/65 used in most examples in this module. CNSA 2.0
            algorithms are required in all new NSS acquisitions from 1 January 2027; NSS equipment
            and services that cannot support them must be phased out by 31 December 2030 unless an
            exception is granted; and their use is mandated by 31 December 2031, unless otherwise
            noted.
          </p>

          <p>
            For signing software and firmware, CNSA 2.0 also allows the hash-based signature schemes
            LMS and XMSS (NIST SP 800-208). It does not allow their multi-tree forms HSS and XMSS
            <sup>MT</sup> (so the HSS-format LMS size shown earlier is not the NSS form), and it
            does not approve SLH-DSA. The FAQ calls firmware signatures more urgent, because the
            algorithm that checks firmware is often hard to change later.
          </p>

          <p>
            For the implementation, the same FAQ says quantum-resistant algorithms should be
            implemented in NSS mission systems as NIAP-validated products, or in accordance with
            other implementation-specific guidance, and that this typically includes requiring
            cryptographic modules validated by the NIST Cryptographic Module Validation Program
            (CMVP).
          </p>

          <p>
            The supply chain matters too: PQC-signed component certificates can help check that
            parts are genuine.
          </p>
        </div>
        <SectionQuestions section="key-provisioning" />
      </LearnSection>

      {/* -- Reading Complete + Workshop CTA ----------------------------------- */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 glass-panel p-6">
        <ReadingCompleteButton />
        <RoleButton emphasis="primary" onClick={onNavigateToWorkshop} className="gap-2">
          Ready for Workshop <ArrowRight size={16} />
        </RoleButton>
      </div>
    </div>
  )
}
