// SPDX-License-Identifier: AGPL-3.0-only

export type IncidentalAlgorithmCoverage = 'models' | 'teaches'

export interface IncidentalAlgorithmDecision {
  coverage: IncidentalAlgorithmCoverage
  reason: string
}

/**
 * Human-reviewed disposition for algorithm-family mentions found in a tool's
 * import graph but intentionally absent from its executable-algorithm list.
 * Keeping these separate prevents search/cards from claiming execution merely
 * because a comparison, migration note, or model mentions the family.
 */
export const PLAYGROUND_INCIDENTAL_ALGORITHM_MENTIONS: Record<string, IncidentalAlgorithmDecision> =
  {
    'hd-wallet:ML-DSA': {
      coverage: 'teaches',
      reason:
        'Comparison text: the quantum-exposure table and summary name ML-DSA as a post-quantum signature option; the workshop derives secp256k1 and Ed25519 keys and addresses only.',
    },
    'hd-wallet:SLH-DSA': {
      coverage: 'teaches',
      reason:
        'Comparison text: the quantum-exposure table names SLH-DSA as a post-quantum signature option and as a backup key in the planned Solana key registry; the workshop never generates or uses an SLH-DSA key.',
    },
    'tls-simulator:LMS': {
      coverage: 'teaches',
      reason:
        'Incidental base64 substring matches inside bundled 10-year X.509 v3 sample certificate PEM constants; the TLS 1.3 Simulator executes ML-KEM, ML-DSA, RSA, ECDSA, and Ed25519 only.',
    },
    'hd-wallet:XMSS': {
      coverage: 'models',
      reason:
        'The ERC-8517 seed check runs the draft derivation that outputs a 32-byte leanXMSS key seed; the workshop never generates an XMSS key or signs with one.',
    },
    'cacp-kmip:SLH-DSA': {
      coverage: 'models',
      reason: 'Policy/capability modeling, not an advertised operation in this tool.',
    },
    'cacp-kmip:LMS': {
      coverage: 'models',
      reason: 'Policy/capability modeling, not an advertised operation in this tool.',
    },
    'cacp-kmip:XMSS': {
      coverage: 'models',
      reason: 'Policy/capability modeling, not an advertised operation in this tool.',
    },
    'envelope-encrypt:ML-DSA': {
      coverage: 'teaches',
      reason:
        'Signature-family comparison text; envelope execution uses KEM and symmetric wrapping.',
    },
    'envelope-encrypt:SLH-DSA': {
      coverage: 'teaches',
      reason:
        'Signature-family comparison text; envelope execution uses KEM and symmetric wrapping.',
    },
    'token-migration:ML-KEM': {
      coverage: 'teaches',
      reason: 'Migration context only; this tool executes token signatures.',
    },
    'firmware-signing:XMSS': {
      coverage: 'teaches',
      reason: 'Stateful-signature comparison only; XMSS signing is not offered here.',
    },
    'slh-dsa:LMS': {
      coverage: 'teaches',
      reason: 'Comparison with another hash-based signature family.',
    },
    'slh-dsa:ML-DSA': {
      coverage: 'teaches',
      reason:
        'Comparison and CNSA 2.0 text: the lab-test panel and size table name ML-DSA as the approved stateless alternative; the tool itself signs and verifies SLH-DSA only.',
    },
    'slh-dsa:XMSS': {
      coverage: 'teaches',
      reason:
        'Comparison and lab-test text: the size table and ACVP notes name XMSS beside LMS; the tool itself runs SLH-DSA, not XMSS.',
    },
    'lms-hss:ML-DSA': {
      coverage: 'teaches',
      reason:
        'CNSA 2.0 and comparison text: the notes say ML-DSA-87 is also approved for firmware signing; the tool itself signs and verifies LMS and HSS only.',
    },
    'lms-hss:SLH-DSA': {
      coverage: 'teaches',
      reason:
        'CNSA 2.0 and comparison text: the lab-test notes say SLH-DSA is not approved for NSS; the tool itself signs and verifies LMS and HSS only.',
    },
    'tls-simulator:SLH-DSA': {
      coverage: 'teaches',
      reason: 'Certificate/signature context only; not a selectable TLS identity.',
    },
    'pki-enrollment:SLH-DSA': {
      coverage: 'teaches',
      reason:
        'Reached only through the Learn lesson code the tool imports to show each step frame; the tool generates and enrolls ML-DSA and ML-KEM keys only.',
    },
    'pki-enrollment:XMSS': {
      coverage: 'teaches',
      reason:
        'Reached only through imported Learn lesson and certificate reference text; the enrollment tool generates and enrolls ML-DSA and ML-KEM keys only.',
    },
    'pki-enrollment:LMS': {
      coverage: 'teaches',
      reason:
        'Reached only through imported Learn lesson and certificate reference text; the enrollment tool generates and enrolls ML-DSA and ML-KEM keys only.',
    },
    'pki-workshop:ML-KEM': {
      coverage: 'teaches',
      reason: 'PQC migration context; the workshop does not issue a KEM certificate operation.',
    },
    'pki-workshop:SLH-DSA': {
      coverage: 'teaches',
      reason: 'Certificate-family comparison context; not a selectable issuer operation.',
    },
    'pki-workshop:XMSS': {
      coverage: 'teaches',
      reason:
        'Certificate-family comparison and reference context only; the PKI workshop does not execute XMSS signing.',
    },
    'pki-workshop:LMS': {
      coverage: 'teaches',
      reason:
        'Certificate-family comparison and reference context only; the PKI workshop does not execute LMS signing.',
    },
    'digital-id:XMSS': {
      coverage: 'teaches',
      reason:
        'Signature-family comparison and reference context only; the Digital ID workshop does not execute XMSS signing.',
    },
    'digital-id:LMS': {
      coverage: 'teaches',
      reason:
        'Signature-family comparison and reference context only; the Digital ID workshop does not execute LMS signing.',
    },
    'hybrid-certs:ML-KEM': {
      coverage: 'teaches',
      reason: 'Certificate-format explanation, not a KEM execution path.',
    },
    'hybrid-certs:LMS': {
      coverage: 'teaches',
      reason: 'Historical/format comparison, not a selectable generator.',
    },
    'merkle-proof:ML-DSA': {
      coverage: 'teaches',
      reason: 'Certificate-size comparison; the tool executes hashing and Merkle proofs.',
    },
    'merkle-proof:SLH-DSA': {
      coverage: 'teaches',
      reason: 'Certificate-size comparison; the tool executes hashing and Merkle proofs.',
    },
    'digital-id:ML-KEM': {
      coverage: 'models',
      reason: 'Future wallet migration scenario, not the modeled current credential operation.',
    },
    'digital-id:ML-DSA': {
      coverage: 'models',
      reason: 'Future wallet migration scenario, not the modeled current credential operation.',
    },
    'digital-id:SLH-DSA': {
      coverage: 'models',
      reason: 'Future wallet migration scenario, not the modeled current credential operation.',
    },
    'openssl-studio:LMS': {
      coverage: 'teaches',
      reason: 'Reference/help material; LMS is not advertised as a runnable Studio algorithm.',
    },
  }
