import {
  Users,
  Globe,
  Lightbulb,
  HelpCircle,
  Cpu,
  BookOpen,
  Trophy,
  FileText,
  CalendarDays,
  ShieldAlert,
  Package,
  Stamp,
} from 'lucide-react'

/**
 * Mission tags shown on the vision panel. Five entries embed live counts
 * (learning modules, business tools, assessment steps, migration catalog
 * products, patents) that previously drifted from the real data — the caller
 * supplies the current computed values (same loaders Landing already uses) so
 * this list can never silently go stale.
 */
export function buildMissionTags(counts: {
  moduleCount: number
  toolCount: number
  stepCount: number
  quickStepCount: number
  catalogCount: number
  patentCount: number
}): string[] {
  return [
    `${counts.moduleCount} learning modules`,
    `${counts.toolCount} business planning tools`,
    `${counts.stepCount}-step risk assessment (${counts.quickStepCount}-step fast track)`,
    `${counts.catalogCount.toLocaleString()} migration catalog products`,
    `${counts.patentCount.toLocaleString()} PQC patents`,
    'PKCS#11 v3.2, KMIP & TPM 2.0 simulators',
    'OpenSSL Studio & ACVP vectors',
    'FIPS 203 / 204 / 205',
    'PQC World, AI & Quantum trackers',
    "Assistant that answers from the Hub's own records",
    'No accounts, anonymous usage analytics',
  ]
}

export const PRINCIPLES = [
  {
    label: 'Worldwide',
    text: 'Not US-centric. NIST, ETSI, GSMA, ANSSI, ASD — all regulatory frameworks treated equally.',
  },
  {
    label: 'Transparent',
    text: 'Open source. GitHub-governed. Every correction, contribution, and decision is publicly auditable.',
  },
  {
    label: 'Neutral',
    text: 'No vendor relationships. No commercial bias. We do not take sides — we provide data so you can.',
  },
  {
    label: 'Private by design',
    text: 'No registration. Processing runs on your device. Google Analytics 4 counts anonymous usage on every visit; the Privacy section below says what it records and how to block it.',
  },
  {
    label: 'Free at the core',
    text: 'Access to knowledge must not be gated. The community edition is free. Always.',
  },
  {
    label: 'Community governed',
    text: 'PQC practitioners set the roadmap. The platform serves the community, not the other way around.',
  },
]

export const NOT_ITEMS = [
  {
    label: 'Not a vendor',
    text: 'We have no commercial relationships with HSM, cloud, or security vendors. Our content is not for sale.',
  },
  {
    label: 'Not a standards body',
    text: 'We reference and empower NIST, ETSI, ANSSI, and GSMA. We do not replace them.',
  },
  {
    label: 'Not a surveillance platform',
    text: 'We have no accounts and ask for no personal details. Google Analytics 4 counts anonymous usage on every visit; the Privacy section says what it records and how to block it.',
  },
  {
    label: 'Not US-only',
    text: 'The quantum transition is a global challenge. Our platform is designed for every regulatory environment.',
  },
]

export type DataFoundationKey =
  | 'timeline'
  | 'library'
  | 'algorithms'
  | 'compliance'
  | 'migrate'
  | 'threats'
  | 'leaders'
  | 'quiz'
  | 'sources'
  | 'modules'
  | 'patents'
  | 'vendors'
  | 'roadmaps'
  | 'landscape'
  | 'protocols'
  | 'glossary'
  | 'world'
  | 'ai'
  | 'quantum'
  | 'tools'

export interface DataFoundationRow {
  dataset: string
  records: number | string
  sources: string
}

/**
 * Fixed copy for each dataset tile. A `sources` text that states a figure
 * (organisations, countries, sectors, layers, minutes) is a fallback only:
 * DataFoundationSection replaces it with a value computed from the data, so
 * the figure cannot go stale.
 */
const DATA_FOUNDATION_META: Record<DataFoundationKey, Omit<DataFoundationRow, 'records'>> = {
  timeline: { dataset: 'Timeline Events', sources: 'Governments and standards bodies' },
  library: { dataset: 'Library Resources', sources: 'Standards bodies & publishers' },
  algorithms: {
    dataset: 'Algorithm Reference',
    sources: 'FIPS 203/204/205 (FIPS 206 in development)',
  },
  compliance: {
    dataset: 'Compliance Frameworks',
    sources: 'NIST, BSI, ANSSI, ETSI, DORA, NIS2 & more',
  },
  migrate: { dataset: 'Migrate Products', sources: 'Infrastructure layers' },
  threats: { dataset: 'Threat Landscape', sources: 'Industry sectors' },
  leaders: { dataset: 'Industry Leaders', sources: 'Public, Private, Academic' },
  quiz: { dataset: 'Quiz Questions', sources: 'All PQC topic areas' },
  sources: { dataset: 'Authoritative Sources', sources: 'Gov, Academic, Industry' },
  modules: { dataset: 'Learning Modules', sources: 'Hands-on lessons' },
  patents: { dataset: 'PQC Patents', sources: 'US & global PQC patents and applications' },
  vendors: { dataset: 'Vendors', sources: 'Behind the migrate catalog' },
  roadmaps: { dataset: 'Vendor Roadmaps', sources: 'Public vendor PQC plans' },
  landscape: { dataset: 'Industry Landscape', sources: 'Use cases by industry' },
  protocols: { dataset: 'Protocol Matrix', sources: 'IETF and other protocol work' },
  glossary: { dataset: 'Glossary Terms', sources: 'PQC and crypto vocabulary' },
  world: { dataset: 'PQC World Sites', sources: 'Routes and verified sources' },
  ai: { dataset: 'AI Security References', sources: 'AI & PQC guidance and research' },
  quantum: { dataset: 'Quantum Computing Papers', sources: 'Threat & hardware progress' },
  tools: { dataset: 'Business Planning Tools', sources: 'Command Center worksheets' },
}

