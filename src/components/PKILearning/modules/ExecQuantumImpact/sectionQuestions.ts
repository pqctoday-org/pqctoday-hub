// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'how-to-act',
    id: 'crypto-agility-mean-plain-english-three-year',
    question: 'What does crypto-agility mean in plain English on a three-year IT roadmap?',
    answer: [
      'Crypto-agility is the ability to quickly replace vulnerable encryption algorithms, the mathematical rules protecting data, with stronger ones without disrupting operations or overhauling infrastructure.',
      'On an enterprise roadmap, NIST states that a crypto-agility plan combines governance, an inventory of cryptographic and data assets, risk management, and automated tooling.',
      'The UK National Cyber Security Centre advises using standardized protocols that negotiate algorithms and updatable cryptographic libraries, software packages handling encryption, to swap algorithms.',
      'NIST stresses resilient supply chains enabling modular updates, while the UK agency expects large organizations to spend two to three years on discovery and planning.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'happens-early-draft-post-quantum-rollout-has',
    question:
      'What happens if an early draft post-quantum rollout has side-channel bugs or breaks interoperability?',
    answer: [
      'Deploying draft post-quantum code early risks breaking compatibility with final standards and adding side-channel vulnerabilities, flaws that leak secrets through timing or power use.',
      'The UK National Cyber Security Centre advises operational systems to use robust final standards and published internet standards, called Requests for Comments, rather than drafts.',
      'Both NIST and the UK agency note that hybrid schemes, pairing a post-quantum algorithm with a traditional one, can protect systems if one implementation fails.',
      'To limit disruption, the UK agency also recommends defining acceptable outage limits and keeping a rollback plan ready in case migration causes difficulty.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'first-three-decisions-ciso-cfo-make-before',
    question: 'What first three decisions should a CISO and CFO make before buying PQC tools?',
    answer: [
      'Advice from CISA, NSA, and NIST on post-quantum cryptography, or quantum-resistant encryption, supports three early decisions: form a project team, prioritize sensitive systems, and plan vendor contract changes.',
      'First, those agencies recommend creating a project management team with risk managers to plan, scope, and prioritize the transition.',
      'Second, they advise prioritizing sensitive datasets needing long-term protection, while the UK NCSC notes early discovery maps core systems rather than formal registers.',
      'Third, CISA, NSA, and NIST urge planning contract changes so new products include quantum-resistant encryption and older products get upgraded on schedule.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'smartest-first-step-small-security-team-no',
    question: 'What is the smartest first step for a small security team with no extra budget?',
    answer: [
      'The UK National Cyber Security Centre advises starting by understanding core systems and data lifetimes rather than building a detailed item-by-item inventory.',
      'For smaller firms using standard browsers, operating systems, and mobile devices, the NCSC notes post-quantum updates, or quantum-resistant encryption, should arrive seamlessly from vendors.',
      'CISA, NSA, and NIST also recommend correlating existing asset inventories and asking technology vendors for their post-quantum migration roadmaps.',
      'The Canadian Centre for Cyber Security adds that asking vendors about planned updates shows whether any new hardware or software will be required.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'pqc-hardware-os-upgrades-fit-into-normal',
    question:
      'Can PQC hardware and OS upgrades fit into normal refresh cycles, or do they need emergency spend?',
    answer: [
      'The UK National Cyber Security Centre says upgrades to post-quantum cryptography, or quantum-resistant encryption, can be planned to take place within broader technology refreshes.',
      'The NCSC notes that standard operating systems should receive software updates seamlessly, while laptops, phones, servers, and routers can upgrade during normal, timely hardware refreshes.',
      'CISA advises procuring only quantum-capable products once a category becomes widely available so routine replacements support post-quantum standards.',
      'However, the NCSC warns that legacy platforms and operational technology with infrequent replacement cycles need separate planning, especially for high-priority systems targeting 2031.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'quantum-urgency-just-vendor-sales-hype-sell',
    question: 'Is quantum urgency just vendor sales hype to sell products early?',
    answer: [
      'Government security agencies, not just vendors, treat quantum-resistant encryption as a real multi-year transition, though organizations using standard IT may not need wholesale changes beyond routine refreshes.',
      'The UK National Cyber Security Centre recommends deploying post-quantum cryptography only in robust implementations of final standards, and scheduling upgrades during routine hardware and software refresh cycles.',
      'Immediate steps backed by agencies include setting a roadmap, building an inventory of the encryption in use, and asking vendors about their plans so new systems stay upgradeable.',
      'Systems carrying very high-value data that needs long-term confidentiality also warrant early attention, because attackers can collect encrypted traffic today and decrypt it later.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'top-five-questions-board-ask-ciso-at',
    question: 'What top five questions should a board ask the CISO at next quarter’s review?',
    answer: [
      'Government guidance supports five core board questions covering cryptographic inventory, priority long-lived data, regulatory deadlines, vendor roadmaps, and multi-year funding and ownership.',
      'First, ask whether a cryptographic inventory maps systems using vulnerable encryption and which services protect valuable, long-lived data requiring early migration.',
      'Next, ask which regulatory timelines apply and whether critical vendors have clear roadmaps for post-quantum cryptography, meaning encryption designed to resist quantum computers.',
      'Finally, ask which executives own the migration plan and whether multi-year budgets cover both early preparatory work and full system upgrades.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'companies-without-national-secrets-care-about-quantum',
    question:
      'Why should companies without national secrets care about quantum threats to customer traffic?',
    answer: [
      'Regular customer traffic matters because future quantum computers could decrypt long-lived business or personal data and break the encryption protecting everyday networks.',
      'The UK National Cyber Security Centre notes that storing old traffic for decades is mainly worthwhile for very high-value information, so short-lived traffic carries lower immediate risk.',
      'Once a code-breaking quantum computer exists, attackers could also forge digital signatures, which prove identity online, to impersonate legitimate organizations or tamper with protected data.',
      'As post-quantum cryptography, meaning quantum-resistant encryption, becomes more widespread, companies that do not migrate in time will end up running significant legacy systems, with the risks that brings.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'post-quantum-transition-bigger-harder-y2k-sha',
    question: 'Is the post-quantum transition bigger and harder than Y2K or the SHA-1 migration?',
    answer: [
      'NIST describes the transition to post-quantum cryptography, which is quantum-resistant encryption, as unprecedented in scale compared with past upgrades like phasing out insecure hash functions.',
      'Unlike the Y2K bug, which had one simultaneous midnight deadline, NIST notes quantum attacks target collected sessions one at a time on an uncertain timeline.',
      'Migrating is also harder because public key infrastructure, which manages digital certificates, and hardware modules that store keys must be updated or redesigned.',
      'NIST IR 8547 adds that post-quantum algorithms often have larger keys and different computing demands, and that full integration can take 10 to 20 years.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'own-post-quantum-transition-inside-company',
    question: 'Who should own the post-quantum transition inside a company?',
    answer: [
      'Government guidance pairs a senior executive sponsor, such as a CISO, CIO, or CTO, with a dedicated cross-functional project team rather than one isolated department.',
      'A UK National Cyber Security Centre workshop report recommends naming a senior sponsor who understands the requirement and can represent it at board level.',
      'CISA, NSA, and NIST advise forming a project management team that brings together IT and operational procurement experts with cybersecurity and privacy risk managers.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'leader-explain-q-day-saas-product-practical',
    question: 'How can a leader explain Q-Day for a SaaS product in practical business terms?',
    answer: [
      'In business terms, Q-Day is when a quantum computer can break public-key encryption such as RSA and elliptic curve cryptography that protects internet connections.',
      'For a cloud software product, NIST warns attackers can record encrypted customer traffic today and decrypt long-lived sensitive data once that computer exists.',
      'The UK National Cyber Security Centre adds that an attacker with such a computer could forge digital signatures to impersonate owners or tamper with signed data.',
      'Deadlines arrive earlier because NIST notes that full integration of new algorithms can take 10 to 20 years, and US federal mandates set 2030 and 2031 cutoffs.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'q-day-ceos-raise-now',
    question: 'What is Q-Day and why do CEOs raise it now?',
    answer: [
      'Q-Day is the future point when a quantum computer can break current public-key encryption, such as RSA, which protects online privacy and digital trust.',
      'This matters before Q-Day arrives because attackers can collect encrypted data today and store it until a quantum computer can decrypt it later.',
      'NIST notes that fully integrating a new cryptographic standard into systems can take 10 to 20 years, even though no one knows when such a machine will appear.',
      'Governments have already set multi-year migration roadmaps, and the UK National Cyber Security Centre notes that this global change spans multiple leadership cycles.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'organizations-need-quantum-computers-quantum-random-number',
    question:
      'Do organizations need quantum computers or quantum random number generators for defense?',
    answer: [
      'No, organizations do not need to buy quantum computers or quantum random number generators to defend their infrastructure against quantum attacks.',
      'The European Data Protection Supervisor explains that post-quantum cryptography uses new mathematical algorithms designed to run on ordinary computers while resisting both classical and quantum attacks.',
      'The UK National Cyber Security Centre (NCSC) notes that for standard browsers and operating systems, post-quantum cryptography arrives through routine software updates on existing devices.',
      'For generating cryptographic secrets, the NCSC states that classical random number generators have met security needs for many years and continue to do so.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'quantum-readiness-mean-mid-sized-company',
    question: 'What does quantum readiness mean for a mid-sized company?',
    answer: [
      'Quantum readiness does not involve quantum physics or buying quantum computers, because post-quantum cryptography uses standard mathematics running on ordinary computers.',
      'In practice, CISA, NSA, and NIST describe quantum readiness as building a migration roadmap, listing where encryption is used, assessing supply chains, and engaging technology vendors.',
      'For a mid-sized company using standard IT, the UK National Cyber Security Centre (NCSC) says most upgrades arrive through vendor updates, while custom software needs separate planning.',
      'The NCSC adds that successful preparation relies on ordinary cybersecurity governance, including clear asset management, visibility into systems, and active supply chain oversight.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'quantum-risk-apply-mid-sized-non-financial',
    question: 'Does quantum risk apply to a mid-sized non-financial, non-defense company?',
    answer: [
      'Yes, quantum risk applies to every organization using standard internet encryption, because the transition covers business records, personal data, and critical communications across all sectors.',
      'CISA notes that companies relying on third-party cloud and managed service providers inherit vendor risk, so their transition depends on vendor readiness and early engagement.',
      'Quantum attacks also threaten digital signatures, which verify identity and prove that signed documents, certificates, and software updates have not been altered.',
      'For a mid-sized firm using standard software, the UK National Cyber Security Centre explains that migration largely arrives through vendor updates, with separate work for custom software.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'companies-hire-quantum-engineers-train-existing-security',
    question: 'Should companies hire quantum engineers or train existing IT and security staff?',
    answer: [
      'Training existing IT staff with targeted outside help is more practical than hiring rare quantum specialists, because post-quantum encryption runs on standard classical computers.',
      'The UK National Cyber Security Centre states that only a very small number of companies hire cryptography specialists to build their own post-quantum implementations.',
      'Instead, the UK agency notes that most organizations will adopt certified post-quantum algorithms through vendor updates and trusted open-source or proprietary software libraries.',
      'Because quantum-experienced staff are scarce, the U.S. General Services Administration suggests using outside contractors for immediate expertise while training existing IT teams for ongoing management.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'questions-clauses-procurement-add-rfps-vendor-contracts',
    question:
      'What questions and clauses should procurement add to RFPs and vendor contracts to avoid dead-end hardware?',
    answer: [
      'CISA, NSA, and NIST advise requesting vendor post-quantum roadmaps with testing and integration timelines, plus contract terms requiring built-in or upgradeable post-quantum support.',
      'CISA recommends procuring only post-quantum-capable products in widely available categories, covering NIST Federal Information Processing Standards FIPS 203, FIPS 204, and FIPS 205.',
      'The General Services Administration recommends verifying NIST Cryptographic Module Validation Program testing for vendor hardware and software, or asking uncertified vendors how they meet certification requirements.',
      'The General Services Administration also advises confirming that vendors are crypto-agile, meaning products can switch to new cryptographic algorithms as NIST introduces updated standards.',
    ],
  },
  {
    section: 'service-checklists',
    id: 'cryptographic-bill-materials-cbom-auditors-asking-one',
    question:
      'What is a Cryptographic Bill of Materials (CBOM), and why are auditors asking for one?',
    answer: [
      'A Cryptographic Bill of Materials is a structured, machine-readable inventory cataloging cryptographic assets such as algorithms, keys, certificates, tokens, and the software components using them.',
      'OWASP CycloneDX explains that maintaining these detailed records and expiration dates enables proactive monitoring, streamlines auditing processes, and supports automated checks against cryptographic policies and advisories.',
      'The inventory also helps organizations identify weak or quantum-vulnerable algorithms that need replacement with quantum-resistant alternatives recommended by NIST and the NSA.',
    ],
  },
  {
    section: 'service-checklists',
    id: 'companies-discover-hidden-encryption-keys-across-legacy',
    question:
      'How do companies discover hidden encryption keys across legacy applications and cloud services?',
    answer: [
      'Organizations combine automated network traffic inspection, source code and compiled binary scanning, cloud key inventories, and vendor disclosures to locate hidden encryption across legacy and cloud systems.',
      'NIST Special Publication 1800-38B describes monitoring mirrored cloud and on-premises network traffic, both live and from historical packet captures, to identify vulnerable protocols in transit.',
      'The same NIST guide explains scanning source code, filesystems, and compiled binaries, which reveals cryptography inside legacy or third-party applications that lack readable source code.',
      'Amazon Web Services documents its ListKeys interface to list the encryption keys in an account and Region, while CISA, NSA, and NIST advise asking vendors about embedded cryptography.',
    ],
  },
  {
    section: 'service-checklists',
    id: 'organizations-start-cryptographic-inventory-applications-hav',
    question:
      'How do organizations start a cryptographic inventory when applications have undocumented hardcoded certificates?',
    answer: [
      'NIST guidance describes starting points for automated discovery: sensors that scan hosts, certificate stores, network interfaces, software build pipelines, application repositories, and key management systems.',
      'NIST demonstrates combining real-time and passive network traffic analysis with filesystem, binary, source-code, and container scans to uncover hidden algorithms and keys.',
      'Because scanners can miss embedded cryptography inside vendor products, CISA, NSA, and NIST advise asking vendors directly for lists of internal algorithms.',
      'Those agencies also advise prioritizing externally exposed datasets, high-impact systems, industrial control systems, and data needing long-term secrecy.',
    ],
  },
  {
    section: 'service-checklists',
    id: 'leaders-concerned-about-code-signing-keys-firmware',
    question:
      'Why are leaders concerned about code-signing keys and firmware updates before quantum computers can forge signatures?',
    answer: [
      'Some devices shipped today have signature-verification code that cannot be updated after manufacture, and they may still be in use when quantum computers can forge signatures.',
      'NIST IR 8547 explains that code signing verifies software authorship and integrity, keeping software distribution channels trustworthy and stopping malicious code.',
      'CISA warns that breaking public-key Secure Boot, the startup check protecting core software and firmware, lets attackers plant persistent backdoors or launch follow-on attacks.',
      'NIST adds that even without data-harvesting risk, migrating digital signatures is urgent because it takes longer, is more complex, and requires many parties to coordinate.',
    ],
  },
  {
    section: 'service-checklists',
    id: 'crypto-agility-mean-vendor-pitches-executives-evaluate',
    question:
      'What does crypto-agility mean in vendor pitches, and how should executives evaluate it?',
    answer: [
      'Crypto-agility means the ability to adopt new encryption algorithms and retire weaker ones across software, hardware, and networks without disrupting daily operations.',
      'The UK National Cyber Security Centre emphasizes that crypto-agility is a spectrum rather than a simple yes-or-no label for any product.',
      'When evaluating vendor pitches, the agency advises checking whether products use standard protocols that negotiate algorithms and updatable cryptographic libraries that add or remove algorithms.',
      'For cloud providers, the agency also advises checking how easily teams can configure cryptographic options in their protocols and products.',
    ],
  },
  {
    section: 'service-checklists',
    id: 'hybrid-key-exchange-work-standards-bodies-recommend',
    question: 'How does hybrid key exchange work, and why do standards bodies recommend it first?',
    answer: [
      'Hybrid key exchange runs a classical algorithm and a post-quantum algorithm together, concatenating both shared secrets so traffic stays safe if either algorithm holds.',
      'Standards bodies prioritize key exchange early because attackers can harvest encrypted traffic today and decrypt it later once quantum computers arrive.',
      'The UK National Cyber Security Centre notes that pairing new post-quantum code with proven classical cryptography hedges against flaws in early post-quantum implementations.',
      'IETF RFC 10024 adds that hybrid groups for TLS 1.3, the web encryption protocol, preserve compatibility with existing systems and allow FIPS-approved key derivation under federal standards.',
    ],
  },
  {
    section: 'service-checklists',
    id: 'hybrid-encryption-rollout-avoid-cutting-off-older',
    question: 'How does a hybrid encryption rollout avoid cutting off older browsers and partners?',
    answer: [
      'Hybrid key exchange combines a classical method with a quantum-resistant one to share a secret key, while older browsers fall back to classical encryption.',
      'Cloudflare explains that Transport Layer Security 1.3, the web encryption protocol, lets servers negotiate hybrid keys with modern clients and fall back to classical methods.',
      'Cloudflare notes that larger post-quantum setup messages can split across network packets, which breaks older software or hardware that wrongly assumes one packet.',
      'The UK National Cyber Security Centre advises a phased rollout supporting both methods together, and Cloudflare notes Chrome ramped up connections slowly to catch problems early.',
    ],
  },
  {
    section: 'service-checklists',
    id: 'kinds-company-data-need-stay-secret-long',
    question:
      'Which kinds of company data need to stay secret long enough to care about quantum decryption?',
    answer: [
      'Company records with high value and multi-year secrecy needs, such as medical and financial records, personal privacy data, corporate secrets, and intellectual property, face quantum decryption risk.',
      'NIST notes that encryption protects sensitive medical and financial records alongside corporate secrets, while the Canadian Centre for Cyber Security highlights privacy and intellectual property lifespans.',
      'The UK National Cyber Security Centre states that storing stolen data for decades is expensive, so future decryption is likely worthwhile only for very high-value information.',
      'To separate urgent holdings from short-lived or lower-sensitivity data, the Canadian Centre for Cyber Security recommends evaluating both information sensitivity and required protection lifespan during risk assessments.',
    ],
  },
  {
    section: 'service-checklists',
    id: 'organizations-migrate-external-edge-proxies-internal-databas',
    question:
      'Should organizations migrate external edge proxies or internal database and service-mesh traffic first?',
    answer: [
      'AWS and Cloudflare started with public internet-facing endpoints, while UK government guidance prioritizes any system that processes sensitive data or manages critical communications.',
      'AWS states its phased transition starts with systems communicating over untrusted networks such as the internet, including load balancers, gateways, and public endpoints.',
      'AWS explains that networks outside organizational control expose encrypted traffic to attackers collecting data now for later quantum decryption.',
      'Cloudflare upgraded public edges before internal connections, while the UK National Cyber Security Centre advises inventorying both internal and external systems and prioritizing sensitive data.',
    ],
  },
  {
    section: 'service-checklists',
    id: 'happens-new-nist-post-quantum-algorithm-gets',
    question: 'What happens if a new NIST post-quantum algorithm gets broken like SIKE?',
    answer: [
      'If ML-KEM, the main post-quantum encryption standard, were broken, hybrid encryption could still protect traffic through its other component, and NIST has a backup built on different math.',
      'NIST explains that hybrid key establishment, which combines classical and post-quantum methods, keeps derived keys secure as long as at least one component remains unbroken.',
      'For replacements, NIST selected HQC as a backup to its main ML-KEM encryption standard and standardized SLH-DSA as a backup digital signature algorithm using different math.',
      'The Canadian Centre for Cyber Security notes that cryptographic agility, the ability to swap algorithms through configuration, lets organizations replace a broken algorithm without major rebuilds.',
    ],
  },
  {
    section: 'service-checklists',
    id: 'post-quantum-keys-certificates-noticeably-slow-down',
    question:
      'Will post-quantum keys and certificates noticeably slow down website checkouts or APIs?',
    answer: [
      'Hybrid post-quantum key exchange usually adds imperceptible delay for most workloads, though larger post-quantum certificates can noticeably slow new connections.',
      'Cloudflare reports that session resumption, which reuses keys from a prior Transport Layer Security (TLS) handshake, avoids resending certificates on 27% of its QUIC connections.',
      'Cloudflare also cites Amazon research arguing that on connections carrying multiple requests and hundreds of kilobytes, the extra handshake delay disappears in the margin.',
      'AWS warns that legacy proxies or firewalls with deep packet inspection might block requests because of new key exchange groups or larger handshake messages.',
    ],
  },
  {
    section: 'service-checklists',
    id: 'larger-post-quantum-certificates-break-legacy-firewalls',
    question:
      'Why can larger post-quantum certificates break legacy firewalls, load balancers, or IoT devices?',
    answer: [
      'Larger post-quantum keys and certificates can exceed single-packet network limits, which can break older firewalls, load balancers, and memory-constrained Internet of Things (IoT) devices.',
      'Cloudflare explains that some middleboxes and load balancers assume opening Transport Layer Security (TLS) handshake messages fit in one packet and fail when payloads split.',
      'Cloudflare also found in certificate size experiments that some clients and middleboxes reject certificate chains larger than 10 kilobytes.',
      'An individual Internet-Draft on low-power protocols, not an IETF standard, adds that multi-kilobyte post-quantum payloads must be split into fragments, so constrained devices must manage memory carefully.',
    ],
  },
  {
    section: 'service-checklists',
    id: 'doubling-rsa-keys-4096-bits-switching-aes',
    question:
      'Can doubling RSA keys to 4096 bits or switching to AES-256 make systems quantum-safe?',
    answer: [
      'No, because larger RSA keys remain vulnerable to quantum computers, and symmetric AES-256 encryption cannot replace public-key cryptography for key exchange or digital signatures.',
      "IETF RFC 9958 explains that Shor's algorithm, a quantum method for factoring large numbers, breaks RSA so efficiently that bigger key pairs stay unsafe.",
      'Symmetric ciphers like AES-256 rely on a secret key shared beforehand, which UK NCSC notes is not suitable for general Internet communications.',
      'RFC 9958 adds that verifying sender identity and detecting tampering rely on public-private digital signatures, requiring dedicated post-quantum public-key replacements alongside AES-256.',
    ],
  },
  {
    section: 'service-checklists',
    id: 'quantum-computing-threaten-aes-256-same-way',
    question: 'Does quantum computing threaten AES-256 the same way it threatens RSA and ECC?',
    answer: [
      'No, because quantum computers threaten public-key systems like RSA and Elliptic Curve Cryptography (ECC) far more severely than symmetric ciphers like AES-256.',
      "IETF RFC 9958 explains that Shor's algorithm, a quantum factoring and discrete-logarithm method, can break widely used RSA and ECC schemes.",
      "NIST explains that Grover's algorithm speeds up brute-force key search only quadratically, and AWS says this theoretically reduces a 256-bit AES key to 128 bits of security.",
      "NIST states that because Grover's algorithm is hard to parallelize, AES-256 should remain safe for a very long time and applications can keep using it.",
    ],
  },
  {
    section: 'service-checklists',
    id: 'legacy-firewalls-middleboxes-drop-larger-post-quantum',
    question:
      'Why do legacy firewalls and middleboxes drop larger post-quantum TLS ClientHello packets, and how can teams prevent outages?',
    answer: [
      'Post-quantum key shares enlarge the ClientHello, the opening message of a TLS handshake, typically splitting it across two network packets that some legacy firewalls and middleboxes mishandle.',
      'Cloudflare reports that some network devices read each packet separately without tracking split connections, while some servers reserve small fixed buffers or use a single read call.',
      'Cloudflare notes that testing origin servers with post-quantum clients like BoringSSL and running automated connection probes helps teams spot failing firewalls or servers before broad changes.',
      'Cloudflare also uses gradual rollouts and compatible modes that advertise post-quantum support while sending a classical key share first to avoid breaking unready systems.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'experts-forecast-fault-tolerant-logical-qubits-much',
    question:
      'How do experts forecast fault-tolerant logical qubits, and how much should boards trust those estimates?',
    answer: [
      'Experts forecast fault-tolerant logical qubits, which are error-corrected quantum bits, by modeling hardware scaling, component quality, and quantum error correction alongside algorithm progress.',
      'Researcher Craig Gidney models hardware assumptions, error-correction codes, and arithmetic layouts to estimate how many noisy qubits are needed to factor RSA encryption keys.',
      'These forecasts carry wide uncertainty because the UK National Cyber Security Centre notes that many engineering and physical challenges remain to be overcome first.',
      'Rather than relying on one target year, a 2025 Global Risk Institute expert survey reports arrival as broad probability ranges over ten and fifteen years.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'cryptographically-relevant-quantum-computer-differ-from-toda',
    question:
      "What is a cryptographically relevant quantum computer, and how does it differ from today's noisy processors?",
    answer: [
      'A cryptographically relevant quantum computer is a large, fault-tolerant quantum machine capable of breaking real-world encryption that classical computers cannot feasibly attack.',
      "It would run quantum algorithms such as Shor's algorithm to break widely used public-key encryption, including RSA and elliptic-curve cryptography, which protect keys and signatures.",
      "By contrast, today's noisy quantum processors lack full quantum error correction, suffer from high error rates, and remain an early intermediate stage unable to run deep attacks.",
    ],
  },
  {
    section: 'what-to-learn',
    id: 'post-quantum-cryptography-different-from-y2k-scare',
    question:
      'How is post-quantum cryptography different from the Y2K scare, and why is it not just vendor hype?',
    answer: [
      'NIST explains that post-quantum cryptography is not a single-date Y2K crash where every key fails at midnight, even though arrival dates remain hard to predict.',
      'Instead, NIST says an attacker with a future quantum computer would target captured communication sessions one by one rather than breaking every key at once.',
      'The UK National Cyber Security Centre states that most preparation is routine cybersecurity hygiene, and many upgrades fit into normal hardware and software refresh cycles.',
      'Because full integration of new cryptographic standards can take 10 to 20 years, government agencies have already set phased targets such as 2030 and 2035.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'leaders-show-skeptical-board-harvest-now-decrypt',
    question:
      'How can leaders show a skeptical board that harvest now, decrypt later is a risk today?',
    answer: [
      'Leaders can show the harvest now, decrypt later risk, where attackers store encrypted traffic for future decryption, by mapping data retention periods against vulnerable network protocols.',
      'CISA, NSA, and NIST advise building a cryptographic inventory that records where quantum-vulnerable algorithms protect critical datasets, along with how long those datasets need protection.',
      'The UK National Cyber Security Centre notes that organizations should also measure how many software clients use post-quantum cryptography versus traditional encryption.',
      'For external threat evidence, the European Commission warns that store now, decrypt later collection is already likely occurring, making future quantum decryption a present risk for long-lived data.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'uk-ncsc-2028-2031-pqc-deadlines-line',
    question: 'How do UK NCSC 2028 and 2031 PQC deadlines line up with US federal timelines?',
    answer: [
      'Both schedules point to 2035 for ending quantum-vulnerable cryptography, and the interim US dates at the end of 2030 and 2031 sit close to the UK 2031 milestone.',
      'The UK National Cyber Security Centre sets 2028 for completing discovery and initial planning, 2031 for highest-priority migrations, and 2035 for all systems and services.',
      'Under US Executive Order 14412 and OMB Memorandum M-26-15, federal agencies must move their most sensitive systems to post-quantum key establishment, or key exchange, by December 31, 2030.',
      'Those US systems face a December 31, 2031 deadline for digital signatures, while NIST deprecates vulnerable public-key algorithms after 2030 and disallows them after 2035.',
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'past-sha-1-tls-1-2-transitions',
    question:
      'Why do past SHA-1 and TLS 1.2 transitions suggest post-quantum migration takes years?',
    answer: [
      'Past cryptographic shifts often lasted over a decade because vendors had to update standards, build new products, and integrate them across complex infrastructures.',
      'For example, NIST deprecated SHA-1, an older data-checking hash function, in 2011, yet TLS 1.2 dropped SHA-1 signatures in 2021, with full retirement set for 2030.',
      'NIST reports that moving to post-quantum cryptography, which resists quantum computers, is more complex than past shifts and will likely take at least a decade.',
      'Hardware redesigns carry extensive lead times, standards bodies need several years to update protocols, and networks need interoperability so older and newer systems keep working together.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'long-enterprise-cryptographic-migration-take-from-inventory',
    question:
      'How long does an enterprise cryptographic migration take from inventory to full cutover?',
    answer: [
      'The UK National Cyber Security Centre considers ten years sufficient for widespread post-quantum migration, while NIST says this complex migration will likely take at least a decade.',
      'The UK National Cyber Security Centre expects large organizations to spend two to three years on discovery, assessment, strategy, and initial planning.',
      'It expects another two to three years for early priority migrations and plan refinement before completing complex remaining migrations as vendor ecosystems mature.',
      'Actual timelines vary by use case, with legacy systems, long-lived physical infrastructure, and hidden application dependencies extending the effort required.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'post-quantum-migration-milestones-come-first-before',
    question:
      "What post-quantum migration milestones come first before NIST IR 8547's 2030 and 2035 deadlines?",
    answer: [
      'NIST IR 8547 and CISA advise beginning with a cryptographic inventory, a migration roadmap, risk assessments, vendor engagement, and early deployments of post-quantum products.',
      'A cryptographic inventory identifies where systems and assets rely on quantum-vulnerable public-key algorithms such as RSA and elliptic curve cryptography.',
      'Next, NIST IR 8547 notes that systems protecting long-term confidential data warrant the earliest transitions because adversaries can collect encrypted data today for future decryption.',
      'NIST also identifies TLS, the protocol securing network traffic, as an early priority for quantum-resistant key exchange ahead of 2030 deprecation and 2035 disallowance.',
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'biggest-mistakes-companies-make-rushing-post-quantum',
    question: 'What are the biggest mistakes companies make when rushing a post-quantum migration?',
    answer: [
      'Rushing a migration to post-quantum cryptography, or quantum-resistant encryption, risks outages, broken interoperability, weak configurations, and compatibility problems.',
      'The UK National Cyber Security Centre warns against deploying draft standards, building custom implementations, or skipping rollback plans and verification tests.',
      'The White House Office of Management and Budget notes that migrating one system before its connected partners can break encrypted tunnels and disrupt operations.',
      'CISA, NSA, and NIST caution that discovery tools can miss embedded vendor cryptography, while the NCSC stresses planning cryptographic agility, meaning easy algorithm updates.',
    ],
  },
]
