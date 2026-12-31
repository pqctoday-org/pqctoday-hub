// SPDX-License-Identifier: AGPL-3.0-only
// The World page: the City's quantum explainer, a story, the Critical threats tour, and the
// embedded Globe's keyboard-reachable site badges and light beams. Local tier only: the World
// needs WebGL, which runs here on a software renderer.
import { test, expect, type Page } from '@playwright/test'
import { ALL_BUILDINGS } from '../src/components/World/cityBuildings'

test.use({
  viewport: { width: 1440, height: 900 },
  launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
})

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'pqc-disclaimer-storage',
      JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 1 })
    )
    localStorage.setItem(
      'pqc-version-storage',
      JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
    )
    // Not a first visit: the World's introduction card stays closed.
    localStorage.setItem(
      'pqc-world-intro-storage',
      JSON.stringify({ state: { hasSeenWorldIntro: true }, version: 1 })
    )
    // The software renderer is slow, so the City would offer its flat map: keep 3D here.
    if (!sessionStorage.getItem('world-city-view-choice') && !location.hash.includes('no-choice'))
      sessionStorage.setItem('world-city-view-choice', '3d')
  })
})

const explainer = (page: Page) =>
  page.getByRole('complementary', { name: 'How a quantum computer breaks cryptography' })

test('the quantum explainer takes focus, closes with Escape and reopens from How it works', async ({
  page,
}) => {
  await page.goto('/world?level=city&building=bank&mode=quantum')
  await expect(explainer(page)).toBeVisible({ timeout: 60_000 })
  // A reading panel, not a dialog: it takes focus but does not hold it.
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.locator('[aria-modal="true"]')).toHaveCount(0)
  await expect(explainer(page)).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(explainer(page)).not.toBeFocused()
  await expect(explainer(page).locator(':focus')).toHaveCount(0)
  await explainer(page).focus()
  await page.keyboard.press('Escape')
  await expect(explainer(page)).toHaveCount(0)
  const how = page.getByRole('button', { name: 'How it works' })
  await how.click()
  await expect(explainer(page)).toBeVisible()
  await expect(explainer(page)).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(explainer(page)).toHaveCount(0)
  await expect(how).toBeFocused()
})

