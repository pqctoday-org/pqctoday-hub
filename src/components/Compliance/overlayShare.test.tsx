// SPDX-License-Identifier: AGPL-3.0-only
// Share inside every Compliance item overlay (deep-link PR 4): the graph's Share and the record
// viewer's Copy link write the CLEAN canonical link — never the reader's filters — without
// closing the overlay.
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { CertificateViewerHost } from './CertificateViewerHost'
import { FrameworkConceptGraphModal } from './FrameworkConceptGraphModal'
import type { ComplianceRecord } from './types'

vi.mock('@/embed/platform', () => ({ isNativeApp: () => false }))
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))
vi.mock('./FrameworkConceptGraph', () => ({ FrameworkConceptGraph: () => null }))

const FILTERED = '/compliance?tab=landscape&q=tls&industry=Finance'

async function copyFromOverlay(
  shareName: RegExp,
  expectedPath: string,
  onClose: () => void,
  inline = false
) {
  // The concept graph opens in the page as a closed section, not as a dialog.
  const dialog = inline
    ? // eslint-disable-next-line testing-library/no-node-access -- the section is a plain container with no role
      (document.querySelector('[data-closed-section]') as HTMLElement)
    : screen.getAllByRole('dialog').at(-1)!
  fireEvent.click(within(dialog).getByRole('button', { name: shareName }))
  const menu = screen.getByRole('menu')
  expect(dialog.contains(menu)).toBe(false)
  const copy = within(menu).getByRole('button', { name: /Copy link/ })
  fireEvent.pointerDown(copy)
  fireEvent.mouseDown(copy)
  fireEvent.mouseUp(copy)
  fireEvent.click(copy)
  await vi.waitFor(() =>
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
      `${window.location.origin}${expectedPath}`
    )
  )
  expect(onClose).not.toHaveBeenCalled()
  expect(dialog).toBeInTheDocument()
}

describe('Compliance overlays — Share in the header', () => {
  beforeEach(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    })
  })

  it('FrameworkConceptGraphModal shares its parent framework link', async () => {
    const onClose = vi.fn()
    render(
      <MemoryRouter initialEntries={[FILTERED]}>
        <FrameworkConceptGraphModal
          isOpen
          onClose={onClose}
          centerConceptId="guidance:cnsa-2"
          title="CNSA 2.0"
          frameworkId="CNSA 2"
        />
      </MemoryRouter>
    )
    await copyFromOverlay(/^Share CNSA 2\.0/, '/compliance?framework=CNSA%202', onClose, true)
  })

  it('CertificateViewerHost copies /compliance?cert=<id> from its Copy link action', async () => {
    const onClose = vi.fn()
    const record = {
      id: 'A 8273',
      source: 'NIST',
      type: 'FIPS 140-3',
      status: 'Active',
      date: '2024-09-24',
      link: '',
      pqcCoverage: '',
      productName: 'Test Module',
      productCategory: 'Other',
      vendor: 'Acme',
      certificationLevel: '',
    } as unknown as ComplianceRecord
    render(
      <MemoryRouter initialEntries={['/compliance?tab=records&status=Active&cert=A%208273']}>
        <CertificateViewerHost isOpen onClose={onClose} record={record} />
      </MemoryRouter>
    )
    const viewer = screen.getByRole('complementary', { name: 'Record: Test Module' })
    fireEvent.click(within(viewer).getByRole('button', { name: 'Copy link' }))
    await vi.waitFor(() =>
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
        `${window.location.origin}/compliance?cert=A%208273`
      )
    )
    // Copying the link never closes the viewer, and the link never carries the reader's filters.
    expect(onClose).not.toHaveBeenCalled()
    expect(viewer).toBeInTheDocument()
  })
})
