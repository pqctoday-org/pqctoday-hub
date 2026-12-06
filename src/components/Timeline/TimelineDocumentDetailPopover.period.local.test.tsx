// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import {
  TimelineDocumentDetailPopover,
  type TimelineDocumentRow,
} from './TimelineDocumentDetailPopover'
const row: TimelineDocumentRow = {
  countryName: 'Canada',
  org: 'Sample body',
  phase: 'Guidance',
  type: 'Milestone',
  title: 'Sample document period',
  startYear: 2024,
  endYear: 2024,
  description: 'Fictional display fixture',
}
/** The value the record viewer's Key facts give for one label. */
const fact = (details: HTMLElement, label: string): string | null =>
  within(details).getByText(label, { selector: 'dt' }).nextElementSibling?.textContent ?? null

describe('Document details preserve exact source periods', () => {
  // The record viewer gives the period as its Start and End facts.
  it.each([
    [2016, 2016, false, '2016', 'Same year'],
    [2024, 2024, false, '2024', 'Same year'],
    [2024, 2035, false, '2024', '2035'],
    [2024, 2024, true, '2024', 'No end date stated by source'],
  ] as const)(
    'shows %s–%s with openEnded=%s as Start %s, End %s',
    (startYear, endYear, openEnded, start, end) => {
      render(
        <MemoryRouter>
          <TimelineDocumentDetailPopover
            isOpen
            row={{ ...row, startYear, endYear, openEnded }}
            onClose={vi.fn()}
          />
        </MemoryRouter>
      )
      const details = screen.getByRole('complementary', { name: `Record: ${row.title}` })
      expect(fact(details, 'Start')).toBe(start)
      expect(fact(details, 'End')).toBe(end)
      expect(within(details).queryByText(/< 2024|2035\+/)).not.toBeInTheDocument()
    }
  )
})
