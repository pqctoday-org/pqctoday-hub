// SPDX-License-Identifier: AGPL-3.0-only

export type SourcingStrategy = 'build' | 'open-source' | 'commercial'

export interface StrategyProCon {
  text: string
  impact: 'high' | 'medium' | 'low'
}

export interface SourcingStrategyData {
  id: SourcingStrategy
  name: string
  tagline: string
  description: string
  pros: StrategyProCon[]
  cons: StrategyProCon[]
  bestFor: string[]
  avoidWhen: string[]
  pqcImplications: string
  estimatedTCO: {
    year1: string
    year3: string
    year5: string
    breakdown: string
  }
}

export interface WizardQuestion {
  id: string
  question: string
  description: string
  options: {
    label: string
    weights: Record<SourcingStrategy, number> // -2 to +2 influence per strategy
  }[]
}

export interface CaseStudy {
  id: string
  company: string
  industry: string
  strategy: SourcingStrategy
  title: string
  situation: string
  decision: string
  outcome: string
  libraryUsed: string
  lessonsLearned: string[]
}

export const SOURCING_STRATEGIES: SourcingStrategyData[] = [
  {
    id: 'build',
    name: 'Build Your Own',
    tagline: 'Full control, full responsibility',
    description:
      'Develop a proprietary cryptographic library in-house. This gives maximum control over algorithm selection, optimization, and integration but carries enormous engineering and certification costs.',
    pros: [
      { text: 'Full control over algorithm selection and implementation details', impact: 'high' },
      { text: 'Custom optimizations for your specific hardware/use case', impact: 'medium' },
      { text: 'No external supply chain dependency', impact: 'high' },
      { text: 'IP ownership — can license/sell the library', impact: 'low' },
      { text: 'Exact feature set — no bloat from unused algorithms', impact: 'low' },
    ],
    cons: [
      {
        text: 'Extreme engineering cost — requires cryptography PhD-level expertise',
        impact: 'high',
      },
      { text: 'Side-channel resistance is extremely hard to get right', impact: 'high' },
      {
        text: 'FIPS 140-3 validation needs an accredited lab, NIST cost-recovery fees and a CMVP review queue with no published completion time',
        impact: 'high',
      },
      { text: 'Ongoing maintenance burden — security patches, algorithm updates', impact: 'high' },
      { text: 'Small team = small audit surface — fewer eyes finding bugs', impact: 'medium' },
      { text: 'Liability risk — if your implementation has a flaw, you own it', impact: 'high' },
    ],
    bestFor: [
      'Companies with dedicated cryptography teams (Google, Amazon, Signal)',
      'Highly specialized hardware platforms not served by existing libraries',
      'National security agencies with classified requirements',
      'Organizations needing algorithms not available in any library',
    ],
    avoidWhen: [
      'Your team lacks deep cryptographic engineering expertise',
      'You need FIPS certification quickly',
      'Budget is constrained (< $2M for crypto engineering)',
      'You are a small/medium enterprise',
    ],
    pqcImplications:
      'Building PQC from scratch is especially risky — NIST standards are recent, implementation subtleties are still being discovered, and side-channel attacks against lattice-based schemes are an active research area. Correct, side-channel-resistant implementations take specialist effort; use a maintained library.',
    estimatedTCO: {
      year1: '$500K-2M (team, tooling, initial implementation)',
      year3: '$1.5M-5M (certification, ongoing patches, algorithm updates)',
      year5: '$3M-10M (PQC migration, re-certification, team retention)',
      breakdown: 'Engineering: 60%, Certification: 20%, Maintenance: 15%, Audit: 5%',
    },
  },
  {
    id: 'open-source',
    name: 'Open Source',
    tagline: 'Community-audited, transparent, free',
    description:
      'Use established open-source cryptographic libraries (OpenSSL, Bouncy Castle, liboqs, etc.). Benefit from community review and widespread testing, but accept the responsibility for integration, patching, and compliance.',
    pros: [
      { text: 'Free to use — no licensing costs', impact: 'high' },
      { text: 'Community-audited — thousands of developers review the code', impact: 'high' },
      { text: 'Transparent — full source code access for security review', impact: 'high' },
      {
        text: 'Large ecosystem — bindings, documentation, Stack Overflow answers',
        impact: 'medium',
      },
      { text: 'Rapid PQC adoption — OSS projects track NIST standards quickly', impact: 'high' },
      { text: 'No vendor lock-in — can switch between libraries', impact: 'medium' },
    ],
    cons: [
      { text: 'No SLA — security patches depend on community response time', impact: 'medium' },
      {
        text: 'Vulnerability disclosure timing — may be public before you patch',
        impact: 'medium',
      },
      { text: 'Integration burden — you own the build, test, and deployment', impact: 'medium' },
      {
        text: 'Supply chain risk — transitive dependencies may introduce vulnerabilities',
        impact: 'medium',
      },
      { text: 'FIPS validation may not be available or may lag behind', impact: 'medium' },
      { text: 'License compliance (GPL, LGPL) may conflict with your product', impact: 'low' },
    ],
    bestFor: [
      'Most software companies and enterprises',
      'Startups needing rapid PQC prototyping',
      'Organizations with in-house integration expertise',
      'Non-regulated industries or those with flexible compliance timelines',
      'Research and academic institutions',
    ],
    avoidWhen: [
      'You need guaranteed SLA for security response',
      'Regulatory requirements mandate vendor support contracts',
      'Your team cannot maintain and patch open-source dependencies',
    ],
    pqcImplications:
      'Open source leads PQC adoption. OpenSSL 3.5+ (native), Bouncy Castle, liboqs, and the Go, Java, .NET and Python standard crypto libraries provide the fastest path to PQC. However, a certificate covers only the module version it names. Among active CMVP certificates for libraries named in this module, OpenSSL FIPS Provider 3.5.9 (#5586) lists ML-KEM, ML-DSA and SLH-DSA; AWS-LC 4 (#5595/#5596) lists ML-KEM and ML-DSA; AWS-LC 3 (#5298/#5314) and the Go Cryptographic Module (#5247, validated 27 Apr 2026) list ML-KEM. Bouncy Castle #4943 approves LMS signature verification only; wolfCrypt #4718 lists no PQC algorithm.',
    estimatedTCO: {
      year1: '$50K-200K (integration engineering, testing)',
      year3: '$150K-500K (maintenance, patching, compliance verification)',
      year5: '$300K-1M (PQC migration, version upgrades, audit)',
      breakdown: 'Integration: 40%, Maintenance: 30%, Testing: 20%, Audit: 10%',
    },
  },
  {
    id: 'commercial',
    name: 'Commercial',
    tagline: 'Vendor support and validated modules, on contract terms',
    description:
      'Purchase a commercial cryptographic library or HSM SDK with vendor support (Thales, Entrust, Utimaco, wolfSSL commercial, etc.). Support terms, warranties and any liability limits are set by your contract. A validated module can reduce your certification work, but it does not make your deployment compliant.',
    pros: [
      {
        text: 'Vendor support — response times for security issues are whatever your contract commits to, so read the SLA',
        impact: 'high',
      },
      {
        text: 'Validated module may be available and can reduce your certification effort; the CMVP certificate covers the named module, its approved algorithms and its listed configuration, not your application or integration (FIPS 140-2 certificates moved to the Historical list after 21 September 2026)',
        impact: 'high',
      },
      {
        text: 'Compliance documentation (certificate, Security Policy) is evidence for the module; evidence for your own deployment is still yours to produce',
        impact: 'high',
      },
      { text: 'Professional services for integration and migration', impact: 'medium' },
      {
        text: 'Warranties and indemnities depend on the licence agreement; licensing does not transfer your integration, configuration or compliance responsibility',
        impact: 'medium',
      },
      {
        text: 'HSM integration — hardware key custody, with extractability set by key attributes and module policy',
        impact: 'medium',
      },
    ],
    cons: [
      {
        text: 'Licensing cost is contract-specific; the cost ranges shown for this option are illustrative planning assumptions, not quotes',
        impact: 'high',
      },
      { text: 'Vendor lock-in — switching costs are high', impact: 'high' },
      { text: 'Opaque code — cannot inspect implementation details', impact: 'medium' },
      {
        text: 'PQC availability follows each vendor\u2019s release and validation schedule, which can lag open source — check the vendor\u2019s dated roadmap',
        impact: 'high',
      },
      { text: 'Feature set dictated by vendor roadmap, not your needs', impact: 'medium' },
      { text: 'Business continuity risk — vendor acquisition/shutdown', impact: 'low' },
    ],
    bestFor: [
      'Financial services where your regulator, customer contract or internal policy requires a validated module',
      'Healthcare organisations whose contracts or risk assessment call for a validated module (check what applies to you)',
      'US federal agencies and their contractors, where FIPS 140 validation applies when cryptography protects sensitive information, and programmes that require Common Criteria; the security level is chosen from the system\u2019s requirements',
      'Organizations without crypto engineering expertise',
      'Companies needing HSM hardware key protection',
    ],
    avoidWhen: [
      'Budget is constrained',
      'You need cutting-edge PQC algorithms immediately',
      'Vendor lock-in is unacceptable',
      'You have strong in-house crypto expertise',
    ],
    pqcImplications:
      'Commercial PQC availability follows each vendor\u2019s release, QA and validation schedule. Thales Luna HSMs support ML-KEM/ML-DSA via firmware updates. wolfSSL commercial provides PQC and a FIPS 140-3 module, but that certificate (#4718) lists no PQC algorithm (checked 24 Sep 2026). Commercial PQC can lag open source; plan on the vendor\u2019s dated roadmap, not a generic interval.',
    estimatedTCO: {
      year1: '$100K-500K (licensing, integration, training)',
      year3: '$300K-1.5M (annual licensing, support renewals)',
      year5: '$500K-2.5M (ongoing licensing, PQC upgrade fees, re-certification)',
      breakdown: 'Licensing: 50%, Integration: 20%, Support: 20%, Training: 10%',
    },
  },
]

