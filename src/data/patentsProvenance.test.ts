// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { getSourcesForView, trustedSources } from './trustedSourcesData'
import { ROUTE_VIEW_TYPE } from './routePageMeta'

/**
 * /patents provenance (2026-08-07).
 *
 * WHY THIS EXISTS. /patents was the only data page with no Sources button.
 * The cause was not a missing route entry — it was that the source registry
 * contained zero patent authorities (no USPTO, no EPO, no WIPO). A 'Patents'
 * ViewType added before that would have filtered to zero rows and rendered an
 * empty modal.
 *
 * So the assertion that matters is NOT "the ViewType exists" — it is "the
 * ViewType resolves to real, registered sources". A count of zero here means
 * the registry lost its patent authorities, and the button should go with
 * them.
 */
describe('patents provenance', () => {
  it('/patents maps to the Patents ViewType', () => {
    expect(ROUTE_VIEW_TYPE['/patents']).toBe('Patents')
  })

  it('resolves to at least one trusted source, including the issuing authority', () => {
    const sources = getSourcesForView('Patents')
    expect(sources.length).toBeGreaterThan(0)
    expect(sources.map((s) => s.sourceId)).toContain('uspto-patent-public-search')
  })

  it('registers the issuing authority in the trusted-sources registry', () => {
    expect(trustedSources.some((s) => s.sourceId === 'uspto-patent-public-search')).toBe(true)
  })

  it('does not mark the index as an issuing authority', () => {
    // Google Patents is the retrieval path that indexes USPTO/EPO/WIPO records;
    // it does not issue them, and the registry's own type/tier matrix forbids
    // Vendor + 1_Authoritative for this reason.
    const google = trustedSources.find((s) => s.sourceId === 'google-patents')
    expect(google).toBeDefined()
    expect(google?.trustTier).not.toBe('1_Authoritative')
  })

  it('does not leak patents sources into other views', () => {
    for (const view of ['Library', 'Timeline', 'Migrate', 'Compliance'] as const) {
      const ids = getSourcesForView(view).map((s) => s.sourceId)
      expect(ids).not.toContain('uspto-patent-public-search')
      expect(ids).not.toContain('google-patents')
    }
  })
})
