// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { Layers, Blocks, BarChart3, CircuitBoard, ArrowLeftRight } from 'lucide-react'
import { AccelerationIntroduction } from './components/AccelerationIntroduction'
import { AccelDecisionGateVisual } from './components/PQCHardwareAccelVisuals'
import { AccelerationExercises, type SimulationConfig } from './components/AccelerationExercises'
import { AccelerationModelExplainer } from './workshop/AccelerationModelExplainer'
import { BuildingBlocksExplainer } from './workshop/BuildingBlocksExplainer'
import { PlatformExplorer } from './workshop/PlatformExplorer'
import { FpgaLimitsLab } from './workshop/FpgaLimitsLab'
import { OffloadLab } from './workshop/OffloadLab'
import type { ModelId } from './data/models'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'acceleration-models',
    title: 'Step 1: Acceleration Models, Explained',
    description:
      'Scalar, SIMD, crypto instructions, GPU, FPGA, ASIC and NPU — each as an everyday analogy plus an animated diagram of the mechanism.',
    icon: Layers,
    frame: {
      shows:
        'Seven ways to run the same signature arithmetic, from a scalar CPU core to an NPU, each with an analogy, an animated mechanism and a fit rating for ML-DSA, SLH-DSA, single operations and large batches.',
      limits:
        'The fit ratings are authored guidance for the illustrated workload, not a benchmark of every implementation, and “Not demonstrated” means the evidence here does not establish the case. The ASIC entry is cited from public sources and the NPU entry is a desk assessment that was never prototyped.',
      withYourTools:
        'Run lscpu on Linux, or sysctl hw.optional.arm on an Apple silicon Mac, to list the crypto instructions your own CPU reports, and place each accelerator you own into one of the seven models.',
    },
  },
  {
    id: 'building-blocks',
    title: 'Step 2: Building Blocks, Explained',
    description:
      'Montgomery reduction, the NTT, the Keccak permutation, SHA-3 and SHAKE — what accelerators actually speed up.',
    icon: Blocks,
    frame: {
      shows:
        'How a modular reduction, a polynomial transform and a bit-shuffling permutation each work, why ML-DSA, ML-KEM and SLH-DSA spend their time in them, and which instructions or hardware speed each one up.',
      limits:
        'The pictures use small teaching numbers, such as the decimal Montgomery example with N = 97, not the real word sizes. The lists of what accelerates each block name techniques, not measured gains.',
      withYourTools:
        'Profile one of your own signing or hashing workloads, for example with perf record on Linux, and see whether the time lands in NTT, Keccak or reduction code before you shop for an accelerator.',
    },
  },
  {
    id: 'our-measurements',
    title: 'Step 3: Our Measurements',
    description:
      'Current seven-platform classical, PQC and hybrid CPU results, plus the historical Arm and KV260 FPGA experiments that explain the acceleration mechanisms.',
    icon: BarChart3,
    frame: {
      shows:
        'Two separate result sets: a reviewed seven-platform snapshot of classical, pure PQC and hybrid operations through PKCS#11 on CPUs, and earlier Arm and KV260 experiments that isolate what one software or FPGA change did.',
      limits:
        'Each figure is a recorded result from the project’s own boards and laptops, dated October 2026 for the common set and September 2026 for the experiments, not a vendor specification. The sets use different workloads and must not share a ratio, and the common set uses no FPGA, GPU or NPU offload.',
      withYourTools:
        'Benchmark your own hardware for one operation, for example openssl speed ecdsap256 for a classical baseline, and compare it with these results only for the same operation and thread count.',
    },
  },
  {
    id: 'fpga-limits',
    title: 'Step 4: FPGA Limits Lab',
    description:
      'LUTs and block RAM, why the clock depends on your design, and why ML-DSA gained only +29% on our KV260.',
    icon: CircuitBoard,
    frame: {
      shows:
        'Why an FPGA is not a free speed-up: what the KV260 device contains, how much of it the routed designs used, how the clock follows the routed design, and why the ML-DSA signer gained only 29 percent.',
      limits:
        'The figures describe the project’s own designs on one Kria KV260. The timing slider uses the 4.01 to 4.16 ns band those routed builds landed in, so it is not a timing analysis of your design, and the eight-lane design is an estimate that was never built.',
      withYourTools:
        'After synthesis in your FPGA tool, read the utilization and timing reports (in Vivado, report_utilization and report_timing_summary) and check block RAM use and worst negative slack before adding a lane or an engine.',
    },
  },
  {
    id: 'offload-lab',
    title: 'Step 5: Offload, Sharing and Batching',
    description:
      'The CPU↔accelerator round trip, one engine shared by many cores, and how batch size changes the measured GPU result.',
    icon: ArrowLeftRight,
    frame: {
      shows:
        'What the trip between CPU and accelerator costs: a break-even calculator seeded with a measured KV260 hash engine, one signing engine shared by one or four threads, and GPU batch results from a Metal ML-DSA-65 study.',
      limits:
        'The calculator is a straight line of fixed cost plus cost per job, so it leaves out queueing and cache effects. The GPU bars are one study on an Apple M5 Max from June 2026, and they do not measure single-operation latency.',
      withYourTools:
        'Time one call to your own accelerator or HSM with a batch of 1 and a batch of 100, then divide the difference to find its fixed cost per call and its cost per job.',
    },
  },
]

export const PQCHardwareAccelerationModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    title="PQC Hardware Acceleration"
    description="How post-quantum signatures are accelerated on CPUs, GPUs, FPGAs, ASICs and NPUs — backed by common CPU measurements across seven platforms and focused Arm/KV260 acceleration experiments."
    learn={(api) => <AccelerationIntroduction onNavigateToWorkshop={() => api.goToWorkshop()} />}
    visual={(api) => (
      <ModuleVisualTab
        moduleId={manifest.id}
        diagram={<AccelDecisionGateVisual />}
        onOpenWorkshop={() => api.goToWorkshop()}
      />
    )}
    exercises={(api) => (
      <AccelerationExercises
        onNavigateToSimulate={() => api.goToWorkshop()}
        onSetSimulationConfig={(config: SimulationConfig) =>
          api.openWorkshopStep(config.step, { model: config.model })
        }
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey, config, goToStep) => {
      switch (index) {
        case 0:
          return (
            <AccelerationModelExplainer
              key={`models-${configKey}`}
              initialModel={config?.model as ModelId | undefined}
              goToStep={goToStep}
            />
          )
        case 1:
          return <BuildingBlocksExplainer key={`blocks-${configKey}`} goToStep={goToStep} />
        case 2:
          return <PlatformExplorer key={`platforms-${configKey}`} />
        case 3:
          return <FpgaLimitsLab key={`fpga-${configKey}`} />
        case 4:
          return <OffloadLab key={`offload-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
