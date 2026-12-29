// SPDX-License-Identifier: AGPL-3.0-only
/** Five fictional roaming partners for the Roaming Partner Planner. */
export type PolicyId = 'require' | 'prefer' | 'classical' | 'tunnel'
export type Connects = 'yes' | 'no' | 'untested'
export type Exposed = 'yes' | 'partly' | 'depends' | 'no' | 'unknown'
export type PlannerQuestion = 'mode' | 'data' | 'protection'
export interface PlannerOption {
  id: string
  label: string
}
export interface PolicyResult {
  connects: Connects
  exposed: Exposed
  text: string
}
export interface RoamingPartner {
  id: string
  name: string
  situation: string
  answers: Record<PlannerQuestion, string>
  answerNote: string
  results: Record<PolicyId, PolicyResult>
  nextStep: string
  claims: string[]
}

export const PLANNER_INTRO =
  'You run a mobile network and must plan post-quantum cryptography (PQC) upgrades across five fictional roaming partners. Your roaming security depends on each partner and may also involve intermediaries. For each partner, first identify the signaling mode, the data that crosses the link, and the current protection. Then pick a transition policy to see whether sessions connect and which traffic stays exposed to Harvest Now, Decrypt Later (HNDL) attacks.'

export const PLANNER_OPTIONS: Record<PlannerQuestion, readonly PlannerOption[]> = {
  mode: [
    {
      id: 'direct-tls-n32',
      label:
        'Direct Transport Layer Security (TLS) between Security Edge Protection Proxies (SEPPs) on N32-c and N32-f',
    },
    {
      id: 'prins-ipx',
      label:
        'Protocol for N32 Interconnect Security (PRINS) through an IP Exchange (IPX) intermediary',
    },
    {
      id: 'diameter-hop',
      label:
        'Diameter signaling protected hop by hop with Internet Protocol Security (IPsec) or Transport Layer Security (TLS)',
    },
    {
      id: 'ims-sip',
      label:
        'IP Multimedia Subsystem (IMS) using Session Initiation Protocol (SIP) for voice signaling',
    },
  ],
  data: [
    {
      id: 'n32-signaling',
      label: 'N32-c security context setup and N32-f forwarding-plane signaling',
    },
    {
      id: 'n32-prins-app',
      label:
        'N32-f application-layer signaling that an IP Exchange (IPX) intermediary may modify under policy',
    },
    {
      id: 'diameter-and-s8',
      label:
        'Diameter signaling between service providers and S8 user-plane traffic between gateways',
    },
    {
      id: 'ims-voice',
      label:
        'Voice roaming signaling and media transport over Real-time Transport Protocol (RTP) or Secure RTP (SRTP)',
    },
  ],
  protection: [
    {
      id: 'mutual-tls-hybrid',
      label:
        'Mutual Transport Layer Security (TLS) authentication with agreed N32-f policies and hybrid ML-KEM key exchange',
    },
    {
      id: 'mutual-tls-classical',
      label:
        'Mutual Transport Layer Security (TLS) authentication with agreed N32-f policies using classical key exchange only',
    },
    {
      id: 'prins-ipx-jws',
      label:
        'Intermediary handling with JSON Web Signature (JWS) and IP Exchange (IPX) signatures, with no quantum-safe key establishment yet',
    },
    {
      id: 'ndsip-hop-no-s8',
      label:
        'Hop-by-hop Network Domain Security for IP (NDS/IP) on Diameter links, with no 3rd Generation Partnership Project (3GPP) requirement to protect S8 user-plane traffic',
    },
    {
      id: 'mutual-tls-untested',
      label:
        'Mutual Transport Layer Security (TLS) authentication with agreed N32-f policies, plus claimed ML-KEM support not yet jointly tested',
    },
  ],
}

