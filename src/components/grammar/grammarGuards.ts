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
const ALLOWED_SKELETON_FILES = new Set([
  'components/Library/redesign/LibraryViewSkeleton.tsx',
  'components/ui/skeleton.tsx',
])
const ANIMATE_CLASS_RE = /\banimate-[a-z0-9-]+\b/g

/** Decorative `animate-*` classes outside the allowed loading-spinner/skeleton list (R-Restraint). */
export function animateClassFindings(file: string): Finding[] {
  if (ALLOWED_SKELETON_FILES.has(rel(file))) return []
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

/** Intentional UI overlays, drawers, command palettes, and interactive workflow/confirmation modals (owner decision D4, 7 Dec 2026; every modal verified for focus trapping or non-modal popover dismiss). */
const ALLOWED_OVERLAY_DIALOG_FILES = new Set([
  'components/common/FilterDrawer.tsx',
  'components/common/Glossary.tsx',
  'components/Mobile/primitives/Sheet.tsx',
  'components/Search/CommandPalette.tsx',
  'components/Playground/CommandPalette.tsx',
  'components/Leaders/LeaderConsentModal.tsx',
  'components/Leaders/LeaderRemovalModal.tsx',
  'components/Persona/PersonaSwitchModal.tsx',
  'components/Playground/kmip/ScopeConflictModal.tsx',
  'components/ui/InlineTooltip.tsx',
  'components/Journey/JourneyDialog.tsx',
  'components/Layout/MainLayout.tsx',
  'components/Library/redesign/LibraryCitationExport.tsx',
  'components/PersonaJourney/CuriousMobileBoard.tsx',
  'components/Playground/PlaygroundWorkshop.tsx',
  'components/Playground/SandboxStatusToggle.tsx',
  'components/Playground/TryToolModalHost.tsx',
  'components/Simulation/QuizGateModal.tsx',
  'components/Simulation/SimPlayChoiceModal.tsx',
  'components/Simulation/SimRunComplete.tsx',
  'components/Simulation/SimTermsPanel.tsx',
  'components/Simulation/SimTour.tsx',
  'components/Simulation/autorun/SimBriefSheet.tsx',
  'components/Simulation/autorun/SimExecWalkthroughComplete.tsx',
  'components/Simulation/autorun/SimPassIntroModal.tsx',
  'components/Simulation/autorun/SimPhaseIntroModal.tsx',
  'components/Simulation/autorun/SimPhaseRunComplete.tsx',
  'components/Simulation/autorun/SimScenarioIntroCard.tsx',
  'components/Simulation/sections.tsx',
  'components/PKILearning/modules/FiveG/components/GsmaTestDataModal.tsx',
  'components/PKILearning/modules/TLSBasics/components/CertificateInspector.tsx',
  'components/PKILearning/modules/TLSBasics/components/FileSelectionModal.tsx',
  'components/Playground/hsm/HsmTestMethodologyModal.tsx',
  'components/Playground/hsm/symmetric/KeyWrapPanel.tsx',
  'components/Playground/kmip/Inspector.tsx',
  'components/shared/hsmKeyAttrDisplay.tsx',
  'components/Migrate/MobileFilterDrawer.tsx',
  'components/PKILearning/MobileLearnFilterDrawer.tsx',
])

/** `role="dialog"` usages outside the grammar and allow-listed UI overlays (G3 / R-Depth: dialogs confirm actions only). */
export function contentDialogFindings(file: string): Finding[] {
  if (!file.endsWith('.tsx') || ALLOWED_OVERLAY_DIALOG_FILES.has(rel(file))) return []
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

/** Structural table/tree/dropdown/nav-rail expanders where Expander/ClosedSection cannot legally wrap HTML <tr>/<td>, recursive tree rows, listbox popovers, or multi-button toolbars. */
const ALLOWED_STRUCTURAL_DISCLOSURE_FILES = new Set([
  'components/common/FilterDropdown.tsx',
  'components/Algorithms/AlgorithmFilters.tsx',
  'components/Algorithms/CoverageMatrixView.tsx',
  'components/Layout/MainLayout.tsx',
  'components/ui/data-table.tsx',
  'components/Playground/kmip/WireTreeView.tsx',
  'components/Migrate/Workbench/ProductRow.tsx',
  'components/Navigate/ForceClusterView.tsx',
  'components/shared/Pkcs11LogPanel.tsx',
  'components/ui/CollapsibleSection.tsx',
])

/** A hand-made disclosure: an element with `aria-expanded` that draws a Chevron icon (use Expander or ClosedSection). */
export function handMadeDisclosureFindings(file: string): Finding[] {
  if (ALLOWED_STRUCTURAL_DISCLOSURE_FILES.has(rel(file))) return []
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

/** Class-string fragments in a file with the JSX tag they sit on (null outside an element). */
function classFragments(sf: ts.SourceFile): { node: ts.Node; text: string; tag: string | null }[] {
  const out: { node: ts.Node; text: string; tag: string | null }[] = []
  const tagOf = (n: ts.Node): string | null => {
    for (let p: ts.Node | undefined = n.parent; p; p = p.parent) {
      if (ts.isJsxOpeningElement(p) || ts.isJsxSelfClosingElement(p)) return p.tagName.getText(sf)
      if (ts.isJsxElement(p)) return p.openingElement.tagName.getText(sf)
    }
    return null
  }
  const visit = (n: ts.Node) => {
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n))
      out.push({ node: n, text: n.text, tag: tagOf(n) })
    else if (ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n))
      out.push({ node: n, text: n.text, tag: tagOf(n) })
    ts.forEachChild(n, visit)
  }
  visit(sf)
  return out
}

