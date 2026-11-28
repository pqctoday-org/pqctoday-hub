// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Release 4.229.0, owner decision 27: the TLS Basics, MLS and Digital Assets workshops are steps in
 * the shared workshop step strip, one part per step (one step per chain). Each old
 * `data-workshop-step` anchor lands on the step of the same id, by `?step=N` and (Digital Assets)
 * by the older `?flow=<chain>` address.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { EmbedProvider } from '../../../embed/EmbedProvider'
import { useModuleStore } from '@/store/useModuleStore'
import tlsManifest from './TLSBasics/manifest'
import mlsManifest from './MLSGroupMessaging/manifest'
import daManifest from './DigitalAssets/manifest'
import { TLSBasicsModule } from './TLSBasics/TLSBasicsModule'
import { MLSGroupMessagingModule } from './MLSGroupMessaging'
import { DigitalAssetsModule } from './DigitalAssets'
import type { ModuleManifest } from '../manifest/types'

const MODULES = [
  { manifest: tlsManifest, Module: TLSBasicsModule },
  { manifest: mlsManifest, Module: MLSGroupMessagingModule },
  { manifest: daManifest, Module: DigitalAssetsModule },
] as const

function open(manifest: ModuleManifest, search: string, Module: React.ComponentType) {
  window.history.replaceState(null, '', `/learn/${manifest.id}${search}`)
  return render(
    <EmbedProvider>
      <MemoryRouter>
        <Module />
      </MemoryRouter>
    </EmbedProvider>
  )
}

/** The shell's own step controls (a chain's inner wizard has its own Back, Skip step and Next step). */
const shellButton = (container: HTMLElement, target: string) =>
  container.querySelector<HTMLButtonElement>(`[data-workshop-target="${target}"]`)

const anchors = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('[data-workshop-step]')).map((el) =>
    el.getAttribute('data-workshop-step')
  )

/**
 * Leaves the current workshop step with the shell's Skip step or Next step. A step that holds a guided flow (each
 * Digital Assets chain) hands the bar its own steps (owner decision, 27 Nov 2026: one step bar in a lesson), so the
 * bar walks through them first and only then on to the lesson's next step. Skip step walks the flow's remaining steps;
 * Next step is first brought to the flow's last step, since it waits for each step to be run.
 */
async function leave(container: HTMLElement, how: 'skip' | 'next', from: string) {
  const flowSteps = () =>
    within(container.querySelector<HTMLElement>(`[data-workshop-step="${from}"]`)!)
      .queryAllByRole('list', { name: 'Steps' })
      .flatMap((list) => within(list).getAllByRole('listitem'))
  const total = flowSteps().length
  // A step with no flow of its own has no inner steps to walk.
  const walk = total > 0 ? total - 1 : 0
  for (let i = 0; i < walk; i++) {
    fireEvent.click(shellButton(container, 'learn-stepper-skip')!)
    await waitFor(() => expect(anchors(container)).toEqual([from]))
  }
  fireEvent.click(
    shellButton(container, how === 'skip' ? 'learn-stepper-skip' : 'learn-stepper-next')!
  )
}

beforeEach(() => {
  useModuleStore.setState({ modules: {} })
})
afterEach(() => {
  window.history.replaceState(null, '', '/')
})

