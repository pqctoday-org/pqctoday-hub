// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'bb84',
    id: 'alice-bob-still-need-classical-channel-alongside',
    question: 'Why do Alice and Bob still need a classical channel alongside the quantum fiber?',
    answer: [
      'Alice and Bob need a normal classical channel to turn raw quantum measurements into a shared secret key and then carry encrypted application traffic.',
      'Over that public channel, they compare measurement bases, check error rates, run error correction, and apply privacy amplification, which shrinks the key to remove leaked information.',
      'They also authenticate those classical messages so an attacker in the middle cannot impersonate either side during key distillation.',
      'Once the key is ready, a separate link encryptor uses it with a standard cipher like AES to encrypt regular network traffic on classical data channels.',
    ],
  },
  {
    section: 'bb84',
    id: 'difference-discrete-variable-qkd-continuous-variable-qkd',
    question: 'What is the difference between discrete-variable QKD and continuous-variable QKD?',
    answer: [
      'Discrete-variable QKD encodes bits in discrete properties of single photons using single-photon detectors, whereas continuous-variable QKD encodes data in continuous light wave properties using coherent receivers.',
      'In continuous-variable systems, the sender modulates the quadratures of weak light pulses, and the receiver measures them with coherent detection instead of photon counters.',
      'This design lets continuous-variable QKD reuse standard room-temperature telecom components and reach higher secret key rates over short metropolitan links.',
      'By contrast, discrete-variable QKD remains better suited for long-reach, high-loss fiber links where continuous-variable signals lose their advantage.',
    ],
  },
  {
    section: 'bb84',
    id: 'practical-difference-decoy-state-bb84-mdi-qkd',
    question:
      'What is the practical difference between decoy-state BB84, MDI-QKD, and Twin-Field QKD?',
    answer: [
      'Decoy-state BB84 secures weak laser pulses against splitting attacks, Measurement-Device-Independent QKD closes detector attacks, and Twin-Field QKD extends fiber distance past the standard limit.',
      'Decoy-state BB84 mixes extra pulses with different average photon counts so Alice and Bob can detect photon-number-splitting attacks, where an eavesdropper siphons extra photons from multi-photon pulses.',
      'Measurement-Device-Independent QKD removes all detector side-channel attacks, meaning flaws in the photon detectors cannot leak keys, and can keep links secure even with flawed detectors.',
      'Twin-Field QKD uses single-photon interference at a central measuring station to beat the standard point-to-point repeaterless distance limit without needing quantum repeaters.',
    ],
  },
  {
    section: 'bb84',
    id: 'quantum-key-plain-english-just-normal-ones',
    question: 'What is a quantum key in plain English, and is it just normal ones and zeros?',
    answer: [
      'Yes, a finished quantum key is just an ordinary string of random binary bits, meaning normal ones and zeros.',
      'Only the delivery step uses quantum physics, where single photons carry random bit values across a quantum channel so eavesdropping causes detectable errors.',
      'After measurement, sifting, error correction, and privacy amplification, both endpoints hold identical classical streams of random bits.',
      'Standard network encryptors then feed those ordinary bit strings into normal symmetric ciphers such as AES to protect everyday data.',
    ],
  },
  {
    section: 'deployment',
    id: 'europe-keep-funding-euroqci-cyber-agencies-lukewarm',
    question: 'Why does Europe keep funding EuroQCI when cyber agencies are lukewarm on QKD?',
    answer: [
      'Europe funds EuroQCI to build domestic quantum industry, strengthen digital sovereignty, and add an extra physics-based security layer for critical infrastructure.',
      'Although cyber agencies like the UK National Cyber Security Centre favor post-quantum cryptography software over QKD for government use, EuroQCI pursues broader strategic goals.',
      'The European Commission states that EuroQCI develops European quantum communication building blocks, supports European industry partners, and advances the 2030 Digital Decade quantum target.',
      'It also aims to integrate quantum-based systems into existing networks to reinforce protection for governmental institutions, data centres, hospitals, and energy grids.',
    ],
  },
  {
    section: 'deployment',
    id: 'euroqci-operational-across-eu-use',
    question: 'When will EuroQCI be operational across the EU, and who can use it?',
    answer: [
      'EuroQCI is still being built in phases, with satellite validation planned to run past 2030, and it is meant for governmental institutions and critical infrastructure.',
      'The first terrestrial implementation phase ran from 2023 to 2025, followed by 19 Connecting Europe Facility projects building cross-border fiber links and space interconnections.',
      'For the space segment, the prototype EAGLE-1 satellite is due to launch in late 2027 and then complete three years of in-orbit validation.',
      "The European Commission states that EuroQCI will reinforce protection for Europe's governmental institutions, their data centres, hospitals, and energy grids.",
    ],
  },
  {
    section: 'deployment',
    id: 'governments-funding-qkd-networks-before-large-quantum',
    question: 'Why are governments funding QKD networks before a large quantum computer exists?',
    answer: [
      'Governments invest early because attackers can record encrypted traffic today to decrypt later, and building national fiber and satellite quantum networks takes many years.',
      'IETF RFC 9867 notes that quantum-resistant key mechanisms protect traffic against adversaries storing encrypted communications now and decrypting them once a cryptographically relevant quantum computer arrives.',
      "Physical quantum networks also have multi-year build schedules, such as Europe's EuroQCI program spanning terrestrial phases from 2023 to 2025 and the EAGLE-1 satellite launch in late 2027.",
      'Beyond security, governments fund these networks for industrial policy and technological sovereignty, aiming to grow domestic quantum ecosystems and future quantum networking capabilities.',
    ],
  },
  {
    section: 'deployment',
    id: 'qkd-ever-come-smartphones-home-wi-fi',
    question: 'Will QKD ever come to smartphones or home Wi-Fi, or will consumers use PQC?',
    answer: [
      'Regular consumers are unlikely to use QKD on smartphones or home Wi-Fi, and should instead receive post-quantum cryptography through normal software updates.',
      'QKD transmits delicate quantum light pulses over optical channels and relies on specialized hardware integrated with networking infrastructure, which limits access by ordinary users.',
      'The UK National Cyber Security Centre states that post-quantum cryptography is the best mitigation against the quantum computing threat.',
      'For commodity devices such as standard browsers, operating systems, and mobile phones, the agency explains that moving to post-quantum cryptography should happen smoothly through vendor software updates.',
    ],
  },
  {
    section: 'deployment',
    id: 'qkd-appliances-subject-export-controls-telecom-safety',
    question:
      'Are QKD appliances subject to export controls and telecom safety regulations across borders?',
    answer: [
      'Yes, QKD appliances can be subject to dual-use cryptographic export controls as well as regional telecom, electromagnetic compatibility, and laser-safety regulations when shipped across borders.',
      "In the European Union's Dual-Use Regulation, Category 5 Part 2 entry 5A002 explicitly controls equipment designed or modified to perform quantum cryptography, defined as Quantum Key Distribution.",
      'When deployed in commercial networks, QKD hardware also undergoes product safety, electromagnetic interference, and optical laser-safety compliance testing.',
      'ID Quantique lists FCC Part 15, CE electromagnetic compatibility EN 55032, RoHS, and IEC 60825-1 laser safety among the applicable standards for its Cerberis XG QKD system.',
    ],
  },
  {
    section: 'deployment',
    id: 'real-world-industries-use-cases-qkd-make',
    question: 'In what real-world industries or use cases does QKD make sense today?',
    answer: [
      'Today, QKD fits narrow, controlled environments with dedicated optical fiber, such as data-center disaster-recovery links, financial backbones, and critical-infrastructure or governmental networks.',
      "ETSI's QKD use-case specification highlights offsite data-center backup over owned or leased fiber, enterprise metropolitan networks, and supervisory control links for critical infrastructure.",
      'ID Quantique documents a Swiss banking deployment pairing Layer 2 Ethernet encryption with QKD to protect a headquarters-to-disaster-recovery link for long-term sensitive data.',
      'Even in these controlled environments, the UK National Cyber Security Centre notes that QKD requires separate quantum-resistant authentication and should not be solely relied upon.',
    ],
  },
  {
    section: 'hsm-derivation',
    id: 'application-pull-keys-from-qkd-system-using',
    question: 'How does an application pull keys from a QKD system using ETSI GS QKD 014?',
    answer: [
      'Under ETSI GS QKD 014, an application, called a Secure Application Entity (SAE), connects over HTTPS with mutual TLS authentication to its local Key Management Entity (KME).',
      "The master application can call Get status with the peer's slave SAE ID to check how many keys are available and their supported sizes.",
      'It then calls Get key, optionally specifying the requested key count and bit size in JSON, to receive keys and their unique key IDs.',
      'After receiving those key IDs out of band, the peer slave application calls Get key with key IDs on its own KME to retrieve the exact matching keys.',
    ],
  },
  {
    section: 'hsm-derivation',
    id: 'difference-etsi-gs-qkd-014-etsi-gs',
    question: 'What is the difference between ETSI GS QKD 014 and ETSI GS QKD 020?',
    answer: [
      "ETSI GS QKD 014 delivers keys from a key management system to client encryptors, whereas ETSI GS QKD 020 relays keys between different vendors' key management systems.",
      'ETSI GS QKD 014 specifies a REST application programming interface so client applications and encryptors can pull cryptographic keys from a QKD network.',
      'By contrast, ETSI GS QKD 020 specifies a REST interface that passes keys horizontally between two key management systems located inside a common trusted node.',
      'Client encryptors therefore implement ETSI GS QKD 014 to fetch keys, while key management servers use ETSI GS QKD 020 for multi-vendor relay.',
    ],
  },
  {
    section: 'integration',
    id: 'existing-ipsec-macsec-firewalls-consume-qkd-keys',
    question:
      'How can existing IPsec or MACsec firewalls consume QKD keys without a network rewrite?',
    answer: [
      'Existing IPsec and MACsec encryptors can pull QKD keys from a local key manager via standard interfaces like ETSI GS QKD 014 and inject them as pre-shared keys.',
      'For IPsec VPNs, IETF RFC 8784 mixes a Post-quantum Preshared Key (PPK) into IKEv2 session keys, and RFC 9867 lets active tunnels mix fresh PPKs during rekeying.',
      'Fortinet documents that FortiGate firewalls retrieve IPsec keys directly from a QKD Key Management Entity using the standardized ETSI API.',
      "Similarly, Cisco's Secure Key Integration Protocol draft describes pulling external keys from a key provider into any pre-shared-key protocol, including IKEv2 IPsec and Layer 2 MACsec.",
    ],
  },
  {
    section: 'integration',
    id: 'happens-qkd-link-drops-failover-designed',
    question: 'What happens if a QKD link drops, and how is failover designed?',
    answer: [
      'Short QKD outages are absorbed by buffering pre-generated keys in the key management pool, while longer outages follow a configured fail-open or fail-closed policy.',
      'Under ETSI GS QKD 014, the Key Management Entity delivers keys from a stored pool, and ETSI GS QKD 002 says network nodes have to manage key buffering.',
      'In hybrid IPsec tunnels combining X25519, ML-KEM, and ETSI 014 keys, sentinel-based failover finishes handshakes without QKD and restores it on rekey.',
      'Fortinet documents configurable IPsec QKD policies on FortiGate firewalls, allowing administrators to choose either fallback mode or strict QKD enforcement.',
    ],
  },
  {
    section: 'limitations-nist-position',
    id: 'happens-qkd-key-generation-fiber-splices-age',
    question:
      'What happens to QKD key generation when fiber splices age, temperatures swing, or polarization drifts?',
    answer: [
      'Higher optical loss, thermal swings, and polarization drift degrade the quantum signal, lowering key rates or halting key generation if errors cross the abort threshold.',
      'In quantum key distribution, higher channel attenuation (signal loss along the fiber, including splices) reduces the rate of secret keys delivered.',
      'If channel disturbances or errors exceed a set threshold, the system can no longer produce a secure key.',
      'Toshiba uses real-time active stabilization and ID Quantique uses polarization-independent optics, while ETSI requires a synchronization channel whose polarization drift closely follows that of the quantum channel.',
    ],
  },
  {
    section: 'limitations-nist-position',
    id: 'qkd-share-fiber-normal-data-traffic-via',
    question:
      'Can QKD share a fiber with normal data traffic via WDM, or is dedicated dark fiber required?',
    answer: [
      'QKD can share a fiber with normal data traffic using wavelength-division multiplexing (WDM), which combines multiple light wavelengths on one fiber, though dark fiber maximizes range.',
      'ETSI notes that co-deploying QKD with standard WDM channels demands stricter filtering to block noise from classical channels caused by Raman scattering, where bright light generates stray photons.',
      'ID Quantique recommends a dedicated dark fiber to maximize distance between nodes, while supporting single-core multiplexing around 1310 nanometers when fiber resources are scarce.',
      'Toshiba similarly offers an O-band multiplexed system to run QKD on lit fiber carrying data channels, alongside a C-band long-distance system for the longest possible range.',
    ],
  },
  {
    section: 'limitations-nist-position',
    id: 'easily-attacker-disrupt-qkd-link-denial-service',
    question: 'How easily can an attacker disrupt a QKD link with a denial-of-service attack?',
    answer: [
      'QKD links are highly vulnerable to denial-of-service attacks because cutting the fiber or introducing optical interference disrupts key generation.',
      'Four European cybersecurity agencies explain that detecting any eavesdropping attempt turns every such attempt, and any channel interference in practice, into a denial of service.',
      'ETSI notes that cutting the fiber always causes a denial-of-service outage, and if errors cross a set threshold, the system cannot generate a secure key.',
      'NATO warns that this susceptibility to denial-of-service attacks strongly affects system availability, while European agencies add that the cost of protecting quantum channels against it remains unknown.',
    ],
  },
  {
    section: 'limitations-nist-position',
    id: 'qkd-require-quantum-computer-use-different-hardware',
    question: 'Does QKD require a quantum computer, or does it use different hardware?',
    answer: [
      'No, QKD does not require a quantum computer; it runs on completely different specialized optical communications hardware available today.',
      "Germany's Federal Office for Information Security notes that QKD works with technology available now, even though large-scale fault-tolerant quantum computers do not yet exist.",
      'NATO and four European cybersecurity agencies explain that unlike software post-quantum cryptography on standard computers, QKD requires specialized optical equipment such as single-photon sources and detectors.',
    ],
  },
  {
    section: 'limitations-nist-position',
    id: 'rack-space-power-cooling-commercial-qkd-units',
    question:
      'What rack space, power, and cooling do commercial QKD units need, and do they require cryogenic chillers?',
    answer: [
      'Commercial QKD appliances fit in standard 19-inch data center racks and do not require cryogenic chillers, using room-temperature or thermoelectrically cooled photon detectors instead.',
      'ID Quantique specifies its Cerberis XG unit as a 1U 19-inch rackmount chassis with dual 300-watt redundant power supplies operating between 10 and 35 degrees Celsius.',
      'Toshiba specifies its commercial Multiplexed and Long-Distance QKD systems in standard 19-inch rackmount enclosures measuring 3U high.',
      'ETSI explains that single-photon avalanche photodiodes run at room temperature or with thermoelectric cooling near minus 30 degrees Celsius, while cryogenic refrigerators are needed for superconducting detectors.',
    ],
  },
  {
    section: 'limitations-nist-position',
    id: 'hackers-break-real-qkd-systems-detector-blinding',
    question:
      'How do hackers break real QKD systems with detector blinding or Trojan-horse attacks?',
    answer: [
      'Attackers break real QKD systems by exploiting physical hardware imperfections that deviate from the idealized mathematical model, rather than breaking quantum physics itself.',
      'Four European cybersecurity agencies note that several real QKD implementations have been proven insecure through attacks targeting concrete physical devices.',
      'In a detector blinding attack, ETSI explains that an attacker shines bright light into a single-photon detector, forcing it into linear mode to control outputs and steal keys.',
      'In a Trojan-horse attack, an attacker injects probing light into the transmitter and analyzes reflections from optical components to learn secret encoding settings.',
    ],
  },
  {
    section: 'limitations-nist-position',
    id: 'firmware-bug-weak-random-number-generator-void',
    question:
      "Does a firmware bug or weak random number generator void QKD's quantum security guarantee?",
    answer: [
      'Yes, a software bug or weak random number generator can undermine QKD security because theoretical quantum guarantees never apply automatically to flawed real implementations.',
      'Four European cybersecurity agencies emphasize that claims of absolute or unconditional security can never apply to actual QKD hardware and software implementations.',
      "Germany's Federal Office for Information Security states that QKD protocols require high-quality random numbers, making a weak random number generator a critical failure.",
      'ETSI adds that software controls every measurement and communication step inside a QKD module, making software security the cornerstone of overall system security.',
    ],
  },
  {
    section: 'limitations-nist-position',
    id: 'cant-normal-optical-amplifier-extend-qkd-fiber',
    question: "Why can't a normal optical amplifier extend a QKD fiber link past 100 kilometers?",
    answer: [
      'Normal optical amplifiers cannot extend QKD fiber links because quantum mechanics forbids copying unknown quantum states, a rule called the no-cloning theorem.',
      'Four European cybersecurity agencies explain that optical fiber losses grow exponentially with distance, and that commercial QKD systems typically reach about 100 kilometers.',
      'Because conventional amplifiers work by copying and retransmitting light signals, the no-cloning theorem prevents using them without destroying the quantum states.',
      'To reach longer distances today, networks rely on intermediate trusted nodes (relay stations that handle keys) or satellites, while entanglement-based quantum repeaters remain experimental.',
    ],
  },
  {
    section: 'limitations-nist-position',
    id: 'questions-organization-ask-before-piloting-qkd-two',
    question:
      'What questions should an organization ask before piloting QKD between two data centers?',
    answer: [
      'Agency guidance points to five key pilot questions covering fiber distance and dark fiber, total lifecycle cost, post-quantum cryptography alternatives, authentication and resilience, and compliance.',
      'Four European cybersecurity agencies ask whether specific security needs justify high costs when cheaper post-quantum cryptography or pre-shared keys work, and whether links stay near 100 kilometers.',
      'The UK National Cyber Security Centre highlights checking how robust quantum-resistant authentication will be added, how integration complexity will be managed, and whether compliance regimes accept QKD.',
      'NATO and ETSI guidance also points to checking denial-of-service availability risks, fiber multiplexing requirements, and standardized key-delivery interfaces for encryptors.',
    ],
  },
  {
    section: 'limitations-nist-position',
    id: 'iso-iec-23837-mean-certified-qkd-devices',
    question:
      'Does ISO/IEC 23837 mean certified QKD devices are available today, or is Common Criteria certification still missing?',
    answer: [
      'No, publishing ISO/IEC 23837 does not mean certified QKD devices are broadly available today, because Common Criteria product certification still lacks supporting standards.',
      'Four European cybersecurity agencies explain that ISO/IEC 23837 defines security requirements and evaluation and testing methods for QKD rather than certifying products itself.',
      "Germany's Federal Office for Information Security certified the first Common Criteria Protection Profile, a formal security blueprint, for prepare-and-measure QKD with ETSI in January 2024.",
      'However, that agency states that international standards organizations still need to develop more standards and physical-attack evaluation methods before using the Protection Profile to certify products.',
    ],
  },
  {
    section: 'limitations-nist-position',
    id: 'there-nist-fips-standard-qkd-qkd-satisfy',
    question:
      'Is there a NIST FIPS standard for QKD, and does QKD satisfy FIPS 140-3 requirements?',
    answer: [
      'No, there is no NIST Federal Information Processing Standard (FIPS) for QKD, so QKD alone does not satisfy FIPS 140-3 requirements for United States federal contracts.',
      "Four European cybersecurity agencies note that unlike NIST's post-quantum cryptography standards, no QKD protocol has completed a comparable public standardization process.",
      'NIST states that when a federal agency requires cryptographic protection, FIPS 140-3 applies, and non-validated cryptography is treated as providing no protection, like unprotected plaintext.',
      'Because federal rules mandate validated cryptography, QKD cannot replace FIPS-validated post-quantum or classical cryptographic modules.',
    ],
  },
  {
    section: 'limitations-nist-position',
    id: 'alice-qkd-unit-from-one-vendor-interoperate',
    question:
      'Will an Alice QKD unit from one vendor interoperate with a Bob unit from another vendor?',
    answer: [
      'No, a transmitter (Alice) and receiver (Bob) from different QKD vendors generally will not interoperate on the quantum optical link because QKD protocols are not standardized.',
      'Four European cybersecurity agencies reported in 2024 that, to their knowledge, no QKD protocol had undergone a standardization process, which would also enable interoperability.',
      'Instead, multi-vendor interoperability happens at the key management layer through standardized REST (web-based) application programming interfaces defined by ETSI.',
      "ETSI GS QKD 014 lets applications retrieve keys across vendors, while ETSI GS QKD 020 lets different vendors' key management systems exchange keys at a shared trusted node.",
    ],
  },
  {
    section: 'limitations-nist-position',
    id: 'not-hand-deliver-pre-shared-keys-usb',
    question: 'Why not hand-deliver pre-shared keys on a USB drive instead of buying QKD?',
    answer: [
      'For two fixed offices, hand-delivered pre-shared keys can be enough, and major cybersecurity agencies accept them where the keys can be distributed securely.',
      'NATO notes that in small networks, symmetric keying with physically distributed pre-shared keys already provides quantum-safe key agreement without needing QKD.',
      'NATO adds that QKD still needs pre-shared keys or post-quantum authentication, which makes QKD superfluous when physical key delivery already works.',
      'However, NATO notes that pre-shared keys scale poorly in large networks, and ETSI adds that manually distributing long keys is cumbersome and risky if keys are ever reused.',
    ],
  },
  {
    section: 'satellite-qkd',
    id: 'quantum-repeaters-replace-trusted-nodes-entanglement-based',
    question:
      'When will quantum repeaters replace trusted nodes, and how does entanglement-based QKD differ from fiber links today?',
    answer: [
      'There is no reliable timeline for quantum repeaters to replace trusted nodes, because agencies describe them as fundamental research that is not practical at present.',
      'NATO explains that quantum repeaters work entirely at the quantum level using entanglement to extend distance without trusted relays, but remain theoretical and unproven in practice.',
      "Today's commercial fiber links mostly use prepare-and-measure protocols, where Alice prepares quantum optical signals and sends them directly to Bob for measurement.",
      'By contrast, entanglement-based QKD shares correlations using pairs of entangled photons, which can be generated externally to both Alice and Bob.',
    ],
  },
  {
    section: 'what-is-qkd',
    id: 'information-theoretic-security-practically-meaningful-enterp',
    question:
      'Is information-theoretic security practically meaningful for an enterprise, or mostly theoretical?',
    answer: [
      "For most enterprises, information-theoretic security, meaning security independent of an attacker's computing power, offers limited practical value because real deployments face implementation and authentication risks.",
      'ETSI notes that although QKD protocols are theoretically secure, real hardware can still suffer side channels (unintended physical leaks) and shares digital endpoint vulnerabilities with conventional cryptography.',
      'The UK National Cyber Security Centre notes that QKD provides no authentication to verify communicating parties and adds complexity when integrating specialized hardware into existing networks.',
      'Consequently, that agency advises against relying on QKD as providing substantial security value and recommends post-quantum cryptography as the primary defense against quantum computers.',
    ],
  },
  {
    section: 'what-is-qkd',
    id: 'would-qkd-plus-aes-256-better-post',
    question: 'Why would QKD plus AES-256 be better than post-quantum cryptography plus AES-256?',
    answer: [
      "Combining QKD with AES-256 does not make the encrypted data information-theoretically secure, because both QKD plus AES and post-quantum cryptography plus AES rely on AES's computational security.",
      "ETSI notes that QKD's potential edge is everlasting key security, meaning keys established through QKD cannot be broken retroactively by future mathematical advances, unlike computational key exchange.",
      'However, the UK National Cyber Security Centre states that QKD still needs separate quantum-resistant authentication and recommends post-quantum cryptography as the primary mitigation.',
    ],
  },
  {
    section: 'what-is-qkd',
    id: 'qkd-differ-from-quantum-random-number-generator',
    question: 'How does QKD differ from a quantum random number generator (QRNG)?',
    answer: [
      'No, a quantum random number generator (QRNG) and QKD do different jobs: a QRNG creates local random numbers, whereas QKD shares a secret key between remote parties.',
      'The UK National Cyber Security Centre explains that QRNGs measure unpredictable quantum states to produce random numbers for cryptographic secrets, session identifiers, and post-quantum algorithms.',
      'By contrast, the same agency explains that QKD generates and shares cryptographic keys across a network while detecting eavesdropping attempts.',
      'ID Quantique builds its own QRNG chips into its commercial QKD system, where they supply the randomness for the keys it distributes.',
    ],
  },
  {
    section: 'what-is-qkd',
    id: 'would-bank-hospital-consider-qkd-aes-256',
    question: 'Why would a bank or hospital consider QKD if AES-256 is already quantum-safe?',
    answer: [
      'Even though AES-256 resists quantum attacks, both ends of a link still need a quantum-safe way to establish and update that shared symmetric key.',
      'ETSI notes that block ciphers like AES still require distributing a secret key, which internet systems normally handle using quantum-vulnerable public-key cryptography.',
      'However, NIST has standardized ML-KEM, a software-based key-encapsulation mechanism (a method for safely exchanging symmetric keys), so typical banks and hospitals do not need QKD hardware.',
      'The UK National Cyber Security Centre recommends post-quantum cryptography as the primary defense and advises sectors not to rely solely on QKD for key distribution.',
    ],
  },
  {
    section: 'what-is-qkd',
    id: 'quantum-encrypted-fiber-link-press-release-always',
    question: "Does a 'quantum-encrypted' fiber link in a press release always mean QKD?",
    answer: [
      'No, the label does not always mean QKD, and even with QKD only the keys come from it while classical encryptors protect the traffic.',
      'IRTF RFC 9340 notes that QKD secures only symmetric key distribution while data encryption and decryption remain entirely classical, such as link encryptors fed QKD keys.',
      'The UK National Cyber Security Centre also distinguishes QKD from post-quantum cryptography, which uses quantum-resistant math in software or hardware without quantum channels.',
      'A third separate technology is a quantum random number generator, which measures quantum states to produce random numbers used for cryptographic secrets and keys.',
    ],
  },
  {
    section: 'what-is-qkd',
    id: 'software-only-product-perform-quantum-key-distribution',
    question:
      'Can a software-only product perform quantum key distribution over the regular internet?',
    answer: [
      'No, true quantum key distribution cannot run in software alone over the regular internet, so a software-only product claiming to do QKD is mislabeled.',
      'The UK National Cyber Security Centre states that QKD requires specialist hardware, and ETSI explains that it relies on sending and detecting quantum light signals.',
      'The Canadian Space Agency likewise notes that terrestrial QKD systems rely on optical fiber cables to transmit quantum particles over limited distances.',
      'QNu Labs, for example, states that its software-defined cloud key exchange runs over existing internet networks using NIST ML-KEM and quantum random numbers instead of hardware QKD.',
    ],
  },
]
