// Deep links to a specific resource must OPEN that resource — on desktop and on
// a phone, for a first-time visitor and a returning one — and must not "fall
// flat" behind the page's default or saved filters.
//
// Local tier only (`*.local.spec.ts` → `--project=local`, run by gate:release),
// never CI. Built from the 2026-09-28 deep-link audit's browser probe
// (deeplink-gap-audit-09282026.md, §6), where every case below failed on
// ff8a76f21. Run against a production build for stable timing:
//   npm run build && npx playwright test --project=local e2e/deeplinks.local.spec.ts
// (E2E_SERVER=dev works too but is slower on first compile of each page.)

import { test, expect, type Page } from '@playwright/test'

type Visitor = 'first-visit' | 'returning'

/** Suppress the blocking overlays a returning reader has already dismissed.
 *  A first-time visitor gets nothing seeded, so the disclaimer and the mobile
 *  role picker are live — which is the point of those cases. */
async function seed(page: Page, visitor: Visitor, extra: Record<string, string> = {}) {
  await page.addInitScript(
    ({ visitor, extra }) => {
      if (sessionStorage.getItem('__deeplink_seeded')) return
      sessionStorage.setItem('__deeplink_seeded', '1')
      if (visitor === 'returning') {
        localStorage.setItem(
          'pqc-disclaimer-storage',
          JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
        )
        localStorage.setItem(
          'pqc-version-storage',
          JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
        )
        localStorage.setItem('pqc-tour-completed', 'true')
        localStorage.setItem(
          'pqc-learning-persona',
          JSON.stringify({
            state: {
              selectedPersona: null,
              hasSkippedPersonalization: true,
              selectedRegion: 'global',
              selectedIndustries: [],
            },
            version: 11,
          })
        )
      }
      for (const [k, v] of Object.entries(extra)) localStorage.setItem(k, v)
    },
    { visitor, extra }
  )
}

const persona = (state: Record<string, unknown>) =>
  JSON.stringify({ state: { hasSkippedPersonalization: true, ...state }, version: 11 })

/** The opened resource: a dialog / drawer / sheet, or the one record viewer, that contains `text`. */
const opened = (page: Page, text: string) =>
  page
    .locator('[role="dialog"]:visible, aside[data-record-viewer]:visible')
    .filter({ hasText: text })
    .first()

const notice = (page: Page, kind: 'widened' | 'not-found' | 'moved') =>
  page.getByTestId(`deeplink-notice-${kind}`).first()

/** A Migrate ?domain=hsm link opens the HSM area, whose product list holds SoftHSM2. */
async function expectHsmAreaListsSoftHsm(page: Page) {
  const products = page.getByRole('region', { name: 'Products that replace this' })
  const softhsm = products.getByRole('button', { name: /^Open SoftHSM2?\b/ }).first()
  for (let i = 0; i < 5 && !(await softhsm.isVisible()); i++) {
    const more = products.getByRole('button', { name: /^Show \d+ more$/ })
    if (!(await more.isVisible())) break
    await more.click()
  }
  await expect(softhsm).toBeVisible()
}

test.describe.configure({ mode: 'parallel' })
test.setTimeout(90_000)

