// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'custody-migration-path',
    id: 'ethereums-account-model-harder-easier-protect-from',
    question:
      "Why is Ethereum's account model harder or easier to protect from exposed public keys than Bitcoin's UTXO model?",
    answer: [
      "Ethereum's persistent account model makes hiding keys harder because any account that sends a transaction permanently reveals its public key onchain.",
      'Anchorage Digital notes that adding a post-quantum key to smart accounts or delegated accounts does not close the old ECDSA signature path until they stop accepting it.',
      'However, ERC-4337 smart contract accounts carry their own validation logic, so an account of this type can use different signature schemes.',
      "By contrast, Bitcoin's unspent transaction output (UTXO) model leaves exposed outputs vulnerable to long-range attacks until holders spend and sweep them to safer script types.",
    ],
  },
  {
    section: 'custody-migration-path',
    id: 'crypto-agility-digital-asset-vaults-look-like',
    question: 'What does crypto-agility for digital asset vaults look like in practice?',
    answer: [
      'In practice, crypto-agility means designing digital asset vaults to adopt new cryptographic algorithms and retire vulnerable ones without disrupting running systems.',
      'NIST explains that separating applications from algorithm code through a cryptographic application programming interface (API) lets administrators prohibit outdated algorithms through configuration settings.',
      'Fireblocks states that its crypto-agile design versions keys and algorithms so they can be swapped and builds systems to handle schemes with different sizes and performance.',
      'Anchorage Digital notes that for a custodian, crypto-agility also means adding a new signature scheme to signing hardware without rebuilding the system.',
    ],
  },
  {
    section: 'custody-migration-path',
    id: 'institutional-custody-platforms-like-fireblocks-bitgo-anchor',
    question:
      'Which institutional custody platforms like Fireblocks, BitGo, or Anchorage support FIPS 204 and 205 in production today?',
    answer: [
      'As of December 2026, none of the three describes live FIPS 204 or FIPS 205 custody signing: Fireblocks and BitGo target 2027, and Anchorage Digital reports tests.',
      'Fireblocks states that its post-quantum threshold signing research, including its Duet protocol for FIPS 204 ML-DSA, will expand into production-ready implementations rolling out through 2027.',
      'BitGo states that it has implemented multiparty signing for lattice-based and hash-based post-quantum schemes and is targeting production readiness across its hardware security modules by Q2 2027.',
      'Anchorage Digital states that it ran a research proof of concept inside its hardware security module and benchmarked ML-DSA-44 on one development unit of its next-generation hardware.',
    ],
  },
  {
    section: 'custody-migration-path',
    id: 'exposed-public-key-blockchain-different-from-public',
    question:
      'What is an exposed public key on a blockchain, and how is it different from a public wallet address?',
    answer: [
      'An exposed public key is the raw cryptographic key visible on the blockchain, whereas a typical Bitcoin wallet address encodes a cryptographic hash of that key.',
      'Bitcoin developer documentation explains that hashing the public key shortens and obfuscates it, helping protect against future methods that might reconstruct private keys from public key data.',
      'Chaincode Labs notes that script types such as Pay to Public Key (P2PK), raw multisig (P2MS), and Taproot (P2TR) place raw elliptic curve public keys directly onchain.',
      'For hashed address types like P2PKH, the raw public key stays hidden behind the hash until a spend transaction reveals it on the blockchain.',
    ],
  },
  {
    section: 'custody-migration-path',
    id: 'bitcoin-users-never-reuse-address-quantum-safety',
    question: 'Why should Bitcoin users never reuse an address for quantum safety?',
    answer: [
      'Spending from a Bitcoin address permanently reveals its raw public key on the blockchain, leaving any remaining or future funds at that address exposed to quantum theft.',
      'Chaincode Labs explains that once a public key is revealed on the blockchain, it stays visible forever and gives an attacker open-ended time to derive the private key.',
      "A cryptographically relevant quantum computer running Shor's algorithm, a quantum method for solving discrete logarithms, could derive that private key and break ECDSA or Schnorr signatures.",
    ],
  },
  {
    section: 'custody-migration-path',
    id: 'early-coins-like-satoshis-stash-considered-bigger',
    question:
      "Why are early coins like Satoshi's stash considered a bigger quantum target than newly created wallets?",
    answer: [
      'Early Bitcoin mining rewards used Pay to Public Key (P2PK) outputs, which show raw public keys onchain and are therefore open to quantum attacks.',
      "Chaincode Labs reports that P2PK outputs are only about 0.025% of unspent outputs but lock roughly 8.68% of Bitcoin's value, about 1,720,747 BTC.",
      'By contrast, newly created wallets using unused hashed addresses like P2PKH hide their public keys behind a cryptographic hash until a spend occurs.',
    ],
  },
  {
    section: 'custody-migration-path',
    id: 'post-quantum-signing-verification-latency-break-high',
    question:
      'Will post-quantum signing and verification latency break high-throughput hot wallets and exchange withdrawal batching?',
    answer: [
      'Lattice-based ML-DSA is fast enough for high-throughput hot wallets, whereas hash-based SLH-DSA signs roughly three orders of magnitude slower and would bottleneck heavy withdrawal batching.',
      'In simulated blockchain benchmarks by Mikhaiel and Ghadafi, ML-DSA-44 verifies in 46.18 microseconds and sustains 4,325 transactions per second in cryptography-only tests.',
      'In the same benchmarks, SLH-DSA-SHA2-128s takes 279.03 milliseconds to sign per transaction and drops cryptography-only throughput to 3.58 transactions per second.',
      'Anchorage Digital states that one development unit of its next-generation hardware security module completes 29,663 ML-DSA-44 key derivation, signing, and verification operations per second.',
    ],
  },
  {
    section: 'custody-migration-path',
    id: 'post-quantum-signature-scheme-fits-blockchain-custody',
    question:
      'Which post-quantum signature scheme fits blockchain custody best among ML-DSA, SLH-DSA, and FN-DSA?',
    answer: [
      'ML-DSA fits general custody signing best today, while SLH-DSA serves as a conservative hash-based backup and FN-DSA remains unstandardized.',
      'NIST recommends lattice-based ML-DSA (FIPS 204, from Dilithium) as its primary signature standard, using integer math without floating-point operations.',
      'SLH-DSA (FIPS 205, from SPHINCS+) is a stateless hash-based scheme, so the signer tracks no key state, but its signatures are much larger.',
      'FN-DSA (from Falcon) offers shorter keys and signatures, yet NIST still lists its standard as coming soon and notes its floating-point signing is hard to secure.',
    ],
  },
  {
    section: 'custody-migration-path',
    id: 'risk-migrating-too-early-custom-non-standardized',
    question:
      'What is the risk of migrating too early to a custom or non-standardized post-quantum scheme?',
    answer: [
      'Adopting a custom or non-standardized post-quantum scheme too early risks cryptanalytic breaks, broken interoperability, no FIPS validation, and a forced second migration.',
      "NIST IR 8413 notes that Rainbow suffered significant cryptanalytic attacks during NIST's third round, losing 20 to 55 bits of security before standardization.",
      'The UK National Cyber Security Centre warns that implementations based on draft standards may not work with final standards, recommending only final standards in production.',
      'Under NIST Cryptographic Module Validation Program rules, only NIST-approved algorithms qualify for FIPS 140 validation, while non-validated cryptography is treated as unprotected plaintext.',
    ],
  },
  {
    section: 'custody-migration-path',
    id: 'nsa-cnsa-2-0-european-banking-rules',
    question:
      'Do NSA CNSA 2.0 or European banking rules force crypto-custody banks to migrate before 2030?',
    answer: [
      'No, neither NSA CNSA 2.0 nor current European banking rules legally force commercial crypto-custody banks to finish internal key migration before 2030.',
      'IETF RFC 9958 notes that NSA released CNSA 2.0 for United States national security systems, where BIP-360 cites its 2030 software and networking milestone.',
      'The European Union Post-Quantum Cryptography Roadmap consists of recommendations for Member States, urging high-risk transitions by the end of 2030 and broader completion by 2035.',
      'The EU roadmap FAQ states that the Digital Operational Resilience Act (DORA) supports operational resilience for financial firms, without imposing a binding pre-2030 post-quantum deadline.',
    ],
  },
  {
    section: 'custody-migration-path',
    id: 'individual-holding-btc-eth-ledger-today-versus',
    question: 'What should an individual holding BTC and ETH on a Ledger do today versus wait for?',
    answer: [
      'Individual BTC and ETH holders on a Ledger do not need to migrate today, should avoid unvetted quantum-safe services, and should wait for official wallet upgrades.',
      'For Bitcoin, BIP-360 notes that unused hashed outputs such as P2WPKH resist long-exposure attacks, whereas reused addresses and Taproot (bc1p) outputs expose public keys on-chain.',
      'For Ethereum, the Ethereum Foundation states that most individual holders need no migration action today and warns against products sold as making accounts quantum-safe now.',
      "Ethereum plans an option, called Frame transactions, that lets an account use a post-quantum signature, but it will not switch accounts automatically: each owner or wallet has to adopt it, so holders should follow their wallet provider's own announcements.",
    ],
  },
  {
    section: 'custody-migration-path',
    id: 'custodians-scan-institutional-utxos-deposit-addresses-expose',
    question:
      'How can custodians scan institutional UTXOs and deposit addresses for exposed public keys?',
    answer: [
      'Custodians scan exposed keys by querying full nodes with wallet descriptors to classify unspent outputs (UTXOs) by script type and checking prior outgoing transactions.',
      "Bitcoin Core's scantxoutset command scans the set of unspent outputs for entries that match given output descriptors.",
      'BIP-360 lists P2PK, reused and Taproot outputs as fundamentally vulnerable to long exposure attacks, so matches of these types come first.',
      'On Ethereum, querying eth_getTransactionCount returns the number of transactions sent from an address, identifying accounts that have already revealed their public key on-chain.',
    ],
  },
  {
    section: 'custody-migration-path',
    id: 'exact-questions-custody-rfp-ask-verify-vendors',
    question:
      "What exact questions should a custody RFP ask to verify a vendor's FIPS 140-3 post-quantum roadmap?",
    answer: [
      'A custody request for proposal (RFP) can verify whether a vendor holds full FIPS 140-3 module validation, not just algorithm testing, and check concrete roadmap dates.',
      "NIST CMVP FAQs explain that CAVP algorithm validation comes before full CMVP module validation, and advise consulting the module's Security Policy to confirm required security features.",
      'CISA, NSA, and NIST advise asking technology vendors for post-quantum roadmaps charting timelines for algorithm testing and product integration across on-premises and cloud offerings.',
      'Buyers can also ask when products will support standard OASIS PKCS #11 v3.2 ML-DSA mechanisms and IETF RFC 10024 hybrid TLS 1.3 key agreement.',
    ],
  },
  {
    section: 'evolution',
    id: 'bip-360-pay-merkle-root-proposed-as',
    question:
      "What is BIP-360 and why is Pay-to-Merkle-Root proposed as Bitcoin's first step against quantum computers?",
    answer: [
      'BIP-360 proposes Pay-to-Merkle-Root (P2MR), a soft-fork Bitcoin output type that keeps Taproot script trees while removing the quantum-vulnerable key-path spend.',
      'Instead of tweaking an exposed internal public key like Taproot, a P2MR output commits directly to the 32-byte Merkle root hash of a script tree.',
      'Developers position P2MR as a conservative first step because it reuses existing Taproot code to stop long-exposure quantum attacks before full post-quantum signatures are ready.',
      'Because P2MR keeps tapscript support, it also keeps the OP_SUCCESSx upgrade path that post-quantum signature opcodes would need later.',
    ],
  },
  {
    section: 'evolution',
    id: 'happens-lost-dormant-coins-bitcoin-freezes-unmigrated',
    question:
      'What happens to lost or dormant coins if Bitcoin freezes unmigrated legacy addresses?',
    answer: [
      "Under Bitcoin's draft BIP-361 sunset proposal, abandoned legacy keys that never migrate remain permanently unspendable, effectively reducing circulating supply to block quantum theft.",
      'For dormant owners who still hold their seed phrase, BIP-361 describes quantum-safe rescue protocols using zero-knowledge ZK-STARK proofs of BIP-32 hardened derivation or commit-and-reveal schemes.',
      'Older P2PK outputs have no known seed-based rescue path, so BIP-361 notes compatibility with Hourglass-style proposals that throttle legacy P2PK spends instead.',
      "BIP-361 frames the governance trade-off as choosing a mildly confiscatory freeze over letting quantum attackers steal dormant coins and devalue everyone else's holdings.",
    ],
  },
  {
    section: 'evolution',
    id: 'versions-openssl-pkcs-11-kmip-needed-custody',
    question:
      'Which versions of OpenSSL, PKCS#11, and KMIP are needed for custody middleware to use ML-DSA with HSMs?',
    answer: [
      'For standard ML-DSA support, look for OpenSSL 3.5 or later, OASIS PKCS #11 version 3.2, and the draft OASIS KMIP version 3.0, where you use each.',
      'OpenSSL 3.5.0, released in April 2025, adds native support for post-quantum algorithms including ML-KEM, ML-DSA, and SLH-DSA.',
      'OASIS PKCS #11 version 3.2, the standard programming interface for hardware security modules (HSMs), defines standard ML-DSA and HashML-DSA signing and verification mechanisms.',
      'OASIS Key Management Interoperability Protocol (KMIP) version 3.0, still a committee specification draft, adds ML-DSA-44, ML-DSA-65 and ML-DSA-87 alongside a Quantum Safe attribute.',
    ],
  },
  {
    section: 'pq-hardware-wallets',
    id: 'fips-204-fips-205-they-relate-signing',
    question:
      'What are FIPS 204 and FIPS 205, and how do they relate to signing blockchain transactions?',
    answer: [
      'FIPS 204 and FIPS 205 are finalized NIST post-quantum digital signature standards, and neither is natively accepted on Bitcoin or Ethereum mainnet today.',
      'FIPS 204 defines ML-DSA, a primary lattice-based signature algorithm, while FIPS 205 defines SLH-DSA, a stateless hash-based backup using different math.',
      "Blockstream Research notes that ML-DSA signatures and public keys total about 3,700 B, roughly 58 times larger than Bitcoin's 64-byte Schnorr spends.",
      'On Bitcoin, draft BIP-360 does not yet add post-quantum signature schemes, and on Ethereum, draft EIP-8051 only proposes future ML-DSA precompiled verification contracts.',
    ],
  },
  {
    section: 'pq-hardware-wallets',
    id: 'startup-claims-100-quantum-proof-bitcoin-ethereum',
    question:
      'Are startup claims of 100% quantum-proof Bitcoin and Ethereum custody real today or marketing hype?',
    answer: [
      'Claims of 100% quantum-proof Bitcoin and Ethereum custody are marketing hype today because neither mainnet natively verifies post-quantum transaction signatures.',
      'On Bitcoin, draft BIP-360 proposes Pay-to-Merkle-Root outputs without adding any post-quantum signature schemes to the network.',
      'On Ethereum, draft EIP-8051 for ML-DSA precompiled contracts is not live, and ZKNOX warns its Solidity ML-DSA verifier is experimental, unaudited, and unsuitable for production.',
      'Even when an Ethereum account delegates code under EIP-7702, Safe notes the legacy secp256k1 private key can still sign transactions and change delegations.',
    ],
  },
  {
    section: 'pq-smart-accounts',
    id: 'hybrid-ecdsa-plus-ml-dsa-signing-flow',
    question:
      'How does a hybrid ECDSA plus ML-DSA signing flow work inside an institutional custody approval policy?',
    answer: [
      'In a hardware security module policy engine like Securosys Smart Key Attributes, approvers sign requests with separate ECDSA and ML-DSA keys verified inside the module.',
      'Securosys documents that each approver holds a local private key whose public key is registered in the policy, with ML-DSA approver keys using pure certificates.',
      'Inside a policy token, Securosys combines approver groups with a logical AND, so an ECDSA group and an ML-DSA group would both have to approve.',
      'Securosys defines separate Modify rules to update policies or rotate approver keys, and Block and Unblock rules to halt key usage during security incidents.',
    ],
  },
  {
    section: 'quantum-views-of-module-A',
    id: 'could-quantum-attacker-steal-funds-from-fresh',
    question:
      'How could a quantum attacker steal funds from a fresh, never-reused address while a transaction sits in the mempool?',
    answer: [
      'Spending from a fresh hashed address reveals its raw public key while the transaction waits unconfirmed in the mempool, creating a brief window for quantum key theft.',
      'Blockstream explains that while older hashed addresses hide public keys at rest, broadcasting a spend makes the public key visible to anyone watching the network.',
      "BIP-360 calls this a short exposure attack, where a sufficiently fast quantum computer runs Shor's algorithm to derive the private key before miners confirm the transaction.",
      'With that private key, an attacker could sign a conflicting spend before confirmation, so BIP-360 notes full protection against short exposure attacks requires post-quantum signature schemes.',
    ],
  },
  {
    section: 'quantum-views-of-module-A',
    id: 'treasury-team-budget-post-quantum-migration-planning',
    question:
      'Why should a treasury team budget for post-quantum migration planning now if no quantum computer can break secp256k1 yet?',
    answer: [
      'Treasury teams plan and budget early because replacing cryptography across hardware, vendors, and custody workflows takes many years and national cyber agencies set near-term milestones.',
      'NIST notes that moving from a finalized cryptographic standard to full integration into everyday information systems can take 10 to 20 years.',
      'The UK National Cyber Security Centre advises completing cryptographic discovery and initial plans by 2028, budgeting early for preparatory work, procurement, and testing, and finishing by 2035.',
      'CISA, NSA, and NIST similarly urge organizations, especially those supporting critical infrastructure, to begin quantum-readiness migration planning now.',
    ],
  },
]