test('a story tells its break from its own cause and Escape closes only the story', async ({
  page,
}) => {
  await page.goto('/world?level=city&building=street-car&mode=quantum')
  await expect(explainer(page)).toBeVisible({ timeout: 60_000 })
  await page
    .locator('aside[data-world-building]')
    .getByRole('button', { name: /OTA update/ })
    .first()
    .click()
  const trigger = page.getByRole('button', { name: /See what happens/ }).first()
  await trigger.click()
  const story = page.locator('aside[data-world-story]')
  await expect(story).toBeVisible()
  // A reading panel, not a modal: it takes focus, and nothing on the page is a dialog.
  await expect(story).toBeFocused()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.locator('[aria-modal="true"]')).toHaveCount(0)
  // The explainer steps aside while a story is open.
  await expect(explainer(page)).toBeHidden()
  await expect(story).toContainText('How it breaks')
  await expect(story).not.toContainText(/fictional/i)
  for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowRight')
  await expect(story.getByRole('heading', { level: 3, name: 'What to do next' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(story).toHaveCount(0)
  // Focus goes back to the button that opened the story, and the explainer comes back.
  await expect(trigger).toBeFocused()
  await expect(explainer(page)).toBeVisible()
})

test('the Critical threats tour visits attacks and adds up on its last card', async ({ page }) => {
  await page.goto('/world?level=city')
  const start = page.getByRole('button', { name: /Tour the critical threats/ })
  await expect(start).toBeVisible({ timeout: 60_000 })
  await start.click()
  const card = page.getByRole('region', { name: 'Critical threats tour' })
  const total = Number((await card.innerText()).match(/stop 1 of (\d+)/i)?.[1])
  expect(total).toBeGreaterThan(0)
  for (let i = 0; i < total; i++) {
    await expect(card).toContainText(new RegExp(`stop ${i + 1} of ${total}`, 'i'))
    await expect(card.getByRole('heading', { level: 2 })).toBeVisible()
    await expect(card).toContainText(/\d+ Critical attacks? /)
    await card.getByRole('button', { name: /Next stop|Finish/ }).click()
  }
  await expect(card).toContainText(new RegExp(`Critical attacks in ${total} buildings`))
  await expect(card.getByRole('link', { name: 'Threats page' })).toHaveAttribute('href', '/threats')
})

test('the Globe badges are buttons: Tab and Enter open a site card', async ({ page }) => {
  await page.goto('/world?level=globe&mode=quantum')
  const globe = page.frameLocator('iframe')
  const badge = globe.locator('.pin[role="button"]').first()
  await expect(badge).toBeVisible({ timeout: 60_000 })
  await expect(badge).toHaveAttribute('tabindex', '0')
  expect(await badge.getAttribute('aria-label')).not.toMatch(/undefined|, $/)
  await badge.focus()
  await page.keyboard.press('Enter')
  await expect(globe.locator('#record-detail')).toBeVisible()
})

test('the Globe lights beams on the Bank filter and none after a reset', async ({ page }) => {
  await page.goto('/world?level=globe&sites=bank&mode=quantum')
  const globe = page.frameLocator('iframe')
  const beams = globe.locator('#beams .beam')
  await expect(beams.first()).toBeAttached({ timeout: 60_000 })
  expect(await beams.count()).toBeGreaterThan(0)
  await globe.locator('#toggle-layers').click()
  await globe.locator('#reset-layers').click()
  await expect(beams).toHaveCount(0)
})

test('an Industry Landscape use case opens its City building', async ({ page }) => {
  await page.goto('/algorithms?tab=landscape&usecase=aero-cpdlc')
  const card = page.locator('[data-use-case="aero-cpdlc"]')
  await expect(card).toBeVisible({ timeout: 60_000 })
  await card.getByRole('link', { name: 'See it in the World' }).click()
  await expect(page).toHaveURL(/\/world\?level=city&building=airport&usecase=aero-cpdlc$/, {
    timeout: 60_000,
  })
})

test('a Threats record opens the City building that tells its story', async ({ page }) => {
  await page.goto('/threats?open=TELCO-001')
  const link = page.getByTestId('threat-world-link')
  await expect(link).toBeVisible({ timeout: 60_000 })
  await link.click()
  await expect(page).toHaveURL(
    /\/world\?level=city&building=telecom-mast-exchange&threat=TELCO-001&mode=quantum$/,
    {
      timeout: 60_000,
    }
  )
  // The Quantum view lists the building's threat records, this one among them.
  await expect(page.locator('a[href="/threats?open=TELCO-001"]').first()).toBeVisible()
})

test('a Globe vendor head office links to its Migrate record', async ({ page }) => {
  await page.goto('/world?level=globe')
  const globe = page.frameLocator('iframe')
  // Badges are grouped at this zoom; the Map records list names every site.
  await globe.locator('#toggle-records').click({ timeout: 60_000 })
  await globe.getByRole('searchbox', { name: 'Search map records' }).fill('Cisco')
  await globe.locator('#map-records-panel').getByRole('button', { name: /Cisco/ }).first().click()
  const card = globe.locator('#record-detail')
  await expect(card.getByRole('heading', { name: 'On PQC Today' })).toBeVisible()
  const link = card.getByRole('link', { name: /on the Migrate page/ })
  await expect(link).toHaveAttribute('href', /\/migrate\?vendor=VND-\d+/)
})

test('a Globe scene with no City room shows its sources, and quantum makers list the record', async ({
  page,
}) => {
  await page.goto('/world?level=globe&mode=quantum')
  const globe = page.frameLocator('iframe')
  await globe.locator('#toggle-records').click({ timeout: 60_000 })
  const search = globe.getByRole('searchbox', { name: 'Search map records' })
  const results = globe.locator('#map-records-panel').getByRole('button')
  const card = globe.locator('#record-detail')
  // A DNS root server (I-root): its quantum scene comes from the Globe's own scenes, with both sources.
  await search.fill('Netnod')
  await results
    .filter({ hasText: /Netnod/ })
    .first()
    .click()
  await expect(card.getByText(/^Forged DNS answers look valid\./)).toBeVisible()
  const sources = card.locator('.crypto-source')
  await expect(sources).toHaveText(/^Sources: Threats: .+; Library: Mapping Quantum Threats/)
  await expect(sources.getByRole('link').first()).toHaveAttribute('href', '/threats?open=CROSS-009')
  // A quantum computer maker has no City building: its card lists the site's record instead.
  await search.fill('IonQ')
  await results.filter({ hasText: /IonQ/ }).first().click()
  await expect(card.getByRole('heading', { name: 'Quantum computers on record' })).toBeVisible()
  await expect(card.getByText(/^Quantinuum: Helios \(2025\)$/)).toBeVisible()
  await expect(card.getByRole('link', { name: /the Threats page/ })).toHaveAttribute(
    'href',
    '/threats'
  )
})

test('the Globe leaves out a record no source backs yet and keeps a verified one', async ({
  page,
}) => {
  await page.goto('/world?level=globe')
  const globe = page.frameLocator('iframe')
  await globe.locator('#toggle-records').click({ timeout: 60_000 })
  const search = globe.getByRole('searchbox', { name: 'Search map records' })
  const results = globe.locator('#map-records-panel').getByRole('button')
  // Gemini 4 Argon: no saved page places this model at its pin, so the Globe leaves it out
  await search.fill('Gemini 4 Argon')
  await expect(results.filter({ hasText: /Gemini 4 Argon/ })).toHaveCount(0)
  await search.fill('Cisco')
  await expect(results.filter({ hasText: /Cisco/ }).first()).toBeVisible()
})

// 4.238.1: the service worker answered the Globe frame (a navigation) with the app's start page, so
// every visitor it controlled saw the app's "Page not found" inside the Globe. Other checks blocked
// service workers and missed it: this one waits until the worker controls the page.
test.describe('with the service worker in control', () => {
  test.use({ serviceWorkers: 'allow' })

  test('rail → World → Globe shows the Globe, and again after a reload', async ({ page }) => {
    await page.goto('/learn')
    await page.waitForFunction(() => navigator.serviceWorker?.controller !== null, null, {
      timeout: 60_000,
    })
    await page.getByRole('link', { name: 'World view' }).click()
    await expect(page).toHaveURL(/\/world/)
    await page
      .getByRole('navigation', { name: 'World levels' })
      .getByRole('button', { name: 'Globe' })
      .click()

    const expectGlobe = async () => {
      const globe = page.frameLocator('iframe')
      await expect(globe.locator('.pin').first()).toBeAttached({ timeout: 60_000 })
      await expect(globe.getByText('Page not found')).toHaveCount(0)
    }
    await expectGlobe()
    expect(await page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true)
    await page.reload()
    await expectGlobe()
  })
})

test('a slow 3D City offers the flat map, keeps it on reload and gives a way back', async ({
  page,
}) => {
  test.setTimeout(120_000)
  await page.goto('/world?level=city#no-choice')
  const offer = page.getByRole('button', { name: 'Use the flat map' })
  await expect(offer).toBeVisible({ timeout: 60_000 })
  await expect(page.getByRole('button', { name: 'Keep 3D' })).toBeVisible()
  await offer.click()
  const map = page.locator('[data-city-picture-map]')
  const back = page.getByRole('button', { name: 'Back to 3D' })
  await expect(map).toBeVisible()
  await expect(back).toBeFocused()

  // Every place is on the map by name, and opens its panel.
  await expect(map.locator('[data-map-building]')).toHaveCount(ALL_BUILDINGS.length)
  await map.getByRole('button', { name: 'Inspect Insurance office' }).click()
  await expect(page.getByTestId('city-context-banner')).toHaveAttribute(
    'data-building-open',
    'true'
  )

  // With a service open, another machine or place opens in one click.
  const panel = page.getByRole('heading', { level: 3 })
  await map.locator('[data-map-machine="cab"]').click()
  await expect(panel.filter({ hasText: 'Telematics' })).toBeVisible()
  await map.locator('[data-map-machine="rover"]').click()
  await expect(panel.filter({ hasText: 'Robot fleet' })).toBeVisible()
  await map.getByRole('button', { name: 'Inspect Insurance office' }).click()
  await expect(page).toHaveURL(/building=insurance-office(?!.*usecase)/)

  // The map opens the same stories as the 3D City.
  await page.getByRole('button', { name: /^Cabs/ }).click()
  await page.getByRole('button', { name: 'See what happens: Quantum break' }).click()
  await expect(page.locator('aside[data-world-story]')).toContainText('false control center')
  await page.keyboard.press('Escape')

  await page.reload()
  await expect(map).toBeVisible({ timeout: 60_000 })
  await back.click()
  await expect(map).toHaveCount(0)
  await expect(page.getByRole('group', { name: 'Camera controls' })).toBeVisible()
  expect(await page.evaluate(() => sessionStorage.getItem('world-city-view-choice'))).toBe('3d')
})
