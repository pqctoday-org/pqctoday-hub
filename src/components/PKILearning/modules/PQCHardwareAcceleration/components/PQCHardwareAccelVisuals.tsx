// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  DecisionGateTree,
  ProportionalByteBar,
  type ByteBarRow,
  type DecisionGate,
  type DecisionScenario,
} from '@/components/grammar/infographics'
import { ALGORITHM_USES, CAPACITY_LIMIT } from '../data/agility'
import { MODELS } from '../data/models'
import { OFFLOAD_ROUND_TRIP } from '../data/measurements'

const SHARED_MONITOR_LUTS = 5167

function buildAccelDecisionData(): {
  gates: DecisionGate[]
  scenarios: DecisionScenario[]
} {
  const simdModel = MODELS.find((m) => m.id === 'simd')
  const gpuModel = MODELS.find((m) => m.id === 'gpu')
  const slhShake = ALGORITHM_USES.find((a) => a.algorithm.startsWith('SLH-DSA-SHAKE'))

  const gates: DecisionGate[] = [
    {
      id: 'profile-hotspot',
      number: 1,
      question: 'Profile hotspot & verify build dispatch',
    },
    {
      id: 'latency-vs-batch',
      number: 2,
      question: 'Single-op latency vs large batch GPU crossover',
    },
    {
      id: 'whole-vs-bus-tax',
      number: 3,
      question: 'Whole-operation offload vs round-trip bus tax',
    },
  ]

  const scenarios: DecisionScenario[] = [
    {
      id: 'cpu-simd-isa',
      label: 'ML-DSA / ML-KEM Low-Latency Service (CPU SIMD & Crypto ISA)',
      answers: [
        {
          gateId: 'profile-hotspot',
          answer: 'NTT + SHAKE hotspots; verify assembly/ISA flags are actually compiled in',
          tone: 'ok',
        },
        {
          gateId: 'latency-vs-batch',
          answer: 'Single-op / low-latency TLS or API signing (no batch queue)',
          tone: 'ok',
        },
        {
          gateId: 'whole-vs-bus-tax',
          answer: 'Zero bus round trip; stays inside CPU registers',
          tone: 'ok',
        },
      ],
      verdict: `Use ${simdModel?.label ?? 'SIMD vector units'} & CPU crypto instructions first`,
      verdictTone: 'ok',
      explanation:
        'NEON/AVX2 vector code and SHA-3/SHA-2 instructions accelerate ML-DSA and ML-KEM with zero DMA overhead. Always confirm actual dispatch — CPU flags alone do not prove an algorithm uses vector instructions.',
    },
    {
      id: 'gpu-large-batch',
      label: 'Large-Batch Keygen / Bulk Signing (GPU Kernel)',
      answers: [
        {
          gateId: 'profile-hotspot',
          answer: 'Many independent operations with early-exit signing kernel',
          tone: 'info',
        },
        {
          gateId: 'latency-vs-batch',
          answer: 'Batch well above crossover (~1,000–2,000+ keys; not single-op latency)',
          tone: 'ok',
        },
        {
          gateId: 'whole-vs-bus-tax',
          answer: 'Bulk batch amortizes GPU launch and memory transfer',
          tone: 'ok',
        },
      ],
      verdict: `${gpuModel?.label ?? 'GPU'} pays off only at large batches with early-exit kernels`,
      verdictTone: 'info',
      explanation:
        'In the retained Apple Metal ML-DSA-65 study, GPU key generation lost to the CPU at batch 256 and won 9.3× at 65,536; signing needed early exit so one straggler retry loop did not stall the batch. Does not establish batch-1 latency.',
    },
    {
      id: 'fpga-whole-slh',
      label: 'Hash-Bound SLH-DSA-SHAKE-s on Constrained Host (Whole-Op FPGA)',
      answers: [
        {
          gateId: 'profile-hotspot',
          answer: `${slhShake?.algorithm ?? 'SLH-DSA-SHAKE'}: ~2M Keccak permutations per 128s signature`,
          tone: 'warn',
        },
        {
          gateId: 'latency-vs-batch',
          answer: 'Single-op latency is seconds on a small ARM core',
          tone: 'warn',
        },
        {
          gateId: 'whole-vs-bus-tax',
          answer: 'Whole-operation Keccak engine amortizes bus transfer (26–31× KV260 gain)',
          tone: 'ok',
        },
      ],
      verdict: 'Offload whole operations where compute dominates transfer; keep CPU fallback',
      verdictTone: 'ok',
      explanation:
        'Whole-operation SLH-DSA-SHAKE-s offload on the KV260 delivered 26–31× speedup because seconds of Keccak work dwarf DMA cost — whereas ML-DSA-65 on the same FPGA gained only +29% over CPU.',
    },
    {
      id: 'per-hash-anti-pattern',
      label: 'Fine-Grained Per-Hash / NTT-Only Offload (Bus-Tax Trap)',
      answers: [
        {
          gateId: 'profile-hotspot',
          answer: 'Short primitive call (single hash batch or one NTT pass)',
          tone: 'warn',
        },
        {
          gateId: 'latency-vs-batch',
          answer: 'Repeated CPU ↔ accelerator round trips per signature',
          tone: 'critical',
        },
        {
          gateId: 'whole-vs-bus-tax',
          answer: `Fixed ${OFFLOAD_ROUND_TRIP.fixedUs.toLocaleString('en-US')} µs call tax exceeds ${Math.round(OFFLOAD_ROUND_TRIP.cpuPerJobUs * OFFLOAD_ROUND_TRIP.referenceBatch)} µs CPU runtime`,
          tone: 'critical',
        },
      ],
      verdict: 'Avoid fine-grained offload — bus overhead makes signing slower than CPU',
      verdictTone: 'critical',
      explanation: `On the measured KV260 Keccak batch engine, each call paid ${OFFLOAD_ROUND_TRIP.fixedUs.toLocaleString('en-US')} µs fixed overhead plus ${OFFLOAD_ROUND_TRIP.perJobUs} µs/job while the Cortex-A53 finished the same ${OFFLOAD_ROUND_TRIP.referenceBatch}-job batch in 359 µs.`,
    },
  ]

  return { gates, scenarios }
}

