// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable testing-library/no-container -- the part markers are data attributes, not roles */
// The tool page's brief card (T2), the next cards (T11) and the page header's tool-page slots.
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { ForYouLine, PageHeader } from './parts'
import { NextCards, ToolBriefCard } from './tool/components'

describe('ToolBriefCard', () => {
  it('keeps the description, the reader line, the example and the runtime note in one card', () => {
    render(
      <MemoryRouter>
        <ToolBriefCard
          whatYouWillDo="Pick a size."
          more={<p>The rest.</p>}
          forYou={<ForYouLine roleName="Researcher" content={<p>A note.</p>} />}
          workedExample="Ten devices, three sites."
          runtimeAndPrivacy="Arithmetic only."
          practises={{ to: '/learn/pki', title: 'PKI' }}
        />
      </MemoryRouter>
    )
    const card = screen.getByRole('region', { name: 'What you will do' })
    expect(card).toHaveTextContent('What you will do: Pick a size.')
    expect(card).toHaveTextContent('For you, Researcher:')
    expect(card).toHaveTextContent('Worked example')
    expect(card).toHaveTextContent('Ten devices, three sites.')
    expect(card).toHaveTextContent('Runtime and privacy')
    expect(screen.getByRole('link', { name: 'PKI' })).toHaveAttribute('href', '/learn/pki')
  })

  it('draws only what it is given', () => {
    render(<ToolBriefCard whatYouWillDo="Only this." />)
    const card = screen.getByRole('region', { name: 'What you will do' })
    expect(card).not.toHaveTextContent('Worked example')
    expect(card).not.toHaveTextContent('Runtime and privacy')
  })
})

describe('NextCards', () => {
  it('draws one link card per entry and nothing for an empty list', () => {
    const { container, rerender } = render(
      <MemoryRouter>
        <NextCards
          cards={[{ id: 'a', eyebrow: 'Next in X', title: 'Tool A', to: '/playground/a' }]}
        />
      </MemoryRouter>
    )
    expect(screen.getByRole('link', { name: /Tool A/ })).toHaveAttribute('href', '/playground/a')
    rerender(
      <MemoryRouter>
        <NextCards cards={[]} />
      </MemoryRouter>
    )
    expect(container.querySelector('[data-slot-part="next-cards"]')).toBeNull()
  })
})

describe('PageHeader title row', () => {
  it('puts a chip beside the title and an action at the right end', () => {
    render(
      <PageHeader
        title="Envelope Encryption"
        titleAside={<span>Real cryptography</span>}
        actions={<a href="/learn/x">Back to X</a>}
      />
    )
    expect(screen.getByRole('heading', { name: 'Envelope Encryption' })).toBeInTheDocument()
    expect(screen.getByText('Real cryptography')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to X' })).toBeInTheDocument()
  })

  it('draws the plain title as before without them', () => {
    const { container } = render(<PageHeader title="Plain" />)
    expect(container.querySelector('header > h1')).not.toBeNull()
  })
})
