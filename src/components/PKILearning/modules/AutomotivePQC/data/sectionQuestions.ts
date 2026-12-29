// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'autonomous-data',
    id: 'could-someone-record-car-telematics-ota-traffic',
    question:
      'Could someone record car telematics or OTA traffic today and decrypt it later with a quantum computer?',
    answer: [
      'Yes, an adversary could record encrypted car telematics or encrypted over-the-air (OTA) update traffic today and decrypt it once quantum computers mature.',
      'NIST IR 8547 explains that harvest now, decrypt later attacks let adversaries collect encrypted data today to decrypt it later with future quantum computers.',
      'By contrast, unencrypted firmware updates that are only digitally signed have no secret payload to decrypt, because digital signatures protect integrity and source authentication.',
      'IETF RFC 9124 notes that payload encryption is a separate step used to keep firmware images confidential and prevent reverse engineering.',
    ],
  },
  {
    section: 'autonomous-data',
    id: 'could-quantum-computer-remotely-hijack-cars-steering',
    question:
      "Could a quantum computer remotely hijack a car's steering or unlock its doors tomorrow?",
    answer: [
      'No, a quantum computer cannot remotely hijack car steering or unlock doors tomorrow because no cryptographically relevant quantum computer exists today.',
      'The UK National Cyber Security Centre states that quantum computers today are small, error-prone, and not a threat to current public-key cryptography.',
      'NIST IR 8547 notes that the immediate risk today is harvest now, decrypt later, where adversaries collect encrypted data to decrypt in the future.',
      'Forging digital signatures or tampering with authenticated commands requires a future large-scale quantum computer, which the UK agency says still faces major engineering challenges.',
    ],
  },
  {
    section: 'hsm-lifecycle',
    id: 'goes-wrong-hybrid-bootloader-checks-ecdsa-ml',
    question:
      'What goes wrong if a hybrid bootloader checks ECDSA OR ML-DSA instead of requiring both signatures?',
    answer: [
      'Checking ECDSA or ML-DSA instead of requiring both breaks the hybrid security goal because an attacker only needs to forge one algorithm.',
      'IETF RFC 10073 explains that cautious implementers combine algorithms so an adversary must break all of them simultaneously to compromise protected data.',
      'For composite ML-DSA verification, RFC 10073 requires compliant applications to accept a signature if and only if every component signature validates successfully.',
      'IETF RFC 9955 also warns that separable dual signatures create risks of downgrade and stripping attacks if verifiers do not enforce all components.',
    ],
  },
  {
    section: 'lifecycle-agility',
    id: 'cant-cars-ship-classical-ecc-chips-today',
    question: "Why can't cars ship classical ECC chips today and add PQC by OTA in 2032?",
    answer: [
      'Classical elliptic curve cryptography (ECC) chips often cannot switch to post-quantum cryptography (PQC) through a later over-the-air update because hardware functions, memory, and boot code are fixed.',
      'NIST explains that cryptographic functions built into an integrated circuit chip cannot change after manufacture, so changing algorithms requires replacing the chip.',
      'An IETF constrained-device draft adds that limited RAM, flash storage, and processing hinder larger PQC keys, while RFC 9019 notes unchangeable bootloaders in read-only memory.',
      'Waiting until 2032 also leaves long-lived vehicle secrets exposed to harvest now, decrypt later attacks, where adversaries record encrypted traffic today to decrypt with future quantum computers.',
    ],
  },
  {
    section: 'lifecycle-agility',
    id: 'hybrid-post-quantum-signature-use-two-algorithms',
    question: 'What is a hybrid post-quantum signature, and why use two algorithms at once?',
    answer: [
      'A hybrid post-quantum signature combines a classical digital signature algorithm with a post-quantum signature algorithm on the same message or certificate.',
      'NIST explains that dual or composite signatures require every component signature to verify, so an attacker has to break both algorithms to forge data.',
      'IETF RFC 10073 notes that pairing a traditional algorithm with ML-DSA, a lattice-based post-quantum signature standard, hedges against unexpected flaws or bugs in newer implementations.',
      'RFC 10073 adds that hybrid signatures also help meet regional regulatory guidelines and ease product recertification by adding post-quantum protection without replacing an already compliant classical scheme.',
    ],
  },
  {
    section: 'lifecycle-agility',
    id: 'pure-pqc-better-hybrid-ecc-plus-pqc',
    question:
      'Is pure PQC better than hybrid ECC plus PQC, or do European regulators still prefer hybrid?',
    answer: [
      'Neither pure post-quantum cryptography nor hybrid elliptic curve plus post-quantum cryptography is universally better, because each trades added engineering complexity against hedging protection.',
      "The European Union NIS Cooperation Group recommends standardized hybrid solutions wherever feasible and suitable, aligning with Germany's BSI and France's ANSSI.",
      'By contrast, the UK National Cyber Security Centre recommends pure post-quantum schemes in general, noting that hybrids add complexity, maintenance cost, and a second migration later.',
      'NIST similarly treats hybrid solutions as temporary transition measures that can increase security risks and costs before moving to exclusive post-quantum algorithms.',
    ],
  },
  {
    section: 'supply-chain',
    id: 'pqc-algorithms-interfaces-autosar-r24-11-r25',
    question:
      'What PQC algorithms and interfaces do AUTOSAR R24-11 and R25-11 support across CSM, CryIf, and KeyM?',
    answer: [
      'Neither AUTOSAR R24-11 nor R25-11 adds post-quantum algorithms or post-quantum interfaces to the Classic Platform Crypto Service Manager (CSM), Crypto Interface (CryIf), or Key Manager (KeyM).',
      'In R24-11 and R25-11, CSM added AES key wrapping, KeyM updated security events, and the algorithm family list remains limited to classical schemes plus custom vendor identifiers.',
      'By contrast, AUTOSAR Adaptive Platform R25-11 reworked its Cryptography specification and added standardized key and algorithm naming for ML-DSA, ML-KEM, and SLH-DSA.',
    ],
  },
  {
    section: 'supply-chain',
    id: 'cryptographic-bill-materials-vehicle-platform-goes-into',
    question:
      'What is a cryptographic bill of materials for a vehicle platform, and what goes into it?',
    answer: [
      "A cryptographic bill of materials (CBOM) is a structured inventory of every cryptographic asset and dependency across a vehicle platform's electronic control units and software.",
      'OWASP CycloneDX states that a CBOM records algorithms, keys, digital certificates, and their relationships to software components so teams can spot weak, deprecated, or expired cryptography.',
      'CISA, NSA, and NIST advise extending that inventory to supply chain vendors and recording where quantum-vulnerable cryptography protects sensitive data or software and firmware updates.',
    ],
  },
  {
    section: 'system-life-cycles',
    id: 'immutable-boot-rom-roots-trust-force-pqc',
    question:
      'Why do immutable boot ROM roots of trust force PQC selection before silicon tape-out?',
    answer: [
      'Immutable boot read-only memory (ROM) roots of trust force early post-quantum algorithm selection because code and hardware functions fixed in silicon cannot be patched after manufacture.',
      'NIST SP 800-193 notes that storing code in field non-upgradable memory like ROM provides strong protection at the trade-off of being unable to update it later.',
      'NIST CSWP 39 adds that functions built into an integrated circuit chip cannot change after manufacture, so algorithm changes require replacing the physical chip.',
      'Because hardware research, design, and fabrication have extensive lead times, NIST IR 8547 and IETF RFC 9019 advise building post-quantum signature support into unchangeable bootloaders early.',
    ],
  },
  {
    section: 'system-life-cycles',
    id: 'dual-signed-ota-update-pipeline-roll-out',
    question:
      'How can a dual-signed OTA update pipeline roll out across mixed legacy and new fleets?',
    answer: [
      'A dual-signed over-the-air (OTA) rollout carries both classical and post-quantum signatures, so legacy electronic control units keep verifying while upgraded units verify both.',
      'IETF RFC 9955 explains that backwards-compatible hybrid signatures let legacy systems skip unknown post-quantum components, while updated verifiers processing the same signature gain dual-algorithm protection.',
      'However, RFC 9955 warns that allowing legacy receivers to skip post-quantum signatures weakens hybrid unforgeability and creates downgrade or stripping risks until classical-only verification is retired.',
      'Under UN Regulation No. 156, manufacturers must also ensure vehicles can restore previous software versions or enter a safe state if an over-the-air update fails or is interrupted.',
    ],
  },
  {
    section: 'system-life-cycles',
    id: 'firmware-signing-bigger-urgent-worry-encrypting-diagnostic',
    question: 'Why is firmware signing a bigger urgent worry than encrypting diagnostic logs?',
    answer: [
      'Firmware signing is more urgent than encrypting diagnostic logs because a forged update gives attackers remote code execution, and long-lived trust anchors in hardware are hard to replace.',
      'IETF RFC 9019 states that a firmware update is authorized remote code execution and recommends post-quantum signatures for unchangeable bootloader code in read-only memory.',
      'The UK National Cyber Security Centre adds that signature forgery should be considered before quantum computers arrive when deploying high-value trust-anchor keys with long operational lifetimes.',
      'By contrast, the UK agency notes that storing old encrypted traffic for decades is only likely to be worthwhile for very high-value information.',
    ],
  },
  {
    section: 'system-life-cycles',
    id: 'cnsa-2-0-bsi-nist-dates-fit',
    question: 'How do CNSA 2.0, BSI, and NIST dates fit a 2028 to 2043 vehicle lifecycle?',
    answer: [
      "A vehicle built in 2028 and serviced until 2043 spans all major post-quantum cutoff dates from NIST, Germany's BSI, and NSA's CNSA 2.0.",
      'NIST plans to deprecate quantum-vulnerable public-key cryptography after 2030 and disallow it after 2035, while CNSA 2.0 targets full transition by 2035 for national security systems.',
      "Germany's Federal Office for Information Security (BSI) recommends sole use of classic key agreement only until 2031, or 2030 for very high protection, and classic signatures until 2035.",
      'Because vehicles operate for nearly 15 years, public-key hardware shipped without post-quantum support in 2028 would still be in service after these dates.',
    ],
  },
  {
    section: 'vehicle-crypto-landscape',
    id: 'automotive-post-quantum-cryptography-genuine-safety-necessit',
    question:
      'Is automotive post-quantum cryptography a genuine safety necessity or mostly vendor hype?',
    answer: [
      'Post-quantum cryptography is a genuine long-term necessity for vehicle roots of trust and external links, though not every in-vehicle chip needs immediate replacement.',
      'NIST stresses that hardware modules have long design and fabrication lead times and need upgrades now to protect software and firmware update integrity.',
      'Vehicles remain on roads for 12 to 15 years, overlapping the timeframe when quantum computers could break classical elliptic-curve safety signatures.',
      'However, the UK National Cyber Security Centre notes that symmetric algorithms like AES remain usable with suitable key sizes, so symmetric-only links do not need public-key silicon.',
    ],
  },
  {
    section: 'vehicle-crypto-landscape',
    id: 'post-quantum-cryptography-actually-mean-normal-connected',
    question: 'What does post-quantum cryptography actually mean for a normal connected car?',
    answer: [
      'For a normal connected car, post-quantum cryptography means replacing quantum-vulnerable public-key algorithms like RSA and elliptic-curve cryptography with quantum-resistant algorithms that run on classical hardware.',
      'In vehicles, these public-key systems protect Vehicle-to-Everything (V2X) safety messages, over-the-air software updates, autonomous driving systems, and Electronic Control Unit (ECU) communications.',
      'Public-key cryptography also underpins Transport Layer Security (TLS) connections and digital certificates used to exchange encrypted data and verify software integrity.',
      'By contrast, symmetric encryption like AES, which uses one shared secret key for bulk data, remains usable with suitable key sizes.',
    ],
  },
  {
    section: 'vehicle-crypto-landscape',
    id: 'quantum-safe-car-cloud-encryption-differ-from',
    question:
      'How does quantum-safe car-to-cloud encryption differ from quantum-safe OTA update signing?',
    answer: [
      'Quantum-safe car-to-cloud encryption protects traffic confidentiality against harvest now, decrypt later attacks today, whereas quantum-safe over-the-air (OTA) signing protects software authenticity against future firmware forgery.',
      'NIST prioritizes quantum-resistant key establishment like ML-KEM in Transport Layer Security (TLS) because attackers can record encrypted traffic now and decrypt long-lived secrets later.',
      "Germany's BSI notes that classic digital signatures stay trustworthy until a cryptographically relevant quantum computer exists, after which authenticity and integrity are no longer guaranteed.",
      'Even so, NIST stresses that hardware modules need post-quantum updates early to protect security-critical services such as software and firmware update integrity.',
    ],
  },
  {
    section: 'vehicle-crypto-landscape',
    id: 'moving-secoc-from-aes-128-cmac-aes',
    question:
      'Does moving SecOC from AES-128-CMAC to AES-256-CMAC increase CAN-FD bus load or HSM CPU usage?',
    answer: [
      'Moving Secure Onboard Communication (SecOC) from AES-128-CMAC to AES-256-CMAC does not increase CAN-FD bus load, because SecOC transmits a fixed truncated message authentication code (MAC) on the bus.',
      'For example, AUTOSAR SecOC Profile 1 sends only the 24 most significant bits of the CMAC with an 8-bit freshness counter.',
      'On the processor or Hardware Security Module (HSM), NIST FIPS 197 specifies 10 cipher rounds for AES-128 and 14 rounds for AES-256, increasing per-block computation by 40 percent.',
    ],
  },
  {
    section: 'vehicle-crypto-landscape',
    id: 'symmetric-aes-cmac-fd-secoc-make-internal',
    question:
      'Does symmetric AES-CMAC in CAN-FD SecOC make internal car networks immune to quantum attacks?',
    answer: [
      'No, using symmetric AES-CMAC (a shared-secret message authentication code) on CAN-FD does not make internal vehicle networks completely immune to quantum attacks.',
      'The UK National Cyber Security Centre confirms that symmetric algorithms like AES are not significantly impacted by quantum computers when used with suitable key sizes.',
      "However, NIST notes that public-key algorithms used for key establishment and digital signatures are vulnerable to Shor's algorithm on a cryptanalytically relevant quantum computer.",
      'In connected vehicles, quantum threats still reach over-the-air updates, Vehicle-to-Everything (V2X) links, autonomous driving systems, and Electronic Control Unit (ECU) communications that depend on public-key trust.',
    ],
  },
  {
    section: 'vehicle-crypto-landscape',
    id: 'v2x-papers-favor-fn-dsa-falcon-over',
    question: 'Why do V2X papers favor FN-DSA (Falcon) over ML-DSA, and what is the catch on MCUs?',
    answer: [
      'Many Vehicle-to-Everything (V2X) studies favor FN-DSA (based on Falcon) over ML-DSA because its much smaller public keys and signatures fit 10 Hz radio frame limits.',
      'In a 2026 C-V2X feasibility study, Dilithium-2 (ML-DSA-44) exceeded the 2,481-byte transport-block ceiling under SAE J3161, leaving Falcon-512 as the only physically feasible NIST candidate.',
      'The catch on microcontrollers (MCUs) is that Falcon signing requires floating-point arithmetic and the complex Falcon tree data structure.',
      'NIST and ETSI both warn that floating-point operations make Falcon significantly harder to implement in constant time and protect against side-channel attacks on embedded hardware.',
    ],
  },
  {
    section: 'vehicle-crypto-landscape',
    id: 'board-unit-verify-10-hz-hybrid-v2x',
    question:
      'Can an on-board unit verify 10 Hz hybrid V2X messages from hundreds of cars within 100 ms?',
    answer: [
      'Yes for verification compute with Falcon on commercial hardware, though radio channel airtime limits total nearby vehicles before verification speed becomes the bottleneck.',
      'In NDSS 2024 tests on Cohda devices with Qualcomm ARMv8 chipsets, Falcon verified 2,243 Basic Safety Message (BSM) signatures per second, supporting 224 vehicles at 10 Hz.',
      'That verification throughput exceeds the 100-vehicle real-world minimum of 1,000 verifications per second needed to verify one message per 100 milliseconds from every nearby car.',
      "However, radio frame duration capped that study's partially hybrid Falcon design at 101 vehicles, while larger algorithms like Dilithium fell well below 100 vehicles.",
    ],
  },
  {
    section: 'vehicle-crypto-landscape',
    id: 'zonal-ethernet-use-macsec-pqc-key-agreement',
    question: 'Should zonal Ethernet use MACsec with PQC key agreement or AUTOSAR SecOC?',
    answer: [
      'Automotive research combines both layers because MACsec (Ethernet link encryption) works hop by hop, while AUTOSAR SecOC authenticates individual application messages (Protocol Data Units) end to end.',
      'Because MACsec operates strictly hop by hop, a compromised intermediate zonal switch can read or modify payloads, and MACsec provides no application service authentication.',
      'Offloading MACsec to physical Ethernet transceivers (PHYs) achieves line rate encryption with negligible latency and host processor load, while SecOC verification executes at receiving endpoints.',
      'For quantum resistance, IEEE 802.1X lets a post-quantum hybrid key exchange supply the root key for MACsec Key Agreement, while SecOC profiles allow future post-quantum algorithms.',
    ],
  },
  {
    section: 'vehicle-payments',
    id: 'happens-commercial-ev-fleet-quantum-attack-breaks',
    question:
      'What happens to a commercial EV fleet if a quantum attack breaks V2X or charging station trust certificates?',
    answer: [
      'Breaking charging station or V2X (vehicle to everything) trust certificates exposes commercial electric vehicle fleets to billing fraud, tampered charging schedules, charging lockouts, and forged traffic messages.',
      'Under ISO 15118 Plug and Charge, one compromised station certificate lets an attacker impersonate any charging station globally, intercept sessions, and bill victims for unauthorized charging.',
      'Attackers intercepting sessions can tamper with scheduled charging to deny service or inflate electricity costs, while revoking compromised certificates causes charging systems to reject vehicle authorization.',
      'On the V2X side, breaking trust certificates lets attackers impersonate vehicles or roadside units and broadcast forged traffic signal messages that can trigger unsafe driving maneuvers.',
    ],
  },
]