const DATA_FOUNDATION_ORDER: DataFoundationKey[] = [
  'timeline',
  'library',
  'algorithms',
  'compliance',
  'migrate',
  'threats',
  'leaders',
  'quiz',
  'sources',
  'modules',
  'patents',
  'vendors',
  'roadmaps',
  'landscape',
  'protocols',
  'glossary',
  'world',
  'ai',
  'quantum',
  'tools',
]

/**
 * Zips the fixed dataset labels/sources copy with live-computed record
 * counts, mirroring the pattern Landing already uses for its stats bar.
 * Keeping the labels here and the counts caller-supplied avoids this data
 * file importing from src/components (loaders for module/step counts live
 * there); the wiring decisions live in DataFoundationSection.tsx.
 */
export function buildDataFoundation(
  records: Record<DataFoundationKey, number | string>,
  /** Replaces a row's fixed `sources` text with one whose figure is derived from the data. */
  sourcesOverride: Partial<Record<DataFoundationKey, string>> = {}
): DataFoundationRow[] {
  return DATA_FOUNDATION_ORDER.map((key) => ({
    ...DATA_FOUNDATION_META[key],
    ...(sourcesOverride[key] ? { sources: sourcesOverride[key] } : {}),
    records: records[key],
  }))
}

/** Sum of a module catalogue's `duration` strings ("45 min", "1 hr 30 min", "2 hours"). */
export function totalModuleMinutes(durations: string[]): number {
  return durations.reduce((sum, d) => {
    const hours = /(\d+)\s*(?:hours?|hrs?)\b/i.exec(d)
    const mins = /(\d+)\s*min/i.exec(d)
    return sum + (hours ? Number(hours[1]) * 60 : 0) + (mins ? Number(mins[1]) : 0)
  }, 0)
}

export const DISCUSSIONS_BASE = 'https://github.com/pqctoday-org/pqctoday-hub/discussions/'

/** The "Suggest a Data Change" issue form (.github/ISSUE_TEMPLATE/data_suggestion.yml). */
export const DATA_SUGGESTION_URL =
  'https://github.com/pqctoday-org/pqctoday-hub/issues/new?template=data_suggestion.yml'

export const DISCUSSIONS = [
  {
    number: 108,
    icon: Users,
    label: 'Contribute',
    description: 'I need your help to improve pqctoday.com',
  },
  {
    number: 109,
    icon: Globe,
    label: 'PQC News',
    description: 'Share general information about PQC',
  },
  { number: 110, icon: Lightbulb, label: 'Ideas', description: 'Post your ideas for improvements' },
  { number: 111, icon: HelpCircle, label: 'Q&A', description: 'Ask questions — answered ASAP' },
  { number: 113, icon: Cpu, label: 'Algorithms', description: 'Update or add a new algorithm' },
  {
    number: 115,
    icon: BookOpen,
    label: 'Learn Modules',
    description: 'Update or add a new learning module',
  },
  {
    number: 116,
    icon: Trophy,
    label: 'Community',
    description: 'I consent to be listed in the PQC Community',
    url: 'https://github.com/pqctoday-org/pqctoday-hub/discussions/new?category=i-consent-to-be-added-as-a-pqc-leader',
  },
  {
    number: 117,
    icon: FileText,
    label: 'References',
    description: 'Update or add a reference document',
  },
  {
    number: 118,
    icon: CalendarDays,
    label: 'Timeline',
    description: 'Change or add a new timeline',
  },
  { number: 119, icon: ShieldAlert, label: 'Threats', description: 'Change or add a new threat' },
  { number: 120, icon: Package, label: 'Products', description: 'Change or add a new product' },
  {
    number: 0,
    icon: Stamp,
    label: 'Library Endorsements',
    description: 'Endorse a library resource for relevance and accuracy',
    url: 'https://github.com/pqctoday-org/pqctoday-hub/discussions/categories/library-resource-endorsement',
  },
]

