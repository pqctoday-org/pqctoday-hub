// SPDX-License-Identifier: AGPL-3.0-only
// The optional props the site pages added to the grammar: a controlled accordion, a level-2 header
// for pages shown in a drawer, the role-button class for links, and an empty state that names its thing.
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import {
  AccordionGroup,
  CardGrid,
  NumberedProse,
  NumberedSection,
  PageHeader,
  ProseBlock,
  StepStrip,
  Workbench,
  roleButtonClass,
} from './index'
import { MemoryRouter, useLocation } from 'react-router'

const items = [
  { id: 'a', title: 'First', content: <p>Alpha</p> },
  { id: 'b', title: 'Second', content: <p>Beta</p> },
]

describe('AccordionGroup, controlled', () => {
  it('shows the item named by openId and reports each change', () => {
    const onOpenChange = vi.fn()
    const { rerender } = render(
      <AccordionGroup title="Group" items={items} openId="b" onOpenChange={onOpenChange} />
    )
    expect(screen.getByRole('button', { name: /Second/ })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('button', { name: /First/ })).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(screen.getByRole('button', { name: /First/ }))
    expect(onOpenChange).toHaveBeenLastCalledWith('a')
    // The owner decides: until openId changes, the open item stays.
    expect(screen.getByRole('button', { name: /Second/ })).toHaveAttribute('aria-expanded', 'true')
    rerender(
      <AccordionGroup title="Group" items={items} openId={null} onOpenChange={onOpenChange} />
    )
    expect(screen.queryAllByRole('button', { expanded: true })).toHaveLength(0)
    fireEvent.click(screen.getByRole('button', { name: /First/ }))
    fireEvent.click(screen.getByRole('button', { name: /First/ }))
    expect(onOpenChange).toHaveBeenLastCalledWith('a')
  })

  it('stays closed by default and uncontrolled without openId', () => {
    render(<AccordionGroup title="Group" items={items} />)
    expect(screen.getAllByRole('button', { expanded: false })).toHaveLength(2)
    fireEvent.click(screen.getByRole('button', { name: /First/ }))
    expect(screen.getByRole('button', { name: /First/ })).toHaveAttribute('aria-expanded', 'true')
  })

  it('names what is missing in its empty state', () => {
    render(<AccordionGroup title="Group" items={[]} status="empty" emptyThing="questions" />)
    expect(screen.getByText('No questions match these filters.')).toBeInTheDocument()
  })
})

describe('CardGrid empty state', () => {
  it('names what is missing', () => {
    render(<CardGrid title="Cards" cards={[]} emptyThing="tools" />)
    expect(screen.getByText('No tools match these filters.')).toBeInTheDocument()
  })
})

describe('PageHeader level', () => {
  it('is an H1 by default and an H2 inside a drawer', () => {
    const { rerender } = render(<PageHeader title="Title" />)
    expect(screen.getByRole('heading', { level: 1, name: 'Title' })).toBeInTheDocument()
    rerender(<PageHeader title="Title" headingLevel={2} />)
    expect(screen.getByRole('heading', { level: 2, name: 'Title' })).toBeInTheDocument()
  })
})

describe('roleButtonClass', () => {
  it('gives a link the look of a role button', () => {
    expect(roleButtonClass('primary')).toContain('bg-primary')
    expect(roleButtonClass()).toContain('border-ink')
    expect(roleButtonClass('quiet', true)).toContain('min-h-[36px]')
  })

  it('merges its classes as <Button> does: the label wraps, quiet keeps 6 px padding', () => {
    const words = (c: string) => c.split(/\s+/)
    for (const role of ['primary', 'secondary', 'quiet'] as const) {
      for (const dense of [false, true]) {
        const c = words(roleButtonClass(role, dense))
        expect(c).toContain('whitespace-normal')
        expect(c).not.toContain('whitespace-nowrap')
      }
    }
    const quiet = words(roleButtonClass('quiet'))
    expect(quiet).toContain('px-1.5')
    expect(quiet).not.toContain('px-5')
    const quietDense = words(roleButtonClass('quiet', true))
    expect(quietDense).toContain('px-1.5')
    expect(quietDense).not.toContain('px-3.5')
    // The merge keeps the whole focus ring (width, offset, colour, style are separate groups).
    for (const role of ['primary', 'secondary', 'quiet'] as const) {
      expect(words(roleButtonClass(role))).toEqual(
        expect.arrayContaining([
          'focus-visible:outline-3',
          'focus-visible:outline-offset-2',
          'focus-visible:outline-ring',
          'focus-visible:outline-solid',
        ])
      )
    }
    const extra = words(roleButtonClass('secondary', false, 'w-full px-2'))
    expect(extra).toContain('w-full')
    expect(extra).toContain('px-2')
    expect(extra).not.toContain('px-5')
  })
})

