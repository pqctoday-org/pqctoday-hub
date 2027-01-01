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
  formatSecurityLevel,
  formatStackRam,
  getFunctionGroup,
  loadedFileMetadata,
  type AlgorithmDetail,
} from '../../data/pqcAlgorithmsData'
import { formatDate } from '@/lib/format'
import { AlgoCtaStrip } from './AlgoCtaStrip'
import { AlgorithmCheckButton } from './AlgorithmCheckButton'
import { classifyCnsa20 } from './cnsa20'
import { tierChip } from './algorithmChips'
import { filterValueLabel } from './algorithmFilterOptions'
import { sizeSentence } from './sizeWords'
import { StandardSizeBudget } from './StandardSizeBudget'
import { WorldLinkPill } from '@/components/World/WorldLinkPill'
import { worldMechanismForAlgorithm } from '@/components/World/worldCoverage'
import { worldMechanismHref } from '@/components/World/worldHref'

/** The knowledge-file tag of an algorithm. */
export const algorithmTag = (algo: Pick<AlgorithmDetail, 'id'>) => `ALG:${algo.id}`

/** The size rows with the words the standards use: a KEM has keys, a ciphertext and a shared secret. */
function sizeFacts(algo: AlgorithmDetail) {
  const kem = getFunctionGroup(algo) === 'KEM'
  const fact = (
    key: string,
    label: string,
    field: 'publicKey' | 'privateKey' | 'signatureOrCiphertext' | 'sharedSecret'
  ) => ({ key, label, value: sizeSentence(algo, field), full: true })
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

const PEER_REVIEW: Record<string, string> = { yes: 'Yes', partial: 'In part', no: 'No' }

/** Where the entry comes from and who stands behind the algorithm, as far as the data records it. */
function sourceRows(algo: AlgorithmDetail): FieldRow[] {
  const source = algo.trustedSourceId ? getTrustedSource(algo.trustedSourceId)?.sourceName : null
  // eslint-disable-next-line security/detect-object-injection -- the lookup falls back to nothing
  const peerReview = PEER_REVIEW[algo.peerReviewed ?? '']
  const updated = loadedFileMetadata?.date
  const rows: (FieldRow | null)[] = [
    source ? { field: 'Source', value: source, meaning: 'Where the entry comes from' } : null,
    algo.vettingBody
      ? {
          field: 'Examined by',
          value: algo.vettingBody,
          meaning: 'The body that examined the algorithm',
        }
      : null,
    peerReview
      ? {
          field: 'Peer reviewed',
          value: peerReview,
          meaning: 'Whether the algorithm itself was peer reviewed',
        }
      : null,
    updated
      ? {
          field: 'List last updated',
          value: formatDate(updated),
          meaning: 'The whole list, not this entry',
        }
      : null,
  ]
  return rows.filter((r): r is FieldRow => r !== null)
}

/** The status as a sentence part: a published standard is named as one, never by its number alone. */
function statusWords(algo: AlgorithmDetail): string {
  const standard = algo.status.trim()
  if (algo.statusTier !== 'final') return standard
  return standard ? `Published standard (${standard})` : 'Published standard'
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
    hideTag: true,
    typeLabel: 'Algorithm',
    summary: algo.useCaseNotes || undefined,
    trustNote:
      'Not yet reviewed entry by entry: no check date is recorded here. Compare the values with the linked document before you rely on them.',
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
      // The rows below say the same in a reader's words; the products are named under Implementations.
      'algorithm_family',
      'cryptographic_family',
      'fips_standard',
      'products',
      'parameter_sets',
    ],
    facts: [
      { key: 'status', label: 'Status', value: statusWords(algo), full: true },
      {
        key: 'standard',
        label: 'Standard or specification',
        value: algo.fipsStandard === algo.status ? '' : algo.fipsStandard,
        full: true,
      },
      { key: 'type', label: 'Used for', value: algo.family },
      {
        key: 'family',
        label: 'Mathematical family',
        value: filterValueLabel('family', algo.cryptoFamily),
      },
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
      {
        key: 'region',
        label: 'Region',
        value: algo.region ? filterValueLabel('region', algo.region) : '',
        full: true,
      },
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
            ...(algo.optimizationTarget
              ? [
                  {
                    field: 'Optimized for',
                    value: algo.optimizationTarget,
                    meaning: 'What the reference implementation was tuned for',
                  },
                ]
              : []),
            {
              field: 'Speed',
              value: 'Not shown',
              meaning:
                'Published speeds come from different machines and test methods, so they cannot be compared. Compare side by side to run a live benchmark in your browser.',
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
          This is about the entry on this page. It does not validate the algorithm or a product.
        </p>
        <FieldTable title="Where this entry comes from" rows={sourceRows(algo)} />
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
