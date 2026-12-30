// SPDX-License-Identifier: AGPL-3.0-only
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'mls-group-messaging',
  version: '1.0.0',
  lastReviewed: '2026-12-24',
  lastEdited: '2026-12-29',

  standards: [
    getStandard('RFC 9420'),
    getStandard('RFC 9180'),
    // Current revision (-08). The module's narratives, mlsData.ts and MLSIntroduction.tsx name
    // the same revision as this citation, which is what the accuracy checker opens.
    getStandard('draft-ietf-mls-pq-ciphersuites-09'),
    getStandard('draft-ietf-mls-combiner-02'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('RFC 5869'),
    getStandard('draft-ietf-mls-extensions-11'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('Cryptographic-Module-Validation-Program-FAQs'),
    getStandard('Mobile-Communications-Best-Practice-Guidance'),
    getStandard('NIST-FIPS140-3-IG-PQC'),
    getStandard('RFC-9750-The-Messaging-Layer-Security-MLS-Architecture'),
    getStandard('RFC-9846-The-Transport-Layer-Security-TLS-Protocol-Version-1'),
    getStandard('RFC-9958'),
    getStandard('Signal-PQXDH-Spec'),
    getStandard('draft-ietf-mls-pq-ciphersuites-08'),
  ],

  algorithms: [
    getAlgorithm('X25519'),
    getAlgorithm('Ed25519'),
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('ML-DSA-44'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ML-DSA-87'),
  ],

  deadlines: [],

  narratives: {
    keyConcepts:
      "MLS (RFC 9420) provides asynchronous group key establishment with forward secrecy and post-compromise security for groups from two to thousands, using TreeKEM: every member is a leaf of a binary tree, and a Commit that carries a path refreshes the sender's filtered direct path with fresh HPKE keys, advancing a shared epoch secret that the whole group derives its next application keys from. Recovery from a compromised member is conditional: it starts only when the group processes a Commit that replaces that member's leaf key with a fresh one the attacker never saw. `draft-ietf-mls-pq-ciphersuites` (-09, 23 December 2026; IESG review, deferred to the 7 January 2027 telechat) requests registration of eleven ML-KEM cipher suites, hybrid and pure, the first eight with traditional signatures and the last three with ML-DSA-44, ML-DSA-65 and ML-DSA-87; `draft-ietf-mls-combiner-02` specifies a hybrid path — run a traditional and a PQ MLS session in parallel and combine them by importing a secret exported from the PQ session as a Pre-Shared Key (PSK) into the traditional session.",
    workshopSummary:
      "MLS Crypto Operations & Reinitialization Check: inspect RFC 9420 cipher-suite operations and check when a group can change its cipher suite, through group reinitialization. TreeKEM Ratchet Tree Visualizer: watch which nodes a Commit refreshes on the committer's path and advance the group epoch secret. OpenMLS ↔ PKCS#11 Provider Architecture: see how `openmls_pqctoday_crypto` routes OpenMLS's ~15-function `OpenMlsCrypto` trait through PKCS#11 v3.2 against softhsmv3, with signature keys generated as non-extractable token objects (in-process software token in this sample).",
  },
}

export interface LearnChapter {
  id: string
  title: string
  body: string[]
}

export const LEARN_CHAPTERS: LearnChapter[] = [
  {
    id: 'what-is-mls',
    title: 'What MLS solves',
    body: [
      "Messaging Layer Security (RFC 9420, July 2023) is the IETF's protocol for efficient asynchronous group key establishment, giving groups from two to thousands of participants forward secrecy (keys stolen today do not open older messages whose keys were deleted) AND post-compromise security (the group can recover after a one-time key theft).",
      'RFC 9420 describes the Double Ratchet as the common solution for two parties and sender keys as the common strategy for larger groups, where post-compromise security is difficult to achieve. MLS offers a tree-based alternative, TreeKEM, that provides forward secrecy and post-compromise security for groups from two to thousands.',
      'Clients publish signed KeyPackages in advance: each one names a cipher suite and carries the public keys another member needs to add that client. The member who commits the addition sends the newcomer a Welcome message with the current group state. A group cannot change its cipher suite in place: a ReInit creates a new group with the same members and new settings, and the old group sends no more messages.',
    ],
  },
  {
    id: 'treekem',
    title: 'TreeKEM — the ratchet tree',
    body: [
      'Every member of an MLS group is a leaf of a left-balanced binary tree. An internal node is either blank (it has no key) or holds a key pair set by a member below it. A member can hold private keys only for nodes on the path from its own leaf to the root; a newly added member does not hold them all yet.',
      "A Commit applies changes to the group, such as adding or removing members. When member i sends a Commit with a path, they refresh their leaf and their filtered direct path (the nodes up to the root, skipping any with nobody on the other side) with fresh HPKE keys. Each new path secret is encrypted to the resolution of that node's other child, the smallest set of keys that covers the members there. A removed member's leaf and the nodes above it are blanked.",
      "A Commit that carries a path derives a fresh commit secret from the root path secret and mixes it with the previous epoch's init secret to start the next epoch; application AEAD keys derive from that epoch's secrets (RFC 9420, section 12.4). A Commit that only adds members, injects a PSK or reinitializes the group may leave out the path. Its commit secret is then the all-zero vector, so no new path secret enters the key schedule, although an injected PSK still adds its own secret.",
      "Forward secrecy needs members to delete old keys: removing past ratchet-tree private keys protects earlier epochs, and deleting each message key, and the secrets it was derived from, after use protects earlier messages (RFC 9420, sections 9.2 and 16.6). Post-compromise security is conditional. Suppose an attacker copies Bob's leaf and tree keys at one moment. A message sent by anyone only steps a one-way hash ratchet and adds no fresh randomness. A Commit by another member encrypts its new path secrets to nodes whose private keys Bob, and so the attacker, still holds, so an attacker who sees the Commit can follow it. Recovery begins when the group processes a Commit that replaces Bob's leaf with a fresh key pair whose private key the attacker never saw: Bob's own Commit with a path, or another member's Commit that includes Bob's Update proposal (an Update proposal has no effect until it is committed).",
      "These guarantees model a one-time snapshot of a member's secrets. An attacker who keeps control of Bob's device, or who holds Bob's signature key, can keep reading the new secrets or can impersonate Bob: with the signature key the attacker can create LeafNodes and KeyPackages in Bob's name and, where the application allows external Commits, insert itself into the group. Groups can require a pre-shared key from joiners to raise that cost (RFC 9420, sections 16.5 and 12.4.3.2).",
    ],
  },
  {
    id: 'key-schedule',
    title: 'Key schedule — from group secret to keys',
    body: [
      "The MLS key schedule (RFC 9420) takes, among its inputs, the previous epoch's init secret, the current epoch's commit secret, and the current epoch's GroupContext object (a summary of the group's state) and runs them through a chain of Extract / Expand steps from the KDF to derive the encryption secret, exporter secret, and confirmation key.",
      'Each AEAD application message uses a per-member, per-generation key derived from the encryption secret via a per-leaf hash ratchet. If one message key leaks, the others are still safe.',
      'The schedule uses the KDF of the cipher suite (HKDF) with labels that MLS defines itself, each starting "MLS 1.0 ". Every Extract is one HMAC; every Expand is iterated HMAC. In our PKCS#11 provider those HMACs run in the softhsmv3 token, which is software in the same process.',
    ],
  },
  {
    id: 'ciphersuites',
    title: 'Ciphersuites — baseline, PQ, hybrid',
    body: [
      'MLS RFC 9420 registers seven fixed cipher suites (0x0001 to 0x0007), each pairing a specific DHKEM, KDF, AEAD, hash and signature scheme; MLS_128_DHKEMX25519_AES128GCM_SHA256_Ed25519 is the mandatory-to-implement suite.',
      '`draft-ietf-mls-pq-ciphersuites-09` (23 December 2026) requests registration of eleven ML-KEM cipher suites: hybrid (ML-KEM with X25519, P-256 or P-384) and pure ML-KEM. The first eight combine the KEM with a traditional signature algorithm; the last three also use post-quantum signatures (ML-DSA-44, ML-DSA-65 and ML-DSA-87).',
      '`draft-ietf-mls-combiner-02` (expired, WGLC revival pending) specifies a hybrid combiner: run two MLS sessions in parallel (one traditional, one PQ) and combine them by exporting a secret from the PQ session and importing it as a Pre-Shared Key (PSK) into the traditional session, to achieve amortized PQ confidentiality (the costly post-quantum updates can run less often than the traditional ones), and PQ authenticity only in the mode where the PQ session also signs with a post-quantum algorithm. It is an architecture, not a single cipher suite: each session names its own cipher suite (a traditional one and a pure post-quantum one), and the combiner does not change how cipher suites compute group keys (section 8.1 of the draft).',
    ],
  },
  {
    id: 'provider-architecture',
    title: 'How our HSM provider plugs into OpenMLS',
    body: [
      'OpenMLS, the open-source Rust MLS implementation our provider targets, talks to crypto through a single trait, `OpenMlsCrypto`. The trait has ~15 functions: hash, HMAC, HKDF extract/expand, AEAD seal/open, signature key generation, sign, verify, HPKE seal/open/setup/derive.',
      'Our `openmls_pqctoday_crypto` Rust crate (in `pqctoday-hsm/openmls-provider/`) implements that trait by routing most operations through PKCS#11 v3.2 to softhsmv3. The ML-KEM, ChaCha20 and X-Wing steps call the softhsmv3 Rust engine directly. Signature keys generate as token objects with `CKA_SENSITIVE=TRUE` and `CKA_EXTRACTABLE=FALSE`; what OpenMLS stores as the "private key" is an opaque `HsmKeyHandle` blob, not raw key material, so raw private-key bytes are not returned to OpenMLS through this interface. In this sample the token is a software module loaded into the same process, so the key bytes still exist in that process\'s memory; a production HSM has to demonstrate tamper resistance, isolation from the host and assurance separately.',
      'The provider supports four cipher suites: MLS 0x0001 (X25519, AES-128-GCM, Ed25519), 0x0002 (P-256, AES-128-GCM, ECDSA P-256) and 0x0003 (X25519, ChaCha20-Poly1305, Ed25519), and an X-Wing suite (ML-KEM-768 + X25519) with Ed25519 signatures, which is not one of the eleven in the post-quantum draft. HPKE for all four runs in the softhsmv3 engine, but its private keys are not held in the token: OpenMLS stores them as raw bytes, and only signature keys are token objects. The steps are ECDH via `CKM_ECDH1_DERIVE`, HKDF via PKCS#11 HMAC, AEAD via AES-GCM or ChaCha20-Poly1305, and ML-KEM-768 for X-Wing. HPKE for P-384, P-521 and X448 falls back to software outside the token. For the X25519 + AES-128-GCM suite, integration tests verify wire-interop with `hpke-rs` (the reference) in both directions.',
    ],
  },
  {
    id: 'pq-roadmap',
    title: 'The road to PQ MLS',
    body: [
      'Post-quantum MLS is only partly available. OpenMLS 0.10.0 (22 December 2026) includes suites from `draft-ietf-mls-pq-ciphersuites` behind an optional feature flag, but our provider does not use them yet. It already runs ML-KEM-768 inside an X-Wing suite, which gives post-quantum confidentiality but not post-quantum authentication, because it signs with Ed25519. Post-quantum signatures (ML-DSA) are not wired yet.',
      'A parallel path is the hybrid combiner: a traditional and a PQ MLS session run in parallel and combined through a PSK exported from the PQ session.',
      'Status snapshot: on 24 December 2026 the datatracker listed the PQ ciphersuite draft as an Active Internet-Draft at -09 (23 December 2026; it still lists eleven suites) with the IESG state "IESG Evaluation - Defer", which means that the approval decision of the Internet Engineering Steering Group (IESG) was put off to a later meeting; its telechat date is 7 January 2027. As checked on 8 November 2026, the MLS extensions framework (`draft-ietf-mls-extensions`) is an active working-group draft at -11 (2 November 2026). As checked on 30 October 2026, the combiner draft (-02, 22 October 2025) is expired; its WG state is "Waiting for WG Chair Go-Ahead, Revised I-D Needed - Issue raised by WGLC". Check the datatracker pages for the current state.',
    ],
  },
]
