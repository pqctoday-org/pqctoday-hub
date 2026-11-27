// SPDX-License-Identifier: AGPL-3.0-only
/**
 * An algorithm in the one record viewer (part H). It fills the viewer from the knowledge file and
 * adds what the catalogue row carries: the maturity and advisory chips, the CNSA 2.0 stance, the
 * standard's size budget, the research and implementation notes, and the row's own actions (Ask,
 * Learn, Implementations and the live check) that used to sit in every table row.
 */
import { useMemo } from 'react'
import { SearchX } from 'lucide-react'
import { Chip, KnowledgeRecordViewer, type ViewerExtra } from '@/components/grammar'
import { resolveAlgoXrefs } from '../../data/algoProductXrefData'
import { getAlgorithmAdvisory } from '../../data/algorithmAdvisories'
import { formatSecurityLevel, type AlgorithmDetail } from '../../data/pqcAlgorithmsData'
import { AlgoCtaStrip } from './AlgoCtaStrip'
import { AlgorithmCheckButton } from './AlgorithmCheckButton'
import { classifyCnsa20 } from './cnsa20'
import { tierChip } from './algorithmChips'
import { StandardSizeBudget } from './StandardSizeBudget'

/** The knowledge-file tag of an algorithm. */
export const algorithmTag = (algo: Pick<AlgorithmDetail, 'id'>) => `ALG:${algo.id}`

export function algorithmViewerExtra(algo: AlgorithmDetail): ViewerExtra {
  const advisory = getAlgorithmAdvisory(algo.name)
  const cnsa = classifyCnsa20(algo)
  const showCnsa =
    cnsa.status === 'required' || cnsa.status === 'approved-limited' || cnsa.status === 'excluded'
  const hasImplementations = resolveAlgoXrefs(algo.name).length > 0
  return {
    status: tierChip(algo.statusTier),
    chips: [
      ...(showCnsa
        ? [{ family: 'category' as const, word: cnsa.label, title: cnsa.rationale }]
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
    facts: [
      {
        key: 'securityLevel',
        label: 'Security level',
        value: formatSecurityLevel(algo),
        full: true,
      },
    ],
    detail: (
      <div className="flex flex-col gap-3">
        {advisory && (
          <p className="type-small">
            <a
              href={advisory.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 text-primary-legible"
              title={advisory.note}
            >
              {advisory.label}
            </a>
          </p>
        )}
        <StandardSizeBudget algorithm={algo} />
        {!hasImplementations && (
          <p
            className="type-small inline-flex items-center gap-1 text-muted-foreground"
            title="No implementation is recorded for this algorithm in the libraries PQC Today has reviewed. That is not evidence that none exists."
          >
            <SearchX size={12} aria-hidden="true" />
            <Chip family="category" word="No reviewed implementation evidence" />
          </p>
        )}
        <AlgoCtaStrip algoName={algo.name} trailing={<AlgorithmCheckButton algorithm={algo} />} />
      </div>
    ),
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
