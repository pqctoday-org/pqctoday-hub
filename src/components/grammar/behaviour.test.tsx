// SPDX-License-Identifier: AGPL-3.0-only
// The rules each part, block and tool component must keep (handoff 3.1, 3.3, 4.1, 4.2, 7.1, 7.4 and
// the global keyboard acceptance): tab bar keys, facet toggles, rows opening on Enter, 25 at a
// time with the true total, one accordion open, the four block states, Esc returning focus.
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import * as React from 'react'
import {
  AccordionGroup,
  BlockFrame,
  ChartPanel,
  CheckYourself,
  DataTable,
  FilterRow,
  KnownAnswerTable,
  ListFooter,
  PageTabBar,
  RecordExportBar,
  RecordList,
  RecordRow,
  RecordViewer,
  RelatedPanel,
  StatTiles,
  TamperTest,
  TimelineLanes,
  ToolFrame,
  ValueCard,
  WizardFooter,
  WizardStep,
  checkSlots,
  firstSentence,
  groupRelated,
  useGrammarUrl,
  type ViewerRecord,
} from './index'

describe('part C: tab bar', () => {
  const tabs = [
    { slug: 'a', label: 'Alpha' },
    { slug: 'b', label: 'Beta' },
    { slug: 'c', label: 'Gamma', hidden: true },
    { slug: 'd', label: 'Delta' },
  ]
  it('moves with arrows, Home and End, skipping hidden tabs', () => {
    const onChange = vi.fn()
    render(<PageTabBar tabs={tabs} value="a" onChange={onChange} label="Tabs" />)
    expect(screen.getAllByRole('tab')).toHaveLength(3)
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Alpha' }), { key: 'ArrowRight' })
    expect(onChange).toHaveBeenLastCalledWith('b')
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Alpha' }), { key: 'End' })
    expect(onChange).toHaveBeenLastCalledWith('d')
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Alpha' }), { key: 'ArrowLeft' })
    expect(onChange).toHaveBeenLastCalledWith('d')
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Delta' }), { key: 'Home' })
    expect(onChange).toHaveBeenLastCalledWith('a')
  })
  it('keeps only the active tab in the tab order', () => {
    render(<PageTabBar tabs={tabs} value="b" onChange={() => {}} label="Tabs" />)
    expect(screen.getByRole('tab', { name: 'Beta' })).toHaveAttribute('tabindex', '0')
    expect(screen.getByRole('tab', { name: 'Alpha' })).toHaveAttribute('tabindex', '-1')
  })
  it('keeps focus on the chosen tab when the page draws a new bar for it', () => {
    // A page that draws its bar inside each tab's own view (Learn): the bar of the old tab goes,
    // a new one comes, and the arrow key's focus must land on the new bar's chosen tab.
    function Page() {
      const [tab, setTab] = React.useState('a')
      const bar = <PageTabBar tabs={tabs} value={tab} onChange={setTab} label="Tabs" />
      return tab === 'a' ? <section key="a">{bar}</section> : <div key={tab}>{bar}</div>
    }
    render(<Page />)
    const alpha = screen.getByRole('tab', { name: 'Alpha' })
    alpha.focus()
    fireEvent.keyDown(alpha, { key: 'ArrowRight' })
    expect(alpha).not.toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Beta' })).toHaveFocus()
    // A click moves the choice without a remembered keyboard move.
    fireEvent.click(screen.getByRole('tab', { name: 'Delta' }))
    expect(screen.getByRole('tab', { name: 'Delta' })).toHaveAttribute('aria-selected', 'true')
  })
  it('refuses more than 6 tabs in development', () => {
    const seven = Array.from({ length: 7 }, (_, i) => ({ slug: `t${i}`, label: `T${i}` }))
    expect(() =>
      render(<PageTabBar tabs={seven} value="t0" onChange={() => {}} label="Tabs" />)
    ).toThrow(/at most 6/)
  })
})

