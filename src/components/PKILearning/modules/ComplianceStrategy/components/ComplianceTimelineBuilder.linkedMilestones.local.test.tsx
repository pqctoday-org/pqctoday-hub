// SPDX-License-Identifier: AGPL-3.0-only
import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Papa from 'papaparse'
import { Button } from '@/components/ui/button'
import {
  ComplianceTimelineBuilder,
  type ComplianceTimelineSavedInputs,
} from './ComplianceTimelineBuilder'
const sample = vi.hoisted(() => ({
  saved: {
    milestones: [
      {
        id: 'sample-cert',
        label: 'Unrelated sample, certificate',
        year: 2025,
        category: 'Certification',
        completed: true,
      },
    ],
    pinnedDeadlines: ['fw-sample-2030'],
    selectedJurisdictions: ['us'],
  } as ComplianceTimelineSavedInputs,
  add: vi.fn(),
}))
vi.mock('@/hooks/useExecutiveModuleData', () => ({
  useExecutiveModuleData: () => ({
    frameworks: [
      {
        id: 'sample',
        label: 'Fictional, obligation',
        deadline: '2030',
        countries: ['United States'],
        enforcementBody: 'Fictional issuer',
        requiresPQC: false,
        libraryRefs: [],
      },
    ],
    countryDeadlines: [],
  }),
}))
vi.mock('@/hooks/useSavedArtifactInputs', () => ({ useSavedArtifactInputs: () => sample.saved }))
vi.mock('@/store/useModuleStore', () => ({
  useModuleStore: () => ({ addExecutiveDocument: sample.add }),
}))
vi.mock('@/components/PKILearning/common/executive/ExportableArtifact', () => ({
  ExportableArtifact: ({
    exportData,
    csvData,
    onExport,
  }: {
    exportData: string
    csvData: string
    onExport: () => void
  }) => (
    <>
      <pre data-testid="markdown">{exportData}</pre>
      <pre data-testid="csv">{csvData}</pre>
      <Button onClick={onExport}>Save sample timeline</Button>
    </>
  ),
}))
const legacy: ComplianceTimelineSavedInputs = structuredClone(sample.saved)
beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-31T12:00:00Z'))
  sample.add.mockClear()
  sample.saved = structuredClone(legacy)
})
afterEach(() => {
  vi.useRealTimers()
})
/** The milestone card's association checkbox. The Add Milestone form now has its
 *  own link-at-creation checkboxes for the same obligations, so scope to the card. */
const cardCheckbox = () =>
  within(screen.getByRole('group', { name: /^Explicit reference associations for / })).getByRole(
    'checkbox'
  )
