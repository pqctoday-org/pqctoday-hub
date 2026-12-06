// SPDX-License-Identifier: AGPL-3.0-only
// The history viewer covers its parent's Share, so Copy link copies the entity link it is given.
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import type { RevisionEntry } from '@/hooks/useRevisions'
import { RevisionDrilldownPanel } from './RevisionDrilldownPanel'

vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))

const revisions: RevisionEntry[] = []

describe('RevisionDrilldownPanel: Copy link', () => {
  beforeEach(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    })
  })

  it('copies the entity link it is given, without closing', async () => {
    const onClose = vi.fn()
    render(
      <RevisionDrilldownPanel
        domain="library"
        entityId="FIPS 203"
        entityLabel="FIPS 203"
        revisions={revisions}
        onClose={onClose}
        sharePath="/library?ref=FIPS%20203"
      />
    )
    fireEvent.click(screen.getByRole('button', { name: 'Copy link' }))
    await vi.waitFor(() =>
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
        `${window.location.origin}/library?ref=FIPS%20203`
      )
    )
    expect(onClose).not.toHaveBeenCalled()
  })

  it('copies the current address when no link is given', async () => {
    render(
      <RevisionDrilldownPanel
        domain="module"
        entityId="m1"
        entityLabel="Module one"
        revisions={revisions}
        onClose={() => undefined}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: 'Copy link' }))
    await vi.waitFor(() =>
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(window.location.href)
    )
  })
})
