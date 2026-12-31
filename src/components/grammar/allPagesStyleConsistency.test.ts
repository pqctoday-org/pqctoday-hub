// SPDX-License-Identifier: AGPL-3.0-only
/**
 * All-Hub visual style & accessibility token consistency guard (TypeScript AST).
 *
 * Parses every component file under `src/components/` (excluding tests,
 * stories, storybook primitives, and dev-gate helpers) with `typescript`
 * (`ts.createSourceFile`) and enforces seven public design-system invariants:
 *   1. No ad-hoc pixel/rem font sizes (`text-[Npx]` / `text-[Nrem]`) on HTML
 *   2. No hardcoded `min-h-[44px]` or `h-11` touch targets (use `min-h-touch` / `h-touch`)
 *   3. No legacy `.btn-primary`, `.btn-secondary`, or `variant="gradient"` buttons
 *   4. No read-only pill `<span>` badges (`rounded-full` + horizontal `px-*` padding)
 *   5. No explanatory >60-char `title="..."` / `title={`...`}` tooltips outside glossary UI
 *   6. No HTML DOM inline `style={{ fontSize: ... }}` outside SVG / chart configs
 *   7. No raw `<span ... type-chip ...>` outside `src/components/grammar/`
 *
 * Directories scheduled for later cleanup are tracked with a strictly
 * non-increasing upper-bound ratchet in `PENDING_REMEDIATION_LIMITS`. Every
 * other directory is enforced at strict zero.
 */
import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'

const COMPONENTS_ROOT = path.resolve(process.cwd(), 'src/components')

const EXCLUDED_DIRS = new Set(['storybook', 'dev-gate'])

const EXCLUDED_FILES = new Set(['ui/button.tsx', 'ui/button-variants.ts'])

const SVG_TAGS = new Set(['svg', 'g', 'text', 'tspan', 'foreignObject'])

const CHART_COMPONENTS = new Set([
  'Tooltip',
  'XAxis',
  'YAxis',
  'Legend',
  'CartesianGrid',
  'ReferenceLine',
])

const CONTROL_TAGS = new Set(['Button', 'RoleButton', 'Link'])

export type StyleViolationKind =
  | 'adHocPixelText'
  | 'hardcodedTouchHeight'
  | 'legacyButtonVariant'
  | 'pillReadOnlyBadge'
  | 'longTitleTooltip'
  | 'inlineDomFontSize'
  | 'handRolledTypeChipSpan'

interface Violation {
  dir: string
  file: string
  line: number
  kind: StyleViolationKind
  snippet: string
}

/**
 * Upper-bound ratchet for directories awaiting later remediation.
 * Counts may only shrink and must never grow; any directory omitted here is
 * enforced at strict zero across all seven invariants.
 */
const PENDING_REMEDIATION_LIMITS: Record<string, Partial<Record<StyleViolationKind, number>>> = {
  PKILearning: {
    adHocPixelText: 55,
    legacyButtonVariant: 16,
    pillReadOnlyBadge: 42,
    longTitleTooltip: 30,
    handRolledTypeChipSpan: 20,
  },
}

const AD_HOC_TEXT_RE = /\btext-\[(?:\d+\.\d+|\d+)(?:px|rem)\]/
const TOUCH_HEIGHT_RE = /\bmin-h-\[44px\]|\b(?:max-md:|md:|sm:|lg:)?h-11\b/
const LEGACY_BTN_CLASS_RE = /\bbtn-(?:primary|secondary)\b/
const ROUNDED_FULL_RE = /\brounded-full\b/
const HORIZONTAL_PX_RE = /\bpx-(?:[1-9]|0\.5|1\.5|2\.5|3\.5|\[)/
const TYPE_CHIP_RE = /\btype-chip\b/

function walkSourceFiles(dir: string): string[] {
  const out: string[] = []
  // eslint-disable-next-line security/detect-non-literal-fs-filename -- walks repo src/components tree in test
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      const rel = path.relative(COMPONENTS_ROOT, full)
      const top = rel.split(path.sep)[0]
      if (EXCLUDED_DIRS.has(top)) continue
      out.push(...walkSourceFiles(full))
    } else if (entry.isFile() && /\.(tsx|ts)$/.test(entry.name)) {
      if (/\.(test|spec|stories)\.(tsx|ts)$/.test(entry.name)) continue
      if (entry.name === 'grammarStories.tsx') continue
      out.push(full)
    }
  }
  return out
}

