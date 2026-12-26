// SPDX-License-Identifier: AGPL-3.0-only
export interface Vendor {
  vendorId: string
  vendorName: string
  vendorDisplayName: string
  website: string
  vendorType: string
  entityCategory:
    | 'Commercial Vendor'
    | 'Open Source Foundation'
    | 'Open Source Community'
    | 'Hybrid Commercial/Community'
    | 'Blockchain Protocol'
    | 'Government / Standards Body'
    | 'Research Project'
    | 'SaaS Platform'
  hqCountry: string
  pqcCommitment: 'Active' | 'Partial' | 'Announced' | 'None' | 'Unknown'
  lastVerifiedDate: string
  productCount?: number
  // GLEIF LEI — ultimate-parent legal entity identifier (ISO 17442)
  leiCode?: string
  leiLegalName?: string
  leiEntityStatus?: string
  gleifUrl?: string
  leiLastVerifiedDate?: string
  // Enrichment provenance (dataset 05062026+)
  leiCoverageFlag?: string
  websiteUrlQuality?: string
  gleifUrlQuality?: string
  dataQualityNotes?: string
  // Trust Engine attribution (T06 — added 2026-05-08)
  trustedSourceId?: string
  peerReviewed?: 'yes' | 'no' | 'partial'
  // DS01 status-column schema (added 2026-05-09; see csv-status-schema.md)
  status?: 'active' | 'deprecated' | 'obsolete'
  deprecatedAt?: string
  deprecatedReason?: string
}

export const CISA_CATEGORIES = [
  'Cloud Services',
  'Collaboration Software',
  'Web Software',
  'Endpoint Security',
  'Networking Hardware',
  'Networking Software',
  'Telecommunications Hardware',
  'Computers (Physical and Virtual)',
  'Computer Peripherals',
  'Storage Area Network',
  'Identity, Credential, and Access Management (ICAM) Software',
  'Identity, Credential, and Access Management (ICAM) Hardware',
  'Data',
  'Enterprise Security',
  'Other / Unclassified',
] as const

export type CisaCategoryType = (typeof CISA_CATEGORIES)[number]

