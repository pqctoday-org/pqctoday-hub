// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Workbench routes (owner decision D1, UX grammar handoff 10): the full playgrounds and the Simulation console. Below 1,440 px
 * the Assistant opens at 400 px on these routes, so the tool keeps its controls, Run and instrument in view beside the drawer.
 *
 * The list follows the tool frame's `fullPlayground` archetype (`PLAYGROUND_ROUTE_META` of the Playground lane): when that table
 * is merged, `isWorkbenchRoute` can read the archetype from it and this list goes away.
 */
const WORKBENCH_PATHS: readonly string[] = [
  '/playground/interactive',
  '/playground/hsm',
  '/playground/cacp',
  '/playground/cacp-kmip',
  '/playground/tpm-playground',
  '/playground/openssl-studio',
  '/openssl',
  '/simulation',
]

/** True for a Workbench route or a page below one (`/simulation/...`). Query and hash are not part of `pathname`. */
export function isWorkbenchRoute(pathname: string): boolean {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  return WORKBENCH_PATHS.some((p) => path === p || path.startsWith(`${p}/`))
}

/**
 * True for technical lab & workbench routes where the Assistant defaults to the Bottom Workbench (Layout C)
 * so wide two-column instruments (Playground tools, OpenSSL Studio, Simulation) retain full horizontal width.
 */
export function prefersBottomWorkbench(pathname: string): boolean {
  if (isWorkbenchRoute(pathname)) return true
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  return path.startsWith('/playground/')
}

/** The window width below which the Workbench gets the narrower drawer (D1). */
export const WORKBENCH_DRAWER_BELOW_PX = 1440