const PX_SIZE = /(?:^|\s)(?:[a-z0-9-]+:)*text-\[\d+(?:\.\d+)?(?:px|rem)\](?=\s|$)/
const SVG_FILL = /(?:^|\s)(?:[a-z0-9-]+:)*fill-/

/** A fixed pixel text size (text-[10px]) on page text: use a type style. SVG drawing labels are exempt. */
export function pixelTextSizeFindings(file: string): Finding[] {
  const sf = readSource(file)
  if (!sf) return []
  return classFragments(sf)
    .filter(
      (f) => PX_SIZE.test(f.text) && !SVG_FILL.test(f.text) && f.tag !== 'text' && f.tag !== 'tspan'
    )
    .map((f) => ({
      file: rel(file),
      line: sf.getLineAndCharacterOfPosition(f.node.getStart(sf)).line + 1,
      text: (f.text.match(PX_SIZE) ?? [''])[0].trim(),
    }))
}

/** A hand-made eyebrow label (uppercase + letter-spacing): use type-eyebrow (or type-chip on a pill). */
export function handEyebrowFindings(file: string): Finding[] {
  const sf = readSource(file)
  if (!sf) return []
  return classFragments(sf)
    .filter(
      (f) =>
        /(?:^|\s)(?:[a-z0-9-]+:)*uppercase(?=\s|$)/.test(f.text) &&
        // tracked, or set small: either way it is a hand-made label
        /(?:^|\s)(?:[a-z0-9-]+:)*(?:tracking-|text-xs(?=\s|$)|text-\[|type-small\b|type-code\b)/.test(
          f.text
        ) &&
        !/\btype-(eyebrow|chip)\b/.test(f.text) &&
        f.tag !== 'text' &&
        f.tag !== 'tspan'
    )
    .map((f) => ({
      file: rel(file),
      line: sf.getLineAndCharacterOfPosition(f.node.getStart(sf)).line + 1,
      text: 'small or tracked uppercase label without type-eyebrow',
    }))
}

/** One workshop step's frame as written in the source (strings only; anything dynamic reads as ''). */
export interface WorkshopFrameEntry {
  file: string
  line: number
  id: string
  title: string
  description: string
  frame: { shows: string; limits: string; withYourTools: string } | null
}

const STEP_LIST_TYPE = /\b(WorkshopPart|WorkshopStep)\b/

function readSource(file: string): ts.SourceFile | null {
  if (!/\.tsx?$/.test(file)) return null
  return ts.createSourceFile(
    file,
    fs.readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
    file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  )
}

function unwrap(e: ts.Expression): ts.Expression {
  let x = e
  while (
    ts.isAsExpression(x) ||
    ts.isSatisfiesExpression(x) ||
    ts.isParenthesizedExpression(x) ||
    ts.isTypeAssertionExpression(x)
  )
    x = x.expression
  return x
}

function stringOf(e: ts.Expression | undefined): string {
  if (!e) return ''
  const x = unwrap(e)
  // Only plain literals count: an interpolated or computed row reads as empty (write the text out).
  if (ts.isStringLiteral(x) || ts.isNoSubstitutionTemplateLiteral(x)) return x.text
  return ''
}

function prop(o: ts.ObjectLiteralExpression, name: string, sf: ts.SourceFile) {
  const p = o.properties.find((q) => q.name && q.name.getText(sf) === name)
  return p && ts.isPropertyAssignment(p) ? p.initializer : undefined
}

function frameOf(e: ts.Expression | undefined, sf: ts.SourceFile): WorkshopFrameEntry['frame'] {
  if (!e) return null
  const x = unwrap(e)
  if (!ts.isObjectLiteralExpression(x)) return null
  return {
    shows: stringOf(prop(x, 'shows', sf)),
    limits: stringOf(prop(x, 'limits', sf)),
    withYourTools: stringOf(prop(x, 'withYourTools', sf)),
  }
}

/** The workshop step ids a lesson's manifest lists (manifest.ts beside the file or one folder up). */
function manifestStepIds(file: string): string[] | null {
  for (const dir of [path.dirname(file), path.dirname(path.dirname(file))]) {
    const m = path.join(dir, 'manifest.ts')
    if (!fs.existsSync(m)) continue
    const text = fs.readFileSync(m, 'utf8')
    const i = text.indexOf('workshopSteps')
    if (i < 0) return []
    const block = text.slice(
      i,
      text.indexOf('\n  ],', i) >= 0 ? text.indexOf('\n  ],', i) : undefined
    )
    return [...block.matchAll(/\bid:\s*['"]([^'"]+)['"]/g)].map((r) => r[1])
  }
  return null
}

/**
 * Every Learn workshop step a file defines, with its frame (R-Frame). Reads: typed, asserted or
 * satisfies-checked `WorkshopPart` / `WorkshopStep` lists; untyped lists passed to
 * `workshopParts={…}`; and `workshopPartsFromManifest(manifest, icons, fallback, frames)`, whose
 * frames record is matched against the manifest's step ids.
 */
export function workshopFrameEntries(file: string): WorkshopFrameEntry[] {
  const sf = readSource(file)
  if (!sf) return []
  const out: WorkshopFrameEntry[] = []
  const decls = new Map<string, ts.VariableDeclaration>()
  const collect = (n: ts.Node) => {
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name)) decls.set(n.name.text, n)
    ts.forEachChild(n, collect)
  }
  collect(sf)
  const seen = new Set<ts.Node>()
  const lineOf = (n: ts.Node) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1
  const readList = (arr: ts.ArrayLiteralExpression) => {
    if (seen.has(arr)) return
    seen.add(arr)
    for (const el of arr.elements) {
      const x = ts.isSpreadElement(el) ? null : unwrap(el)
      if (!x || !ts.isObjectLiteralExpression(x)) {
        out.push({
          file: rel(file),
          line: lineOf(el),
          id: '?',
          title: '',
          description: '',
          frame: null,
        })
        continue
      }
      out.push({
        file: rel(file),
        line: lineOf(x),
        id: stringOf(prop(x, 'id', sf)) || '?',
        title: stringOf(prop(x, 'title', sf)),
        description: stringOf(prop(x, 'description', sf)),
        frame: frameOf(prop(x, 'frame', sf), sf),
      })
    }
  }
  const listFromExpr = (e: ts.Expression | undefined) => {
    if (!e) return
    const x = unwrap(e)
    if (ts.isArrayLiteralExpression(x)) readList(x)
    else if (ts.isIdentifier(x)) {
      const d = decls.get(x.text)
      if (d?.initializer) listFromExpr(d.initializer)
    }
  }
  const visit = (node: ts.Node) => {
    if (ts.isVariableDeclaration(node) && node.initializer) {
      const typed =
        (node.type && STEP_LIST_TYPE.test(node.type.getText(sf))) ||
        ((ts.isAsExpression(node.initializer) || ts.isSatisfiesExpression(node.initializer)) &&
          STEP_LIST_TYPE.test(node.initializer.type.getText(sf)))
      if (typed && ts.isArrayLiteralExpression(unwrap(node.initializer)))
        listFromExpr(node.initializer)
    }
    if (ts.isJsxAttribute(node) && node.name.getText(sf) === 'workshopParts' && node.initializer) {
      if (ts.isJsxExpression(node.initializer)) listFromExpr(node.initializer.expression)
    }
    if (ts.isCallExpression(node) && node.expression.getText(sf) === 'workshopPartsFromManifest') {
      const ids = manifestStepIds(file) ?? []
      let rec: ts.Expression | undefined = node.arguments[3]
      if (rec && ts.isIdentifier(unwrap(rec)))
        rec = decls.get((unwrap(rec) as ts.Identifier).text)?.initializer
      const obj = rec ? unwrap(rec) : undefined
      for (const id of ids.length ? ids : ['?']) {
        let frame: WorkshopFrameEntry['frame'] = null
        if (obj && ts.isObjectLiteralExpression(obj)) {
          const p = obj.properties.find((q) => q.name && stringOrIdent(q.name, sf) === id)
          if (p && ts.isPropertyAssignment(p)) frame = frameOf(p.initializer, sf)
        }
        out.push({ file: rel(file), line: lineOf(node), id, title: '', description: '', frame })
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
  return out
}

function stringOrIdent(n: ts.PropertyName, sf: ts.SourceFile): string {
  if (ts.isStringLiteral(n) || ts.isIdentifier(n)) return n.text
  return n.getText(sf)
}

/** A Learn workshop step without a complete learning frame (R-Frame): no frame, or an empty row. */
export function workshopStepWithoutFrameFindings(file: string): Finding[] {
  return workshopFrameEntries(file)
    .filter(
      (e) =>
        !e.frame || !e.frame.shows.trim() || !e.frame.limits.trim() || !e.frame.withYourTools.trim()
    )
    .map((e) => ({
      file: e.file,
      line: e.line,
      text: `workshop step '${e.id}' has ${e.frame ? 'an incomplete' : 'no'} frame`,
    }))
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

// --- (a3) layout-level guards added for 4.236: prevent Learn layout bypasses ----------------

/** Learn modules must use ModuleShell's standard `learn` slot (with LearnReader + ContentsRail), never `learnRaw` or legacy `InPageToc`. */
export function learnRawInModulesFindings(file: string): Finding[] {
  const r = rel(file)
  if (!r.startsWith('components/PKILearning/modules/') || !file.endsWith('.tsx')) return []
  const lines = fs.readFileSync(file, 'utf8').split('\n')
  const out: Finding[] = []
  lines.forEach((raw, i) => {
    const trimmed = raw.trim()
    if (trimmed.startsWith('//') || trimmed.startsWith('*')) return
    if (/\blearnRaw\s*=/.test(raw) || /<InPageToc\b/.test(raw)) {
      out.push({ file: r, line: i + 1, text: trimmed.slice(0, 80) })
    }
  })
  return out
}

/** Test-coupled native <select> exceptions (4 files whose unit tests call selectOptions/fireEvent.change directly on HTMLSelectElement). */
const ALLOWED_NATIVE_SELECT_FILES = new Set([
  'components/Changelog/ChangelogView.tsx',
  'components/MyWork/MyWorkPanel.tsx',
  'components/PKILearning/modules/HybridCrypto/workshop/HybridCertFormats.tsx',
  'components/Playground/TpmPlayground/CommandBuilder.tsx',
])

/** Native `<select>` elements outside allow-listed test-coupled controls: use FilterDropdown or SegmentedControl. */
export function nativeSelectFindings(file: string): Finding[] {
  const r = rel(file)
  if (!file.endsWith('.tsx') || ALLOWED_NATIVE_SELECT_FILES.has(r)) return []
  const sf = parseTsx(file)
  if (!sf) return []
  const out: Finding[] = []
  const visit = (node: ts.Node) => {
    if (
      (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
      node.tagName.getText(sf) === 'select'
    ) {
      const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf))
      out.push({ file: r, line: line + 1, text: '<select>' })
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
  return out
}

// --- (a4) Learn module visual-grammar ratchets (added 4.240) ---------------------------------

/** A `glass-panel` inside a Learn workshop step file: ModuleShell already provides the outer workshop card (R-Density). */
export function workshopOuterGlassPanelFindings(file: string): Finding[] {
  const r = rel(file)
  if (!/^components\/PKILearning\/modules\/[^/]+\/workshop\/.*\.tsx$/.test(r)) return []
  const sf = parseTsx(file)
  if (!sf) return []
  const out: Finding[] = []
  const visit = (node: ts.Node) => {
    const el = jsxTagAndClass(node, sf)
    if (el && GLASS_PANEL.test(el.cls)) {
      const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf))
      out.push({ file: r, line: line + 1, text: `<${el.tag} glass-panel> inside workshop step` })
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
  return out
}

const LEGACY_BTN_CLASS = /\bbtn-(?:primary|secondary)\b/

/** Legacy `.btn-primary` / `.btn-secondary` classes or `<Button variant="gradient">` in Learn modules: use `<RoleButton>`. */
export function legacyButtonClassFindings(file: string): Finding[] {
  const r = rel(file)
  if (!r.startsWith('components/PKILearning/modules/') || !file.endsWith('.tsx')) return []
  const sf = parseTsx(file)
  if (!sf) return []
  const out: Finding[] = []
  const visit = (node: ts.Node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(sf)
      for (const attr of node.attributes.properties) {
        if (!ts.isJsxAttribute(attr)) continue
        const name = attr.name.getText(sf)
        const val = attr.initializer?.getText(sf) ?? ''
        if (name === 'className' && LEGACY_BTN_CLASS.test(val)) {
          const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf))
          out.push({ file: r, line: line + 1, text: `<${tag} legacy btn-primary/btn-secondary>` })
        } else if (tag === 'Button' && name === 'variant' && /['"]gradient['"]/.test(val)) {
          const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf))
          out.push({ file: r, line: line + 1, text: '<Button variant="gradient">' })
        }
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
  return out
}

/** A hand-rolled `<span className="... type-chip ...">` outside the grammar: use `<Chip>` or `<TagChip>`. */
export function handRolledChipFindings(file: string): Finding[] {
  const sf = parseTsx(file)
  if (!sf) return []
  const out: Finding[] = []
  const visit = (node: ts.Node) => {
    const el = jsxTagAndClass(node, sf)
    if (el && el.tag === 'span' && /\btype-chip\b/.test(el.cls)) {
      const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf))
      out.push({ file: rel(file), line: line + 1, text: '<span type-chip> (use Chip or TagChip)' })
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