describe('ProseBlock options', () => {
  it('lists a section whose body brings its own heading without adding a second heading', () => {
    render(
      <ProseBlock
        title="Prose"
        hideTitle
        wide
        sections={[
          {
            id: 'about-sbom',
            heading: 'Software Bill of Materials',
            hideHeading: true,
            dataAttrs: { 'data-workshop-target': 'section-sbom' },
            body: <h2>Software Bill of Materials</h2>,
          },
        ]}
      />
    )
    expect(screen.getAllByRole('heading', { name: 'Software Bill of Materials' })).toHaveLength(1)
    // the contents rail is in the page twice (a sheet on phones, a rail on desktop)
    for (const link of screen.getAllByRole('link', {
      name: 'Software Bill of Materials',
      hidden: true,
    }))
      expect(link).toHaveAttribute('href', '#about-sbom')
    const section = document.getElementById('about-sbom')!
    expect(section).toHaveAttribute('data-workshop-target', 'section-sbom')
    expect(section).toHaveAttribute('aria-label', 'Software Bill of Materials')
  })
})

describe('NumberedProse', () => {
  const Where = () => <output data-testid="where">{useLocation().hash}</output>
  const page = (hash: string) =>
    render(
      <MemoryRouter initialEntries={[`/policy${hash}`]}>
        <NumberedProse title="Policy" oldAnchorPrefix="policy-">
          <NumberedSection number={4} slug="requests" title="Requests to modify content">
            <p>Body</p>
          </NumberedSection>
        </NumberedProse>
        <Where />
      </MemoryRouter>
    )

  it('names each section by the slug of its numbered heading', () => {
    page('')
    expect(document.getElementById('4-requests-to-modify-content')).not.toBeNull()
    expect(
      screen.getByRole('heading', { name: '4. Requests to modify content' })
    ).toBeInTheDocument()
  })

  it('sends an older #policy-<slug> address to the new anchor', async () => {
    page('#policy-requests')
    expect(await screen.findByText('#4-requests-to-modify-content')).toBeInTheDocument()
  })
})

describe('CardGrid action options', () => {
  it('has no action for a card that only informs, and opens an external action in a new tab', () => {
    render(
      <MemoryRouter>
        <CardGrid
          title="Cards"
          cards={[
            { id: 'a', title: 'Plain card' },
            {
              id: 'b',
              title: 'Tier',
              action: { label: 'Sponsor', href: 'https://example.org/x', external: true },
            },
            { id: 'c', title: 'Inside', action: { label: 'Open page', href: '/revisions' } },
          ]}
        />
      </MemoryRouter>
    )
    expect(screen.getAllByRole('link')).toHaveLength(2)
    const external = screen.getByRole('link', { name: 'Sponsor' })
    expect(external).toHaveAttribute('target', '_blank')
    expect(external).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.getByRole('link', { name: 'Open page' })).toHaveAttribute('href', '/revisions')
  })
})

