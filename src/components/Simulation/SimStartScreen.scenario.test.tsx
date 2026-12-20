// SPDX-License-Identifier: AGPL-3.0-only
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useRightPanelStore } from '@/store/useRightPanelStore'
import { SimPlayChoiceModal } from './SimPlayChoiceModal'
import { SimStartScreen } from './SimStartScreen'
import { SimulationStartBar } from './SimulationStartBar'

describe('the Simulation start', () => {
  beforeEach(() => useRightPanelStore.getState().close())

  it('names the same organization for the sample and for the guided tour', () => {
    render(
      <MemoryRouter>
        <SimStartScreen
          persona={null}
          phaseCount={9}
          introMinutes={10}
          overviewMinutes={37}
          hasReport={false}
          onPlaySample={vi.fn()}
          onWatch={vi.fn()}
          onImport={vi.fn()}
          fileInput={null}
        />
      </MemoryRouter>
    )
    for (const name of [/Play with a sample company/, /Watch a guided tour/])
      expect(screen.getByRole('button', { name })).toHaveTextContent(
        'Finance & Banking, United States.'
      )
  })

  it('has an Assistant button that opens and closes the panel', () => {
    render(
      <MemoryRouter>
        <SimulationStartBar />
      </MemoryRouter>
    )
    const button = screen.getByRole('button', { name: 'Ask the Assistant' })
    fireEvent.click(button)
    expect(useRightPanelStore.getState()).toMatchObject({ isOpen: true, activeTab: 'chat' })
    fireEvent.click(button)
    expect(useRightPanelStore.getState().isOpen).toBe(false)
  })

  it('puts Cancel before the tour choices and gives long runs in hours', () => {
    const onClose = vi.fn()
    render(
      <MemoryRouter>
        <SimPlayChoiceModal
          inline
          onClose={onClose}
          onStart={vi.fn()}
          defaultCard="climb"
          defaultPhase="p0"
          inputSource="sample"
        />
      </MemoryRouter>
    )
    const cancel = screen.getByRole('button', { name: 'Cancel' })
    const firstPlay = screen.getAllByRole('button', { name: 'Play' })[0]
    expect(
      cancel.compareDocumentPosition(firstPlay) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
    expect(screen.getByText(/^About [\d.]+ hours$/)).toBeInTheDocument()
    fireEvent.click(cancel)
    expect(onClose).toHaveBeenCalledOnce()
  })
})
