// SPDX-License-Identifier: AGPL-3.0-only
/**
 * gen-grammar-tokens: write src/styles/grammar-tokens.css from src/styles/grammarTokens.json.
 *
 * The JSON is the one table for the UX grammar's chip-tone colours (a text, fill and border
 * colour per tone, light and dark) and its type scale. The CSS holds them as HSL channel
 * triples (the same form as every other token in index.css), as Tailwind theme colours, and as
 * the named type-style classes. No colour is written by hand anywhere else.
 *
 * `sizes` holds the grammar's fixed sizes in px, written as Tailwind spacing tokens
 * (`--spacing-touch: 44px` gives `h-touch`, `min-h-touch`, `w-touch`, `min-w-touch` and
 * `size-touch`). They are px, not rem, because the page's base text is 14 px and a rem size
 * would shrink with it (`h-11` draws 38.5 px, not 44).
 *
 *   node scripts/ci/gen-grammar-tokens.mjs           # (re)generate
 *   node scripts/ci/gen-grammar-tokens.mjs --check   # exit 1 if the CSS is stale (CI gate)
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import prettier from 'prettier'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const SRC = join(ROOT, 'src', 'styles', 'grammarTokens.json')
const OUT = join(ROOT, 'src', 'styles', 'grammar-tokens.css')

/** `#RRGGBB` to the Hub's channel form `H S% L%` (one decimal, like index.css). */
export function hexToChannels(hex) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex)
  if (!m) throw new Error(`not a #RRGGBB colour: ${hex}`)
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  let h = 0
  let s = 0
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1))
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60
    else if (max === g) h = ((b - r) / d + 2) * 60
    else h = ((r - g) / d + 4) * 60
  }
  const n = (v) => String(Math.round(v * 10) / 10)
  return `${n(h)} ${n(s * 100)}% ${n(l * 100)}%`
}

const FONT = {
  display: 'var(--font-display)',
  sans: 'var(--font-sans)',
  editorial: 'var(--font-editorial)',
  mono: 'var(--font-mono)',
}

export function buildCss(spec) {
  const rootPx = spec.typography?.rootPx ?? 14
  const browserDefaultPx = spec.typography?.browserDefaultPx ?? 16
  const rootPercent = Number(((rootPx / browserDefaultPx) * 100).toFixed(4))
  const fontFamilies = spec.typography?.fontFamilies ?? {
    sans: "'Inter', 'Helvetica Neue', -apple-system, BlinkMacSystemFont, Arial, sans-serif",
    display: "'Inter', 'Helvetica Neue', -apple-system, BlinkMacSystemFont, Arial, sans-serif",
    editorial: "'Newsreader', 'Georgia', 'Iowan Old Style', serif",
    mono: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  }
  const tokenLines = (mode) =>
    spec.chipTones
      .flatMap((t) => {
        const v = t[mode]
        const border = v.border ?? v.fg
        return [
          `--chip-${t.tone}-fg: ${hexToChannels(v.fg)};`,
          `--chip-${t.tone}-bg: ${hexToChannels(v.bg)};`,
          `--chip-${t.tone}-border: ${hexToChannels(border)};`,
        ]
      })
      .join('\n  ')
  const theme = spec.chipTones
    .flatMap((t) =>
      ['fg', 'bg', 'border'].map(
        (k) => `--color-chip-${t.tone}-${k}: hsl(var(--chip-${t.tone}-${k}));`
      )
    )
    .join('\n  ')
  const sizes = Object.entries(spec.sizes ?? {})
    .map(([name, s]) => {
      if (!Number.isFinite(s.px)) throw new Error(`size ${name} needs a px number`)
      return `--spacing-${name}: ${s.px}px;`
    })
    .join('\n  ')
  // Six decimals: with four, 20 px on the 14 px root came out as 20.0004 px in the browser.
  const pxToRem = (px) => `${Number((px / rootPx).toFixed(6))}rem`
  const tailwindTextScale = [
    `--text-xs: ${pxToRem(spec.typeStyles.small.md)};`,
    `--text-xs--line-height: ${spec.typeStyles.small.lineHeight};`,
    `--text-sm: ${pxToRem(spec.typeStyles.body.md)};`,
    `--text-sm--line-height: ${spec.typeStyles.body.lineHeight};`,
    ...(spec.typography?.pageTitle
      ? [
          `--text-page-title-phone: ${pxToRem(spec.typography.pageTitle.phone)};`,
          `--text-page-title-md: ${pxToRem(spec.typography.pageTitle.md)};`,
        ]
      : []),
  ].join('\n  ')
  const fontThemeVars = [
    `--font-family-sans: ${fontFamilies.sans};`,
    `--font-sans: ${fontFamilies.sans};`,
    `--font-display: ${fontFamilies.display};`,
    `--font-editorial: ${fontFamilies.editorial};`,
    `--font-mono: ${fontFamilies.mono};`,
  ].join('\n  ')
  const HEADING_STYLES = new Set(['hero', 'editorial-hero', 'section-title', 'block-title'])
  const BODY_STYLES = new Set(['body', 'small', 'editorial'])
  const styles = Object.entries(spec.typeStyles)
    .map(([name, s]) => {
      const common = [
        `font-family: ${FONT[s.font]};`,
        s.italic ? 'font-style: italic;' : '',
        `font-weight: ${s.weight};`,
        `line-height: ${s.lineHeight};`,
        s.color ? `color: hsl(var(--${s.color}));` : '',
        s.tabular ? 'font-variant-numeric: tabular-nums;' : '',
        s.caps ? 'text-transform: uppercase;' : '',
        s.tracking ? `letter-spacing: ${s.tracking};` : '',
        HEADING_STYLES.has(name) ? 'text-wrap: balance;' : '',
        BODY_STYLES.has(name) ? 'text-wrap: pretty;' : '',
      ].filter(Boolean)
      const phone = `font-size: ${pxToRem(s.phone)};`
      const md =
        s.md !== s.phone
          ? `@media (min-width: 48em) { .type-${name} { font-size: ${pxToRem(s.md)}; } }`
          : ''
      return `.type-${name} {\n    ${common.join('\n    ')}\n    ${phone}\n  }\n  ${md}`
    })
    .join('\n  ')
  return `/* GENERATED by scripts/ci/gen-grammar-tokens.mjs from src/styles/grammarTokens.json. Do not edit.
   Chip-tone colours (light and dark), root scale, font families, fixed sizes (px) and the named type styles of the UX grammar. */
:root {
  ${tokenLines('light')}
}

.dark {
  ${tokenLines('dark')}
}

@theme {
  ${theme}
  ${sizes}
  ${fontThemeVars}
  ${tailwindTextScale}
  --radius-lg: 0.375rem;
  --radius-xl: 0.375rem;
  --radius-2xl: 0.5rem;
}

@layer base {
  html {
    font-size: ${rootPercent}%;
  }
}

@layer components {
  ${styles}
}
`
}

export async function render() {
  const spec = JSON.parse(readFileSync(SRC, 'utf8'))
  const css = buildCss(spec)
  const config = (await prettier.resolveConfig(OUT)) ?? {}
  return prettier.format(css, { ...config, parser: 'css' })
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = await render()
  if (process.argv.includes('--check')) {
    let current = ''
    try {
      current = readFileSync(OUT, 'utf8')
    } catch {
      /* missing counts as stale */
    }
    if (current !== out) {
      console.error('grammar-tokens.css is stale: run `npm run gen:grammar-tokens`')
      process.exit(1)
    }
    console.log('grammar-tokens.css is current')
  } else {
    writeFileSync(OUT, out)
    console.log(`wrote ${OUT}`)
  }
}