export const WIZARD_QUESTIONS: WizardQuestion[] = [
  {
    id: 'regulation',
    question: 'What are your regulatory requirements?',
    description: 'FIPS 140-3, Common Criteria, or other certifications needed',
    options: [
      {
        label: 'A FIPS 140-3 validated module is required (FIPS 140-2 only for existing systems)',
        weights: { build: -1, 'open-source': -1, commercial: 2 },
      },
      {
        label: 'FIPS preferred but not mandatory',
        weights: { build: 0, 'open-source': 1, commercial: 1 },
      },
      {
        label: 'No certification requirements',
        weights: { build: 1, 'open-source': 2, commercial: -1 },
      },
    ],
  },
  {
    id: 'expertise',
    question: "What is your team's cryptographic expertise?",
    description: 'Depth of in-house crypto engineering knowledge',
    options: [
      {
        label: 'Dedicated crypto engineering team',
        weights: { build: 2, 'open-source': 1, commercial: 0 },
      },
      {
        label: 'Some crypto knowledge across team',
        weights: { build: -1, 'open-source': 2, commercial: 1 },
      },
      {
        label: 'No specialized crypto expertise',
        weights: { build: -2, 'open-source': 0, commercial: 2 },
      },
    ],
  },
  {
    id: 'budget',
    question: 'What is your crypto infrastructure budget?',
    description: 'Annual budget for cryptographic library/services',
    options: [
      { label: '> $1M / year', weights: { build: 2, 'open-source': 1, commercial: 2 } },
      { label: '$100K - $1M / year', weights: { build: -1, 'open-source': 2, commercial: 1 } },
      { label: '< $100K / year', weights: { build: -2, 'open-source': 2, commercial: -1 } },
    ],
  },
  {
    id: 'maintenance',
    question: 'What is your long-term maintenance capacity?',
    description: 'Ability to patch, update, and maintain crypto code over 5-10 years',
    options: [
      {
        label: 'Dedicated maintenance team',
        weights: { build: 2, 'open-source': 1, commercial: 0 },
      },
      {
        label: 'Shared responsibility across teams',
        weights: { build: -1, 'open-source': 1, commercial: 1 },
      },
      {
        label: 'Minimal maintenance capacity',
        weights: { build: -2, 'open-source': -1, commercial: 2 },
      },
    ],
  },
  {
    id: 'pqc-urgency',
    question: 'How urgent is your PQC migration timeline?',
    description: 'When do you need production PQC support?',
    options: [
      { label: 'Immediate (< 6 months)', weights: { build: -2, 'open-source': 2, commercial: 0 } },
      { label: 'Near-term (6-18 months)', weights: { build: -1, 'open-source': 1, commercial: 1 } },
      { label: 'Long-term (18+ months)', weights: { build: 1, 'open-source': 1, commercial: 1 } },
    ],
  },
  {
    id: 'liability',
    question: 'What is your liability and compliance exposure?',
    description:
      'Legal/financial risk if the crypto implementation has a flaw; contract terms, not the sourcing model alone, decide who bears it',
    options: [
      {
        label: 'High (financial services, healthcare, government)',
        weights: { build: -1, 'open-source': 0, commercial: 2 },
      },
      {
        label: 'Medium (enterprise B2B, SaaS)',
        weights: { build: 0, 'open-source': 1, commercial: 1 },
      },
      {
        label: 'Low (internal tools, non-sensitive data)',
        weights: { build: 1, 'open-source': 2, commercial: -1 },
      },
    ],
  },
  {
    id: 'vendor-lock-in',
    question: 'How important is avoiding vendor lock-in?',
    description: 'Flexibility to switch crypto providers in the future',
    options: [
      {
        label: 'Critical — must be portable',
        weights: { build: 1, 'open-source': 2, commercial: -2 },
      },
      {
        label: 'Important but not critical',
        weights: { build: 0, 'open-source': 1, commercial: 0 },
      },
      { label: 'Not a concern', weights: { build: 0, 'open-source': 0, commercial: 1 } },
    ],
  },
  {
    id: 'source-audit',
    question: 'Do you need to audit the source code?',
    description: 'Requirement to inspect and review implementation details',
    options: [
      {
        label: 'Yes — must have full source access',
        weights: { build: 2, 'open-source': 2, commercial: -2 },
      },
      {
        label: 'Preferred but not mandatory',
        weights: { build: 1, 'open-source': 1, commercial: 0 },
      },
      {
        label: 'No — vendor certification is sufficient',
        weights: { build: 0, 'open-source': 0, commercial: 2 },
      },
    ],
  },
]

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'google-boringssl',
    company: 'Google',
    industry: 'Technology',
    strategy: 'build',
    title: 'Google forked OpenSSL to create BoringSSL',
    situation:
      'Google needed a crypto library optimized for their specific use cases (Chrome, Android, Google Cloud) with faster release cycles than OpenSSL and no backward compatibility constraints.',
    decision:
      'Forked OpenSSL in 2014, stripped unused code, added their own optimizations, and deployed a Kyber hybrid for TLS in Chrome, then ML-KEM from Chrome 131.',
    outcome:
      'BoringSSL powers billions of daily TLS connections. BoringCrypto holds FIPS 140-3 certificate #5244 (no PQC algorithm approved). However, it requires a dedicated crypto engineering team.',
    libraryUsed: 'BoringSSL (fork of OpenSSL)',
    lessonsLearned: [
      'Only viable with a dedicated crypto engineering team',
      'Forking is more practical than building from zero',
      "The module reads Google's early PQC deployment (a draft Kyber hybrid, then ML-KEM from Chrome 131) as a first-mover advantage",
      'Ongoing maintenance cost is substantial but manageable at Google scale',
    ],
  },
  {
    id: 'amazon-awslc',
    company: 'Amazon Web Services',
    industry: 'Cloud / Technology',
    strategy: 'build',
    title: 'AWS forked BoringSSL to create AWS-LC with FIPS',
    situation:
      'AWS describes AWS-LC as its "open-source FIPS-140-3-validated cryptographic library used throughout AWS", and it also ships PQC (ML-KEM).',
    decision:
      'Forked BoringSSL, added FIPS 140-3 validation process, integrated ML-KEM into the FIPS boundary, and created Rust bindings (aws-lc-rs) for memory safety.',
    outcome:
      'AWS-LC 3 certificates #5298 and #5314 (June 2026) approve ML-KEM; AWS-LC 4 certificates #5595 and #5596 (November 2026) add ML-DSA. Powers S2N-TLS across all AWS services. aws-lc-rs enables Rust developers to use FIPS-validated crypto. Cost: a dedicated team.',
    libraryUsed: 'AWS-LC (fork of BoringSSL)',
    lessonsLearned: [
      'FIPS validation with PQC is possible but requires dedicated effort',
      'Rust bindings (aws-lc-rs) provide memory safety over C code',
      'Fork strategy reduces risk vs building from scratch',
      'Validation finishes when CMVP issues the certificate, not on the team\u2019s schedule',
    ],
  },
  {
    id: 'signal-libsignal',
    company: 'Signal Foundation',
    industry: 'Communications / Privacy',
    strategy: 'build',
    title: 'Signal built custom crypto in Rust for messaging',
    situation:
      'Signal Protocol requires unique cryptographic constructions (PQXDH and the Triple Ratchet, which add post-quantum key encapsulation) not available in any standard library. Privacy requirements demand full control over implementation.',
    decision:
      'Built libsignal-protocol-rust from scratch using Rust for memory safety. Uses standard primitives (Curve25519, AES-GCM) from established crates but implements protocol logic in-house.',
    outcome:
      'Secure messaging for hundreds of millions of users. Rust ownership model prevents the memory bugs that plague C crypto code. Open-sourced the protocol library.',
    libraryUsed: 'libsignal-protocol-rust (custom) + RustCrypto primitives',
    lessonsLearned: [
      'Building is justified when your protocol is truly unique',
      'Use standard primitives from established libraries — only build protocol logic',
      'Rust significantly reduces implementation bug risk',
      'Open-sourcing enables community audit even for proprietary protocols',
    ],
  },
  {
    id: 'enterprise-openssl',
    company: 'Typical Enterprise (Finance)',
    industry: 'Financial Services',
    strategy: 'open-source',
    title: 'Enterprise bank uses OpenSSL + Bouncy Castle',
    situation:
      'Mid-size bank needs TLS for web services (OpenSSL/Nginx), Java backend crypto (Bouncy Castle), and is beginning PQC readiness assessment under regulatory pressure.',
    decision:
      'Use OpenSSL for TLS termination, Bouncy Castle for Java application crypto, and plan the move to OpenSSL 3.5+ (native ML-KEM/ML-DSA) for PQC. Supplement with Thales HSM for key protection (commercial component).',
    outcome:
      'Cost-effective crypto stack covering all needs. PQC prototyping via Bouncy Castle ML-KEM/ML-DSA. Hybrid approach: open source for algorithms + commercial HSM for key protection.',
    libraryUsed: 'OpenSSL + Bouncy Castle + Thales Luna HSM',
    lessonsLearned: [
      'Hybrid open-source + commercial is the most common enterprise pattern',
      'Open source for algorithms, commercial for key protection (HSM)',
      'Bouncy Castle provides fastest path to PQC for Java shops',
      'Start PQC prototyping with open source before committing to commercial upgrades',
    ],
  },
  {
    id: 'startup-bc',
    company: 'Typical Startup (SaaS)',
    industry: 'Technology / SaaS',
    strategy: 'open-source',
    title: 'SaaS startup uses Bouncy Castle for PQC-ready signing',
    situation:
      'Document signing SaaS needs to add PQC signature support to differentiate from competitors. Small team (3 developers), limited budget, needs fast time-to-market.',
    decision:
      "Use Bouncy Castle's ML-DSA implementation via JCA provider. Entire PQC integration done in 2 sprints. No FIPS requirement (not in regulated industry).",
    outcome:
      'PQC-ready document signing launched in 4 weeks. Zero licensing cost. JCA provider model kept the signing call sites unchanged; the work went into larger signature storage, new algorithm identifiers in document metadata, and verifier compatibility.',
    libraryUsed: 'Bouncy Castle (Java, JCA provider)',
    lessonsLearned: [
      'JCA provider model is ideal for algorithm agility',
      'Open source PQC is production-ready for non-regulated use cases',
      'Small teams benefit most from open source — no vendor negotiations',
      'Bouncy Castle lightweight API is more flexible than JCA for advanced use cases',
    ],
  },
]

export const INDUSTRY_FILTER_OPTIONS = [
  { id: 'All', label: 'All Industries' },
  { id: 'finance', label: 'Financial Services' },
  { id: 'healthcare', label: 'Healthcare' },
  { id: 'government', label: 'Government' },
  { id: 'technology', label: 'Technology' },
]

export const COMPANY_SIZE_FILTER_OPTIONS = [
  { id: 'All', label: 'All Sizes' },
  { id: 'startup', label: 'Startup (< 50)' },
  { id: 'midsize', label: 'Mid-size (50-500)' },
  { id: 'enterprise', label: 'Enterprise (500+)' },
]
