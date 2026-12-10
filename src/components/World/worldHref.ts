// SPDX-License-Identifier: AGPL-3.0-only
// Links into the World from other pages. They carry only the record's own id: the World works out
// which City building to open (worldLinks.ts), so the linking page loads none of the World's data.

/** Open the City at the building that holds this Industry Landscape use case. */
export function worldUseCaseHref(useCaseId: string): string {
  return `/world?level=city&usecase=${encodeURIComponent(useCaseId)}`
}

/** Open the City at the building that lists this Threats record, in the Quantum view, where a
 *  building's threat records are shown. */
export function worldThreatHref(threatId: string): string {
  return `/world?level=city&mode=quantum&threat=${encodeURIComponent(threatId)}`
}
