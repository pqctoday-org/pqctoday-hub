// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The open row of a register tool (handoff 3.2: `?open=` inside the Business tool frame; elsewhere,
 * such as a Learn module that embeds the tool, the part keeps it itself). The rows are the ids the
 * tool holds; an address naming a row that is not there reads as no row open. Opening a row moves
 * the page to that row's editor (`data-register-row="<id>"`).
 */
import { useCallback, useEffect } from 'react'
import { useToolUrlParamOrLocal } from '@/components/grammar'
import { useToolStartFrame } from './toolSeedContext'

export function useRegisterOpen(ids: readonly string[]): {
  open: string | null
  setOpen: (id: string | null) => void
} {
  const routed = useToolStartFrame()
  const [param, setParam] = useToolUrlParamOrLocal('open', undefined, routed)
  const open = param !== null && ids.includes(param) ? param : null
  const setOpen = useCallback((id: string | null) => setParam(id), [setParam])
  useEffect(() => {
    if (open === null) return
    const row = document.querySelector<HTMLElement>(`[data-register-row="${CSS.escape(open)}"]`)
    row?.scrollIntoView?.({ block: 'nearest' })
  }, [open])
  return { open, setOpen }
}