function buildFpgaLutRows(): ByteBarRow[] {
  const mldsa = CAPACITY_LIMIT.profiles[0]
  const hashsig = CAPACITY_LIMIT.profiles[1]
  const mldsaCoreLuts = mldsa.luts - SHARED_MONITOR_LUTS
  const hashsigCoreLuts = hashsig.luts - SHARED_MONITOR_LUTS
  const mldsaPct = Math.round((mldsa.luts / CAPACITY_LIMIT.deviceLuts) * 100)
  const hashsigPct = Math.round((hashsig.luts / CAPACITY_LIMIT.deviceLuts) * 100)

  return [
    {
      id: 'kv260-mldsa',
      label: mldsa.name,
      sublabel: `${mldsaPct}% of chip LUTs · ${mldsa.bram}/${CAPACITY_LIMIT.deviceBram} block RAM (95% BRAM)`,
      badge: 'Fits alone',
      badgeTone: 'ok',
      segments: [
        {
          id: 'mldsa-signers',
          label: '2× ML-DSA-65 signers',
          bytes: mldsaCoreLuts,
          tone: 'ok',
          detail: `Two whole-signature ML-DSA-65 engines use ${mldsaCoreLuts.toLocaleString('en-US')} LUTs (and drive block RAM to ${mldsa.bram}/${CAPACITY_LIMIT.deviceBram}).`,
        },
        {
          id: 'mldsa-monitor',
          label: 'Behavior monitor',
          bytes: SHARED_MONITOR_LUTS,
          tone: 'info',
          detail: `Shared hardware behavior monitor (${SHARED_MONITOR_LUTS.toLocaleString('en-US')} LUTs).`,
        },
      ],
    },
    {
      id: 'kv260-hashsig',
      label: hashsig.name,
      sublabel: `${hashsigPct}% of chip LUTs · 4 Keccak lanes at 240 MHz`,
      badge: 'Fits alone',
      badgeTone: 'ok',
      segments: [
        {
          id: 'hashsig-lanes',
          label: '4× Keccak lanes',
          bytes: hashsigCoreLuts,
          tone: 'info',
          detail: `Four Keccak lanes for SLH-DSA-SHAKE use ${hashsigCoreLuts.toLocaleString('en-US')} LUTs.`,
        },
        {
          id: 'hashsig-monitor',
          label: 'Behavior monitor',
          bytes: SHARED_MONITOR_LUTS,
          tone: 'neutral',
          detail: `Shared hardware behavior monitor (${SHARED_MONITOR_LUTS.toLocaleString('en-US')} LUTs).`,
        },
      ],
    },
    {
      id: 'kv260-combined',
      label: 'Both profiles loaded at once',
      sublabel: `Exceeds the ${CAPACITY_LIMIT.deviceLuts.toLocaleString('en-US')} LUT device even with one shared monitor`,
      badge: 'Exceeds chip',
      badgeTone: 'critical',
      segments: [
        {
          id: 'comb-mldsa',
          label: 'ML-DSA signers',
          bytes: mldsaCoreLuts,
          tone: 'warn',
          detail: `${mldsaCoreLuts.toLocaleString('en-US')} LUTs for two ML-DSA-65 signers.`,
        },
        {
          id: 'comb-hashsig',
          label: 'SLH-DSA Keccak lanes',
          bytes: hashsigCoreLuts,
          tone: 'critical',
          detail: `${hashsigCoreLuts.toLocaleString('en-US')} LUTs for four Keccak lanes.`,
        },
        {
          id: 'comb-monitor',
          label: 'Shared monitor (1×)',
          bytes: SHARED_MONITOR_LUTS,
          tone: 'info',
          detail: `Counting the ${SHARED_MONITOR_LUTS.toLocaleString('en-US')} LUT monitor only once still totals ${CAPACITY_LIMIT.combinedLuts.toLocaleString('en-US')} LUTs — requiring live profile swapping.`,
        },
      ],
    },
  ]
}

