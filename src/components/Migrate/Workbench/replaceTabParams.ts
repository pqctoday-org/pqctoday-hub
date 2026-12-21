// SPDX-License-Identifier: AGPL-3.0-only
/**
 * URL state of the Migrate Replace tab's in-domain text filter and facets.
 *
 *   ?rq=<text>                          the "Filter products…" box
 *   ?support=available                  the support facet (the page's one facet key): Available,
 *                                       Partial, Planned, PSK only, None or Not determined
 *   ?facet=certified:linked             population / certified / hybrid facets
 *                                       (only non-default facets are written)
 *   ?scheme=fips140-3                   products with a certificate of one scheme on record:
 *                                       fips140-3, cavp or cc
 *
 * An older `?facet=pqc:available` is still read; the next change writes it as ?support=.
 *
 * Deliberately NOT ?q= / ?search= / ?highlight= / ?layer= / ?cat= … — those
 * are the legacy inbound link params resolveMigrateLink() consumes (and drops
 * once the reader moves on); these two are the reader's own view state and
 * persist across reloads and shares. Written with replace-navigation.
 */
import { NO_FACETS, type ProductFacets } from './workbenchCatalog'

export const REPLACE_FILTER_PARAM = 'rq'
export const REPLACE_FACET_PARAM = 'facet'
export const REPLACE_SUPPORT_PARAM = 'support'
export const REPLACE_SCHEME_PARAM = 'scheme'

/** The certificate schemes the list can be narrowed to. */
export const CERT_SCHEMES = ['fips140-3', 'cavp', 'cc'] as const
export type CertScheme = 'all' | (typeof CERT_SCHEMES)[number]

/** `?scheme=` → certificate scheme. An unknown value degrades to 'all'. */
export const parseCertScheme = (raw: string | null | undefined): CertScheme =>
  CERT_SCHEMES.find((s) => s === raw) ?? 'all'

/** The URL slug of each PQC status facet value: the slug of the support chip's word. */
const SUPPORT_SLUG_BY_PQC: Record<Exclude<ProductFacets['pqc'], 'all'>, string> = {
  available: 'available',
  partial: 'partial',
  planned: 'planned',
  psk: 'psk-only',
  none: 'none',
  unknown: 'not-determined',
  unsupported: 'none-or-not-determined',
}

export const supportSlugOfPqc = (pqc: ProductFacets['pqc']): string | null =>
  pqc === 'all' ? null : SUPPORT_SLUG_BY_PQC[pqc]

export const pqcOfSupportSlug = (slug: string | null | undefined): ProductFacets['pqc'] =>
  (Object.entries(SUPPORT_SLUG_BY_PQC).find(([, v]) => v === slug)?.[0] ??
    'all') as ProductFacets['pqc']

const FACET_VALUES: { [K in keyof ProductFacets]: ReadonlyArray<ProductFacets[K]> } = {
  population: ['pqc_relevant', 'migration_baseline'],
  pqc: ['available', 'partial', 'psk', 'planned', 'none', 'unknown', 'unsupported'],
  certified: ['linked', 'none'],
  hybrid: ['tls-default', 'kem-api', 'sig-api'],
}
const FACET_KEYS = Object.keys(FACET_VALUES) as (keyof ProductFacets)[]

/** Facets → `?facet=` value, or null when every facet is at its default. The support facet (pqc)
 *  has its own parameter, ?support=. */
export function serializeFacets(facets: ProductFacets): string | null {
  const parts = FACET_KEYS.filter((k) => k !== 'pqc' && facets[k] !== 'all').map(
    (k) => `${k}:${facets[k]}`
  )
  return parts.length > 0 ? parts.join(',') : null
}

/** `?facet=` and `?support=` → facets. Unknown keys/values are ignored (degrade to 'all'). */
export function parseFacets(
  raw: string | null | undefined,
  support?: string | null
): ProductFacets {
  const facets: ProductFacets = { ...NO_FACETS }
  if (support) facets.pqc = pqcOfSupportSlug(support)
  if (!raw) return facets
  for (const part of raw.split(',')) {
    const [key, value] = part.split(':').map((s) => s.trim())
    if (!FACET_KEYS.includes(key as keyof ProductFacets)) continue
    const k = key as keyof ProductFacets
    if (!(FACET_VALUES[k] as ReadonlyArray<string>).includes(value)) continue
    // An older ?facet=pqc:… is read, but a ?support= beside it wins.
    if (k === 'pqc' && support) continue
    ;(facets as unknown as Record<string, string>)[k] = value
  }
  return facets
}

/** What a Replace-tab view change carries back to the URL (undefined = untouched). */
export interface ReplaceViewState {
  filter?: string
  facets?: ProductFacets
  certScheme?: CertScheme
}

/** Apply a ReplaceViewState to a mutable param set. */
export function writeReplaceViewState(sp: URLSearchParams, state: ReplaceViewState): void {
  if (state.filter !== undefined) {
    if (state.filter) sp.set(REPLACE_FILTER_PARAM, state.filter)
    else sp.delete(REPLACE_FILTER_PARAM)
  }
  if (state.facets !== undefined) {
    const v = serializeFacets(state.facets)
    if (v) sp.set(REPLACE_FACET_PARAM, v)
    else sp.delete(REPLACE_FACET_PARAM)
    const support = supportSlugOfPqc(state.facets.pqc)
    if (support) sp.set(REPLACE_SUPPORT_PARAM, support)
    else sp.delete(REPLACE_SUPPORT_PARAM)
  }
  if (state.certScheme !== undefined) {
    if (state.certScheme !== 'all') sp.set(REPLACE_SCHEME_PARAM, state.certScheme)
    else sp.delete(REPLACE_SCHEME_PARAM)
  }
}