export const ROAMING_PARTNERS: readonly RoamingPartner[] = [
  {
    id: 'partner-a',
    name: 'Partner A',
    situation:
      'Partner A connects directly to your network with no roaming intermediary between you. Both Security Edge Protection Proxies (SEPPs) use Direct Transport Layer Security (TLS) over N32-c and N32-f. Partner A already supports hybrid key exchange using ML-KEM, a post-quantum key encapsulation mechanism, and both teams have tested it.',
    answers: {
      mode: 'direct-tls-n32',
      data: 'n32-signaling',
      protection: 'mutual-tls-hybrid',
    },
    answerNote:
      'With no intermediary present, SEPPs use Direct TLS mode to perform mutual authentication and negotiate protection for N32-f messages under agreed policies. N32-c establishes the security context that secures the N32-f forwarding plane. Operators may use post-quantum cryptography (PQC) or hybrid schemes for higher-risk roaming links such as N32-c and N32, and hybrid key exchange may provide a transitional safeguard.',
    results: {
      require: {
        connects: 'yes',
        exposed: 'no',
        text: 'Sessions connect with hybrid ML-KEM key exchange, so N32 signaling can still be recorded but is protected against later decryption, known as Harvest Now, Decrypt Later (HNDL). The trade-off is strict failure behavior: a later configuration error or software downgrade on either side will stop sessions from starting.',
      },
      prefer: {
        connects: 'yes',
        exposed: 'partly',
        text: 'Normal sessions negotiate hybrid ML-KEM and avoid HNDL exposure while keeping roaming traffic online if an error occurs. The trade-off is that any session falling back to classical key exchange can be recorded now and decrypted later until you fix the cause.',
      },
      classical: {
        connects: 'yes',
        exposed: 'yes',
        text: 'Roaming stays stable without changing your current settings right away. The trade-off is that all N32 signaling stays exposed to HNDL attacks even though Partner A supports hybrid ML-KEM.',
      },
      tunnel: {
        connects: 'yes',
        exposed: 'depends',
        text: 'A quantum-safe tunnel protects only the part of the path it covers, so what stays exposed depends on where the tunnel starts and ends. The trade-off is extra cost and operational work for a partner that can already run hybrid ML-KEM directly in TLS 1.3.',
      },
    },
    nextStep:
      'Agree on a cutover date with Partner A, verify support for both legacy and new root certificates during migration, and monitor fallback logs if you start with prefer.',
    claims: ['NA1', 'NA3', 'NA9', 'RO1', 'RO2', 'RO8', 'RO9', 'RO11', 'RO13'],
  },
  {
    id: 'partner-b',
    name: 'Partner B',
    situation:
      'Partner B connects directly to your network with no IP Exchange (IPX) intermediary. Both Security Edge Protection Proxies (SEPPs) use Direct Transport Layer Security (TLS) for N32-c and N32-f signaling. Partner B supports classical key exchange only and is waiting on a staged vendor roadmap for post-quantum cryptography (PQC).',
    answers: {
      mode: 'direct-tls-n32',
      data: 'n32-signaling',
      protection: 'mutual-tls-classical',
    },
    answerNote:
      'Because no intermediary sits on the path, SEPPs use Direct TLS mode for N32-c context setup and N32-f message protection. In many cases, PQC support arrives as part of a staged vendor roadmap rather than all at once. GSMA is developing guidelines for rolling migration without breaking interoperability.',
    results: {
      require: {
        connects: 'no',
        exposed: 'no',
        text: 'Partner B lacks quantum-safe key exchange, so sessions do not start and no new N32 traffic crosses the link to be recorded. The trade-off is an immediate roaming outage with Partner B that breaks interoperability.',
      },
      prefer: {
        connects: 'yes',
        exposed: 'yes',
        text: 'Sessions connect by falling back to classical key exchange, keeping roaming active while logging every fallback for your tracking list. The trade-off is that every fallback session can be recorded now and decrypted later until Partner B upgrades.',
      },
      classical: {
        connects: 'yes',
        exposed: 'yes',
        text: "Roaming stays online while you and Partner B build a joint transition roadmap with target dates. The trade-off is that all N32 signaling stays exposed to Harvest Now, Decrypt Later (HNDL) attacks until Partner B's vendor delivers ML-KEM in TLS 1.3.",
      },
      tunnel: {
        connects: 'yes',
        exposed: 'depends',
        text: 'Tunneling traffic through a quantum-safe channel mitigates HNDL risk on the covered segment while Partner B waits for a SEPP update. The trade-off is extra setup work, and any part of the path outside the tunnel remains exposed to HNDL.',
      },
    },
    nextStep:
      'Develop a joint transition roadmap with Partner B and its vendors, track when ML-KEM arrives in TLS 1.3, and plan dual root-certificate support during migration.',
    claims: ['NA1', 'NA3', 'NA5', 'NA6', 'NA8', 'NA9', 'RO1', 'RO2', 'RO9', 'RO13'],
  },
  {
    id: 'partner-c',
    name: 'Partner C',
    situation:
      'Partner C reaches your network through an IP Exchange (IPX) roaming intermediary rather than a direct link. Your Security Edge Protection Proxies (SEPPs) use Protocol for N32 Interconnect Security (PRINS), where the intermediary may modify application-layer messages under policy. The IPX provider has not upgraded Transport Layer Security (TLS) 1.3, Internet Key Exchange version 2 (IKEv2)/Internet Protocol Security (IPsec), JSON Web Encryption (JWE), or its signing keys to post-quantum cryptography (PQC).',
    answers: {
      mode: 'prins-ipx',
      data: 'n32-prins-app',
      protection: 'prins-ipx-jws',
    },
    answerNote:
      'When roaming intermediaries are present, SEPPs use PRINS mode. IPX providers using TLS 1.3, IKEv2/IPsec, and JWE must prioritize mechanisms such as ML-KEM for key establishment to mitigate Harvest Now, Decrypt Later (HNDL) attacks. In PRINS mode, the threat to JSON Web Signature (JWS) signatures is not imminent, so PQC signature migration should be phased, and IPX public keys for signatures should also become quantum-safe.',
    results: {
      require: {
        connects: 'no',
        exposed: 'no',
        text: 'Because the IPX provider has not upgraded key establishment, sessions do not start and no new roaming traffic crosses the path. The trade-off is a roaming outage with Partner C and any other partner using that IPX link.',
      },
      prefer: {
        connects: 'yes',
        exposed: 'yes',
        text: 'Sessions stay up by falling back to classical key exchange and create fallback logs you can review with the IPX provider. The trade-off is that traffic crossing the unupgraded IPX path can be recorded now and decrypted later.',
      },
      classical: {
        connects: 'yes',
        exposed: 'yes',
        text: 'Roaming keeps working while you, Partner C, and the IPX provider plan ML-KEM key establishment first and phased PQC signatures later. The trade-off is continued HNDL exposure across the IPX hops until key establishment is upgraded.',
      },
      tunnel: {
        connects: 'yes',
        exposed: 'partly',
        text: 'A quantum-safe tunnel can mitigate HNDL risk on the link between your network and the IPX provider. The trade-off is that a tunnel protects only the part of the path it covers, leaving hops inside the IPX network and onward to Partner C exposed.',
      },
    },
    nextStep:
      'Work with Partner C and the IPX provider on a joint roadmap that prioritizes ML-KEM for TLS 1.3, IKEv2/IPsec, and JWE, followed by phased migration for JWS and Public Key Infrastructure (PKI) signing keys.',
    claims: ['NA1', 'NA2', 'NA3', 'NA5', 'NA9', 'RO1', 'RO3', 'RO9', 'RO10', 'RO12'],
  },
  {
    id: 'partner-d',
    name: 'Partner D',
    situation:
      'Partner D exchanges Diameter signaling with your network and carries home-routed user-plane traffic over the S8 interface between your Serving Gateway (SGW) and its Packet Data Network Gateway (PGW). Diameter messages have no default integrity or confidentiality protection, so the link uses hop-by-hop Internet Protocol Security (IPsec) or Transport Layer Security (TLS) under Network Domain Security for IP (NDS/IP) with classical cryptography. Under 3rd Generation Partnership Project (3GPP) specifications, there is no requirement to protect S8 user-plane traffic in a home-routed scenario.',
    answers: {
      mode: 'diameter-hop',
      data: 'diameter-and-s8',
      protection: 'ndsip-hop-no-s8',
    },
    answerNote:
      'Diameter links rely on hop-by-hop IPsec or TLS under NDS/IP rather than end-to-end protection, and S8 user-plane traffic has no 3GPP protection requirement in a home-routed scenario. Post-quantum key encapsulation such as ML-KEM should be integrated into TLS sessions securing Diameter transport. Legacy systems that cannot be updated are a major technical challenge, so operators can consider alternative strategies such as tunneling data through a quantum-safe channel.',
    results: {
      require: {
        connects: 'no',
        exposed: 'no',
        text: "Partner D's Diameter links lack quantum-safe key exchange, so signaling sessions do not start and new roaming traffic does not flow. The trade-off is a roaming outage with Partner D, and changing only the Diameter policy does not add S8 user-plane protection once traffic resumes.",
      },
      prefer: {
        connects: 'yes',
        exposed: 'yes',
        text: 'Diameter signaling stays online by falling back to classical IPsec or TLS while recording the fallback for planning. The trade-off is that classical Diameter hops can be recorded now and decrypted later, and unprotected S8 user-plane traffic stays exposed.',
      },
      classical: {
        connects: 'yes',
        exposed: 'yes',
        text: 'Roaming continues without disruption while you plan a joint roadmap with Partner D to upgrade updatable TLS Diameter links and assess legacy nodes. The trade-off is ongoing Harvest Now, Decrypt Later (HNDL) exposure on Diameter hops and continued exposure of unprotected S8 user-plane traffic.',
      },
      tunnel: {
        connects: 'yes',
        exposed: 'depends',
        text: 'Tunneling Diameter and S8 traffic through a quantum-safe channel can mitigate HNDL risk when legacy components cannot be updated. The trade-off is that a tunnel protects only the path segment it covers, leaving traffic outside the tunnel endpoints exposed.',
      },
    },
    nextStep:
      'Identify which Diameter and gateway nodes are legacy systems that cannot be updated, evaluate a quantum-safe tunnel for those segments, and schedule ML-KEM integration for updatable TLS Diameter links.',
    claims: ['NA3', 'NA5', 'NA8', 'NA9', 'RO5', 'RO6', 'RO8'],
  },
  {
    id: 'partner-e',
    name: 'Partner E',
    situation:
      'Partner E connects directly to your network through Security Edge Protection Proxies (SEPPs) using Direct Transport Layer Security (TLS) over N32-c and N32-f. Partner E reports that its SEPP now supports ML-KEM, a post-quantum key encapsulation mechanism, in TLS 1.3. However, your teams have not run a joint interoperability test or checked root-certificate handling together.',
    answers: {
      mode: 'direct-tls-n32',
      data: 'n32-signaling',
      protection: 'mutual-tls-untested',
    },
    answerNote:
      'Direct TLS requires SEPPs to perform mutual TLS authentication and negotiate cipher-suites and key management under agreed policies. During migration, operators may need to support both a new root certificate and a legacy root certificate at the same time. Moving on a rolling basis without breaking interoperability requires joint planning and testing between partners.',
    results: {
      require: {
        connects: 'untested',
        exposed: 'unknown',
        text: "If Partner E's ML-KEM setup matches yours, sessions will connect without Harvest Now, Decrypt Later (HNDL) exposure. The trade-off is outage risk: without a joint test, a mismatch in cipher-suites, ML-KEM settings, or root certificates will block sessions.",
      },
      prefer: {
        connects: 'yes',
        exposed: 'unknown',
        text: 'Preferring ML-KEM with recorded fallback reduces outage risk if the untested setup fails to negotiate. The trade-off is that exposure remains unknown until you review the logs, because any session falling back to classical key exchange can be recorded now and decrypted later.',
      },
      classical: {
        connects: 'yes',
        exposed: 'yes',
        text: 'Keeping classical TLS avoids unverified production changes while you schedule a joint test with a firm date. The trade-off is that N32 signaling stays exposed to HNDL attacks until testing finishes and ML-KEM is enabled.',
      },
      tunnel: {
        connects: 'yes',
        exposed: 'depends',
        text: 'Adding a quantum-safe tunnel reduces HNDL exposure along the covered link segment while you wait for joint SEPP testing. The trade-off is extra cost and complexity for a partner that may already support ML-KEM natively, and the tunnel covers only its own path segment.',
      },
    },
    nextStep:
      'Run a joint test with Partner E covering ML-KEM in TLS 1.3, hybrid key exchange options, and dual legacy and new root certificates before switching to a strict policy.',
    claims: ['NA1', 'NA3', 'NA5', 'NA9', 'RO1', 'RO2', 'RO8', 'RO9', 'RO11', 'RO13'],
  },
]

export const PLANNER_CLOSING =
  'Every roaming policy balances interoperability against Harvest Now, Decrypt Later (HNDL) exposure. Because roaming spans multiple vendors, legacy systems, and intermediaries, post-quantum cryptography (PQC) migration happens on a rolling basis rather than all at once. GSMA calls for joint transition roadmaps among vendors, operators, and roaming partners. It also says the transition will be smoother when operators, device makers, automotive manufacturers, and standards bodies move together.'
