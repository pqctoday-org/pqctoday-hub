// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'ciphersuites-at-a-glance',
    id: 'organization-verify-mls-clients-negotiate-post-quantum',
    question:
      'How can an organization verify that MLS clients negotiate post-quantum cipher suites instead of falling back to classical ones?',
    answer: [
      'Organizations verify post-quantum negotiation by checking the active cipher suite identifier in group state and enforcing a group policy that permits only post-quantum suites.',
      'Under RFC 9420, a group creator must check capability advertisements in member KeyPackages, which are signed pre-key bundles, to choose the best mutually supported suite.',
      "When adding members or joining, clients verify that each KeyPackage cipher suite matches the group's GroupContext, the shared record of active group parameters.",
      'RFC 9750 notes that deployments must define a consistent policy on acceptable cipher suites, and each client can inspect active suites after the first group operation.',
    ],
  },
  {
    section: 'mls-overview',
    id: 'malicious-delivery-service-fork-mls-group-into',
    question:
      'Can a malicious Delivery Service fork an MLS group into two separate chats without members noticing?',
    answer: [
      'Yes, a malicious Delivery Service, the server that routes group messages, can partition an MLS group by delivering different key exchange messages to different members.',
      'RFC 9750 notes that MLS per-sender counters do not completely stop partitioning, so a split can be detected only through an out-of-band check outside the chat.',
      "To check for a split, members compare their epoch_authenticator, a per-epoch value derived from the group's shared key schedule that differs if group states diverge.",
      'RFC 9420 also binds each Commit (a state-changing message) to a confirmation_tag, a message authentication code verifying that members processing that Commit reached the same state.',
    ],
  },
  {
    section: 'mls-overview',
    id: 'post-quantum-mls-prevent-law-enforcement-spyware',
    question:
      'Does post-quantum MLS prevent law enforcement or spyware on a phone from reading messages?',
    answer: [
      'No, post-quantum MLS protects messages in transit from network eavesdroppers and servers, but it cannot stop spyware or anyone with device access from reading plaintext.',
      'RFC 9420 explains that end-to-end encryption keeps messages accessible only to communicating endpoints, not to delivery servers.',
      'RFC 9750 notes that apps often store unencrypted messages locally, so an attacker who compromises a device does not need to break encryption to read them.',
      'RFC 9750 also notes that MLS does not hide delivery metadata, allowing service and push notification providers to see which devices receive the same message.',
    ],
  },
  {
    section: 'mls-overview',
    id: 'forward-secrecy-group-messaging-matter-incident-response',
    question:
      'Why does forward secrecy in group messaging matter for incident response if a laptop is stolen?',
    answer: [
      'Forward secrecy limits breach damage because extracting current keys from a stolen laptop does not let an attacker decrypt previously recorded encrypted group traffic.',
      'RFC 9750 states that forward secrecy protects messages older than the oldest key still on the compromised client, provided the client deleted used keys promptly.',
      'Under RFC 9420, MLS achieves this by deleting old ratchet tree private keys across epochs (group state versions) and deleting each message key after use.',
      'However, RFC 9750 warns that apps often keep unencrypted chat history on disk, so incident teams still need device encryption at rest to protect stored plaintext.',
    ],
  },
  {
    section: 'mls-overview',
    id: 'happens-offline-mls-clients-ratchet-tree-gets',
    question:
      "What happens when an offline MLS client's ratchet tree gets out of sync, and do they lose group access?",
    answer: [
      'An offline client does not permanently lose group access, because MLS works asynchronously and lets out-of-sync clients rejoin as a fresh member.',
      'When a client comes back online with intact state, it can process missed Commits (state updates) in epoch order, since no MLS operation requires simultaneous online presence.',
      "If the client's local state is lost or corrupted, RFC 9750 explains it can rejoin as a new member and remove its old leaf.",
      'Clients can rejoin either by being re-added with a Welcome message or through an external Commit using published GroupInfo, though missed messages during state loss remain unreadable.',
    ],
  },
  {
    section: 'mls-overview',
    id: 'flooding-user-fake-keypackages-stale-mls-commits',
    question:
      'Can flooding a user with fake KeyPackages or stale MLS Commits lock them out of their groups?',
    answer: [
      "Fake KeyPackages (signed pre-key bundles) and stale Commits (outdated state updates) cannot cryptographically corrupt a client's group state, though heavy flooding can cause denial of service.",
      "Under RFC 9420, clients validate every KeyPackage signature against the sender's credential and reject any Commit whose epoch does not match the current GroupContext.",
      "Clients also check each Commit's signature and, for unencrypted PublicMessage Commits, its membership_tag, a keyed authentication code proving the sender belongs to the group.",
      'Because RFC 9420 states MLS has no built-in denial-of-service protection, Delivery Services can mitigate message floods using rate limits and user tickets or cookies.',
    ],
  },
  {
    section: 'mls-overview',
    id: 'mls-keep-single-epoch-order-two-members',
    question:
      'How does MLS keep a single epoch order when two members add or remove people at the same time?',
    answer: [
      'MLS relies on the Delivery Service, the server distributing group messages, or a deterministic tie-breaking rule so all members accept one Commit per epoch.',
      'In a strongly consistent deployment, RFC 9750 explains that the Delivery Service orders incoming Commits linearly and breaks ties, optionally rejecting redundant Commits for the same epoch.',
      "Under RFC 9420, generating a Commit must not alter the sender's local state yet, so senders wait for the canonical Commit before applying changes.",
      "If another member's Commit wins that epoch, clients apply the winning Commit first and ignore the losing one, then retry unapplied changes in the next epoch.",
    ],
  },
  {
    section: 'mls-overview',
    id: 'treekem-mls-called-continuous-group-key-agreement',
    question:
      'What is TreeKEM in MLS, and why is it called a continuous group key agreement protocol?',
    answer: [
      'TreeKEM is the tree-based key encapsulation protocol at the core of MLS that lets large groups derive and update shared keys with logarithmic communication cost.',
      'Researchers call it a continuous group key agreement (CGKA) protocol because it produces an ongoing stream of fresh group keys rather than one static key.',
      'In their CGKA study, Alwen and colleagues explain that such protocols must handle constantly changing membership without requiring members to be online together.',
      'Because group chats are long-lived, CGKA protocols must provide both forward secrecy (protecting past messages) and post-compromise security (healing after a key leak).',
    ],
  },
  {
    section: 'mls-overview',
    id: 'mls-recover-blank-nodes-from-inactive-members',
    question:
      'How does MLS recover when blank nodes from inactive members make ratchet tree updates slow?',
    answer: [
      "MLS repopulates blank internal nodes whenever active members send a Commit carrying an UpdatePath, a set of fresh public keys along the sender's path to the root.",
      'Under RFC 9420, a blank intermediate node forces senders to encrypt path secrets to every node in its resolution, the combined list of nearest non-blank descendants below it.',
      'When a member commits with an UpdatePath, merging that path replaces blank parent nodes on their filtered direct path with fresh keys and clears unmerged leaves.',
      'RFC 9750 recommends requiring key updates from clients that send no messages and evicting idle clients, which limits what a compromised idle client can decrypt.',
    ],
  },
  {
    section: 'pq-mls',
    id: 'add-post-quantum-key-exchange-group-chat',
    question:
      'Why add post-quantum key exchange to group chat now if AES-256 resists quantum attacks and quantum computers do not exist yet?',
    answer: [
      'Group chats need post-quantum key exchange now because attackers can record encrypted messages today and decrypt them later once a capable quantum computer exists.',
      'RFC 9958 confirms that symmetric ciphers like AES remain secure against quantum attacks, yet symmetric message keys are derived from public-key exchanges.',
      "In classical Diffie-Hellman exchanges, Shor's algorithm on a future quantum computer could solve the discrete logarithm problem and recover the shared secret used to derive AES keys.",
      'The IETF MLS post-quantum draft notes that preventing these harvest now, decrypt later attacks requires replacing classical key-encapsulation mechanisms (KEMs) with post-quantum algorithms before quantum computers arrive.',
    ],
  },
  {
    section: 'pq-mls',
    id: 'choose-hybrid-ml-kem-x25519-cipher-suite',
    question:
      'Why choose a hybrid ML-KEM and X25519 cipher suite in MLS instead of pure ML-KEM and ML-DSA?',
    answer: [
      'A hybrid ML-KEM plus X25519 suite with traditional signatures hedges against a break in newer lattice math while avoiding the large size overhead of ML-DSA post-quantum signatures.',
      'The IETF MLS post-quantum draft notes that ML-KEM is relatively new, so pairing it with classical X25519 protects against an unexpected mathematical break in ML-KEM.',
      'Keeping traditional signatures still defends against passive harvest now, decrypt later eavesdropping without paying the bandwidth cost of post-quantum signatures.',
      'In a 1000-client group, the draft reports that hybrid ML-KEM-768 with Ed25519 adds over 1 MB to the ratchet tree, whereas adding ML-DSA-65 adds over 6 MB.',
    ],
  },
  {
    section: 'pq-mls',
    id: 'post-quantum-protection-needed-ongoing-messages-not',
    question:
      'Why is post-quantum protection needed on ongoing messages and not only on the first message?',
    answer: [
      'Post-quantum protection on the first message alone cannot heal a conversation after a mid-chat key compromise if later key updates use only classical cryptography.',
      'Apple says that limiting post-quantum cryptography to initial setup protects a conversation against quantum attackers only if key material is never compromised.',
      'Signal explains that after a device breach, a quantum attacker could break classical elliptic curve rekeys from recorded traffic and decrypt every future message.',
      'Ongoing post-quantum rekeying, where fresh quantum-resistant secrets are mixed into the session repeatedly, restores post-compromise security so a single breach only exposes a bounded window.',
    ],
  },
  {
    section: 'pq-mls',
    id: 'imessage-pq3-signal-post-quantum-sessions-sometimes',
    question:
      'Why do iMessage PQ3 or Signal post-quantum sessions sometimes downgrade, and can a network attacker force one?',
    answer: [
      'Sessions can downgrade silently when communicating with an older client version that lacks post-quantum support, while cryptographic authentication stops network attackers from forcing downgrades between upgraded devices.',
      'Signal explains that its Sparse Post Quantum Ratchet (SPQR) allows a downgrade only during the first exchange if the other device replies without SPQR data.',
      'Signal says a message authentication code (MAC) covers the SPQR data so a network attacker cannot strip it without detection, and SPQR locks in after that exchange.',
      "Apple says iMessage PQ3 guards against downgrade attacks by signing each device's authentication key and supported protocol version with the user's Contact Key Verification account key.",
    ],
  },
  {
    section: 'pq-mls',
    id: 'post-quantum-key-exchange-mean-plain-english',
    question:
      'What does post-quantum key exchange mean in plain English when a chat app says messages are quantum-safe?',
    answer: [
      'Post-quantum key exchange means two devices agree on a shared secret encryption key over a public network using math designed to resist future quantum computers.',
      'NIST standardizes ML-KEM, a key-encapsulation mechanism (a method for wrapping and sharing a secret key) built on the hard lattice-based Module Learning with Errors problem.',
      'RFC 9958 notes that post-quantum cryptography runs as normal software on everyday computers and replaces traditional public-key math like RSA and elliptic curves.',
      'Apple says iMessage PQ3 uses a hybrid design combining elliptic curve cryptography with post-quantum encryption during setup and rekeying.',
    ],
  },
  {
    section: 'pq-mls',
    id: 'hybrid-post-quantum-ciphersuites-like-x25519-plus',
    question:
      'How do hybrid post-quantum ciphersuites like X25519 plus ML-KEM fit inside the MLS TreeKEM ratchet tree?',
    answer: [
      'A hybrid post-quantum cipher suite swaps the classical key encapsulation mechanism inside Hybrid Public Key Encryption (HPKE) for a hybrid algorithm such as ML-KEM-768 plus X25519.',
      "During a Commit, RFC 9420 derives a sequence of path secrets up the sender's direct path and calls KEM.DeriveKeyPair to generate each node's HPKE key pair.",
      'Each UpdatePathNode then uses HPKE encryption to wrap those path secrets for the resolution nodes of the copath subtrees.',
      'Because MLS calls separate Extract and Expand functions across the ratchet tree and key schedule, the IETF draft pairs hybrid KEMs with two-stage HKDF.',
    ],
  },
  {
    section: 'pq-mls',
    id: 'rfp-questions-test-whether-vendors-quantum-safe',
    question: "What RFP questions test whether a vendor's quantum-safe group chat claim is real?",
    answer: [
      "CISA, NSA, and Australia's cyber agency advise using vendor-neutral questions to verify cryptographic transparency, risk understanding, and a timely post-quantum transition plan.",
      'Buyers can check which IETF MLS cipher suites the product implements, and whether it uses post-quantum signatures like ML-DSA or only classical signatures.',
      "Apple's PQ3 analysis highlights asking whether post-quantum cryptography protects only initial key establishment or also ongoing rekeying for self-healing after a key compromise.",
      'Apple also highlights checking whether the protocol has independent formal verification and a third-party source code security assessment.',
    ],
  },
  {
    section: 'pq-mls',
    id: 'imessage-pq3-protect-icloud-message-backups-from',
    question:
      'Does iMessage PQ3 protect iCloud message backups from quantum computers, or only messages in transit?',
    answer: [
      'Apple documents PQ3 as an iMessage protocol that secures messages exchanged between devices, whereas iCloud message backups are governed by separate iCloud data protection settings.',
      'Apple states that under standard data protection, iCloud Backup keys are stored in Apple data centers and include a copy of the Messages in iCloud encryption key.',
      'Apple states that turning on optional Advanced Data Protection makes iCloud Backup and the Messages in iCloud key end-to-end encrypted, accessible only on trusted devices.',
    ],
  },
  {
    section: 'pq-mls',
    id: 'real-security-difference-signal-pqxdh-apple-pq3',
    question:
      'What is the real security difference between Signal PQXDH, Apple PQ3, and Signal SPQR?',
    answer: [
      'Signal PQXDH adds post-quantum protection only during initial session setup, whereas Apple PQ3 and Signal SPQR also add ongoing post-quantum rekeying.',
      'Apple classifies Signal PQXDH as Level 2 because it limits post-quantum cryptography to initial key establishment, leaving ongoing sessions unable to heal against quantum attackers after key theft.',
      'Apple classifies iMessage PQ3 as Level 3 because it adds periodic post-quantum rekeying to restore security after a compromise.',
      'Signal states that SPQR adds a regularly advancing post-quantum ratchet mixed with the Double Ratchet to provide quantum-safe forward secrecy and post-compromise security.',
    ],
  },
  {
    section: 'pq-mls',
    id: 'offers-stronger-metadata-privacy-cryptographic-deniability-a',
    question:
      'Which offers stronger metadata privacy and cryptographic deniability: Apple iMessage PQ3 or Signal PQXDH and SPQR?',
    answer: [
      'Signal offers stronger documented metadata privacy and offline cryptographic deniability than Apple iMessage PQ3.',
      'Signal states that Sealed Sender moves it closer to hiding who is messaging whom, and its Private Group System keeps group memberships, titles, and attributes off its servers.',
      'Apple states that iMessage metadata such as timestamps and push notification routing information is not encrypted.',
      'Signal designs PQXDH for offline deniability without publishable cryptographic proof of messages, whereas Apple states iMessage PQ3 signs every message with a device ECDSA key.',
    ],
  },
  {
    section: 'pq-mls',
    id: 'apple-imessage-pq3-rekey-ongoing-conversations-compared',
    question:
      "How does Apple iMessage PQ3 rekey ongoing conversations compared to Signal's Sparse Post-Quantum Ratchet?",
    answer: [
      "Apple iMessage PQ3 runs full post-quantum key exchanges periodically, while Signal's Sparse Post-Quantum Ratchet streams erasure-coded chunks of post-quantum keys across ongoing messages.",
      'Apple states that PQ3 runs an adaptive Kyber-768 ratchet roughly every 50 messages and at least once every 7 days, adding over 2 kilobytes when triggered.',
      'Signal states that SPQR splits ML-KEM-768 encapsulation keys and ciphertexts into small erasure-coded chunks so recipients can reconstruct them from any sufficient set of arriving chunks.',
      'Signal also uses an ML-KEM Braid technique to send most of the encapsulation key and ciphertext in parallel while mixing the result with the Double Ratchet.',
    ],
  },
  {
    section: 'pq-roadmap',
    id: 'users-need-turn-anything-imessage-signal-post',
    question:
      'Do users need to turn anything on in iMessage or Signal for post-quantum encryption?',
    answer: [
      'No user setting is required in either iMessage or Signal, because both services enable post-quantum encryption automatically on updated software.',
      'Apple states that iMessage conversations between devices supporting PQ3 automatically ramp up to the post-quantum encryption protocol.',
      'Signal states that PQXDH activates automatically for chats when both sides run updated Signal software, and SPQR rolls out without users needing to take any action.',
    ],
  },
  {
    section: 'pq-roadmap',
    id: 'ios-macos-versions-everyone-imessage-group-need',
    question:
      'Which iOS and macOS versions does everyone in an iMessage group need for PQ3 to stay active?',
    answer: [
      'Apple states that PQ3 support begins with iOS 17.4, iPadOS 17.4, macOS 14.4, and watchOS 10.4.',
      'Apple states that iMessage upgrades conversations automatically between devices that support PQ3, so every participating device needs a supported operating system version.',
      'Apple explains that iMessage encrypts each message through pairwise sessions between the sending device and every receiving device in the conversation.',
    ],
  },
  {
    section: 'pq-roadmap',
    id: 'safest-setup-group-chat-mixing-iphone-android',
    question:
      'What is the safest setup for a group chat mixing iPhone and Android users right now?',
    answer: [
      'CISA recommends using a free end-to-end encrypted messaging app compatible with both iPhone and Android, such as Signal, for cross-platform group chats.',
      'CISA warns that standard SMS messages are not encrypted and can be read by an attacker with access to a telecom provider network.',
      'CISA advises using Rich Communication Services (RCS) only when end-to-end encryption is enabled.',
    ],
  },
  {
    section: 'pq-roadmap',
    id: 'fips-140-3-compliance-break-organization-enables',
    question:
      'Will FIPS 140-3 compliance break if an organization enables hybrid X25519 plus ML-KEM in MLS before libraries finish validation?',
    answer: [
      'Yes, enabling unvalidated cryptographic library code breaks FIPS 140-3 compliance wherever validated cryptography is required.',
      'NIST states that non-validated cryptography is viewed as providing no protection to data, treating it as unprotected plaintext, so required cryptography must be validated.',
      'NIST FIPS 140-3 Implementation Guidance D.S Scenario 2 allows hybrid X25519 plus ML-KEM in approved mode only inside a validated module using an approved key combiner.',
      'That guidance also requires the module to enforce a pre-defined hybrid set and block X25519 from being offered as an independent approved service.',
    ],
  },
  {
    section: 'pq-roadmap',
    id: 'rcs-universal-profile-3-0-give-iphone',
    question:
      'Does RCS Universal Profile 3.0 give iPhone and Android users end-to-end encrypted MLS group chats?',
    answer: [
      'RCS Universal Profile 3.0 specifies MLS-based end-to-end encryption across providers, but live iPhone and Android chats still depend on software and carrier rollout.',
      'The GSMA published RCS Universal Profile 3.0 in March 2025 to define MLS encryption for interoperable messaging, including group messaging between iOS and Android.',
      "Apple states that end-to-end encrypted RCS messaging began in beta with iOS 26.5, rolls out over time, and works only when every participant's carrier supports encryption.",
      'Apple also notes that if the encrypted lock indicator does not appear, RCS messages are not protected from a third party reading them in transit.',
    ],
  },
  {
    section: 'group-messaging-at-scale',
    id: 'traditional-signal-style-group-chats-break-down',
    question: 'Why do traditional Signal-style group chats break down at thousands of members?',
    answer: [
      'Traditional sender-key group chats break down at thousands of members because rotating keys to recover security scales linearly per sender and quadratically across the whole group.',
      'RFC 9420 explains that distributing symmetric sender keys over one-to-one channels improves message efficiency compared with pairwise encryption, while a hash ratchet provides forward secrecy.',
      'However, RFC 9420 states that restoring post-compromise security (regaining secrecy after a key leak) with sender keys requires key update messages scaling as the square of group size.',
      'Even generating and distributing a new sender key for one member takes computation and communication that grow linearly with group size, whereas MLS tree structures scale logarithmically.',
    ],
  },
  {
    section: 'provider-architecture',
    id: 'mls-delivery-service-authentication-service-either-read',
    question:
      'What do the MLS Delivery Service and Authentication Service do, and can either read messages?',
    answer: [
      'In MLS, the Delivery Service stores KeyPackages and routes messages, the Authentication Service binds identities to signing keys, and neither server can read messages under normal operation.',
      'RFC 9750 states that the Delivery Service serves as a directory for initial keying material so clients can message offline users, and delivers MLS messages among clients.',
      'RFC 9750 states that the Authentication Service issues credentials linking user identities to signature key pairs and lets clients verify those credentials.',
      'Even a compromised Delivery Service cannot recover the group key or read messages, whereas a compromised Authentication Service could issue fake credentials to impersonate members.',
    ],
  },
  {
    section: 'what-is-mls',
    id: 'messaging-layer-security-differ-from-tls-regular',
    question:
      'What is Messaging Layer Security, and how does it differ from TLS or regular end-to-end encryption?',
    answer: [
      'Messaging Layer Security (MLS) is an IETF protocol for asynchronous group key establishment that protects messages end to end even against a malicious messaging operator.',
      'Unlike Transport Layer Security (TLS, RFC 8446), which secures a live channel between two peers over a reliable stream, MLS works asynchronously across multi-party groups.',
      'Compared with regular end-to-end encryption using two-party Double Ratchet channels or sender keys, MLS uses tree structures to update shared keys at logarithmic cost as groups grow.',
    ],
  },
  {
    section: 'what-is-mls',
    id: 'mls-chat-app-organizations-buy-open-protocol',
    question: 'Is MLS a chat app organizations can buy, or an open protocol teams build around?',
    answer: [
      'MLS is an open IETF protocol standard rather than a standalone chat app, so organizations either buy an MLS-based product or build around an MLS library.',
      'RFC 9750 states that MLS is not intended as a full instant messaging protocol and is meant to be embedded inside concrete messaging protocols.',
      'Building around MLS requires pairing the cryptographic protocol with an Authentication Service for identities and a Delivery Service for routing messages.',
      'Organizations that prefer a ready-made product can choose a commercial platform that implements MLS, such as Wire.',
    ],
  },
  {
    section: 'what-is-mls',
    id: 'adopting-mls-automatically-let-users-message-people',
    question:
      'Does adopting MLS automatically let users message people on WhatsApp, Signal, and iMessage?',
    answer: [
      'No, adopting MLS does not automatically let users message people on WhatsApp, Signal, or iMessage.',
      'RFC 9750 explains that MLS interoperates only at the cryptographic level and leaves message delivery, content formats, and identity authentication to higher layers.',
      'To bridge different services, the IETF More Instant Messaging Interoperability (MIMI) working group is separately standardizing federated transport, identity, discovery, and content formats around MLS.',
      'Meanwhile, Meta states WhatsApp uses the Signal Protocol and requires agreements for European third-party interoperability, Signal uses its own protocol, and Apple iMessage uses PQ3.',
    ],
  },
  {
    section: 'mls-overview',
    id: 'mls-add-new-phone-linked-desktop-device',
    question:
      'How does MLS add a new phone or linked desktop device to an existing post-quantum group chat?',
    answer: [
      'MLS treats each new phone or desktop as a separate client with its own keys and grants access only to messages sent after it joins.',
      "RFC 9750 explains that a user's devices each upload KeyPackages (signed bundles of identity credentials, encryption keys, and supported cipher suites) to the Delivery Service.",
      "An existing member fetches a KeyPackage matching the group's cipher suite, adds the device to the group, and sends a Welcome message initializing its state.",
      'RFC 9750 states that this new client will not gain access to past history, even when its owner already has another device in the group.',
    ],
  },
  {
    section: 'what-is-mls',
    id: 'apples-pq3-signals-pqxdh-spqr-same-thing',
    question: "Are Apple's PQ3 and Signal's PQXDH and SPQR the same thing as MLS?",
    answer: [
      "No, Apple's PQ3 and Signal's PQXDH and SPQR are custom post-quantum protocols for two-party messaging, whereas MLS is an open IETF standard for group key agreement.",
      'Apple states that iMessage PQ3 combines Elliptic Curve cryptography with post-quantum encryption for initial key setup and periodic rekeying between devices.',
      'Signal states that PQXDH establishes a post-quantum shared secret between two parties, and SPQR adds a sparse post-quantum ratchet to its Double Ratchet.',
      'By contrast, RFC 9420 defines MLS as a tree-based protocol for asynchronous group key establishment that scales logarithmically with group size.',
    ],
  },
  {
    section: 'pq-roadmap',
    id: 'carriers-tech-companies-choosing-mls-rcs-instead',
    question:
      "Why are carriers and tech companies choosing MLS for RCS instead of Google's Signal-based encryption?",
    answer: [
      'Carriers and tech companies chose MLS for Rich Communication Services (RCS) because it is an open standard built for interoperable encryption across different apps and providers.',
      'Google notes that its earlier end-to-end encrypted RCS required all participants to use the Google Messages app.',
      'The GSMA states that applying MLS will make RCS the first large-scale messaging service to support interoperable end-to-end encryption across different providers.',
      'RFC 9420 also enables group key updates that scale logarithmically with group size, avoiding the higher rekeying overhead of sender-key designs.',
    ],
  },
]
