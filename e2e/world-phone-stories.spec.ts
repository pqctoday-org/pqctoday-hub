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
const OTHER = 'See what happens: Not a cryptography break'

const STORIES = [
  {
    building: 'Street & car',
    useCase: /Connected cars: proving who is connected/,
    kind: QUANTUM,
    title: 'The cabs obey a false control center',
  },
  {
    building: 'Street & car',
    useCase: /Connected cars: proving who is connected/,
    kind: OTHER,
    title: 'The real control center sends false orders',
  },
  {
    building: 'Street & car',
    useCase: /Car software updates/,
    kind: AI,
    title: 'A harmful update carries the genuine signature',
  },
  {
    building: 'Street & car',
    useCase: /Warnings between vehicles/,
    kind: AI,
    title: 'An honest cab is voted out',
  },
  {
    building: 'Smart home & factory floor',
    useCase: /Commands to factory robots/,
    kind: QUANTUM,
    title: 'The robots obey a false controller',
  },
  {
    building: 'Smart home & factory floor',
    useCase: /Commands to factory robots/,
    kind: AI,
    title: 'A robot is talked into it',
  },
  {
    building: 'Airport',
    useCase: /Drone commands and identity/,
    kind: QUANTUM,
    title: 'Recorded drone flights are read later',
  },
  {
    building: 'Airport',
    useCase: /Drone commands and identity/,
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
  { marker: /^Cabs/, useCase: 'Connected cars: proving who is connected' },
  { marker: /^Rovers/, useCase: 'Commands to factory robots' },
  { marker: /^Robots/, useCase: 'Commands to factory robots' },
  { marker: /^Drones/, useCase: 'Drone commands and identity' },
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
  await expect(page).toHaveURL(/stop=government-defence-building/)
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
  let passed = 0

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
    passed += covered.passed
    expect(covered.over, `stop ${stop}`).toEqual([])
    await page.getByRole('button', { name: /^(Next stop|Finish tour)$/ }).tap()
  }
  await expect(page.getByRole('heading', { name: /critical stops visited/ })).toBeFocused()
  // A stop that fits the screen has nothing to scroll; the longer ones did pass behind the header.
  expect(passed).toBeGreaterThan(0)
})

test('on a phone, the Map opens on the whole City with every name readable', async ({ page }) => {
  for (const query of ['', '&mode=quantum&focus=hndl', '&mode=ai']) {
    await page.goto(`/world?level=city&tab=map${query}`)
    const names = page.locator('[data-map-legend] [data-map-name]')
    await expect(names).toHaveCount(24)
    const map = page.locator('[data-city-picture-map]')
    const bar = page.getByRole('navigation').last()
    const [box, foot] = [(await map.boundingBox())!, (await bar.boundingBox())!]
    // The map and its list have more than half of the screen, all of it above the bar at the foot.
    expect(box.height).toBeGreaterThan(422)
    expect(box.y + box.height).toBeLessThanOrEqual(foot.y)
    const cut = await names.evaluateAll((els) =>
      els.filter((el) => el.scrollWidth > el.clientWidth).map((el) => el.textContent)
    )
    expect(cut).toEqual([])
    // The map glides to its place, so this waits for it.
    const outside = () =>
      map.evaluate((el) => {
        const m = el.getBoundingClientRect()
        const list = el.querySelector('[data-map-names]')!.getBoundingClientRect()
        return [...el.querySelectorAll('[data-map-building] [data-map-number]')]
          .map((n) => n.getBoundingClientRect())
          .filter(
            (r) => r.left < m.left || r.right > m.right || r.top < m.top || r.bottom > list.top
          ).length
      })
    await expect.poll(outside).toBe(0)
  }
  await page.locator('[data-map-legend="bank"]').tap()
  await expect(page.getByTestId('mobile-world-building-sheet')).toBeVisible()
})

test('on a phone, the tour needs no scrolling, and Back goes through its stops and the tabs', async ({
  page,
}) => {
  await page.goto('/world?level=city')
  await page.getByRole('tab', { name: 'Tour' }).tap()
  const total = await page.getByRole('button', { name: /^Jump to stop / }).count()
  const foot = (await page.getByRole('navigation').last().boundingBox())!
  for (let stop = 1; stop <= total; stop++) {
    await expect(page.getByText(`Stop ${stop} of ${total}`).first()).toBeVisible()
    const next = page.getByRole('button', { name: /^(Next stop|Finish tour)$/ })
    const [n, said] = [
      (await next.boundingBox())!,
      (await page.locator('[data-tour-sentence]').first().boundingBox())!,
    ]
    expect(said.y + said.height, `stop ${stop}`).toBeLessThanOrEqual(n.y)
    expect(n.y + n.height, `stop ${stop}`).toBeLessThanOrEqual(foot.y)
    await next.tap()
  }
  await expect(page.getByRole('heading', { name: /critical stops visited/ })).toBeVisible()
  await page.goBack()
  await expect(page.getByText(`Stop ${total} of ${total}`).first()).toBeVisible()
  await page.getByRole('tab', { name: 'Map' }).tap()
  await expect(page.locator('[data-mobile-city-map]')).toBeVisible()
  await page.goBack()
  await expect(page.getByText(`Stop ${total} of ${total}`).first()).toBeVisible()
})

test('on a phone, a search that finds nothing says so and what to try', async ({ page }) => {
  await page.goto('/world?level=city')
  await page.getByRole('searchbox', { name: /^Search places/ }).fill('zzqq')
  await expect(page.getByText('No results for “zzqq”')).toBeVisible()
  await expect(page.getByText(/^Try a place/)).toBeVisible()
})
