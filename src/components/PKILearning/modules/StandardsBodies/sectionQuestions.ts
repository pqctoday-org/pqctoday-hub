// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'app-pages-guide',
    id: 'hsm-vendors-support-ml-kem-ml-dsa',
    question:
      'Why do HSM vendors support ML-KEM and ML-DSA before holding FIPS 140-3 CMVP module validation?',
    answer: [
      'Hardware security module (HSM) vendors can ship post-quantum firmware early because full FIPS 140-3 module validation is a separate, slower step than algorithm support.',
      'NIST approved FIPS 203 for ML-KEM key encapsulation and FIPS 204 for ML-DSA digital signatures only in August 2024.',
      'NIST states that approved algorithms must first pass Cryptographic Algorithm Validation Program (CAVP) testing before a module can even enter Cryptographic Module Validation Program (CMVP) review.',
      'CMVP review then adds substantial wait time, averaging 348 days across the last 30 validations reported by NIST in January 2026.',
    ],
  },
  {
    section: 'app-pages-guide',
    id: 'teams-track-new-rfcs-nist-special-publications',
    question:
      'How can teams track new RFCs, NIST Special Publications, and BSI updates without reading mailing lists?',
    answer: [
      'Standards bodies publish automated feeds and email alerts so teams can track new documents without monitoring mailing lists full-time.',
      'The RFC Editor provides RSS and Atom feeds for newly published Requests for Comments (RFCs), while NIST offers email updates plus RSS, Atom, and JSON feeds.',
      "Germany's BSI offers RSS feeds that check for new content automatically and schedules regular TR-02102 cryptography guideline updates, with the next due early 2027.",
    ],
  },
  {
    section: 'app-pages-guide',
    id: 'questions-i-ask-vendor-claiming-nist-post',
    question: 'What questions should I ask a vendor claiming NIST post-quantum compliance?',
    answer: [
      'NIST advises asking any vendor claiming FIPS 140 compliance for the validation certificate number of its cryptographic module, the tested component that performs encryption.',
      "Buyers can check whether that certificate is active rather than historical, and read the module's security policy to confirm how it operates in approved mode.",
      "If a vendor lacks validation under NIST's Cryptographic Module Validation Program, GSA states it should demonstrate how its post-quantum implementation meets those certification requirements.",
      'CISA also publishes vendor-neutral questions to check whether a vendor understands quantum risks, is transparent about its cryptography, and supports a timely post-quantum transition.',
    ],
  },
  {
    section: 'global-regional',
    id: 'standards-documents-support-post-quantum-migration-roadmap',
    question:
      'Which standards documents can support a post-quantum migration roadmap for auditors?',
    answer: [
      "The relevant documents depend on jurisdiction, starting with NIST's three foundational post-quantum standards, FIPS 203, FIPS 204, and FIPS 205, alongside NIST IR 8547.",
      'NIST IR 8547 outlines the transition from quantum-vulnerable algorithms, while the joint CISA, NSA, and NIST factsheet guides creating a quantum-readiness roadmap, inventory, and risk assessment.',
      'Organizations under European Union rules can also cite the EU Coordinated Implementation Roadmap, whose migration steps support compliance with cybersecurity regulations such as the NIS2 Directive.',
    ],
  },
  {
    section: 'global-regional',
    id: 'etsis-post-quantum-cryptography-standards-differ-from',
    question:
      "How do ETSI's post-quantum cryptography standards differ from its Quantum Key Distribution standards?",
    answer: [
      'ETSI develops these standards in separate groups, with TC CYBER QSC standardizing mathematical post-quantum cryptography and its Quantum Key Distribution group standardizing physics-based optical key sharing.',
      "ETSI's Quantum-Safe Cryptography working group (TC CYBER QSC) standardizes post-quantum cryptographic methods, including quantum-safe hybrid key establishment mechanisms and analyses of symmetric cryptography.",
      "By contrast, ETSI's Quantum Key Distribution standards cover optical components, interfaces, and security requirements for generating shared secret keys using the quantum properties of optical signals.",
      'ETSI states that Quantum Key Distribution complements post-quantum algorithms by letting parties share digital keys privately without relying on computational complexity.',
    ],
  },
  {
    section: 'global-regional',
    id: 'bsi-anssi-they-work-alongside-enisa',
    question: 'Who are BSI and ANSSI, and how do they work alongside ENISA?',
    answer: [
      "BSI is Germany's Federal Office for Information Security and ANSSI is France's National Cybersecurity Agency, while ENISA is the European Union Agency for Cybersecurity.",
      'ENISA works at the European Union level to achieve a high common level of cybersecurity and drafts EU-wide cybersecurity certification schemes in cooperation with Member States.',
      'BSI and ANSSI represent their countries in the European Cybersecurity Certification Group, which advises the European Commission and assists ENISA in preparing candidate certification schemes.',
      'Under the EU Cybersecurity Act, designated national cybersecurity certification authorities supervise, certify, and monitor EU cybersecurity certification at the national level while exchanging information across Europe.',
    ],
  },
  {
    section: 'gov-vs-nongov',
    id: 'nists-multi-round-selection-process-work-chooses',
    question:
      "How does NIST's multi-round selection process work, and who chooses the winning algorithms?",
    answer: [
      'There is no public vote because an internal panel of NIST employees makes the final selections and publishes its technical rationale.',
      'NIST opens a call for candidate algorithms, posts complete submissions for public review, and narrows the field across successive evaluation rounds.',
      'In each round, NIST weighs cryptanalysis, meaning mathematical testing for weaknesses, alongside performance results, conference workshops, and public comments.',
    ],
  },
  {
    section: 'gov-vs-nongov',
    id: 'public-trust-nists-post-quantum-standards-after',
    question:
      "Can the public trust NIST's post-quantum standards after the Dual_EC_DRBG backdoor scandal?",
    answer: [
      'Public trust in NIST post-quantum standards rests on major transparency reforms that NIST adopted after removing Dual_EC_DRBG from its random number guidance.',
      'Dual_EC_DRBG was a random number generator that NIST withdrew in 2014 after public concern over a suspected weakness prompted a full process review.',
      'In NISTIR 7977, NIST committed to independent decisions, public documentation of algorithm provenance, meaning where designs come from, and public acknowledgment of agency contributions.',
      'NIST then ran its post-quantum process openly, posting outside candidate submissions for worldwide review and publishing detailed rationale reports for its selections.',
    ],
  },
  {
    section: 'gov-vs-nongov',
    id: 'cryptographers-value-open-public-competitions-choosing-encry',
    question:
      'Why do cryptographers value open public competitions when choosing an encryption standard?',
    answer: [
      'Open public competitions focus cryptographers worldwide on testing candidate algorithms through cryptanalysis, meaning mathematical analysis for flaws, before any standard is deployed.',
      "During NIST's third post-quantum round, public attacks dramatically reduced the security of candidates like GeMSS and led NIST to eliminate them before standardization.",
      'Open processes also build public trust, guard against improper influence, and let reviewers compare candidates transparently on both security and computational performance.',
    ],
  },
  {
    section: 'gov-vs-nongov',
    id: 'patent-issues-slow-down-nists-post-quantum',
    question:
      "Why did patent issues slow down NIST's post-quantum work, and could a company still sue over ML-KEM?",
    answer: [
      "Third-party patents became a factor in NIST's third round, so NIST negotiated licensing agreements for Kyber, the shared-key algorithm later named ML-KEM.",
      'NIST negotiated two royalty-free agreements in which those patent holders suspended enforcement against anyone implementing or using the standardized algorithm.',
      "A company could still sue over ML-KEM, because NIST's FIPS 203 standard warns that unknown United States or foreign patents may still cover implementations.",
    ],
  },
  {
    section: 'gov-vs-nongov',
    id: 'you-need-paid-corporate-membership-join-ietf',
    question:
      'Do you need a paid corporate membership to join IETF or ETSI post-quantum working groups?',
    answer: [
      'No paid membership is needed for the IETF, while ETSI requires paid organizational membership to join its Technical Committees and vote on standards.',
      'The IETF has no membership at all, so anyone can join working group mailing lists for free, and meeting registration fees have options to remove barriers.',
      'At ETSI, working groups and Technical Committees are made up of member representatives, and full and associate members vote on adopting ETSI standards.',
      'ETSI sets annual membership fees by organization type, location, and economic criteria, though non-members can join some focused Industry Specification Groups.',
    ],
  },
  {
    section: 'gov-vs-nongov',
    id: 'individual-developer-researcher-join-ietf-mailing-lists',
    question:
      'How can an individual developer or researcher join IETF mailing lists or NIST public comment periods?',
    answer: [
      "Any individual developer or researcher can participate directly by subscribing to public IETF working group mailing lists and joining NIST's open post-quantum channels.",
      'Most IETF mailing lists let anyone subscribe, read public archives, review draft documents, and post feedback without needing corporate backing.',
      'In IETF working groups that use GitHub, individuals can also use issue tracking and pull requests, meaning proposed text edits, to contribute technical and editorial changes.',
      'At NIST, anyone can subscribe to the pqc-forum mailing list to discuss post-quantum algorithms and submit feedback on public drafts listed for comment.',
    ],
  },
  {
    section: 'gov-vs-nongov',
    id: 'take-nearly-ten-years-turn-post-quantum',
    question:
      'Why does it take nearly ten years to turn a post-quantum math paper into a finished standard?',
    answer: [
      "NIST's first three finalized post-quantum standards took eight years because candidate algorithms had to survive multiple rounds of public security testing, implementation review, and formal drafting.",
      'After releasing 69 candidate algorithms, NIST invited cryptographers worldwide to analyze and try to crack them across multiple rounds, narrowing the field.',
      'NIST encouraged cryptographers to test how candidates work on large computers, smartphones and low-power devices, and gathered public comments throughout the process.',
      'Even after formal standards are published, NIST notes that integrating new algorithms into everyday products, services, and information systems historically takes another 10 to 20 years.',
    ],
  },
  {
    section: 'gov-vs-nongov',
    id: 'iso-iec-standards-cost-money-while-nist',
    question: 'Why do ISO/IEC standards cost money while NIST FIPS and IETF RFCs are free?',
    answer: [
      'ISO and IEC charge for standards because ISO is a non-governmental federation of national standards bodies that funds work through copyrighted standard sales.',
      'By contrast, NIST is a US federal government agency whose employee-written publications, including Federal Information Processing Standards (FIPS), carry no US copyright protection.',
      'The IETF funds its operations through the Internet Society, hosts, sponsors, and meeting fees, keeping its Request for Comments (RFC) specifications free to download.',
    ],
  },
  {
    section: 'gov-vs-nongov',
    id: 'split-us-pure-pqc-guidance-european-hybrid',
    question:
      'Does the split between US pure-PQC guidance and European hybrid mandates fragment the internet?',
    answer: [
      'Divergence between US application-led post-quantum guidance and European hybrid requirements, which combine classical and post-quantum algorithms, causes friction without splitting the internet.',
      'Transport Layer Security (TLS 1.3) and Secure Shell (SSH) avoid network fragmentation by negotiating hybrid key exchange methods within their existing handshake mechanisms.',
      'Friction still arises in X.509 digital certificates, where composite algorithms break compatibility with legacy systems, and in constrained devices facing larger messages, latency, and fragmentation.',
      'RFC 9958 notes that traditional cryptography is already fragmented by jurisdiction, and RFC 10073 highlights composite algorithms for bridging regions with non-intersecting cryptographic requirements.',
    ],
  },
  {
    section: 'ietf-process',
    id: 'practical-difference-cnsa-2-0-nist-fips',
    question: 'What is the practical difference between CNSA 2.0 and NIST FIPS 203, 204, and 205?',
    answer: [
      "NSA's Commercial National Security Algorithm Suite 2.0 (CNSA 2.0) narrows NIST's post-quantum standards to the highest security parameter sets and excludes stateless hash-based signatures.",
      'NIST FIPS 203 approves ML-KEM-512, ML-KEM-768, and ML-KEM-1024, and FIPS 204 approves ML-DSA-44, ML-DSA-65, and ML-DSA-87, whereas CNSA 2.0 selects only ML-KEM-1024 and ML-DSA-87.',
      "Instead of NIST's stateless SLH-DSA from FIPS 205, CNSA 2.0 allows stateful hash-based signatures LMS and XMSS for specific roles such as firmware and software signing.",
    ],
  },
  {
    section: 'ietf-process',
    id: 'ietf-debate-composite-signatures-versus-dual-signatures',
    question: 'Why did the IETF debate composite signatures versus dual signatures for so long?',
    answer: [
      'The IETF debated composite signatures versus separate dual signatures because they trade strict combined security against backward compatibility with legacy verifiers, leading IETF to standardize both.',
      'Composite signatures bundle two algorithms under one Object Identifier (OID) so both verify together, which helps stop component signatures being removed and reused out of context.',
      'Separate dual certificates, as in RFC 9763, let legacy systems verify classical keys alone, though RFC 9958 warns attackers can split or recombine separate certificates.',
      'Because composite algorithms explicitly break application backward compatibility while non-composite approaches trade away strict combined enforcement, the IETF published both RFC 9763 and RFC 10073.',
    ],
  },
  {
    section: 'ietf-process',
    id: 'engineering-teams-implement-today-ietf-draft-keeps',
    question: 'What should engineering teams implement today when an IETF draft keeps changing?',
    answer: [
      'Composite ML-DSA is no longer a moving draft, as the IETF published Standards Track RFC 10073 for X.509 certificates and RFC 10082 for CMS signed messages.',
      'For other evolving proposals, the IETF process tracks maturity from Internet-Drafts through Working Group adoption and Working Group Last Call before final approval as an RFC.',
      'Under RFC 2026, an Internet-Draft left unchanged for more than six months without approval is removed from the directory, so treat drafts as work in progress.',
      'RFC 9958 recommends cryptographic agility, the ability to swap algorithms without rebuilding systems, and advises developers to replace hard-coded algorithms with configuration-driven choices.',
    ],
  },
  {
    section: 'ietf-process',
    id: 'ietf-internet-draft-become-official-rfc-engineers',
    question:
      'How does an IETF Internet-Draft become an official RFC, and how can engineers tell if a draft is stable?',
    answer: [
      'An Internet-Draft (a working proposal) becomes an official Request for Comments (RFC) through working group adoption, two last calls, leadership approval, and RFC Editor publication.',
      'After a working group adopts and revises the draft, its chairs hold a Working Group Last Call to confirm rough consensus among participants.',
      'Next, an Area Director opens an IETF-wide Last Call, and the Internet Engineering Steering Group (IESG) approves the draft before handing it to the RFC Editor.',
      'Engineers gauge stability by checking working group adoption, last call or IESG approval, early codepoint (protocol number) allocations from IANA, and hackathon implementation testing.',
    ],
  },
  {
    section: 'ietf-process',
    id: 'mean-ietf-post-quantum-specification-still-internet',
    question:
      'What does it mean when an IETF post-quantum specification is still an Internet-Draft and not an RFC?',
    answer: [
      'An Internet-Draft is a temporary working document with no formal status that can be changed or removed at any time.',
      'If an Internet-Draft remains unchanged for more than six months without publication approval, the Internet Engineering Task Force removes it from its directory.',
      'IETF rules state that an Internet-Draft is not a published specification, and should be referenced only as a work in progress until published as an RFC.',
      'Unlike a draft, once an RFC is published, it is never changed, making it a permanent archival reference for long-term interoperability.',
    ],
  },
  {
    section: 'ietf-process',
    id: 'ietf-idea-move-from-mailing-list-discussion',
    question:
      'How does an IETF idea move from a mailing list discussion to an official RFC adopted by browsers and servers?',
    answer: [
      'An idea begins as an Internet-Draft (a working proposal) adopted by a working group, where participants debate it on the mailing list and revise it repeatedly.',
      'Working groups advance drafts using rough consensus, meaning broad agreement after addressing objections, and running code, meaning working software that tests the design.',
      'After Working Group Last Call and an IETF-wide Last Call, the Internet Engineering Steering Group (IESG) approves the draft for RFC Editor publication.',
      'Once published as an official Request for Comments (RFC), browser and server software developers decide voluntarily whether to implement and adopt the specification.',
    ],
  },
  {
    section: 'ietf-process',
    id: 'standards-groups-coordinate-test-vectors-object-identifiers',
    question:
      'How do standards groups coordinate test vectors and object identifiers so products from different vendors work together?',
    answer: [
      'Standards bodies coordinate shared numeric identifiers, protocol registries, and test data so products from different vendors interoperate reliably.',
      "NIST's Computer Security Objects Register registers numeric object identifiers (OIDs) for NIST-approved algorithms, and IETF standards such as RFC 9881 reference those exact OIDs.",
      'In coordination with the IETF, the Internet Assigned Numbers Authority (IANA) maintains authoritative registries of protocol codes and numbers so implementations avoid conflicting values.',
      'To check cross-vendor compatibility, NIST provides algorithm validation testing, RFCs such as RFC 10073 publish known-answer test vectors (sample inputs and outputs), and developers collaborate at IETF Hackathons.',
    ],
  },
  {
    section: 'ietf-process',
    id: 'organizations-wait-ietf-finalize-post-quantum-certificate',
    question:
      'Should organizations wait for the IETF to finalize its post-quantum certificate RFCs before upgrading an internal PKI?',
    answer: [
      'The UK NCSC says organisations should already be preparing for migration to post-quantum cryptography, so do not wait to start planning your internal public key infrastructure (PKI).',
      'Core IETF post-quantum certificate standards are already published, including RFC 9881 for ML-DSA certificates and RFC 10073 for composite hybrid ML-DSA certificates.',
      'IETF RFC 9958 recommends building a cryptographic inventory, evaluating cryptographic agility (the ability to swap algorithms cleanly), and prototyping post-quantum signature integration early.',
      'Because certificate changes affect certification authorities, hardware security modules, and trust anchors, the UK NCSC also advises keeping migration plans flexible as products and standards mature.',
    ],
  },
  {
    section: 'ietf-process',
    id: 'difference-nist-fips-standard-ietf-rfc-etsi',
    question:
      'What is the difference between a NIST FIPS standard, an IETF RFC, and an ETSI Technical Report?',
    answer: [
      'These three documents differ in who issues them and whether they set formal requirements or only share background information.',
      'NIST publishes a Federal Information Processing Standard, or FIPS, as a formal standard for United States federal departments and agencies.',
      'The IETF publishes Internet protocol specifications as RFCs, which can be formal Internet Standards or Informational documents that carry no community consensus.',
      'ETSI uses a Technical Report for explanatory material, whereas an ETSI Technical Specification sets technical requirements.',
    ],
  },
  {
    section: 'three-roles',
    id: 'using-finalized-nist-fips-post-quantum-algorithm',
    question:
      'Does using a finalized NIST FIPS post-quantum algorithm guarantee a product is safe from quantum attacks?',
    answer: [
      'No, adopting a finalized NIST post-quantum algorithm does not by itself guarantee that a product is safe from quantum attacks.',
      'RFC 9958 notes that attackers can exploit implementation flaws with ordinary computers, and that power analysis attacks have been shown against post-quantum implementations.',
      'Security also depends on choosing strong parameter sets, meaning key and security sizes, and validating algorithm code and modules through NIST programs like CAVP and CMVP.',
      'The UK National Cyber Security Centre adds that misconfigured protocols can weaken security if systems silently fall back to traditional cryptography.',
    ],
  },
  {
    section: 'three-roles',
    id: 'happens-serious-flaw-side-channel-bug-found',
    question:
      'What happens if a serious flaw or side-channel bug is found in a published standard?',
    answer: [
      'The response depends on whether the problem lies in the written standard itself or in a vendor product that implements it.',
      'For specification flaws, the IETF posts errata, meaning error notes, or publishes a replacing RFC, while NIST can deprecate or withdraw weakened standards.',
      "For implementation or side-channel bugs in a product, NIST's validation program recommends patching the software quickly and then submitting the updated module for expedited revalidation.",
      'RFC 9958 recommends cryptographic agility, meaning the ability to swap algorithms cleanly, so organizations can adopt stronger standards when new attacks emerge.',
    ],
  },
  {
    section: 'three-roles',
    id: 'adopting-post-quantum-cryptographic-standard-not-as',
    question:
      'Why is adopting a post-quantum cryptographic standard not as simple as flipping a configuration switch?',
    answer: [
      'Adopting post-quantum cryptography can take major engineering work because these algorithms are not necessarily drop-in replacements for traditional public-key methods.',
      'RFC 9958 explains that post-quantum keys, ciphertexts, and signatures are generally larger, which can raise handshake delays, increase energy use, and require packet fragmentation logic.',
      'RFC 9958 also notes that migrating to post-quantum signatures involves broader updates to certificates, certification authorities, trust anchors, and hardware security modules.',
      'The UK National Cyber Security Centre adds that teams need extensive testing of upgraded libraries, modules, and service interoperability before rollout.',
    ],
  },
  {
    section: 'global-regional',
    id: 'anssis-security-visas-eu-common-criteria-scheme',
    question:
      "How do ANSSI's security visas and the EU Common Criteria scheme handle post-quantum products?",
    answer: [
      "ANSSI's security visas generally require hybrid mode, which pairs a classical algorithm with a quantum-resistant one, and the EU Common Criteria scheme's guidance recommends it.",
      "In ANSSI's second evaluation phase, security visa assessments analyze all classical and post-quantum algorithms with mandatory hybridization and can recognize post-quantum protection in the report.",
      'For these visas, ANSSI requires hybrid mode for final products except for signatures built from hash functions, while platform products need a test hybrid mode and hybrid user guidance.',
      'Under the EU Common Criteria scheme, the December 2026 Agreed Cryptographic Mechanisms list accepted post-quantum algorithms for evaluators and recommend rolling them out in hybrid mode.',
    ],
  },
  {
    section: 'global-regional',
    id: 'milestones-eus-coordinated-pqc-roadmap-set-through',
    question: "What milestones does the EU's coordinated PQC roadmap set through 2030 and 2035?",
    answer: [
      "The EU Coordinated Implementation Roadmap recommends three phased milestones, at the end of 2026, 2030, and 2035, based on each system's risk level.",
      'By the end of 2026, all member states are expected to establish national roadmaps, complete initial preparation steps, and start planning and pilots.',
      'By the end of 2030, high-risk systems should finish moving to post-quantum cryptography, with quantum-safe upgrades enabled by default.',
      'By the end of 2035, medium-risk systems and as many low-risk systems as feasible should finish migrating, while critical infrastructure follows risk-based priorities.',
    ],
  },
  {
    section: 'global-regional',
    id: 'bsi-anssi-expect-organizations-have-finished-now',
    question:
      'What do BSI and ANSSI expect organizations to have finished now under the EU roadmap?',
    answer: [
      'At the end of 2026, the EU transition roadmap expects initial preparation steps to be finished and planning and pilots to be underway for high-risk and medium-risk systems.',
      'Under the EU roadmap, public administrations and critical infrastructure providers should build cryptographic inventories listing their keys and algorithms, map dependencies, involve suppliers, and assess quantum risk.',
      "Germany's BSI expects organizations to complete their initial preparation, planning, and first cryptographic inventory by the end of 2026 and begin their first transition steps.",
      "France's ANSSI likewise encourages organizations to add quantum threats to their risk analysis and prototype hybrid classical and post-quantum solutions for products used after 2030.",
    ],
  },
  {
    section: 'global-regional',
    id: 'eu-coordinated-implementation-roadmap-deadlines-compare-us',
    question:
      'How do EU Coordinated Implementation Roadmap deadlines compare with US CNSA 2.0 timelines?',
    answer: [
      "US CNSA 2.0, the suite for National Security Systems, requires contract compliance in 2027 and full compliance by 2031, earlier than the EU roadmap's 2035 endpoint.",
      'Starting January 1, 2027, US National Security System contracts must require products to implement post-quantum cryptography or be updateable to do so.',
      'By contrast, the EU roadmap sets the end of 2026 for national plans and pilots, the end of 2030 for high-risk systems, and 2035 for remaining systems.',
      "The EU's 2035 endpoint matches NIST's overall target for completing federal migration, while CNSA 2.0 requires National Security Systems to be fully compliant by 2031.",
    ],
  },
  {
    section: 'global-regional',
    id: 'bsi-anssi-uk-ncsc-differ-hybrid-schemes',
    question: 'How do BSI, ANSSI, and the UK NCSC differ on hybrid schemes versus pure PQC?',
    answer: [
      "Germany's BSI and France's ANSSI both recommend hybrid schemes pairing classical and post-quantum algorithms, while the UK NCSC treats hybrids only as an optional interim step.",
      'BSI TR-02102-1 recommends hybrid mode for key agreement and signatures, allowing standalone use only in principle for signatures built from hash functions when implementation security is carefully handled.',
      'ANSSI likewise makes hybridization mandatory in its current phase except for hash-based signatures, and expects optional standalone post-quantum cryptography probably not earlier than 2030.',
      'By contrast, the UK NCSC recommends both hybrid and pure post-quantum TLS connection options and prefers a single move to fully post-quantum public key infrastructure over hybrid certificates.',
    ],
  },
  {
    section: 'global-regional',
    id: 'european-vendors-highlight-frodokem-classic-mceliece',
    question: 'Why do European vendors highlight FrodoKEM and Classic McEliece?',
    answer: [
      'European agencies endorse FrodoKEM and Classic McEliece as conservative backups to structured lattices, which use extra mathematical patterns for speed.',
      "Germany's BSI considers both conservative, because FrodoKEM uses unstructured lattices and Classic McEliece relies on a thoroughly analysed code-based design about as old as RSA.",
      "France's ANSSI also encourages FrodoKEM for high-security applications because future attacks might exploit the lattice structure used in ML-KEM, formerly Kyber.",
      'The Classic McEliece team states that ISO standardized its scheme in June 2026, which supports vendors targeting European guidance.',
    ],
  },
  {
    section: 'global-regional',
    id: 'bsi-anssi-beyond-nist-algorithm-selection',
    question: 'What do BSI and ANSSI do beyond NIST algorithm selection?',
    answer: [
      "BSI and ANSSI add transition timelines, hybrid deployment rules, extra conservative algorithm endorsements, and national product certification on top of NIST's standards.",
      'Both agencies co-authored European transition guidance setting a 2030 target for sensitive data and recommending hybrid mode, which pairs classical and post-quantum schemes.',
      "Germany's BSI reviews its technical guidelines annually, recommends conservative schemes like FrodoKEM and Classic McEliece alongside ML-KEM, and certifies IT products and systems.",
      "France's ANSSI runs a phased roadmap for French security visas, requiring hybrid post-quantum protection in evaluated end products while also encouraging FrodoKEM.",
    ],
  },
  {
    section: 'global-regional',
    id: 'early-kyber-768-prototypes-stop-interoperating-openssl',
    question: 'Why did early Kyber-768 prototypes stop interoperating with OpenSSL and browsers?',
    answer: [
      "Early Kyber-768 prototypes stopped interoperating because NIST changed the algorithm's input and output behavior when finalizing Round 3 CRYSTALS-Kyber into FIPS 203 ML-KEM.",
      'FIPS 203 changed shared secret derivation, added explicit input checks, and added domain separation, tagging inputs so saved seeds cannot cross security levels.',
      'Google states that these final ML-KEM changes broke compatibility with earlier Kyber, so Chrome 131 switched to a new TLS codepoint and dropped Kyber.',
      'OpenSSL 3.5 also implemented finalized FIPS 203 ML-KEM rather than pre-standard Kyber, leaving early Kyber-768 prototypes unable to interoperate.',
    ],
  },
  {
    section: 'global-regional',
    id: 'nist-change-round-3-kyber-dilithium-fips',
    question: 'Why did NIST change Round 3 Kyber and Dilithium in FIPS 203 and 204?',
    answer: [
      'NIST modified Round 3 Kyber and Dilithium before finalizing FIPS 203 and FIPS 204 to fix a security flaw, act on public comments, and prevent key misuse.',
      'In FIPS 203, NIST added explicit input validation and domain separation, tagging inputs so a saved key seed for one security level cannot cross levels.',
      'In FIPS 204, NIST increased hash lengths to fix a Round 3 collision flaw, restored a malformed-input check, and separated direct and pre-hashed signing.',
      'Because NIST revised the draft specifications after public comment, pre-standard Kyber and Dilithium implementations are not compatible with final ML-KEM and ML-DSA.',
    ],
  },
  {
    section: 'global-regional',
    id: 'bsi-anssi-insist-hybrid-mode-while-nist',
    question:
      'Why do BSI and ANSSI insist on hybrid mode while NIST and CNSA 2.0 allow pure post-quantum?',
    answer: [
      'European agencies prioritize hedging against undiscovered flaws in newer algorithms, while US frameworks allow standalone post-quantum cryptography to avoid extra complexity.',
      "France's ANSSI will not endorse a direct drop-in replacement yet because post-quantum cryptography remains immature, so hybrid mode pairs classical assurance with quantum resistance.",
      "A paper presented at a 2025 NIST workshop notes that Germany's BSI likewise calls for post-quantum cryptography only in hybrid solutions.",
      "NIST allows hybrids without requiring them because hybrids add implementation complexity and costs, and NSA's CNSA 2.0 TLS profile uses standalone ML-KEM-1024 and ML-DSA-87.",
    ],
  },
  {
    section: 'global-regional',
    id: 'long-after-nist-fips-iso-iec-typically',
    question:
      'How long after a NIST FIPS does ISO/IEC typically publish an ISO/IEC 18033 or 14888 update?',
    answer: [
      'Two recent additions to ISO/IEC 18033 and 14888 followed the matching NIST publications by about two and four years.',
      'ISO assigns all standards projects a standard timeframe of 36 months and allows a one-year extension for International Standards.',
      'ISO/IEC 18033-2 Amendment 2 was published in June 2026, nearly two years after NIST published ML-KEM in August 2024.',
      'Similarly, ISO/IEC 14888-4 for stateful hash-based signatures was published in June 2024, almost four years after NIST published SP 800-208 in October 2020.',
    ],
  },
  {
    section: 'global-regional',
    id: 'iso-iec-turn-nist-algorithm-into-international',
    question:
      'How does ISO/IEC turn a NIST algorithm into an international standard, and why does national-body voting take so long?',
    answer: [
      'ISO/IEC turns an algorithm into an international standard through multi-stage ballots where national member bodies review, comment on, and vote on drafts.',
      'A project moves from a New Work Item Proposal and Working Draft to Committee Draft, Draft International Standard, and Final Draft International Standard stages.',
      'Ballots add months because all ISO members get 12 weeks to vote and comment on a Draft International Standard, plus 6 weeks for final approval.',
      'Working groups also meet to answer every comment and resolve technical changes across countries, so ISO assigns projects 36 months with a possible one-year extension.',
    ],
  },
  {
    section: 'global-regional',
    id: 'there-so-many-separate-standards-bodies-working',
    question:
      'Why are there so many separate standards bodies working on post-quantum cryptography instead of one global authority?',
    answer: [
      'No single global authority handles post-quantum cryptography because different bodies specialize in separate technical layers and governments keep independent national security authority.',
      'NIST standardizes the underlying mathematical algorithms, while the Internet Engineering Task Force updates internet security protocols such as TLS and IPsec to use them.',
      'Regional bodies such as the European Telecommunications Standards Institute (ETSI) produce separate migration and deployment guidance for networks and organizations.',
      'Meanwhile, national governments keep separate legal mandates, as NIST covers non-national security federal systems while the NSA approves algorithms for classified systems.',
    ],
  },
  {
    section: 'global-regional',
    id: 'nist-u-s-agency-shape-global-encryption',
    question: 'What is NIST, and why does a U.S. agency shape global encryption rules?',
    answer: [
      'The National Institute of Standards and Technology (NIST) is a U.S. Department of Commerce agency that develops Federal Information Processing Standards (FIPS) for federal computer systems.',
      'NIST built its post-quantum standards through an open international process, assessing 82 algorithm proposals from 25 countries with help from global cryptographers.',
      'Private companies with U.S. government contracts must follow federal security law mandating FIPS, while many other private organizations adopt those standards voluntarily.',
      'Security protocol standards bodies then incorporate NIST algorithms into global internet specifications, and the UK cyber agency expects major commercial products and services to transition.',
    ],
  },
  {
    section: 'global-regional',
    id: 'nist-finalize-hqc-backup-kem-additional-digital',
    question:
      'When will NIST finalize the HQC backup KEM and the additional digital signature standards?',
    answer: [
      'NIST said in March 2025 that it expects a finalized standard in 2027 for HQC, its backup key-encapsulation mechanism (KEM) for establishing shared keys.',
      'NIST selected HQC in March 2025, planned a draft standard about a year later, and confirmed in October 2026 that the HQC-KEM standard remains under development.',
      'For the additional digital signature on-ramp competition, NIST selected nine candidates in May 2026 to advance to the third round of evaluation.',
      'NIST expects this third evaluation phase to last approximately two years, and it has not yet announced a final publication date for those signature standards.',
    ],
  },
  {
    section: 'global-regional',
    id: 'kyber-patent-disputes-affect-nist-standardization-could',
    question:
      'How did Kyber patent disputes affect NIST standardization, and could patent issues hit HQC or other candidates?',
    answer: [
      "Third-party patents could have changed NIST's choice, because NIST said it might select NTRU instead of Kyber if agreements were not signed by the end of 2022.",
      'To keep Kyber free to use, NIST entered into two royalty-free patent license agreements barring enforcement against implementers or end-users of the algorithm.',
      'For HQC, submitters disclosed two potentially relevant patents, and the patent owner committed to grant worldwide, non-exclusive licenses without compensation for implementing the standard.',
      'NIST asks submitters of additional signature candidates to disclose known patents, but not signed statements from third-party patent holders, so some risk remains.',
    ],
  },
  {
    section: 'global-regional',
    id: 'nist-ietf-iso-etsi-avoid-incompatible-wire',
    question:
      'How do NIST, IETF, ISO, and ETSI avoid incompatible wire formats and object identifiers?',
    answer: [
      'Standards bodies avoid incompatible formats through formal liaison relationships, overlapping experts working across groups, shared identifier registries, and direct references to NIST specifications.',
      "The IETF uses liaison relationships to prevent duplicated work and notes that the best coordination happens when experts participate directly in each other's working groups.",
      "NIST's Computer Security Objects Register assigns official object identifiers, which are unique numeric labels for algorithms, while avoiding duplicate assignments when an external identifier already exists.",
      'Protocol specifications like RFC 9881 reference NIST standards and those registered identifiers, while the Internet Assigned Numbers Authority (IANA) maintains public registries for internet protocol codes.',
    ],
  },
  {
    section: 'global-regional',
    id: 'etsi-3gpp-post-quantum-security-mobile-telecom',
    question: 'What do ETSI and 3GPP do for post-quantum security in mobile and telecom networks?',
    answer: [
      '3GPP handles security and privacy across mobile generations from 5G to 6G, while ETSI publishes quantum-safe cryptographic specifications and migration guidance for telecom systems.',
      'Through TR 33.938, 3GPP catalogued 5G cryptographic protocols, including TLS for network interfaces, digital certificates, and elliptic-curve encryption called ECIES that protects subscriber identities.',
      'That 3GPP inventory does not set post-quantum replacements or propose solutions; it only lists the cryptography that 5G specifications use today.',
      'Meanwhile, ETSI TS 103 744 specifies how to combine classical elliptic-curve key exchanges with quantum-safe key-encapsulation mechanisms, while ETSI TR 103 619 gives migration guidance.',
    ],
  },
  {
    section: 'global-regional',
    id: 'one-tls-pki-architecture-satisfy-nist-bsi',
    question: 'How can one TLS and PKI architecture satisfy NIST, BSI, and ANSSI together?',
    answer: [
      'A shared architecture uses hybrid cryptography, which pairs classical and post-quantum algorithms, for both TLS 1.3 key exchange and digital certificates.',
      "For TLS 1.3 key exchange, NIST's FIPS 140-3 guidance can accept RFC 10024 hybrid groups like SecP256r1MLKEM768 and SecP384r1MLKEM1024, which BSI also said it intends to recommend.",
      'ANSSI also defines hybridization as combining post-quantum algorithms with well-studied classical asymmetric cryptography based on factoring or discrete logarithms.',
      'For certificates, RFC 10073 defines composite signatures combining ML-DSA with classical algorithms into one signature algorithm, and NIST accommodates dual signatures in FIPS 140 validation.',
    ],
  },
  {
    section: 'gov-vs-nongov',
    id: 'happens-company-misses-national-agencys-post-quantum',
    question: "What happens if a company misses a national agency's post-quantum migration target?",
    answer: [
      "Missing voluntary agency targets like those from the UK NCSC or Germany's BSI brings no direct statutory penalty alone, because those documents are non-binding recommendations.",
      'BSI states that products seeking formal conformity or government approval must prove security through Common Criteria security certificates or similar BSI mechanisms.',
      'When cryptography rules connect to binding laws like the EU NIS2 cybersecurity directive, national authorities can run security audits and issue binding orders.',
      'Under NIS2, fines for essential entities can reach a maximum of at least 10 million euros or two percent of worldwide annual turnover, whichever is higher.',
    ],
  },
  {
    section: 'gov-vs-nongov',
    id: 'private-software-company-outside-us-care-about',
    question:
      "Why does a private software company outside the US care about NIST standards or NSA's CNSA 2.0?",
    answer: [
      "Even outside the United States, NIST's post-quantum algorithms are being built into web encryption, cryptography libraries and foreign government guidance.",
      'The UK National Cyber Security Centre states that the most widely used post-quantum algorithms were standardized by NIST in 2024, including ML-KEM, ML-DSA, and SLH-DSA.',
      "The Internet Engineering Task Force adopted NIST's ML-KEM for TLS 1.3 web encryption in RFC 10024, and Google added ML-KEM to its BoringSSL cryptography library.",
      "A US executive order also plans procurement rules for federal contractors, and NSA's CNSA 2.0 lists the algorithms vendors can use for US National Security Systems.",
    ],
  },
  {
    section: 'gov-vs-nongov',
    id: 'happens-during-nist-public-comment-period-outside',
    question:
      'What happens during a NIST public comment period, and do outside comments change the final standard?',
    answer: [
      'Outside comments can lead to concrete changes after NIST publishes a draft Federal Information Processing Standard (FIPS) and invites public feedback.',
      'During the 2023 comment period for draft FIPS 203, 204, and 205, NIST collected dozens of comment sets from government agencies, private companies, academics, and technologists.',
      'NIST reviews every issue, publishes a summary of its responses, and either declines under-tested proposals or revises the final standard.',
      'For FIPS 203, outside feedback led NIST to split functions in its ML-KEM key-exchange algorithm for easier testing, disallow floating-point math, and use byte strings.',
    ],
  },
  {
    section: 'gov-vs-nongov',
    id: 'were-late-round-nist-post-quantum-candidates',
    question:
      'Were late-round NIST post-quantum candidates like SIKE and Rainbow completely broken?',
    answer: [
      "Yes, both Rainbow and SIKE were broken by attacks on ordinary computers late in NIST's evaluation and were dropped before standardization.",
      'During the third round, an attack on the Rainbow digital signature candidate recovered private keys for its lowest security category in about two days on one laptop.',
      'During the fourth round, researchers broke SIKE, a key-exchange candidate based on elliptic-curve maps called isogenies, and its authors acknowledged the break.',
      "Exposing weak designs through multi-year public testing across varied math families is how NIST's competition filters out insecure candidates and builds diverse backup standards.",
    ],
  },
]
