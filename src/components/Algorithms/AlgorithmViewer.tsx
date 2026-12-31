// SPDX-License-Identifier: AGPL-3.0-only
/**
 * An algorithm in the one record viewer (part H). It fills the viewer from the knowledge file and
 * adds what the catalogue row carries: the maturity and advisory chips, the CNSA 2.0 stance, the
 * standard's size budget, the research and implementation notes, and the row's own actions (Ask,
 * Learn, Implementations and the live check) that used to sit in every table row.
 */
import { useMemo } from 'react'
import { SearchX } from 'lucide-react'
import {
  Chip,
  Expander,
  FieldTable,
  KnowledgeRecordViewer,
  type FieldRow,
  type ViewerExtra,
} from '@/components/grammar'
import { resolveAlgoXrefs } from '../../data/algoProductXrefData'
import { getAlgorithmAdvisory } from '../../data/algorithmAdvisories'
import { getTrustedSource } from '@/data/trustedSourcesData'
import {
  formatAesEquivalent,
  formatAlgorithmSize,
  formatSecurityLevel,
  formatSnapshotDate,
  formatStackRam,
  getCatalogueFreshness,
  getFunctionGroup,
  loadedFileMetadata,
  formatLinkQuality,
  type AlgorithmDetail,
} from '../../data/pqcAlgorithmsData'
import { AlgoCtaStrip } from './AlgoCtaStrip'
import { AlgorithmCheckButton } from './AlgorithmCheckButton'
import { classifyCnsa20 } from './cnsa20'
import { tierChip } from './algorithmChips'
import { shownRegion } from './algorithmFilterOptions'
import { StandardSizeBudget } from './StandardSizeBudget'
import { WorldLinkPill } from '@/components/World/WorldLinkPill'
import { worldMechanismForAlgorithm } from '@/components/World/worldCoverage'
import { worldMechanismHref } from '@/components/World/worldHref'

/** The knowledge-file tag of an algorithm. */
export const algorithmTag = (algo: Pick<AlgorithmDetail, 'id'>) => `ALG:${algo.id}`

const NOT_RECORDED = 'Not recorded in the source catalog'

/** The size rows with the words the standards use: a KEM has keys, a ciphertext and a shared secret. */
function sizeFacts(algo: AlgorithmDetail) {
  const kem = getFunctionGroup(algo) === 'KEM'
  const fact = (
    key: string,
    label: string,
    field: 'publicKey' | 'privateKey' | 'signatureOrCiphertext' | 'sharedSecret'
  ) => ({ key, label, value: formatAlgorithmSize(algo, field), full: true })
  return kem
    ? [
        fact('publicKey', 'Encapsulation key', 'publicKey'),
        fact('privateKey', 'Decapsulation key', 'privateKey'),
        fact('ciphertext', 'Ciphertext', 'signatureOrCiphertext'),
        fact('sharedSecret', 'Shared secret', 'sharedSecret'),
      ]
    : [
        fact('publicKey', 'Public key', 'publicKey'),
        fact('privateKey', 'Private key', 'privateKey'),
        fact('signature', 'Signature or ciphertext', 'signatureOrCiphertext'),
      ]
}

/** What the catalogue row says about its own evidence (the file, its date, who reviewed it, when). */
function provenanceRows(algo: AlgorithmDetail): FieldRow[] {
  const snapshot = loadedFileMetadata
  const freshness = getCatalogueFreshness(snapshot?.date)
  const row = (field: string, value: string, meaning: string): FieldRow => ({
    field,
    value,
    meaning,
  })
  return [
    row('Source record', algo.trustedSourceId || NOT_RECORDED, 'The trusted source the row cites'),
    row('Vetting body', algo.vettingBody || NOT_RECORDED, 'Who vetted the algorithm'),
    row('Peer review', algo.peerReviewed || NOT_RECORDED, 'Whether the algorithm is peer reviewed'),
    row('Link quality', formatLinkQuality(algo), 'How well the status link supports the status'),
    row(
      'Confidence',
      algo.confidenceScore !== undefined ? String(algo.confidenceScore) : NOT_RECORDED,
      'The catalog’s own confidence score for the row'
    ),
    row(
      'Catalog snapshot',
      snapshot
        ? `${snapshot.filename}${formatSnapshotDate(snapshot.date) ? `, ${formatSnapshotDate(snapshot.date)}` : ''}`
        : NOT_RECORDED,
      'The imported file the row comes from'
    ),
    row('Snapshot freshness', freshness.label, 'The age of the imported file, not of the row'),
    row('Row last verified', NOT_RECORDED, 'No row-level verification date is recorded'),
    row('Row reviewer', NOT_RECORDED, 'No row reviewer is recorded'),
    row('Verification method', NOT_RECORDED, 'No verification method is recorded'),
    row('Next review', NOT_RECORDED, 'No next-review date is recorded'),
  ]
}

