// SPDX-License-Identifier: AGPL-3.0-only
/**
 * All-Hub visual style & accessibility token consistency guard.
 *
 * Scans every component directory under `src/components/` (excluding tests,
 * stories, storybook primitives, and dev-gate helpers) for six public
 * design-system invariants:
 *   1. No ad-hoc pixel/rem font sizes (`text-[Npx]` / `text-[Nrem]`) on HTML
 *   2. No hardcoded `min-h-[44px]` or `h-11` touch targets (use `min-h-touch` / `h-touch`)
 *   3. No legacy `.btn-primary`, `.btn-secondary`, or `variant="gradient"` buttons
 *   4. No read-only pill `<span>` badges (`rounded-full` + horizontal `px-*` padding)
 *   5. No explanatory >60-char `title="..."` / `title={`...`}` tooltips outside glossary UI
 *   6. No HTML DOM inline `style={{ fontSize: ... }}` outside SVG / chart configs
 *
 * Directories scheduled for later cleanup waves are tracked with a strictly
 * non-increasing upper-bound ratchet in `PENDING_REMEDIATION_LIMITS`. Every
 * other directory is enforced at strict zero.
 */
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const COMPONENTS_ROOT = path.resolve(process.cwd(), 'src/components')

const EXCLUDED_DIRS = new Set(['storybook', 'dev-gate'])

const EXCLUDED_FILES = new Set(['ui/button.tsx', 'ui/button-variants.ts'])

export type StyleViolationKind =
  | 'adHocPixelText'
  | 'hardcodedTouchHeight'
  | 'legacyButtonVariant'
  | 'pillReadOnlyBadge'
  | 'longTitleTooltip'
  | 'inlineDomFontSize'

interface Violation {
  dir: string
  file: string
  line: number
  kind: StyleViolationKind
  snippet: string
}

/**
 * Upper-bound ratchet for directories awaiting Wave 2 / Wave 3 remediation.
 * Counts may only shrink and must never grow; any directory omitted here is
 * enforced at strict zero across all six invariants.
 */
const PENDING_REMEDIATION_LIMITS: Record<string, Partial<Record<StyleViolationKind, number>>> = {
  Algorithms: {
    legacyButtonVariant: 5,
    pillReadOnlyBadge: 16,
    longTitleTooltip: 4,
  },
  BusinessCenter: {
    pillReadOnlyBadge: 3,
  },
  Compliance: {
    inlineDomFontSize: 1,
  },
  Migrate: {
    hardcodedTouchHeight: 1,
    legacyButtonVariant: 1,
    pillReadOnlyBadge: 2,
  },
  PKILearning: {
    adHocPixelText: 55,
    hardcodedTouchHeight: 1,
    legacyButtonVariant: 16,
    pillReadOnlyBadge: 42,
  },
  Playground: {
    legacyButtonVariant: 31,
    pillReadOnlyBadge: 17,
    longTitleTooltip: 3,
  },
  Report: {
    pillReadOnlyBadge: 3,
    inlineDomFontSize: 1,
  },
  Simulation: {
    pillReadOnlyBadge: 8,
    longTitleTooltip: 1,
    inlineDomFontSize: 3,
  },
  World: {
    legacyButtonVariant: 8,
    pillReadOnlyBadge: 4,
  },
}

function walkTsxFiles(dir: string): string[] {
  const out: string[] = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      const rel = path.relative(COMPONENTS_ROOT, full)
      const top = rel.split(path.sep)[0]
      if (EXCLUDED_DIRS.has(top)) continue
      out.push(...walkTsxFiles(full))
    } else if (entry.isFile() && /\.(tsx|ts)$/.test(entry.name)) {
      if (/\.(test|spec|stories)\.(tsx|ts)$/.test(entry.name)) continue
      if (entry.name === 'grammarStories.tsx') continue
      out.push(full)
    }
  }
  return out
}

function isCommentLine(trimmed: string): boolean {
  return (
    trimmed.startsWith('//') ||
    trimmed.startsWith('/*') ||
    trimmed.startsWith('*') ||
    trimmed.startsWith('{/*')
  )
}

function lineNumberAt(content: string, index: number): number {
  let line = 1
  for (let i = 0; i < index; i++) {
    if (content.charCodeAt(i) === 10) line++
  }
  return line
}

function isGlossaryFile(relPath: string): boolean {
  return /glossary/i.test(relPath)
}