function isGlossaryFile(relPath: string): boolean {
  return /glossary/i.test(relPath)
}

function isHtmlOrControlTag(tagName: string): boolean {
  return /^[a-z]/.test(tagName) || CONTROL_TAGS.has(tagName)
}

function collectClassStrings(node: ts.Node, out: string[]): void {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    out.push(node.text)
    return
  }
  if (ts.isTemplateExpression(node)) {
    const parts = [node.head.text, ...node.templateSpans.map((s) => s.literal.text)]
    out.push(parts.join(' '))
    for (const span of node.templateSpans) {
      collectClassStrings(span.expression, out)
    }
    return
  }
  ts.forEachChild(node, (child) => collectClassStrings(child, out))
}

function containsGradientLiteral(node: ts.Node): boolean {
  if (
    (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) &&
    node.text === 'gradient'
  ) {
    return true
  }
  let found = false
  ts.forEachChild(node, (child) => {
    if (!found && containsGradientLiteral(child)) found = true
  })
  return found
}

function hasInlineFontSize(expr: ts.Expression): boolean {
  if (!ts.isObjectLiteralExpression(expr)) return false
  for (const prop of expr.properties) {
    if (ts.isPropertyAssignment(prop)) {
      const name = prop.name
      if ((ts.isIdentifier(name) || ts.isStringLiteral(name)) && name.text === 'fontSize') {
        return true
      }
    }
  }
  return false
}

