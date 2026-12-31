// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import { Link } from 'react-router'
import {
  ShieldAlert,
  KeyRound,
  Bug,
  Activity,
  Lock,
  Sigma,
  ShieldCheck,
  Scale,
  ArrowRight,
} from 'lucide-react'
import { RoleButton } from '@/components/grammar'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { LearnSection, useActiveLearnPath } from '@/components/PKILearning/common/LearnSection'
import { ReaderSubsection } from '@/components/PKILearning/common/ReaderSection'
import {
  BINANCE_AI_BRANCHES,
  BINANCE_INCIDENT_ATTRIBUTION,
  BINANCE_INCIDENT_IMPACT,
} from '../data/binanceAiBranches'
import { ClaimLine, ReadingNote } from './ClaimLine'
import { AICryptoAttackSurfaceDiagram } from './AICryptoAttackSurfaceDiagram'

interface Props {
  onNavigateToWorkshop: () => void
}

const TAKEAWAY_ROWS = [
  {
    layer: '1. Keys & secrets in software',
    delta:
      'Faster triage of stolen data and lures; malware that queries an open-weight LLM (PROMPTSTEAL) or on-host AI tools (QUIETVAULT); a largely AI-run espionage campaign that harvested credentials. Infostealers remain the primary bulk threat.',
    maturity: 'Reported (field & espionage) / Demonstrated (2021–23 code studies)',
    impact: 'High operational credential & token exposure today; zero math break.',
    defence:
      'Push protection, immediate revocation, short-lived OIDC workload identity, endpoint & HSM key isolation.',
    link: { label: 'Secrets Management (LM-022)', to: '/learn/secrets-management-pqc' },
  },
  {
    layer: '2. Implementation & protocol flaws',
    delta:
      'Frontier models complete multi-step cyber ranges and scan over 1,000 open-source projects (wolfSSL CVE-2026-5194 in builds with EdDSA or ML-DSA enabled, OpenSSL CVE-2026-45445, over 10,000 Glasswing partner findings); open-weight models trail by about 4–7 months, with removable safeguards.',
    maturity:
      'Demonstrated (CVEs/patches, AISI/CAISI ranges) / Reported (AI discovery provenance, Glasswing totals)',
    impact:
      'Immediate patching and maintainer-capacity pressure for PQC & classical crypto libraries (a two-week average to patch a high- or critical-severity bug found by Mythos Preview, as of May 2026; a 4.7-day median in Anthropic’s December 2026 data).',
    defence:
      'Reproducible PoCs, human-in-the-loop review, fast patch SLAs and capacity, call-site audits for direct FIPS APIs, planning for open-weight parity.',
    link: { label: 'Software Supply Chain PQC (LM-078)', to: '/learn/software-supply-chain-pqc' },
  },
  {
    layer: '3. Side channels',
    delta:
      'Profiled CNN/MLP deep learning defeats clock jitter (AES) and exploits Boolean-to-arithmetic (B2A) leakage in masked software Kyber-768 under physical lab capture + profiling devices.',
    maturity: 'Demonstrated (lab Cortex-M4 & smartcard)',
    impact: 'High evaluation impact for embedded software; requires physical or co-located access.',
    defence:
      'Higher-order masking, fresh randomness, hiding, and attack-based evaluation (SP 800-140F defines no mitigation metrics).',
    link: {
      label: 'PQC Implementation Security (LM-081)',
      to: '/learn/pqc-implementation-security',
    },
  },
  {
    layer: '4. KMS & HSM key policies',
    delta:
      'AI automating PKCS #11 / KMIP API search remains hypothesized (Tookan is classical model checking); IAM/token theft stays primary.',
    maturity: 'Hypothesized (AI delta) / Demonstrated (classical Tookan & padding oracles)',
    impact: 'Over-broad IAM and stolen authorized sessions remain the live control-plane exposure.',
    defence:
      'CKA_SENSITIVE, CKA_EXTRACTABLE=false, CKA_WRAP_WITH_TRUSTED, IAM policy separation, dual control, signed audit logs.',
    link: { label: 'HSM & PQC Operations (LM-015)', to: '/learn/hsm-pqc' },
  },
  {
    layer: '5. Mathematical cryptanalysis',
    delta:
      'Mythos Preview weakened HAWK, a signature candidate that was never standardized (withdrawn 29 Jul 2026), and sped up a meet-in-the-middle attack on 7-round AES-128 (2^105 chosen plaintexts); an internal Claude model produced an asymptotic quantum module-lattice algorithm (beyond 2^1000 quantum operations against ML-KEM-512/ML-DSA-44); separately, researchers at Anthropic and OpenAI reported undisclosed weaknesses in some deployed cryptography, found while testing unreleased models (5 Dec 2026; the models’ role is not stated).',
    maturity:
      'Demonstrated (HAWK, quantum lattice algorithm, reduced Speck, sparse LWE) / Reported (7r AES-128, 5 Dec statement)',
    impact:
      'No publicly reviewed practical break of FIPS 203, 204, 205 or full AES as of 2026-12-05 (the 5 Dec statement covers only the PQC standards); reinforces continued migration and algorithm diversity.',
    defence:
      'Continue FIPS 203–205 migration at the highest supportable security level, evaluate hybrids on different mathematical foundations, maintain CBOM crypto agility.',
    link: { label: 'Quantum Threats (LM-002)', to: '/learn/quantum-threats' },
  },
] as const

