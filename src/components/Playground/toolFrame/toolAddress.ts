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

/** `?step=<n>` is 1-based (the address contract); the tools count their steps from 0. */
export function stepIndexFromParam(param: string | null): number | undefined {
  if (param === null || !/^\d+$/.test(param)) return undefined
  return Math.max(0, Number(param) - 1)
}

/** The router-state key that marks an address change made by the tool itself. */
export const TOOL_CHANGE_MARK = 'toolAddressChange'

export interface ToolParamOptions {
  /** The values the tool knows. Anything else in the address is ignored. */
  allowed?: readonly string[]
  /** The value that has no parameter in the address (the first tab, the first parameter set). */
  initial?: string
  /** Add a history entry instead of replacing the current one. Tabs do. */
  push?: boolean
}

type Changes = Partial<Record<ToolParam, string | undefined>>
type Allowed = Partial<Record<ToolParam, readonly string[]>>

/**
 * Several address parameters of a tool together: `get(key)` and `set(changes, push)`. Changes are
 * made in one step: two changes made one after the other from the same render would each start
 * from the old address, and the second would undo the first.
 */
export function useToolAddress(allowed: Allowed = {}): {
  get: (key: ToolParam) => string | undefined
  set: (changes: Changes, push?: boolean) => void
} {
  const inFrame = useInToolFrame()
  const router = React.useContext(UNSAFE_LocationContext)
  const navigation = React.useContext(UNSAFE_NavigationContext)
  const [local, setLocal] = React.useState<Changes>({})
  const addressed = inFrame && router !== null && navigation !== null
  const search = addressed ? router.location.search : ''
  // The address this tool last asked for, until the router shows a new location. The router
  // applies a navigation as a deferred update, so under load a second change can arrive while
  // `router.location` is still the one before the first. Built from that stale location, a change
  // back to the opening stage looked like "no change" and was dropped (a lost Step click).
  // It is forgotten only once a newer location is on the page: React can draw the newer location
  // and set that drawing aside (a demo still loading), and the page keeps the old one meanwhile.
  const pending = React.useRef<{ from: string; to: string } | null>(null)
  React.useLayoutEffect(() => {
    if (pending.current && pending.current.from !== search) pending.current = null
  }, [search])
  const allowedKey = JSON.stringify(allowed)
  const get = React.useCallback(
    (key: ToolParam) => {
      const raw = addressed ? new URLSearchParams(search).get(key) : local[key]
      // eslint-disable-next-line security/detect-object-injection -- key is one of three fixed names
      const ok = allowed[key]
      return raw !== null && raw !== undefined && (!ok || ok.includes(raw)) ? raw : undefined
    },
    // `allowed` is a fresh literal each render; its content is what counts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [addressed, search, local, allowedKey]
  )
  const set = React.useCallback(
    (changes: Changes, push = false) => {
      if (!addressed) {
        setLocal((prev) => ({ ...prev, ...changes }))
        return
      }
      const { pathname, search: shown, hash, state } = router.location
      const current = pending.current?.from === shown ? pending.current.to : shown
      const params = new URLSearchParams(current)
      for (const [key, next] of Object.entries(changes)) {
        if (next === undefined || next === '') params.delete(key)
        else params.set(key, next)
      }
      const nextSearch = params.toString()
      if (nextSearch === current.replace(/^\?/, '')) return
      const to = { pathname, search: nextSearch ? `?${nextSearch}` : '', hash }
      pending.current = { from: shown, to: to.search }
      const nav = navigation.navigator
      // The route tells a change the tool made itself from a link that arrived: only a link starts the tool over.
      const marked = { ...(state as object | null), [TOOL_CHANGE_MARK]: true }
      if (push) nav.push(to, marked, { preventScrollReset: true })
      else nav.replace(to, marked, { preventScrollReset: true })
    },
    [addressed, router, navigation]
  )
  return { get, set }
}

/** One address parameter of a tool: `[value, set]`. `undefined` is "not in the address". */
export function useToolParam(
  key: ToolParam,
  { allowed, initial, push = key === 'tab' }: ToolParamOptions = {}
): [string | undefined, (next: string | undefined) => void] {
  const address = useToolAddress(allowed ? { [key]: allowed } : {})
  const value = address.get(key)
  const set = React.useCallback(
    (next: string | undefined) => address.set({ [key]: next === initial ? undefined : next }, push),
    [address, key, initial, push]
  )
  return [value, set]
}

/**
 * `?step=` is 1-based in the address; the tool counts from 0. The step a tool opens on has no
 * parameter, so `[index, set]` always gives a step.
 */
export function useToolStepParam(
  count: number,
  defaultIndex = 0
): [number, (index: number) => void] {
  const clamp = (i: number) => Math.min(Math.max(i, 0), count - 1)
  const [raw, set] = useToolParam('step', { initial: String(clamp(defaultIndex) + 1) })
  const parsed = raw !== undefined && /^\d+$/.test(raw) ? Number(raw) - 1 : undefined
  return [clamp(parsed ?? defaultIndex), (i) => set(String(clamp(i) + 1))]
}

/**
 * A step a tool keeps in its own state (a wizard whose later steps need what the earlier ones
 * made): it starts from `?step=` and writes every change back to the address. The tool's state is
 * the truth, so a change made inside an async operation is never undone by a stale address.
 */
export function useSyncedToolStep(
  count: number,
  defaultIndex = 0
): [number, React.Dispatch<React.SetStateAction<number>>] {
  const [fromAddress, setAddress] = useToolStepParam(count, defaultIndex)
  const [step, setStep] = React.useState(fromAddress)
  const latest = React.useRef({ fromAddress, setAddress })
  React.useEffect(() => {
    latest.current = { fromAddress, setAddress }
  })
  React.useEffect(() => {
    if (step !== latest.current.fromAddress) latest.current.setAddress(step)
  }, [step])
  return [step, setStep]
}

/**
 * A choice a tool keeps in its own state (a picker or a lens whose value other state hangs on): it
 * starts from the address (`?alg=` or `?tab=`, matched without regard to case against `allowed`)
 * and writes every change back, lower case. `initial` is the value that has no parameter. The
 * tool's state is the truth, so a change made inside an async operation is never undone by a stale
 * address. `start` is a value that wins over the address (a launch link or a prop). `aliases` maps
 * a retired address value (lower case) to the choice that replaced it, so an old link still opens
 * the right one. Outside a tool frame it is plain local state and the address is not touched.
 */
export function useSyncedToolParam<T extends string>(
  key: 'alg' | 'tab',
  allowed: readonly T[],
  initial: T,
  {
    push = key === 'tab',
    start,
    aliases,
  }: { push?: boolean; start?: T; aliases?: Readonly<Record<string, T>> } = {}
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [fromAddress, setAddress] = useToolParam(key, { push })
  const match = React.useCallback(
    (raw: string | undefined) =>
      allowed.find((a) => a.toLowerCase() === raw?.toLowerCase()) ??
      (raw ? aliases?.[raw.toLowerCase()] : undefined),
    // The list is a fresh array each render in some tools; its content is what counts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allowed.join('|')]
  )
  const [value, setValue] = React.useState<T>(() => start ?? match(fromAddress) ?? initial)
  const latest = React.useRef({ fromAddress, setAddress })
  React.useEffect(() => {
    latest.current = { fromAddress, setAddress }
  })
  React.useEffect(() => {
    const written = value === initial ? undefined : value.toLowerCase()
    if (written !== latest.current.fromAddress) latest.current.setAddress(written)
    // `push` and `initial` do not change for a mounted tool.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])
  return [value, setValue]
}
