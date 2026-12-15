// SPDX-License-Identifier: AGPL-3.0-only
import type { TreeStep } from '@/simulation'
import { canResolveDeepLink } from '@/simulation/deepLinks'

/**
 * Where a shared `?open=` link leads on a phone, which has no resource pane:
 * - `decide`: the step is done on the Decide screen (connections, a run target);
 * - `page`: the resource's own page, with the Resume Simulation bar;
 * - `none`: nothing to show, so the player is told.
 *
 * Pass only a step the link resolver matched to a real step; a raw address never gets here.
 */
export function phoneLinkTarget(step: TreeStep | null): 'decide' | 'page' | 'none' {
  if (!step) return 'none'
  if (step.kind === 'architecture' || step.kind === 'measure') return 'decide'
  return canResolveDeepLink(step.to) ? 'page' : 'none'
}
