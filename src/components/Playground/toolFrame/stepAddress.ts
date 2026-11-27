// SPDX-License-Identifier: AGPL-3.0-only
/** `?step=<n>` is 1-based (the address contract); the tools count their steps from 0. */
export function stepIndexFromParam(param: string | null): number | undefined {
  if (param === null || !/^\d+$/.test(param)) return undefined
  return Math.max(0, Number(param) - 1)
}

let lastWritten: string | null = null

/** The step a tool last wrote to its own address (the 1-based text), so the route can tell its own write from a new link. */
export const lastWrittenStep = (): string | null => lastWritten
export const noteWrittenStep = (value: string | null): void => {
  lastWritten = value
}

/** The 0-based step the current address names, or undefined when it names none. */
export function stepIndexFromAddress(): number | undefined {
  if (typeof window === 'undefined') return undefined
  return stepIndexFromParam(new URLSearchParams(window.location.search).get('step'))
}
