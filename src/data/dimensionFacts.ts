// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The key facts the record viewers show for the two organising columns (UX grammar D9): a threat's
 * country and a product's industries. A record with a value shows it; a record with none reads
 * "Not mapped" once the data file carries the column for some other record, and shows nothing before.
 */
import { dimensionFact } from './dimensionColumns'
import { softwareData } from './migrateData'
import { threatsData } from './threatsData'
import type { SoftwareItem } from '../types/MigrateTypes'
import type { ThreatData } from './threatsData'

let countryInUse: boolean | undefined
let industriesInUse: boolean | undefined

/** The viewer fact for a threat's country, or none. */
export function threatCountryFacts(threat: Pick<ThreatData, 'country'>) {
  countryInUse ??= threatsData.some((t) => Boolean(t.country))
  const f = dimensionFact('country', threat.country, countryInUse)
  return f ? [f] : []
}

/** The viewer fact for a product's industries, or none. */
export function productIndustryFacts(product: Pick<SoftwareItem, 'industries'>) {
  industriesInUse ??= softwareData.some((p) => Boolean(p.industries?.length))
  const f = dimensionFact('industries', product.industries, industriesInUse)
  return f ? [f] : []
}
