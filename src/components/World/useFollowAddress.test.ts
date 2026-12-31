// SPDX-License-Identifier: AGPL-3.0-only
import { act, renderHook } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { useFollowAddress } from './useFollowAddress'

const open = (start: string | null) =>
  renderHook(() => {
    const [address, setAddress] = useState(start)
    const [shown, setShown] = useState(start)
    useFollowAddress(address, shown, setShown)
    return { shown, setAddress, setShown }
  }).result

describe('useFollowAddress', () => {
  it('shows what the address names, also after a change of its own', () => {
    const r = open(null)
    act(() => r.current.setAddress('bank'))
    expect(r.current.shown).toBe('bank')
    act(() => r.current.setShown('airport'))
    expect(r.current.shown).toBe('airport')
    act(() => r.current.setAddress('airport'))
    act(() => r.current.setAddress(null))
    expect(r.current.shown).toBeNull()
  })

  it('does not reopen what the visitor closes while its opening reaches the address', () => {
    const r = open(null)
    act(() => r.current.setShown('bank'))
    act(() => {
      r.current.setAddress('bank')
      r.current.setShown(null)
    })
    expect(r.current.shown).toBeNull()
  })
})
