// SPDX-License-Identifier: AGPL-3.0-only
// Every place of the City opens from its name, its pin and its building, in 3D and on the flat map, and
// from the numbered list under the phone's map. And the camera stays above the sea. Local tier only: the
// 3D City needs WebGL, which runs here on a software renderer.
import { test, expect, type Page } from '@playwright/test'
import { ALL_BUILDINGS, type CityBuilding } from '../src/components/World/cityBuildings'

test.use({
  viewport: { width: 1440, height: 900 },
  launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
})

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const keep = (key: string, state: object, version: number) =>
      localStorage.setItem(key, JSON.stringify({ state, version }))
    keep('pqc-disclaimer-storage', { acknowledgedMajorVersion: 99 }, 1)
    keep('pqc-version-storage', { lastSeenVersion: '99.0.0' }, 0)
    keep('pqc-world-intro-storage', { hasSeenWorldIntro: true }, 1)
    // The software renderer is slow, so the City would offer its flat map: keep what the test asks for.
    sessionStorage.setItem('world-city-view-choice', location.hash.includes('flat') ? 'flat' : '3d')
  })
  // The camera jumps, so each place can be clicked as soon as the last one is closed.
  await page.emulateMedia({ reducedMotion: 'reduce' })
})

type Point = { x: number; y: number }

const openId = (page: Page) => new URL(page.url()).searchParams.get('building')
const panel = (page: Page) => page.locator('aside[data-world-building]')

async function opens(page: Page, id: string, what: string) {
  await expect.poll(() => openId(page), { message: what, intervals: [50, 100, 250] }).toBe(id)
  await expect(panel(page)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(panel(page)).toHaveCount(0)
}

const camera = (page: Page) =>
  page.evaluate(() => document.querySelector<HTMLElement>('[data-world-scene]')!.dataset.cityCamera)
/** The camera and the pins, which are told a moment apart. */
const sight = (page: Page) =>
  page.evaluate(() => {
    const { cityCamera, cityPins } =
      document.querySelector<HTMLElement>('[data-world-scene]')!.dataset
    return cityCamera && cityPins && cityCamera + cityPins
  })

async function openCity(page: Page) {
  await page.goto('/world?level=city')
  await expect(page.getByRole('img', { name: 'The City in 3D' })).toBeVisible({ timeout: 60_000 })
  await expect(page.getByRole('progressbar', { name: 'Loading places' })).toHaveCount(0, {
    timeout: 120_000,
  })
  await settled(page)
}

/** The camera has stood still for a moment. */
async function settled(page: Page) {
  // Drawing is slow here: first let the City draw what was just asked for.
  await page.evaluate(async () => {
    for (let i = 0; i < 12; i++) await new Promise((done) => requestAnimationFrame(done))
  })
  let last: string | undefined
  await expect
    .poll(
      async () => {
        const now = await sight(page)
        const still = now !== undefined && now === last
        last = now
        return still
      },
      { intervals: [800], timeout: 30_000 }
    )
    .toBe(true)
}

/** Points on a building, from its front door upwards, where the City itself is on top on the screen. */
const pointsOn = (page: Page, { x, z, size }: CityBuilding) =>
  page.evaluate(
    ({ x, z, size }) => {
      const view = document.querySelector<HTMLElement>('[data-world-scene]')!
      const at = view.getBoundingClientRect()
      const { seen: e } = JSON.parse(view.dataset.cityCamera!) as { seen: number[] }
      const names = [...document.querySelectorAll<HTMLElement>('[data-city-name]')]
        .filter((el) => el.style.visibility === 'visible')
        .map((el) => el.getBoundingClientRect())
      const points: { x: number; y: number }[] = []
      for (const y of [2, 4, 1, 7, 0.4, 10, 14, 18])
        for (const south of [0.25, 0, -0.25, 0.45])
          for (const east of [0, -0.25, 0.25, -0.42, 0.42]) {
            const [px, pz] = [x + east * size, z + south * size]
            const w = e[3] * px + e[7] * y + e[11] * pz + e[15]
            const sx = (e[0] * px + e[4] * y + e[8] * pz + e[12]) / w
            const sy = (e[1] * px + e[5] * y + e[9] * pz + e[13]) / w
            const point = {
              x: at.left + ((sx + 1) / 2) * at.width,
              y: at.top + ((1 - sy) / 2) * at.height,
            }
            if (document.elementFromPoint(point.x, point.y)?.tagName !== 'CANVAS') continue
            const named = names.some(
              (r) =>
                point.x >= r.left && point.x <= r.right && point.y >= r.top && point.y <= r.bottom
            )
            if (!named) points.push(point)
          }
      return points
    },
    { x, z, size }
  )

/** The place the pointer is on, by the name that lights up. */
const pointedAt = (page: Page) =>
  page.evaluate(
    () => document.querySelector<HTMLElement>('[data-city-name][data-hover]')?.dataset.cityName
  )

/** A point of the building that nothing stands in front of. */
async function clearPoint(page: Page, b: CityBuilding): Promise<Point | null> {
  const pins = await pinsOf(page)
  for (const point of await pointsOn(page, b)) {
    // A pin is not the building.
    if (Object.values(pins).some((p) => Math.hypot(p.x - point.x, p.y - point.y) < p.r + 3))
      continue
    await page.mouse.move(point.x, point.y)
    if ((await pointedAt(page)) === b.id) return point
  }
  return null
}

const pinsOf = (page: Page): Promise<Record<string, Point & { r: number }>> =>
  page.evaluate(() => {
    const view = document.querySelector<HTMLElement>('[data-world-scene]')!
    const at = view.getBoundingClientRect()
    const pins = JSON.parse(view.dataset.cityPins ?? '{}') as Record<
      string,
      [number, number, number]
    >
    return Object.fromEntries(
      Object.entries(pins).map(([id, [x, y, r]]) => [id, { x: at.left + x, y: at.top + y, r }])
    )
  })

const nameOf = async (page: Page, id: string): Promise<Point | null> => {
  const name = page.locator(`[data-city-name="${id}"]`)
  if ((await name.evaluate((el) => el.style.visibility)) !== 'visible') return null
  const r = (await name.boundingBox())!
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 }
}