test.describe('desktop — resource links open the resource', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  const cases: {
    name: string
    url: string
    open?: string
    visible?: string
    /** 'none': the record was never hidden, so no widened notice is shown. */
    notice?: 'widened' | 'not-found' | 'moved' | 'none'
    storage?: Record<string, string>
    /** A further check of where the link landed. */
    then?: (page: Page) => Promise<void>
  }[] = [
    {
      name: 'library ?ref',
      url: '/library?ref=KpqC-Competition-Results',
      open: 'Korean Post-Quantum',
    },
    {
      name: 'library retired ref forwards to its successor',
      url: '/library?ref=PKCS11-V32-OASIS',
      open: 'PKCS',
      notice: 'moved',
    },
    {
      name: 'library ref hidden by executive role narrowing',
      url: '/library?ref=FIPS%20203',
      open: 'Module-Lattice-Based Key-Encapsulation',
      notice: 'widened',
      storage: {
        'pqc-learning-persona': persona({ selectedPersona: 'executive', selectedRegion: 'global' }),
      },
    },
    { name: 'threats ?id', url: '/threats?id=AUS-FIN-002', open: 'Project Leap' },
    { name: 'threats draft id', url: '/threats?id=HLTH-001', notice: 'not-found' },
    {
      name: 'patents bare number (search/Assistant form)',
      url: '/patents?patent=12676741',
      open: 'Key exchange system',
    },
    {
      name: 'patents non-PQC patent widens PQC-only scope',
      url: '/patents?patent=US12580751',
      open: 'Fast post-quantum cryptographic sortition',
      notice: 'widened',
    },
    {
      // 4.229 (owner decision 63): Algorithms shows everything by default and NIST picks is a
      // facet, so an alternate is never hidden and nothing needs widening.
      name: 'algorithms highlight of an alternate shows its row without widening',
      url: '/algorithms?tab=detailed&highlight=FrodoKEM-640',
      notice: 'none',
      then: async (page) => {
        await expect(
          page.getByRole('row', { name: /Add to comparison: FrodoKEM-640 FrodoKEM-640/ })
        ).toBeVisible()
      },
    },
    {
      name: 'algorithms protocol without tab',
      url: '/algorithms?protocol=tls-1-3',
      open: 'TLS 1.3',
    },
    {
      name: 'timeline event not first in its row',
      url: '/timeline?event=CCCS%20PQC%20Migration%20Roadmap%20Published',
      open: 'CCCS PQC Migration Roadmap Published',
    },
    { name: 'migrate product by id', url: '/migrate?productIds=softhsm2', visible: 'SoftHSM2' },
    {
      name: 'migrate product by name',
      url: '/migrate?product=BTQ%20Bitcoin%20Quantum',
      visible: 'BTQ Bitcoin Quantum',
    },
    {
      name: 'migrate retired product id',
      url: '/migrate?productIds=google-cloud-kms-cloud-gateway',
      notice: 'not-found',
    },
    {
      // 4.229 (owner decision 60): Community lists all people by default; Curated profiles is
      // a chip, so a community contributor is never hidden and nothing needs widening.
      name: 'community contributor opens from a name link (%20) without widening',
      url: '/leaders?leader=Aaron%20Voisine',
      open: 'Aaron Voisine',
      notice: 'none',
    },
    { name: 'compliance framework', url: '/compliance?framework=CNSA-2', open: 'CNSA 2.0' },
    {
      name: 'compliance cert beyond the first rows',
      url: '/compliance?cert=5332',
      open: 'AWS Scalable Network',
    },
    {
      name: 'compliance historical cert widens record scope',
      url: '/compliance?cert=4967',
      open: 'Dell BSAFE',
      notice: 'widened',
    },
    {
      name: 'compliance retired framework',
      url: '/compliance?framework=MICA-EU-MARKETS-IN-CRYPTO-ASSE',
      notice: 'not-found',
    },
  ]

  // PR 2 — resources that had no URL before.
  cases.push(
    {
      name: 'algorithms ?algo by id opens the detail drawer',
      url: '/algorithms?algo=ml-kem-768',
      open: 'ML-KEM-768',
    },
    {
      name: 'algorithms ?algo by old exact name',
      url: '/algorithms?algo=FN-DSA-512',
      open: 'FN-DSA-512',
    },
    {
      name: 'library table view opens the drawer',
      url: '/library?view=table&ref=KpqC-Competition-Results',
      open: 'Korean Post-Quantum',
    },
    {
      name: 'community ?leader by leader_id',
      url: '/leaders?leader=stavros-kousidis',
      visible: 'Stavros Kousidis',
    },
    {
      name: 'migrate ?vendor opens its roadmap',
      url: '/migrate?vendor=VND-001',
      visible: 'AWS post-quantum cryptography migration plan',
    },
    {
      name: 'migrate ?domain selects the domain',
      url: '/migrate?domain=hsm',
      visible: 'HSM-protected keys',
      then: expectHsmAreaListsSoftHsm,
    },
    {
      name: 'migrate legacy ?q= from search resolves the product',
      url: '/migrate?q=SoftHSM2',
      visible: 'SoftHSM2',
    },
    {
      name: 'compliance ?reqfw preselects the requirements framework',
      url: '/compliance?reqfw=CNSA-2',
      visible: 'CNSA 2.0',
    },
    // Deep-link refresh (2026-10-02)
    {
      name: 'library ?ref tolerates a hyphenated id (FIPS-203 → FIPS 203)',
      url: '/library?ref=FIPS-203',
      open: 'Module-Lattice-Based Key-Encapsulation',
    },
    {
      name: 'community: a duplicate merged by name forwards to the kept profile',
      url: '/leaders?leader=kris-kwiatkowski',
      notice: 'moved',
    },
    {
      name: 'migrate ?domain lands on Replace even when the reader was last on Plan',
      url: '/migrate?domain=hsm',
      visible: 'HSM-protected keys',
      then: async (page) => {
        await expect(
          page.getByRole('tab', { name: 'Replace what you own', exact: true })
        ).toHaveAttribute('aria-selected', 'true')
        await expectHsmAreaListsSoftHsm(page)
      },
      storage: {
        'pqc-migrate-selection': JSON.stringify({
          state: { plan: [], choice: {}, tab: 'plan' },
          version: 11, // useMigrateSelectionStore persist version
        }),
      },
    }
  )

  for (const c of cases) {
    test(c.name, async ({ page }) => {
      await seed(page, 'returning', c.storage)
      await page.goto(c.url)
      if (c.open) await expect(opened(page, c.open)).toBeVisible({ timeout: 30_000 })
      if (c.visible)
        await expect(page.getByText(c.visible).first()).toBeVisible({ timeout: 30_000 })
      if (c.notice === 'none') await expect(page.getByTestId(/^deeplink-notice-/)).toHaveCount(0)
      else if (c.notice) await expect(notice(page, c.notice)).toBeVisible({ timeout: 30_000 })
      await c.then?.(page)
    })
  }

  test('patents ?sq opens the Search tab with the query', async ({ page }) => {
    await seed(page, 'returning')
    await page.goto('/patents?sq=lattice')
    await expect(page.getByRole('tab', { name: 'Search' })).toHaveAttribute(
      'aria-selected',
      'true',
      {
        timeout: 30_000,
      }
    )
    await expect(page.locator('input[value="lattice"]').first()).toBeVisible()
  })

  // 4.229 (owner decision 70): CSWP.39 is its own Compliance tab again.
  test('compliance evref without a tab lands on the CSWP.39 tab', async ({ page }) => {
    await seed(page, 'returning')
    await page.goto('/compliance?evref=CMMC-2.0-MODEL')
    await expect(page.getByRole('tab', { name: 'CSWP.39 agility' })).toHaveAttribute(
      'aria-selected',
      'true',
      {
        timeout: 30_000,
      }
    )
    await expect(
      page.getByRole('heading', { name: 'Operational playbook based on NIST CSWP 39' })
    ).toBeVisible()
  })

  test('compliance landscape is not empty for a reader with a saved region', async ({ page }) => {
    await seed(page, 'returning', {
      'pqc-learning-persona': persona({
        selectedPersona: 'grc',
        selectedRegion: 'eu',
        selectedIndustries: [],
      }),
    })
    await page.goto('/compliance?tab=compliance')
    await expect(page.getByText(/Your region:/).first()).toBeVisible({ timeout: 30_000 })
    await expect(page.getByText('No entries match your current selection')).toHaveCount(0)
  })

  test('timeline shows every country to a first-time desktop visitor', async ({ page }) => {
    // Was seeded as a RETURNING visitor despite its name (refresh audit 2026-10-02).
    await seed(page, 'first-visit')
    await page.goto('/timeline')
    // 4.229: the region facet starts on All regions and the event list holds every record.
    const header = page.getByText(/^\d+ records$/).first()
    await expect(header).toBeVisible({ timeout: 30_000 })
    const total = (await header.textContent())!.split(' ')[0]
    expect(Number(total)).toBeGreaterThan(100)
    const regions = page.getByRole('complementary', { name: 'Filter the timeline' })
    await expect(regions.getByRole('button', { name: `All regions ${total}` })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    await expect(page.getByText(new RegExp(`^Showing 1–\\d+ of ${total}$`))).toBeVisible()
    await expect(page.getByRole('button', { name: /^\d+ countries and bodies/ })).toBeVisible()
    const countries = Number(
      (await page.getByRole('button', { name: /^\d+ countries and bodies/ }).textContent())!.match(
        /\d+/
      )![0]
    )
    expect(countries).toBeGreaterThan(20)
  })
})

