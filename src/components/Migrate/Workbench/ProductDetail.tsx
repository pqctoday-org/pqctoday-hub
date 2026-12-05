// SPDX-License-Identifier: AGPL-3.0-only
//
// Expanded per-product detail for the workbench — reuses the same data +
// components as the existing /migrate SoftwareTable expanded row, so nothing
// is lost in the redesign: vendor PQC roadmap, certifications, validation
// proof, evidence flags, capability text, vendor + repo links.

import { Suspense, useState } from 'react'
import { Link } from 'react-router'
import {
  ExternalLink,
  FileText,
  BookOpen,
  Newspaper,
  BookText,
  AlertTriangle,
  Info,
} from 'lucide-react'
import type { SoftwareItem } from '@/types/MigrateTypes'
import { certCoverageText, getCertsForProduct } from '@/data/certificationXrefData'
import { cpeByProduct } from '@/data/cpeXrefData'
import { getRelatedResource, purlByProduct } from '@/data/purlXrefData'
import { sameResourceAddress } from '@/data/relatedResources'
import { roadmapByVendorId } from '@/data/vendorRoadmapData'
import {
  crossSourceEnrichmentForRoadmap,
  enrichmentByVendorId,
  enrichmentForRoadmap,
} from '@/data/vendorRoadmapEnrichmentData'
import { softwareData, vendorMap } from '@/data/migrateData'
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'
import { VendorRoadmapPanel } from '../VendorRoadmapPanel'
import { CertBadges, EvidenceWarnings } from '../migrateHelpers'
import { EndorseButton } from '@/components/ui/EndorseButton'
import { FlagButton } from '@/components/ui/FlagButton'
import { ItemShareButton, itemShareTitle } from '@/components/common/ItemShareButton'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'
import { Chip } from '@/components/grammar'
import { productVerificationBadge } from './productStatus'
import { HybridSupportBadges } from './HybridSupportBadges'
import { hybridSupportBadges } from '@/data/hybridSupport'
import { MtcSupportBadges } from './MtcSupportBadges'
import { mtcSupportBadges } from '@/data/mtcSupport'
// ADDED 2026-08-01: migrate-catalog had 907/907 active rows carrying a
// trusted_source_id and real revision entries in revisions.jsonl, but no
// page on the app displayed either — TrustScoreBadge/ReviewedBadge are
// mounted everywhere else (threats, algorithms, library, compliance,
// timeline) but not here. TrustScoreBadge keys migrate scores by
// softwareName (trustScoreData.ts); ReviewedBadge's revision entries key by
// productId (the slug form, e.g. "ibm-hyper-protect-crypto") — different
// identifier spaces, both wired correctly below.
import { TrustScoreBadge } from '@/components/ui/TrustScoreBadge'
import { ReviewedBadge } from '@/components/ui/ReviewedBadge'
import { RevisionDrilldownPanel } from '@/components/ui/RevisionDrilldownPanel'
import { useRevisions, byRecord } from '@/hooks/useRevisions'
import { CatalogReleaseCheck } from '@/components/ui/CatalogReleaseCheck'
import { OptionalSection } from '@/components/ui/OptionalSection'
import { lazyWithRetry } from '@/utils/lazyWithRetry'

// Its own chunk, never a static import (see ProductMaintainers.tsx): the import() stays written out
// here so this view's chunk is the one the build makes wait for it.
const ProductMaintainers = lazyWithRetry(() => import('./ProductMaintainers'))

const CERT_COVERAGE_ORDER = ['FIPS 140-3', 'ACVP', 'Common Criteria', 'PSA Certified']

