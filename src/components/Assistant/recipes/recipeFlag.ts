// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The recipe headers of the Assistant card (UX handoff 8.1) are built behind a switch that is OFF by default: the owner confirms
 * each header in the pilots before it shows. The switch has the same two sources as the Hub's other flags: the build variable
 * `VITE_FEATURE_ASSISTANT_RECIPES` and the browser key `pqc-feature-assistant-recipes`; `'1'` turns it on.
 */
export function assistantRecipesOn(): boolean {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const env = (import.meta as any).env
  if (env && env.VITE_FEATURE_ASSISTANT_RECIPES === '1') return true
  try {
    return (
      typeof localStorage !== 'undefined' &&
      localStorage.getItem('pqc-feature-assistant-recipes') === '1'
    )
  } catch {
    return false // storage unavailable: the switch stays off
  }
}

/** The measured header budgets in pixels (handoff 8.1): the desktop drawer and the phone sheet. */
export const ASSISTANT_HEADER_MAX = { desktop: 120, phone: 106 } as const
