// SPDX-License-Identifier: AGPL-3.0-only
// Links into the World from other pages. They carry only the record's own id: the World works out
// which City building or Globe location to open (worldLinks.ts), so the linking page loads none
// of the World's 3D or story data.

/** Open the City at the building and use-case card that holds this Industry Landscape use case. */
export function worldUseCaseHref(useCaseId: string): string {
  return `/world?level=city&usecase=${encodeURIComponent(useCaseId)}`
}

/** Open the City at the building that lists this Threats record, in the Quantum view, where a
 *  building's threat records are shown. */
export function worldThreatHref(threatId: string): string {
  return `/world?level=city&mode=quantum&threat=${encodeURIComponent(threatId)}`
}

/** Open the City at the building whose services or stories link to this Learn module. */
export function worldLearnHref(moduleId: string): string {
  return `/world?level=city&module=${encodeURIComponent(moduleId)}`
}

/** Open a City story: `?story=` is the canonical form. The building, service and mode it happens in go
 *  along, so the page is right even while the story loads. */
export function worldStoryHref(
  story: { id: string; kind: string; useCaseId?: string },
  buildingId?: string
): string {
  const p = new URLSearchParams({ level: 'city' })
  if (buildingId) p.set('building', buildingId)
  if (story.useCaseId) p.set('usecase', story.useCaseId)
  if (story.kind === 'quantum' || story.kind === 'ai') p.set('mode', story.kind)
  p.set('story', story.id)
  return `/world?${p.toString()}`
}

/** Open the City's PQC Today tower at this role's room. */
export function worldRoleHref(personaId: string): string {
  return `/world?level=city&building=pqc-today&role=${encodeURIComponent(personaId)}`
}

/** Open the City at the building and use case that links to this Playground or Sandbox tool. */
export function worldToolHref(toolId: string): string {
  return `/world?level=city&tool=${encodeURIComponent(toolId)}`
}

/** Open the City at the building and use case that cites this Migrate product. */
export function worldProductHref(productId: string): string {
  return `/world?level=city&product=${encodeURIComponent(productId)}`
}

/** Open the City at the building and use case that cites this Library reference. */
export function worldLibraryHref(refId: string): string {
  return `/world?level=city&ref=${encodeURIComponent(refId)}`
}

/** Open the City at the building whose services run this protocol. */
export function worldProtocolHref(protocolId: string): string {
  return `/world?level=city&protocol=${encodeURIComponent(protocolId)}`
}

/** Open the City at the building whose services use this cryptographic mechanism family. */
export function worldMechanismHref(mechanism: string): string {
  return `/world?level=city&mechanism=${encodeURIComponent(mechanism)}`
}

/** Open the Globe on a country's presence drawer (Leaders, Compliance, Timeline). */
export function worldGlobeCountryHref(country: string): string {
  return `/world?level=globe&country=${encodeURIComponent(country)}`
}

/** Open the Globe on a vendor's headquarters / infrastructure site. */
export function worldGlobeVendorHref(vendorId: string): string {
  return `/world?level=globe&vendor=${encodeURIComponent(vendorId)}`
}

/** Open the Globe on a specific site record. */
export function worldGlobeSiteHref(siteId: string): string {
  return `/world?level=globe&site=${encodeURIComponent(siteId)}`
}

/** Open the Globe filtered to a specific infrastructure layer. */
export function worldGlobeLayerHref(layerId: string): string {
  return `/world?level=globe&layer=${encodeURIComponent(layerId)}`
}

/** Open the City at the building representing an assessment or profile industry sector. */
export function worldIndustryHref(industry: string): string {
  return `/world?level=city&industry=${encodeURIComponent(industry)}`
}
