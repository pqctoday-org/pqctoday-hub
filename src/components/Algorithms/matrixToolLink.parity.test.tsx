// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { PQCProtocolMatrix } from './PQCProtocolMatrix'
import { resolveToolLink, toolLinkLabel, toolLinkTitle } from './matrixToolLink'
import { PROTOCOL_MATRIX } from '@/data/pqcProtocolMatrix'

vi.mock('@/services/knowledge/knowledgeReader', async () =>
  (await import('@/test/fixtures/fakeKnowledgeReader')).fakeKnowledgeReaderModule()
)

const withTools = PROTOCOL_MATRIX.filter((r) => r.playgrounds.length > 0)

/** label -> destination of every playground chip the matrix shows for one row. */
function desktopChips(rowId: string): Map<string, string> {
  const { container, unmount } = render(
    <MemoryRouter initialEntries={['/algorithms?tab=support']}>
      <PQCProtocolMatrix />
    </MemoryRouter>
  )
  // eslint-disable-next-line testing-library/no-node-access, testing-library/no-container
  const card = container.querySelector(`tr[data-deeplink-id="${rowId}"]`) as HTMLElement
  const row = PROTOCOL_MATRIX.find((r) => r.id === rowId)!
  const chips = new Map<string, string>()
  for (const tool of row.playgrounds) {
    const href = resolveToolLink(tool)
    const link = within(card).getByRole('link', { name: toolLinkLabel(tool, href) })
    chips.set(link.textContent ?? '', link.getAttribute('href') ?? '')
  }
  unmount()
  return chips
}

/** label -> destination of every playground chip the record viewer shows for one row. */
async function viewerChips(rowId: string): Promise<Map<string, string>> {
  const { unmount } = render(
    <MemoryRouter initialEntries={[`/algorithms?tab=support&protocol=${rowId}`]}>
      <PQCProtocolMatrix />
    </MemoryRouter>
  )
  const viewer = await screen.findByRole('complementary', { name: /^Record:/ })
  const row = PROTOCOL_MATRIX.find((r) => r.id === rowId)!
  const chips = new Map<string, string>()
  for (const tool of row.playgrounds) {
    const href = resolveToolLink(tool)
    const label = toolLinkLabel(tool, href)
    const link = within(viewer).getByRole('link', { name: (name) => name.startsWith(label) })
    chips.set(label, link.getAttribute('href') ?? '')
  }
  unmount()
  return chips
}

describe('playground chips: the matrix and the viewer share one destination helper', () => {
  it('some rows have a playground (the test is not vacuous)', () => {
    expect(withTools.length).toBeGreaterThan(10)
  })

  it.each(withTools.map((r) => [r.id]))(
    '%s: every chip opens the same page in the table and the viewer',
    async (rowId) => {
      const desktop = desktopChips(rowId)
      const viewer = await viewerChips(rowId)
      expect([...viewer.entries()]).toEqual([...desktop.entries()])
      const row = PROTOCOL_MATRIX.find((r) => r.id === rowId)!
      for (const tool of row.playgrounds) {
        expect(viewer.get(toolLinkLabel(tool, resolveToolLink(tool)))).toBe(resolveToolLink(tool))
      }
    }
  )

  it('a chip that opens a Learn module says so in its label and title', () => {
    const tool = PROTOCOL_MATRIX.flatMap((r) => r.playgrounds).find((t) =>
      resolveToolLink(t).startsWith('/learn/')
    )!
    expect(tool).toBeDefined()
    expect(toolLinkLabel(tool, resolveToolLink(tool))).toMatch(/\(Learn module\)$/)
    expect(toolLinkTitle(tool, resolveToolLink(tool))).toMatch(/^Opens the Learn module/)
  })

  it('an explicit per-cell url wins over the registry in the viewer', async () => {
    const row = PROTOCOL_MATRIX.find((r) => r.playgrounds.some((t) => t.url))!
    const tool = row.playgrounds.find((t) => t.url)!
    expect(resolveToolLink(tool)).toBe(tool.url)
    expect((await viewerChips(row.id)).get(toolLinkLabel(tool, tool.url!))).toBe(tool.url)
  })
})
