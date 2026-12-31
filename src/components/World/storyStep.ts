// SPDX-License-Identifier: AGPL-3.0-only
// The step of the open story, kept in the address (?step=2 to 5; the first step is not named), so a
// reload, a copied address and Back from a link inside a story return to the step the reader left.
import { createContext } from 'react'

export interface StoryStepAddress {
  /** The story the address names; the step belongs to it alone. */
  storyId: string | null
  /** The step as written in the address. */
  raw: string | null
  setStep: (storyId: string, index: number) => void
}

export const StoryStepContext = createContext<StoryStepAddress | null>(null)

/** The step an address names, counted from 0 and kept inside the story; the first when it names none. */
export function stepFromAddress(raw: string | null, count: number): number {
  if (!raw || !/^\d{1,2}$/.test(raw)) return 0
  return Math.min(Math.max(Number(raw) - 1, 0), count - 1)
}

/** What the address says for a step counted from 0; null for the first, which goes without saying. */
export const stepInAddress = (index: number): string | null =>
  index > 0 ? String(index + 1) : null
