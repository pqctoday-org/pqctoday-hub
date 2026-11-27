// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CODE_SECTION_TITLE, CodeSection, FIELD_TABLE_HEADERS, FieldTable } from './FieldTable'

describe('FieldTable (guided flow field table)', () => {
  it('is headed Field, Value, What it means', () => {
    render(
      <FieldTable rows={[{ field: 'ek', value: '0a1b', meaning: 'The encapsulation key.' }]} />
    )
    const heads = screen.getAllByRole('columnheader').map((h) => h.textContent)
    expect(heads).toEqual([
      FIELD_TABLE_HEADERS.field,
      FIELD_TABLE_HEADERS.value,
      FIELD_TABLE_HEADERS.meaning,
    ])
  })

  it('adds a Type column only when a row has a type, between Field and Value', () => {
    render(
      <FieldTable
        rows={[
          { field: 'ek', value: '0a1b', meaning: 'The key.', type: 'octets' },
          { field: 'n', value: '3', meaning: 'A count.' },
        ]}
      />
    )
    expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toEqual([
      'Field',
      'Type',
      'Value',
      'What it means',
    ])
  })

  it('has no row that acts as a control, and the scrolling area can take focus', () => {
    render(<FieldTable rows={[{ field: 'ek', value: '0a1b', meaning: 'The key.' }]} />)
    const rows = screen.getAllByRole('row')
    for (const r of rows) {
      expect(r).not.toHaveAttribute('tabindex')
      expect(r).not.toHaveAttribute('onclick')
    }
    const region = screen.getByRole('region', { name: 'Fields table' })
    expect(region).toHaveAttribute('tabindex', '0')
  })

  it('draws nothing for no rows', () => {
    const { container } = render(<FieldTable rows={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})

describe('CodeSection', () => {
  it('is collapsed under its fixed title and opens on request', async () => {
    render(<CodeSection code="// C_Sign" language="javascript" />)
    const toggle = screen.getByRole('button', { name: CODE_SECTION_TITLE })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(CODE_SECTION_TITLE).toBe('Code · what this step calls')
    await userEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(
      within(screen.getByLabelText('javascript code block')).getByText('// C_Sign')
    ).toBeVisible()
  })

  it('draws nothing for empty code', () => {
    const { container } = render(<CodeSection code="  " />)
    expect(container).toBeEmptyDOMElement()
  })
})
