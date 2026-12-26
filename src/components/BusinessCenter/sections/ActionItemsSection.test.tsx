// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { ListChecks } from 'lucide-react'
import { ActionItemsSection } from './ActionItemsSection'
import type { ActionItem, BusinessMetrics } from '../hooks/useBusinessMetrics'
import '@testing-library/jest-dom'

function item(title: string, priority: number): ActionItem {
  return {
    priority,
    icon: ListChecks,
    title,
    description: `${title} description`,
    action: { label: 'Open', path: '/assess' },
  }
}

describe('ActionItemsSection cards', () => {
  it('lists the steps in priority order as cards with one Open button each, capped by density', () => {
    const metrics = {
      actionItems: [
        item('Base urgent', 1),
        item('Base important', 2),
        item('Nudged to 0.7', 0.7),
        item('Below range', 0.2),
      ],
    } as unknown as BusinessMetrics

    render(
      <MemoryRouter>
        <ActionItemsSection metrics={metrics} cap={3} />
      </MemoryRouter>
    )

    expect(screen.getByRole('heading', { name: 'Next steps', level: 2 })).toBeInTheDocument()
    const titles = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(titles).toEqual(['Base urgent', 'Base important', 'Nudged to 0.7'])
    expect(screen.getAllByRole('button', { name: /^Open:/ })).toHaveLength(3)
    expect(screen.getByRole('button', { name: 'Show 1 more next step' })).toBeInTheDocument()
  })

  it('says the reader is on track when there is nothing to do', () => {
    render(
      <MemoryRouter>
        <ActionItemsSection metrics={{ actionItems: [] } as unknown as BusinessMetrics} />
      </MemoryRouter>
    )
    expect(screen.getByText(/on track/)).toBeInTheDocument()
  })
})
