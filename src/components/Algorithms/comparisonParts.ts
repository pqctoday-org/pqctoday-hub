// SPDX-License-Identifier: AGPL-3.0-only
import { isClassical, type AlgorithmDetail } from '@/data/pqcAlgorithmsData'

/**
 * What a comparison shows: the algorithms the reader compares, and the classical ones they are
 * compared with (a fixed baseline, or those picked with their path), each once. The heading, the
 * section's count and the columns all come from here, so they always agree.
 */
export function comparisonParts(
  algorithms: readonly AlgorithmDetail[],
  baseline: AlgorithmDetail | null
): { compared: AlgorithmDetail[]; against: AlgorithmDetail[] } {
  const once = [
    ...new Map([...(baseline ? [baseline] : []), ...algorithms].map((a) => [a.name, a])).values(),
  ]
  const against = once.filter((a) => a.name === baseline?.name || isClassical(a))
  const compared = once.filter((a) => !against.includes(a))
  // Only classical algorithms: they are compared with each other.
  return compared.length > 0 ? { compared, against } : { compared: against, against: [] }
}