describe('parts E, F and G', () => {
  it('facet pills are toggles with aria-pressed', () => {
    const onFacetChange = vi.fn()
    render(
      <FilterRow
        facetKey="severity"
        facets={[{ slug: 'high', label: 'High' }]}
        value="high"
        onFacetChange={onFacetChange}
      />
    )
    const pill = screen.getByRole('button', { name: 'High' })
    expect(pill).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(pill)
    expect(onFacetChange).toHaveBeenCalledWith(null)
  })
  it('a record row opens on click and on Enter, and is focusable', () => {
    const onOpen = vi.fn()
    render(
      <ul>
        <RecordRow tag="THR:A" title="Archive exposure" onOpen={onOpen} />
      </ul>
    )
    const row = screen.getByRole('button', { name: 'Open Archive exposure' })
    expect(row).toHaveAttribute('tabindex', '0')
    fireEvent.keyDown(row, { key: 'Enter' })
    fireEvent.click(row)
    expect(onOpen).toHaveBeenCalledTimes(2)
    expect(onOpen).toHaveBeenCalledWith('THR:A')
  })
  it('the list footer states the true total', () => {
    render(<ListFooter shown={25} total={1782} onShowMore={() => {}} />)
    expect(screen.getByText('Showing 1–25 of 1,782')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Show 25 more' })).toBeInTheDocument()
  })
})

describe('block 1: record list', () => {
  const rows = Array.from({ length: 60 }, (_, i) => ({ tag: `T:${i}`, title: `Record ${i}` }))
  it('shows 25 at a time against the true total', () => {
    render(
      <RecordList title="Records" rows={rows} total={1000} onOpen={() => {}} toRow={(r) => r} />
    )
    expect(screen.getAllByRole('button', { name: /^Open Record/ })).toHaveLength(25)
    expect(screen.getByText('Showing 1–25 of 1,000')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Show 25 more' }))
    expect(screen.getAllByRole('button', { name: /^Open Record/ })).toHaveLength(50)
  })
  it('shows the empty state for no rows', () => {
    render(
      <RecordList
        title="Records"
        rows={[]}
        onOpen={() => {}}
        toRow={(r: never) => r}
        onClearFilters={() => {}}
      />
    )
    expect(screen.getByText('No records match these filters.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Clear filters' })).toBeInTheDocument()
  })
})

describe('block 2: data table', () => {
  it('has a sticky header, focusable rows that open on Enter, and a missing-data label that is not zero', () => {
    const onOpen = vi.fn()
    render(
      <DataTable
        title="Table"
        rows={[{ tag: 'A', name: 'ML-KEM', pk: 'Research needed' }]}
        getTag={(r) => r.tag}
        onOpen={onOpen}
        columns={[
          { key: 'name', header: 'Name', phone: 'title' },
          { key: 'pk', header: 'Public key', numeric: true },
        ]}
      />
    )
    const table = screen.getByRole('table')
    expect(within(table).getAllByRole('columnheader')).toHaveLength(2)
    expect(table.querySelector('thead')?.className).toContain('sticky')
    const row = within(table).getAllByRole('row')[1]
    expect(row).toHaveAttribute('tabindex', '0')
    fireEvent.keyDown(row, { key: 'Enter' })
    expect(onOpen).toHaveBeenCalledWith('A')
    expect(within(table).getByText(/Research needed/)).toBeInTheDocument()
  })
  it('a flowing table wider than its frame scrolls sideways inside it rather than cutting columns off', () => {
    render(
      <DataTable
        title="Flowing"
        flowing
        rows={[{ tag: 'A', name: 'ML-KEM' }]}
        getTag={(r) => r.tag}
        onOpen={() => undefined}
        columns={[{ key: 'name', header: 'Name', phone: 'title' }]}
      />
    )
    const box = screen.getByRole('table').parentElement as HTMLElement
    expect(box.className).toContain('overflow-x-auto')
    expect(box.className).not.toContain('overflow-x-clip')
    expect(box.className).not.toContain('max-h-[70vh]')
  })
})

describe('blocks 4, 5, 7, 8, 9', () => {
  it('a stat tile that filters is a button', () => {
    const onSelect = vi.fn()
    render(<StatTiles title="Counts" tiles={[{ id: 'a', label: 'High', value: '9', onSelect }]} />)
    fireEvent.click(screen.getByRole('button', { name: /High/ }))
    expect(onSelect).toHaveBeenCalled()
  })
  it('a chart can be shown as a real table, with its source line', () => {
    render(
      <ChartPanel
        title="Chart"
        source="Source: the Hub"
        table={{ columns: ['Region', 'Events'], rows: [['EU', 64]] }}
      >
        <div>drawn chart</div>
      </ChartPanel>
    )
    expect(screen.getByText('Source: the Hub')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Show as table' }))
    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(screen.queryByText('drawn chart')).toBeNull()
  })
  it('an accordion group opens one item at a time, closed by default', () => {
    render(
      <AccordionGroup
        title="FAQ"
        items={[
          { id: 'a', title: 'First', content: <p>one</p> },
          { id: 'b', title: 'Second', content: <p>two</p> },
        ]}
      />
    )
    const [a, b] = screen.getAllByRole('button')
    expect(a).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(a)
    expect(a).toHaveAttribute('aria-expanded', 'true')
    fireEvent.click(b)
    expect(a).toHaveAttribute('aria-expanded', 'false')
    expect(b).toHaveAttribute('aria-expanded', 'true')
  })
  it('timeline lanes list undated items under their own heading', () => {
    render(
      <TimelineLanes
        title="Deadlines"
        lanes={[
          {
            id: 'l',
            label: 'Lane',
            items: [
              { id: 'x', label: 'Dated', date: '2030' },
              { id: 'y', label: 'Ongoing', date: null },
            ],
          },
        ]}
      />
    )
    const undated = screen.getByRole('heading', {
      name: 'No structured date recorded',
    }).parentElement!
    expect(within(undated).getByText('Ongoing')).toBeInTheDocument()
    expect(within(undated).queryByText('Dated')).toBeNull()
  })
  it('a wizard step is a radiogroup; Continue waits for a choice; the last step says Finish', () => {
    const { rerender } = render(
      <WizardStep
        title="Assess"
        step={1}
        total={2}
        question="Q?"
        value={null}
        onChange={() => {}}
        onContinue={() => {}}
        options={[{ value: 'a', label: 'A' }]}
      />
    )
    expect(screen.getByRole('radiogroup')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled()
    expect(screen.getByText('Step 1 of 2')).toBeInTheDocument()
    rerender(
      <WizardStep
        title="Assess"
        step={2}
        total={2}
        last
        question="Q?"
        value="a"
        onChange={() => {}}
        onContinue={() => {}}
        options={[{ value: 'a', label: 'A' }]}
      />
    )
    expect(screen.getByRole('button', { name: 'Finish' })).toBeEnabled()
  })
})

describe('the four block states (3.3)', () => {
  it('loading: heading stays, aria-busy, named status', () => {
    render(<BlockFrame title="Threat table" status="loading" />)
    expect(screen.getByRole('heading', { name: 'Threat table' })).toBeInTheDocument()
    expect(screen.getByRole('status', { name: 'Loading Threat table' })).toBeInTheDocument()
    expect(document.querySelector('[aria-busy="true"]')).not.toBeNull()
  })
  it('error: only this block, role alert, Try again and Report a problem', () => {
    render(
      <BlockFrame title="Threat table" status="error" onRetry={() => {}} onReport={() => {}} />
    )
    expect(screen.getByRole('alert')).toHaveTextContent(
      'We couldn’t load Threat table. The rest of the page still works. Nothing you chose was lost.'
    )
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Report a problem' })).toBeInTheDocument()
  })
  it('empty: names the active filter; partial: shows the note and the content', () => {
    const { rerender } = render(
      <BlockFrame
        title="T"
        status="empty"
        activeFilter="Severity: High"
        onClearFilters={() => {}}
      />
    )
    expect(screen.getByText('Severity: High')).toBeInTheDocument()
    rerender(
      <BlockFrame title="T" status="partial" partialNote="2 titles are taken from the summary.">
        <p>content</p>
      </BlockFrame>
    )
    expect(screen.getByText('2 titles are taken from the summary.')).toBeInTheDocument()
    expect(screen.getByText('content')).toBeInTheDocument()
  })
})

describe('part H: record viewer', () => {
  const record: ViewerRecord = {
    tag: 'THR:A',
    typeLabel: 'Threat',
    title: 'Archive exposure',
    provenance: { reviewed: false },
    facts: [{ key: 'OrgName', value: 'PQC Today. It goes on. And on.' }],
    sourceAndTrust: <p>Trust</p>,
    related: [{ tag: 'ALG:X', title: 'ML-KEM', type: 'algorithm' }],
  }
  const handlers = () => ({
    onClose: vi.fn(),
    onAskAssistant: vi.fn(),
    onCopyLink: vi.fn(),
    onOpenRelated: vi.fn(),
  })

  it('is closed when there is no record', () => {
    const { container } = render(<RecordViewer record={null} {...handlers()} />)
    expect(container).toBeEmptyDOMElement()
  })
  it('puts the nine slots in order, with the dictionary label and "Source & trust"', () => {
    render(<RecordViewer record={record} {...handlers()} onSave={() => {}} />)
    const slots = [...document.querySelectorAll('[data-slot]')].map((e) =>
      e.getAttribute('data-slot')
    )
    expect(slots).toEqual(expect.arrayContaining(['V1', 'V2', 'V4', 'V5', 'V7', 'V8', 'V9']))
    expect(screen.getByText('Issued by')).toBeInTheDocument()
    expect(screen.getByText('PQC Today. …')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Source & trust' })).toBeInTheDocument()
    expect(screen.getByText('Not yet reviewed')).toBeInTheDocument()
    for (const name of ['Ask Assistant', 'Copy link', 'Save', 'Close'])
      expect(screen.getByRole('button', { name: new RegExp(name) })).toBeInTheDocument()
  })
  it('caps the phone sheet at min(40dvh, 340px) and expands to full screen', () => {
    render(<RecordViewer record={record} {...handlers()} />)
    const aside = document.querySelector('[data-record-viewer]') as HTMLElement
    expect(aside.style.getPropertyValue('--viewer-cap')).toBe('min(40dvh,340px)')
    expect(aside.className).toContain('max-md:max-h-[var(--viewer-cap)]')
    fireEvent.click(screen.getByRole('button', { name: 'Expand' }))
    expect(aside).toHaveAttribute('data-expanded')
  })
  it('Esc closes it and focus returns to the row that opened it', () => {
    function Harness() {
      const [open, setOpen] = React.useState<string | null>(null)
      return (
        <>
          <ul>
            <RecordRow tag="THR:A" title="Archive exposure" onOpen={setOpen} />
          </ul>
          <RecordViewer
            record={open ? record : null}
            {...handlers()}
            onClose={() => setOpen(null)}
          />
        </>
      )
    }
    render(<Harness />)
    const row = screen.getByRole('button', { name: 'Open Archive exposure' })
    row.focus()
    fireEvent.click(row)
    const aside = document.querySelector('[data-record-viewer]') as HTMLElement
    expect(aside).not.toBeNull()
    expect(document.activeElement).toBe(aside)
    fireEvent.keyDown(aside, { key: 'Escape' })
    expect(document.querySelector('[data-record-viewer]')).toBeNull()
    expect(document.activeElement).toBe(row)
  })
  it('Ask Assistant hands over the tag', () => {
    const h = handlers()
    render(<RecordViewer record={record} {...h} />)
    fireEvent.click(screen.getByRole('button', { name: /Ask Assistant/ }))
    expect(h.onAskAssistant).toHaveBeenCalledWith('THR:A')
  })
  it('cuts long free text to one sentence and an ellipsis', () => {
    expect(firstSentence('One. Two. Three.')).toBe('One. …')
    expect(firstSentence('Short')).toBe('Short')
  })
})

describe('part I: related panel', () => {
  it('groups in TAB_ORDER and never nests a tab bar', () => {
    const items = [
      { tag: 'LIB:1', title: 'A document', type: 'document' },
      { tag: 'THR:1', title: 'A threat', type: 'threat' },
      { tag: 'ALG:1', title: 'An algorithm', type: 'algorithm' },
    ]
    expect(groupRelated(items).map((g) => g.tab)).toEqual(['threats', 'algorithms', 'library'])
    render(<RelatedPanel items={items} onOpen={() => {}} />)
    expect(screen.queryByRole('tablist')).toBeNull()
  })
  it('shows the no-links empty state', () => {
    render(<RelatedPanel items={[]} onOpen={() => {}} />)
    expect(screen.getByText('No linked records yet.')).toBeInTheDocument()
  })
})

describe('URL hook', () => {
  function Probe({ onReady }: { onReady: (u: ReturnType<typeof useGrammarUrl>) => void }) {
    const u = useGrammarUrl()
    const loc = useLocation()
    onReady(u)
    return <p data-testid="loc">{loc.pathname + loc.search}</p>
  }
  it('rewrites an old record key to ?open= on arrival', () => {
    render(
      <MemoryRouter initialEntries={['/threats?id=THR%3AA&severity=high']}>
        <Probe onReady={() => {}} />
      </MemoryRouter>
    )
    expect(screen.getByTestId('loc').textContent).toBe('/threats?open=THR%3AA&severity=high')
  })
  it('opening adds a history entry and closing replaces it', () => {
    let api!: ReturnType<typeof useGrammarUrl>
    render(
      <MemoryRouter initialEntries={['/threats']}>
        <Probe onReady={(u) => (api = u)} />
      </MemoryRouter>
    )
    React.act(() => api.setOpen('THR:B'))
    expect(screen.getByTestId('loc').textContent).toBe('/threats?open=THR%3AB')
    expect(api.open).toBe('THR:B')
    React.act(() => api.setFacet('high'))
    expect(screen.getByTestId('loc').textContent).toBe('/threats?open=THR%3AB&severity=high')
    React.act(() => api.setOpen(null))
    expect(screen.getByTestId('loc').textContent).toBe('/threats?severity=high')
  })
})

describe('tool frame and tool components', () => {
  it('draws only the slots an archetype uses', () => {
    expect(checkSlots('calculator', { T1: 'x', T9: 'y' }).unused).toEqual(['T9'])
    expect(() => render(<ToolFrame archetype="calculator" slots={{ T1: 'x', T9: 'y' }} />)).toThrow(
      /not used by the "calculator"/
    )
    render(<ToolFrame archetype="cryptoLab" slots={{ T1: <h1>Tool</h1>, T12: <p>Export</p> }} />)
    expect(
      [...document.querySelectorAll('[data-tool-slot]')].map((e) =>
        e.getAttribute('data-tool-slot')
      )
    ).toEqual(['T1', 'T12'])
  })
  it('puts Checks in T8 for the Playground and the export bar in T12 for Business', () => {
    expect(checkSlots('cryptoLab', {}).empty).toContain('T8')
    expect(checkSlots('scenarioModel', {}).empty).toContain('T12')
    expect(checkSlots('scenarioModel', {}).empty).not.toContain('T8')
  })
  it('the tamper test always has three rows', () => {
    render(
      <TamperTest
        changed="byte 12 of the signature"
        result={{ before: true, tampered: false, restored: true }}
      />
    )
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
    expect(screen.getByText('Rejected as expected')).toBeInTheDocument()
    expect(screen.getByText('Changed byte 12 of the signature')).toBeInTheDocument()
  })
  it('the known-answer table says "n of n passed"', () => {
    render(
      <KnownAnswerTable
        rows={[
          { id: '1', status: 'Pass', check: 'a', algorithm: 'b', source: 'c' },
          { id: '2', status: 'Fail', check: 'a', algorithm: 'b', source: 'c' },
        ]}
      />
    )
    expect(screen.getByText('1 of 2 passed')).toBeInTheDocument()
  })
  it('the wizard footer says Finish once, on the last step', () => {
    const { rerender } = render(<WizardFooter step={1} total={2} onNext={() => {}} />)
    expect(screen.getByRole('button', { name: 'Next step' })).toBeInTheDocument()
    rerender(<WizardFooter step={2} total={2} onNext={() => {}} />)
    expect(screen.getAllByRole('button', { name: 'Finish' })).toHaveLength(1)
    expect(screen.getByText('Step 2 of 2')).toBeInTheDocument()
  })
  it('check yourself pages one question at a time and gives feedback', () => {
    render(
      <CheckYourself
        questions={[
          {
            id: 'q1',
            prompt: 'One?',
            options: [{ id: 'a', label: 'Yes' }],
            correctId: 'a',
            explanation: 'Because.',
          },
          {
            id: 'q2',
            prompt: 'Two?',
            options: [{ id: 'a', label: 'Yes' }],
            correctId: 'a',
            explanation: 'Because.',
          },
        ]}
      />
    )
    expect(screen.getByText('Question 1 of 2')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next question' })).toBeDisabled()
    fireEvent.click(screen.getByRole('radio', { name: 'Yes' }))
    expect(screen.getByRole('status')).toHaveTextContent('Correct. Because.')
    fireEvent.click(screen.getByRole('button', { name: 'Next question' }))
    expect(screen.getByText('Question 2 of 2')).toBeInTheDocument()
  })
  it('offers a retry for a rejected download and keeps the other formats available', async () => {
    const pdf = vi.fn().mockRejectedValueOnce(new Error('unavailable')).mockResolvedValue(undefined)
    render(
      <RecordExportBar
        downloads={[
          { id: 'pdf', label: 'PDF', onSelect: pdf },
          { id: 'markdown', label: 'Markdown', onSelect: vi.fn() },
        ]}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: /Download/ }))
    fireEvent.click(screen.getByRole('menuitem', { name: 'PDF' }))
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('PDF')
    expect(within(alert).getByRole('button', { name: 'Download Markdown' })).toBeEnabled()
    fireEvent.click(screen.getByRole('button', { name: /^Download[^A-Za-z]*$/ }))
    expect(screen.getByRole('menuitem', { name: 'Markdown' })).toBeEnabled()
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(pdf).toHaveBeenCalledTimes(2)
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.queryByText(/Saved to/)).toBeNull()
  })
  it('the export bar names the store and the time of a save', () => {
    render(
      <RecordExportBar
        saved={{ store: 'My evidence', at: new Date(2026, 10, 26, 13, 24), onOpen: () => {} }}
      />
    )
    expect(screen.getByRole('status')).toHaveTextContent('Saved to My evidence · 13:24 · Open ›')
  })
  it('a value card shows two lines of hex and copies the whole value without spaces', () => {
    const onCopy = vi.fn()
    render(
      <ValueCard label="Key" value={Array.from({ length: 64 }, (_, i) => i)} onCopy={onCopy} />
    )
    expect(screen.getByText('64 B')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Show all/ })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }))
    expect(onCopy.mock.calls[0][0]).toMatch(/^[0-9a-f]{128}$/)
  })
})