export const CRYPTO_BUFF_SITES = [
  {
    label: 'NIST Post-Quantum Cryptography',
    description:
      'Official NIST PQC standardization project — FIPS 203/204/205 standards, submissions, and status updates',
    url: 'https://csrc.nist.gov/projects/post-quantum-cryptography',
  },
  {
    label: 'Open Quantum Safe (OQS)',
    description:
      'Open-source PQC library (liboqs) and OpenSSL/BoringSSL integrations — reference implementations',
    url: 'https://openquantumsafe.org',
  },
  {
    label: 'PostQuantum.com',
    description:
      'Industry news, vendor landscape, and explainers covering the post-quantum transition',
    url: 'https://postquantum.com/',
  },
  {
    label: 'Quantum Security Defence',
    description:
      'PQC news, analysis, and vendor coverage focused on the defence and government transition',
    url: 'https://www.quantumsecuritydefence.com/',
  },
  {
    label: 'IACR ePrint Archive',
    description: 'Preprint server for cryptography research — where PQC papers appear first',
    url: 'https://eprint.iacr.org',
  },
  {
    label: 'A Security Site — PQC',
    description:
      'Prof. Bill Buchanan OBE — extensive PQC algorithm references and interactive labs',
    url: 'https://asecuritysite.com/pqc',
  },
  {
    label: 'cr.yp.to — Daniel J. Bernstein',
    description:
      'Co-creator of SPHINCS+/SLH-DSA and NTRU contributor — papers, software, and PQC commentary',
    url: 'https://cr.yp.to',
  },
  {
    label: 'Cryptographic Engineering — Matthew Green',
    description:
      'Johns Hopkins professor — accessible deep dives on PQC, protocol security, and crypto policy',
    url: 'https://blog.cryptographyengineering.com',
  },
  {
    label: 'Schneier on Security',
    description: "Bruce Schneier's blog — crypto policy, applied security, and PQC commentary",
    url: 'https://www.schneier.com',
  },
  {
    label: 'Stanford Cryptography Group',
    description: "Dan Boneh's research group — papers, courses, and applied crypto projects",
    url: 'https://crypto.stanford.edu',
  },
  {
    label: 'Cryptography I — Dan Boneh (Coursera)',
    description: "The gold-standard free online cryptography course by Stanford's Dan Boneh",
    url: 'https://www.coursera.org/learn/crypto',
  },
  {
    label: 'MIT OpenCourseWare — Cryptography',
    description: 'Free MIT lecture notes and problem sets for cryptography courses',
    url: 'https://ocw.mit.edu',
  },
]

export const CRYPTO_BUFF_BOOKS = [
  {
    title: 'Post-Quantum Cryptography',
    author: 'Daniel J. Bernstein, Johannes Buchmann & Erik Dahmen',
    description:
      'The foundational PQC textbook — lattice, code-based, hash-based, and multivariate algorithm families',
    url: 'https://link.springer.com/book/10.1007/978-3-540-88702-7',
  },
  {
    title: 'An Introduction to Mathematical Cryptography',
    author: 'Jeffrey Hoffstein, Jill Pipher & Joseph H. Silverman',
    description:
      'Lattice-based crypto foundations (the math behind ML-KEM and ML-DSA) — by the creators of NTRU',
    url: 'https://link.springer.com/book/10.1007/978-1-4939-1711-2',
  },
  {
    title: 'A Graduate Course in Applied Cryptography',
    author: 'Dan Boneh & Victor Shoup',
    description:
      'Comprehensive and free — provable security, public-key encryption, and signature schemes',
    url: 'https://toc.cryptobook.us',
  },
  {
    title: 'Real World Cryptography',
    author: 'David Wong',
    description:
      'Hands-on guide to modern crypto primitives, protocols, and their real-world application',
    url: 'https://www.manning.com/books/real-world-cryptography',
  },
  {
    title: 'Serious Cryptography',
    author: 'Jean-Philippe Aumasson',
    description: 'Practical guide to modern encryption — symmetric, asymmetric, and protocols',
    url: 'https://nostarch.com/seriouscrypto',
  },
  {
    title: 'Applied Cryptography',
    author: 'Bruce Schneier',
    description: 'The classic reference on cryptographic protocols, algorithms, and source code',
    url: 'https://www.schneier.com/books/applied-cryptography/',
  },
  {
    title: 'The Code Book',
    author: 'Simon Singh',
    description: 'The history of codes and ciphers — from Caesar to quantum cryptography',
    url: 'https://simonsingh.net/books/the-code-book/',
  },
  {
    title: 'Self-Sovereign Identity',
    author: 'Alex Preukschat & Drummond Reed',
    description: 'Decentralized digital identity architecture, VCs, DIDs, and trust frameworks',
    url: 'https://www.manning.com/books/self-sovereign-identity',
  },
]