test.describe('phone — resource links open the resource, even on a first visit', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })

  const cases: { name: string; url: string; open: string }[] = [
    {
      name: 'library ?ref',
      url: '/library?ref=KpqC-Competition-Results',
      open: 'Korean Post-Quantum',
    },
    { name: 'patents ?patent', url: '/patents?patent=US12676741', open: 'Key exchange system' },
    {
      name: 'community ?leader',
      url: '/leaders?leader=Stavros%20Kousidis',
      open: 'Stavros Kousidis',
    },
    { name: 'compliance ?framework', url: '/compliance?framework=NIST', open: 'NIST' },
    { name: 'compliance ?cert', url: '/compliance?cert=5528', open: '5528' },
    {
      name: 'timeline ?event',
      url: '/timeline?event=PQC%20Best%20Practices%20Published',
      open: 'PQC Best Practices Published',
    },
    {
      name: 'migrate ?product',
      url: '/migrate?product=BTQ%20Bitcoin%20Quantum',
      open: 'BTQ Bitcoin Quantum',
    },
    { name: 'protocol matrix ?protocol', url: '/algorithms?tab=support&protocol=ssh', open: 'SSH' },
    { name: 'threats ?id', url: '/threats?id=AUS-FIN-002', open: 'Project Leap' },
  ]

  for (const visitor of ['first-visit', 'returning'] as const) {
    for (const c of cases) {
      test(`${c.name} (${visitor})`, async ({ page }) => {
        await seed(page, visitor)
        await page.goto(c.url)
        await expect(page.getByText(/who.s asking/i)).toHaveCount(0)
        await expect(opened(page, c.open)).toBeVisible({ timeout: 30_000 })
      })
    }
  }
})

