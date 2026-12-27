// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'cia-quantum-threat',
    id: 'prioritizing-long-lived-confidential-data-post-quantum',
    question:
      'How does prioritizing long-lived confidential data for post-quantum encryption compare to prioritizing code signing and real-time TLS authentication?',
    answer: [
      'Confidential data with a long secrecy lifetime needs quantum-resistant encryption now because attackers can harvest encrypted data today and decrypt it once quantum computers mature.',
      'By contrast, NIST IR 8547 explains that authentication in protocols like TLS, which secures network connections, remains secure while its keys are secure during use.',
      'Code signing, which verifies software integrity, can need earlier priority than real-time authentication because some devices cannot update their signature verification code after they are manufactured.',
      'NIST IR 8547 advises designing such long-lived devices to require quantum-resistant signatures, and notes that signature migration is also urgent because coordinating many parties takes longer.',
    ],
  },
  {
    section: 'cia-quantum-threat',
    id: 'database-mixing-30-year-medical-leave-notes',
    question:
      'How should a database mixing 30-year medical leave notes and 30-day shift schedules be classified?',
    answer: [
      'A mixed database takes the highest confidentiality level of its stored records unless the long-lived medical notes are separated into a distinct subsystem or security zone.',
      "Under the high water mark rule in NIST SP 800-60, a system's confidentiality impact equals the highest level assigned to any information type stored on it.",
      'Alternatively, NIST SP 800-37 explains that dividing a system into separately categorized subsystems enables targeted controls instead of applying higher-impact controls across the entire system.',
      'NIST SP 800-60 notes that grouping data by sensitivity avoids overprotecting lower-impact systems, while NIST IR 8547 flags medical records for immediate post-quantum protection against future decryption.',
    ],
  },
  {
    section: 'classification',
    id: 'classifying-data-by-secrecy-duration-differ-from',
    question:
      'How does classifying data by secrecy duration differ from Public, Internal, Confidential, and Restricted labels?',
    answer: [
      'Traditional labels measure current access restrictions or breach impact, whereas secrecy-duration classification adds how many years encrypted data needs protection from future decryption.',
      'NIST FIPS 199 bases security categories on the potential impact of a breach, and UK government policy uses classifications to indicate sensitivity and baseline controls.',
      'Microsoft explains that a sensitivity label such as Confidential applies immediate controls like encryption and watermarks to documents or emails.',
      'For quantum readiness, CISA, NSA, and NIST advise recording length-of-protection estimates for critical datasets, and the UK National Cyber Security Centre includes expected data lifetime.',
    ],
  },
  {
    section: 'stored-data-key-recovery',
    id: 'quantum-risk-differ-data-transit-over-tls',
    question: 'How does quantum risk differ between data in transit over TLS and data at rest?',
    answer: [
      'Data in transit over TLS, the standard internet encryption protocol, faces higher quantum risk because attackers can collect encrypted network traffic today to decrypt later.',
      "Future quantum computers running Shor's algorithm could break public-key key exchange, while symmetric encryption like AES-256, where one shared key encrypts stored data, remains secure.",
      "NIST explains that Grover's quantum search algorithm speeds up brute-force key searches quadratically, yet applications can continue using AES with 128, 192, or 256-bit keys.",
      'For data encrypted on disks or databases, NIST notes unexposed records may stay confidential, but keys once transmitted in encrypted form may need to be considered compromised.',
    ],
  },
  {
    section: 'why-data-classification',
    id: 'cryptographic-bill-materials-cbom-link-secrecy-duration',
    question:
      'What is a Cryptographic Bill of Materials (CBOM) and how does it link to secrecy duration?',
    answer: [
      'A Cryptographic Bill of Materials, or CBOM, is a structured inventory of cryptographic assets such as algorithms, keys, certificates, and their links to software components.',
      'NIST explains that a CBOM extends a software bill of materials, a digital list of software components, by defining an object model for cryptographic assets and dependencies.',
      'Connecting that inventory to how long sensitive datasets require secrecy lets organizations run risk assessments and prioritize post-quantum migration for long-lived records.',
    ],
  },
  {
    section: 'why-data-classification',
    id: 'would-attacker-store-encrypted-saas-api-traffic',
    question: 'Why would an attacker store encrypted SaaS API traffic for a decade?',
    answer: [
      'An attacker would only store encrypted application programming interface, or API, traffic for years if it carries very high value, long lived data.',
      'The UK National Cyber Security Centre notes that storing large volumes of old data is costly, making future decryption worthwhile only for very high value information.',
      'Government cybersecurity agencies tell organizations to look first at sensitive personal data, intellectual property, and critical datasets that must be secured for an extended time.',
      "The UK agency advises recording each dataset's expected lifetime and adversary value so cloud software teams prioritize services handling their most valuable or long lived data.",
    ],
  },
  {
    section: 'why-data-classification',
    id: 'most-practical-first-step-find-long-lived',
    question:
      'What is the most practical first step to find long-lived secrets without a full data inventory?',
    answer: [
      'The UK National Cyber Security Centre advises starting with a top-down analysis of core services rather than building a detailed inventory of every item first.',
      'TNO, AIVD, and CWI explain that an exhaustive data list is unnecessary and advise listing broad data types and reviewing existing cryptographic policies.',
      'CISA, NSA, and NIST advise involving privacy and security risk managers and checking existing asset and identity inventories to locate sensitive datasets and estimate protection length.',
      'TNO, AIVD, and CWI name data types to look for, including health data, social security numbers, trade secrets, and state secrets.',
    ],
  },
  {
    section: 'classification',
    id: 'classify-data-quantum-risk-company-only-runs',
    question:
      'Why classify data for quantum risk if a company only runs short-lived checkout sessions?',
    answer: [
      'Short-lived checkout sessions face low stored-traffic risk, because the UK National Cyber Security Centre notes storing old data for decades only pays off for very high-value information.',
      'Classification still matters because CISA, NSA, and NIST warn organizations often lack visibility into public-key cryptography (math for key exchange and trust) hidden across products and services.',
      "The UK agency advises recording each dataset's expected lifetime and value, and warns that a quantum attacker could also forge digital signatures, which protect identity and authenticity.",
      'CISA, NSA, and NIST add that post-quantum migration takes time to plan and conduct, so early discovery helps organizations focus upgrades where real risk exists.',
    ],
  },
  {
    section: 'classification',
    id: 'rfp-questions-check-whether-saas-vendor-protects',
    question:
      'What RFP questions check whether a SaaS vendor protects 20-year records from quantum decryption?',
    answer: [
      'Government guidance points cloud vendor questions toward post-quantum roadmaps, shared responsibilities, encryption in transit and at rest, and cryptographic agility (the ability to switch algorithms cleanly).',
      'CISA, NSA, and NIST advise asking cloud providers for roadmaps charting testing and integration timelines, plus how customers will enable post-quantum cryptography through configuration changes or updates.',
      'OMB Memorandum M-26-15 advises agencies to settle shared cloud duties with providers and requires them to prioritize re-encrypting long-lived sensitive data using keys with post-quantum protection.',
      "The General Services Administration Buyer's Guide adds checking NIST standards compliance, independent cryptographic module validation, and whether the vendor stays crypto-agile rather than locked to one algorithm.",
    ],
  },
  {
    section: 'compliance',
    id: 'cnsa-2-0-timelines-apply-only-national',
    question:
      'Do CNSA 2.0 timelines apply only to National Security Systems, or to defense contractors and SaaS vendors too?',
    answer: [
      'CNSA 2.0 applies to National Security Systems (sensitive military, intelligence, or classified systems), which pulls in contractors and commercial vendors supplying or operating those systems.',
      "Federal law defines a National Security System to include any qualifying information system used or operated by an agency, a contractor, or another organization on an agency's behalf.",
      "NSA's CNSA 2.0 profile explains that the suite is the set of approved commercial algorithms vendors and users employ to meet cybersecurity requirements for those systems.",
      'Outside National Security Systems, OMB M-26-15 covers other agency systems, while Executive Order 14412 directs a proposed rule requiring covered contractors to meet NIST standards by end 2030.',
    ],
  },
  {
    section: 'compliance',
    id: 'happens-legally-reputationally-stolen-encrypted-customer-rec',
    question:
      'What happens legally and reputationally if stolen encrypted customer records are decrypted ten years later?',
    answer: [
      'Once stolen ciphertext, meaning scrambled encrypted data, is later decrypted, breach notification exemptions for encrypted records can stop applying under European data protection rules.',
      'European Data Protection Board guidance states that if an encryption algorithm later proves vulnerable, the risk to individuals changes and breach notification may become required.',
      'Supervisory authorities can sanction both missed notifications and inadequate security measures, and affected people can claim compensation under the General Data Protection Regulation for damage.',
      'The UK National Cyber Security Centre notes that security incidents can heavily damage reputation, while clear communication with customers helps rebuild trust and reduce long term harm.',
    ],
  },
  {
    section: 'compliance',
    id: 'under-nist-ir-8547-changes-2030-versus',
    question:
      'Under NIST IR 8547, what changes in 2030 versus 2035 for RSA-2048 and ECC protecting sensitive data?',
    answer: [
      'Under NIST IR 8547, quantum-vulnerable public-key algorithms including RSA and elliptic curve cryptography are deprecated after 2030 and disallowed under NIST standards after 2035.',
      'Deprecated means an algorithm may still be used with some security risk, and the data owner must examine that risk before deciding to continue using it.',
      'Disallowed means the algorithm is no longer permitted for the stated purpose, though NIST defines legacy use for processing already protected data like decrypting ciphertext or verifying signatures.',
      'NIST also states that systems protecting data with long-term confidentiality needs warrant the earliest transitions rather than waiting for the 2035 cutoff.',
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
  {
    section: 'hndl-implications',
    id: 'time-buckets-tiers-organizations-use-post-quantum',
    question: 'What time buckets or tiers do organizations use for post-quantum data priority?',
    answer: [
      'Government guidance combines how long data needs secrecy with its sensitivity and the impact of the systems involved to set migration priorities.',
      'The Canadian Centre for Cyber Security advises evaluating information sensitivity and lifespan together, while CISA, NSA, and NIST prioritize high impact systems and long secrecy needs.',
      'The European Union roadmap groups use cases into high, medium, and low quantum risk levels, targeting high-risk systems by 2030 and medium-risk systems by 2035.',
      'The UK National Cyber Security Centre similarly organizes post-quantum cryptography, encryption designed to resist quantum computers, into early priority upgrades by 2031 and full completion by 2035.',
    ],
  },
  {
    section: 'hndl-implications',
    id: 'aggressive-data-minimization-earlier-deletion-shrink-quantum',
    question:
      'Can aggressive data minimization and earlier deletion shrink quantum risk instead of upgrading everything?',
    answer: [
      'Collecting less data and deleting unneeded records earlier can shrink future exposure and reduce migration scope, though it cannot replace upgrading systems protecting lasting secrets.',
      'NIST privacy guidance explains that data minimization, collecting and keeping only the least data needed, and prompt disposal limit unauthorized disclosure if a breach occurs.',
      'The UK National Cyber Security Centre also lists retiring services or running them until end of life as valid options to avoid migrating unneeded systems.',
      "However, NIST guidance warns that transmitted encrypted data could already be collected for later decryption, and deleting local copies does not shorten a secret's required protection period.",
    ],
  },
  {
    section: 'hndl-implications',
    id: 'organizations-decide-whether-dataset-needs-5-15',
    question: 'How do organizations decide whether a dataset needs 5, 15, or 50 years of secrecy?',
    answer: [
      'Organizations estimate how long data needs secrecy by combining legal obligations, contractual timeframes, and how long disclosure would still help an attacker.',
      'NIST advises consulting legal counsel and privacy officers because laws, regulations, and other protection mandates are complex and change over time.',
      "NIST also explains that sensitivity varies across a record's life cycle, such as contract details that lose confidentiality impact once a contract ends.",
      "The UK National Cyber Security Centre recommends recording each dataset's expected lifetime and adversary value, while NIST calls the period when data needs protection its security life.",
    ],
  },
  {
    section: 'hndl-implications',
    id: 'leadership-outside-defense-banking-care-about-quantum',
    question: 'Why should leadership outside defense and banking care about quantum exposure now?',
    answer: [
      'Non-defense and non-banking companies face immediate quantum exposure because everyday encryption protects customer data, business transactions, and sensitive communications that need long-term secrecy.',
      'CISA, NSA, and NIST warn that attackers may harvest encrypted data today to decrypt it later if that data has a long secrecy lifetime.',
      'The UK National Cyber Security Centre notes that migration to quantum-resistant cryptography spans multiple leadership cycles and requires early budgeting alongside regulatory compliance.',
      'The UK agency adds that global migration cannot be avoided, and delaying it leaves organizations running risky legacy technology estates.',
    ],
  },
  {
    section: 'hndl-implications',
    id: 'organizations-prioritize-systems-post-quantum-hybrid-key',
    question: 'How should organizations prioritize systems for post-quantum hybrid key exchange?',
    answer: [
      'Organizations prioritize post-quantum hybrid key exchange, which pairs traditional and quantum-resistant algorithms, for systems with sensitive data, critical functions, and external exposure.',
      'CISA, NSA, and NIST recommend correlating datasets with outside access because those systems are more exposed and face higher risk.',
      'The UK National Cyber Security Centre expects an earlier migration focus for internet-facing services using common protocols, aligned with well-implemented post-quantum technology availability.',
      'CISA, NSA, and NIST add that roadmaps should track when commercial vendors will deliver updates while prioritizing critical systems and sensitive datasets.',
    ],
  },
  {
    section: 'hndl-implications',
    id: 'nist-ir-8547-mean-10-year-secrets',
    question: 'Does NIST IR 8547 mean 10-year secrets are already past the deadline?',
    answer: [
      'No, ten-year secrets are not past a NIST standards deadline today, because NIST plans to deprecate quantum-vulnerable algorithms after 2030 and disallow them after 2035.',
      'NIST IR 8547 explains that its algorithm standards may generally allow those classical techniques until 2035, while application guidelines can require earlier transitions.',
      'However, a harvest now, decrypt later attack lets adversaries collect encrypted data today and decrypt it once quantum computers mature.',
      'Because ten-year secrets protected in late 2026 still need confidentiality in 2036, NIST stresses acting immediately for data with long-term sensitivity.',
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
  {
    section: 'hndl-implications',
    id: 'deleting-customer-records-after-seven-years-prevent',
    question: 'Does deleting customer records after seven years prevent future quantum decryption?',
    answer: [
      "No, deleting customer records after seven years only removes the organization's own copies and does not destroy copies an adversary captured earlier.",
      'In a harvest now, decrypt later attack, adversaries collect and store encrypted data today so they can decrypt it once powerful quantum computers exist.',
      'Once an attacker holds a copy of intercepted encrypted traffic or stolen files, later deletion at the company cannot erase that stored copy.',
      'NIST defines the security life of data as the period its confidentiality needs protection, rather than how long a company keeps its own copy.',
    ],
  },
  {
    section: 'hndl-implications',
    id: 'rotating-tls-certificates-every-90-days-not',
    question:
      'Why does rotating TLS certificates every 90 days not fix harvest now, decrypt later exposure?',
    answer: [
      'Rotating Transport Layer Security (TLS) web certificates every 90 days does not stop harvest now, decrypt later attacks because certificates verify identity rather than encrypt traffic.',
      'In TLS, a separate handshake key exchange uses classical math like Diffie-Hellman to create the shared keys that protect application traffic.',
      'In a harvest now, decrypt later attack, an adversary records encrypted traffic today to decrypt it once a cryptographically relevant quantum computer (CRQC) exists.',
      "Because Shor's quantum algorithm solves the discrete logarithm and factoring problems behind classical key exchange, rotating certificates cannot protect already recorded sessions.",
    ],
  },
  {
    section: 'hndl-implications',
    id: 'happens-datasets-sensitivity-extends-from-3-years',
    question:
      "What happens if a dataset's sensitivity extends from 3 years to 15 years after a merger or lawsuit?",
    answer: [
      "If a dataset's required secrecy jumps from 3 years to 15 years, copies already sent with quantum-vulnerable encryption remain exposed to future quantum decryption if collected.",
      'NIST SP 800-57 warns that when data stays sensitive longer than expected, earlier cryptographic protection can fall short and leave confidentiality at risk of compromise.',
      'To avoid underestimating sensitivity lifetimes, NIST SP 800-57 recommends using the strongest appropriate algorithm and key size from the start because temporary decisions often prove inadequate.',
      'NIST SP 800-60 adds that external changes in mission or governance can require reevaluating security classifications, and SP 800-57 notes stored data may need new key protection.',
    ],
  },
  {
    section: 'stored-data-key-recovery',
    id: 'organizations-15-year-old-s-mime-emails',
    question:
      'What should organizations do with 15-year-old S/MIME emails and PGP archives encrypted with RSA-2048?',
    answer: [
      'NIST notes that email encryption faces harvest-now, decrypt-later risk, so legacy 15-year-old S/MIME (Secure/Multipurpose Internet Mail Extensions) and PGP archives need a confidentiality review first.',
      'For retained archives that still require secrecy, NIST recommends re-protecting the data with an approved algorithm and key size covering its remaining security life.',
      'To support quantum-resistant email protection, RFC 9629 defines key encapsulation mechanisms (KEMs), which establish shared encryption keys, for Cryptographic Message Syntax, the format behind S/MIME.',
      'Once retained archives are re-protected or retired, NIST states that all copies of unneeded keying material, including old RSA-2048 private keys in backups or archives, need destruction.',
    ],
  },
  {
    section: 'stored-data-key-recovery',
    id: 'upgrading-vpn-post-quantum-cipher-suite-today',
    question:
      'Does upgrading a VPN to a post-quantum cipher suite today protect traffic recorded two years ago?',
    answer: [
      'No, upgrading a virtual private network (VPN) to a post-quantum cipher suite today protects only new sessions and cannot retroactively protect traffic recorded two years ago.',
      'NIST explains that encrypted information exposed in transit may already be compromised because of the weak transmission algorithm or key, even if later re-encrypted.',
      'For VPNs using Internet Key Exchange version 2 (IKEv2), RFC 9370 states that post-quantum key exchange prevents attackers from recording newly exchanged messages for later quantum decryption.',
    ],
  },
]
