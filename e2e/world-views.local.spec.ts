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
    .getByRole('button', { name: /Car software updates/ })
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
  // It opens at its beginning; the next step is the break.
  await expect(story).toContainText('step 1 of')
  await page.keyboard.press('ArrowRight')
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

const focusedPlace = (page: Page) =>
  page.evaluate(() => document.activeElement?.getAttribute('data-place') ?? null)

async function tabTo(page: Page, matches: () => boolean, max = 90) {
  for (let i = 0; i < max; i++) {
    if (await page.evaluate(matches)) return
    await page.keyboard.press('Tab')
  }
  throw new Error('Tab did not reach the control')
}

test('with the keyboard alone: list of places, building, story, question, and back out', async ({
  page,
}) => {
  test.setTimeout(120_000)
  await page.goto('/world?level=city')
  await expect(page.getByRole('img', { name: 'The City in 3D' })).toBeVisible({ timeout: 60_000 })
  await tabTo(page, () => document.activeElement?.textContent === 'Skip to the list of places')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('complementary', { name: 'All places in the City' })).toBeFocused()
  await tabTo(page, () => document.activeElement?.getAttribute('data-place') === 'bank')
  await page.keyboard.press('Enter')
  const panel = page.locator('aside[data-world-building]')
  await expect(panel).toBeFocused()
  await tabTo(
    page,
    () =>
      !!document.activeElement?.closest('[data-world-building]') &&
      !!document.activeElement.textContent?.trim().startsWith('See what happens')
  )
  await page.keyboard.press('Enter')
  const story = page.locator('aside[data-world-story]')
  await expect(story).toBeFocused()
  for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowRight')
  await tabTo(page, () => document.activeElement instanceof HTMLInputElement)
  await page.keyboard.press('Space')
  await tabTo(page, () => document.activeElement?.textContent === 'Check answer')
  await page.keyboard.press('Enter')
  await expect(story.getByRole('status')).toContainText(/Correct|Not quite/)
  await page.keyboard.press('Escape')
  await expect(story).toHaveCount(0)
  await expect(panel.getByRole('button', { name: /^See what happens/ }).first()).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  expect(await focusedPlace(page)).toBe('bank')
})

/** The open place as it is drawn: how much of it a panel, card or button covers, and if it is in clear view. */
const openPlace = (page: Page) =>
  page.evaluate(() => {
    const view = document.querySelector<HTMLElement>('[data-world-scene]')!
    const place = JSON.parse(view.dataset.cityPlace ?? 'null') as {
      id: string
      box: [number, number, number, number]
      hidden: number
    } | null
    if (!place) return null
    const at = view.getBoundingClientRect()
    const [left, top, right, bottom] = place.box
    let covered = 0
    for (let i = 0; i <= 8; i++)
      for (let j = 0; j <= 8; j++) {
        const hit = document.elementFromPoint(
          at.left + left + ((right - left) * i) / 8,
          at.top + top + ((bottom - top) * j) / 8
        )
        if (hit?.tagName !== 'CANVAS' && hit !== view) covered++
      }
    return { id: place.id, covered, clear: place.hidden <= 0.12, wide: right - left > 60 }
  })

for (const width of [1440, 1024])
  test(`every tour stop at ${width} px shows its place beside the tour card`, async ({ page }) => {
    test.setTimeout(300_000)
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 768 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/world?level=city&mode=ai')
    await expect(page.getByRole('img', { name: 'The City in 3D' })).toBeVisible({ timeout: 60_000 })
    await expect(page.getByRole('progressbar', { name: 'Loading places' })).toHaveCount(0, {
      timeout: 120_000,
    })
    await page.keyboard.press('Escape')
    const start = page.locator('[data-tour-start]')
    if (!(await start.isVisible())) await page.getByRole('button', { name: 'Map controls' }).click()
    await start.click()
    const card = page.getByRole('region', { name: 'Critical threats tour' })
    const total = Number((await card.innerText()).match(/stop 1 of (\d+)/i)?.[1])
    for (let i = 1; i <= total; i++) {
      await expect(card).toContainText(new RegExp(`stop ${i} of ${total}`, 'i'))
      const id = new URL(page.url()).searchParams.get('building')
      await expect
        .poll(() => openPlace(page), { message: `stop ${i}`, timeout: 30_000 })
        .toEqual({ id, covered: 0, clear: true, wide: true })
      // The attacks on the tour are quantum attacks, so the City shows its quantum view.
      expect(new URL(page.url()).searchParams.get('mode')).toBe('quantum')
      await card.getByRole('button', { name: /Next stop|Finish/ }).click()
    }
    // The view from before the tour comes back.
    await expect(page).toHaveURL(/mode=ai/)
  })

