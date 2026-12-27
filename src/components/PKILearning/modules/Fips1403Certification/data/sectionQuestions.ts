// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'fips-acvp-bridge',
    id: 'fips-140-3-evidence-saas-app-provide',
    question: 'What FIPS 140-3 evidence should a SaaS app provide to an auditor?',
    answer: [
      "Because NIST issues FIPS 140-3 certificates for cryptographic modules rather than whole SaaS applications, an auditor needs the embedded module's Cryptographic Module Validation Program (CMVP) certificate number.",
      'NIST advises asking for a signed letter confirming that the application incorporates the validated module, uses it for all cryptographic services, and states its certificate number.',
      "Auditors also check the module's Security Policy, the official document setting its security rules, alongside its validated version and operational environment on the CMVP entry.",
      'The OpenSSL FIPS Provider certificate, for example, applies when the module is operated in approved mode, so the deployment must run it that way.',
    ],
  },
  {
    section: 'fips-acvp-bridge',
    id: 'difference-fips-140-3-compliant-fips-140',
    question: 'What is the difference between FIPS 140-3 compliant and FIPS 140-3 validated?',
    answer: [
      "Yes, calling a product FIPS 140-3 compliant usually means it lacks a certificate, because NIST defines compliant as a vendor's own belief without official validation.",
      "NIST states that validated is the correct term, meaning an accredited testing lab evaluated the module and NIST's Cryptographic Module Validation Program (CMVP) issued a certificate.",
      'Under federal rules, NIST views non-validated cryptography as providing no protection, so a self-claimed compliant product does not satisfy federal validation mandates.',
      'When a vendor claims compliance, conformance, or certification, NIST recommends requesting the associated validation certificate number and checking it on the CMVP Validated Modules list.',
    ],
  },
  {
    section: 'fips-acvp-bridge',
    id: 'must-configured-after-installing-validated-library-run',
    question: 'What must be configured after installing a validated library to run in FIPS mode?',
    answer: [
      'Running a validated library in FIPS mode requires deploying the validated version on a listed operational environment and following its Security Policy, the official rules document.',
      "OpenSSL documents a separate FIPS configuration file that holds a digest of the shared library file and the status of the module's self-tests.",
      'OpenSSL explains that applications enable its FIPS provider, a loadable cryptographic library, and set the default property query fips=yes so only approved algorithms are fetched.',
      'OpenSSL also keeps run-time security checks active to enforce minimum key strengths and approved curves, and lets callers query the provider name to verify FIPS execution.',
    ],
  },
  {
    section: 'fips-acvp-bridge',
    id: 'power-up-conditional-self-tests-must-module',
    question:
      'What are power-up and conditional self-tests, and why must a module test itself on startup?',
    answer: [
      'Pre-operational self-tests run at startup before a module becomes active, while conditional self-tests run when a specific security function or process is invoked.',
      'Pre-operational tests check software and firmware integrity inside the module boundary, whereas conditional tests cover algorithm checks, key-pair consistency tests, and software or firmware loading.',
      'A module must run self-tests on startup to verify code integrity and assure operators that no faults prevent correct cryptographic operation.',
      'If the startup integrity verification fails, the pre-operational integrity test fails and the module does not enter normal operation.',
    ],
  },
  {
    section: 'fips-acvp-bridge',
    id: 'known-answer-tests-conditional-self-tests-must',
    question:
      'What are Known Answer Tests and conditional self-tests, and when must a FIPS 140-3 module run them?',
    answer: [
      'A Known Answer Test feeds fixed known inputs into a cryptographic algorithm and compares the result against a stored expected output.',
      'Conditional self-tests are checks triggered by specific events, including algorithm self-tests, key-pair consistency tests, software or firmware load tests, manual entry tests, and bypass tests.',
      'Modules with approved entropy sources for random numbers must also run start-up, on-demand, and continuous health tests.',
      "Pre-operational tests run before the module enters service, while a conditional algorithm test such as a Known Answer Test must run before that algorithm's first operational use.",
    ],
  },
  {
    section: 'fips-acvp-bridge',
    id: 'happens-running-service-fips-140-3-self',
    question:
      'What happens to a running service if a FIPS 140-3 self-test or integrity check fails at runtime?',
    answer: [
      'When a FIPS 140-3 self-test or integrity check fails at runtime, the module must enter an error state that prevents further cryptographic operation.',
      'While in an error state, the module must block data output across its output interfaces, which halts or disrupts any running service relying on it.',
      'The module reports the error state through its status service, and Level 3 and Level 4 modules must also record the failed self-test in an operator error log.',
      'Service remains stopped until the error is cleared, either by initializing or resetting the module after a soft error or by repairing it after a hard error.',
    ],
  },
  {
    section: 'fips-what-it-is',
    id: 'fips-140-3-counts-as-cryptographic-module',
    question: 'What is FIPS 140-3 and what counts as a cryptographic module?',
    answer: [
      'FIPS 140-3 is the United States government standard that sets four increasing levels of security requirements for designing, building, and operating cryptographic modules.',
      'A cryptographic module is the specific set of hardware, software, or firmware that runs approved cryptographic functions such as encryption and key generation.',
      'Only the components inside an explicitly defined physical or logical perimeter, called the cryptographic boundary, count as part of that validated module.',
    ],
  },
  {
    section: 'fips-what-it-is',
    id: 'must-private-companies-get-fips-140-3',
    question:
      'Must private companies get FIPS 140-3 validation if they only sell to private buyers?',
    answer: [
      'Private companies selling only to private buyers have no direct federal legal requirement to obtain FIPS 140-3 validation, because NIST develops FIPS standards for federal government systems.',
      'FIPS 140-3 applies to federal agencies and to cryptographic modules that contractors operate on behalf of federal departments under the Federal Information Security Management Act (FISMA).',
      'Outside federal contracts, private organizations adopt FIPS standards voluntarily to strengthen security, or when sector rules such as payment card standards accept FIPS validation.',
    ],
  },
  {
    section: 'fips-what-it-is',
    id: 'banks-healthcare-buyers-demand-fips-140-3',
    question: 'Why do banks and healthcare buyers demand FIPS 140-3 validation?',
    answer: [
      'Banks and healthcare buyers demand FIPS 140-3 because sector regulations point to NIST encryption standards and because independent lab testing reduces procurement risk.',
      'In healthcare, federal HIPAA breach rules treat encrypted patient data as unreadable to unauthorized parties when it uses NIST guidance or FIPS validated encryption.',
      'In banking and payments, Payment Card Industry (PCI) rules for PIN security accept FIPS Level 3 or higher certified hardware security modules alongside PCI approval.',
      'Across both sectors, NIST validation gives buyers an accredited third-party check that a module meets testable cryptographic and security requirements.',
    ],
  },
  {
    section: 'fips-what-it-is',
    id: 'turning-fips-mode-break-older-integrations-ssh',
    question:
      'Why does turning on FIPS mode break older integrations and SSH clients or slow down systems?',
    answer: [
      'Turning on FIPS mode breaks older integrations and SSH clients because it restricts systems to validated cryptographic algorithms and blocks unapproved ones.',
      'SUSE states that FIPS mode enforces specific validated cryptographic algorithms and certified binaries, and forbids MD5 hashing for authentication.',
      'Amazon Web Services states that Ed25519 SSH user keys are not supported in FIPS mode, so administrators must switch to approved algorithms such as RSA.',
      'SUSE also states that certified binaries such as ssh and sshd run mandatory self-checks at start-up before operating, which creates a small performance degradation.',
    ],
  },
  {
    section: 'fips-what-it-is',
    id: 'firewalls-need-fips-mode-traffic-already-uses',
    question: 'Do firewalls need FIPS mode when traffic already uses validated TLS?',
    answer: [
      'Firewalls need FIPS mode whenever they perform required encryption themselves, even if passing traffic already uses validated Transport Layer Security (TLS).',
      'NIST states that whenever an agency requires cryptographic protection for information or data, the underlying cryptographic module must be FIPS validated.',
      'Palo Alto Networks notes that firewall FIPS mode enforces approved encryption on browser logins over TLS, command line sessions over Secure Shell (SSH), and virtual private networks.',
      'FedRAMP, the federal cloud security program, likewise requires providers to document validated cryptographic modules wherever cryptographic services protect federal customer data.',
    ],
  },
  {
    section: 'fips-what-it-is',
    id: 'companies-using-fips-140-3-encryption-still',
    question: 'Why do companies using FIPS 140-3 encryption still suffer ransomware and breaches?',
    answer: [
      'FIPS 140-3 validates only the cryptographic module itself, not the surrounding applications, operating systems, or access controls where attackers break in.',
      'NIST states that FIPS 140-3 covers the design, implementation, and operation of a cryptographic module, and gives no assurance that a product uses an embedded module correctly.',
      'The Cybersecurity and Infrastructure Security Agency (CISA) reports that ransomware attackers commonly enter networks through exposed remote services, exploited virtual private networks, or stolen login credentials.',
      'CISA notes that ransomware, meaning malicious software that locks files for payment, can also steal and expose data once attackers gain network access.',
    ],
  },
  {
    section: 'fips-what-it-is',
    id: 'fips-140-3-matter-european-company-selling',
    question: 'Does FIPS 140-3 matter for a European company selling globally?',
    answer: [
      'Yes, FIPS 140-3 still matters to a European company selling globally, especially when serving United States or Canadian government buyers.',
      'NIST states that FIPS 140-3 applies to cryptographic modules operated for United States federal agencies, and Canada accepts the same validations through the joint program.',
      'NIST adds that private companies with United States government contracts must follow federal security law mandating FIPS, and commercial organizations also adopt the standards voluntarily.',
      'Within the European Union, the cybersecurity agency ENISA offers the European Cybersecurity Certification Scheme on Common Criteria (EUCC), an ISO/IEC 15408 process for certifying technology products.',
    ],
  },
  {
    section: 'fips-what-it-is',
    id: 'counts-as-cryptographic-boundary-software-module-fips',
    question: 'What counts as the cryptographic boundary of a software module in FIPS 140-3?',
    answer: [
      'For a software module, a cryptographic boundary is a defined logical perimeter around all software components that make up the module.',
      'Under FIPS 140-3, the federal standard for cryptographic modules, a software module is the collection of executable code implementing all security algorithms, functions, processes, and components.',
      'The host computing platform, the operating system, and general purpose applications running on the same machine all sit outside that cryptographic boundary.',
    ],
  },
  {
    section: 'fips-what-it-is',
    id: 'you-check-nists-site-fips-140-3',
    question:
      "How do you check on NIST's site that a FIPS 140-3 certificate number is real and active?",
    answer: [
      "NIST's Cryptographic Module Validation Program provides the Validated Modules Search, where basic search checks the active validation list and advanced search checks historical and revoked lists.",
      "Opening a certificate's detail page from the search results shows whether the validation is active, moved to the historical list after five years or transitions, or revoked.",
      'NIST states that revoked certificates are no longer valid for compliance, while historical certificates should not be included in new federal systems.',
      "Each entry lists the validated version, release, and operational environment, and NIST states that the vendor's solution is not validated if those details disagree.",
    ],
  },
  {
    section: 'fips-attack-evidence',
    id: 'nist-add-side-channel-non-invasive-attack',
    question: 'Why did NIST add side-channel and non-invasive attack requirements in FIPS 140-3?',
    answer: [
      'NIST added non-invasive security requirements in FIPS 140-3 to align with the international standard ISO/IEC 19790 and address side-channel leaks.',
      'Side-channel attacks read secret information through indirect physical clues like power use, electromagnetic signals, or timing without physically contacting the module.',
      'NIST notes that introducing non-invasive physical requirements is the major change from FIPS 140-2, and it has encouraged test methods for evaluating protections against such attacks.',
      'However, NIST Special Publication 800-140F still lists no approved test metrics, and NIST continues to develop a revised version.',
    ],
  },
  {
    section: 'fips-automation',
    id: 'automated-acvp-testing-work-developers-connect-nist',
    question:
      'How does automated ACVP testing work, and do developers connect to NIST or send binaries to a lab?',
    answer: [
      "Developers can connect their code to NIST's free Demo server for practice, while official algorithm validation on the Production server requires an accredited testing laboratory.",
      "Under the Automated Cryptographic Validation Protocol, NIST's test server sends custom test inputs and checks the cryptographic outputs returned.",
      "Testing is black-box, meaning NIST checks only inputs and outputs without ever receiving the vendor's binaries or source code.",
      'When a test harness (software feeding inputs to the module) runs remotely, NIST requires the laboratory to write or review it and verify no vendor tampering.',
    ],
  },
  {
    section: 'fips-automation',
    id: 'freezing-older-cryptographic-library-fips-compliance-make',
    question:
      'Does freezing an older cryptographic library for FIPS compliance make systems less secure than running patched releases?',
    answer: [
      'Yes, leaving known flaws unpatched creates risk, so NIST strongly recommends applying security patches even though modifying code makes the patched version unvalidated.',
      'NIST notes that organizations must use their own vulnerability and risk management programs to balance patching against certification requirements.',
      'To restore compliance quickly, NIST provides an expedited Common Vulnerabilities and Exposures (CVE) revalidation process for security fixes.',
      'OpenSSL isolates its validated FIPS provider so most flaws sit outside that boundary, while Red Hat copies important fixes into older releases without major upgrades.',
    ],
  },
  {
    section: 'fips-automation',
    id: 'entropy-source-validation-esv-separate-certification',
    question: 'What is Entropy Source Validation (ESV), and why is it a separate certification?',
    answer: [
      'Entropy Source Validation (ESV) is a separate NIST certification checking whether a noise source (the component producing raw unpredictability) meets SP 800-90B requirements.',
      'Through the Entropy Validation Server, accredited laboratories submit raw output samples for automated entropy estimation along with technical documentation justifying conformance.',
      'NIST separated entropy validation from full module reviews so that an entropy source receives its own standalone certificate.',
      'Validation certificates for entropy sources do not expire, and the same vendor can reuse one in several modules if the entropy source is portable to them.',
    ],
  },
  {
    section: 'fips-automation',
    id: 'sp-800-90b-entropy-source-validation-require',
    question:
      'What does SP 800-90B Entropy Source Validation require, and can a noise source be validated separately?',
    answer: [
      'Yes, an accredited laboratory can submit an entropy source, including its noise source, for a standalone Entropy Validation Certificate that cryptographic modules can then cite.',
      'NIST SP 800-90B requires documenting how the noise source works, where unpredictability comes from, and why its output provides acceptable entropy.',
      'Testing also estimates min-entropy, a conservative measure of unpredictability, from entropy source outputs and runs restart tests across many restarts to catch correlated startup sequences.',
      'An entropy source must run startup and continuous health tests, such as the Repetition Count Test and Adaptive Proportion Test, to detect failures.',
    ],
  },
  {
    section: 'fips-automation',
    id: 'fips-140-3-make-software-more-secure',
    question: 'Does FIPS 140-3 make software more secure, or does it freeze teams on old code?',
    answer: [
      'FIPS 140-3 provides independent verification of cryptographic modules, yet its manual validation process can freeze teams on older code and delay updates.',
      'Accredited laboratories test modules against NIST requirements covering approved algorithms, self-tests that check runtime correctness, and sensitive security parameter management such as protecting keys.',
      'NIST notes that manual validation timelines are often incompatible with industry release cycles and risk continued backlogs during software updates and post-quantum migration.',
      'Canonical also states that NIST-certified modules are frozen in time at submission and may contain unpatched vulnerabilities while waiting for new certification cycles.',
    ],
  },
  {
    section: 'fips-landscape',
    id: 'teams-use-gos-native-fips-140-3',
    question:
      "Can teams use Go's native FIPS 140-3 module now, or are BoringCrypto and cgo OpenSSL still needed?",
    answer: [
      "Yes, Go's native FIPS 140-3 cryptographic module holds active CMVP certificates, so most Go builds no longer need BoringCrypto or cgo, Go's bridge to C libraries.",
      'Google states that native FIPS 140-3 support starts in Go 1.24, with certified module v1.0.0 under Certificate #5247 available from Go 1.24.8, 1.25.2, and 1.26.',
      'Google states that module v1.26.0 holds Certificate #5581 from Go 1.26.12, 1.27.5, and 1.28, while unsupported Go+BoringCrypto is planned for removal.',
      'Other builds can still be needed where native FIPS 140-3 mode is unsupported, including OpenBSD, Wasm, AIX, and 32-bit Windows.',
    ],
  },
  {
    section: 'fips-landscape',
    id: 'openssl-3-x-releases-hold-active-fips',
    question:
      'Which OpenSSL 3.x releases hold active FIPS 140-3 certificates, and are minor library upgrades safe?',
    answer: [
      'Two OpenSSL 3.x FIPS provider releases hold active FIPS 140-3 certificates: version 3.1.2 under Certificate #4985 and version 3.5.9 under Certificate #5586.',
      'OpenSSL Corporation states that Certificate #5586 was issued on November 13, 2026, while its earlier FIPS 140-2 certificates moved to the CMVP Historical List in September 2026.',
      'OpenSSL Library states that a validated FIPS provider, the standalone cryptographic module, may be used unchanged with any supported OpenSSL library release from version 3.0 onward.',
      'OpenSSL Library adds that the surrounding base library must come from a supported release train to receive security fixes while the validated provider keeps its certified version.',
    ],
  },
  {
    section: 'fips-landscape',
    id: 'standard-windows-server-linux-builds-include-fips',
    question:
      'Do standard Windows Server and Linux builds include FIPS 140-3 modules, or are paid subscriptions required?',
    answer: [
      'Windows Server 2022 includes FIPS 140-3 validated modules in the operating system, whereas Ubuntu and Red Hat tie validated packages and updates to subscriptions.',
      'Microsoft lists completed FIPS 140-3 validations for Windows Server 2022 Standard and Datacenter editions, and states that recent updates run required algorithm self-tests automatically.',
      'Canonical states that NIST-certified FIPS 140-3 modules for Ubuntu 22.04 LTS, along with the security-patched fips-updates package stream, are included through an Ubuntu Pro subscription.',
      'Red Hat states that Red Hat Enterprise Linux 9 and 10 are FIPS 140-3 only releases, delivered under Red Hat Enterprise Linux subscriptions.',
    ],
  },
  {
    section: 'fips-levels',
    id: 'practical-difference-level-2-tamper-evident-seals',
    question:
      'What is the practical difference between Level 2 tamper-evident seals and Level 3 active tamper zeroization?',
    answer: [
      'Level 2 tamper-evident seals reveal physical intrusion after it happens, while Level 3 active tamper response detects intrusion and automatically erases unprotected secrets.',
      'At Level 2, tamper-evident coatings or seals must break or leave visible evidence if someone opens the module or removes and reapplies a label.',
      'At Level 3, protection may include strong enclosures and circuitry that erases unprotected sensitive security parameters (SSPs), such as plaintext keys, when removable covers or doors are opened.',
      'Under NIST SP 800-140, any zeroized sensitive security parameter must no longer be retrievable or reusable.',
    ],
  },
  {
    section: 'fips-levels',
    id: 'labs-test-physical-tamper-evidence-zeroization-level',
    question:
      'How do labs test physical tamper evidence and zeroization for Level 3 and Level 4 hardware?',
    answer: [
      'Accredited cryptographic and security testing (CST) laboratories test Level 3 and Level 4 hardware through seal attacks, coating stress tests, zeroization checks, and environmental extremes.',
      'For tamper-evident labels, labs try chemical, mechanical, and thermal methods to remove and reapply a label without destroying it or leaving visible evidence.',
      "For hard coatings, labs attempt penetration with pointed handheld tools across the module's intended temperature range, and confirm that zeroized sensitive security parameters (SSPs) cannot be accessed.",
      'For environmental failure protection (EFP), labs push temperature and power-interface voltage past normal operating limits to confirm the module shuts down or immediately erases unprotected SSPs.',
    ],
  },
  {
    section: 'fips-levels',
    id: 'real-difference-fips-140-3-security-levels',
    question: 'What is the real difference between FIPS 140-3 Security Levels 1, 2, 3, and 4?',
    answer: [
      'Level 1 requires at least one approved cryptographic algorithm and production-grade components, with no specific physical security mechanisms required.',
      'Level 2 adds tamper-evident coatings or seals and role-based authentication, which verifies that an operator is authorized to assume a specific role.',
      'Level 3 adds identity-based authentication for individual operators, automatic tamper-response zeroization of unprotected secrets, and environmental failure protection or testing for voltage and temperature.',
      'Level 4 adds a complete physical tamper-detection envelope from any direction, mandatory environmental failure protection, and multi-factor identity-based authentication.',
    ],
  },
  {
    section: 'fips-lifecycle',
    id: 'you-pick-accredited-cst-lab-prepare-documentation',
    question: 'How do you pick an accredited CST lab and prepare documentation for FIPS 140-3?',
    answer: [
      'NIST requires using a Cryptographic and Security Testing (CST) laboratory accredited under the National Voluntary Laboratory Accreditation Program (NVLAP) and consulting labs directly for fees.',
      'Before submitting a module to the Cryptographic Module Validation Program (CMVP), approved cryptographic algorithms must first pass validation under the Cryptographic Algorithm Validation Program (CAVP).',
      'Vendors prepare required vendor documentation under NIST Special Publication 800-140A and draft the module Security Policy, which defines its security rules, under SP 800-140B Revision 1.',
      'Formal testing begins once a viable contract is signed and the module and all required documentation are delivered to the accredited laboratory.',
    ],
  },
  {
    section: 'fips-lifecycle',
    id: 'auditor-accept-module-cmvp-implementation-under-test',
    question:
      'Will an auditor accept a module on the CMVP Implementation Under Test or Modules In Process list?',
    answer: [
      'Under federal FIPS 140 rules, an auditor cannot treat an Implementation Under Test (IUT) or Modules In Process (MIP) listing as a completed validation.',
      'NIST states that both lists are for information purposes only, do not guarantee final validation, and that non-validated cryptography is viewed as providing no protection.',
      'In FedRAMP, the federal cloud program, 2026 rules allow risk-based decisions for some services, while Class D providers must use actively validated modules or patched update streams.',
    ],
  },
  {
    section: 'fips-lifecycle',
    id: 'buyer-legally-purchase-product-while-still-nists',
    question:
      "Can a buyer legally purchase a product while it is still on NIST's Modules In Process list?",
    answer: [
      'Private buyers without federal contracts may legally buy a pending product because NIST states that private sector organizations use Federal Information Processing Standards (FIPS) voluntarily.',
      'However, U.S. federal agencies and private companies with government contracts must comply with the Federal Information Security Management Act (FISMA), which mandates FIPS 140 validated modules.',
      'NIST states that FISMA no longer allows federal agencies to grant waivers for mandatory FIPS, and only validated modules meet federal requirements for protecting sensitive information.',
      'Because NIST lists Modules In Process for information purposes only without guaranteeing validation, a pending listing does not satisfy federal procurement rules for protected data.',
    ],
  },
  {
    section: 'fips-requirement-areas',
    id: 'fips-140-3-security-policy-auditors-ask',
    question: 'What is a FIPS 140-3 Security Policy, and why do auditors ask for it?',
    answer: [
      "A FIPS 140-3 Security Policy is a public PDF on NIST's Cryptographic Module Validation Program (CMVP) website summarizing a cryptographic module's capabilities and security information.",
      'Reviewers and auditors ask for it to confirm that the deployed module version matches the validated version and provides the required cryptographic services and protection.',
      'Under NIST SP 800-140B Rev. 1, the Security Policy also describes each approved mode of operation, meaning the compliant operating state, and how to configure it.',
      'It further specifies configuration rules for the operational environment, meaning the underlying hardware and operating system, along with procedures for secure installation, initialization, and startup.',
    ],
  },
  {
    section: 'fips-route-table',
    id: 'patching-critical-cve-immediately-void-fips-140',
    question: 'Does patching a critical CVE immediately void a FIPS 140-3 certificate?',
    answer: [
      'No, applying a patch for a Common Vulnerabilities and Exposures (CVE) flaw does not immediately void the existing certificate for the original unpatched version.',
      'However, NIST states that the newly patched version is not validated because changing the code leaves that modified portion untested outside the tested configuration.',
      'Once the vendor completes a CVE revalidation submission, the FIPS 140-3 Management Manual states that the previous vulnerable version is effectively revoked and removed from the certificate.',
    ],
  },
  {
    section: 'fips-route-table',
    id: 'critical-cve-hits-teams-have-choose-fast',
    question:
      'When a critical CVE hits, do teams have to choose between fast patching and FIPS validation?',
    answer: [
      'Under Cryptographic Module Validation Program (CMVP) rules, yes, patching a Common Vulnerabilities and Exposures (CVE) flaw creates a gap because NIST treats the patched version as unvalidated.',
      'Even so, NIST strongly recommends patching to protect systems and data, noting that organizations must decide through their own risk and patch management programs.',
      'NIST also provides an expedited CVE revalidation process so vendors can have an accredited laboratory test and submit the patched module quickly.',
      "For federal cloud services, FedRAMP's 2026 Cryptographic Module Use rules allow providers to use update streams, meaning patched release lines of actively validated modules.",
    ],
  },
  {
    section: 'fips-route-table',
    id: 'nist-revoke-fips-140-3-certificate-flaw',
    question: 'Does NIST revoke a FIPS 140-3 certificate when a flaw is found?',
    answer: [
      "Not automatically, because NIST and Canada's cyber agency investigate the flaw with the testing lab before choosing revocation, a caveat warning, or no action.",
      'When a vendor or testing lab discovers a validation issue, it must notify the Cryptographic Module Validation Program with a proposed schedule to submit a correction.',
      'If corrections are not made in time, the program may move the certificate to the historical or revocation list.',
      'Once a certificate is revoked, the module validation is no longer valid and deployments may not reference it to show FIPS 140-3 compliance.',
    ],
  },
  {
    section: 'fips-route-table',
    id: 'slightly-newer-linux-kernel-void-fips-140',
    question: 'Does a slightly newer Linux kernel void FIPS 140-3 compliance?',
    answer: [
      'Not necessarily for a Level 1 operational environment, the system running the module, because an unmodified software module stays compliant on a compatible operating system.',
      'However, the validation certificate only covers tested configurations, so the Cryptographic Module Validation Program makes no statement about correct operation or key strength on unlisted kernels.',
      'To list a compatible untested environment in the Security Policy document, the vendor works with a testing lab to submit a Vendor Affirmed Operational Environment update.',
      'To gain formal program assurance on the newer kernel, or if code changes are needed to run there, the vendor submits an Operational Environment Update.',
    ],
  },
  {
    section: 'fips-route-table',
    id: 'licensing-rebranding-validated-module-faster-cheaper-full',
    question:
      'Is licensing and rebranding a validated module faster and cheaper than full validation?',
    answer: [
      "In NIST's review process, rebranding has lower government fees of $2,500 versus $16,000 to $19,000 for full validation and uses a separate queue expected to run faster.",
      "Under the Rebrand route, the module must stay identical to the original equipment manufacturer's validated module, with no bug fixes or new tested systems added.",
      'The submission also requires written approval from the original manufacturer defining who controls the codebase, handles updates, fixes vulnerabilities, and permits further rebrands.',
      "Finally, a rebrand inherits the original certificate's expiration date, called the sunset date, rather than starting a new five-year period like a Full Submission.",
    ],
  },
  {
    section: 'fips-route-table',
    id: 'vendor-affirmation-cover-compiling-validated-open-source',
    question:
      'Does vendor affirmation cover compiling a validated open-source module on another Linux system?',
    answer: [
      'No, vendor affirmation only covers unlisted environments that the module vendor itself adds to the Security Policy document through a Vendor Affirmed Operational Environment submission.',
      'A user compiling from source may recompile unmodified code only if the Security Policy provides specific build instructions and the user follows them without modification.',
      'For a Level 1 operational environment, meaning the system running the module, a user may affirm compliance on a compatible processor and operating system.',
      'However, the Cryptographic Module Validation Program makes no statement about correct operation or key strength on any environment not listed on the validation certificate.',
    ],
  },
  {
    section: 'fips-what-it-is',
    id: 'runs-cmvp-both-u-s-canadian-governments',
    question: 'Who runs the CMVP, and why do both the U.S. and Canadian governments manage it?',
    answer: [
      'The National Institute of Standards and Technology and the Canadian Centre for Cyber Security jointly manage the Cryptographic Module Validation Program, launched in 1995.',
      'Before the program existed, each government office evaluated encryption products separately without standardized requirements, forcing vendors to support separate reviews for each office.',
      'Running one joint program creates a uniform assessment accepted by federal agencies in both countries to protect sensitive unclassified government information.',
    ],
  },
  {
    section: 'fips-what-it-is',
    id: 'fips-140-3-fit-into-fedramp-cmmc',
    question: 'How does FIPS 140-3 fit into FedRAMP, CMMC, SOC 2, and HIPAA?',
    answer: [
      'Federal and defense frameworks tie encryption directly to federal module validation, whereas healthcare and commercial audit frameworks do not mandate FIPS 140-3 by name.',
      'Under FedRAMP, the federal cloud security program, Class D providers must use actively validated cryptographic modules or their update streams, and Class C providers should do so.',
      'Under the Cybersecurity Maturity Model Certification (CMMC) Level 2 rules for defense contractors, systems protecting Controlled Unclassified Information must employ FIPS-validated cryptography under NIST SP 800-171.',
      'By contrast, the HIPAA Security Rule treats encryption as an addressable safeguard, and SOC 2 evaluates broader security controls without naming FIPS 140-3.',
    ],
  },
  {
    section: 'fips-what-it-is',
    id: 'fips-140-3-required-fedramp-cmmc-strong',
    question: 'Is FIPS 140-3 required for FedRAMP and CMMC, or is strong encryption enough?',
    answer: [
      'Strong unvalidated encryption is usually not enough, because NIST views unvalidated cryptography as providing no protection, equivalent to unprotected plaintext.',
      'Under CMMC Level 2 regulations for defense contractors, organizations protecting Controlled Unclassified Information must use FIPS-validated cryptography as required by NIST SP 800-171.',
      'Under FedRAMP rules for federal cloud services, Class D providers must use active validated cryptographic modules or approved update streams when protecting federal customer data.',
      "Since September 22, 2026, only FIPS 140-3 validations remain on NIST's active list, because older FIPS 140-2 certificates moved to the Historical List.",
    ],
  },
  {
    section: 'fips-what-it-is',
    id: 'docker-kubernetes-containers-inherit-host-operating-systems',
    question:
      "Do Docker and Kubernetes containers inherit the host operating system's FIPS 140-3 validation?",
    answer: [
      "No, containers do not automatically inherit the host operating system's FIPS 140-3 validation for cryptographic libraries packaged inside the container image.",
      'Canonical states that a FIPS container image contains validated cryptographic packages such as OpenSSL and must run on a FIPS-enabled host operating system kernel.',
      'Canonical likewise states that FIPS 140-3 functionality in its Kubernetes requires deployment on a FIPS-enabled Ubuntu LTS host operating system.',
    ],
  },
  {
    section: 'fips-what-it-is',
    id: 'changed-fips-140-2-fips-140-3',
    question: 'What changed between FIPS 140-2 and FIPS 140-3 that makes migration difficult?',
    answer: [
      'FIPS 140-3 points to international ISO standards for its requirements and testing, which NIST says brings few major technical changes but several procedural ones.',
      'Since November 2020, module submissions under both standards must also justify that any entropy source, meaning the component supplying unpredictable data, conforms to NIST SP 800-90B.',
      'Modules must also provide a service indicator showing when an operation uses an approved algorithm, and pass pre-operational integrity and conditional algorithm self-tests.',
      'Vendors must also follow the NIST SP 800-140B Security Policy structure and track known security flaws using the National Vulnerability Database during and after validation.',
    ],
  },
]