function scanFile(fullPath: string): Violation[] {
  const relPath = path.relative(COMPONENTS_ROOT, fullPath).split(path.sep).join('/')
  if (EXCLUDED_FILES.has(relPath)) return []

  const topDir = relPath.includes('/') ? relPath.split('/')[0] : '(root)'
  // eslint-disable-next-line security/detect-non-literal-fs-filename -- reads repo source file in test
  const content = fs.readFileSync(fullPath, 'utf8')
  const scriptKind = relPath.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  const sf = ts.createSourceFile(relPath, content, ts.ScriptTarget.Latest, true, scriptKind)
  const violations: Violation[] = []
  const reportedNodeKeys = new Set<string>()

  const push = (node: ts.Node, kind: StyleViolationKind) => {
    const pos = node.getStart(sf)
    const line = sf.getLineAndCharacterOfPosition(pos).line + 1
    const key = `${line}:${kind}`
    if (reportedNodeKeys.has(key)) return
    reportedNodeKeys.add(key)
    violations.push({
      dir: topDir,
      file: relPath,
      line,
      kind,
      snippet: node.getText(sf).replace(/\s+/g, ' ').slice(0, 120),
    })
  }

  const visit = (node: ts.Node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tagName = node.tagName.getText(sf)
      const isSvg = SVG_TAGS.has(tagName)
      const isChart = CHART_COMPONENTS.has(tagName)

      for (const prop of node.attributes.properties) {
        if (!ts.isJsxAttribute(prop)) continue
        const attrName = prop.name.getText(sf)
        const init = prop.initializer
        if (!init) continue

        if (attrName === 'className') {
          const chunks: string[] = []
          collectClassStrings(init, chunks)
          const combined = chunks.join(' ')

          if (!isSvg && AD_HOC_TEXT_RE.test(combined)) {
            push(prop, 'adHocPixelText')
          }
          if (TOUCH_HEIGHT_RE.test(combined)) {
            push(prop, 'hardcodedTouchHeight')
          }
          if (LEGACY_BTN_CLASS_RE.test(combined)) {
            push(prop, 'legacyButtonVariant')
          }
          if (
            tagName === 'span' &&
            chunks.some((c) => ROUNDED_FULL_RE.test(c) && HORIZONTAL_PX_RE.test(c))
          ) {
            push(prop, 'pillReadOnlyBadge')
          }
          if (tagName === 'span' && topDir !== 'grammar' && TYPE_CHIP_RE.test(combined)) {
            push(prop, 'handRolledTypeChipSpan')
          }
        } else if (attrName === 'variant') {
          if (ts.isStringLiteral(init) && init.text === 'gradient') {
            push(prop, 'legacyButtonVariant')
          } else if (
            ts.isJsxExpression(init) &&
            init.expression &&
            containsGradientLiteral(init.expression)
          ) {
            push(prop, 'legacyButtonVariant')
          }
        } else if (
          attrName === 'title' &&
          !isGlossaryFile(relPath) &&
          isHtmlOrControlTag(tagName)
        ) {
          if (ts.isStringLiteral(init) && init.text.length > 60) {
            push(prop, 'longTitleTooltip')
          } else if (ts.isJsxExpression(init) && init.expression) {
            const expr = init.expression
            if (
              (ts.isStringLiteral(expr) || ts.isNoSubstitutionTemplateLiteral(expr)) &&
              expr.text.length > 60
            ) {
              push(prop, 'longTitleTooltip')
            } else if (ts.isTemplateExpression(expr) && expr.getText(sf).slice(1, -1).length > 60) {
              push(prop, 'longTitleTooltip')
            }
          }
        } else if (attrName === 'style' && !isSvg && !isChart) {
          if (ts.isJsxExpression(init) && init.expression && hasInlineFontSize(init.expression)) {
            push(prop, 'inlineDomFontSize')
          }
        }
      }
    } else if (ts.isVariableDeclaration(node) && node.initializer) {
      // Catch class-string constants like `const MORE_CLASS = '... text-[12px] ...'`
      const init = node.initializer
      if (ts.isStringLiteral(init) || ts.isNoSubstitutionTemplateLiteral(init)) {
        const text = init.text
        if (AD_HOC_TEXT_RE.test(text)) push(init, 'adHocPixelText')
        if (TOUCH_HEIGHT_RE.test(text)) push(init, 'hardcodedTouchHeight')
        if (LEGACY_BTN_CLASS_RE.test(text)) push(init, 'legacyButtonVariant')
      }
    }

    ts.forEachChild(node, visit)
  }

  visit(sf)
  return violations
}

function collectAllViolations(): Map<string, Violation[]> {
  const byDir = new Map<string, Violation[]>()
  // eslint-disable-next-line security/detect-non-literal-fs-filename -- lists repo src/components directories in test
  for (const entry of fs.readdirSync(COMPONENTS_ROOT, { withFileTypes: true })) {
    if (!entry.isDirectory() || EXCLUDED_DIRS.has(entry.name)) continue
    byDir.set(entry.name, [])
  }
  for (const file of walkSourceFiles(COMPONENTS_ROOT)) {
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
    const limits = Object.prototype.hasOwnProperty.call(PENDING_REMEDIATION_LIMITS, dir)
      ? // eslint-disable-next-line security/detect-object-injection -- dir is an own key checked above
        (PENDING_REMEDIATION_LIMITS[dir] ?? {})
      : {}
    const kinds: StyleViolationKind[] = [
      'adHocPixelText',
      'hardcodedTouchHeight',
      'legacyButtonVariant',
      'pillReadOnlyBadge',
      'longTitleTooltip',
      'inlineDomFontSize',
      'handRolledTypeChipSpan',
    ]

    const failures: string[] = []
    for (const kind of kinds) {
      const matching = violations.filter((v) => v.kind === kind)
      // eslint-disable-next-line security/detect-object-injection -- kind is from fixed literal union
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
