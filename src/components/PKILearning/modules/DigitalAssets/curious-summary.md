### Not final, and often not FIPS-compatible

The quantum-safe signature proposals for Bitcoin, Ethereum and Solana are still drafts, plans or demos. Several use their own versions of algorithms that NIST chose. The names look alike, but software and hardware built for the FIPS version may not work with them. NIST's own Falcon standard (FIPS 206) is not published yet either. The first section of the Learn tab shows where each proposal stands.

### A key registry, planned for Solana

A wallet records a fingerprint of its backup quantum-safe keys in a public record on the blockchain, in advance. If today's signatures are ever broken, that record shows which keys belong to the real owner.

### Digital Assets: the core shift

Blockchains are fundamentally cryptographic systems. Every transaction is authorized by a digital signature, and every wallet generates its keys from elliptic curve mathematics (like secp256k1 for Bitcoin/Ethereum or Ed25519 for Solana). There is no central authority; cryptography alone establishes ownership.

### Why Digital Assets matters now

Every elliptic curve algorithm currently protecting blockchain wallets (ECDSA, EdDSA) is entirely vulnerable to Shor's algorithm. Without quantum-resistant cryptography, an adversary with a Cryptographically Relevant Quantum Computer (CRQC) could derive a private key from a public key on the ledger and forge digital signatures. In decentralized finance, forging a signature means irreversibly stealing funds.

### What to remember from Digital Assets

The blockchain ecosystem faces a massive migration challenge. Protocols must transition to hybrid signature schemes and deploy crypto-agile smart contract architectures before quantum actors can drain exposed legacy wallets.

### How Digital Assets is changing in practice

Blockchain communities are actively researching quantum-resistant signature schemes and crypto-agile smart contract architectures, as the decentralized nature of these protocols makes coordinated algorithm migration exceptionally challenging compared to centralized systems.
