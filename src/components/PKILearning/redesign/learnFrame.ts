// SPDX-License-Identifier: AGPL-3.0-only
import type { ReactNode } from 'react'

/**
 * What the Learn page hands each of its tabs so the tab can draw itself as one list page: the
 * header and the tab bar (the same on every tab), and the lens, as the filter row the tab may use.
 */
export interface LearnFrame {
  header: ReactNode
  tabs: ReactNode
  /** The lens as the page's one filter row part: the lens pills, or on a phone the Filters sheet button. */
  lensRow: ReactNode
  /** The lens pills alone (a tab that draws its own filter row puts them in `FilterRow.lens`). */
  lensBar: ReactNode
  isPhone: boolean
  activeLens: number
  clearLens: () => void
}

/** The frame of a tab shown on its own (no Learn header, tab bar or lens around it). */
export const NO_LEARN_FRAME: LearnFrame = {
  header: null,
  tabs: null,
  lensRow: null,
  lensBar: null,
  isPhone: false,
  activeLens: 0,
  clearLens: () => {},
}
