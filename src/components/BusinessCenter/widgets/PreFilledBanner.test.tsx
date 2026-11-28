// SPDX-License-Identifier: AGPL-3.0-only
import { render } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { ToolSeedContext } from '../lib/toolSeedContext'
import { PreFilledBanner } from './PreFilledBanner'

it('reports seed contents only when they change across tool renders', () => {
  const remove = vi.fn()
  const frame = { report: vi.fn(() => remove), registerStart: vi.fn() }
  const banner = (source: string) => (
    <ToolSeedContext.Provider value={frame}>
      <PreFilledBanner sources={[source]} summary="Restored assumptions" />
    </ToolSeedContext.Provider>
  )
  const { rerender } = render(banner('saved scenario'))
  rerender(banner('saved scenario'))
  expect(frame.report).toHaveBeenCalledTimes(1)
  expect(remove).not.toHaveBeenCalled()
  rerender(banner('assessment'))
  expect(remove).toHaveBeenCalledTimes(1)
  expect(frame.report).toHaveBeenLastCalledWith(
    expect.objectContaining({ sources: ['assessment'], details: 'Restored assumptions' })
  )
})
