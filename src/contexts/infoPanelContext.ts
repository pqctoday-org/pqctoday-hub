// SPDX-License-Identifier: AGPL-3.0-only
import { createContext } from 'react'
import type { ReactNode } from 'react'

/** A collapsible section lends its body to an info tip in its header: the tip shows its explanation there, in the page. */
export interface InfoPanelContextValue {
  show: (panel: ReactNode | null) => void
  /** Whether the section's body is open (a panel in a closed body is not visible). */
  sectionOpen: boolean
  /** Open the section's body again, keeping the panel it holds. */
  reveal: () => void
}

export const InfoPanelContext = createContext<InfoPanelContextValue | null>(null)
