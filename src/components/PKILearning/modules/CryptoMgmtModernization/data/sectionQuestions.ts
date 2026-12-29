// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'asset-classes',
    id: 'cbom-cryptographic-inventory-differ-from-server-list',
    question: 'What is a CBOM, and how does a cryptographic inventory differ from a server list?',
    answer: [
      'A CBOM is a Cryptography Bill of Materials, a structured inventory that records cryptographic algorithms, keys, certificates, and their links to software components.',
      'Whereas a normal asset list tracks hardware, software, virtual infrastructure, and online accounts, a cryptographic inventory maps which services and systems depend on cryptography.',
      'OWASP CycloneDX notes that this deeper detail lets organizations spot deprecated algorithms, expired certificates, and dependencies that need quantum-safe upgrades.',
    ],
  },
  {
    section: 'asset-classes',
    id: 'open-source-scanners-generate-cyclonedx-1-6',
    question: 'Which open-source scanners generate CycloneDX 1.6 CBOMs for Go, Python, and Java?',
    answer: [
      'Both CBOMkit with its Sonar Cryptography plugin and OWASP cdxgen can generate CycloneDX 1.6 Cryptography Bills of Materials, or CBOMs, for Go, Python, and Java repositories.',
      'Sonar Cryptography lets users select CycloneDX 1.6 or 1.7 output and scans Java and Python by default, while Go scanning requires a build with Go support.',
      'cdxgen targets CycloneDX 1.6, 1.7, and 2.0 and collects source-level algorithm evidence for Java, Go, and Python alongside certificates, keystores, and key material.',
    ],
  },
  {
    section: 'asset-classes',
    id: 'cyclonedx-versions-support-cboms-open-source-scanners',
    question:
      'Which CycloneDX versions support CBOMs, and which open-source scanners produce them?',
    answer: [
      'CycloneDX introduced native Cryptography Bill of Materials, or CBOM, support in version 1.6 in April 2024 and expanded it in version 1.7 in October 2025.',
      'CBOMkit is an open-source toolset that scans source code, directories, and container images to write a CBOM in CycloneDX JSON format.',
      'cdxgen also generates CBOMs targeting CycloneDX 1.6, 1.7, and 2.0 from source code, keystores, certificates, and configuration files for protocols such as TLS and SSH.',
      'CBOMkit documents limits on file scanning, noting that it does not decrypt encrypted keys or validate certificate dates, revocation, or trust paths.',
    ],
  },
  {
    section: 'asset-classes',
    id: 'goes-into-cryptography-bill-materials-cbom-differ',
    question:
      'What goes into a Cryptography Bill of Materials (CBOM), and how does it differ from an SBOM?',
    answer: [
      'A Cryptography Bill of Materials (CBOM) catalogs cryptographic assets like algorithms, keys, certificates, and protocols, whereas a Software Bill of Materials (SBOM) lists software components and dependencies.',
      'OWASP CycloneDX defines CBOM entries for algorithms with key lengths, protocols with cipher suites (agreed security settings), digital certificates, and related material like keys and tokens.',
      'By contrast, CISA describes an SBOM as a nested list of software ingredients, tracking first-party and third-party libraries, their versions, and how components connect.',
    ],
  },
  {
    section: 'asset-classes',
    id: 'organizations-need-separate-clm-kms-secrets-manager',
    question:
      'Do organizations need a separate CLM, KMS, and secrets manager, or can one platform handle all three?',
    answer: [
      'One platform can combine basic key, secret, and certificate storage, though some providers recommend separate services for each type of asset.',
      'AWS separates these roles across AWS KMS for hardware-protected encryption keys, AWS Secrets Manager for rotating application credentials, and AWS Certificate Manager for digital certificates.',
      'AWS states that each tool handles a distinct job and recommends separate services for encryption keys, secrets, and private keys with certificates.',
      'Microsoft states that Azure Key Vault combines keys, secrets, and certificates in one service, but automatic certificate renewal only works with selected partner certificate authorities.',
    ],
  },
  {
    section: 'asset-classes',
    id: 'aws-azure-handle-all-certificates-keys-cryptographic',
    question:
      'Do AWS and Azure handle all certificates, keys, and cryptographic libraries for cloud workloads?',
    answer: [
      'No, under the cloud shared responsibility model, AWS and Azure protect the underlying cloud infrastructure while customers still manage their own data, application software, and encryption decisions.',
      'AWS states that customers running virtual servers own the guest operating system, patches, and any installed application software or utilities, which is where application cryptographic libraries live.',
      'Microsoft states that customers always retain responsibility for data protection and encryption decisions, plus application code security, configuration, and access controls on managed platform services.',
      'AWS documentation shows that even with cloud key and certificate services, customers can still set key access policies and import certificates from third parties.',
    ],
  },
  {
    section: 'asset-classes',
    id: 'difference-encryption-key-digital-certificate-cryptographic',
    question:
      'What is the difference between an encryption key, a digital certificate, and a cryptographic library?',
    answer: [
      'An encryption key controls a cryptographic calculation, a digital certificate proves who owns a public key, and a cryptographic library is the software running those calculations.',
      'NIST defines a cryptographic key as a parameter used with an algorithm so someone holding the key can run or reverse operations like encryption or digital signing.',
      'NIST defines a public key certificate as a data set holding a public key, digitally signed by a trusted authority to bind that key to an entity.',
      'A cryptographic library, such as the OpenSSL software library, is a software toolkit implementing cryptographic functions like encryption and key generation for applications to call.',
    ],
  },
  {
    section: 'why-now',
    id: 'must-follow-nsa-cnsa-2-0-transition',
    question:
      'Who must follow NSA CNSA 2.0 transition dates, and are private software vendors affected?',
    answer: [
      "Only National Security Systems must follow NSA's CNSA 2.0 transition dates, while private software and hardware vendors are pulled in when supplying products for those systems.",
      'Under federal rules, a National Security System is an information or telecommunications system operated by an agency, a contractor, or another organization for an agency.',
      'NSA states that CNSSP 15, the national security cryptographic policy, requires CNSA 2.0 algorithms in all new National Security System acquisitions by January 1, 2027.',
      'NSA encourages commercial vendors to deploy CNSA 2.0 in their products, though it is not an NSA requirement outside National Security Systems.',
    ],
  },
  {
    section: 'why-now',
    id: '10-day-domain-validation-reuse-limit-affect',
    question:
      'How does the 10-day domain validation reuse limit affect automated renewals across hundreds of subdomains?',
    answer: [
      'A 10-day reuse limit forces automated clients to prove domain control far more often during certificate renewals across many subdomains.',
      "Let's Encrypt notes that live validation requires client access to serve HTTP-01 web tokens or update DNS-01 text records, where propagation can take an hour.",
      "Let's Encrypt explains that wildcard certificates covering multiple subdomains use DNS-01 and can delegate validation records to a separate zone.",
      "Let's Encrypt caps new certificates at 50 per registered domain weekly, though renewals coordinated through ACME Renewal Information, an automated renewal signal, bypass all rate limits.",
    ],
  },
  {
    section: 'why-now',
    id: 'eu-dora-regulation-expect-from-banks-cryptographic',
    question:
      'What does the EU DORA regulation expect from banks for cryptographic key management and algorithm updates?',
    answer: [
      'Under the EU Digital Operational Resilience Act technical standards, banks must govern cryptographic keys across their full life cycle and update algorithms when cryptanalysis weakens them.',
      'Article 7 requires policies covering generating, renewing, storing, backing up, archiving, retrieving, transmitting, retiring, revoking, and destroying keys, plus controls against loss, unauthorized access, disclosure, and modification.',
      'Banks must also implement methods to replace lost, compromised, or damaged keys, keep an updated certificate register for important assets, and renew certificates promptly before expiration.',
      'Article 6 requires updating cryptographic technology as cryptanalysis, the study of breaking ciphers, advances, or adopting mitigation and monitoring measures when updates cannot be applied.',
    ],
  },
  {
    section: 'why-now',
    id: 'automate-internal-private-certificate-authority-certificates',
    question:
      'Why automate internal private certificate authority certificates when they are not exposed to the public internet?',
    answer: [
      'Automating certificates from an internal private certificate authority prevents internal service outages, cuts manual errors at scale, and enables rapid replacement during security incidents.',
      'NIST explains that Transport Layer Security certificates, which encrypt and authenticate connections, protect both public and internal services, and poor management causes major outages.',
      'NIST adds that manual certificate handling is error prone and resource intensive, prevents rapid recovery from authority compromises, and makes shorter validity periods harder to sustain.',
      'NIST also notes that vetting certificate requests prevents rogue certificates from impersonating legitimate servers inside the organization.',
    ],
  },
  {
    section: 'why-now',
    id: 'auditors-care-about-cryptographic-libraries-inside-third',
    question:
      'Why do auditors care about cryptographic libraries inside third-party applications if a website already uses HTTPS?',
    answer: [
      'Auditors inspect cryptographic libraries inside third-party software because applications protect stored data and internal traffic beyond public website HTTPS and can hide unpatched vulnerabilities.',
      'NIST notes that cryptographic architecture protects data at rest, in transit, and in use, and that software libraries need standard update mechanisms to avoid security pitfalls.',
      'NIST guidance on secure software development recommends verifying third-party components throughout their life cycles and regularly checking for publicly known vulnerabilities vendors have not fixed.',
      'For regulated systems, NIST explains that federal agencies rely on modules validated under FIPS 140-3, a government cryptographic testing standard, to procure secure equipment.',
    ],
  },
  {
    section: 'why-now',
    id: 'real-world-risk-keeping-long-lived-signing',
    question:
      'What is the real-world risk of keeping long-lived signing keys and SSH host keys for years without a known breach?',
    answer: [
      'Keeping signing keys and Secure Shell host keys for years widens the damage from an undetected leak, lets algorithms weaken, and complicates safe key rotation.',
      "NIST explains that limiting a key's cryptoperiod, its authorized usage span, caps exposure from a single compromise and bounds an algorithm's effective lifetime.",
      "NIST warns that disclosing a private signing key makes all data signed by that key suspect, while improved computing or cryptanalysis can erode an algorithm's security strength.",
      'For Secure Shell servers, NIST notes that a copied private host key enables man-in-the-middle impersonation attacks and recommends regular key rotation and host certificates to simplify rotation.',
    ],
  },
  {
    section: 'why-now',
    id: 'by-dates-nist-plan-deprecate-disallow-rsa',
    question: 'By what dates does NIST plan to deprecate and disallow RSA and ECC?',
    answer: [
      'NIST plans to deprecate quantum-vulnerable public-key cryptography such as RSA and elliptic curve cryptography (ECC) after 2030 and disallow it after 2035.',
      'In NIST terms, deprecated means an algorithm may be used but carries some security risk, while disallowed means it is no longer allowed for that purpose.',
      'This timeline covers approved RSA and ECC key sizes of at least 112 bits of classical security strength, replacing an earlier projected 2031 cutoff for 112-bit strength.',
      'However, application-specific NIST guidelines may set earlier dates, and federal high-value systems must move to quantum-resistant key establishment by December 31, 2030.',
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
  {
    section: 'why-now',
    id: 'pci-dss-4-0-1-require-automated',
    question:
      'Does PCI DSS 4.0.1 require an automated certificate inventory or allow a manual process?',
    answer: [
      'PCI DSS 4.0.1 does not explicitly require an automated certificate inventory, so a documented manual process remains permitted under Requirement 4.2.1.1.',
      'Requirement 4.2.1.1 states that an inventory of trusted keys and certificates protecting Primary Account Numbers (PAN) during transmission is maintained, and became required on March 31, 2025.',
      'Assessors check compliance by examining documented policies, procedures, and the inventory itself, and version 4.0.1 added no new requirements beyond version 4.0.',
    ],
  },
  {
    section: 'why-now',
    id: 'pci-dss-4-0-dora-require-cryptographic',
    question: 'What do PCI DSS 4.0 and DORA require for cryptographic inventory and key rotation?',
    answer: [
      'Neither PCI DSS 4.0 nor EU DORA sets a fixed calendar interval for key rotation, but both require documented inventories and lifecycle rules during audits.',
      'PCI DSS 4.0 requires an inventory of transmission keys and certificates, plus an annual review of all cryptographic cipher suites and protocols in use.',
      'For key rotation, PCI DSS Requirement 3.7.4 requires changing keys when their defined cryptoperiod, meaning their authorized usage lifespan, ends based on industry guidelines.',
      'DORA technical standards require an up-to-date register of certificates for critical assets, full key-lifecycle rules, and prompt certificate renewal before expiration.',
    ],
  },
  {
    section: 'why-now',
    id: '47-day-certificates-improve-security-force-automation',
    question:
      'Do 47-day certificates improve security or force automation that causes more outages?',
    answer: [
      'Shorter 47-day certificates improve security by capping how long compromised or inaccurate certificates remain trusted, while also raising outage risks when renewal processes lag.',
      'The CA/Browser Forum explains that certificate revocation status services are unreliable to some degree, whereas browser enforcement of certificate expiration dates is highly reliable.',
      "Let's Encrypt states that shorter lifetimes limit damage from key compromise and encourage automated renewals, which it considers essential for reliability.",
      'Sectigo warns that 47-day certificates shrink the margin for error from months to weeks, so even small renewal delays or missed renewals can trigger outages.',
    ],
  },
  {
    section: 'asset-classes',
    id: 'cryptographic-discovery-tools-scan-networks-codebases-withou',
    question:
      'How do cryptographic discovery tools scan networks and codebases without disrupting production servers?',
    answer: [
      'Discovery tools avoid disrupting production servers by monitoring network traffic passively, scanning source code offline, and querying cloud services through read-only interfaces.',
      'NIST SP 800-115 explains that passive discovery monitors live network traffic without sending probing packets, and excluding disruptive tests helps reduce outages.',
      "The Post-Quantum Cryptography Alliance's CBOMkit documentation states that static scanners inspect source code, local files, and container images for certificates, keys, and credentials without recording secret values.",
      'AWS documents that managed key services never export unencrypted key material, so read-only calls like DescribeKey safely collect key state, origin, and expiration metadata.',
    ],
  },
  {
    section: 'asset-classes',
    id: 'organization-build-first-complete-cryptographic-inventory-ac',
    question:
      'How can an organization build its first complete cryptographic inventory across on-premises servers and multiple public clouds?',
    answer: [
      "Organizations build an initial cross-environment inventory by starting with sensitive data, scanning on-premises servers, querying each cloud provider's inventory service, and merging records into one format.",
      'NIST CSWP 39 recommends an asset-centric inventory guided by data criticality, while NIST SP 1800-16 combines network scanning with authenticated configuration discovery to locate local key stores.',
      "AWS Config aggregators and AWS Certificate Manager collect multi-account data, Microsoft's Azure Resource Graph queries across subscriptions, and Google's Cloud Asset Inventory exports cloud asset metadata.",
      'Teams can unify discovered algorithms, keys, certificates, and software relationships into one CycloneDX Cryptography Bill of Materials, a standardized format for tracking cryptographic assets.',
    ],
  },
  {
    section: 'asset-classes',
    id: 'gives-more-accurate-cryptographic-inventory-static-code',
    question:
      'Which gives a more accurate cryptographic inventory: static code analysis or passive network traffic scanning?',
    answer: [
      'Neither method alone gives a complete cryptographic inventory because static code analysis and passive network scanning have opposite blind spots and accuracy trade-offs.',
      'Static code scanners inspect source files, dependencies, and configurations at rest, yet without tracing how results are used they flag non-actionable calls needing manual review.',
      'Similarly, CycloneDX notes that component lists need exploitability context because listed software components do not always translate into exploitable runtime risks.',
      'Passive scanning observes live connections, yet NIST SP 800-115 warns it misses quiet hosts, and NIST SP 1800-16 notes network discovery cannot reveal the type of key store.',
    ],
  },
  {
    section: 'asset-classes',
    id: 'vendors-mean-by-machine-identities-non-human',
    question:
      'What do vendors mean by machine identities and non-human identities when discussing certificates and keys?',
    answer: [
      'Machine identities and non-human identities refer to the digital credentials that servers, applications, workloads, and automated systems use to authenticate without human involvement.',
      'NIST SP 1800-16 describes Transport Layer Security (TLS) server certificates as trusted machine identities that let clients cryptographically verify servers and protect communications.',
      'OWASP defines non-human identities more broadly as identities for applications, workloads, bots, and automated systems that authenticate using certificates, cryptographic keys, tokens, and passwords.',
      'NIST SP 1800-16 warns that because certificates and private keys act as machine identities, a fraudulent certificate or compromised key lets an attacker impersonate a server.',
    ],
  },
  {
    section: 'asset-classes',
    id: 'where-undocumented-organization-start-building-cryptographic',
    question: 'Where should an undocumented organization start building a cryptographic inventory?',
    answer: [
      'CISA, NSA, and NIST advise correlating the cryptographic inventory with existing asset, identity, and endpoint inventories, and CISA lists high impact systems and high value assets first.',
      'NIST SP 1800-38B outlines a three part approach that scans managed systems, captures network traffic crossing the public internet, and inspects codebases in automated build pipelines.',
      'NIST SP 1800-38B also highlights scanning compiled binaries when source code is unavailable and building a cryptography bill of materials, a digital record of cryptographic components.',
      'For legacy or custom software that automated scanners miss, CISA notes organizations may have to ask vendors for algorithm details and maintain manual tracking.',
    ],
  },
  {
    section: 'cpm-defined',
    id: 'crypto-agility-product-you-buy-way-designing',
    question: 'Is crypto-agility a product you buy or a way of designing software?',
    answer: [
      'Crypto-agility is a design capability built into software, protocols, and infrastructure rather than a standalone product you buy.',
      'NIST explains that achieving crypto-agility requires designing systems to accommodate new cryptographic algorithms and varying key sizes while preserving ongoing operations.',
      'Software supports this by separating core system logic from cryptographic operations through an application programming interface, a standard software boundary connecting apps to cryptographic libraries.',
      'The Internet Engineering Task Force adds that protocol implementations should be modular so developers can easily insert new algorithms or algorithm suites.',
    ],
  },
  {
    section: 'dual-loop',
    id: 'commercial-cryptographic-discovery-scanner-automatically-fin',
    question:
      'Can a commercial cryptographic discovery scanner automatically find all hidden keys and libraries?',
    answer: [
      'No, commercial cryptographic discovery scanners cannot automatically find every hidden key, library, or embedded algorithm across an organization.',
      'CISA reports that software packages with embedded cryptography, customized applications, and certain operating systems may not be discoverable using automated tools.',
      'CISA also notes that metadata needed to identify vulnerable software packages, file systems, databases, or documents may not be available through automated discovery alone.',
      'A NIST example team concludes that multiple discovery products may be necessary, and CISA adds that vendor requests and manual tracking may be needed too.',
    ],
  },
  {
    section: 'five-pillars',
    id: 'acme-renewal-information-ari-certificate-authorities-pushing',
    question:
      'What is ACME Renewal Information (ARI) and why are certificate authorities pushing ACME clients to support it?',
    answer: [
      'ACME Renewal Information (ARI) is an extension to the Automated Certificate Management Environment (ACME) protocol that lets certificate authorities suggest renewal windows to clients.',
      'Under RFC 9773, a certificate authority can signal early renewal before a mass revocation or stagger renewals to reduce load spikes.',
      "RFC 9773 notes that fixed renewal schedules hinder changing certificate lifetimes, while Let's Encrypt plans to cut default lifetimes from 90 days to 45 days.",
      "Let's Encrypt says that ACME clients supporting ARI will move to the earlier renewals that shorter certificates need automatically.",
    ],
  },
  {
    section: 'five-pillars',
    id: 'certificate-renewal-key-rotation-managed-long-lived',
    question:
      'How are certificate renewal and key rotation managed on long-lived air-gapped industrial and IoT devices?',
    answer: [
      'Long-lived industrial and IoT devices can pair a factory Initial Device Identifier (IDevID) certificate with an owner-issued Local Device Identifier (LDevID) certificate.',
      'Under RFC 8995, a local registrar without live access to the manufacturer can fetch pre-issued nonceless vouchers in advance for offline onboarding.',
      'In segmented industrial networks with offline or asynchronous links, RFC 9483 uses the Certificate Management Protocol (CMP) with delayed polling to update certificates and keys.',
      'RFC 9483 also lets devices request updated root or intermediate certificate authority certificates over the same protocol.',
    ],
  },
  {
    section: 'five-pillars',
    id: 'automated-certificate-renewals-silently-fail-load-balancers',
    question:
      'Why do automated certificate renewals silently fail on load balancers and firewalls?',
    answer: [
      'Automated renewals often break on network appliances when firewalls block validation traffic or when high-availability (HA) clusters fail to synchronize updated certificates.',
      "Let's Encrypt notes that HTTP-01 domain validation fails when operators firewall off port 80, the only port on which that challenge can run.",
      'Palo Alto Networks reports HA sync failures when a peer lacks a certificate, and Fortinet documents HA clusters going out of sync after ACME imports.',
      "Because Let's Encrypt ended expiration emails in June 2025, it recommends third-party monitoring so failed renewals are caught before certificates expire.",
    ],
  },
  {
    section: 'five-pillars',
    id: 'website-still-show-expired-certificate-error-after',
    question:
      'Why does a website still show an expired certificate error after installing a renewed certificate?',
    answer: [
      'An expired certificate error often persists because web servers keep old certificates in memory until they reload their configuration.',
      'Amazon Web Services states that a load balancer, which distributes traffic across servers, terminates front-end connections using the certificate on its listener.',
      'Cloudflare states that it does not manage renewal for custom certificates on its content delivery network, leaving customers responsible for updating them before expiration.',
      'The National Institute of Standards and Technology notes that outages also persist when certificates are not updated across all load-balanced servers or when supporting chain certificates expire.',
    ],
  },
  {
    section: 'five-pillars',
    id: 'acme-scep-est-compare-enrolling-internal-laptops',
    question: 'How do ACME, SCEP, and EST compare for enrolling internal laptops and IoT devices?',
    answer: [
      'Simple Certificate Enrollment Protocol (SCEP) can authenticate with a shared secret and sends already encrypted messages over HTTP, whereas EST and Automatic Certificate Management Environment (ACME) require HTTPS.',
      'Microsoft states that Intune, a device management platform for laptops and phones, supports SCEP, while Apple states that its devices support ACME with hardware key attestation.',
      'RFC 7030, Enrollment over Secure Transport (EST), recommends client certificate authentication and provides a renewal path, and RFC 9148 adapts EST for constrained devices.',
      'RFC 8894 notes that SCEP lacks a revocation method and leaves capability responses unauthenticated, allowing downgrade attacks if weak algorithms remain enabled.',
    ],
  },
  {
    section: 'five-pillars',
    id: 'production-tls-certificates-still-expire-cause-outages',
    question:
      'Why do production TLS certificates still expire and cause outages despite ACME automation and monitoring alerts?',
    answer: [
      'Production Transport Layer Security (TLS) certificates still expire when validation challenges fail, running servers do not reload renewed files, or untracked certificates sit outside inventory.',
      "Let's Encrypt notes that Automatic Certificate Management Environment (ACME) checks fail if port 80 is blocked, validation files miss servers, or DNS automation lacks an API.",
      'The nginx documentation explains that a running server needs a signal before it rereads its configuration, so renewed files need a reload step.',
      'The National Institute of Standards and Technology reports that outages also occur when administrators ignore alerts, change roles leaving alerts unmonitored, or miss load-balanced servers.',
    ],
  },
  {
    section: 'five-pillars',
    id: 'open-source-cert-manager-enough-kubernetes-heavy',
    question:
      'When is open-source cert-manager enough for a Kubernetes-heavy shop, and when do teams outgrow it?',
    answer: [
      'Open-source cert-manager automates certificates inside Kubernetes container clusters, while broader environments outgrow it when they require enterprise discovery, central inventory, and auditing beyond Kubernetes.',
      "The cert-manager documentation states that it creates and renews Transport Layer Security (TLS) certificates for Kubernetes or OpenShift workloads from Let's Encrypt, HashiCorp Vault, and private authorities.",
      'The cert-manager project also offers approver-policy to approve or deny certificate requests inside a cluster using custom policy rules.',
      'The National Institute of Standards and Technology recommends a central certificate inventory, network discovery for unapproved or self-signed certificates, and regular compliance audits across all enterprise systems.',
    ],
  },
  {
    section: 'five-pillars',
    id: 'browsers-servers-check-revoked-certificates-without-ocsp',
    question: 'How do browsers and servers check revoked certificates without OCSP?',
    answer: [
      'Without Online Certificate Status Protocol (OCSP) lookups, certificate authorities publish Certificate Revocation Lists (CRLs), and browsers check locally stored revocation data instead of querying live.',
      'Chromium states that Chrome crawls these CRLs to push a subset of revoked certificates in CRLSets instead of running online checks by default.',
      'Mozilla states that Firefox uses CRLite, a compact local encoding updated every 12 hours that checks all revoked certificates from public Certificate Transparency logs.',
      "Let's Encrypt states that non-browser software should operate without OCSP URLs, while six-day short-lived certificates expire quickly to limit compromise windows without revocation URLs.",
    ],
  },
  {
    section: 'five-pillars',
    id: 'most-realistic-first-step-move-off-manual',
    question:
      'What is the most realistic first step to move off a manual TLS certificate spreadsheet?',
    answer: [
      'NIST recommends starting by replacing manual tracking with automated discovery, using certificate authority imports for fast initial population and network scans to locate untracked certificates.',
      'NIST also advises monitoring Certificate Transparency logs, which are publicly searchable logs of issued public certificates, to catch unauthorized or untracked domain certificates.',
      'NIST recommends assigning certificate ownership to multi-person functional groups and enabling advance expiration alerts, such as at 90, 60, and 30 days.',
      'To reduce manual errors, NIST recommends automating certificate enrollment and installation using standard protocols such as Automatic Certificate Management Environment (ACME).',
    ],
  },
  {
    section: 'five-pillars',
    id: 'growing-company-run-certificate-automation-solely-lets',
    question:
      "Can a growing company run certificate automation solely on Let's Encrypt and open-source ACME clients?",
    answer: [
      "Free tools like Let's Encrypt and open-source Automatic Certificate Management Environment (ACME) clients work well for public web servers, yet growing companies hit clear limits.",
      "Let's Encrypt states that its free certificates cover domain-named servers, but it offers no direct support, no organization validation, and no code signing or email encryption.",
      "Let's Encrypt also cannot issue certificates for internal names lacking a public top-level domain, and every issued certificate is published in public Certificate Transparency logs.",
      'NIST notes that larger environments need a central inventory for monitoring and proprietary automation for vendor systems that do not support standard enrollment protocols like ACME.',
    ],
  },
  {
    section: 'five-pillars',
    id: 'teams-outgrow-kubernetes-cert-manager-lets-encrypt',
    question:
      "When do teams outgrow Kubernetes cert-manager with Let's Encrypt and need Vault PKI or Venafi?",
    answer: [
      "Teams outgrow Kubernetes cert-manager with Let's Encrypt when they need private Public Key Infrastructure (PKI), centralized policy enforcement, or certificate management beyond Kubernetes clusters.",
      'Cert-manager documentation notes that teams add HashiCorp Vault when Vault already runs in their infrastructure or when a basic local certificate authority issuer lacks needed features.',
      'HashiCorp states that Vault PKI issues dynamic, short-lived private certificates at large workload scale using built-in authentication and authorization without manual signing workflows.',
      'Cert-manager and CyberArk documentation show that Venafi, later renamed CyberArk Certificate Manager, adds policy zones for application ownership plus network discovery of certificates and keys.',
    ],
  },
  {
    section: 'five-pillars',
    id: 'self-signed-certificates-hardcoded-api-keys-keep',
    question:
      'Why do self-signed certificates and hardcoded API keys keep reappearing after cleanup?',
    answer: [
      'One-time cleanups fail because manual processes cannot keep pace with new deployments, so teams keep creating self-signed certificates and hardcoded secrets.',
      'OWASP notes that secrets hardcoded in source code, configuration files, or container definitions leak back out unless organizations centralize secrets storage and provisioning.',
      'NIST SP 1800-16 states that manually maintaining a certificate inventory is nearly impossible, so teams need automated discovery and enrollment to replace self-signed certificates.',
      'OWASP also recommends detecting secrets at the developer level before code is committed, for example in the code editor or with a pre-commit hook.',
    ],
  },
  {
    section: 'five-pillars',
    id: 'using-fips-validated-crypto-library-make-application',
    question:
      'Does using a FIPS-validated crypto library make an application automatically secure and audit-proof?',
    answer: [
      'No, using a FIPS-validated cryptographic library does not make an application automatically secure or audit-proof because validation only covers the cryptographic module itself.',
      "OpenSSL's FIPS 140-3 Security Policy specifies required settings for its approved mode, and invoking non-approved algorithms places the module into a non-approved mode.",
      "OpenSSL's Security Policy also makes the calling application responsible for calling primitives in sequence, managing keys properly, and supplying a compliant entropy source for randomness.",
      'Application misuse still breaks security, as NIST SP 800-38D warns that reusing a unique starting value called an initialization vector can compromise encryption assurance almost entirely.',
    ],
  },
  {
    section: 'five-pillars',
    id: 'moving-fips-140-2-certificates-historical-list',
    question:
      'Does moving FIPS 140-2 certificates to the historical list force immediate upgrades to FIPS 140-3?',
    answer: [
      'No, moving FIPS 140-2 certificates to the Historical list does not revoke them or force immediate replacement of existing cryptographic libraries and hardware security modules (HSMs).',
      'After September 21, 2026, NIST moved FIPS 140-2 certificates to the Historical list, limiting them to existing systems while active FIPS 140-3 modules cover new systems.',
      'NIST states that agencies may make their own risk determination on whether to keep running historical modules based on where and how each module is used.',
      'For FedRAMP cloud services awaiting FIPS 140-3 approval, FedRAMP states providers can stay on historical modules or move early, tracking either choice as an open vulnerability.',
    ],
  },
  {
    section: 'five-pillars',
    id: 'acme-certificate-automation-work-internal-servers-unreachabl',
    question:
      'How does ACME certificate automation work for internal servers unreachable from the internet?',
    answer: [
      'Internal servers unreachable from the internet can automate certificates using Automated Certificate Management Environment (ACME) DNS-01 challenges, an internal private CA, or a separate validation server.',
      "With the DNS-01 challenge, Let's Encrypt explains that clients create a DNS TXT text record instead of opening port 80, validating non-public web servers.",
      "Let's Encrypt also notes that teams can delegate challenge records using a CNAME alias to a dedicated validation server, or validate separately and copy certificates internally.",
      'Smallstep notes that organizations can also run a private internal certificate authority with ACME, letting internal machines obtain certificates automatically without internet exposure or human interaction.',
    ],
  },
  {
    section: 'five-pillars',
    id: 'rotating-encryption-keys-every-30-days-improve',
    question:
      'Does rotating encryption keys every 30 days improve security, or just increase outage risk?',
    answer: [
      'Rotating encryption keys every 30 days is not automatically safer, because NIST SP 800-57 warns that frequent manual key changes can increase exposure risk through human error.',
      "NIST SP 800-57 instead bases each cryptoperiod, a key's authorized lifetime, on data volume and algorithm limits, allowing up to two years for low-volume symmetric keys.",
      'NIST SP 800-57 also notes that keys protecting stored data generally use longer cryptoperiods because generating new keys and re-encrypting existing data can be burdensome.',
      'Google Cloud recommends automated scheduled rotation based on key age or encrypted message volume, plus immediate manual rotation whenever a key is suspected of compromise.',
    ],
  },
  {
    section: 'five-pillars',
    id: 'organizations-automate-certificate-renewal-non-acme-legacy',
    question:
      'How can organizations automate certificate renewal on non-ACME legacy devices or air-gapped industrial gear?',
    answer: [
      'Devices without ACME, a common web certificate automation protocol, can renew certificates using Simple Certificate Enrollment Protocol (SCEP) or Enrollment over Secure Transport (EST).',
      'For segmented or offline industrial gear, the Certificate Management Protocol (CMP) supports authenticated self-contained messages and file-based transfer without a live connection.',
      'When legacy systems support no enrollment protocol at all, NIST demonstrates agentless management that pushes certificates over remotely initiated connections from a central manager.',
      "NIST's example architecture also includes a load balancer acting as a reverse proxy, which receives client requests in front of a group of back-end TLS servers.",
    ],
  },
  {
    section: 'five-pillars',
    id: 'changes-upgrading-from-openssl-1-1-1',
    question:
      'What changes when upgrading from OpenSSL 1.1.1 to 3.x, and when is the FIPS provider needed?',
    answer: [
      'OpenSSL documents that version 3.0 introduces pluggable algorithm modules called providers instead of engines, and most 1.1.1 applications work unchanged after recompiling.',
      'OpenSSL also deprecates algorithm-specific low-level functions in favor of high-level EVP envelope interfaces and moves older algorithms like MD2 and DES into a separate legacy provider.',
      'NIST states that FIPS 140-3 validated modules, which meet federal cryptographic security standards, are required for federal agencies and contractors protecting sensitive information.',
      'OpenSSL documents that applications must remove the old FIPS_mode calls, and that the FIPS provider is enabled by including fipsmodule.cnf in openssl.cnf alongside the base provider.',
    ],
  },
  {
    section: 'five-pillars',
    id: 'difference-pki-like-microsoft-adcs-certificate-lifecycle',
    question:
      'What is the difference between a PKI like Microsoft ADCS and a Certificate Lifecycle Management platform?',
    answer: [
      'A Public Key Infrastructure (PKI) issues and revokes digital certificates, whereas a Certificate Lifecycle Management platform discovers, inventories, monitors, and renews them across systems.',
      'Microsoft describes Active Directory Certificate Services (AD CS) as a Windows Server PKI role whose Certification Authorities issue certificates and manage enrollment and revocation.',
      'NIST describes a central certificate manager as maintaining a certificate inventory, scanning networks for unknown certificates, enforcing policy, automating monitoring and replacement, and supporting multiple CAs.',
      'In its reference build, NIST connected one certificate manager to both Microsoft ADCS for internal certificates and DigiCert for publicly trusted certificates.',
    ],
  },
  {
    section: 'five-pillars',
    id: 'organizations-safely-retire-weak-algorithms-like-sha',
    question:
      'How can organizations safely retire weak algorithms like SHA-1 or 3DES when legacy partners still depend on them?',
    answer: [
      'Organizations retire weak cryptography like SHA-1, an older hash function, or 3DES, a legacy cipher, by setting transition deadlines with partners while isolating temporary legacy connections.',
      'NIST plans to complete the transition away from SHA-1 by December 31, 2030, and says it will engage with stakeholders throughout the process.',
      'PCI Security Standards Council lists interim partner controls, including firewall rules allowing weak protocols only for known partner IP addresses and active monitoring for fallback traffic.',
      'UK NCSC states that stopping obsolete products is the only complete mitigation, advising discrete firewalls, gateway scanning, and regular risk reassessment during short-term exceptions.',
    ],
  },
  {
    section: 'five-pillars',
    id: 'concrete-steps-teams-take-over-next-year',
    question:
      'What concrete steps should teams take over the next year to prepare for 47-day TLS certificates?',
    answer: [
      'Certificate authorities advise inventorying certificates, automating domain validation and renewals, testing shorter lifetimes, and adding failure alerts before maximum validity drops to 100 days on March 15, 2027.',
      'DigiCert notes that under the CA/Browser Forum schedule, maximum validity falls to 47 days and domain validation reuse drops to 10 days on March 15, 2029.',
      'Sectigo recommends starting with discovery to gain complete visibility of the certificate inventory, then building a prioritized roadmap for automation.',
      "Let's Encrypt recommends enabling ACME Renewal Information (ARI), a signal telling clients when to renew, testing its opt-in 45-day profile, and monitoring for missed renewals.",
    ],
  },
]
