// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'challenge',
    id: 'crypto-agility-architect-role-differ-from-regular',
    question:
      'What is a crypto-agility architect, and how does the role differ from a regular security architect?',
    answer: [
      'A crypto-agility architect focuses specifically on designing systems so encryption algorithms can be replaced safely, whereas a regular security architect covers enterprise-wide security requirements.',
      'Under the NIST NICE Framework, a general cybersecurity architect addresses security across all enterprise reference models, segment architectures, and business systems.',
      'NIST explains that crypto agility architecture specifically captures cryptographic standards, policies, algorithms, protocols, key management practices, and mechanisms to replace algorithms across software and hardware.',
      'Microsoft adds that the cryptographic agility architecture role builds enterprise cryptography and trust-chain dependency maps and defines hybrid patterns allowing individual algorithms to be replaced.',
    ],
  },
  {
    section: 'challenge',
    id: 'cryptographic-center-excellence-supposed-enterprise',
    question: 'What is a Cryptographic Center of Excellence supposed to do in an enterprise?',
    answer: [
      'A Cryptographic Center of Excellence is a centralized cross-functional team that sets enterprise encryption standards, reviews cryptographic architectures, and guides post-quantum migration.',
      'Amazon Web Services states that the team spans security, engineering, compliance, and procurement, with a migration lead reporting directly to executives.',
      'Amazon Web Services adds that this team holds authority over cryptographic policy, approved libraries, migration timelines, reference implementations, testing frameworks, and rollout playbooks.',
      'IBM states that a Cryptographic Center of Excellence also promotes training on new standards, reviews proposed architectures, and develops policies for agile cryptography management.',
    ],
  },
  {
    section: 'challenge',
    id: 'post-quantum-migration-just-one-time-library',
    question:
      'Is post-quantum migration just a one-time library upgrade a senior developer can finish in a weekend?',
    answer: [
      'No, post-quantum migration is a multi-year modernization program across software, hardware, certificates, and vendors rather than a one-time library update.',
      'Microsoft states that cryptography spans software, certificates, firmware, devices, and partners, and may require upgraded hardware security modules (dedicated key-protection devices) and parallel certificate authorities.',
      'The UK National Cyber Security Centre states that migrating to post-quantum cryptography is a multi-year activity expected to take more than a decade in some sectors.',
      'Amazon Web Services adds that organizations need ongoing crypto agility, the operational ability to rotate protocols and algorithms as standards evolve, rather than a one-time fix.',
    ],
  },
  {
    section: 'challenge',
    id: 'post-quantum-migration-engineer-day-day-mostly',
    question:
      'What does a post-quantum migration engineer do day to day, and is it mostly math or IT work?',
    answer: [
      'Day-to-day post-quantum migration engineering is mostly applied IT, infrastructure, and security operations rather than developing cryptography math.',
      'Amazon Web Services states that the most difficult part has little to do with changing algorithms, and it stresses patching discipline, reliable build pipelines, and automated lifecycle management.',
      'CISA, NSA, and NIST describe running cryptographic discovery tools across network protocols, servers, applications, libraries, and software build pipelines to locate vulnerable cryptography.',
      'FS-ISAC adds that teams apply vendor updates, verify that post-quantum settings are enabled, test system compatibility, and then disable legacy algorithms and fallbacks.',
    ],
  },
  {
    section: 'challenge',
    id: 'procurement-legal-staff-belong-pqc-working-group',
    question: 'Why do procurement and legal staff belong in a PQC working group?',
    answer: [
      'Procurement and legal staff belong in the working group because migrating to post-quantum cryptography, meaning quantum-resistant encryption, depends heavily on vendor products, contracts, and compliance obligations.',
      'CISA, NSA, and NIST state that IT and operational technology procurement experts should lead vendor engagements and plan changes to existing and future contracts.',
      'CISA adds that reliance on third-party managed services, cloud tools, and long-lifecycle devices means an effective transition depends on vendor readiness.',
      'ETSI notes that migration risk assessments also evaluate whether existing compliance procedures and legal safeguards remain valid when encryption changes.',
    ],
  },
  {
    section: 'challenge',
    id: 'goes-wrong-only-pki-team-owns-pqc',
    question:
      'What goes wrong when only the PKI team owns PQC migration without application architects?',
    answer: [
      'Leaving post-quantum cryptography, or quantum-resistant encryption, solely to the public key infrastructure (PKI) team risks hidden dependencies, incompatible code, and service outages.',
      'CISA, NSA, and NIST warn that organizations often lack visibility into the breadth of application and functional dependencies on public-key cryptography across deployed software.',
      'NIST IR 8547 states that applications must be modified for larger key sizes, performance shifts, and updated libraries, requiring developers to refactor code and run extensive tests.',
      'ETSI adds that migration planning should coordinate upgrading the PKI with upgrading dependent applications in the right order to minimize cost and downtime.',
    ],
  },
  {
    section: 'challenge',
    id: '300-person-company-four-security-staff-resource',
    question:
      'How can a 300-person company with four security staff resource a PQC migration without hiring a new team?',
    answer: [
      'Smaller firms can adopt post-quantum cryptography, meaning quantum-resistant encryption, without hiring a new team by using vendor updates, managed providers, and targeted outside help.',
      'The UK National Cyber Security Centre states that small and medium enterprises using standard browsers, operating systems, and mobile devices should receive most updates seamlessly from vendors.',
      'That agency advises confirming managed service providers assess their services and focusing internal effort on updating or replacing custom or specialized software.',
      'Where scarce expertise is needed, the U.S. General Services Administration notes organizations can use contractor support to bridge gaps while training existing IT staff.',
    ],
  },
  {
    section: 'challenge',
    id: 'actually-sits-corporate-quantum-readiness-task-force',
    question: 'Who actually sits on a corporate quantum readiness task force?',
    answer: [
      'A quantum readiness task force brings together executive leaders, procurement experts, risk managers, and operational stakeholders rather than only cryptography specialists.',
      'CISA, NSA, and NIST advise forming a project management team that pairs IT and operational technology procurement experts with cybersecurity and privacy risk managers.',
      "For U.S. federal agencies, Office of Management and Budget guidance extends responsibility beyond the CIO and CISO to each member of the agency's leadership teams.",
      'ETSI adds that the migration manager needs access across the entire organization so every stakeholder understands their role, alongside compliance and legal risk reviews.',
    ],
  },
  {
    section: 'challenge',
    id: 'organizations-upskill-existing-pki-engineers-hire-phd',
    question:
      'Should organizations upskill existing PKI engineers or hire PhD cryptographers from academia?',
    answer: [
      'Government guidance favors training existing IT and security engineers rather than hiring specialist cryptographers to build custom post-quantum cryptography, meaning quantum-resistant encryption, in-house.',
      'The UK National Cyber Security Centre states that only a very small number of companies hire cryptography specialists to produce their own post-quantum implementations.',
      'Instead, most organizations will adopt certified implementations and trusted libraries, which NIST IR 8547 notes lets developers use quantum-resistant functions without implementing complex algorithms themselves.',
      'The U.S. General Services Administration notes that agencies may need contractor support to bridge the gap in expertise while they train their own IT workforce.',
    ],
  },
  {
    section: 'challenge',
    id: 'cant-existing-security-team-handle-pqc-migration',
    question:
      "Why can't an existing security team handle PQC migration on the side like routine patching?",
    answer: [
      'Migrating to post-quantum cryptography, meaning quantum-resistant encryption, cannot be handled like routine patching because it requires multi-year vendor upgrades, hardware redesign, and cross-system testing.',
      'NIST IR 8547 notes that full integration has historically taken 10 to 20 years because vendors first build algorithms into products before organizations procure and integrate them.',
      'NIST adds that hardware security modules must be upgraded or redesigned for larger keys, while developers need to refactor application code and run extensive tests.',
      'The UK National Cyber Security Centre adds that this global-scale IT and operational technology change spans multiple leadership cycles and requires extensive interoperability testing across dependent services.',
    ],
  },
  {
    section: 'sizing',
    id: 'organizations-skip-building-pqc-team-let-aws',
    question:
      'Can organizations skip building a PQC team and let AWS, Microsoft, and Cloudflare handle it?',
    answer: [
      'No, organizations still need internal coordination because cloud and network providers divide post-quantum cryptography, meaning quantum-resistant encryption, under a shared responsibility model.',
      'AWS states that customers plan and implement their own post-quantum upgrades and that updating resource configurations to post-quantum Transport Layer Security (TLS) policies sits on the customer side.',
      'Microsoft states that across all cloud deployment types, customers remain responsible for protecting their own data, identities, on-premises resources, and the cloud components they control.',
      'Cloudflare states that post-quantum origin connections depend on origin servers supporting PQC, while application-level JSON Web Token (JWT) signatures remain separate from TLS protection.',
    ],
  },
  {
    section: 'sizing',
    id: 'questions-team-ask-pqc-consulting-firm-before',
    question:
      'What questions should a team ask a PQC consulting firm before signing a migration readiness contract?',
    answer: [
      "Government buyer guides advise checking a consulting firm's sector experience, technical capability, named lead specialist, deliverables, proprietary tool outputs, and internal staff training.",
      'The UK National Cyber Security Centre advises buyers to verify sector experience and specialist technology knowledge, including operational technology and industrial control systems.',
      'Its consultancy standard requires a named lead consultant with NIST post-quantum algorithm expertise, agreed deliverables and acceptance criteria, and clear executive outputs from any proprietary tools.',
      'The U.S. General Services Administration also advises pairing contractor expertise with training internal IT staff and evaluating comprehensive training materials and documentation.',
    ],
  },
  {
    section: 'training',
    id: 'application-developers-need-pqc-training-crypto-libraries',
    question:
      'Why do application developers need PQC training if crypto libraries handle the algorithms?',
    answer: [
      'Upgrading cryptographic libraries is not transparent because application code still needs changes to handle larger post-quantum keys, changed performance, and updated protocols.',
      'NIST IR 8547 states that applications must be modified to adjust to changes in key sizes and performance, requiring developers to refactor code and conduct extensive testing.',
      'NIST CSWP 39 explains that software designs should avoid algorithm-specific assumptions so that buffers, memory, and storage can handle diverse cryptographic data.',
      'NIST CSWP 39 therefore includes cryptographic agility, the ability to replace algorithms cleanly, in organizational awareness and training curricula so developers have the right skills.',
    ],
  },
  {
    section: 'training',
    id: 'organizations-start-training-developers-high-risk-pqc',
    question:
      'When should organizations start training developers if a high-risk PQC migration deadline is 2030?',
    answer: [
      'Start now, because high-risk systems should move as soon as possible and no later than 2030, and the engineering work takes several years.',
      'The European Union post-quantum roadmap recommends initiating national transition strategies by the end of 2026 and completing high-risk transitions no later than the end of 2030.',
      'NIST CSWP 39 states that cryptographic agility, the ability to swap algorithms cleanly, should be part of organizational awareness and training curricula so developers have appropriate skills.',
      'Microsoft adds that transitioning to quantum-safe cryptography is a multi-year engineering effort benefiting from early planning and action, and delaying increases both cost and risk.',
    ],
  },
]
