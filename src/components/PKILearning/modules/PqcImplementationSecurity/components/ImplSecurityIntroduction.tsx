// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import {
  Cpu,
  Timer,
  ShieldAlert,
  Layers,
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { RoleButton } from '@/components/grammar'
import {
  ImplSecurityAssuranceLadderVisual,
  ImplSecurityDecisionTreeVisual,
} from './ImplSecurityVisuals'

interface ImplSecurityIntroductionProps {
  onNavigateToWorkshop: (step?: number) => void
}

export const ImplSecurityIntroduction: React.FC<ImplSecurityIntroductionProps> = ({
  onNavigateToWorkshop,
}) => {
  useSectionAnchors()

  return (
    <div className="space-y-8">
      {/* Educational Scope Banner */}
      <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm text-foreground/85">
        <div className="flex items-start gap-3">
          <Cpu size={18} className="mt-0.5 shrink-0 text-primary" />
          <div className="space-y-1">
            <p className="font-semibold text-foreground">
              Educational Scope &amp; Production Verification
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              This module uses simplified C code patterns, walkthrough traces, and illustrative
              order-of-magnitude cost profiles to teach side-channel and fault-injection defense
              decisions. Completing exercises here does not certify your cryptographic library,
              firmware, or hardware module — apply disassembly checks, timing harnesses, TVLA lab
              testing, and accredited FIPS 140-3 / EUCC evaluations to your real production builds.
            </p>
          </div>
        </div>
      </div>

      {/* Section 1: Constant-Time PQC Pitfalls */}
      <section
        data-section-id="constant-time-pqc"
        className="glass-panel p-6 space-y-4 scroll-mt-24"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 shrink-0">
            <Timer size={20} className="text-primary" />
          </div>
          <h2 className="type-section-title">1. Constant-Time Pitfalls in ML-KEM &amp; ML-DSA</h2>
        </div>

        <p className="text-sm leading-relaxed text-foreground/85">
          Passing <InlineTooltip term="ACVP">ACVP</InlineTooltip> known-answer tests verifies
          mathematical correctness of <InlineTooltip term="ML-KEM">ML-KEM</InlineTooltip> (FIPS 203)
          and <InlineTooltip term="ML-DSA">ML-DSA</InlineTooltip> (FIPS 204), but says nothing about
          whether execution time or cache behavior depends on secret keys. Lattice schemes introduce
          ways to leak that RSA and ECC do not have:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <h3 className="type-block-title">KyberSlash Division Timing (t / q)</h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Dividing secret-dependent intermediate values by <code>q = 3329</code> in{' '}
              <code>Compress_d</code> may compile to a variable-time division (<code>DIV</code>/
              <code>SDIV</code>), depending on the compiler, its options and the target. Replace
              divisions with a constant-time multiplication and shift (Barrett style) and check the
              compiled binary with disassembly gates in CI.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="type-block-title">ML-DSA Norm-Check Branches</h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              In FIPS 204 signing, it is safe to reveal which check failed (the limits on the
              largest absolute coefficient of z, r0 or ct0, written <code>||z||_∞</code>,{' '}
              <code>||r0||_∞</code> and <code>||ct0||_∞</code>) and at which coefficient, because
              each coefficient&rsquo;s rejection probability does not depend on the secret
              (Dilithium specification §5.5). What must not leak is the value or sign of the
              secret-dependent coefficient being tested, so compute the absolute value without a
              branch.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="type-block-title">Secret-Dependent Memory Indexing</h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Lookup tables indexed by secret noise or message bits expose cache-line access
              patterns to co-resident Prime+Probe or Flush+Reload attackers. Use bitsliced or
              arithmetic formulas (e.g., Hamming-weight subtraction for CBD sampling) or full-table
              constant-time scans.
            </p>
          </div>
        </div>

        <div className="space-y-1.5 text-xs text-muted-foreground">
          <p className="font-semibold text-foreground">
            What to Look for in Production Verification Tooling
          </p>
          <p>
            Look for automated binary disassembly checks banning secret-path division/branch
            instructions per target ISA, statistical timing harnesses (such as <code>dudect</code>),
            and dynamic taint checkers (<code>Timecop</code> / <code>ctgrind</code>).{' '}
            <strong>Limitation:</strong> A constant-time pass on one compiler version or CPU
            architecture does not carry over automatically when flags, compilers, or target ISAs
            change.
          </p>
        </div>
        <SectionQuestions section="constant-time-pqc" />
      </section>

      {/* Section 2: Fujisaki-Okamoto Transform & Implicit Rejection */}
      <section
        data-section-id="fo-implicit-rejection"
        className="glass-panel p-6 space-y-4 scroll-mt-24"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 shrink-0">
            <ShieldAlert size={20} className="text-primary" />
          </div>
          <h2 className="type-section-title">
            2. Fujisaki-Okamoto (FO) Transform &amp; Implicit Rejection
          </h2>
        </div>

        <p className="text-sm leading-relaxed text-foreground/85">
          Core lattice encryption (<code>K-PKE</code>) is only IND-CPA secure: an active attacker
          who can submit crafted ciphertexts and learn whether decryption succeeded can recover the
          long-term secret key. <InlineTooltip term="FIPS 203">FIPS 203</InlineTooltip> wraps{' '}
          <code>K-PKE</code> in the Fujisaki-Okamoto (FO) transform with{' '}
          <strong>implicit rejection</strong> to achieve IND-CCA2 security.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h3 className="type-block-title">How FIPS 203 ML-KEM.Decaps Protects Secret Keys</h3>
            <ul className="text-xs text-muted-foreground space-y-1.5 list-disc pl-4">
              <li>
                Decrypts ciphertext <code>c</code> to candidate message <code>m&prime;</code> and
                derives <code>(K&prime;, r&prime;) = G(m&prime; || h)</code>, where <code>h</code>{' '}
                is the hash of the encapsulation key stored in the decapsulation key.
              </li>
              <li>
                Always computes the pseudorandom fallback key <code>K̄ = J(z || c)</code> from the
                secret rejection seed <code>z</code> stored inside the decapsulation key.
              </li>
              <li>
                Re-encrypts <code>m&prime;</code> to <code>c&prime;</code> and compares all bytes of{' '}
                <code>c</code> and <code>c&prime;</code> in constant time (never early-exit{' '}
                <code>memcmp</code>).
              </li>
              <li>
                Uses a branchless conditional move (<code>cmov</code>) to return{' '}
                <code>K&prime;</code> on match or <code>K̄</code> on mismatch — with identical
                timing, identical memory pattern, and no error code.
              </li>
            </ul>
          </div>
          <div className="space-y-2">
            <h3 className="type-block-title">Why Explicit Errors Create Key-Recovery Oracles</h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Returning <code>ERR_INVALID_CIPHERTEXT</code>, skipping <code>J(z || c)</code> on
              valid inputs, or letting a wrapper API log a decapsulation mismatch exposes a
              plaintext-checking oracle. Similarly, failing to zeroize <code>m&prime;</code> and{' '}
              <code>r&prime;</code> leaves sensitive intermediates in stack or heap memory.
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground pt-1">
              <strong>Production check:</strong> Verify ACVP ML-KEM implicit-rejection vectors and
              run valid-vs-tampered timing differential tests across both the cryptographic library
              and the calling protocol wrapper (TLS, HPKE, or KMS API).
            </p>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-muted-foreground">
          FIPS 203 requires implicit rejection, forbids outputting the reject flag, and requires
          intermediate values to be destroyed. NIST SP 800-227 adds that cryptographic modules
          should resist timing attacks with constant-time code, which is why the comparison and the
          key selection must not branch.
        </p>
        <ImplSecurityDecisionTreeVisual />
        <SectionQuestions section="fo-implicit-rejection" />
      </section>

      {/* Section 3: Hardware Masking & Fault-Injection Defenses */}
      <section
        data-section-id="masking-and-faults"
        className="glass-panel p-6 space-y-4 scroll-mt-24"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 shrink-0">
            <Layers size={20} className="text-primary" />
          </div>
          <h2 className="type-section-title">
            3. Hardware Masking &amp; Fault-Injection Countermeasures
          </h2>
        </div>

        <p className="text-sm leading-relaxed text-foreground/85">
          On HSMs, smart cards, secure elements, and embedded MCUs where adversaries can capture
          power consumption or electromagnetic (EM) traces — or inject voltage/clock glitches and
          laser pulses — constant-time software alone is insufficient. Defense-in-depth combines{' '}
          <strong>masking</strong>, <strong>shuffling</strong>, and <strong>fault detection</strong>
          .
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h3 className="type-block-title">Linear vs. Non-Linear Masking Costs</h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Masking splits each secret into random shares. The Number Theoretic Transform (
              <code>NTT</code>) is linear over <code>Z_q</code>, so splitting polynomials into{' '}
              <code>d + 1</code> arithmetic shares scales roughly linearly. The real cost bottleneck
              lies in <strong>non-linear operations</strong>: Arithmetic-to-Boolean (
              <code>A2B</code>/<code>B2A</code>) conversions for ML-KEM compression and ML-DSA norm
              checks, plus the non-linear Chi (<code>χ</code>) step in <code>Keccak / SHAKE</code>{' '}
              (FIPS 202), which consumes substantial fresh, unpredictable randomness. Masking raises
              the cost of an attack but does not end it: lecture slides from the PROACT 2025
              training school report that masked, shuffled and higher-order masked implementations
              may still be vulnerable, so test the real device.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="type-block-title">Fault Injection on FIPS 204 &amp; FIPS 205</h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Passive masking does not prevent active faults. A glitch during ML-DSA signing can
              leak secret key material, and a fault in an{' '}
              <InlineTooltip term="SLH-DSA">SLH-DSA</InlineTooltip> (FIPS 205) hash computation can
              help an attacker forge signatures. <strong>Verifying before release</strong> catches
              only faults that make the signature invalid. It does not protect SLH-DSA (RFC 9814): a
              faulty signature can still verify. Instead, sign twice with the same randomness and
              compare the results: this is effective, but doubles the work. For ML-DSA, also check
              the secret nonce and use redundant computation, because some nonce faults produce
              signatures that verify. Random operation shuffling targets single-trace side-channel
              attacks.
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Use the default <strong>hedged</strong> signing, which mixes fresh randomness into
              each signature. The deterministic variant makes side-channel and especially fault
              attacks harder to stop (FIPS 204 §3.4, FIPS 205 §9.2).
            </p>
          </div>
        </div>
        <SectionQuestions section="masking-and-faults" />
      </section>

      {/* Section 4: TVLA, FIPS 140-3 & EUCC Certification Evidence */}
      <section
        data-section-id="tvla-and-certification"
        className="glass-panel p-6 space-y-4 scroll-mt-24"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 shrink-0">
            <Activity size={20} className="text-primary" />
          </div>
          <h2 className="type-section-title">
            4. Evaluation Evidence: TVLA, FIPS 140-3 &amp; EUCC
          </h2>
        </div>

        <p className="text-sm leading-relaxed text-foreground/85">
          Evaluating a PQC product requires distinguishing between{' '}
          <strong>leakage screening</strong>, <strong>module validation</strong>, and{' '}
          <strong>attack-potential certification</strong>:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <h3 className="type-block-title">TVLA (Welch’s t-Test, |t| &gt; 4.5)</h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Test Vector Leakage Assessment compares fixed vs. random input trace sets; exceeding{' '}
              <code>|t| &gt; 4.5</code> signals statistically significant leakage.{' '}
              <strong>Key caveat:</strong> TVLA detects leakage — it does not prove key-recovery
              exploitability by itself, and passing first-order univariate TVLA does not rule out
              higher-order, multivariate, or single-trace template attacks.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="type-block-title">FIPS 140-3 Non-Invasive Mitigation</h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Following the September 2026 transition of FIPS 140-2 to Historical status, new
              acquisitions rely on <InlineTooltip term="FIPS 140-3">FIPS 140-3</InlineTooltip>{' '}
              (ISO/IEC 19790), where NIST SP 800-140F currently lists “No additional requirements at
              this time” for non-invasive attack mitigation test metrics. So a certificate does not
              by itself show side-channel resistance: until SP 800-140F defines requirements, the
              FIPS 140-3 Implementation Guidance places such mechanisms under section 7.12
              (Mitigation of other attacks) of ISO/IEC 19790. Look for a claim there in the Security
              Policy, check PQC coverage, and ask for separate lab evidence.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="type-block-title">EUCC AVA_VAN.3 to AVA_VAN.5</h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Under the EU Cybersecurity Certification Scheme (EUCC, Commission Implementing
              Regulation (EU) 2024/482), products certified at assurance level &ldquo;high&rdquo;
              undergo independent vulnerability analysis at <code>AVA_VAN.3</code> to{' '}
              <code>AVA_VAN.5</code>. The hardware that must resist the strongest attackers is
              evaluated at 4 or 5. The result is bound strictly to the evaluated Target of
              Evaluation (TOE) firmware and silicon revision.
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-status-warning/40 bg-status-warning/10 p-4 space-y-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <AlertTriangle size={16} className="text-status-warning shrink-0" />
            <span>Core Evidence Rule: Unknown Never Means Low Exposure</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            A vendor claim of “side-channel resistant PQC” without trace counts, TVLA/attack
            reports, active FIPS 140-3 CMVP certificate IDs, or EUCC TOE version bindings must be
            recorded as <strong>Unverified / Evidence Gap</strong> — never as low risk.
          </p>
        </div>

        <ImplSecurityAssuranceLadderVisual />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <CheckCircle2 size={14} className="text-status-success shrink-0" />
            <span>
              Ready to inspect timing leaks, audit FO implicit rejection, and budget masking costs?
            </span>
          </div>
          <RoleButton emphasis="primary" dense onClick={() => onNavigateToWorkshop(0)}>
            Launch Workshop
            <ArrowRight size={14} className="ml-1.5" />
          </RoleButton>
        </div>
        <SectionQuestions section="tvla-and-certification" />
      </section>

      <ReadingCompleteButton />
    </div>
  )
}
