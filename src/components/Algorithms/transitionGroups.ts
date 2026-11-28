// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Transition Guide lists one row per classical algorithm (decision 64): the same algorithm,
 * key size and function in one region. The successors it can move to are its paths, shown when the
 * row opens. These keys are the one place that says which rows belong together.
 */
import { slugify } from '@/components/grammar'
import type { AlgorithmTransition } from '@/data/algorithmsData'

/** The tag a transition has in the knowledge file: the slug of its classical algorithm, key size and function. */
export function transitionKnowledgeTag(
  t: Pick<AlgorithmTransition, 'classical' | 'keySize' | 'function'>
) {
  return `transition:${slugify([t.classical, t.keySize ?? '', t.function].join(' '))}`
}

/** The row a transition belongs to: its knowledge tag and its region. */
export const transitionGroupKey = (
  t: Pick<AlgorithmTransition, 'classical' | 'keySize' | 'function' | 'region'>
) => `${transitionKnowledgeTag(t)}|${t.region}`
