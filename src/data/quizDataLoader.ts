// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection */
import Papa from 'papaparse'
import type {
  QuizQuestion,
  QuizCategory,
  QuestionType,
  QuizCategoryMeta,
} from '@/components/PKILearning/modules/Quiz/types'
import { loadLatestCSV, splitPipe } from './csvUtils'
import { PERSONA_IDS } from './personaIds'
import { LEARN_MODULE_BY_ID } from './generated/learnModules.generated'

// ─── Raw CSV row shape ───

interface RawQuizRow {
  id: string
  category: string
  type: string
  difficulty: string
  quiz_mode: string
  question: string
  option_a: string
  option_b: string
  option_c: string
  option_d: string
  correct_answer: string
  explanation: string
  learn_more_path: string
  personas: string
  industries: string
  /** Provenance columns, added 2026-08-10 — see QuizQuestion.source. Optional
   *  in the raw shape because CSVs written before that date do not carry them
   *  and the loader must keep reading them unchanged. */
  source?: string
  source_url?: string
}

// ─── Transform function ───

function transformQuizRow(row: RawQuizRow): QuizQuestion | null {
  if (!row.id || !row.question) return null

  const type = row.type as QuestionType
  const quizMode = row.quiz_mode as 'quick' | 'full' | 'both'

  // Build options array with correct IDs
  const options: { id: string; text: string }[] = []
  if (type === 'true-false') {
    if (row.option_a) options.push({ id: 'true', text: row.option_a })
    if (row.option_b) options.push({ id: 'false', text: row.option_b })
  } else {
    const ids = ['a', 'b', 'c', 'd']
    const optionTexts = [row.option_a, row.option_b, row.option_c, row.option_d]
    for (let i = 0; i < 4; i++) {
      if (optionTexts[i]) options.push({ id: ids[i], text: optionTexts[i] })
    }
  }

  // Skip rows with no options (e.g. truncated CSV rows)
  if (options.length === 0) return null

  // Parse correctAnswer — pipe-delimited for multi-select
  const correctAnswer: string | string[] =
    type === 'multi-select' ? row.correct_answer.split('|') : row.correct_answer

  // Normalize module-ID alias `ai-crypto-attacks` onto canonical quiz category `ai-crypto-threats`
  // so either spelling in CSV or test fixtures groups cleanly into one category bucket.
  const normalizedCategory = (
    row.category === 'ai-crypto-attacks' ? 'ai-crypto-threats' : row.category
  ) as QuizCategory

  const q: QuizQuestion = {
    id: row.id,
    category: normalizedCategory,
    type,
    difficulty: row.difficulty as 'beginner' | 'intermediate' | 'advanced',
    quizMode,
    question: row.question,
    options,
    correctAnswer,
    explanation: row.explanation,
    personas: splitPipe(row.personas),
    industries: splitPipe(row.industries),
  }
  if (row.learn_more_path) q.learnMorePath = row.learn_more_path
  if (row.source) q.source = row.source
  if (row.source_url) q.sourceUrl = row.source_url
  return q
}

// ─── Load and export ───