export interface SoftwareItem {
  productId: string
  softwareName: string
  /** Earlier display names (from the catalogue's former_names column). */
  formerNames?: string[]
  /** What the product is (library, sdk, application, cloud_service, appliance, hsm,
   *  semiconductor, firmware, protocol_implementation, tool, reference_implementation, other). */
  productKind?: string
  /** 'pqc_relevant' | 'migration_baseline' — reported separately, never one denominator. */
  cataloguePopulation?: string
  /** "<segment>: <why>" for a migration-baseline product. */
  baselineRationale?: string
  /** Product line this row belongs to; '' for a singleton. */
  familyId?: string
  categoryId: string
  categoryName: string
  infrastructureLayer: string
  cisaCategory: string
  pqcSupport: string
  /**
   * Is the product's PQC support CERTIFIED? Distinct from whether the product
   * holds any certificate at all — see {@link hasCertification}.
   *
   * Added 2026-09-26. Until then this verdict existed only as a prose prefix
   * on `pqcSupport`, and a substring search for "CMVP"/"FIPS 140" could not
   * tell a claim from its denial: a row reading "No (CMVP certificate #5038
   * approved-algorithm list contains no ML-KEM…)" counted as claiming a
   * certification. The better the note, the more certainly it was miscounted.
   *
   * - `yes`     — claims a formal certification covering PQC algorithms
   * - `partial` — a qualified claim (certificate exists, scope is narrower)
   * - `no`      — explicitly NOT PQC-certified, usually citing the certificate
   *               whose approved-algorithm list contains no PQC
   * - `none`    — says nothing about certification either way
   *
   * Optional so test mocks and older data may omit it; the loader always sets
   * it, defaulting to `none` — the same convention as `pqcStatusCanonical`.
   */
  pqcCertified?: 'yes' | 'partial' | 'no' | 'none' | 'cavp' | 'in_progress'
  /**
   * Does the product hold ANY certificate, PQC or not? The pairing that
   * matters is `hasCertification: 'yes'` with `pqcCertified: 'no'` — 11 active
   * products are FIPS 140-3 validated for classical algorithms only, which is
   * a fact the catalogue could not express before these two columns existed.
   *
   * `unknown` means nothing in the data asserts either way, which is the
   * honest default — no row currently asserts `no`.
   *
   * `component` means the product relies on a validated module it embeds —
   * a cloud KMS whose HSM is validated — but holds no certificate itself.
   * Distinct from `yes` (that would claim a validation the product does not
   * have) and from `unknown` (that would hide a known fact).
   *
   * FIPS 140-3 track stages, for this column and {@link pqcCertified}: `cavp`
   * — the algorithms are CAVP-validated, the prerequisite, NOT a certificate;
   * `in_progress` — NIST lists the module as Modules In Process / IUT (never
   * inferred from CAVP); `yes` — a certificate is held.
   *
   * Optional for the same reason as {@link pqcCertified}; the loader always
   * sets it, defaulting to `unknown`.
   */
  hasCertification?: 'yes' | 'no' | 'unknown' | 'component' | 'cavp' | 'in_progress'
  /** Normalized PQC status from the catalog: available | partial | roadmap |
   *  none | unknown (the single source of truth for product PQC status).
   *  Optional so test mocks / older data may omit it; the loader always sets it. */
  pqcStatusCanonical?: string
  pqcCapabilityDescription: string
  licenseType: string
  license: string
  latestVersion: string
  releaseDate: string
  fipsValidated: string
  /** The FIPS status word from the `fips_status` column; undefined until the column is filled. */
  fipsStatus?: import('../data/fipsStatus').FipsStatus
  /** "via module: <module> (CMVP #n)": the certified module the product runs on; absent for most products. */
  fipsStatusNote?: string
  pqcMigrationPriority: string
  primaryPlatforms: string
  targetIndustries: string
  /** The industries from the `industries` column (the Hub's industry list); undefined until the column is filled. */
  industries?: string[]
  authoritativeSource: string
  repositoryUrl: string
  productBrief: string
  productBriefUrl?: string
  userManualUrl?: string
  /** Credited open-source maintainers (catalogue `open_source_maintainers`),
   *  one entry each as written: "Name (github:handle)" or an organisation. */
  openSourceMaintainers?: string[]
  sourceType: string
  verificationStatus: string
  lastVerifiedDate: string
  migrationPhases: string
  learningModules: string
  vendorId?: string
  peerReviewed?: 'yes' | 'no' | 'partial'
  vettingBody?: string[]
  evidenceFlags?: string[]
  proofUrl?: string
  proofPublicationDate?: string
  proofRelevantInfo?: string
  validationResult?:
    | 'VALIDATED'
    | 'VALIDATED_NO_PQC'
    | 'CORRECTED'
    | 'FIPS_VERIFIED'
    | 'FIPS_ISSUE'
    | 'PARTIALLY_VALIDATED'
    | 'NEEDS_REVIEW'
    | 'NOT_VALIDATED'
  correctionNotes?: string
  quantumTech?: 'QKD' | 'QRNG' | 'QKD,QRNG'
  wip?: boolean
  githubContributionUrl?: string
  confidenceScore?: number
  cswp39Tags?: string[]
  /** Hybrid (classical + PQC) key exchange support, from `hybrid_kem_support`.
   *  Undefined = not assessed; `['none']` = assessed, no hybrid KEM. */
  hybridKemSupport?: HybridKemToken[]
  /** Composite (classical + PQC) signature support, from `hybrid_sig_support`.
   *  Undefined = not assessed. */
  hybridSigSupport?: HybridSigToken
  /** Merkle Tree Certificate support, from `mtc_support` (browsers, PKI,
   *  certificate lifecycle, TLS and edge products). Undefined = not assessed;
   *  `['none']` = assessed, no MTC support (or only planned). */
  mtcSupport?: MtcToken[]
  status?: 'New' | 'Updated' | 'Deleted'
}

/** One `mtc_support` token: accepts Merkle Tree Certificates, issues them,
 *  either one as an experiment or preview, or none. */