test.describe('phone — newer item links (deep-link refresh, 2026-10-02)', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })

  // Every item param skips the first-visit role picker, not only PR 1's.
  for (const url of [
    '/migrate?tab=roadmaps&vendor=VND-001',
    '/compliance?reqfw=CNSA-2',
    '/algorithms?tab=landscape&industry=Finance%20%26%20Banking',
  ]) {
    test(`no role picker on a first visit: ${url}`, async ({ page }) => {
      await seed(page, 'first-visit')
      await page.goto(url)
      await expect(page.locator('main').first()).toBeVisible({ timeout: 30_000 })
      await expect(page.getByText(/who.s asking/i)).toHaveCount(0)
    })
  }

  test('transition ?highlight opens the list on the highlighted card, not the wizard', async ({
    page,
  }) => {
    await seed(page, 'returning')
    await page.goto('/algorithms?tab=transition&highlight=3des')
    // 4.229: the phone wizard is the closed "What are you replacing?" section under the list.
    await expect(page.getByRole('button', { name: /^What are you replacing\?/ })).toHaveAttribute(
      'aria-expanded',
      'false',
      { timeout: 30_000 }
    )
    await expect(page.locator('div[data-deeplink-id*="3DES"]:visible').first()).toBeVisible()
  })
})

// PR 4 — while an item drawer / modal / sheet is open, the overlay covers the
// top-bar Share, so each item overlay carries its own. It must copy the CLEAN
// item link (no filters) and leave the overlay open. Since 4.229 the one record
// viewer's Copy link copies the universal address /go/<tag> where the record has
// one, and that address must open the same record again.
test.describe('share from inside an open item overlay', () => {
  const cases: { name: string; url: string; open: string; expected: string }[] = [
    {
      name: 'library drawer',
      url: '/library?ref=KpqC-Competition-Results&sort=newest',
      open: 'Korean Post-Quantum',
      expected: '/go/LIB%3AKpqC-Competition-Results',
    },
    {
      name: 'patent drawer',
      url: '/patents?patent=US12676741',
      open: 'Key exchange system',
      expected: '/go/PAT%3A12676741',
    },
    {
      name: 'algorithm drawer',
      url: '/algorithms?algo=ml-kem-768',
      open: 'ML-KEM-768',
      expected: '/go/ALG%3Aml-kem-768',
    },
    {
      name: 'protocol viewer',
      url: '/algorithms?tab=support&protocol=ssh',
      open: 'SSH',
      expected: '/go/protocol%3Assh',
    },
    {
      name: 'compliance framework drawer',
      url: '/compliance?framework=CNSA-2',
      open: 'CNSA 2.0',
      expected: '/go/CMP%3ACNSA-2',
    },
    {
      name: 'compliance record',
      url: '/compliance?cert=5528',
      open: '5528',
      expected: '/compliance?cert=5528',
    },
  ]

  for (const viewport of ['desktop', 'phone'] as const) {
    test.describe(viewport, () => {
      test.use(
        viewport === 'phone'
          ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }
          : { viewport: { width: 1440, height: 900 } }
      )
      for (const c of cases) {
        test(c.name, async ({ page, context }) => {
          await context.grantPermissions(['clipboard-read', 'clipboard-write'])
          // Force the Copy-link menu path (no OS share sheet in the test browser).
          await page.addInitScript(() => {
            // ShareButton tests `'share' in navigator`, so the method must be gone,
            // not just undefined.
            delete (Navigator.prototype as { share?: unknown }).share
            delete (navigator as { share?: unknown }).share
          })
          await seed(page, 'returning')
          await page.goto(c.url)
          const overlay = opened(page, c.open)
          await expect(overlay).toBeVisible({ timeout: 30_000 })
          await overlay.getByRole('button', { name: 'Copy link', exact: true }).click()
          await expect(overlay).toBeVisible()
          const copied = await page.evaluate(() => navigator.clipboard.readText())
          expect(new URL(copied).pathname + new URL(copied).search).toBe(c.expected)
          // The copied link opens the same record for whoever receives it.
          await page.goto(copied)
          await expect(opened(page, c.open)).toBeVisible({ timeout: 30_000 })
        })
      }
    })
  }
})