async function drag(
  page: Page,
  by: Point,
  button: 'left' | 'right' = 'left',
  from = { x: 860, y: 480 }
) {
  await page.mouse.move(from.x, from.y)
  await page.mouse.down({ button })
  await page.mouse.move(from.x + by.x / 2, from.y + by.y / 2)
  await page.mouse.move(from.x + by.x, from.y + by.y)
  await page.mouse.up({ button })
}

const VIEWS = ['Quantum breaks it', 'AI-assisted attack', 'Protected']

test('in 3D every name, pin and building opens its own place', async ({ page }) => {
  test.setTimeout(600_000)
  await openCity(page)
  let home = await sight(page)
  const pins = await pinsOf(page)
  const back = async () => {
    await expect.poll(() => sight(page), { intervals: [100, 250], timeout: 30_000 }).toBe(home)
  }
  const clickName = async (id: string, where: string) => {
    let name: Point | null = null
    await expect
      .poll(
        async () => {
          // The names take their places a moment after the camera.
          name = await nameOf(page, id)
          if (!name) return 'no name'
          await page.mouse.move(name.x, name.y)
          return pointedAt(page)
        },
        { message: `pointing at the name of ${id}${where}`, intervals: [100] }
      )
      .toBe(id)
    await page.mouse.click(name!.x, name!.y)
    await opens(page, id, `the name of ${id}${where}`)
    await back()
  }

  for (const b of ALL_BUILDINGS) {
    await clickName(b.id, '')

    const pin = pins[b.id]
    expect(pin, `the pin of ${b.id} is shown`).toBeDefined()
    await page.mouse.click(pin.x, pin.y)
    await opens(page, b.id, `the pin of ${b.id}`)
    await back()

    let point = await clearPoint(page, b)
    // Something stands in front of it from here: come closer, and go round it.
    const turned = !point
    for (const x of [180, 180, -540, -180]) {
      if (point) break
      await drag(page, { x, y: -40 })
      await page.mouse.wheel(0, -250)
      await settled(page)
      point = await clearPoint(page, b)
    }
    expect(point, `${b.id} can be seen`).not.toBeNull()
    await page.mouse.click(point!.x, point!.y)
    await opens(page, b.id, `the building of ${b.id}`)
    if (turned) await page.getByRole('button', { name: 'Reset camera view' }).click()
    await back()
  }

  // A drag that starts on a name turns the City, and the wheel over a name zooms; neither opens a place.
  const bank = (await nameOf(page, 'bank'))!
  await drag(page, { x: 120, y: 0 }, 'left', bank)
  await settled(page)
  expect(await sight(page)).not.toBe(home)
  const turned = await camera(page)
  const moved = (await nameOf(page, 'airport'))!
  await page.mouse.move(moved.x, moved.y)
  await page.mouse.wheel(0, -300)
  await expect.poll(() => camera(page)).not.toBe(turned)
  expect(openId(page)).toBeNull()

  // In the smaller window and in the other views, the names that are shown open their places too.
  await page.setViewportSize({ width: 1024, height: 768 })
  // The map controls start folded at this width.
  await page.getByRole('button', { name: 'Map controls' }).click()
  for (const view of VIEWS) {
    await page.getByRole('radio', { name: view }).click()
    // Each of the two attack views first explains itself on a card.
    if (view !== 'Protected') await page.getByRole('button', { name: 'Got it' }).click()
    await page.getByRole('button', { name: 'Reset camera view' }).click()
    await settled(page)
    home = await sight(page)
    let shown = 0
    for (const { id } of ALL_BUILDINGS) {
      if (!(await nameOf(page, id))) continue
      shown++
      await clickName(id, ` in ${view}`)
    }
    expect(shown, view).toBeGreaterThan(view.startsWith('AI') ? 4 : 23)
  }
})

