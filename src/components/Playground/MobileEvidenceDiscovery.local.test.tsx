// SPDX-License-Identifier: AGPL-3.0-only
import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router'
import { usePersonaStore } from '@/store/usePersonaStore'
import { WORKSHOP_TOOLS } from '@/components/Playground/workshopRegistry'
import { evidenceForTool } from '@/components/Playground/toolEvidence'
import { playgroundToolMeta } from '@/components/Playground/toolFrame/toolMeta'
import { MobilePlaygroundView } from '@/components/Mobile/screens/MobilePlaygroundView'

beforeEach(() => usePersonaStore.setState({ selectedPersona: null }))

describe('Phone discovery preserves shared evidence scope', () => {
  it.each(['tls-simulator', 'hsm-capacity', 'qrng-demo'])(
    'phone %s card carries the How it runs word of its route and the sheet adds the same existing scope sentence',
    (id) => {
      const tool = WORKSHOP_TOOLS.find((tool) => tool.id === id)!
      const profile = evidenceForTool(id)!
      const howItRuns = playgroundToolMeta(id)!.howItRuns
      render(
        <MemoryRouter>
          <MobilePlaygroundView />
        </MemoryRouter>
      )
      fireEvent.change(screen.getByRole('searchbox'), { target: { value: tool.name } })
      const card = screen.getByRole('heading', { name: tool.name }).closest('li') as HTMLElement
      expect(within(card).getByText(howItRuns)).toBeInTheDocument()
      fireEvent.click(within(card).getByRole('button', { name: `Open ${tool.name}` }))
      const dialog = screen.getByRole('dialog', { name: tool.name })
      expect(within(dialog).getByText(howItRuns)).toBeInTheDocument()
      expect(within(dialog).getByText(profile.summary)).toBeInTheDocument()
    }
  )
})
