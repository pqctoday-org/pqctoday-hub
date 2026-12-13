// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Shared chart and diagram token helper (P7 hardening).
 *
 * Reads semantic CSS custom properties (`--primary`, `--success`, `--warning`, `--destructive`,
 * `--graph-*`, etc.) so diagrams, ReactFlow graphs, Three.js canvases and Mermaid exports all
 * follow light/dark mode with zero hard-coded hex values, and pairs each series/kind with a
 * non-colour border/dash pattern so status and category remain readable without colour.
 */

export type HslTriple = readonly [number, number, number]

export type ChartBorderStyle = 'solid' | 'dashed' | 'dotted' | 'double'

export interface ChartTokenSpec {
  /** CSS custom property storing space-separated HSL channels (e.g. `--graph-standard`). */
  varName: string
  /** Non-colour border style for HTML/SVG nodes. */
  borderStyle: ChartBorderStyle
  /** Optional SVG/Mermaid stroke-dasharray when non-solid. */
  dashArray?: string
  /** Fallback HSL channel triples matching `src/styles/index.css` for SSR/jsdom. */
  fallback: {
    light: HslTriple
    dark: HslTriple
  }
}

/**
 * Shared token table for `/navigate` 3D graph categories, matching `--graph-*` in
 * `src/styles/index.css` (all contrast-verified in `src/styles/tokens.contrast.test.ts`).
 */
export const GRAPH_SERIES_TOKENS = {
  certbody: {
    varName: '--graph-certbody',
    borderStyle: 'solid',
    fallback: { light: [200, 75, 32], dark: [200, 85, 65] },
  },
  mechanism: {
    varName: '--graph-mechanism',
    borderStyle: 'dotted',
    dashArray: '2 2',
    fallback: { light: [280, 55, 40], dark: [280, 85, 74] },
  },
  industry: {
    varName: '--graph-industry',
    borderStyle: 'dashed',
    dashArray: '5 3',
    fallback: { light: [35, 70, 34], dark: [35, 90, 62] },
  },
  usecase: {
    varName: '--graph-usecase',
    borderStyle: 'dashed',
    dashArray: '4 2',
    fallback: { light: [50, 65, 30], dark: [50, 90, 58] },
  },
  compliance: {
    varName: '--graph-compliance',
    borderStyle: 'double',
    fallback: { light: [345, 60, 38], dark: [345, 80, 68] },
  },
  standard: {
    varName: '--graph-standard',
    borderStyle: 'solid',
    fallback: { light: [165, 60, 26], dark: [165, 75, 52] },
  },
  glossary: {
    varName: '--graph-glossary',
    borderStyle: 'dotted',
    dashArray: '2 3',
    fallback: { light: [220, 15, 42], dark: [220, 15, 68] },
  },
  product: {
    varName: '--graph-product',
    borderStyle: 'solid',
    fallback: { light: [100, 45, 28], dark: [100, 55, 55] },
  },
  protocol: {
    varName: '--graph-protocol',
    borderStyle: 'dashed',
    dashArray: '6 3',
    fallback: { light: [315, 55, 40], dark: [315, 80, 70] },
  },
  patent: {
    varName: '--graph-patent',
    borderStyle: 'dotted',
    dashArray: '3 2',
    fallback: { light: [245, 55, 38], dark: [245, 85, 76] },
  },
  leader: {
    varName: '--graph-leader',
    borderStyle: 'solid',
    fallback: { light: [10, 60, 36], dark: [10, 85, 68] },
  },
  vendor: {
    varName: '--graph-vendor',
    borderStyle: 'dashed',
    dashArray: '5 2',
    fallback: { light: [180, 60, 30], dark: [180, 75, 60] },
  },
  module: {
    varName: '--graph-module',
    borderStyle: 'solid',
    fallback: { light: [218, 72, 38], dark: [218, 88, 72] },
  },
  tool: {
    varName: '--graph-tool',
    borderStyle: 'dashed',
    dashArray: '4 2',
    fallback: { light: [24, 78, 34], dark: [24, 90, 64] },
  },
  certification: {
    varName: '--graph-certification',
    borderStyle: 'double',
    fallback: { light: [142, 58, 28], dark: [142, 68, 58] },
  },
  threat: {
    varName: '--graph-threat',
    borderStyle: 'dotted',
    dashArray: '2 2',
    fallback: { light: [0, 72, 40], dark: [0, 86, 68] },
  },
  timeline: {
    varName: '--graph-timeline',
    borderStyle: 'dashed',
    dashArray: '6 2',
    fallback: { light: [192, 68, 30], dark: [192, 80, 62] },
  },
  governance: {
    varName: '--graph-governance',
    borderStyle: 'solid',
    fallback: { light: [262, 52, 40], dark: [262, 82, 75] },
  },
} as const satisfies Record<string, ChartTokenSpec>

/** CSS color string backed by a design-system custom property (adapts live to light/dark mode). */
export function chartCssColor(varName: string, alpha?: number): string {
  return alpha === undefined ? `hsl(var(${varName}))` : `hsl(var(${varName}) / ${alpha})`
}

function parseHslChannels(raw: string): HslTriple | null {
  const parts = raw
    .trim()
    .replace(/,/g, ' ')
    .split(/\s+/)
    .map((part) => Number.parseFloat(part))
  if (parts.length < 3 || parts.some((n) => !Number.isFinite(n))) return null
  return [parts[0], parts[1], parts[2]]
}

/** Reads an HSL channel triple from `:root` computed styles, falling back to `fallback`. */
export function readCssHslChannels(varName: string, fallback: HslTriple): HslTriple {
  if (typeof document === 'undefined' || typeof getComputedStyle === 'undefined') {
    return fallback
  }
  const raw = getComputedStyle(document.documentElement).getPropertyValue(varName).trim()
  return (raw ? parseHslChannels(raw) : null) ?? fallback
}

const HSL_FN = 'hsl'

/** Formats an HSL triple as comma-separated CSS3 `hsl(H, S%, L%)` (compatible with Three.js and Mermaid). */
export function formatHslCss(triple: HslTriple): string {
  const [h, s, l] = triple
  return `${HSL_FN}(${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%)`
}

/** Resolves a CSS custom property into a comma-separated `hsl(H, S%, L%)` color string. */
export function resolveChartColor(varName: string, fallback: HslTriple): string {
  return formatHslCss(readCssHslChannels(varName, fallback))
}

/**
 * Builds a Mermaid `classDef` style string (`fill:...,stroke:...,color:...`) from a semantic
 * CSS token and theme, plus an optional `stroke-dasharray` so node categories stay distinguishable
 * without relying on colour alone.
 */
export function buildMermaidClassDef(spec: ChartTokenSpec, theme: 'light' | 'dark'): string {
  const [h, s, l] = readCssHslChannels(spec.varName, spec.fallback[theme])
  const fill =
    theme === 'light'
      ? formatHslCss([h, Math.min(s, 85), 94])
      : formatHslCss([h, Math.min(s, 60), 18])
  const stroke = formatHslCss([h, s, l])
  const text =
    theme === 'light'
      ? formatHslCss([h, Math.min(s, 80), 22])
      : formatHslCss([h, Math.min(s, 85), 92])
  const parts = [`fill:${fill}`, `stroke:${stroke}`, `color:${text}`, 'stroke-width:1.5px']
  if (spec.dashArray) parts.push(`stroke-dasharray:${spec.dashArray}`)
  return parts.join(',')
}
