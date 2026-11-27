// SPDX-License-Identifier: AGPL-3.0-only
//
// Deep-link PR 4 (2026-09-29): a phone item sheet covers the header's Share,
// so every sheet that shows ONE item carries its own Share next to Close —
// and it copies the CLEAN canonical link (page + the one param that reopens
// the item), never the reader's filters, tab or sort. The catalog pages (Library, Threats,
// Patents, Community, Compliance, Migrate, Algorithms) open records in the one record viewer,
// whose Copy link is tested with the viewer.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, within, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import type { ReactElement } from 'react'
import '@testing-library/jest-dom'
import { PROTOCOL_MATRIX } from '@/data/pqcProtocolMatrix'
import { BUSINESS_TOOLS } from '@/components/BusinessCenter/businessToolsRegistry'
import { WORKSHOP_TOOLS } from '@/components/Playground/workshopRegistry'
import { useMigrateSelectionStore } from '@/store/useMigrateSelectionStore'
import { usePersonaStore } from '@/store/usePersonaStore'
import { MobileProtocolMatrixView } from './MobileProtocolMatrixView'
import { MobileBusinessToolsView } from './MobileBusinessToolsView'
import { MobilePlaygroundView } from './MobilePlaygroundView'

const writeText = vi.fn<(text: string) => Promise<void>>()

beforeEach(() => {
  writeText.mockReset().mockResolvedValue(undefined)
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
  window.localStorage.clear()
  usePersonaStore.setState({ selectedPersona: null, selectedIndustries: [], selectedRegion: null })
  useMigrateSelectionStore.setState({ plan: [], choice: {}, nameToProductId: {} })
})
afterEach(() => vi.restoreAllMocks())

function renderAt(path: string, ui: ReactElement) {
  return render(<MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>)
}

/** Clicks the sheet's own Share, then Copy link in the (portaled) menu. */
async function copyLinkFrom(testId: string): Promise<string> {
  const sheet = await screen.findByTestId(testId)
  fireEvent.click(within(sheet).getByRole('button', { name: /^Share / }))
  fireEvent.click(within(screen.getByRole('menu')).getByRole('button', { name: 'Copy link' }))
  await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1))
  return writeText.mock.calls[0][0]
}

const abs = (path: string) => `${window.location.origin}${path}`
const enc = encodeURIComponent

describe('mobile item sheets share their clean canonical link', () => {
  it('Protocol matrix → /algorithms?tab=support&protocol=', async () => {
    const row = PROTOCOL_MATRIX[0]
    renderAt(`/algorithms?tab=support&protocol=${enc(row.id)}`, <MobileProtocolMatrixView />)
    expect(await copyLinkFrom('protocol-matrix-detail-sheet')).toBe(
      abs(`/algorithms?tab=support&protocol=${enc(row.id)}`)
    )
  })

  it('Business tool → /business/tools/<id>', async () => {
    const tool = BUSINESS_TOOLS.find((t) => t.id !== 'crypto-architecture-diagram')!
    renderAt('/business/tools', <MobileBusinessToolsView />)
    fireEvent.click(screen.getByText(tool.name).closest('button')!)
    expect(await copyLinkFrom('business-tool-detail-sheet')).toBe(
      abs(`/business/tools/${enc(tool.id)}`)
    )
  })

  it('Playground tool → /playground/<id>', async () => {
    const dropped = new Set(['vpn-sim', 'mls-group-messaging', 'openssl-studio'])
    const tool = WORKSHOP_TOOLS.find((t) => !t.sandbox && !dropped.has(t.id))!
    renderAt('/playground', <MobilePlaygroundView />)
    fireEvent.click(screen.getByText(tool.name).closest('button')!)
    expect(await copyLinkFrom('playground-tool-detail-sheet')).toBe(
      abs(`/playground/${enc(tool.id)}`)
    )
  })
})
