// SPDX-License-Identifier: AGPL-3.0-only
/** Picks are counted once, the classical algorithm is shared, and tabs are steps that Back undoes. */
import { describe, expect, it } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation, useNavigate } from 'react-router'
import type { ReactNode } from 'react'
import { algorithmsData } from '@/data/algorithmsData'
import { loadPQCAlgorithmsData } from '@/data/pqcAlgorithmsData'
import { getAlgorithmDefaults } from '@/data/personaConfig'
import { listedRegions, regionMatches, REGION_ITEMS } from './algorithmFilterOptions'
import { comparisonParts } from './comparisonParts'
import { compareKeysOf, MAX_COMPARE, useAlgorithmExplorer } from './useAlgorithmExplorer'

const catalogue = await loadPQCAlgorithmsData()
const algo = (name: string) => {
  const found = catalogue.find((a) => a.name === name)
  if (!found) throw new Error(`no record ${name}`)
  return found
}
const path = (pqc: string) => {
  const row = algorithmsData.find(
    (t) => t.classical === 'RSA' && t.keySize === '2048-bit' && t.pqc.startsWith(pqc)
  )
  if (!row) throw new Error(`no RSA 2048 path to ${pqc}`)
  return row
}

async function open(url: string, persona: Parameters<typeof getAlgorithmDefaults>[0] = null) {
  const defaults = getAlgorithmDefaults(persona)
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter>
  )
  const view = renderHook(
    () => ({
      x: useAlgorithmExplorer(defaults),
      search: useLocation().search,
      go: useNavigate(),
    }),
    { wrapper }
  )
  await waitFor(() => expect(view.result.current.x.isLoading).toBe(false))
  return view.result
}

describe('comparing transition paths', () => {
  it('three paths from RSA 2048-bit add RSA-2048 once', async () => {
    const r = await open('/algorithms')
    for (const name of ['ML-KEM-512', 'HQC-128', 'BIKE-1'])
      act(() => r.current.x.handleToggleTransitionRow(path(name)))
    expect([...r.current.x.compareKeys].sort()).toEqual(
      ['BIKE-1', 'HQC-128', 'ML-KEM-512', 'RSA-2048'].sort()
    )
  })

  it('the shared classical algorithm stays until the last path that needs it goes', async () => {
    const r = await open('/algorithms')
    act(() => r.current.x.handleToggleTransitionRow(path('ML-KEM-512')))
    act(() => r.current.x.handleToggleTransitionRow(path('HQC-128')))
    act(() => r.current.x.handleToggleTransitionRow(path('ML-KEM-512')))
    expect([...r.current.x.compareKeys].sort()).toEqual(['HQC-128', 'RSA-2048'])
    act(() => r.current.x.handleToggleTransitionRow(path('HQC-128')))
    expect(r.current.x.compareKeys).toEqual([])
  })

  it('an older link that repeats the classical algorithm names it once', () => {
    expect(compareKeysOf('ML-KEM-512,RSA-2048,HQC-128,RSA-2048, ,RSA-2048')).toEqual([
      'ML-KEM-512',
      'RSA-2048',
      'HQC-128',
    ])
    expect(MAX_COMPARE).toBe(6)
  })

  it('the heading counts the picks and keeps the baseline apart', () => {
    const names = (list: { name: string }[]) => list.map((a) => a.name)
    const picks = ['ML-KEM-512', 'RSA-2048', 'HQC-128', 'BIKE-1'].map(algo)
    const { compared, against } = comparisonParts(picks, null)
    expect(names(compared)).toEqual(['ML-KEM-512', 'HQC-128', 'BIKE-1'])
    expect(names(against)).toEqual(['RSA-2048'])
    const classical = comparisonParts(['RSA-2048', 'RSA-3072'].map(algo), null)
    expect(names(classical.compared)).toEqual(['RSA-2048', 'RSA-3072'])
    expect(classical.against).toEqual([])
  })
})

describe('tabs in the browser history', () => {
  it('a tab change is a step, and Back returns to the tab before', async () => {
    const r = await open('/algorithms')
    act(() => r.current.x.handleTabChange('landscape'))
    await waitFor(() => expect(r.current.x.activeTab).toBe('landscape'))
    act(() => {
      void r.current.go(-1)
    })
    await waitFor(() => expect(r.current.x.activeTab).toBe('transition'))
    expect(r.current.search).not.toContain('landscape')
  })
})

describe('a link to one algorithm', () => {
  it.each(['algo=ml-kem-768', 'highlight=ML-KEM-768'])(
    '?%s opens the Detailed Comparison',
    async (q) => {
      const r = await open(`/algorithms?${q}`)
      expect(r.current.x.activeTab).toBe('detailed')
    }
  )
})

describe('clearing the filters', () => {
  it('leaves a clean address, except where a role would bring its own filters back', async () => {
    const plain = await open('/algorithms?family=Lattice')
    act(() => plain.current.x.handleClearAllFilters())
    await waitFor(() => expect(plain.current.search).not.toContain('family='))
    expect(plain.current.search).not.toContain('quickview')
    const executive = await open('/algorithms?family=Lattice', 'executive')
    act(() => executive.current.x.handleClearAllFilters())
    await waitFor(() => expect(executive.current.search).toContain('quickview=none'))
  })
})

describe('regions', () => {
  it('a row listed by two bodies is found under each, and every name is plain', () => {
    expect([...listedRegions('BSI/ANSSI')].sort()).toEqual(['ANSSI', 'BSI'])
    expect(regionMatches('BSI/ANSSI', 'BSI')).toBe(true)
    expect(regionMatches('BSI/ANSSI', 'ANSSI')).toBe(true)
    expect(regionMatches('NIST', 'BSI')).toBe(false)
    for (const item of REGION_ITEMS) expect(item.label, item.id).not.toMatch(/^[A-Z]{2,5}$/)
  })
})
