// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'crqc',
    id: 'crqc-definition',
    question:
      'How is a cryptographically relevant quantum computer different from the IBM and Google machines available today?',
    answer: [
      "Today's quantum computers are small, error-prone machines far below the roughly one million noisy quantum bits (qubits) estimated to break 2048-bit RSA.",
      'Google Quantum AI reports 105 qubits on its Willow chip, while IBM introduced its 1,121-qubit Condor processor and 156-qubit Heron family.',
      'Reaching cryptographic scale requires quantum error correction, which groups many noisy physical qubits into one reliable logical qubit.',
      'IBM plans to deliver its fault-tolerant Starling computer by 2029, capable of running circuits of 100 million quantum gates on 200 logical qubits.',
    ],
  },
  {
    section: 'crqc',
    id: 'nist-deadlines',
    question: "Do NIST's post-quantum deadlines for RSA and ECC apply to private companies?",
    answer: [
      'NIST plans to deprecate quantum-vulnerable public-key cryptography after 2030 and disallow it after 2035, and these rules bind private companies mainly through federal contracts.',
      'NIST develops Federal Information Processing Standards (FIPS) for the federal government, though many private organizations choose to adopt them voluntarily.',
      'Private companies holding U.S. government contracts must comply with FISMA, which mandates the use of FIPS.',
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
  {
    section: 'crqc',
    id: 'cnsa-vs-nist-timelines',
    question:
      "How do NSA CNSA 2.0 timelines differ from NIST's civilian schedule for defense suppliers?",
    answer: [
      'Suppliers for National Security Systems face earlier contract deadlines than covered federal contractors face under a proposed Federal Acquisition Regulation (FAR) rule requiring compliance with NIST standards.',
      'Starting January 1, 2027, government contracts must require products used in National Security Systems to implement post-quantum cryptography or be updateable to do so.',
      'The National Information Assurance Partnership (NIAP) will prioritize validation resources for submitted products that meet all CNSA 2.0 requirements over those that do not.',
      'For covered federal contractors, Executive Order 14412 directs a proposed Federal Acquisition Regulation (FAR) rule requiring compliance with applicable post-quantum NIST FIPS by December 31, 2030.',
    ],
  },
  {
    section: 'crqc',
    id: 'rsa-qubit-reduction',
    question:
      "Why did Craig Gidney's 2025 research cut the estimated qubits to break RSA-2048 to under a million?",
    answer: [
      "Craig Gidney's 2025 paper cuts the estimate to under a million noisy qubits mainly by using more compact arithmetic and error-correction layouts while accepting a longer runtime.",
      'The design lowers qubit counts through approximate residue arithmetic, yoked surface codes for storing idle logical qubits, and magic state cultivation to shrink distillation space.',
      'To save qubits, the construction runs more Toffoli gates with fewer magic state factories than the 2019 estimate, extending the projected runtime to under a week.',
      'At the same time, Gidney cuts the Toffoli gate count by more than 100 times compared to the 2024 approximate residue arithmetic construction.',
    ],
  },
  {
    section: 'crqc',
    id: 'crqc-forecast-uncertainty',
    question:
      'Why do expert surveys give such a wide range for when a cryptographically relevant quantum computer might arrive?',
    answer: [
      'Estimates vary widely because building a cryptographically relevant quantum computer faces major hardware hurdles, algorithmic advances can lower those requirements, and some researchers question whether fault-tolerant quantum computers are feasible.',
      'NIST has noted that scaling up to hundreds of thousands or millions of physical qubits requires substantial long-term effort, and the UK NCSC adds that many engineering, physical, and mathematical challenges must be overcome before a cryptographically relevant quantum computer is possible.',
      "On the other hand, algorithmic improvements such as Craig Gidney's 2025 estimate of fewer than a million noisy qubits for RSA-2048 can lower hardware requirements.",
      'At the skeptical end, Gil Kalai presents a computational complexity argument contending that noisy intermediate-scale quantum computers cannot achieve good-quality quantum error correction.',
    ],
  },
  {
    section: 'crqc',
    id: 'gidney-rsa-estimate',
    question:
      "Does Craig Gidney's 2025 estimate of under a million qubits for RSA-2048 mean Q-Day moved up by a decade?",
    answer: [
      'No, Craig Gidney states that he does not expect sufficiently large quantum computers to exist by 2030 despite his lower qubit estimate.',
      'His 2025 paper cuts the estimate to fewer than a million noisy qubits by trading speed for space, extending the projected factoring time to under a week.',
      "Gidney also notes that he sees no way to reduce the qubit count by another order of magnitude without changing the paper's physical hardware assumptions.",
      'He supports deprecating vulnerable systems after 2030 and disallowing them after 2035 so that cryptographic security does not depend on quantum progress staying slow.',
    ],
  },
  {
    section: 'grovers-algorithm',
    id: 'grovers-limit',
    question:
      "Why does Grover's algorithm only give a square-root speedup instead of breaking symmetric keys completely?",
    answer: [
      "Grover's algorithm reaches a mathematical limit because Christof Zalka proved it is already optimal for quantum search at any success probability.",
      "In Grover's method, adjusting quantum phases makes successful paths reinforce each other while wrong paths interfere randomly, finding a target in O(√N) steps—the square root of the search space size.",
      'NIST IR 8105 notes that an exponential speedup for unstructured search is impossible, which means symmetric ciphers and hash functions should stay usable.',
    ],
  },
  {
    section: 'grovers-algorithm',
    id: 'grover-hash-collisions',
    question:
      "Does Grover's algorithm cut SHA-256 collision resistance in half to 64 bits, or does collision search work differently?",
    answer: [
      "Finding a hash collision, where two inputs share one output, uses the Brassard-Hoyer-Tapp quantum algorithm rather than Grover's quadratic search.",
      'That algorithm scales with the cube root of the search space rather than cutting collision security in half.',
      'Daniel J. Bernstein showed it has a worse price-performance ratio than classical collision circuits even under optimistic assumptions about quantum computer speed.',
      'Chailloux, Naya-Plasencia, and Schrottenloher add that this quantum speedup is illusory because the actual quantum computation costs more than the classical algorithm.',
    ],
  },
  {
    section: 'hndl',
    id: 'hndl-exposed-data',
    question:
      'Which kinds of company records are most exposed to harvest-now-decrypt-later attacks?',
    answer: [
      'Government agencies identify records with long secrecy lifetimes and very high value as the primary targets for harvest-now-decrypt-later attacks.',
      'CISA, NSA, and NIST warn that attackers may already be collecting data today that will still need confidentiality years from now.',
      'The UK National Cyber Security Centre states that storing intercepted traffic is costly, so retrospective decryption is likely worthwhile only for very high-value information.',
      'The UK agency highlights systems that handle sensitive personal data and long-lived public-key infrastructure certificates as high priorities for transition.',
    ],
  },
  {
    section: 'hndl',
    id: 'hndl-interception',
    question:
      'How can attackers intercept and store large volumes of encrypted internet traffic for years?',
    answer: [
      'Attackers can collect encrypted internet traffic through wiretaps, submarine cable access, or routing hijacks, then store it until future decryption becomes possible.',
      'RFC 7258 notes that pervasive monitoring can rely on active or passive wiretaps, traffic analysis, or subverted cryptographic keys to gather network communications.',
      'The Federal Communications Commission warns that infiltrators can tap submarine cables at sea, through landing stations, or via manufacturing backdoors and store encrypted traffic for later decryption.',
      'CISA also warns that adversaries can falsify BGP reachability information to redirect internet traffic, a hijacking method suspected of use by state-level actors.',
    ],
  },
  {
    section: 'hndl',
    id: 'hndl-compliance',
    question:
      'Does keeping medical or financial records confidential for 25 years already put an organization out of compliance with HNDL risk?',
    answer: [
      'Current payment standards do not yet set an immediate post-quantum cutoff, while both payment and health rules require ongoing risk management.',
      'The PCI Security Standards Council stated it is not currently changing its acceptable algorithms, though entities validating against PCI DSS must monitor cryptographic threat changes.',
      'NIST SP 800-66r2 explains that assessing, analyzing, and managing risk to electronic protected health information forms the foundation of HIPAA Security Rule compliance.',
      'For U.S. federal agencies, Executive Order 14412 and OMB M-26-15 direct a risk-prioritized migration to reduce as much quantum risk as feasible by the end of 2030.',
    ],
  },
  {
    section: 'hndl',
    id: 'hndl-detection',
    question:
      'Can an organization detect whether an attacker has already harvested its encrypted network traffic?',
    answer: [
      "Passive traffic harvesting leaves no trace on the sender's systems because the attacker only copies data without altering network flows.",
      'RFC 4949 defines passive wiretapping as observing a communication flow to learn its contents without affecting the flow or system resources.',
      'RFC 3552 notes that a passive attacker reads packets without writing any back, and RFC 7258 describes pervasive monitoring as often covert surveillance.',
      'Because sensitive data keeps its value for many years, NIST IR 8547 states that starting the post-quantum transition now is critical to prevent future breaches.',
    ],
  },
  {
    section: 'hndl',
    id: 'hndl-data-at-rest',
    question:
      'Does Amazon S3 encryption with AWS KMS rely on public-key cryptography that a quantum computer could break?',
    answer: [
      'Amazon Web Services documents that server-side encryption with AWS KMS in Amazon S3 uses only symmetric encryption KMS keys, not public-key cryptography.',
      'Amazon Web Services states that AWS services integrated with AWS KMS use only symmetric encryption KMS keys and do not support encryption with asymmetric KMS keys.',
    ],
  },
  {
    section: 'hndl',
    id: 'hndl-adversary-cost',
    question:
      'How much does it cost an adversary to capture and store terabytes of encrypted backbone traffic for ten years?',
    answer: [
      'A March 2026 economic model by Javier Blanco-Romero and colleagues finds that storing intercepted traffic is economically trivial compared with future decryption costs.',
      'Their model puts commercial cloud storage architectures at $12.16 to $14.74 per terabyte per year.',
      'Enterprise HPE LTO-9 magnetic tape sets a $5.25 per terabyte raw media floor, and modern barium ferrite tape lasts over 50 years with almost no energy use.',
      'However, those figures cover only storage and exclude the separate, substantial investment needed for upstream network interception infrastructure to capture traffic at scale.',
    ],
  },
  {
    section: 'qubits-superposition',
    id: 'physical-vs-logical-qubits',
    question:
      "Why can't today's 1,000-qubit quantum chips run Shor's algorithm on real encryption keys yet?",
    answer: [
      "Today's quantum processors cannot break real encryption because they still have too few physical qubits and suffer from relatively high error rates in every operation.",
      'Google Quantum AI explains that quantum error correction combines multiple noisy physical qubits into one resilient logical qubit capable of running large-scale quantum algorithms.',
      'Google Quantum AI describes surface codes that use checkerboard stabilizer checks to detect bit-flip and phase-flip errors across neighboring qubits without reading the stored data.',
      'Google Quantum AI also notes that adding more physical qubits suppresses logical errors exponentially only when the physical error rate stays below a critical threshold.',
    ],
  },
  {
    section: 'security-levels',
    id: 'nist-security-levels',
    question:
      'What do NIST post-quantum security levels represent, and why do some levels get less attention?',
    answer: [
      "NIST defines five broad security strength categories—each benchmarked against a comparatively easy-to-analyze reference primitive—instead of precise bits-of-security estimates, because future quantum computers' cost, speed, and memory size are difficult to predict accurately.",
      'NIST evaluates computational resources for these categories across multiple metrics, including classical elementary operations and quantum circuit size.',
      'Some categories appear less often in practice because NIST does not require separate parameter sets for all five levels, and higher categories automatically satisfy all lower ones.',
    ],
  },
  {
    section: 'security-levels',
    id: 'hndl-vs-hnfl-priority',
    question:
      'What takes priority first: migrating network key exchange against harvesting or updating long-lived code-signing certificates?',
    answer: [
      'NIST IR 8547 treats both tracks as urgent for different reasons rather than postponing one behind the other.',
      'Migration timelines for network key-establishment schemes need to account for harvest-now-decrypt-later attacks because the symmetric keys they establish protect confidentiality.',
      'Although signatures are not vulnerable to harvesting, NIST IR 8547 says migrating them is urgent because it takes longer, is more complex, and requires wider coordination.',
      'When signature-verification code cannot be updated after manufacture, NIST IR 8547 says devices should be designed to require quantum-resistant code signatures if there is a risk they will still be in use after cryptanalytically relevant quantum computers become available.',
    ],
  },
  {
    section: 'shors-algorithm',
    id: 'real-world-impact',
    question: 'Could a future quantum computer drain a Bitcoin wallet or break online banking?',
    answer: [
      "Yes, Germany's BSI warns that large-scale fault-tolerant quantum computers, which correct errors during calculations, pose a growing security threat to online banking.",
      "For cryptocurrency keys, Shor's discrete-logarithm algorithm splits into a pre-key phase that prepares the quantum computer ahead of time and a post-key phase that runs against a target public key once it is known.",
      "To prepare, central banks and Swift tested post-quantum cryptography, which uses quantum-resistant math, in an operational payment system under BIS Innovation Hub's Project Leap Phase 2.",
    ],
  },
  {
    section: 'shors-algorithm',
    id: 'shors-mechanism',
    question:
      "How does Shor's algorithm factor huge numbers so much faster than a regular supercomputer?",
    answer: [
      "Shor's algorithm turns integer factoring into a repeating-pattern search called order-finding, which is the only step that needs a quantum computer.",
      'It encodes a repeating pattern from modular exponentiation, a remainder-based power calculation, into a quantum state.',
      "A tool called the Quantum Fourier Transform then turns that hidden repeating pattern into measurable frequency peaks, keeping the total steps polynomial in the number's digit length.",
    ],
  },
  {
    section: 'shors-algorithm',
    id: 'ecc-vs-rsa-cost',
    question:
      'Which falls first to a smaller quantum computer, 256-bit ECC or 2048-bit RSA, and why?',
    answer: [
      '256-bit elliptic curve cryptography (ECC) is the easier quantum target and falls to a smaller machine than 2048-bit RSA at comparable classical security levels.',
      'Recent resource estimates indicate that elliptic-curve attack circuits could execute in minutes using fewer than half a million physical qubits, whereas factoring a 2048-bit RSA integer is estimated to take less than a week with fewer than a million noisy qubits.',
      'Simple architecture-independent algorithmic modifications can cut the Toffoli gate count, a core quantum operation, by up to a factor of five per 256-bit ECC key.',
      'Once a quantum computer is primed for an elliptic curve, that state can be reused to recover many private keys using only the shorter post-key phase.',
    ],
  },
  {
    section: 'crqc',
    id: 'nist-8547-lifecycle',
    question:
      'Under NIST IR 8547, what is the difference between deprecated after 2030 and disallowed after 2035?',
    answer: [
      'Under NIST definitions, deprecated means an algorithm may still be used if the user accepts some security risk, whereas disallowed means it is no longer permitted.',
      'NIST IR 8547 applies these approval statuses from NIST SP 800-131A to quantum vulnerable public key algorithms such as RSA and elliptic curve cryptography.',
      'In practice, RSA and elliptic curve cryptography carry accepted risk after 2030 and cannot be used under NIST standards and guidelines after 2035.',
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
  {
    section: 'crqc',
    id: 'quantum-threat-skepticism',
    question:
      'Is the quantum threat just vendor hype if useful quantum computers might never be built?',
    answer: [
      'Government security agencies treat the quantum threat as long term risk management despite uncertain arrival dates.',
      'NSA states that it does not know when a code breaking quantum computer will exist, yet it sets requirements today for systems lasting decades.',
      'NIST notes that moving from a new cryptographic standard to full use across systems has historically taken ten to twenty years.',
      'NIST also warns that attackers can collect encrypted data today and decrypt it later if quantum machines mature.',
    ],
  },
  {
    section: 'grovers-algorithm',
    id: 'grover-parallelization-limits',
    question: "Why is Grover's algorithm hard to parallelize and run on real quantum hardware?",
    answer: [
      "Grover's algorithm is hard to parallelize because getting its full square root speedup requires running every search step in a single sequence.",
      'Christof Zalka proved that dividing the search across independent quantum computers is optimal, so adding machines cuts runtime only by the square root of their count.',
      'NIST notes that quantum hardware will likely cost far more to build and run than classical hardware.',
      'NIST adds that long serial quantum runs are hard because envisioned machines may execute only about two to the forty error corrected gates per year.',
    ],
  },
  {
    section: 'hndl',
    id: 'hndl-enterprise-relevance',
    question:
      'What does harvest now, decrypt later mean for a normal company running HTTPS and VPNs?',
    answer: [
      'For a normal company, harvest now, decrypt later means an attacker can record encrypted web or virtual private network traffic today and read it later.',
      'NIST notes that this threat affects sensitive business data needing secrecy for years or decades, including health records, financial data, and intellectual property.',
      'CISA, NSA, and NIST explain that organizations inventory vulnerable systems and prioritize migration around data with a long secrecy lifetime.',
    ],
  },
  {
    section: 'hndl',
    id: 'hndl-tls-retroactive-exposure',
    question:
      'Is sensitive traffic sent over TLS 1.3 last month already compromised for a 25-year archive?',
    answer: [
      'No, traffic sent last month over TLS 1.3, the main web encryption protocol, is not decrypted today because current quantum computers cannot break encryption.',
      'Future exposure over 25 years depends on whether an attacker passively recorded that handshake and later uses a quantum computer to break its encryption.',
      'It also depends on whether the session used classical key exchange alone or hybrid key exchange, which combines algorithms so security holds if one stays unbroken.',
    ],
  },
  {
    section: 'hndl',
    id: 'pfs-and-hndl',
    question: 'Does Perfect Forward Secrecy in TLS 1.3 stop harvest now, decrypt later?',
    answer: [
      'No, Perfect Forward Secrecy in TLS 1.3, the main web encryption protocol, does not stop harvest now, decrypt later attacks.',
      "Forward secrecy only ensures that stealing a server's long term identity key later does not expose past session keys after those temporary keys are erased.",
      "However, NIST notes that classical key establishment algorithms remain vulnerable to Shor's algorithm, a quantum factoring and logarithm method, letting attackers break recorded handshakes directly.",
    ],
  },
  {
    section: 'security-levels',
    id: 'choosing-security-level',
    question:
      'How do organizations decide whether a system needs NIST Level 3 or Level 5 instead of Level 1?',
    answer: [
      'Organizations choose among NIST security categories, which rank resistance against brute force attacks, by balancing security margin, system performance, and compliance rules.',
      'NIST recommends Category 3, such as ML-KEM-768 for key exchange, as the default for its strong security margin and reasonable performance cost.',
      "NIST allows Category 1 when Category 3 is impractical, while NSA's national security algorithm suite CNSA 2.0 requires Category 5 ML-KEM-1024 for all classification levels.",
    ],
  },
  {
    section: 'security-levels',
    id: 'key-exchange-vs-signatures',
    question:
      'Why is upgrading TLS key exchange urgent now while digital signatures can wait longer?',
    answer: [
      'Upgrading key exchange in TLS, the main web encryption protocol, is urgent now because recorded traffic can be decrypted later, whereas session authentication cannot be broken afterwards.',
      'IETF RFC 9954 explains that any adversary who passively records handshakes and encrypted traffic today can break confidentiality retroactively once a quantum computer arrives.',
      'By contrast, RFC 9954 notes that digital signatures used for session authentication cannot be retroactively broken, so forging live handshakes requires a working quantum computer.',
    ],
  },
  {
    section: 'shors-algorithm',
    id: 'shor-math-foundations',
    question:
      "Beyond factoring and discrete logs, what class of problems does Shor's algorithm solve?",
    answer: [
      "Shor's algorithm solves period finding, which finds a repeating pattern in a function, and more broadly the finite abelian Hidden Subgroup Problem.",
      'In that problem, a quantum computer finds a hidden subgroup inside a finite abelian group, meaning a limited set where operation order does not matter.',
      'Integer factoring and discrete logarithms both reduce to this abelian problem, so a sufficiently large quantum computer can solve them efficiently.',
      "By contrast, post-quantum families based on lattices, error-correcting codes, and hash functions are believed to resist quantum attacks, including Shor's algorithm.",
    ],
  },
  {
    section: 'shors-algorithm',
    id: 'shor-math-foundations-2',
    question:
      "How does Shor's algorithm turn factoring an RSA modulus into a period-finding problem?",
    answer: [
      "Shor's algorithm turns factoring a 2048-bit RSA modulus N into finding the repeating period r of the modular power function a^x mod N.",
      'First, the algorithm picks a random number a that is coprime to N, meaning a and N share no common factor greater than one.',
      'Next, a quantum circuit computes a^x mod N across a superposition of inputs and applies the Quantum Fourier Transform, a frequency-finding step, to reveal the period r.',
      'Finally, classical post-processing on an ordinary computer checks that r is even and computes the greatest common divisor of a^(r/2) ± 1 and N to recover factors.',
    ],
  },
  {
    section: 'crqc',
    id: 'secret-nation-state-crqc',
    question:
      'Could a nation-state already have a secret quantum computer breaking encrypted traffic today?',
    answer: [
      'Public reports cannot rule out secret progress, though NIST states that post-quantum migration is starting before a cryptanalytically relevant quantum computer has been built.',
      'A December 2026 U.S.-China Economic and Security Review Commission report states that Beijing is likely concealing the status of its most advanced quantum computing efforts.',
      'The same commission reports evidence that China is pursuing a Harvest Now, Decrypt Later strategy to collect encrypted data today for future decryption.',
      'NIST adds that encrypted data still faces a pressing threat even before a cryptanalytically relevant quantum computer exists.',
    ],
  },
  {
    section: 'shors-algorithm',
    id: 'quantum-annealing-rsa',
    question:
      'Does quantum annealing actually threaten real-world RSA when papers factor small numbers on D-Wave machines?',
    answer: [
      "No, breaking real-world RSA with Shor's algorithm requires large-scale universal, general-purpose quantum computers rather than specialized quantum annealers.",
      'D-Wave Quantum Inc. states that quantum annealing processors are designed to return low-energy solutions for optimization and probabilistic sampling problems.',
      'Experimental tests of three factoring methods on analog quantum computers found scaling performance that is better than random guessing but still exponential.',
    ],
  },
]
