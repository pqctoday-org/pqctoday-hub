// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import { SECTION_QUESTIONS } from '../data/sectionQuestions'
import React from 'react'
import { Link } from 'react-router'
import {
  ArrowRight,
  Gauge,
  Blocks,
  Layers,
  Cpu,
  Scale,
  CircuitBoard,
  Server,
  Wrench,
  Shuffle,
  Laptop,
  GraduationCap,
  FlaskConical,
  BookOpen,
} from 'lucide-react'
import { LearnSection, useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { ReaderSection, ReaderSubsection } from '@/components/PKILearning/common/ReaderSection'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { RecordDecisionLink } from '@/components/PKILearning/RecordDecisionLink'
import { slugify, RoleButton } from '@/components/grammar'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import {
  SIGN_BENCH_0927,
  ISA_EFFECTS,
  FPGA_MLDSA,
  FPGA_HASHSIG,
  FPGA_DEVICE,
  OFFLOAD_ROUND_TRIP,
  GPU_BATCH,
  MLDSA44_BOARD_COMPARE,
  SIGN_BENCH_0926,
  SLH_HEAD_TO_HEAD,
  SLH_FPGA_0927,
} from '../data/measurements'
import {
  ISA_MATRIX,
  CITED_FACTS,
  SOURCES,
  FPGA_LADDER,
  ASIC_ENGINES,
  FPGA_ASIC_GAP,
  ASIC_AGILITY,
  IP_VENDORS,
  IP_VENDOR_NOTE,
  MASKING_COSTS,
  MASKING_TAKEAWAYS,
} from '../data/cited'
import { ARM_WORK, ARM_WORK_NOTE, type WorkStatus } from '../data/armWork'
import { PRIMITIVES, ALGORITHM_USES, AGILITY_STRATEGIES, CAPACITY_LIMIT } from '../data/agility'
import { SCENARIO39_OPERATIONS, X1_ISA_RESULTS } from '../data/scenario39'

interface AccelerationIntroductionProps {
  onNavigateToWorkshop: () => void
}

/** Visible provenance tag: our own measurement vs a published source. */
const Ours: React.FC<{ children: React.ReactNode; label?: string }> = ({
  children,
  label = 'Measured by PQC Today',
}) => (
  <div className="rounded-lg border border-primary/30 bg-primary/5 p-3 space-y-1">
    <div className="type-eyebrow flex items-center gap-1.5 text-primary">
      <FlaskConical size={12} /> {label}
    </div>
    <div className="text-xs text-foreground/85 leading-relaxed">{children}</div>
  </div>
)

const Cited: React.FC<{ children: React.ReactNode; sources: (keyof typeof SOURCES)[] }> = ({
  children,
  sources,
}) => (
  <div className="border-l-2 border-border pl-3 space-y-1">
    <div className="type-eyebrow flex items-center gap-1.5 text-muted-foreground">
      <BookOpen size={12} /> Published, not measured by us
    </div>
    <div className="text-xs text-foreground/85 leading-relaxed">{children}</div>
    {sources.length > 0 && (
      <div className="type-small text-muted-foreground">
        Source:{' '}
        {sources.map((s, i) => (
          <React.Fragment key={s}>
            {i > 0 && ' · '}
            <a
              href={SOURCES[s].url} // eslint-disable-line security/detect-object-injection
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground"
            >
              {SOURCES[s].label /* eslint-disable-line security/detect-object-injection */}
            </a>
          </React.Fragment>
        ))}
      </div>
    )}
  </div>
)

const TONES = {
  primary: { box: 'bg-primary/10', icon: 'text-primary' },
  secondary: { box: 'bg-secondary/10', icon: 'text-secondary' },
}

const SectionHeader: React.FC<{
  icon: React.ElementType
  title: string
  tone?: keyof typeof TONES
}> = ({ icon: Icon, title, tone = 'primary' }) => (
  <div className="flex items-center gap-3 mb-4">
    <div className={`p-2 rounded-lg ${TONES[tone].box}`}>
      <Icon size={24} className={TONES[tone].icon} />
    </div>
    <h2 className="type-section-title">{title}</h2>
  </div>
)

const MODEL_LABEL: Record<string, string> = {
  software: 'Software',
  simd: 'SIMD',
  isa: 'Crypto instr.',
  fpga: 'FPGA',
  gpu: 'GPU',
  asic: 'ASIC',
  npu: 'NPU',
  scalar: 'Scalar',
}

const STATUS_STYLE: Record<WorkStatus, { label: string; cls: string }> = {
  shipped: { label: 'Shipped', cls: 'bg-success/15 text-status-success' },
  merged: { label: 'Merged, next image', cls: 'bg-warning/15 text-status-warning' },
  review: { label: 'In review', cls: 'bg-info/15 text-status-info' },
  planned: { label: 'Planned', cls: 'bg-muted text-muted-foreground' },
}

const bench = (algo: string) => SIGN_BENCH_0927.find((r) => r.algorithm === algo)!
const scenario39 = (id: (typeof SCENARIO39_OPERATIONS)[number]['id']) =>
  SCENARIO39_OPERATIONS.find((operation) => operation.id === id)!

export const AccelerationIntroduction: React.FC<AccelerationIntroductionProps> = ({
  onNavigateToWorkshop,
}) => {
  useSectionAnchors()
  const mldsa65 = bench('ML-DSA-65')
  const shake128s = bench('SLH-DSA-SHAKE-128s')
  const commonMldsa = scenario39('mlDsa65Sign')
  const commonHybridKem = scenario39('hybridKemEncap')
  const commonHybridSignature = scenario39('hybridSignatureSign')

  return (
    <div className="space-y-8 w-full">
      {/* 1 — Where the time goes */}
      <LearnSection
        sectionId="where-time-goes"
        title="Where the Time Goes"
        icon={<Gauge size={24} className="text-primary" />}
      >
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            “Accelerating PQC” is not one problem. Each algorithm spends its time in a different
            place, and an accelerator only helps if it speeds up <em>that</em> place — and if moving
            the work there costs less than it saves.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <div className="text-sm font-bold text-foreground">
                <InlineTooltip term="ML-DSA">ML-DSA</InlineTooltip> (lattice)
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                <strong>SHAKE</strong> first grows the public matrix. Then polynomial arithmetic mod
                8,380,417 via the <strong>NTT</strong> and more SHAKE sampling run inside a{' '}
                <strong>retry loop</strong>, about 4–5 times per signature on average. Already fast:
                milliseconds on a small core.
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="text-sm font-bold text-foreground">
                <InlineTooltip term="SLH-DSA">SLH-DSA</InlineTooltip> (hash-based)
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Almost nothing but hashing — about two million Keccak permutations for one
                SHAKE-128s signature — built into large Merkle trees. Slow: seconds on a small core
                for the compact “s” parameter sets.
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="text-sm font-bold text-foreground">RSA / ECC (classical)</div>
              <p className="text-xs text-muted-foreground mt-1">
                Big-integer multiplication with <strong>Montgomery</strong> reduction. Still in
                every hybrid deployment during the migration, so still worth accelerating.
              </p>
            </div>
          </div>
          <Ours>
            On the i.MX 95, ML-DSA-65 signs {mldsa65.ops.mx95.toLocaleString()} times per second and
            SLH-DSA-SHAKE-128s {shake128s.ops.mx95} times — a gap of more than 6,000× (same engine,
            2026-09-27). The same accelerator effort therefore buys very different results: see
            “ML-DSA vs SLH-DSA” below.
          </Ours>
        </div>
        <SectionQuestions section="where-time-goes" items={SECTION_QUESTIONS} />
      </LearnSection>

      {/* 2 — Building blocks */}
      <LearnSection
        sectionId="building-blocks"
        title="The Five Building Blocks"
        icon={<Blocks size={24} className="text-secondary" />}
      >
        <div className="space-y-3 text-sm text-foreground/80">
          <p>
            Hardware rarely accelerates “an algorithm”. It accelerates the primitives underneath:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Montgomery reduction</strong> — computes “mod N” with multiplications and a
              shift instead of a slow division (Montgomery, 1985; FIPS 204 Appendix A). Inside RSA,
              ECC, and often used in practice to speed up ML-DSA coefficient multiplies.
            </li>
            <li>
              <strong>NTT</strong> (Number-Theoretic Transform) — turns polynomial multiplication
              from 65,536 products into about 3,300 for 256 coefficients. ML-DSA runs a full 8-layer
              NTT; ML-KEM’s modulus 3,329 only allows 7 layers.
            </li>
            <li>
              <strong>Keccak-f[1600]</strong> — a 24-round shuffle of a 1,600-bit state using only
              XOR, AND, NOT and rotate (<InlineTooltip term="FIPS 202">FIPS 202</InlineTooltip>).
              Constant-time by nature and cheap in hardware.
            </li>
            <li>
              <strong>SHA-3</strong> — Keccak in a “sponge”: absorb the message into the 1,088-bit
              rate, keep a 512-bit capacity sealed, output a fixed 256 bits (SHA3-256).
            </li>
            <li>
              <strong>SHAKE</strong> — the same sponge with an output tap you can leave open.
              SHAKE128 (capacity 256) grows ML-DSA’s and ML-KEM’s matrices; SHAKE256 is every hash
              in SLH-DSA-SHAKE.
            </li>
          </ul>
          <p className="text-xs text-muted-foreground">
            Workshop step 2 explains each one in plain English, with a worked Montgomery example you
            can check by hand and an NTT butterfly network diagram.
          </p>
        </div>
        <SectionQuestions section="building-blocks" items={SECTION_QUESTIONS} />
      </LearnSection>

      {/* 3 — Models */}
      <LearnSection
        sectionId="acceleration-models"
        title="Seven Models of Acceleration"
        icon={<Layers size={24} className="text-primary" />}
      >
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            From closest-to-the-CPU to furthest away: <strong>scalar</strong> code;{' '}
            <strong>SIMD</strong> vector units (Arm NEON/SVE, x86 AVX2/AVX-512);{' '}
            <strong>dedicated crypto instructions</strong> (AES, SHA-256, SHA-512, SHA-3);{' '}
            <strong>GPUs</strong>; <strong>FPGAs</strong>; <strong>ASICs</strong> and secure
            elements; and <strong>NPUs</strong>. The further from the CPU, the more raw speed is
            available — and the more you pay to move data there and back.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="py-2 pr-2">Feature</th>
                  <th className="py-2 pr-2">Arm</th>
                  <th className="py-2 pr-2">Intel / AMD x86</th>
                  <th className="py-2">Where PQC uses it</th>
                </tr>
              </thead>
              <tbody>
                {ISA_MATRIX.map((r) => (
                  <tr key={r.feature} className="border-b border-border/50 align-top">
                    <td className="py-2 pr-2">
                      <div className="font-bold text-foreground">{r.feature}</div>
                      <div className="text-muted-foreground">{r.what}</div>
                    </td>
                    <td className="py-2 pr-2">{r.arm}</td>
                    <td className="py-2 pr-2">{r.x86}</td>
                    <td className="py-2 text-muted-foreground">
                      {r.pqcUse}
                      {r.sources && (
                        <div className="mt-0.5 type-small">
                          {r.sources.map((k, i) => (
                            <React.Fragment key={k}>
                              {i > 0 && ' · '}
                              <a
                                href={SOURCES[k].url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline hover:text-foreground"
                              >
                                [{i + 1}]
                              </a>
                            </React.Fragment>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Cited
            sources={['armFeatures', 'a55Trm', 'a53Trm', 'llvmAarch64', 'intelSha', 'llvmX86']}
          >
            Instruction availability per Arm’s feature list and core manuals, Intel’s SHA Extensions
            note and LLVM’s CPU definitions. Note the asymmetry for PQC: x86 has no SHA-3/Keccak
            instruction at all, and hardware SHA-512 reached x86 only with Arrow Lake-S and Lunar
            Lake (2024); Arm made SHA-3 and SHA-512 instructions optional from Armv8.1 — but the
            Cortex-A53 and A55 do not implement them.
          </Cited>
        </div>
        <SectionQuestions section="acceleration-models" items={SECTION_QUESTIONS} />
      </LearnSection>

      {/* 4 — Arm generations */}
      <LearnSection
        sectionId="arm-generations"
        title="Arm Across Our Platforms — Including Ventuno Q"
        icon={<Cpu size={24} className="text-secondary" />}
      >
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            We run the same Rust PKCS#11 engine on several Arm platforms: an{' '}
            <strong>Apple M4 Pro</strong> laptop (Armv9.2-A, with SHA-3, SHA-512 and SME2), an{' '}
            <strong>NXP i.MX 95</strong> appliance (6× Cortex-A55, Armv8.2-A) and an{' '}
            <strong>AMD Kria KV260</strong> appliance (4× Cortex-A53, Armv8.0-A, plus FPGA fabric),
            plus the <strong>Ventuno Q</strong> (Qualcomm QCS8275: 4× Cortex-A78C and 4×
            Cortex-A55). The A55 and A53 both have AES and SHA-256 instructions and{' '}
            <strong>neither has SHA-3 or SHA-512</strong>. The Ventuno mixes faster A78C cores with
            A55 cores, so its whole-board result is not eight identical per-core results.
          </p>
          <Ours>
            <ul className="list-disc pl-4 space-y-1">
              <li>
                ML-DSA-65 signing: M4 Pro {mldsa65.ops.m4pro.toLocaleString()}/s · i.MX 95{' '}
                {mldsa65.ops.mx95.toLocaleString()}/s · KV260 {mldsa65.ops.kv260.toLocaleString()}/s
                (same engine, 4 workers, 2026-09-27).
              </li>
              <li>
                <strong>The instruction set decides which variant wins.</strong> On the A55 and A53,
                SLH-DSA-SHA2-128s signs about 11× faster than SLH-DSA-SHAKE-128s on today’s engine
                (hardware SHA-256 plus SHA-2-specific software work vs software Keccak).{' '}
                {ISA_EFFECTS.sha256VsSha512.note} (SHA-256 {ISA_EFFECTS.sha256VsSha512.sha256MBps}{' '}
                MB/s vs SHA-512 {ISA_EFFECTS.sha256VsSha512.sha512MBps} MB/s.)
              </li>
              <li>
                <strong>Same instructions, newer core:</strong> one worker signing ML-DSA-44, the
                A55 does {MLDSA44_BOARD_COMPARE.oneWorker.mx95}/s and the A53{' '}
                {MLDSA44_BOARD_COMPARE.oneWorker.kv260}/s (+37%). A newer microarchitecture and a
                higher clock lift everything; a new instruction lifts only what uses it.
              </li>
            </ul>
          </Ours>
          <Ours label="Current common CPU benchmark — Ventuno Q and AI X1 Pro">
            <ul className="list-disc pl-4 space-y-1">
              <li>
                <strong>Ventuno Q (4× A78C + 4× A55):</strong> ML-DSA-65 signing measured{' '}
                {commonMldsa.oneWorker.ventunoQ.toLocaleString()}/s with one active worker and{' '}
                {commonMldsa.wholePlatform.ventunoQ.toLocaleString()}/s with eight workers. This is
                its CPU PKCS#11 container path; its GPU/NPU was not used.
              </li>
              <li>
                <strong>AI X1 Pro:</strong> the AMD64 VM measured ML-DSA-65 at{' '}
                {commonMldsa.oneWorker.x1Pro.toLocaleString()}/s with one worker and{' '}
                {commonMldsa.wholePlatform.x1Pro.toLocaleString()}/s across 12 exposed workers. Its
                separate AVX-512/IFMA investigation is reported in the next section.
              </li>
              <li>
                The same direct benchmark includes hybrid KEM: Ventuno Q{' '}
                {commonHybridKem.wholePlatform.ventunoQ.toLocaleString()}/s and X1 Pro{' '}
                {commonHybridKem.wholePlatform.x1Pro.toLocaleString()}/s whole-platform.
              </li>
            </ul>
          </Ours>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-foreground">
              <Laptop size={16} /> Two Apple generations: M4 Pro and M5 Max
            </div>
            <p className="text-xs text-foreground/80 leading-relaxed">
              Newer is not simply “more of the same”. The M4 Pro has 10 big cores and 4 small
              efficiency cores. The M5 Max drops the efficiency cores: it has 6 top-tier “super
              cores” and 12 new mid-tier performance cores. A single signature runs on one core, so
              its speed depends on which kind of core it lands on; a batch spread over all cores
              depends on how many cores of each kind there are.
            </p>
            <Cited sources={['appleM4Pro', 'appleM5Max', 'eclecticClocks']}>
              {CITED_FACTS.appleCores}
            </Cited>
          </div>
          <p className="text-xs text-muted-foreground">
            Workshop step 3 lets you compare the current classical, pure-PQC and hybrid mechanisms
            across all seven platforms, then inspect the older focused Arm/FPGA experiments.
          </p>
        </div>
        <SectionQuestions section="arm-generations" items={SECTION_QUESTIONS} />
      </LearnSection>

      <LearnSection
        sectionId="amd64-instructions"
        title="AMD64 on AI X1 Pro: Flags Are Not Results"
        icon={<Server size={24} className="text-secondary" />}
      >
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            The AI X1 Pro benchmark environment exposes 12 AMD64 virtual CPUs on a Ryzen AI 9 HX 370
            host. They advertise AVX2, AVX-512F, IFMA, VAES, AES-NI and SHA-NI. That only tells us
            what the CPU can execute; each mechanism still needs a compatible implementation,
            runtime dispatch and a measurement.
          </p>
          <Ours label="AI X1 Pro AMD64 instruction-set investigation">
            <p className="mb-2">
              We tested the actual release build and candidates rather than inferring a gain from
              the instruction flags.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="py-1.5 pr-2">Capability</th>
                    <th className="py-1.5 pr-2">What the test showed</th>
                    <th className="py-1.5">Meaning</th>
                  </tr>
                </thead>
                <tbody>
                  {X1_ISA_RESULTS.map((result) => (
                    <tr key={result.feature} className="border-b border-border/50 align-top">
                      <td className="py-1.5 pr-2 font-medium text-foreground">{result.feature}</td>
                      <td className="py-1.5 pr-2 text-muted-foreground">{result.result}</td>
                      <td className="py-1.5 font-medium capitalize">
                        {result.status.replace('-', ' ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Ours>
          <Ours label="Direct X1 PKCS#11 results">
            <p>
              With the deployed native release profile, the X1 measured ML-DSA-65 signing at{' '}
              {commonMldsa.oneWorker.x1Pro.toLocaleString()}/s with one worker and{' '}
              {commonMldsa.wholePlatform.x1Pro.toLocaleString()}/s across 12 workers. The direct
              hybrid measurements were {commonHybridSignature.wholePlatform.x1Pro.toLocaleString()}
              /s for ML-DSA + ECDSA signing and{' '}
              {commonHybridKem.wholePlatform.x1Pro.toLocaleString()}/s for ML-KEM + X25519
              encapsulation, whole-platform.
            </p>
          </Ours>
          <p className="text-xs text-muted-foreground">
            The current comparison is CPU-only. Radeon 890M and XDNA/NPU results are deliberately
            not implied by these CPU numbers and need their own workload and evidence.
          </p>
        </div>
        <SectionQuestions section="amd64-instructions" items={SECTION_QUESTIONS} />
      </LearnSection>

      {/* 4b — What we built */}
      <ReaderSection sectionId="our-arm-work" steps="auto">
        <SectionHeader icon={Wrench} title="What We Built, Deployed and Tested" />
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            The Arm rows below are measured before → after changes in our engine or appliance
            images. The deployment cards then show the same current PKCS#11 workload on Ventuno Q
            and AI X1 Pro. The colored tag says which acceleration model is involved — and many of
            the largest wins are software dispatch and implementation work, not a new chip.
          </p>
          {(['AES', 'ML-DSA', 'SLH-DSA', 'AWS-LC (RSA)'] as const).map((area) => (
            <ReaderSubsection key={area} subsectionId={`arm-work-${slugify(area)}`} title={area}>
              <div className="space-y-1.5">
                <h3 className="type-block-title">{area}</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-border text-left text-muted-foreground">
                        <th className="py-1.5 pr-2">What we did</th>
                        <th className="py-1.5 pr-2">Model</th>
                        <th className="py-1.5 pr-2">Measured</th>
                        <th className="py-1.5">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ARM_WORK.filter((w) => w.area === area).map((w) => (
                        <tr key={w.what} className="border-b border-border/50 align-top">
                          <td className="py-1.5 pr-2">
                            <div className="font-medium text-foreground">{w.what}</div>
                            <div className="text-muted-foreground">{w.mechanism}</div>
                          </td>
                          <td className="py-1.5 pr-2 whitespace-nowrap">
                            <span className="px-1.5 py-0.5 rounded border border-border bg-muted/40 type-small font-bold">
                              {MODEL_LABEL[w.model]}
                            </span>
                          </td>
                          <td className="py-1.5 pr-2">
                            <div className="text-foreground">{w.measured}</div>
                            <div className="text-muted-foreground">{w.where}</div>
                          </td>
                          <td className="py-1.5">
                            <span
                              className={`px-1.5 py-0.5 rounded type-small font-bold ${STATUS_STYLE[w.status].cls}`}
                            >
                              {STATUS_STYLE[w.status].label}
                            </span>
                            <div className="type-small text-muted-foreground mt-0.5">{w.ref}</div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </ReaderSubsection>
          ))}
          <p className="text-xs text-muted-foreground">{ARM_WORK_NOTE}</p>
          <ReaderSubsection
            subsectionId="arm-work-deployments"
            title="Current deployments — Ventuno Q and AI X1 Pro"
          >
            <Ours label="Current deployments — Ventuno Q and AI X1 Pro">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 divide-y divide-border lg:divide-y-0 lg:divide-x">
                <div className="space-y-1.5 pb-3 lg:pb-0 lg:pr-3">
                  <div className="font-bold text-foreground">Ventuno Q ARM64 CPU container</div>
                  <p className="text-muted-foreground">
                    Our CPU PKCS#11 container runs across 4 Cortex-A78C and 4 Cortex-A55 cores.
                    ML-DSA-65 signs at {commonMldsa.oneWorker.ventunoQ.toLocaleString()}/s with one
                    active worker and {commonMldsa.wholePlatform.ventunoQ.toLocaleString()}/s with
                    eight workers. Hybrid signature measures{' '}
                    {commonHybridSignature.wholePlatform.ventunoQ.toLocaleString()}/s and hybrid KEM{' '}
                    {commonHybridKem.wholePlatform.ventunoQ.toLocaleString()}/s whole-platform.
                  </p>
                  <p className="type-small text-muted-foreground">
                    This is CPU acceleration through the Arm cores and software implementation; no
                    GPU or NPU acceleration is claimed or measured.
                  </p>
                </div>
                <div className="space-y-1.5 pt-3 lg:pt-0 lg:pl-3">
                  <div className="font-bold text-foreground">AI X1 Pro AMD64 release build</div>
                  <p className="text-muted-foreground">
                    Our native release profile disables AWS-LC size mode and runs across 12 exposed
                    workers. ML-DSA-65 signs at {commonMldsa.wholePlatform.x1Pro.toLocaleString()}
                    /s; hybrid signature at{' '}
                    {commonHybridSignature.wholePlatform.x1Pro.toLocaleString()}/s ; and hybrid KEM
                    at {commonHybridKem.wholePlatform.x1Pro.toLocaleString()}/s.
                  </p>
                  <p className="type-small text-muted-foreground">
                    Its instruction-set evidence is separate: AES-NI/SHA-NI dispatch is verified,
                    RSA uses a measured AVX-512 IFMA path, and the tested VAES variants were
                    rejected: slower at 16 KiB, and no useful gain at 64 KiB to 1 MiB.
                  </p>
                </div>
              </div>
            </Ours>
          </ReaderSubsection>
        </div>
        <SectionQuestions section="our-arm-work" items={SECTION_QUESTIONS} />
      </ReaderSection>

      <LearnSection
        sectionId="hybrid-mechanisms"
        title="Hybrid Mechanisms: Measure the Whole HSM Operation"
        icon={<Shuffle size={24} className="text-primary" />}
      >
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            A hybrid signature pairs <strong>ML-DSA-65 with ECDSA P-256</strong>. A hybrid KEM pairs{' '}
            <strong>ML-KEM-768 with X25519</strong>. In the OASIS PKCS#11 v3.3 working-draft
            mechanisms we measured (extending ratified{' '}
            <Link
              to="/library?ref=PKCS11-V32-OS-OASIS"
              className="text-primary underline hover:text-foreground"
            >
              PKCS#11 v3.2
            </Link>
            ), the component secrets are combined inside the HSM. The hybrid result is therefore a
            direct operation measurement, not a total made by adding two independent benchmark rows.
          </p>
          <Ours label="Current common CPU benchmark — direct hybrid results">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="py-1.5 pr-2">Operation</th>
                    <th className="py-1.5 pr-2 text-right">Ventuno Q · 8 workers</th>
                    <th className="py-1.5 pr-2 text-right">AI X1 Pro · 12 workers</th>
                    <th className="py-1.5 pr-2 text-right">M4 Pro · 14 workers</th>
                    <th className="py-1.5 text-right">M5 Max · 18 workers</th>
                  </tr>
                </thead>
                <tbody>
                  {(['hybridSignatureSign', 'hybridKemEncap'] as const).map((id) => {
                    const operation = scenario39(id)
                    return (
                      <tr key={id} className="border-b border-border/50">
                        <td className="py-1.5 pr-2 font-medium">{operation.label}</td>
                        <td className="py-1.5 pr-2 text-right font-mono">
                          {operation.wholePlatform.ventunoQ.toLocaleString()}
                        </td>
                        <td className="py-1.5 pr-2 text-right font-mono">
                          {operation.wholePlatform.x1Pro.toLocaleString()}
                        </td>
                        <td className="py-1.5 pr-2 text-right font-mono">
                          {operation.wholePlatform.m4Pro.toLocaleString()}
                        </td>
                        <td className="py-1.5 text-right font-mono">
                          {operation.wholePlatform.m5Max.toLocaleString()}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </Ours>
          <p className="text-xs text-muted-foreground">
            The Workshop lets you compare these direct hybrid rows with their ML-DSA/ML-KEM and
            ECDSA/X25519 controls at one worker and whole-platform scale. That exposes whether the
            classical component, the PQC component, or worker contention is dominating. You can also
            exercise PKCS#11 throughput measurements interactively in the{' '}
            <Link
              to="/playground/sbx-hsm-perf-bench"
              className="text-primary underline hover:text-foreground"
            >
              HSM Performance Benchmark sandbox
            </Link>
            .
          </p>
        </div>
        <SectionQuestions section="hybrid-mechanisms" items={SECTION_QUESTIONS} />
      </LearnSection>

      {/* 5 — ML-DSA vs SLH-DSA */}
      <LearnSection
        sectionId="mldsa-vs-slhdsa"
        title="ML-DSA vs SLH-DSA: Different Bottlenecks"
        icon={<Scale size={24} className="text-primary" />}
      >
        <div className="space-y-4 text-sm text-foreground/80">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1">
              <div className="text-sm font-bold text-foreground">ML-DSA — vectorize it</div>
              <p className="text-xs text-muted-foreground">
                256 coefficients all get the same treatment, which is exactly what SIMD does best,
                inside the CPU with no transfer cost. Offload is hard: the retry loop, key decoding
                and SHAKE sampling all bounce between stages.
              </p>
            </div>
            <div className="space-y-1">
              <div className="text-sm font-bold text-foreground">SLH-DSA — accelerate the hash</div>
              <p className="text-xs text-muted-foreground">
                Millions of small, independent hash calls. Hash instructions help directly (if the
                variant matches the core’s hash), SIMD can run several tree paths side by side, and
                a hash engine that takes a <em>whole signature</em> per call can shine.
              </p>
            </div>
          </div>
          <Cited sources={['dilithiumAvx2', 'sphincsAvx2', 'openTitanRoot']}>
            {CITED_FACTS.dilithiumAvx2} {CITED_FACTS.sphincsAvx2} {CITED_FACTS.openTitan}
          </Cited>
          <Ours>
            On the KV260 FPGA the two schemes had opposite outcomes. ML-DSA-65 with two
            whole-signature hardware signers: {FPGA_MLDSA.armOnly} → {FPGA_MLDSA.withFpga}{' '}
            signatures/s, only <strong>+{FPGA_MLDSA.gainPct}%</strong>. SLH-DSA-SHAKE-128s with a
            4-lane Keccak engine:{' '}
            <strong>
              {FPGA_HASHSIG.rows[0].shipped} → {FPGA_HASHSIG.rows[0].fpga}
            </strong>{' '}
            per signature. The i.MX 95’s best software path, SLH-DSA-SHA2-128s on its SHA-256
            instructions, takes {FPGA_HASHSIG.mx95BestCase.sha2_128sMs} ms.
          </Ours>
          <Ours>
            <div className="font-bold text-foreground mb-1">
              SLH-DSA head-to-head, both boards after acceleration
            </div>
            <table className="w-full text-xs mb-2">
              <thead>
                <tr className="text-left text-muted-foreground border-b border-border">
                  <th className="py-1 pr-2">Configuration</th>
                  <th className="py-1 pr-2 text-right">Per signature</th>
                  <th className="py-1 text-right">Signatures/s</th>
                </tr>
              </thead>
              <tbody>
                {SLH_HEAD_TO_HEAD.rows.map((r) => (
                  <tr
                    key={r.config}
                    className={`border-b border-border/50 ${r.config.includes('FPGA') ? 'font-bold text-foreground' : ''}`}
                  >
                    <td className="py-1 pr-2">{r.config}</td>
                    <td className="py-1 pr-2 text-right font-mono">{r.p50}</td>
                    <td className="py-1 text-right font-mono">{r.rate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {SLH_HEAD_TO_HEAD.verdict} {SLH_HEAD_TO_HEAD.fpgaOnOff} {SLH_HEAD_TO_HEAD.bench0926}
          </Ours>
          <Ours>
            Then software caught up. After our engine moved ML-DSA onto hand-written NEON assembly,
            the KV260’s A53 <em>alone</em> signed ML-DSA-65 at{' '}
            {SIGN_BENCH_0926[1].ops.kv260.toLocaleString()}/s (2026-09-26). That is about five times
            the FPGA-assisted figure on the older engine. It is about three times the figure of the
            later FPGA path. The FPGA’s place is the hash-heavy workload: in the same run the KV260
            signed SLH-DSA-SHAKE-128s {SIGN_BENCH_0926[6].ops.kv260} times per second on its fabric
            while the faster i.MX 95 managed {SIGN_BENCH_0926[6].ops.mx95} in software.
          </Ours>
        </div>
        <SectionQuestions section="mldsa-vs-slhdsa" items={SECTION_QUESTIONS} />
      </LearnSection>

      {/* 6 — FPGA limits */}
      <LearnSection
        sectionId="fpga-limits"
        title="FPGA Limits: Area, Clock and the Bus"
        icon={<CircuitBoard size={24} className="text-secondary" />}
      >
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            An FPGA is a grid of small programmable parts: <strong>LUTs</strong> (6-input truth
            tables that make up all logic), <strong>flip-flops</strong> (1-bit registers),{' '}
            <strong>DSP slices</strong> (hard multipliers) and <strong>block RAM</strong>. The KV260
            has {FPGA_DEVICE.luts.toLocaleString()} LUTs, {FPGA_DEVICE.dsp.toLocaleString()} DSPs
            and {FPGA_DEVICE.bramTiles} block-RAM tiles. Four limits decide what it can do:
          </p>
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              <strong>Area.</strong> Our ML-DSA design used 81% of the LUTs and 95% of the block
              RAM. Each SLH-DSA Keccak lane cost about 14k LUTs after a redesign, so eight lanes
              (~130k) would not fit on the whole chip.
            </li>
            <li>
              <strong>Clock.</strong> The clock can tick only as fast as the longest logic path
              allows, and that path grows as the design grows. Our 4-lane engine missed 250 MHz by
              10 picoseconds and ships at 240 MHz.
            </li>
            <li>
              <strong>The bus.</strong> Data must be copied into the fabric and back, with cache
              flushes on both sides. Our first Keccak engine cost{' '}
              {OFFLOAD_ROUND_TRIP.fixedUs.toLocaleString()} µs per call before doing any work.
            </li>
            <li>
              <strong>Sharing.</strong> One engine serves every core. Four threads got the same{' '}
              {FPGA_HASHSIG.concurrency.fourThreads}/s as one, and threads that fell back to ARM
              pushed p99 latency to {FPGA_HASHSIG.concurrency.p99s} s.
            </li>
          </ol>
          <Ours>
            <div className="font-bold text-foreground mb-1">
              Where the FPGA wins: SLH-DSA-SHAKE signing, today’s engine on every platform
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs mb-2">
                <thead>
                  <tr className="text-left text-muted-foreground border-b border-border">
                    <th className="py-1 pr-2">Signatures/s</th>
                    <th className="py-1 pr-2 text-right">KV260 + FPGA</th>
                    <th className="py-1 pr-2 text-right">i.MX 95 (CPU)</th>
                    <th className="py-1 pr-2 text-right">M4 Pro (CPU)</th>
                    <th className="py-1 pr-2 text-right">KV260 ÷ i.MX 95</th>
                    <th className="py-1 text-right">KV260 FPGA on ÷ off</th>
                  </tr>
                </thead>
                <tbody>
                  {SLH_FPGA_0927.rows.map((r) => (
                    <tr key={r.set} className="border-b border-border/50">
                      <td className="py-1 pr-2 font-medium text-foreground">{r.set}</td>
                      <td className="py-1 pr-2 text-right font-mono font-bold text-foreground">
                        {r.kv260.toFixed(2)}
                      </td>
                      <td className="py-1 pr-2 text-right font-mono">{r.mx95.toFixed(2)}</td>
                      <td className="py-1 pr-2 text-right font-mono">{r.m4pro.toFixed(2)}</td>
                      <td className="py-1 pr-2 text-right font-mono font-bold text-status-success">
                        {(r.kv260 / r.mx95).toFixed(1)}×
                      </td>
                      <td className="py-1 text-right font-mono">{r.onOff}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <strong className="text-foreground">
              Narrow, but powerful — that is what an FPGA is for.
            </strong>{' '}
            On the same KV260, switching the FPGA on raises SLH-DSA-SHAKE-128s signing from 0.46 to
            13.0 signatures per second (28×, 4 workers); measured one at a time, a signature takes
            2.12 seconds on the A53 and 69 milliseconds on the fabric — the difference between a
            device that can sign on demand and one that cannot.
            <span className="mt-2 block">
              A 4-core Cortex-A53 board with a 4-lane Keccak engine in its fabric signs the SHAKE
              “s” sets 13–15× faster than the 6-core Cortex-A55 i.MX 95, and reaches 84–97% of a
              whole Apple M4 Pro CPU (all 14 cores; about 80% once the M4’s SHA-3 instructions are
              used, which our engine does not do yet — a measured +19% on this signing).
            </span>
            <span className="mt-2 block">
              This is one FPGA engine against a laptop processor on one workload: for SHA-2 SLH-DSA
              and ML-DSA the M4 Pro is about 20–30× faster than the KV260. Both halves are the
              lesson: pick the one workload that is actually stuck, build hardware for exactly that,
              and a small, low-power board can stand next to a laptop processor. Switching the FPGA
              off on the same board drops it 26–31× — the whole lead is the fabric. SHA-2 sets and
              the fast “f” sets are not routed to the fabric and run on the CPU.{' '}
              {SLH_FPGA_0927.note}
            </span>
          </Ours>
          <Ours>
            Why ML-DSA gained only +{FPGA_MLDSA.gainPct}%: the two signers could reach about{' '}
            {FPGA_MLDSA.hlsCeiling.toLocaleString()} signatures/s on their own, but the ARM cores
            still decode the key, expand the matrix, copy data in and out and run PKCS#11 for every
            signature. An earlier NTT-only offload was worse: 0.68 ms per attempt vs 0.44 ms on the
            CPU, of which 0.27 ms was conversion and DMA — making whole signatures slower.
          </Ours>
          <p>
            <strong>Reprogramming.</strong> Unlike an ASIC, the fabric can be rewritten in the
            field. Our KV260 ships one complete image; we also tested swapping whole images at
            runtime (“profiles”: ML-DSA signers ⇄ SLH-DSA hash engine, live on the board, with the
            crypto services restarting). AMD’s modular alternative — partial reconfiguration, which
            swaps one slot while the rest keeps running — we documented but did not use.
          </p>
          <Cited sources={['kriaDfx', 'kriaAppsFw']}>{CITED_FACTS.dfx}</Cited>
          <p className="text-xs text-muted-foreground">
            Workshop steps 4 and 5 turn these into interactive labs.
          </p>
        </div>
        <SectionQuestions section="fpga-limits" items={SECTION_QUESTIONS} />
      </LearnSection>

      {/* 6b — Crypto agility */}
      <LearnSection
        sectionId="crypto-agility"
        title="Crypto Agility: Accelerating Many Algorithms"
        icon={<Shuffle size={24} className="text-primary" />}
      >
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            A real system never runs one algorithm. It runs ML-KEM and ML-DSA for new sessions,
            SLH-DSA for long-lived signatures, RSA and ECC for everything not yet migrated, and AES
            and SHA-2 for the traffic — and the list will change as standards evolve. Acceleration
            has to follow that list without being rebuilt every time.
          </p>

          <div className="rounded-lg border border-warning/30 bg-warning/5 p-4 space-y-3">
            <div className="text-sm font-bold text-foreground">
              Capacity forces choices — our example: two FPGA profiles
            </div>
            <p className="text-xs text-foreground/85 leading-relaxed">{CAPACITY_LIMIT.plain}</p>
            <div className="space-y-2">
              {CAPACITY_LIMIT.profiles.map((pr) => (
                <div key={pr.name} className="space-y-1">
                  <div className="flex justify-between text-xs gap-2">
                    <span className="font-bold text-foreground">{pr.name}</span>
                    <span className="font-mono shrink-0">
                      {pr.luts.toLocaleString()} LUT (
                      {Math.round((pr.luts / CAPACITY_LIMIT.deviceLuts) * 100)}%)
                      {pr.bram !== null && ` · ${pr.bram}/${CAPACITY_LIMIT.deviceBram} block RAM`}
                    </span>
                  </div>
                  <div className="h-3 bg-muted/40 rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-success/60"
                      style={{ width: `${(pr.luts / CAPACITY_LIMIT.deviceLuts) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
              <div className="space-y-1">
                <div className="flex justify-between text-xs gap-2">
                  <span className="font-bold text-destructive">Both at once</span>
                  <span className="font-mono text-destructive shrink-0">
                    ~{Math.round(CAPACITY_LIMIT.combinedLuts / 1000)}k LUT with one shared monitor —
                    more than the whole chip
                  </span>
                </div>
                <div className="h-3 bg-destructive/60 rounded-sm" />
              </div>
            </div>
            <p className="text-xs text-foreground/85 leading-relaxed">
              So the KV260 carries two profiles and loads one at a time: <strong>mldsa</strong> (two
              whole-signature ML-DSA-65 signers) or <strong>hashsig</strong> (a 4-lane Keccak engine
              for SLH-DSA-SHAKE), both with the same behavior monitor. One command switches them
              live — the crypto services stop, the image is checked and loaded, the services
              restart. Whatever the loaded profile does not cover runs on the ARM cores.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="py-2 pr-2">Algorithm</th>
                  {PRIMITIVES.map((pr) => (
                    <th key={pr.id} className="py-2 px-1 text-center font-medium">
                      {pr.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ALGORITHM_USES.map((a) => (
                  <tr key={a.algorithm} className="border-b border-border/50">
                    <td className="py-1.5 pr-2">
                      <div className="font-medium text-foreground">{a.algorithm}</div>
                      <div className="type-small text-muted-foreground">{a.note}</div>
                    </td>
                    {PRIMITIVES.map((pr) => (
                      <td key={pr.id} className="py-1.5 px-1 text-center">
                        {a.hotspots.includes(pr.id) ? (
                          <span
                            className="font-bold text-status-warning"
                            role="img"
                            aria-label="main cost"
                          >
                            ●
                          </span>
                        ) : a.uses.includes(pr.id) ? (
                          <span className="text-muted-foreground">○</span>
                        ) : null}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="type-small text-muted-foreground mt-1">
              ● main cost · ○ also used. Read down a column: an accelerator for that building block
              helps every algorithm with a mark in it. Keccak is the most shared block in
              post-quantum cryptography. Standards:{' '}
              {(
                [
                  { ref: 'FIPS 202', label: 'NIST FIPS 202' },
                  { ref: 'FIPS 203', label: 'NIST FIPS 203' },
                  { ref: 'FIPS 204', label: 'NIST FIPS 204' },
                  { ref: 'FIPS 205', label: 'NIST FIPS 205' },
                ] as const
              ).map((item, i) => (
                <React.Fragment key={item.ref}>
                  {i > 0 && ' · '}
                  <Link
                    to={`/library?ref=${encodeURIComponent(item.ref)}`}
                    className="underline hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                </React.Fragment>
              ))}
              {' · '}
              <a
                href={SOURCES.fndsa.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                FIPS 206 (planned)
              </a>
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {AGILITY_STRATEGIES.map((st) => (
              <div key={st.title} className="space-y-1">
                <div className="text-sm font-bold text-foreground">{st.title}</div>
                <p className="text-xs text-foreground/85 leading-relaxed">{st.plain}</p>
                <p className="type-small text-primary leading-relaxed">
                  <FlaskConical size={10} className="inline mr-1" />
                  {st.ours}
                </p>
              </div>
            ))}
          </div>
        </div>
        <SectionQuestions section="crypto-agility" items={SECTION_QUESTIONS} />
      </LearnSection>

      {/* 7 — GPU, ASIC, NPU */}
      <ReaderSection sectionId="gpu-asic-npu" steps="auto">
        <SectionHeader icon={Server} title="GPU, ASIC and NPU" />
        <div className="space-y-4 text-sm text-foreground/80">
          <ReaderSubsection subsectionId="gpu-asic-npu-gpus" title="GPUs" className="space-y-4">
            <p>
              <strong>GPUs</strong> can expose parallel work within one operation and across many
              operations. Launch and transfer overhead, kernel partition and batch size all affect
              the result. The retained Metal measurements below compare key-generation throughput;
              they do not establish single-signature or TLS-handshake latency.
            </p>
            <Ours>
              {GPU_BATCH.note} At a batch of 256 the GPU lost to the CPU; at 65,536 it was 9.3× the
              all-core CPU. Signing was harder: {GPU_BATCH.signAt16k.note}
            </Ours>
            <Cited sources={['cupqcBlog', 'cupqcReq', 'cudaGpus']}>{CITED_FACTS.cupqc}</Cited>
          </ReaderSubsection>
          <ReaderSubsection subsectionId="gpu-asic-npu-asics" title="ASICs" className="space-y-4">
            <p>
              <strong>ASICs</strong> share the FPGA’s limits — bus transfers, one engine shared by
              many cores, a fixed area budget — and add their own: the circuits are fixed at
              tape-out, and designing them takes years and a large up-front investment. Whether the
              algorithm can still change afterwards depends on where its step-by-step sequence
              lives: hard-wired logic or microcode in ROM cannot follow a new parameter set or a
              revised standard, while writable, authenticated microcode or firmware can change the
              steps or parameters (but never add hardware the chip lacks), as the table below shows.
              Their reward is typically the highest clock and lowest power of any option.
            </p>
            <Cited sources={['adamsBridge', 'adamsBridgeSca', 'openTitanKmac']}>
              {CITED_FACTS.adamsBridge} Choosing only the highest security level keeps the silicon
              small — and means ML-DSA-44/65 users get no help from it. The speed figures below are
              documented figures for a named version, from RTL simulation, not silicon measurements.
            </Cited>
            <Cited sources={['tesseraRtl']}>
              {CITED_FACTS.tesseraAccelerator}{' '}
              <Link
                to="/learn/arch-quantum-impact?tab=workshop&step=5"
                className="underline hover:text-foreground"
              >
                See Tessera next to the other trust hardware
              </Link>
              .
            </Cited>
          </ReaderSubsection>
          <ReaderSubsection
            subsectionId="gpu-asic-npu-capacity"
            title="Capacity, size and power: from tiny FPGAs to custom silicon"
          >
            <div className="space-y-2">
              <div className="text-sm font-bold text-foreground">
                Capacity, size and power: from tiny FPGAs to custom silicon
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border text-left text-muted-foreground">
                      <th className="py-1.5 pr-2">FPGA</th>
                      <th className="py-1.5 pr-2">Logic</th>
                      <th className="py-1.5 pr-2">On-chip memory / DSP</th>
                      <th className="py-1.5 pr-2">Package</th>
                      <th className="py-1.5">Power, as published</th>
                    </tr>
                  </thead>
                  <tbody>
                    {FPGA_LADDER.map((f) => (
                      <tr
                        key={f.part}
                        className={`border-b border-border/50 align-top ${f.part.includes('K26') ? 'bg-primary/5 font-medium' : ''}`}
                      >
                        <td className="py-1.5 pr-2">
                          <a
                            href={f.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline hover:text-primary"
                          >
                            {f.part}
                          </a>
                        </td>
                        <td className="py-1.5 pr-2">{f.logic}</td>
                        <td className="py-1.5 pr-2">{f.memory}</td>
                        <td className="py-1.5 pr-2">{f.pkg}</td>
                        <td className="py-1.5 text-muted-foreground">{f.power}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border text-left text-muted-foreground">
                      <th className="py-1.5 pr-2">ASIC PQC engine</th>
                      <th className="py-1.5 pr-2">Node</th>
                      <th className="py-1.5 pr-2">Area</th>
                      <th className="py-1.5 pr-2">Power</th>
                      <th className="py-1.5">Performance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ASIC_ENGINES.map((a) => (
                      <tr key={a.engine} className="border-b border-border/50 align-top">
                        <td className="py-1.5 pr-2">
                          <a
                            href={a.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline hover:text-primary"
                          >
                            {a.engine}
                          </a>
                        </td>
                        <td className="py-1.5 pr-2">{a.node}</td>
                        <td className="py-1.5 pr-2">{a.area}</td>
                        <td className="py-1.5 pr-2">{a.power}</td>
                        <td className="py-1.5 text-muted-foreground">{a.perf}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-foreground/80 leading-relaxed">
                Read the two tables together. A complete ML-DSA + ML-KEM engine fits in about 0.05
                square millimetres of 5 nm silicon (the table&apos;s physical figure covers the core
                masking but not the masked Keccak, so it leaves out part of the final side-channel
                protection), and lattice ASICs run in milliwatts or less. The same engines in an
                FPGA need a mid-sized part like our K26 — far more silicon and power — because
                programmable logic pays for its flexibility:
              </p>
              <Cited sources={[]}>
                {FPGA_ASIC_GAP.text}{' '}
                <a
                  href={FPGA_ASIC_GAP.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  Kuon &amp; Rose, “Measuring the gap between FPGAs and ASICs” (FPGA 2006)
                </a>
              </Cited>
            </div>
          </ReaderSubsection>

          <ReaderSubsection
            subsectionId="gpu-asic-npu-commercial-ip"
            title="Buying it instead of building it: commercial PQC hardware IP"
          >
            <div className="space-y-2">
              <div className="text-sm font-bold text-foreground">
                Buying it instead of building it: commercial PQC hardware IP
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border text-left text-muted-foreground">
                      <th className="py-1.5 pr-2">Vendor / IP</th>
                      <th className="py-1.5 pr-2">Algorithms</th>
                      <th className="py-1.5 pr-2">Size (as published)</th>
                      <th className="py-1.5 pr-2">Performance</th>
                      <th className="py-1.5">Side-channel claim</th>
                    </tr>
                  </thead>
                  <tbody>
                    {IP_VENDORS.map((v) => (
                      <tr
                        key={v.vendor + v.product}
                        className="border-b border-border/50 align-top"
                      >
                        <td className="py-1.5 pr-2">
                          <a
                            href={v.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline hover:text-primary font-medium"
                          >
                            {v.vendor}
                          </a>
                          <div className="text-muted-foreground">{v.product}</div>
                        </td>
                        <td className="py-1.5 pr-2">{v.algorithms}</td>
                        <td className="py-1.5 pr-2">{v.size}</td>
                        <td className="py-1.5 pr-2">{v.perf}</td>
                        <td className="py-1.5">{v.sca}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-foreground/80 leading-relaxed">
                {IP_VENDOR_NOTE} Browse PQC hardware IP cores, HSMs and crypto libraries across the{' '}
                <Link to="/migrate" className="text-primary underline hover:text-foreground">
                  Migrate Product Catalog
                </Link>
                .
              </p>
              <div className="rounded-lg border border-warning/30 bg-warning/5 p-3 space-y-1.5">
                <div className="text-xs font-bold text-warning">
                  In plain English: constant-time vs masked
                </div>
                <p className="text-xs text-foreground/85 leading-relaxed">
                  <strong>Constant-time</strong> means the circuit takes exactly the same time and
                  follows the same steps whatever the secret key is, so a stopwatch learns nothing.
                  It is cheap. <strong>Masking</strong> goes further: every secret value is split
                  into random pieces (“shares”) that are processed separately and only recombine at
                  the end, which is designed to reduce the leakage that power and electromagnetic
                  analysis can use. How much it helps depends on the masking order (how many shares)
                  and on the leakage model and assumptions the design was analyzed and tested under;
                  it is not a blanket guarantee, and implementation flaws, attacks of a higher order
                  than the one tested, or leakage nobody modeled can still defeat a masked design.
                  Every share has to be carried, refreshed with fresh randomness and recombined
                  carefully, which costs extra area, randomness and time, and the cost grows with
                  the number of shares. Being built as an ASIC does not by itself show that a design
                  resists physical attacks.
                </p>
              </div>
            </div>
          </ReaderSubsection>

          <ReaderSubsection
            subsectionId="gpu-asic-npu-side-channel-cost"
            title="What side-channel protection costs"
          >
            <div className="space-y-2">
              <div className="text-sm font-bold text-foreground">
                What side-channel protection costs
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border text-left text-muted-foreground">
                      <th className="py-1.5 pr-2">Implementation</th>
                      <th className="py-1.5 pr-2">Protection</th>
                      <th className="py-1.5 pr-2">Cost vs unprotected</th>
                      <th className="py-1.5">Platform</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MASKING_COSTS.map((m) => (
                      <tr key={m.impl} className="border-b border-border/50 align-top">
                        <td className="py-1.5 pr-2">
                          <a
                            href={m.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline hover:text-primary"
                          >
                            {m.impl}
                          </a>
                        </td>
                        <td className="py-1.5 pr-2">{m.protection}</td>
                        <td className="py-1.5 pr-2 text-foreground">{m.cost}</td>
                        <td className="py-1.5 text-muted-foreground">{m.platform}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <ul className="text-xs text-foreground/85 space-y-1 list-disc pl-4">
                {MASKING_TAKEAWAYS.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <p className="type-small text-muted-foreground">
                Published, not measured by us. Our own KV260 engines were built for speed and have
                not yet been evaluated against power or electromagnetic analysis — a planned later
                phase.
              </p>
            </div>
          </ReaderSubsection>

          <ReaderSubsection
            subsectionId="gpu-asic-npu-reprogrammed"
            title="Can an ASIC be reprogrammed? Partly — it depends where the “recipe” lives"
          >
            <div className="space-y-2">
              <div className="text-sm font-bold text-foreground">
                Can an ASIC be reprogrammed? Partly — it depends where the “recipe” lives
              </div>
              <p className="text-xs text-foreground/80 leading-relaxed">
                Many crypto engines are <strong>microcoded</strong>: fixed hardware (multipliers,
                Keccak, memories) follows a stored list of steps, like a kitchen following a recipe
                card. If that card is in writable memory, a signed update can change the step order,
                the parameter sets or fix a bug — but never add hardware the chip lacks. If the card
                is burned into ROM, nothing changes after manufacture. Adams Bridge is microcoded,
                and its microcode is in ROM.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border text-left text-muted-foreground">
                      <th className="py-1.5 pr-2">Approach</th>
                      <th className="py-1.5 pr-2">In plain English</th>
                      <th className="py-1.5 pr-2">Can change after manufacture</th>
                      <th className="py-1.5">Cannot change</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ASIC_AGILITY.map((a) => (
                      <tr key={a.mechanism} className="border-b border-border/50 align-top">
                        <td className="py-1.5 pr-2 font-medium text-foreground">
                          {a.url ? (
                            <a
                              href={a.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline hover:text-primary"
                            >
                              {a.mechanism}
                            </a>
                          ) : (
                            a.mechanism
                          )}
                          {a.sourceText && (
                            <div className="type-small font-normal text-muted-foreground">
                              {a.sourceText}
                            </div>
                          )}
                        </td>
                        <td className="py-1.5 pr-2">{a.plain}</td>
                        <td className="py-1.5 pr-2 text-status-success">{a.canChange}</td>
                        <td className="py-1.5 text-muted-foreground">{a.cannotChange}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-foreground/80 leading-relaxed">
                The practical middle path for crypto agility in silicon: put the stable building
                blocks (Keccak, NTT, modular multiply) in hardware and keep each scheme’s steps in
                updatable firmware — most of the ASIC’s efficiency, much of the FPGA’s flexibility.
              </p>
            </div>
          </ReaderSubsection>

          <ReaderSubsection subsectionId="gpu-asic-npu-npus" title="NPUs" className="space-y-4">
            <p>
              <strong>NPUs</strong> accelerate tensor graphs with backend-specific operators and
              numeric types. Exact wide values can be represented in low-width limbs, but the full
              computation also needs correct accumulation, reconstruction and modular reduction.
              Keccak needs bitwise operations and rotations, so a multiply-accumulate primitive
              alone is not a demonstrated Keccak kernel. The i.MX95 includes Cortex-A55 CPU cores
              alongside its NPU; the cost of coordinating them depends on the chosen partition.
            </p>
            <Ours label="Our own evaluation (desk analysis, not measured)">
              Our i.MX95 desk study did not select or prototype PQC NPU offload. It identifies
              kernel mapping and data movement as questions to test, not a measured slowdown or
              proof that no NPU implementation is possible. Our NPU use here is behavior monitoring.
              In the Models workshop, recompose the exact 23-bit example and compare a missing
              software operator, a measured inefficient FPGA partition and loss from a single-byte
              encoding.
            </Ours>
            <Cited sources={['imx95', 'tensorFhe']}>
              {CITED_FACTS.imx95Npu} {CITED_FACTS.tensorFhe}
            </Cited>
          </ReaderSubsection>
        </div>
        <SectionQuestions section="gpu-asic-npu" items={SECTION_QUESTIONS} />
      </ReaderSection>

      {/* 8 — Lessons */}
      <LearnSection
        sectionId="lessons"
        title="Lessons: Owning an Instruction Is Not Using It"
        icon={<GraduationCap size={24} className="text-secondary" />}
      >
        <div className="space-y-3 text-sm text-foreground/80">
          <Ours>
            <ul className="list-disc pl-4 space-y-1.5">
              <li>
                <strong>AES ran in software on every board</strong> until a compile flag was set.{' '}
                {ISA_EFFECTS.aesBeforeAfter.note} Speed-up at 16 KiB: M4 Pro{' '}
                {ISA_EFFECTS.aesBeforeAfter.speedup.m4pro}, i.MX 95{' '}
                {ISA_EFFECTS.aesBeforeAfter.speedup.mx95}, KV260{' '}
                {ISA_EFFECTS.aesBeforeAfter.speedup.kv260}.
              </li>
              <li>
                <strong>A library chose the wrong kernel for our core.</strong>{' '}
                {ISA_EFFECTS.rsaWrongKernel.note}{' '}
                {ISA_EFFECTS.rsaWrongKernel.rows.map((r) => `${r.key} ${r.gain}`).join(', ')}.
              </li>
              <li>
                <strong>An instruction can be present, unused — and then only a modest win.</strong>{' '}
                {ISA_EFFECTS.keccakAsmOff.note}
              </li>
              <li>
                <strong>An accelerator slower than the CPU is not an accelerator.</strong> Our first
                Keccak FPGA engine needed {OFFLOAD_ROUND_TRIP.perJobUs} µs per hash where the A53
                needed about 12 µs — we removed it, and dropped SHA-2 from the fabric for the same
                reason.
              </li>
            </ul>
          </Ours>
          <p>
            The practical checklist: find where the time actually goes; check which instructions the
            core really has <em>and</em> that the build uses them; prefer acceleration inside the
            CPU for small, latency-sensitive operations; offload only whole operations; and measure
            end to end, under concurrency, against the best CPU path — not the reference code.
          </p>
        </div>
        <SectionQuestions section="lessons" items={SECTION_QUESTIONS} />
      </LearnSection>

      <div className="text-center">
        <RoleButton
          emphasis="primary"
          onClick={onNavigateToWorkshop}
          className="inline-flex items-center gap-2 px-6 py-3 font-bold rounded-lg transition-colors"
        >
          Start Workshop <ArrowRight size={18} />
        </RoleButton>
        <p className="text-xs text-muted-foreground mt-2">
          Seven acceleration models and five building blocks in plain English, then our own
          measurements and FPGA labs.
        </p>
      </div>

      <RecordDecisionLink topic="hsm-choice" />
      <ReadingCompleteButton />
    </div>
  )
}
