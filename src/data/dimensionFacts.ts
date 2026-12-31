// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The key facts the record viewers show for the two organising columns (UX grammar D9): a threat's
 * country and a product's industries. A threat with no country says nothing about one. A product with
 * no industry reads "Not mapped" once the data file carries the column for some other product.
 */
import { dimensionFact } from './dimensionColumns'
import { softwareData } from './migrateData'
import type { SoftwareItem } from '../types/MigrateTypes'
import type { ThreatData } from './threatsData'

let industriesInUse: boolean | undefined

/** The viewer fact for a threat's country, or none: most threats belong to no one country, so nothing is said. */
export function threatCountryFacts(threat: Pick<ThreatData, 'country'>) {
  const f = dimensionFact('country', threat.country, false)
  return f ? [f] : []
}

/** The viewer fact for a product's industries, or none. */
export function productIndustryFacts(product: Pick<SoftwareItem, 'industries'>) {
  industriesInUse ??= softwareData.some((p) => Boolean(p.industries?.length))
  const f = dimensionFact('industries', product.industries, industriesInUse)
  return f ? [f] : []
}
