// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The scanners behind grammarGuards.test.ts: the build checks that keep the grammar to one copy of
 * each piece (owner principle, 26 Nov): no hard-coded colours or heading sizes, one record viewer,
 * and no duplicated code inside the grammar.
 */
import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

export const SRC_ROOT = path.resolve(__dirname, '../..')
export const GRAMMAR_DIR = __dirname

/** Every .ts and .tsx file under a folder, tests and stories excluded unless asked for. */
export function sourceFiles(dir: string, { tests = false } = {}): string[] {
  const out: string[] = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === 'generated') continue
      out.push(...sourceFiles(full, { tests }))
    } else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.d.ts')) {
      const isTest = /\.(test|local\.test)\.(ts|tsx)$/.test(entry.name)
      const isStory = /Stories\.tsx$/.test(entry.name)
      if (tests || (!isTest && !isStory)) out.push(full)
    }
  }
  return out.sort()
}

const rel = (file: string) => path.relative(SRC_ROOT, file).split(path.sep).join('/')

// --- (a) hard-coded colours and heading sizes ------------------------------------------------

const PALETTE =
  'red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone'
const COLOUR_RULES: RegExp[] = [
  /(^|[^&\w])#[0-9a-fA-F]{6}\b/, // #RRGGBB (not an HTML entity or an anchor)
  /(^|['"`\s[(,:])#[0-9a-fA-F]{3}\b(?![\w-])/, // #RGB
  /\brgba?\(/,
  /\bhsla?\((?!\s*var\()/,
  new RegExp(
    `\\b(?:bg|text|border|ring|fill|stroke|from|to|via|outline|decoration|divide|shadow)-(?:${PALETTE})-\\d{2,3}\\b`
  ),
  /\b(?:bg|text|border|fill|stroke)-(?:white|black)\b/,
]

export interface Finding {
  file: string
  line: number
  text: string
}

/** Lines of non-comment source with a hard-coded colour. */
export function colourFindings(file: string): Finding[] {
  const lines = fs.readFileSync(file, 'utf8').split('\n')
  const out: Finding[] = []
  let inBlock = false
  lines.forEach((raw, i) => {
    let line = raw
    if (inBlock) {
      const end = line.indexOf('*/')
      if (end < 0) return
      inBlock = false
      line = line.slice(end + 2)
    }
    line = line.replace(/\/\*.*?\*\//g, '')
    const start = line.indexOf('/*')
    if (start >= 0) {
      inBlock = true
      line = line.slice(0, start)
    }
    line = line.replace(/\/\/.*$/, (m) => (/['"`]/.test(line.slice(0, line.indexOf(m))) ? m : ''))
    if (COLOUR_RULES.some((re) => re.test(line)))
      out.push({ file: rel(file), line: i + 1, text: raw.trim().slice(0, 120) })
  })
  return out
}

const HEADING_SIZE = /\btext-(?:xs|sm|base|lg|xl|[2-9]xl|\[\d+(?:\.\d+)?(?:px|rem|em)\])/
/** h1 to h6 and CardTitle elements that set their own size (a class or a font-size style) instead of a grammar type style. */
export function headingSizeFindings(file: string): Finding[] {
  const text = fs.readFileSync(file, 'utf8')
  if (!file.endsWith('.tsx')) return []
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const out: Finding[] = []
  const visit = (node: ts.Node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(sf)
      if (/^h[1-6]$/.test(tag) || tag === 'CardTitle') {
        for (const attr of node.attributes.properties) {
          if (!ts.isJsxAttribute(attr)) continue
          const name = attr.name.getText(sf)
          const value = attr.initializer?.getText(sf) ?? ''
          if (
            (name === 'className' && HEADING_SIZE.test(value)) ||
            (name === 'style' && /fontSize/.test(value))
          ) {
            const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf))
            out.push({
              file: rel(file),
              line: line + 1,
              text: `<${tag} ${name}=${value.slice(0, 80)}>`,
            })
          }
        }
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
  return out
}

/** Raw `<details>` elements outside the grammar (R-Depth: use Expander or ClosedSection). */
export function rawDetailsFindings(file: string): Finding[] {
  const text = fs.readFileSync(file, 'utf8')
  if (!file.endsWith('.tsx')) return []
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const out: Finding[] = []
  const visit = (node: ts.Node) => {
    if (
      (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
      node.tagName.getText(sf) === 'details'
    ) {
      const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf))
      out.push({ file: rel(file), line: line + 1, text: '<details>' })
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
  return out
}

const ALLOWED_ANIMATE = new Set(['animate-spin'])
const ANIMATE_CLASS_RE = /\banimate-[a-z0-9-]+\b/g

/** Decorative `animate-*` classes outside the allowed loading-spinner list (R-Restraint). */
export function animateClassFindings(file: string): Finding[] {
  const lines = fs.readFileSync(file, 'utf8').split('\n')
  const out: Finding[] = []
  lines.forEach((raw, i) => {
    const trimmed = raw.trim()
    if (trimmed.startsWith('//') || trimmed.startsWith('*')) return
    const matches = [...raw.matchAll(ANIMATE_CLASS_RE)].filter((m) => !ALLOWED_ANIMATE.has(m[0]))
    if (matches.length > 0) {
      out.push({ file: rel(file), line: i + 1, text: matches.map((m) => m[0]).join(', ') })
    }
  })
  return out
}

/** Long explanatory `title="..."` tooltips on HTML elements outside glossary components (Q10: tooltips hold glossary definitions only). */
export function nonGlossaryTooltipFindings(file: string): Finding[] {
  if (!file.endsWith('.tsx') || /Glossary|InlineTooltip/.test(file)) return []
  const text = fs.readFileSync(file, 'utf8')
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const out: Finding[] = []
  const visit = (node: ts.Node) => {
    // Only a lowercase HTML element's `title` is a tooltip; the `title` prop of a component
    // (ReadingNote, Callout, Expander ...) is a visible heading.
    const owner = ts.isJsxAttribute(node) ? node.parent.parent : null
    const isHtmlElement =
      !!owner &&
      (ts.isJsxOpeningElement(owner) || ts.isJsxSelfClosingElement(owner)) &&
      /^[a-z]/.test(owner.tagName.getText(sf))
    if (
      isHtmlElement &&
      ts.isJsxAttribute(node) &&
      node.name.getText(sf) === 'title' &&
      node.initializer
    ) {
      if (ts.isStringLiteral(node.initializer) && node.initializer.text.trim().length > 60) {
        const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf))
        out.push({
          file: rel(file),
          line: line + 1,
          text: `title="${node.initializer.text.slice(0, 60)}…"`,
        })
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
  return out
}

/** `role="dialog"` usages outside the grammar (G3 / R-Depth: dialogs confirm actions only). */
export function contentDialogFindings(file: string): Finding[] {
  if (!file.endsWith('.tsx')) return []
  const text = fs.readFileSync(file, 'utf8')
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const out: Finding[] = []
  const visit = (node: ts.Node) => {
    if (
      ts.isJsxAttribute(node) &&
      node.name.getText(sf) === 'role' &&
      node.initializer &&
      ts.isStringLiteral(node.initializer) &&
      node.initializer.text === 'dialog'
    ) {
      const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf))
      out.push({ file: rel(file), line: line + 1, text: 'role="dialog"' })
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
  return out
}

// --- (a2) report-only ratchets added for 4.232: how a heading, panel or disclosure is made ----

function parseTsx(file: string) {
  if (!file.endsWith('.tsx')) return null
  const text = fs.readFileSync(file, 'utf8')
  return ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
}

/** The element's tag name and its string-valued className (class names in a plain string, a
 *  template or a helper call such as cn('a', 'b') all count; anything dynamic is read as text). */
function jsxTagAndClass(node: ts.Node, sf: ts.SourceFile): { tag: string; cls: string } | null {
  const opening = ts.isJsxElement(node)
    ? node.openingElement
    : ts.isJsxSelfClosingElement(node)
      ? node
      : null
  if (!opening) return null
  let cls = ''
  for (const attr of opening.attributes.properties)
    if (ts.isJsxAttribute(attr) && attr.name.getText(sf) === 'className')
      cls = attr.initializer?.getText(sf) ?? ''
  return { tag: opening.tagName.getText(sf), cls }
}

const GLASS_PANEL = /(?<![\w-])glass-panel(?![\w-])/

/** A heading (h1 to h6, CardTitle) painted with `text-gradient`: the gradient belongs to the page title part only. */
export function textGradientHeadingFindings(file: string): Finding[] {
  const sf = parseTsx(file)
  if (!sf) return []
  const out: Finding[] = []
  const visit = (node: ts.Node) => {
    const el = jsxTagAndClass(node, sf)
    if (
      el &&
      (/^h[1-6]$/.test(el.tag) || el.tag === 'CardTitle') &&
      /\btext-gradient\b/.test(el.cls)
    ) {
      const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf))
      out.push({ file: rel(file), line: line + 1, text: `<${el.tag} text-gradient>` })
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
  return out
}

/** A `glass-panel` element inside another `glass-panel` element of the same file (a card in a card). */
export function nestedGlassPanelFindings(file: string): Finding[] {
  const sf = parseTsx(file)
  if (!sf) return []
  const out: Finding[] = []
  const visit = (node: ts.Node, inside: boolean) => {
    const el = jsxTagAndClass(node, sf)
    const here = !!el && GLASS_PANEL.test(el.cls)
    if (here && inside) {
      const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf))
      out.push({
        file: rel(file),
        line: line + 1,
        text: `<${el!.tag} glass-panel> inside glass-panel`,
      })
    }
    ts.forEachChild(node, (child) => visit(child, inside || here))
  }
  visit(sf, false)
  return out
}

/** A hand-made disclosure: an element with `aria-expanded` that draws a Chevron icon (use Expander or ClosedSection). */
export function handMadeDisclosureFindings(file: string): Finding[] {
  const sf = parseTsx(file)
  if (!sf) return []
  const out: Finding[] = []
  const hasChevron = (root: ts.Node): boolean => {
    let found = false
    const walk = (n: ts.Node) => {
      if (found) return
      if (
        (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) &&
        /^Chevron/.test(n.tagName.getText(sf))
      )
        found = true
      else ts.forEachChild(n, walk)
    }
    walk(root)
    return found
  }
  const visit = (node: ts.Node) => {
    if (ts.isJsxElement(node)) {
      const open = node.openingElement
      const expanded = open.attributes.properties.some(
        (a) => ts.isJsxAttribute(a) && a.name.getText(sf) === 'aria-expanded'
      )
      if (expanded && hasChevron(node)) {
        const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf))
        out.push({
          file: rel(file),
          line: line + 1,
          text: `<${open.tagName.getText(sf)} aria-expanded + chevron>`,
        })
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
  return out
}

/** A Learn workshop step without its learning frame (R-Frame): an object in a `WorkshopPart[]` list with no `frame`. */
export function workshopStepWithoutFrameFindings(file: string): Finding[] {
  // Step lists also live in plain .ts files (a lesson's constants), so read both.
  const sf = /\.tsx?$/.test(file)
    ? ts.createSourceFile(
        file,
        fs.readFileSync(file, 'utf8'),
        ts.ScriptTarget.Latest,
        true,
        file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS
      )
    : null
  if (!sf) return []
  const out: Finding[] = []
  const visit = (node: ts.Node) => {
    if (
      ts.isVariableDeclaration(node) &&
      node.type &&
      /\bWorkshopPart\b/.test(node.type.getText(sf)) &&
      node.initializer &&
      ts.isArrayLiteralExpression(node.initializer)
    ) {
      for (const el of node.initializer.elements) {
        if (!ts.isObjectLiteralExpression(el)) continue
        const has = el.properties.some((p) => p.name && p.name.getText(sf) === 'frame')
        if (!has) {
          const idProp = el.properties.find((p) => p.name && p.name.getText(sf) === 'id')
          const { line } = sf.getLineAndCharacterOfPosition(el.getStart(sf))
          out.push({
            file: rel(file),
            line: line + 1,
            text: `workshop step ${idProp && ts.isPropertyAssignment(idProp) ? idProp.initializer.getText(sf) : '?'} has no frame`,
          })
        }
      }
    }
    if (
      ts.isCallExpression(node) &&
      node.expression.getText(sf) === 'workshopPartsFromManifest' &&
      node.arguments.length < 4
    ) {
      const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf))
      out.push({
        file: rel(file),
        line: line + 1,
        text: 'workshopPartsFromManifest(...) without its frames record',
      })
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
  return out
}

/** Bold, heading-sized text on a span, div or p: a heading in disguise (use a heading element with a type style). */
export function boldHeadingTextFindings(file: string): Finding[] {
  const sf = parseTsx(file)
  if (!sf) return []
  const out: Finding[] = []
  const visit = (node: ts.Node) => {
    const el = jsxTagAndClass(node, sf)
    if (
      el &&
      /^(span|div|p)$/.test(el.tag) &&
      /\bfont-(?:bold|semibold|extrabold)\b/.test(el.cls) &&
      /\btext-(?:lg|xl|[2-9]xl)\b/.test(el.cls)
    ) {
      const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf))
      out.push({ file: rel(file), line: line + 1, text: `<${el.tag} bold heading-size text>` })
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
  return out
}

/**
 * An h2 to h6 with no `type-*` class: every visible heading takes its size from a grammar type
 * style. h1 is excluded (page titles use page-title or type-hero); a screen-reader-only heading
 * (`sr-only`) has no size to set; a className the scanner cannot read (a constant, a spread) is
 * not reported; a heading sized by a `style` fontSize is already counted by headingSizeFindings. CardTitle is a component that draws its own style, so it is not read here.
 */
export function headingWithoutTypeStyleFindings(file: string): Finding[] {
  const sf = parseTsx(file)
  if (!sf) return []
  const out: Finding[] = []
  const visit = (node: ts.Node) => {
    const opening = ts.isJsxElement(node)
      ? node.openingElement
      : ts.isJsxSelfClosingElement(node)
        ? node
        : null
    if (opening && /^h[2-6]$/.test(opening.tagName.getText(sf))) {
      let cls = ''
      let skip = false
      for (const attr of opening.attributes.properties) {
        if (ts.isJsxSpreadAttribute(attr)) skip = true
        else if (ts.isJsxAttribute(attr)) {
          const name = attr.name.getText(sf)
          const init = attr.initializer
          if (name === 'style' && /fontSize/.test(init?.getText(sf) ?? '')) skip = true
          if (name === 'className') {
            const readable =
              !init ||
              ts.isStringLiteral(init) ||
              (ts.isJsxExpression(init) &&
                !!init.expression &&
                !ts.isIdentifier(init.expression) &&
                !ts.isPropertyAccessExpression(init.expression))
            if (readable) cls = init?.getText(sf) ?? ''
            else skip = true
          }
        }
      }
      if (!skip && !/\bsr-only\b/.test(cls) && !/(?<![\w-])type-[a-z]/.test(cls)) {
        const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf))
        out.push({
          file: rel(file),
          line: line + 1,
          text: `<${opening.tagName.getText(sf)}> without a type-* class`,
        })
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
  return out
}

// --- (b) one record viewer -------------------------------------------------------------------

const VIEWER_NAME = /(RecordViewer|RecordDrawer|RecordDetailDrawer|RecordDetailPanel)$/

/** Exported component names that look like a record viewer, as "file:Name". */
export function recordViewerExports(files: string[]): string[] {
  const out: string[] = []
  for (const file of files) {
    if (!file.endsWith('.tsx')) continue
    const text = fs.readFileSync(file, 'utf8')
    for (const m of text.matchAll(/export\s+(?:default\s+)?(?:function|const|class)\s+([A-Z]\w*)/g))
      if (VIEWER_NAME.test(m[1])) out.push(`${rel(file)}:${m[1]}`)
  }
  return out.sort()
}

// --- (c) duplicate code inside the grammar ---------------------------------------------------

export interface Duplicate {
  a: string
  b: string
  lines: number
}

/**
 * Finds runs of `window` or more consecutive meaningful lines (imports, comments, blank and
 * bracket-only lines dropped, whitespace collapsed) that appear in two places. Short on purpose:
 * it catches a component copied into another file, not a shared idiom.
 */
export function duplicateWindows(files: string[], window = 7, minChars = 160): Duplicate[] {
  type Line = { text: string; file: string; line: number }
  const per: Line[][] = files.map((file) => {
    const out: Line[] = []
    let inBlock = false
    fs.readFileSync(file, 'utf8')
      .split('\n')
      .forEach((raw, i) => {
        let t = raw.trim()
        if (inBlock) {
          if (t.includes('*/')) inBlock = false
          return
        }
        if (t.startsWith('/*')) {
          if (!t.includes('*/')) inBlock = true
          return
        }
        if (!t || t.startsWith('//') || t.startsWith('import ') || /^[)}\]>/,;\s]+$/.test(t)) return
        t = t.replace(/\s+/g, ' ')
        out.push({ text: t, file: rel(file), line: i + 1 })
      })
    return out
  })
  const seen = new Map<string, { file: string; line: number; index: number }>()
  const found = new Map<string, Duplicate>()
  per.forEach((lines) => {
    for (let i = 0; i + window <= lines.length; i++) {
      const slice = lines.slice(i, i + window)
      const key = slice.map((l) => l.text).join('\n')
      if (key.length < minChars) continue
      const prev = seen.get(key)
      if (!prev) {
        seen.set(key, { file: slice[0].file, line: slice[0].line, index: i })
        continue
      }
      // The same file only counts when the two runs do not overlap.
      if (prev.file === slice[0].file && Math.abs(slice[0].line - prev.line) < window) continue
      const id = `${prev.file}:${prev.line}|${slice[0].file}:${slice[0].line}`
      found.set(id, {
        a: `${prev.file}:${prev.line}`,
        b: `${slice[0].file}:${slice[0].line}`,
        lines: window,
      })
    }
  })
  return [...found.values()]
}
