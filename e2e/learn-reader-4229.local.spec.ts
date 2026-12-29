// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Learn reader (release 4.229.0, UX grammar handoff v2.1 section 6.1; owner decisions D2 and D4).
 *
 * - Exit gate: no heading sits outside a section on the 40 essential lessons, nor on the other lessons.
 * - D2: no section is taller than 1,800 px at 1440 x 900, or it shows its subsections as steps and every
 *   step fits. Every lesson is checked; the lessons that are not among the 39 and still hold a tall
 *   section are listed in `TALL_OUTSIDE_THE_39` so the list can only shrink.
 * - The module map is the contents rail (page mockup): it lists the sections, marks the one in view
 *   from the scroll position, and an entry jumps to its section. It sits beside the lesson from
 *   1,024 px (sticky) and above it on a phone.
 * - Links land: `?section=<id>` and `/go/<section tag>` bring the section into view, below the top of
 *   the page's scroll area and below the map where the map sits above the lesson.
 * - One notice line replaces the product-coverage box in 24 lessons; it sits in the closed "About
 *   this lesson" section (decision 86).
 * - Sections open by default; the takeaway and check slots and the "One section at a time" view are hidden.
 * - axe is clean in both themes, on a desktop and a phone.
 *
 * Local tier: it reads the lesson list and the knowledge file from the repository, so no list is kept in step.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { type Page } from '@playwright/test'
import { checkA11y, injectAxe } from 'axe-playwright'
import { test, expect } from './fixtures/blockAnalytics'
import { PHONE, seedHub } from './fixtures/assistantDrawer'

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..')
const DESKTOP = { width: 1440, height: 900 } as const
const BUDGET_PX = 1800

interface CoreRecord {
  id: string
  type: string
  link: string
}
const core = JSON.parse(readFileSync(join(ROOT, 'public/data/knowledge-core.json'), 'utf8')) as {
  records: CoreRecord[]
  links: string[][]
}
const lessonRecords = core.records.filter((r) => r.id.startsWith('LM-') && r.type === 'module')
const slugOf = (r: CoreRecord) => r.link.replace('/learn/', '')
const ESSENTIAL_IDS = new Set(core.links.filter((l) => l[1] === 'essential_for').map((l) => l[0]))
const ESSENTIAL = lessonRecords.filter((r) => ESSENTIAL_IDS.has(r.id)).map(slugOf)

const MODULES_DIR = join(ROOT, 'src/components/PKILearning/modules')
const LESSON_IDS = readdirSync(MODULES_DIR)
  .map((dir) => {
    try {
      return /^ {2}id: '([^']+)'/m.exec(
        readFileSync(join(MODULES_DIR, dir, 'manifest.ts'), 'utf8')
      )?.[1]
    } catch {
      return undefined
    }
  })
  .filter((id): id is string => Boolean(id) && id !== 'quiz' && id !== 'assess')

/**
 * Lessons outside the 39 that still hold a section over the budget. Empty since the seven found on
 * 26 Nov 2026 (email-signing, stateful-signatures, pqc-hw-acceleration, homomorphic-encryption,
 * custody-threats-controls, custody-governance, ai-crypto-attacks) were wrapped as the 38 were; a
 * lesson added here needs the same wrapping, and the list can only shrink.
 */
const TALL_OUTSIDE_THE_39: Record<string, string[]> = {}

async function openLesson(page: Page, slug: string, query = '') {
  // A lesson opens on its Visual tab; the reader is the Learn tab.
  await page.goto(`/learn/${slug}${query || '?tab=learn'}`)
  await expect(page.locator('[data-learn-reader]').first()).toBeAttached({ timeout: 60_000 })
  await page.waitForTimeout(1200)
}

async function readerReport(page: Page) {
  return page.evaluate(() => {
    const root = document.querySelector('[data-learn-reader]') as HTMLElement
    const SEL = '[data-section-id], section[id]'
    const outside = [...root.querySelectorAll('h1, h2, h3, h4')]
      .filter((h) => !h.closest(SEL))
      .map((h) => `${h.tagName}: ${(h.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 60)}`)
    const sections = [...root.querySelectorAll<HTMLElement>(SEL)]
      .filter((s) => !s.parentElement?.closest(SEL))
      .map((s) => ({
        id: s.dataset.sectionId ?? s.id,
        first: (s.querySelector('h1, h2, h3, h4')?.textContent ?? '').trim().replace(/\s+/g, ' '),
        height: Math.round(s.getBoundingClientRect().height),
        kind: s.dataset.readerKind ?? '',
        stepped: s.querySelector('[data-testid="subsection-steps"]') !== null,
      }))
    return { outside, sections }
  })
}