test('the camera stays above the sea and over the land, however it is dragged', async ({
  page,
}) => {
  test.setTimeout(300_000)
  await openCity(page)
  const stands = async (after: string) => {
    await settled(page)
    const { eye, target } = JSON.parse((await camera(page))!) as Record<string, number[]>
    expect(eye[1], `height after ${after}`).toBeGreaterThanOrEqual(3)
    expect(Math.abs(target[0]), `across after ${after}`).toBeLessThan(155)
    expect(Math.abs(target[2]), `along after ${after}`).toBeLessThan(125)
    expect(target[1], `turning point after ${after}`).toBeCloseTo(0, 1)
  }
  // The way it was found: push the City up, then tilt.
  await drag(page, { x: 0, y: -400 }, 'right')
  await drag(page, { x: 0, y: -350 })
  await stands('a push and a tilt')
  // The same steps in every run, far apart in every direction.
  let n = 7
  const next = (size: number) => {
    n = (n * 48271) % 2147483647
    return ((n % 2001) / 1000 - 1) * size
  }
  for (let i = 1; i <= 24; i++) {
    const by = { x: next(420), y: next(380) }
    await drag(page, by, i % 2 ? 'right' : 'left')
    if (i % 3 === 0) await page.mouse.wheel(0, next(900))
    if (i % 4 === 0) await stands(`${i} drags`)
  }
})

test('on the flat map every name and building opens its own place', async ({ page }) => {
  test.setTimeout(180_000)
  await page.goto('/world?level=city#flat')
  const place = (id: string) => page.locator(`[data-map-building="${id}"]`)
  await expect(place('bank')).toBeVisible({ timeout: 60_000 })
  for (const { id } of ALL_BUILDINGS) {
    // On the map the pin is the name itself, under its building.
    for (const part of [place(id).locator('[data-map-name]'), place(id).locator('span').first()]) {
      // The map glides back to the whole City after each place.
      await part.click()
      await opens(page, id, `${id} on the flat map`)
    }
  }
})

test('on the phone every number on the map and name in its list opens its own place', async ({
  page,
}) => {
  test.setTimeout(180_000)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/world?level=city&tab=map')
  await expect(page.locator('[data-map-legend="bank"]')).toBeVisible({ timeout: 60_000 })
  for (const { id } of ALL_BUILDINGS)
    for (const [part, what] of [
      [page.locator(`[data-map-legend="${id}"]`), 'name'],
      [page.locator(`[data-map-building="${id}"] > span`).last(), 'number'],
    ] as const) {
      await part.click()
      await expect.poll(() => openId(page), { message: `the ${what} of ${id}` }).toBe(id)
      await page.keyboard.press('Escape')
      await expect.poll(() => openId(page), { message: `${id} closes` }).toBeNull()
    }
})

