// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable testing-library/no-container -- the run context, chip and lane marks are data attributes, not roles */
// The tool page starts with what the catalogue's preview used to say (owner decision 28): the
// description, where the tool runs (in the browser, or the sandbox runtime with its start action),
// the device warning for requirements this device does not meet, and the lesson link.
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { RegistryToolFrame } from '../PlaygroundToolRoute'
import { WORKSHOP_TOOLS } from '../workshopRegistry'
import { useSandboxStore } from '@/store/useSandboxStore'
import { moduleIdFromToolLink } from '@/data/moduleToolLinks'

const renderTool = (id: string) => {
  const tool = WORKSHOP_TOOLS.find((t) => t.id === id)!
  return render(
    <MemoryRouter initialEntries={[`/playground/${id}`]}>
      <RegistryToolFrame tool={tool}>
        <p>tool body</p>
      </RegistryToolFrame>
    </MemoryRouter>
  )
}

beforeEach(() => {
  useSandboxStore.setState({ status: 'offline', lastChecked: 1, error: 'stub', baseUrl: '' })
})

describe('the tool page top', () => {
  it('says an in-browser tool runs in the browser and shows no start action', () => {
    renderTool('bitcoin-flow')
    const where = screen.getByRole('region', { name: 'Where it runs' })
    expect(within(where).getByText('In-browser')).toBeInTheDocument()
    expect(within(where).queryByRole('button', { name: 'Start sandbox runtime' })).toBeNull()
  })

  it('gives a sandbox scenario its context line and its Start action', () => {
    const probe = vi.fn().mockResolvedValue('offline')
    useSandboxStore.setState({ probe, status: 'offline' })
    renderTool('sbx-tls')
    const where = screen.getByRole('region', { name: 'Where it runs' })
    // The header's tool-type chip says Sandbox only; this region holds the Start action.
    expect(screen.getByText('Sandbox only')).toBeInTheDocument()
    // The sentence is the page's notice band (slot B), above the brief.
    expect(
      screen.getByText(/Runs in an access-gated Docker container\. Connect the sandbox runtime/)
    ).toBeInTheDocument()
    fireEvent.click(within(where).getByRole('button', { name: 'Start sandbox runtime' }))
    expect(probe).toHaveBeenCalled()
    expect(within(where).getByRole('link', { name: /request access/ })).toHaveAttribute(
      'target',
      '_blank'
    )
  })

  it('drops the start action once the runtime is available', () => {
    useSandboxStore.setState({ status: 'online' })
    renderTool('sbx-tls')
    const where = screen.getByRole('region', { name: 'Where it runs' })
    expect(within(where).queryByRole('button', { name: 'Start sandbox runtime' })).toBeNull()
  })

  it('names what this device is missing for a tool that declares requirements (jsdom has no SharedArrayBuffer)', () => {
    renderTool('vpn-sim')
    const warning = document.querySelector('[data-tool-device-warning]') as HTMLElement
    expect(warning).not.toBeNull()
    expect(within(warning).getByText(/will not run on this device/i)).toBeInTheDocument()
    expect(within(warning).getByText(/SharedArrayBuffer/i)).toBeInTheDocument()
  })

  it('stays silent for a tool that declares no requirements', () => {
    renderTool('rng-demo')
    expect(document.querySelector('[data-tool-device-warning]')).toBeNull()
  })

  it('shows the description, the how-it-runs chip and the lesson link for every tool', () => {
    for (const tool of WORKSHOP_TOOLS.filter((t) => !t.wip)) {
      const { container, unmount } = renderTool(tool.id)
      // The description: the brief's first sentence, from the tool's own text.
      expect(
        container.querySelector('[data-tool-brief]')?.textContent?.trim(),
        tool.id
      ).toBeTruthy()
      expect(container.querySelector('[data-chip-family="howItRuns"]'), tool.id).not.toBeNull()
      // Where it runs.
      expect(container.querySelector('[data-tool-run-context]'), tool.id).not.toBeNull()
      // The lesson link, when the tool has a lesson.
      if (moduleIdFromToolLink(tool.moduleLink)) {
        expect(
          Array.from(container.querySelectorAll('a')).find(
            (a) => a.getAttribute('href') === tool.moduleLink
          ),
          `${tool.id} lesson link`
        ).not.toBeNull()
      }
      unmount()
    }
  })

  it('draws the run context before the tool itself', () => {
    renderTool('bitcoin-flow')
    const where = document.querySelector('[data-tool-run-context]') as HTMLElement
    const body = screen.getByText('tool body')
    expect(where.compareDocumentPosition(body) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})
