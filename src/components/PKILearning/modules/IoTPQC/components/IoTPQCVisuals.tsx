// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  DecisionGateTree,
  ProportionalByteBar,
  type ByteBarRow,
  type DecisionGate,
  type DecisionScenario,
} from '@/components/grammar/infographics'
import { formatBytes } from '@/lib/format/units'
import { DEVICE_CLASSES } from '../constants'
import { LEARN_FACTS } from '../learnFacts'

function buildChainAndHandshakeRows(): ByteBarRow[] {
  const class1Ram = DEVICE_CLASSES[1].ramBytes

  const chainRows: ByteBarRow[] = LEARN_FACTS.chainTable.map((entry) => {
    const exceedsClass1 = entry.sent > class1Ram
    const tone = !entry.quantumSafe ? 'critical' : exceedsClass1 ? 'warn' : 'ok'
    return {
      id: `iot-chain-${entry.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      label: entry.name,
      sublabel: '2-cert chain sent (leaf + intermediate; root stored on device)',
      badge: !entry.quantumSafe
        ? 'Quantum-vulnerable'
        : exceedsClass1
          ? 'Exceeds Class 1 RAM'
          : 'Fits under Class 1 RAM',
      badgeTone: tone,
      segments: [
        {
          id: `seg-${entry.name}`,
          label: 'Leaf + intermediate chain',
          bytes: entry.sent,
          tone,
          detail: `Model estimate: ${formatBytes(entry.sent)} sent on the wire (leaf + intermediate; trust anchor omitted per RFC 9846 §4.5.1).`,
        },
      ],
    }
  })

  const dtlsRow: ByteBarRow = {
    id: 'iot-hs-dtls-pq',
    label: 'DTLS 1.3 Handshake (ML-KEM-768 + ML-DSA-44)',
    sublabel: 'Full model handshake carrying certificate chain + KEM key exchange',
    badge: 'Exceeds Class 1 RAM',
    badgeTone: 'high',
    segments: [
      {
        id: 'seg-dtls-pq',
        label: 'DTLS 1.3 PQ total',
        bytes: LEARN_FACTS.dtlsPq.totalBytes,
        tone: 'high',
        detail: `Modeled DTLS 1.3 total (${formatBytes(LEARN_FACTS.dtlsPq.totalBytes)}) vs classical DTLS (${formatBytes(LEARN_FACTS.dtlsClassical.totalBytes)}).`,
      },
    ],
  }

  const edhocRow: ByteBarRow = {
    id: 'iot-hs-edhoc-pq',
    label: 'EDHOC Handshake by Reference (ML-KEM-768 + ML-DSA-44)',
    sublabel: 'References pre-provisioned credentials instead of sending full certificates',
    badge: 'Compact handshake',
    badgeTone: 'info',
    segments: [
      {
        id: 'seg-edhoc-pq',
        label: 'EDHOC PQ total',
        bytes: LEARN_FACTS.edhocPq.totalBytes,
        tone: 'info',
        detail: `Modeled EDHOC by-reference total (${formatBytes(LEARN_FACTS.edhocPq.totalBytes)}) vs classical EDHOC (${formatBytes(LEARN_FACTS.edhocClassical.totalBytes)}), avoiding full certificate chain transmission.`,
      },
    ],
  }

  return [...chainRows, dtlsRow, edhocRow]
}

function buildDeviceDecisionData(): {
  gates: DecisionGate[]
  scenarios: DecisionScenario[]
} {
  const c0 = DEVICE_CLASSES[0]
  const c1 = DEVICE_CLASSES[1]
  const c2 = DEVICE_CLASSES[2]
  const c4 = DEVICE_CLASSES[4]

  const gates: DecisionGate[] = [
    {
      id: 'device-class',
      number: 1,
      question: 'RFC 7228 / 7228bis RAM & flash class',
    },
    {
      id: 'operation-role',
      number: 2,
      question: 'On-device cryptographic role (verify / decaps vs sign)',
    },
    {
      id: 'handshake-fit',
      number: 3,
      question: 'Transport & credential delivery strategy',
    },
  ]

  const scenarios: DecisionScenario[] = [
    {
      id: 'iot-class-0',
      label: `${c0.name} (${c0.ramSpec} RAM) — Gateway-Mediated`,
      answers: [
        {
          gateId: 'device-class',
          answer: `${c0.name}: ${c0.ramSpec} RAM, ${c0.flashSpec} flash`,
          tone: 'critical',
        },
        {
          gateId: 'operation-role',
          answer: 'Cannot fit PQC KEM or signature stacks on MCU',
          tone: 'critical',
        },
        {
          gateId: 'handshake-fit',
          answer: 'Symmetric link to local gateway; gateway runs PQC upstream',
          tone: 'info',
        },
      ],
      verdict: 'Terminate PQC at a gateway or proxy; keep Class 0 links symmetric',
      verdictTone: 'warn',
      explanation:
        'Under the module fit model, Class 0 devices cannot host PQC public-key stacks directly. Keep device-to-gateway hops on symmetric cryptography (AES or Ascon) and terminate hybrid ML-KEM TLS at the gateway.',
    },
    {
      id: 'iot-class-1',
      label: `${c1.name} (${c1.ramSpec} RAM) — Stack-Optimized Verify & Decaps`,
      answers: [
        {
          gateId: 'device-class',
          answer: `${c1.name}: ${c1.ramSpec} RAM, ${c1.flashSpec} flash`,
          tone: 'warn',
        },
        {
          gateId: 'operation-role',
          answer: `pqm4 stack builds: verify (${LEARN_FACTS.class1Verify.fits.join(', ')}); ML-KEM-768 decaps ${formatBytes(LEARN_FACTS.mlkem768StackDecaps)} stack`,
          tone: 'ok',
        },
        {
          gateId: 'handshake-fit',
          answer: 'Offload signing to HSM; avoid sending full ML-DSA cert chains over radio',
          tone: 'info',
        },
      ],
      verdict: 'Use stack-optimized verify/decaps builds and compact credential delivery',
      verdictTone: 'ok',
      explanation: `Selecting stack-optimized pqm4 builds keeps ML-KEM-768 decapsulation (${formatBytes(LEARN_FACTS.mlkem768StackDecaps)} stack vs ${formatBytes(LEARN_FACTS.mlkem768SpeedDecaps)} speed) and verification within Class 1 RAM, while signing stays on an off-device HSM.`,
    },
    {
      id: 'iot-class-2-to-4',
      label: `${c2.name} to ${c4.name} (${c2.ramSpec} to ${c4.ramSpec} RAM) — EDHOC / Native Hybrid`,
      answers: [
        {
          gateId: 'device-class',
          answer: `${c2.name}–${c4.name}: ${c2.ramSpec} to ${c4.ramSpec} RAM`,
          tone: 'ok',
        },
        {
          gateId: 'operation-role',
          answer: 'Supports ML-KEM-768 + ML-DSA-44/65 verification & signing',
          tone: 'ok',
        },
        {
          gateId: 'handshake-fit',
          answer: `EDHOC by reference (${formatBytes(LEARN_FACTS.edhocPq.totalBytes)}) or native X25519MLKEM768 (+${LEARN_FACTS.hybridExtraBytes} B)`,
          tone: 'ok',
        },
      ],
      verdict: 'Deploy EDHOC by reference on constrained links or native X25519MLKEM768',
      verdictTone: 'ok',
      explanation: `Class 2 to Class 4 devices can run EDHOC by reference (${formatBytes(LEARN_FACTS.edhocPq.totalBytes)} vs ${formatBytes(LEARN_FACTS.dtlsPq.totalBytes)} DTLS 1.3) or native hybrid X25519MLKEM768, which adds only ${LEARN_FACTS.hybridExtraBytes} B over pure ML-KEM-768 and remains secure if either component holds.`,
    },
  ]

  return { gates, scenarios }
}

export const IoTChainByteBarVisual: FC = () => {
  const rows = useMemo(() => buildChainAndHandshakeRows(), [])
  const class1Ram = useMemo(() => DEVICE_CLASSES[1].ramBytes, [])
  return (
    <ProportionalByteBar
      title="Constrained IoT Certificate Chain & Handshake Sizes vs Class 1 RAM"
      description="Compares modeled 2-certificate chain bytes (leaf + intermediate; root stored) and DTLS 1.3 vs EDHOC by-reference handshakes against the Class 1 RAM ceiling."
      rows={rows}
      unit="B"
      referenceLine={{
        value: class1Ram,
        label: 'Class 1 total RAM ceiling',
      }}
      note={`Model estimates using exact algorithm key/signature sizes plus ~300 B per X.509 certificate structure (root omitted per RFC 9846 §4.5.1). An all-ML-DSA-65 chain is ${LEARN_FACTS.chainMldsa65OverEcdsa}× the ECDSA chain — exceeding Class 1 total RAM (${formatBytes(class1Ram)}).`}
      source="IoTPQC LEARN_FACTS & DEVICE_CLASSES (RFC 7228 / draft-ietf-iotops-7228bis)"
    />
  )
}

export const IoTDeviceDecisionTreeVisual: FC = () => {
  const { gates, scenarios } = useMemo(() => buildDeviceDecisionData(), [])
  return (
    <DecisionGateTree
      title="Constrained Device PQC Algorithm & Protocol Selection Gates"
      description="Trace how RFC 7228 / 7228bis RAM budgets, verify-vs-sign roles, and credential delivery determine the right PQC pattern for Class 0 through Class 4 devices."
      gates={gates}
      scenarios={scenarios}
      scenarioLabel="Target device class"
      note="Fit verdicts come from the module’s Cortex-M4 pqm4 stack-build model (verify on device, sign on HSM for constrained tiers). Confirm actual stack and flash margins on your target MCU and compiler."
      source={`IoTPQC DEVICE_CLASSES (${DEVICE_CLASSES.length} classes) & LEARN_FACTS`}
    />
  )
}
