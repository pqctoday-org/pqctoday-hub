// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The About page says one thing about analytics and about where your data goes, built from
 * analyticsStatement.ts. A phone shows the same page as a laptop (there is no separate phone
 * About), so there is one copy of these sentences to hold.
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { DataPrivacySection } from './sections/DataPrivacySection'
import {
  ANALYTICS_DISCLOSURE,
  LOCAL_DATA_LEAVES_STATEMENT,
  EXPORT_EVENTS_CLAUSE,
  PAGE_ADDRESS_STATEMENT,
  SEARCH_SCRUB_CLAUSE,
} from './analyticsStatement'

vi.mock('@/embed/EmbedProvider', () => ({ useIsEmbedded: () => false }))

const plain = (text: string | null) => (text ?? '').replace(/\s+/g, ' ').trim()
const SHARED = {
  'the analytics disclosure': ANALYTICS_DISCLOSURE,
  'the page address statement': PAGE_ADDRESS_STATEMENT,
  'the search scrubbing clause': SEARCH_SCRUB_CLAUSE,
  'the exported-files clause': EXPORT_EVENTS_CLAUSE,
  'the statement of when local data leaves the device': LOCAL_DATA_LEAVES_STATEMENT,
}

function desktopText() {
  const { container } = render(<DataPrivacySection />)
  fireEvent.click(screen.getByRole('button', { name: /Data Privacy/ }))
  return plain(container.textContent)
}

describe('the About page says what it should about analytics', () => {
  for (const [name, text] of Object.entries(SHARED)) {
    it(`the page carries ${name}`, () => {
      expect(desktopText()).toContain(text)
    })
  }
})