describe('StepStrip, vertical with detail, mark, extra and trailing', () => {
  it('stacks the stages, names each circle, and shows the second line, the marker and the trailing node', () => {
    const onSelect = vi.fn()
    render(
      <StepStrip
        label="Phases"
        orientation="vertical"
        currentId="p1"
        doneIds={['p0']}
        onSelect={onSelect}
        steps={[
          { id: 'p0', label: 'Mandate', mark: '0', detail: 'cleared · Aware' },
          {
            id: 'p1',
            label: 'Discovery',
            mark: '1',
            detail: 'active · Unaware',
            extra: <span>parallel with 2</span>,
            trailing: <span>ring</span>,
          },
        ]}
      />
    )
    const list = screen.getByRole('list', { name: 'Phases' })
    expect(list.className).toContain('flex-col')
    expect(screen.getByText('active · Unaware')).toBeInTheDocument()
    expect(screen.getByText('parallel with 2')).toBeInTheDocument()
    expect(screen.getByText('ring')).toBeInTheDocument()
    // The current stage is the step; a done stage carries a tick (its circle shows no number).
    expect(screen.getByRole('button', { name: /Discovery/ }).closest('li')).toHaveAttribute(
      'aria-current',
      'step'
    )
    expect(screen.getByText('(done)')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Discovery/ }))
    expect(onSelect).toHaveBeenCalledWith('p1')
  })

  it('keeps the default row and the position numbers without the new props', () => {
    render(
      <StepStrip
        label="Stages"
        currentId="a"
        steps={[
          { id: 'a', label: 'One' },
          { id: 'b', label: 'Two' },
        ]}
      />
    )
    // The horizontal row scrolls in its wrapper, never the list itself.
    const list = screen.getByRole('list', { name: 'Stages' })
    expect(list.className).not.toContain('overflow-x-auto')
    expect(list.parentElement?.className).toContain('overflow-x-auto')
    expect(screen.getByText('2')).toBeInTheDocument()
  })
})

describe('Workbench with no instrument yet', () => {
  it('gives the controls the whole width and draws no instrument column', () => {
    const { rerender } = render(
      <Workbench title="Move" controls={<p>Options</p>} run={null} instrument={null} />
    )
    expect(document.querySelector('[data-workbench="instrument"]')).toBeNull()
    expect(document.querySelector('[data-workbench="controls"]')).not.toBeNull()
    rerender(
      <Workbench title="Move" controls={<p>Options</p>} run={null} instrument={<p>Outcome</p>} />
    )
    expect(document.querySelector('[data-workbench="instrument"]')).not.toBeNull()
    expect(screen.getByText('Outcome')).toBeInTheDocument()
  })
})

describe('CardGrid: a small Save toggle and a start action', () => {
  const card = {
    id: 'a',
    title: 'Tool A',
    action: { label: 'Open', ariaLabel: 'Open Tool A', href: '/tools/a' },
  }

  it('draws Save as a bookmark toggle with aria-pressed, beside the title, and reports each press', () => {
    const onToggle = vi.fn()
    const { rerender } = render(
      <MemoryRouter>
        <CardGrid
          title="Tools"
          cards={[{ ...card, bookmark: { label: 'Add to My tools', pressed: false, onToggle } }]}
        />
      </MemoryRouter>
    )
    const save = screen.getByRole('button', { name: 'Add to My tools' })
    expect(save).toHaveAttribute('aria-pressed', 'false')
    expect(save.className).toContain('max-md:min-h-touch')
    fireEvent.click(save)
    expect(onToggle).toHaveBeenCalledTimes(1)
    rerender(
      <MemoryRouter>
        <CardGrid
          title="Tools"
          cards={[
            { ...card, bookmark: { label: 'Remove from My tools', pressed: true, onToggle } },
          ]}
        />
      </MemoryRouter>
    )
    expect(screen.getByRole('button', { name: 'Remove from My tools' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    // Save never replaces the card's one action.
    expect(screen.getByRole('link', { name: 'Open Tool A' })).toHaveAttribute('href', '/tools/a')
  })

  it('keeps a card without them as it was: one link, no buttons', () => {
    render(
      <MemoryRouter>
        <CardGrid title="Tools" cards={[card]} />
      </MemoryRouter>
    )
    expect(screen.getByRole('link', { name: 'Open Tool A' })).toBeInTheDocument()
    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })

  it('draws the start action after the open action, and it can be disabled', () => {
    const onClick = vi.fn()
    render(
      <MemoryRouter>
        <CardGrid
          title="Tools"
          cards={[{ ...card, startAction: { label: 'Start runtime', onClick, disabled: true } }]}
        />
      </MemoryRouter>
    )
    const start = screen.getByRole('button', { name: 'Start runtime' })
    expect(start).toBeDisabled()
    expect(
      screen.getByRole('link', { name: 'Open Tool A' }).compareDocumentPosition(start) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
  })
})
