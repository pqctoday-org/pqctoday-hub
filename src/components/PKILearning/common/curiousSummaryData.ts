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
import { POSTER_DESCRIPTIONS } from './posterDescriptions'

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

export { INFOGRAPHIC_SAMPLE_ASSUMPTIONS } from '@/data/infographicSampleAssumptions'

/**
 * Map directory names to moduleId slugs (same as route paths).
 * Only entries where dir name !== moduleId need to be listed.
 */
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
  TelecomPqc: 'telecom-pqc',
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

export type PosterVariant = 'technical' | 'plain-language'

/** What a module's poster shows, in words, for the poster that is on screen. */
export function infographicAltText(moduleId: string, variant: PosterVariant = 'technical'): string {
  if (!Object.prototype.hasOwnProperty.call(POSTER_DESCRIPTIONS, moduleId))
    return `Infographic in simple terms for ${moduleId}`
  const text = POSTER_DESCRIPTIONS[moduleId] // eslint-disable-line security/detect-object-injection
  return variant === 'plain-language' && hasNonTechInfographic(moduleId)
    ? text.plain
    : text.technical
}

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