export const AICryptoAttacksIntroduction: React.FC<Props> = ({ onNavigateToWorkshop }) => {
  useActiveLearnPath()

  return (
    <div className="w-full space-y-6">
      {/* ── 1. two-threats ─────────────────────────────────────────────────── */}
      <LearnSection
        sectionId="two-threats"
        title="1. Two Threats That Now Interact: Quantum and AI — and the Capability Rubric"
        icon={<ShieldAlert size={20} className="text-primary" />}
        defaultOpen
      >
        <p className="text-muted-foreground">
          Organizations migrating to post-quantum cryptography face two threat models that now
          interact. A future cryptanalytically relevant quantum computer (CRQC) targets the
          underlying algebraic hardness of RSA, ECDSA, EdDSA, and ECDH via Shor&rsquo;s
          algorithm—the focus of{' '}
          <Link to="/learn/quantum-threats" className="text-primary hover:underline font-medium">
            Quantum Threats (LM-002)
          </Link>
          . In the evidence reviewed through <strong>2026-12-05</strong>, AI&rsquo;s near-term
          impact still sits in software secrets, implementation flaws, and lab side-channel
          evaluation. Field cases range from productivity help, through malware that prompts an
          open-weight model (PROMPTSTEAL), to a largely AI-run espionage campaign that harvested
          credentials; in the Binance incident covered in section 2, the three attack stages show no
          AI role, an unstated AI role, and an internal AI tool used as a springboard.
        </p>
        <p className="text-muted-foreground">
          The two threats now meet. An AI model produced a new quantum algorithm for some lattice
          problems, impractical against ML-KEM and ML-DSA (AI-6.8). AI-laboratory researchers also
          report undisclosed weaknesses in some deployed cryptography, while stating that
          NIST&rsquo;s post-quantum standards are not affected (AI-6.9).
        </p>

        <ClaimLine id="AI-1.1" chip="Quantum vs PQC Standards Baseline" />

        <h3 className="type-block-title">How fast the capability moves</h3>
        <p className="text-sm text-muted-foreground">
          Government evaluators now measure whole intrusions, not single tasks. Frontier models
          complete multi-step attack ranges end to end, and leading open-weight models follow within
          months, with safeguards that can be removed. That pace shapes every layer below: the time
          between a capability appearing and attackers having it is shrinking.
        </p>
        <ClaimLine id="AI-1.2" chip="Frontier Cyber Ranges (UK AISI)" />
        <ClaimLine id="AI-1.3" chip="Open-Weight Lag: 4–7 Months" />

        <AICryptoAttackSurfaceDiagram />

        <ReadingNote title="How this module evaluates every AI capability claim">
          <p>
            Every result in this module is tagged as <strong>demonstrated</strong> (published result
            with exact setting and limits), <strong>reported</strong> (named organization reports it
            happened), or <strong>hypothesized</strong> (analyst or synthesis view, never stated as
            fact), and separates <em>discovery</em>, <em>reproduction</em>, <em>patch</em>,{' '}
            <em>successful exploitation</em>, and <em>independent replication</em> (vendor triage
            alone is not independent replication). This module covers AI attacking cryptography; the
            reverse direction—protecting AI systems with PQC—is taught in{' '}
            <Link to="/learn/ai-security-pqc" className="text-primary hover:underline">
              AI Security &amp; PQC (LM-033)
            </Link>
            .
          </p>
        </ReadingNote>
        <SectionQuestions section="two-threats" />
      </LearnSection>

      {/* ── 2. keys-in-software ────────────────────────────────────────────── */}
      <LearnSection
        sectionId="keys-in-software"
        title="2. Keys & Secrets in Software (Operational Evidence First)"
        icon={<KeyRound size={20} className="text-primary" />}
      >
        <p className="text-muted-foreground">
          Software keys leak from source repositories and commit history, configuration and
          environment files, unstructured logs, crash dumps, CI/CD runner secrets, developer
          workstations, and unencrypted backups (see{' '}
          <Link to="/learn/secrets-management-pqc" className="text-primary hover:underline">
            Secrets Management &amp; PQC (LM-022)
          </Link>{' '}
          and{' '}
          <Link to="/learn/software-supply-chain-pqc" className="text-primary hover:underline">
            Software Supply Chain PQC (LM-078)
          </Link>
          ). Most observed incident telemetry shows AI providing incremental productivity gains in
          lures, scripting, and local file enumeration. Two reports go further: malware that queries
          an open-weight model for commands in live operations, and an espionage campaign in which
          AI ran most of the work, including credential harvesting. Neither breaks a cryptographic
          algorithm; both steal the secrets that keys depend on.
        </p>

        <h3 className="type-block-title">
          Headline vs Incident Detail: Cloud Threat Horizons H1 2026
        </h3>
        <p className="text-sm text-muted-foreground">
          Reading both the executive headline and the technical phase breakdown prevents attributing
          an entire intrusion chain to an LLM:
        </p>
        <ClaimLine id="AI-2.5" chip="Headline vs Detail" />

        <h3 className="type-block-title">
          Binance 29 October 2026 Incident: Three Separate Branches
        </h3>
        <p className="text-sm text-muted-foreground">
          {BINANCE_INCIDENT_IMPACT.totalImpactedUsdDisplay} was impacted (
          {BINANCE_INCIDENT_IMPACT.frozenOrInterceptedUsdDisplay} frozen or intercepted).{' '}
          {BINANCE_INCIDENT_ATTRIBUTION.separationNote}
        </p>

        <div className="space-y-2">
          {BINANCE_AI_BRANCHES.map((branch) => (
            <div
              key={branch.stageId}
              className="p-3 rounded-lg bg-card border border-border text-xs space-y-1"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-foreground">
                  {branch.stage.dateDisplay}: {branch.stage.title}
                </span>
                <span className="px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/30 font-semibold">
                  AI role in this stage: {branch.causalRole}
                </span>
              </div>
              <p className="text-muted-foreground">{branch.stage.summary}</p>
            </div>
          ))}
        </div>

        <ClaimLine id="AI-2.4a" />
        <ClaimLine id="AI-2.4b" />
        <ClaimLine id="AI-2.4c" />

        <h3 className="type-block-title">
          Infostealers, Threat-Intel Telemetry &amp; Social-Engineering Fraud
        </h3>
        <ClaimLine id="AI-2.1" chip="Infostealer Baseline (Non-AI)" />
        <ClaimLine id="AI-2.2a" />
        <ClaimLine id="AI-2.2b" />
        <ClaimLine id="AI-2.2c" chip="Landing Page Only" />
        <ClaimLine id="AI-2.3" />

        <h3 className="type-block-title">
          Malware That Prompts a Model &amp; AI-Run Credential Harvesting
        </h3>
        <p className="text-sm text-muted-foreground">
          QUIETVAULT appears both here and in the Threat Horizons claim above (AI-2.5): it is the
          same malware family, described by two Google reports.
        </p>
        <ClaimLine id="AI-2.7" chip="PROMPTSTEAL (Open-Weight LLM in Live Malware)" />
        <ClaimLine id="AI-2.8" chip="AI-Run Espionage (80–90%)" />

        <h3 className="type-block-title">
          AI-Written Insecure Cryptographic Code (Primary-Source Attribution)
        </h3>
        <p className="text-sm text-muted-foreground">
          Two foundational empirical studies predate FIPS 203–205 (August 2024); extrapolating them
          to PQC API misuse is <strong>ANALYSIS</strong> as of 2026-12-05. Notice also an important
          primary-source boundary: Pearce et al. cites OpenAI&rsquo;s Codex technical report
          Appendix G.3 for short RSA keys and AES-ECB mode, while Pearce&rsquo;s own 89-scenario
          benchmark evaluated CWE Top 25 weaknesses (including CWE-522 weak hashing and CWE-798
          hard-coded credentials), and Perry et al. directly evaluated Python symmetric crypto and
          ECDSA signing with <code>code-davinci-002</code> (printed as{' '}
          <code>codex-davinci-002</code> in the paper).
        </p>
        <ClaimLine id="AI-2.6a" />
        <ClaimLine id="AI-2.6b" />
        <SectionQuestions section="keys-in-software" />
      </LearnSection>

      {/* ── 3. finding-flaws ───────────────────────────────────────────────── */}
      <LearnSection
        sectionId="finding-flaws"
        title="3. Finding Implementation & Protocol Flaws in Cryptographic Code"
        icon={<Bug size={20} className="text-primary" />}
      >
        <p className="text-muted-foreground">
          The most concrete near-term AI delta for defenders is AI-assisted vulnerability scanning
          of real C/C++ cryptographic libraries. Two 2026 CVEs—wolfSSL <code>CVE-2026-5194</code>{' '}
          and OpenSSL <code>CVE-2026-45445</code>—demonstrate real defects patched before known
          in-the-wild exploitation, while generic discovery benchmarks (Big Sleep, DARPA AIxCC,
          OSS-Fuzz) show both real bug discovery and the continuing need for fuzzers and human
          triage. Note that wolfSSL <code>CVE-2026-5194</code> affects ECC/ECDSA verification in
          builds where EdDSA or ML-DSA is also enabled—it is a library-code defect, not a
          mathematical flaw in ML-DSA. At scale, discovery now outpaces patching: maintainers, not
          scanners, set the pace.
        </p>

        <ClaimLine id="AI-3.1a" chip="EdDSA / ML-DSA-Enabled Build Defect" />
        <ClaimLine id="AI-3.1b" />
        <ClaimLine id="AI-3.3" chip="Generic Discovery Benchmarks" />
        <ClaimLine id="AI-3.5" chip="Discovery at Scale vs Patch Capacity" />

        <ReadingNote title="Conceptual protocol baseline: PKCS #1 v1.5 padding oracles">
          <p>
            Classic protocol and implementation bug classes—nonce reuse, missing length/OID checks,
            weak RNG seeding, smart-contract validation errors, and padding oracles—remain the
            primary target surface. Bleichenbacher&rsquo;s 1998 attack illustrates why a 1-bit
            oracle breaks PKCS #1 v1.5 decryption conceptually (FIPS 203 guards ML-KEM decapsulation
            against chosen ciphertexts with the Fujisaki–Okamoto transform and implicit rejection,
            which implementations still have to make side-channel resistant); no query construction
            is taught here.
          </p>
        </ReadingNote>
        <ClaimLine id="AI-3.4" chip="Conceptual Classical Baseline" />
        <SectionQuestions section="finding-flaws" />
      </LearnSection>

      {/* ── 4. side-channels ───────────────────────────────────────────────── */}
      <LearnSection
        sectionId="side-channels"
        title="4. AI-Enhanced Side-Channel Analysis (Profiled vs Non-Profiled)"
        icon={<Activity size={20} className="text-primary" />}
      >
        <p className="text-muted-foreground">
          Deep-learning side-channel attacks (DL-SCA) automate feature alignment and higher-order
          combination on power or electromagnetic traces, but their threat model remains physically
          bounded. <strong>Profiled</strong> attacks require physical lab access to an identical
          profiling device (or multiple profiling boards) to train the model before attacking a
          target device; <strong>non-profiled</strong> deep-learning attacks eliminate the
          profiling-device requirement, yet still require physical or co-located trace capture from
          the target device. Masking, TVLA, KyberSlash, and EUCC AVA_VAN evaluation are covered in{' '}
          <Link
            to="/learn/pqc-implementation-security"
            className="text-primary hover:underline font-medium"
          >
            PQC Implementation Security (LM-081)
          </Link>
          .
        </p>

        <ClaimLine id="AI-4.1" chip="Profiled CNN vs Jitter" />
        <ClaimLine id="AI-4.2" chip="Profiled MLP vs Masked Kyber-768" />
        <ClaimLine id="AI-4.6" chip="Non-Profiled DL-SCA" />
        <ClaimLine id="AI-4.3" chip="Classical Baseline (Linked to LM-081)" />
        <ClaimLine id="AI-4.4" chip="Lattice SCA/Fault Survey" />
        <ClaimLine id="AI-4.5" chip="CMVP / FIPS 140-3 IG Scope" />
        <ClaimLine id="AI-4.7" chip="SP 800-140F Caveat" />
        <SectionQuestions section="side-channels" />
      </LearnSection>

      {/* ── 5. kms-hsm-attacks ─────────────────────────────────────────────── */}
      <LearnSection
        sectionId="kms-hsm-attacks"
        title="5. KMS, HSM & Key-Policy Attacks (Control Plane First)"
        icon={<Lock size={20} className="text-primary" />}
      >
        <p className="text-muted-foreground">
          In production key management, attackers target the management plane first: stolen IAM
          sessions, over-broad workload tokens, key-policy mutation, backup/restore abuse, missing
          wrapping-key separation, bypassed dual control, and unverified audit logs. Core HSM and
          KMS architecture are taught in{' '}
          <Link to="/learn/hsm-pqc" className="text-primary hover:underline">
            HSM &amp; PQC Operations (LM-015)
          </Link>{' '}
          and{' '}
          <Link to="/learn/kms-pqc" className="text-primary hover:underline">
            KMS &amp; PQC Key Management (LM-016)
          </Link>
          ; AI-agent wallet scoping is taught in{' '}
          <Link to="/learn/custody-threats-controls" className="text-primary hover:underline">
            Custody Threats &amp; Controls (LM-083)
          </Link>{' '}
          (optional further reading).
        </p>

        <ClaimLine id="AI-5.1" chip="Formal Model Checking (Not AI)" />
        <ClaimLine id="AI-5.5" chip="Classical Unwrap Padding Oracle" />
        <ClaimLine id="AI-5.2" chip="PKCS #11 v3.2 Controls" />
        <ClaimLine id="AI-5.3" chip="Managed HSM vs Cloud HSM Audit Logs" />
        <ClaimLine id="AI-5.4" chip="Hypothesized AI Delta (As-of 2026-12-05)" />
        <SectionQuestions section="kms-hsm-attacks" />
      </LearnSection>

      {/* ── 6. ai-cryptanalysis ────────────────────────────────────────────── */}
      <LearnSection
        sectionId="ai-cryptanalysis"
        steps
        title="6. AI-Enhanced Mathematical Cryptanalysis & Its Parameter Bounds"
        icon={<Sigma size={20} className="text-primary" />}
      >
        <ReaderSubsection
          subsectionId="ai-cryptanalysis-hawk-withdrawn-29-jul-2026"
          title="HAWK (Withdrawn 29 Jul 2026)"
          className="space-y-4"
        >
          <p className="text-muted-foreground">
            Mathematical cryptanalysis with LLMs and neural networks has expanded quickly: an
            unstandardized signature candidate (HAWK, withdrawn), reduced-round and sparse-secret
            academic benchmarks, an asymptotic quantum algorithm for certain module-lattice problems
            formally checked in Lean 4. Separately, in a 5 Dec 2026 statement, researchers at
            Anthropic and OpenAI reported undisclosed weaknesses in some of the cryptography that
            protects the internet, found while testing unreleased models; the statement does not say
            what role the models played. Yet as of <strong>2026-12-05</strong> no reviewed
            AI-discovered classical or quantum attack practically breaks standardized FIPS 203
            (ML-KEM), FIPS 204 (ML-DSA), FIPS 205 (SLH-DSA), or full-round AES, and the 5 Dec
            statement says NIST&rsquo;s post-quantum standards are not affected. Every result below
            separates mathematical status from AI discovery provenance, states round or parameter
            bounds, and flags where details are withheld.
          </p>
          <ClaimLine id="AI-6.0a" chip="HAWK (Withdrawn 29 Jul 2026)" />
          <ClaimLine id="AI-6.0b" chip="7 of 10 Rounds AES-128" />
          <ClaimLine id="AI-6.1" chip="Neural Distinguishers (Speck32/64)" />
        </ReaderSubsection>
        <ReaderSubsection
          subsectionId="ai-cryptanalysis-salsa-abstract-bounded"
          title="SALSA (from the paper’s abstract only)"
          className="space-y-4"
        >
          <ClaimLine id="AI-6.2" chip="SALSA (from the paper’s abstract only)" />
          <ClaimLine id="AI-6.6" chip="PICANTE, VERDE & SALSA FRESCA" />
          <ClaimLine id="AI-6.3" chip="LWE Benchmarking (Sparse Secrets)" />
        </ReaderSubsection>
        <ReaderSubsection
          subsectionId="ai-cryptanalysis-quantum-lattice-and-dec-5-statement"
          title="Quantum Lattice Algorithm & the 5 Dec Statement"
          className="space-y-4"
        >
          <ClaimLine id="AI-6.8" chip="Asymptotic Quantum Lattice Algorithm" />
          <ClaimLine id="AI-6.9" chip="Undisclosed Weaknesses (5 Dec 2026)" />
        </ReaderSubsection>
        <ReaderSubsection
          subsectionId="ai-cryptanalysis-classical-lattice-baseline"
          title="Classical Lattice Baseline"
          className="space-y-4"
        >
          <ClaimLine id="AI-6.5" chip="Classical Lattice Baseline" />
          <ClaimLine id="AI-6.7" chip="Search Protocol" />
          <ClaimLine id="AI-6.4" chip="Bounded Negative Finding" />
        </ReaderSubsection>
        <SectionQuestions section="ai-cryptanalysis" />
      </LearnSection>

      {/* ── 7. defenses ────────────────────────────────────────────────────── */}
      <LearnSection
        sectionId="defences"
        steps
        title="7. Defenses, Verification Boundaries & PQC Migration Hygiene"
        icon={<ShieldCheck size={20} className="text-primary" />}
      >
        <ReaderSubsection
          subsectionId="defences-pqc-migration-discipline"
          title="PQC Migration Discipline"
          className="space-y-4"
        >
          <p className="text-muted-foreground">
            Because what AI mostly changes in the near term is leaked software secrets, high-volume
            implementation-bug discovery, and physical side-channel evaluation—while the late-2026
            mathematical disclosures reinforce rather than overturn NIST&rsquo;s post-quantum
            standards—defenses combine high-assurance engineering with firmer PQC migration
            discipline. Keep migrating to FIPS 203–205, choose the highest security level each
            application can support, evaluate hybrids built on different mathematical foundations,
            and maintain a Cryptographic Bill of Materials via{' '}
            <Link to="/learn/cbom" className="text-primary hover:underline">
              CBOM (LM-060)
            </Link>{' '}
            so libraries and algorithms can be swapped quickly. Plan for attackers gaining
            frontier-level tools sooner, since open-weight models trail the frontier by months.
          </p>
          <ClaimLine id="AI-7.7" chip="Highest Supportable Level + Hybrids" />
          <ClaimLine id="AI-7.9" chip="Open-Weight Parity (Hypothesized)" />
        </ReaderSubsection>
        <ReaderSubsection
          subsectionId="defences-verification-boundaries"
          title="Verification Boundaries"
          className="space-y-4"
        >
          <p className="text-muted-foreground">
            Pair human-in-the-loop review and realistic patch capacity with clear verification
            boundaries. Machine-checked Lean 4 proofs remove proof-step errors for formalized
            mathematics, but whether the formal statements match the papers&rsquo; claims is left
            for the reader to judge; non-AI formal verification (libcrux) proves functional
            correctness for a Rust subset, yet compiled-binary side-channel resistance and memory
            zeroization still need separate verification. Keep high-value signing and wrapping keys
            non-exportable inside HSM/KMS boundaries (noting that cloud KMS decrypts plaintext data
            keys for callers and enclave keys exist in executing memory). AI-agent wallet scoping is
            taught only in{' '}
            <Link to="/learn/custody-threats-controls" className="text-primary hover:underline">
              Custody Threats &amp; Controls (LM-083)
            </Link>{' '}
            (optional further reading).
          </p>
          <ClaimLine id="AI-7.5" chip="Formal Verification Scope (libcrux)" />
          <ClaimLine id="AI-7.8" chip="AI-Written Machine-Checked Proofs (Lean 4)" />
        </ReaderSubsection>
        <ReaderSubsection
          subsectionId="defences-pipeline-and-review-controls"
          title="Pipeline & Review Controls"
          className="space-y-4"
        >
          <ClaimLine id="AI-7.2" chip="Push Protection & OIDC" />
          <ClaimLine id="AI-7.3" chip="LLM Code-Review Limits" />
          <ClaimLine id="AI-7.4" chip="DevSecOps Propagation Risk" />
        </ReaderSubsection>
        <SectionQuestions section="defences" />
      </LearnSection>

      {/* ── 8. takeaways ───────────────────────────────────────────────────── */}
      <LearnSection
        sectionId="takeaways"
        title="8. Layer Takeaways & Executive Verdict (As-of 2026-12-05)"
        icon={<Scale size={20} className="text-primary" />}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="py-2 pr-3 font-semibold">Layer</th>
                <th className="py-2 pr-3 font-semibold">What AI Adds</th>
                <th className="py-2 pr-3 font-semibold">Maturity</th>
                <th className="py-2 pr-3 font-semibold">Production Impact</th>
                <th className="py-2 pr-3 font-semibold">Primary Defense</th>
                <th className="py-2 font-semibold">Related Module</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {TAKEAWAY_ROWS.map((row) => (
                <tr key={row.layer} className="align-top">
                  <td className="py-2.5 pr-3 font-semibold text-foreground">{row.layer}</td>
                  <td className="py-2.5 pr-3 text-muted-foreground">{row.delta}</td>
                  <td className="py-2.5 pr-3 text-foreground">{row.maturity}</td>
                  <td className="py-2.5 pr-3 text-muted-foreground">{row.impact}</td>
                  <td className="py-2.5 pr-3 text-muted-foreground">{row.defence}</td>
                  <td className="py-2.5">
                    <Link to={row.link.to} className="text-primary hover:underline font-medium">
                      {row.link.label}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ClaimLine id="AI-7.6" chip="Deadlines Assessed" />
        <ClaimLine id="AI-x" chip="Executive Verdict (ANALYSIS, as-of 2026-12-05)" />

        <ReadingNote title="Role-based decision goals">
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Researcher:</strong> Distinguish asymptotic quantum algorithms (AI-6.8),
              sparse/reduced LWE benchmarks, and statements that name no algorithm (AI-6.9) from
              practical breaks of dense FIPS 203–204 parameters, and audit DL-SCA papers for
              profiling-device access.
            </li>
            <li>
              <strong>Developer:</strong> Eliminate static secrets via push protection and OIDC,
              enforce human review and regression tests on AI-assisted code, and audit direct
              FIPS/library call sites when patching PQC- and classical-enabled builds.
            </li>
            <li>
              <strong>Architect:</strong> Separate IAM/control-plane risks from non-exportable HSM
              key policies, select the highest supportable NIST PQC security level, evaluate hybrids
              built on different mathematical foundations, and maintain CBOM-backed algorithm and
              library agility.
            </li>
            <li>
              <strong>Operations:</strong> Prioritize secret scanning, endpoint hardening, and
              cryptographic-library patch capacity, planning for multi-week maintainer lags and for
              open-weight models reaching today&rsquo;s frontier capability within months.
            </li>
            <li>
              <strong>GRC &amp; Executive:</strong> Classify AI-and-crypto claims into demonstrated
              / reported / hypothesized without treating undisclosed statements as breaks of a named
              algorithm; execute the NIST IR 8547 (2030/2035) schedule and, for U.S. National
              Security Systems, the NSA CNSA 2.0 (2027/2030/2031) schedule and decide whether
              earlier action fits your risk.
            </li>
          </ul>
        </ReadingNote>

        <RoleButton emphasis="secondary" onClick={onNavigateToWorkshop} className="gap-1.5 text-sm">
          Practice in the five toy-data Workshop labs <ArrowRight size={14} />
        </RoleButton>
        <SectionQuestions section="takeaways" />
      </LearnSection>

      <ReadingCompleteButton />
    </div>
  )
}
