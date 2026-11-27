// SPDX-License-Identifier: AGPL-3.0-only
import { afterEach, describe, expect, it } from 'vitest'
import { renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { ToolSessionProvider, ToolSessionStore } from './toolSession'
import { readAlgAddress, useAlgAddress, useStepAddress } from './useToolAddress'
import { stepIndexFromParam } from './stepAddress'

const wrap =
  (store: ToolSessionStore) =>
  ({ children }: { children: ReactNode }) => (
    <ToolSessionProvider value={store}>{children}</ToolSessionProvider>
  )

afterEach(() => window.history.replaceState(null, '', '/'))

describe('what a tool keeps in its address', () => {
  it('writes the 1-based step and the lower-case first choice through the frame', () => {
    const written: [string, string | null][] = []
    const store = new ToolSessionStore()
    store.setParamWriter((k, v) => written.push([k, v]))
    renderHook(
      () => {
        useStepAddress(2)
        useAlgAddress('ML-KEM-768')
      },
      { wrapper: wrap(store) }
    )
    expect(written).toEqual(
      expect.arrayContaining([
        ['step', '3'],
        ['alg', 'ml-kem-768'],
      ])
    )
  })

  it('holds what a tool wrote before the frame handed over its writer, then sends it', () => {
    const store = new ToolSessionStore()
    renderHook(() => useStepAddress(0), { wrapper: wrap(store) })
    const written: [string, string | null][] = []
    store.setParamWriter((k, v) => written.push([k, v]))
    expect(written).toEqual([['step', '1']])
  })

  it('does nothing outside a frame', () => {
    expect(() => renderHook(() => useStepAddress(4))).not.toThrow()
    expect(window.location.search).toBe('')
  })

  it('reads the first choice back only when it names one of the picker options', () => {
    window.history.replaceState(null, '', '/playground/x?alg=ML-DSA-65')
    expect(readAlgAddress(['ML-DSA-44', 'ml-dsa-65'] as const)).toBe('ml-dsa-65')
    window.history.replaceState(null, '', '/playground/x?alg=nonsense')
    expect(readAlgAddress(['ML-DSA-44'] as const)).toBeNull()
  })

  it('counts ?step= from 1 and ignores anything that is not a whole number', () => {
    expect(stepIndexFromParam('1')).toBe(0)
    expect(stepIndexFromParam('3')).toBe(2)
    expect(stepIndexFromParam('x')).toBeUndefined()
    expect(stepIndexFromParam(null)).toBeUndefined()
  })
})
