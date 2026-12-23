// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Visual tab's data: each module's plain-language summary (curious-summary.md), its infographic
 * alt text and its sample note, and the reader that splits a summary into the five explainer parts
 * (handoff 6.2): In simple terms, What this is about, Why it matters, The key takeaway, What's
 * happening. Read by ModuleVisualTab (the Visual tab).
 */
import {
  INFOGRAPHIC_IMAGE_REVISIONS,
  NONTECH_INFOGRAPHIC_IMAGE_REVISIONS,
} from '@/data/infographicImageRevisions'

/**
 * Eagerly load all curious-summary.md files at bundle time.
 * Keyed by relative path like '../modules/Module1-Introduction/curious-summary.md'.
 */
const standardSummaries = import.meta.glob('../modules/*/curious-summary.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const curiousVariantSummaries = import.meta.glob('../modules/*/curious-summary-curious.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

/**
 * Map directory names to moduleId slugs (same as route paths).
 * Only entries where dir name !== moduleId need to be listed.
 */
const CURIOUS_INFOGRAPHIC_ALT_TEXT: Record<string, string> = {
  'vpn-pqc':
    'Recorded VPN traffic can be decrypted later. Key exchange and signatures become post-quantum while the tunnel data keeps AES-256-GCM: a classical exchange runs first, then ML-KEM; a pre-shared key is a temporary step, and Rosenpass adds a post-quantum key to WireGuard. Two products can follow the standard and still not connect, so test both ends. New US National Security Systems purchases follow the CNSA 2.0 rules from 1 January 2027.',
  'ssh-pqc':
    'SSH session protection and login keys migrate separately. OpenSSH 10.0 and later use a hybrid post-quantum key exchange by default; the CNSA 2.0 draft asks for more than OpenSSH 10.6p2 offers. Check your versions and suppliers, update both ends a few servers at a time with OpenSSH 10.6p2, use the server log to find connections that are not post-quantum, and plan the login keys next.',
  'crypto-dev-apis':
    'A fictional algorithm-plus-HSM requirement that neither of two partial-capability candidates meets; evaluate the combined operation and its evidence.',
  'pqc-testing-validation':
    'A fictional hundred-case suite contrasts ten false accepts with correct rejection of all ten invalid cases, then separates algorithm, module and deployment checks.',
  'network-security-pqc':
    'Raw ML-DSA sizes versus encoded certificates, fictional chain and TCP-window budgets, TLS termination versus passive inspection, and separate IKEv2 key-exchange and fragmentation mechanisms.',
  'emv-payment-pqc':
    'Fictional terminal replacement calculations: ten thousand terminals take five years at two thousand per year or ten years at one thousand per year, alongside conditional software overlap.',
  'hsm-pqc':
    'Conceptual stateful-signature index allocation across two signers, durable state and rollback constraints, and distinct algorithm and module-validation scopes.',
  'ot-pqc':
    'Fictional control-loop timing budgets showing a feasible nine-millisecond case and an over-budget twelve-millisecond case, with safety-path and recovery checks.',
  'iot-pqc':
    'Fictional constrained-device frame counts for ML-KEM and ML-DSA objects at 80 B and 64 B usable payloads; object sizes do not measure target-device performance.',
  'pki-enrollment-protocols':
    'Enrollment proof-of-possession choices for signing and KEM keys, trust in an RA, and the difference between parallel certificates and composite signatures.',
  'pqc-101':
    "A visual flowchart showing classical computers struggling to open a lock, while a quantum computer flashes a light representing Shor's Algorithm, which could break it once such a machine is large enough. Below it, math grids represent lattice cryptography securing the lock.",
  'quantum-threats':
    "A timeline showing the 'Harvest Now, Decrypt Later' threat, where hackers steal encrypted data today to decrypt it when quantum computers are powerful enough.",
  'hybrid-crypto':
    'A diagram showing a traditional RSA lock and a new PQC lattice lock combined together on a single vault door, staying secure as long as either one holds.',
  'crypto-agility':
    'A visualization of a modular IT architecture where security algorithms can be swapped out quickly without disrupting the entire system.',
  'tls-basics':
    'TLS 1.3 key establishment, raw versus hybrid key shares, and a fictional initial TCP-window calculation. The worked assumptions and limits are provided below.',
  'pqc-risk-management':
    'A heatmap grid showing likelihood versus impact scores for cryptographic assets, with high-risk systems highlighted for urgent PQC migration.',
  'data-asset-sensitivity':
    'A tiered classification pyramid showing data assets ranked from Low to Critical sensitivity, with regulatory icons for GDPR, HIPAA, and DORA alongside each tier.',
  'compliance-strategy':
    'A world map with overlapping jurisdiction timelines showing CNSA 2.0 deadlines alongside European regulatory frameworks such as eIDAS 2.0 and DORA that organizations operating across borders must reconcile.',
  'standards-bodies':
    'A three-column diagram separating Standards Bodies, Certification Bodies, and Compliance Frameworks, with arrows showing how algorithms flow from specification through validation to mandated use.',
  'migration-program':
    'Fictional sequential migration phases totaling 42 months, extending to 54 months if rollout slips twelve months, with dependency and service-scope checks.',
  'pqc-hw-acceleration':
    'CPU instructions and accelerator models, a measured KV260 FPGA comparison, seven-platform CPU signing throughput including Apple M4 Pro and M5 Max, AMD64 dispatch tests, and hybrid HSM operations. Different benchmark scopes are kept separate.',
  'dnssec-pqc':
    'A bar comparison showing a classical ECDSA signature as a small block next to a much larger ML-DSA-44 signature block, both measured against a dashed line marking the DNS UDP size limit; alongside it, a resolver icon labeled Cloudflare 1.1.1.1 checking a green checkmark against a signed test-zone icon labeled dnstest.dev, with a roadmap timeline below leading toward a 2029 target.',
  'media-drm-pqc':
    "Six panels on content protection read as written: a compromised padlock beside a row of identical padlocks; the AACS key ladder from Device Keys through a Processing Key to a Media Key; the CI Plus signature, key negotiation and scrambler primitives; the hybrid key agreement mechanisms of RFC 10024; the signature algorithms C2PA 2.4 allows; and NIST's 2030 and 2035 dates, which the media documents do not set.",
  'web-crypto-pqc':
    'Six panels: hybrid ML-KEM key exchange already in TLS 1.3, with RFC 10024 defining X25519MLKEM768, Firefox 132 adding mlkem768x25519, Chrome 131 replacing Kyber with ML-KEM and Apple OS 26 offering hybrid key exchange; the Web Cryptography API as a 2017 W3C Recommendation, a 2025 Level 2 First Public Working Draft and the Modern Algorithms WICG draft, which is not on the W3C Standards Track; a table of ML-KEM, ML-DSA and SLH-DSA support in Chrome 155 beta, Node.js 24.7.0, Deno 2.9 and Bun 1.4; native first, asking supports() and using crypto.subtle when offered, otherwise a pinned TypeScript fallback; proving the fallback with NIST ACVP and Wycheproof vectors byte for byte, since a round trip proves nothing; and the sizes of an ML-KEM-768 public key (1,184 B), an ML-DSA-65 signature (3,309 B) and an SLH-DSA-SHAKE-128f signature (17,088 B) against the 4,096 B per cookie that browsers are asked to support.',
  'pqc-algorithms':
    'Six panels: key encapsulation (FIPS 203) establishes a shared secret key over a public channel and digital signatures (FIPS 204) detect changes and authenticate the signer; the mathematical families, module lattices for ML-KEM and ML-DSA, hash functions for SLH-DSA and error-correcting codes for HQC; a table of the ML-KEM parameter sets with their security categories, encapsulation key and ciphertext sizes; KeyGen, Encaps and Decaps in order; the ML-DSA-44, ML-DSA-65 and ML-DSA-87 signature sizes; and HQC as a planned backup, SLH-DSA relying only on hash functions, and a FALCON-derived signature standard in development.',
  'software-supply-chain-pqc':
    "Six panels on signatures along the software supply chain: signed releases; a status map of what each held document says about post-quantum signatures and where it is silent; the TUF roles root, targets, snapshot, timestamp and the optional mirrors; Uptane's Director and Image repositories checked against each other; the SLSA Build track levels; and what changes after a verifier has shipped.",
  'custody-threats-controls':
    'Custody signing authority vs raw key storage: blind signing a delegatecall upgrade vs clear signing with policy enforcement, Bybit/Drift/Binance threat paths, HSM/MPC/TEE limits, and five hybrid MPC+HSM architectures.',
  'custody-lifecycle-ops':
    'Custody key lifecycle operations from creation to retirement: DKG and proactive refresh, sweeps vs on-chain allowance and EIP-7702 revocations, recovery and ceremonies, alerting, access separation, DR drills, and safe decommissioning.',
  'custody-pqc-migration':
    'Custody PQC migration across three clocks: platform-controlled channels, backup envelopes and ML-DSA approvals now, account-controlled smart-account verification with residual classical checks, and chain-controlled protocol proposals.',
  'custody-governance':
    'Custody governance and assurance overview: six evaluation questions with Rule G1 authority checks, jurisdiction-scoped regulatory control maps with applicability gates, a separate US accounting/permissibility context band, and what custody insurance, SOC 1/ISAE 3402, SOC 2, ISAE 3000 (Revised), and proof of reserves do and do not prove.',
  'ai-crypto-attacks':
    'Evidence-bounded assessment of AI as an attacker of cryptography across five layers: software secret leakage, code and library bugs, deep-learning side channels, KMS/HSM control-plane policies, and bounded mathematical cryptanalysis results showing FIPS 203/204/205 and full AES remain unbroken.',
  'cloud-pqc':
    'Cloud shared-responsibility map contrasting provider-managed hardware with customer-controlled edge and origin TLS policies (X25519MLKEM768), cloud KMS key types, BYOK key-import wrapping, and SaaS federation evidence checks.',
  'homomorphic-encryption':
    'Diagram of fully homomorphic encryption showing a server computing directly on encrypted data and returning an encrypted result that only the data owner can decrypt, alongside secret-key HSM protection and decryption-access limits.',
  'web-gateway-pqc':
    'Phased web-gateway TLS migration diagram comparing classical X25519 handshake sizes against hybrid X25519MLKEM768 and full ML-KEM-768 plus ML-DSA-65 handshakes across internet-facing edges and internal WAF inspection points.',
  'email-signing':
    'Comparison of classical RSA S/MIME key transport against post-quantum CMS structures: ML-DSA signatures (RFC 9882), composite signatures (RFC 10073/10082), and ML-KEM KEMRecipientInfo encryption (RFC 9629), noting client and gateway interoperability checks.',
}

export { INFOGRAPHIC_SAMPLE_ASSUMPTIONS } from '@/data/infographicSampleAssumptions'

const DIR_TO_MODULE_ID: Record<string, string> = {
  'Module1-Introduction': 'pqc-101',
  QuantumThreats: 'quantum-threats',
  AICryptoAttacks: 'ai-crypto-attacks',
  PQCAlgorithms: 'pqc-algorithms',
  HybridCrypto: 'hybrid-crypto',
  CryptoAgility: 'crypto-agility',
  TalkingAboutPQC: 'talking-about-pqc',
  TLSBasics: 'tls-basics',
  VpnPqcModule: 'vpn-pqc',
  SshPqcModule: 'ssh-pqc',
  DNSSECPQC: 'dnssec-pqc',
  EmailSigning: 'email-signing',
  PKIWorkshop: 'pki-workshop',
  KmsPqc: 'kms-pqc',
  HsmPqc: 'hsm-pqc',
  PQCHardwareAcceleration: 'pqc-hw-acceleration',
  CryptoProductCertification: 'crypto-product-certification',
  Fips1403Certification: 'fips-140-3-certification',
  CcEuccCertification: 'cc-eucc-certification',
  PciCertification: 'pci-certification',
  DataAssetSensitivity: 'data-asset-sensitivity',
  StatefulSignatures: 'stateful-signatures',
  DigitalAssets: 'digital-assets',
  CustodyThreatsControls: 'custody-threats-controls',
  CustodyLifecycleOps: 'custody-lifecycle-ops',
  CustodyPqcMigration: 'custody-pqc-migration',
  CustodyGovernance: 'custody-governance',
  FiveG: '5g-security',
  DigitalID: 'digital-id',
  Entropy: 'entropy-randomness',
  MerkleTreeCerts: 'merkle-tree-certs',
  QKD: 'qkd',
  VendorRisk: 'vendor-risk',
  ComplianceStrategy: 'compliance-strategy',
  MigrationProgram: 'migration-program',
  PQCRiskManagement: 'pqc-risk-management',
  PQCTestingValidation: 'pqc-testing-validation',
  AcvpLabWorkflow: 'acvp-lab-workflow',
  PQCBusinessCase: 'pqc-business-case',
  PQCGovernance: 'pqc-governance',
  CodeSigning: 'code-signing',
  SoftwareSupplyChainPQC: 'software-supply-chain-pqc',
  APISecurityJWT: 'api-security-jwt',
  IoTPQC: 'iot-pqc',
  ConfidentialComputing: 'confidential-computing',
  HomomorphicEncryption: 'homomorphic-encryption',
  WebGatewayPQC: 'web-gateway-pqc',
  EMVPaymentPQC: 'emv-payment-pqc',
  CryptoDevAPIs: 'crypto-dev-apis',
  PlatformEngPQC: 'platform-eng-pqc',
  OTPQC: 'ot-pqc',
  HealthcarePQC: 'healthcare-pqc',
  AerospacePQC: 'aerospace-pqc',
  AutomotivePQC: 'automotive-pqc',
  ExecQuantumImpact: 'exec-quantum-impact',
  DevQuantumImpact: 'dev-quantum-impact',
  ArchQuantumImpact: 'arch-quantum-impact',
  OpsQuantumImpact: 'ops-quantum-impact',
  ResearchQuantumImpact: 'research-quantum-impact',
  StandardsBodies: 'standards-bodies',
  AISecurityPQC: 'ai-security-pqc',
  SecretsManagementPQC: 'secrets-management-pqc',
  NetworkSecurityPQC: 'network-security-pqc',
  DatabaseEncryptionPQC: 'database-encryption-pqc',
  IAMPQC: 'iam-pqc',
  SecureBootPQC: 'secure-boot-pqc',
  OSPQC: 'os-pqc',
  SLHDSAModule: 'slh-dsa',
  CryptoMgmtModernization: 'crypto-mgmt-modernization',
  PKIEnrollmentProtocols: 'pki-enrollment-protocols',
  MLSGroupMessaging: 'mls-group-messaging',
  PQCCandidates: 'pqc-candidates',
  VerificationClosure: 'verification-closure',
  MediaDrmPQC: 'media-drm-pqc',
  WebCryptoPQC: 'web-crypto-pqc',
  // Folder names whose lowercase form is not the module id: without an entry the
  // module's Visual tab shows no summary and no infographic.
  TrustServicesPQC: 'trust-services-pqc',
  SocImplementationPqc: 'soc-implementation-pqc',
  SkillsTeamStructurePqc: 'skills-team-structure',
  EnergyUtilitiesPqc: 'energy-utilities-pqc',
  PqcImplementationSecurity: 'pqc-implementation-security',
  PqcGrc: 'pqc-grc',
  GovernmentDefensePQC: 'government-defense-pqc',
  CryptoRegistry: 'crypto-registry',
  CertQuantumImpact: 'cert-quantum-impact',
  CloudPqc: 'cloud-pqc',
}

/** Build a moduleId → markdown content lookup from the glob results */
const standardContentByModuleId: Record<string, string> = {}
for (const [filePath, content] of Object.entries(standardSummaries)) {
  // Extract dir name: '../modules/FooBar/curious-summary.md' → 'FooBar'
  const match = filePath.match(/\/modules\/([^/]+)\/curious-summary\.md$/)
  if (!match) continue
  const dirName = match[1]
  const moduleId = DIR_TO_MODULE_ID[dirName] ?? dirName.toLowerCase() // eslint-disable-line security/detect-object-injection
  standardContentByModuleId[moduleId] = content // eslint-disable-line security/detect-object-injection
}

const curiousContentByModuleId: Record<string, string> = {}
for (const [filePath, content] of Object.entries(curiousVariantSummaries)) {
  const match = filePath.match(/\/modules\/([^/]+)\/curious-summary-curious\.md$/)
  if (!match) continue
  const dirName = match[1]
  const moduleId = DIR_TO_MODULE_ID[dirName] ?? dirName.toLowerCase() // eslint-disable-line security/detect-object-injection
  curiousContentByModuleId[moduleId] = content // eslint-disable-line security/detect-object-injection
}

/** Module ids that have a standard "In Simple Terms" summary (for tests). */
export const curiousSummaryModuleIds = (): string[] => Object.keys(standardContentByModuleId)

/** Whether the module has a Visual summary to show. A module without one has no Visual tab. */
export const hasCuriousSummary = (moduleId: string): boolean =>
  Object.prototype.hasOwnProperty.call(standardContentByModuleId, moduleId)

/** The summary text of a module: the plain-language variant for a curious reader, else the standard one. */
export function curiousSummaryText(moduleId: string, curious: boolean): string | undefined {
  const own = Object.prototype.hasOwnProperty
  const standard = own.call(standardContentByModuleId, moduleId)
    ? standardContentByModuleId[moduleId] // eslint-disable-line security/detect-object-injection
    : undefined
  if (!curious) return standard
  const variant = own.call(curiousContentByModuleId, moduleId)
    ? curiousContentByModuleId[moduleId] // eslint-disable-line security/detect-object-injection
    : undefined
  return variant || standard
}

/** The alt text of a module's infographic. */
export const infographicAltText = (moduleId: string): string =>
  CURIOUS_INFOGRAPHIC_ALT_TEXT[moduleId] || `Infographic in simple terms for ${moduleId}` // eslint-disable-line security/detect-object-injection

export type PosterVariant = 'technical' | 'plain-language'

/** Whether a dedicated plain-language (Executive / GRC / Curious) poster exists for this module. */
export const hasNonTechInfographic = (moduleId: string): boolean =>
  Object.prototype.hasOwnProperty.call(NONTECH_INFOGRAPHIC_IMAGE_REVISIONS, moduleId)

/** The address of a module's infographic, with the revision that busts the image cache when the picture changes. */
export function infographicSrc(moduleId: string, variant: PosterVariant = 'technical'): string {
  // Changed visuals need a new URL because image-cache is CacheFirst.
  if (variant === 'plain-language' && hasNonTechInfographic(moduleId)) {
    const ntRevision = NONTECH_INFOGRAPHIC_IMAGE_REVISIONS[moduleId] // eslint-disable-line security/detect-object-injection
    return `/images/infographics/pqcnontech_${moduleId}.webp?v=${ntRevision}`
  }
  const revision =
    INFOGRAPHIC_IMAGE_REVISIONS[moduleId] ?? // eslint-disable-line security/detect-object-injection
    (moduleId === 'ai-security-pqc'
      ? 'b5ebed9705e610d1'
      : moduleId === 'merkle-tree-certs'
        ? '4fa085a74c1cca80'
        : 'pqcstd_v4')
  return `/images/infographics/pqcstd_${moduleId}.webp?v=${revision}`
}

/** The explainer parts after "In simple terms", in the order they show. */
export const EXPLAINER_PARTS = [
  { key: 'about', label: 'What this is about', headings: ['what this is about'] },
  { key: 'why', label: 'Why it matters', headings: ['why it matters'] },
  { key: 'takeaway', label: 'The key takeaway', headings: ['the key takeaway'] },
  { key: 'happening', label: "What's happening", headings: ["what's happening"] },
] as const

export type ExplainerPartKey = (typeof EXPLAINER_PARTS)[number]['key']

export interface ExplainerSection {
  heading: string
  body: string
}

export interface Explainer {
  /** The text before the first heading: it belongs to "In simple terms". */
  intro: string
  /** The four named parts that this summary has, in the fixed order. A part the summary lacks is absent, never empty. */
  parts: { key: ExplainerPartKey; label: string; body: string }[]
  /** Sections whose heading is not one of the four, kept in the order written so no text is lost. */
  extras: ExplainerSection[]
}

const normHeading = (h: string) =>
  h
    .trim()
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")

/** Splits a summary at its `##` and `###` headings (the title line and any heading inside a code fence are not headings). */
export function readExplainer(markdown: string): Explainer {
  const text = markdown.replace(/^#\s+.+\n+/, '')
  const sections: ExplainerSection[] = []
  const intro: string[] = []
  let current: { heading: string; lines: string[] } | null = null
  let fenced = false
  for (const line of text.split('\n')) {
    if (/^\s*```/.test(line)) fenced = !fenced
    const m = !fenced ? /^#{2,3}\s+(.+?)\s*$/.exec(line) : null
    if (m) {
      if (current)
        sections.push({ heading: current.heading, body: current.lines.join('\n').trim() })
      current = { heading: m[1], lines: [] }
    } else if (current) current.lines.push(line)
    else intro.push(line)
  }
  if (current) sections.push({ heading: current.heading, body: current.lines.join('\n').trim() })
  const parts: Explainer['parts'] = []
  const used = new Set<ExplainerSection>()
  for (const p of EXPLAINER_PARTS) {
    const hit = sections.find(
      (s) => !used.has(s) && (p.headings as readonly string[]).includes(normHeading(s.heading))
    )
    if (hit && hit.body) {
      used.add(hit)
      parts.push({ key: p.key, label: p.label, body: hit.body })
    }
  }
  return {
    intro: intro.join('\n').trim(),
    parts,
    extras: sections.filter((s) => !used.has(s) && s.body),
  }
}