describe('linked sample plan inputs and real serialized outputs', () => {
  it('links explicitly, requires actual completion timing, and saves/reopens exact keys and dates', () => {
    const view = render(<ComplianceTimelineBuilder selectedJurisdictions={['us']} />)
    const group = screen.getByRole('group', {
      name: 'Explicit reference associations for Unrelated sample, certificate',
    })
    fireEvent.click(within(group).getByRole('checkbox'))
    expect(screen.getByText('Unknown')).toBeInTheDocument()
    fireEvent.change(
      screen.getByLabelText('Recorded completion year for Unrelated sample, certificate'),
      { target: { value: '2025' } }
    )
    expect(screen.getByText('Recorded by reference year')).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: 'Fictional, obligation: 2030 — Recorded by reference year' })
    ).toBeInTheDocument()
    expect(screen.getByTestId('markdown')).toHaveTextContent('Sample scenario as-of year: 2026')
    const csv = Papa.parse<string[]>(screen.getByTestId('csv').textContent ?? '').data
    expect(csv).toContainEqual([
      '2025',
      'Unrelated sample, certificate',
      'Certification',
      'Yes',
      'sample-cert',
      '2025',
      '["fw-sample-2030"]',
    ])
    expect(csv).toContainEqual([
      'Fictional, obligation',
      '2030',
      'Recorded by reference year',
      expect.stringContaining('exact dated deadline'),
      // The fictional framework carries no binding status or source URL.
      'Unclassified',
      '',
    ])
    fireEvent.click(screen.getByRole('button', { name: 'Save sample timeline' }))
    const doc = sample.add.mock.calls[0][0]
    expect(doc.inputs.milestones[0]).toEqual({
      ...legacy.milestones![0],
      obligationKeys: ['fw-sample-2030'],
      completedYear: 2025,
    })
    expect(doc.inputs.scenarioAsOfYear).toBe(2026)
    expect(doc.data).toContain('Recorded by reference year')
    view.unmount()
    sample.saved = doc.inputs
    render(<ComplianceTimelineBuilder selectedJurisdictions={['us']} />)
    expect(cardCheckbox()).toBeChecked()
    expect(
      screen.getByLabelText('Recorded completion year for Unrelated sample, certificate')
    ).toHaveValue(2025)
    expect(screen.getByText('Recorded by reference year')).toBeInTheDocument()
  })
  it('keeps future completion unknown until the explicit scenario year permits it, then shows late records', () => {
    sample.saved = {
      ...legacy,
      milestones: [
        { ...legacy.milestones![0], obligationKeys: ['fw-sample-2030'], completedYear: 2031 },
      ],
    }
    render(<ComplianceTimelineBuilder selectedJurisdictions={['us']} />)
    expect(screen.getByText('Unknown')).toBeInTheDocument()
    expect(screen.getByTestId('markdown')).toHaveTextContent('inconsistent future completion')
    fireEvent.change(screen.getByLabelText('Sample scenario as-of year'), {
      target: { value: '2031' },
    })
    expect(screen.getByText('Late plan/record')).toBeInTheDocument()
    expect(screen.getByTestId('markdown')).toHaveTextContent('Late plan/record')
    expect(Papa.parse<string[]>(screen.getByTestId('csv').textContent ?? '').data).toContainEqual([
      'Sample scenario as-of year',
      '2031',
    ])
  })
  it('does not lose unknown or unselected keys or unrelated legacy fields when editing and saving', () => {
    const old = {
      ...legacy.milestones![0],
      obligationKeys: ['removed,key', 'fw-hidden-2030'],
      completedYear: 2025,
      quarter: 2 as const,
      oldField: 'keep me',
    }
    sample.saved = { ...legacy, milestones: [old] }
    render(<ComplianceTimelineBuilder selectedJurisdictions={['us']} />)
    expect(screen.getByText(/Preserved reference key.*removed,key/)).toBeInTheDocument()
    expect(screen.getByText('Unknown')).toBeInTheDocument()
    fireEvent.click(cardCheckbox())
    fireEvent.click(screen.getByRole('button', { name: 'Save sample timeline' }))
    expect(sample.add.mock.calls[0][0].inputs.milestones[0]).toEqual({
      ...old,
      obligationKeys: ['removed,key', 'fw-hidden-2030', 'fw-sample-2030'],
    })
    const rows = Papa.parse<string[]>(screen.getByTestId('csv').textContent ?? '').data
    expect(rows.some((r) => r[6] === '["removed,key","fw-hidden-2030","fw-sample-2030"]')).toBe(
      true
    )
  })
  it('adds unique identities even with the same label, then preserves every other record on removal', () => {
    render(<ComplianceTimelineBuilder selectedJurisdictions={['us']} />)
    const input = screen.getByLabelText('Milestone')
    fireEvent.change(input, { target: { value: 'Duplicate' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))
    fireEvent.change(input, { target: { value: 'Duplicate' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))
    fireEvent.click(screen.getByRole('button', { name: 'Save sample timeline' }))
    const records = sample.add.mock.calls[0][0].inputs.milestones
    expect(new Set(records.map((m: { id: string }) => m.id)).size).toBe(3)
    expect(records.filter((m: { label: string }) => m.label === 'Duplicate')).toHaveLength(2)
    fireEvent.click(screen.getAllByRole('button', { name: 'Remove Duplicate' })[0])
    fireEvent.click(screen.getByRole('button', { name: 'Save sample timeline' }))
    expect(sample.add.mock.calls[1][0].inputs.milestones).toHaveLength(2)
  })
  it('does not let one marked-done activity hide a second planned activity', () => {
    sample.saved = {
      ...legacy,
      milestones: [
        { ...legacy.milestones![0], obligationKeys: ['fw-sample-2030'], completedYear: 2025 },
        {
          id: 'second',
          label: 'Unfinished',
          year: 2029,
          obligationKeys: ['fw-sample-2030'],
          completed: false,
        },
      ],
    }
    render(<ComplianceTimelineBuilder selectedJurisdictions={['us']} />)
    expect(screen.getByText('Planned by reference year')).toBeInTheDocument()
    expect(screen.queryByText('Recorded by reference year')).not.toBeInTheDocument()
    expect(screen.getByTestId('markdown')).toHaveTextContent('planned work is not delivered work')
  })
  it('preserves an explicitly blank scenario as unknown through save and reopen', () => {
    sample.saved = {
      ...legacy,
      milestones: [
        { ...legacy.milestones![0], obligationKeys: ['fw-sample-2030'], completedYear: 2025 },
      ],
    }
    const view = render(<ComplianceTimelineBuilder selectedJurisdictions={['us']} />)
    fireEvent.change(screen.getByLabelText('Sample scenario as-of year'), { target: { value: '' } })
    expect(screen.getByText('Unknown')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Save sample timeline' }))
    expect(sample.add.mock.calls[0][0].inputs.scenarioAsOfYear).toBeNull()
    sample.saved = sample.add.mock.calls[0][0].inputs
    view.unmount()
    render(<ComplianceTimelineBuilder selectedJurisdictions={['us']} />)
    expect(screen.getByLabelText('Sample scenario as-of year')).toHaveValue(null)
    expect(screen.getByText('Unknown')).toBeInTheDocument()
  })
  it('exports human alignment without internal palette/status codes for planned activities', () => {
    sample.saved = {
      ...legacy,
      milestones: [
        {
          ...legacy.milestones![0],
          year: 2027,
          completed: false,
          obligationKeys: ['fw-sample-2030'],
        },
      ],
    }
    render(<ComplianceTimelineBuilder selectedJurisdictions={['us']} />)
    const md = screen.getByTestId('markdown').textContent ?? ''
    const csv = Papa.parse<string[]>(screen.getByTestId('csv').textContent ?? '').data
    expect(md).toContain('| Framework | Reference year | Alignment | Notes |')
    expect(md).toContain('Planned by reference year')
    expect(md).not.toContain('Palette')
    expect(md).not.toContain('ON-TRACK')
    expect(csv).toContainEqual([
      'Framework',
      'Reference Year',
      'Alignment',
      'Notes',
      'Binding Classification',
      'Source',
    ])
    expect(csv).toContainEqual([
      'Fictional, obligation',
      '2030',
      'Planned by reference year',
      expect.stringContaining('not delivered work'),
      'Unclassified',
      '',
    ])
    expect(csv.flat()).not.toContain('ON-TRACK')
  })
  it('restores a malformed string association as unassessed without substring credit, array crashes or raw-data loss', () => {
    const raw = {
      ...legacy.milestones![0],
      completedYear: 2025,
      obligationKeys: 'prefix-fw-sample-2030-suffix',
      oldField: 'preserve',
    }
    sample.saved = { ...legacy, milestones: [raw] } as unknown as ComplianceTimelineSavedInputs
    const view = render(<ComplianceTimelineBuilder selectedJurisdictions={['us']} />)
    expect(screen.getByText('Unknown')).toBeInTheDocument()
    expect(cardCheckbox()).not.toBeChecked()
    expect(cardCheckbox()).toBeDisabled()
    expect(
      screen.getByText(/Associations not assessed; preserved malformed raw value/)
    ).toHaveTextContent('prefix-fw-sample-2030-suffix')
    fireEvent.click(screen.getByRole('button', { name: 'Save sample timeline' }))
    expect(sample.add.mock.calls[0][0].inputs.milestones[0]).toEqual(raw)
    expect(
      Papa.parse<string[]>(screen.getByTestId('csv').textContent ?? '').data.some(
        (row) => row[6] === JSON.stringify(raw.obligationKeys)
      )
    ).toBe(true)
    sample.saved = sample.add.mock.calls[0][0].inputs
    view.unmount()
    render(<ComplianceTimelineBuilder selectedJurisdictions={['us']} />)
    expect(screen.getByText('Unknown')).toBeInTheDocument()
    expect(cardCheckbox()).not.toBeChecked()
  })
  it('restores nonboolean completion as unknown, not Done, and preserves its raw value on save/reopen', () => {
    const raw = {
      ...legacy.milestones![0],
      completed: 'false',
      completedYear: 2025,
      obligationKeys: ['fw-sample-2030'],
    }
    sample.saved = { ...legacy, milestones: [raw] } as unknown as ComplianceTimelineSavedInputs
    const view = render(<ComplianceTimelineBuilder selectedJurisdictions={['us']} />)
    expect(screen.getByText('Unknown')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Done' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mark done' })).toHaveAttribute(
      'aria-pressed',
      'false'
    )
    expect(screen.getByText(/Completion not assessed; preserved raw value/)).toHaveTextContent(
      '"false"'
    )
    fireEvent.click(screen.getByRole('button', { name: 'Save sample timeline' }))
    expect(sample.add.mock.calls[0][0].inputs.milestones[0]).toEqual(raw)
    expect(screen.getByTestId('markdown')).toHaveTextContent('Unknown (raw: "false")')
    sample.saved = sample.add.mock.calls[0][0].inputs
    view.unmount()
    render(<ComplianceTimelineBuilder selectedJurisdictions={['us']} />)
    expect(screen.getByText('Unknown')).toBeInTheDocument()
    expect(
      screen.queryByLabelText('Recorded completion year for Unrelated sample, certificate')
    ).not.toBeInTheDocument()
  })
  it('links and reopens an ordinary legacy record with omitted completion as planned, preserving the omission', () => {
    const raw = { ...legacy.milestones![0], year: 2027 }
    delete raw.completed
    sample.saved = { ...legacy, milestones: [raw] }
    const view = render(<ComplianceTimelineBuilder selectedJurisdictions={['us']} />)
    expect(
      screen.queryByText(/Completion not assessed; preserved raw value/)
    ).not.toBeInTheDocument()
    fireEvent.click(cardCheckbox())
    expect(screen.getByText('Planned by reference year')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Done' })).not.toBeInTheDocument()
    expect(screen.getByTestId('markdown')).toHaveTextContent('Not marked complete')
    fireEvent.click(screen.getByRole('button', { name: 'Save sample timeline' }))
    const saved = sample.add.mock.calls[0][0].inputs
    expect(Object.hasOwn(saved.milestones[0], 'completed')).toBe(false)
    expect(saved.milestones[0]).toEqual({ ...raw, obligationKeys: ['fw-sample-2030'] })
    sample.saved = JSON.parse(JSON.stringify(saved))
    view.unmount()
    render(<ComplianceTimelineBuilder selectedJurisdictions={['us']} />)
    expect(screen.getByText('Planned by reference year')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Done' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mark done' })).toHaveAttribute(
      'aria-pressed',
      'false'
    )
    expect(Object.hasOwn(sample.saved.milestones![0], 'completed')).toBe(false)
  })
  it('labels an unfinished linked activity whose planned year has passed in neutral terms', () => {
    const past = { ...legacy.milestones![0], obligationKeys: ['fw-sample-2030'], completed: false }
    sample.saved = { ...legacy, milestones: [past] }
    render(<ComplianceTimelineBuilder selectedJurisdictions={['us']} />)
    const chip = screen.getByText('Planned year passed, not recorded done')
    expect(chip).toHaveAttribute('data-chip-tone', 'mute')
    expect(chip).not.toHaveClass('text-status-success')
    expect(screen.queryByText('Planned by reference year')).not.toBeInTheDocument()
    expect(
      screen.getByRole('img', {
        name: 'Fictional, obligation: 2030 — Planned year passed, not recorded done',
      })
    ).toBeInTheDocument()
    expect(screen.getByTestId('markdown')).toHaveTextContent('not a delivery date')
    fireEvent.change(screen.getByLabelText('Sample scenario as-of year'), {
      target: { value: '2025' },
    })
    expect(screen.getByText('Planned by reference year')).toBeInTheDocument()
  })
  it('drops the completion year when an activity is marked not done, in the screen, export and save', () => {
    const done = {
      ...legacy.milestones![0],
      obligationKeys: ['fw-sample-2030'],
      completed: true,
      completedYear: 2025,
    }
    sample.saved = { ...legacy, milestones: [done] }
    render(<ComplianceTimelineBuilder selectedJurisdictions={['us']} />)
    expect(
      screen.getByLabelText('Recorded completion year for Unrelated sample, certificate')
    ).toHaveValue(2025)
    fireEvent.click(screen.getByRole('button', { name: 'Done' }))
    expect(
      screen.queryByLabelText('Recorded completion year for Unrelated sample, certificate')
    ).not.toBeInTheDocument()
    const rows = Papa.parse<string[]>(screen.getByTestId('csv').textContent ?? '').data
    expect(rows).toContainEqual([
      '2025',
      'Unrelated sample, certificate',
      'Certification',
      'No',
      'sample-cert',
      '',
      '["fw-sample-2030"]',
    ])
    fireEvent.click(screen.getByRole('button', { name: 'Save sample timeline' }))
    const saved = sample.add.mock.calls[0][0].inputs.milestones[0]
    expect(saved.completed).toBe(false)
    expect(Object.hasOwn(saved, 'completedYear')).toBe(false)
  })
  it('opens without error when saved lists are not arrays, and keeps only usable entries', () => {
    sample.saved = {
      milestones: 'oops',
      pinnedDeadlines: { 0: 'fw-sample-2030' },
      selectedJurisdictions: 'us',
    } as unknown as ComplianceTimelineSavedInputs
    const view = render(<ComplianceTimelineBuilder selectedJurisdictions={['us']} />)
    expect(screen.getByText('Add Migration Milestone')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Remove / })).not.toBeInTheDocument()
    view.unmount()
    sample.saved = {
      ...legacy,
      milestones: [null, 'x', 7, legacy.milestones![0]],
      pinnedDeadlines: ['fw-sample-2030', 4],
    } as unknown as ComplianceTimelineSavedInputs
    render(<ComplianceTimelineBuilder selectedJurisdictions={['us']} />)
    expect(
      screen.getAllByRole('button', { name: 'Remove Unrelated sample, certificate' })
    ).toHaveLength(1)
  })
})

