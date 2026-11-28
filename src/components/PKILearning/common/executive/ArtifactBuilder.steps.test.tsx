// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The guided planner layout (`layout="steps"`): the step strip, one step at a time as a wizard
 * step (Step n of N, Continue, Back), and the document beside the steps.
 */
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { ToolSeedContext, useToolSeedStore } from '@/components/BusinessCenter/lib/toolSeedContext'
import { ArtifactBuilder, type ArtifactSection } from './ArtifactBuilder'

const sections: ArtifactSection[] = [
  {
    id: 'one',
    title: 'Step 1 — Scope',
    description: 'What is the plan for?',
    fields: [
      {
        id: 'asset',
        label: 'Asset',
        type: 'select',
        options: [
          { value: 'tls', label: 'TLS' },
          { value: 'ssh', label: 'SSH' },
        ],
        defaultValue: 'tls',
      },
    ],
  },
  {
    id: 'two',
    title: 'Step 2 — Notes',
    fields: [{ id: 'note', label: 'Note', type: 'text', defaultValue: 'first note' }],
  },
]

function InFrame({ guided = false }: { guided?: boolean }) {
  const store = useToolSeedStore()
  return (
    <MemoryRouter initialEntries={['/business/tools/x']}>
      <ToolSeedContext.Provider value={store.api}>
        <ArtifactBuilder
          title="Sample plan"
          sections={sections}
          layout="steps"
          guidedPlan={guided}
          sampleFill={{ one: { asset: 'ssh' } }}
          onExport={() => {}}
        />
      </ToolSeedContext.Provider>
    </MemoryRouter>
  )
}

describe('guided planner steps', () => {
  it('keeps a blank business plan out of exports until a real choice is made', () => {
    render(<InFrame guided />)
    expect(screen.getByText('No plan yet.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
    expect(screen.getByRole('radio', { name: 'TLS' })).toHaveAttribute('aria-checked', 'false')
    fireEvent.click(screen.getByRole('radio', { name: 'SSH' }))
    expect(screen.queryByText('No plan yet.')).toBeNull()
    expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled()
    fireEvent.click(screen.getByRole('button', { name: 'Start blank' }))
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Load sample' }))
    expect(screen.getByRole('radio', { name: 'SSH' })).toHaveAttribute('aria-checked', 'true')
  })

  it('shows one step as a wizard step, with its question as a radio group and Step n of N', () => {
    render(<InFrame />)
    expect(screen.getByText('Step 1 of 2')).toBeInTheDocument()
    expect(screen.getByRole('radiogroup', { name: 'Asset' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Note')).toBeNull()
    expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled()
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull()
  })

  it('Continue moves on, Back keeps the answer, and the last step says Finish', () => {
    render(<InFrame />)
    fireEvent.click(screen.getByRole('radio', { name: 'SSH' }))
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(screen.getByText('Step 2 of 2')).toBeInTheDocument()
    expect(screen.getByLabelText('Note')).toHaveValue('first note')
    expect(screen.getByRole('button', { name: 'Finish' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(screen.getByRole('radio', { name: 'SSH' })).toHaveAttribute('aria-checked', 'true')
  })

  it('draws the document beside the steps, and it follows what was chosen', () => {
    render(<InFrame />)
    const panel = screen.getByRole('complementary', { name: 'Sample plan document' })
    expect(within(panel).getByText(/tls/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: 'SSH' }))
    expect(within(panel).getByText(/ssh/)).toBeInTheDocument()
  })
})