export type MtcToken = 'verify' | 'verify-experimental' | 'issue' | 'issue-experimental' | 'none'

/** One `hybrid_kem_support` token: hybrid TLS on by default, hybrid TLS the
 *  user must turn on, a hybrid KEM programming API, an experimental one, or none. */
export type HybridKemToken = 'tls-default' | 'tls-optin' | 'api' | 'api-experimental' | 'none'

/** A `hybrid_sig_support` value: a composite signature API, an experimental one, or none. */
export type HybridSigToken = 'api' | 'api-experimental' | 'none'

export interface MigrationStepTask {
  title: string
  description: string
}

export interface MigrationFrameworkMapping {
  source: string
  mapping: string
}

export interface MigrationReference {
  name: string
  organization: string
  url: string
  description: string
  type: 'Government' | 'Industry'
}

export interface MigrationStep {
  id: string
  stepNumber: number
  title: string
  shortTitle: string
  description: string
  icon: string
  tasks: MigrationStepTask[]
  frameworks: MigrationFrameworkMapping[]
  relevantSoftwareCategories: string[]
  nsaTimeline?: string
  estimatedDuration: string
}

/**
 * How a certificate relates to the catalogue's current release of the product,
 * as recorded in the certificate file's `cert_relationship` column. Blank means
 * "not recorded" and is never read as `same_release`.
 */
export type CertRelationship =
  'same_release' | 'earlier_release' | 'platform_specific' | 'module_of_product'

export interface CertificationXref {
  productId: string
  softwareName: string
  certType: 'FIPS 140-3' | 'ACVP' | 'Common Criteria' | 'PSA Certified'
  certId: string
  certVendor: string
  certProduct: string
  pqcAlgorithms: string
  certificationLevel: string
  status: string
  certDate: string
  certLink: string
  /**
   * The certificate covers no post-quantum algorithm. Shown labelled "classical
   * only" and never counted as PQC progress (user ruling 7a, 2026-09-27).
   */
  classicalOnly: boolean
  /**
   * What the certificate's module covers (module, platform and release), in the
   * certificate file's `cert_covers` column. Absent when the column is absent or
   * blank on this row.
   */
  certCovers?: string
  /** How the certificate relates to the catalogue release; absent when not recorded. */
  certRelationship?: CertRelationship
}

/** Post-quantum algorithm families an HSM capability fact can be about. */
export type HsmAlgorithm = 'ML-KEM' | 'ML-DSA' | 'SLH-DSA' | 'LMS' | 'XMSS'

/**
 * One checked fact about one algorithm on one HSM product, read from a named
 * source on a named day. The Learn modules read these instead of carrying free
 * text, so a vendor row cannot claim more than its source shows, and "available",
 * "standard or vendor-defined PKCS#11 mechanism", "CAVP certificate", "approved
 * mode" and "the CMVP certificate lists it" stay five separate answers.
 * Anything not established is the literal 'unknown', never a guess.
 */
export interface HsmCapabilityFact {
  productId: string
  softwareName: string
  algorithm: HsmAlgorithm
  /** The HSM ships it ('preview' = documented as preview or beta). */
  available: 'yes' | 'no' | 'preview' | 'unknown'
  /** 'standard' = a mechanism defined in the OASIS PKCS#11 v3.2 standard. */
  pkcs11Mechanism: 'standard' | 'vendor-defined' | 'none' | 'unknown'
  /** Mechanism name as the source writes it, for example CKM_ML_DSA; '' when none or unknown. */
  mechanismName: string
  /** ACVP/CAVP certificate id such as A7285, or 'none' or 'unknown'. */
  cavpCert: string
  /** Usable in the module's FIPS-approved mode. */
  approvedMode: 'yes' | 'no' | 'unknown'
  /** The CMVP certificate's own algorithm list includes it. */
  cmvpCertListsIt: 'yes' | 'no' | 'unknown'
  /** CMVP certificate number the previous column refers to; '' when none or unknown. */
  cmvpCert: string
  /** ISO date the source was read. */
  verifiedOn: string
  sourceUrl: string
  note: string
  verificationStatus: string
}

