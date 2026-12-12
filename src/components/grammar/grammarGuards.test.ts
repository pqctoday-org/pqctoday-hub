// SPDX-License-Identifier: AGPL-3.0-only
// Build checks for the grammar's "one copy of each piece" rule (owner principle, 26 Nov):
//  (a) no hard-coded colours or heading sizes: none at all in the grammar, and none added anywhere else;
//  (b) exactly one record viewer;
//  (c) no duplicated code inside the grammar.
// Regenerate the baseline after REMOVING old violations: UPDATE_GRAMMAR_BASELINE=1 npx vitest run src/components/grammar/grammarGuards.test.ts
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  GRAMMAR_DIR,
  SRC_ROOT,
  animateClassFindings,
  boldHeadingTextFindings,
  colourFindings,
  contentDialogFindings,
  duplicateWindows,
  handMadeDisclosureFindings,
  headingSizeFindings,
  headingWithoutTypeStyleFindings,
  nestedGlassPanelFindings,
  nonGlossaryTooltipFindings,
  rawDetailsFindings,
  recordViewerExports,
  sourceFiles,
  textGradientHeadingFindings,
  workshopStepWithoutFrameFindings,
  pixelTextSizeFindings,
  handEyebrowFindings,
  learnRawInModulesFindings,
  nativeSelectFindings,
  workshopOuterGlassPanelFindings,
  legacyButtonClassFindings,
  handRolledChipFindings,
} from './grammarGuards'

const BASELINE = path.join(GRAMMAR_DIR, 'grammarGuards.baseline.json')
type Baseline = {
  colours: Record<string, number>
  headings: Record<string, number>
  rawDetails?: Record<string, number>
  animateClasses?: Record<string, number>
  nonGlossaryTooltips?: Record<string, number>
  contentDialogs?: Record<string, number>
  textGradientHeadings?: Record<string, number>
  nestedGlassPanels?: Record<string, number>
  handMadeDisclosures?: Record<string, number>
  boldHeadingText?: Record<string, number>
  headingsWithoutTypeStyle?: Record<string, number>
  workshopStepsWithoutFrame?: Record<string, number>
  pixelTextSizes?: Record<string, number>
  handEyebrows?: Record<string, number>
  workshopOuterGlassPanels?: Record<string, number>
  legacyButtonClasses?: Record<string, number>
  handRolledChips?: Record<string, number>
}

const grammarFiles = sourceFiles(GRAMMAR_DIR)
const outsideFiles = sourceFiles(path.join(SRC_ROOT, 'components')).filter(
  (f) => !f.startsWith(GRAMMAR_DIR)
)
const fmt = (fs: { file: string; line: number; text: string }[]) =>
  fs.map((f) => `${f.file}:${f.line}  ${f.text}`)

// The ratchet scans every component file with 14 finders: 15 s alone on a laptop, 72 s on a
// shared CI runner (4.232 PR check), so it gets more than the 30 s default.
const RATCHET_SCAN_TIMEOUT_MS = 180_000

