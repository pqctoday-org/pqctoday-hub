// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the DigitalAssets module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'digital-assets',
  version: '1.0.1',
  lastReviewed: '2026-12-24',
  lastEdited: '2027-01-01',

  standards: [
    getStandard('RFC-8032'),
    getStandard('SLIP-0010'),
    getStandard('BIP-32'),
    getStandard('BIP-39'),
    getStandard('BIP-44'),
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('Falcon-Spec-v12'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('BIP-141'),
    getStandard('BIP-340'),
    getStandard('BIP-341'),
    getStandard('EIP-155'),
    getStandard('EIP-2'),
    getStandard('EIP-55'),
    getStandard('FIPS 205'),
    getStandard('IETF RFC 6979'),
    getStandard('RFC-10024'),
    // DECLARED 2026-08-23: this module tells a reader that keys live in a FIPS 140-3
    // validated module and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "FIPS 140-3" against a row filed as FIPS-140-3-STANDARD.
    getStandard('FIPS-140-3-STANDARD'),
    // DECLARED 2026-08-23: this module names "SP 800-132" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('NIST-SP-800-132'),
    // round 9 wave 4 (2026-09-19): cited for the figures the accuracy record found unmapped
    getStandard('Solana-Docs-Transactions'), // m-digital-assets: 16383
    getStandard('Bech32m-format-for-v1-witness-addresses'), // m-digital-assets: BIP-350
    getStandard('Fee-Structure'), // m-digital-assets: 5,000
    getStandard('Frame-Transaction'), // m-digital-assets: 8141; m-digital-assets: EIP-8141
    getStandard('Secondary-Signature-Algorithms'), // m-digital-assets: EIP-7932
    getStandard('ERC-8517'),
    // Cited by the "FIPS Standards vs. Blockchain Versions" section.
    getStandard('NIST-FN-DSA-Status-Talk-2025'),
    getStandard('NIST-SP-800-230-ipd'),
    getStandard('PKCS11-V32-OS-OASIS'),
    getStandard('Solana-PQ-Key-Registry-Protocol-v1'),
    getStandard('SIMD-0759-Typed-Transaction-Signers'),
    getStandard('SIMD-0772-Post-Quantum-Consensus-Safety'),
    getStandard('Solana-Accelerates-Post-Quantum-to-February-Including-Consen'),
    getStandard('Ethereum-EIP8051'),
    getStandard('Ethereum-EIP8052'),
    getStandard('Ethereum-EIP8355'),
    getStandard('shrincs-bip-SHRINCS-md-at-main-SHRINCS-shrincs-bip-GitHub'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('BIP-361-Post-Quantum-Migration-and-Legacy-Signature-Sunset'),
    getStandard('Bitcoin-BIP360-P2QRH'),
    getStandard('Bitcoin-and-Quantum-Computing'),
    getStandard('Ethereum-EIP4337-AA'),
    getStandard('Ethereum-EIP7702'),
    getStandard('Ethereum-quantum-computing-and-AI-FAQ'),
    getStandard('FRB-FEDS-2025093-Blockchain-PQC'),
    getStandard('Post-quantum-cryptography-on-Ethereum-ethereum-org'),
    getStandard('RFC 8391'),
    getStandard('RFC-10033-Hash-Based-Signatures-State-and-Backup-Management'),
    getStandard('Safeguarding-cryptocurrency-by-disclosing-quantum-vulnerabil'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
  ],

  algorithms: [
    getAlgorithm('Ed25519'),
    getAlgorithm('FN-DSA-512'),
    getAlgorithm('ML-DSA-44'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ML-DSA-87'),
    getAlgorithm('ML-KEM-1024'),
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('RSA-2048'),
    getAlgorithm('SLH-DSA-SHA2-128s'),
    getAlgorithm('X25519'),
  ],

  deadlines: [
    // No regulatory deadlines detected — add manually if needed
  ],

  narratives: {
    keyConcepts:
      "Elliptic curve cryptography: secp256k1 (Bitcoin, Ethereum) uses ECDSA, which needs a unique, unpredictable nonce per signature (random, or derived per RFC 6979; reuse leaks the key); Ed25519 (Solana) uses EdDSA, which derives the nonce from the key and message (RFC 8032), so a weak RNG at signing cannot repeat a nonce, though implementations still need side-channel defenses. Address derivation pipelines: Bitcoin applies SHA-256 then RIPEMD-160 then Base58Check encoding; Ethereum applies Keccak-256 and takes the last 20 B with EIP-55 checksum; Solana directly Base58-encodes the 32 B Ed25519 public key. Announced post-quantum plans (as of December 2026): Bitcoin's draft BIP-360 (P2MR) removes the key-spend path, and SHRINCS is a draft hash-based signature scheme proposed for Bitcoin; Ethlabs targets the first half of 2027 for Ethereum, without a confirmed date for any upgrade, with hash-based XMSS for validators and leanSPHINCS for accounts inside EIP-8141 frame transactions, which are scheduled for the Bogotá upgrade; Solana targets February 2027 (moved up from 31 March) for ML-DSA-44 signatures on mainnet, and plans pre-registered post-quantum recovery keys (Falcon-512, ML-DSA-44, SLH-DSA-128s) and Ed25519-PoKoS ownership proofs for seed-derived keys; the public code for its key registry is an unaudited demo that records a 32 B commitment and does not itself stop Ed25519 forgery. Status: the post-quantum signature proposals for Bitcoin, Ethereum and Solana are drafts, plans or demos, none is final, and several are not compatible with the FIPS versions; the ML-DSA proposals (EIP-8051, EIP-8355, SIMD-0759) use FIPS 204. FIPS standards vs. blockchain versions: chain proposals often use Falcon or SPHINCS+ with other parameters or details. Solana's registry uses round-3 Falcon rather than the unpublished FIPS 206 (FN-DSA), Algorand uses deterministic Falcon-1024, EIP-8052 adds a Keccak hash option, SHRINCS (BIP 363, Draft) uses a non-standard SLH-DSA parameter set, and leanSPHINCS changes the construction. PKCS#11 v3.2 and OpenSSL support only the 12 FIPS 205 parameter sets, and PKCS#11 v3.2 has no Falcon mechanism, so existing libraries and HSMs cannot be assumed to work. ERC-8517 (Draft) derives Ethereum validator post-quantum seeds (leanXMSS and VRF) from a BIP-39 mnemonic using the SLIP-0010 hardened step under its own master-key string, then HKDF-Expand (RFC 5869).",
    workshopSummary:
      'Bitcoin Flow: Generate a secp256k1 key pair inside SoftHSMv3 via PKCS#11 C_GenerateKeyPair, derive a Bitcoin address through the SHA-256/RIPEMD-160/Base58Check pipeline, format a transaction, sign it with CKM_ECDSA (raw ECDSA via C_Sign), and verify the signature. Ethereum Flow: Generate secp256k1 keys, derive an Ethereum address via Keccak-256 with EIP-55 checksumming, create and sign a transaction with recovery parameter, and verify. HD Wallet Flow (5-step): Generate a 24-word BIP39 mnemonic, derive the 512-bit PBKDF2 seed, demonstrate hardened vs non-hardened BIP32 derivation with a live KAT (including Ed25519 hardened-only enforcement), derive Bitcoin/Ethereum/Solana addresses with an inline BIP44 derivation tree visualization, and assess the quantum threat surface of the HD wallet stack.',
    relatedStandards:
      'SEC 2 (secp256k1 curve specification), RFC 8032 (Ed25519/EdDSA), BIP-32 (HD wallet derivation), BIP-39 (mnemonic seed phrases), BIP-44 (multi-account hierarchy), SLIP-0010 (Ed25519 HD derivation), BIP-141 (Segregated Witness — P2WPKH/P2WSH, bech32 addresses), BIP-340 (Schnorr signatures for secp256k1, used by Taproot spends), BIP-341 (Taproot — P2TR spending rules), BIP-350 (bech32m encoding for Taproot/SegWit v1+ addresses). EIP-55 (Ethereum address checksumming), EIP-155 (replay protection with chain ID). RFC 10024 (hybrid key agreement for TLS 1.3, including X25519MLKEM768). FIPS 204 (ML-DSA), FIPS 203 (ML-KEM), and planned FIPS 206 (FN-DSA) are potential PQC replacements for blockchain signature and key exchange schemes. FIPS 206 remains in development with no public draft, so the distinct Falcon v1.2 candidate specification is cited without presenting it as FIPS text.',
  },
}
