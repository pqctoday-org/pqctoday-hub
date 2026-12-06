// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { clearDismissedNotices } from '@/components/grammar/FixedLines'
import { getCurrentVersion, useVersionStore } from '@/store/useVersionStore'
import { ReleaseNotice, releaseLabel } from './ReleaseNotice'

function Where() {
  const loc = useLocation()
  return <p data-testid="where">{`${loc.pathname}${loc.hash}`}</p>
}

function renderHome() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<ReleaseNotice />} />
        <Route path="/changelog" element={<Where />} />
      </Routes>
    </MemoryRouter>
  )
}

const version = getCurrentVersion()

describe('Home release notice (the retired What’s New pop-up)', () => {
  beforeEach(() => {
    clearDismissedNotices()
    useVersionStore.setState({ lastSeenVersion: '4.0.0', isFirstVisit: false })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('reads "4.232.0" as "4.232" and keeps a patch number', () => {
    expect(releaseLabel('4.232.0')).toBe('4.232')
    expect(releaseLabel('4.232.1')).toBe('4.232.1')
  })

  it('shows one line naming the running release, with a link to its changelog entry and no dialog', () => {
    renderHome()
    const line = screen.getByTestId('release-notice')
    expect(line).toHaveTextContent(`Updated to ${releaseLabel(version)}`)
    expect(screen.getByRole('link', { name: /what's new/i })).toHaveAttribute(
      'href',
      `/changelog#v${version}`
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows on a first visit too (nothing seen yet), as the pop-up did, and dismissing records the release', async () => {
    const user = userEvent.setup()
    useVersionStore.setState({ lastSeenVersion: null, isFirstVisit: true })
    renderHome()
    expect(screen.getByTestId('release-notice')).toHaveTextContent(
      `Updated to ${releaseLabel(version)}`
    )
    await user.click(screen.getByRole('button', { name: 'Dismiss notice' }))
    expect(useVersionStore.getState().lastSeenVersion).toBe(version)
    expect(useVersionStore.getState().isFirstVisit).toBe(false)
  })

  it('shows nothing once the running version has been seen', () => {
    useVersionStore.setState({ lastSeenVersion: version })
    renderHome()
    expect(screen.queryByTestId('release-notice')).not.toBeInTheDocument()
  })

  it('following the link opens the changelog at the release and marks it seen', async () => {
    const user = userEvent.setup()
    renderHome()
    await user.click(screen.getByRole('link', { name: /what's new/i }))
    expect(screen.getByTestId('where')).toHaveTextContent(`/changelog#v${version}`)
    expect(useVersionStore.getState().lastSeenVersion).toBe(version)
  })

  it('dismissing the line hides it and marks the release seen', async () => {
    const user = userEvent.setup()
    renderHome()
    await user.click(screen.getByRole('button', { name: 'Dismiss notice' }))
    expect(screen.queryByTestId('release-notice')).not.toBeInTheDocument()
    expect(useVersionStore.getState().lastSeenVersion).toBe(version)
  })

  it('is left out in an automated browser, so the prerendered Home does not carry it', () => {
    vi.stubGlobal('navigator', { ...navigator, webdriver: true })
    renderHome()
    expect(screen.queryByTestId('release-notice')).not.toBeInTheDocument()
  })
})
