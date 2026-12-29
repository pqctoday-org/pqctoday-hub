// SPDX-License-Identifier: AGPL-3.0-only
export interface TelecomExercise {
  id: string
  role: string
  title: string
  scenario: string
  question: string
  checklist: string[]
  /** What the published sources say about the question. */
  evidence: string
  limit: string
  /** Workshop step that practises it (0-based). */
  step: number
  claims: string[]
}

export const TELECOM_EXERCISES: readonly TelecomExercise[] = [
  {
    id: 'roaming-partners-not-ready',
    role: 'Security Architect',
    title: 'Plan roaming migration when partners lag',
    scenario:
      'Your mobile operator connects directly to some roaming partners and reaches others through roaming intermediaries such as IPX providers. Several partners are not ready for post-quantum cryptography (PQC), so your team must plan a rolling migration without breaking interoperability. You need to decide how to protect Security Edge Protection Proxy (SEPP) links and certificates during the transition.',
    question:
      'Which roaming protections should you prioritize now, and how should you handle partners and certificates that migrate at different speeds?',
    checklist: [
      'Prioritize quantum-safe key encapsulation such as ML-KEM in TLS 1.3 on N32 roaming interfaces to mitigate Harvest Now, Decrypt Later (HNDL) attacks.',
      'Ask IPX providers using TLS 1.3 and IKEv2/IPsec to prioritize ML-KEM key establishment, and plan quantum-safe public keys for IPX signatures.',
      'Begin Public Key Infrastructure (PKI) work now to support both a new root certificate and a legacy root certificate during migration.',
      'Develop joint transition roadmaps with vendors and roaming partners, and phase in PQC digital signatures in Protocol for N32 Interconnect Security (PRINS) mode.',
    ],
    evidence:
      'GSMA PQ.05 states that mitigating HNDL attacks is more immediate and that PKI work must start immediately because trust frameworks take time. It also notes that digital signature migration in PRINS mode should be phased.',
    limit:
      'Roaming security depends on partner and IPX readiness, and operators may need to maintain both legacy and new root certificates until partners complete their updates.',
    step: 0,
    claims: ['NA1', 'NA2', 'NA3', 'NA5', 'RO1', 'RO3', 'RO9', 'RO10', 'RO12', 'RO13', 'CE2'],
  },
  {
    id: 'secgw-hybrid-rollout',
    role: 'Operations Engineer',
    title: 'Review base station security gateway test results',
    scenario:
      'Your operations team runs security gateways (SecGWs) that terminate IPsec tunnels from base stations (gNodeBs) carrying N2 and N3 interfaces. Management read the GSMA PQ.06 prototype verification report and asks whether hybrid post-quantum cryptography (PQC) key exchange will delay your rollout. You need to explain what the test results show, what they do not prove, and which related links also need protection.',
    question:
      'What do the GSMA PQ.06 hybrid key exchange measurements tell you about rollout timing, and what else should your SecGW plan include?',
    checklist: [
      'Note that PQ.06 tested ML-KEM-1024 with seven additional key exchanges (ADDKEs), while ML-KEM-768 with one ADDKE may be recommended for general scenarios.',
      'Compare the single-link average rise from 140 ms to 335 ms with the 520-link total rise from 255 seconds to 269 seconds.',
      'Include base station and SecGW management links, plus Public Key Infrastructure (PKI) communications and certificates, in your quantum-safe plan.',
      'Check whether the same guidelines apply to SecGWs protecting the F1 interface between distributed units (DU) and centralized units (CU) in Open RAN.',
    ],
    evidence:
      'In GSMA PQ.06, seven simulated additional ML-KEM-1024 algorithms added about 195 ms to a single IKE security association (IKE SA) setup. Across 520 IKE SA links, total setup time rose from 255 seconds to 269 seconds, which the report treats as not a significant change.',
    limit:
      'The PQ.06 measurements reflect the tested system and its configuration rather than algorithm performance alone. Also, 3GPP Technical Report (TR) 33.703 is a study for future normative work rather than a finalized standard.',
    step: 1,
    claims: ['RL2', 'RL3', 'RL4', 'RL5', 'RL6', 'RL7', 'RL8', 'RL9', 'RL13', 'WP5', 'WP7'],
  },
  {
    id: 'migration-priority-order',
    role: 'Executive or Risk Lead',
    title: 'Set the order of PQC migration',
    scenario:
      'Your telecom operator has completed an initial inventory of quantum-vulnerable assets across core servers, internet-facing gateways, firmware update systems, and legacy equipment. Budget and engineering capacity are limited, so you cannot migrate every system at once. You must decide how to rank systems and plan for components that cannot be updated.',
    question:
      'What criteria should guide your post-quantum cryptography (PQC) migration order, and how should you handle legacy systems that cannot be updated?',
    checklist: [
      'Rank each system by how critical it is, the consequences of a successful attack, and the security properties it provides.',
      'Check how long each update takes, because protecting firmware update mechanisms may be more urgent than migrating encryption if updates take longer.',
      'Weigh attack exposure, such as internet-connected servers versus internal servers, along with whether data can be hidden temporarily.',
      'Factor in regulatory recommendations, such as European Union (EU) roadmap guidance for 2030 and 2035, and plan alternative mitigations for unupdatable legacy systems.',
    ],
    evidence:
      'GSMA PQ.03 notes that protecting every asset will likely be neither required nor possible, so risk owners must set priorities. Priority criteria include criticality, security properties, update time, attack exposure, temporary data hiding, and regulatory guidance. EU roadmap guidance states that stand-alone quantum-vulnerable public-key mechanisms are not to be used after 2030 for high-risk cases or 2035 for medium-risk cases.',
    limit:
      'GSMA does not set a single priority order for operators, and legacy systems with unupdatable components may only allow risk mitigation rather than full migration.',
    step: 2,
    claims: ['NA8', 'NA9', 'PL1', 'PL2', 'PL3', 'PL4', 'PL5', 'PL6', 'PL7', 'PL14'],
  },
  {
    id: 'verify-vendor-pqc-claims',
    role: 'Vendor Manager',
    title: 'Check vendor PQC claims and roadmaps',
    scenario:
      'A core network vendor sends you a Cryptographic Bill of Materials (CBOM) stating that its routers and switches support post-quantum cryptography (PQC). Meanwhile, your third-party monitoring tool vendor has not shared any PQC plans. Before signing renewals, you need to verify what is actually active in your deployment and what will arrive in stages.',
    question:
      'How should you test vendor PQC claims, separate product support from active deployment, and manage staged roadmaps across equipment and third-party tools?',
    checklist: [
      'Distinguish a vendor CBOM showing supported capabilities from a deployed CBOM showing what cryptography is enabled, negotiated, or active.',
      'Ask for a staged roadmap covering each management interface, because HTTPS interfaces may gain post-quantum support before SSH interfaces.',
      'Check specialist third-party tools such as monitoring software early, since post-quantum support may not be a priority for those vendors.',
      'Ask vendors to build joint transition roadmaps with you and invest in cryptographic agility so systems can adapt over time.',
    ],
    evidence:
      'In the ATIS 5G CBOM profile, a vendor CBOM shows supported capability and must not be treated as proof of active deployment. GSMA PQ.03 adds that management interface protection often arrives on a staged roadmap, and specialist third-party tools may lag.',
    limit:
      'A vendor roadmap does not replace a deployed CBOM for your network, and legacy equipment may still block full PQC updates.',
    step: 3,
    claims: [
      'NA3',
      'NA6',
      'NA7',
      'NA8',
      'CO13',
      'CO14',
      'PL8',
      'PL9',
      'PL10',
      'PL11',
      'PL12',
      'WP1',
      'WP13',
    ],
  },
]