for (const { width, height, flat } of [
  { width: 1440, height: 900, flat: false },
  { width: 1024, height: 768, flat: false },
  { width: 1024, height: 768, flat: true },
])
  test(`at ${width} x ${height} the open map controls leave the camera's buttons free${flat ? ' on the flat map' : ''}`, async ({
    page,
  }) => {
    test.setTimeout(180_000)
    await page.setViewportSize({ width, height })
    if (flat) await page.goto('/world?level=city#flat')
    else await openCity(page)
    await page.getByRole('radio', { name: VIEWS[0] }).click()
    const reset = page.getByRole('button', { name: 'Reset camera view' })
    const buttons = ['Zoom in', 'Zoom out', 'Reset camera view', ...(flat ? ['Back to 3D'] : [])]
    const free = async (when: string) => {
      for (const name of buttons)
        await page.getByRole('button', { name }).click({ trial: true, timeout: 10_000 })
      const on = await reset.evaluate((el) => {
        const r = el.getBoundingClientRect()
        // Its four corners too: no part of it lies under a card.
        return [
          [r.left + 4, r.top + 4],
          [r.right - 4, r.top + 4],
          [r.left + 4, r.bottom - 4],
          [r.right - 4, r.bottom - 4],
        ].every(([x, y]) => el.contains(document.elementFromPoint(x, y)))
      })
      expect(on, when).toBe(true)
    }
    const gotIt = page.getByRole('button', { name: 'Got it' })
    await expect(gotIt).toBeVisible()
    await free('with the Quantum card')
    await gotIt.click()
    const controls = page.getByRole('button', { name: 'Map controls' })
    if ((await controls.getAttribute('aria-expanded')) !== 'true') await controls.click()
    await free('with the map controls open')
    // The last of the map controls can still be reached.
    await page.getByRole('button', { name: 'Show dependencies' }).click({ trial: true })
  })

test('at 1024 x 768 the end of the tour shows the City large, above the card', async ({ page }) => {
  test.setTimeout(300_000)
  await page.setViewportSize({ width: 1024, height: 768 })
  await openCity(page)
  await page.getByRole('button', { name: 'Map controls' }).click()
  await page.getByRole('button', { name: 'Tour the critical threats' }).click()
  const card = page.getByRole('region', { name: 'Critical threats tour' })
  for (let stop = 0; stop < 40 && !(await card.getByText('End of the tour').count()); stop++)
    await card.getByRole('button', { name: /^(Next stop|Finish)/ }).click()
  await expect(card.getByText('End of the tour')).toBeVisible()
  await expect(page.getByTestId('city-context-banner')).toHaveCount(0)
  await settled(page)
  const across = async () => {
    const xs = Object.values(await pinsOf(page)).map((p) => p.x)
    return Math.max(...xs) - Math.min(...xs)
  }
  await expect.poll(across, { timeout: 30_000 }).toBeGreaterThan(420)
  const pins = Object.values(await pinsOf(page))
  const top = (await card.boundingBox())!.y
  for (const pin of pins) expect(pin.y + pin.r).toBeLessThan(top)
})

test('on the phone the tour shows the quantum view and rings its building', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/world?level=city')
  await page.getByRole('tab', { name: 'Tour' }).click()
  await expect(page.getByRole('radio', { name: 'Quantum' })).toBeChecked()
  await page.getByRole('button', { name: 'Next stop' }).click()
  const ring = page.locator('[data-tour-route] circle').nth(1)
  // An open ring, wider than the building's mark, so that the building shows through it.
  await expect(ring).toHaveCSS('fill', 'none')
  // The map comes closer first.
  await expect.poll(async () => (await ring.boundingBox())!.width).toBeGreaterThan(50)
  // One step back is the stop before; leaving the tour gives the view back.
  await page.getByRole('tab', { name: 'Places' }).click()
  await expect(page.getByRole('radio', { name: 'Protected' })).toBeChecked()
})
