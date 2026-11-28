// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import {
  parseFacets,
  serializeFacets,
  supportSlugOfPqc,
  writeReplaceViewState,
} from './replaceTabParams'
import { NO_FACETS } from './workbenchCatalog'

describe('replaceTabParams', () => {
  it('serializes only non-default facets, and null when all are default', () => {
    expect(serializeFacets(NO_FACETS)).toBeNull()
    expect(
      serializeFacets({ population: 'all', pqc: 'available', certified: 'linked', hybrid: 'all' })
    ).toBe('certified:linked')
  })

  it('round-trips every facet', () => {
    const f = {
      population: 'migration_baseline',
      pqc: 'planned',
      certified: 'none',
      hybrid: 'kem-api',
    } as const
    expect(parseFacets(serializeFacets(f), supportSlugOfPqc(f.pqc))).toEqual(f)
  })

  it('round-trips the PSK status facet', () => {
    const f = { ...NO_FACETS, pqc: 'psk' } as const
    expect(serializeFacets(f)).toBeNull()
    expect(supportSlugOfPqc(f.pqc)).toBe('psk-only')
    expect(parseFacets(null, 'psk-only')).toEqual(f)
    // The older ?facet=pqc:psk is still read.
    expect(parseFacets('pqc:psk')).toEqual(f)
  })

  it('ignores unknown keys and values (degrades to all)', () => {
    expect(parseFacets('pqc:bogus,nope:1,certified:linked')).toEqual({
      ...NO_FACETS,
      certified: 'linked',
    })
    expect(parseFacets(null)).toEqual(NO_FACETS)
    expect(parseFacets('hybrid:tls-default,hybrid:bogus')).toEqual({
      ...NO_FACETS,
      hybrid: 'tls-default',
    })
  })

  it('writes rq/facet, deleting them at their defaults, leaving undefined fields alone', () => {
    const sp = new URLSearchParams('domain=tls&rq=old&facet=certified:none&support=none')
    writeReplaceViewState(sp, { filter: 'new' })
    expect(sp.get('rq')).toBe('new')
    expect(sp.get('facet')).toBe('certified:none')
    expect(sp.get('support')).toBe('none')
    writeReplaceViewState(sp, { filter: '', facets: NO_FACETS })
    expect(sp.toString()).toBe('domain=tls')
  })
})
