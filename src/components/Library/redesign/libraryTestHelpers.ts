// SPDX-License-Identifier: AGPL-3.0-only
import { screen } from '@testing-library/react'

/** How many documents the list holds, read from its footer ("Showing 1–25 of 1,670"); 0 when the list is empty. */
export function shownTotal(): number {
  const footer = screen.queryByText(/^Showing [\d,]+–[\d,]+ of [\d,]+$/)
  if (!footer) return 0
  return Number(footer.textContent!.replace(/^.* of /, '').replace(/,/g, ''))
}
