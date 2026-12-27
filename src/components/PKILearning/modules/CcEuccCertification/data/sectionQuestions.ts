// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'cc-continuity',
    id: 'routine-linux-kernel-openssl-update-void-common',
    question: 'Does a routine Linux kernel or OpenSSL update void Common Criteria compliance?',
    answer: [
      'Installing an uncertified patch on a certified appliance creates a changed version that differs from the certified Target of Evaluation, meaning the evaluated product.',
      'The compliance impact depends on whether the operating system kernel or cryptographic library sits inside the Target of Evaluation boundary or outside it.',
      'Changes outside that boundary with unchanged interfaces are typically minor, whereas ENISA rates an upgrade of an included library from OpenSSL 1.1.1 to 3.0 as major.',
      'Under European EUCC vulnerability guidelines, changes should not be deployed before recertification without certified patch management, except that active exploitation prioritizes mitigating risks.',
    ],
  },
  {
    section: 'cc-continuity',
    id: 'newer-firewall-version-like-4-5-treated',
    question:
      'Can a newer firewall version like 4.5 be treated as certified when only 4.2 was evaluated?',
    answer: [
      'No, a Common Criteria certificate applies only to the specific evaluated version of the Target of Evaluation, meaning the product tested for certification.',
      'A newer release such as version 4.5 counts as certified only if it completes assurance maintenance and appears on a published maintenance addendum.',
      'If changes between versions have a major security impact, the newer version requires reevaluation and receives its own certification report and new certificate.',
      'Under the European EUCC scheme, a single certificate can also cover a declared product series, provided the certificate explicitly identifies every product in that series.',
    ],
  },
  {
    section: 'cc-eal-decoding',
    id: 'common-criteria-only-test-paperwork-instead-real',
    question: 'Does Common Criteria only test paperwork instead of real-world attacks?',
    answer: [
      'No, Common Criteria spans from a public vulnerability survey and basic checks at low assurance levels to intensive hands-on attack testing at high levels.',
      "At Evaluation Assurance Level 1, evaluators review a limited Security Target, the product's security claims document, survey public flaws, and confirm behavior matches documentation.",
      'By contrast, AVA_VAN.5, the highest vulnerability assessment component, requires independent analysis of the implementation and penetration testing against attackers with high attack potential.',
      'For hardware, this includes physical side-channel and fault lab tests, while collaborative Protection Profiles, shared product-class baselines, specify objective, repeatable evaluation activities.',
    ],
  },
  {
    section: 'cc-eal-decoding',
    id: 'eal5-product-automatically-more-secure-eal4-product',
    question: 'Is an EAL5 product automatically more secure than an EAL4 product?',
    answer: [
      'No, a higher Evaluation Assurance Level (EAL) measures evaluation rigor rather than overall security and can cover a smaller part of a product.',
      'A Target of Evaluation (TOE), the certified product boundary, may cover only part of an IT product, leaving other features outside the evaluation.',
      'In addition, plain EAL5 tests only against Moderate attacker effort under AVA_VAN.4, the Common Criteria vulnerability analysis component.',
      'By contrast, EAL4 can be augmented with AVA_VAN.5, which tests resistance against attackers with High attack potential.',
    ],
  },
  {
    section: 'cc-eal-decoding',
    id: 'eucc-differ-from-fips-140-3-both',
    question: 'How does EUCC differ from FIPS 140-3, and when are both needed?',
    answer: [
      'EUCC and FIPS 140-3 are separate frameworks with different scopes and markets, so having one certificate does not satisfy requirements for the other.',
      'EUCC is the European Union Common Criteria certification scheme for whole information and communications technology products such as chips, smartcards, hardware, and software.',
      'FIPS 140-3 is a United States and Canadian validation standard specifically for cryptographic modules that protect sensitive or designated government information.',
      'Products sold to United States or Canadian federal agencies need FIPS 140-3 validation for required cryptography, while European regulations may separately require Common Criteria certification.',
    ],
  },
  {
    section: 'cc-eal-decoding',
    id: 'eucc-lab-review-source-code-line-by',
    question: 'Does an EUCC lab review source code line by line or only test the binary?',
    answer: [
      'Whether an EUCC lab reviews source code depends on the claimed Common Criteria assurance components, and labs generally do not inspect every line.',
      'Lower Evaluation Assurance Levels from EAL1 through EAL3 omit source code review and instead evaluate documentation, design descriptions, and functional testing.',
      'At EAL4, the ADV_IMP.1 component requires providing the full implementation representation, such as source code, while mapping only a selected sample to the design.',
      'The higher ADV_IMP.2 component requires mapping the entire implementation representation to the design, though Common Criteria notes that examining all of it is usually impractical.',
    ],
  },
  {
    section: 'cc-lifecycle',
    id: 'iso-iec-15408-2022-change-eucc-evaluation',
    question: 'How does ISO/IEC 15408:2022 change what EUCC evaluation labs require?',
    answer: [
      'ISO/IEC 15408:2022, also published as CC:2022, and its companion evaluation methodology CEM:2022 are the standards that apply to EUCC evaluations.',
      'The revision adds Part 4 to standardize tailored evaluation methods and activities and Part 5 to list predefined assurance packages.',
      'It also formalizes exact conformance, multi-assurance evaluations with differing assurance levels per component, and modular Protection Profiles built from PP-Modules and PP-Configurations.',
      'Compared with CC 3.1 Revision 5, it introduces updated functional and assurance requirements, and EUCC applies these 2022 standards alongside a transition window until December 2027.',
    ],
  },
  {
    section: 'cc-lifecycle',
    id: 'common-criteria-certified-smart-card-hacked-after',
    question: 'How can a Common Criteria certified smart card be hacked after passing lab tests?',
    answer: [
      'A Common Criteria certificate reflects security only when issued, so new attacks discovered later can break a certified smart card.',
      'Over time, new attack methods or technology can simplify exploiting a weakness and significantly reduce the effort an attacker needs.',
      'Labs also test up to a finite attack potential threshold, so weaknesses requiring effort beyond High attack potential remain as residual vulnerabilities.',
      'Finally, if the operational environment fails to meet the Security Target assumptions, the certified product may be unable to provide all of its security functionality.',
    ],
  },
  {
    section: 'eucc-scheme',
    id: 'long-eucc-certificate-stay-valid-triggers-review',
    question:
      'How long does an EUCC certificate stay valid, and what triggers a review or surveillance check?',
    answer: [
      'An EUCC certificate stays valid for up to five years unless the national cybersecurity certification authority approves a longer period in advance.',
      'A certificate holder may request a review when expiry is within nine months, after product changes, or to reconfirm resistance against current cyberattacks.',
      'For surveillance, the national authority must annually sample at least four percent of EUCC certificates using a risk assessment and may request an additional review.',
      'The certification body may also review a certificate for justified reasons, informed by complaints or vulnerability information that could affect the certified product.',
    ],
  },
  {
    section: 'eucc-scheme',
    id: 'must-certificate-holder-gets-notified-vulnerability-reported',
    question:
      'What must a certificate holder do and who gets notified when a vulnerability is reported under EUCC?',
    answer: [
      "When a vulnerability is reported, the certificate holder must record it and perform a vulnerability impact analysis against the product's certified security claims.",
      'If the flaw likely affects product conformity, the holder must send an impact analysis report without undue delay to the certification body or national authority.',
      'The holder must notify holders of dependent certificates for affected composite products, and must propose a remediation for review or have the certificate withdrawn.',
      'The certification body informs the national authority, which notifies ENISA, the EU cybersecurity agency, and other national authorities, while withdrawal requires European vulnerability database registration.',
    ],
  },
  {
    section: 'eucc-scheme',
    id: 'where-you-verify-eucc-certificates-status-check',
    question:
      "Where can you verify an EUCC certificate's status and check whether specific cryptographic features are covered?",
    answer: [
      'ENISA, the EU cybersecurity agency, publishes every EUCC certificate on its official certification website, showing whether each certificate is in force, suspended, withdrawn, or expired.',
      'Certification bodies and national authorities must notify ENISA without delay about status or content changes, and ENISA must clearly identify the product versions covered.',
      "Each certificate listing also publishes the corresponding certification report and security target, the document specifying the product's evaluated security requirements.",
      'The certification report must list the tested settings and configuration, minimum installation and configuration assumptions, compliant operating environment, and relevant threats not countered by evaluated security functions.',
    ],
  },
  {
    section: 'eucc-scheme',
    id: 'product-using-openssl-another-open-source-cryptographic',
    question:
      'Can a product using OpenSSL or another open source cryptographic library be certified under EUCC?',
    answer: [
      'Yes, software or hardware products that use OpenSSL or another open source cryptographic library can be certified under the European Common Criteria scheme (EUCC).',
      'Suppliers define security functional and assurance requirements in a Security Target, while the European Union Agency for Cybersecurity (ENISA) recommends using its Agreed Cryptographic Mechanisms guidance.',
      'Certification binds a specific library version inside the evaluated product boundary, so ENISA treats upgrading from OpenSSL 1.1.1 to 3.0 as a major change requiring updated evidence.',
      'Every evaluation must cover vulnerability assessment and independent functional testing under Common Criteria, and certified products remain subject to ongoing monitoring, vulnerability management, and disclosure procedures.',
    ],
  },
  {
    section: 'eucc-scheme',
    id: 'happens-critical-side-channel-vulnerability-found-eucc',
    question:
      'What happens if a critical side-channel vulnerability is found in an EUCC-certified HSM?',
    answer: [
      'Under European Common Criteria (EUCC) rules, a certification body may suspend the certificate during remediation, and must withdraw it if a non-residual vulnerability cannot be remedied.',
      'For vulnerability rule breaches, the certification body must set up to 30 days for remediation, while ENISA guidance says actively exploited flaws need patches without undue delay.',
      "A suspension lasts up to 42 days, extendable by the national authority to one year, and does not affect the certificate's validity during that period.",
      'Holders must notify purchasers about a suspension and release approved fixes, while national authorities alert market surveillance bodies if other EU laws rely on the certificate.',
    ],
  },
  {
    section: 'eucc-scheme',
    id: 'happens-existing-national-common-criteria-sog-certificates',
    question:
      'What happens to existing national Common Criteria and SOG-IS certificates now that EUCC has replaced national schemes?',
    answer: [
      'Existing national Common Criteria certificates, including those under the former SOG-IS mutual recognition agreement, remain valid until their stated expiry date under EU law.',
      'Under SOG-IS policy, national schemes may still issue maintenance addenda that leave the original scope and validity unchanged, and may handle vulnerabilities, suspensions, or revocations.',
      'However, since 27 February 2025, national schemes covered by the European Common Criteria scheme (EUCC) can no longer expand scope or extend validity through re-assessment or re-evaluation.',
      'Existing national certificates may still be reviewed, but any new certificate replacing a reviewed national certificate must be issued under the EUCC scheme.',
    ],
  },
  {
    section: 'pp-security-ic',
    id: 'common-criteria-check-smart-card-random-number',
    question:
      'How does Common Criteria check that a smart-card random number generator is truly unpredictable?',
    answer: [
      "Common Criteria offers the FCS_RNG.1 requirement, and Germany's BSI builds its AIS 20/31 classes on it, defining unpredictability through backward and forward secrecy.",
      'Evaluators require a stochastic model, a mathematical description of the physical noise source, paired with statistical tests to prove a minimum level of entropy, or true randomness.',
      'For the highest PTG.3 class, evaluators also check cryptographic post-processing along with start-up tests, online tests, and total failure tests.',
      'Because smart cards face physical tampering, the overall product vulnerability analysis must also verify resistance to side-channel and fault attacks on the random number generator.',
    ],
  },
  {
    section: 'pp-security-ic',
    id: 'composite-certifications-work-application-runs-already-certi',
    question:
      'How do composite certifications work when an application runs on an already-certified secure chip?',
    answer: [
      'In a composite evaluation, the chip lab shares an Evaluation Technical Report for Composition, a restricted summary of platform attack paths and tests, with the application lab.',
      'The application lab checks that the application follows the chip developer’s certified user guidance without re-running the chip’s already validated functional tests.',
      'Because the composite certificate also covers the underlying chip, its validity stays linked to the chip certificate and requires a valid platform report within eighteen months.',
      'When the underlying chip changes during maintenance, the composite certification body assesses the composite product based on the chip certification body’s assessment.',
    ],
  },
  {
    section: 'pp-security-ic',
    id: 'embedding-eucc-certified-cryptographic-library-tpm-automatic',
    question:
      'Does embedding an EUCC-certified cryptographic library or TPM automatically certify an IoT gateway?',
    answer: [
      'No, embedding an EUCC-certified component does not certify the whole gateway because evaluation and validation are performed on the final composite product.',
      'If the gateway is certified through composite evaluation, its Security Target, a formal security specification, must claim the COMP assurance package and rely on a valid component certificate.',
      'The evaluation lab also needs the component’s Evaluation Technical Report for Composition along with evidence of design compliance and delivery and acceptance procedures.',
      'Using those materials, the lab evaluates the composite Security Target, checks integration of the parts, and runs composite functional testing and vulnerability analysis.',
    ],
  },
  {
    section: 'cc-lifecycle',
    id: 'common-criteria-lab-reports-attack-results-kept',
    question: 'Why are Common Criteria lab reports and attack results kept secret?',
    answer: [
      'Lab evaluation reports and attack test details stay confidential to protect vendor intellectual property and avoid helping attackers exploit the product.',
      "Germany's Federal Office for Information Security (BSI) notes that public product details are treated as available to attackers and can assist their attacks.",
      "Instead of publishing the full Evaluation Technical Report (ETR), certification bodies publish the certificate, certification report, and Security Target describing the product's security claims.",
      'When the full Security Target contains sensitive details, BSI allows publishing a reduced public version called ST-lite after the certification body accepts it.',
    ],
  },
  {
    section: 'cc-lifecycle',
    id: 'certifying-cryptographic-product-take-so-long-compared',
    question:
      'Why does certifying a cryptographic product take so long compared to weekly updates?',
    answer: [
      'Certification takes far longer than weekly releases because evaluators independently examine detailed design, architecture, and test evidence and run penetration tests on a fixed product version.',
      'When evaluators or certification bodies find missing evidence or implementation weaknesses, the vendor has to fix them before a positive certification decision can be issued.',
      'After certification, EUCC uses assurance continuity so vendors do not repeat the entire evaluation for every software update.',
      'Minor updates that do not weaken assurance only need a maintenance report, whereas major changes to security functions require re-evaluating the affected parts.',
    ],
  },
  {
    section: 'cc-lifecycle',
    id: 'where-team-start-certifying-hsm-under-eucc',
    question: 'Where should a team start when certifying an HSM under EUCC?',
    answer: [
      'Under the European Union Common Criteria scheme (EUCC), teams start by choosing an assurance level, either substantial or high, which maps to vulnerability testing depth.',
      'ENISA states that products must apply any Annex II protection profile (security template) for their category, and EN 419221-5 covers hardware security modules used for trust services.',
      'Developers then check their algorithms against version 3 of the European Cybersecurity Certification Group Agreed Cryptographic Mechanisms, which ENISA recommends for submitted products.',
      'Teams also engage an accredited evaluation laboratory (ITSEF) and certification body early, both nationally authorized for level high, which BSI notes saves time and cost.',
    ],
  },
  {
    section: 'cc-lifecycle',
    id: 'causes-biggest-delays-extra-lab-fees-common',
    question:
      'What causes the biggest delays and extra lab fees in a Common Criteria crypto evaluation?',
    answer: [
      'Common causes of delay and extra lab cost are flawed evidence, implementation weaknesses, product changes during evaluation, extra testing, and nonstandard cryptography.',
      'BSI notes that errors or inconsistencies in manufacturer documentation, or weaknesses found in the implementation, must be clarified and fixed, and product changes force repeated steps.',
      'BSI requires lab contracts to anticipate extra effort from additional penetration tests, repeat audits, certification body report corrections, and workshops.',
      'BSI also states that proprietary algorithms require extra analysis or audits, while the Canadian Centre for Cyber Security requires separate algorithm validation certificates (CAVP) for claimed cryptography.',
    ],
  },
  {
    section: 'cc-lifecycle',
    id: 'itsef-lab-test-cryptographic-implementation',
    question: 'How does an ITSEF lab test a cryptographic implementation?',
    answer: [
      'An evaluation laboratory (ITSEF) may read C source code, run functional tests, or attempt hardware attacks, depending on the target assurance level and protection profile.',
      'BSI guidance explains that source code review under the implementation representation requirement applies from Evaluation Assurance Level 4 upward, where labs inspect the actual code.',
      'Labs perform independent functional testing by repeating developer tests and running their own, while the NIST algorithm validation program (CAVP) checks algorithm correctness using test vectors.',
      'For hardware security boxes, ENISA requires evaluators to know side-channel attacks (measuring power, timing, or emissions) and fault-injection attacks (inducing errors).',
    ],
  },
  {
    section: 'cc-lifecycle',
    id: 'team-verify-production-hsm-firmware-matches-eucc',
    question: 'How can a team verify that production HSM firmware matches its EUCC certificate?',
    answer: [
      'To verify a production hardware security module (HSM), check its firmware version, integrity proof, and settings against the Security Target (evaluated claims), certification report, and guidance.',
      'BSI notes that a certificate covers only the specified product version operated under the generation, configuration, and environment conditions in the certification report and Security Target.',
      'Under Common Criteria acceptance procedures (setup guidance), BSI states users must check that every delivered part matches the Security Target version, and guidance should explain any integrity check.',
      'BSI guidance notes that developers may provide cryptographic checksums or software signatures to detect tampering, alongside installation steps covering required parameters, settings, and environment controls.',
    ],
  },
  {
    section: 'cc-model',
    id: 'common-criteria-plain-english-come-up-next',
    question:
      'What is Common Criteria in plain English, and why does it come up next to encryption?',
    answer: [
      'Common Criteria is an international standard that lets makers write security claims in a shared language so an independent laboratory can check them.',
      'It comes up alongside encryption because regulations and buyers rely on it to verify security products such as smart cards, chips, and cryptographic hardware modules.',
      'Under the European Common Criteria scheme, called EUCC, official guidelines also set recommended cryptographic mechanisms for products submitted to certification.',
    ],
  },
  {
    section: 'cc-model',
    id: 'iso-27001-soc-2-not-enough-instead',
    question:
      'Why are ISO 27001 and SOC 2 not enough instead of Common Criteria for an encryption gateway?',
    answer: [
      'ISO 27001 and SOC 2 evaluate how a vendor runs its organization and service controls, rather than testing a specific encryption product.',
      'ISO/IEC 27001 provides a model for establishing, operating, and maintaining an organizational information security management system, which is a company framework for managing security risks.',
      "SOC 2 is an accounting examination of a service organization's controls relevant to security, availability, processing integrity, confidentiality, or privacy.",
      "By contrast, Common Criteria uses an accredited lab to perform technical evaluation and vulnerability analysis on a defined product's security functions and resistance to attack.",
    ],
  },
  {
    section: 'eucc-scheme',
    id: 'eucc-certificate-mean-product-unhackable-free-backdoors',
    question: 'Does an EUCC certificate mean a product is unhackable and free of backdoors?',
    answer: [
      'No, a European EUCC certificate shows resistance against defined attack levels and does not guarantee a product is unhackable or free of hidden flaws.',
      'Even when source code is provided to evaluators, Common Criteria relies on targeted sampling rather than examining every part of the implementation.',
      'An evaluation covers only the defined Target of Evaluation, the specific product scope tested, leaving the surrounding operational environment unevaluated.',
      'Residual weaknesses can also remain if exploiting them requires greater attacker skill or resources than the attack potential assumed during evaluation.',
    ],
  },
  {
    section: 'eucc-scheme',
    id: 'difference-eucc-certification-third-party-penetration-test',
    question:
      'What is the difference between EUCC certification and a third-party penetration test?',
    answer: [
      'A regular penetration test is a custom-scoped attack exercise checking a system at one point in time, whereas European EUCC is a formal product certification scheme.',
      'The UK National Cyber Security Centre notes that penetration testing suits operational systems and is not an appropriate technique for product-specific testing.',
      'Under EUCC, an accredited and, for high assurance, authorized lab checks formal security claims in a Security Target, documentation, and vulnerability resistance before certification.',
      'Certified EUCC products also stay under ongoing monitoring, vulnerability disclosure, and assurance continuity rules to manage later changes to the product.',
    ],
  },
  {
    section: 'cc-model',
    id: 'product-certified-evaluated-configuration-still-certified-de',
    question:
      'Is a product certified in its evaluated configuration still certified with default settings?',
    answer: [
      'No, factory or default product settings are not automatically the evaluated configuration covered by a Common Criteria certificate.',
      'A commercial product often allows many options that would cause it to fail security requirements, so the evaluated guidance strongly limits permitted configurations.',
      'Common Criteria requires preparative and operational user guidance describing how to install the product securely and which parameter settings are secure or insecure.',
      'Operators also need to follow the explanatory user notes in the certification report so the product stays in its certified state.',
    ],
  },
  {
    section: 'cc-model',
    id: 'vendor-need-hire-common-criteria-consultant-accredited',
    question:
      'Does a vendor need to hire a Common Criteria consultant, or can an accredited lab help draft the Security Target?',
    answer: [
      'A vendor does not need a consultant if its own team writes the Security Target, the security claims document, because the accredited lab cannot draft it.',
      'Under EUCC accreditation rules, an Information Technology Security Evaluation Facility (ITSEF), an accredited testing lab, must not provide consultancy services that conflict with its independent judgment.',
      'The developer is responsible for supplying Common Criteria documentation, and while evaluators may collect some internal evidence, that method excludes the Security Target and user guidance.',
      'The lab may still clarify requirements, explain findings, and give general training or guidance on best practices, provided it avoids recommendations for a specific architecture or mechanism.',
    ],
  },
  {
    section: 'cc-model',
    id: 'deployment-still-compliant-certified-product-has-flaw',
    question:
      'Is a deployment still compliant if a certified product has a flaw in a disabled optional cipher suite?',
    answer: [
      'Disabling a flawed optional cipher suite does not automatically preserve compliance, because a certificate covers the exact evaluated settings and depends on a formal vulnerability review.',
      "Under EUCC rules, the certificate holder must run a vulnerability impact analysis against the Target of Evaluation, the evaluated product scope, and the certificate's assurance statements.",
      'If that analysis finds no likely impact on conformity with the certificate, the process stops; otherwise the holder must submit a remediation proposal to the certification body.',
      'The certification body then reviews the certificate and either confirms it, withdraws it if unremediated, or reviews changes before recertification unless an assessed patch management process applies.',
    ],
  },
  {
    section: 'cc-model',
    id: 'procurement-ask-eucc-certificate-tls-termination-hardware',
    question:
      'Why does procurement ask for an EUCC certificate on TLS termination hardware when cloud providers do not provide one?',
    answer: [
      "EUCC certifies discrete ICT products such as hardware appliances, whereas cloud services sit outside EUCC's product scope and are assessed under separate cloud or service frameworks.",
      'EUCC Regulation (EU) 2024/482 applies to ICT products and their documentation, and each certification report records the exact evaluated settings and configuration of that product.',
      'By contrast, ENISA has developed a separate draft candidate scheme for cloud services, EUCS, while outsourced service providers commonly provide assurance reports such as AICPA SOC reports.',
    ],
  },
  {
    section: 'cc-regional-reference',
    id: 'eucc-certification-required-sell-encrypted-iot-gateway',
    question:
      'Is EUCC certification required to sell an encrypted IoT gateway to European utilities and governments?',
    answer: [
      'EUCC certification is voluntary across the EU, so an encrypted Internet of Things (IoT) gateway does not automatically require an EUCC certificate to be sold in Europe.',
      'Under the Cyber Resilience Act (CRA), whose main rules apply from December 2027, critical products such as smart meter gateways need assessment by a third-party notified body.',
      'CRA guidance states that mandatory use of a European cybersecurity certification scheme for critical products is only a future option requiring a separate European Commission delegated act.',
      'The NIS2 Directive covers sectors including energy, water management, and public administration, and refers to EU cybersecurity certification schemes as a means to demonstrate compliance.',
    ],
  },
  {
    section: 'cc-regional-reference',
    id: 'eucc-certificate-mandatory-sell-key-management-appliance',
    question:
      'Is an EUCC certificate mandatory to sell a key management appliance to European banks and public agencies?',
    answer: [
      'No, certification under the European Union Common Criteria scheme (EUCC) is voluntary unless European Union law or a member state law requires it.',
      'Other European laws, including the NIS2 critical infrastructure directive and the Cyber Resilience Act, point to European certification schemes as ways to prove compliance.',
      'For European banks, the Digital Operational Resilience Act (DORA) harmonises operational resilience rules for financial entities and their technology service providers.',
      'Even where no law requires EUCC, ENISA says a certificate provides a competitive advantage by giving trust to customers and users.',
    ],
  },
  {
    section: 'cc-regional-schemes',
    id: 'us-niap-common-criteria-certificate-accepted-europe',
    question:
      'Is a US NIAP Common Criteria certificate accepted in Europe under EUCC, or only the other way around?',
    answer: [
      'No, a US NIAP certificate is not accepted as an EUCC certificate because mutual recognition between EUCC and the Common Criteria Recognition Arrangement does not yet exist.',
      'Outside legal EUCC mandates, individual European Union member states that signed the international arrangement still recognise certificates from other signatories under its rules.',
      'In the reverse direction, non-European signatories recognise EUCC certificates issued by a European public certification body that participates in the arrangement and adds its mark.',
    ],
  },
  {
    section: 'cc-regional-schemes',
    id: 'must-eucc-certificate-issued-france-germany-accepted',
    question:
      'Must an EUCC certificate issued in France or Germany be accepted across every other EU country?',
    answer: [
      'Yes, under the European Union Cybersecurity Act, a European cybersecurity certificate such as EUCC must be recognised in all member states.',
      'This cross-border recognition allows businesses to trade certified products across the single market and helps buyers compare security features consistently.',
      'However, the Cybersecurity Act does not limit member states in areas of public security, defence, national security, or state criminal law activities.',
      'Separate national certification schemes and procedures can also continue for products, services, or processes not covered by a European cybersecurity certification scheme.',
    ],
  },
  {
    section: 'cc-regional-schemes',
    id: 'customers-require-common-criteria-vpn-client-despite',
    question:
      'Why do customers require Common Criteria for a VPN client despite public source code and third-party pentests?',
    answer: [
      "Customers ask for Common Criteria because it formally verifies a developer's security claims through independent testing against recognised criteria using a formalised methodology.",
      'Unlike standalone penetration tests, evaluations are performed by an accredited testing laboratory and test reports are reviewed and approved by a certification body.',
      'Buyers also rely on Protection Profiles, which are shared security requirement sets for product categories, so certified products can be procured without further evaluation.',
      "Under schemes like EUCC, certified products also remain subject to ongoing monitoring, vulnerability management, and disclosure procedures throughout the certificate's validity period.",
    ],
  },
  {
    section: 'eidas-chain',
    id: 'legal-audit-problem-eucc-certified-smart-cards',
    question:
      'What legal and audit problem do EUCC-certified smart cards solve for qualified electronic signatures?',
    answer: [
      'Using a certified qualified signature creation device (QSCD), such as a compliant smart card, is required to produce a qualified electronic signature under the European eIDAS regulation.',
      'That qualified signature carries the same legal effect as a handwritten signature and must be recognised across every European Union member state.',
      'For audits, the certificate from a designated body proves the smart card meets eIDAS Annex II rules for protecting private signing keys against replication or forgery.',
    ],
  },
  {
    section: 'eidas-chain',
    id: 'eucc-fit-eu-cyber-resilience-act-eidas',
    question:
      'How does EUCC fit with the EU Cyber Resilience Act and eIDAS 2.0, and does EUCC automatically satisfy CRA conformity for critical products?',
    answer: [
      'No, holding an EUCC certificate does not automatically satisfy Cyber Resilience Act conformity for critical products.',
      'Under the Cyber Resilience Act, a European cybersecurity certificate grants a presumption of conformity only if the European Commission specifies that scheme in a delegated act.',
      'Critical products require third-party conformity assessment, which can use a specified European cybersecurity certification scheme at assurance level substantial or higher.',
      'Under eIDAS 2.0, the European digital identity regulation, EUCC also provides state-of-the-art guidance for certifying qualified electronic signature and seal creation devices.',
    ],
  },
  {
    section: 'eucc-pqc-today',
    id: 'eucc-agreed-cryptographic-mechanisms-must-products-follow',
    question:
      'What are the EUCC Agreed Cryptographic Mechanisms, and must products follow them if a customer asks for another cipher?',
    answer: [
      'The EUCC Agreed Cryptographic Mechanisms are a list of cryptographic algorithms and parameters that all national cybersecurity certification authorities are ready to accept.',
      'No, the list is guidance rather than a mandatory scheme rule, because the European certification group decided it should serve as guidance until a formal exception process exists.',
      'Under ENISA guidance, evaluators check that products preferably rely on agreed mechanisms for evaluated security services, while expiring older mechanisms need justification in new systems.',
    ],
  },
  {
    section: 'eucc-pqc-today',
    id: 'eucc-stop-accepting-classical-algorithms-like-rsa',
    question:
      'When will EUCC stop accepting classical algorithms like RSA-2048 or older elliptic curves, and what is the post-quantum timeline?',
    answer: [
      'Under Agreed Cryptographic Mechanisms version 3.0, the legacy period for RSA keys below 3000 bits, including RSA-2048, ended in 2025.',
      'RSA keys between 1900 and 3000 bits are no longer agreed across Europe, though national authorities may set a local deadline for authentication.',
      'Agreed larger RSA keys and agreed elliptic curves over prime fields are marked admissible, meaning their acceptance lasts at least until 2033.',
      'Where quantum resistance is required, classical RSA and elliptic curves must be combined with a quantum-resistant mechanism, while the document is revised every two years.',
    ],
  },
  {
    section: 'eucc-pqc-today',
    id: 'eucc-labs-verify-random-number-generators-entropy',
    question:
      'How do EUCC labs verify random number generators and entropy sources, and when are AIS 31 or NIST SP 800-90B needed?',
    answer: [
      'EUCC testing labs verify random number generators by combining design review, statistical tests on raw outputs, and mathematical modeling of the physical noise source.',
      "ENISA assurance continuity guidance cites approved statistical entropy suites including NIST SP 800-90B, NIST SP 800-22, and Germany's AIS 31 to confirm unpredictability.",
      'AIS 31 requires a stochastic model, a mathematical description of the noise source, to prove entropy, whereas NIST SP 800-90B specifies entropy source design and validation tests.',
      "Under EUCC, the specific quality level and standard required are set in the product's Protection Profile and Security Target rather than mandated uniformly across all products.",
    ],
  },
  {
    section: 'eucc-pqc-today',
    id: 'testing-labs-evaluate-chips-cryptography-they-use',
    question:
      "How do testing labs evaluate a chip's cryptography, and when do they use power probes, electromagnetic probes, and lasers?",
    answer: [
      'Yes, for high-assurance security chips, testing labs combine functional testing with physical attacks using power probes, electromagnetic probes, and lasers.',
      'Labs first check that security interfaces work as specified, then run vulnerability tests matched to the AVA_VAN attack-resistance level chosen in the Security Target.',
      'For smartcards and security chips, often targeting AVA_VAN.5 for high attack resistance, evaluators measure power consumption and electromagnetic radiation to check for leaked secrets.',
      'Evaluators also use perturbation equipment such as power glitching and lasers to inject faults during cryptographic operations and verify that the chip resists key extraction.',
    ],
  },
  {
    section: 'eucc-scheme',
    id: 'organization-choose-protection-profile-eucc-assurance-level',
    question:
      'How should an organization choose the Protection Profile and EUCC assurance level for a cloud-connected HSM?',
    answer: [
      "Under EU law, the assurance level must match the risk of the hardware security module's intended use, balancing incident probability and impact.",
      'Regulation (EU) 2019/881 assigns level substantial to attacks by actors with limited skills and resources, and level high to state-of-the-art attacks by highly skilled actors.',
      'Under CIR (EU) 2024/482, an applicant certifies a product against its own Security Target, a product security specification, or claims conformance to a certified Protection Profile.',
      'Outside the eIDAS trust-service profile EN 419221-5, EUCC Annex III lists three recommended hardware security module Protection Profiles for signing and key generation under CEN 14167.',
    ],
  },
  {
    section: 'eucc-scheme',
    id: 'non-eu-development-team-choose-accredited-itsef',
    question:
      'How can a non-EU development team choose an accredited ITSEF lab and certification body for EUCC?',
    answer: [
      'Any manufacturer, including a team based outside the EU, can apply for EUCC certification to an accredited conformity assessment body of its choice inside the Union.',
      "ENISA directs applicants to the European Commission's NANDO platform, which lists all accredited and authorised certification bodies and testing laboratories notified by national authorities.",
      "Under CIR (EU) 2024/482, the product category must fall within both bodies' accreditation scope, and level high also requires national authorisation for the relevant technical domain.",
      "For high-assurance evaluations using vulnerability analysis level AVA_VAN.5, developers must meet ENISA's Minimum Site Security Requirements so evaluators can verify ALC_DVS developer site security controls.",
    ],
  },
  {
    section: 'eucc-scheme',
    id: 'eucc-stop-accepting-evaluations-based-iso-iec',
    question:
      'When does EUCC stop accepting evaluations based on ISO/IEC 15408:2008 instead of the 2022 edition?',
    answer: [
      'EUCC accepts security targets and allows issuing certificates under the older ISO/IEC 15408 standards until 31 December 2027, with no earlier EUCC start-date cutoff.',
      'CIR (EU) 2024/3144 notes that the international Common Criteria Recognition Arrangement set a 30 June 2024 start-date cutoff, which occurred before EUCC even became applicable.',
      'In Article 3(2), CIR (EU) 2024/3144 groups ISO/IEC 15408-1:2009, 15408-2:2008, and 15408-3:2008 alongside Common Criteria version 3.1 revision 5 as the previous evaluation standards.',
      'Certificates using the 2022 standards may also claim conformance to Protection Profiles based on those older standards until 31 December 2027, with narrow legal exceptions.',
    ],
  },
  {
    section: 'eucc-scheme',
    id: 'open-source-cryptographic-library-saas-key-management',
    question:
      'Can an open-source cryptographic library or a SaaS key management service get EUCC certified?',
    answer: [
      'A software-as-a-service key management service cannot get EUCC certified because EUCC covers ICT products, while cloud services fall under a separate European cloud certification scheme.',
      'Regulation (EU) 2019/881 separates ICT products, which are system elements, from ICT services, and the European Commission tasked ENISA with preparing a dedicated cloud services scheme.',
      'An open-source cryptographic library can be submitted as an ICT product because CIR (EU) 2024/482 applies to all submitted ICT products without excluding open-source software.',
      'However, an applicant must supply all complete evaluation evidence, keep distributed copies strictly identical to the certified version, and re-evaluate major changes such as vulnerability fixes.',
    ],
  },
  {
    section: 'eucc-scheme',
    id: 'ordinary-person-care-whether-their-bank-card',
    question:
      'Why should an ordinary person care whether their bank card or phone chip has an EUCC certificate?',
    answer: [
      'An EUCC certificate shows that an accredited testing laboratory checked a chip or smart card against a defined level of attack.',
      'At the high assurance level, laboratories test whether secure chips resist physical tampering, injected faults, and side-channel leaks exposing secret keys via power or electromagnetic signals.',
      'However, the certificate covers only the specific evaluated security component, called the target of evaluation, rather than every app or other software running on a phone.',
    ],
  },
  {
    section: 'eucc-scheme',
    id: 'there-faster-cheaper-way-small-startup-get',
    question: 'Is there a faster or cheaper way for a small startup to get EUCC certified?',
    answer: [
      'EUCC prohibits self-assessment, so every product needs third-party testing, though narrowing the target of evaluation (the tested part) to core security modules reduces time and cost.',
      'Targeting the substantial assurance level, which covers vulnerability testing levels AVA_VAN 1 or 2, requires less evidence and testing depth than the high assurance level.',
      'Software makers can also build on an already certified platform through composite evaluation or a certified cryptographic service provider to avoid testing every separate chip platform.',
      "Where EUCC is not legally required, national fixed-time schemes such as Germany's BSZ or France's mutually recognized CSPN offer shorter, predictable evaluations with lighter documentation.",
    ],
  },
  {
    section: 'eucc-scheme',
    id: 'getting-eucc-certificate-prove-compliance-cyber-resilience',
    question:
      'Does getting an EUCC certificate prove compliance with the Cyber Resilience Act or NIS2?',
    answer: [
      'An EUCC certificate can help demonstrate compliance with parts of the Cyber Resilience Act and NIS2, but it is not an automatic blanket pass for either law.',
      'Under Article 27 of the Cyber Resilience Act, a recognized European certificate at the substantial or high level can create a presumption of conformity with essential requirements.',
      'However, ENISA and the European Commission note that establishing that presumption and waiving third-party notified body checks still require a formal delegated act specifying exact conditions.',
      'Under NIS2 Article 24, Member States or the Commission via delegated acts may require essential and important entities to use certified products to prove specific compliance.',
    ],
  },
  {
    section: 'eucc-scheme',
    id: 'eucc-patch-management-handle-urgent-tls-vulnerability',
    question:
      'How does EUCC patch management handle urgent TLS vulnerability fixes without a full re-evaluation?',
    answer: [
      'If initial EUCC certification includes a certified patch management procedure, the holder may deploy a critical fix immediately while submitting it for re-evaluation within five working days.',
      "ENISA's change guidance treats fixes for exploitable vulnerabilities and changes to TLS (the secure connection protocol) or cryptography as major changes requiring re-evaluation of affected parts.",
      'Without a certified patch mechanism, ENISA states that mitigating risks still takes priority for actively exploited flaws, and holders must notify the certification body without undue delay.',
      'ENISA adds that correcting an actively exploited vulnerability comes before renewing the certificate, with analysis cut to the minimum possible time so patches ship without undue delay.',
    ],
  },
  {
    section: 'eucc-scheme',
    id: 'eu-replace-national-common-criteria-certificates-eucc',
    question: 'Why did the EU replace national Common Criteria certificates with EUCC?',
    answer: [
      'The European Union replaced national Common Criteria schemes with EUCC to prevent market fragmentation and trade barriers caused by separate national certification systems.',
      'EUCC establishes one harmonized legal framework under the EU Cybersecurity Act, building on the earlier SOG-IS mutual recognition agreement that covered only 17 Member States.',
      'Because an EUCC certificate is recognized across all EU Member States, businesses can trade across borders more easily while buyers get consistent security information.',
    ],
  },
]
