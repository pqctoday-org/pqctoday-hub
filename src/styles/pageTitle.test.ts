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

  it('is 20px / 700 solid ink on phones and 26px from 768px up via grammar rem tokens', () => {
    const tokensCss = read('src/styles/grammar-tokens.css')
    const rootPct = Number(
      tokensCss.match(/html\s*\{\s*font-size:\s*([\d.]+)%;/)?.[1] ?? '0'
    )
    const rootPx = (16 * rootPct) / 100
    expect(rootPx).toBeCloseTo(14, 2)

    const base = css.match(/\.page-title\s*\{([^}]*)\}/)?.[1] ?? ''
    expect(base).toMatch(/font-family:\s*var\(--font-display\)/)
    expect(base).toMatch(/font-size:\s*var\(--text-page-title-phone\)/)
    expect(base).toMatch(/font-weight:\s*700/)
    expect(base).toMatch(/color:\s*hsl\(var\(--foreground\)\)/)
    const wide =
      css.match(/@media \(min-width: 768px\)\s*\{\s*\.page-title\s*\{([^}]*)\}/)?.[1] ?? ''
    expect(wide).toMatch(/font-size:\s*var\(--text-page-title-md\)/)

    const phoneRem = Number(
      tokensCss.match(/--text-page-title-phone:\s*([\d.]+)rem;/)?.[1] ?? '0'
    )
    const mdRem = Number(tokensCss.match(/--text-page-title-md:\s*([\d.]+)rem;/)?.[1] ?? '0')
    expect(phoneRem * rootPx).toBeCloseTo(20, 1)
    expect(mdRem * rootPx).toBeCloseTo(26, 1)
  })

  // The shared header and every page that sets its own H1 (Hero pages Home and Sponsor are not here).
  const PAGES: Array<[string, RegExp]> = [
    ['src/components/common/PageHeader.tsx', /<h1 className="page-title /],
    ['src/components/Terms/TermsView.tsx', /titleClassName="page-title"/],
    // Pages that compose the grammar's page header name the class in its titleClassName.
    ['src/components/Changelog/ChangelogView.tsx', /titleClassName="page-title"/],
    ['src/components/FAQ/FAQPage.tsx', /'page-title'/],
    ['src/components/Revisions/RevisionsView.tsx', /titleClassName="page-title"/],
    ['src/components/Explore/ExploreRouteLoading.tsx', /titleClassName="page-title"/],
    ['src/components/About/AboutView.tsx', /titleClassName="page-title"/],
    ['src/components/Mobile/screens/MobilePlaygroundView.tsx', /titleClassName="page-title"/],
    // The Business tools grid is also the phone list.
    ['src/components/BusinessCenter/BusinessToolsGrid.tsx', /titleClassName="page-title"/],
    ['src/components/Editorial/EditorialIndependenceView.tsx', /titleClassName="page-title"/],
    ['src/components/Playground/PlaygroundWorkshop.tsx', /titleClassName="page-title"/],
    // Every Playground page: the tool frame's header names the tool in the shared style.
    ['src/components/Playground/toolFrame/PlaygroundToolFrame.tsx', /titleClassName="page-title"/],
    ['src/components/Simulation/SimStartScreen.tsx', /titleClassName="page-title"/],
    ['src/components/Simulation/SimulationView.tsx', /<h1 className="page-title">/],
    ['src/components/PKILearning/common/LessonHeader.tsx', /titleClassName="page-title"/],
    // The quiz setup names the class on the grammar's page header (part A), which draws the H1.
    ['src/components/PKILearning/modules/Quiz/QuizIntro.tsx', /titleClassName="page-title"/],
    ['src/components/NotFound/NotFoundView.tsx', /titleClassName="page-title"/],
    // The phone screens, the persona boards and the role chooser (owner decision, 26 Nov 2026).
    ['src/components/Mobile/screens/MobileModuleShell.tsx', /<h1 className="page-title"/],
    ['src/components/Algorithms/AlgorithmsView.tsx', /titleClassName="page-title"/],
    ['src/components/PersonaJourney/CuriousMobileBoard.tsx', /<h1 className="page-title /],
    ['src/components/RoleHome/RoleHomeView.tsx', /type-editorial-hero/],
    // The mockups draw the Home role board and the Sponsor page with the same title as every page (4.229 mockup-match round).
    ['src/components/Sponsor/SponsorView.tsx', /titleClassName="page-title"/],
    ['src/components/PersonaJourney/PersonaBoardView.tsx', /titleClassName="page-title"/],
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

  it('uses the same title component for the rendered Explore page and all lessons', () => {
    expect(read('src/components/Explore/ExploreView.tsx')).toContain('<ExploreHeader')
    const lessons = read('src/components/PKILearning/common/ModuleShell.tsx')
    expect(lessons).toContain('const headerParts = useLessonHeader(')
    expect(lessons).toContain('header={headerParts.header}')
  })

  // The open Home hero is distinct from the signed-in role board above. Both screen sizes use
  // the owner's hero typography while retaining their own published headlines.
  it('uses the hero style on the open phone Home board', () => {
    expect(read('src/components/Mobile/screens/MobileHomeBoard.tsx')).toMatch(
      /titleClassName="type-hero"/
    )
  })

  it('the Home "show me everything" hero uses the grammar Hero style, with no size of its own', () => {
    expect(read('src/components/Landing/LandingView.tsx')).toMatch(
      /title="The quantum era is here\."\s+titleClassName="type-hero"/
    )
  })
})
