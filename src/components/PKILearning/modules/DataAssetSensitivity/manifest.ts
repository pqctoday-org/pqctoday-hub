// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'data-asset-sensitivity',
  whyThisMatters:
    "Not every dataset needs to move to PQC on the same timeline — data with a 20-year confidentiality requirement is already vulnerable to harvest-now-decrypt-later, data that expires next year isn't. Classifying by sensitivity turns 'migrate everything' into an actual prioritized plan.",
  learnSections: [
    { id: 'why-data-classification', label: 'Why Data Classification Matters for PQC' },
    { id: 'classification', label: 'The Four-Tier Data Classification Model' },
    { id: 'hndl-implications', label: 'HNDL Implications for Data Governance' },
    { id: 'compliance', label: 'Global Data Protection Laws' },
    { id: 'methodology', label: 'Risk Management Methodology Overview' },
    {
      id: 'stored-data-key-recovery',
      label: 'Stored data, backups and key recovery under harvest now, decrypt later',
    },
    {
      id: 'cia-quantum-threat',
      label: 'Confidentiality, integrity and availability and the quantum threat',
    },
    { id: 'cyber-resiliency-goals', label: 'Cyber Resiliency Goals and Objectives' },
    { id: 'workshop-overview', label: 'Workshop Overview — What You Will Build', optional: true },
  ],
  workshopSteps: [
    { id: 'asset-inventory', label: 'Asset Inventory' },
    { id: 'classification-challenge', label: 'Classification Challenge' },
    { id: 'conflict-resolver', label: 'Conflict Resolver' },
    { id: 'sensitivity-scoring', label: 'Sensitivity Scoring' },
    { id: 'priority-map', label: 'Priority Map' },
  ],
  // Round 9, wave 2 (2026-09-19): "Start here" — one real workshop step, written from that step's component.
  startHere: {
    step: 'asset-inventory',
    text: "Fill in the Add Data Asset form — name, type, sensitivity tier, retention and confidentiality — and drag the CRQC arrival slider: each asset's HNDL Risk Year in the inventory table updates live.",
  },
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.DataAssetSensitivityModule })),
  tabs: withQaTab(),
}

export default manifest