export function ProductDetail({
  product,
  readOnly = false,
}: {
  product: SoftwareItem
  readOnly?: boolean
}) {
  const certs = getCertsForProduct(product.productId, product.softwareName)
  // ADDED (Bug 2 remediation): the CPE/PURL cross-reference join (~915 + 800
  // rows, keyed by softwareName like certsByProduct) was loaded and used for
  // CBOM export + CVE matching elsewhere, but never rendered as a link
  // anywhere in src/components/Migrate. Only surface rows with a real match
  // (never `not_found`) so this never links out with an empty href.
  const cpe = cpeByProduct.get(product.productId) ?? cpeByProduct.get(product.softwareName)
  const hasCpe = !!cpe && (cpe.status === 'matched' || cpe.status === 'partial') && !!cpe.nvdUrl
  const purl = purlByProduct.get(product.productId) ?? purlByProduct.get(product.softwareName)
  const hasPurl = !!purl && purl.status === 'matched' && !!purl.registryUrl
  // A project page beside the product (its test suite, SDK, ...). Read from its own
  // columns: never the package identifier above, never a fallback for it.
  const relatedResource = getRelatedResource(product.productId, product.softwareName)
  // Certificates that say what they cover (module, platform, release), in the order the
  // badges list them. A certificate with nothing recorded adds no line.
  const coverageRows = certs
    .map((cert) => ({
      cert,
      coverage: certCoverageText(cert, product.latestVersion),
    }))
    .filter((row) => row.coverage.covers || row.coverage.sentence)
    .sort(
      (a, b) =>
        CERT_COVERAGE_ORDER.indexOf(a.cert.certType) -
          CERT_COVERAGE_ORDER.indexOf(b.cert.certType) ||
        (a.cert.certDate < b.cert.certDate ? 1 : a.cert.certDate > b.cert.certDate ? -1 : 0)
    )
  const roadmaps = product.vendorId ? (roadmapByVendorId.get(product.vendorId) ?? []) : []
  const vendorEnrichments = product.vendorId
    ? (enrichmentByVendorId.get(product.vendorId) ?? [])
    : []
  const vendor = product.vendorId ? vendorMap.get(product.vendorId) : undefined
  const { revisions } = useRevisions()
  const [drilldownOpen, setDrilldownOpen] = useState(false)

  // The pqcSupport string carries the concise capability detail
  // (e.g. "Yes (ACVP: ML-DSA, ML-KEM, SLH-DSA)"). Strip the leading Yes/No.
  const supportDetail = (product.pqcSupport || '')
    .replace(/^\s*(yes|no|partial|psk)\b[\s:,-]*/i, '')
    .replace(/^\(|\)$/g, '')
    .trim()

  // Holds a certificate, but the certificate does not cover PQC. Read from the
  // catalogue columns rather than parsed out of pqcSupport: a substring search
  // over the prose cannot tell a claim from its denial, which is exactly how
  // "No (CMVP certificate #5038 … contains no ML-KEM)" used to read as a claim.
  const classicalOnly = product.hasCertification === 'yes' && product.pqcCertified === 'no'

  // Relies on a validated module it embeds, but holds no certificate itself —
  // a cloud KMS whose HSM is FIPS-validated, a service built on a validated
  // library. The certificate is real; it is just not this product's. Saying
  // "unknown" would hide a known fact, and saying "yes" would claim a
  // validation the product does not have — the validation-boundary confusion
  // the certification learning module exists to teach.
  const componentOnly = product.hasCertification === 'component'

  // FIPS 140-3 track stages (2026-09-26). CAVP algorithm validation is the
  // PREREQUISITE for a FIPS 140-3 certificate, not the certificate — NIST: a
  // product "does not meet the FIPS 140 module validation requirements by
  // simply ... acquiring validations for each of the implemented algorithms".
  // "In progress" only when NIST lists the module as Modules In Process / IUT.
  const cavpOnly = product.hasCertification === 'cavp'
  const fipsInProgress = product.hasCertification === 'in_progress'
  // Certified, but the PQC algorithms are only CAVP-validated and not in the
  // module certificate — the Thales Luna K7 case (A7358).
  const pqcCavpOnly =
    (product.hasCertification === 'yes' || product.hasCertification === 'component') &&
    product.pqcCertified === 'cavp'
  const hasStageNote = cavpOnly || fipsInProgress || pqcCavpOnly

  const verification = productVerificationBadge(product)
  const hasHybrid = hybridSupportBadges(product).length > 0
  const hasMtc = mtcSupportBadges(product).length > 0
  // Other rows of the same product line (family_id) — releases, editions or
  // certified configurations — so five rows of one product read as one line.
  const familyMembers = product.familyId
    ? softwareData.filter(
        (p) => p.familyId === product.familyId && p.productId !== product.productId
      )
    : []

  // ADDED (Bug 2 remediation): learningModules was curated on 749/907 catalog
  // rows (semicolon-separated module ids, e.g. "tls-basics;hybrid-crypto")
  // but never rendered anywhere in src/components/Migrate — zero <Link>
  // elements existed in this directory. Every id here is verified to resolve
  // to a real MODULE_CATALOG entry (see migrateData.ts's row.learning_modules
  // sourcing), so this is a safe, real /learn/<id> deep link, not a guess.
  // open_source_maintainers was loaded by nothing and shown nowhere before 2026-10-03.
  const hasMaintainers = (product.openSourceMaintainers?.length ?? 0) > 0

  const learningModuleIds = (product.learningModules || '')
    .split(';')
    .map((id) => id.trim())
    .filter(Boolean)

  return (
    <div className="flex flex-col gap-3 border-t border-border bg-muted/20 px-3 py-3 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <span className="type-eyebrow font-extrabold text-heading">Verification status</span>
        <Chip family="evidence" word={verification.word} title={verification.title} />
        {product.lastVerifiedDate && (
          <span className="type-small text-muted-foreground">
            evidence fetched {product.lastVerifiedDate}
          </span>
        )}
        <TrustScoreBadge resourceType="migrate" resourceId={product.productId} size="sm" />
        {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
        <span onClick={(e) => e.stopPropagation()}>
          <ReviewedBadge
            domain="migrate"
            entityId={product.productId}
            showUnreviewed={false}
            onOpenDrilldown={() => setDrilldownOpen(true)}
          />
        </span>
        {drilldownOpen && (
          // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
          <div onClick={(e) => e.stopPropagation()}>
            <RevisionDrilldownPanel
              domain="migrate"
              entityId={product.productId}
              entityLabel={product.softwareName}
              revisions={byRecord(revisions, 'migrate', product.productId)}
              onClose={() => setDrilldownOpen(false)}
            />
          </div>
        )}
      </div>

      <div>
        <p className="type-eyebrow mb-1 font-extrabold text-heading">PQC capabilities</p>
        {supportDetail && <p className="font-medium text-foreground">{supportDetail}</p>}
        {product.pqcCapabilityDescription && (
          <p className="mt-0.5 leading-relaxed text-foreground/80">
            {product.pqcCapabilityDescription}
          </p>
        )}
        {!supportDetail && !product.pqcCapabilityDescription && (
          <p className="italic text-muted-foreground">
            No PQC capability details documented for this product.
          </p>
        )}
        {hasHybrid && (
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5" data-testid="hybrid-support">
            <span className="type-small text-muted-foreground">Hybrid support:</span>
            <HybridSupportBadges product={product} />
          </div>
        )}
        {hasMtc && (
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5" data-testid="mtc-support">
            <span className="text-[11px] text-muted-foreground">Merkle Tree Certificates:</span>
            <MtcSupportBadges product={product} />
          </div>
        )}
      </div>

      {(product.latestVersion || product.releaseDate || familyMembers.length > 0) && (
        <div>
          <p className="type-eyebrow mb-1 font-extrabold text-heading">Release</p>
          {(product.latestVersion || product.releaseDate) && (
            <p className="text-foreground/80">
              {product.latestVersion && <>Latest version recorded: {product.latestVersion}</>}
              {product.latestVersion && product.releaseDate && ' · '}
              {product.releaseDate && <>released {product.releaseDate}</>}
            </p>
          )}
          {!readOnly && product.latestVersion?.trim() && (
            <CatalogReleaseCheck key={product.productId} version={product.latestVersion} />
          )}
          {familyMembers.length > 0 && (
            <p className="mt-0.5 text-muted-foreground">
              Same product line: {familyMembers.map((m) => m.softwareName).join(' · ')}
            </p>
          )}
        </div>
      )}

      {product.license && (
        <div>
          <p className="type-eyebrow mb-1 font-extrabold text-heading">License and distribution</p>
          <p className="leading-relaxed text-foreground/80">{product.license}</p>
        </div>
      )}

      {(certs.length > 0 ||
        classicalOnly ||
        componentOnly ||
        hasStageNote ||
        product.fipsValidated) && (
        <div>
          <p className="type-eyebrow mb-1 font-extrabold text-heading">Certifications</p>
          {certs.length > 0 && <CertBadges certs={certs} />}
          {product.fipsValidated && (
            <div className="mt-2">
              <p className="font-medium text-foreground">Recorded module-validation scope</p>
              <p className="mt-0.5 leading-relaxed text-foreground/80">{product.fipsValidated}</p>
            </div>
          )}
          {coverageRows.length > 0 && (
            <ul
              aria-label="What each certificate covers"
              data-testid="cert-coverage"
              className="mt-2 space-y-1.5"
            >
              {coverageRows.map(({ cert, coverage }) => (
                <li
                  key={`${cert.certType}|${cert.certId}|${cert.certDate}|${cert.certLink}`}
                  className="text-foreground/80"
                >
                  <span className="font-medium text-foreground">
                    {cert.certType}
                    {cert.certId ? ` #${cert.certId}` : ''}
                  </span>
                  {coverage.covers && <>: {coverage.covers}</>}
                  {coverage.sentence && (
                    <span
                      data-testid="cert-coverage-sentence"
                      className={`mt-0.5 flex items-start gap-1.5 ${
                        coverage.limited ? 'text-status-warning' : 'text-muted-foreground'
                      }`}
                    >
                      {coverage.limited ? (
                        <AlertTriangle size={12} className="mt-0.5 shrink-0" aria-hidden />
                      ) : (
                        <Info size={12} className="mt-0.5 shrink-0" aria-hidden />
                      )}
                      {coverage.sentence}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
          {/*
           * The distinction a certificate badge alone cannot make: this product
           * IS validated, and the validation does not cover PQC. 11 active
           * catalogue products are in that position. Before `pqcCertified`
           * existed the verdict lived only in the prose of `pqcSupport`, so a
           * reader seeing a FIPS 140-3 badge had no way to tell it apart from
           * one covering ML-KEM — which is the misreading this whole column
           * pair was added to stop.
           */}
          {classicalOnly && (
            <p
              data-testid="classical-only-note"
              className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-status-warning/10 px-2 py-1 text-xs text-status-warning"
            >
              <AlertTriangle size={12} aria-hidden />
              Validated for classical algorithms only — this certification does not cover PQC
            </p>
          )}
          {componentOnly && (
            <p
              data-testid="component-only-note"
              className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-status-info/10 px-2 py-1 text-xs text-status-info"
            >
              <Info size={12} aria-hidden />
              Uses a validated module inside — the product itself holds no certificate
            </p>
          )}
          {cavpOnly && (
            <p
              data-testid="cavp-only-note"
              className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-status-info/10 px-2 py-1 text-xs text-status-info"
            >
              <Info size={12} aria-hidden />
              Algorithms validated (CAVP) — the prerequisite for FIPS 140-3, not a certificate
            </p>
          )}
          {fipsInProgress && (
            <p
              data-testid="fips-in-progress-note"
              className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-status-info/10 px-2 py-1 text-xs text-status-info"
            >
              <Info size={12} aria-hidden />
              FIPS 140-3 in progress — listed by NIST as a module in process
            </p>
          )}
          {pqcCavpOnly && (
            <p
              data-testid="pqc-cavp-only-note"
              className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-status-warning/10 px-2 py-1 text-xs text-status-warning"
            >
              <AlertTriangle size={12} aria-hidden />
              PQC algorithms are CAVP-validated only — not yet covered by a FIPS 140-3 certificate
            </p>
          )}
        </div>
      )}

      {(hasCpe || hasPurl) && (
        <div>
          <p className="type-eyebrow mb-1 font-extrabold text-heading">Identifiers</p>
          <div className="flex flex-wrap items-center gap-3">
            {hasCpe && (
              <a
                href={cpe!.nvdUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={cpe!.cpeUri}
                className="inline-flex items-center gap-1 text-primary hover:underline"
              >
                <ExternalLink size={12} aria-hidden /> CPE: {cpe!.cpeUri}
              </a>
            )}
            {hasPurl && (
              <a
                href={purl!.registryUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={purl!.purl}
                className="inline-flex items-center gap-1 text-primary hover:underline"
              >
                <ExternalLink size={12} aria-hidden /> PURL: {purl!.purl}
              </a>
            )}
          </div>
        </div>
      )}

      {relatedResource && (
        <div>
          <p
            id={`related-resources-${product.productId}`}
            className="type-eyebrow mb-1 font-extrabold text-heading"
          >
            Related resources
          </p>
          <ul aria-labelledby={`related-resources-${product.productId}`}>
            <li>
              <a
                href={relatedResource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 break-all text-primary hover:underline"
              >
                <ExternalLink size={12} className="shrink-0" aria-hidden />
                {relatedResource.kindLabel
                  ? `${relatedResource.kindLabel}: ${relatedResource.name}`
                  : relatedResource.name}
              </a>
            </li>
          </ul>
        </div>
      )}

      {hasMaintainers && (
        // A side list must not take the product view down if its chunk cannot be loaded.
        <OptionalSection>
          <Suspense fallback={<div aria-hidden="true" className="min-h-10" />}>
            <ProductMaintainers product={product} variant="desktop" />
          </Suspense>
        </OptionalSection>
      )}

      {learningModuleIds.length > 0 && (
        <div>
          <p className="type-eyebrow mb-1 font-extrabold text-heading">Learn this</p>
          <ul className="flex flex-wrap gap-1.5">
            {learningModuleIds.map((id) => (
              <li key={id}>
                <Link
                  to={`/learn/${id}`}
                  className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2 py-0.5 type-small text-primary hover:underline"
                >
                  <BookOpen size={11} aria-hidden />
                  {MODULE_CATALOG[id]?.title ?? id}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <EvidenceWarnings flags={product.evidenceFlags} />

      {roadmaps.length > 0
        ? roadmaps.map((r) => (
            <VendorRoadmapPanel
              key={r.compositeId}
              roadmap={r}
              enrichment={enrichmentForRoadmap(r.vendorId, r.roadmapUrl)}
              crossSource={crossSourceEnrichmentForRoadmap(r.vendorId, r.roadmapUrl)}
            />
          ))
        : vendorEnrichments.length > 0 && (
            <VendorRoadmapPanel roadmap={undefined} enrichment={vendorEnrichments[0]} />
          )}

      <div className="flex flex-wrap items-center gap-3">
        {vendor?.website && (
          <a
            href={vendor.website}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-primary hover:underline"
          >
            <ExternalLink size={12} aria-hidden /> {vendor.vendorDisplayName || 'Vendor'}
          </a>
        )}
        {product.repositoryUrl &&
          !sameResourceAddress(product.repositoryUrl, relatedResource?.url) && (
            <a
              href={product.repositoryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-primary hover:underline"
            >
              <ExternalLink size={12} aria-hidden /> Repository
            </a>
          )}
        {product.proofUrl && (
          <a
            href={product.proofUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-status-success hover:underline"
          >
            <FileText size={12} aria-hidden /> {readOnly ? 'Historical source' : 'Validation proof'}
            {product.proofPublicationDate ? ` (${product.proofPublicationDate})` : ''}
          </a>
        )}
        {product.productBriefUrl && (
          <a
            href={product.productBriefUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-primary hover:underline"
          >
            <Newspaper size={12} aria-hidden /> Product Brief
          </a>
        )}
        {product.userManualUrl && (
          <a
            href={product.userManualUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-primary hover:underline"
          >
            <BookText size={12} aria-hidden /> User Manual
          </a>
        )}
      </div>

      {product.proofRelevantInfo && (
        <p className="rounded-md border border-border bg-card p-2 leading-relaxed text-muted-foreground">
          {product.proofRelevantInfo}
        </p>
      )}

      {!readOnly && (
        <div className="flex items-center gap-1 border-t border-border pt-2">
          <EndorseButton
            endorseUrl={buildEndorsementUrl({
              category: 'pqc-tool-endorsement',
              title: `Endorse: ${product.softwareName}`,
              resourceType: 'Product',
              resourceId: product.softwareName,
              resourceDetails: [
                `**Product:** ${product.softwareName}`,
                vendor?.vendorDisplayName ? `**Vendor:** ${vendor.vendorDisplayName}` : '',
                product.pqcSupport ? `**PQC support:** ${product.pqcSupport}` : '',
              ]
                .filter(Boolean)
                .join('\n'),
              pageUrl: `/migrate?open=${encodeURIComponent(product.productId || product.softwareName)}`,
            })}
            resourceLabel={product.softwareName}
            resourceType="Product"
            variant="text"
          />
          <FlagButton
            flagUrl={buildFlagUrl({
              category: 'pqc-tool-endorsement',
              title: `Flag: ${product.softwareName}`,
              resourceType: 'Product',
              resourceId: product.softwareName,
              resourceDetails: [
                `**Product:** ${product.softwareName}`,
                vendor?.vendorDisplayName ? `**Vendor:** ${vendor.vendorDisplayName}` : '',
                product.pqcSupport ? `**PQC support:** ${product.pqcSupport}` : '',
              ]
                .filter(Boolean)
                .join('\n'),
              pageUrl: `/migrate?open=${encodeURIComponent(product.productId || product.softwareName)}`,
            })}
            resourceLabel={product.softwareName}
            resourceType="Product"
            variant="text"
          />
          {/* PR 4: the top-bar Share can carry the plan token, so the open row
            carries its own clean link — just this product. */}
          <ItemShareButton
            title={itemShareTitle(product.softwareName)}
            path={`/migrate?open=${encodeURIComponent(product.productId || product.softwareName)}`}
          />
        </div>
      )}
    </div>
  )
}
