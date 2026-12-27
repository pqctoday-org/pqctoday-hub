// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'cbom',
  whyThisMatters:
    "You can't migrate crypto you can't see; a Cryptography Bill of Materials is the inventory every later phase depends on.",
  learnSections: [
    { id: 'cbom-why', label: 'Why a CBOM, and where Phase 2 sits' },
    { id: 'cbom-formats', label: 'Formats & governance: CycloneDX vs SPDX' },
    { id: 'cbom-discovery', label: 'Find all the crypto: layered discovery' },
    { id: 'cbom-estate', label: 'Estate mapping — what to record per instance' },
    { id: 'cbom-context', label: "Key identity, provenance & where it's managed" },
    { id: 'cbom-codify', label: 'Codifying & normalizing crypto' },
    { id: 'cbom-verify', label: 'Make it machine-verifiable & protect it' },
  ],
  workshopSteps: [
    { id: 'source-coverage-mapper', label: 'Source Coverage Mapper' },
    { id: 'format-chooser', label: 'Format Chooser' },
    { id: 'cbom-verify', label: 'Policy-as-Code Verify' },
    { id: 'key-correlator', label: 'Key Correlator' },
  ],
  // Round 9, wave 2 (2026-09-19): "Start here" — one real workshop step, written from that step's component.
  startHere: {
    step: 'source-coverage-mapper',
    text: 'Tick the discovery tools you already run in the Source Coverage Mapper: the assets found in the sample estate, the per-layer gaps, the best next scanner and the hidden ghost assets update live.',
  },
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.CbomModule })),
  tabs: withQaTab(),
}

export default manifest
