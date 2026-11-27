// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The optional props the For You and Report lane added to the shared parts (4.229.0). Each is new
 * and optional: without it a part renders as it did, so these also pin the default.
 */
import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { Button } from '@/components/ui/button'
import { CardGrid, RecordList, WizardOptions } from './blocks'
import { FacetPill } from './FacetPill'
import { RecordRow } from './parts'

describe('BlockFrame description, data attributes and empty reason', () => {
  it('shows the description under the heading and puts the attributes on the section', () => {
    render(
      <CardGrid
        title="Rotation clock"
        description="Frameworks by how soon they bind"
        dataAttrs={{ 'data-section-id': 'ops-rotation-clock' }}
        cards={[{ id: 'a', title: 'A card' }]}
      />
    )
    const section = screen.getByRole('region', { name: 'Rotation clock' })
    expect(section).toHaveAttribute('data-section-id', 'ops-rotation-clock')
    expect(screen.getByText('Frameworks by how soon they bind')).toBeInTheDocument()
  })

  it('without them the block has no description line and no extra attributes', () => {
    render(<CardGrid title="Plain" cards={[{ id: 'a', title: 'A card' }]} />)
    expect(screen.getByRole('region', { name: 'Plain' })).not.toHaveAttribute('data-section-id')
  })

  it('draws the fixed empty state, not the filter sentence, when an empty reason is given', () => {
    render(
      <RecordList
        title="Threats"
        rows={[]}
        toRow={() => ({ tag: 'x', title: 'x' })}
        onOpen={vi.fn()}
        emptyThing="threats"
        emptyReason="does-not-apply"
      />
    )
    expect(screen.getByText('No threats yet.')).toBeInTheDocument()
    expect(screen.getByText('It does not apply here.')).toBeInTheDocument()
    expect(screen.queryByText(/match these filters/)).toBeNull()
  })

  it('keeps the filter sentence when no empty reason is given', () => {
    render(
      <RecordList
        title="Threats"
        rows={[]}
        toRow={() => ({ tag: 'x', title: 'x' })}
        onOpen={vi.fn()}
        emptyThing="threats"
      />
    )
    expect(screen.getByText('No threats match these filters.')).toBeInTheDocument()
  })
})

describe('RecordRow trailing control and hint', () => {
  it('keeps a trailing control outside the whole-row button', () => {
    const onOpen = vi.fn()
    render(
      <ul>
        <RecordRow
          tag="fw:1"
          title="FIPS 140-3"
          hint="Binding for its stated scope"
          trailing={<Button type="button">Why shown?</Button>}
          onOpen={onOpen}
        />
      </ul>
    )
    const row = screen.getByRole('button', { name: 'Open FIPS 140-3' })
    expect(row).toHaveAttribute('title', 'Binding for its stated scope')
    fireEvent.click(screen.getByRole('button', { name: 'Why shown?' }))
    expect(onOpen).not.toHaveBeenCalled()
    expect(row).not.toContainElement(screen.getByRole('button', { name: 'Why shown?' }))
  })
})

describe('WizardOptions that take several answers', () => {
  const options = [
    { value: 'a', label: 'Under 1 year', description: 'Short-lived' },
    { value: 'b', label: '1–3 years' },
  ]
  it('is a group of check boxes: each one flips on its own', () => {
    const onToggle = vi.fn()
    render(
      <WizardOptions
        label="Credential lifetime selection"
        multiple
        values={['a']}
        onToggle={onToggle}
        value={null}
        onChange={vi.fn()}
        options={options}
      />
    )
    expect(screen.getByRole('group', { name: 'Credential lifetime selection' })).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: /Under 1 year/ })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: /1–3 years/ })).not.toBeChecked()
    fireEvent.click(screen.getByRole('checkbox', { name: /1–3 years/ }))
    expect(onToggle).toHaveBeenCalledWith('b')
  })
  it('stays a radiogroup of one answer without the new props', () => {
    const onChange = vi.fn()
    render(<WizardOptions label="Level" value="a" onChange={onChange} options={options} />)
    expect(screen.getByRole('radiogroup', { name: 'Level' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /1–3 years/ }))
    expect(onChange).toHaveBeenCalledWith('b')
  })
})

describe('FacetPill target', () => {
  it('carries the target for a guided cue', () => {
    render(
      <FacetPill label="Not sure" pressed={false} onToggle={vi.fn()} targetId="assess-not-sure" />
    )
    expect(screen.getByRole('button', { name: 'Not sure' })).toHaveAttribute(
      'data-workshop-target',
      'assess-not-sure'
    )
  })
})
