// SPDX-License-Identifier: AGPL-3.0-only
import { withQaTab, type ModuleManifest } from '@/components/PKILearning/manifest/types'

const manifest: ModuleManifest = {
  id: 'ai-security-pqc',
  whyThisMatters:
    'AI pipelines and model weights are attack surface too — an adversary who steals training data or model IP today can decrypt it the moment a cryptographically-relevant quantum computer arrives, and agentic systems add a new class of authentication risk.',
  learnSections: [
    { id: 'pipeline-threats', label: 'AI Pipeline Threats' },
    { id: 'synthetic-data', label: 'Synthetic Data Crisis' },
    { id: 'model-weights', label: 'Model Weight Protection' },
    { id: 'agentic-ai', label: 'Agentic AI Identity' },
    { id: 'scale', label: 'Petabyte-Era Cryptography' },
    { id: 'ai-assisted-migration', label: 'AI-Assisted Migration: the Human-Review Gate' },
  ],
  workshopSteps: [
    { id: 'data-protection-analyzer', label: 'Data Protection Analyzer' },
    { id: 'data-authenticity-verifier', label: 'Data Authenticity Verifier' },
    { id: 'model-weight-vault', label: 'Model Weight Vault' },
    { id: 'agent-auth-designer', label: 'Agent Auth Designer' },
    { id: 'agentic-commerce-simulator', label: 'Agentic Commerce Simulator' },
    { id: 'agent-to-agent-protocol', label: 'Agent-to-Agent Protocol' },
    { id: 'scale-encryption-planner', label: 'Scale Encryption Planner' },
  ],
  startHere: {
    step: 'data-protection-analyzer',
    text: "Audit a sample AI pipeline in the Data Protection Analyzer: each stage's crypto operations are listed with the quantum-vulnerable touchpoints and HNDL exposure marked.",
  },
  embeddable: true,
  load: () => import('./index').then((m) => ({ default: m.AISecurityPQCModule })),
  tabs: withQaTab(),
}

export default manifest