/** The contents rail inside the module map: one entry per counted section. */
const railOf = (page: Page) =>
  page.getByTestId('module-map').getByRole('navigation', { name: 'Contents' })

/** The rail entry marked as the section the reader is in. */
const currentEntryOf = (page: Page) => railOf(page).locator('button[aria-current="location"]')

/** The height of a stepped section at each of its steps. */
async function stepHeights(page: Page, id: string): Promise<number[]> {
  const sel = `[data-section-id="${id}"]`
  const count = await page.locator(`${sel} [data-testid="subsection-steps"] ol > li`).count()
  const heights: number[] = []
  for (let i = 0; i < count; i++) {
    await page
      .locator(`${sel} [data-testid="subsection-steps"] ol > li button`)
      .nth(i)
      .evaluate((b) => (b as HTMLButtonElement).click())
    await page.waitForTimeout(120)
    heights.push(
      await page.locator(sel).evaluate((s) => Math.round(s.getBoundingClientRect().height))
    )
  }
  return heights
}

test.use({ viewport: DESKTOP, serviceWorkers: 'block' })
test.describe.configure({ mode: 'parallel' })

test.describe('the 40 essential lessons: no heading outside a section', () => {
  test('the list of essential lessons is read from the knowledge file', () => {
    // caa371e11 (6 Dec) made ai-crypto-attacks essential: 38 became 39. The VPN and SSH lessons were
    // one lesson until 20 Dec: 39 became 40.
    expect(ESSENTIAL.length).toBe(40)
  })
  for (const slug of ESSENTIAL) {
    test(`${slug}`, async ({ page }) => {
      test.setTimeout(90_000)
      await seedHub(page, { persona: 'developer' })
      await openLesson(page, slug)
      const { outside, sections } = await readerReport(page)
      expect(outside, 'headings outside a section').toEqual([])
      expect(sections.length).toBeGreaterThan(0)
    })

    // A section is named by its first heading (the id stays). pqc-101 draws one section at a time, so
    // only the one in view can be compared.
    test(`${slug}: every section name is its first heading`, async ({ page }) => {
      test.setTimeout(90_000)
      await seedHub(page, { persona: 'developer' })
      await openLesson(page, slug)
      const { sections } = await readerReport(page)
      const counted = sections.filter((s) => s.kind === '')
      const map = page.getByTestId('module-map')
      if ((await map.count()) === 0) return
      const names = await railOf(page)
        .getByRole('listitem')
        .evaluateAll((items) => items.map((i) => (i.textContent ?? '').replace(/\s+/g, ' ').trim()))
      expect(names.length).toBe(counted.length)
      counted.forEach((s, i) => {
        // a section with no heading of its own keeps the name it had
        if (s.first) expect(names[i], `section ${s.id}`).toContain(s.first)
      })
    })
  }
})

test.describe('the lessons outside the 39: no heading outside a section', () => {
  for (const slug of LESSON_IDS.filter((id) => !ESSENTIAL.includes(id))) {
    test(`${slug}`, async ({ page }) => {
      test.setTimeout(90_000)
      await seedHub(page, { persona: 'developer' })
      await openLesson(page, slug)
      const { outside } = await readerReport(page)
      expect(outside, 'headings outside a section').toEqual([])
    })
  }
})

test.describe('section budget (D2): 1,800 px at 1440 x 900, or steps that each fit', () => {
  for (const slug of LESSON_IDS) {
    test(`${slug}`, async ({ page }) => {
      test.setTimeout(120_000)
      await seedHub(page, { persona: 'developer' })
      await openLesson(page, slug)
      const { sections } = await readerReport(page)
      const over: string[] = []
      for (const s of sections) {
        if (s.height <= BUDGET_PX) continue
        if (s.stepped) {
          const heights = await stepHeights(page, s.id)
          const worst = Math.max(...heights)
          if (worst > BUDGET_PX) over.push(`${s.id} (a step is ${worst} px)`)
        } else {
          over.push(`${s.id} (${s.height} px, no steps)`)
        }
      }
      // eslint-disable-next-line security/detect-object-injection -- slug is a lesson id
      const allowed = TALL_OUTSIDE_THE_39[slug] ?? []
      if (ESSENTIAL.includes(slug)) expect(over, 'sections over the budget').toEqual([])
      else
        expect(
          over.filter((o) => !allowed.some((a) => o.startsWith(`${a} `))),
          'sections over the budget that are not on the list'
        ).toEqual([])
    })
  }
})

