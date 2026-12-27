// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Reader-facing wording of the PQC 101 lesson and its workshop (December 2026 refresh).
 *
 * Sentences that report what a document says are paired with their source in sourcedSections.ts.
 * Dates come from the Library documents the lesson declares in content.ts.
 */
export const LESSON_TEXT = {
  manifest: {
    whyThisMatters:
      'PQC standards are published, and late 2026 U.S. government guidance and deadlines have moved the transition from planning to action. This lesson explains which algorithms are at risk, what replaces them, and how organizations can start.',
    startHere:
      "Open Workshop step 1, 'Is my data exposed?', and adjust the three sliders for data secrecy, migration time, and your own quantum timeline assumption to see how harvest now, decrypt later exposure works.",
  },
  threat: {
    intro:
      "Today's widely used public-key cryptography, including RSA, Diffie-Hellman (DH), and elliptic-curve algorithms (ECDH, ECDSA, and EdDSA), relies on math problems called integer factoring and discrete logarithms. A sufficiently large, fault-tolerant quantum computer running Shor's algorithm could solve those problems efficiently and break these systems. No such machine is publicly known to exist.",
    riskBullets: [
      {
        bold: 'Online banking and payments',
        rest: 'Web and payment connections rely on TLS key establishment and certificates that use vulnerable public-key algorithms.',
      },
      {
        bold: 'Government and defense information',
        rest: 'Sensitive records with decades-long secrecy needs could be exposed later if traffic protected by vulnerable key establishment is recorded today and such a computer is built.',
      },
      {
        bold: 'Medical and personal records',
        rest: 'Long-lived health and identity data remain sensitive for years, making them targets for harvest now, decrypt later (HNDL) collection.',
      },
      {
        bold: 'Software, firmware updates, and certificates',
        rest: "A sufficiently large, fault-tolerant quantum computer able to derive signing keys could forge signatures on updates and certificates, a risk called Harvest Now, Forge Later (HNFL) and termed 'trust now, exploit later' by NSA.",
      },
    ],
    nsaNote:
      "In its 1 October 2026 press release, NSA stated that adversaries are already employing 'harvest now, decrypt later' strategies. In the same release, NSA says current architectures must be protected from 'trust now, exploit later' threats posed by quantum computers; this site uses Harvest Now, Forge Later (HNFL) for the signature side of that threat.",
  },
  algorithms: {
    intro:
      'NIST opened its PQC standardization process in 2016 to select algorithms that resist quantum attacks. In August 2024, NIST published its first three PQC standards: FIPS 203 (ML-KEM for key establishment), FIPS 204 (ML-DSA for digital signatures), and FIPS 205 (SLH-DSA for hash-based digital signatures).',
    statusNote:
      'Additional standards are still on the way. FIPS 206 (FN-DSA, derived from Falcon) is not yet published, and NIST selected HQC in March 2025 as an additional key-establishment algorithm whose standard is still in development.',
    hybridNote:
      'In August 2026, the Internet Engineering Task Force (IETF) published RFC 10024 as a Proposed Standard defining three hybrid TLS 1.3 key agreement groups that pair ML-KEM with elliptic-curve Diffie-Hellman: X25519MLKEM768, SecP256r1MLKEM768, and SecP384r1MLKEM1024. See the Hybrid cryptography lesson to learn how hybrid schemes combine classical and post-quantum protection.',
    deeperNote:
      'To see how ML-KEM and ML-DSA work step by step and compare their key and signature sizes, read the PQC algorithms lesson.',
  },
  whyNow: {
    title: 'Why the pace changed in 2026',
    lead: 'Several major developments happened in 2026 that shifted PQC from long-term planning to active work. The sourced statements below summarize what official U.S. government documents said across the year.',
    blocks: [
      {
        heading: 'Dates became requirements',
        bridge: '',
        sentences: [
          {
            id: 'WN-01',
            text: 'Executive Order 14412 (22 June 2026) directs guidance requiring agencies to move non-national-security high value assets and high impact systems to post-quantum cryptography by 31 December 2030 for key establishment and 31 December 2031 for signatures.',
          },
          {
            id: 'WN-12',
            text: 'OMB Memorandum M-26-15 (24 June 2026) implements Executive Order 14412 for federal executive departments and agencies (excluding National Security Systems), requiring migration plans within 120 days and setting a five-phase execution schedule across discovery (2026–2027), pilots (2027–2028), prioritized key establishment (2028–2030), digital signatures (2031), and remaining systems (2035).',
          },
          {
            id: 'WN-02',
            text: 'NIST IR 8547 (October 2026) deprecates RSA, elliptic-curve cryptography, and Diffie-Hellman (112 bits of security and up) after 2030, meaning they may still be used but carry security risk. After 2035, NIST disallows them under its standards and guidelines, meaning they are no longer permitted. On 3 December 2026 NIST said it will soon release a revised, more aggressive deprecation timeline.',
          },
        ],
      },
      {
        heading: 'What NSA announced in October 2026',
        bridge:
          'In October 2026, NSA issued a press release outlining requirements and threat drivers for National Security Systems (NSS).',
        sentences: [
          {
            id: 'WN-03',
            text: 'The 1 October 2026 NSA press release states that under Committee on National Security Systems Policy 15, starting in 2027 all new commercial NSS must be capable of supporting quantum-resistant algorithms, with legacy systems that cannot support them phased out by 2030.',
          },
          {
            id: 'WN-04',
            text: "The 1 October 2026 NSA press release states that adversaries are already employing 'harvest now, decrypt later' strategies in anticipation of future quantum decryption capabilities.",
          },
          {
            id: 'WN-05',
            text: "The 1 October 2026 NSA press release states that current architectures must also be protected from 'trust now, exploit later' threats posed by quantum computers.",
          },
        ],
      },
      {
        heading: 'December 2026: Super Intelligence (SI) and cryptography',
        bridge:
          'On 2 December 2026, the Office of the National Cyber Director (ONCD), NSA, and the Cybersecurity and Infrastructure Security Agency (CISA) issued a joint statement.',
        sentences: [
          {
            id: 'WN-06',
            text: 'The 2 December 2026 Joint Statement on Recent Advances in Cryptographic and Cybersecurity Capabilities says U.S. frontier Super Intelligence models have demonstrated the capability to solve previously unsolved mathematics problems, with real implications for cryptographic systems.',
          },
          {
            id: 'WN-07',
            text: 'The 2 December 2026 Joint Statement on Recent Advances in Cryptographic and Cybersecurity Capabilities reports that American Super Intelligence companies recently disclosed discoveries that impact the security of some cryptography currently in use.',
          },
          {
            id: 'WN-08',
            text: "The 2 December 2026 Joint Statement on Recent Advances in Cryptographic and Cybersecurity Capabilities gives the agencies' current assessment that recent Super Intelligence advances do not present an immediate and widespread threat to that cryptography.",
          },
          {
            id: 'WN-09',
            text: 'The 2 December 2026 Joint Statement on Recent Advances in Cryptographic and Cybersecurity Capabilities states that as SI capabilities have advanced, the Administration has further accelerated the transition to post-quantum cryptography ordered by Executive Order 14412.',
          },
          {
            id: 'WN-11',
            text: 'The 2 December 2026 Joint Statement on Recent Advances in Cryptographic and Cybersecurity Capabilities states that the Administration is bringing together SI developers, cloud service providers, semiconductor designers and manufacturers, and critical infrastructure providers to harden and modernize digital ecosystems.',
          },
        ],
      },
      {
        heading: 'From planning to action',
        bridge:
          'In December 2026, NSA also published a cybersecurity advisory listing six immediate steps organizations can take now.',
        sentences: [
          {
            id: 'WN-10',
            text: "NSA's December 2026 advisory, 'Immediate Actions to Push Toward Post-Quantum,' lists interim security actions ordered for quick wins with the broadest reach first: visibility, TLS and signing dependencies, updates, and containment.",
          },
        ],
      },
    ],
    readingNote:
      'The December 2026 joint statement does not name any affected algorithm, company, or technical finding, and it assesses that there is no immediate and widespread threat. Across all of these documents, the practical message is the same: start moving to PQC now rather than waiting. To follow published research on artificial intelligence (AI) and cryptography, see the AI as an attacker of cryptography lesson.',
  },
  timeline: {
    intro:
      'PQC migration has moved from standards development into published government dates and guidance. The milestones below trace the shift from 2016 through 2035.',
    events: {
      '2026-10':
        'NSA states new commercial National Security Systems (NSS) must be capable of supporting quantum-resistant algorithms from 2027, and legacy systems that cannot are phased out by 2030.',
      '2026-12':
        'Office of the National Cyber Director (ONCD), NSA, and Cybersecurity and Infrastructure Security Agency (CISA) issue a joint statement on frontier model cryptographic findings; NSA publishes its six immediate post-quantum actions advisory.',
    },
    outsideUsIntro:
      'Other governments and regional bodies have also published PQC transition timelines, each with its own scope.',
    outsideUs: [
      {
        who: 'United Kingdom (NCSC)',
        text: 'National Cyber Security Centre (NCSC) indicative targets (March 2025): define goals, complete discovery, and build an initial plan by 2028; carry out the highest-priority migrations and refine the plan by 2031; migrate all systems, services, and products by 2035.',
      },
      {
        who: 'European Union (NIS Cooperation Group)',
        text: 'A recommendation to Member States (roadmap v1.1): national transition plans by the end of 2026, high-risk use cases transitioned by the end of 2030, medium-risk use cases by the end of 2035, and low-risk use cases as much as feasible.',
      },
      {
        who: 'Canada (federal government)',
        text: 'A Treasury Board notice for federal departments (effective 9 October 2025): initial departmental migration plans by April 2026, high-priority systems migrated by the end of 2031, and all non-classified Government of Canada systems by the end of 2035.',
      },
      {
        who: 'Australia (ASD)',
        text: 'Under the Australian Signals Directorate (ASD) Information Security Manual cryptography guidelines, Diffie-Hellman (DH), ECDH, ECDSA, and RSA will not be approved beyond 2030. The June 2026 version also ends approval after 2030 for ML-KEM-768, ML-DSA-65, SHA-224, SHA-256, AES-128, and AES-192. ASD has since published a December 2026 edition of the Information Security Manual.',
      },
    ],
    takeaway:
      "Each deadline applies to a specific scope, from government mandates to standards guidelines and indicative national targets. Some planning dates are already here: April 2026 for Canada's initial departmental plans, and the end of 2026 for EU national transition plans. The first U.S. dates follow: 2027 for new U.S. NSS acquisitions, and the end of 2030 for U.S. federal civilian key establishment and NIST deprecation. Starting inventory and planning early gives organizations time to meet the dates that apply to them.",
  },
  firstActions: {
    title: 'Where to start: six immediate actions',
    lead: 'In December 2026, NSA published an ordered list of six immediate steps to push toward PQC. It is written for organizations moving to PQC, and it treats CNSA 2.0 as the PQC guidance for U.S. National Security Systems (NSS). The sequence is a useful starting plan for any organization.',
    scope: {
      id: 'FA-00',
      text: "NSA's December 2026 advisory, 'Immediate Actions to Push Toward Post-Quantum,' recommends six interim steps, ordered for quick wins with the broadest reach first, as part of a coordinated post-quantum transition in line with Executive Order 14412.",
    },
    actions: [
      {
        id: 'FA-01',
        label: 'Inventory where cryptography is currently used',
        text: "In 'Immediate Actions to Push Toward Post-Quantum,' NSA's first action is to inventory internet-facing and internal systems using cryptography (including TLS, IPsec, SSH, PKI/certificates, code signing, Wi-Fi, and identity credentials), record their algorithms and owners, and flag systems whose data needs long-term protection and that are mission critical, internet-facing or widely depended on, for priority remediation.",
      },
      {
        id: 'FA-02',
        label: 'Move TLS services to approved TLS 1.3 profiles',
        text: "In 'Immediate Actions to Push Toward Post-Quantum,' NSA's second action is to upgrade TLS servers, where possible, to TLS 1.3 with post-quantum or strongest approved classical settings, configuring according to RFC 10024 if a hybrid key exchange is needed.",
      },
      {
        id: 'FA-03',
        label: 'Stand up PQC certificate authorities and roots',
        text: "In 'Immediate Actions to Push Toward Post-Quantum,' NSA's third action is to stand up post-quantum certificate authorities and roots of trust, or engage providers, verifying RSA 3K or P-384 as the base root size.",
      },
      {
        id: 'FA-04',
        label: 'Replace certificates, PKI, and code signing',
        text: "In 'Immediate Actions to Push Toward Post-Quantum,' NSA's fourth action is to replace certificates using deprecated algorithms, re-sign software and firmware packages with new algorithms, remove old trust chains, and track credential ownership.",
      },
      {
        id: 'FA-05',
        label: 'Update software and firmware to enable PQC',
        text: "In 'Immediate Actions to Push Toward Post-Quantum,' NSA's fifth action is to test and apply software or firmware updates that enable PQC, configure products to use only the approved profile, contact vendors to assess PQC readiness for procurement when no update exists, and escalate non-upgradable products to mitigation plans.",
      },
      {
        id: 'FA-06',
        label: 'Triage non-upgradable systems and add live detection',
        text: "In 'Immediate Actions to Push Toward Post-Quantum,' NSA's sixth action is to build mitigation plans for non-upgradable systems, isolate them where practical, and deploy live traffic detection for lingering weak cryptography.",
      },
    ],
    interim: {
      heading: 'Weak algorithms and interim classical hardening',
      bridge:
        'Moving to PQC is not all-or-nothing: teams can flag weak algorithms now and strengthen classical settings where PQC is not yet available.',
      sentences: [
        {
          id: 'FA-07',
          text: "In 'Immediate Actions to Push Toward Post-Quantum,' NSA advises checking in particular for algorithms not approved in CNSA 2.0 or CNSA 1.0, such as DSA, elliptic curves other than P-384 or P-521 for ECDH or ECDSA, EdDSA, deprecated Diffie-Hellman (DH) groups, and pairing-based cryptography.",
        },
        {
          id: 'FA-08',
          text: "In 'Immediate Actions to Push Toward Post-Quantum,' NSA advises configuring the strongest approved classical options when TLS 1.3 PQC settings are unavailable, and removing weaker elliptic-curve and deprecated DH options. Where TLS 1.3 is not possible, it says to use TLS 1.2 following CNSA 1.0 guidelines; for systems that cannot currently be upgraded, an interim solution may be to update to CNSA 1.0 algorithms.",
        },
        {
          id: 'FA-09',
          text: "In 'Immediate Actions to Push Toward Post-Quantum,' NSA lists CNSA 1.0 parameters as AES with 256-bit keys, ECDH and ECDSA with Curve P-384, SHA-384, and DH and RSA with a minimum 3072-bit modulus.",
        },
      ],
    },
    closing:
      "Outside U.S. NSS, 'approved algorithms' means the algorithms required by your own regulator or applicable standards. To go deeper on planning and inventory, see the Migration program and Cryptographic bill of materials (CBOM) lessons.",
  },
  workshop: {
    exposure: {
      title: 'Is my data exposed?',
      description:
        'Adjust three sliders to see how data secrecy, migration time, and quantum assumptions affect harvest-now exposure.',
      intro:
        "In a harvest now, decrypt later (HNDL) attack, an adversary records encrypted data today to decrypt it later if a sufficiently large, fault-tolerant quantum computer is built. This exercise demonstrates Mosca's inequality using three sliders: how long data must stay secret, how long a migration takes, and your own assumption for when such a computer might exist.",
      labels: {
        secrecy: 'Years the data must stay secret',
        migration: 'Years a migration takes',
        arrival: 'Years until such a quantum computer exists (your assumption)',
      },
      assumptionNote:
        'Nobody knows when, or if, a sufficiently large, fault-tolerant quantum computer will exist. The third slider is your own assumption for exploring the math, not a forecast.',
      exposed:
        'Under these inputs ({secrecy} years of secrecy plus {migration} years to migrate versus {arrival} years assumed), some data encrypted before the migration ends would still need to be secret after the assumed arrival. The longest such exposure is {years}.',
      notExposed:
        'Under these assumptions ({secrecy} years of secrecy plus {migration} years of migration fit within {arrival} years), the migration finishes in time for confidentiality. Digital signatures are a separate question and still require their own transition plan.',
      takeaway:
        'Of the three numbers in this model, migration time is the only one an organization controls. That is why the standards and government documents in this lesson call for starting the transition early.',
    },
    locks: {
      title: 'Which locks break?',
      description:
        'Sort ten common cryptographic algorithms into the ones to replace, keep, or adopt.',
      intro:
        'Not every cryptographic algorithm needs to be replaced for PQC. Sort each algorithm below into one of three groups based on how it is affected by a sufficiently large, fault-tolerant quantum computer. You will see why each item belongs in its group.',
      groups: {
        replace: 'Replace (vulnerable public-key algorithms)',
        keep: 'Keep (symmetric ciphers and hashes)',
        new: 'Adopt (post-quantum replacements)',
      },
      items: [
        {
          name: 'RSA-2048',
          group: 'replace',
          why: "A sufficiently large, fault-tolerant quantum computer running Shor's algorithm could factor the integers RSA-2048 relies on.",
        },
        {
          name: 'Diffie-Hellman (DH)',
          group: 'replace',
          why: "DH relies on discrete logarithms, which Shor's algorithm could solve efficiently on a sufficiently large, fault-tolerant quantum computer.",
        },
        {
          name: 'ECDH P-256',
          group: 'replace',
          why: "ECDH P-256 relies on elliptic-curve discrete logarithms, which Shor's algorithm could solve efficiently.",
        },
        {
          name: 'ECDSA P-256',
          group: 'replace',
          why: 'ECDSA P-256 relies on discrete logarithms and would be vulnerable to signature forgery.',
        },
        {
          name: 'Ed25519',
          group: 'replace',
          why: "Ed25519 is an EdDSA scheme that relies on discrete logarithms and is vulnerable to Shor's algorithm.",
        },
        {
          name: 'AES-256',
          group: 'keep',
          why: 'AES-256 is a symmetric cipher that NIST IR 8547 does not expect to replace and CNSA 2.0 keeps.',
        },
        {
          name: 'SHA-384',
          group: 'keep',
          why: 'SHA-384 is a hash function that NIST IR 8547 does not expect to replace and CNSA 2.0 approves.',
        },
        {
          name: 'ML-KEM-768',
          group: 'new',
          why: 'ML-KEM is the NIST FIPS 203 post-quantum standard for key establishment.',
        },
        {
          name: 'ML-DSA-65',
          group: 'new',
          why: 'ML-DSA is the NIST FIPS 204 post-quantum standard for digital signatures.',
        },
        {
          name: 'SLH-DSA',
          group: 'new',
          why: 'SLH-DSA is the NIST FIPS 205 post-quantum standard for hash-based digital signatures.',
        },
      ],
      takeaway:
        'The post-quantum transition focuses on public-key cryptography used for key establishment and digital signatures. Symmetric encryption such as AES-256 and hash functions such as SHA-384 remain in use.',
    },
    replacement: {
      title: 'See the replacement work',
      description:
        'Run live ML-KEM-768 key establishment and ML-DSA-65 signing in your browser with sample data.',
      parameterNote:
        'This demonstration uses the middle parameter sets (ML-KEM-768 and ML-DSA-65). Specific policies can require other sets; for example, CNSA 2.0 for U.S. National Security Systems (NSS) specifies ML-KEM-1024 and ML-DSA-87 for all classification levels.',
      intro:
        'This step runs real ML-KEM-768 and ML-DSA-65 operations in your browser using sample data. First you will watch two parties agree on a shared secret with ML-KEM-768, and then you will see a sample update signed and verified with ML-DSA-65.',
      kemSteps: [
        {
          label: 'Generate key pair',
          text: 'The recipient creates a public (encapsulation) key and a private (decapsulation) key.',
        },
        {
          label: 'Encapsulate',
          text: "The sender uses the recipient's public key to produce a ciphertext and a shared secret.",
        },
        {
          label: 'Decapsulate',
          text: 'The recipient uses the private key on the ciphertext to derive the exact same shared secret.',
        },
      ],
      kemResult:
        'Both sides derived the same shared secret, showing how ML-KEM-768 establishes a symmetric key without ever sending the key itself.',
      sigIntro:
        'Next, a publisher signs a sample software update with an ML-DSA-65 private key. Anyone who holds the matching public key can verify that the update is authentic.',
      sigVerified:
        "Verification succeeded because the sample update matches the ML-DSA-65 signature produced by the publisher's private key.",
      tamperLabel: 'Alter one byte and re-verify',
      sigRejected:
        'Verification failed after changing a single byte of the sample update. This check prevents tampered or forged updates from being accepted.',
      takeaway:
        'ML-KEM replaces vulnerable key establishment, and ML-DSA replaces vulnerable digital signatures. Both run in software today using standardized algorithms published by NIST. For key sizes, signature sizes, and more detail, see the PQC algorithms lesson.',
    },
    clock: {
      title: 'Which deadline applies to me?',
      description:
        'Pick a profile to see which published post-quantum dates and guidance scopes apply.',
      intro:
        'Select the profile closest to your situation to see the published post-quantum dates and their source document. These dates are a teaching summary, not legal or compliance advice.',
      profiles: [
        {
          id: 'us-nss',
          label: 'U.S. NSS operator or supplier',
          dates: [
            '2027: New acquisitions must be CNSA 2.0 compliant (from 1 January 2027).',
            '2030: Phase out equipment and services that cannot support CNSA 2.0, unless granted an exception (by 31 December 2030).',
            '2031: CNSA 2.0 algorithms mandated unless otherwise noted (by 31 December 2031).',
          ],
          scope: 'These rules bind U.S. NSS and their suppliers under CNSA 2.0 and CNSS Policy 15.',
          source: 'NSA CNSA 2.0 FAQ v2.2 (October 2026); NSA release, 1 October 2026',
        },
        {
          id: 'us-federal',
          label: 'U.S. federal civilian agency or its contractor',
          dates: [
            '2030: Transition high value assets and high impact systems to PQC for key establishment (by 31 December 2030).',
            '2031: Transition those systems to PQC for digital signatures (by 31 December 2031).',
          ],
          scope:
            'OMB Memorandum M-26-15 implements Executive Order 14412 for U.S. federal civilian executive agencies (excluding NSS), while EO 14412 also directs a proposed FAR rule for covered contractors.',
          source: 'Executive Order 14412 (22 June 2026); OMB Memorandum M-26-15 (24 June 2026)',
        },
        {
          id: 'nist',
          label: 'Organization that follows NIST standards',
          dates: [
            '2030: Quantum-vulnerable public-key algorithms (112 bits of security and up) deprecated after 2030.',
            '2035: Those algorithms disallowed under NIST standards and guidelines after 2035.',
          ],
          scope:
            'These dates apply to cryptographic use governed by NIST standards and guidelines.',
          source: 'NIST IR 8547 (October 2026)',
        },
        {
          id: 'uk',
          label: 'Organization following UK NCSC timelines',
          dates: [
            '2028: Define goals, complete discovery, and build an initial migration plan.',
            '2031: Carry out the highest-priority migrations and refine the plan.',
            '2035: Complete migration of all systems, services, and products.',
          ],
          scope: 'These are indicative targets published by UK NCSC, not a binding law.',
          source: 'UK NCSC, PQC migration timelines (March 2025)',
        },
        {
          id: 'eu',
          label: 'Organization in an EU Member State',
          dates: [
            '2026: First steps and national transition plans by the end of 2026.',
            '2030: High-risk use cases transitioned by the end of 2030.',
            '2035: Medium-risk use cases by the end of 2035, and low-risk use cases as much as feasible.',
          ],
          scope:
            'This roadmap is a recommendation to EU Member States from the NIS Cooperation Group, not binding law.',
          source: 'EU NIS Cooperation Group, coordinated implementation roadmap v1.1',
        },
        {
          id: 'ca',
          label: 'Canadian federal department',
          dates: [
            '2026: Initial departmental migration plan by April 2026.',
            '2031: High-priority systems migrated by the end of 2031.',
            '2035: All non-classified Government of Canada systems migrated by the end of 2035.',
          ],
          scope:
            'This Treasury Board notice sets timelines for Government of Canada federal departments covering non-classified systems.',
          source:
            'Treasury Board of Canada Secretariat, security policy implementation notice (October 2025)',
        },
        {
          id: 'au',
          label: "Organization following Australia's ASD guidelines",
          dates: [
            '2030: DH, ECDH, ECDSA, and RSA will not be approved beyond 2030.',
            '2030: ML-KEM-768, ML-DSA-65, SHA-224, SHA-256, AES-128, and AES-192 will also not be approved beyond 2030.',
          ],
          scope:
            'This cutoff comes from the ASD Information Security Manual cryptography guidelines.',
          source: 'ASD Information Security Manual, guidelines for cryptography (June 2026)',
        },
      ],
      none: 'None of these published dates binds your organization directly. Even so, customer requirements, supplier product roadmaps, and how long your data must stay secret (see step 1) still set your transition pace.',
      takeaway:
        'Post-quantum timelines vary by country, sector, and legal authority, so no single date governs every organization. Checking which standards, regulators, or customers apply to you shows which clock to follow.',
    },
    actions: {
      title: 'Put the first six actions in order',
      description:
        "Arrange NSA's six immediate post-quantum actions in the order the December 2026 advisory recommends.",
      scenario:
        'A regional utility has just been asked to begin its PQC transition. It runs customer-facing web services, operates a private certificate authority (CA), distributes signed software updates, and still relies on older field devices that cannot be upgraded. This exercise uses that fictional example to show how NSA orders its six immediate actions.',
      instruction:
        "Place NSA's six immediate actions in the order given by its December 2026 advisory.",
      items: [
        {
          id: 'FA-01',
          label: 'Inventory where cryptography is currently used',
          why: 'The inventory comes first because it gives every later action a target list and identifies the broadest-reach systems to prioritize.',
        },
        {
          id: 'FA-02',
          label: 'Move TLS services to approved TLS 1.3 profiles',
          why: 'TLS is the broadest-reach protocol for many organizations and can often reduce risk through configuration changes without major redesigns.',
        },
        {
          id: 'FA-03',
          label: 'Stand up PQC certificate authorities and roots',
          why: 'Organizations need updated CA and root-of-trust infrastructure in place before they can issue and process post-quantum credentials.',
        },
        {
          id: 'FA-04',
          label: 'Replace certificates, PKI, and code signing',
          why: 'Certificates and signatures are a shared dependency, so updating them reaches identity, TLS, software distribution, and trust chains at once.',
        },
        {
          id: 'FA-05',
          label: 'Update software and firmware to enable PQC',
          why: 'Applying available vendor software and firmware updates can unlock post-quantum TLS, IPsec, certificate, and code-signing features with minimal engineering.',
        },
        {
          id: 'FA-06',
          label: 'Triage non-upgradable systems and add live detection',
          why: 'Systems that cannot be remediated yet come last so teams can isolate them, plan future upgrades, and monitor live traffic for lingering weak cryptography.',
        },
      ],
      correct:
        'That matches the order in the December 2026 NSA advisory. Starting with inventory and high-reach protocols builds a practical path before triaging non-upgradable systems.',
      incorrect:
        "{n} of 6 actions are in the advisory's order; try placing visibility first, broad protocol and trust updates next, and containment last.",
      takeaway:
        "The advisory's sequence puts visibility first, tackles the broadest-reach protocols and trust dependencies next, and applies vendor updates to unlock new capabilities. Systems that cannot change yet are isolated and monitored so residual weak cryptography stays visible.",
    },
  },
  reviewQuestions: [
    {
      q: 'Why are RSA and elliptic-curve algorithms at risk from a sufficiently large, fault-tolerant quantum computer?',
      hint: "RSA, Diffie-Hellman (DH), ECDH, ECDSA, and EdDSA rely on integer factoring and discrete logarithm problems. A sufficiently large, fault-tolerant quantum computer running Shor's algorithm could solve those problems efficiently. No such machine is publicly known to exist today.",
      workshopStep: 1,
    },
    {
      q: 'How does harvest now, decrypt later (HNDL) differ from the signature side of the quantum threat?',
      hint: "HNDL targets confidentiality: adversaries record encrypted data today so they can decrypt it later if a sufficiently large, fault-tolerant quantum computer is built. The signature side—called Harvest Now, Forge Later (HNFL) on this site and 'trust now, exploit later' in the NSA 1 October 2026 release—targets authenticity and integrity, such as certificates and software updates. HNDL requires moving key establishment to post-quantum algorithms like ML-KEM, while the signature side requires moving to ML-DSA or SLH-DSA.",
      workshopStep: 0,
    },
    {
      q: 'Which kinds of cryptographic algorithms are far less affected by quantum computers and stay in use?',
      hint: 'Symmetric ciphers and hash functions are far less affected than public-key algorithms. NIST IR 8547 (October 2026) states that NIST does not expect to transition away from them as part of the PQC transition. For example, CNSA 2.0 continues to use AES-256 and SHA-384 or SHA-512.',
      workshopStep: 1,
    },
    {
      q: 'Among the three standards NIST published in August 2024, which handles key establishment and which handle digital signatures?',
      hint: 'NIST FIPS 203 specifies ML-KEM for key establishment. FIPS 204 specifies ML-DSA for digital signatures, and FIPS 205 specifies SLH-DSA for hash-based digital signatures. You can run live ML-KEM-768 and ML-DSA-65 operations in Workshop step 3.',
      workshopStep: 2,
    },
    {
      q: 'What major policy and advisory developments accelerated the PQC transition in 2026?',
      hint: 'In June 2026, Executive Order 14412 (22 June 2026) and its implementing guidance OMB Memorandum M-26-15 (24 June 2026) set federal civilian execution deadlines to move high value assets and high impact systems (excluding NSS) to PQC for key establishment by 2030 and signatures by 2031, with a five-phase agency schedule running to 2035. In October 2026, NIST finalized IR 8547 while NSA highlighted 2027 National Security Systems (NSS) acquisition dates and active HNDL activity. On 2 December 2026, the Office of the National Cyber Director (ONCD), NSA, and the Cybersecurity and Infrastructure Security Agency (CISA) issued a joint statement saying that American Super Intelligence (SI) companies had disclosed discoveries affecting some unnamed cryptography, while assessing no immediate and widespread threat and accelerating the Executive Order 14412 effort. In December 2026, NSA also published six ordered immediate actions to push toward post-quantum.',
      workshopStep: null,
    },
    {
      q: 'How do the U.S. NSS dates under CNSA 2.0 differ from the U.S. federal civilian dates under Executive Order 14412 and OMB M-26-15?',
      hint: 'For U.S. NSS, CNSA 2.0 FAQ version 2.2 sets three dates: new acquisitions compliant from 1 January 2027, non-supporting equipment and services phased out by 31 December 2030 unless granted an exception, and CNSA 2.0 algorithms mandated by 31 December 2031 unless otherwise noted. Executive Order 14412 and OMB Memorandum M-26-15 cover U.S. federal civilian high value assets and high impact systems (excluding NSS) with two headline cutoffs—key establishment by 31 December 2030 and digital signatures by 31 December 2031—inside a five-phase migration schedule running through 2035. Keeping these scopes separate avoids applying one set of rules to the wrong systems.',
      workshopStep: 3,
    },
    {
      q: "What is the first action in NSA's December 2026 advisory, and why is it placed first?",
      hint: 'The first action in the NSA December 2026 advisory is to inventory where cryptography is currently used across internet-facing and internal systems. It comes first because it gives every later action a target list and helps teams prioritize the broadest-reach, mission-critical, and long-lived data systems.',
      workshopStep: 4,
    },
  ],
} as const
