// SPDX-License-Identifier: AGPL-3.0-only
import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ChartBlockBoundary } from './ChartBlockBoundary'

describe('ChartBlockBoundary', () => {
  it('retries only the failed chart and keeps the other block and its controls usable', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const report = vi.spyOn(window, 'open').mockImplementation(() => null)
    let chartFails = true
    function Chart() {
      if (chartFails) throw new Error('Chart calculation failed')
      return <p>Chart recovered</p>
    }

    try {
      render(
        <>
          <ChartBlockBoundary title="Filing years" errorThing="filing years" reportUrl="/report">
            <Chart />
          </ChartBlockBoundary>
          <label>
            Country
            <input defaultValue="France" />
          </label>
        </>
      )

      const failed = within(screen.getByRole('region', { name: 'Filing years' }))
      expect(failed.getByRole('alert')).toHaveTextContent('We couldn’t load filing years.')
      fireEvent.change(screen.getByRole('textbox', { name: 'Country' }), {
        target: { value: 'Canada' },
      })
      fireEvent.click(failed.getByRole('button', { name: 'Report a problem' }))
      expect(report).toHaveBeenCalledWith('/report', '_blank', 'noopener,noreferrer')

      chartFails = false
      fireEvent.click(failed.getByRole('button', { name: 'Try again' }))
      expect(screen.getByText('Chart recovered')).toBeVisible()
      expect(screen.queryByRole('alert')).toBeNull()
      expect(screen.getByRole('textbox', { name: 'Country' })).toHaveValue('Canada')
    } finally {
      consoleError.mockRestore()
      report.mockRestore()
    }
  })
})
