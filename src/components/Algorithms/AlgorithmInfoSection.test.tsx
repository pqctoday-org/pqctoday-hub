// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { AlgorithmInfoSection } from './AlgorithmInfoSection'

function Host({ start = false }: { start?: boolean }) {
  const [open, setOpen] = useState(start)
  return (
    <MemoryRouter>
      <Button type="button" onClick={() => setOpen(true)}>
        About the data
      </Button>
      <AlgorithmInfoSection open={open} onOpenChange={setOpen} />
    </MemoryRouter>
  )
}

describe('AlgorithmInfoSection', () => {
  it('is a closed section of the page, not a dialog, and opens from the page control', () => {
    render(<Host />)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.queryByText('Performance Data')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'About the data' }))
    expect(screen.getByText('Performance Data')).toBeInTheDocument()
    expect(screen.getByText('Data Sources')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('keeps the section header as the way to close it again', () => {
    render(<Host start />)
    const header = screen.getByRole('button', { name: /About this data/ })
    expect(header).toHaveAttribute('aria-expanded', 'true')
    fireEvent.click(header)
    expect(header).toHaveAttribute('aria-expanded', 'false')
  })
})
