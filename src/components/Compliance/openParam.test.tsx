// SPDX-License-Identifier: AGPL-3.0-only
//
// `?open=<tag>` on /compliance names one record by its type: a framework, a certificate or a
// product. `?framework=`, `?cert=` and the bare product `?open=<id>` keep working.
import { describe, expect, it } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import type { ReactNode } from 'react'
import { resolveOpenParam } from './openParam'
import { useComplianceUrlState } from './useComplianceUrlState'
import { certificateTag } from './certRecordLinks'

describe('resolveOpenParam', () => {
  it('reads a framework tag as a framework, a certificate tag as a certificate and a product tag as a product', () => {
    expect(resolveOpenParam('CMP:CNSA-2')).toEqual({
      kind: 'framework',
      id: 'CNSA-2',
      tag: 'CMP:CNSA-2',
    })
    expect(resolveOpenParam('CERT:ACVP-A4270')).toEqual({
      kind: 'certificate',
      id: 'ACVP-A4270',
      tag: 'CERT:ACVP-A4270',
    })
    expect(resolveOpenParam('PRD:01-quantum-ironcap')).toEqual({
      kind: 'product',
      id: '01-quantum-ironcap',
      tag: 'PRD:01-quantum-ironcap',
    })
  })

  it('keeps a bare id as a product (what ?open= meant before) and ignores a tag of another page', () => {
    expect(resolveOpenParam('some-product')).toEqual({
      kind: 'product',
      id: 'some-product',
      tag: 'some-product',
    })
    expect(resolveOpenParam('LIB:NIST-FIPS-203')).toBeNull()
    expect(resolveOpenParam('THR:AERO-001')).toBeNull()
    expect(resolveOpenParam('')).toBeNull()
    expect(resolveOpenParam(null)).toBeNull()
  })
})

describe('certificateTag', () => {
  it('is the knowledge tag of a certification record: type and id with spaces as dashes', () => {
    expect(certificateTag({ type: 'ACVP', id: 'A4270' })).toBe('CERT:ACVP-A4270')
    expect(certificateTag({ type: 'Common Criteria', id: 'cc 1' })).toBe(
      'CERT:Common-Criteria-cc-1'
    )
  })
})

function at(url: string) {
  return renderHook(() => ({ state: useComplianceUrlState(), location: useLocation() }), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter>
    ),
  })
}
const params = (search: string) => new URLSearchParams(search)

describe('/compliance?open=<tag> by record type', () => {
  it('a framework tag opens the framework viewer (as ?framework= does) on any tab', () => {
    const { result } = at('/compliance?open=CMP:CNSA-2')
    expect(result.current.state.frameworkParam).toBe('CNSA-2')
    expect(result.current.state.prodParam).toBeNull()
    expect(result.current.state.activeTab).not.toBe('products')
  })

  it('closing the framework removes ?open=', () => {
    const { result } = at('/compliance?open=CMP:CNSA-2')
    act(() => result.current.state.clearFrameworkParam())
    expect(params(result.current.location.search).get('open')).toBeNull()
    expect(result.current.state.frameworkParam).toBeNull()
  })

  it('a framework named by ?open= survives a filter change', () => {
    const { result } = at('/compliance?tab=landscape&open=CMP:CNSA-2')
    act(() => result.current.state.handleLsOrgChange('NIST'))
    expect(params(result.current.location.search).get('open')).toBe('CMP:CNSA-2')
    expect(result.current.state.frameworkParam).toBe('CNSA-2')
  })

  it('?framework= still opens a framework', () => {
    const { result } = at('/compliance?framework=CNSA-2')
    expect(result.current.state.frameworkParam).toBe('CNSA-2')
  })

  it('a certificate tag opens Product Records', () => {
    const { result } = at('/compliance?open=CERT:ACVP-A4270')
    expect(result.current.state.activeTab).toBe('records')
    expect(result.current.state.openCertTag).toBe('CERT:ACVP-A4270')
    expect(result.current.state.frameworkParam).toBeNull()
    expect(result.current.state.prodParam).toBeNull()
  })

  it('?cert= still opens a record', () => {
    const { result } = at('/compliance?cert=A4270')
    expect(result.current.state.activeTab).toBe('records')
    expect(result.current.state.certParam).toBe('A4270')
    expect(result.current.state.openCertTag).toBeUndefined()
  })

  it('a product tag opens Products with the bare product id', () => {
    const { result } = at('/compliance?open=PRD:01-quantum-ironcap')
    expect(result.current.state.activeTab).toBe('products')
    expect(result.current.state.prodParam).toBe('01-quantum-ironcap')
  })

  it('a bare ?open=<id> and the old ?prod= still open a product', () => {
    const { result: bare } = at('/compliance?open=01-quantum-ironcap')
    expect(bare.current.state.activeTab).toBe('products')
    expect(bare.current.state.prodParam).toBe('01-quantum-ironcap')
    const { result: old } = at('/compliance?prod=01-quantum-ironcap')
    expect(old.current.state.activeTab).toBe('products')
    expect(old.current.state.prodParam).toBe('01-quantum-ironcap')
  })

  it('leaving the Products tab drops a product ?open= but keeps a framework one', () => {
    const { result: product } = at('/compliance?open=PRD:x')
    act(() => product.current.state.syncFiltersToUrl({ tab: 'standards' }))
    expect(params(product.current.location.search).get('open')).toBeNull()
    const { result: framework } = at('/compliance?open=CMP:CNSA-2')
    act(() => framework.current.state.syncFiltersToUrl({ tab: 'standards' }))
    expect(params(framework.current.location.search).get('open')).toBe('CMP:CNSA-2')
  })
})