export function algorithmViewerExtra(algo: AlgorithmDetail): ViewerExtra {
  const advisory = getAlgorithmAdvisory(algo.name)
  const cnsa = classifyCnsa20(algo)
  const showCnsa =
    cnsa.status === 'required' || cnsa.status === 'approved-limited' || cnsa.status === 'excluded'
  const xrefs = resolveAlgoXrefs(algo.name)
  const hasImplementations = xrefs.length > 0
  const worldMechanism = worldMechanismForAlgorithm(algo.name, algo.cryptoFamily)
  return {
    status: tierChip(algo.statusTier, algo.region, algo.status),
    sourceHref: algo.statusUrl || undefined,
    chips: [
      ...(showCnsa
        ? [{ family: 'category' as const, word: cnsa.label, title: cnsa.rationale }]
        : []),
      ...(algo.cryptoFamily === 'Symmetric'
        ? [{ family: 'category' as const, word: 'Symmetric (non-PQC)' }]
        : []),
      ...(algo.hasResearchGap
        ? [
            {
              family: 'category' as const,
              word: 'Research needed',
              title:
                "Some fields for this entry are not yet researched and are shown as 'Research needed'.",
            },
          ]
        : []),
    ],
    omitFacts: [
      'public_key_bytes',
      'private_key_bytes',
      'signature_ciphertext_bytes',
      'nist_security_level',
    ],
    facts: [
      {
        key: 'securityLevel',
        label: 'Security level',
        value: formatSecurityLevel(algo),
        full: true,
      },
      {
        key: 'aesEquivalent',
        label: 'AES equivalent',
        value: formatAesEquivalent(algo),
        full: true,
      },
      { key: 'region', label: 'Region', value: shownRegion(algo.region), full: true },
      { key: 'status', label: 'Status', value: algo.status, full: true },
      ...sizeFacts(algo),
    ].filter((f) => f.value),
    detail: (
      <div className="flex flex-col gap-3">
        {advisory && (
          <div className="flex flex-col gap-1">
            <p className="type-small">
              <a
                href={advisory.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 text-primary-legible font-semibold"
              >
                {advisory.label}
              </a>
            </p>
            {advisory.note && <p className="type-small text-muted-foreground">{advisory.note}</p>}
          </div>
        )}
        <StandardSizeBudget algorithm={algo} />
        <FieldTable
          title="Implementation resources"
          rows={[
            {
              field: 'Stack RAM',
              value: formatStackRam(algo),
              meaning:
                'A coarse family-level estimate from the catalog, not measured per parameter set',
            },
            {
              field: 'Optimized for',
              value: algo.optimizationTarget || NOT_RECORDED,
              meaning: 'What the reference implementation was tuned for',
            },
            {
              field: 'Speed estimates',
              value: 'Withheld',
              meaning:
                'Legacy catalog speed estimates are omitted because their platforms and measurement methods are not comparable.',
            },
          ]}
        />
        {hasImplementations ? (
          <Expander title={`Implementations (${xrefs.length})`}>
            <ul className="flex flex-col gap-1.5">
              {xrefs.map((x) => (
                <li
                  key={x.implementationName}
                  className="type-small flex flex-wrap items-center gap-2"
                >
                  <Chip family="category" word={x.implementationType} />
                  <span className="font-semibold">{x.implementationName}</span>
                  {x.notes && <span className="text-muted-foreground">{x.notes}</span>}
                  {x.implementationUrl && (
                    <a
                      href={x.implementationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-2 text-primary-legible"
                      aria-label={`Open the repository of ${x.implementationName}`}
                    >
                      Open source
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </Expander>
        ) : (
          <>
            <p className="type-small inline-flex items-center gap-1 text-muted-foreground">
              <SearchX size={12} aria-hidden="true" />
              <Chip family="category" word="No reviewed implementation evidence" />
            </p>
            <Expander compact title="What this means">
              No implementation is recorded for this algorithm in the libraries PQC Today has
              reviewed. That is not evidence that none exists.
            </Expander>
          </>
        )}
        {worldMechanism && (
          <div>
            <WorldLinkPill
              to={worldMechanismHref(worldMechanism)}
              label={`See ${worldMechanism} in the World`}
              title={`Open the City building that uses ${worldMechanism}`}
              testId="algorithm-world-link"
            />
          </div>
        )}
        <AlgoCtaStrip algoName={algo.name} trailing={<AlgorithmCheckButton algorithm={algo} />} />
      </div>
    ),
    sourceAndTrust: (
      <div className="flex flex-col gap-2">
        <p className="type-small text-muted-foreground">
          This describes the catalog record, not a validation of the algorithm.
        </p>
        <FieldTable title="Evidence provenance" rows={provenanceRows(algo)} />
      </div>
    ),
    openSource: (() => {
      const href =
        algo.statusUrl?.trim() ||
        (algo.trustedSourceId ? getTrustedSource(algo.trustedSourceId)?.primaryUrl : undefined)
      return href ? { href, label: 'Open document' } : undefined
    })(),
  }
}

export interface AlgorithmViewerProps {
  /** The open algorithm, or null for closed. */
  algorithm: AlgorithmDetail | null
  onClose: () => void
}

export function AlgorithmViewer({ algorithm, onClose }: AlgorithmViewerProps) {
  const extra = useMemo(
    () => (algorithm ? () => algorithmViewerExtra(algorithm) : undefined),
    [algorithm]
  )
  return (
    <KnowledgeRecordViewer
      tag={algorithm ? algorithmTag(algorithm) : null}
      onClose={onClose}
      onOpenRelated={(tag) => window.location.assign(`/go/${encodeURIComponent(tag)}`)}
      extra={extra}
      feedbackCategory="algorithm-endorsement"
      pagePath="/algorithms"
    />
  )
}
