// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the Telecom Industry PQC module (LM-091).
 * New module: do not set lastReviewed until an editorial review entry exists in revisions.jsonl.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'telecom-pqc',
  version: '1.0.0',
  lastEdited: '2026-12-29',

  standards: [
    getStandard('GSMA-PQ01'),
    getStandard('GSMA-PQ02'),
    getStandard('GSMA PQ.03 PQC Guidelines'),
    getStandard('GSMA-PQ-04-Post-Quantum-Cryptography-in-the-IoT-Ecosystem'),
    getStandard('GSMA-PQ05'),
    getStandard('GSMA-PQ-06-Implementation-and-Prototype-Verification-PQC-Hyb'),
    getStandard('GSMA-PQ-07-Post-Quantum-Cryptography-for-Non-Terrestrial-Net'),
    getStandard('GSMA-PQ-08-Post-Quantum-Cryptography-for-Automotive-Impact-A'),
    getStandard('Quantum-Safe-or-Quantum-Vulnerable-Inside-GSMA-s-Second-PQC'),
    getStandard('GSMA-Post-Quantum-Telco-Network-Taskforce-statement-on-recen'),
    getStandard('3GPP-TR-33-703-Study-on-preparing-for-the-transition-to-post'),
    getStandard('Impact-of-AI-on-Post-Quantum-Cryptography'),
    getStandard('CableLabs-The-Time-for-Cryptographic-Migrations-Is-Upon-Us'),
    getStandard('Mplify-174-1-Quantum-Safe-Services'),
    getStandard('ATIS-Telecom-CBOM'),
    getStandard('ATIS-5G-PQC-Migration-Playbook'),
    getStandard('O-RAN-76-Technical-Documents-Released'),
    getStandard('EU-NIS-CG-Roadmap-v1.1'),
    getStandard('draft-ietf-ipsecme-ikev2-mlkem-09'),
    getStandard('RFC-9242'),
    getStandard('RFC 9370'),
    getStandard('RFC-7383'),
    getStandard('RFC-9954-Hybrid-Key-Exchange-in-TLS-1-3'),
    getStandard('RFC 9802'),
    getStandard('RFC 9881'),
    getStandard('RFC-9909'),
    getStandard('RFC-9964'),
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
  ],

  algorithms: [getAlgorithm('ML-KEM-768'), getAlgorithm('ML-KEM-1024'), getAlgorithm('ML-DSA-65')],

  deadlines: [
    {
      label:
        'EU roadmap guidance: high-risk use cases no longer rely on quantum-vulnerable public-key mechanisms alone',
      year: 2030,
      source: 'EU NIS Cooperation Group PQC Roadmap v1.1',
    },
    {
      label: 'EU roadmap guidance: the same for medium-risk use cases',
      year: 2035,
      source: 'EU NIS Cooperation Group PQC Roadmap v1.1',
    },
  ],

  narratives: {
    overview:
      'Learn how telecom operators plan a rolling post-quantum cryptography (PQC) migration across roaming links, base station security gateways, core networks, and vendor roadmaps.',
    whyThisMatters:
      'Adversaries can record encrypted telecom traffic today and decrypt sensitive data later with a quantum computer. To manage security risk during migration, operators, vendors, and roaming partners need to develop post-quantum cryptography (PQC) transition roadmaps together.',
    takeaway:
      'A telecom post-quantum cryptography (PQC) transition starts with an inventory and shared roadmaps, because partners, legacy systems, and vendor tools update at different speeds.',
  },
}