// A threat opens in the one record viewer, whose Copy link copies the universal address.
test('threat viewer: the old ?id= link opens it, is rewritten to ?open=, and Copy link copies /go/<tag>', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.setViewportSize({ width: 1440, height: 900 })
  await seed(page, 'returning')
  await page.goto('/threats?id=AUS-FIN-002&mode=cards')
  const viewer = opened(page, 'Project Leap')
  await expect(viewer).toBeVisible({ timeout: 30_000 })
  await expect.poll(() => new URL(page.url()).search).toContain('open=AUS-FIN-002')
  expect(new URL(page.url()).search).not.toContain('id=')
  await viewer.getByRole('button', { name: 'Copy link' }).click()
  await expect(viewer).toBeVisible()
  const copied = await page.evaluate(() => navigator.clipboard.readText())
  expect(new URL(copied).pathname).toBe('/go/AUS-FIN-002')
})

test.describe('merged profiles and stacked overlays', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('a link to a merged duplicate Community profile opens the kept one and says so', async ({
    page,
  }) => {
    await seed(page, 'returning')
    await page.goto('/leaders?leader=dustin-moody-nist-2')
    await expect(page.getByTestId('deeplink-notice-moved')).toContainText('Dustin Moody', {
      timeout: 30_000,
    })
    // The old id keeps working (it forwards); the kept profile is what opens.
    await expect(page.getByText('Dustin Moody').first()).toBeVisible()
  })

  test('Escape closes only the topmost overlay (command palette over a drawer)', async ({
    page,
  }) => {
    await seed(page, 'returning')
    await page.goto('/library?ref=KpqC-Competition-Results')
    const drawer = opened(page, 'Korean Post-Quantum')
    await expect(drawer).toBeVisible({ timeout: 30_000 })
    await page.keyboard.press(process.platform === 'darwin' ? 'Meta+k' : 'Control+k')
    const palette = page
      .locator('[role="dialog"]:visible')
      .filter({ hasNot: page.getByText('Korean Post-Quantum') })
      .last()
    await expect(palette).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(palette).toBeHidden()
    await expect(drawer).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(drawer).toBeHidden()
  })
})