function scanFile(fullPath: string): Violation[] {
  const relPath = path.relative(COMPONENTS_ROOT, fullPath).split(path.sep).join('/')
  if (EXCLUDED_FILES.has(relPath)) return []

  const topDir = relPath.includes('/') ? relPath.split('/')[0] : '(root)'
  const content = fs.readFileSync(fullPath, 'utf8')
  const lines = content.split(/\r?\n/)
  const violations: Violation[] = []

  const push = (line: number, kind: StyleViolationKind, snippet: string) => {
    violations.push({
      dir: topDir,
      file: relPath,
      line,
      kind,
      snippet: snippet.trim().slice(0, 120),
    })
  }

  // Line-level checks (1, 2, 3)
  lines.forEach((lineText, idx) => {
    const trimmed = lineText.trim()
    if (!trimmed || isCommentLine(trimmed)) return
    const lineNo = idx + 1

    // 1. Ad-hoc pixel/rem font sizes on HTML (skip SVG <text> elements)
    if (
      !/<(?:text|tspan)\b/.test(lineText) &&
      /\btext-\[\d+(?:\.\d+)?(?:px|rem)\]/.test(lineText)
    ) {
      push(lineNo, 'adHocPixelText', lineText)
    }

    // 2. Hardcoded 44px touch heights instead of min-h-touch / h-touch
    if (/\bmin-h-\[44px\]|\b(?:max-md:|md:|sm:|lg:)?h-11\b/.test(lineText)) {
      push(lineNo, 'hardcodedTouchHeight', lineText)
    }

    // 3. Legacy button classes or gradient variant
    if (
      /\bbtn-(?:primary|secondary)\b/.test(lineText) ||
      /\bvariant=(?:"gradient"|'gradient'|\{[^}]*['"]gradient['"][^}]*\})/.test(lineText)
    ) {
      push(lineNo, 'legacyButtonVariant', lineText)
    }
  })

  // Multi-line tag checks (4, 5, 6)
  // 4. Read-only <span ...> pill badges with rounded-full + horizontal px-* padding
  const spanTagRe = /<span\b[\s\S]*?>/g
  for (const match of content.matchAll(spanTagRe)) {
    const tag = match[0]
    if (/\brounded-full\b/.test(tag) && /\bpx-(?:[1-9]|0\.5|1\.5|2\.5|3\.5|\[)/.test(tag)) {
      const lineNo = lineNumberAt(content, match.index ?? 0)
      push(lineNo, 'pillReadOnlyBadge', tag.replace(/\s+/g, ' '))
    }
  }

  // 5. Long explanatory >60-char title="..." or title={`...`} tooltips on HTML/button/link tags outside glossary UI
  if (!isGlossaryFile(relPath)) {
    const htmlOrControlTagRe =
      /<(?:a|abbr|article|aside|button|dd|div|dt|figcaption|h[1-6]|header|i|img|input|label|li|main|nav|p|section|select|span|strong|summary|td|th|tr|Button|RoleButton|Link)\b[^>]*>/g
    const titleAttrRe = /\btitle=(?:"([^"\r\n]+)"|'([^'\r\n]+)'|\{`([^`]+)`\})/
    for (const tagMatch of content.matchAll(htmlOrControlTagRe)) {
      const tag = tagMatch[0]
      const attrMatch = titleAttrRe.exec(tag)
      if (!attrMatch) continue
      const rawValue = attrMatch[1] ?? attrMatch[2] ?? attrMatch[3] ?? ''
      const effectiveLen =
        attrMatch[3] !== undefined
          ? rawValue.replace(/\$\{[^}]+\}/g, 'xxxxxx').length
          : rawValue.length
      if (effectiveLen > 60) {
        const lineNo = lineNumberAt(content, (tagMatch.index ?? 0) + attrMatch.index)
        const lineText = lines[lineNo - 1]?.trim() ?? ''
        if (isCommentLine(lineText)) continue
        push(lineNo, 'longTitleTooltip', attrMatch[0].replace(/\s+/g, ' '))
      }
    }
  }

  // 6. HTML DOM inline style={{ ... fontSize: ... }} outside SVG/chart prop objects
  const inlineFontRe = /\bstyle=\{\{[^}]*\bfontSize\s*:/g
  for (const match of content.matchAll(inlineFontRe)) {
    const idx = match.index ?? 0
    const lineNo = lineNumberAt(content, idx)
    const before = content.slice(Math.max(0, idx - 140), idx)
    if (/<(?:text|tspan|svg|g|foreignObject)\b[^>]*$/i.test(before)) continue
    if (/(?:tick|label|contentStyle|itemStyle|labelStyle|wrapperStyle)\s*=\s*$/i.test(before)) {
      continue
    }
    push(lineNo, 'inlineDomFontSize', match[0].replace(/\s+/g, ' '))
  }

  return violations
}

function collectAllViolations(): Map<string, Violation[]> {
  const byDir = new Map<string, Violation[]>()
  for (const entry of fs.readdirSync(COMPONENTS_ROOT, { withFileTypes: true })) {
    if (!entry.isDirectory() || EXCLUDED_DIRS.has(entry.name)) continue
    byDir.set(entry.name, [])
  }
  for (const file of walkTsxFiles(COMPONENTS_ROOT)) {
    for (const v of scanFile(file)) {
      const list = byDir.get(v.dir) ?? []
      list.push(v)
      byDir.set(v.dir, list)
    }
  }
  return byDir
}

describe('All-Hub style & accessibility token consistency', () => {
  const byDir = collectAllViolations()
  const dirs = [...byDir.keys()].sort()

  it('scans every non-excluded directory under src/components', () => {
    expect(dirs.length).toBeGreaterThanOrEqual(25)
  })

  it.each(dirs)('%s satisfies all design-system style invariants', (dir) => {
    const violations = byDir.get(dir) ?? []
    const limits = PENDING_REMEDIATION_LIMITS[dir] ?? {}
    const kinds: StyleViolationKind[] = [
      'adHocPixelText',
      'hardcodedTouchHeight',
      'legacyButtonVariant',
      'pillReadOnlyBadge',
      'longTitleTooltip',
      'inlineDomFontSize',
    ]

    const failures: string[] = []
    for (const kind of kinds) {
      const matching = violations.filter((v) => v.kind === kind)
      const allowed = limits[kind] ?? 0
      if (matching.length > allowed) {
        const sample = matching
          .slice(0, 5)
          .map((m) => `  - ${m.file}:${m.line} [${m.kind}] ${m.snippet}`)
          .join('\n')
        failures.push(
          `${dir} has ${matching.length} ${kind} violation(s) (limit: ${allowed}):\n${sample}`
        )
      }
    }

    expect(failures, failures.join('\n\n')).toEqual([])
  })
})
