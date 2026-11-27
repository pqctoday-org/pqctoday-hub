// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * One page-title style (owner decision 26 Nov 2026): 20px bold on phones, 36px bold from 768px up,
 * Fredoka, on every page except the Home and Sponsor heroes. The size lives in one CSS class and the
 * pages that set their own H1 only name that class.
 */

const ROOT = path.resolve(__dirname, '../..')
const read = (file: string) => readFileSync(path.join(ROOT, file), 'utf8')

describe('page-title style', () => {
  const css = read('src/styles/index.css')

  it('is 20px / 700 Fredoka on phones and 36px from 768px up', () => {
    const base = css.match(/\.page-title\s*\{([^}]*)\}/)?.[1] ?? ''
    expect(base).toMatch(/font-family:\s*var\(--font-display\)/)
    expect(base).toMatch(/font-size:\s*20px/)
    expect(base).toMatch(/font-weight:\s*700/)
    const wide =
      css.match(/@media \(min-width: 768px\)\s*\{\s*\.page-title\s*\{([^}]*)\}/)?.[1] ?? ''
    expect(wide).toMatch(/font-size:\s*36px/)
  })

  // The shared header and every page that sets its own H1 (Hero pages Home and Sponsor are not here).
  const PAGES: Array<[string, RegExp]> = [
    ['src/components/common/PageHeader.tsx', /<h1 className="page-title /],
    ['src/components/Terms/TermsView.tsx', /titleClassName="page-title"/],
    // Pages that compose the grammar's page header name the class in its titleClassName.
    ['src/components/Changelog/ChangelogView.tsx', /titleClassName="page-title"/],
    ['src/components/FAQ/FAQPage.tsx', /'page-title'/],
    ['src/components/Revisions/RevisionsView.tsx', /titleClassName="page-title"/],
    ['src/components/Explore/ExploreView.tsx', /titleClassName="page-title"/],
    ['src/components/About/AboutView.tsx', /titleClassName="page-title"/],
    ['src/components/Mobile/screens/MobilePlaygroundView.tsx', /titleClassName="page-title"/],
    // The Business tools grid is also the phone list.
    ['src/components/BusinessCenter/BusinessToolsGrid.tsx', /titleClassName="page-title"/],
    ['src/components/Editorial/EditorialIndependenceView.tsx', /titleClassName="page-title"/],
    ['src/components/Playground/PlaygroundWorkshop.tsx', /titleClassName="page-title"/],
    // Every Playground page: the tool frame's header names the tool in the shared style.
    ['src/components/Playground/toolFrame/PlaygroundToolFrame.tsx', /titleClassName="page-title"/],
    ['src/components/Simulation/SimulationView.tsx', /<h1 className="page-title /],
    ['src/components/PKILearning/common/ModuleShell.tsx', /<h1 className="page-title">/],
    // The quiz setup names the class on the grammar's page header (part A), which draws the H1.
    ['src/components/PKILearning/modules/Quiz/QuizIntro.tsx', /titleClassName="page-title"/],
    ['src/components/NotFound/NotFoundView.tsx', /<h1 className="page-title /],
    // The phone screens, the persona boards and the role chooser (owner decision, 26 Nov 2026).
    ['src/components/Mobile/screens/MobileModuleShell.tsx', /<h1 className="page-title"/],
    ['src/components/Algorithms/AlgorithmsView.tsx', /titleClassName="page-title"/],
    ['src/components/PersonaJourney/CuriousMobileBoard.tsx', /<h1 className="page-title /],
    ['src/components/RoleHome/RoleHomeView.tsx', /className="page-title"/],
  ]

  it.each(PAGES)('%s uses the shared class and sets no title size of its own', (file, heading) => {
    const source = read(file)
    expect(source).toMatch(heading)
    // No H1 in the file carries its own size or weight.
    for (const h1 of source.match(/<h1\s[^>]*className="[^"]*"/g) ?? []) {
      if (/sr-only/.test(h1)) continue
      expect(h1, `${file}: ${h1}`).not.toMatch(/\btext-(\[\d+px\]|xs|sm|base|lg|xl|[2-9]xl)\b/)
      expect(h1, `${file}: ${h1}`).not.toMatch(/\bfont-(bold|extrabold|semibold|medium)\b/)
    }
  })

  // The hero exceptions: the Home and Sponsor heroes keep their own Hero style (owner rule, 26 Nov 2026).
  // The phone Home board is the Home hero, so both of its titles stay in the hero style. The persona
  // board is the Home page's role board (LandingView draws it, and the phone Home board reuses it), so its
  // headline is the Home hero too (the 4.229 Home board change moved it onto the grammar Hero style).
  it.each([
    'src/components/Sponsor/SponsorView.tsx',
    'src/components/Mobile/screens/MobileHomeBoard.tsx',
    'src/components/PersonaJourney/PersonaBoardView.tsx',
  ])('%s is a hero exception and does not use the page-title class', (file) => {
    expect(read(file)).not.toMatch(/<h1[^>]*page-title/)
  })

  it('the Home "show me everything" hero uses the grammar Hero style, with no size of its own', () => {
    expect(read('src/components/Landing/LandingView.tsx')).toMatch(
      /<motion\.h1[^>]*[\s\S]*?type-hero/
    )
  })

  it('the Home role board headline uses the grammar Hero style, with no size of its own', () => {
    const source = read('src/components/PersonaJourney/PersonaBoardView.tsx')
    expect(source).toMatch(/<h1 className="type-hero /)
    for (const h1 of source.match(/<h1\s[^>]*className="[^"]*"/g) ?? []) {
      expect(h1, h1).not.toMatch(/\btext-(\[\d+px\]|xs|sm|base|lg|xl|[2-9]xl)\b/)
      expect(h1, h1).not.toMatch(/\bfont-(bold|extrabold|semibold|medium)\b/)
    }
  })

  it('the Sponsor hero uses the grammar Hero style, with no size of its own', () => {
    expect(read('src/components/Sponsor/SponsorView.tsx')).toMatch(/<h1 className="type-hero/)
  })
})
