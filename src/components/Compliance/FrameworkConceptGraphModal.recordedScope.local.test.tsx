// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { FrameworkConceptGraphModal } from './FrameworkConceptGraphModal'
vi.mock('./FrameworkConceptGraph', () => ({
  FrameworkConceptGraph: ({
    centerConceptId,
    height,
  }: {
    centerConceptId: string
    height: number
  }) => (
    <div>
      Existing graph {centerConceptId}, height {height}
    </div>
  ),
}))
vi.mock('@/embed/platform', () => ({ isNativeApp: () => false }))

describe('shared graph modal teaches mapping limits without changing navigation', () => {
  it('keeps the same graph identity, height contract, share action and Close callback', () => {
    const onClose = vi.fn()
    render(
      <MemoryRouter>
        <FrameworkConceptGraphModal
          isOpen
          centerConceptId="guidance:cnsa-2"
          title="Sample Framework"
          frameworkId="sample-framework"
          onClose={onClose}
        />
      </MemoryRouter>
    )
    // eslint-disable-next-line testing-library/no-node-access -- the section is a plain container with no role
    const dialog = document.querySelector('[data-closed-section]') as HTMLElement
    expect(within(dialog).getByText('Sample Framework')).toBeInTheDocument()
    expect(within(dialog).getByText(/These mappings are learning aids/)).toHaveTextContent(
      'not legal or conformance determinations'
    )
    expect(within(dialog).getByText(/Existing graph guidance:cnsa-2/)).toHaveTextContent(
      `height ${Math.min(700, window.innerHeight - 200)}`
    )
    expect(
      within(dialog).getByRole('button', { name: /^Share Sample Framework/ })
    ).toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('button', { name: /Concept Graph \(IR 8477 xwalk\)/ }))
    expect(onClose).toHaveBeenCalledOnce()
  })
})