describe.each(MODULES)('$manifest.id workshop is the step strip', ({ manifest, Module }) => {
  const steps = manifest.workshopSteps ?? []

  it('names its steps from the manifest, in order, with Back, Skip step, Next step and Start over', async () => {
    const { container } = open(manifest, '?tab=workshop', Module)
    const strip = await screen.findByRole('list', { name: 'Workshop steps' })
    expect(within(strip).getAllByRole('listitem')).toHaveLength(steps.length)
    for (const step of steps) {
      expect(
        within(strip).getByText(new RegExp(step.label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
      ).toBeInTheDocument()
    }
    expect(shellButton(container, 'learn-stepper-skip')).toHaveAccessibleName('Skip step')
    expect(shellButton(container, 'learn-stepper-next')).toHaveAccessibleName('Next step')
    expect(screen.getAllByRole('button', { name: 'Start over' }).length).toBeGreaterThan(0)
    // one part per step: only the first step's anchor is on the page
    expect(anchors(container)).toEqual([steps[0].id])
  })

  it.each(steps.map((s, i) => [s.id, i] as const))(
    'the old anchor %s opens its own step by ?step=%i',
    async (id, index) => {
      const { container } = open(manifest, `?tab=workshop&step=${index}`, Module)
      await screen.findByRole('list', { name: 'Workshop steps' })
      await waitFor(() => expect(anchors(container)).toEqual([id]))
    }
  )

  it('shows Finish on the last step and records the last step as done', async () => {
    const last = steps.length - 1
    const { container } = open(manifest, `?tab=workshop&step=${last}`, Module)
    await screen.findByRole('list', { name: 'Workshop steps' })
    expect(shellButton(container, 'learn-stepper-next')).toBeNull()
    const finish = shellButton(container, 'learn-stepper-complete')
    expect(finish).toHaveAccessibleName('Finish')
    fireEvent.click(finish!)
    expect(useModuleStore.getState().modules[manifest.id]?.completedSteps).toContain(steps[last].id)
  })

  it('Next step completes the step you leave, Skip step does not', async () => {
    const { container } = open(manifest, '?tab=workshop', Module)
    await screen.findByRole('list', { name: 'Workshop steps' })
    await leave(container, 'skip', steps[0].id)
    await waitFor(() => expect(anchors(container)).toEqual([steps[1].id]))
    expect(useModuleStore.getState().modules[manifest.id]?.completedSteps ?? []).not.toContain(
      steps[0].id
    )
    await leave(container, 'next', steps[1].id)
    await waitFor(() => expect(anchors(container)).toEqual([steps[2].id]))
    expect(useModuleStore.getState().modules[manifest.id]?.completedSteps).toContain(steps[1].id)
  })
})

describe('Digital Assets chain addresses', () => {
  const chains = (daManifest.workshopSteps ?? []).map((s) => s.id)

  it.each(chains.map((id, i) => [id, i] as const))(
    '?flow=%s opens the %i-th chain step',
    async (id) => {
      const { container } = open(daManifest, `?tab=workshop&flow=${id}`, DigitalAssetsModule)
      await screen.findByRole('list', { name: 'Workshop steps' })
      await waitFor(() => expect(anchors(container)).toEqual([id]))
    }
  )

  it('an address with a step and a flow opens the step', async () => {
    const { container } = open(daManifest, '?tab=workshop&step=3&flow=bitcoin', DigitalAssetsModule)
    await screen.findByRole('list', { name: 'Workshop steps' })
    await waitFor(() => expect(anchors(container)).toEqual(['hd-wallet']))
  })

  it('the first chain has no Back on its first step', async () => {
    open(daManifest, '?tab=workshop', DigitalAssetsModule)
    await screen.findByRole('list', { name: 'Workshop steps' })
    // the strip's own Back is off on the first step; the chain's inner Back must not be a dead button
    expect(screen.queryAllByRole('button', { name: 'Back' })).toHaveLength(0)
  })
})

describe('TLS Basics step links', () => {
  it('the old downgrade address (?step=4) opens the downgrade scenario', async () => {
    const { container } = open(tlsManifest, '?tab=workshop&step=4', TLSBasicsModule)
    await screen.findByRole('list', { name: 'Workshop steps' })
    await waitFor(() => expect(anchors(container)).toEqual(['downgrade']))
  })

  it('the run controls are on the simulation step and on the step with the settings', async () => {
    const view = open(tlsManifest, '?tab=workshop&step=0', TLSBasicsModule)
    await screen.findByRole('button', { name: /Start Full Interaction/ })
    view.unmount()
    open(tlsManifest, '?tab=workshop&step=1', TLSBasicsModule)
    await screen.findByRole('button', { name: /Start Full Interaction/ })
  })
})
