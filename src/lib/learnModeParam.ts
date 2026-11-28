// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The address key of the Learn page's views (Your journey, All modules, Recommended order, Guided).
 *
 * The page writes `?mode=` (links, the Assistant and the lessons' "Back to" bars all use it). The
 * grammar's one tab key is `?tab=`, so a link that carries `?tab=journey` opens the same view: the
 * page reads `?tab=` as an alias of `?mode=` and, when it writes the view, it writes `?mode=` and
 * drops `?tab=`, so the address never holds two forms.
 */

/** The key the page writes. */
export const LEARN_MODE_KEY = 'mode'
/** The grammar's tab key, read as an alias of {@link LEARN_MODE_KEY}. */
export const LEARN_MODE_ALIAS_KEY = 'tab'

/** The view an address names: `?mode=`, else the alias `?tab=`, else null. */
export function learnModeParam(params: URLSearchParams): string | null {
  return params.get(LEARN_MODE_KEY) || params.get(LEARN_MODE_ALIAS_KEY) || null
}

/** Name a view in `params`: the one canonical key is set and the alias is removed. */
export function setLearnModeParam(params: URLSearchParams, value: string): void {
  params.set(LEARN_MODE_KEY, value)
  params.delete(LEARN_MODE_ALIAS_KEY)
}