/** The approved takeaways, by lesson record id and section id, read from the data module. */
const TAKEAWAY_KEYS = [
  ...readFileSync(join(ROOT, 'src/data/learnTakeaways.ts'), 'utf8').matchAll(
    /^\s*'(LM-\d+)\/s:([^']+)':/gm
  ),
].map((m) => ({ lm: m[1], section: m[2] }))

test.describe('approved takeaways: each shows once, at the end of its own section', () => {
  const lessonByLm = new Map(lessonRecords.map((r) => [r.id, slugOf(r)]))
  const lms = [...new Set(TAKEAWAY_KEYS.map((k) => k.lm))]
  test('every takeaway names a lesson of the knowledge file', () => {
    // 180 since PQC 101 ended at "Where to Start" and its next-steps section was removed
    expect(TAKEAWAY_KEYS.length).toBe(180)
    for (const lm of lms) expect(lessonByLm.has(lm), lm).toBe(true)
  })
  for (const lm of lms) {
    const slug = lessonByLm.get(lm) as string
    const sections = TAKEAWAY_KEYS.filter((k) => k.lm === lm).map((k) => k.section)
    test(`${slug}: ${sections.length} takeaways`, async ({ page }) => {
      test.setTimeout(90_000)
      await seedHub(page, { persona: 'developer' })
      const slotOf = (section: string) =>
        page.locator(
          `[data-section-id="${section}"] [data-slot="takeaway"], section[id="${section}"] [data-slot="takeaway"]`
        )
      await openLesson(page, slug)
      for (const section of sections) {
        await expect(slotOf(section), `takeaway of ${section}`).toHaveCount(1)
        await expect(slotOf(section).locator('[data-fixed-line="provenance"]')).toHaveText(
          '✓ Reviewed by PQC Today'
        )
      }
      await expect(page.locator('[data-slot="takeaway"]')).toHaveCount(sections.length)
    })
  }
})

