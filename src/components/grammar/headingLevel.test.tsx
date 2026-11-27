// SPDX-License-Identifier: AGPL-3.0-only
// The heading-level contract: one H1, a section is H2, a block under it H3, a card inside a block
// H4; a block straight under the page title is H2; the record viewer's title is H2 and its
// slots H3. axe's heading-order rule passes on a page composed this way.
import { describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import axe from 'axe-core'
import '@testing-library/jest-dom'
import {
  CardGrid,
  Heading,
  HeadingLevelBelow,
  HeadingLevelProvider,
  PageHeader,
  PageSection,
  ProseBlock,
  RecordViewer,
  StatTiles,
  nextHeadingLevel,
  useHeadingLevel,
  type ViewerRecord,
} from './index'

const level = (name: string | RegExp) => {
  const h = screen.getByRole('heading', { name })
  return Number(h.tagName.slice(1))
}

const record: ViewerRecord = {
  tag: 'THR:A',
  typeLabel: 'Threat',
  title: 'Archive exposure',
  provenance: { reviewed: true },
  sourceAndTrust: <p>Reviewed.</p>,
  related: [],
}

async function headingOrderViolations(container: HTMLElement) {
  const result = await axe.run(container, {
    runOnly: { type: 'rule', values: ['heading-order'] },
  })
  return result.violations.map(
    (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join('|')}`
  )
}

describe('heading levels', () => {
  it('a block straight under the page title is H2, with its cards H3', () => {
    render(
      <>
        <PageHeader title="Threats" />
        <CardGrid title="Two clocks" cards={[{ id: 'c', title: 'Archive exposure' }]} />
      </>
    )
    expect(level('Threats')).toBe(1)
    expect(level('Two clocks')).toBe(2)
    expect(level('Archive exposure')).toBe(3)
  })

  it('a section is H2, its blocks H3 and the cards inside H4', () => {
    render(
      <>
        <PageHeader title="Threats" />
        <PageSection title="Exposure">
          <CardGrid title="Two clocks" cards={[{ id: 'c', title: 'Archive exposure' }]} />
        </PageSection>
      </>
    )
    expect(level('Exposure')).toBe(2)
    expect(level('Two clocks')).toBe(3)
    expect(level('Archive exposure')).toBe(4)
  })

  it('a hidden block title keeps its level for assistive technology', () => {
    render(
      <PageSection title="Exposure">
        <StatTiles title="Severity" tiles={[{ id: 'a', label: 'High', value: '9' }]} />
      </PageSection>
    )
    const h = screen.getByRole('heading', { name: 'Severity' })
    expect(h.tagName).toBe('H3')
    expect(h).toHaveClass('sr-only')
  })

  it('prose sections sit one level below their block', () => {
    render(
      <PageSection title="Terms">
        <ProseBlock title="Use" sections={[{ id: 's', heading: 'Scope', body: <p>Text.</p> }]} />
      </PageSection>
    )
    expect(level('Use')).toBe(3)
    expect(level('Scope')).toBe(4)
  })

  it('a provider sets the level and HeadingLevelBelow hands on the next one, never past H6', () => {
    function Probe({ name }: { name: string }) {
      return <Heading>{name}</Heading>
    }
    function Level() {
      return <p data-testid="lvl">{useHeadingLevel()}</p>
    }
    render(
      <HeadingLevelProvider level={5}>
        <Probe name="five" />
        <HeadingLevelBelow level={5}>
          <Probe name="six" />
          <HeadingLevelBelow level={6}>
            <Level />
          </HeadingLevelBelow>
        </HeadingLevelBelow>
      </HeadingLevelProvider>
    )
    expect(level('five')).toBe(5)
    expect(level('six')).toBe(6)
    expect(screen.getByTestId('lvl')).toHaveTextContent('6')
    expect(nextHeadingLevel(6)).toBe(6)
    expect(nextHeadingLevel(2)).toBe(3)
  })

  it('the record viewer has an H2 title and H3 slots, wherever it sits', () => {
    render(
      <HeadingLevelProvider level={5}>
        <RecordViewer
          record={record}
          onClose={vi.fn()}
          onAskAssistant={vi.fn()}
          onCopyLink={vi.fn()}
          onOpenRelated={vi.fn()}
        />
      </HeadingLevelProvider>
    )
    const aside = screen.getByRole('complementary')
    expect(within(aside).getByRole('heading', { name: 'Archive exposure' }).tagName).toBe('H2')
    expect(within(aside).getByRole('heading', { name: 'Source & trust' }).tagName).toBe('H3')
    expect(within(aside).getByRole('heading', { name: 'Related' }).tagName).toBe('H3')
  })

  it('axe heading-order passes on a page of header, sections, blocks and an open viewer', async () => {
    const { container } = render(
      <main>
        <PageHeader title="Threats" />
        <StatTiles title="Severity" tiles={[{ id: 'a', label: 'High', value: '9' }]} />
        <CardGrid title="Two clocks" cards={[{ id: 'c', title: 'Archive exposure' }]} />
        <PageSection title="Exposure">
          <CardGrid title="By sector" cards={[{ id: 'd', title: 'Finance' }]} />
        </PageSection>
        <RecordViewer
          record={record}
          onClose={vi.fn()}
          onAskAssistant={vi.fn()}
          onCopyLink={vi.fn()}
          onOpenRelated={vi.fn()}
        />
      </main>
    )
    expect(await headingOrderViolations(container)).toEqual([])
  })

  it('axe heading-order would flag a block title that jumps from the H1 to an H3 (the old behaviour)', async () => {
    const { container } = render(
      <main>
        <h1>Threats</h1>
        <h3>Jumped</h3>
      </main>
    )
    expect(await headingOrderViolations(container)).not.toEqual([])
  })
})
