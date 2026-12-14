// SPDX-License-Identifier: AGPL-3.0-only
import { type ReactNode } from 'react'
import { Link, useInRouterContext } from 'react-router'
import { ExternalLink, FileText } from 'lucide-react'
import { Expander, RecordViewer, type ViewerFact, type ViewerRecord } from '@/components/grammar'
import type { ComplianceRecord, EsvEntropyClaim } from './types'
import { resolveCavpParameterSets } from './cavpParameterSets'
import clsx from 'clsx'
import {
  cavpValidationUrl,
  EMPTY_ENTROPY_INDEX,
  euccEnisaListing,
  formatIsoDate,
  isFipsSunsetPassed,
  isPqcApplicable,
  isSecurityTargetType,
  NOT_ON_ENISA_LIST_LABEL,
  pqcCoverageState,
  pqcUnknownReason,
  pqcEvidenceLabel,
  pqcNames,
  recordPath,
  recordTypeDescription,
  recordTypeLabel,
  safeHttpUrl,
  schemeCertificateId,
  SUNSET_PASSED_LABEL,
  type EntropyIndex,
} from './recordSemantics'
import { useAskAssistant } from '@/hooks/useAskAssistant'
import { buildRecordEndorsementUrl, buildRecordFlagUrl, recordLabel } from './complianceEndorsement'
import { EnisaCertificateLink } from './EnisaCertificateLink'
import { certificateTag } from './certRecordLinks'
import { certificateAssistantQuestion } from './certificateAssistantQuestion'
import { loadKnowledgeReader } from '@/services/knowledge/knowledgeReader'
import { copyAddress, useViewerFeedback } from './useViewerFeedback'

interface CertificateViewerHostProps {
  isOpen: boolean
  onClose: () => void
  record: ComplianceRecord | null
  /** Which modules name which entropy certificate (links between FIPS 140-3 and ESV records). */
  entropy?: EntropyIndex
}

const FieldLabel = ({ children }: { children: ReactNode }) => (
  <h4 className="type-eyebrow">{children}</h4>
)

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="space-y-1">
    <FieldLabel>{label}</FieldLabel>
    <div className="type-small whitespace-normal break-words">{children}</div>
  </div>
)

const ExtLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-1 text-primary hover:underline"
  >
    {children}
    <ExternalLink size={10} className="shrink-0 opacity-60" aria-hidden="true" />
  </a>
)

/** A link to another record: in-app when there is a router (the page), a plain link otherwise. */
const RecordLink = ({ to, children }: { to: string; children: ReactNode }) => {
  const inRouter = useInRouterContext()
  const cls = 'inline-flex items-center gap-1 text-primary hover:underline'
  return inRouter ? (
    <Link to={to} className={cls}>
      {children}
    </Link>
  ) : (
    <a href={to} className={cls}>
      {children}
    </a>
  )
}

/**
 * FIPS 140-3: the entropy certificates the module's Security Policy names. A number links to
 * its ESV record only when that record is in the snapshot.
 */
const FipsEntropyCertificates = ({
  record,
  entropy,
}: {
  record: ComplianceRecord
  entropy: EntropyIndex
}) => {
  const ids = record.entropyCertificates ?? []
  if (ids.length === 0) return null
  const src = record.entropyCertificatesSource
  return (
    <div className="space-y-1" data-testid="fips-entropy-certificates">
      <FieldLabel>Entropy certificates (Security Policy)</FieldLabel>
      <ul className="space-y-0.5 text-xs">
        {ids.map((id) => {
          const esv = entropy.esv.get(id)
          return (
            <li key={id} className="flex flex-wrap items-baseline gap-x-2">
              {esv ? (
                <RecordLink to={recordPath(esv)}>
                  <span className="font-mono">{id}</span>
                </RecordLink>
              ) : (
                <>
                  <span className="font-mono text-foreground">{id}</span>
                  <Expander compact title="Why?">
                    Not in this snapshot's list of NIST entropy source validations
                  </Expander>
                </>
              )}
              {esv ? (
                <span className="text-muted-foreground">
                  {esv.productName} · {esv.vendor}
                </span>
              ) : (
                <span className="text-muted-foreground">not in this snapshot&apos;s ESV list</span>
              )}
            </li>
          )
        })}
      </ul>
      {src && (
        <p className="text-xs text-muted-foreground">
          Named in the module&apos;s own Security Policy ({src.table}, PDF page {src.page}):{' '}
          <ExtLink href={src.policyUrl}>Security Policy (PDF)</ExtLink>
        </p>
      )}
    </div>
  )
}

