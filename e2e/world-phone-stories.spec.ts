// SPDX-License-Identifier: AGPL-3.0-only
// Phones show the City as a list of places and a flat map. The stories about cabs, robots and drones
// open from their buildings, and each kind of machine has its own marker on the map.
import { test, expect } from '@playwright/test'

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })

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
  })
})

const QUANTUM = 'See what happens: Quantum break'
const AI = 'See what happens: AI-assisted attack'

const STORIES = [
  {
    building: 'Street & car',
    useCase: /Telematics & connected-car APIs — authentication/,
    kind: QUANTUM,
    title: 'The cabs obey a false control center',
  },
  {
    building: 'Street & car',
    useCase: /Telematics & connected-car APIs — authentication/,
    kind: AI,
    title: 'The real control center sends false orders',
  },
  {
    building: 'Street & car',
    useCase: /ECU secure boot & OTA update signing/,
    kind: AI,
    title: 'A harmful update carries the genuine signature',
  },
  {
    building: 'Street & car',
    useCase: /V2X message signing/,
    kind: AI,
    title: 'Honest cabs are voted out',
  },
  {
    building: 'Smart home & factory floor',
    useCase: /Robot fleet command authentication/,
    kind: QUANTUM,
    title: 'The robots obey a false controller',
  },
  {
    building: 'Smart home & factory floor',
    useCase: /Robot fleet command authentication/,
    kind: AI,
    title: 'A robot is talked into it',
  },
  {
    building: 'Airport',
    useCase: /Drone command link and identification/,
    kind: QUANTUM,
    title: 'Recorded drone flights are read later',
  },
  {
    building: 'Airport',
    useCase: /Drone command link and identification/,
    kind: AI,
    title: 'A false sign lands the drone',
  },
]

for (const { building, useCase, kind, title } of STORIES) {
  test(`on a phone, "${title}" opens from ${building}`, async ({ page }) => {
    await page.goto('/world?level=city&mode=quantum')
    await page
      .getByRole('button', { name: new RegExp(`^${building}`) })
      .first()
      .tap()
    await page.getByRole('button', { name: useCase }).first().tap()
    await page.getByRole('button', { name: kind }).tap()

    const story = page.locator('[data-world-story]').first()
    await expect(story.getByRole('heading', { name: title })).toBeVisible()
    for (let step = 1; step <= 5; step++) {
      await story.getByRole('button', { name: new RegExp(`^Step ${step}:`) }).tap()
      await expect(story.getByText(new RegExp(`STEP ${step} OF 5`, 'i'))).toBeVisible()
      const picture = story.locator('img').first()
      await expect
        .poll(() => picture.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth))
        .toBe(960)
    }
  })
}

const MARKERS = [
  { marker: /^Cabs/, useCase: 'Telematics & connected-car APIs — authentication' },
  { marker: /^Rovers/, useCase: 'Robot fleet command authentication' },
  { marker: /^Robots/, useCase: 'Robot fleet command authentication' },
  { marker: /^Drones/, useCase: 'Drone command link and identification' },
]

for (const { marker, useCase } of MARKERS) {
  test(`on a phone, the map marker ${marker.source.slice(1)} opens "${useCase}"`, async ({
    page,
  }) => {
    await page.goto('/world?level=city&mode=quantum')
    await page.getByRole('tab', { name: 'Map' }).tap()
    const button = page.getByRole('button', { name: marker })
    const box = await button.boundingBox()
    expect(box?.height).toBeGreaterThanOrEqual(44)
    await button.tap()
    const sheet = page.getByTestId('mobile-world-building-sheet')
    await expect(sheet.getByRole('heading', { name: useCase })).toBeVisible()
    await sheet.getByRole('button', { name: QUANTUM }).tap()
    await expect(page.locator('[data-world-story]').first()).toBeVisible()
  })
}

