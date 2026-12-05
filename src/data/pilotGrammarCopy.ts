// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Pilot content for the visual grammar evolution (owner decisions, 29 Nov and 4 Dec 2026):
 * decision, takeaway, learning frame and next action for the four pilot pages (one per shape).
 * Every line is drawn from the page's real content and verified against its source.
 */

export const PILOT_LIBRARY = {
  decision: 'Your decision: which standards your architecture or policy must cite.',
  takeaway:
    'Cite the final NIST standards FIPS 203, 204 and 205 (August 2024) and NIST IR 8547; treat drafts as items to watch, not requirements.',
  learningFrame: {
    establishes:
      'Which standards, drafts and guidance documents exist, who published them, their status (final or draft), and when PQC Today last checked each record.',
    doesNot:
      'That a document applies to your organisation or jurisdiction, or that any vendor product complies with it.',
  },
  nextAction: {
    hubStep: { label: 'Open the lesson: Standards bodies', href: '/learn/standards-bodies' },
    ownToolsStep: 'List which internal policies and procurement templates cite RSA or ECC today.',
  },
} as const

export const PILOT_HYBRID_ENCRYPT = {
  decision:
    'Your decision: whether hybrid ML-KEM-768 + X25519 sizes and combiner steps fit your protocol messages.',
  takeaway:
    'ML-KEM-768 adds a 1,184-byte public key and a 1,088-byte ciphertext alongside X25519; both sides derive one 32-byte hybrid secret.',
  learningFrame: {
    shows:
      'A hybrid ML-KEM + X25519 key exchange and HKDF combiner run live in your browser with test keys, producing matching shared secrets.',
    limits:
      'Does not establish side-channel resistance, FIPS 140-3 validation of your cryptographic module, or handshake latency on your production hardware.',
    withYourTools:
      'Check your TLS library or HSM release notes for ML-KEM-768 and X25519MLKEM768 support, and test a hybrid handshake in staging.',
  },
  nextAction: {
    hubStep: { label: 'Open the lesson: Hybrid cryptography', href: '/learn/hybrid-crypto' },
    ownToolsStep:
      'Inspect your TLS termination proxies and middleboxes for ClientHello fragmentation limits under hybrid key shares.',
  },
} as const

export const PILOT_ASSESS = {
  decision: 'Your decision: which PQC risks and compliance deadlines to prioritise first.',
  takeaway:
    'Answer 6 questions (~3 min) for a scoped priority list, or 13 (~5 min) for per-domain scores; all inputs stay in your browser.',
  nextActionOwnTools:
    'Verify each self-reported answer against your real asset and certificate inventory before sharing the exported report.',
} as const

export const PILOT_PQC_101 = {
  decision:
    'Your decision: why post-quantum migration starts now rather than when a cryptographically relevant quantum computer arrives.',
  takeaway:
    'Harvest-now, decrypt-later exposes long-lived confidential data today; transition lead times (Mosca theorem) make planning urgent even before a quantum computer exists.',
  nextAction: {
    hubStep: { label: 'Next lesson: Quantum threats', href: '/learn/quantum-threats' },
    ownToolsStep:
      'Identify one system in your estate that stores or transmits data with a 10+ year confidentiality requirement.',
  },
} as const
