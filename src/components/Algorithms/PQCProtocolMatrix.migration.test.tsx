// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import '@testing-library/jest-dom'
import { PQCProtocolMatrix } from './PQCProtocolMatrix'

vi.mock('@/services/knowledge/knowledgeReader', async () =>
  (await import('@/test/fixtures/fakeKnowledgeReader')).fakeKnowledgeReaderModule()
)
const viewerOf = () => screen.findByRole('complementary', { name: /^Record:/ })

function Probe() {
  return <span data-testid="url-search">{useLocation().search}</span>
}
const renderAt = (entry: string) =>
  render(
    <MemoryRouter initialEntries={[entry]}>
      <PQCProtocolMatrix />
      <Probe />
    </MemoryRouter>
  )
const urlSearch = () => screen.getByTestId('url-search').textContent ?? ''
const searchBox = () => screen.getByLabelText('Search protocols') as HTMLInputElement
const rowFor = (container: HTMLElement, id: string) =>
  // eslint-disable-next-line testing-library/no-node-access, testing-library/no-container
  container.querySelector(`[data-deeplink-id="${id}"]`)

describe('PQCProtocolMatrix — successor button keeps the address bar in step', () => {
  it('opens the successor and writes ?protocol=<successor> (table row)', async () => {
    renderAt('/algorithms?tab=support')
    fireEvent.click(screen.getByRole('button', { name: /no PQC path → TLS 1\.3/ }))
    expect(urlSearch()).toContain('protocol=tls-1-3')
    expect(await viewerOf()).toHaveTextContent('tls-1-3')
  })

  it('replaces ?protocol=<deprecated> with the successor when the reader arrived on a deprecated row', async () => {
    renderAt('/algorithms?tab=support&protocol=tls-1-2')
    expect(urlSearch()).toContain('protocol=tls-1-2')
    fireEvent.click(
      within(await viewerOf()).getByRole('button', { name: /no PQC path → TLS 1\.3/ })
    )
    expect(urlSearch()).toContain('protocol=tls-1-3')
    expect(urlSearch()).not.toContain('protocol=tls-1-2')
  })

  it('an older detailed-view link shows the same table with the way out', () => {
    renderAt('/algorithms?tab=support&matrixView=detailed')
    fireEvent.click(screen.getByRole('button', { name: /no PQC path → TLS 1\.3/ }))
    expect(urlSearch()).toContain('protocol=tls-1-3')
  })

  it('lists the deprecated protocols a row replaces, and opens one from the viewer', async () => {
    renderAt('/algorithms?tab=support&protocol=tls-1-3')
    const viewer = await viewerOf()
    expect(viewer).toHaveTextContent(/replaces/)
    fireEvent.click(within(viewer).getByRole('button', { name: 'SSL 3.0' }))
    expect(urlSearch()).toContain('protocol=ssl-3-0')
  })
})

