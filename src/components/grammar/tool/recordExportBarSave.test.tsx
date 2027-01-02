// SPDX-License-Identifier: AGPL-3.0-only
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { guardedJSONStorage } from '@/store/guardedStorage'
import { RecordExportBar } from './components'

const useDocs = create<{ n: number; add: () => void }>()(
  persist((set) => ({ n: 0, add: () => set((s) => ({ n: s.n + 1 })) }), {
    name: 'save-bar-test',
    storage: guardedJSONStorage(),
  })
)

function Tool() {
  const [at, setAt] = useState<number | null>(null)
  return (
    <RecordExportBar
      pinSave
      onSave={() => {
        useDocs.getState().add()
        setAt(Date.now())
      }}
      saved={at === null ? undefined : { store: 'Command Center', at, onOpen: () => {} }}
    />
  )
}

afterEach(() => vi.restoreAllMocks())

describe('RecordExportBar Save feedback', () => {
  it('says Saved on the button and above it once the save is stored', () => {
    render(<Tool />)
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByRole('button', { name: 'Saved ✓' })).toBeInTheDocument()
    expect(screen.getByTestId('pinned-saved')).toHaveTextContent('Saved to Command Center')
    expect(screen.queryByTestId('save-failed')).not.toBeInTheDocument()
  })

  it('never says Saved when the browser dropped the write', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })
    render(<Tool />)
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByTestId('save-failed')).toHaveTextContent('Not saved')
    expect(screen.queryByRole('button', { name: 'Saved ✓' })).not.toBeInTheDocument()
    expect(screen.queryByTestId('pinned-saved')).not.toBeInTheDocument()
  })
})
