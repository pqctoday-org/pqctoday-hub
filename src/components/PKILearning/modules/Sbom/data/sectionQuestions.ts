// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'sbom-2026-update',
    id: 'you-cryptographically-sign-sbom-sigstore-cosign-so',
    question:
      'How do you cryptographically sign an SBOM with Sigstore or Cosign so a receiver can prove it was not tampered with?',
    answer: [
      'Sigstore states that Cosign signs an SBOM by wrapping it as an in-toto attestation, a signed statement linking the SBOM to an artifact, using the DSSE envelope format.',
      'Sigstore explains that signing can use short-lived ephemeral keys with events recorded in a tamper-resistant public transparency log, or standard managed signing keys.',
      'Sigstore documents that a receiver runs cosign verify-attestation against the artifact to check the cryptographic signature, signing certificates, and claims before trusting the SBOM payload.',
    ],
  },
  {
    section: 'sbom-formats',
    id: 'version-cyclonedx-added-native-cbom-support-changed',
    question:
      'Which version of CycloneDX added native CBOM support, and what changed in 1.6 and 1.7?',
    answer: [
      'OWASP CycloneDX added native Cryptographic Bill of Materials (CBOM) support in version 1.6 in April 2024 alongside CycloneDX Attestations for machine-readable compliance claims and evidence.',
      'Ecma International ratified CycloneDX 1.6 as ECMA-424 1st Edition in June 2024 and published CycloneDX 1.7 as ECMA-424 2nd Edition in December 2025.',
      'OWASP CycloneDX states that version 1.7 expanded CBOM with standardized lists of cryptographic algorithm families and elliptic curves to keep naming consistent across tools.',
      'OWASP CycloneDX adds that version 1.7 also introduced structured citations to trace data provenance and first-class support for patents and patent families.',
    ],
  },
  {
    section: 'sbom-formats',
    id: 'cyclonedx-json-file-fail-schema-validation-uploaded',
    question:
      'Why does a CycloneDX JSON file fail schema validation when uploaded to a customer portal?',
    answer: [
      'CycloneDX JSON files fail schema validation when required root fields are missing, unknown properties appear, or identifiers violate strict schema rules.',
      'OWASP CycloneDX specifies that the root object forbids additional properties and must include bomFormat set to CycloneDX plus the specVersion string.',
      'OWASP CycloneDX also requires every bom-ref, an internal cross-reference string, to be unique across the document and any serialNumber to match the RFC 4122 UUID format.',
      'OWASP CycloneDX provides the cyclonedx validate command in its CLI tool to check files locally against a chosen specification version and fail on errors.',
    ],
  },
  {
    section: 'sbom-formats',
    id: 'sbom-capture-transitive-dependencies-show-depends',
    question: 'How does an SBOM capture transitive dependencies and show what depends on what?',
    answer: [
      'SBOM formats capture transitive dependencies, meaning libraries pulled in by other libraries, by recording explicit parent-to-child links that chain into a dependency graph.',
      'In OWASP CycloneDX, a dependencies graph pairs each component reference with a dependsOn list to represent both direct and transitive relationships.',
      'SPDX encodes those links as DEPENDS_ON relationships between element identifiers in version 2.3 and as dependsOn relationships in version 3.0.1.',
      'OWASP CycloneDX notes that build-time SBOM generators resolve these dependency trees from package manifests such as pom.xml, package-lock.json, and requirements.txt.',
    ],
  },
  {
    section: 'sbom-regulation',
    id: 'eu-cyber-resilience-act-require-publishing-sboms',
    question:
      'Does the EU Cyber Resilience Act require publishing SBOMs publicly or keeping them for authorities?',
    answer: [
      'No, the EU Cyber Resilience Act does not force manufacturers to publish SBOMs publicly, and instead requires keeping them ready for authorities.',
      'Recital 77 of the regulation states directly that manufacturers should not be obliged to make the SBOM public.',
      'Instead, manufacturers must keep technical documentation at the disposal of market surveillance authorities, who may request the SBOM through a reasoned compliance request.',
      'Sharing the SBOM with users is voluntary, and manufacturers only list where to access it if they choose to make it available.',
    ],
  },
  {
    section: 'sbom-regulation',
    id: 'many-years-must-manufacturers-archive-sboms-under',
    question: 'How many years must manufacturers archive SBOMs under the EU Cyber Resilience Act?',
    answer: [
      'Under the EU Cyber Resilience Act, manufacturers must keep technical documentation, including the SBOM, for at least 10 years or the support period, whichever is longer.',
      'Article 13 requires manufacturers to hold technical documentation and the EU declaration of conformity at the disposal of market surveillance authorities throughout that retention window.',
      'Article 31 also requires manufacturers to draw up technical documentation before placing a product on the market and continuously update it during the support period.',
    ],
  },
  {
    section: 'sbom-regulation',
    id: 'took-effect-under-eu-cyber-resilience-act',
    question:
      'What took effect under the EU Cyber Resilience Act in September 2026 versus December 2027?',
    answer: [
      "On 11 September 2026, mandatory vulnerability and incident reporting obligations took effect, while the Cyber Resilience Act's main product obligations apply from 11 December 2027.",
      'Since 11 September 2026, manufacturers must report actively exploited vulnerabilities and severe security incidents affecting products with digital elements.',
      'Manufacturers submit those notifications to their national Computer Security Incident Response Team (CSIRT) and simultaneously to ENISA, the European Union cybersecurity agency.',
      'Starting 11 December 2027, the remaining obligations apply in full, including essential cybersecurity requirements, SBOM documentation, conformity assessments, and CE marking.',
    ],
  },
  {
    section: 'sbom-regulation',
    id: 'fda-require-sboms-connected-medical-device-premarket',
    question:
      'What does the FDA require for SBOMs in connected medical device premarket submissions?',
    answer: [
      'Section 524B of the Federal Food, Drug, and Cosmetic Act requires cyber device premarket submissions to include an SBOM covering commercial, open-source, and off-the-shelf software.',
      'FDA premarket cybersecurity guidance recommends machine-readable SBOMs consistent with NTIA baseline attributes, covering proprietary, licensed, open-source, and upstream software dependencies.',
      "The FDA also recommends including each component's level of support and end-of-support date, either inside the SBOM or in a separate addendum.",
      'To support vulnerability assessments, the FDA advises maintaining the SBOM under configuration management and regularly updating it whenever marketed device software changes.',
    ],
  },
  {
    section: 'sbom-regulation',
    id: 'organizations-share-sboms-securely-customers-regulators-with',
    question:
      'How can organizations share SBOMs securely with customers and regulators without publishing them publicly?',
    answer: [
      'Organizations can share non-public SBOMs through authenticated vendor portals, encrypted exchanges gated by non-disclosure agreements, secure document exchanges, or access-controlled APIs.',
      "CISA's SBOM Sharing Primer defines access controls as the mechanisms an author or distributor uses to regulate who can view or use an SBOM.",
      'CISA documents workflows where customers log into a vendor portal, electronically sign a non-disclosure agreement, and download the SBOM over HTTPS, or exchange encrypted emails.',
      'For automated sharing at scale, CISA highlights delegated authentication, full access control granularity, and partner-specific portals or secure document exchanges.',
    ],
  },
  {
    section: 'sbom-vex',
    id: 'teams-cut-false-positive-cve-alerts-vulnerable',
    question:
      'How can teams cut false-positive CVE alerts when vulnerable SBOM code is never called?',
    answer: [
      'Teams reduce false-positive CVE alerts by combining call-stack reachability analysis with machine-readable VEX (Vulnerability Exploitability eXchange) statements and automated policy rules.',
      'CISA and NSA note that not every dependency vulnerability affects a product, and VEX documents let teams focus on exploitable risks instead of unexploitable flaws.',
      'CISA defines machine-readable status justifications for not-affected products so security tools can apply automated policy-based actions.',
      'OWASP CycloneDX also supports call-stack reachability evidence, tracing how components interact to show whether a vulnerable function is actually invoked.',
    ],
  },
  {
    section: 'sbom-why',
    id: 'cloud-hosted-saas-vendor-need-provide-sbom',
    question: 'Does a cloud-hosted SaaS vendor need to provide an SBOM?',
    answer: [
      'SBOMs are not limited to installed software, and CISA applies its minimum SBOM elements to cloud-hosted software as a service (SaaS), which is provider-managed software.',
      'Historically, SBOMs focused on packaged software, and NTIA notes that rapid cloud release cycles and shared infrastructure stacks make direct SBOM delivery less practical for SaaS vendors.',
      'CISA adds that SaaS implementations are often opaque, while OWASP CycloneDX offers a SaaSBOM format to inventory cloud services, endpoints, and data flows.',
      "NTIA states that sharing an SBOM is generally at the author's discretion unless legal requirements or sector-specific regulations require access.",
    ],
  },
  {
    section: 'sbom-why',
    id: 'sbom-speed-up-incident-response-during-zero',
    question: 'How does an SBOM speed up incident response during a zero-day?',
    answer: [
      'When a zero-day (a newly disclosed, unpatched flaw) appears, an SBOM lets responders locate affected software in minutes or hours instead of days or weeks.',
      'CISA explains that teams check SBOMs to quickly identify products containing the vulnerable component, assess its usage, and rule out systems that are not affected.',
      'CISA and partner agencies add that automated SBOM processing helps organizations correlate new Common Vulnerabilities and Exposures (CVEs) with the components they use.',
    ],
  },
  {
    section: 'sbom-why',
    id: 'sharing-sbom-give-hackers-blueprint-product-weaknesses',
    question: 'Does sharing an SBOM give hackers a blueprint of product weaknesses?',
    answer: [
      'No, NTIA and CISA state that defensive benefits outweigh disclosure risks because SBOMs serve primarily as a roadmap for defenders rather than attackers.',
      'NTIA notes that attackers already identify software components with automated tools or public license disclosures, while defenders struggle to map components across enterprises.',
      'NTIA and CISA explain that SBOMs do not need to be public and can be shared with specific customers using access controls.',
      'Vendors can also pair SBOMs with Vulnerability Exploitability eXchange (VEX) documents, which state whether a listed component flaw actually affects the product.',
    ],
  },
  {
    section: 'sbom-why',
    id: 'sharing-sbom-expose-proprietary-source-code-trade',
    question: 'Will sharing an SBOM expose proprietary source code or trade secrets?',
    answer: [
      'No, an SBOM lists component references and metadata rather than proprietary source code, patents, or algorithms, like an ingredient list without the recipe.',
      'CISA and NTIA note that when contracts or intellectual property concerns prohibit naming sensitive components, producers can redact them using known unknowns.',
      "NTIA adds that SBOM confidentiality and distribution remain under the producer's control, so companies can restrict access instead of publishing SBOMs publicly.",
    ],
  },
  {
    section: 'sbom-why',
    id: 'sbom-different-from-package-lock-json-requirements',
    question: 'How is an SBOM different from package-lock.json or requirements.txt?',
    answer: [
      'Files like package-lock.json or requirements.txt are ecosystem-specific package manifests used to build code, whereas an SBOM is a standardized, shareable inventory of a finished product.',
      'OWASP CycloneDX notes that build manifests describe intended dependencies but miss system-level dependencies and can list packages stripped out during bundling.',
      'CISA explains that an SBOM should combine baseline data such as supplier names, component hashes, unique identifiers and relationships, plus licensing and provenance where available.',
      'NIST notes that conforming to industry standard formats such as SPDX and CycloneDX enables automated ingestion and monitoring of versions.',
    ],
  },
  {
    section: 'sbom-why',
    id: 'procurement-ask-vendors-sbom-alongside-penetration-tests',
    question: 'Why should procurement ask vendors for an SBOM alongside penetration tests?',
    answer: [
      'Penetration tests and SBOMs cover different risks, so procurement teams use both to combine active attack testing with full component visibility.',
      'NIST defines penetration testing as a methodology where assessors attempt to defeat security features or exploit vulnerabilities under specific constraints.',
      'By contrast, NTIA explains that SBOMs help purchasers evaluate software risk through component inventory, vulnerability analysis, and open-source license review before buying.',
      'CISA adds that SBOMs also enable periodic automated checks against newly disclosed vulnerabilities after deployment, alerting teams to emerging risks.',
    ],
  },
  {
    section: 'sbom-why',
    id: 'sbom-differ-from-software-composition-analysis-scanner',
    question: 'How does an SBOM differ from a Software Composition Analysis scanner?',
    answer: [
      'An SBOM is a standardized, portable inventory document listing software components, whereas Software Composition Analysis (SCA) is a process and toolset that analyzes those components for risks.',
      'OWASP defines Software Composition Analysis as identifying risks in third-party and open-source software, including matching components against vulnerability intelligence and checking licenses.',
      'OWASP Dependency-Track shows how they work together by ingesting CycloneDX SBOMs and continuously checking the listed components against vulnerability and policy data.',
    ],
  },
  {
    section: 'sbom-why',
    id: 'sbom-differ-from-slsa-build-provenance-use',
    question: 'How does an SBOM differ from SLSA build provenance, and why use both?',
    answer: [
      'An SBOM lists what components are inside a software artifact, whereas Supply-chain Levels for Software Artifacts (SLSA) build provenance records how and where that artifact was built.',
      'SLSA explains that SBOMs provide fine-grained component data for tracking known vulnerabilities and open-source license compliance.',
      'By contrast, SLSA provenance is generated by a trusted build platform to establish the trustworthiness of the build process and its build inputs.',
      'Supply-chain frameworks use both because SLSA provenance increases confidence in how an SBOM and artifact were produced while the SBOM tracks component risks.',
    ],
  },
]
