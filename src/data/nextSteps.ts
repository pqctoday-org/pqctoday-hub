// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Round 9, wave 1.2 (2026-09-19) — the declared next step out of every routed
 * item: every module, playground tool, business tool and page.
 *
 * Keyed by route. Rendered as the exit of playground tools, business tools and pages by
 * NextStepCard (desktop) and MobileNextStepCard (phone). Lesson pages do not show it: their
 * way on is the "Related modules" panel and Your journey. The module entries are kept and still
 * pinned by nextSteps.test.ts, but no page reads them now. The chain is module → the tool that practices
 * it → the business tool that produces the phase's deliverable → the report;
 * where a link in the chain does not exist the entry points at the next module
 * in the track instead. Entries were generated from the registries
 * (moduleToolLinks, frameworkPhase, category order; the business tool is the
 * phase's tool with the most keyword overlap) and every `why` states only what
 * the registries say. nextSteps.test.ts pins coverage and that every target
 * resolves. Edit an entry by hand when a better exit exists; the rule is a
 * starting point, not a constraint.
 */

import type { PersonaId } from './personaIds'

export interface NextStep {
  /** Route the exit points at. */
  to: string
  /** Button text, e.g. "Practice it: HSM Capacity Calculator". */
  label: string
  /** One sentence on why this is the next step. */
  why: string
}

export const NEXT_STEPS: Record<string, NextStep> = {
  // ── module→track ──
  '/learn/ai-crypto-attacks': {
    to: '/learn/pqc-implementation-security',
    label: 'Continue hardening implementations: PQC Implementation Security',
    why: 'PQC Implementation Security deepens the constant-time, masking, TVLA, and FIPS 140-3 / EUCC evaluation defenses introduced in AI as an Attacker of Cryptography.',
  },
  '/learn/pqc-algorithms': {
    to: '/learn/pqc-candidates',
    label: 'Continue to PQC Candidates & Lifecycle',
    why: 'PQC Candidates & Lifecycle is where this module hands off the history of how the standardized algorithms were selected.',
  },
  // ── module→business ──
  '/learn/ai-security-pqc': {
    to: '/business/tools/data-at-rest-strategy',
    label: 'Produce the artifact: Data-at-Rest Strategy',
    why: 'This module belongs to phase 5 (Pilots & Migration); Data-at-Rest Strategy produces a deliverable of that phase in the Command Center.',
  },
  // ── module→tool ──
  '/learn/api-security-jwt': {
    to: '/playground/api-security-jwt',
    label: 'Practice it: API Security & JWT Workshop',
    why: 'API Security & JWT Workshop is the hands-on version of this module: the same ideas, run in your browser.',
  },
  // ── module→business ──
  '/learn/aerospace-pqc': {
    to: '/business/tools/deployment-playbook',
    label: 'Produce the artifact: Deployment Playbook',
    why: 'This module belongs to phase 5 (Pilots & Migration); Deployment Playbook produces a deliverable of that phase in the Command Center.',
  },
  // ── module→track ──
  '/learn/arch-quantum-impact': {
    to: '/learn/ops-quantum-impact',
    label: 'Continue the Role Guides track: Ops Quantum Impact',
    why: 'Ops Quantum Impact is the next module in the Role Guides track.',
  },
  // ── module→business ──
  '/learn/automotive-pqc': {
    to: '/business/tools/crypto-api-refactor-audit',
    label: 'Produce the artifact: Crypto API Refactor Audit',
    why: 'This module belongs to phase 5 (Pilots & Migration); Crypto API Refactor Audit produces a deliverable of that phase in the Command Center.',
  },
  '/learn/cbom': {
    to: '/business/tools/crypto-cbom-builder',
    label: 'Produce the artifact: Crypto BOM (CBOM) Builder',
    why: 'This module belongs to phase 2 (CBOM); Crypto BOM (CBOM) Builder produces a deliverable of that phase in the Command Center.',
  },
  // ── module→tool ──
  '/learn/code-signing': {
    to: '/playground/firmware-signing',
    label: 'Practice it: Firmware Signing',
    why: 'Firmware Signing is the hands-on version of this module: the same ideas, run in your browser.',
  },
  // ── module→business ──
  '/learn/compliance-strategy': {
    to: '/business/tools/compliance-checklist',
    label: 'Produce the artifact: Compliance Checklist',
    why: 'This module belongs to the Foundations phase; Compliance Checklist produces a deliverable of that phase in the Command Center.',
  },
  // ── module→tool ──
  '/learn/confidential-computing': {
    to: '/playground/tee-channel',
    label: 'Practice it: TEE-HSM Secure Channel',
    why: 'TEE-HSM Secure Channel is the hands-on version of this module: the same ideas, run in your browser.',
  },
  // ── module→business ──
  '/learn/crypto-agility': {
    to: '/business/tools/compliance-checklist',
    label: 'Produce the artifact: Compliance Checklist',
    why: 'This module belongs to the Foundations phase; Compliance Checklist produces a deliverable of that phase in the Command Center.',
  },
  '/learn/crypto-dev-apis': {
    to: '/business/tools/kpi-dashboard',
    label: 'Produce the artifact: KPI Dashboard Builder',
    why: 'This module belongs to the Foundations phase; KPI Dashboard Builder produces a deliverable of that phase in the Command Center.',
  },
  '/learn/crypto-mgmt-modernization': {
    to: '/business/tools/management-tools-audit',
    label: 'Produce the artifact: Management Tools Audit',
    why: 'This module belongs to phase 1 (Discovery & Inventory); Management Tools Audit produces a deliverable of that phase in the Command Center.',
  },
  '/learn/crypto-product-certification': {
    to: '/business/tools/vendor-scorecard',
    label: 'Produce the artifact: Vendor Scorecard Builder',
    why: 'This module belongs to phase 7 (Vendor & Supply Chain); Vendor Scorecard Builder produces a deliverable of that phase in the Command Center.',
  },
  '/learn/cert-quantum-impact': {
    to: '/learn/crypto-product-certification',
    label: 'Continue the certification path: Cryptographic Product Certification',
    why: 'Cryptographic Product Certification builds directly on this role overview with scheme mechanics across FIPS 140-3, Common Criteria, and PCI.',
  },
  '/learn/cloud-pqc': {
    to: '/business/tools/deployment-playbook',
    label: 'Produce the artifact: Deployment Playbook',
    why: 'This module belongs to phase 5 (Pilots & Migration); Deployment Playbook produces a deliverable of that phase in the Command Center.',
  },
  '/learn/pqc-implementation-security': {
    to: '/business/tools/deployment-playbook',
    label: 'Produce the artifact: Deployment Playbook',
    why: 'This module belongs to phase 5 (Pilots & Migration); Deployment Playbook produces a deliverable of that phase in the Command Center.',
  },
  '/learn/energy-utilities-pqc': {
    to: '/business/tools/deployment-playbook',
    label: 'Produce the artifact: Deployment Playbook',
    why: 'This module belongs to phase 5 (Pilots & Migration); Deployment Playbook produces a deliverable of that phase in the Command Center.',
  },
  '/learn/fips-140-3-certification': {
    to: '/business/tools/vendor-scorecard',
    label: 'Produce the artifact: Vendor Scorecard Builder',
    why: 'This module belongs to phase 7 (Vendor & Supply Chain); Vendor Scorecard Builder produces a deliverable of that phase in the Command Center.',
  },
  '/learn/cc-eucc-certification': {
    to: '/business/tools/vendor-scorecard',
    label: 'Produce the artifact: Vendor Scorecard Builder',
    why: 'This module belongs to phase 7 (Vendor & Supply Chain); Vendor Scorecard Builder produces a deliverable of that phase in the Command Center.',
  },
  '/learn/pci-certification': {
    to: '/business/tools/vendor-scorecard',
    label: 'Produce the artifact: Vendor Scorecard Builder',
    why: 'This module belongs to phase 7 (Vendor & Supply Chain); Vendor Scorecard Builder produces a deliverable of that phase in the Command Center.',
  },
  '/learn/crypto-registry': {
    to: '/business/tools/crypto-cbom-builder',
    label: 'Produce the artifact: Crypto BOM (CBOM) Builder',
    why: 'This module belongs to phase 2 (CBOM); Crypto BOM (CBOM) Builder produces a deliverable of that phase in the Command Center.',
  },
  '/learn/dnssec-pqc': {
    to: '/business/tools/hybrid-transition-planner',
    label: 'Produce the artifact: Hybrid Transition Planner',
    why: 'This module belongs to phase 5 (Pilots & Migration); Hybrid Transition Planner produces a deliverable of that phase in the Command Center.',
  },
  '/learn/data-asset-sensitivity': {
    to: '/business/tools/management-tools-audit',
    label: 'Produce the artifact: Management Tools Audit',
    why: 'This module belongs to phase 1 (Discovery & Inventory); Management Tools Audit produces a deliverable of that phase in the Command Center.',
  },
  '/learn/database-encryption-pqc': {
    to: '/business/tools/infra-modernization-planner',
    label: 'Produce the artifact: Infrastructure Modernization Planner',
    why: 'This module belongs to phase 6 (Infrastructure & Performance); Infrastructure Modernization Planner produces a deliverable of that phase in the Command Center.',
  },
  '/learn/dev-quantum-impact': {
    to: '/business/tools/audit-checklist',
    label: 'Produce the artifact: Audit Readiness Checklist',
    why: 'This module belongs to the Foundations phase; Audit Readiness Checklist produces a deliverable of that phase in the Command Center.',
  },
  // ── module→tool ──
  '/learn/digital-assets': {
    to: '/playground/bitcoin-flow',
    label: 'Practice it: Bitcoin Transaction',
    why: 'Bitcoin Transaction is the hands-on version of this module: the same ideas, run in your browser.',
  },
  '/learn/custody-threats-controls': {
    to: '/business/tools/deployment-playbook',
    label: 'Produce the artifact: Deployment Playbook',
    why: 'This module belongs to phase 5 (Pilots & Migration); Deployment Playbook produces a deliverable of that phase in the Command Center.',
  },
  '/learn/custody-lifecycle-ops': {
    to: '/business/tools/deployment-playbook',
    label: 'Produce the artifact: Deployment Playbook',
    why: 'This module belongs to phase 5 (Pilots & Migration); Deployment Playbook produces a deliverable of that phase in the Command Center.',
  },
  '/learn/custody-pqc-migration': {
    to: '/business/tools/deployment-playbook',
    label: 'Produce the artifact: Deployment Playbook',
    why: 'This module belongs to phase 5 (Pilots & Migration); Deployment Playbook produces a deliverable of that phase in the Command Center.',
  },
  '/learn/custody-governance': {
    to: '/compliance',
    label: 'Explore the Compliance Directory',
    why: 'Cross-check jurisdiction-scoped custody obligations alongside broader regulatory frameworks and deadlines.',
  },
  '/learn/digital-id': {
    to: '/playground/digital-id',
    label: 'Practice it: EUDI Wallet Architecture',
    why: 'EUDI Wallet Architecture is the hands-on version of this module: the same ideas, run in your browser.',
  },
  // ── module→business ──
  '/learn/emv-payment-pqc': {
    to: '/business/tools/data-at-rest-strategy',
    label: 'Produce the artifact: Data-at-Rest Strategy',
    why: 'This module belongs to phase 5 (Pilots & Migration); Data-at-Rest Strategy produces a deliverable of that phase in the Command Center.',
  },
  // ── module→tool ──
  '/learn/email-signing': {
    to: '/playground/email-signing',
    label: 'Practice it: S/MIME & CMS Workshop',
    why: 'S/MIME & CMS Workshop is the hands-on version of this module: the same ideas, run in your browser.',
  },
  // ── module→business ──
  '/learn/ot-pqc': {
    to: '/business/tools/mti-negotiator',
    label: 'Produce the artifact: MTI Negotiator',
    why: 'This module belongs to phase 5 (Pilots & Migration); MTI Negotiator produces a deliverable of that phase in the Command Center.',
  },
  // ── module→tool ──
  '/learn/entropy-randomness': {
    to: '/playground/entropy-test',
    label: 'Practice it: Entropy Testing',
    why: 'Entropy Testing is the hands-on version of this module: the same ideas, run in your browser.',
  },
  // ── module→business ──
  '/learn/exec-quantum-impact': {
    to: '/business/tools/board-pitch',
    label: 'Produce the artifact: Board Pitch Builder',
    why: 'This module belongs to phase 0 (Executive Mandate); Board Pitch Builder produces a deliverable of that phase in the Command Center.',
  },
  // ── module→tool ──
  '/learn/5g-security': {
    to: '/playground/suci-flow',
    label: 'Practice it: 5G SUCI Construction',
    why: '5G SUCI Construction is the hands-on version of this module: the same ideas, run in your browser.',
  },
  // ── module→business ──
  '/learn/media-drm-pqc': {
    to: '/business/tools/deployment-playbook',
    label: 'Produce the artifact: Deployment Playbook',
    why: 'This module belongs to phase 5 (Pilots & Migration); Deployment Playbook produces a deliverable of that phase in the Command Center.',
  },
  '/learn/government-defense-pqc': {
    to: '/business/tools/mti-negotiator',
    label: 'Produce the artifact: MTI Negotiator',
    why: 'This module belongs to phase 5 (Pilots & Migration); MTI Negotiator produces a deliverable of that phase in the Command Center.',
  },
  '/learn/healthcare-pqc': {
    to: '/business/tools/data-at-rest-strategy',
    label: 'Produce the artifact: Data-at-Rest Strategy',
    why: 'This module belongs to phase 5 (Pilots & Migration); Data-at-Rest Strategy produces a deliverable of that phase in the Command Center.',
  },
  '/learn/pqc-hw-acceleration': {
    to: '/business/tools/infra-modernization-planner',
    label: 'Produce the artifact: Infrastructure Modernization Planner',
    why: 'This module belongs to phase 6 (Infrastructure & Performance); Infrastructure Modernization Planner produces a deliverable of that phase in the Command Center.',
  },
  '/learn/hsm-pqc': {
    to: '/business/tools/infra-modernization-planner',
    label: 'Produce the artifact: Infrastructure Modernization Planner',
    why: 'This module belongs to phase 6 (Infrastructure & Performance); Infrastructure Modernization Planner produces a deliverable of that phase in the Command Center.',
  },
  '/learn/homomorphic-encryption': {
    to: '/business/tools/infra-modernization-planner',
    label: 'Produce the artifact: Infrastructure Modernization Planner',
    why: 'This module belongs to phase 6 (Infrastructure & Performance); Infrastructure Modernization Planner produces a deliverable of that phase in the Command Center.',
  },
  // ── module→tool ──
  '/learn/hybrid-crypto': {
    to: '/playground/hybrid-certs',
    label: 'Practice it: Hybrid Certificates',
    why: 'Hybrid Certificates is the hands-on version of this module: the same ideas, run in your browser.',
  },
  '/learn/iam-pqc': {
    to: '/playground/token-migration',
    label: 'Practice it: Multi-Algorithm Signing',
    why: 'Multi-Algorithm Signing is the hands-on version of this module: the same ideas, run in your browser.',
  },
  // ── module→business ──
  '/learn/iot-pqc': {
    to: '/business/tools/mti-negotiator',
    label: 'Produce the artifact: MTI Negotiator',
    why: 'This module belongs to phase 5 (Pilots & Migration); MTI Negotiator produces a deliverable of that phase in the Command Center.',
  },
  '/learn/software-supply-chain-pqc': {
    to: '/business/tools/deployment-playbook',
    label: 'Produce the artifact: Deployment Playbook',
    why: 'This module belongs to phase 5 (Pilots & Migration); Deployment Playbook produces a deliverable of that phase in the Command Center.',
  },
  // ── module→tool ──
  '/learn/kms-pqc': {
    to: '/playground/envelope-encrypt',
    label: 'Practice it: Envelope Encryption',
    why: 'Envelope Encryption is the hands-on version of this module: the same ideas, run in your browser.',
  },
  '/learn/mls-group-messaging': {
    to: '/playground/mls-group-messaging',
    label: 'Practice it: MLS Group Messaging',
    why: 'MLS Group Messaging is the hands-on version of this module: the same ideas, run in your browser.',
  },
  '/learn/merkle-tree-certs': {
    to: '/playground/merkle-proof',
    label: 'Practice it: Merkle Tree Workshop',
    why: 'Merkle Tree Workshop is the hands-on version of this module: the same ideas, run in your browser.',
  },
  // ── module→business ──
  '/learn/migration-program': {
    to: '/business/tools/roadmap-builder',
    label: 'Produce the artifact: Roadmap Builder',
    why: 'This module belongs to phase 4 (Roadmap & Governance); Roadmap Builder produces a deliverable of that phase in the Command Center.',
  },
  // ── module→track ──
  '/learn/pqc-101': {
    to: '/learn/quantum-threats',
    label: 'Continue the Foundations track: Quantum Threats',
    why: 'Quantum Threats is the next module in the Foundations track.',
  },
  // ── module→business ──
  '/learn/network-security-pqc': {
    to: '/business/tools/infra-modernization-planner',
    label: 'Produce the artifact: Infrastructure Modernization Planner',
    why: 'This module belongs to phase 6 (Infrastructure & Performance); Infrastructure Modernization Planner produces a deliverable of that phase in the Command Center.',
  },
  '/learn/os-pqc': {
    to: '/business/tools/infra-modernization-planner',
    label: 'Produce the artifact: Infrastructure Modernization Planner',
    why: 'This module belongs to phase 6 (Infrastructure & Performance); Infrastructure Modernization Planner produces a deliverable of that phase in the Command Center.',
  },
  '/learn/ops-quantum-impact': {
    to: '/business/tools/kpi-dashboard',
    label: 'Produce the artifact: KPI Dashboard Builder',
    why: 'This module belongs to the Foundations phase; KPI Dashboard Builder produces a deliverable of that phase in the Command Center.',
  },
  // ── module→tool ──
  '/learn/pki-enrollment-protocols': {
    to: '/playground/pki-enrollment',
    label: 'Practice it: PKI Enrollment (EST + CMP)',
    why: 'PKI Enrollment (EST + CMP) is the hands-on version of this module: the same ideas, run in your browser.',
  },
  '/learn/pki-workshop': {
    to: '/playground/pki-workshop',
    label: 'Practice it: PKI Workshop',
    why: 'PKI Workshop is the hands-on version of this module: the same ideas, run in your browser.',
  },
  // ── module→business ──
  '/learn/pqc-business-case': {
    to: '/business/tools/roi-calculator',
    label: 'Produce the artifact: ROI Calculator',
    why: 'This module belongs to phase 0 (Executive Mandate); ROI Calculator produces a deliverable of that phase in the Command Center.',
  },
  // ── module→assess ──
  '/learn/pqc-candidates': {
    to: '/assess',
    label: 'Apply it: take the readiness assessment',
    why: 'The assessment scores your own estate against what this module covers.',
  },
  // ── module→business ──
  '/learn/pqc-governance': {
    to: '/business/tools/raci-builder',
    label: 'Produce the artifact: RACI Builder',
    why: 'This module belongs to phase 0 (Executive Mandate); RACI Builder produces a deliverable of that phase in the Command Center.',
  },
  '/learn/pqc-risk-management': {
    to: '/business/tools/risk-register',
    label: 'Produce the artifact: Risk Register Builder',
    why: 'This module belongs to phase 3 (Risk Scoring); Risk Register Builder produces a deliverable of that phase in the Command Center.',
  },
  '/learn/pqc-testing-validation': {
    to: '/business/tools/infra-modernization-planner',
    label: 'Produce the artifact: Infrastructure Modernization Planner',
    why: 'This module belongs to phase 6 (Infrastructure & Performance); Infrastructure Modernization Planner produces a deliverable of that phase in the Command Center.',
  },
  // ── module→tool ── (hand-authored, WS-I 2026-09-24: the HSM Playground's
  // Developer → Validation workbench hosts the same ACVP-format prototype and
  // the evidence-labeled validation suite this module teaches)
  // Curious role guide → the catalog it tells readers to point to: each
  // product's post-quantum support and certificate stage from public records.
  '/learn/talking-about-pqc': {
    to: '/migrate',
    label: 'Check a claim: who has actually shipped',
    why: 'The Migrate catalog shows each product’s post-quantum support and certificate stage, taken from public records — the evidence this module tells you to point to.',
  },
  '/learn/acvp-lab-workflow': {
    to: '/playground/hsm',
    label: 'Practice it: HSM Playground validation workbench',
    why: 'The HSM Playground’s Developer → Validation workbench runs the evidence-labeled validation suite and the same ACVP-format import/export prototype on both PKCS#11 engines.',
  },
  '/learn/platform-eng-pqc': {
    to: '/business/tools/management-tools-audit',
    label: 'Produce the artifact: Management Tools Audit',
    why: 'This module belongs to phase 1 (Discovery & Inventory); Management Tools Audit produces a deliverable of that phase in the Command Center.',
  },
  '/learn/pqc-grc': {
    to: '/business/tools/compliance-checklist',
    label: 'Produce the artifact: Compliance Checklist',
    why: 'This module belongs to the Foundations phase; Compliance Checklist produces a deliverable of that phase in the Command Center.',
  },
  '/learn/qkd': {
    to: '/business/tools/infra-modernization-planner',
    label: 'Produce the artifact: Infrastructure Modernization Planner',
    why: 'This module belongs to phase 6 (Infrastructure & Performance); Infrastructure Modernization Planner produces a deliverable of that phase in the Command Center.',
  },
  // ── module→track ──
  '/learn/quantum-threats': {
    to: '/learn/pqc-candidates',
    label: 'Continue the Foundations track: PQC Candidates & Lifecycle',
    why: 'PQC Candidates & Lifecycle is the next module in the Foundations track.',
  },
  // ── module→assess ──
  '/learn/research-quantum-impact': {
    to: '/assess',
    label: 'Apply it: take the readiness assessment',
    why: 'The assessment scores your own estate against what this module covers.',
  },
  // ── module→tool ──
  '/learn/slh-dsa': {
    to: '/playground/slh-dsa',
    label: 'Practice it: SLH-DSA Sign & Verify',
    why: 'SLH-DSA Sign & Verify is the hands-on version of this module: the same ideas, run in your browser.',
  },
  // ── module→business ──
  '/learn/sbom': {
    to: '/business/tools/management-tools-audit',
    label: 'Produce the artifact: Management Tools Audit',
    why: 'This module belongs to phase 1 (Discovery & Inventory); Management Tools Audit produces a deliverable of that phase in the Command Center.',
  },
  '/learn/secrets-management-pqc': {
    to: '/business/tools/infra-modernization-planner',
    label: 'Produce the artifact: Infrastructure Modernization Planner',
    why: 'This module belongs to phase 6 (Infrastructure & Performance); Infrastructure Modernization Planner produces a deliverable of that phase in the Command Center.',
  },
  // ── module→tool ──
  '/learn/secure-boot-pqc': {
    to: '/playground/firmware-signing',
    label: 'Practice it: Firmware Signing',
    why: 'Firmware Signing is the hands-on version of this module: the same ideas, run in your browser.',
  },
  // ── module→business ──
  '/learn/skills-team-structure': {
    to: '/business/tools/skills-team-plan',
    label: 'Produce the artifact: Skills & Team Plan',
    why: 'This module belongs to the Foundations phase; Skills & Team Plan produces a deliverable of that phase in the Command Center.',
  },
  '/learn/soc-implementation-pqc': {
    to: '/business/tools/infra-modernization-planner',
    label: 'Produce the artifact: Infrastructure Modernization Planner',
    why: 'This module belongs to phase 6 (Infrastructure & Performance); Infrastructure Modernization Planner produces a deliverable of that phase in the Command Center.',
  },
  '/learn/standards-bodies': {
    to: '/business/tools/compliance-checklist',
    label: 'Produce the artifact: Compliance Checklist',
    why: 'This module belongs to the Foundations phase; Compliance Checklist produces a deliverable of that phase in the Command Center.',
  },
  // ── module→tool ──
  '/learn/stateful-signatures': {
    to: '/playground/lms-hss',
    label: 'Practice it: Stateful Hash Signatures',
    why: 'Stateful Hash Signatures is the hands-on version of this module: the same ideas, run in your browser.',
  },
  '/learn/tls-basics': {
    to: '/playground/tls-simulator',
    label: 'Practice it: TLS 1.3 Simulator',
    why: 'TLS 1.3 Simulator is the hands-on version of this module: the same ideas, run in your browser.',
  },
  // ── module→business ──
  '/learn/trust-services-pqc': {
    to: '/business/tools/deployment-playbook',
    label: 'Produce the artifact: Deployment Playbook',
    why: 'This module belongs to phase 5 (Pilots & Migration); Deployment Playbook produces a deliverable of that phase in the Command Center.',
  },
  // ── module→tool ──
  '/learn/vpn-pqc': {
    to: '/playground/vpn-sim',
    label: 'Practice it: PQC VPN Simulator',
    why: 'PQC VPN Simulator is the hands-on version of this module: the same ideas, run in your browser.',
  },
  '/learn/ssh-pqc': {
    to: '/playground/pqc-ssh-sim',
    label: 'Practice it: PQC SSH Simulator',
    why: 'PQC SSH Simulator is the hands-on version of this module: the same ideas, run in your browser.',
  },
  // ── module→business ──
  '/learn/vendor-risk': {
    to: '/business/tools/vendor-scorecard',
    label: 'Produce the artifact: Vendor Scorecard Builder',
    why: 'This module belongs to phase 7 (Vendor & Supply Chain); Vendor Scorecard Builder produces a deliverable of that phase in the Command Center.',
  },
  '/learn/verification-closure': {
    to: '/business/tools/migration-verification',
    label: 'Produce the artifact: Migration Verification & Closure',
    why: 'This module belongs to the Verification & Closure phase; Migration Verification & Closure produces a deliverable of that phase in the Command Center.',
  },
  '/learn/web-crypto-pqc': {
    to: '/learn/web-gateway-pqc',
    label: 'Next module: Web Gateway PQC',
    why: 'Web Gateway PQC follows this module in the Software Infrastructure track and covers the TLS side of the same web stack.',
  },
  '/learn/telecom-pqc': {
    to: '/business/tools/deployment-playbook',
    label: 'Produce the artifact: Deployment Playbook',
    why: 'This module belongs to phase 5 (Pilots & Migration); Deployment Playbook produces a deliverable of that phase in the Command Center.',
  },
  '/learn/web-gateway-pqc': {
    to: '/business/tools/infra-modernization-planner',
    label: 'Produce the artifact: Infrastructure Modernization Planner',
    why: 'This module belongs to phase 6 (Infrastructure & Performance); Infrastructure Modernization Planner produces a deliverable of that phase in the Command Center.',
  },
  // ── tool→report ──
  '/playground/cacp-kmip': {
    to: '/report',
    label: 'Put it in your report',
    why: 'Your readiness report is where the results of the Playground tools become recommendations.',
  },
  // ── tool→business ──
  '/playground/hsm-capacity': {
    to: '/business/tools/infra-modernization-planner',
    label: 'Turn it into a plan: Infrastructure Modernization Planner',
    why: 'This tool practices the PKI module, phase 6 (Infrastructure & Performance); Infrastructure Modernization Planner produces a deliverable of that phase.',
  },
  '/playground/hybrid-encrypt': {
    to: '/business/tools/hybrid-transition-planner',
    label: 'Turn it into a plan: Hybrid Transition Planner',
    why: 'This tool practices the Hybrid Cryptography module, phase 5 (Pilots & Migration); Hybrid Transition Planner produces a deliverable of that phase.',
  },
  '/playground/envelope-encrypt': {
    to: '/business/tools/infra-modernization-planner',
    label: 'Turn it into a plan: Infrastructure Modernization Planner',
    why: 'This tool practices the KMS & PQC Key Management module, phase 6 (Infrastructure & Performance); Infrastructure Modernization Planner produces a deliverable of that phase.',
  },
  '/playground/cloud-kms-key-exchange': {
    to: '/business/tools/infra-modernization-planner',
    label: 'Turn it into a plan: Infrastructure Modernization Planner',
    why: 'This tool practices the KMS & PQC Key Management module, phase 6 (Infrastructure & Performance); Infrastructure Modernization Planner produces a deliverable of that phase.',
  },
  '/playground/token-migration': {
    to: '/business/tools/hybrid-transition-planner',
    label: 'Turn it into a plan: Hybrid Transition Planner',
    why: 'This tool practices the Identity & Access Management with PQC module, phase 5 (Pilots & Migration); Hybrid Transition Planner produces a deliverable of that phase.',
  },
  '/playground/firmware-signing': {
    to: '/business/tools/infra-modernization-planner',
    label: 'Turn it into a plan: Infrastructure Modernization Planner',
    why: 'This tool practices the Secure Boot & Firmware PQC module, phase 6 (Infrastructure & Performance); Infrastructure Modernization Planner produces a deliverable of that phase.',
  },
  // ── tool→module ──
  '/playground/slh-dsa': {
    to: '/learn/soc-implementation-pqc',
    label: 'Keep learning: SOC Implementation for PQC',
    why: 'SOC Implementation for PQC follows SLH-DSA: Stateless Hash Signatures, the module this tool practices, in the Software Infrastructure track.',
  },
  '/playground/lms-hss': {
    to: '/learn/slh-dsa',
    label: 'Keep learning: SLH-DSA: Stateless Hash Signatures',
    why: 'SLH-DSA: Stateless Hash Signatures follows Stateful Hash Signatures, the module this tool practices, in the Software Infrastructure track.',
  },
  // ── tool→business ──
  '/playground/hybrid-sigs': {
    to: '/business/tools/hybrid-transition-planner',
    label: 'Turn it into a plan: Hybrid Transition Planner',
    why: 'This tool practices the Hybrid Cryptography module, phase 5 (Pilots & Migration); Hybrid Transition Planner produces a deliverable of that phase.',
  },
  '/playground/kdf-derivation': {
    to: '/business/tools/infra-modernization-planner',
    label: 'Turn it into a plan: Infrastructure Modernization Planner',
    why: 'This tool practices the KMS & PQC Key Management module, phase 6 (Infrastructure & Performance); Infrastructure Modernization Planner produces a deliverable of that phase.',
  },
  '/playground/tee-channel': {
    to: '/business/tools/infra-modernization-planner',
    label: 'Turn it into a plan: Infrastructure Modernization Planner',
    why: 'This tool practices the Confidential Computing & TEEs module, phase 6 (Infrastructure & Performance); Infrastructure Modernization Planner produces a deliverable of that phase.',
  },
  '/playground/tls-simulator': {
    to: '/business/tools/mti-negotiator',
    label: 'Turn it into a plan: MTI Negotiator',
    why: 'This tool practices the TLS Basics module, phase 5 (Pilots & Migration); MTI Negotiator produces a deliverable of that phase.',
  },
  '/playground/vpn-sim': {
    to: '/business/tools/hybrid-transition-planner',
    label: 'Turn it into a plan: Hybrid Transition Planner',
    why: 'This tool practices the VPN/IPsec & SSH module, phase 5 (Pilots & Migration); Hybrid Transition Planner produces a deliverable of that phase.',
  },
  '/playground/pqc-ssh-sim': {
    to: '/business/tools/hybrid-transition-planner',
    label: 'Turn it into a plan: Hybrid Transition Planner',
    why: 'This tool practices the VPN/IPsec & SSH module, phase 5 (Pilots & Migration); Hybrid Transition Planner produces a deliverable of that phase.',
  },
  '/playground/suci-flow': {
    to: '/business/tools/hybrid-transition-planner',
    label: 'Turn it into a plan: Hybrid Transition Planner',
    why: 'This tool practices the 5G Security module, phase 5 (Pilots & Migration); Hybrid Transition Planner produces a deliverable of that phase.',
  },
  '/playground/mls-group-messaging': {
    to: '/business/tools/hybrid-transition-planner',
    label: 'Turn it into a plan: Hybrid Transition Planner',
    why: 'This tool practices the MLS — Group Messaging module, phase 5 (Pilots & Migration); Hybrid Transition Planner produces a deliverable of that phase.',
  },
  '/playground/tpm-playground': {
    to: '/business/tools/infra-modernization-planner',
    label: 'Turn it into a plan: Infrastructure Modernization Planner',
    why: 'This tool practices the Secure Boot & Firmware PQC module, phase 6 (Infrastructure & Performance); Infrastructure Modernization Planner produces a deliverable of that phase.',
  },
  // ── tool→module ──
  '/playground/rng-demo': {
    to: '/learn/pqc-101',
    label: 'Keep learning: PQC 101',
    why: 'PQC 101 follows Entropy & Randomness, the module this tool practices, in the Foundations track.',
  },
  '/playground/qrng-demo': {
    to: '/learn/pqc-101',
    label: 'Keep learning: PQC 101',
    why: 'PQC 101 follows Entropy & Randomness, the module this tool practices, in the Foundations track.',
  },
  '/playground/entropy-test': {
    to: '/learn/pqc-101',
    label: 'Keep learning: PQC 101',
    why: 'PQC 101 follows Entropy & Randomness, the module this tool practices, in the Foundations track.',
  },
  '/playground/drbg-demo': {
    to: '/learn/pqc-101',
    label: 'Keep learning: PQC 101',
    why: 'PQC 101 follows Entropy & Randomness, the module this tool practices, in the Foundations track.',
  },
  '/playground/source-combining': {
    to: '/learn/pqc-101',
    label: 'Keep learning: PQC 101',
    why: 'PQC 101 follows Entropy & Randomness, the module this tool practices, in the Foundations track.',
  },
  // ── tool→business ──
  '/playground/pki-workshop': {
    to: '/business/tools/infra-modernization-planner',
    label: 'Turn it into a plan: Infrastructure Modernization Planner',
    why: 'This tool practices the PKI module, phase 6 (Infrastructure & Performance); Infrastructure Modernization Planner produces a deliverable of that phase.',
  },
  '/playground/cert-capacity': {
    to: '/business/tools/infra-modernization-planner',
    label: 'Turn it into a plan: Infrastructure Modernization Planner',
    why: 'This tool practices the PKI module, phase 6 (Infrastructure & Performance); Infrastructure Modernization Planner produces a deliverable of that phase.',
  },
  '/playground/hybrid-certs': {
    to: '/business/tools/hybrid-transition-planner',
    label: 'Turn it into a plan: Hybrid Transition Planner',
    why: 'This tool practices the Hybrid Cryptography module, phase 5 (Pilots & Migration); Hybrid Transition Planner produces a deliverable of that phase.',
  },
  '/playground/merkle-proof': {
    to: '/business/tools/infra-modernization-planner',
    label: 'Turn it into a plan: Infrastructure Modernization Planner',
    why: 'This tool practices the Merkle Tree Certificates module, phase 6 (Infrastructure & Performance); Infrastructure Modernization Planner produces a deliverable of that phase.',
  },
  '/playground/digital-id': {
    to: '/business/tools/deployment-playbook',
    label: 'Turn it into a plan: Deployment Playbook',
    why: 'This tool practices the Digital ID module, phase 5 (Pilots & Migration); Deployment Playbook produces a deliverable of that phase.',
  },
  '/playground/bitcoin-flow': {
    to: '/business/tools/deployment-playbook',
    label: 'Turn it into a plan: Deployment Playbook',
    why: 'This tool practices the Digital Assets module, phase 5 (Pilots & Migration); Deployment Playbook produces a deliverable of that phase.',
  },
  '/playground/hd-wallet': {
    to: '/business/tools/deployment-playbook',
    label: 'Turn it into a plan: Deployment Playbook',
    why: 'This tool practices the Digital Assets module, phase 5 (Pilots & Migration); Deployment Playbook produces a deliverable of that phase.',
  },
  '/playground/solana-flow': {
    to: '/business/tools/deployment-playbook',
    label: 'Turn it into a plan: Deployment Playbook',
    why: 'This tool practices the Digital Assets module, phase 5 (Pilots & Migration); Deployment Playbook produces a deliverable of that phase.',
  },
  // ── tool→report ──
  '/playground/openssl-studio': {
    to: '/report',
    label: 'Put it in your report',
    why: 'Your readiness report is where the results of the Playground tools become recommendations.',
  },
  // ── tool→business ──
  '/playground/api-security-jwt': {
    to: '/business/tools/hybrid-transition-planner',
    label: 'Turn it into a plan: Hybrid Transition Planner',
    why: 'This tool practices the API Security & JWT module, phase 5 (Pilots & Migration); Hybrid Transition Planner produces a deliverable of that phase.',
  },
  '/playground/pki-enrollment': {
    to: '/business/tools/hybrid-transition-planner',
    label: 'Turn it into a plan: Hybrid Transition Planner',
    why: 'This tool practices the PKI Enrollment Protocols (EST & CMP) module, phase 5 (Pilots & Migration); Hybrid Transition Planner produces a deliverable of that phase.',
  },
  '/playground/email-signing': {
    to: '/business/tools/mti-negotiator',
    label: 'Turn it into a plan: MTI Negotiator',
    why: 'This tool practices the Email & Document Signing module, phase 5 (Pilots & Migration); MTI Negotiator produces a deliverable of that phase.',
  },
  // ── business→next ──
  '/business/tools/roi-calculator': {
    to: '/business/tools/board-pitch',
    label: 'Next in Risk & Strategy: Board Pitch Builder',
    why: 'Board Pitch Builder is the next Risk & Strategy tool in the Command Center.',
  },
  '/business/tools/board-pitch': {
    to: '/business/tools/breach-simulator',
    label: 'Next in Risk & Strategy: Breach Scenario Simulator',
    why: 'Breach Scenario Simulator is the next Risk & Strategy tool in the Command Center.',
  },
  '/business/tools/breach-simulator': {
    to: '/business/tools/cost-of-inaction',
    label: 'Next in Risk & Strategy: Cost of Inaction Analyzer',
    why: 'Cost of Inaction Analyzer is the next Risk & Strategy tool in the Command Center.',
  },
  '/business/tools/cost-of-inaction': {
    to: '/business/tools/cost-model-explorer',
    label: 'Next in Risk & Strategy: Cost Model Explorer',
    why: 'Cost Model Explorer is the next Risk & Strategy tool in the Command Center.',
  },
  '/business/tools/cost-model-explorer': {
    to: '/business/tools/crqc-scenario',
    label: 'Next in Risk & Strategy: CRQC Scenario Planner',
    why: 'CRQC Scenario Planner is the next Risk & Strategy tool in the Command Center.',
  },
  '/business/tools/crqc-scenario': {
    to: '/business/tools/risk-register',
    label: 'Next in Risk & Strategy: Risk Register Builder',
    why: 'Risk Register Builder is the next Risk & Strategy tool in the Command Center.',
  },
  '/business/tools/risk-register': {
    to: '/business/tools/risk-treatment-plan',
    label: 'Next in Risk & Strategy: Risk Heatmap & Treatment Plan',
    why: 'Risk Heatmap & Treatment Plan is the next Risk & Strategy tool in the Command Center.',
  },
  '/business/tools/risk-treatment-plan': {
    to: '/business/tools/initial-scoping',
    label: 'Next in Risk & Strategy: Initial Scoping Assessment',
    why: 'Initial Scoping Assessment is the next Risk & Strategy tool in the Command Center.',
  },
  // ── business→report ──
  '/business/tools/initial-scoping': {
    to: '/report',
    label: 'Put it in your report',
    why: 'Your readiness report collects what the Risk & Strategy tools produce.',
  },
  // ── business→next ──
  '/business/tools/compliance-checklist': {
    to: '/business/tools/audit-checklist',
    label: 'Next in Compliance & Audit: Audit Readiness Checklist',
    why: 'Audit Readiness Checklist is the next Compliance & Audit tool in the Command Center.',
  },
  '/business/tools/audit-checklist': {
    to: '/business/tools/compliance-timeline',
    label: 'Next in Compliance & Audit: Compliance Timeline Builder',
    why: 'Compliance Timeline Builder is the next Compliance & Audit tool in the Command Center.',
  },
  // ── business→report ──
  '/business/tools/compliance-timeline': {
    to: '/report',
    label: 'Put it in your report',
    why: 'Your readiness report collects what the Compliance & Audit tools produce.',
  },
  // ── business→next ──
  '/business/tools/raci-builder': {
    to: '/business/tools/policy-generator',
    label: 'Next in Governance & Policy: Policy Template Generator',
    why: 'Policy Template Generator is the next Governance & Policy tool in the Command Center.',
  },
  '/business/tools/policy-generator': {
    to: '/business/tools/kpi-dashboard',
    label: 'Next in Governance & Policy: KPI Dashboard Builder',
    why: 'KPI Dashboard Builder is the next Governance & Policy tool in the Command Center.',
  },
  '/business/tools/kpi-dashboard': {
    to: '/business/tools/program-charter',
    label: 'Next in Governance & Policy: Program Charter',
    why: 'Program Charter is the next Governance & Policy tool in the Command Center.',
  },
  '/business/tools/program-charter': {
    to: '/business/tools/skills-team-plan',
    label: 'Next in Governance & Policy: Skills & Team Plan',
    why: 'Skills & Team Plan is the next Governance & Policy tool in the Command Center.',
  },
  '/business/tools/skills-team-plan': {
    to: '/business/tools/accelerated-execution-profile',
    label: 'Next in Governance & Policy: Accelerated Execution Profile',
    why: 'Accelerated Execution Profile is the next Governance & Policy tool in the Command Center.',
  },
  // ── business→report ──
  '/business/tools/accelerated-execution-profile': {
    to: '/report',
    label: 'Put it in your report',
    why: 'Your readiness report collects what the Governance & Policy tools produce.',
  },
  // ── business→next ──
  '/business/tools/vendor-scorecard': {
    to: '/business/tools/contract-clause',
    label: 'Next in Vendor & Supply Chain: Contract Clause Generator',
    why: 'Contract Clause Generator is the next Vendor & Supply Chain tool in the Command Center.',
  },
  '/business/tools/contract-clause': {
    to: '/business/tools/supply-chain-matrix',
    label: 'Next in Vendor & Supply Chain: Supply Chain Risk Matrix',
    why: 'Supply Chain Risk Matrix is the next Vendor & Supply Chain tool in the Command Center.',
  },
  // ── business→report ──
  '/business/tools/supply-chain-matrix': {
    to: '/report',
    label: 'Put it in your report',
    why: 'Your readiness report collects what the Vendor & Supply Chain tools produce.',
  },
  // ── business→next ──
  '/business/tools/roadmap-builder': {
    to: '/business/tools/stakeholder-comms',
    label: 'Next in Migration Planning: Stakeholder Comms Planner',
    why: 'Stakeholder Comms Planner is the next Migration Planning tool in the Command Center.',
  },
  '/business/tools/stakeholder-comms': {
    to: '/business/tools/kpi-tracker',
    label: 'Next in Migration Planning: KPI Tracker Template',
    why: 'KPI Tracker Template is the next Migration Planning tool in the Command Center.',
  },
  '/business/tools/kpi-tracker': {
    to: '/business/tools/deployment-playbook',
    label: 'Next in Migration Planning: Deployment Playbook',
    why: 'Deployment Playbook is the next Migration Planning tool in the Command Center.',
  },
  '/business/tools/deployment-playbook': {
    to: '/business/tools/hybrid-transition-planner',
    label: 'Next in Migration Planning: Hybrid Transition Planner',
    why: 'Hybrid Transition Planner is the next Migration Planning tool in the Command Center.',
  },
  '/business/tools/hybrid-transition-planner': {
    to: '/business/tools/mti-negotiator',
    label: 'Next in Migration Planning: MTI Negotiator',
    why: 'MTI Negotiator is the next Migration Planning tool in the Command Center.',
  },
  '/business/tools/mti-negotiator': {
    to: '/business/tools/crypto-api-refactor-audit',
    label: 'Next in Migration Planning: Crypto API Refactor Audit',
    why: 'Crypto API Refactor Audit is the next Migration Planning tool in the Command Center.',
  },
  '/business/tools/crypto-api-refactor-audit': {
    to: '/business/tools/cloud-responsibility-matrix',
    label: 'Next in Migration Planning: Cloud Responsibility Matrix',
    why: 'Cloud Responsibility Matrix is the next Migration Planning tool in the Command Center.',
  },
  '/business/tools/cloud-responsibility-matrix': {
    to: '/business/tools/crypto-architecture-diagram',
    label: 'Next in Migration Planning: Crypto Architecture Diagram',
    why: 'Crypto Architecture Diagram is the next Migration Planning tool in the Command Center.',
  },
  '/business/tools/crypto-architecture-diagram': {
    to: '/business/tools/management-tools-audit',
    label: 'Next in Migration Planning: Management Tools Audit',
    why: 'Management Tools Audit is the next Migration Planning tool in the Command Center.',
  },
  '/business/tools/management-tools-audit': {
    to: '/business/tools/crypto-cbom-builder',
    label: 'Next in Migration Planning: Crypto BOM (CBOM) Builder',
    why: 'Crypto BOM (CBOM) Builder is the next Migration Planning tool in the Command Center.',
  },
  '/business/tools/crypto-cbom-builder': {
    to: '/business/tools/crypto-vulnerability-watch',
    label: 'Next in Migration Planning: Crypto Vulnerability Watch',
    why: 'Crypto Vulnerability Watch is the next Migration Planning tool in the Command Center.',
  },
  '/business/tools/crypto-vulnerability-watch': {
    to: '/business/tools/infra-modernization-planner',
    label: 'Next in Migration Planning: Infrastructure Modernization Planner',
    why: 'Infrastructure Modernization Planner is the next Migration Planning tool in the Command Center.',
  },
  '/business/tools/infra-modernization-planner': {
    to: '/business/tools/refresh-cycle-alignment',
    label: 'Next in Migration Planning: Refresh-Cycle Alignment',
    why: 'Refresh-Cycle Alignment is the next Migration Planning tool in the Command Center.',
  },
  '/business/tools/refresh-cycle-alignment': {
    to: '/business/tools/data-at-rest-strategy',
    label: 'Next in Migration Planning: Data-at-Rest Strategy',
    why: 'Data-at-Rest Strategy is the next Migration Planning tool in the Command Center.',
  },
  '/business/tools/data-at-rest-strategy': {
    to: '/business/tools/migration-verification',
    label: 'Next in Migration Planning: Migration Verification & Closure',
    why: 'Migration Verification & Closure is the next Migration Planning tool in the Command Center.',
  },
  // ── business→report ──
  '/business/tools/migration-verification': {
    to: '/report',
    label: 'Put it in your report',
    why: 'Your readiness report collects what the Migration Planning tools produce.',
  },
  // ── page ──
  '/': {
    to: '/assess',
    label: 'Start with the readiness assessment',
    why: 'A fast or full track of questions gives you a quantum risk score, migration priorities and recommendations for your organisation.',
  },
  '/assess': {
    to: '/report',
    label: 'Read your readiness report',
    why: 'The report turns your answers into a score, priorities and recommended actions, section by section.',
  },
  '/report': {
    to: '/business',
    label: 'Produce the artifacts',
    why: 'The Command Center tools turn each recommendation into a document you can hand over.',
  },
  '/learn': {
    to: '/learn/pqc-101',
    label: 'Start with PQC 101',
    why: 'The foundations module: what breaks, when, and the vocabulary every other module uses.',
  },
  '/playground': {
    to: '/learn',
    label: 'Learn the theory behind the tools',
    why: 'Every Playground tool links to the Learn module it practices.',
  },
  '/playground/cacp': {
    to: '/learn/kms-pqc',
    label: 'Learn how a KMS manages PQC keys',
    why: 'The KMS module explains the key hierarchy, rotation and provider choices behind the policy you just changed.',
  },
  '/playground/hsm': {
    to: '/learn/hsm-pqc',
    label: 'Learn HSMs and PQC',
    why: 'The module behind this lab: how hardware security modules take on post-quantum keys.',
  },
  '/playground/interactive': {
    to: '/learn',
    label: 'Learn the theory behind the tools',
    why: 'Every Playground tool links to the Learn module it practices.',
  },
  '/playground/docker': {
    to: '/playground',
    label: 'Try the in-browser Playground tools',
    why: 'Run real WebAssembly cryptography in your browser with no container setup, or pick a specific scenario counterpart.',
  },
  '/openssl': {
    to: '/playground',
    label: 'More hands-on tools',
    why: 'The Playground holds the other in-browser tools, grouped by what each one exercises.',
  },
  '/algorithms': {
    to: '/playground',
    label: 'Try the algorithms in the Playground',
    why: 'The Playground runs ML-KEM, ML-DSA and SLH-DSA in your browser.',
  },
  '/compliance': {
    to: '/business/tools/compliance-checklist',
    label: 'Build your compliance checklist',
    why: 'The checklist tool turns the frameworks that apply to you into a tracked list.',
  },
  '/migrate': {
    to: '/business/tools/roadmap-builder',
    label: 'Build the roadmap',
    why: 'The Roadmap Builder sequences the migration the catalog rows describe.',
  },
  '/business': {
    to: '/business/tools/initial-scoping',
    label: 'Start with Initial Scoping',
    why: 'Initial Scoping sizes the programme before any other tool asks for detail.',
  },
  '/timeline': {
    to: '/migrate',
    label: 'Check your vendors against the dates',
    why: 'The migration catalog records when each product supports PQC.',
  },
  '/library': {
    to: '/revisions',
    label: 'See what changed',
    why: 'The revisions page lists the corrections made to the documents and data in the library.',
  },
  '/threats': {
    to: '/assess',
    label: 'Assess your exposure',
    why: 'The assessment scores the threats on this page against your own estate.',
  },
  '/simulation': {
    to: '/assess',
    label: 'Run it on your own estate',
    why: 'The simulation walks a reference programme; the assessment starts yours.',
  },
  '/patents': {
    to: '/algorithms',
    label: 'See the algorithms the claims cover',
    why: 'The algorithms page compares the schemes these patents were filed on.',
  },
  '/leaders': {
    to: '/library',
    label: 'Read what they wrote',
    why: 'The library holds the standards and papers the people on this page authored.',
  },
  '/explore': {
    to: '/assess',
    label: 'Take the readiness assessment',
    why: 'A few minutes of questions give you a score and a first stop.',
  },
  '/revisions': {
    to: '/changelog',
    label: 'Release notes',
    why: 'The changelog lists what each release changed, beyond the data corrections here.',
  },
  '/changelog': {
    to: '/revisions',
    label: 'Data corrections',
    why: 'Row-level corrections to the data live on the revisions page.',
  },
  '/faq': {
    to: '/learn',
    label: 'Go deeper in the Learn modules',
    why: 'Each FAQ answer links to the module that explains it fully.',
  },
  '/about': {
    to: '/editorial-independence',
    label: 'How the content stays independent',
    why: 'The policy behind the assessments and vendor rows on this site.',
  },
  '/editorial-independence': {
    to: '/sponsor',
    label: 'Support the site',
    why: 'Sponsorship funds hosting and data work and buys no placement.',
  },
  '/sponsor': {
    to: '/about',
    label: 'How the site is built',
    why: 'Who builds this site, why, and what is and is not tracked.',
  },
  '/terms': {
    to: '/about',
    label: 'How the site is built',
    why: 'Who builds this site, why, and what is and is not tracked.',
  },
  '/embed': {
    to: '/learn',
    label: 'Browse the modules you can embed',
    why: 'Every Learn module has an embeddable view.',
  },
  '/navigate': {
    to: '/explore',
    label: 'Browse by topic instead',
    why: 'Explore lists every topic on the site in plain words with a first stop for each.',
  },
}

/** The routed pages whose exit MainLayout renders (modules and tools render their own). */
export const PAGE_NEXT_STEP_ROUTES: ReadonlySet<string> = new Set(
  Object.keys(NEXT_STEPS).filter(
    (r) => !r.startsWith('/learn/') && !r.startsWith('/business/tools/') && !isToolRoute(r)
  )
)

function isToolRoute(route: string): boolean {
  // Playground TOOL routes carry their own card; the four playground PAGES
  // (/playground/cacp, /playground/hsm, /playground/interactive, /playground/docker) do not.
  return (
    route.startsWith('/playground/') &&
    ![
      '/playground/cacp',
      '/playground/hsm',
      '/playground/interactive',
      '/playground/docker',
    ].includes(route)
  )
}

/** The Library filtered to new and updated documents, newest first. */
export const LIBRARY_RECENT_CHANGES_ROUTE = '/library?qv=new&sort=newest'

/**
 * Per-role exits for routed pages, consulted before NEXT_STEPS. The one place
 * a persona changes where a page leads.
 *
 * Curious journey review (16 Oct 2026): a newcomer learning for themselves
 * can't answer an organisation's assessment, so Home and Explore lead to
 * Explore and the six-minute TLS handshake instead; the assessment stays one
 * click away from Explore.
 *
 * Researcher (owner decision R1(a), 16 Oct 2026): the board promises a
 * reference shelf with no funnel, so Home leads to what changed in the
 * standards rather than to the readiness assessment.
 */
export const PERSONA_NEXT_STEPS: Partial<Record<PersonaId, Record<string, NextStep>>> = {
  curious: {
    '/': {
      to: '/explore',
      label: 'Explore the topic in plain words',
      why: 'Every area of the site as a plain question, with a first stop and how long it takes.',
    },
    '/explore': {
      to: '/playground/tls-simulator',
      label: 'Watch a real post-quantum handshake',
      why: 'About six minutes: a real TLS 1.3 connection in your browser, using the hybrid X25519MLKEM768 key exchange. Assessing an organisation instead? The readiness assessment is in the menu.',
    },
  },
  researcher: {
    '/': {
      to: LIBRARY_RECENT_CHANGES_ROUTE,
      label: 'See the recent standards changes',
      why: 'The Library lists the documents that are new or were revised, newest first, each with its source and date.',
    },
  },
  // Certification engineer journey review (23 Oct 2026): the default exits sent this role to
  // PQC 101 and the Vendor Scorecard, away from its own path. Each exit follows the path in
  // learningPersonas.ts (certificate first, then the tests that lead to it).
  'cert-engineer': {
    // The board's own secondary button, so the footer does not send the role to the assessment.
    '/': {
      to: '/playground/hsm?tab=build&dtab=acvp',
      label: 'Open the validation workbench',
      why: 'Selected NIST ACVP-Server reference samples, standard known-answer tests and oracle comparisons, replayed against the PKCS#11 engines.',
    },
    // Tests first (owner decision, 29 Oct 2026): the home picker, the board's main button, the
    // Journey panel and this exit all open the validation workbench; the lessons follow.
    '/learn': {
      to: '/playground/hsm?tab=build&dtab=acvp&engine=dual',
      label: 'Start with the validation tests',
      why: 'Run selected NIST reference samples and known-answer tests against the PKCS#11 engines first; the lessons then follow the path from the certificate to the tests behind it.',
    },
    '/learn/standards-bodies': {
      to: '/learn/cert-quantum-impact',
      label: 'Next on your path: Certification Engineer Quantum Impact',
      why: 'This module is optional orientation on who writes standards, who certifies and who mandates; the first essential module frames how PQC reshapes validation engineering.',
    },
    '/learn/cert-quantum-impact': {
      to: '/learn/ai-crypto-attacks',
      label: 'Next on your path: AI as an Attacker of Cryptography',
      why: 'The next module on your path covers how AI speeds up attacks on keys and secrets in software, crypto code, side channels, and KMS and HSM key policy.',
    },
    '/learn/ai-crypto-attacks': {
      to: '/learn/pqc-algorithms',
      label: 'Next on your path: The PQC Algorithms',
      why: 'The next module on your path explains how ML-KEM, ML-DSA and the hash-based signatures work, read from the standards one sentence at a time.',
    },
    '/learn/pqc-algorithms': {
      to: '/learn/crypto-product-certification',
      label: 'Next on your path: certification fundamentals',
      why: 'The next module on your path covers what a cryptographic product certificate establishes across FIPS 140-3, Common Criteria, and PCI.',
    },
    '/learn/crypto-product-certification': {
      to: '/learn/fips-140-3-certification',
      label: 'Next on your path: FIPS 140-3 Certification',
      why: 'The next module on your path takes a cryptographic module from boundary to certificate.',
    },
    '/learn/pqc-testing-validation': {
      to: '/learn/cc-eucc-certification',
      label: 'Next on your path: Common Criteria, EUCC & eIDAS Certification',
      why: 'The tests in this module produce evidence a certificate rests on; the next module takes a product to a scheme certificate under Common Criteria and EUCC.',
    },
    '/learn/fips-140-3-certification': {
      to: '/learn/acvp-lab-workflow',
      label: 'Next on your path: ACVP Lab Workflow',
      why: 'The next module on your path follows algorithm validation testing from vector set to evidence.',
    },
    '/learn/acvp-lab-workflow': {
      to: '/learn/entropy-randomness',
      label: 'Next on your path: Entropy & Randomness',
      why: 'The next module on your path covers entropy sources, which key generation depends on.',
    },
    '/learn/entropy-randomness': {
      to: '/learn/cbom',
      label: 'Next on your path: Cryptographic Bill of Materials (CBOM)',
      why: 'The next module on your path covers cryptographic inventory and CBOM evidence for certified modules.',
    },
    '/learn/cbom': {
      to: '/learn/hsm-pqc',
      label: 'Next on your path: HSM & PQC Operations',
      why: 'The next module on your path covers the module interface and what adding PQC touches.',
    },
    '/learn/hsm-pqc': {
      to: '/learn/pqc-testing-validation',
      label: 'Next on your path: PQC Network Testing & Validation',
      why: 'The next module on your path covers the tests that produce the evidence a certificate rests on.',
    },
    '/learn/cc-eucc-certification': {
      to: '/learn/pqc-hw-acceleration',
      label: 'Next on your path: PQC Hardware Acceleration',
      why: 'The next module on your path covers how post-quantum algorithms are accelerated in hardware, which the implementation-security module after it builds on.',
    },
    '/learn/pqc-hw-acceleration': {
      to: '/learn/pqc-implementation-security',
      label: 'Next on your path: PQC Implementation Security & Side-Channel Resistance',
      why: 'The next module on your path covers constant-time pitfalls, FO implicit rejection, masking, and TVLA evidence behind FIPS 140-3 and EUCC evaluations.',
    },
    '/learn/pqc-implementation-security': {
      to: '/learn/stateful-signatures',
      label: 'Next on your path: Stateful Hash Signatures',
      why: 'The next module on your path covers the hash-based signature schemes LMS and XMSS, which keep state.',
    },
    '/playground/entropy-test': {
      to: '/learn/cbom',
      label: 'Next on your path: Cryptographic Bill of Materials (CBOM)',
      why: 'Entropy & Randomness, the module this tool practices, is followed on your path by Cryptographic Bill of Materials (CBOM).',
    },
    '/playground/drbg-demo': {
      to: '/learn/cbom',
      label: 'Next on your path: Cryptographic Bill of Materials (CBOM)',
      why: 'Entropy & Randomness, the module this tool practices, is followed on your path by Cryptographic Bill of Materials (CBOM).',
    },
    // Tools that practise the later path lessons hand on to the lesson after them.
    '/playground/slh-dsa': {
      to: '/learn/hybrid-crypto',
      label: 'Next on your path: Hybrid Cryptography',
      why: 'SLH-DSA: Stateless Hash Signatures, the module this tool practices, is followed on your path by Hybrid Cryptography.',
    },
    '/playground/hybrid-certs': {
      to: '/learn/secure-boot-pqc',
      label: 'Next on your path: Secure Boot & Firmware PQC',
      why: 'Hybrid Cryptography, the module this tool practices, is followed on your path by Secure Boot & Firmware PQC.',
    },
    '/playground/firmware-signing': {
      to: '/learn/custody-governance',
      label: 'Next on your path: Custody Governance & Assurance',
      why: 'Secure Boot & Firmware PQC, the module this tool practices, is followed on your path by Custody Governance & Assurance.',
    },
    '/learn/custody-governance': {
      to: '/learn/homomorphic-encryption',
      label: 'Next on your path: Homomorphic Encryption (FHE)',
      why: 'The next module on your path has an advanced HSM-custody route written for certification engineers: how FHE keys are held and what assurance covers them.',
    },
    '/learn/homomorphic-encryption': {
      to: '/learn/pci-certification',
      label: 'Next on your path: PCI Certification',
      why: 'PCI Certification closes your path; the quiz after it checks the whole path.',
    },
    // The validation workbench is the lab behind the ACVP lesson, so the page points at that lesson.
    '/playground/hsm': {
      to: '/learn/acvp-lab-workflow',
      label: 'Next on your path: ACVP Lab Workflow',
      why: 'The lesson behind the validation workbench: how an ACVP vector set becomes evidence.',
    },
    // PCI Certification closes the path; the quiz that follows it checks the whole path.
    '/learn/pci-certification': {
      to: '/learn/quiz',
      label: 'Next on your path: the final quiz',
      why: 'PCI Certification is the last lesson on your path; the quiz checks the whole path.',
    },
  },
}

/**
 * The rest of what Home does for a persona, where it differs from the default
 * (the "Start Your Journey" CTA and the belt ScoreCard). The Home footer next
 * step itself comes from PERSONA_NEXT_STEPS['/'], so the start CTA and the
 * footer are declared side by side for each persona that has both.
 */
export interface PersonaHomeFunnel {
  /** Replaces the "Start Your Journey" CTA under the board. */
  startCta: { label: string; sub: string; to: string }
  /** The learning path is offered, not pushed: the ScoreCard opens collapsed. */
  learningPathOptional: boolean
}

export const PERSONA_HOME_FUNNEL: Partial<Record<PersonaId, PersonaHomeFunnel>> = {
  researcher: {
    startCta: {
      label: 'Browse the evidence',
      sub: 'Recent standards changes in the Library',
      to: LIBRARY_RECENT_CHANGES_ROUTE,
    },
    learningPathOptional: true,
  },
}

export function homeFunnelFor(persona: PersonaId | null): PersonaHomeFunnel | undefined {
  // eslint-disable-next-line security/detect-object-injection -- persona is the typed PersonaId union
  return persona ? PERSONA_HOME_FUNNEL[persona] : undefined
}

export function nextStepFor(route: string, persona?: PersonaId | null): NextStep | undefined {
  // eslint-disable-next-line security/detect-object-injection -- persona is the typed PersonaId union; route is a literal from the calling component
  const override = persona ? PERSONA_NEXT_STEPS[persona]?.[route] : undefined
  // eslint-disable-next-line security/detect-object-injection -- route is a literal from the calling component, not user input
  return override ?? NEXT_STEPS[route]
}
