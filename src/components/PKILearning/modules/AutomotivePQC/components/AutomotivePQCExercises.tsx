// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  SAMPLE_CHALLENGE_BYTES,
  buildCarKeyFlow,
  fragmentCount,
  summarizeCarKeyFlow,
} from '../data/carKeyProtocolData'

/** Text for the car key exercise, computed from the same model the explorer uses. */
function carKeyObservation(): string {
  const flow = buildCarKeyFlow({
    challengeBytes: SAMPLE_CHALLENGE_BYTES,
    ownerCertRoute: 'direct-carmaker',
    radio: 'nfc',
  })
  const classical = summarizeCarKeyFlow(flow, 'classical')
  const pqc = summarizeCarKeyFlow(flow, 'pqc')
  const publicFragments = fragmentCount('nfc', 1184)
  const returnFragments = fragmentCount('nfc', 1088)
  return `This is a fictional sample, not the CCC wire format. Under the sample assumption of 256 B NFC fragments, the ML-KEM-768 public value (1,184 B) takes ${publicFragments} fragments and the returned ciphertext (1,088 B) takes ${returnFragments} more: ${publicFragments} + ${returnFragments} = ${publicFragments + returnFragments} fragments for 2,272 B, because they are separate messages. The whole flow adds up to ${classical.totalBytes.toLocaleString()} payload bytes classical and ${pqc.totalBytes.toLocaleString()} B PQC, of which the carmaker network carries ${(classical.transports.network?.bytes ?? 0).toLocaleString()} and ${(pqc.transports.network?.bytes ?? 0).toLocaleString()} and the local NFC radio the rest. Local key derivation is not transmitted and radio discovery events are not counted. BLE uses larger fragments (512 B in this sample), and UWB ranging carries only a 16 B ranging message. The page assumes no elapsed time: any time you see comes from the service times you type in.`
}

export interface WorkshopConfig {
  step: number
}

interface ExercisesProps {
  onNavigateToWorkshop: () => void
  onSetWorkshopConfig?: (config: WorkshopConfig) => void
}

interface Scenario {
  id: string
  title: string
  description: string
  badge: string
  badgeColor: string
  observe: string
  config: WorkshopConfig
}

