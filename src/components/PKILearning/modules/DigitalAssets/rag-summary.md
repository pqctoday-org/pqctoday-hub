# Blockchain Cryptography Module

The Blockchain Cryptography module teaches the cryptographic primitives underpinning major blockchain networks and analyzes their vulnerability to quantum computing attacks. Learners explore key generation, address derivation, transaction signing, and HD wallet construction across Bitcoin (secp256k1/ECDSA/SHA-256), Ethereum (secp256k1/ECDSA/Keccak-256), and Solana (Ed25519/EdDSA), then examine post-quantum threats and proposed defense strategies. All operations run in-browser using SoftHSMv3 (PKCS#11 via WebAssembly), OpenSSL WASM, and noble/scure cryptographic libraries, generating real keys and signatures for educational inspection.

## Key Concepts

- Elliptic curve cryptography: secp256k1 (Bitcoin, Ethereum) uses ECDSA, which needs a unique, unpredictable nonce per signature (random, or derived per RFC 6979; reuse leaks the key); Ed25519 (Solana) uses EdDSA, which derives the nonce from the key and message (RFC 8032), so a weak RNG at signing cannot repeat a nonce, though implementations still need side-channel defenses
- Address derivation pipelines: Bitcoin applies SHA-256 then RIPEMD-160 then Base58Check encoding; Ethereum applies Keccak-256 and takes the last 20 B with EIP-55 checksum; Solana directly Base58-encodes the 32 B Ed25519 public key
- Digital signatures: ECDSA produces (r, s) signatures; EdDSA produces (R, s) signatures; Ethereum ECDSA includes a recovery parameter (v) allowing public key recovery from the signature and signed message (EIP-155 also puts the chain ID into v)
- Hierarchical Deterministic (HD) wallets: BIP-39 converts entropy to a 24-word mnemonic; BIP-32 defines tree derivation; BIP-44 standardizes derivation paths (Bitcoin m/44'/0'/0'/0/0, Ethereum m/44'/60'/0'/0/0); Solana uses SLIP-0010 with all-hardened segments because Ed25519 does not support non-hardened derivation
- Quantum threats: all blockchain elliptic curve algorithms (secp256k1 ECDSA, Ed25519 EdDSA, ECDH in HD wallets) are vulnerable to Shor's algorithm; hash functions (SHA-256, Keccak-256, RIPEMD-160) remain quantum-resistant against Grover's algorithm
- Announced post-quantum plans (as of December 2026): Bitcoin's draft BIP-360 (P2MR) removes the key-spend path, and SHRINCS is a draft hash-based signature scheme proposed for Bitcoin; the Ethereum Foundation targets the first half of 2027, with hash-based XMSS for validators and leanSPHINCS for accounts inside EIP-8141 frame transactions; Solana targets 31 March 2027 for pre-registered post-quantum recovery keys (Falcon-512, ML-DSA-44, SLH-DSA-128s) and Ed25519-PoKoS ownership proofs for seed-derived keys; the public code for its key registry is an unaudited demo that records a 32 B commitment and does not itself stop Ed25519 forgery
- Status (as of December 2026): the post-quantum signature proposals for Bitcoin, Ethereum and Solana are drafts, plans or demos, and none is final. SHRINCS and leanSPHINCS are not compatible with FIPS 205; there is no published FIPS standard for Falcon (FIPS 206 is planned); the ML-DSA proposals (EIP-8051, EIP-8355, SIMD-0759) use FIPS 204.
- FIPS standards vs. blockchain versions: chain proposals often use Falcon or SPHINCS+ with other parameters or details. Solana's registry uses round-3 Falcon rather than the unpublished FIPS 206 (FN-DSA), Algorand uses deterministic Falcon-1024, EIP-8052 adds a Keccak hash option, SHRINCS (BIP 363, Draft) uses a non-standard SLH-DSA parameter set, and leanSPHINCS changes the construction. PKCS#11 v3.2 and OpenSSL support only the 12 FIPS 205 parameter sets, and PKCS#11 v3.2 has no Falcon mechanism, so existing libraries and HSMs cannot be assumed to work
- ERC-8517 (Draft) derives Ethereum validator post-quantum seeds (leanXMSS and VRF) from a BIP-39 mnemonic using the SLIP-0010 hardened step under its own master-key string, then HKDF-Expand (RFC 5869)
- PQC migration challenges for blockchains: immutable ledger history, larger post-quantum signatures and public keys, consensus protocol changes required, and backward compatibility with existing address formats

## Workshop Activities

- **Bitcoin Flow**: Generate a secp256k1 key pair inside SoftHSMv3 via PKCS#11 C_GenerateKeyPair (CKM_EC_KEY_PAIR_GEN), derive a Bitcoin address through the SHA-256/RIPEMD-160/Base58Check pipeline, format a transaction, sign it with CKM_ECDSA (raw pre-hashed ECDSA via C_Sign), and verify the signature with C_Verify
- **Ethereum Flow**: Generate secp256k1 keys, derive an Ethereum address via Keccak-256 with EIP-55 checksumming, create and sign a transaction with recovery parameter, and verify
- **Solana Flow**: Generate an Ed25519 key pair, derive a Solana address (direct Base58 encoding of the public key), sign a message with EdDSA, and verify
- **HD Wallet Flow**: Generate a BIP-39 mnemonic, derive a master seed, walk the BIP-32/BIP-44 derivation tree for Bitcoin/Ethereum/Solana, and inspect child key relationships, then derive ERC-8517 post-quantum validator seeds from the ERC's public test mnemonic and compare them with its published test cases
- **PQC Defense Flow**: Explore post-quantum migration proposals and initiatives for blockchain ecosystems, comparing classical and PQC sample signature sizes (not a block-capacity estimate)

## Related Standards

- SEC 2 (secp256k1 curve specification), RFC 8032 (Ed25519/EdDSA), BIP-32 (HD wallet derivation), BIP-39 (mnemonic seed phrases), BIP-44 (multi-account hierarchy), SLIP-0010 (Ed25519 HD derivation), BIP-340 (Schnorr signatures for secp256k1, used by Bitcoin Taproot spends)
- EIP-55 (Ethereum address checksumming), EIP-155 (replay protection with chain ID)
- FIPS 204 (ML-DSA), FIPS 203 (ML-KEM) as potential PQC replacements for blockchain signature and key exchange schemes
