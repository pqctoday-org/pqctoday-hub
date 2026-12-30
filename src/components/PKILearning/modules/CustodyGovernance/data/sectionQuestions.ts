// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'evaluation-questions',
    id: 'custody-platforms-bind-api-keys-signing-permissions',
    question:
      "How do custody platforms bind an API key's signing permissions to RBAC roles and velocity caps?",
    answer: [
      'Custody platforms tie each application programming interface (API) key to a user role and let policy rules decide which of its requests are signed automatically.',
      'Fireblocks documents that administrators create an API user by uploading an RSA certificate signing request and assigning the same role-based access control (RBAC) roles used for console users.',
      'Fireblocks explains that an enclave-hosted API Co-signer pairs with that API user and signs or approves requests automatically only when policy rules match.',
      'BitGo states that its Policy Builder lets enterprises pair initiator rules with velocity limits, which cap how much value can leave a wallet over a set time window.',
    ],
  },
  {
    section: 'evaluation-questions',
    id: 'right-procedure-revoke-resigned-quorum-approver-rotate',
    question:
      'What is the right procedure to revoke a resigned quorum approver and rotate keys and policies?',
    answer: [
      'Removing a resigned approver requires revoking their account credentials, updating the quorum membership through remaining approvers, and refreshing or replacing their cryptographic signing authority.',
      'Safe documents that adding or removing an owner on a multi-signature smart account requires a valid transaction approved by the current owners meeting the threshold.',
      'Fireblocks states that for multi-party computation (MPC) wallets, where a key is split into shares, key shares can be refreshed and rotated without changing the wallet address.',
      'Turnkey documents that organizations update root quorum membership by demoting the departing user, promoting a replacement, and adjusting the approval threshold from the team administration workflow.',
    ],
  },
  {
    section: 'evaluation-questions',
    id: 'bitgos-trust-custody-let-client-hold-co',
    question:
      "Does BitGo's trust custody let a client hold a co-signing key, or does BitGo control the quorum?",
    answer: [
      "In BitGo's regulated trust custody wallets, BitGo generates and safeguards all three keys, so client teams cannot hold a co-signing key.",
      'BitGo states that custody-wallet users initiate withdrawals, while BitGo Bank and Trust operators sign with the user key and BitGo key after policy and video checks.',
      "BitGo documents that clients wanting to hold and sign with their own user key use BitGo's self-custody multisig or MPC wallets instead, while BitGo holds only one key.",
    ],
  },
  {
    section: 'evaluation-questions',
    id: 'digital-asset-custody-governance-differ-from-keeping',
    question:
      'What is digital asset custody governance, and how does it differ from keeping a seed phrase in a safe?',
    answer: [
      'Digital asset custody governance is the framework of rules, multi-party approvals, role separation, and audit records that controls how an organization holds and moves funds.',
      'Safe explains that corporate crypto treasury governance covers who controls keys, who approves payments, how funds are split across accounts, and how every transaction is logged for audit.',
      'Fireblocks states that governance policies enforce multi-party approvals, spending limits, and role-based permissions so no single person can move funds alone, while producing compliance records for regulators.',
      'Ledger warns that a 12 to 24 word seed phrase, a master recovery backup, is a single point of failure because anyone who obtains it controls every fund.',
    ],
  },
  {
    section: 'evaluation-questions',
    id: 'hardware-enforced-policy-engines-like-intel-sgx',
    question:
      'How do hardware-enforced policy engines like Intel SGX enclaves block a rogue cloud admin from changing limits?',
    answer: [
      'Intel Software Guard Extensions (SGX) enclaves are designed to block rogue cloud administrators by running policy code in protected memory that the host cannot view or change.',
      'Microsoft explains that code and data inside an enclave cannot be viewed even with a debugger, and that SGX denies attempts by untrusted code to change them.',
      'Fireblocks documents that its SGX Co-signer uses remote attestation, a cryptographic check proving genuine enclave code, before receiving the key that unlocks its encrypted disk database.',
      'Fireblocks states that enforcing policy rules inside these hardware-isolated enclaves ensures even privileged infrastructure administrators cannot override transaction limits or approvals.',
    ],
  },
  {
    section: 'evaluation-questions',
    id: 'multi-party-key-recovery-disaster-recovery-drill',
    question:
      'How does a multi-party key recovery or disaster recovery drill work without breaking segregation of duties?',
    answer: [
      'A safe disaster recovery drill keeps segregation of duties intact by practicing on isolated test wallets and keeping backup shares split across independent approvers.',
      'BitGo states that operators can run its Wallet Recovery Wizard in a separate test environment with valueless testnet coins before touching live production assets.',
      'Turnkey documents that enterprise recovery splits quorum keys across geographically distributed backup holders and requires multiple approvers so no single person can trigger recovery alone.',
      'Turnkey also recommends attaching strict recovery policies to recovered wallets, limiting fund movement to approved addresses and requiring multi-party sign-off.',
    ],
  },
  {
    section: 'evaluation-questions',
    id: 'crypto-custodians-need-multiple-approvers-transfer-retail',
    question:
      'Why do crypto custodians need multiple approvers for a transfer when retail checking accounts do not?',
    answer: [
      'Crypto custodians require multiple approvers because blockchain transfers settle without a central authority that can reverse mistakes or claw back stolen funds.',
      'NIST IR 8202 describes blockchains as tamper-resistant distributed ledgers that usually operate without a central authority such as a bank or government.',
      'Fireblocks notes that institutional wallets therefore enforce multi-party approvals and role-based permissions so no single person or compromised credential can drain pooled funds.',
      'By contrast, U.S. retail checking accounts benefit from federal Regulation E liability limits on unauthorized electronic transfers and Federal Deposit Insurance Corporation (FDIC) deposit insurance.',
    ],
  },
  {
    section: 'evaluation-questions',
    id: 'goes-wrong-custodian-skips-deterministic-nonce-replay',
    question:
      'What goes wrong if a custodian skips deterministic nonce or replay checks across EVM chains?',
    answer: [
      'Skipping replay protection or nonce checks lets an attacker reuse a valid multi-signature approval on another Ethereum Virtual Machine (EVM) chain or submit the same authorization twice.',
      'Ethereum Improvement Proposal (EIP) 155 binds each signed transaction to a unique chain identifier so a transaction valid on Ethereum cannot be replayed on another compatible network.',
      'EIP-712 provides domain separation using a chain identifier and verifying contract address, yet explicitly warns that the standard itself does not include replay protection against repeated submissions.',
      'Ethereum documentation defines a nonce as a sequentially incrementing transaction counter per account, so skipping nonce checks loses the counter that tells new transactions from repeats.',
    ],
  },
  {
    section: 'evaluation-questions',
    id: 'custody-policy-engine-rules-enforce-transfers',
    question: 'What is a custody policy engine, and what rules can it enforce on transfers?',
    answer: [
      'A custody policy engine is the automated rule evaluator that checks every proposed transfer against organizational governance rules before any signing key authorizes execution.',
      'Fireblocks explains that its Policy Engine controls who can initiate transactions, from which sources, to which destinations, and under what multi-party approval conditions.',
      'BitGo states that its Policy Builder enforces rules based on destination addresses, initiators, transaction amount thresholds, percentage of wallet balance, and velocity limits over a time window.',
      'Turnkey adds that policy engines evaluate both who approves a request and the transaction conditions, such as allowed contracts or signing limits, denying any call that fails.',
    ],
  },
  {
    section: 'evaluation-questions',
    id: 'automated-test-environments-custody-policy-rules-structured',
    question:
      'How should automated test environments for custody policy rules be structured to protect production whitelists?',
    answer: [
      'Automated policy testing protects production whitelists by isolating test environments from live accounts, running repeatable automated test suites, and gating live rule promotion behind multi-admin review.',
      'BitGo states that its test and production environments are completely separate with zero syncing of accounts or data, using valueless testnet coins so tests cannot affect live wallets.',
      'Open Policy Agent (OPA), an open-source policy-as-code engine, documents keeping separate test files and running automated test commands to verify rule behavior before deployment.',
      'Fireblocks documents using Policy Drafts to review and validate rule changes before publishing, alongside Admin Quorum approvals for workspace configuration changes.',
    ],
  },
  {
    section: 'insurance-and-audit',
    id: 'institutional-investors-demand-bankruptcy-remote-legal-struc',
    question:
      'Why do institutional investors demand bankruptcy-remote legal structures even when a custodian has a clean security audit?',
    answer: [
      'A clean security audit only evaluates whether operational controls met chosen security criteria and does not protect client assets if the custodian goes bankrupt.',
      'SEC Commissioner Caroline Crenshaw noted that many crypto investors did not realize custodially held crypto could be treated as property of a bankrupt platform.',
      "A bankruptcy-remote legal structure, such as a statutory trust that legally separates client holdings from corporate property, keeps customer assets apart from the firm's own assets.",
      'The Monetary Authority of Singapore requires digital payment token providers to hold segregated customer assets in a statutory trust to facilitate asset recovery during insolvency.',
    ],
  },
  {
    section: 'insurance-and-audit',
    id: 'iso-iec-27001-2022-cover-cryptocurrency-private',
    question:
      'Does ISO/IEC 27001:2022 cover cryptocurrency private key lifecycle controls out of the box, or are extra controls needed?',
    answer: [
      'No, ISO/IEC 27001:2022 covers general information security management and does not specify cryptocurrency private key lifecycle controls out of the box.',
      'The CryptoCurrency Certification Consortium (C4) states that CCSS complements established standards like ISO/IEC 27001 by adding security requirements specific to cryptocurrency systems.',
      'Those supplemental controls cover cryptocurrency wallet generation, multi-signer approval rules, isolated signing environments, and formal key generation ceremonies with room inspections and signed runbooks.',
      'CCSS also adds crypto-specific backup rules such as tamper-evident seals, geographic separation of key material, and media sanitization audit trails.',
    ],
  },
  {
    section: 'regulatory-requirements',
    id: 'under-eu-mica-article-75-rules-must',
    question:
      'Under EU MiCA Article 75 rules, must custodians separate client assets from firm assets on-chain as well as in internal ledgers?',
    answer: [
      'Yes, European Union Markets in Crypto-Assets (MiCA) rules require crypto custodians to separate client holdings from firm holdings in distinct wallets and internal records.',
      "The MiCA technical standards require applicants to explain how they ensure that the wallets holding clients' crypto-assets are different from the applicant's own wallets.",
      "Those same standards also recognize omnibus accounts, meaning shared wallets holding crypto-assets for multiple clients, provided the firm explains how it segregates each client's holdings.",
    ],
  },
  {
    section: 'regulatory-requirements',
    id: 'under-secs-updated-custody-guidance-state-chartered',
    question:
      "Under the SEC's updated custody guidance, does a state-chartered trust company count as a qualified custodian for a registered investment adviser?",
    answer: [
      'Yes, under September 2025 SEC staff no-action guidance, registered investment advisers may treat a state-chartered trust company as a qualified custodian for crypto assets if conditions hold.',
      'Before engagement and annually, the adviser reviews audited GAAP financial statements and an independent SOC-1 or SOC-2 control report to confirm authorization and safeguarding policies.',
      "Under the letter's conditions, a written custodial agreement segregates client crypto assets from the trust company's assets and forbids lending or pledging without prior written consent.",
      "The adviser also discloses material risks to clients and reasonably determines that using the state trust company serves the client's best interest.",
    ],
  },
  {
    section: 'regulatory-requirements',
    id: 'after-sec-replaced-sab-121-sab-122',
    question:
      'After the SEC replaced SAB 121 with SAB 122 in January 2025, can U.S. banks custody crypto without a balance-sheet penalty?',
    answer: [
      "Yes, replacing Staff Accounting Bulletin (SAB) 121 with SAB 122 removed the SEC's automatic balance-sheet liability for safeguarded crypto, though existing banking supervisory rules still apply.",
      'Under SAB 122, firms evaluate whether to recognize a loss liability using FASB ASC Subtopic 450-20 or IAS 37, the standard accounting rules for loss contingencies.',
      'In 2025, the OCC and Federal Reserve also removed prior supervisory nonobjection and advance-notification hurdles, monitoring bank crypto-asset custody through normal supervision instead.',
      'A July 2025 joint statement by the OCC, Federal Reserve, and FDIC emphasized that existing laws, regulations, and risk-management principles continue governing bank crypto-asset safekeeping.',
    ],
  },
  {
    section: 'takeaways',
    id: 'under-dora-ict-incident-reporting-resilience-testing',
    question:
      'Under DORA, what ICT incident reporting and resilience testing rules apply to an EU crypto custodian?',
    answer: [
      "Under the European Union's Digital Operational Resilience Act (DORA), covered crypto custodians must classify major technology incidents, report them on strict deadlines, and run resilience tests.",
      'An incident is major when it affects critical services and meets either malicious unauthorized access criteria or two materiality thresholds, such as affecting over 10% of clients.',
      'Firms send an initial notice within 4 hours of classification and 24 hours of awareness, an intermediate report within 72 hours, and a final report one month later.',
      'Alongside periodic testing under DORA Article 24, entities designated by regulators must run live Threat-Led Penetration Testing (TLPT), meaning realistic red-team testing, generally every three years.',
    ],
  },
  {
    section: 'takeaways',
    id: 'segregation-duties-mean-company-holds-cryptocurrency-custome',
    question:
      'What does segregation of duties mean when a company holds cryptocurrency for customers?',
    answer: [
      'Segregation of duties means splitting custody responsibilities across different people so no single insider can move customer funds or alter security rules alone.',
      'NIST SP 800-53 explains that separation of duties reduces privilege abuse and malevolent activity without collusion by dividing business, access-control, and audit functions across distinct roles.',
      'Fireblocks states that crypto custody operators separate administrators making workspace configuration changes from day-to-day users, splitting who initiates, approves, and signs off on transactions.',
    ],
  },
]
