// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'transition-deadlines',
    id: 'happens-active-fips-certificate-nist-deprecates-algorithm',
    question: 'What happens to an active FIPS certificate when NIST deprecates an algorithm?',
    answer: [
      'Under NIST SP 800-131A, a deprecated algorithm may still apply cryptographic protection if the user accepts some security risk, so deprecation alone does not end an active certificate.',
      'Once an algorithm becomes disallowed, it is no longer allowed for applying new cryptographic protection, though legacy use may still permit processing already protected data.',
      "If NIST's transition list sets a Historical date for the algorithm, modules that implement it in approved mode move to the Historical list on that date.",
      'Historical status does not revoke the certificate, though NIST says federal agencies should exclude historical modules from new systems unless vendors revalidate them through an algorithm transition.',
    ],
  },
  {
    section: 'agility-latency',
    id: 'patching-critical-cve-immediately-revoke-fips-cryptographic',
    question:
      'Does patching a critical CVE immediately revoke a FIPS cryptographic module certificate?',
    answer: [
      "Patching a validated module does not revoke the original version's certificate, but the newly patched version is not validated because its changed code has not been tested.",
      'NIST strongly recommends applying security patches to protect systems and data, noting that organizations must rely on their own vulnerability, patch, and risk management programs during the gap.',
      "To restore validation quickly, NIST's Cryptographic Module Validation Program offers an expedited CVE revalidation path for vulnerability fixes that add no new features or cryptography.",
    ],
  },
  {
    section: 'agility-latency',
    id: 'fips-validation-improve-security-only-slow-down',
    question: 'Does FIPS validation improve security or only slow down patches and algorithms?',
    answer: [
      'FIPS 140-3 adds real security checks through independent testing, yet strict validation can still lag behind new algorithms and security patches.',
      'Under NIST FIPS 140-3, accredited laboratories independently test modules for self-tests, key protection, and attack mitigations, though NIST notes conformance alone does not ensure security.',
      'To avoid delayed patches, the FedRAMP Board advises using update streams that carry the latest software fixes regardless of current FIPS validation status.',
      'However, FedRAMP clarifies that new unvalidated algorithms added inside an update stream fall outside the scope of that validated module.',
    ],
  },
  {
    section: 'agility-latency',
    id: 'tradeoffs-certifying-custom-library-rebranding-oem-module',
    question:
      'What are the tradeoffs between certifying a custom library and rebranding an OEM module?',
    answer: [
      'Certifying a custom library preserves full control over code, patches, and algorithms, while rebranding an original equipment manufacturer module trades that control for faster, simpler validation.',
      'SafeLogic states that traditional FIPS 140-3 validations typically take 18 to 30 months, whereas rebranding compresses timelines to 2 to 3 months and reduces engineering burden.',
      'NIST charges $16,000 to $19,000 in review fees for a full submission compared with $2,500 for a rebrand, before private laboratory or licensing costs.',
      'Under NIST rules, a rebrand permits no functional changes and requires written upstream permission defining who controls the codebase, security fixes, and future updates.',
    ],
  },
  {
    section: 'agility-latency',
    id: 'maintenance-effort-compare-across-openssl-wolfcrypt-boringcr',
    question:
      'How does maintenance effort compare across OpenSSL, wolfCrypt, and BoringCrypto FIPS modules?',
    answer: [
      'Maintenance effort differs sharply across these libraries because OpenSSL splits public and paid support, wolfCrypt sells commercial support tiers, and Google does not support external BoringCrypto users.',
      'OpenSSL Corporation states that it publicly discloses vulnerability impacts and pursues base certificate updates, while end-of-life FIPS module fixes require paid Engineering or Enterprise support plans.',
      'wolfSSL states that its annual support packages cost from $2,600 to $50,000, and the top tier includes vulnerability backports and maintenance for releases up to ten years old.',
      'Google states that BoringSSL is not intended for general use, offers no interface stability guarantees, and provides no help using BoringCrypto in a FIPS-compliant way.',
    ],
  },
  {
    section: 'agility-latency',
    id: 'happens-serious-vulnerability-found-certified-cryptographic',
    question:
      'What happens when a serious vulnerability is found in a certified cryptographic product?',
    answer: [
      'A serious flaw triggers mandatory assessment and reporting, can lead to certificate withdrawal or revocation, and requires a full re-evaluation if a major redesign is needed.',
      'Under NIST FIPS 140-3 rules, vendors must address security-relevant vulnerabilities within the module boundary, non-compliant certificates can be revoked, and patched versions remove the flawed version.',
      'Under the European Common Criteria scheme, certificate holders must report impact analyses without undue delay, unfixable flaws require certificate withdrawal, and withdrawn products require public vulnerability disclosure.',
      'When fixing a cryptographic flaw exceeds NIST revalidation limits, the changed product counts as a new module and must undergo full laboratory testing as a fresh submission.',
    ],
  },
  {
    section: 'pqc-impact',
    id: 'compiling-openssl-3-fips-provider-custom-compiler',
    question:
      'Does compiling the OpenSSL 3 FIPS provider with custom compiler flags keep official certificate coverage?',
    answer: [
      'No, compiling the OpenSSL 3 FIPS provider with different compiler flags removes coverage under the official certificate because any change to the approved build method invalidates validation.',
      'NIST and the Canadian Centre for Cyber Security state that user recompilation must follow the Security Policy, the module’s official compliance guide, without modification.',
      'The OpenSSL Project specifies building its validated provider with the enable-fips option and prohibits disabling run-time security checks through compiler flags such as OPENSSL_NO_FIPS_SECURITYCHECKS.',
    ],
  },
  {
    section: 'pqc-impact',
    id: 'happens-under-fips-140-3-module-fails',
    question: 'What happens under FIPS 140-3 if a module fails its power-on self-test at startup?',
    answer: [
      'Under FIPS 140-3, a module that fails a power-on self-test, a startup check of integrity and algorithms, must enter an error state and stop operating.',
      'In that error state, the module must output an error indicator for alerting and inhibit all data output, blocking cryptographic operations instead of continuing silently.',
      'NIST guidance explains that recovery requires resetting or reinitializing the module for a recoverable soft error, or maintenance and repair for a hard error.',
    ],
  },
  {
    section: 'scope-before-level',
    id: 'linking-web-application-fips-validated-library-make',
    question:
      'Does linking a web application to a FIPS-validated library make the whole application validated?',
    answer: [
      'No, linking to a validated cryptographic library means only the library is validated under FIPS 140-3, not the enclosing web application.',
      'NIST states that a product incorporating an embedded validated cryptographic module cannot claim itself to be validated, only that it uses a validated module.',
      'FIPS validation gives no assurance that an application calls the module correctly in approved mode, where only approved security functions run, without bypassing it.',
    ],
  },
  {
    section: 'scope-before-level',
    id: 'high-assurance-hardware-certification-cost-more-certifying',
    question:
      'Why does high-assurance hardware certification cost more than certifying a software library?',
    answer: [
      'Higher assurance hardware certification costs more because physical security testing does not apply to software libraries, while hardware levels add physical, environmental, and attack testing.',
      'At FIPS 140-3 Levels 3 and 4, laboratories test hard protective coatings for physical penetration and run calibrated temperature and voltage environmental tests.',
      'High-assurance Common Criteria hardware evaluations add roughly three person-months of testing against side-channel leakage, such as power or electromagnetic analysis, and fault-inducing perturbation attacks.',
      'These tests require specialized laboratory equipment, and NIST’s own full submission review fees rise from $16,000 at Level 1 to $19,000 at Level 4.',
    ],
  },
  {
    section: 'scope-before-level',
    id: 'appliance-built-certified-secure-element-inherit-certificati',
    question:
      'Can an appliance built on a certified secure element inherit its certification instead of testing from scratch?',
    answer: [
      'No, an appliance cannot automatically inherit a secure element’s certificate, though both Common Criteria and FIPS 140-3 let evaluators reuse prior component testing.',
      'Under Common Criteria composite evaluation, evaluators reuse a certified hardware platform’s results to save time and cost, while still testing the combined product.',
      'Under FIPS 140-3, an appliance that incorporates an embedded validated module cannot claim to be validated itself, only that it uses a validated module.',
      'If the enclosing appliance is validated as a FIPS 140-3 module, the embedded module is not retested, but the enclosing module must still be fully tested.',
    ],
  },
  {
    section: 'scope-before-level',
    id: 'container-app-automatically-inherit-fips-validation-from',
    question:
      'Does a container app automatically inherit FIPS validation from a FIPS-enabled host OS?',
    answer: [
      'No, running on a host operating system using Federal Information Processing Standards (FIPS) mode does not automatically validate an app inside a container.',
      'Canonical states that because containers share the host kernel, a FIPS container must run on a FIPS-enabled kernel and also include FIPS-validated cryptographic packages.',
      'Under NIST rules, a module certificate names the validated version and tested operational environment, and container algorithm tests list the container, runtime, host OS and processor.',
    ],
  },
  {
    section: 'scope-before-level',
    id: 'you-enforce-validated-cryptographic-module-without-fallbacks',
    question:
      'How do you enforce a validated cryptographic module without fallbacks in Go, Java, or Python?',
    answer: [
      'Each language requires configuring its runtime to route cryptographic calls to a validated module and block unvalidated fallbacks.',
      'The Go project documents building with GOFIPS140 to link a frozen module and checking crypto/fips140.Enabled, while GODEBUG=fips140=only blocks unapproved algorithms during testing but is not for production.',
      "Oracle documents placing a certified provider first in Java's java.security list and registering few other providers, which lowers the chance that another provider is selected.",
      "OpenSSL documents enabling config_diagnostics and activating only its fips and base providers or fips=yes default properties, while Python's hashlib raises ValueError when OpenSSL blocks an algorithm.",
    ],
  },
  {
    section: 'scope-before-level',
    id: 'fips-140-3-security-levels-1-through',
    question:
      'What do FIPS 140-3 security levels 1 through 4 mean in practice for software versus hardware?',
    answer: [
      'FIPS 140-3 defines four increasing security levels from Level 1 to Level 4, and software-only modules have physical security marked not applicable because they lack physical protections.',
      'Every module must meet at least Level 1 in each applicable area, while Level 2 adds role-based authentication and tamper evidence, such as seals on hardware covers.',
      'Level 3 requires identity-based authentication for individual operators, automatic tamper response that zeroizes, or erases, unprotected secret parameters, and either environmental failure protection or environmental failure testing.',
      'Level 4 adds multi-factor identity-based authentication, a tamper detection and response envelope on hardware, and mandatory environmental failure protection.',
    ],
  },
  {
    section: 'scope-before-level',
    id: 'must-configured-certified-product-stay-inside-evaluated',
    question: 'What must be configured on a certified product to stay inside its evaluated setup?',
    answer: [
      "Staying inside the evaluated setup means following the FIPS 140-3 Security Policy, the module's official operating rules, or the Common Criteria preparative and operational user guidance.",
      'For FIPS modules, operators apply any certificate caveats to run in approved mode, where non-approved cryptographic functions and processes are excluded.',
      'The Canadian Centre for Cyber Security advises matching the tested operational environment closely, and NIST warns that loading non-validated applications inside a validated module invalidates its validation.',
      'For Level 2 and higher hardware modules with doors or removable covers, vendor documentation specifies tamper-evident seals, such as evidence tape or holographic seals, to protect physical access.',
    ],
  },
  {
    section: 'scope-before-level',
    id: 'exact-certification-proof-buyers-request-from-supplier',
    question:
      'What exact certification proof should buyers request from a supplier in an RFP or security questionnaire?',
    answer: [
      'NIST advises requesting a signed supplier letter naming the Cryptographic Module Validation Program certificate number and confirming that the validated module provides all cryptographic services.',
      'Buyers then check that letter against the official Validated Modules entry to verify that the exact product version, release, and tested operational environment agree.',
      'The official listing should show Active status rather than Historical, Revoked, or Modules in Process, which tracks submitted modules that have not yet been validated.',
      'Buyers also check the certificate sunset date and how updates are handled, because FedRAMP notes that newly added unvalidated algorithms fall outside validated update streams.',
    ],
  },
  {
    section: 'scope-before-level',
    id: 'cryptographic-boundary-defined-microservice-shared-library',
    question: 'How is the cryptographic boundary defined for a microservice or shared library?',
    answer: [
      'Under FIPS 140-3, a software cryptographic boundary encloses the compiled executable components, such as a library or service, plus the command interface handling service parameters.',
      'Any excluded software components inside that boundary must be implemented so they cannot interfere with or compromise approved module operation.',
      "The Security Policy must list the tested operating system, platform, processor, and any hypervisor, and map every logical and physical layer out to the tested host's physical perimeter.",
      'All software components inside the defined cryptographic boundary must also pass an approved integrity technique, which checks that the executable code has not been altered.',
    ],
  },
  {
    section: 'scope-before-level',
    id: 'buyer-verify-vendors-fips-certificate-real-active',
    question:
      "How can a buyer verify that a vendor's FIPS certificate is real, active, and covers the purchased version?",
    answer: [
      'Look up the certificate number in the NIST Cryptographic Module Validation Program search, where status defaults to Active and users can also select Historical or Revoked.',
      'NIST states that a Revoked certificate is invalid for FIPS 140 compliance, while the Sunset date shows when a module leaves the active list.',
      'Compare the deployed software or firmware against the entry, which NIST says lists the validated version, part number, or release and its tested operational environment.',
      'NIST adds that buyers should consult the module Security Policy, the official configuration document, to confirm the module provides the required security features.',
    ],
  },
  {
    section: 'scope-before-level',
    id: 'buyer-verify-vendors-certificate-number-public-registries',
    question: "How can a buyer verify a vendor's certificate number in public registries?",
    answer: [
      "Verify a certificate number in each scheme's public registry rather than vendor claims, starting with the NIST Cryptographic Module Validation Program search for FIPS modules.",
      "NIST explains that users can check Active, Historical, and Revoked lists and verify that the vendor's claimed version, release, and operational environment match the entry.",
      'For Common Criteria, the Canadian Centre for Cyber Security directs buyers to the Common Criteria Portal for the certificate, certification report, and Security Target describing evaluated properties.',
      'ENISA publishes European cybersecurity certificates with their reports and validity status, while PCI SSC publishes a listing of approved PIN Transaction Security hardware modules.',
    ],
  },
  {
    section: 'transition-deadlines',
    id: 'long-fips-140-3-eucc-common-criteria',
    question:
      'How long does a FIPS 140-3, EUCC, or Common Criteria certificate stay valid before recertification?',
    answer: [
      'NIST removes a FIPS 140-3 module from the active list after 5 years or earlier if it fails a programmatic transition or no longer meets current guidance.',
      'The NIST FIPS 140-3 Management Manual adds that any change to a validated module outside a formal validation or revalidation invalidates the module.',
      'For European Common Criteria (EUCC), ENISA reports 5-year certificate validity under scheme monitoring, and major changes that may adversely impact assurance require re-evaluation of affected parts.',
      'Under Common Criteria, the United States National Information Assurance Partnership typically sets a two-year Assurance Maintenance date, after which unmaintained products move to the archived list.',
    ],
  },
  {
    section: 'transition-deadlines',
    id: 'nist-cmvp-review-queue-take-over-year',
    question: 'Why does the NIST CMVP review queue take over a year, and can it be expedited?',
    answer: [
      'The NIST Cryptographic Module Validation Program, or CMVP, built long review queues due to rising submissions, hard algorithm deadlines, and fewer federal staff.',
      "Moving to FIPS 140-3, NIST's latest security standard for cryptographic modules, and repeated comment rounds between reviewers and testing labs also added review time.",
      "There is no paid fast track, because initial validations and major updates run first come, first served under NIST and Canadian program managers' sole discretion.",
      'Legitimate ways to avoid delays are submitting clean packages that prevent extra comment rounds or using separate, faster queues reserved for smaller maintenance changes.',
    ],
  },
  {
    section: 'transition-deadlines',
    id: 'transition-deadlines-replacing-legacy-sog-common-criteria',
    question:
      'What are the transition deadlines for replacing legacy SOG-IS Common Criteria certificates with EUCC certificates?',
    answer: [
      'Under the European Common Criteria scheme, or EUCC, national SOG-IS mutual recognition schemes stopped starting new certifications on 27 February 2025.',
      'Certification processes already started under a national scheme between 27 February 2024 and 26 February 2025 had to finish before 27 February 2026.',
      'Existing national certificates remain valid until their original expiry dates, and national schemes may still issue maintenance addenda keeping the same scope and expiry.',
      'However, any new certificate replacing a reviewed national certificate must be issued under the EUCC regulation rather than a legacy national scheme.',
    ],
  },
  {
    section: 'agility-latency',
    id: 'teams-handle-tradeoff-certification-delays-critical-zero',
    question:
      'How do teams handle the tradeoff when certification delays a critical zero-day patch?',
    answer: [
      'Under FedRAMP policy, cloud providers can apply urgent security patches on an update stream even before the changed module finishes federal validation.',
      'When patching right away is not feasible, FedRAMP requires tracking the flaw in a Plan of Action and Milestones, a formal remediation log, for authorizing officials.',
      "FedRAMP guidance also lets teams lower a finding's risk rating by documenting compensating controls, which are extra safeguards that reduce the likelihood or impact of exploitation.",
      'Meanwhile, the NIST Cryptographic Module Validation Program provides a dedicated Common Vulnerabilities and Exposures revalidation route so vendors can quickly fix, test, and revalidate affected modules.',
    ],
  },
  {
    section: 'change-routes-detail',
    id: 'quickly-must-smartcard-certificate-updated-after-published',
    question:
      'How quickly must a smartcard certificate be updated after a published timing or fault-injection attack?',
    answer: [
      'Under the European Union Common Criteria scheme, certificate holders have no single fixed update deadline, but must submit a confirmed impact analysis without undue delay.',
      "For smartcards, the holder recalculates the attack potential, a score of attacker effort, to check whether the flaw breaches the certificate's resistance level.",
      'ENISA guidance recommends reducing analysis time to the minimum possible for actively exploited flaws and making security patches available without undue delay.',
      'The holder must then propose remedial actions for a certification body review, or the certificate must be withdrawn if the vulnerability cannot be remediated.',
    ],
  },
  {
    section: 'electronic-exchange',
    id: 'automated-acvts-testing-work-runs-official-test',
    question: 'How does automated ACVTS testing work, and who runs the official test vectors?',
    answer: [
      'In the NIST Automated Cryptographic Validation Testing System, a client registers algorithm capabilities, downloads test prompts from the server, and returns outputs for automated scoring.',
      'Each request file delivers input test cases as structured text, and the client runs them through the cryptographic implementation to send back a matching response file.',
      'Vendors can run their own client software in the sandbox demo environment to test algorithm implementations before formal validation.',
      'However, the production environment for official algorithm certificates is restricted to accredited testing laboratories, and a certified lab tester must perform or witness all official testing.',
    ],
  },
  {
    section: 'electronic-exchange',
    id: 'documents-source-code-artifacts-accredited-lab-request',
    question:
      'What documents and source code artifacts does an accredited lab request for FIPS 140-3?',
    answer: [
      'For a FIPS 140-3 evaluation, an accredited laboratory requests the module implementation, including source code or hardware description language files, alongside design documentation.',
      'Required vendor documentation includes the Finite State Model, a map of module states, the public Security Policy, entropy assessment reports, and administrator and user guidance.',
      'The Security Policy evidence also details physical tamper mechanisms, key tables with algorithm certificate numbers, random number sources, and zeroization methods that erase secret parameters.',
      'NIST Special Publication 800-140A specifies that vendors must supply at least the minimum documentation required by international module standards and validation authority management rules.',
    ],
  },
  {
    section: 'electronic-exchange',
    id: 'accredited-testing-lab-actually-evaluating-cryptographic-mod',
    question:
      'What does an accredited testing lab actually do when evaluating a cryptographic module?',
    answer: [
      "Inside the lab, evaluators independently review the module's source code and documentation, verify cryptographic algorithm and entropy compliance, and run the required FIPS 140-3 tests.",
      'For hardware modules, NIST accreditation rules require lab tools for physical tamper, thermal coating, and enclosure penetration tests, plus oscilloscopes for side-channel analysis of leaked signals.',
      'When tests finish and the vendor fixes any non-conformances, the lab compiles and submits the formal test report using the Web Cryptik reporting tool.',
      'During authority review, the lab confers with the vendor to answer validation comments and resubmits updated packages until the program issues final approval.',
    ],
  },
  {
    section: 'electronic-exchange',
    id: 'evidence-source-code-vendors-hand-over-certification',
    question: 'What evidence and source code do vendors hand over for certification?',
    answer: [
      'Vendors provide source code, hardware schematics, design documents, and user manuals, with exact evidence packages varying across FIPS 140-3, Common Criteria, and PCI.',
      'Under FIPS 140-3, vendors must give testing labs design documents, photos, schematics, source code or hardware description language (HDL), plus randomness (entropy) health test documentation and code.',
      'Common Criteria evaluations covering implementation representation (ADV_IMP) require making all source code, hardware diagrams, or HDL available, alongside operational user guidance manuals.',
      'For PCI payment hardware, vendors must make all source code relevant to security requirements available to labs, along with block diagrams, schematics, and flowcharts.',
    ],
  },
  {
    section: 'four-questions',
    id: 'deep-labs-go-common-criteria-ava-van',
    question:
      'How deep do labs go in Common Criteria AVA_VAN testing, and do they run side-channel attacks?',
    answer: [
      'Labs run hands-on penetration tests at every AVA_VAN vulnerability analysis level, adding physical side-channel and fault-injection attacks on hardware at higher tiers.',
      'Common Criteria scales attacker capability across five levels: Basic for AVA_VAN.1 and AVA_VAN.2, Enhanced-Basic for AVA_VAN.3, Moderate for AVA_VAN.4, and High for AVA_VAN.5.',
      'While AVA_VAN.1 checks public flaws, AVA_VAN.4 and AVA_VAN.5 require methodical independent analysis of design and implementation evidence against moderate or high attackers.',
      'For high-assurance hardware under AVA_VAN.5, evaluators test power and electromagnetic leakage (side channels) and fault injection such as power glitching to extract keys.',
    ],
  },
  {
    section: 'four-questions',
    id: 'common-criteria-protection-profile-pick-one-before',
    question:
      'What is a Common Criteria Protection Profile, and why pick one before writing a Security Target?',
    answer: [
      'A Protection Profile defines baseline security requirements for a product category, and schemes often require choosing one before writing a Security Target.',
      'For example, NIAP (the United States Common Criteria scheme) accepts only products claiming exact compliance with one or more published, NIAP-approved Protection Profiles.',
      "Under Common Criteria exact conformance, every security requirement in the product's Security Target must come only from the chosen Protection Profile.",
      'Protection Profiles also pair with evaluation activities that provide tailored assurance and objective guidelines for labs testing each security function.',
    ],
  },
  {
    section: 'four-questions',
    id: 'causes-nist-national-body-revoke-certificate-instead',
    question:
      'What causes NIST or a national body to revoke a certificate instead of marking it historical?',
    answer: [
      'NIST revokes a certificate for a security flaw, noncompliance, false validation information, or serious documentation errors affecting how operators safely use the module.',
      'NIST can also move a module to the revocation list when a vendor fails to submit required corrections in a timely manner.',
      'By contrast, NIST marks a certificate historical when it passes five years old or moves during a scheduled program transition.',
      "Similarly, national certification bodies such as Germany's Federal Office for Information Security reserve the right to revoke a certificate if an exploitable vulnerability becomes known.",
    ],
  },
  {
    section: 'four-questions',
    id: 'government-certification-guarantee-cryptographic-product-unh',
    question:
      'Does government certification guarantee a cryptographic product is unhackable and bug-free?',
    answer: [
      'No, government certification never guarantees that a cryptographic product is unhackable, free of bugs, or automatically fit for every environment.',
      'Common Criteria evaluations use bounded effort in scope, depth, and rigor, aiming to apply the minimum effort needed for the chosen assurance level.',
      'Evaluations can leave residual vulnerabilities that stronger attackers can exploit, and Common Criteria notes that previously unknown flaws will probably emerge after deployment.',
      'Certification also covers only the stated product version and configuration, and assurance cannot be relied on if operators ignore the evaluated guidance.',
    ],
  },
  {
    section: 'four-questions',
    id: 'security-target-protection-profile-security-policy-they',
    question:
      'What are a Security Target, a Protection Profile, and a Security Policy, and why are they separate?',
    answer: [
      'Certification uses separate documents because schemes divide reusable product-category baselines, product-specific claims, public user summaries, and confidential laboratory reports.',
      'In Common Criteria, a Protection Profile states user security needs for an entire product type, while a Security Target describes how one specific product satisfies those needs.',
      "In NIST's FIPS 140-3 program, a Security Policy is a public PDF summarizing a cryptographic module's capabilities and security information for users to consult.",
      "Keeping public operational summaries separate from internal laboratory reports lets authorities publish usage rules while protecting vendors' confidential proprietary information.",
    ],
  },
  {
    section: 'four-questions',
    id: 'cryptographic-certification-affect-national-security-consume',
    question:
      'How does cryptographic certification affect national security and consumer trust in everyday devices?',
    answer: [
      'Cryptographic certification gives governments an independent security measure when buying equipment and protects technologies that guard sensitive national information.',
      'In everyday life, certified hardware chips and embedded software underpin cellular phones, banking cards, identity documents, and electronic passports so users can trust them.',
      'The European Commission states that certification increases trust and security in critical digital products and services.',
    ],
  },
  {
    section: 'four-questions',
    id: 'cryptographic-certification-worth-real-security-mostly-compl',
    question:
      'Is cryptographic certification worth it for real security, or mostly compliance theater?',
    answer: [
      'Cryptographic certification adds real security value through independent laboratory testing, but it also brings review fees, revalidation work for security fixes, and timing limits.',
      'Under FIPS 140-3, accredited independent labs test cryptographic modules for physical security, non-invasive attack resistance, self-tests that check correct operation, and lifecycle assurance.',
      'However, NIST collects cost recovery fees for new and modified module or entropy submissions, and fixing security vulnerabilities requires laboratory verification and revalidation.',
      'The UK National Cyber Security Centre notes that assurance activities often capture only a snapshot in time, while effective security also requires agile threat response.',
    ],
  },
  {
    section: 'four-questions',
    id: 'common-criteria-differ-from-fips-140-3',
    question:
      'How does Common Criteria differ from FIPS 140-3, and why do government buyers ask for both?',
    answer: [
      'FIPS 140-3 validates the secure design and operation of a cryptographic module, whereas Common Criteria evaluates a complete security product against its claimed security features.',
      'Government buyers ask for both because Common Criteria checks the broader product while relying on NIST validation to verify its underlying cryptography.',
      'Under US National Information Assurance Partnership policy, all FIPS-approved or NIST-recommended cryptography in an evaluated product must hold NIST validation before a Common Criteria certificate is awarded.',
    ],
  },
  {
    section: 'four-questions',
    id: 'fips-140-3-pci-pts-hsm-eidas',
    question:
      'How do FIPS 140-3, PCI PTS HSM, and eIDAS QSCD differ for hardware security modules?',
    answer: [
      'FIPS 140-3, PCI PTS HSM, and eIDAS QSCD serve different mandates, covering US federal cryptography, payment card processing, and legally recognized European digital signatures.',
      'FIPS 140-3 sets security requirements for cryptographic modules operated by or for US federal agencies across areas including physical protection, self-tests, and key parameter management.',
      'The PCI PIN Transaction Security Hardware Security Module standard sets lifecycle requirements for payment modules protecting financial transactions and card personalization up to initial deployment.',
      'Under the European eIDAS regulation, a Qualified Electronic Signature Creation Device is certified against Common Criteria protection profiles to create qualified electronic signatures and seals.',
    ],
  },
  {
    section: 'four-questions',
    id: 'european-schemes-like-bsi-anssi-eucc-compare',
    question:
      'How do European schemes like BSI, ANSSI, and EUCC compare to the US NIAP and NIST programs?',
    answer: [
      "Europe's EUCC and America's NIAP evaluate whole IT products under Common Criteria security standards, whereas NIST's CMVP validates standalone cryptographic modules.",
      'NIAP is the United States Common Criteria scheme, evaluating products against collaborative Protection Profiles, shared security baselines, and accepting NIST CMVP certificates as cryptographic evidence.',
      "In Europe, national authorities such as Germany's BSI and France's ANSSI operate under EUCC, issuing high assurance certificates and supervising certification bodies.",
      'NIST and Canada jointly run CMVP for FIPS 140-3 modules, whereas EUCC certificates carry the CCRA international recognition mark only under CCRA government oversight.',
    ],
  },
  {
    section: 'four-questions',
    id: 'european-eucc-scheme-relate-national-certifications-like',
    question:
      'How does the European EUCC scheme relate to national certifications like BSI in Germany or ANSSI in France?',
    answer: [
      'Under the EU Cybersecurity Act, the European Common Criteria scheme, called EUCC, harmonizes cybersecurity certification and replaces national Common Criteria schemes across the European Union.',
      'National schemes covered by EUCC ceased producing effects for new certifications twelve months after EUCC entered into force, and replacement certificates must follow EUCC rules.',
      'In Germany, the Federal Office for Information Security, or BSI, serves as the National Cybersecurity Certification Authority, separating its high assurance certification work from supervision.',
      'In France, the cybersecurity agency ANSSI obtained accreditation and authorization to issue high assurance EUCC certificates as the EU scheme replaced legacy national evaluations.',
    ],
  },
  {
    section: 'four-questions',
    id: 'changed-europe-rolled-out-eucc-scheme-old',
    question:
      'What changed when Europe rolled out the EUCC scheme, and are old national Common Criteria certificates still accepted?',
    answer: [
      "Europe's EUCC Common Criteria scheme replaced national schemes under the European SOG-IS agreement, while existing national certificates remain valid until their expiry dates.",
      'National schemes covered by EUCC stopped starting new certification processes on 27 February 2025, twelve months after the EUCC regulation entered into force.',
      'Evaluations already started under national schemes before 27 February 2025 had to finish before 27 February 2026 to receive a national certificate.',
      'Existing national certificates may still receive maintenance addendums that keep the original scope and expiry date, whereas any replacement certificate extending validity must use EUCC.',
    ],
  },
  {
    section: 'four-questions',
    id: 'marketing-page-say-fips-140-3-compliant',
    question:
      'Can a marketing page say FIPS 140-3 compliant if a product uses AES-256-GCM and SHA-256 without a CMVP certificate?',
    answer: [
      'No, implementing approved algorithms such as AES-256-GCM and SHA-256 without a Cryptographic Module Validation Program certificate does not make a product FIPS 140-3 validated.',
      'The Canadian Centre for Cyber Security, which jointly operates CMVP with NIST, rejects claims that a module implements FIPS approved algorithms or is designed for compliance.',
      'It accepts only a module that has been formally validated with an official CMVP certificate number, and treats unvalidated cryptography as equivalent to plaintext.',
      "NIST's official CMVP database lists only cryptographic modules tested and validated by accredited laboratories as meeting FIPS 140-1, FIPS 140-2, or FIPS 140-3 requirements.",
    ],
  },
  {
    section: 'four-questions',
    id: 'fips-compliant-fips-ready-product-page-mean',
    question:
      'Does FIPS-compliant or FIPS-ready on a product page mean the same thing as FIPS-validated?',
    answer: [
      'No, labels such as FIPS-compliant or FIPS-ready do not mean a cryptographic module is FIPS-validated under the NIST and Cyber Centre validation program.',
      'FIPS-validated means an accredited testing laboratory tested the specific cryptographic module and the Cryptographic Module Validation Program issued an official listed certificate.',
      'The Canadian Centre for Cyber Security notes that confusing vendor claims about designing for compliance or implementing FIPS approved algorithms are not acceptable validation evidence.',
      'Amazon Web Services states that its Bottlerocket FIPS images make worker nodes FIPS ready without automatically making them FIPS-compliant.',
    ],
  },
  {
    section: 'four-questions',
    id: 'government-run-certification-programs-slip-backdoors-into',
    question:
      'Can government-run certification programs slip backdoors into certified encryption products?',
    answer: [
      'Certification programs do not write product code, because vendors design and build the cryptographic modules while independent accredited laboratories test them against public standards.',
      "Concern about algorithm standards grew in 2013, when news reports about leaked documents raised questions about the integrity of NIST's standards development process.",
      'NIST acknowledges potential tension between promoting strong cryptography and national security agency missions, so it commits to independent decisions and open, transparent review.',
      'To reduce hidden weakness risks, NIST enlists the global cryptography community to vet draft algorithms publicly before finalizing standards.',
    ],
  },
  {
    section: 'four-questions',
    id: 'cryptographic-testing-laboratories-audited-overseen-independ',
    question:
      'How are cryptographic testing laboratories audited and overseen for independence and quality?',
    answer: [
      'Testing laboratories undergo independent accreditation under ISO/IEC 17025, an international competence standard, through on-site assessments, proficiency testing, and technical evaluations.',
      'Accreditation rules also enforce conflict of interest limits, barring third-party cryptographic testing laboratories from holding any financial interest in a product beyond testing fees.',
      "Certification authorities independently review each laboratory's test report before issuing a certificate and investigate a laboratory's testing methods if non-compliance is reported.",
      'If a laboratory fails to maintain competence in conformance testing, the accreditation body can suspend or revoke its accreditation.',
    ],
  },
  {
    section: 'four-questions',
    id: 'there-faster-lower-cost-certification-paths-startups',
    question:
      'Are there faster or lower-cost certification paths for startups instead of EAL4+ or full FIPS 140-3?',
    answer: [
      'Startups can reduce scope by using entry tiers like EUCC substantial assurance or Common Criteria Evaluation Assurance Level 2, or by embedding a validated cryptographic module.',
      'Under NIST rules, a product embedding an unaltered validated module can reference that certificate without repeating full validation, though the overall product is not itself validated.',
      'AWS states that AWS CloudHSM provides dedicated hardware security modules validated to government standards, and the OpenSSL Corporation offers FIPS rebranding for its validated module.',
      'When buyers do not require product certification, organizations of any size can certify their information security management system under ISO/IEC 27001 instead.',
    ],
  },
  {
    section: 'four-questions',
    id: 'legally-contractually-needs-certified-cryptographic-products',
    question:
      'Who legally or contractually needs certified cryptographic products, and when can a private company skip them?',
    answer: [
      'Government agencies, federal contractors, payment processors, and European qualified trust services face legal or contractual mandates, while unregulated private companies can skip certification.',
      'United States federal agencies and contractors operating systems for them must use FIPS 140-3 validated modules, and high-impact FedRAMP cloud providers must protect federal data with them.',
      'Payment acquirers processing personal identification numbers must use PCI-approved or FIPS Level 3 hardware, and European qualified signatures require certified creation devices under eIDAS.',
      'By contrast, FIPS 140-3 is optional for commercial firms, and the European EUCC cybersecurity certification scheme is voluntary unless specific laws or customer contracts require it.',
    ],
  },
  {
    section: 'four-questions',
    id: 'european-banking-customers-need-eidas-qscd-eucc',
    question:
      'Do European banking customers need an eIDAS QSCD or EUCC certificate, or is FIPS 140-3 enough?',
    answer: [
      'Which certificate a European bank needs depends on the workload, because FIPS 140-3 alone does not cover qualified signatures or payment card PIN processing.',
      'Creating legally binding qualified electronic signatures or seals under eIDAS requires a certified Qualified Electronic Signature Creation Device (QSCD), evaluated against European protection profiles.',
      'For payment card and personal identification number processing, card networks require hardware meeting PCI PTS HSM or accepted PCI PIN security rules.',
      'For general internal encryption, FIPS 140-3 is voluntarily usable, while the voluntary EUCC scheme provides European Common Criteria certificates recognized across all EU member states for procurement.',
    ],
  },
  {
    section: 'four-questions',
    id: 'b2b-saas-startup-actually-need-fips-140',
    question:
      'Does a B2B SaaS startup actually need FIPS 140-3 unless selling to FedRAMP or US federal agencies?',
    answer: [
      'No, a commercial business software startup does not legally need FIPS 140-3 validation unless federal rules or specific customer contracts require it.',
      'NIST makes FIPS 140-3 mandatory only for United States federal agencies and contractors operating federal systems, and high-impact FedRAMP cloud authorizations require modules with an active CMVP validation.',
      'For private and commercial companies, NIST makes FIPS 140-3 optional, though it recommends FIPS-validated cryptography for protecting Controlled Unclassified Information in nonfederal systems.',
    ],
  },
  {
    section: 'new-platform',
    id: 'fips-validated-linux-library-stay-validated-inside',
    question:
      'Does a FIPS-validated Linux library stay validated inside a Docker container or Kubernetes cluster?',
    answer: [
      'A validated Linux library in a container or Kubernetes cluster counts as validated only when the host operating environment matches the certificate or vendor affirmation.',
      'Red Hat states that containers rely on the host Linux kernel, which must run in FIPS mode for full cryptographic module self-checks.',
      "Red Hat also notes that its Kubernetes platform uses the host operating system's FIPS-submitted cryptographic libraries on listed processor architectures when nodes boot in FIPS mode.",
      'Under NIST rules, each certificate covers only its tested operational environment, though vendors may affirm unmodified software on compatible systems without NIST assurance of correct operation.',
    ],
  },
  {
    section: 'new-platform',
    id: 'nist-sp-800-90b-entropy-validation-involve',
    question:
      'What does NIST SP 800-90B entropy validation involve when a module reads Linux operating system randomness?',
    answer: [
      'FIPS 140-3 requires an approved SP 800-90B entropy source, meaning a verified source of unpredictability, even when a Linux module reads operating system randomness.',
      "A module can either reference an existing Entropy Source Validation certificate for the operating system's noise source or submit that noise source for lab evaluation.",
      'Validation involves documenting the noise source, adding startup and continuous health tests that catch failures, and running statistical tests to estimate min-entropy, the worst-case unpredictability.',
      "An accredited testing laboratory then performs a heuristic, or design, analysis and submits the data and documentation through NIST's Entropy Validation Server to obtain a certificate.",
    ],
  },
  {
    section: 'new-platform',
    id: 'routine-linux-kernel-operating-system-minor-update',
    question:
      'Does a routine Linux kernel or operating system minor update invalidate FIPS 140-3 validation?',
    answer: [
      'A routine operating system minor update does not automatically invalidate validation if the cryptographic module binary stays unchanged and the updated environment remains covered.',
      'Red Hat states that module binaries may remain unchanged across minor releases and that FIPS compliance ties to the underlying binary version rather than the package wrapper.',
      'Under NIST rules, vendors can cover compatible operating system updates through vendor affirmation in the Security Policy or through an operational environment update submission.',
      'However, when the Linux kernel is itself a validated module, security-relevant kernel code changes alter the module and require a laboratory revalidation or CVE vulnerability submission.',
    ],
  },
  {
    section: 'pqc-impact',
    id: 'testing-labs-evaluate-hardware-chips-physical-tampering',
    question:
      'How do testing labs evaluate hardware chips for physical tampering, power analysis, and side-channel leaks?',
    answer: [
      'Testing laboratories evaluate hardware chips through physical tamper checks, passive side-channel measurements, and active fault injection attacks that try to force secret-leaking errors.',
      'For physical security, labs inspect hard tamper-evident coatings, test responses at extreme temperatures and voltages, and may decapsulate, or uncover, the silicon die for invasive testing.',
      'For side-channel leaks, labs measure power draw, electromagnetic emissions, timing, and cache behavior using leakage tests like TVLA and power analysis methods like CPA.',
      'For fault injection, labs push voltage, clock frequency, or temperature outside normal limits, or direct laser beams and magnetic eddy currents at the chip to induce errors.',
    ],
  },
]