export const AutomotivePQCExercises: React.FC<ExercisesProps> = ({
  onNavigateToWorkshop,
  onSetWorkshopConfig,
}) => {
  const scenarios: Scenario[] = [
    {
      id: 'zonal-architecture-crypto-audit',
      title:
        '1. Zonal Architecture Crypto Audit — Map quantum-vulnerable crypto across vehicle zones',
      description:
        "Select an autonomous shuttle with zonal architecture in the Vehicle Architecture Mapper. Examine each zone's ECU count, bus protocol, and quantum-vulnerable crypto. Identify which zones need immediate PQC migration.",
      badge: 'Architecture',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        'The ADAS zone runs 12+ ECUs on automotive Ethernet with ECDSA P-256 signing \u2014 highest quantum exposure. The body zone is mostly LIN with a CAN secondary bus: its AES-128 immobilizer is symmetric, but the digital car key uses ECDH/ECDSA P-256 and is quantum-vulnerable. Zonal architecture concentrates crypto risk in zone controllers; in this mapper the style toggle changes only the explanatory note, not the ECU counts or buses.',
      config: { step: 0 },
    },
    {
      id: 'lidar-signing-throughput',
      title:
        '2. LiDAR Signing Throughput Challenge — Compare PQC signing speed for high-bandwidth sensors',
      description:
        'Enable LiDAR (300 MB/s, 20 Hz) in the Sensor Data Integrity Simulator. Compare ML-DSA-44 vs FN-DSA-512 signing throughput. Determine whether per-frame signing meets the 100 ms LiDAR latency budget shown for the sensor.',
      badge: 'Sensor',
      badgeColor: 'bg-secondary/10 text-secondary border-secondary/50',
      observe:
        'The size trade is the one you can rely on: FN-DSA-512 signatures are 666 B against ML-DSA-44’s 2,420, which is what matters on CAN FD, while LiDAR on Ethernet can carry either. The speed trade runs the other way — ML-DSA-44 signs faster than FN-DSA-512 — but per-frame timings depend entirely on the target silicon and whether it has a hardware accelerator, so measure on YOUR ECU against your frame budget rather than trusting a figure from someone else’s board.',
      config: { step: 1 },
    },
    {
      id: 'v2x-channel-load',
      title: '2b. V2X Channel Load — How many PQC-signed vehicles fit on one channel?',
      description:
        'Scroll to the V2X Channel Load panel in the Sensor Data Integrity Simulator. At the default 100 vehicles, compare ECDSA P-256, FN-DSA-512 and ML-DSA-44 signatures against the 6 Mbps IEEE 802.11p default rate, then move the slider to find where each one fills the channel.',
      badge: 'V2X',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        'At 10 Hz BSMs, signature bytes alone fill 6 Mbps at about 1,171 vehicles for ECDSA P-256, about 112 for FN-DSA-512 and only about 30 for ML-DSA-44 — 100 vehicles with ML-DSA-44 is 19.36 Mbps. This is a model estimate that ignores the BSM payload, 1609.2 headers, certificate attachment and MAC/PHY/CSMA overhead, so a real channel congests sooner. The US has moved from DSRC to C-V2X (FCC ET Docket 19-138), but the capacity problem carries over.',
      config: { step: 1 },
    },
    {
      id: 'asil-d-braking-crypto',
      title:
        '3. ASIL-D Braking Crypto Verification — Validate PQC timing for safety-critical braking',
      description:
        'Select Electronic Braking (ASIL-D) in the Safety-Crypto Analyzer. Evaluate whether ML-DSA-44 verification meets the 10ms safety timing deadline. Compare fail-operational design patterns for PQC.',
      badge: 'Safety',
      badgeColor: 'bg-status-warning/20 text-status-warning border-status-warning/50',
      observe:
        'ML-DSA-44 verification (~0.3ms on automotive SoC) easily fits the 10ms budget. However, in this module’s example, braking is assumed to need fail-operational behaviour: if the PQC path stalls, a second verification path that does not depend on the PQC code could keep braking while the failure is logged. Whether a design needs this, and what the second path is, comes from the function’s hazard analysis and safety goals, not from the ASIL letter; no standard cited here requires a classical backup.',
      config: { step: 2 },
    },
    {
      id: 'fleet-ota-pqc-campaign',
      title:
        '4. Fleet OTA Campaign with PQC Signatures — Assess signature overhead for mass firmware updates',
      description:
        'Open the OTA Orchestration Planner and compare its illustrative signature-overhead and campaign calculations. Load & Run opens this step without resetting your current fleet size or signature selection. The observations below describe the default six-target teaching sample with ML-DSA-65, not every current configuration.',
      badge: 'OTA',
      badgeColor: 'bg-status-error/20 text-status-error border-status-error/50',
      observe:
        'For the planner’s default target set with ML-DSA-65, read Total Firmware, Sig Overhead, and Critical Path from its metrics. Compare the dependency path shown by the gateway and ADAS updates. Those values are illustrative calculations in the planner’s displayed units, not measured benchmarks; assess actual update timing and bandwidth with your own production tools.',
      config: { step: 3 },
    },
    {
      id: 'nfc-car-key-fragmentation',
      title:
        '5. NFC Car Key PQC Fragmentation — Analyze ML-KEM fragment behavior over NFC transports',
      description:
        'Select NFC in the Car Key Protocol Explorer and switch to PQC mode. Observe how the ML-KEM-768 public value and the returned ciphertext fragment across NFC messages, and compare the carmaker-network bytes with the local-radio bytes. Then enter your own service-time assumptions to see an elapsed time.',
      badge: 'Car Key',
      badgeColor: 'bg-status-info/20 text-status-info border-status-info/30',
      observe: carKeyObservation(),
      config: { step: 4 },
    },
    {
      id: '20-year-vehicle-crqc-exposure',
      title: '6. 20-Year Vehicle CRQC Exposure — Plan crypto lifecycle for long-lived vehicles',
      description:
        'Configure a 2027 model-year vehicle with 20-year road life in the Lifecycle Migration Roadmap. Set CRQC arrival to 2035. Examine the vulnerability window and planned OTA crypto upgrade windows.',
      badge: 'Capstone',
      badgeColor: 'bg-secondary/10 text-secondary border-secondary/50',
      observe:
        'A 2027 vehicle lasts until 2047 \u2014 12 years past the 2035 CRQC estimate. Under the existing four-year cadence, only 2031 is strictly before both the assumed 2035 arrival and 2047 retirement: one useful pre-exposure opportunity. The 2035 slot is not before arrival. The sample therefore has a possible pre-exposure update path; verify that the device, signed-update authority and verification chain can actually support it before relying on that path. If arrival is before the vehicle enters service, this sample instead needs readiness at entry.',
      config: { step: 5 },
    },
  ]

  const handleLoadAndRun = (scenario: Scenario) => {
    onSetWorkshopConfig?.(scenario.config)
    onNavigateToWorkshop()
  }

  return (
    <div className="space-y-6 w-full">
      <div className="glass-panel p-6">
        <h2 className="type-section-title mb-2">Guided Exercises</h2>
        <p className="text-muted-foreground text-sm">
          Work through these scenarios to explore zonal architecture crypto audits, sensor signing
          throughput, V2X channel load, safety-critical timing, OTA campaigns, car key protocols,
          and vehicle lifecycle planning. Each exercise opens the matching Workshop step &mdash;
          click &quot;Load &amp; Run&quot; to begin.
        </p>
      </div>

      <div className="space-y-4">
        {scenarios.map((scenario) => (
          <div key={scenario.id} className="glass-panel p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="type-block-title">{scenario.title}</h3>
                  <span className={`type-chip px-2 py-0.5 rounded border ${scenario.badgeColor}`}>
                    {scenario.badge}
                  </span>
                </div>
                <p className="text-sm text-foreground/80 mb-2">{scenario.description}</p>
                <p className="text-xs text-muted-foreground">
                  <strong>What to observe:</strong> {scenario.observe}
                </p>
              </div>
              <Button
                variant="ghost"
                onClick={() => handleLoadAndRun(scenario)}
                className="max-md:min-h-touch btn btn-primary flex items-center gap-2 px-4 py-2 shrink-0"
              >
                <Play size={14} fill="currentColor" /> Load &amp; Run
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