test.describe('the sticky module map', () => {
  test('the contents rail marks the section in view, follows the scroll, and an entry jumps', async ({
    page,
  }) => {
    test.setTimeout(90_000)
    await seedHub(page, { persona: 'developer' })
    await openLesson(page, 'hybrid-crypto')
    const map = page.getByTestId('module-map')
    await expect(map).toBeVisible()
    // one entry per section, numbered, and exactly one marked as the current one
    await expect(railOf(page).getByRole('listitem')).toHaveCount(11)
    const current = currentEntryOf(page)
    await expect(current).toHaveCount(1)
    await expect(current).toHaveText(/^1\. /)

    // Scroll to the fifth section: the rail follows and stays at the top of the scroll area.
    await page.evaluate(() =>
      [...document.querySelectorAll('[data-learn-reader] [data-section-id]')]
        .filter((s) => !s.parentElement?.closest('[data-section-id]'))[4]
        ?.scrollIntoView({ block: 'start' })
    )
    await expect(current).toHaveText(/^5\. /, { timeout: 10_000 })
    const top = await map.evaluate((m) => Math.round(m.getBoundingClientRect().top))
    const scrollTop = await map.evaluate((m) => {
      let e: HTMLElement | null = m.parentElement
      while (e && getComputedStyle(e).overflowY !== 'auto') e = e.parentElement
      return Math.round(e?.getBoundingClientRect().top ?? 0)
    })
    expect(top - scrollTop).toBeLessThan(40)

    // An entry jumps to its section, which then is the current one.
    const entries = railOf(page).getByRole('listitem').getByRole('button')
    await entries.nth(5).click()
    await expect(current).toHaveText(/^6\. /, { timeout: 10_000 })
    await entries.nth(3).click()
    await expect(current).toHaveText(/^4\. /, { timeout: 10_000 })
    const fourth = await page.evaluate(
      () =>
        [...document.querySelectorAll<HTMLElement>('[data-learn-reader] [data-section-id]')].filter(
          (s) => !s.parentElement?.closest('[data-section-id]')
        )[3]?.dataset.sectionId
    )
    await expect
      .poll(() =>
        page.evaluate(
          (id) =>
            Math.round(
              document.querySelector(`[data-section-id="${id}"]`)?.getBoundingClientRect().top ?? -1
            ),
          fourth
        )
      )
      .toBeLessThan(400)
  })

  test('the first entry is current on arrival, and the last entry brings the last section in', async ({
    page,
  }) => {
    test.setTimeout(90_000)
    await seedHub(page, { persona: 'developer' })
    await openLesson(page, 'tls-basics')
    const map = page.getByTestId('module-map')
    await expect(map).toBeVisible()
    await expect(currentEntryOf(page)).toHaveText(/^1\. /)
    const entries = railOf(page).getByRole('listitem')
    const count = await entries.count()
    expect(count).toBeGreaterThan(1)
    await entries.last().getByRole('button').click()
    await expect(currentEntryOf(page)).toHaveText(new RegExp(`^${count}\\. `), {
      timeout: 10_000,
    })
  })

  test('on a phone it is a section picker above the lesson, and the page does not scroll sideways', async ({
    page,
  }) => {
    test.setTimeout(90_000)
    await page.setViewportSize(PHONE)
    await seedHub(page, { persona: 'developer' })
    await openLesson(page, 'hybrid-crypto')
    const map = page.getByTestId('module-map')
    await expect(map).toBeVisible()
    // on a phone the contents are a section picker: one entry per section, named after the current one
    const picker = map.getByRole('button', { name: /^Section/ })
    await expect(picker).toContainText('01 · ')
    const box = await map.boundingBox()
    expect(box?.height ?? 999).toBeLessThanOrEqual(PHONE.height * 0.6 + 2)
    const firstSectionTop = await page.evaluate(() =>
      Math.round(
        document.querySelector('[data-learn-reader] [data-section-id]')?.getBoundingClientRect()
          .top ?? -1
      )
    )
    expect(Math.round((box?.y ?? 0) + (box?.height ?? 0))).toBeLessThanOrEqual(firstSectionTop)
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    )
    expect(overflow).toBeLessThanOrEqual(0)
    await picker.click()
    await expect(page.getByRole('option', { name: /^\d\d · / })).toHaveCount(11)
    await page.getByRole('option', { name: /^03 · / }).click()
    await expect(picker).toContainText('03 · ')
    // the choice takes the learner there: the section's top is in view, and stays named in the picker
    await expect
      .poll(() =>
        page
          .locator('[data-learn-reader] [data-section-id="who-recommends"]')
          .evaluate((s) => Math.round(s.getBoundingClientRect().top))
      )
      .toBeLessThan(PHONE.height / 2)
    await expect(picker).toContainText('03 · ')
  })

  test('the prerequisites and the end-of-module card keep their ids and are not counted as sections', async ({
    page,
  }) => {
    test.setTimeout(90_000)
    await seedHub(page, { persona: 'developer' })
    await openLesson(page, 'tls-basics')
    await expect(
      page.locator('[data-section-id="before-you-start"][data-reader-kind="prerequisites"]')
    ).toHaveCount(1)
    const { sections } = await readerReport(page)
    const counted = sections.filter((s) => s.kind === '').length
    await expect(railOf(page).getByRole('listitem')).toHaveCount(counted)

    await openLesson(page, 'hsm-pqc')
    await expect(
      page.locator('[data-section-id="end-of-module"][data-reader-kind="end"]')
    ).toHaveCount(1)
    await openLesson(page, 'data-asset-sensitivity')
    await expect(
      page.locator('[data-section-id="workshop-overview"][data-reader-kind="end"]')
    ).toHaveCount(1)
  })
})

