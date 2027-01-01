// SPDX-License-Identifier: AGPL-3.0-only
/**
 * An algorithm's size in the words of a reader. A missing size says why it is missing: a scheme
 * whose sizes follow an access policy has none to give, and for the others this site has recorded no
 * published figure yet.
 */
import {
  algorithmSizeState,
  formatAlgorithmSize,
  type AlgorithmDetail,
  type AlgorithmSizeField,
} from '@/data/pqcAlgorithmsData'
import { SpacedMissingAwareText } from './MissingValueCue'

/** Schemes with no fixed size, and what their own document says about it. */
const NO_FIXED_SIZE: Readonly<Record<string, string>> = {
  // ETSI TS 104 015 V1.1.1: one entry per right in the policy (section 6.1); no size in bytes.
  Covercrypt:
    'No fixed size: it depends on the access policy. The ETSI text gives no size in bytes.',
}

const isGap = (algo: AlgorithmDetail, field: AlgorithmSizeField) =>
  algorithmSizeState(algo, field) === 'not-researched'

const noFixedSize = (algo: AlgorithmDetail) =>
  Object.hasOwn(NO_FIXED_SIZE, algo.name) ? NO_FIXED_SIZE[algo.name] : undefined

/** The size in full words, for a record or a sentence. */
export function sizeSentence(algo: AlgorithmDetail, field: AlgorithmSizeField): string {
  if (!isGap(algo, field)) return formatAlgorithmSize(algo, field)
  return noFixedSize(algo) ?? 'No published figure is recorded on this site yet'
}

/** The size in a table cell. */
export function SizeText({ algo, field }: { algo: AlgorithmDetail; field: AlgorithmSizeField }) {
  const note = isGap(algo, field) ? noFixedSize(algo) : undefined
  if (note)
    return (
      <span className="italic text-muted-foreground" title={note} data-testid="missing-value">
        No fixed size
      </span>
    )
  return <SpacedMissingAwareText text={formatAlgorithmSize(algo, field)} />
}
