// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { usePersonaForYou } from './usePersonaForYou'
import { usePersonaStore } from '@/store/usePersonaStore'

describe('usePersonaForYou', () => {
  beforeEach(() => usePersonaStore.setState({ selectedPersona: null }))

  it('is undefined for a route with no persona notes', () => {
    const { result } = renderHook(() => usePersonaForYou('/no-such-route'))
    expect(result.current).toBeUndefined()
  })

  it('without a role, names every role and lists all of them, closed until asked for in the header', () => {
    const { result } = renderHook(() => usePersonaForYou('/assess'))
    expect(result.current?.role).toBe('every role')
    render(<>{result.current?.content}</>)
    expect(screen.getByTestId('persona-page-note').querySelectorAll('dt').length).toBeGreaterThan(5)
  })

  it('with a role, gives that role label and its one sentence', () => {
    usePersonaStore.setState({ selectedPersona: 'executive' })
    const { result } = renderHook(() => usePersonaForYou('/assess'))
    expect(result.current?.role).toMatch(/Executive/)
    render(<>{result.current?.content}</>)
    expect(screen.getByTestId('persona-page-note').tagName).toBe('P')
  })
})