describe('(a) no hard-coded colours or heading sizes', () => {
  it('the grammar has none: every colour is a token, every heading a type style', () => {
    const colours = grammarFiles.flatMap(colourFindings)
    const headings = grammarFiles.flatMap(headingSizeFindings)
    expect(fmt(colours)).toEqual([])
    expect(fmt(headings)).toEqual([])
  })

  it(
    'the rest of the components add none (a ratchet: a file may not exceed its baseline)',
    () => {
      const colours: Record<string, number> = {}
      const headings: Record<string, number> = {}
      const rawDetails: Record<string, number> = {}
      const animateClasses: Record<string, number> = {}
      const nonGlossaryTooltips: Record<string, number> = {}
      const contentDialogs: Record<string, number> = {}
      const textGradientHeadings: Record<string, number> = {}
      const nestedGlassPanels: Record<string, number> = {}
      const handMadeDisclosures: Record<string, number> = {}
      const boldHeadingText: Record<string, number> = {}
      const headingsWithoutTypeStyle: Record<string, number> = {}
      const workshopStepsWithoutFrame: Record<string, number> = {}
      const pixelTextSizes: Record<string, number> = {}
      const handEyebrows: Record<string, number> = {}
      const workshopOuterGlassPanels: Record<string, number> = {}
      const legacyButtonClasses: Record<string, number> = {}
      const handRolledChips: Record<string, number> = {}
      for (const f of outsideFiles) {
        const c = colourFindings(f)
        const h = headingSizeFindings(f)
        const d = rawDetailsFindings(f)
        const a = animateClassFindings(f)
        const t = nonGlossaryTooltipFindings(f)
        const dlg = contentDialogFindings(f)
        const g = textGradientHeadingFindings(f)
        const n = nestedGlassPanelFindings(f)
        const m = handMadeDisclosureFindings(f)
        const b = boldHeadingTextFindings(f)
        const w = headingWithoutTypeStyleFindings(f)
        const fr = workshopStepWithoutFrameFindings(f)
        const px = pixelTextSizeFindings(f)
        const eb = handEyebrowFindings(f)
        const wg = workshopOuterGlassPanelFindings(f)
        const lb = legacyButtonClassFindings(f)
        const hc = handRolledChipFindings(f)
        if (c.length) colours[c[0].file] = c.length
        if (h.length) headings[h[0].file] = h.length
        if (d.length) rawDetails[d[0].file] = d.length
        if (a.length) animateClasses[a[0].file] = a.length
        if (t.length) nonGlossaryTooltips[t[0].file] = t.length
        if (dlg.length) contentDialogs[dlg[0].file] = dlg.length
        if (g.length) textGradientHeadings[g[0].file] = g.length
        if (n.length) nestedGlassPanels[n[0].file] = n.length
        if (m.length) handMadeDisclosures[m[0].file] = m.length
        if (b.length) boldHeadingText[b[0].file] = b.length
        if (w.length) headingsWithoutTypeStyle[w[0].file] = w.length
        if (fr.length) workshopStepsWithoutFrame[fr[0].file] = fr.length
        if (px.length) pixelTextSizes[px[0].file] = px.length
        if (eb.length) handEyebrows[eb[0].file] = eb.length
        if (wg.length) workshopOuterGlassPanels[wg[0].file] = wg.length
        if (lb.length) legacyButtonClasses[lb[0].file] = lb.length
        if (hc.length) handRolledChips[hc[0].file] = hc.length
      }
      if (process.env.UPDATE_GRAMMAR_BASELINE) {
        fs.writeFileSync(
          BASELINE,
          JSON.stringify(
            {
              colours,
              headings,
              rawDetails,
              animateClasses,
              nonGlossaryTooltips,
              contentDialogs,
              textGradientHeadings,
              nestedGlassPanels,
              handMadeDisclosures,
              boldHeadingText,
              headingsWithoutTypeStyle,
              workshopStepsWithoutFrame,
              pixelTextSizes,
              handEyebrows,
              workshopOuterGlassPanels,
              legacyButtonClasses,
              handRolledChips,
            },
            null,
            2
          ) + '\n'
        )
      }
      const base = JSON.parse(fs.readFileSync(BASELINE, 'utf8')) as Baseline
      // The grammar's own files hold to the same rule with no baseline at all.
      expect(
        grammarFiles.flatMap(headingWithoutTypeStyleFindings).map((f) => `${f.file}:${f.line}`),
        'a heading in the grammar has no type-* class'
      ).toEqual([])
      const over = (now: Record<string, number>, was: Record<string, number>) =>
        Object.entries(now)
          .filter(([file, n]) => n > (was[file] ?? 0))
          .map(([file, n]) => `${file}: ${n} found, baseline ${was[file] ?? 0}`)
      expect(
        over(colours, base.colours),
        'hard-coded colours added: use a token (src/styles/index.css, grammarTokens.json)'
      ).toEqual([])
      expect(
        over(headings, base.headings),
        'heading size set by hand: use a type-* class from the grammar'
      ).toEqual([])
      if (base.rawDetails) {
        expect(
          over(rawDetails, base.rawDetails),
          'raw <details> added outside the grammar: use Expander or ClosedSection (R-Depth)'
        ).toEqual([])
      }
      if (base.animateClasses) {
        expect(
          over(animateClasses, base.animateClasses),
          'decorative animate-* class added outside allowlist (R-Restraint)'
        ).toEqual([])
      }
      if (base.nonGlossaryTooltips) {
        expect(
          over(nonGlossaryTooltips, base.nonGlossaryTooltips),
          'long explanatory title tooltip added outside glossary (Q10: use Expander instead)'
        ).toEqual([])
      }
      if (base.contentDialogs) {
        expect(
          over(contentDialogs, base.contentDialogs),
          'role="dialog" added outside the grammar (G3: dialogs confirm actions only)'
        ).toEqual([])
      }
      if (base.textGradientHeadings) {
        expect(
          over(textGradientHeadings, base.textGradientHeadings),
          'text-gradient on a heading added outside the grammar: the gradient is for the page title part'
        ).toEqual([])
      }
      if (base.nestedGlassPanels) {
        expect(
          over(nestedGlassPanels, base.nestedGlassPanels),
          'glass-panel inside glass-panel added: one card level only (R-Density)'
        ).toEqual([])
      }
      if (base.handMadeDisclosures) {
        expect(
          over(handMadeDisclosures, base.handMadeDisclosures),
          'hand-made disclosure (aria-expanded + chevron) added: use Expander or ClosedSection (R-Depth)'
        ).toEqual([])
      }
      if (base.boldHeadingText) {
        expect(
          over(boldHeadingText, base.boldHeadingText),
          'bold heading-size text on a span, div or p added: use a heading element with a type style'
        ).toEqual([])
      }
      if (base.headingsWithoutTypeStyle) {
        expect(
          over(headingsWithoutTypeStyle, base.headingsWithoutTypeStyle),
          'h2 to h6 without a type-* class: give the heading a grammar type style (h1 is excluded)'
        ).toEqual([])
      }
      expect(
        base.workshopStepsWithoutFrame,
        'the workshop-frame ratchet must stay in the baseline (use {} once every step is framed)'
      ).toBeDefined()
      if (base.workshopStepsWithoutFrame) {
        expect(
          over(workshopStepsWithoutFrame, base.workshopStepsWithoutFrame),
          'a Learn workshop step without its learning frame added: give the WorkshopPart a frame (R-Frame)'
        ).toEqual([])
      }
      expect(
        outsideFiles
          .flatMap(learnRawInModulesFindings)
          .map((f) => `${f.file}:${f.line}: ${f.text}`),
        'a Learn module used learnRaw or InPageToc: use ModuleShell learn={...} so LearnReader + ContentsRail render consistently'
      ).toEqual([])
      expect(
        outsideFiles.flatMap(nativeSelectFindings).map((f) => `${f.file}:${f.line}: ${f.text}`),
        'a native <select> was added: use FilterDropdown or SegmentedControl'
      ).toEqual([])
      for (const [key, now, why] of [
        [
          'pixelTextSizes',
          pixelTextSizes,
          'a fixed pixel text size added: use a type style (SVG drawing labels are exempt)',
        ],
        [
          'handEyebrows',
          handEyebrows,
          'a hand-made eyebrow (uppercase + tracking) added: use type-eyebrow or type-chip',
        ],
        [
          'workshopOuterGlassPanels',
          workshopOuterGlassPanels,
          'glass-panel added inside a Learn workshop step: ModuleShell already provides the outer workshop card (R-Density)',
        ],
        [
          'legacyButtonClasses',
          legacyButtonClasses,
          'legacy btn-primary/btn-secondary or <Button variant="gradient"> added in a Learn module: use <RoleButton> from @/components/grammar',
        ],
        [
          'handRolledChips',
          handRolledChips,
          'hand-rolled <span type-chip> added outside the grammar: use <Chip> or <TagChip> from @/components/grammar',
        ],
      ] as const) {
        expect(base[key], `the ${key} ratchet must stay in the baseline`).toBeDefined()
        expect(over(now, base[key] ?? {}), why).toEqual([])
      }
    },
    RATCHET_SCAN_TIMEOUT_MS
  )

  it('catches what it should', () => {
    const tmp = path.join(GRAMMAR_DIR, '__guard_probe__.tsx')
    fs.writeFileSync(
      tmp,
      `export const A = () => <div role="dialog" className="animate-bounce" title="This is a very long explanatory tooltip that should really be an inline expander instead"><details><h2 className="text-xl font-bold text-red-500 bg-[#ff0000]">x</h2><h4 className="text-sm">z</h4><CardTitle className="text-lg">y</CardTitle></details></div>\nexport const c = 'rgb(1,2,3)'\n`
    )
    try {
      expect(colourFindings(tmp).length).toBeGreaterThanOrEqual(2)
      expect(headingSizeFindings(tmp)).toHaveLength(3)
      expect(rawDetailsFindings(tmp)).toHaveLength(1)
      expect(animateClassFindings(tmp)).toHaveLength(1)
      expect(nonGlossaryTooltipFindings(tmp)).toHaveLength(1)
      expect(contentDialogFindings(tmp)).toHaveLength(1)
    } finally {
      fs.unlinkSync(tmp)
    }
  })

  it('finds a Learn workshop step without its learning frame (R-Frame)', () => {
    const tmp = path.join(GRAMMAR_DIR, '__guard_probe_frame__.tsx')
    fs.writeFileSync(
      tmp,
      `const PARTS: WorkshopPart[] = [\n  { id: 'no-frame', title: 'Step 1', description: 'd', icon: X },\n  { id: 'framed', title: 'Step 2', description: 'd', icon: X, frame: { shows: 's', limits: 'l', withYourTools: 'w' } },\n]\nconst other = [{ id: 'not-a-step' }]\n`
    )
    try {
      const found = workshopStepWithoutFrameFindings(tmp)
      expect(found).toHaveLength(1)
      expect(found[0].text).toContain("'no-frame'")
    } finally {
      fs.unlinkSync(tmp)
    }
  })

  it('finds the step shapes that used to escape: untyped, asserted, empty rows, a partial frames record', () => {
    const dir = path.join(GRAMMAR_DIR, '__guard_probe_frames__')
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(
      path.join(dir, 'manifest.ts'),
      `export default { workshopSteps: [\n    { id: 'a', label: 'A' },\n    { id: 'b', label: 'B' },\n  ],\n}\n`
    )
    const tmp = path.join(dir, 'index.tsx')
    fs.writeFileSync(
      tmp,
      `const UNTYPED = [{ id: 'u1', title: 't' }]\nconst ASSERTED = [{ id: 'as1', title: 't' }] as WorkshopPart[]\nconst EMPTY: WorkshopStep[] = [{ id: 'e1', frame: { shows: '', limits: 'l', withYourTools: 'w' } }]\nconst FR = { a: { shows: 's', limits: 'l', withYourTools: 'w' } }\nconst M = workshopPartsFromManifest(manifest, {}, X, FR)\nexport const C = () => <ModuleShell workshopParts={UNTYPED} />\n`
    )
    try {
      const ids = workshopStepWithoutFrameFindings(tmp).map((f) => f.text)
      expect(ids).toEqual(
        expect.arrayContaining([
          expect.stringContaining("'u1'"),
          expect.stringContaining("'as1'"),
          expect.stringContaining("'e1'"),
          expect.stringContaining("'b'"),
        ])
      )
      expect(ids.some((t) => t.includes("'a'"))).toBe(false)
    } finally {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  })

  it("reads title only on HTML elements: a component's title prop is a visible heading", () => {
    const tmp = path.join(GRAMMAR_DIR, '__guard_probe3__.tsx')
    const long = 'This is a very long explanatory text that goes well past sixty characters'
    fs.writeFileSync(
      tmp,
      `export const A = () => (<div><Callout title="${long}" /><Expander title="${long}" /><span title="${long}">x</span></div>)\n`
    )
    try {
      expect(nonGlossaryTooltipFindings(tmp)).toHaveLength(1)
    } finally {
      fs.unlinkSync(tmp)
    }
  })

  it('catches the 4.232 guards: gradient headings, nested panels, hand-made disclosures, bold heading text', () => {
    const tmp = path.join(GRAMMAR_DIR, '__guard_probe2__.tsx')
    fs.writeFileSync(
      tmp,
      `export const A = () => (
  <div className="glass-panel">
    <h1>page title is not read</h1>
    <h2 className="text-gradient">x</h2>
    <h3 className="type-block-title">typed heading is fine</h3>
    <h4 className="sr-only">hidden heading is fine</h4>
    <h5 style={{ fontSize: 12 }} className="mb-2">sized by style: counted elsewhere</h5>
    <h5 {...props} className="mb-2">spread: unreadable</h5>
    <h6 style={{ color: 'x' }} className="mb-2">colour-only style still needs a type style</h6>
    <div className="glass-panel p-2"><span className="text-lg font-bold">fake heading</span></div>
    <button aria-expanded={open}><ChevronDown /></button>
    <button aria-expanded={open}>no chevron here</button>
    <p className="glass-panel-flat">ok</p>
    <span className="text-sm font-bold">small bold is fine</span>
  </div>
)
`
    )
    try {
      expect(textGradientHeadingFindings(tmp)).toHaveLength(1)
      expect(nestedGlassPanelFindings(tmp)).toHaveLength(1)
      expect(handMadeDisclosureFindings(tmp)).toHaveLength(1)
      expect(boldHeadingTextFindings(tmp)).toHaveLength(1)
      expect(headingWithoutTypeStyleFindings(tmp)).toHaveLength(2)
    } finally {
      fs.unlinkSync(tmp)
    }
  })
})

describe('(b) one record viewer', () => {
  it("has exactly one in the grammar, and the Assistant's own is the only other", () => {
    const all = recordViewerExports(sourceFiles(path.join(SRC_ROOT, 'components')))
    // components/Assistant/RecordViewer.tsx is the 4.228.0 card's viewer; WP3 retires it.
    // KnowledgeRecordViewer, MigrateRecordViewer and LibraryRecordViewer are fillers, not viewers:
    // each one draws the one RecordViewer (the Library's through KnowledgeRecordViewer; checked
    // below) and brings no layout of its own.
    expect(all).toEqual([
      'components/Assistant/RecordViewer.tsx:RecordViewer',
      'components/Library/LibraryRecordViewer.tsx:LibraryRecordViewer',
      'components/Migrate/Workbench/MigrateRecordViewer.tsx:MigrateRecordViewer',
      'components/Quantum/QuantumRecordViewer.tsx:QuantumRecordViewer',
      'components/grammar/KnowledgeRecordViewer.tsx:KnowledgeRecordViewer',
      'components/grammar/RecordViewer.tsx:RecordViewer',
    ])
    const fillers = all.filter(
      (e) => !e.endsWith('/RecordViewer.tsx:RecordViewer') && e.endsWith('RecordViewer')
    )
    expect(fillers).toHaveLength(3)
    for (const entry of fillers) {
      const text = fs.readFileSync(path.join(SRC_ROOT, entry.split(':')[0]), 'utf8')
      expect(text, entry).toMatch(/<(Knowledge)?RecordViewer\b/)
    }
  })
})

describe('(c) no duplicated code in the grammar', () => {
  it('has no run of 7 meaningful lines in two places', () => {
    expect(duplicateWindows(grammarFiles)).toEqual([])
  })
  it('would catch a copied component', () => {
    const tmpA = path.join(GRAMMAR_DIR, '__dup_a__.tsx')
    const tmpB = path.join(GRAMMAR_DIR, '__dup_b__.tsx')
    const body = Array.from(
      { length: 9 },
      (_, i) => `const value${i} = compute('a long enough argument string number ${i}')`
    ).join('\n')
    fs.writeFileSync(tmpA, body)
    fs.writeFileSync(tmpB, body)
    try {
      expect(duplicateWindows([tmpA, tmpB]).length).toBeGreaterThan(0)
    } finally {
      fs.unlinkSync(tmpA)
      fs.unlinkSync(tmpB)
    }
  })
})