const modules = import.meta.glob('./pqcquiz_*.csv', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const { data: questions, metadata } = loadLatestCSV<RawQuizRow, QuizQuestion>(
  modules,
  /pqcquiz_(\d{2})(\d{2})(\d{4})(?:_r(\d+))?\.csv$/,
  transformQuizRow
)

export const quizQuestions: QuizQuestion[] = questions

export const quizMetadata = metadata

// ─── Standalone CSV parser for tests ───

export function parseQuizCSV(csvContent: string): QuizQuestion[] {
  if (!csvContent.trim()) return []
  const { data } = Papa.parse(csvContent.trim(), {
    header: true,
    skipEmptyLines: true,
  })
  return (data as RawQuizRow[]).map(transformQuizRow).filter((q): q is QuizQuestion => q !== null)
}

// ─── Dynamic category metadata ───

// A category whose id is a Learn lesson id takes its label from the lessons data
// file (`quiz_label` where the quiz wording is deliberately different from the
// lesson title, else the title), so it is never typed here. Only the categories
// that are not lessons carry their own `label`.
const CATEGORY_CONFIG: Record<QuizCategory, { label?: string; description: string; icon: string }> =
  {
    'ai-security-pqc': {
      description:
        'AI model protection, true data provenance, scale encryption, and securing agentic workflows.',
      icon: 'Cpu',
    },
    'pqc-fundamentals': {
      label: 'PQC Fundamentals',
      description: 'Quantum threats, HNDL attacks, and the basics of post-quantum cryptography.',
      icon: 'Shield',
    },
    'algorithm-families': {
      label: 'Algorithm Families',
      description:
        'Lattice-based, code-based, and hash-based PQC algorithms — names, properties, and trade-offs.',
      icon: 'Layers',
    },
    'nist-standards': {
      label: 'NIST Standards',
      description: 'FIPS standards, security levels, and the NIST PQC standardization process.',
      icon: 'FileCheck',
    },
    'migration-planning': {
      label: 'Migration Planning',
      description: 'Migration frameworks, crypto agility, CBOM, and hybrid deployment strategies.',
      icon: 'Route',
    },
    compliance: {
      label: 'Compliance & Regulations',
      description: 'CNSA 2.0, ANSSI, eIDAS 2.0, and global PQC compliance deadlines.',
      icon: 'Scale',
    },
    'protocol-integration': {
      label: 'Protocol Integration',
      description: 'PQC in TLS, IPsec, CMS/S/MIME, OpenPGP, 5G, and SSH protocols.',
      icon: 'Network',
    },
    'industry-threats': {
      label: 'Industry Threats',
      description: 'Sector-specific quantum risks across finance, healthcare, telecom, and more.',
      icon: 'AlertTriangle',
    },
    'crypto-operations': {
      label: 'Crypto Operations',
      description:
        'KEMs vs signatures, key sizes, encapsulation, performance, and practical trade-offs.',
      icon: 'Key',
    },
    'digital-assets': {
      description:
        'Blockchain cryptography, elliptic curves, HD wallets, and post-quantum threats to digital assets.',
      icon: 'Bitcoin',
    },
    'tls-basics': {
      description:
        'TLS 1.3 handshake, cipher suites, key exchange, certificates, and PQC integration.',
      icon: 'Lock',
    },
    'pki-infrastructure': {
      label: 'PKI Infrastructure',
      description:
        'X.509 certificates, certificate authorities, digital signatures, and PQC migration for PKI.',
      icon: 'Award',
    },
    'digital-id': {
      description:
        'eIDAS 2.0, EUDI Wallets, credential formats, trust frameworks, and post-quantum readiness for digital identity.',
      icon: 'Fingerprint',
    },
    '5g-security': {
      description:
        'SUCI subscriber privacy, 5G-AKA authentication, MILENAGE, SIM provisioning, and post-quantum upgrades for 5G networks.',
      icon: 'Radio',
    },
    'quantum-threats': {
      description:
        "Shor's and Grover's algorithms, CRQC timelines, HNDL attack mechanics, and security level degradation.",
      icon: 'Zap',
    },
    'hybrid-crypto': {
      description:
        'Hybrid KEMs, composite signatures, X25519MLKEM768, dual-OID certificates, and transition standards.',
      icon: 'Combine',
    },
    'crypto-agility': {
      description:
        'Abstraction layers, CBOM scanning, provider model, CycloneDX, and the 7-phase migration framework.',
      icon: 'Repeat',
    },
    'vpn-pqc': {
      description: 'IKEv2 with ML-KEM, WireGuard Rosenpass, and protocol size comparisons.',
      icon: 'Shield',
    },
    'ssh-pqc': {
      description: 'SSH hybrid key exchange, host and user keys, and OpenSSH support.',
      icon: 'Terminal',
    },
    'dnssec-pqc': {
      description:
        'ML-DSA-44 for DNSSEC (IANA algorithm 18), Cloudflare’s 1.1.1.1 pilot, and the signature-size problem.',
      icon: 'Globe',
    },
    'stateful-signatures': {
      description:
        'LMS/HSS, XMSS/XMSS^MT, Merkle tree signatures, one-time signature state, and NIST SP 800-208.',
      icon: 'GitBranch',
    },
    'email-signing': {
      description:
        'S/MIME, CMS SignedData/EnvelopedData, RFC 9629 KEMRecipientInfo, and PQC migration for email.',
      icon: 'Mail',
    },
    'kms-pqc': {
      description:
        'Key lifecycle (NIST SP 800-57), envelope encryption with ML-KEM, hybrid key wrapping, multi-provider rotation planning.',
      icon: 'KeyRound',
    },
    'pqc-hw-acceleration': {
      description:
        'SIMD, crypto instructions, GPU, FPGA, ASIC and NPU acceleration of ML-DSA and SLH-DSA, with measured Arm and FPGA results.',
      icon: 'Cpu',
    },
    'hsm-pqc': {
      description:
        'PKCS#11 v3.2, HSM vendor comparison, firmware migration, and FIPS 140-3 validation.',
      icon: 'HardDrive',
    },
    'crypto-product-certification': {
      description:
        'What each certification scheme proves, scope before level, and what adding PQC changes in a certified product.',
      icon: 'Award',
    },
    'fips-140-3-certification': {
      description:
        'FIPS 140-3 and the CMVP, security levels, the validation queue, and algorithm validation vs module certificates.',
      icon: 'Award',
    },
    'pci-certification': {
      description:
        'PCI PTS HSM device approval, what v5.0 changed, and the payment operating stack (PIN, P2PE, KMO).',
      icon: 'Award',
    },
    'government-defense-pqc': {
      description:
        'CNSA 2.0 and what it replaces, the CNSSP 15 dates, NSS vs federal civilian mandates, and NSA’s position on hybrids.',
      icon: 'Building2',
    },
    'pki-enrollment-protocols': {
      description:
        'EST and CMP enrollment, proof-of-possession for KEM keys (RFC 9810 encrCert), and the ML-DSA / ML-KEM X.509 identifiers.',
      icon: 'KeyRound',
    },
    'talking-about-pqc': {
      description:
        'Which dates are real and whose they are, what a certificate proves, and which claims to avoid.',
      icon: 'FileCheck',
    },
    'acvp-lab-workflow': {
      description:
        'CAVP vs CMVP, the ACVP vector-set lifecycle, what a PKCS#11 adapter can and cannot test, and evidence levels.',
      icon: 'Microscope',
    },
    'cc-eucc-certification': {
      description:
        'Common Criteria EALs and augmentations, CC:2022, EUCC, eIDAS qualified devices and their Protection Profiles.',
      icon: 'Award',
    },
    'entropy-randomness': {
      description:
        'SP 800-90 A/B/C, DRBGs, entropy sources, TRNG vs QRNG, and min-entropy estimation.',
      icon: 'Dice1',
    },
    'merkle-tree-certs': {
      description:
        'MTC batch signing, inclusion proofs, MTCA architecture, domain-separated hashing, and IETF PLANTS WG standardization.',
      icon: 'TreePine',
    },
    qkd: {
      description:
        'BB84 protocol, QBER eavesdropper detection, sifted keys, privacy amplification, satellite QKD, and QKD + PQC hybrid integration.',
      icon: 'Atom',
    },
    'code-signing': {
      description:
        'Code signing certificate chains, ML-DSA package signing, Sigstore keyless signing, and supply chain integrity.',
      icon: 'Package',
    },
    'api-security-jwt': {
      description:
        'JWT/JWS/JWE with PQC algorithms, JOSE header changes, ML-DSA token signing, ML-KEM key agreement, and OAuth 2.0 migration.',
      icon: 'KeyRound',
    },
    'iot-pqc': {
      description:
        'PQC for constrained devices: algorithm fit by device class, firmware signing (SUIT/COSE), DTLS 1.3 and EDHOC, certificate size, device identity, fleet keys, and IoT regulation.',
      icon: 'Cpu',
    },
    'pqc-risk-management': {
      description:
        'Risk quantification, CRQC timeline planning, risk registers, and quantum threat-based risk assessment.',
      icon: 'AlertTriangle',
    },
    'pqc-business-case': {
      description:
        'ROI modeling, breach cost analysis, budget frameworks, and executive communication for PQC investment.',
      icon: 'TrendingUp',
    },
    'pqc-governance': {
      description:
        'RACI matrices, PQC policies, governance models, board reporting, and organizational accountability.',
      icon: 'Building2',
    },
    'compliance-strategy': {
      description:
        'Multi-jurisdiction mapping, audit readiness, regulatory horizon scanning, and compliance planning.',
      icon: 'Scale',
    },
    'migration-program': {
      description:
        'Roadmap construction, phase-gating, resource planning, stakeholder communications, and KPI tracking.',
      icon: 'Route',
    },
    'vendor-risk': {
      description:
        'Vendor PQC scorecards, contract requirements, SBOM/CBOM evaluation, and third-party risk assessment.',
      icon: 'Package',
    },
    'data-asset-sensitivity': {
      description:
        'Classifying data assets, mapping compliance obligations, NIST RMF/ISO 27005/FAIR methodologies, and PQC migration priority.',
      icon: 'Database',
    },
    'standards-bodies': {
      description:
        'NIST, ISO/IEC, ETSI, IETF, CMVP, ENISA, ANSSI, BSI — who creates standards, who certifies, and who mandates.',
      icon: 'Building2',
    },
    'web-gateway-pqc': {
      description:
        'PQC deployment at web gateways, CDNs, load balancers, and WAFs: TLS termination, certificate lifecycle, and vendor migration.',
      icon: 'Globe',
    },
    'ot-pqc': {
      description:
        'IEC 62443 zones and conduits, OT protocol security (IEC 61850/62351, DNP3, OPC UA, CIP Security, PROFINET, BACnet/SC), safety timing, PLC signing, NERC CIP and NIS2.',
      icon: 'Zap',
    },
    'emv-payment-pqc': {
      description:
        'EMV chip card authentication, payment network PQC migration, tokenization, POS terminal crypto, and PCI DSS compliance.',
      icon: 'CreditCard',
    },
    'software-supply-chain-pqc': {
      description:
        'Reading the signature links of a software supply chain from their documents: the status of post-quantum signatures per ecosystem, TUF and Uptane roles and thresholds, SLSA and in-toto provenance, and changing an algorithm after a verifier has shipped.',
      icon: 'FileCheck',
    },
    'healthcare-pqc': {
      description:
        'HIPAA/HITECH compliance, HL7 FHIR security, medical device cryptography, and healthcare data protection.',
      icon: 'Heart',
    },
    'aerospace-pqc': {
      description:
        'Avionics protocol constraints, satellite link budgets, DO-178C certification, export controls, and multi-decade fleet crypto interoperability.',
      icon: 'Rocket',
    },
    'media-drm-pqc': {
      description:
        'Reading content-protection and provenance specifications precisely: the AACS key ladder, CI Plus, the MovieLabs ECP specification, streaming licenses, C2PA Content Credentials and NIST IR 8547.',
      icon: 'Shield',
    },
    'automotive-pqc': {
      description:
        'Vehicle E/E architecture, sensor data integrity, ISO 26262 safety-crypto, automotive HSM lifecycle, digital car keys, OTA orchestration, and V2X PKI migration.',
      icon: 'Car',
    },
    'crypto-dev-apis': {
      description:
        'JCA/JCE, OpenSSL EVP, PKCS#11, Windows CNG, Bouncy Castle, and Rust/Go/Python/Java crypto ecosystems with PQC library selection, provider patterns, and migration guidance.',
      icon: 'Code2',
    },
    'confidential-computing': {
      description:
        'TEE architectures (SGX, TDX, CCA, SEV-SNP, Nitro), remote attestation, memory encryption, TEE-HSM integration, and quantum threat analysis for confidential computing.',
      icon: 'Cpu',
    },
    'homomorphic-encryption': {
      description:
        'Fully homomorphic encryption (FHE): the ISO/IEC 28033 draft schemes, FHE keys and who runs each operation, FHE against the quantum threat, and how an HSM holds the FHE secret key without becoming a decryption oracle.',
      icon: 'Lock',
    },
    'platform-eng-pqc': {
      description:
        'CI/CD pipeline crypto inventory, container signing migration, IaC quantum-vulnerable defaults, policy enforcement, posture monitoring, and platform migration runway.',
      icon: 'GitBranch',
    },
    'secrets-management-pqc': {
      description:
        'Migrate secrets managers (Vault, AWS Secrets Manager, Azure Key Vault) to quantum-safe encryption, automated rotation, and PQC key wrapping.',
      icon: 'KeyRound',
    },
    'network-security-pqc': {
      description:
        'NGFWs, IDS/IPS, TLS inspection, and zero trust network architecture migration to post-quantum cryptography.',
      icon: 'Network',
    },
    'database-encryption-pqc': {
      description:
        'TDE, column-level encryption, queryable encryption, and BYOK/HYOK migration for databases with external PQC KMS.',
      icon: 'Database',
    },
    'iam-pqc': {
      description:
        'JWT/SAML/OIDC token signing with ML-DSA, Active Directory quantum risks, and PQC zero trust identity architecture.',
      icon: 'UserCheck',
    },
    'secure-boot-pqc': {
      description:
        'Migrate UEFI Secure Boot, firmware signing, and TPM attestation to post-quantum cryptography with ML-DSA-65.',
      icon: 'Shield',
    },
    'os-pqc': {
      description:
        'System-wide TLS policies, SSH host key migration, package signing, and FIPS mode compatibility for OS-level PQC.',
      icon: 'Monitor',
    },
    'exec-quantum-impact': {
      description:
        'Fiduciary risk, regulatory deadlines, board-level PQC action planning, and quantum exposure self-assessment.',
      icon: 'Briefcase',
    },
    'dev-quantum-impact': {
      description:
        'Library transitions, key/signature size impacts, TLS/JWT migration, and developer PQC readiness.',
      icon: 'Code',
    },
    'arch-quantum-impact': {
      description:
        'PKI hierarchy migration, hybrid certificate design, HSM root of trust, and crypto-agile architecture.',
      icon: 'Layers',
    },
    'ops-quantum-impact': {
      description:
        'Certificate operations, VPN/SSH fleet migration, monitoring recalibration, and deployment pipeline PQC.',
      icon: 'Settings',
    },
    'research-quantum-impact': {
      description:
        'Research data HNDL exposure, institutional infrastructure, PQC algorithm research opportunities.',
      icon: 'Microscope',
    },
    'pqc-testing-validation': {
      description:
        'Passive discovery, active scanning, performance benchmarking, interoperability testing, TVLA, and test strategy design.',
      icon: 'ScanSearch',
    },
    'crypto-mgmt-modernization': {
      description:
        'Crypto inventory, agility, lifecycle management, and modernization programs for post-quantum readiness.',
      icon: 'RefreshCw',
    },
    'slh-dsa': {
      description:
        'Stateless hash-based digital signatures (FIPS 205) — SPHINCS+ standardised for post-quantum signing.',
      icon: 'TreePine',
    },
    'mls-group-messaging': {
      description:
        'Messaging Layer Security (RFC 9420) — PQC-hybrid group key establishment for secure group communication.',
      icon: 'MessageSquare',
    },
    'pqc-candidates': {
      description:
        'NIST Round 4 and on-ramp candidates — Falcon, HQC, FrodoKEM, Classic McEliece, and other post-quantum contenders.',
      icon: 'FlaskConical',
    },
    sbom: {
      description:
        'SPDX vs CycloneDX, NTIA minimum elements, VEX vulnerability triage, and the EO 14028 / EU CRA regulatory drivers.',
      icon: 'Package',
    },
    cbom: {
      description:
        'Cryptographic asset inventory, ghost crypto, layered discovery, key identity & provenance, and machine-verifiable CBOMs.',
      icon: 'KeyRound',
    },
    'crypto-registry': {
      description:
        'The canonical algorithm and elliptic-curve naming catalog that resolves the same mechanism across HSMs, certificates, protocols, and libraries.',
      icon: 'BookMarked',
    },
    'verification-closure': {
      description:
        'Retiring classical cryptography on a defensible schedule, proving migration from observed behavior, and closing the program to business-as-usual.',
      icon: 'CheckCircle2',
    },
    'pqc-grc': {
      description:
        'The KRI cascade, risk-appetite statement, regulatory horizon reporting, and GRC-SOC handoff that make a PQC migration governable and auditable.',
      icon: 'Scale',
    },
    'skills-team-structure': {
      description:
        'Staffing a PQC migration program — core roles, team-sizing heuristics, build/borrow/buy decisions, and the federated Crypto Champion network.',
      icon: 'Users',
    },
    'soc-implementation-pqc': {
      description:
        'Detection use cases, quantum threat intelligence, incident-response playbooks, and tabletop exercises for operationalizing PQC defense in the SOC.',
      icon: 'ScanSearch',
    },
    'ai-crypto-threats': {
      label: 'AI & Cryptographic Threats',
      description:
        'Evidence-bounded assessment of AI attacks on software secrets, crypto libraries, side channels, KMS/HSM policies, and mathematical primitives.',
      icon: 'AlertTriangle',
    },
    'trust-services-pqc': {
      description:
        'Qualified Trust Service Providers, qualified electronic signatures and seals, long-term archival preservation, and post-quantum migration under eIDAS and ETSI trust-service standards.',
      icon: 'FileCheck',
    },
    'telecom-pqc': {
      description:
        'Roaming and interconnect, radio links to the core, core network and remote SIM, vendor evidence, and planning a rolling post-quantum migration for operators.',
      icon: 'Radio',
    },
  }

/**
 * Explicit mapping from domain-grouped quiz categories (whose IDs are not 1:1
 * Learn lesson slugs) to their primary `/learn/<module>` lesson route.
 */
export const QUIZ_CATEGORY_LEARN_MODULE_MAP: Record<string, string> = {
  'pqc-fundamentals': 'pqc-101',
  'algorithm-families': 'pqc-algorithms',
  'nist-standards': 'standards-bodies',
  'migration-planning': 'migration-program',
  compliance: 'compliance-strategy',
  'protocol-integration': 'tls-basics',
  'industry-threats': 'quantum-threats',
  'crypto-operations': 'hsm-pqc',
  'pki-infrastructure': 'pki-workshop',
  'ai-crypto-threats': 'ai-crypto-attacks',
  'ai-crypto-attacks': 'ai-crypto-attacks',
  'trust-services-pqc': 'trust-services-pqc',
}

/** Resolve any QuizCategory ID (or lesson alias) to its `/learn/<module>` path. */
export function resolveQuizCategoryLearnPath(categoryId: string): string | null {
  const mappedModuleId = QUIZ_CATEGORY_LEARN_MODULE_MAP[categoryId] ?? categoryId
  if (mappedModuleId in LEARN_MODULE_BY_ID && mappedModuleId !== 'quiz') {
    return `/learn/${mappedModuleId}`
  }
  return null
}

function categoryLabel(id: QuizCategory): string {
  const own = CATEGORY_CONFIG[id].label
  if (own !== undefined) return own
  const lesson = LEARN_MODULE_BY_ID[id]
  if (!lesson) throw new Error(`quiz category "${id}" has no label and is not a Learn lesson`)
  return lesson.quizLabel ?? lesson.title
}

// Compute question counts dynamically from loaded data
const categoryCounts = new Map<QuizCategory, number>()
for (const q of questions) {
  categoryCounts.set(q.category, (categoryCounts.get(q.category) || 0) + 1)
}

// A category is registered (QUIZ_CATEGORIES + CATEGORY_CONFIG) BEFORE its
// questions exist — add-quiz-question validates --category against that
// vocabulary, so a new module's category has to land first. Until its first
// question does, it must not be offered: no 0-question topic tile, no
// ?category= that starts an empty quiz. Same rule UnderstandingCheckCard
// already applies (questionCount === 0 → render nothing).
export const quizCategories: QuizCategoryMeta[] = (Object.keys(CATEGORY_CONFIG) as QuizCategory[])
  .map((id) => ({
    id,
    ...CATEGORY_CONFIG[id],
    label: categoryLabel(id),
    questionCount: categoryCounts.get(id) || 0,
  }))
  .filter((c) => c.questionCount > 0)

/** First single-choice or true/false understanding-check question for a lesson category (prefers beginner/quick). */
export function firstCheckQuestionForCategory(category: string): QuizQuestion | null {
  const matching = questions.filter(
    (q) =>
      q.category === category &&
      q.type !== 'multi-select' &&
      typeof q.correctAnswer === 'string' &&
      q.options.length >= 2
  )
  if (matching.length === 0) return null
  return (
    matching.find((q) => q.difficulty === 'beginner' && q.quizMode !== 'full') ??
    matching.find((q) => q.difficulty === 'beginner') ??
    matching[0]
  )
}

// ─── Persona question counts (precomputed for awareness score) ───

export const quizPersonaCounts: Record<string, number> = {}
export const quizPersonaQuestionIds: Record<string, Set<string>> = {}

for (const persona of PERSONA_IDS) {
  const matching = questions.filter((q) => q.personas.length === 0 || q.personas.includes(persona))
  quizPersonaCounts[persona] = matching.length
  quizPersonaQuestionIds[persona] = new Set(matching.map((q) => q.id))
}
// Fallback for no persona selected
quizPersonaCounts['all'] = questions.length
quizPersonaQuestionIds['all'] = new Set(questions.map((q) => q.id))
