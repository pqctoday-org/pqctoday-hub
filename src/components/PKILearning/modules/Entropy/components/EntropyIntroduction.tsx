// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import {
  Shuffle,
  FileText,
  Cog,
  TestTubes,
  ShieldCheck,
  Cpu,
  Atom,
  Shield,
  ArrowRight,
} from 'lucide-react'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { ResponsiveTable } from '@/components/ui/ResponsiveTable'
import { DRBG_MECHANISMS, RNG_COMPARISON, SP800_90A_REV2_STATUS } from '../utils/entropyConstants'
import { PQC_RANDOM_INPUTS, PQC_ERRATA_STATE } from '../utils/pqcRandomInputs'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { RoleButton } from '@/components/grammar'

interface EntropyIntroductionProps {
  onNavigateToWorkshop: () => void
}

export const EntropyIntroduction: React.FC<EntropyIntroductionProps> = ({
  onNavigateToWorkshop,
}) => {
  useSectionAnchors()

  return (
    <div className="space-y-6 w-full">
      {/* Section 1: Why Entropy Matters */}
      <section data-section-id="entropy" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Shuffle size={20} /> Why Entropy Matters
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-4">
          Cryptographic key generation and randomized operations depend on the quality of randomness
          used for keys, nonces, and initialization vectors. A perfectly designed algorithm cannot
          provide its claimed security strength when its random generator is predictable. The
          difference between &quot;secure&quot; and &quot;broken&quot; often comes down to{' '}
          <InlineTooltip term="Entropy">entropy</InlineTooltip> — the measure of true
          unpredictability in the bits that seed your cryptographic operations.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-muted/50 rounded-lg p-3 border border-border">
            <div className="text-sm font-bold text-status-error mb-1">Bad Entropy</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>
                Debian OpenSSL bug (2008): PID-only seeding left ~32,767 possible keys per key type,
                size and CPU architecture
              </li>
              <li>Predictable seeds lead to key recovery attacks</li>
              <li>Hardware failures (stuck-at) can produce constant output</li>
              <li>
                <span className="font-medium text-foreground">Stateful Signatures (LMS/XMSS):</span>{' '}
                Reusing key-generation randomness can create the same signing key twice;
                catastrophic failure occurs if cloned or rolled-back state reuses a one-time key or
                leaf index.
              </li>
            </ul>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 border border-border">
            <div className="text-sm font-bold text-primary mb-1">Good Entropy</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>
                Cryptographically secure generators (
                <InlineTooltip term="CSPRNG">CSPRNG</InlineTooltip>
                s): the operating system&apos;s, such as /dev/urandom, or the Web Crypto API&apos;s
                crypto.getRandomValues
              </li>
              <li>
                Processor RNG instructions: Intel RDRAND and Arm RNDR return DRBG output, Intel
                RDSEED returns conditioned seed values from the on-chip{' '}
                <InlineTooltip term="TRNG">TRNG</InlineTooltip> — none is raw noise
              </li>
              <li>Continuous health monitoring per SP 800-90B</li>
            </ul>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 border border-border">
            <div className="text-sm font-bold text-success mb-1">Design Options</div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>
                Add a second source only if you can show it is independent and say what an attacker
                can do
              </li>
              <li>Select an applicable SP 800-90C RBG construction</li>
              <li>Use the CMVP Entropy Source Validation process when validation is required</li>
            </ul>
          </div>
        </div>
        <SectionQuestions section="entropy" />
      </section>

      {/* Section 2: NIST SP 800-90 Family */}
      <section data-section-id="nist-sp-800-90-family" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <FileText size={20} /> NIST SP 800-90 Family
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-4">
          NIST&apos;s SP 800-90 series provides a complete framework for random number generation,
          from raw entropy sources to fully constructed Random Bit Generators (RBGs).
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          <div className="bg-muted/50 rounded-lg p-3 border border-border">
            <div className="text-sm font-bold text-primary mb-1">
              <InlineTooltip term="SP 800-90A">SP 800-90A</InlineTooltip>
            </div>
            <p className="text-xs text-muted-foreground">
              <InlineTooltip term="DRBG">DRBG</InlineTooltip> Mechanisms: Defines CTR_DRBG,
              Hash_DRBG, and HMAC_DRBG for stretching seed entropy into arbitrary-length random
              streams.
            </p>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 border border-border">
            <div className="text-sm font-bold text-primary mb-1">
              <InlineTooltip term="SP 800-90B">SP 800-90B</InlineTooltip>
            </div>
            <p className="text-xs text-muted-foreground">
              Entropy Sources: Methods for validating that physical and non-physical noise sources
              provide sufficient entropy. Includes health tests and estimation of{' '}
              <InlineTooltip term="Min-Entropy">min-entropy</InlineTooltip>, a measure of worst-case
              predictability.
            </p>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 border border-border">
            <div className="text-sm font-bold text-primary mb-1">
              <InlineTooltip term="SP 800-90C">SP 800-90C</InlineTooltip>
            </div>
            <p className="text-xs text-muted-foreground">
              RBG Constructions (final, September 2025): How to combine entropy sources with DRBGs
              into complete Random Bit Generators. Defines RBG1, RBG2, RBG3, and RBGC classes.
            </p>
          </div>
        </div>
        {/* Flow diagram */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
          <div className="bg-muted/50 rounded-lg px-3 py-2 border border-border text-center">
            <div className="font-bold text-foreground">Entropy Source</div>
            <div className="text-muted-foreground">(90B)</div>
          </div>
          <ArrowRight size={14} className="text-muted-foreground shrink-0" />
          <div className="bg-muted/50 rounded-lg px-3 py-2 border border-border text-center">
            <div className="font-bold text-foreground">Conditioning</div>
            <div className="text-muted-foreground">Optional, inside 90B (e.g. HMAC or hash)</div>
          </div>
          <ArrowRight size={14} className="text-muted-foreground shrink-0" />
          <div className="bg-muted/50 rounded-lg px-3 py-2 border border-border text-center">
            <div className="font-bold text-foreground">DRBG</div>
            <div className="text-muted-foreground">(90A)</div>
          </div>
          <ArrowRight size={14} className="text-muted-foreground shrink-0" />
          <div className="bg-primary/10 rounded-lg px-3 py-2 border border-primary/30 text-center">
            <div className="font-bold text-primary">Random Output</div>
            <div className="text-muted-foreground">RBG construction (90C)</div>
          </div>
        </div>
        <SectionQuestions section="nist-sp-800-90-family" />
      </section>

      {/* Section 3: DRBG Mechanisms (SP 800-90A) */}
      <section data-section-id="drbg" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Cog size={20} /> DRBG Mechanisms (SP 800-90A)
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-4">
          SP 800-90A defines approved DRBG mechanisms built on symmetric primitives: hash functions,
          HMAC and block ciphers. Engineering judgment, not a NIST statement: Shor's algorithm does
          not apply to these primitives, so a DRBG's resistance to quantum attack depends on the
          primitive and security strength chosen — Rev. 1 also lists three-key TDEA for CTR_DRBG,
          but SP 800-131A Rev. 2 disallows it after 2023; use AES.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-3">
          {DRBG_MECHANISMS.map((mech) => (
            <div key={mech.name} className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-bold text-primary">{mech.name}</span>
                <span className="type-small px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border">
                  {mech.section}
                </span>
              </div>
              <div className="text-xs text-muted-foreground mb-1">
                <span className="font-medium text-foreground/70">Basis:</span> {mech.basis}
              </div>
              <p className="text-xs text-muted-foreground mb-2">{mech.description}</p>
              <p className="text-xs text-muted-foreground">{mech.strengths}</p>
            </div>
          ))}
        </div>
        <div className="border-t border-border pt-3 mb-3">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="text-sm font-bold text-foreground">SP 800-90A Rev. 2</span>
            <span className="type-small px-1.5 py-0.5 rounded bg-warning/10 text-warning border border-warning/20 font-bold">
              {SP800_90A_REV2_STATUS.stage} — not a draft, not a standard
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {SP800_90A_REV2_STATUS.note}{' '}
            <a
              href={SP800_90A_REV2_STATUS.url}
              className="text-primary underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              NIST CSRC page
            </a>{' '}
            (status checked {SP800_90A_REV2_STATUS.checkedOn}).
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          <span className="font-medium text-foreground/70">Note:</span> SP 800-90A Rev. 1 (June
          2015) is the current final version. It specifies Hash_DRBG and HMAC_DRBG (§10.1) and
          CTR_DRBG (§10.2).
        </p>
        <SectionQuestions section="drbg" />
      </section>

      {/* Section 4: Entropy Testing (SP 800-90B) */}
      <section data-section-id="testing" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <TestTubes size={20} /> Entropy Testing (SP 800-90B)
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-4">
          SP 800-90B (2018) provides methods for validating that entropy sources produce sufficient
          randomness. Tests fall into two categories: continuous health tests that run during
          operation, and min-entropy estimators used during formal validation.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          {/* Health Tests */}
          <div className="bg-muted/50 rounded-lg p-4 border border-border">
            <div className="text-sm font-bold text-primary mb-2">Health Tests (Continuous)</div>
            <div className="space-y-3">
              <div>
                <div className="text-xs font-medium text-foreground/80 mb-1">
                  Repetition Count Test
                </div>
                <p className="text-xs text-muted-foreground">
                  Detects a noise source that gets stuck on one value (SP 800-90B §4.4.1). The test
                  signals a failure if a sample is repeated C or more times in a row, where the
                  cutoff C follows from the assessed min-entropy H and the false-positive
                  probability &alpha;.
                </p>
              </div>
              <div>
                <div className="text-xs font-medium text-foreground/80 mb-1">
                  Adaptive Proportion Test
                </div>
                <p className="text-xs text-muted-foreground">
                  Detects a large loss of entropy (SP 800-90B §4.4.2). It takes one sample, counts
                  it as 1, adds 1 each time that same value occurs within the next W&minus;1
                  samples, and signals a failure if the count reaches the cutoff C; then it starts a
                  new window with the next sample. W is 1,024 for a binary noise source and 512
                  otherwise.
                </p>
              </div>
            </div>
          </div>

          {/* Min-Entropy Estimation */}
          <div className="bg-muted/50 rounded-lg p-4 border border-border">
            <div className="text-sm font-bold text-primary mb-2">
              Min-Entropy Estimation (Validation)
            </div>
            <p className="text-xs text-muted-foreground mb-2">
              Min-entropy measures worst-case predictability per sample,{' '}
              <code className="type-small">H_min = &minus;log₂(max p_i)</code>, where max p_i is the
              probability of the most likely value. For sources whose samples are not independent
              and identically distributed (non-IID), SP 800-90B takes the conservative minimum
              across all applicable estimators.
            </p>
            <div className="space-y-2">
              <div>
                <div className="text-xs font-medium text-foreground/80 mb-1">Key Estimators</div>
                <ul className="text-xs text-muted-foreground space-y-1">
                  <li>Most Common Value</li>
                  <li>Collision</li>
                  <li>Markov</li>
                  <li>Compression</li>
                  <li>t-Tuple</li>
                  <li>Longest Repeated Substring</li>
                </ul>
              </div>
              <div>
                <div className="text-xs font-medium text-foreground/80 mb-1">Predictor Tests</div>
                <ul className="text-xs text-muted-foreground space-y-1">
                  <li>MultiMCW</li>
                  <li>Lag</li>
                  <li>MultiMMC</li>
                  <li>LZ78Y</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          <span className="font-medium text-foreground/70">Tool:</span> NIST provides an open-source
          C++ implementation (SP800-90B_EntropyAssessment) for running these tests on raw noise
          samples.
        </p>
        <p className="text-xs text-muted-foreground mt-2">
          <span className="font-medium text-foreground/70">Errata status:</span> Two errata for SP
          800-90B have been identified by NIST.{' '}
          <a
            href="https://csrc.nist.gov/pubs/sp/800/90/b/final"
            className="text-primary underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Review the current publication status
          </a>
          .
        </p>
        <SectionQuestions section="testing" />
      </section>

      {/* Section 5: CMVP ESV process */}
      <section data-section-id="esv" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <ShieldCheck size={20} /> CMVP Entropy Source Validation (ESV) Process
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-4">
          SP 800-90B sets the requirements an entropy source must meet. The certificate comes from
          NIST&apos;s Cryptographic Module Validation Program (CMVP): a testing lab accredited for
          entropy validation submits the source&apos;s SP 800-90B conformance justification, and
          CMVP issues an Entropy Validation Certificate.
        </p>

        {/* ESV Flow */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs mb-4">
          <div className="bg-muted/50 rounded-lg px-3 py-2 border border-border text-center">
            <div className="font-bold text-foreground">Accredited Lab</div>
            <div className="text-muted-foreground">Prepares evidence</div>
          </div>
          <ArrowRight size={14} className="text-muted-foreground shrink-0" />
          <div className="bg-muted/50 rounded-lg px-3 py-2 border border-border text-center">
            <div className="font-bold text-foreground">ESV Server</div>
            <div className="text-muted-foreground">Web API submission</div>
          </div>
          <ArrowRight size={14} className="text-muted-foreground shrink-0" />
          <div className="bg-muted/50 rounded-lg px-3 py-2 border border-border text-center">
            <div className="font-bold text-foreground">CMVP Review</div>
            <div className="text-muted-foreground">Is the justification sufficient?</div>
          </div>
          <ArrowRight size={14} className="text-muted-foreground shrink-0" />
          <div className="bg-primary/10 rounded-lg px-3 py-2 border border-primary/30 text-center">
            <div className="font-bold text-primary">Entropy Validation</div>
            <div className="text-muted-foreground">Certificate</div>
          </div>
        </div>

        <div className="border-t border-border pt-3">
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>
              Separate from a FIPS 140-3 module certificate. Since 7 November 2020 CMVP has required
              module submissions to include documentation justifying SP 800-90B conformance where
              applicable.
            </li>
            <li>
              <strong>Reusing an entropy-validation certificate:</strong> this means relying on
              existing validation evidence in another cryptographic module’s certification, not
              simply using the vendor’s software. “Reuse restricted to vendor” allows the same
              vendor to reuse the certificate when the entropy source meets the portability
              conditions, such as the environment and configuration, in its Public Use Document,
              which tells others how to use the source in a module. Another vendor needs written,
              signed permission from the certificate vendor’s named contact, and must still meet the
              applicable technical conditions. “Open for reuse” removes that specific permission
              requirement; it does not remove the technical conditions or allow another vendor to
              rebrand the validation as its own.{' '}
              <a
                href="https://csrc.nist.gov/csrc/media/Projects/cryptographic-module-validation-program/documents/fips%20140-3/FIPS-140-3-CMVP%20Management%20Manual.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline"
              >
                NIST CMVP Management Manual, §4.8.1
              </a>
            </li>
            <li>
              RBG constructions are a separate step: CMVP also issues Random Bit Generator
              Validation Certificates for SP 800-90C conformance; the guidance is IG D.T,
              Interpretation of SP 800-90C Requirements Within RBG Validations, published 20
              November 2026.
            </li>
            <li>NIST publishes no review duration. Do not plan around a fixed number of weeks.</li>
          </ul>
        </div>

        <div
          data-testid="ig-says-what"
          className="bg-primary/5 rounded-lg p-4 border border-primary/20 mt-4"
        >
          <h3 className="type-block-title mb-2 flex items-center gap-2">
            <FileText size={16} className="text-primary" /> Which IG says what
          </h3>
          <p className="text-xs text-foreground/80 mb-3">
            Start with these four sections of the FIPS 140-3 Implementation Guidance (IG), edition
            of 3 December 2026.
          </p>
          <ul className="text-xs text-foreground/80 space-y-2 mb-3">
            <li>
              <strong>
                Does my module need an entropy estimate? Which caveat (a limitation stated on the
                module&apos;s certificate) applies?
              </strong>{' '}
              IG 9.3.A, Entropy Caveats (last changed July 2024). It also says which module designs
              need an ESV certificate.
            </li>
            <li>
              <strong>How does a lab test a source? What must the certificate show?</strong> IG D.J,
              Entropy Estimation and Compliance with SP 800-90B (last changed November 2021).
            </li>
            <li>
              <strong>How does the CMVP read a particular SP 800-90B requirement?</strong> IG D.K,
              Interpretation of SP 800-90B Requirements (last changed April 2026).
            </li>
            <li>
              <strong>How is entropy counted when several sources seed one DRBG?</strong> IG D.O,
              Combining Entropy from Multiple Sources (last changed May 2021).
            </li>
          </ul>
          <p className="text-xs text-foreground/80">
            A lab submits a source through the ESV Server to receive an Entropy Validation
            Certificate. Validated sources are listed in the CMVP Entropy Source Validation search.
            ENT entries on module certificates are legacy: they mark entropy sources that were
            checked as part of a module submission, which is no longer accepted. Where D.J applies,
            new submissions need ESV.
          </p>
        </div>
        <SectionQuestions section="esv" />
      </section>

      {/* Section 6: TRNG vs QRNG */}
      <section data-section-id="qrng" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Cpu size={20} className="shrink-0" /> <InlineTooltip term="TRNG">TRNG</InlineTooltip> vs{' '}
          <Atom size={20} className="shrink-0" /> <InlineTooltip term="QRNG">QRNG</InlineTooltip>
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-4">
          &quot;Quantum&quot; describes a noise source; it is not evidence. A QRNG is judged by the
          same SP 800-90B requirements as any other entropy source, and SP 800-90B calls the noise
          source &quot;the root of security for the entropy source and for the RBG as a whole&quot;.
          What matters for either kind is the assessed min-entropy of its raw data and health tests
          that catch it failing.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 pr-3 text-xs font-bold text-foreground/80">
                  Property
                </th>
                <th className="text-left py-2 pr-3 text-xs font-bold text-primary">TRNG</th>
                <th className="text-left py-2 text-xs font-bold text-primary">QRNG</th>
              </tr>
            </thead>
            <tbody>
              {RNG_COMPARISON.map((row) => (
                <tr key={row.property} className="border-b border-border/50">
                  <td className="py-2 pr-3 text-xs font-medium text-foreground/70">
                    {row.property}
                  </td>
                  <td className="py-2 pr-3 text-xs text-muted-foreground">{row.trng}</td>
                  <td className="py-2 text-xs text-muted-foreground">{row.qrng}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted-foreground mt-3">
          <strong>NIST, BSI and ANSSI on quantum sources:</strong> NIST (SP 800-90B) and
          Germany&apos;s BSI (AIS 20/31) judge a quantum source like any other physical source: NIST
          requires a technical argument for its entropy and health tests, with a stochastic model
          optional, while BSI requires a stochastic model and online tests. BSI counts quantum RNGs
          as physical RNGs. France&apos;s ANSSI (PG-083) does not single out quantum sources: for
          any physical generator it requires algorithmic post-processing, a functional description
          and statistical tests, and recommends justifying its quality.
        </p>
        <p className="text-xs text-muted-foreground mt-2">
          A certificate covers the implementation and versions it lists, not a vendor&apos;s whole
          product line.
        </p>
        <SectionQuestions section="qrng" />
      </section>

      {/* Section 7: Combining Sources for PQC */}
      <section data-section-id="combining" className="glass-panel p-6 scroll-mt-20">
        <h2 className="type-section-title flex items-center gap-2 mb-3">
          <Shield size={20} /> Combining Sources for PQC
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-4">
          A hardware noise source does not depend on a hard mathematical problem, so a quantum
          computer does not break it the way it breaks RSA or elliptic-curve keys. That does not
          make it secure: it is only as good as the entropy it actually delivers, and that has to be
          assessed and monitored.
        </p>
        <p className="text-foreground/80 leading-relaxed mb-4">
          Combining sources can add assurance, but only under stated conditions:
        </p>
        <div className="border-t border-border pt-3 mb-4">
          <ul className="text-xs text-muted-foreground space-y-2">
            <li>
              <span className="font-medium text-foreground/70">Defense-in-depth:</span> A second
              source helps only if it is independent of the first. If one fails or is compromised,
              what is left is the entropy the other source actually delivers.
            </li>
            <li>
              <span className="font-medium text-foreground/70">SP 800-90C:</span> Specifies the
              RBG1, RBG2, RBG3 and RBGC constructions, which build RBGs from SP 800-90A DRBG
              mechanisms and SP 800-90B entropy sources
            </li>
            <li>
              <span className="font-medium text-foreground/70">XOR combination:</span> XOR of two
              independent inputs is at least as unpredictable as the stronger one. If the inputs are
              correlated, or an attacker can influence one of them, that guarantee is gone. For a
              certificate from NIST&apos;s Cryptographic Module Validation Program (CMVP), section
              D.O of the FIPS 140-3 Implementation Guidance (IG) says entropy sources can be
              combined only by concatenating their output strings, and IG D.K treats XOR of copies
              of a noise source as a digitization step that needs extra justification.
            </li>
            <li>
              <span className="font-medium text-foreground/70">Conditioning:</span> HMAC or hash
              conditioning can raise the entropy rate (entropy per bit) of its output by compressing
              a longer input, but it cannot add entropy. SP 800-90B assesses conditioned output from
              the entropy that went in.
            </li>
          </ul>
        </div>

        <div
          data-testid="pqc-random-inputs"
          className="bg-primary/5 rounded-lg p-4 border border-primary/20 mb-4"
        >
          <h3 className="type-block-title mb-2 flex items-center gap-2">
            <Atom size={16} className="text-primary" /> Random inputs in FIPS 203, 204 and 205
          </h3>
          <p className="text-xs text-foreground/80 mb-3">
            Random-input length is not security strength. A 32 B input does not by itself mean 256
            bits of entropy or a 256-bit RBG requirement: each standard sets the minimum RBG
            security strength per parameter set. Only the additional randomness used for hedged
            signing has no mandatory minimum strength; key generation does.
          </p>
          <p data-testid="pqc-length-example" className="text-xs text-foreground/80 mb-3">
            <strong>Example.</strong> ML-KEM-768 encapsulation uses a 32 B random input, but the
            length alone does not tell you whether the generator is suitable. FIPS 203 requires an
            approved random bit generator with at least 192-bit security strength for ML-KEM-768.
            Read the generator&rsquo;s documented strength and approval evidence rather than infer
            them from the output length. An algorithm test matching the expected output does not, by
            itself, establish that the randomness source meets its requirements.
          </p>
          <p data-testid="mldsa-two-inputs" className="text-xs text-foreground/80 mb-3">
            <strong>ML-DSA uses randomness for two different purposes.</strong> Creating the key
            pair uses a fresh 32 B seed (ξ) that must come from an approved random bit generator
            &mdash; for example, at least 192-bit strength for ML-DSA-65 (FIPS 204 §3.6.1). Signing
            in the default hedged mode combines a precomputed random value from the private key with
            an additional fresh 32 B value (rnd) that helps protect against side-channel and fault
            attacks. An approved generator is recommended, but other methods of generating fresh
            random values are allowed, with no numerical minimum strength; it must be generated
            inside the signing module (§5.4). Both inputs are 32 B long, but their generator
            requirements are not the same. The flexibility allowed for the signing input does not
            apply to key generation. The table below gives the rule for every parameter set.
          </p>
          <ResponsiveTable
            caption="Random input and RBG rule for each FIPS 203, 204 and 205 operation"
            testId="pqc-random-input-table"
            head={['Operation', 'Random input', 'Length', 'RBG rule', 'Source']}
            rows={PQC_RANDOM_INPUTS.map((row) => [
              row.operation,
              <>
                {row.inputs.map((input) => (
                  <code key={input} className="block text-primary font-mono">
                    {input}
                  </code>
                ))}
              </>,
              <span key="length" className="text-muted-foreground">
                {row.length}
              </span>,
              <span key="rule" className="text-muted-foreground">
                {row.ruleSummary}
                <span className="block mt-1 text-muted-foreground">{row.notes}</span>
              </span>,
              <span key="source" className="text-muted-foreground">
                {[...new Set(row.sources.map((src) => src.section))].map((section) => (
                  <span key={section} className="block">
                    {section}
                  </span>
                ))}
              </span>,
            ])}
          />
          <p className="type-small text-muted-foreground mt-3">
            Errata state checked {PQC_ERRATA_STATE.checkedOn}:{' '}
            {PQC_ERRATA_STATE.entries.map((entry, i) => (
              <React.Fragment key={entry.standard}>
                {i > 0 && ' '}
                <a
                  href={entry.url}
                  className="text-primary underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {entry.standard}
                </a>{' '}
                — {entry.state}
              </React.Fragment>
            ))}
          </p>
        </div>

        <RoleButton
          emphasis="primary"
          onClick={onNavigateToWorkshop}
          className="flex items-center gap-2"
        >
          Try It in the Workshop <ArrowRight size={16} />
        </RoleButton>
        <SectionQuestions section="combining" />
      </section>

      <ReadingCompleteButton />
    </div>
  )
}
