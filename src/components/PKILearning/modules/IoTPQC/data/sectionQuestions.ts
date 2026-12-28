// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'constrained-protocols',
    id: 'happens-ota-update-over-lossy-udp-fragmented',
    question:
      'What happens to an OTA update over lossy UDP if a fragmented post-quantum DTLS handshake drops packets?',
    answer: [
      'On lossy UDP, dropping one fragment stalls reassembly of that DTLS 1.3 handshake message and triggers retries with growing delays until the handshake times out.',
      'RFC 9147 specifies an initial 1,000-millisecond retransmission timer that doubles after each retry up to at least 60 seconds, so persistent loss delays or aborts the connection.',
      'DTLS 1.3 adds explicit ACK messages, which list received handshake records so the sender can selectively retransmit only the missing fragments instead of the entire flight.',
      'To shrink handshake flights over lossy links, IETF standards offer Raw Public Keys (RFC 7250) to omit full certificates or EDHOC (RFC 9528) for compact key exchange.',
    ],
  },
  {
    section: 'constrained-protocols',
    id: 'not-use-pre-shared-aes-256-keys',
    question: 'Why not use pre-shared AES-256 keys instead of ML-KEM on ultra-constrained sensors?',
    answer: [
      'Static pre-shared keys save memory, CPU, and radio bytes on ultra-constrained sensors, but they give up forward secrecy and require per-device secret provisioning.',
      'RFC 7925 notes that PSK-only cipher suites offer a tiny memory footprint and the lowest wire overhead, yet lack Perfect Forward Secrecy because they skip ephemeral key exchange.',
      'Without forward secrecy, an attacker who physically extracts a long-term key from a field sensor can decrypt all past recorded traffic from that device.',
      'RFC 7925 adds that pre-shared keys require provisioning a paired identity and shared secret for each server, making static PSKs best suited to tightly managed single-server fleets.',
    ],
  },
  {
    section: 'firmware-signing',
    id: 'could-quantum-attacker-push-fake-updates-hijack',
    question: 'Could a quantum attacker push fake updates to hijack cars or factory controllers?',
    answer: [
      'Breaking a classical signing key would let an attacker forge valid firmware, but reaching cars or factory controllers still requires access to the update path.',
      'IETF RFC 9124 notes that obtaining a trusted update key lets a third party issue firmware updates, while traffic interception or physical access delivers tampered code.',
      'CISA warns that attackers may exploit public-key Secure Boot protections on operational technology (industrial equipment) to install highly persistent malware.',
      'To limit exposure on deployed controllers, CISA advises strong network segmentation, crypto-agility (updating algorithms cleanly), and factoring quantum risks into upgrade schedules.',
    ],
  },
  {
    section: 'firmware-signing',
    id: 'realistic-options-deployed-sensors-ecc-only-secure',
    question:
      'What are the realistic options for deployed sensors with ECC-only secure boot in ROM?',
    answer: [
      'Read-only memory (ROM) burned at manufacture cannot be patched, so realistic options focus on update isolation, symmetric checks, service lifetime assessment, and planned replacement.',
      'IETF RFC 9019 notes that constrained devices can authenticate firmware updates using symmetric credentials, such as message authentication codes (shared-secret integrity tags), instead of public keys.',
      "IETF RFC 9019 also notes that product makers should weigh a device's service lifetime against the timeline for quantum key extraction.",
      'For operational technology, CISA recommends strong network segmentation to limit exposure, and factoring quantum risks into platform update schedules and upgrade lifecycles.',
    ],
  },
  {
    section: 'firmware-signing',
    id: 'wolfboot-verify-lms-ml-dsa-signatures-existing',
    question: 'Can wolfBoot verify LMS or ML-DSA signatures on existing STM32 or NXP MCX chips?',
    answer: [
      'Yes, wolfSSL states that wolfBoot already verifies LMS and ML-DSA post-quantum signatures in software on existing STM32 and NXP MCX microcontrollers without new silicon.',
      'wolfSSL reports that wolfBoot supports NXP MCX A and MCX W Arm Cortex-M33 chips with post-quantum and hybrid dual-signature firmware verification.',
      'On an STM32C5 Cortex-M33 running at 144 MHz, wolfSSL measured ML-DSA-44 verification at 18.5 milliseconds and LMS/HSS verification at 18.2 milliseconds.',
      'wolfSSL reports that ML-DSA takes roughly 15 kilobytes of flash, LMS takes 7 kilobytes, and shared SHA-3 and SHAKE hash code takes another 7 kilobytes.',
    ],
  },
  {
    section: 'firmware-signing',
    id: 'stateful-hash-based-signatures-like-lms-xmss',
    question:
      'What are stateful hash-based signatures like LMS and XMSS, and why use them for firmware?',
    answer: [
      'LMS and XMSS are post-quantum digital signatures that combine many one-time signature keys under one short public key using a Merkle hash tree.',
      'NIST SP 800-208 explains that a Merkle tree hashes pairs of one-time public keys upward until one root hash serves as the long-term public key.',
      'They are called stateful because the signer needs to track used keys so no one-time key ever signs two different messages, which would allow forgeries.',
      'NIST names firmware updates for constrained devices as a possible fit, because some of these devices will be in use for decades.',
    ],
  },
  {
    section: 'fleet-keys-lpwan',
    id: 'could-someone-record-home-camera-insulin-pump',
    question:
      'Could someone record home camera or insulin pump traffic today and decrypt it later?',
    answer: [
      'Only if an attacker can intercept that link and the device uses classical public-key key exchange rather than pre-shared symmetric keys.',
      'NIST IR 8547 explains that harvest now, decrypt later lets adversaries collect encrypted data today and decrypt it once quantum computers mature.',
      'However, NIST notes that symmetric-key standards like AES (shared-secret encryption) are less vulnerable to quantum attacks, and it does not expect to need to replace them.',
      'The UK National Cyber Security Centre also notes that storing vast recorded traffic for decades is usually only worthwhile for very high-value information.',
    ],
  },
  {
    section: 'hardware-support',
    id: 'silicon-crypto-accelerators-speed-up-number-theoretic',
    question:
      'How do silicon crypto accelerators speed up Number Theoretic Transform math on low-power chips?',
    answer: [
      'Silicon accelerators speed up the Number Theoretic Transform (fast polynomial multiplication used in lattice cryptography) with parallel pipelined butterfly units and dedicated modular arithmetic.',
      'Hardware designers use unified butterfly circuits and Montgomery multipliers to avoid slow software loops, complex memory access patterns, and expensive division steps.',
      'Recent accelerator research eliminates conditional post-multiplication modulo corrections with redundant number representations and folds inverse-transform scaling directly into existing arithmetic hardware.',
      'Other designs exploit fixed lattice ring parameters at design time to compute full transforms per clock cycle within a compact silicon footprint.',
    ],
  },
  {
    section: 'hardware-support',
    id: 'tpm-2-0-chips-secure-elements-ship',
    question:
      'Which TPM 2.0 chips and secure elements ship with post-quantum firmware updates today?',
    answer: [
      'Infineon offers a TPM 2.0 chip with post-quantum-protected firmware updates, STMicroelectronics designs its TPMs to gain post-quantum algorithms by upgrade, and NXP lists EdgeLock updates as future releases.',
      'Infineon states that its OPTIGA TPM SLB 9672 is a ready-to-use TPM offering a post-quantum-protected firmware update mechanism using XMSS hash-based signatures.',
      'STMicroelectronics states that its ST33KTPM family is designed to support post-quantum cryptography, including FIPS 203 and FIPS 204, through fault-tolerant firmware upgrades.',
      'NXP lists its EdgeLock SE051 LMS applet update, EdgeLock Secure Enclave ML-DSA and ML-KEM firmware, and next-generation industrial secure element PQC applets as available in a future release.',
    ],
  },
  {
    section: 'hardware-support',
    id: 'vulnerable-embedded-ml-kem-ml-dsa-chips',
    question:
      'How vulnerable are embedded ML-KEM and ML-DSA chips to power and fault-injection attacks?',
    answer: [
      'Unprotected embedded ML-KEM and ML-DSA implementations can be vulnerable to power analysis, electromagnetic monitoring, and fault-injection attacks, as laboratory studies show.',
      'Researchers evaluating ML-KEM report that its decapsulation verification step is especially vulnerable to side-channel power and electromagnetic analysis on microcontrollers and programmable chips.',
      'In electromagnetic fault-injection tests on Dilithium (now ML-DSA) running on an Arm processor, researchers found that about 10 percent of injected faults became potentially exploitable.',
      'Even higher-order masked designs still leaked information through hardware effects, while a redundant bit-sliced design caught the majority of the potentially exploitable faults.',
    ],
  },
  {
    section: 'hybrid',
    id: 'x25519-plus-ml-kem-hybrid-key-exchange',
    question:
      'How does X25519 plus ML-KEM hybrid key exchange work without breaking older IoT gateways?',
    answer: [
      'In TLS 1.3, hybrid key exchange stays compatible with older gateways by listing both a hybrid group and a classical fallback group during handshake negotiation.',
      'IETF RFC 9954 represents each hybrid combination as a single NamedGroup in the supported_groups extension, negotiated through the existing TLS 1.3 mechanisms.',
      'RFC 9954 notes that offering a classical key share alongside a hybrid share adds little extra data and avoids extra round trips when talking to legacy servers.',
      'RFC 9954 also notes that ML-KEM public keys may make the opening ClientHello message larger than a single network packet.',
    ],
  },
  {
    section: 'hybrid',
    id: 'happens-nist-post-quantum-standard-broken-by',
    question: 'What happens if a NIST post-quantum standard is broken by classical math first?',
    answer: [
      'Hybrid schemes, conservative hash-based signatures, and cryptographic agility (the ability to swap algorithms cleanly) protect systems if a classical attack breaks a lattice-based standard.',
      'IETF RFC 9958 explains that hybrid constructions combine a traditional and a post-quantum algorithm so protection holds as long as at least one remains unbroken.',
      'For signatures, IETF RFC 10073 defines composite ML-DSA certificates to hedge against breaks, while NIST SP 800-208 standardizes hash-based LMS and XMSS for long-lived firmware.',
      'IETF RFC 9958 recommends cryptographic agility because it helps organizations adapt to emerging threats and adopt stronger algorithms.',
    ],
  },
  {
    section: 'hybrid',
    id: 'trade-offs-pure-post-quantum-hybrid-certificates',
    question:
      'What are the trade-offs between pure post-quantum and hybrid certificates for internal IoT PKI?',
    answer: [
      'Hybrid certificates hedge against a flaw in either algorithm, whereas pure post-quantum certificates cut signature overhead and complexity for constrained internal IoT fleets.',
      'The UK National Cyber Security Centre states that post-quantum traditional hybrid schemes cost more because they are less efficient and harder to implement and maintain.',
      'IETF RFC 10073 explains that composite ML-DSA certificates require breaking both algorithms simultaneously, but they do not provide backwards compatibility with legacy software that lacks the new identifiers.',
      'IETF RFC 9958 notes that post-quantum algorithms generally have larger keys and signatures, which particularly affects constrained devices that operate with limited data rates.',
    ],
  },
  {
    section: 'regulations',
    id: 'concrete-questions-iot-vendor-rfp-ask-verify',
    question:
      'What concrete questions should an IoT vendor RFP ask to verify post-quantum readiness?',
    answer: [
      'CISA, NSA, and NIST advise asking vendors for embedded cryptography lists and written migration roadmaps showing testing timelines, product integration dates, update delivery methods, and expected costs.',
      'Buyers can ask whether hardware security features and firmware signature verification are updatable in the field, because NIST notes unupdatable devices need quantum-resistant code signatures before manufacture.',
      'An IETF constrained-device draft advises checking how hardware designers sized working memory (RAM), flash storage, and processing capacity for larger post-quantum keys, signatures, and future parameter changes.',
      "CISA, NSA, and Australia's cyber agency add that structured vendor questions check cryptographic transparency, while NIST notes cryptographic modules need firmware or hardware upgrades to run post-quantum algorithms.",
    ],
  },
  {
    section: 'why-iot',
    id: 'crypto-agile-embedded-firmware-look-like-c',
    question: 'What does crypto-agile embedded firmware look like in C code on a microcontroller?',
    answer: [
      "In microcontroller C code, crypto-agile firmware separates application logic from cryptographic math through a portable programming interface (API) such as Arm's PSA Certified Crypto API.",
      "Arm's interface avoids direct access to raw key bytes by using opaque key identifiers and structured 32-bit algorithm identifiers so generic functions like psa_verify_message handle different signature schemes.",
      "To avoid hardcoded buffer sizes that break when signatures grow, Arm's API provides sizing macros like PSA_SIGNATURE_MAX_SIZE computed from the supported signature algorithms.",
      'NIST advises avoiding algorithm-specific assumptions in system design so buffers, memory, and storage can handle diverse cryptographic data sizes as algorithms change.',
    ],
  },
  {
    section: 'why-iot',
    id: 'post-quantum-cryptography-mean-everyday-gadgets-like',
    question:
      'What does post-quantum cryptography mean for everyday gadgets like smart thermostats and wearable trackers?',
    answer: [
      'For everyday gadgets like smart thermostats and wearable trackers, post-quantum cryptography replaces vulnerable public-key math that secures cloud connections and over-the-air firmware updates.',
      'NIST explains that network security protocols like Transport Layer Security (TLS) establish session keys for encrypted traffic, which face harvest-now-decrypt-later collection today.',
      'An IETF constrained-device draft warns that gadgets relying on traditional digital signatures for firmware updates risk attackers forging malicious updates once quantum computers arrive.',
      'The UK National Cyber Security Centre expects small organisations to get upgrades seamlessly from their service vendors, whereas custom or specialised software needs updates or replacements identified.',
    ],
  },
  {
    section: 'why-iot',
    id: 'inexpensive-smart-lightbulbs-sensors-need-post-quantum',
    question:
      'Why do inexpensive smart lightbulbs or sensors need post-quantum cryptography if they hold no state secrets?',
    answer: [
      'Cheap smart lightbulbs and soil sensors need quantum-resistant security mainly for authentication and integrity rather than keeping routine readings secret for decades.',
      'The UK National Cyber Security Centre notes that in industrial control systems, data integrity is likely critical even when confidentiality is not, since faulty readings can cause failures.',
      'An IETF constrained-device draft warns that if firmware updates rely on traditional digital signatures, future quantum attackers could forge signatures and distribute malicious firmware.',
      'NIST notes that compromised Internet of Things devices have already formed large, resilient botnets like Mirai and can serve as attack vectors against other networks and devices.',
    ],
  },
  {
    section: 'why-iot',
    id: 'hardware-headroom-new-twelve-year-industrial-controller',
    question:
      'What hardware headroom should a new twelve-year industrial controller board specify for post-quantum cryptography?',
    answer: [
      'An IETF constrained-device draft advises sizing working memory (RAM), flash storage, and processing capacity up front for larger post-quantum keys, signatures, and future parameter changes.',
      'That draft notes straightforward ML-DSA-87 implementations need at least 79 KB of RAM during signing, while 2026 microcontroller benchmarks show signing peaks from 50.6 KB to 119.6 KB.',
      'IETF RFC 9958 notes that performance-sensitive systems will need processors with post-quantum hardware acceleration, while security-sensitive systems will need post-quantum Trusted Platform Modules (TPMs) or secure enclaves.',
      'NIST advises making hardware security capabilities updatable where possible, and requiring quantum-resistant code signatures before manufacture if signature verification cannot be updated over a long operational life.',
    ],
  },
  {
    section: 'why-iot',
    id: 'makers-three-year-consumer-wearables-safely-ignore',
    question:
      'Can makers of three-year consumer wearables safely ignore post-quantum cryptography for now?',
    answer: [
      'No, because a short three-year device lifespan does not protect long-lived personal health or location data sent to cloud servers from future quantum decryption.',
      'NIST warns that encrypted data already faces harvest-now-decrypt-later attacks, where adversaries collect encrypted traffic today to decrypt once quantum technology matures.',
      'The UK National Cyber Security Centre says that systems processing sensitive personal data could be among the priority systems for migration.',
      'Although NIST notes that authentication remains secure until quantum computers arrive, NIST advises adopting crypto agility early because cryptographic transitions take time and disrupt operations.',
    ],
  },
]