export const AccelDecisionGateVisual: FC = () => {
  const { gates, scenarios } = useMemo(() => buildAccelDecisionData(), [])
  return (
    <DecisionGateTree
      title="PQC Acceleration Selection Decision Gates"
      description="Trace how algorithm hotspots, single-op vs batch workload shapes, and offload round-trip taxes determine whether CPU SIMD/ISA, GPU batching, or whole-op FPGA acceleration actually wins."
      gates={gates}
      scenarios={scenarios}
      scenarioLabel="Workload & accelerator profile"
      note="Measure your own workload and build flags before buying offload hardware; always keep a verified software fallback path."
      source="PQCHardwareAcceleration measurements (OFFLOAD_ROUND_TRIP, GPU_BATCH) & agility data"
    />
  )
}

export const FpgaLutCapacityByteBarVisual: FC = () => {
  const rows = useMemo(() => buildFpgaLutRows(), [])
  return (
    <ProportionalByteBar
      title="KV260 FPGA LUT Capacity: Why Two Crypto Profiles Cannot Co-Exist"
      description="Compares routed KV260 lookup-table (LUT) utilization for the ML-DSA profile, the SLH-DSA Keccak profile, and both combined against the chip’s 117,120-LUT ceiling."
      rows={rows}
      unit="LUT"
      referenceLine={{
        value: CAPACITY_LIMIT.deviceLuts,
        label: 'KV260 chip LUT ceiling',
      }}
      note="ML-DSA also consumes 137/144 (95%) of on-chip block RAM. Because both profiles together require 154,045 LUTs even with one shared monitor, the KV260 swaps complete profiles live and runs uncovered algorithms on the ARM cores."
      source="Vivado utilization reports for PQC Today KV260 profiles (CAPACITY_LIMIT)"
    />
  )
}