test('on a phone, Back goes from a story to its building, then to the list', async ({ page }) => {
  await page.goto('/world?level=city')
  const bank = page.locator('[data-place="bank"]')
  await bank.tap()
  const sheet = page.getByTestId('mobile-world-building-sheet')
  await sheet
    .getByRole('button', { name: /^See what happens/ })
    .first()
    .tap()
  const story = page.locator('[data-world-story]')
  await expect(story).toBeFocused()
  await expect(page).toHaveURL(/story=/)
  await page.goBack()
  await expect(story).toHaveCount(0)
  await expect(sheet).toBeVisible()
  await page.goBack()
  await expect(sheet).toHaveCount(0)
  await expect(page.getByRole('tab', { name: 'Places' })).toBeVisible()
  await expect(bank).toBeFocused()
})

test('on a phone, a story link opens the story, and the tabs work with the arrow keys', async ({
  page,
}) => {
  await page.goto('/world?story=bank-ai')
  const story = page.locator('[data-world-story]')
  await expect(story).toBeVisible()
  await expect(page).toHaveURL(/building=bank/)
  await story.getByRole('button', { name: 'Close story' }).tap()
  await page.keyboard.press('Escape')
  await page.getByRole('tab', { name: 'Places' }).focus()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('tab', { name: 'Tour' })).toBeFocused()
  await page.getByRole('button', { name: /^Jump to stop 3/ }).tap()
  await expect(page).toHaveURL(/tab=tour&stop=3|stop=3&tab=tour/)
  await page.reload()
  await expect(page.getByText(/^Stop 3 of/i).first()).toBeVisible()
})

test('on a phone, every tour stop starts with its map in view and nothing over the header', async ({
  page,
}) => {
  test.setTimeout(120_000)
  await page.goto('/world?level=city')
  await page.getByRole('tab', { name: 'Tour' }).tap()
  const map = page.locator('[data-mobile-world-tour] [data-city-picture-map]')
  await expect(map).toBeVisible()
  const total = await page.getByRole('button', { name: /^Jump to stop / }).count()
  expect(total).toBeGreaterThan(5)
  const header = page.getByRole('tablist', { name: 'World views' })

  for (let stop = 1; stop <= total; stop++) {
    await expect(page.getByText(`Stop ${stop} of ${total}`).first()).toBeVisible()
    // The whole map is below the header and above the bottom of the screen.
    await expect
      .poll(async () => {
        const [m, h] = [await map.boundingBox(), await header.boundingBox()]
        return !!m && !!h && m.y >= h.y + h.height && m.y + m.height <= 844
      })
      .toBe(true)
    // Scrolled until the stop's own marker is behind the header, the header is still what a finger
    // or an eye finds at every point of itself.
    const covered = await header.evaluate((el) => {
      const bar = el.parentElement!
      const root = document.querySelector('[data-mobile-world-tour] [data-city-picture-map]')!
      let scroller: Element | null = root
      while (
        scroller &&
        !(
          scroller.scrollHeight > scroller.clientHeight + 40 &&
          /auto|scroll/.test(getComputedStyle(scroller).overflowY)
        )
      )
        scroller = scroller.parentElement
      const from = (scroller ?? document.scrollingElement)!
      const over: string[] = []
      let passed = 0
      for (let down = 40; down <= 320; down += 40) {
        from.scrollTop = down
        const box = bar.getBoundingClientRect()
        for (const pin of root.querySelectorAll('[data-map-building]')) {
          const p = pin.getBoundingClientRect()
          const [x, y] = [p.left + p.width / 2, p.top + p.height / 2]
          if (x <= box.left || x >= box.right || y <= box.top || y >= box.bottom) continue
          passed++
          const at = document.elementFromPoint(x, y)
          if (!at || !bar.contains(at)) over.push(pin.getAttribute('data-map-building') ?? '')
        }
      }
      return { passed, over: [...new Set(over)] }
    })
    expect(covered.passed, `stop ${stop}`).toBeGreaterThan(0)
    expect(covered.over, `stop ${stop}`).toEqual([])
    await page.getByRole('button', { name: /^(Next stop|Finish tour)$/ }).tap()
  }
  await expect(page.getByRole('heading', { name: /critical stops visited/ })).toBeFocused()
})
