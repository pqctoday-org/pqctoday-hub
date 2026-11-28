// SPDX-License-Identifier: AGPL-3.0-only
//
// What every Migrate tab shares: the first-screen slots the workbench fills once (header, notice
// band, tab strip) and the lens row. Each tab hands them to `ListPage` with its own filters, tiles,
// main block and closed sections, so the five tabs keep one order (decision 114, shape `ListPage`).

import type { ReactNode } from 'react'
import { LensBar, type ListPageProps } from '@/components/grammar'

/** The slots the workbench fills; a tab passes them straight to `ListPage`. */
export interface MigrateFrame {
  header: ReactNode
  notice: ReactNode
  tabs: ReactNode
  tabPanel?: ListPageProps['tabPanel']
  /** Phone width: the Filters sheet and the search take the filter row's place. */
  isPhone: boolean
  className?: string
}

/** The lens row of a tab whose records carry none of the five dimensions: all named once, "Not mapped". */
export function NotMappedLens() {
  return (
    <LensBar
      dimensions={(['Role', 'Industry', 'Geography', 'NICE area', 'Proficiency'] as const).map(
        (dimension) => ({ dimension, available: false, options: [], value: null })
      )}
      onChange={() => {}}
    />
  )
}

/** A tab drawn on its own (a test, or no page around it): no header, notice or tab strip. */
export const BARE_FRAME: MigrateFrame = { header: null, notice: null, tabs: null, isPhone: false }
