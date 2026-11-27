// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The address of a Playground tool (UX grammar v2.1, section 3.2 and acceptance P3): what a
 * learner chooses in the tool is kept in the address, so a reload, Back and Forward, and a shared
 * link land on the same view.
 *
 *   ?alg=<first picker>   ?step=<n> (1-based)   ?tab=<slug>   ?panel=calls|keys (the frame's)
 *
 * Inside a tool frame the value lives in the address. Outside one (the same tool embedded in a
 * Learn workshop) it is plain local state, so the embedding page's own address is never touched.
 * A tab adds a history entry; the first picker and the step replace it.
 */
import * as React from 'react'
import { UNSAFE_LocationContext, UNSAFE_NavigationContext } from 'react-router'
import { useInToolFrame } from './toolSession'

export type ToolParam = 'alg' | 'step' | 'tab'

export interface ToolParamOptions {
  /** The values the tool knows. Anything else in the address is ignored. */
  allowed?: readonly string[]
  /** The value that has no parameter in the address (the first tab, the first parameter set). */
  initial?: string
  /** Add a history entry instead of replacing the current one. Tabs do. */
  push?: boolean
}

/** One address parameter of a tool: `[value, set]`. `undefined` is "not in the address". */
export function useToolParam(
  key: ToolParam,
  { allowed, initial, push = key === 'tab' }: ToolParamOptions = {}
): [string | undefined, (next: string | undefined) => void] {
  const inFrame = useInToolFrame()
  const router = React.useContext(UNSAFE_LocationContext)
  const navigation = React.useContext(UNSAFE_NavigationContext)
  const [local, setLocal] = React.useState<string | undefined>(undefined)
  const addressed = inFrame && router !== null && navigation !== null
  const raw = addressed ? new URLSearchParams(router.location.search).get(key) : local
  const known = raw !== null && raw !== undefined && (!allowed || allowed.includes(raw))
  const value = known ? raw : undefined

  const set = React.useCallback(
    (next: string | undefined) => {
      if (!addressed) {
        setLocal(next)
        return
      }
      const { pathname, search, hash, state } = router.location
      const params = new URLSearchParams(search)
      if (next === undefined || next === '' || next === initial) params.delete(key)
      else params.set(key, next)
      const nextSearch = params.toString()
      if (nextSearch === search.replace(/^\?/, '')) return
      const to = { pathname, search: nextSearch ? `?${nextSearch}` : '', hash }
      const nav = navigation.navigator
      if (push) nav.push(to, state, { preventScrollReset: true })
      else nav.replace(to, state, { preventScrollReset: true })
    },
    [addressed, router, navigation, key, initial, push]
  )
  return [value, set]
}

/** `?step=` is 1-based in the address; the tool counts from 0. */
export function useToolStepParam(count: number): [number | undefined, (index: number) => void] {
  const [raw, set] = useToolParam('step', { initial: '1' })
  const parsed = raw !== undefined && /^\d+$/.test(raw) ? Number(raw) - 1 : undefined
  const index = parsed === undefined ? undefined : Math.min(Math.max(parsed, 0), count - 1)
  return [index, (i) => set(String(Math.min(Math.max(i, 0), count - 1) + 1))]
}
