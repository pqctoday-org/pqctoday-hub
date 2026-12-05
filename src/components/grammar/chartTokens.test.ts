// SPDX-License-Identifier: AGPL-3.0-only
import { afterEach, describe, expect, it } from 'vitest'
import {
  GRAPH_SERIES_TOKENS,
  buildMermaidClassDef,
  chartCssColor,
  formatHslCss,
  readCssHslChannels,
  resolveChartColor,
} from './chartTokens'

describe('chartTokens', () => {
  afterEach(() => {
    document.documentElement.style.removeProperty('--graph-standard')
  })

  it('builds live CSS variable references with and without alpha', () => {
    expect(chartCssColor('--primary')).toBe('hsl(var(--primary))')
    expect(chartCssColor('--primary', 0.12)).toBe('hsl(var(--primary) / 0.12)')
  })

  it('reads CSS custom property channels from :root and falls back when unset', () => {
    expect(readCssHslChannels('--graph-standard', [165, 60, 26])).toEqual([165, 60, 26])
    document.documentElement.style.setProperty('--graph-standard', '165 75% 52%')
    expect(readCssHslChannels('--graph-standard', [165, 60, 26])).toEqual([165, 75, 52])
    expect(resolveChartColor('--graph-standard', [165, 60, 26])).toBe('hsl(165, 75%, 52%)')
  })

  it('formats comma-separated HSL strings compatible with Three.js and Mermaid', () => {
    expect(formatHslCss([200, 75, 32])).toBe('hsl(200, 75%, 32%)')
  })

  it('produces light and dark Mermaid classDefs with dash patterns when defined', () => {
    const lightSolid = buildMermaidClassDef(GRAPH_SERIES_TOKENS.standard, 'light')
    const darkDashed = buildMermaidClassDef(GRAPH_SERIES_TOKENS.protocol, 'dark')
    expect(lightSolid).toContain('fill:hsl(165, 60%, 94%)')
    expect(lightSolid).toContain('stroke:hsl(165, 60%, 26%)')
    expect(lightSolid).not.toContain('stroke-dasharray')
    expect(darkDashed).toContain('fill:hsl(315, 60%, 18%)')
    expect(darkDashed).toContain('stroke-dasharray:6 3')
  })
})
