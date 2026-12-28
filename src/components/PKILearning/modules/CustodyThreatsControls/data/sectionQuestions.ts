// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'case-studies',
    id: 'blind-signing-crypto-custody-recur-major-exchange',
    question:
      'What is blind signing in crypto custody, and why does it recur in major exchange hacks?',
    answer: [
      'Blind signing means approving a blockchain transaction without seeing its full details in human-readable form on the signing device.',
      'Ledger explains that blind signing happens when a wallet cannot decode raw transaction data, displaying only a cryptographic hash or generic notice.',
      'Because smart contract interactions often lack readable metadata on hardware screens, attackers can tamper with web interfaces to disguise malicious payloads.',
      'In the February 2025 Bybit hack, NCC Group reported that malicious JavaScript in Safe{Wallet} tricked signers into handing over cold-wallet smart contract control.',
    ],
  },
  {
    section: 'case-studies',
    id: 'controls-stop-compromised-devops-laptop-ci-cd',
    question:
      'What controls stop a compromised DevOps laptop or CI/CD pipeline from reaching a hot-wallet signer?',
    answer: [
      'Stopping a compromised developer laptop or continuous integration and continuous delivery (CI/CD) pipeline requires isolating build environments and removing implicit trust.',
      'NIST SP 800-204D advises an isolated CI/CD environment and elevated administrator credentials for deploying applications in clouds.',
      'NIST SP 800-204D also advises assigning unique service identities to microservices, enforcing policy through proxies, and verifying digital signatures on stored build artifacts.',
      'Ledger states that approval rules enforced inside a hardware security module (HSM) block any operation that breaks them, whatever the browser was told.',
    ],
  },
  {
    section: 'combinations',
    id: 'ledger-enterprise-hardened-safe-wallet-setup-better',
    question:
      'Is Ledger Enterprise or a hardened Safe{Wallet} setup better for complex DeFi governance calls?',
    answer: [
      'Neither option is universally better for decentralized finance (DeFi) governance calls because Ledger Enterprise enforces rules inside hardware while Safe{Wallet} enforces programmable checks on-chain.',
      "Ledger states that Ledger Enterprise enforces approval rules inside its hardware security module (HSM) at signing time and shows operations on each approver's dedicated device screen.",
      'Safe documentation explains that Safe Guards are smart contracts that inspect transactions before and after execution, allowing teams to block disallowed operations.',
      'Safe warns that a faulty or malicious Guard can lock funds through denial of service, while Ledger notes device screens verify operation integrity rather than counterparty trustworthiness.',
    ],
  },
  {
    section: 'combinations',
    id: 'erc-7730-clear-signing-let-hardware-device',
    question:
      'How does ERC-7730 clear signing let a hardware device verify a complex smart contract call?',
    answer: [
      'ERC-7730 lets a hardware device decode raw smart contract calldata into readable fields by matching the contract and function selector against a JSON descriptor.',
      'The ERC-7730 specification states that wallets strip parameter names from a human-readable application binary interface (ABI) signature, hash it, and match the selector against calldata.',
      "Once matched, wallets use the descriptor's display format entry to derive parameter layouts and user-facing labels instead of showing raw hexadecimal data.",
      'ERC-7730 warns that attackers could still abuse formatting through parameter injection or registry poisoning, so descriptors verify call inputs rather than guaranteeing safe on-chain execution.',
    ],
  },
  {
    section: 'combinations',
    id: 'cant-startup-use-consumer-hardware-wallets-bank',
    question:
      "Why can't a startup use consumer hardware wallets in bank safe-deposit boxes instead of enterprise HSMs?",
    answer: [
      'Consumer hardware wallets in bank safe-deposit boxes fit infrequent manual cold storage, but they lack automated policy enforcement, high-throughput signing, and certified physical tamper-response boundaries.',
      'NIST defines a hardware security module (HSM) as a physical computing device that provides tamper-evident and intrusion-resistant key safeguarding alongside dedicated cryptographic processing.',
      'Under FIPS 140-3 Level 3, validated hardware modules include tamper-response and zeroization circuitry inside penetration-resistant enclosures to erase unprotected keys during physical intrusion.',
      'Enterprise HSM platforms also enforce programmable approval rules inside hardware at signing time, whereas manual offline devices require physical retrieval and individual human sign-offs.',
    ],
  },
  {
    section: 'combinations',
    id: 'teams-decide-percentage-customer-funds-keep-hot',
    question:
      'How should teams decide what percentage of customer funds to keep in hot, warm, and cold wallets?',
    answer: [
      'Wallet tier percentages balance regulatory cold-storage floors against routine withdrawal liquidity, keeping only the smallest practical share online to limit hacking exposure.',
      "Hong Kong's Securities and Futures Commission (SFC) guidelines state that licensed platforms should store 98% of client virtual assets in cold storage unless limited exceptions apply.",
      'The SFC guidelines also state that operators should minimize transactions out of the cold storage where the majority of client virtual assets are held.',
      'Because standards do not prescribe one universal warm-wallet ratio globally, institutions pair regulatory minimums with operational liquidity needs and automated sweeps.',
    ],
  },
  {
    section: 'limits-of-the-three',
    id: 'bitforge-cve-2023-33241-let-one-rogue',
    question:
      'How did BitForge (CVE-2023-33241) let one rogue MPC participant steal a key share in 16 signatures?',
    answer: [
      "In vulnerable GG18 and GG20 threshold signature implementations, signers failed to check whether a peer's Paillier encryption modulus contained small prime factors.",
      "Fireblocks reported that a rogue participant controlling one signatory can inject malicious messages during signing to leak co-signers' secret key shares.",
      'Fireblocks demonstrated that its first attack extracts secret key shares in 16-bit chunks, requiring only 16 signatures to recover the full key regardless of party count.',
      "After 16 signature attempts, the attacker combines the leaked remainders using the Chinese Remainder Theorem, a number-theory reconstruction method, to recover every co-signer's full share.",
    ],
  },
  {
    section: 'limits-of-the-three',
    id: 'nonce-reuse-aborted-session-bug-mpc-library',
    question:
      'Can a nonce-reuse or aborted-session bug in an MPC library silently leak a signing key?',
    answer: [
      'Yes, both nonce reuse and mishandled protocol aborts in multi-party computation (MPC) libraries can silently leak a signing key over repeated sessions.',
      'RFC 9591 warns that non-random or replayed signing nonces, which are one-time random values, allow other participants to run a complete key-recovery attack.',
      'Fireblocks reports that in the Lindell17 abort bug, an attacker extracts one secret key bit per failed attempt and recovers the full key in 256 signatures.',
      'Fireblocks adds that pacing the attack slowly lowers detectability, because users often retry failed transactions and blame system instability rather than suspecting an attack.',
    ],
  },
  {
    section: 'limits-of-the-three',
    id: 'mpc-key-share-mpc-wallet-has-no',
    question: 'What is an MPC key share if an MPC wallet has no seed phrase?',
    answer: [
      "An MPC key share is one participant's secret cryptographic fragment of a shared private key, replacing a single seed phrase or full private key.",
      'NISTIR 8214A explains that distributed key generation lets servers create independent secret shares so no single server ever learns a master secret key.',
      'NISTIR 8214A adds that any subset of fewer than the threshold number of participants cannot produce a signature or learn anything about the key.',
      'Only when at least the threshold number of participants cooperate can their shares produce a valid signature without reconstructing the key.',
    ],
  },
  {
    section: 'limits-of-the-three',
    id: 'mpc-sign-transaction-without-assembling-full-private',
    question: 'How can MPC sign a transaction without assembling the full private key in memory?',
    answer: [
      'MPC signs a transaction by having a threshold group compute mathematical signature shares separately, then combining those outputs into one standard signature.',
      'In RFC 9591 for FROST, each participant first generates fresh secret nonces, which are one-time random values, and sends public commitments to them.',
      'Next, at least the minimum threshold of signers use their local key shares, those nonces, and the message to compute individual signature shares.',
      'A coordinator validates each signature share and aggregates them into one final signature without ever reconstructing the full private key in memory.',
    ],
  },
  {
    section: 'limits-of-the-three',
    id: 'shamir-secret-sharing-differ-from-mpc-threshold',
    question:
      'How does Shamir Secret Sharing differ from MPC threshold signing on single points of failure?',
    answer: [
      'Shamir Secret Sharing creates a single point of failure during recovery or signing because a threshold of shares is combined to reconstruct the secret.',
      'SLIP-0039 explains that Shamir Secret Sharing splits a master secret into unique parts so supplying a minimum number of parts reconstructs the original secret.',
      'By contrast, NISTIR 8214A states that threshold schemes go beyond secret sharing by performing signing without ever reconstructing the private key in any place.',
      'NISTIR 8214A also notes that proactive secret sharing lets servers jointly refresh shares to recover from potential compromise without exposing a master key.',
    ],
  },
  {
    section: 'limits-of-the-three',
    id: 'splitting-24-word-seed-phrase-onto-three',
    question:
      'Is splitting a 24-word seed phrase onto three pieces of paper basically the same as MPC?',
    answer: [
      'No, splitting a 24-word seed phrase onto three pieces of paper is far weaker and works differently from MPC threshold signing.',
      'Ledger explains that a 24-word seed phrase uses 256 bits of entropy, or randomness, and fewer unknown bits make the remaining words easier to guess.',
      'Unlike cryptographic secret sharing in SLIP-0039, where fewer than the threshold of parts leak zero information, naive word splitting exposes real words and lacks threshold recovery.',
      'Even if every paper piece survives, spending funds requires reassembling the complete seed in one place, whereas MPC signs without reconstructing the key.',
    ],
  },
  {
    section: 'mpc-plus-hsm',
    id: 'premises-thales-luna-hsms-securosys-primus-hsms',
    question:
      'How do on-premises Thales Luna HSMs, Securosys Primus HSMs, and AWS CloudHSM differ for root custody keys?',
    answer: [
      'These three HSMs differ in physical deployment control, FIPS 140-3 certification status, built-in key policy enforcement, and blockchain curve restrictions.',
      'Thales documents that Luna Network HSM 7 is FIPS 140-3 Level 3 certified and issues Public Key Confirmations proving keys cannot leave the hardware.',
      'Securosys states that Primus HSM enforces quorum, timelock, and timeout rules inside the HSM via Smart Key Attributes, with FIPS 140-2 Level 3 and pending FIPS 140-3.',
      'Amazon Web Services states that AWS CloudHSM provides single-tenant FIPS 140-3 Level 3 hsm2m.medium clusters, restricting Ed25519 keys to non-FIPS mode.',
    ],
  },
  {
    section: 'mpc-plus-hsm',
    id: 'evidence-proves-no-insider-copied-master-seed',
    question:
      'What evidence proves no insider copied the master seed or backup shard during a key ceremony?',
    answer: [
      'Verifiable ceremony evidence combines signed multi-party runbooks, continuous video footage, tamper-evident bag logs, room inspection checks, and cryptographic HSM key attestations.',
      'CCSS requires checking the room for unauthorized recording equipment, validating signed generation software before execution, and having actors sign off every runbook step.',
      'ICANN demonstrates physical chain of custody by sealing every component in tamper-evident bags and recording on video whenever any bag is opened or moved.',
      'Thales documents that Luna HSM Public Key Confirmations cryptographically attest that a private key was created inside the hardware module and can never leave.',
    ],
  },
  {
    section: 'mpc-plus-hsm',
    id: 'team-choose-chain-multisig-over-off-chain',
    question:
      'When should a team choose on-chain multisig over off-chain MPC for gas, cross-chain support, and auditability?',
    answer: [
      'On-chain multisig fits teams needing publicly verifiable smart-contract rules, while off-chain MPC fits multi-chain operations seeking lower transaction overhead and flexible signer changes.',
      'Safe explains that on-chain smart accounts define multi-signature authorization, access control, and validation rules directly in programmable contract code across Ethereum and EVM-compatible networks.',
      'Fireblocks notes that multi-sig lacks a universal standard across blockchains and requires on-chain transactions to change signers, whereas MPC works consistently across chains off-chain.',
      'Securosys adds that off-chain multi-party approval workflows can reduce transaction fees and improve privacy compared with multi-signature checks performed directly on-chain.',
    ],
  },
  {
    section: 'signing-authority',
    id: 'institutional-custody-controls-needed-beyond-simple-2',
    question: 'Why are institutional custody controls needed beyond a simple 2-of-3 multisig?',
    answer: [
      'A bare 2-of-3 multisig wallet, where two of three keys approve transfers, still fails if an attacker compromises or tricks multiple signers or if owners lose keys.',
      'Without clear signing, which shows transaction details in plain language on a secure screen, signers can unknowingly approve malicious transfers.',
      'BitGo documents institutional policy controls including address whitelisting to restrict withdrawals to approved destinations and velocity limits that cap transfer amounts or frequency.',
      'Safe documents social recovery modules that restore access to a smart account if its owners lose their keys.',
    ],
  },
  {
    section: 'signing-authority',
    id: 'state-sponsored-hackers-target-developer-laptops-frontend',
    question:
      'Why do state-sponsored hackers target developer laptops and frontend code instead of cracking custody encryption?',
    answer: [
      'State-sponsored attackers target developer laptops and web interfaces because deriving a secret private key from its public key in public-key cryptography is computationally infeasible.',
      'Sygnia reports that in the February 2025 Bybit theft, attackers compromised a Safe{Wallet} developer workstation through social engineering and altered the website frontend code users see.',
      'Sygnia explains that the attack did not try to break cryptography or steal private keys, and instead deceived signers by manipulating the transaction interface.',
      'The FBI attributed that $1.5 billion Bybit theft to North Korean state-sponsored actors and warned in December 2026 that the same group lures developers into installing malware.',
    ],
  },
]
