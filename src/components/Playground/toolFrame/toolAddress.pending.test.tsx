// SPDX-License-Identifier: AGPL-3.0-only
import * as React from 'react'
import { describe, expect, it, vi } from 'vitest'
import { act, render, renderHook } from '@testing-library/react'
import { UNSAFE_LocationContext, UNSAFE_NavigationContext, type Navigator } from 'react-router'
import { ToolSessionProvider, ToolSessionStore } from './toolSession'
import { useToolStepParam } from './toolAddress'

// The router applies a navigation as a deferred update, so under load the location a tool reads
// can still be the one before its own last change. Here the location never moves on its own:
// every address the tool asks for is recorded, and the test decides when the router catches up.
function setup(search: string) {
  const calls: string[] = []
  const navigator = {
    replace: vi.fn((to: { search: string }) => calls.push(to.search)),
    push: vi.fn((to: { search: string }) => calls.push(to.search)),
  } as unknown as Navigator
  let location = { pathname: '/playground/email-signing', search, hash: '', state: null, key: 'k0' }
  const store = new ToolSessionStore()
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <UNSAFE_NavigationContext.Provider
      value={{
        basename: '/',
        navigator,
        static: false,
        future: {} as never,
        useTransitions: false,
      }}
    >
      <UNSAFE_LocationContext.Provider value={{ location, navigationType: 'POP' as never }}>
        <ToolSessionProvider value={store}>{children}</ToolSessionProvider>
      </UNSAFE_LocationContext.Provider>
    </UNSAFE_NavigationContext.Provider>
  )
  // Four stages that open on the fourth (index 3), as the email-signing workshop does.
  const view = renderHook(() => useToolStepParam(4, 3), { wrapper })
  const catchUp = (next: string) => {
    location = { ...location, search: next, key: `k${calls.length}` }
    view.rerender()
  }
  return { calls, view, catchUp }
}

describe('tool address while the router is behind', () => {
  it('keeps a stage chosen before the router has applied the previous change', () => {
    const { calls, view, catchUp } = setup('')
    act(() => view.result.current[1](0)) // Step 1
    expect(calls).toEqual(['?step=1'])
    // The router has not applied ?step=1 yet when the learner picks Step 4 again.
    act(() => view.result.current[1](3))
    expect(calls).toEqual(['?step=1', ''])
    catchUp('?step=1')
    catchUp('')
    expect(view.result.current[0]).toBe(3)
  })

  it('still skips a change that matches the address the tool last asked for', () => {
    const { calls, view } = setup('')
    act(() => view.result.current[1](0))
    act(() => view.result.current[1](0))
    expect(calls).toEqual(['?step=1'])
  })

  it('keeps a stage chosen while a render of the newer address was thrown away', async () => {
    // React can start drawing the newer address and set that render aside (here: a sibling waits
    // on data inside a transition), so the page still shows, and the tool still reads, the old one.
    const calls: string[] = []
    const navigator = {
      replace: vi.fn((to: { search: string }) => calls.push(to.search)),
      push: vi.fn((to: { search: string }) => calls.push(to.search)),
    } as unknown as Navigator
    const store = new ToolSessionStore()
    const never = new Promise<never>(() => {})
    let show: (search: string) => void = () => {}
    let choose: (index: number) => void = () => {}
    function Tool() {
      const [, set] = useToolStepParam(4, 3)
      // The handler the page holds is the one from the last render it showed.
      React.useEffect(() => {
        choose = set
      })
      return null
    }
    function Waits({ search }: { search: string }) {
      if (search) React.use(never)
      return null
    }
    function Router() {
      const [search, setSearch] = React.useState('')
      React.useEffect(() => {
        show = (next) => React.startTransition(() => setSearch(next))
      })
      const location = {
        pathname: '/playground/email-signing',
        search,
        hash: '',
        state: null,
        key: search,
      }
      return (
        <UNSAFE_NavigationContext.Provider
          value={{
            basename: '/',
            navigator,
            static: false,
            future: {} as never,
            useTransitions: false,
          }}
        >
          <UNSAFE_LocationContext.Provider value={{ location, navigationType: 'POP' as never }}>
            <ToolSessionProvider value={store}>
              <React.Suspense fallback={null}>
                <Tool />
                <Waits search={search} />
              </React.Suspense>
            </ToolSessionProvider>
          </UNSAFE_LocationContext.Provider>
        </UNSAFE_NavigationContext.Provider>
      )
    }
    render(<Router />)
    act(() => choose(0)) // Step 1
    expect(calls).toEqual(['?step=1'])
    await act(async () => show('?step=1')) // drawn, then set aside: the page keeps the old address
    act(() => choose(3)) // Step 4 again
    expect(calls).toEqual(['?step=1', ''])
  })
})