for (const width of [1440, 1024])
  test(`every place opened at ${width} px stands in clear view, free of the panels`, async ({
    page,
  }) => {
    test.setTimeout(300_000)
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 768 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/world?level=city')
    await expect(page.getByRole('img', { name: 'The City in 3D' })).toBeVisible({ timeout: 60_000 })
    await expect(page.getByRole('progressbar', { name: 'Loading places' })).toHaveCount(0, {
      timeout: 120_000,
    })
    // Below 1280 px the map controls start closed.
    const all = page.getByRole('button', { name: 'All places' })
    if (!(await all.isVisible())) await page.getByRole('button', { name: 'Map controls' }).click()
    await all.click()
    for (const { id } of ALL_BUILDINGS) {
      await page.locator(`[data-place="${id}"]`).click()
      await expect
        .poll(() => openPlace(page), { message: id, timeout: 30_000 })
        .toEqual({ id, covered: 0, clear: true, wide: true })
    }
  })

for (const width of [1440, 1024])
  test(`on a first visit at ${width} px no name is under the card or another name`, async ({
    page,
  }) => {
    await page.addInitScript(() => localStorage.removeItem('pqc-world-intro-storage'))
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 768 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/world?level=city')
    await expect(page.locator('[data-world-intro]')).toBeVisible({ timeout: 60_000 })
    await expect(page.getByRole('progressbar', { name: 'Loading places' })).toHaveCount(0, {
      timeout: 120_000,
    })
    const names = () =>
      page.evaluate(() => {
        const shown = [...document.querySelectorAll<HTMLElement>('[data-city-name]')]
          .filter((el) => el.style.visibility === 'visible')
          .map((el) => el.getBoundingClientRect())
        const card = document.querySelector('[data-world-intro]')!.getBoundingClientRect()
        const meet = (a: DOMRect, b: DOMRect) =>
          a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
        const clashes = shown.filter(
          (a, i) => meet(a, card) || shown.slice(i + 1).some((b) => meet(a, b))
        )
        return { most: shown.length >= 16, clashes: clashes.length }
      })
    await expect.poll(names, { timeout: 30_000 }).toEqual({ most: true, clashes: 0 })
    // Without the card there is room for every name.
    await page.keyboard.press('Escape')
    await expect(page.locator('[data-world-intro]')).toHaveCount(0)
    await expect
      .poll(
        () =>
          page.evaluate(() =>
            [...document.querySelectorAll<HTMLElement>('[data-city-name]')]
              .filter((el) => el.style.visibility !== 'visible')
              .map((el) => el.dataset.cityName)
          ),
        { timeout: 30_000 }
      )
      .toEqual([])
  })

test('Back goes from a story to its building, to the City, then to the page before', async ({
  page,
}) => {
  test.setTimeout(120_000)
  await page.goto('/faq')
  await page.goto('/world?level=city')
  await page.getByRole('button', { name: 'All places' }).click({ timeout: 60_000 })
  await page.locator('[data-world-places] [data-place="bank"]').click()
  const panel = page.locator('aside[data-world-building]')
  await panel
    .getByRole('button', { name: /^See what happens/ })
    .first()
    .click()
  const story = page.locator('aside[data-world-story]')
  await expect(story).toBeVisible()
  await page.goBack()
  await expect(story).toHaveCount(0)
  await expect(panel).toBeVisible()
  await page.goBack()
  await expect(panel).toHaveCount(0)
  await page.goForward()
  await expect(panel).toBeVisible()
  // Closing goes back as well: the next Back leaves the World instead of opening the Bank again.
  await panel.getByRole('button', { name: 'Close', exact: true }).click()
  await expect(panel).toHaveCount(0)
  await page.goBack()
  await expect(page).toHaveURL(/\/faq/)
})

