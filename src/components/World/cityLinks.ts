// SPDX-License-Identifier: AGPL-3.0-only
// Which buildings depend on the city's shared infrastructure, read only from the protocols each
// building's use cases run today (Industry Landscape "protocols today"). Power, water and most
// network links are not in those records, so they are not drawn.
import type { IndustryUseCase } from '@/data/industryLandscapeData'
import type { CityBuilding } from './cityBuildings'

export interface LinkRule {
  /** The infrastructure building the link goes to. */
  hubId: string
  /** What flows along the link, in plain words. */
  label: string
  /** Industry Landscape protocol ids that create the link. */
  protocols: string[]
}

export const LINK_RULES: LinkRule[] = [
  {
    hubId: 'office-tower-every-organisation',
    label: 'certificates and secure connections',
    protocols: ['x509', 'tls-1-2', 'tls-1-3', 'sigstore'],
  },
  {
    hubId: 'telecom-mast-exchange',
    label: 'protected network links',
    protocols: ['ike-ipsec', '5g-suci'],
  },
  {
    hubId: 'data-centre',
    label: 'keys held in hardware security modules',
    protocols: ['pkcs11', 'kmip'],
  },
]

export interface CityLink {
  from: string
  to: string
  label: string
  /** The protocols that created this link. */
  via: string[]
}

export function cityLinks(
  buildings: CityBuilding[],
  casesOf: (b: CityBuilding) => IndustryUseCase[]
): CityLink[] {
  const links: CityLink[] = []
  for (const b of buildings) {
    const protocols = new Set(casesOf(b).flatMap((u) => u.protocolsCurrent))
    for (const rule of LINK_RULES) {
      if (rule.hubId === b.id) continue
      const via = rule.protocols.filter((p) => protocols.has(p))
      if (via.length) links.push({ from: b.id, to: rule.hubId, label: rule.label, via })
    }
  }
  return links
}

/** Buildings with at least one use case that lists no protocol: their links may be incomplete. */
export function hasUnlistedProtocols(cases: IndustryUseCase[]): boolean {
  return cases.some((u) => u.protocolsCurrent.length === 0)
}

/** Buildings whose use cases use certificates (X.509), counted from the data. */
export function certificateBuildings(
  buildings: CityBuilding[],
  casesOf: (b: CityBuilding) => IndustryUseCase[]
): CityBuilding[] {
  return buildings.filter((b) => casesOf(b).some((u) => u.protocolsCurrent.includes('x509')))
}