/**
 * EUCC: a certificate ENISA lists as withdrawn. The sentence is ENISA's own, verbatim; a
 * replacement is shown only when ENISA names one. Nothing is shown for a record with neither.
 */
const EuccWithdrawal = ({ record }: { record: ComplianceRecord }) => {
  const note = record.euccWithdrawalNote?.trim()
  const replacedBy = record.euccReplacedBy?.trim()
  if (record.type !== 'EUCC' || (!note && !replacedBy)) return null
  const replacedByUrl = safeHttpUrl(replacedBy)
  return (
    <div
      className="space-y-2 rounded-2xl border border-border bg-muted/40 p-3"
      data-testid="eucc-withdrawal"
    >
      <FieldLabel>Withdrawn</FieldLabel>
      {note && <p className="text-sm text-foreground whitespace-normal break-words">{note}</p>}
      {replacedBy && (
        <Field label="Replaced by">
          {replacedByUrl ? <ExtLink href={replacedByUrl}>{replacedBy}</ExtLink> : replacedBy}
        </Field>
      )}
      <p className="text-xs text-muted-foreground">Stated by ENISA.</p>
    </div>
  )
}

/** FIPS 140-3: what the NIST CMVP certificate page states. */
const FipsDetails = ({ record, entropy }: { record: ComplianceRecord; entropy: EntropyIndex }) => {
  const observed = formatIsoDate(record.cmvpDetailsFetchedAt)
  const sunset = formatIsoDate(record.sunsetDate ?? undefined)
  const algos = record.cmvpApprovedAlgorithms ?? []
  const envs = record.operationalEnvironments ?? []
  return (
    <div className="space-y-3 pt-2 border-t border-border" data-testid="fips-details">
      <FieldLabel>NIST CMVP certificate</FieldLabel>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {record.cmvpStandard && <Field label="Standard">{record.cmvpStandard}</Field>}
        <Field label="Status">
          {record.cmvpStatus || record.status || 'Not stated'}
          {isFipsSunsetPassed(record) && (
            <span className="block text-xs text-muted-foreground" data-testid="fips-sunset-passed">
              {SUNSET_PASSED_LABEL}
            </span>
          )}
          {observed && (
            <span className="block text-xs text-muted-foreground">status observed {observed}</span>
          )}
        </Field>
        {record.cmvpHistoricalReason && (
          <Field label="Historical reason">{record.cmvpHistoricalReason}</Field>
        )}
        {sunset && <Field label="Sunset date">{sunset}</Field>}
        {record.overallLevel != null && (
          <Field label="Overall level">{String(record.overallLevel)}</Field>
        )}
        {record.moduleType && <Field label="Module type">{record.moduleType}</Field>}
        {record.embodiment && <Field label="Embodiment">{record.embodiment}</Field>}
        {record.caveat && <Field label="Caveat">{record.caveat}</Field>}
        {envs.length > 0 && (
          <Field label="Operational environments">
            <ul className="list-disc pl-4 text-xs">
              {envs.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </Field>
        )}
      </div>
      <FipsEntropyCertificates record={record} entropy={entropy} />
      {algos.length > 0 && (
        <div className="space-y-1">
          <FieldLabel>Approved Algorithms (certificate page)</FieldLabel>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1 text-xs">
            {algos.map((a, i) => (
              <li key={`${a.name}-${i}`} className="flex flex-wrap items-baseline gap-1">
                <span className="text-foreground">{a.name}</span>
                {(a.cavpRefs ?? []).map((ref) => (
                  <ExtLink key={ref} href={cavpValidationUrl(ref)}>
                    <span className="font-mono">{ref}</span>
                  </ExtLink>
                ))}
              </li>
            ))}
          </ul>
        </div>
      )}
      {record.link && <ExtLink href={record.link}>NIST CMVP certificate #{record.id}</ExtLink>}
    </div>
  )
}

/** NIST CAVP: what the validation details page states. */
const CavpDetails = ({ record }: { record: ComplianceRecord }) => {
  const firstValidated = formatIsoDate(record.cavpFirstValidated)
  const caps = record.cavpCapabilities ?? []
  const productUrl = record.cavpProductUrl || record.link
  return (
    <div className="space-y-3 pt-2 border-t border-border" data-testid="cavp-details">
      <FieldLabel>NIST CAVP algorithm validation</FieldLabel>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {firstValidated && <Field label="First validated">{firstValidated}</Field>}
        {record.cavpImplementationVersion && (
          <Field label="Implementation version">{record.cavpImplementationVersion}</Field>
        )}
        {record.cavpImplementationType && (
          <Field label="Implementation type">{record.cavpImplementationType}</Field>
        )}
      </div>
      {caps.length > 0 && (
        <div className="space-y-1">
          <FieldLabel>Capabilities</FieldLabel>
          <div className="overflow-x-auto rounded border border-border">
            <table className="w-full text-xs">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-2 py-1 text-left font-semibold">Algorithm</th>
                  <th className="px-2 py-1 text-left font-semibold">Parameter sets</th>
                  <th className="px-2 py-1 text-left font-semibold">Functions</th>
                  <th className="px-2 py-1 text-left font-semibold">Operating environment</th>
                </tr>
              </thead>
              <tbody>
                {caps.map((c, i) => {
                  const capturedDetails = c.details ?? []
                  // Keep each source row's parameters with its operation/environment.
                  // Do not infer a set from a family name, bit count or another row.
                  const parameterText = resolveCavpParameterSets(c).join(', ')
                  return (
                    <tr key={`${c.algorithm}-${i}`} className="border-t border-border align-top">
                      <td className="px-2 py-1 text-foreground">{c.algorithm}</td>
                      <td className="px-2 py-1">
                        <span>{parameterText || '—'}</span>
                        {(c.parameterSets ?? []).length === 0 && parameterText.length > 0 && (
                          <p className="mt-1 type-small text-muted-foreground">
                            From captured capability details
                          </p>
                        )}
                        {capturedDetails.length > 0 && (
                          <Expander compact title="Captured capability details" className="mt-1">
                            <ul className="mt-1 space-y-1">
                              {capturedDetails.map((detail, index) => (
                                <li key={index}>{detail}</li>
                              ))}
                            </ul>
                          </Expander>
                        )}
                      </td>
                      <td className="px-2 py-1">{(c.functions ?? []).join(', ') || '—'}</td>
                      <td className="px-2 py-1">{c.operatingEnvironment || '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {productUrl && <ExtLink href={productUrl}>NIST CAVP product page</ExtLink>}
    </div>
  )
}

const claimFacts = (c: EsvEntropyClaim): string[] =>
  [
    c.bitsOfEntropyPerOutput && `Bits of entropy per output: ${c.bitsOfEntropyPerOutput}`,
    c.outputSizeBits && `Output size: ${c.outputSizeBits} bits`,
    c.entropyPerSample && `Entropy per sample: ${c.entropyPerSample}`,
    c.sampleSize && `Sample size: ${c.sampleSize}`,
    c.statedAs,
  ].filter((x): x is string => !!x)

/**
 * NIST entropy source validation: what the certificate page states. The page does not say
 * whether the source is hardware or software — only whether its noise source is physical.
 */
const EsvDetails = ({ record, entropy }: { record: ComplianceRecord; entropy: EntropyIndex }) => {
  const claims = record.esvEntropyClaims ?? []
  const modules = entropy.usedBy.get(record.id) ?? []
  const history = record.esvValidationHistory ?? []
  const first = formatIsoDate(record.esvFirstValidated)
  const observed = formatIsoDate(record.esvDetailsFetchedAt ?? record.esvListObservedAt)
  return (
    <div className="space-y-3 pt-2 border-t border-border" data-testid="esv-details">
      <FieldLabel>NIST entropy source validation</FieldLabel>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {record.esvStandard && <Field label="Standard">{record.esvStandard}</Field>}
        {record.esvVersion && <Field label="Version">{record.esvVersion}</Field>}
        {record.esvNoiseSourceClassification && (
          <Field label="Noise source">
            {record.esvNoiseSourceClassification}
            <span className="block text-xs text-muted-foreground">NIST&apos;s classification</span>
          </Field>
        )}
        {record.esvReuseStatus && <Field label="Reuse status">{record.esvReuseStatus}</Field>}
        {first && <Field label="First validated">{first}</Field>}
        {observed && (
          <Field label="Page read">
            {observed}
            {!record.esvDetailsFetchedAt && (
              <span className="block text-xs text-muted-foreground">
                list entry only — the certificate page could not be read
              </span>
            )}
          </Field>
        )}
      </div>
      {record.esvDescription && record.esvDescription !== record.productName && (
        <Field label="Description">{record.esvDescription}</Field>
      )}
      {claims.length > 0 && (
        <div className="space-y-2">
          <FieldLabel>Entropy claims (certificate page)</FieldLabel>
          {claims.map((c, i) => {
            const envs = c.operatingEnvironments ?? []
            const comps = c.conditioningComponents ?? []
            return (
              <div key={i} className="rounded border border-border p-2 space-y-1.5 text-xs">
                <p className="text-foreground">{claimFacts(c).join(' · ') || '—'}</p>
                {comps.length > 0 && (
                  <p className="flex flex-wrap items-baseline gap-x-2 text-muted-foreground">
                    <span>Vetted conditioning component:</span>
                    {comps.map((k, n) =>
                      k.url ? (
                        <ExtLink key={`${k.cavp}-${n}`} href={k.url}>
                          <span className="font-mono">{k.cavp}</span>
                          {k.algorithm ? ` (${k.algorithm})` : ''}
                        </ExtLink>
                      ) : (
                        <span key={n}>{k.text ?? k.cavp}</span>
                      )
                    )}
                  </p>
                )}
                {envs.length > 0 && (
                  <Expander
                    compact
                    title={`${envs.length} operating environment${envs.length === 1 ? '' : 's'}`}
                  >
                    <ul className="mt-1 list-disc pl-4">
                      {envs.map((e) => (
                        <li key={e}>{e}</li>
                      ))}
                    </ul>
                  </Expander>
                )}
              </div>
            )
          })}
        </div>
      )}
      {history.length > 0 && (
        <div className="space-y-1">
          <FieldLabel>Validation history</FieldLabel>
          <ul className="text-xs space-y-0.5">
            {history.map((h, i) => (
              <li key={`${h.date}-${i}`}>
                <span className="font-mono">{h.date}</span>
                <span className="text-muted-foreground"> — {h.lab}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="space-y-1" data-testid="esv-used-by">
        <FieldLabel>Relied on by FIPS 140-3 modules</FieldLabel>
        {modules.length > 0 ? (
          <ul className="space-y-0.5 text-xs">
            {modules.map((m) => (
              <li key={m.id} className="flex flex-wrap items-baseline gap-x-2">
                <RecordLink to={recordPath(m)}>
                  <span className="font-mono">#{m.id}</span>
                </RecordLink>
                <span className="text-foreground">{m.productName}</span>
                <span className="text-muted-foreground">
                  {[m.vendor, m.certificationLevel, m.status].filter(Boolean).join(' · ')}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-muted-foreground">
            No module in this snapshot names this certificate yet. Security Policies are read only
            for modules whose certificate lists a PQC algorithm, so this does not mean no module
            uses it.
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          Read from each module&apos;s own Security Policy table, never matched by vendor name.
        </p>
      </div>
      {record.link && <ExtLink href={record.link}>NIST entropy certificate {record.id}</ExtLink>}
    </div>
  )
}

const PqcSection = ({ record }: { record: ComplianceRecord }) => {
  // An entropy certificate says nothing about PQC: no "unknown", no "none" — nothing to show.
  if (!isPqcApplicable(record.type)) return null
  const state = pqcCoverageState(record.pqcCoverage)
  const fromSt = isSecurityTargetType(record.type)
  if (state === 'none') return null
  if (state === 'not-read') {
    return (
      <div className="space-y-1">
        <FieldLabel>PQC mechanisms</FieldLabel>
        <p className="text-sm text-muted-foreground italic">
          {pqcUnknownReason(record) === 'source-lists-none'
            ? 'Unknown — NIST publishes this certificate page without an Approved Algorithms list, so it does not say which algorithms the module approves.'
            : record.type === 'FIPS 140-3'
              ? "Unknown — the certificate page's Approved Algorithms list could not be read."
              : 'Unknown — the source page could not be read.'}
        </p>
      </div>
    )
  }
  const names = pqcNames(record.pqcCoverage)
  return (
    <div className="space-y-1">
      <h4 className={clsx('type-eyebrow', fromSt && 'text-muted-foreground')}>
        {state === 'named'
          ? `PQC — ${pqcEvidenceLabel(record.type).toLowerCase()}`
          : 'PQC mechanisms'}
      </h4>
      <p className="text-sm text-foreground">
        {typeof record.pqcCoverage === 'boolean'
          ? 'PQC indicated (no algorithm names recorded).'
          : names.length > 0
            ? names.join(', ')
            : String(record.pqcCoverage)}
      </p>
      {fromSt && state === 'named' && (
        <p className="text-xs text-muted-foreground">
          A claim in the evaluated Security Target, not a validation of PQC support.
          {record.securityTargetUrls?.[0] && (
            <>
              {' '}
              <ExtLink href={record.securityTargetUrls[0]}>Open the Security Target</ExtLink>
            </>
          )}
        </p>
      )}
    </div>
  )
}

/** The documents a record links: certification reports, security targets and the rest. */
function Documentation({ record }: { record: ComplianceRecord }) {
  if (!record.certificationReportUrls && !record.securityTargetUrls && !record.additionalDocuments)
    return null
  const docs = [
    ...(record.certificationReportUrls ?? []).map((url, i) => ({
      key: `report-${i}`,
      url,
      name: `Certification Report ${i + 1}`,
    })),
    ...(record.securityTargetUrls ?? []).map((url, i) => ({
      key: `target-${i}`,
      url,
      name: `Security Target ${i + 1}`,
    })),
    ...(record.additionalDocuments ?? []).map((doc, i) => ({
      key: `doc-${i}`,
      url: doc.url,
      name: doc.name,
    })),
  ]
  return (
    <div className="space-y-3 pt-2 border-t border-border">
      <FieldLabel>Documentation</FieldLabel>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {docs.map((d) => (
          <li key={d.key}>
            <a
              href={d.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-2xl border border-border p-2 type-small text-primary-legible"
            >
              <FileText size={14} className="shrink-0" aria-hidden="true" />
              <span className="min-w-0 flex-1 break-words">{d.name}</span>
              <ExternalLink size={10} className="shrink-0 opacity-50" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Official sources that disagree: both are shown, neither is chosen. */
function SourceConflicts({ record }: { record: ComplianceRecord }) {
  if (!record.sourceConflicts?.length) return null
  return (
    <>
      {record.sourceConflicts.map((conflict) => (
        <div
          key={conflict.field}
          className="space-y-1.5 rounded-2xl border border-border bg-muted p-3"
        >
          <FieldLabel>Official sources disagree</FieldLabel>
          <ul className="space-y-1">
            {conflict.values.map((v) => (
              <li key={v.source} className="type-small break-words">
                <span className="font-semibold">{v.value}</span>
                <span className="text-muted-foreground"> — </span>
                {v.url ? (
                  <a
                    href={v.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-legible underline underline-offset-2"
                  >
                    {v.source}
                  </a>
                ) : (
                  <span className="text-muted-foreground">{v.source}</span>
                )}
              </li>
            ))}
          </ul>
          {conflict.note && <p className="type-small text-muted-foreground">{conflict.note}</p>}
        </div>
      ))}
    </>
  )
}

/** The link to the official page of the record, worded for the kind of record. */
const officialLinkLabel = (record: ComplianceRecord): string =>
  record.link.includes('?expand#')
    ? 'View Product Details'
    : record.type === 'FIPS 140-3'
      ? 'View the NIST CMVP certificate page'
      : record.type === 'ACVP'
        ? 'View the NIST CAVP validation page'
        : record.type === 'ESV'
          ? 'View the NIST entropy certificate page'
          : 'View Official Record Source'

/** The question the Assistant is asked about a record. */
/**
 * Opens one certification record (FIPS 140-3, CAVP, ESV, Common Criteria, EUCC, CSPN) in the one
 * record viewer. The type's own detail (what the certificate page states, the PQC evidence, the
 * documents) goes in the viewer's detail slot (V6); where the record comes from goes in
 * "Source & trust" (V7). The viewer supplies the header, the actions and Esc.
 */
export const CertificateViewerHost = ({
  isOpen,
  onClose,
  record,
  entropy = EMPTY_ENTROPY_INDEX,
}: CertificateViewerHostProps) => {
  if (!isOpen || !record) return null
  return <OpenCertificate key={record.id} record={record} entropy={entropy} onClose={onClose} />
}

function OpenCertificate({
  record,
  entropy,
  onClose,
}: {
  record: ComplianceRecord
  entropy: EntropyIndex
  onClose: () => void
}) {
  const askAssistant = useAskAssistant()
  const feedback = useViewerFeedback({
    resourceType: 'Compliance Record',
    resourceLabel: recordLabel(record),
    endorseUrl: buildRecordEndorsementUrl(record),
    flagUrl: buildRecordFlagUrl(record),
  })
  // A Common Criteria Portal listing's EUCC number, checked against ENISA's certificate list.
  const enisaListing = euccEnisaListing(record)
  const certificateId = schemeCertificateId(record)

  const facts: ViewerFact[] = [
    { key: 'type', value: recordTypeDescription(record.type), full: true },
    ...(record.productCategory
      ? [{ key: 'category', value: record.productCategory, full: true }]
      : []),
    ...(record.lab ? [{ key: 'evaluation_lab', value: record.lab, full: true }] : []),
    ...(record.certificationLevel
      ? [{ key: 'certification_level', value: record.certificationLevel, full: true }]
      : []),
    {
      key: record.type === 'ESV' ? 'latest_validation' : 'certification_date',
      value: record.date,
      full: true,
    },
    ...(record.ccArchivedDate
      ? [{ key: 'archived', value: formatIsoDate(record.ccArchivedDate) ?? '', full: true }]
      : []),
  ]

  const viewerRecord: ViewerRecord = {
    tag: certificateTag(record),
    typeLabel: recordTypeLabel(record.type),
    status: { family: 'category', word: record.status || 'No status' },
    title: record.productName,
    issuedBy: record.vendor || undefined,
    // A snapshot of the issuer's own register: the Hub has not reviewed this record itself.
    summary:
      "This record is a snapshot of the issuer's own register and has not been reviewed by the Hub.",
    provenance: { reviewed: false, verified: null, sourceHref: record.link || undefined },
    facts,
    detail: (
      <div className="flex flex-col gap-4">
        {(certificateId || enisaListing?.state === 'not-listed') && (
          <p className="type-small text-muted-foreground">
            {certificateId && (
              <span className="font-mono">
                {enisaListing?.state === 'listed' ? (
                  <EnisaCertificateLink url={enisaListing.url} number={enisaListing.number} />
                ) : (
                  certificateId
                )}
              </span>
            )}
            {enisaListing?.state === 'not-listed' && <> {NOT_ON_ENISA_LIST_LABEL}</>}
          </p>
        )}
        <SourceConflicts record={record} />
        <EuccWithdrawal record={record} />
        {/* The PQC section says where the names come from; '' means not read. */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
          <PqcSection record={record} />
          {record.classicalAlgorithms && (
            <div className="space-y-1">
              <FieldLabel>Classical Algorithms</FieldLabel>
              <p className="type-small text-muted-foreground">{record.classicalAlgorithms}</p>
            </div>
          )}
        </div>
        {record.type === 'FIPS 140-3' && <FipsDetails record={record} entropy={entropy} />}
        {record.type === 'ACVP' && <CavpDetails record={record} />}
        {record.type === 'ESV' && <EsvDetails record={record} entropy={entropy} />}
        <Documentation record={record} />
      </div>
    ),
    sourceAndTrust: (
      <div className="flex flex-col gap-1 type-small">
        <p>{record.source}</p>
        {record.link && <ExtLink href={record.link}>{officialLinkLabel(record)}</ExtLink>}
      </div>
    ),
  }

  return (
    <RecordViewer
      record={viewerRecord}
      onClose={onClose}
      onAskAssistant={() => {
        const tag = certificateTag(record)
        void loadKnowledgeReader()
          .then((reader) => reader.get(tag)?.status === 'active')
          .catch(() => false)
          .then((held) => askAssistant(certificateAssistantQuestion(record, held)))
      }}
      openSource={record.link ? { href: record.link, label: 'Open document' } : undefined}
      onCopyLink={() => copyAddress(`/compliance?cert=${encodeURIComponent(record.id)}`)}
      onOpenRelated={() => undefined}
      onEndorse={feedback.onEndorse}
      onFlag={feedback.onFlag}
    />
  )
}
