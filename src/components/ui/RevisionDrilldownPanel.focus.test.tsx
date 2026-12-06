// SPDX-License-Identifier: AGPL-3.0-only
// The history opens in the one record viewer. It is usually opened from inside another overlay,
// so the nested case is the one to prove: focus moves in, and Close hands it back to the opener.
import { useState } from 'react'
import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import FocusLock from 'react-focus-lock'
import { Button } from './button'
import { RevisionDrilldownPanel } from './RevisionDrilldownPanel'

function Host() {
  const [open, setOpen] = useState(false)
  return (
    <FocusLock returnFocus>
      <div role="dialog" aria-label="parent overlay">
        <Button type="button" onClick={() => setOpen(true)}>
          open history
        </Button>
        {open && (
          <RevisionDrilldownPanel
            domain="compliance"
            entityId="cnsa-2-0"
            entityLabel="CNSA 2.0"
            revisions={[]}
            onClose={() => setOpen(false)}
          />
        )}
      </div>
    </FocusLock>
  )
}

describe('RevisionDrilldownPanel focus, opened from inside another overlay', () => {
  it('moves focus into the record viewer and hands it back to the opener on Close', async () => {
    render(<Host />)
    const trigger = screen.getByRole('button', { name: 'open history' })
    trigger.focus()
    fireEvent.click(trigger)

    const viewer = screen.getByRole('complementary', { name: 'Record: CNSA 2.0' })
    await waitFor(() => expect(viewer.contains(document.activeElement)).toBe(true))
    expect(viewer).toHaveTextContent('Revision history')
    expect(viewer).toHaveTextContent('No revision records found.')

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('complementary', { name: 'Record: CNSA 2.0' })).toBeNull()
    await waitFor(() => expect(document.activeElement).toBe(trigger))
  })
})