test('Back undoes one step at a time: story, service, place', async ({ page }) => {
  test.setTimeout(120_000)
  await page.goto('/world?level=city')
  await page.getByRole('button', { name: 'All places' }).click({ timeout: 60_000 })
  await page.locator('[data-world-places] [data-place="street-car"]').click()
  const panel = page.locator('aside[data-world-building]')
  const services = panel.getByRole('heading', { name: /^What cryptography protects here/ })
  await expect(services).toBeVisible()
  await panel
    .getByRole('button', { name: /Car software updates/ })
    .first()
    .click()
  const back = panel.getByRole('button', { name: 'All services' })
  await expect(back).toBeVisible()
  await expect(page).toHaveURL(/building=street-car&usecase=/)
  await panel
    .getByRole('button', { name: /See what happens/ })
    .first()
    .click()
  const story = page.locator('aside[data-world-story]')
  await expect(story).toBeVisible()
  await page.goBack()
  await expect(story).toHaveCount(0)
  await expect(back).toBeVisible()
  await page.goBack()
  await expect(back).toHaveCount(0)
  await expect(services).toBeVisible()
  await expect(page).toHaveURL(/building=street-car$/)
  await page.goBack()
  await expect(panel).toHaveCount(0)
  await expect(page).toHaveURL(/\/world\?level=city$/)
})

test('a story found by search opens in one step, so one Back undoes it', async ({ page }) => {
  await page.goto('/world?level=city')
  const field = page.getByRole('combobox', { name: /^Search places/ })
  await field.click({ timeout: 60_000 })
  await field.fill('zzqq')
  await expect(page.locator('[data-no-results]')).toContainText('No results for “zzqq”')
  await field.fill('Cloned voices')
  await page.getByRole('option', { name: /Cloned voices/ }).click()
  await expect(page.locator('aside[data-world-story]')).toBeFocused()
  await expect(page).toHaveURL(/building=bank.*mode=ai.*story=bank-ai/)
  await page.goBack()
  await expect(page.locator('aside[data-world-building]')).toHaveCount(0)
  await expect(page).toHaveURL(/\/world\?level=city$/)
})

for (const [form, address] of [
  ['?story=', '/world?story=bank-ai'],
  ['the older #', '/world?level=city&building=bank&mode=ai#bank-ai'],
]) {
  test(`a story link with ${form} opens the story over its building`, async ({ page }) => {
    await page.goto(address)
    const story = page.locator('aside[data-world-story]')
    await expect(story).toBeVisible({ timeout: 60_000 })
    await expect(page.locator('aside[data-world-building]')).toHaveAttribute('aria-label', 'Bank')
    await expect(page).toHaveURL(/building=bank.*story=bank-ai/)
    await expect(story).toContainText('step 1 of')
  })
}

test('the Globe says what it shows, opens an example place, and its switch covers no label', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.removeItem('pqc-world-intro-storage'))
  await page.goto('/world?level=globe')
  const example = page.getByRole('button', { name: 'Show me an example place' })
  await example.click({ timeout: 60_000 })
  const globe = page.frameLocator('iframe')
  const place = globe.locator('#record-detail')
  await expect(place).toContainText('Frankfurt, Germany', { timeout: 60_000 })
  await expect(place).toContainText('Why it matters:')
  await expect(place.getByRole('link').first()).toBeVisible()
  const levels = page.getByRole('navigation', { name: 'World levels' })
  const label = globe.locator('#zoom-level')
  const atRest = await levels.boundingBox()
  for (const panel of ['', '#toggle-layers']) {
    if (panel) await globe.locator(panel).click()
    await expect(async () => {
      const [a, b] = [await levels.boundingBox(), await label.boundingBox()]
      expect(a!.y + a!.height).toBeLessThanOrEqual(b!.y)
      if (panel) {
        // Opening Layers leaves the switch where it was, with the panel below it.
        const layers = await globe.locator('#layers-panel').boundingBox()
        expect(a).toEqual(atRest)
        expect(a!.y + a!.height).toBeLessThanOrEqual(layers!.y)
      }
    }).toPass()
  }
  await levels.getByRole('button', { name: 'City' }).click()
  await expect(page).toHaveURL(/level=city/)
  await page.goBack()
  await expect(page).toHaveURL(/level=globe/)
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
  // Every Critical attack has a story, so none is named here as left out.
  await expect(card.locator('[data-tour-untold]')).toHaveCount(0)
  // The lines it speaks of have their colours explained beside them.
  await expect(card.locator('[data-link-key] li').first()).toBeVisible()
  // Map controls step aside for the tour, and come back when Escape ends it.
  await expect(start).toBeHidden()
  await expect(card.getByRole('link', { name: 'Threats page' })).toHaveAttribute('href', '/threats')
  await page.keyboard.press('Escape')
  await expect(card).toHaveCount(0)
  await expect(start).toBeFocused()
})