test.describe('links land on the section, below the map', () => {
  /**
   * True when the section's top is in view: below the top of the page's own scroll area (so not
   * under the app header) and, where the map sits above the lesson rather than beside it, below the
   * map.
   */
  async function lands(page: Page, id: string) {
    const sel = `[data-section-id="${id}"], section[id="${id}"]`
    await expect
      .poll(
        async () =>
          page.evaluate((s) => {
            const el = document.querySelector(s) as HTMLElement | null
            if (!el) return 'missing'
            const r = el.getBoundingClientRect()
            let area: HTMLElement | null = el.parentElement
            while (area && getComputedStyle(area).overflowY !== 'auto') area = area.parentElement
            const areaTop = area ? area.getBoundingClientRect().top : 0
            const map = document
              .querySelector('[data-testid="module-map"]')
              ?.getBoundingClientRect()
            const mapAbove = !!map && map.right > r.left && map.left < r.right
            const floor = Math.max(areaTop - 4, mapAbove && map ? map.bottom - 4 : 0)
            return r.top >= floor && r.top < window.innerHeight - 40
              ? 'ok'
              : `top ${Math.round(r.top)}`
          }, sel),
        { timeout: 15_000, message: `section ${id} lands` }
      )
      .toBe('ok')
  }

  for (const slug of ESSENTIAL.filter((s) => s !== 'pqc-101')) {
    const rec = lessonRecords.find((r) => slugOf(r) === slug)
    // a lesson's Visual tab is a record too (`LM-002/v:visual`), with no section to land on
    const mine = core.records.filter(
      (r) => r.type === 'section' && r.id.startsWith(`${rec?.id}/s:`)
    )
    test(`${slug}: the first, a middle and the last section land from /go/ and from ?section=`, async ({
      page,
    }) => {
      test.setTimeout(150_000)
      await seedHub(page, { persona: 'developer' })
      const picks = [mine[0], mine[Math.floor(mine.length / 2)], mine[mine.length - 1]].filter(
        (r, i, a) => r && a.indexOf(r) === i
      )
      for (const sec of picks) {
        const id = /[?&]section=([^&]+)/.exec(sec.link)?.[1] ?? ''
        await page.goto(`/go/${sec.id}`)
        await expect(page.locator('[data-learn-reader]').first()).toBeAttached({ timeout: 60_000 })
        await lands(page, id)
        await openLesson(page, slug, `?section=${id}`)
        await lands(page, id)
      }
    })
  }

  const changed = JSON.parse(
    readFileSync(
      join(ROOT, 'src/components/PKILearning/manifest/__golden__/readerSections4229.json'),
      'utf8'
    )
  ) as Record<string, { id: string; optional?: boolean }[]>
  // One test per lesson, so a slow machine cannot run all of them into one shared time limit.
  for (const [slug, sections] of Object.entries(changed)) {
    test(`${slug}: every section the 4.229 lessons declare lands from its ?section= link`, async ({
      page,
    }) => {
      test.setTimeout(180_000)
      await seedHub(page, { persona: 'developer' })
      if (slug === 'vpn-ssh-pqc') {
        // Two lessons since 20 Dec: each old link opens the lesson that now holds its section.
        for (const s of sections) {
          await openLesson(page, slug, `?section=${s.id}`)
          await lands(page, s.id)
        }
        return
      }
      await openLesson(page, slug)
      for (const s of sections) {
        await page.evaluate((id) => {
          history.pushState({}, '', `${location.pathname}?section=${id}`)
          dispatchEvent(new PopStateEvent('popstate'))
        }, s.id)
        await lands(page, s.id)
      }
    })
  }
})

