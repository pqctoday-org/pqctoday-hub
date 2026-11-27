// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What a Playground tool keeps in its address (UX grammar v2.1, section 3.2 and acceptance P3):
 * `?alg=` the value of the tool's first picker, `?step=` the 1-based step. The tool reads the
 * address once when it opens (its own initial state) and these hooks write every later choice
 * back, replacing the history entry (a choice is a filter, not a place).
 *
 * Both do nothing outside a Playground tool frame: a Learn workshop that embeds the same tool
 * has its own addresses (`?tab=workshop&step=`), which this must not touch.
 */
import * as React from 'react'
import { useToolSession } from './toolSession'
import { noteWrittenStep } from './stepAddress'

function useWriteParam(
  key: string,
  value: string | null,
  onWrite?: (value: string | null) => void
) {
  const session = useToolSession()
  React.useEffect(() => {
    if (!session) return
    onWrite?.(value)
    session.writeParam(key, value)
  }, [session, key, value, onWrite])
}

/** Write the 1-based step of a step-based tool to `?step=` (pass the 0-based index the tool counts with). */
export function useStepAddress(stepIndex: number): void {
  useWriteParam('step', String(stepIndex + 1), noteWrittenStep)
}

/** Write the value of the tool's first picker to `?alg=` (lower case, like every slug in an address). */
export function useAlgAddress(value: string): void {
  useWriteParam('alg', value ? value.toLowerCase() : null)
}

/**
 * The option `?alg=` names, when it is one of the picker's own options; otherwise null. A tool uses
 * it in its initial state so a reload or a shared link restores the choice.
 */
export function readAlgAddress<T extends string>(allowed: readonly T[]): T | null {
  if (typeof window === 'undefined') return null
  const v = new URLSearchParams(window.location.search).get('alg')
  if (v === null) return null
  return allowed.find((a) => a.toLowerCase() === v.toLowerCase()) ?? null
}

/**
 * Write the tab a tool shows to `?tab=` (the slug of the tab's visible label). The first tab, the
 * tool's default, leaves the address.
 */
export function useTabAddress(slug: string, defaultSlug: string): void {
  useWriteParam('tab', slug === defaultSlug ? null : slug)
}

/** The tab `?tab=` names, when it is one of the tool's own tabs; otherwise null. */
export function readTabAddress<T extends string>(allowed: readonly T[]): T | null {
  if (typeof window === 'undefined') return null
  const v = new URLSearchParams(window.location.search).get('tab')
  return v === null ? null : (allowed.find((a) => a === v) ?? null)
}
