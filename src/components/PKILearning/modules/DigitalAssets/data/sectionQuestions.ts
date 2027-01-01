// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'chain-pqc-status',
    id: 'quantum-ready-mean-hardware-wallet-box-before',
    question: 'What does quantum-ready mean on a hardware wallet box before Bitcoin upgrades?',
    answer: [
      'On a hardware wallet box today, quantum-ready means the device protects its own internal software and identity checks rather than on-chain Bitcoin transactions.',
      'Trezor states that a quantum-ready hardware wallet keeps critical internal operations like firmware updates and device authentication secure against quantum attacks.',
      'Trezor adds that full quantum security requires both blockchains and hardware wallets to adopt post-quantum cryptography, allowing quantum-ready devices to update once chains upgrade.',
      'Anchorage Digital notes that Bitcoin has post-quantum proposals but no activation date, so hardware wallets cannot yet sign post-quantum Bitcoin transactions.',
    ],
  },
  {
    section: 'chain-pqc-status',
    id: 'trezor-safe-7-protect-bitcoin-from-quantum',
    question:
      'Does Trezor Safe 7 protect Bitcoin from quantum computers today or only its firmware?',
    answer: [
      'Trezor Safe 7 protects its own bootloader, firmware updates, and device authentication against quantum computers today, not on-chain Bitcoin funds.',
      'Trezor states that Trezor Safe 7 uses the SLH-DSA-128 post-quantum signature scheme to verify the bootloader and firmware every time the device powers on.',
      'Trezor states that full crypto quantum security requires both blockchains and hardware wallets to adopt post-quantum cryptography so the device can update when chains upgrade.',
      'Anchorage Digital notes that Bitcoin has proposals but no activation date, so no hardware wallet can protect on-chain Bitcoin keys with post-quantum signatures today.',
    ],
  },
  {
    section: 'chain-scheme-variants',
    id: 'post-quantum-migration-capabilities-rfp-ask-from',
    question: 'What post-quantum migration capabilities should an RFP ask from a crypto custodian?',
    answer: [
      'A request for proposal for a qualified crypto custodian should check cryptographic agility, per-asset migration schedules, operational continuity, and address hygiene.',
      'Anchorage Digital advises asking whether a custodian can add a new signature scheme to its signing hardware without rebuilding the system and what it has tested.',
      'Anchorage Digital also advises asking for dates per asset, the proof behind each statement, and what happens to withdrawals, redemptions and staking during a migration.',
      'Fireblocks says its own updates roll out in phases only once recovery is verified, with customer guidance on each new key and address type.',
    ],
  },
  {
    section: 'chain-scheme-variants',
    id: 'lattice-based-ml-dsa-hash-based-slh',
    question: 'How do lattice-based ML-DSA and hash-based SLH-DSA and XMSS differ under the hood?',
    answer: [
      'Lattice-based ML-DSA relies on structured algebraic lattice problems, whereas hash-based SLH-DSA and XMSS rely solely on the security of cryptographic hash functions.',
      'NIST FIPS 204 states that lattice-based digital signature security is typically related to the Learning With Errors problem and the Short Integer Solution problem.',
      "RFC 8391 explains that XMSS is a stateful hash-based scheme built from Winternitz one-time signatures, meaning the signer's secret key state changes over time.",
      'By contrast, NIST FIPS 205 defines SLH-DSA as a stateless hash-based algorithm that authenticates signatures through a multi-layer hypertree of XMSS trees without tracking used keys.',
    ],
  },
  {
    section: 'chain-scheme-variants',
    id: 'fireblocks-aws-cloudhsm-support-fips-204-fips',
    question: 'Do Fireblocks and AWS CloudHSM support FIPS 204 and FIPS 205 signing yet?',
    answer: [
      'AWS CloudHSM already supports FIPS 204 ML-DSA signing but not FIPS 205 SLH-DSA, while Fireblocks is still migrating its multi-party computation wallets to post-quantum signing.',
      'Amazon Web Services documents that AWS CloudHSM Client SDK 5 supports generating ML-DSA key pairs and pure or external-mu ML-DSA signing through its PKCS #11 cryptographic interface.',
      'Fireblocks states that it published Duet, a research protocol for distributed ML-DSA signing across a co-signer and user device, and is conducting active research into threshold schemes.',
      'Fireblocks adds that its wallet cryptography migration runs in phases through the end of 2027, with external hardware security module support following third-party vendor roadmaps.',
    ],
  },
  {
    section: 'chain-scheme-variants',
    id: 'happens-wallet-backup-reuses-xmss-signing-index',
    question: 'What happens if a wallet or backup reuses an XMSS signing index?',
    answer: [
      'Reusing a signing index in a stateful hash-based scheme like XMSS breaks signature security completely and lets an attacker forge valid signatures.',
      'RFC 8391 warns that XMSS is stateful, meaning the secret key changes over time, and if a secret key state is used twice, no security guarantees remain.',
      'RFC 10033 explains that stateful hash-based schemes track used one-time signature keys because double-signing with the same one-time key allows forgeries.',
      'In a cryptocurrency wallet or restored backup, losing track of that index would let an attacker forge transactions on new messages and steal funds.',
    ],
  },
  {
    section: 'hd-wallets',
    id: 'email-asking-24-words-ledger-quantum-safe',
    question: 'Is an email asking for 24 words for a Ledger quantum-safe firmware upgrade real?',
    answer: [
      'No, any email asking for a 24-word recovery phrase for a quantum-safe firmware upgrade is a phishing scam.',
      'Ledger states that users should never share the 24 words of their recovery phrase with anyone under any circumstances, and Ledger support will never ask for them.',
      'Ledger adds that the 24 words should never be entered anywhere other than directly into a genuine hardware wallet device.',
      'Anchorage Digital also notes that Bitcoin has post-quantum proposals but no activation date, so there is no Bitcoin upgrade to rush for.',
    ],
  },
  {
    section: 'pqc-blockchain',
    id: 'bip-360-pay-merkle-root-remove-taproot',
    question:
      'How does BIP-360 Pay-to-Merkle-Root remove Taproot key-path exposure without adding a new signature scheme?',
    answer: [
      "BIP-360 removes Taproot key-path exposure by omitting the tweaked internal public key and committing directly to the script tree's Merkle root, a hash summary of spending scripts.",
      'Taproot (Pay-to-Taproot, or P2TR) places a tweaked public key directly in the output for key-path spends, leaving that key exposed on-chain before funds move.',
      'By forcing every spend through the script path, Pay-to-Merkle-Root (P2MR) prevents long-term public-key exposure while deferring post-quantum signatures to a separate future proposal.',
    ],
  },
  {
    section: 'pqc-blockchain',
    id: 'bitcoin-address-formats-1-3-bc1q-bc1p',
    question:
      'Which Bitcoin address formats (1, 3, bc1q, bc1p, or bc1z) keep a public key hidden on-chain?',
    answer: [
      'Addresses starting with 1, 3, bc1q, and proposed bc1z keep the public key hidden until spent, whereas bc1p exposes a public key on-chain immediately.',
      'Legacy formats starting with 1 (P2PKH), 3 (P2SH), and SegWit version 0 addresses starting with bc1q commit to hashes, so unspent outputs avoid long-exposure quantum attacks.',
      'Taproot addresses starting with bc1p are fundamentally vulnerable to long-exposure attacks because their outputs directly contain a tweaked public key for key-path spending.',
      'Proposed BIP-360 addresses starting with bc1z use SegWit version 2 to commit only to a script-tree Merkle root, keeping keys hidden unless spent or reused.',
    ],
  },
  {
    section: 'pqc-blockchain',
    id: 'bitcoin-developers-push-emergency-software-patch-overnight',
    question:
      'Can Bitcoin developers push an emergency software patch overnight during a sudden quantum attack?',
    answer: [
      'No, Bitcoin developers cannot push an overnight emergency patch because no single group controls the network and protocol changes require voluntary adoption across users, miners, and nodes.',
      'BIP-361 notes that coordinating wallets, exchanges, miners, and custodians historically takes years, and Bitcoin protocol changes often take multiple years to gain approval.',
      'Even after new rules activate, Chaincode Labs notes that migrating vulnerable unspent transaction outputs (UTXOs, individual coin balances) requires owners to spend them and faces block-capacity limits.',
      'Chaincode Labs estimates that dedicating a quarter of Bitcoin block space to migration would still take 305 to 568 days to move the full UTXO set.',
    ],
  },
  {
    section: 'pqc-blockchain',
    id: 'corporate-treasury-holding-eth-btc-prepare-quantum',
    question:
      'Why should a corporate treasury holding ETH and BTC prepare for quantum risk years in advance?',
    answer: [
      'A corporate treasury should prepare early because moving custody hardware, custodians and approval processes to new cryptography takes many steps that cannot be rushed.',
      'The UK National Cyber Security Centre notes that migration involves researching options, procuring and commissioning hardware security modules (HSMs, dedicated key-storage devices), testing, and rolling out changes.',
      'Chaincode Labs highlights that large institutional and exchange holdings are among the most exposed funds when address reuse publishes their public keys on-chain.',
      'BIP-361 also warns that knowledge of such a computer would damage faith in the network, and that failing to act would violate fiduciary duty to shareholders.',
    ],
  },
  {
    section: 'pqc-blockchain',
    id: 'ethereum-bls-validator-signatures-kzg-blob-commitments',
    question:
      'How do Ethereum BLS validator signatures and KZG blob commitments break under quantum attacks?',
    answer: [
      "Both Ethereum's Boneh-Lynn-Shacham (BLS) validator signatures and Kate-Zaverucha-Goldberg (KZG) blob commitments rely on elliptic-curve math that a large quantum computer running Shor's algorithm can break.",
      'By recovering validator private keys from their public BLS keys, an attacker could forge validator votes on new blocks and impersonate honest validators.',
      'Because KZG commitments used to verify layer 2 blob data also rest on elliptic-curve assumptions, a capable quantum computer could fake data-availability proofs for blobs.',
    ],
  },
  {
    section: 'pqc-blockchain',
    id: 'new-ethereum-app-smart-contract-wallet-stay',
    question:
      'How can a new Ethereum app or smart-contract wallet stay crypto-agile for post-quantum signatures?',
    answer: [
      'Builders can keep Ethereum apps and smart wallets crypto-agile by supporting contract signature checks via ERC-1271 and separating validation logic into upgradeable smart-account modules.',
      "ERC-1271 defines a standard isValidSignature function so decentralized apps verify signatures through a contract's own rules instead of assuming an externally owned account.",
      'ERC-7579 modular smart accounts place transaction validation into external validator modules, allowing wallets to swap signature schemes as post-quantum standards mature without protocol intervention.',
      'The Ethereum Foundation adds that wallets need to retire old keys safely, and apps must address places where old signatures would still be accepted.',
    ],
  },
  {
    section: 'pqc-blockchain',
    id: 'ethereum-foundations-realistic-timeline-finishing-post-quant',
    question:
      "What is the Ethereum Foundation's realistic timeline for finishing post-quantum consensus and execution upgrades?",
    answer: [
      'No part of the change has a confirmed mainnet date: Ethlabs targets the first half of 2027, and the questions page at pq.ethereum.org calls that a target, not a confirmed date.',
      "Since a developers' decision of 29 December 2026 the work is spread over several upgrades: key registration for validators in Heze and a companion upgrade, post-quantum validator signatures in Izar, and post-quantum signatures for accounts in Bogotá.",
      'Full validator participation, post-quantum blob commitments, and signature aggregation wait for the leanVM software, whose audits the team expects to finish at the end of July 2027, and they have no date yet.',
      'None of this is a deadline for wallets, applications, or users, and accounts are not switched automatically: each owner has to adopt the new signatures.',
    ],
  },
  {
    section: 'pqc-blockchain',
    id: 'grovers-algorithm-crack-24-word-bip-39',
    question:
      "Can Grover's algorithm crack a 24-word BIP-39 seed phrase or take over Bitcoin SHA-256 mining?",
    answer: [
      "No, Grover's quantum search algorithm cannot practically crack a 24-word BIP-39 seed phrase or let a quantum computer take over Bitcoin SHA-256 mining.",
      "BIP-39 allows up to 256 bits of initial randomness, which a 24-word phrase carries, and Grover's algorithm would at best cut that to about 128 bits.",
      'For mining, Chaincode Labs notes that quantum mining cannot easily be parallelized, so a quantum miner needs a huge fleet of fast machines to rival specialized ASIC hardware.',
      "Aggarwal and colleagues found in 2017 that Bitcoin's proof of work would resist substantial quantum speedup for 10 years, mainly because ASIC miners are extremely fast.",
    ],
  },
  {
    section: 'pqc-blockchain',
    id: 'could-quantum-computer-forge-past-blocks-rewrite',
    question:
      "Could a quantum computer forge past blocks and rewrite Bitcoin's entire transaction history?",
    answer: [
      "No, a quantum computer cannot practically forge past blocks or rewrite Bitcoin's transaction history, because Shor's algorithm breaks elliptic-curve signatures rather than SHA-256 proof-of-work.",
      "Chaincode Labs explains that Bitcoin's hash-based proof-of-work makes altering past transactions prohibitively difficult, and Grover's quadratic search speedup cannot easily scale against specialized classical ASIC miners.",
      'For Ethereum, the Ethereum Foundation likewise says the realistic failure mode is stolen funds and impersonation, while past transactions and finalized blocks remain valid.',
    ],
  },
  {
    section: 'pqc-blockchain',
    id: 'harvest-now-decrypt-later-different-risk-public',
    question:
      'Why is harvest now, decrypt later a different risk for public blockchains than for encrypted emails?',
    answer: [
      'For encrypted emails, harvest now, decrypt later causes an irreversible future breach of private secrets, whereas public blockchains are already transparent and mainly face forward-looking signature forgery.',
      'NIST explains that attackers can capture encrypted confidential data like email messages today and decrypt them years later once a capable quantum computer exists.',
      'The Ethereum Foundation notes that recording public blockchain transactions today does not allow retroactive theft, because exposed public keys only enable authorizing new transactions after quantum hardware arrives.',
      'Holders can therefore avoid theft by moving funds to post-quantum keys in time, though Federal Reserve researchers note any obfuscated on-chain privacy data still faces retroactive decryption.',
    ],
  },
  {
    section: 'pqc-blockchain',
    id: 'happens-immutable-defi-smart-contracts-bridges-hardcoded',
    question:
      'What happens to immutable DeFi smart contracts and bridges with hardcoded ECDSA checks?',
    answer: [
      'Immutable smart contracts that rely on Elliptic Curve Digital Signature Algorithm (ECDSA) recovery keep a vulnerable authorization path open after accounts upgrade.',
      "To protect immutable contracts using Ethereum's built-in ecRecover signature check, Ethereum proposes protocol-level EIP-8151 to block old ECDSA recoveries once an account migrates.",
      'However, contracts with custom application-level ECDSA verifiers bypass that protocol check and still require separate attention or migration.',
      'Ethereum documentation also notes that decentralized finance (DeFi) apps, bridges, and layer 2 networks have separate security and need their own upgrades.',
    ],
  },
  {
    section: 'pqc-blockchain',
    id: 'p2pk-reused-bitcoin-addresses-threaten-holders-never',
    question:
      'Why do P2PK and reused Bitcoin addresses threaten holders who never reused an address?',
    answer: [
      'Old Pay-to-Public-Key (P2PK) outputs and reused addresses leave public keys permanently visible on the blockchain, allowing a future quantum computer to steal millions of bitcoins.',
      'Chaincode Labs estimates that cryptographically relevant quantum computers could enable the theft of roughly 6.26 million bitcoins and destabilize the entire Bitcoin ecosystem.',
      'Deloitte notes that even holders whose own coins stay safe in fresh addresses would be hit if large-scale theft crashes the price and destroys confidence.',
      'Deloitte adds that freezing unmigrated coins through a community ultimatum would be a drastic and contentious step to coordinate.',
    ],
  },
  {
    section: 'pqc-blockchain',
    id: 'post-quantum-cryptography-mean-plain-english-blockchains',
    question: 'What does post-quantum cryptography mean in plain English for blockchains?',
    answer: [
      'Post-quantum cryptography means encryption and signing methods built on math problems designed to stay hard for both conventional computers and future quantum computers.',
      'The National Institute of Standards and Technology (NIST) notes its initial standardized post-quantum algorithms rely on structured lattices and cryptographic hash functions instead of factoring or elliptic curves.',
      'For blockchains, Google Quantum AI explains that transitioning to post-quantum cryptography means replacing vulnerable elliptic-curve digital signatures so future quantum machines cannot forge transactions.',
      'For example, the Ethereum Foundation is advocating hash-based cryptography to replace elliptic curves for user accounts and validator votes.',
    ],
  },
  {
    section: 'pqc-blockchain',
    id: 'existing-quantum-chips-from-google-ibm-anywhere',
    question: 'Are existing quantum chips from Google or IBM anywhere close to breaking Bitcoin?',
    answer: [
      "No existing quantum computer from Google, IBM, or any other group is close to breaking Bitcoin's elliptic-curve signatures.",
      'Google Quantum AI estimates that breaking 256-bit elliptic-curve cryptography needs fewer than 1,200 logical qubits, which could run on fewer than 500,000 physical superconducting qubits.',
      'By comparison, Google states its Willow quantum chip has 105 physical qubits, and its benchmark test has no known real-world applications yet.',
      'IBM says its planned Starling machine aims for 200 logical qubits by 2029, still far below the scale estimated to break Bitcoin keys.',
    ],
  },
  {
    section: 'pqc-blockchain',
    id: 'shors-algorithm-derive-private-key-from-exposed',
    question:
      "How does Shor's algorithm derive a private key from an exposed secp256k1 public key?",
    answer: [
      "Shor's algorithm recovers the secret private key from an exposed elliptic-curve public key by solving the elliptic-curve discrete logarithm problem efficiently.",
      'The circuit first applies a Hadamard layer to put two qubit registers into a superposition, letting qubits represent many values simultaneously.',
      "It then runs a cascade of reversible conditional elliptic-curve point additions, combining multiples of the curve's base point and the public key.",
      'Finally, it applies the quantum Fourier transform, a frequency-finding step, and measures the registers so classical post-processing calculates the private key.',
    ],
  },
]