export interface SoftwareCategoryGap {
  categoryId: string
  categoryName: string
  pqcPriority: string
  urgencyScore: number
  recommendedTimeline: string
  industriesAffected: string
  hasSoftwareInReference: boolean
  softwareCount: number
}

export interface CpeXref {
  productId: string
  softwareName: string
  cpeUri: string
  cpeVendor: string
  cpeProduct: string
  matchConfidence: 'exact' | 'partial' | 'manual' | ''
  status: 'matched' | 'partial' | 'not_found'
  nvdUrl: string
  lastVerifiedDate: string
}

/**
 * What a related resource is, as recorded in the package-identifier file's
 * `related_resource_kind` column. A related resource is a project page that
 * sits beside a product (its test suite, SDK, source, documentation or issue
 * tracker). It is not the product's package identifier.
 */
export type RelatedResourceKind =
  'test_suite' | 'sdk' | 'source_repository' | 'documentation' | 'issue_tracker'

export interface PurlXref {
  productId: string
  softwareName: string
  purl: string
  purlType: 'npm' | 'pypi' | 'maven' | 'go' | 'github' | 'cargo' | 'nuget' | ''
  purlNamespace: string
  purlName: string
  matchConfidence: 'exact' | 'partial' | 'manual' | ''
  status: 'matched' | 'not_found'
  registryUrl: string
  lastVerifiedDate: string
  /** A project page beside the product (see {@link RelatedResourceKind}); absent when the column is absent or blank. */
  relatedResourceUrl?: string
  /** What the related resource is; absent when blank or not one of the known kinds. */
  relatedResourceKind?: RelatedResourceKind
}

export interface SaasXref {
  softwareName: string
  /** Catalogue product_id (blank on files older than 2026-09-24). */
  productId?: string
  saasUrl: string
  deploymentModel: 'managed-service' | 'api-platform' | 'hybrid-cloud'
  lastVerifiedDate: string
}

export interface VendorRoadmap {
  vendorId: string
  vendorName: string
  roadmapUrl: string
  roadmapTitle: string
  roadmapType: 'official_doc' | 'blog_post' | 'announcement' | 'whitepaper' | ''
  publishDate: string
  lastVerifiedDate: string
  coverageNotes: string
  /**
   * `${vendorId}|${roadmapUrl}` — the row's real identity now that a vendor
   * can carry more than one concurrently-active row. Used only for the
   * New/Updated diff (`compareDatasets` needs a real object key, not a
   * derived expression); `vendorId` alone is no longer unique per row.
   */
  compositeId: string
  /** Data-lifecycle state from the CSV (active rows are loaded; deprecated carried forward). */
  roadmapStatus?: 'active' | 'deprecated'
  /** New/Updated badge vs the previous dated CSV (parity with the product catalog). */
  status?: 'New' | 'Updated'
}

export interface VendorRoadmapEnrichment {
  vendorId: string
  /**
   * The specific roadmap row this extraction came from — a vendor with more
   * than one active roadmap row has one enrichment record per row, each
   * extracted from that row's own document. Empty when the source section
   * predates this field (legacy content, still valid for a single-row
   * vendor).
   */
  roadmapUrl: string
  roadmapScope: string
  pqcAlgorithms: string[]
  targetMigrationDates: string
  productsCovered: string
  complianceFrameworks: string[]
  hybridModeSupport: string
  currentGaStatus: string
  customerActionRequired: string
  keyQuotes: string[]
  extractionQuality: 'HIGH' | 'MEDIUM' | 'LOW'
  /**
   * The title recorded for the page the analysis was written from (the
   * analysis file's "Roadmap Title"). Optional: sections written before it
   * was recorded have none, and readers then see the site name alone.
   */
  sourceTitle?: string
}

export interface VendorPartner {
  softwareName: string
  partnerVendorId: string
  partnerName: string
  role: 'primary' | 'partner'
  lastUpdated: string
}

export interface PqcStats {
  established: number
  inProgress: number
  noCapabilities: number
  total: number
}
