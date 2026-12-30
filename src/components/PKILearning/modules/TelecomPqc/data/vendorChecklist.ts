// SPDX-License-Identifier: AGPL-3.0-only
/** Eight telecom questions behind a vendor's "quantum-ready" claim. The sample answers are invented. */
export type EvidenceMark = 'evidence' | 'claim-only' | 'no-answer'
export interface ChecklistItem {
  id: string
  topic: string
  question: string
  why: string
  evidence: string
  weakAnswer: string
  strongAnswer: string
  claims: string[]
}

export const CHECKLIST_INTRO =
  'Vendors often claim that a telecom product is ready for post-quantum cryptography (PQC). This checklist turns that vague statement into eight specific questions for your vendor meetings. For each question, review why it matters, what evidence to request, and two invented sample vendor answers. Mark each item as "evidence received", "claim only", or "no answer". A vendor claim without supporting documentation or test results never counts as evidence.'

export const VAGUE_CLAIM = 'Our product is quantum-ready.'

export const CHECKLIST_ITEMS: readonly ChecklistItem[] = [
  {
    id: 'covered-interfaces',
    topic: 'Covered interfaces',
    question:
      'Which exact interfaces on this product have post-quantum cryptography (PQC) support today, and which interfaces still use classical cryptography?',
    why: "A single telecom product often handles several network links. GSMA guidelines state that base station, management, and certificate links should be quantum-safe, and roaming links also need quantum-safe protection. Yet in GSMA's October 2024 guide, all mandatory and recommended TLS cipher suites still used classical key agreement.",
    evidence:
      'Ask for a written interface table for the exact product version. The table should list every control, user, roaming, management, and PKI interface with its current cryptographic status.',
    weakAnswer:
      'Our product supports PQC across the platform, so your network traffic is quantum-ready.',
    strongAnswer:
      'Our interface matrix lists each link separately. The base station to SecGW IPsec tunnel supports hybrid key exchange today. Roaming TLS 1.3 links, management links, and PKI communications are listed separately with their current status.',
    claims: ['RL4', 'RL13', 'CE1', 'CO2'],
  },
  {
    id: 'key-exchange-and-signatures',
    topic: 'Key exchange and signatures',
    question:
      'Does this product support post-quantum cryptography (PQC) for key exchange, for digital signatures, or for both?',
    why: "Key exchange and digital signatures can migrate in separate phases. As one option, GSMA's October 2024 guide describes upgrading key exchange and encryption first, with signatures in a second phase. GSMA and its members are testing both on real network elements, because server performance assumptions do not fit constrained devices.",
    evidence:
      'Ask for separate written algorithm lists for key exchange and for digital signatures. Request test data on hardware that matches your target deployment rather than server-only estimates.',
    weakAnswer:
      'Our latest release includes PQC algorithms, so both encryption and authentication are covered.',
    strongAnswer:
      'This release supports ML-KEM for hybrid key exchange, while digital signatures still use Elliptic Curve Digital Signature Algorithm (ECDSA). ML-DSA signature support for tokens and certificates is tracked on a separate roadmap item with hardware test results.',
    claims: ['CE13', 'CO6', 'CE3', 'CE14'],
  },
  {
    id: 'specifications-versus-studies',
    topic: 'Finished specifications versus studies',
    question:
      'Which finished standards does your post-quantum cryptography (PQC) feature implement, and which parts follow only a study or draft?',
    why: 'A study is not a finished telecom standard. 3GPP TR 33.703 and the O-RAN PQC study are studies, not standards. For example, RFC 9954 is a published RFC, but 3GPP has not yet specified its use. GSMA is also mapping which specifications must wait for other standards bodies to update first.',
    evidence:
      'Ask for a standards traceability table that cites each exact RFC, draft, or specification name. The table should mark whether each reference is a finalized standard, an IETF draft, or a study.',
    weakAnswer: 'Our implementation complies with 3GPP TR 33.703 and the O-RAN PQC standard.',
    strongAnswer:
      'Our table lists RFC 9954 as a published RFC and draft-ietf-ipsecme-ikev2-mlkem as an approved IETF draft waiting for publication. Both are noted in the 3GPP TR 33.703 study, while 3GPP profiles for both are still to come. We mark each feature as prototype or finalized and explain how we will update it once normative 3GPP standards are published.',
    claims: ['WP7', 'WP12', 'NA4', 'CO4', 'RL12'],
  },
  {
    id: 'management-interfaces-and-dates',
    topic: 'Management interfaces and dates',
    question:
      'What are the separate delivery dates for post-quantum cryptography (PQC) on Hypertext Transfer Protocol Secure (HTTPS) and Secure Shell (SSH) management interfaces? How will specialist third-party management tools be covered?',
    why: 'Core switches, routers, and security gateways generally protect management interfaces with classical cryptography. Post-quantum protection often arrives on a staged vendor roadmap rather than all at once, so HTTPS may gain support before SSH. Support may also lag for specialist third-party tools, such as monitoring tools.',
    evidence:
      'Ask for a staged roadmap that lists HTTPS, SSH, and each management interface separately with target dates. Ask the vendor to identify third-party monitoring tools and join your transition roadmap planning.',
    weakAnswer:
      'Our management plane is part of our PQC roadmap, and all management interfaces will be updated together later.',
    strongAnswer:
      'Our staged roadmap gives separate target dates for HTTPS and SSH management interfaces, with HTTPS arriving first. It also lists third-party monitoring tools that do not yet have vendor PQC dates so we can plan mitigation together.',
    claims: ['CO13', 'CO14', 'PL8', 'NA7', 'NA3'],
  },
  {
    id: 'vendor-cbom-versus-deployed-state',
    topic: 'Vendor CBOM versus deployed state',
    question:
      'Can you provide a vendor Cryptographic Bill of Materials (CBOM) and a way to verify the deployed CBOM in our network?',
    why: 'A CBOM maps where cryptographic assets are used and guides migration planning. In the ATIS 5G CBOM profile, a vendor CBOM shows only what a product supports. Supported capability must not be treated as evidence that cryptography is enabled or active. Only a deployed CBOM describes the cryptographic state of a specific deployment.',
    evidence:
      'Ask for a machine-readable vendor CBOM in CycloneDX 1.7 format using the ATIS telecom5g property taxonomy. Also request the export procedure or tooling needed to generate a deployed CBOM after installation.',
    weakAnswer:
      'This vendor CBOM lists post-quantum algorithms supported by our product, which shows your deployment is protected.',
    strongAnswer:
      'We provide a vendor CBOM in CycloneDX 1.7 format with the ATIS telecom5g taxonomy to document supported algorithms. We also supply an audit command that produces a deployed CBOM showing which algorithms are active and effective.',
    claims: ['PL9', 'PL10', 'PL11', 'WP9'],
  },
  {
    id: 'interoperability-and-fallback-testing',
    topic: 'Interoperability and fallback testing',
    question:
      'What test results show that your post-quantum cryptography (PQC) hybrid key exchange interoperates with other vendors? How does it behave when a peer is not hybrid-aware?',
    why: "Telecom relies on many vendors and roaming partners, so operators need a rolling migration that preserves interoperability. In the 5G core, hybrid components must stay compatible with components that are not hybrid-aware. GSMA's May 2026 PQ.06 tests also note that measured hybrid performance depends on the tested system's configuration and settings.",
    evidence:
      'Ask for a multi-vendor interoperability and fallback test report. The report should list the peer systems, exact configuration settings, negotiation logs, and fallback behavior against a peer that is not hybrid-aware.',
    weakAnswer:
      'Our engineering team tested hybrid key exchange between two of our own nodes and saw no errors.',
    strongAnswer:
      "We share a test report covering hybrid key exchange with another vendor's gateway and with a peer that is not hybrid-aware. The report documents the system configuration, settings, and fallback logs, and notes that timings reflect the tested system.",
    claims: ['NA5', 'CO3', 'WP5', 'RL6', 'RL9'],
  },
  {
    id: 'certificates-and-mixed-root-periods',
    topic: 'Certificates and mixed root periods',
    question:
      'How does this product handle certificates, trust roots, and revocation checks during a mixed period with both classical and post-quantum cryptography (PQC) certificates?',
    why: "Building the roaming trust framework takes time, so immediate work must begin on the certificate infrastructure. Roaming entities must gain quantum-safe certificates and signing capabilities, while hybrid setups must manage both new and traditional certificates. In June 2025, GSMA said that post-quantum certificate revocation must also be developed and standardized. IETF has since published standards for post-quantum signatures on CRLs, including RFC 9881 for ML-DSA (October 2025) and RFC 9909 for SLH-DSA (December 2025). GSMA adds that roaming intermediaries' signing keys should become quantum-safe.",
    evidence:
      'Ask for a PKI integration guide that covers dual trust stores, certificate lifecycle workflows, and revocation testing. It should show how the product handles both ML-DSA and traditional certificates, along with CRL and OCSP status.',
    weakAnswer:
      'Our product uses standard X.509 certificates, so you can load new PQC root certificates whenever your PKI is ready.',
    strongAnswer:
      'Our PKI guide documents parallel trust stores for both ML-DSA and traditional certificates with ECDSA signing keys or ECDH key agreement keys during mixed periods. It also states our current support status for post-quantum CRL and OCSP checks and our migration plan for certificate management protocols.',
    claims: ['CE1', 'CE2', 'CE3', 'CE4', 'CE5', 'CE16', 'NA2'],
  },
  {
    id: 'non-updatable-equipment',
    topic: 'Equipment that cannot be updated',
    question:
      'Which hardware models or components in our deployment cannot be updated for post-quantum cryptography (PQC), and what mitigation options do you document for them?',
    why: 'Legacy systems are a major challenge when components cannot be updated for PQC. For example, some deployed eSIM chips might not support PQC through a software update alone. When hardware cannot change, operators can consider mitigating risk through other updatable components or by tunneling data through a quantum-safe channel.',
    evidence:
      'Ask for a hardware compatibility list that names every model and component that cannot be updated for PQC. Request a documented mitigation design showing which updatable components or quantum-safe tunnels can reduce risk for those assets.',
    weakAnswer:
      'All of our equipment can be upgraded with future software releases, so non-updatable hardware is not an issue.',
    strongAnswer:
      'Our hardware list identifies every legacy module and constrained chip that cannot support PQC through a software update alone. For each non-updatable asset, we provide a mitigation design using updatable components or a quantum-safe tunnel to limit exposure.',
    claims: ['NA8', 'NA9', 'CE10', 'CE11'],
  },
]

export const CHECKLIST_CLOSING =
  'Review your marks across all eight items before you rely on any vendor statement. Only items marked "evidence received" support your migration plan. Items marked "claim only" or "no answer" remain open risks that need follow-up dates and owners. Remember that a claim without evidence never counts as evidence. Vendors, operators, and roaming partners need to develop transition roadmaps together to support migration planning and manage security risk.'