test.describe('one notice line replaces the product-coverage box', () => {
  const noticeSource = readFileSync(
    join(ROOT, 'src/components/PKILearning/common/moduleNotice.ts'),
    'utf8'
  )
  const NOTICE_LESSONS = [...noticeSource.matchAll(/^ {2}'?([a-z0-9-]+)'?: \{ layer:/gm)].map(
    (m) => m[1]
  )

  test('25 lessons are listed', () => {
    // The VPN and SSH lessons were one lesson until 20 Dec: 24 became 25.
    expect(NOTICE_LESSONS.length).toBe(25)
  })
  /** Decision 86: the lesson's notice line sits in the closed "About this lesson" section; open it. */
  async function openAbout(page: Page) {
    const about = page.locator('[data-closed-section="about-this-lesson"]')
    await expect(about).toHaveCount(1)
    const row = about.locator('button[aria-expanded]').first()
    if ((await row.getAttribute('aria-expanded')) !== 'true') await row.click()
    await expect(row).toHaveAttribute('aria-expanded', 'true')
    return about
  }
  /** The product notice line, told apart from the journey's notice lines (outside your path, resume). */
  const productNotice = (page: Page) =>
    page.locator('[data-fixed-line="notice"]', { hasText: 'About this content' })

  for (const slug of NOTICE_LESSONS) {
    test(`${slug}: exactly one notice line in About this lesson, and no old box`, async ({
      page,
    }) => {
      test.setTimeout(90_000)
      await seedHub(page, { persona: 'developer' })
      await openLesson(page, slug)
      const about = await openAbout(page)
      const notice = productNotice(page)
      await expect(notice).toHaveCount(1)
      await expect(notice).toContainText(
        'About this content: educational — not an exhaustive list of products.'
      )
      await expect(about.locator('[data-fixed-line="notice"]')).toHaveCount(1)
      await expect(page.getByText('representative selection')).toHaveCount(0)
    })
  }

  test('More › opens the Migrate catalog', async ({ page }) => {
    await seedHub(page, { persona: 'developer' })
    await openLesson(page, 'hsm-pqc')
    await openAbout(page)
    await productNotice(page).getByRole('button', { name: 'More ›' }).click()
    await expect(page).toHaveURL(/\/migrate\?domain=hsm/)
  })

  test('a lesson that lists no products has no notice line', async ({ page }) => {
    await seedHub(page, { persona: 'developer' })
    await openLesson(page, 'quantum-threats')
    const about = await openAbout(page)
    await expect(about.locator('[data-fixed-line="notice"]')).toHaveCount(0)
    await expect(productNotice(page)).toHaveCount(0)
  })
})

test.describe('open by default, and the slots that wait for text', () => {
  for (const slug of [
    'hsm-pqc',
    'data-asset-sensitivity',
    'kms-pqc',
    'crypto-dev-apis',
    'os-pqc',
  ]) {
    test(`${slug}: no section panel starts closed`, async ({ page }) => {
      test.setTimeout(90_000)
      await seedHub(page, { persona: 'developer' })
      await openLesson(page, slug)
      await expect(
        page.locator(
          '[data-learn-reader] section[data-section-read="own"] > button[aria-expanded="false"]'
        )
      ).toHaveCount(0)
    })
  }

  test('no check and no fold switch is shown while none is written or switched on; each approved takeaway shows with its provenance line', async ({
    page,
  }) => {
    test.setTimeout(90_000)
    await seedHub(page, { persona: 'developer' })
    await openLesson(page, 'quantum-threats')
    // crqc, hndl and security-levels have an approved takeaway; the lesson's other sections have none.
    await expect(page.locator('[data-slot="takeaway"]')).toHaveCount(3)
    for (const slot of await page.locator('[data-slot="takeaway"]').all()) {
      await expect(slot.locator('[data-fixed-line="provenance"]')).toHaveText(
        '✓ Reviewed by PQC Today'
      )
    }
    await expect(page.getByRole('region', { name: 'Check yourself' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'One section at a time' })).toHaveCount(0)
  })

  test('Find in page can reach a step that is not shown: its text stays in the page', async ({
    page,
  }) => {
    test.setTimeout(90_000)
    await seedHub(page, { persona: 'developer' })
    await openLesson(page, 'hsm-pqc')
    const stepped = page.locator('[data-section-id="pkcs11"] [data-subsection-steps]')
    await expect(stepped).toHaveCount(1)
    const hidden = await page.evaluate(
      () =>
        [...document.querySelectorAll('[data-section-id="pkcs11"] [hidden="until-found"]')].length
    )
    expect(hidden).toBeGreaterThan(0)
  })
})

test.describe('axe, both themes, desktop and phone', () => {
  const AXE = {
    axeOptions: { runOnly: { type: 'tag' as const, values: ['wcag2a', 'wcag2aa'] } },
    includedImpacts: ['critical', 'serious'] as ('critical' | 'serious')[],
  }
  // Four of the 38, and the 19 lessons outside the 38 whose headings now sit in sections.
  const AXE_LESSONS = [
    'hybrid-crypto',
    'hsm-pqc',
    'quantum-threats',
    'tls-basics',
    'ai-security-pqc',
    'api-security-jwt',
    'automotive-pqc',
    'confidential-computing',
    'custody-governance',
    'custody-lifecycle-ops',
    'custody-pqc-migration',
    'custody-threats-controls',
    'database-encryption-pqc',
    'healthcare-pqc',
    'homomorphic-encryption',
    'mls-group-messaging',
    'merkle-tree-certs',
    'ot-pqc',
    'pki-enrollment-protocols',
    'pqc-testing-validation',
    'platform-eng-pqc',
    'qkd',
    'secure-boot-pqc',
    // the seven lessons whose tall sections were wrapped in subsections (steps)
    'email-signing',
    'stateful-signatures',
    'pqc-hw-acceleration',
    'ai-crypto-attacks',
  ]
  for (const slug of AXE_LESSONS) {
    for (const theme of ['light', 'dark'] as const) {
      for (const [name, size] of [
        ['desktop', DESKTOP],
        ['phone', PHONE],
      ] as const) {
        test(`${slug} ${theme} ${name}`, async ({ page }) => {
          test.setTimeout(120_000)
          await page.setViewportSize(size)
          await seedHub(page, { persona: 'developer', theme })
          await openLesson(page, slug)
          await injectAxe(page)
          await checkA11y(page, '[data-learn-reader]', AXE)
          // the contents rail, or on a phone the section picker, closed and then open
          const map = page.getByTestId('module-map')
          if (await map.count()) {
            if (name === 'phone') {
              await checkA11y(page, '[data-testid="module-map"]', AXE)
              await map.getByRole('button', { name: /^Section/ }).click()
              await expect(page.getByRole('option').first()).toBeVisible()
            } else {
              await expect(railOf(page).getByRole('listitem').first()).toBeVisible()
            }
            await checkA11y(page, '[data-testid="module-map"]', AXE)
          }
        })
      }
    }
  }
})

test.describe('the Visual tab: "✓ Reviewed by PQC Today" under the summary', () => {
  const AXE = {
    axeOptions: { runOnly: { type: 'tag' as const, values: ['wcag2a', 'wcag2aa'] } },
    includedImpacts: ['critical', 'serious'] as ('critical' | 'serious')[],
  }
  for (const slug of ['tls-basics', 'pqc-101', 'custody-governance', 'pqc-hw-acceleration']) {
    for (const theme of ['light', 'dark'] as const) {
      for (const [name, size] of [
        ['desktop', DESKTOP],
        ['phone', PHONE],
      ] as const) {
        test(`${slug} ${theme} ${name}`, async ({ page }) => {
          test.setTimeout(90_000)
          await page.setViewportSize(size)
          await seedHub(page, { persona: 'developer', theme })
          await page.goto(`/learn/${slug}?tab=visual`)
          // the phone page also holds the lesson's takeaways, so the line is looked for in the Visual summary
          const line = page
            .getByTestId('visual-explainer')
            .locator('[data-fixed-line="provenance"]')
          await expect(line).toHaveCount(1, { timeout: 60_000 })
          await expect(line).toHaveText('✓ Reviewed by PQC Today')
          await injectAxe(page)
          await checkA11y(page, 'main', AXE)
        })
      }
    }
  }
})

test.describe('the Learn page: ?tab= opens the same view as ?mode=', () => {
  // Five tabs (page mockup); the older view names open the tab that holds them.
  for (const [mode, name] of [
    ['browse', 'All modules'],
    ['guided', 'Your path'],
    ['mypath', 'Your path'],
    ['journey', 'Your path'],
  ] as const) {
    test(`?tab=${mode} and ?mode=${mode} both open ${name}`, async ({ page }) => {
      test.setTimeout(90_000)
      await seedHub(page, { persona: 'developer' })
      for (const key of ['tab', 'mode']) {
        await page.goto(`/learn?${key}=${mode}`)
        await expect(page.getByRole('tab', { name })).toHaveAttribute('aria-selected', 'true', {
          timeout: 60_000,
        })
      }
    })
  }

  test('?tab=guided and ?mode=guided also open the "Where do I start?" card', async ({ page }) => {
    test.setTimeout(90_000)
    await seedHub(page, { persona: 'developer' })
    for (const key of ['tab', 'mode']) {
      await page.goto(`/learn?${key}=guided`)
      await expect(page.getByRole('button', { name: /Where do I start/ })).toHaveAttribute(
        'aria-expanded',
        'true',
        { timeout: 60_000 }
      )
    }
  })

  test('choosing a view from ?tab= writes ?mode= and no ?tab=', async ({ page }) => {
    test.setTimeout(90_000)
    await seedHub(page, { persona: 'developer' })
    await page.goto('/learn?tab=journey')
    await page.getByRole('tab', { name: 'All modules' }).click({ timeout: 60_000 })
    await expect(page).toHaveURL(/[?&]mode=browse/)
    expect(new URL(page.url()).searchParams.has('tab')).toBe(false)
    await expect(page.getByRole('tab', { name: 'All modules' })).toHaveAttribute(
      'aria-selected',
      'true'
    )
  })
})
