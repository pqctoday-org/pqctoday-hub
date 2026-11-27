// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Business tool part of the URL contract (UX grammar v2.1, section 3.2):
 * `?step=&view=<role>&mode=edit|preview&lens=&group=&cell=&open=`. A tool keeps what the reader
 * chose in one of these keys, so a reload, Back or a shared link shows the same screen.
 *
 * History follows the contract: moving to another step or opening a record adds an entry; a
 * view, mode, lens, group or cell change replaces the current one.
 */
import { useCallback, useMemo, useState } from 'react'
import { useInRouterContext, useSearchParams } from 'react-router'

export const TOOL_URL_KEYS = ['step', 'view', 'mode', 'lens', 'group', 'cell', 'open'] as const
export type ToolUrlKey = (typeof TOOL_URL_KEYS)[number]

/** Keys whose change adds a history entry; the rest replace the current one. */
const PUSH_KEYS: ReadonlySet<ToolUrlKey> = new Set(['step', 'open'])

/** The next search string for one key: a null or empty value removes the key. Pure, for tests. */
export function withToolParam(search: string, key: ToolUrlKey, value: string | null): string {
  const params = new URLSearchParams(search)
  if (value === null || value === '') params.delete(key)
  else params.set(key, value)
  const text = params.toString()
  return text ? `?${text}` : ''
}

/**
 * One key as state: `const [view, setView] = useToolUrlParam('view', ['business', 'architect'])`.
 * With `allowed`, a value outside the list reads as null (an old or edited link falls back to the
 * tool's default instead of an empty screen).
 */
export function useToolUrlParam<T extends string = string>(
  key: ToolUrlKey,
  allowed?: readonly T[]
): [T | null, (value: T | null) => void] {
  const [params, setParams] = useSearchParams()
  const raw = params.get(key)
  const fromUrl = useMemo<T | null>(() => {
    if (raw === null || raw === '') return null
    if (allowed && !allowed.includes(raw as T)) return null
    return raw as T
  }, [raw, allowed])
  // What the reader chose shows at once. A router navigation is a transition: it can wait behind a
  // lazy part of the page while the address already shows the new value. The address still wins
  // whenever it changes on its own (Back, Forward, a link).
  const [mirror, setMirror] = useState<{ value: T | null; urlRaw: string | null }>({
    value: fromUrl,
    urlRaw: raw,
  })
  if (mirror.urlRaw !== raw) setMirror({ value: fromUrl, urlRaw: raw })
  const value = mirror.urlRaw !== raw ? fromUrl : mirror.value
  const set = useCallback(
    (next: T | null) => {
      setMirror({ value: next, urlRaw: raw })
      setParams(
        (prev) => {
          const copy = new URLSearchParams(prev)
          if (next === null || next === '') copy.delete(key)
          else copy.set(key, next)
          return copy
        },
        { replace: !PUSH_KEYS.has(key) }
      )
    },
    [key, raw, setParams]
  )
  return [value, set]
}

/** `?step=` as a 1-based number, kept between 1 and `total`. */
export function useToolStepParam(total: number): [number, (step: number) => void] {
  const [raw, setRaw] = useToolUrlParam('step')
  const parsed = raw === null ? 1 : Number.parseInt(raw, 10)
  const step = Number.isInteger(parsed) ? Math.min(Math.max(parsed, 1), Math.max(total, 1)) : 1
  const set = useCallback((n: number) => setRaw(n <= 1 ? null : String(n)), [setRaw])
  return [step, set]
}

/**
 * `useToolUrlParam` for a part that is also drawn where no address belongs to it (a tool embedded
 * in a Learn module, or a unit test without a router): with `routed` false, or outside a router,
 * the value is kept in the component instead. `routed` and the router do not change while the
 * part is mounted, so the hook order is stable.
 */
export function useToolUrlParamOrLocal<T extends string = string>(
  key: ToolUrlKey,
  allowed: readonly T[] | undefined,
  routed: boolean
): [T | null, (value: T | null) => void] {
  const inRouter = useInRouterContext()
  const [local, setLocal] = useState<T | null>(null)
  // eslint-disable-next-line react-hooks/rules-of-hooks -- fixed for the life of a mounted part
  const url = routed && inRouter ? useToolUrlParam<T>(key, allowed) : null
  return url ?? [local, setLocal]
}
