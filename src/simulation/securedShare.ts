// SPDX-License-Identifier: AGPL-3.0-only

export interface WorkTally {
  done: number
  total: number
}

const share = ({ done, total }: WorkTally): number => (total > 0 ? done / total : 0)

/**
 * The share (0–1) of the program budget a run has secured.
 *
 * Every seat earns it through the phases it owns. Executive Mandate is also where the
 * program's funding is won, and its funding tasks tell the player that the figure grows
 * with that phase's work, so doing the phase by hand earns it from any seat. Without this
 * a Developer who did every other task there stayed at 0% with no way to go on.
 *
 * A mandate handed to the AI team earns nothing here: delegation costs budget, and its
 * funding tasks are already marked done.
 */
export function securedBudgetShare(
  ownWork: WorkTally,
  mandateWork: WorkTally,
  mandateDelegated: boolean
): number {
  return Math.max(share(ownWork), mandateDelegated ? 0 : share(mandateWork))
}
