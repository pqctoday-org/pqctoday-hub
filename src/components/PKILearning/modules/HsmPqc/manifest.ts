// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'hsm-pqc',
  whyThisMatters:
    'Your keys are only as safe as the hardware holding them — HSMs are where PQC migration meets the physical root of trust.',
  learnSections: [
    { id: 'hsm-architecture', label: 'HSM Architecture for PQC' },
    { id: 'pkcs11', label: 'PKCS#11 v3.2 PQC Mechanisms' },
    { id: 'vendors', label: 'On-Prem HSM PQC Deep Dive' },
    { id: 'cloud-hsm-deep-dive', label: 'Cloud HSM PQC Deep Dive' },
    { id: 'side-channel-attack-surfaces', label: 'Side-Channel Attack Surfaces' },
    { id: 'migration', label: 'HSM Firmware Migration' },
    { id: 'stateful-signature-state', label: 'Stateful Signature State in HSMs' },
    { id: 'hardware-maintenance', label: 'Hardware maintenance policies and lifecycle procedures' },
  ],
  workshopSteps: [
    { id: 'pkcs11-simulator', label: 'PKCS#11 Simulator' },
    { id: 'vendor-comparison', label: 'Vendor Comparison' },
    { id: 'migration-planner', label: 'Migration Planner' },
    { id: 'fips-tracker', label: 'FIPS Tracker' },
    { id: 'capacity-calculator', label: 'Capacity Calculator' },
  ],
  // Round 9, wave 2 (2026-09-19): "Start here" — one real workshop step, written from that step's component.
  startHere: {
    step: 'pkcs11-simulator',
    text: 'Step through the 8 PKCS#11 operations in order: each shows the API call and detail, and Run step reveals the expected output — or live output from the in-browser HSM in Live WASM mode.',
  },
  tabs: withQaTab(),
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.HsmPqcModule })),
}

export default manifest