test('Back from the end of the tour goes to the last stop, then to the one before', async ({
  page,
}) => {
  test.setTimeout(180_000)
  await page.goto('/world?level=city')
  await page.getByRole('button', { name: /Tour the critical threats/ }).click({ timeout: 60_000 })
  const card = page.getByRole('region', { name: 'Critical threats tour' })
  const total = Number((await card.innerText()).match(/stop 1 of (\d+)/i)?.[1])
  const names: string[] = []
  for (let i = 0; i < total; i++) {
    await expect(card).toContainText(new RegExp(`stop ${i + 1} of ${total}`, 'i'))
    // Every stop says in one sentence what the attack does, and leads to a story or says what to open.
    await expect(card.locator('[data-tour-sentence]').first()).toHaveText(/\S.*\.$/)
    names.push(await card.getByRole('heading', { level: 2 }).innerText())
    await card.getByRole('button', { name: /Next stop|Finish/ }).click()
  }
  await expect(card).toContainText(new RegExp(`Critical attacks in ${total} buildings`))
  for (let i = total - 1; i >= 0; i--) {
    await page.goBack()
    await expect(card).toContainText(new RegExp(`stop ${i + 1} of ${total}`, 'i'))
    // eslint-disable-next-line security/detect-object-injection -- i counts the array's own places
    await expect(card.getByRole('heading', { level: 2 })).toHaveText(names[i])
  }
})