describe('linking obligations while adding a milestone', () => {
  it('links the ticked obligation at creation so the review compares it immediately', () => {
    sample.saved = { selectedJurisdictions: ['us'] }
    render(<ComplianceTimelineBuilder selectedJurisdictions={['us']} />)
    const form = screen.getByRole('group', { name: /^Link this milestone to obligations/ })
    expect(form).toHaveAccessibleName('Link this milestone to obligations (0 selected)')
    fireEvent.change(screen.getByLabelText('Milestone'), {
      target: { value: 'Complete crypto inventory' },
    })
    fireEvent.click(within(form).getByRole('checkbox', { name: /Fictional, obligation/ }))
    fireEvent.click(screen.getByRole('button', { name: /^Add$/ }))
    // The new card carries the link, and the review reads it as planned work.
    expect(cardCheckbox()).toBeChecked()
    expect(screen.getByText('Planned by reference year')).toBeInTheDocument()
    // The form resets its selections for the next milestone.
    expect(
      within(screen.getByRole('group', { name: /^Link this milestone to obligations/ })).getByRole(
        'checkbox'
      )
    ).not.toBeChecked()
  })

  it('leaves an unlinked new milestone without credit', () => {
    sample.saved = { selectedJurisdictions: ['us'] }
    render(<ComplianceTimelineBuilder selectedJurisdictions={['us']} />)
    fireEvent.change(screen.getByLabelText('Milestone'), {
      target: { value: 'Unrelated sample activity' },
    })
    fireEvent.click(screen.getByRole('button', { name: /^Add$/ }))
    expect(cardCheckbox()).not.toBeChecked()
    expect(screen.getByText('Unknown')).toBeInTheDocument()
  })
})
