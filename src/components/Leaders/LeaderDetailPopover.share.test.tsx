// SPDX-License-Identifier: AGPL-3.0-only
// A person opened from another record shows in the one record viewer: Copy link copies the
// person's own address, and the Community page's facts and limits come with it.
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { leadersData } from '@/data/leadersData'
import { goPath } from '@/components/grammar/url/recordUrl'
import { LeaderDetailPopover } from './LeaderDetailPopover'
import { leaderTag } from './leadersPageParts'

vi.mock('@/services/knowledge/knowledgeReader', async () =>
  (await import('@/test/fixtures/fakeKnowledgeReader')).fakeKnowledgeReaderModule()
)
vi.mock('@/embed/platform', () => ({ isNativeApp: () => false }))
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))

describe('LeaderDetailPopover: the person in the record viewer', () => {
  beforeEach(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    })
  })

  it('copies the person’s own address, without closing', async () => {
    const leader = leadersData[0]!
    const onClose = vi.fn()
    render(
      <MemoryRouter initialEntries={['/library']}>
        <LeaderDetailPopover isOpen onClose={onClose} leader={leader} />
      </MemoryRouter>
    )
    await screen.findByRole('complementary', { name: /^Record:/ })
    fireEvent.click(screen.getByRole('button', { name: 'Copy link' }))
    await vi.waitFor(() =>
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
        `${window.location.origin}${goPath(leaderTag(leader))}`
      )
    )
    expect(onClose).not.toHaveBeenCalled()
  })

  it('shows the source limits the Community page shows', async () => {
    const leader = leadersData.find((l) => (l.vettingBody?.length ?? 0) > 0)!
    render(
      <MemoryRouter>
        <LeaderDetailPopover isOpen onClose={() => {}} leader={leader} />
      </MemoryRouter>
    )
    await screen.findByRole('complementary', { name: /^Record:/ })
    expect(screen.getByTestId('leader-source-limits')).toHaveTextContent(
      'These recorded names do not establish institutional review or endorsement of this profile.'
    )
  })

  it('renders nothing while closed', () => {
    render(
      <MemoryRouter>
        <LeaderDetailPopover isOpen={false} onClose={() => {}} leader={leadersData[0]!} />
      </MemoryRouter>
    )
    expect(screen.queryByRole('complementary')).toBeNull()
  })

  it('draws a person the knowledge file does not hold from the row, with its own address', async () => {
    const leader = { ...leadersData[0]!, leaderId: '', name: 'Ada Q. Lovelace' }
    render(
      <MemoryRouter>
        <LeaderDetailPopover isOpen onClose={() => {}} leader={leader} />
      </MemoryRouter>
    )
    const viewer = screen.getByRole('complementary', { name: 'Record: Ada Q. Lovelace' })
    expect(viewer).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Copy link' }))
    await vi.waitFor(() =>
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
        `${window.location.origin}/leaders?leader=Ada%20Q.%20Lovelace`
      )
    )
  })
})