for (const width of [1440, 1024])
  test(`at ${width}px an open story leaves the view switch and the top bar within reach`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/world?level=city&building=bank&mode=ai&story=bank-ai')
    const story = page.locator('aside[data-world-story]')
    await expect(story).toBeVisible({ timeout: 60_000 })
    const box = (await story.boundingBox())!
    expect(box.x + box.width).toBeLessThanOrEqual(width)
    expect(box.y + box.height).toBeLessThanOrEqual(800)
    // A trial click fails when anything lies over the target.
    for (const name of ['Protected', 'Quantum breaks it', 'AI-assisted attack'])
      await page.getByRole('radio', { name, exact: true }).first().click({ trial: true })
    await page
      .getByRole('link', { name: /^World/ })
      .first()
      .click({ trial: true })
    // No link of the top bar is cut short.
    const cut = await page
      .locator('header a, nav a')
      .evaluateAll((links) =>
        links
          .filter((a) =>
            [a, ...a.querySelectorAll('*')].some(
              (el) =>
                getComputedStyle(el).textOverflow === 'ellipsis' &&
                el.scrollWidth > el.clientWidth + 1 &&
                el.clientWidth > 0
            )
          )
          .map((a) => a.textContent)
      )
    expect(cut).toEqual([])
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

test('the Globe search finds a place in a layer that is off, once, and turns the layer on', async ({
  page,
}) => {
  await page.goto('/world?level=globe')
  const globe = page.frameLocator('iframe')
  await globe.locator('#toggle-records').click({ timeout: 60_000 })
  await expect(globe.locator('#category-public-services')).not.toBeChecked()
  await globe.getByRole('searchbox', { name: 'Search map records' }).fill('Mercamadrid')
  const results = globe.locator('#inventory').getByRole('button')
  await expect(results).toHaveCount(1)
  await expect(results).toContainText('layer is off')
  await results.click()
  await expect(globe.locator('#record-detail h3').first()).toHaveText('Mercamadrid')
  await expect(globe.locator('#record-detail')).toContainText(
    'Why it matters: Mercamadrid is on this map as a food supply hub in Spain.'
  )
  await expect(globe.locator('#category-public-services')).toBeChecked()
  // One organisation listed as two kinds of site is one result.
  await globe
    .getByRole('searchbox', { name: 'Search map records' })
    .fill('ETH Zurich cybersecurity')
  await expect(results.filter({ hasText: /^ETH Zurich/ })).toHaveCount(1)
})

test('a flag card opens on a list with records and says what the country is doing', async ({
  page,
}) => {
  await page.goto('/world?level=globe&country=Germany')
  const card = page.frameLocator('iframe').locator('#country-record-detail')
  await expect(card.locator('.country-summary')).toContainText(
    /^The next post-quantum deadline on record for Germany is 20\d\d: “/,
    { timeout: 60_000 }
  )
  await expect(card.locator('[data-presence-tab][aria-pressed="true"]')).not.toHaveText(/ 0$/)
  await expect(card.locator('#country-resource-items li').first()).toBeVisible()
})

test('a marker and a flag say what they are before they are selected', async ({ page }) => {
  await page.goto('/world?level=globe')
  const globe = page.frameLocator('iframe')
  await expect(globe.locator('#crypto-legend')).toContainText(
    'Flag: a country’s post-quantum work',
    {
      timeout: 60_000,
    }
  )
  const label = globe.locator('.map-label')
  await globe.locator('#pins .pin[role="button"]').first().dispatchEvent('pointerenter')
  await expect(label).toBeVisible()
  await expect(label.locator('span').last()).not.toBeEmpty()
  await globe.locator('#pins .pin[role="button"]').first().dispatchEvent('pointerleave')
  await expect(label).toBeHidden()
  await globe.locator('[data-flag-action]').first().dispatchEvent('pointerenter')
  await expect(label).toContainText('Country flag')
})

test('the Globe search says so when a place is not on the map, and keeps a verified one', async ({
  page,
}) => {
  await page.goto('/world?level=globe')
  const globe = page.frameLocator('iframe')
  await globe.locator('#toggle-records').click({ timeout: 60_000 })
  const search = globe.getByRole('searchbox', { name: 'Search map records' })
  const results = globe.locator('#inventory').getByRole('button')
  await search.fill('Atlantis Data Harbour')
  await expect(results).toHaveCount(0)
  await expect(globe.locator('#inventory')).toContainText('matches this search')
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
  await expect(panel.filter({ hasText: 'Connected cars' })).toBeVisible()
  await map.locator('[data-map-machine="rover"]').click()
  await expect(panel.filter({ hasText: 'Commands to factory robots' })).toBeVisible()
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

const FLAT_VIEWS = [
  'mode=normal',
  'mode=quantum',
  'mode=quantum&focus=hndl',
  'mode=quantum&focus=hnfl',
  'mode=quantum&focus=pqc',
  'mode=ai',
]

for (const [width, height] of [
  [1440, 900],
  [1024, 768],
])
  test(`the flat map at ${width}x${height} shows every place by name, clear of every card`, async ({
    page,
  }) => {
    test.setTimeout(120_000)
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.addInitScript(() => {
      sessionStorage.setItem('world-city-view-choice', 'flat')
      sessionStorage.setItem('world-city-quantum-explainer-seen', '1')
      sessionStorage.setItem('world-city-ai-explainer-seen', '1')
    })
    const faults = () =>
      page.evaluate(() => {
        const map = document.querySelector('[data-city-picture-map]')!.getBoundingClientRect()
        const meet = (a: DOMRect, b: DOMRect) =>
          a.left < b.right - 0.5 &&
          b.left < a.right - 0.5 &&
          a.top < b.bottom - 0.5 &&
          b.top < a.bottom - 0.5
        const cards = [...document.querySelectorAll<HTMLElement>('.glass-panel')]
          .filter((el) => el.offsetHeight)
          .map((el) => el.getBoundingClientRect())
        const places = [...document.querySelectorAll('[data-map-building]')].map((el) => ({
          id: el.getAttribute('data-map-building'),
          plot: el.getBoundingClientRect(),
          name: (el.querySelector('[data-map-name]') ?? el).getBoundingClientRect(),
        }))
        const out = [places.length, cards.length > 2 ? 'cards' : 'no cards'] as (string | number)[]
        places.forEach((p, i) => {
          if (
            Math.min(p.plot.left, p.name.left) < map.left ||
            Math.max(p.plot.right, p.name.right) > map.right ||
            p.plot.top < map.top ||
            p.name.bottom > map.bottom
          )
            out.push(`${p.id} is cut off`)
          if (cards.some((c) => meet(c, p.name) || meet(c, p.plot))) out.push(`${p.id} is covered`)
          for (const q of places.slice(i + 1))
            if (meet(p.name, q.name)) out.push(`${p.id} meets ${q.id}`)
        })
        return out
      })
    const clear = [ALL_BUILDINGS.length, 'cards']
    for (const view of FLAT_VIEWS) {
      await page.goto(`/world?level=city&${view}`)
      await expect(page.locator('[data-map-building]').first()).toBeVisible({ timeout: 60_000 })
      await expect.poll(faults, { message: view }).toEqual(clear)
    }
    // Zooming out ends at the whole island, still with every place clear.
    const out = page.getByRole('button', { name: 'Zoom out' })
    for (let i = 0; i < 4; i++) await out.click()
    await expect.poll(faults).toEqual(clear)
  })

test('opening a story on the flat map leaves the side rail and the map where they are', async ({
  page,
}) => {
  await page.addInitScript(() => sessionStorage.setItem('world-city-view-choice', 'flat'))
  await page.goto('/world?level=city&building=bank&mode=ai')
  const map = page.locator('[data-city-picture-map]')
  await expect(map).toBeVisible({ timeout: 60_000 })
  const before = (await map.boundingBox())!.x
  await page
    .getByRole('button', { name: /^See what happens/ })
    .first()
    .click()
  await expect(page.locator('aside[data-world-story]')).toBeVisible()
  await expect.poll(async () => (await map.boundingBox())!.x).toBe(before)
  await expect(page.locator('aside[data-rail-compact]')).toHaveCount(0)
})

// What is open on the Globe, in the address and in the browser's history.
const openFromSearch = async (page: Page, name: string) => {
  const globe = page.frameLocator('iframe')
  if (!(await globe.locator('#map-records-panel').isVisible()))
    await globe.locator('#toggle-records').click({ timeout: 60_000 })
  await globe.getByRole('searchbox', { name: 'Search map records' }).fill(name)
  await globe
    .locator('#inventory')
    .getByRole('button')
    .filter({ hasText: new RegExp(`^${name}`) })
    .first()
    .click()
  await expect(globe.locator('#record-detail h3').first()).toContainText(name)
}

test('Back goes through the places opened on the Globe one at a time', async ({ page }) => {
  test.slow()
  await page.goto('/world?level=globe')
  const title = page.frameLocator('iframe').locator('#record-detail h3').first()
  await openFromSearch(page, 'Mercamadrid')
  await expect(page).toHaveURL(/[?&]site=/)
  const first = page.url()
  await openFromSearch(page, 'Cisco')
  await expect(page).not.toHaveURL(first)
  await page.goBack()
  await expect(page).toHaveURL(first)
  await expect(title).toHaveText('Mercamadrid')
  await page.goBack()
  await expect(page).toHaveURL(/\/world\?level=globe$/)
  await expect(title).toBeHidden()
  await page.goForward()
  await expect(title).toHaveText('Mercamadrid')
})

test('every way of closing a Globe place clears it from the address', async ({ page }) => {
  test.slow()
  await page.goto('/world?level=globe')
  const globe = page.frameLocator('iframe')
  const ways = [
    () => globe.locator('#record-drawer-close').click(),
    () => page.keyboard.press('Escape'),
    () => globe.locator('#map-back').click(),
  ]
  for (const close of ways) {
    await openFromSearch(page, 'Mercamadrid')
    await expect(page).toHaveURL(/[?&]site=/)
    await close()
    await expect(page).not.toHaveURL(/[?&](site|near|country)=/)
    await expect(globe.locator('#record-detail')).toBeHidden()
  }
})

test('a country on the Globe is a step of its own', async ({ page }) => {
  test.slow()
  await page.goto('/world?level=globe')
  const globe = page.frameLocator('iframe')
  await globe.locator('[data-flag-action]').first().press('Enter', { timeout: 60_000 })
  await expect(page).toHaveURL(/[?&]country=/)
  await page.goBack()
  await expect(page).not.toHaveURL(/country=/)
  await expect(globe.locator('#country-record-detail')).toBeHidden()
})

test('Enter on a Globe marker moves into its card or list, and closing comes back', async ({
  page,
}) => {
  await page.goto('/world?level=globe')
  const globe = page.frameLocator('iframe')
  const pin = globe.locator('.pin[role="button"]').first()
  await expect(pin).toBeVisible({ timeout: 60_000 })
  await pin.focus()
  await page.keyboard.press('Enter')
  const focused = globe.locator('#record-detail :focus')
  await expect(focused).toHaveCount(1)
  await expect(page).toHaveURL(/[?&](site|near)=/)
  await page.keyboard.press('Escape')
  await expect(globe.locator('#record-detail')).toBeHidden()
  await expect(globe.locator('.pin:focus')).toHaveCount(1)
  await expect(page).not.toHaveURL(/[?&](site|near)=/)
})

for (const [mode, heading] of [
  ['quantum', 'What a quantum computer could break'],
  ['ai', 'How attackers could use AI'],
])
  test(`a Globe card starts with the ${mode} scene in that mode`, async ({ page }) => {
    await page.goto(
      `/world?level=globe&mode=${mode}&site=banking-payments-t2-eurosystem-frankfurt-germany`
    )
    const box = page.frameLocator('iframe').locator('.crypto-protection')
    await expect(box.locator('h4').first()).toHaveText(heading, { timeout: 60_000 })
    const order = await box.evaluate((node) => node.textContent ?? '')
    expect(order.indexOf('Illustrative scenario')).toBeGreaterThan(0)
    expect(order.indexOf('Illustrative scenario')).toBeLessThan(
      order.indexOf('Services recorded for this kind of place')
    )
    await expect(box).toContainText('serves the euro area, not one country')
  })

test('the layers chosen on the Globe stay after a reload and after a page opened from it', async ({
  page,
}) => {
  test.slow()
  await page.goto('/world?level=globe')
  const globe = page.frameLocator('iframe')
  const layer = globe.locator('#category-public-services')
  await globe.locator('#toggle-layers').click({ timeout: 60_000 })
  await expect(layer).not.toBeChecked()
  await layer.click()
  await expect(layer).toBeChecked()
  await page.reload()
  await expect(layer).toBeChecked({ timeout: 60_000 })
  await openFromSearch(page, 'Cisco')
  await globe
    .locator('#record-detail')
    .getByRole('link', { name: /on the Migrate page/ })
    .click()
  await expect(page).toHaveURL(/\/migrate/)
  await page.goBack()
  await expect(layer).toBeChecked({ timeout: 60_000 })
  await expect(globe.locator('#record-detail h3').first()).toContainText('Cisco')
})

test('a link to a place or country that is not on the Globe says so', async ({ page }) => {
  for (const [query, text] of [
    ['site=no-such-place', 'names a place that is not on the Globe'],
    ['country=Atlantis', 'names a country that is not on the Globe'],
  ]) {
    await page.goto(`/world?level=globe&${query}`)
    await expect(page.locator('[data-world-missing]')).toContainText(text, { timeout: 60_000 })
    await expect(page).not.toHaveURL(/no-such-place|Atlantis/)
  }
})

test('the Globe stands still while the pointer is over it', async ({ page }) => {
  await page.goto('/world?level=globe')
  const pin = page.frameLocator('iframe').locator('.pin[role="button"]').first()
  await expect(pin).toBeVisible({ timeout: 60_000 })
  const at = () =>
    page
      .frameLocator('iframe')
      .locator('#pins')
      .evaluate(
        (node) =>
          node.innerHTML.length +
          [...node.querySelectorAll('.pin')].map((p) => p.getAttribute('transform')).join()
      )
  await page.mouse.move(700, 450)
  await page.waitForTimeout(1500)
  const still = await at()
  await page.waitForTimeout(2500)
  expect(await at()).toBe(still)
})

test('a country card returns to its tab after a page opened from it', async ({ page }) => {
  test.slow()
  await page.goto('/world?level=globe&country=Germany')
  const card = page.frameLocator('iframe').locator('#country-record-detail')
  const tab = card.locator('[data-presence-tab]', { hasText: 'Compliance' })
  await tab.click({ timeout: 60_000 })
  await card.locator('#country-resource-items a').first().click()
  await expect(page).toHaveURL(/\/compliance/)
  await page.goBack()
  await expect(tab).toHaveAttribute('aria-pressed', 'true', { timeout: 60_000 })
})

test('the words over the map keep their contrast in the dark theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/world?level=globe&mode=quantum&country=Germany')
  const globe = page.frameLocator('iframe')
  for (const id of ['#crypto-legend', '#map-back', '#zoom-level', '.map-credit']) {
    const part = globe.locator(id)
    await expect(part).toBeVisible({ timeout: 60_000 })
    const contrast = await part.evaluate((node) => {
      const light = (color: string) => {
        const [r, g, b] = color
          .match(/[\d.]+/g)!
          .slice(0, 3)
          .map((v) => Number(v) / 255)
          .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
      }
      const style = getComputedStyle(node)
      const [a, b] = [light(style.color), light(style.backgroundColor)].sort((x, y) => y - x)
      return (a + 0.05) / (b + 0.05)
    })
    expect(contrast, id).toBeGreaterThanOrEqual(4.5)
  }
})

test('a card comes back at the line the reader left, from a long list', async ({ page }) => {
  test.slow()
  await page.goto('/world?level=globe&country=Germany')
  const globe = page.frameLocator('iframe')
  await globe.locator('#country-show-more').click({ timeout: 60_000 })
  const panel = globe.locator('#map-records-panel')
  const link = globe.locator('#country-record-detail a[href*="/leaders?country="]').last()
  await link.scrollIntoViewIfNeeded()
  const before = await panel.evaluate((node) => node.scrollTop)
  expect(before).toBeGreaterThan(200)
  await link.click()
  await expect(page).toHaveURL(/\/leaders/)
  await page.goBack()
  await expect(globe.locator('#country-resource-items li').nth(6)).toBeAttached({ timeout: 60_000 })
  await expect.poll(() => panel.evaluate((node) => node.scrollTop)).toBeGreaterThan(before - 20)
})

test('on a small map the key is short, and opens on request', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 })
  await page.goto('/world?level=globe&mode=quantum')
  const key = page.frameLocator('iframe').locator('#crypto-legend')
  await expect(key).toContainText('Red: most', { timeout: 60_000 })
  const height = async () => (await key.boundingBox())!.height
  expect(await height()).toBeLessThan(70)
  await key.getByRole('button', { name: 'Full key' }).click()
  await expect(key.getByText('Outline only: all exposed services migrating')).toBeVisible()
  await key.getByRole('button', { name: 'Shorter key' }).click()
  await expect(key.getByText('Outline only: all exposed services migrating')).toBeHidden()
})

test('a port card quotes its source, never the note on how ports were chosen', async ({ page }) => {
  await page.goto('/world?level=globe&site=container-port-jebel-ali')
  const card = page.frameLocator('iframe').locator('#record-detail')
  await expect(card).toContainText(/What the source says\s*“/, { timeout: 60_000 })
  await expect(card).not.toContainText('selected from')
})

test('a port with its own statement shows it, with its source', async ({ page }) => {
  await page.goto('/world?level=globe&site=container-port-tanger-med')
  const card = page.frameLocator('iframe').locator('#record-detail')
  await expect(card).toContainText('at Tanger Med handled 11,106,164 TEU', { timeout: 60_000 })
  await expect(card).toContainText('Tanger Med Port public information')
  await expect(card).not.toContainText('selected from')
})
