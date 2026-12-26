// SPDX-License-Identifier: AGPL-3.0-only
import { afterEach, describe, expect, it } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { BrowserRouter, MemoryRouter, useLocation, useSearchParams } from 'react-router'
import type { ReactNode } from 'react'
import { liveSearch, useGrammarUrl } from './useGrammarUrl'

function useFaqLike() {
  const [, setParams] = useSearchParams()
  const url = useGrammarUrl('category')
  const location = useLocation()
  return { url, setParams, location }
}

describe('useGrammarUrl.change builds on the live address', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/')
  })

  it('keeps a ?search= written just before, while the page still shows the older address', () => {
    // FAQ: type a search (written with setSearchParams), then open a question before the
    // router has rendered the typed search. The question must not drop ?search= from history.
    window.history.replaceState(null, '', '/faq')
    const { result } = renderHook(() => useFaqLike(), {
      wrapper: ({ children }: { children: ReactNode }) => <BrowserRouter>{children}</BrowserRouter>,
    })
    act(() => {
      // Both calls use the same render: change() holds the address from before the search.
      const { url, setParams } = result.current
      setParams({ search: 'hybrid tls' }, { replace: true })
      url.change({ kind: 'question', slug: 'which-certificate' })
    })
    const params = new URLSearchParams(window.location.search)
    expect(params.get('search')).toBe('hybrid tls')
    expect(params.get('q')).toBe('which-certificate')
    expect(new URLSearchParams(result.current.location.search).get('search')).toBe('hybrid tls')
  })

  it('uses the rendered address under a memory router', () => {
    window.history.replaceState(null, '', '/faq')
    const { result } = renderHook(() => useFaqLike(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <MemoryRouter initialEntries={['/faq?search=memory']}>{children}</MemoryRouter>
      ),
    })
    act(() => result.current.url.change({ kind: 'question', slug: 'one' }))
    const params = new URLSearchParams(result.current.location.search)
    expect(params.get('search')).toBe('memory')
    expect(params.get('q')).toBe('one')
    expect(window.location.search).toBe('')
  })
})

describe('liveSearch', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/')
  })

  it('reads the browser address when a browser router owns the history entry', () => {
    window.history.replaceState({ idx: 0 }, '', '/faq?search=live')
    expect(liveSearch('/faq', '?search=old')).toBe('?search=live')
  })

  it('keeps the rendered address on another page or without a browser router', () => {
    window.history.replaceState({ idx: 0 }, '', '/timeline?x=1')
    expect(liveSearch('/faq', '?search=old')).toBe('?search=old')
    window.history.replaceState(null, '', '/faq?search=live')
    expect(liveSearch('/faq', '?search=old')).toBe('?search=old')
  })
})