describe('PQCProtocolMatrix — deprecated rows are reachable', () => {
  it('a deep link to a deprecated row keeps that row in the table after the viewer closes', async () => {
    const { container } = renderAt('/algorithms?tab=support&protocol=ikev1')
    expect(rowFor(container, 'ikev1')).not.toBeNull()
    fireEvent.click(within(await viewerOf()).getByRole('button', { name: 'Close' }))
    expect(urlSearch()).not.toContain('protocol=')
    expect(rowFor(container, 'ikev1')).not.toBeNull()
    expect(screen.getByRole('button', { name: /Hide deprecated/ })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
  })

  it('stays hidden by default when no deprecated row was asked for', () => {
    const { container } = renderAt('/algorithms?tab=support')
    expect(rowFor(container, 'ikev1')).toBeNull()
    expect(screen.getByRole('button', { name: /Show deprecated/ })).toHaveAttribute(
      'aria-pressed',
      'false'
    )
  })

  it.each([
    ['IKEv1', 'ikev1'],
    ['SSL 3.0', 'ssl-3-0'],
    ['TLS 1.0', 'tls-1-0-1-1'],
  ])('searching "%s" finds the deprecated row', (text, id) => {
    const { container } = renderAt('/algorithms?tab=support')
    expect(rowFor(container, id)).toBeNull()
    fireEvent.change(searchBox(), { target: { value: text } })
    expect(rowFor(container, id)).not.toBeNull()
    expect(screen.queryByText(/No protocols match/)).not.toBeInTheDocument()
  })

  it('clearing the search hides the deprecated rows again', () => {
    const { container } = renderAt('/algorithms?tab=support')
    fireEvent.change(searchBox(), { target: { value: 'IKEv1' } })
    expect(rowFor(container, 'ikev1')).not.toBeNull()
    fireEvent.change(searchBox(), { target: { value: '' } })
    expect(rowFor(container, 'ikev1')).toBeNull()
  })
})

describe('PQCProtocolMatrix — the deprecated toggle says what the table is doing', () => {
  it('while a search reveals deprecated rows (even by a non-name query) the button says so and is not offered', () => {
    const { container } = renderAt('/algorithms?tab=support')
    expect(screen.getByRole('button', { name: 'Show deprecated (5)' })).toBeEnabled()
    // "RFC 9395" is in IKEv1's description, not in any protocol name.
    fireEvent.change(searchBox(), { target: { value: 'RFC 9395' } })
    expect(rowFor(container, 'ikev1')).not.toBeNull()
    const button = screen.getByRole('button', { name: /Deprecated shown by search/ })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByRole('button', { name: /^(Show|Hide) deprecated/ })).toBeNull()
  })

  it('goes back to "Show deprecated" when the search is cleared', () => {
    renderAt('/algorithms?tab=support')
    fireEvent.change(searchBox(), { target: { value: 'RFC 9395' } })
    fireEvent.change(searchBox(), { target: { value: '' } })
    const button = screen.getByRole('button', { name: 'Show deprecated (5)' })
    expect(button).toBeEnabled()
    expect(button).toHaveAttribute('aria-pressed', 'false')
  })

  it('keeps "Hide deprecated" working when the reader turned the toggle on before searching', () => {
    const { container } = renderAt('/algorithms?tab=support')
    fireEvent.click(screen.getByRole('button', { name: 'Show deprecated (5)' }))
    fireEvent.change(searchBox(), { target: { value: 'RFC 9395' } })
    const button = screen.getByRole('button', { name: 'Hide deprecated (5)' })
    expect(button).toBeEnabled()
    fireEvent.click(button)
    // Search still lists the matching deprecated row; the toggle is now off again.
    expect(rowFor(container, 'ikev1')).not.toBeNull()
    expect(screen.getByRole('button', { name: /Deprecated shown by search/ })).toBeDisabled()
  })

  it('the row counter counts the deprecated rows a search can reach', () => {
    renderAt('/algorithms?tab=support')
    fireEvent.change(searchBox(), { target: { value: 'RFC 9395' } })
    expect(screen.getByText('rows').textContent).toBeTruthy()
    // total shown after the slash is all 35 rows while searching
    expect(screen.getByText('rows').parentElement).toHaveTextContent(/\/\s*35\s*rows/)
  })
})

describe('PQCProtocolMatrix — specification chips never dead-end', () => {
  it('opens the cited page in a new tab when the Library does not hold it', async () => {
    renderAt('/algorithms?tab=support&protocol=kmip')
    const chip = within(await viewerOf()).getAllByRole('link', { name: /KMIP 3\.0 CSD02/ })[0]
    expect(chip).toHaveAttribute('href', 'https://docs.oasis-open.org/kmip/kmip-spec/v3.0/')
    expect(chip).toHaveAttribute('target', '_blank')
    expect(chip).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('opens the Library entry for a vendor id that used to miss', async () => {
    renderAt('/algorithms?tab=support&protocol=pkcs11')
    const chip = within(await viewerOf()).getAllByRole('link', {
      name: /PKCS#11 v3\.2 OS|pkcs11-spec/i,
    })[0]
    expect(chip.getAttribute('href')).toBe('/library?ref=PKCS11-V32-OS-OASIS')
    expect(chip).not.toHaveAttribute('target')
  })
})
